-- #!/usr/bin/env psql
-- Test responsibility: 20261212100000_private_generation_provenance.sql; both write paths/practices,
-- historical backfill, private permissions, owner reads, update interception, validation and deletion.
-- Red: run without migration_file on an unmigrated disposable baseline.
-- Green: same baseline with -v migration_file=tutor-system/supabase/archived_migrations/20261212100000_private_generation_provenance.sql (archived after the 2026-12-12 release).
\set ON_ERROR_STOP on

\if :{?migration_file}
-- Capture every historical value and the existing validation/gate contract before the migration.
CREATE TEMP TABLE provenance_before AS
  SELECT id,room_id,generation_provenance,created_at FROM public.ai_suggestion_feedback;
CREATE TEMP TABLE provenance_contract_before AS
  SELECT required_contract,closed,changed_at,
    pg_get_functiondef('private.validate_character_review()'::regprocedure) AS validation
  FROM private.practice_write_gate WHERE singleton;
-- Controlled backfill fixtures cover both practices even when the baseline has no provenance.
DO $setup$
DECLARE tutor uuid:=gen_random_uuid(); learner uuid:=gen_random_uuid(); room uuid; parent uuid; kind text;
BEGIN
  INSERT INTO public.users(id,"current_role") VALUES(tutor,'tutor'),(learner,'student');
  FOREACH kind IN ARRAY ARRAY['phishing','cyberbullying'] LOOP
    INSERT INTO public.rooms(tutor_id,title,practice_type,scenario_config)
    VALUES(tutor,'Provenance backfill',kind,CASE WHEN kind='cyberbullying' THEN
      '{"id":"fixture","source_commit":"fixture","post":{"text":"Post","image":"example.png","author":{"id":"author","name":"Author"}},"initial_comments":[]}'::jsonb END)
    RETURNING id INTO room;
    INSERT INTO public.sessions(room_id,tutor_id,student_id,status) VALUES(room,tutor,learner,'active');
    INSERT INTO public.messages(room_id,user_id,user_role,content) VALUES(room,learner,'student','Fixture') RETURNING id INTO parent;
    WITH inserted AS (
      INSERT INTO public.ai_suggestion_feedback(room_id,tutor_id,parent_message_id,ai_suggestion,tutor_action,
        raw_guard_mode,final_guard_mode,raw_instruction,guard_reason,raw_character,final_character,contract_version,generation_provenance)
      VALUES(room,tutor,parent,'Fixture','rejected',false,false,CASE WHEN kind='phishing' THEN 'scaffolding' END,'Fixture',
        CASE WHEN kind='cyberbullying' THEN 'victim' END,CASE WHEN kind='cyberbullying' THEN 'victim' END,
        CASE WHEN kind='cyberbullying' THEN 'cyberbullying_v1' ELSE 'guard_v1' END,
        '{"model":"backfill-fixture","attempts":[{"request":{"messages":[]},"output":{"fixture":true}}]}') RETURNING *
    ) INSERT INTO provenance_before SELECT id,room_id,generation_provenance,created_at FROM inserted;
  END LOOP;
END;
$setup$;
UPDATE private.practice_write_gate SET closed=true WHERE singleton;
\i :migration_file
DO $backfill$
BEGIN
  IF EXISTS (SELECT 1 FROM provenance_before b LEFT JOIN private.ai_generation_provenance p ON p.suggestion_feedback_id=b.id
    WHERE b.generation_provenance IS NOT NULL AND (p.provenance IS DISTINCT FROM b.generation_provenance
      OR p.room_id IS DISTINCT FROM b.room_id OR p.created_at IS DISTINCT FROM coalesce(b.created_at,p.created_at)))
    OR (SELECT count(*) FROM private.ai_generation_provenance)<>(SELECT count(*) FROM provenance_before WHERE generation_provenance IS NOT NULL)
    OR EXISTS (SELECT 1 FROM public.ai_suggestion_feedback WHERE generation_provenance IS NOT NULL) THEN
    RAISE EXCEPTION 'Backfill did not move all and only historical values unchanged';
  END IF;
  IF EXISTS (SELECT 1 FROM private.practice_write_gate g CROSS JOIN provenance_contract_before b
    WHERE NOT g.closed OR g.required_contract IS DISTINCT FROM b.required_contract OR g.changed_at IS DISTINCT FROM b.changed_at)
    OR pg_get_functiondef('private.validate_character_review()'::regprocedure) IS DISTINCT FROM
      (SELECT validation FROM provenance_contract_before) THEN
    RAISE EXCEPTION 'Migration changed gate contract or character validation';
  END IF;
  RAISE NOTICE 'PASS: historical and controlled backfill, validation and contract preservation';
END;
$backfill$;
\endif

BEGIN;
DO $red$
BEGIN
  IF to_regclass('private.ai_generation_provenance') IS NULL THEN
    RAISE EXCEPTION 'Expected private provenance storage (Red before migration)';
  END IF;
END;
$red$;
UPDATE private.practice_write_gate SET closed=false WHERE singleton;
SELECT set_config('request.headers',jsonb_build_object('x-practice-contract',required_contract)::text,true)
FROM private.practice_write_gate WHERE singleton;
CREATE TEMP TABLE provenance_fixture(kind text,room uuid,tutor uuid,learner uuid,stranger uuid,parent uuid);
GRANT SELECT ON provenance_fixture TO anon,authenticated;
DO $fixtures$
DECLARE tutor uuid:=gen_random_uuid(); learner uuid:=gen_random_uuid(); stranger uuid:=gen_random_uuid(); room uuid; parent uuid; kind text;
BEGIN
  INSERT INTO public.users(id,"current_role") VALUES(tutor,'tutor'),(learner,'student'),(stranger,'tutor');
  FOREACH kind IN ARRAY ARRAY['phishing','cyberbullying'] LOOP
    INSERT INTO public.rooms(tutor_id,title,practice_type,scenario_config)
    VALUES(tutor,'Private provenance fixture',kind,CASE WHEN kind='cyberbullying' THEN
      '{"id":"fixture","source_commit":"fixture","post":{"text":"Post","image":"example.png","author":{"id":"author","name":"Author"}},"initial_comments":[]}'::jsonb END)
    RETURNING id INTO room;
    INSERT INTO public.sessions(room_id,tutor_id,student_id,status) VALUES(room,tutor,learner,'active');
    INSERT INTO public.messages(room_id,user_id,user_role,content) VALUES(room,learner,'student','Fixture') RETURNING id INTO parent;
    INSERT INTO provenance_fixture VALUES(kind,room,tutor,learner,stranger,parent);
  END LOOP;
END;
$fixtures$;

SET LOCAL ROLE anon;
DO $writes$
DECLARE f record; action text; result jsonb; feedback uuid; payload jsonb:='{"model":"fixture","attempts":[{"ordinal":1,"request":{},"output":{}}]}';
BEGIN
  FOR f IN SELECT * FROM provenance_fixture LOOP
    FOREACH action IN ARRAY ARRAY['accepted','modified'] LOOP
      result:=public.send_reviewed_tutor_response(f.room,f.tutor,f.parent,
        CASE WHEN action='accepted' THEN 'Draft' ELSE 'Edited' END,false,
        CASE WHEN f.kind='phishing' THEN 'scaffolding' END,'Fixture',false,'Draft',action,10,'[]',
        CASE WHEN f.kind='cyberbullying' THEN 'victim' END,CASE WHEN f.kind='cyberbullying' THEN 'victim' END,payload);
      feedback:=(result->'feedback'->>'id')::uuid;
      ASSERT result->'feedback'->'generation_provenance'='null'::jsonb, 'RPC returned public raw output';
      ASSERT (SELECT provenance=payload FROM public.get_room_generation_provenance_v1(f.room,f.tutor) WHERE suggestion_feedback_id=feedback), 'RPC private payload missing';
    END LOOP;
    FOREACH action IN ARRAY ARRAY['rejected','ignored'] LOOP
      INSERT INTO public.ai_suggestion_feedback(room_id,tutor_id,parent_message_id,ai_suggestion,tutor_action,
        raw_guard_mode,final_guard_mode,raw_instruction,guard_reason,raw_character,final_character,contract_version,generation_provenance)
      VALUES(f.room,f.tutor,f.parent,'Draft',action,false,false,CASE WHEN f.kind='phishing' THEN 'scaffolding' END,'Fixture',
        CASE WHEN f.kind='cyberbullying' THEN 'victim' END,CASE WHEN f.kind='cyberbullying' THEN 'victim' END,
        CASE WHEN f.kind='cyberbullying' THEN 'cyberbullying_v1' ELSE 'guard_v1' END,payload) RETURNING id INTO feedback;
      ASSERT (SELECT generation_provenance IS NULL FROM public.ai_suggestion_feedback WHERE id=feedback), 'Direct insert leaked';
      ASSERT (SELECT provenance=payload FROM public.get_room_generation_provenance_v1(f.room,f.tutor) WHERE suggestion_feedback_id=feedback), 'Direct private payload missing';
      UPDATE public.ai_suggestion_feedback SET generation_provenance='{"model":"updated","attempts":[]}' WHERE id=feedback;
      ASSERT (SELECT generation_provenance IS NULL FROM public.ai_suggestion_feedback WHERE id=feedback), 'Update leaked';
      ASSERT (SELECT provenance='{"model":"updated","attempts":[]}'::jsonb FROM public.get_room_generation_provenance_v1(f.room,f.tutor) WHERE suggestion_feedback_id=feedback), 'Update not intercepted';
      -- Null is an empty transport field, not a request to destroy the stored evidence.
      UPDATE public.ai_suggestion_feedback SET generation_provenance=NULL WHERE id=feedback;
      ASSERT (SELECT count(*)=1 FROM public.get_room_generation_provenance_v1(f.room,f.tutor) WHERE suggestion_feedback_id=feedback);
      BEGIN
        UPDATE public.ai_suggestion_feedback SET generation_provenance='{"attempts":null}' WHERE id=feedback;
        RAISE EXCEPTION 'Invalid update accepted';
      EXCEPTION WHEN check_violation THEN NULL; END;
      ASSERT (SELECT provenance='{"model":"updated","attempts":[]}'::jsonb FROM public.get_room_generation_provenance_v1(f.room,f.tutor) WHERE suggestion_feedback_id=feedback), 'Invalid update changed private payload';
    END LOOP;
    ASSERT (SELECT count(*)=4 FROM public.get_room_generation_provenance_v1(f.room,f.tutor)), 'Owner read is not room scoped';
    BEGIN
      PERFORM public.get_room_generation_provenance_v1(f.room,f.stranger);
      RAISE EXCEPTION 'Non-owner read accepted';
    EXCEPTION WHEN raise_exception THEN IF SQLERRM<>'FORBIDDEN' THEN RAISE; END IF; END;
    BEGIN
      PERFORM public.get_room_generation_provenance_v1(f.room,NULL);
      RAISE EXCEPTION 'Null actor read accepted';
    EXCEPTION WHEN raise_exception THEN IF SQLERRM<>'FORBIDDEN' THEN RAISE; END IF; END;
    BEGIN
      PERFORM public.get_room_generation_provenance_v1(gen_random_uuid(),f.tutor);
      RAISE EXCEPTION 'Missing room read accepted';
    EXCEPTION WHEN raise_exception THEN IF SQLERRM<>'FORBIDDEN' THEN RAISE; END IF; END;
  END LOOP;
  BEGIN
    PERFORM * FROM private.ai_generation_provenance;
    RAISE EXCEPTION 'anon selected private table';
  EXCEPTION WHEN insufficient_privilege THEN NULL; END;
END;
$writes$;
RESET ROLE;
SET CONSTRAINTS ALL IMMEDIATE;
DO $validation$
DECLARE f record; bad jsonb; before_count bigint; before_messages bigint;
BEGIN
  FOR f IN SELECT * FROM provenance_fixture LOOP
    SELECT count(*) INTO before_count FROM private.ai_generation_provenance WHERE room_id=f.room;
    SELECT count(*) INTO before_messages FROM public.messages WHERE room_id=f.room;
    FOREACH bad IN ARRAY ARRAY['[]'::jsonb,'{}'::jsonb,'{"attempts":null}'::jsonb,'{"attempts":{}}'::jsonb] LOOP
      BEGIN
        PERFORM public.send_reviewed_tutor_response(f.room,f.tutor,f.parent,'Draft',false,
          CASE WHEN f.kind='phishing' THEN 'scaffolding' END,'Fixture',false,'Draft','accepted',0,'[]',
          CASE WHEN f.kind='cyberbullying' THEN 'victim' END,CASE WHEN f.kind='cyberbullying' THEN 'victim' END,bad);
        RAISE EXCEPTION 'Invalid payload accepted';
      EXCEPTION WHEN check_violation THEN NULL;
        WHEN raise_exception THEN IF SQLERRM<>'INVALID_REVIEW' THEN RAISE; END IF;
      END;
    END LOOP;
    ASSERT (SELECT count(*)=before_count FROM private.ai_generation_provenance WHERE room_id=f.room), 'Failed write left private data';
    ASSERT (SELECT count(*)=before_messages FROM public.messages WHERE room_id=f.room), 'Failed write left message';
  END LOOP;
  SELECT * INTO f FROM provenance_fixture WHERE kind='cyberbullying';
  BEGIN
    INSERT INTO public.ai_suggestion_feedback(room_id,tutor_id,parent_message_id,ai_suggestion,tutor_action,
      raw_guard_mode,final_guard_mode,guard_reason,raw_character,final_character,contract_version,generation_provenance)
    VALUES(f.room,f.tutor,f.parent,'Draft','rejected',false,false,'Fixture','invalid','victim','cyberbullying_v1','{"attempts":[]}');
    RAISE EXCEPTION 'Character validation bypassed';
  EXCEPTION WHEN raise_exception THEN IF SQLERRM<>'INVALID_CHARACTER' THEN RAISE; END IF; END;
  BEGIN
    INSERT INTO public.ai_suggestion_feedback(room_id,tutor_id,parent_message_id,ai_suggestion,tutor_action,
      raw_guard_mode,final_guard_mode,guard_reason,raw_character,final_character,contract_version,generation_provenance)
    VALUES(f.room,f.tutor,f.parent,'Draft','rejected',false,false,'Fixture','victim','victim','cyberbullying_v1','[]');
    RAISE EXCEPTION 'Character review provenance validation bypassed';
  EXCEPTION WHEN raise_exception THEN IF SQLERRM<>'INVALID_REVIEW' THEN RAISE; END IF; END;
END;
$validation$;
SET CONSTRAINTS ALL DEFERRED;

SET LOCAL ROLE authenticated;
DO $authenticated$
DECLARE f record;
BEGIN
  SELECT * INTO f FROM provenance_fixture LIMIT 1;
  ASSERT (SELECT count(*)=4 FROM public.get_room_generation_provenance_v1(f.room,f.tutor));
  BEGIN PERFORM * FROM private.ai_generation_provenance; RAISE EXCEPTION 'authenticated selected private table';
  EXCEPTION WHEN insufficient_privilege THEN NULL; END;
  BEGIN PERFORM public.get_room_generation_provenance_v1(f.room,f.learner); RAISE EXCEPTION 'Learner read accepted';
  EXCEPTION WHEN raise_exception THEN IF SQLERRM<>'FORBIDDEN' THEN RAISE; END IF; END;
END;
$authenticated$;
RESET ROLE;
UPDATE private.practice_write_gate SET closed=true WHERE singleton;
SET LOCAL ROLE anon;
DO $gate$
BEGIN
  BEGIN
    UPDATE public.ai_suggestion_feedback SET generation_provenance='{"attempts":[]}'
    WHERE room_id IN (SELECT room FROM provenance_fixture);
    RAISE EXCEPTION 'Closed gate allowed provenance write';
  EXCEPTION WHEN object_not_in_prerequisite_state THEN ASSERT SQLERRM LIKE 'PRACTICE_MAINTENANCE%'; END;
END;
$gate$;
RESET ROLE;
UPDATE private.practice_write_gate SET closed=false WHERE singleton;
SET LOCAL request.headers='{"x-practice-contract":"stale-fixture-contract"}';
SET LOCAL ROLE anon;
DO $stale$
BEGIN
  BEGIN
    UPDATE public.ai_suggestion_feedback SET generation_provenance='{"attempts":[]}'
    WHERE room_id IN (SELECT room FROM provenance_fixture);
    RAISE EXCEPTION 'Stale contract allowed provenance write';
  EXCEPTION WHEN object_not_in_prerequisite_state THEN ASSERT SQLERRM LIKE 'CLIENT_RELOAD_REQUIRED%'; END;
END;
$stale$;
RESET ROLE;
SELECT set_config('request.headers',jsonb_build_object('x-practice-contract',required_contract)::text,true)
FROM private.practice_write_gate WHERE singleton;

DO $cascade$
DECLARE feedback uuid;
BEGIN
  ASSERT (SELECT count(*)=8 FROM private.ai_generation_provenance WHERE room_id IN (SELECT room FROM provenance_fixture)), 'Expected private rows';
  SELECT id INTO feedback FROM public.ai_suggestion_feedback WHERE room_id IN (SELECT room FROM provenance_fixture) LIMIT 1;
  DELETE FROM public.ai_suggestion_feedback WHERE id=feedback;
  ASSERT NOT EXISTS (SELECT 1 FROM private.ai_generation_provenance WHERE suggestion_feedback_id=feedback), 'Feedback deletion did not cascade';
END;
$cascade$;
SET LOCAL ROLE anon;
DELETE FROM public.rooms WHERE id IN (SELECT room FROM provenance_fixture);
RESET ROLE;
DO $deleted$
BEGIN
  ASSERT NOT EXISTS (SELECT 1 FROM private.ai_generation_provenance WHERE room_id IN (SELECT room FROM provenance_fixture)), 'Room deletion did not cascade';
  ASSERT NOT EXISTS (SELECT 1 FROM public.ai_suggestion_feedback WHERE generation_provenance IS NOT NULL), 'Public provenance remains';
  RAISE NOTICE 'PASS: both practices, four review actions, private reads, updates, invalid payload rollback, character validation, write gate and cascades';
END;
$deleted$;
ROLLBACK;
