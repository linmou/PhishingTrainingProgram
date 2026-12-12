--!/usr/bin/env psql
-- Test responsibility: prepare two due targets for concurrent reviewed sends on a disposable clone.
-- Extends transfer_assessment_race_* with the in-dialogue delivery race; used by its Node runner.
BEGIN;
CREATE TABLE public.oq23_race_fixture (
  ordinal integer PRIMARY KEY, room_id uuid, student_id uuid, tutor_id uuid,
  checklist_id uuid, item_id uuid, focus_id uuid, payload jsonb, outcome text
);
DO $setup$
DECLARE
  room uuid := gen_random_uuid(); tutor uuid := gen_random_uuid(); student uuid := gen_random_uuid();
  checklist uuid := gen_random_uuid(); item uuid; focus uuid := gen_random_uuid(); ordinal integer;
BEGIN
  INSERT INTO public.users(id,email,display_name,"current_role",status) VALUES
    (tutor,tutor||'@example.invalid','Race tutor','tutor','active'),
    (student,student||'@example.invalid','Race learner','student','active');
  INSERT INTO public.rooms(id,tutor_id,title,assessment_timing,transfer_learning_enabled)
    VALUES(room,tutor,'OQ23 concurrent delivery','in_dialogue',true);
  INSERT INTO public.sessions(room_id,tutor_id,student_id,status) VALUES(room,tutor,student,'active');
  PERFORM set_config('app.transfer_operation','on',true);
  INSERT INTO public.session_checklists(id,room_id,student_id,template_name,progress_policy_version)
    VALUES(checklist,room,student,'Race fixture','transfer_v1');
  INSERT INTO public.messages(id,room_id,user_id,user_role,content)
    VALUES(focus,room,student,'student','I verify through the official app and check the domain independently.');
  FOR ordinal IN 1..2 LOOP
    item := gen_random_uuid();
    INSERT INTO public.checklist_items(id,checklist_id,area_text,item_type,priority,status,understanding_level)
      VALUES(item,checklist,'Independent check '||ordinal,'understanding',
        CASE WHEN ordinal=1 THEN 'critical' ELSE 'important' END,'pending','none');
    INSERT INTO public.oq23_race_fixture VALUES(ordinal,room,student,tutor,checklist,item,focus,
      jsonb_build_object('target_item_id',item,'reason','Verify understanding.',
        'assessment',jsonb_build_object('selection_type','single','stem','Which channel is independent?',
          'options','[{"id":"A","text":"Reply"},{"id":"B","text":"Official app"},{"id":"C","text":"Pay"},{"id":"D","text":"Forward"}]'::jsonb,
          'correct_option_ids','["B"]'::jsonb,'learner_safe_explanation','Use a separate trusted channel.',
          'transfer_basis',jsonb_build_object('concept_rule','Independent verification',
            'source_context','Account warning','changed_context','New support request',
            'source_evidence_message_ids',jsonb_build_array(focus)))),NULL);
  END LOOP;
  PERFORM public.apply_transfer_message_analysis_v1(room,focus,tutor,gen_random_uuid(),
    jsonb_build_object('events',(SELECT jsonb_agg(jsonb_build_object(
      'item_id',item_id,'kind','demonstrated_understanding','evidence_type','explanation',
      'evidence_message_id',focus,'evidence_quote','I verify through the official app and check the domain independently.',
      'explanation','Fixture learner evidence.')) FROM public.oq23_race_fixture),
      'explanation','Both targets are Covered.'));
  IF (SELECT count(*) FROM public.oq23_race_fixture WHERE private.transfer_assessment_due_event(item_id) IS NOT NULL)<>2 THEN
    RAISE EXCEPTION 'Race requires two due targets';
  END IF;
END;
$setup$;
CREATE FUNCTION public.oq23_race_send(p_ordinal integer) RETURNS void LANGUAGE plpgsql AS $send$
DECLARE fixture public.oq23_race_fixture%ROWTYPE;
BEGIN
  SELECT * INTO STRICT fixture FROM public.oq23_race_fixture WHERE ordinal=p_ordinal;
  BEGIN
    PERFORM public.send_reviewed_transfer_assessment_v1(fixture.payload,fixture.room_id,fixture.student_id,
      fixture.checklist_id,fixture.item_id,fixture.focus_id,fixture.tutor_id,gen_random_uuid());
    UPDATE public.oq23_race_fixture SET outcome='sent' WHERE ordinal=p_ordinal;
  EXCEPTION WHEN raise_exception THEN
    IF SQLERRM<>'ASSESSMENT_NOT_ELIGIBLE' THEN RAISE; END IF;
    UPDATE public.oq23_race_fixture SET outcome=SQLERRM WHERE ordinal=p_ordinal;
  END;
END;
$send$;
COMMIT;
