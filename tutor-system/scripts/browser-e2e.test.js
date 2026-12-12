#!/usr/bin/env node
// File: scripts/browser-e2e.js and browser-e2e/browser-e2e-support.js. Purpose: verify project selection, workflow cleanup, and learner message submission.
// Also covers assessment-browser-checks.js binding/gates and assessment-delivery.js policy preflight.
'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { EventEmitter } = require('node:events');
const { chromium } = require('playwright');
const { configFromEnv, guardProject, assertProjectTraffic, extractedTargets, existingRoom, sendStudentMessage, PROJECT_URL, ROOMS, selectWorkflows, runWorkflows, shouldRetainLease } = require('./browser-e2e');
const { deliverFixedAssessment } = require('./browser-e2e/workflows/assessment-fixture');
const { templateChecklistItems } = require('./browser-e2e/workflows/transfer-status-events');
const { assertAssessmentGate, assertBoundAnswers, assertFirstPassResult, openExitAssessment, assertExitResult } = require('./browser-e2e/workflows/assessment-browser-checks');
const assessmentDelivery = require('./browser-e2e/workflows/assessment-delivery');
const exitAssessment = require('./browser-e2e/workflows/exit-assessment');
const inDialogueAssessment = require('./browser-e2e/workflows/in-dialogue-assessment');
const assessmentAnswer = require('./browser-e2e/workflows/assessment-answer');
const assessmentSwitch = require('./browser-e2e/workflows/assessment-switch');
require('./browser-e2e/cleanup.test');
const { runRoomSetupAnalysis, waitForTemplateSettings } = require('./browser-e2e/workflows/room-assessment-setup');

const env = (target = 'staging') => ({
  E2E_APP_URL: 'http://localhost:3001',
  E2E_TARGET: target,
  E2E_SUPABASE_URL: target === 'production' ? 'https://zgbufaxooqxeabewktzd.supabase.co' : PROJECT_URL,
  E2E_SUPABASE_ANON_KEY: `${target}-anon-key`,
  SUPABASE_SERVICE_ROLE_KEY: `${target}-service-key`,
  SUPABASE_ACCESS_TOKEN: 'management-token'
});

// Responsibility: browser-e2e.js selects the delivery timing explicitly and rejects ambiguous CLI input.
test('assessment delivery condition selection preserves exit default and validates explicit branches', () => {
  assert.deepEqual(selectWorkflows(['--workflow=assessment-delivery']), ['assessment-delivery']);
  for (const condition of ['exit', 'in_dialogue']) {
    assert.deepEqual(selectWorkflows(['--workflow=assessment-delivery', `--condition=${condition}`]), ['assessment-delivery']);
  }
  for (const args of [
    ['--condition=in_dialogue'], ['--workflow=assessment-answer', '--condition=in_dialogue'],
    ['--workflow=assessment-delivery', '--condition=off'],
    ['--workflow=assessment-delivery', '--condition=exit', '--condition=in_dialogue']
  ]) assert.throws(() => selectWorkflows(args), /condition/);
});

// Responsibility: assessment-delivery.js checks D10 sequencing through API operations, never tutor wording.
test('in-dialogue follow-up requires ordinary generation without assessment preparation', () => {
  const ordinary = { status: 200, response: { data: { content: 'Fixture response' } } };
  assert.doesNotThrow(() => assessmentDelivery.assertInDialogueFollowUp([ordinary]));
  assert.throws(() => assessmentDelivery.assertInDialogueFollowUp([]), /did not generate/);
  assert.throws(() => assessmentDelivery.assertInDialogueFollowUp([{ ...ordinary, status: 500 }]), /did not generate/);
  assert.throws(() => assessmentDelivery.assertInDialogueFollowUp([
    ordinary, { status: 200, request: { operation: 'prepare_turn' } }
  ]), /prepared an assessment/);
});

// Responsibility: in-dialogue-assessment.js requires the exact saved result ID in the captured tutor request history.
test('inline failed-result follow-up rejects missing, unrelated, or non-history result identity', () => {
  const resultId = 'terminal-result-id';
  const call = history => ({
    url: 'http://localhost/functions/v1/ai-api', status: 200,
    request: { messages: [{ content: JSON.stringify({ conversation_history: history }) }] },
    response: { data: { content: 'Fixture response' } },
  });
  const valid = call(`Assessment result [message ${resultId}; assessment fixture]: Fixture result`);
  const verify = calls => inDialogueAssessment.assertTutorResultContext(calls, resultId);
  assert.equal(verify([valid]), valid);
  for (const invalid of [
    [], [{ ...valid, status: 500 }], [{ ...valid, url: 'http://localhost/functions/v1/assessment-api' }],
    [{ ...valid, response: {} }], [call('')], [call('[message another-result;')],
    [call(`[message ${resultId}-other;`)],
    [{ ...valid, request: { messages: [{ content: JSON.stringify({ result_message_id: resultId }) }] } }],
    [{ ...call('No result in history'), request: { messages: [
      { content: `[message ${resultId};` }, ...call('No result in history').request.messages,
    ] } }],
  ]) assert.throws(() => verify(invalid));
  assert.throws(() => inDialogueAssessment.assertTutorResultContext([valid], undefined));
});

// Responsibility: assessment-switch.js must verify the stored timing independently of the on/off flag.
test('assessment condition oracle accepts three options and rejects timing or lock changes through off', () => {
  for (const timing of ['in_dialogue', 'exit']) {
    for (const condition of ['off', timing]) {
      for (const locked of [false, true]) {
        const room = { in_room_assessment_enabled: condition !== 'off', assessment_timing: timing, assessment_timing_locked: locked };
        const verify = saved => assessmentSwitch.assertConditionState(saved, condition, timing, locked);
        assert.doesNotThrow(() => verify(room));
        for (const broken of [null, {}, { ...room, in_room_assessment_enabled: !room.in_room_assessment_enabled },
          { ...room, assessment_timing: timing === 'exit' ? 'in_dialogue' : 'exit' },
          { ...room, assessment_timing: undefined }, { ...room, assessment_timing_locked: !locked },
          { ...room, assessment_timing_locked: undefined }]) assert.throws(() => verify(broken));
      }
    }
  }
});

// Responsibility: assessment-switch.js must reject successful, retryable, or unrelated API errors as lock evidence.
test('assessment switch requires the exact non-retryable timing conflict', () => {
  const body = { ok: false, error: { code: 'ASSESSMENT_TIMING_LOCKED', retryable: false } };
  assert.doesNotThrow(() => assessmentSwitch.assertLockedResponse({ status: () => 409 }, body));
  for (const status of [200, 400, 403, 500]) {
    assert.throws(() => assessmentSwitch.assertLockedResponse({ status: () => status }, body));
  }
  for (const broken of [null, {}, { ...body, ok: true },
    { ok: false, error: { code: 'FORBIDDEN', retryable: false } },
    { ok: false, error: { code: 'ASSESSMENT_TIMING_LOCKED', retryable: true } }]) {
    assert.throws(() => assessmentSwitch.assertLockedResponse({ status: () => 409 }, broken));
  }
});

// Responsibility: room-assessment-setup.js must wait for loaded target fields before saving template settings.
test('template settings readiness rejects unloaded, wrong, partial and disabled fields before matching all targets', async () => {
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage();
    const expected = { detection_areas: ['One\nExplanation and action', 'Two', 'Three', 'Four', 'Five'], verification_steps: [] };
    let predicate;
    await waitForTemplateSettings({ waitForFunction: async (check, config, options) => {
      predicate = check;
      assert.deepEqual(config, expected);
      assert.equal(options.timeout, 90000);
    } }, expected);
    const ready = () => page.evaluate(predicate, expected);
    await page.setContent('<input type="checkbox" checked aria-label="Enable AI Assistant">');
    assert.equal(await ready(), null);
    await page.setContent('<textarea placeholder="Red flags to watch for (optional - will use template if empty)"></textarea><textarea placeholder="Steps students should take to verify content (optional)"></textarea>');
    assert.equal(await ready(), false);
    const areas = page.getByPlaceholder('Red flags to watch for (optional - will use template if empty)', { exact: true });
    await areas.fill(['One', 'Two', 'Three', 'Four', 'Wrong'].join('\n'));
    assert.equal(await ready(), false);
    await areas.fill(expected.detection_areas.slice(0, 4).join('\n\n'));
    assert.equal(await ready(), false);
    await areas.fill(expected.detection_areas.join('\n\n'));
    const steps = page.getByPlaceholder('Steps students should take to verify content (optional)', { exact: true });
    await steps.fill('Unexpected');
    assert.equal(await ready(), false);
    await steps.fill('');
    await areas.evaluate(element => { element.disabled = true; });
    assert.equal(await ready(), false);
    await areas.evaluate(element => { element.disabled = false; });
    assert.equal(await ready(), true);
    await waitForTemplateSettings(page, expected);
  } finally { await browser.close(); }
});

test('accepts either named target and local app origin', () => {
  const config = configFromEnv(env());
  assert.equal(config.projectUrl, PROJECT_URL);
  assert.equal(config.appUrl, 'http://localhost:3001');
  const production = configFromEnv(env('production'));
  assert.equal(production.projectRef, 'zgbufaxooqxeabewktzd');
  assert.equal(production.projectUrl, 'https://zgbufaxooqxeabewktzd.supabase.co');
});

test('rejects production or another Supabase project', () => {
  for (const url of ['https://zgbufaxooqxeabewktzd.supabase.co', 'https://other.supabase.co']) {
    assert.throws(() => configFromEnv({ ...env(), E2E_SUPABASE_URL: url }), /does not match/);
  }
});

test('requires browser and fixture credentials without local provider secrets', () => {
  for (const key of ['E2E_SUPABASE_ANON_KEY', 'SUPABASE_SERVICE_ROLE_KEY', 'SUPABASE_ACCESS_TOKEN']) {
    assert.throws(() => configFromEnv({ ...env(), [key]: '' }), /Set E2E_APP_URL/);
  }
});

test('rejects an anon key used as the privileged fixture writer', () => {
  assert.throws(() => configFromEnv({ ...env(), SUPABASE_SERVICE_ROLE_KEY: 'staging-anon-key' }), /must differ/);
});

test('rejects an app URL with credentials or a hash route', () => {
  for (const url of ['http://user:pass@localhost:3001', 'http://localhost:3001/#/room/old', 'http://localhost:3001/old']) {
    assert.throws(() => configFromEnv({ ...env(), E2E_APP_URL: url }), /origin without credentials or a hash/);
  }
});

test('fails if app traffic goes to another project or never reaches the target', () => {
  assert.throws(() => assertProjectTraffic({ seen: new Set([PROJECT_URL]), rejected: ['https://zgbufaxooqxeabewktzd.supabase.co'] }), /another Supabase/);
  assert.throws(() => assertProjectTraffic({ seen: new Set(), rejected: [] }), /no ciubrzggdqesgvfkpolj/);
  assert.doesNotThrow(() => assertProjectTraffic({ seen: new Set([PROJECT_URL]), rejected: [] }));
});

test('blocks production requests before browser navigation can write there', async () => {
  let handler;
  const traffic = await guardProject({ route: async (_pattern, callback) => { handler = callback; } });
  let aborted = false;
  await handler({
    request: () => ({ url: () => 'https://zgbufaxooqxeabewktzd.supabase.co/rest/v1/rooms' }),
    abort: async () => { aborted = true; },
    continue: async () => { throw new Error('Production request was continued'); }
  });
  assert.equal(aborted, true);
  assert.deepEqual(traffic.rejected, ['https://zgbufaxooqxeabewktzd.supabase.co']);
});

test('requires usable provider extraction rather than a fallback', () => {
  const request = { messages: [{ content: 'Extract the cybersecurity learning targets' }] };
  const response = (content) => ({ status: 200, request, response: { ok: true, data: { content } } });
  assert.deepEqual(extractedTargets([response('not JSON')]), []);
  assert.deepEqual(extractedTargets([response('{"detection_areas":[]}')]), []);
  assert.deepEqual(extractedTargets([response('{"detection_areas":[null]}')]), []);
  assert.deepEqual(extractedTargets([response('{"detection_areas":["Repeated","Repeated"]}')]), ['Repeated']);
  assert.equal(extractedTargets([response('{"detection_areas":["Urgent wording","Open the official app"]}')]).length, 2);
});

test('transfer status checklist preserves every persisted room target', () => {
  const config = {
    detection_areas: ['Urgent warning', 'Suspicious URL'],
    verification_steps: ['Do not click', 'Open the official app']
  };
  assert.deepEqual(templateChecklistItems(config), [
    { area_text: 'Urgent warning', item_type: 'detection_area', priority: 'important' },
    { area_text: 'Suspicious URL', item_type: 'detection_area', priority: 'important' },
    { area_text: 'Do not click', item_type: 'detection_area', priority: 'important' },
    { area_text: 'Open the official app', item_type: 'detection_area', priority: 'important' }
  ]);
  assert.equal(templateChecklistItems({ detection_areas: ['Only one'], verification_steps: [] }).length, 1);
  assert.throws(() => templateChecklistItems({ detection_areas: [], verification_steps: [] }), /no learning targets/);
});

test('existing room selection validates template and owner without inserting', async () => {
  const expected = ROOMS['checklist-generation'];
  const client = {
    from: (table) => ({
      select: () => ({ eq: async () => ({ data: table === 'rooms' ? [{
        id: expected.id, title: expected.title, description: '[browser-e2e-template]', tutor_id: 'tutor-id', is_active: true,
        transfer_learning_enabled: false,
        guard_mode: false, guard_mode_changed_at: null, guard_mode_change_source: null,
        ai_assistant_enabled: true, ai_assistant_prompt: 'Template prompt', pre_populated_dialogue: [{}]
      }] : [], error: null }) }),
      insert: () => { throw new Error('Room selection must not insert'); }
    })
  };
  assert.equal((await existingRoom(client, 'checklist-generation', 'tutor-id')).id, expected.id);
  await assert.rejects(existingRoom(client, 'checklist-generation', 'wrong-owner'), /no longer matches/);
});

test('used template room is rejected before the workflow can write', async () => {
  const expected = ROOMS['checklist-management'];
  const client = {
    from: (table) => ({
      select: () => ({ eq: async () => ({ data: table === 'rooms' ? [{
        id: expected.id, title: expected.title, description: '[browser-e2e-template]', tutor_id: 'tutor-id', is_active: true,
        transfer_learning_enabled: false,
        guard_mode: false, guard_mode_changed_at: null, guard_mode_change_source: null,
        ai_assistant_enabled: true, ai_assistant_prompt: 'Template prompt', pre_populated_dialogue: [{}]
      }] : table === 'session_checklists' ? [{ id: 'used-checklist', is_active: true }] : [], error: null }) })
    })
  };
  await assert.rejects(existingRoom(client, 'checklist-management', 'tutor-id'), /still has session_checklists/);
});

test('selects the transfer status workflow alongside the existing browser workflows', () => {
  assert.deepEqual(selectWorkflows([]), [
    'learning-progress-realtime',
    'cyberbullying',
    'tutor-response', 'checklist-generation', 'room-assessment-setup', 'checklist-management', 'checklist-coverage', 'guard-mode',
    'assessment-delivery', 'assessment-answer', 'transfer-status-events', 'early-message-recheck'
  ]);
  assert.deepEqual(selectWorkflows(['--workflow=checklist-generation']), ['checklist-generation']);
  assert.deepEqual(selectWorkflows(['--workflow=room-assessment-setup']), ['room-assessment-setup']);
  assert.deepEqual(selectWorkflows(['--workflow=assessment-answer']), ['assessment-answer']);
  assert.deepEqual(selectWorkflows(['--workflow=exit-assessment']), ['exit-assessment']);
  assert.deepEqual(selectWorkflows(['--workflow=in-dialogue-assessment']), ['in-dialogue-assessment']);
  assert.deepEqual(selectWorkflows(['--workflow=transfer-status-events']), ['transfer-status-events']);
  assert.deepEqual(selectWorkflows(['--workflow=early-message-recheck']), ['early-message-recheck']);
  assert.deepEqual(selectWorkflows(['--workflow=learning-progress-realtime']), ['learning-progress-realtime']);
  assert.throws(() => selectWorkflows(['--workflow=unknown']), /Unknown workflow/);
  assert.throws(() => selectWorkflows(['--workflow=tutor-response', '--workflow=assessment-answer']), /Use --workflow/);
});

// Responsibility: in-dialogue-assessment.js checks terminal identity, attempts and target progress for pass/fail.
test('inline outcome oracle rejects incomplete results and incorrect target progress', () => {
  const delivered = { assessment_id: 'assessment', question_message_id: 'question' };
  for (const lifecycle of ['passed', 'failed']) {
    const expected = { lifecycle, attempts: lifecycle === 'passed' ? 1 : 2, itemId: 'target' };
    const row = { id: 'assessment', question_message_id: 'question', item_id: 'target', lifecycle,
      attempt_count: expected.attempts, terminal_result: lifecycle, closed_at: '2026-12-12T00:00:00Z' };
    const progress = { id: 'target', status: lifecycle === 'passed' ? 'covered' : 'needs_review',
      understanding_level: lifecycle === 'passed' ? 'good' : 'basic' };
    const verify = (rows = [row], item = progress) => inDialogueAssessment.assertInlineOutcome(rows, delivered, item, expected);
    assert.doesNotThrow(() => verify());
    assert.throws(() => verify([]));
    for (const mutation of [{ id: 'other' }, { question_message_id: 'other' }, { item_id: 'other' },
      { lifecycle: 'open' }, { attempt_count: 0 }, { terminal_result: null }, { closed_at: null }]) {
      assert.throws(() => verify([{ ...row, ...mutation }]));
    }
    for (const mutation of [{ id: 'other' }, { status: 'pending' }, { understanding_level: 'none' }]) {
      assert.throws(() => verify([row], { ...progress, ...mutation }));
    }
  }
});

// Responsibility: exit-assessment.js must reject queue identity, attempt and lifecycle mismatches.
test('exit queue oracle verifies every delivered question and accepted attempt count', () => {
  const delivered = [{ assessment_id: 'one', question_message_id: 'question-one' },
    { assessment_id: 'two', question_message_id: 'question-two' }];
  const rows = [{ id: 'one', question_message_id: 'question-one', lifecycle: 'passed', attempt_count: 1 },
    { id: 'two', question_message_id: 'question-two', lifecycle: 'failed', attempt_count: 2 }];
  const expected = [{ lifecycle: 'passed', attempts: 1 }, { lifecycle: 'failed', attempts: 2 }];
  assert.doesNotThrow(() => exitAssessment.assertQueueState(rows, delivered, expected));
  assert.throws(() => exitAssessment.assertQueueState(rows.slice(1), delivered, expected), /missing or extra/);
  for (const mutation of [{ id: 'other' }, { question_message_id: 'other' }, { lifecycle: 'delivered' }, { attempt_count: 0 }]) {
    assert.throws(() => exitAssessment.assertQueueState([{ ...rows[0], ...mutation }, rows[1]], delivered, expected));
  }
});

// Responsibility: exit-assessment.js must prove the submitted, bound answer was held before releasing Guard.
test('Guard oracle requires persisted answer identity, deferred processing and zero grading', () => {
  const delivered = { assessment_id: 'assessment', question_message_id: 'question' };
  const answer = { id: 'answer', user_id: 'learner', user_role: 'student', assessment_id: 'assessment',
    parent_message_id: 'question', assessment_selected_option_ids: ['B'] };
  const processed = { message_id: 'answer', assessment_id: 'assessment', processing_state: 'deferred',
    code: 'guard_deferred', attempts_used: 0, attempt_number: null, answer_outcome: null, terminal: false, result_message: null };
  const verify = (result = processed, row = answer) => exitAssessment.assertHeldAnswer(result, row, delivered, 'learner');
  assert.doesNotThrow(() => verify());
  assert.throws(() => verify(processed, null), /persist an answer/);
  for (const mutation of [{ user_id: 'other' }, { user_role: 'tutor' }, { assessment_id: 'other' },
    { parent_message_id: 'other' }, { assessment_selected_option_ids: ['A'] }]) {
    assert.throws(() => verify(processed, { ...answer, ...mutation }));
  }
  for (const mutation of [{ message_id: 'other' }, { assessment_id: 'other' }, { processing_state: 'applied' },
    { code: 'unresolved' }, { attempts_used: 1 }, { attempt_number: 1 }, { answer_outcome: 'passed' },
    { terminal: true }, { result_message: { id: 'unexpected-grade' } }]) {
    assert.throws(() => verify({ ...processed, ...mutation }));
  }
});

// Responsibility: assessment-answer.js must verify a cancelled target is re-offered for tutor review without grading its answer.
test('cancellation replacement oracle enforces target, ordinary focus, learner and review boundaries', () => {
  const fixture = { room: { id: 'room' }, checklist: { id: 'checklist' },
    focus: { id: 'ordinary', user_id: 'learner' }, items: [{ id: 'target' }] };
  const request = { operation: 'prepare_turn', room_id: 'room', checklist_id: 'checklist', focus_student_message_id: 'ordinary' };
  const data = { room_id: 'room', checklist_id: 'checklist', student_id: 'learner', item_id: 'target',
    assessment_draft: { target_item_id: 'target', assessment: { stem: 'Controlled replacement' } } };
  const prepared = { request, status: 200, response: { ok: true, data } };
  const verify = calls => assessmentAnswer.assertCancellationReplacement(calls, fixture, 'assessment-answer');
  assert.equal(verify([prepared]), data);
  assert.equal(verify([{ request: { operation: 'analyze_message', message_id: 'earlier-ordinary' } }, prepared]), data);
  assert.throws(() => verify([]), /exactly one/);
  assert.throws(() => verify([prepared, prepared]), /exactly one/);
  assert.throws(() => verify([{ ...prepared, status: 500 }]), /preparation failed/);
  for (const field of ['room_id', 'checklist_id', 'focus_student_message_id']) {
    assert.throws(() => verify([{ ...prepared, request: { ...request, [field]: 'other' } }]));
  }
  for (const field of ['room_id', 'student_id', 'checklist_id', 'item_id']) {
    assert.throws(() => verify([{ ...prepared, response: { ok: true, data: { ...data, [field]: 'other' } } }]));
  }
  assert.throws(() => verify([prepared, { request: { operation: 'analyze_message', message_id: 'assessment-answer' } }]), /ordinary evidence/);
  assert.throws(() => verify([prepared, { request: { operation: 'send_reviewed' } }]), /tutor review/);
});

test('a failed workflow does not stop another independent workflow', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'browser-e2e-runner-'));
  try {
    const called = [];
    const context = {
      tutorPage: { screenshot: async () => {} },
      studentPage: { screenshot: async () => {} }
    };
    const report = { room_ids: [], results: {} };
    const passed = await runWorkflows(['first', 'second'], context, report, dir, {
      first: async () => { called.push('first'); throw new Error('first failed'); },
      second: async () => { called.push('second'); return { room_id: 'second-room' }; }
    });
    assert.equal(passed, false);
    assert.deepEqual(called, ['first', 'second']);
    assert.equal(report.results.first.status, 'fail');
    assert.equal(report.results.second.status, 'pass');
    assert.equal(JSON.parse(fs.readFileSync(path.join(dir, 'report.json'), 'utf8')).results.second.evidence.room_id, 'second-room');
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

test('cleanup runs after a workflow failure and its failure fails the workflow', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'browser-e2e-cleanup-'));
  try {
    const cleaned = [];
    const context = {
      tutorPage: { screenshot: async () => {} },
      studentPage: { screenshot: async () => {} },
      detachRooms: async () => { cleaned.push('detached'); },
      cleanupRoom: async (id) => { cleaned.push(id); throw new Error('cleanup failed'); }
    };
    const report = { room_ids: [], results: {} };
    const passed = await runWorkflows(['broken'], context, report, dir, {
      broken: async () => { report.room_ids.push('room-id'); throw new Error('workflow failed'); }
    });
    assert.equal(passed, false);
    assert.deepEqual(cleaned, ['detached', 'room-id']);
    assert.equal(report.results.broken.status, 'fail');
    assert.match(report.results.broken.cleanup[0].error, /cleanup failed/);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

test('learner sends once with prior, prompted, consecutive, or no ratings, including rating auto-send', async () => {
  const browser = await chromium.launch({ headless: true });
  try {
    for (const { initiallyOpen, requiredRatings, autoResume } of [
      { initiallyOpen: true, requiredRatings: 1 },
      { initiallyOpen: false, requiredRatings: 1 },
      { initiallyOpen: false, requiredRatings: 0 },
      { initiallyOpen: false, requiredRatings: 2 },
      { initiallyOpen: true, requiredRatings: 2 },
      { initiallyOpen: false, requiredRatings: 1, autoResume: true },
      { initiallyOpen: false, requiredRatings: 2, autoResume: true },
      { initiallyOpen: true, requiredRatings: 2, autoResume: true }
    ]) {
      const page = await browser.newPage();
      await page.setContent(`
        <style>.rating-reminder-backdrop { position: fixed; inset: 0; background: white; z-index: 1; }</style>
        <form class="comment-input-form">
          <textarea class="comment-input-field"></textarea><button type="submit">Send</button>
        </form>
        <template id="reminder-template">
          <div class="rating-reminder-backdrop" data-testid="rating-reminder-backdrop">
            <section role="alertdialog" aria-label="Required rating">
              <div class="rating-reminder-choice"><button type="button">Helpful</button></div>
              <div class="rating-reminder-stars">
                <button type="button">1</button><button type="button">2</button>
                <button type="button">3</button><button type="button">4</button>
              </div>
              <button type="button" class="rating-reminder-submit">Submit rating</button>
            </section>
          </div>
        </template>
        <script>
          window.sent = [];
          window.submitAttempts = 0;
          window.ratingsRemaining = ${requiredRatings};
          window.rated = window.ratingsRemaining === 0;
          window.autoResume = ${Boolean(autoResume)};
          window.sendDraft = () => {
            const input = document.querySelector('textarea');
            if (!input.value) return;
            const submit = document.querySelector('form button');
            submit.disabled = true;
            if (!window.rated) { window.showRating(); return; }
            setTimeout(() => {
              window.sent.push(input.value);
              input.value = '';
              submit.disabled = true;
            }, 30);
          };
          document.querySelector('textarea').oninput = event => {
            document.querySelector('form button').disabled = !event.target.value;
          };
          window.showRating = () => {
            if (document.querySelector('[data-testid="rating-reminder-backdrop"]')) return;
            const reminder = document.querySelector('#reminder-template').content.firstElementChild.cloneNode(true);
            const quote = document.createElement('blockquote');
            quote.textContent = 'Response ' + window.ratingsRemaining;
            reminder.prepend(quote);
            let useful = false;
            let stars = 0;
            reminder.querySelector('.rating-reminder-choice button').onclick = () => { useful = true; };
            reminder.querySelectorAll('.rating-reminder-stars button').forEach((button, index) => {
              button.onclick = () => { stars = index + 1; };
            });
            reminder.querySelector('.rating-reminder-submit').onclick = () => {
              if (useful && stars === 4) {
                window.ratingsRemaining -= 1;
                window.rated = window.ratingsRemaining === 0;
                reminder.remove();
                if (window.autoResume) window.sendDraft();
              }
            };
            document.body.append(reminder);
          };
          document.querySelector('form').onsubmit = (event) => {
            event.preventDefault();
            window.submitAttempts += 1;
            if (!window.rated) { window.showRating(); return; }
            if (window.autoResume) { window.sendDraft(); return; }
            const input = document.querySelector('textarea');
            window.sent.push(input.value);
            input.value = '';
          };
        </script>
      `);
      if (initiallyOpen) await page.evaluate(() => window.showRating());
      await sendStudentMessage(page, 'Check the official app.');
      const result = await page.evaluate(() => ({ sent: window.sent, rated: window.rated, attempts: window.submitAttempts }));
      assert.deepEqual(result.sent, ['Check the official app.']);
      assert.equal(result.rated, true);
      assert.equal(result.attempts, autoResume ? 1 : requiredRatings + (initiallyOpen ? 0 : 1));
      await page.close();
    }
  } finally { await browser.close(); }
});

test('independent learner fixture keeps public question ID separate from assessment ID', async () => {
  let rpcName;
  let payload;
  const ctx = {
    client: {
      rpc: async (name, input) => {
        rpcName = name;
        payload = input;
        return { data: { message: { id: 'question-message', assessment: { id: 'private-assessment' } } }, error: null };
      }
    },
    student: { id: 'student-id' }, tutor: { id: 'tutor-id' }
  };
  const fixture = {
    room: { id: 'room-id' }, checklist: { id: 'checklist-id' },
    focus: { id: 'focus-id' }, items: [{ id: 'item-id' }]
  };
  const delivered = await deliverFixedAssessment(ctx, fixture);
  assert.equal(rpcName, 'send_reviewed_tutor_response_v4');
  assert.equal(payload.p_student_id, 'student-id');
  assert.equal(payload.p_reviewed_payload.decision.target_item_id, 'item-id');
  assert.deepEqual(payload.p_reviewed_payload.assessment.correct_option_ids, ['B']);
  assert.equal(delivered.question_message_id, 'question-message');
  assert.equal(delivered.assessment_id, 'private-assessment');
});

test('assessment binding rejects missing IDs, duplicate rows, wrong selections and unbound learner text', () => {
  const answer = { id: 'answer', user_id: 'student', assessment_id: 'assessment', parent_message_id: 'question',
    assessment_selected_option_ids: ['B'] };
  const verify = rows => assertBoundAnswers(rows, 'student', 'assessment', 'question', [['B']], []);
  assert.deepEqual(verify([answer]), [answer]);
  for (const broken of [
    { ...answer, assessment_id: null },
    { ...answer, parent_message_id: null },
    { ...answer, assessment_selected_option_ids: null },
    { ...answer, assessment_selected_option_ids: ['A'] }
  ]) assert.throws(() => verify([broken]));
  assert.throws(() => verify([answer, { ...answer, id: 'duplicate' }]), /duplicate/);
  assert.throws(() => verify([answer, { id: 'free-text', user_id: 'student', content: 'A' }]), /unbound/);
  assert.deepEqual(verify([answer, { id: 'foreign', user_id: 'another-student', content: 'A' }]), [answer]);
  const multi = { ...answer, assessment_selected_option_ids: ['D', 'A'] };
  assert.deepEqual(assertBoundAnswers([multi], 'student', 'assessment', 'question', [['A', 'D']], []), [multi]);
});

// Responsibility: assessment-browser-checks.js must bind separate result messages to the submitted learner answer.
test('first pass follows the saved sibling result and rejects identity or grade mismatches', async () => {
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage();
    const delivered = { assessment_id: 'assessment', question_message_id: 'question' };
    const answer = { id: 'answer', user_id: 'student', assessment_id: 'assessment', parent_message_id: 'question',
      assessment_selected_option_ids: ['B'] };
    const question = { id: 'question', assessment_id: 'assessment', assessment_result: 'pass',
      assessment_lifecycle: 'passed', assessment_answer_message_id: 'answer' };
    const result = { id: 'result', parent_message_id: 'answer', content: 'Correct.', assessment_event: {
      kind: 'result', assessment_id: 'assessment', question_message_id: 'question', student_id: 'student',
      answer_message_id: 'answer', attempt_number: 1, outcome: 'passed' } };
    await page.setContent('<section data-testid="public-assessment-assessment"></section><article data-testid="assessment-result-result">Correct.</article>');
    const verify = (rows, savedQuestion = question) => assertFirstPassResult(page, [savedQuestion, ...rows], 'student', delivered, []);
    assert.deepEqual(await verify([answer, result]), { answer, result });
    for (const [field, value] of Object.entries({ assessment_id: 'other', question_message_id: 'other',
      student_id: 'other', answer_message_id: 'other', attempt_number: 2, outcome: 'retry' })) {
      await assert.rejects(verify([answer, { ...result, assessment_event: { ...result.assessment_event, [field]: value } }]));
    }
    await assert.rejects(verify([answer, result, { ...result, id: 'duplicate' }]), /duplicate/);
    await assert.rejects(verify([answer]), /Missing/);
    for (const [field, value] of Object.entries({ assessment_id: 'other', assessment_result: 'fail',
      assessment_lifecycle: 'open', assessment_answer_message_id: 'other' })) {
      await assert.rejects(verify([answer, result], { ...question, [field]: value }));
    }
    await assert.rejects(verify([answer, { ...result, parent_message_id: 'other' }]), /attached/);
    await page.setContent('<article data-testid="assessment-result-other">Correct.</article>');
    page.setDefaultTimeout(50);
    await assert.rejects(verify([answer, result]), /assessment-result-result/);
  } finally { await browser.close(); }
});

test('assessment gate checks every generic Reply and restores terminal composer access', async () => {
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage();
    for (const disabled of [true, false]) {
      await page.setContent(`<textarea class="comment-input-field" ${disabled ? 'disabled' : ''}></textarea>
        <button ${disabled ? 'disabled' : ''}>Reply</button><button ${disabled ? 'disabled' : ''}>Reply</button>`);
      const gate = await assertAssessmentGate(page, disabled);
      assert.equal(gate.reply_count, 2);
      assert.equal(gate.composer_disabled, disabled);
      await assert.rejects(assertAssessmentGate(page, !disabled), /composer/);
    }
    await page.setContent('<textarea class="comment-input-field" disabled></textarea><button disabled>Reply</button><button>Reply</button>');
    await assert.rejects(assertAssessmentGate(page, true), /Generic Reply/);
    await page.setContent('<textarea class="comment-input-field" disabled></textarea>');
    await assert.rejects(assertAssessmentGate(page, true), /No generic Reply/);
  } finally { await browser.close(); }
});

// Responsibility: assessment-browser-checks.js must open the exit surface and respect trusted terminal state.
test('exit helper requires hidden questions and unlocked chat, then binds results to the popup lifecycle', async () => {
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage();
    await page.setContent(`<textarea class="comment-input-field"></textarea><button>Reply</button>
      <a href="#dashboard" id="back">Back to Dashboard</a>
      <script>document.querySelector('#back').onclick = event => {
        event.preventDefault();
        document.body.insertAdjacentHTML('beforeend', '<section role="dialog" aria-label="Before you leave"><section data-testid="public-assessment-one">Question one</section><p role="status">Try once more.</p><button disabled>Next</button></section>');
      };</script>`);
    const question = await openExitAssessment(page, 'one');
    assert.equal(await question.count(), 1);
    const retry = { content: 'Try once more.', assessment_event: { terminal: false } };
    await assertExitResult(page, retry);
    await assert.rejects(assertExitResult(page, { ...retry, assessment_event: { terminal: true } }), /trusted assessment lifecycle/);
    await page.getByRole('dialog').getByRole('button').evaluate(button => { button.disabled = false; button.textContent = 'Leave'; });
    await assertExitResult(page, { ...retry, assessment_event: { terminal: true } });
    await page.setContent('<textarea class="comment-input-field"></textarea><button>Reply</button><section data-testid="public-assessment-one"></section>');
    await assert.rejects(openExitAssessment(page, 'one'), /leaked/);
  } finally { await browser.close(); }
});

test('two-target assessment delivery rejects old hosted scheduling before creating fixtures', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'browser-e2e-policy-'));
  const originalFetch = global.fetch;
  let fixtureTouched = false;
  try {
    global.fetch = async () => ({ ok: true, json: async () => [{ final_policy_helper: false, preparation_uses_final_policy: false }] });
    await assert.rejects(assessmentDelivery({
      evidenceDir: dir, config: { projectRef: 'test-project', accessToken: 'test-token' },
      existingRoom: async () => { fixtureTouched = true; throw new Error('Fixture must remain untouched'); }
    }), /Live prerequisite mismatch/);
    assert.equal(fixtureTouched, false);
    const evidence = JSON.parse(fs.readFileSync(path.join(dir, 'assessment-delivery-policy-prerequisite.json'), 'utf8'));
    assert.equal(evidence.project_ref, 'test-project');
    assert.equal(evidence.live_policy[0].final_policy_helper, false);
  } finally {
    global.fetch = originalFetch;
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

// Responsibility: assessment-delivery.js selects the in-dialogue preflight before touching any room.
test('in-dialogue delivery refuses missing timing or eligibility before fixture changes', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'browser-e2e-in-dialogue-'));
  const originalFetch = global.fetch;
  let fixtureTouched = false;
  try {
    for (const policy of [{ timing_column: false, in_dialogue_prepare: true },
      { timing_column: true, in_dialogue_prepare: false }]) {
      global.fetch = async () => ({ ok: true, json: async () => [policy] });
      await assert.rejects(assessmentDelivery({
        condition: 'in_dialogue', evidenceDir: dir,
        config: { projectRef: 'test-project', accessToken: 'test-token' },
        existingRoom: async () => { fixtureTouched = true; throw new Error('Fixture must remain untouched'); }
      }), /Live prerequisite mismatch/);
      assert.equal(fixtureTouched, false);
      const evidence = JSON.parse(fs.readFileSync(path.join(dir, 'assessment-delivery-policy-prerequisite.json'), 'utf8'));
      assert.equal(evidence.expected_policy, 'in_dialogue_due_event');
    }
  } finally {
    global.fetch = originalFetch;
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('assessment delivery binds tutoring to the ordinary learner focus after exit answers', () => {
  const feedback = { parent_message_id: 'ordinary-observation', response_mode: 'tutoring' };
  assert.doesNotThrow(() => assessmentDelivery.assertTutorFocus(feedback, 'ordinary-observation'));
  assert.throws(() => assessmentDelivery.assertTutorFocus({ ...feedback, parent_message_id: 'terminal-answer' }, 'ordinary-observation'),
    /ordinary learner focus/);
  assert.throws(() => assessmentDelivery.assertTutorFocus({ ...feedback, response_mode: 'guard' }, 'ordinary-observation'),
    /wrong response mode/);
});


test('a workflow-owned fixture cleanup failure retains the project lease after room cleanup succeeds', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'browser-e2e-outsider-cleanup-'));
  try {
    const report = { room_ids: [], results: {} };
    const context = {
      tutorPage: { screenshot: async () => {} }, studentPage: { screenshot: async () => {} },
      detachRooms: async () => {}, cleanupRoom: async () => {}
    };
    const passed = await runWorkflows(['security'], context, report, dir, {
      security: async () => {
        report.room_ids.push('test-room');
        const error = new Error('Security outsider cleanup failed');
        error.cleanupFailed = true;
        throw error;
      }
    });
    assert.equal(passed, false);
    assert.equal(report.results.security.cleanup[0].status, 'pass');
    assert.equal(report.results.security.fixture_cleanup_failed, true);
    const saved = JSON.parse(fs.readFileSync(path.join(dir, 'report.json'), 'utf8'));
    assert.equal(shouldRetainLease(saved), true);
    // A failed assertion after successful cleanup remains safe to release, as before.
    saved.results.security.fixture_cleanup_failed = false;
    assert.equal(shouldRetainLease(saved), false);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

test('privacy collector inspects actual local HTTP and WebSocket bytes without retaining private values', async () => {
  // Instrumentation acceptance only; this local server is not application/staging security evidence.
  const http = require('node:http');
  const { WebSocketServer } = require('ws');
  const { captureLearnerData } = require('./browser-e2e/workflows/assessment-privacy-checks');
  const server = http.createServer((request, response) => {
    if (request.url === '/') { response.end('<!doctype html><title>Privacy capture fixture</title>'); return; }
    response.setHeader('Content-Type', 'application/json');
    response.statusCode = request.url.startsWith('/functions/') ? 403 : 200;
    response.end(JSON.stringify(response.statusCode === 403 ? { error: { code: 'FORBIDDEN' } } : { renamed: 'local-private-canary' }));
  });
  const sockets = new WebSocketServer({ server, path: '/realtime/v1/websocket' });
  sockets.on('connection', socket => socket.send(JSON.stringify([null, null, 'topic', 'postgres_changes', {
    data: { table: 'messages', type: 'INSERT', record: { id: 'local-row', renamed: 'local-private-canary' } }
  }])));
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const origin = `http://127.0.0.1:${server.address().port}`;
  let browser; let capture;
  try {
    browser = await chromium.launch({ headless: true });
    const page = await browser.newPage(); capture = captureLearnerData(page, origin);
    await page.goto(origin);
    await page.evaluate(async () => {
      await fetch('/rest/v1/messages').then(response => response.json());
      await fetch('/functions/v1/assessment-api', { method: 'POST', body: JSON.stringify({ renamed: 'local-private-canary' }) }).then(response => response.json());
      await new Promise((resolve, reject) => {
        const socket = new WebSocket(location.origin.replace(/^http/, 'ws') + '/realtime/v1/websocket');
        socket.onmessage = () => resolve(); socket.onerror = reject;
      });
    });
    assert.equal(capture.hasRealtimeRow('local-row'), true);
    const records = await capture.checkpoint({ privateValues: [{ label: 'fixture', value: 'local-private-canary' }] });
    for (const surface of ['network_request', 'network', 'realtime']) {
      assert(records.some(row => row.surface === surface && row.violations.some(finding => finding.kind === 'private_value')));
    }
    assert(records.some(row => row.surface === 'error' && row.status === 403));
    assert(!JSON.stringify(records).includes('local-private-canary'));
  } finally {
    capture?.stop(); await browser?.close();
    for (const socket of sockets.clients) socket.terminate();
    await new Promise(resolve => sockets.close(resolve));
    await new Promise(resolve => server.close(resolve));
  }
});

// Responsibility: room-assessment-setup.js must await its own bounded analysis response and retain raw evidence on every exit.
test('room setup prearms a room-bound analysis wait before sending and then verifies persisted progress', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'room-setup-analysis-'));
  const page = new EventEmitter();
  let predicate, resolveResponse;
  page.waitForResponse = (matches, options) => {
    predicate = matches;
    assert.equal(options.timeout, 90000);
    return new Promise(resolve => { resolveResponse = resolve; });
  };
  const response = (operation, roomId, method = 'POST') => ({
    url: () => 'https://example.supabase.co/functions/v1/assessment-api', status: () => 200,
    request: () => ({ method: () => method, postDataJSON: () => ({ operation, room_id: roomId }) }),
    json: async () => ({ ok: true, data: { applied: ['event'] } }),
  });
  const steps = [];
  const evidencePath = path.join(dir, 'analysis.json');
  try {
    const calls = await runRoomSetupAnalysis({ page, roomId: 'room', itemId: 'item', evidencePath,
      send: async () => {
        assert.equal(typeof predicate, 'function');
        for (const other of [response('analyze_message', 'other'), response('prepare_turn', 'room'), response('analyze_message', 'room', 'GET')]) {
          assert.equal(predicate(other), false);
        }
        steps.push('sent');
        const matching = response('analyze_message', 'room');
        assert.equal(predicate(matching), true);
        page.emit('response', matching);
        resolveResponse(matching);
      },
      verifyProgress: async () => { steps.push('persisted'); },
    });
    assert.deepEqual(steps, ['sent', 'persisted']);
    assert.equal(calls[0].request.room_id, 'room');
    const saved = JSON.parse(fs.readFileSync(evidencePath));
    assert.equal(saved.status, 'pass');
    assert.equal(saved.stage, 'complete');
    assert.deepEqual(saved.calls, calls);
    assert(saved.started_at && saved.completed_at);
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});

// Responsibility: room-assessment-setup.js must keep failed provider envelopes and progress failures reviewable.
test('room setup always persists captures and failure stage for send, timeout, HTTP, envelope and progress failures', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'room-setup-analysis-errors-'));
  try {
    for (const kind of ['send', 'timeout', 'http', 'envelope', 'progress']) {
      const page = new EventEmitter();
      const payload = { ok: kind !== 'envelope', data: { raw_marker: kind } };
      const response = { url: () => 'https://example.supabase.co/functions/v1/assessment-api',
        status: () => kind === 'http' ? 503 : 200,
        request: () => ({ method: () => 'POST', postDataJSON: () => ({ operation: 'analyze_message', room_id: 'room' }) }),
        json: async () => payload };
      page.waitForResponse = (_matches, options) => {
        assert.equal(options.timeout, 90000);
        return kind === 'timeout' ? Promise.reject(new Error('response timed out')) : Promise.resolve(response);
      };
      let progressRead = false;
      const evidencePath = path.join(dir, `${kind}.json`);
      await assert.rejects(runRoomSetupAnalysis({ page, roomId: 'room', itemId: 'item', evidencePath,
        send: async () => { page.emit('response', response); if (kind === 'send') throw new Error('send failed'); },
        verifyProgress: async () => { progressRead = true; throw new Error('progress unchanged'); },
      }));
      assert.equal(progressRead, kind === 'progress');
      const saved = JSON.parse(fs.readFileSync(evidencePath));
      assert.equal(saved.status, 'fail');
      assert.equal(saved.stage, kind === 'send' ? 'sending' : kind === 'progress' ? 'persisted_progress' : 'analysis_response');
      assert.deepEqual(saved.calls[0].response, payload);
      assert(saved.error.message && saved.error.stack && saved.completed_at);
      assert.equal(page.listenerCount('response'), 0);
    }
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});
