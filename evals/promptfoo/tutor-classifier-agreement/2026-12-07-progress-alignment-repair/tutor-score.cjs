#!/usr/bin/env node
// Purpose: validate and mechanically score frozen tutor judgments without making semantic decisions.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const assert = require('node:assert/strict');
const METRICS = ['TD-CREDIT', 'TD-CONTINUE', 'TD-CONSOLIDATE'];
const JUDGMENTS_HASH = '3b439f5f1982553048b111e93bfad2fadad77ed617b8255042d0e0341824490d';
const hash = bytes => crypto.createHash('sha256').update(bytes).digest('hex');
const identity = row => `${row.case_id}/${row.arm}/${row.repetition}`;
function unique(rows, label) {
  const map = new Map(rows.map(row => [row.id, row]));
  assert.equal(map.size, rows.length, `Duplicate ${label} ID`);
  return map;
}
function exact(left, right, label) {
  assert.deepEqual([...left].sort(), [...right].sort(), label);
}
function summarize(rows) {
  const metrics = {};
  for (const name of METRICS) {
    const counts = { pass: 0, fail: 0, error: 0, missing: 0, not_applicable: 0, applicability_unknown: 0 };
    for (const row of rows) {
      const m = row.metrics[name];
      if (m.applicable === null) counts.applicability_unknown++;
      else if (!m.applicable) counts.not_applicable++;
      else counts[m.status]++;
    }
    const expected = counts.pass + counts.fail + counts.error + counts.missing;
    const judged = counts.pass + counts.fail;
    metrics[name] = { ...counts, applicable_expected: expected, pass_rate_expected: expected ? counts.pass / expected : null,
      judged, pass_rate_judged: judged ? counts.pass / judged : null };
  }
  return { slots: rows.length, generated: rows.filter(r => r.generated).length,
    contexts: new Set(rows.map(r => r.case_id)).size, all_applicable_pass: rows.filter(r => r.generated && METRICS.every(n => r.metrics[n].applicable === false || r.metrics[n].status === 'pass')).length,
    metrics };
}
function score({ blind, key, groups, judgments, frozen, blindHash, adjudications = [] }) {
  assert.equal(groups.source_sha256, blindHash, 'Group source hash mismatch');
  assert.equal(judgments.source_sha256, blindHash, 'Judgment source hash mismatch');
  assert.equal(judgments.rubric, groups.rubric, 'Rubric mismatch');
  assert.equal(blind.fingerprint, key.fingerprint, 'Key fingerprint mismatch');
  assert.equal(blind.fingerprint, frozen.fingerprint, 'Frozen fingerprint mismatch');
  const inputs = unique(blind.cases, 'blind');
  exact(key.missing.map(identity), frozen.job_gaps.map(identity), 'Frozen gap coverage mismatch');
  const keys = unique(key.key, 'key');
  exact(inputs.keys(), keys.keys(), 'Key UUID coverage mismatch');
  for (const id of inputs.keys()) assert.match(id, /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/, 'Invalid UUID');
  const groupMap = unique(groups.groups, 'group');
  const judgmentMap = unique(judgments.groups, 'judgment group');
  exact(groupMap.keys(), judgmentMap.keys(), 'Group coverage mismatch');
  const seen = new Set();
  const rows = [];
  for (const group of groups.groups) {
    const jg = judgmentMap.get(group.id);
    exact(unique(group.responses, 'group response').keys(), unique(jg.judgments, 'judgment').keys(), 'Group membership mismatch');
    for (const j of jg.judgments) {
      assert(inputs.has(j.id) && !seen.has(j.id), 'Unknown or repeated judgment UUID');
      seen.add(j.id);
      const input = inputs.get(j.id);
      assert.deepEqual({ context: group.context, kps: group.kps, learner_evidence: group.learner_evidence },
        { context: input.context, kps: input.kps, learner_evidence: input.learner_evidence }, 'Group context mismatch');
      assert.deepEqual(group.responses.find(r => r.id === j.id).response, input.response, 'Response mismatch');
      exact(Object.keys(j.metrics), METRICS, 'Metric coverage mismatch');
      const metrics = structuredClone(j.metrics);
      for (const name of METRICS) {
        const m = metrics[name];
        assert.equal(typeof m.applicable, 'boolean', 'Invalid applicability');
        assert(m.applicable ? ['pass', 'fail', 'error', 'missing'].includes(m.status) : m.status === null, 'Invalid metric status');
      }
      const k = keys.get(j.id);
      rows.push({ id: j.id, group: group.id, case_id: k.case_id, arm: k.arm, repetition: k.repetition, generated: true, metrics });
    }
  }
  exact(seen, inputs.keys(), 'Judgment UUID coverage mismatch');
  const overrides = new Set();
  for (const a of adjudications) {
    const row = rows.find(r => r.id === a.row);
    assert(row && METRICS.includes(a.metric), 'Unknown adjudication target');
    const target = `${a.row}/${a.metric}`;
    assert(!overrides.has(target), 'Duplicate adjudication'); overrides.add(target);
    assert.equal(row.metrics[a.metric].status, 'missing', 'Adjudication must resolve a pending metric');
    assert(['pass', 'fail'].includes(a.status), 'Adjudication must be definitive');
    row.metrics[a.metric] = { ...row.metrics[a.metric], status: a.status, adjudication: a };
  }
  const contextApplicability = new Map();
  for (const row of rows) {
    const values = METRICS.map(n => row.metrics[n].applicable);
    if (contextApplicability.has(row.case_id)) assert.deepEqual(values, contextApplicability.get(row.case_id), 'Context applicability differs');
    contextApplicability.set(row.case_id, values);
  }
  for (const gap of key.missing) rows.push({ case_id: gap.case_id, arm: gap.arm, repetition: gap.repetition, generated: false, gap: 'classifier_invalid',
    metrics: Object.fromEntries(METRICS.map((n, i) => [n, { applicable: contextApplicability.get(gap.case_id)?.[i] ?? null, status: 'missing' }])) });
  for (const gap of blind.reconstruction_gaps) for (const arm of ['baseline', 'candidate']) for (const repetition of [1, 2, 3]) {
    rows.push({ case_id: gap.case_id, arm, repetition, generated: false, gap: 'reconstruction',
      metrics: Object.fromEntries(METRICS.map(n => [n, { applicable: null, status: 'missing' }])) });
  }
  assert.equal(new Set(rows.map(identity)).size, rows.length, 'Duplicate planned slot');
  assert.equal(rows.length, blind.total_jobs, 'Planned denominator mismatch');
  assert.equal(key.missing.length, blind.missing_count, 'Missing denominator mismatch');
  assert.equal(blind.cases.length + key.missing.length, blind.reconstructible_jobs, 'Reconstructible denominator mismatch');
  assert.equal(rows.filter(r => r.gap === 'reconstruction').length, blind.reconstruction_gap_jobs, 'Reconstruction denominator mismatch');
  exact(rows.filter(r => r.generated).map(identity), frozen.jobs.map(identity), 'Frozen job coverage mismatch');
  rows.sort((a, b) => identity(a).localeCompare(identity(b)));
  const summaries = { pooled: summarize(rows) };
  for (const arm of ['baseline', 'candidate']) {
    summaries[arm] = summarize(rows.filter(r => r.arm === arm));
    for (const rep of [1, 2, 3]) summaries[`${arm}/rep${rep}`] = summarize(rows.filter(r => r.arm === arm && r.repetition === rep));
  }
  const paired = [];
  for (const baseline of rows.filter(r => r.arm === 'baseline')) {
    const candidate = rows.find(r => r.arm === 'candidate' && r.case_id === baseline.case_id && r.repetition === baseline.repetition);
    assert(candidate, 'Missing paired slot');
    const metrics = Object.fromEntries(METRICS.map(n => [n, { baseline: baseline.metrics[n], candidate: candidate.metrics[n] }]));
    const allPass = row => row.generated && METRICS.every(n => row.metrics[n].applicable === false || row.metrics[n].status === 'pass');
    paired.push({ case_id: baseline.case_id, repetition: baseline.repetition, matched_generated: baseline.generated && candidate.generated,
      baseline_all_pass: allPass(baseline), candidate_all_pass: allPass(candidate), metrics });
  }
  const pair_counts = {};
  for (const n of METRICS) {
    const counts = {};
    for (const pair of paired) {
      const m = pair.metrics[n];
      const label = !pair.matched_generated ? 'unavailable' : m.baseline.applicable === false ? 'not_applicable' : `${m.baseline.status}->${m.candidate.status}`;
      counts[label] = (counts[label] || 0) + 1;
    }
    pair_counts[n] = counts;
  }
  pair_counts.all_applicable = {};
  for (const p of paired) {
    const label = !p.matched_generated ? 'unavailable' : `${p.baseline_all_pass ? 'pass' : 'not_pass'}->${p.candidate_all_pass ? 'pass' : 'not_pass'}`;
    pair_counts.all_applicable[label] = (pair_counts.all_applicable[label] || 0) + 1;
  }
  return { rubric: judgments.rubric, evaluator: judgments.model,
    coverage: { planned: rows.length, reconstructible: blind.reconstructible_jobs, generated: inputs.size, classifier_missing: key.missing.length,
      reconstruction_missing: blind.reconstruction_gap_jobs, matched_generated_pairs: paired.filter(p => p.matched_generated).length },
    unresolved_metrics: rows.filter(r => r.generated).flatMap(r => METRICS.filter(n => r.metrics[n].status === 'missing').map(metric => ({ id: r.id, metric }))),
    summaries, pair_counts, paired, rows };
}
function main() {
  const dir = path.join(__dirname, 'raw/tutor-04');
  const hashes = {};
  const read = name => { const bytes = fs.readFileSync(path.join(dir, name)); hashes[name] = hash(bytes); return JSON.parse(bytes); };
  const judgments = read('judgments.json');
  assert.equal(hashes['judgments.json'], JUDGMENTS_HASH, 'Frozen judgments hash mismatch');
  const blind = read('blind.json'), key = read('key.json'), groups = read('review-groups.json'), frozen = read('frozen.json');
  for (const entry of key.key) {
    const bytes = fs.readFileSync(entry.receipt);
    assert.equal(hash(bytes), entry.sha256, 'Tutor receipt hash mismatch');
    const receipt = JSON.parse(bytes);
    assert.equal(identity(receipt), identity(entry), 'Tutor receipt identity mismatch');
    assert.deepEqual(receipt.parsed, blind.cases.find(r => r.id === entry.id)?.response, 'Tutor receipt response mismatch');
  }
  let adjudications = [];
  if (process.argv[2]) {
    const a = read(process.argv[2]);
    assert.equal(a.source_sha256, hashes['review-groups.json'], 'Adjudication source hash mismatch');
    assert.equal(a.rubric, judgments.rubric, 'Adjudication rubric mismatch');
    adjudications = [{ row: a.row_id, metric: a.metric, status: a.judgment, rationale: a.rationale, uncertainty: a.uncertainty }];
  }
  const result = score({ blind, key, groups, judgments, frozen, blindHash: hashes['blind.json'], adjudications });
  result.input_hashes = hashes;
  result.scorer_sha256 = hash(fs.readFileSync(__filename));
  fs.writeFileSync(path.join(dir, 'scored.json'), JSON.stringify(result, null, 2) + '\n', { flag: 'wx' });
  console.log(JSON.stringify({ coverage: result.coverage, unresolved: result.unresolved_metrics, summaries: result.summaries, pair_counts: result.pair_counts }, null, 2));
}
module.exports = { score, summarize, hash };
if (require.main === module) main();
