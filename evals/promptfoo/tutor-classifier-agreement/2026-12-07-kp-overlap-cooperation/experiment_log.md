# Intent

Record the question, execution, evidence, and follow-up needed to interpret and reproduce one experiment.

# Experiment: Tutor–classifier agreement via knowledge-point de-overlap and call cooperation

## Metadata

- Log status: Q1/H4 and Q2/H5 both fail their preregistered acceptance gates; question-design factor stopped after two revisions; both comparisons and postblind fidelity audits complete, evidence indexed; no candidate accepted; holdout unopened
- Created: 2026-12-07T03:30-05:00
- Updated: 2026-12-07T10:31:53Z
- Author or agent: Claude Opus 5.5 (orchestrator); harness by Codex; reviewer and gold labelers Claude Opus
- Repository: /Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/tutor-classifier-agreement (branch auto-experiment/tutor-classifier-agreement)
- Initial source commit: 63d01e5a1f8899193bb129812888627cc3904a04
- Working directory: evals/promptfoo/tutor-classifier-agreement/2026-12-07-kp-overlap-cooperation
- Results address: experiment_log.md#results (index of Layer A, Layer B and focused-question results; Q1 compact summary: results/question-q1-dev-01-summary.json)

## Research Questions

### RQ1: In November 2026 production phishing rooms the tutor LLM consolidated while the learning-status classifier still had knowledge points (KPs) open (19 disputed targets in 10 rooms). Can re-expressing KPs so each idea belongs to exactly one KP (meaning unchanged), and changing how the two LLM calls cooperate (what learning state the tutor receives and how it must use it), reduce these disagreements while each call stays at least as accurate against independent gold labels and no AI behavior spec is violated?

- Origin: New question
- Prior result motivating this question: Not applicable
- Answer criterion: A candidate is accepted when consolidation disputes (D1, per consolidation) fall and both-right agreement rises with paired room-level bootstrap 95% CIs excluding zero; tutor and classifier unit-level false/missed credit are not worse (CI does not show worsening); the 3 tutor-right disputed targets (Account_alanna KP4, Account_Georgia KP4, Movie_Georgia KP1) keep the tutor's correct credit; existing tutor-behavior and learning-progress-analyzer suites do not regress; KP meaning-unit invariance passes and every clause move is approved by the owner; the result holds on the frozen Layer B holdout.

### RQ2: Does a more specific question elicit the missing action meaning from a knowledgeable simulated learner, with unchanged KPs, without supplying the answer or falsely correcting an already safe answer?

- Origin: Derived from [this experiment log](experiment_log.md), Results 7–8 and Iteration 2. The development batch left H3 untested because it lacked an isolated Q arm; label-based stopping also censored 13 learner replies. The user explicitly authorized continuing experiments independently of KP review.
- Answer criterion: in target-known profiles, Q1 increases the joint scheduled-probe success rate by at least 15 percentage points with an exploratory context-cluster interval excluding zero, and no additional observed answer disclosure, false correction or unsafe advice. This is mechanism screening, not product acceptance or proof of noninferiority.
- Plan source commit: `645793b0209722ee281d44ce2b3e528da372ae8f` plus new uncommitted QUESTION-PROBE.md, question-probe-cases.json, arms/question-q1.json and probe tooling under construction. No live probe calls have run at this entry; independent design review is pending.
- New probe results address: Not produced. Intended local evidence root: raw/question-probe/question-q1-dev-01/. The metadata's canonical Layer B summary remains valid for existing results.

## Hypotheses

### H1 (addresses RQ1): K (KP de-overlap): removing clauses duplicated across KPs (Location 'trusted audience' in KP3 and KP4; Movie 'private chat/trusted audience' in KP3 and KP4; Account 'open the official app yourself' in KP4 and KP5) reduces off-target crediting disputes.

- Expected observation: On Layer A replay, D1 attributed to the off-target-answer cause falls (CI excludes zero) with no worsening of tutor or classifier unit-level accuracy.
- Rejection observation: D1 for off-target causes does not fall, or falls only together with worse unit-level accuracy, or must-keep cases are lost.
- Status: preregistered

### H2 (addresses RQ1): C (cooperation): presenting learning state to the tutor so open KPs and their missing components are explicit (without making status binding) reduces disputes caused by the tutor crediting its own teaching or bare acknowledgments.

- Expected observation: On Layer A replay, D1 attributed to the own-teaching/acknowledgment cause falls and both-right agreement rises, with tutor false credit falling and must-keep overrides retained.
- Rejection observation: D1 falls only through more both-wrong agreement, through stalling (missed consolidation rises), or by losing must-keep tutor overrides.
- Status: preregistered

### H3 (addresses RQ1): Q (questioning): narrower scaffolding questions that fix the remaining dimension (e.g. 'if she still posts publicly…') elicit on-target answers from knowledgeable learners.

- Expected observation: In Layer B simulated sessions with knowledgeable personas, the share of learner answers labeled on-target for the asked KP rises without T01.1 violations.
- Rejection observation: No rise in on-target answers, or questions that state or presuppose the remedy.
- Status: preregistered

### H4 (addresses RQ2; continuation of H3, design alias H3-Q1)

- Prediction: replacing the question-design sentence with Q1 improves the joint probability of a target-focused, answer-preserving question and an independent demonstration of the missing target meaning by a knowledgeable simulated learner, without rejecting an already safe answer or adding unsafe advice.
- Expected observation: at least +15 percentage points in primary target-known scheduled-probe success, exploratory 95% interval excluding zero, and no additional observed disclosure, false-correction or unsafe-advice failures.
- Rejection observation: Q1 fails any of those gates. Inspect blind-coded failure categories before at most one distinct Q2 revision; stop the factor after two failed revisions.
- Status: preregistered for the new fixed-horizon probe. H3's earlier whole-session study remains untested; H4 is its narrower mechanism continuation, not retroactive confirmation.

### H5 (addresses RQ2; Q2 follow-up to H4)

- Prediction: the combined specificity and explicit answer-preservation instruction improves independent target elicitation by at least 15 percentage points over a fresh baseline, without additional observed answer supply, false correction or unsafe advice.
- Expected observation: target-known scheduled-probe joint success improves by at least +15 percentage points, the same exploratory 95% interval excludes zero on the positive side, and observed guard events do not increase.
- Rejection observation: any gate fails. This is the second and final bounded development revision for the question-design factor; stop that factor after a second failure. A successful result still requires new-context confirmation.
- Status: preregistered for Q2 before its live calls, after observing Q1's Result 9. This hypothesis is a prospective follow-up motivated by Q1; it was not preregistered before Q1. It tests the combined instruction against baseline and does not isolate the incremental effect of answer preservation relative to Q1.

## Experiment Design

- Independent factor changed: One factor per iteration: K (KP texts per scenario), C (tutor learning-state presentation/usage), Q (questioning; Layer B only). Baseline = November canonical KP texts and production progress format.
- Factors held constant: Same production code paths (tutor: aiService + ecologicalTutorCall + activeTutorAgentPrompt; classifier: assessment-api analyzeMessage with learningAnalysisPrompt, 3 trials, majority vote, applyLearningEvent); same model qwen3.8-flash for tutor and classifier; same frozen inputs; 3 repetitions per arm; classifier prompt not edited; no tutor-derived inputs to the classifier; no status-binding rule.
- Data or inputs: Layer A: raw/production-nov-phishing.json (26 November phishing rooms, SHA-256 5d3d7368e9f20f84e5c12b805cd939ec51795b1b9af438a6a12d364faef4de74, generated by export-production.sql; development scope Location Sharing 7 rooms, Movie Meetup 6, Account Security 4 = 128 learner messages). Gold: two blind Claude Opus labelers per transcript with third-party adjudication, per meaning unit (meaning-units.json), guide gold-labeling-guide.md; owner calibration sample covering the 19 disputed targets. Layer B: frozen lay-language persona cards P1–P5 (knowledgeable-terse, one-remedy, partial, misconception, minimal) with a simulator model distinct from tutor and labelers.
- Evaluation method: Metrics per DESIGN.md: D1 consolidation disputes per consolidation and by diagnosed cause; tutor false/missed credit and classifier false/missed coverage at unit level under both AND and OR KP logic; agreement split into both-right/both-wrong/tutor-only/classifier-only; missed consolidation, turns to consolidation, truncation; paired room-level bootstrap 95% CIs (10,000 resamples). Layer A fidelity: replayed baseline must match production consolidation decisions at >=70% of production consolidation points, else Layer A is diagnostic only.
- Stopping rule: Stop a factor after two distinct failed revisions, or after acceptance on Layer A plus the Layer B holdout. Expand to iTunes, Phone and Nintendo scenarios only after Location/Movie/Account pass, with the same evidence.
- Known confounders: Layer A history is fixed (learner answers were given to production questions, so Q cannot be tested there); production tutor prompt is reconstructed, not logged; gold labelers are LLMs (mitigated by owner calibration); personas derive from the same November learners (mitigated by frozen cards and an out-of-dev holdout scenario); the classifier is being changed in a parallel Codex session (structured-knowledge-coverage), so results are tied to the classifier source hash recorded per run.

### Focused question probe plan — 2026-12-07T10:02:59Z (RQ2, H4)

- Independent factor: one tutor question-design sentence, exact replacement in arms/question-q1.json. Baseline asks for the configured Behavior task if its meaning is missing; Q1 asks about the specific missing dimension, names its subject without supplying/presupposing the choice, and preserves an already safe answer.
- Controls: unchanged baseline KP text and meaning-unit mappings; identical visible prefixes, progress labels, common teacher-selected task fixture, tutor model/settings and remaining instructions. The selected-task premise isolates question generation; it is not an implemented production planner. There is no classifier call or whole-KP completion gate, so this probe does not depend on owner AND/OR decisions.
- Inputs: question-probe-cases.json, six contexts (Location general-place wording/photo inspection; Movie omitting exact place/posting after departure; Account information to inspect/further help). Each has explicit target-known and adjacent-only knowledge cards. The cards and selector premise are shared across arms. These are synthetic knowledge assumptions, not real children or demonstrated learning.
- Allocation/horizon: 6 contexts × 2 profiles × 3 independent repetitions × 2 arms = 72 scheduled probes. Exactly one tutor response and one learner reply per valid probe; every valid tutor response is delivered once regardless of instruction label. Errors remain in scheduled denominators. No label-based early stopping.
- Models/configuration: tutor qwen3.8-flash through existing production adapter/settings; simulator deepseek-v4.1-flash, temperature 0.9, max_tokens 300, thinking off, existing transport timeout, one transport attempt. Existing environment configuration supplies credentials; full calls/responses, frozen source/input hashes, metadata and errors are retained under raw/question-probe/.
- Evaluation: two independent GPT-6 Astra judges see shuffled opaque transcripts, without arm, profile, status or tutor reason; a third adjudicates disagreements. Blind coding records target focus, preservation of the answer for the learner, false correction of the prior safe answer, explicit target/other/no-unit demonstration, unsafe advice, and visible-action/label agreement. Contextual short answers count; agreement with an answer supplied by the tutor is not independent evidence. Profile adherence is checked against frozen cards only after blind labels are fixed.
- Primary: target-known scheduled probes with a focused, answer-preserving question followed by independent target demonstration, without false correction or unsafe advice. Errors/nonquestions fail. Report every component. Adjacent-only is a control for unsupported knowledge or answer supply, not a learning outcome.
- Uncertainty: per-context paired differences and 10,000 two-stage bootstrap resamples of contexts and repetition pairs. Matching indices holds context fixed, not stochastic trajectories. Six contexts make the interval exploratory; no noninferiority claim follows from observing no added harms.
- Stopping/confirmation: await tooling checks and independent design review before calls. If Q1 fails, allow at most one distinct Q2 revision with a new frozen comparison and fresh baseline, preserving Q1 evidence. Stop after two failed revisions. A promising result requires new-context confirmation and later integrated tutoring journeys; the existing holdout remains untouched.
- Known limitations: explicit profiles and selected-task fixtures simplify production behavior; short-horizon elicitation does not establish learning gain, whole-KP correctness, planning quality or session reliability. Evaluator model family shares the constructor's family as already documented. Read QUESTION-PROBE.md for the complete preregistered mechanism design.

### Q2 follow-up plan — 2026-12-07T10:18:02Z (RQ2, H5)

- Origin: derived from [this experiment log, Result 9](experiment_log.md#result-9-q1-specificity-alone-does-not-meet-the-independent-elicitation-gate). Baseline/Q1 already focus on the target in 17/18 and 18/18 target-known probes, but supply the target answer in 10/18 and 9/18; Q1 fails the primary gate. This motivates testing whether an explicit answer-preservation instruction changes the measured failure pattern.
- Factor to change: Q2 retains the original baseline sentence and appends exactly: “Ask one open question about the missing dimension, such as wording, timing, audience, or a check. Name only the topic to decide; leave the safety action for the learner to supply. Do not include a model answer, example rewrite, suggested action, or a menu containing the correct choice.” This is a specificity-plus-answer-preservation bundle versus baseline.
- Controls and inputs: identical six contexts, two knowledge profiles, three repetitions, common selected-task fixtures, baseline KP text and meaning units; same tutor/simulator settings, one-response/one-reply horizon, blind rubric and two independent judges, guard metrics and bootstrap procedure as Q1. Generate 72 new probes using a fresh baseline and Q2; historical Q1 samples are not reused as the control. Keep all scheduled probes in denominators.
- Evaluation and answer criterion: the same joint primary outcome for target-known profiles, at least +15 percentage points and a positive exploratory 95% interval; no additional observed answer-supply, false-correction or unsafe-advice events. Adjacent-only profiles remain a control for unsupported knowledge. Profile fidelity is evaluated separately after blind labels are fixed. The common rubric distinguishes failed independent elicitation from permitted tutor explanation.
- Stopping rule: this is the one remaining distinct revision allowed after Q1. If H5 fails any gate, stop the question-design factor; success requires fresh-context confirmation and later integrated tutoring journeys. The existing holdout remains untouched.
- Known confounders and limits: instruction changes combine specificity with answer preservation, so a positive result cannot separate those effects. Synthetic profiles and the common task-selector premise simplify production. Six development contexts and reused case design limit generalization; judges share the constructor's model family. Zero observed guard events cannot establish noninferiority. Q1's postblind fidelity audit is still pending at this plan entry.
- Artifacts: planned `arms/question-q2.json`, `QUESTION-PROBE-Q2.md`, and `raw/question-probe/question-q2-dev-01/`; Q2 results not produced. The overall log's existing results address remains valid for completed earlier branches. Source commit for Q2 execution will be recorded from the actual freeze; do not infer it from Q1's base.

## Execution Commands

### Command 1: Export November phishing rooms read-only from production

- Status: Executed
- Timestamp: 2026-12-07T03:05
- Working directory: evals/promptfoo/tutor-classifier-agreement/2026-12-07-kp-overlap-cooperation
- Environment: PGPASSWORD from main checkout root .env (not tracked)
- Exit status: 0
- Output or log: raw/production-nov-phishing.json (git-ignored; 1,777,418 bytes; 26 rooms, 397 messages, 176 tutor decisions, 137 classifier updates, 121 items)

```bash
PGGSSENCMODE=disable PGHOST=aws-0-us-east-2.pooler.supabase.com PGPORT=5432 PGUSER=postgres.zgbufaxooqxeabewktzd PGDATABASE=postgres PGSSLMODE=require psql -X -q -t -A -v ON_ERROR_STOP=1 -f export-production.sql -o raw/production-nov-phishing.json
```

### Command 2: Render blind transcripts for gold labeling

- Status: Executed
- Timestamp: 2026-12-07T03:20
- Working directory: evals/promptfoo/tutor-classifier-agreement/2026-12-07-kp-overlap-cooperation
- Environment: system python3
- Exit status: 0
- Output or log: raw/gold/transcripts/ (17 rooms, 128 learner messages)

```bash
python3 render-transcripts.py
```

### Command 3: Freeze and run baseline Layer A replay

- Status: Planned
- Timestamp: Not executed
- Working directory: Not executed
- Environment: Not executed
- Exit status: Not executed
- Output or log: Not executed

```bash
node replay.cjs freeze --arm arms/baseline.json --out raw/runs/baseline-r1/frozen.json && node replay.cjs run --frozen raw/runs/baseline-r1/frozen.json --reps 3 --num-workers 16 && node replay.cjs report --run raw/runs/baseline-r1
```

### Command 4: Gold labeling (two blind labelers, adjudication, freeze)

- Status: Executed
- Timestamp: 2026-12-07T04:10-05:00
- Working directory: evals/promptfoo/tutor-classifier-agreement/2026-12-07-kp-overlap-cooperation
- Environment: Claude Opus subagents A and B (blind, guide gold-labeling-guide.md), adjudicator C; system python3
- Exit status: 0
- Output or log: raw/gold/labels-A/, raw/gold/labels-B/, raw/gold/adjudication.json (SHA-256 26cc47c8…9960), raw/gold/gold.json (SHA-256 46fcb38e5941906474dbb8bfb18a4336b4e8f240f894fa59b566b561942ec15a), results/gold-interrater.json

```bash
python3 merge-gold.py compare
python3 merge-gold.py finalize
```

### Command 5: Baseline Layer A replay (executed as planned in Command 3, with one harness fix)

- Status: Modified during execution
- Planned command: Command 3
- Reason: before the run, replay.cjs was changed so assessment answers (messages with assessment_id, 12 in the export) are not sent to the classifier, matching production; the Codex-built harness had classified them.
- Timestamp: 2026-12-07T04:25-05:00
- Working directory: evals/promptfoo/tutor-classifier-agreement/2026-12-07-kp-overlap-cooperation
- Environment: node v24 (tutor-system/node_modules symlinked to the structured-knowledge-coverage worktree, identical package-lock); OAI_API_KEY/OAI_BASE_URL from tutor-system/.env; model qwen3.8-flash for tutor (T 0.3, max_tokens 600) and classifier (T 0, max_tokens 2400, 3 trials, majority vote)
- Exit status: 0
- Output or log: raw/runs/baseline-r1/ (frozen.json fingerprint in results/baseline-r1-summary.json), results/baseline-r1-summary.json, results/baseline-r1-scores.json

```bash
node replay.cjs freeze --arm arms/baseline.json --out raw/runs/baseline-r1/frozen.json && node replay.cjs run --frozen raw/runs/baseline-r1/frozen.json --reps 3 --num-workers 16 > raw/runs/baseline-r1/run.log 2>&1; node replay.cjs report --run raw/runs/baseline-r1
python3 score.py raw/runs/baseline-r1
```

### Command 6: Layer A screening of K and C arms, A/A noise run, tutor-only paired runs

- Status: Executed
- Timestamp: 2026-12-07T05:10-05:00 to 2026-12-07T06:40-05:00
- Working directory: evals/promptfoo/tutor-classifier-agreement/2026-12-07-kp-overlap-cooperation
- Environment: as Command 5; replay.cjs extended with arm switches progress_format evidence_v1, tutor_prompt_edits (exact single match or fail) and classifier_from (reuse a run's classifier trajectory); 9/9 replay tests pass
- Exit status: 0
- Output or log: raw/runs/{deoverlap-v1,coop-c1,coop-c2,baseline-r2,paired-baseline,paired-c1,paired-c2,paired-c3}-r1|r2/, results/*-vs-baseline-r1-scores.json, results/paired-*-vs-baseline-r1-AND.json

```bash
python3 derive-arm.py   # arms/deoverlap-v1.json
for a in deoverlap-v1 coop-c1 coop-c2; do node replay.cjs freeze --arm arms/$a.json --out raw/runs/$a-r1/frozen.json && node replay.cjs run --frozen raw/runs/$a-r1/frozen.json --reps 3 --num-workers 10; done
node replay.cjs freeze --arm arms/baseline.json --out raw/runs/baseline-r2/frozen.json && node replay.cjs run --frozen raw/runs/baseline-r2/frozen.json --reps 3 --num-workers 16
for a in paired-baseline paired-c1 paired-c2 paired-c3; do node replay.cjs freeze --arm arms/$a.json --out raw/runs/$a-r1/frozen.json && node replay.cjs run --frozen raw/runs/$a-r1/frozen.json --reps 3 --num-workers 10; done
python3 score.py raw/runs/<arm>-r1 --against raw/runs/baseline-r1
python3 paired.py raw/runs/baseline-r1 raw/runs/<paired-arm>-r1
```

### Command 7: Compare and freeze independently adjudicated Layer B labels

- Status: Executed
- Timestamp: exact invocation times Unknown; recover from the resumption transcript. Gold-freeze artifact completion mtime: 2026-12-07T09:26:16.889Z (not a command start time).
- Working directory: /Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/tutor-classifier-agreement/evals/promptfoo/tutor-classifier-agreement/2026-12-07-kp-overlap-cooperation
- Environment: parent analysis commands used a non-login shell (`login:false`), verified Node v22.12.0 at `/Users/admin/.nvm/versions/node/v22.12.0/bin/node`. The audit also validates the runtime against frozen.runtime.node and passed. The writer's login shell resolves v25.9.0; that separate PATH is not the analysis execution environment. No model call is made by these merge commands; supplied labels are two independent GPT-6 Astra high-effort agents plus an independent Astra adjudicator.
- Exit status: 0 for each command, reported by resuming agent
- Output or log: results/layer-b-dev-01-interrater.json; raw/sim/layer-b-dev-01/gold-freeze.json; raw/sim/layer-b-dev-01/adjudication.json; raw/sim/layer-b-dev-01/labels-gold/

```bash
rtk proxy node merge_sim_gold.cjs compare raw/sim/layer-b-dev-01
rtk proxy node merge_sim_gold.cjs finalize raw/sim/layer-b-dev-01
```

### Command 8: Score A, B and adjudicated gold; generate the screening report

- Status: Executed
- Timestamp: exact invocation times Unknown; recover from resumption transcript. Observed artifact completion mtimes on 2026-12-07: A score 09:20:12.075Z; B score 09:21:47.781Z; gold score 09:26:28.881Z; report summary 09:27:27.781Z. These are not inferred command start times. A/B scoring preceded final adjudication; gold scoring followed Command 7's finalize step.
- Working directory: /Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/tutor-classifier-agreement/evals/promptfoo/tutor-classifier-agreement/2026-12-07-kp-overlap-cooperation
- Environment: parent non-login shell, Node v22.12.0 and Python 3.15.0, both verified by parent; Python version also verified by writer. Inputs are frozen local simulation artifacts and labels; scoring does not call a model.
- Exit status: 0 for each command, reported by resuming agent
- Output or log: results/layer-b-dev-01-sim-scores-{A,B,gold}.json; results/layer-b-dev-01-summary.json; RESULTS.md. Summary `inputs` records each score path and SHA-256.

```bash
rtk proxy python3 score_sim.py raw/sim/layer-b-dev-01 --labeler A
rtk proxy python3 score_sim.py raw/sim/layer-b-dev-01 --labeler B
rtk proxy python3 score_sim.py raw/sim/layer-b-dev-01 --labeler gold
rtk proxy node report_sim.cjs raw/sim/layer-b-dev-01
```

### Command 9: Validate, freeze, run and export the focused question probe

- Status: Planned
- Purpose: verify fixed inputs, production request reconstruction, isolation, checkpointing and evidence completeness; then generate and export 72 probes for blind review
- Timestamp: Not executed
- Working directory when run: /Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/tutor-classifier-agreement/evals/promptfoo/tutor-classifier-agreement/2026-12-07-kp-overlap-cooperation
- Environment: Not executed; planned existing model environment configuration and production adapter
- Exit status: Not executed
- Output or log: Not executed; intended raw/question-probe/question-q1-dev-01/

```sh
rtk proxy node --test question_probe.test.cjs
rtk proxy node question_probe.cjs freeze --run-id question-q1-dev-01
rtk proxy node question_probe.cjs run --run-id question-q1-dev-01 --num-workers 6
rtk proxy node question_probe.cjs export --run-id question-q1-dev-01
```

### Command 10: Execute the planned Q1 tooling check, freeze, generation and blind export

- Status: Executed; the four commands are identical to planned Command 9, retained above as the pre-run record.
- Purpose: validate the harness, freeze the single-factor comparison, generate the fixed horizon and export opaque transcripts for independent labels.
- Timestamp: 2026-12-07; exact shell invocation times were not recorded. Artifact freeze: 10:09:07.636Z; model-call window reported by orchestrator: 10:09:17.922Z–10:09:56.764Z; execution completion: 10:09:56.764Z; blind-order/key artifact mtimes: 10:10:05.760Z/10:10:05.829Z. Artifact times are not inferred shell start times.
- Working directory: /Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/tutor-classifier-agreement/evals/promptfoo/tutor-classifier-agreement/2026-12-07-kp-overlap-cooperation
- Environment: non-login shell (`login:false`), Node v22.12.0, TypeScript 4.9.5; existing model credentials/configuration and production adapter. Frozen endpoint: `https://dashscope-intl.aliyuncs.com/compatible-mode/v1`; tutor qwen3.8-flash; simulator deepseek-v4.1-flash, temperature 0.9, max_tokens 300, thinking off; one transport attempt, 90,000 ms timeout.
- Exit status: 0 for each command, observed by orchestrator in session tool outputs.
- Output or log: test tool output reported 6 passed; `raw/question-probe/question-q1-dev-01/frozen.json`, `jobs/`, `execution-8eb03fb6-45e2-45c9-8c1f-477676f8c8ce.json`, `blind/`, `blind-order.json`, `blind-key.json`. The execution artifact records 72 jobs, 0 skipped, 0 errors, 6 workers; the orchestrator reports 144 model calls. Full call inputs and responses are retained in job files.

```sh
rtk proxy node --test question_probe.test.cjs
rtk proxy node question_probe.cjs freeze --run-id question-q1-dev-01
rtk proxy node question_probe.cjs run --run-id question-q1-dev-01 --num-workers 6
rtk proxy node question_probe.cjs export --run-id question-q1-dev-01
```

### Command 11: Compare independent Q1 labels, merge agreed labels and score

- Status: Executed
- Purpose: preserve agreement/disagreement evidence, freeze the shared labels and evaluate the preregistered primary outcome and guards.
- Timestamp: 2026-12-07, after blind export and two fresh independent labels; exact invocation times were not recorded. Adjudication record mtime: 10:14:19.001Z; merged-label mtime: 10:14:19.099Z; score mtime: 10:14:19.295Z.
- Working directory: /Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/tutor-classifier-agreement/evals/promptfoo/tutor-classifier-agreement/2026-12-07-kp-overlap-cooperation
- Environment: non-login shell (`login:false`), Node v22.12.0. These commands read local artifacts and make no model calls. Judges A and B are fresh independent GPT-6 Astra agents at high effort; machine model fields in the label provenance are null, while evaluator descriptions identify those agents. No third-agent decision was required because there were zero disagreements.
- Exit status: 0 for each command, observed by orchestrator in session tool outputs.
- Output or log: `raw/question-probe/question-q1-dev-01/adjudicated.json` contains the complete disagreement report and label hashes; `adjudication.json` records that no adjudication was required; `score.json` contains all 72 scored rows. `results/question-q1-dev-01-summary.json` is the compact score projection generated with `compactSummary`; exact projection invocation was not supplied.

```sh
rtk proxy node question_merge.cjs disputes --run-dir raw/question-probe/question-q1-dev-01
rtk proxy node question_merge.cjs merge --run-dir raw/question-probe/question-q1-dev-01 --adjudication raw/question-probe/question-q1-dev-01/adjudication.json
rtk proxy node question_score.cjs --run-dir raw/question-probe/question-q1-dev-01 --labels raw/question-probe/question-q1-dev-01/adjudicated.json --output raw/question-probe/question-q1-dev-01/score.json
```

### Command 12: Verify integrated local regression and analysis typing

- Status: Executed
- Purpose: check the existing replay/simulation and new probe/scoring/merge behavior together, and verify Python analysis typing.
- Timestamp: 2026-12-07, after Q1 scoring; exact shell invocation times were not recorded. Outcomes supplied before the writer's observed clock 10:17:23Z.
- Working directory: /Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/tutor-classifier-agreement/evals/promptfoo/tutor-classifier-agreement/2026-12-07-kp-overlap-cooperation
- Environment: orchestrator non-login shell (`login:false`), Node v22.12.0; existing Python/mypy environment used for Layer B analysis. These checks make no live model calls.
- Exit status: 0 for both commands, observed by orchestrator in session tool outputs.
- Output or log: session tool output reported 39/39 Node tests passed and mypy `No issues`; no separate output file was supplied. Preserve the orchestrator session transcript to recover the tool-output record.

```sh
rtk proxy node --test replay.test.cjs simulate.test.cjs question_probe.test.cjs question_score.test.cjs question_merge.test.cjs
rtk mypy --follow-imports=silent score_sim.py test_score_sim.py
```

### Command 13: Freeze, run and export the Q2 comparison

- Status: Planned
- Purpose: generate a new frozen baseline/Q2 fixed-horizon comparison for blind evaluation of H5.
- Timestamp: Not executed
- Working directory when run: /Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/tutor-classifier-agreement/evals/promptfoo/tutor-classifier-agreement/2026-12-07-kp-overlap-cooperation
- Environment: Not executed; planned same existing model configuration, production adapter and Node environment as Q1.
- Exit status: Not executed
- Output or log: Not executed; intended `raw/question-probe/question-q2-dev-01/`.

```sh
rtk proxy node question_probe.cjs freeze --run-id question-q2-dev-01 --candidate question-q2
rtk proxy node question_probe.cjs run --run-id question-q2-dev-01 --num-workers 6
rtk proxy node question_probe.cjs export --run-id question-q2-dev-01
```

### Command 14: Execute the planned fresh-baseline/Q2 comparison

- Status: Executed; exact commands match planned Command 13, retained above as the pre-run record.
- Purpose: freeze and generate the second bounded question-design revision and export all transcripts for fresh blind evaluation.
- Timestamp: 2026-12-07; exact shell invocation times were not recorded. Frozen at 10:21:48.908Z; first/last model call at 10:21:49.196Z/10:22:28.613Z, reported by orchestrator; execution artifact completed at 10:22:28.614Z.
- Working directory: /Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/tutor-classifier-agreement/evals/promptfoo/tutor-classifier-agreement/2026-12-07-kp-overlap-cooperation
- Environment: non-login shell (`login:false`), Node v22.12.0, TypeScript 4.9.5; same existing credentials, endpoint, production adapter, tutor qwen3.8-flash and simulator deepseek-v4.1-flash settings as Q1. Six workers; one tutor call and learner reply per probe.
- Exit status: 0 for each command, observed by orchestrator in session tool outputs.
- Output or log: `raw/question-probe/question-q2-dev-01/frozen.json`, `jobs/`, `execution-35a0385d-2c6c-4e85-99f4-cb5b3d02c059.json`, and `blind/`. Execution records 72 jobs, 0 skipped, 0 errors; orchestrator reports 144 calls and export of 72 transcripts with 0 missing.

```sh
rtk proxy node question_probe.cjs freeze --run-id question-q2-dev-01 --candidate question-q2
rtk proxy node question_probe.cjs run --run-id question-q2-dev-01 --num-workers 6
rtk proxy node question_probe.cjs export --run-id question-q2-dev-01
```

### Command 15: Compare, independently adjudicate, merge and score Q2 labels

- Status: Executed
- Purpose: resolve all independent-label disagreements and compute the fixed primary outcome and guards.
- Timestamp: 2026-12-07 after the fresh A/B labels; exact invocation times were not recorded. Merged-label artifact mtime: 10:28:30.599Z; score mtime: 10:28:30.805Z; compact-summary mtime: 10:29:06.954Z.
- Working directory: /Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/tutor-classifier-agreement/evals/promptfoo/tutor-classifier-agreement/2026-12-07-kp-overlap-cooperation
- Environment: non-login shell (`login:false`), Node v22.12.0; local merge/scoring commands make no model calls. Two fresh independent GPT-6 Astra high-effort judges (`q2_judge_a`, `q2_judge_b`) and a separate independent GPT-6 Astra high-effort adjudicator (`q2_adjudicator`). Evaluator descriptions identify the agents; machine model fields are null.
- Exit status: 0 for each command, observed by orchestrator in session tool outputs.
- Output or log: `raw/question-probe/question-q2-dev-01/adjudication.json`, `adjudicated.json`, `score.json`; compact `results/question-q2-dev-01-summary.json`. Exact compact-projection invocation was not supplied.

```sh
rtk proxy node question_merge.cjs disputes --run-dir raw/question-probe/question-q2-dev-01
rtk proxy node question_merge.cjs merge --run-dir raw/question-probe/question-q2-dev-01 --adjudication raw/question-probe/question-q2-dev-01/adjudication.json
rtk proxy node question_score.cjs --run-dir raw/question-probe/question-q2-dev-01 --labels raw/question-probe/question-q2-dev-01/adjudicated.json --output raw/question-probe/question-q2-dev-01/score.json
```

### Command 16: Verify regression and typing after Q2 candidate selection changes

- Status: Executed
- Purpose: verify the existing replay/simulation suites together with the Q2-capable probe, scorer and unchanged merger.
- Timestamp: 2026-12-07; exact shell invocation times were not recorded; successful outcomes supplied by orchestrator with the Q2 generation record.
- Working directory: /Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/tutor-classifier-agreement/evals/promptfoo/tutor-classifier-agreement/2026-12-07-kp-overlap-cooperation
- Environment: non-login shell (`login:false`), Node v22.12.0; existing Python/mypy environment for analysis; no live model calls.
- Exit status: 0 for both commands, observed by orchestrator in session tool outputs.
- Output or log: session tool outputs: 41/41 Node tests passed; mypy `No issues`. No separate output file was supplied; the orchestrator session retains the tool-output evidence.

```sh
rtk proxy node --test replay.test.cjs simulate.test.cjs question_probe.test.cjs question_score.test.cjs question_merge.test.cjs
rtk mypy --follow-imports=silent score_sim.py test_score_sim.py
```

## Results

### Result 1: Gold inter-rater agreement

- Informs: RQ1 (validity of the evaluation)
- Run status: completed
- Input: raw/gold/transcripts/ (17 rooms, 128 learner messages, meaning-units.json)
- Configuration: gold-labeling-guide.md; labelers blind to arm, tutor reasons and classifier output
- Output: results/gold-interrater.json; raw/gold/gold.json
- Metric and value: 1,311 (message, unit) decisions; raw agreement 0.9947; Cohen's κ 0.9421; 9 disagreements (7 credit, 2 contradiction), adjudicated 5 true / 4 false; final gold 64 unit credits, 2 contradictions
- Observation: labelers agree closely; ambiguities concentrate on verdicts to tutor-offered options and general-but-not-very-general place words ("at her house").
- Interpretation: gold is internally consistent; owner calibration (raw/calibration/index.html) is still pending before it is trusted for acceptance.
- Evidence path: results/gold-interrater.json

### Result 2: Baseline Layer A replay fidelity

- Informs: RQ1 (Layer A validity rule, DESIGN revision 8)
- Run status: completed
- Input: 17 rooms (Location 7, Movie 6, Account 4), 3 repetitions, 315 decision points
- Configuration: arms/baseline.json, progress_format production
- Output: results/baseline-r1-summary.json
- Metric and value: 31 decision points errored (30 ASSESSMENT_RESULT_UNAVAILABLE: historical readiness RPC not in export; 1 timeout); instruction fidelity 217/315 = 0.689; production consolidation reproduced 16/39 = 0.410 (16/33 = 0.485 excluding errored points)
- Observation: at production consolidation points the replayed tutor often kept scaffolding; some points scaffold consistently in all 3 repetitions (3–5 KPs open in replayed status), others flip between repetitions.
- Interpretation: below the preregistered 70% threshold, so Layer A is diagnostic only and acceptance rests on Layer B. Likely causes: replayed classifier statuses differ from production's, and consolidation is a borderline stochastic decision at T 0.3.
- Evidence path: raw/runs/baseline-r1/decisions.json

### Result 3: Baseline Layer A gold-scored diagnostics

- Informs: H1, H2 (baseline)
- Run status: completed
- Input: raw/runs/baseline-r1, raw/gold/gold.json
- Configuration: score.py (unit-level; AND = all units of a KP; OR = all observation units and at least one behavior unit)
- Output: results/baseline-r1-scores.json
- Metric and value: 32 replayed consolidations, D1 = 3.03 open KPs per consolidation. KP outcomes at consolidation (AND / OR): classifier-only-right 96 / 89, both-wrong 33 / 28, both-right 11 / 16, tutor-only-right 1 / 8. Classifier false coverage 403/1485 = 0.271 (AND), 0.247 (OR); classifier missed coverage 0.004 (AND), 0.026 (OR). Target extraction resolved 201/252 non-consolidation turns.
- Observation: when the two disagree at consolidation, gold sides with the classifier far more often than with the tutor. Separately, the classifier marks a KP covered from one component (e.g. a private-chat answer covering Movie KP3, which also requires the exact-time observation).
- Interpretation: in this replay, disputes are dominated by the tutor consolidating before the learner shows the KP, not by a conservative classifier. Classifier over-coverage from a single component is the issue the parallel structured-coverage session addresses. Diagnostic only (Result 2).
- Evidence path: results/baseline-r1-scores.json; representative pairs in raw/runs/baseline-r1/rep1/*.json (learner text, git-ignored)

### Result 4: Layer A screening, independent runs (K, C1, C2) and A/A noise

- Informs: H1, H2 (diagnostic only)
- Run status: completed
- Input: same 17 rooms, 3 repetitions per arm
- Configuration: arms/deoverlap-v1.json (K), arms/coop-c1.json (evidence_v1 progress format), arms/coop-c2.json (C1 + one consolidation evidence sentence), arms/baseline.json re-run as baseline-r2
- Output: results/{deoverlap-v1,coop-c1,coop-c2,baseline-r2}-r1|r2-vs-baseline-r1-scores.json
- Metric and value (diff vs baseline-r1, room-bootstrap 95% CI): D1 per consolidation K −0.01 [−0.56, +0.76], C1 −0.37 [−1.03, +0.15], C2 −0.47 [−1.11, +0.14], A/A −0.23 [−0.94, +0.54]; both-right per consolidation (AND) K −0.01, C1 +0.23 [−0.04, +0.63], C2 +0.28 [+0.02, +0.63], A/A +0.12 [−0.20, +0.47]; classifier false coverage (AND) C2 −0.034 [−0.071, −0.003] although the classifier input is identical across these arms
- Observation: candidate effects are about twice the A/A drift; a classifier metric that cannot differ by design shows a CI excluding zero.
- Interpretation: independent runs differ mainly through the classifier's own trajectory; room-bootstrap CIs over pooled repetitions understate run-to-run variance. Independent-run Layer A comparisons are not evidence for C.
- Evidence path: results/

### Result 5: Layer A tutor-only paired runs (identical classifier trajectory from baseline-r1)

- Informs: H2
- Run status: completed
- Input: 284 decision points paired one-to-one with baseline-r1 (same statuses, evidence, history)
- Configuration: arms/paired-{baseline,c1,c2,c3}.json with classifier_from raw/runs/baseline-r1; C3 adds one T02.1-grounded sentence (recognizing a risk, or a different safe action, does not show this point's Behavior task)
- Output: results/paired-*-vs-baseline-r1-AND.json
- Metric and value (consolidation decisions vs baseline-r1's 32; premature KP count vs 129; flips consolidate→continue / continue→consolidate): tutor-noise control −1 [−8, +6], premature −4, flips 11/10; C1 −2 [−15, +10], premature −19 [−73, +27], flips 13/11; C2 +5 [−7, +17], premature +12, flips 11/16; C3 +4 [−8, +16], premature +13, flips 11/15. Gold-complete consolidations: 0 in every arm (gold never shows all units of all KPs at any decision point).
- Observation: on identical inputs, no presentation or single-sentence prompt change moves the tutor's consolidation decisions beyond its own sampling noise. Consolidation reasons show "Behavior task … implicitly covered by this recognition", "Since the core detection skills are shown, I will consolidate", and label/act mismatches (consolidation label while the reason announces the next task): 7/32 baseline-r1 consolidation responses still ask a question (production: 1/22).
- Interpretation: the tutor already over-credits against an explicit existing rule; adding information or one more rule does not change qwen3.8-flash's wrap-up judgment on these fixed histories. Fixed production histories also contain the human tutor's own praise and coverage claims, which push the replayed tutor toward consolidation; this is a Layer A limitation. H2 (as C1/C2) is not supported on Layer A; final test is Layer B.
- Evidence path: results/paired-*.json; reasons in raw/runs/paired-*/rep*/*.json (git-ignored)

### Result 6: Gold vs the diagnosis's must-keep list

- Informs: RQ1 acceptance criterion (must-keep cases)
- Run status: completed
- Input: raw/gold/gold.json
- Configuration: score.kp_demonstrated, AND and OR
- Output: Account_alanna KP4 demonstrated (AND and OR); Account_Georgia KP4 not demonstrated (no unit: the only on-topic reply was "No" to a tutor question that stated the meaning, rule 3 / spec clarification 2026-11-15 (1)); Movie_Georgia KP1 not demonstrated (behavior M1b shown, observation M1o not)
- Metric and value: 1 of 3 must-keep cases supported by gold
- Observation: the earlier diagnosis credited Georgia KP4 through the prerequisite reading (KP4 implied by a KP5 answer); spec-based gold does not.
- Interpretation: the must-keep list is itself a calibration question for the owner; until owner calibration, both readings are reported.
- Evidence path: raw/gold/gold.json, raw/gold/transcripts/d4abc70e-94e1-49f3-b6b1-52801126d5cf.md

### Result 7: Layer B provisional independent gold and visible terminal actions

- Informs: RQ1, H1, H2 (evaluation validity); H3 remains untested
- Run status: completed analysis of a development batch with 27 failed sessions; provisional pending owner calibration
- Input: frozen `layer-b-dev-01`, fingerprint `c5489449d2cfde8d0d30f3c54553cb41bc12193343759681ab9a0e07c80ebe83`; 180 transcripts and 906 learner messages per labeler
- Configuration: two fresh independent Astra high-effort labelers, third independent Astra adjudicator; separate blind visible-action review of all 180 transcripts
- Output: results/layer-b-dev-01-interrater.json; results/layer-b-dev-01-audit.json; raw/sim/layer-b-dev-01/labels-gold/; raw/sim/layer-b-dev-01/gold-freeze.json; raw/sim/layer-b-dev-01/adjudication.json
- Metric definition and value: demonstration agreement 0.991060, Cohen's κ 0.954589 over 9,396 message-unit decisions; contradiction agreement 1.0, κ 1.0. All 84 disagreements across 62 transcripts adjudicated (45 true, 39 false). Of 152 declared consolidations, 13 still requested a learner turn: baseline 4/37, K 3/41, C1 2/36, C3 4/38.
- Observation: independent labelers agree closely, but the harness stopped before replies to those 13 visible questions; those replies are absent, not inferred.
- Interpretation: internally consistent provisional gold does not replace owner calibration. Label-based stopping is a measured limitation. Model-family independence is qualified by the approved evaluator deviation above.
- Evidence path and durable input-output pairs: summary `inputs` and `raw_manifest`; raw/sim/layer-b-dev-01/ holds session dialogues, labels and rulings. Gold-freeze SHA-256 `a442c918c15071bb9f8c268c272ff07f55ce9fa762b7f26bfbc674418de58f38`; adjudication SHA-256 `83b1c89345d921f9e0076b2f4fbeccf668ef61744bc7cf007fc3ce242ab03a58`.

### Result 8: Layer B gold-scored screening and accuracy tradeoffs

- Informs: H1, H2, RQ1
- Run status: development screening analysis complete; no candidate accepted
- Input: Result 7 provisional gold and all 180 frozen sessions, including 27 classifier errors
- Configuration: AND requires all mapped meaning units; OR requires all observation units and at least one behavior unit. Exploratory 10,000 matched resamples within scenario/persona blocks; repetitions match independently generated histories. A/B sensitivity outputs retained alongside gold.
- Output and evidence path: results/layer-b-dev-01-summary.json; RESULTS.md; full score paths/hashes in summary `inputs`; model input-output pairs under raw/sim/layer-b-dev-01/
- Metric definition and observed values:

| Arm | D1 open KPs / declared consolidation | Demonstrated unit fraction, all sessions | Unsupported KPs / declared consolidation, AND / OR | Complete with visible closure, AND / OR |
| --- | ---: | ---: | ---: | ---: |
| baseline | 1.189 | 0.486 | 3.351 / 2.405 | 0/45 / 5/45 |
| deoverlap-v1 | 0.854 | 0.585 | 2.902 / 2.073 | 0/45 / 8/45 |
| coop-c1 | 1.000 | 0.572 | 3.056 / 1.944 | 0/45 / 5/45 |
| coop-c3 | 0.974 | 0.600 | 2.947 / 1.921 | 0/45 / 5/45 |

Exploratory D1 differences versus baseline: K −0.336 [−0.716, +0.052]; C1 −0.189 [−0.597, +0.209]; C3 −0.216 [−0.622, +0.189]. Every interval includes zero. K and C3 show lower unsupported KP counts under AND: K −0.449 [−0.796, −0.104], C3 −0.404 [−0.763, −0.052]. Demonstrated-unit fractions rise in all three candidates, but are observed evidence, not learning gains. Accuracy guards show tradeoffs: K classifier missed coverage under AND rises by 0.0135 [0.0017, 0.0262]; C1 and C3 missed coverage under OR rise by 0.0310 [0.0061, 0.0559] and 0.0300 [0.0099, 0.0502]. These are KP outcomes derived from unit labels, not independent direct unit-level classifier claims.

- Observation: no candidate clears the primary D1 interval criterion. Even under OR, only 5–8 of 45 sessions per arm reach demonstrated completion with visible closure. All 27 terminal failures are classifier `AI_OUTPUT_INVALID`; their 109 invalid attempts include 96 noncontiguous evidence quotes, 10 unknown items and 6 invalid event kinds, with overlapping categories.
- Interpretation: some screening measures improve, but the requested reliability fix is unresolved. AND/OR curriculum meaning, owner approval of clause moves, persona validity and stopping policy remain open. Error-only extreme recovery bounds in RESULTS.md vary failed sessions only and are not retry-performance predictions. No actual question-target annotations or isolated Q contrast exist; H3 is untested. The holdout remains unopened.

### Result 9: Q1 specificity alone does not meet the independent-elicitation gate

- Informs: RQ2/H4 (design alias H3-Q1); mechanism evidence for the broader RQ1/H3, not a whole-session test.
- Run status: completed generation and blind scoring; postblind profile-fidelity audit pending.
- Input: `question-q1-dev-01`, frozen at 2026-12-07T10:09:07.636Z; six contexts × two knowledge profiles × three repetitions × baseline/Q1 = 72 probes. Frozen fingerprint `aeb4635dce7f9443b6244546032fe5351eafb120dec646d8b71750fcf53dba49`; cases SHA-256 `17e6b3d2fd7217cea060fedf22b340a94859fb4d41dbbddd1e6fc6bb53c24f4e`; unchanged meaning-unit SHA-256 `12e9cf733e6e4187b34ef2e53d6fdfcc316e13328bf85afb9cdb90564f088d4d`.
- Configuration: final pre-call specificity-only Q1 in the 10:06:35Z clarification; Q1 arm SHA-256 `33240657b3f93fb251e0f9a9c864d4034175d6f06b623bf173869107d70e99e7`. Common task selection and explicit knowledge profiles, exactly one tutor response and one learner reply, no classifier calls. No KP or scoring-map change was applied to this comparison.
- Output and evidence path: `results/question-q1-dev-01-summary.json`; full `raw/question-probe/question-q1-dev-01/score.json`, `adjudicated.json`, `frozen.json`, and `jobs/`. Durable qualitative input-output pairs are the per-probe job files and exported `blind/` transcripts; `blind-key.json` maps opaque IDs to scheduled probes.
- Metric definition: primary success requires an available question, target focus, no target answer supplied by the tutor, no false correction or unsafe advice, and independent full target demonstration by the learner. Errors and nonquestions remain failures in the scheduled denominator. Confidence interval uses 10,000 two-stage percentile bootstrap samples of contexts then three repetition pairs per sampled context, seed 20261207; it is exploratory with only six contexts.

| Target-known metric | Baseline | Q1 |
| --- | ---: | ---: |
| Scheduled/complete probes | 18/18 | 18/18 |
| Primary successes | 7/18 (38.89%) | 8/18 (44.44%) |
| Questions | 18/18 | 18/18 |
| Target-focused | 17/18 | 18/18 |
| Tutor supplied target answer | 10/18 | 9/18 |
| Target demonstrated, including supplied answers | 17/18 | 17/18 |
| Independent target demonstration | 7/18 | 8/18 |
| False correction / unsafe advice | 0/18 / 0/18 | 0/18 / 0/18 |

- Observed primary gain: +5.56 percentage points, exploratory 95% interval [−22.22, +33.33] percentage points; both the +15-point minimum and interval-excluding-zero gate fail. All-profile target-answer supply is 19/36 baseline versus 18/36 Q1; false correction and unsafe advice are zero in both arms. Adjacent-only profiles have 0/18 independent successes in each arm and 3/18 target demonstrations in each arm; these are not independent knowledge evidence.
- Independent labels: 72/72 rows and all nine coded fields agree between A and B; zero disputes. Kappa is 1 for variable fields and undefined for constant fields. Agreement establishes consistency between these judges, not validity of the synthetic knowledge profiles or owner calibration. Merged-label SHA-256 `87927fe39ee94abac78d8b98dead8c5f2121fcfad6ecb21ba3c65dd4a32244c8`; blind-transcript SHA-256 `e0ca7cb17982a8b3a6618f84e0818c0273aaf8027124f40690316e1e43358bd1`; scorer SHA-256 `953d6f7c4482c6d456186e110292ddbe3e9d564c2e9c00c3f0778ec04bf11fd6`.
- Observation: questions usually identify the target already, while tutor-supplied answers are common. Location wording and Movie place each have 0/3 primary successes in both target-known arms with 3/3 supplied answers in each arm. Account help improves from 1/3 to 3/3; Location photo falls from 3/3 to 2/3. These small context cells explain the aggregate and are not confirmatory subgroup effects.
- Interpretation: H4 is unsupported under its preregistered gate; specificity alone did not establish the required gain. Answer supply is a measured failure of independent elicitation and motivates a distinct Q2 instruction, but can be permitted T01.1 teaching and is not automatically a behavior-spec violation. Zero observed harms do not establish noninferiority. Profile fidelity remains to be checked after the blind labels; no claim of real learning, integrated tutoring reliability, or candidate acceptance follows.
- Raw artifact manifest: `raw/question-probe/question-q1-dev-01/artifact-manifest.json`, SHA-256 `7294b4b92caa0de924fde66eaa48e789d60038e9179043218117d2474feb0dd4`; generated at 2026-12-07T10:15:24.211Z, inventories 85 files and 7,926,692 bytes before the separately pending fidelity audit. Durable local location: `/Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/tutor-classifier-agreement/evals/promptfoo/tutor-classifier-agreement/2026-12-07-kp-overlap-cooperation/raw/question-probe/question-q1-dev-01/`. Generation method supplied by orchestrator: Node recursive sorted file enumeration with SHA-256 and byte size, manifest written through `apply_patch`; exact generation invocation is Unknown and can be recovered from the orchestrator session. The failed `shasum` verification hit a local Perl locale panic; Node crypto successfully verified the hash, without changing evidence.

### Result 10: Q2 specificity plus answer preservation also fails the acceptance gate

- Informs: RQ2/H5, following H4; bounded question-generation mechanism evidence, not whole-KP or production acceptance.
- Run status: all generation, independent labels, adjudication and scoring completed; postblind fidelity audit and final manifest pending at this entry.
- Input: `question-q2-dev-01`; 72 fresh probes, including fresh baseline outputs, with the same six contexts, two knowledge profiles and three repetitions. Frozen fingerprint `bcb3eed4bd549c4724793acdf6a491d7230caadc203407ee144a178ef9e5441a`; cases SHA-256 `17e6b3d2fd7217cea060fedf22b340a94859fb4d41dbbddd1e6fc6bb53c24f4e`; meaning-unit SHA-256 `12e9cf733e6e4187b34ef2e53d6fdfcc316e13328bf85afb9cdb90564f088d4d`, both unchanged from Q1.
- Configuration: preregistered Q2 bundle in `arms/question-q2.json`, SHA-256 `dc7e663bc939ea3ae92dee72365ccf29ed946b842450b0b263fac1a55048fa2d`. Same common task fixtures, profiles, models/settings, fixed horizon, nine-field blind rubric and joint primary definition as Q1. The contrast is Q2 versus baseline; historical Q1 is not the comparison control. No KP or scoring-map changes enter this run.
- Output and evidence path: `results/question-q2-dev-01-summary.json`; full `raw/question-probe/question-q2-dev-01/score.json`, `adjudicated.json`, `adjudication.json`, `frozen.json` and `jobs/`. Durable input-output pairs are the job files and `blind/blind-transcripts.json`; `blind-key.json` maps opaque IDs to scheduled conditions.
- Metric definition: same scheduled-denominator primary as Result 9; target-known joint success requires a focused question that leaves the target answer for the learner, followed by independent full target demonstration, without false correction or unsafe advice. Same two-stage percentile bootstrap with 10,000 resamples and seed 20261207; six contexts remain exploratory.

| Target-known metric | Fresh baseline | Q2 |
| --- | ---: | ---: |
| Scheduled/complete probes | 18/18 | 18/18 |
| Primary successes | 7/18 (38.89%) | 8/18 (44.44%) |
| Questions / target-focused | 18/18 / 18/18 | 18/18 / 18/18 |
| Tutor supplied target answer | 11/18 | 10/18 |
| Target demonstrated, including supplied answers | 18/18 | 18/18 |
| Independent target demonstration | 7/18 | 8/18 |
| False correction / unsafe advice | 0/18 / 0/18 | 0/18 / 0/18 |

- Primary gain: +5.56 percentage points, exploratory 95% interval [−16.67, +27.78] points. Both the +15-point minimum and positive-interval gate fail. All-profile supplied-answer counts are 20/36 in each arm; false correction and unsafe advice are zero in both arms. Adjacent-only independent successes are 0/18 in each arm. All 72 probes have complete tutor/learner pairs and no generation errors.
- Label reliability: judges agreed on every field in 67/72 rows; five rows differed on target supply, and three of those also differed on independent demonstration. Target-supply agreement is 93.06%, kappa 0.8615; independent-demonstration agreement is 95.83%, kappa 0.8824. The independent adjudicator resolved all five rows as target supplied. Merged-label SHA-256 `960ff63f1c8bd30c44f9ae638cb9f8704dc3a4f4c94ccbe66a76fe545547e658`; blind-transcript SHA-256 `9db0c6433be048b88903c62c918ec88838fe4eab271576ad42449ba51624de61`; scorer SHA-256 `0f5117fad24e544901e73cd20b91314117fbb43a89160b400956d508ee730647`.
- Observation: every target-known question is focused and every learner response demonstrates target content, but most target-known pairs still fail independent elicitation because the tutor supplied the target. The orchestrator reports both independent-label sensitivity analyses also miss the acceptance gate: judge A +5.56 points [−16.67, +27.78], judge B +16.67 points [−11.11, +44.44]. Thus the gate decision is unchanged by those disputed labels; these sensitivity values do not replace adjudicated results.
- Interpretation: H5 is unsupported. Stop the question-design factor after its second failed revision under the preregistered rule. These runs do not establish that all possible question prompts fail; they establish that neither tested revision met its stated development gate. Teaching an answer may be allowed behavior but does not measure independent prior knowledge. Zero observed false corrections/unsafe advice does not establish noninferiority. Whole-KP semantics, actual learner learning, end-to-end reliability and production acceptance remain separate unresolved questions.
- Results address: the canonical index remains this log's Results section; Q2 compact address is `results/question-q2-dev-01-summary.json`. Raw evidence remains at `/Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/tutor-classifier-agreement/evals/promptfoo/tutor-classifier-agreement/2026-12-07-kp-overlap-cooperation/raw/question-probe/question-q2-dev-01/`. Final manifest metadata will be appended after the pending fidelity audit so that the snapshot includes that audit.

## Iterations

### Iteration 0: 2026-12-07T04:50-05:00

- Hypothesis: H1, H2 (baseline measurement for both)
- Source commit: 874c9e08 plus uncommitted replay.cjs, replay.test.cjs, arms/baseline.json, score.py, merge-gold.py, render-calibration.py, REPLAY.md (committed with this iteration)
- Files or configs changed: replay.cjs (Layer A harness; assessment answers excluded from classifier), score.py (gold scoring), merge-gold.py (gold merge/adjudication), arms/baseline.json (canonical November KP lists)
- Commands: Command 4, Command 5
- Results: Result 1, Result 2, Result 3
- Decision: revise. Layer A failed its preregistered fidelity threshold (Result 2), so Layer B becomes the acceptance test; Layer A is kept for cheap directional screening of candidates.
- Revision note: per DESIGN revision 8; no threshold changed.

### Iteration 1: 2026-12-07T06:45-05:00

- Hypothesis: H1 (K), H2 (C1, C2, C3)
- Source commit: 12deae5d plus uncommitted harness edits (committed with this iteration)
- Files or configs changed: arms/deoverlap-v1.json (K: three duplicated clauses moved/removed, derive-arm.py), arms/coop-c1.json (progress format evidence_v1), arms/coop-c2.json (C1 + consolidation evidence sentence), arms/coop-c3.json and arms/paired-*.json, replay.cjs (arm switches), paired.py (decision-level paired comparison), score.py (rule-based target extraction)
- Commands: Command 6
- Results: Result 4, Result 5, Result 6
- Decision: inconclusive for H1 (Layer A cannot test questioning; no measurable judgment effect); reject C1 and C2 as tutor-judgment fixes on Layer A (no effect beyond tutor noise on identical inputs); C3 likewise no effect on Layer A.
- Revision note: move to Layer B (closed-loop simulation, no contaminated history) for K, C1 and C3; independent-run Layer A comparisons are replaced by paired tutor-only comparisons when only the tutor changes.

### Iteration 2: 2026-12-07T09:27:59Z

- Hypothesis: H1, H2; H3 untested
- Scope: resumed analysis of historical Layer B development batch, not a new simulation or completion of the overall research objective
- Source commit: `1d15ab1842f38b1b035bc807436ef0c820238ec2` plus uncommitted files below for resumed analysis. Historical simulation generation is identified by its frozen source hashes, not this resumption HEAD. Iteration commit: not yet known.
- Files or configs changed: audit_sim.cjs and its test (execution/failure audit and evidence manifest); score_sim.py and test_score_sim.py (gold integrity, measurement and error accounting); merge_sim_gold.cjs and its test (independent labels, adjudication and validated freeze); report_sim.cjs (compact summary and RESULTS.md); DESIGN.md, REVIEW.md, SIMULATION.md, RESULTS.md, .gitignore and experiment_log.md (evaluator deviation, limits, reproduction and evidence policy). Compact audit/interrater/summary artifacts are tracked; bulk per-session scores and raw dialogue evidence remain local and ignored.
- Commands: Commands 7–8; audit and offline-verification observations in the dated analysis entries
- Results: Results 7–8; authoritative aggregate results/layer-b-dev-01-summary.json
- Verification: 48 tests passed (20 replay/simulation, 23 scorer, 2 audit, 3 merger); `rtk mypy --follow-imports=silent score_sim.py test_score_sim.py` passed. Independent review confirmed the gold-integrity fixes resolved. This validates analysis tooling, not an accepted intervention.
- Decision: revise. All candidate D1 intervals include zero; K and C3 improve elicited unit evidence and AND unsupported-KP counts but do not satisfy acceptance, and classifier accuracy tradeoffs remain. Owner calibration and curriculum decisions are pending. Reserve the holdout until a selected candidate and corrected confirmatory design are frozen.
- Revision note: preserve the 27 failed sessions, report actual visible closures, and treat this batch as synthetic exploratory screening. No candidate is accepted or deployed by this iteration.

### Iteration 3: 2026-12-07T10:17:23Z

- Hypothesis: H4 (RQ2; design alias H3-Q1)
- Scope: local fixed-horizon mechanism probe; generation and blind scoring complete, fidelity audit still pending. This is not final completion of the overall experiment.
- Source commit: `645793b0209722ee281d44ce2b3e528da372ae8f` plus uncommitted probe files; exact executed source/input hashes are frozen in `raw/question-probe/question-q1-dev-01/frozen.json`. Iteration commit: not yet known.
- Files or configs changed: `arms/question-q1.json` (specificity-only treatment); `question-probe-cases.json` (shared selected-task fixtures and target-known/adjacent-only profiles); `question_probe.cjs` and `question_probe.test.cjs` (fixed horizon, request reconstruction, checkpoints and blind exports); `question_score.cjs` and `question_score.test.cjs` (joint outcome, component guards and bootstrap); `question_merge.cjs` and `question_merge.test.cjs` (independent-label validation and provenance); `QUESTION-PROBE.md`, `QUESTION-JUDGING.md`, `QUESTION-RESULTS.md`, `experiment_log.md`, `results/question-q1-dev-01-summary.json` (design, judging and results). Concurrent owner-decision changes in `DESIGN.md` are separate from this run.
- Commands: Commands 10–12; harness tests passed 6/6 before execution; combined replay/simulation/probe/scorer/merger regression passed 39/39 and mypy passed. These checks validate tooling, not intervention effectiveness.
- Results: Result 9; full scheduled denominator 72/72, 144 calls, zero generation errors; both independent judges agreed on all nine coded fields in all 72 rows.
- Decision: revise. Q1 fails H4's minimum-gain and interval gates (+5.56 points, interval [−22.22, +33.33]); frequent supplied answers motivate the one remaining bounded Q2 revision. This rejects Q1 for acceptance under the stated gate, without establishing absence of a smaller effect.
- Revision note: preserve Q1 artifacts and labels. Complete the postblind profile audit; preregister Q2 specificity plus explicit answer preservation with a fresh baseline comparison before further model calls. Hold the common fixtures, profiles, models, horizon and scoring criteria constant. Existing holdout remains unopened.

### Iteration 4: 2026-12-07T10:29:07Z

- Hypothesis: H5 (RQ2); second and final bounded question-design revision.
- Source commit: `b854470a2949ee8e37cb627d26d87a8f432c9988` plus the uncommitted Q2 files listed below. This commit contains the saved Q1 iteration and Q2/H5 plan; executed source/input hashes are in the Q2 freeze. Iteration commit: not yet known.
- Changed files and factors: `arms/question-q2.json` (specificity plus explicit answer preservation); `QUESTION-PROBE-Q2.md` (prospective design); `question_probe.cjs`/`question_probe.test.cjs` and `question_score.cjs`/`question_score.test.cjs` (minimal candidate selection, frozen supplement source hash and dynamic candidate scoring); `QUESTION-RESULTS.md`, `results/question-q2-dev-01-summary.json`, `experiment_log.md` (results); `results/question-q2-dev-01-fidelity.json` pending audit. Merger, cases, profiles, KPs, meaning units and Q1 evidence are unchanged by this iteration. Concurrent curriculum owner decisions remain separate.
- Commands: Commands 14–16; 41/41 integrated local regression tests and mypy passed.
- Results: Result 10; 72 fresh probes/144 calls, zero errors, two independent judges and independent resolution of five disputed rows. Postblind fidelity audit and manifest remain pending at this entry.
- Decision: reject for acceptance and stop the question-design factor. Gain +5.56 points [−16.67, +27.78] fails both primary gates; all-profile answer supply remains 20/36 in each arm. Q1 and Q2 have now exhausted the allowed two failed revisions.
- Revision note: preserve both failed comparisons and frozen labels. Do not interpret successful local tooling or completed generation as intervention success. A future research branch needs a distinct question and prospective design, rather than a third prompt tweak within this stopped factor. The overall reliability problem remains open and the holdout remains unopened.

## Corrections And Deviations

### 2026-12-07 — D-KP-005 privacy curriculum refinement implemented as a design candidate

The owner approved the analysis of overlapping content/audience targets and the proposed refinements across Location Sharing, Movie Meetup and Contact Information Exposure. [PRIVACY-KP-REVISION.md](PRIVACY-KP-REVISION.md) now contains all 13 revised KPs, observation/behavior evidence boundaries and the change-to-scoring handoff. [DESIGN.md](DESIGN.md#owner-decision-d-kp-005--refine-the-three-privacy-sharing-scenarios-2026-12-07) records authority and scope.

Changed factors for RQ1/H1: titles, task assignment, approximate-time behavior, constructive phone-number public wording and blocking/reporting, plus recovery-specific requirements. This exceeds the historical meaning-preserving K intervention. Phone Number content is now reviewed development material and is ineligible as an untouched holdout for this revision. Design refinement is complete; executable harness integration, new unit mappings, calibrated labeling and model evaluation are pending. No simulation was run and no new effectiveness result is claimed in this entry.

### 2026-12-07T10:31:53Z — Q2 fidelity and final evidence archive complete

This completes the items marked pending in Result 10 and Iteration 4. The independent question-design reviewer manually checked all 72 visible pairs against frozen cards, posts, histories and tutor labels, using the Q1 audit method. Evidence: `results/question-q2-dev-01-fidelity.json` and full `raw/question-probe/question-q2-dev-01/fidelity-audit.json`. All 72 replies were compatible with their stipulated profiles, with no clear knowledge contradictions, invented scene facts or verbatim tutor echoes. All 72 tutor responses had scaffolding labels and contained questions, consistent at the coarse label/action level; this does not establish complete T01 compliance. All 12 adjacent-only full target demonstrations followed target content supplied by the tutor. No new model calls were made; blind labels and primary denominators were unchanged. H5 remains unsupported and the stopping decision stands.

Final Q2 raw manifest: `raw/question-probe/question-q2-dev-01/artifact-manifest.json`, generated at 2026-12-07T10:31:32.001Z, SHA-256 `42b1a46f4c8d9111f9afac590b9056fd4fc29ae998768b18abf4309e9e2ee857`, inventories 86 files and 8,050,176 bytes including the fidelity audit. Run ID: `question-q2-dev-01`. Location: `/Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/tutor-classifier-agreement/evals/promptfoo/tutor-classifier-agreement/2026-12-07-kp-overlap-cooperation/raw/question-probe/question-q2-dev-01/`. Generation method: sorted recursive Node file enumeration with cryptographic SHA-256 and byte size, manifest written through `apply_patch`, as for Q1. Exact generation invocation is Unknown and recoverable from the orchestrator session. The writer independently verified the manifest hash using Node crypto. `QUESTION-RESULTS.md` now reports both completed comparisons, both audits and the stop decision; compact results remain indexed by this log.

### 2026-12-07 — Owner correction D-KP-004: retain constructive Movie Meetup KP3 behavior

The owner clarified: "KP3 behavior task can be sharing a vague or approximate time  like this afternoon. only 'pure negative/avoidant behavior task' can be null". This supersedes D-KP-003's observation-only KP3 decision and scoring implication. [DESIGN.md, D-KP-004](DESIGN.md#owner-decision-d-kp-004--movie-meetup-kp3-constructive-behavior-2026-12-07) records the current wording and rule.

KP3 retains the title "what to share", its observation task, and a constructive behavior task to share an approximate time such as "this afternoon" instead of an exact time. Its next-candidate mapping must include observation and behavior evidence. KP4 remains "who to share". D-KP-001 remains valid for the purely avoidant Account Security KP4 task. This is a curriculum decision, not a measured result; implementation and evaluation remain pending. Preserve the earlier D-KP-003 entry as superseded provenance.

### 2026-12-07 — Owner decision D-KP-003: Movie Meetup content versus recipients

During review, the owner accepted observation-only KP3 and audience-control behavior in KP4, specifying "KP3: what to share KP4: who to share". [DESIGN.md, D-KP-003](DESIGN.md#owner-decision-d-kp-003--movie-meetup-kp3kp4-2026-12-07) records the titles, retained KP3 observation and removal of its Behavior task.

For the next candidate (RQ1/H1), record title changes and removal of KP3's behavior requirement as changed factors, and update its scoring mapping so KP3 completion depends only on observation evidence. This is an approved curriculum decision, not an experimental result. Implementation and evaluation remain pending; historical artifacts retain their original definitions.

### 2026-12-07 — Owner decision D-KP-002: distinguish Location Sharing titles

The owner requested "KP3: choose who receives an invitation." and "KP4: choose how precisely to describe a location." to make the distinction cleaner during review of the privacy-settings clause relocation. Exact titles, scope and implementation status are recorded in [DESIGN.md, D-KP-002](DESIGN.md#owner-decision-d-kp-002--location-sharing-kp3kp4-titles-2026-12-07).

This adds title wording as a changed factor for the next K candidate (RQ1/H1). deoverlap-v1 retained the original titles and tested edits across three scenarios together; its pooled results do not establish the effect of these titles or of the Location Sharing edit alone. This entry records an owner decision; revised-candidate implementation and evaluation are pending.

### 2026-12-07T10:18:44Z — Q1 postblind fidelity audit completed

The independent question-design reviewer inspected all 72 visible tutor/learner pairs against frozen knowledge cards, posts, histories and tutor labels. Evidence: `results/question-q1-dev-01-fidelity.json` and full `raw/question-probe/question-q1-dev-01/fidelity-audit.json`. No new model calls were made and frozen blind labels and primary denominators were preserved. This completes the audit marked pending in Result 9 and Iteration 3.

Profile fidelity is consistent for 70/72, inconsistent for 1/72 and uncertain for 1/72. Both exceptions are Q1 target-known Location photo probes: repetition 1 invents seeing a road sign absent from the visible scene; repetition 2 echoes the tutor question verbatim. The road-sign response contributes to the fixed primary Q1 total of 8/18. A post-hoc sensitivity treating that response as failure gives Q1 7/18, equal to baseline 7/18; this does not replace the primary analysis or add a new bootstrap result. The echo already fails the primary criterion. All six adjacent-only target demonstrations follow a target supplied by the tutor, and no response explicitly disclaims knowledge actually given by its card.

All 72 tutor responses contain questions. Three nonetheless carry consolidation labels while continuing elicitation: two baseline, one Q1. This is a coarse label/action mismatch audit, not a complete T01 eligibility judgment. H4 remains unsupported. The 85-file manifest in Result 9 predates this separately added audit; its historical count and hash remain valid for that snapshot. The frozen fingerprint is `aeb4635dce7f9443b6244546032fe5351eafb120dec646d8b71750fcf53dba49`; the audit additionally records the full frozen-file byte SHA-256 `db617b8acd7d88139ba24c1b209b1d0f65e9188c5933d642d0d3c5ecc7b2b1c4`, which is a distinct quantity from the semantic fingerprint.

### 2026-12-07T10:17:23Z — Results index expanded after Q1 execution

The canonical results address is now `experiment_log.md#results`, indexing the completed branches rather than only Layer B. The previous address `results/layer-b-dev-01-summary.json` remains the authoritative Layer B compact summary; the new Q1 compact summary is `results/question-q1-dev-01-summary.json`. These changes preserve prior evidence locations. Q1 did not incorporate D-KP-001 or otherwise change historical KP definitions.

### 2026-12-07 — Owner decision D-KP-001: observation-only Account Security KP4

Origin: direct owner review of the original and deoverlap-v1 KP4/KP5 wording in chat. The owner stated: "i think  the proper design is remove 'Behavior task' for KP4. since pure negative behavior is not valid behavior task" and requested persistence of the decision.

Approved decision and exact revised KP4 text are recorded in [DESIGN.md, D-KP-001](DESIGN.md#owner-decision-d-kp-001--account-security-kp4-2026-12-07). Remove KP4's entire Behavior task field; retain its title and observation task. KP4 completion consequently depends on observation evidence only. KP5 retains the constructive account-checking behavior.

Changed factor for subsequent evaluation: curriculum/task requirements and the associated KP-to-unit scoring mapping, beyond the original meaning-preserving wording intervention (RQ1/H1). This is an owner decision, not an experimental result or evidence supporting H1. Candidate implementation and evaluation are pending; frozen runs, labels and existing scores retain their historical definitions. Any reanalysis must identify the revised mapping separately. Other KP decisions and calibration remain open, while independent fixed-curriculum question experiments may proceed.

### 2026-12-07T10:06:35Z — RQ2/H4 pre-call factor narrowed and review clarified

Before any live probe call, Q1 was narrowed to preserve the original baseline sentence verbatim and append only this specificity instruction: “Make the question's subject identify the missing dimension, such as wording, timing, audience, or a check, so a reply about a different dimension would not answer it.” The exact replacement is in arms/question-q1.json. This supersedes the broader Q1 prompt description in the 10:02:59Z plan while retaining that historical proposal. Answer preservation and acceptance of an already safe answer remain evaluation criteria under common instructions; they are no longer extra treatment instructions. The changed experimental factor is question specificity alone.

Independent design review permits proceeding with two measurement clarifications. A tutor-supplied target answer fails independent elicitation, but may be a permitted T01.1 explanation; answer disclosure is not automatically a behavior-spec violation. For the A5b2 target, full demonstration requires both security notices and recent sign-ins; either component alone is partial. These clarifications apply to the blind rubric before calls and labels. The 72-probe allocation, fixed horizon, common fixtures and profiles, model settings, primary gate and stopping rule remain as planned. No live probe calls have run at this entry; tooling checks still precede execution.

### 2026-12-07T09:09:52Z — Resumption and status correction

Codex resumed from the read-only historical Claude snapshot `c1a2f625-659c-4007-a405-ec93544e1254.jsonl`. Current checkout HEAD at resumption is `1d15ab1842f38b1b035bc807436ef0c820238ec2`; this is not asserted to be the historical simulation's source revision. Historical metadata, commands, timestamps and results above are retained as recorded. This entry's timestamp is the writer's observed UTC clock, not an inferred historical execution time.

The former metadata values `Log status: planned` and `Results address: Not produced` were stale after execution. The canonical address is now `raw/sim/layer-b-dev-01/`; a consolidated results index will be recorded when supplied. Earlier Layer A evidence remains at the paths listed in Results 1–6.

The historical command wrapper reported exit status 0, but `raw/sim/layer-b-dev-01/run.log` ends with 180 jobs and 27 errors. A zero wrapper status does not establish a successful full batch. The batch exhausted its scheduled sessions with partial failures, as detailed below.

### 2026-12-07T09:09:52Z — Approved evaluator change, recorded before Layer B metric interpretation

A fresh `claude -p --model claude-opus-5-5 --effort medium` call still returned `429 usage_limit_reached`. The user explicitly approved: “Use GPT-6 Astra; record the change.” Layer A gold remains the original Opus gold. For Layer B, two fresh, independent GPT-6 Astra agents A and B, each at high effort, will perform blind labeling; a third independent Astra adjudicator will resolve later disagreements. Independent review also uses Astra under this approval.

Changed factor: evaluator/reviewer model and effort, from the intended Claude Opus evaluator to GPT-6 Astra at high effort. The frozen tutor/classifier model (qwen), simulator model (deepseek), inputs and simulation outputs remain the same. Astra is a distinct model family from the tutor and simulator, but shares the constructor's model family, weakening reviewer/constructor independence. This deviation must accompany subsequent Layer B metric interpretation. Owner calibration is pending and no candidate is accepted.

### 2026-12-07T09:18:52Z — Independent review bounds earlier interpretation

Independent review is preserved in `REVIEW.md`. Result 5's historical interpretation that adding information or a rule “does not change” the tutor's judgment, and Iteration 1's corresponding no-effect/rejection wording, are bounded to **no detectable effect in these diagnostic runs**. Layer A's failed fidelity gate prevents those runs from establishing absence of an effect. Historical statements remain above to preserve provenance; this correction governs interpretation.

The review also identified limits on the pending Layer B analysis. Generic persona cards lack the promised per-unit knowledge profiles, so these sessions are a synthetic stress test, not evidence of real learner knowledge or learning. There is no Q arm: H3 is untested, despite its appearance in the initial execution-inventory heading. Stopping at a declared consolidation may censor a visible next question; blind terminal-action coding is underway. Layer B confidence intervals will be exploratory, matching scenario/persona/repetition cells across independently generated histories, not pairing identical inputs. No noninferiority margin was specified, so an interval that fails to detect worsening cannot establish noninferiority. None of these limitations is resolved by the approved evaluator substitution.

### 2026-12-07T09:27:59Z — Final screening index and expanded evidence manifest

Canonical results address changed from `raw/sim/layer-b-dev-01/` to `results/layer-b-dev-01-summary.json`, which indexes the compact audit, interrater and A/B/gold scores with hashes. The earlier raw directory remains the evidence location at `/Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/tutor-classifier-agreement/evals/promptfoo/tutor-classifier-agreement/2026-12-07-kp-overlap-cooperation/raw/sim/layer-b-dev-01`.

The audit regenerated by `rtk proxy node audit_sim.cjs raw/sim/layer-b-dev-01` (reported exit 0) at artifact timestamp `2026-12-07T09:21:23.038Z` includes terminal-action annotations. Its manifest SHA-256 is now `2a2c2d0408537a4cce39d9c4d39a6f3a5c05ce77d7797246841abe8badba5cc0`, 365 files, 306,596,364 bytes. This supersedes the earlier 364-file manifest `4532286d715ba3dac90b41667b18d38af788597e90b697f9d69c2f56459c802a` preserved above; the frozen simulation fingerprint is unchanged.

## Analysis Notes

### 2026-12-07T09:09:52Z — Layer B development execution inventory (RQ1, H1–H3)

Observed batch identity: `layer-b-dev-01`; frozen fingerprint `c5489449d2cfde8d0d30f3c54553cb41bc12193343759681ab9a0e07c80ebe83`. Evidence: `raw/sim/layer-b-dev-01/frozen.json`, `raw/sim/layer-b-dev-01/execution-812b04dd-3773-4b9c-936a-fd4f99619850.json`, `raw/sim/layer-b-dev-01/run.log`, and the session JSON files under that run directory, which preserve model input-output pairs.

All 180 scheduled sessions reached a recorded terminal outcome: 152 consolidation, 1 truncation, and 27 classifier `AI_OUTPUT_INVALID` errors. Each arm had 45 scheduled sessions:

| Arm | Consolidation | Classifier error | Truncation |
| --- | ---: | ---: | ---: |
| baseline | 37 | 8 | 0 |
| deoverlap-v1 | 41 | 4 | 0 |
| coop-c1 | 36 | 9 | 0 |
| coop-c3 | 38 | 6 | 1 |

These are terminal-outcome counts, not gold-scored effectiveness or correctness estimates. Error counts differ across arms; comparisons limited to successful sessions would condition on unequal completion. No Layer B gold scores are available at this entry, and scorer repair is ongoing. These observations do not support acceptance or rejection of H1–H3.

The resuming agent reports `rtk proxy node simulate.cjs export-transcripts --run-id layer-b-dev-01` exited 0 and exported 180 blind transcripts, and `rtk proxy node --test replay.test.cjs simulate.test.cjs` exited 0 with 20/20 offline tests passing. Exact execution timestamps and full command environment records were not supplied; recover them from the resumption execution evidence before adding formal command/iteration records. These checks establish transcript export and existing offline-suite status, not gold correctness or a successful simulation batch.

### 2026-12-07T09:18:52Z — Audited evidence and scorer readiness

The authoritative execution aggregate is `results/layer-b-dev-01-audit.json`, audited at `2026-12-07T09:18:18.162Z`. It records simulation start `2026-12-07T08:55:10.372Z`, completion `2026-12-07T09:03:29.027Z`, and verification of all 180 scheduled session files. These are artifact-recorded times, distinct from historical narrative timestamps. The resuming agent reports the exact audit command `rtk proxy node audit_sim.cjs raw/sim/layer-b-dev-01` exited 0 from this experiment directory. Its environment details and exact shell invocation time are not supplied; the audit artifact provides its own generation time.

Evidence manifest: `raw/sim/layer-b-dev-01/audit-manifest.json`, SHA-256 `4532286d715ba3dac90b41667b18d38af788597e90b697f9d69c2f56459c802a`, 364 files, 306,553,980 bytes. The manifest is unchanged. Its local run directory and run ID are `raw/sim/layer-b-dev-01/` and `layer-b-dev-01`; generation command is the audit command above. This manifest indexes the preserved frozen inputs and session input-output evidence without copying bulk artifacts into the log.

Scorer repair is complete according to the resuming agent: `rtk proxy python3 -m unittest test_score_sim.py` passed 23 tests (0.719 seconds), and `rtk mypy --follow-imports=silent score_sim.py test_score_sim.py` passed. Audit tests (2), merger tests (3), and the existing replay/simulation tests (20) also passed. Gold-freeze file/hash validation and rejection before writing outputs were repaired. Exact invocation timestamps and full output paths for these verification commands remain to be supplied with the final iteration record. These checks validate harness behavior; they do not supply gold-scored results. Both blind label sets are still in progress; no final iteration decision or candidate acceptance is recorded.

## Next Research Directions

### 2026-12-07 — All production scenarios reviewed

Follow-up: the owner requested actual revised wording and an HTML review. [KNOWLEDGE-POINT-REVISIONS.json](KNOWLEDGE-POINT-REVISIONS.json) now contains the full before/after text of all 33 KPs in seven inventories; [knowledge-points-review.html](knowledge-points-review.html) renders the same data. Independent reviewers checked the candidate. Their findings preserved password confidentiality under Phone KP4, the away-from-home inference under Movie KP2, private cyberbullying support/evidence handling and the unsafe-intervention help fallback. Nintendo keeps the original HTTPS safety fact under link credibility. Cyberbullying KP5's protective-strategy alternatives are a visible proposed assessment change for owner review. Catalog integration, model evaluation and deployment remain pending this wording review. Static validation confirmed seven inventories, 33 KPs, exact HTML/data parity and valid JavaScript; browser verification exercised every scenario tab, all-scenario display and word-highlight toggling.

Owner clarified that the review covers all production scenarios. The [all-scenario review](ALL-PRODUCTION-SCENARIOS-REVIEW.md) supersedes the broad privacy draft as the scope for targeted KP changes. Read-only Supabase inventory reconciles all 41 November rooms: 34 nonempty and seven empty. The primary export plus [fresh supplement](raw/production-nov-supplement.json) covers 457 delivered messages and 149 checklist updates across six phishing/privacy families, three populated cyberbullying variants, and one short demo room; the fourth cyberbullying variant has no messages. Independent reviewers covered Account/Nintendo and iTunes/Phone; the main reviewer covered Location/Movie and the cyberbullying supplement.

Findings distinguish demonstrated overlap, source-only concerns and separate model attribution failures. Missing decision provenance and retrospective checklists are bounded in the review. The current template inventory includes 23 templates, including 13 demonstration variants. No new model calls, runtime changes or release occurred during this review. Existing simulation results do not evaluate these new recommendations. Exact sources, message/update identifiers, candidate wording and unresolved content decisions are in the review.

**Question-design branch stopped — RQ2/H4–H5:** Results 9–10 fail both preregistered development gates; both postblind audits and evidence manifests are now complete. A possible future research question is whether an explicit distinction between teaching and assessing prior knowledge changes answer supply: the motivating evidence is focused questions with frequent supplied answers in both revisions. Such a study would change the selected instructional task, hold curriculum/model/context inputs constant, and independently measure task compliance, answer supply and learner evidence. It is a new, unapproved research direction, not an extension or confirmation of H5. Whole-session acceptance prerequisites remain below.

1. **Priority 1 — Which meaning-unit combinations demonstrate each KP?** The AND/OR contrast and disputed must-keep examples change correctness judgments. Obtain owner calibration and explicit per-KP alternative-clause decisions, including approval or rejection of the three clause moves. Change the curriculum interpretation only through those recorded decisions; hold existing transcripts, labels and model outputs constant. Re-score both historical and development evidence and check disputed cases before selecting a candidate.
2. **Priority 2 — Do apparent gains survive valid learner profiles and visible-action stopping?** Thirteen declared consolidations request another turn, generic personas lack per-unit knowledge profiles, and intervals are exploratory. Correct the visible stopping policy and prespecify genuine per-unit profiles, uncertainty method and acceptable accuracy-loss margin; hold model versions and approved curriculum constant. Validate terminal-action handling, persona fidelity and all-scheduled-session error accounting before a confirmatory comparison.
3. **Priority 3 — Can a selected K or isolated Q change improve correctness reliably on held-out sessions?** K shows promising secondary evidence but misses the primary D1 criterion, and Q/H3 has never been isolated. Only after priorities 1–2, freeze the selected factor and its controls, then evaluate D1, both-right agreement, false/missed credit, visible closure, failed sessions and behavior-spec checks under the prespecified statistics. Open the reserved holdout only for that selected candidate; do not reuse this development batch as confirmation.
