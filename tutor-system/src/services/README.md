# Service configuration

<!-- Intent: locate maintained scenario targets, AI configuration and their verification. Updated: 2026-12-07. Baseline commit: 968331f; structured-field release commit is recorded in the linked delivery record. -->

The supported tutor/context path is `aiService.ts` → `simplifiedAIContext.ts`,
with transport through the `ai-api` Edge Function. The application is private;
its internal source modules are not a published package API. Retired alternatives
are preserved as source references outside `src` in
[`reference/legacy-ai`](../../reference/legacy-ai/README.md), with their consumer
inventory and historical hashes. Existing evaluation run snapshots stay frozen.

Room components use `useChecklist` directly and retain the live
`RoomFeaturesService.checklist` facade. Components and hooks own their subscriptions
and cleanup; the service facade does not expose lifecycle or health checks.

`detectionTemplates.ts` defines structured learning points from
`General Learning Goals.docx`, with its source hash, for the six teaching
scenarios: four points each for home-location
and movie-meetup rooms, five for the others. The generic `General Scam Indicators`
fallback retains its five historical texts; new sessions require the tutor to supply
explicit recognition and behavior fields. Cyberbullying uses the document's five shared
points in document order, with versioned persisted inventories.
`demoRoomTemplates.ts` packages teaching and demo rooms; `checklistGenerationContext.ts`
reads saved inventories; `llmExtractionService.ts` extracts structured `knowledge_points`.
Each point has a title, stable key, and fields containing observation (or
understanding) plus behavior. Structured objects remain authoritative through
settings, local drafts and learner initialization; rendered text is a display
projection. Only explicitly labelled older configuration is parsed at ingestion.
Unlabelled historical learner targets and their results remain unchanged.

`learningFieldCoverage.ts` validates field definitions and evidence. Covered requires
demonstrated learner evidence for every field. The checklist displays each field's
proof and disables Covered/Good while evidence is incomplete; authoritative
enforcement belongs to the assessment API and database. See the
[structured coverage delivery record](../../docs/doc_update_record/documentation_update_record_v2026_12_07_structured_knowledge_coverage.md).

See [AI service configuration](../../docs/aiService.md#scenario-templates) for the
target contract and [release evidence](../../docs/doc_update_record/documentation_update_record_v2026_11_12_document_learning_targets.md)
for verification and deployment status.

`prompts/activeTutorAgentPrompt.ts` supplies full candidate11 with the user-selected
[temporary fourth-grade audience instruction](../../docs/ai-behaviors/temporary-fourth-grade-prompt.md). Tutor requests use
temperature0.3, max_tokens600 and thinking disabled. `aiModels.ts` declares
Qwen3.8 Flash for React and ai-api; assessment-api retains Qwen3.5. See the
[candidate11 release record](../../docs/doc_update_record/documentation_update_record_v2026_10_15_candidate11_qwen38_conditional_release.md)
for evaluation limitations and staging/production verification status.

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
