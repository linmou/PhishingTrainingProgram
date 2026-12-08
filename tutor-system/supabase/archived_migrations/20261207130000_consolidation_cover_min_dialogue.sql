-- #!/usr/bin/env psql
-- Purpose: TEMPORARY display patch. Remove once the AI tutor and the coverage classifier are fixed.
-- It hides tutor/classifier disagreement: when a reviewed non-Guard tutor turn carries the AI
-- `consolidation` instruction and replies to a learner message, all of that learner's open targets
-- are forced to covered. This revision adds a minimum-dialogue heuristic: the learner must have sent
-- at least 3 messages in the room up to the replied-to message, because premature consolidations
-- (production rooms 33eec215, 94075618) followed only 1-2 learner messages. Forced transitions use
-- dedupe key prefix `consolidation_auto_cover:` so they can be identified and reverted.

BEGIN;

DO $$
BEGIN
  IF (SELECT md5(pg_get_functiondef('public.send_reviewed_tutor_response(uuid,uuid,uuid,text,boolean,text,text,boolean,text,text,integer,jsonb,text,text,jsonb)'::regprocedure)))
       IS DISTINCT FROM '8523743a515940639e127391cd05577b'
     OR (SELECT md5(pg_get_functiondef('public.apply_learning_event_v1(jsonb)'::regprocedure)))
       IS DISTINCT FROM 'be7a3e9d6d6d80772ff3c4fcb341f580' THEN
    RAISE EXCEPTION 'BASELINE_DRIFT';
  END IF;
END $$;

CREATE OR REPLACE FUNCTION public.send_reviewed_tutor_response(p_room_id uuid, p_tutor_id uuid, p_parent_message_id uuid, p_content text, p_raw_guard_mode boolean, p_raw_instruction text, p_guard_reason text, p_final_guard_mode boolean, p_ai_suggestion text, p_tutor_action text, p_response_time_ms integer, p_context_messages jsonb, p_raw_character text DEFAULT NULL::text, p_final_character text DEFAULT NULL::text, p_generation_provenance jsonb DEFAULT NULL::jsonb)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'private'
AS $function$
DECLARE r rooms%ROWTYPE; m messages%ROWTYPE; f ai_suggestion_feedback%ROWTYPE; persona record; contract text; open_item record;
BEGIN
 SELECT * INTO r FROM rooms WHERE id=p_room_id AND tutor_id=p_tutor_id AND is_active FOR UPDATE;
 IF NOT FOUND OR NOT EXISTS(SELECT FROM users WHERE id=p_tutor_id AND "current_role"='tutor' AND status='active') THEN RAISE EXCEPTION 'FORBIDDEN'; END IF;
 IF btrim(coalesce(p_content,''))='' OR p_final_guard_mode IS NULL OR p_raw_guard_mode IS NULL
   OR p_tutor_action IS NULL OR p_tutor_action NOT IN ('accepted','modified')
   OR btrim(coalesce(p_ai_suggestion,''))='' OR btrim(coalesce(p_guard_reason,''))=''
   OR jsonb_typeof(p_context_messages) IS DISTINCT FROM 'array'
   OR (p_generation_provenance IS NOT NULL AND jsonb_typeof(p_generation_provenance)<>'object') THEN RAISE EXCEPTION 'INVALID_REVIEW'; END IF;
 IF p_parent_message_id IS NOT NULL AND NOT EXISTS(SELECT FROM messages WHERE id=p_parent_message_id AND room_id=p_room_id) THEN RAISE EXCEPTION 'INVALID_PARENT'; END IF;
 SELECT * INTO persona FROM cyberbullying_characters() c WHERE c.character=p_final_character;
 IF r.practice_type='cyberbullying' THEN
   IF persona.character IS NULL OR NOT EXISTS(SELECT FROM cyberbullying_characters() WHERE character=p_raw_character) THEN RAISE EXCEPTION 'INVALID_CHARACTER'; END IF;
   IF p_raw_instruction IS NOT NULL THEN RAISE EXCEPTION 'INVALID_REVIEW'; END IF;
   contract:='cyberbullying_v1';
 ELSE
   IF p_raw_character IS NOT NULL OR p_final_character IS NOT NULL THEN RAISE EXCEPTION 'INVALID_CHARACTER'; END IF;
   IF (NOT p_raw_guard_mode AND p_raw_instruction IS NULL) OR (p_raw_instruction IS NOT NULL AND p_raw_instruction NOT IN (
     'protective_instruction','correction','scaffolding','explanation','consolidation','guard'
   )) THEN RAISE EXCEPTION 'INVALID_REVIEW'; END IF;
   contract:='guard_v1';
 END IF;
 INSERT INTO messages(room_id,user_id,content,user_role,response_mode,parent_message_id,guard_mode,
   character,persona_id,persona_name,persona_avatar,ai_model_used)
 VALUES(p_room_id,p_tutor_id,btrim(p_content),'tutor',(CASE WHEN p_final_guard_mode THEN 'guard' ELSE 'tutoring' END)::tutor_turn_mode,
   p_parent_message_id,p_final_guard_mode,p_final_character,
   CASE WHEN r.practice_type='cyberbullying' THEN persona.persona_id ELSE NULL END,
   CASE WHEN r.practice_type='cyberbullying' THEN persona.persona_name ELSE NULL END,
   CASE WHEN r.practice_type='cyberbullying' THEN persona.persona_avatar ELSE NULL END,
   CASE WHEN r.practice_type='cyberbullying' THEN p_generation_provenance->>'model' ELSE NULL END) RETURNING * INTO m;
 INSERT INTO ai_suggestion_feedback(room_id,tutor_id,parent_message_id,ai_suggestion,tutor_action,tutor_final_response,
   tutor_message_id,response_time_ms,context_messages,raw_guard_mode,raw_instruction,guard_reason,final_guard_mode,
   guard_rectified,contract_version,final_instruction,raw_character,final_character,generation_provenance)
 VALUES(p_room_id,p_tutor_id,p_parent_message_id,p_ai_suggestion,p_tutor_action,btrim(p_content),m.id,p_response_time_ms,
   p_context_messages,p_raw_guard_mode,p_raw_instruction,p_guard_reason,p_final_guard_mode,
   p_raw_guard_mode IS DISTINCT FROM p_final_guard_mode,contract,p_raw_instruction,p_raw_character,p_final_character,p_generation_provenance) RETURNING * INTO f;
 UPDATE rooms SET guard_mode=p_final_guard_mode,guard_mode_changed_at=now(),guard_mode_change_source='reviewed_response'
 WHERE id=p_room_id RETURNING * INTO r;
 -- TEMPORARY patch (remove once the AI tutor and classifier are fixed): a non-Guard consolidation
 -- turn closes tutoring, so cover every open target of the replied-to learner, provided that learner
 -- has sent enough messages for the consolidation to be a genuine ending.
 IF p_raw_instruction='consolidation' AND NOT p_final_guard_mode THEN
   FOR open_item IN
     SELECT i.id, s.student_id FROM messages pm
     JOIN session_checklists s ON s.room_id=p_room_id AND s.student_id=pm.user_id AND s.is_active
     JOIN checklist_items i ON i.checklist_id=s.id AND NOT i.deleted AND i.status<>'covered'
     WHERE pm.id=p_parent_message_id AND pm.room_id=p_room_id AND pm.user_role='student'
       AND (SELECT count(*) FROM messages sm
            WHERE sm.room_id=p_room_id AND sm.user_id=pm.user_id AND sm.user_role='student'
              AND sm.created_at<=pm.created_at)
           >= 3 -- TEMPORARY heuristic from 2 premature production cases; not a validated threshold.
     ORDER BY i.id
   LOOP
     PERFORM apply_learning_event_v1(jsonb_build_object(
       'event_id',gen_random_uuid(),'dedupe_key','consolidation_auto_cover:'||m.id||':'||open_item.id,
       'kind','spontaneous_transfer','room_id',p_room_id,'student_id',open_item.student_id,'item_id',open_item.id,
       'source_message_id',p_parent_message_id,'source_evidence_message_ids',jsonb_build_array(p_parent_message_id),
       'evidence_text','Closed by the tutor consolidation turn','explanation','consolidation_auto_cover',
       'classified_by','tutor'));
   END LOOP;
 END IF;
 RETURN jsonb_build_object('message',to_jsonb(m),'room',to_jsonb(r),'feedback',to_jsonb(f));
END $function$;

COMMIT;
