#!/usr/bin/env node
// Purpose: expose the frozen real classifier screen to AutoSciLab with durable seven-query/126-call limits.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const screen = require('../screen-replay.cjs');
const model = require('../model-replay.cjs');
const legacy = require('../../2026-12-07-kp-overlap-cooperation/replay.cjs');
const { call: providerCall } = require('../../../v1/runner.js');
const EXP = path.resolve(__dirname, '..');
const RAW = path.join(EXP, 'raw/autoscilab-01');
const ROOT = path.resolve(EXP, '../../../..');
const read = file => JSON.parse(fs.readFileSync(file, 'utf8'));
const { sha } = legacy;
const covered = value => ['demonstrated_understanding', 'spontaneous_transfer'].includes(value);
function save(file, value) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(value, null, 2) + '\n', { flag: 'wx' });
}
function digest(value) { const copy = { ...value }; delete copy.fingerprint; return sha(copy); }
function snapshot(source, inputs, rules) {
  if (Object.keys(inputs).sort().join(',') !== 'attribution,requirements' || Object.values(inputs).some(v => v !== 0 && v !== 1)) throw new Error('Invalid intervention inputs');
  const insert = (inputs.attribution ? rules.attribution : '') + (inputs.requirements ? rules.requirements : '');
  return insert ? screen.patchSnapshot(source, { old: rules.anchor, new: insert + rules.anchor }) : structuredClone(source);
}
function freeze() {
  const sourceFile = path.join(EXP, 'raw/model-01/frozen.json');
  const source = read(sourceFile); model.validateFrozen(source);
  const paths = [sourceFile, __filename, path.join(__dirname, 'oracle.test.cjs'), path.join(__dirname, 'environment.json'), path.join(__dirname, 'interventions.json'), path.join(__dirname, 'PLAN.md'), path.join(__dirname, 'REVIEW.md'), path.join(EXP, 'model-replay.cjs'), path.join(EXP, 'screen-replay.cjs')];
  const frozen = { created_at: new Date().toISOString(), runtime: process.version, source_file: sourceFile, source_fingerprint: source.fingerprint,
    inputs: read(path.join(__dirname, 'interventions.json')), source_arm: source.arms.candidate, settings: source.arm_settings.candidate,
    cases: screen.IDS.map(id => source.cases.find(c => c.id === id)), dependencies: source.dependencies,
    provider_call_cap: 126, query_cap: 7, query_call_cap: 36,
    artifacts: paths.map(file => ({ path: file, sha256: sha(fs.readFileSync(file)) })) };
  frozen.fingerprint = digest(frozen); save(path.join(RAW, 'frozen.json'), frozen);
  return { fingerprint: frozen.fingerprint, cases: frozen.cases.length, provider_call_cap: 126, query_cap: 7 };
}
function validate(frozen) {
  if (digest(frozen) !== frozen.fingerprint || frozen.runtime !== process.version || frozen.provider_call_cap !== 126 || frozen.query_cap !== 7 || frozen.query_call_cap !== 36) throw new Error('Frozen identity/runtime/budget drift');
  for (const file of frozen.artifacts) if (sha(fs.readFileSync(file.path)) !== file.sha256) throw new Error('Artifact drift: ' + file.path);
  for (const file of frozen.dependencies) if (sha(fs.readFileSync(path.join(ROOT, file.path))) !== file.sha256) throw new Error('Dependency drift: ' + file.path);
}
function reserve(file, request) {
  try { save(file, request); return true; }
  catch (error) { if (error.code !== 'EEXIST') throw error; return false; }
}
function boundedCall(frozen, query, dir, provider) {
  return async (messages, kind, settings) => {
    const request = { fingerprint: frozen.fingerprint, query, reserved_at: new Date().toISOString(), messages, kind, settings };
    let localSlot = 1;
    while (localSlot <= frozen.query_call_cap && !reserve(path.join(dir, 'attempts', `${localSlot}.request.json`), request)) localSlot++;
    if (localSlot > frozen.query_call_cap) return { text: '', payload: null, error: 'QUERY_CALL_CAP_EXHAUSTED' };
    let globalSlot = 1;
    while (globalSlot <= frozen.provider_call_cap && !reserve(path.join(RAW, 'attempts', `${globalSlot}.request.json`), { ...request, local_slot: localSlot })) globalSlot++;
    if (globalSlot > frozen.provider_call_cap) return { text: '', payload: null, error: 'BATCH_CALL_CAP_EXHAUSTED' };
    let result;
    try { result = await provider(messages, kind, settings); }
    catch (error) { result = { text: '', payload: null, error: String(error.message || error) }; }
    const response = { fingerprint: frozen.fingerprint, query, local_slot: localSlot, global_slot: globalSlot, completed_at: new Date().toISOString(), result };
    response.sha256 = sha(response);
    save(path.join(RAW, 'attempts', `${globalSlot}.response.json`), response);
    save(path.join(dir, 'attempts', `${localSlot}.response.json`), response);
    return result;
  };
}
function summarize(cases, receipts) {
  const rows = [];
  for (const c of cases) for (const e of c.expected) {
    const r = receipts.get(c.id);
    rows.push({ case_id: c.id, point_index: e.point_index, expected: e.event, actual: r?.events[e.point_index] || 'error',
      members: [0, 1, 2].map(i => r?.members?.[i]?.[e.point_index] || 'error') });
  }
  const correct = rows.filter(r => r.actual === r.expected).length;
  const falseCredit = rows.filter(r => covered(r.actual) && !covered(r.expected)).length;
  const missed = rows.filter(r => covered(r.expected) && !covered(r.actual)).length;
  const invalid = rows.filter(r => r.actual === 'error').length;
  const memberFalse = rows.reduce((n, r) => n + r.members.filter(m => covered(m) && !covered(r.expected)).length, 0);
  const memberInvalid = rows.reduce((n, r) => n + r.members.filter(m => m === 'error').length, 0);
  return { correct, total: rows.length, false_credit: falseCredit, missed_credit: missed, invalid, member_false_credit: memberFalse, member_invalid: memberInvalid,
    screen_passed: correct === rows.length && memberFalse === 0 && memberInvalid === 0, rows,
    observables: { error_rate: (rows.length - correct) / rows.length, false_credit_rate: falseCredit / rows.length, missed_credit_rate: missed / rows.length, invalid_rate: invalid / rows.length, member_false_credit_rate: memberFalse / (rows.length * 3) } };
}
async function run(inputs, provider = providerCall) {
  const frozen = read(path.join(RAW, 'frozen.json')); validate(frozen);
  if (provider === providerCall && legacy.endpoint() !== frozen.settings.endpoint) throw new Error('Endpoint drift');
  const observations = read(path.join(RAW, 'engine/observations.json'));
  const query = observations.length + 1;
  if (query > frozen.query_cap) throw new Error('QUERY_BUDGET_EXHAUSTED');
  const candidate = snapshot(frozen.source_arm, inputs, frozen.inputs);
  const dir = path.join(RAW, `query-${query}`);
  const manifest = { version: 1, query, inputs, fingerprint: frozen.fingerprint, prompt_bundle_sha256: sha(candidate) };
  const manifestPath = path.join(dir, 'manifest.json');
  if (fs.existsSync(manifestPath)) { if (sha(read(manifestPath)) !== sha(manifest)) throw new Error('Resume query/input drift'); }
  else {
    const attempts = path.join(RAW, 'attempts');
    const spent = fs.existsSync(attempts) ? fs.readdirSync(attempts).filter(name => name.endsWith('.request.json')).length : 0;
    if (frozen.provider_call_cap - spent < frozen.query_call_cap) throw new Error('INSUFFICIENT_BUDGET_FOR_COMPLETE_QUERY');
    save(manifestPath, manifest);
  }
  const f = { fingerprint: sha(manifest), arms: { candidate }, arm_settings: { candidate: frozen.settings }, prompt_bundle_sha256: sha(candidate) };
  const receipts = new Map(), call = boundedCall(frozen, query, dir, provider);
  const started = new Date().toISOString();
  const workers = Number(process.env.AUTOSCILAB_NUM_WORKERS || '2');
  if (!Number.isInteger(workers) || workers < 1 || workers > 6) throw new Error('num_workers must be1..6');
  let cursor = 0;
  await Promise.all(Array.from({ length: workers }, async () => {
    while (cursor < frozen.cases.length) {
      const c = frozen.cases[cursor++], file = path.join(dir, c.id + '.json');
      let receipt;
      if (fs.existsSync(file)) { receipt = read(file); model.validateReceipt(receipt, f, c, 'candidate', 1); }
      else { receipt = await model.execute(f, c, 'candidate', 1, call); save(file, receipt); }
      receipts.set(c.id, receipt);
      process.stderr.write(`[query${query} ${receipts.size}/${frozen.cases.length}] ${c.id} error=${receipt.classification.error || 'none'}\n`);
    }
  }));
  const result = summarize(frozen.cases, receipts);
  const report = { ...manifest, started_at: started, completed_at: new Date().toISOString(), ...result, production_ready: false };
  const reportPath = path.join(dir, 'report.json');
  if (fs.existsSync(reportPath)) { if (sha(read(reportPath).observables) !== sha(result.observables)) throw new Error('Report drift'); }
  else save(reportPath, report);
  return { observables: result.observables };
}
module.exports = { snapshot, summarize, run, freeze, boundedCall };
if (require.main === module) {
  Promise.resolve().then(async () => {
    const result = process.argv[2] === 'freeze' ? freeze() : await run(JSON.parse(fs.readFileSync(0, 'utf8')).inputs);
    process.stdout.write(JSON.stringify(result) + '\n');
  }).catch(error => { process.stderr.write(error.stack + '\n'); process.exitCode = 1; });
}
