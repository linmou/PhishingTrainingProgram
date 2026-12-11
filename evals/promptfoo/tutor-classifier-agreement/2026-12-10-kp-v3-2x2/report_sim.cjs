#!/usr/bin/env node
// Purpose: summarize adjudicated 2x2 scores, visible closure annotations, paired uncertainty, and retained-failure bounds.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { loadCohort } = require('./score.cjs');
const sha = bytes => crypto.createHash('sha256').update(bytes).digest('hex');
const number = value => value == null ? 'unavailable' : value.toFixed(3);
const percent = value => value == null ? 'unavailable' : (100 * value).toFixed(1) + '%';
function render(scores) {
  const lines = ['<!-- Purpose: present frozen experiment measurements and their evidential limits for owner review. -->',
    '# KP version × prompt alignment results', '',
    'Intent: compare the four preregistered arms using adjudicated learner evidence, with failures and missing annotations visible.', '',
    '| Arm | Sessions / errors | Classifier accuracy / macro-F1 | Tutor accuracy / claim coverage | Disagreement / coverage | Open / unsupported KPs per wrap-up |',
    '| --- | --- | --- | --- | --- | --- |'];
  for (const [arm, a] of Object.entries(scores.by_arm)) lines.push(`| ${arm} | ${a.sessions} / ${a.error_sessions} | ${percent(a.classifier.state_accuracy)} / ${number(a.classifier.macro_f1)} | ${percent(a.tutor.state_accuracy)} / ${percent(a.tutor.claim_coverage)} | ${percent(a.agreement.disagreement_rate)} / ${percent(a.agreement.coverage)} | ${number(a.d1_per_consolidation)} / ${number(a.premature_per_consolidation)} |`);
  lines.push('', 'Tutor accuracy includes unknown claims as incorrect. Agreement is conditional on available claims, so read it with its coverage. Missing claims cannot establish that the models agree.', '',
    '| Arm | Declared / gold-complete wrap-ups | Annotated / declared wrap-ups | Wrap-ups requesting another turn | Gold-complete visible closures | Error-only success bounds |',
    '| --- | --- | --- | --- | --- | --- |');
  for (const [arm, a] of Object.entries(scores.by_arm)) {
    const t = a.terminal_actions, o = a.outcomes;
    lines.push(`| ${arm} | ${t.declared_consolidations} / ${o.declared_complete} | ${t.annotated_consolidations} / ${t.declared_consolidations} | ${t.annotated_consolidations ? t.consolidation_requests_next_turn : 'unavailable'} | ${t.annotated_consolidations ? o.complete_with_visible_closure : 'unavailable'} | ${o.error_only_counterfactual_success_rate_bounds?.map(percent).join('–') ?? 'unavailable'} |`);
  }
  lines.push('', 'Visible closure requires an independent annotation that the final tutor response requests no next learner turn. The harness stops at declared consolidation even when the visible response asks for another reply. Those replies are unobserved.', '',
    'Error bounds are extreme sensitivity bounds, not predicted recovery: the upper bound treats every error session as an eventual correct visible closure while keeping observed premature wrap-ups and turn-cap outcomes unchanged. Bounds are unavailable until all terminal actions are annotated.', '',
    '| Contrast | Classifier accuracy difference [95% interval] | Tutor accuracy difference [95% interval] | Disagreement difference [95% interval] |',
    '| --- | --- | --- | --- |');
  const interval = value => value?.ci95 ? `${number(value.diff)} [${value.ci95.map(number).join(', ')}]` : 'unavailable';
  for (const [name, contrast] of Object.entries(scores.contrasts)) lines.push(`| ${name} | ${interval(contrast.classifier_accuracy)} | ${interval(contrast.tutor_accuracy)} | ${interval(contrast.disagreement)} |`);
  lines.push('', 'Intervals resample matched scenario/persona/repetition records together within scenario/persona strata. Repetition indices match independently generated trajectories; identical learner inputs are not assumed.', '',
    'The machine-readable scores retain expanded and original Layer B unit coverage, per-KP correctness, false/missed Covered, error outputs, and independent question-target annotation coverage. A/B evaluator sensitivity is not computed by this scorer; these are adjudicated-gold results.', '',
    `Terminal-action annotations: ${scores.terminal_actions_sha256 ? 'present and hash-bound to these scores' : 'missing; closure and error-recovery bounds are unresolved'}.`,
    'No candidate acceptance is inferred automatically. Apply the preregistered decision rules and inspect tutor-claim/annotation coverage before interpreting H1–H3.', '');
  return lines.join('\n');
}
function report(run, scoresFile, output) {
  const bytes = fs.readFileSync(scoresFile), scores = JSON.parse(bytes), current = loadCohort(run);
  if (scores.schema !== 'kp-v3-scores/1' || scores.frozen_sha256 !== current.frozen.fingerprint || scores.gold_freeze_sha256 !== current.gold_freeze_sha256 ||
      scores.terminal_actions_sha256 !== current.terminal_actions_sha256 || scores.scoring_source_sha256 !== sha(fs.readFileSync(path.join(__dirname, 'score.cjs')))) throw new Error('Report evidence provenance changed; rescore first');
  if (JSON.stringify(scores.sessions) !== JSON.stringify(current.rows)) throw new Error('Scored session evidence changed; rescore first');
  const markdown = render(scores), metadata = { frozen_sha256: scores.frozen_sha256, gold_freeze_sha256: scores.gold_freeze_sha256,
    terminal_actions_sha256: scores.terminal_actions_sha256, scores: { path: path.resolve(scoresFile), sha256: sha(bytes) },
    report_sha256: sha(markdown), generated_at: new Date().toISOString() };
  fs.mkdirSync(path.dirname(path.resolve(output)), { recursive: true });
  fs.writeFileSync(output, markdown); fs.writeFileSync(output + '.provenance.json', JSON.stringify(metadata, null, 2) + '\n');
  return { report: output, provenance: output + '.provenance.json' };
}
module.exports = { render, report };
if (require.main === module) {
  const [run, scores, output] = process.argv.slice(2);
  if (!run || !scores || !output) throw new Error('Usage: node report_sim.cjs RUN_DIRECTORY SCORES.json OUTPUT.md');
  console.log(JSON.stringify(report(path.resolve(run), path.resolve(scores), path.resolve(output))));
}
