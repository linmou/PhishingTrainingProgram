#!/usr/bin/env node
// Purpose: compare reply openings and prompt-listed casual markers on paired run-1 and candidate-2 outputs.
'use strict';
const assert = require('node:assert/strict');
const { fs, path, DIR, sha, read, save } = require('./common.cjs');
const OLD = path.join(DIR, '../2026-12-14-voice-stage-eval');
const manifest = read(path.join(OLD, 'raw/inventory-final.json'));
const hashes = new Map(manifest.files.map(f => [f.path, f.sha256]));
const markers = ['kinda', 'legit', 'super', 'pretty', 'ngl', 'for real', 'okay but', 'wait', 'bet', 'facts'];
const cases = [...read(path.join(DIR, 'raw/cases-development-ecological.json')), ...read(path.join(DIR, 'raw/cases-holdout.json'))];
const rows = [];
for (const c of cases) for (const role of ['peer', 'adult']) for (const rep of [1, 2, 3]) {
  const id = `${c.partition}--${c.id}--${role}--r${rep}`;
  for (const arm of ['baseline', 'candidate']) rows.push({ ...read(path.join(DIR, `raw/outputs/${id}-${arm}.json`)), expected_mode: c.expected.mode, diagnostic_arm: arm === 'candidate' ? 'candidate2' : 'baseline' });
  if (c.partition !== 'holdout') {
    const oldId = id.replace(/^regression--/, 'holdout--');
    const file = `raw/outputs/${oldId}-candidate.json`;
    const bytes = fs.readFileSync(path.join(OLD, file));
    assert.equal(sha(bytes), hashes.get(file));
    rows.push({ ...JSON.parse(bytes), generation_id: id, partition: c.partition, expected_mode: c.expected.mode, diagnostic_arm: 'candidate1' });
  }
}
const dist = words => Object.fromEntries([...words.reduce((m, x) => m.set(x, (m.get(x) || 0) + 1), new Map())].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])));
function describe(selected) {
  const tokens = selected.map(r => (r.suggested_response || '').toLowerCase().match(/[\p{L}\p{N}]+(?:['’][\p{L}]+)*/gu) || []);
  const startsYou = tokens.filter(t => t[0] === 'you').length;
  const casual = selected.filter(r => markers.some(m => new RegExp('\\b' + m.replace(/ /g, '\\s+') + '\\b', 'i').test(r.suggested_response || ''))).length;
  return { n: selected.length, first_word: dist(tokens.map(t => t[0] || '<empty>')), first_two_words: dist(tokens.map(t => t.slice(0, 2).join(' ') || '<empty>')), starts_you: { count: startsYou, denominator: selected.length, share: selected.length ? startsYou / selected.length : null }, at_least_one_casual_marker: { count: casual, denominator: selected.length, share: selected.length ? casual / selected.length : null } };
}
const table = [];
const groups = ['comparable_run1_cases', 'all', 'development', 'ecological', 'regression', 'holdout'];
for (const partition of groups) for (const mode of ['all', 'tutoring', 'guard']) for (const role of ['peer', 'adult']) for (const arm of ['baseline', 'candidate1', 'candidate2']) {
  const selected = rows.filter(r => r.role === role && r.diagnostic_arm === arm && (mode === 'all' || r.expected_mode === mode) && (partition === 'all' || partition === 'comparable_run1_cases' ? partition === 'all' || r.partition !== 'holdout' : r.partition === partition));
  if (selected.length) table.push({ partition, mode, role, arm, ...describe(selected) });
}
save(path.join(DIR, 'diversity.json'), { diagnostic_only: true, markers, tokenizer: 'Lowercase Unicode letters/numbers with internal apostrophes; ignore punctuation/emoji before first word. Starts You counts exact first token you (not your/youre). Marker regex is case-insensitive whole-word/phrase; lexical diagnostic, not a semantic score.', comparison: 'comparable_run1_cases uses identical 96 cases/576 drafts; holdout has no candidate1 comparator. Configured role retained for Guard; tutoring-only rows isolate active Peer/Adult voice.', source_run1_manifest_sha256: sha(fs.readFileSync(path.join(OLD, 'raw/inventory-final.json'))), table });
console.log(JSON.stringify(table.filter(r => r.partition === 'comparable_run1_cases' && r.mode === 'tutoring').map(({first_word, first_two_words, ...r}) => ({...r, top_first_words: Object.entries(first_word).slice(0,5)})), null, 2));
