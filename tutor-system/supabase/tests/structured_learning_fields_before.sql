--#!/usr/bin/env psql
-- Test responsibility: preserve every historical checklist definition, progress result and evidence across the structured-fields migration.
CREATE TEMP TABLE structured_fields_historical_snapshot AS
SELECT 'checklist_items' AS relation_name,md5(coalesce(jsonb_agg(to_jsonb(t) ORDER BY t.id)::text,'')) AS digest FROM public.checklist_items t
UNION ALL SELECT 'session_checklists',md5(coalesce(jsonb_agg(to_jsonb(t) ORDER BY t.id)::text,'')) FROM public.session_checklists t
UNION ALL SELECT 'coverage_evidence',md5(coalesce(jsonb_agg(to_jsonb(t) ORDER BY t.id)::text,'')) FROM public.coverage_evidence t
UNION ALL SELECT 'checklist_updates',md5(coalesce(jsonb_agg(to_jsonb(t) ORDER BY t.id)::text,'')) FROM public.checklist_updates t
UNION ALL SELECT 'learning_event_inbox',md5(coalesce(jsonb_agg(to_jsonb(t) ORDER BY t.event_id)::text,'')) FROM private.learning_event_inbox t;
