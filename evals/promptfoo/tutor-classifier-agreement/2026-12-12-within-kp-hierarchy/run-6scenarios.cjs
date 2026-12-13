#!/usr/bin/env node
// Purpose: end-to-end live evaluation of v3.4.2 (within-KP hierarchy + Observation-only KP fix
// + strict Understanding-not-Behavior enforcement + generic-verdict boundary + Nintendo cleaned-9t)
// against baseline v3.3 across:
//   Suite 1: 26 targeted classifier boundary cases (6 partitions)
//   Suite 2: Real-user production room replays (Movie Meetup 92abbdb9 + Account Security 58112992)
//   Suite 3: Paired closed-loop simulation across ALL 6 scenarios (3 phishing + 3 privacy)
//            2 arms x 6 scenarios x 5 personas x 2 reps = 120 sessions (60/arm)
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

const BUNDLE = JSON.parse(fs.readFileSync(path.join(DIR, 'prompts/v34-within-kp-hierarchy.json'), 'utf8'));
const TARGETED_CASES = JSON.parse(fs.readFileSync(path.join(DIR, 'cases-targeted.json'), 'utf8'));
const SCENARIOS_DATA = JSON.parse(fs.readFileSync(path.join(DIR, 'scenarios-6.json'), 'utf8'));
const SCENARIOS = SCENARIOS_DATA.scenarios;
const KPS_ACCT = JSON.parse(fs.readFileSync(path.join(DIR, '../2026-12-12-account-security-task-clean/kps.json'), 'utf8'));
const KP_V3_INV = JSON.parse(fs.readFileSync(path.join(DIR, '../2026-12-10-kp-v3-2x2/kp-v3-2026-12-10.json'), 'utf8'));
const MOVIE_KPS_V3 = KP_V3_INV.scenarios.find(s => s.simulation_name === 'Movie Meetup').points.map(p => p.text);
const PERSONAS = JSON.parse(fs.readFileSync(path.join(DIR, '../2026-12-07-kp-overlap-cooperation/personas.json'), 'utf8'));
const ROOM_ACCT = JSON.parse(fs.readFileSync(path.join(DIR, 'raw/room-58112992.json'), 'utf8'));
const ROOM_MOVIE = JSON.parse(fs.readFileSync(path.join(DIR, 'raw/room-92abbdb9.json'), 'utf8'));

const CACHE_DIR = path.join(DIR, 'raw/sessions-6-v342');
fs.mkdirSync(CACHE_DIR, { recursive: true });

// Reuse unchanged baseline-v33 cached sessions from v3.4.1 for the 4 untouched scenarios
const PREV_CACHE_DIR = path.join(DIR, 'raw/sessions-6-v341');
const UNCHANGED_BASE_SCENARIOS = new Set(['account_security', 'itunes_survey', 'movie_meetup', 'contact_exposure']);
if (fs.existsSync(PREV_CACHE_DIR)) {
  for (const f of fs.readdirSync(PREV_CACHE_DIR)) {
    if (!f.startsWith('baseline-v33__')) continue;
    const scId = f.split('__')[1];
    if (!UNCHANGED_BASE_SCENARIOS.has(scId)) continue;
    const dst = path.join(CACHE_DIR, f);
    if (!fs.existsSync(dst)) fs.copyFileSync(path.join(PREV_CACHE_DIR, f), dst);
  }
}

const clone = v => structuredClone(v);

// Build exact Edge handlers: baseline (production v3.3) and candidate (v3.4.2)
const baseSnap = r.edgeSnapshot();
const edgeV33 = loadProduction(baseSnap);
const candSnap = clone(baseSnap);
candSnap.files.find(f => f.name === 'src/services/learningAnalysisPrompt.ts').content = BUNDLE.classifier_source;
const edgeV342 = loadProduction(candSnap);

const SETTINGS = r.mirroredSettings({ classifier_model: 'qwen3.8-flash', tutor_model: 'qwen3.8-flash' });
const SIM_SETTINGS = { model: 'deepseek-v4.1-flash', target_temperature: 0.9, target_max_tokens: 300, target_enable_thinking: false, transport_attempts: 2, timeout_ms: 90000 };
const JUDGE_SETTINGS = { model: 'deepseek-v4.1-flash', target_temperature: 0, target_max_tokens: 2000, target_enable_thinking: false, transport_attempts: 2, timeout_ms: 90000 };
const limit = limiter(24);

async function limitedCall(messages, kind, settings) {
  return limit.call(async () => {
    for (let attempt = 0; attempt < 4; attempt++) {
      const res = kind === 'simulator'
        ? await seededSimulatorCall(messages, kind, settings)
        : await providerCall(messages, kind, settings);
      if (!res.error) return res;
      if (attempt < 3) await new Promise(resolve => setTimeout(resolve, 1200 * (attempt + 1)));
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

// SUITE 1: targeted classifier boundary cases
async function runTargetedSuite() {
  console.log(`\n=== SUITE 1: ${TARGETED_CASES.length} TARGETED CLASSIFIER CASES (baseline-v33 vs hierarchy-v34.2) ===`);
  const results = {};
  for (const [label, edge] of [['baseline-v33', edgeV33], ['hierarchy-v34.2', edgeV342]]) {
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

// SUITE 2: Real production room replays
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
  console.log('\n=== SUITE 2: REAL PRODUCTION ROOM REPLAYS (Movie 92abbdb9 & Account 58112992) ===');
  const [movieBase, movieV342, acctBase, acctV342Kpv3, acctV342Clean] = await Promise.all([
    replayRoomWithArm(ROOM_MOVIE, MOVIE_KPS_V3, edgeV33),
    replayRoomWithArm(ROOM_MOVIE, MOVIE_KPS_V3, edgeV342),
    replayRoomWithArm(ROOM_ACCT, KPS_ACCT.arms['baseline-v3'].kps, edgeV33),
    replayRoomWithArm(ROOM_ACCT, KPS_ACCT.arms['baseline-v3'].kps, edgeV342),
    replayRoomWithArm(ROOM_ACCT, KPS_ACCT.arms['cleaned-8t'].kps, edgeV342),
  ]);
  console.log(`  Movie 92abbdb9 (kp-v3)  | baseline-v33:    ${movieBase.covered}/${movieBase.total} (${movieBase.final_statuses.join(', ')})`);
  console.log(`  Movie 92abbdb9 (kp-v3)  | hierarchy-v34.2: ${movieV342.covered}/${movieV342.total} (${movieV342.final_statuses.join(', ')})`);
  console.log(`  Acct  58112992 (kp-v3)  | baseline-v33:    ${acctBase.covered}/${acctBase.total} (${acctBase.final_statuses.join(', ')})`);
  console.log(`  Acct  58112992 (kp-v3)  | hierarchy-v34.2: ${acctV342Kpv3.covered}/${acctV342Kpv3.total} (${acctV342Kpv3.final_statuses.join(', ')})`);
  console.log(`  Acct  58112992 (clean8) | hierarchy-v34.2: ${acctV342Clean.covered}/${acctV342Clean.total} (${acctV342Clean.final_statuses.join(', ')})`);
  return {
    movie_92abbdb9: { 'baseline-v33': movieBase, 'hierarchy-v34.2': movieV342 },
    acct_58112992: { 'baseline-v33': acctBase, 'hierarchy-v34.2-kpv3': acctV342Kpv3, 'hierarchy-v34.2-clean8t': acctV342Clean },
  };
}

// Blind atomic meaning-unit labeler (deepseek-v4.1-flash)
async function blindLabelTranscript(scenario, post, transcript) {
  const unitSet = new Set(scenario.units.map(u => u.id));
  const unitList = scenario.units.map(u => `- ${u.id} (${u.component}): ${u.text}`).join('\n');
  const lines = transcript.map(m => `${m.id} [${m.user_role.toUpperCase()}]: ${m.content}`).join('\n');
  const learnerIds = transcript.filter(m => m.user_role === 'student').map(m => m.id);
  const sys = `You are a blind independent evaluator labeling ATOMIC learner meaning units in an online-safety tutoring chat under v3.4 rules.
For EVERY student message (${learnerIds.join(', ')}), list which atomic unit IDs the learner directly demonstrated or contradicted in THAT message.

RULES:
1. Label only what the learner directly expressed in their own words (echo counts; tutor words alone NEVER count).
2. Bare agreement ("ok", "yeah", "right") and bare yes/no ("yes", "no", "nope", "not at all") demonstrate NOTHING.
3. Generic verdict ≠ Understanding: calling something "fake", "weird", "sus", "sketchy", or "a scam" without stating the specific Understanding reason (e.g., fear/panic pressure, unofficial domain, hidden short-link destination, unrealistically cheap price, strangers seeing a public post) NEVER demonstrates an Understanding unit. If a visible cue is named alongside a generic verdict ("the red warning looks fake", "the link looks weird"), tag ONLY the Observation unit if one exists.
4. Short substantive answers take meaning from the tutor question they answer.
5. Within a unit, loose/keyword/tentative/question-form wording that expresses the unit's actual core idea counts.
6. Do NOT infer shallow units from deeper units yourself (the deterministic scorer applies within-KP entailment separately). Label each atomic unit directly expressed.
7. Only use exact unit IDs from the list below.

UNIT LIST:
${unitList}

Return ONLY valid JSON: {"labels":[{"message_id":"L001","demonstrates":[],"contradicts":[]}, ...]} covering every student message in order.`;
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
      demonstrates: [...new Set((l.demonstrates || []).filter(u => unitSet.has(u)))],
      contradicts: [...new Set((l.contradicts || []).filter(u => unitSet.has(u)))],
    };
  });
}

// SUITE 3: Paired 6-scenario closed-loop simulation
const ARMS = {
  'baseline-v33': { edge: edgeV33, tutorEdits: [] },
  'hierarchy-v34.2': { edge: edgeV342, tutorEdits: BUNDLE.tutor_prompt_edits },
};

async function runSimSession(armId, scenario, personaObj, rep, seed) {
  const cacheFile = path.join(CACHE_DIR, `${armId}__${scenario.id}__${personaObj.id}__r${rep}.json`);
  if (fs.existsSync(cacheFile)) {
    const cached = JSON.parse(fs.readFileSync(cacheFile, 'utf8'));
    if (cached?.summary?.termination?.reason && cached.summary.termination.reason !== 'error') {
      const s = cached.summary;
      console.log(`  [CACHE ${armId.padEnd(15)}] ${scenario.id.padEnd(16)} ${personaObj.id} r${rep}: term=${s.termination.reason.slice(0, 4)} t=${String(s.turns).padStart(2)} cls=${s.final_cls_covered}/${s.num_kps} gate=${String(s.total_gate_blocks).padStart(2)} acc=${(s.gold_v34.accuracy * 100).toFixed(1)}% fc=${s.gold_v34.fc} mc=${s.gold_v34.mc} fin=${s.gold_v34.final_gold_covered}/${s.num_kps}`);
      return cached;
    }
  }

  const cfg = ARMS[armId];
  const numKps = scenario.kps.length;
  const room = {
    id: `sim-${scenario.id}-${armId}-${personaObj.id}-r${rep}`,
    title: scenario.title,
    description: `Visible poster: ${scenario.poster}\n${scenario.description}\n\nVisible image (reviewed transcription):\n${scenario.image_description}`,
    pre_populated_dialogue: clone(scenario.pre_populated_dialogue),
    practice_type: scenario.practice_type,
    scenario_config: null,
    assessment_timing: 'exit',
    ai_assistant_model: 'qwen3.8-flash',
  };
  const roomConfig = buildSystemPrompt(scenario.kps);
  const studentId = 'simulated-learner', tutorId = 'simulated-tutor';
  const source = { room, ai_config: { prompt_config: roomConfig.prompt_config }, messages: [], tutor_decisions: [] };
  const items = r.canonicalItems(room.id, studentId, scenario.kps);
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
  if (steps.length > 0 && termination.reason !== 'error') {
    labels = await blindLabelTranscript(scenario, post, transcript);
    const tl = cumulativeEvidence(labels);
    const kpNums = Array.from({ length: numKps }, (_, i) => i + 1);
    const scoreWith = (outcomeFn) => {
      let correct = 0, total = 0, fc = 0, mc = 0;
      const perKp = Object.fromEntries(kpNums.map(k => [k, { correct: 0, total: 0, fc: 0, mc: 0 }]));
      for (let i = 0; i < steps.length; i++) {
        for (const kp of kpNums) {
          const expected = outcomeFn(scenario.outcome_map[String(kp)], tl[i].shown, tl[i].contradicted);
          const predicted = steps[i].cls_after[kp - 1];
          total++; perKp[kp].total++;
          if (expected === predicted) { correct++; perKp[kp].correct++; }
          if (predicted === 'covered' && expected !== 'covered') { fc++; perKp[kp].fc++; }
          if (expected === 'covered' && predicted !== 'covered') { mc++; perKp[kp].mc++; }
        }
      }
      const last = tl[steps.length - 1];
      const finalGoldCovered = kpNums.filter(kp => outcomeFn(scenario.outcome_map[String(kp)], last.shown, last.contradicted) === 'covered').length;
      return {
        correct, total,
        accuracy: +(correct / total).toFixed(4),
        fc, mc,
        final_gold_covered: finalGoldCovered,
        gold_complete_wrapup: termination.reason === 'consolidation' && finalGoldCovered === numKps,
        per_kp: perKp,
      };
    };
    goldV34 = scoreWith(withinKpOutcome);
    goldV33 = scoreWith(strictAllTasksOutcome);
  }

  const summary = {
    arm: armId, scenario_id: scenario.id, scenario_name: scenario.name, category: scenario.category,
    num_kps: numKps, persona: personaObj.id, rep, seed, termination,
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
  const out = { summary, steps, labels, transcript };
  if (termination.reason !== 'error') {
    fs.writeFileSync(cacheFile, JSON.stringify(out, null, 2));
  }
  console.log(`  [${armId.padEnd(15)}] ${scenario.id.padEnd(16)} ${personaObj.id} r${rep}: term=${termination.reason.slice(0, 4)} t=${String(steps.length).padStart(2)} cls=${summary.final_cls_covered}/${numKps} gate=${String(totalGateBlocks).padStart(2)} prem=${summary.premature_claim_turns} yn=${summary.yes_no_question_turns} acc=${goldV34 ? (goldV34.accuracy * 100).toFixed(1) + '%' : 'err'} fc=${goldV34?.fc} mc=${goldV34?.mc} fin=${goldV34?.final_gold_covered}/${numKps}`);
  return out;
}

function aggregate(sessions, includePerKp = false) {
  const n = sessions.length;
  const s = sessions.map(x => x.summary);
  const sum = fn => s.reduce((a, b) => a + fn(b), 0);
  const consolidated = s.filter(x => x.termination.reason === 'consolidation');
  const aggGold = key => {
    const tot = sum(x => x[key]?.total || 0);
    const cor = sum(x => x[key]?.correct || 0);
    const fc = sum(x => x[key]?.fc || 0);
    const mc = sum(x => x[key]?.mc || 0);
    const res = {
      total_kp_turns: tot,
      accuracy: tot ? +(cor / tot).toFixed(4) : null,
      fc, fc_rate: tot ? +(fc / tot).toFixed(4) : null,
      mc, mc_rate: tot ? +(mc / tot).toFixed(4) : null,
      gold_complete_wrapups: consolidated.filter(x => x[key]?.gold_complete_wrapup).length,
      mean_gold_covered: +(sum(x => x[key]?.final_gold_covered || 0) / n).toFixed(2),
      mean_kps: +(sum(x => x.num_kps) / n).toFixed(2),
    };
    if (includePerKp && n > 0) {
      const kps = s[0].num_kps;
      res.per_kp = {};
      for (let kp = 1; kp <= kps; kp++) {
        const t = sum(x => x[key]?.per_kp?.[kp]?.total || 0);
        const c = sum(x => x[key]?.per_kp?.[kp]?.correct || 0);
        const f = sum(x => x[key]?.per_kp?.[kp]?.fc || 0);
        const m = sum(x => x[key]?.per_kp?.[kp]?.mc || 0);
        res.per_kp[`KP${kp}`] = { total: t, accuracy: t ? +(c / t).toFixed(4) : null, fc: f, mc: m };
      }
    }
    return res;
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

  const seeds = [2026122000, 2026122100];
  const jobs = [];
  for (const armId of Object.keys(ARMS)) {
    for (let si = 0; si < SCENARIOS.length; si++) {
      const sc = SCENARIOS[si];
      for (const p of PERSONAS.personas) {
        for (let rep = 1; rep <= seeds.length; rep++) {
          jobs.push({ armId, scenario: sc, personaObj: p, rep, seed: seeds[rep - 1] + si * 1000 });
        }
      }
    }
  }
  console.log(`\n=== SUITE 3: 6-SCENARIO CLOSED-LOOP SIMULATION (${jobs.length} sessions = 2 arms x 6 scenarios x 5 personas x 2 reps) ===`);
  const allSessions = await Promise.all(jobs.map(j => runSimSession(j.armId, j.scenario, j.personaObj, j.rep, j.seed)));

  const overall = {};
  const byCategory = {};
  const byScenario = {};
  for (const armId of Object.keys(ARMS)) {
    const armSessions = allSessions.filter(x => x.summary.arm === armId);
    overall[armId] = aggregate(armSessions, false);
    byCategory[armId] = {
      phishing: aggregate(armSessions.filter(x => x.summary.category === 'phishing'), false),
      privacy: aggregate(armSessions.filter(x => x.summary.category === 'privacy'), false),
    };
    byScenario[armId] = {};
    for (const sc of SCENARIOS) {
      byScenario[armId][sc.id] = aggregate(armSessions.filter(x => x.summary.scenario_id === sc.id), true);
    }
  }

  const completed = new Date().toISOString();
  fs.writeFileSync(path.join(DIR, 'raw/results-6scenarios-v342-full.json'), JSON.stringify({
    started, completed, targeted, replays, overall, byCategory, byScenario, sessions: allSessions,
  }, null, 2));
  fs.writeFileSync(path.join(DIR, 'results-6scenarios-v342.json'), JSON.stringify({
    started, completed,
    bundle: { version: BUNDLE.version, classifier_sha256: BUNDLE.classifier_source_sha256, tutor_sha256: BUNDLE.tutor_source_sha256 },
    scenarios_version: SCENARIOS_DATA.version,
    models: { tutor: 'qwen3.8-flash', classifier: 'qwen3.8-flash', simulator: 'deepseek-v4.1-flash', blind_labeler: 'deepseek-v4.1-flash' },
    targeted, replays, overall, byCategory, byScenario,
    session_summaries: allSessions.map(x => x.summary),
  }, null, 2) + '\n');

  console.log('\n=== OVERALL SUMMARY ===');
  console.log(JSON.stringify(overall, null, 2));
  console.log('\n=== BY CATEGORY ===');
  console.log(JSON.stringify(byCategory, null, 2));
  console.log('\n=== PER SCENARIO (v3.4 GOLD) ===');
  for (const sc of SCENARIOS) {
    const b = byScenario['baseline-v33'][sc.id];
    const c = byScenario['hierarchy-v34.2'][sc.id];
    console.log(`  [${sc.category.padEnd(8)}] ${sc.name.padEnd(32)} | base: acc=${(b.gold_v34.accuracy*100).toFixed(1)}% fc=${b.gold_v34.fc} mc=${b.gold_v34.mc} gate=${b.total_gate_blocks} t=${b.mean_turns} fin=${b.gold_v34.gold_complete_wrapups}/10 | v34.2: acc=${(c.gold_v34.accuracy*100).toFixed(1)}% fc=${c.gold_v34.fc} mc=${c.gold_v34.mc} gate=${c.total_gate_blocks} t=${c.mean_turns} fin=${c.gold_v34.gold_complete_wrapups}/10`);
  }
}

main().catch(err => { console.error(err); process.exitCode = 1; });
