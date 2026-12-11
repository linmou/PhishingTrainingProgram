#!/usr/bin/env node
// Purpose: import immutable real classifier results into AutoSciLab and audit evidence-field structure without changing learning events.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const screen = require('../screen-replay.cjs');
const model = require('../model-replay.cjs');
const { sha } = require('../../2026-12-07-kp-overlap-cooperation/replay.cjs');
const EXP = path.resolve(__dirname, '..');
const read = file => JSON.parse(fs.readFileSync(file, 'utf8'));
const text = value => typeof value === 'string' && value.trim().length > 0;
const covered = e => ['demonstrated_understanding', 'spontaneous_transfer'].includes(e);
function checkSchema(output, input) {
  const errors = [], checks = output?.evidence_checks;
  if (!Array.isArray(checks) || checks.length !== input.items.length || new Set(checks.map(c => c?.item_id)).size !== input.items.length) return ['missing_or_duplicate_item_records'];
  const messages = [...input.dialogue_history, input.message];
  for (const check of checks) {
    if (!input.items.some(i => i.id === check?.item_id)) { errors.push('unknown_item'); continue; }
    if (!['learner_content', 'assent_to_supplied_answer', 'unrelated'].includes(check.current_contribution)) errors.push('invalid_contribution');
    if (typeof check.contextual_meaning !== 'string') errors.push('invalid_meaning');
    if (!Array.isArray(check.components)) { errors.push('missing_components'); continue; }
    if (check.current_contribution !== 'unrelated' && check.components.length === 0) errors.push('empty_related_components');
    if (check.current_contribution === 'unrelated' && check.components.length !== 0) errors.push('nonempty_unrelated_components');
    const event = output.events?.find(e => e.item_id === check.item_id);
    if (check.selected_event !== (event?.kind || 'no_event')) errors.push('selected_event_mismatch');
    for (const component of check.components) {
      if (!text(component?.requirement) || !['met', 'missing', 'contradicted'].includes(component.assessment) || !Array.isArray(component.evidence)) { errors.push('invalid_component_shape'); continue; }
      for (const evidence of component.evidence) {
        if (!text(evidence?.quote) || evidence.user_id !== input.focus_student_id || !messages.some(m => m.id === evidence.message_id && m.user_id === evidence.user_id && typeof m.content === 'string' && m.content.includes(evidence.quote))) errors.push('invalid_owned_quote_reference');
      }
    }
  }
  return errors;
}
function lastAudits(receipt) {
  const groups = new Map();
  for (const a of receipt.classification.audits) if (!groups.has(a.p_request_id) || groups.get(a.p_request_id).p_attempt_ordinal < a.p_attempt_ordinal) groups.set(a.p_request_id, a);
  return [...groups.values()];
}
function measure(format) {
  if (format === 0) {
    const files = [2, 5].map(q => path.join(EXP, `raw/autoscilab-01/query-${q}/report.json`));
    const expectedHashes = ['7bcc5ac84fed1433273edd6138c98e21550e3777dbcfa5da76691c8aaaa5bccf', '6a06b496699f5ab5d6b9783a5fbaaa4567e4d0976c0d2fe2b99545399c91f0a4'];
    files.forEach((file, i) => { if (sha(fs.readFileSync(file)) !== expectedHashes[i]) throw new Error('Independently reviewed historical report hash changed'); });
    const reports = files.map(read);
    if (reports.some(r => r.inputs.attribution !== 1 || r.inputs.requirements !== 0 || r.total !== 27)) throw new Error('Historical reference drift');
    return { format, historical: true, observations: [{ inputs: { format }, observables: {
      member_false_credit_rate: reports.reduce((n, r) => n + r.member_false_credit, 0) / 162,
      majority_error_rate: reports.reduce((n, r) => n + r.total - r.correct, 0) / 54,
      handler_invalid_rate: reports.reduce((n, r) => n + r.invalid, 0) / 54,
      schema_invalid_rate: 0,
    } }], schema_applicable: false, schema_note: 'Historical prompt did not request evidence_checks; zero is a transport placeholder, not measured adherence.', evidence: files.map(file => ({ path: file, sha256: sha(fs.readFileSync(file)) })), screen_passed: false };
  }
  if (![1, 2].includes(format)) throw new Error('format must be0,1,2');
  const dir = path.join(EXP, 'raw/autoscilab-02', format === 1 ? 'structured' : 'consistency');
  const frozen = read(path.join(dir, 'frozen.json')); screen.validateFrozen(frozen);
  const receipts = new Map(), schema = [], files = [];
  let memberFalse = 0;
  for (const c of frozen.cases) {
    const file = path.join(dir, 'candidate', c.id + '.json'); files.push(file);
    if (!fs.existsSync(file)) { schema.push({ case_id: c.id, errors: ['missing_case'], invalid_responses: 3 }); continue; }
    const r = read(file); model.validateReceipt(r, frozen, c, 'candidate', 1); receipts.set(c.id, r);
    for (const e of c.expected) memberFalse += [0, 1, 2].filter(i => covered(r.members?.[i]?.[e.point_index]) && !covered(e.event)).length;
    const audits = lastAudits(r);
    if (audits.length !== 3) { schema.push({ case_id: c.id, errors: ['missing_votes'], invalid_responses: 3 }); continue; }
    for (const a of audits) {
      let errors;
      try {
        if (a.p_validation_outcome !== 'valid') throw new Error('handler_invalid');
        const output = JSON.parse(a.p_raw_response.choices[0].message.content);
        const input = JSON.parse(a.p_request_payload.provider_request.messages[1].content);
        errors = checkSchema(output, input);
      } catch (error) { errors = [String(error.message || error)]; }
      schema.push({ case_id: c.id, request_id: a.p_request_id, errors, invalid_responses: Number(errors.length > 0) });
    }
  }
  const scored = screen.summarize(frozen, receipts), schemaInvalid = schema.reduce((n, r) => n + r.invalid_responses, 0);
  return { format, historical: false, observations: [{ inputs: { format }, observables: {
    member_false_credit_rate: memberFalse / 81,
    majority_error_rate: (scored.candidate.total - scored.candidate.correct) / scored.candidate.total,
    handler_invalid_rate: scored.candidate.errors / scored.candidate.total,
    schema_invalid_rate: schemaInvalid / 18,
  } }], ...scored, member_false_credit: memberFalse, schema_invalid_responses: schemaInvalid, schema_total: 18, schema,
    screen_passed: scored.candidate.correct === 27 && memberFalse === 0 && schemaInvalid === 0,
    evidence: files.filter(fs.existsSync).map(file => ({ path: file, sha256: sha(fs.readFileSync(file)) })), measurement_source_sha256: sha(fs.readFileSync(__filename)), production_ready: false };
}
module.exports = { checkSchema, lastAudits, measure };
if (require.main === module) {
  const format = Number(process.argv[2]), out = path.resolve(process.argv[3] || '');
  if (!out.startsWith(path.join(EXP, 'raw/autoscilab-02') + path.sep)) throw new Error('Output must be in raw/autoscilab-02');
  const result = measure(format); fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, JSON.stringify(result, null, 2) + '\n', { flag: 'wx' });
  fs.writeFileSync(out.replace(/\.json$/, '.observations.json'), JSON.stringify(result.observations, null, 2) + '\n', { flag: 'wx' });
  console.log(JSON.stringify({ output: out, observations: result.observations, candidate: result.candidate, member_false_credit: result.member_false_credit, schema_invalid_responses: result.schema_invalid_responses, screen_passed: result.screen_passed }));
}
