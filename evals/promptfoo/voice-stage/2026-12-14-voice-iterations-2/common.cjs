#!/usr/bin/env node
// Purpose: preserve resumable experiment calls through the existing provider transport.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
if (!/^i[1-6]$/.test(process.env.VOICE_ITERATION || '')) throw new Error('Set VOICE_ITERATION=i1..i6');
const DIR = path.join(__dirname, 'raw', process.env.VOICE_ITERATION);
const ROOT = path.resolve(__dirname, '../../../..');
const { call } = require('../../v1/runner.js');
const sha = value => crypto.createHash('sha256').update(typeof value === 'string' || Buffer.isBuffer(value) ? value : JSON.stringify(value)).digest('hex');
const read = file => JSON.parse(fs.readFileSync(file, 'utf8'));
function save(file, data) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(data, null, 2) + '\n', { flag: 'wx' });
}
const JUDGE = { model: 'deepseek-v4.1-flash', judge_temperature: 0, judge_max_tokens: 2000, judge_enable_thinking: false, transport_attempts: 2, timeout_ms: 90000 };
async function request(id, messages, kind, settings, metadata) {
  const file = path.join(DIR, 'raw/calls', id + '.json');
  const fingerprint = sha({ messages, kind, settings, metadata });
  if (fs.existsSync(file)) {
    const cached = read(file);
    if (cached.fingerprint !== fingerprint) throw new Error('Resume input mismatch: ' + id);
    return cached;
  }
  const started_at = new Date().toISOString();
  const begin = Date.now();
  const response = await call(messages, kind, settings);
  // Endpoints are operational configuration, retained locally with bulk evidence.
  let parsed = null;
  try { parsed = JSON.parse(response.text); } catch { /* Preserve invalid output. */ }
  const item = { id, fingerprint, ...metadata, started_at, ended_at: new Date().toISOString(), latency_ms: Date.now() - begin, settings, ...response, parsed };
  save(file, item);
  return item;
}
async function pool(items, workers, label, execute) {
  let next = 0;
  let done = 0;
  const results = new Array(items.length);
  await Promise.all(Array.from({ length: workers }, async () => {
    for (;;) {
      const index = next++;
      if (index >= items.length) break;
      results[index] = await execute(items[index], index);
      console.log(`${new Date().toISOString()} ${label} ${++done}/${items.length}`);
    }
  }));
  return results;
}
function workersFrom(args) {
  const i = args.indexOf('--num-workers');
  const n = i < 0 ? 6 : Number(args[i + 1]);
  if (!Number.isInteger(n) || n < 1 || n > 32) throw new Error('--num-workers must be 1..32');
  return n;
}
function rubricMessages(rubric, evidence) {
  return [{ role: 'system', content: rubric.rubric }, { role: 'user', content: JSON.stringify(Object.fromEntries(rubric.allowed_inputs.map(key => [key, evidence[key]]))) }];
}
function rawManifest() {
  const files = [];
  function visit(dir) {
    if (!fs.existsSync(dir)) return;
    for (const name of fs.readdirSync(dir).sort()) {
      const file = path.join(dir, name);
      if (fs.statSync(file).isDirectory()) visit(file);
      else { const bytes = fs.readFileSync(file); files.push({ path: path.relative(DIR, file), size_bytes: bytes.length, sha256: sha(bytes) }); }
    }
  }
  visit(path.join(DIR, 'raw'));
  return { location: path.join(DIR, 'raw'), file_count: files.length, size_bytes: files.reduce((n, f) => n + f.size_bytes, 0), sha256: sha(files), files };
}
module.exports = { fs, path, DIR, ROOT, sha, read, save, JUDGE, request, pool, workersFrom, rubricMessages, rawManifest };
