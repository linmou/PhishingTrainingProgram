--#!/usr/bin/env psql
-- Test responsibility: structured knowledge-point persistence and SQL enforcement of field completeness, evidence ownership, recovery, revision and historical isolation.
-- Run before.sql, migration, then this file in the same disposable-database psql session. Fixtures roll back.
BEGIN;

DO $$
DECLARE actual text; expected text;
BEGIN
  IF to_regclass('pg_temp.structured_fields_historical_snapshot') IS NOT NULL THEN
    SELECT md5(coalesce(jsonb_agg(to_jsonb(t)-'learning_fields'-'learning_fields_version'-'field_evidence' ORDER BY t.id)::text,'')) INTO actual FROM checklist_items t;
    SELECT digest INTO expected FROM structured_fields_historical_snapshot WHERE relation_name='checklist_items';
    IF actual<>expected THEN RAISE EXCEPTION 'Historical checklist items changed'; END IF;
    SELECT md5(coalesce(jsonb_agg(to_jsonb(t) ORDER BY t.id)::text,'')) INTO actual FROM session_checklists t;
    SELECT digest INTO expected FROM structured_fields_historical_snapshot WHERE relation_name='session_checklists';
    IF actual<>expected THEN RAISE EXCEPTION 'Historical checklists changed'; END IF;
    SELECT md5(coalesce(jsonb_agg(to_jsonb(t) ORDER BY t.id)::text,'')) INTO actual FROM coverage_evidence t;
    SELECT digest INTO expected FROM structured_fields_historical_snapshot WHERE relation_name='coverage_evidence';
    IF actual<>expected THEN RAISE EXCEPTION 'Historical coverage evidence changed'; END IF;
    SELECT md5(coalesce(jsonb_agg(to_jsonb(t) ORDER BY t.id)::text,'')) INTO actual FROM checklist_updates t;
    SELECT digest INTO expected FROM structured_fields_historical_snapshot WHERE relation_name='checklist_updates';
    IF actual<>expected THEN RAISE EXCEPTION 'Historical status history changed'; END IF;
    SELECT md5(coalesce(jsonb_agg(to_jsonb(t) ORDER BY t.event_id)::text,'')) INTO actual FROM private.learning_event_inbox t;
    SELECT digest INTO expected FROM structured_fields_historical_snapshot WHERE relation_name='learning_event_inbox';
    IF actual<>expected THEN RAISE EXCEPTION 'Historical event history changed'; END IF;
  END IF;
END $$;

CREATE FUNCTION pg_temp.field_event(room_id uuid,learner_id uuid,item_id uuid,message_id uuid,fields jsonb,revision integer DEFAULT 1,kind text DEFAULT 'component_signal')
RETURNS jsonb LANGUAGE sql AS $$
  SELECT jsonb_build_object('event_id',gen_random_uuid(),'dedupe_key',gen_random_uuid()::text,
    'room_id',room_id,'student_id',learner_id,'item_id',item_id,'source_message_id',message_id,
    'source_evidence_message_ids',jsonb_build_array(message_id),'classified_by','model','kind',kind,
    'target_revision',revision,'field_assessments',fields,'explanation','Learner evidence for the required fields')
$$;

DO $test$
DECLARE
  tutor uuid:=gen_random_uuid(); learner uuid:=gen_random_uuid(); other_learner uuid:=gen_random_uuid();
  room uuid:=gen_random_uuid(); cyber_room uuid:=gen_random_uuid(); historical_room uuid:=gen_random_uuid();
  checklist uuid; item uuid; history_item uuid; history_checklist uuid; m1 uuid:=gen_random_uuid(); m2 uuid:=gen_random_uuid();
  m3 uuid:=gen_random_uuid(); m4 uuid:=gen_random_uuid(); m5 uuid:=gen_random_uuid(); m6 uuid:=gen_random_uuid(); outsider_message uuid:=gen_random_uuid();
  result jsonb; event jsonb; snapshot jsonb; context jsonb; denied boolean; revision integer; count_before integer;
  definition jsonb:='{"observation":"Identify that the public post reveals the house address.","behavior":"Invite trusted friends through a private message."}';
  observation jsonb:='[{"field":"observation","verdict":"demonstrated","evidence_quote":"the public address","explanation":"Identifies public exposure"}]';
  behavior jsonb:='[{"field":"behavior","verdict":"demonstrated","evidence_quote":"private message","explanation":"Specifies private invitation"}]';
  partial_behavior jsonb:='[{"field":"behavior","verdict":"partial","evidence_quote":"think about it","explanation":"Does not identify the private invitation"}]';
BEGIN
  INSERT INTO users(id,display_name,"current_role",status) VALUES(tutor,'Fields tutor','tutor','active'),(learner,'Fields learner','student','active'),(other_learner,'Other learner','student','active');
  INSERT INTO rooms(id,tutor_id,title,practice_type) VALUES(room,tutor,'Structured fields SQL fixture','phishing'),(historical_room,tutor,'Historical fields SQL fixture','phishing');
  PERFORM public.join_room_v1(room,learner);
  PERFORM public.join_room_v1(historical_room,learner);
  denied:=false;
  BEGIN
    PERFORM public.initialize_transfer_checklist_v1(room,learner,'[{"area_text":"flat only","item_type":"detection_area","priority":"important"}]',tutor);
  EXCEPTION WHEN OTHERS THEN IF SQLERRM<>'ITEM_VALIDATION_FAILED' THEN RAISE; END IF; denied:=true; END;
  IF NOT denied THEN RAISE EXCEPTION 'New unstructured checklist accepted'; END IF;
  result:=public.initialize_transfer_checklist_v1(room,learner,jsonb_build_array(jsonb_build_object('area_text','Structured point','item_type','detection_area','priority','important','learning_fields',definition)),tutor);
  checklist:=(result->>'checklist_id')::uuid;
  SELECT id INTO STRICT item FROM checklist_items WHERE checklist_id=checklist;
  IF (SELECT learning_fields FROM checklist_items WHERE id=item) IS DISTINCT FROM definition THEN RAISE EXCEPTION 'Fields not persisted'; END IF;
  PERFORM public.initialize_transfer_checklist_v1(room,learner,'[]',tutor);
  IF (SELECT count(*) FROM checklist_items WHERE checklist_id=checklist)<>1 THEN RAISE EXCEPTION 'Initialization duplicated definitions'; END IF;
  INSERT INTO messages(id,room_id,user_id,user_role,content,created_at) VALUES
    (m1,room,learner,'student','I can see the public address.','2026-12-01 12:00:01+00'),
    (m2,room,learner,'student','I would think about it.','2026-12-01 12:00:02+00'),
    (m3,room,learner,'student','I would invite friends by private message.','2026-12-01 12:00:03+00'),
    (m4,room,learner,'student','I would post the full address publicly.','2026-12-01 12:00:04+00'),
    (m5,room,learner,'student','I can see the public address and would invite friends by private message.','2026-12-01 12:00:05+00'),
    (m6,room,learner,'student','I can see the public address and would invite friends by private message.','2026-12-01 12:00:06+00'),
    (outsider_message,room,other_learner,'student','I can see the public address.','2026-12-01 12:00:05+00');
  event:=pg_temp.field_event(room,learner,item,m1,observation);
  result:=public.apply_learning_event_v1(event);
  IF result->>'status'<>'partially_covered' OR result->>'kind'<>'initial_signal' THEN RAISE EXCEPTION 'Observation alone advanced whole point: %',result; END IF;
  count_before:=(SELECT count(*) FROM checklist_updates WHERE item_id=item);
  PERFORM public.apply_learning_event_v1(event);
  IF (SELECT count(*) FROM checklist_updates WHERE item_id=item)<>count_before THEN RAISE EXCEPTION 'Replay duplicated evidence'; END IF;
  result:=public.apply_learning_event_v1(pg_temp.field_event(room,learner,item,m2,partial_behavior));
  IF result->>'status'<>'partially_covered' OR (SELECT field_evidence->'behavior'->>'verdict' FROM checklist_items WHERE id=item)<>'partial'
    THEN RAISE EXCEPTION 'Partial component evidence was discarded'; END IF;
  denied:=false;
  BEGIN PERFORM public.edit_room_checklist_v1(room,tutor,gen_random_uuid(),'set_status',item,'{"status":"covered"}');
  EXCEPTION WHEN OTHERS THEN IF SQLERRM<>'ALL_LEARNING_FIELDS_REQUIRED' THEN RAISE; END IF; denied:=true; END;
  IF NOT denied THEN RAISE EXCEPTION 'Manual coverage bypassed fields'; END IF;
  denied:=false;
  BEGIN PERFORM public.edit_room_checklist_v1(room,tutor,gen_random_uuid(),'set_understanding',item,'{"understanding_level":"good"}');
  EXCEPTION WHEN OTHERS THEN IF SQLERRM<>'ALL_LEARNING_FIELDS_REQUIRED' THEN RAISE; END IF; denied:=true; END;
  IF NOT denied THEN RAISE EXCEPTION 'Manual understanding bypassed fields'; END IF;
  denied:=false;
  BEGIN PERFORM public.apply_learning_event_v1(pg_temp.field_event(room,learner,item,outsider_message,observation));
  EXCEPTION WHEN OTHERS THEN IF SQLERRM<>'INVALID_SOURCE_EVIDENCE' THEN RAISE; END IF; denied:=true; END;
  IF NOT denied THEN RAISE EXCEPTION 'Other learner evidence accepted'; END IF;
  denied:=false;
  BEGIN PERFORM public.apply_learning_event_v1(pg_temp.field_event(room,learner,item,m4,behavior));
  EXCEPTION WHEN OTHERS THEN IF SQLERRM<>'INVALID_FIELD_EVIDENCE' THEN RAISE; END IF; denied:=true; END;
  IF NOT denied THEN RAISE EXCEPTION 'Fabricated component quote accepted'; END IF;
  denied:=false;
  BEGIN PERFORM public.apply_learning_event_v1(pg_temp.field_event(room,learner,item,m5,observation,1,'spontaneous_transfer'));
  EXCEPTION WHEN OTHERS THEN IF SQLERRM<>'ALL_LEARNING_FIELDS_REQUIRED' THEN RAISE; END IF; denied:=true; END;
  IF NOT denied THEN RAISE EXCEPTION 'Spontaneous transfer bypassed missing behavior'; END IF;
  result:=public.apply_transfer_message_analysis_v1(room,m3,tutor,gen_random_uuid(),jsonb_build_object('events',jsonb_build_array(
    jsonb_build_object('item_id',item,'kind','component_signal','target_revision',1,'field_assessments',behavior,'explanation','Behavior supplied'))));
  IF (SELECT status FROM checklist_items WHERE id=item)<>'covered' THEN RAISE EXCEPTION 'Observation plus later behavior did not cover'; END IF;
  context:=public.get_transfer_message_analysis_context_v1(room,m5,tutor);
  IF context->'items'->0->'learning_fields' IS DISTINCT FROM definition OR context->'items'->0->'field_evidence'->'observation'->>'verdict'<>'demonstrated'
    THEN RAISE EXCEPTION 'Structured context omitted accepted proof'; END IF;
  result:=public.apply_learning_event_v1(pg_temp.field_event(room,learner,item,m4,
    '[{"field":"behavior","verdict":"contradiction","evidence_quote":"post the full address publicly","explanation":"Unsafe public invitation"}]'));
  IF result->>'status'<>'needs_review' OR (SELECT field_evidence ? 'observation' FROM checklist_items WHERE id=item) THEN RAISE EXCEPTION 'Contradiction retained old proof'; END IF;
  denied:=false;
  BEGIN PERFORM public.apply_learning_event_v1(pg_temp.field_event(room,learner,item,m3,behavior));
  EXCEPTION WHEN OTHERS THEN IF SQLERRM<>'STALE_SOURCE_EVIDENCE' THEN RAISE; END IF; denied:=true; END;
  IF NOT denied THEN RAISE EXCEPTION 'Old message under a new dedupe key repaired contradiction'; END IF;
  result:=public.apply_learning_event_v1(pg_temp.field_event(room,learner,item,m5,behavior));
  IF result->>'status'<>'partially_covered' OR result->>'kind'<>'post_repair_signal' THEN RAISE EXCEPTION 'Repair bypassed partial'; END IF;
  result:=public.apply_learning_event_v1(pg_temp.field_event(room,learner,item,m6,observation));
  IF result->>'status'<>'covered' THEN RAISE EXCEPTION 'New observation did not finish recovery'; END IF;
  result:=public.edit_room_checklist_v1(room,tutor,gen_random_uuid(),'edit_item',item,
    jsonb_build_object('area_text','Revised structured point','target_revision',1,'learning_fields',definition||'{"behavior":"Ask a trusted adult to help before posting."}'::jsonb));
  SELECT learning_fields_version INTO revision FROM checklist_items WHERE id=item;
  IF revision<>2 OR result->>'status'<>'pending' OR (SELECT field_evidence FROM checklist_items WHERE id=item)<>'{}'::jsonb THEN RAISE EXCEPTION 'Target edit retained obsolete evidence'; END IF;
  denied:=false;
  BEGIN PERFORM public.apply_learning_event_v1(pg_temp.field_event(room,learner,item,m5,observation));
  EXCEPTION WHEN OTHERS THEN IF SQLERRM<>'STALE_TARGET_REVISION' THEN RAISE; END IF; denied:=true; END;
  IF NOT denied THEN RAISE EXCEPTION 'Stale provider result accepted'; END IF;
  PERFORM set_config('app.transfer_operation','on',true);
  INSERT INTO session_checklists(room_id,student_id,progress_policy_version,template_name,is_active)
    VALUES(historical_room,learner,'transfer_v1','Historical unchanged',true) RETURNING id INTO history_checklist;
  INSERT INTO checklist_items(checklist_id,area_text,item_type,priority,status,understanding_level)
    VALUES(history_checklist,'Historical atomic target','detection_area','important','covered','good') RETURNING id INTO history_item;
  SELECT to_jsonb(ci) INTO snapshot FROM checklist_items ci WHERE id=history_item;
  PERFORM public.initialize_transfer_checklist_v1(historical_room,learner,jsonb_build_array(jsonb_build_object('area_text','Replacement','item_type','detection_area','priority','important','learning_fields',definition)),tutor);
  IF (SELECT to_jsonb(ci) FROM checklist_items ci WHERE id=history_item) IS DISTINCT FROM snapshot
    OR (SELECT count(*) FROM checklist_items WHERE checklist_id=history_checklist)<>1 THEN RAISE EXCEPTION 'Historical initialization changed records'; END IF;
  denied:=false;
  BEGIN PERFORM public.edit_room_checklist_v1(historical_room,tutor,gen_random_uuid(),'add_item',gen_random_uuid(),
    jsonb_build_object('area_text','Mixed policy','item_type','detection_area','priority','important','learning_fields',definition));
  EXCEPTION WHEN OTHERS THEN IF SQLERRM<>'HISTORICAL_TARGET_IMMUTABLE' THEN RAISE; END IF; denied:=true; END;
  IF NOT denied THEN RAISE EXCEPTION 'Mixed policy checklist accepted'; END IF;
  IF has_function_privilege('authenticated','public.apply_learning_event_v1(jsonb)','EXECUTE')
    OR has_function_privilege('authenticated','private.apply_historical_learning_event_v1(jsonb)','EXECUTE')
    OR has_function_privilege('anon','public.initialize_transfer_checklist_v1(uuid,uuid,jsonb,uuid)','EXECUTE') THEN RAISE EXCEPTION 'Privileged reducer exposed'; END IF;
  RAISE NOTICE 'Structured field SQL assertions passed';
END $test$;

DO $test$
DECLARE t uuid:=gen_random_uuid(); l uuid:=gen_random_uuid(); r uuid:=gen_random_uuid(); c uuid; i uuid;
  m1 uuid:=gen_random_uuid(); m2 uuid:=gen_random_uuid(); m3 uuid:=gen_random_uuid(); result jsonb; denied boolean;
BEGIN
  PERFORM set_config('request.headers','{"x-practice-contract":"cyberbullying-v2"}',true);
  INSERT INTO users(id,display_name,"current_role",status) VALUES(t,'Fields cyber tutor','tutor','active'),(l,'Fields cyber learner','student','active');
  INSERT INTO rooms(id,tutor_id,title,practice_type,scenario_config)
  VALUES(r,t,'Fields cyber fixture','cyberbullying','{"id":"fixture","source_commit":"fixture","post":{"text":"Fixture post","image":"/images/EWWW_meme.jpg","timestamp":"2026-12-07T00:00:00Z","author":{"id":"fixture-author","name":"Sarah","role":"simulated_user","profile_picture":"/images/profile_1.png"}},"initial_comments":[]}');
  PERFORM join_room_v1(r,l);
  SELECT id INTO STRICT c FROM session_checklists WHERE room_id=r AND student_id=l AND is_active;
  IF (SELECT target_version FROM session_checklists WHERE id=c)<>'cyberbullying_fields_20261207'
    OR (SELECT count(*) FROM checklist_items WHERE checklist_id=c AND learning_fields ?& ARRAY['understanding','behavior'])<>5
    THEN RAISE EXCEPTION 'Cyberbullying initialization omitted structured fields'; END IF;
  PERFORM initialize_cyberbullying_progress_v1(r,l);
  IF (SELECT count(*) FROM checklist_items WHERE checklist_id=c)<>5 THEN RAISE EXCEPTION 'Cyberbullying initialization duplicated points'; END IF;
  SELECT id INTO STRICT i FROM checklist_items WHERE checklist_id=c AND target_key='show_empathy_support';
  INSERT INTO messages(id,room_id,user_id,user_role,content,created_at) VALUES
    (m1,r,l,'student','They feel sad.','2026-12-02 12:00:01+00'),
    (m2,r,l,'student','They feel sad. I would send a kind private message and help find an adult.','2026-12-02 12:00:02+00'),
    (m3,r,l,'student','They feel sad. I would send a kind private message and help find an adult.','2026-12-02 12:00:03+00');
  denied:=false;
  BEGIN PERFORM apply_learning_event_v1(pg_temp.field_event(r,l,i,m1,
    '[{"field":"understanding","verdict":null,"evidence_quote":"sad","explanation":"Feeling"}]'));
  EXCEPTION WHEN OTHERS THEN IF SQLERRM<>'INVALID_FIELD_EVIDENCE' THEN RAISE; END IF; denied:=true; END;
  IF NOT denied THEN RAISE EXCEPTION 'Null field verdict accepted'; END IF;
  UPDATE rooms SET guard_mode=true WHERE id=r;
  result:=apply_transfer_message_analysis_v1(r,m1,t,gen_random_uuid(),jsonb_build_object('events',jsonb_build_array(
    jsonb_build_object('item_id',i,'kind','component_signal','target_revision',1,'explanation','Recognition supplied',
      'field_assessments','[{"field":"understanding","verdict":"demonstrated","evidence_quote":"sad","explanation":"Recognizes feeling"}]'::jsonb))));
  IF (SELECT status FROM checklist_items WHERE id=i)<>'pending' OR (SELECT field_evidence FROM checklist_items WHERE id=i)<>'{}'::jsonb THEN RAISE EXCEPTION 'Guard mutated field progress'; END IF;
  UPDATE rooms SET guard_mode=false WHERE id=r;
  result:=apply_transfer_message_analysis_v1(r,m1,t,gen_random_uuid(),'{}');
  IF (SELECT status FROM checklist_items WHERE id=i)<>'partially_covered' THEN RAISE EXCEPTION 'Guard deferred evidence failed to replay'; END IF;
  result:=apply_learning_event_v1(pg_temp.field_event(r,l,i,m2,
    '[{"field":"understanding","verdict":"demonstrated","evidence_quote":"sad","explanation":"Recognizes feeling"},{"field":"behavior","verdict":"demonstrated","evidence_quote":"send a kind private message and help find an adult","explanation":"Supplies support action"}]',1,'spontaneous_transfer'));
  IF result->>'status'<>'covered' THEN RAISE EXCEPTION 'Full-field spontaneous transfer rejected'; END IF;
  PERFORM set_config('app.transfer_operation','on',true);
  UPDATE checklist_items SET status='needs_review',understanding_level='basic' WHERE id=i;
  IF (SELECT field_evidence FROM checklist_items WHERE id=i)<>'{}'::jsonb THEN RAISE EXCEPTION 'Manual review retained proofs'; END IF;
  denied:=false;
  BEGIN UPDATE checklist_items SET status='covered',understanding_level='good' WHERE id=i;
  EXCEPTION WHEN OTHERS THEN IF SQLERRM<>'ALL_LEARNING_FIELDS_REQUIRED' THEN RAISE; END IF; denied:=true; END;
  IF NOT denied THEN RAISE EXCEPTION 'Manual review immediately returned to covered'; END IF;
  denied:=false;
  BEGIN UPDATE checklist_items SET field_evidence='{"understanding":{"verdict":"demonstrated"},"behavior":{"verdict":"demonstrated"}}',status='covered',understanding_level='good' WHERE id=i;
  EXCEPTION WHEN OTHERS THEN IF SQLERRM<>'INVALID_FIELD_EVIDENCE' THEN RAISE; END IF; denied:=true; END;
  IF NOT denied THEN RAISE EXCEPTION 'Verdict-only proof accepted'; END IF;
  result:=apply_learning_event_v1(pg_temp.field_event(r,l,i,m3,
    '[{"field":"understanding","verdict":"demonstrated","evidence_quote":"sad","explanation":"Recognizes feeling"},{"field":"behavior","verdict":"demonstrated","evidence_quote":"send a kind private message and help find an adult","explanation":"Supplies support action"}]'));
  IF result->>'status'<>'partially_covered' OR result->>'kind'<>'post_repair_signal' THEN RAISE EXCEPTION 'All-field same-message repair skipped partial'; END IF;
  RAISE NOTICE 'Cyberbullying, Guard, transfer and evidence-shape assertions passed';
END $test$;

ROLLBACK;
