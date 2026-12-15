#!/usr/bin/env node
// Purpose: load unchanged production TypeScript builders and tutor service for paired evaluation.
'use strict';
const { fs, path, ROOT, sha } = require('./common.cjs');
require('../../v1/product-adapter.js');
const ts = require(path.join(ROOT, 'tutor-system/node_modules/typescript'));
const vm = require('node:vm');
const eco = require(path.join(ROOT, 'tutor-system/src/services/ecologicalTutorCall.ts'));
const prompts = require(path.join(ROOT, 'tutor-system/src/services/systemPrompts.ts'));
const voice = require(path.join(ROOT, 'tutor-system/src/services/prompts/tutorVoicePrompt.ts'));
const { parseTutorDecision } = require(path.join(ROOT, 'tutor-system/src/services/tutorDecisionContract.ts'));
const source = fs.readFileSync(path.join(ROOT, 'tutor-system/src/services/aiService.ts'), 'utf8');
const ast = ts.createSourceFile('aiService.ts', source, ts.ScriptTarget.Latest, true);
const names = ['parseTutorActionDecision', 'isTutorDecisionFormatError', 'appendTutorDecisionRepairInstruction', 'MAX_TUTOR_DECISION_ATTEMPTS', 'TUTOR_GENERATION_SETTINGS', 'TUTOR_VOICE_SETTINGS', 'TUTOR_DECISION_RESPONSE_FORMAT', 'TUTOR_DECISION_REPAIR_INSTRUCTION'];
const selected = ast.statements.filter(statement => ts.isClassDeclaration(statement) && statement.name?.text === 'TutorSuggestionService' || ts.isVariableStatement(statement) && statement.declarationList.declarations.some(d => names.includes(d.name.getText(ast))));
if (selected.length !== names.length + 1) throw new Error('Production AST extraction boundary changed');
const selectedSource = selected.map(s => s.getText(ast)).join('\n') + '\nexport { TUTOR_GENERATION_SETTINGS, TUTOR_VOICE_SETTINGS, MAX_TUTOR_DECISION_ATTEMPTS };';
const js = ts.transpileModule(selectedSource, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
function service(invokeAiApi) {
  const context = { exports: {}, Error, ...eco, ...voice, parseTutorDecision, roomAssessmentTiming: require(path.join(ROOT, 'tutor-system/src/contexts/assessmentCondition.ts')).roomAssessmentTiming, invokeAiApi };
  vm.runInNewContext(js, context, { filename: 'production-tutor-extracted.cjs' });
  return context.exports;
}
const production = service(() => { throw new Error('No API installed'); });
const TARGET = { model: 'qwen3.8-flash', target_temperature: production.TUTOR_GENERATION_SETTINGS.temperature, target_max_tokens: production.TUTOR_GENERATION_SETTINGS.max_tokens, target_enable_thinking: production.TUTOR_GENERATION_SETTINGS.enable_thinking, transport_attempts: 1, timeout_ms: 90000 };
function configFor(c, role) {
  return { ...(c.room_config || prompts.PRESET_CONFIGS.casual_peer), ...c.inventory, role: { role: role === 'adult' ? 'high' : 'low' } };
}
function messagesFor(c, role) {
  const system = prompts.generateSystemPrompt(configFor(c, role));
  const messages = eco.buildEcologicalChatCompletionMessages(system, {
    assessment_timing: c.input.assessment_timing || 'exit',
    scenario_context: c.input.scenario_context,
    conversation_history: c.input.conversation_history,
    student_message: c.input.student_message,
    prior_guard_mode: c.input.prior_guard_mode ?? (c.input.prior_mode == null ? 'unknown' : c.input.prior_mode === 'guard')
  });
  const progress = c.input.learningProgress || c.input.learning_progress;
  if (progress) messages[0].content += '\n\n' + eco.TUTOR_WRAPUP_GATE.progress_instruction + '\n' + JSON.stringify({ per_kp: eco.taskProgress(progress.items, progress.evidence), latest_classifier_explanation: progress.latest_classifier_explanation });
  return messages;
}
// Execute the real service's retry/gate logic. The baseline stops at the voice boundary;
// candidate replays stage-1 provider outputs without making new stage-1 model calls.

// Histories use product labels or legacy Tutor/Student/Learner labels.
// Split inline legacy speaker turns too; retain multiline content, strip labels,
// then apply the production nonempty-assistant/last-two policy oldest first.
function historyMessages(history) {
  const marker = /(?:^|\n|(?<=\S)[ \t]+)(Tutor\/AI:|Participant:|Tutor:|Student:|Learner:)[ \t]*/g;
  const found = [...history.matchAll(marker)];
  return found.map((m, i) => ({
    role: m[1].startsWith('Tutor') ? 'assistant' : 'user',
    content: history.slice(m.index + m[0].length, found[i + 1]?.index ?? history.length)
      .replace(/^(?:Tutor|AI)\s*\([^\n)]*\):[ \t]*/, '').trim()
  }));
}
function recentReplies(history) {
  return historyMessages(history).filter(m => m.role === 'assistant' && m.content.trim()).slice(-2).map(m => m.content);
}

async function execute(c, role, invoke) {
  const config = configFor(c, role);
  const history = historyMessages(c.input.conversation_history);
  // The case already stores product-formatted history; adapt only its formatter.
  // No expected labels or grader metadata enter the service context.
  const context = { exports: {}, Error, ...eco, ...voice, parseTutorDecision, roomAssessmentTiming: require(path.join(ROOT, 'tutor-system/src/contexts/assessmentCondition.ts')).roomAssessmentTiming, invokeAiApi: invoke,
    conversationMessagesToHistoryText: () => c.input.conversation_history };
  vm.runInNewContext(js, context, { filename: 'production-tutor-extracted.cjs' });
  return context.exports.TutorSuggestionService.generateSuggestion(history, { prompt_config: config, system_prompt: prompts.generateSystemPrompt(config) }, {
    focusStudentMessage: c.input.student_message,
    scenarioContext: c.input.scenario_context,
    priorMode: c.input.prior_guard_mode ?? (c.input.prior_mode == null ? 'unknown' : c.input.prior_mode === 'guard'),
    learningProgress: c.input.learningProgress || c.input.learning_progress,
    assessmentTiming: c.input.assessment_timing || 'exit'
  });
}
module.exports = { historyMessages, recentReplies, VOICE_SETTINGS: production.TUTOR_VOICE_SETTINGS, eco, prompts, voice, parseTutorDecision, TARGET, configFor, messagesFor, execute, extraction_sha256: sha(selectedSource) };
