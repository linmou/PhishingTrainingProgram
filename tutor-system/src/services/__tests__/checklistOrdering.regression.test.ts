import { ChecklistService } from '../checklistService';
import { SCENARIO_TEMPLATES } from '../detectionTemplates';
import {
  continuationFor,
  extractKnowledgePointNumber,
  numberTutorGateItems,
  taskProgress,
} from '../ecologicalTutorCall';
import { TutorSuggestionService } from '../aiService';
import { supabase } from '../supabase';
import { setApplicationUserId } from '../applicationIdentity';

jest.mock('../supabase', () => ({
  supabase: {
    from: jest.fn(),
    functions: {
      invoke: jest.fn(),
    },
  },
}));

describe('Issue #145: deterministic checklist item ordering and KP numbering', () => {
  const sameCreatedAt = '2026-12-11T22:09:57.058014Z';
  const accountSecurityAreas = SCENARIO_TEMPLATES['Account Security Alert'].detection_areas;

  const scrambledDbRows = [
    {
      id: '398daded-0000-0000-0000-000000000005',
      checklist_id: 'e425a47c-7813-4969-8706-eb8bc3613b73',
      area_text: accountSecurityAreas[4], // Knowledge Point 5
      item_type: 'detection_area',
      priority: 'important',
      status: 'covered',
      understanding_level: 'good',
      original_template_area: true,
      target_key: null,
      created_at: sameCreatedAt,
      updated_at: '2026-12-11T22:16:35Z',
    },
    {
      id: 'd943dad2-0000-0000-0000-000000000001',
      checklist_id: 'e425a47c-7813-4969-8706-eb8bc3613b73',
      area_text: accountSecurityAreas[0], // Knowledge Point 1
      item_type: 'detection_area',
      priority: 'important',
      status: 'covered',
      understanding_level: 'good',
      original_template_area: true,
      target_key: null,
      created_at: sameCreatedAt,
      updated_at: '2026-12-11T22:14:00Z',
    },
    {
      id: '883ecbcb-0000-0000-0000-000000000002',
      checklist_id: 'e425a47c-7813-4969-8706-eb8bc3613b73',
      area_text: accountSecurityAreas[1], // Knowledge Point 2
      item_type: 'detection_area',
      priority: 'important',
      status: 'partially_covered',
      understanding_level: 'basic',
      original_template_area: true,
      target_key: null,
      created_at: sameCreatedAt,
      updated_at: '2026-12-11T22:20:00Z',
    },
    {
      id: 'a31a3ce4-0000-0000-0000-000000000003',
      checklist_id: 'e425a47c-7813-4969-8706-eb8bc3613b73',
      area_text: accountSecurityAreas[2], // Knowledge Point 3
      item_type: 'detection_area',
      priority: 'important',
      status: 'covered',
      understanding_level: 'good',
      original_template_area: true,
      target_key: null,
      created_at: sameCreatedAt,
      updated_at: '2026-12-11T22:16:35Z',
    },
    {
      id: '501988d6-0000-0000-0000-000000000004',
      checklist_id: 'e425a47c-7813-4969-8706-eb8bc3613b73',
      area_text: accountSecurityAreas[3], // Knowledge Point 4
      item_type: 'detection_area',
      priority: 'important',
      status: 'partially_covered',
      understanding_level: 'basic',
      original_template_area: true,
      target_key: null,
      created_at: sameCreatedAt,
      updated_at: '2026-12-11T22:21:00Z',
    },
  ];

  beforeEach(() => {
    jest.clearAllMocks();
    setApplicationUserId('student-1');
  });

  it('orders phishing checklist items deterministically in getChecklistForStudent when created_at is identical', async () => {
    const checklistRow = {
      id: 'e425a47c-7813-4969-8706-eb8bc3613b73',
      room_id: '58112992-0dac-4b61-9d45-06139bffc0b0',
      student_id: 'student-1',
      progress_policy_version: 'transfer_v1',
      target_version: null,
      template_name: 'Account Security Alert',
      session_start: sameCreatedAt,
      total_items: 5,
      completed_items: 3,
      completion_percentage: 60,
      created_at: sameCreatedAt,
      updated_at: sameCreatedAt,
      is_active: true,
    };

    const makeThenableQuery = (resolved: unknown) => {
      const q: any = {
        select: jest.fn(() => q),
        eq: jest.fn(() => q),
        order: jest.fn(() => q),
        maybeSingle: jest.fn(async () => resolved),
        then: (onFulfilled: any, onRejected: any) => Promise.resolve(resolved).then(onFulfilled, onRejected),
      };
      return q;
    };

    const itemsQuery = makeThenableQuery({ data: [...scrambledDbRows], error: null });

    (supabase.from as jest.Mock).mockImplementation((table: string) => {
      if (table === 'session_checklists') return makeThenableQuery({ data: checklistRow, error: null });
      if (table === 'checklist_items') return itemsQuery;
      throw new Error(`Unexpected table ${table}`);
    });
    (supabase.functions.invoke as jest.Mock).mockResolvedValueOnce({ data: { ok: true, data: [] }, error: null });

    const checklist = await ChecklistService.getChecklistForStudent(checklistRow.room_id, 'student-1');
    expect(itemsQuery.order).toHaveBeenNthCalledWith(1, 'created_at', { ascending: true });
    expect(itemsQuery.order).toHaveBeenNthCalledWith(2, 'id', { ascending: true });
    expect(checklist?.detection_areas.map(item => item.area_text.split(':')[0])).toEqual([
      'Knowledge Point 1',
      'Knowledge Point 2',
      'Knowledge Point 3',
      'Knowledge Point 4',
      'Knowledge Point 5',
    ]);
  });

  it('orders legacy room checklist items deterministically in getChecklistByRoom', async () => {
    const checklistRow = {
      id: 'legacy-checklist-1',
      room_id: 'room-legacy',
      student_id: null,
      progress_policy_version: 'legacy_v1',
      template_name: 'Account Security Alert',
      session_start: sameCreatedAt,
      total_items: 5,
      completed_items: 3,
      completion_percentage: 60,
      created_at: sameCreatedAt,
      updated_at: sameCreatedAt,
      is_active: true,
    };
    const makeQuery = (resolved: unknown) => {
      const q: any = {
        select: jest.fn(() => q),
        eq: jest.fn(() => q),
        order: jest.fn(() => q),
        single: jest.fn(async () => resolved),
        then: (onFulfilled: any, onRejected: any) => Promise.resolve(resolved).then(onFulfilled, onRejected),
      };
      return q;
    };
    const itemsQuery = makeQuery({
      data: scrambledDbRows.map(row => ({ ...row, coverage_evidence: [] })),
      error: null,
    });

    (supabase.from as jest.Mock).mockImplementation((table: string) => {
      if (table === 'session_checklists') return makeQuery({ data: checklistRow, error: null });
      if (table === 'checklist_items') return itemsQuery;
      throw new Error(`Unexpected table ${table}`);
    });

    const checklist = await ChecklistService.getChecklistByRoom('room-legacy');
    expect(itemsQuery.order).toHaveBeenNthCalledWith(1, 'created_at', { ascending: true });
    expect(itemsQuery.order).toHaveBeenNthCalledWith(2, 'id', { ascending: true });
    expect(checklist?.detection_areas.map(item => item.area_text.split(':')[0])).toEqual([
      'Knowledge Point 1',
      'Knowledge Point 2',
      'Knowledge Point 3',
      'Knowledge Point 4',
      'Knowledge Point 5',
    ]);
  });

  it('orders non-KP-prefixed scenario template items by template order and custom items by id tie-breaker', async () => {
    const generalAreas = SCENARIO_TEMPLATES['General Scam Indicators'].detection_areas;
    const checklistRow = {
      id: 'general-checklist-1',
      room_id: 'room-general',
      student_id: 'student-1',
      progress_policy_version: 'transfer_v1',
      target_version: null,
      template_name: 'General Scam Indicators',
      session_start: sameCreatedAt,
      total_items: 7,
      completed_items: 0,
      completion_percentage: 0,
      created_at: sameCreatedAt,
      updated_at: sameCreatedAt,
      is_active: true,
    };
    const scrambledGeneral = [
      { id: 'custom-b', area_text: 'Custom item B', item_type: 'detection_area', priority: 'optional', status: 'pending', original_template_area: false, created_at: sameCreatedAt, updated_at: sameCreatedAt },
      { id: 'g-5', area_text: generalAreas[4], item_type: 'detection_area', priority: 'important', status: 'pending', original_template_area: true, created_at: sameCreatedAt, updated_at: sameCreatedAt },
      { id: 'custom-a', area_text: 'Custom item A', item_type: 'detection_area', priority: 'optional', status: 'pending', original_template_area: false, created_at: sameCreatedAt, updated_at: sameCreatedAt },
      { id: 'g-1', area_text: generalAreas[0], item_type: 'detection_area', priority: 'important', status: 'pending', original_template_area: true, created_at: sameCreatedAt, updated_at: sameCreatedAt },
      { id: 'g-3', area_text: generalAreas[2], item_type: 'detection_area', priority: 'important', status: 'pending', original_template_area: true, created_at: sameCreatedAt, updated_at: sameCreatedAt },
      { id: 'g-2', area_text: generalAreas[1], item_type: 'detection_area', priority: 'important', status: 'pending', original_template_area: true, created_at: sameCreatedAt, updated_at: sameCreatedAt },
      { id: 'g-4', area_text: generalAreas[3], item_type: 'detection_area', priority: 'important', status: 'pending', original_template_area: true, created_at: sameCreatedAt, updated_at: sameCreatedAt },
    ];
    const makeQuery = (resolved: unknown) => {
      const q: any = {
        select: jest.fn(() => q),
        eq: jest.fn(() => q),
        order: jest.fn(() => q),
        maybeSingle: jest.fn(async () => resolved),
        then: (onFulfilled: any, onRejected: any) => Promise.resolve(resolved).then(onFulfilled, onRejected),
      };
      return q;
    };

    (supabase.from as jest.Mock).mockImplementation((table: string) => {
      if (table === 'session_checklists') return makeQuery({ data: checklistRow, error: null });
      if (table === 'checklist_items') return makeQuery({ data: scrambledGeneral, error: null });
      throw new Error(`Unexpected table ${table}`);
    });
    (supabase.functions.invoke as jest.Mock).mockResolvedValueOnce({ data: { ok: true, data: [] }, error: null });

    const checklist = await ChecklistService.getChecklistForStudent('room-general', 'student-1');
    expect(checklist?.detection_areas.map(item => item.id)).toEqual([
      'g-1',
      'g-2',
      'g-3',
      'g-4',
      'g-5',
      'custom-a',
      'custom-b',
    ]);
  });

  it('extracts KP numbers safely and avoids collisions for mixed custom and numbered items', () => {
    expect(extractKnowledgePointNumber('Knowledge Point 10: Check details')).toBe(10);
    expect(extractKnowledgePointNumber('  knowledge point 2\nObservation task: x')).toBe(2);
    expect(extractKnowledgePointNumber('Knowledge Point 0: invalid')).toBeNull();
    expect(extractKnowledgePointNumber('Plain target\nKnowledge Point 2: not on heading')).toBeNull();

    const numbered = numberTutorGateItems([
      { area_text: 'Custom unnumbered target' },
      { area_text: 'Knowledge Point 2: Second point' },
      { area_text: 'Knowledge Point 1: First point' },
    ]);
    expect(numbered.map(entry => ({ kp: entry.number, heading: entry.item.area_text }))).toEqual([
      { kp: 1, heading: 'Knowledge Point 1: First point' },
      { kp: 2, heading: 'Knowledge Point 2: Second point' },
      { kp: 3, heading: 'Custom unnumbered target' },
    ]);
  });

  it('keeps KP numbers aligned in taskProgress, CONSOLIDATION GATE, and continuationFor even if items arrive scrambled', async () => {
    const scrambledItems = scrambledDbRows.map(row => ({
      id: row.id,
      area_text: row.area_text,
      status: row.status as 'covered' | 'partially_covered',
    }));
    const evidence = {
      [scrambledDbRows[2].id]: {
        note: 'Observation: expressed; Understanding: missing spelling mistake link; Behavior: missing sender check',
      },
      [scrambledDbRows[4].id]: {
        note: 'Observation: expressed; Understanding: missing domain check',
      },
    };

    const progress = taskProgress(scrambledItems, evidence);
    const kp2Progress = progress.find(p => p.heading.startsWith('Knowledge Point 2'));
    const kp4Progress = progress.find(p => p.heading.startsWith('Knowledge Point 4'));
    const kp5Progress = progress.find(p => p.heading.startsWith('Knowledge Point 5'));
    expect(kp2Progress?.kp).toBe(2);
    expect(kp4Progress?.kp).toBe(4);
    expect(kp5Progress?.kp).toBe(5);

    const invoke = supabase.functions.invoke as jest.Mock;
    invoke.mockReset();
    for (const draft of [
      { reason: 'Ready to wrap up', decision: { guard_mode: false, instruction: 'consolidation' }, response: 'Great job wrapping up!' },
      { reason: 'Empty instruction to trigger scripted continuation', decision: { guard_mode: false, instruction: null }, response: 'Draft response' },
      { reason: 'Empty instruction again', decision: { guard_mode: false, instruction: null }, response: 'Draft response' },
    ]) {
      const content = JSON.stringify(draft);
      invoke.mockImplementationOnce(async (_name, { body }) => ({ data: { content, finish_reason: 'stop', provenance_attempt: {
        request: { ...body, model: 'qwen3.8-flash' }, output: { choices: [{ message: { content }, finish_reason: 'stop' }] },
      } }, error: null }));
    }

    invoke.mockImplementationOnce(async (_name, { body }) => {
      const content = JSON.stringify({ response: JSON.parse(body.messages[1].content).draft });
      return { data: { content, provenance_attempt: { request: { ...body, model: 'qwen3.8-flash' },
        output: { choices: [{ message: { content }, finish_reason: 'stop' }] } } }, error: null };
    });

    const config = {
      id: 'config',
      room_id: '58112992-0dac-4b61-9d45-06139bffc0b0',
      model_name: 'qwen3.8-flash',
      system_prompt: 'Room instructions',
      prompt_config: null,
      temperature: 0.3,
      max_tokens: 600,
      is_active: true,
      created_at: sameCreatedAt,
      updated_at: sameCreatedAt,
    };

    const result = await TutorSuggestionService.generateSuggestion(
      [{ role: 'user', content: 'I think this is a scam', timestamp: 1 }],
      config,
      { assessmentTiming: 'exit', learningProgress: { items: scrambledItems, evidence, latest_classifier_explanation: null } }
    );

    expect(result.success).toBe(true);
    expect(result.gate?.gate_events[0]).toMatchObject({
      type: 'gate_blocked',
      open_kps: [2, 4],
    });
    expect(result.decision?.guard_reason).toContain('wrap-up blocked for KP 2, 4');
    expect(result.decision?.guard_reason).not.toContain('KP 3, 5');

    const regenMessages = invoke.mock.calls[1][1].body.messages;
    const regenSystemNote = regenMessages[regenMessages.length - 1].content;
    expect(regenSystemNote).toContain('KP2 (Knowledge Point 2:');
    expect(regenSystemNote).toContain('KP4 (Knowledge Point 4:');
    expect(regenSystemNote).not.toContain('KP3 (Knowledge Point 2:');
    expect(regenSystemNote).not.toContain('KP5 (Knowledge Point 4:');

    // Scripted continuation should target KP 2 and match KP 2's missing Understanding task.
    expect(result.gate?.gate_events[1]).toMatchObject({
      type: 'tutor_gate_fallback',
      kp: 2,
      task: 'Understanding',
    });
    expect(result.suggestion).toContain('KP2');

    // Direct continuationFor check when progress is reversed or sparse (non-contiguous KP numbers).
    const sparseProgress = [progress[3], progress[1]];
    const fallback = continuationFor(
      [{ item: scrambledItems[2], number: 2 }],
      sparseProgress
    );
    expect(fallback.kp).toBe(2);
    expect(fallback.task).toBe('Understanding');
  });
});
