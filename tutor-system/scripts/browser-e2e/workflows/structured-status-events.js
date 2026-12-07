#!/usr/bin/env node
// Purpose: exercise real field-level analysis and persisted coverage through a learner browser journey.
'use strict';

const assert = require('node:assert/strict');
const path = require('node:path');
const { openRoom, sendStudentMessage, insert, query, managementQuery, captureResponses,
  screenshot, writeJson, requestId } = require('../browser-e2e-support');

const TARGET = Object.freeze({
  area_text: 'Account warning link\nObservation task: Recognize that testdrive.info does not match the official social media platform domain.\nBehavior task: Avoid the warning link and open the official app independently to check the account.',
  learning_fields: {
    observation: 'Recognize that testdrive.info does not match the official social media platform domain.',
    behavior: 'Avoid the warning link and open the official app independently to check the account.',
  },
  item_type: 'detection_area', priority: 'important',
});

// These are scripted learner inputs. Provider judgments and database transitions remain live.
const STEPS = Object.freeze([
  { id: 'observation', content: 'The warning link says testdrive.info, which does not match the official social media platform domain.',
    status: 'partially_covered', kind: 'initial_signal', proofs: { observation: ['demonstrated', 'observation'] } },
  { id: 'behavior', content: 'I would avoid that warning link and open the official app myself to check my account.',
    status: 'covered', kind: 'demonstrated_understanding', proofs: { observation: ['demonstrated', 'observation'], behavior: ['demonstrated', 'behavior'] } },
  { id: 'contradiction', content: 'Actually, I would click the warning link and sign in there without opening my official app separately.',
    status: 'needs_review', kind: 'contradiction', proofs: { behavior: ['contradiction', 'contradiction'] } },
  { id: 'repair-observation', content: 'I was wrong. The warning link is testdrive.info, not the official social media platform domain.',
    status: 'partially_covered', kind: 'post_repair_signal', proofs: { observation: ['demonstrated', 'repair-observation'] } },
  { id: 'repair-behavior', content: 'I will avoid that warning link and open the official app independently to check my account.',
    status: 'covered', kind: 'demonstrated_understanding', proofs: { observation: ['demonstrated', 'repair-observation'], behavior: ['demonstrated', 'repair-behavior'] } },
  { id: 'unrelated', content: 'What is the weather today?', status: 'covered', kind: null,
    proofs: { observation: ['demonstrated', 'repair-observation'], behavior: ['demonstrated', 'repair-behavior'] } },
]);

function assertFieldState(row, expected, messages, owner) {
  assert.equal(row.checklist_id, owner.checklist_id, 'Progress belongs to another checklist');
  assert.equal(owner.student_id, owner.expected_student_id, 'Progress belongs to another learner');
  assert.equal(row.status, expected.status, 'Unexpected field-derived status');
  assert.equal(row.understanding_level, expected.status === 'covered' ? 'good' : 'basic');
  assert.deepEqual(Object.keys(row.field_evidence).sort(), Object.keys(expected.proofs).sort(), 'Missing or unexpected field proof');
  for (const [field, [verdict, source]] of Object.entries(expected.proofs)) {
    const proof = row.field_evidence[field];
    assert.equal(proof.verdict, verdict, `${field} verdict`);
    assert.equal(proof.target_revision, row.learning_fields_version, `${field} stale revision`);
    assert.equal(proof.source_message_id, messages[source]?.id, `${field} wrong source message`);
    assert.equal(messages[source]?.user_id, owner.expected_student_id, `${field} wrong learner evidence`);
    assert(typeof proof.evidence_quote === 'string' && proof.evidence_quote.trim() &&
      messages[source].content.includes(proof.evidence_quote), `${field} quote absent from learner source`);
    assert(typeof proof.explanation === 'string' && proof.explanation.trim(), `${field} missing rationale`);
  }
}

async function structuredStatusEvents(ctx) {
  const room = await ctx.existingRoom('assessment-delivery');
  await insert(ctx.client, 'sessions', { room_id: room.id, tutor_id: ctx.tutor.id, student_id: ctx.student.id, status: 'active' });
  const initialized = await ctx.client.rpc('initialize_transfer_checklist_v1', {
    p_room_id: room.id, p_student_id: ctx.student.id, p_actor_id: ctx.tutor.id, p_items: [TARGET],
  });
  assert.equal(initialized.error, null, 'Structured initialization failed');
  const checklistId = initialized.data.checklist_id;
  const owner = (await query(ctx.client, 'session_checklists', 'id,student_id', 'id', checklistId))[0];
  const columns = 'id,checklist_id,status,understanding_level,learning_fields,learning_fields_version,field_evidence';
  const items = await query(ctx.client, 'checklist_items', columns, 'checklist_id', checklistId);
  assert.equal(items.length, 1);
  const item = items[0];
  assert.deepEqual(item.learning_fields, TARGET.learning_fields);
  const messages = {};
  const evidence = { scripted_learner: true, room_id: room.id, checklist_id: checklistId, item, owner, steps: [], bypass: [] };
  const persist = () => writeJson(path.join(ctx.evidenceDir, 'structured-status-events.json'), evidence);
  persist();
  await openRoom(ctx.studentPage, ctx.appUrl, room.id);

  for (const step of STEPS) {
    const before = new Set((await query(ctx.client, 'messages', 'id', 'room_id', room.id)).map(row => row.id));
    const stop = await captureResponses(ctx.studentPage, response => response.url().includes('/functions/v1/assessment-api'));
    const record = { ...step, calls: [] };
    evidence.steps.push(record);
    try {
      await Promise.all([
        sendStudentMessage(ctx.studentPage, step.content),
        ctx.studentPage.waitForResponse(response => response.url().includes('/functions/v1/assessment-api') &&
          response.request().postDataJSON()?.operation === 'analyze_message' &&
          !before.has(response.request().postDataJSON()?.message_id), { timeout: 180000 }),
      ]);
    } finally { record.calls = await stop(); persist(); }
    const message = (await query(ctx.client, 'messages', 'id,content,user_id', 'room_id', room.id))
      .find(row => !before.has(row.id) && row.user_id === ctx.student.id && row.content === step.content);
    assert(message?.id, 'Learner input was not persisted');
    messages[step.id] = message;
    record.message = message;
    record.progress = (await query(ctx.client, 'checklist_items', columns, 'id', item.id))[0];
    record.inbox = await managementQuery(ctx.config,
      `select item_id,event_kind,event_payload,processing_state from private.learning_event_inbox where room_id='${room.id}'::uuid and source_message_id='${message.id}'::uuid order by created_at`);
    persist();
    const call = record.calls.find(entry => entry.request?.operation === 'analyze_message' && entry.request.message_id === message.id);
    assert.equal(call?.status, 200, `Analysis failed: ${JSON.stringify(call?.response)}`);
    const events = record.inbox.find(row => row.event_kind === 'analysis_complete')?.event_payload?.analysis?.events;
    assert(Array.isArray(events), 'Missing recorded model analysis');
    assert.deepEqual(events.filter(event => event.item_id === item.id).map(event => event.kind), step.kind ? ['component_signal'] : []);
    const applied = record.inbox.filter(row => row.item_id === item.id && row.processing_state === 'applied');
    assert.deepEqual(applied.map(row => row.event_kind), step.kind ? [step.kind] : []);
    assertFieldState(record.progress, step, messages, { checklist_id: checklistId, student_id: owner.student_id, expected_student_id: ctx.student.id });

    if (step.id === 'observation') {
      for (const [actor, updates, code] of [
        [ctx.tutor.id, { status: 'covered' }, 'ALL_LEARNING_FIELDS_REQUIRED'],
        [ctx.tutor.id, { understanding_level: 'good' }, 'ALL_LEARNING_FIELDS_REQUIRED'],
        [ctx.student.id, { status: 'covered' }, 'FORBIDDEN'],
      ]) {
        const response = await fetch(`${ctx.config.projectUrl}/functions/v1/assessment-api`, {
          method: 'POST', headers: { apikey: ctx.config.anonKey, Authorization: `Bearer ${ctx.config.anonKey}`,
            'Content-Type': 'application/json', 'x-application-user-id': actor, 'x-practice-contract': 'cyberbullying-v2' },
          body: JSON.stringify({ operation: 'edit_learning_progress', request_id: requestId(), room_id: room.id,
            item_id: item.id, action: updates.status ? 'set_status' : 'set_understanding', updates }),
        });
        const result = { actor_id: actor, updates, status: response.status, body: await response.json() };
        evidence.bypass.push(result); persist();
        assert(response.status >= 400 && response.status < 500, 'Unsupported manual coverage was accepted');
        assert.equal(result.body?.error?.code, code);
        assert.deepEqual((await query(ctx.client, 'checklist_items', columns, 'id', item.id))[0], record.progress, 'Denied edit changed progress');
      }
    }
    await openRoom(ctx.tutorPage, ctx.appUrl, room.id);
    await ctx.tutorPage.locator('button[title="Learning Progress Checklist"]').click();
    const card = ctx.tutorPage.locator('.checklist-item').filter({ hasText: 'Account warning link' });
    await card.locator('.checklist-item-header').click();
    assert.equal(await card.locator('.status-select').inputValue(), step.status);
    assert.equal(await card.locator('.status-select option[value="covered"]').isDisabled(), step.status !== 'covered');
    record.screenshot = await screenshot(ctx.tutorPage, ctx.evidenceDir, `structured-${step.id}`);
    persist();
  }
  return evidence;
}

module.exports = structuredStatusEvents;
module.exports.assertFieldState = assertFieldState;
module.exports.STEPS = STEPS;
module.exports.TARGET = TARGET;
