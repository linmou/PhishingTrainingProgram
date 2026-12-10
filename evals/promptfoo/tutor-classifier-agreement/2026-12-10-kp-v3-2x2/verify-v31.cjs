#!/usr/bin/env node
// Purpose: reproduce all archived v3.1 scores and record byte comparisons with only new provenance metadata normalized.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const score = require('./score.cjs');
const { save } = require('./transport.cjs');
const sha = bytes => crypto.createHash('sha256').update(bytes).digest('hex');
const report = { purpose: 'Check historical score bytes, including 10000-resample confidence intervals, without changing archived scores or gold.',
  normalization: 'New output adds standard and changes scoring_source_sha256. Remove standard and restore only the archived source hash before comparing entire serialized files. Original files remain byte-identical on disk.',
  checks: [] };
for (const run of ['r1', 'r2', 'r3', 'confirm']) {
  const reference = path.join(__dirname, 'results', run === 'r1' ? 'r1-scores-v3.1.json' : 'kp-v3-2x2-' + run + '-scores.json');
  const bytes = fs.readFileSync(reference), previous = JSON.parse(bytes);
  const options = run === 'confirm' ? { goldDir: 'labels-gold-v3.1', goldFreeze: 'gold-freeze-v3.1.json' } : {};
  const actual = score.scoreRun(path.join(__dirname, 'raw/sim/kp-v3-2x2-' + run), 10000, options);
  const output = path.join(__dirname, 'raw/loop2-v31', run + '-scores.json'); save(output, actual);
  const normalized = { ...actual }; delete normalized.standard;
  normalized.scoring_source_sha256 = previous.scoring_source_sha256;
  const normalizedBytes = Buffer.from(JSON.stringify(normalized, null, 2) + '\n');
  const check = { run, standard: actual.standard, sessions: actual.sessions.length, reference: path.relative(__dirname, reference),
    output: path.relative(__dirname, output), reference_sha256: sha(bytes), new_output_sha256: sha(fs.readFileSync(output)),
    normalized_sha256: sha(normalizedBytes), score_bytes_identical_after_provenance_normalization: bytes.equals(normalizedBytes),
    reference_unchanged: bytes.equals(fs.readFileSync(reference)),
    differing_fields: Object.keys(previous).filter(key => key !== 'scoring_source_sha256' && JSON.stringify(previous[key]) !== JSON.stringify(actual[key])) };
  report.checks.push(check); save(path.join(__dirname, 'results/loop2-v31-identity.json'), report);
  console.log(JSON.stringify(check));
  if (!check.score_bytes_identical_after_provenance_normalization || !check.reference_unchanged) process.exitCode = 1;
}
