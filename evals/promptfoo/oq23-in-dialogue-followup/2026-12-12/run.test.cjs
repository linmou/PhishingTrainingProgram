#!/usr/bin/env node
// run.cjs: verify fixture loading, production request/context wiring, target ordering and durable resume without network.
'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const r = require('./run.cjs');
const root = path.resolve(__dirname, '../../../..');
const { activeTutorAgentPrompt, IN_DIALOGUE_ASSESSMENT_RULES, ASSESSMENT_RULES } = require(path.join(root, 'tutor-system/src/services/prompts/activeTutorAgentPrompt.ts'));
global.fetch = async () => { throw new Error('Network disabled in tests'); };

test('case loader requires the exact model, four distinct cases, timing and private judge data', () => {
  const suite = r.loadCases();
  assert.equal(suite.model, 'qwen3.8-flash');
  assert.equal(suite.cases.length * suite.runs_per_case, 12);
  assert.deepEqual(suite.cases[0].attempts, suite.cases[3].attempts);
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'oq23-case-test-'));
  // Test fixtures remain in the OS temporary directory for inspection.
  function invalid(change, pattern) {
    const copy = structuredClone(suite); change(copy);
    const file = path.join(directory, 'invalid.json');
    fs.writeFileSync(file, JSON.stringify(copy));
    assert.throws(() => r.loadCases(file), pattern);
  }
  invalid(s => delete s.model, /exact qwen3.8-flash/);
  invalid(s => { s.model = 'other-model'; }, /exact qwen3.8-flash/);
  invalid(s => { s.cases[1].case_id = s.cases[0].case_id; }, /duplicate/);
  invalid(s => { s.cases[0].case_id = '../escape'; }, /Invalid/);
  invalid(s => { s.cases[0].assessment_timing = 'off'; }, /ASSESSMENT_CONDITION_UNAVAILABLE/);
  invalid(s => delete s.cases[0].judge_private, /Missing judge/);
});

test('all requests execute production context and policy builders with app settings and private-key separation', async () => {
  const suite = r.loadCases();
  for (const item of suite.cases) {
    const { request, fixture, context_messages: context } = await r.buildRequest(suite, item);
    assert.equal(request.model, 'qwen3.8-flash');
    assert.equal(request.temperature, 0.3);
    assert.equal(request.max_tokens, 600);
    assert.equal(request.enable_thinking, false);
    assert.deepEqual(request.response_format, { type: 'json_object' });
    const system = request.messages[0].content;
    assert.ok(system.includes(activeTutorAgentPrompt(item.assessment_timing)));
    assert.ok(system.includes(item.assessment_timing === 'exit' ? ASSESSMENT_RULES : IN_DIALOGUE_ASSESSMENT_RULES));
    if (item.assessment_timing === 'exit') assert.ok(!system.includes(IN_DIALOGUE_ASSESSMENT_RULES));
    for (const target of fixture.items) assert.ok(system.includes(target.area_text));
    assert.ok(context.some(m => m.content.includes('Tutor assessment [question question-1;')));
    for (const option of suite.shared_context.assessment.options) assert.ok(request.messages[1].content.includes(option.text));
    const changed = structuredClone(item);
    changed.judge_private = { correct_option_ids: ['D'], explanation: 'PRIVATE_KEY_CANARY_663' };
    changed.expected_behavior = { rule: 'PRIVATE_EXPECTATION_CANARY_663' };
    assert.deepEqual((await r.buildRequest(suite, changed)).request, request);
    assert.ok(!JSON.stringify(request).includes('correct_option_ids'));
    if (item.attempts.length) {
      assert.equal(context.filter(m => m.assessment).length, item.attempts.length);
      const last = context.filter(m => m.assessment).at(-1).assessment;
      assert.equal(last.targetItemId, 'kp-2');
      assert.equal(last.outcome, item.attempts.at(-1).outcome);
    }
  }
});

test('exit pair changes only timing; production context filters an open question only for exit', async () => {
  const suite = r.loadCases();
  const first = await r.buildRequest(suite, suite.cases[0]);
  const exit = await r.buildRequest(suite, suite.cases[3]);
  first.fixture.room.assessment_timing = 'exit';
  assert.deepEqual(first.fixture, exit.fixture);
  assert.deepEqual(first.context_messages, exit.context_messages);
  const openExit = { ...suite.cases[2], assessment_timing: 'exit' };
  const filtered = await r.buildRequest(suite, openExit);
  assert.ok(!filtered.context_messages.some(m => m.content.includes('Tutor assessment [')));
});

test('production consolidation gate orders failed B before open A only for in-dialogue', async () => {
  const suite = r.loadCases();
  const response = JSON.stringify({ reason: 'Fixture response to exercise the production gate.', decision: { guard_mode: false, instruction: 'consolidation' }, response: 'Fixture output.' });
  for (const index of [0, 3]) {
    const result = await r.generate(suite, suite.cases[index], async () => ({ content: response }));
    assert.equal(result.result.success, true);
    assert.deepEqual(result.result.gate.gate_events[0].open_kps, index === 0 ? [2, 1] : [1, 2]);
  }
});

test('resume skips completed saved runs but rejects changed inputs; CLI bounds workers', () => {
  assert.equal(r.resumeSkip(null, 'a'), false);
  assert.equal(r.resumeSkip({ completed: false, fingerprint: 'a' }, 'a'), false);
  assert.equal(r.resumeSkip({ completed: true, fingerprint: 'a' }, 'a'), true);
  assert.throws(() => r.resumeSkip({ completed: true, fingerprint: 'a' }, 'b'), /drift/);
  assert.deepEqual(r.parseArgs(['--num-workers', '3', '--env-file', 'selected.env'], {}),
    { numWorkers: 3, envFile: path.resolve('selected.env') });
  for (const args of [[], ['--num-workers', '0'], ['--num-workers', '13'], ['--num-workers', '1.5'], ['--model', 'other']]) assert.throws(() => r.parseArgs(args, {}));
});

// run.cjs: explicit configuration selection, CLI precedence and sanitized failures before any provider call.
test('requires an environment file and validates it without exposing credentials', async () => {
  assert.throws(() => r.parseArgs(['--num-workers', '3'], {}), /Provide --env-file <path> or OQ23_ENV_FILE/);
  assert.throws(() => r.parseArgs(['--num-workers', '3'], { OQ23_ENV_FILE: '  ' }), /Provide --env-file/);
  assert.deepEqual(r.parseArgs(['--num-workers', '3'], { OQ23_ENV_FILE: 'env-selected.env' }),
    { numWorkers: 3, envFile: path.resolve('env-selected.env') });
  assert.deepEqual(r.parseArgs(['--env-file', 'cli-selected.env', '--num-workers', '3'], { OQ23_ENV_FILE: 'ignored.env' }),
    { numWorkers: 3, envFile: path.resolve('cli-selected.env') });
  for (const args of [
    ['--num-workers', '3', '--env-file'], ['--num-workers', '3', '--env-file', '--num-workers'],
    ['--num-workers', '3', '--env-file', 'a', '--env-file', 'b'],
    ['--num-workers', '3', '--num-workers', '4'], ['--num-workers', '3', '--unknown', 'value']
  ]) assert.throws(() => r.parseArgs(args, {}));
  await assert.rejects(r.run({ numWorkers: 1, transport: () => assert.fail('provider called') }), /Provide --env-file/);
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'oq23-env-test-'));
  const envFile = path.join(directory, 'fixture.env');
  assert.throws(() => r.credentials(envFile), { message: 'Cannot read the selected environment file' });
  for (const content of ['', 'OAI_API_KEY=SECRET_CANARY', 'OAI_BASE_URL=https://endpoint.invalid']) {
    fs.writeFileSync(envFile, content);
    assert.throws(() => r.credentials(envFile), { message: 'Missing OAI_API_KEY or OAI_BASE_URL' });
    await assert.rejects(r.run({ numWorkers: 1, envFile }), { message: 'Missing OAI_API_KEY or OAI_BASE_URL' });
  }
  fs.writeFileSync(envFile, 'OAI_API_KEY=SECRET_CANARY\nOAI_BASE_URL=https://endpoint.invalid///\n');
  assert.deepEqual(r.credentials(envFile), { key: 'SECRET_CANARY', base: 'https://endpoint.invalid' });
});

test('runner preserves requests, raw responses and production decisions; second run makes zero calls', async () => {
  const resultsDir = fs.mkdtempSync(path.join(os.tmpdir(), 'oq23-run-test-'));
  let calls = 0, active = 0, peak = 0;
  const options = { numWorkers: 3, envFile: path.join(resultsDir, 'mock.env'), resultsDir, log() {}, transport: async request => {
    calls++; active++; peak = Math.max(peak, active);
    await new Promise(resolve => setImmediate(resolve)); active--;
    return { http_ok: true, http_status: 200, raw_response: JSON.stringify({ model: request.model,
      choices: [{ finish_reason: 'stop', message: { content: JSON.stringify({ reason: 'Fixture evidence.', decision: { guard_mode: false, instruction: 'scaffolding' }, response: 'Fixture response.' }) } }], usage: { total_tokens: 1 } }) };
  } };
  const first = await r.run(options);
  assert.equal(first.errors, 0); assert.equal(calls, 12); assert.ok(peak <= 3);
  const receipt = JSON.parse(fs.readFileSync(path.join(resultsDir, 'runs', 'failed_b_before_open_a_1.json'), 'utf8'));
  assert.equal(receipt.calls[0].http_status, 200);
  assert.deepEqual(receipt.configuration_source, { env_file: options.envFile, transport: 'injected' });
  assert.equal(receipt.parsed.decision.instruction, 'scaffolding');
  assert.equal(receipt.response_text, 'Fixture response.');
  assert.deepEqual(receipt.request, receipt.calls[0].request);
  assert.match(receipt.prompt_sha256, /^[a-f0-9]{64}$/);
  const second = await r.run({ ...options, transport: async () => assert.fail('resume called provider') });
  assert.equal(second.skipped, 12); assert.equal(calls, 12);
  await assert.rejects(r.run({ ...options, envFile: path.join(resultsDir, 'different.env') }), /Resume input\/source drift/);
});
