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
  return Boolean(result.error) && (status === 429 || (status >= 500 && status <= 599));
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
module.exports = { save, limiter, retryable, journalCall };
