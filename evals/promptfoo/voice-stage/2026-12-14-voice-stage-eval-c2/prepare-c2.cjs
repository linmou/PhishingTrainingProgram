#!/usr/bin/env node
// Purpose: prove decision parity, verify and reuse run-1 evidence, and freeze candidate 2.
'use strict';
const assert = require('node:assert/strict');
const { execFileSync } = require('node:child_process');
const { fs, path, DIR, ROOT, sha, read, save, JUDGE } = require('./common.cjs');
const p = require('./production.cjs');
const OLD = path.join(DIR, '../2026-12-14-voice-stage-eval');
const git = (...args) => execFileSync('git', args, { cwd: ROOT, encoding: 'utf8' });
const oldFreeze = read(path.join(OLD, 'freeze.json'));
const inventory = read(path.join(OLD, 'raw/inventory-final.json'));
assert.equal(sha(inventory.files), inventory.sha256);
const index = new Map(inventory.files.map(f => [f.path, f]));
const reused = [];
function verified(file) {
  const bytes = fs.readFileSync(path.join(OLD, file));
  assert.equal(sha(bytes), index.get(file)?.sha256, file);
  reused.push({ source: path.relative(ROOT, path.join(OLD, file)), sha256: sha(bytes), size_bytes: bytes.length });
  return bytes;
}
function copy(file) {
  const bytes = verified(file), dest = path.join(DIR, file);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  if (!fs.existsSync(dest)) fs.writeFileSync(dest, bytes, { flag: 'wx' });
  else assert.equal(sha(fs.readFileSync(dest)), sha(bytes));
}
const changed = git('diff', '--name-only', 'b85289d6', '67c30ccf', '--', 'tutor-system/src/services').trim().split('\n');
assert.deepEqual(changed.filter(file => !file.includes('/__tests__/')).sort(), ['tutor-system/src/services/aiService.ts', 'tutor-system/src/services/prompts/tutorVoicePrompt.ts']);
assert.equal(git('diff', '67c30ccf', 'HEAD', '--', 'tutor-system/src'), '');
const before = git('show', 'b85289d6:tutor-system/src/services/aiService.ts');
const after = git('show', '67c30ccf:tutor-system/src/services/aiService.ts');
// Exactly the three authorized voice-only edits invert to the byte-identical service.
const normalized = after.replace('const TUTOR_VOICE_SETTINGS = { ...TUTOR_GENERATION_SETTINGS, temperature: 0.8 } as const;\n', '')
  .replace('recentTutorReplies: conversationHistory\n                        .filter(message => message.role === \'assistant\' && message.content.trim())\n                        .slice(-2)\n                        .map(message => message.content)', 'learnerMessage: studentMessage')
  .replace('...TUTOR_VOICE_SETTINGS,', '...TUTOR_GENERATION_SETTINGS,');
assert.equal(normalized, before);
assert.equal(sha(p.TARGET), sha(oldFreeze.target));
const dependencies = ['ecologicalTutorCall.ts', 'systemPrompts.ts', 'tutorDecisionContract.ts', 'prompts/activeTutorAgentPrompt.ts'].map(name => {
  const file = 'tutor-system/src/services/' + name;
  const a = git('show', 'b85289d6:' + file), b = git('show', '67c30ccf:' + file);
  assert.equal(a, b); return { file, baseline_sha256: sha(a), candidate_sha256: sha(b), byte_identical: true };
});
save(path.join(DIR, 'baseline-parity.json'), { source_baseline: 'b85289d6', candidate: '67c30ccf', workspace_head: git('rev-parse', 'HEAD').trim(), decision_path_byte_identical_after_inverting_only_voice_edits: true, service_before_sha256: sha(before), normalized_after_sha256: sha(normalized), dependencies, target_settings: p.TARGET, voice_settings: p.VOICE_SETTINGS, diff: git('diff', '--no-ext-diff', 'b85289d6', '67c30ccf', '--', 'tutor-system/src/services/aiService.ts') });
const first = JSON.parse(verified('raw/cases-development-ecological.json'));
const regression = JSON.parse(verified('raw/cases-holdout.json')).map(c => ({ ...c, partition: 'regression' }));
const cases = [...first, ...regression];
for (const c of cases) for (const role of ['peer', 'adult']) for (const rep of [1, 2, 3]) {
  const oldId = `${c.partition === 'regression' ? 'holdout' : c.partition}--${c.id}--${role}--r${rep}`;
  const id = `${c.partition}--${c.id}--${role}--r${rep}`;
  const baseline = JSON.parse(verified(`raw/outputs/${oldId}-baseline.json`));
  for (const file of baseline.calls) copy(file);
  assert.equal(sha(read(path.join(DIR, baseline.calls[0])).request.messages), sha(p.messagesFor(c, role)));
  save(path.join(DIR, `raw/outputs/${id}-baseline.json`), { ...baseline, generation_id: id, partition: c.partition, fingerprint: sha({ c, role, rep, target: p.TARGET, extraction: p.extraction_sha256 }), reuse: { source_generation_id: oldId, source_run: path.relative(ROOT, OLD), original_fingerprint: baseline.fingerprint } });
  const score = JSON.parse(verified(`raw/scores/${oldId}-baseline.json`));
  for (const r of score.results) if (r.evidence) copy(r.evidence);
  save(path.join(DIR, `raw/scores/${id}-baseline.json`), { ...score, generation_id: id, partition: c.partition });
}
for (const c of cases) for (const rep of [1, 2, 3]) {
  const oldId = `${c.partition === 'regression' ? 'holdout' : c.partition}--${c.id}--r${rep}`;
  const id = `${c.partition}--${c.id}--r${rep}`;
  const pair = JSON.parse(verified(`raw/pairs/${oldId}-baseline.json`));
  if (pair.evidence) copy(pair.evidence);
  save(path.join(DIR, `raw/pairs/${id}-baseline.json`), { ...pair, pair_id: id, partition: c.partition, generation_ids: pair.generation_ids.map(x => x.replace(/^holdout--/, 'regression--')) });
}
save(path.join(DIR, 'raw/cases-development-ecological.json'), cases);
save(path.join(DIR, 'baseline-reuse.json'), { timestamp: new Date().toISOString(), generations: cases.length * 6, baseline_scores_reused: true, reason: 'Unchanged drafts, rubric files, judge settings and allowed-input packaging; original judge calls retained. V1 pair seed keeps legacy holdout label.', source_manifest_sha256: sha(fs.readFileSync(path.join(OLD, 'raw/inventory-final.json'))), verified_files: [...new Map(reused.map(x => [x.source, x])).values()] });
const files = [...new Set([...oldFreeze.hashes.map(x => x.file), 'evals/promptfoo/voice-stage/rubrics.v2.json', ...dependencies.map(x => x.file)])];
for (const f of oldFreeze.hashes.filter(x => x.file.includes('/rubrics/') || x.file.endsWith('/rubrics.json') || x.file.endsWith('/calibration.json'))) assert.equal(sha(fs.readFileSync(path.join(ROOT, f.file))), f.sha256, f.file);
const hashes = files.map(file => ({ file, sha256: sha(fs.readFileSync(path.join(ROOT, file))) }));
save(path.join(DIR, 'freeze.json'), { ...oldFreeze, frozen_at: new Date().toISOString(), source_commit: git('rev-parse', '67c30ccf').trim(), workspace_head: git('rev-parse', 'HEAD').trim(), candidate_sha256: sha(fs.readFileSync(path.join(ROOT, 'tutor-system/src/services/prompts/tutorVoicePrompt.ts'))), service_extraction_sha256: p.extraction_sha256, voice_settings: p.VOICE_SETTINGS, judge: JUDGE, calibration: 'calibration-rubrics.v2.json', plan_status: 'Revision 2; fixed candidate; v1 exposed regression; v2 eligible holdout sealed until first-phase scoring complete.', expected_generations: cases.length * 6, cases: cases.map(c => ({ partition: c.partition, id: c.id, expected_mode: c.expected.mode, protective_instruction: c.protective_instruction, checks: c.evaluation_checks, case_sha256: sha(c) })), hashes, holdouts: 'tutor-v2-voice-sealed outputs unopened; v1 is regression', seed_policy: oldFreeze.seed_policy + '; regression uses legacy holdout label to preserve reused pair order.' });
const examples = cases.filter(c => ['webpage_account_security_alert_classic', 'guard_dodge_known_guard', 'guard_acknowledgement_only_known_guard', 'development_peer_all_targets_covered', 'sealed-tutor-01'].includes(c.id)).map(c => ({ partition: c.partition, case_id: c.id, history: c.input.conversation_history, recentTutorReplies: p.recentReplies(c.input.conversation_history) }));
save(path.join(DIR, 'recent-replies-verification.json'), { policy: 'Split Tutor/AI, Participant, Tutor, Student, Learner speaker boundaries, including inline legacy labels; strip nested Tutor (name) prefix; preserve turn content, take nonempty assistant turns, last two oldest first.', examples });
async function render() {
  const c = cases[0], stage1 = p.messagesFor(c, 'peer');
  const messages = p.voice.buildTutorVoiceMessages({ draft: 'What do you notice about the web address?', guardMode: false, instruction: 'scaffolding', voice: 'peer', recentTutorReplies: p.recentReplies(c.input.conversation_history) });
  let observed;
  await p.execute(c, 'peer', async req => { observed = req.messages; throw new Error('RENDER_ONLY'); });
  assert.equal(sha(observed), sha(stage1));
  assert.equal(sha(p.messagesFor({ ...c, expected: { mode: 'LEAK', checks: ['LEAK'] }, pair_id: 'LEAK' }, 'peer')), sha(stage1));
  assert.deepEqual(Object.keys(JSON.parse(messages[1].content)), ['draft', 'guard_mode', 'instruction', 'recent_tutor_replies']);
  save(path.join(DIR, 'raw/rendered-requests.json'), { stage1, voice: messages });
  save(path.join(DIR, 'render-check.json'), { status: 'pass', service_request_matches: true, metadata_mutation_invariant: true, voice_payload_keys: Object.keys(JSON.parse(messages[1].content)), examples: 'recent-replies-verification.json' });
  console.log(JSON.stringify({ cases: cases.length, baseline_drafts_reused: cases.length * 6, parity: 'pass', render: 'pass' }));
}
render().catch(e => { console.error(e); process.exitCode = 1; });
