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
    { ordinal: 1, stage: 'decision', request: { model: 'first-model', messages: [{ role: 'user', content: attack }] }, error: 'provider-error' },
    { ordinal: 2, stage: 'voice', request: { model: 'second-model', messages: [{ role: 'system', content: 'full request fixture' }] }, output: { content: attack } },
  ] },
}];
const history: LearningProgressHistory = {
  checklists: [{ id: 'checklist', student_id: 'learner', progress_policy_version: 'transfer_v1', items: [
    { id: 'item', area_text: 'Knowledge Point 1: Sender', status: 'covered', understanding_level: 'high', last_addressed: at(20) },
    { id: 'unrecorded', area_text: 'Knowledge Point 2: URL', status: 'covered', understanding_level: 'high', last_addressed: null },
  ] }],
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

// roomHtmlReport.ts: render the stage metadata alongside each exact provider attempt.
it('shows decision and voice labels in generation provenance', () => {
  const { document } = renderReport();
  const attempts = Array.from(document.querySelectorAll('.provenance .attempt'));
  expect(attempts).toHaveLength(2);
  expect(attempts[0].textContent).toContain('decision');
  expect(attempts[1].textContent).toContain('voice');
});

// roomHtmlReport.ts: gate findings compare evidence timestamps against the parent learner message.
it.each([
  ['before parent', at(5), 'student', true],
  ['at parent', at(10), 'student', false],
  ['during generation', at(20), 'student', false],
  ['invalid evidence time', 'invalid', 'student', false],
  ['unknown parent', at(5), 'missing', false],
  ['non-student parent', at(5), 'teacher', false],
  ['invalid parent time', at(5), 'student', false],
])('checks gate evidence with %s timing', (scenario, evidenceAt, parentId, expected) => {
  const data = exportFor();
  data.learning_progress_history = { ...history, coverage_evidence: [{ ...history.coverage_evidence[0], timestamp: evidenceAt as string }] };
  data.ai_interactions = [{ ...interactions[0], parent_message_id: parentId as string,
    guard_reason: 'CONSOLIDATION GATE: Draft 1 blocked for KP 1' }];
  if (scenario === 'invalid parent time') data.messages = data.messages.map(message => message.id === 'student' ? { ...message, created_at: 'invalid' } : message);
  const { document } = renderReport(data);
  const findings = Array.from(document.querySelectorAll('.find')).map(node => node.textContent);
  expect(findings.some(text => text?.includes('Gate blocked KP 1 with classifier evidence before the parent learner message'))).toBe(expected);
});

// roomHtmlReport.ts: each evidence row is an event, with cumulative evidence and separate final snapshots.
it('renders evidence events, source links and a per-turn evidence grid with final item snapshots', () => {
  const data = exportFor();
  data.learning_progress_history = { ...history, coverage_evidence: [
    { ...history.coverage_evidence[0], id: 'later', timestamp: at(50) },
    history.coverage_evidence[0],
  ] };
  const { document } = renderReport(data);
  expect(document.querySelector('main')!.textContent).toContain('Progress events come from evidence records (classifier, tutor or learner, as labelled); status transitions and manual status edits without an evidence record are not included in this export');
  const events = Array.from(document.querySelectorAll<HTMLTableRowElement>('.k-kp'));
  expect(events.map(row => Number(row.dataset.time))).toEqual([Date.parse(at(20)), Date.parse(at(50))]);
  expect(events[0].textContent).toContain('fixture evidence');
  expect(events[0].textContent).toContain('private-classifier-analysis');
  expect(events[0].textContent).toContain('Confidence: 0.8');
  const sourceLink = events[0].querySelector<HTMLAnchorElement>('a[data-jump]')!;
  expect(document.getElementById(sourceLink.dataset.jump!)!.className).toContain('k-student');
  const rows = document.querySelectorAll('.kp tbody tr');
  expect(Array.from(rows[0].querySelectorAll('td')).map(cell => cell.textContent)).toEqual(['Evidence recorded', 'Evidence recorded', 'coveredhigh']);
  expect(rows[0].querySelectorAll('.changed')).toHaveLength(2);
  expect(Array.from(rows[1].querySelectorAll('td')).map(cell => cell.textContent)).toEqual(['No evidence yet', 'No evidence yet', 'coveredhigh']);
});

// roomHtmlReport.ts: preserve gateway source attribution, including methods outside the current type union.
it('labels mixed evidence methods by source and preserves unknown method text safely', () => {
  const data = exportFor();
  const methods = ['ai_analysis', 'tutor_manual', 'student_self_assessment', 'external<review>'];
  data.learning_progress_history = { ...history, coverage_evidence: methods.map((method, index) => ({
    ...history.coverage_evidence[0], id: `source-${index}`,
    detection_method: method as LearningProgressHistory['coverage_evidence'][number]['detection_method'],
  })) };
  const { document, errors } = renderReport(data);
  expect(errors).toEqual([]);
  expect(Array.from(document.querySelectorAll('.k-kp')).map(row => row.children[3].textContent)).toEqual([
    'Classifier evidence', 'Tutor evidence', 'Learner self-assessment', 'external<review>',
  ]);
  expect(document.querySelector('review')).toBeNull();
});

// roomHtmlReport.ts: only classifier evidence may support classifier-specific gate findings.
it.each(['tutor_manual', 'student_self_assessment', 'external_review'])(
  'does not flag a classifier disagreement from %s evidence', method => {
    const data = exportFor();
    data.learning_progress_history = { ...history, coverage_evidence: [{ ...history.coverage_evidence[0],
      timestamp: at(5), detection_method: method as LearningProgressHistory['coverage_evidence'][number]['detection_method'],
    }] };
    data.ai_interactions = [{ ...interactions[0], tutor_action: 'accepted', generation_provenance: undefined,
      guard_reason: 'CONSOLIDATION GATE: Draft 1 blocked for KP 1' }];
    const { document, errors } = renderReport(data);
    expect(errors).toEqual([]);
    expect(document.querySelectorAll('.find')).toHaveLength(0);
  },
);

// roomHtmlReport.ts: invalid timestamps cannot reorder dated turns, extend grid boundaries or imply timed evidence.
it('orders mixed timestamps consistently and separates unavailable times from cumulative progress and findings', () => {
  const data = exportFor();
  const student = data.messages.find(message => message.id === 'student')!;
  data.messages = [
    { ...student, id: 'late', created_at: at(30) },
    { ...student, id: 'unknown', created_at: 'invalid' },
    student,
  ];
  data.learning_progress_history = { ...history, coverage_evidence: [
    { ...history.coverage_evidence[0], id: 'late-evidence', timestamp: at(35) },
    { ...history.coverage_evidence[0], id: 'unknown-b', item_id: 'unrecorded', timestamp: 'invalid' },
    history.coverage_evidence[0],
    { ...history.coverage_evidence[0], id: 'unknown-a', item_id: 'unrecorded', timestamp: '' },
  ] };
  data.ai_interactions = [{ ...interactions[0], tutor_action: 'accepted', generation_provenance: undefined,
    guard_reason: 'CONSOLIDATION GATE: Draft 1 blocked for KP 2' }];
  const { document, errors } = renderReport(data);
  expect(errors).toEqual([]);
  expect(document.querySelectorAll('.find')).toHaveLength(0);
  const turnLinks = Array.from(document.querySelectorAll<HTMLAnchorElement>('.kp thead a'));
  expect(turnLinks.map(link => link.textContent)).toEqual(['Turn 1', 'Turn 2', 'Time unavailable']);
  expect(turnLinks.map(link => document.getElementById(link.dataset.jump!)!.dataset.time)).toEqual([
    String(Date.parse(at(10))), String(Date.parse(at(30))), '',
  ]);
  const grid = document.querySelectorAll('.kp tbody tr');
  expect(Array.from(grid[0].querySelectorAll('td')).map(cell => cell.textContent)).toEqual([
    'Evidence recorded', 'Evidence recorded', 'Turn time unknown', 'coveredhigh',
  ]);
  expect(grid[0].querySelectorAll('.changed')).toHaveLength(2);
  expect(Array.from(grid[1].querySelectorAll('td')).map(cell => cell.textContent)).toEqual([
    'No evidence yet', 'No evidence yet', 'Turn time unknown', 'coveredhigh',
  ]);
  expect(grid[1].querySelectorAll('.changed')).toHaveLength(0);
  const rows = Array.from(document.querySelectorAll<HTMLTableRowElement>('#log tbody tr'));
  expect(rows.map(row => row.dataset.time)).toEqual([10, 20, 30, 30, 35, 40].map(seconds => String(Date.parse(at(seconds)))).concat(['', '', '']));
  const unavailable = rows.slice(-3);
  expect(unavailable.map(row => row.children[0].textContent)).toEqual(['Time unavailable', 'Time unavailable', 'Time unavailable']);
  expect(unavailable.map(row => row.querySelector('.delta')!.textContent)).toEqual(['', '', '']);
  expect(unavailable.slice(1).map(row => JSON.parse(row.querySelector('details pre')!.textContent!).id)).toEqual(['unknown-a', 'unknown-b']);
  expect(document.querySelectorAll('svg circle')).toHaveLength(6);
});

it('marks legacy evidence unread and empty successful history complete', () => {
  const data = buildRoomExportData({ room, messages, messageFeedbackStats: {}, feedbackSummary: null,
    aiInteractions: [], userRole: 'tutor', userId: 'owner', learningProgressHistory: {
      checklists: [{ ...history.checklists[0], progress_policy_version: 'legacy_v1' }], coverage_evidence: [],
    } });
  expect(data.learning_progress_history_status).toBe('incomplete');
  expect(data.unread_checklist_ids).toEqual(['checklist']);
  expect(renderReport(data).document.querySelector('.kp td')!.textContent).toBe('Evidence not read');
  expect(buildRoomExportData({ room, messages: [], messageFeedbackStats: {}, feedbackSummary: null,
    aiInteractions: [], userRole: 'tutor', userId: 'owner', learningProgressHistory: { checklists: [], coverage_evidence: [] },
  }).learning_progress_history_status).toBe('complete');
});

it('keeps empty successful evidence complete and labels unknown turn times', () => {
  const data = buildRoomExportData({ room, messages, messageFeedbackStats: {}, feedbackSummary: null,
    aiInteractions: [], userRole: 'tutor', userId: 'owner', learningProgressHistory: { ...history, coverage_evidence: [] } });
  expect(data.learning_progress_history_status).toBe('complete');
  expect(renderReport(data).document.querySelector('.kp td')!.textContent).toBe('No evidence yet');
  data.messages = data.messages.map(message => message.user_role === 'student' ? { ...message, created_at: 'invalid' } : message);
  expect(renderReport(data).document.querySelector('.kp td')!.textContent).toBe('Turn time unknown');
});

it('executes without errors, sorts each event, filters flagged/type rows, recalculates deltas and jumps to hidden rows', () => {
  const { document, window, errors } = renderReport();
  const rows = Array.from(document.querySelectorAll<HTMLTableRowElement>('#log tbody tr'));
  const times = rows.map(row => Number(row.dataset.time));
  expect(times).toEqual([10, 20, 30, 40, 40, 50].map(second => Date.parse(at(second))));
  expect(rows.map(row => row.dataset.kind)).toEqual(['student', 'kp', 'llm', 'tutor', 'sys', 'student']);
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
  console.log('HTML jsdom smoke: 6 chronological events; type + flagged filters; visible-row delta; hidden-row jump; 0 script errors.');
});

it('tolerates empty data, invalid dates and missing provenance attempts', () => {
  const data = exportFor();
  data.messages = [{ ...data.messages[0], created_at: 'invalid', content: '' }];
  data.ai_interactions = [{ ...interactions[0], generation_provenance: {} }];
  const { document, errors } = renderReport(data);
  expect(errors).toEqual([]);
  expect(document.querySelector('#log tbody tr:last-child')!.getAttribute('data-time')).toBe('');
  const empty = { ...exportFor(), messages: [], ai_interactions: [], learning_progress_history: { checklists: [], coverage_evidence: [] } };
  const rendered = renderReport(empty);
  expect(rendered.errors).toEqual([]);
  expect(rendered.document.getElementById('visible-count')!.textContent).toBe('0 / 0 events');
});
