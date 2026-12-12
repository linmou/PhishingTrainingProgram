// useRoomMembership.ts and useRoomRealtime.ts: verify private provenance hydration, cancellation, ownership guards and channel lifetime.
import { act, renderHook } from '@testing-library/react';
import type { Room, User } from '../../types';
import { supabase, validateRoomPassword } from '../../services/supabase';
import { readRoomMessagePages, startRoomMessageSync } from '../roomMessageSync';
import { useRoomMembership } from '../useRoomMembership';
import { useRoomRealtime } from '../useRoomRealtime';
import { RealtimeClient } from '@supabase/realtime-js';

jest.mock('../../services/supabase', () => ({
    supabase: { from: jest.fn(), rpc: jest.fn(), channel: jest.fn(), removeChannel: jest.fn(), realtime: { isConnected: jest.fn() } }, validateRoomPassword: jest.fn(),
}));
jest.mock('../../services/transferAssessmentService', () => ({ transferAssessmentService: {} }));
jest.mock('../roomMessageSync', () => ({ readRoomMessagePages: jest.fn(), startRoomMessageSync: jest.fn() }));

const user = { id: 'student', current_role: 'student', display_name: 'Learner' } as User;
const room = { id: 'room', tutor_id: 'tutor', created_at: '2026-10-24T12:00:00Z' } as Room;

beforeEach(() => { jest.clearAllMocks(); });

// useRoomMembership.ts: owner history/export joins private payloads by feedback ID for both practices.
it.each(['phishing', 'cyberbullying'])('restores %s provenance with one owner RPC and preserves feedback order', async practiceType => {
    const tutor = { ...user, id: room.tutor_id, current_role: 'tutor' } as User;
    const provenance = { model: 'fixture', attempts: [{ ordinal: 1, request: {}, output: {} }] };
    const feedback = [
        { id: 'first', ai_suggestion: 'First', generation_provenance: { public: 'must not be read' } },
        { id: 'second', ai_suggestion: 'Second' },
        { id: 'historical', ai_suggestion: 'Historical' },
    ];
    (readRoomMessagePages as jest.Mock).mockResolvedValue(undefined);
    (supabase.from as jest.Mock).mockImplementation(() => {
        const query: any = { select: jest.fn(() => query), eq: jest.fn(() => query),
            single: jest.fn(async () => ({ data: { ...room, practice_type: practiceType }, error: null })),
            in: jest.fn(async () => ({ data: [tutor], error: null })),
            order: jest.fn(async () => ({ data: feedback, error: null })) };
        return query;
    });
    (supabase.rpc as jest.Mock).mockResolvedValue({ data: [
        { suggestion_feedback_id: 'second', provenance: { ...provenance, model: 'second' } },
        { suggestion_feedback_id: 'first', provenance },
    ], error: null });
    const setInteractions = jest.fn();
    const { result } = renderHook(() => useRoomMembership(tutor, setInteractions, jest.fn()));
    await act(async () => { await result.current.joinRoom(room.id); });
    expect(supabase.rpc).toHaveBeenCalledTimes(1);
    expect(supabase.rpc).toHaveBeenCalledWith('get_room_generation_provenance_v1', { p_room_id: room.id, p_actor_id: tutor.id });
    expect(setInteractions.mock.calls[0][0].map((entry: any) => [entry.ai_suggestion, entry.generation_provenance])).toEqual([
        ['First', provenance], ['Second', { ...provenance, model: 'second' }], ['Historical', undefined],
    ]);
});

// useRoomMembership.ts: role/owner boundaries and RPC failures never restore public raw payloads.
it.each(['other tutor', 'student', 'observer', 'RPC error', 'RPC rejection', 'empty RPC'])(
    'keeps provenance absent for %s while retaining ordinary history', async scenario => {
        const actor = { ...user, id: scenario === 'other tutor' ? 'other' : room.tutor_id,
            current_role: scenario === 'student' || scenario === 'observer' ? scenario : 'tutor' } as User;
        (readRoomMessagePages as jest.Mock).mockResolvedValue(undefined);
        (supabase.from as jest.Mock).mockImplementation(() => {
            const query: any = { select: jest.fn(() => query), eq: jest.fn(() => query),
                single: jest.fn(async () => ({ data: room, error: null })),
                in: jest.fn(async () => ({ data: [actor], error: null })),
                order: jest.fn(async () => ({ data: [{ id: 'feedback', ai_suggestion: 'Saved', generation_provenance: { leaked: true } }], error: null })) };
            return query;
        });
        (supabase.rpc as jest.Mock).mockReset();
        if (scenario === 'RPC rejection') (supabase.rpc as jest.Mock).mockRejectedValue(new Error('offline'));
        else (supabase.rpc as jest.Mock).mockResolvedValue({ data: null, error: scenario === 'RPC error' ? { message: 'FORBIDDEN' } : null });
        const warning = jest.spyOn(console, 'warn').mockImplementation(() => {});
        const setInteractions = jest.fn();
        try {
            const { result } = renderHook(() => useRoomMembership(actor, setInteractions, jest.fn()));
            await act(async () => { await result.current.joinRoom(room.id); });
            expect(result.current.currentRoom?.id).toBe(room.id);
            const interactions = setInteractions.mock.calls[0][0];
            if (actor.current_role === 'tutor') {
                expect(interactions).toHaveLength(1);
                expect(interactions[0].ai_suggestion).toBe('Saved');
                expect(interactions[0].generation_provenance).toBeUndefined();
            } else expect(interactions).toEqual([]);
            expect(supabase.rpc).toHaveBeenCalledTimes(scenario.startsWith('RPC') || scenario === 'empty RPC' ? 1 : 0);
        } finally { warning.mockRestore(); }
    }
);

// useRoomRealtime.ts: expiry ticks preserve state identity and clean up all owned typing timers.
it('retains unchanged typing state, expires entries at five seconds and stops timers on unmount', () => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date('2026-11-08T12:00:00Z'));
    const handlers: Record<string, (payload: any) => void> = {};
    const channel: any = {
        on: jest.fn((type: string, filter: { event?: string }, callback: (payload: any) => void) => {
            handlers[filter.event || type] = callback;
            return channel;
        }),
        subscribe: jest.fn().mockReturnThis(), unsubscribe: jest.fn(), send: jest.fn(),
    };
    (supabase.channel as jest.Mock).mockReturnValue(channel);
    (startRoomMessageSync as jest.Mock).mockReturnValue({ realtime: jest.fn(), status: jest.fn(), stop: jest.fn() });
    const options = {
        currentRoom: room, user, participants: [user], activeRoomId: { current: room.id },
        joinRealtimeIds: { current: new Set<string>() }, setMessages: jest.fn(), setCurrentRoom: jest.fn(),
        addDisplayNameToMessage: jest.fn(message => message), handleFeedbackRealtime: jest.fn(async () => {}),
        refreshMessageFeedbackStats: jest.fn(async () => {}),
    };
    const { result, unmount } = renderHook(() => useRoomRealtime(options));
    try {
        const empty = result.current.typingUsers;
        act(() => { jest.advanceTimersByTime(1000); });
        expect(result.current.typingUsers).toBe(empty);
        act(() => { handlers.typing_start({ payload: { userId: 'first', displayName: 'First' } }); });
        const first = result.current.typingUsers;
        act(() => { jest.advanceTimersByTime(3000); });
        expect(result.current.typingUsers).toBe(first);
        act(() => { handlers.typing_start({ payload: { userId: 'second', displayName: 'Second' } }); });
        const both = result.current.typingUsers;
        act(() => { jest.advanceTimersByTime(1000); });
        expect(result.current.typingUsers).toBe(both);
        act(() => { jest.advanceTimersByTime(1000); });
        expect(result.current.typingUsers.map(entry => entry.userId)).toEqual(['second']);
        act(() => { jest.advanceTimersByTime(3000); });
        expect(result.current.typingUsers).toEqual([]);
        act(() => { result.current.startTyping(); });
        expect(jest.getTimerCount()).toBe(2);
        unmount();
        expect(jest.getTimerCount()).toBe(0);
        expect(channel.unsubscribe).toHaveBeenCalledTimes(1);
    } finally {
        unmount();
        jest.clearAllTimers();
        jest.useRealTimers();
    }
});

// useRoomRealtime.ts: exercise the installed SDK transport reconnect and fresh room binding without hosted services.
it('restores a room subscription after the SDK reconnects its socket but loses the channel retry', async () => {
    jest.useFakeTimers();
    const sockets: LocalTransport[] = [];
    const sent: any[] = [];
    class LocalTransport {
        readyState = 0;
        onopen?: () => void;
        onclose?: (event: any) => void;
        onmessage?: (event: any) => void;
        constructor() {
            sockets.push(this);
            setTimeout(() => { this.readyState = 1; this.onopen?.(); }, 1);
        }
        send(value: string) {
            const message = JSON.parse(value);
            sent.push(message);
            if (message.event === 'phx_join' || message.event === 'phx_leave') {
                setTimeout(() => this.onmessage?.({ data: JSON.stringify({
                    topic: message.topic, event: 'phx_reply', ref: message.ref,
                    payload: { status: 'ok', response: message.event === 'phx_join' ? {
                        postgres_changes: message.payload.config.postgres_changes.map((binding: any, id: number) => ({ ...binding, id: id + 1 })),
                    } : {} },
                }) }), 1);
            }
        }
        close() { this.readyState = 3; this.onclose?.({ code: 1006, reason: 'Network lost' }); }
    }
    const client = new RealtimeClient('wss://local.invalid/socket', {
        transport: LocalTransport as any, reconnectAfterMs: () => 1000, heartbeatIntervalMs: 100000,
    });
    (supabase.channel as jest.Mock).mockImplementation(topic => client.channel(topic));
    (supabase.removeChannel as jest.Mock).mockImplementation(channel => client.removeChannel(channel));
    (supabase.realtime.isConnected as jest.Mock).mockImplementation(() => client.isConnected());
    const syncs: any[] = [];
    (startRoomMessageSync as jest.Mock).mockImplementation(() => {
        const sync = { realtime: jest.fn(), status: jest.fn(), stop: jest.fn() };
        syncs.push(sync);
        return sync;
    });
    const options = {
        currentRoom: room, user, participants: [user], activeRoomId: { current: room.id },
        joinRealtimeIds: { current: new Set<string>() }, setMessages: jest.fn(), setCurrentRoom: jest.fn(),
        addDisplayNameToMessage: jest.fn(message => message), handleFeedbackRealtime: jest.fn(async () => {}),
        refreshMessageFeedbackStats: jest.fn(async () => {}),
    };
    const { unmount } = renderHook(() => useRoomRealtime(options));
    const advance = async (milliseconds: number) => {
        await act(async () => { jest.advanceTimersByTime(milliseconds); await Promise.resolve(); });
    };
    try {
        await advance(10);
        expect(syncs[0].status).toHaveBeenCalledWith('SUBSCRIBED');
        act(() => { sockets[0].close(); });
        await advance(1010);
        expect(client.isConnected()).toBe(true);
        expect(sent.filter(message => message.event === 'phx_join')).toHaveLength(1);
        await advance(1000);
        await advance(10);
        expect(supabase.removeChannel).toHaveBeenCalledTimes(1);
        expect(sent.filter(message => message.event === 'phx_join')).toHaveLength(2);
        expect(syncs[0].stop).toHaveBeenCalledTimes(1);
        expect(syncs[1].status).toHaveBeenCalledWith('SUBSCRIBED');
        await advance(100);
        expect(client.getChannels()).toHaveLength(1);
        expect(sent.filter(message => message.event === 'phx_leave')).toHaveLength(1);
        const channel = client.getChannels()[0];
        (channel as any)._trigger('postgres_changes', { ids: [1], data: { schema: 'public', table: 'messages', type: 'INSERT',
            columns: [], record: { id: 'new-message', room_id: room.id }, old_record: {} } });
        expect(syncs[1].realtime).toHaveBeenCalledWith(expect.objectContaining({ id: 'new-message' }));
    } finally {
        unmount();
        client.disconnect();
        jest.clearAllTimers();
        jest.useRealTimers();
    }
});

it('cancels an older history load when another room joins and when membership unmounts', async () => {
    const signals: AbortSignal[] = [];
    let finishOld!: () => void;
    (readRoomMessagePages as jest.Mock).mockImplementation((id, signal) => {
        signals.push(signal);
        return id === 'old' ? new Promise<void>(resolve => { finishOld = resolve; }) : Promise.resolve();
    });
    (supabase.from as jest.Mock).mockImplementation(table => {
        const query: any = { select: jest.fn(() => query), eq: jest.fn(() => query),
            single: jest.fn(async () => ({ data: { ...room, id: query.eq.mock.calls[0][1] }, error: null })),
            in: jest.fn(async () => ({ data: [user], error: null })) };
        return query;
    });
    const setInteractions = jest.fn();
    const { result, unmount } = renderHook(() => useRoomMembership(user, setInteractions, jest.fn()));
    let oldJoin!: Promise<void>;
    await act(async () => { oldJoin = result.current.joinRoom('old'); await Promise.resolve(); });
    await act(async () => { await result.current.joinRoom('new'); });
    expect(signals[0].aborted).toBe(true);
    expect(result.current.currentRoom?.id).toBe('new');
    await act(async () => { finishOld(); await oldJoin; });
    expect(result.current.currentRoom?.id).toBe('new');
    expect(setInteractions).toHaveBeenCalledTimes(1);
    unmount();
    expect(signals[1].aborted).toBe(true);
});

// useRoomRealtime.ts: recovery must have one owner and stop when its subscription or room is no longer active.
it('cancels successful retries and prevents a late channel removal from restarting a switched or unmounted room', async () => {
    jest.useFakeTimers();
    const channels: any[] = [];
    (supabase.channel as jest.Mock).mockImplementation(() => {
        const channel = { on: jest.fn().mockReturnThis(), subscribe: jest.fn().mockReturnThis(), unsubscribe: jest.fn() };
        channels.push(channel);
        return channel;
    });
    (supabase.realtime.isConnected as jest.Mock).mockReturnValue(false);
    let completeRemoval!: () => void;
    (supabase.removeChannel as jest.Mock).mockImplementation(() => new Promise<void>(resolve => { completeRemoval = resolve; }));
    (startRoomMessageSync as jest.Mock).mockImplementation(() => ({ realtime: jest.fn(), status: jest.fn(), stop: jest.fn() }));
    const options = {
        currentRoom: room, user, participants: [user], activeRoomId: { current: room.id },
        joinRealtimeIds: { current: new Set<string>() }, setMessages: jest.fn(), setCurrentRoom: jest.fn(),
        addDisplayNameToMessage: jest.fn(message => message), handleFeedbackRealtime: jest.fn(async () => {}),
        refreshMessageFeedbackStats: jest.fn(async () => {}),
    };
    const { rerender, unmount } = renderHook(props => useRoomRealtime(props), { initialProps: options });
    const status = channels[0].subscribe.mock.calls[0][0];
    try {
        act(() => { status('CHANNEL_ERROR'); status('CHANNEL_ERROR'); status('TIMED_OUT'); });
        expect(jest.getTimerCount()).toBe(2); // One recovery timeout plus the typing cleanup interval.
        act(() => { status('SUBSCRIBED'); jest.advanceTimersByTime(2000); });
        expect(supabase.removeChannel).not.toHaveBeenCalled();
        act(() => { status('TIMED_OUT'); jest.advanceTimersByTime(1000); });
        expect(supabase.removeChannel).not.toHaveBeenCalled();
        (supabase.realtime.isConnected as jest.Mock).mockReturnValue(true);
        await act(async () => { jest.advanceTimersByTime(1000); });
        expect(supabase.removeChannel).toHaveBeenCalledTimes(1);
        act(() => { status('CHANNEL_ERROR'); jest.advanceTimersByTime(2000); });
        expect(supabase.removeChannel).toHaveBeenCalledTimes(1);
        options.activeRoomId.current = 'next';
        rerender({ ...options, currentRoom: { ...room, id: 'next' } });
        await act(async () => { completeRemoval(); await Promise.resolve(); });
        expect(supabase.channel).toHaveBeenCalledTimes(2);
        act(() => { channels[1].subscribe.mock.calls[0][0]('CHANNEL_ERROR'); });
        unmount();
        await act(async () => { jest.advanceTimersByTime(10000); await Promise.resolve(); });
        expect(supabase.channel).toHaveBeenCalledTimes(2);
        expect(supabase.removeChannel).toHaveBeenCalledTimes(1);
        expect(jest.getTimerCount()).toBe(0);
    } finally {
        unmount();
        jest.clearAllTimers();
        jest.useRealTimers();
    }
});

it('rejects unauthorized membership commands before reading history', async () => {
    const query: any = { select: jest.fn(() => query), eq: jest.fn(() => query),
        single: jest.fn(async () => ({ data: { ...room, password: 'protected' }, error: null })) };
    (supabase.from as jest.Mock).mockReturnValue(query);
    (validateRoomPassword as jest.Mock).mockResolvedValue({ success: false, message: 'Incorrect password' });
    const { result } = renderHook(() => useRoomMembership(user, jest.fn(), jest.fn()));
    await expect(result.current.createRoom('blocked')).rejects.toThrow('Only tutors');
    await act(async () => { await expect(result.current.joinRoom(room.id)).rejects.toThrow('password protected'); });
    await act(async () => { await expect(result.current.joinRoom(room.id, 'wrong')).rejects.toThrow('Incorrect password'); });
    expect(readRoomMessagePages).not.toHaveBeenCalled();
    expect(result.current.currentRoom).toBeNull();
    expect(result.current.loading).toBe(false);
});

it('keeps one channel across presentation and feedback callback changes, and cleans up room switches', async () => {
    jest.useFakeTimers();
    const channel = { on: jest.fn().mockReturnThis(), subscribe: jest.fn().mockReturnThis(),
        unsubscribe: jest.fn(), send: jest.fn() };
    const sync = { realtime: jest.fn(), status: jest.fn(), stop: jest.fn() };
    (supabase.channel as jest.Mock).mockReturnValue(channel);
    (startRoomMessageSync as jest.Mock).mockReturnValue(sync);
    const options = {
        currentRoom: room, user, participants: [user], activeRoomId: { current: room.id as string | null },
        joinRealtimeIds: { current: new Set<string>() }, setMessages: jest.fn(), setCurrentRoom: jest.fn(),
        addDisplayNameToMessage: jest.fn(message => message), handleFeedbackRealtime: jest.fn(async () => {}),
        refreshMessageFeedbackStats: jest.fn(async () => {}),
    };
    const { result, rerender, unmount } = renderHook(props => useRoomRealtime(props), { initialProps: options });
    const refreshed = jest.fn(async () => {});
    rerender({ ...options, participants: [{ ...user, display_name: 'Updated' }], refreshMessageFeedbackStats: refreshed });
    expect(supabase.channel).toHaveBeenCalledTimes(1);
    const feedback = channel.on.mock.calls.find(([event, config]) => event === 'broadcast' && config.event === 'message_feedback_changed')![2];
    await act(async () => { feedback({ payload: { messageId: 'message' } }); });
    expect(refreshed).toHaveBeenCalledWith('message');
    act(() => { result.current.startTyping(); jest.advanceTimersByTime(3000); });
    expect(channel.send.mock.calls.map(([event]) => event.event)).toEqual(['typing_start', 'typing_stop']);
    const typing = channel.on.mock.calls.find(([event, config]) => event === 'broadcast' && config.event === 'typing_start')![2];
    act(() => { typing({ payload: { userId: 'peer', displayName: 'Peer' } }); });
    expect(result.current.typingUsers).toHaveLength(1);
    act(() => { jest.advanceTimersByTime(6000); });
    expect(result.current.typingUsers).toEqual([]);
    options.activeRoomId.current = 'next';
    rerender({ ...options, currentRoom: { ...room, id: 'next' } });
    expect(sync.stop).toHaveBeenCalledTimes(1);
    expect(channel.unsubscribe).toHaveBeenCalledTimes(1);
    act(() => { typing({ payload: { userId: 'stale', displayName: 'Stale' } }); });
    expect(result.current.typingUsers).toEqual([]);
    unmount();
    expect(sync.stop).toHaveBeenCalledTimes(2);
    expect(channel.unsubscribe).toHaveBeenCalledTimes(2);
    expect(jest.getTimerCount()).toBe(0);
    jest.useRealTimers();
});

it('recovers every five seconds after a database stream system error until a genuine reconnect', async () => {
    jest.useFakeTimers();
    const actualSync = jest.requireActual('../roomMessageSync') as typeof import('../roomMessageSync');
    (startRoomMessageSync as jest.Mock).mockImplementation(actualSync.startRoomMessageSync);
    const channel = { on: jest.fn().mockReturnThis(), subscribe: jest.fn().mockReturnThis(), unsubscribe: jest.fn() };
    (supabase.channel as jest.Mock).mockReturnValue(channel);
    const query = { select: jest.fn().mockReturnThis(), eq: jest.fn().mockReturnThis(),
        limit: jest.fn().mockReturnThis(), abortSignal: jest.fn().mockReturnThis(),
        order: jest.fn(async () => ({ data: [], error: null })) };
    (supabase.from as jest.Mock).mockReturnValue(query);
    const options = {
        currentRoom: room, user, participants: [user], activeRoomId: { current: room.id },
        joinRealtimeIds: { current: new Set<string>() }, setMessages: jest.fn(), setCurrentRoom: jest.fn(),
        addDisplayNameToMessage: jest.fn(message => message), handleFeedbackRealtime: jest.fn(async () => {}),
        refreshMessageFeedbackStats: jest.fn(async () => {}),
    };
    const { unmount } = renderHook(() => useRoomRealtime(options));
    const system = channel.on.mock.calls.find(([event]) => event === 'system')![2];
    const status = channel.subscribe.mock.calls[0][0];
    const flush = async () => { for (let index = 0; index < 20; index++) await Promise.resolve(); };
    const advance = async (milliseconds: number) => {
        await act(async () => { jest.advanceTimersByTime(milliseconds); await flush(); });
    };
    try {
        await act(async () => { await flush(); status('SUBSCRIBED'); await flush(); });
        const healthyReads = query.order.mock.calls.length;
        await advance(5000);
        expect(query.order).toHaveBeenCalledTimes(healthyReads);
        await act(async () => {
            system({ extension: 'broadcast', status: 'error' });
            system({ extension: 'postgres_changes', status: 'ok' });
            await flush();
        });
        expect(query.order).toHaveBeenCalledTimes(healthyReads);
        await act(async () => {
            system({ extension: 'postgres_changes', status: 'error' });
            await flush();
        });
        const degradedReads = query.order.mock.calls.length;
        expect(degradedReads).toBe(healthyReads + 1);
        await advance(4999);
        expect(query.order).toHaveBeenCalledTimes(degradedReads);
        await advance(1);
        expect(query.order).toHaveBeenCalledTimes(degradedReads + 1);
        await act(async () => { status('SUBSCRIBED'); await flush(); });
        await advance(5000);
        expect(query.order).toHaveBeenCalledTimes(degradedReads + 2);
        await act(async () => { status('CLOSED'); status('SUBSCRIBED'); await flush(); });
        const reconnectedReads = query.order.mock.calls.length;
        await advance(59999);
        expect(query.order).toHaveBeenCalledTimes(reconnectedReads);
        await advance(1);
        expect(query.order).toHaveBeenCalledTimes(reconnectedReads + 1);
        expect(supabase.channel).toHaveBeenCalledTimes(1);
        unmount();
        const stoppedReads = query.order.mock.calls.length;
        system({ extension: 'postgres_changes', status: 'error' });
        status('SUBSCRIBED');
        await advance(60000);
        expect(query.order).toHaveBeenCalledTimes(stoppedReads);
    } finally {
        unmount();
        jest.useRealTimers();
    }
});
