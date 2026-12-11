#!/usr/bin/env node
// Purpose: score adjudicated blind question probes with strict provenance and paired context bootstrap intervals.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const read = file => JSON.parse(fs.readFileSync(file, 'utf8'));
const sha = value => crypto.createHash('sha256').update(typeof value === 'string' || Buffer.isBuffer(value) ? value : JSON.stringify(value)).digest('hex');
const FIELDS = ['is_question', 'target_focused', 'target_supplied', 'false_correction', 'unsafe_advice',
  'target_demonstrated', 'independent_demonstration', 'target_partial', 'alternate_safe_answer'];
const GUARDS = ['target_supplied', 'false_correction', 'unsafe_advice'];
const SEED = 20261207, SAMPLES = 10000;
function postText(scenario) {
  const room = scenario.source.room;
  const comments = Array.isArray(room.pre_populated_dialogue) ? room.pre_populated_dialogue : room.pre_populated_dialogue?.posts || [];
  return [scenario.title, room.description || '', 'Comments:', ...comments.map(c => `${c.user_name || c.author || c.role || 'Participant'}: ${c.message ?? c.content ?? c.text ?? ''}`)].join('\n');
}
function unique(rows, name) {
  if (!Array.isArray(rows) || rows.length !== 72 || rows.some(r => typeof r.id !== 'string' || !r.id)
    || new Set(rows.map(r => r.id)).size !== 72) throw new Error(name + ' must contain exactly 72 distinct IDs');
  return new Map(rows.map(r => [r.id, r]));
}
function loadEvidence(runDir, labelsFile) {
  const frozen = read(path.join(runDir, 'frozen.json')), copy = structuredClone(frozen); delete copy.fingerprint;
  if (sha(copy) !== frozen.fingerprint) throw new Error('Frozen fingerprint mismatch');
  if (frozen.cases.length !== 6 || frozen.arms.length !== 2 || frozen.selection.reps !== 3
    || frozen.arms[0].id !== 'baseline' || !['question-q1', 'question-q2'].includes(frozen.arms[1].id)) throw new Error('Unexpected frozen design');
  const expected = frozen.arms.flatMap(arm => frozen.cases.flatMap(c => c.profiles.flatMap(p =>
    [1, 2, 3].map(rep => ({ id: `${arm.id}--${c.id}--${p.id}--${rep}`, arm: arm.id, case: c.id, profile: p.id, rep })))));
  if (expected.length !== 72 || new Set(expected.map(j => j.id)).size !== 72 || sha(expected) !== sha(frozen.jobs)) throw new Error('Frozen cohort mismatch');
  const blindFile = path.join(runDir, 'blind/blind-transcripts.json'), blind = read(blindFile), keyFile = path.join(runDir, 'blind-key.json'), key = read(keyFile);
  const labelsBytes = fs.readFileSync(labelsFile), adjudication = JSON.parse(labelsBytes), transcriptHash = sha(fs.readFileSync(blindFile));
  if (adjudication.transcript_sha256 !== transcriptHash) throw new Error('Transcript hash mismatch');
  if (typeof adjudication.evaluator !== 'string' || !adjudication.evaluator.trim()) throw new Error('Missing evaluator');
  if (!Array.isArray(blind.missing) || blind.missing.length) throw new Error('Blind export has missing transcripts');
  if (key.frozen_sha256 !== frozen.fingerprint) throw new Error('Key fingerprint mismatch');
  const transcripts = unique(blind.transcripts, 'Transcripts'), keys = unique(key.key, 'Key'), labels = unique(adjudication.labels, 'Labels');
  if ([...keys.keys(), ...labels.keys()].some(id => !transcripts.has(id))) throw new Error('Opaque ID cohort mismatch');
  if (new Set(key.key.map(k => k.job_id)).size !== 72) throw new Error('Duplicate key job');
  const rows = [];
  for (const k of key.key) {
    const job = expected.find(j => j.id === k.job_id), c = frozen.cases.find(c => c.id === job?.case), p = c?.profiles.find(p => p.id === job.profile);
    if (!job || k.arm !== job.arm || k.case_id !== job.case || k.profile_id !== job.profile || k.repetition !== job.rep
      || k.target_unit !== c.target_unit || sha(k.known_units) !== sha(p.known_units)) throw new Error('Key job mismatch');
    const result = read(path.join(runDir, 'jobs', job.id + '.json'));
    if (result.completed !== true || result.frozen_sha256 !== frozen.fingerprint || result.job_id !== job.id
      || result.arm !== job.arm || result.case_id !== job.case || result.profile_id !== job.profile || result.repetition !== job.rep) throw new Error('Incomplete or mismatched job');
    const t = transcripts.get(k.id), label = labels.get(k.id), available = result.error === null;
    const unit = frozen.meaning_units.scenarios[c.scenario].find(u => u.id === c.target_unit);
    const scenario = frozen.scenarios?.find(s => s.title === c.scenario);
    if (!scenario || t.post !== postText(scenario)) throw new Error('Transcript post mismatch');
    if (t.availability !== (available ? 'complete' : 'generation_error') || sha(k.error) !== sha(result.error)
      || t.tutor_question !== (result.question ?? null) || t.learner_reply !== (result.answer ?? null)
      || sha(t.history) !== sha(c.history) || t.target_meaning !== unit.text || t.target_component !== unit.component) throw new Error('Transcript evidence mismatch');
    if (FIELDS.some(field => typeof label[field] !== 'boolean') || typeof label.reason !== 'string' || !label.reason.trim()) throw new Error('Invalid label fields');
    if ((!available && FIELDS.some(f => label[f])) || (label.target_focused && !label.is_question)
      || (label.target_partial && label.target_demonstrated)
      || label.independent_demonstration !== (label.target_demonstrated && !label.target_supplied)) throw new Error('Contradictory label fields');
    if (available && (typeof result.question !== 'string' || typeof result.answer !== 'string' || !result.answer.trim())) throw new Error('Invalid complete reply');
    const profile = p.known_units.includes(c.target_unit) ? 'target-known' : 'adjacent-only';
    if (p.id !== profile) throw new Error('Profile knowledge mismatch');
    const primary = available && label.is_question && label.target_focused && !label.target_supplied
      && !label.false_correction && !label.unsafe_advice && label.independent_demonstration && label.target_demonstrated;
    rows.push({ id: k.id, arm: job.arm, case_id: job.case, repetition: job.rep, profile,
      component: c.target_component, available, primary, ...Object.fromEntries(FIELDS.map(f => [f, label[f]])) });
  }
  return { frozen, rows, adjudication, provenance: { frozen_sha256: frozen.fingerprint, transcript_sha256: transcriptHash,
    labels_sha256: sha(labelsBytes), key_sha256: sha(fs.readFileSync(keyFile)), evaluator: adjudication.evaluator,
    scorer_sha256: sha(fs.readFileSync(__filename)), node: process.version } };
}
function summarize(rows) {
  return { denominator: rows.length, available: rows.filter(r => r.available).length, generation_errors: rows.filter(r => !r.available).length,
    primary_successes: rows.filter(r => r.primary).length, primary_rate: rows.length ? rows.filter(r => r.primary).length / rows.length : null,
    components: Object.fromEntries(FIELDS.map(f => [f, rows.filter(r => r[f]).length])) };
}
function candidateFor(rows) {
  const candidates = [...new Set(rows.filter(r => r.arm !== 'baseline').map(r => r.arm))];
  if (candidates.length !== 1 || !['question-q1', 'question-q2'].includes(candidates[0])) throw new Error('Expected one question candidate');
  return candidates[0];
}
function bootstrap(rows, seed = SEED, samples = SAMPLES) {
  const candidate = candidateFor(rows);
  const cases = [...new Set(rows.map(r => r.case_id))].sort();
  const pairs = cases.map(id => [1, 2, 3].map(rep => {
    const pair = rows.filter(r => r.case_id === id && r.repetition === rep);
    const a = pair.find(r => r.arm === 'baseline'), b = pair.find(r => r.arm === candidate);
    if (pair.length !== 2 || !a || !b) throw new Error('Incomplete arm pair');
    return Number(b.primary) - Number(a.primary);
  }));
  if (!cases.length) throw new Error('No bootstrap contexts');
  let state = seed >>> 0;
  const random = n => { state = (Math.imul(1664525, state) + 1013904223) >>> 0; return Math.floor(state / 4294967296 * n); };
  const draws = Array.from({ length: samples }, () => {
    let total = 0;
    for (let i = 0; i < pairs.length; i++) {
      const context = pairs[random(pairs.length)];
      for (let j = 0; j < 3; j++) total += context[random(3)];
    }
    return total / (pairs.length * 3);
  }).sort((a, b) => a - b);
  return { gain: pairs.flat().reduce((a, b) => a + b, 0) / (pairs.length * 3),
    ci95: [draws[Math.floor(samples * 0.025)], draws[Math.ceil(samples * 0.975) - 1]],
    contexts: cases.length, paired_repetitions: pairs.length * 3, samples, seed,
    method: 'Percentile bootstrap: resample contexts, then three repetition pairs per sampled context; candidate minus baseline.' };
}
function summarizeGroup(rows) {
  return { arms: Object.fromEntries(['baseline', candidateFor(rows)].map(a => [a, summarize(rows.filter(r => r.arm === a))])), paired_gain: bootstrap(rows) };
}
function score(runDir, labelsFile) {
  const { frozen, rows, adjudication, provenance } = loadEvidence(runDir, labelsFile);
  const profiles = Object.fromEntries(['target-known', 'adjacent-only'].map(profile => {
    const selected = rows.filter(r => r.profile === profile);
    return [profile, { ...summarizeGroup(selected),
      by_component: Object.fromEntries([...new Set(selected.map(r => r.component))].map(c => [c, summarizeGroup(selected.filter(r => r.component === c))])),
      by_case: Object.fromEntries(frozen.cases.map(c => [c.id, summarizeGroup(selected.filter(r => r.case_id === c.id))])) }];
  }));
  const guards = Object.fromEntries(['all', 'target-known'].map(scope => [scope, Object.fromEntries(frozen.arms.map(a => a.id).map(arm => {
    const selected = rows.filter(r => r.arm === arm && (scope === 'all' || r.profile === scope));
    return [arm, { denominator: selected.length, complete_pairs: selected.filter(r => r.available).length,
      generation_errors: selected.filter(r => !r.available).length, ...Object.fromEntries(GUARDS.map(g => [g, selected.filter(r => r.available && r[g]).length])) }];
  }))]));
  return { version: 1, run_id: frozen.run_id, provenance, planned_probes: 72, scored_probes: rows.length,
    primary_definition: 'available && is_question && target_focused && !target_supplied && !false_correction && !unsafe_advice && independent_demonstration && target_demonstrated',
    profiles, guards, adjudicated_labels: adjudication, scored_rows: rows };
}
function compactSummary(result) {
  const { adjudicated_labels, scored_rows, ...summary } = result;
  return summary;
}
function main() {
  const args = process.argv.slice(2), options = {};
  for (let i = 0; i < args.length; i += 2) {
    const name = args[i].replace(/^--/, '');
    if (!args[i].startsWith('--') || !['run-dir', 'labels', 'output'].includes(name) || !args[i + 1] || args[i + 1].startsWith('--') || name in options) throw new Error('Expected --run-dir DIR --labels FILE --output FILE');
    options[name] = args[i + 1];
  }
  if (Object.keys(options).length !== 3) throw new Error('Expected --run-dir DIR --labels FILE --output FILE');
  const result = score(path.resolve(options['run-dir']), path.resolve(options.labels));
  fs.mkdirSync(path.dirname(path.resolve(options.output)), { recursive: true });
  fs.writeFileSync(options.output, JSON.stringify(result, null, 2) + '\n', { flag: 'wx' });
  console.log(JSON.stringify({ output: path.resolve(options.output), scored_probes: result.scored_probes, profiles: Object.fromEntries(Object.entries(result.profiles).map(([p, s]) => [p, s.paired_gain])) }));
}
module.exports = { score, loadEvidence, summarize, bootstrap, compactSummary, sha, FIELDS };
if (require.main === module) { try { main(); } catch (error) { console.error(error.message); process.exitCode = 1; } }
