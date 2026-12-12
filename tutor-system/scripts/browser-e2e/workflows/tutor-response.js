#!/usr/bin/env node
// Purpose: verify a real tutor suggestion is reviewed, sent, and audited in a template room.
'use strict';

const assert = require('node:assert/strict');
const path = require('node:path');
const { openRoom, sendStudentMessage, waitForMatch, query, captureResponses, writeJson, screenshot, TIMEOUT } = require('../browser-e2e-support');

module.exports = async function tutorResponse(ctx) {
  const { tutorPage, studentPage, client, appUrl, evidenceDir } = ctx;
  const room = await ctx.existingRoom('tutor-response');
  const priorMessages = new Set((await query(client, 'messages', 'id', 'room_id', room.id)).map((row) => row.id));
  const priorAudits = new Set((await query(client, 'ai_suggestion_feedback', 'id', 'room_id', room.id)).map((row) => row.id));
  await openRoom(studentPage, appUrl, room.id);
  // Direct links open read-only; enrollment is an explicit learner action (as in assessment-fixture.js).
  await studentPage.getByRole('button', { name: 'Join as learner', exact: true }).click();
  await sendStudentMessage(studentPage, 'This warning claims my account will close soon. Should I use its link?');
  await waitForMatch(() => query(client, 'messages', 'id,content', 'room_id', room.id),
    (rows) => rows.some((row) => !priorMessages.has(row.id)), 'new learner message');
  await openRoom(tutorPage, appUrl, room.id);
  const stop = await captureResponses(tutorPage, (response) => response.url().includes('/functions/v1/ai-api') || response.url().includes('/functions/v1/assessment-api'));
  let calls;
  try {
    await tutorPage.locator('button.ai-generate-btn').click();
    await tutorPage.locator('.ai-suggestion-box .ai-suggestion-content p').first().waitFor({ timeout: TIMEOUT });
    await tutorPage.waitForFunction(() => {
      const value = document.querySelector('.ai-suggestion-box .ai-suggestion-content p')?.textContent?.trim();
      return value && value !== 'Generating new response...';
    }, null, { timeout: TIMEOUT });
  } finally {
    calls = await stop();
    writeJson(path.join(evidenceDir, 'tutor-provider.json'), calls);
  }
  assert(calls.some((call) => call.status === 200 && call.response?.data?.content), 'Tutor provider call did not return content');
  const suggestion = await tutorPage.locator('.ai-suggestion-box .ai-suggestion-content p').first().innerText();
  await tutorPage.getByRole('button', { name: /copy to input/i }).click();
  assert.equal(await tutorPage.locator('textarea.comment-input-field').inputValue(), suggestion);
  await tutorPage.locator('form.comment-input-form button[type="submit"]').click();
  const audit = (await waitForMatch(
    () => query(client, 'ai_suggestion_feedback', 'id,room_id,tutor_action,ai_suggestion,tutor_final_response,generation_provenance', 'room_id', room.id),
    (rows) => rows.some((row) => !priorAudits.has(row.id)), 'new tutor feedback'
  )).find((row) => !priorAudits.has(row.id));
  assert.equal(audit.tutor_final_response, suggestion);
  assert.equal(audit.generation_provenance, null, 'Raw provenance persisted publicly');
  const { data: privateRows, error: provenanceError } = await client.rpc('get_room_generation_provenance_v1', {
    p_room_id: room.id, p_actor_id: room.tutor_id,
  });
  if (provenanceError) throw provenanceError;
  const provenance = privateRows.find((row) => row.suggestion_feedback_id === audit.id)?.provenance;
  // #148: every ai-api attempt is persisted with the exact provider request it reported.
  const sent = calls.filter((call) => call.url.includes('/functions/v1/ai-api'))
    .map((call) => (call.response?.data ?? call.response)?.provenance_attempt).filter(Boolean);
  const attempts = provenance?.attempts;
  assert(Array.isArray(attempts) && attempts.length > 0, 'Owner RPC has no generation_provenance attempts');
  assert.equal(attempts.length, sent.length, 'Provenance attempt count differs from ai-api calls');
  attempts.forEach((attempt, index) => {
    assert.equal(attempt.ordinal, index + 1);
    assert.deepEqual(attempt.request, sent[index].request);
  });
  // Visual report: the owner downloads one offline HTML file that shows the reviewed suggestion and its provenance.
  await tutorPage.locator('button[title="Download Chat History"]').click();
  const [download] = await Promise.all([
    tutorPage.waitForEvent('download'),
    tutorPage.getByRole('button', { name: 'Visual Report (HTML)' }).click(),
  ]);
  const reportPath = path.join(evidenceDir, 'visual-report.html');
  await download.saveAs(reportPath);
  assert.match(download.suggestedFilename(), /_visual_report_\d{4}-\d{2}-\d{2}\.html$/);
  const report = require('node:fs').readFileSync(reportPath, 'utf8');
  assert(!/(src|href)=["']?(https?:)?\/\//i.test(report), 'Visual report references the network');
  const reportPage = await tutorPage.context().newPage();
  const pageErrors = [];
  reportPage.on('pageerror', (error) => pageErrors.push(String(error)));
  await reportPage.goto(`file://${reportPath}`);
  const reportText = await reportPage.locator('body').innerText();
  assert(reportText.includes(suggestion.slice(0, 40)), 'Visual report lacks the reviewed suggestion');
  assert.deepEqual(pageErrors, [], 'Visual report raised script errors');
  const reportScreenshot = await screenshot(reportPage, evidenceDir, 'visual-report');
  await reportPage.close();
  return { room_id: room.id, provider_calls: calls, suggestion, audit, provenance, visual_report: { path: reportPath, screenshot: reportScreenshot }, screenshot: await screenshot(tutorPage, evidenceDir, 'tutor-response') };
};
