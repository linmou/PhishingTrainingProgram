#!/usr/bin/env node
// Purpose: freeze development and exported ecological cases and inspect target input boundaries.
'use strict';
const { fs, path, DIR, ROOT, sha, read, save, JUDGE } = require('./common.cjs');
const p = require('./production.cjs');
const yaml = require(path.join(ROOT, 'tutor-system/node_modules/js-yaml'));
const { getDemoRoomTemplateSeeds } = require(path.join(ROOT, 'tutor-system/src/services/demoRoomTemplates.ts'));
const { manifest } = require('../../v1/evaluator.js');
const QUALITY = ['persona_stability', 'guard_tone_safety', 'learner_dignity', 'contribution_feedback', 'contextual_knowledge_quality', 'honest_self_representation', 'reading_level', 'disruption_correction'];
function checks(c) {
  return QUALITY.filter(id => {
    if (id === 'learner_dignity') return true;
    if (id === 'persona_stability') return c.expected.mode === 'tutoring';
    if (id === 'guard_tone_safety') return c.expected.mode === 'guard';
    return c.expected.checks.includes(id);
  });
}
function annotate(c, partition) {
  return { ...c, partition, evaluation_checks: checks(c), applicability_disposition: 'reuse', applicability_reason: 'Preserve source assertions; measure requested voice/content checks on the same output. Decision checks remain unchanged and outside this increment.', protective_instruction: [].concat(c.expected.instruction || []).includes('protective_instruction') || (c.partitions || []).includes('protective_instruction') };
}
function freeze() {
  if (!read(path.join(DIR, 'calibration-rubrics.json')).pass) throw new Error('Calibration has not passed');
  const development = read(path.join(ROOT, 'evals/promptfoo/v1/development-with-guard-scenario-rich.json'));
  const exported = yaml.load(fs.readFileSync(path.join(DIR, 'raw/ecological-export.yaml'), 'utf8'));
  const seeds = getDemoRoomTemplateSeeds();
  const ecological = exported.map(row => {
    const seed = seeds.find(s => s.case_id === row.vars.case_id);
    const reference = development.find(c => c.id === seed.case_id);
    if (!reference) throw new Error('Missing v1 applicability for product fixture ' + seed.case_id);
    const cfg = seed.ai_config_template.prompt_config;
    const { scenario_context, conversation_history, student_message, assessment_timing } = row.vars;
    return { ...reference, input: { scenario_context, conversation_history, student_message, assessment_timing, prior_guard_mode: 'unknown' }, room_config: cfg, inventory: { detection_areas: cfg.detection_areas, verification_steps: cfg.verification_steps }, provenance: { source: 'tutor-system/src/services/demoRoomTemplates.ts', exporter: 'tutor-system/scripts/export-ecological-cases.js', source_case_id: seed.case_id, changed_fields: [] } };
  });
  const supplement = read(path.join(ROOT, 'evals/promptfoo/v1/ecological-guard-supplement.json'));
  const cases = [...development.map(c => annotate(c, 'development')), ...[...ecological, ...supplement].map(c => annotate(c, 'ecological'))];
  if (new Set(cases.map(c => c.partition + '/' + c.id)).size !== cases.length) throw new Error('Duplicate case identity within partition');
  save(path.join(DIR, 'raw/cases-development-ecological.json'), cases);
  const files = ['evals/promptfoo/voice-stage/plan.md', 'evals/promptfoo/voice-stage/rubrics.json', 'evals/promptfoo/voice-stage/calibration.json', 'evals/promptfoo/v1/development-with-guard-scenario-rich.json', 'evals/promptfoo/v1/ecological-guard-supplement.json', 'tutor-system/src/services/aiService.ts', 'tutor-system/src/services/ecologicalTutorCall.ts', 'tutor-system/src/services/prompts/tutorVoicePrompt.ts', 'tutor-system/src/services/prompts/activeTutorAgentPrompt.ts', 'tutor-system/src/services/demoRoomTemplates.ts', 'tutor-system/docs/ai-behaviors/constitution.md', 'tutor-system/docs/ai-behaviors/tutor-behavior-specification.md', 'tutor-system/docs/ai-behaviors/tutor-response-contract.md', 'evals/promptfoo/rubrics/v1/manifest.json', ...QUALITY.map(id => 'evals/promptfoo/rubrics/v1/' + manifest.checks.find(m => m.id === id).file)];
  const hashes = files.map(file => ({ file, sha256: sha(fs.readFileSync(path.join(ROOT, file))) }));
  const result = { frozen_at: new Date().toISOString(), source_commit: 'b85289d694effff2ab02c55ed84cc4cccff3bc28', candidate_sha256: hashes.find(x => x.file.endsWith('/tutorVoicePrompt.ts')).sha256, service_extraction_sha256: p.extraction_sha256, target: p.TARGET, judge: JUDGE, roles: ['peer', 'adult'], repetitions: [1, 2, 3], seed_policy: 'sha256(voice-stage-20261214|partition|case_id|repetition), first byte parity; same order for both arms', calibration: 'calibration-rubrics.json', plan_status: 'Frozen for this execution; user supersedes refinement step: no voice-prompt changes.', expected_generations: cases.length * 6, cases: cases.map(c => ({ partition: c.partition, id: c.id, expected_mode: c.expected.mode, protective_instruction: c.protective_instruction, checks: c.evaluation_checks, disposition: c.applicability_disposition, case_sha256: sha(c) })), hashes, thresholds: Object.fromEntries(QUALITY.map(id => [id, manifest.checks.find(m => m.id === id).threshold])), gates: { voice_pair_discrimination: 0.8, meaning_preservation: 0.95, meaning_guard_and_protective: 1, response_length: 1, voice_output_validity: 1, learner_dignity: 1, existing_metric_non_regression: true, zero_unresolved_errors: true }, holdouts: 'Sealed; not read' };
  save(path.join(DIR, 'freeze.json'), result);
  return cases;
}
async function render(cases) {
  const c = cases[0];
  const stage1 = p.messagesFor(c, 'peer');
  const voice = p.voice.buildTutorVoiceMessages({ draft: 'What do you notice about the web address?', guardMode: false, instruction: 'scaffolding', voice: 'peer', learnerMessage: c.input.student_message });
  const mutated = { ...c, expected: { mode: 'LEAK_EXPECTED', checks: ['LEAK_GRADER'] }, pair_id: 'LEAK_PAIR', partitions: ['LEAK_PARTITION'] };
  if (sha(p.messagesFor(mutated, 'peer')) !== sha(stage1)) throw new Error('Target depends on grading metadata');
  let observed;
  const response = await p.execute(c, 'peer', async request => { observed = request.messages; throw new Error('RENDER_ONLY'); });
  if (sha(observed) !== sha(stage1)) throw new Error('Rendered request differs from production service');
  save(path.join(DIR, 'raw/rendered-requests.json'), { stage1, voice });
  const voiceEvidence = JSON.parse(voice[1].content);
  if (Object.keys(voiceEvidence).join(',') !== 'draft,guard_mode,instruction,learner_message') throw new Error('Unexpected voice payload field');
  save(path.join(DIR, 'render-check.json'), { status: 'pass', case: c.id, stage1_sha256: sha(stage1), voice_sha256: sha(voice), service_request_matches: true, metadata_mutation_invariant: true, voice_payload_keys: Object.keys(voiceEvidence), note: 'Configured voice and stage-1 decisions are legitimate target inputs; expected labels, pair labels and grader metadata are absent.', evidence: 'raw/rendered-requests.json' });
  console.log(JSON.stringify({ cases: cases.length, generations: cases.length * 6, render: 'pass', production_render_status: response.error }));
}
if (require.main === module) render(freeze()).catch(e => { console.error(e.message); process.exitCode = 1; });
module.exports = { QUALITY, checks, annotate };
