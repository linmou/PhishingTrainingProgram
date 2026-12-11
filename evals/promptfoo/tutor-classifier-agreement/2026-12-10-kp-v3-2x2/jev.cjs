#!/usr/bin/env node
// Purpose: construct cumulative v3 KP-state questions and make one auditable Jev HTTP attempt.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const r = require('../2026-12-07-kp-overlap-cooperation/replay.cjs');
const ENV_FILE = '/Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram/tutor-system/.env';
const RULES = 'Judge whether the assessed learner has cumulatively completed every task actually contained in this knowledge point, using only this learner\'s own statements through the latest message. Observation identifies something visible; Understanding states knowledge; Behavior names or chooses a positive safe action. Ordinary paraphrases and short contextual answers count. Content the learner states themselves counts even when echoed from the tutor; bare agreement or a yes/no reply demonstrates no task. One alternative joined by or suffices; every part joined by and is required. Overlapping meaning can satisfy multiple tasks. Do not add requirements from titles, examples, or tutor questions. Tutor and other learners\' statements do not count as learner evidence. Earlier evidence persists unless later contradicted; an unrelated latest message does not erase it. This is cumulative KP state, not whether the latest message alone merits a new event.';
const RULES_V32 = 'Judge cumulative KP completeness using only the assessed learner\'s own statements. Every task actually contained in the KP (Observation, Understanding, Behavior) is required. Within each task, a vague or loose expression of its core idea counts; implied steps and parts joined by and need not be stated separately. One listed alternative suffices. Leniency never crosses tasks: a precaution does not supply a missing observation or understanding. Content stated by the learner counts even when echoed from the tutor; tutor and other learners\' words alone, bare agreement, yes/no replies, and clearly different actions do not count. Do not add requirements from titles, examples, or tutor questions. Earlier evidence persists unless contradicted and is restored only by learner repair. Owner anchors: "the link is weird" completes Account KP4 domain Observation; "i wouldnt click, id check the app" completes Account KP1 stay-calm Behavior; "after is better" completes Movie KP2 publish-after-leaving Behavior; "take it down", referring to the address line, completes Location KP1 remove-post Behavior. Each anchor completes only its task, not another missing task. Judge cumulative state, not whether the latest message alone merits a new event.';
function loadEnv() {
  const dotenv = require(path.join(r.ROOT, 'tutor-system/node_modules/dotenv'));
  const env = dotenv.parse(fs.readFileSync(ENV_FILE));
  for (const key of ['JEV_API', 'JEV_BASE_URL', 'JEV_MODEL']) if (!env[key]) throw new Error('Missing ' + key + ' in ' + ENV_FILE);
  return env;
}
function buildRequest({ scenario, post, history, message, items, jev_rules = 'v3.1' }, model) {
  if (!['v3.1', 'v3.2'].includes(jev_rules)) throw new Error('Invalid Jev rules');
  const speaker = m => m.user_id === message.user_id ? 'assessed learner' : m.user_role === 'tutor' ? 'tutor' : 'other learner';
  const index = history.findIndex(m => m.id === message.id);
  if (index < 0) throw new Error('Jev focus message missing from frozen history');
  return { model, state: { scenario, scenario_post: post,
    conversation: history.slice(0, index).map(m => ({ speaker: speaker(m), text: m.content })),
    latest_message: { speaker: 'assessed learner', text: message.content } },
  questions: Object.fromEntries(items.map((item, i) => ['kp_' + i, { type: 'noul',
    instructions: { knowledge_point: item.area_text, statement: jev_rules === 'v3.2' ? RULES_V32 : RULES },
    criteria: { true: 'Every required task has cumulative owned learner evidence and no unrepaired later contradiction.',
      false: 'At least one required task is missing, incomplete, or contradicted without subsequent learner repair.' } }])) };
}
function probabilities(result, count) {
  if (result.error) throw new Error(result.error);
  const payload = result.payload;
  const values = Array.from({ length: count }, (_, i) => payload?.answers?.['kp_' + i]?.noul);
  if (values.some(p => typeof p !== 'number' || !Number.isFinite(p) || p < 0 || p > 1)) throw new Error('Invalid Jev probabilities');
  return values;
}
async function callJev(body, kind, settings) {
  if (kind !== 'jev') throw new Error('Jev transport received wrong call kind');
  const env = loadEnv(), endpoint = env.JEV_BASE_URL.replace(/\/+$/, '') + '/v1/systemone';
  if (body.model !== env.JEV_MODEL || settings.model !== env.JEV_MODEL || (settings.endpoint && endpoint !== settings.endpoint)) throw new Error('Frozen Jev configuration drift');
  const started = new Date().toISOString();
  try {
    const response = await fetch(endpoint, { method: 'POST', headers: { Authorization: 'Bearer ' + env.JEV_API, 'Content-Type': 'application/json' },
      body: JSON.stringify(body), signal: AbortSignal.timeout(settings.timeout_ms || 90000) });
    const raw = await response.text(), attempts = [{ started, completed: new Date().toISOString(), status: response.status, raw }];
    if (!response.ok) return { endpoint, attempts, error: 'HTTP ' + response.status };
    try { return { endpoint, attempts, payload: JSON.parse(raw), text: raw }; }
    catch { return { endpoint, attempts, error: 'Invalid Jev response JSON' }; }
  } catch (error) {
    return { endpoint, attempts: [{ started, completed: new Date().toISOString(), error: error.message,
      cause: error.cause ? { code: error.cause.code, message: error.cause.message } : null }], error: error.message };
  }
}
module.exports = { RULES, RULES_V32, loadEnv, buildRequest, probabilities, callJev };
