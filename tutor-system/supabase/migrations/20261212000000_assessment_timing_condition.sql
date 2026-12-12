--!/usr/bin/env psql
-- OQ-23 Slice 1: owner-only assessment condition and a durable first-learner-post timing lock.
-- Run in one transaction. Function hashes and room grants come from plan/oq23-assessment-timing/baseline.
-- Later slices extend this single pending migration; existing assessment eligibility is unchanged here.
BEGIN;

DO $baseline_guard$
DECLARE expected record; actual_columns text;
BEGIN
  FOR expected IN SELECT * FROM (VALUES
    ('public.post_assessment_message_v2(uuid,text,uuid,uuid,text[],uuid,uuid)','e0b3c1119418f6acae8f8522c81a40db'),
    ('public.prepare_transfer_assessment_context_v1(uuid,uuid,uuid,uuid,uuid)','05c761d42190e89422963eaa979daad5'),
    ('private.transfer_assessment_due_event(uuid)','39152081a8e02a6fc39e99b4111aba30'),
    ('private.transfer_item_hash(uuid)','f1c0bc09e82efc3232ff304a33430c07'),
    ('public.send_reviewed_transfer_assessment_v1(jsonb,uuid,uuid,uuid,uuid,uuid,uuid,uuid)','02a6827641d7bc66bd08de33b23198c7'),
    ('public.send_reviewed_tutor_response_v4(jsonb,uuid,uuid,uuid,uuid,uuid,uuid,uuid)','2180ceae61ae415746c2ec672a8434f4'),
    ('public.enforce_practice_identity()','5aa1633a42830b5f4af4150b632c4573'),
    ('public.set_in_room_assessment_enabled_v1(uuid,boolean,uuid)','cd1f70caa11818f8a189e7b5dddb8419'),
    ('public.clear_room_chat_history_v1(uuid,uuid)','1e5a19968b452e50b27d4d5d7b86b80e'),
    ('public.start_learner_visit_v1(uuid,uuid,uuid)','f4723dcf07f3aca5054fa2b4dd71ecf1')
  ) baseline(signature, hash) LOOP
    IF md5(pg_get_functiondef(to_regprocedure(expected.signature))) IS DISTINCT FROM expected.hash THEN
      RAISE EXCEPTION 'ASSESSMENT_TIMING_FUNCTION_BASELINE_CHANGED: %',expected.signature;
    END IF;
  END LOOP;
  FOR expected IN SELECT roles.name AS role_name, privileges.name AS privilege_name
    FROM (VALUES ('anon'),('authenticated')) roles(name)
    CROSS JOIN (VALUES ('INSERT'),('UPDATE')) privileges(name) LOOP
    SELECT string_agg(column_name,',' ORDER BY column_name) INTO actual_columns
    FROM information_schema.column_privileges
    WHERE table_schema='public' AND table_name='rooms'
      AND grantee=expected.role_name AND privilege_type=expected.privilege_name;
    IF actual_columns IS DISTINCT FROM 'ai_assistant_enabled,ai_assistant_model,ai_assistant_prompt,created_at,description,guard_mode,guard_mode_change_source,guard_mode_changed_at,id,image_url,is_active,op_avatar_url,op_display_name,op_id,password,practice_type,pre_populated_dialogue,scenario_config,title,transfer_learning_enabled,tutor_id,updated_at' THEN
      RAISE EXCEPTION 'ASSESSMENT_TIMING_GRANTS_BASELINE_CHANGED: % %',expected.role_name,expected.privilege_name;
    END IF;
  END LOOP;
END;
$baseline_guard$;

ALTER TABLE public.rooms
  ADD COLUMN assessment_timing text NOT NULL DEFAULT 'exit'
    CHECK (assessment_timing IN ('in_dialogue','exit')),
  ADD COLUMN assessment_timing_locked boolean NOT NULL DEFAULT false;
COMMENT ON COLUMN public.rooms.assessment_timing IS
  'Stored assessment timing. Effective condition is off when in_room_assessment_enabled is false. Timing cannot change after the first learner post.';
COMMENT ON COLUMN public.rooms.assessment_timing_locked IS
  'Durable evidence that a learner has posted; never reset by clearing chat or toggling assessment off. Only trusted server functions may write it.';

UPDATE public.rooms r SET assessment_timing_locked=true
WHERE EXISTS (SELECT 1 FROM public.messages m WHERE m.room_id=r.id AND m.user_role='student')
  OR EXISTS (SELECT 1 FROM public.coverage_evidence e
    JOIN public.checklist_items i ON i.id=e.item_id
    JOIN public.session_checklists c ON c.id=i.checklist_id WHERE c.room_id=r.id);

-- Table writes override column grants. Preserve the baseline's ordinary writable columns,
-- excluding the legacy switch and both new server-owned fields.
REVOKE INSERT, UPDATE ON public.rooms FROM PUBLIC, anon, authenticated;
REVOKE INSERT (assessment_timing,assessment_timing_locked), UPDATE (assessment_timing,assessment_timing_locked)
  ON public.rooms FROM PUBLIC, anon, authenticated;
DO $room_grants$
DECLARE writable_columns text;
BEGIN
  SELECT string_agg(quote_ident(attname),', ' ORDER BY attnum) INTO writable_columns
  FROM pg_attribute WHERE attrelid='public.rooms'::regclass AND attnum>0 AND NOT attisdropped
    AND attname NOT IN ('in_room_assessment_enabled','assessment_timing','assessment_timing_locked');
  EXECUTE format('GRANT INSERT (%s), UPDATE (%s) ON public.rooms TO anon, authenticated',writable_columns,writable_columns);
END;
$room_grants$;

CREATE OR REPLACE FUNCTION public.set_room_assessment_condition_v1(p_room_id uuid, p_condition text, p_actor_id uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'private'
AS $function$
DECLARE updated public.rooms%ROWTYPE;
BEGIN
  IF current_user NOT IN ('postgres','service_role') THEN RAISE EXCEPTION 'FORBIDDEN'; END IF;
  IF p_condition IS NULL OR p_condition NOT IN ('off','in_dialogue','exit') THEN RAISE EXCEPTION 'INVALID_REQUEST'; END IF;
  SELECT * INTO updated FROM public.rooms
  WHERE id=p_room_id AND tutor_id=p_actor_id AND EXISTS (
    SELECT 1 FROM public.users WHERE id=p_actor_id AND "current_role"='tutor'
  ) FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'FORBIDDEN'; END IF;
  IF updated.practice_type='cyberbullying' AND p_condition<>'off' THEN RAISE EXCEPTION 'FORBIDDEN'; END IF;
  IF p_condition<>'off' AND p_condition<>updated.assessment_timing AND updated.assessment_timing_locked THEN
    RAISE EXCEPTION 'ASSESSMENT_TIMING_LOCKED';
  END IF;
  IF p_condition='off' THEN
    UPDATE public.rooms SET in_room_assessment_enabled=false WHERE id=p_room_id RETURNING * INTO updated;
  ELSE
    UPDATE public.rooms SET in_room_assessment_enabled=true,assessment_timing=p_condition
    WHERE id=p_room_id RETURNING * INTO updated;
  END IF;
  RETURN jsonb_build_object('room',to_jsonb(updated));
END;
$function$;
ALTER FUNCTION public.set_room_assessment_condition_v1(uuid,text,uuid) OWNER TO postgres;
REVOKE ALL ON FUNCTION public.set_room_assessment_condition_v1(uuid,text,uuid) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.set_room_assessment_condition_v1(uuid,text,uuid) TO service_role;

-- Live body e0b3c1119418f6acae8f8522c81a40db plus the successful learner-post lock only.
CREATE OR REPLACE FUNCTION public.post_assessment_message_v2(p_room_id uuid, p_content text, p_parent_message_id uuid, p_assessment_id uuid, p_selected_option_ids text[], p_actor_id uuid, p_request_id uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'private'
AS $function$
DECLARE
  v_room public.rooms%ROWTYPE;
  v_assessment private.transfer_assessments%ROWTYPE;
  v_message public.messages%ROWTYPE;
  v_role public.user_role;
  v_selected text[];
BEGIN
  SELECT * INTO v_room FROM public.rooms WHERE id = p_room_id FOR UPDATE;
  SELECT "current_role" INTO v_role FROM public.users WHERE id = p_actor_id;
  IF v_room.id IS NULL OR v_role IS NULL OR NOT (v_room.tutor_id = p_actor_id OR EXISTS (SELECT 1 FROM public.sessions
      WHERE room_id = p_room_id AND student_id = p_actor_id AND status = 'active')) THEN RAISE EXCEPTION 'FORBIDDEN'; END IF;
  SELECT * INTO v_message FROM public.messages WHERE assessment_request_id = p_request_id;
  IF FOUND THEN
    IF v_message.user_id IS DISTINCT FROM p_actor_id OR v_message.room_id IS DISTINCT FROM p_room_id THEN RAISE EXCEPTION 'INVALID_SCOPE'; END IF;
    RETURN jsonb_build_object('message',to_jsonb(v_message));
  END IF;
  IF btrim(COALESCE(p_content,'')) = '' THEN RAISE EXCEPTION 'INVALID_REQUEST'; END IF;
  IF p_parent_message_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM public.messages WHERE id = p_parent_message_id AND room_id = p_room_id)
    THEN RAISE EXCEPTION 'INVALID_SCOPE'; END IF;
  IF p_assessment_id IS NOT NULL THEN
    SELECT * INTO v_assessment FROM private.transfer_assessments WHERE id = p_assessment_id FOR UPDATE;
    IF NOT FOUND OR v_assessment.room_id IS DISTINCT FROM p_room_id OR v_assessment.student_id IS DISTINCT FROM p_actor_id
      OR v_assessment.lifecycle <> 'open' OR v_role <> 'student' THEN RAISE EXCEPTION 'WRONG_LEARNER'; END IF;
    IF p_parent_message_id IS DISTINCT FROM v_assessment.question_message_id THEN RAISE EXCEPTION 'INVALID_SCOPE'; END IF;
    SELECT array_agg(DISTINCT x ORDER BY x) INTO v_selected FROM unnest(p_selected_option_ids) x;
    IF p_selected_option_ids IS NOT NULL AND (v_selected IS NULL OR NOT v_selected <@ ARRAY['A','B','C','D'] OR
      (v_assessment.selection_type = 'single' AND cardinality(v_selected) <> 1)) THEN RAISE EXCEPTION 'ITEM_VALIDATION_FAILED'; END IF;
  END IF;
  INSERT INTO public.messages(room_id,user_id,user_role,content,parent_message_id,assessment_id,
    assessment_selected_option_ids,assessment_request_id)
  VALUES(p_room_id,p_actor_id,v_role,p_content,p_parent_message_id,p_assessment_id,v_selected,p_request_id) RETURNING * INTO v_message;
  IF v_role = 'student' AND NOT v_room.assessment_timing_locked THEN
    UPDATE public.rooms SET assessment_timing_locked=true WHERE id=p_room_id;
  END IF;
  RETURN jsonb_build_object('message',to_jsonb(v_message));
END $function$
;

COMMIT;
