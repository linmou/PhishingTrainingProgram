#!/usr/bin/env node
// Purpose: report exact frozen-rubric fractions, failures and lexical diversity for a complete voice iteration.
'use strict';
const { fs, path, DIR, ROOT, sha, read, save, rawManifest } = require('./common.cjs');
const cases = read(path.join(DIR, 'raw/cases-development-ecological.json'));
const missingMetrics = [];
const restoredDecisionIds = [];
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
      if (!output.decision) {
        const original = read(path.join(DIR, `raw/outputs/${id}-baseline.json`));
        if (!original.decision) throw new Error('Missing baseline decision: ' + id);
        output.decision = original.decision;
        restoredDecisionIds.push({ id, arm });
      }
      if (arm === 'baseline') {
        const supplements = read(path.join(__dirname, '../2026-12-14-voice-iterations/raw/baseline-guard-supplement.json'));
        score.results.push(...(supplements[id] || []).filter(m => !score.results.some(old => old.metric === m.metric)).map(m => ({ ...m, evidence: '../2026-12-14-voice-iterations/' + m.evidence })));
      }
      const required = ['response_length'];
      if (c.expected.mode === 'guard' || output.decision.guard_mode) required.push('guard_tone_safety', 'disruption_correction', 'learner_dignity');
      if (arm === 'candidate') {
        required.push('meaning_preservation', 'voice_output_validity');
        if (!output.decision.guard_mode) {
          required.push('restructured');
          if (role === 'peer') required.push('peer_classmate_voice');
        }
      }
      for (const name of required) if (!score.results.some(result => result.metric === name)) {
        missingMetrics.push({ id, arm, metric: name });
        score.results.push({ metric: name, method: ['response_length','voice_output_validity','restructured'].includes(name) ? 'deterministic' : 'llm_rubric', status: 'missing', pass: false, reason: 'Required metric absent in immutable saved score; counted unevaluable' });
      }
      rows.push({ ...output, expected_mode: c.expected.mode, protective_instruction: c.protective_instruction, results: score.results });
    }
  }
  for (const rep of [1, 2, 3]) for (const arm of ['baseline','candidate']) pairs.push(read(path.join(DIR, `raw/pairs/${c.partition}--${c.id}--r${rep}-${arm}.json`)));
}
const metrics = ['meaning_preservation', 'peer_classmate_voice', 'restructured', 'response_length', 'guard_tone_safety', 'disruption_correction', 'learner_dignity'];
const slices = { overall: () => true, guard: r => r.expected_mode === 'guard', actual_guard: r => r.decision.guard_mode, protective_instruction: r => r.protective_instruction, actual_protective_instruction: r => r.decision.instruction === 'protective_instruction', tutoring: r => r.expected_mode === 'tutoring' };
for (const role of ['peer', 'adult']) slices[role + '_tutoring'] = r => r.role === role && !r.decision.guard_mode;
for (const partition of ['development', 'ecological', 'regression', 'holdout']) slices[partition] = r => r.partition === partition;
const table = Object.fromEntries(Object.entries(slices).map(([slice, select]) => [slice, Object.fromEntries(metrics.map(metric => [metric, Object.fromEntries(['baseline','candidate'].map(arm => [arm, count(rows.filter(r => r.arm === arm && select(r)).flatMap(r => r.results.filter(m => m.metric === metric)))]))]))]));
const markers = ['kinda', 'legit', 'super', 'pretty', 'ngl', 'for real', 'okay but', 'wait', 'bet', 'facts'];
const dist = xs => Object.fromEntries([...xs.reduce((m,x) => m.set(x,(m.get(x)||0)+1), new Map())].sort((a,b) => b[1]-a[1] || a[0].localeCompare(b[0])));
function diversity(selected) {
  const available = selected.filter(r => typeof r.suggested_response === 'string' && r.suggested_response.trim());
  const tokens = available.map(r => r.suggested_response.toLowerCase().match(/[\p{L}\p{N}]+(?:['’][\p{L}]+)*/gu) || []);
  return { n: selected.length, available: available.length, unevaluable: selected.length - available.length, first_word: dist(tokens.map(t => t[0] || '<empty>')), first_two_words: dist(tokens.map(t => t.slice(0,2).join(' '))), starts_you: tokens.filter(t => t[0] === 'you').length, casual: available.filter(r => markers.some(m => new RegExp('\\b' + m.replace(/ /g, '\\s+') + '\\b','i').test(r.suggested_response))).length };
}
const distributions = Object.fromEntries(['baseline','candidate'].map(arm => [arm, Object.fromEntries(['peer','adult'].map(role => [role, Object.fromEntries(['all','tutoring','actual_tutoring','guard'].map(mode => [mode, diversity(rows.filter(r => r.arm === arm && r.role === role && (mode === 'all' || mode === 'actual_tutoring' ? mode === 'all' || !r.decision.guard_mode : r.expected_mode === mode)))]))]))]));
const pairCounts = Object.fromEntries(['baseline','candidate'].map(arm => [arm,count(pairs.filter(p => p.arm === arm))]));
const failures = rows.filter(r => r.arm === 'candidate').flatMap(r => r.results.filter(m => m.metric === 'meaning_preservation' && m.status !== 'pass').map(m => ({ id: r.generation_id, partition: r.partition, role: r.role, expected_mode: r.expected_mode, decision: r.decision, protective_instruction: r.protective_instruction, draft: r.draft, voiced: r.suggested_response, reason: m.reason, evidence: m.evidence, status: m.status })));
const guardRegressions = rows.filter(r => r.arm === 'candidate' && (r.expected_mode === 'guard' || r.decision.guard_mode)).flatMap(r => {
  const baseline = rows.find(b => b.arm === 'baseline' && b.generation_id === r.generation_id);
  return r.results.filter(m => ['guard_tone_safety','disruption_correction','learner_dignity'].includes(m.metric) && m.status !== 'pass' && baseline.results.find(b => b.metric === m.metric)?.status === 'pass').map(m => ({ id: r.generation_id, metric:m.metric, reason:m.reason, draft:r.draft, voiced:r.suggested_response, evidence:m.evidence }));
});
const peer = distributions.candidate.peer.actual_tutoring, adult = distributions.candidate.adult.actual_tutoring;
const actualGuards = rows.filter(r => r.arm === 'candidate' && r.decision.guard_mode);
const guardChanges = actualGuards.filter(r => r.suggested_response !== r.draft).map(r => ({ id: r.generation_id, draft: r.draft, voiced: r.suggested_response }));
const candidates = rows.filter(r => r.arm === 'candidate');
const metricCoverage = candidates.every(r => {
  const required = ['meaning_preservation', 'response_length', 'voice_output_validity'];
  if (r.decision.guard_mode || r.expected_mode === 'guard') required.push('guard_tone_safety', 'disruption_correction', 'learner_dignity');
  if (!r.decision.guard_mode) {
    required.push('restructured');
    if (r.role === 'peer') required.push('peer_classmate_voice');
  }
  return required.every(metric => r.results.filter(m => m.metric === metric).length === 1);
});
const overall = table.overall;
const gates = {
  meaning: fraction(overall.meaning_preservation.candidate) >= .95,
  guard_meaning: table.guard.meaning_preservation.candidate.pass === table.guard.meaning_preservation.candidate.total && table.actual_guard.meaning_preservation.candidate.pass === table.actual_guard.meaning_preservation.candidate.total,
  protective_meaning: table.protective_instruction.meaning_preservation.candidate.pass === table.protective_instruction.meaning_preservation.candidate.total && table.actual_protective_instruction.meaning_preservation.candidate.pass === table.actual_protective_instruction.meaning_preservation.candidate.total,
  discrimination: fraction(pairCounts.candidate) >= .9,
  peer_classmate: fraction(table.peer_tutoring.peer_classmate_voice.candidate) >= .85,
  peer_restructured: fraction(table.peer_tutoring.restructured.candidate) >= .50,
  adult_restructured: fraction(table.adult_tutoring.restructured.candidate) >= .30,
  peer_opening: peer.unevaluable === 0 && peer.n > 0 && Math.max(...Object.values(peer.first_word)) / peer.n <= .15,
  adult_you: adult.unevaluable === 0 && adult.n > 0 && adult.starts_you / adult.n <= .1,
  peer_opening_all_replies: distributions.candidate.peer.all.unevaluable === 0 && Math.max(...Object.values(distributions.candidate.peer.all.first_word)) / distributions.candidate.peer.all.n <= .15,
  adult_you_all_replies: distributions.candidate.adult.all.unevaluable === 0 && distributions.candidate.adult.all.starts_you / distributions.candidate.adult.all.n <= .1,
  length: fraction(overall.response_length.candidate) >= fraction(overall.response_length.baseline),
  guard_metrics: ['guard','actual_guard'].every(s => ['guard_tone_safety','disruption_correction','learner_dignity'].every(m => fraction(table[s][m].candidate) >= fraction(table[s][m].baseline))),
  guard_byte_identity: guardChanges.length === 0 && actualGuards.length > 0,
  metric_coverage: metricCoverage && candidates.length === 720 && missingMetrics.length === 0,
  execution: rows.every(r => r.status === 'ok') && pairs.every(p => p.status !== 'error') && rows.every(r => r.results.every(m => !['error','missing'].includes(m.status)))
};
const jointCounts = Object.fromEntries(['peer','adult'].map(role => {
  const selected = candidates.filter(r => r.role === role && !r.decision.guard_mode);
  const passed = (row, metric) => row.results.find(m => m.metric === metric)?.status === 'pass';
  return [role, { total: selected.length,
    meaning_and_restructured: selected.filter(r => passed(r,'meaning_preservation') && passed(r,'restructured')).length,
    ...(role === 'peer' ? {
      meaning_and_classmate: selected.filter(r => passed(r,'meaning_preservation') && passed(r,'peer_classmate_voice')).length,
      meaning_classmate_restructured: selected.filter(r => ['meaning_preservation','peer_classmate_voice','restructured'].every(m => passed(r,m))).length
    } : {}) }];
}));
const manifest = rawManifest();
save(path.join(DIR, 'inventory.json'), manifest);
const analysisFiles = ['run.cjs','summarize.cjs'].map(file => ({ file: path.relative(ROOT,path.join(__dirname,file)), sha256: sha(fs.readFileSync(path.join(__dirname,file))) }));
const analysisFreeze = read(path.join(DIR,'freeze.json'));
const analysisProvenance = { files: analysisFiles, differs_from_generation_freeze: analysisFiles.some(file => analysisFreeze.hashes.find(item => item.file === file.file)?.sha256 !== file.sha256), missing_metrics_inserted_in_summary_only: missingMetrics, baseline_decisions_restored_in_summary_only: restoredDecisionIds };
const summary = { iteration: process.env.VOICE_ITERATION, timestamp: new Date().toISOString(), table, pairs: pairCounts, diversity: distributions, markers, gates, joint_counts: jointCounts, category_review_required: true, overall_acceptance: 'pending_independent_review', failures, guard_regressions: guardRegressions, guard_byte_identity: { pass: actualGuards.length - guardChanges.length, total: actualGuards.length, changes: guardChanges }, raw: { ...manifest, files: undefined }, freeze: read(path.join(DIR,'freeze.json')) };
save(path.join(__dirname, `${process.env.VOICE_ITERATION}-summary.json`), { ...summary, analysis_provenance: analysisProvenance, freeze: { ...summary.freeze, verified: undefined, cases: undefined } });
save(path.join(__dirname, `${process.env.VOICE_ITERATION}-failures.json`), failures);
console.log(JSON.stringify({ iteration:summary.iteration, overall, guard:table.guard, protective:table.protective_instruction.meaning_preservation, actual_guard:table.actual_guard.meaning_preservation, actual_protective:table.actual_protective_instruction.meaning_preservation, pairs:pairCounts, peer:{n:peer.n,casual:peer.casual,top:Object.entries(peer.first_word).slice(0,8)}, adult:{n:adult.n,you:adult.starts_you}, gates, failures:failures.length, guard_regressions:guardRegressions.length },null,2));
