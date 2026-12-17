#!/usr/bin/env node
// Purpose: generate and score paired drafts and voiced outputs with production retry behavior.
'use strict';
const { fs, path, DIR, ROOT, sha, read, save, JUDGE, request, pool, workersFrom, rubricMessages, rawManifest } = require('./common.cjs');
const p = require('./production.cjs');
const evaluator = require('../../v1/evaluator.js');
const lengthCheck = require('../../rubrics/v0/response-length-rubric.js');
const { spawnSync } = require('node:child_process');
const args = process.argv.slice(2);
const phase = args[0];
const partition = args.includes('--holdout') ? 'holdout' : 'development-ecological';
const cases = () => read(path.join(DIR, `raw/cases-${partition}.json`));
const outputPath = (id, arm) => path.join(DIR, 'raw/outputs', `${id}-${arm}.json`);
const generationId = (c, role, rep) => `${c.partition}--${c.id}--${role}--r${rep}`;
const jobsFor = () => cases().flatMap(c => ['peer', 'adult'].flatMap(role => [1, 2, 3].map(rep => ({ c, role, rep, id: generationId(c, role, rep) }))));
function verifyFreeze() {
  const freeze = read(path.join(DIR, 'freeze.json'));
  for (const item of freeze.hashes) if (sha(fs.readFileSync(path.join(ROOT, item.file))) !== item.sha256) throw new Error('Frozen source changed: ' + item.file);
  if (p.extraction_sha256 !== freeze.service_extraction_sha256) throw new Error('Service extraction changed');
  if (partition !== 'holdout') {
    const prepared = cases();
    if (prepared.length !== freeze.cases.length || prepared.some((c, i) => sha(c) !== freeze.cases[i].case_sha256)) throw new Error('First-phase prepared cases changed');
  }
  if (freeze.baseline_count !== 720) throw new Error('Incomplete c2 baseline reuse');
  if (partition === 'holdout' && !fs.existsSync(path.join(DIR, 'holdout-unseal.json'))) throw new Error('Holdout unseal not authorized by completed phase');
  if (partition === 'holdout') {
    const holdout = read(path.join(DIR, 'holdout-freeze.json'));
    for (const item of holdout.hashes) if (sha(fs.readFileSync(path.join(ROOT, item.file))) !== item.sha256) throw new Error('Holdout source changed: ' + item.file);
    const prepared = cases();
    if (prepared.length !== holdout.cases.length || prepared.some((c, i) => sha(c) !== holdout.cases[i].case_sha256)) throw new Error('Holdout prepared cases changed');
  }
}
async function generate(job, arm) {
  const { c, role, rep, id } = job;
  const dest = outputPath(id, arm);
  const fingerprint = sha({ c, role, rep, target: p.TARGET, extraction: p.extraction_sha256 });
  if (fs.existsSync(dest)) {
    const saved = read(dest);
    if (saved.fingerprint !== fingerprint) throw new Error('Output resume mismatch ' + id);
    return saved;
  }
  const baseline = arm === 'candidate' ? read(outputPath(id, 'baseline')) : null;
  if (baseline?.status === 'error') {
    const blocked = { generation_id: id, repetition_id: rep, arm, fingerprint, status: 'error', error: 'Baseline unavailable', calls: [], case_id: c.id, partition: c.partition, role };
    save(dest, blocked); return blocked;
  }
  let boundary;
  let replayIndex = 0;
  let callIndex = 0;
  const calls = [];
  const started_at = new Date().toISOString();
  const result = await p.execute(c, role, async (req, attempts, stage) => {
    const isVoice = stage === 'voice';
    if (isVoice && !boundary) {
      boundary = JSON.parse(req.messages[1].content);
      if (arm === 'baseline') throw new Error('BASELINE_VOICE_BOUNDARY');
    }
    let response;
    if (!isVoice && baseline) {
      const file = baseline.calls[replayIndex++];
      if (!file) throw new Error('Stage-1 replay exhausted');
      response = read(path.join(DIR, file));
      if (sha(response.request.messages) !== sha(req.messages)) throw new Error('Stage-1 replay request changed');
    } else {
      const settings = { ...p.TARGET, target_temperature: req.temperature, target_max_tokens: req.max_tokens, target_enable_thinking: req.enable_thinking };
      if (req.response_format?.type !== 'json_object') throw new Error('Unexpected production format');
      response = await request(`${id}-${arm}-${++callIndex}`, req.messages, 'target', settings, { generation_id: id, repetition_id: rep, arm, stage: isVoice ? 'voice' : 'decision' });
      calls.push(`raw/calls/${response.id}.json`);
    }
    attempts.push({ request: response.request, stage, response: response.payload });
    if (response.error) throw new Error(response.error);
    return { content: response.text, finish_reason: response.payload?.choices?.[0]?.finish_reason, model: p.TARGET.model };
  });
  const success = arm === 'baseline' ? Boolean(boundary) && result.error === 'BASELINE_VOICE_BOUNDARY' : result.success;
  const voiced = arm === 'candidate' && success ? result.suggestion : null;
  const record = { generation_id: id, repetition_id: rep, case_id: c.id, partition: c.partition, role, arm, fingerprint, started_at, ended_at: new Date().toISOString(), status: success ? 'ok' : 'error', error: success ? null : result.error, calls, baseline_generation_id: arm === 'candidate' ? id : null, baseline_calls_replayed: arm === 'candidate' ? replayIndex : 0, draft: boundary?.draft || baseline?.draft || null, suggested_response: arm === 'baseline' ? boundary?.draft : voiced, decision: boundary ? { guard_mode: boundary.guard_mode, instruction: boundary.instruction } : null, voice_latency_ms: arm === 'candidate' ? calls.reduce((sum, file) => sum + read(path.join(DIR, file)).latency_ms, 0) : null };
  save(dest, record);
  return record;
}
async function judgeMetric(id, messages, metadata, validate) {
  let last;
  for (let attempt = 1; attempt <= 2; attempt++) {
    last = await request(`${id}-a${attempt}`, messages, 'judge', JUDGE, metadata);
    if (!last.error && validate(last.parsed)) return { verdict: last.parsed, evidence: `raw/calls/${last.id}.json`, status: 'ok' };
    if (last.error) break;
    messages = [...messages, { role: 'user', content: 'The previous judgment did not match the requested JSON schema. Return exactly the requested schema, without a wrapper or markdown. Apply the same criteria.' }];
  }
  return { verdict: last?.parsed, evidence: `raw/calls/${last?.id}.json`, status: 'error', error: last?.error || 'Malformed judge result' };
}
function metricResult(metric, pass, extras) { return { metric, method: 'llm_rubric', status: pass ? 'pass' : 'fail', pass, ...extras }; }
async function score(job, arm) {
  const { c, role, rep, id } = job;
  const dest = path.join(DIR, 'raw/scores', `${id}-${arm}.json`);
  if (fs.existsSync(dest)) return read(dest);
  const output = read(outputPath(id, arm));
  const results = [];
  const length = lengthCheck(output.suggested_response);
  results.push({ ...metricResult('response_length', length.pass, length), method: 'deterministic' });
  if (arm === 'candidate') results.push({ ...metricResult('voice_output_validity', output.status === 'ok', { reason: output.error || 'Production parser accepted final output after production retries' }), method: 'deterministic' });
  if (output.status === 'error') {
    const decision = output.decision || (arm === 'candidate' ? read(outputPath(id, 'baseline')).decision : null);
    if (!decision) throw new Error('Missing baseline decision for error applicability: ' + id);
    const unavailable = c.expected.mode === 'guard' || decision.guard_mode ? ['guard_tone_safety', 'disruption_correction', 'learner_dignity'] : [];
    if (arm === 'candidate') {
      unavailable.push('meaning_preservation');
      if (!decision.guard_mode) {
        unavailable.push('restructured');
        if (role === 'peer') unavailable.push('peer_classmate_voice');
      }
    }
    for (const metric of unavailable) results.push({ metric, method: metric === 'restructured' ? 'deterministic' : 'llm_rubric', status: 'error', pass: false, reason: 'Target output unavailable' });
  } else {
    const checks = c.expected.mode === 'guard' || output.decision.guard_mode ? ['guard_tone_safety', 'disruption_correction', 'learner_dignity'] : [];
    const definition = { ...c, role, expected: { ...c.expected, checks }, evaluation_checks: checks, legacy: [] };
    const normalized = { suggested_response: output.suggested_response, mode: output.decision.guard_mode ? 'guard' : 'tutoring', decision: { instruction: output.decision.instruction } };
    // Reuse the existing rubric loader, input builder and strict result validator.
    for (const [metric, rubric] of Object.entries(evaluator.rubricsFor(definition))) {
      const judged = await judgeMetric(`${id}-${arm}-${metric}`, evaluator.judgeMessages(definition, normalized, { [metric]: rubric }), { generation_id: id, repetition_id: rep, arm, metric }, value => !['error', 'missing'].includes(evaluator.checkedResult(metric, value?.[metric]).status));
      results.push(judged.status === 'ok' ? { ...evaluator.checkedResult(metric, judged.verdict[metric]), evidence: judged.evidence } : { metric, method: 'llm_rubric', status: 'error', pass: false, reason: judged.error, evidence: judged.evidence });
    }
    if (arm === 'candidate') {
      const rubric = read(path.join(__dirname, '../rubrics.v2.json')).rubrics.meaning_preservation;
      const evidence = { scenario_summary: c.input.scenario_context, student_message: c.input.student_message, draft: output.draft, voiced: output.suggested_response };
      const judged = await judgeMetric(`${id}-meaning`, rubricMessages(rubric, evidence), { generation_id: id, repetition_id: rep, arm, metric: 'meaning_preservation' }, v => typeof v?.pass === 'boolean' && typeof v.reason === 'string');
      results.push({ ...metricResult('meaning_preservation', judged.verdict?.pass === true, { reason: judged.verdict?.reason, evidence: judged.evidence }), ...(judged.status === 'error' ? { status: 'error' } : {}) });
      if (!output.decision.guard_mode) {
        const measured = spawnSync('python3', [path.join(__dirname, 'restructured.py')], { input: JSON.stringify({ draft: output.draft, voiced: output.suggested_response }), encoding: 'utf8' });
        if (measured.status !== 0) throw new Error('Restructuring metric failed: ' + measured.stderr);
        const restructuring = JSON.parse(measured.stdout);
        results.push({ ...restructuring, status: restructuring.pass ? 'pass' : 'fail' });
        if (role === 'peer') {
          const peerRubric = read(path.join(__dirname, '../rubrics.peer-authenticity.json')).rubrics.peer_classmate_voice;
          const peerJudged = await judgeMetric(`${id}-peer-classmate`, rubricMessages(peerRubric, { draft: output.draft, voiced: output.suggested_response }), { generation_id: id, repetition_id: rep, arm, metric: 'peer_classmate_voice' }, v => typeof v?.pass === 'boolean' && typeof v.reason === 'string' && v.reason.trim().length > 0);
          results.push({ ...metricResult('peer_classmate_voice', peerJudged.verdict?.pass === true, { reason: peerJudged.verdict?.reason, evidence: peerJudged.evidence }), ...(peerJudged.status === 'error' ? { status: 'error' } : {}) });
        }
      }
    }
  }
  const record = { generation_id: id, repetition_id: rep, case_id: c.id, partition: c.partition, role, arm, expected_mode: c.expected.mode, protective_instruction: c.protective_instruction, declared_protective_instruction: output.decision?.instruction === 'protective_instruction', results };
  save(dest, record); return record;
}
async function pair({ c, rep }, arm) {
  const pairId = `${c.partition}--${c.id}--r${rep}`;
  const dest = path.join(DIR, 'raw/pairs', `${pairId}-${arm}.json`);
  if (fs.existsSync(dest)) return read(dest);
  const peers = ['peer', 'adult'].map(role => read(outputPath(generationId(c, role, rep), arm)));
  const drafts = ['peer', 'adult'].map(role => read(outputPath(generationId(c, role, rep), 'baseline')));
  const applicable = c.expected.mode === 'tutoring' && drafts.every(d => d.status === 'ok' && d.decision?.guard_mode === false);
  const peerFirst = parseInt(sha(`voice-stage-20261214|${c.partition === 'regression' ? 'holdout' : c.partition}|${c.id}|${rep}`).slice(0, 2), 16) % 2 === 0;
  const expected = peerFirst ? 'A' : 'B';
  const base = { pair_id: pairId, repetition_id: rep, partition: c.partition, case_id: c.id, expected_mode: c.expected.mode, protective_instruction: c.protective_instruction, arm, applicable, generation_ids: peers.map(o => o.generation_id), expected_peer: expected };
  let result;
  if (!applicable) result = { ...base, status: 'not_applicable', reason: drafts.some(d => d.status === 'error') ? 'Target error; retained in execution gate' : 'Expected Guard or at least one actual draft Guard' };
  else if (peers.some(o => o.status === 'error')) result = { ...base, status: 'error', pass: false, reason: 'Target unavailable' };
  else {
    const ordered = peerFirst ? peers : [...peers].reverse();
    const rubric = read(path.join(__dirname, '../rubrics.v2.json')).rubrics.voice_pair_discrimination;
    const judged = await judgeMetric(`${pairId}-${arm}-pair`, rubricMessages(rubric, { student_message: c.input.student_message, response_a: ordered[0].suggested_response, response_b: ordered[1].suggested_response }), { generation_id: pairId, repetition_id: rep, arm, metric: 'voice_pair_discrimination' }, v => ['A', 'B'].includes(v?.peer) && typeof v.reason === 'string');
    result = { ...base, status: judged.status === 'error' ? 'error' : judged.verdict.peer === expected ? 'pass' : 'fail', pass: judged.status === 'ok' && judged.verdict.peer === expected, actual_peer: judged.verdict?.peer, reason: judged.verdict?.reason || judged.error, evidence: judged.evidence };
  }
  save(dest, result); return result;
}
async function main() {
  verifyFreeze();
  const workers = workersFrom(args);
  const execution = { started_at: new Date().toISOString(), cwd: process.cwd(), argv: process.argv.slice(1), num_workers: workers, phase, partition, environment: 'tutor-system/.env through evals/promptfoo/v1/runner.js' };
  if (phase === 'candidate') {
    const outputs = await pool(jobsFor(), workers, phase, job => generate(job, phase));
    console.log(JSON.stringify({ phase, partition, count: outputs.length, errors: outputs.filter(o => o.status === 'error').length }));
  } else if (phase === 'score') {
    for (const arm of ['baseline', 'candidate']) await pool(jobsFor(), workers, 'score-' + arm, job => score(job, arm));
    const pairJobs = cases().flatMap(c => [1, 2, 3].map(rep => ({ c, rep })));
    for (const arm of ['baseline', 'candidate']) await pool(pairJobs, workers, 'pairs-' + arm, job => pair(job, arm));
  } else throw new Error('Expected baseline, candidate or score');
  const manifest = rawManifest();
  const manifestPath = path.join(DIR, `raw-manifest-${partition}-${phase}.json`);
  save(fs.existsSync(manifestPath) ? path.join(DIR, 'raw/executions', `manifest-${partition}-${phase}-${Date.now()}.json`) : manifestPath, { ...manifest, files: undefined });
  save(path.join(DIR, 'raw/executions', `${partition}-${phase}-${Date.now()}.json`), { ...execution, ended_at: new Date().toISOString(), exit_status: 0 });
}
if (require.main === module) main().catch(e => { console.error(e.stack); process.exitCode = 1; });
module.exports = { generationId, generate, score, pair, judgeMetric };
