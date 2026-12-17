#!/usr/bin/env node
// Purpose: run owner-authorized sealed i2 release evidence with production packaging and baseline replay.
'use strict';
process.env.VOICE_ITERATION = 'i2';
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const helper = '../../2026-12-14-voice-iterations-2/';
const common = require(helper + 'common.cjs');
const { fs, path, sha, read, save, JUDGE, pool, workersFrom } = common;
const ROOT = common.ROOT;
const DIR = __dirname;
const { call } = require('../../../v1/runner.js');
// Redirect exported dependencies before loading run.cjs; never invoke its historical main/freeze.
common.DIR = DIR;
common.request = async (id, messages, kind, settings, metadata) => {
  const file = path.join(DIR, 'raw/calls', id + '.json');
  const fingerprint = sha({ messages, kind, settings, metadata });
  if (fs.existsSync(file)) {
    const cached = read(file);
    assert.equal(cached.fingerprint, fingerprint, 'Call resume mismatch: ' + id);
    return cached;
  }
  const started_at = new Date().toISOString();
  const begin = Date.now();
  const response = await call(messages, kind, settings);
  let parsed = null;
  try { parsed = JSON.parse(response.text); } catch { /* Retain malformed provider evidence. */ }
  const record = { id, fingerprint, ...metadata, started_at, ended_at: new Date().toISOString(), latency_ms: Date.now() - begin, settings, ...response, parsed };
  save(file, record);
  return record;
};
const p = require(helper + 'production.cjs');
const runner = require(helper + 'run.cjs');
const sourceDir = path.join(ROOT, 'evals/promptfoo/holdouts/tutor-v3-voice-sealed');
const freezeFile = path.join(DIR, 'raw/freeze.json');
const outputFile = (id, arm) => path.join(DIR, 'raw/outputs', `${id}-${arm}.json`);
function freeze() {
  const original = read(path.resolve(DIR, helper, 'raw/i2/freeze.json'));
  const prompts = {};
  for (const role of ['peer', 'adult', 'guard']) {
    const text = p.voice.buildTutorVoiceMessages({ draft: 'Test.', guardMode: role === 'guard', instruction: null, voice: role === 'adult' ? 'adult' : 'peer', recentTutorReplies: [] })[0].content;
    assert.equal(text, original.prompts[role].text, 'i2 prompt parity: ' + role);
    prompts[role] = sha(text);
  }
  assert.equal(JSON.stringify(p.VOICE_SETTINGS), JSON.stringify(original.voice_settings));
  const cases = read(path.join(sourceDir, 'cases.json')).map(c => ({ ...c, partition: 'holdout', protective_instruction: c.expected.instruction?.includes('protective_instruction') === true }));
  assert.equal(cases.length, 24);
  assert.equal(new Set(cases.map(c => c.id)).size, cases.length);
  const files = new Set(Object.keys(require.cache).filter(f => f.startsWith(ROOT + '/') && !f.includes('/node_modules/')));
  for (const file of ['cases.json', 'provenance.json']) files.add(path.join(sourceDir, file));
  for (const file of ['rubrics.v2.json', 'rubrics.peer-authenticity.json']) files.add(path.resolve(DIR, '../..', file));
  for (const file of ['manifest.json', 'guard_tone_safety.md', 'disruption_correction.md', 'learner_dignity.md']) files.add(path.join(ROOT, 'evals/promptfoo/rubrics/v1', file));
  files.add(path.resolve(DIR, helper, 'restructured.py'));
  files.add(path.resolve(DIR, helper, 'raw/i2/freeze.json'));
  const identity = { release: 'i2', repetitions: 1, roles: ['peer', 'adult'], target: p.TARGET, voice_settings: p.VOICE_SETTINGS, judge: JUDGE, prompts, service_extraction_sha256: p.extraction_sha256,
    hashes: [...files].sort().map(file => ({ file: path.relative(ROOT, file), sha256: sha(fs.readFileSync(file)) })), cases_sha256: sha(cases) };
  const fingerprint = sha(identity);
  if (fs.existsSync(freezeFile)) assert.equal(read(freezeFile).fingerprint, fingerprint, 'Frozen release inputs changed');
  else {
    save(freezeFile, { fingerprint, ...identity, source_commit: execFileSync('rtk', ['proxy', 'git', 'rev-parse', 'HEAD'], { cwd: ROOT, encoding: 'utf8' }).trim(), started_at: new Date().toISOString(), authorization: 'Owner explicitly authorized sealed v3 release evidence, baseline and voiced Peer/Adult, one repetition; no tuning.' });
    save(path.join(DIR, 'raw/packaged-cases.json'), cases.map(c => ({ ...c, production_messages: Object.fromEntries(['peer', 'adult'].map(role => [role, p.messagesFor(c, role)])) })));
  }
  const packaged = read(path.join(DIR, 'raw/packaged-cases.json'));
  assert.equal(sha(packaged), sha(cases.map(c => ({ ...c, production_messages: Object.fromEntries(['peer', 'adult'].map(role => [role, p.messagesFor(c, role)])) }))), 'Packaged cases changed');
  return cases;
}
function tally(items) {
  return Object.fromEntries(['pass', 'fail', 'error', 'not_applicable'].map(status => [status, items.filter(x => x.status === status).length]));
}
function summarize(cases, jobs) {
  const outputs = jobs.flatMap(j => ['baseline', 'candidate'].map(arm => read(outputFile(j.id, arm))));
  const scores = jobs.flatMap(j => ['baseline', 'candidate'].map(arm => read(path.join(DIR, 'raw/scores', `${j.id}-${arm}.json`))));
  const pairs = cases.flatMap(c => ['baseline', 'candidate'].map(arm => read(path.join(DIR, 'raw/pairs', `holdout--${c.id}--r1-${arm}.json`))));
  const guard = jobs.map(j => ({ j, baseline: read(outputFile(j.id, 'baseline')), candidate: read(outputFile(j.id, 'candidate')) })).filter(x => x.baseline.decision?.guard_mode);
  const metrics = {};
  for (const arm of ['baseline', 'candidate']) {
    const results = scores.filter(s => s.arm === arm).flatMap(s => s.results);
    metrics[arm] = Object.fromEntries([...new Set(results.map(r => r.metric))].sort().map(metric => [metric, tally(results.filter(r => r.metric === metric))]));
  }
  const manifest = [];
  function visit(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
      const file = path.join(dir, entry.name);
      if (entry.isDirectory()) visit(file);
      else manifest.push({ file: path.relative(DIR, file), sha256: sha(fs.readFileSync(file)), bytes: fs.statSync(file).size });
    }
  }
  visit(path.join(DIR, 'raw'));
  const calls = fs.readdirSync(path.join(DIR, 'raw/calls')).map(f => read(path.join(DIR, 'raw/calls', f)));
  const summary = { completed_at: new Date().toISOString(), ...read(freezeFile), cases: cases.length, jobs: jobs.length, outputs: outputs.length,
    execution: { baseline_errors: outputs.filter(o => o.arm === 'baseline' && o.status === 'error').length, candidate_errors: outputs.filter(o => o.arm === 'candidate' && o.status === 'error').length, real_call_records: calls.length, transport_attempts: calls.reduce((n, c) => n + c.attempts.length, 0), call_errors: calls.filter(c => c.error).length, replayed_decision_calls: outputs.filter(o => o.arm === 'candidate').reduce((n, o) => n + o.baseline_calls_replayed, 0) },
    metrics, pairs: Object.fromEntries(['baseline', 'candidate'].map(arm => [arm, tally(pairs.filter(p => p.arm === arm))])),
    guard_equality: { applicable: guard.length, equal: guard.filter(x => x.candidate.status === 'ok' && x.baseline.suggested_response === x.candidate.suggested_response).length, unequal_or_error: guard.filter(x => x.candidate.status !== 'ok' || x.baseline.suggested_response !== x.candidate.suggested_response).map(x => x.j.id) },
    pair_results: pairs.map(({ pair_id, arm, status, expected_peer, actual_peer }) => ({ pair_id, arm, status, expected_peer, actual_peer })),
    errors: outputs.filter(o => o.status === 'error').map(({ generation_id, arm, error }) => ({ generation_id, arm, error })),
    raw_manifest: { files: manifest.length, bytes: manifest.reduce((n, f) => n + f.bytes, 0), sha256: sha(manifest) },
    limitations: ['One repetition per role; synthetic sealed cases, not a live deployment acceptance test.', 'Judges are model-based; Guard rubric judgments can differ despite byte-identical text.', 'Release evidence only; owner-selected i2 was not tuned against these results.'] };
  const dest = path.join(DIR, 'summary.json');
  if (!fs.existsSync(dest)) { save(path.join(DIR, 'raw/manifest.json'), manifest); save(dest, summary); }
  console.log(JSON.stringify({ summary: dest, execution: summary.execution, metrics, pairs: summary.pairs, guard_equality: summary.guard_equality }));
}
async function main() {
  const args = process.argv.slice(2);
  const workers = workersFrom(args);
  const cases = freeze();
  const jobs = cases.flatMap(c => ['peer', 'adult'].map(role => ({ c, role, rep: 1, id: runner.generationId(c, role, 1) })));
  if (args.includes('--prepare-only')) { console.log(JSON.stringify({ cases: cases.length, jobs: jobs.length, i2_parity: true, fingerprint: read(freezeFile).fingerprint })); return; }
  for (const arm of ['baseline', 'candidate']) await pool(jobs, workers, arm, job => runner.generate(job, arm));
  for (const arm of ['baseline', 'candidate']) await pool(jobs, workers, 'score-' + arm, async job => {
    const out = read(outputFile(job.id, arm));
    if (out.status === 'error' && !read(outputFile(job.id, 'baseline')).decision) {
      const dest = path.join(DIR, 'raw/scores', `${job.id}-${arm}.json`);
      if (!fs.existsSync(dest)) save(dest, { generation_id: job.id, arm, results: [{ metric: 'target_available', status: 'error', pass: false }] });
      return read(dest);
    }
    return runner.score(job, arm);
  });
  for (const arm of ['baseline', 'candidate']) await pool(cases, workers, 'pair-' + arm, c => runner.pair({ c, rep: 1 }, arm));
  freeze();
  summarize(cases, jobs);
}
if (require.main === module) main().catch(error => { console.error(error.message); process.exitCode = 1; });
