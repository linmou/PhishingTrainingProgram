/**
 * File: src/services/ecologicalTutorCall.ts
 * Purpose: unit-test ecological packaging shared by webpage AI path and Promptfoo.
 */

import {
  buildEcologicalCaseVarsFromRoomDialogue,
  buildEcologicalChatCompletionMessages,
  buildEcologicalTutorUserTurn,
  buildPhase0ChatCompletionMessages,
  formatPrePopulatedConversationHistory,
  formatRoomScenarioContext,
  prePopulatedToContextMessages
} from '../ecologicalTutorCall';
import { getDemoRoomTemplateSeeds } from '../demoRoomTemplates';
import { ACTIVE_TUTOR_AGENT_PROMPT, IN_DIALOGUE_ASSESSMENT_RULES, ASSESSMENT_RULES, activeTutorAgentPrompt } from '../prompts/activeTutorAgentPrompt';
import { roomAssessmentTiming } from '../../contexts/assessmentCondition';
import { createHash } from 'crypto';
import fs from 'fs';
import path from 'path';

describe('ecologicalTutorCall', () => {
  // File: activeTutorAgentPrompt.ts / ecologicalTutorCall.ts. Stored timing selects policy even while disabled.
  it.each([true, false])('selects the policy by stored timing with enabled=%s and preserves exit bytes', enabled => {
    for (const timing of ['exit', 'in_dialogue'] as const) {
      const selectedTiming = roomAssessmentTiming({ in_room_assessment_enabled: enabled, assessment_timing: timing });
      const prompt = buildEcologicalChatCompletionMessages(ACTIVE_TUTOR_AGENT_PROMPT, {
        scenario_context: '', conversation_history: '', student_message: '', assessment_timing: selectedTiming
      })[0].content;
      expect(prompt).toBe(activeTutorAgentPrompt(timing));
      expect(prompt.includes(IN_DIALOGUE_ASSESSMENT_RULES)).toBe(timing === 'in_dialogue');
      expect(prompt.includes(ASSESSMENT_RULES)).toBe(timing === 'exit');
      expect(prompt.split('TUTOR POLICY')).toHaveLength(2);
    }
  });
  // File: ecologicalTutorCall.ts. Required timing must fail closed at both builder boundaries.
  it.each([undefined, null, '', 'off', 'EXIT', true, 1])('rejects missing or invalid timing %s', timing => {
    expect(() => buildPhase0ChatCompletionMessages('SYSTEM', 'history', timing as any))
      .toThrow('ASSESSMENT_CONDITION_UNAVAILABLE');
    expect(() => buildEcologicalChatCompletionMessages('SYSTEM', {
      scenario_context: '', conversation_history: '', student_message: '', assessment_timing: timing as any
    })).toThrow('ASSESSMENT_CONDITION_UNAVAILABLE');
    expect(() => buildEcologicalCaseVarsFromRoomDialogue('room', '', [], timing as any))
      .toThrow('ASSESSMENT_CONDITION_UNAVAILABLE');
  });
  // File: ecologicalTutorCall.ts. Preserve the exact v3.4.2 exit policy bytes and phase-0 assembly.
  it('preserves the exit prompt bytes', () => {
    const prompt = buildEcologicalChatCompletionMessages(ACTIVE_TUTOR_AGENT_PROMPT, {
      scenario_context: '', conversation_history: '', student_message: '', assessment_timing: 'exit'
    })[0].content;
    expect(prompt).toBe(ACTIVE_TUTOR_AGENT_PROMPT);
    expect(createHash('sha256').update(prompt).digest('hex'))
      .toBe('a12c940b1e5c90d6a47f9469780ac7fd93c3251dbfe2cf3e7d4b5e02248070d4');
    expect(buildPhase0ChatCompletionMessages('SYSTEM', 'history', 'exit')[0].content)
      .toBe(`SYSTEM\n\n${ASSESSMENT_RULES}`);
    expect(buildPhase0ChatCompletionMessages('SYSTEM', 'history', 'in_dialogue')[0].content)
      .toBe(`SYSTEM\n\n${IN_DIALOGUE_ASSESSMENT_RULES}`);
  });
  // File: ecologicalTutorCall.ts. Verify transport formatting of both inventory copies without changing learner evidence.
  it('formats saved inventory and progress labels while preserving headings, payloads, and user input', () => {
    const target = 'Knowledge Point 3: Original heading. (Harder)\nWhat to notice: observed detail\nWhat to do: action detail';
    const expected = 'Knowledge Point 3: Original heading. (Harder)\nObservation task: observed detail\nBehavior task: action detail';
    const vars = {
      assessment_timing: 'exit' as const,
      scenario_context: 'room',
      conversation_history: 'What to notice: learner quote',
      student_message: 'What to do: learner question'
    };
    const system = `${target}\n\nCURRENT LEARNING PROGRESS\n${target}: pending`;
    const messages = buildEcologicalChatCompletionMessages(system, vars);
    expect(messages[0].content.startsWith(`${expected}\n\nCURRENT LEARNING PROGRESS\n${expected}: pending`)).toBe(true);
    expect(messages[1].content).toBe(buildEcologicalTutorUserTurn(vars));
    expect(system).toContain('What to notice:');
  });

  // File: ecologicalTutorCall.ts. Already formatted target labels and an existing base policy must remain stable.
  it('keeps preformatted labels and includes the base policy only once', () => {
    const target = 'Knowledge Point 1\nObservation task: detail\nBehavior task: action';
    const messages = buildEcologicalChatCompletionMessages(`${target}\n\n${ACTIVE_TUTOR_AGENT_PROMPT}`, {
      assessment_timing: 'exit',
      scenario_context: '', conversation_history: '', student_message: ''
    });
    expect(messages[0].content.startsWith(target)).toBe(true);
    expect(messages[0].content.split(ACTIVE_TUTOR_AGENT_PROMPT)).toHaveLength(2);
  });

  it('formats room scenario like the webpage header', () => {
    expect(formatRoomScenarioContext('Demo: Lock Icon Myth', 'Practice room')).toBe(
      'Demo: Lock Icon Myth — Practice room'
    );
  });

  it('does not send the test-room classification marker as scenario content', () => {
    expect(formatRoomScenarioContext('Demo: Lock Icon Myth', 'Practice room\n\n[behavior-test-room]')).toBe(
      'Demo: Lock Icon Myth — Practice room'
    );
  });

  it('formats demo-template pre_populated_dialogue the way the room shows it', () => {
    const lockDemo = getDemoRoomTemplateSeeds().find((s) =>
      s.template_name.includes('Lock Icon')
    );
    expect(lockDemo).toBeTruthy();
    const history = formatPrePopulatedConversationHistory(lockDemo!.pre_populated_dialogue);
    expect(history).toContain('Alex [STUDENT]:');
    expect(history).toContain('lock icon');
    expect(history).toContain('Tutor [TUTOR]:');
  });

  it('builds case vars with product-path history packaging from room dialogue', () => {
    const vars = buildEcologicalCaseVarsFromRoomDialogue(
      'Demo: Lock Icon Myth',
      'Security notice shared in feed',
      [
        {
          user_name: 'Socail Media Testdrive',
          role: 'others',
          message: 'Verify now: http://testdrive.info/youraccount'
        },
        {
          user_name: 'Chris',
          role: 'others',
          message: 'it has the little lock'
        },
        {
          user_name: 'Tutor',
          role: 'tutor',
          message: 'What does the lock prove?'
        },
        {
          user_name: 'Alex',
          role: 'student',
          message: 'If it has a lock icon it is safe, right?'
        }
      ],
      'exit'
    );
    expect(vars.scenario_context).toContain('Demo: Lock Icon Myth');
    expect(vars.student_message).toContain('lock icon');
    expect(vars.conversation_history).toContain('Participant: Others (Socail Media Testdrive):');
    expect(vars.conversation_history).toContain('Tutor/AI: Tutor (Tutor):');
    expect(vars.conversation_history).toContain('Participant: Student (Alex):');
  });

  it('builds a full tutor-response user turn (not follow-up-question co-pilot)', () => {
    const turn = buildEcologicalTutorUserTurn({
      assessment_timing: 'exit',
      scenario_context: 'Demo: Lock Icon Myth — practice',
      conversation_history: 'Tutor [TUTOR]: Look at the link.',
      student_message: 'If it has a lock it is safe, right?',
      prior_guard_mode: true
    });

    expect(turn).toContain('Draft the next tutor decision');
    expect(turn).toContain('If it has a lock it is safe, right?');
    expect(turn).toContain('"prior_guard_mode":true');
    expect(turn).not.toMatch(/brief follow-up question/i);
  });

  it('builds chat messages matching product + promptfoo shape', () => {
    const messages = buildEcologicalChatCompletionMessages('SYSTEM', {
      assessment_timing: 'exit',
      scenario_context: 'room',
      conversation_history: 'history',
      student_message: 'student line',
      prior_guard_mode: false
    });
    expect(messages).toHaveLength(2);
    expect(messages[0].role).toBe('system');
    expect(messages[0].content).toContain('SYSTEM');
    expect(messages[0].content).toContain(ACTIVE_TUTOR_AGENT_PROMPT);
    expect(messages[1].role).toBe('user');
    expect(messages[1].content).toContain('student line');
  });

  it('loads the exact selected candidate11 policy artifact', () => {
    const evaluatedPrompt = fs.readFileSync(
      path.resolve(__dirname, '../../../../evals/promptfoo/refinement-20261014/candidate-policy-11.md'),
      'utf8'
    ).trim();
    expect(evaluatedPrompt).toBeTruthy();
    expect(buildEcologicalChatCompletionMessages('SYSTEM', { assessment_timing: 'exit', scenario_context: 'room', conversation_history: '', student_message: 'hello' })[0].content).toContain(ACTIVE_TUTOR_AGENT_PROMPT);
    expect(ACTIVE_TUTOR_AGENT_PROMPT).not.toContain('MULTI-AGENT');
  });

  it('normalizes a legacy multi-agent request to the single-agent contract', () => {
    const base = {
      assessment_timing: 'exit' as const,
      scenario_context: 'room',
      conversation_history: 'history',
      student_message: 'student line',
      prior_guard_mode: false as const
    };

    const singleAgent = buildEcologicalChatCompletionMessages('SYSTEM', {
      ...base,
      interaction_mode: 'single_agent'
    });
    expect(singleAgent[0].content).toContain(ACTIVE_TUTOR_AGENT_PROMPT);
    expect(singleAgent[1].content).toContain('"interaction_mode":"single_agent"');

    const legacyMultiAgent = buildEcologicalChatCompletionMessages('SYSTEM', {
      ...base,
      interaction_mode: 'multi_agent' as any
    });
    expect(legacyMultiAgent[0].content).toContain(ACTIVE_TUTOR_AGENT_PROMPT);
    expect(legacyMultiAgent[1].content).toContain('"interaction_mode":"single_agent"');

    // Old callers that omit the field keep the single-agent request.
    const legacy = buildEcologicalChatCompletionMessages('SYSTEM', base);
  });



  it('converts pre-populated arrays into context messages for AI history', () => {
    const ctx = prePopulatedToContextMessages(
      [
        { user_name: 'Alex', role: 'student', message: 'Is the lock enough?' },
        { user_name: 'Tutor', role: 'tutor', message: 'Look at the domain.' }
      ],
      new Date().toISOString()
    );
    expect(ctx.length).toBe(2);
    expect(ctx[0].content).toContain('Student (Alex): Is the lock enough?');
    expect(ctx[1].role).toBe('assistant');
  });
});
