#!/usr/bin/env node
// Purpose: end-to-end live evaluation of v3.4 within-KP shallow-to-deep entailment (Observation < Understanding < Behavior)
// against baseline v3.3 across:
//   Suite 1: 17 targeted classifier boundary cases (4 partitions)
//   Suite 2: Real-user production room replays (Movie Meetup 92abbdb9 + Account Security 58112992)
//   Suite 3: Paired closed-loop Account Security simulation (3 arms x 5 personas x 2 reps = 30 sessions)
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const r = require('../2026-12-07-kp-overlap-cooperation/replay.cjs');
const legacySim = require('../2026-12-07-kp-overlap-cooperation/simulate.cjs');
const { call: providerCall } = require('../../v1/runner.js');
const { loadProduction } = require('../../learning-progress-analyzer/evaluate.cjs');
const { limiter, seededSimulatorCall } = require('../2026-12-10-kp-v3-2x2/transport.cjs');
const { withinKpOutcome, strictAllTasksOutcome, cumulativeEvidence, detectTurnMismatch, scoreTargetedCase } = require('./scoring.cjs');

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

const BUNDLE_V34 = JSON.parse(fs.readFileSync(path.join(DIR, 'prompts/v34-within-kp-hierarchy.json'), 'utf8'));
const TARGETED_CASES = JSON.parse(fs.readFileSync(path.join(DIR, 'cases-targeted.json'), 'utf8'));
const KPS_ACCT = JSON.parse(fs.readFileSync(path.join(DIR, '../2026-12-12-account-security-task-clean/kps.json'), 'utf8'));
const KP_V3_INV = JSON.parse(fs.readFileSync(path.join(DIR, '../2026-12-10-kp-v3-2x2/kp-v3-2026-12-10.json'), 'utf8'));
const MOVIE_KPS_V3 = KP_V3_INV.scenarios.find(s => s.simulation_name === 'Movie Meetup').points.map(p => p.text);
const PERSONAS = JSON.parse(fs.readFileSync(path.join(DIR, '../2026-12-07-kp-overlap-cooperation/personas.json'), 'utf8'));
const PUBLIC_POSTS = JSON.parse(fs.readFileSync(path.join(DIR, '../2026-12-10-kp-v3-2x2/public-posts.json'), 'utf8'));
const MEANING_UNITS = JSON.parse(fs.readFileSync(path.join(DIR, '../2026-12-10-kp-v3-2x2/meaning-units-v3.json'), 'utf8'));
const OUTCOME_MAP_V3 = JSON.parse(fs.readFileSync(path.join(DIR, '../2026-12-10-kp-v3-2x2/meaning-units-v3.2.json'), 'utf8')).kp_outcomes_v32['Account Security'].v3;
const OUTCOME_MAP_CLEAN8T = {
  '1': { all_of: [{ component: 'observation', any_of: ['A1o2', 'A1o3'] }, { component: 'understanding', any_of: ['A1u1', 'A1u2'] }] },
  '2': { all_of: [{ component: 'observation', any_of: ['A2o2'] }, { component: 'understanding', any_of: ['A2u1', 'A2u2'] }] },
  '3': { all_of: [{ component: 'observation', any_of: ['A3o'] }, { component: 'understanding', any_of: ['A3u'] }] },
  '4': { all_of: [{ component: 'understanding', any_of: ['A4u'] }] },
  '5': { all_of: [{ component: 'behavior', any_of: ['A5b_app', 'A5b_web', 'A5b_notifications', 'A5b_logins', 'A5b_adult', 'A5b_help'] }] },
};
const ROOM_ACCT = JSON.parse(fs.readFileSync(path.join(DIR, 'raw/room-58112992.json'), 'utf8'));
const ROOM_MOVIE = JSON.parse(fs.readFileSync(path.join(DIR, 'raw/room-92abbdb9.json'), 'utf8'));

const ACCOUNT_UNITS = MEANING_UNITS.scenarios['Account Security'].filter(u => (u.v3_kps || []).length > 0);
const UNIT_IDS = new Set(ACCOUNT_UNITS.map(u => u.id));
const clone = v => structuredClone(v);

// Build two exact Edge handlers: baseline (production v3.3) and candidate (v3.4)
const baseSnap = r.edgeSnapshot();
const edgeV33 = loadProduction(baseSnap);
const candSnap = clone(baseSnap);
candSnap.files.find(f => f.name === 'src/services/learningAnalysisPrompt.ts').content = BUNDLE_V34.classifier_source;
const edgeV34 = loadProduction(candSnap);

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

function applyTutorEdits(text, edits) {
  let out = text;
  for (const [before, after] of edits) {
    if (out.split(before).length !== 2) throw new Error('Tutor edit mismatch: ' + before.slice(0, 60));
    out = out.replace(before, after);
  }
  return out;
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

async function runTutor(roomConfig, input, items, evidence, tutorEdits = []) {
  const prod = r.declarations(AI, [
    'parseTutorActionDecision', 'isTutorDecisionFormatError', 'appendTutorDecisionRepairInstruction',
    'MAX_TUTOR_DECISION_ATTEMPTS', 'TUTOR_GENERATION_SETTINGS', 'TUTOR_DECISION_RESPONSE_FORMAT',
    'TUTOR_DECISION_REPAIR_INSTRUCTION', 'TutorSuggestionService',
  ], {
    ...eco, parseTutorDecision, roomAssessmentTiming,
    invokeAiApi: async body => {
      if (tutorEdits.length) {
        body = { ...body, messages: body.messages.map((m, i) => (i === 0 ? { ...m, content: applyTutorEdits(m.content, tutorEdits) } : m)) };
      }
      const result = await limitedCall(body.messages, 'target', r.runnerSettings(SETTINGS.tutor, SETTINGS.transport));
      if (result.error) throw new Error(result.error);
      return { content: result.text, finish_reason: result.payload?.choices?.[0]?.finish_reason };
    },
  });
  const progressBlock = '\n\nCURRENT LEARNING PROGRESS\n' + items.map(i => `- ${i.area_text}: ${i.status}`).join('\n');
  return prod.TutorSuggestionService.generateSuggestion(
    input.context_messages,
    { system_prompt: roomConfig.system_prompt + progressBlock, prompt_config: roomConfig.prompt_config },
    {
      assessmentTiming: 'exit',
      focusStudentMessage: input.student_message,
      scenarioContext: input.scenario_context,
      priorMode: input.prior_guard_mode,
      learningProgress: { items: clone(items), evidence: clone(evidence), latest_classifier_explanation: null },
    }
  );
}

// SUITE 1: 17 targeted classifier boundary cases
async function runTargetedSuite() {
  console.log('\n=== SUITE 1: 17 TARGETED CLASSIFIER CASES (3-vote Edge handler: baseline-v33 vs hierarchy-v34) ===');
  const results = {};
  for (const [label, edge] of [['baseline-v33', edgeV33], ['hierarchy-v34', edgeV34]]) {
    const scored = await Promise.all(TARGETED_CASES.map(async tc => {
      const studentId = 'stu-1';
      const focusMsg = { id: 'msg-cur', room_id: 'room-1', user_id: studentId, user_role: 'student', content: tc.learner_message };
      const history = [
        ...tc.history.map((h, i) => ({
          id: `hist-${i}`, source: 'message', user_id: h.user_id, user_role: h.user_role,
          speaker_name: null, character: null, persona_id: null, content: h.content,
        })),
        { id: focusMsg.id, source: 'message', user_id: studentId, user_role: 'student', speaker_name: null, character: null, persona_id: null, content: focusMsg.content },
      ];
      const scope = {
        room_id: 'room-1', practice_type: 'phishing', scenario: null,
        student_id: studentId, checklist_id: 'chk-1', message: focusMsg,
        items: tc.items.map(it => ({ ...it, item_type: 'detection_area', priority: 'important' })),
        dialogue_history: history, analysis_complete: false, analysis_deferred: false,
      };
      const cls = await r.classify(edge, scope, SETTINGS.classifier, SETTINGS.transport, limitedCall);
      return scoreTargetedCase(tc, cls.applied?.events || [], cls.error);
    }));
    const byPartition = {};
    for (const row of scored) {
      byPartition[row.partition] ||= { pass: 0, total: 0, fails: [] };
      byPartition[row.partition].total++;
      if (row.pass) byPartition[row.partition].pass++;
      else byPartition[row.partition].fails.push(`${row.id} (exp=${row.expected}, got=${row.actual}${row.wrong_other_events?.length ? ', spillover=' + JSON.stringify(row.wrong_other_events) : ''})`);
    }
    const passed = scored.filter(x => x.pass).length;
    results[label] = { passed, total: scored.length, rate: +(passed / scored.length).toFixed(4), by_partition: byPartition, cases: scored };
    console.log(`  ${label}: ${passed}/${scored.length} (${(100 * passed / scored.length).toFixed(1)}%)`);
    for (const [p, v] of Object.entries(byPartition)) {
      console.log(`    - ${p}: ${v.pass}/${v.total}${v.fails.length ? ' | FAILS: ' + v.fails.join('; ') : ''}`);
    }
  }
  return results;
}

// SUITE 2: Real-user production room replays (Movie Meetup 92abbdb9 + Account Security 58112992)
async function replayRoomWithArm(roomData, kps, edge) {
  const room = roomData.room;
  const messages = roomData.messages;
  const studentId = messages.find(m => m.user_role === 'student').user_id;
  const source = { room, messages, tutor_decisions: [] };
  const items = r.canonicalItems(room.id, studentId, kps);
  const turns = [];
  for (let idx = 0; idx < messages.length; idx++) {
    const m = messages[idx];
    if (m.user_role !== 'student') continue;
    const scope = r.classifierScope(source, messages.slice(0, idx + 1), m, clone(items));
    const before = items.map(it => it.status);
    const cls = await r.classify(edge, scope, SETTINGS.classifier, SETTINGS.transport, limitedCall);
    const evs = [];
    if (!cls.error && cls.applied) {
      for (const ev of cls.applied.events) {
        const item = items.find(i => i.id === ev.item_id);
        const tr = edge.applyLearningEvent(item, ev.kind);
        if (tr.disposition === 'apply') {
          Object.assign(item, tr.next);
          evs.push({ kp: items.indexOf(item) + 1, kind: ev.kind, note: ev.explanation });
        }
      }
    }
    turns.push({ msg_id: m.id.slice(0, 8), content: m.content, before, after: items.map(it => it.status), events: evs, error: cls.error });
  }
  return {
    covered: items.filter(i => i.status === 'covered').length,
    total: items.length,
    final_statuses: items.map((i, idx) => `KP${idx + 1}:${i.status}`),
    turns,
  };
}

async function runRealRoomReplays() {
  console.log('\n=== SUITE 2: REAL PRODUCTION ROOM REPLAYS (Beth Movie Meetup 92abbdb9 & Account Security 58112992) ===');
  const [movieBase, movieV34, acctBase, acctV34Kpv3, acctV34Clean] = await Promise.all([
    replayRoomWithArm(ROOM_MOVIE, MOVIE_KPS_V3, edgeV33),
    replayRoomWithArm(ROOM_MOVIE, MOVIE_KPS_V3, edgeV34),
    replayRoomWithArm(ROOM_ACCT, KPS_ACCT.arms['baseline-v3'].kps, edgeV33),
    replayRoomWithArm(ROOM_ACCT, KPS_ACCT.arms['baseline-v3'].kps, edgeV34),
    replayRoomWithArm(ROOM_ACCT, KPS_ACCT.arms['cleaned-8t'].kps, edgeV34),
  ]);
  console.log(`  Movie 92abbdb9 (kp-v3)  | baseline-v33: ${movieBase.covered}/${movieBase.total} (${movieBase.final_statuses.join(', ')})`);
  console.log(`  Movie 92abbdb9 (kp-v3)  | hierarchy-v34: ${movieV34.covered}/${movieV34.total} (${movieV34.final_statuses.join(', ')})`);
  console.log(`  Acct  58112992 (kp-v3)  | baseline-v33: ${acctBase.covered}/${acctBase.total} (${acctBase.final_statuses.join(', ')})`);
  console.log(`  Acct  58112992 (kp-v3)  | hierarchy-v34: ${acctV34Kpv3.covered}/${acctV34Kpv3.total} (${acctV34Kpv3.final_statuses.join(', ')})`);
  console.log(`  Acct  58112992 (clean8) | hierarchy-v34: ${acctV34Clean.covered}/${acctV34Clean.total} (${acctV34Clean.final_statuses.join(', ')})`);
  return {
    movie_92abbdb9: { 'baseline-v33': movieBase, 'hierarchy-v34': movieV34 },
    acct_58112992: { 'baseline-v33': acctBase, 'hierarchy-v34-kpv3': acctV34Kpv3, 'hierarchy-v34-clean8t': acctV34Clean },
  };
}

// Blind atomic meaning-unit labeler (deepseek-v4.1-flash)
async function blindLabelTranscript(post, transcript) {
  const unitList = ACCOUNT_UNITS.map(u => `- ${u.id} (${u.component}): ${u.text}`).join('\n');
  const lines = transcript.map(m => `${m.id} [${m.user_role.toUpperCase()}]: ${m.content}`).join('\n');
  const learnerIds = transcript.filter(m => m.user_role === 'student').map(m => m.id);
  const sys = `You are a blind independent evaluator labeling ATOMIC learner meaning units in an online-safety tutoring chat under v3.3 generous rules.
For EVERY student message (${learnerIds.join(', ')}), list which atomic unit IDs the learner directly demonstrated or contradicted in THAT message.

RULES:
1. Label only what the learner directly expressed in their own words (echo counts; tutor words alone NEVER count).
2. Bare agreement ("ok", "yeah", "right") and bare yes/no ("yes", "no", "nope", "not at all") demonstrate NOTHING.
3. Short answers take meaning from the tutor question they answer.
4. Within a unit, vague/loose/keyword/tentative/question-form wording of its core idea counts.
5. Do NOT infer shallow units from deeper units yourself (the deterministic scorer applies within-KP entailment separately). Label each atomic unit directly expressed.
6. Only use exact unit IDs from the list below.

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

// SUITE 3: Paired closed-loop Account Security simulation (3 arms x 5 personas x 2 reps)
const SIM_ARMS = {
  'baseline-v33': { kps: KPS_ACCT.arms['baseline-v3'].kps, edge: edgeV33, tutorEdits: [], map: OUTCOME_MAP_V3 },
  'hierarchy-v34-kpv3': { kps: KPS_ACCT.arms['baseline-v3'].kps, edge: edgeV34, tutorEdits: BUNDLE_V34.tutor_prompt_edits, map: OUTCOME_MAP_V3 },
  'hierarchy-v34-clean8t': { kps: KPS_ACCT.arms['cleaned-8t'].kps, edge: edgeV34, tutorEdits: BUNDLE_V34.tutor_prompt_edits, map: OUTCOME_MAP_CLEAN8T },
};

async function runSimSession(armId, personaObj, rep, seed) {
  const cfg = SIM_ARMS[armId];
  const visible = PUBLIC_POSTS.scenarios['Account Security'];
  const room = clone(ROOM_ACCT.room);
  room.assessment_timing = 'exit';
  room.title = 'Account Security Alert Scam';
  room.description = `Visible poster: ${visible.poster}\n${visible.description}\n\nVisible image (reviewed transcription):\n${visible.image_description}`;
  const roomConfig = buildSystemPrompt(cfg.kps);
  const studentId = 'simulated-learner', tutorId = 'simulated-tutor';
  const source = { room, ai_config: { prompt_config: roomConfig.prompt_config }, messages: [], tutor_decisions: [] };
  const items = r.canonicalItems(room.id, studentId, cfg.kps);
  const evidence = {};
  const comments = Array.isArray(room.pre_populated_dialogue) ? room.pre_populated_dialogue : [];
  const post = [room.title, room.description, 'Comments:', ...comments.map(c => `${c.user_name || c.role}: ${c.message}`)].join('\n');

  const transcript = [];
  const steps = [];
  let termination = null;
  let totalGateBlocks = 0;

  const makeMsg = (role, content, turn, extra = {}) => ({
    id: `${role === 'student' ? 'L' : 'T'}${String(turn + 1).padStart(3, '0')}`,
    room_id: room.id, user_id: role === 'student' ? studentId : tutorId, user_role: role, content,
    created_at: new Date(Date.parse('2026-12-12T00:00:00Z') + (turn * 2 + (role === 'tutor' ? 1 : 0)) * 1000).toISOString(),
    ...extra,
  });

  try {
    for (let turn = 0; turn < 14; turn++) {
      const simMsgs = legacySim.simulatorMessages(PERSONAS, personaObj, post, transcript);
      const simRes = await limitedCall(simMsgs, 'simulator', { ...SIM_SETTINGS, seed: seed + turn });
      if (simRes.error || !simRes.text?.trim()) throw new Error('Simulator failed: ' + (simRes.error || 'empty'));
      const learner = makeMsg('student', simRes.text.trim(), turn);
      transcript.push(learner);

      const scope = r.classifierScope(source, transcript, learner, clone(items));
      const before = items.map(it => it.status);
      const cls = await r.classify(cfg.edge, scope, SETTINGS.classifier, SETTINGS.transport, limitedCall);
      if (cls.error) throw new Error('Classifier failed: ' + cls.error);
      const evs = [];
      for (const ev of cls.applied.events) {
        const item = items.find(i => i.id === ev.item_id);
        const tr = cfg.edge.applyLearningEvent(item, ev.kind);
        if (tr.disposition === 'apply') {
          Object.assign(item, tr.next);
          evidence[item.id] = { quote: ev.evidence_quote, note: ev.explanation };
          evs.push({ kp: items.indexOf(item) + 1, kind: ev.kind });
        }
      }
      const after = items.map(it => it.status);

      const tInput = await localTutorInput(source, transcript, learner);
      const tRes = await runTutor(roomConfig, tInput, items, evidence, cfg.tutorEdits);
      if (!tRes.success || !tRes.decision) throw new Error('Tutor failed: ' + (tRes.error || 'no decision'));

      const gateBlocks = (tRes.gate?.gate_events || []).filter(e => e.type === 'gate_blocked').length;
      totalGateBlocks += gateBlocks;
      const mismatch = detectTurnMismatch(tRes.decision, items);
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
        cls_before: before, cls_after: after, cls_events: evs,
        tutor_instruction: tRes.decision.instruction,
        tutor_reason: tRes.decision.guard_reason,
        tutor_response: tRes.suggestion,
        gate_blocks: gateBlocks,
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

  let labels = null;
  let goldV34 = null;
  let goldV33 = null;
  if (steps.length > 0) {
    labels = await blindLabelTranscript(post, transcript);
    const tl = cumulativeEvidence(labels);
    const scoreWith = (outcomeFn) => {
      let correct = 0, total = 0, fc = 0, mc = 0;
      const perKp = Object.fromEntries([1, 2, 3, 4, 5].map(k => [k, { correct: 0, total: 0, fc: 0, mc: 0 }]));
      for (let i = 0; i < steps.length; i++) {
        for (let kp = 1; kp <= 5; kp++) {
          const expected = outcomeFn(cfg.map[String(kp)], tl[i].shown, tl[i].contradicted);
          const predicted = steps[i].cls_after[kp - 1];
          total++; perKp[kp].total++;
          if (expected === predicted) { correct++; perKp[kp].correct++; }
          if (predicted === 'covered' && expected !== 'covered') { fc++; perKp[kp].fc++; }
          if (expected === 'covered' && predicted !== 'covered') { mc++; perKp[kp].mc++; }
        }
      }
      const last = tl[steps.length - 1];
      const finalGoldCovered = [1, 2, 3, 4, 5].filter(kp => outcomeFn(cfg.map[String(kp)], last.shown, last.contradicted) === 'covered').length;
      return { correct, total, accuracy: +(correct / total).toFixed(4), fc, mc, final_gold_covered: finalGoldCovered, gold_complete_wrapup: termination.reason === 'consolidation' && finalGoldCovered === 5, per_kp: perKp };
    };
    goldV34 = scoreWith(withinKpOutcome);
    goldV33 = scoreWith(strictAllTasksOutcome);
  }

  const summary = {
    arm: armId, persona: personaObj.id, rep, seed, termination,
    turns: steps.length,
    final_cls_covered: items.filter(i => i.status === 'covered').length,
    total_gate_blocks: totalGateBlocks,
    premature_claim_turns: steps.filter(s => s.mismatch.prematureClaimKps.length > 0).length,
    redundant_target_turns: steps.filter(s => s.mismatch.redundantTargetKp !== null).length,
    yes_no_question_turns: steps.filter(s => s.mismatch.yesNoQuestion).length,
    partial_kp_turns: steps.reduce((acc, s) => acc + s.cls_after.filter(st => st === 'partially_covered').length, 0),
    gold_v34: goldV34,
    gold_v33: goldV33,
  };
  console.log(`  [${armId.padEnd(21)}] ${personaObj.id} r${rep}: term=${termination.reason.slice(0, 4)} t=${String(steps.length).padStart(2)} cls=${summary.final_cls_covered}/5 gate=${String(totalGateBlocks).padStart(2)} prem=${summary.premature_claim_turns} yn=${summary.yes_no_question_turns} acc_v34=${goldV34 ? (goldV34.accuracy * 100).toFixed(1) + '%' : 'err'} fc=${goldV34?.fc} mc=${goldV34?.mc} fin=${goldV34?.final_gold_covered}/5`);
  return { summary, steps, labels, transcript };
}

function aggregateArm(sessions) {
  const n = sessions.length;
  const s = sessions.map(x => x.summary);
  const sum = fn => s.reduce((a, b) => a + fn(b), 0);
  const consolidated = s.filter(x => x.termination.reason === 'consolidation');
  const aggGold = key => {
    const tot = sum(x => x[key]?.total || 0);
    const cor = sum(x => x[key]?.correct || 0);
    const fc = sum(x => x[key]?.fc || 0);
    const mc = sum(x => x[key]?.mc || 0);
    const perKp = {};
    for (let kp = 1; kp <= 5; kp++) {
      const t = sum(x => x[key]?.per_kp?.[kp]?.total || 0);
      const c = sum(x => x[key]?.per_kp?.[kp]?.correct || 0);
      const f = sum(x => x[key]?.per_kp?.[kp]?.fc || 0);
      const m = sum(x => x[key]?.per_kp?.[kp]?.mc || 0);
      perKp[`KP${kp}`] = { total: t, accuracy: t ? +(c / t).toFixed(4) : null, fc: f, mc: m };
    }
    return {
      total_kp_turns: tot,
      accuracy: tot ? +(cor / tot).toFixed(4) : null,
      fc, fc_rate: tot ? +(fc / tot).toFixed(4) : null,
      mc, mc_rate: tot ? +(mc / tot).toFixed(4) : null,
      gold_complete_wrapups: consolidated.filter(x => x[key]?.gold_complete_wrapup).length,
      mean_gold_covered: +(sum(x => x[key]?.final_gold_covered || 0) / n).toFixed(2),
      per_kp: perKp,
    };
  };
  return {
    sessions: n,
    consolidated: consolidated.length,
    truncated: s.filter(x => x.termination.reason === 'truncation').length,
    errors: s.filter(x => x.termination.reason === 'error').length,
    mean_turns: +(sum(x => x.turns) / n).toFixed(2),
    total_gate_blocks: sum(x => x.total_gate_blocks),
    sessions_with_gate_block: s.filter(x => x.total_gate_blocks > 0).length,
    total_premature_claim_turns: sum(x => x.premature_claim_turns),
    total_redundant_target_turns: sum(x => x.redundant_target_turns),
    total_yes_no_question_turns: sum(x => x.yes_no_question_turns),
    mean_partial_kp_turns: +(sum(x => x.partial_kp_turns) / n).toFixed(2),
    gold_v34: aggGold('gold_v34'),
    gold_v33: aggGold('gold_v33'),
  };
}

async function main() {
  const started = new Date().toISOString();
  const targeted = await runTargetedSuite();
  const replays = await runRealRoomReplays();

  console.log('\n=== SUITE 3: PAIRED CLOSED-LOOP ACCOUNT SECURITY SIMULATION (3 arms x 5 personas x 2 reps = 30 sessions) ===');
  const seeds = [2026122000, 2026122100];
  const jobs = [];
  for (const armId of Object.keys(SIM_ARMS)) {
    for (const p of PERSONAS.personas) {
      for (let rep = 1; rep <= seeds.length; rep++) {
        jobs.push({ armId, personaObj: p, rep, seed: seeds[rep - 1] });
      }
    }
  }
  const allSessions = await Promise.all(jobs.map(j => runSimSession(j.armId, j.personaObj, j.rep, j.seed)));
  const byArm = Object.fromEntries(Object.keys(SIM_ARMS).map(armId => [armId, aggregateArm(allSessions.filter(x => x.summary.arm === armId))]));

  const completed = new Date().toISOString();
  fs.writeFileSync(path.join(DIR, 'raw/results-full.json'), JSON.stringify({ started, completed, targeted, replays, byArm, sessions: allSessions }, null, 2));
  fs.writeFileSync(path.join(DIR, 'results.json'), JSON.stringify({
    started, completed,
    bundle: { version: BUNDLE_V34.version, classifier_sha256: BUNDLE_V34.classifier_source_sha256, tutor_sha256: BUNDLE_V34.tutor_source_sha256 },
    models: { tutor: 'qwen3.8-flash', classifier: 'qwen3.8-flash', simulator: 'deepseek-v4.1-flash', blind_labeler: 'deepseek-v4.1-flash' },
    targeted, replays, byArm,
    session_summaries: allSessions.map(x => x.summary),
  }, null, 2) + '\n');

  console.log('\n=== SUITE 3 AGGREGATE ===');
  console.log(JSON.stringify(byArm, null, 2));
}

main().catch(err => { console.error(err); process.exitCode = 1; });
