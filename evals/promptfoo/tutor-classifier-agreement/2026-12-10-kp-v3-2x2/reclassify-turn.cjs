#!/usr/bin/env node
// Purpose: re-run one saved learner turn through each frozen arm's classifier with the identical history and prior KP states, to compare classifiers on the same message.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const r = require('../2026-12-07-kp-overlap-cooperation/replay.cjs');
const round2 = require('./round2.cjs');
const { loadProduction } = require('../../learning-progress-analyzer/evaluate.cjs');
const { call } = require('../../v1/runner.js');

const [runDir, sessionRelative, messageId, armList, outFile] = process.argv.slice(2);
if (!runDir || !sessionRelative || !messageId || !armList || !outFile) throw new Error('Usage: reclassify-turn.cjs RUN_DIR SESSION_RELATIVE MESSAGE_ID ARM[,ARM] OUT.json');

(async () => {
  const frozen = JSON.parse(fs.readFileSync(path.join(runDir, 'frozen.json'), 'utf8'));
  const session = JSON.parse(fs.readFileSync(path.join(runDir, sessionRelative), 'utf8'));
  const scenario = frozen.scenarios.find(s => s.title === session.scenario);
  const step = session.learners.find(l => l.message_id === messageId);
  if (!scenario || !step) throw new Error('Unknown scenario or learner message');
  const cut = session.transcript.findIndex(m => m.id === messageId);
  const transcript = session.transcript.slice(0, cut + 1), learner = transcript.at(-1);
  const results = [];
  for (const armId of armList.split(',')) {
    const arm = frozen.arms.find(a => a.id === armId);
    if (!arm) throw new Error('Unknown arm ' + armId);
    const items = structuredClone(step.before);
    const c = await round2.classify(loadProduction(arm.edge_snapshot), r.classifierScope(structuredClone(scenario.source), transcript, learner, items), arm, call,
      { scenario: session.scenario, post: session.post, history: transcript });
    if (c.error) throw new Error(armId + ': ' + c.error);
    const kp = id => items.findIndex(i => i.id === id) + 1;
    results.push({ arm: armId, applied: c.applied.events.map(e => ({ kp: kp(e.item_id), kind: e.kind, quote: e.evidence_quote })),
      votes: c.calls.map(v => ({ explanation: v.parsed?.explanation, events: (v.parsed?.events || []).map(e => ({ kp: kp(e.item_id), kind: e.kind, explanation: e.explanation })) })) });
  }
  const out = { run: runDir, session: sessionRelative, message_id: messageId, learner: learner.content,
    tutor_before: transcript.slice(0, -1).filter(m => m.user_role === 'tutor').at(-1)?.content ?? null,
    before_statuses: step.before.map(i => i.status), results };
  fs.writeFileSync(outFile, JSON.stringify(out, null, 2));
  console.log(JSON.stringify({ learner: out.learner, results: results.map(x => ({ arm: x.arm, applied: x.applied })) }, null, 1));
})().catch(e => { console.error(e.stack); process.exit(1); });
