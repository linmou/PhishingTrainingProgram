# Tutor and learning-progress repair experiments

Intent: show the current product verdict, the evidence behind it, and the remaining work without treating completed experiments as a released fix.

Updated: 2026-12-09. Documentation baseline: `9e50cf3b`. Worktree branch: `fix/tutor-progress-prompt-repair`.

**The product issue is not fixed. No evaluated candidate passes the complete diagnostic gate, and nothing from this experiment has been deployed.** The runtime classifier source in this experimental branch contains failed candidate11; its presence in a commit is not promotion approval. PR132 candidate08 remains the reference for subsequent classifier comparisons.

After the user's overfitting concern, the [gate revision](EVALUATION-GATE-REVISION.md) retires the perfect six-case/individual-vote rule as a universal release veto. Original preregistered verdicts remain intact. The attribution-only candidate was evaluated more broadly and failed the 21-case production-derived diagnostic. A paired six-case synthetic diagnostic met its narrow continuation criterion but showed no improvement over candidate08. Combined validation did not pass; no candidate is accepted or deployed.

## Completed evidence

| Experiment | Main finding | Record |
| --- | --- | --- |
| Production prompt → PR132 candidate08 | False coverage falls, but correct contextual credit and output reliability regress. | [Comparison 01](RESULTS.md) |
| Shorter output instructions, candidate09 | Better validity accompanies substantially more false coverage. | [Comparison 02](COMPARISON-02.md) |
| Context/item rules, candidate10 | Extra semantic instructions do not pass the gate. | [Comparison 03](COMPARISON-03.md) |
| Current-turn scope, candidate11 | Better validity does not establish semantic correctness. | [Comparison 04](COMPARISON-04.md) |
| Normal tutor with generated classifier progress | All 106 outputs valid; 49 matched pairs have three combined improvements and three regressions. | [Tutor diagnostic](TUTOR-DIAGNOSTIC-RESULTS.md) |
| Sequential classifier progression | Correct states 127/183 → 132/183; early under-credit persists into later turns, and failed calls block dependencies. | [Stateful diagnostic](STATEFUL-RESULTS.md) |
| Tutor configured-task correction | Three definite credit regressions reject the candidate, independently of an unresolved conditional-task interpretation. | [Tutor correction](TUTOR-CANDIDATE-01-RESULTS.md) |
| Classifier model 3.5 → 3.8, same candidate08 prompt | Correct judgments 217/294 → 268/294; failed turns 11 → 2, but false coverage 7 → 10. | [Model diagnostic](MODEL-DIAGNOSTIC-RESULTS.md) |
| Bounded evidence-boundary repair, candidate12 | 24/27 → 26/27; both false-credit targets corrected, photo answer still under-credited. 18 new calls. | [Candidate12](CANDIDATE-12-RESULTS.md) |
| Context-first summary, candidate13 | 26/27; photo answer recovered, movie false credit returned. 18 new calls. | [Candidate13](CANDIDATE-13-RESULTS.md) |
| Combined context/requirement summary, candidate14 | 24/27; photo answer recovered, both false credits and one control error remain. 18 new calls. | [Candidate14](CANDIDATE-14-RESULTS.md) |
| AutoSciLab explicit evidence-check comparison | Attribution-only27/27 twice versus baseline24/27 twice; individual false credits remain. Requirements-only and combined25/27. Six queries,108 calls; no acceptance. | [AutoSciLab results](autoscilab-01/RESULTS.md) |
| AutoSciLab structured evidence/consistency |25/27 and24/27, each4 individual false credits. Evidence-schema valid3/18 and6/18.36calls; neither accepted. | [Successor summary](autoscilab-02/SUMMARY.json), [independent review](autoscilab-02/RESULTS-REVIEW.md) |
| AutoSciLab learner-requirement input labels |23/27 with4 format-error judgments in one photo case; all23 available majority judgments correct, but1 individual movie false credit remains.19calls including1repair,100requestedworkers. | [Input-label summary](autoscilab-03/SUMMARY.json) |
| AutoSciLab plain output consistency |26/27, one false Covered and three individual false-credit votes;18 calls. | [Summary](autoscilab-04/SUMMARY.json) |
| AutoSciLab generic observation contrast |24/27, two false Covered, one missed Covered and four individual false-credit votes;18 calls. | [Summary](autoscilab-05/SUMMARY.json) |
| Broader frozen attribution-only diagnostic |82/98 final judgments, macro F1 0.679 versus saved candidate08 92/98 and 0.824; nine errors in two cases.67 calls; continuation failed. | [Summary](broader-attribution-01/SUMMARY.json), [log](broader-attribution-01/experiment_log.md) |
| Fresh paired synthetic-case diagnostic |Both candidate08 and attribution-only scored27/28, macro F1 0.926, zero errors; same initial-signal miss.36 calls; narrow continuation passed but no gain. | [Summary](holdout-attribution-01/SUMMARY.json), [log](holdout-attribution-01/experiment_log.md) |

For human review, generate the local [HTML progress page](progress-review.html) with `rtk proxy node build-progress-review.cjs` from this directory. The overview leads with the north star (complete journeys with correct credit, persistence and tutor behavior), its three metric branches, current results, hypotheses, research progress and recorded usage. Detailed learner dialogue, targets, reference reasons and votes remain expandable below the overview. The north star is explicitly unmeasured until complete candidate acceptance journeys supply its numerator and denominator; isolated classifier scores do not fill it.

The GPT-6 Sol logging agent maintains the generator. Rebuild it after recording each result or new plan; it discovers later `autoscilab-*` plans and summaries automatically. The page shows its build/source timestamps and distinguishes a saved snapshot from live execution. A completed batch04 raw report can supply a provisional result before its final summary appears. Usage counts numeric new-call rows once, excluding historical comparator rows and unrecorded work. The generated page embeds local private evidence and stays ignored. The latest planned successor appears in the monitor with its evidence link; a missing summary is shown as pending, without asserting that a process is running.

The separate [plain-English glossary](glossary.html) defines learning-credit, evaluation, research-design and release terms with examples. It supports text search, topic filters and direct links to individual definitions; the monitor links to common terms at the top. Keep definitions aligned when adding unfamiliar experiment terminology, and keep run-specific scores in the evidence records.

The rows describe distinct comparisons, not a common pooled benchmark. Each record identifies its fixed factors, changed factor, repetitions, missing/error denominators and exact artifacts. The model comparison's 294 denominator is 98 KP judgments across three repetitions per arm; it is not 294 learners. Tutor rows measure response behavior, not learner improvement.

## What is established

The classifier has both semantic errors and output-contract failures. Improving formatting or average accuracy alone does not make progress correct. Actual sequential replay demonstrates how an early error can persist even when later no-change events are correct. Normal tutor responses can prematurely consolidate or repeat already demonstrated material; changing supplied classifier progress alone did not produce a net paired improvement in the evaluated sample.

Seven revised KPs have no Behavior task, while the tutor prompt and parts of its specification assume two tasks universally. The tested correction addresses a real conflict but did not pass its no-regression test. A separate ambiguity concerns an account-safety conditional action when the learner has not expressed ongoing worry. Nine tutor metric judgments remain unresolved; independent review preserves that uncertainty, and definite regressions elsewhere already reject the candidate. Previous and current judge ledgers must not be pooled as if interchangeable.

Whole-KP coverage remains the classifier LLM's semantic decision. No Edge/SQL component aggregation was introduced. Structured per-KP evidence ledgers were implemented for independent evaluation, not as new runtime classifier fields. Runtime component-level judgments have not been implemented or tested by these iterations.

## Next repair and acceptance

The user subsequently authorized a bounded [AutoSciLab intervention comparison](autoscilab-01/PLAN.md). It holds the six-case panel and model fixed while comparing explicit evidence attribution, requirement checking and their combination. Its [independent audit](autoscilab-01/REVIEW.md) and [run log](autoscilab-01/experiment_log.md) distinguish development evidence from product acceptance. The batch is capped at seven queries and126 provider requests including repairs, with enough budget reserved before each fresh query to avoid deliberate truncation.

The broader diagnostic stopped the prompt-only attribution candidate from advancing: macro F1 and output reliability regressed on the complete 21-case production-derived panel. Inspect the retained photo and cyber-report-support failures and semantic errors before choosing any correction. The paired synthetic result does not offset that production-derived failure. Keep the fixed ordinary-control sample and the [revised gate](EVALUATION-GATE-REVISION.md); no further prompt variant was launched after these diagnostics.

The three bounded follow-ups reused saved baselines and made 54 target requests total, with no new baseline or semantic-judge API calls. Combining their prompt instructions did not preserve the individual corrections. Saved actual requests contain the preceding tutor question and learner history, so missing context has not been demonstrated as an implementation defect. Further sentence combinations are not an evidence-backed use of the limited budget. All three candidates remain unaccepted; none changes deployed prompts or credit computation.

Before release, still required: correct the broader production failures and ordinary controls, three independent generations per case across required partitions, sequential progression, normal tutor behavior, resolved relevant specification interpretations, runtime revised-KP integration, hosted persistence verification, and staging/merge/production acceptance. The two cyber tutor contexts lack reconstructible room configuration. A valid covered movie control also remains missing after the reference correction. None of these gaps is a passing result.

## Provenance and review

The user authorized GPT-6 Astra to replace Claude Opus 5.5 for independent labeling/review. Target models are separately identified in each run. Historical production dialogue is replayed counterfactually against revised KPs; synthetic stateful cases are explicitly labeled and are not pristine holdouts. Tutor inputs retain normal histories and complete inventories without a teacher-selected missing-task hint.

Independent audits caught and resolved request-fidelity/reporting issues and scorer error handling. The final tutor scorer verifies the hash chain from blind input to grouped review input to immutable judgments; its source-reference adapter changes no semantic label. All failed responses and dependent skips remain explicit. Mechanical tests use mocked provider responses to test real local adapters/reducers; accuracy claims come only from recorded real provider runs and semantic review.

See [experiment_log.md](experiment_log.md) for preregistration, commands, hypotheses and iteration records. Full private requests, responses, intermediate votes and hashes are retained in ignored `raw/`; compact tracked reports link their manifests. No hosted database writes or production acceptance checks have been performed in these iterations.
