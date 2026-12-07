--#!/usr/bin/env psql
-- Test responsibility: call analysis while the direct reducer holds the same item's locks; the room lock serializes merged evidence.
SET statement_timeout='10s';
SELECT apply_transfer_message_analysis_v1(room_id,behavior_message,tutor_id,gen_random_uuid(),
 jsonb_build_object('events',jsonb_build_array(jsonb_build_object('item_id',item_id,'kind','component_signal','target_revision',1,
 'explanation','Behavior field supplied','field_assessments','[{"field":"behavior","verdict":"demonstrated","evidence_quote":"invite friends privately","explanation":"Specifies safe invitation"}]'::jsonb))))
FROM private.structured_fields_race_fixture;
