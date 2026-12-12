/** Covers checklistService.ts: complete paginated export history, empty rooms and failed read propagation. */
import { ChecklistService } from '../checklistService';
import { supabase } from '../supabase';

jest.mock('../supabase', () => ({ supabase: { from: jest.fn() } }));
const tables: Record<string, any[]> = {};
const calls: Array<{ table: string; filters: any[]; columns: string }> = [];
let failure: string | null = null;
beforeEach(() => {
  jest.clearAllMocks();
  calls.length = 0;
  failure = null;
  tables.session_checklists = [{ id: 'checklist', room_id: 'room', is_active: true, student_id: 'student', progress_policy_version: 'legacy_v1' }];
  tables.checklist_items = [{ id: 'item', checklist_id: 'checklist', area_text: 'Knowledge point', status: 'covered', understanding_level: 'high', last_addressed: null }];
  tables.checklist_updates = [{ id: 'update', checklist_id: 'checklist', item_id: 'item', created_at: '2026-12-12', evidence_id: 'evidence', event_id: 'event' }];
  tables.coverage_evidence = [{ id: 'evidence', item_id: 'item', evidence_text: 'quote', analysis: 'analysis', confidence_score: 1, detection_method: 'ai_analysis', message_id: 'message', timestamp: '2026-12-12' }];
  (supabase.from as jest.Mock).mockImplementation((table: string) => {
    const call = { table, filters: [] as any[], columns: '' };
    calls.push(call);
    const query: any = {
      select: jest.fn((columns: string) => { call.columns = columns; return query; }),
      eq: jest.fn((key: string, value: unknown) => { call.filters.push([key, value]); return query; }),
      in: jest.fn((key: string, values: unknown[]) => { call.filters.push([key, values]); return query; }),
      order: jest.fn().mockImplementation(() => query),
      range: jest.fn(async (start: number, end: number) => ({
        error: failure === table ? { code: '42501', message: 'read denied' } : null,
        data: (tables[table] ?? []).filter(row => call.filters.every(([key, value]) => Array.isArray(value) ? value.includes(row[key]) : row[key] === value))
          .slice(start, end + 1).map(row => Object.fromEntries(call.columns.split(', ').map(key => [key, row[key]]))),
      })),
    };
    return query;
  });
});

it('reads active room checklists, all updates and linked evidence with explicit projections', async () => {
  tables.session_checklists.push({ ...tables.session_checklists[0], id: 'inactive', is_active: false }, { ...tables.session_checklists[0], id: 'other', room_id: 'other' });
  const history = await ChecklistService.getLearningProgressHistory('room');
  expect(history.checklists).toHaveLength(1);
  expect(history.checklists[0].items[0].id).toBe('item');
  expect(history.checklist_updates[0].event_id).toBe('event');
  expect(history.coverage_evidence[0].analysis).toBe('analysis');
  expect(calls[0].filters).toEqual([['room_id', 'room'], ['is_active', true]]);
  expect(calls.every(call => !call.columns.includes('*') && !call.columns.includes('assessment_id'))).toBe(true);
});

it('exhausts multiple pages and evidence ID batches', async () => {
  tables.checklist_updates = Array.from({ length: 1001 }, (_, index) => ({ ...tables.checklist_updates[0], id: `u-${index}`, evidence_id: `e-${index}` }));
  tables.coverage_evidence = tables.checklist_updates.map(update => ({ ...tables.coverage_evidence[0], id: update.evidence_id }));
  const history = await ChecklistService.getLearningProgressHistory('room');
  expect(history.checklist_updates).toHaveLength(1001);
  expect(history.coverage_evidence).toHaveLength(1001);
  expect(calls.filter(call => call.table === 'coverage_evidence')).toHaveLength(6);
});

it('returns a complete empty history without querying unrelated tables', async () => {
  tables.session_checklists = [];
  expect(await ChecklistService.getLearningProgressHistory('room')).toEqual({ checklists: [], checklist_updates: [], coverage_evidence: [] });
  expect(calls).toHaveLength(1);
});

it.each(['session_checklists', 'checklist_items', 'checklist_updates', 'coverage_evidence'])('propagates %s read errors rather than returning partial history', async table => {
  failure = table;
  await expect(ChecklistService.getLearningProgressHistory('room')).rejects.toMatchObject({ code: '42501' });
});
