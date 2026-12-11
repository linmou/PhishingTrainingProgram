#!/usr/bin/env node
// Purpose: export blind transcripts and reuse Layer B two-labeler comparison/adjudication with v3 evidence rules.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const merge = require('../2026-12-07-kp-overlap-cooperation/merge_sim_gold.cjs');
const { expectedSessions } = require('./score.cjs');
const read = file => JSON.parse(fs.readFileSync(file, 'utf8'));
const sha = bytes => crypto.createHash('sha256').update(bytes).digest('hex');
const unit = value => typeof value === 'string' ? value : value.unit;
const json = value => JSON.stringify(value, null, 2) + '\n';
function writeAll(outputs, immutable = true) {
  for (const [file, text] of outputs) if (immutable && fs.existsSync(file) && fs.readFileSync(file, 'utf8') !== text) throw new Error('Immutable labeling artifact changed: ' + file);
  for (const [file, text] of outputs) {
    if (immutable && fs.existsSync(file)) continue;
    fs.mkdirSync(path.dirname(file), { recursive: true }); fs.writeFileSync(file, text, immutable ? { flag: 'wx' } : {});
  }
}
// standard 'v3.3' appends the generous-credit rules (gold-labeling-guide-v3.3.md) to the blind guide; the default keeps the frozen v3 guide.
function exportBlind(run, standard = 'v3.2') {
  if (!['v3.2', 'v3.3'].includes(standard)) throw new Error('Unknown labeling standard');
  const frozen = read(path.join(run, 'frozen.json')), seed = frozen.settings.blind_seed;
  const sessions = expectedSessions(frozen).map(expected => {
    const session = read(path.join(run, expected.relative));
    if (!session.completed || session.frozen_sha256 !== frozen.fingerprint || ['arm', 'scenario', 'persona', 'repetition'].some(field => session[field] !== expected[field])) throw new Error('Incomplete/stale cohort');
    if (!['error', 'consolidation', 'truncation'].includes(session.termination?.reason)) throw new Error('Invalid termination');
    const learnerIds = session.transcript.filter(m => m.user_role === 'student').map(m => m.id);
    if (JSON.stringify(learnerIds) !== JSON.stringify(session.learners.map(l => l.message_id))) throw new Error('Learner transcript mismatch');
    return { expected, session, order: sha(JSON.stringify([seed, frozen.fingerprint, expected.relative])) };
  }).sort((a, b) => a.order.localeCompare(b.order));
  const base = fs.readFileSync(path.join(__dirname, 'gold-labeling-guide-v3.md'), 'utf8');
  const guide = standard === 'v3.3' ? base + '\n\n' + fs.readFileSync(path.join(__dirname, 'gold-labeling-guide-v3.3.md'), 'utf8') : base;
  const key = { frozen_sha256: frozen.fingerprint, evidence_rules_sha256: sha(guide), evidence_standard: standard, seed, order: [], sessions: {} }, outputs = [], terminalTemplates = [];
  for (const [index, { expected, session }] of sessions.entries()) {
    const id = sha(JSON.stringify(['blind-v3', frozen.fingerprint, seed, index])).slice(0, 16);
    key.order.push(id); key.sessions[id] = { session: expected.relative, arm: expected.arm, scenario: expected.scenario, persona: expected.persona, repetition: expected.repetition,
      kp_version: session.kp_version, prompt_variant: session.prompt_variant, prompt_hashes: session.prompt_hashes, termination: session.termination };
    const text = ['# Post', session.post, '\n# Meaning units', ...frozen.meaning_units.scenarios[session.scenario].map(u => `- [${u.id}] ${u.component}: ${u.text}`),
      '\n# Conversation', ...session.transcript.map(m => `${m.user_role === 'student' ? `[LEARNER id=${m.id}]` : '[TUTOR]'} ${m.content}`), ''].join('\n');
    key.sessions[id].session_sha256 = sha(fs.readFileSync(path.join(run, expected.relative)));
    key.sessions[id].transcript_sha256 = sha(text);
    const last = session.transcript.at(-1);
    terminalTemplates.push({ room_id: id, final_message_id: last?.id ?? null, ends_with_tutor: last?.user_role === 'tutor',
      requests_next_learner_turn: null, source: null, note: '' });
    outputs.push([path.join(run, 'blind', id + '.md'), text]);
    for (const labeler of ['A', 'B']) outputs.push([path.join(run, 'label-templates', labeler, id + '.json'), json({ room_id: id,
      labels: session.learners.map(l => ({ message_id: l.message_id, demonstrates: [], contradicts: [], note: '' })) })]);
  }
  outputs.push([path.join(run, 'blind-key.json'), json(key)], [path.join(run, 'terminal-actions-template.json'), json(terminalTemplates)],
    [path.join(run, 'blind', 'gold-labeling-guide-v3.txt'), guide]);
  writeAll(outputs);
  return { transcripts: sessions.length, key: path.join(run, 'blind-key.json'), labeler_input: path.join(run, 'blind'), templates: path.join(run, 'label-templates') };
}
function verifyExport(run) {
  const frozen = read(path.join(run, 'frozen.json')), key = read(path.join(run, 'blind-key.json'));
  const expected = expectedSessions(frozen).map(e => e.relative).sort();
  if (key.frozen_sha256 !== frozen.fingerprint || JSON.stringify(Object.values(key.sessions).map(e => e.session).sort()) !== JSON.stringify(expected)) throw new Error('Blind cohort provenance mismatch');
  if (sha(fs.readFileSync(path.join(run, 'blind', 'gold-labeling-guide-v3.txt'))) !== key.evidence_rules_sha256) throw new Error('Blind evidence rules changed');
  const ids = Object.keys(key.sessions).sort();
  const files = fs.readdirSync(path.join(run, 'blind')).filter(f => f.endsWith('.md')).map(f => f.slice(0, -3)).sort();
  if (JSON.stringify(ids) !== JSON.stringify(files)) throw new Error('Blind transcript cohort mismatch');
  for (const [id, entry] of Object.entries(key.sessions)) {
    if (sha(fs.readFileSync(path.join(run, entry.session))) !== entry.session_sha256 || sha(fs.readFileSync(path.join(run, 'blind', id + '.md'))) !== entry.transcript_sha256) throw new Error('Blind source/transcript changed');
  }
}
function compare(run) {
  verifyExport(run);
  const result = merge.compare(run, false);
  // Existing merge validation and Cohen kappa are reused; this wrapper keeps outputs inside this run.
  const summary = { ...result.summary, labeler_model: 'record separately in labeling-provenance.json', evidence_rules: 'gold-labeling-guide-v3', acceptance: 'awaiting adjudication' };
  writeAll([[path.join(run, 'disagreements.json'), json(result.disagreements)], [path.join(run, 'labels-manifest.json'), json(result.files)], [path.join(run, 'interrater.json'), json(summary)]], false);
  return { ...result, summary };
}
function finalize(run) {
  verifyExport(run);
  const { rooms, disagreements, files, summary: oldSummary } = merge.compare(run, false);
  const key = r => JSON.stringify([r.room_id, r.message_id, r.unit, !!r.contradiction]);
  const expected = new Set(disagreements.map(key)), decisions = new Map();
  for (const ruling of read(path.join(run, 'adjudication.json'))) {
    const k = key(ruling);
    if (!expected.has(k) || decisions.has(k) || typeof ruling.ruling !== 'boolean' || !ruling.reason?.trim()) throw new Error('Invalid or duplicate adjudication');
    decisions.set(k, ruling.ruling);
  }
  if (decisions.size !== expected.size) throw new Error('Incomplete adjudication');
  const outputs = rooms.map(room => {
    const labels = room.mids.map((mid, i) => {
      const label = { message_id: mid, demonstrates: [], contradicts: [], note: '' };
      for (const kind of ['demonstrates', 'contradicts']) for (const u of room.uids) {
        const a = room.labels.A[i][kind].map(unit).includes(u), b = room.labels.B[i][kind].map(unit).includes(u);
        if (!(a === b ? a : decisions.get(key({ room_id: room.id, message_id: mid, unit: u, contradiction: kind === 'contradicts' })))) continue;
        const selected = (a ? room.labels.A : room.labels.B)[i][kind].find(value => unit(value) === u);
        label[kind].push(kind === 'contradicts' ? u : selected);
      }
      if (label.demonstrates.some(value => label.contradicts.includes(unit(value)))) throw new Error('Adjudicated contradiction conflicts with credit');
      return label;
    });
    return [path.join(run, 'labels-gold', room.id + '.json'), json({ room_id: room.id, labels })];
  });
  const record = { ...oldSummary, labeler_model: 'record separately in labeling-provenance.json', evidence_rules: 'gold-labeling-guide-v3', acceptance: 'adjudicated',
    evidence_rules_sha256: read(path.join(run, 'blind-key.json')).evidence_rules_sha256,
    input_files: files, adjudication_sha256: sha(fs.readFileSync(path.join(run, 'adjudication.json'))),
    gold_files: outputs.map(([file, text]) => ({ path: path.relative(run, file), sha256: sha(text) })) };
  outputs.push([path.join(run, 'gold-freeze.json'), json(record)]);
  writeAll(outputs); compare(run);
  return { frozen_gold: rooms.length, manifest: path.join(run, 'gold-freeze.json') };
}
module.exports = { exportBlind, compare, finalize };
if (require.main === module) {
  const [command, directory, standard] = process.argv.slice(2);
  if (!directory || !['export', 'compare', 'finalize'].includes(command) || (standard && command !== 'export')) throw new Error('Usage: node labeling.cjs export|compare|finalize RUN_DIRECTORY [v3.2|v3.3 for export]');
  const result = command === 'export' ? exportBlind(path.resolve(directory), standard || 'v3.2') : ({ compare, finalize })[command](path.resolve(directory));
  console.log(JSON.stringify(command === 'compare' ? result.summary : result));
}
