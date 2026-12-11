#!/usr/bin/env node
// Purpose: prepare and resume auditable v3.2 Jev calibration, then select thresholds offline under a baseline false-Covered constraint.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const scorer = require('./score.cjs');
const jev = require('./jev.cjs');
const { save, limiter, journalCall } = require('./transport.cjs');
const ROOT = __dirname;
const read = file => JSON.parse(fs.readFileSync(file, 'utf8'));
const sha = value => crypto.createHash('sha256').update(value).digest('hex');
const hashFile = file => ({ path: path.resolve(file), sha256: sha(fs.readFileSync(file)) });
const STATES = ['pending', 'partially_covered', 'covered'];
function dataset({ run = path.join(ROOT, 'raw/sim/kp-v3-2x2-confirm'), arm = 'c-al-gate', goldDir = 'labels-gold', goldFreeze = 'gold-freeze.json', model }) {
  if (typeof model !== 'string' || !model.trim()) throw new Error('Explicit Jev model required');
  // v3.2 gold may come from a relabel of an export made before v3.2: then a run-level record must name the guide actually used, and its hash must still match.
  const guide = path.join(run, 'blind/gold-labeling-guide-v3.txt'), record = path.join(run, 'evidence-rules-v3.2.json');
  const blindOk = fs.readFileSync(guide, 'utf8').includes('v3.2 owner ruling');
  const recordOk = fs.existsSync(record) && (() => { const r = read(record), g = path.join(ROOT, r.guide_path);
    return r.standard === 'v3.2' && fs.readFileSync(g, 'utf8').includes('v3.2 owner ruling') && sha(fs.readFileSync(g)) === r.guide_sha256; })();
  if (!blindOk && !recordOk) throw new Error('Calibration requires frozen v3.2 evidence rules');
  const { frozen, rows } = scorer.loadCohort(run, { standard: 'v3.2', goldDir, goldFreeze });
  const selected = frozen.arms.find(a => a.id === arm);
  if (!selected) throw new Error('Unknown calibration arm');
  const key = read(path.join(run, 'blind-key.json')), jobs = [], files = new Set([
    path.join(run, 'frozen.json'), path.join(run, 'blind-key.json'), path.join(run, goldFreeze), guide,
    path.join(ROOT, 'meaning-units-v3.2.json'), path.join(ROOT, 'score.cjs'), path.join(ROOT, 'jev.cjs'), __filename,
  ]);
  for (const row of rows.filter(row => row.arm === arm)) {
    const sessionFile = path.join(run, row.session), session = read(sessionFile);
    const id = Object.keys(key.sessions).find(id => key.sessions[id].session === row.session);
    files.add(sessionFile); files.add(path.resolve(run, goldDir, id + '.json'));
    for (const step of session.learners) {
      const message = session.transcript.find(m => m.id === step.message_id);
      const items = selected.arm.kps[session.scenario].map(area_text => ({ area_text }));
      const states = row.classifier.filter(c => c.parent === step.message_id);
      if (!message || states.length !== items.length || states.some((s, i) => s.kp !== i + 1)) throw new Error('Calibration gold KP mismatch');
      jobs.push({ id: id + '-' + step.message_id, session: row.session, message_id: step.message_id,
        gold: states.map(s => s.expected), baseline: states.map(s => s.predicted),
        request: jev.buildRequest({ scenario: session.scenario, post: session.post, history: session.transcript, message, items, jev_rules: 'v3.2' }, model) });
    }
  }
  if (!jobs.length) throw new Error('Empty calibration dataset');
  return { standard: 'v3.2', arm, frozen_sha256: frozen.fingerprint, sessions: rows.filter(r => r.arm === arm).length,
    pre_learner_error_sessions: rows.filter(r => r.arm === arm && r.learner_turns === 0).length,
    jobs, files: [...files].map(hashFile) };
}
function selectThresholds(rows) {
  if (!rows.length || rows.some(r => !Number.isFinite(r.p) || r.p < 0 || r.p > 1 || !STATES.includes(r.expected) || ![...STATES, 'needs_review', 'error'].includes(r.baseline))) throw new Error('Invalid calibration rows');
  const baselineFalse = rows.filter(r => r.baseline === 'covered' && r.expected !== 'covered').length;
  const baselineCorrect = rows.filter(r => r.baseline === r.expected).length;
  // Observed probabilities plus endpoints enumerate every attainable three-state partition.
  // Prefix counts keep the full joint sweep quadratic in distinct probabilities, not cubic in rows.
  const candidates = [...new Set([0, 1, ...rows.map(r => r.p)])].sort((a, b) => a - b);
  const below = candidates.map(t => Object.fromEntries(STATES.map(state => [state, rows.filter(r => r.p < t && r.expected === state).length])));
  const total = Object.fromEntries(STATES.map(state => [state, rows.filter(r => r.expected === state).length]));
  const sweep = [];
  let best = null;
  for (let cov = 0; cov < candidates.length; cov++) for (let part = 0; part <= cov; part++) {
    const thresholds = { T_cov: candidates[cov], T_part: candidates[part] };
    const correct = below[part].pending + below[cov].partially_covered - below[part].partially_covered + total.covered - below[cov].covered;
    const falseCovered = total.pending + total.partially_covered - below[cov].pending - below[cov].partially_covered;
    const missedCovered = below[cov].covered;
    const entry = { ...thresholds, n: rows.length, correct, accuracy: correct / rows.length,
      false_covered: falseCovered, missed_covered: missedCovered, feasible: falseCovered <= baselineFalse };
    sweep.push(entry);
    if (entry.feasible && (!best || correct > best.correct || correct === best.correct &&
      (entry.T_cov > best.T_cov || entry.T_cov === best.T_cov && entry.T_part > best.T_part))) best = entry;
  }
  return { status: best ? 'calibrated' : 'blocked', ...(best || { blocker: 'No threshold pair satisfies baseline false-Covered constraint.' }),
    standard: 'v3.2', baseline: { n: rows.length, correct: baselineCorrect, accuracy: baselineCorrect / rows.length, false_covered: baselineFalse },
    selection_rule: 'Joint maximum 3-state accuracy on all turn/KP rows, subject to false-Covered count <= baseline on these same rows; all observed probabilities plus 0 and 1, inclusive thresholds; ties prefer higher T_cov then higher T_part. No held-out accuracy claim.',
    sweep };
}
async function calibrate(options = {}) {
  const workers = Number(options.workers ?? 25);
  if (!Number.isInteger(workers) || workers < 1 || workers > 25) throw new Error('num-workers must be 1..25');
  if (!['prepare', 'run'].includes(options.command || 'prepare')) throw new Error('Use prepare or run');
  const model = options.model, endpoint = options.endpoint;
  if (!model || typeof endpoint !== 'string' || !endpoint.startsWith('https://')) throw new Error('Explicit model and HTTPS endpoint required');
  const raw = path.resolve(options.raw || path.join(ROOT, 'raw/calibration-jev-v32'));
  const target = path.resolve(options.output || path.join(ROOT, 'jev-thresholds-v32.json'));
  const data = dataset(options), identity = { standard: 'v3.2', model, endpoint, arm: data.arm, files: data.files, frozen_sha256: data.frozen_sha256 };
  const manifest = { purpose: 'Frozen v3.2 calibration requests, per-turn gold/baseline states and provenance.', identity, ...data };
  const manifestFile = path.join(raw, 'manifest.json');
  if (fs.existsSync(manifestFile) && JSON.stringify(read(manifestFile)) !== JSON.stringify(manifest)) throw new Error('Calibration input drift; use a new raw directory');
  save(manifestFile, manifest);
  if ((options.command || 'prepare') === 'prepare') return { status: 'prepared', manifest: manifestFile, requests: data.jobs.length, provider_calls: 0 };
  const live = options.live === true;
  const invoke = live ? (options.invoke || jev.callJev) : async () => { throw new Error('Offline calibration cannot call a provider'); };
  const limit = limiter(workers), rows = [], failures = [], missing = [];
  const log = options.log || console.log;
  let cursor = 0, completed = 0;
  await Promise.all(Array.from({ length: Math.min(workers, data.jobs.length) }, async () => {
    while (cursor < data.jobs.length) {
      const job = data.jobs[cursor++], file = path.join(raw, job.id + '.calls.json');
      const receipt = fs.existsSync(file) ? read(file) : null;
      if (!live && !receipt?.calls?.length) { missing.push(job.id); continue; }
      if (!live && receipt.calls.some(c => !c.completed)) { missing.push(job.id); continue; }
      const call = journalCall(file, { ...identity, job: job.id }, invoke, limit);
      const result = await call(job.request, 'jev', { model, endpoint, timeout_ms: 90000 });
      try {
        const probabilities = jev.probabilities(result, job.gold.length);
        rows.push(...probabilities.map((p, i) => ({ job: job.id, kp: i + 1, p, expected: job.gold[i], baseline: job.baseline[i] })));
      } catch (error) { failures.push({ job: job.id, error: error.message }); }
      log(`[${++completed}/${data.jobs.length}] ${job.id}: ${result.error || 'received'}`);
    }
  }));
  const receipts = data.jobs.map(j => path.join(raw, j.id + '.calls.json')).filter(f => fs.existsSync(f));
  rows.sort((a, b) => a.job.localeCompare(b.job) || a.kp - b.kp);
  const resultFile = path.join(raw, 'results.json');
  const previousPeak = fs.existsSync(resultFile) ? read(resultFile).peak_concurrency : 0;
  const report = { purpose: 'Full per-turn probability, gold and baseline pairs; resumable request/response receipts retained beside this report.',
    standard: 'v3.2', identity, intended_calls: data.jobs.length, completed, peak_concurrency: Math.max(previousPeak, limit.peak()),
    calls_used: receipts.reduce((n, f) => n + read(f).calls.reduce((s, c) => s + c.attempts.length, 0), 0),
    failures, missing, rows, receipts: receipts.map(hashFile) };
  save(resultFile, report);
  if (missing.length || failures.length) return { status: 'incomplete', report: resultFile, missing: missing.length, failures: failures.length, provider_calls_this_run: live ? null : 0 };
  const thresholds = { purpose: 'Development-data v3.2 Jev calibration; thresholds are shared by Jev-only and hybrid arms.',
    ...selectThresholds(rows), jev_model_version: model, endpoint, n_turns: data.jobs.length,
    returned_model_versions: [...new Set(receipts.flatMap(f => read(f).calls.map(c => c.result?.payload?.model).filter(Boolean)))],
    calibration_files: [...data.files, ...report.receipts, hashFile(resultFile), hashFile(manifestFile)] };
  if (fs.existsSync(target) && read(target).status === 'calibrated' && JSON.stringify(read(target)) !== JSON.stringify(thresholds)) throw new Error('Thresholds already frozen; use a new output path');
  save(target, thresholds);
  return { status: thresholds.status, output: target, T_cov: thresholds.T_cov, T_part: thresholds.T_part, sweep_pairs: thresholds.sweep.length, calls_used: report.calls_used };
}
module.exports = { dataset, selectThresholds, calibrate };
if (require.main === module) {
  const [command = 'prepare', ...args] = process.argv.slice(2), options = { command };
  const names = { '--run-dir': 'run', '--arm': 'arm', '--gold-dir': 'goldDir', '--gold-freeze': 'goldFreeze', '--model': 'model', '--endpoint': 'endpoint', '--raw-dir': 'raw', '--output': 'output', '--num-workers': 'workers', '--live': 'live' };
  if (args.length % 2) throw new Error('Expected --name value pairs');
  for (let i = 0; i < args.length; i += 2) {
    if (!names[args[i]] || names[args[i]] in options) throw new Error('Unsupported/duplicate calibration option');
    options[names[args[i]]] = args[i + 1];
  }
  if (options.live !== undefined && !['true', 'false'].includes(options.live)) throw new Error('--live must be true or false');
  options.live = options.live === 'true';
  calibrate(options).then(result => { console.log(JSON.stringify(result)); if (['blocked', 'incomplete'].includes(result.status)) process.exitCode = 1; })
    .catch(error => { console.error(error.stack); process.exitCode = 1; });
}
