#!/usr/bin/env node
// Purpose: verify production voice messages and settings against the owner-selected frozen i2 artifact.
'use strict';
process.env.VOICE_ITERATION = 'i2';
const assert = require('node:assert/strict');
const { fs, path, sha } = require('./common.cjs');
const production = require('./production.cjs');
const freeze = JSON.parse(fs.readFileSync(path.join(__dirname, 'raw/i2/freeze.json'), 'utf8'));
const results = [];
for (const role of ['peer', 'adult', 'guard']) {
  const input = { draft: 'A draft with "quotes".\nSecond line.', guardMode: role === 'guard',
    instruction: null, voice: role === 'adult' ? 'adult' : 'peer', recentTutorReplies: ['First.', 'Second.'] };
  const messages = production.voice.buildTutorVoiceMessages(input);
  const expected = freeze.prompts[role].text;
  assert.equal(messages[0].content, expected, role + ' frozen system prompt');
  assert.equal(sha(messages[0].content), sha(expected));
  assert.deepEqual(JSON.parse(messages[1].content), { draft: input.draft, guard_mode: input.guardMode,
    instruction: input.instruction, recent_tutor_replies: input.recentTutorReplies });
  results.push({ role, sha256: sha(messages[0].content), freeze_sha256: sha(expected), byte_identical: true });
}
assert.equal(JSON.stringify(production.VOICE_SETTINGS), JSON.stringify(freeze.voice_settings));
console.log(JSON.stringify({ timestamp: new Date().toISOString(), freeze_sha256: sha(fs.readFileSync(path.join(__dirname, 'raw/i2/freeze.json'))),
  settings: production.VOICE_SETTINGS, prompts: results, passed: true }, null, 2));
