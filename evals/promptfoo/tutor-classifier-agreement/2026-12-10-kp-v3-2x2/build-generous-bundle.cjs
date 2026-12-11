#!/usr/bin/env node
// Purpose: assemble prompts/aligned-generous-v33.json from the generous classifier source and the aligned tutor edits (v3.3 owner ruling).
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const dir = path.join(__dirname, 'prompts');
const base = JSON.parse(fs.readFileSync(path.join(dir, 'aligned.json'), 'utf8'));
const source = fs.readFileSync(path.join(dir, 'classifier-generous-v33.ts'), 'utf8');
const edits = structuredClone(base.tutor_prompt_edits);
if (!edits[3][1].startsWith('Bare agreement')) throw new Error('aligned tutor edit 3 changed; review before rebuilding');
edits[3][1] = [
  "Bare agreement or a yes/no reply states no content and demonstrates no task.",
  "Content stated in this learner's own message counts even if the tutor or another learner said it immediately before (echo).",
  'For listed alternatives joined by "or", one named alternative suffices.',
  'These are basic, memory-level points: within a task, a loose or keyword-level expression of its core idea completes it, so do not ask again for its remaining parts.',
  'Ask about one missing task with an open question that does not contain its answer.',].join(' ');

// tutor_source_sha256 is the hash of the production tutor prompt after this bundle's edits, as simulate.cjs verifies at freeze.
const productionTutor = fs.readFileSync(path.resolve(__dirname, '../../../../tutor-system/src/services/prompts/activeTutorAgentPrompt.ts'), 'utf8');
let editedTutor = productionTutor;
for (const [before, after] of edits) {
  if (editedTutor.split(before).length !== 2) throw new Error('Tutor source patch drift');
  editedTutor = editedTutor.replace(before, after);
}
const bundle = {
  purpose: 'v3.3 generous bundle: owner ruling 2026-12-10 that basic KPs are credited generously (keyword-level, tentative and question-context answers count; tasks shown once stay shown); tutor asks open questions that do not contain the answer.',
  variant: 'aligned-generous-v33',
  standard: 'v3.3',
  classifier_source_sha256: crypto.createHash('sha256').update(source).digest('hex'),
  classifier_source: source,
  tutor_source_sha256: crypto.createHash('sha256').update(editedTutor).digest('hex'),
  tutor_source: editedTutor,
  tutor_prompt_edits: edits,
  provenance: { classifier_from: 'prompts/classifier-generous-v33.ts (edited from aligned-v32cls)', tutor_from: 'prompts/aligned.json with edit 3 made generous' },
};
fs.writeFileSync(path.join(dir, 'aligned-generous-v33.json'), JSON.stringify(bundle, null, 2) + '\n');
console.log('wrote prompts/aligned-generous-v33.json', bundle.classifier_source_sha256);
