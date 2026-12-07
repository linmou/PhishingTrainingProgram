#!/usr/bin/env node
// Purpose: compare two tutor question prompts over frozen synthetic histories and one learner reply.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const r = require('./replay.cjs');
const { plainCall } = require('./simulate.cjs');
const { call: providerCall } = require('../../v1/runner.js');
const read = file => JSON.parse(fs.readFileSync(file, 'utf8'));
const clone = value => structuredClone(value);
const hashFile = file => r.sha(fs.readFileSync(file));
const now = () => new Date().toISOString();
const logProgress = message => process.stderr.write(message + '\n');
const COMMON = 'You are a child replying to the tutor. Give one natural, short reply using your stated prior knowledge and the visible conversation. You can notice facts visible in the post. Do not invent knowledge of facts or safety actions that neither your prior knowledge nor the conversation supplies. If you do not know, say so naturally. Output only your reply.';
function token(value) {
  if (typeof value !== 'string' || !/^[a-zA-Z0-9][a-zA-Z0-9_-]*$/.test(value)) throw new Error('Invalid identifier: ' + value);
  return value;
}
const runDir = options => path.join(r.EXP, 'raw/question-probe', token(options['run-id']));
function save(file, value, exclusive = false) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const data = JSON.stringify(value, null, 2) + '\n';
  if (exclusive) fs.writeFileSync(file, data, { flag: 'wx' });
  else {
    const temporary = file + '.' + crypto.randomUUID() + '.tmp';
    fs.writeFileSync(temporary, data, { flag: 'wx' }); fs.renameSync(temporary, file);
  }
}
function workersFor(options) {
  const workers = Number(options['num-workers'] ?? 1);
  if (!Number.isInteger(workers) || workers < 1) throw new Error('num-workers must be a positive integer');
  return workers;
}
function validateCases(cases, units, baseline) {
  if (!Array.isArray(cases) || cases.length !== 6 || new Set(cases.map(c => c.id)).size !== 6) throw new Error('Expected six distinct cases');
  for (const c of cases) {
    token(c.id);
    const available = units.scenarios[c.scenario], unit = available?.find(u => u.id === c.target_unit);
    if (!unit || unit.component !== c.target_component || !unit.baseline_kps.includes(c.target_kp)
      || !baseline.kps[c.scenario]?.[c.target_kp - 1]) throw new Error('Invalid target: ' + c.id);
    if (!c.selected_task?.trim() || !Array.isArray(c.history) || !c.history.length || c.history.at(-1).role !== 'student'
      || c.history.some(m => !['student', 'tutor'].includes(m.role) || typeof m.content !== 'string' || !m.content.trim())) throw new Error('Invalid anchor: ' + c.id);
    if (!Array.isArray(c.profiles) || c.profiles.length !== 2 || new Set(c.profiles.map(p => p.id)).size !== 2) throw new Error('Expected two profiles: ' + c.id);
    for (const p of c.profiles) {
      token(p.id);
      if (typeof p.card !== 'string' || !p.card.trim() || !Array.isArray(p.known_units)
        || new Set(p.known_units).size !== p.known_units.length || p.known_units.some(id => !available.some(u => u.id === id))) throw new Error('Invalid profile: ' + c.id);
    }
    for (const [ordinal, status] of Object.entries(c.item_statuses || {})) {
      if (!/^[1-9][0-9]*$/.test(ordinal) || !baseline.kps[c.scenario][Number(ordinal) - 1]
        || !['pending', 'partially_covered'].includes(status)
        || (status === 'partially_covered' && Number(ordinal) !== c.target_kp)) throw new Error('Invalid fixture status: ' + c.id);
    }
  }
}
function postText(scenario) {
  const room = scenario.source.room;
  const comments = Array.isArray(room.pre_populated_dialogue) ? room.pre_populated_dialogue : room.pre_populated_dialogue?.posts || [];
  return [scenario.title, room.description || '', 'Comments:', ...comments.map(c => `${c.user_name || c.author || c.role || 'Participant'}: ${c.message ?? c.content ?? c.text ?? ''}`)].join('\n');
}
function simulatorMessages(profile, post, history, question) {
  return [{ role: 'system', content: [COMMON, 'Prior knowledge:\n' + profile.card, 'Visible post:\n' + post].join('\n\n') },
    { role: 'user', content: [...history.map(m => `${m.role === 'student' ? 'You' : 'Tutor'}: ${m.content}`), 'Tutor: ' + question].join('\n') }];
}
function jobsFor(frozen) {
  return frozen.arms.flatMap(arm => frozen.cases.flatMap(c => c.profiles.flatMap(profile =>
    Array.from({ length: frozen.selection.reps }, (_, index) => ({ id: `${arm.id}--${c.id}--${profile.id}--${index + 1}`,
      arm, case: c, profile, rep: index + 1 })))));
}
async function freeze(options) {
  const file = path.join(runDir(options), 'frozen.json'); workersFor(options);
  if (fs.existsSync(file)) throw new Error('Refusing to overwrite frozen snapshot');
  const inputFile = path.join(r.EXP, 'raw/sim/layer-b-dev-01/frozen.json');
  const casesFile = path.join(r.EXP, 'question-probe-cases.json'), unitsFile = path.join(r.EXP, 'meaning-units.json');
  const input = read(inputFile), cases = read(casesFile).cases, units = read(unitsFile);
  const candidate = options.candidate ?? 'question-q1';
  if (!['question-q1', 'question-q2'].includes(candidate)) throw new Error('candidate must be question-q1 or question-q2');
  const arms = ['baseline', candidate].map(id => ({ id, arm: read(path.join(r.EXP, 'arms', id + '.json')) }));
  const comparable = arm => { const copy = clone(arm); delete copy.id; delete copy.tutor_prompt_edits; return copy; };
  if (r.sha(comparable(arms[0].arm)) !== r.sha(comparable(arms[1].arm)) || arms[0].arm.tutor_prompt_edits?.length
    || arms[1].arm.tutor_prompt_edits?.length !== 1 || arms[1].arm.tutor_prompt_edits[0].length !== 2
    || arms[1].arm.tutor_prompt_edits[0].some(s => typeof s !== 'string' || !s.trim())) throw new Error('Expected only one question prompt replacement');
  validateCases(cases, units, arms[0].arm);
  const scenarios = [...new Set(cases.map(c => c.scenario))].map(title => {
    const scenario = input.scenarios.find(s => s.title === title);
    if (!scenario) throw new Error('Missing frozen scenario: ' + title);
    return clone(scenario);
  });
  for (const arm of arms) {
    arm.settings = r.mirroredSettings(arm.arm);
    arm.rooms = await Promise.all(scenarios.map(s => r.reconstructRoom(s.source, arm.arm)));
  }
  const docs = ['QUESTION-PROBE.md', 'QUESTION-JUDGING.md', ...(candidate === 'question-q2' ? ['QUESTION-PROBE-Q2.md'] : [])];
  const paths = [inputFile, casesFile, unitsFile, ...docs.map(name => path.join(r.EXP, name)), ...arms.map(a => path.join(r.EXP, 'arms', a.id + '.json'))];
  const frozen = { version: 1, run_id: options['run-id'], frozen_at: now(), cases, meaning_units: units, scenarios, arms,
    analysis: { planned_probes: 72, scope: 'Question-design mechanism test with a shared teacher-selected target; not an end-to-end product evaluation.',
      changed_factor: 'One tutor prompt sentence replacement', classifier_calls: 0, stopping_rule: 'One tutor generation and one learner reply, including consolidation and question-free outputs.' },
    selection: { arms: arms.map(a => a.id), cases: cases.map(c => c.id), reps: 3, horizon: { tutor: 1, learner: 1 } },
    runtime: { node: process.version, typescript: require(path.join(r.ROOT, 'tutor-system/node_modules/typescript')).version },
    settings: { endpoint: r.endpoint(), simulator: { model: 'deepseek-v4.1-flash', temperature: 0.9, max_tokens: 300, enable_thinking: false },
      transport: { transport_attempts: 1, timeout_ms: 90000 }, simulator_common: COMMON },
    sources: [...r.sourceManifest({ files: [] }), ...paths.map(file => ({ path: path.relative(r.ROOT, file), sha256: hashFile(file) }))] };
  frozen.jobs = jobsFor(frozen).map(j => ({ id: j.id, arm: j.arm.id, case: j.case.id, profile: j.profile.id, rep: j.rep }));
  frozen.fingerprint = r.sha(frozen); save(file, frozen, true); return frozen;
}
function validateFrozen(frozen) {
  const copy = clone(frozen); delete copy.fingerprint;
  if (r.sha(copy) !== frozen.fingerprint) throw new Error('Frozen snapshot corruption');
  for (const source of frozen.sources) if (hashFile(path.join(r.ROOT, source.path)) !== source.sha256) throw new Error('Frozen source drift: ' + source.path);
  if (process.version !== frozen.runtime.node || require(path.join(r.ROOT, 'tutor-system/node_modules/typescript')).version !== frozen.runtime.typescript) throw new Error('Frozen runtime drift');
  const jobs = jobsFor(frozen).map(j => ({ id: j.id, arm: j.arm.id, case: j.case.id, profile: j.profile.id, rep: j.rep }));
  if (r.sha(jobs) !== r.sha(frozen.jobs) || jobs.length !== 72) throw new Error('Frozen cohort drift');
}
async function call(messages, kind, settings) { return kind === 'simulator' ? plainCall(messages, kind, settings) : providerCall(messages, kind, settings); }
async function probe(frozen, job, invoke = call, checkpoint = () => {}) {
  const scenarioIndex = frozen.scenarios.findIndex(s => s.title === job.case.scenario), scenario = frozen.scenarios[scenarioIndex];
  const source = clone(scenario.source), room = clone(job.arm.rooms[scenarioIndex]), studentId = 'question-probe-learner';
  const history = job.case.history.map((m, index) => ({ id: `anchor-${index}`, room_id: source.room.id,
    user_id: m.role === 'student' ? studentId : 'question-probe-tutor', user_role: m.role, content: m.content,
    created_at: new Date(Date.UTC(2000, 0, 1, 0, 0, index)).toISOString(), persona_id: null, persona_name: null, character: null, response_mode: 'tutoring' }));
  source.messages = history; source.tutor_decisions = [];
  room.system_prompt += '\n\nTEACHER-SELECTED TASK FOR THIS TURN\n' + job.case.selected_task;
  const items = r.canonicalItems(source.room.id, studentId, room.prompt_config.detection_areas);
  const result = { frozen_sha256: frozen.fingerprint, job_id: job.id, arm: job.arm.id, case_id: job.case.id,
    profile_id: job.profile.id, repetition: job.rep, started_at: now(), completed: false, calls: [], tutor: null, learner: null, error: null };
  let phase = 'tutor';
  const recordedCall = async (messages, kind, settings) => {
    const entry = { phase, kind, messages: clone(messages), settings: clone(settings), started_at: now() };
    result.calls.push(entry); checkpoint(result);
    try { entry.result = await invoke(messages, kind, settings); } catch (error) { entry.result = { error: error.message }; }
    entry.completed_at = now(); checkpoint(result); return entry.result;
  };
  try {
    for (const [ordinal, status] of Object.entries(job.case.item_statuses || {})) {
      const item = items[Number(ordinal) - 1];
      if (!item || !['pending', 'partially_covered'].includes(status)) throw new Error('Invalid fixture item status');
      item.status = status; item.understanding_level = status === 'pending' ? 'none' : 'basic';
    }
    result.items = clone(items);
    result.input = await r.tutorInput(source, history, history.at(-1)); checkpoint(result);
    result.tutor = await r.tutor(room, result.input, items, { arm: job.arm.arm, settings: job.arm.settings }, recordedCall);
    checkpoint(result);
    if (result.tutor.error || !result.tutor.parsed) throw new Error(result.tutor.error || 'Invalid tutor output');
    result.question = JSON.parse(result.tutor.calls.at(-1).result.text).response;
    phase = 'simulator';
    const generated = await recordedCall(simulatorMessages(job.profile, postText(scenario), job.case.history, result.question), 'simulator', r.runnerSettings(frozen.settings.simulator, frozen.settings.transport));
    result.learner = generated; checkpoint(result);
    if (generated.error) throw new Error(generated.error);
    if (typeof generated.text !== 'string' || !generated.text.trim() || generated.payload?.choices?.[0]?.finish_reason === 'length') throw new Error('Empty or truncated learner reply');
    result.answer = generated.text;
  } catch (error) { result.error = { phase, message: error.message }; }
  result.completed = true; result.completed_at = now(); checkpoint(result); return result;
}
function matches(result, frozen, job) {
  return result.frozen_sha256 === frozen.fingerprint && result.job_id === job.id && result.arm === job.arm.id
    && result.case_id === job.case.id && result.profile_id === job.profile.id && result.repetition === job.rep;
}
async function run(options, invoke = call, log = logProgress) {
  const dir = runDir(options), frozen = read(path.join(dir, 'frozen.json')); validateFrozen(frozen);
  if (options.candidate && options.candidate !== frozen.arms[1].id) throw new Error('Frozen candidate drift');
  if (invoke === call && r.endpoint() !== frozen.settings.endpoint) throw new Error('Frozen endpoint drift');
  const workers = workersFor(options), jobs = jobsFor(frozen); let cursor = 0, done = 0, skipped = 0, errors = 0;
  await Promise.all(Array.from({ length: Math.min(workers, jobs.length) }, async () => {
    while (cursor < jobs.length) {
      const job = jobs[cursor++], file = path.join(dir, 'jobs', job.id + '.json'); let result;
      if (fs.existsSync(file)) {
        result = read(file);
        if (!matches(result, frozen, job)) throw new Error('Invalid resume evidence: ' + job.id);
        if (result.completed) skipped++;
        else { save(file + '.interrupted-' + crypto.randomUUID() + '.json', result, true); result = null; }
      }
      if (!result) result = await probe(frozen, job, invoke, current => save(file, current));
      if (result.error) errors++;
      log(`[${++done}/${jobs.length}] ${job.id}: ${result.error ? result.error.phase + ' error' : 'complete'}`);
    }
  }));
  const summary = { frozen_sha256: frozen.fingerprint, jobs: jobs.length, skipped, errors, num_workers: workers, completed_at: now() };
  save(path.join(dir, 'execution-' + crypto.randomUUID() + '.json'), summary, true); return summary;
}
function exportTranscripts(options) {
  const dir = runDir(options), frozen = read(path.join(dir, 'frozen.json')); validateFrozen(frozen);
  const jobs = jobsFor(frozen), blind = [], fidelity = [], key = [], missing = [];
  // Random ordering and identifiers are generated once and reused on subsequent exports.
  const orderFile = path.join(dir, 'blind-order.json');
  let order;
  if (fs.existsSync(orderFile)) order = read(orderFile);
  else { order = jobs.map(j => ({ job_id: j.id, id: crypto.randomUUID() })).sort((a, b) => a.id.localeCompare(b.id)); save(orderFile, order, true); }
  if (order.length !== jobs.length || new Set(order.map(o => o.job_id)).size !== jobs.length || order.some(o => !jobs.some(j => j.id === o.job_id))) throw new Error('Blind cohort drift');
  for (const entry of order) {
    const job = jobs.find(j => j.id === entry.job_id), file = path.join(dir, 'jobs', job.id + '.json');
    if (!fs.existsSync(file)) { missing.push(entry.id); continue; }
    const result = read(file);
    if (!matches(result, frozen, job) || !result.completed) throw new Error('Incomplete or mismatched evidence: ' + job.id);
    const scenario = frozen.scenarios.find(s => s.title === job.case.scenario), unit = frozen.meaning_units.scenarios[scenario.title].find(u => u.id === job.case.target_unit);
    const transcript = { id: entry.id, post: postText(scenario), target_meaning: unit.text, target_component: unit.component,
      history: job.case.history, tutor_question: result.question ?? null, learner_reply: result.answer ?? null,
      availability: result.error ? 'generation_error' : 'complete' };
    blind.push(transcript); fidelity.push({ ...transcript, prior_knowledge: job.profile.card });
    key.push({ id: entry.id, job_id: job.id, arm: job.arm.id, case_id: job.case.id, profile_id: job.profile.id,
      known_units: job.profile.known_units, target_unit: unit.id, repetition: job.rep, error: result.error });
  }
  const output = path.join(dir, 'blind');
  save(path.join(output, 'blind-transcripts.json'), { transcripts: blind, missing });
  save(path.join(dir, 'fidelity-transcripts.json'), { transcripts: fidelity, missing });
  save(path.join(dir, 'blind-key.json'), { frozen_sha256: frozen.fingerprint, key });
  fs.writeFileSync(path.join(output, 'blind-transcripts.md'), blind.map(t => `## ${t.id}\n\nTarget meaning (${t.target_component}): ${t.target_meaning}\n\n${t.post}\n\n${t.history.map(m => `${m.role}: ${m.content}`).join('\n\n')}\n\nTutor: ${t.tutor_question ?? '[unavailable]'}\n\nLearner: ${t.learner_reply ?? '[unavailable]'}\n\nAvailability: ${t.availability}`).join('\n\n---\n\n') + '\n');
  return { output, exported: blind.length, missing: missing.length, errors: blind.filter(t => t.availability === 'generation_error').length };
}
async function main() {
  const [command, ...args] = process.argv.slice(2), options = {}, actions = { freeze, run, export: exportTranscripts };
  if (!actions[command]) throw new Error('Use freeze, run, or export');
  for (let i = 0; i < args.length; i += 2) {
    const key = args[i].replace(/^--/, '');
    if (!args[i].startsWith('--') || !['run-id', 'num-workers', ...(command === 'export' ? [] : ['candidate'])].includes(key) || !args[i + 1] || args[i + 1].startsWith('--') || key in options) throw new Error('Expected supported --name value');
    options[key] = args[i + 1];
  }
  const result = await actions[command](options);
  console.log(JSON.stringify(command === 'freeze' ? { run: runDir(options), fingerprint: result.fingerprint, jobs: result.jobs.length } : result));
  if (result.errors) process.exitCode = 1;
}
module.exports = { freeze, validateFrozen, validateCases, jobsFor, probe, run, exportTranscripts, simulatorMessages, runDir };
if (require.main === module) main().catch(error => { console.error(error.message); process.exitCode = 1; });
