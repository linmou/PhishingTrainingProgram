#!/usr/bin/env node
// Purpose: freeze and run the KP-version by prompt-alignment factorial through the Layer B production adapter.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const legacy = require('../2026-12-07-kp-overlap-cooperation/simulate.cjs');
const r = require('../2026-12-07-kp-overlap-cooperation/replay.cjs');
const { call: providerCall } = require('../../v1/runner.js');
const { save, limiter, journalCall, seededSimulatorCall } = require('./transport.cjs');
const round2 = require('./round2.cjs');
const jev = require('./jev.cjs');
const EXP = __dirname;
const CASES = path.resolve(r.ROOT, '../kp-refinement-effect/evals/promptfoo/tutor-classifier-agreement/2026-12-09-kp-refinement-effect/raw/cases.json');
const read = file => JSON.parse(fs.readFileSync(file, 'utf8'));
const hashFile = file => r.sha(fs.readFileSync(file));
const ARMS = ['v2-current', 'v3-current', 'v2-aligned', 'v3-aligned'];
// Switch-based arms (rounds 2+); they share the round-2 freeze path and default seeds.
const R2_ARMS = ['r2-al-gate', 'r2-cur-gate', 'r2-al-hybrid', 'r2-al-quorum', 'r3-al-hybrid-gate', 'c-v2-current', 'c-al-gate', 'c-al-hybrid-gate',
  'l2-qwen-v32', 'l2-qwen-v32cls', 'l2-al-unan', 'c2-l2-al-unan', 'l2-jev-v32', 'l2-hybrid-v32', 'c2-v2-current', 'c2-l2-qwen-v32', 'c2-l2-qwen-v32cls', 'c2-l2-jev-v32', 'c2-l2-hybrid-v32', 'f-generous', 'f-strict'];
const TITLES = ['Location Sharing', 'Movie Meetup', 'Account Security'];
function positive(value, name) {
  const n = Number(value); if (!Number.isInteger(n) || n < 1) throw new Error(name + ' must be a positive integer'); return n;
}
function runDir(id) {
  if (typeof id !== 'string' || !/^[a-zA-Z0-9][a-zA-Z0-9_-]*$/.test(id)) throw new Error('Invalid run-id');
  return path.join(EXP, 'raw/sim', id);
}
function fingerprint(frozen) { const copy = { ...frozen }; delete copy.fingerprint; return r.sha(copy); }
async function freeze(options) {
  const dir = runDir(options['run-id']), output = path.join(dir, 'frozen.json');
  if (fs.existsSync(output)) throw new Error('Refusing to overwrite frozen snapshot');
  const selectedArms = options.arms ? options.arms.split(',') : ARMS;
  if (!selectedArms.length || new Set(selectedArms).size !== selectedArms.length || selectedArms.some(a => ![...ARMS, ...R2_ARMS].includes(a))) throw new Error('Invalid arms');
  const isRound2 = selectedArms.some(a => R2_ARMS.includes(a));
  if (isRound2 && selectedArms.some(a => !R2_ARMS.includes(a))) throw new Error('Do not mix rounds');
  const personasFile = path.join(r.EXP, 'personas.json'), personas = read(personasFile);
  const selectedPersonas = options.personas ? options.personas.split(',') : personas.personas.map(p => p.id);
  if (!selectedPersonas.length || new Set(selectedPersonas).size !== selectedPersonas.length || selectedPersonas.some(id => !personas.personas.some(p => p.id === id))) throw new Error('Invalid personas');
  const reps = positive(options.reps ?? 3, 'reps');
  positive(options['num-workers'] ?? 200, 'num-workers');
  const casesFile = path.resolve(options.cases || CASES), cases = read(casesFile).refined;
  const inputFile = path.join(r.EXP, 'raw/production-nov-phishing.json'), production = read(inputFile);
  const publicFile = path.join(EXP, 'public-posts.json'), publicPosts = read(publicFile);
  const scenarios = TITLES.map(title => {
    const c = cases.find(c => c.source.scenario.startsWith(title));
    if (!c) throw new Error('Missing scenario case: ' + title);
    const original = production.rooms.find(s => s.room.id === c.room.id);
    if (!original) throw new Error('Missing room configuration: ' + c.room.id);
    const room = { ...structuredClone(original.room), ...c.room };
    const visible = publicPosts.scenarios[title];
    if (!visible?.image_description) throw new Error('Missing reviewed public image description: ' + title);
    if (visible.description !== c.room.description || hashFile(visible.image_path) !== visible.image_sha256) throw new Error('Public post provenance drift: ' + title);
    room.description = 'Visible poster: ' + visible.poster + '\n' + c.room.description + '\n\nVisible image (reviewed transcription):\n' + visible.image_description;
    return { title, slug: title.toLowerCase().replace(/ /g, '-'), holdout: false,
      source: { room, ai_config: structuredClone(original.ai_config), messages: [], tutor_decisions: [] },
      public_image: visible };
  });
  const snapshot = r.edgeSnapshot(), arms = [], artifacts = [personasFile, casesFile, inputFile, publicFile,
    path.join(EXP, 'meaning-units-v3.json'), path.join(EXP, 'meaning-units-v3.2.json'), __filename, path.join(EXP, 'transport.cjs'),
    path.join(EXP, 'round2.cjs'), path.join(EXP, 'jev.cjs'), ...scenarios.map(s => s.public_image.image_path)];
  for (const id of selectedArms) {
    const armFile = path.join(EXP, 'arms', id + '.json'), arm = read(armFile);
    const inventoryFile = path.join(EXP, arm.inventory_file), inventory = read(inventoryFile);
    const promptFile = path.join(EXP, arm.prompt_file), prompt = read(promptFile);
    let tutorSource = fs.readFileSync(path.join(r.ROOT, 'tutor-system/src/services/prompts/activeTutorAgentPrompt.ts'), 'utf8');
    for (const [before, after] of prompt.tutor_prompt_edits) {
      if (tutorSource.split(before).length !== 2) throw new Error('Tutor source patch drift');
      tutorSource = tutorSource.replace(before, after);
    }
    if (r.sha(tutorSource) !== prompt.tutor_source_sha256) throw new Error('Tutor source drift');
    if (inventory.version !== arm.kp_version || (!isRound2 && arm.prompt_variant !== id.split('-')[1])) throw new Error('Arm factor mismatch');
    Object.assign(arm, round2.switches(arm));
    const kps = Object.fromEntries(TITLES.map(title => {
      const scenario = inventory.scenarios.find(s => s.name.startsWith(title));
      if (!scenario) throw new Error('Missing inventory scenario: ' + title);
      return [title, scenario.points.map(p => p.text)];
    }));
    Object.assign(arm, { kps, tutor_prompt_edits: prompt.tutor_prompt_edits });
    let edge = structuredClone(snapshot);
    const classifier = edge.files.find(f => f.name === 'src/services/learningAnalysisPrompt.ts');
    if (!classifier || r.sha(prompt.classifier_source) !== prompt.classifier_source_sha256) throw new Error('Invalid classifier bundle');
    classifier.content = prompt.classifier_source;
    if (arm.quorum === 'repair') edge = round2.quorumSnapshot(edge);
    if (arm.vote_retry === 'on') edge = round2.voteRetrySnapshot(edge);
    let thresholds = null;
    if (arm.classifier_mode === 'hybrid' || arm.classifier_mode === 'jev') {
      const v32 = arm.jev_rules === 'v3.2';
      const thresholdFile = path.join(EXP, v32 ? 'jev-thresholds-v32.json' : 'hybrid-thresholds.json');
      thresholds = read(thresholdFile); artifacts.push(thresholdFile);
      if (thresholds.status === 'blocked') {
        if (options.mode !== 'dry-run') throw new Error('Hybrid calibration blocked: ' + thresholds.blocker);
        thresholds = { purpose: 'Synthetic thresholds for zero-cost transport verification only.', T_high: 0.9, T_low: 0.1, T_cov: 0.9, T_part: 0.1,
          jev_model_version: 'mock-jev', endpoint: 'https://mock.invalid/v1/systemone', mocked: true };
      }
      if (v32) {
        round2.jevState(0, thresholds);
        if (!thresholds.mocked && (thresholds.standard !== 'v3.2' || thresholds.status !== 'calibrated')) throw new Error('Uncalibrated v3.2 thresholds');
      } else if (!(thresholds.T_low >= 0 && thresholds.T_low < thresholds.T_high && thresholds.T_high <= 1)) throw new Error('Invalid frozen hybrid thresholds');
    }
    const settings = r.mirroredSettings(arm);
    if (settings.classifier.trials !== 3 || arm.tutor_model !== 'qwen3.8-flash' || arm.classifier_model !== 'qwen3.8-flash') throw new Error('Model or three-vote contract drift');
    arms.push({ id, arm, settings, kp_version: arm.kp_version, prompt_variant: arm.prompt_variant,
      switches: round2.switches(arm), switches_sha256: r.sha(round2.switches(arm)), hybrid_thresholds: thresholds,
      adapter_snapshot_sha256: r.sha(edge),
      prompt_hashes: { bundle: hashFile(promptFile), classifier: prompt.classifier_source_sha256,
        tutor_source: prompt.tutor_source_sha256, tutor_edits: r.sha(prompt.tutor_prompt_edits) },
      inventory_sha256: hashFile(inventoryFile), edge_snapshot: edge,
      rooms: await Promise.all(scenarios.map(s => r.reconstructRoom(s.source, arm))) });
    artifacts.push(armFile, inventoryFile, promptFile);
  }
  const gateFile = path.join(EXP, 'prompts/gate.json');
  if (isRound2) artifacts.push(gateFile);
  const frozen = { version: 3, run_id: options['run-id'], frozen_at: new Date().toISOString(),
    mode: options.mode || 'live', runtime: { node: process.version }, round: isRound2 ? 2 : 1,
    ...(isRound2 ? { gate: read(gateFile), gate_sha256: hashFile(gateFile),
      // --seed-base gives a confirmation batch fresh simulator seeds; default keeps round-2 pairing.
      repetition_seeds: Array.from({ length: reps }, (_, i) => positive(options['seed-base'] ?? 2026121100, 'seed-base') + i * 100) } : {}),
    selection: { arms: selectedArms, scenarios: 'dev', personas: selectedPersonas, reps }, personas,
    settings: { endpoint: r.endpoint(), max_learner_turns: 14, blind_seed: 20261210,
      simulator: { model: 'deepseek-v4.1-flash', temperature: 0.9, max_tokens: 300, enable_thinking: false },
      transport: { transport_attempts: 1, timeout_ms: 90000 }, retry: { max_attempts: 6, base_ms: 1000, cap_ms: 30000, jitter: 'uniform half-to-full' } },
    scenarios, arms, edge_snapshot: snapshot, meaning_units: { ...read(path.join(EXP, 'meaning-units-v3.json')),
      ...read(path.join(EXP, 'meaning-units-v3.2.json')) },
    sources: r.sourceManifest(snapshot), artifacts: [...new Set(artifacts)].map(file => ({ path: file, sha256: hashFile(file) })),
    stop_policy: isRound2 ? 'Stop on accepted consolidation or 14 learner turns. Gate-on blocks open-KP consolidation, regenerates at most twice, then records continuation; retain visible final response for independent annotation.'
      : 'Stop on declared consolidation; retain exact final visible response and require independent visible-action annotation.' };
  frozen.fingerprint = fingerprint(frozen); save(output, frozen); return frozen;
}
function validateFrozen(frozen) {
  if (fingerprint(frozen) !== frozen.fingerprint) throw new Error('Frozen snapshot corruption');
  if (frozen.runtime.node !== process.version) throw new Error('Frozen runtime drift');
  for (const entry of [...frozen.artifacts, ...frozen.sources]) {
    const file = path.resolve(r.ROOT, entry.path);
    if (hashFile(file) !== entry.sha256) throw new Error('Frozen source drift: ' + entry.path);
  }
}
async function liveCall(messages, kind, settings) {
  if (kind === 'jev') return jev.callJev(messages, kind, settings);
  if (kind === 'simulator' && settings.seed !== undefined) return seededSimulatorCall(messages, kind, settings);
  return kind === 'simulator' ? legacy.plainCall(messages, kind, settings) : providerCall(messages, kind, settings);
}
function fakeCall(messages, kind) {
  if (kind === 'jev') return Promise.resolve({ payload: { model: 'mock-jev', answers: Object.fromEntries(Object.keys(messages.questions).map((key, i) => [key, { noul: [0.99, 0.01, 0.5][i % 3] }])) }, attempts: [{ status: 200, mocked: true }] });
  let value;
  if (kind === 'simulator') value = messages[1].content ? 'I can now explain the detail.' : 'I can see a detail in the post.';
  else if (messages[1].content.startsWith('{')) {
    const scope = JSON.parse(messages[1].content);
    value = JSON.stringify({ explanation: 'Fabricated events for zero-cost verification.',
      events: scope.message?.content === 'I can now explain the detail.' ? scope.items.map(item => ({ item_id: item.id,
        kind: 'demonstrated_understanding', evidence_type: 'explanation', evidence_message_id: scope.evidence_message_id,
        evidence_quote: scope.message.content, explanation: 'Fabricated complete evidence.' })) : [] });
  }
  else value = JSON.stringify({ reason: 'Fabricated decision for transport verification.', decision: { guard_mode: false, instruction: 'consolidation' }, response: 'Thanks for sharing your idea.' });
  return Promise.resolve({ text: value, payload: { choices: [{ finish_reason: 'stop', message: { content: value } }], usage: { prompt_tokens: 0, completion_tokens: 0 } }, attempts: [{ status: 200, mocked: true }] });
}
async function run(options, invoke, log = text => process.stderr.write(text + '\n')) {
  const dir = runDir(options['run-id']), frozen = read(path.join(dir, 'frozen.json')); validateFrozen(frozen);
  if (!invoke) {
    if (options.mode === 'dry-run' && frozen.mode === 'dry-run') invoke = fakeCall;
    else if (options.live === 'true' && frozen.mode === 'live') {
      if (r.endpoint() !== frozen.settings.endpoint) throw new Error('Frozen endpoint drift');
      invoke = liveCall;
    } else throw new Error('Use dry-run or explicitly --live true for an approved live run');
  }
  const workers = positive(options['num-workers'] ?? 200, 'num-workers'), limit = limiter(workers), jobs = legacy.jobsFor(frozen);
  let cursor = 0, completed = 0, skipped = 0, errors = 0;
  // One coordinator process owns a run directory; num-workers bounds its actual requests.
    await Promise.all(Array.from({ length: Math.min(workers, jobs.length) }, async () => {
      while (cursor < jobs.length) {
        const job = jobs[cursor++], file = legacy.sessionFile(dir, job);
        let session = fs.existsSync(file) ? read(file) : null;
        if (session && (session.frozen_sha256 !== frozen.fingerprint || session.arm !== job.arm.id || session.scenario !== job.scenario.title || session.persona !== job.persona || session.repetition !== job.rep)) throw new Error('Session receipt identity drift');
        if (session?.completed) skipped++;
        else {
          const identity = { frozen: frozen.fingerprint, arm: job.arm.id, scenario: job.scenario.title, persona: job.persona, repetition: job.rep };
          const recorded = journalCall(file + '.calls.json', identity, invoke, limit);
          const checkpoint = value => {
            value.kp_version = job.arm.kp_version; value.prompt_variant = job.arm.prompt_variant;
            value.prompt_hashes = job.arm.prompt_hashes; value.mode = frozen.mode;
            Object.assign(value, round2.switches(job.arm.arm));
            value.switches_sha256 = job.arm.switches_sha256; value.adapter_snapshot_sha256 = job.arm.adapter_snapshot_sha256;
            value.gate_sha256 = frozen.gate_sha256 ?? null;
            value.hybrid_thresholds_sha256 = job.arm.hybrid_thresholds ? r.sha(job.arm.hybrid_thresholds) : null;
            const final = value.transcript.filter(m => m.user_role === 'tutor').at(-1);
            value.visible_final_action = final ? { message_id: final.id, text: final.content, annotation: null } : null;
            value.declared_consolidation = value.termination?.reason === 'consolidation';
            save(file, value);
          };
          const simulateSession = frozen.round === 2 ? round2.simulateSession : legacy.simulateSession;
          session = await simulateSession({ ...frozen, edge_snapshot: job.arm.edge_snapshot }, job, recorded, () => {}, checkpoint);
        }
        if (session.termination.reason === 'error') errors++;
        log(`[${++completed}/${jobs.length}] ${job.arm.id}/${job.scenario.slug}/${job.persona}-rep${job.rep}: ${session.termination.reason}`);
      }
    }));
    const result = { run: dir, frozen_sha256: frozen.fingerprint, mode: frozen.mode, jobs: jobs.length, skipped, errors,
      num_workers: workers, peak_provider_concurrency: limit.peak(), completed_at: new Date().toISOString() };
    save(path.join(dir, 'execution-' + crypto.randomUUID() + '.json'), result); return result;
}
async function main() {
  const [command, ...args] = process.argv.slice(2), options = {};
  const allowed = { freeze: ['run-id', 'arms', 'personas', 'reps', 'cases', 'num-workers', 'seed-base'], run: ['run-id', 'num-workers', 'live'],
    'dry-run': ['run-id', 'num-workers', 'arms', 'personas', 'reps', 'seed-base'] };
  if (!allowed[command] || args.length % 2) throw new Error('Use freeze, run, or dry-run with --name value pairs');
  for (let i = 0; i < args.length; i += 2) {
    const name = args[i].slice(2);
    if (!args[i].startsWith('--') || !allowed[command].includes(name) || name in options || !args[i + 1]) throw new Error('Unsupported/duplicate option');
    options[name] = args[i + 1];
  }
  let result;
  if (command === 'freeze') { const f = await freeze(options); result = { run: runDir(options['run-id']), fingerprint: f.fingerprint, jobs: legacy.jobsFor(f).length }; }
  else if (command === 'dry-run') {
    // A network tripwire makes accidental transport fallback fail before any I/O.
    global.fetch = async () => { throw new Error('Network disabled in dry-run'); };
    options.mode = 'dry-run';
    if (!fs.existsSync(path.join(runDir(options['run-id']), 'frozen.json'))) await freeze(options);
    result = await run(options);
  } else result = await run(options);
  console.log(JSON.stringify(result)); if (result.errors) process.exitCode = 1;
}
module.exports = { EXP, ARMS, R2_ARMS, TITLES, freeze, validateFrozen, run, runDir, fakeCall, fingerprint };
if (require.main === module) main().catch(error => { console.error(error.stack); process.exitCode = 1; });
