#!/usr/bin/env node
// Test responsibility: scripts/check-ai-api-talking-to.js must fail on error responses, missing fields and broken reply rules.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { test } = require('node:test');
const { evaluate } = require('../check-ai-api-talking-to.js');

const draft = (overrides = {}) => ({
  ok: true,
  data: {
    raw_character: 'victim', talking_to: 'victim', raw_response: 'A reply.',
    generation_provenance: { prompt_version: 'copilot-89e7fda-supervised-v3-talking-to', model: 'm', talking_to: 'victim' },
    ...overrides,
  },
});
const ok = body => ({ status: 200, body });

function runOn(cases) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'talking-to-'));
  for (const [name, { status, body }] of Object.entries(cases)) {
    fs.writeFileSync(path.join(dir, name + '.status'), String(status));
    fs.writeFileSync(path.join(dir, name + '.json'), typeof body === 'string' ? body : JSON.stringify(body));
  }
  const result = spawnSync(process.execPath, [path.join(__dirname, '..', 'check-ai-api-talking-to.js'), dir], { encoding: 'utf8' });
  fs.rmSync(dir, { recursive: true, force: true });
  return result;
}

const passing = {
  stale_contract: { status: 409, body: { error: { code: 'CLIENT_RELOAD_REQUIRED' } } },
  invalid_char: { status: 400, body: { error: { code: 'INVALID_CHARACTER' } } },
  auto: ok(draft()),
  forced_bully: ok(draft({ raw_character: 'bully', talking_to: 'victim' })),
};

test('every request returning 401 fails and exits nonzero (Codex reproduction)', () => {
  const unauthorized = { status: 401, body: { error: 'UNAUTHORIZED' } };
  const result = runOn({ stale_contract: unauthorized, invalid_char: unauthorized, auto: unauthorized, forced_bully: unauthorized });
  assert.equal(result.status, 1);
  assert.match(result.stdout, /FAIL auto/);
  assert.doesNotMatch(result.stdout, /PASS/);
});

test('all expected responses pass and exit zero', () => {
  const result = runOn(passing);
  assert.equal(result.status, 0, result.stdout);
  assert.equal((result.stdout.match(/^PASS/gm) || []).length, 4);
});

test('a 200 response without a draft fails', () => {
  assert.deepEqual(evaluate('auto', ok({ ok: true })), ['no draft in response']);
  assert.deepEqual(evaluate('auto', { status: 200, body: null }), ['no draft in response']);
});

test('the addressed character must reply unless talking_to is everyone', () => {
  assert.ok(evaluate('auto', ok(draft({ raw_character: 'bully' }))).includes('addressed character did not reply'));
  const everyone = draft({ raw_character: 'bully', talking_to: 'everyone' });
  everyone.data.generation_provenance.talking_to = 'everyone';
  assert.deepEqual(evaluate('auto', ok(everyone)), []);
});

test('missing or wrong draft fields are each reported', () => {
  assert.ok(evaluate('auto', ok(draft({ talking_to: 'Dylan' }))).some(f => f.startsWith('invalid talking_to')));
  assert.ok(evaluate('auto', ok(draft({ raw_response: ' ' }))).includes('empty raw_response'));
  assert.ok(evaluate('auto', ok(draft({ id: 'x' }))).some(f => f.includes('must not persist')));
  const oldPrompt = draft();
  oldPrompt.data.generation_provenance.prompt_version = 'copilot-89e7fda-supervised-v2';
  assert.ok(evaluate('auto', ok(oldPrompt)).some(f => f.startsWith('prompt_version')));
  const lost = draft();
  delete lost.data.generation_provenance.talking_to;
  assert.ok(evaluate('auto', ok(lost)).includes('provenance.talking_to does not match talking_to'));
});

test('tutor-selected bully must reply as bully', () => {
  assert.ok(evaluate('forced_bully', ok(draft())).includes('tutor-selected bully did not reply'));
});

test('error cases must return their expected status', () => {
  assert.deepEqual(evaluate('stale_contract', { status: 200, body: draft() }), ['status 200, expected 409']);
  assert.deepEqual(evaluate('invalid_char', { status: 400, body: null }), []);
});
