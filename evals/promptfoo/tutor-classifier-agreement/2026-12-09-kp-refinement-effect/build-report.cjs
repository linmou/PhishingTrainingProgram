#!/usr/bin/env node
// Purpose: build a plain-language experiment report and hash manifest from preserved paired-run evidence.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const EXP = __dirname;
const read = file => JSON.parse(fs.readFileSync(path.join(EXP, file), 'utf8'));
const digest = value => crypto.createHash('sha256').update(value).digest('hex');
const write = (file, value) => fs.writeFileSync(path.join(EXP, file), value);
const pct = n => (n * 100).toFixed(1) + '%';
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const primary = read('raw/run-02/report.json'), pilot = read('raw/run-01/report.json');
const frozen = read('raw/run-02/frozen.json');
const inventory = [];
function walk(dir) {
  for (const entry of fs.readdirSync(path.join(EXP, dir), { withFileTypes: true })) {
    const file = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(file);
    else if (file !== 'raw/evidence-files.json') { const b = fs.readFileSync(path.join(EXP, file)); inventory.push({ path: file, sha256: digest(b), size_bytes: b.length }); }
  }
}
walk('raw'); inventory.sort((a, b) => a.path.localeCompare(b.path));
const manifest = { algorithm: 'SHA-256', content_hash: digest(JSON.stringify(inventory)), file_count: inventory.length, size_bytes: inventory.reduce((s, f) => s + f.size_bytes, 0),
  location: path.join(EXP, 'raw'), file_manifest: 'raw/evidence-files.json', run_ids: ['run-01', 'run-02'],
  generation_command: 'rtk proxy node evals/promptfoo/tutor-classifier-agreement/2026-12-09-kp-refinement-effect/build-report.cjs' };
write('raw/evidence-files.json', JSON.stringify(inventory, null, 2) + '\n');
write('evidence-manifest.json', JSON.stringify(manifest, null, 2) + '\n');
function diagnostics(run) {
  const errors = {}, timestamps = [], tokens = { prompt: 0, completion: 0, total: 0 }; let calls = 0, jobs = 0;
  for (const arm of ['original', 'refined']) for (const c of frozen.cases[arm]) {
    const r = read(`raw/${run}/${arm}/${c.id}.json`); jobs++; timestamps.push(r.started_at, r.completed_at);
    if (r.classification.error) errors[r.classification.error] = (errors[r.classification.error] || 0) + 1;
    for (const io of r.provider_io) { calls++; const u = io.result?.payload?.usage; if (u) { tokens.prompt += u.prompt_tokens || 0; tokens.completion += u.completion_tokens || 0; tokens.total += u.total_tokens || 0; } }
  }
  timestamps.sort(); return { jobs, calls, errors, tokens, started_at: timestamps[0], completed_at: timestamps.at(-1) };
}
const compact = { generated_at: new Date().toISOString(), question: 'How much does the current KP refinement improve classification under the same candidate08 prompt?',
  design: { cases_per_arm: 21, scenarios: 7, judgments_per_arm: 98, factor: 'Original vs refined KP inventories', model: frozen.arm_settings.original.classifier.model, prompt_sha256: frozen.prompt_bundle_sha256, repetitions: 1, votes_per_evaluation: 3 },
  primary: { ...primary, rows: undefined, member_diagnostics: undefined, paired_changes: undefined, limitations: undefined },
  primary_run: diagnostics('run-02'), rate_limited_pilot: { scores: pilot.scores, ...diagnostics('run-01') }, evidence: manifest };
write('results.json', JSON.stringify(compact, null, 2) + '\n');
const o = primary.scores.original, r = primary.scores.refined;
const delta = ((r.accuracy - o.accuracy) * 100).toFixed(1);
const strict = primary.unchanged_requirements_subset;
const scenarios = Object.entries(primary.per_scenario).map(([name, scores]) => `<tr><th>${esc(name)}</th><td>${scores.original.correct}/${scores.original.total}</td><td>${scores.refined.correct}/${scores.refined.total}</td><td>${((scores.refined.accuracy - scores.original.accuracy) * 100).toFixed(1)} pp</td></tr>`).join('');
const metricRows = [ ['Correct final decisions', `${o.correct}/98 (${pct(o.accuracy)})`, `${r.correct}/98 (${pct(r.accuracy)})`], ['Macro F1', o.macro_f1.toFixed(3), r.macro_f1.toFixed(3)], ['False complete credit', o.false_covered, r.false_covered], ['Missed complete credit', o.missed_covered, r.missed_covered], ['Failed point decisions', o.errors, r.errors] ].map(row => `<tr><th>${row[0]}</th><td>${row[1]}</td><td>${row[2]}</td></tr>`).join('');
const pairRows = primary.paired_changes.map(p => `<tr><th>${esc(p.case_id)} / KP${p.point_index + 1}</th><td>${esc(p.original_expected)}</td><td>${esc(p.original)}</td><td>${esc(p.refined_expected)}</td><td>${esc(p.refined)}</td></tr>`).join('');
const failed = Object.values(compact.primary_run.errors).reduce((s, n) => s + n, 0);
write('results.html', `<!doctype html>
<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>KP changes: controlled comparison</title>
<style>body{margin:0;background:#f6f7f9;color:#182536;font:17px/1.6 system-ui,sans-serif}main{max-width:1080px;margin:auto;padding:36px 22px}h1{font-size:38px;line-height:1.15;max-width:820px}h2{font-size:24px;margin-top:32px}h3{font-size:18px}a{color:#1554b5}.muted{color:#586476}.cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:16px}.card,section{background:white;border:1px solid #d9e0e8;border-radius:12px;padding:22px;margin:16px 0}.big{font-size:34px;font-weight:750}.status{display:inline-block;padding:4px 12px;border-radius:20px;background:#e4edfc;color:#24456d}table{border-collapse:collapse;width:100%;font-size:15px}th,td{text-align:left;padding:12px;border-bottom:1px solid #e4e9ef}thead{background:#eef2f7}.scroll{overflow:auto}details{margin:20px 0}summary{cursor:pointer;font-weight:650}code{font-size:13px;overflow-wrap:anywhere}.warning{border-left:5px solid #bc7a14}li{margin:8px 0}</style>
<main><nav><a href="#results">Results</a> · <a href="#design">Research plan</a> · <a href="#coverage">Coverage</a> · <a href="glossary.html">Glossary</a> · <a href="experiment_log.md">Research log</a></nav>
<p class="status">Completed · ${esc(compact.primary_run.completed_at)} UTC</p>
<h1>What did changing the KPs improve?</h1>
<p><strong>Mixed result: a small accuracy gain, with worse complete-credit errors.</strong> Refined KPs get three more decisions right overall, but false complete credits rise from 1 to 3 and the strict unchanged-requirement subset falls from 33/36 to 32/36. This run does not establish a clear overall benefit.</p>
<p>We replayed the same 21 real learner turns twice: once with the original KPs and once with the current refined KPs. The prompt, model, full dialogue history and three-vote decision rule stayed fixed.</p>
<div class="cards"><div class="card"><h3>North star: correct final decisions</h3><div class="big">${pct(o.accuracy)} → ${pct(r.accuracy)}</div><p>${delta} percentage points; ${r.correct - o.correct} more correct decisions out of 98.</p></div><div class="card"><h3>Unchanged requirements</h3><div class="big">${strict.scores.original.correct}/36 → ${strict.scores.refined.correct}/36</div><p>The strict subset holds the target requirements and reference decisions fixed; titles may change.</p></div><div class="card"><h3>Run completeness</h3><div class="big">42 / 42</div><p>${compact.primary_run.calls} real provider calls · ${failed} failed evaluations · ${primary.missing.length} missing receipts.</p></div></div>
<section id="results"><h2>Break down the north star</h2><p>Accuracy counts every KP decision. Errors stay in the denominator. False and missed complete credits describe the most consequential mistakes; macro F1 balances the three expected event classes.</p><table><thead><tr><th>Metric</th><th>Original KPs</th><th>Refined KPs</th></tr></thead><tbody>${metricRows}</tbody></table></section>
<section class="warning"><h2>How to interpret the difference</h2><p>Six reference decisions change because the KPs change what the learner must demonstrate. Full-set accuracy uses each version's own requirements. A higher number of complete credits alone is not evidence of improvement.</p><p>The strict 36-decision subset preserves requirements and reference decisions, while the surrounding inventory changes. The 92-decision subset preserves reference events but can include changed requirements. This is one diagnostic run under candidate08, not a measurement of student learning or a production release test.</p><p>The first pass used concurrency 100 and hit HTTP 429 rate limits. It is preserved separately and excluded from the primary KP-effect conclusion. The full comparison was rerun at concurrency 6.</p></section>
<section id="design"><h2>Research plan and progress</h2><p><strong>Question:</strong> Does the current KP refinement improve classification with the prompt held fixed?</p><p><strong>Hypothesis:</strong> Refined KPs improve final-event accuracy and macro F1. Inspect false and missed complete credit alongside those scores.</p><ul><li>✓ Reuse all 21 existing production-derived turns and their full histories.</li><li>✓ Pair original and refined inventories; document six requirement-driven label changes before calls.</li><li>✓ Keep candidate08, qwen3.8-flash, temperature 0, pending initial state and three-vote reducer fixed.</li><li>✓ Execute both arms with fresh calls; repeat the full run after correcting provider rate limiting.</li><li>✓ Score all 98 decisions per arm and preserve input-output evidence.</li></ul><p>No new judge model or calibration loop was added. There is one repetition per arm, with three votes inside each evaluation. Individual-vote errors are diagnostics, not a rejection rule.</p></section>
<section id="coverage"><h2>Which real situations were covered?</h2><p>Seven scenario families; 33 distinct KPs. Cases include recognition, proposed action, partial answers, acknowledgements, tutor-provided answers and prior learner evidence. This reuses the complete existing diagnostic set; it is not a random sample of production traffic.</p><table><thead><tr><th>Scenario</th><th>Original correct</th><th>Refined correct</th><th>Accuracy change</th></tr></thead><tbody>${scenarios}</tbody></table></section>
<details><summary>Inspect every changed outcome or reference</summary><div class="scroll"><table><thead><tr><th>Turn / point</th><th>Original reference</th><th>Original result</th><th>Refined reference</th><th>Refined result</th></tr></thead><tbody>${pairRows}</tbody></table></div><p><a href="LABEL-NOTES.md">Why six references differ</a></p></details>
<section><h2>Evidence and reproduction</h2><p><a href="results.json">Machine-readable summary</a> · <a href="evidence-manifest.json">Raw evidence manifest</a> · <a href="README.md">Commands and interpretation</a></p><p>Both raw runs are retained locally with complete requests, responses, errors and receipt hashes. Frozen primary run: <code>${primary.fingerprint}</code>.</p><p class="muted">Raw evidence: ${manifest.file_count} files, ${manifest.size_bytes.toLocaleString()} bytes. Learner identities and full dialogue remain in the local raw evidence.</p></section></main></html>`);
console.log(JSON.stringify({ summary: 'results.json', html: 'results.html', manifest: 'evidence-manifest.json', scores: primary.scores, primary_run: compact.primary_run, rate_limited_pilot: compact.rate_limited_pilot }));
