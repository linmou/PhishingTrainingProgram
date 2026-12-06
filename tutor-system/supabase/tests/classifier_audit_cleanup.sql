-- #!/usr/bin/env psql
-- Covers classifier_audit_room_cleanup: private audit permissions, room isolation, rollback and deletion in both practice types.
\set ON_ERROR_STOP on
BEGIN;
SET LOCAL request.headers='{"x-practice-contract":"cyberbullying-v2"}';
DO $test$
DECLARE
 tutor uuid:=gen_random_uuid(); learner uuid:=gen_random_uuid();
 room uuid; checklist uuid; message uuid; audit uuid; request uuid;
 other_room uuid:=gen_random_uuid(); other_checklist uuid:=gen_random_uuid(); other_message uuid:=gen_random_uuid();
 practice text; guarded boolean; api_role text;
BEGIN
 INSERT INTO public.users(id,display_name,"current_role",status) VALUES
 (tutor,'Audit cleanup tutor','tutor','active'),(learner,'Audit cleanup learner','student','active');
 INSERT INTO public.rooms(id,tutor_id,title,practice_type) VALUES(other_room,tutor,'Unrelated audit fixture','phishing');
 INSERT INTO public.session_checklists(id,room_id,student_id,template_name,progress_policy_version)
 VALUES(other_checklist,other_room,learner,'Audit fixture','transfer_v1');
 INSERT INTO public.messages(id,room_id,user_id,content,user_role)
 VALUES(other_message,other_room,learner,'Unrelated fixture','student');
 SET LOCAL ROLE service_role;
 PERFORM public.record_transfer_provider_attempt_v1(gen_random_uuid(),other_room,learner,other_checklist,other_message,
  1,'https://controlled.invalid','controlled',2400,'fixture-hash','{"operation":"analyze_message"}','{}','stop','valid',NULL);
 RESET ROLE;

 FOREACH api_role IN ARRAY ARRAY['anon','authenticated'] LOOP
  EXECUTE format('SET LOCAL ROLE %I',api_role);
  BEGIN
   PERFORM 1 FROM private.transfer_provider_attempts;
   RAISE EXCEPTION 'Private audit read unexpectedly allowed';
  EXCEPTION WHEN insufficient_privilege THEN NULL;
  END;
  BEGIN
   PERFORM public.record_transfer_provider_attempt_v1(gen_random_uuid(),other_room,learner,other_checklist,other_message,
    1,'https://controlled.invalid','controlled',2400,'fixture-hash','{}','{}','stop','valid',NULL);
   RAISE EXCEPTION 'Browser audit mutation unexpectedly allowed';
  EXCEPTION WHEN insufficient_privilege THEN NULL;
  END;
  RESET ROLE;
 END LOOP;

 FOREACH practice IN ARRAY ARRAY['phishing','cyberbullying'] LOOP
  FOREACH guarded IN ARRAY ARRAY[false,true] LOOP
   room:=gen_random_uuid(); checklist:=gen_random_uuid(); message:=gen_random_uuid(); request:=gen_random_uuid();
   INSERT INTO public.rooms(id,tutor_id,title,practice_type,scenario_config,guard_mode)
   VALUES(room,tutor,'Classifier audit deletion fixture',practice,
    CASE WHEN practice='cyberbullying' THEN '{"id":"fixture","source_commit":"fixture-commit","post":{"text":"Fixture post","image":"/images/EWWW_meme.jpg","timestamp":"2026-10-21T00:00:00Z","author":{"id":"fixture-author","name":"Sarah","role":"simulated_user","profile_picture":"/images/profile_1.png"}},"initial_comments":[]}'::jsonb ELSE NULL END,false);
   IF practice='cyberbullying' THEN
    PERFORM public.join_room_v1(room,learner);
    SELECT id INTO checklist FROM public.session_checklists WHERE room_id=room AND student_id=learner AND is_active;
   ELSE
    INSERT INTO public.session_checklists(id,room_id,student_id,template_name,progress_policy_version)
    VALUES(checklist,room,learner,'Audit fixture','transfer_v1');
   END IF;
   INSERT INTO public.messages(id,room_id,user_id,content,user_role)
   VALUES(message,room,learner,'Controlled classifier fixture','student');
   SET LOCAL ROLE service_role;
   audit:=public.record_transfer_provider_attempt_v1(request,room,learner,checklist,message,
    1,'https://controlled.invalid','controlled',2400,'fixture-hash','{"operation":"analyze_message","provider_request":{"messages":[]}}','{"choices":[]}','stop','valid',NULL);
   ASSERT audit=public.record_transfer_provider_attempt_v1(request,room,learner,checklist,message,
    1,'https://controlled.invalid','controlled',2400,'fixture-hash','{}','{}','stop','valid',NULL),'audit replay must retain identity';
   RESET ROLE;
   ASSERT (SELECT count(*) FROM private.transfer_provider_attempts WHERE room_id=room)=1,'audit replay must not duplicate';
   UPDATE public.rooms SET guard_mode=guarded WHERE id=room;
   BEGIN
    IF practice='phishing' THEN SET LOCAL ROLE anon; ELSE SET LOCAL ROLE service_role; END IF;
    DELETE FROM public.rooms WHERE id=room;
    RESET ROLE;
    ASSERT NOT EXISTS(SELECT 1 FROM private.transfer_provider_attempts WHERE room_id=room),'deletion must remove room audits';
    RAISE EXCEPTION 'rollback_probe' USING ERRCODE='P0002';
   EXCEPTION WHEN SQLSTATE 'P0002' THEN NULL;
   END;
   RESET ROLE;
   ASSERT EXISTS(SELECT 1 FROM public.rooms WHERE id=room),'failed transaction must restore room';
   ASSERT EXISTS(SELECT 1 FROM private.transfer_provider_attempts WHERE id=audit),'failed transaction must restore audit';
   IF practice='phishing' THEN SET LOCAL ROLE anon; ELSE SET LOCAL ROLE service_role; END IF;
   DELETE FROM public.rooms WHERE id=room;
   RESET ROLE;
   ASSERT NOT EXISTS(SELECT 1 FROM private.transfer_provider_attempts WHERE room_id=room),'room audit cleanup';
   ASSERT NOT EXISTS(SELECT 1 FROM public.messages WHERE room_id=room),'room message cleanup';
   ASSERT NOT EXISTS(SELECT 1 FROM public.session_checklists WHERE room_id=room),'room checklist cleanup';
   ASSERT EXISTS(SELECT 1 FROM private.transfer_provider_attempts WHERE room_id=other_room),'unrelated audits preserved';
  END LOOP;
 END LOOP;
END;
$test$;
ROLLBACK;
