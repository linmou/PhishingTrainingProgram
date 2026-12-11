#!/usr/bin/env node
// Purpose: run frozen closed-loop learner simulations and export blind transcripts for gold labeling.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const r = require('./replay.cjs');
const { call: providerCall } = require('../../v1/runner.js');
const { loadProduction } = require('../../learning-progress-analyzer/evaluate.cjs');
const read = file => JSON.parse(fs.readFileSync(file, 'utf8'));
const hashFile = file => r.sha(fs.readFileSync(file));
const clone = value => structuredClone(value);
const logProgress = text => process.stderr.write(text + '\n');
const BLIND_SEED = 20261207;
function token(value) {
  if (typeof value !== 'string' || !/^[a-zA-Z0-9][a-zA-Z0-9_-]*$/.test(value)) throw new Error('Invalid path identifier: ' + value);
  return value;
}
const slug = title => token(title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''));
const runDir = options => path.join(r.EXP, 'raw/sim', token(options['run-id']));
function save(file, value, exclusive = false) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const text = JSON.stringify(value, null, 2) + '\n';
  if (exclusive) fs.writeFileSync(file, text, { flag: 'wx' });
  else {
    const temporary = file + '.' + crypto.randomUUID() + '.tmp';
    fs.writeFileSync(temporary, text, { flag: 'wx' });
    fs.renameSync(temporary, file);
  }
}
function positive(value, name) {
  const number = Number(value);
  if (!Number.isInteger(number) || number < 1) throw new Error(name + ' must be a positive integer');
  return number;
}
function selection(options, personas) {
  const group = options.scenarios || 'dev';
  if (!['dev', 'holdout', 'all'].includes(group)) throw new Error('scenarios must be dev, holdout, or all');
  const list = (value, fallback) => {
    const values = value === undefined ? fallback : Array.isArray(value) ? value : value.split(',');
    values.forEach(token);
    if (!values.length || new Set(values).size !== values.length) throw new Error('Empty or duplicate selection');
    return values;
  };
  const chosen = list(options.personas, personas.personas.map(p => p.id));
  if (chosen.some(id => !personas.personas.some(p => p.id === id))) throw new Error('Unknown persona');
  return { arms: list(options.arms, ['baseline']), scenarios: group, personas: chosen,
    reps: positive(options.reps ?? 3, 'reps') };
}
function postText(room) {
  const dialogue = room.pre_populated_dialogue;
  const comments = Array.isArray(dialogue) ? dialogue : dialogue?.posts || [];
  return [room.title, room.description || '', 'Comments:', ...comments.map(c =>
    `${c.user_name || c.author || c.role || 'Participant'}: ${c.message ?? c.content ?? c.text ?? ''}`)].join('\n');
}
// Only public post fields and visible text cross this boundary, never the session evidence object.
function simulatorMessages(personas, persona, post, transcript) {
  return [{ role: 'system', content: [post, personas.common, persona.card,
    'For your first message, give a short first reaction to the post.'].join('\n\n') },
  { role: 'user', content: transcript.map(m => `${m.user_role === 'student' ? 'You' : 'Tutor'}: ${m.content}`).join('\n') }];
}
// runner.call fixes response_format=json_object; this plain-text path uses its identical env precedence.
async function plainCall(messages, _kind, settings) {
  const dotenv = require(path.join(r.ROOT, 'tutor-system/node_modules/dotenv'));
  const envFile = path.join(r.ROOT, 'tutor-system/.env');
  const env = { ...(fs.existsSync(envFile) ? dotenv.parse(fs.readFileSync(envFile)) : {}), ...process.env };
  if (!env.OAI_API_KEY || !env.OAI_BASE_URL) throw new Error('Missing OAI_API_KEY or OAI_BASE_URL');
  const endpoint = env.OAI_BASE_URL.replace(/\/+$/, '');
  const request = { model: settings.model, messages, temperature: settings.target_temperature,
    max_tokens: settings.target_max_tokens, enable_thinking: settings.target_enable_thinking };
  const started = new Date().toISOString();
  const attempts = [];
  try {
    const response = await fetch(endpoint + '/chat/completions', { method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + env.OAI_API_KEY },
      body: JSON.stringify(request), signal: AbortSignal.timeout(settings.timeout_ms) });
    const raw = await response.text();
    attempts.push({ started, completed: new Date().toISOString(), status: response.status, raw });
    if (!response.ok) return { request, endpoint, attempts, error: 'HTTP ' + response.status };
    const payload = JSON.parse(raw);
    return { request, endpoint, attempts, payload, text: payload.choices?.[0]?.message?.content || '' };
  } catch (error) {
    attempts.push({ started, completed: new Date().toISOString(), error: error.message,
      ...(error.cause ? { cause: { code: error.cause.code, message: error.cause.message } } : {}) });
    return { request, endpoint, attempts, error: error.message };
  }
}
async function call(messages, kind, settings) {
  return kind === 'simulator' ? plainCall(messages, kind, settings) : providerCall(messages, kind, settings);
}
async function freeze(options) {
  const dir = runDir(options), file = path.join(dir, 'frozen.json');
  if (fs.existsSync(file)) throw new Error('Refusing to overwrite frozen snapshot');
  const personasFile = path.join(r.EXP, 'personas.json');
  const personas = read(personasFile), selected = selection(options, personas);
  positive(options['num-workers'] ?? 1, 'num-workers');
  positive(personas.max_learner_turns, 'max_learner_turns');
  const input = path.resolve(options.input || path.join(r.EXP, 'raw/production-nov-phishing.json'));
  const data = read(input);
  const titles = selected.scenarios === 'all' ? [...personas.dev_scenarios, ...personas.holdout_scenarios]
    : personas[selected.scenarios + '_scenarios'];
  if (new Set(titles.map(slug)).size !== titles.length) throw new Error('Scenario slug collision');
  const scenarios = titles.map(title => {
    // Prefer a room whose KPs use the current structured template ('Observation task:'), else the first match.
    const matches = data.rooms.filter(s => s.room.title.startsWith(title));
    const original = matches.find(s => (s.ai_config?.prompt_config?.detection_areas || []).some(k => k.includes('Observation task:'))) || matches[0];
    if (!original?.ai_config?.prompt_config) throw new Error('Missing production template: ' + title);
    return { title, slug: slug(title), holdout: personas.holdout_scenarios.includes(title),
      source: { room: clone(original.room), ai_config: clone(original.ai_config), messages: [], tutor_decisions: [] } };
  });
  const arms = [];
  for (const id of selected.arms) {
    const armFile = path.join(r.EXP, 'arms', id + '.json'), arm = read(armFile);
    if (!r.progressFormats[arm.progress_format] || !arm.tutor_model || !arm.classifier_model) throw new Error('Invalid arm: ' + id);
    if (!personas.simulator_model || [arm.tutor_model, arm.classifier_model].includes(personas.simulator_model)
      || /claude|opus|anthropic/i.test(personas.simulator_model)) throw new Error('Simulator must differ from tutor/classifier and labeler family');
    const rooms = [];
    for (const scenario of scenarios) {
      const kps = scenario.holdout ? scenario.source.ai_config.prompt_config.detection_areas : arm.kps?.[scenario.title];
      if (!Array.isArray(kps) || !kps.length || kps.some(k => typeof k !== 'string' || !k.trim())) throw new Error('Missing KPs: ' + scenario.title);
      rooms.push(await r.reconstructRoom(scenario.source, { ...arm, scenarios: [scenario.title], kps: { [scenario.title]: kps } }));
    }
    arms.push({ id, path: path.relative(r.ROOT, armFile), sha256: hashFile(armFile), arm, rooms, settings: r.mirroredSettings(arm) });
  }
  const snapshot = r.edgeSnapshot();
  const unitsFile = path.join(r.EXP, 'meaning-units.json');
  const frozen = { version: 1, run_id: options['run-id'], frozen_at: new Date().toISOString(),
    selection: selected, settings: { endpoint: r.endpoint(), max_learner_turns: personas.max_learner_turns,
      simulator: { model: personas.simulator_model, temperature: 0.9, max_tokens: 300, enable_thinking: false },
      transport: { transport_attempts: 1, timeout_ms: 90000 }, blind_seed: BLIND_SEED },
    runtime: { node: process.version }, personas, personas_sha256: hashFile(personasFile),
    input: { path: path.relative(r.ROOT, input), sha256: hashFile(input) },
    meaning_units: read(unitsFile), meaning_units_sha256: hashFile(unitsFile),
    arms, scenarios, edge_snapshot: snapshot, sources: r.sourceManifest(snapshot),
    reconstruction_notes: [
      'First export room matching each title prefix; original setup comments retained. No generated opening tutor turn.',
      'Synthetic learner/tutor IDs; each generated response is recorded as an accepted tutor suggestion for production history formatting.',
      'Visible tutor text preserves the raw JSON response field verbatim; production parsing still trims it in private tutor history.',
      'Holdout detection_areas are unchanged; prompt config merges and empty verification_steps follow replay.',
      'Simulator alone uses plain text transport, temperature 0.9, thinking off, 300 output tokens; no format repair.',
      'Interrupted session checkpoints are archived before restarting that session; completed sessions, including terminal errors, are skipped.'
    ] };
  frozen.fingerprint = r.sha(frozen);
  save(file, frozen, true);
  return frozen;
}
function validateFrozen(frozen) {
  const copy = { ...frozen }; delete copy.fingerprint;
  if (r.sha(copy) !== frozen.fingerprint) throw new Error('Frozen snapshot corruption');
  if (hashFile(path.join(r.EXP, 'personas.json')) !== frozen.personas_sha256) throw new Error('Frozen personas drift');
  if (hashFile(path.join(r.EXP, 'meaning-units.json')) !== frozen.meaning_units_sha256) throw new Error('Frozen meaning units drift');
  for (const entry of [frozen.input, ...frozen.arms, ...frozen.sources]) {
    if (hashFile(path.join(r.ROOT, entry.path)) !== entry.sha256) throw new Error('Frozen source/input/arm drift: ' + entry.path);
  }
  if (process.version !== frozen.runtime.node) throw new Error('Frozen runtime drift');
}
function jobsFor(frozen) {
  return frozen.arms.flatMap(arm => frozen.scenarios.flatMap((scenario, index) => frozen.selection.personas.flatMap(persona =>
    Array.from({ length: frozen.selection.reps }, (_, i) => ({ arm, scenario, room: arm.rooms[index], persona, rep: i + 1 })))));
}
const sessionFile = (dir, job) => path.join(dir, job.arm.id, job.scenario.slug, `${job.persona}-rep${job.rep}.json`);
function matchesSession(session, frozen, job) {
  return session.frozen_sha256 === frozen.fingerprint && session.arm === job.arm.id && session.scenario === job.scenario.title
    && session.persona === job.persona && session.repetition === job.rep;
}
async function simulateSession(frozen, job, invoke = call, log = logProgress, checkpoint = () => {}) {
  const { arm, scenario, room, persona, rep } = job;
  const source = clone(scenario.source), studentId = 'simulated-learner', tutorId = 'simulated-tutor';
  const edge = loadProduction(frozen.edge_snapshot);
  const items = r.canonicalItems(source.room.id, studentId, room.prompt_config.detection_areas), evidence = {};
  const session = { frozen_sha256: frozen.fingerprint, arm: arm.id, scenario: scenario.title, persona, repetition: rep,
    source_room_id: source.room.id, post: postText(source.room), started_at: new Date().toISOString(), completed: false,
    transcript: [], learners: [], tutors: [], simulator: [], provider_calls: [], termination: null, final_items: clone(items) };
  let phase = 'simulator';
  // Normalize thrown transports so replay records unsuccessful requests as well as returned errors.
  const recordedCall = async (messages, kind, settings) => {
    const entry = { phase, kind, messages: clone(messages), settings: clone(settings), started_at: new Date().toISOString() };
    session.provider_calls.push(entry); checkpoint(session);
    try { entry.result = await invoke(messages, kind, settings); }
    catch (error) { entry.result = { error: error.message }; }
    entry.completed_at = new Date().toISOString(); checkpoint(session);
    return entry.result;
  };
  const message = (role, content, turn, extra = {}) => ({ id: `${role === 'student' ? 'L' : 'T'}${String(turn + 1).padStart(3, '0')}`,
    room_id: source.room.id, user_id: role === 'student' ? studentId : tutorId, user_role: role, content,
    created_at: new Date(Date.parse('2000-01-01T00:00:00Z') + (turn * 2 + (role === 'tutor' ? 1 : 0)) * 1000).toISOString(),
    persona_id: null, persona_name: null, character: null, ...extra });
  try {
    for (let turn = 0; turn < frozen.settings.max_learner_turns; turn++) {
      phase = 'simulator';
      const messages = simulatorMessages(frozen.personas, frozen.personas.personas.find(p => p.id === persona), session.post, session.transcript);
      const settings = frozen.settings.simulator;
      const request = { model: settings.model, messages, temperature: settings.temperature,
        max_tokens: settings.max_tokens, enable_thinking: settings.enable_thinking };
      const generated = await recordedCall(messages, 'simulator', r.runnerSettings(settings, frozen.settings.transport));
      session.simulator.push({ turn, request, result: generated });
      if (generated.error) throw new Error(generated.error);
      if (typeof generated.text !== 'string' || !generated.text.trim() || generated.payload?.choices?.[0]?.finish_reason === 'length') {
        throw new Error('Empty or truncated simulator response');
      }
      const learner = message('student', generated.text, turn);
      session.transcript.push(learner);
      const step = { message_id: learner.id, before: clone(items), after: null, classification: null };
      session.learners.push(step); checkpoint(session);
      phase = 'classifier';
      step.classification = await r.classify(edge, r.classifierScope(source, session.transcript, learner, items),
        arm.settings.classifier, arm.settings.transport, recordedCall);
      if (!step.classification.error) for (const event of step.classification.applied.events) {
        const item = items.find(i => i.id === event.item_id);
        const transition = edge.applyLearningEvent(item, event.kind);
        if (transition.disposition === 'apply') {
          Object.assign(item, transition.next);
          evidence[item.id] = { quote: event.evidence_quote, note: event.explanation };
        }
      }
      step.after = clone(items); step.evidence = clone(evidence); session.final_items = clone(items); checkpoint(session);
      if (step.classification.error) throw new Error(step.classification.error);
      phase = 'tutor';
      const input = await r.tutorInput(source, session.transcript, learner);
      const generatedTutor = await r.tutor(room, input, items, { arm: arm.arm, settings: arm.settings }, recordedCall, evidence);
      session.tutors.push({ parent_message_id: learner.id, input, ...generatedTutor }); checkpoint(session);
      if (generatedTutor.error || !generatedTutor.parsed) throw new Error(generatedTutor.error || 'Invalid tutor output');
      const output = generatedTutor.parsed;
      const visibleResponse = JSON.parse(generatedTutor.calls.at(-1).result.text).response;
      const tutor = message('tutor', visibleResponse, turn, { response_mode: output.decision.guard_mode ? 'guard' : 'tutoring' });
      session.transcript.push(tutor);
      source.tutor_decisions.push({ id: `feedback-${tutor.id}`, room_id: source.room.id, parent_message_id: learner.id,
        tutor_id: tutorId, tutor_message_id: tutor.id, tutor_action: 'accepted', ai_suggestion: visibleResponse,
        raw_guard_mode: output.decision.guard_mode, raw_instruction: output.decision.instruction, guard_reason: output.reason, created_at: tutor.created_at });
      log(`${arm.id}/${scenario.slug}/${persona}-rep${rep}: learner ${turn + 1}/${frozen.settings.max_learner_turns}, ${output.decision.instruction}`);
      checkpoint(session);
      if (output.decision.instruction === 'consolidation') {
        session.termination = { reason: 'consolidation', learner_turns: turn + 1, tutor_message_id: tutor.id, decision: clone(output.decision) }; break;
      }
    }
    session.termination ||= { reason: 'truncation', learner_turns: session.learners.length, max_learner_turns: frozen.settings.max_learner_turns };
  } catch (error) {
    session.termination = { reason: 'error', phase, error: error.message, learner_turns: session.learners.length };
  }
  session.ngram_overlap = ngramOverlap(session.transcript, unitsFor(frozen, scenario));
  session.completed = true; session.completed_at = new Date().toISOString(); checkpoint(session);
  return session;
}
async function run(options, invoke = call, log = logProgress) {
  const dir = runDir(options), frozen = read(path.join(dir, 'frozen.json')); validateFrozen(frozen);
  const selected = selection({ ...frozen.selection, ...options }, frozen.personas);
  if (r.sha(selected) !== r.sha(frozen.selection)) throw new Error('Frozen run selection drift');
  if (invoke === call && r.endpoint() !== frozen.settings.endpoint) throw new Error('Frozen endpoint drift');
  const workers = positive(options['num-workers'] ?? 1, 'num-workers'), jobs = jobsFor(frozen);
  let cursor = 0, completed = 0, skipped = 0, errors = 0;
  await Promise.all(Array.from({ length: Math.min(workers, jobs.length) }, async () => {
    while (cursor < jobs.length) {
      const job = jobs[cursor++], file = sessionFile(dir, job);
      let session;
      if (fs.existsSync(file)) {
        session = read(file);
        if (!matchesSession(session, frozen, job)) throw new Error('Invalid resume evidence: ' + file);
        if (session.completed) skipped++;
        else {
          save(file + '.interrupted-' + crypto.randomUUID() + '.json', session, true);
          session = null;
        }
      }
      if (!session) session = await simulateSession(frozen, job, invoke, log, current => save(file, current));
      if (session.termination.reason === 'error') errors++;
      log(`[${++completed}/${jobs.length}] ${path.relative(dir, file)}: ${session.termination.reason}`);
    }
  }));
  const result = { run: dir, frozen_sha256: frozen.fingerprint, jobs: jobs.length, skipped, errors, num_workers: workers };
  save(path.join(dir, 'execution-' + crypto.randomUUID() + '.json'), { ...result, completed_at: new Date().toISOString() }, true);
  return result;
}
function unitsFor(frozen, scenario) {
  if (frozen.meaning_units.scenarios[scenario.title]) return frozen.meaning_units.scenarios[scenario.title];
  return scenario.source.ai_config.prompt_config.detection_areas.flatMap((kp, i) => {
    const match = /(?:Observation task|What to notice):\s*([\s\S]*?)\r?\n(?:Behavior task|Behavior):\s*([\s\S]*)$/.exec(kp);
    // Unstructured KPs have no defensible semantic split: copy the entire text into both components.
    return ['observation', 'behavior'].map((component, j) => ({ id: `X${i + 1}${j ? 'b' : 'o'}`, component,
      baseline_kps: [i + 1], text: match ? match[j + 1] : kp,
      split_mode: match ? 'explicit_labels' : 'unstructured_verbatim' }));
  });
}
function shuffled(values, seed) {
  let state = seed >>> 0;
  const result = [...values];
  for (let i = result.length - 1; i > 0; i--) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    const j = Math.floor((state / 0x100000000) * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}
function ngramOverlap(transcript, units) {
  const grams = (text, n) => {
    const words = text.toLowerCase().match(/[\p{L}\p{N}]+/gu) || [];
    return words.slice(0, Math.max(0, words.length - n + 1)).map((_, i) => words.slice(i, i + n).join(' '));
  };
  return Object.fromEntries([3, 4].map(n => {
    const reference = new Set(units.flatMap(unit => grams(unit.text, n)));
    const replies = transcript.filter(m => m.user_role === 'student').flatMap(m => grams(m.content, n));
    const matched = replies.filter(gram => reference.has(gram)).length;
    return [n, { matched, total: replies.length, fraction: replies.length ? matched / replies.length : null }];
  }));
}
function exportTranscripts(options) {
  const dir = runDir(options), frozen = read(path.join(dir, 'frozen.json')); validateFrozen(frozen);
  const jobs = jobsFor(frozen), units = {};
  for (const scenario of frozen.scenarios) if (!frozen.meaning_units.scenarios[scenario.title]) units[scenario.title] = unitsFor(frozen, scenario);
  const sessions = jobs.map(job => {
    const file = sessionFile(dir, job);
    if (!fs.existsSync(file)) throw new Error('Incomplete run; missing session: ' + file);
    const session = read(file);
    if (!session.completed || !matchesSession(session, frozen, job)) throw new Error('Incomplete or invalid session: ' + file);
    return { job, session, file };
  });
  const key = { frozen_sha256: frozen.fingerprint, seed: frozen.settings.blind_seed, order: [], sessions: {} };
  const overlap = { frozen_sha256: frozen.fingerprint,
    definition: 'Fraction of learner 3/4-gram occurrences found in any scenario unit; lowercase Unicode letter/number tokens, no cross-message or cross-unit grams.', arms: {} };
  const outputs = [];
  for (const [index, { job, session, file }] of shuffled(sessions, frozen.settings.blind_seed).entries()) {
    const counts = overlap.arms[job.arm.id] ||= { 3: { matched: 0, total: 0 }, 4: { matched: 0, total: 0 } };
    for (const [n, count] of Object.entries(ngramOverlap(session.transcript, unitsFor(frozen, job.scenario)))) {
      counts[n].matched += count.matched; counts[n].total += count.total;
      counts[n].fraction = counts[n].total ? counts[n].matched / counts[n].total : null;
    }
    const id = r.sha(['blind', frozen.settings.blind_seed, index]).slice(0, 16);
    key.order.push(id);
    key.sessions[id] = { session: path.relative(dir, file), arm: job.arm.id, scenario: job.scenario.title,
      persona: job.persona, repetition: job.rep, termination: session.termination };
    const text = ['# Post', session.post, '\n# Meaning units', ...unitsFor(frozen, job.scenario).map(unit =>
      `- [${unit.id}] ${unit.component === 'observation' ? 'What to notice' : 'Behavior'}: ${unit.text}`),
    '\n# Conversation', ...session.transcript.map(m => `${m.user_role === 'student' ? `[LEARNER id=${m.id}]` : '[TUTOR]'} ${m.content}`), ''].join('\n');
    outputs.push([path.join(dir, 'blind', id + '.md'), text]);
  }
  outputs.push([path.join(dir, 'holdout-units.json'), JSON.stringify(units, null, 2) + '\n'],
    [path.join(dir, 'blind-key.json'), JSON.stringify(key, null, 2) + '\n'],
    [path.join(dir, 'ngram-overlap.json'), JSON.stringify(overlap, null, 2) + '\n']);
  // Idempotent exports cannot silently remap already distributed opaque IDs.
  for (const [file, text] of outputs) if (fs.existsSync(file) && fs.readFileSync(file, 'utf8') !== text) throw new Error('Blind export drift: ' + file);
  for (const [file, text] of outputs) if (!fs.existsSync(file)) {
    fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, text, { flag: 'wx' });
  }
  return { run: dir, transcripts: sessions.length, key: path.join(dir, 'blind-key.json'), order: key.order };
}
async function main() {
  const [command, ...args] = process.argv.slice(2), options = {};
  const allowed = { freeze: ['run-id', 'arms', 'scenarios', 'personas', 'reps', 'num-workers'],
    run: ['run-id', 'arms', 'scenarios', 'personas', 'reps', 'num-workers'], 'export-transcripts': ['run-id'] };
  if (!allowed[command]) throw new Error('Use freeze, run, or export-transcripts with --run-id ID');
  for (let i = 0; i < args.length; i += 2) {
    const name = args[i].replace(/^--/, '');
    if (!args[i].startsWith('--') || !allowed[command].includes(name) || !args[i + 1] || args[i + 1].startsWith('--') || name in options) throw new Error('Expected supported --name value');
    options[name] = args[i + 1];
  }
  const result = await ({ freeze, run, 'export-transcripts': exportTranscripts }[command])(options);
  console.log(JSON.stringify(command === 'freeze' ? { run: runDir(options), fingerprint: result.fingerprint } : result));
  if (result.errors) process.exitCode = 1;
}
module.exports = { freeze, validateFrozen, run, simulateSession, simulatorMessages, plainCall, exportTranscripts, jobsFor, sessionFile, unitsFor, ngramOverlap };
if (require.main === module) main().catch(error => { console.error(error.message); process.exitCode = 1; });
