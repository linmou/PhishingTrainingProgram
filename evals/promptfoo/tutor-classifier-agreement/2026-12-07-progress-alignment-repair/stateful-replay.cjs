#!/usr/bin/env node
// Purpose: replay frozen chronological classifier sequences through the real handler and progress reducer.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const legacy = require('../2026-12-07-kp-overlap-cooperation/replay.cjs');
const { loadProduction } = require('../../learning-progress-analyzer/evaluate.cjs');
const { call: providerCall } = require('../../v1/runner.js');
const EXP = __dirname, ROOT = path.resolve(EXP, '../../../..');
const { sha } = legacy;
const ARMS = ['baseline', 'candidate'];
const EVENTS = ['no_change', 'initial_signal', 'demonstrated_understanding', 'post_repair_signal', 'spontaneous_transfer', 'contradiction'];
const PAIRS = { pending: 'none', partially_covered: 'basic', covered: 'good', needs_review: 'basic' };
const read = file => JSON.parse(fs.readFileSync(file, 'utf8'));
const pair = item => ({ status: item.status, understanding_level: item.understanding_level });
function rawPath(file) {
  const resolved = path.resolve(file);
  if (!resolved.startsWith(path.join(EXP, 'raw') + path.sep)) throw new Error('Evidence must be inside experiment raw/');
  return resolved;
}
function save(file, value) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(value, null, 2) + '\n', { flag: 'wx' });
}
function fingerprint(value) { const copy = { ...value }; delete copy.fingerprint; return sha(copy); }
function receiptHash(value) { const copy = { ...value }; delete copy.receipt_sha256; return sha(copy); }
function exactItems(rows, ids) {
  return Array.isArray(rows) && rows.length === ids.length && new Set(rows.map(r => r.item_id)).size === ids.length && rows.every(r => ids.includes(r.item_id));
}
function validateCases(document, revisions) {
  const cases = document.cases;
  if (!Array.isArray(cases) || !cases.length) throw new Error('Empty stateful case inventory');
  const seen = new Set();
  for (const c of cases) {
    if (!/^[a-zA-Z0-9_-]+$/.test(c.id) || seen.has(c.id)) throw new Error('Unsafe or duplicate case ID');
    seen.add(c.id);
    if (!c.assessed_student_id || c.actors?.student !== c.assessed_student_id || !c.scenario_name || !c.scenario_post) throw new Error('Missing actor/scenario identity');
    const inventory = revisions.scenarios.find(s => s.name === c.scenario_name);
    if (!inventory || sha(c.inventory) !== sha(inventory.points.map(p => ({ id: p.id, text: p.after })))) throw new Error('Full revised inventory mismatch');
    const ids = c.inventory.map(i => i.id);
    if (new Set(ids).size !== ids.length || !exactItems(c.initial_progress, ids) || c.initial_progress.some(p => PAIRS[p.status] !== p.understanding_level)) throw new Error('Invalid initial progress');
    if (!Array.isArray(c.messages) || new Set(c.messages.map(m => m.id)).size !== c.messages.length || c.messages.some(m => !/^[a-zA-Z0-9_-]+$/.test(m.id) || !Object.values(c.actors).includes(m.actor_id) || !['user', 'assistant'].includes(m.role) || typeof m.text !== 'string' || (m.actor_id === c.actors.tutor) !== (m.role === 'assistant'))) throw new Error('Invalid message attribution');
    if (!Array.isArray(c.turns) || !c.turns.length) throw new Error('Empty turn inventory');
    let previous = -1;
    for (const turn of c.turns) {
      const index = c.messages.findIndex(m => m.id === turn.source_message_id);
      if (index <= previous || c.messages[index]?.actor_id !== c.assessed_student_id || sha(turn.visible_message_ids) !== sha(c.messages.slice(0, index + 1).map(m => m.id))) throw new Error('Turns must contain exact chronological history through assessed learner message');
      previous = index;
      if (!exactItems(turn.expected_events, ids) || !exactItems(turn.expected_progress, ids) || !turn.rationale || turn.expected_progress.some(p => PAIRS[p.status] !== p.understanding_level) || turn.expected_events.some(e => !EVENTS.includes(e.kind) || !Array.isArray(e.source_evidence_message_ids) || e.source_evidence_message_ids.some(id => !c.messages.slice(0, index + 1).some(m => m.id === id && m.actor_id === c.assessed_student_id)))) throw new Error('Invalid complete gold labels');
    }
    if (sha(c.turns.map(t => t.source_message_id)) !== sha(c.messages.filter(m => m.actor_id === c.assessed_student_id).map(m => m.id))) throw new Error('Every assessed learner message requires a turn');
  }
  return cases;
}
function inputCase(c) {
  return { id: c.id, scenario_name: c.scenario_name, scenario_post: c.scenario_post, assessed_student_id: c.assessed_student_id,
    actors: { student: c.actors.student, peer: c.actors.peer, tutor: c.actors.tutor },
    inventory: c.inventory.map(i => ({ id: i.id, text: i.text })), initial_progress: c.initial_progress.map(p => ({ item_id: p.item_id, ...pair(p) })),
    messages: c.messages.map(m => ({ id: m.id, actor_id: m.actor_id, role: m.role, text: m.text })),
    turns: c.turns.map(t => ({ source_message_id: t.source_message_id, visible_message_ids: [...t.visible_message_ids] })) };
}
function initialItems(c) {
  return legacy.canonicalItems(c.id, c.assessed_student_id, c.inventory.map(i => i.text)).map((item, index) => ({ ...item, ...pair(c.initial_progress.find(p => p.item_id === c.inventory[index].id)) }));
}
function scopeFor(c, turn, items) {
  const history = turn.visible_message_ids.map(id => c.messages.find(m => m.id === id)).map(m => ({ id: m.id, user_id: m.actor_id, user_role: m.role === 'assistant' ? 'ai' : 'student', content: m.text }));
  const room = { id: c.id, practice_type: 'phishing', scenario_config: { name: c.scenario_name, post: c.scenario_post },
    pre_populated_dialogue: [{ role: 'scenario', user_name: c.scenario_name, message: c.scenario_post }] };
  return legacy.classifierScope({ room }, history, history.at(-1), structuredClone(items));
}
function freeze(options) {
  const sourceFile = rawPath(options['prompt-frozen']), source = read(sourceFile);
  if (fingerprint(source) !== source.fingerprint || !ARMS.every(a => source.arms?.[a]?.files?.length)) throw new Error('Invalid prompt bundle fingerprint/arms');
  if (source.settings?.classifier?.trials !== 3 || !source.settings.endpoint) throw new Error('Expected frozen production three-vote settings and endpoint');
  const casesFile = path.resolve(options.cases), revisionsFile = path.join(EXP, '../2026-12-07-kp-overlap-cooperation/KNOWLEDGE-POINT-REVISIONS.json');
  const document = read(casesFile), cases = validateCases(document, read(revisionsFile));
  const out = rawPath(options.out);
  if (path.dirname(out) === path.dirname(sourceFile)) throw new Error('Stateful run needs its own evidence directory');
  const files = [__filename, path.join(EXP, 'stateful-replay.test.cjs'), path.join(EXP, '../2026-12-07-kp-overlap-cooperation/replay.cjs'), path.join(EXP, '../../learning-progress-analyzer/evaluate.cjs'), path.join(EXP, '../../v1/runner.js'), path.join(EXP, '../../v1/product-adapter.js'), path.join(EXP, 'STATEFUL-PLAN.md'), path.join(EXP, 'STATEFUL-REVIEW.md'), revisionsFile];
  const frozen = { version: 1, created_at: new Date().toISOString(), runtime: process.version,
    prompt_source: { path: sourceFile, sha256: sha(fs.readFileSync(sourceFile)), fingerprint: source.fingerprint, source_commit: source.source_commit, baseline_prompt_commit: source.baseline_prompt_commit },
    case_source: { path: casesFile, sha256: sha(fs.readFileSync(casesFile)) },
    sources: files.map(file => ({ path: file, sha256: sha(fs.readFileSync(file)) })), settings: source.settings, arms: source.arms,
    arm_hashes: Object.fromEntries(ARMS.map(a => [a, sha(source.arms[a])])), inventory_sha256: sha(cases.map(c => c.inventory)),
    cases: cases.map(inputCase), gold: cases.map(c => ({ id: c.id, turns: c.turns.map(t => ({ source_message_id: t.source_message_id, expected_events: t.expected_events, expected_progress: t.expected_progress, rationale: t.rationale })) })),
    provenance: document.provenance, failure_policy: 'skip_dependent_after_failed_turn',
    limitations: ['Scripted synthetic regression, not pristine prompt-blind holdout or observed learner conversation.', 'Scenario post is supplied as attributed room_setup context through the normal phishing handler.', 'Actual three-vote handler and production reducer execute locally; hosted database persistence is intercepted.', 'Classifier errors make later state uncertain; dependent turns are skipped and remain in all planned denominators.', 'Classification event identity is scored before reducer disposition; no-op wrong events remain errors.', 'Passing this diagnostic does not establish production acceptance or accuracy on all scenarios.'] };
  frozen.fingerprint = fingerprint(frozen); save(out, frozen);
  return { frozen: out, fingerprint: frozen.fingerprint, sequences: cases.length, turns: cases.reduce((n, c) => n + c.turns.length, 0), arm_hashes: frozen.arm_hashes, settings: frozen.settings };
}
function validateFrozen(frozen) {
  if (fingerprint(frozen) !== frozen.fingerprint) throw new Error('Frozen fingerprint mismatch');
  if (frozen.runtime !== process.version) throw new Error('Frozen Node runtime drift');
  for (const file of [frozen.prompt_source, frozen.case_source, ...frozen.sources]) if (sha(fs.readFileSync(file.path)) !== file.sha256) throw new Error('Frozen artifact drift: ' + file.path);
}
function eventLabels(events, items) { return items.map(item => events.find(e => e.item_id === item.id)?.kind || 'no_change'); }
function memberLabels(classification, items) {
  const finalAudits = new Map();
  for (const audit of classification.audits) if (!finalAudits.has(audit.p_request_id) || finalAudits.get(audit.p_request_id).p_attempt_ordinal < audit.p_attempt_ordinal) finalAudits.set(audit.p_request_id, audit);
  return [...finalAudits.values()].map(audit => {
    try { return audit.p_validation_outcome === 'valid' ? eventLabels(JSON.parse(audit.p_raw_response.choices[0].message.content).events, items) : items.map(() => 'error'); }
    catch { return items.map(() => 'error'); }
  });
}
async function executeTurn(frozen, c, turn, arm, repetition, items, call, edge) {
  const started_at = new Date().toISOString(), scope = scopeFor(c, turn, items), provider_io = [];
  const classification = await legacy.classify(edge, scope, frozen.settings.classifier, frozen.settings.transport, async (messages, kind, settings) => {
    const request = { model: settings.model, messages, temperature: settings.target_temperature, max_tokens: settings.target_max_tokens, enable_thinking: settings.target_enable_thinking, response_format: frozen.settings.classifier.response_format };
    const io = { started_at: new Date().toISOString(), request, settings: structuredClone(settings) }; provider_io.push(io);
    try {
      const result = await call(messages, kind, settings); io.result = result;
      if (result.request && sha(result.request) !== sha(request)) return { ...result, error: 'Provider request differs from frozen production settings' };
      return result;
    } catch (error) { io.error = String(error.message || error); return { error: io.error, text: '', payload: null }; }
    finally { io.completed_at = new Date().toISOString(); }
  });
  const request_fidelity = sha(classification.calls.map(call => sha(call.request)).sort()) === sha(provider_io.map(io => sha(io.request)).sort());
  const executionError = classification.error || (!request_fidelity ? 'HANDLER_REQUEST_SETTINGS_DRIFT' : null);
  const members = memberLabels(classification, items);
  // The production handler rejects ineligible events before its majority vote. Preserve a separate
  // raw-vote diagnostic so an incorrect no-op event cannot receive semantic credit for that filter.
  const events = executionError ? items.map(() => 'error') : items.map((_, i) => EVENTS.find(kind => members.filter(vote => vote[i] === kind).length >= 2) || 'no_change');
  const applied_events = executionError ? items.map(() => 'error') : eventLabels(classification.applied.events, items);
  const transitions = executionError ? [] : items.map((item, i) => ({ item_id: item.id, event: applied_events[i], ...edge.applyLearningEvent(item, applied_events[i]) }));
  const error = executionError || (transitions.some(t => t.disposition === 'reject') ? 'REDUCER_REJECTED' : null);
  const after = error ? structuredClone(items) : items.map((item, i) => ({ ...item, ...transitions[i].next }));
  const receipt = { fingerprint: frozen.fingerprint, case_id: c.id, source_message_id: turn.source_message_id, arm, repetition, started_at, completed_at: new Date().toISOString(), complete: true,
    status: error ? 'failed' : 'ok', state_uncertain: Boolean(error), error, request_fidelity, scope, before: structuredClone(items), after, events, event_view: 'raw_vote_majority_diagnostic', applied_events, transitions, members, classification, provider_io };
  receipt.receipt_sha256 = receiptHash(receipt); return receipt;
}
function receiptIdentity(receipt, frozen, c, turn, arm, repetition, before) {
  if (receipt.fingerprint !== frozen.fingerprint || receipt.case_id !== c.id || receipt.source_message_id !== turn.source_message_id || receipt.arm !== arm || receipt.repetition !== repetition || !receipt.complete || !['ok', 'failed', 'skipped_dependency'].includes(receipt.status) || (before && sha(receipt.before) !== sha(before))) throw new Error('Receipt identity/state chain mismatch');
  if (receipt.receipt_sha256 !== receiptHash(receipt)) throw new Error('Receipt content hash mismatch');
}
async function executeSequence(frozen, c, arm, repetition, call, hooks = {}) {
  const edge = loadProduction(frozen.arms[arm]);
  let items = initialItems(c), blockedBy = null;
  const receipts = [];
  for (const turn of c.turns) {
    let receipt = hooks.load?.(turn);
    if (receipt) {
      receiptIdentity(receipt, frozen, c, turn, arm, repetition, items);
      if ((receipt.status === 'skipped_dependency') !== Boolean(blockedBy)) throw new Error('Resume dependency uncertainty mismatch');
    } else {
      receipt = blockedBy ? { fingerprint: frozen.fingerprint, case_id: c.id, source_message_id: turn.source_message_id, arm, repetition, complete: true,
        completed_at: new Date().toISOString(), status: 'skipped_dependency', state_uncertain: true, blocked_by: blockedBy, before: structuredClone(items), after: structuredClone(items), events: items.map(() => 'skipped'), provider_io: [] }
        : await executeTurn(frozen, c, turn, arm, repetition, items, call, edge);
      receipt.receipt_sha256 = receiptHash(receipt);
      hooks.save?.(turn, receipt);
    }
    if (receipt.status !== 'ok') blockedBy ||= turn.source_message_id;
    items = structuredClone(receipt.after); receipts.push(receipt); hooks.progress?.(receipt);
  }
  return receipts;
}
function manifestFor(frozen) { return { fingerprint: frozen.fingerprint, repetitions: 3, arms: ARMS, failure_policy: frozen.failure_policy }; }
async function run(options, call = providerCall, log = line => process.stderr.write(line + '\n')) {
  const file = rawPath(options.frozen), frozen = read(file); validateFrozen(frozen);
  if (call === providerCall && legacy.endpoint() !== frozen.settings.endpoint) throw new Error('Provider endpoint drift');
  const workers = Number(options['num-workers']);
  if (Number(options.reps) !== 3 || !Number.isInteger(workers) || workers < 1) throw new Error('Exactly three repetitions and positive num-workers required');
  const dir = path.dirname(file), manifest = manifestFor(frozen), manifestFile = path.join(dir, 'run.json');
  if (fs.existsSync(manifestFile)) { if (sha(read(manifestFile)) !== sha(manifest)) throw new Error('Resume manifest identity drift'); } else save(manifestFile, manifest);
  const jobs = frozen.cases.flatMap(c => ARMS.flatMap(arm => [1, 2, 3].map(repetition => ({ c, arm, repetition }))));
  let cursor = 0, completed = 0, reused = 0;
  const total = frozen.cases.reduce((n, c) => n + c.turns.length * 6, 0);
  await Promise.all(Array.from({ length: Math.min(workers, jobs.length) }, async () => {
    while (cursor < jobs.length) {
      const { c, arm, repetition } = jobs[cursor++];
      const receiptFile = turn => path.join(dir, arm, `rep${repetition}`, c.id, turn.source_message_id + '.json');
      await executeSequence(frozen, c, arm, repetition, call, {
        load: turn => { const p = receiptFile(turn); if (fs.existsSync(p)) { reused++; return read(p); } return null; },
        save: (turn, receipt) => save(receiptFile(turn), receipt),
        progress: receipt => log(`[${++completed}/${total}] ${arm} ${c.id} ${receipt.source_message_id} repetition=${repetition} ${receipt.status}`),
      });
    }
  }));
  return { directory: dir, sequences: jobs.length, planned_turns: total, reused };
}
function summarizeReceipts(frozen, manifest, receipts) {
  if (sha(manifest) !== sha(manifestFor(frozen))) throw new Error('Run manifest identity drift');
  const rows = [], missing = [];
  for (const c of frozen.cases) for (const arm of ARMS) for (const repetition of [1, 2, 3]) {
    let before = initialItems(c), referenceBefore = c.initial_progress, uncertain = false;
    for (const turn of c.turns) {
      const receipt = receipts.get(`${arm}/${repetition}/${c.id}/${turn.source_message_id}`);
      const expected = frozen.gold.find(g => g.id === c.id).turns.find(t => t.source_message_id === turn.source_message_id);
      if (!receipt) missing.push({ case_id: c.id, source_message_id: turn.source_message_id, arm, repetition });
      else receiptIdentity(receipt, frozen, c, turn, arm, repetition, uncertain ? null : before);
      uncertain ||= !receipt || receipt.status !== 'ok';
      c.inventory.forEach((item, i) => {
        const event = expected.expected_events.find(e => e.item_id === item.id).kind, progress = pair(expected.expected_progress.find(p => p.item_id === item.id));
        const actual = !receipt ? 'missing' : receipt.events[i], actualProgress = !uncertain && receipt?.after[i] ? pair(receipt.after[i]) : null;
        const prior_state_matches_reference = receipt && !uncertain ? sha(pair(receipt.before[i])) === sha(pair(referenceBefore.find(p => p.item_id === item.id))) : null;
        rows.push({ case_id: c.id, source_message_id: turn.source_message_id, item_id: item.id, arm, repetition, expected_event: event, actual_event: actual, event_view: 'raw_vote_majority_diagnostic', production_applied_event: receipt?.applied_events?.[i] || null, prior_state_matches_reference, prior_state_diverged: prior_state_matches_reference === null ? null : !prior_state_matches_reference,
          expected_progress: progress, actual_progress: actualProgress, state_uncertain: uncertain, receipt_status: receipt?.status || 'missing', event_correct: !uncertain && actual === event, state_correct: !uncertain && sha(actualProgress) === sha(progress) });
      });
      if (receipt) before = receipt.after;
      referenceBefore = expected.expected_progress;
    }
  }
  const summaries = {};
  for (const arm of ARMS) for (const repetition of ['pooled', 1, 2, 3]) {
    const selected = rows.filter(r => r.arm === arm && (repetition === 'pooled' || r.repetition === repetition));
    summaries[`${arm}/${repetition}`] = { planned_items: selected.length, event_correct: selected.filter(r => r.event_correct).length, state_correct: selected.filter(r => r.state_correct).length,
      event_accuracy: selected.filter(r => r.event_correct).length / selected.length, state_accuracy: selected.filter(r => r.state_correct).length / selected.length,
      unavailable_items: selected.filter(r => r.state_uncertain).length, false_covered: selected.filter(r => r.actual_progress?.status === 'covered' && r.expected_progress.status !== 'covered').length,
      missed_covered: selected.filter(r => r.actual_progress && r.expected_progress.status === 'covered' && r.actual_progress.status !== 'covered').length,
      prior_state_diverged_items: selected.filter(r => r.prior_state_diverged === true).length };
  }
  const candidate = rows.filter(r => r.arm === 'candidate');
  const complete_valid = missing.length === 0 && rows.every(r => !r.state_uncertain);
  return { rows, missing, summaries, complete_valid, diagnostic_gate_passed: complete_valid && candidate.every(r => r.event_correct && r.state_correct), production_acceptance: false };
}
function report(options) {
  const file = rawPath(options.frozen), frozen = read(file); validateFrozen(frozen);
  const dir = path.dirname(file), manifest = read(path.join(dir, 'run.json')), receipts = new Map();
  for (const c of frozen.cases) for (const arm of ARMS) for (const rep of [1, 2, 3]) for (const turn of c.turns) {
    const p = path.join(dir, arm, `rep${rep}`, c.id, turn.source_message_id + '.json');
    if (fs.existsSync(p)) receipts.set(`${arm}/${rep}/${c.id}/${turn.source_message_id}`, read(p));
  }
  const result = { fingerprint: frozen.fingerprint, generated_at: new Date().toISOString(), ...summarizeReceipts(frozen, manifest, receipts), limitations: frozen.limitations };
  save(rawPath(options.out), result);
  return { report: path.resolve(options.out), missing: result.missing.length, summaries: result.summaries, diagnostic_gate_passed: result.diagnostic_gate_passed, production_acceptance: false };
}
async function main() {
  const [command, ...args] = process.argv.slice(2), options = {};
  if (args.length % 2) throw new Error('Expected --name value pairs');
  for (let i = 0; i < args.length; i += 2) { if (!args[i].startsWith('--') || args[i + 1].startsWith('--')) throw new Error('Expected --name value pairs'); options[args[i].slice(2)] = args[i + 1]; }
  const actions = { freeze, run, report }, allowed = { freeze: ['cases', 'prompt-frozen', 'out'], run: ['frozen', 'reps', 'num-workers'], report: ['frozen', 'out'] };
  if (!actions[command] || Object.keys(options).some(key => !allowed[command].includes(key))) throw new Error('Unknown command or option');
  console.log(JSON.stringify(await actions[command](options)));
}
module.exports = { validateCases, inputCase, initialItems, scopeFor, freeze, validateFrozen, executeTurn, executeSequence, eventLabels, manifestFor, summarizeReceipts, run, report };
if (require.main === module) main().catch(error => { console.error(error.message); process.exitCode = 1; });
