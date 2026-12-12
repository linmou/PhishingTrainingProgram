--!/usr/bin/env psql
-- OQ-23 Slices 1-3: assessment condition, durable timing lock, and in-dialogue due/delivery gates.
-- Run in one transaction. Function hashes and room grants come from plan/oq23-assessment-timing/baseline.
-- Exit eligibility is preserved verbatim; in-dialogue eligibility consumes learning events.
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

-- Live body e0b3c1119418f6acae8f8522c81a40db plus the learner-post lock and inline answer gate.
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
  IF v_role = 'student' AND p_assessment_id IS NULL AND v_room.assessment_timing = 'in_dialogue'
    AND EXISTS (SELECT 1 FROM private.transfer_assessments
      WHERE room_id = p_room_id AND student_id = p_actor_id AND lifecycle = 'open') THEN
    RAISE EXCEPTION 'ASSESSMENT_ANSWER_REQUIRED';
  END IF;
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

CREATE OR REPLACE FUNCTION public.prepare_transfer_assessment_context_v1(p_room_id uuid, p_focus_student_message_id uuid, p_checklist_id uuid, p_actor_id uuid, p_request_id uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public', 'private'
AS $function$
BEGIN
  IF EXISTS (SELECT 1 FROM public.rooms WHERE id = p_room_id AND assessment_timing = 'in_dialogue') THEN
DECLARE
  v_message messages%ROWTYPE;
  v_checklist session_checklists%ROWTYPE;
  v_room rooms%ROWTYPE;
  v_marker private.learning_event_inbox%ROWTYPE;
  v_items jsonb;
  v_eligible jsonb;
  v_selected uuid;
  v_blocked boolean;
BEGIN
  IF current_user NOT IN ('service_role', 'postgres') THEN RAISE EXCEPTION 'FORBIDDEN'; END IF;
  SELECT * INTO v_room FROM rooms WHERE id = p_room_id AND tutor_id = p_actor_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'FORBIDDEN'; END IF;
  IF NOT v_room.in_room_assessment_enabled THEN RAISE EXCEPTION 'IN_ROOM_ASSESSMENT_DISABLED'; END IF;
  SELECT * INTO v_message FROM messages
  WHERE id = p_focus_student_message_id AND room_id = p_room_id AND user_role = 'student'
    AND assessment_id IS NULL;
  IF NOT FOUND THEN RAISE EXCEPTION 'INVALID_SCOPE'; END IF;
  SELECT * INTO v_checklist FROM session_checklists WHERE id = p_checklist_id
    AND room_id = p_room_id AND student_id = v_message.user_id
    AND progress_policy_version = 'transfer_v1' AND is_active;
  IF NOT FOUND OR NOT EXISTS (
    SELECT 1 FROM checklist_items WHERE checklist_id = v_checklist.id AND NOT deleted
  ) THEN RAISE EXCEPTION 'TARGET_SETUP_REQUIRED'; END IF;
  SELECT * INTO v_marker FROM private.learning_event_inbox
  WHERE dedupe_key = 'analysis:' || p_focus_student_message_id::text;
  IF NOT FOUND OR v_marker.processing_state NOT IN ('applied', 'no_change', 'deferred_guard') THEN
    RAISE EXCEPTION 'ANALYSIS_INCOMPLETE';
  END IF;
  IF v_marker.processing_state = 'deferred_guard' AND v_room.guard_mode = false THEN
    RAISE EXCEPTION 'ANALYSIS_INCOMPLETE';
  END IF;

  v_blocked := v_room.guard_mode = true OR EXISTS (
    SELECT 1 FROM private.transfer_assessments ta
    WHERE ta.room_id = p_room_id AND ta.student_id = v_message.user_id
      AND ta.lifecycle = 'open'
  );

  SELECT jsonb_agg(jsonb_build_object(
    'id', ci.id, 'area_text', ci.area_text, 'priority', ci.priority,
    'status', ci.status, 'understanding_level', ci.understanding_level,
    'relevant_evidence_message_ids', COALESCE((
      SELECT jsonb_agg(DISTINCT ce.message_id) FROM coverage_evidence ce
      WHERE ce.item_id = ci.id AND ce.message_id IS NOT NULL
    ), '[]'::jsonb),
    'repair_message_id', (
      SELECT le.source_message_id FROM private.learning_event_inbox le
      WHERE le.item_id = ci.id AND le.event_kind = 'post_repair_signal'
        AND le.processing_state = 'applied' ORDER BY le.applied_at DESC LIMIT 1
    )
  ) ORDER BY ci.id) INTO v_items FROM checklist_items ci
  WHERE ci.checklist_id = v_checklist.id AND NOT ci.deleted;

  SELECT COALESCE(jsonb_agg(ci.id ORDER BY
    CASE ci.priority WHEN 'critical' THEN 0 WHEN 'important' THEN 1 ELSE 2 END,
    ci.id), '[]'::jsonb) INTO v_eligible FROM checklist_items ci
  WHERE ci.checklist_id = v_checklist.id AND NOT ci.deleted
    AND ci.status = 'covered' AND ci.understanding_level = 'good'
    AND EXISTS (
      SELECT 1 FROM coverage_evidence ce JOIN messages m ON m.id = ce.message_id
      WHERE ce.item_id = ci.id AND m.room_id = p_room_id
        AND m.user_id = v_message.user_id AND m.user_role = 'student'
    ) AND EXISTS (
      SELECT 1 FROM private.learning_event_inbox due
      JOIN public.messages evidence ON evidence.id = due.source_message_id
      WHERE due.event_id = private.transfer_assessment_due_event(ci.id)
        AND evidence.room_id = p_room_id AND evidence.user_id = v_message.user_id
        AND (evidence.created_at, evidence.id) <= (v_message.created_at, v_message.id)
    ) AND NOT v_blocked
    AND NOT EXISTS (
      SELECT 1 FROM private.transfer_assessments ta
      WHERE ta.room_id = p_room_id AND ta.student_id = v_message.user_id AND ta.item_id = ci.id
        AND ta.lifecycle <> 'cancelled'
        AND ta.created_at >= (
          SELECT due.applied_at FROM private.learning_event_inbox due
          WHERE due.event_id = private.transfer_assessment_due_event(ci.id)
        )
    );
  SELECT (value #>> '{}')::uuid INTO v_selected
  FROM jsonb_array_elements(v_eligible) value LIMIT 1;

  RETURN jsonb_build_object(
    'room_id', p_room_id, 'student_id', v_message.user_id,
    'checklist_id', v_checklist.id,
    'focus_student_message_id', v_message.id,
    'selected_target_item_id', v_selected,
    'no_assessment_due', v_selected IS NULL,
    'context', jsonb_build_object(
      'room_id', p_room_id, 'checklist_id', v_checklist.id,
      'focus_student_id', v_message.user_id,
      'focus_student_message', jsonb_build_object('id', v_message.id,
        'room_id', p_room_id, 'user_id', v_message.user_id,
        'user_role', 'student', 'content', v_message.content),
      'prior_guard_mode', v_room.guard_mode,
      'checklist_items', v_items,
      'eligible_assessment_item_ids', v_eligible,
      'unresolved_assessment', NULL,
      'feedback_required', false,
      'progress_snapshot_hash', md5(v_items::text || v_message.id::text)
    )
  );
END;
  ELSE
-- Exit body copied verbatim from the guarded live baseline.
DECLARE
  v_message messages%ROWTYPE;
  v_checklist session_checklists%ROWTYPE;
  v_room rooms%ROWTYPE;
  v_marker private.learning_event_inbox%ROWTYPE;
  v_items jsonb;
  v_eligible jsonb;
  v_selected uuid;
  v_visit_start timestamptz;
  v_blocked boolean;
BEGIN
  IF current_user NOT IN ('service_role', 'postgres') THEN RAISE EXCEPTION 'FORBIDDEN'; END IF;
  SELECT * INTO v_room FROM rooms WHERE id = p_room_id AND tutor_id = p_actor_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'FORBIDDEN'; END IF;
  IF NOT v_room.in_room_assessment_enabled THEN RAISE EXCEPTION 'IN_ROOM_ASSESSMENT_DISABLED'; END IF;
  SELECT * INTO v_message FROM messages
  WHERE id = p_focus_student_message_id AND room_id = p_room_id AND user_role = 'student'
    AND assessment_id IS NULL;
  IF NOT FOUND THEN RAISE EXCEPTION 'INVALID_SCOPE'; END IF;
  SELECT * INTO v_checklist FROM session_checklists WHERE id = p_checklist_id
    AND room_id = p_room_id AND student_id = v_message.user_id
    AND progress_policy_version = 'transfer_v1' AND is_active;
  IF NOT FOUND OR NOT EXISTS (
    SELECT 1 FROM checklist_items WHERE checklist_id = v_checklist.id AND NOT deleted
  ) THEN RAISE EXCEPTION 'TARGET_SETUP_REQUIRED'; END IF;
  SELECT * INTO v_marker FROM private.learning_event_inbox
  WHERE dedupe_key = 'analysis:' || p_focus_student_message_id::text;
  IF NOT FOUND OR v_marker.processing_state NOT IN ('applied', 'no_change', 'deferred_guard') THEN
    RAISE EXCEPTION 'ANALYSIS_INCOMPLETE';
  END IF;
  IF v_marker.processing_state = 'deferred_guard' AND v_room.guard_mode = false THEN
    RAISE EXCEPTION 'ANALYSIS_INCOMPLETE';
  END IF;

  SELECT max(started_at) INTO v_visit_start FROM private.learner_visits
    WHERE room_id = p_room_id AND student_id = v_message.user_id;
  v_blocked := v_room.guard_mode = true;

  SELECT jsonb_agg(jsonb_build_object(
    'id', ci.id, 'area_text', ci.area_text, 'priority', ci.priority,
    'status', ci.status, 'understanding_level', ci.understanding_level,
    'relevant_evidence_message_ids', COALESCE((
      SELECT jsonb_agg(DISTINCT ce.message_id) FROM coverage_evidence ce
      WHERE ce.item_id = ci.id AND ce.message_id IS NOT NULL
    ), '[]'::jsonb),
    'repair_message_id', (
      SELECT le.source_message_id FROM private.learning_event_inbox le
      WHERE le.item_id = ci.id AND le.event_kind = 'post_repair_signal'
        AND le.processing_state = 'applied' ORDER BY le.applied_at DESC LIMIT 1
    )
  ) ORDER BY ci.id) INTO v_items FROM checklist_items ci
  WHERE ci.checklist_id = v_checklist.id AND NOT ci.deleted;

  SELECT COALESCE(jsonb_agg(ci.id ORDER BY
    CASE ci.priority WHEN 'critical' THEN 0 WHEN 'important' THEN 1 ELSE 2 END,
    ci.id), '[]'::jsonb) INTO v_eligible FROM checklist_items ci
  WHERE ci.checklist_id = v_checklist.id AND NOT ci.deleted
    AND ci.status = 'covered' AND ci.understanding_level = 'good'
    AND EXISTS (
      SELECT 1 FROM coverage_evidence ce JOIN messages m ON m.id = ce.message_id
      WHERE ce.item_id = ci.id AND m.room_id = p_room_id
        AND m.user_id = v_message.user_id AND m.user_role = 'student'
    ) AND EXISTS (
      SELECT 1 FROM private.learning_event_inbox due
      JOIN public.messages evidence ON evidence.id = due.source_message_id
      WHERE due.event_id = private.transfer_assessment_due_event(ci.id)
        AND evidence.room_id = p_room_id AND evidence.user_id = v_message.user_id
        AND (evidence.created_at, evidence.id) <= (v_message.created_at, v_message.id)
    ) AND NOT v_blocked
    AND NOT EXISTS (
      SELECT 1 FROM private.transfer_assessments ta
      WHERE ta.room_id = p_room_id AND ta.student_id = v_message.user_id AND ta.item_id = ci.id
        AND (ta.lifecycle = 'open'
          OR (ta.lifecycle <> 'cancelled' AND ta.created_at >= COALESCE(v_visit_start, '-infinity'::timestamptz))
          OR (ta.lifecycle IN ('passed', 'failed') AND ta.closed_at >= COALESCE(v_visit_start, '-infinity'::timestamptz)))
    );
  SELECT (value #>> '{}')::uuid INTO v_selected
  FROM jsonb_array_elements(v_eligible) value LIMIT 1;

  RETURN jsonb_build_object(
    'room_id', p_room_id, 'student_id', v_message.user_id,
    'checklist_id', v_checklist.id,
    'focus_student_message_id', v_message.id,
    'selected_target_item_id', v_selected,
    'no_assessment_due', v_selected IS NULL,
    'context', jsonb_build_object(
      'room_id', p_room_id, 'checklist_id', v_checklist.id,
      'focus_student_id', v_message.user_id,
      'focus_student_message', jsonb_build_object('id', v_message.id,
        'room_id', p_room_id, 'user_id', v_message.user_id,
        'user_role', 'student', 'content', v_message.content),
      'prior_guard_mode', v_room.guard_mode,
      'checklist_items', v_items,
      'eligible_assessment_item_ids', v_eligible,
      'unresolved_assessment', NULL,
      'feedback_required', false,
      'progress_snapshot_hash', md5(v_items::text || v_message.id::text)
    )
  );
END;
  END IF;
END;
$function$;

COMMIT;
