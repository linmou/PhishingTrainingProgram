#!/usr/bin/env node
// Purpose: test cleaned Account Security tasks (8 tasks <= 10) vs baseline kp-v3 (13 tasks)
// on (1) real user room 58112992 replay and (2) paired closed-loop Account Security simulation (P1-P5 x 2 reps)
// using the exact production 3-vote classifier and production TutorSuggestionService (with wrap-up gate).
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const r = require('../2026-12-07-kp-overlap-cooperation/replay.cjs');
const legacySim = require('../2026-12-07-kp-overlap-cooperation/simulate.cjs');
const { call: providerCall } = require('../../v1/runner.js');
const { loadProduction } = require('../../learning-progress-analyzer/evaluate.cjs');
const { limiter, seededSimulatorCall } = require('../2026-12-10-kp-v3-2x2/transport.cjs');

const DIR = __dirname;
const ROOT = r.ROOT;
const AI = 'tutor-system/src/services/aiService.ts';
const CONTEXT = 'tutor-system/src/services/simplifiedAIContext.ts';
const eco = require(path.join(ROOT, 'tutor-system/src/services/ecologicalTutorCall.ts'));
const { roomAssessmentTiming } = require(path.join(ROOT, 'tutor-system/src/contexts/assessmentCondition.ts'));
const prompts = require(path.join(ROOT, 'tutor-system/src/services/systemPrompts.ts'));
const { parseTutorDecision } = require(path.join(ROOT, 'tutor-system/src/services/tutorDecisionContract.ts'));
const { formatTutorResponseHistory } = require(path.join(ROOT, 'tutor-system/src/services/tutorResponseHistory.ts'));
const rendering = require(path.join(ROOT, 'tutor-system/src/services/assessmentRendering.ts'));

const KPS = JSON.parse(fs.readFileSync(path.join(DIR, 'kps.json'), 'utf8'));
const PERSONAS = JSON.parse(fs.readFileSync(path.join(DIR, '../2026-12-07-kp-overlap-cooperation/personas.json'), 'utf8'));
const PUBLIC_POSTS = JSON.parse(fs.readFileSync(path.join(DIR, '../2026-12-10-kp-v3-2x2/public-posts.json'), 'utf8'));
const MEANING_UNITS = JSON.parse(fs.readFileSync(path.join(DIR, '../2026-12-10-kp-v3-2x2/meaning-units-v3.json'), 'utf8'));
const OUTCOME_MAP_V32 = JSON.parse(fs.readFileSync(path.join(DIR, '../2026-12-10-kp-v3-2x2/meaning-units-v3.2.json'), 'utf8')).kp_outcomes_v32['Account Security'].v3;
const ROOM_58112992 = JSON.parse(fs.readFileSync(path.join(DIR, 'raw/room-58112992.json'), 'utf8'));

// Exact unit-to-KP mapping for cleaned-8t (subset of the same arm-invariant Account Security v3 units)
const OUTCOME_MAP_CLEANED = {
  '1': { all_of: [{ component: 'observation', any_of: ['A1o2', 'A1o3'] }, { component: 'understanding', any_of: ['A1u1', 'A1u2'] }] },
  '2': { all_of: [{ component: 'observation', any_of: ['A2o2'] }, { component: 'understanding', any_of: ['A2u1', 'A2u2'] }] },
  '3': { all_of: [{ component: 'observation', any_of: ['A3o'] }, { component: 'understanding', any_of: ['A3u'] }] },
  '4': { all_of: [{ component: 'understanding', any_of: ['A4u'] }] },
  '5': { all_of: [{ component: 'behavior', any_of: ['A5b_app', 'A5b_web', 'A5b_notifications', 'A5b_logins', 'A5b_adult', 'A5b_help'] }] },
};

const ACCOUNT_UNITS = MEANING_UNITS.scenarios['Account Security'].filter(u => (u.v3_kps || []).length > 0);
const UNIT_IDS = new Set(ACCOUNT_UNITS.map(u => u.id));

const clone = v => structuredClone(v);
const edge = loadProduction(r.edgeSnapshot());
const SETTINGS = r.mirroredSettings({ classifier_model: 'qwen3.8-flash', tutor_model: 'qwen3.8-flash' });
const SIM_SETTINGS = { model: 'deepseek-v4.1-flash', target_temperature: 0.9, target_max_tokens: 300, target_enable_thinking: false, transport_attempts: 2, timeout_ms: 90000 };
const JUDGE_SETTINGS = { model: 'deepseek-v4.1-flash', target_temperature: 0, target_max_tokens: 1800, target_enable_thinking: false, transport_attempts: 2, timeout_ms: 90000 };
const limit = limiter(24);

async function limitedCall(messages, kind, settings) {
  return limit.call(async () => {
    for (let attempt = 0; attempt < 4; attempt++) {
      const res = kind === 'simulator'
        ? await seededSimulatorCall(messages, kind, settings)
        : await providerCall(messages, kind, settings);
      if (!res.error) return res;
      if (attempt < 3) await new Promise(res => setTimeout(res, 1000 * (attempt + 1)));
      else return res;
    }
  });
}

function localDb(source, messages) {
  const timeOrder = (a, b) => (a.created_at || '').localeCompare(b.created_at || '') || a.id.localeCompare(b.id);
  return {
    from(table) {
      let rows = table === 'messages' ? messages : table === 'ai_suggestion_feedback' ? source.tutor_decisions : null;
      if (!rows) throw new Error('Unexpected offline table: ' + table);
      const query = {
        select() { return query; },
        eq(k, v) { rows = rows.filter(row => row[k] === v); return query; },
        in(k, vals) { rows = rows.filter(row => vals.includes(row[k])); return query; },
        order() { rows = [...rows].sort(timeOrder); return query; },
        or(expr) {
          const c = /^created_at\.gt\.(.+),and\(created_at\.eq\.(.+),id\.gt\.(.+)\)$/.exec(expr);
          if (!c) throw new Error('Unexpected offline cursor');
          rows = rows.filter(row => row.created_at > c[1] || (row.created_at === c[2] && row.id > c[3]));
          return query;
        },
        async range(start, end) { return { data: rows.slice(start, end + 1), error: null }; },
        then(resolve, reject) { return Promise.resolve({ data: rows, error: null }).then(resolve, reject); },
      };
      return query;
    },
  };
}

async function localTutorInput(source, history, focus) {
  const prod = r.declarations(CONTEXT, ['HISTORY_COLUMNS', 'buildAIContextFromExistingData'], {
    supabase: localDb(source, history),
    ...eco, ...rendering, parseTutorDecision, formatTutorResponseHistory, roomAssessmentTiming,
    transferAssessmentService: { readAssessmentHistory: async () => { throw new Error('ASSESSMENT_RESULT_UNAVAILABLE'); } },
  });
  const context = await prod.buildAIContextFromExistingData(source.room.id, [], focus.user_id, source.room, true);
  const previous = [...history].reverse().find(m => m.user_role === 'tutor' && !m.assessment_id && !m.persona_id);
  const prior = previous ? previous.response_mode === 'guard' || previous.guard_mode === true : 'unknown';
  return {
    scenario_context: eco.formatRoomScenarioContext(source.room.title, source.room.description),
    conversation_history: eco.conversationMessagesToHistoryText(context),
    context_messages: context,
    student_message: focus.content,
    prior_guard_mode: prior,
  };
}

function buildSystemPrompt(kps) {
  const prompt_config = {
    ...prompts.PRESET_CONFIGS.casual_peer,
    role: { role: 'low' },
    detection_areas: clone(kps),
    verification_steps: [],
  };
  return { prompt_config, system_prompt: prompts.generateSystemPrompt(prompt_config) };
}

async function runProductionTutor(roomConfig, input, items, evidence) {
  const calls = [];
  const prod = r.declarations(AI, [
    'parseTutorActionDecision', 'isTutorDecisionFormatError', 'appendTutorDecisionRepairInstruction',
    'MAX_TUTOR_DECISION_ATTEMPTS', 'TUTOR_GENERATION_SETTINGS', 'TUTOR_DECISION_RESPONSE_FORMAT',
    'TUTOR_DECISION_REPAIR_INSTRUCTION', 'TutorSuggestionService'
  ], {
    ...eco, parseTutorDecision, roomAssessmentTiming,
    invokeAiApi: async body => {
      const result = await limitedCall(body.messages, 'target', r.runnerSettings(SETTINGS.tutor, SETTINGS.transport));
      calls.push({ request: { model: SETTINGS.tutor.model, ...body }, result });
      if (result.error) throw new Error(result.error);
      return { content: result.text, finish_reason: result.payload?.choices?.[0]?.finish_reason };
    },
  });
  const progressBlock = '\n\nCURRENT LEARNING PROGRESS\n' + items.map(i => `- ${i.area_text}: ${i.status}`).join('\n');
  const result = await prod.TutorSuggestionService.generateSuggestion(
    input.context_messages,
    { system_prompt: roomConfig.system_prompt + progressBlock, prompt_config: roomConfig.prompt_config },
    {
      assessmentTiming: 'exit',
      focusStudentMessage: input.student_message,
      scenarioContext: input.scenario_context,
      priorMode: input.prior_guard_mode,
      // Exact production parity: latest_classifier_explanation is null client-side
      learningProgress: { items: clone(items), evidence: clone(evidence), latest_classifier_explanation: null },
    }
  );
  return { calls, result };
}

function kpOutcome(mapping, shown) {
  const complete = mapping.all_of.every(g => g.any_of.some(id => shown.has(id)));
  const partial = mapping.all_of.some(g => g.any_of.some(id => shown.has(id)));
  return complete ? 'covered' : partial ? 'partially_covered' : 'pending';
}

// Mid-session mismatch detectors
function detectMidSessionMismatch(tutorDecision, itemsBeforeTutor) {
  if (!tutorDecision) return { prematureClaimKps: [], redundantTargetKp: null, yesNoQuestion: false };
  const reason = String(tutorDecision.guard_reason || '').split('CONSOLIDATION GATE:')[0];
  const resp = String(tutorDecision.suggested_response || '');
  const openSet = new Set(itemsBeforeTutor.map((it, i) => it.status !== 'covered' ? i + 1 : null).filter(Boolean));
  const coveredSet = new Set(itemsBeforeTutor.map((it, i) => it.status === 'covered' ? i + 1 : null).filter(Boolean));

  // Detect sentences in reason claiming KP X is covered/completed/satisfied/demonstrated/met while classifier has KP X open
  const prematureClaimKps = [];
  const sentences = reason.split(/[.!?\n]+/);
  for (const s of sentences) {
    if (/\b(covered|complet(?:ed|es|ing)|satisf(?:ied|ies|ying)|met|done)\b/i.test(s) && !/\b(not|partially|still|open|missing|unmet|incomplete|except|despite|marks?\b[^.]{0,30}\bopen)\b/i.test(s)) {
      for (const m of s.matchAll(/\bKP\s*#?\s*([1-5])\b/gi)) {
        const kp = Number(m[1]);
        if (openSet.has(kp) && !prematureClaimKps.includes(kp)) prematureClaimKps.push(kp);
      }
    }
  }

  // Detect target KP when tutor is scaffolding/explaining a single KP
  let redundantTargetKp = null;
  if (tutorDecision.instruction !== 'consolidation') {
    const moveMatch = reason.match(/\b(?:move(?:d|s|ing)?\s+to|next[^.]{0,25}?is|scaffold[^.]{0,35}?|target(?:ing)?|focus(?:ing)?\s+on|reinforce|solidify)\s+(?:KP|Knowledge Point)\s*#?\s*([1-5])\b/i);
    if (moveMatch) {
      const targetKp = Number(moveMatch[1]);
      if (coveredSet.has(targetKp)) redundantTargetKp = targetKp;
    }
  }

  // Closed yes/no question check on visible tutor response
  const yesNoQuestion = /\b(?:does|do|is|are|can|would|should|did|was|were)\b[^?]{3,90}\?/i.test(resp) &&
    !/\b(?:why|what|how|which|where|who)\b[^?]{0,90}\?/i.test(resp);

  return { prematureClaimKps, redundantTargetKp, yesNoQuestion };
}

// Blind semantic unit labeler (different model family: deepseek-v4.1-flash, v3.3 generous rules)
async function blindLabelTranscript(post, transcript) {
  const unitList = ACCOUNT_UNITS.map(u => `- ${u.id} (${u.component}): ${u.text}`).join('\n');
  const lines = transcript.map(m => `${m.id} [${m.user_role.toUpperCase()}]: ${m.content}`).join('\n');
  const learnerIds = transcript.filter(m => m.user_role === 'student').map(m => m.id);
  const sys = `You are a blind independent evaluator labeling learner evidence in an online-safety tutoring chat under v3.3 generous credit rules.
For EVERY student message (${learnerIds.join(', ')}), list which meaning unit IDs the learner demonstrated or contradicted in THAT message.

RULES (v3.3 generous):
1. Credit content stated by the learner in their own words. Echo counts (even if tutor just said it). Tutor words alone NEVER count.
2. Bare agreement ("ok", "yeah", "right") and bare yes/no ("yes", "no", "nope", "not at all") demonstrate NOTHING.
3. Short answers take meaning from the tutor question they answer (e.g., answering "does it name which account?" with "only says your account" demonstrates A3o; answering "where would you check?" with "in account settings" demonstrates A5b_app/A5b_web).
4. Within a unit, vague/loose/keyword/tentative/question-form wording of its core idea COUNTS (when unsure about wording the learner actually wrote on that topic, credit it).
5. Owner anchors: "the link is weird" -> A4o2; "i wouldnt click, id check the app" -> A1b2 (and A5b_app).
6. Leniency stays inside each unit: recognizing a scam/risk does NOT credit a Behavior action unit unless the learner states a safe action; saying "nope just a scam" about a link credits A4u (unofficial/not real company), NOT A4o2 unless they mention the link/domain itself.
7. Only use exact unit IDs from the list below.

UNIT LIST:
${unitList}

Return ONLY valid JSON: {"labels":[{"message_id":"L001","demonstrates":["A1u1"],"contradicts":[]}, ...]} covering every student message in order.`;
  const res = await limitedCall([
    { role: 'system', content: sys },
    { role: 'user', content: `POST:\n${post}\n\nTRANSCRIPT:\n${lines}` },
  ], 'target', { ...JUDGE_SETTINGS, response_format: { type: 'json_object' } });
  if (res.error) throw new Error('Blind labeler failed: ' + res.error);
  const parsed = JSON.parse(res.text);
  const byId = new Map((parsed.labels || []).map(l => [l.message_id, l]));
  return learnerIds.map(id => {
    const l = byId.get(id) || { demonstrates: [], contradicts: [] };
    return {
      message_id: id,
      demonstrates: [...new Set((l.demonstrates || []).filter(u => UNIT_IDS.has(u)))],
      contradicts: [...new Set((l.contradicts || []).filter(u => UNIT_IDS.has(u)))],
    };
  });
}

async function runReplay58112992() {
  console.log('\n=== TEST 1: REAL ROOM 58112992 REPLAY (3-vote production classifier) ===');
  const room = ROOM_58112992.room;
  const messages = ROOM_58112992.messages;
  const studentId = messages.find(m => m.user_role === 'student').user_id;
  const source = { room, messages, tutor_decisions: [] };
  const results = {};

  for (const armId of ['baseline-v3', 'cleaned-8t']) {
    const arm = KPS.arms[armId];
    const items = r.canonicalItems(room.id, studentId, arm.kps);
    const evidence = {};
    const turns = [];
    for (let idx = 0; idx < messages.length; idx++) {
      const m = messages[idx];
      if (m.user_role !== 'student') continue;
      const history = messages.slice(0, idx + 1);
      const scope = r.classifierScope(source, history, m, clone(items));
      const before = items.map(it => it.status);
      const cls = await r.classify(edge, scope, SETTINGS.classifier, SETTINGS.transport, limitedCall);
      const appliedEvents = [];
      if (!cls.error && cls.applied) {
        for (const ev of cls.applied.events) {
          const item = items.find(i => i.id === ev.item_id);
          const tr = edge.applyLearningEvent(item, ev.kind);
          if (tr.disposition === 'apply') {
            Object.assign(item, tr.next);
            evidence[item.id] = { quote: ev.evidence_quote, note: ev.explanation };
            const kpNum = items.indexOf(item) + 1;
            appliedEvents.push({ kp: kpNum, kind: ev.kind, note: ev.explanation });
          }
        }
      }
      const after = items.map(it => it.status);
      turns.push({ msg_id: m.id.slice(0, 8), content: m.content, before, after, events: appliedEvents, error: cls.error });
    }
    results[armId] = {
      task_count: arm.task_count,
      final_statuses: items.map((it, i) => ({ kp: i + 1, status: it.status })),
      covered_count: items.filter(it => it.status === 'covered').length,
      turns,
    };
    console.log(`  ${armId} (${arm.task_count} tasks): final covered=${results[armId].covered_count}/5 | statuses=${items.map((it, i) => `KP${i + 1}:${it.status}`).join(', ')}`);
  }
  return results;
}

async function runSingleSimSession(armId, personaObj, rep, seed) {
  const arm = KPS.arms[armId];
  const visible = PUBLIC_POSTS.scenarios['Account Security'];
  const room = clone(ROOM_58112992.room);
  room.assessment_timing = 'exit';
  room.title = 'Account Security Alert Scam';
  room.description = `Visible poster: ${visible.poster}\n${visible.description}\n\nVisible image (reviewed transcription):\n${visible.image_description}`;
  const roomConfig = buildSystemPrompt(arm.kps);
  const studentId = 'simulated-learner', tutorId = 'simulated-tutor';
  const source = { room, ai_config: { prompt_config: roomConfig.prompt_config }, messages: [], tutor_decisions: [] };
  const items = r.canonicalItems(room.id, studentId, arm.kps);
  const evidence = {};
  const comments = Array.isArray(room.pre_populated_dialogue) ? room.pre_populated_dialogue : [];
  const post = [room.title, room.description, 'Comments:', ...comments.map(c => `${c.user_name || c.role}: ${c.message}`)].join('\n');

  const transcript = [];
  const steps = [];
  let termination = null;
  let totalGateBlocks = 0;
  let totalGateFallbacks = 0;

  const makeMsg = (role, content, turn, extra = {}) => ({
    id: `${role === 'student' ? 'L' : 'T'}${String(turn + 1).padStart(3, '0')}`,
    room_id: room.id,
    user_id: role === 'student' ? studentId : tutorId,
    user_role: role,
    content,
    created_at: new Date(Date.parse('2026-12-12T00:00:00Z') + (turn * 2 + (role === 'tutor' ? 1 : 0)) * 1000).toISOString(),
    ...extra,
  });

  try {
    for (let turn = 0; turn < 14; turn++) {
      // 1. Learner turn
      const simMsgs = legacySim.simulatorMessages(PERSONAS, personaObj, post, transcript);
      const simRes = await limitedCall(simMsgs, 'simulator', { ...SIM_SETTINGS, seed: seed + turn });
      if (simRes.error || !simRes.text?.trim()) throw new Error('Simulator failed: ' + (simRes.error || 'empty'));
      const learner = makeMsg('student', simRes.text.trim(), turn);
      transcript.push(learner);

      // 2. Classifier turn (exact production 3-vote + vote retry)
      const scope = r.classifierScope(source, transcript, learner, clone(items));
      const before = items.map(it => it.status);
      const cls = await r.classify(edge, scope, SETTINGS.classifier, SETTINGS.transport, limitedCall);
      if (cls.error) throw new Error('Classifier failed: ' + cls.error);
      const appliedEvents = [];
      for (const ev of cls.applied.events) {
        const item = items.find(i => i.id === ev.item_id);
        const tr = edge.applyLearningEvent(item, ev.kind);
        if (tr.disposition === 'apply') {
          Object.assign(item, tr.next);
          evidence[item.id] = { quote: ev.evidence_quote, note: ev.explanation };
          appliedEvents.push({ kp: items.indexOf(item) + 1, kind: ev.kind });
        }
      }
      const after = items.map(it => it.status);

      // 3. Tutor turn (exact production TutorSuggestionService + wrap-up gate)
      const tInput = await localTutorInput(source, transcript, learner);
      const { result: tRes } = await runProductionTutor(roomConfig, tInput, items, evidence);
      if (!tRes.success || !tRes.decision) throw new Error('Tutor failed: ' + (tRes.error || 'no decision'));

      const gateEvents = tRes.gate?.gate_events || [];
      const gateBlocks = gateEvents.filter(e => e.type === 'gate_blocked').length;
      const gateFallbacks = gateEvents.filter(e => e.type === 'tutor_gate_fallback').length;
      totalGateBlocks += gateBlocks;
      totalGateFallbacks += gateFallbacks;

      const mismatch = detectMidSessionMismatch(tRes.decision, items);
      const tutorMsg = makeMsg('tutor', tRes.suggestion, turn, { response_mode: tRes.decision.guard_mode ? 'guard' : 'tutoring' });
      transcript.push(tutorMsg);
      source.tutor_decisions.push({
        id: `fb-${tutorMsg.id}`, room_id: room.id, parent_message_id: learner.id,
        tutor_id: tutorId, tutor_message_id: tutorMsg.id, tutor_action: 'accepted',
        ai_suggestion: tRes.suggestion, raw_guard_mode: tRes.decision.guard_mode,
        raw_instruction: tRes.decision.instruction, guard_reason: tRes.decision.guard_reason,
        created_at: tutorMsg.created_at,
      });

      steps.push({
        turn: turn + 1, learner_id: learner.id, learner_text: learner.content,
        cls_before: before, cls_after: after, cls_events: appliedEvents,
        tutor_instruction: tRes.decision.instruction,
        tutor_reason: tRes.decision.guard_reason,
        tutor_response: tRes.suggestion,
        gate_blocks: gateBlocks, gate_fallbacks: gateFallbacks,
        gate_continuation: Boolean(tRes.gate?.gate_continuation),
        mismatch,
      });

      if (tRes.decision.instruction === 'consolidation' && !tRes.gate?.gate_continuation) {
        termination = { reason: 'consolidation', turns: turn + 1 };
        break;
      }
    }
    termination ||= { reason: 'truncation', turns: steps.length };
  } catch (err) {
    termination = { reason: 'error', error: err.message, turns: steps.length };
  }

  // 4. Independent blind gold labeling on the finished transcript
  let labels = null;
  let goldScore = null;
  if (steps.length > 0) {
    try {
      labels = await blindLabelTranscript(post, transcript);
      const map = armId === 'baseline-v3' ? OUTCOME_MAP_V32 : OUTCOME_MAP_CLEANED;
      const shown = new Set();
      let correct = 0, total = 0, fc = 0, mc = 0;
      const perKp = Object.fromEntries([1, 2, 3, 4, 5].map(k => [k, { correct: 0, total: 0, fc: 0, mc: 0 }]));
      for (let i = 0; i < steps.length; i++) {
        const l = labels[i] || { demonstrates: [], contradicts: [] };
        for (const u of l.contradicts) shown.delete(u);
        for (const u of l.demonstrates) shown.add(u);
        for (let kp = 1; kp <= 5; kp++) {
          const expected = kpOutcome(map[String(kp)], shown);
          const predicted = steps[i].cls_after[kp - 1];
          total++; perKp[kp].total++;
          if (expected === predicted) { correct++; perKp[kp].correct++; }
          if (predicted === 'covered' && expected !== 'covered') { fc++; perKp[kp].fc++; }
          if (expected === 'covered' && predicted !== 'covered') { mc++; perKp[kp].mc++; }
        }
      }
      const finalGoldCovered = [1, 2, 3, 4, 5].filter(kp => kpOutcome(map[String(kp)], shown) === 'covered').length;
      goldScore = {
        correct, total, accuracy: total ? correct / total : null,
        false_covered: fc, missed_covered: mc,
        final_gold_covered: finalGoldCovered,
        gold_complete_wrapup: termination.reason === 'consolidation' && finalGoldCovered === 5,
        per_kp: perKp,
      };
    } catch (e) {
      goldScore = { error: e.message };
    }
  }

  const summary = {
    arm: armId, persona: personaObj.id, rep, seed, termination,
    turns: steps.length,
    final_cls_covered: items.filter(i => i.status === 'covered').length,
    total_gate_blocks: totalGateBlocks,
    total_gate_fallbacks: totalGateFallbacks,
    premature_claim_turns: steps.filter(s => s.mismatch.prematureClaimKps.length > 0).length,
    redundant_target_turns: steps.filter(s => s.mismatch.redundantTargetKp !== null).length,
    yes_no_question_turns: steps.filter(s => s.mismatch.yesNoQuestion).length,
    partial_kp_turns: steps.reduce((acc, s) => acc + s.cls_after.filter(st => st === 'partially_covered').length, 0),
    gold: goldScore,
  };
  console.log(`  [${armId}] ${personaObj.id} rep${rep}: term=${termination.reason} turns=${steps.length} cls=${summary.final_cls_covered}/5 gate_blk=${totalGateBlocks} prem_claim=${summary.premature_claim_turns} red_tgt=${summary.redundant_target_turns} partial_kp_t=${summary.partial_kp_turns} gold_acc=${goldScore?.accuracy != null ? (goldScore.accuracy * 100).toFixed(1) + '%' : 'err'} fc=${goldScore?.false_covered} mc=${goldScore?.missed_covered} gold_fin=${goldScore?.final_gold_covered}/5`);
  return { summary, steps, labels, transcript };
}

function aggregateArm(sessions) {
  const n = sessions.length;
  const s = sessions.map(x => x.summary);
  const sum = fn => s.reduce((a, b) => a + fn(b), 0);
  const totalSlots = sum(x => x.gold?.total || 0);
  const totalCorrect = sum(x => x.gold?.correct || 0);
  const totalFc = sum(x => x.gold?.false_covered || 0);
  const totalMc = sum(x => x.gold?.missed_covered || 0);
  const consolidated = s.filter(x => x.termination.reason === 'consolidation');
  const perKp = {};
  for (let kp = 1; kp <= 5; kp++) {
    const t = sum(x => x.gold?.per_kp?.[kp]?.total || 0);
    const c = sum(x => x.gold?.per_kp?.[kp]?.correct || 0);
    const f = sum(x => x.gold?.per_kp?.[kp]?.fc || 0);
    const m = sum(x => x.gold?.per_kp?.[kp]?.mc || 0);
    perKp[`KP${kp}`] = { total: t, accuracy: t ? +(c / t).toFixed(4) : null, false_covered: f, missed_covered: m };
  }
  return {
    sessions: n,
    consolidated: consolidated.length,
    truncated: s.filter(x => x.termination.reason === 'truncation').length,
    errors: s.filter(x => x.termination.reason === 'error').length,
    mean_turns: +(sum(x => x.turns) / n).toFixed(2),
    mean_cls_covered: +(sum(x => x.final_cls_covered) / n).toFixed(2),
    total_gate_blocks: sum(x => x.total_gate_blocks),
    sessions_with_gate_block: s.filter(x => x.total_gate_blocks > 0).length,
    total_gate_fallbacks: sum(x => x.total_gate_fallbacks),
    total_premature_claim_turns: sum(x => x.premature_claim_turns),
    total_redundant_target_turns: sum(x => x.redundant_target_turns),
    total_yes_no_question_turns: sum(x => x.yes_no_question_turns),
    total_partial_kp_turns: sum(x => x.partial_kp_turns),
    mean_partial_kp_turns_per_session: +(sum(x => x.partial_kp_turns) / n).toFixed(2),
    blind_gold: {
      total_kp_turns: totalSlots,
      accuracy: totalSlots ? +(totalCorrect / totalSlots).toFixed(4) : null,
      false_covered: totalFc,
      false_covered_rate: totalSlots ? +(totalFc / totalSlots).toFixed(4) : null,
      missed_covered: totalMc,
      missed_covered_rate: totalSlots ? +(totalMc / totalSlots).toFixed(4) : null,
      gold_complete_wrapups: consolidated.filter(x => x.gold?.gold_complete_wrapup).length,
      mean_gold_covered: +(sum(x => x.gold?.final_gold_covered || 0) / n).toFixed(2),
      per_kp: perKp,
    },
  };
}

async function main() {
  const started = new Date().toISOString();
  const compactOut = path.join(DIR, 'results.json');
  let replay58112992 = null;
  if (fs.existsSync(compactOut)) {
    const prev = JSON.parse(fs.readFileSync(compactOut, 'utf8'));
    if (prev.replay58112992?.['baseline-v3']?.covered_count > 0 && prev.replay58112992?.['cleaned-8t']?.covered_count > 0) {
      replay58112992 = prev.replay58112992;
      console.log('\n=== TEST 1: REUSING COMPLETED ROOM 58112992 REPLAY ===');
    }
  }
  if (!replay58112992) replay58112992 = await runReplay58112992();

  console.log('\n=== TEST 2: PAIRED CLOSED-LOOP ACCOUNT SECURITY SIMULATION (5 personas x 2 reps = 10/arm) ===');
  const seeds = [2026122000, 2026122100];
  const jobs = [];
  for (const armId of ['baseline-v3', 'cleaned-8t']) {
    for (const p of PERSONAS.personas) {
      for (let rep = 1; rep <= seeds.length; rep++) {
        jobs.push({ armId, personaObj: p, rep, seed: seeds[rep - 1] });
      }
    }
  }
  const allSessions = await Promise.all(jobs.map(j => runSingleSimSession(j.armId, j.personaObj, j.rep, j.seed)));
  const byArm = {
    'baseline-v3': aggregateArm(allSessions.filter(x => x.summary.arm === 'baseline-v3')),
    'cleaned-8t': aggregateArm(allSessions.filter(x => x.summary.arm === 'cleaned-8t')),
  };

  const rawOut = path.join(DIR, 'raw/results-full.json');
  fs.mkdirSync(path.dirname(rawOut), { recursive: true });
  fs.writeFileSync(rawOut, JSON.stringify({ started, completed: new Date().toISOString(), replay58112992, byArm, sessions: allSessions }, null, 2));

  fs.writeFileSync(compactOut, JSON.stringify({
    started,
    completed: new Date().toISOString(),
    models: { tutor: 'qwen3.8-flash', classifier: 'qwen3.8-flash', simulator: 'deepseek-v4.1-flash', blind_labeler: 'deepseek-v4.1-flash' },
    replay58112992,
    byArm,
    session_summaries: allSessions.map(x => x.summary),
  }, null, 2) + '\n');

  console.log('\n=== SUMMARY ===');
  console.log(JSON.stringify(byArm, null, 2));
}

main().catch(err => { console.error(err); process.exitCode = 1; });
