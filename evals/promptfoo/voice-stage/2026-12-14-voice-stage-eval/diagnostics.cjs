#!/usr/bin/env node
// Purpose: preserve repetition, realized-mode, repair and token-usage diagnostics without changing gates.
'use strict';
const { fs, path, DIR, read, save } = require('./common.cjs');
const { count } = require('./summarize.cjs');
const loadDir = dir => fs.readdirSync(path.join(DIR, 'raw', dir)).map(file => read(path.join(DIR, 'raw', dir, file)));
const pairs = loadDir('pairs');
const scores = loadDir('scores');
const outputs = loadDir('outputs');
const calls = loadDir('calls');
const repetitions = [1, 2, 3].map(rep => ({ repetition_id: rep, pair_discrimination: Object.fromEntries(['baseline', 'candidate'].map(arm => [arm, count(pairs.filter(p => p.arm === arm && p.repetition_id === rep))])), meaning_preservation: count(scores.filter(s => s.arm === 'candidate' && s.repetition_id === rep).map(s => s.results.find(r => r.metric === 'meaning_preservation'))) }));
const modes = [];
for (const mode of ['guard', 'protective_instruction']) {
  const selected = outputs.filter(o => o.arm === 'candidate' && (mode === 'guard' ? o.decision.guard_mode : o.decision.instruction === mode));
  const ids = new Set(selected.map(o => o.generation_id));
  modes.push({ realized_partition: mode, count: selected.length, meaning_preservation: count(scores.filter(s => s.arm === 'candidate' && ids.has(s.generation_id)).map(s => s.results.find(r => r.metric === 'meaning_preservation'))) });
}
const modelUsage = {};
for (const call of calls) {
  const row = modelUsage[call.request.model] ||= { calls: 0, provider_attempts: 0, prompt_tokens: 0, completion_tokens: 0, total_tokens: 0, missing_usage: 0, transport_failures: 0 };
  row.calls++; row.provider_attempts += call.attempts.length;
  if (!call.payload?.usage) row.missing_usage++;
  for (const field of ['prompt_tokens', 'completion_tokens', 'total_tokens']) row[field] += call.payload?.usage?.[field] || 0;
  row.transport_failures += call.attempts.filter(a => a.error || a.status !== 200).length;
}
const result = { timestamp: new Date().toISOString(), repetitions, realized_mode_diagnostics: modes, model_usage: modelUsage, baseline_repair_generations: outputs.filter(o => o.arm === 'baseline' && o.calls.length > 1).map(o => o.generation_id), candidate_repair_generations: outputs.filter(o => o.arm === 'candidate' && o.calls.length > 1).map(o => o.generation_id), unchanged_rewrites: outputs.filter(o => o.arm === 'candidate' && o.draft === o.suggested_response).length, scope: 'Diagnostic only; frozen gates use pooled repetitions and expected mode/protective partitions.' };
save(path.join(DIR, 'diagnostics.json'), result);
console.log(JSON.stringify(result));
