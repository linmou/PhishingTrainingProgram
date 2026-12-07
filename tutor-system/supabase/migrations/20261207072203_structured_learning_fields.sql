-- Purpose: require explicit learner evidence for every field of new-session knowledge points.
-- Existing checklist definitions, progress, events and evidence remain historical and unchanged.
BEGIN;

ALTER TABLE public.checklist_items
  ADD COLUMN learning_fields jsonb,
  ADD COLUMN learning_fields_version integer NOT NULL DEFAULT 1,
  ADD COLUMN field_evidence jsonb NOT NULL DEFAULT '{}'::jsonb;

CREATE FUNCTION private.valid_learning_fields(fields jsonb) RETURNS boolean
LANGUAGE sql IMMUTABLE SET search_path = public, private AS $$
  SELECT CASE WHEN jsonb_typeof(fields) IS DISTINCT FROM 'object' THEN false ELSE
    fields ? 'behavior' AND ((fields ? 'observation') <> (fields ? 'understanding'))
    AND NOT EXISTS (SELECT 1 FROM jsonb_each(fields) f WHERE
      f.key NOT IN ('observation','understanding','behavior') OR
      jsonb_typeof(f.value) <> 'string' OR btrim(f.value #>> '{}') = '') END
$$;

CREATE FUNCTION private.all_learning_fields_demonstrated(fields jsonb, evidence jsonb) RETURNS boolean
LANGUAGE sql IMMUTABLE SET search_path = public, private AS $$
  SELECT private.valid_learning_fields(fields) AND jsonb_typeof(evidence) = 'object'
    AND NOT EXISTS (SELECT 1 FROM jsonb_object_keys(fields) k
      WHERE evidence->k->>'verdict' IS DISTINCT FROM 'demonstrated')
$$;

CREATE FUNCTION private.valid_learning_field_evidence(fields jsonb,evidence jsonb,revision integer) RETURNS boolean
LANGUAGE sql IMMUTABLE SET search_path=public,private AS $$
  SELECT CASE WHEN jsonb_typeof(evidence) IS DISTINCT FROM 'object' THEN false ELSE NOT EXISTS(
    SELECT 1 FROM jsonb_each(evidence) e WHERE NOT(fields ? e.key)
      OR jsonb_typeof(e.value) IS DISTINCT FROM 'object'
      OR coalesce(e.value->>'verdict','') NOT IN ('demonstrated','partial','contradiction')
      OR jsonb_typeof(e.value->'evidence_quote') IS DISTINCT FROM 'string' OR btrim(coalesce(e.value->>'evidence_quote',''))=''
      OR jsonb_typeof(e.value->'explanation') IS DISTINCT FROM 'string' OR btrim(coalesce(e.value->>'explanation',''))=''
      OR jsonb_typeof(e.value->'source_message_id') IS DISTINCT FROM 'string' OR btrim(coalesce(e.value->>'source_message_id',''))=''
      OR e.value->'target_revision' IS DISTINCT FROM to_jsonb(revision)
  ) END
$$;

ALTER TABLE public.checklist_items ADD CONSTRAINT valid_structured_learning_fields CHECK (
  learning_fields_version > 0 AND jsonb_typeof(field_evidence) = 'object'
  AND (learning_fields IS NULL OR private.valid_learning_fields(learning_fields))
);

CREATE FUNCTION private.guard_structured_learning_fields() RETURNS trigger
LANGUAGE plpgsql SET search_path = public, private AS $$
BEGIN
  IF TG_OP='UPDATE' AND OLD.learning_fields IS NOT NULL AND NEW.learning_fields IS NULL THEN
    RAISE EXCEPTION 'STRUCTURED_FIELDS_REQUIRED';
  END IF;
  IF TG_OP = 'UPDATE' AND OLD.learning_fields IS NULL THEN
    IF NEW.learning_fields IS NOT NULL THEN RAISE EXCEPTION 'HISTORICAL_TARGET_IMMUTABLE'; END IF;
    RETURN NEW;
  END IF;
  IF NEW.learning_fields IS NULL THEN RETURN NEW; END IF;
  IF TG_OP='UPDATE' AND NEW.checklist_id IS DISTINCT FROM OLD.checklist_id THEN RAISE EXCEPTION 'LEARNER_SCOPE_IMMUTABLE'; END IF;
  IF current_setting('app.transfer_operation',true) IS DISTINCT FROM 'on' THEN
    RAISE EXCEPTION 'TRANSFER_ITEM_WRITE_REQUIRED' USING ERRCODE='42501';
  END IF;
  IF NOT private.valid_learning_fields(NEW.learning_fields) THEN RAISE EXCEPTION 'ITEM_VALIDATION_FAILED'; END IF;
  IF TG_OP='UPDATE' AND NEW.learning_fields IS DISTINCT FROM OLD.learning_fields THEN
    NEW.learning_fields_version := OLD.learning_fields_version + 1;
    NEW.field_evidence := '{}';
    NEW.status := 'pending'; NEW.understanding_level := 'none';
  ELSIF TG_OP='UPDATE' AND NEW.learning_fields_version <> OLD.learning_fields_version THEN
    RAISE EXCEPTION 'TARGET_REVISION_IMMUTABLE';
  END IF;
  IF NEW.status='pending' THEN NEW.field_evidence := '{}'; END IF;
  IF TG_OP='UPDATE' AND NEW.status='needs_review' AND NEW.status IS DISTINCT FROM OLD.status
    AND NEW.field_evidence=OLD.field_evidence THEN NEW.field_evidence:='{}'; END IF;
  IF NOT private.valid_learning_field_evidence(NEW.learning_fields,NEW.field_evidence,NEW.learning_fields_version) THEN
    RAISE EXCEPTION 'INVALID_FIELD_EVIDENCE';
  END IF;
  IF NEW.status='covered' AND NOT private.all_learning_fields_demonstrated(NEW.learning_fields,NEW.field_evidence) THEN
    RAISE EXCEPTION 'ALL_LEARNING_FIELDS_REQUIRED';
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER guard_structured_learning_fields BEFORE INSERT OR UPDATE ON public.checklist_items
FOR EACH ROW EXECUTE FUNCTION private.guard_structured_learning_fields();

-- The prior functions retain their exact historical behavior under private names.
ALTER FUNCTION public.apply_learning_event_v1(jsonb) SET SCHEMA private;
ALTER FUNCTION private.apply_learning_event_v1(jsonb) RENAME TO apply_historical_learning_event_v1;
REVOKE ALL ON FUNCTION private.apply_historical_learning_event_v1(jsonb) FROM PUBLIC, anon, authenticated, service_role;

CREATE FUNCTION public.apply_learning_event_v1(p_event jsonb) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path=public,private AS $$
<<event_processing>>
DECLARE
  item public.checklist_items%ROWTYPE;
  checklist public.session_checklists%ROWTYPE;
  room public.rooms%ROWTYPE;
  message public.messages%ROWTYPE;
  prior_message public.messages%ROWTYPE;
  existing private.learning_event_inbox%ROWTYPE;
  assessment jsonb;
  evidence jsonb;
  event_kind text := p_event->>'kind';
  derived_kind text;
  next_status text;
  next_level text;
  seen text[] := ARRAY[]::text[];
  has_contradiction boolean := false;
  has_new_evidence boolean := false;
  event_id uuid := (p_event->>'event_id')::uuid;
  evidence_id uuid;
  update_id uuid;
  old_operation text := coalesce(current_setting('app.transfer_operation',true),'');
BEGIN
  IF current_user NOT IN ('service_role','postgres') THEN RAISE EXCEPTION 'FORBIDDEN'; END IF;
  IF event_id IS NULL OR btrim(coalesce(p_event->>'dedupe_key',''))='' THEN RAISE EXCEPTION 'INVALID_SCOPE'; END IF;
  SELECT * INTO item FROM public.checklist_items WHERE id=(p_event->>'item_id')::uuid AND NOT deleted;
  IF NOT FOUND THEN RAISE EXCEPTION 'INVALID_SCOPE'; END IF;
  IF item.learning_fields IS NULL THEN RETURN private.apply_historical_learning_event_v1(p_event); END IF;
  SELECT * INTO checklist FROM public.session_checklists WHERE id=item.checklist_id;
  SELECT * INTO room FROM public.rooms WHERE id=checklist.room_id FOR UPDATE;
  PERFORM pg_advisory_xact_lock(hashtextextended(p_event->>'dedupe_key',0));
  SELECT * INTO existing FROM private.learning_event_inbox WHERE dedupe_key=p_event->>'dedupe_key';
  IF FOUND THEN RETURN jsonb_build_object('event_id',existing.event_id,'processing_state',existing.processing_state); END IF;
  SELECT * INTO checklist FROM public.session_checklists WHERE id=item.checklist_id FOR UPDATE;
  SELECT * INTO item FROM public.checklist_items WHERE id=(p_event->>'item_id')::uuid AND NOT deleted FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'INVALID_SCOPE'; END IF;
  IF (p_event->>'room_id')::uuid IS DISTINCT FROM room.id
    OR (p_event->>'student_id')::uuid IS DISTINCT FROM checklist.student_id THEN RAISE EXCEPTION 'INVALID_SCOPE'; END IF;

  -- Assessment outcomes retain their established lifecycle and reducer. A failure
  -- clears current component proofs, while immutable prior evidence remains intact.
  IF event_kind IN ('assessment_pass','assessment_fail') THEN
    IF p_event->>'classified_by'='model' THEN RAISE EXCEPTION 'INVALID_ASSESSMENT_AUTHORITY'; END IF;
    assessment := private.apply_historical_learning_event_v1(p_event);
    IF event_kind='assessment_fail' AND assessment->>'processing_state'='applied' THEN
      PERFORM set_config('app.transfer_operation','on',true);
      UPDATE checklist_items SET field_evidence='{}' WHERE id=item.id;
      PERFORM set_config('app.transfer_operation',old_operation,true);
    END IF;
    RETURN assessment;
  END IF;
  IF event_kind NOT IN ('component_signal','spontaneous_transfer') THEN RAISE EXCEPTION 'FIELD_ASSESSMENTS_REQUIRED'; END IF;
  IF (p_event->>'target_revision')::integer IS DISTINCT FROM item.learning_fields_version THEN RAISE EXCEPTION 'STALE_TARGET_REVISION'; END IF;
  SELECT * INTO message FROM public.messages WHERE id=(p_event->>'source_message_id')::uuid
    AND room_id=room.id AND user_id=checklist.student_id AND user_role='student' AND assessment_id IS NULL;
  IF NOT FOUND THEN RAISE EXCEPTION 'INVALID_SOURCE_EVIDENCE'; END IF;
  SELECT m.* INTO prior_message FROM private.learning_event_inbox e JOIN public.messages m ON m.id=e.source_message_id
    WHERE e.item_id=item.id AND e.processing_state='applied' AND e.event_kind<>'analysis_complete'
    ORDER BY m.created_at DESC,m.id DESC LIMIT 1;
  IF FOUND AND (message.created_at,message.id)<=(prior_message.created_at,prior_message.id) THEN
    RAISE EXCEPTION 'STALE_SOURCE_EVIDENCE';
  END IF;
  IF jsonb_typeof(p_event->'field_assessments') IS DISTINCT FROM 'array'
    OR jsonb_array_length(p_event->'field_assessments')=0 THEN RAISE EXCEPTION 'FIELD_ASSESSMENTS_REQUIRED'; END IF;
  FOR assessment IN SELECT value FROM jsonb_array_elements(p_event->'field_assessments') LOOP
    IF jsonb_typeof(assessment) IS DISTINCT FROM 'object'
      OR NOT (item.learning_fields ? (assessment->>'field'))
      OR assessment->>'field'=ANY(seen)
      OR coalesce(assessment->>'verdict','') NOT IN ('demonstrated','partial','contradiction')
      OR btrim(coalesce(assessment->>'evidence_quote',''))=''
      OR strpos(message.content,assessment->>'evidence_quote')=0
      OR btrim(coalesce(assessment->>'explanation',''))='' THEN RAISE EXCEPTION 'INVALID_FIELD_EVIDENCE'; END IF;
    seen := array_append(seen,assessment->>'field');
    has_contradiction := has_contradiction OR assessment->>'verdict'='contradiction';
  END LOOP;
  -- A contradiction invalidates the whole prior proof set conservatively. It is
  -- not repaired by an unrelated answer or an old quote being reused implicitly.
  evidence := CASE WHEN has_contradiction OR item.status='needs_review' THEN '{}'::jsonb ELSE item.field_evidence END;
  FOR assessment IN SELECT value FROM jsonb_array_elements(p_event->'field_assessments') LOOP
    IF has_contradiction AND assessment->>'verdict'<>'contradiction' THEN CONTINUE; END IF;
    IF NOT has_contradiction AND evidence->(assessment->>'field')->>'verdict'='demonstrated'
      AND assessment->>'verdict'='partial' THEN CONTINUE; END IF;
    evidence := jsonb_set(evidence,ARRAY[assessment->>'field'],
      (assessment-'field') || jsonb_build_object('source_message_id',message.id,'target_revision',item.learning_fields_version));
    has_new_evidence := true;
  END LOOP;
  IF event_kind='spontaneous_transfer' AND (has_contradiction OR
    NOT private.all_learning_fields_demonstrated(item.learning_fields,evidence)) THEN
    RAISE EXCEPTION 'ALL_LEARNING_FIELDS_REQUIRED';
  END IF;
  next_status := item.status; next_level := item.understanding_level;
  derived_kind := 'component_signal';
  IF has_contradiction THEN
    IF item.status IN ('partially_covered','covered') THEN
      next_status := 'needs_review'; next_level := 'basic'; derived_kind := 'contradiction';
    ELSIF item.status='pending' THEN evidence:='{}'; END IF;
  ELSIF event_kind='spontaneous_transfer' THEN
    next_status := 'covered'; next_level := 'good'; derived_kind := 'spontaneous_transfer';
  ELSIF item.status='needs_review' AND has_new_evidence THEN
    next_status := 'partially_covered'; next_level := 'basic'; derived_kind := 'post_repair_signal';
  ELSIF private.all_learning_fields_demonstrated(item.learning_fields,evidence) THEN
    next_status := 'covered'; next_level := 'good';
    IF item.status<>'covered' THEN derived_kind := 'demonstrated_understanding'; END IF;
  ELSIF has_new_evidence AND item.status='pending' THEN
    next_status := 'partially_covered'; next_level := 'basic'; derived_kind := 'initial_signal';
  END IF;
  INSERT INTO private.learning_event_inbox(event_id,dedupe_key,room_id,student_id,checklist_id,item_id,
    source_message_id,event_kind,event_payload,classified_by,processing_state)
  VALUES(event_id,p_event->>'dedupe_key',room.id,checklist.student_id,checklist.id,item.id,message.id,derived_kind,
    p_event || jsonb_build_object('derived_kind',derived_kind,'target_area_text',item.area_text,'learning_fields',item.learning_fields,
      'field_evidence_before',item.field_evidence,'field_evidence_after',evidence),
    'model',CASE WHEN room.guard_mode THEN 'deferred_guard' ELSE 'received' END);
  IF room.guard_mode THEN RETURN jsonb_build_object('event_id',event_id,'processing_state','deferred_guard','error_code','PROGRESSION_LOCKED'); END IF;
  PERFORM set_config('app.transfer_operation','on',true);
  INSERT INTO public.coverage_evidence(item_id,evidence_text,analysis,confidence_score,detection_method,message_id,event_id)
  VALUES(item.id,message.content,coalesce(nullif(p_event->>'explanation',''),'Component evidence recorded'),100,'ai_analysis',message.id,event_id)
  RETURNING id INTO evidence_id;
  UPDATE public.checklist_items SET field_evidence=evidence,status=next_status,understanding_level=next_level,
    last_addressed=now(),updated_at=now() WHERE id=item.id;
  INSERT INTO public.checklist_updates(checklist_id,item_id,previous_status,new_status,previous_understanding,new_understanding,
    evidence_id,event_id,updated_by)
  VALUES(checklist.id,item.id,item.status,next_status,item.understanding_level,next_level,evidence_id,event_id,'ai')
  RETURNING id INTO update_id;
  UPDATE private.learning_event_inbox SET processing_state='applied',linked_update_id=update_id,
    linked_evidence_id=evidence_id,applied_at=now() WHERE learning_event_inbox.event_id=event_processing.event_id;
  PERFORM set_config('app.transfer_operation',old_operation,true);
  RETURN jsonb_build_object('event_id',event_id,'processing_state','applied','status',next_status,'understanding_level',next_level,'kind',derived_kind);
END $$;
REVOKE ALL ON FUNCTION public.apply_learning_event_v1(jsonb) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.apply_learning_event_v1(jsonb) TO service_role;

ALTER FUNCTION public.get_transfer_message_analysis_context_v1(uuid,uuid,uuid) SET SCHEMA private;
ALTER FUNCTION private.get_transfer_message_analysis_context_v1(uuid,uuid,uuid) RENAME TO get_historical_message_analysis_context_v1;
REVOKE ALL ON FUNCTION private.get_historical_message_analysis_context_v1(uuid,uuid,uuid) FROM PUBLIC,anon,authenticated,service_role;
CREATE FUNCTION public.get_transfer_message_analysis_context_v1(p_room_id uuid,p_message_id uuid,p_actor_id uuid)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public,private AS $$
DECLARE result jsonb; items jsonb;
BEGIN
  IF current_user NOT IN ('service_role','postgres') THEN RAISE EXCEPTION 'FORBIDDEN'; END IF;
  result := private.get_historical_message_analysis_context_v1(p_room_id,p_message_id,p_actor_id);
  IF result ? 'items' THEN
    SELECT jsonb_agg(value || CASE WHEN ci.learning_fields IS NULL THEN '{}'::jsonb ELSE
      jsonb_build_object('learning_fields',ci.learning_fields,'learning_fields_version',ci.learning_fields_version,'target_revision',ci.learning_fields_version,'field_evidence',ci.field_evidence) END
      ORDER BY entry.ordinality) INTO items FROM jsonb_array_elements(result->'items') WITH ORDINALITY entry(value,ordinality)
      JOIN public.checklist_items ci ON ci.id=(value->>'id')::uuid;
    result := jsonb_set(result,'{items}',items);
  END IF;
  RETURN result;
END $$;

CREATE FUNCTION private.cyberbullying_structured_targets()
RETURNS TABLE(target_key text,area_text text,learning_fields jsonb,item_type text,priority text)
LANGUAGE sql IMMUTABLE SET search_path=public,private AS $$
  SELECT key,title || E'\nWhat to understand: ' || understanding || E'\nBehavior task: ' || behavior,
    jsonb_build_object('understanding',understanding,'behavior',behavior),kind,'important'::text
  FROM (VALUES
    (1,'recognize_cyberbullying_impact','Knowledge Point 1: Recognize cyberbullying. (Easiest)',
     'Online bullying can hurt people''s feelings, make them feel scared or lonely, and make them not want to go online.',
     'Recognize that these actions are not okay. Don''t dismiss them as just a joke if someone is being hurt.','understanding'),
    (2,'show_empathy_support','Knowledge Point 2: Show kindness and support the person being bullied.',
     'The person being bullied may feel sad, embarrassed, scared, or alone.',
     'Send them a kind private message, such as "I''m sorry this happened. Are you okay?" Let them know they are not alone. Offer to help them find a trusted adult.','behavior'),
    (3,'avoid_reinforcing_bullying','Knowledge Point 3: Don''t join in or help spread bullying.',
     'Even if you don''t write the mean message, sharing it or laughing at it can make the bullying worse.',
     'Don''t like, share, forward, or comment on hurtful posts. Don''t laugh along or encourage the bully. If it is safe, show that you don''t support the behavior.','behavior'),
    (4,'stand_up_constructively','Knowledge Point 4: Speak up calmly without making things worse. (Harder)',
     'Fighting back with mean words or starting an online argument can make the situation worse.',
     'If it is safe, respond calmly with a short message, such as "That''s not okay. Please stop." Don''t insult, threaten, or argue with the bully. If you think speaking up could put you or someone else in danger, don''t confront them. Get help from a trusted adult instead.','behavior'),
    (5,'choose_safe_next_step','Knowledge Point 5: Choose a safe next step and get help. (Most advanced)',
     'You don''t have to solve cyberbullying by yourself. There are safe ways to protect the person being bullied.',
     E'Save evidence: Take screenshots of hurtful messages or posts before they disappear. Don''t forward or repost them.\nReport: Use the platform''s report button to tell the social media company about the bullying.\nBlock: Block the person who is bullying so they cannot keep contacting you.\nGet trusted help: Tell a parent, teacher, school counselor, or another trusted adult. Ask them to help decide what to do next.\nSupport the victim: Continue checking on the person being bullied and remind them that they are not alone.','behavior')
  ) t(sort_order,key,title,understanding,behavior,kind) ORDER BY sort_order
$$;

ALTER FUNCTION public.cyberbullying_learning_targets(text) SET SCHEMA private;
ALTER FUNCTION private.cyberbullying_learning_targets(text) RENAME TO historical_cyberbullying_learning_targets;
CREATE FUNCTION public.cyberbullying_learning_targets(p_target_version text)
RETURNS TABLE(target_key text,area_text text,item_type text,priority text)
LANGUAGE plpgsql IMMUTABLE SECURITY DEFINER SET search_path=public,private AS $$
BEGIN
  IF p_target_version='cyberbullying_fields_20261207' THEN
    RETURN QUERY SELECT t.target_key,t.area_text,t.item_type,t.priority FROM private.cyberbullying_structured_targets() t;
  ELSE
    RETURN QUERY SELECT t.target_key,t.area_text,t.item_type,t.priority FROM private.historical_cyberbullying_learning_targets(p_target_version) t;
  END IF;
END $$;

CREATE OR REPLACE FUNCTION public.cyberbullying_learning_targets()
RETURNS TABLE(target_key text,area_text text,item_type text,priority text)
LANGUAGE sql IMMUTABLE SET search_path=public AS $$
  SELECT * FROM public.cyberbullying_learning_targets('cyberbullying_fields_20261207');
$$;

CREATE OR REPLACE FUNCTION private.protect_cyberbullying_targets() RETURNS trigger
LANGUAGE plpgsql SET search_path=public,private AS $$
DECLARE cid uuid; rid uuid; subject text; version text;
BEGIN
  IF TG_TABLE_NAME='session_checklists' THEN rid:=CASE WHEN TG_OP='DELETE' THEN OLD.room_id ELSE NEW.room_id END;
  ELSE
    cid:=CASE WHEN TG_OP='DELETE' THEN OLD.checklist_id ELSE NEW.checklist_id END;
    SELECT room_id,target_version INTO rid,version FROM session_checklists WHERE id=cid;
  END IF;
  SELECT practice_type INTO subject FROM rooms WHERE id=rid;
  IF subject IS DISTINCT FROM 'cyberbullying' THEN RETURN CASE WHEN TG_OP='DELETE' THEN OLD ELSE NEW END; END IF;
  IF TG_OP='DELETE' THEN RAISE EXCEPTION 'SHARED_TARGETS_REQUIRED'; END IF;
  IF TG_TABLE_NAME='session_checklists' THEN
    IF coalesce(NEW.target_version,'') NOT IN ('cyberbullying_v1','cyberbullying_doc_20261112','cyberbullying_fields_20261207')
      OR NEW.progress_policy_version IS DISTINCT FROM 'transfer_v1' OR NEW.student_id IS NULL THEN RAISE EXCEPTION 'SHARED_TARGETS_REQUIRED'; END IF;
    IF TG_OP='UPDATE' AND (NEW.student_id IS DISTINCT FROM OLD.student_id OR NEW.room_id IS DISTINCT FROM OLD.room_id
      OR NEW.target_version IS DISTINCT FROM OLD.target_version) THEN RAISE EXCEPTION 'LEARNER_SCOPE_IMMUTABLE'; END IF;
  ELSE
    IF NEW.deleted OR NOT EXISTS(SELECT 1 FROM public.cyberbullying_learning_targets(version) t
      WHERE t.target_key=NEW.target_key AND t.area_text=NEW.area_text AND t.item_type=NEW.item_type AND t.priority=NEW.priority)
      THEN RAISE EXCEPTION 'SHARED_TARGETS_REQUIRED'; END IF;
    IF version='cyberbullying_fields_20261207' AND NOT EXISTS(SELECT 1 FROM private.cyberbullying_structured_targets() t
      WHERE t.target_key=NEW.target_key AND t.learning_fields=NEW.learning_fields) THEN RAISE EXCEPTION 'SHARED_TARGETS_REQUIRED'; END IF;
    IF TG_OP='UPDATE' AND (NEW.checklist_id IS DISTINCT FROM OLD.checklist_id OR NEW.target_key IS DISTINCT FROM OLD.target_key)
      THEN RAISE EXCEPTION 'LEARNER_SCOPE_IMMUTABLE'; END IF;
  END IF;
  RETURN NEW;
END $$;

CREATE OR REPLACE FUNCTION public.initialize_cyberbullying_progress_v1(p_room_id uuid,p_student_id uuid)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path=public,private AS $$
DECLARE c uuid; old_operation text:=coalesce(current_setting('app.transfer_operation',true),'');
  old_initialization text:=coalesce(current_setting('app.cyberbullying_initialization',true),'');
BEGIN
  PERFORM 1 FROM rooms WHERE id=p_room_id AND practice_type='cyberbullying' AND is_active FOR UPDATE;
  IF NOT FOUND OR NOT EXISTS(SELECT 1 FROM sessions WHERE room_id=p_room_id AND student_id=p_student_id AND status='active')
    THEN RAISE EXCEPTION 'INVALID_SCOPE'; END IF;
  SELECT id INTO c FROM session_checklists WHERE room_id=p_room_id AND student_id=p_student_id
    AND is_active AND progress_policy_version='transfer_v1' FOR UPDATE;
  IF c IS NOT NULL THEN RETURN c; END IF;
  PERFORM set_config('app.transfer_operation','on',true);
  PERFORM set_config('app.cyberbullying_initialization','on',true);
  INSERT INTO session_checklists(room_id,student_id,progress_policy_version,template_name,is_active,target_version)
  VALUES(p_room_id,p_student_id,'transfer_v1','Cyberbullying learning targets',true,'cyberbullying_fields_20261207') RETURNING id INTO c;
  INSERT INTO checklist_items(checklist_id,target_key,area_text,learning_fields,item_type,priority,status,understanding_level,
    tutor_notes,attempts_count,original_template_area,deleted)
  SELECT c,t.target_key,t.area_text,t.learning_fields,t.item_type,t.priority,'pending','none','',0,true,false
  FROM private.cyberbullying_structured_targets() t;
  UPDATE session_checklists SET total_items=5,updated_at=now() WHERE id=c;
  PERFORM set_config('app.transfer_operation',old_operation,true);
  PERFORM set_config('app.cyberbullying_initialization',old_initialization,true);
  RETURN c;
END $$;

ALTER FUNCTION public.edit_room_checklist_v1(uuid,uuid,uuid,text,uuid,jsonb) SET SCHEMA private;
ALTER FUNCTION private.edit_room_checklist_v1(uuid,uuid,uuid,text,uuid,jsonb) RENAME TO edit_historical_room_checklist_v1;
REVOKE ALL ON FUNCTION private.edit_historical_room_checklist_v1(uuid,uuid,uuid,text,uuid,jsonb) FROM PUBLIC,anon,authenticated,service_role;
CREATE FUNCTION public.edit_room_checklist_v1(p_room_id uuid,p_actor_id uuid,p_request_id uuid,p_action text,p_item_id uuid,p_payload jsonb)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public,private AS $$
DECLARE item public.checklist_items%ROWTYPE; checklist public.session_checklists%ROWTYPE;
  old_operation text:=coalesce(current_setting('app.transfer_operation',true),'');
BEGIN
  IF current_user NOT IN ('service_role','postgres') OR NOT EXISTS(SELECT 1 FROM rooms WHERE id=p_room_id AND tutor_id=p_actor_id)
    THEN RAISE EXCEPTION 'FORBIDDEN'; END IF;
  IF EXISTS(SELECT 1 FROM rooms WHERE id=p_room_id AND practice_type='cyberbullying') THEN RAISE EXCEPTION 'UNSUPPORTED_PRACTICE_OPERATION'; END IF;
  IF p_request_id IS NULL THEN RAISE EXCEPTION 'INVALID_REQUEST'; END IF;
  PERFORM 1 FROM rooms WHERE id=p_room_id FOR UPDATE;
  PERFORM pg_advisory_xact_lock(hashtextextended(p_request_id::text,0));
  SELECT ci.* INTO item FROM checklist_items ci JOIN session_checklists sc ON sc.id=ci.checklist_id
    WHERE ci.id=p_item_id AND sc.room_id=p_room_id;
  IF item.id IS NOT NULL THEN
    SELECT * INTO checklist FROM session_checklists WHERE id=item.checklist_id FOR UPDATE;
    SELECT * INTO item FROM checklist_items WHERE id=p_item_id FOR UPDATE;
  END IF;
  IF EXISTS(SELECT 1 FROM checklist_updates WHERE event_id=p_request_id AND updated_by='tutor') THEN
    IF item.id IS NULL OR NOT EXISTS(SELECT 1 FROM checklist_updates WHERE event_id=p_request_id AND item_id=p_item_id)
      THEN RAISE EXCEPTION 'INVALID_SCOPE'; END IF;
    RETURN jsonb_build_object('request_id',p_request_id,'processing_state','duplicate','item_id',item.id,'status',item.status,'understanding_level',item.understanding_level);
  END IF;
  IF p_action='add_item' THEN
    SELECT * INTO checklist FROM session_checklists WHERE room_id=p_room_id AND is_active
      ORDER BY CASE WHEN progress_policy_version='transfer_v1' THEN 0 ELSE 1 END,created_at,id LIMIT 1 FOR UPDATE;
    IF checklist.id IS NULL THEN RAISE EXCEPTION 'TARGET_SETUP_REQUIRED'; END IF;
    IF checklist.target_version IS DISTINCT FROM 'structured_fields_20261207' THEN RAISE EXCEPTION 'HISTORICAL_TARGET_IMMUTABLE'; END IF;
    IF NOT private.valid_learning_fields(p_payload->'learning_fields') OR btrim(coalesce(p_payload->>'area_text',''))=''
      OR coalesce(p_payload->>'item_type','') NOT IN ('detection_area','verification_step','understanding','behavior')
      OR coalesce(p_payload->>'priority','important') NOT IN ('critical','important','optional') THEN RAISE EXCEPTION 'ITEM_VALIDATION_FAILED'; END IF;
    PERFORM set_config('app.transfer_operation','on',true);
    INSERT INTO checklist_items(id,checklist_id,area_text,learning_fields,item_type,priority,status,understanding_level,tutor_notes,deleted)
    VALUES(p_item_id,checklist.id,btrim(p_payload->>'area_text'),p_payload->'learning_fields',p_payload->>'item_type',coalesce(p_payload->>'priority','important'),'pending','none','',false);
    INSERT INTO checklist_updates(checklist_id,item_id,previous_status,new_status,previous_understanding,new_understanding,event_id,updated_by)
    VALUES(checklist.id,p_item_id,'pending','pending','none','none',p_request_id,'tutor');
    UPDATE session_checklists SET total_items=total_items+1,updated_at=now() WHERE id=checklist.id;
    PERFORM set_config('app.transfer_operation',old_operation,true);
    RETURN jsonb_build_object('item_id',p_item_id,'status','pending','understanding_level','none');
  END IF;
  IF item.id IS NULL THEN RAISE EXCEPTION 'INVALID_SCOPE'; END IF;
  IF item.learning_fields IS NULL THEN
    IF p_action IN ('edit_item','remove_item') AND (p_payload ? 'area_text' OR p_payload ? 'learning_fields' OR p_action='remove_item')
      THEN RAISE EXCEPTION 'HISTORICAL_TARGET_IMMUTABLE'; END IF;
    RETURN private.edit_historical_room_checklist_v1(p_room_id,p_actor_id,p_request_id,p_action,p_item_id,p_payload);
  END IF;
  IF p_action='edit_item' AND (p_payload ? 'learning_fields' OR p_payload ? 'area_text') THEN
    IF (p_payload->>'target_revision')::integer IS DISTINCT FROM item.learning_fields_version THEN RAISE EXCEPTION 'STALE_TARGET_REVISION'; END IF;
    IF NOT private.valid_learning_fields(p_payload->'learning_fields') OR btrim(coalesce(p_payload->>'area_text',''))=''
      OR EXISTS(SELECT 1 FROM jsonb_object_keys(p_payload) k WHERE k NOT IN ('learning_fields','area_text','target_revision','tutor_notes'))
      THEN RAISE EXCEPTION 'ITEM_VALIDATION_FAILED'; END IF;
    PERFORM set_config('app.transfer_operation','on',true);
    UPDATE checklist_items SET learning_fields=p_payload->'learning_fields',area_text=btrim(p_payload->>'area_text'),
      tutor_notes=coalesce(p_payload->>'tutor_notes',tutor_notes),updated_at=now() WHERE id=p_item_id;
    INSERT INTO checklist_updates(checklist_id,item_id,previous_status,new_status,previous_understanding,new_understanding,event_id,updated_by)
    SELECT item.checklist_id,item.id,item.status,ci.status,item.understanding_level,ci.understanding_level,p_request_id,'tutor'
    FROM checklist_items ci WHERE ci.id=item.id;
    PERFORM set_config('app.transfer_operation',old_operation,true);
    RETURN (SELECT jsonb_build_object('item_id',id,'status',status,'understanding_level',understanding_level,
      'learning_fields_version',learning_fields_version) FROM checklist_items WHERE id=item.id);
  END IF;
  -- The item trigger rejects manual covered/good unless every field has proof.
  RETURN private.edit_historical_room_checklist_v1(p_room_id,p_actor_id,p_request_id,p_action,p_item_id,p_payload);
END $$;
REVOKE ALL ON FUNCTION public.edit_room_checklist_v1(uuid,uuid,uuid,text,uuid,jsonb) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.edit_room_checklist_v1(uuid,uuid,uuid,text,uuid,jsonb) TO service_role;

DROP TRIGGER cancel_changed_target_assessments ON public.checklist_items;
CREATE TRIGGER cancel_changed_target_assessments AFTER UPDATE OF status,understanding_level,area_text,learning_fields,deleted ON public.checklist_items
FOR EACH ROW EXECUTE FUNCTION private.cancel_changed_target_assessments();

REVOKE ALL ON FUNCTION public.get_transfer_message_analysis_context_v1(uuid,uuid,uuid) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.get_transfer_message_analysis_context_v1(uuid,uuid,uuid) TO service_role;

ALTER FUNCTION public.apply_transfer_message_analysis_v1(uuid,uuid,uuid,uuid,jsonb) SET SCHEMA private;
ALTER FUNCTION private.apply_transfer_message_analysis_v1(uuid,uuid,uuid,uuid,jsonb) RENAME TO apply_historical_message_analysis_v1;
REVOKE ALL ON FUNCTION private.apply_historical_message_analysis_v1(uuid,uuid,uuid,uuid,jsonb) FROM PUBLIC,anon,authenticated,service_role;
CREATE FUNCTION public.apply_transfer_message_analysis_v1(p_room_id uuid,p_message_id uuid,p_actor_id uuid,p_request_id uuid,p_analysis jsonb)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public,private AS $$
DECLARE scope jsonb; message jsonb; item jsonb; event jsonb; result jsonb;
  applied jsonb:='[]'; seen uuid[]:=ARRAY[]::uuid[]; marker private.learning_event_inbox%ROWTYPE; guard boolean;
BEGIN
  IF current_user NOT IN ('service_role','postgres') THEN RAISE EXCEPTION 'FORBIDDEN'; END IF;
  PERFORM pg_advisory_xact_lock(hashtextextended(p_message_id::text,0));
  scope:=public.get_transfer_message_analysis_context_v1(p_room_id,p_message_id,p_actor_id); message:=scope->'message';
  IF NOT EXISTS(SELECT 1 FROM jsonb_array_elements(scope->'items') value WHERE value ? 'learning_fields') THEN
    RETURN private.apply_historical_message_analysis_v1(p_room_id,p_message_id,p_actor_id,p_request_id,p_analysis);
  END IF;
  SELECT * INTO marker FROM private.learning_event_inbox WHERE dedupe_key='analysis:'||p_message_id::text FOR UPDATE;
  IF FOUND AND marker.processing_state IN ('applied','no_change') THEN RETURN jsonb_build_object('applied','[]'::jsonb,'already_processed',true); END IF;
  SELECT guard_mode=true INTO guard FROM rooms WHERE id=p_room_id FOR UPDATE;
  IF marker.processing_state='deferred_guard' AND guard THEN RETURN jsonb_build_object('applied','[]'::jsonb,'deferred',true); END IF;
  IF marker.processing_state='deferred_guard' AND NOT guard THEN
    p_analysis:=marker.event_payload->'analysis';
    DELETE FROM private.learning_event_inbox WHERE source_message_id=p_message_id AND processing_state='deferred_guard';
    DELETE FROM private.learning_event_inbox WHERE event_id=marker.event_id;
  END IF;
  IF jsonb_typeof(p_analysis->'events') IS DISTINCT FROM 'array' THEN RAISE EXCEPTION 'AI_OUTPUT_INVALID'; END IF;
  FOR event IN SELECT value FROM jsonb_array_elements(p_analysis->'events') LOOP
    IF coalesce(event->>'kind','') NOT IN ('initial_signal','demonstrated_understanding','post_repair_signal','spontaneous_transfer','contradiction','component_signal')
      OR btrim(coalesce(event->>'explanation',''))=''
      OR NOT EXISTS(SELECT 1 FROM checklist_items WHERE id=(event->>'item_id')::uuid AND checklist_id=(scope->>'checklist_id')::uuid AND NOT deleted)
      OR (event->>'item_id')::uuid=ANY(seen) THEN RAISE EXCEPTION 'AI_OUTPUT_INVALID'; END IF;
    seen:=array_append(seen,(event->>'item_id')::uuid);
    result:=public.apply_learning_event_v1(jsonb_build_object('event_id',gen_random_uuid(),
      'dedupe_key','message:'||p_message_id::text||':'||(event->>'item_id')||':'||(event->>'kind'),
      'room_id',p_room_id,'student_id',scope->>'student_id','item_id',event->>'item_id','source_message_id',p_message_id,
      'source_evidence_message_ids',jsonb_build_array(p_message_id),'kind',event->>'kind','evidence_text',message->>'content',
      'explanation',event->>'explanation','classified_by','model','target_revision',event->'target_revision','field_assessments',event->'field_assessments'));
    applied:=applied||jsonb_build_array(result);
  END LOOP;
  SELECT to_jsonb(ci) INTO item FROM checklist_items ci WHERE ci.checklist_id=(scope->>'checklist_id')::uuid AND NOT deleted ORDER BY ci.id LIMIT 1;
  INSERT INTO private.learning_event_inbox(event_id,dedupe_key,room_id,student_id,checklist_id,item_id,source_message_id,event_kind,event_payload,classified_by,processing_state,applied_at)
  VALUES(gen_random_uuid(),'analysis:'||p_message_id::text,p_room_id,(scope->>'student_id')::uuid,(scope->>'checklist_id')::uuid,
    (item->>'id')::uuid,p_message_id,'analysis_complete',jsonb_build_object('analysis',p_analysis,'applied',applied,'request_id',p_request_id),
    'model',CASE WHEN guard THEN 'deferred_guard' ELSE 'applied' END,CASE WHEN guard THEN NULL ELSE now() END)
  ON CONFLICT(dedupe_key) DO NOTHING;
  RETURN jsonb_build_object('applied',applied,'already_processed',false);
END $$;
REVOKE ALL ON FUNCTION public.apply_transfer_message_analysis_v1(uuid,uuid,uuid,uuid,jsonb) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.apply_transfer_message_analysis_v1(uuid,uuid,uuid,uuid,jsonb) TO service_role;

CREATE OR REPLACE FUNCTION public.initialize_transfer_checklist_v1(p_room_id uuid,p_student_id uuid,p_items jsonb,p_actor_id uuid)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public,private AS $$
DECLARE checklist_id uuid; item jsonb; old_operation text:=coalesce(current_setting('app.transfer_operation',true),'');
BEGIN
  IF current_user NOT IN ('service_role','postgres') OR NOT EXISTS(SELECT 1 FROM rooms WHERE id=p_room_id AND tutor_id=p_actor_id)
    THEN RAISE EXCEPTION 'FORBIDDEN'; END IF;
  IF NOT EXISTS(SELECT 1 FROM sessions WHERE room_id=p_room_id AND student_id=p_student_id AND status='active') THEN RAISE EXCEPTION 'WRONG_LEARNER'; END IF;
  PERFORM pg_advisory_xact_lock(hashtextextended(p_room_id::text,0));
  SELECT sc.id INTO checklist_id FROM session_checklists sc WHERE sc.room_id=p_room_id AND sc.student_id=p_student_id
    AND sc.progress_policy_version='transfer_v1' AND sc.is_active ORDER BY sc.created_at,sc.id LIMIT 1 FOR UPDATE;
  IF checklist_id IS NOT NULL THEN RETURN jsonb_build_object('checklist_id',checklist_id); END IF;
  IF jsonb_typeof(p_items) IS DISTINCT FROM 'array' OR jsonb_array_length(p_items)=0 THEN RAISE EXCEPTION 'ITEM_VALIDATION_FAILED'; END IF;
  FOR item IN SELECT value FROM jsonb_array_elements(p_items) LOOP
    IF jsonb_typeof(item) IS DISTINCT FROM 'object' OR btrim(coalesce(item->>'area_text',''))=''
      OR coalesce(item->>'item_type','') NOT IN ('detection_area','verification_step','understanding','behavior')
      OR coalesce(item->>'priority','') NOT IN ('critical','important','optional')
      OR NOT private.valid_learning_fields(item->'learning_fields') THEN RAISE EXCEPTION 'ITEM_VALIDATION_FAILED'; END IF;
  END LOOP;
  PERFORM set_config('app.transfer_operation','on',true);
  INSERT INTO session_checklists(room_id,student_id,progress_policy_version,template_name,is_active,target_version)
  VALUES(p_room_id,p_student_id,'transfer_v1','Room learning targets',true,'structured_fields_20261207') RETURNING id INTO checklist_id;
  FOR item IN SELECT value FROM jsonb_array_elements(p_items) LOOP
    INSERT INTO checklist_items(checklist_id,area_text,learning_fields,item_type,priority,status,understanding_level,tutor_notes,attempts_count,original_template_area,deleted)
    VALUES(checklist_id,btrim(item->>'area_text'),item->'learning_fields',item->>'item_type',item->>'priority','pending','none','',0,false,false);
  END LOOP;
  UPDATE session_checklists SET total_items=jsonb_array_length(p_items),updated_at=now() WHERE id=checklist_id;
  PERFORM set_config('app.transfer_operation',old_operation,true);
  RETURN jsonb_build_object('checklist_id',checklist_id);
END $$;

CREATE OR REPLACE FUNCTION private.replay_transfer_guard_events() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path=public,private AS $$
DECLARE e private.learning_event_inbox%ROWTYPE; result jsonb;
  old_operation text:=coalesce(current_setting('app.transfer_operation',true),'');
BEGIN
  IF OLD.guard_mode=false OR NEW.guard_mode=true THEN RETURN NEW; END IF;
  FOR e IN SELECT inbox.* FROM private.learning_event_inbox inbox
    LEFT JOIN messages m ON m.id=inbox.source_message_id
    WHERE inbox.room_id=NEW.id AND inbox.processing_state='deferred_guard'
    ORDER BY coalesce(m.created_at,inbox.created_at),m.id,inbox.created_at,inbox.event_id FOR UPDATE OF inbox LOOP
    IF e.event_kind='analysis_complete' THEN
      UPDATE private.learning_event_inbox SET processing_state='applied',applied_at=clock_timestamp() WHERE event_id=e.event_id;
      CONTINUE;
    END IF;
    IF e.event_kind NOT IN ('assessment_pass','assessment_fail') AND NOT EXISTS(
      SELECT 1 FROM checklist_items ci WHERE ci.id=e.item_id AND NOT ci.deleted
        AND ci.area_text=e.event_payload->>'target_area_text'
        AND (ci.learning_fields IS NULL OR to_jsonb(ci.learning_fields_version)=e.event_payload->'target_revision')
    ) THEN
      UPDATE private.learning_event_inbox SET processing_state='rejected',error_code='INVALID_TRANSITION',applied_at=NULL WHERE event_id=e.event_id;
      CONTINUE;
    END IF;
    IF e.event_kind NOT IN ('assessment_pass','assessment_fail') AND EXISTS(
      SELECT 1 FROM checklist_items ci JOIN messages current_message ON current_message.id=e.source_message_id
      JOIN private.learning_event_inbox prior ON prior.item_id=ci.id AND prior.processing_state='applied' AND prior.event_kind<>'analysis_complete'
      JOIN messages prior_message ON prior_message.id=prior.source_message_id
      WHERE ci.id=e.item_id AND ci.learning_fields IS NOT NULL
        AND (prior_message.created_at,prior_message.id)>=(current_message.created_at,current_message.id)
    ) THEN
      UPDATE private.learning_event_inbox SET processing_state='rejected',error_code='STALE_SOURCE_EVIDENCE',applied_at=NULL WHERE event_id=e.event_id;
      CONTINUE;
    END IF;
    IF e.event_kind IN ('assessment_pass','assessment_fail') AND NOT EXISTS(
      SELECT 1 FROM private.transfer_assessment_attempts t JOIN private.transfer_assessments a ON a.id=t.assessment_id
      WHERE t.learning_event_id=e.event_id AND a.id::text=e.event_payload->>'assessment_id' AND a.item_id=e.item_id
        AND a.student_id=e.student_id AND a.room_id=e.room_id AND a.terminal_answer_message_id=e.source_message_id
    ) THEN
      UPDATE private.learning_event_inbox SET processing_state='rejected',error_code='INVALID_SCOPE' WHERE event_id=e.event_id;
      UPDATE private.transfer_assessment_attempts SET processing_state='rejected' WHERE learning_event_id=e.event_id;
      CONTINUE;
    END IF;
    IF e.event_kind IN ('assessment_pass','assessment_fail') AND EXISTS(
      SELECT 1 FROM private.transfer_assessments a WHERE a.id::text=e.event_payload->>'assessment_id'
        AND a.progress_snapshot_hash IS DISTINCT FROM private.transfer_item_hash(e.item_id)
    ) THEN
      UPDATE private.learning_event_inbox SET processing_state='rejected',error_code='INVALID_TRANSITION',applied_at=NULL WHERE event_id=e.event_id;
      UPDATE private.transfer_assessment_attempts SET processing_state='rejected',authoritative_result=authoritative_result||jsonb_build_object(
        'processing_state','rejected','code','INVALID_TRANSITION','feedback_required',false,'answer_outcome',NULL,'transition',NULL,'terminal_failure_feedback',NULL)
      WHERE learning_event_id=e.event_id;
      UPDATE private.transfer_assessments SET lifecycle='cancelled',terminal_result=NULL,closed_at=clock_timestamp(),updated_at=clock_timestamp()
        WHERE id::text=e.event_payload->>'assessment_id';
      UPDATE messages SET assessment_lifecycle='cancelled',assessment_result=NULL,assessment_closed_at=clock_timestamp()
        WHERE id=(SELECT question_message_id FROM private.transfer_assessments WHERE id::text=e.event_payload->>'assessment_id');
      CONTINUE;
    END IF;
    DELETE FROM private.learning_event_inbox WHERE event_id=e.event_id;
    result:=public.apply_learning_event_v1(e.event_payload);
    UPDATE private.transfer_assessment_attempts SET processing_state=CASE WHEN result->>'processing_state'='applied' THEN 'applied' ELSE 'rejected' END,
      authoritative_result=authoritative_result||jsonb_build_object('processing_state',CASE WHEN result->>'processing_state'='applied' THEN 'applied' ELSE 'rejected' END,'code',result->>'error_code')
      WHERE learning_event_id=e.event_id AND processing_state='deferred';
  END LOOP;
  PERFORM set_config('app.transfer_operation',old_operation,true);
  RETURN NEW;
END $$;

COMMIT;
