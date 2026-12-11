#!/usr/bin/env node
// Purpose: apply experimental gate, degraded quorum and Jev routing through the existing production replay adapters.
'use strict';
const r = require('../2026-12-07-kp-overlap-cooperation/replay.cjs');
const legacy = require('../2026-12-07-kp-overlap-cooperation/simulate.cjs');
const { loadProduction } = require('../../learning-progress-analyzer/evaluate.cjs');
const jev = require('./jev.cjs');
const clone = value => structuredClone(value);
const DEFAULTS = { wrapup_gate: 'off', quorum: 'strict', classifier_mode: 'qwen' };
function switches(arm) {
  const result = Object.fromEntries(Object.entries(DEFAULTS).map(([key, value]) => [key, arm[key] ?? value]));
  // Preserve legacy switch fingerprints when new switches were not configured.
  // gate_note: where the CONSOLIDATION GATE note goes; unset keeps the frozen behavior (appended to the system prompt).
  for (const key of ['vote_retry', 'tutor_gate_fallback', 'jev_rules', 'gate_note']) if (arm[key] !== undefined) result[key] = arm[key];
  for (const [key, choices] of Object.entries({ wrapup_gate: ['on', 'off', 'unanimous'], quorum: ['strict', 'repair'], classifier_mode: ['qwen', 'hybrid', 'jev'],
    vote_retry: ['on', 'off'], tutor_gate_fallback: ['on', 'off'], jev_rules: ['v3.1', 'v3.2'], gate_note: ['system_suffix', 'final_system_message'] })) {
    if (!(key in result)) continue;
    if (!choices.includes(result[key])) throw new Error('Invalid arm switch: ' + key);
  }
  return result;
}
function replaceOnce(source, before, after) {
  if (source.split(before).length !== 2) throw new Error('Quorum adapter source drift');
  return source.replace(before, after);
}
function quorumSnapshot(snapshot) {
  const result = clone(snapshot), file = result.files.find(f => f.name === 'supabase/functions/assessment-api/index.ts');
  // The original validator, format repair, transition checks and fixed two-of-three selector remain in this frozen adapter.
  file.content = replaceOnce(file.content, '  const provider = providerConfig(deps);\n  const allowedKinds',
    "  if (items.some((item: any) => !isValidTransferProgress(item))) throw new Error('INVALID_SCOPE');\n  const provider = providerConfig(deps);\n  const allowedKinds");
  file.content = replaceOnce(file.content, "      await rpc(deps, 'record_transfer_provider_attempt_v1', {\n        p_request_id: auditRequestId",
    "      try { await rpc(deps, 'record_transfer_provider_attempt_v1', {\n        p_request_id: auditRequestId");
  file.content = replaceOnce(file.content, "        p_validation_outcome: errorCode ? 'invalid' : 'valid', p_error_code: errorCode,\n      });",
    "        p_validation_outcome: errorCode ? 'invalid' : 'valid', p_error_code: errorCode,\n      }); } catch { throw new Error('ROUND2_AUDIT_FAILURE'); }");
  file.content = replaceOnce(file.content, '  if (failed) throw failed.reason;', `  let quorumRepair: any = null;
  if (failed) {
    const valid = outcomes.filter((outcome): outcome is PromiseFulfilledResult<any> => outcome.status === 'fulfilled');
    const invalid = outcomes.filter((outcome): outcome is PromiseRejectedResult => outcome.status === 'rejected');
    const recoverable = invalid.length === 1 && ['AI_OUTPUT_INVALID', 'AI_OUTPUT_TRUNCATED'].includes(invalid[0].reason?.message);
    const kind = (member: any, item: any) => member.events.find((event: any) => event.item_id === item.id)?.kind ?? null;
    if (!recoverable || valid.length !== 2 || !items.every((item: any) => kind(valid[0].value, item) === kind(valid[1].value, item))) throw failed.reason;
    quorumRepair = { type: 'quorum_repaired', invalid_members: [{ error: invalid[0].reason.message }], valid_members: 2, threshold: 2 };
  }`);
  file.content = replaceOnce(file.content, '  }>).value);', "  }>).value || { events: [], rejected_events: [], explanation: '' });");
  file.content = replaceOnce(file.content, '  const analysis = {\n    events: selectMajorityLearningEvents(analyses),',
    '  const analysis = {\n    ...(quorumRepair ? { quorum_repaired: quorumRepair } : {}),\n    events: selectMajorityLearningEvents(analyses),');
  return result;
}
function voteRetrySnapshot(snapshot) {
  const result = clone(snapshot), file = result.files.find(f => f.name === 'supabase/functions/assessment-api/index.ts');
  file.content = replaceOnce(file.content, '  const outcomes = await Promise.allSettled(Array.from({ length: 3 }, async () => {',
    '  const voteRetries: any[] = [];\n  const outcomes = await Promise.allSettled(Array.from({ length: 3 }, async (_, member) => {');
  file.content = replaceOnce(file.content, '    const attemptLimit = 2;', '    const attemptLimit = 3;');
  file.content = replaceOnce(file.content, '}, ordinal > 1 ? { previous_response: previousAttemptResponse } : undefined),',
    '}, ordinal === 2 ? { previous_response: previousAttemptResponse } : undefined),');
  file.content = replaceOnce(file.content, "      if (errorCode === 'AI_OUTPUT_INVALID' && ordinal < attemptLimit) {\n        previousAttemptResponse = rawResponse;",
    "      if (errorCode === 'AI_OUTPUT_INVALID' && ordinal < attemptLimit) {\n        if (ordinal === 2) voteRetries.push({ type: 'vote_retry', member: member + 1, after_ordinal: ordinal, error: errorCode });\n        previousAttemptResponse = ordinal === 2 ? null : rawResponse;");
  file.content = replaceOnce(file.content, "p_request_payload: { operation: 'analyze_message', analysis_request_id: requestId, provider_request: requestPayload },",
    "p_request_payload: { operation: 'analyze_message', analysis_request_id: requestId, provider_request: requestPayload, member: member + 1, vote_retry: ordinal === 3 },");
  file.content = replaceOnce(file.content, '  const analysis = {\n', '  const analysis = {\n    vote_retries: voteRetries,\n');
  return result;
}
function jevState(probability, thresholds) {
  if (!(Number.isFinite(probability) && probability >= 0 && probability <= 1) ||
    !(Number.isFinite(thresholds?.T_part) && Number.isFinite(thresholds?.T_cov) && thresholds.T_part >= 0 && thresholds.T_part <= thresholds.T_cov && thresholds.T_cov <= 1)) throw new Error('Invalid Jev thresholds/probability');
  return probability >= thresholds.T_cov ? 'covered' : probability >= thresholds.T_part ? 'partially_covered' : 'pending';
}
function probabilityEvent(item, probability, thresholds, messageId) {
  return { item_id: item.id, kind: 'jev_state', target_status: jevState(probability, thresholds), probability,
    evidence_message_id: messageId, evidence_quote: null, source: 'jev_cumulative_state',
    explanation: 'Jev cumulative KP probability ' + probability + '; task identity is not inferred from a KP probability.' };
}
function reduceEvent(edge, item, event) {
  if (event.kind !== 'jev_state') return edge.applyLearningEvent(item, event.kind);
  // Recompute a cumulative state from the same production reducer's canonical pending pair.
  // This also permits downward revisions; they are probability updates, not invented contradictions.
  const pending = { status: 'pending', understanding_level: 'none' };
  const kind = { pending: 'no_change', partially_covered: 'initial_signal', covered: 'demonstrated_understanding' }[event.target_status];
  if (!kind) throw new Error('Invalid Jev target state');
  const transition = edge.applyLearningEvent(pending, kind);
  if (transition.disposition === 'reject') throw new Error(transition.error_code);
  return { disposition: 'apply', next: transition.next };
}
function taskProgress(items, evidence) {
  return items.map((item, index) => {
    const note = evidence[item.id]?.note || '';
    const clauses = [...note.matchAll(/(?:^|[;\n.])\s*(Observation|Understanding|Behavior):\s*([^;\n]+)/gi)]
      .map(match => ({ task: match[1].toLowerCase(), explanation: match[2].trim() }));
    return { kp: index + 1, heading: item.area_text.split('\n')[0], status: item.status,
      granularity: clauses.length ? 'kp_state_with_task_explanation_clauses' : 'kp_state_only',
      task_clauses: clauses, latest_explanation: note || null };
  });
}
async function classify(edge, scope, arm, call, context) {
  const mode = switches(arm.arm).classifier_mode;
  if (mode === 'qwen') return r.classify(edge, scope, arm.settings.classifier, arm.settings.transport, call);
  const thresholds = arm.hybrid_thresholds;
  const v32 = arm.arm.jev_rules === 'v3.2';
  if (v32 || mode === 'jev') jevState(0, thresholds);
  else if (!thresholds || !(thresholds.T_low >= 0 && thresholds.T_low < thresholds.T_high && thresholds.T_high <= 1)) throw new Error('Hybrid thresholds unavailable');
  const request = jev.buildRequest({ ...context, message: scope.message, items: scope.items, jev_rules: arm.arm.jev_rules || 'v3.1' }, thresholds.jev_model_version);
  const result = await call(request, 'jev', { model: thresholds.jev_model_version, endpoint: thresholds.endpoint, timeout_ms: 90000 });
  let probs;
  try { probs = jev.probabilities(result, scope.items.length); }
  catch (error) { return { error: error.message, calls: [], audits: [], applied: null, jev: { request, result }, routes: [] }; }
  if (mode === 'jev') return { error: null, calls: [], audits: [], jev: { request, result },
    routes: scope.items.map((item, i) => ({ item_id: item.id, kp: i + 1, probability: probs[i], route: 'jev', state: jevState(probs[i], thresholds) })),
    applied: { events: scope.items.map((item, i) => probabilityEvent(item, probs[i], thresholds, scope.message.id)), rejected_events: [], explanation: 'Jev cumulative state for every KP.' } };
  const high = v32 ? thresholds.T_cov : thresholds.T_high, low = v32 ? thresholds.T_part : thresholds.T_low;
  const routes = scope.items.map((item, i) => ({ item_id: item.id, kp: i + 1, probability: probs[i],
    route: probs[i] >= high ? 'jev_high' : (v32 ? probs[i] < low : probs[i] <= low) ? 'jev_low' : 'qwen' }));
  const deferred = scope.items.filter((_, i) => routes[i].route === 'qwen');
  const qwen = deferred.length ? await r.classify(edge, { ...scope, items: deferred }, arm.settings.classifier, arm.settings.transport, call)
    : { calls: [], audits: [], applied: { events: [], rejected_events: [], explanation: 'No KP deferred to qwen.' }, error: null };
  if (!qwen.error) for (const [i, item] of scope.items.entries()) {
    if (v32 && routes[i].route !== 'qwen') {
      qwen.applied.events.push(probabilityEvent(item, probs[i], thresholds, scope.message.id));
    } else if (routes[i].route === 'jev_high') {
    // Cumulative probability is a state judgment. No synthetic quote claims to anchor a new learner event.
    qwen.applied.events.push({ item_id: item.id, kind: item.status === 'needs_review' ? 'spontaneous_transfer' : 'demonstrated_understanding',
      evidence_message_id: scope.message.id, evidence_quote: null, source: 'jev_cumulative_state',
      explanation: 'Jev cumulative KP complete probability ' + probs[i] + ' >= ' + thresholds.T_high });
    }
  }
  return { ...qwen, jev: { request, result }, routes };
}
function continuationFor(open, progress) {
  const first = open[0], notes = progress[first.number - 1].task_clauses;
  // Inventories use "Observation task:" etc; a KP probability alone cannot identify the missing task.
  const contained = [...first.item.area_text.matchAll(/(?:^|\n)\s*(Observation task|Understanding task|What to understand|Behavior task):\s*([^\n]+)/gi)]
    .map(m => ({ task: m[1].replace(/ task$/i, '').replace(/What to understand/i, 'Understanding'), text: m[2].trim() }));
  if (!contained.length) throw new Error('Fallback requires configured task text');
  const missing = contained.find(t => notes.some(n => n.task === t.task.toLowerCase() && /^missing\b/i.test(n.explanation)));
  const target = missing || (contained.length === 1 ? contained[0] : null);
  const instruction = target ? 'Continue KP' + first.number + '. Its still-missing ' + target.task + ' task is: ' + target.text
    : 'Continue KP' + first.number + '. Identify and teach its still-missing task among: ' + contained.map(t => t.task + ': ' + t.text).join('; ');
  const response = target ? 'Let’s continue KP' + first.number + '. ' + target.task + ': ' + target.text + ' What would you say?'
    : 'Let’s continue KP' + first.number + '. ' + contained.map(t => t.task + ': ' + t.text).join(' ') + ' Which part can you explain?';
  return { kp: first.number, task: target?.task || null, task_resolution: target ? 'configured_single_task_or_explicit_missing_clause' : 'unknown_from_kp_state', instruction, response };
}
// "unanimous" gate: an item only counts as closed for wrap-up once all three classifier votes credited it at some turn (H8: lenient while teaching, strict at wrap-up).
function unanimousItems(classification) {
  const votes = (classification?.calls || []).map(c => c.parsed?.events).filter(Array.isArray);
  if (votes.length !== 3) return [];
  const ids = new Set(votes.flatMap(v => v.filter(e => e.kind === 'demonstrated_understanding').map(e => e.item_id)));
  return [...ids].filter(id => votes.every(v => v.some(e => e.item_id === id && e.kind === 'demonstrated_understanding')));
}
async function tutorWithGate(room, input, items, arm, call, evidence, gate, classifierExplanation = null, previouslyBlocked = false, confirmed = null) {
  const mode = switches(arm.arm).wrapup_gate, enabled = mode !== 'off', events = [], candidates = [];
  const noteLast = switches(arm.arm).gate_note === 'final_system_message';
  const open = items.map((item, i) => ({ item, number: i + 1 }))
    .filter(({ item }) => item.status !== 'covered' || (mode === 'unanimous' && !(confirmed && confirmed.has(item.id))));
  const progress = taskProgress(items, evidence);
  let instruction = '';
  for (let attempt = 0; ; attempt++) {
    const inject = async (messages, kind, settings) => {
      if (!enabled) return call(messages, kind, settings);
      const withProgress = messages.map((m, i) => i === 0 ? { ...m,
        content: m.content + '\n\n' + gate.progress_instruction + '\n' + JSON.stringify({ per_kp: progress, latest_classifier_explanation: classifierExplanation }) + (instruction && !noteLast ? '\n\n' + instruction : '') } : m);
      return call(instruction && noteLast ? [...withProgress, { role: 'system', content: instruction }] : withProgress, kind, settings);
    };
    const generated = await r.tutor(room, input, items, arm, inject, evidence);
    candidates.push(generated);
    let raw = null;
    try { raw = JSON.parse(generated.calls.at(-1)?.result.text); } catch {}
    if (enabled && open.length && (events.length || previouslyBlocked) && arm.arm.tutor_gate_fallback === 'on' &&
      raw?.decision?.guard_mode === false && (raw.decision.instruction === null || typeof raw.decision.instruction === 'string' && !raw.decision.instruction.trim()) &&
      typeof raw.reason === 'string' && raw.reason.trim() && typeof raw.response === 'string' && raw.response.trim()) {
      const fallback = continuationFor(open, progress);
      events.push({ type: 'tutor_gate_fallback', ...fallback, candidate: attempt, original_instruction: raw.decision.instruction });
      return { ...generated, error: null, parsed: { reason: fallback.instruction, decision: { guard_mode: false, instruction: 'scaffolding' }, response: fallback.response },
        visible_response: fallback.response, candidates, gate_events: events, classifier_progress: progress, gate_continuation: true };
    }
    const blocked = enabled && open.length > 0 && generated.parsed?.decision.instruction === 'consolidation';
    if (!blocked || generated.error) return { ...generated, candidates, gate_events: events, classifier_progress: enabled ? progress : null };
    instruction = gate.regeneration_instruction.replace('{open_kps}', open.map(({ item, number }) => 'KP' + number + ' (' + item.area_text.split('\n')[0] + ')').join('; '));
    events.push({ type: 'gate_blocked', candidate: attempt, open_kps: open.map(({ number }) => number), instruction,
      disposition: attempt < gate.max_regenerations_per_turn ? 'regenerate' : 'continuation' });
    if (attempt >= gate.max_regenerations_per_turn) return { ...generated, candidates, gate_events: events, classifier_progress: progress, gate_continuation: true };
  }
}
async function simulateSession(frozen, job, invoke, log = () => {}, checkpoint = () => {}) {
  const { arm, scenario, room, persona, rep } = job;
  const source = clone(scenario.source), studentId = 'simulated-learner', tutorId = 'simulated-tutor';
  const edge = loadProduction(arm.edge_snapshot), items = r.canonicalItems(source.room.id, studentId, room.prompt_config.detection_areas), evidence = {}, confirmed = new Set();
  const comments = Array.isArray(source.room.pre_populated_dialogue) ? source.room.pre_populated_dialogue : source.room.pre_populated_dialogue?.posts || [];
  const post = [source.room.title, source.room.description || '', 'Comments:', ...comments.map(c => `${c.user_name || c.author || c.role || 'Participant'}: ${c.message ?? c.content ?? c.text ?? ''}`)].join('\n');
  const seed = frozen.repetition_seeds[rep - 1];
  const session = { frozen_sha256: frozen.fingerprint, arm: arm.id, scenario: scenario.title, persona, repetition: rep,
    repetition_seed: seed, ...switches(arm.arm), source_room_id: source.room.id, post, started_at: new Date().toISOString(), completed: false,
    transcript: [], learners: [], tutors: [], simulator: [], provider_calls: [], events: [], termination: null, final_items: clone(items) };
  let phase = 'simulator';
  const recordedCall = async (messages, kind, settings) => {
    const entry = { phase, kind, messages: clone(messages), settings: clone(settings), started_at: new Date().toISOString() };
    session.provider_calls.push(entry); checkpoint(session);
    try { entry.result = await invoke(messages, kind, settings); } catch (error) { entry.result = { error: error.message }; }
    entry.completed_at = new Date().toISOString(); checkpoint(session); return entry.result;
  };
  const message = (role, content, turn, extra = {}) => ({ id: `${role === 'student' ? 'L' : 'T'}${String(turn + 1).padStart(3, '0')}`,
    room_id: source.room.id, user_id: role === 'student' ? studentId : tutorId, user_role: role, content,
    created_at: new Date(Date.parse('2000-01-01T00:00:00Z') + (turn * 2 + (role === 'tutor' ? 1 : 0)) * 1000).toISOString(),
    persona_id: null, persona_name: null, character: null, ...extra });
  try {
    for (let turn = 0; turn < frozen.settings.max_learner_turns; turn++) {
      phase = 'simulator';
      const messages = legacy.simulatorMessages(frozen.personas, frozen.personas.personas.find(p => p.id === persona), post, session.transcript);
      const settings = { ...r.runnerSettings(frozen.settings.simulator, frozen.settings.transport), seed: seed + turn };
      const generated = await recordedCall(messages, 'simulator', settings);
      session.simulator.push({ turn, request: { model: settings.model, messages, seed: settings.seed, temperature: settings.target_temperature,
        max_tokens: settings.target_max_tokens, enable_thinking: settings.target_enable_thinking }, result: generated });
      if (generated.error) throw new Error(generated.error);
      if (typeof generated.text !== 'string' || !generated.text.trim() || generated.payload?.choices?.[0]?.finish_reason === 'length') throw new Error('Empty or truncated simulator response');
      const learner = message('student', generated.text, turn); session.transcript.push(learner);
      const step = { message_id: learner.id, before: clone(items), after: null, classification: null }; session.learners.push(step); checkpoint(session);
      phase = 'classifier';
      step.classification = await classify(edge, r.classifierScope(source, session.transcript, learner, items), arm, recordedCall,
        { scenario: scenario.title, post, history: session.transcript });
      if (!step.classification.error) {
        for (const event of step.classification.applied.events) {
          const item = items.find(i => i.id === event.item_id), transition = reduceEvent(edge, item, event);
          if (transition.disposition === 'apply') Object.assign(item, transition.next);
          evidence[item.id] = { quote: event.evidence_quote, note: event.explanation };
        }
        for (const id of unanimousItems(step.classification)) if (!confirmed.has(id)) { confirmed.add(id); session.events.push({ type: 'unanimous_confirmed', item_id: id, message_id: learner.id }); }
        if (step.classification.applied.quorum_repaired) session.events.push({ ...step.classification.applied.quorum_repaired, message_id: learner.id });
        session.events.push(...(step.classification.applied.vote_retries || []).map(event => ({ ...event, message_id: learner.id })));
      }
      step.after = clone(items); step.evidence = clone(evidence); session.final_items = clone(items); checkpoint(session);
      if (step.classification.error) throw new Error(step.classification.error);
      phase = 'tutor';
      const input = await r.tutorInput(source, session.transcript, learner);
      const generatedTutor = await tutorWithGate(room, input, items, arm, recordedCall, evidence, frozen.gate, step.classification.applied.explanation,
        session.events.some(event => event.type === 'gate_blocked'), confirmed);
      session.tutors.push({ parent_message_id: learner.id, input, ...generatedTutor });
      session.events.push(...generatedTutor.gate_events.map(event => ({ ...event, message_id: learner.id }))); checkpoint(session);
      if (generatedTutor.error || !generatedTutor.parsed) throw new Error(generatedTutor.error || 'Invalid tutor output');
      const output = generatedTutor.parsed, visible = generatedTutor.visible_response ?? JSON.parse(generatedTutor.calls.at(-1).result.text).response;
      const tutor = message('tutor', visible, turn, { response_mode: output.decision.guard_mode ? 'guard' : 'tutoring' }); session.transcript.push(tutor);
      source.tutor_decisions.push({ id: `feedback-${tutor.id}`, room_id: source.room.id, parent_message_id: learner.id,
        tutor_id: tutorId, tutor_message_id: tutor.id, tutor_action: 'accepted', ai_suggestion: visible,
        raw_guard_mode: output.decision.guard_mode, raw_instruction: output.decision.instruction, guard_reason: output.reason, created_at: tutor.created_at });
      log(`${arm.id}/${scenario.slug}/${persona}-rep${rep}: learner ${turn + 1}, ${output.decision.instruction}`); checkpoint(session);
      if (output.decision.instruction === 'consolidation' && !generatedTutor.gate_continuation) {
        session.termination = { reason: 'consolidation', learner_turns: turn + 1, tutor_message_id: tutor.id, decision: clone(output.decision) }; break;
      }
    }
    session.termination ||= { reason: 'truncation', learner_turns: session.learners.length, max_learner_turns: frozen.settings.max_learner_turns };
  } catch (error) { session.termination = { reason: 'error', phase, error: error.message, learner_turns: session.learners.length }; }
  session.ngram_overlap = legacy.ngramOverlap(session.transcript, legacy.unitsFor(frozen, scenario));
  session.completed = true; session.completed_at = new Date().toISOString(); checkpoint(session); return session;
}
module.exports = { switches, quorumSnapshot, voteRetrySnapshot, jevState, probabilityEvent, reduceEvent, taskProgress, classify, continuationFor, tutorWithGate, simulateSession, unanimousItems };
