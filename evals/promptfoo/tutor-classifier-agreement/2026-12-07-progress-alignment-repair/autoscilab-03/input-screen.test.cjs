#!/usr/bin/env node
// Tests input-screen.cjs: label-only transformation preserves every target body and actual handler requests retain full inventory/history.
'use strict';
const test = require('node:test'), assert = require('node:assert/strict');
const { render } = require('./input-screen.cjs');
const source = require('../raw/model-01/frozen.json');
const model = require('../model-replay.cjs');
const screen = require('../screen-replay.cjs');
const { sha } = require('../../2026-12-07-kp-overlap-cooperation/replay.cjs');
test('all target bodies survive reversible line-label substitution, including observation-only points', () => {
  for (const c of source.cases) for (const kp of c.kps) assert.equal(render(kp).replace(/^Required learner demonstration — observation:/gm, 'Observation task:').replace(/^Required learner demonstration — behavior:/gm, 'Behavior task:'), kp);
  assert.equal(render('Example Observation task: quoted'), 'Example Observation task: quoted');
});
test('actual handler preserves every item and history with relabeled area text', async () => {
  const c = structuredClone(source.cases.find(c => c.id === 'movie-publish-afterwards')); c.kps = c.kps.map(render);
  const rules = require('../autoscilab-01/interventions.json');
  const candidate = screen.patchSnapshot(source.arms.candidate, { old: rules.anchor, new: rules.attribution + rules.anchor });
  const f = { fingerprint: 'test', arms: { candidate }, arm_settings: { candidate: source.arm_settings.candidate }, prompt_bundle_sha256: sha(candidate) };
  let calls = 0;
  const r = await model.execute(f, c, 'candidate', 1, async messages => {
    calls++; const input = JSON.parse(messages[1].content);
    assert.deepEqual(input.items.map(i => i.area_text), c.kps);
    assert.deepEqual(input.dialogue_history.map(m => m.content), c.history.map(m => m.content));
    const text = JSON.stringify({ explanation: 'fixture', events: [] }); return { text, payload: { choices: [{ message: { content: text }, finish_reason: 'stop' }] } };
  });
  assert.equal(calls, 3); assert.equal(r.classification.error, null); assert.equal(r.request_fidelity, true);
});
