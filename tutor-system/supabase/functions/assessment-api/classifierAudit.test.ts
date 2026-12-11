#!/usr/bin/env -S deno test --allow-env --allow-net
// Test responsibility: assessment-api/index.ts persists exact classifier attempts for both subjects and fails closed on audit errors.
import { createAssessmentApiHandler } from './index.ts';

function equal(actual: unknown, expected: unknown): void {
  if (JSON.stringify(actual) !== JSON.stringify(expected)) {
    throw new Error(`Expected ${JSON.stringify(expected)}, received ${JSON.stringify(actual)}`);
  }
}

for (const requestId of ['not-a-uuid', '', '00000000-0000-4000-8000-00000000000g',
  '00000000-0000-4000-8000-000000000001 trailing', null, 42]) {
  Deno.test(`invalid request identity ${JSON.stringify(requestId)} is rejected before provider or persistence`, async () => {
    let calls = 0;
    const unexpected = () => { calls += 1; throw new Error('Request must be rejected before dependencies'); };
    const handler = createAssessmentApiHandler({
      featureEnabled: unexpected, resolveAnswer: unexpected, verifier: { verify: unexpected },
      env: unexpected, fetch: unexpected, rpc: unexpected,
    });
    for (const operation of ['analyze_message', 'prepare_turn', 'analyze_message', 'prepare_turn']) {
      const response = await handler(new Request('https://local.invalid/assessment-api', {
        method: 'POST', headers: { 'content-type': 'application/json', 'x-practice-contract': 'cyberbullying-v2' },
        body: JSON.stringify({ operation, room_id: 'room-1', message_id: 'message-1', request_id: requestId }),
      }));
      equal(response.status, 400);
      equal((await response.json()).error.code, 'INVALID_REQUEST');
    }
    equal(calls, 0);
  });
}

for (const practiceType of ['phishing', 'cyberbullying']) {
  for (const failure of ['none', 'http', 'http-text', 'malformed', 'primitive', 'body-read', 'network', 'truncated', 'audit']) {
    Deno.test(`${practiceType} classifier audit preserves request/response and handles ${failure}`, async () => {
      const message = { id: 'message-1', room_id: 'room-1', user_id: 'learner-1', user_role: 'student', content: 'Use a trusted channel.' };
      const rawResponse = failure === 'http-text' ? '<html>Service unavailable</html>'
        : failure === 'malformed' ? '{"choices":'
        : failure === 'primitive' ? 42
        : failure === 'http' ? { error: { message: 'Unavailable' } } : {
        id: 'provider-response-1', choices: [{ finish_reason: failure === 'truncated' ? 'length' : 'stop',
          message: { content: JSON.stringify({ events: [], explanation: 'No applicable event.' }) } }],
        usage: { total_tokens: 42 },
      };
      const sent: string[] = [];
      const audits: Record<string, unknown>[] = [];
      let applied = 0;
      let complete = false;
      const handler = createAssessmentApiHandler({
        featureEnabled: () => Promise.resolve(true),
        resolveAnswer: () => { throw new Error('Classifier must not grade answers'); },
        verifier: { verify: () => Promise.resolve({ principal_id: 'principal-1', application_user_id: 'learner-1',
          allowed_room_ids: ['room-1'], can_review_assessment: false }) },
        env: name => ({ OAI_API_KEY: 'test-provider-secret', OAI_BASE_URL: 'https://provider.invalid/v1',
          OAI_MODEL: 'configured-test-model' } as Record<string, string>)[name],
        fetch: (_url, init) => {
          sent.push(String(init?.body));
          if (failure === 'network') return Promise.reject(new Error('offline'));
          if (failure === 'body-read') return Promise.resolve(new Response(new ReadableStream({
            start(controller) { controller.error(new Error('stream interrupted')); },
          })));
          return Promise.resolve(new Response(typeof rawResponse === 'string' ? rawResponse : JSON.stringify(rawResponse), {
            status: failure === 'http' || failure === 'http-text' ? 503 : 200,
          }));
        },
        // RPC fixtures implement the production asynchronous interface without I/O.
        // deno-lint-ignore require-await
        rpc: async (name, args) => {
          if (name === 'get_transfer_message_analysis_context_v1') return { data: complete ? { analysis_complete: true } : {
            practice_type: practiceType, room_id: 'room-1', student_id: 'learner-1', checklist_id: 'checklist-1',
            message, dialogue_history: [message], items: [{ id: 'item-1', area_text: 'Use a trusted channel',
              status: 'pending', understanding_level: 'none' }],
          }, error: null };
          if (name === 'record_transfer_provider_attempt_v1') {
            audits.push(args);
            return failure === 'audit' ? { data: null, error: { message: 'audit unavailable' } } : { data: 'audit-id', error: null };
          }
          if (name === 'apply_transfer_message_analysis_v1') {
            applied += 1;
            complete = true;
            return { data: { applied: [] }, error: null };
          }
          throw new Error(`Unexpected RPC ${name}`);
        },
      });
      const invoke = () => handler(new Request('https://local.invalid/assessment-api', {
        method: 'POST', headers: { 'content-type': 'application/json', 'x-practice-contract': 'cyberbullying-v2' },
        body: JSON.stringify({ operation: 'analyze_message', room_id: 'room-1', message_id: message.id,
          request_id: '00000000-0000-4000-8000-000000000001' }),
      }));
      const response = await invoke();
      const body = await response.json();
      equal(response.ok, failure === 'none');
      const repairs = failure === 'malformed' || failure === 'primitive';
      equal(sent.length, repairs ? 9 : 3);
      equal(audits.length, repairs ? 9 : 3);
      equal(new Set(audits.map(audit => audit.p_request_id)).size, 3);
      equal(applied, failure === 'none' ? 1 : 0);
      equal(JSON.stringify(audits).includes('test-provider-secret'), false);
      equal(JSON.stringify(body).includes('provider_request'), false);
      equal(JSON.stringify(body).includes('raw_response'), false);
      const expectedError = ['network', 'body-read', 'http', 'http-text'].includes(failure) ? 'AI_PROVIDER_ERROR'
        : repairs ? 'AI_OUTPUT_INVALID' : failure === 'truncated' ? 'AI_OUTPUT_TRUNCATED' : null;
      for (const audit of audits) {
        const payload = audit.p_request_payload as Record<string, unknown>;
        const serialized = JSON.stringify(payload.provider_request);
        equal(sent.includes(serialized), true);
        const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(serialized));
        equal(audit.p_request_hash, Array.from(new Uint8Array(hash), byte => byte.toString(16).padStart(2, '0')).join(''));
        equal(audit.p_raw_response, failure === 'network' || failure === 'body-read' ? null : rawResponse);
        equal(audit.p_error_code, expectedError);
        equal(audit.p_validation_outcome, expectedError ? 'invalid' : 'valid');
        equal(audit.p_provider_model, 'configured-test-model');
        equal(audit.p_max_tokens, 2400);
        equal([1, ...(repairs ? [2, 3] : [])].includes(Number(audit.p_attempt_ordinal)), true);
        equal(audit.p_focus_student_message_id, message.id);
        equal(payload.operation, 'analyze_message');
        equal(payload.analysis_request_id, '00000000-0000-4000-8000-000000000001');
      }
      if (repairs) {
        for (const requestId of new Set(audits.map(audit => audit.p_request_id))) {
          equal(audits.filter(audit => audit.p_request_id === requestId).map(audit => audit.p_attempt_ordinal), [1, 2, 3]);
        }
      }
      if (failure === 'audit') equal(body.error.code, 'PERSISTENCE_FAILED');
      if (failure === 'none') {
        equal((await invoke()).status, 200);
        equal(sent.length, 3);
        equal(audits.length, 3);
        equal(applied, 1);
      }
    });
  }
}
