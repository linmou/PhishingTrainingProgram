#!/usr/bin/env node
// Purpose: compare frozen classifier prompts on real production turns and independently labeled revised KPs.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const legacy = require('../2026-12-07-kp-overlap-cooperation/replay.cjs');
const { loadProduction } = require('../../learning-progress-analyzer/evaluate.cjs');
const { call: providerCall } = require('../../v1/runner.js');
const EXP = __dirname;
const ROOT = path.resolve(EXP, '../../../..');
const PROMPT = 'tutor-system/src/services/learningAnalysisPrompt.ts';
const EVENTS = ['no_event', 'initial_signal', 'demonstrated_understanding', 'post_repair_signal', 'spontaneous_transfer', 'contradiction'];
const METRIC_CLASSES = ['no_event', 'initial_signal', 'demonstrated_understanding'];
const EVENT_STATUS = { no_event: 'pending', initial_signal: 'partially_covered', demonstrated_understanding: 'covered', post_repair_signal: 'partially_covered', spontaneous_transfer: 'covered', contradiction: 'needs_review' };
const read = file => JSON.parse(fs.readFileSync(file, 'utf8'));
const { sha } = legacy;
const git = (...args) => execFileSync('git', args, { cwd: ROOT, encoding: 'utf8' }).trim();
function rawPath(file) {
  const resolved = path.resolve(file);
  if (!resolved.startsWith(path.join(EXP, 'raw') + path.sep)) throw new Error('Evidence must be inside this experiment raw/ directory');
  return resolved;
}
function save(file, value) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(value, null, 2) + '\n', { flag: 'wx' });
}
function promptLiteral(source) {
  const start = source.indexOf('export const TRANSFER_ANALYSIS_SYSTEM_PROMPT = `');
  const end = source.indexOf('`;', start);
  if (start < 0 || end < start) throw new Error('Cannot locate system prompt literal');
  return { start, end: end + 2, text: source.slice(start, end + 2) };
}
function promptSnapshot(current, baselineSource) {
  const snapshot = structuredClone(current);
  const file = snapshot.files.find(f => f.name === PROMPT.replace(/^tutor-system\//, ''));
  if (!file) throw new Error('Prompt missing from Edge dependency snapshot');
  const currentLiteral = promptLiteral(file.content);
  file.content = file.content.slice(0, currentLiteral.start) + promptLiteral(baselineSource).text + file.content.slice(currentLiteral.end);
  return snapshot;
}
function validateCases(input) {
  const cases = Array.isArray(input) ? input : input.cases;
  if (!Array.isArray(cases) || !cases.length) throw new Error('Empty case inventory');
  const ids = new Set();
  for (const c of cases) {
    if (!/^[a-zA-Z0-9_-]+$/.test(c.id) || ids.has(c.id)) throw new Error('Unsafe or duplicate case ID');
    ids.add(c.id);
    if (!c.partition || !c.source || !c.room?.id || !c.room.practice_type || !c.message?.id || !c.message.user_id || c.message.user_role !== 'student') throw new Error('Missing case provenance or learner identity: ' + c.id);
    if (!Array.isArray(c.kps) || !c.kps.length || c.kps.some(kp => typeof kp !== 'string' || !kp.trim())) throw new Error('Missing knowledge inventory: ' + c.id);
    if (!Array.isArray(c.history) || !c.history.length || c.history.at(-1).id !== c.message.id || c.history.at(-1).content !== c.message.content || c.history.at(-1).user_id !== c.message.user_id) throw new Error('History must end at exact current learner turn: ' + c.id);
    if (c.history.some(m => !m.id || typeof m.content !== 'string' || !m.user_role || (m.user_role === 'student' && !m.user_id))) throw new Error('Incomplete history identity: ' + c.id);
    const expected = c.expected;
    if (!Array.isArray(expected) || expected.length !== c.kps.length || new Set(expected.map(e => e.point_index)).size !== c.kps.length || expected.some(e => !Number.isInteger(e.point_index) || e.point_index < 0 || e.point_index >= c.kps.length || !EVENTS.includes(e.event) || !e.reason)) throw new Error('Expected labels must cover inventory exactly: ' + c.id);
    if (c.initial_items || c.initial_status) throw new Error('This version declares pending initial state only');
  }
  return cases;
}
function scopeFor(c) {
  // Allowlist all model-input fields; gold and labeling notes never enter the classifier scope.
  const items = legacy.canonicalItems(c.room.id, c.message.user_id, c.kps);
  return legacy.classifierScope({ room: c.room }, c.history, c.message, items);
}
function freeze(options) {
  if (!options['classifier-model'] || !options['tutor-model'] || !options['baseline-ref']) throw new Error('Explicit classifier-model, tutor-model and baseline-ref required');
  const out = rawPath(options.out), input = rawPath(options.cases);
  if (fs.existsSync(out)) throw new Error('Refusing to overwrite frozen evidence');
  const cases = validateCases(read(input));
  const current = legacy.edgeSnapshot();
  const baselineCommit = git('rev-parse', options['baseline-ref'] + '^{commit}');
  const baselineSource = execFileSync('git', ['show', baselineCommit + ':' + PROMPT], { cwd: ROOT, encoding: 'utf8' });
  const frozen = {
    version: 1, created_at: new Date().toISOString(), source_commit: git('rev-parse', 'HEAD'),
    baseline_prompt_commit: baselineCommit, input: { path: input, sha256: sha(fs.readFileSync(input)) },
    runtime: { node: process.version },
    settings: { ...legacy.mirroredSettings({ classifier_model: options['classifier-model'], tutor_model: options['tutor-model'] }), endpoint: legacy.endpoint() },
    arms: { baseline: promptSnapshot(current, baselineSource), candidate: current },
    sources: [...legacy.sourceManifest(current), ...[__filename, path.join(EXP, 'replay.test.cjs'), path.join(EXP, 'PLAN.md'), path.join(EXP, 'cases.json'), path.join(ROOT, '_bmad-output/initiative-platform-baseline/constitution-content/knowledge-point-principles.md'), path.join(EXP, '../2026-12-07-kp-overlap-cooperation/KNOWLEDGE-POINT-REVISIONS.json'), path.join(ROOT, '.agents/skills/ai-behavior-design-eval/references/evaluation-contract.md')].map(file => ({ path: path.relative(ROOT, file), sha256: sha(fs.readFileSync(file)) }))], cases,
    limitations: ['Counterfactual revised-KP evaluation of recorded dialogue, not a new learner trial.', 'Each case starts all points pending; earlier same-learner evidence remains in history.', 'Database RPC is intercepted; status outcomes use the production transition reducer, not hosted SQL persistence.', 'Tutor behavior is not measured by the classifier command.'],
  };
  frozen.fingerprint = sha(frozen);
  save(out, frozen);
  return { frozen: out, fingerprint: frozen.fingerprint, cases: cases.length, targets: cases.reduce((n, c) => n + c.kps.length, 0), settings: frozen.settings };
}
function validateFrozen(frozen) {
  const copy = { ...frozen }; delete copy.fingerprint;
  if (sha(copy) !== frozen.fingerprint) throw new Error('Frozen artifact corruption');
  if (process.version !== frozen.runtime.node) throw new Error('Frozen Node version drift');
  if (sha(fs.readFileSync(frozen.input.path)) !== frozen.input.sha256) throw new Error('Frozen case drift');
  for (const source of frozen.sources) if (sha(fs.readFileSync(path.join(ROOT, source.path))) !== source.sha256) throw new Error('Frozen source drift: ' + source.path);
}
function eventsByItem(events, items, edge) {
  return items.map(item => {
    const event = events.find(e => e.item_id === item.id);
    if (!event) return 'no_event';
    return edge.applyLearningEvent(item, event.kind).disposition === 'apply' ? event.kind : 'no_event';
  });
}
function voteLabels(classification, scope, edge) {
  const groups = new Map();
  for (const audit of classification.audits) {
    const previous = groups.get(audit.p_request_id);
    if (!previous || previous.p_attempt_ordinal < audit.p_attempt_ordinal) groups.set(audit.p_request_id, audit);
  }
  return [...groups.values()].map(audit => {
    if (audit.p_validation_outcome !== 'valid') return scope.items.map(() => 'error');
    try { return eventsByItem(JSON.parse(audit.p_raw_response.choices[0].message.content).events, scope.items, edge); }
    catch { return scope.items.map(() => 'error'); }
  });
}
async function executeCase(frozen, c, arm, rep, call) {
  const started = new Date().toISOString();
  const edge = loadProduction(frozen.arms[arm]);
  const scope = scopeFor(c);
  const classification = await legacy.classify(edge, scope, frozen.settings.classifier, frozen.settings.transport, async (messages, kind, settings) => {
    const result = await call(messages, kind, settings);
    if (result.request) {
      const expected = { model: settings.model, messages, temperature: settings.target_temperature, max_tokens: settings.target_max_tokens, enable_thinking: settings.target_enable_thinking, response_format: frozen.settings.classifier.response_format };
      if (sha(result.request) !== sha(expected)) throw new Error('Provider request differs from frozen production settings');
    }
    return result;
  });
  const members = voteLabels(classification, scope, edge);
  const events = classification.error ? scope.items.map(() => 'error') : eventsByItem(classification.applied.events, scope.items, edge);
  const after = scope.items.map((item, index) => {
    if (events[index] === 'error' || events[index] === 'no_event') return { ...item };
    return { ...item, ...edge.applyLearningEvent(item, events[index]).next };
  });
  return { fingerprint: frozen.fingerprint, case_id: c.id, arm, repetition: rep, started_at: started, completed_at: new Date().toISOString(), complete: true, before: scope.items, after, events, members, classification };
}
async function run(options, call = providerCall, log = line => process.stderr.write(line + '\n')) {
  const file = rawPath(options.frozen), frozen = read(file); validateFrozen(frozen);
  if (call === providerCall && legacy.endpoint() !== frozen.settings.endpoint) throw new Error('Frozen endpoint drift');
  const reps = Number(options.reps), workers = Number(options['num-workers']);
  if (reps !== 3 || !Number.isInteger(workers) || workers < 1) throw new Error('Plan requires exactly three repetitions and positive num-workers');
  const dir = path.dirname(file), manifest = { fingerprint: frozen.fingerprint, repetitions: reps, arms: ['baseline', 'candidate'] };
  const manifestFile = path.join(dir, 'run.json');
  if (fs.existsSync(manifestFile)) { if (sha(read(manifestFile)) !== sha(manifest)) throw new Error('Resume manifest drift'); }
  else save(manifestFile, manifest);
  const jobs = frozen.cases.flatMap(c => Array.from({ length: reps }, (_, i) => manifest.arms.map(arm => ({ c, arm, rep: i + 1 }))).flat());
  let cursor = 0, complete = 0, reused = 0;
  await Promise.all(Array.from({ length: Math.min(workers, jobs.length) }, async () => {
    while (cursor < jobs.length) {
      const { c, arm, rep } = jobs[cursor++];
      const output = path.join(dir, arm, `rep${rep}`, c.id + '.json');
      if (fs.existsSync(output)) {
        const old = read(output);
        if (old.fingerprint !== frozen.fingerprint || old.case_id !== c.id || old.arm !== arm || old.repetition !== rep || !old.complete) throw new Error('Invalid resume receipt');
        reused++;
      } else save(output, await executeCase(frozen, c, arm, rep, call));
      log(`[${++complete}/${jobs.length}] ${arm} ${c.id} repetition=${rep}`);
    }
  }));
  return { directory: dir, jobs: jobs.length, reused };
}
function metrics(rows, declaredClasses = METRIC_CLASSES) {
  const classes = [...new Set([...declaredClasses, ...rows.flatMap(r => [r.expected, r.actual]).filter(label => !['error', 'abstain'].includes(label))])];
  const confusion = {};
  for (const row of rows) { confusion[row.expected] ||= {}; confusion[row.expected][row.actual] = (confusion[row.expected][row.actual] || 0) + 1; }
  const perClass = classes.map(label => {
    const tp = rows.filter(r => r.expected === label && r.actual === label).length;
    const fp = rows.filter(r => r.expected !== label && r.actual === label).length;
    const fn = rows.filter(r => r.expected === label && r.actual !== label).length;
    return { label, support: tp + fn, tp, fp, fn, precision: tp + fp ? tp / (tp + fp) : 0, recall: tp + fn ? tp / (tp + fn) : 0, f1: 2 * tp + fp + fn ? 2 * tp / (2 * tp + fp + fn) : 0 };
  });
  const covered = event => ['demonstrated_understanding', 'spontaneous_transfer'].includes(event);
  return { total: rows.length, correct: rows.filter(r => r.actual === r.expected).length, accuracy: rows.length ? rows.filter(r => r.actual === r.expected).length / rows.length : null,
    macro_f1: declaredClasses.length ? perClass.filter(c => declaredClasses.includes(c.label)).reduce((n, c) => n + c.f1, 0) / declaredClasses.length : null,
    macro_classes: declaredClasses,
    errors: rows.filter(r => r.actual === 'error').length, false_covered: rows.filter(r => covered(r.actual) && !covered(r.expected)).length,
    missed_covered: rows.filter(r => covered(r.expected) && !covered(r.actual)).length,
    abstentions: rows.filter(r => r.actual === 'abstain').length, unsupported_classes: perClass.filter(c => !c.support).map(c => c.label),
    confusion_matrix: confusion, per_class: perClass };
}
function ensemble(labels) {
  if (labels.some(label => !label || label === 'error')) return 'error';
  const counts = new Map();
  for (const label of labels) counts.set(label, (counts.get(label) || 0) + 1);
  const winner = [...counts.entries()].find(([, count]) => count > labels.length / 2);
  return winner ? winner[0] : 'abstain';
}
function summarizeReceipts(frozen, manifest, receipts) {
  if (manifest.fingerprint !== frozen.fingerprint || manifest.repetitions !== 3 || sha(manifest.arms) !== sha(['baseline', 'candidate'])) throw new Error('Run manifest identity drift');
  const rows = [], missing = [];
  for (const c of frozen.cases) for (const arm of manifest.arms) {
    const runs = [1, 2, 3].map(rep => {
      const receipt = receipts.get(`${arm}/${rep}/${c.id}`);
      if (!receipt) missing.push({ case_id: c.id, arm, repetition: rep });
      else if (receipt.fingerprint !== frozen.fingerprint || receipt.case_id !== c.id || receipt.arm !== arm || receipt.repetition !== rep || !receipt.complete) throw new Error('Receipt identity drift');
      return receipt;
    });
    for (const expected of c.expected) {
      const base = { case_id: c.id, partition: c.partition, role: c.role || null, arm, point_index: expected.point_index, expected: expected.event, expected_status: EVENT_STATUS[expected.event] };
      const labels = runs.map(receipt => receipt?.events[expected.point_index] || 'error');
      for (let index = 0; index < 3; index++) {
        const actual = labels[index];
        const actualStatus = actual === 'error' ? 'error' : runs[index]?.after[expected.point_index]?.status || 'error';
        rows.push({ ...base, view: 'production_majority', repetition: index + 1, actual, actual_status: actualStatus });
        for (let member = 0; member < 3; member++) {
          const memberLabel = runs[index]?.members[member]?.[expected.point_index] || 'error';
          rows.push({ ...base, view: 'handler_member_diagnostic', repetition: index + 1, member, actual: memberLabel, actual_status: EVENT_STATUS[memberLabel] || memberLabel });
        }
      }
      for (const [view, selected] of [['two_repetition_ensemble', labels.slice(0, 2)], ['three_repetition_ensemble', labels]]) {
        const actual = ensemble(selected);
        rows.push({ ...base, view, actual, actual_status: EVENT_STATUS[actual] || actual });
      }
    }
  }
  const summaries = {};
  const partitions = ['all', ...new Set(frozen.cases.map(c => c.partition))];
  for (const arm of manifest.arms) for (const view of ['production_majority', 'handler_member_diagnostic', 'two_repetition_ensemble', 'three_repetition_ensemble']) for (const partition of partitions) {
    const selected = rows.filter(r => r.arm === arm && r.view === view && (partition === 'all' || r.partition === partition));
    for (const rep of view === 'production_majority' || view === 'handler_member_diagnostic' ? ['pooled', 1, 2, 3] : ['ensemble']) {
      const sample = selected.filter(r => rep === 'pooled' || rep === 'ensemble' || r.repetition === rep);
      summaries[[arm, view, partition, rep].join('/')] = { ...metrics(sample), status: metrics(sample.map(r => ({ expected: r.expected_status, actual: r.actual_status })), ['pending', 'partially_covered', 'covered']) };
    }
  }
  const candidateRows = rows.filter(r => r.arm === 'candidate' && r.view === 'production_majority');
  const regressions = candidateRows.filter(row => {
    const baseline = rows.find(r => r.arm === 'baseline' && r.view === row.view && r.repetition === row.repetition && r.case_id === row.case_id && r.point_index === row.point_index);
    return baseline?.actual === baseline?.expected && row.actual !== row.expected;
  });
  const positiveControls = frozen.cases.filter(c => c.role === 'positive_control' || c.partition === 'positive_control' || c.partition === 'contextual_positive_control');
  const controlIds = new Set(positiveControls.map(c => c.id));
  const gates = {
    macro_f1: partitions.filter(p => p !== 'all').every(p => summaries[`candidate/three_repetition_ensemble/${p}/ensemble`].macro_f1 > 0.90),
    zero_false_covered: candidateRows.every(r => !['demonstrated_understanding', 'spontaneous_transfer'].includes(r.actual) || ['demonstrated_understanding', 'spontaneous_transfer'].includes(r.expected)),
    complete_valid: missing.length === 0 && rows.filter(r => r.view === 'production_majority').every(r => r.actual !== 'error'),
    positive_controls_labeled: positiveControls.length > 0,
    no_positive_control_regression: positiveControls.length ? !regressions.some(r => controlIds.has(r.case_id)) : null,
  };
  return { missing, summaries, rows, regressions, gates, diagnostic_gate_passed: Object.values(gates).every(value => value === true) };
}
function report(options) {
  const file = rawPath(options.frozen), frozen = read(file); validateFrozen(frozen);
  const dir = path.dirname(file), manifest = read(path.join(dir, 'run.json')), receipts = new Map();
  for (const c of frozen.cases) for (let rep = 1; rep <= manifest.repetitions; rep++) for (const arm of manifest.arms) {
    const receiptPath = path.join(dir, arm, `rep${rep}`, c.id + '.json');
    if (fs.existsSync(receiptPath)) receipts.set(`${arm}/${rep}/${c.id}`, read(receiptPath));
  }
  const result = { fingerprint: frozen.fingerprint, generated_at: new Date().toISOString(), ...summarizeReceipts(frozen, manifest, receipts), limitations: frozen.limitations };
  save(rawPath(options.out), result);
  return { report: path.resolve(options.out), missing: result.missing.length, summaries: result.summaries, gates: result.gates };
}
async function main() {
  const [command, ...args] = process.argv.slice(2), options = {};
  if (args.length % 2) throw new Error('Expected --name value pairs');
  for (let i = 0; i < args.length; i += 2) {
    if (!args[i].startsWith('--') || args[i + 1].startsWith('--')) throw new Error('Expected --name value pairs');
    options[args[i].slice(2)] = args[i + 1];
  }
  const actions = { freeze, run, report };
  const allowed = { freeze: ['cases', 'out', 'classifier-model', 'tutor-model', 'baseline-ref'], run: ['frozen', 'reps', 'num-workers'], report: ['frozen', 'out'] };
  if (!actions[command] || Object.keys(options).some(key => !allowed[command].includes(key))) throw new Error('Unknown command or option');
  console.log(JSON.stringify(await actions[command](options)));
}
module.exports = { freeze, run, report, validateCases, scopeFor, promptSnapshot, executeCase, metrics, voteLabels, summarizeReceipts, ensemble, EVENTS };
if (require.main === module) main().catch(error => { console.error(error.stack); process.exitCode = 1; });
