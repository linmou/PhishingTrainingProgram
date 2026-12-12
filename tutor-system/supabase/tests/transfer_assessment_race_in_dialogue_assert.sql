--!/usr/bin/env psql
-- Test responsibility: concurrent sends through send_reviewed_transfer_assessment_v1 leave exactly one open question.
DO $assert$
BEGIN
  IF (SELECT outcome FROM public.oq23_race_fixture WHERE ordinal=1) IS DISTINCT FROM 'sent'
    OR (SELECT outcome FROM public.oq23_race_fixture WHERE ordinal=2) IS DISTINCT FROM 'ASSESSMENT_NOT_ELIGIBLE'
    OR (SELECT count(*) FROM private.transfer_assessments
      WHERE room_id=(SELECT room_id FROM public.oq23_race_fixture WHERE ordinal=1) AND lifecycle='open')<>1
    OR (SELECT count(*) FROM public.messages
      WHERE room_id=(SELECT room_id FROM public.oq23_race_fixture WHERE ordinal=1) AND assessment_lifecycle='delivered')<>1
    OR NOT EXISTS (
      SELECT 1 FROM private.transfer_assessments a JOIN public.oq23_race_fixture f ON f.item_id=a.item_id
      JOIN private.learning_event_inbox due ON due.event_id=private.transfer_assessment_due_event(f.item_id)
      WHERE f.ordinal=1 AND a.created_at>=due.applied_at
    ) THEN
    RAISE EXCEPTION 'Concurrent send mismatch: outcomes %, assessments %, messages %',
      (SELECT jsonb_agg(jsonb_build_object('ordinal',ordinal,'outcome',outcome)) FROM public.oq23_race_fixture),
      (SELECT jsonb_agg(jsonb_build_object('id',id,'lifecycle',lifecycle)) FROM private.transfer_assessments
        WHERE room_id=(SELECT room_id FROM public.oq23_race_fixture WHERE ordinal=1)),
      (SELECT jsonb_agg(jsonb_build_object('id',id,'assessment_id',assessment_id,'lifecycle',assessment_lifecycle)) FROM public.messages
        WHERE room_id=(SELECT room_id FROM public.oq23_race_fixture WHERE ordinal=1));
  END IF;
END;
$assert$;
SELECT 'PASS: concurrent different-item sends, one open assessment' AS result;
