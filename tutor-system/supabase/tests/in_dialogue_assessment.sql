--!/usr/bin/env psql
-- Test responsibility: OQ-23 prepare due-event consumption and unchanged reviewed delivery RPCs.
-- Real analysis, delivery, posting and grading RPCs; fixtures roll back. Run after the pending migration.
BEGIN;
CREATE FUNCTION pg_temp.analyze_final_target(
  room_id uuid, student_id uuid, tutor_id uuid, item_id uuid,
  kind text
) RETURNS uuid LANGUAGE plpgsql AS $function$
DECLARE
  message_id uuid := gen_random_uuid();
  evidence text := 'I will verify independently through the official app.';
BEGIN
  INSERT INTO public.messages(id, room_id, user_id, user_role, content, created_at)
  VALUES (message_id, room_id, student_id, 'student', evidence, clock_timestamp());
  PERFORM public.apply_transfer_message_analysis_v1(
    room_id, message_id, tutor_id, gen_random_uuid(), jsonb_build_object(
      'events', CASE WHEN kind IS NULL THEN '[]'::jsonb ELSE jsonb_build_array(jsonb_build_object(
        'item_id', item_id, 'kind', kind, 'evidence_type', 'explanation',
        'evidence_message_id', message_id, 'evidence_quote', evidence,
        'explanation', 'Accepted fixture evidence for the requested transition.'
      )) END,
      'explanation', 'Deterministic fixture analysis.'
    )
  );
  -- Production RPCs use separate transactions; preserve that chronological order in this rollback fixture.
  UPDATE private.learning_event_inbox SET applied_at=clock_timestamp()
    WHERE source_message_id=message_id AND processing_state='applied';
  UPDATE public.checklist_updates SET created_at=clock_timestamp()
    WHERE event_id IN (SELECT event_id FROM private.learning_event_inbox WHERE source_message_id=message_id);
  RETURN message_id;
END;
$function$;

-- Test responsibility: post_assessment_message_v2 enforces the ordinary-post gate by stored timing.
CREATE FUNCTION pg_temp.expect_ordinary_post(room_id uuid, actor_id uuid, blocked boolean)
RETURNS void LANGUAGE plpgsql AS $function$
DECLARE
  denied boolean := false;
  request_id uuid := gen_random_uuid();
  result jsonb;
BEGIN
  BEGIN
    result := public.post_assessment_message_v2(room_id,'An ordinary conversation post',NULL,NULL,NULL,actor_id,request_id);
  EXCEPTION WHEN raise_exception THEN
    IF SQLERRM <> 'ASSESSMENT_ANSWER_REQUIRED' THEN RAISE; END IF;
    denied := true;
  END;
  IF denied IS DISTINCT FROM blocked THEN RAISE EXCEPTION 'Unexpected ordinary-post gate: blocked %, got %',blocked,denied; END IF;
  IF blocked AND EXISTS(SELECT 1 FROM public.messages WHERE assessment_request_id=request_id) THEN
    RAISE EXCEPTION 'Rejected ordinary post persisted';
  END IF;
  IF NOT blocked AND result->'message'->>'content' IS DISTINCT FROM 'An ordinary conversation post' THEN
    RAISE EXCEPTION 'Ordinary post did not persist';
  END IF;
END;
$function$;

CREATE FUNCTION pg_temp.expect_final_due(
  room_id uuid, focus_id uuid, checklist_id uuid, tutor_id uuid, expected_item uuid, label text
) RETURNS void LANGUAGE plpgsql AS $function$
DECLARE
  result jsonb;
BEGIN
  result := public.prepare_transfer_assessment_context_v1(
    room_id, focus_id, checklist_id, tutor_id, gen_random_uuid()
  );
  IF (result->>'selected_target_item_id')::uuid IS DISTINCT FROM expected_item
    OR (result->>'no_assessment_due')::boolean IS DISTINCT FROM (expected_item IS NULL) THEN
    RAISE EXCEPTION '%: unexpected assessment readiness: %', label, result;
  END IF;
END;
$function$;

CREATE FUNCTION pg_temp.deliver_final_assessment(
  room_id uuid, student_id uuid, checklist_id uuid, item_id uuid,
  focus_id uuid, evidence_id uuid, tutor_id uuid, changed_context text
) RETURNS jsonb LANGUAGE plpgsql AS $function$
BEGIN
  RETURN public.send_reviewed_transfer_assessment_v1(
    jsonb_build_object('target_item_id', item_id, 'reason', 'Verify developed understanding.',
      'assessment', jsonb_build_object(
        'selection_type', 'single', 'stem', 'Which action verifies this new request independently?',
        'options', '[{"id":"A","text":"Reply"},{"id":"B","text":"Use the official app"},{"id":"C","text":"Pay immediately"},{"id":"D","text":"Forward"}]'::jsonb,
        'correct_option_ids', '["B"]'::jsonb,
        'learner_safe_explanation', 'Use a separate trusted channel.',
        'transfer_basis', jsonb_build_object(
          'concept_rule', 'Independent verification', 'source_context', 'Account warning email',
          'changed_context', changed_context,
          'source_evidence_message_ids', jsonb_build_array(evidence_id)
        )
      )
    ), room_id, student_id, checklist_id, item_id, focus_id, tutor_id, gen_random_uuid()
  );
END;
$function$;

DO $test$
DECLARE
  tutor uuid := gen_random_uuid(); student uuid := gen_random_uuid();
  room uuid; checklist uuid; item uuid; second_item uuid;
  focus uuid; evidence uuid; question uuid; assessment uuid; answer uuid;
  result jsonb; again jsonb; original_hash text; consumed_event uuid;
  timing text; scenario text; denied boolean; enabled boolean;
BEGIN
  INSERT INTO public.users(id,email,display_name,"current_role",status) VALUES
    (tutor,tutor||'@example.invalid','Due tutor','tutor','active'),
    (student,student||'@example.invalid','Due learner','student','active');
  PERFORM set_config('app.transfer_operation','on',true);
  FOREACH timing IN ARRAY ARRAY['in_dialogue','exit'] LOOP
    FOREACH scenario IN ARRAY ARRAY['pending','partial','spontaneous','manual','pass','contradiction','fail','cancelled','two_targets'] LOOP
      room := gen_random_uuid(); checklist := gen_random_uuid(); item := gen_random_uuid();
      INSERT INTO public.rooms(id,tutor_id,title,transfer_learning_enabled,assessment_timing)
        VALUES(room,tutor,timing||' '||scenario,true,timing);
      INSERT INTO public.sessions(room_id,tutor_id,student_id,status) VALUES(room,tutor,student,'active');
      INSERT INTO public.session_checklists(id,room_id,student_id,template_name,progress_policy_version)
        VALUES(checklist,room,student,'Due fixture','transfer_v1');
      INSERT INTO public.checklist_items(id,checklist_id,area_text,item_type,priority,status,understanding_level)
        VALUES(item,checklist,'Independent verification','understanding','critical','pending','none');
      PERFORM public.start_learner_visit_v1(room,student,gen_random_uuid());
      IF scenario='manual' THEN
        PERFORM public.edit_room_checklist_v1(room,tutor,gen_random_uuid(),'set_status',item,'{"status":"covered"}');
        focus := pg_temp.analyze_final_target(room,student,tutor,item,NULL);
        PERFORM pg_temp.expect_final_due(room,focus,checklist,tutor,NULL,'manual Covered');
        RAISE NOTICE 'PASS: % manual Covered not due',timing;
        CONTINUE;
      END IF;
      IF scenario='partial' THEN
        focus := pg_temp.analyze_final_target(room,student,tutor,item,'initial_signal');
        PERFORM pg_temp.expect_final_due(room,focus,checklist,tutor,NULL,'Partial not due');
      END IF;
      focus := pg_temp.analyze_final_target(room,student,tutor,item,
        CASE WHEN scenario='spontaneous' THEN 'spontaneous_transfer' ELSE 'demonstrated_understanding' END);
      evidence := focus;
      consumed_event := private.transfer_assessment_due_event(item);
      IF consumed_event IS NULL THEN RAISE EXCEPTION '% % missing due event',timing,scenario; END IF;
      PERFORM pg_temp.expect_final_due(room,focus,checklist,tutor,item,'Covered due');
      result := public.prepare_transfer_assessment_context_v1(room,focus,checklist,tutor,gen_random_uuid());
      again := public.prepare_transfer_assessment_context_v1(room,focus,checklist,tutor,gen_random_uuid());
      original_hash := result->'context'->>'progress_snapshot_hash';
      IF original_hash IS DISTINCT FROM again->'context'->>'progress_snapshot_hash'
        OR result->'context'->>'feedback_required' IS DISTINCT FROM 'false' THEN
        RAISE EXCEPTION 'Hash unstable or feedback required: % %',timing,scenario;
      END IF;
      PERFORM public.start_learner_visit_v1(room,student,gen_random_uuid());
      again := public.prepare_transfer_assessment_context_v1(room,focus,checklist,tutor,gen_random_uuid());
      IF original_hash IS DISTINCT FROM again->'context'->>'progress_snapshot_hash' THEN
        RAISE EXCEPTION 'Visit changed snapshot';
      END IF;
      UPDATE public.rooms SET guard_mode=true WHERE id=room;
      PERFORM pg_temp.expect_final_due(room,focus,checklist,tutor,NULL,'Guard blocks');
      UPDATE public.rooms SET guard_mode=false WHERE id=room;
      IF scenario IN ('pending','partial','spontaneous') THEN
        RAISE NOTICE 'PASS: % % due, stable hash, no feedback, Guard blocks',timing,scenario;
        CONTINUE;
      END IF;
      IF scenario='two_targets' THEN
        second_item := gen_random_uuid();
        INSERT INTO public.checklist_items(id,checklist_id,area_text,item_type,priority,status,understanding_level)
          VALUES(second_item,checklist,'Check domain','understanding','important','pending','none');
        focus := pg_temp.analyze_final_target(room,student,tutor,second_item,'demonstrated_understanding');
        PERFORM pg_temp.expect_final_due(room,focus,checklist,tutor,item,'Highest priority first');
        result := public.prepare_transfer_assessment_context_v1(room,focus,checklist,tutor,gen_random_uuid());
        IF jsonb_array_length(result->'context'->'eligible_assessment_item_ids')<>2 THEN
          RAISE EXCEPTION 'Expected two due targets';
        END IF;
      END IF;
      result := pg_temp.deliver_final_assessment(room,student,checklist,item,focus,evidence,tutor,'First scenario');
      question := (result->'message'->>'id')::uuid;
      SELECT id INTO STRICT assessment FROM private.transfer_assessments WHERE question_message_id=question;
      -- RPCs normally run in separate transactions. Match their ordering inside this atomic test.
      UPDATE private.transfer_assessments SET created_at=clock_timestamp() WHERE id=assessment;
      IF scenario IN ('pass','fail') THEN
        FOREACH enabled IN ARRAY ARRAY[true,false] LOOP
          UPDATE public.rooms SET in_room_assessment_enabled=enabled WHERE id=room;
          PERFORM pg_temp.expect_ordinary_post(room,student,timing='in_dialogue');
          PERFORM pg_temp.expect_ordinary_post(room,tutor,false);
        END LOOP;
        -- Existing questions remain answerable when new assessments are switched off.
        RAISE NOTICE 'PASS: % % open-question ordinary-post gate on/off and tutor exemption',timing,scenario;
      END IF;
      IF scenario='two_targets' THEN
        PERFORM pg_temp.expect_final_due(room,focus,checklist,tutor,
          CASE WHEN timing='exit' THEN second_item ELSE NULL END,'Open question gate');
        IF timing='in_dialogue' THEN
          denied := false;
          BEGIN
            PERFORM pg_temp.deliver_final_assessment(room,student,checklist,second_item,focus,focus,tutor,'Second scenario');
          EXCEPTION WHEN raise_exception THEN
            IF SQLERRM<>'ASSESSMENT_NOT_ELIGIBLE' THEN RAISE; END IF;
            denied := true;
          END;
          IF NOT denied THEN RAISE EXCEPTION 'Second item accepted while open'; END IF;
        ELSE
          PERFORM pg_temp.deliver_final_assessment(room,student,checklist,second_item,focus,focus,tutor,'Second scenario');
        END IF;
        IF (SELECT count(*) FROM private.transfer_assessments WHERE room_id=room AND lifecycle='open')
          <> (CASE WHEN timing='exit' THEN 2 ELSE 1 END) THEN RAISE EXCEPTION 'Wrong open assessment count'; END IF;
        RAISE NOTICE 'PASS: % priority and cross-item delivery gate',timing;
        CONTINUE;
      END IF;
      IF scenario='cancelled' THEN
        PERFORM pg_temp.expect_ordinary_post(room,student,timing='in_dialogue');
        UPDATE private.transfer_assessments SET lifecycle='cancelled',closed_at=clock_timestamp() WHERE id=assessment;
        UPDATE public.messages SET assessment_lifecycle='cancelled' WHERE id=question;
        PERFORM pg_temp.expect_ordinary_post(room,student,false);
        PERFORM pg_temp.expect_final_due(room,focus,checklist,tutor,item,'Cancelled does not consume due');
        RAISE NOTICE 'PASS: % cancelled replacement due',timing;
        CONTINUE;
      END IF;
      IF scenario='fail' THEN
        result := public.post_assessment_message_v2(room,'A',question,assessment,ARRAY['A'],student,gen_random_uuid());
        answer := (result->'message'->>'id')::uuid;
        result := public.process_assessment_message_v2(assessment,answer,student,gen_random_uuid(),0,'open','retry',ARRAY['A'],
          '{"status":"covered","understanding_level":"good"}',NULL);
        IF result->>'processing_state' IS DISTINCT FROM 'applied' THEN RAISE EXCEPTION 'Retry failed: %',result; END IF;
        PERFORM pg_temp.expect_ordinary_post(room,student,timing='in_dialogue');
      END IF;
      result := public.post_assessment_message_v2(room,CASE WHEN scenario='fail' THEN 'A' ELSE 'B' END,
        question,assessment,CASE WHEN scenario='fail' THEN ARRAY['A'] ELSE ARRAY['B'] END,student,gen_random_uuid());
      answer := (result->'message'->>'id')::uuid;
      result := public.process_assessment_message_v2(assessment,answer,student,gen_random_uuid(),
        CASE WHEN scenario='fail' THEN 1 ELSE 0 END,'open',CASE WHEN scenario='fail' THEN 'failed' ELSE 'passed' END,
        CASE WHEN scenario='fail' THEN ARRAY['A'] ELSE ARRAY['B'] END,
        CASE WHEN scenario='fail' THEN '{"status":"needs_review","understanding_level":"basic"}'::jsonb
          ELSE '{"status":"covered","understanding_level":"good"}'::jsonb END,
        CASE WHEN scenario='fail' THEN 'assessment_fail' ELSE 'assessment_pass' END);
      IF result->>'processing_state' IS DISTINCT FROM 'applied' THEN RAISE EXCEPTION 'Grading failed: %',result; END IF;
      IF scenario IN ('pass','fail') THEN
        FOREACH enabled IN ARRAY ARRAY[false,true] LOOP
          UPDATE public.rooms SET in_room_assessment_enabled=enabled WHERE id=room;
          PERFORM pg_temp.expect_ordinary_post(room,student,false);
        END LOOP;
        RAISE NOTICE 'PASS: % % answer accepted while off; terminal result unlocks ordinary posts on/off',timing,scenario;
      END IF;
      PERFORM pg_temp.expect_final_due(room,focus,checklist,tutor,NULL,'Result consumes due');
      IF scenario='fail' AND (SELECT status FROM public.checklist_items WHERE id=item)<>'needs_review' THEN
        RAISE EXCEPTION 'Failure did not move progress to needs_review';
      END IF;
      IF scenario='pass' THEN
        PERFORM public.start_learner_visit_v1(room,student,gen_random_uuid());
        PERFORM pg_temp.expect_final_due(room,focus,checklist,tutor,
          CASE WHEN timing='exit' THEN item ELSE NULL END,'Next visit after pass');
      ELSE
        IF scenario='contradiction' THEN
          focus := pg_temp.analyze_final_target(room,student,tutor,item,'contradiction');
          PERFORM pg_temp.expect_final_due(room,focus,checklist,tutor,NULL,'Contradiction not due');
        END IF;
        focus := pg_temp.analyze_final_target(room,student,tutor,item,'post_repair_signal');
        PERFORM pg_temp.expect_final_due(room,focus,checklist,tutor,NULL,'Repair signal alone not due');
        focus := pg_temp.analyze_final_target(room,student,tutor,item,'demonstrated_understanding');
        IF private.transfer_assessment_due_event(item) IS NULL
          OR private.transfer_assessment_due_event(item)=consumed_event THEN
          RAISE EXCEPTION 'No fresh due event: %, %, updates %, events %',timing,scenario,
            (SELECT jsonb_agg(to_jsonb(u)) FROM public.checklist_updates u WHERE u.item_id=item),
            (SELECT jsonb_agg(to_jsonb(e)) FROM private.learning_event_inbox e WHERE e.item_id=item);
        END IF;
        PERFORM pg_temp.expect_final_due(room,focus,checklist,tutor,
          CASE WHEN timing='in_dialogue' THEN item ELSE NULL END,'New Covered in same visit');
        PERFORM public.start_learner_visit_v1(room,student,gen_random_uuid());
        PERFORM pg_temp.expect_final_due(room,focus,checklist,tutor,item,'New Covered and new visit');
      END IF;
      RAISE NOTICE 'PASS: % % result and renewed eligibility',timing,scenario;
    END LOOP;
  END LOOP;
  room := gen_random_uuid();
  INSERT INTO public.rooms(id,tutor_id,title,practice_type,scenario_config)
    VALUES(room,tutor,'Cyber delivery boundary','cyberbullying',
      '{"id":"timing-test","source_commit":"fixture","post":{"text":"Example","image":"example.png","author":{"id":"author","name":"Author"}},"initial_comments":[]}');
  denied := false;
  BEGIN
    PERFORM public.set_room_assessment_condition_v1(room,'in_dialogue',tutor);
  EXCEPTION WHEN raise_exception THEN
    IF SQLERRM<>'FORBIDDEN' THEN RAISE; END IF;
    denied := true;
  END;
  IF NOT denied THEN RAISE EXCEPTION 'Cyberbullying accepted assessment condition'; END IF;
  denied := false;
  BEGIN
    PERFORM public.send_reviewed_transfer_assessment_v1('{}',room,student,checklist,item,focus,tutor,gen_random_uuid());
  EXCEPTION WHEN raise_exception THEN
    -- The unchanged live sender checks the forced-off flag before prepare.
    IF SQLERRM<>'IN_ROOM_ASSESSMENT_DISABLED' THEN RAISE; END IF;
    denied := true;
  END;
  IF NOT denied OR EXISTS(SELECT 1 FROM private.transfer_assessments WHERE room_id=room) THEN
    RAISE EXCEPTION 'Cyberbullying delivered a transfer assessment';
  END IF;
  RAISE NOTICE 'PASS: cyberbullying configure FORBIDDEN; live sender IN_ROOM_ASSESSMENT_DISABLED';
END;
$test$;
ROLLBACK;
