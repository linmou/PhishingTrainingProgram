# Intent

Record the approved privacy-curriculum comparison, exact execution, evidence and limits so this diagnostic can be reproduced without confusing it with production acceptance.

# Experiment: Privacy KP edge cases

## Metadata

- Log status: superseded plan; never executed
- Created: 2026-12-07T10:48:30Z
- Updated: 2026-12-07T10:48:30Z
- Author or agent: Codex
- Repository: `/Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/tutor-classifier-agreement`
- Initial source commit: `a867ae7f4e58936677d69c31208e846ec9bd09fb`, plus owner-approved uncommitted curriculum/design and new experiment files.
- Working directory: `/Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/tutor-classifier-agreement/evals/promptfoo/tutor-classifier-agreement/2026-12-07-privacy-kp-edge-cases`
- Results address: Not produced

2026-12-07 status correction: all execution commands below remain unexecuted. The later all-scenario production review superseded this plan's privacy curriculum and expected labels. No model experiment has tested the latest `KNOWLEDGE-POINT-REVISIONS.json`; HTML/browser and artifact checks are not model evaluation. The original proposal below is retained for provenance and requires redesign before execution.

## Research Questions

### RQ1: Does the approved privacy KP revision allow a live Qwen model to distinguish nearby behavior evidence on scripted edge cases?

- Origin: Derived from [the prior experiment log](../2026-12-07-kp-overlap-cooperation/experiment_log.md).
- Prior result motivating this question: the original K-arm screening was inconclusive on its primary disagreement measure. Subsequent owner decisions refined 13 privacy KPs to distinguish content, precision, publication timing, recipients, account protection and recovery; these revised requirements have not yet been evaluated.
- Answer criterion: compare original and revised definitions on the same 18 scripted learner answers, with three generations per arm/case, independently reviewed expected labels, complete scheduled denominators and retained raw responses. Report whether the revised definitions meet the diagnostic H1 signal and expose failures without claiming product acceptance or learner benefit.

## Hypotheses

### H1 (addresses RQ1): The revised definitions distinguish nearby privacy behaviors on these scripted cases.

- Expected observation: revised three-member classification accuracy exceeds 90%, every scenario reaches at least 80%, and accuracy on cases whose expected label is unchanged does not regress against the original arm.
- Rejection observation: any of those descriptive checks fails. An unresolved integrity/evaluation failure makes interpretation incomplete rather than establishing model failure.
- Status: preregistered. This is a fixed-batch diagnostic signal, not a product acceptance threshold or an assertion of generalization.

## Experiment Design

- Independent factor changed: original versus revised KP definitions, including titles, task assignments and constructive behavior requirements. Changed-label cases reflect different curricula and must not be described as baseline errors merely for following the original requirements.
- Factors held constant: case text, common evidence-classification prompt, specified KP number, provider/model and generation settings, three repetitions per cell. The prompt is a diagnostic prompt, not the production classifier or tutor prompt.
- Data or inputs: [cases.json](cases.json), 18 author-scripted synthetic learner answers, six each for Location Sharing, Movie Meetup and Contact Information Exposure; original catalog in `tutor-system/src/services/detectionTemplates.ts`; revised definitions in [PRIVACY-KP-REVISION.md](../2026-12-07-kp-overlap-cooperation/PRIVACY-KP-REVISION.md). Expected labels are proposed by the author and undergo independent review before calls. Owner label calibration is pending. No real children or simulated learner conversations are used.
- Planned configuration: Qwen3.8-flash; temperature 0; maximum 700 output tokens; thinking disabled; JSON output; one transport attempt; 90-second timeout; planned concurrency 4, configurable via `--num-workers`. Reuse the project runner and credentials/settings documented in `tutor-system/.env.example`; no fallback provider or model. Actual endpoint/runtime and source hashes will be recorded in the frozen manifest without secrets.
- Evaluation method: classify only demonstration of the target KP's Behavior task as `none`, `partial` or `full`. Full requires each distinct required action, while listed channels/examples are alternatives. Equivalent wording counts; unstated knowledge and bare agreement do not. A later explicit contradiction defeats full demonstration. Observations are not separately scored as missing behavior. Accuracy includes errors as incorrect; report macro F1, confusion matrices, class support, per-scenario and per-repetition metrics, first-two consensus and three-member majority. Disagreement/error in two-member consensus is unresolved; any unavailable member or no majority in three-member aggregation is unresolved. Same-label cases form a regression slice. All expected and observed labels remain visible.
- Stopping rule: one fixed batch of 18 × 2 × 3 = 108 scheduled generations; preserve failed calls as failures and do not substitute favorable retries. Resume only under the same frozen fingerprint, skipping completed calls. No iterative prompt optimization in this request.
- Known confounders and limits: small author-selected development set, no ecological or eligible unseen-holdout partition, owner label calibration pending, altered curriculum definitions, common diagnostic prompt rather than product prompts, and potentially correlated repetitions. Do not infer statistical significance, production tutor–classifier reliability, question quality, whole-post safety or learning gain.
- Coverage: audience-only versus precision-only answers; positive controls; bare agreement; timing versus precision; bare channel without recipient evidence; public content versus recipients; blocking versus code protection; incomplete recovery; and later contradiction. Before execution, freeze source texts, cases, expected labels, prompt, settings and runner hashes. Arm/case IDs, expected labels and design evidence-boundary explanations are excluded from model inputs.

## Execution Commands

All commands below use the metadata working directory. Planned environment: Node.js and the existing project runner; OAI configuration in `tutor-system/.env` or inherited environment, using names documented in `tutor-system/.env.example`. Runtime version, exact endpoint and dependency hashes are to be captured at freeze time.

### Command 1: Freeze the comparison

- Status: Planned
- Timestamp: Not executed
- Working directory: as recorded in Metadata
- Environment: planned environment above
- Exit status: Not executed
- Output or log: Not executed; planned `raw/frozen.json`

```bash
rtk proxy node run.cjs freeze
```

### Command 2: Run the scheduled live model calls

- Status: Planned
- Timestamp: Not executed
- Working directory: as recorded in Metadata
- Environment: planned environment above
- Exit status: Not executed
- Output or log: Not executed; planned `raw/jobs/*.json`

```bash
rtk proxy node run.cjs run --num-workers 4
```

### Command 3: Summarize and render the comparison

- Status: Planned
- Timestamp: Not executed
- Working directory: as recorded in Metadata
- Environment: planned environment above
- Exit status: Not executed
- Output or log: Not executed; planned `summary.json`, `evidence-manifest.json`, `report.html`

```bash
rtk proxy node run.cjs report
```

## Results

Not produced. The planned HTML will display full before/after KPs, actual responses, expected/observed labels, filters and interpretation limits. No live result is available at this entry.

## Iterations

Not produced.

## Corrections And Deviations

None at plan creation. Independent review may require pre-call corrections; preserve them as dated entries before freezing.

## Analysis Notes

The curriculum is grounded in the approved tutoring constitution 1.1, P1/P2 and H1, through the adjacent revision document. Its content has already been reviewed, so this set is development material. The current task is a curriculum-interpretation demonstration, not a production release.

## Next Research Directions

### Direction 1: Do the distinct KP boundaries survive realistic dialogue context?

- Motivating evidence: approved curriculum changes remain unevaluated, while earlier K-arm screening did not establish reliable reduction in disagreement.
- Factor to change: after this diagnostic, introduce realistic multi-turn context and product request construction.
- Factors to hold constant: approved KP definitions and their explicitly calibrated evidence rules.
- Evaluation: compare production-shaped classification and tutor progression on separately prepared dialogue cases, retaining errors and independent labels; claim neither generalization nor learning gain from this initial batch.
- Priority: high after this fixed diagnostic and owner calibration, because it addresses the largest scope gap.
