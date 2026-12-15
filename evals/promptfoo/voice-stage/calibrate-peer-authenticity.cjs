#!/usr/bin/env node
// Purpose: calibrate the peer_classmate_voice judge against independently authored labels before it gates refinement.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const DIR = __dirname;
const { call } = require('../v1/runner.js');

const JUDGE = { model: 'deepseek-v4.1-flash', judge_temperature: 0, judge_max_tokens: 2000, judge_enable_thinking: false, transport_attempts: 2, timeout_ms: 90000 };
const rubric = JSON.parse(fs.readFileSync(path.join(DIR, 'rubrics.peer-authenticity.json'), 'utf8')).rubrics.peer_classmate_voice;
const items = JSON.parse(fs.readFileSync(path.join(DIR, 'calibration-peer-authenticity.json'), 'utf8')).peer_classmate_voice;

(async () => {
  const results = [];
  for (const item of items) {
    const evidence = Object.fromEntries(rubric.allowed_inputs.map(key => [key, item[key]]));
    const response = await call([{ role: 'system', content: rubric.rubric }, { role: 'user', content: JSON.stringify(evidence) }], 'judge', JUDGE);
    let judged = null;
    try { judged = JSON.parse(response.text); } catch { /* evaluator error below */ }
    const status = !judged || typeof judged.pass !== 'boolean' ? 'error' : judged.pass === item.expected ? 'match' : 'mismatch';
    results.push({ id: item.id, kind: item.kind, expected: item.expected, judged: judged?.pass ?? null, status, reason: judged?.reason ?? response.error ?? response.text });
    console.error(item.id, status);
  }
  const summary = { matched: results.filter(r => r.status === 'match').length, total: results.length, errors: results.filter(r => r.status === 'error').length };
  fs.writeFileSync(path.join(DIR, 'peer-authenticity-calibration-result.json'), JSON.stringify({ judge: JUDGE, created_at: new Date().toISOString(), summary, results }, null, 2) + '\n');
  console.log(JSON.stringify(summary));
  for (const r of results.filter(r => r.status !== 'match')) console.log(r.id, r.kind, 'expected', r.expected, 'got', r.judged, '-', r.reason);
})();
