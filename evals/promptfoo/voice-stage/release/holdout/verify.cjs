#!/usr/bin/env node
// Purpose: verify run.cjs release evidence integrity, production packaging, replay and no-call resume.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { execFileSync } = require('node:child_process');
const sha = x => crypto.createHash('sha256').update(typeof x === 'string' || Buffer.isBuffer(x) ? x : JSON.stringify(x)).digest('hex');
const read = f => JSON.parse(fs.readFileSync(path.join(__dirname, f)));
const summary = read('summary.json');
const manifest = read('raw/manifest.json');
assert.equal(sha(manifest), summary.raw_manifest.sha256);
for (const item of manifest) assert.equal(sha(fs.readFileSync(path.join(__dirname, item.file))), item.sha256, item.file);
const cases = read('raw/packaged-cases.json');
let comparisons = 0;
for (const c of cases) for (const role of ['peer', 'adult']) {
  const id = `holdout--${c.id}--${role}--r1`;
  const baseline = read(`raw/outputs/${id}-baseline.json`);
  const candidate = read(`raw/outputs/${id}-candidate.json`);
  assert.equal(baseline.status, 'ok');
  assert.equal(candidate.status, 'ok');
  assert.deepEqual(read(baseline.calls[0]).request.messages, c.production_messages[role]);
  assert.equal(candidate.baseline_calls_replayed, baseline.calls.length);
  assert.equal(candidate.draft, baseline.draft);
  assert.ok(candidate.calls.every(file => read(file).stage === 'voice'));
  comparisons++;
}
const before = sha(fs.readFileSync(path.join(__dirname, 'summary.json')));
const callsBefore = fs.readdirSync(path.join(__dirname, 'raw/calls')).length;
execFileSync('rtk', ['proxy', 'node', path.join(__dirname, 'run.cjs'), '--num-workers', '6'], { stdio: 'pipe' });
assert.equal(sha(fs.readFileSync(path.join(__dirname, 'summary.json'))), before);
assert.equal(fs.readdirSync(path.join(__dirname, 'raw/calls')).length, callsBefore);
for (const item of manifest) assert.equal(sha(fs.readFileSync(path.join(__dirname, item.file))), item.sha256, 'Resume mutated ' + item.file);
console.log(JSON.stringify({ passed: true, packaged_replay_comparisons: comparisons, verified_raw_files: manifest.length, calls_before: callsBefore, calls_after: callsBefore, resume_new_calls: 0, summary_unchanged: true }));
