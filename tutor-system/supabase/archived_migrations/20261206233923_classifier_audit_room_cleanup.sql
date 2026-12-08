-- #!/usr/bin/env psql
-- Purpose: remove private provider audits when either practice type's room is deleted.
BEGIN;
SET LOCAL lock_timeout = '5s';

CREATE OR REPLACE FUNCTION private.cleanup_cyberbullying_room()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public', 'private'
AS $function$
BEGIN
 DELETE FROM private.transfer_provider_attempts WHERE room_id=OLD.id;
 IF OLD.practice_type='cyberbullying' THEN
   PERFORM set_config('app.transfer_operation','on',true);
   PERFORM set_config('app.cyberbullying_room_deletion',OLD.id::text,true);
   DELETE FROM public.checklist_updates u USING public.session_checklists c
   WHERE u.checklist_id=c.id AND c.room_id=OLD.id;
   DELETE FROM public.coverage_evidence e USING public.checklist_items i,public.session_checklists c
   WHERE e.item_id=i.id AND i.checklist_id=c.id AND c.room_id=OLD.id;
 END IF;
 RETURN OLD;
END;
$function$;

COMMIT;
