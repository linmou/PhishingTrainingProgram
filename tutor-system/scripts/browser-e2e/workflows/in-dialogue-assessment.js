#!/usr/bin/env node
// Purpose: verify inline assessment answers, retry, terminal unlock and persisted learning progress with controlled questions.
'use strict';

const assert = require('node:assert/strict');
const path = require('node:path');
const { assessmentRoom, deliverFixedAssessment } = require('./assessment-fixture');
const { assertAssessmentGate, assertBoundAnswers, assertReadOnlyAssessment } = require('./assessment-browser-checks');
const { assertSavedResult } = require('./assessment-result-checks');
const { assertQueueState } = require('./exit-assessment');
const { assertInDialogueFollowUp } = require('./assessment-delivery');
const { openRoom, insert, query, requestId, managementQuery, waitForMatch, captureResponses, writeJson, screenshot, TIMEOUT } = require('../browser-e2e-support');

function assertInlineOutcome(rows, delivered, progress, expected) {
  assertQueueState(rows, [delivered], [{ lifecycle: expected.lifecycle, attempts: expected.attempts }]);
  assert.equal(rows[0].item_id, expected.itemId, 'Inline assessment changed its learning target');
  assert.equal(rows[0].terminal_result, expected.lifecycle, 'Inline result is not terminal');
  assert(rows[0].closed_at, 'Inline assessment has no closing timestamp');
  assert.equal(progress.id, expected.itemId, 'Progress belongs to another learning target');
  assert.equal(progress.status, expected.lifecycle === 'passed' ? 'covered' : 'needs_review');
  assert.equal(progress.understanding_level, expected.lifecycle === 'passed' ? 'good' : 'basic');
}

function assertTutorResultContext(calls, resultMessageId) {
  assert(resultMessageId, 'Missing terminal result message ID');
  const tutorCall = calls.find(call => call.url.includes('/ai-api') && call.status === 200 && call.response?.data?.content);
  assert(tutorCall, 'Failed-result follow-up did not reach the tutor provider');
  const ecological = tutorCall.request.messages.flatMap(message => message.content.split('\n')).flatMap(line => {
    try { return [JSON.parse(line)]; } catch { return []; }
  }).find(value => typeof value?.conversation_history === 'string');
  assert(ecological, 'Tutor request omitted ordinary dialogue history');
  assert(ecological.conversation_history.includes(`[message ${resultMessageId};`),
    'Tutor request history omitted the exact terminal result message ID');
  return tutorCall;
}

module.exports = async function inDialogueAssessment(ctx) {
  const evidence = { stage: 'fixture', status: 'running', transitions: [], answers: [] };
  const persist = () => writeJson(path.join(ctx.evidenceDir, 'in-dialogue-assessment.json'), evidence);
  let room;
  let before;
  try {
    const fixture = await assessmentRoom({ ...ctx, kind: 'assessment-answer-pass', existingRoom: async kind => {
      room = await ctx.existingRoom(kind);
      before = (await query(ctx.client, 'rooms',
        'in_room_assessment_enabled,assessment_timing,assessment_timing_locked', 'id', room.id))[0];
      assert(before && ['exit', 'in_dialogue'].includes(before.assessment_timing), 'Missing fixture timing');
      const configured = await ctx.client.from('rooms').update({
        in_room_assessment_enabled: true, assessment_timing: 'in_dialogue', assessment_timing_locked: false
      }).eq('id', room.id);
      assert.equal(configured.error, null, 'Could not configure inline fixture');
      evidence.settings_before = before;
      evidence.settings = (await query(ctx.client, 'rooms',
        'in_room_assessment_enabled,assessment_timing,assessment_timing_locked', 'id', room.id))[0];
      assert.deepEqual(evidence.settings, {
        in_room_assessment_enabled: true, assessment_timing: 'in_dialogue', assessment_timing_locked: false
      });
      persist();
      return room;
    } });
    evidence.room_id = fixture.room.id;
    const partialTarget = fixture.items[0];
    const pendingTarget = fixture.items.find(item => item.area_text === 'Verify a payment warning using a saved contact');
    assert.equal(pendingTarget?.status, 'pending', 'Missing Pending target');
    const direct = await insert(ctx.client, 'messages', {
      room_id: room.id, user_id: ctx.student.id, user_role: 'student',
      content: 'For a payment warning I would call a saved official contact myself, instead of its supplied number.'
    });
    const { data: applied, error } = await ctx.client.rpc('apply_transfer_message_analysis_v1', {
      p_room_id: room.id, p_message_id: direct.id, p_actor_id: ctx.tutor.id, p_request_id: requestId(),
      p_analysis: { events: [{ item_id: pendingTarget.id, kind: 'demonstrated_understanding', evidence_type: 'action',
        evidence_message_id: direct.id, evidence_quote: direct.content,
        explanation: 'Controlled learner-owned independent verification evidence.' }],
      explanation: 'Controlled Pending to Covered fixture.' }
    });
    if (error) throw new Error(`Inline direct coverage: ${error.message}`);
    const progressFor = async itemId => (await query(ctx.client, 'checklist_items', '*', 'id', itemId))[0];
    assert.equal((await progressFor(pendingTarget.id)).status, 'covered');
    evidence.transitions.push({ from: 'pending', to: 'covered', item_id: pendingTarget.id, message: direct, analysis: applied });
    evidence.transitions.push({ from: 'partially_covered', to: 'covered', item_id: partialTarget.id, message: fixture.focus });
    evidence.learning_updates = await query(ctx.client, 'checklist_updates', '*', 'item_id', partialTarget.id);
    assert(evidence.learning_updates.some(update => update.new_status === 'partially_covered'), 'Partial transition was not persisted');
    assert(evidence.learning_updates.some(update => update.new_status === 'covered'), 'Partial to Covered transition was not persisted');
    const prepare = async () => {
      const result = await ctx.client.rpc('prepare_transfer_assessment_context_v1', {
        p_room_id: room.id, p_focus_student_message_id: direct.id, p_checklist_id: fixture.checklist.id,
        p_actor_id: ctx.tutor.id, p_request_id: requestId()
      });
      if (result.error) throw new Error(`Inline readiness: ${result.error.message}`);
      return result.data;
    };
    evidence.initial_readiness = await prepare();
    assert(evidence.initial_readiness.context.eligible_assessment_item_ids.includes(pendingTarget.id));
    assert(evidence.initial_readiness.context.eligible_assessment_item_ids.includes(partialTarget.id));
    const popup = ctx.studentPage.getByRole('dialog', { name: 'Before you leave' });
    for (const [target, focus, selections] of [[pendingTarget, direct, ['B']], [partialTarget, fixture.focus, ['A', 'A']]]) {
      evidence.stage = target.id === pendingTarget.id ? 'pending_pass' : 'partial_retry_fail'; persist();
      const delivered = await deliverFixedAssessment(ctx, { ...fixture, focus, items: [target] });
      const question = ctx.studentPage.getByTestId(`public-assessment-${delivered.assessment_id}`);
      await question.waitFor({ timeout: TIMEOUT });
      assert.equal(await popup.count(), 0, 'Inline question opened an exit dialog');
      if (target.id === pendingTarget.id) {
        await ctx.studentPage.getByRole('link', { name: 'Back to Dashboard' }).click();
        await ctx.studentPage.waitForURL(url => !url.hash.startsWith('#/room/'), { timeout: TIMEOUT });
        assert.equal(await popup.count(), 0, 'Open inline question intercepted room departure');
        await openRoom(ctx.studentPage, ctx.appUrl, room.id);
        await question.waitFor({ timeout: TIMEOUT });
      }
      const gates = [await assertAssessmentGate(ctx.studentPage, true)];
      assert((await ctx.studentPage.locator('textarea.comment-input-field').getAttribute('placeholder'))?.trim(),
        'Locked composer has no explanation');
      const priorIds = (await query(ctx.client, 'messages', 'id', 'room_id', room.id)).map(message => message.id);
      const results = [];
      for (const [index, selected] of selections.entries()) {
        await question.locator(`input[value="${selected}"]`).check();
        await question.getByRole('button', { name: 'Submit answer' }).click();
        const messages = await waitForMatch(() => query(ctx.client, 'messages', '*', 'room_id', room.id),
          rows => rows.some(row => row.assessment_event?.assessment_id === delivered.assessment_id &&
            row.assessment_event.kind === 'result' && row.assessment_event.attempt_number === index + 1),
          'persisted inline assessment result');
        const result = messages.find(row => row.assessment_event?.assessment_id === delivered.assessment_id &&
          row.assessment_event.kind === 'result' && row.assessment_event.attempt_number === index + 1);
        await ctx.studentPage.getByTestId(`assessment-result-${result.id}`).waitFor({ timeout: TIMEOUT });
        const outcome = selected === 'B' ? 'passed' : index === 0 ? 'retry' : 'failed';
        assertSavedResult(result, outcome, index + 1, delivered.assessment);
        results.push(result);
        if (outcome === 'retry') {
          await question.getByRole('button', { name: 'Submit answer' }).waitFor({ timeout: TIMEOUT });
          gates.push(await assertAssessmentGate(ctx.studentPage, true));
        }
      }
      await ctx.studentPage.locator('textarea.comment-input-field:not([disabled])').waitFor({ timeout: TIMEOUT });
      gates.push(await assertAssessmentGate(ctx.studentPage, false));
      await assertReadOnlyAssessment(question);
      const messages = await query(ctx.client, 'messages', '*', 'room_id', room.id);
      const answers = assertBoundAnswers(messages, ctx.student.id, delivered.assessment_id,
        delivered.question_message_id, selections.map(selected => [selected]), priorIds);
      const rows = await managementQuery(ctx.config,
        `select id,item_id,question_message_id,lifecycle,attempt_count,terminal_result,closed_at
         from private.transfer_assessments where id='${delivered.assessment_id}'::uuid`);
      const progress = await progressFor(target.id);
      assertInlineOutcome(rows, delivered, progress, {
        itemId: target.id, lifecycle: selections.length === 1 ? 'passed' : 'failed', attempts: selections.length
      });
      const readiness = await prepare();
      assert(!readiness.context.eligible_assessment_item_ids.includes(target.id), 'Ended target was offered again');
      evidence.answers.push({ delivered, answers, results, rows, progress, gates, readiness }); persist();
    }
    await openRoom(ctx.tutorPage, ctx.appUrl, room.id);
    await ctx.tutorPage.locator('button[title="Learning Progress Checklist"]').click();
    const failedItem = ctx.tutorPage.locator('.checklist-item').filter({ hasText: partialTarget.area_text });
    await failedItem.locator('.checklist-item-header').click();
    assert.equal(await failedItem.locator('.status-select').inputValue(), 'needs_review', 'Tutor did not show Needs review');
    evidence.stage = 'failed_result_follow_up';
    const failedResult = evidence.answers.at(-1).results.at(-1);
    assert.equal(failedResult.assessment_event.outcome, 'failed');
    assert.equal(failedResult.assessment_event.terminal, true);
    evidence.follow_up_result_message_id = failedResult.id;
    persist();
    await ctx.tutorPage.getByTestId(`assessment-result-${failedResult.id}`).waitFor({ timeout: TIMEOUT });
    await ctx.tutorPage.locator('.checklist-close').click();
    const stop = await captureResponses(ctx.tutorPage, response =>
      response.url().includes('/functions/v1/ai-api') || response.url().includes('/functions/v1/assessment-api'));
    try {
      await ctx.tutorPage.locator('button.ai-generate-btn').click();
      await ctx.tutorPage.locator('.ai-suggestion-box .ai-suggestion-regenerate:not([disabled])').waitFor({ timeout: TIMEOUT });
    } finally {
      evidence.follow_up_function_calls = await stop();
      persist();
    }
    assertInDialogueFollowUp(evidence.follow_up_function_calls);
    evidence.follow_up_tutor_call = assertTutorResultContext(evidence.follow_up_function_calls, failedResult.id);
    persist();
    evidence.screenshot = await screenshot(ctx.studentPage, ctx.evidenceDir, 'in-dialogue-assessment-ended');
    await ctx.studentPage.getByRole('link', { name: 'Back to Dashboard' }).click();
    await ctx.studentPage.waitForURL(url => !url.hash.startsWith('#/room/'), { timeout: TIMEOUT });
    assert.equal(await popup.count(), 0, 'Leaving inline conversation opened an exit dialog');
    evidence.stage = 'complete'; evidence.status = 'pass'; persist();
    return evidence;
  } catch (error) {
    evidence.status = 'fail'; evidence.error = error.message; persist();
    throw error;
  } finally {
    if (room && before) {
      try {
        await ctx.detachRooms();
        const restored = await ctx.client.from('rooms').update(before).eq('id', room.id);
        assert.equal(restored.error, null, 'Failed to restore inline fixture settings');
        evidence.restored_settings = (await query(ctx.client, 'rooms',
          'in_room_assessment_enabled,assessment_timing,assessment_timing_locked', 'id', room.id))[0];
        assert.deepEqual(evidence.restored_settings, before); persist();
      } catch (error) {
        error.cleanupFailed = true;
        throw error;
      }
    }
  }
};

module.exports.assertInlineOutcome = assertInlineOutcome;
module.exports.assertTutorResultContext = assertTutorResultContext;
