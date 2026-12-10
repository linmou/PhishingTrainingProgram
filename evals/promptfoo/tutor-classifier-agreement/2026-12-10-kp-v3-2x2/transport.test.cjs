#!/usr/bin/env node
// transport.cjs: verify global in-flight limits, bounded retries, durable resume and retained failures with mocked transport.
'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { limiter, journalCall, save, retryable } = require('./transport.cjs');
const temporary = () => path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'kp-v3-transport-')), 'receipt.json');
const messages = [{ role: 'user', content: 'mock input' }];
test('global cap includes three simultaneous classifier votes and other sessions', async () => {
  const limit = limiter(2); let active = 0, peak = 0;
  await Promise.all(Array.from({ length: 20 }, () => limit.call(async () => {
    active++; peak = Math.max(peak, active); await new Promise(resolve => setImmediate(resolve)); active--;
  })));
  assert.equal(peak, 2); assert.equal(limit.peak(), 2);
  assert.throws(() => limiter(0), /positive integer/);
});
test('429 and all 5xx retry with exponential jitter; every attempt is durable', async () => {
  const file = temporary(), delays = [], status = [429, 500, 599, 200];
  const invoke = async () => { const s = status.shift(); return { attempts: [{ status: s }], ...(s !== 200 ? { error: 'HTTP ' + s } : { text: 'ok' }) }; };
  const call = journalCall(file, { run: 'a' }, invoke, limiter(1), { random: () => 0, sleep: async ms => delays.push(ms) });
  const result = await call(messages, 'target', {});
  assert.equal(result.text, 'ok'); assert.deepEqual(delays, [500, 1000, 2000]);
  const receipt = JSON.parse(fs.readFileSync(file));
  assert.equal(receipt.calls[0].attempts.length, 4);
  assert.ok(receipt.calls[0].attempts.every(a => a.started_at && a.completed_at && a.result));
  assert.equal(retryable({ error: 'HTTP 401', attempts: [{ status: 401 }] }), false);
  assert.equal(retryable({ error: 'fetch failed', attempts: [{ error: 'fetch failed' }] }), true);
  assert.equal(retryable({ text: 'ok', attempts: [{ status: 200 }] }), false);
});
test('resume reuses complete calls and unfinished successful responses without transport', async () => {
  const file = temporary(); let count = 0;
  let call = journalCall(file, { run: 'a' }, async () => { count++; return { text: 'saved', attempts: [{ status: 200 }] }; }, limiter(1));
  await call(messages, 'target', {});
  const journal = JSON.parse(fs.readFileSync(file)); journal.calls[0].completed = false; delete journal.calls[0].result; save(file, journal);
  call = journalCall(file, { run: 'a' }, async () => assert.fail('unexpected repeated paid call'), limiter(1));
  assert.equal((await call(messages, 'target', {})).text, 'saved'); assert.equal(count, 1);
  call = journalCall(file, { run: 'a' }, async () => assert.fail('unexpected call'), limiter(1));
  await assert.rejects(call([{ role: 'user', content: 'changed' }], 'target', {}), /request drift/);
  assert.throws(() => journalCall(file, { run: 'other' }, () => {}, limiter(1)), /identity drift/);
});
test('exhausted failures remain completed and do not silently disappear on resume', async () => {
  const file = temporary(); let count = 0;
  const make = () => journalCall(file, {}, async () => { count++; return { error: 'HTTP 503', attempts: [{ status: 503 }] }; }, limiter(1), { sleep: async () => {}, random: () => 0 });
  assert.equal((await make()(messages, 'target', {})).error, 'HTTP 503'); assert.equal(count, 6);
  assert.equal((await make()(messages, 'target', {})).error, 'HTTP 503'); assert.equal(count, 6);
});
test('an interrupted attempt remains recorded and consumes its bounded attempt slot', async () => {
  const file = temporary();
  await journalCall(file, {}, async () => ({ text: 'first', attempts: [{ status: 200 }] }), limiter(1))(messages, 'target', {});
  const journal = JSON.parse(fs.readFileSync(file));
  journal.calls[0].completed = false; delete journal.calls[0].result;
  delete journal.calls[0].attempts[0].completed_at; delete journal.calls[0].attempts[0].result; save(file, journal);
  const result = await journalCall(file, {}, async () => ({ text: 'resumed', attempts: [{ status: 200 }] }), limiter(1), { sleep: async () => {} })(messages, 'target', {});
  assert.equal(result.text, 'resumed'); assert.equal(result.transport_attempts.length, 2); assert.equal(result.transport_attempts[0].interrupted, true);
});
test('parallel vote repair receipts resume by request even when completion order reverses', async () => {
  const file = temporary(); let count = 0;
  const invoke = async (request) => {
    count++;
    if (request[0].content === 'vote') {
      const ordinal = count;
      if (ordinal === 1) await new Promise(resolve => setTimeout(resolve, 15));
      return { text: 'invalid-' + ordinal, attempts: [{ status: 200 }] };
    }
    return { text: 'repaired-' + request[0].content, attempts: [{ status: 200 }] };
  };
  const votes = async call => Promise.all([1, 2, 3].map(async () => {
    const first = await call([{ role: 'user', content: 'vote' }], 'target', {});
    return call([{ role: 'user', content: 'repair ' + first.text }], 'target', {});
  }));
  const original = await votes(journalCall(file, {}, invoke, limiter(3)));
  const resumed = await votes(journalCall(file, {}, async () => assert.fail('resume called transport'), limiter(3)));
  assert.deepEqual(resumed, original); assert.equal(count, 6);
});
