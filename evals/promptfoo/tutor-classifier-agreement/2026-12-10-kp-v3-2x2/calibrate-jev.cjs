#!/usr/bin/env node
// Purpose: resume round-1 v3-aligned Jev calibration and freeze empirical 95-percent-precision bands.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const scorer = require('./score.cjs');
const jev = require('./jev.cjs');
const { save, limiter, journalCall } = require('./transport.cjs');
const ROOT = __dirname, RUN = path.join(ROOT, 'raw/sim/kp-v3-2x2-r1');
const RAW = path.join(ROOT, 'raw/calibration-jev');
const read = file => JSON.parse(fs.readFileSync(file, 'utf8'));
const hash = file => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
function dataset(model, run = RUN) {
  const { frozen, rows } = scorer.loadCohort(run), key = read(path.join(run, 'blind-key.json'));
  const arm = frozen.arms.find(a => a.id === 'v3-aligned'), jobs = [], files = new Set([
    path.join(run, 'frozen.json'), path.join(run, 'blind-key.json'), path.join(run, 'gold-freeze.json'),
    path.join(ROOT, 'kp-v3-2026-12-10.json'), path.join(ROOT, 'meaning-units-v3.json'), path.join(ROOT, 'jev.cjs'), path.join(ROOT, 'score.cjs'), __filename,
  ]);
  for (const row of rows.filter(row => row.arm === 'v3-aligned')) {
    const sessionFile = path.join(run, row.session), session = read(sessionFile);
    const id = Object.keys(key.sessions).find(id => key.sessions[id].session === row.session);
    files.add(sessionFile); files.add(path.join(run, 'labels-gold', id + '.json'));
    for (const step of session.learners) {
      if (step.classification?.error || !step.after) continue;
      const message = session.transcript.find(m => m.id === step.message_id);
      const items = arm.arm.kps[session.scenario].map(area_text => ({ area_text }));
      const gold = row.classifier.filter(c => c.parent === step.message_id).map(c => c.expected === 'covered');
      if (gold.length !== items.length) throw new Error('Calibration gold KP mismatch');
      jobs.push({ id: id + '-' + step.message_id, session: row.session, message_id: step.message_id, gold,
        request: jev.buildRequest({ scenario: session.scenario, post: session.post, history: session.transcript, message, items }, model) });
    }
  }
  return { jobs, files: [...files].map(file => ({ path: path.relative(ROOT, file), sha256: hash(file) })),
    frozen_sha256: frozen.fingerprint, sessions: rows.filter(row => row.arm === 'v3-aligned').length };
}
function band(rows, threshold, high) {
  const selected = rows.filter(row => high ? row.p >= threshold : row.p <= threshold);
  return { threshold, n: selected.length, precision: selected.length ? selected.filter(row => row.complete === high).length / selected.length : null,
    coverage: rows.length ? selected.length / rows.length : 0 };
}
function selectThresholds(rows) {
  if (!rows.length || rows.some(row => typeof row.p !== 'number' || !Number.isFinite(row.p) || row.p < 0 || row.p > 1 || typeof row.complete !== 'boolean')) throw new Error('Invalid calibration rows');
  const candidates = [...new Set([0, 1, ...rows.map(row => row.p)])].sort((a, b) => a - b);
  const high = candidates.map(t => band(rows, t, true)).find(b => b.n && b.precision >= 0.95);
  const low = candidates.map(t => band(rows, t, false)).reverse().find(b => b.n && b.precision >= 0.95);
  const selected = { high: high || band(rows, 0.99, true), low: low || band(rows, 0.01, false),
    fallback_high: !high, fallback_low: !low, rule: 'Smallest/largest qualifying observed probability or endpoint; inclusive bands, nonempty precision >= 0.95; per-band fallback 0.99/0.01.' };
  if (selected.low.threshold >= selected.high.threshold) throw new Error('Calibrated bands overlap; owner decision required');
  return selected;
}
async function run({ workers = 25, calibrationId = null, invoke = jev.callJev, env = jev.loadEnv(), log = console.log } = {}) {
  if (!Number.isInteger(workers) || workers < 1 || workers > 50) throw new Error('num-workers must be 1..50');
  const target = path.join(ROOT, 'hybrid-thresholds.json');
  if (fs.existsSync(target) && read(target).status !== 'blocked') throw new Error('Thresholds already frozen');
  if (calibrationId !== null && !/^[a-zA-Z0-9][a-zA-Z0-9_-]*$/.test(calibrationId)) throw new Error('Invalid calibration-id');
  const raw = calibrationId ? path.join(RAW, calibrationId) : RAW;
  const data = dataset(env.JEV_MODEL), endpoint = env.JEV_BASE_URL.replace(/\/+$/, '') + '/v1/systemone';
  const identity = { arm: 'v3-aligned', round: 'kp-v3-2x2-r1', files: data.files, model: env.JEV_MODEL, endpoint };
  const manifest = { purpose: 'Frozen round-1-only calibration inputs and complete intended call set.', identity, n_calls: data.jobs.length, sessions: data.sessions };
  const manifestFile = path.join(raw, 'manifest.json');
  if (fs.existsSync(manifestFile) && JSON.stringify(read(manifestFile)) !== JSON.stringify(manifest)) throw new Error('Calibration input drift');
  save(manifestFile, manifest);
  const limit = limiter(workers), rows = [], failures = []; let completed = 0, cursor = 0;
  const perform = async job => {
    const file = path.join(raw, job.id + '.calls.json');
    const call = journalCall(file, { ...identity, job: job.id }, invoke, limit);
    const result = await call(job.request, 'jev', { model: env.JEV_MODEL, endpoint, timeout_ms: 90000 });
    try {
      const probabilities = jev.probabilities(result, job.gold.length);
      rows.push(...probabilities.map((p, i) => ({ job: job.id, kp: i + 1, p, complete: job.gold[i] })));
    } catch (error) { failures.push({ job: job.id, error: error.message, attempts: result.attempts }); }
    log(`[${++completed}/${data.jobs.length}] ${job.id}: ${result.error || 'ok'}`);
  };
  // Resolve one real saved calibration turn before dispatching the remaining calls.
  await perform(data.jobs[cursor++]);
  if (!failures.length) await Promise.all(Array.from({ length: Math.min(workers, data.jobs.length - 1) }, async () => {
    while (cursor < data.jobs.length) await perform(data.jobs[cursor++]);
  }));
  const receipts = data.jobs.map(job => path.join(raw, job.id + '.calls.json')).filter(file => fs.existsSync(file));
  const callsUsed = receipts.reduce((n, file) => n + read(file).calls.reduce((sum, call) => sum + call.attempts.length, 0), 0);
  const report = { purpose: 'Jev calibration results and provenance; failed/incomplete calibration never produces frozen thresholds.',
    completed_at: new Date().toISOString(), intended_calls: data.jobs.length, completed_calls: completed, calls_used: callsUsed,
    peak_concurrency: limit.peak(), model: env.JEV_MODEL, endpoint, failures, rows,
    files: [...data.files, ...receipts.map(file => ({ path: path.relative(ROOT, file), sha256: hash(file) }))] };
  save(path.join(raw, 'results.json'), report);
  if (failures.length || completed !== data.jobs.length) throw new Error('Calibration incomplete: ' + JSON.stringify(failures));
  const selected = selectThresholds(rows);
  const thresholds = { purpose: 'Frozen round-1 v3-aligned empirical Jev calibration; no round-2 data used.',
    T_high: selected.high.threshold, T_low: selected.low.threshold, ...selected, n: rows.length, n_turns: data.jobs.length,
    calls_used: callsUsed, jev_model_version: env.JEV_MODEL,
    returned_model_versions: [...new Set(receipts.flatMap(file => read(file).calls.map(c => c.result?.payload?.model).filter(Boolean)))],
    endpoint, calibrated_at: report.completed_at, calibration_files: [...report.files,
      { path: path.relative(ROOT, path.join(raw, 'results.json')), sha256: hash(path.join(raw, 'results.json')) }] };
  save(target, thresholds); return thresholds;
}
module.exports = { dataset, band, selectThresholds, run };
if (require.main === module) {
  const args = process.argv.slice(2);
  const options = {};
  if (args.length % 2) throw new Error('Expected --name value pairs');
  for (let i = 0; i < args.length; i += 2) {
    if (!['--num-workers', '--calibration-id'].includes(args[i]) || args[i] in options) throw new Error('Unsupported/duplicate calibration option');
    options[args[i]] = args[i + 1];
  }
  run({ workers: Number(options['--num-workers'] || 25), calibrationId: options['--calibration-id'] || null })
    .then(result => console.log(JSON.stringify(result, (key, value) => key === 'calibration_files' ? undefined : value, 2)))
    .catch(error => { console.error(error.stack); process.exitCode = 1; });
}
