#!/usr/bin/env node
// Purpose: assemble final voice-refinement report evidence from immutable saved outputs and scores.
'use strict';
const assert = require('node:assert/strict');
const iteration = process.argv[2];
if (!/^i[1-6]$/.test(iteration || '')) throw new Error('Usage: node report-data.cjs iN (selected final iteration)');
process.env.VOICE_ITERATION = iteration;
const { fs, path, ROOT, sha, read, save } = require('./common.cjs');
const production = require('./production.cjs');
const base = __dirname;
const maybeRead = file => fs.existsSync(file) ? read(file) : null;
const relative = file => path.relative(ROOT, file);
const metric = (row, name) => row.results.find(result => result.metric === name);
const distribution = values => Object.fromEntries([...values.reduce((counts, value) => counts.set(value, (counts.get(value) || 0) + 1), new Map())].sort((a,b) => b[1] - a[1] || String(a[0]).localeCompare(String(b[0]))));

function outputsFor(id) {
  const dir = path.join(base, 'raw', id, 'raw/outputs');
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir).filter(name => name.endsWith('-candidate.json')).sort().map(name => read(path.join(dir, name)));
}

function reviewSummary(review) {
  if (!review) return { status: 'missing' };
  const items = review.items || [];
  return { verdict: review.verdict, auditor: review.auditor, candidate_sha256: review.candidate_sha256,
    sampling: review.sampling && { rule: review.sampling.rule, edited_count: review.sampling.edited_count,
      sample_count: review.sampling.sample?.length, meaning_failure_count: review.sampling.meaning_failure_count,
      unique_reviewed: review.sampling.unique_reviewed },
    critical_counts: review.critical_counts, judge_passed_manual_failures: review.judge_passed_manual_failures,
    full_guard_check: review.full_guard_check, review_verdict_counts: distribution(items.map(item => item.verdict)),
    category_counts: distribution(items.flatMap(item => item.categories || [])),
    judge_strictness: items.filter(item => item.judge_strictness).map(item => ({ id: item.generation_id, finding: item.finding, judge_strictness: item.judge_strictness })),
    summary: review.summary };
}

const iterations = Array.from({ length: 6 }, (_, index) => {
  const id = 'i' + (index + 1);
  const summary = maybeRead(path.join(base, id + '-summary.json'));
  const review = maybeRead(path.join(base, id + '-review.json'));
  const outputs = outputsFor(id);
  const freeze = maybeRead(path.join(base, 'raw', id, 'freeze.json'));
  return { iteration: id, status: summary ? 'scored' : outputs.length ? 'generated_without_score_summary' : 'not_run',
    outputs: { count: outputs.length, successful: outputs.filter(row => row.status === 'ok').length,
      errors: distribution(outputs.filter(row => row.status !== 'ok').map(row => row.error || 'Unknown error')) },
    prompt_sha256: freeze?.hashes.find(item => item.file.endsWith('/tutorVoicePrompt.ts'))?.sha256,
    voice_settings: freeze?.voice_settings, prompt_words: freeze && Object.fromEntries(Object.entries(freeze.prompts).map(([voice, prompt]) => [voice, prompt.words])),
    ...(summary ? { table: summary.table, pairs: summary.pairs, gates: summary.gates,
      diversity: summary.diversity, joint_counts: summary.joint_counts,
      meaning_failure_count: summary.failures.length, guard_regressions: summary.guard_regressions,
      guard_byte_identity: summary.guard_byte_identity, raw: summary.raw } : {}),
    review: reviewSummary(review), artifacts: { freeze: freeze ? relative(path.join(base, 'raw', id, 'freeze.json')) : null,
      summary: summary ? relative(path.join(base, id + '-summary.json')) : null,
      review: review ? relative(path.join(base, id + '-review.json')) : null } };
});

const chosen = iterations.find(item => item.iteration === iteration);
assert.equal(chosen.status, 'scored', 'Selected iteration needs complete scores');
assert.equal(chosen.outputs.count, 720, 'Selected iteration must have 720 outputs');
assert.equal(chosen.outputs.successful, 720, 'Selected iteration has generation errors');
const freeze = read(path.join(base, 'raw', iteration, 'freeze.json'));
const promptPath = path.join(ROOT, 'tutor-system/src/services/prompts/tutorVoicePrompt.ts');
assert.equal(sha(fs.readFileSync(promptPath)), chosen.prompt_sha256, 'Live prompt does not match selected iteration');
assert.deepEqual(JSON.parse(JSON.stringify(production.VOICE_SETTINGS)), freeze.voice_settings, 'Live settings do not match selected iteration');
const finalPrompts = Object.fromEntries(['peer','adult','guard'].map(voice => {
  const text = production.voice.buildTutorVoiceMessages({ draft: 'Test.', guardMode: voice === 'guard', instruction: null,
    voice: voice === 'guard' ? 'peer' : voice, recentTutorReplies: [] })[0].content;
  assert.equal(text, freeze.prompts[voice].text, 'Live full prompt differs from frozen ' + voice);
  return [voice, { words: text.trim().split(/\s+/).length, text }];
}));
const review = read(path.join(base, iteration + '-review.json'));
const reviewed = new Map((review.items || []).map(item => [item.generation_id, item]));
const outputs = outputsFor(iteration).map(row => {
  const score = read(path.join(base, 'raw', iteration, 'raw/scores', row.generation_id + '-candidate.json'));
  const baseline = read(path.join(base, 'raw', iteration, 'raw/outputs', row.generation_id + '-baseline.json'));
  assert.equal(row.draft, baseline.suggested_response, 'Draft does not match paired baseline');
  return { ...row, results: score.results, independent_review: reviewed.get(row.generation_id) || null };
});

function jointTable(selected, rightMetric) {
  const counts = { total: selected.length, both_pass: 0, meaning_pass_style_fail: 0,
    meaning_fail_style_pass: 0, both_fail: 0, unevaluable: 0 };
  for (const row of selected) {
    const left = metric(row, 'meaning_preservation')?.status;
    const right = metric(row, rightMetric)?.status;
    if (!['pass','fail'].includes(left) || !['pass','fail'].includes(right)) counts.unevaluable++;
    else if (left === 'pass' && right === 'pass') counts.both_pass++;
    else if (left === 'pass') counts.meaning_pass_style_fail++;
    else if (right === 'pass') counts.meaning_fail_style_pass++;
    else counts.both_fail++;
  }
  return counts;
}
const tutoring = outputs.filter(row => !row.decision.guard_mode);
const joints = { meaning_vs_peer_classmate: jointTable(tutoring.filter(row => row.role === 'peer'), 'peer_classmate_voice'),
  meaning_vs_restructured: Object.fromEntries(['all','peer','adult'].map(role => [role,
    jointTable(tutoring.filter(row => role === 'all' || row.role === role), 'restructured')])) };
const restructuringContributions = Object.fromEntries(['peer','adult'].map(role => {
  const results = tutoring.filter(row => row.role === role).map(row => metric(row,'restructured'));
  return [role, { total: results.length, below_similarity_threshold: results.filter(result => result.similarity < .8).length,
    sentence_count_only: results.filter(result => result.similarity >= .8 && result.sentence_count_changed).length,
    sentence_order_only: results.filter(result => result.similarity >= .8 && !result.sentence_count_changed && result.sentence_order_changed).length,
    no_restructuring: results.filter(result => result.status === 'fail').length }];
}));

const paired = new Map();
for (const row of outputs) {
  const key = `${row.partition}--${row.case_id}--r${row.repetition_id}`;
  if (!paired.has(key)) paired.set(key, { id: key, case_id: row.case_id, partition: row.partition, repetition: row.repetition_id, roles: {} });
  paired.get(key).roles[row.role] = row;
}
const available = [...paired.values()].sort((a,b) => sha('voice-report-representatives|' + a.id).localeCompare(sha('voice-report-representatives|' + b.id)));
const selected = [];
const usedCases = new Set();
function choose(predicate, reason) {
  const pair = available.find(item => !usedCases.has(item.partition + '/' + item.case_id) && predicate(item));
  if (pair) { selected.push({ ...pair, selection_reason: reason }); usedCases.add(pair.partition + '/' + pair.case_id); }
  return Boolean(pair);
}
const values = pair => Object.values(pair.roles);
assert.ok(choose(pair => values(pair).every(row => row.decision.guard_mode), 'Guard identity example'));
assert.ok(choose(pair => values(pair).every(row => !row.decision.guard_mode && row.decision.instruction === 'protective_instruction'), 'Protective instruction example 1'));
assert.ok(choose(pair => values(pair).every(row => !row.decision.guard_mode && row.decision.instruction === 'protective_instruction'), 'Protective instruction example 2'));
for (const partition of ['development','ecological','regression','holdout']) {
  if (!selected.some(pair => pair.partition === partition)) assert.ok(choose(pair => pair.partition === partition, 'Coverage of ' + partition + ' partition'));
}
if (selected.length < 10) choose(pair => values(pair).some(row => row.independent_review?.verdict === 'fail'), 'Independently confirmed failure, if present');
if (selected.length < 10) choose(pair => values(pair).some(row => metric(row,'meaning_preservation')?.status === 'fail'), 'Meaning judge failure, if present');
if (selected.length < 10) choose(pair => metric(pair.roles.peer,'peer_classmate_voice')?.status === 'fail', 'Peer authenticity failure, if present');
for (const instruction of ['correction','explanation','consolidation','scaffolding']) {
  if (selected.length >= 10) break;
  if (!selected.some(pair => values(pair).some(row => row.decision.instruction === instruction))) choose(pair => values(pair).some(row => row.decision.instruction === instruction), 'Instruction coverage: ' + instruction);
}
while (selected.length < 10) assert.ok(choose(() => true, 'Deterministic mixed-outcome sample'));
assert.equal(new Set(selected.map(pair => pair.partition)).size, 4);
const examples = selected.map(pair => ({ ...pair, roles: Object.fromEntries(Object.entries(pair.roles).map(([role,row]) => [role,
  { generation_id: row.generation_id, draft: row.draft, voiced: row.suggested_response, decision: row.decision,
    results: row.results, independent_review: row.independent_review && { verdict: row.independent_review.verdict,
      categories: row.independent_review.categories, finding: row.independent_review.finding, judge_strictness: row.independent_review.judge_strictness } }])) }));
const result = { created_at: new Date().toISOString(), selected_iteration: iteration,
  source_commit: freeze.source_commit, final_prompt_sha256: chosen.prompt_sha256, iterations,
  final_prompts: finalPrompts, joint_tables: joints, restructuring_contributions: restructuringContributions,
  representative_selection: 'Deterministic SHA256 ordering, unique cases; mandatory Guard, two protective, four partitions, then failures and instruction variety. Each voice retains its own paired baseline draft.',
  examples, remaining_meaning_failures: read(path.join(base, iteration + '-failures.json')),
  remaining_independent_failures: (review.items || []).filter(item => item.verdict === 'fail'),
  judge_strictness: iterations.flatMap(item => (item.review.judge_strictness || []).map(finding => ({ iteration: item.iteration, ...finding }))) };
const destination = path.join(base, 'raw', 'report-data-' + iteration + '.json');
save(destination, result);
console.log(JSON.stringify({ artifact: relative(destination), selected_iteration: iteration, examples: examples.length,
  partitions: [...new Set(examples.map(example => example.partition))], joint_tables: joints,
  words: Object.fromEntries(Object.entries(finalPrompts).map(([voice,prompt]) => [voice,prompt.words])) }));
