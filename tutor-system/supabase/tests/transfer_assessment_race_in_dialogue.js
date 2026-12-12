#!/usr/bin/env node
// Test responsibility: run a real two-connection delivery race, observing lock contention before committing A.
'use strict';
const assert = require('node:assert/strict');
const { spawn, execFileSync } = require('node:child_process');
const path = require('node:path');

async function run() {
  assert(process.env.MIGRATION_TEST_DB === process.env.PGDATABASE && process.env.PGDATABASE,
    'Run through scripts/database/disposable-database.js');
  const psql = process.env.PG_VALIDATION_PSQL || 'psql';
  const args = ['-X', '-v', 'ON_ERROR_STOP=1', '-At'];
  const sql = statement => execFileSync(psql, [...args, '-c', statement], { encoding: 'utf8' }).trim();
  execFileSync(psql, [...args, '-f', path.join(__dirname, 'transfer_assessment_race_in_dialogue_setup.sql')], { stdio: 'inherit' });
  const a = spawn(psql, args, { stdio: ['pipe', 'pipe', 'pipe'] });
  const b = spawn(psql, args, { stdio: ['pipe', 'pipe', 'pipe'] });
  const outputs = { a: '', b: '' };
  const completion = (child, key) => new Promise(resolve => {
    child.stdout.on('data', data => { outputs[key] += data; });
    child.stderr.on('data', data => { outputs[key] += data; });
    child.on('error', error => resolve({ error }));
    child.on('close', code => resolve({ code }));
  });
  const doneA = completion(a, 'a');
  const doneB = completion(b, 'b');
  async function until(predicate, label) {
    const deadline = Date.now() + 10000;
    while (!predicate()) {
      assert(Date.now() < deadline, label + JSON.stringify(outputs));
      await new Promise(resolve => setTimeout(resolve, 25));
    }
  }
  try {
    a.stdin.write("SET application_name='oq23_delivery_race_a'; BEGIN; SELECT public.oq23_race_send(1);\n\\echo A_READY\n");
    await until(() => outputs.a.includes('A_READY'), 'A did not deliver: ');
    b.stdin.end("SET application_name='oq23_delivery_race_b'; BEGIN; SELECT public.oq23_race_send(2); COMMIT;\n");
    await until(() => sql("SELECT count(*) FROM pg_stat_activity WHERE datname=current_database() AND application_name='oq23_delivery_race_b' AND wait_event_type='Lock'") === '1',
      'B did not wait on the room lock: ');
    console.log('PASS: competing send observed waiting on PostgreSQL lock');
    a.stdin.end('COMMIT;\n');
    assert.deepEqual(await doneA, { code: 0 }, outputs.a);
    assert.deepEqual(await doneB, { code: 0 }, outputs.b);
    console.log(JSON.stringify(outputs));
    console.log(sql("SELECT jsonb_build_object('fixtures',(SELECT jsonb_agg(to_jsonb(f)) FROM public.oq23_race_fixture f),'assessments',(SELECT jsonb_agg(to_jsonb(a)) FROM private.transfer_assessments a WHERE room_id=(SELECT room_id FROM public.oq23_race_fixture WHERE ordinal=1)))"));
    execFileSync(psql, [...args, '-f', path.join(__dirname, 'transfer_assessment_race_in_dialogue_assert.sql')], { stdio: 'inherit' });
  } finally {
    a.kill(); b.kill();
    await Promise.all([doneA, doneB]);
  }
}
run().catch(error => { console.error(error); process.exitCode = 1; });
