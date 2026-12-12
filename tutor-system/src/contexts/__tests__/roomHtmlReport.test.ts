/** Covers roomHtmlReport.ts / roomExportBuilder.ts: offline rendering, escaping, role boundaries, chronology and interactive filters. */
import { buildRoomHtmlReport } from '../roomHtmlReport';
import { buildRoomExportData } from '../roomExportBuilder';
import type { AIInteraction, Message, Room, UserRole } from '../../types';
import type { LearningProgressHistory } from '../../types/checklist';

const { JSDOM, VirtualConsole } = require('jsdom');
const at = (seconds: number) => new Date(Date.UTC(2026, 11, 12, 12, 0, seconds)).toISOString();
const attack = '</script><img src=x onerror=alert(1)>\u2028\u2029';
const room: Room = {
  id: 'room', tutor_id: 'owner', title: 'Report <room>', description: '', image_url: null,
  op_id: null, op_display_name: null, op_avatar_url: null, password: null,
  is_active: true, practice_type: 'phishing', ai_assistant_enabled: true, assessment_timing: 'exit',
  assessment_timing_locked: false, in_room_assessment_enabled: false, ai_assistant_model: 'fixture',
  ai_assistant_prompt: null, created_at: at(0), updated_at: at(90),
};
const messages: Message[] = [
  { id: 'teacher', room_id: 'room', user_id: 'owner', user_role: 'tutor', content: 'Check the sender.', created_at: at(40), parent_message_id: 'student', ai_model_used: null, ai_response_time_ms: null },
  { id: 'prepop-1', room_id: 'room', user_id: 'scenario', user_role: 'tutor', content: 'Scenario text', created_at: at(0), parent_message_id: null, ai_model_used: null, ai_response_time_ms: null },
  { id: 'student', room_id: 'room', user_id: 'learner', user_role: 'student', content: attack, created_at: at(10), parent_message_id: null, ai_model_used: null, ai_response_time_ms: null },
  { id: 'student-2', room_id: 'room', user_id: 'learner', user_role: 'student', content: 'Second turn', created_at: at(50), parent_message_id: null, ai_model_used: null, ai_response_time_ms: null },
];
const interactions: AIInteraction[] = [{
  timestamp: at(40), parent_message_id: 'student', parent_message_content: attack, ai_suggestion: 'Check the link.',
  tutor_action: 'modified', tutor_message_id: 'teacher', response_time_ms: 10000, raw_instruction: 'scaffolding',
  raw_guard_mode: false, final_guard_mode: false, guard_reason: 'fixture reason',
  ai_config_snapshot: { model_name: 'fixture', temperature: 0.2, max_tokens: 200, system_prompt: attack, prompt_config: null, is_active: true },
  generation_provenance: { model: 'fixture', attempts: [
    { ordinal: 1, request: { model: 'first-model', messages: [{ role: 'user', content: attack }] }, error: 'provider-error' },
    { ordinal: 2, request: { model: 'second-model', messages: [{ role: 'system', content: 'full request fixture' }] }, output: { content: attack } },
  ] },
}];
const history: LearningProgressHistory = {
  checklists: [{ id: 'checklist', student_id: 'learner', progress_policy_version: 'legacy_v1', items: [
    { id: 'item', area_text: 'Knowledge Point 1: Sender', status: 'covered', understanding_level: 'high', last_addressed: at(20) },
    { id: 'unrecorded', area_text: 'Knowledge Point 2: URL', status: 'covered', understanding_level: 'high', last_addressed: null },
  ] }],
  checklist_updates: [
    { id: 'manual', checklist_id: 'checklist', item_id: 'item', created_at: at(60), previous_status: 'covered', new_status: 'covered', previous_understanding: 'medium', new_understanding: 'high', updated_by: 'tutor', evidence_id: null, event_id: null },
    { id: 'update', checklist_id: 'checklist', item_id: 'item', created_at: at(20), previous_status: 'pending', new_status: 'covered', previous_understanding: 'none', new_understanding: 'medium', updated_by: 'ai', evidence_id: 'evidence', event_id: 'event' },
  ],
  coverage_evidence: [{ id: 'evidence', item_id: 'item', evidence_text: 'fixture evidence', analysis: 'private-classifier-analysis', confidence_score: 0.8, detection_method: 'ai_analysis', message_id: 'student', timestamp: at(20) }],
};
function exportFor(role: UserRole = 'tutor', userId = 'owner', practiceType: Room['practice_type'] = 'phishing') {
  return buildRoomExportData({ room: { ...room, practice_type: practiceType }, messages, messageFeedbackStats: {}, feedbackSummary: null,
    aiInteractions: interactions, userRole: role, userId, learningProgressHistory: history });
}
const opened: any[] = [];
function renderReport(data = exportFor()) {
  const errors: Error[] = [];
  const virtualConsole = new VirtualConsole();
  virtualConsole.on('jsdomError', (error: Error) => errors.push(error));
  const html = buildRoomHtmlReport(data, {});
  const dom = new JSDOM(html, { runScripts: 'dangerously', virtualConsole });
  opened.push(dom);
  return { html, document: dom.window.document as Document, window: dom.window, errors };
}
afterEach(() => opened.splice(0).forEach(dom => dom.window.close()));

it('embeds the same JSON and keeps hostile text inert with no external resources', () => {
  const data = exportFor();
  const { html, document, errors, window } = renderReport(data);
  expect(errors).toEqual([]);
  expect(html).not.toMatch(/(?:src|href)\s*=\s*["'](?:https?:|\/\/|data\.js)/i);
  expect(html).not.toContain('</script><img');
  expect(document.querySelectorAll('script')).toHaveLength(2);
  expect(document.querySelectorAll('img,link,iframe,object,embed,[onerror]')).toHaveLength(0);
  expect(Array.from(document.querySelectorAll('[href],[src]')).every(node => node.getAttribute('href')?.startsWith('#'))).toBe(true);
  const embedded = document.getElementById('report-data')!.textContent!;
  expect(embedded).not.toContain('<');
  expect(embedded).not.toMatch(/[\u2028\u2029]/);
  expect(JSON.parse(embedded)).toEqual(data);
  expect(document.querySelector('.k-student .bubble')!.textContent).toBe(attack);
  expect(window.document.title).toContain(room.title);
  expect(document.querySelectorAll('.attempt')).toHaveLength(2);
  expect(document.querySelector('.attempt')!.textContent).toContain('first-model');
  expect(document.querySelector('.attempt')!.textContent).toContain('provider-error');
  expect(document.querySelector('.k-tutor del')!.textContent).toContain('link.');
  expect(document.querySelector('.k-tutor ins')!.textContent).toContain('sender.');
});

it.each(['student', 'observer'] as UserRole[])('omits private data and sections for %s', role => {
  const data = exportFor(role, 'learner');
  expect(data).not.toHaveProperty('learning_progress_history');
  expect(data).not.toHaveProperty('learning_progress_history_status');
  const { document, html, errors } = renderReport(data);
  expect(errors).toEqual([]);
  expect(document.querySelector('.k-llm,.provenance,#progress-history')).toBeNull();
  expect(html).not.toContain('private-classifier-analysis');
  expect(html).not.toContain('full request fixture');
  expect(document.querySelector('input[value="llm"]')).toBeNull();
});

it('includes history only for the phishing owner and leaves cyberbullying history fields absent', () => {
  expect(exportFor().learning_progress_history).toEqual(history);
  expect(exportFor().learning_progress_history_status).toBe('complete');
  expect(exportFor('tutor', 'other')).not.toHaveProperty('learning_progress_history');
  expect(exportFor('tutor', 'owner', 'cyberbullying')).not.toHaveProperty('learning_progress_history');
  expect(renderReport().document.querySelector('#progress-history')).not.toBeNull();
});

it('executes without errors, sorts each event, filters flagged/type rows, recalculates deltas and jumps to hidden rows', () => {
  const { document, window, errors } = renderReport();
  const rows = Array.from(document.querySelectorAll<HTMLTableRowElement>('#log tbody tr'));
  const times = rows.map(row => Number(row.dataset.time));
  expect(times).toEqual([10, 20, 30, 40, 40, 50, 60].map(second => Date.parse(at(second))));
  expect(rows.map(row => row.dataset.kind)).toEqual(['student', 'kp', 'llm', 'tutor', 'sys', 'student', 'kp']);
  expect(rows.every(row => row.querySelector('details'))).toBe(true);
  const change = (input: HTMLInputElement, checked: boolean) => { input.checked = checked; input.dispatchEvent(new window.Event('change')); };
  change(document.querySelector<HTMLInputElement>('input[value="kp"]')!, false);
  expect(rows.filter(row => !row.hidden)).toHaveLength(5);
  expect(rows[2].querySelector('.delta')!.textContent).toBe('+20.0s');
  change(document.getElementById('only-flagged') as HTMLInputElement, true);
  expect(rows.filter(row => !row.hidden).map(row => row.dataset.kind)).toEqual(['llm', 'tutor']);
  change(document.querySelector<HTMLInputElement>('input[value="llm"]')!, false);
  expect(rows.filter(row => !row.hidden)).toHaveLength(1);
  const jump = document.querySelector<HTMLAnchorElement>(`a[data-jump="${rows[2].id}"]`)!;
  jump.click();
  expect(rows[2].hidden).toBe(false);
  expect(document.querySelector<HTMLInputElement>('input[value="llm"]')!.checked).toBe(true);
  expect(errors).toEqual([]);
  console.log('HTML jsdom smoke: 7 chronological events; type + flagged filters; visible-row delta; hidden-row jump; 0 script errors.');
});

it('uses unknown historical states and tolerates empty data, invalid dates and missing provenance attempts', () => {
  const data = exportFor();
  data.messages = [{ ...data.messages[0], created_at: 'invalid', content: '' }];
  data.ai_interactions = [{ ...interactions[0], generation_provenance: {} }];
  const { document, errors } = renderReport(data);
  expect(errors).toEqual([]);
  expect(document.querySelector('#log tbody tr:last-child')!.getAttribute('data-time')).toBe('');
  expect(renderReport().document.querySelector('.kp')!.textContent).toContain('unknown');
  const empty = { ...exportFor(), messages: [], ai_interactions: [], learning_progress_history: { checklists: [], checklist_updates: [], coverage_evidence: [] } };
  const rendered = renderReport(empty);
  expect(rendered.errors).toEqual([]);
  expect(rendered.document.getElementById('visible-count')!.textContent).toBe('0 / 0 events');
});
