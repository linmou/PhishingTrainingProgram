#!/usr/bin/env node
// Test seed-behavior-demo-templates.js privacy initialization, insertion and drift rejection without hosted writes.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { createRequire } = require('node:module');
const test = require('node:test');

const scriptPath = path.join(__dirname, 'seed-behavior-demo-templates.js');
const scriptRequire = createRequire(scriptPath);
const source = fs.readFileSync(scriptPath, 'utf8');

async function runSeeder(existing, caseId = 'webpage_location_sharing_safety') {
  const updates = [];
  const inserts = [];
  const errors = [];
  const fakeProcess = {
    argv: ['node', scriptPath, `--case-id=${caseId}`],
    env: {
      REACT_APP_SUPABASE_STAGING_URL: 'https://ciubrzggdqesgvfkpolj.supabase.co',
      REACT_APP_SUPABASE_STAGING_ANON_KEY: 'fixture-key',
      OAI_MODEL: 'fixture-model'
    },
    exitCode: 0,
    exit(code) { this.exitCode = code; }
  };
  const query = {
    select() { return query; },
    eq() { return query; },
    async maybeSingle() { return { data: existing, error: null }; },
    update(value) {
      updates.push(value);
      return { async eq() { return { error: null }; } };
    },
    async insert(rows) { inserts.push(...rows); return { error: null }; }
  };
  function requireModule(name) {
    if (name === '@supabase/supabase-js') {
      return { createClient: () => ({ from: () => query }) };
    }
    return scriptRequire(name);
  }
  requireModule.extensions = require.extensions;
  await vm.runInNewContext(source, {
    require: requireModule, __dirname, process: fakeProcess,
    console: { log() {}, error(error) { errors.push(error.message); } }
  }, { filename: scriptPath });
  return { updates, inserts, errors, exitCode: fakeProcess.exitCode };
}

test('initializes an existing privacy configuration without writing content or author fields', async () => {
  const result = await runSeeder({ id: 'existing', ai_config_template: null });
  assert.equal(result.exitCode, 0);
  assert.equal(result.updates.length, 1);
  assert.deepEqual(Object.keys(result.updates[0]).sort(), ['ai_config_template', 'updated_at']);
  const config = result.updates[0].ai_config_template.prompt_config;
  assert.equal(config.detection_areas.length + config.verification_steps.length, 4);
  assert.equal(result.inserts.length, 0);
});

test('rejects a configured privacy row with changed model settings before updating it', async () => {
  const initialized = await runSeeder({ id: 'existing', ai_config_template: null });
  const config = { ...initialized.updates[0].ai_config_template, temperature: 0.17 };
  const result = await runSeeder({ id: 'existing', ai_config_template: config });
  assert.equal(result.exitCode, 1);
  assert.equal(result.updates.length, 0);
  assert.equal(result.inserts.length, 0);
  assert.match(result.errors[0], /use the reviewed scoped template data update/);
});

test('accepts an already matching privacy configuration', async () => {
  const initialized = await runSeeder({ id: 'existing', ai_config_template: null });
  const result = await runSeeder({
    id: 'existing', ai_config_template: initialized.updates[0].ai_config_template
  });
  assert.equal(result.exitCode, 0);
  assert.equal(result.updates.length, 1);
  assert.equal(result.inserts.length, 0);
});

test('inserts a missing privacy row with its maintained post, dialogue and OP data', async () => {
  const result = await runSeeder(null);
  assert.equal(result.exitCode, 0);
  assert.equal(result.updates.length, 0);
  assert.equal(result.inserts.length, 1);
  const row = result.inserts[0];
  assert.equal(row.template_name, 'Location Sharing Safety');
  assert.equal(row.description_template, "321 Jefferson Ave come hang out guys, I'm bored.");
  assert.equal(row.pre_populated_dialogue.length, 2);
  assert.equal(row.op_config_template.custom_op_name, 'Jasmina Weatherly');
});

// Covers seed-behavior-demo-templates.js: verify approved inventory bytes reach all three inserted row payloads.
for (const [caseId, scenarioName] of [
  ['webpage_location_sharing_safety', 'Location Sharing Risks'],
  ['webpage_movie_meetup_social_engineering', 'Movie Meetup Social Engineering'],
  ['webpage_account_security_alert_classic', 'Account Security Alert']
]) {
  test(`inserts the approved KP v3 content for ${scenarioName}`, async () => {
    const source = JSON.parse(fs.readFileSync(path.resolve(__dirname,
      '../../evals/promptfoo/tutor-classifier-agreement/2026-12-10-kp-v3-2x2/kp-v3-2026-12-10.json'), 'utf8'));
    const expected = source.scenarios.find(entry => entry.name === scenarioName).points.map(point => point.text);
    const result = await runSeeder(null, caseId);
    assert.equal(result.exitCode, 0);
    assert.equal(result.inserts.length, 1);
    const config = result.inserts[0].ai_config_template;
    assert.deepEqual(config.prompt_config.detection_areas, expected);
    assert.deepEqual(config.prompt_config.verification_steps, []);
    for (const point of expected) assert.ok(config.system_prompt.includes(point));
  });
}

// Covers the prepared hosted template update: its complete data payload must match the same approved inventory.
test('prepared template SQL carries exactly the three approved inventories', () => {
  const sql = fs.readFileSync(path.join(__dirname, 'database/2026-12-11-generous-credit-templates.sql'), 'utf8');
  const entries = JSON.parse(sql.split('$catalog$')[1]);
  const source = JSON.parse(fs.readFileSync(path.resolve(__dirname,
    '../../evals/promptfoo/tutor-classifier-agreement/2026-12-10-kp-v3-2x2/kp-v3-2026-12-10.json'), 'utf8'));
  assert.deepEqual(entries.map(entry => entry.name), [
    'Location Sharing Safety', 'Movie Meetup Social Engineering', 'Account Security Alert Scam'
  ]);
  for (const entry of entries) {
    assert.deepEqual(entry.points, source.scenarios.find(scenario => scenario.name === entry.scenario).points.map(point => point.text));
  }
});
