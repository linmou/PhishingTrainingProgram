#!/usr/bin/env node
// Purpose: estimate the factorial provider budget from retained Layer B request and token receipts.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { save } = require('./transport.cjs');
const old = require('../2026-12-07-kp-overlap-cooperation/simulate.cjs');
const r = require('../2026-12-07-kp-overlap-cooperation/replay.cjs');
function estimate(dir) {
  const frozen = JSON.parse(fs.readFileSync(path.join(dir, 'frozen.json'), 'utf8'));
  const totals = { sessions: 0, learner_turns: 0, logical_calls: 0, http_attempts: 0, calls_with_usage: 0, prompt_tokens: 0, completion_tokens: 0, error_sessions: 0 };
  const byPhase = {};
  for (const job of old.jobsFor(frozen)) {
    const file = old.sessionFile(dir, job), session = JSON.parse(fs.readFileSync(file, 'utf8'));
    totals.sessions++; totals.learner_turns += session.learners.length;
    if (session.termination.reason === 'error') totals.error_sessions++;
    for (const call of session.provider_calls) {
      totals.logical_calls++; totals.http_attempts += call.result?.attempts?.length || 0;
      const phase = byPhase[call.phase] ||= { calls: 0, calls_with_usage: 0, prompt_tokens: 0, completion_tokens: 0 };
      phase.calls++;
      const usage = call.result?.payload?.usage;
      if (usage && Number.isFinite(usage.prompt_tokens) && Number.isFinite(usage.completion_tokens)) {
        phase.calls_with_usage++; totals.calls_with_usage++;
        phase.prompt_tokens += usage.prompt_tokens; totals.prompt_tokens += usage.prompt_tokens;
        phase.completion_tokens += usage.completion_tokens; totals.completion_tokens += usage.completion_tokens;
      }
    }
  }
  return { purpose: 'Planning estimate, not a live-run bill or accuracy assessment.', source_run: dir, source_fingerprint: frozen.fingerprint,
    observed: totals, by_phase: byPhase,
    per_arm_45_sessions: Object.fromEntries(['learner_turns', 'logical_calls', 'http_attempts', 'prompt_tokens', 'completion_tokens'].map(k => [k, Math.ceil(totals[k] * 45 / totals.sessions)])),
    all_arms_180_sessions: Object.fromEntries(['learner_turns', 'logical_calls', 'http_attempts', 'prompt_tokens', 'completion_tokens'].map(k => [k, Math.ceil(totals[k] * 180 / totals.sessions)])),
    maximum_per_arm: { learner_turns: 630, normal_calls: 3150, calls_with_format_repairs: 5670, http_attempts_with_six_transport_tries: 34020 },
    caveats: ['Historical failures shorten trajectories; estimates can understate a successful run.', 'Token totals cover only calls returning usage; image transcriptions, new tasks and aligned prompts change lengths.', 'Two format attempts per tutor and per classifier vote, one simulator call per turn; bounded six transport attempts per logical call.', 'No provider pricing is assumed; dollar budget requires rates for both models and owner acceptance.'] };
}
module.exports = { estimate };
if (require.main === module) {
  const dir = process.argv[2] || path.join(r.EXP, 'raw/sim/layer-b-dev-01');
  const result = estimate(dir); save(path.join(__dirname, 'budget-estimate.json'), result); console.log(JSON.stringify(result, null, 2));
}
