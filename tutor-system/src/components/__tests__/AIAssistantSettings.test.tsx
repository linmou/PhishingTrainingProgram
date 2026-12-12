#!/usr/bin/env node
/**
 * Test responsible for AIAssistantSettings.tsx reflecting the effective aiConfig in the settings form after Quick Adjust or saved modular changes.
 */

import React from 'react';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import '@testing-library/jest-dom';
import AIAssistantSettings from '../AIAssistantSettings';
import { useRoom } from '../../contexts/RoomContext';
import { useAuth } from '../../contexts/AuthContext';
import { SCENARIO_TEMPLATES } from '../../services/detectionTemplates';
import { generateSystemPrompt } from '../../services/systemPrompts';
import { buildCasualPeerAIConfig, getNormalTeachingTemplateSeeds } from '../../services/demoRoomTemplates';

jest.mock('../../contexts/RoomContext', () => ({
    useRoom: jest.fn()
}));

jest.mock('../../contexts/AuthContext', () => ({
    useAuth: jest.fn()
}));

jest.mock('../../services/supabase', () => ({ supabase: {} }));

describe('AIAssistantSettings', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    // Covers AIAssistantSettings.tsx: creation config, edit, save and reopen for every teaching template.
    it.each(getNormalTeachingTemplateSeeds())('retains $template_name identity after editing targets and reopening', async (seed) => {
        const aiConfig = { ...seed.ai_config_template, temperature: 0.3, max_tokens: 100 };
        const toggleAIAssistant = jest.fn().mockResolvedValue(undefined);
        const roomContext = {
            currentRoom: { id: 'room-1', tutor_id: 'tutor-1', practice_type: 'phishing', assessment_timing: 'exit', assessment_timing_locked: false, ai_assistant_enabled: true, in_room_assessment_enabled: true },
            aiConfig,
            toggleAIAssistant,
            setRoomAssessmentCondition: jest.fn(),
            loadingAI: false
        };
        (useAuth as jest.Mock).mockReturnValue({ user: { id: 'tutor-1', current_role: 'tutor' } });
        (useRoom as jest.Mock).mockReturnValue(roomContext);
        const view = render(<AIAssistantSettings onClose={jest.fn()} />);
        const scenario = seed.ai_config_template.scenario;
        expect(screen.getByDisplayValue(scenario)).toBeInTheDocument();
        const targets = screen.getByPlaceholderText('Red flags to watch for (optional - will use template if empty)');
        expect(targets).toHaveValue(aiConfig.prompt_config.detection_areas.join('\n\n'));
        const editedTargets = ['My edited target\nIts explanation and action', 'Another target'];
        fireEvent.change(targets, { target: { value: editedTargets.join('\n\n') } });
        fireEvent.click(screen.getByText('Save Settings'));
        await waitFor(() => expect(toggleAIAssistant).toHaveBeenCalledTimes(1));
        const saved = toggleAIAssistant.mock.calls[0][1];
        expect(saved.prompt_config.scenario).toBe(scenario);
        expect(saved.prompt_config.detection_areas).toEqual(editedTargets);
        view.unmount();
        (useRoom as jest.Mock).mockReturnValue({ ...roomContext, aiConfig: saved });
        render(<AIAssistantSettings onClose={jest.fn()} />);
        expect(screen.getByDisplayValue(scenario)).toBeInTheDocument();
        expect(screen.getByPlaceholderText('Red flags to watch for (optional - will use template if empty)'))
            .toHaveValue(editedTargets.join('\n\n'));
    });

    // Covers AIAssistantSettings.tsx: Custom is explicit even when its targets equal a registry entry.
    it('keeps targets when switching to Custom and retains Custom after saving and reopening', async () => {
        const aiConfig = buildCasualPeerAIConfig('Movie Meetup Social Engineering');
        const toggleAIAssistant = jest.fn().mockResolvedValue(undefined);
        const roomContext = {
            currentRoom: { id: 'room-1', tutor_id: 'tutor-1', practice_type: 'phishing', assessment_timing: 'exit', assessment_timing_locked: false, ai_assistant_enabled: true, in_room_assessment_enabled: true },
            aiConfig, toggleAIAssistant, setRoomAssessmentCondition: jest.fn(), loadingAI: false
        };
        (useAuth as jest.Mock).mockReturnValue({ user: { id: 'tutor-1', current_role: 'tutor' } });
        (useRoom as jest.Mock).mockReturnValue(roomContext);
        const view = render(<AIAssistantSettings onClose={jest.fn()} />);
        fireEvent.change(screen.getByDisplayValue('Movie Meetup Social Engineering'), { target: { value: '' } });
        expect(screen.getByPlaceholderText('Red flags to watch for (optional - will use template if empty)'))
            .toHaveValue(aiConfig.prompt_config.detection_areas.join('\n\n'));
        fireEvent.click(screen.getByText('Save Settings'));
        await waitFor(() => expect(toggleAIAssistant).toHaveBeenCalledTimes(1));
        const saved = toggleAIAssistant.mock.calls[0][1];
        expect(saved.prompt_config.scenario).toBeNull();
        expect(saved.prompt_config.detection_areas).toEqual(aiConfig.prompt_config.detection_areas);
        view.unmount();
        (useRoom as jest.Mock).mockReturnValue({ ...roomContext, aiConfig: saved });
        render(<AIAssistantSettings onClose={jest.fn()} />);
        expect(screen.getByDisplayValue('Custom / General')).toBeInTheDocument();
    });

    it('preserves disabled assessment when enabling AI in an existing room', async () => {
        const toggleAIAssistant = jest.fn().mockResolvedValue(undefined);
        const setRoomAssessmentCondition = jest.fn().mockResolvedValue(undefined);
        (useAuth as jest.Mock).mockReturnValue({ user: { id: 'tutor-1', current_role: 'tutor' } });
        (useRoom as jest.Mock).mockReturnValue({
            currentRoom: { id: 'room-1', tutor_id: 'tutor-1', practice_type: 'phishing', assessment_timing: 'exit', assessment_timing_locked: false, ai_assistant_enabled: false, in_room_assessment_enabled: false },
            aiConfig: null,
            toggleAIAssistant,
            setRoomAssessmentCondition,
            loadingAI: false
        });

        render(<AIAssistantSettings onClose={jest.fn()} />);

        expect(screen.getByLabelText('Off')).toBeChecked();
        fireEvent.click(screen.getByLabelText('Enable AI Assistant'));
        fireEvent.click(screen.getByText('Save Settings'));

        await waitFor(() => {
            expect(toggleAIAssistant).toHaveBeenCalledWith(true, expect.any(Object));
        });
        expect(setRoomAssessmentCondition).not.toHaveBeenCalled();
    });

    it('preserves an existing room choice to leave in-room assessment off', () => {
        (useAuth as jest.Mock).mockReturnValue({ user: { id: 'tutor-1', current_role: 'tutor' } });
        (useRoom as jest.Mock).mockReturnValue({
            currentRoom: { id: 'room-1', tutor_id: 'tutor-1', practice_type: 'phishing', assessment_timing: 'exit', assessment_timing_locked: false, ai_assistant_enabled: true, in_room_assessment_enabled: false },
            aiConfig: null,
            toggleAIAssistant: jest.fn(),
            setRoomAssessmentCondition: jest.fn(),
            loadingAI: false
        });

        render(<AIAssistantSettings onClose={jest.fn()} />);

        expect(screen.getByLabelText('Off')).toBeChecked();
    });

    const renderAssessmentSettings = (enabled: boolean) => {
        const context = {
            currentRoom: { id: 'room-1', tutor_id: 'tutor-1', practice_type: 'phishing', assessment_timing: 'exit', assessment_timing_locked: false, ai_assistant_enabled: true, in_room_assessment_enabled: enabled },
            aiConfig: buildCasualPeerAIConfig('Movie Meetup Social Engineering'),
            toggleAIAssistant: jest.fn().mockResolvedValue(undefined),
            setRoomAssessmentCondition: jest.fn().mockResolvedValue(undefined),
            loadingAI: false
        };
        (useAuth as jest.Mock).mockReturnValue({ user: { id: 'tutor-1', current_role: 'tutor' } });
        (useRoom as jest.Mock).mockReturnValue(context);
        return { context, view: render(<AIAssistantSettings onClose={jest.fn()} />) };
    };

    it('keeps assessment off across conversation and AI configuration updates before saving', async () => {
        const { context: roomContext, view } = renderAssessmentSettings(true);
        fireEvent.click(screen.getByLabelText('Off'));
        (useRoom as jest.Mock).mockReturnValue({
            ...roomContext,
            currentRoom: { ...roomContext.currentRoom },
            aiConfig: { ...roomContext.aiConfig }
        });
        view.rerender(<AIAssistantSettings onClose={jest.fn()} />);
        expect(screen.getByLabelText('Off')).toBeChecked();
        fireEvent.click(screen.getByText('Save Settings'));
        await waitFor(() => expect(roomContext.setRoomAssessmentCondition).toHaveBeenCalledWith('off'));
    });

    it.each([
        ['off', 'Off'],
        ['in_dialogue', 'In-dialogue assessment'],
        ['exit', 'End-of-room assessment'],
    ])('saves the selected %s assessment condition', async (condition, label) => {
        const { context } = renderAssessmentSettings(false);
        expect(screen.getAllByRole('radio')).toHaveLength(3);
        // Select a different option first so Off also exercises an explicit change.
        fireEvent.click(screen.getByLabelText('In-dialogue assessment'));
        fireEvent.click(screen.getByLabelText(label));
        fireEvent.click(screen.getByText('Save Settings'));
        await waitFor(() => expect(context.setRoomAssessmentCondition).toHaveBeenCalledWith(condition));
    });

    it.each([
        ['phishing', 'another-owner', 'tutor'],
        ['cyberbullying', 'tutor-1', 'tutor'],
        ['phishing', 'tutor-1', 'student'],
    ])('hides assessment choices for practice=%s owner=%s role=%s', (practice, ownerId, role) => {
        const { context, view } = renderAssessmentSettings(true);
        (useRoom as jest.Mock).mockReturnValue({ ...context,
            currentRoom: { ...context.currentRoom, practice_type: practice, tutor_id: ownerId } });
        (useAuth as jest.Mock).mockReturnValue({ user: { id: 'tutor-1', current_role: role } });
        view.rerender(<AIAssistantSettings onClose={jest.fn()} />);
        expect(screen.queryByRole('radio')).not.toBeInTheDocument();
    });

    it('displays a locked timing refusal and keeps the settings open', async () => {
        const { context, view } = renderAssessmentSettings(true);
        const onClose = jest.fn();
        context.setRoomAssessmentCondition.mockRejectedValue(new Error('ASSESSMENT_TIMING_LOCKED'));
        view.rerender(<AIAssistantSettings onClose={onClose} />);
        fireEvent.click(screen.getByLabelText('In-dialogue assessment'));
        fireEvent.click(screen.getByText('Save Settings'));
        await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent('ASSESSMENT_TIMING_LOCKED'));
        expect(onClose).not.toHaveBeenCalled();
    });

    it('shows unavailable settings instead of assuming a missing timing', () => {
        const { context, view } = renderAssessmentSettings(true);
        (useRoom as jest.Mock).mockReturnValue({ ...context,
            currentRoom: { ...context.currentRoom, assessment_timing: undefined } });
        view.rerender(<AIAssistantSettings onClose={jest.fn()} />);
        expect(screen.getByRole('alert')).toHaveTextContent('ASSESSMENT_CONDITION_UNAVAILABLE');
        expect(screen.getByLabelText('End-of-room assessment')).not.toBeChecked();
        expect(screen.getByLabelText('Off')).toBeDisabled();
    });

    it('follows remote assessment changes until edited and hydrates a different room', () => {
        const { context, view } = renderAssessmentSettings(false);
        expect(screen.getByLabelText('Off')).toBeChecked();
        (useRoom as jest.Mock).mockReturnValue({ ...context,
            currentRoom: { ...context.currentRoom, in_room_assessment_enabled: true } });
        view.rerender(<AIAssistantSettings onClose={jest.fn()} />);
        expect(screen.getByLabelText('End-of-room assessment')).toBeChecked();
        fireEvent.click(screen.getByLabelText('Off'));
        (useRoom as jest.Mock).mockReturnValue({ ...context,
            currentRoom: { ...context.currentRoom, id: 'room-2', in_room_assessment_enabled: true } });
        view.rerender(<AIAssistantSettings onClose={jest.fn()} />);
        expect(screen.getByLabelText('End-of-room assessment')).toBeChecked();
    });

    it('hydrates modular controls from aiConfig prompt_config instead of default values', async () => {
        (useAuth as jest.Mock).mockReturnValue({
            user: {
                id: 'tutor-1',
                current_role: 'tutor'
            }
        });

        (useRoom as jest.Mock).mockReturnValue({
            currentRoom: {
                id: 'room-1',
                ai_assistant_enabled: true
            },
            aiConfig: {
                id: 'room-1',
                room_id: 'room-1',
                model_name: 'gpt-4o-mini',
                system_prompt: 'Updated quick-adjust prompt',
                prompt_config: {
                    role: { role: 'low' },
                    communication_style: {
                        teen_slang: 'high',
                        conversational_markers: 'high',
                        uncertainty_expression: 'low'
                    },
                    cognitive_parameters: {
                        concept_density: 'low',
                        perspective_taking: 'high',
                        personal_examples: 'low',
                        consequence_highlighting: 'high'
                    },
                    emotional_parameters: {
                        enthusiasm_level: 'high',
                        validation_frequency: 'high',
                        mistake_normalization: 'low',
                        confidence_building: 'high'
                    },
                    detection_areas: ['Suspicious links', 'Sender spoofing'],
                    verification_steps: ['Check sender', 'Hover over links']
                },
                temperature: 0.4,
                max_tokens: 120,
                is_active: true,
                created_at: '2026-03-20T00:00:00Z',
                updated_at: '2026-03-26T12:00:00Z'
            },
            toggleAIAssistant: jest.fn(),
            loadingAI: false
        });

        render(<AIAssistantSettings onClose={jest.fn()} />);

        expect(screen.getByLabelText('Enable AI Assistant')).toBeChecked();
        expect(screen.getByLabelText('Use Phishing Training Templates')).toBeChecked();
        expect(screen.getByDisplayValue('Casual Peer - Fellow learner, relatable language')).toBeInTheDocument();

        await waitFor(() => {
            expect(
                screen.getByPlaceholderText('Red flags to watch for (optional - will use template if empty)')
            ).toHaveValue('Suspicious links\n\nSender spoofing');
        });
        await waitFor(() => {
            expect(
                screen.getByPlaceholderText('Steps students should take to verify content (optional)')
            ).toHaveValue('Check sender\nHover over links');
        });

        expect(screen.getByText(/Temperature: 0.4/)).toBeInTheDocument();
        expect(screen.getByText(/Max Response Length: 120 tokens/)).toBeInTheDocument();
    });

    it('shows the saved scenario instead of falling back to Custom / General when prompt_config matches a template', async () => {
        (useAuth as jest.Mock).mockReturnValue({
            user: {
                id: 'tutor-1',
                current_role: 'tutor'
            }
        });

        (useRoom as jest.Mock).mockReturnValue({
            currentRoom: {
                id: 'room-1',
                ai_assistant_enabled: true
            },
            aiConfig: {
                id: 'room-1',
                room_id: 'room-1',
                model_name: 'gpt-4o-mini',
                system_prompt: 'Scenario-backed prompt',
                prompt_config: {
                    role: { role: 'high' },
                    communication_style: {
                        teen_slang: 'low',
                        conversational_markers: 'low',
                        uncertainty_expression: 'low'
                    },
                    cognitive_parameters: {
                        concept_density: 'high',
                        perspective_taking: 'high',
                        personal_examples: 'high',
                        consequence_highlighting: 'high'
                    },
                    emotional_parameters: {
                        enthusiasm_level: 'low',
                        validation_frequency: 'high',
                        mistake_normalization: 'high',
                        confidence_building: 'high'
                    },
                    detection_areas: SCENARIO_TEMPLATES['General Scam Indicators'].detection_areas,
                    verification_steps: SCENARIO_TEMPLATES['General Scam Indicators'].verification_steps
                },
                temperature: 0.7,
                max_tokens: 150,
                is_active: true,
                created_at: '2026-03-20T00:00:00Z',
                updated_at: '2026-03-26T12:00:00Z'
            },
            toggleAIAssistant: jest.fn(),
            loadingAI: false
        });

        render(<AIAssistantSettings onClose={jest.fn()} />);

        await waitFor(() => {
            expect(screen.getByDisplayValue('General Scam Indicators')).toBeInTheDocument();
        });
    });

    it('offers every catalog scenario in the Scenario Template dropdown, grouped by type', () => {
        (useAuth as jest.Mock).mockReturnValue({ user: { id: 'tutor-1', current_role: 'tutor' } });
        (useRoom as jest.Mock).mockReturnValue({
            currentRoom: { id: 'room-1', tutor_id: 'tutor-1', practice_type: 'phishing', assessment_timing: 'exit', assessment_timing_locked: false, ai_assistant_enabled: true },
            aiConfig: null,
            toggleAIAssistant: jest.fn(),
            loadingAI: false
        });

        render(<AIAssistantSettings onClose={jest.fn()} />);

        fireEvent.click(screen.getByLabelText('Use Phishing Training Templates'));
        const select = screen.getByDisplayValue('Custom / General');
        const values = within(select).getAllByRole('option').map((option) => option.getAttribute('value'));
        expect(values.filter(Boolean).sort()).toEqual(Object.keys(SCENARIO_TEMPLATES).sort());
        expect(within(select).getByRole('group', { name: 'Privacy Protection' })).toContainElement(
            within(select).getByRole('option', { name: 'Movie Meetup Social Engineering' })
        );
    });

    it('persists the selected scenario template when saving without custom textarea overrides', async () => {
        const toggleAIAssistant = jest.fn().mockResolvedValue(undefined);

        (useAuth as jest.Mock).mockReturnValue({
            user: {
                id: 'tutor-1',
                current_role: 'tutor'
            }
        });

        (useRoom as jest.Mock).mockReturnValue({
            currentRoom: {
                id: 'room-1',
                ai_assistant_enabled: true
            },
            aiConfig: {
                id: 'room-1',
                room_id: 'room-1',
                model_name: 'gpt-4o-mini',
                system_prompt: 'Original prompt',
                prompt_config: null,
                temperature: 0.7,
                max_tokens: 150,
                is_active: true,
                created_at: '2026-03-20T00:00:00Z',
                updated_at: '2026-03-26T12:00:00Z'
            },
            toggleAIAssistant,
            loadingAI: false
        });

        render(<AIAssistantSettings onClose={jest.fn()} />);

        fireEvent.click(screen.getByLabelText('Use Phishing Training Templates'));
        fireEvent.change(screen.getByDisplayValue('Custom / General'), {
            target: { value: 'Location Sharing Risks' }
        });
        fireEvent.click(screen.getByText('Save Settings'));

        await waitFor(() => {
            expect(toggleAIAssistant).toHaveBeenCalledWith(
                true,
                expect.objectContaining({
                    prompt_config: expect.objectContaining({
                        detection_areas: SCENARIO_TEMPLATES['Location Sharing Risks'].detection_areas,
                        verification_steps: SCENARIO_TEMPLATES['Location Sharing Risks'].verification_steps
                    }),
                    system_prompt: generateSystemPrompt({
                        role: { role: 'high' },
                        communication_style: {
                            teen_slang: 'low',
                            conversational_markers: 'low',
                            uncertainty_expression: 'low'
                        },
                        cognitive_parameters: {
                            concept_density: 'high',
                            perspective_taking: 'high',
                            personal_examples: 'high',
                            consequence_highlighting: 'high'
                        },
                        emotional_parameters: {
                            enthusiasm_level: 'low',
                            validation_frequency: 'high',
                            mistake_normalization: 'high',
                            confidence_building: 'high'
                        },
                        detection_areas: SCENARIO_TEMPLATES['Location Sharing Risks'].detection_areas,
                        verification_steps: SCENARIO_TEMPLATES['Location Sharing Risks'].verification_steps
                    })
                })
            );
        });
    });

    it('replaces prior template-derived checklist fields when switching to a different scenario template', async () => {
        const toggleAIAssistant = jest.fn().mockResolvedValue(undefined);

        (useAuth as jest.Mock).mockReturnValue({
            user: {
                id: 'tutor-1',
                current_role: 'tutor'
            }
        });

        (useRoom as jest.Mock).mockReturnValue({
            currentRoom: {
                id: 'room-1',
                ai_assistant_enabled: true
            },
            aiConfig: {
                id: 'room-1',
                room_id: 'room-1',
                model_name: 'gpt-4o-mini',
                system_prompt: generateSystemPrompt({
                    role: { role: 'high' },
                    communication_style: {
                        teen_slang: 'low',
                        conversational_markers: 'low',
                        uncertainty_expression: 'low'
                    },
                    cognitive_parameters: {
                        concept_density: 'high',
                        perspective_taking: 'high',
                        personal_examples: 'high',
                        consequence_highlighting: 'high'
                    },
                    emotional_parameters: {
                        enthusiasm_level: 'low',
                        validation_frequency: 'high',
                        mistake_normalization: 'high',
                        confidence_building: 'high'
                    },
                    detection_areas: SCENARIO_TEMPLATES['Location Sharing Risks'].detection_areas,
                    verification_steps: SCENARIO_TEMPLATES['Location Sharing Risks'].verification_steps
                }),
                prompt_config: {
                    role: { role: 'high' },
                    communication_style: {
                        teen_slang: 'low',
                        conversational_markers: 'low',
                        uncertainty_expression: 'low'
                    },
                    cognitive_parameters: {
                        concept_density: 'high',
                        perspective_taking: 'high',
                        personal_examples: 'high',
                        consequence_highlighting: 'high'
                    },
                    emotional_parameters: {
                        enthusiasm_level: 'low',
                        validation_frequency: 'high',
                        mistake_normalization: 'high',
                        confidence_building: 'high'
                    },
                    detection_areas: SCENARIO_TEMPLATES['Location Sharing Risks'].detection_areas,
                    verification_steps: SCENARIO_TEMPLATES['Location Sharing Risks'].verification_steps
                },
                temperature: 0.7,
                max_tokens: 150,
                is_active: true,
                created_at: '2026-03-20T00:00:00Z',
                updated_at: '2026-03-26T12:00:00Z'
            },
            toggleAIAssistant,
            loadingAI: false
        });

        render(<AIAssistantSettings onClose={jest.fn()} />);

        fireEvent.change(screen.getByDisplayValue('Location Sharing Risks'), {
            target: { value: 'Contact Information Exposure' }
        });
        fireEvent.click(screen.getByText('Save Settings'));

        await waitFor(() => {
            expect(toggleAIAssistant).toHaveBeenCalledWith(
                true,
                expect.objectContaining({
                    prompt_config: expect.objectContaining({
                        detection_areas: SCENARIO_TEMPLATES['Contact Information Exposure'].detection_areas,
                        verification_steps: SCENARIO_TEMPLATES['Contact Information Exposure'].verification_steps
                    })
                })
            );
        });
    });

    it('locks AI Personality when student_tone_lock is set and shows lock indicator', async () => {
        (useAuth as jest.Mock).mockReturnValue({
            user: {
                id: 'tutor-1',
                current_role: 'tutor'
            }
        });

        (useRoom as jest.Mock).mockReturnValue({
            currentRoom: {
                id: 'room-1',
                ai_assistant_enabled: true
            },
            aiConfig: {
                id: 'room-1',
                room_id: 'room-1',
                model_name: 'gpt-4o-mini',
                system_prompt: 'peer prompt',
                prompt_config: {
                    role: { role: 'low' },
                    communication_style: {
                        teen_slang: 'high',
                        conversational_markers: 'high',
                        uncertainty_expression: 'low'
                    },
                    cognitive_parameters: {
                        concept_density: 'low',
                        perspective_taking: 'high',
                        personal_examples: 'low',
                        consequence_highlighting: 'high'
                    },
                    emotional_parameters: {
                        enthusiasm_level: 'low',
                        validation_frequency: 'low',
                        mistake_normalization: 'high',
                        confidence_building: 'high'
                    },
                    detection_areas: ['Suspicious links'],
                    verification_steps: ['Check sender'],
                    student_tone_lock: {
                        locked: true,
                        chosen_by_user_id: 'student-1',
                        chosen_role: 'low'
                    }
                },
                temperature: 0.4,
                max_tokens: 120,
                is_active: true,
                created_at: '2026-03-20T00:00:00Z',
                updated_at: '2026-03-26T12:00:00Z'
            },
            toggleAIAssistant: jest.fn(),
            loadingAI: false
        });

        render(<AIAssistantSettings onClose={jest.fn()} />);

        const personality = screen.getByRole('combobox', { name: /AI Personality/i });
        expect(personality).toBeDisabled();
        expect(screen.getByTestId('ai-tone-lock-indicator')).toBeInTheDocument();
        expect(screen.getByText(/student chose/i)).toBeInTheDocument();
    });

    it('keeps AI Personality editable when student has not locked tone', () => {
        (useAuth as jest.Mock).mockReturnValue({
            user: {
                id: 'tutor-1',
                current_role: 'tutor'
            }
        });

        (useRoom as jest.Mock).mockReturnValue({
            currentRoom: {
                id: 'room-1',
                ai_assistant_enabled: true
            },
            aiConfig: {
                id: 'room-1',
                room_id: 'room-1',
                model_name: 'gpt-4o-mini',
                system_prompt: 'prompt',
                prompt_config: {
                    role: { role: 'high' },
                    communication_style: {
                        teen_slang: 'low',
                        conversational_markers: 'low',
                        uncertainty_expression: 'low'
                    },
                    cognitive_parameters: {
                        concept_density: 'low',
                        perspective_taking: 'low',
                        personal_examples: 'low',
                        consequence_highlighting: 'low'
                    },
                    emotional_parameters: {
                        enthusiasm_level: 'low',
                        validation_frequency: 'low',
                        mistake_normalization: 'low',
                        confidence_building: 'low'
                    },
                    detection_areas: [],
                    verification_steps: []
                },
                temperature: 0.7,
                max_tokens: 150,
                is_active: true,
                created_at: '2026-03-20T00:00:00Z',
                updated_at: '2026-03-26T12:00:00Z'
            },
            toggleAIAssistant: jest.fn(),
            loadingAI: false
        });

        render(<AIAssistantSettings onClose={jest.fn()} />);

        const personality = screen.getByRole('combobox', { name: /AI Personality/i });
        expect(personality).not.toBeDisabled();
        expect(screen.queryByTestId('ai-tone-lock-indicator')).not.toBeInTheDocument();
    });
});
