#!/usr/bin/env node
// Purpose: summarize frozen simulation scores, evaluator sensitivity, terminal actions and failure bounds for review.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const sha = bytes => crypto.createHash('sha256').update(bytes).digest('hex');
const read = file => JSON.parse(fs.readFileSync(file));
const pct = x => (100 * x).toFixed(1) + '%';
const num = x => x == null ? 'unavailable' : x.toFixed(2);
const ci = x => x?.ci95 ? `${num(x.diff)} [${x.ci95.map(num).join(', ')}]` : 'unavailable';
const run = path.resolve(process.argv[2] || '');
if (process.argv.length !== 3) throw new Error('Usage: node report_sim.cjs raw/sim/RUN');
const frozen = read(path.join(run, 'frozen.json')), id = frozen.run_id;
if (id !== 'layer-b-dev-01') throw new Error('This report is authored for the frozen layer-b-dev-01 screening batch');
const files = { audit: `results/${id}-audit.json`, interrater: `results/${id}-interrater.json`,
  gold: `results/${id}-sim-scores-gold.json`, A: `results/${id}-sim-scores-A.json`, B: `results/${id}-sim-scores-B.json` };
const inputs = Object.fromEntries(Object.entries(files).map(([key, file]) => [key, read(path.join(__dirname, file))]));
for (const input of Object.values(inputs)) if (input.frozen_sha256 !== frozen.fingerprint) throw new Error('Report input fingerprint mismatch');
const freezeBytes = fs.readFileSync(path.join(run, 'gold-freeze.json'));
if (inputs.gold.labels_provenance.gold_freeze_sha256 !== sha(freezeBytes)) throw new Error('Gold score freeze mismatch');
for (const labeler of ['gold', 'A', 'B']) for (const entry of inputs[labeler].labels_provenance.files) {
  if (sha(fs.readFileSync(path.join(run, entry.path))) !== entry.sha256) throw new Error('Score label evidence changed');
}
const actionEntries = read(path.join(run, 'terminal-actions.json')), key = read(path.join(run, 'blind-key.json'));
const actions = Object.fromEntries(actionEntries.map(a => [key.sessions[a.room_id].session, a]));
const metrics = ['d1_per_consolidation', 'unit_coverage_fraction', 'premature_per_consolidation_AND',
  'premature_per_consolidation_OR', 'both_right_per_consolidation_AND', 'both_wrong_per_consolidation_AND',
  'cls_fc_rate_AND', 'cls_mc_rate_AND', 'cls_fc_rate_OR', 'cls_mc_rate_OR'];
const arms = {};
for (const [arm, values] of Object.entries(inputs.gold.by_arm)) {
  const rows = inputs.gold.sessions.filter(row => row.arm === arm), outcome = {};
  for (const logic of ['AND', 'OR']) {
    const complete = rows.filter(row => row.consolidated && row[`learned_kps_${logic}`] === row.n_kps);
    const actualClosure = complete.filter(row => actions[row.session]?.requests_next_learner_turn === false).length;
    const errors = values.error_sessions;
    outcome[logic] = { declared_complete: complete.length, complete_with_visible_closure: actualClosure,
      premature_declared: values.consolidated - complete.length,
      error_only_counterfactual_success_rate_bounds: [actualClosure / rows.length, (actualClosure + errors) / rows.length] };
  }
  arms[arm] = { ...values, outcomes: outcome, terminal_actions: inputs.audit.terminal_actions[arm],
    sensitivity: Object.fromEntries(['A', 'B'].map(labeler => [labeler, Object.fromEntries(metrics.map(metric => [metric, inputs[labeler].by_arm[arm][metric]]))])) };
}
const comparisons = Object.fromEntries(Object.entries(inputs.gold.vs_baseline).map(([arm, values]) =>
  [arm, Object.fromEntries(metrics.map(metric => [metric, values[metric]]))]));
const summary = { run_id: id, frozen_sha256: frozen.fingerprint, status: 'diagnostic; no candidate accepted',
  evaluator: 'two independent GPT-6 Astra labels plus third blind adjudicator; owner calibration pending',
  by_arm: arms, comparisons, interrater: inputs.interrater,
  inputs: Object.fromEntries(Object.entries(files).map(([key, file]) => [key, { path: file, sha256: sha(fs.readFileSync(path.join(__dirname, file))) }])),
  gold_freeze_sha256: sha(freezeBytes), raw_manifest: inputs.audit.manifest,
  limitations: ['AND/OR and per-KP curriculum approval unresolved', 'Synthetic personas lack per-unit knowledge profiles',
    'Exploratory paired bootstrap of independently generated trajectories', 'Instruction-label termination censors 13 requested learner replies',
    'No isolated Q contrast or actual question-target annotations', 'Error bounds vary only terminal failures; they do not simulate recovery',
    'No non-inferiority margin or owner calibration; holdout remains unopened'] };
const out = path.join(__dirname, 'results', id + '-summary.json');
fs.writeFileSync(out, JSON.stringify(summary, null, 2) + '\n');
const names = { baseline: 'Baseline', 'deoverlap-v1': 'K: KP rewrite', 'coop-c1': 'C1: evidence in progress', 'coop-c3': 'C3: behavior evidence rule' };
const order = ['baseline', 'deoverlap-v1', 'coop-c1', 'coop-c3'];
const lines = ['# Layer B development results', '',
  'Intent: present the completed screening evidence and decisions required before selecting a candidate.', '',
  'Updated: 2026-12-07. Resumption baseline: `1d15ab18`; historical simulation provenance is the frozen source manifest, not the resumption commit. This report is generated by `report_sim.cjs`.', '',
  '**No candidate is accepted.** These are provisional results from 180 simulated sessions, with 27 classifier errors. Gold was independently labeled twice and adjudicated; owner calibration remains pending.', '',
  '## Observed outcomes', '',
  '| Arm | Declared wrap-ups | Errors | Turn cap | Open KPs per wrap-up | Meaning units demonstrated | Unsupported KPs per wrap-up (AND / OR) |',
  '| --- | ---: | ---: | ---: | ---: | ---: | ---: |'];
for (const arm of order) { const a = arms[arm]; lines.push(`| ${names[arm]} | ${a.consolidated}/45 | ${a.error_sessions} | ${a.truncated} | ${num(a.d1_per_consolidation)} | ${pct(a.unit_coverage_fraction)} | ${num(a.premature_per_consolidation_AND)} / ${num(a.premature_per_consolidation_OR)} |`); }
lines.push('', 'Meaning-unit coverage is observed learner evidence across all sessions, including failed sessions. It is not measured learning gain. AND requires all mapped units; OR requires all observation units and at least one behavior unit. Accuracy and agreement use KP outcomes derived from these labels.', '',
  '## Gold and failure checks', '',
  `The two Astra labelers covered 906 learner messages. Demonstration agreement was ${pct(inputs.interrater.demonstration.agreement)} (Cohen’s κ ${inputs.interrater.demonstration.cohen_kappa.toFixed(3)}). All ${inputs.interrater.disagreements} disagreements were independently adjudicated. A/B sensitivity values and input hashes are retained in the summary. Layer A used a different evaluator cohort (Opus).`, '',
  'All 27 failed sessions ended with classifier `AI_OUTPUT_INVALID`. Their 109 invalid attempts included 96 with noncontiguous evidence quotes, 10 with unknown item IDs and 6 with invalid event kinds; categories overlap. These errors remain in the outcome denominator.', '',
  'A separate blind visible-action review found 13 declared consolidations still requested a learner turn: baseline 4/37, K 3/41, C1 2/36, C3 4/38. The harness stopped there. Their absent replies are not inferred.', '',
  '| Arm | Complete with actual closure (AND / OR) | Success-rate bounds if only errors recovered (AND / OR) |',
  '| --- | ---: | --- |');
for (const arm of order) { const a = arms[arm], bounds = logic => a.outcomes[logic].error_only_counterfactual_success_rate_bounds.map(pct).join('–'); lines.push(`| ${names[arm]} | ${a.outcomes.AND.complete_with_visible_closure}/45 / ${a.outcomes.OR.complete_with_visible_closure}/45 | ${bounds('AND')} / ${bounds('OR')} |`); }
lines.push('', 'These are extreme sensitivity bounds, not estimates of retry performance. The upper bound assumes every failed session would eventually complete correctly; observed premature wrap-ups and cap outcomes remain unchanged.', '',
  '## Exploratory differences from baseline', '',
  'Point difference [95% interval], using 10,000 matched resamples within scenario/persona blocks. Repetition indices match independently generated trajectories; this is not an identical-input causal comparison.', '',
  '| Arm | Open KPs per wrap-up | Unit coverage fraction | Unsupported KPs (AND) | Both-right KPs per wrap-up (AND) |',
  '| --- | --- | --- | --- | --- |');
for (const arm of order.slice(1)) { const c = comparisons[arm]; lines.push(`| ${names[arm]} | ${ci(c.d1_per_consolidation)} | ${ci(c.unit_coverage_fraction)} | ${ci(c.premature_per_consolidation_AND)} | ${ci(c.both_right_per_consolidation_AND)} |`); }
lines.push('', '## Decision and remaining work', '',
  'Every candidate’s 95% interval for the primary mismatch metric includes zero. None meets that improvement criterion. K and C3 show lower unsupported-KP counts under AND, and all candidates elicit more demonstrated meaning units, but those exploratory gains do not establish a reliable fix. H3 (narrower questions) remains untested because there is no isolated Q arm.', '',
  'Before a confirmatory run, the owner needs to calibrate the disputed examples and settle how each KP treats alternative behavior clauses, including approval of the three clause moves. The original calibration page is `raw/calibration/index.html`. Then freeze the learner profiles, visible-action stopping policy, uncertainty method and acceptable accuracy-loss margin. Keep the holdout reserved for that selected candidate.', '',
  'See [independent review](REVIEW.md), [reproduction commands](SIMULATION.md), [experiment log](experiment_log.md), and [compact machine-readable summary](results/' + id + '-summary.json). Raw prompts, outputs, labels and rulings remain under `raw/sim/' + id + '/` with hash manifests.', '');
fs.writeFileSync(path.join(__dirname, 'RESULTS.md'), lines.join('\n'));
console.log(JSON.stringify({ summary: out, report: path.join(__dirname, 'RESULTS.md'), outcomes: Object.fromEntries(order.map(arm => [arm, arms[arm].outcomes])) }, null, 2));
