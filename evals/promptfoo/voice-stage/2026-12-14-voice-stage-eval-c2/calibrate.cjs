#!/usr/bin/env node
// Purpose: calibrate both new voice rubrics before any target generation.
'use strict';
const { fs, path, DIR, sha, read, save, JUDGE, request, pool, workersFrom, rubricMessages, rawManifest } = require('./common.cjs');
async function main() {
  const args = process.argv.slice(2);
  const ri = args.indexOf('--rubrics');
  const rubricPath = ri < 0 ? path.join(DIR, '../rubrics.v2.json') : path.resolve(args[ri + 1]);
  const version = path.basename(rubricPath, '.json');
  const rubrics = read(rubricPath).rubrics;
  const calibrationPath = path.join(DIR, '../calibration.json');
  const calibration = read(calibrationPath);
  const priorSummary = path.join(DIR, `calibration-${version}.json`);
  if (fs.existsSync(priorSummary)) {
    const prior = read(priorSummary);
    if (prior.rubric_sha256 !== sha(fs.readFileSync(rubricPath)) || prior.calibration_sha256 !== sha(fs.readFileSync(calibrationPath)) || sha(prior.judge) !== sha(JUDGE)) throw new Error('Completed calibration inputs changed; use a new version');
    console.log(JSON.stringify({ resumed: true, passed: prior.passed, expected: prior.expected, errors: prior.errors }));
    process.exitCode = prior.pass && !prior.errors ? 0 : 2;
    return;
  }
  const items = Object.keys(rubrics).flatMap(metric => calibration[metric].map(item => ({ metric, item })));
  const results = await pool(items, workersFrom(args), 'calibration ' + version, async ({ metric, item }) => {
    const messages = rubricMessages(rubrics[metric], item);
    const result = await request(`calibration-${version}-${item.id}`, messages, 'judge', JUDGE, { generation_id: `calibration-${version}-${item.id}`, repetition_id: 1, metric });
    const actual = metric === 'voice_pair_discrimination' ? result.parsed?.peer : result.parsed?.pass;
    const valid = !result.error && typeof result.parsed?.reason === 'string' && (metric === 'voice_pair_discrimination' ? ['A', 'B'].includes(actual) : typeof actual === 'boolean');
    const pending = ['MP-19', 'MP-21'].includes(item.id);
    const tie = item.expected === 'tie';
    return { id: item.id, metric, expected: item.expected, actual: actual ?? null, pending_human_review: pending, tie, scored: !pending && !tie, status: !valid ? 'error' : pending ? 'pending' : tie ? 'tie_report_only' : actual === item.expected ? 'pass' : 'fail', reason: result.parsed?.reason || result.error || 'Invalid judge output', evidence: `raw/calls/${result.id}.json` };
  });
  const scored = results.filter(r => r.scored);
  const summary = { version, timestamp: new Date().toISOString(), rubric_sha256: sha(fs.readFileSync(rubricPath)), calibration_sha256: sha(fs.readFileSync(calibrationPath)), judge: JUDGE, pass: scored.every(r => r.status === 'pass'), passed: scored.filter(r => r.status === 'pass').length, expected: scored.length, errors: results.filter(r => r.status === 'error').length, results };
  save(path.join(DIR, `calibration-${version}.json`), summary);
  const manifest = rawManifest();
  save(path.join(DIR, `raw-manifest-${version}.json`), manifest);
  console.log(JSON.stringify({ ...summary, results: results.filter(r => r.status !== 'pass') }, null, 2));
  process.exitCode = summary.pass && !summary.errors ? 0 : 2;
}
main().catch(error => { console.error(error.message); process.exitCode = 1; });
