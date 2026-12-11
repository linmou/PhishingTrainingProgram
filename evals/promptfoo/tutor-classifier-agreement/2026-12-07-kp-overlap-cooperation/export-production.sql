-- Purpose: read-only export of November 2026 phishing rooms (config, messages, tutor decisions, learning targets,
-- classifier transitions with evidence) as one JSON document for offline tutor/classifier replay.
-- Output contains learner messages: write it only under raw/ (git-ignored).
with scope as (
  select distinct r.id
  from rooms r
  join ai_suggestion_feedback f on f.room_id = r.id
  where r.practice_type = 'phishing'
    and f.created_at >= '2026-11-01' and f.created_at < '2026-12-01'
)
select jsonb_pretty(jsonb_build_object(
  'exported_at', now(),
  'window', jsonb_build_object('from', '2026-11-01', 'to', '2026-12-01', 'practice_type', 'phishing'),
  'rooms', (
    select jsonb_agg(jsonb_build_object(
      'room', to_jsonb(r) - 'password',
      'ai_config', (select to_jsonb(c) from ai_assistant_configs c where c.room_id = r.id and c.is_active limit 1),
      'messages', (select coalesce(jsonb_agg(to_jsonb(m) order by m.created_at), '[]') from messages m where m.room_id = r.id),
      'tutor_decisions', (select coalesce(jsonb_agg(to_jsonb(f) order by f.created_at), '[]') from ai_suggestion_feedback f where f.room_id = r.id),
      'checklists', (
        select coalesce(jsonb_agg(to_jsonb(sc) || jsonb_build_object(
          'items', (select coalesce(jsonb_agg(to_jsonb(ci) order by ci.created_at, ci.area_text), '[]') from checklist_items ci where ci.checklist_id = sc.id),
          'updates', (select coalesce(jsonb_agg(to_jsonb(cu) || jsonb_build_object('evidence', to_jsonb(ce)) order by cu.created_at), '[]')
                      from checklist_updates cu left join coverage_evidence ce on ce.id = cu.evidence_id where cu.checklist_id = sc.id)
        ) order by sc.created_at), '[]')
        from session_checklists sc where sc.room_id = r.id
      )
    ) order by r.created_at)
    from rooms r join scope s on s.id = r.id
  )
));
