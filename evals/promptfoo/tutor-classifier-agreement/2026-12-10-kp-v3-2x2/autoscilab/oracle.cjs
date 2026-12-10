#!/usr/bin/env node
// Purpose: expose completed adjudicated scores to AutoSciLab and queue explicit extra-repetition requests.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const EXP = path.resolve(__dirname, '..');
const hash = data => crypto.createHash('sha256').update(data).digest('hex');
function armFor(inputs) {
  if (!inputs || Object.keys(inputs).sort().join(',') !== 'kp_version,prompt_alignment'
      || !['v2', 'v3'].includes(inputs.kp_version) || !['current', 'aligned'].includes(inputs.prompt_alignment)) {
    throw new Error('Supply exactly kp_version and prompt_alignment from the environment levels');
  }
  return `${inputs.kp_version}-${inputs.prompt_alignment}`;
}
function observe(report, inputs) {
  const arm = armFor(inputs);
  if (report.schema !== 'kp-v3-scores/1' || !/^[a-f0-9]{64}$/.test(report.frozen_sha256)
      || !/^[a-f0-9]{64}$/.test(report.gold_freeze_sha256)) throw new Error('Completed adjudicated scores required');
  const value = report.by_arm?.[arm];
  if (!value || !Number.isInteger(value.sessions) || value.sessions < 1 || !Array.isArray(report.sessions)
      || report.sessions.filter(row => row.arm === arm).length !== value.sessions) throw new Error('Incomplete arm results');
  const observables = {
    classifier_accuracy: value.classifier.state_accuracy,
    classifier_macro_f1: value.classifier.macro_f1,
    classifier_false_covered: value.classifier.false_covered / value.classifier.denominator,
    classifier_missed_covered: value.classifier.missed_covered / value.classifier.denominator,
    tutor_accuracy: value.tutor.state_accuracy,
    tutor_macro_f1: value.tutor.macro_f1,
    tutor_claim_coverage: value.tutor.claim_coverage,
    disagreement_rate: value.agreement.disagreement_rate,
    agreement_coverage: value.agreement.coverage,
    open_kps_per_consolidation: value.d1_per_consolidation,
    unsupported_kps_per_consolidation: value.premature_per_consolidation,
    failure_rate: value.error_sessions / value.sessions,
    unit_coverage: value.unit_coverage_fraction,
    mean_turns: value.mean_turns,
  };
  for (const [name, value] of Object.entries(observables)) if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw new Error(`Observable unavailable: ${name}; preserve this missing outcome before requesting additional evidence`);
  }
  return { observables };
}
function repetitionRequest(inputs, repetitions, scoreHash) {
  const arm = armFor(inputs);
  if (!Number.isInteger(repetitions) || repetitions < 1) throw new Error('Extra repetitions must be a positive integer');
  return { schema: 'kp-v3-repetition-request/1', arm, inputs, extra_repetitions_per_scenario_persona: repetitions,
    additional_sessions: 15 * repetitions, status: 'pending_owner_run', based_on_scores_sha256: scoreHash,
    policy: 'Freeze a new run with distinct repetition identifiers. Preserve existing failures. An arm-only extension is descriptive until all compared arms have matching strata.' };
}
function main() {
  const args = process.argv.slice(2), options = {};
  if (args.length % 2) throw new Error('Use --scores FILE or --request-repetitions N');
  for (let index = 0; index < args.length; index += 2) {
    const key = args[index];
    if (!['--scores', '--request-repetitions'].includes(key) || options[key] !== undefined) throw new Error('Unknown or duplicate option');
    options[key] = args[index + 1];
  }
  const request = JSON.parse(fs.readFileSync(0, 'utf8'));
  const scoreFile = path.resolve(options['--scores'] || process.env.KP_V3_SCORE_FILE || path.join(EXP, 'results/scores.json'));
  if (options['--request-repetitions'] !== undefined) {
    const value = repetitionRequest(request.inputs, Number(options['--request-repetitions']), fs.existsSync(scoreFile) ? hash(fs.readFileSync(scoreFile)) : null);
    value.requested_at = new Date().toISOString();
    const file = path.join(EXP, 'raw/repetition-requests', crypto.randomUUID() + '.json');
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, JSON.stringify(value, null, 2) + '\n', { flag: 'wx' });
    console.log(JSON.stringify({ request_file: file, ...value }));
  } else {
    const result = observe(JSON.parse(fs.readFileSync(scoreFile, 'utf8')), request.inputs);
    console.log(JSON.stringify(result));
  }
}
module.exports = { armFor, observe, repetitionRequest };
if (require.main === module) {
  try { main(); } catch (error) { console.error(error.message); process.exitCode = 1; }
}
