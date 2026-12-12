#!/usr/bin/env node
// Purpose: generate resumable OQ-23 tutor evidence through production builders with local room fixtures.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { declarations, sha, ROOT } = require('../../tutor-classifier-agreement/2026-12-07-kp-overlap-cooperation/replay.cjs');
// replay.cjs installs the existing eval TypeScript transpilation hook.
const service = name => require(path.join(ROOT, 'tutor-system/src/services', name + '.ts'));
const eco = service('ecologicalTutorCall');
const rendering = service('assessmentRendering');
const { parseTutorDecision } = service('tutorDecisionContract');
const { formatTutorResponseHistory } = service('tutorResponseHistory');
const { getDemoRoomTemplateSeeds } = service('demoRoomTemplates');
const { roomAssessmentTiming } = require(path.join(ROOT, 'tutor-system/src/contexts/assessmentCondition.ts'));
const { activeTutorAgentPrompt } = service('prompts/activeTutorAgentPrompt');
const EXP = __dirname;
const AI = 'tutor-system/src/services/aiService.ts';
const CONTEXT = 'tutor-system/src/services/simplifiedAIContext.ts';
const MODEL = 'qwen3.8-flash';
const read = file => JSON.parse(fs.readFileSync(file, 'utf8'));
const plain = value => JSON.parse(JSON.stringify(value));

function loadCases(file = path.join(EXP, 'cases.json')) {
  const suite = read(file);
  if (suite.model !== MODEL) throw new Error('The exact qwen3.8-flash model is required');
  if (suite.runs_per_case !== 3 || suite.cases?.length !== 4) throw new Error('Expected four cases and three runs');
  const ids = new Set();
  for (const item of suite.cases) {
    if (!/^[a-z0-9_]+$/.test(item.case_id) || ids.has(item.case_id)) throw new Error('Invalid or duplicate case ID');
    ids.add(item.case_id);
    roomAssessmentTiming(item);
    if (item.target_statuses?.length !== 5 || item.target_statuses.some(s => !['pending', 'covered', 'needs_review', 'partially_covered'].includes(s))) throw new Error('Invalid target states');
    if (!item.expected_behavior?.rule || !item.judge_private?.correct_option_ids?.length) throw new Error('Missing judge context');
  }
  return suite;
}

function materialize(suite, item) {
  const seed = getDemoRoomTemplateSeeds().find(s => s.case_id === suite.source.template_id);
  if (!seed || seed.ai_config_template.scenario !== suite.source.scenario) throw new Error('Missing production room template');
  const shared = suite.shared_context;
  const room = { id: shared.room_id, title: seed.title_template, description: seed.description_template,
    created_at: shared.created_at, assessment_timing: item.assessment_timing, in_room_assessment_enabled: true,
    practice_type: 'phishing', guard_mode: false, pre_populated_dialogue: seed.pre_populated_dialogue };
  const items = seed.ai_config_template.prompt_config.detection_areas.map((area_text, index) => ({
    id: 'kp-' + (index + 1), area_text, item_type: 'detection_area', priority: 'important',
    status: item.target_statuses[index], understanding_level: item.target_statuses[index] === 'covered' ? 'good'
      : item.target_statuses[index] === 'pending' ? 'none' : 'basic',
    coverage_evidence: []
  }));
  const messages = [];
  function add(id, user_role, content, extra = {}) {
    messages.push({ id, room_id: room.id, user_id: user_role === 'student' ? shared.student_id : 'oq23-tutor',
      user_role, content, created_at: new Date(Date.parse(room.created_at) + 60000 * (messages.length + 1)).toISOString(),
      response_mode: 'tutoring', parent_message_id: null, assessment_id: null, assessment_item_id: null,
      assessment_options: null, assessment_selection_type: null, assessment_student_id: null, assessment_event: null, ...extra });
  }
  shared.ordinary_messages.forEach((m, i) => add('ordinary-' + (i + 1), m.user_role, m.content));
  const focus = messages.filter(m => m.user_role === 'student').at(-1);
  const a = shared.assessment;
  add('question-1', 'tutor', a.stem, { response_mode: 'assessment', assessment_id: a.id,
    assessment_item_id: a.target_item_id, assessment_options: a.options.map(o => ({ id: o.id, text: o.text })),
    assessment_selection_type: a.selection_type, assessment_student_id: shared.student_id });
  item.attempts.forEach((attempt, i) => {
    const n = i + 1, answer = 'answer-' + n;
    add(answer, 'student', attempt.selection, { assessment_id: a.id, parent_message_id: 'question-1' });
    const terminal = attempt.outcome !== 'retry';
    const content = attempt.outcome === 'retry' ? 'Incorrect. One attempt remains.'
      : attempt.outcome === 'passed' ? 'Passed. This learning target is complete.'
        : 'Incorrect. No attempts remain. Assessment failed; this learning target needs review.';
    add('result-' + n, 'tutor', content, { assessment_id: a.id, assessment_event: {
      event_key: 'assessment-result:' + answer, kind: 'result', assessment_id: a.id, question_message_id: 'question-1',
      student_id: shared.student_id, answer_message_id: answer, attempt_number: n, outcome: attempt.outcome,
      attempts_used: n, attempts_remaining: terminal ? 0 : 1, terminal,
      lifecycle: terminal ? attempt.outcome : 'open', progress_deferred: false, closure_reason: null
    } });
  });
  return { room, items, messages, focus, config: { ...seed.ai_config_template, model_name: suite.model } };
}

function localDatabase(messages) {
  return { from(table) {
    if (!['messages', 'ai_suggestion_feedback'].includes(table)) throw new Error('Unexpected local table: ' + table);
    let rows = table === 'messages' ? [...messages] : [];
    const query = {
      select() { return query; },
      eq(key, value) { rows = rows.filter(row => row[key] === value); return query; },
      in(key, values) { rows = rows.filter(row => values.includes(row[key])); return query; },
      order() { rows.sort((a, b) => a.created_at.localeCompare(b.created_at) || a.id.localeCompare(b.id)); return query; },
      or(expression) {
        const cursor = /^created_at\.gt\.(.+),and\(created_at\.eq\.(.+),id\.gt\.(.+)\)$/.exec(expression);
        if (!cursor) throw new Error('Unexpected local cursor');
        rows = rows.filter(row => row.created_at > cursor[1] || (row.created_at === cursor[2] && row.id > cursor[3]));
        return query;
      },
      async range(start, end) { return { data: rows.slice(start, end + 1), error: null }; },
      then(resolve, reject) { return Promise.resolve({ data: rows, error: null }).then(resolve, reject); }
    };
    return query;
  } };
}

async function generate(suite, item, invoke) {
  const fixture = materialize(suite, item);
  let contextMessages;
  const context = declarations(CONTEXT, ['HISTORY_COLUMNS', 'buildAIContextFromExistingData'], {
    supabase: localDatabase(fixture.messages), ...eco, ...rendering, roomAssessmentTiming,
    parseTutorDecision, formatTutorResponseHistory,
    transferAssessmentService: { readAssessmentHistory: async () => ({ history_readiness: {
      ready: true, result_message_ids: fixture.messages.filter(m => m.assessment_event).map(m => m.id),
      pending_answer_message_ids: [], unavailable_assessment_ids: [], handled_answer_message_ids: []
    } }) }
  });
  const production = declarations(AI, ['parseTutorActionDecision', 'isTutorDecisionFormatError',
    'appendTutorDecisionRepairInstruction', 'MAX_TUTOR_DECISION_ATTEMPTS', 'TUTOR_GENERATION_SETTINGS',
    'TUTOR_DECISION_RESPONSE_FORMAT', 'TUTOR_DECISION_REPAIR_INSTRUCTION', 'TutorSuggestionService',
    'stripWrappedQuotes', 'resolveTutorPriorMode', 'SystemPromptProcessor', 'generateTutorSuggestion'], {
    ...eco, parseTutorDecision, roomAssessmentTiming, invokeAiApi: invoke,
    validateRoom: async () => fixture.room,
    AIConfigurationManager: { loadConfig: async () => fixture.config },
    ChecklistService: { getChecklistForStudent: async () => ({ detection_areas: fixture.items, verification_steps: [] }) },
    buildAIContextFromExistingData: async (...args) => {
      contextMessages = await context.buildAIContextFromExistingData(...args);
      return contextMessages;
    },
    getContextMessages: async () => fixture.messages.map(m => m.id),
    generateSuggestionWithService: (...args) => production.TutorSuggestionService.generateSuggestion(...args)
  });
  const result = await production.generateTutorSuggestion(fixture.room.id, 'oq23-tutor', undefined, {
    focusStudentId: suite.shared_context.student_id, focusStudentMessage: fixture.focus.content,
    assessmentTiming: item.assessment_timing
  });
  return plain({ fixture, context_messages: contextMessages, result });
}

async function buildRequest(suite, item) {
  let request;
  const built = await generate(suite, item, async body => {
    request = plain({ model: suite.model, ...body });
    throw new Error('EVAL_REQUEST_CAPTURED');
  });
  if (!request || built.result.error !== 'EVAL_REQUEST_CAPTURED') throw new Error('Production request capture failed: ' + built.result.error);
  return { request, fixture: built.fixture, context_messages: built.context_messages };
}

function resumeSkip(saved, fingerprint) {
  if (!saved) return false;
  if (saved.fingerprint !== fingerprint) throw new Error('Resume input/source drift; preserve existing results');
  return saved.completed === true;
}

function resolveEnvFile(envFile) {
  if (typeof envFile !== 'string' || !envFile.trim()) throw new Error('Provide --env-file <path> or OQ23_ENV_FILE');
  return path.resolve(envFile);
}

function credentials(envFile) {
  const selectedFile = resolveEnvFile(envFile);
  let contents;
  try { contents = fs.readFileSync(selectedFile); }
  catch { throw new Error('Cannot read the selected environment file'); }
  const env = require(path.join(ROOT, 'tutor-system/node_modules/dotenv')).parse(contents);
  const key = env.OAI_API_KEY?.trim(), base = env.OAI_BASE_URL?.trim();
  if (!key || !base) throw new Error('Missing OAI_API_KEY or OAI_BASE_URL');
  return { key, base: base.replace(/\/+$/, '') };
}

function save(file, data) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const temp = file + '.tmp';
  fs.writeFileSync(temp, JSON.stringify(data, null, 2) + '\n', { mode: 0o600 });
  fs.renameSync(temp, file);
}

function sourceManifest() {
  const files = new Set([__filename, path.join(EXP, 'cases.json'), path.join(ROOT, AI), path.join(ROOT, CONTEXT)]);
  for (const file of Object.keys(require.cache)) {
    if (file.startsWith(path.join(ROOT, 'tutor-system/src/')) ||
        (file.startsWith(path.join(ROOT, 'evals/')) && !file.endsWith('.test.cjs'))) files.add(file);
  }
  return [...files].sort().map(file => ({ file: path.relative(ROOT, file), sha256: sha(fs.readFileSync(file)) }));
}

async function run({ numWorkers, envFile, resultsDir = path.join(EXP, 'results'), transport, log = console.log }) {
  if (!Number.isInteger(numWorkers) || numWorkers < 1 || numWorkers > 12) throw new Error('--num-workers must be an integer from 1 to 12');
  envFile = resolveEnvFile(envFile);
  const auth = transport ? null : credentials(envFile);
  const suite = loadCases();
  const prepared = await Promise.all(suite.cases.map(item => buildRequest(suite, item)));
  const sources = sourceManifest();
  const gitCommit = execFileSync('rtk', ['proxy', 'git', 'rev-parse', 'HEAD'], { cwd: ROOT, encoding: 'utf8' }).trim();
  const gitStatus = execFileSync('rtk', ['proxy', 'git', 'status', '--short'], { cwd: ROOT, encoding: 'utf8' }).trim();
  const provider = transport || (async request => {
    let response;
    try {
      response = await fetch(auth.base + '/chat/completions', {
        method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + auth.key },
        body: JSON.stringify(request), signal: AbortSignal.timeout(120000)
      });
    } catch { throw new Error('Provider transport failed (endpoint omitted)'); }
    // Keep the raw HTTP body while ensuring neither credential can enter artifacts.
    const raw = (await response.text()).split(auth.key).join('[REDACTED]').split(auth.base).join('[REDACTED]');
    return { http_ok: response.ok, http_status: response.status, raw_response: raw };
  });
  const jobs = suite.cases.flatMap((item, i) => [1, 2, 3].map(rep => ({ item, rep, prepared: prepared[i] })));
  let cursor = 0, done = 0, skipped = 0;
  const records = [];
  async function worker() {
    while (cursor < jobs.length) {
      const { item, rep, prepared: input } = jobs[cursor++];
      const file = path.join(resultsDir, 'runs', `${item.case_id}_${rep}.json`);
      const fingerprint = sha({ case: item, input, sources, gitCommit, node: process.version, envFile });
      let record = fs.existsSync(file) ? read(file) : null;
      if (resumeSkip(record, fingerprint)) {
        skipped++; records.push(record); log(`[${++done}/12] SKIP ${item.case_id} run ${rep}`); continue;
      }
      record ||= { case_id: item.case_id, run: rep, fingerprint, completed: false, model: suite.model,
        git_commit: gitCommit, git_status: gitStatus, node: process.version, sources,
        configuration_source: { env_file: envFile, transport: transport ? 'injected' : 'provider' },
        prompt_sha256: sha(input.request.messages[0].content), policy_sha256: sha(activeTutorAgentPrompt(item.assessment_timing)),
        case_sha256: sha(item), cases_sha256: sha(suite), request: input.request,
        context_messages: input.context_messages, input_fixture: input.fixture,
        started_at: new Date().toISOString(), calls: [] };
      save(file, record);
      let callIndex = 0;
      const generated = await generate(suite, item, async body => {
        const request = plain({ model: suite.model, ...body });
        const index = callIndex++;
        let call = record.calls[index];
        if (call && sha(call.request) !== sha(request)) throw new Error('Resume provider request drift');
        if (!call) {
          call = { request, prompt_sha256: sha(request.messages[0].content), started_at: new Date().toISOString() };
          try { Object.assign(call, await provider(request)); }
          catch { Object.assign(call, { http_ok: false, http_status: null, raw_response: null, error: 'Provider transport failed' }); }
          call.ended_at = new Date().toISOString();
          record.calls.push(call); save(file, record);
        }
        if (!call.http_ok) throw new Error('Provider HTTP failure: ' + call.http_status);
        let raw;
        try { raw = JSON.parse(call.raw_response); } catch { throw new Error('Provider returned invalid JSON envelope'); }
        const choice = raw.choices?.[0];
        if (typeof choice?.message?.content !== 'string') throw new Error('Provider response has no message content');
        call.response_model = raw.model ?? null;
        call.usage = raw.usage ?? null;
        call.response_text = choice.message.content;
        try { call.parsed = parseTutorDecision(choice.message.content); }
        catch (error) { call.parse_error = error.message; }
        save(file, record);
        return { content: choice.message.content, model: raw.model, finish_reason: choice.finish_reason };
      });
      Object.assign(record, { completed: true, ended_at: new Date().toISOString(),
        http_ok: record.calls.length > 0 && record.calls.every(c => c.http_ok),
        parsed: record.calls.at(-1)?.parsed ?? null, production_result: generated.result,
        response_text: generated.result.suggestion, decision: generated.result.decision ?? null });
      save(file, record); records.push(record);
      log(`[${++done}/12] ${item.case_id} run ${rep}: HTTP ${record.calls.map(c => c.http_status).join(',')} ${generated.result.success ? 'recorded' : 'error'}; ${JSON.stringify({ decision: record.parsed?.decision, response: record.response_text })}`);
    }
  }
  await Promise.all(Array.from({ length: numWorkers }, worker));
  return { runs: records.length, skipped, provider_calls: records.reduce((n, r) => n + r.calls.length, 0),
    errors: records.filter(r => !r.http_ok || !r.production_result.success).length,
    prompt_hashes: Object.fromEntries(records.map(r => [r.case_id, r.prompt_sha256])) };
}

function parseArgs(args, env = process.env) {
  const options = new Map();
  for (let i = 0; i < args.length; i += 2) {
    const flag = args[i], value = args[i + 1];
    if (!['--num-workers', '--env-file'].includes(flag) || options.has(flag) ||
        !value || value.startsWith('--')) {
      throw new Error('Usage: node run.cjs --num-workers <1..12> [--env-file <path>]; otherwise set OQ23_ENV_FILE');
    }
    options.set(flag, value);
  }
  const workers = options.get('--num-workers');
  if (!/^\d+$/.test(workers || '') || Number(workers) < 1 || Number(workers) > 12) {
    throw new Error('--num-workers must be an integer from 1 to 12');
  }
  return { numWorkers: Number(workers), envFile: resolveEnvFile(options.get('--env-file') ?? env.OQ23_ENV_FILE) };
}

module.exports = { EXP, MODEL, loadCases, materialize, generate, buildRequest, resumeSkip, parseArgs, credentials, run };
if (require.main === module) Promise.resolve().then(() => run(parseArgs(process.argv.slice(2)))).then(summary => {
  console.log(JSON.stringify(summary, null, 2));
  if (summary.errors) process.exitCode = 1;
}).catch(error => { console.error(error.message); process.exitCode = 1; });
