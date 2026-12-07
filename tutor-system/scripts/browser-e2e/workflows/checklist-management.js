#!/usr/bin/env node
// Purpose: verify tutor checklist creation, edits, and reload against staging records.
'use strict';

const assert = require('node:assert/strict');
const { openRoom, insert, query, waitForRow, waitForMatch, screenshot } = require('../browser-e2e-support');

module.exports = async function checklistManagement(ctx) {
  const { tutorPage, client, appUrl, evidenceDir } = ctx;
  const room = await ctx.existingRoom('checklist-management');
  await insert(client, 'sessions', { room_id: room.id, tutor_id: ctx.tutor.id, student_id: ctx.student.id, status: 'active' });
  await openRoom(tutorPage, appUrl, room.id);
  await tutorPage.locator('button[title="Learning Progress Checklist"]').click();
  await tutorPage.getByRole('button', { name: 'Enter Manually' }).click();
  await tutorPage.getByLabel('Knowledge point title').fill('Urgent account warning');
  await tutorPage.getByLabel('Observation task', { exact: true }).fill('Recognize pressure to act immediately.');
  assert.equal(await tutorPage.locator('.manual-checklist-form button[type="submit"]').isDisabled(), true);
  await tutorPage.getByLabel('Behavior task', { exact: true }).fill('Open the official app independently.');
  await tutorPage.locator('.manual-checklist-form button[type="submit"]').click();
  const checklist = await waitForRow(client, 'session_checklists', 'id,room_id,template_name', 'room_id', room.id);
  const items = await waitForMatch(
    () => query(client, 'checklist_items', 'id,area_text,status,priority,learning_fields,learning_fields_version,field_evidence', 'checklist_id', checklist.id),
    (rows) => rows.length === 1, 'one manually created structured knowledge point'
  );
  const item = items.find((row) => row.area_text.startsWith('Urgent account warning\n'));
  assert(item, 'Manual detection target was not stored');
  assert.deepEqual(item.learning_fields, { observation: 'Recognize pressure to act immediately.', behavior: 'Open the official app independently.' });
  assert.deepEqual(item.field_evidence, {});
  const itemView = tutorPage.locator('.checklist-item').filter({ hasText: 'Urgent account warning' });
  await itemView.locator('.checklist-item-header').click();
  assert.equal(await itemView.locator('.status-select option[value="covered"]').isDisabled(), true);
  await itemView.locator('.status-select').selectOption('partially_covered');
  await waitForMatch(
    () => query(client, 'checklist_items', 'status', 'id', item.id),
    (rows) => rows[0]?.status === 'partially_covered', 'manual partial status'
  );
  if (!(await itemView.locator('.priority-select').isVisible())) {
    await itemView.locator('.checklist-item-header').click();
  }
  await itemView.locator('.priority-select').selectOption('critical');
  await waitForMatch(
    () => query(client, 'checklist_items', 'priority', 'id', item.id),
    (rows) => rows[0]?.priority === 'critical', 'critical priority'
  );
  if (!(await itemView.locator('.edit-text-button').isVisible())) {
    await itemView.locator('.checklist-item-header').click();
  }
  await itemView.locator('.edit-text-button').click();
  await itemView.getByLabel('Knowledge point title').fill('Recognize urgent account pressure');
  await itemView.getByLabel('Observation task', { exact: true }).fill('Notice the demand for an immediate account response.');
  await itemView.locator('.save-text').click();
  const updated = await waitForMatch(
    () => query(client, 'checklist_items', 'id,area_text,status,priority,learning_fields,learning_fields_version,field_evidence', 'id', item.id),
    (rows) => rows[0]?.area_text.startsWith('Recognize urgent account pressure\n') && rows[0]?.status === 'pending' && rows[0]?.priority === 'critical',
    'persisted checklist edits'
  );
  assert.equal(updated[0].learning_fields_version, item.learning_fields_version + 1);
  assert.equal(updated[0].learning_fields.behavior, item.learning_fields.behavior);
  assert.deepEqual(updated[0].field_evidence, {});
  await tutorPage.reload({ waitUntil: 'domcontentloaded' });
  await tutorPage.locator('button[title="Learning Progress Checklist"]').click();
  const restored = tutorPage.locator('.checklist-item').filter({ hasText: 'Recognize urgent account pressure' });
  await restored.waitFor();
  await restored.locator('.checklist-item-header').click();
  assert.equal(await restored.locator('.status-select').inputValue(), 'pending');
  assert.equal(await restored.locator('.status-select option[value="covered"]').isDisabled(), true);
  assert.equal(await restored.locator('.priority-select').inputValue(), 'critical');
  return { room_id: room.id, checklist_id: checklist.id, items, updated: updated[0], screenshot: await screenshot(tutorPage, evidenceDir, 'checklist-management') };
};
