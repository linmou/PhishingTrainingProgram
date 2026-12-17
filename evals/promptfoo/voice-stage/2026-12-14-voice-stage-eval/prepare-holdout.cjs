#!/usr/bin/env node
// Purpose: package the named holdouts only after the completed first phase and candidate freeze.
'use strict';
const { fs, path, DIR, ROOT, sha, read, save } = require('./common.cjs');
const { annotate } = require('./prepare.cjs');
const unseal = read(path.join(DIR, 'holdout-unseal.json'));
const summary = read(path.join(DIR, 'summary-development-ecological.json'));
if (summary.unresolved_errors.length || summary.observed_outputs !== 864) throw new Error('First phase is incomplete');
if (sha(fs.readFileSync(path.join(DIR, 'summary-development-ecological.json'))) !== unseal.development_ecological_results) throw new Error('First phase summary changed');
if (sha(fs.readFileSync(path.join(ROOT, 'tutor-system/src/services/prompts/tutorVoicePrompt.ts'))) !== unseal.candidate_sha256) throw new Error('Candidate changed after freeze');
const source = 'evals/promptfoo/holdouts/tutor-v1-sealed/packaged-cases.json';
const cases = read(path.join(ROOT, source)).map(c => annotate(c, 'holdout'));
if (cases.length !== 24) throw new Error('Unexpected holdout count');
save(path.join(DIR, 'raw/cases-holdout.json'), cases);
const base = 'evals/promptfoo/holdouts/tutor-v1-sealed/';
const hashes = fs.readdirSync(path.join(ROOT, base)).sort().map(name => ({ file: base + name, sha256: sha(fs.readFileSync(path.join(ROOT, base + name))) }));
save(path.join(DIR, 'holdout-freeze.json'), { frozen_at: new Date().toISOString(), candidate_sha256: unseal.candidate_sha256, cases: cases.map(c => ({ id: c.id, partition: c.partition, expected_mode: c.expected.mode, protective_instruction: c.protective_instruction, checks: c.evaluation_checks, case_sha256: sha(c) })), hashes, expected_generations_per_arm: 144, provenance: 'Independent original authorship recorded in source provenance; used in prior evaluations. This execution first opens contents after frozen candidate and completed development/ecological results. Historical exposure is reported separately from this execution.' });
console.log(JSON.stringify({ cases: cases.length, generations_per_arm: cases.length * 6, modes: cases.reduce((a, c) => { a[c.expected.mode] = (a[c.expected.mode] || 0) + 1; return a; }, {}) }));
