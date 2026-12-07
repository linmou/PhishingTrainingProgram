#!/usr/bin/env node
// Purpose: audit a frozen simulation cohort and retain aggregate outcomes plus a local hash manifest, without assigning semantic gold.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const sim = require('./simulate.cjs');
const digest = bytes => crypto.createHash('sha256').update(bytes).digest('hex');
const read = file => JSON.parse(fs.readFileSync(file, 'utf8'));
const count = (obj, key) => { obj[key] = (obj[key] || 0) + 1; };

function invalidReasons(audit) {
  const request = JSON.parse(audit.p_request_payload.provider_request.messages[1].content);
  let output;
  try { output = JSON.parse(audit.p_raw_response.choices[0].message.content); }
  catch { return ['invalid_json']; }
  if (!output || typeof output !== 'object' || Array.isArray(output)) return ['invalid_output_shape'];
  if (!Array.isArray(output.events)) return ['events_not_array'];
  const reasons = new Set();
  const kinds = ['initial_signal', 'demonstrated_understanding', 'contradiction', 'post_repair_signal', 'spontaneous_transfer'];
  if (output.events.length > request.items.length) reasons.add('too_many_events');
  if (new Set(output.events.map(e => e?.item_id)).size !== output.events.length) reasons.add('duplicate_item');
  if (typeof output.explanation !== 'string' || !output.explanation.trim()) reasons.add('empty_overall_explanation');
  for (const event of output.events) {
    if (!event || typeof event !== 'object' || Array.isArray(event)) { reasons.add('invalid_event_shape'); continue; }
    if (!request.items.some(item => item.id === event.item_id)) reasons.add('unknown_item');
    if (!kinds.includes(event.kind)) reasons.add('invalid_event_kind');
    if (!['action', 'recognition', 'explanation'].includes(event.evidence_type)) reasons.add('invalid_evidence_type');
    if (event.evidence_message_id !== request.evidence_message_id) reasons.add('wrong_message_id');
    if (typeof event.evidence_quote !== 'string' || !event.evidence_quote.trim()) reasons.add('empty_quote');
    else if (!request.message.content.includes(event.evidence_quote)) reasons.add('noncontiguous_quote');
    if (typeof event.explanation !== 'string' || !event.explanation.trim()) reasons.add('empty_event_explanation');
  }
  return reasons.size ? [...reasons].sort() : ['unresolved_contract_violation'];
}

function audit(run) {
  const frozen = read(path.join(run, 'frozen.json'));
  sim.validateFrozen(frozen);
  const jobs = sim.jobsFor(frozen), manifest = [], arms = {}, strata = {}, failures = {};
  let started, ended;
  const register = file => {
    const bytes = fs.readFileSync(file);
    manifest.push({ path: path.relative(run, file), sha256: digest(bytes), size_bytes: bytes.length });
    return bytes;
  };
  register(path.join(run, 'frozen.json'));
  for (const job of jobs) {
    const file = sim.sessionFile(run, job), d = JSON.parse(register(file));
    if (!d.completed || d.frozen_sha256 !== frozen.fingerprint || d.arm !== job.arm.id ||
        d.scenario !== job.scenario.title || d.persona !== job.persona || d.repetition !== job.rep) {
      throw new Error('Incomplete or mismatched session: ' + path.relative(run, file));
    }
    const reason = d.termination?.reason;
    if (!['consolidation', 'truncation', 'error'].includes(reason)) throw new Error('Unknown termination');
    started = !started || d.started_at < started ? d.started_at : started;
    ended = !ended || d.completed_at > ended ? d.completed_at : ended;
    const key = `${d.arm}|${d.scenario}|${d.persona}`;
    const groups = [arms[d.arm] ||= {}, strata[key] ||= {}];
    for (const group of groups) {
      count(group, 'sessions'); count(group, reason);
      group.learner_turns = (group.learner_turns || 0) + d.learners.length;
      if (reason === 'consolidation') {
        const open = d.final_items.filter(i => ['pending', 'partially_covered', 'needs_review'].includes(i.status)).length;
        group.open_kps_at_consolidation = (group.open_kps_at_consolidation || 0) + open;
        if (open) count(group, 'consolidations_with_open_kps');
      }
    }
    if (reason === 'error') {
      const key = `${d.termination.phase}:${d.termination.error}`;
      const failure = failures[key] ||= { sessions: 0, invalid_attempts: 0, attempt_contract_violations: {} };
      failure.sessions++;
      for (const a of d.learners.at(-1)?.classification?.audits || []) {
        if (a.p_validation_outcome !== 'invalid') continue;
        failure.invalid_attempts++;
        for (const reason of invalidReasons(a)) count(failure.attempt_contract_violations, reason);
      }
    }
  }
  for (const group of [...Object.values(arms), ...Object.values(strata)]) {
    for (const name of ['consolidation', 'truncation', 'error', 'consolidations_with_open_kps', 'open_kps_at_consolidation']) group[name] ||= 0;
    group.mean_learner_turns_all_sessions = group.learner_turns / group.sessions;
    group.d1_open_kps_per_consolidation = group.consolidation ? group.open_kps_at_consolidation / group.consolidation : null;
  }
  for (const file of ['blind-key.json', 'holdout-units.json', 'ngram-overlap.json']) register(path.join(run, file));
  const key = read(path.join(run, 'blind-key.json'));
  const expectedPaths = new Set(jobs.map(job => path.relative(run, sim.sessionFile(run, job))));
  const mappedPaths = key.order.map(id => key.sessions[id]?.session);
  if (key.frozen_sha256 !== frozen.fingerprint || key.order.length !== jobs.length ||
      new Set(key.order).size !== jobs.length || Object.keys(key.sessions).length !== jobs.length ||
      new Set(mappedPaths).size !== jobs.length || mappedPaths.some(file => !expectedPaths.has(file))) throw new Error('Blind export mismatch');
  for (const id of key.order) register(path.join(run, 'blind', id + '.md'));
  let terminalActions = null;
  const terminalFile = path.join(run, 'terminal-actions.json');
  if (fs.existsSync(terminalFile)) {
    const annotations = JSON.parse(register(terminalFile));
    if (annotations.length !== jobs.length || new Set(annotations.map(a => a.room_id)).size !== jobs.length ||
        annotations.some(a => !key.sessions[a.room_id])) throw new Error('Terminal annotation cohort mismatch');
    terminalActions = {};
    for (const annotation of annotations) {
      const entry = key.sessions[annotation.room_id], session = read(path.join(run, entry.session));
      const last = session.transcript.at(-1);
      if (annotation.ends_with_tutor !== (last?.user_role === 'tutor') ||
          (annotation.ends_with_tutor ? typeof annotation.requests_next_learner_turn !== 'boolean' : annotation.requests_next_learner_turn !== null)) throw new Error('Terminal annotation speaker mismatch');
      const group = terminalActions[entry.arm] ||= { sessions: 0, declared_consolidations: 0, consolidation_requests_next_turn: 0 };
      group.sessions++;
      if (session.termination.reason === 'consolidation') {
        group.declared_consolidations++;
        if (annotation.requests_next_learner_turn) group.consolidation_requests_next_turn++;
      }
    }
  }
  manifest.sort((a, b) => a.path.localeCompare(b.path));
  const manifestText = JSON.stringify({ run_id: frozen.run_id, files: manifest }, null, 2) + '\n';
  const manifestPath = path.join(run, 'audit-manifest.json');
  fs.writeFileSync(manifestPath, manifestText);
  const summary = { run_id: frozen.run_id, frozen_sha256: frozen.fingerprint,
    audited_at: new Date().toISOString(), started_at: started, completed_at: ended,
    scheduled_sessions: jobs.length, verified_sessions: jobs.length, by_arm: arms, by_arm_scenario_persona: strata,
    terminal_failures: failures, terminal_actions: terminalActions, ngram_overlap: read(path.join(run, 'ngram-overlap.json')).arms,
    manifest: { path: path.relative(__dirname, manifestPath), sha256: digest(manifestText),
      file_count: manifest.length, size_bytes: manifest.reduce((n, file) => n + file.size_bytes, 0) },
    interpretation: 'Execution and label-free diagnostics only. Error sessions remain in the cohort. Contract violation counts may overlap. No gold-based accuracy or candidate acceptance is inferred.' };
  const dest = path.join(__dirname, 'results', frozen.run_id + '-audit.json');
  fs.writeFileSync(dest, JSON.stringify(summary, null, 2) + '\n');
  console.log(JSON.stringify({ output: dest, sessions: jobs.length, by_arm: arms, failures, manifest: summary.manifest }, null, 2));
  return summary;
}
module.exports = { audit, invalidReasons };
if (require.main === module) {
  if (process.argv.length !== 3) throw new Error('Usage: node audit_sim.cjs raw/sim/RUN');
  audit(path.resolve(process.argv[2]));
}
