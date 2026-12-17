/**
 * AI Service - Refactored for Better Organization
 * 
 * Architecture:
 * 1. AI Configuration Management - handles config loading/creation/updates
 * 2. System Prompt Processing - handles prompt generation and parameter overrides
 * 3. AI Response Services - handles actual AI API calls
 * 4. Public API - clean interface for external usage
 */

import { AIConfigChangeLog, AIResponse, ConversationMessage, AIAssistantConfig, AIAssistantConfigSnapshot, InteractionMode, Room, TutorActionDecision, TutorDecisionMode, TutorInstruction, TutorResponseMode } from '../types';
import { supabase } from './supabase';
import { generateSystemPrompt, PRESET_CONFIGS } from './systemPrompts';
import { SCENARIO_TEMPLATES, ScenarioTemplate, requireScenarioTemplate } from './detectionTemplates';
import { buildAIContextFromExistingData, type AIContextRoom, type AIContextMessage } from './simplifiedAIContext';
import { roomAssessmentTiming } from '../contexts/assessmentCondition';
import {
    buildPhase0ChatCompletionMessages,
    buildEcologicalChatCompletionMessages,
    conversationMessagesToHistoryText,
    formatRoomScenarioContext,
    TUTOR_WRAPUP_GATE, taskProgress, continuationFor, tutorGateContext, numberTutorGateItems,
    type TutorGateContext, type TutorGateEvent, type TutorGateMetadata
} from './ecologicalTutorCall';
import { AI_MODELS, OAI_MODEL, type AIModelName } from './aiModels';
import { parseTutorDecision } from './tutorDecisionContract';
import { buildTutorVoiceMessages, parseTutorVoiceResponse, TUTOR_VOICE_REPAIR_INSTRUCTION } from './prompts/tutorVoicePrompt';
import { ChecklistService } from './checklistService';
import type { CyberbullyingCharacter, CyberbullyingSuggestion } from '../types';

export { AI_MODELS, OAI_MODEL };
export type { AIModelName };

export const parseTutorActionDecision = (
    content: unknown
): TutorActionDecision => {
    const candidate = parseTutorDecision(content);
    return {
        guard_mode: candidate.decision.guard_mode,
        instruction: candidate.decision.instruction,
        guard_reason: candidate.reason,
        suggested_response: candidate.response
    };
};

const isTutorDecisionFormatError = (error: unknown): boolean =>
    error instanceof Error &&
    (error.message === 'AI_OUTPUT_INVALID' || error.message.startsWith('AI response ') || error.message.startsWith('AI tutor decision '));

const appendTutorDecisionRepairInstruction = (
    messages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }>,
    instruction: string = TUTOR_DECISION_REPAIR_INSTRUCTION
): Array<{ role: 'system' | 'user' | 'assistant'; content: string }> => {
    const lastMessage = messages[messages.length - 1];
    if (!lastMessage) {
        return messages;
    }

    return [
        ...messages.slice(0, -1),
        {
            ...lastMessage,
            content: `${lastMessage.content}\n\n${instruction}`
        }
    ];
};

// ============================================================================
// CONSTANTS AND TYPES
// ============================================================================

const MAX_TUTOR_DECISION_ATTEMPTS = 2;
const TUTOR_GENERATION_SETTINGS = {
    temperature: 0.3,
    max_tokens: 600,
    enable_thinking: false
} as const;
const TUTOR_VOICE_SETTINGS = { ...TUTOR_GENERATION_SETTINGS, temperature: 0.5 } as const;
const TUTOR_DECISION_RESPONSE_FORMAT = { type: 'json_object' } as const;
/** Appended to the last user turn when the model returns an unparsable tutor decision. */
export const TUTOR_DECISION_REPAIR_INSTRUCTION =
    'Return exactly one valid JSON object in this order: {"reason":"observable evidence and purpose","decision":{"guard_mode":false,"instruction":"scaffolding"},"response":"learner-facing message"}. Do not emit legacy fields, markdown, code fences, or text outside the object.';
const getRuntimeEnvironment = (): 'debug' | 'production' =>
    process.env.REACT_APP_ENVIRONMENT === 'debug' ? 'debug' : 'production';
const shouldTolerateAuditLogFailure = (): boolean => getRuntimeEnvironment() === 'debug';
const shouldAllowDummyAISuggestions = (): boolean =>
    getRuntimeEnvironment() === 'debug' && process.env.REACT_APP_USE_DUMMY_AI === 'true';

interface AiCompletionResponse {
    content: string;
    model?: string;
    finish_reason?: string | null;
}

type ProviderAttempt = {
    ordinal: number;
    stage: 'decision' | 'voice';
    request: Record<string, unknown>;
    output?: unknown;
    error?: string;
};

type GenerationProvenance = { model: string | null; attempts: ProviderAttempt[] };

const invokeAiApi = async (body: Record<string, unknown>, attempts?: ProviderAttempt[], stage: ProviderAttempt['stage'] = 'decision'): Promise<AiCompletionResponse> => {
    const { data, error } = await (supabase as any).functions.invoke('ai-api', { body });
    // Supabase returns non-2xx response bodies on the error's Response context.
    const envelope = error?.context instanceof Response
        ? await error.context.json().catch(() => data)
        : data;
    const payload = envelope?.data ?? envelope;
    const attempt = payload?.provenance_attempt;
    const hasAttempt = attempt?.request && typeof attempt.request.model === 'string' &&
        Array.isArray(attempt.request.messages) && ('output' in attempt || typeof attempt.error === 'string');
    if (attempts && hasAttempt) {
        attempts.push({ ...attempt, ordinal: attempts.length + 1, stage });
    }
    if (error || envelope?.error) {
        throw new Error(envelope?.error?.code || error?.message || 'AI Edge Function request failed');
    }
    if (attempts && !hasAttempt) {
        throw new Error('AI generation provenance is missing; generate a new suggestion after updating ai-api');
    }
    if (!payload || typeof payload.content !== 'string') {
        throw new Error('AI Edge Function returned an invalid response');
    }
    return payload as AiCompletionResponse;
};

async function invokeCyberbullyingOperation(userId: string, body: Record<string, unknown>): Promise<CyberbullyingSuggestion> {
    const { data, error } = await (supabase as any).functions.invoke('ai-api', {
        body, headers: { 'x-application-user-id': userId },
    });
    if (error || data?.error) {
        let detail = data?.error?.code;
        if (!detail && error?.context instanceof Response) {
            const payload = await error.context.json().catch(() => null);
            detail = payload?.error?.code;
        }
        throw new Error(detail || error?.message || 'Role suggestion request failed');
    }
    const draft = data?.data;
    if (!draft || draft.room_id !== body.room_id || typeof draft.parent_message_id !== 'string' ||
        !['same_age_peer', 'older_peer', 'victim', 'bully', 'educator'].includes(draft.raw_character) ||
        typeof draft.raw_response !== 'string' || !draft.raw_response.trim() ||
        typeof draft.raw_guard_mode !== 'boolean' || typeof draft.reason !== 'string' || !draft.reason.trim() ||
        !Array.isArray(draft.context_messages) || !draft.context_messages.every((value: unknown) => typeof value === 'string') ||
        !draft.generation_provenance || typeof draft.generation_provenance !== 'object') {
        throw new Error('Role suggestion returned an invalid draft');
    }
    return draft as CyberbullyingSuggestion;
}

interface ParameterOverrides {
    role?: { role: 'low' | 'high' };
    communication_style?: any;
    cognitive_parameters?: any;
    emotional_parameters?: any;
    detection_areas?: string[];
    verification_steps?: string[];
    temperature?: number;
    max_tokens?: number;
}

type AppliedConfigSnapshot = AIAssistantConfigSnapshot;

interface ProcessedAIConfig extends AIAssistantConfig {
    isLegacy: boolean;
    needsUpgrade: boolean;
}

const stripWrappedQuotes = (value: string): string => {
    const trimmed = value.trim();

    if (trimmed.length < 2) {
        return value;
    }

    const firstChar = trimmed[0];
    const lastChar = trimmed[trimmed.length - 1];
    const hasWrappingQuotes = (
        (firstChar === '"' && lastChar === '"') ||
        (firstChar === '\'' && lastChar === '\'')
    );

    if (!hasWrappingQuotes) {
        return value;
    }

    const innerContent = trimmed.slice(1, -1);
    if (innerContent.includes('\n')) {
        return value;
    }

    return innerContent.trim();
};

export const normalizeAIModel = (_modelName: unknown): AIModelName => OAI_MODEL;

export const resolveTutorPriorMode = (roomData: {
    guard_mode?: boolean | null;
    guard_mode_changed_at?: string | null;
}): boolean | 'unknown' => {
    if (roomData.guard_mode === true) {
        return true;
    }
    if (roomData.guard_mode === false && roomData.guard_mode_changed_at) {
        return roomData.guard_mode;
    }
    return 'unknown';
};

const getExtendedAIConfig = async (roomId: string): Promise<{
    prompt_config?: AIAssistantConfig['prompt_config'];
    temperature?: number;
    max_tokens?: number;
} | null> => {
    try {
        const { data, error } = await (supabase as any)
            .from('ai_assistant_configs')
            .select('prompt_config, temperature, max_tokens')
            .eq('room_id', roomId)
            .eq('is_active', true)
            .single();

        if (error) {
            if (error.code === 'PGRST116') {
                return null;
            }

            console.warn('Failed to load extended AI config, falling back to room fields:', error);
            return null;
        }

        return data || null;
    } catch (error) {
        console.warn('Extended AI config lookup failed, falling back to room fields:', error);
        return null;
    }
};

const getEffectiveSystemPrompt = (
    roomPrompt: string | null | undefined,
    promptConfig: AIAssistantConfig['prompt_config'] | null | undefined
): string | null => {
    if (promptConfig) {
        const normalizedPromptConfig = {
            ...PRESET_CONFIGS.supportive_adult,
            ...promptConfig,
            role: promptConfig.role || PRESET_CONFIGS.supportive_adult.role,
            communication_style: {
                ...PRESET_CONFIGS.supportive_adult.communication_style,
                ...promptConfig.communication_style
            },
            cognitive_parameters: {
                ...PRESET_CONFIGS.supportive_adult.cognitive_parameters,
                ...promptConfig.cognitive_parameters
            },
            emotional_parameters: {
                ...PRESET_CONFIGS.supportive_adult.emotional_parameters,
                ...promptConfig.emotional_parameters
            },
            detection_areas: promptConfig.detection_areas || [],
            verification_steps: promptConfig.verification_steps || []
        };

        return generateSystemPrompt(normalizedPromptConfig);
    }

    return roomPrompt ?? null;
};

const buildConfigSnapshot = ({
    roomModelName,
    roomPrompt,
    promptConfig,
    temperature,
    maxTokens,
    isActive
}: {
    roomModelName: string | null | undefined;
    roomPrompt: string | null | undefined;
    promptConfig: AIAssistantConfig['prompt_config'] | null | undefined;
    temperature: number | null | undefined;
    maxTokens: number | null | undefined;
    isActive: boolean;
}): AIAssistantConfigSnapshot => ({
    model_name: roomModelName ? normalizeAIModel(roomModelName) : null,
    system_prompt: roomPrompt ?? null,
    prompt_config: promptConfig ?? null,
    temperature: temperature ?? null,
    max_tokens: maxTokens ?? null,
    is_active: isActive
});

const getCurrentAIConfigSnapshot = async (roomId: string): Promise<AIAssistantConfigSnapshot | null> => {
    const { data: room, error } = await supabase
        .from('rooms')
        .select('id, ai_assistant_enabled, ai_assistant_model, ai_assistant_prompt')
        .eq('id', roomId)
        .single();

    if (error) {
        throw new Error(`Failed to load current AI room config: ${error.message}`);
    }

    const extendedConfig = await getExtendedAIConfig(roomId);

    return buildConfigSnapshot({
        roomModelName: room.ai_assistant_model,
        roomPrompt: getEffectiveSystemPrompt(room.ai_assistant_prompt, extendedConfig?.prompt_config ?? null),
        promptConfig: extendedConfig?.prompt_config ?? null,
        temperature: extendedConfig?.temperature ?? (room.ai_assistant_enabled ? 0.7 : null),
        maxTokens: extendedConfig?.max_tokens ?? (room.ai_assistant_enabled ? 150 : null),
        isActive: Boolean(room.ai_assistant_enabled)
    });
};

const getChangedConfigFields = (
    previousConfig: AIAssistantConfigSnapshot,
    nextConfig: AIAssistantConfigSnapshot
): string[] => {
    const fields: Array<keyof AIAssistantConfigSnapshot> = [
        'model_name',
        'system_prompt',
        'prompt_config',
        'temperature',
        'max_tokens',
        'is_active'
    ];

    return fields.filter((field) => JSON.stringify(previousConfig[field]) !== JSON.stringify(nextConfig[field]));
};

const recordAIConfigChange = async ({
    roomId,
    changedByUserId,
    changeReason,
    previousConfig,
    nextConfig
}: {
    roomId: string;
    changedByUserId: string;
    changeReason: string;
    previousConfig: AIAssistantConfigSnapshot;
    nextConfig: AIAssistantConfigSnapshot;
}): Promise<void> => {
    const changedFields = getChangedConfigFields(previousConfig, nextConfig);

    if (!changedFields.length) {
        return;
    }

    const { error } = await (supabase as any)
        .from('ai_assistant_config_logs')
        .insert({
            room_id: roomId,
            changed_by_user_id: changedByUserId,
            change_reason: changeReason,
            changed_fields: changedFields,
            previous_config: previousConfig,
            new_config: nextConfig,
            changed_at: new Date().toISOString()
        });

    if (error) {
        const errorMessage =
            (typeof error?.message === 'string' && error.message.trim()) ||
            (typeof error?.code === 'string' && error.code.trim()) ||
            'Unknown logging error';
        throw new Error(`Failed to record AI config change: ${errorMessage}`);
    }
};

const persistExtendedAIConfig = async (
    roomId: string,
    updates: Partial<Pick<AIAssistantConfig, 'model_name' | 'system_prompt' | 'prompt_config' | 'temperature' | 'max_tokens' | 'is_active'>>
): Promise<void> => {
    const { data: existingConfig, error: existingError } = await (supabase as any)
        .from('ai_assistant_configs')
        .select('id')
        .eq('room_id', roomId)
        .single();

    if (existingError && existingError.code !== 'PGRST116') {
        throw new Error(`Failed to load persisted AI config: ${existingError.message}`);
    }

    const configPayload = {
        room_id: roomId,
        model_name: normalizeAIModel(updates.model_name),
        system_prompt: updates.system_prompt ?? null,
        prompt_config: updates.prompt_config ?? null,
        temperature: updates.temperature ?? 0.7,
        max_tokens: updates.max_tokens ?? 150,
        is_active: updates.is_active ?? true,
        updated_at: new Date().toISOString()
    };

    if (existingConfig?.id) {
        const { error } = await (supabase as any)
            .from('ai_assistant_configs')
            .update(configPayload)
            .eq('id', existingConfig.id);

        if (error) {
            throw new Error(`Failed to persist AI config: ${error.message}`);
        }

        return;
    }

    const { error } = await (supabase as any)
        .from('ai_assistant_configs')
        .insert({
            ...configPayload,
            created_at: new Date().toISOString()
        });

    if (error) {
        throw new Error(`Failed to persist AI config: ${error.message}`);
    }
};

// ============================================================================
// 1. AI CONFIGURATION MANAGEMENT
// ============================================================================

type AIConfigRoom = Pick<Room, 'id' | 'ai_assistant_enabled' | 'ai_assistant_model' | 'ai_assistant_prompt' | 'created_at' | 'updated_at'>;
type TutorSuggestionRoom = AIConfigRoom & AIContextRoom & Pick<Room, 'guard_mode' | 'guard_mode_changed_at' | 'practice_type'>;

class AIConfigurationManager {
    /**
     * Load AI configuration for a room, handling various edge cases
     */
    static async loadConfig(roomId: string, roomData: TutorSuggestionRoom): Promise<ProcessedAIConfig> {
        const config = await getAIConfigForRoom(roomData);
        
        if (!config) {
            console.log('⚠️ No AI config found for room, creating default configuration');
            return this.createDefaultConfig(roomId, roomData);
        }

        if (this.isLegacyConfig(config)) {
            console.log('🔄 Legacy AI config detected, upgrading to modern format');
            return this.upgradeLegacyConfig(config);
        }

        return {
            ...config,
            isLegacy: false,
            needsUpgrade: false
        };
    }

    /**
     * Create a proper default configuration with structured prompt
     */
    static createDefaultConfig(roomId: string, roomData: any): ProcessedAIConfig {
        const defaultConfig = PRESET_CONFIGS.supportive_adult;
        const detectionAreas = ['Suspicious links', 'Urgent language', 'Unexpected requests'];
        const verificationSteps = ['Check sender authenticity', 'Verify through official channels', 'Think before clicking'];

        const systemPrompt = generateSystemPrompt({
            ...defaultConfig,
            detection_areas: detectionAreas,
            verification_steps: verificationSteps
        });

        return {
            id: roomId,
            room_id: roomId,
            model_name: normalizeAIModel(roomData.ai_assistant_model),
            system_prompt: systemPrompt,
            prompt_config: {
                ...defaultConfig,
                detection_areas: detectionAreas,
                verification_steps: verificationSteps
            },
            temperature: 0.7,
            max_tokens: 100,
            is_active: true,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
            isLegacy: false,
            needsUpgrade: false
        };
    }

    /**
     * Upgrade legacy configuration to modern format
     */
    static upgradeLegacyConfig(legacyConfig: AIAssistantConfig): ProcessedAIConfig {
        const defaultConfig = PRESET_CONFIGS.supportive_adult;
        const detectionAreas = ['Suspicious links', 'Urgent language', 'Unexpected requests'];
        const verificationSteps = ['Check sender authenticity', 'Verify through official channels', 'Think before clicking'];

        const fallbackSystemPrompt = generateSystemPrompt({
            ...defaultConfig,
            detection_areas: detectionAreas,
            verification_steps: verificationSteps
        });

        return {
            ...legacyConfig,
            model_name: normalizeAIModel(legacyConfig.model_name),
            system_prompt: legacyConfig.system_prompt || fallbackSystemPrompt,
            prompt_config: {
                ...defaultConfig,
                detection_areas: detectionAreas,
                verification_steps: verificationSteps
            },
            isLegacy: true,
            needsUpgrade: true
        };
    }

    /**
     * Check if a config is legacy (missing prompt_config)
     */
    static isLegacyConfig(config: AIAssistantConfig): boolean {
        return !config.prompt_config;
    }
}

// ============================================================================
// 2. SYSTEM PROMPT PROCESSING
// ============================================================================

class SystemPromptProcessor {
    /**
     * Process parameter overrides and generate new system prompt if needed
     */
    static processOverrides(config: ProcessedAIConfig, overrides?: ParameterOverrides): ProcessedAIConfig {
        if (!overrides || Object.keys(overrides).length === 0) {
            return config;
        }

        console.log('🔧 Applying parameter overrides:', overrides);

        if (!config.prompt_config) {
            console.log('⚠️ No prompt_config available, applying only direct parameter overrides');
            return this.applyDirectOverrides(config, overrides);
        }

        console.log('📄 Using stored prompt configuration for parameter overrides');
        return this.applyStructuredOverrides(config, overrides);
    }

    /**
     * Apply parameter overrides using structured prompt configuration
     */
    static applyStructuredOverrides(config: ProcessedAIConfig, overrides: ParameterOverrides): ProcessedAIConfig {
        // Ensure we have a valid base config - use default if prompt_config is somehow invalid
        if (!config.prompt_config) {
            console.warn('⚠️ prompt_config is missing, using default configuration');
            config.prompt_config = {
                ...PRESET_CONFIGS.supportive_adult,
                detection_areas: ['Suspicious links', 'Urgent language', 'Unexpected requests'],
                verification_steps: ['Check sender authenticity', 'Verify through official channels', 'Think before clicking']
            };
        }

        // Merge stored config with parameter overrides - ensure all required fields exist
        const mergedConfig = {
            ...config.prompt_config,
            // Ensure required fields have defaults
            role: config.prompt_config.role || { role: 'high' as const },
            communication_style: config.prompt_config.communication_style || PRESET_CONFIGS.supportive_adult.communication_style,
            cognitive_parameters: config.prompt_config.cognitive_parameters || PRESET_CONFIGS.supportive_adult.cognitive_parameters,
            emotional_parameters: config.prompt_config.emotional_parameters || PRESET_CONFIGS.supportive_adult.emotional_parameters,
            detection_areas: config.prompt_config.detection_areas || [],
            verification_steps: config.prompt_config.verification_steps || []
        };

        // Apply individual parameter overrides
        if (overrides.role) mergedConfig.role = overrides.role;
        if (overrides.communication_style) mergedConfig.communication_style = { ...mergedConfig.communication_style, ...overrides.communication_style };
        if (overrides.cognitive_parameters) mergedConfig.cognitive_parameters = { ...mergedConfig.cognitive_parameters, ...overrides.cognitive_parameters };
        if (overrides.emotional_parameters) mergedConfig.emotional_parameters = { ...mergedConfig.emotional_parameters, ...overrides.emotional_parameters };
        if (overrides.detection_areas) mergedConfig.detection_areas = overrides.detection_areas;
        if (overrides.verification_steps) mergedConfig.verification_steps = overrides.verification_steps;

        console.log('🔄 Applied parameter overrides to stored configuration');

        // Generate new system prompt with merged configuration
        const newSystemPrompt = generateSystemPrompt(mergedConfig);
        console.log('✨ Generated new system prompt from clean configuration');

        return {
            ...config,
            prompt_config: mergedConfig,
            system_prompt: newSystemPrompt,
            temperature: overrides.temperature ?? config.temperature,
            max_tokens: overrides.max_tokens ?? config.max_tokens
        };
    }

    /**
     * Apply only direct parameter overrides (fallback for configs without prompt_config)
     */
    static applyDirectOverrides(config: ProcessedAIConfig, overrides: ParameterOverrides): ProcessedAIConfig {
        return {
            ...config,
            temperature: overrides.temperature ?? config.temperature,
            max_tokens: overrides.max_tokens ?? config.max_tokens
        };
    }
}

// ============================================================================
// 3. AI RESPONSE SERVICES
// ============================================================================

/** Qwen3.5 Flash transport using DashScope's OpenAI-compatible API. */
export class QwenService {
    static async generateResponse(
        userMessage: string,
        conversationHistory: ConversationMessage[],
        config: AIAssistantConfig
    ): Promise<AIResponse> {
        const startTime = Date.now();

        try {
            const messages = [
                {
                    role: 'system',
                    content: config.system_prompt || 'You are a helpful AI assistant in an educational tutoring session.'
                },
                ...conversationHistory.slice(-10).map(msg => ({
                    role: msg.role === 'assistant' ? 'assistant' : 'user',
                    content: msg.content
                })),
                {
                    role: 'user',
                    content: userMessage
                }
            ];

            const data = await invokeAiApi({
                messages,
                temperature: config.temperature,
                max_tokens: config.max_tokens,
                enable_thinking: false
            });
            const responseContent = stripWrappedQuotes(data.content || '');
            const responseTime = Date.now() - startTime;

            return {
                content: responseContent,
                model_used: data.model || OAI_MODEL,
                response_time_ms: responseTime,
                success: true
            };

        } catch (error) {
            const responseTime = Date.now() - startTime;

            return {
                content: '',
                model_used: OAI_MODEL,
                response_time_ms: responseTime,
                success: false,
                error: error instanceof Error ? error.message : 'Unknown error occurred'
            };
        }
    }
}

/**
 * Tutor Suggestion Service — ecological product path.
 * Uses the same user-turn packaging as Promptfoo (full tutor response to draft).
 */
export class TutorSuggestionService {
    static async generateSuggestion(
        conversationHistory: AIContextMessage[],
        config: AIAssistantConfig,
        options: {
            focusStudentMessage?: string;
            scenarioContext?: string;
            priorMode?: boolean | 'unknown';
            learningProgress?: TutorGateContext;
            assessmentTiming: 'in_dialogue' | 'exit';
            focusStudentId?: string;
        }
    ): Promise<{ suggestion: string; decision?: TutorActionDecision; success: boolean; error?: string; gate?: TutorGateMetadata; generation_provenance: GenerationProvenance }> {
        const assessmentTiming = roomAssessmentTiming({ assessment_timing: options?.assessmentTiming });
        const attempts: ProviderAttempt[] = [];
        const provenance = (): GenerationProvenance => ({
            model: typeof attempts[0]?.request.model === 'string' ? attempts[0].request.model : null,
            attempts,
        });
        try {
            const systemPrompt = config.system_prompt ||
                'You are a helpful AI assistant in an educational tutoring session. Provide clear, educational responses to help students learn. Be encouraging, patient, and focus on building understanding.';

            // Prefer explicit focus student line from the room UI; else last user turn.
            let studentMessage = (options?.focusStudentMessage || '').trim();
            if (!studentMessage) {
                const lastUser = [...conversationHistory].reverse().find((m) => m.role === 'user');
                studentMessage = lastUser?.content || 'What should I look for in this post?';
            }

            const scenarioContext =
                options?.scenarioContext ||
                conversationHistory.find((m) => m.role === 'system')?.content ||
                'Phishing training room';

            const comparison = config.prompt_config?.prompt_comparison;
            const comparisonScenario = comparison?.shared_scenario_context || scenarioContext;
            const interactionMode: InteractionMode = 'single_agent';
            // Each format deliberately keeps its own role/system-message policy.
            // Serialize only the selected branch and retain the full input history.
            const messages = comparison?.version === 'phase0'
                ? buildPhase0ChatCompletionMessages(
                    systemPrompt,
                    [`Scenario context: ${comparisonScenario}`, conversationHistory
                        .map((message) => `${message.role}: ${message.content}`).join('\n')].filter(Boolean).join('\n'),
                    assessmentTiming
                )
                : buildEcologicalChatCompletionMessages(systemPrompt, {
                    scenario_context: comparisonScenario,
                    conversation_history: conversationMessagesToHistoryText(conversationHistory),
                    student_message: studentMessage,
                    prior_guard_mode: options?.priorMode ?? 'unknown',
                    assessment_timing: assessmentTiming,
                    interaction_mode: interactionMode
                });

            const context = options?.learningProgress;
            const progress = context ? taskProgress(context.items, context.evidence) : [];
            const open = numberTutorGateItems(context?.items || [])
                .filter(({ item }) => item.status !== 'covered');
            const results = conversationHistory.flatMap(message => message.assessment &&
                (!options?.focusStudentId || message.assessment.studentId === options.focusStudentId)
                ? [message.assessment] : []);
            if (options?.assessmentTiming === 'in_dialogue') {
                const failedTarget = [...results].reverse().find(result => result.terminal && result.outcome === 'failed')?.targetItemId;
                const failedIndex = open.findIndex(({ item }) => item.id === failedTarget);
                if (failedIndex > 0) open.unshift(...open.splice(failedIndex, 1));
            }
            const withProgress = context ? messages.map((message, index) => index === 0 ? {
                ...message,
                content: message.content + '\n\n' + TUTOR_WRAPUP_GATE.progress_instruction + '\n' + JSON.stringify({
                    per_kp: options?.assessmentTiming === 'in_dialogue' ? progress.map((item, index) => ({
                        ...item,
                        latest_assessment: [...results].reverse().find(result => result.targetItemId === context.items[index].id) ?? null
                    })) : progress,
                    latest_classifier_explanation: context.latest_classifier_explanation
                })
            } : message) : messages;
            const events: TutorGateEvent[] = [];
            let gateInstruction = '';

            for (let candidate = 0; ; candidate += 1) {
                // Each regeneration starts from the same conversation. The gate note is last.
                let requestMessages = withProgress;
                let decision: TutorActionDecision | undefined;
                let raw: any = null;
                let lastError: unknown;
                for (let attempt = 0; attempt < MAX_TUTOR_DECISION_ATTEMPTS; attempt += 1) {
                    const priorAttemptCount = attempts.length;
                    try {
                        raw = null;
                        const data = await invokeAiApi({
                            messages: gateInstruction
                                ? [...requestMessages, { role: 'system' as const, content: gateInstruction }]
                                : requestMessages,
                            ...TUTOR_GENERATION_SETTINGS,
                            response_format: TUTOR_DECISION_RESPONSE_FORMAT
                        }, attempts);
                        try { raw = JSON.parse(data.content); } catch { /* Strict parser reports format errors below. */ }
                        if (data.finish_reason === 'length') {
                            throw new Error('AI response was truncated before the tutor decision JSON was complete');
                        }
                        decision = parseTutorActionDecision(data.content || '');
                        break;
                    } catch (error) {
                        lastError = error;
                        if (attempts.length > priorAttemptCount) {
                            attempts[attempts.length - 1].error = error instanceof Error ? error.message : 'AI_PROVIDER_ERROR';
                        }
                        if (!isTutorDecisionFormatError(error)) throw error;
                        if (attempt < MAX_TUTOR_DECISION_ATTEMPTS - 1) {
                            requestMessages = appendTutorDecisionRepairInstruction(requestMessages);
                        }
                    }
                }

                let gateContinuation = false;
                if (open.length && events.length && raw?.decision?.guard_mode === false &&
                    (raw.decision.instruction === null || (typeof raw.decision.instruction === 'string' && !raw.decision.instruction.trim())) &&
                    typeof raw.reason === 'string' && raw.reason.trim() && typeof raw.response === 'string' && raw.response.trim()) {
                    const fallback = continuationFor(open, progress);
                    events.push({ type: 'tutor_gate_fallback', ...fallback, candidate, original_instruction: raw.decision.instruction });
                    decision = { guard_mode: false, instruction: 'scaffolding', guard_reason: fallback.instruction, suggested_response: fallback.response };
                    gateContinuation = true;
                }
                if (!decision) throw lastError instanceof Error ? lastError : new Error('AI tutor decision generation failed');

                if (open.length && decision.instruction === 'consolidation') {
                    gateInstruction = TUTOR_WRAPUP_GATE.regeneration_instruction.replace('{open_kps}',
                        open.map(({ item, number }) => 'KP' + number + ' (' + item.area_text.split('\n')[0] + ')').join('; '));
                    events.push({ type: 'gate_blocked', candidate, open_kps: open.map(({ number }) => number), instruction: gateInstruction,
                        disposition: candidate < TUTOR_WRAPUP_GATE.max_regenerations_per_turn ? 'regenerate' : 'continuation' });
                    if (candidate < TUTOR_WRAPUP_GATE.max_regenerations_per_turn) continue;
                    gateContinuation = true;
                }
                if (events.length) {
                    const gateReason = events.map(event => event.type === 'gate_blocked'
                        ? `Draft ${event.candidate + 1}: wrap-up blocked for KP ${event.open_kps.join(', ')}; ${event.disposition === 'regenerate' ? 'requested another draft' : 'retry limit reached'}.`
                        : `Draft ${event.candidate + 1}: used scripted continuation for KP ${event.kp}.`).join(' ');
                    decision = { ...decision, guard_reason: decision.guard_reason + '\n\nCONSOLIDATION GATE: ' + gateReason +
                        (gateContinuation ? ' This draft is marked as continuation; review the open points before sending.' : '') };
                }
                let voiceMessages: Parameters<typeof appendTutorDecisionRepairInstruction>[0] = buildTutorVoiceMessages({
                    draft: decision.suggested_response,
                    guardMode: decision.guard_mode,
                    instruction: decision.instruction,
                    voice: config.prompt_config?.role?.role === 'low' ? 'peer' : 'adult',
                    recentTutorReplies: conversationHistory
                        .filter(message => message.role === 'assistant' && message.content.trim())
                        .slice(-2)
                        .map(message => message.content)
                });
                let voicedResponse: string | undefined;
                for (let attempt = 0; attempt < MAX_TUTOR_DECISION_ATTEMPTS; attempt += 1) {
                    const priorAttemptCount = attempts.length;
                    try {
                        const data = await invokeAiApi({
                            messages: voiceMessages,
                            ...TUTOR_VOICE_SETTINGS,
                            response_format: TUTOR_DECISION_RESPONSE_FORMAT
                        }, attempts, 'voice');
                        if (data.finish_reason === 'length') {
                            throw new Error('AI response was truncated before the tutor voice JSON was complete');
                        }
                        voicedResponse = parseTutorVoiceResponse(data.content);
                        break;
                    } catch (error) {
                        lastError = error;
                        if (attempts.length > priorAttemptCount) {
                            attempts[attempts.length - 1].error = error instanceof Error ? error.message : 'AI_PROVIDER_ERROR';
                        }
                        if (!isTutorDecisionFormatError(error)) throw error;
                        if (attempt < MAX_TUTOR_DECISION_ATTEMPTS - 1) {
                            voiceMessages = appendTutorDecisionRepairInstruction(voiceMessages, TUTOR_VOICE_REPAIR_INSTRUCTION);
                        }
                    }
                }
                if (voicedResponse === undefined) throw lastError instanceof Error ? lastError : new Error('AI tutor voice generation failed');
                decision = { ...decision, suggested_response: voicedResponse };
                return {
                    suggestion: decision.suggested_response, decision, success: true, generation_provenance: provenance(),
                    ...(context ? { gate: { gate_events: events, classifier_progress: progress, gate_continuation: gateContinuation } } : {})
                };
            }

        } catch (error) {
            return {
                suggestion: '',
                success: false,
                generation_provenance: provenance(),
                error: error instanceof Error ? error.message : 'Unknown error occurred'
            };
        }
    }

    static generateDummySuggestion(category: 'educational' | 'encouragement' | 'clarification'): string {
        const responses = {
            educational: [
                "Let's explore this concept together. Can you tell me what you already know about it?",
                "That's an interesting question. Let me guide you through the key concepts.",
                "I'll help you understand this better. First, let's start with the basics.",
                "Good thinking! Let's work through this step by step.",
                "This is a common challenge. Let me show you a helpful approach."
            ],
            encouragement: [
                "You're doing great! Let's keep building on your understanding.",
                "Excellent progress! What would you like to explore next?",
                "That's the right idea! Can you expand on that thought?",
                "Well done! You're really getting the hang of this.",
                "I'm impressed with your thinking. Let's dive deeper."
            ],
            clarification: [
                "I see where the confusion might be. Let me help clarify.",
                "Let's approach this from a different angle. What if we consider...",
                "That's a common area of confusion. The key difference is...",
                "Almost there! Let me help you connect the final pieces.",
                "Good attempt! Let me guide you to the complete understanding."
            ]
        };

        const categoryResponses = responses[category];
        return categoryResponses[Math.floor(Math.random() * categoryResponses.length)];
    }
}

/**
 * Dummy AI Service for testing/fallback
 */
export class DummyAIService {
    static determineResponseCategory(userMessage: string): 'educational' | 'encouragement' | 'clarification' {
        const message = userMessage.toLowerCase();

        if (message.includes('?') || message.includes('how') || message.includes('what') || message.includes('why')) {
            return 'educational';
        }

        if (message.includes('difficult') || message.includes('hard') || message.includes('confused')) {
            return 'clarification';
        }

        return Math.random() > 0.7 ? 'encouragement' : 'educational';
    }

    static async generateResponse(
        userMessage: string,
        conversationHistory: ConversationMessage[],
        config: AIAssistantConfig
    ): Promise<AIResponse> {
        // Simulate API call delay
        const delay = Math.random() * 1500 + 500;
        const startTime = Date.now();

        await new Promise(resolve => setTimeout(resolve, delay));

        try {
            // Simulate occasional failures
            if (Math.random() < 0.05) {
                throw new Error('AI service temporarily unavailable');
            }

            const category = this.determineResponseCategory(userMessage);
            const responses = {
                educational: [
                    "That's a great question! Let me break this down for you step by step...",
                    "I can help you understand this concept better. Here's how it works...",
                    "This is an important topic in your studies. Let me explain the key points..."
                ],
                encouragement: [
                    "You're making excellent progress! Keep up the good work.",
                    "That's exactly the right approach. You're thinking about this correctly.",
                    "Great question! Asking questions like this shows you're really engaged."
                ],
                clarification: [
                    "Let me clarify that point for you...",
                    "I think there might be some confusion here. Let me explain...",
                    "That's a common misconception. The actual explanation is..."
                ]
            };

            const categoryResponses = responses[category];
            const responseContent = categoryResponses[Math.floor(Math.random() * categoryResponses.length)];
            const responseTime = Date.now() - startTime;

            return {
                content: responseContent,
                model_used: config.model_name,
                response_time_ms: responseTime,
                success: true
            };

        } catch (error) {
            const responseTime = Date.now() - startTime;

            return {
                content: '',
                model_used: config.model_name,
                response_time_ms: responseTime,
                success: false,
                error: error instanceof Error ? error.message : 'Unknown error occurred'
            };
        }
    }
}

// ============================================================================
// 4. PUBLIC API - CLEAN INTERFACE
// ============================================================================

/**
 * Generate tutor suggestion with parameter overrides
 * Main entry point for the Quick Adjust feature
 */
export const generateTutorSuggestion = async (
    roomId: string,
    userId: string,
    parameterOverrides?: ParameterOverrides,
    options?: {
        focusStudentMessage?: string;
        focusStudentId?: string;
        expectedAssessmentResultIds?: ReadonlyArray<string>;
        assessmentTiming?: 'in_dialogue' | 'exit';
        parentMessageId?: string;
        character?: CyberbullyingCharacter | null;
    }
): Promise<{
    suggestion: string;
    decision?: TutorActionDecision;
    success: boolean;
    error?: string;
    contextMessages: string[];
    appliedConfig?: AppliedConfigSnapshot;
    cyberbullyingDraft?: CyberbullyingSuggestion;
    gate?: TutorGateMetadata;
    generation_provenance?: GenerationProvenance;
}> => {
    try {
        // One room snapshot owns configuration, scenario and prior mode for this
        // request. Later reads load their own extended config/history/readiness.
        const roomData = await validateRoom(roomId);
        if (roomData.practice_type === 'cyberbullying') {
            if (parameterOverrides && Object.keys(parameterOverrides).length) throw new Error('Quick Adjust is unavailable for this practice');
            const draft = await invokeCyberbullyingOperation(userId, {
                operation: 'cyberbullying_suggest', room_id: roomId,
                parent_message_id: options?.parentMessageId ?? null, character: options?.character ?? null,
            });
            return {
                success: true, suggestion: draft.raw_response, contextMessages: draft.context_messages,
                decision: {
                    guard_mode: draft.raw_guard_mode,
                    instruction: null, guard_reason: draft.reason, suggested_response: draft.raw_response,
                },
                cyberbullyingDraft: draft,
            };
        }
        const assessmentTiming = roomAssessmentTiming(roomData);
        if (options?.assessmentTiming !== undefined && options.assessmentTiming !== assessmentTiming) {
            throw new Error('ASSESSMENT_CONDITION_UNAVAILABLE: Room assessment timing changed. Refresh and retry.');
        }
        
        // 2. Load and process AI configuration
        let aiConfig = await AIConfigurationManager.loadConfig(roomId, roomData);
        
        // 3. Apply parameter overrides if provided
        aiConfig = SystemPromptProcessor.processOverrides(aiConfig, parameterOverrides);

        // Learner-owned progress is independent of whether transfer quizzes are enabled.
        // An ambiguous or failed transfer read must not substitute another learner's state.
        const transferChecklist = options?.focusStudentId
            ? await ChecklistService.getChecklistForStudent(roomId, options.focusStudentId)
            : await ChecklistService.getActiveTransferChecklistForRoom(roomId);
        let learningProgress: TutorGateContext | undefined;
        try {
            const checklist = transferChecklist ?? (options?.focusStudentId
                ? null
                : await ChecklistService.getChecklistByRoom(roomId));
            if (checklist) {
                const items = [...checklist.detection_areas, ...checklist.verification_steps];
                learningProgress = tutorGateContext(items);
                const progress = items.map(item => `- ${item.area_text}: ${item.status}`).join('\n');
                aiConfig = {
                    ...aiConfig,
                    system_prompt: `${aiConfig.system_prompt}\n\nCURRENT LEARNING PROGRESS\n${progress}`
                };
            }
        } catch (error) {
            console.warn('Checklist progress unavailable for tutor suggestion:', error);
        }
        
        // 4. Log final configuration being used
        console.log('📋 Using AI config with system prompt:', aiConfig.system_prompt?.substring(0, 100) + '...');
        
        // 5. Get conversation history (includes pre-populated discussion for ecology)
        const conversationHistory = await buildAIContextFromExistingData(roomId,options?.expectedAssessmentResultIds,options?.focusStudentId,roomData,true);
        console.log(`📚 Conversation history length: ${conversationHistory.length} messages`);

        const scenarioContext = formatRoomScenarioContext(
            roomData.title,
            roomData.description
        );
        
        // 6. Generate suggestion using appropriate service
        const suggestionResult = await generateSuggestionWithService(
            conversationHistory,
            aiConfig,
            {
                focusStudentMessage: options?.focusStudentMessage,
                scenarioContext,
                priorMode: resolveTutorPriorMode(roomData),
                assessmentTiming,
                focusStudentId: options?.focusStudentId ?? transferChecklist?.student_id ?? undefined,
                learningProgress
            }
        );
        
        // 7. Get context messages for tracking
        const contextMessages = await getContextMessages(roomId);
        
        return {
            ...suggestionResult,
            suggestion: stripWrappedQuotes(suggestionResult.suggestion),
            appliedConfig: {
                model_name: aiConfig.model_name,
                system_prompt: aiConfig.system_prompt,
                prompt_config: aiConfig.prompt_config ?? null,
                temperature: TUTOR_GENERATION_SETTINGS.temperature,
                max_tokens: TUTOR_GENERATION_SETTINGS.max_tokens,
                is_active: aiConfig.is_active
            },
            contextMessages
        };

    } catch (error) {
        console.error('Failed to generate tutor suggestion:', error);
    return {
        suggestion: '',
        decision: undefined,
        success: false,
            error: error instanceof Error ? error.message : 'Unknown error occurred',
            contextMessages: []
        };
    }
};

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

/**
 * Validate room and check AI assistant status
 */
async function validateRoom(roomId: string): Promise<TutorSuggestionRoom> {
    const { data: roomData, error: roomError } = await supabase
        .from('rooms')
        .select('id, ai_assistant_enabled, ai_assistant_model, ai_assistant_prompt, guard_mode, guard_mode_changed_at, practice_type, title, description, pre_populated_dialogue, created_at, updated_at, assessment_timing')
        .eq('id', roomId)
        .single();

    if (roomError || !roomData?.ai_assistant_enabled) {
        throw new Error('AI assistant is not enabled for this room');
    }

    return roomData;
}

/**
 * Generate suggestion using the Qwen service (or the existing debug-only dummy).
 */
async function generateSuggestionWithService(
    conversationHistory: AIContextMessage[],
    aiConfig: AIAssistantConfig,
    options: {
        focusStudentMessage?: string;
        scenarioContext?: string;
        priorMode?: boolean | 'unknown';
        learningProgress?: TutorGateContext;
        assessmentTiming: 'in_dialogue' | 'exit';
        focusStudentId?: string;
    }
): Promise<{
    suggestion: string;
    decision?: TutorActionDecision;
    success: boolean;
    error?: string;
    gate?: TutorGateMetadata;
    generation_provenance?: GenerationProvenance;
}> {
    const lastMessage = conversationHistory[conversationHistory.length - 1];
    const category = lastMessage ? DummyAIService.determineResponseCategory(lastMessage.content) : 'educational';

    if (!shouldAllowDummyAISuggestions()) {
        return TutorSuggestionService.generateSuggestion(conversationHistory, aiConfig, options);
    }

    console.log('Using Dummy Service for tutor suggestions');
    const suggestion = TutorSuggestionService.generateDummySuggestion(category);
    return {
        suggestion,
        decision: {
            guard_mode: false,
            instruction: 'explanation',
            guard_reason: 'Debug dummy responses do not classify Guard Mode.',
            suggested_response: suggestion
        },
        success: true,
        generation_provenance: { model: 'debug-dummy', attempts: [] }
    };
}

/**
 * Get context messages for tracking purposes
 */
async function getContextMessages(roomId: string): Promise<string[]> {
    const { data: contextMessagesData } = await supabase
        .from('messages')
        .select('id')
        .eq('room_id', roomId)
        .order('created_at', { ascending: true })
        .limit(5);

    return contextMessagesData?.map(m => m.id) || [];
}

// ============================================================================
// LEGACY FUNCTIONS - MAINTAINED FOR BACKWARD COMPATIBILITY
// ============================================================================

/**
 * Get AI assistant configuration for a room
 */
export const getAIConfig = async (roomId: string): Promise<AIAssistantConfig | null> => {
    const { data: room, error } = await supabase
        .from('rooms')
        .select('id, ai_assistant_enabled, ai_assistant_model, ai_assistant_prompt, created_at, updated_at')
        .eq('id', roomId)
        .single();

    if (error) {
        throw new Error(`Failed to get AI config: ${error.message}`);
    }

    return getAIConfigForRoom(room);
};

/** Merge separately stored extended settings with the caller's room snapshot. */
const getAIConfigForRoom = async (room: AIConfigRoom | null): Promise<AIAssistantConfig | null> => {
    if (!room?.ai_assistant_enabled) {
        return null;
    }

    const extendedConfig = await getExtendedAIConfig(room.id);
    const effectiveSystemPrompt = getEffectiveSystemPrompt(
        room.ai_assistant_prompt,
        extendedConfig?.prompt_config ?? null
    );

    return {
        id: room.id,
        room_id: room.id,
            model_name: normalizeAIModel(room.ai_assistant_model),
        system_prompt: effectiveSystemPrompt,
        prompt_config: extendedConfig?.prompt_config ?? null,
        temperature: extendedConfig?.temperature ?? 0.7,
        max_tokens: extendedConfig?.max_tokens ?? 150,
        is_active: true,
        created_at: room.created_at || new Date().toISOString(),
        updated_at: room.updated_at || new Date().toISOString()
    };
};

/**
 * Initialize AI assistant for a room with modular system prompts
 */
export const initializeAIAssistant = async (
    roomId: string,
    modelName: string = OAI_MODEL,
    systemPrompt?: string,
    userId?: string,
    promptConfig?: {
        role?: 'peer' | 'trusted_adult';
        scenario?: ScenarioTemplate;
        communication_style?: any;
        cognitive_parameters?: any;
        emotional_parameters?: any;
        custom_detection_areas?: string[];
        custom_verification_steps?: string[];
        interaction_mode?: InteractionMode;
    }
): Promise<string> => {
    let finalSystemPrompt = systemPrompt;
    let finalPromptConfig = null;

    // Materialize the extended config even when callers provide a prebuilt prompt.
    if (promptConfig) {
        const scenarioId = promptConfig.scenario === undefined ? null : requireScenarioTemplate(promptConfig.scenario);
        const scenario = scenarioId ? SCENARIO_TEMPLATES[scenarioId] : null;
        const detectionAreas = promptConfig.custom_detection_areas || scenario?.detection_areas || [];
        const verificationSteps = promptConfig.custom_verification_steps || scenario?.verification_steps || [];

        finalPromptConfig = {
            scenario: scenarioId,
            role: {
                role: (promptConfig.role === 'peer' ? 'low' : 'high') as 'low' | 'high'
            },
            communication_style: promptConfig.communication_style || PRESET_CONFIGS.supportive_adult.communication_style,
            cognitive_parameters: promptConfig.cognitive_parameters || PRESET_CONFIGS.supportive_adult.cognitive_parameters,
            emotional_parameters: promptConfig.emotional_parameters || PRESET_CONFIGS.supportive_adult.emotional_parameters,
            detection_areas: detectionAreas,
            verification_steps: verificationSteps,
            interaction_mode: promptConfig.interaction_mode
        };

        if (!finalSystemPrompt) {
            finalSystemPrompt = generateSystemPrompt(finalPromptConfig);
        }
    }

    const defaultPrompt = finalSystemPrompt ||
        'You are a helpful AI assistant in an educational tutoring session. ' +
        'Provide clear, educational responses to help students learn. ' +
        'Be encouraging, patient, and focus on building understanding.';

    return await initializeAIAssistantFallback(roomId, OAI_MODEL, defaultPrompt, userId, finalPromptConfig);
};

/**
 * Fallback method to initialize AI assistant without database function
 */
const initializeAIAssistantFallback = async (
    roomId: string,
    modelName: string,
    systemPrompt: string,
    userId?: string,
    promptConfig?: any
): Promise<string> => {
    // Verify room and tutor
    const { data: roomData, error: roomError } = await supabase
        .from('rooms')
        .select('tutor_id')
        .eq('id', roomId)
        .single();

    if (roomError) {
        console.error('Room query error:', roomError);
        throw new Error(`Failed to verify room: ${roomError.message}`);
    }

    // If userId is not provided, use the room's tutor_id
    if (!userId) {
        userId = roomData.tutor_id;
    }

    // Verify the user is the tutor
    if (roomData.tutor_id !== userId) {
        throw new Error('Only room tutors can initialize AI assistant');
    }

    const { data: updatedRoom, error: updateError } = await supabase
        .from('rooms')
        .update({
            ai_assistant_enabled: true,
            ai_assistant_model: OAI_MODEL,
            ai_assistant_prompt: systemPrompt,
            updated_at: new Date().toISOString()
        })
        .eq('id', roomId)
        .select()
        .single();

    if (updateError || !updatedRoom) {
        throw new Error(`Failed to initialize AI config: ${updateError?.message || 'Room update failed'}`);
    }

    await persistExtendedAIConfig(roomId, {
        model_name: OAI_MODEL,
        system_prompt: systemPrompt,
        prompt_config: promptConfig ?? null,
        temperature: 0.7,
        max_tokens: 150,
        is_active: true
    });

    return updatedRoom.id;
};

/**
 * Update AI assistant configuration
 */
export const updateAIConfig = async (
    roomId: string,
    updates: Partial<Pick<AIAssistantConfig, 'model_name' | 'system_prompt' | 'prompt_config' | 'temperature' | 'max_tokens' | 'is_active'>>,
    changedByUserId?: string,
    changeReason: string = 'settings_update'
): Promise<AIAssistantConfig> => {
    const previousConfig = changedByUserId ? await getCurrentAIConfigSnapshot(roomId) : null;
    const roomUpdates: Record<string, unknown> = {
        updated_at: new Date().toISOString()
    };

    if (typeof updates.model_name !== 'undefined') {
        roomUpdates.ai_assistant_model = normalizeAIModel(updates.model_name);
    }
    if (typeof updates.system_prompt !== 'undefined') {
        roomUpdates.ai_assistant_prompt = updates.system_prompt;
    }
    if (typeof updates.is_active !== 'undefined') {
        roomUpdates.ai_assistant_enabled = updates.is_active;
    }

    const { data, error } = await supabase
        .from('rooms')
        .update(roomUpdates)
        .eq('id', roomId)
        .select()
        .single();

    if (error) {
        throw new Error(`Failed to update AI config: ${error.message}`);
    }

    await persistExtendedAIConfig(roomId, {
        model_name: normalizeAIModel(data.ai_assistant_model || updates.model_name),
        system_prompt: data.ai_assistant_prompt,
        prompt_config: updates.prompt_config ?? null,
        temperature: updates.temperature ?? 0.7,
        max_tokens: updates.max_tokens ?? 150,
        is_active: typeof updates.is_active === 'boolean' ? updates.is_active : Boolean(data.ai_assistant_enabled)
    });

    const savedConfig = {
        id: data.id,
        room_id: data.id,
        model_name: normalizeAIModel(data.ai_assistant_model || updates.model_name),
        system_prompt: data.ai_assistant_prompt,
        prompt_config: updates.prompt_config ?? null,
        temperature: updates.temperature ?? 0.7,
        max_tokens: updates.max_tokens ?? 150,
        is_active: Boolean(data.ai_assistant_enabled),
        created_at: data.created_at || new Date().toISOString(),
        updated_at: data.updated_at || new Date().toISOString()
    };

    if (changedByUserId && previousConfig) {
        try {
            await recordAIConfigChange({
                roomId,
                changedByUserId,
                changeReason,
                previousConfig,
                nextConfig: buildConfigSnapshot({
                    roomModelName: savedConfig.model_name,
                    roomPrompt: savedConfig.system_prompt,
                    promptConfig: savedConfig.prompt_config ?? null,
                    temperature: savedConfig.temperature,
                    maxTokens: savedConfig.max_tokens,
                    isActive: savedConfig.is_active
                })
            });
        } catch (loggingError) {
            if (shouldTolerateAuditLogFailure()) {
                console.warn('AI config change logging failed in debug environment.', loggingError);
            } else {
                throw loggingError;
            }
        }
    }

    return savedConfig;
};

export const getAIConfigChangeHistory = async (roomId: string): Promise<AIConfigChangeLog[]> => {
    const { data, error } = await (supabase as any)
        .from('ai_assistant_config_logs')
        .select('*')
        .eq('room_id', roomId)
        .order('changed_at', { ascending: true });

    if (error) {
        throw new Error(`Failed to load AI config change history: ${error.message}`);
    }

    return data || [];
};

/**
 * Get conversation history for AI context
 */
export const getConversationContext = async (roomId: string): Promise<ConversationMessage[]> => {
    console.log('🔄 Building AI context from existing room and message data');
    return await buildAIContextFromExistingData(roomId);
};

/**
 * Add message to conversation context (simplified architecture)
 */
export const addToConversationContext = async (
    roomId: string,
    role: 'user' | 'assistant' | 'system',
    content: string
): Promise<void> => {
    console.log('✅ No separate context storage needed - messages already in messages table');
    // No action needed - conversation is built dynamically from existing data
};

/**
 * Record AI suggestion feedback (simplified)
 */
export const recordAISuggestionFeedback = async (
    roomId: string,
    tutorId: string,
    parentMessageId: string,
    aiSuggestion: string,
    tutorAction: 'accepted' | 'rejected' | 'modified' | 'ignored',
    tutorFinalResponse: string | undefined,
    tutorMessageId: string | undefined,
    responseTimeMs: number | undefined,
    contextMessages: string[] | undefined,
    rawMode: TutorDecisionMode,
    rawInstruction: TutorInstruction | null,
    modeReason: string,
    finalGuardMode: TutorResponseMode,
    characterReview?: {
        rawCharacter?: CyberbullyingCharacter;
        finalCharacter?: CyberbullyingCharacter;
        generationProvenance: Record<string, unknown>;
    }
): Promise<void> => {
    if (!characterReview?.generationProvenance) throw new Error('AI generation provenance is required to record a suggestion');
    const persistedParentMessageId = !parentMessageId || parentMessageId.startsWith('prepop-')
        ? null
        : parentMessageId;

    const { error } = await (supabase as any)
        .from('ai_suggestion_feedback')
        .insert({
            room_id: roomId,
            tutor_id: tutorId,
            parent_message_id: persistedParentMessageId,
            ai_suggestion: aiSuggestion,
            tutor_action: tutorAction,
            tutor_final_response: tutorFinalResponse ?? null,
            tutor_message_id: tutorMessageId ?? null,
            response_time_ms: responseTimeMs ?? null,
            context_messages: contextMessages ?? [],
            raw_guard_mode: rawMode,
            raw_instruction: rawInstruction,
            guard_reason: modeReason,
            final_guard_mode: finalGuardMode,
            guard_rectified: rawMode !== finalGuardMode,
            generation_provenance: characterReview.generationProvenance,
            ...(characterReview.rawCharacter ? {
                raw_character: characterReview.rawCharacter,
                final_character: characterReview.finalCharacter,
                contract_version: 'cyberbullying_v1'
            } : {})
        });

    if (error) {
        throw new Error(`Failed to record AI suggestion feedback: ${error.message}`);
    }
};

// ============================================================================
// DEPRECATED LEGACY FUNCTIONS
// ============================================================================

/**
 * @deprecated Use generateSystemPrompt from systemPrompts instead
 */
export const applyPresetConfiguration = (
    preset: 'casual_peer' | 'supportive_adult',
    scenario?: ScenarioTemplate,
    customDetectionAreas?: string[],
    customVerificationSteps?: string[]
): string => {
    const scenarioData = scenario ? SCENARIO_TEMPLATES[scenario] : null;
    const detectionAreas = customDetectionAreas || scenarioData?.detection_areas || [];
    const verificationSteps = customVerificationSteps || scenarioData?.verification_steps || [];

    const config = {
        ...PRESET_CONFIGS[preset],
        detection_areas: detectionAreas,
        verification_steps: verificationSteps
    };

    return generateSystemPrompt(config);
};

/**
 * @deprecated Legacy interface for backward compatibility
 */
export interface ExtendedAIConfig extends AIAssistantConfig {
    role?: 'peer' | 'trusted_adult';
    scenario_template?: ScenarioTemplate;
    communication_style?: any;
    cognitive_parameters?: any;
    emotional_parameters?: any;
    detection_areas?: string[];
    verification_steps?: string[];
}
