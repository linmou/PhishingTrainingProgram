# Service configuration

<!-- Intent: locate maintained scenario targets, AI configuration and their verification. Updated: 2026-12-12. Baseline commit: f8c72fa2. -->

The supported tutor/context path is `aiService.ts` → `simplifiedAIContext.ts`,
with transport through the `ai-api` Edge Function. The application is private;
its internal source modules are not a published package API. Retired alternatives
are preserved as source references outside `src` in
[`reference/legacy-ai`](../../reference/legacy-ai/README.md), with their consumer
inventory and historical hashes. Existing evaluation run snapshots stay frozen.

Room components use `useChecklist` directly and retain the live
`RoomFeaturesService.checklist` facade. Components and hooks own their subscriptions
and cleanup; the service facade does not expose lifecycle or health checks.

`detectionTemplates.ts` defines the six teaching scenarios on the KP v3
(`kp-v3-2026-12-10`) inventory, with cleaned task sets (at most 10 tasks per
scenario, including 8 tasks for `Account Security Alert` and 9 tasks for
`Nintendo Switch Deal ($19.99)`): four points each for home-location
and movie-meetup rooms, five for the others. The generic `General Scam Indicators`
fallback retains its five points. Cyberbullying uses the document's five shared
points in document order, with versioned persisted inventories.
`demoRoomTemplates.ts` packages teaching and demo rooms; `checklistGenerationContext.ts`
reads saved inventories; `llmExtractionService.ts` extracts the same single-list contract.

See [AI service configuration](../../docs/aiService.md) for the
target/prompt contract and [release evidence](../../docs/doc_update_record/documentation_update_record_v2026_12_12_within_kp_hierarchy_release.md)
for verification and deployment status.

`prompts/activeTutorAgentPrompt.ts` and `learningAnalysisPrompt.ts` supply the
validated `v34-within-kp-hierarchy` (v3.4.2) tutor and classifier prompts
(within-KP shallow-to-deep entailment `Observation -> Understanding -> Behavior`
and vague-verdict probing), preserving the user-selected
[temporary fourth-grade audience instruction](../../docs/ai-behaviors/temporary-fourth-grade-prompt.md). Tutor requests use
temperature 0.3, max_tokens 600 and thinking disabled; classifier analysis uses
temperature 0, max_tokens 2400, thinking disabled, and 3-member strict quorum.
`OAI_MODEL` is required server configuration in Edge secrets. See the
[within-KP hierarchy v3.4.2 release record](../../docs/doc_update_record/documentation_update_record_v2026_12_12_within_kp_hierarchy_release.md)
for evaluation results and staging/production verification status.

`ecologicalTutorCall.ts` appends `NOTICE_THEN_ACTION_POLICY` after the assessment
policy in ordinary phishing/privacy tutor requests. It is the exact
[notice-then-action diagnostic candidate](../../../evals/promptfoo/scaffolding-diagnostics/2026-11-13-notice-then-act/candidate.txt),
including its prerequisite-teaching, correction and immediate-protection exceptions.
The original target labels and complete target text remain in the room prompt.
The user requested adopting this instruction after the diagnostic; broader tutor
regression evaluation is separate and the diagnostic does not establish reliable
behavior across templates. See the
[implementation and fixture audit](../../../evals/promptfoo/scaffolding-diagnostics/2026-11-13-notice-then-act/implementation.md).

`aiService.ts` dispatches from the stored practice type; Cyberbullying proposals
use the existing ai-api and tutor approval path. Shared Guard state uses a boolean.
See [Cyberbullying practise](../../docs/cyberbullying-practise.md) for the five
targets, role identities, progress analysis and operation boundaries.

`simplifiedAIContext.ts` reads the complete saved discussion and trusted assessment
results. It filters malformed or empty legacy template posts before their five-post
limit, retaining valid later entries. Jest covers the paginated history, assessment
readiness, and legacy post normalization at the Supabase boundary.
