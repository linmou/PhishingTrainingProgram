#!/usr/bin/env node
// Purpose: group identical blinded tutor contexts once, preserving every response and excluding classifier gold or arm metadata.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const assert = require('node:assert/strict');
const dir = process.argv[2] ? path.resolve(process.argv[2]) : path.join(__dirname, 'raw/tutor-04');
assert(dir.startsWith(path.join(__dirname, 'raw') + path.sep), 'Review evidence must stay inside experiment raw/');
const input = fs.readFileSync(path.join(dir, 'blind.json'));
const parsed = JSON.parse(input);
const groups = new Map();
const ids = new Set();
for (const row of parsed.cases) {
  const fields = ['context', 'error', 'id', 'kps', 'learner_evidence', 'response'];
  if (Object.hasOwn(row, 'available')) { assert.equal(typeof row.available, 'boolean'); fields.push('available'); }
  assert.deepEqual(Object.keys(row).sort(), fields.sort());
  assert(!ids.has(row.id)); ids.add(row.id);
  const context = { context: row.context, kps: row.kps, learner_evidence: row.learner_evidence };
  const hash = crypto.createHash('sha256').update(JSON.stringify(context)).digest('hex');
  if (!groups.has(hash)) groups.set(hash, { id: hash, ...context, responses: [] });
  groups.get(hash).responses.push({ id: row.id, response: row.response, error: row.error });
}
assert.equal([...groups.values()].reduce((n, g) => n + g.responses.length, 0), parsed.cases.length);
const out = { source_sha256: crypto.createHash('sha256').update(input).digest('hex'), rubric: 'normal-tutor-progress-v1', response_count: ids.size, groups: [...groups.values()] };
fs.writeFileSync(path.join(dir, 'review-groups.json'), JSON.stringify(out, null, 2) + '\n', { flag: 'wx' });
console.log(JSON.stringify({ groups: groups.size, responses: ids.size }));
