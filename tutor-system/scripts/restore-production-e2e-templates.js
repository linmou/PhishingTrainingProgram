#!/usr/bin/env node
// Purpose: restore missing production browser-test rooms (and their active AI configs) from their staging copies, keeping the same IDs; never overwrites an existing production row.
'use strict';

const assert = require('node:assert/strict');
const { templates } = require('./migrate-browser-e2e-templates');

const PRODUCTION = 'zgbufaxooqxeabewktzd';
const STAGING = 'ciubrzggdqesgvfkpolj';
const OWNER = '6c251a12-6787-462e-a5e4-59acd30e6c25';
const roomFields = ['id', 'title', 'description', 'image_url', 'is_active', 'ai_assistant_enabled', 'ai_assistant_model',
  'ai_assistant_prompt', 'pre_populated_dialogue', 'tutor_id', 'op_id', 'transfer_learning_enabled',
  // New rooms default this to true; the fixtures predate it and keep their own value.
  'in_room_assessment_enabled'];
const configFields = ['room_id', 'model_name', 'system_prompt', 'prompt_config', 'temperature', 'max_tokens', 'is_active'];

async function query(token, project, sql) {
  const response = await fetch(`https://api.supabase.com/v1/projects/${project}/database/query`, {
    method: 'POST', headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ query: sql })
  });
  const text = await response.text();
  if (!response.ok) throw new Error(`${project} query failed: HTTP ${response.status} ${text}`);
  return JSON.parse(text);
}

function restoreSql(rooms, configs) {
  const payload = JSON.stringify({ rooms, configs });
  assert(!payload.includes('$fixtures$'), 'Payload contains the SQL quote tag');
  // One transaction: rooms first (configs reference them); rows that already exist are left untouched.
  return `begin;
with src as (select $fixtures$${payload}$fixtures$::jsonb as j)
insert into public.rooms (${roomFields.join(',')})
select ${roomFields.join(',')} from src, jsonb_populate_recordset(null::public.rooms, src.j->'rooms') r
where not exists (select 1 from public.rooms e where e.id = r.id);
with src as (select $fixtures$${payload}$fixtures$::jsonb as j)
insert into public.ai_assistant_configs (${configFields.join(',')})
select ${configFields.join(',')} from src, jsonb_populate_recordset(null::public.ai_assistant_configs, src.j->'configs') c
where not exists (select 1 from public.ai_assistant_configs e where e.room_id = c.room_id and e.is_active);
commit;`;
}

async function main(env = process.env) {
  assert(env.SUPABASE_ACCESS_TOKEN, 'SUPABASE_ACCESS_TOKEN is required');
  const ids = templates.map(({ id }) => `'${id}'`).join(',');
  const rooms = await query(env.SUPABASE_ACCESS_TOKEN, STAGING, `select ${roomFields.join(',')} from public.rooms where id in (${ids})`);
  const configs = await query(env.SUPABASE_ACCESS_TOKEN, STAGING,
    `select ${configFields.join(',')} from public.ai_assistant_configs where room_id in (${ids}) and is_active`);
  assert.equal(rooms.length, templates.length, 'Missing staging fixture room');
  assert.equal(configs.length, templates.length, 'Missing staging fixture AI config');
  for (const template of templates) {
    const room = rooms.find(r => r.id === template.id);
    assert(room.tutor_id === OWNER && room.op_id === OWNER && room.description.includes('[browser-e2e-template]') &&
      room.transfer_learning_enabled === template.transfer && room.pre_populated_dialogue?.length,
    `Staging room ${template.id} is not the expected fixture`);
  }
  const owner = await query(env.SUPABASE_ACCESS_TOKEN, PRODUCTION, `select id from public.users where id='${OWNER}'`);
  assert.equal(owner.length, 1, 'Production fixture tutor is missing');
  const existing = await query(env.SUPABASE_ACCESS_TOKEN, PRODUCTION, `select id, tutor_id, description from public.rooms where id in (${ids})`);
  for (const row of existing) {
    assert(row.tutor_id === OWNER && row.description.includes('[browser-e2e-template]'), `Production room ${row.id} exists but is not a fixture`);
  }
  await query(env.SUPABASE_ACCESS_TOKEN, PRODUCTION, restoreSql(rooms, configs));
  const after = await query(env.SUPABASE_ACCESS_TOKEN, PRODUCTION, `select r.id, r.title,
    (select count(*) from public.ai_assistant_configs c where c.room_id = r.id and c.is_active) as active_configs
    from public.rooms r where r.id in (${ids}) order by r.id`);
  assert.equal(after.length, templates.length, 'Production fixture rooms were not all restored');
  assert(after.every(r => Number(r.active_configs) === 1), 'Each production fixture room needs exactly one active AI config');
  process.stdout.write(`${JSON.stringify({ project_ref: PRODUCTION, restored_from: STAGING,
    previously_present: existing.map(r => r.id), rooms: after })}\n`);
}

module.exports = { restoreSql, main };
if (require.main === module) main().catch(error => { console.error(error.message); process.exitCode = 1; });
