#!/usr/bin/env node
// Purpose: freeze and replay production tutor/classifier judgments with independent propagated learning state.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const vm = require('node:vm');
const EXP = __dirname;
const ROOT = path.resolve(EXP, '../../../..');
require('../../v1/product-adapter.js');
const { call: providerCall } = require('../../v1/runner.js');
const { loadProduction } = require('../../learning-progress-analyzer/evaluate.cjs');
const ts = require(path.join(ROOT, 'tutor-system/node_modules/typescript'));
const service = name => require(path.join(ROOT, 'tutor-system/src/services', name + '.ts'));
const eco = service('ecologicalTutorCall');
const { roomAssessmentTiming } = require(path.join(ROOT, 'tutor-system/src/contexts/assessmentCondition.ts'));
const prompts = service('systemPrompts');
const { parseTutorDecision } = service('tutorDecisionContract');
const { formatTutorResponseHistory } = service('tutorResponseHistory');
const rendering = service('assessmentRendering');
const EDGE = 'tutor-system/supabase/functions/assessment-api/index.ts';
const AI = 'tutor-system/src/services/aiService.ts';
const CONTEXT = 'tutor-system/src/services/simplifiedAIContext.ts';
const SQL = 'tutor-system/supabase/migration-components/20261115_combined/issue96_tracking.sql';
const read = file => JSON.parse(fs.readFileSync(file, 'utf8'));
const sha = value => crypto.createHash('sha256').update(Buffer.isBuffer(value) || typeof value === 'string' ? value : JSON.stringify(value)).digest('hex');
const clone = value => structuredClone(value);
function endpoint() {
  const dotenv = require(path.join(ROOT, 'tutor-system/node_modules/dotenv'));
  const env = { ...dotenv.parse(fs.readFileSync(path.join(ROOT, 'tutor-system/.env'))), ...process.env };
  if (!env.OAI_BASE_URL) throw new Error('Missing OAI_BASE_URL');
  return env.OAI_BASE_URL.replace(/\/+$/, '');
}
function save(file, value, exclusive) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(value, null, 2) + '\n', { flag: exclusive ? 'wx' : 'w' });
}
function rawPath(file) {
  const resolved = path.resolve(file);
  if (!resolved.startsWith(path.join(EXP, 'raw') + path.sep)) throw new Error('Replay evidence must be inside EXP/raw/');
  return resolved;
}
function syntax(file) {
  return ts.createSourceFile(file, fs.readFileSync(path.join(ROOT, file), 'utf8'), ts.ScriptTarget.Latest, true);
}
// Execute selected production declarations with injected I/O, without importing browser/database startup code.
function declarations(file, names, bindings) {
  const ast = syntax(file);
  const selected = names.map(name => {
    for (const statement of ast.statements) {
      if (statement.name?.getText(ast) === name) return statement.getText(ast);
      if (ts.isVariableStatement(statement)) {
        const declaration = statement.declarationList.declarations.find(d => d.name.getText(ast) === name);
        if (declaration) return 'const ' + declaration.getText(ast) + ';';
      }
    }
    throw new Error('Missing production declaration: ' + name);
  }).join('\n').replace(/\bexport\s+/g, '');
  const compiled = ts.transpileModule(selected, { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS } }).outputText;
  return vm.runInNewContext(compiled + '\n;({' + names.join(',') + '})', { ...bindings, Error, console: { log() {}, warn() {}, error() {} } }, { filename: file });
}
function edgeSnapshot() {
  const files = new Map();
  function visit(file) {
    if (files.has(file)) return;
    const content = fs.readFileSync(path.join(ROOT, file), 'utf8');
    files.set(file, { name: file.replace(/^tutor-system\//, ''), content });
    const ast = syntax(file);
    for (const node of ast.statements) {
      if ((!ts.isImportDeclaration(node) && !ts.isExportDeclaration(node)) || !node.moduleSpecifier || node.importClause?.isTypeOnly) continue;
      const specifier = node.moduleSpecifier.text;
      if (!specifier.startsWith('.')) continue;
      let target = path.posix.normalize(path.posix.join(path.posix.dirname(file), specifier));
      if (!target.endsWith('.ts')) target += '.ts';
      visit(target);
    }
  }
  visit(EDGE);
  return { files: [...files.values()] };
}
function mirroredSettings(arm) {
  const tutor = declarations(AI, ['TUTOR_GENERATION_SETTINGS', 'TUTOR_DECISION_RESPONSE_FORMAT', 'MAX_TUTOR_DECISION_ATTEMPTS'], {});
  const ast = syntax(EDGE);
  const analyze = ast.statements.find(node => node.name?.getText(ast) === 'analyzeMessage');
  let request, trials, formatAttempts;
  function visit(node) {
    if (ts.isVariableDeclaration(node) && node.name.getText(ast) === 'requestPayload' && ts.isObjectLiteralExpression(node.initializer) && node.initializer.properties.some(p => p.name?.getText(ast) === 'messages' && p.getText(ast).includes('buildCombinedLearningAnalysisMessages'))) request = node.initializer;
    if (ts.isVariableDeclaration(node) && node.name.getText(ast) === 'attemptLimit') formatAttempts = Number(node.initializer.getText(ast));
    if (ts.isCallExpression(node) && node.expression.getText(ast) === 'Array.from' && ts.isObjectLiteralExpression(node.arguments[0])) {
      trials = Number(node.arguments[0].properties.find(p => p.name?.getText(ast) === 'length')?.initializer.getText(ast));
    }
    ts.forEachChild(node, visit);
  }
  if (analyze) visit(analyze);
  if (!request || !Number.isInteger(trials) || !Number.isInteger(formatAttempts)) throw new Error('Classifier request settings unavailable');
  const classifier = {};
  for (const name of ['temperature', 'max_tokens', 'enable_thinking', 'response_format']) {
    const property = request.properties.find(p => p.name?.getText(ast) === name);
    if (!property) throw new Error('Missing classifier setting ' + name);
    classifier[name] = vm.runInNewContext('(' + property.initializer.getText(ast) + ')');
  }
  return clone({ classifier: { model: arm.classifier_model, ...classifier, trials, format_attempts: formatAttempts },
    tutor: { model: arm.tutor_model, ...tutor.TUTOR_GENERATION_SETTINGS, response_format: tutor.TUTOR_DECISION_RESPONSE_FORMAT, format_attempts: tutor.MAX_TUTOR_DECISION_ATTEMPTS },
    transport: { transport_attempts: 1, timeout_ms: 90000 } });
}
const kpTitle = text => String(text).split('\n')[0].replace(/\s*\((Easiest|Harder|Most advanced)\)\s*$/, '').trim();
const progressFormats = {
  production: items => '\n\nCURRENT LEARNING PROGRESS\n' + items.map(i => `- ${i.area_text}: ${i.status}`).join('\n'),
  // C1: each point by title with the analyzer's latest learner quote and note; open points say no evidence is recorded.
  evidence_v1: (items, evidence = {}) => '\n\nCURRENT LEARNING PROGRESS (from this learner\'s own messages)\n' + items.map(i => {
    const e = evidence[i.id];
    return `- ${kpTitle(i.area_text)}: ${i.status}` + (e ? ` — learner said: "${e.quote}"; analyzer note: ${e.note}` : ' — no learner evidence recorded');
  }).join('\n'),
};
function applyPromptEdits(text, edits = []) {
  for (const [old, replacement] of edits) {
    if (text.split(old).length !== 2) throw new Error('Tutor prompt edit does not match exactly once: ' + old.slice(0, 80));
    text = text.replace(old, replacement);
  }
  return text;
}
const timeOrder = (a, b) => (a.created_at || '').localeCompare(b.created_at || '') || a.id.localeCompare(b.id);
// Postgres jsonb object order is length, then byte order; preserve it inside classifier JSON evidence.
const jsonb = object => Object.fromEntries(Object.entries(object).sort(([a], [b]) => Buffer.byteLength(a) - Buffer.byteLength(b) || Buffer.compare(Buffer.from(a), Buffer.from(b))));
function canonicalItems(roomId, studentId, kps) {
  return kps.map((area_text, index) => {
    const hex = index.toString(16).padStart(8, '0') + sha([roomId, studentId, index]).slice(8, 32);
    const id = `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
    return jsonb({ id, area_text, item_type: 'detection_area', priority: 'important', status: 'pending', understanding_level: 'none' });
  });
}
function classifierScope(source, history, focus, items) {
  const room = source.room;
  const setup = Array.isArray(room.pre_populated_dialogue) ? room.pre_populated_dialogue.map((entry, index) => jsonb({
    id: `prepop-${room.id}-${index}`, source: 'room_setup', user_id: null, user_role: entry.role ?? null,
    speaker_name: entry.user_name ?? null, content: entry.message ?? null,
  })) : [];
  return { room_id: room.id, practice_type: room.practice_type, scenario: room.scenario_config,
    student_id: focus.user_id, checklist_id: `replay-${room.id}-${focus.user_id}`,
    message: jsonb({ id: focus.id, room_id: room.id, user_id: focus.user_id, user_role: focus.user_role, content: focus.content }),
    items, dialogue_history: [...setup, ...history.map(m => jsonb({ id: m.id, source: 'message', user_id: m.user_id,
      user_role: m.user_role, speaker_name: m.persona_name ?? m.display_name ?? null, character: m.character ?? null,
      persona_id: m.persona_id ?? null, content: m.content }))], analysis_complete: false, analysis_deferred: false };
}
function localDatabase(source, messages) {
  return { from(table) {
    let rows = table === 'messages' ? messages : table === 'ai_suggestion_feedback' ? source.tutor_decisions : null;
    if (!rows) throw new Error('Unexpected offline table: ' + table);
    const query = {
      select() { return query; }, eq(key, value) { rows = rows.filter(r => r[key] === value); return query; },
      in(key, values) { rows = rows.filter(r => values.includes(r[key])); return query; },
      order() { rows = [...rows].sort(timeOrder); return query; },
      or(expression) {
        const cursor = /^created_at\.gt\.(.+),and\(created_at\.eq\.(.+),id\.gt\.(.+)\)$/.exec(expression);
        if (!cursor) throw new Error('Unexpected offline cursor');
        rows = rows.filter(row => row.created_at > cursor[1] || (row.created_at === cursor[2] && row.id > cursor[3]));
        return query;
      },
      async range(start, end) { return { data: rows.slice(start, end + 1), error: null }; },
      then(resolve, reject) { return Promise.resolve({ data: rows, error: null }).then(resolve, reject); },
    };
    return query;
  } };
}
async function tutorInput(source, history, focus) {
  const production = declarations(CONTEXT, ['HISTORY_COLUMNS', 'buildAIContextFromExistingData'], {
    supabase: localDatabase(source, history), ...eco, ...rendering, parseTutorDecision, formatTutorResponseHistory,
    transferAssessmentService: { readAssessmentHistory: async () => { throw new Error('ASSESSMENT_RESULT_UNAVAILABLE: historical readiness RPC is not in export'); } },
  });
  const context = await production.buildAIContextFromExistingData(source.room.id, [], focus.user_id, source.room, true);
  // Reconstruct prior mode from the last delivered tutor turn, never the room's end-of-session state.
  const previous = [...history].reverse().find(m => m.user_role === 'tutor' && !m.assessment_id && !m.persona_id);
  const prior = previous ? previous.response_mode === 'guard' || previous.guard_mode === true : 'unknown';
  return { scenario_context: eco.formatRoomScenarioContext(source.room.title, source.room.description),
    conversation_history: eco.conversationMessagesToHistoryText(context), context_messages: context,
    student_message: focus.content, prior_guard_mode: prior };
}
async function reconstructRoom(source, arm) {
  const scenario = [...arm.scenarios].sort((a, b) => b.length - a.length).find(s => source.room.title.startsWith(s));
  const kps = arm.kps[scenario];
  const preset = prompts.PRESET_CONFIGS.supportive_adult;
  const config = source.ai_config?.prompt_config;
  if (!config) throw new Error('Missing room prompt_config: ' + source.room.id);
  const prompt_config = { ...preset, ...config, role: config.role || preset.role,
    communication_style: { ...preset.communication_style, ...config.communication_style },
    cognitive_parameters: { ...preset.cognitive_parameters, ...config.cognitive_parameters },
    emotional_parameters: { ...preset.emotional_parameters, ...config.emotional_parameters }, detection_areas: clone(kps), verification_steps: [] };
  const messages = [...source.messages].sort(timeOrder);
  const initial_items = Object.fromEntries([...new Set(messages.filter(m => m.user_role === 'student').map(m => m.user_id))]
    .map(studentId => [studentId, canonicalItems(source.room.id, studentId, kps)]));
  const steps = [], errors = [];
  for (const decision of source.tutor_decisions) {
    const parent = messages.find(m => m.id === decision.parent_message_id);
    if (!parent || parent.user_role !== 'student') errors.push({ decision_id: decision.id, parent_message_id: decision.parent_message_id,
      code: 'MISSING_OR_NONLEARNER_PARENT', production: decision });
  }
  for (let index = 0; index < messages.length; index++) {
    const message = messages[index];
    if (message.user_role !== 'student') continue;
    const history = messages.slice(0, index + 1);
    const decisions = source.tutor_decisions.filter(d => d.parent_message_id === message.id).sort(timeOrder);
    let input = null, context_error = null;
    if (decisions.length) {
      try { input = await tutorInput(source, history, message); }
      catch (error) { context_error = error.message; }
    }
    steps.push({ message_id: message.id, student_id: message.user_id, assessment_answer: Boolean(message.assessment_id),
      classifier_scope: classifierScope(source, history, message, initial_items[message.user_id]),
      tutor_input: input, tutor_context_error: context_error, decisions });
  }
  return { room_id: source.room.id, scenario, prompt_config, system_prompt: prompts.generateSystemPrompt(prompt_config), initial_items, steps, errors,
    reconstruction_notes: {
      canonical_items: 'Synthetic deterministic IDs in KP order; priority important; pending/none. Production updates are not replayed.',
      speaker_names: 'Export has no users.display_name join; missing names remain null in classifier history.',
      prior_guard: 'Last delivered tutor response_mode/guard_mode; unknown before first tutor. Historical room guard mutations unavailable.',
      assessment_context: 'Assessment answers (messages with assessment_id) are not sent to the classifier, as in production. Tutor contexts requiring historical readiness are recorded as unavailable.',
      history_boundary: 'Real messages through parent, not through feedback creation time; no replayed tutor response is inserted into real history.',
    } };
}
function sourceManifest(snapshot) {
  const paths = new Set([path.relative(ROOT, __filename), AI, CONTEXT, SQL,
    ...snapshot.files.map(f => 'tutor-system/' + f.name)]);
  for (const file of Object.keys(require.cache)) {
    if (file.startsWith(ROOT + path.sep) && !file.includes('/node_modules/')) paths.add(path.relative(ROOT, file));
  }
  return [...paths].sort().map(file => ({ path: file, sha256: sha(fs.readFileSync(path.join(ROOT, file))) }));
}
async function freeze(options) {
  const out = rawPath(options.out);
  if (fs.existsSync(out)) throw new Error('Refusing to overwrite frozen snapshot');
  const armFile = path.resolve(options.arm), arm = read(armFile);
  if (!progressFormats[arm.progress_format]) throw new Error('Unknown progress_format');
  if (!arm.tutor_model || !arm.classifier_model || !Array.isArray(arm.scenarios) || !arm.scenarios.length) throw new Error('Arm needs explicit models and scenarios');
  for (const scenario of arm.scenarios) if (!Array.isArray(arm.kps?.[scenario]) || !arm.kps[scenario].length || arm.kps[scenario].some(k => typeof k !== 'string' || !k.trim())) throw new Error('Missing canonical KPs: ' + scenario);
  const input = path.resolve(options.input || path.join(EXP, 'raw/production-nov-phishing.json'));
  const data = read(input), selected = options.rooms ? new Set(options.rooms.split(',')) : null;
  const rooms = data.rooms.filter(s => arm.scenarios.some(prefix => s.room.title.startsWith(prefix)) && (!selected || selected.has(s.room.id)));
  if (!rooms.length || (selected && rooms.length !== selected.size)) throw new Error('Empty or unknown room selection');
  const snapshot = edgeSnapshot();
  const frozen = { version: 1, run_id: path.basename(path.dirname(out)), frozen_at: new Date().toISOString(),
    settings: { ...mirroredSettings(arm), endpoint: endpoint() }, runtime: { node: process.version, typescript: ts.version },
    arm, arm_sha256: sha(fs.readFileSync(armFile)), kp_list_sha256: sha(arm.kps),
    input: { path: path.relative(ROOT, input), sha256: sha(fs.readFileSync(input)) },
    edge_snapshot: snapshot, rooms: await Promise.all(rooms.map(room => reconstructRoom(room, arm))), sources: sourceManifest(snapshot) };
  frozen.fingerprint = sha(frozen);
  save(out, frozen, true);
  return frozen;
}
function validateFrozen(frozen) {
  const copy = { ...frozen }; delete copy.fingerprint;
  if (sha(copy) !== frozen.fingerprint || sha(frozen.arm.kps) !== frozen.kp_list_sha256) throw new Error('Frozen snapshot corruption');
  for (const source of frozen.sources) if (sha(fs.readFileSync(path.join(ROOT, source.path))) !== source.sha256) throw new Error('Frozen source drift: ' + source.path);
  if (sha(fs.readFileSync(path.join(ROOT, frozen.input.path))) !== frozen.input.sha256) throw new Error('Frozen input drift');
}
function runnerSettings(settings, transport) {
  return { model: settings.model, target_temperature: settings.temperature, target_max_tokens: settings.max_tokens,
    target_enable_thinking: settings.enable_thinking, ...transport };
}
async function classify(edge, scope, settings, transport, call) {
  const calls = [], audits = [];
  let applied = null;
  const handler = edge.createAssessmentApiHandler({ featureEnabled: async () => true,
    verifier: { verify: async () => ({ principal_id: 'replay', application_user_id: scope.student_id, allowed_room_ids: [scope.room_id], can_review_assessment: false }) },
    env: key => ({ OAI_API_KEY: 'injected', OAI_BASE_URL: 'https://replay.invalid/v1', OAI_MODEL: settings.model })[key],
    fetch: async (_url, options) => {
      const request = JSON.parse(options.body);
      const result = await call(request.messages, 'target', runnerSettings(settings, transport));
      let parsed = null;
      try { parsed = JSON.parse(result.text); } catch {}
      calls.push({ request, result, parsed });
      if (result.error) throw new Error(result.error);
      return new Response(JSON.stringify(result.payload), { status: 200 });
    },
    rpc: async (name, args) => {
      if (name === 'get_transfer_message_analysis_context_v1') return { data: scope, error: null };
      if (name === 'record_transfer_provider_attempt_v1') { audits.push(args); return { data: 'offline-audit', error: null }; }
      if (name === 'apply_transfer_message_analysis_v1') { applied = args.p_analysis; return { data: applied, error: null }; }
      throw new Error('Unexpected offline RPC: ' + name);
    }, resolveAnswer: () => { throw new Error('Outside replay scope'); },
  });
  const response = await handler(new Request('https://replay.invalid', { method: 'POST', headers: { 'content-type': 'application/json', 'x-practice-contract': 'cyberbullying-v2' },
    body: JSON.stringify({ operation: 'analyze_message', request_id: crypto.randomUUID(), room_id: scope.room_id, message_id: scope.message.id }) }));
  const envelope = await response.json();
  return { calls, audits, applied, http_status: response.status, envelope, error: response.status === 200 && applied ? null : envelope.error?.code || 'ANALYSIS_INCOMPLETE' };
}
async function tutor(room, input, items, frozen, call, evidence = {}) {
  const calls = [], settings = frozen.settings.tutor, edits = frozen.arm.tutor_prompt_edits || [];
  const production = declarations(AI, ['parseTutorActionDecision', 'isTutorDecisionFormatError', 'appendTutorDecisionRepairInstruction',
    'MAX_TUTOR_DECISION_ATTEMPTS', 'TUTOR_GENERATION_SETTINGS', 'TUTOR_DECISION_RESPONSE_FORMAT', 'TUTOR_DECISION_REPAIR_INSTRUCTION', 'TutorSuggestionService'], {
    ...eco, parseTutorDecision, roomAssessmentTiming,
    invokeAiApi: async body => {
      if (edits.length) body = { ...body, messages: body.messages.map((m, i) => i === 0 ? { ...m, content: applyPromptEdits(m.content, edits) } : m) };
      const request = { model: settings.model, ...body };
      const result = await call(body.messages, 'target', runnerSettings(settings, frozen.settings.transport));
      calls.push({ request, result });
      if (result.error) throw new Error(result.error);
      return { content: result.text, finish_reason: result.payload?.choices?.[0]?.finish_reason };
    },
  });
  const result = await production.TutorSuggestionService.generateSuggestion(input.context_messages, {
    system_prompt: room.system_prompt + progressFormats[frozen.arm.progress_format](items, evidence), prompt_config: room.prompt_config,
  }, { assessmentTiming: 'exit', focusStudentMessage: input.student_message, scenarioContext: input.scenario_context, priorMode: input.prior_guard_mode });
  return { calls, parsed: result.success ? parseTutorDecision(calls.at(-1).result.text) : null, error: result.success ? null : result.error };
}
async function replayRoom(frozen, room, rep, call, log) {
  const started_at = new Date().toISOString();
  const edge = loadProduction(frozen.edge_snapshot);
  const states = clone(room.initial_items), learners = [], errors = clone(room.errors), uncertain = new Set();
  // Latest applied evidence per item, kept outside the items so the classifier input is unchanged.
  const evidence = {};
  const decisions = room.errors.map(error => ({ decision_id: error.decision_id, parent_message_id: error.parent_message_id,
    production: error.production, learner_text: null, items: [], status_valid: false, calls: [], parsed: null, error: error.code }));
  for (const [index, step] of room.steps.entries()) {
    const items = states[step.student_id], before = clone(items);
    // arm.classifier_from: reuse a previous run's classifier trajectory so tutor-only arms are paired on identical inputs.
    const reused = frozen.arm.classifier_from
      ? read(rawPath(path.join(frozen.arm.classifier_from, `rep${rep}`, `${room.room_id}.json`))).learners.find(l => l.message_id === step.message_id)
      : null;
    if (frozen.arm.classifier_from && !reused) throw new Error('classifier_from has no learner step ' + step.message_id);
    if (reused) {
      items.splice(0, items.length, ...clone(reused.after));
      for (const event of reused.classification?.applied?.events || []) {
        const b = reused.before.find(i => i.id === event.item_id), a = reused.after.find(i => i.id === event.item_id);
        if (b && a && b.status !== a.status) evidence[event.item_id] = { quote: event.evidence_quote, note: event.explanation };
      }
    }
    // Production analyzes ordinary learner messages only; assessment answers go through the assessment path.
    const classification = reused ? { reused_from: frozen.arm.classifier_from, ...reused.classification }
      : step.assessment_answer ? { skipped: 'assessment_answer', applied: { events: [] } }
      : await classify(edge, { ...step.classifier_scope, items }, frozen.settings.classifier, frozen.settings.transport, call);
    if (classification.error) { uncertain.add(step.student_id); errors.push({ message_id: step.message_id, code: classification.error }); }
    else if (!reused) for (const event of classification.applied.events) {
      const item = items.find(i => i.id === event.item_id);
      const transition = edge.applyLearningEvent(item, event.kind);
      if (transition.disposition === 'apply') {
        Object.assign(item, transition.next);
        evidence[item.id] = { quote: event.evidence_quote, note: event.explanation };
      }
    }
    learners.push({ message_id: step.message_id, student_id: step.student_id, before, after: clone(items), classification });
    for (const decision of step.decisions) {
      const generated = step.tutor_context_error ? { calls: [], parsed: null, error: step.tutor_context_error }
        : await tutor(room, step.tutor_input, items, frozen, call, evidence);
      if (generated.error) errors.push({ decision_id: decision.id, code: 'TUTOR_ERROR' });
      decisions.push({ decision_id: decision.id, parent_message_id: step.message_id, learner_text: step.classifier_scope.message.content,
        production: decision, items: clone(items), status_valid: !uncertain.has(step.student_id), ...generated });
    }
    log(`${room.room_id} rep${rep} learner ${index + 1}/${room.steps.length}`);
  }
  return { frozen_sha256: frozen.fingerprint, room_id: room.room_id, scenario: room.scenario, repetition: rep,
    started_at, completed_at: new Date().toISOString(), completed: true, learners, decisions, errors, final_items: states };
}
async function run(options, call = providerCall, log = message => process.stderr.write(message + '\n')) {
  const file = rawPath(options.frozen), frozen = read(file); validateFrozen(frozen);
  if (call === providerCall && endpoint() !== frozen.settings.endpoint) throw new Error('Frozen endpoint drift');
  const reps = Number(options.reps || 3), workers = Number(options['num-workers'] || 1);
  if (!Number.isInteger(reps) || reps < 1 || !Number.isInteger(workers) || workers < 1) throw new Error('reps and num-workers must be positive integers');
  const dir = path.dirname(file), manifestFile = path.join(dir, 'run.json');
  const manifest = { frozen_sha256: frozen.fingerprint, repetitions: reps };
  if (fs.existsSync(manifestFile)) { if (sha(read(manifestFile)) !== sha(manifest)) throw new Error('Resume repetition/freeze drift'); }
  else save(manifestFile, manifest, true);
  const jobs = frozen.rooms.flatMap(room => Array.from({ length: reps }, (_, index) => ({ room, rep: index + 1 })));
  const execution = { started_at: new Date().toISOString(), command: process.argv, node: process.version,
    frozen_sha256: frozen.fingerprint, repetitions: reps, num_workers: workers };
  let cursor = 0, completed = 0, skipped = 0;
  await Promise.all(Array.from({ length: Math.min(workers, jobs.length) }, async () => {
    while (cursor < jobs.length) {
      const { room, rep } = jobs[cursor++], output = path.join(dir, `rep${rep}`, room.room_id + '.json');
      if (fs.existsSync(output)) {
        const old = read(output);
        if (old.frozen_sha256 !== frozen.fingerprint || old.room_id !== room.room_id || old.repetition !== rep || old.completed !== true) throw new Error('Invalid resume evidence');
        skipped++;
      } else save(output, await replayRoom(frozen, room, rep, call, log), true);
      log(`[${++completed}/${jobs.length}] ${room.room_id} rep${rep} complete`);
    }
  }));
  const result = { run: dir, jobs: jobs.length, skipped };
  save(path.join(dir, `execution-${Date.now()}-${crypto.randomUUID()}.json`), { ...execution, completed_at: new Date().toISOString(), ...result }, true);
  return result;
}
const fraction = (numerator, denominator) => ({ numerator, denominator, fraction: denominator ? numerator / denominator : null });
function metrics(rows, expected) {
  const valid = rows.filter(d => d.parsed && !d.error), consolidation = rows.filter(d => d.production.raw_instruction === 'consolidation');
  return { decisions: expected, generated: valid.length, missing_or_error: expected - valid.length,
    D1: rows.filter(d => d.parsed?.decision.instruction === 'consolidation' && d.status_valid).reduce((n, d) => n + d.items.filter(i => i.status !== 'covered').length, 0),
    D1_unevaluable: rows.filter(d => !d.parsed || !d.status_valid).length,
    replay_consolidations: valid.filter(d => d.parsed.decision.instruction === 'consolidation').length,
    instruction_fidelity: fraction(valid.filter(d => d.parsed.decision.instruction === d.production.raw_instruction).length, expected),
    production_consolidation_recall: fraction(consolidation.filter(d => d.parsed?.decision.instruction === 'consolidation').length, consolidation.length),
    consolidation_agreement: fraction(valid.filter(d => (d.parsed.decision.instruction === 'consolidation') === (d.production.raw_instruction === 'consolidation')).length, expected) };
}
// Gold joins use stable room/message IDs; later unit scorers can consume these records without changing replay.
function goldAt(gold, roomId, messageId) { return gold?.rooms?.[roomId]?.[messageId] ?? null; }
function report(options) {
  const dir = rawPath(options.run), frozen = read(path.join(dir, 'frozen.json')); validateFrozen(frozen);
  const manifest = read(path.join(dir, 'run.json')), rows = [], decisions = [], missing = [];
  const gold = options.gold ? read(rawPath(options.gold)) : null;
  for (const room of frozen.rooms) for (let rep = 1; rep <= manifest.repetitions; rep++) {
    const file = path.join(dir, `rep${rep}`, room.room_id + '.json');
    if (!fs.existsSync(file)) { missing.push({ room_id: room.room_id, repetition: rep }); continue; }
    const result = read(file);
    if (result.frozen_sha256 !== frozen.fingerprint || !result.completed) throw new Error('Report evidence drift');
    const expected = room.steps.reduce((n, s) => n + s.decisions.length, 0) + room.errors.length;
    rows.push({ room_id: room.room_id, scenario: room.scenario, repetition: rep, errors: result.errors.length, ...metrics(result.decisions, expected) });
    decisions.push(...result.decisions.map(d => ({ ...d, room_id: room.room_id, repetition: rep, gold_units: goldAt(gold, room.room_id, d.parent_message_id) })));
  }
  const overall = metrics(decisions, rows.reduce((n, r) => n + r.decisions, 0));
  const recall = overall.production_consolidation_recall.fraction;
  const summary = { run_id: frozen.run_id, frozen_sha256: frozen.fingerprint, kp_list_sha256: frozen.kp_list_sha256,
    gold: { status: 'not_scored', sha256: gold ? sha(gold) : null }, rows, missing,
    overall, fidelity_gate: { minimum_production_consolidation_recall: 0.70,
      status: missing.length || overall.D1_unevaluable ? 'incomplete' : recall === null ? 'no_production_consolidations' : recall >= 0.70 ? 'passed' : 'diagnostic_only',
      acceptance: 'Gold metrics are not scored yet.' } };
  save(path.join(dir, 'decisions.json'), decisions, false);
  const output = options.summary ? rawPath(options.summary) : path.join(EXP, 'results', frozen.run_id + '-summary.json'); save(output, summary, false);
  return { summary: output, ...summary.overall, missing: missing.length };
}
async function main() {
  const [command, ...args] = process.argv.slice(2), options = {};
  for (let i = 0; i < args.length; i += 2) {
    if (!args[i].startsWith('--') || !args[i + 1] || args[i + 1].startsWith('--')) throw new Error('Expected --name value');
    options[args[i].slice(2)] = args[i + 1];
  }
  const action = { freeze, run, report }[command];
  if (!action) throw new Error('Use freeze, run, or report');
  const allowed = { freeze: ['arm', 'out', 'rooms'], run: ['frozen', 'reps', 'num-workers'], report: ['run', 'gold'] }[command];
  if (Object.keys(options).some(key => !allowed.includes(key))) throw new Error('Unknown option for ' + command);
  const result = await action(options);
  console.log(JSON.stringify(command === 'freeze' ? { frozen: options.out, fingerprint: result.fingerprint, rooms: result.rooms.length } : result));
}
module.exports = { freeze, run, report, reconstructRoom, tutorInput, classify, tutor, replayRoom, mirroredSettings, runnerSettings,
  canonicalItems, classifierScope, progressFormats, metrics, goldAt, sha, edgeSnapshot, declarations, sourceManifest, endpoint, EXP, ROOT };
if (require.main === module) main().catch(error => { console.error(error.message); process.exitCode = 1; });
