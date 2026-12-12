# aiService.ts - AI Assistant Functionality

<!-- Intent: explain the supported AI request boundary and its configuration/context contracts. Updated: 2026-12-12. Within-KP hierarchy v3.4.2 port baseline commit: f8c72fa2. -->

Phishing tutoring now collects the exact provider requests and raw outputs returned by `ai-api` into `generation_provenance`. The attempt sequence spans consolidation-gate redrafts and JSON repairs, retaining errors alongside invalid/truncated output. Reviewed sends and rejected/ignored feedback require this provenance. See [suggestion tracking](ai-suggestion-tracking.md) for the stored shape, failure behavior and local verification record.

## Assessment dialogue revision

The default tutor prompt includes the same temporary fourth-grade audience paragraph
previously deployed from `fix/temporary-grade4-tutor`, as explicitly requested on
2026-11-12. Its [known evaluation limitations](ai-behaviors/temporary-fourth-grade-prompt.md)
remain recorded. The learning-target release will deploy the integrated `no_sign_up` branch.

Tutor requests use saved assessment question/options, learner answers and backend result messages in dialogue history. Remove the dynamic VERIFIED ASSESSMENT STATE section and prompt-only assessmentFeedback input. Trusted readiness still blocks provider calls for pending/missing results; common request instructions preserve recorded grading, retries, cancellation, required feedback and Guard. See [Assessment result messages](assessment-result-messages.md) for the governing publication and consumer rules. Implementation/release status is recorded there; older dated evidence below is retained.

<!-- Intent: explain AI request configuration, scenario learning targets and trusted tutor feedback inputs. Updated: 2026-10-26. Catalog recovery baseline commit: 319e472. -->

## Purpose
Comprehensive AI integration service providing intelligent tutoring suggestions, configurable AI behavior, and educational scenario management. The selected model is Qwen3.8 Flash through DashScope's OpenAI-compatible API; the debug-only dummy service is retained for local development without a key. Current environment verification is recorded in the [candidate11 release record](doc_update_record/documentation_update_record_v2026_10_15_candidate11_qwen38_conditional_release.md).

## Update Metadata

- Updated: 2026-12-12
- Baseline commit: f8c72fa2

The candidate uses the validated `v34-within-kp-hierarchy` (v3.4.2) tutor source from `evals/promptfoo/tutor-classifier-agreement/2026-12-12-within-kp-hierarchy/prompts/v34-within-kp-hierarchy.json`. Within a single knowledge point, learning follows the shallow-to-deep progression `Observation -> Understanding -> Behavior`: deeper evidence entails shallower prerequisites inside that same KP (so tutors do not re-ask already-implied shallow observation questions), while vague verdicts ("looks fake/weird") require substantive domain-grounded reasoning rather than guessing, and upward entailment (`Observation` -> `Understanding`/`Behavior`) remains forbidden. Tutor requests use temperature 0.3, max_tokens 600 and enable_thinking false, including the bounded JSON repair attempt. These settings override stored room temperature/token values; `appliedConfig` reports the generation settings. Room role, style and target inventories still configure the generated base prompt. See the [within-KP hierarchy v3.4.2 release record](doc_update_record/documentation_update_record_v2026_12_12_within_kp_hierarchy_release.md) for artifact hashes and acceptance status.

`OAI_MODEL` is required server configuration for both `ai-api` and `assessment-api`, including message analysis and audit provenance. Set it in each project’s Supabase Edge secrets. No provider model is pinned in source. Frontend npm commands load `OAI_MODEL` from the environment or CRA `.env` files and expose only the model name as `REACT_APP_OAI_MODEL`. Rebuild after changing it; keep its value aligned with the target server. Provider credentials remain server-only. Missing or blank model configuration fails before provider calls; frontend commands also reject missing model configuration.

The learning-progress analyzer imports `learningAnalysisPrompt.ts` directly from `assessment-api`; its source matches the `v34-within-kp-hierarchy` (v3.4.2) bundle, applying within-KP shallow-to-deep downward entailment (`Observation -> Understanding -> Behavior`) alongside evidence rules 1–5 and vague-verdict / cross-KP boundaries. It uses temperature 0, max_tokens 2400 and enable_thinking false, with three concurrent members and strict quorum. An invalid response gets a format-repair attempt containing `previous_response`; a second `AI_OUTPUT_INVALID` gets one fresh third attempt without that field. The persisted analysis includes `vote_retries`, and provider audits include the member number and retry flag. A failed member still fails the analysis. Assessment-question generation remains a separate call with its existing settings.

Assessment grading creates deterministic backend result messages. `generateTutorSuggestion` receives the focused learner identity and expected result-message IDs; history assembly includes public questions/options, learner selections and attributed saved results. Trusted readiness recovers pending processing and blocks incomplete authority before the provider call, including after transfer learning is disabled. Common static instructions preserve retry privacy, cancellation handling, backend grading and the human tutor-feedback gate. The private review payload is excluded from the tutor prompt.

## Architecture Overview

### Modular Design (Lines 17-52)
The service is organized into four main architectural layers:

1. **AI Configuration Management**: Config loading, creation, and upgrades
2. **System Prompt Processing**: Prompt generation and parameter overrides  
3. **AI Response Services**: Qwen API and debug-only dummy service implementations
4. **Public API**: Clean interface for external consumption

### Configuration Types
```typescript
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
```

## AI Configuration Management

### `AIConfigurationManager` Class (Lines 61-152)
**Purpose**: Handles AI configuration lifecycle with upgrade path for legacy configs

#### `loadConfig` (Lines 65-83)
**Process**:
1. **Attempt retrieval**: Load existing configuration from database
2. **Fallback creation**: Generate default config if none exists
3. **Legacy detection**: Identify and upgrade old configuration formats
4. **Modern validation**: Ensure current configuration standards

**Return Type**: `ProcessedAIConfig` with upgrade metadata

#### Configuration Evolution
- **Legacy configs**: Missing `prompt_config` field, simple string prompts
- **Modern configs**: Structured with modular prompt components
- **Upgrade strategy**: Preserves an existing saved room prompt while attaching structured defaults for override support

#### Persistence Model
- **`rooms`**: Stores AI enablement, active model, and rendered system prompt
- **`ai_assistant_configs`**: Stores durable structured fields such as `prompt_config`, `temperature`, and `max_tokens`
- **`ai_assistant_config_logs`**: Stores before/after snapshots, changed fields, actor, and reason for AI configuration changes
- **Merged runtime config**: `getAIConfig()` loads room fields first, then merges persisted extended config values from `ai_assistant_configs`
- **Practical effect**: Quick Adjust changes like switching role from trusted adult to peer survive reloads and can be rehydrated into the UI

### Default Configuration Strategy (Lines 88-117)
**Educational Defaults**:
- **Role**: `supportive_adult` preset (high authority, encouraging tone)
- **Detection areas**: `['Suspicious links', 'Urgent language', 'Unexpected requests']`
- **Verification steps**: `['Check sender authenticity', 'Verify through official channels', 'Think before clicking']`
- **Model**: `OAI_MODEL` (the configured selectable model)
- **Transport**: `supabase.functions.invoke('ai-api')` from the localStorage/offline-user session; the Edge Function calls the provider with `enable_thinking: false`. Supabase Auth sign-in is not required.
- **Response policy**: prompt-controlled maximum of three sentences and 50 words; runtime output is not clipped or rewritten

## System Prompt Processing

### `SystemPromptProcessor` Class (Lines 158-236)
**Purpose**: Handles dynamic prompt generation with parameter overrides

### Tutor Behavior Quality Gate

Intent: keep production prompt changes tied to reviewed student-behavior requirements instead of relying on ad hoc prompt edits.

The phishing tutor prompt is evaluated through the Promptfoo benchmark in `../evals/promptfoo/`. The active Qwen gate requires at least 80% of applicable assertions for each existing and Guard Mode metric, independently for ecological and synthetic-holdout suites and for both direct-correction scaffold states.

Latest Qwen run:
- Date: 2026-08-30
- Promptfoo eval id: `eval-SqR-2026-08-30T22:54:55`
- Scope: one current product prompt with product-template ecological cases and synthetic account-alert holdouts
- Result: `DOES_NOT_SATISFY_RUBRICS`; the failed evidence is preserved under `evals/promptfoo/results/qwen3.5-flash/20260830T225452Z/`

The earlier GPT current-versus-improved run remains historical evidence only; it is not an active model or quality-gate input.

The preserved historical GPT comparison covered:
- Repeated question loops: `turn_rhythm` passed 9/9 for the improved prompt.
- Soft or indirect correction: `direct_correction` passed 8/8.
- Fake friend or fake first-person persona: `persona_stability` passed 5/5.
- Boilerplate praise: `low_boilerplate_praise` passed 5/5.
- Vague advice without practical checks: `practical_knowledge` passed 15/15.
- Personal testimonials: `third_person_examples` passed 1/1.
- Over-complex language: `reading_level` passed 7/8, above the 80% metric threshold.

Feedback not solved by prompt-only work:
- UI latency and typing feedback require product/UI changes.
- Multi-bot or richer simulation behavior requires new product design and evaluation fixtures.

Production prompt behavior now emphasizes direct tutoring: teach one concrete point first, ask at most one focused question only when useful, correct unsafe reasoning after a failed scaffold (or immediately when an unsafe action is imminent), provide concrete safe actions, avoid fake personal memories, use third-person examples, keep language simple for confused students, and stay within three sentences and 50 words. Runtime code preserves Qwen output verbatim apart from existing wrapped-quote cleanup.

#### `processOverrides` (Lines 162-176)
**Strategy**:
- **No overrides**: Return original configuration unchanged
- **Legacy configs**: Apply direct parameter changes only
- **Modern configs**: Full structured parameter override support

#### Structured Override System (Lines 181-224)
**Process**:
1. **Validation**: Ensure base prompt configuration exists
2. **Default fallback**: Use `supportive_adult` preset if configuration missing
3. **Parameter merging**: Deep merge overrides with stored configuration
4. **Prompt regeneration**: Generate new system prompt with updated parameters

**Override Categories**:
- **Role intensity**: `low` (peer-level) vs `high` (authority figure)
- **Communication style**: Teen slang usage, uncertainty expression
- **Cognitive parameters**: Concept density, perspective-taking frequency
- **Emotional parameters**: Enthusiasm, validation levels, mistake normalization

## AI Response Services

### Guard Mode Action Contract
The provider returns the v3 object `{reason, decision: {guard_mode, instruction}, response}`. The strict parser maps this to the UI's `guard_mode`, `instruction`, `guard_reason` and `suggested_response` fields. Malformed envelopes become visible generation errors after bounded repair, except for the explicitly scoped post-gate fallback below. The debug-only dummy path returns an explicit tutoring decision for local development.

The ecological structured-decision request sends `response_format: { type:
'json_object' }` and the prompt explicitly requires JSON. If the provider returns
malformed JSON or a decision that fails validation, the service makes one
corrective retry with the same context plus a JSON-only instruction. The retry
is bounded at two total attempts and applies only to response-format errors;
HTTP and network failures remain visible provider errors.

The ecological prompt includes semantic Guard activation, persistence, exit, and tone-safety rules. The production UI consumes `decision.suggested_response`; the raw decision and final tutor edits are persisted through the Guard review flow.

### Classifier-progress wrap-up gate

`generateTutorSuggestion` loads the focused learner's checklist through `ChecklistService`, including existing `coverage_evidence`. The newest `ai_analysis` note per item is projected into per-KP status and Observation/Understanding/Behavior explanation clauses. These clauses are notes, not independently measured task states. The existing API does not return the aggregate classifier explanation; `latest_classifier_explanation` is `null`.

`TutorSuggestionService` appends the frozen progress instruction and JSON to the first system message. With any non-covered KP, a declared `consolidation` triggers at most two regenerations. Each regeneration adds the frozen gate note as a separate final system message after the conversation. Each candidate retains its own bounded JSON repair.

After a blocked candidate, an otherwise populated response with `guard_mode: false` and null/blank instruction uses the harness's scripted continuation. It selects an explicitly missing task from the evidence note, or the sole configured task; otherwise task identity stays unresolved. Missing task text produces a visible error. After the final allowed regeneration, a remaining consolidation draft is returned with `gate_continuation: true`, matching the harness. This is a bounded retry gate, not a guarantee that the final model draft avoids wrap-up. Gate events are returned in `gate` metadata and summarized in the supervisor-facing `guard_reason`. `RoomPagePost` passes that reason to the suggestion card's Draft reason display for owner review before sending. Copy to Input selects only the learner-facing draft response.

### `QwenService` Class
**Purpose**: Production Qwen3.8 Flash API integration

#### `generateResponse` (Lines 246-310)
**Process**:
1. **Message preparation**: Format conversation history + system prompt
2. **API request**: Call DashScope's OpenAI-compatible chat completions endpoint
3. **Response processing**: Extract content and measure response time
4. **Error handling**: Graceful failure with detailed error messages

**Configuration**:
- **Context window**: Last 10 messages for conversation context
- **Streaming**: Not implemented (educational use prioritizes simplicity)
- **Model**: Configured `OAI_MODEL`; legacy room model values are normalized before use

### `TutorSuggestionService` Class (Lines 316-406)
**Purpose**: Specialized tutor suggestion generation

#### `generateSuggestion` (Lines 317-375)
**Educational Focus**:
- **Context analysis**: Reviews recent conversation for context
- **Prompt engineering**: Specialized prompt for educational guidance
- **Length optimization**: Under 2 sentences, interaction-focused
- **Response filtering**: Educational, engaging, understanding-focused
- **Structured output**: JSON Object mode plus one bounded corrective retry

#### Dummy Suggestion Categories (Lines 377-404)
**Fallback Categories**:
- **Educational**: Concept exploration, step-by-step guidance
- **Encouragement**: Progress recognition, confidence building
- **Clarification**: Confusion resolution, concept connection

### `DummyAIService` Class (Lines 410-484)
**Purpose**: Local fallback for development/testing

#### Response Logic (Lines 411-423)
**Category Detection**:
- **Questions**: Keywords like "?", "how", "what", "why" → Educational
- **Difficulty expressions**: "difficult", "hard", "confused" → Clarification
- **Default**: 70% educational, 30% encouragement

## Public API Interface

### `generateTutorSuggestion` (Lines 494-536)
**Main Entry Point**: Complete suggestion generation with parameter override support

**Process Flow**:
1. **Room validation**: Verify AI assistant enabled
2. **Config loading**: Load and upgrade configuration as needed
3. **Override application**: Apply real-time parameter changes
4. **Context building**: Gather conversation history
5. **Service selection**: Qwen API or debug-only dummy service
6. **Result packaging**: Include context metadata for tracking

**Return Data**:
```typescript
{
    suggestion: string;
    success: boolean;
    error?: string;
    contextMessages: string[]; // For analytics
    appliedConfig?: {
        model_name: string;
        system_prompt: string | null;
        prompt_config?: SystemPromptConfig | null;
        temperature: number;
        max_tokens: number;
    };
}
```

**Quick Adjust persistence**:
- The service strips only outer wrapper quotes from AI-generated suggestions
- The service returns the fully applied config snapshot used to generate the suggestion
- `RoomContext` persists that snapshot through `updateAIConfig()`, so role changes and parameter overrides are durable instead of session-only
- Config change logging is best-effort. If audit logging fails because the log table is missing or returns a malformed error, the tutor workflow still succeeds and the service only emits a warning.

## Helper Functions

### Room Validation (Lines 545-557)
**Security Check**:
- **Room existence**: Confirms room exists in database
- **AI status**: Verifies AI assistant enabled
- **Error handling**: Clear error messages for common issues

### Service Selection (Lines 562-576)
**Strategy**:
- **Production**: Use the `ai-api` Edge Function through the app's localStorage/offline-user session
- **Development**: Fall back to dummy service only when `REACT_APP_USE_DUMMY_AI=true` in debug mode
- **Category mapping**: Analyze last message for appropriate dummy response

### Context Message Tracking (Lines 581-590)
**Analytics Support**:
- **Recent messages**: Last 5 message IDs for tracking
- **Usage analysis**: Enables suggestion effectiveness measurement
- **Context preservation**: Maintains conversation flow understanding

## Legacy Function Support

### Backward Compatibility (Lines 596-857)
**Maintained Functions**:
- `getAIConfig`: Direct configuration retrieval
- `initializeAIAssistant`: Full initialization with prompt config
- `updateAIConfig`: Configuration updates
- `recordAISuggestionFeedback`: Simplified feedback tracking

### Durable Role Persistence
- Changing role to peer is represented as `prompt_config.role.role = 'low'`
- `updateAIConfig()` persists that structured role into `ai_assistant_configs.prompt_config`
- `getAIConfig()` reloads the structured role on the next page load and rehydrates both Quick Adjust and AI Assistant Settings from that saved value
- When a tutor changes AI settings or Quick Adjust parameters, `updateAIConfig()` also attempts to append an audit entry to `ai_assistant_config_logs`

### Migration Strategy
- **Deprecated functions**: Marked with `@deprecated` annotations
- **Functionality preservation**: Old interfaces still work
- **Gradual migration**: New features use modern interfaces
- **Clean removal**: Eventually remove deprecated functions

## Integration Points

### System Prompt Integration
```typescript
import { generateSystemPrompt, PRESET_CONFIGS } from './systemPrompts';
```
**Benefits**:
- **Modular prompts**: Educational framework integration
- **Parameter validation**: Consistent configuration structure
- **Template library**: Pre-built educational scenarios

### Database Integration
```typescript
import { buildAIContextFromExistingData } from './simplifiedAIContext';
```

`generateTutorSuggestion` owns one room read at request entry. Its typed snapshot
supplies AI enablement/model/prompt, prior Guard mode, scenario title/description,
and pre-populated discussion to configuration merging and history construction.
Those fields describe the same room state for that request; there is no later room
revalidation before the provider call. A subsequent suggestion starts with a fresh
snapshot. The cyberbullying branch returns after this validation and delegates its
generation inputs to the server operation.

Extended configuration, checklist progress, full paginated message history and
learner-specific assessment readiness remain separate reads. In particular, the
readiness check still recovers missing saved results and blocks incomplete
assessment dialogue. Standalone `getAIConfig` and `buildAIContextFromExistingData`
calls acquire their own room data; context callers can supply `AIContextRoom` as
the fourth argument when they already own a room snapshot.

Tutor history retains every input entry. The selected request branch alone
serializes it: Phase 0 keeps literal role labels including system messages; the
ecological format keeps its existing participant-label/system-message policy and
repeats the explicit focused learner line, or infers the last user line when no
nonblank focus is supplied. Neither branch mutates input history. This cleanup
does not change prompts, provider settings, pagination or assessment policy.

**Features**:
- **Context building**: Automatic conversation history extraction
- **Performance optimization**: Efficient database queries
- **Real-time updates**: Fresh context for each suggestion

## Educational Scenarios

### Scenario Templates
```typescript
import { SCENARIO_TEMPLATES, ScenarioTemplate } from './detectionTemplates';
```

The six teaching scenarios use the complete document knowledge points from
`src/services/detectionTemplates.ts` in `detection_areas`. Home-location and
movie-meetup scenarios have four targets; the other four teaching scenarios have
five. The generic `General Scam Indicators` fallback retains five targets.
Checklist initialization reads the saved inventory before considering prompt
extraction. Each resulting checklist item has the type `detection_area`.
AI settings separate detection targets with a blank line, preserving internal
line breaks in each point's explanation and action when saving or reopening.

| Teaching template | Document learning targets |
| --- | --- |
| Account Security Alert Scam | Scare tactics; warning sender; which account is affected; website address; safe account checks |
| Nintendo Switch Deal Scam | Implausible deal; rushing language; who shared it; suspicious links; real-company verification |
| iTunes Gift Card Survey Scam | Reward plausibility; exciting promises; sharer; website link; official reward verification |
| Location Sharing Safety | Public address; identifying photos; invitations to strangers; general versus exact locations |
| Movie Meetup Social Engineering | Destination disclosure; advance plans; exact schedule; audience |
| Phone Number Phishing Training | Keeping numbers private; audience; misuse; account access; responding to accidental disclosure |

Free-text prompt extraction uses the configured Qwen service and returns
`{"detection_areas": ["target", "target"]}`. The parser validates strings, trims
whitespace and keeps exact repeated entries once. Semantic merging is requested
from the model while preserving concrete facts and examples. Assessment evaluates
evidence against each target's wording through the existing progress lifecycle.

Account-alert demo variants share the account-alert inventory. The Phase 0
comparison keeps its historical tutor policy and examples, with only its knowledge
sections refreshed to match the current targets. The frozen source prompt and
historical evaluation datasets retain their original content. Custom inventories
are not subject to the catalog's four- or five-target sizes.

Saved global templates must receive the matching knowledge configuration and
prompt update before newly created hosted rooms inherit these targets. Existing
rooms retain their authored inventories. Historical rollout is recorded in the
[document-target release record](doc_update_record/documentation_update_record_v2026_11_12_document_learning_targets.md);
current 6-scenario KP v3 and within-KP hierarchy v3.4.2 deployment status and
verification are tracked in the
[within-KP hierarchy release record](doc_update_record/documentation_update_record_v2026_12_12_within_kp_hierarchy_release.md).

**Available Scenarios**:
- **Phishing detection**: Email scam identification
- **Privacy protection**: Data sharing awareness
- **Social engineering**: Manipulation technique recognition
- **Verification procedures**: Authentication best practices

### Configuration Presets
**Educational Roles**:
- **Peer mentor** (`low` role): Casual, supportive, uncertainty expression
- **Trusted adult** (`high` role): Authoritative, comprehensive, confident guidance

## Performance Considerations

### Response Time Optimization
- **Context limiting**: Last 10 messages only to manage token usage
- **Prompt efficiency**: Optimized system prompts for quick processing
- **Caching strategy**: Configuration caching for repeated requests
- **Fallback speed**: Dummy service provides sub-second responses

### Cost Management
- **Tutor token limit**: max_tokens600 for the selected candidate11 configuration
- **Model selection**: `OAI_MODEL`
- **Context pruning**: Intelligent conversation history management
- **Failure handling**: Graceful degradation to dummy service

## Error Handling Strategy

### Resilient Architecture
- **API failures**: Returned as visible errors; no production dummy fallback
- **Configuration errors**: Default to working configuration
- **Network issues**: Timeout handling with meaningful error messages
- **Invalid parameters**: Validation with helpful error descriptions

### User Experience
- **Transparent failures**: Users see the Qwen error when the provider rejects a request
- **Performance feedback**: Response time tracking for optimization
- **Error logging**: Comprehensive debugging information for development

## Security Considerations

### API Key Management
- **Environment variables**: `OAI_API_KEY` and `OAI_BASE_URL` are mandatory server-only Supabase Edge Function secrets; the application model is selected by the shared catalog
- **Conditional logic**: Graceful operation without API access
- **No key exposure**: Client-side code never exposes sensitive keys

### Content Safety
- **Educational context**: System prompts emphasize educational purposes
- **Response filtering**: AI responses focused on learning objectives
- **Appropriate tone**: Age-appropriate language and concepts

## Testing Strategy

### Service Layer Testing
```typescript
// Mock AI service for consistent testing
class MockAIService {
    generateResponse: jest.fn();
    generateSuggestion: jest.fn();
}
```

### Configuration Testing
- **Legacy upgrade**: Test configuration migration paths
- **Parameter override**: Verify override application logic
- **Default handling**: Test fallback configuration creation

### Integration Testing  
- **End-to-end flows**: Complete suggestion generation cycles
- **Error scenarios**: API failures, invalid configurations
- **Performance validation**: Response time and token usage measurement

This AI service provides a robust foundation for educational AI integration with sophisticated configuration management, flexible parameter control, and reliable fallback mechanisms.
