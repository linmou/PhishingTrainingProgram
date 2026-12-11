#!/usr/bin/env node
// Purpose: replay a manual-tester export's learner turns (frozen tutor turns) through the classifier of PROMPT_VARIANT, REPEATS times, and save per-turn votes/statuses.
'use strict';
const fs = require('node:fs');
const tester = require('/Users/admin/.gemini/antigravity-cli/brain/5baddef5-4c49-466f-b2c2-91e1197aed58/scratch/local-best-tester.cjs');

const [exportFile, outFile, repeatsArg] = process.argv.slice(2);
const repeats = Number(repeatsArg);
if (!exportFile || !outFile || !Number.isInteger(repeats) || repeats < 1) throw new Error('usage: replay-manual.cjs <export.json> <out.json> <repeats>');

async function replayOnce(saved, rep) {
  const runtime = tester.getRuntime();
  const { id } = tester.createSession(saved.scenario.slug);
  const state = tester.sessions.get(id);
  const turns = [];
  for (const savedTurn of saved.turns) {
    const learner = { ...savedTurn.learner, room_id: state.source.room.id };
    state.transcript.push(learner);
    const c = await tester.round2.classify(runtime.edge, tester.r.classifierScope(state.source, state.transcript, learner, state.items),
      runtime.armBundle, tester.providerCall, { scenario: state.scenario.title, post: state.post, history: state.transcript });
    if (c.error) throw new Error(`rep ${rep} ${learner.id}: ${c.error}`);
    for (const event of c.applied.events) {
      const item = state.items.find(i => i.id === event.item_id);
      const t = tester.round2.reduceEvent(runtime.edge, item, event);
      if (t.disposition === 'apply') Object.assign(item, t.next);
    }
    const kpOf = itemId => state.items.findIndex(i => i.id === itemId) + 1;
    turns.push({ id: learner.id, text: learner.content,
      applied: c.applied.events.map(e => ({ kp: kpOf(e.item_id), kind: e.kind, quote: e.evidence_quote })),
      votes: c.calls.map(v => (v.parsed?.events || []).map(e => ({ kp: kpOf(e.item_id), kind: e.kind, explanation: e.explanation }))),
      statuses: state.items.map(i => i.status) });
    state.transcript.push({ ...savedTurn.tutor, room_id: state.source.room.id });
    console.log(`[rep ${rep}] ${learner.id} ${JSON.stringify(turns.at(-1).statuses)}`);
  }
  return turns;
}

(async () => {
  await tester.initRuntime();
  const saved = JSON.parse(fs.readFileSync(exportFile, 'utf8'));
  const settled = await Promise.allSettled(Array.from({ length: repeats }, (_, i) => replayOnce(saved, i + 1)));
  const reps = settled.map(s => s.status === 'fulfilled' ? s.value : { failed: s.reason.message });
  fs.writeFileSync(outFile, JSON.stringify({ export: exportFile, prompt_variant: process.env.PROMPT_VARIANT, repeats, reps }, null, 2));
  console.log('saved', outFile);
})().catch(e => { console.error(e.stack); process.exit(1); });
