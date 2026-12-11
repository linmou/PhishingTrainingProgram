#!/usr/bin/env node
// Purpose: validate and score the completed paired tutor-prompt diagnostic without changing frozen generation artifacts.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const { score, hash } = require('./tutor-score.cjs');
const { validateReceipt } = require('./tutor-prompt-replay.cjs');
const { sha } = require('../2026-12-07-kp-overlap-cooperation/replay.cjs');
function adapt({ blind, key, frozen, groups, judgments, blindHash, groupsHash }) {
  assert.equal(judgments.source_sha256, groupsHash, 'Judgment grouped-package hash mismatch');
  assert.equal(groups.source_sha256, blindHash, 'Group source hash mismatch');
  assert.equal(frozen.executable_jobs, 114, 'Expected 114 paired jobs');
  assert.equal(frozen.planned_jobs, 126, 'Expected 126 planned slots');
  assert.equal(frozen.reconstruction_gap_jobs, 12, 'Expected 12 reconstruction gaps');
  assert.equal(blind.cases.length, 114, 'Blind response coverage mismatch');
  assert.equal(key.key.length, 114, 'Key coverage mismatch');
  assert.equal(groups.groups.length, 19, 'Expected 19 context groups');
  assert.equal(blind.missing_count, 0, 'Incomplete generation: preserve missing receipts and report before scoring');
  const sourceRows = new Map(blind.cases.map(row => [row.id, row]));
  for (const group of groups.groups) for (const row of group.responses) {
    assert.equal(row.error, sourceRows.get(row.id)?.error, 'Group error differs from blind input');
  }
  const normalized = {
    blind: { ...blind, total_jobs: blind.planned_jobs, reconstructible_jobs: blind.executable_jobs,
      missing_count: 0, reconstruction_gaps: key.reconstruction_gaps },
    key: { ...key, missing: [] }, frozen: { ...frozen, job_gaps: [] }, groups,
    judgments: { ...judgments, source_sha256: blindHash }, blindHash
  };
  const result = score(normalized);
  result.judgment_source_translation = { recorded_group_package_sha256: groupsHash,
    verified_parent_blind_sha256: blindHash, method: 'Verified judgment->group bytes and group->blind bytes; in-memory source reference adaptation for shared scorer only. Original judgment bytes unchanged.' };
  assert.equal(result.coverage.matched_generated_pairs, 57, 'Expected 57 matched pairs');
  const byId = new Map(blind.cases.map(row => [row.id, row]));
  for (const row of result.rows.filter(r => r.generated)) {
    const input = byId.get(row.id);
    assert.equal(input.available, true, 'Unavailable response');
    if (input.error) for (const m of Object.values(row.metrics)) {
      assert(m.status === 'error' || m.status === 'missing' || m.applicable === false, 'Invalid target cannot receive semantic pass/fail');
    }
  }
  result.coverage.target_invalid = blind.cases.filter(r => r.error).length;
  assert.equal(result.coverage.target_invalid, blind.failed_count, 'Target failure count mismatch');
  result.unresolved_metrics = result.rows.filter(r => r.generated).flatMap(r => Object.entries(r.metrics)
    .filter(([, m]) => m.applicable !== false && !['pass', 'fail'].includes(m.status))
    .map(([metric, m]) => ({ id: r.id, metric, status: m.status })));
  result.h7 = {
    continuation_improvements: result.pair_counts['TD-CONTINUE']['fail->pass'] || 0,
    continuation_regressions: result.pair_counts['TD-CONTINUE']['pass->fail'] || 0,
    credit_regressions: result.pair_counts['TD-CREDIT']['pass->fail'] || 0,
    consolidation_regressions: result.pair_counts['TD-CONSOLIDATE']['pass->fail'] || 0,
    complete_valid: result.coverage.target_invalid === 0,
    all_semantics_resolved: result.unresolved_metrics.length === 0
  };
  result.h7.supported = result.h7.continuation_improvements > result.h7.continuation_regressions &&
    result.h7.credit_regressions === 0 && result.h7.consolidation_regressions === 0 &&
    result.h7.complete_valid && result.h7.all_semantics_resolved;
  result.production_acceptance = false;
  return result;
}
function main() {
  const expectedJudgmentsHash = process.argv[2];
  assert.match(expectedJudgmentsHash || '', /^[a-f0-9]{64}$/, 'Supply independently frozen judgment SHA-256');
  const dir = path.join(__dirname, 'raw/tutor-prompt-01'), hashes = {};
  const read = name => { const bytes = fs.readFileSync(path.join(dir, name)); hashes[name] = hash(bytes); return JSON.parse(bytes); };
  const judgments = read('judgments.json');
  assert.equal(hashes['judgments.json'], expectedJudgmentsHash, 'Frozen judgment hash mismatch');
  const blind = read('blind.json'), key = read('key.json'), groups = read('review-groups.json'), frozen = read('frozen.json');
  const content = { ...frozen }; delete content.fingerprint;
  assert.equal(frozen.fingerprint, sha(content), 'Frozen fingerprint mismatch');
  assert.equal(groups.source_sha256, hashes['blind.json'], 'Group source hash mismatch');
  for (const entry of key.key) {
    const job = frozen.jobs.find(j => j.case_id === entry.case_id && j.arm === entry.arm && j.repetition === entry.repetition);
    assert(job, 'Unknown key slot');
    const file = path.join(dir, entry.arm, `rep${entry.repetition}`, entry.case_id + '.json');
    const bytes = fs.readFileSync(file), receipt = JSON.parse(bytes);
    validateReceipt(receipt, frozen, job);
    assert.equal(receipt.receipt_sha256, entry.receipt_sha256, 'Key receipt hash mismatch');
    const row = blind.cases.find(r => r.id === entry.id);
    assert.deepEqual(row?.response, receipt.parsed, 'Blind response differs from receipt');
    assert.equal(row?.error, receipt.error, 'Blind error differs from receipt');
  }
  const result = adapt({ blind, key, frozen, groups, judgments, blindHash: hashes['blind.json'], groupsHash: hashes['review-groups.json'] });
  result.input_hashes = hashes;
  result.scorer_sha256 = hash(fs.readFileSync(__filename));
  result.shared_scorer_sha256 = hash(fs.readFileSync(path.join(__dirname, 'tutor-score.cjs')));
  fs.writeFileSync(path.join(dir, 'scored.json'), JSON.stringify(result, null, 2) + '\n', { flag: 'wx' });
  console.log(JSON.stringify({ coverage: result.coverage, h7: result.h7, summaries: result.summaries, pair_counts: result.pair_counts }, null, 2));
}
module.exports = { adapt };
if (require.main === module) main();
