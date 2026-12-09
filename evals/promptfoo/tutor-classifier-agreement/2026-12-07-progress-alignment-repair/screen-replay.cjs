#!/usr/bin/env node
// Purpose: run one bounded six-case prompt screen against immutable saved baseline receipts.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const model = require('./model-replay.cjs');
const legacy = require('../2026-12-07-kp-overlap-cooperation/replay.cjs');
const { call: providerCall } = require('../../v1/runner.js');
const EXP = __dirname, ROOT = path.resolve(EXP, '../../../..'), { sha } = legacy;
const IDS = ['itunes-bare-no', 'movie-publish-afterwards', 'location-photo-check', 'phone-exposed-information', 'location-private-invitation', 'account-sender-check'];
const CAP = 36;
const read = file => JSON.parse(fs.readFileSync(file, 'utf8'));
function hash(value, field = 'fingerprint') { const copy = { ...value }; delete copy[field]; return sha(copy); }
function save(file, value) { fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, JSON.stringify(value, null, 2) + '\n', { flag: 'wx' }); }
function rawPath(file) { const p = path.resolve(file); if (!p.startsWith(path.join(EXP, 'raw') + path.sep)) throw new Error('Evidence must stay in experiment raw/'); return p; }
function patchSnapshot(snapshot, patch) {
  const edits = patch.replacements || (patch.anchor && patch.insert ? [{ old: patch.anchor, new: patch.insert + patch.anchor }] : [patch]), result = structuredClone(snapshot);
  if (!Array.isArray(edits) || !edits.length) throw new Error('Empty patch');
  const file = result.files.find(f => f.name === 'src/services/learningAnalysisPrompt.ts');
  if (!file) throw new Error('Missing prompt source');
  const marker = 'export const TRANSFER_ANALYSIS_SYSTEM_PROMPT = `', start = file.content.indexOf(marker), end = file.content.indexOf('`;', start);
  if (start < 0 || end < start) throw new Error('Missing prompt literal');
  let literal = file.content.slice(start + marker.length, end);
  for (const edit of edits) {
    if (typeof edit.old !== 'string' || typeof edit.new !== 'string' || !edit.old || !edit.new || edit.old === edit.new || /`|\$\{/.test(edit.new) || literal.split(edit.old).length !== 2) throw new Error('Patch must uniquely replace text inside prompt literal');
    literal = literal.replace(edit.old, edit.new);
  }
  file.content = file.content.slice(0, start + marker.length) + literal + file.content.slice(end); return result;
}
function freeze(options) {
  const sourceFile = rawPath(options.source), source = read(sourceFile); model.validateFrozen(source);
  const patchFile = path.resolve(options.patch), patch = read(patchFile), candidate = patchSnapshot(source.arms.candidate, patch);
  const cases = IDS.map(id => { const c = source.cases.find(c => c.id === id); if (!c) throw new Error('Missing fixed screen case: ' + id); return c; });
  const baseline = cases.map(c => {
    const file = path.join(path.dirname(sourceFile), 'candidate/rep1', c.id + '.json'), receipt = read(file);
    model.validateReceipt(receipt, source, c, 'candidate', 1);
    return { case_id: c.id, path: file, sha256: sha(fs.readFileSync(file)), receipt };
  });
  const out = rawPath(options.out);
  if (fs.existsSync(out) || path.dirname(out) === path.dirname(sourceFile)) throw new Error('Screen requires separate new directory');
  const files = [sourceFile, patchFile, path.resolve(options.plan), path.resolve(options.review), __filename, path.join(EXP, 'screen-replay.test.cjs'), path.join(EXP, 'model-replay.cjs')];
  const frozen = { version: 1, created_at: new Date().toISOString(), runtime: process.version, source_fingerprint: source.fingerprint,
    cases, cases_sha256: sha(cases), baseline, patch, arms: { candidate }, prompt_bundle_sha256: sha(candidate), baseline_prompt_bundle_sha256: sha(source.arms.candidate),
    arm_settings: { candidate: source.arm_settings.candidate }, dependencies: source.dependencies,
    artifacts: files.map(file => ({ path: file, sha256: sha(fs.readFileSync(file)) })), repetitions: 1, provider_call_cap: CAP,
    limitations: ['One-repetition six-case targeted screen, not formal three-repetition acceptance.', 'Baseline reuses earlier model-01 candidate repetition1; temporal provider variation is uncontrolled.', 'Only the frozen prompt literal changes; full inventories, histories, model and inference settings stay fixed.', 'Reservation files conservatively count interrupted calls; the36-call cap includes every candidate attempt across resumes.', 'No baseline API calls; successful screening cannot establish production readiness.'] };
  frozen.fingerprint = hash(frozen); save(out, frozen);
  return { frozen: out, fingerprint: frozen.fingerprint, cases: cases.length, initial_provider_requests: 18, provider_call_cap: CAP, baseline_api_calls: 0 };
}
function validateFrozen(frozen) {
  if (hash(frozen) !== frozen.fingerprint || frozen.runtime !== process.version || frozen.provider_call_cap !== CAP || frozen.repetitions !== 1 || sha(frozen.cases.map(c => c.id)) !== sha(IDS)) throw new Error('Frozen screen identity/runtime mismatch');
  for (const artifact of [...frozen.artifacts, ...frozen.baseline]) if (sha(fs.readFileSync(artifact.path)) !== artifact.sha256) throw new Error('Frozen screen artifact drift: ' + artifact.path);
  for (const dependency of frozen.dependencies) if (sha(fs.readFileSync(path.join(ROOT, dependency.path))) !== dependency.sha256) throw new Error('Frozen dependency drift: ' + dependency.path);
  if (sha(frozen.arms.candidate) !== frozen.prompt_bundle_sha256 || sha(frozen.cases) !== frozen.cases_sha256) throw new Error('Prompt/case drift');
}
function budgetCall(frozen, dir, call) {
  return async (messages, kind, settings) => {
    const request = { messages, kind, settings }; let reservation, slot;
    for (slot = 1; slot <= frozen.provider_call_cap; slot++) {
      reservation = { fingerprint: frozen.fingerprint, slot, reserved_at: new Date().toISOString(), request };
      reservation.sha256 = hash(reservation, 'sha256');
      const file = path.join(dir, 'provider-attempts', `${slot}.request.json`);
      try { save(file, reservation); break; }
      catch (error) {
        if (error.code !== 'EEXIST') throw error;
        const old = read(file);
        if (old.fingerprint !== frozen.fingerprint || old.slot !== slot || old.sha256 !== hash(old, 'sha256')) throw new Error('Budget reservation drift');
      }
    }
    if (slot > frozen.provider_call_cap) return { text: '', payload: null, error: 'SCREEN_PROVIDER_CALL_CAP_EXHAUSTED' };
    let result;
    try { result = await call(messages, kind, settings); }
    catch (error) { result = { text: '', payload: null, error: String(error.message || error) }; }
    const evidence = { fingerprint: frozen.fingerprint, slot, request_sha256: reservation.sha256, completed_at: new Date().toISOString(), result };
    evidence.sha256 = hash(evidence, 'sha256'); save(path.join(dir, 'provider-attempts', `${slot}.response.json`), evidence);
    return result;
  };
}
function budgetUsage(frozen, dir) {
  let reserved = 0, completed = 0;
  for (let slot = 1; slot <= CAP; slot++) {
    const requestFile = path.join(dir, 'provider-attempts', `${slot}.request.json`), responseFile = path.join(dir, 'provider-attempts', `${slot}.response.json`);
    if (!fs.existsSync(requestFile)) { if (fs.existsSync(responseFile)) throw new Error('Orphan budget response'); continue; }
    const request = read(requestFile);
    if (request.fingerprint !== frozen.fingerprint || request.slot !== slot || request.sha256 !== hash(request, 'sha256')) throw new Error('Budget reservation drift');
    reserved++;
    if (fs.existsSync(responseFile)) {
      const response = read(responseFile);
      if (response.fingerprint !== frozen.fingerprint || response.slot !== slot || response.request_sha256 !== request.sha256 || response.sha256 !== hash(response, 'sha256')) throw new Error('Budget response drift');
      completed++;
    }
  }
  return { reserved_provider_calls: reserved, completed_provider_calls: completed, dispatch_uncertain_calls: reserved - completed, remaining_provider_calls: CAP - reserved };
}
async function run(options, call = providerCall, log = line => process.stderr.write(line + '\n')) {
  const file = rawPath(options.frozen), frozen = read(file); validateFrozen(frozen);
  if (call === providerCall && legacy.endpoint() !== frozen.arm_settings.candidate.endpoint) throw new Error('Provider endpoint drift');
  const workers = Number(options['num-workers']); if (!Number.isInteger(workers) || workers < 1) throw new Error('Positive num-workers required');
  const dir = path.dirname(file), manifest = { fingerprint: frozen.fingerprint, repetitions: 1, provider_call_cap: CAP, case_ids: IDS }, manifestFile = path.join(dir, 'run.json');
  if (fs.existsSync(manifestFile)) { if (sha(read(manifestFile)) !== sha(manifest)) throw new Error('Resume manifest drift'); } else save(manifestFile, manifest);
  budgetUsage(frozen, dir);
  const bounded = budgetCall(frozen, dir, call); let cursor = 0, count = 0, reused = 0;
  await Promise.all(Array.from({ length: Math.min(workers, frozen.cases.length) }, async () => {
    while (cursor < frozen.cases.length) {
      const c = frozen.cases[cursor++], output = path.join(dir, 'candidate', c.id + '.json');
      if (fs.existsSync(output)) { model.validateReceipt(read(output), frozen, c, 'candidate', 1); reused++; }
      else save(output, await model.execute(frozen, c, 'candidate', 1, bounded));
      log(`[${++count}/${frozen.cases.length}] ${c.id}`);
    }
  }));
  return { jobs: frozen.cases.length, reused, ...budgetUsage(frozen, dir) };
}
function summarize(frozen, receipts) {
  const rows = [];
  for (const c of frozen.cases) {
    const baseline = frozen.baseline.find(b => b.case_id === c.id).receipt, candidate = receipts.get(c.id);
    if (candidate) model.validateReceipt(candidate, frozen, c, 'candidate', 1);
    for (const e of c.expected) rows.push({ case_id: c.id, point_index: e.point_index, expected: e.event, baseline: baseline.events[e.point_index], candidate: candidate?.events[e.point_index] || 'error' });
  }
  const covered = event => ['demonstrated_understanding', 'spontaneous_transfer'].includes(event);
  const metrics = arm => ({ correct: rows.filter(r => r[arm] === r.expected).length, total: rows.length,
    false_covered: rows.filter(r => covered(r[arm]) && !covered(r.expected)).length, missed_covered: rows.filter(r => covered(r.expected) && !covered(r[arm])).length,
    errors: rows.filter(r => r[arm] === 'error').length });
  const paired_errors = rows.filter(r => r.baseline !== r.expected || r.candidate !== r.expected).map(r => ({ ...r, change: r.baseline === r.expected ? 'regression' : r.candidate === r.expected ? 'improvement' : 'unresolved' }));
  return { baseline: metrics('baseline'), candidate: metrics('candidate'), paired_errors, rows, missing_cases: frozen.cases.filter(c => !receipts.has(c.id)).map(c => c.id), formal_acceptance: false };
}
function report(options) {
  const file = rawPath(options.frozen), frozen = read(file); validateFrozen(frozen);
  const dir = path.dirname(file), receipts = new Map();
  for (const c of frozen.cases) { const file = path.join(dir, 'candidate', c.id + '.json'); if (fs.existsSync(file)) receipts.set(c.id, read(file)); }
  const result = { fingerprint: frozen.fingerprint, created_at: new Date().toISOString(), ...summarize(frozen, receipts), ...budgetUsage(frozen, dir), limitations: frozen.limitations };
  save(rawPath(options.out), result); return result;
}
async function main() {
  const [command, ...args] = process.argv.slice(2), options = {};
  if (args.length % 2) throw new Error('Expected --name value pairs');
  for (let i = 0; i < args.length; i += 2) { if (!args[i].startsWith('--') || args[i + 1].startsWith('--')) throw new Error('Expected --name value pairs'); options[args[i].slice(2)] = args[i + 1]; }
  const actions = { freeze, run, report }, allowed = { freeze: ['source', 'patch', 'plan', 'review', 'out'], run: ['frozen', 'num-workers'], report: ['frozen', 'out'] };
  if (!actions[command] || Object.keys(options).some(k => !allowed[command].includes(k))) throw new Error('Unknown command or option');
  console.log(JSON.stringify(await actions[command](options)));
}
module.exports = { IDS, patchSnapshot, freeze, validateFrozen, budgetCall, budgetUsage, run, summarize, report };
if (require.main === module) main().catch(error => { console.error(error.message); process.exitCode = 1; });
