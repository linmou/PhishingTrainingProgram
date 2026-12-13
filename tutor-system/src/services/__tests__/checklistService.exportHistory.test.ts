/** Covers checklistService.ts: paginated snapshots, owner gateway evidence, legacy checklists and read failures. */
import { ChecklistService } from '../checklistService';
import { supabase } from '../supabase';
import { setApplicationUserId, resetApplicationIdentityForTests } from '../applicationIdentity';

jest.mock('../supabase', () => ({ supabase: { from: jest.fn(), functions: { invoke: jest.fn() } } }));
const tables: Record<string, any[]> = {};
const calls: Array<{ table: string; filters: any[]; columns: string }> = [];
let failure: string | null = null;
let serverCap = Infinity;
let failureOffset = 0;
const pages: Array<{ table: string; start: number; orders: string[] }> = [];
beforeEach(() => {
  jest.clearAllMocks();
  calls.length = 0;
  failure = null;
  serverCap = Infinity;
  failureOffset = 0;
  pages.length = 0;
  setApplicationUserId('owner');
  tables.session_checklists = [{ id: 'checklist', room_id: 'room', is_active: true, student_id: 'student', progress_policy_version: 'transfer_v1' }];
  tables.checklist_items = [{ id: 'item', checklist_id: 'checklist', area_text: 'Knowledge point', status: 'covered', understanding_level: 'high', last_addressed: null }];
  (supabase.functions.invoke as jest.Mock).mockResolvedValue({ data: { ok: true, data: [{
    id: 'evidence', item_id: 'item', evidence_text: 'quote', analysis: 'analysis', confidence_score: 1,
    detection_method: 'ai_analysis', message_id: 'message', timestamp: '2026-12-12',
  }] }, error: null });
  (supabase.from as jest.Mock).mockImplementation((table: string) => {
    const call = { table, filters: [] as any[], columns: '' };
    calls.push(call);
    const orders: string[] = [];
    const query: any = {
      select: jest.fn((columns: string) => { call.columns = columns; return query; }),
      eq: jest.fn((key: string, value: unknown) => { call.filters.push([key, value]); return query; }),
      order: jest.fn((key: string, options: { ascending: boolean }) => {
        expect(options.ascending).toBe(true);
        orders.push(key);
        return query;
      }),
      range: jest.fn(async (start: number, end: number) => {
        pages.push({ table, start, orders: [...orders] });
        return {
          error: failure === table && start >= failureOffset ? { code: '42501', message: 'read denied' } : null,
          data: (tables[table] ?? []).filter(row => call.filters.every(([key, value]) => Array.isArray(value) ? value.includes(row[key]) : row[key] === value))
            .sort((a, b) => {
              for (const key of orders) {
                if (a[key] < b[key]) return -1;
                if (a[key] > b[key]) return 1;
              }
              return 0;
            })
            .slice(start, Math.min(end + 1, start + serverCap)).map(row => Object.fromEntries(call.columns.split(', ').map(key => [key, row[key]]))),
        };
      }),
    };
    return query;
  });
});
afterEach(resetApplicationIdentityForTests);

it('reads only active room checklists and items directly, and evidence through the owner gateway', async () => {
  tables.session_checklists.push({ ...tables.session_checklists[0], id: 'inactive', is_active: false }, { ...tables.session_checklists[0], id: 'other', room_id: 'other' });
  const history = await ChecklistService.getLearningProgressHistory('room');
  expect(history.checklists).toHaveLength(1);
  expect(history.checklists[0].items[0].id).toBe('item');
  expect(history.coverage_evidence[0].analysis).toBe('analysis');
  expect(supabase.functions.invoke).toHaveBeenCalledTimes(1);
  expect(supabase.functions.invoke).toHaveBeenCalledWith('assessment-api', {
    body: { operation: 'read_learning_evidence', request_id: expect.any(String), room_id: 'room', checklist_id: 'checklist' },
    headers: { 'x-application-user-id': 'owner' },
  });
  expect(calls.map(call => call.table)).toEqual(['session_checklists', 'checklist_items']);
  expect(calls[0].filters).toEqual([['room_id', 'room'], ['is_active', true]]);
  expect(calls.every(call => !call.columns.includes('*') && !call.columns.includes('assessment_id'))).toBe(true);
});

it.each([100, 500])('exhausts 1,001 checklist items with a server cap of %s', async cap => {
  serverCap = cap;
  const items = Array.from({ length: 1001 }, (_, index) => ({ ...tables.checklist_items[0], id: `i-${String(index).padStart(4, '0')}` }));
  tables.checklist_items = [...items].reverse();
  const history = await ChecklistService.getLearningProgressHistory('room');
  expect(history.checklists[0].items.map(row => row.id)).toEqual(items.map(row => row.id));
  expect(supabase.functions.invoke).toHaveBeenCalledTimes(1);
  expect(pages.filter(page => page.table === 'checklist_items').map(page => page.start)).toEqual(
    cap === 100 ? [0, 100, 200, 300, 400, 500, 600, 700, 800, 900, 1000, 1001] : [0, 500, 1000, 1001]);
  expect(pages.every(page => page.orders.join(',') === 'id')).toBe(true);
});

it('calls the gateway once per active transfer checklist and merges evidence by timestamp then ID', async () => {
  serverCap = 1;
  tables.session_checklists.push({ ...tables.session_checklists[0], id: 'second' });
  (supabase.functions.invoke as jest.Mock).mockImplementation(async (_name, { body, headers }) => {
    expect(headers).toEqual({ 'x-application-user-id': 'owner' });
    const rows = body.checklist_id === 'checklist'
      ? [{ id: 'd', timestamp: '2026-12-12T12:00:30Z' }, { id: 'b', timestamp: '2026-12-12T12:00:20Z' }]
      : [{ id: 'c', timestamp: '2026-12-12T12:00:20Z' }, { id: 'a', timestamp: '2026-12-12T12:00:10Z' }];
    return { data: { ok: true, data: rows }, error: null };
  });
  expect((await ChecklistService.getLearningProgressHistory('room')).coverage_evidence.map(row => row.id)).toEqual(['a', 'b', 'c', 'd']);
  expect((supabase.functions.invoke as jest.Mock).mock.calls.map(([, args]) => args.body.checklist_id)).toEqual(['checklist', 'second']);
  expect(pages.filter(page => page.table === 'session_checklists').map(page => page.start)).toEqual([0, 1, 2]);
});

it('rejects a later page error after earlier rows were read', async () => {
  serverCap = 1;
  failure = 'checklist_items';
  failureOffset = 1;
  await expect(ChecklistService.getLearningProgressHistory('room')).rejects.toMatchObject({ code: '42501' });
  expect(pages.filter(page => page.table === failure).map(page => page.start)).toEqual([0, 1]);
});

it('returns a complete empty history without querying unrelated tables', async () => {
  tables.session_checklists = [];
  expect(await ChecklistService.getLearningProgressHistory('room')).toEqual({ checklists: [], coverage_evidence: [] });
  expect(calls).toHaveLength(1);
  expect(supabase.functions.invoke).not.toHaveBeenCalled();
});

it.each(['session_checklists', 'checklist_items'])('propagates %s read errors rather than returning partial history', async table => {
  failure = table;
  await expect(ChecklistService.getLearningProgressHistory('room')).rejects.toMatchObject({ code: '42501' });
});

it('keeps legacy checklist snapshots without attempting unsupported evidence reads', async () => {
  tables.session_checklists[0].progress_policy_version = 'legacy_v1';
  const history = await ChecklistService.getLearningProgressHistory('room');
  expect(history.checklists[0].items).toHaveLength(1);
  expect(history.coverage_evidence).toEqual([]);
  expect(supabase.functions.invoke).not.toHaveBeenCalled();
  expect(calls.map(call => call.table)).toEqual(['session_checklists', 'checklist_items']);
});

it('propagates gateway errors after an earlier successful checklist read', async () => {
  tables.session_checklists.push({ ...tables.session_checklists[0], id: 'second' });
  (supabase.functions.invoke as jest.Mock)
    .mockResolvedValueOnce({ data: { ok: true, data: [] }, error: null })
    .mockResolvedValueOnce({ data: { ok: false, error: { code: 'FORBIDDEN', message: 'Denied', retryable: false } }, error: null });
  await expect(ChecklistService.getLearningProgressHistory('room')).rejects.toMatchObject({ code: 'FORBIDDEN' });
});

it('rejects a malformed gateway response instead of returning empty evidence', async () => {
  (supabase.functions.invoke as jest.Mock).mockResolvedValue({ data: { ok: true, data: null }, error: null });
  await expect(ChecklistService.getLearningProgressHistory('room')).rejects.toThrow('Invalid learning evidence response');
});
