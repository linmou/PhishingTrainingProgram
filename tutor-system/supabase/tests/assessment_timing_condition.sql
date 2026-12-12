--!/usr/bin/env psql
-- Test responsibility: 20261212000000_assessment_timing_condition.sql; settings, durable learner-post lock, backfill and write permissions.
-- Run after the migration on a disposable baseline. For controlled pre-migration backfill fixtures,
-- run on a fresh baseline with -v migration_file=tutor-system/supabase/archived_migrations/20261212000000_assessment_timing_condition.sql.
\set ON_ERROR_STOP on

\if :{?migration_file}
CREATE TEMP TABLE timing_existing_rooms AS SELECT id,in_room_assessment_enabled FROM public.rooms;
CREATE TEMP TABLE timing_backfill_fixture(room_id uuid, expected_locked boolean, label text);
DO $setup$
DECLARE
  tutor uuid := gen_random_uuid(); learner uuid := gen_random_uuid();
  room uuid; checklist uuid; item uuid; label text;
BEGIN
  INSERT INTO public.users(id,"current_role") VALUES(tutor,'tutor'),(learner,'student');
  PERFORM set_config('app.transfer_operation','on',true);
  FOREACH label IN ARRAY ARRAY['unused','tutor_only','learner_message','cleared_progress'] LOOP
    room := gen_random_uuid(); checklist := gen_random_uuid(); item := gen_random_uuid();
    INSERT INTO public.rooms(id,tutor_id,title) VALUES(room,tutor,'Timing backfill '||label);
    INSERT INTO timing_backfill_fixture VALUES(room,label IN ('learner_message','cleared_progress'),label);
    IF label IN ('tutor_only','learner_message') THEN
      INSERT INTO public.messages(room_id,user_id,user_role,content)
      VALUES(room,CASE WHEN label='tutor_only' THEN tutor ELSE learner END,
        CASE WHEN label='tutor_only' THEN 'tutor' ELSE 'student' END::public.user_role,'Existing post');
    ELSIF label='cleared_progress' THEN
      INSERT INTO public.session_checklists(id,room_id,student_id,template_name,progress_policy_version)
      VALUES(checklist,room,learner,'Timing backfill','transfer_v1');
      INSERT INTO public.checklist_items(id,checklist_id,area_text,item_type,priority,status,understanding_level)
      VALUES(item,checklist,'Verify independently','verification_step','important','covered','good');
      INSERT INTO public.coverage_evidence(item_id,message_id,evidence_text,analysis,confidence_score,detection_method)
      VALUES(item,NULL,'Evidence retained after clearing chat','Retained learner evidence',90,'ai_analysis');
    END IF;
  END LOOP;
END;
$setup$;
\i :migration_file
DO $verify_backfill$
BEGIN
  IF EXISTS (SELECT 1 FROM timing_existing_rooms b FULL JOIN public.rooms r ON r.id=b.id
    WHERE (b.id IS NOT NULL AND (r.id IS NULL OR r.in_room_assessment_enabled IS DISTINCT FROM b.in_room_assessment_enabled))
      OR (b.id IS NULL AND NOT EXISTS (SELECT 1 FROM timing_backfill_fixture f WHERE f.room_id=r.id))) THEN
    RAISE EXCEPTION 'Migration changed existing enabled/off conditions or room membership';
  END IF;
  IF EXISTS (SELECT 1 FROM timing_backfill_fixture f JOIN public.rooms r ON r.id=f.room_id
    WHERE r.assessment_timing_locked IS DISTINCT FROM f.expected_locked) THEN
    RAISE EXCEPTION 'Controlled backfill did not lock only used rooms';
  END IF;
  RAISE NOTICE 'PASS: backfill learner messages and retained evidence; unused and tutor-only rooms unlocked (4 cases)';
END;
$verify_backfill$;
\endif

BEGIN;
CREATE TEMP TABLE timing_results(case_id text PRIMARY KEY) ON COMMIT DROP;
CREATE FUNCTION pg_temp.expect_timing_error(room_id uuid, condition text, actor_id uuid, expected text)
RETURNS void LANGUAGE plpgsql AS $function$
BEGIN
  BEGIN
    PERFORM public.set_room_assessment_condition_v1(room_id,condition,actor_id);
  EXCEPTION WHEN OTHERS THEN
    IF SQLERRM=expected THEN RETURN; END IF;
    RAISE;
  END;
  RAISE EXCEPTION 'Expected %, setting % was accepted',expected,condition;
END;
$function$;

DO $test$
DECLARE
  tutor uuid := gen_random_uuid(); learner uuid := gen_random_uuid(); other_tutor uuid := gen_random_uuid();
  room uuid; cyber uuid; checklist uuid; item uuid; question uuid; assessment uuid; focus uuid;
  result jsonb; timing text; other_timing text; has_assessment boolean; initially_enabled boolean;
  request uuid; first_post jsonb; prefix text;
BEGIN
  -- Run before adding post-migration fixtures: historical evidence must match the backfill exactly.
  IF EXISTS (SELECT 1 FROM public.rooms r WHERE r.assessment_timing_locked IS DISTINCT FROM (
    EXISTS (SELECT 1 FROM public.messages m WHERE m.room_id=r.id AND m.user_role='student') OR
    EXISTS (SELECT 1 FROM public.coverage_evidence e
      JOIN public.checklist_items i ON i.id=e.item_id
      JOIN public.session_checklists c ON c.id=i.checklist_id WHERE c.room_id=r.id)
  )) THEN RAISE EXCEPTION 'Backfill locks do not match historical learner evidence'; END IF;
  IF EXISTS (SELECT 1 FROM public.rooms WHERE assessment_timing<>'exit') THEN
    RAISE EXCEPTION 'Existing room timing is not exit';
  END IF;
  INSERT INTO timing_results VALUES('historical_backfill'),('existing_timing');
  INSERT INTO public.users(id,"current_role") VALUES(tutor,'tutor'),(learner,'student'),(other_tutor,'tutor');
  INSERT INTO public.rooms(tutor_id,title) VALUES(tutor,'Timing default') RETURNING id INTO room;
  IF NOT (SELECT in_room_assessment_enabled AND assessment_timing='exit' AND NOT assessment_timing_locked
    FROM public.rooms WHERE id=room) THEN RAISE EXCEPTION 'New phishing default is not unlocked exit'; END IF;
  INSERT INTO timing_results VALUES('default_exit');
  result:=public.set_room_assessment_condition_v1(room,'off',tutor);
  IF (result->'room'->>'in_room_assessment_enabled')::boolean IS DISTINCT FROM false
    OR result->'room'->>'assessment_timing' IS DISTINCT FROM 'exit'
    OR (result->'room'->>'assessment_timing_locked')::boolean IS DISTINCT FROM false THEN
    RAISE EXCEPTION 'Disabled room does not read off with stored exit'; END IF;
  INSERT INTO timing_results VALUES('disabled_off_return_shape');
  PERFORM pg_temp.expect_timing_error(room,'bad',tutor,'INVALID_REQUEST');
  PERFORM pg_temp.expect_timing_error(room,NULL,tutor,'INVALID_REQUEST');
  PERFORM pg_temp.expect_timing_error(room,'exit',other_tutor,'FORBIDDEN');
  PERFORM pg_temp.expect_timing_error(room,'exit',learner,'FORBIDDEN');
  UPDATE public.users SET "current_role"='student' WHERE id=tutor;
  PERFORM pg_temp.expect_timing_error(room,'exit',tutor,'FORBIDDEN');
  UPDATE public.users SET "current_role"='tutor' WHERE id=tutor;
  PERFORM pg_temp.expect_timing_error(gen_random_uuid(),'exit',tutor,'FORBIDDEN');
  INSERT INTO timing_results VALUES('invalid_condition'),('null_condition'),('non_owner'),('non_tutor'),('owner_not_tutor'),('missing_room');
  INSERT INTO public.rooms(tutor_id,title,practice_type,scenario_config)
  VALUES(tutor,'Cyber timing','cyberbullying',
    '{"id":"timing-test","source_commit":"fixture","post":{"text":"Example post","image":"example.png","author":{"id":"author","name":"Author"}},"initial_comments":[]}')
  RETURNING id INTO cyber;
  IF (SELECT in_room_assessment_enabled FROM public.rooms WHERE id=cyber) THEN RAISE EXCEPTION 'Cyber default is on'; END IF;
  PERFORM pg_temp.expect_timing_error(cyber,'exit',tutor,'FORBIDDEN');
  PERFORM pg_temp.expect_timing_error(cyber,'in_dialogue',tutor,'FORBIDDEN');
  result:=public.set_room_assessment_condition_v1(cyber,'off',tutor);
  IF (result->'room'->>'in_room_assessment_enabled')::boolean THEN RAISE EXCEPTION 'Cyber off is on'; END IF;
  INSERT INTO timing_results VALUES('cyber_off_only');

  FOREACH timing IN ARRAY ARRAY['exit','in_dialogue'] LOOP
    other_timing:=CASE timing WHEN 'exit' THEN 'in_dialogue' ELSE 'exit' END;
    FOREACH has_assessment IN ARRAY ARRAY[false,true] LOOP
      FOREACH initially_enabled IN ARRAY ARRAY[true,false] LOOP
        prefix:=timing||'_assessment_'||has_assessment||'_enabled_'||initially_enabled;
        INSERT INTO public.rooms(tutor_id,title) VALUES(tutor,'Timing lock '||prefix) RETURNING id INTO room;
        INSERT INTO public.sessions(room_id,tutor_id,student_id,status) VALUES(room,tutor,learner,'active');
        PERFORM public.set_room_assessment_condition_v1(room,other_timing,tutor);
        result:=public.set_room_assessment_condition_v1(room,timing,tutor);
        IF result->'room'->>'assessment_timing' IS DISTINCT FROM timing THEN RAISE EXCEPTION 'Pre-post switch failed'; END IF;
        -- Tutor posts and rejected learner posts must not lock an unused room.
        PERFORM public.post_assessment_message_v2(room,'Tutor greeting',NULL,NULL,NULL,tutor,gen_random_uuid());
        BEGIN
          PERFORM public.post_assessment_message_v2(room,' ',NULL,NULL,NULL,learner,gen_random_uuid());
          RAISE EXCEPTION 'Invalid post accepted';
        EXCEPTION WHEN OTHERS THEN IF SQLERRM<>'INVALID_REQUEST' THEN RAISE; END IF; END;
        IF (SELECT assessment_timing_locked FROM public.rooms WHERE id=room) THEN RAISE EXCEPTION 'Non-learner success locked room'; END IF;
        IF NOT initially_enabled THEN PERFORM public.set_room_assessment_condition_v1(room,'off',tutor); END IF;
        request:=gen_random_uuid();
        first_post:=public.post_assessment_message_v2(room,'Learner evidence',NULL,NULL,NULL,learner,request);
        focus:=(first_post->'message'->>'id')::uuid;
        result:=public.post_assessment_message_v2(room,'Learner evidence',NULL,NULL,NULL,learner,request);
        IF result IS DISTINCT FROM first_post OR NOT (SELECT assessment_timing_locked FROM public.rooms WHERE id=room) THEN
          RAISE EXCEPTION 'Learner post lock or post idempotency failed'; END IF;
        IF has_assessment THEN
          checklist:=gen_random_uuid(); item:=gen_random_uuid(); question:=gen_random_uuid(); assessment:=gen_random_uuid();
          PERFORM set_config('app.transfer_operation','on',true);
          INSERT INTO public.session_checklists(id,room_id,student_id,template_name,progress_policy_version)
          VALUES(checklist,room,learner,'Timing lock','transfer_v1');
          INSERT INTO public.checklist_items(id,checklist_id,area_text,item_type,priority,status,understanding_level)
          VALUES(item,checklist,'Verify independently','verification_step','important','covered','good');
          INSERT INTO public.messages(id,room_id,user_id,user_role,content,parent_message_id,response_mode,assessment_id,
            assessment_options,assessment_selection_type,assessment_student_id,assessment_lifecycle)
          VALUES(question,room,tutor,'tutor','Which action verifies independently?',focus,'assessment',assessment,
            '[{"id":"A","text":"Reply"},{"id":"B","text":"Verify"},{"id":"C","text":"Pay"},{"id":"D","text":"Forward"}]',
            'single',learner,'delivered');
          INSERT INTO private.transfer_assessments(id,question_message_id,room_id,student_id,checklist_id,item_id,focus_student_message_id,
            selection_type,correct_option_ids,learner_safe_explanation,transfer_basis,reviewed_private_payload,lifecycle,delivery_request_id,progress_snapshot_hash)
          VALUES(assessment,question,room,learner,checklist,item,focus,'single',ARRAY['B'],'Use an independent channel',
            '{"concept_rule":"verify","source_context":"email","changed_context":"text","source_evidence_message_ids":[]}',
            '{}','open',gen_random_uuid(),private.transfer_item_hash(item));
          -- A retry of the successful pre-question post remains idempotent even while the answer gate is active.
          result:=public.post_assessment_message_v2(room,'Learner evidence',NULL,NULL,NULL,learner,request);
          IF result IS DISTINCT FROM first_post THEN RAISE EXCEPTION 'Open question broke post idempotency'; END IF;
        END IF;
        PERFORM pg_temp.expect_timing_error(room,other_timing,tutor,'ASSESSMENT_TIMING_LOCKED');
        INSERT INTO timing_results VALUES(prefix||'_direct_lock');
        PERFORM public.set_room_assessment_condition_v1(room,'off',tutor);
        PERFORM pg_temp.expect_timing_error(room,other_timing,tutor,'ASSESSMENT_TIMING_LOCKED');
        IF NOT (SELECT NOT in_room_assessment_enabled AND assessment_timing=timing AND assessment_timing_locked
          FROM public.rooms WHERE id=room) THEN RAISE EXCEPTION 'Through-off refusal mutated stored pair'; END IF;
        INSERT INTO timing_results VALUES(prefix||'_off_lock');
        result:=public.set_room_assessment_condition_v1(room,timing,tutor);
        IF (result->'room'->>'in_room_assessment_enabled')::boolean IS DISTINCT FROM true
          OR result->'room'->>'assessment_timing' IS DISTINCT FROM timing THEN RAISE EXCEPTION 'Same timing cannot be re-enabled'; END IF;
        INSERT INTO timing_results VALUES(prefix||'_same_timing_on');
        PERFORM public.clear_room_chat_history_v1(room,tutor);
        IF EXISTS (SELECT 1 FROM public.messages WHERE room_id=room) OR
           EXISTS (SELECT 1 FROM private.transfer_assessments WHERE room_id=room) THEN RAISE EXCEPTION 'Clear did not remove chat/assessments'; END IF;
        PERFORM pg_temp.expect_timing_error(room,other_timing,tutor,'ASSESSMENT_TIMING_LOCKED');
        PERFORM public.set_room_assessment_condition_v1(room,'off',tutor);
        PERFORM pg_temp.expect_timing_error(room,other_timing,tutor,'ASSESSMENT_TIMING_LOCKED');
        IF NOT (SELECT NOT in_room_assessment_enabled AND assessment_timing=timing AND assessment_timing_locked
          FROM public.rooms WHERE id=room) THEN RAISE EXCEPTION 'Clear or refusal changed timing/lock'; END IF;
        INSERT INTO timing_results VALUES(prefix||'_clear_direct_and_off_lock');
      END LOOP;
    END LOOP;
  END LOOP;
  PERFORM set_config('qa.timing_room',room::text,true);
  PERFORM set_config('qa.timing_tutor',tutor::text,true);
  PERFORM set_config('request.headers',jsonb_build_object('x-practice-contract',
    (SELECT required_contract FROM private.practice_write_gate WHERE singleton))::text,true);
END;
$test$;

DO $privileges$
DECLARE role_name text; column_name text; privilege text;
BEGIN
  FOREACH role_name IN ARRAY ARRAY['anon','authenticated'] LOOP
    FOREACH column_name IN ARRAY ARRAY['in_room_assessment_enabled','assessment_timing','assessment_timing_locked'] LOOP
      FOREACH privilege IN ARRAY ARRAY['INSERT','UPDATE'] LOOP
        IF has_column_privilege(role_name,'public.rooms',column_name,privilege) THEN
          RAISE EXCEPTION '% has % on protected column %',role_name,privilege,column_name;
        END IF;
      END LOOP;
    END LOOP;
    IF NOT has_column_privilege(role_name,'public.rooms','title','UPDATE') OR
      has_function_privilege(role_name,'public.set_room_assessment_condition_v1(uuid,text,uuid)','EXECUTE') THEN
      RAISE EXCEPTION 'Ordinary column grants or setter privileges changed for %',role_name;
    END IF;
  END LOOP;
  IF NOT has_function_privilege('service_role','public.set_room_assessment_condition_v1(uuid,text,uuid)','EXECUTE') THEN
    RAISE EXCEPTION 'Service role cannot configure condition'; END IF;
  IF md5(pg_get_functiondef('public.clear_room_chat_history_v1(uuid,uuid)'::regprocedure))<>'1e5a19968b452e50b27d4d5d7b86b80e' OR
    md5(pg_get_functiondef('public.set_in_room_assessment_enabled_v1(uuid,boolean,uuid)'::regprocedure))<>'cd1f70caa11818f8a189e7b5dddb8419' THEN
    RAISE EXCEPTION 'Legacy setter or clear function was changed'; END IF;
  INSERT INTO timing_results VALUES('column_grants'),('rpc_grants'),('legacy_bodies_unchanged');
END;
$privileges$;

SET LOCAL ROLE authenticated;
DO $authenticated$
BEGIN
  BEGIN
    UPDATE public.rooms SET assessment_timing='in_dialogue' WHERE id=current_setting('qa.timing_room')::uuid;
    RAISE EXCEPTION 'authenticated updated timing';
  EXCEPTION WHEN insufficient_privilege THEN NULL; END;
  BEGIN
    UPDATE public.rooms SET assessment_timing_locked=false WHERE id=current_setting('qa.timing_room')::uuid;
    RAISE EXCEPTION 'authenticated reset timing lock';
  EXCEPTION WHEN insufficient_privilege THEN NULL; END;
  BEGIN
    PERFORM public.set_room_assessment_condition_v1(current_setting('qa.timing_room')::uuid,'off',current_setting('qa.timing_tutor')::uuid);
    RAISE EXCEPTION 'authenticated invoked service setter';
  EXCEPTION WHEN insufficient_privilege THEN NULL; END;
END;
$authenticated$;
RESET ROLE;
INSERT INTO timing_results VALUES('authenticated_update_timing_denied'),('authenticated_update_lock_denied'),('authenticated_rpc_denied');
SET LOCAL ROLE service_role;
SELECT public.set_room_assessment_condition_v1(current_setting('qa.timing_room')::uuid,'off',current_setting('qa.timing_tutor')::uuid)->'room'->>'assessment_timing' AS service_role_stored_timing;
RESET ROLE;
INSERT INTO timing_results VALUES('service_role_setter');
SELECT count(*) AS passed_cases FROM timing_results;
ROLLBACK;
