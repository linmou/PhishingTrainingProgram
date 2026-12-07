-- #!/usr/bin/env psql
-- Covers send_reviewed_tutor_response consolidation auto-cover (20261207000000 + 20261207130000 min-dialogue,
-- TEMPORARY patch): a non-Guard consolidation turn covers every open target of the replied-to learner only
-- when that learner has >=3 student messages up to the parent; other learners' and later messages do not
-- count; other instructions, Guard, missing/tutor parents, deleted/covered items and other learners stay
-- unchanged; repeated consolidation is a no-op.
\set ON_ERROR_STOP on
BEGIN;
SET LOCAL request.headers='{"x-practice-contract":"cyberbullying-v2"}';
DO $test$
DECLARE
 tutor uuid:=gen_random_uuid(); learner uuid:=gen_random_uuid(); other uuid:=gen_random_uuid();
 room uuid:=gen_random_uuid(); checklist uuid:=gen_random_uuid(); other_checklist uuid:=gen_random_uuid();
 learner_1 uuid:=gen_random_uuid(); learner_2 uuid:=gen_random_uuid(); learner_3 uuid:=gen_random_uuid();
 other_1 uuid:=gen_random_uuid(); other_2 uuid:=gen_random_uuid(); other_3 uuid:=gen_random_uuid();
 tutor_msg uuid:=gen_random_uuid(); t0 timestamptz:=now()-interval '1 hour';
 deleted_item uuid; result jsonb; n int;
BEGIN
 INSERT INTO public.users(id,display_name,"current_role",status) VALUES
  (tutor,'Consolidation tutor','tutor','active'),(learner,'Consolidation learner','student','active'),
  (other,'Other learner','student','active');
 INSERT INTO public.rooms(id,tutor_id,title,practice_type) VALUES(room,tutor,'Consolidation fixture','phishing');
 PERFORM set_config('app.transfer_operation','on',true);
 INSERT INTO public.session_checklists(id,room_id,student_id,template_name,progress_policy_version) VALUES
  (checklist,room,learner,'Consolidation fixture','transfer_v1'),
  (other_checklist,room,other,'Consolidation fixture','transfer_v1');
 INSERT INTO public.checklist_items(checklist_id,area_text,item_type,priority,status,understanding_level,deleted) VALUES
  (checklist,'pending target','understanding','critical','pending','none',false),
  (checklist,'partial target','understanding','important','partially_covered','basic',false),
  (checklist,'review target','behavior','important','needs_review','basic',false),
  (checklist,'covered target','behavior','optional','covered','good',false),
  (other_checklist,'other learner target','understanding','critical','pending','none',false);
 INSERT INTO public.checklist_items(checklist_id,area_text,item_type,priority,status,understanding_level,deleted)
  VALUES(checklist,'deleted target','understanding','optional','pending','none',true) RETURNING id INTO deleted_item;
 -- The other learner speaks three times before the learner's second message.
 INSERT INTO public.messages(id,room_id,user_id,content,user_role,created_at) VALUES
  (other_1,room,other,'Other 1','student',t0),
  (other_2,room,other,'Other 2','student',t0+interval '1 minute'),
  (other_3,room,other,'Other 3','student',t0+interval '2 minutes'),
  (learner_1,room,learner,'Learner 1','student',t0+interval '3 minutes'),
  (learner_2,room,learner,'Learner 2','student',t0+interval '4 minutes'),
  (learner_3,room,learner,'I would report it and not click.','student',t0+interval '5 minutes'),
  (tutor_msg,room,tutor,'Earlier tutor message','tutor',t0+interval '6 minutes');
 PERFORM set_config('app.transfer_operation','off',true);

 -- Browser path: the application calls the RPC as anon.
 SET LOCAL ROLE anon;
 -- 1. Non-consolidation instruction leaves progress unchanged.
 PERFORM public.send_reviewed_tutor_response(room,tutor,learner_3,'Keep going.',false,'scaffolding','reason',false,
  'Keep going.','accepted',10,'[]'::jsonb);
 -- 2. Consolidation overridden to Guard leaves progress unchanged and does not fail.
 PERFORM public.send_reviewed_tutor_response(room,tutor,learner_3,'Guarded.',false,'consolidation','reason',true,
  'Guarded.','modified',10,'[]'::jsonb);
 PERFORM public.send_reviewed_tutor_response(room,tutor,learner_3,'Back to tutoring.',false,'scaffolding','reason',false,
  'Back to tutoring.','accepted',10,'[]'::jsonb);
 -- 3. Consolidation without a parent, or replying to a tutor message, leaves progress unchanged.
 PERFORM public.send_reviewed_tutor_response(room,tutor,NULL,'Well done.',false,'consolidation','reason',false,
  'Well done.','accepted',10,'[]'::jsonb);
 PERFORM public.send_reviewed_tutor_response(room,tutor,tutor_msg,'Well done.',false,'consolidation','reason',false,
  'Well done.','accepted',10,'[]'::jsonb);
 -- 4. Premature consolidation after the learner's 2nd message does not cover, although the room has
 --    5 student messages by then (other learner's do not count) and the learner speaks again later.
 PERFORM public.send_reviewed_tutor_response(room,tutor,learner_2,'All done?',false,'consolidation','reason',false,
  'All done?','accepted',10,'[]'::jsonb);
 RESET ROLE;
 SELECT count(*) INTO n FROM public.checklist_items WHERE checklist_id IN (checklist,other_checklist) AND status<>'covered';
 ASSERT n=5, format('no-op cases must not change progress, open=%s', n);
 ASSERT NOT EXISTS(SELECT FROM public.checklist_updates WHERE checklist_id IN (checklist,other_checklist)), 'no-op cases wrote updates';

 -- 5. Consolidation replying to the learner's 3rd message covers all their open, non-deleted targets.
 SET LOCAL ROLE anon;
 result:=public.send_reviewed_tutor_response(room,tutor,learner_3,'You covered everything.',false,'consolidation','reason',false,
  'You covered everything.','accepted',10,'[]'::jsonb);
 RESET ROLE;
 ASSERT result ? 'message' AND result ? 'room' AND result ? 'feedback', 'response contract changed';
 ASSERT result->'feedback'->>'final_instruction'='consolidation', 'feedback not recorded';
 ASSERT NOT EXISTS(SELECT FROM public.checklist_items WHERE checklist_id=checklist AND NOT deleted
  AND (status,understanding_level) IS DISTINCT FROM ('covered','good')), 'learner targets not all covered/good';
 ASSERT (SELECT (status,understanding_level)=('pending','none') FROM public.checklist_items WHERE id=deleted_item), 'deleted target changed';
 ASSERT (SELECT status FROM public.checklist_items WHERE checklist_id=other_checklist)='pending', 'other learner changed';
 SELECT count(*) INTO n FROM public.checklist_updates
  WHERE checklist_id=checklist AND new_status='covered' AND new_understanding='good' AND updated_by='tutor'
   AND event_id IS NOT NULL AND evidence_id IS NOT NULL;
 ASSERT n=3, format('expected 3 audited transitions, got %s', n);
 SELECT count(*) INTO n FROM private.learning_event_inbox
  WHERE checklist_id=checklist AND processing_state='applied' AND event_kind='spontaneous_transfer'
   AND dedupe_key LIKE 'consolidation_auto_cover:'||(result->'message'->>'id')||':%' AND source_message_id=learner_3;
 ASSERT n=3, format('expected 3 tagged inbox events, got %s', n);
 ASSERT (SELECT completion_percentage FROM public.session_checklists WHERE id=checklist)=100, 'completion not 100';

 -- 6. A repeated consolidation turn is a no-op on progress.
 SET LOCAL ROLE anon;
 PERFORM public.send_reviewed_tutor_response(room,tutor,learner_3,'Still done.',false,'consolidation','reason',false,
  'Still done.','accepted',10,'[]'::jsonb);
 RESET ROLE;
 SELECT count(*) INTO n FROM public.checklist_updates WHERE checklist_id=checklist;
 ASSERT n=3, format('repeat consolidation wrote updates, total=%s', n);

 -- 7. Consolidation replying to the other learner's 3rd message covers only that learner.
 SET LOCAL ROLE anon;
 PERFORM public.send_reviewed_tutor_response(room,tutor,other_3,'Done.',false,'consolidation','reason',false,
  'Done.','accepted',10,'[]'::jsonb);
 RESET ROLE;
 ASSERT (SELECT status FROM public.checklist_items WHERE checklist_id=other_checklist)='covered', 'other learner not covered';
 RAISE NOTICE 'consolidation_auto_cover: all assertions passed';
END $test$;
ROLLBACK;
