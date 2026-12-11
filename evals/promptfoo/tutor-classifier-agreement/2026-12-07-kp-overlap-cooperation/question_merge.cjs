#!/usr/bin/env node
// Purpose: export blind judge disagreements and merge complete adjudicated rows with immutable provenance.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { FIELDS, sha } = require('./question_score.cjs');
const read = file => JSON.parse(fs.readFileSync(file, 'utf8'));
const hashFile = file => sha(fs.readFileSync(file));
function save(file, value) { fs.writeFileSync(file, JSON.stringify(value, null, 2) + '\n', { flag: 'wx' }); }
function validateLabels(wrapper, transcripts, transcriptHash, expectedIds) {
  if (wrapper.transcript_sha256 !== transcriptHash) throw new Error('Stale transcript hash');
  if (typeof wrapper.evaluator !== 'string' || !wrapper.evaluator.trim()) throw new Error('Missing evaluator');
  if (!Array.isArray(wrapper.labels) || wrapper.labels.length !== expectedIds.length
    || new Set(wrapper.labels.map(l => l.id)).size !== expectedIds.length
    || wrapper.labels.some(l => !expectedIds.includes(l.id))) throw new Error('Missing, duplicate or extra label IDs');
  const result = new Map();
  for (const label of wrapper.labels) {
    if (FIELDS.some(f => typeof label[f] !== 'boolean') || typeof label.reason !== 'string' || !label.reason.trim()) throw new Error('Invalid label schema');
    const t = transcripts.get(label.id);
    if ((t.availability === 'generation_error' && FIELDS.some(f => label[f])) || (label.target_focused && !label.is_question)
      || (label.target_partial && label.target_demonstrated)
      || label.independent_demonstration !== (label.target_demonstrated && !label.target_supplied)) throw new Error('Contradictory labels');
    result.set(label.id, label);
  }
  return result;
}
function load(runDir) {
  const blindFile = path.join(runDir, 'blind/blind-transcripts.json'), blind = read(blindFile), transcriptHash = hashFile(blindFile);
  if (!Array.isArray(blind.missing) || blind.missing.length || !Array.isArray(blind.transcripts) || blind.transcripts.length !== 72
    || new Set(blind.transcripts.map(t => t.id)).size !== 72 || blind.transcripts.some(t => typeof t.id !== 'string'
      || !['complete', 'generation_error'].includes(t.availability))) throw new Error('Incomplete blind cohort');
  const transcripts = new Map(blind.transcripts.map(t => [t.id, t])), ids = [...transcripts.keys()];
  const judges = ['a', 'b'].map(name => {
    const file = path.join(runDir, 'judge-' + name + '.json'), wrapper = read(file);
    return { wrapper, labels: validateLabels(wrapper, transcripts, transcriptHash, ids),
      provenance: { sha256: hashFile(file), evaluator: wrapper.evaluator, model: wrapper.model ?? null } };
  });
  const [a, b] = judges;
  const disputed = ids.filter(id => FIELDS.some(f => a.labels.get(id)[f] !== b.labels.get(id)[f]));
  const fields = Object.fromEntries(FIELDS.map(field => {
    const counts = { both_true: 0, a_true_b_false: 0, a_false_b_true: 0, both_false: 0 };
    for (const id of ids) {
      const av = a.labels.get(id)[field], bv = b.labels.get(id)[field];
      counts[av ? bv ? 'both_true' : 'a_true_b_false' : bv ? 'a_false_b_true' : 'both_false']++;
    }
    const agreed = counts.both_true + counts.both_false, observed = agreed / ids.length;
    const pa = (counts.both_true + counts.a_true_b_false) / ids.length, pb = (counts.both_true + counts.a_false_b_true) / ids.length;
    const expected = pa * pb + (1 - pa) * (1 - pb);
    return [field, { ...counts, agreement_count: agreed, disagreement_count: ids.length - agreed, agreement: observed,
      expected_agreement: expected, kappa: expected === 1 ? null : (observed - expected) / (1 - expected) }];
  }));
  const report = { rows: ids.length, complete_pairs: blind.transcripts.filter(t => t.availability === 'complete').length,
    generation_errors: blind.transcripts.filter(t => t.availability === 'generation_error').length,
    agreed_rows: ids.length - disputed.length, disputed_rows: disputed.length, fields };
  return { transcripts, ids, transcriptHash, a, b, disputed, report };
}
function disputes(runDir) {
  const data = load(runDir);
  const output = { version: 1, transcript_sha256: data.transcriptHash,
    judges: { a: data.a.provenance, b: data.b.provenance }, disagreement_report: data.report,
    disputes: data.disputed.map(id => ({ transcript: data.transcripts.get(id), judge_a: data.a.labels.get(id), judge_b: data.b.labels.get(id),
      differing_fields: FIELDS.filter(f => data.a.labels.get(id)[f] !== data.b.labels.get(id)[f]) })) };
  save(path.join(runDir, 'blind/disputes.json'), output); return output;
}
function merge(runDir, adjudicationFile) {
  const data = load(runDir), disputeFile = path.join(runDir, 'blind/disputes.json'), frozenDisputes = read(disputeFile);
  if (frozenDisputes.transcript_sha256 !== data.transcriptHash || sha(frozenDisputes.judges) !== sha({ a: data.a.provenance, b: data.b.provenance })
    || sha(frozenDisputes.disagreement_report) !== sha(data.report)
    || sha(frozenDisputes.disputes) !== sha(data.disputed.map(id => ({ transcript: data.transcripts.get(id), judge_a: data.a.labels.get(id),
      judge_b: data.b.labels.get(id), differing_fields: FIELDS.filter(f => data.a.labels.get(id)[f] !== data.b.labels.get(id)[f]) })))) throw new Error('Stale disagreement evidence');
  const adjudication = read(adjudicationFile), decisions = validateLabels(adjudication, data.transcripts, data.transcriptHash, data.disputed);
  const merged = { evaluator: 'Adjudicated: ' + adjudication.evaluator, transcript_sha256: data.transcriptHash,
    labels: data.ids.map(id => decisions.has(id) ? decisions.get(id) : data.a.labels.get(id)),
    provenance: { judges: { a: data.a.provenance, b: data.b.provenance },
      adjudicator: { sha256: hashFile(adjudicationFile), evaluator: adjudication.evaluator, model: adjudication.model ?? null },
      disputes_sha256: hashFile(disputeFile), merger_sha256: hashFile(__filename), node: process.version }, disagreement_report: data.report };
  save(path.join(runDir, 'adjudicated.json'), merged); return merged;
}
function main() {
  const [command, ...args] = process.argv.slice(2), options = {};
  if (!['disputes', 'merge'].includes(command)) throw new Error('Use disputes or merge');
  for (let i = 0; i < args.length; i += 2) {
    const name = args[i].replace(/^--/, '');
    if (!args[i].startsWith('--') || !['run-dir', ...(command === 'merge' ? ['adjudication'] : [])].includes(name)
      || !args[i + 1] || args[i + 1].startsWith('--') || name in options) throw new Error('Invalid command option');
    options[name] = args[i + 1];
  }
  if (!options['run-dir'] || (command === 'merge' && !options.adjudication)) throw new Error('Missing required option');
  const result = command === 'disputes' ? disputes(path.resolve(options['run-dir'])) : merge(path.resolve(options['run-dir']), path.resolve(options.adjudication));
  console.log(JSON.stringify({ command, ...result.disagreement_report }));
}
module.exports = { load, disputes, merge, validateLabels };
if (require.main === module) { try { main(); } catch (error) { console.error(error.message); process.exitCode = 1; } }
