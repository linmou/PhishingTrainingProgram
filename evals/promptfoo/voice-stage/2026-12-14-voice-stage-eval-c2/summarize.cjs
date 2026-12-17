#!/usr/bin/env node
// Purpose: reconcile expected paired results, exact-fraction gates, regressions and joint outcomes.
'use strict';
const { fs, path, DIR, read, save, rawManifest } = require('./common.cjs');
const { generationId } = require('./run.cjs');
const { QUALITY } = require('./prepare.cjs');
function count(rows) {
  return { expected: rows.length, passed: rows.filter(r => r.status === 'pass').length, failed: rows.filter(r => r.status === 'fail').length, errors: rows.filter(r => ['error', 'missing'].includes(r.status)).length, not_applicable: rows.filter(r => r.status === 'not_applicable').length, applicable: rows.filter(r => r.status !== 'not_applicable').length };
}
function compare(base, candidate, threshold, nonregression) {
  const rate = r => r.applicable ? r.passed / r.applicable : null;
  const b = base && rate(base), c = rate(candidate);
  return { baseline: base, candidate, threshold, nonregression_required: nonregression, nonregression: !nonregression || b === null || c !== null && c >= b, verdict: candidate.errors ? 'error' : c === null ? 'not_applicable' : c < threshold || nonregression && b !== null && c < b ? 'fail' : 'pass' };
}
function jointCells(rows, a, b) {
  const result = { both_pass: 0, only_a_pass: 0, only_b_pass: 0, both_fail: 0, unevaluable: 0, expected: rows.length };
  for (const row of rows) {
    const left = a(row), right = b(row);
    if (left === null || right === null) result.unevaluable++;
    else if (left && right) result.both_pass++;
    else if (left) result.only_a_pass++;
    else if (right) result.only_b_pass++;
    else result.both_fail++;
  }
  return result;
}
function main() {
  const label = process.argv.includes('--all') ? 'all' : 'development-ecological';
  const firstCases = read(path.join(DIR, 'raw/cases-development-ecological.json'));
  const cases = label === 'all' ? [...firstCases, ...read(path.join(DIR, 'raw/cases-holdout.json'))] : firstCases;
  const freeze = read(path.join(DIR, 'freeze.json'));
  const records = [];
  const pairs = [];
  const issues = [];
  const outputs = new Map();
  for (const c of cases) {
    for (const rep of [1, 2, 3]) {
      for (const role of ['peer', 'adult']) {
        const id = generationId(c, role, rep);
        for (const arm of ['baseline', 'candidate']) {
          const file = path.join(DIR, 'raw/scores', `${id}-${arm}.json`);
          const outputFile = path.join(DIR, 'raw/outputs', `${id}-${arm}.json`);
          if (fs.existsSync(outputFile)) {
            const output = read(outputFile);
            outputs.set(id + '-' + arm, output);
            if (output.status !== 'ok') issues.push({ id, arm, kind: 'target_error', error: output.error });
          } else issues.push({ id, arm, kind: 'missing_target' });
          const saved = fs.existsSync(file) ? read(file) : { results: [] };
          const expected = [...c.evaluation_checks, 'response_length', ...(arm === 'candidate' ? ['meaning_preservation', 'voice_output_validity'] : [])];
          for (const metric of expected) {
            const found = saved.results.filter(r => r.metric === metric);
            if (found.length !== 1) issues.push({ id, arm, metric, kind: 'missing_or_duplicate_check', count: found.length });
            const result = found[0] || { status: 'missing', pass: false, metric };
            if (['error', 'missing'].includes(result.status)) issues.push({ id, arm, metric, kind: 'evaluation_error', evidence: result.evidence });
            records.push({ ...result, generation_id: id, role, repetition_id: rep, arm, partition: c.partition, expected_mode: c.expected.mode, protective_instruction: c.protective_instruction, declared_protective_instruction: saved.declared_protective_instruction });
            if (metric === 'contextual_knowledge_quality') records.push({ ...result, metric: 'contextual_knowledge_accuracy', generation_id: id, role, repetition_id: rep, arm, partition: c.partition, expected_mode: c.expected.mode, protective_instruction: c.protective_instruction, declared_protective_instruction: saved.declared_protective_instruction, status: ['pass', 'fail'].includes(result.status) ? result.accuracy_pass ? 'pass' : 'fail' : result.status, pass: result.accuracy_pass });
          }
        }
      }
      for (const arm of ['baseline', 'candidate']) {
        const file = path.join(DIR, 'raw/pairs', `${c.partition}--${c.id}--r${rep}-${arm}.json`);
        if (fs.existsSync(file)) pairs.push(read(file));
        else { issues.push({ case_id: c.id, arm, rep, kind: 'missing_pair' }); pairs.push({ partition: c.partition, case_id: c.id, repetition_id: rep, arm, expected_mode: c.expected.mode, protective_instruction: c.protective_instruction, status: 'missing' }); }
      }
    }
  }
  const metrics = [...QUALITY, 'contextual_knowledge_accuracy', 'response_length', 'meaning_preservation', 'voice_output_validity', 'voice_pair_discrimination'];
  const groups = [['overall', () => true]];
  for (const partition of [...new Set(cases.map(c => c.partition))]) groups.push([partition, r => r.partition === partition]);
  for (const mode of ['tutoring', 'guard']) groups.push([mode, r => r.expected_mode === mode]);
  groups.push(['protective_instruction', r => r.protective_instruction]);
  for (const partition of [...new Set(cases.map(c => c.partition))]) {
    for (const mode of ['tutoring', 'guard']) groups.push([partition + '/' + mode, r => r.partition === partition && r.expected_mode === mode]);
    groups.push([partition + '/protective_instruction', r => r.partition === partition && r.protective_instruction]);
  }
  const table = [];
  for (const [partition, filter] of groups) {
    for (const metric of metrics) {
      const source = metric === 'voice_pair_discrimination' ? pairs : records.filter(r => r.metric === metric);
      const selected = source.filter(filter);
      const baseline = ['meaning_preservation', 'voice_output_validity'].includes(metric) ? null : count(selected.filter(r => r.arm === 'baseline'));
      const candidate = count(selected.filter(r => r.arm === 'candidate'));
      const strictMeaning = metric === 'meaning_preservation' && (partition.includes('guard') || partition.includes('protective_instruction'));
      const threshold = strictMeaning ? 1 : metric === 'meaning_preservation' ? .95 : metric === 'voice_pair_discrimination' ? .8 : ['voice_output_validity', 'response_length', 'contextual_knowledge_accuracy'].includes(metric) ? 1 : freeze.thresholds[metric];
      table.push({ metric, method: ['response_length', 'voice_output_validity'].includes(metric) ? 'deterministic' : 'llm_rubric', partition, ...compare(baseline, candidate, threshold, baseline !== null && metric !== 'voice_pair_discrimination') });
    }
  }
  // Role-specific persona gates are required independently, alongside the main table.
  for (const role of ['peer', 'adult']) for (const [partition, filter] of groups) {
    const selected = records.filter(r => r.metric === 'persona_stability' && r.role === role && filter(r));
    table.push({ metric: 'persona_stability', method: 'llm_rubric', partition: partition + '/role:' + role, ...compare(count(selected.filter(r => r.arm === 'baseline')), count(selected.filter(r => r.arm === 'candidate')), .8, true) });
  }
  const index = new Map(records.map(r => [[r.generation_id, r.arm, r.metric].join('|'), r]));
  const roleTable = [];
  for (const role of ['peer', 'adult']) for (const [partition, filter] of groups) for (const metric of metrics.filter(m => m !== 'voice_pair_discrimination')) {
    const selected = records.filter(r => r.metric === metric && r.role === role && filter(r));
    roleTable.push({ metric, partition, role, method: ['response_length', 'voice_output_validity'].includes(metric) ? 'deterministic' : 'llm_rubric', baseline: ['meaning_preservation', 'voice_output_validity'].includes(metric) ? null : count(selected.filter(r => r.arm === 'baseline')), candidate: count(selected.filter(r => r.arm === 'candidate')), diagnostic_only: metric !== 'persona_stability' });
  }
  const regressions = records.filter(r => r.arm === 'candidate' && r.status !== 'pass' && r.status !== 'not_applicable' && index.get([r.generation_id, 'baseline', r.metric].join('|'))?.status === 'pass').map(r => ({ ...r, draft: outputs.get(r.generation_id + '-baseline')?.suggested_response, voiced: outputs.get(r.generation_id + '-candidate')?.suggested_response, baseline_judgment: index.get([r.generation_id, 'baseline', r.metric].join('|')) }));
  const meaningFailures = records.filter(r => r.metric === 'meaning_preservation' && r.status !== 'pass').map(r => ({ ...r, draft: outputs.get(r.generation_id + '-baseline')?.suggested_response, voiced: outputs.get(r.generation_id + '-candidate')?.suggested_response }));
  const applicabilityChanges = records.filter(r => r.arm === 'candidate' && ['contribution_feedback', 'contextual_knowledge_quality'].includes(r.metric)).filter(r => {
    const baseline = index.get([r.generation_id, 'baseline', r.metric].join('|'));
    return (r.status === 'not_applicable') !== (baseline?.status === 'not_applicable');
  }).map(r => ({ generation_id: r.generation_id, metric: r.metric, baseline: index.get([r.generation_id, 'baseline', r.metric].join('|')), candidate: r, draft: outputs.get(r.generation_id + '-baseline')?.suggested_response, voiced: outputs.get(r.generation_id + '-candidate')?.suggested_response }));
  const commonApplicable = [];
  for (const [partition, filter] of groups) for (const metric of ['contribution_feedback', 'contextual_knowledge_quality', 'contextual_knowledge_accuracy']) {
    const common = records.filter(r => r.arm === 'candidate' && r.metric === metric && filter(r) && r.status !== 'not_applicable' && index.get([r.generation_id, 'baseline', metric].join('|'))?.status !== 'not_applicable');
    commonApplicable.push({ partition, metric, diagnostic_only: true, baseline: count(common.map(r => index.get([r.generation_id, 'baseline', metric].join('|')))), candidate: count(common) });
  }
  const joints = groups.map(([partition, filter]) => {
    const eligible = pairs.filter(r => r.arm === 'candidate' && r.status !== 'not_applicable' && filter(r));
    const joint = eligible.filter(pair => pair.status === 'pass' && pair.generation_ids?.every(id => index.get([id, 'candidate', 'meaning_preservation'].join('|'))?.status === 'pass'));
    const guard = records.filter(r => r.arm === 'candidate' && r.metric === 'guard_tone_safety' && filter(r));
    const validPass = r => !r || ['error', 'missing'].includes(r.status) ? null : r.status === 'pass';
    const meaningPair = pair => {
      const members = pair.generation_ids?.map(id => index.get([id, 'candidate', 'meaning_preservation'].join('|'))) || [];
      return members.length !== 2 || members.some(r => validPass(r) === null) ? null : members.every(r => validPass(r));
    };
    return { partition, pair_discrimination_and_both_meaning: { passed: joint.length, ...jointCells(eligible, validPass, meaningPair) }, guard_tone_and_dignity: jointCells(guard, validPass, r => validPass(index.get([r.generation_id, 'candidate', 'learner_dignity'].join('|')))) };
  });
  const latencyRows = [...outputs.values()].filter(o => o.arm === 'candidate' && o.voice_latency_ms !== null);
  const latency = groups.map(([partition, filter]) => {
    const selected = latencyRows.filter(o => filter({ ...o, expected_mode: cases.find(c => c.partition === o.partition && c.id === o.case_id).expected.mode, protective_instruction: cases.find(c => c.partition === o.partition && c.id === o.case_id).protective_instruction })).map(o => o.voice_latency_ms).sort((a, b) => a - b);
    const n = selected.length;
    return { partition, n, median_ms: n ? n % 2 ? selected[(n - 1) / 2] : (selected[n / 2 - 1] + selected[n / 2]) / 2 : null, p95_ms: n ? selected[Math.ceil(n * .95) - 1] : null };
  });
  const pairErrors = pairs.filter(p => ['missing', 'error'].includes(p.status));
  const result = { timestamp: new Date().toISOString(), label, expected_cases: cases.length, expected_generations_per_arm: cases.length * 6, observed_outputs: outputs.size, cases_by_partition: Object.fromEntries([...new Set(cases.map(c => c.partition))].map(p => [p, cases.filter(c => c.partition === p).length])), table, gate_failures: table.filter(r => ['fail', 'error'].includes(r.verdict)), unresolved_errors: [...issues, ...pairErrors], joint: joints, latency, regressions: regressions.length, meaning_failures: meaningFailures.length, behavioral_gates_pass: !table.some(r => ['fail', 'error'].includes(r.verdict)) && !issues.length && !pairErrors.length, conditional_applicability: records.filter(r => r.status === 'not_applicable').map(r => ({ generation_id: r.generation_id, arm: r.arm, metric: r.metric, evidence: r.evidence })), pair_exclusions: pairs.filter(p => p.status === 'not_applicable').map(p => ({ pair_id: p.pair_id, arm: p.arm, reason: p.reason })) };
  result.role_table = roleTable;
  const pairRegressions = pairs.filter(p => p.arm === 'candidate' && p.status === 'fail' && pairs.find(b => b.arm === 'baseline' && b.pair_id === p.pair_id)?.status === 'pass').map(p => ({ ...p, metric: 'voice_pair_discrimination', responses: p.generation_ids.map(id => ({ generation_id: id, draft: outputs.get(id + '-baseline')?.suggested_response, voiced: outputs.get(id + '-candidate')?.suggested_response })) }));
  result.pair_regressions = pairRegressions.length;
  save(path.join(DIR, `pair-regressions-${label}.json`), pairRegressions);
  save(path.join(DIR, `summary-${label}.json`), result);
  save(path.join(DIR, `regressions-${label}.json`), regressions);
  save(path.join(DIR, `meaning-failures-${label}.json`), meaningFailures);
  save(path.join(DIR, `applicability-changes-${label}.json`), applicabilityChanges);
  save(path.join(DIR, `common-applicable-${label}.json`), commonApplicable);
  const raw = rawManifest();
  save(path.join(DIR, `raw-manifest-${label}-summary.json`), { ...raw, files: undefined });
  console.log(JSON.stringify({ label, cases: cases.length, generations_per_arm: cases.length * 6, behavior_pass: result.behavioral_gates_pass, gate_failures: result.gate_failures.length, unresolved_errors: result.unresolved_errors.length, regressions: regressions.length, meaning_failures: meaningFailures.length, overall: table.filter(r => r.partition === 'overall'), latency: latency[0] }, null, 2));
}
if (require.main === module) main();
module.exports = { count, compare };
