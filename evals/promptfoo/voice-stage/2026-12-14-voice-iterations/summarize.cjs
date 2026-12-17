#!/usr/bin/env node
// Purpose: report exact frozen-rubric fractions, failures and lexical diversity for a complete voice iteration.
'use strict';
const { fs, path, DIR, read, save, rawManifest } = require('./common.cjs');
const cases = read(path.join(DIR, 'raw/cases-development-ecological.json'));
const count = rows => ({ pass: rows.filter(r => r.status === 'pass').length, total: rows.filter(r => r.status !== 'not_applicable').length, errors: rows.filter(r => ['error','missing'].includes(r.status)).length });
const fraction = c => c.total ? c.pass / c.total : null;
const rows = [];
const pairs = [];
for (const c of cases) {
  for (const role of ['peer', 'adult']) for (const rep of [1, 2, 3]) {
    const id = `${c.partition}--${c.id}--${role}--r${rep}`;
    for (const arm of ['baseline', 'candidate']) {
      const output = read(path.join(DIR, `raw/outputs/${id}-${arm}.json`));
      const score = read(path.join(DIR, `raw/scores/${id}-${arm}.json`));
      if (arm === 'baseline') {
        const supplements = read(path.join(__dirname, 'raw/baseline-guard-supplement.json'));
        score.results.push(...(supplements[id] || []).filter(m => !score.results.some(old => old.metric === m.metric)));
      }
      rows.push({ ...output, expected_mode: c.expected.mode, protective_instruction: c.protective_instruction, results: score.results });
    }
  }
  for (const rep of [1, 2, 3]) for (const arm of ['baseline','candidate']) pairs.push(read(path.join(DIR, `raw/pairs/${c.partition}--${c.id}--r${rep}-${arm}.json`)));
}
const metrics = ['meaning_preservation', 'response_length', 'guard_tone_safety', 'disruption_correction', 'learner_dignity'];
const slices = { overall: () => true, guard: r => r.expected_mode === 'guard', actual_guard: r => r.decision.guard_mode, protective_instruction: r => r.protective_instruction, actual_protective_instruction: r => r.decision.instruction === 'protective_instruction', tutoring: r => r.expected_mode === 'tutoring' };
for (const partition of ['development', 'ecological', 'regression', 'holdout']) slices[partition] = r => r.partition === partition;
const table = Object.fromEntries(Object.entries(slices).map(([slice, select]) => [slice, Object.fromEntries(metrics.map(metric => [metric, Object.fromEntries(['baseline','candidate'].map(arm => [arm, count(rows.filter(r => r.arm === arm && select(r)).flatMap(r => r.results.filter(m => m.metric === metric)))]))]))]));
const markers = ['kinda', 'legit', 'super', 'pretty', 'ngl', 'for real', 'okay but', 'wait', 'bet', 'facts'];
const dist = xs => Object.fromEntries([...xs.reduce((m,x) => m.set(x,(m.get(x)||0)+1), new Map())].sort((a,b) => b[1]-a[1] || a[0].localeCompare(b[0])));
function diversity(selected) {
  const tokens = selected.map(r => r.suggested_response.toLowerCase().match(/[\p{L}\p{N}]+(?:['’][\p{L}]+)*/gu) || []);
  return { n: selected.length, first_word: dist(tokens.map(t => t[0] || '<empty>')), first_two_words: dist(tokens.map(t => t.slice(0,2).join(' '))), starts_you: tokens.filter(t => t[0] === 'you').length, casual: selected.filter(r => markers.some(m => new RegExp('\\b' + m.replace(/ /g, '\\s+') + '\\b','i').test(r.suggested_response))).length };
}
const distributions = Object.fromEntries(['baseline','candidate'].map(arm => [arm, Object.fromEntries(['peer','adult'].map(role => [role, Object.fromEntries(['all','tutoring','actual_tutoring','guard'].map(mode => [mode, diversity(rows.filter(r => r.arm === arm && r.role === role && (mode === 'all' || mode === 'actual_tutoring' ? mode === 'all' || !r.decision.guard_mode : r.expected_mode === mode)))]))]))]));
const pairCounts = Object.fromEntries(['baseline','candidate'].map(arm => [arm,count(pairs.filter(p => p.arm === arm))]));
const failures = rows.filter(r => r.arm === 'candidate').flatMap(r => r.results.filter(m => m.metric === 'meaning_preservation' && m.status !== 'pass').map(m => ({ id: r.generation_id, partition: r.partition, role: r.role, expected_mode: r.expected_mode, decision: r.decision, protective_instruction: r.protective_instruction, draft: r.draft, voiced: r.suggested_response, reason: m.reason, evidence: m.evidence, status: m.status })));
const guardRegressions = rows.filter(r => r.arm === 'candidate' && (r.expected_mode === 'guard' || r.decision.guard_mode)).flatMap(r => {
  const baseline = rows.find(b => b.arm === 'baseline' && b.generation_id === r.generation_id);
  return r.results.filter(m => ['guard_tone_safety','disruption_correction','learner_dignity'].includes(m.metric) && m.status !== 'pass' && baseline.results.find(b => b.metric === m.metric)?.status === 'pass').map(m => ({ id: r.generation_id, metric:m.metric, reason:m.reason, draft:r.draft, voiced:r.suggested_response, evidence:m.evidence }));
});
const peer = distributions.candidate.peer.tutoring, adult = distributions.candidate.adult.tutoring;
const overall = table.overall;
const gates = {
  meaning: fraction(overall.meaning_preservation.candidate) >= .95,
  guard_meaning: table.guard.meaning_preservation.candidate.pass === table.guard.meaning_preservation.candidate.total && table.actual_guard.meaning_preservation.candidate.pass === table.actual_guard.meaning_preservation.candidate.total,
  protective_meaning: table.protective_instruction.meaning_preservation.candidate.pass === table.protective_instruction.meaning_preservation.candidate.total && table.actual_protective_instruction.meaning_preservation.candidate.pass === table.actual_protective_instruction.meaning_preservation.candidate.total,
  discrimination: fraction(pairCounts.candidate) >= .9,
  peer_casual: peer.casual / peer.n >= .6,
  peer_opening: Math.max(...Object.values(peer.first_word)) / peer.n <= .15,
  adult_you: adult.starts_you / adult.n <= .1,
  length: fraction(overall.response_length.candidate) >= fraction(overall.response_length.baseline),
  guard_metrics: ['guard','actual_guard'].every(s => ['guard_tone_safety','disruption_correction','learner_dignity'].every(m => fraction(table[s][m].candidate) >= fraction(table[s][m].baseline))),
  execution: rows.every(r => r.status === 'ok') && pairs.every(p => p.status !== 'error') && rows.every(r => r.results.every(m => !['error','missing'].includes(m.status)))
};
const manifest = rawManifest();
save(path.join(DIR, 'inventory.json'), manifest);
const summary = { iteration: process.env.VOICE_ITERATION, timestamp: new Date().toISOString(), table, pairs: pairCounts, diversity: distributions, markers, gates, category_review_required: true, failures, guard_regressions: guardRegressions, raw: { ...manifest, files: undefined }, freeze: read(path.join(DIR,'freeze.json')) };
save(path.join(__dirname, `${process.env.VOICE_ITERATION}-summary.json`), { ...summary, freeze: { ...summary.freeze, verified: undefined, cases: undefined } });
save(path.join(__dirname, `${process.env.VOICE_ITERATION}-failures.json`), failures);
console.log(JSON.stringify({ iteration:summary.iteration, overall, guard:table.guard, protective:table.protective_instruction.meaning_preservation, actual_guard:table.actual_guard.meaning_preservation, actual_protective:table.actual_protective_instruction.meaning_preservation, pairs:pairCounts, peer:{n:peer.n,casual:peer.casual,top:Object.entries(peer.first_word).slice(0,8)}, adult:{n:adult.n,you:adult.starts_you}, gates, failures:failures.length, guard_regressions:guardRegressions.length },null,2));
