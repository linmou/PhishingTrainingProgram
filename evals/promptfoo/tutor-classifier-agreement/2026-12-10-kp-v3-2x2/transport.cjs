#!/usr/bin/env node
// Purpose: bound actual requests and durably resume every logical call and HTTP retry.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const sha = value => crypto.createHash('sha256').update(JSON.stringify(value)).digest('hex');
function save(file, value) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const temporary = file + '.' + crypto.randomUUID() + '.tmp';
  fs.writeFileSync(temporary, JSON.stringify(value, null, 2) + '\n', { flag: 'wx' });
  fs.renameSync(temporary, file);
}
function limiter(cap) {
  if (!Number.isInteger(cap) || cap < 1) throw new Error('num-workers must be a positive integer');
  let active = 0, peak = 0;
  const queue = [];
  return {
    async call(fn) {
      if (active >= cap) await new Promise(resolve => queue.push(resolve));
      else active++;
      peak = Math.max(peak, active);
      try { return await fn(); }
      finally { const next = queue.shift(); if (next) next(); else active--; }
    },
    peak: () => peak,
  };
}
function retryable(result) {
  const status = result.attempts?.at(-1)?.status ?? result.status;
  // A network failure (no HTTP status, e.g. "fetch failed") is transient like 429/5xx.
  return Boolean(result.error) && (status === undefined || status === null || status === 429 || (status >= 500 && status <= 599));
}
function journalCall(file, identity, invoke, limit, options = {}) {
  const maxAttempts = options.maxAttempts ?? 6;
  const sleep = options.sleep || (ms => new Promise(resolve => setTimeout(resolve, ms)));
  const random = options.random || Math.random;
  const journal = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : { identity, calls: [] };
  if (sha(journal.identity) !== sha(identity)) throw new Error('Call receipt identity drift');
  const consumed = new Set();
  let resumedUnfinished = false;
  const persist = () => save(file, journal);
  return async (messages, kind, settings) => {
    const request = { messages, kind, settings }, requestHash = sha(request);
    // Parallel vote repairs may finish in a different order on replay. Match their
    // exact requests, consuming one receipt per occurrence of identical requests.
    let index = journal.calls.findIndex((entry, i) => !consumed.has(i) && entry.request_sha256 === requestHash);
    let entry = index < 0 ? null : journal.calls[index];
    if (!entry && !resumedUnfinished && journal.calls.some((_, i) => !consumed.has(i))) throw new Error('Resume request drift');
    if (index < 0) index = journal.calls.length;
    consumed.add(index);
    if (entry?.completed) return structuredClone(entry.result);
    if (entry) resumedUnfinished = true;
    if (!entry) {
      entry = { request_sha256: requestHash, request, attempts: [], completed: false };
      journal.calls[index] = entry;
    }
    // An interrupted response has unknown billing; retain it and count it against the attempt cap.
    for (const attempt of entry.attempts) if (!attempt.completed_at) attempt.interrupted = true;
    let result = entry.attempts.at(-1)?.result;
    while (entry.attempts.length < maxAttempts) {
      if (result && !retryable(result)) break;
      const number = entry.attempts.length + 1;
      const delay = number === 1 ? 0 : Math.floor(Math.min(30000, 1000 * 2 ** (number - 2)) * (0.5 + random() * 0.5));
      if (delay) await sleep(delay);
      const attempt = { number, delay_ms: delay, started_at: new Date().toISOString() };
      entry.attempts.push(attempt); persist();
      try { result = await limit.call(() => invoke(messages, kind, { ...settings, transport_attempts: 1 })); }
      catch (error) { result = { error: error.message }; }
      attempt.result = result; attempt.completed_at = new Date().toISOString(); persist();
    }
    result ||= { error: 'Interrupted request exhausted transport attempt cap' };
    entry.result = { ...result, transport_attempts: structuredClone(entry.attempts) };
    entry.completed = true; persist();
    return structuredClone(entry.result);
  };
}
async function seededSimulatorCall(messages, kind, settings) {
  if (kind !== 'simulator' || !Number.isInteger(settings.seed)) throw new Error('Invalid seeded simulator call');
  const { ROOT } = require('../2026-12-07-kp-overlap-cooperation/replay.cjs');
  const dotenv = require(path.join(ROOT, 'tutor-system/node_modules/dotenv'));
  const env = { ...dotenv.parse(fs.readFileSync(path.join(ROOT, 'tutor-system/.env'))), ...process.env };
  if (!env.OAI_API_KEY || !env.OAI_BASE_URL) throw new Error('Missing OAI_API_KEY or OAI_BASE_URL');
  const endpoint = env.OAI_BASE_URL.replace(/\/+$/, '');
  const request = { model: settings.model, messages, temperature: settings.target_temperature,
    max_tokens: settings.target_max_tokens, enable_thinking: settings.target_enable_thinking, seed: settings.seed };
  const started = new Date().toISOString();
  try {
    const response = await fetch(endpoint + '/chat/completions', { method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + env.OAI_API_KEY },
      body: JSON.stringify(request), signal: AbortSignal.timeout(settings.timeout_ms) });
    const raw = await response.text(), attempts = [{ started, completed: new Date().toISOString(), status: response.status, raw }];
    if (!response.ok) return { request, endpoint, attempts, error: 'HTTP ' + response.status };
    const payload = JSON.parse(raw);
    return { request, endpoint, attempts, payload, text: payload.choices?.[0]?.message?.content || '' };
  } catch (error) {
    return { request, endpoint, attempts: [{ started, completed: new Date().toISOString(), error: error.message,
      cause: error.cause ? { code: error.cause.code, message: error.cause.message } : null }], error: error.message };
  }
}
module.exports = { save, limiter, retryable, journalCall, seededSimulatorCall };
