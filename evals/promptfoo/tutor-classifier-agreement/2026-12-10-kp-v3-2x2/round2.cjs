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
  for (const [key, choices] of Object.entries({ wrapup_gate: ['on', 'off'], quorum: ['strict', 'repair'], classifier_mode: ['qwen', 'hybrid'] })) {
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
  if (switches(arm.arm).classifier_mode === 'qwen') return r.classify(edge, scope, arm.settings.classifier, arm.settings.transport, call);
  const thresholds = arm.hybrid_thresholds;
  if (!thresholds || !(thresholds.T_low >= 0 && thresholds.T_low < thresholds.T_high && thresholds.T_high <= 1)) throw new Error('Hybrid thresholds unavailable');
  const request = jev.buildRequest({ ...context, message: scope.message, items: scope.items }, thresholds.jev_model_version);
  const result = await call(request, 'jev', { model: thresholds.jev_model_version, endpoint: thresholds.endpoint, timeout_ms: 90000 });
  let probs;
  try { probs = jev.probabilities(result, scope.items.length); }
  catch (error) { return { error: error.message, calls: [], audits: [], applied: null, jev: { request, result }, routes: [] }; }
  const routes = scope.items.map((item, i) => ({ item_id: item.id, kp: i + 1, probability: probs[i],
    route: probs[i] >= thresholds.T_high ? 'jev_high' : probs[i] <= thresholds.T_low ? 'jev_low' : 'qwen' }));
  const deferred = scope.items.filter((_, i) => routes[i].route === 'qwen');
  const qwen = deferred.length ? await r.classify(edge, { ...scope, items: deferred }, arm.settings.classifier, arm.settings.transport, call)
    : { calls: [], audits: [], applied: { events: [], rejected_events: [], explanation: 'No KP deferred to qwen.' }, error: null };
  if (!qwen.error) for (const [i, item] of scope.items.entries()) if (routes[i].route === 'jev_high') {
    // Cumulative probability is a state judgment. No synthetic quote claims to anchor a new learner event.
    qwen.applied.events.push({ item_id: item.id, kind: item.status === 'needs_review' ? 'spontaneous_transfer' : 'demonstrated_understanding',
      evidence_message_id: scope.message.id, evidence_quote: null, source: 'jev_cumulative_state',
      explanation: 'Jev cumulative KP complete probability ' + probs[i] + ' >= ' + thresholds.T_high });
  }
  return { ...qwen, jev: { request, result }, routes };
}
async function tutorWithGate(room, input, items, arm, call, evidence, gate, classifierExplanation = null) {
  const enabled = switches(arm.arm).wrapup_gate === 'on', events = [], candidates = [];
  const open = items.map((item, i) => ({ item, number: i + 1 })).filter(({ item }) => item.status !== 'covered');
  const progress = taskProgress(items, evidence);
  let instruction = '';
  for (let attempt = 0; ; attempt++) {
    const inject = async (messages, kind, settings) => call(enabled ? messages.map((m, i) => i === 0 ? { ...m,
      content: m.content + '\n\n' + gate.progress_instruction + '\n' + JSON.stringify({ per_kp: progress, latest_classifier_explanation: classifierExplanation }) + (instruction ? '\n\n' + instruction : '') } : m) : messages, kind, settings);
    const generated = await r.tutor(room, input, items, arm, inject, evidence);
    candidates.push(generated);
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
  const edge = loadProduction(arm.edge_snapshot), items = r.canonicalItems(source.room.id, studentId, room.prompt_config.detection_areas), evidence = {};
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
          const item = items.find(i => i.id === event.item_id), transition = edge.applyLearningEvent(item, event.kind);
          if (transition.disposition === 'apply') Object.assign(item, transition.next);
          evidence[item.id] = { quote: event.evidence_quote, note: event.explanation };
        }
        if (step.classification.applied.quorum_repaired) session.events.push({ ...step.classification.applied.quorum_repaired, message_id: learner.id });
      }
      step.after = clone(items); step.evidence = clone(evidence); session.final_items = clone(items); checkpoint(session);
      if (step.classification.error) throw new Error(step.classification.error);
      phase = 'tutor';
      const input = await r.tutorInput(source, session.transcript, learner);
      const generatedTutor = await tutorWithGate(room, input, items, arm, recordedCall, evidence, frozen.gate, step.classification.applied.explanation);
      session.tutors.push({ parent_message_id: learner.id, input, ...generatedTutor });
      session.events.push(...generatedTutor.gate_events.map(event => ({ ...event, message_id: learner.id }))); checkpoint(session);
      if (generatedTutor.error || !generatedTutor.parsed) throw new Error(generatedTutor.error || 'Invalid tutor output');
      const output = generatedTutor.parsed, visible = JSON.parse(generatedTutor.calls.at(-1).result.text).response;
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
module.exports = { switches, quorumSnapshot, taskProgress, classify, tutorWithGate, simulateSession };
