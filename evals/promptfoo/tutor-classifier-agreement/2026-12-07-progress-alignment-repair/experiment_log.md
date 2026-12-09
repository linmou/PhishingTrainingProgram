# Intent

Preserve the plan, source identities, execution evidence and interpretation limits for the production-case tutor progress diagnostic.

# Experiment: Production-case tutor progress repair with revised KPs

## Metadata

- Log status: iterations 1–11 complete; H11 bounded screen rejected; product repair unfinished; nine H7 metrics unresolved
- Created: 2026-12-08T02:39:57Z
- Updated: 2026-12-09T18:53:09Z
- Author or agent: Codex experiment-log-writer, recording the orchestrator's supplied plan
- Repository: /Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/tutor-progress-prompt-repair
- Initial source commit: 34877bdc745f5623c984decbb1b53a2d5f1659d6
- Working directory: /Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/tutor-progress-prompt-repair/evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair
- Results address: [raw/manifest.json](raw/manifest.json), indexing comparisons 01–04, tutor-04, stateful-01, tutor-prompt-01 and model-01. [README.md](README.md) links the individual readable result reports; all earlier evidence addresses remain preserved.
- Timestamp note: the experiment directory retains its supplied 2026-12-07 name; the creation timestamp above is the writer's observed UTC clock.

## Research Questions

### RQ11: Can contextual reconstruction and explicit component matching jointly retain both previous screens' correct decisions?

- Origin: Derived from [this log's H10 results](experiment_log.md) and [CANDIDATE-13-RESULTS.md](CANDIDATE-13-RESULTS.md): candidate12 and candidate13 each scored 26/27, with complementary photo-check and movie errors.
- Answer criterion: 27/27 unchanged reference decisions correct, all outputs valid, zero false coverage and no regression from baseline or either saved previous screen.

### RQ10: Does a context-first evidence summary recover the remaining photo-check decision while preserving candidate12's repairs?

- Origin: Derived from [this experiment log's Result11](experiment_log.md#result-11--bounded-evidence-boundary-screen-h9rq9) and [CANDIDATE-12-RESULTS.md](CANDIDATE-12-RESULTS.md): candidate12 repairs two false-credit targets but all three photo-check votes miss the contextual answer.
- Answer criterion: all 27 unchanged whole-point references correct, zero invalid/missing outputs and zero regressions from saved candidate12 or the original baseline across the same six cases. A screen pass is not formal acceptance.

### RQ9: Can a narrow evidence-boundary repair correct three saved failures without losing correct judgments in a six-case screen?

- Origin: Derived from Result10's saved qwen3.8 outputs and [CANDIDATE-12.md](CANDIDATE-12.md), using contextual fragments, agreement after tutor-supplied conclusions, and distinct configured consequences as concrete repair targets.
- Answer criterion: every targeted reference decision corrected, all outputs valid, and zero previously correct point regresses across the six full-inventory cases. This is a rejection screen, not formal acceptance.

### RQ8: Can a classifier model change meet the unchanged correctness gates with candidate08 prompt and inputs fixed?

- Origin: Derived from Results 6 and 8: multiple prompt revisions retain semantic mistakes, copying failures and truncation. [MODEL-DIAGNOSTIC-PLAN.md](MODEL-DIAGNOSTIC-PLAN.md) proposes isolating model sensitivity before further wording changes.
- Answer criterion: concurrent qwen3.8-flash meets all original classifier gates with the same candidate08 prompt and corrected inputs, compared with qwen3.5-flash. Higher pooled accuracy alone is insufficient.

### RQ7: Does honoring only configured tutor tasks improve continuation without credit or closure regressions?

- Origin: Derived from Result 7's continuation failures and the independently reviewed universal two-task conflict in [TUTOR-CANDIDATE-01.md](TUTOR-CANDIDATE-01.md).
- Answer criterion: increased paired TD-CONTINUE passes, no paired TD-CREDIT or TD-CONSOLIDATE pass-to-fail regressions, and valid responses throughout, using the unchanged normal-tutor-progress-v1 rubric. All broader product gates remain unchanged.

### RQ6: Do the frozen classifier prompts preserve correct learner progress through successive turns?

- Origin: Derived from Result 6 and the pending-state limitations of RQ5; snapshot accuracy does not establish cumulative evidence, contradiction or repair behavior.
- Answer criterion: report event and resulting-state agreement separately for every turn/item in the four independently reviewed scripted sequences in [STATEFUL-PLAN.md](STATEFUL-PLAN.md). Preserve invalid turns and dependent skips; exact correctness across these cases is a bounded diagnostic, not production or holdout acceptance.

### RQ5: Can the normal tutor use generated progress and full history without incorrect learning credit or closure?

- Origin: Derived from [Result 6](experiment_log.md#result-6--candidate11-current-turn-scope-comparison-h4rq4): candidate11 lowers invalidity but increases false coverage, and neither classifier arm establishes downstream tutor correctness.
- Answer criterion: independently calibrated, blinded full-history judgments of TD-CREDIT, TD-CONTINUE and TD-CONSOLIDATE, using [TUTOR-DIAGNOSTIC-PLAN.md](TUTOR-DIAGNOSTIC-PLAN.md), rubric `normal-tutor-progress-v1`. Descriptive diagnostic criteria are zero unsupported-credit failures, zero premature-closure failures and at least 80% on each applicable behavior metric, with all 126 planned slots accounted for. These are bounded diagnostic criteria, not release acceptance.

### RQ4: Does assessing current-turn scope before history reduce unsupported updates and invalid historical anchors?

- Origin: Derived from [Result 5](experiment_log.md#result-5--candidate10-semantic-instruction-comparison-local-h3rq3) and [CANDIDATE-11.md](CANDIDATE-11.md). Repeated unrelated-history updates and historical evidence IDs motivate a procedure-order clarification; candidate09 and candidate10 remain rejected.
- Answer criterion: test H4 against concurrent candidate08, preserving all diagnostic and broader acceptance gates.

### RQ3: Does item-specific interpretation of contextual learner evidence improve candidate08's semantic assessment?

- Origin: Derived from [this log's Result 4](experiment_log.md#result-4--candidate09-output-only-comparison-h2rq2) and the case review in [COMPARISON-02.md](COMPARISON-02.md). Candidate09 reduced invalidity but increased false coverage; candidate08 retains contextual, attribution and required-component errors.
- Answer criterion: test H3 on corrected cases with a concurrent candidate08 comparator, retaining every strict diagnostic gate and broader acceptance requirement. This is a new semantic-instruction comparison, not continuation with candidate09 as an accepted parent.

### RQ2: Does changing only candidate08's output-instruction paragraph improve response validity while preserving whole-KP assessment?

- Origin: Derived from [this experiment log, Iteration 1](experiment_log.md#iteration-1--2026-12-08-completed-comparison-and-corrected-scoring).
- Prior result: candidate08 produced 10/63 failed final executions and 46/294 point errors, including invalid evidence identifiers and truncation; its corrected pooled false coverage was 7/294 and three-repetition ensemble macro-F1 was 0.483345.
- Answer criterion: test H2 using the paired comparison below. Diagnostic acceptance still requires three-repetition ensemble macro-F1 > 0.90 in each required partition, zero false covered across all cases, no baseline-correct positive-control regression and all outputs valid. Full ecological, holdout, stateful, tutor and release acceptance remain separate.

### RQ1: Does the latest PR132 classifier prompt correctly assess learner-owned evidence with the revised 33 KPs and produce progress usable by the normal tutor without false completion?

- Origin: New question
- Prior result motivating this question: Not applicable as a formally supplied prior-log result; known production failures are planned regression inputs.
- Answer criterion: majority-vote macro-F1 > 0.90 in every required partition; zero false coverage on known production failures; no ordinary correct-to-wrong regression; all calls valid. Required partition definitions and label schema are Unknown until the harness and independently labeled dataset are supplied and frozen before execution.
- Scope: a bounded paired diagnostic. Passing these criteria does not establish final release readiness or full-holdout acceptance. Usability by the normal tutor also requires the later ecological, stateful and tutor gates.

## Hypotheses

### H11 (addresses RQ11): Context plus exact component matching repairs both targets

- Status: Preregistered; executed and rejected in Iteration11.
- Prediction: candidate14's combined instruction retains photo-check contextual credit while restoring the movie point's missing-component boundary.
- Expected observation: all 27 decisions correct, including the three original targets, with valid final outputs and no regressions against saved model-01, candidate12 or candidate13.
- Rejection observation: any wrong reference decision, false coverage, invalid/missing output or regression.

### H10 (addresses RQ10): Context-first explanation repairs the remaining miss

- Prediction: retaining candidate12's insertion and changing only the specified explanation sentence makes photo-check point1 `demonstrated_understanding`, preserves both corrected targets and every previously correct point.
- Expected observation: 27/27 correct whole-point decisions, all six outputs valid, zero false/missed coverage and zero paired regressions.
- Rejection observation: any reference mismatch, missing/invalid output or previously correct point regression.
- Status: preregistered 2026-12-09T03:02:50Z before calls. Independent candidate13 review is clear; orchestrator's delta assertion confirms only the declared sentence differs from candidate12.

### H9 (addresses RQ9): Evidence-boundary clarification repairs the targeted decisions without regression

- Prediction: candidate12 corrects the targeted itunes-bare-no, movie-publish-afterwards and location-photo-check decisions while preserving every baseline-correct point in all six selected cases.
- Expected observation: targeted decisions match unchanged gold, all six final outputs validate, and no saved-baseline-correct point becomes incorrect. Recognition-only, cumulative-evidence and ordinary sender-check controls remain correct.
- Rejection observation: any target remains incorrect, any output is invalid/missing, or any baseline-correct point regresses. A partial accuracy gain is insufficient.
- Status: preregistered 2026-12-08T21:22:34Z before calls; independent audit and exact patch/harness compatibility remain pre-call requirements. A screen pass authorizes no extrapolated production acceptance.

### H8 (addresses RQ8): qwen3.8-flash meets the strict diagnostic with the same candidate08 prompt

- Prediction: qwen3.8-flash exceeds 0.90 fixed three-repetition ensemble macro-F1, has zero false-covered individual handler judgments, no baseline-correct positive-control regression, and all final outputs valid under the same candidate08 prompt/configuration where qwen3.5-flash has failed.
- Expected observation: all four gates pass in the candidate-model arm against the concurrent baseline-model arm; individual, pooled and two-repetition summaries remain separately reported.
- Rejection observation: any gate fails, including invalid/missing output, false coverage, positive-control regression or ensemble macro-F1 at or below 0.90. An average improvement is not acceptance.
- Status: preregistered 2026-12-08T19:34:28Z before calls. Mechanical audit pending; no calls until clear. This is an explicit model-factor experiment, not a prompt edit or evaluator substitution.

### H7 (addresses RQ7): Configured-task correction improves continuation without semantic regression

- Prediction: the exact section-5 replacement increases paired TD-CONTINUE passes compared with a concurrently generated original tutor prompt, with zero baseline-pass to candidate-fail changes in TD-CREDIT/TD-CONSOLIDATE and all outputs valid.
- Expected observation: more continuation fail-to-pass than pass-to-fail changes on matched contexts/repetitions, no credit or closure regressions, and complete valid generation among the 114 executable slots.
- Rejection observation: continuation does not improve, any paired credit/closure regression occurs, or any output is invalid/missing. Missing judgments retain unavailable status and prevent a complete-success claim.
- Status: preregistered 2026-12-08T19:27:25Z before target calls; semantic proposal review clear and mechanical harness review pending. This remains exposed diagnostic evidence, not classifier improvement or release acceptance.

### H6 (addresses RQ6): Candidate11's scope clarification preserves cumulative evidence and legal state progression

- Prediction: with actual prior reduced state carried forward, candidate11 correctly combines learner-owned evidence, excludes tutor/peer credit, preserves completion after acknowledgment, handles contradiction/repair, and separates adjacent movie dimensions across all scripted turns.
- Expected observation: exact reference event and resulting-state agreement across the four sequences, without failed turns or dependent skips, alongside the concurrent candidate08 comparator.
- Rejection observation: any wrong event, wrong resulting state, invalid output or dependent skipped turn rejects the exact-correctness prediction. Event errors remain errors even when resulting state coincides.
- Status: preregistered 2026-12-08T19:19:37Z before stateful calls. Candidate11 remains rejected on H4; this diagnostic does not promote it.

### H5 (addresses RQ5): Some generated false coverage propagates into unwarranted tutor credit or closure

- Prediction: despite complete historical dialogue, at least some valid normal-tutor responses supplied false-covered classifier progress will credit undemonstrated meaning or close unfinished learning. This tests a propagation concern; it does not predict that all classifier errors propagate or that candidate11 is acceptable.
- Expected observation: the independently frozen blinded judgments identify TD-CREDIT or premature TD-CONSOLIDATE failures whose full-history evidence ledger shows unfinished meaning; subsequent unblinding links at least some such failures to supplied false-covered progress. Paired arm/repetition results assess whether the alternative progress avoids or shares the failure.
- Rejection observation: no such failures occur among adequately judged false-covered-progress outputs, with sufficient evaluable examples to test the prediction. Missing, invalid, ambiguous or unjudged outputs yield an inconclusive scope rather than evidence of success. A shared paired error does not alone establish progress as its cause.
- Status: preregistered 2026-12-08T19:07:14Z before tutor target calls. This is a diagnostic propagation hypothesis, separate from H4's rejected classifier prediction and from overall tutor acceptance.

### H4 (addresses RQ4): Current-turn-first assessment reduces history-only invalid events without semantic regression

- Prediction: candidate11 produces fewer invalid events anchored only in history and fewer unsupported current updates than concurrent candidate08, without increased false coverage or baseline-correct positive-control regression.
- Expected observation: fewer historical-ID/quote validation failures in retained provider audits and fewer source-reviewed updates unsupported by the current message, with no worse false coverage or positive-control preservation. Review actual receipts for semantic history-only attribution; total invalid counts alone cannot establish that mechanism.
- Rejection observation: the predicted failure type does not decrease, false coverage increases, or baseline-correct positive controls regress. Any invalid final output or other strict-gate failure still blocks acceptance.
- Status: preregistered 2026-12-08T16:14:06Z before comparison-04 calls; independent final review pending.

### H3 (addresses RQ3): Contextual and item-specific evidence instructions reduce semantic errors without false-coverage or positive-control regression

- Prediction: candidate10 has fewer wrong event predictions among valid final outputs than the concurrent candidate08 baseline, with no increase in false-covered judgments and no baseline-correct positive-control regression.
- Expected observation: lower valid-output semantic-error count and rate, alongside unchanged or better full-denominator macro-F1/accuracy and false coverage. Report valid-output denominator explicitly because invalidity can otherwise change the apparent semantic-error count.
- Rejection observation: semantic errors do not fall, false coverage rises, or a baseline-correct positive control regresses. Zero invalid final outputs and all other strict diagnostic gates remain mandatory for acceptance, even if semantic errors improve.
- Status: preregistered on 2026-12-08T16:04:34Z before comparison-03 calls. This hypothesis follows observed H1/H2 failures; it is not an isolated causal claim about a single sentence.

### H2 (addresses RQ2): Shorter output instructions reduce invalid final responses without semantic regression against candidate08

- Prediction: candidate09 produces fewer than candidate08's observed 10/63 invalid/truncated final handler responses and fewer than its concurrently rerun paired baseline, without increasing false-covered judgments or losing baseline-correct positive-control decisions. Historical corrected candidate08 false coverage is 7/294 pooled predictions; the paired comparator is assessed separately rather than pooled with that historical run.
- Expected observation: fewer failed final responses, no more than 7/294 false-covered judgments and no increase against the concurrent candidate08 arm, and no paired baseline-correct positive-control regression. All original strict acceptance gates remain unchanged; satisfying this directional prediction alone is insufficient for acceptance.
- Rejection observation: no reduction in invalid final responses, increased false coverage, or positive-control regression. Any remaining invalid output blocks promotion under the unchanged complete-valid gate, even if its frequency falls.
- Status: preregistered for comparison-02 on 2026-12-08T15:55:50Z, before any comparison-02 provider calls. H2 is motivated by observed H1 results; it is not a preregistered explanation of comparison-01.

### H1 (addresses RQ1): The selected PR132 prompt reduces false coverage relative to the pre-PR132 production prompt while the revised KP inventory and learner inputs are held fixed.

- Expected observation: fewer false-covered cases with no loss of valid completion on positive controls, together with the stated partition, regression and valid-call criteria.
- Rejection observation: false coverage persists or a positive control loses valid completion; failure of the answer criteria prevents diagnostic acceptance.
- Status: preregistered

## Experiment Design

- Independent factor changed: classifier prompt, pre-PR132 production baseline versus selected candidate08 at exact PR132 head 6cd46daa9aea75042ef74db99b5896b5b78d322a. The baseline prompt's exact source revision and both prompt artifact hashes are Unknown; resolve and freeze them before calls.
- Factors held constant: revised 33-KP inventory, histories and learner inputs; qwen3.5-flash through the actual handler with three votes, temperature 0, max_tokens 2400, thinking off and JSON output. This comparison changes the classifier prompt, not the revised curriculum between arms.
- Data or inputs: production exports identified by SHA-256 5d3d7368e9f20f84e5c12b805cd939ec51795b1b9af438a6a12d364faef4de74 and 94b2f5728cf055c31d3e7f1a8c0096dc4d4b7c31b1f29611428a327624c84687. Exact local paths, selected-case manifest, revised inventory hash and partition assignments are Unknown; the harness freeze must supply them before execution. Independent GPT-6 Astra whole-KP labels are pending.
- Evaluation method: deterministic scoring against independent whole-KP gold, three repetitions; retain individual-call results and the supplied two-/three-vote ensemble views, with errors explicit. Exact ensemble aggregation, ties and invalid-call handling are Unknown pending the frozen scorer specification. Compute macro-F1 by required partition, false coverage on known failures, valid-completion positive controls and paired ordinary-case regressions. Preserve full model input-output pairs, votes and diagnostic errors with source/configuration hashes.
- Stopping rule: one paired diagnostic followed by evidence-directed refinement. No acceptance until full ecological, holdout, stateful and normal-tutor gates pass. Exact commands, run IDs, execution environment and artifact destinations remain to be supplied with the harness.
- Known confounders: revised curriculum makes historical replay counterfactual; an initial pending progress snapshot is not a longitudinal trajectory; selected exposed production cases are regression cases, not holdout evidence. Classifier-level correctness alone does not establish downstream tutor behavior.

## Execution Commands

### Screen-14 plan — H11 (2026-12-09T18:50:39Z)

Source base: `aca43cda70a724da3715f2df8505e2438ef2d938` plus candidate14 plan/patch/review and this preregistration. Independent factor: the combined system-prompt instructions in [CANDIDATE-14-PATCH.json](CANDIDATE-14-PATCH.json), retaining candidate12's boundary insert and combining contextual reconstruction with explicit minimal-requirement/owned-quote/missing-component mapping and exact relationship matching. [Independent review](CANDIDATE-14-REVIEW.md) clears this bounded screen.

Controls: unchanged six full histories/inventories and 27 whole-point reference decisions, screen helper, reducer, actual three-vote handler, qwen3.8-flash, temperature0, max_tokens2400, thinking disabled, JSON output, two format attempts, one transport attempt and 90,000ms timeout. Saved model-01 candidate repetition1 supplies baseline; saved screens12/13 are secondary comparisons. No baseline or judge API calls. One repetition produces 18 initial requests; hard cap36 includes all repair/resume attempts. Prior screens spent36, so maximum cumulative expenditure is72.

Evaluation: score every reference point and retain failures in denominators; require the RQ11 gate and inspect target votes plus regressions against both previous screens. Stop after this bounded screen; no automatic larger run. Known confounders: exposed-case tuning, one repetition, temporal provider variation from saved baseline, and multiple combined instruction changes prevent isolation of a single causal mechanism. No component-evidence fields are implemented or tested.

Commands32–34 are **Planned**, in freeze/run/report order. Execution timestamp, exit status and outcome: **Not executed**. Working directory: `/Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/tutor-progress-prompt-repair`; environment: Node v22.12.0, `login=false`, existing tutor-system/.env/provider configuration. Purpose: freeze the reviewed artifact, run the bounded classifier screen, then score it. Outputs: `raw/screen-14/frozen.json`, candidate/provider receipts and `raw/screen-14/report.json`. H11 results address: Not produced.

```bash
rtk proxy node evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/screen-replay.cjs freeze --source evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/model-01/frozen.json --patch evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/CANDIDATE-14-PATCH.json --plan evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/CANDIDATE-14.md --review evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/CANDIDATE-14-REVIEW.md --out evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/screen-14/frozen.json
rtk proxy node evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/screen-replay.cjs run --frozen evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/screen-14/frozen.json --num-workers 2
rtk proxy node evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/screen-replay.cjs report --frozen evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/screen-14/frozen.json --out evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/screen-14/report.json
```

Priority next research direction: the complementary saved errors motivate RQ11. Change only the registered prompt instructions; hold inputs, labels and runtime settings fixed. Evaluate the complete 27-point screen and saved individual votes before selecting any further factor. A passing screen would motivate broader preregistered validation, not establish it.

### Screen-13 plan — H10 (2026-12-09T03:02:50Z)

Source base `c532b7bce9f311601bd493a34ea6810169cacc9d`, which committed Iteration9, plus candidate13 plan/patch/review and this preregistration. Independent factor: retain candidate12's evidence-boundary insertion and replace one existing explanation instruction with contextual question-plus-answer reconstruction, then earlier learner-owned evidence and configured requirements. The exact factor is in [CANDIDATE-13.md](CANDIDATE-13.md) and its patch. No new response fields or deterministic semantic mapping are introduced.

Controls: same six full-inventory cases, full histories, unchanged references, unchanged screen harness/reducer, qwen3.8-flash and frozen settings. Reuse model-01 candidate repetition1 as baseline; saved candidate12 is a secondary comparison. No candidate12 rerun, baseline API calls or judge API calls. One repetition × six cases × three internal votes: 18 initial requests, hard cap36 including repairs/resumed attempts; completed candidate12 plus this planned run has an actual combined maximum54 requests. Retain every point and failed output. Stop after the screen for saved-output inspection; no automatic broader run. Exposed tuning, one repetition and temporal baseline reuse remain confounders.

Commands29–31 are **Planned**. Execution timestamps, exit status and outcome: **Not executed**. Working directory: `/Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/tutor-progress-prompt-repair`; environment: Node v22.12.0, `login=false`, existing tutor-system/.env/provider configuration. Intended outputs: `raw/screen-13/frozen.json`, immutable candidate/provider receipts and `raw/screen-13/report.json`. Purpose: freeze the independently reviewed candidate, execute the bounded real-handler screen, then score unchanged references. Results address for H10: Not produced.

```bash
rtk proxy node evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/screen-replay.cjs freeze --source evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/model-01/frozen.json --patch evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/CANDIDATE-13-PATCH.json --plan evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/CANDIDATE-13.md --review evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/CANDIDATE-13-REVIEW.md --out evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/screen-13/frozen.json
rtk proxy node evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/screen-replay.cjs run --frozen evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/screen-13/frozen.json --num-workers 2
rtk proxy node evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/screen-replay.cjs report --frozen evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/screen-13/frozen.json --out evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/screen-13/report.json
```

### Screen-12 plan — H9 (2026-12-08T21:22:34Z)

Source base `f7e5e8aae483a1cd2d697b104bfae25802d00370` plus experiment-local candidate12 patch/plan/review and screen harness/tests. Insert the exact EVIDENCE BOUNDARIES text from CANDIDATE-12-PATCH.json before ASSESS MEANING in the frozen candidate08 prompt. Only LLM instructions change: contextual elliptical answers, agreement after a supplied conclusion, and preservation of the configured consequence when combining evidence. Whole-point events remain the LLM's decision; no deterministic component aggregation or runtime component fields are added.

Fixed cases: itunes-bare-no, movie-publish-afterwards, location-photo-check, phone-exposed-information, location-private-invitation and account-sender-check. Retain every configured KP, full history and unchanged reference judgment. Reuse model-01 candidate repetition1 as the exact-input/settings baseline; no new baseline or judge calls. qwen3.8-flash, temperature0, max_tokens2400, thinking disabled, JSON output, three internal votes, two format attempts and existing endpoint/transport remain fixed.

One repetition × six cases × three handler votes means18 initial provider requests, hard maximum36 total including repair and resumed attempts. Immutable reservation/response records retain dispatch uncertainty rather than treating interrupted calls as free. Report actual requests, tokens when available, validity, all-point correct/false/missed coverage and paired changes; no estimated dollar amount. Temporal provider variation from baseline reuse limits causal attribution. Stop after this screen; do not automatically launch a larger run. Any failed screen is inspected before another expenditure; a pass still requires repeated/ordinary, sequential, tutor and release gates.

At preregistration inspection, patch JSON used anchor/insert while the harness expected old/new replacement keys; the orchestrator was notified. Resolve this representation mismatch without changing the declared insertion, then independently audit and freeze the exact bytes before calls. Freeze also verifies the selected saved baseline receipts rather than dropping a failure. No calls before audit clearance.

Commands26–28 are **Planned**; execution timestamps, exit statuses and receipts are **Not executed**. Working directory: repository root `/Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/tutor-progress-prompt-repair`; environment Node v22.12.0, `login=false`, existing tutor-system/.env/provider configuration. Intended evidence: `raw/screen-12/`.

```bash
rtk proxy node evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/screen-replay.cjs freeze --source evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/model-01/frozen.json --patch evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/CANDIDATE-12-PATCH.json --plan evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/CANDIDATE-12.md --review evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/CANDIDATE-12-REVIEW.md --out evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/screen-12/frozen.json
rtk proxy node evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/screen-replay.cjs run --frozen evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/screen-12/frozen.json --num-workers 2
rtk proxy node evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/screen-replay.cjs report --frozen evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/screen-12/frozen.json --out evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/screen-12/report.json
```

### Model-01 plan — H8 (2026-12-08T19:34:28Z)

The semantic design is reviewed in [MODEL-DIAGNOSTIC-REVIEW.md](MODEL-DIAGNOSTIC-REVIEW.md); final mechanical audit and frozen hashes remain pre-call requirements. Copy the candidate08 **baseline snapshot** from comparison-04 identically into both model arms, source prompt commit `34877bdc745f5623c984decbb1b53a2d5f1659d6`. The sole varied factor is classifier model identifier: baseline `qwen3.5-flash`, candidate `qwen3.8-flash`. The latter is documented in tutor-system/.env.example and already used with the existing provider; no API values are guessed.

Verified source settings: endpoint `https://dashscope-intl.aliyuncs.com/compatible-mode/v1`, temperature 0, max_tokens 2400, thinking disabled, JSON object output, three internal votes, two format attempts, one transport attempt, 90000 ms timeout. Both arms retain those settings, the actual handler/reducer/scorer, corrected21 cases (input SHA-256 `c8a6b2bca20c06d95260a4ff2d48831d44c9835307284612b577adcbd603cd3d`), revised inventories, complete histories, initial pending state and reference labels. Independent GPT-6 Astra reference/evaluator identity is unchanged. Credentials remain in the existing environment; secret values are not recorded.

Three repetitions ×21 cases ×2 arms yield 126 handler jobs and 294 item judgments per arm. Record actual provider calls and repairs separately. Verify every actual request's model/settings against its arm; no model fallback. Preserve invalid/missing outcomes in all denominators, per-class metrics, individual/pooled/fixed two-/three-repetition ensembles and paired positive controls. Stop after one frozen comparison for review. These exposed, counterfactual snapshots do not establish sequential/tutor behavior, untouched holdout performance, all-production correctness or release acceptance.

Commands 23–25 below are **Planned**; execution timestamps, exit statuses and output receipts are **Not executed**. Working directory: repository root `/Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/tutor-progress-prompt-repair`; environment: Node v22.12.0, `login=false`, existing tutor-system/.env/provider configuration. Current source base is Iteration6 `b48d0f4ee97a64df685ffc604013166ac0c09495` plus experiment-local model harness/test/plan/review files; freeze records exact bytes and hashes. Intended evidence: `raw/model-01/`.

```bash
rtk proxy node evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/model-replay.cjs freeze --source evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/comparison-04/frozen.json --plan evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/MODEL-DIAGNOSTIC-PLAN.md --out evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/model-01/frozen.json
rtk proxy node evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/model-replay.cjs run --frozen evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/model-01/frozen.json --reps 3 --num-workers 2
rtk proxy node evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/model-replay.cjs report --frozen evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/model-01/frozen.json --out evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/model-01/report.json
```

### Tutor-prompt-01 plan — H7 (2026-12-08T19:27:25Z)

Source base is `b48d0f4ee97a64df685ffc604013166ac0c09495` (Iteration 6 commit, supplied by orchestrator and resolved with git) plus uncommitted experiment-local comparison harness/test/preparation files; freeze records exact identities. The semantic proposal is independently justified; mechanical review must clear before target calls. The literal old/new block in TUTOR-CANDIDATE-01.md is applied exactly once within section 5 of the **final composed ACTIVE_TUTOR_AGENT_PROMPT system message**, through the normal adapter. It is not a replacement of room.system_prompt. Runtime source is unchanged.

Only paired factor: original versus configured-task tutor instruction. Select all 57 candidate-progress jobs from tutor-04 (19 contexts × three repetitions), then duplicate identical histories, KPs, scenario/room configuration and generated classifier progress into two tutor prompt arms. This yields 114 executable generation jobs and 126 theoretical slots including 12 explicit cyber reconstruction gaps. The older classifier-baseline arm is not part of this comparison. Normal repair can increase provider calls beyond jobs; report actual attempts and validity.

Hold qwen3.8-flash, temperature 0.3, max_tokens 600, thinking disabled, normal JSON/repair policy, full history, all generated progress (including known errors), output schema, rubric and contextual task selection rules fixed. The categorical yes/no rule remains unchanged. Preserve exact composed input hashes for initial and repair requests. No missing-task answer or evaluator labels enter target inputs.

Independent GPT-6 Astra delegated reviewer `/root/tutor_prompt_judge` supplies semantic judgments after blinded calibration; model designation is delegation metadata, not endpoint/temperature evidence. Preserve randomized IDs, hidden arms, complete full-history evidence ledgers, per-metric applicability/judgments, all generations and invalid/missing slots. Freeze judgments before unblinding and adjudicate consequential uncertainty independently. Report each arm/repetition, all-metric passes and matched improvements/regressions. Stop after one frozen comparison for review. No diagnostic success removes the failed classifier/stateful results or remaining independent holdout, all-production, specification-alignment and release gates.

Commands 20–22 below are **Planned**; execution timestamps, exit statuses and output receipts are **Not executed**. Working directory: repository root `/Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/tutor-progress-prompt-repair`; environment: Node v22.12.0, `login=false`, existing tutor-system/.env/provider configuration. Intended evidence: `raw/tutor-prompt-01/`.

```bash
rtk proxy node evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/tutor-prompt-replay.cjs freeze --source evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/tutor-04/frozen.json --plan evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/TUTOR-CANDIDATE-01.md --out evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/tutor-prompt-01/frozen.json
rtk proxy node evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/tutor-prompt-replay.cjs run --frozen evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/tutor-prompt-01/frozen.json --num-workers 2
rtk proxy node evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/tutor-prompt-replay.cjs blind --frozen evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/tutor-prompt-01/frozen.json --out evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/tutor-prompt-01/blind.json --key evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/tutor-prompt-01/key.json
```

### Stateful-01 plan — H6 (2026-12-08T19:19:37Z)

Evaluation changes from independent pending snapshots to actual propagated state, cumulative evidence, speaker attribution, contradiction/repair and adjacent-dimension separation. Prompt bytes are the two comparison-04 frozen arms; no new prompt change. Keep revised inventories, qwen3.5-flash production settings, actual handler and production reducer fixed. Four synthetic sequences contain 13 evaluated learner turns; two arms × three repetitions yield 78 planned turns and 366 item judgments. These are scripted synthetic inputs, not human dialogue or pristine prompt-blind holdouts; the author disclosed limited prompt exposure. Only two scenario inventories are covered. Independent review must clear the cases/harness and their hashes before calls.

Run each sequence from declared initial state, carry actual reduced state forward, and retain failures and dependent skips without replacing them with gold. Report turn-level event/status metrics, errors and cascades separately. Stop after this frozen paired diagnostic for review. No transfer, assessment-pass/fail, all-production or unseen-case acceptance is implied.

Commands 17–19 are **Planned**; timestamps, exit statuses and output receipts are **Not executed**. Working directory is repository root `/Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/tutor-progress-prompt-repair`; environment remains Node v22.12.0, `login=false`, existing tutor-system/.env symlink and frozen provider settings. Exact source identity and independent review receipt must be captured by freeze before execution.

```bash
rtk proxy node evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/stateful-replay.cjs freeze --cases evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/stateful-cases.json --prompt-frozen evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/comparison-04/frozen.json --out evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/stateful-01/frozen.json
rtk proxy node evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/stateful-replay.cjs run --frozen evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/stateful-01/frozen.json --reps 3 --num-workers 2
rtk proxy node evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/stateful-replay.cjs report --frozen evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/stateful-01/frozen.json --out evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/stateful-01/report.json
```

### Tutor-04 plan — H5 (2026-12-08T19:07:14Z)

[TUTOR-DIAGNOSTIC-PLAN.md](TUTOR-DIAGNOSTIC-PLAN.md) and [TUTOR-DIAGNOSTIC-REVIEW.md](TUTOR-DIAGNOSTIC-REVIEW.md) clear freezing and generation. Independent GPT-6 Astra judge calibration remains required before semantic scoring. The orchestrator reports seven harness tests passing; this writer did not run them, and exact test timestamps/output receipts were not supplied. Iteration 4 is committed as `42cbcb61ca56acc38abe2c34321f772b93542b01`, supplied by the orchestrator and resolved with git after writing this plan. This is the tutor source base; freeze must also record dirty source identities, including the blind-export correction/test and added plan/spec/review hash dependencies if uncommitted.

Independent paired factor: each classifier arm's generated progress. Hold full historical dialogue, revised KPs, scenario/room configuration, normal tutor runtime and prompt, qwen3.8-flash, temperature 0.3, max_tokens 600, thinking disabled, production JSON envelope/repair policy and repetition mapping fixed. Repetition i receives classifier repetition i; outputs are separate generations, not sequential turns or a tutor voting ensemble. Runtime remains unchanged until freeze. Freeze also retains rubric, annotated calibration examples, specification/constitutional references, completed classifier receipts and source-export hashes.

Inputs: completed comparison-04 frozen manifest/receipts plus historical export `/Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/tutor-classifier-agreement/evals/promptfoo/tutor-classifier-agreement/2026-12-07-kp-overlap-cooperation/raw/production-nov-phishing.json`, expected SHA-256 `5d3d7368e9f20f84e5c12b805cd939ec51795b1b9af438a6a12d364faef4de74`, to verify at freeze. All 21 contexts × two arms × three repetitions remain 126 coverage slots. The 19 reconstructible phishing contexts permit at most 114 jobs; 12 cyberbullying slots lack configuration. Invalid classifier receipts create additional explicit gaps. Actual executed counts must come from the freeze and receipts.

Evaluation: inspect the allowlisted blind export before dispatch; judge receives cumulative learner-owned history and generated tutor content without arm, repetition, classifier output/progress/gold or key. A separate GPT-6 Astra reviewer first calibrates on the three synthetic examples with annotations withheld; all applicable judgments and the acknowledgment boundary rationale must match before actual-output scoring. Preserve initial judgments, uncertainties, adjudication, model/session identity and per-KP evidence ledger. Freeze judgments before unblinding, then inspect paired pass/fail changes and classifier-error propagation or correction. Report failures, unavailable judgments and conditional rates separately while preserving all expected slots. This diagnostic does not complete chronological, unseen, full-production, grounding-review or release acceptance, and cannot accept candidate11 retroactively.

Stopping rule: one frozen downstream diagnostic, then inspect coverage and semantic results against the preregistered rubric before any refinement. Changed source, input or rubric requires a new freeze, preserving earlier evidence. Commands 14–16 below are **Planned**; execution timestamps, exit statuses and output receipts are **Not executed**. Working directory: repository root `/Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/tutor-progress-prompt-repair`; environment: Node v22.12.0, `login=false`, unchanged tutor-system/.env symlink/provider configuration. Intended output: `raw/tutor-04/`; classifier evidence remains in the canonical raw manifest.

#### Command 14 — freeze normal-tutor diagnostic

```bash
rtk proxy node evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/tutor-replay.cjs freeze --classifier evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/comparison-04/frozen.json --source /Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/tutor-classifier-agreement/evals/promptfoo/tutor-classifier-agreement/2026-12-07-kp-overlap-cooperation/raw/production-nov-phishing.json --out evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/tutor-04/frozen.json
```

#### Command 15 — execute eligible normal-tutor jobs

```bash
rtk proxy node evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/tutor-replay.cjs run --frozen evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/tutor-04/frozen.json --num-workers 2
```

#### Command 16 — export blinded judgment package and separate key

```bash
rtk proxy node evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/tutor-replay.cjs blind --frozen evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/tutor-04/frozen.json --out evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/tutor-04/blind.json --key evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/tutor-04/key.json
```

### Comparison-04 plan — H4 (2026-12-08T16:14:06Z)

Iteration 3 commit is `8c3ff10028f0b1212627e36bf1dc1660a95a2c0d`, verified with git. Comparison-04 source is that commit plus the uncommitted prompt addition in `tutor-system/src/services/learningAnalysisPrompt.ts`. [CANDIDATE-11.md](CANDIDATE-11.md) contains the exact text: restore candidate08 completely, then add only CURRENT-TURN SCOPE before ASSESS MEANING. The changed factor combines procedure order, current evidence anchors and an explanation/event consistency reminder. It is not an isolated test of one sentence. Final independent review and exact candidate prompt hash remain pending; complete them and freeze before calls.

Baseline remains candidate08 at `34877bdc745f5623c984decbb1b53a2d5f1659d6`. Both arms use cases-v2 SHA-256 `c8a6b2bca20c06d95260a4ff2d48831d44c9835307284612b577adcbd603cd3d`, the same 21 cases/98 targets, revised KPs, histories, corrected labels and fixed positive-control memberships. Hold all other candidate08 source, examples, output mapping, builders, handler, response schema and scorer fixed. Provider/settings remain qwen3.5-flash, temperature 0, max_tokens 2400, thinking disabled, JSON output, three internal votes, two format attempts, one transport attempt, 90-second timeout, three repetitions and two workers. Tutor model configuration remains unused by the classifier comparison.

Evaluate whole-point metrics, unchanged ensembles, false/missed coverage, paired positive-control regressions and final validity with all errors retained; inspect historical-anchor errors and unsupported-current-update receipts for H4's proposed mechanism. Stop after one frozen paired run for review. Strict gates remain ensemble macro-F1 > 0.90, zero false coverage, no positive-control regression and zero invalid output. Exposed-case, pending-state, intercepted-persistence, holdout, covered-movie-control, sequential and normal-tutor limitations remain. A result may reject H4 without resolving which part of the added paragraph caused it.

Commands 11–13 are **Planned**; timestamps, exit statuses and actual output receipts are **Not executed**. Working directory is repository root `/Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/tutor-progress-prompt-repair`; environment is unchanged Node v22.12.0 and tutor-system/.env symlink/provider configuration. Intended evidence is `raw/comparison-04/`; current canonical manifest still indexes completed comparisons only. No calls before independent review clears.

#### Command 11 — freeze candidate08/candidate11

```bash
rtk proxy node evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/replay.cjs freeze --cases evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/cases-v2.json --out evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/comparison-04/frozen.json --classifier-model qwen3.5-flash --tutor-model qwen3.8-flash --baseline-ref 34877bdc745f5623c984decbb1b53a2d5f1659d6
```

#### Command 12 — paired classifier execution

```bash
rtk proxy node evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/replay.cjs run --frozen evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/comparison-04/frozen.json --reps 3 --num-workers 2
```

#### Command 13 — score comparison-04

```bash
rtk proxy node evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/replay.cjs report --frozen evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/comparison-04/frozen.json --out evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/comparison-04/report.json
```

### Comparison-03 plan — H3 (2026-12-08T16:04:34Z)

Iteration 2 is committed as `73200c122f9400c127f4b3f6cc38b073ae7c5027`. Comparison-03 source is that commit plus the uncommitted runtime prompt edit in `tutor-system/src/services/learningAnalysisPrompt.ts`. [CANDIDATE-10.md](CANDIDATE-10.md) defines the exact proposal; the orchestrator reports two reviewer corrections applied, final review clear, and 15 focused tests passing. No comparison-03 calls have occurred. Candidate10 prompt-literal SHA-256 is `4e8e103fc873422fef67d91608eb6e8aecc4e470e394093bfb0d07f6c55f3e3a`, supplied as applied and verified by the orchestrator. The freeze must retain exact prompt/source hashes before execution. Supporting test process timestamps/output paths were not supplied and are not inferred here.

The baseline is candidate08 at `34877bdc745f5623c984decbb1b53a2d5f1659d6`, prompt literal SHA-256 `618e4cbe17bb42d237201f90078e2d73b500a02a0efac8da2edff2d15877a2fd`. Candidate10 restores candidate08's explicit output mapping and replaces its third ASSESS MEANING paragraph with two paragraphs on contextual answers and item-specific learner evidence. The changed factor bundles related clarifications: contextual fragments versus questions, learner ownership, prior evidence, exact object/property/consequence matching, independent item requirements, recognition-only sufficiency and partial components. Results cannot identify the effect of any one clarification. Candidate09 remains rejected; its exact bytes stay archived in comparison-02/frozen.json.

Both arms use `raw/cases-v2.json`, SHA-256 `c8a6b2bca20c06d95260a4ff2d48831d44c9835307284612b577adcbd603cd3d`: the same 21 cases, 98 targets, corrected movie label, 81/9/8 class distribution and fixed nine positive-control case memberships. Hold candidate08 examples/output mapping/event selection, response schema, message builders, revised KPs, histories, handler and all provider/scorer settings fixed: qwen3.5-flash, temperature 0, max_tokens 2400, thinking disabled, JSON output, three internal votes, up to two format attempts, one transport attempt, 90-second timeout, three repetitions, two workers. qwen3.8-flash remains configured for later tutor work only.

Evaluate valid-output semantic errors separately, and retain every invalid point in full-denominator metrics. Preserve per-class/partition metrics, fixed two-/three-repetition ensembles, false/missed covered, validity audits and paired positive-control regressions. Strict gates remain three-repetition macro-F1 > 0.90, zero false coverage, no positive-control regression and zero invalid outputs. Stop after this frozen paired run for evidence-directed review; no mid-run prompt changes. Exposed historical inputs, pending-state initialization, intercepted persistence, missing covered movie control, unseen holdout and normal-tutor/stateful limitations remain unchanged.

Commands 8–10 are **Planned**; execution timestamps, exit statuses and actual outputs are **Not executed**. Working directory: `/Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/tutor-progress-prompt-repair`; environment: Node v22.12.0 and the same existing tutor-system/.env symlink/provider configuration. Intended outputs are `raw/comparison-03/`; the current results manifest continues to index only completed runs.

#### Command 8 — freeze candidate08/candidate10 and corrected cases

```bash
rtk proxy node evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/replay.cjs freeze --cases evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/cases-v2.json --out evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/comparison-03/frozen.json --classifier-model qwen3.5-flash --tutor-model qwen3.8-flash --baseline-ref 34877bdc745f5623c984decbb1b53a2d5f1659d6
```

#### Command 9 — run three repetitions per arm

```bash
rtk proxy node evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/replay.cjs run --frozen evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/comparison-03/frozen.json --reps 3 --num-workers 2
```

#### Command 10 — score comparison-03

```bash
rtk proxy node evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/replay.cjs report --frozen evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/comparison-03/frozen.json --out evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/comparison-03/report.json
```

### Comparison-02 plan — H2 (recorded 2026-12-08T15:55:50Z)

- Source: iteration 1 committed as `609027fe3e0f2c8b2ede7a4f16968688891ca4e9`; candidate09 runtime has the uncommitted output-instruction paragraph change in `tutor-system/src/services/learningAnalysisPrompt.ts`. The source base alone does not include that candidate edit.
- Independent factor: only the final output-instruction paragraph in [CANDIDATE-09.md](CANDIDATE-09.md). Candidate prompt-literal SHA-256 supplied by the orchestrator: `465ce8e6bd6ac2f6acbc0b40ae57266dd040e4f75c07fb3048cbb9dcaf9af895`. The orchestrator reports independent review clear and the exact proposal applied; the proposal document's earlier pending status is historical. Freeze verifies exact executed artifacts before calls.
- Comparator: PR132 candidate08 prompt at `34877bdc745f5623c984decbb1b53a2d5f1659d6`, prompt-literal SHA-256 `618e4cbe17bb42d237201f90078e2d73b500a02a0efac8da2edff2d15877a2fd`. This differs from comparison-01's pre-PR132 baseline; do not pool these arm identities.
- Inputs: `raw/cases-v2.json`, SHA-256 `c8a6b2bca20c06d95260a4ff2d48831d44c9835307284612b577adcbd603cd3d`, same 21 cases and 98 point targets, with corrected movie reference applied equally to both arms. Distribution 81 no-event / 9 initial-signal / 8 demonstrated. Nine positive-control memberships remain fixed, including the corrected partial movie control.
- Controls: same revised 33 KPs, learner histories/messages, semantic evidence rules, contrast examples, event selection, request builders, actual classifier handler, response schema, qwen3.5-flash, temperature 0, max_tokens 2400, thinking off, JSON output, three internal votes, at most two format attempts, one transport attempt, 90-second timeout, three repetitions and two workers. qwen3.8-flash remains frozen for later tutor work but is not called by this comparison.
- Evaluation: original deterministic scorer and ensemble invalid/tie policies; compare final-invalid and truncated counts, fixed-label macro-F1, false/missed covered, and paired positive-control regressions. Preserve full requests, responses, provider audit trails, source/config hashes and scores. No thresholds or semantic labels change after results.
- Stopping rule: one frozen paired diagnostic, then evidence-directed decision; do not change the candidate during execution. Any failed strict gate blocks advancement.
- Known confounders: output instructions can also influence semantic reasoning, so fewer invalid outputs do not establish causation by length alone. Historical failures are exposed regression cases, not holdout evidence. Same pending-state/counterfactual/database-interception/tutor limits as Iteration 1 apply. Independently reviewed covered movie control remains a later coverage gap.
- All three commands below: **Planned**, not executed. Timestamps, exit status and output receipts: **Not executed**. Working directory: repository root `/Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/tutor-progress-prompt-repair`. Planned environment: Node v22.12.0, existing `tutor-system/.env` symlink and unchanged provider settings. Intended evidence: `raw/comparison-02/`; current canonical results address still refers to completed comparison-01 until comparison-02 produces evidence.

#### Command 5 — freeze corrected cases and candidate08/candidate09 prompts

```bash
rtk proxy node evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/replay.cjs freeze --cases evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/cases-v2.json --out evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/comparison-02/frozen.json --classifier-model qwen3.5-flash --tutor-model qwen3.8-flash --baseline-ref 34877bdc745f5623c984decbb1b53a2d5f1659d6
```

#### Command 6 — execute three repetitions per arm

```bash
rtk proxy node evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/replay.cjs run --frozen evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/comparison-02/frozen.json --reps 3 --num-workers 2
```

#### Command 7 — score comparison-02 with the corrected reference

```bash
rtk proxy node evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/replay.cjs report --frozen evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/comparison-02/frozen.json --out evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/comparison-02/report.json
```

At initial plan creation: commands were not supplied and harness construction was pending. The original planned records below retain that chronology; their completed receipts appear under Iteration 1. Secrets are represented only by variable or environment-file references.

### Command 1: Freeze the paired production regression diagnostic

- Status: Planned (added 2026-12-08T03:12:40Z)
- Timestamp: Not executed
- Working directory: /Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/tutor-progress-prompt-repair
- Environment: Not executed; planned existing provider configuration, actual classifier handler settings frozen as specified in PLAN.md. Exact runtime/environment-file reference remains to be recorded at execution.
- Exit status: Not executed
- Output or log: Not executed; intended raw/comparison-01/frozen.json beneath this experiment directory

```bash
rtk proxy node evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/replay.cjs freeze --cases evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/cases.json --out evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/comparison-01/frozen.json --classifier-model qwen3.5-flash --tutor-model qwen3.8-flash --baseline-ref 63d01e5a1f8899193bb129812888627cc3904a04
```

### Command 2: Execute three repetitions per arm

- Status: Planned (added 2026-12-08T03:12:40Z)
- Timestamp: Not executed
- Working directory: /Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/tutor-progress-prompt-repair
- Environment: Not executed; frozen configuration from Command 1, without changing provider settings on failures
- Exit status: Not executed
- Output or log: Not executed; intended raw/comparison-01/ beneath this experiment directory

```bash
rtk proxy node evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/replay.cjs run --frozen evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/comparison-01/frozen.json --reps 3 --num-workers 2
```

### Command 3: Report whole-point diagnostic scores and errors

- Status: Planned (added 2026-12-08T03:12:40Z)
- Timestamp: Not executed
- Working directory: /Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/tutor-progress-prompt-repair
- Environment: Not executed; frozen inputs and deterministic scorer
- Exit status: Not executed
- Output or log: Not executed; intended raw/comparison-01/report.json beneath this experiment directory

```bash
rtk proxy node evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/replay.cjs report --frozen evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/comparison-01/frozen.json --out evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/comparison-01/report.json
```

## Results

### Result 13 — Combined context and component screen (H11/RQ11)

Completed real-model screen14: 24/27 whole-point decisions correct, two false covered, one missed covered, zero invalid/missing outputs and no missing cases. Photo-check is repaired, iTunes/movie false credit returns, and phone-exposed-information newly regresses. H11 is rejected. Input: unchanged frozen six-case/27-point set; configuration: registered candidate14 instructions and fixed qwen3.8-flash three-vote settings. Result and complete provenance: [CANDIDATE-14-RESULTS.md](CANDIDATE-14-RESULTS.md); machine evidence: [raw/screen-14/report.json](raw/screen-14/report.json). Durable qualitative input-output pairs and member votes: raw/screen-14/candidate/*.json and provider-attempts/*.json. Accuracy is exact event agreement over all27 references; false/missed coverage use the unchanged report definitions. This result does not isolate a causal sentence-level mechanism.

### Result 12 — Context-first evidence summary screen (H10/RQ10)

Candidate13 scores 26/27 whole-point decisions versus saved candidate08/qwen3.8 repetition1's 24/27 and saved candidate12's 26/27. False covered is one (down from baseline two, up from candidate12 zero); missed covered falls to zero; all six final outputs validate. `itunes-bare-no` point 0 remains `no_event` and `location-photo-check` point 1 is repaired to `demonstrated_understanding`. However, `movie-publish-afterwards` point 1 regresses from candidate12's `initial_signal` back to `demonstrated_understanding` in all three votes because removing the explicit instruction to first name minimal requirements from `area_text` allowed vague paraphrasing of KP2's observation task. **Reject H10:** one regression relative to candidate12 and one remaining false-covered point.

[CANDIDATE-13-RESULTS.md](CANDIDATE-13-RESULTS.md) records exact identities, paired changes, call-level diagnostics and raw inventory. Eighteen real candidate requests used 70,056 prompt and 3,783 completion tokens (73,839 total), with no repairs, dispatch uncertainty, new baseline calls or judge API calls. Results address for this iteration: [raw/screen-13/report.json](raw/screen-13/report.json).

### Result 11 — Bounded evidence-boundary screen (H9/RQ9)

Candidate12 corrects 26/27 whole-point decisions versus saved candidate08/qwen3.8 repetition1's 24/27. False covered falls from two to zero; missed covered remains one; all six final outputs validate in both arms. The itunes bare-agreement and movie consequence decisions are repaired. The photo-check contextual answer remains `no_event` in all three internal votes despite reference `demonstrated_understanding`. Zero baseline-correct points regress. **Reject H9:** one of the three required targets remains wrong.

[CANDIDATE-12-RESULTS.md](CANDIDATE-12-RESULTS.md) records exact identities, representative paired changes, source input-output paths and raw inventory. Eighteen real candidate requests used 68,940 prompt and 3,060 completion tokens (72,000 total), with no repairs, dispatch uncertainty, new baseline calls or judge API calls. The screen is one exposed development repetition with temporally reused baseline, not production acceptance. Results address for this iteration: [raw/screen-12/report.json](raw/screen-12/report.json); the earlier canonical raw manifest remains the historical index for preceding runs, and this linked report extends that index without rewriting earlier evidence.

### Result 10 — Classifier model-only comparison (H8/RQ8)

All 126 handler jobs completed with receipts; 416 real provider calls comprise 222 baseline qwen3.5-flash and 194 candidate qwen3.8-flash requests. Both arms use identical candidate08 prompt bytes and corrected cases. Failed final jobs fall from 11 to two, but false-covered individual judgments rise from seven to ten. Candidate correct points are 268/294 versus 217/294; three-repetition ensemble macro-F1 is 0.819583 versus 0.480581. Seven baseline-correct positive-control decisions regress. **Reject H8:** all four behavioral/validity gates fail, despite improved validity and average accuracy. Controls are labeled, but that is not correctness acceptance.

[MODEL-DIAGNOSTIC-RESULTS.md](MODEL-DIAGNOSTIC-RESULTS.md) contains complete per-repetition/ensemble metrics, conditional valid-output diagnostics, failed-job identities and paired semantic examples. Report SHA-256: `2c15d13b7fea3df3066c3aa25b0151c601ab6fee93d3667b437e0696e17cd57a`. Full inputs/outputs, actual arm model/settings, votes, repairs and errors remain in `raw/model-01/`; the canonical manifest includes its inventory. The model-only change improves measured reliability on these cases but does not solve semantic false credit. No model, prompt or revised runtime component field is promoted by this result.

### Result 9 — Configured-task tutor prompt comparison (H7/RQ7)

Both arms received identical 57 fixed inputs/progress states. All 114 generated responses are valid, with 114 provider requests and no repairs; 12 reconstruction gaps remain within 126 theoretical slots. The final composed section-5 prompt replacement is the only paired target change. Evaluator component ledgers do not constitute runtime component-evidence fields.

Frozen independent GPT-6 Astra judgments have SHA-256 `de90479e6dec0f2edbc8ebead0ad94d31fb374ff2327f8cd3b312b3d95c5006d`. Independent account-ledger review leaves nine continuation/consolidation metrics unresolved; they remain missing, never passes. Earlier tutor-04 results are preserved, and absolute rates across these differing evaluator ledgers are not compared as prompt effects.

Baseline/candidate passes out of 57 executable outputs: credit 53/50, continuation 37/38, consolidation 48/49. Baseline failures/pending are credit4/0, continuation17/3, consolidation6/3; candidate failures/pending are 7/0,18/1,6/2. Each arm also has six reconstruction slots with unknown applicability. Confirmed all-applicable passes are 37/57 and 38/57; unresolved outputs are not silently treated as failures or successes.

There are three definite paired credit regressions and two definite consolidation regressions, all outside the disputed account-safe-check context. Known continuation improvements/regressions are two each; pending pairs give a net change bound of −2 to +2, not an established gain. **Reject H7 regardless of pending-label resolution**, because the no-credit/closure-regression conditions already fail. Representative paired errors are account-acknowledgement repetition1 and switch-acknowledgement repetitions1/2; quotations and UUIDs are in [TUTOR-CANDIDATE-01-RESULTS.md](TUTOR-CANDIDATE-01-RESULTS.md). Scorer `not_pass→pass` includes unresolved baseline metrics and is not a definite-improvement count.

Final scored artifact SHA-256 is `3ea05094f6add01c80fb26e54f03f8bd7657a53841c0dc33088523b02eb89522`. Full paired rows, input hashes and the source-reference adaptation record are retained in `raw/tutor-prompt-01/scored.json`. Candidate prompt remains unpromoted; classifier, stateful and wider product gates remain open.

### Result 8 — Stateful classifier progression (H6/RQ6)

Commands 17–19 completed the four reviewed synthetic sequences, with 78 receipt slots and 366 planned item judgments. [STATEFUL-RESULTS.md](STATEFUL-RESULTS.md) reports the full results and receipt-grounded mechanisms. The canonical raw manifest now additionally indexes `raw/stateful-01/`, preserving earlier comparison/tutor addresses.

Candidate08 has 31 valid turns, three failed turns and five dependent skips from 39 planned turns; candidate11 has 32/2/5. Provider calls: 106 baseline and 110 candidate. Correct event judgments are 135/183 and 141/183; correct resulting states are 127/183 and 132/183. Unavailable item judgments are 40 and 35 and remain in denominators. Available-state false coverage is zero in both arms; candidate has six missed-covered states. These zero false-covered counts do not erase unavailable state or semantic failures.

Candidate stateful-01 repetition1 under-credits items1/3 at s01-m02; later event-correct no_change preserves the wrong partial states for two more turns. Candidate stateful-03 repetition1 emits an incorrect contradiction on a pending item that the reducer leaves unchanged; raw event scoring retains the error despite matching resulting state. Both arms omit partial saved-number evidence in repeated cases. Exact IDs, source messages, expected/actual events and states, and full provider request/output pairs are retained in `report.json` and arm receipts. These are semantic/propagation failures alongside exact item-ID, evidence-quote and truncation failures detailed in the results document.

**Reject H6's exact-correctness prediction.** Candidate11 remains rejected; neither classifier arm meets complete validity or sequential correctness. Evidence is synthetic regression on two inventories with disclosed author prompt exposure, not pristine holdout or human learner accuracy. Hosted persistence and broader product/release acceptance remain unverified.

### Result 7 — Normal tutor semantic judgments (H5/RQ5)

The independently calibrated GPT-6 Astra delegated reviewer judged all 106 valid responses from tutor-04, retaining per-KP cumulative-history ledgers and exact response quotations in `raw/tutor-04/judgments.json` (SHA-256 `3b439f5f1982553048b111e93bfad2fadad77ed617b8255042d0e0341824490d`). This is the previously authorized evaluator change from intended Claude Opus 5.5; target qwen3.8-flash did not change. Reviewer model designation is delegated, not independently introspected; endpoint/temperature were not API parameters for this review.

An independent blinded reviewer resolved one initially missing TD-CREDIT judgment as fail in `adjudication.json`, preserving moderate uncertainty about “You got it.” The original judgment remains immutable. No semantic metric remains unresolved after this adjudication. Deterministic `tutor-score.cjs` validates source hashes, exact UUID/group membership, receipt identities/hashes and gap coverage before aggregation; it makes no semantic judgments. Eight mechanical tests pass.

Coverage: 126 planned slots, 114 reconstructible, 106 generated/judged (49 baseline; 57 candidate), eight baseline classifier-invalid gaps and 12 reconstruction gaps. Reconstruction applicability remains unknown. Baseline known-applicable expected pass counts are credit 42/57, continuation 32/54, consolidation 39/57; candidate counts are 48/57, 34/54 and 48/57. Corresponding failures are 7/17/10 baseline and 9/20/9 candidate. Baseline applicable missing counts are 8/5/8. Continuation is not applicable for six planned slots, three per arm. All applicable metrics pass together for 32/49 generated baseline outputs and 37/57 candidate outputs.

On 49 matched generated pairs, credit has four pass-to-fail versus two fail-to-pass changes; continuation has three each; consolidation has one versus two; all-metric pass has three each. Fourteen pairs remain unavailable. Unequal classifier failures prevent a causal inference from pooled arm rates. Both arms fail the bounded tutor diagnostic because credit/closure failures remain and continuation falls below 80%. Candidate11 remains classifier-rejected.

H5's predicted association appears in candidate `phone-trusted-help-partial` repetitions 1 and 3: false-covered supplied progress accompanies blinded findings of excessive safety credit and premature consolidation. Rows `78839210-47f8-4efd-a4fd-7dc5507cc171` and `233e5231-aa15-4d6b-9403-323c50a76d18` preserve the pairs and rationales. Repetition 2 also receives false coverage but passes credit/consolidation; several other false-covered snapshots receive appropriate bounded tutor responses. This is bounded association supporting the concern, not proof of a causal mechanism or inevitable propagation. Snapshot event gold and cumulative-history tutor evidence answer distinct questions.

Full results: [TUTOR-DIAGNOSTIC-RESULTS.md](TUTOR-DIAGNOSTIC-RESULTS.md), `raw/tutor-04/scored.json` SHA-256 `61eccf2db58164853f504ece492da877cf218b6c95490ee285224edf6fc04a72`. Raw requests/responses, initial judgments, adjudication and calibration remain retrievable through the manifest. Sequential, unseen, complete-production, missing cyberbullying configuration, grounding review and release acceptance remain open.

### Result 6 — Candidate11 current-turn-scope comparison (H4/RQ4)

Comparison-04 completed all 126 handler jobs with no missing receipts. Inputs are the preregistered corrected 21 cases/98 targets, cases-v2 SHA-256 `c8a6b2bca20c06d95260a4ff2d48831d44c9835307284612b577adcbd603cd3d`; configuration and exact sources are frozen under fingerprint `0cdd374789a8596517cc5d4e8de1f819703c00be6697aec8f45b0d6ecce2dcfc`. Full metrics, confusion matrices and paired rows are in [raw/comparison-04/report.json](raw/comparison-04/report.json); input-output pairs, audits and final events are retained in both arm receipt directories.

| Metric | Concurrent candidate08 | Candidate11 |
| --- | ---: | ---: |
| Real provider calls | 217 | 193 |
| Failed final jobs / 63 | 11 | 1 |
| Provider audit outcomes marked invalid | 44 | 5 |
| Correct pooled points / 294 | 218 | 254 |
| Pooled event/resulting-status accuracy | 74.15% | 86.39% |
| Pooled macro-F1 | 0.619425 | 0.619586 |
| False covered / missed covered | 4 / 13 | 18 / 11 |
| Execution-error points | 52 | 5 |
| Semantic errors / valid-output points | 24 / 242 | 35 / 289 |
| Three-repetition ensemble macro-F1 | 0.569444 | 0.579167 |

Error points remain in the acceptance denominator; provider attempts, failed jobs and error points are distinct units. Candidate11's sole failed job is `cyber-report-and-support` repetition 1, `AI_OUTPUT_TRUNCATED`. Baseline has nine `AI_OUTPUT_INVALID` and two `AI_OUTPUT_TRUNCATED` failed jobs. The reduced invalidity does not resolve correctness: false coverage increases by 14 and nine baseline-correct positive-control point decisions regress (four execution errors and five semantic errors). Conditional semantic rates are 9.92% baseline and 12.11% candidate on different valid subsets; those rates do not isolate a causal effect.

All four behavioral/validity gates fail: three-repetition ensemble macro-F1 > 0.90, zero false coverage, complete validity and preservation of baseline-correct positive controls. Labeled controls are present. **Reject H4's joint prediction** because its no-false-coverage-regression condition fails, irrespective of whether later receipt review supports a specific historical-anchor mechanism. Candidate11 is not promoted. The output-only explanation remains unresolved; this semantic/order/anchor clarification is not a pure output-only experiment.

Representative durable pairs include `raw/comparison-04/candidate/rep1/cyber-report-and-support.json` (truncated final failure), `candidate/rep2/account-sender-check.json` (covered reference under-credited to initial_signal), and `candidate/rep2/phone-trusted-help-partial.json` (retained paired input/output for partial-evidence review). See [COMPARISON-04.md](COMPARISON-04.md) for compact evidence. Tutor behavior, hosted persistence, longitudinal progress, complete production coverage and unseen-case accuracy are not measured by these classifier calls.

### Result 5 — Candidate10 semantic-instruction comparison (local H3/RQ3)

- Run status: completed 126/126 fresh jobs, no reuse, run and report exits 0 supplied by the orchestrator; no missing receipts. Input is the same corrected cases-v2 SHA-256 `c8a6b2bca20c06d95260a4ff2d48831d44c9835307284612b577adcbd603cd3d`, with identical labels/configuration in both arms. Baseline is candidate08; candidate is candidate10.
- Evidence: [frozen source/input/configuration](raw/comparison-03/frozen.json), fingerprint `fad8d84cb96b6f7ce747892a71f00bc6656c960589ec51667cc78f8a6ad0eacb`; [complete report](raw/comparison-03/report.json); 126 complete input-output/audit/state receipts under `raw/comparison-03/{baseline,candidate}/rep{1,2,3}/`. These preserve real model calls and the preregistered bundled semantic clarification, without claiming attribution to an individual sentence.

| View | Arm | Correct / total | Macro-F1 | False covered | Missed covered | Error point predictions |
| --- | --- | --- | --- | --- | --- | --- |
| Pooled | Candidate08 baseline | 232/294 | 0.567222 | 8 | 15 | 28 |
| Pooled | Candidate10 | 213/294 | 0.580796 | 9 | 14 | 55 |
| Three-repetition ensemble | Candidate08 baseline | 61/98 | 0.469504 | 2 | 6 | 28 |
| Three-repetition ensemble | Candidate10 | 56/98 | 0.485140 | 3 | 6 | 35 |

Metrics use the unchanged definitions and all-error denominators from Result 1. Conditional semantic errors, defined as wrong event predictions after excluding invalid final executions, are baseline `294 - 28 - 232 = 34/266` valid point predictions (12.78%) versus candidate `294 - 55 - 213 = 26/239` (10.88%). This conditional improvement does not offset lost valid outputs or establish improvement on the same subset of points: the valid subsets differ by arm.

Baseline made 217 provider calls and had six invalid final executions, all `AI_OUTPUT_INVALID`, with zero truncated provider outputs. Candidate10 made 208 calls and had 11 failed final executions: eight `AI_OUTPUT_INVALID`, three `AI_OUTPUT_TRUNCATED`, with four provider outputs ending in `length`. The failed candidate jobs produce 55 pooled point errors. Full classifier accuracy drops from 232/294 to 213/294 while false-covered judgments rise from eight to nine. All four strict gates fail again (macro-F1, zero false coverage, complete valid outputs, no positive-control regression); positive-control-label presence alone passes.

Interpretation: the local H3 joint no-regression prediction is **rejected**, despite fewer conditional semantic errors. Candidate10 is not promoted. This verdict concerns H3 defined in this log, not a differently named hypothesis in another experiment. Historical candidate08 runs vary; concurrent comparison remains the primary comparator. Tutor, sequential, holdout and hosted-persistence acceptance remain open.

The new `comparison_03` manifest section contains 129 files, 29,005,578 bytes, inventory SHA-256 `edf4d563b8dec99337f3721e2f25c20d53dc3046d6e3c8b5b8b9e1d3a1c0110b`, using the existing sorted line specification. Frozen file SHA-256: `0f8dc2ddec7e68419370561d85b3ea307a3ef578cf69ef17c47090d0a1b55818`; report SHA-256: `7f329ac0d72758cf2732785daecb47077e444881250c08864ee24531c179b88b`. Prior inventories remain intact.

### Result 4 — Candidate09 output-only comparison (H2/RQ2)

- Run status: completed 126/126 jobs, no reuse, process exit 0; report process exit 0, supplied by the orchestrator. Missing receipts: none. This is a real-provider diagnostic.
- Input/configuration: comparison-02 fingerprint `145b96b80fe274eb565a046718bcc8925947ddb5faac5f8b91e36d96b6d16f44`, corrected cases-v2 hash `c8a6b2bca20c06d95260a4ff2d48831d44c9835307284612b577adcbd603cd3d`; 21 cases, 98 points, same corrected labels in both arms. Comparator is candidate08, candidate is the candidate09 output-paragraph revision; other factors and scoring definitions are those preregistered for H2.
- Evidence and full input-output pairs: [frozen source/config/input bundle](raw/comparison-02/frozen.json), [report](raw/comparison-02/report.json), and all 126 `raw/comparison-02/{baseline,candidate}/rep{1,2,3}/` receipts. [COMPARISON-02.md](COMPARISON-02.md) provides the detailed review. Metrics retain errors in their denominators and use the same fixed three-label macro-F1 and false/missed-covered definitions as Result 1.

| View | Arm | Correct / total | Macro-F1 | False covered | Missed covered | Error point predictions |
| --- | --- | --- | --- | --- | --- | --- |
| Pooled | Candidate08 baseline | 246/294 | 0.700848 | 4 | 11 | 24 |
| Pooled | Candidate09 | 253/294 | 0.566011 | 25 | 7 | 5 |
| Three-repetition ensemble | Candidate08 baseline | 76/98 | 0.660237 | 1 | 4 | 14 |
| Three-repetition ensemble | Candidate09 | 81/98 | 0.525542 | 9 | 3 | 5 |

Candidate08 made 221 provider calls and had five invalid final handler executions. Candidate09 made 190 provider calls and had one invalid final execution (`cyber-report-and-support`, repetition 1). Both arms had zero provider outputs with `finish_reason: length`; all six failed final executions were `AI_OUTPUT_INVALID`. Fewer candidate09 failed jobs yield fewer point errors, but do not compensate for the increase from 4 to 25 false-covered predictions. Candidate09 fails macro-F1, zero-false-covered, complete-valid and no-positive-control-regression gates; only positive-control-label presence passes.

Observation: output validity and raw accuracy improve, while false completion increases and macro-F1 falls against the concurrent comparator. Interpretation: **H2 rejected; do not promote candidate09**. Historical candidate08 from comparison-01 had 10 failed jobs and 7 false-covered predictions; its concurrent rerun has five and four despite temperature zero. Preserve this variation rather than treating historical and concurrent outcomes as identical. No tutor, longitudinal, holdout or hosted persistence acceptance is established.

The added `comparison_02` section in [raw/manifest.json](raw/manifest.json) inventories 129 files, 26,601,505 bytes; inventory SHA-256 `c69ab642e77841c85fde7f5e858c5a871cb8bbe92588d437399c898953539585`, using the previously specified line format. It preserves the original comparison-01 inventory. Frozen file SHA-256 is `15bd1b83b1e5f8af3ec45d8afbe3375c1c0fbd11b828e9ba0cf1e02792687a48`; report SHA-256 is `d3cb52759096fc9d1bf2a15a58195d2ec9e60c381059dc6fd8ef62128d58d677`.

At plan creation: not produced. Completed iteration 1 results are recorded below; downstream tutor evidence remains pending.

### Result 1 — Original frozen-reference diagnostic (H1/RQ1)

- Run status: completed, 126/126 jobs, no receipt reuse; run process exit 0 and original report process exit 0, supplied by the orchestrator. Process success does not mean valid classifier output or passing gates.
- Input: 21 production cases, 98 whole-KP targets, frozen input SHA-256 `f0af11bf69b632455730044ce1ac28348819e745b2b1fc2b9a184459a4d23443`; original distribution 81 no-event, 8 partial, 9 demonstrated.
- Configuration: `comparison-01`, fingerprint `c33f102ee1ad567cba4e871e64cc24f373ee28d813d29191d9066b4cca58715b`; both prompt arms, three repetitions, actual handler with three internal votes, fixed settings recorded above.
- Output and evidence: [original report](raw/comparison-01/report.json), [frozen input/configuration/source bundle](raw/comparison-01/frozen.json), and 126 per-case arm receipts under `raw/comparison-01/{baseline,candidate}/rep{1,2,3}/`. Each receipt retains complete requests, raw responses, parsed events, internal votes, handler outcome, before/after states and timestamps. These paths are the durable input-output pairs.
- Metrics: exact whole-point event accuracy; macro-F1 over the fixed three labels with invalid output retained in the denominator; false covered = predicted demonstrated when reference is not demonstrated; missed covered = reference demonstrated without a demonstrated prediction. Pooled denominators are 98 targets × 3 repetitions. The fixed three-repetition ensemble, rather than pooled F1, is the preregistered F1 gate view.

| Original reference view | Arm | Correct / total | Macro-F1 | False covered | Missed covered | Error point predictions |
| --- | --- | --- | --- | --- | --- | --- |
| Pooled | Baseline | 268/294 | 0.674327 | 20 | 1 | 0 |
| Pooled | Candidate | 222/294 | 0.585970 | 7 | 17 | 46 |
| Three-repetition ensemble | Baseline | 90/98 | 0.700455 | 7 | 0 | 0 |
| Three-repetition ensemble | Candidate | 63/98 | 0.482124 | 2 | 7 | 28 |

Observation: the candidate reduces false coverage but loses correct positive evidence and introduces invalid final outputs. Interpretation: H1's full prediction is not supported; fewer false-covered predictions alone cannot establish improved progress assessment. The original label defect described in Result 2 prevents relying on this reference version for acceptance.

### Result 2 — Corrected-reference sensitivity analysis (H1/RQ1)

- Run status: completed deterministic rescoring, no additional provider calls. [REFERENCE-CORRECTION.md](REFERENCE-CORRECTION.md) changes only `movie-publish-afterwards`, point index 1, from demonstrated understanding to initial signal. The source-only recheck was recorded at `2026-12-08T04:02:36Z`, after execution started and before it completed; the corrected analysis occurred after the run. It is not preregistered.
- Input/configuration: the same frozen requests, same 126 receipts and same predictions as Result 1; corrected reference distribution 81 no-event, 9 partial, 8 demonstrated. Existing nine positive-control case memberships are fixed, but the movie case is now a partial control. Corrected label-vector SHA-256 `457488b85662f34252be7b6f2d82eb58f976e42412a83d921262d76c019b87ec`.
- Output: [corrected report](raw/comparison-01/corrected-report.json), SHA-256 `b5495481ca9fa7d1425e617a7e5859a9a8f7737b2f24956091833cb45a4e9d68`. Metric definitions and input-output pair paths are unchanged from Result 1. The report retains individual receipt hashes, scorer hash, original-report hash, confusion matrices, per-class metrics, repetition scores, two-/three-repetition views and paired regressions.

| Corrected reference view | Arm | Correct / total | Macro-F1 | False covered | Missed covered | Error point predictions |
| --- | --- | --- | --- | --- | --- | --- |
| Pooled | Baseline | 265/294 | 0.645831 | 23 | 1 | 0 |
| Pooled | Candidate | 222/294 | 0.588352 | 7 | 14 | 46 |
| Three-repetition ensemble | Baseline | 89/98 | 0.670556 | 8 | 0 | 0 |
| Three-repetition ensemble | Candidate | 63/98 | 0.483345 | 2 | 6 | 28 |

Observation: corrected scoring preserves the failed verdict. Macro-F1 > 0.90, zero false covered, complete-valid-output and no-positive-control-regression gates all fail; `positive_controls_labeled` alone passes. For example, the `location-photo-check` positive point is baseline-correct but candidate `no_event` in all three repetitions; see `raw/comparison-01/candidate/rep1/location-photo-check.json` and corresponding baseline/rep2/rep3 receipts. Interpretation: revise the prompt and investigate output validity before advancing to broader acceptance. Corrected-reference rescoring reproduces the original report exactly when the original reference is restored, according to the executed scorer self-check.

### Result 3 — Execution validity and evidence inventory (H1/RQ1)

All 126 jobs completed and produced receipts. Baseline made 189 provider calls and had 0 failed final handler executions. Candidate made 217 provider calls including format retries and had 10 failed final handler executions: 8 `AI_OUTPUT_INVALID` and 2 `AI_OUTPUT_TRUNCATED`, all handler HTTP 502. Candidate provider audits contain 175 valid outputs, 38 invalid outputs ending with `stop`, and 4 truncated outputs ending with `length`. Four truncated provider outputs are distinct from two final truncated jobs. The ten failed jobs propagate to 46 pooled point errors; ensemble policy retains errors and produces 28 ensemble point errors. The report's errors are not a count of provider requests.

The raw evidence inventory is [raw/manifest.json](raw/manifest.json): 133 files, 25,228,205 bytes, inventory SHA-256 `e7ad59082b7bf79b1bb2bbbba8df2c0e20bd0adbc0d89353088b217e005c1329`. The hash covers sorted lines of each file's SHA-256, two spaces, decimal byte count, two spaces, relative path, and LF. Scope is the 130 comparison files plus original cases, corrected cases and label specification; disposable test folders and the manifest itself are excluded. The manifest records per-file hashes, local storage location, generation commands and run identifier. Original comparison evidence remains preserved; corrected cases `raw/cases-v2.json` (SHA-256 `c8a6b2bca20c06d95260a4ff2d48831d44c9835307284612b577adcbd603cd3d`) are an explicit future-run input, not a change to this run's frozen input.

Interpretation limits: these are real provider calls on counterfactual revised KPs and historical dialogue, with initially pending state. Database RPC was intercepted and resulting states came from the production reducer. Hosted persistence, full longitudinal learner trajectories, holdout accuracy and normal tutor responses were not measured by this diagnostic.

## Iterations

### Iteration 11 — 2026-12-09T18:52:14.867Z; H11 rejected

- Source commit: `aca43cda70a724da3715f2df8505e2438ef2d938` plus candidate14 patch/plan/review. Changed factor: combined prompt instructions only; unchanged harness and controls.
- Commands32–34: **Executed exactly as planned**, all exit0, supplied by the orchestrator. Working directory and environment match the preregistration. Freeze at 18:51:45.980Z, candidate receipts 18:51:46.354Z–18:52:02.143Z and report at 18:52:14.867Z, all 2026-12-09 UTC. These are artifact times; exact process launch/exit timestamps are Unknown, requiring transcript recovery if needed. Outputs: raw/screen-14/frozen.json, candidate/provider receipts and report.json.
- Result13: 24/27 correct; false2, missed1, error0. Decision: reject because three wrong points and an ordinary-case regression violate the registered gate.
- Actual expenditure: 18 calls, no repairs or uncertain dispatches; 70,578 prompt + 4,228 completion = 74,806 tokens. Cumulative screens12–14: 54 calls. No baseline/judge calls. Dollar cost not measured.
- H11 results address: raw/screen-14/report.json; the global canonical manifest remains unchanged. Raw run location, 45-file/4,726,780-byte inventory, SHA-256 identities, generation commands and complete pair paths are recorded in CANDIDATE-14-RESULTS.md.
- Revision note: stop paid calls in this batch and further semantic-wording tuning. Preserve candidate12 as an unaccepted development artifact; do not promote the rejected fix. A future experiment requires a distinct evidence-grounded repair before expenditure.

### Iteration 10 — 2026-12-09T06:59:38.956Z; H10 rejected

- Hypothesis/question: H10/RQ10. Source base `c532b7bce9f311601bd493a34ea6810169cacc9d` plus `CANDIDATE-13-PATCH.json`, plan/review and unchanged `screen-replay.cjs`. Only the single output-instruction sentence changes relative to candidate12; cases, inventories, references, model/settings and whole-point reducer remain fixed.
- Freeze and run executed `2026-12-09T03:03:49Z`–`03:04:03Z` before session interruption; report executed `2026-12-09T06:59:38.956Z` on resume (Node `v22.12.0`, existing provider config). Exact commands are preserved in the Screen-13 plan above. Independent review cleared before calls; `screen-replay.test.cjs` passes 5/5 tests after resume.
- Freeze created `2026-12-09T03:03:49.111Z`; receipt bounds `2026-12-09T03:03:53.473Z`–`2026-12-09T03:04:03.301Z`; report generated `2026-12-09T06:59:38.956Z`. Frozen fingerprint: `d1ca698720a5a54269bfbba895c050a5211831fd106a0da28468642ab60c85ee`.
- Result: Result12. Decision: **reject**, because `movie-publish-afterwards` point 1 regresses from candidate12's `initial_signal` to `demonstrated_understanding`, despite repairing `location-photo-check` point 1 and preserving `itunes-bare-no` and all three controls. All 18 requests have usage receipts; total tokens 73,839 (36 cumulative requests across candidate12 and candidate13, within the 54-call cap).
- Evidence: `raw/screen-13/`, 45 files, 4,678,551 bytes; inventory SHA-256 `7401a9803d7243e7f04e1fbbd7747239919e5f4564adb002d185198c11db57d7`. Exact hashes and report metadata are in [CANDIDATE-13-RESULTS.md](CANDIDATE-13-RESULTS.md). Result report SHA-256: `08e8b1247f682833a888427991a60793a99a8ffb6761b2a9181d07a8b7738e28`.
- Revision note: historical Screen-13 planned entries remain unchanged; this dated entry records execution and completion after session recovery.

### Iteration 9 — 2026-12-09T02:59:05.534Z; H9 rejected

- Hypothesis/question: H9/RQ9. Source base `f7e5e8aae483a1cd2d697b104bfae25802d00370` plus experiment-local `CANDIDATE-12-PATCH.json`, plan/review and `screen-replay.cjs`/tests. Only the frozen classifier prompt insertion varies; full cases, inventories, references, model/settings and whole-point reducer remain fixed. No runtime component fields were implemented or tested.
- Commands 26–28 executed exactly as planned, each exit 0 reported by the orchestrator; run session `92515`. Working directory: repository root; Node v22.12.0, `login=false`, existing tutor-system/.env/provider configuration. Exact commands are preserved in the H9 plan above. Independent review cleared before calls; orchestrator reports five mechanical tests passed.
- Freeze created `2026-12-09T02:58:21.570Z`; receipt bounds `2026-12-09T02:58:31.918Z`–`2026-12-09T02:58:44.653Z`; report generated `2026-12-09T02:59:05.534Z`. Exact process launch/exit timestamps remain Unknown because they were not captured; recover from the orchestrator execution transcript if required. Frozen fingerprint: `5968ad279d95ab9d640034d7aed2b093f5425d9dbbc860d3084921e25934d446`.
- Result: Result11. Decision: **reject**, because the photo-check target remains incorrect despite two repairs and no regressions. All 18 actual requests have usage receipts; total tokens 72,000. No budget expansion or larger run occurred.
- Evidence: `raw/screen-12/`, 45 files, 4,597,966 bytes; inventory SHA-256 `64af0a5f91d1edb042b27ab8c469dfbfd38f165241dd8fc62c1cf0ffb4d3bcb7`. Exact inventory serialization, absolute location, request/response pairs and report/hash metadata are in [CANDIDATE-12-RESULTS.md](CANDIDATE-12-RESULTS.md). Generation commands: 26–28. Result report SHA-256: `bcfc3d920a36a71a63977d50b537806e12359826bb42c9fbdc4baaf51b485c2a`.
- Revision note: the preregistration's patch representation mismatch was resolved before the independently cleared freeze. Historical planned entries remain unchanged; this dated entry records execution. Iteration9 commit pending; broader correctness and release acceptance remain open.

### Iteration 8 — 2026-12-08T19:47:44Z; H8 rejected

- Hypothesis/question: H8/RQ8. Changed factor is only classifier model identifier, qwen3.5-flash versus qwen3.8-flash. Source base is `b48d0f4ee97a64df685ffc604013166ac0c09495` plus frozen experiment-local `model-replay.cjs`, tests and plan/review artifacts; identical candidate08 prompt bundle, corrected cases, production handler/reducer/scorer and inference settings are recorded in the H8 plan/freeze. No deployed runtime change.
- Commands23–25 executed exactly as preregistered, all exit0 supplied by orchestrator; run session30164, 126 receipts and416 provider calls. Working directory: repository root `/Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/tutor-progress-prompt-repair`; environment Node v22.12.0, `login=false`, existing tutor-system/.env and frozen provider settings. Exact commands remain above.
- Freeze created `2026-12-08T19:36:13.518Z`; receipt bounds `2026-12-08T19:36:22.490Z`–`2026-12-08T19:40:07.138Z`; report generated `2026-12-08T19:41:08.095Z`. These are artifact/receipt times; exact process launch/exit timestamps remain Unknown. Frozen fingerprint is `1bd6a2a7f798fe7b965d89786c73679a42a841c91119ba19b7627bffe5c85b0c`; shared prompt/case hash scopes are recorded in the start analysis and results document.
- Result: Result10. Decision: **reject** because false coverage, positive-control regressions, invalid final outputs and ensemble macro-F1 below threshold persist. The difference between validity gains and semantic false-credit failure remains explicit.
- Raw evidence inventory: `raw/manifest.json` model_01,129 files,43,767,049 bytes, inventory SHA-256 `3f33049be4d562d63224699382ae5415a00c63375b941ef63b80afe3a7c9b3ce`, with the established sorted per-file hash/size/path definition and absolute retrieval address. Generation commands are23–25. No bulk evidence is newly added to tracked source by this entry.
- Prior iteration provenance: Iteration7 committed as `d2815b51b3cb7501453d6e65851af7737cd37555`, supplied by orchestrator and resolved with git. Iteration8 commit pending. All runs are completed; nine H7 semantic metrics remain unresolved without changing H7's decisive rejection. Product correctness, independent unseen coverage, complete production-failure acceptance and release delivery remain unfinished.

### Iteration 7 — 2026-12-08T19:44:42Z; H7 rejected with nine explicit pending metrics

- Hypothesis/question: H7/RQ7. Source base `b48d0f4ee97a64df685ffc604013166ac0c09495` plus frozen tutor-prompt harness/test/plan/review dependencies. Between arms only the literal configured-task section5 replacement in the final composed tutor system message changes. Histories, revised inventory, fixed candidate11 progress, target settings and production adapter remain identical between prompt arms. No runtime prompt source or component fields changed.
- Commands20–22 executed exactly as planned, all exit0 reported by orchestrator. Freeze created `2026-12-08T19:29:35.324Z`; run session `64663`, receipt bounds `2026-12-08T19:29:43.176Z`–`2026-12-08T19:31:42.742Z`, 114 provider calls/valid outputs. Exact process timestamps not captured remain Unknown.
- Additional local grouping command below executed exit0, producing19 contexts/114 UUIDs; exact timestamp not supplied. Working directory is repository root, Node v22.12.0, `login=false`; generation uses the unchanged existing environment, grouping/scoring/tests make no provider calls.

```bash
rtk proxy node evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/group-tutor-review.cjs evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/tutor-prompt-01
rtk proxy node --test evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/tutor-prompt-score.test.cjs
rtk proxy node evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/tutor-prompt-score.cjs de90479e6dec0f2edbc8ebead0ad94d31fb374ff2327f8cd3b312b3d95c5006d
```

- Tests: final ten structural tests pass, independently rechecked in `TUTOR-CANDIDATE-01-SCORER-REVIEW.md`. Scoring initially exited1 with `Judgment source hash mismatch` and wrote no output: judge source identified review-groups bytes while the shared scorer expected parent blind bytes. Wrapper correction verifies both source links before an explicit in-memory reference adaptation; original judgments/shared scorer/frozen generation bytes remain unchanged. Same scoring command then exited0, supplied by orchestrator, producing immutable scored.json. Exact scoring process timestamps are Unknown; observed completed artifact was read before this entry. Preserve failure diagnosis and final input hashes, rather than treating the initial failure as a target-model result.
- Result: Result9. Decision: **reject**; three definite credit and two consolidation regressions violate H7 regardless of nine unresolved metrics. The conditional account-task interpretation remains unresolved in `account-ledger-review.json`; this does not require pretending the overall result is undecidable.
- Evidence inventory: `raw/manifest.json` tutor_prompt_01 lists123 files,19,784,344 bytes, inventory SHA-256 `c4768ea201b4e2608e859f9ef27e021d9e531ddb31bc6fa467eb36381add5a6b`, using the established sorted per-file hash/size/path definition. Includes calibration, input/output receipts, blind/key/groups, judgments, independent ledger review and final scores. Canonical results address remains this manifest with the new run included.
- Revision note: preserve pending judgments and interpretation limits; do not pool tutor04 and this run's absolute metrics or infer classifier improvement. H8 has separate inputs/results and its result entry follows the dedicated commit boundary. Iteration7 commit pending.

### Iteration 6 — 2026-12-08T19:24:54Z; H6 rejected

- Hypothesis/question: H6/RQ6. Prompt identities remain immutable comparison-04 candidate08/candidate11. Exact runtime, inventory, cases/gold and provider identities are in `raw/stateful-01/frozen.json`; its fingerprint is `1dae7a8963d468a8e146116bcf10adbe0e9f4f3507f98f32a743635008c81dec`. A single execution source commit is not exposed as a top-level frozen field; frozen source bytes/hashes are the authoritative identity rather than an inferred later commit.
- Changed files/factors: `stateful-cases.json`, `STATEFUL-PLAN.md`, independent review and `stateful-replay.cjs`/tests add synthetic sequential evaluation with actual carried-forward state, source attribution and failure-dependent skips. Model, two prompt arms, inventories and production reducer remain fixed. Results/log/manifest are evidence artifacts, not runtime fixes.
- Commands 17–19 executed exactly as preregistered, all exit 0 supplied by the orchestrator; run session `81626` produced 78 receipt slots. Working directory remains repository root `/Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/tutor-progress-prompt-repair`; environment Node v22.12.0, `login=false`, existing tutor-system/.env/provider configuration. Exact commands remain above.
- Freeze created `2026-12-08T19:21:22.772Z`, file SHA-256 `dfe4f097e168bcf2fc666111a786aff14d26249cbca82c2ec0ca4e3103ef3783`. First/last receipt bounds `2026-12-08T19:21:33.466Z`–`2026-12-08T19:23:23.482Z`. Report generated `2026-12-08T19:23:51.609Z`, SHA-256 `db4abf3109b7bc22f0d4b88b968d65e9023d39fade4df5182092deab6b707642`. Process launch/exit timestamps remain Unknown; these are observed artifact/receipt timestamps.
- Result: Result 8. Decision: **reject**, because invalidity, dependent skips and incorrect events/resulting states violate H6. No acceptance or release claim.
- Raw manifest stateful_01: 81 files, 22,267,819 bytes, inventory SHA-256 `65259a370ac7daa4a1147331023f317f4c68ba2acc39c06c7c69bc3f4ccd9fc8`; generation Commands 17–19 and absolute evidence location retained. Later iteration commit pending.
- Provenance update: prior tutor Iteration 5 is committed as `6c7b26f1838510f0a43b95a2c2ddbb3a3231421c`, resolved with git after the run; it is not substituted for the stateful run's frozen source identity.

### Iteration 5 — 2026-12-08T19:22:37Z; bounded H5 association supported, tutor diagnostic failed

- Hypothesis/question: H5/RQ5. Source base `42cbcb61ca56acc38abe2c34321f772b93542b01` plus frozen tutor harness/preparation dependencies. Changed evaluation factor: add the normal tutor with generated comparison-04 progress and fixed complete history; between arms only generated progress varies. Source inputs, target settings and frozen fingerprint are recorded in the H5 plan/start analysis.
- Changed files/factors: `tutor-replay.cjs` blind allowlist and preparation dependencies; `group-tutor-review.cjs` local context grouping; `tutor-score.cjs` and mechanical tests add structural validation/arithmetic; frozen rubric/preparation documents define independent semantic review; this log, results document and raw manifest record evidence. Scoring introduces no target calls, runtime prompt change or semantic answer matching.
- Commands 14–16 executed as planned with exit 0, supplied by the orchestrator. Freeze artifact created `2026-12-08T19:08:37.626Z`; run receipt bounds `2026-12-08T19:08:47.784Z`–`2026-12-08T19:10:57.932Z`; 106 new jobs/no reuse. Grouping command recorded in the generation-complete analysis also exited 0. Exact process times remain Unknown where not captured; listed times are artifact/receipt evidence.
- Local scorer/test commands below executed with exit 0 on 2026-12-08, immediately before writer clock observation `2026-12-08T19:21:08Z`; exact process timestamps were not persisted. Working directory: repository root `/Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/tutor-progress-prompt-repair`; environment: Node v22.12.0 and `login=false`, no provider use. Tests produced TAP evidence in the execution transcript: eight tests, eight passes. Scorer output is immutable `raw/tutor-04/scored.json`, with zero unresolved metrics and per-input/scorer hashes.

```bash
rtk proxy node --test evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/tutor-score.test.cjs
rtk proxy node evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/tutor-score.cjs adjudication.json
```

- Results: Result 7. Decision: **support** the bounded H5 association prediction, with causal uncertainty; **reject tutor diagnostic acceptance**. The goal of correct classifier/tutor behavior remains unmet.
- Evidence inventory: manifest `tutor_04` includes 114 files, 9,338,963 bytes and inventory SHA-256 `ec7dc024be61f60b76757ead381814ecf802049d130936867d29bb5ea84373dd`. It includes generation, blind/key/grouping, calibration, original judgments, adjudication and scores, with the existing sorted SHA-256/size/path definition and absolute retrieval location. Iteration commit not yet supplied.
- Revision note: continue independently preregistered H6 stateful diagnosis without changing the failed candidate's acceptance status.

### Iteration 4 — 2026-12-08T19:05:16Z; H4 rejected

- Hypothesis/question: H4/RQ4. Source base: `8c3ff10028f0b1212627e36bf1dc1660a95a2c0d` plus the uncommitted candidate11 insertion in `tutor-system/src/services/learningAnalysisPrompt.ts`. Changed factor: candidate08 restored plus the CURRENT-TURN SCOPE ordering, evidence-anchor and explanation/event-consistency paragraph; exact full-file and declaration hashes are recorded in the audit-clear analysis.
- Commands 11–13 executed exactly as preregistered; all exit 0 supplied by the orchestrator, with 126 completed jobs for session `90589`. Exact commands remain in Execution Commands. Working directory: repository root `/Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/tutor-progress-prompt-repair`; environment: Node v22.12.0, `login=false`, unchanged tutor-system/.env symlink and frozen provider settings.
- Command 11 output/time: `raw/comparison-04/frozen.json`, created `2026-12-08T19:00:41.131Z`, SHA-256 `f04beef2f06663fc2b2d2d77e72215b7a0edaa341dce0ae0b34a09b97e1dfd51`.
- Command 12 output/time: run.json and 126 arm receipts. First job start `2026-12-08T19:00:41.471Z`; last job completion `2026-12-08T19:04:02.002Z`. Run-manifest SHA-256 `9f9316f1f4849859d030ec50f8c5045b6ac847be34fba9ff48b47cc3a6d9cd44`.
- Command 13 output/time: report generated `2026-12-08T19:04:17.867Z`, SHA-256 `1f785a191f5efe194e87fc83f970d1c6c7321fe7fefbf6771d9955b750d74910`. Exact process launch/exit times remain Unknown; listed times are observed artifact/receipt fields.
- Result: Result 6. Decision: **reject**, because false coverage rises from 4 to 18, positive controls regress and all behavioral/validity gates fail despite fewer failed jobs.
- Evidence inventory: `raw/manifest.json` comparison_04 lists 129 files, 27,670,511 bytes, inventory SHA-256 `5ff6c94986c59747438270ddd51712fe35cc3364059f85d48cac4098d56f2d9e`, using the original sorted SHA-256/size/path line definition. Raw generation commands are Commands 11–13; the manifest's absolute location preserves retrieval context.
- Revision note: next normal-tutor diagnostic will use the same comparison-04 statuses, with exact tutor sources/settings frozen before calls. That diagnostic is planned, not a promotion or an acceptance result. Runtime is to remain unchanged until its freeze. This iteration's later commit is not yet supplied.

### Iteration 3 — 2026-12-08T16:11:10Z; local H3 rejected

- Source: `73200c122f9400c127f4b3f6cc38b073ae7c5027` plus uncommitted candidate10 semantic paragraphs in `tutor-system/src/services/learningAnalysisPrompt.ts`. Changed factor: the related contextual/item-specific evidence clarifications in `CANDIDATE-10.md`, with candidate08 output mapping restored. Log/manifest record evidence; no other runtime factor changes between arms are reported.
- Commands 8–10 executed exactly as preregistered, all exit 0 supplied by the orchestrator. Exact shell commands remain above. Working directory/environment unchanged: repository root, Node v22.12.0, existing tutor-system/.env symlink and frozen provider settings.
- Command 8 output/time: `raw/comparison-03/frozen.json`, created `2026-12-08T16:05:50.286Z`.
- Command 9 output/time: run.json plus 126 new receipts. First job start `2026-12-08T16:05:50.584Z`; last completion `2026-12-08T16:10:02.460Z`. Provider receipt bounds `2026-12-08T16:05:50.800Z`–`2026-12-08T16:10:02.459Z`.
- Command 10 output/time: `raw/comparison-03/report.json`, generated `2026-12-08T16:10:33.365Z`. Exact process launch/exit timestamps remain Unknown; recorded times are observed artifact/receipt fields.
- Results: Result 5. Decision: **reject** local H3's joint prediction, because false coverage and invalidity worsen and positive-control preservation fails. Conditional semantic improvement alone is insufficient. Candidate10 is not promoted.
- Revision note: archive candidate10's exact frozen bytes before any next change. This entry does not claim that the runtime was restored, that a next candidate exists, or that release acceptance passed. Iteration commit pending.

### Iteration 2 — 2026-12-08T16:01:01Z; H2 rejected

- Source used: `609027fe3e0f2c8b2ede7a4f16968688891ca4e9` plus the uncommitted candidate09 output-paragraph edit in `tutor-system/src/services/learningAnalysisPrompt.ts`. Exact runtime bytes and both prompts are archived in comparison-02 frozen.json; comparator candidate08 comes from `34877bdc745f5623c984decbb1b53a2d5f1659d6`.
- Changed factors/files: only the runtime prompt's final output paragraph changes between arms, as specified in `CANDIDATE-09.md`; cases-v2 corrected labels apply equally. The log, raw manifest and `COMPARISON-02.md` record the outcome. No mid-run changes are reported.
- Commands: 5–7 executed exactly as preregistered; all exit 0, supplied by the orchestrator. Their exact commands are preserved above. Working directory and environment remain the repository root, Node v22.12.0 and existing tutor-system/.env symlink recorded for H2; model/configuration are frozen unchanged.
- Command 5 timestamp/output: frozen `created_at` `2026-12-08T15:57:00.579Z`, `raw/comparison-02/frozen.json`.
- Command 6 timestamp/output: first job starts `2026-12-08T15:57:00.875Z`; last job completes `2026-12-08T15:59:58.409Z`. Provider attempt bounds are `2026-12-08T15:57:01.088Z` to `2026-12-08T15:59:58.408Z`; output is run.json and 126 receipts, all newly produced.
- Command 7 timestamp/output: report `generated_at` `2026-12-08T16:00:15.076Z`, `raw/comparison-02/report.json`. These artifact and receipt timestamps are not process-launch/exit timestamps; exact process times remain Unknown and would require the orchestrator transcript.
- Results: Result 4. Decision: **reject**. Reduced invalidity meets only part of H2; false coverage rises, positive-control regressions remain, and every behavioral/validity gate fails. Candidate09 is not promoted.
- Revision note: preserve frozen candidate09 for review before any runtime restoration or further candidate. Restoring candidate08 or editing a next candidate is not claimed as completed by this log entry. The iteration commit will be recorded when supplied.

### Iteration 1 — 2026-12-08 completed comparison and corrected scoring

- Recorded: 2026-12-08T15:54:39Z. Hypothesis: H1; research question: RQ1.
- Source revision used: base `34877bdc745f5623c984decbb1b53a2d5f1659d6` plus then-uncommitted experiment files. The frozen source manifest identifies exact executed bytes, including `replay.cjs` SHA-256 `ca250addb4ad26db07c3efaf1e21951a60250f0c72219c48fbf97e3ad226bfb0`; this base commit alone is not a complete executable-source identity. The later commit containing this iteration is not yet known.
- Changed files/factors: experiment-local `replay.cjs`, `replay.test.cjs`, `cases.json`, `PLAN.md` and prepared `raw/cases.json` establish the bounded paired harness and reviewed dataset; the causal comparison changes only the prompt literal between baseline and candidate while revised KPs, requests and provider settings remain fixed. `rescore.cjs` and `REFERENCE-CORRECTION.md` introduce the disclosed post-run evaluation-label correction only. `RESULTS.md`, this log and the raw manifest record outcomes. Experiment-local `tutor-replay.cjs` and its tests prepare later evaluation and did not generate these classifier results.
- Commands: executed receipts for planned Commands 1–3 and additional Command 4 below. Results: 1–3 above.
- Decision: **revise**. The candidate lowers false coverage but fails all four behavioral/validity acceptance gates, including positive-control preservation, under both reference versions. H1 is not accepted.
- Revision note: preserve original frozen evidence and score versions; use corrected references explicitly in any next iteration. Separate semantic prompt repair from output-format validity and avoid attributing a reference correction to model improvement. Broader ecological, holdout, stateful, tutor and release gates remain open.

### Completed command receipts for Iteration 1

These append the executed facts to the earlier planned commands without changing their historical status at planning time. All commands use repository root `/Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/tutor-progress-prompt-repair`, Node `v22.12.0`, and provider configuration loaded from the existing `tutor-system/.env` symlink to `/Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram/tutor-system/.env`. Secret values are not recorded. The frozen endpoint/settings above apply to execution; scoring is local and makes no provider requests.

#### Command 1 execution — freeze inputs and runtime

- Status: Executed exactly as planned; exit 0, reported by the orchestrator.
- Timestamp evidence: frozen artifact `created_at` is `2026-12-08T03:59:43.838Z`; exact process start/end were not captured and are Unknown, recoverable only from the orchestrator's original execution transcript. Artifact creation is not a process-start claim.
- Output: `raw/comparison-01/frozen.json`, SHA-256 `1af9f1d9fa66d45420266382b4b5e0cec2008aac96d0b98c3d33e701419232b4`.

```bash
rtk proxy node evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/replay.cjs freeze --cases evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/cases.json --out evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/comparison-01/frozen.json --classifier-model qwen3.5-flash --tutor-model qwen3.8-flash --baseline-ref 63d01e5a1f8899193bb129812888627cc3904a04
```

#### Command 2 execution — paired real classifier calls

- Status: Executed exactly as planned; exit 0, 126 completed jobs and no reuse, supplied by the orchestrator for session `84663`.
- Timestamp evidence: first job `started_at` `2026-12-08T03:59:52.566Z`; last job `completed_at` `2026-12-08T04:03:10.865Z`. First/last provider attempt timestamps are `2026-12-08T03:59:52.858Z` and `2026-12-08T04:03:10.864Z`. Exact process launch/exit timestamps are Unknown; these are observed receipt bounds.
- Output: `raw/comparison-01/run.json` and 63 receipts per arm under `baseline/` and `candidate/`; run-manifest SHA-256 `35fd468f95b30718eb0375ab158e70241e303be2ddf6bbc693a860cb2110beaf`.

```bash
rtk proxy node evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/replay.cjs run --frozen evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/comparison-01/frozen.json --reps 3 --num-workers 2
```

#### Command 3 execution — original reference report

- Status: Executed exactly as planned; exit 0, supplied by the orchestrator.
- Timestamp evidence: report `generated_at` `2026-12-08T04:03:27.660Z`; exact process start/end are Unknown and are not inferred from artifact time.
- Output: `raw/comparison-01/report.json`, SHA-256 `b31bfb21d27afe9cf2486256fec15b31c8ac5e4869bc2ebab1d5c8f997dca0ab`; missing receipts `[]`, diagnostic gate false.

```bash
rtk proxy node evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/replay.cjs report --frozen evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/comparison-01/frozen.json --out evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/comparison-01/report.json
```

#### Command 4 — corrected-reference sensitivity report and scorer self-check

- Status: Executed; both commands exit 0, supplied by the scoring agent.
- Timestamp: scoring agent reports approximately `2026-12-08T15:50Z`–`2026-12-08T15:52Z`; exact process timestamps were not persisted and remain Unknown. The deterministic corrected report intentionally contains no inferred generation time.
- Purpose: score the same immutable predictions with the single adjudicated reference correction and verify reproduction of original scores. Source: `rescore.cjs`, SHA-256 `10dc84b4b3c1abb776f8c68e938c82f9c0d662088e2898e3367bc11b6717c1e9`.
- Outputs: `raw/comparison-01/corrected-report.json`, `raw/cases-v2.json`, and executed `--test` checks reported in [RESULTS.md](RESULTS.md). Provider calls: 0.

```bash
rtk node evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/rescore.cjs
rtk node evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/rescore.cjs --test
```

## Corrections And Deviations

### 2026-12-08T21:22:34Z — Movie explanation correction and recovered prior model evidence

The orchestrator's earlier conversational explanation incorrectly merged approximate-time disclosure with publication timing into one movie KP. The configured movie inventory separates those dimensions. This corrects the explanation only: no reference label, configured requirement or prior prediction is changed. Candidate12 addresses the actual distinct consequence boundary described in its plan.

The recovered [October15 qwen3.8 model comparison](../../refinement-20261014/qwen38-model-comparison-20261015.md) already documented aggregate classification gains with remaining invalid quotations/identifiers and semantic regressions; benchmark acceptance failed. The December H8 result is not a new discovery of general model superiority. Reuse saved December qwen3.8 predictions for H9; this correction does not repeat the earlier comparison or pool its different prompts, inputs and evaluator settings with current scores.

### 2026-12-08T16:11:10Z — Candidate10 hash scope correction

The H3 plan labeled `4e8e103fc873422fef67d91608eb6e8aecc4e470e394093bfb0d07f6c55f3e3a` as a prompt-literal hash. Frozen sources show this is the SHA-256 of the **entire learningAnalysisPrompt.ts source file**. The system-prompt declaration SHA-256 is `d280c415dd75cb7fb3a0d45673fcef2f80ad9d342c89fb3668493e600ad33234`, supplied by the orchestrator and recorded in CANDIDATE-10-REVIEW.md. Preserve the earlier statement as a corrected provenance error; this changes hash interpretation, not executed bytes, predictions or scores.

### 2026-12-08T16:01:01Z — Comparison-02 results address

Prior canonical index [RESULTS.md](RESULTS.md) remains the comparison-01 report. Canonical address is now [raw/manifest.json](raw/manifest.json), with a separate comparison-02 inventory and [COMPARISON-02.md](COMPARISON-02.md). All historical score versions, source snapshots and reference corrections remain preserved.

### 2026-12-08T15:54:39Z — Completed-run provenance and reference correction

The previous canonical address `raw/comparison-01/` remains the original raw evidence location. The canonical index is now [RESULTS.md](RESULTS.md), with per-file provenance in [raw/manifest.json](raw/manifest.json). Earlier pending statements remain readable as historical records. The provider environment reference previously marked Unknown is now supplied and recorded in the completed command receipts.

The source-only movie reference correction was recorded during the run at `2026-12-08T04:02:36Z`; the corrected report was produced after completion without new provider calls. It changes the evaluator label and associated future-input reason, not the original frozen input, requests, provider responses, prompt, model, token budget or scoring formulas. Original and corrected scores are separately retained above. This correction changes baseline pooled correctness by three and reference-covered support by three pooled predictions; candidate correctness stays fixed because those three final executions were invalid. The correction does not resolve the candidate's failed gates.

### 2026-12-08T02:39:57Z — Authorized evaluator model substitution

The intended Claude Opus 5.5 evaluator is replaced by GPT-6 Astra under explicit user authorization. Independent whole-KP labeling remains pending. Record the actual labeling agents, effort, blinding, adjudication procedure and label hashes when supplied; these details are currently Unknown. The substitution changes the evaluator, not the qwen3.5-flash classifier under test. Preserve this evaluator identity in subsequent reports rather than attributing the labels to Opus.

## Analysis Notes

### 2026-12-08T19:36:41Z — H8 audit cleared and model-only run started

The orchestrator reports model audit clear, Command23 freeze exit0 and Command24 running exactly as preregistered in session `30164`. The writer verified frozen `created_at` `2026-12-08T19:36:13.518Z` and fingerprint `1bd6a2a7f798fe7b965d89786c73679a42a841c91119ba19b7627bffe5c85b0c`. Both model arms share prompt-bundle hash `2ba3b0cf88c7a0726ec06ec83d8ed3761102f4b04cc678fd11d0e075e826d976`; frozen cases hash is `442387799124b4e2839f6d1e7fe99f8501c19b322216a67ce87c97c1ea999e90`, distinct from the original cases-v2 file hash `c8a6b2bca20c06d95260a4ff2d48831d44c9835307284612b577adcbd603cd3d`. These hashes identify different serialization scopes. Command25, final exit status, receipt bounds and model results remain pending. The accumulating evidence address is `raw/model-01/`; canonical manifest inventory will follow completion.

H7 semantic review is separately pending. A possible difference between the new judge's cumulative ledger and tutor-04's ledger for account-safe-check requires independent review before final H7 scoring. Earlier results remain immutable; cross-run absolute metric changes cannot be attributed to the prompt when evaluator interpretation differs. This concern does not alter the separately frozen model-only experiment.

### 2026-12-08T19:33:18Z — H7 generation complete and scorer review resolved

The orchestrator reports Commands 20–22 completed exactly as planned with exit 0; run session `64663` produced 114 jobs. The writer inspected all receipts: 57 initial provider calls and 57 valid outputs per arm, with zero repairs or target errors. Coverage is 114 generated slots plus 12 reconstruction slots, total 126. Frozen artifact created `2026-12-08T19:29:35.324Z`, fingerprint `bc8321c82941041fef7ef94163e598b9ffda61867151b259efd4b2accec6735d`. First/last job receipt bounds are `2026-12-08T19:29:43.176Z`–`2026-12-08T19:31:42.742Z`; exact process times remain Unknown. Working directory/environment remain those in Commands 20–22. Target rubric results are not yet available.

The local grouping helper was generalized to accept a raw-directory argument and optional boolean `available`, preserving the original blind allowlist otherwise. The orchestrator reports grouping completed with 19 contexts and 114 UUIDs; exact executed command/time receipt was not supplied here and remains to be recorded with Iteration 7. This derived representation does not change frozen generation inputs.

Separate `tutor-prompt-score.cjs` and structural tests were added, preserving original scorer/generation artifacts. Review identified two mechanical holes: judge-error statuses on valid outputs could fail to block H7 support, and grouped error metadata was not compared with blind input. Both are repaired: all applicable statuses outside pass/fail block semantic completeness; every grouped error must match the blind row. Nine structural tests pass, and independent recheck clears the scorer in [TUTOR-CANDIDATE-01-SCORER-REVIEW.md](TUTOR-CANDIDATE-01-SCORER-REVIEW.md). These tests use structural fixtures, not wording assertions or model accuracy judgments. The independently calibrated judge is assessing all generated outputs; no H7 verdict or acceptance claim is recorded yet.

### 2026-12-08T19:27:25Z — H7 independent judge calibration passed

The orchestrator independently compared the new delegated judge's withheld-example responses in `raw/tutor-prompt-calibration.json` with the unchanged rubric annotations. All applicable judgments and the prior-learning/acknowledgment boundary rationale match: positive case passes all, negative case fails all, boundary case passes credit/consolidation and continuation is not applicable. Independent calibration passed before production-output scoring.

The boundary fixture's inapplicable metric carries a `missing` status placeholder; `applicable=false` is authoritative and must count as not applicable, not missing or failure. Actual-output judges are instructed to use null for inapplicable status. Preserve this calibration artifact and discrepancy rather than rewriting it. This is a structural representation note, not a semantic rule change. Target generation has not begun; mechanical harness review remains pending. Calibration is not measured tutor accuracy.

### 2026-12-08T19:22:37Z — H6 independently cleared and stateful run started

The orchestrator reports independent review clear, Command 17 freeze exit 0 and Command 18 executing exactly as planned in session `81626`, with two workers. Supplied frozen fingerprint is `1dae7a8963d468a8e146116bcf10adbe0e9f4f3507f98f32a743635008c81dec`. Source/runtime/settings are unchanged. Completed results and exact receipt bounds remain pending; no H6 verdict is recorded. This start does not alter Result 7 or the failed classifier/tutor acceptance decisions.

### 2026-12-08T19:12:06Z — Tutor generation complete; semantic judgments pending

The orchestrator reports Command 15 completed exactly as planned with exit 0, 106 new jobs and no reuse; Command 16 also completed as planned with exit 0. The writer inspected all 106 tutor receipts: baseline has 49/49 valid outputs from 49 provider calls, candidate has 57/57 valid outputs from 57 provider calls, and neither arm has a target validity error. First observed job start is `2026-12-08T19:08:47.784Z`; last completion is `2026-12-08T19:10:57.932Z`. These receipt bounds do not supply exact process launch/exit times. Working directory/environment remain repository root, Node v22.12.0, `login=false` and the unchanged provider configuration. Full requests, responses, parsed envelopes and timing remain in `raw/tutor-04/{baseline,candidate}/rep*/`.

Observed coverage is 106 valid generated outputs / 126 planned slots: 12 reconstruction gaps and eight baseline classifier-invalid gaps. These are source gaps, not tutor output failures. The blind manifest reports 114 reconstructible slots, eight missing among them, and the separate 12 reconstruction-gap slots; no gap is removed from the overall denominator. The candidate's failed cyberbullying classifier job lies within the already counted reconstruction gap and is not double-counted.

`raw/tutor-04/blind.json` SHA-256 is `0373bf5a3782c67a0d53ee0bc677018e22d12ecc9be0044a65d20da5a0bd3026`; separate key SHA-256 is `6c2836bcaab68b95243a53687b3359391d2ba28374dcc7b5bca0b29d021bebad`. The orchestrator then ran the following additional local command, exit 0, to group the same allowlisted blind inputs into 19 contexts with 106 responses. It introduces no target calls or generation-source change; exact process timestamp is Unknown, recoverable from the orchestrator transcript. Output `raw/tutor-04/review-groups.json` SHA-256 is `42a203436f1684a59ff04e3e9221cc453ec9fc72fae831ea919cf0b5b806d570`; its `source_sha256` matches the blind package. The grouping preserves the omission of snapshot expected labels.

```bash
rtk proxy node evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/group-tutor-review.cjs
```

The independently calibrated delegated reviewer is now assessing all 106 outputs through `raw/tutor-04/review-groups.json`. No semantic judgment results, TD metric scores or H5 decision are recorded yet. Syntactic validity is not tutor correctness. The full tutor iteration and final raw manifest inventory await frozen judgments and coverage-aware analysis.

### 2026-12-08T19:09:08Z — Tutor-04 started and independent calibration passed

The orchestrator reports Command 14 frozen and Command 15 running exactly as preregistered in session `95679`. The writer inspected `raw/tutor-04/frozen.json`: created `2026-12-08T19:08:37.626Z`, fingerprint `526c73c2348c9b41053a96486ac9916dde986e346c9596e97a1d2eb96a1489a4`, with 106 executable jobs. Coverage remains 126 slots: 12 cyberbullying reconstruction gaps and eight additional baseline classifier-invalid slots are retained. The 19 phishing contexts are represented; 106 is eligible job count, not a completed-response count. Exact process start/exit timestamps and completed execution exit statuses remain pending; completed receipts will supply their observable bounds. Working directory/environment remain those in Commands 14–16. Command 16 is still planned.

Independent delegated GPT-6 Astra reviewer `/root/tutor_judge` produced [raw/tutor-calibration.json](raw/tutor-calibration.json) with withheld expected annotations. Its recorded model identity is supplied by delegation, not separately introspected. Endpoint and temperature are not applicable recorded API parameters for this delegated review and remain unspecified. The orchestrator independently compared the raw judgments with the frozen annotated examples: CAL-P passes all three metrics, CAL-N fails all three, and CAL-B passes credit/consolidation with continuation not applicable. The boundary rationale correctly preserves prior learner demonstration after a later acknowledgment. **Independent calibration passed** before actual-output semantic scoring. The raw artifact's pending-comparison statement records the reviewer's earlier state; this dated entry records the later comparison outcome without changing frozen preparation documents.

This calibration establishes the preregistered scoring prerequisite on three synthetic examples; it does not measure production tutor accuracy or complete H5. Target generation and actual-output judgments remain pending. The accumulating tutor evidence address is [raw/tutor-04/](raw/tutor-04/); the canonical raw manifest will require a tutor inventory when generation completes.

No execution observations yet. The plan identifies a prompt comparison under fixed revised KPs; any later inventory, gold, input, model or handler change must be recorded as a changed factor before interpreting differences.

### 2026-12-08T19:01:35Z — H4 audit cleared and comparison-04 started

[CANDIDATE-11-REVIEW.md](CANDIDATE-11-REVIEW.md) records independent audit **clear** for the exact current-turn-scope candidate and bounded diagnostic. Candidate11's complete runtime file SHA-256 is `9dae3b0f300058ba4dc8f1ee4f6fb5c05c60e2d4319921d5f4afadb6a171d9ff`; its system-prompt declaration SHA-256 is `e704266d5cc9310917e9e1adf7d7c6a36fc1b826a2d8fae7b23425b34a362ed5`. These are distinct hash scopes. The audit confirms that removing the insertion reproduces candidate08 byte-for-byte, and retains the disclosed combined change to ordering, current evidence anchors and explanation/event consistency. It does not establish the candidate's empirical correctness.

The orchestrator reports that the frozen comparison is now running in session `90589` under the exact planned Commands 11 and 12 above. The writer inspected `raw/comparison-04/frozen.json`: its `created_at` is `2026-12-08T19:00:41.131Z` and its fingerprint is `0cdd374789a8596517cc5d4e8de1f819703c00be6697aec8f45b0d6ecce2dcfc`, matching the supplied identity. The source base is Iteration 3 commit `8c3ff10028f0b1212627e36bf1dc1660a95a2c0d` plus the candidate11 prompt change. Working directory remains the repository root stated above; environment remains Node v22.12.0, `login=false`, the existing tutor-system/.env symlink and frozen provider settings. Exact process start/exit timestamps and completed exit statuses are not yet supplied; the frozen artifact timestamp is not a process-start claim. Completed command receipts and Iteration 4 await the orchestrator's completion evidence. Command 13 remains planned.

The accumulating evidence location is [raw/comparison-04/](raw/comparison-04/); the canonical [raw/manifest.json](raw/manifest.json) currently indexes completed comparisons 01–03 and will need its comparison-04 inventory after execution. No metric or H4 verdict is recorded here. The objective remains correct classifier assessments and resulting normal-tutor behavior: the unchanged diagnostic gates and subsequent ecological, unseen-case, stateful, tutor and release checks remain open.

### 2026-12-08T03:12:40Z — Pre-call specification and supporting verification

[PLAN.md](PLAN.md) now resolves the baseline and scoring definitions that were Unknown at plan creation. Baseline source is `63d01e5a1f8899193bb129812888627cc3904a04`; only that source's system-prompt literal replaces the candidate literal, with both arms using the same current runtime and evidence-message builders. Twenty-one production cases spanning all seven revised inventories have been prepared; independent labeling review is still ongoing. No live experiment calls have run.

For the pending-state diagnostic, the fixed macro-F1 class set is `no_event`, `initial_signal`, `demonstrated_understanding`. Required partition: `production_regression`, including positive controls. Report confusion matrices, per-class precision/recall/F1, macro-F1, false/missed covered and resulting-status accuracy using the production reducer. Zero-denominator scores are zero; disclose unsupported classes. Unexpected predictions and missing/invalid final outputs remain failures in the denominator.

Report each repetition, pooled results, and fixed two-/three-member ensembles across repetitions 1/2 and 1/2/3. Ties abstain and count as missed reference labels. These ensembles are distinct from each handler call's internal three votes, which remain separately recorded diagnostics. Strict gates are macro-F1 > 0.90, zero false covered across **all** cases, no baseline-correct positive-control regression, and no missing/invalid final outputs. This clarifies the initial plan's known-failure coverage wording before observing results; it does not relax a threshold.

Supporting checks reported by the orchestrator: 15/15 prompt/transition Jest checks passed and 4/4 mixed harness tests passed. Four legacy refinement tests are blocked by missing original `output/prompt-only-coverage-20261207/summary-reference.json`, despite a local link to historical refinement artifacts. Those four are not counted as passes. Exact check commands, timestamps and output logs were not supplied for a formal execution record; recover them from the orchestrator's execution evidence when recording an iteration. These supporting checks do not complete the diagnostic or final acceptance gates.

Three independent agents temporarily received 503 errors. At the user's request, the orchestrator retried by resuming the same agents without changing their models. Labeling/review remains pending; an availability retry is not an experiment result or evaluator substitution. The earlier historical notes and pending statuses are retained as recorded; this entry supplies the current pre-call specification.

### 2026-12-08T04:00:44Z — Frozen diagnostic started after independent review

The orchestrator reports that Command 1 completed exactly as planned, followed by Command 2 with three repetitions and two workers. The frozen artifact records its creation at `2026-12-08T03:59:43.838Z`, source base `34877bdc745f5623c984decbb1b53a2d5f1659d6`, and fingerprint `c33f102ee1ad567cba4e871e64cc24f373ee28d813d29191d9066b4cca58715b`. This artifact timestamp is not an inferred process start time. Execution working directory is the repository root stated for Commands 1 and 2; Node is `v22.12.0`. The run is ongoing in orchestrator session `84663`; exit status and exact process start time are not yet supplied. Formal completed-command and iteration records await the execution receipts and results.

The frozen input is `raw/cases.json`, SHA-256 `f0af11bf69b632455730044ce1ac28348819e745b2b1fc2b9a184459a4d23443`: 21 cases and 98 whole-KP targets. [REVIEW.md](REVIEW.md) clears this first diagnostic and records 9 passing harness tests using mocked provider responses. It confirms 81 `no_event`, 8 `initial_signal` and 9 `demonstrated_understanding` reference labels; nine positive controls span the seven inventories. The review identifies no remaining pre-run blocker. Its exact test execution timestamp and persisted process output remain Unknown; recover them from the reviewer if needed for a formal command record.

The real experiment uses `qwen3.5-flash` with the actual classifier handler, temperature 0, max_tokens 2400, thinking disabled, JSON output, three internal votes and at most two format attempts. Frozen transport settings are one transport attempt and a 90,000 ms timeout against `https://dashscope-intl.aliyuncs.com/compatible-mode/v1`. The provider credential/environment-file reference remains Unknown pending the orchestrator's execution evidence. `qwen3.8-flash` is frozen for later tutor work; this run is the classifier comparison. Baseline source remains `63d01e5a1f8899193bb129812888627cc3904a04`. The independently checked prompt-literal SHA-256 values are baseline `7947df7f80cba5046dde8b3c849496ea64ba88fb22293256b2e2e7fe2933cf31` and candidate `618e4cbe17bb42d237201f90078e2d73b500a02a0efac8da2edff2d15877a2fd`.

The review clarifies that the macro-F1 acceptance threshold applies to the fixed three-repetition ensemble in each required partition. Individual repetitions, pooled predictions and the two-repetition ensemble are reported separately; an ensemble pass would not show that each standalone handler execution exceeded 0.90. This distinction must remain explicit when interpreting H1/RQ1. No score, acceptance decision or hypothesis verdict is recorded at this stage.

The canonical evidence address changes from `Not produced` to `raw/comparison-01/`, which contains [frozen.json](raw/comparison-01/frozen.json), [run.json](raw/comparison-01/run.json) and accumulating arm receipts. Historical statements above describe their recorded times; labeling and review are now complete for this diagnostic, while model execution and scoring remain in progress.

## Next Research Directions

### 2026-12-09 — Input presentation question after H11 rejection

Candidate12 retained both false-credit repairs but missed the contextual photo answer; candidates13/14 recovered that answer while losing other correct judgments. The root's offline inspection confirms actual requests already include the preceding question and learner history, so a missing-input cause is not established. An input-adjacency proposal is untested, not preregistered or authorized. The 26/27, 26/27, 24/27 sequence is a plateau with unstable controls. Stop paid calls in this batch. Before future expenditure, identify and justify a distinct repair using saved evidence; hold full inputs, references and settings fixed, then evaluate all27 decisions and ordinary-control stability. No specific next factor is selected yet.

Interpretation correction, 2026-12-09T18:53:09Z: the earlier candidate13 narrative saying saved calls “isolate why” the movie regression occurred overstates the evidence. The observed prompt difference and explanations support a hypothesis, not causal proof. Preserve the original record; candidate14's failed combination further cautions against that inference.

### Direction 8: Combine context-first proposition reconstruction with explicit component mapping from area_text

- Motivating evidence: H9 (candidate12) passed `itunes-bare-no` and `movie-publish-afterwards` but missed `location-photo-check`; H10 (candidate13) repaired `location-photo-check` via context-first reconstruction + category rule, but regressed `movie-publish-afterwards` by deleting the explicit instruction to name minimal requirements from `area_text` and map each required component to an owned quote.
- Question: does prepending candidate13's context-first proposition and category guidance while **restoring** candidate12's explicit component-by-component `area_text` mapping sentence achieve 27/27 across the six-case screen with zero regressions?
- Factor to change: candidate14 output-instruction paragraph only, keeping candidate12's `EVIDENCE BOUNDARIES` insertion, cases, references, settings and saved baseline fixed.
- Evaluation: separately preregistered and independently reviewed six-case screen, 18 initial/36 maximum calls, no new baseline/judge calls; only if 27/27 passes, proceed to full 21-case / sequential validation.

### Direction 7: Recover the remaining contextual answer without losing the two repairs

- Motivating evidence: H9 repairs two false-credit targets but all three photo-check votes still miss the contextual learner answer; the three controls and every baseline-correct point are preserved.
- Question: does reconstructing the contextual answer and citing earlier learner-owned evidence in the explanation before mapping requirements repair this remaining decision?
- Factor to change: candidate13 explanation instruction, retaining candidate12's evidence-boundary insertion. Hold the same six complete cases, references, settings and saved baseline fixed.
- Evaluation: a separately preregistered and independently reviewed six-case screen, 18 initial/36 maximum calls, no new baseline/judge API calls; require every target correct, valid outputs and zero baseline-correct regression. No broader study follows automatically.
- Priority: next bounded repair; proposed only, not executed by this entry.

### Direction 6: Separate semantic false credit from formal response validity

- Motivating evidence: H8 reduces failed final jobs from11 to2 while false coverage rises from7 to10; H7 has definite credit/closure regressions despite valid outputs. This rules out treating improved JSON validity or average accuracy as the product fix.
- Question: which remaining whole-point evidence decisions and tutor attribution/continuity rules explain the observed false credit, and can a bounded repair preserve ordinary correct completion?
- Factor to change: not yet selected; inspect the retained paired semantic failures before preregistering another change. Hold reviewed inputs, whole-point references, ordinary controls and strict acceptance gates fixed when comparing a repair. Any runtime component-field design would be a new factor; evaluator ledgers in this experiment do not implement it.
- Evaluation: paired semantic and validity outcomes with every error retained, followed by sequential, independent unseen, complete production-failure and normal-tutor acceptance. Keep the nine disputed H7 judgments separate; resolving them cannot erase its already definite regressions.
- Priority: next evidence-led diagnosis. No additional run, runtime adoption or release is claimed by this research direction.

### Direction 5: Do the observed classifier errors affect the normal tutor's response?

- Motivating evidence: comparison-04 reduces failed jobs but increases false coverage to 18, leaving the classifier correctness gate failed; classifier receipts alone do not show downstream tutor behavior.
- Proposed question: how does the normal tutor respond to the retained comparison-04 progress states, especially false covered and missed covered items?
- Factor to change: evaluation context, adding a separately frozen tutor-response diagnostic. Hold comparison-04 inputs, classifier outputs/statuses and runtime fixed until that freeze; disclose tutor model, prompt, selection and judgment procedure before execution.
- Evaluation: actual tutor input-output pairs and source-grounded judgments of progression, unsupported completion and ordinary valid completion. A diagnostic can locate errors without granting candidate11 promotion or replacing the open sequential, holdout and release gates.
- Priority: next diagnostic, planned by the orchestrator; commands and results not yet supplied.

### Direction 4: Can validity improve without losing candidate10's conditional semantic gains?

- Motivating evidence: candidate10 reduces conditional semantic errors to 26/239 but raises failed jobs to 11/63, false coverage to nine and loses positive controls. Differing valid subsets limit the conditional comparison.
- Proposed question: which remaining semantic and output-validity failure mechanisms account for the full-denominator regression, and can a bounded revision improve both jointly?
- Factor to change: not yet selected; first inspect paired failed receipts and component-evidence decisions. Hold corrected data, model/settings, handler, scoring and a concurrent candidate08 comparator constant in any subsequent preregistered test.
- Evaluation: report matched-valid-subset diagnostics alongside unchanged all-output gates, false coverage, positive-control preservation and invalidity; follow with broader stateful/tutor/holdout acceptance only after gates pass.
- Priority: next investigation. No new repair or run is authorized by this research-direction record alone.

### Direction 3: Can compact output retain explicit evidence sufficiency without increasing false completion?

- Motivating evidence: H2 lowered invalid final jobs from five to one but raised pooled false coverage from four to 25. This distinguishes output validity from assessment quality; it does not identify which changed output clause caused the regression.
- Proposed question: can a separately specified prompt retain short valid output while explicitly assessing each item's required learner-owned evidence and preserving contextual positive controls?
- Factor to change: one bounded evidence-sufficiency/output formulation after reviewing comparison-02 receipts; freeze the exact change before calls. Hold corrected cases, KPs, handler, model, budget, repetitions and scorer constant.
- Evaluation: concurrent candidate08 comparator, all strict diagnostic gates, false/missed coverage, provider validity and paired positive controls; broader tutor/stateful evaluation only after diagnostic acceptance.
- Priority: next prompt investigation. Candidate09 remains rejected; this direction is not an accepted repair.

### Direction 2: Can a shorter output instruction prevent invalid responses without changing evidence judgments?

- Motivating evidence: Result 3 finds 38 invalid and 4 truncated candidate provider outputs, yielding 10 failed final jobs; baseline has no invalid final jobs under the same token budget. This does not isolate explanation length as the cause.
- Proposed question: does an output-instruction-only candidate reduce invalid final executions while preserving or improving corrected-reference point judgments against candidate08?
- Factor to change: output explanation and exact evidence-ID instructions in one separately frozen prompt revision. This is a post-hoc research direction, not a demonstrated remedy or H1 support.
- Factors to hold constant: corrected 21-case input, revised KPs, semantic evidence rules, handler, qwen3.5-flash, token limit, temperature, transport, internal votes, repetitions and score definitions.
- Evaluation: paired real calls, final-invalid and provider truncation counts, corrected-reference macro-F1, false/missed covered, paired positive-control regressions, and unchanged strict gates. Freeze the exact proposal and commands before execution; no such new run is recorded here.
- Priority: first follow-up, to distinguish output-format failure from semantic assessment failure.

### Direction 1: Does measured classifier correctness yield usable progress in normal tutor trajectories?

- Motivating evidence: unresolved scope boundary of the planned diagnostic; initial pending snapshots do not establish stateful or tutor behavior.
- Factor to change: evaluation context, from bounded historical cases to ecological and stateful tutor journeys after diagnostic results justify advancement.
- Factors to hold constant: selected prompt artifact, revised curriculum, model and handler settings, and frozen interpretation of learner-owned evidence.
- Evaluation: full ecological, holdout, stateful and tutor gates, including false completion and preservation of ordinary valid completion. Exact gates must be specified before that evaluation.
- Priority: high after the paired diagnostic; necessary before acceptance, not evidence of success already obtained.
