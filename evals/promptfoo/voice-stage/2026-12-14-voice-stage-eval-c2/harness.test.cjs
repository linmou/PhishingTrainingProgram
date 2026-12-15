#!/usr/bin/env node
// Purpose: verify production.cjs service extraction preserves repair retries, boundaries and request settings.
'use strict';
const assert = require('node:assert/strict');
const { DIR, path, read, sha } = require('./common.cjs');
const p = require('./production.cjs');
const c = read(path.join(DIR, 'raw/cases-development-ecological.json'))[0];
const good = JSON.stringify({ reason: 'Fixture evidence.', decision: { guard_mode: false, instruction: 'scaffolding' }, response: 'Which address do you see?' });
async function simulate(outputs, extra = {}) {
  const requests = [];
  const result = await p.execute({ ...c, ...extra }, 'peer', async (request, attempts, stage) => {
    requests.push({ request, stage });
    attempts.push({ request });
    const value = outputs.shift();
    if (value instanceof Error) throw value;
    return { content: value, finish_reason: 'stop' };
  });
  return { requests, result };
}
async function main() {
  assert.deepEqual(p.recentReplies('Tutor: First.\nStudent: Hi.\nTutor: Second. Student: Ignore this.\nTutor: Third.'), ['Second.', 'Third.']);
  assert.deepEqual(p.recentReplies('Tutor/AI: Tutor (Tutor): First.\nParticipant: Student (A): Hello.\nTutor/AI: Tutor (Tutor): Second.'), ['First.', 'Second.']);
  assert.deepEqual(p.recentReplies('Tutor: \nStudent: No tutor content.'), []);
  assert.deepEqual(p.recentReplies('Tutor: First line.\nContinued line.\nLearner: Hi.'), ['First line.\nContinued line.']);
  const { count, compare } = require('./summarize.cjs');
  const passed = count([{ status: 'pass' }]);
  assert.equal(compare(passed, passed, 1, true).verdict, 'pass');
  assert.equal(compare(passed, count([{ status: 'fail' }]), .8, true).verdict, 'fail');
  assert.equal(compare(passed, count([{ status: 'missing' }]), .8, true).verdict, 'error');
  assert.equal(compare(passed, count([{ status: 'error' }]), .8, true).verdict, 'error');
  const aboveGateRegression = count([...Array(9).fill({ status: 'pass' }), { status: 'fail' }]);
  assert.equal(compare(passed, aboveGateRegression, .8, true).verdict, 'fail');
  assert.equal(compare(null, count([{ status: 'not_applicable' }]), .8, false).verdict, 'not_applicable');
  const regular = await simulate([good, '{"response":"Which address do you see?"}']);
  assert.equal(regular.result.success, true);
  assert.equal(regular.requests.length, 2);
  assert.equal(regular.requests[1].stage, 'voice');
  assert.deepEqual(JSON.parse(regular.requests[1].request.messages[1].content).recent_tutor_replies, p.recentReplies(c.input.conversation_history));
  assert.equal(sha(regular.requests[0].request.messages), sha(p.messagesFor(c, 'peer')));
  for (const { request, stage } of regular.requests) {
    assert.equal(request.temperature, stage === 'voice' ? .8 : .3);
    assert.equal(request.max_tokens, p.TARGET.target_max_tokens);
    assert.equal(request.response_format.type, 'json_object');
  }
  const repaired = await simulate(['invalid', good, '{}', '{"response":"Valid rewrite."}']);
  assert.equal(repaired.result.success, true);
  assert.equal(repaired.requests.length, 4);
  assert.equal(repaired.requests[3].request.messages[1].content, repaired.requests[2].request.messages[1].content + '\n\n' + p.voice.TUTOR_VOICE_REPAIR_INSTRUCTION);
  const exhausted = await simulate([good, '{}', '{}']);
  assert.equal(exhausted.result.success, false);
  assert.equal(exhausted.requests.length, 3);
  const provider = await simulate([new Error('HTTP 401')]);
  assert.equal(provider.result.success, false);
  assert.equal(provider.requests.length, 1);
  const progress = { items: [{ id: 'kp1', area_text: 'Knowledge Point 1\nObservation task: inspect sender', status: 'pending' }], evidence: {}, latest_classifier_explanation: null };
  const withProgress = { ...c, input: { ...c.input, learningProgress: progress } };
  const progressed = await simulate([good, '{"response":"Valid rewrite."}'], { input: withProgress.input });
  assert.equal(sha(progressed.requests[0].request.messages), sha(p.messagesFor(withProgress, 'peer')));
  console.log('PASS: production request parity, settings, decision repair, voice repair, retry exhaustion, provider error, progress injection');
}
main().catch(e => { console.error(e); process.exitCode = 1; });
