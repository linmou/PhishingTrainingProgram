#!/usr/bin/env node
// Purpose: audit a frozen simulation cohort and retain aggregate outcomes plus a local hash manifest, without assigning semantic gold.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const sim = require('./simulate.cjs');
const legacy = require('../2026-12-07-kp-overlap-cooperation/simulate.cjs');
const { invalidReasons } = require('../2026-12-07-kp-overlap-cooperation/audit_sim.cjs');
const digest = bytes => crypto.createHash('sha256').update(bytes).digest('hex');
const read = file => JSON.parse(fs.readFileSync(file, 'utf8'));
const count = (obj, key) => { obj[key] = (obj[key] || 0) + 1; };

function auditJournal(journal, session, frozen, job) {
  const expected = { frozen: frozen.fingerprint, arm: job.arm.id, scenario: job.scenario.title, persona: job.persona, repetition: job.rep };
  if (JSON.stringify(journal.identity) !== JSON.stringify(expected)) throw new Error('Call journal identity mismatch');
  if (!Array.isArray(journal.calls) || journal.calls.length !== session.provider_calls.length) throw new Error('Call journal/session count mismatch');
  const counts = { logical_calls: journal.calls.length, transport_attempts: 0, mocked_transport_attempts: 0,
    recorded_http_attempts: 0, unknown_transport_attempts: 0, retry_attempts: 0 };
  const consumed = new Set();
  journal.calls.forEach(call => {
    // Concurrent vote repairs can replay in another order. Each exact request/result
    // occurrence must still be backed by one distinct durable journal receipt.
    const index = session.provider_calls.findIndex((evidence, i) => !consumed.has(i)
      && call.request_sha256 === digest(JSON.stringify({ messages: evidence.messages, kind: evidence.kind, settings: evidence.settings }))
      && JSON.stringify(call.result) === JSON.stringify(evidence.result));
    if (!call.completed || index < 0 || digest(JSON.stringify(call.request)) !== call.request_sha256) throw new Error('Call journal/session receipt mismatch');
    consumed.add(index);
    for (const [ordinal, attempt] of call.attempts.entries()) {
      if (attempt.number !== ordinal + 1) throw new Error('Attempt numbering mismatch');
      counts.transport_attempts++;
      if (ordinal) counts.retry_attempts++;
      const http = attempt.result?.attempts;
      if (!attempt.completed_at || !Array.isArray(http) || !http.length) counts.unknown_transport_attempts++;
      else if (http.every(value => value.mocked === true)) counts.mocked_transport_attempts++;
      else counts.recorded_http_attempts += http.filter(value => value.mocked !== true).length;
    }
  });
  if (frozen.mode === 'dry-run' && (counts.recorded_http_attempts || counts.unknown_transport_attempts)) throw new Error('Dry-run contains non-mock or unverified transport');
  return counts;
}

function audit(run) {
  const frozen = read(path.join(run, 'frozen.json'));
  sim.validateFrozen(frozen);
  const jobs = legacy.jobsFor(frozen), manifest = [], arms = {}, strata = {}, failures = {}, transport = {}, overlaps = {};
  let started, ended;
  const register = file => {
    const bytes = fs.readFileSync(file);
    manifest.push({ path: path.relative(run, file), sha256: digest(bytes), size_bytes: bytes.length });
    return bytes;
  };
  register(path.join(run, 'frozen.json'));
  for (const job of jobs) {
    const file = legacy.sessionFile(run, job), d = JSON.parse(register(file));
    if (!d.completed || d.frozen_sha256 !== frozen.fingerprint || d.arm !== job.arm.id ||
        d.scenario !== job.scenario.title || d.persona !== job.persona || d.repetition !== job.rep) {
      throw new Error('Incomplete or mismatched session: ' + path.relative(run, file));
    }
    if (d.mode !== frozen.mode || d.kp_version !== job.arm.kp_version ||
        d.prompt_variant !== job.arm.prompt_variant || JSON.stringify(d.prompt_hashes) !== JSON.stringify(job.arm.prompt_hashes)) throw new Error('Session factor metadata mismatch');
    const calls = JSON.parse(register(file + '.calls.json'));
    for (const [name, value] of Object.entries(auditJournal(calls, d, frozen, job))) transport[name] = (transport[name] || 0) + value;
    const overlap = legacy.ngramOverlap(d.transcript, frozen.meaning_units.scenarios[d.scenario]);
    const sums = overlaps[d.arm] ||= { 3: { matched: 0, total: 0 }, 4: { matched: 0, total: 0 } };
    for (const [n, value] of Object.entries(overlap)) { sums[n].matched += value.matched; sums[n].total += value.total; sums[n].fraction = sums[n].total ? sums[n].matched / sums[n].total : null; }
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
  const overlapFile = path.join(run, 'ngram-overlap.json');
  fs.writeFileSync(overlapFile, JSON.stringify({ frozen_sha256: frozen.fingerprint,
    definition: 'Learner-only 3/4-gram occurrence overlap against arm-invariant units, reused from Layer B.', arms: overlaps }, null, 2) + '\n');
  for (const file of ['blind-key.json', 'ngram-overlap.json']) register(path.join(run, file));
  const key = read(path.join(run, 'blind-key.json'));
  const expectedPaths = new Set(jobs.map(job => path.relative(run, legacy.sessionFile(run, job))));
  const mappedPaths = key.order.map(id => key.sessions[id]?.session);
  if (key.frozen_sha256 !== frozen.fingerprint || key.order.length !== jobs.length ||
      new Set(key.order).size !== jobs.length || Object.keys(key.sessions).length !== jobs.length ||
      new Set(mappedPaths).size !== jobs.length || mappedPaths.some(file => !expectedPaths.has(file))) throw new Error('Blind export mismatch');
  const actualBlind = fs.readdirSync(path.join(run, 'blind')).filter(name => name.endsWith('.md')).sort();
  if (JSON.stringify(actualBlind) !== JSON.stringify(key.order.map(id => id + '.md').sort())) throw new Error('Blind transcript file set mismatch');
  for (const id of key.order) {
    const entry = key.sessions[id], transcript = register(path.join(run, 'blind', id + '.md'));
    if (entry.session_sha256 !== digest(fs.readFileSync(path.join(run, entry.session))) || entry.transcript_sha256 !== digest(transcript)) throw new Error('Blind source/transcript hash mismatch');
  }
  const guide = path.join(run, 'blind/gold-labeling-guide-v3.txt');
  if (fs.existsSync(guide)) register(guide);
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
    mode: frozen.mode, transport, scheduled_sessions: jobs.length, verified_sessions: jobs.length, by_arm: arms, by_arm_scenario_persona: strata,
    terminal_failures: failures, terminal_actions: terminalActions, ngram_overlap: read(path.join(run, 'ngram-overlap.json')).arms,
    manifest: { path: path.relative(__dirname, manifestPath), sha256: digest(manifestText),
      file_count: manifest.length, size_bytes: manifest.reduce((n, file) => n + file.size_bytes, 0) },
    interpretation: 'Execution and label-free diagnostics only. Error sessions remain in the cohort. Contract violation counts may overlap. No gold-based accuracy or candidate acceptance is inferred.' };
  const dest = path.join(__dirname, 'results', frozen.run_id + '-audit.json');
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.writeFileSync(dest, JSON.stringify(summary, null, 2) + '\n');
  console.log(JSON.stringify({ output: dest, sessions: jobs.length, mode: frozen.mode, transport, by_arm: arms, failures, manifest: summary.manifest }, null, 2));
  return summary;
}
module.exports = { audit, auditJournal, invalidReasons };
if (require.main === module) {
  if (process.argv.length !== 3) throw new Error('Usage: node audit_sim.cjs RUN_DIRECTORY');
  audit(path.resolve(process.argv[2]));
}
