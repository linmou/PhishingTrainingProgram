-- #!/usr/bin/env psql
-- Purpose: keep raw generation input/output private for both practices while preserving review writes.
BEGIN;
SET LOCAL lock_timeout='5s';
-- Drain feedback writers for the backfill; the client contract is unchanged (old clients keep
-- submitting generation_provenance and the trigger below moves it), so no write-gate outage is needed.
LOCK TABLE public.ai_suggestion_feedback IN ACCESS EXCLUSIVE MODE;

CREATE TABLE private.ai_generation_provenance (
  suggestion_feedback_id uuid PRIMARY KEY REFERENCES public.ai_suggestion_feedback(id)
    ON DELETE CASCADE DEFERRABLE INITIALLY DEFERRED,
  room_id uuid NOT NULL REFERENCES public.rooms(id) ON DELETE CASCADE,
  provenance jsonb NOT NULL CONSTRAINT ai_generation_provenance_shape CHECK (
    jsonb_typeof(provenance)='object' AND jsonb_typeof(provenance->'attempts') IS NOT DISTINCT FROM 'array'
  ),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX ai_generation_provenance_room_id_idx ON private.ai_generation_provenance(room_id);
REVOKE ALL ON TABLE private.ai_generation_provenance FROM PUBLIC,anon,authenticated;

-- Fail atomically on malformed historical payloads; never discard or reshape raw evidence.
INSERT INTO private.ai_generation_provenance(suggestion_feedback_id,room_id,provenance,created_at)
SELECT id,room_id,generation_provenance,coalesce(created_at,now())
FROM public.ai_suggestion_feedback WHERE generation_provenance IS NOT NULL;
UPDATE public.ai_suggestion_feedback SET generation_provenance=NULL WHERE generation_provenance IS NOT NULL;

CREATE FUNCTION private.move_ai_generation_provenance() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog AS $function$
BEGIN
  IF NEW.generation_provenance IS NOT NULL THEN
    INSERT INTO private.ai_generation_provenance(suggestion_feedback_id,room_id,provenance,created_at)
    VALUES(NEW.id,NEW.room_id,NEW.generation_provenance,coalesce(NEW.created_at,now()))
    ON CONFLICT (suggestion_feedback_id) DO UPDATE
      SET room_id=EXCLUDED.room_id,provenance=EXCLUDED.provenance;
    NEW.generation_provenance:=NULL;
  END IF;
  RETURN NEW;
END;
$function$;
REVOKE ALL ON FUNCTION private.move_ai_generation_provenance() FROM PUBLIC,anon,authenticated,service_role;
-- PostgreSQL orders same-event row triggers by name. Character validation must see the raw input
-- before this trigger clears it. The existing statement-level practice_write_gate still runs first.
CREATE TRIGGER zz_move_ai_generation_provenance
BEFORE INSERT OR UPDATE OF generation_provenance ON public.ai_suggestion_feedback
FOR EACH ROW EXECUTE FUNCTION private.move_ai_generation_provenance();
ALTER TABLE public.ai_suggestion_feedback ADD CONSTRAINT ai_suggestion_feedback_provenance_private
  CHECK (generation_provenance IS NULL);
COMMENT ON COLUMN public.ai_suggestion_feedback.generation_provenance IS
  'Write-only transport: moved to private.ai_generation_provenance before storage; always NULL publicly.';

CREATE FUNCTION public.get_room_generation_provenance_v1(p_room_id uuid,p_actor_id uuid)
RETURNS TABLE(suggestion_feedback_id uuid,provenance jsonb,created_at timestamptz)
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog AS $function$
BEGIN
  -- Cooperative actor identity follows existing room-owner RPCs (NFR-4/R9).
  IF NOT EXISTS (
    SELECT 1 FROM public.rooms r JOIN public.users u ON u.id=r.tutor_id
    WHERE r.id=p_room_id AND r.tutor_id=p_actor_id AND u."current_role"='tutor' AND u.status='active'
  ) THEN RAISE EXCEPTION 'FORBIDDEN'; END IF;
  RETURN QUERY SELECT p.suggestion_feedback_id,p.provenance,p.created_at
    FROM private.ai_generation_provenance p WHERE p.room_id=p_room_id
    ORDER BY p.created_at,p.suggestion_feedback_id;
END;
$function$;
REVOKE ALL ON FUNCTION public.get_room_generation_provenance_v1(uuid,uuid) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.get_room_generation_provenance_v1(uuid,uuid) TO anon,authenticated,service_role;
NOTIFY pgrst,'reload schema';
COMMIT;
