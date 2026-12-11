#!/usr/bin/env node
// Purpose: compare complete independent blind labels and freeze adjudicated simulation gold with input hashes.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const read = file => JSON.parse(fs.readFileSync(file, 'utf8'));
const sha = bytes => crypto.createHash('sha256').update(bytes).digest('hex');
const unit = value => typeof value === 'string' ? value : value.unit;
function save(file, data, frozen = false) {
  const text = JSON.stringify(data, null, 2) + '\n';
  fs.mkdirSync(path.dirname(file), { recursive: true });
  if (frozen && fs.existsSync(file)) {
    if (fs.readFileSync(file, 'utf8') !== text) throw new Error('Refusing to replace frozen file: ' + file);
    return;
  }
  fs.writeFileSync(file, text, frozen ? { flag: 'wx' } : {});
}
function collect(run) {
  const ids = fs.readdirSync(path.join(run, 'blind')).filter(n => n.endsWith('.md')).map(n => n.slice(0, -3)).sort();
  const rooms = [], files = [];
  for (const labeler of ['A', 'B']) {
    const actual = fs.readdirSync(path.join(run, 'labels-' + labeler)).filter(n => n.endsWith('.json')).map(n => n.slice(0, -5)).sort();
    if (JSON.stringify(actual) !== JSON.stringify(ids)) throw new Error('Incomplete or extra label files for ' + labeler + ': ' + actual.length + '/' + ids.length);
  }
  for (const id of ids) {
    const transcript = fs.readFileSync(path.join(run, 'blind', id + '.md'), 'utf8');
    const mids = [...transcript.matchAll(/^\[LEARNER id=([^\]]+)\]/gm)].map(m => m[1]);
    const uids = [...transcript.matchAll(/^- \[([^\]]+)\]/gm)].map(m => m[1]);
    if (!uids.length || new Set(mids).size !== mids.length || new Set(uids).size !== uids.length) throw new Error('Invalid transcript inventory: ' + id);
    const labels = {};
    for (const labeler of ['A', 'B']) {
      const relative = 'labels-' + labeler + '/' + id + '.json', file = path.join(run, relative);
      const bytes = fs.readFileSync(file), d = JSON.parse(bytes);
      files.push({ path: relative, sha256: sha(bytes), size_bytes: bytes.length });
      if (d.room_id !== id || JSON.stringify(d.labels?.map(l => l.message_id)) !== JSON.stringify(mids)) throw new Error('Message inventory mismatch: ' + relative);
      for (const label of d.labels) {
        for (const kind of ['demonstrates', 'contradicts']) {
          if (!Array.isArray(label[kind])) throw new Error('Missing label array: ' + relative);
          const values = label[kind].map(unit);
          if (new Set(values).size !== values.length || values.some(u => !uids.includes(u))) throw new Error('Duplicate or unknown unit: ' + relative);
        }
        if (label.demonstrates.map(unit).some(u => label.contradicts.map(unit).includes(u))) throw new Error('Conflicting label: ' + relative);
      }
      labels[labeler] = d.labels;
    }
    rooms.push({ id, mids, uids, labels });
  }
  return { rooms, files };
}
function agreement(pairs) {
  const n = pairs.length;
  if (!n) return { decisions: 0, agreement: null, cohen_kappa: null };
  const yesA = pairs.filter(p => p[0]).length, yesB = pairs.filter(p => p[1]).length;
  const observed = pairs.filter(p => p[0] === p[1]).length / n;
  const expected = (yesA * yesB + (n - yesA) * (n - yesB)) / n ** 2;
  return { decisions: n, positive_A: yesA, positive_B: yesB, agreement: observed,
    cohen_kappa: expected === 1 ? null : (observed - expected) / (1 - expected) };
}
function compare(run, persist = true) {
  const { rooms, files } = collect(run), disagreements = [], pairs = { demonstrates: [], contradicts: [] };
  const priorFreeze = path.join(run, 'gold-freeze.json');
  if (fs.existsSync(priorFreeze) && JSON.stringify(read(priorFreeze).input_files) !== JSON.stringify(files)) throw new Error('Frozen label inputs changed');
  for (const room of rooms) for (const [i, mid] of room.mids.entries()) for (const kind of Object.keys(pairs)) for (const u of room.uids) {
    const a = room.labels.A[i][kind].map(unit).includes(u), b = room.labels.B[i][kind].map(unit).includes(u);
    pairs[kind].push([a, b]);
    if (a !== b) disagreements.push({ room_id: room.id, message_id: mid, unit: u, contradiction: kind === 'contradicts', A: a, B: b });
  }
  const frozen = read(path.join(run, 'frozen.json'));
  const summary = { run_id: frozen.run_id, frozen_sha256: frozen.fingerprint, labeler_model: 'gpt-6-astra',
    rooms: rooms.length, learner_messages: rooms.reduce((n, room) => n + room.mids.length, 0),
    demonstration: agreement(pairs.demonstrates), contradiction: agreement(pairs.contradicts),
    disagreements: disagreements.length, disputed_transcripts: new Set(disagreements.map(d => d.room_id)).size,
    labels_manifest_sha256: sha(JSON.stringify(files)), acceptance: 'provisional; owner calibration pending' };
  if (persist) {
    save(path.join(run, 'disagreements.json'), disagreements);
    save(path.join(run, 'labels-manifest.json'), files);
    save(path.join(__dirname, 'results', frozen.run_id + '-interrater.json'), summary);
    console.log(JSON.stringify(summary, null, 2));
  }
  return { rooms, disagreements, summary, files };
}
function finalize(run) {
  const { rooms, disagreements, summary, files } = compare(run, false);
  const rulings = read(path.join(run, 'adjudication.json'));
  const key = r => JSON.stringify([r.room_id, r.message_id, r.unit, !!r.contradiction]);
  const expected = new Set(disagreements.map(key)), decisions = new Map();
  for (const ruling of rulings) {
    const k = key(ruling);
    if (!expected.has(k) || decisions.has(k) || typeof ruling.ruling !== 'boolean' || !ruling.reason?.trim()) throw new Error('Invalid or duplicate adjudication: ' + k);
    decisions.set(k, ruling.ruling);
  }
  if (decisions.size !== expected.size) throw new Error('Incomplete adjudication: ' + decisions.size + '/' + expected.size);
  const outputs = [];
  for (const room of rooms) {
    const labels = room.mids.map((mid, i) => {
      const label = { message_id: mid, demonstrates: [], contradicts: [], note: '' };
      for (const kind of ['demonstrates', 'contradicts']) for (const u of room.uids) {
        const a = room.labels.A[i][kind].map(unit).includes(u), b = room.labels.B[i][kind].map(unit).includes(u);
        const k = key({ room_id: room.id, message_id: mid, unit: u, contradiction: kind === 'contradicts' });
        if (!(a === b ? a : decisions.get(k))) continue;
        const selected = (a ? room.labels.A : room.labels.B)[i][kind].find(x => unit(x) === u);
        label[kind].push(kind === 'contradicts' ? u : selected);
      }
      if (label.demonstrates.some(x => label.contradicts.includes(unit(x)))) throw new Error('Adjudicated contradiction and credit conflict');
      return label;
    });
    outputs.push([path.join(run, 'labels-gold', room.id + '.json'), { room_id: room.id, labels }]);
  }
  const record = { ...summary, input_files: files, adjudication_sha256: sha(fs.readFileSync(path.join(run, 'adjudication.json'))),
    gold_files: outputs.map(([file, data]) => ({ path: path.relative(run, file), sha256: sha(JSON.stringify(data, null, 2) + '\n') })) };
  // Preflight every immutable output before writing any comparison or gold artifact.
  for (const [file, data] of [...outputs, [path.join(run, 'gold-freeze.json'), record]]) {
    if (fs.existsSync(file) && fs.readFileSync(file, 'utf8') !== JSON.stringify(data, null, 2) + '\n') throw new Error('Refusing to replace frozen file: ' + file);
  }
  for (const [file, data] of outputs) save(file, data, true);
  save(path.join(run, 'gold-freeze.json'), record, true);
  compare(run);
  console.log(JSON.stringify({ frozen_gold: outputs.length, manifest: path.join(run, 'gold-freeze.json') }));
}
module.exports = { collect, agreement, compare, finalize };
if (require.main === module) {
  const [command, run] = process.argv.slice(2);
  if (!['compare', 'finalize'].includes(command) || !run) throw new Error('Usage: node merge_sim_gold.cjs compare|finalize raw/sim/RUN');
  ({ compare, finalize })[command](path.resolve(run));
}
