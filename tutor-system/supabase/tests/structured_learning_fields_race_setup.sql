--#!/usr/bin/env psql
-- Test responsibility: create isolated shared fixtures for two-session structured-field reducer/analysis lock ordering. Disposable databases only.
CREATE TABLE private.structured_fields_race_fixture(room_id uuid,tutor_id uuid,learner_id uuid,item_id uuid,observation_message uuid,behavior_message uuid);
DO $$
DECLARE r uuid:=gen_random_uuid(); t uuid:=gen_random_uuid(); l uuid:=gen_random_uuid(); c uuid; i uuid;
  m1 uuid:=gen_random_uuid(); m2 uuid:=gen_random_uuid(); result jsonb;
BEGIN
  INSERT INTO users(id,display_name,"current_role",status) VALUES(t,'Race tutor','tutor','active'),(l,'Race learner','student','active');
  INSERT INTO rooms(id,tutor_id,title,practice_type) VALUES(r,t,'Disposable structured field concurrency','phishing');
  PERFORM join_room_v1(r,l);
  result:=initialize_transfer_checklist_v1(r,l,'[{"area_text":"Concurrency point","item_type":"detection_area","priority":"important","learning_fields":{"observation":"Recognize the public address.","behavior":"Invite friends privately."}}]',t);
  c:=(result->>'checklist_id')::uuid;
  SELECT id INTO STRICT i FROM checklist_items WHERE checklist_id=c;
  INSERT INTO messages(id,room_id,user_id,user_role,content,created_at) VALUES
    (m1,r,l,'student','the public address','2026-12-03 12:00:01+00'),(m2,r,l,'student','invite friends privately','2026-12-03 12:00:02+00');
  INSERT INTO private.structured_fields_race_fixture VALUES(r,t,l,i,m1,m2);
END $$;
