--#!/usr/bin/env psql
-- Test responsibility: hold the direct reducer's room/checklist/item locks while the second session calls the analysis RPC, then verify both fields survive.
BEGIN;
SELECT apply_learning_event_v1(jsonb_build_object('event_id',gen_random_uuid(),'dedupe_key','race-observation:'||observation_message,
 'room_id',room_id,'student_id',learner_id,'item_id',item_id,'source_message_id',observation_message,'kind','component_signal',
 'classified_by','model','target_revision',1,'explanation','Observation field supplied',
 'field_assessments','[{"field":"observation","verdict":"demonstrated","evidence_quote":"the public address","explanation":"Recognizes exposure"}]'::jsonb))
FROM private.structured_fields_race_fixture;
SELECT 'OBSERVATION_LOCKS_HELD' AS phase;
SELECT pg_sleep(4);
COMMIT;
SELECT pg_sleep(4);
DO $$
DECLARE i uuid;
BEGIN
 SELECT item_id INTO i FROM private.structured_fields_race_fixture;
 IF (SELECT status FROM checklist_items WHERE id=i)<>'covered' OR
   (SELECT field_evidence->'observation'->>'verdict' FROM checklist_items WHERE id=i)<>'demonstrated' OR
   (SELECT field_evidence->'behavior'->>'verdict' FROM checklist_items WHERE id=i)<>'demonstrated' THEN
   RAISE EXCEPTION 'Concurrent analysis lost field evidence or failed to finish';
 END IF;
 RAISE NOTICE 'Concurrent direct reducer and analysis RPC preserved both fields without deadlock';
END $$;
