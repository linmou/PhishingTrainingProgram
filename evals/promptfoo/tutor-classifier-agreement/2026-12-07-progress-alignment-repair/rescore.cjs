#!/usr/bin/env node
// Re-score immutable comparison receipts with the documented one-label reference correction, without provider calls.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { sha } = require('../2026-12-07-kp-overlap-cooperation/replay.cjs');
const { summarizeReceipts } = require('./replay.cjs');
const DIR = path.join(__dirname, 'raw/comparison-01');
const CORRECTION = { case_id: 'movie-publish-afterwards', point_index: 1, before: 'demonstrated_understanding', after: 'initial_signal' };
function correctedReference(frozen) {
  const corrected = structuredClone(frozen);
  const matches = corrected.cases.filter(c => c.id === CORRECTION.case_id);
  assert.equal(matches.length, 1, 'Correction must identify exactly one case');
  const targets = matches[0].expected.filter(e => e.point_index === CORRECTION.point_index);
  assert.equal(targets.length, 1, 'Correction must identify exactly one point');
  assert.equal(targets[0].event, CORRECTION.before, 'Unexpected original reference');
  targets[0].event = CORRECTION.after;
  const restored = structuredClone(corrected);
  restored.cases.find(c => c.id === CORRECTION.case_id).expected.find(e => e.point_index === CORRECTION.point_index).event = CORRECTION.before;
  assert.deepEqual(restored, frozen, 'Only the specified event label may change');
  return corrected;
}
function buildReport() {
  const inputs = new Map();
  const read = file => { const bytes = fs.readFileSync(file); inputs.set(file, sha(bytes)); return JSON.parse(bytes); };
  const frozen = read(path.join(DIR, 'frozen.json'));
  const identity = { ...frozen }; delete identity.fingerprint;
  assert.equal(sha(identity), frozen.fingerprint, 'Frozen artifact corruption');
  assert.equal(process.version, frozen.runtime.node, 'Use frozen Node version');
  assert.equal(sha(fs.readFileSync(frozen.input.path)), frozen.input.sha256, 'Original input drift');
  inputs.set(frozen.input.path, frozen.input.sha256);
  const manifest = read(path.join(DIR, 'run.json'));
  const original = read(path.join(DIR, 'report.json'));
  const receipts = new Map();
  for (const c of frozen.cases) for (const arm of manifest.arms) for (let rep = 1; rep <= 3; rep++) {
    receipts.set(`${arm}/${rep}/${c.id}`, read(path.join(DIR, arm, `rep${rep}`, `${c.id}.json`)));
  }
  assert.equal(receipts.size, 126, 'All original receipts required');
  const reproduced = summarizeReceipts(frozen, manifest, receipts);
  for (const key of Object.keys(reproduced)) assert.deepEqual(reproduced[key], original[key], `Original score reproduction failed: ${key}`);
  const corrected = correctedReference(frozen);
  const correctionFile = path.join(__dirname, 'REFERENCE-CORRECTION.md');
  inputs.set(correctionFile, sha(fs.readFileSync(correctionFile)));
  const receiptList = [...receipts.values()];
  const report = {
    fingerprint: frozen.fingerprint,
    reference_version: 'post-freeze-one-label-correction',
    correction: { ...CORRECTION, document: 'REFERENCE-CORRECTION.md', sha256: inputs.get(correctionFile) },
    original_report: { path: 'raw/comparison-01/report.json', sha256: inputs.get(path.join(DIR, 'report.json')) },
    frozen_sha256: inputs.get(path.join(DIR, 'frozen.json')),
    corrected_reference_sha256: sha(corrected.cases),
    scorer_sha256: sha(fs.readFileSync(__filename)),
    receipt_hashes: [...inputs].filter(([file]) => /\/(baseline|candidate)\/rep[123]\//.test(file)).map(([file, sha256]) => ({ path: path.relative(__dirname, file), sha256 })),
    execution: { receipts: receipts.size, additional_provider_calls: 0, arms: Object.fromEntries(manifest.arms.map(arm => {
      const selected = receiptList.filter(r => r.arm === arm);
      return [arm, { receipts: selected.length, failed_executions: selected.filter(r => r.classification.error).length, provider_calls: selected.reduce((n, r) => n + r.classification.calls.length, 0) }];
    })) },
    ...summarizeReceipts(corrected, manifest, receipts),
    limitations: [...frozen.limitations, 'One reference label corrected after execution began; predictions and positive-control membership unchanged.'],
  };
  for (const [file, hash] of inputs) assert.equal(sha(fs.readFileSync(file)), hash, `Input mutated: ${file}`);
  return report;
}
function selfTest() {
  // Tests rescore.cjs correction scope, malformed references, original receipt reproduction and write-once evidence.
  const frozen = JSON.parse(fs.readFileSync(path.join(DIR, 'frozen.json')));
  const before = sha(frozen);
  const corrected = correctedReference(frozen);
  assert.equal(sha(frozen), before);
  assert.notEqual(sha(corrected), before);
  assert.throws(() => correctedReference(corrected), /Unexpected original reference/);
  const missing = structuredClone(frozen); missing.cases = missing.cases.filter(c => c.id !== CORRECTION.case_id);
  assert.throws(() => correctedReference(missing), /exactly one case/);
  const duplicate = structuredClone(frozen); duplicate.cases.push(duplicate.cases.find(c => c.id === CORRECTION.case_id));
  assert.throws(() => correctedReference(duplicate), /exactly one case/);
  const report = buildReport();
  const output = path.join(DIR, 'corrected-report.json');
  if (fs.existsSync(output)) {
    const bytes = fs.readFileSync(output);
    assert.deepEqual(JSON.parse(bytes), report, 'Deterministic report mismatch');
    assert.throws(() => fs.writeFileSync(output, 'must not overwrite', { flag: 'wx' }), { code: 'EEXIST' });
    assert.equal(sha(fs.readFileSync(output)), sha(bytes));
  }
  return { passed: true, checks: ['single-label-only', 'original-unchanged', 'wrong-label-rejected', 'missing-case-rejected', 'duplicate-case-rejected', 'original-score-reproduced', '126-receipts-unchanged', 'deterministic-write-once-report'] };
}
if (require.main === module) {
  if (process.argv[2] === '--test') console.log(JSON.stringify(selfTest()));
  else {
    assert.equal(process.argv.length, 2, 'Usage: node rescore.cjs [--test]');
    const result = buildReport();
    const output = path.join(DIR, 'corrected-report.json');
    fs.writeFileSync(output, JSON.stringify(result, null, 2) + '\n', { flag: 'wx' });
    console.log(JSON.stringify({ output, sha256: sha(fs.readFileSync(output)), execution: result.execution, gates: result.gates }));
  }
}
module.exports = { correctedReference, buildReport, selfTest };
