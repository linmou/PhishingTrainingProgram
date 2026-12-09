#!/usr/bin/env node
// Purpose: freeze an input-label-only screen with the retained attribution prompt and an immutable saved attribution baseline.
'use strict';
const fs = require('node:fs'), path = require('node:path');
const screen = require('../screen-replay.cjs');
const model = require('../model-replay.cjs');
const { sha } = require('../../2026-12-07-kp-overlap-cooperation/replay.cjs');
const EXP = path.resolve(__dirname, '..');
const read = file => JSON.parse(fs.readFileSync(file, 'utf8'));
function render(text) { return text.replace(/^Observation task:/gm, 'Required learner demonstration — observation:').replace(/^Behavior task:/gm, 'Required learner demonstration — behavior:'); }
function freeze() {
  const sourceFile = path.join(EXP, 'raw/model-01/frozen.json'), source = read(sourceFile); model.validateFrozen(source);
  const rulesFile = path.join(EXP, 'autoscilab-01/interventions.json'), rules = read(rulesFile);
  const candidate = screen.patchSnapshot(source.arms.candidate, { old: rules.anchor, new: rules.attribution + rules.anchor });
  const firstFrozen = read(path.join(EXP, 'raw/autoscilab-01/frozen.json'));
  if (sha(candidate) !== sha(screen.patchSnapshot(firstFrozen.source_arm, { old: rules.anchor, new: rules.attribution + rules.anchor }))) throw new Error('Attribution identity mismatch');
  const cases = screen.IDS.map(id => { const c = structuredClone(source.cases.find(c => c.id === id)); c.kps = c.kps.map(render); return c; });
  const manifest = read(path.join(EXP, 'raw/autoscilab-01/query-2/manifest.json'));
  const baseline = cases.map(c => {
    const file = path.join(EXP, 'raw/autoscilab-01/query-2', c.id + '.json'), receipt = read(file);
    model.validateReceipt(receipt, { fingerprint: sha(manifest), arm_settings: { candidate: source.arm_settings.candidate }, prompt_bundle_sha256: sha(candidate) }, c, 'candidate', 1);
    return { case_id: c.id, path: file, sha256: sha(fs.readFileSync(file)), receipt };
  });
  const paths = [sourceFile, rulesFile, __filename, path.join(EXP, 'screen-replay.cjs'), path.join(EXP, 'model-replay.cjs'), path.join(__dirname, 'input-screen.test.cjs'), path.join(__dirname, 'PLAN.md'), path.join(__dirname, 'REVIEW.md')];
  const frozen = { version: 1, created_at: new Date().toISOString(), runtime: process.version,
    cases, cases_sha256: sha(cases), baseline, arms: { candidate }, prompt_bundle_sha256: sha(candidate), baseline_prompt_bundle_sha256: sha(candidate),
    arm_settings: { candidate: source.arm_settings.candidate }, dependencies: source.dependencies,
    artifacts: paths.map(file => ({ path: file, sha256: sha(fs.readFileSync(file)) })), repetitions: 1, provider_call_cap: 36,
    limitations: ['Only two generic target display labels change; content and full inventories/history fixed.', 'Historical attribution-only baseline query2, with query5 retained for variability; not concurrent randomization.', 'No canonical KP or runtime changes. Exposed development screen, not full acceptance.'] };
  frozen.fingerprint = sha(frozen);
  const dir = path.join(EXP, 'raw/autoscilab-03/labels'); fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'frozen.json'), JSON.stringify(frozen, null, 2) + '\n', { flag: 'wx' });
  screen.validateFrozen(frozen); return { fingerprint: frozen.fingerprint, cases: cases.length, cap: 36 };
}
module.exports = { render, freeze };
if (require.main === module) console.log(JSON.stringify(freeze()));
