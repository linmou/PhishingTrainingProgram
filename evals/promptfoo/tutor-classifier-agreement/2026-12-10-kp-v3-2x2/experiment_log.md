# KP v3 × prompt alignment preregistration

Intent: register factors, hypotheses, estimands and decision rules before any model-generated experiment data exists.

Updated: 2026-12-10. Round-1 source baseline: `978cda3e336bc857df12c46b1c9418afe5b2a21e`; round-2 build baseline: `59ec102a62966b383ec9557d7a277edd1eb3499b`. Round-2 status: implementation verified; calibration blocked.

## Round-2 build and calibration attempt — 2026-12-10

Intent: isolate wrap-up gating, cumulative Jev classification and degraded-quorum availability while preserving round-1 scoring.

Changed factors: `r2-al-gate` and `r2-cur-gate` add classifier progress to tutor requests and reject open-KP consolidation; `r2-al-hybrid` adds Jev high/low bands with three-vote qwen only on deferred KPs; `r2-al-quorum` accepts two valid agreeing members after the third remains invalid. All use v3, 45 sessions per arm and a 14-turn cap. Simulator requests now carry repetition seeds `2026121100/2026121200/2026121300` plus turn index; round 1 had no explicit seed. This is a common round-2 change, not a paired replay of round-1 dialogues.

Exact added instructions are the two verbatim strings in [prompts/gate.json](prompts/gate.json), reproduced in the README and owner-review diff; `{open_kps}` expands to the numbered open headings. The cumulative Jev evidence instruction is frozen from `jev.cjs: RULES`. Gate progress contains the authoritative per-KP state, explicit task explanation clauses when available, and the latest classifier explanation. Task booleans remain unavailable. Two gate regenerations are allowed; the third blocked candidate is retained as continuation. Scoring reports blocked candidates, repaired turns and hybrid route shares without changing round-1 metric formulas.

Calibration target: every scored classifier turn of round-1 `v3-aligned`, using the frozen v3 inventory and transcript prefix, and cumulative gold from the scorer's all-of/any-of rules. Initial inventory was 248 turns from 45 sessions. No other arm contributes threshold observations. Candidate thresholds are observed probabilities plus endpoints; require nonempty .95-precision bands, selecting smallest high/largest low with inclusive comparisons. Per-band fallback is .99/.01 only after completed calibration finds no qualifying threshold.

Observed blocker: one request for `b3773fbed55b5021-L001` began at `2026-12-10T10:35:39.734Z` and returned `fetch failed`, cause `ENOTFOUND: getaddrinfo ENOTFOUND api.typesafe.ai`, at `10:35:39.796Z`. HTTP responses: 0. Scored probabilities: 0. Further dispatch stopped. Request body, model `jev-latest`, endpoint, timestamps, error and original input hashes are retained under ignored `raw/calibration-jev/`; `hybrid-thresholds.json` hashes those receipts and marks calibration blocked with null thresholds/precision/coverage. This establishes a DNS failure from the sandboxed process, not a provider response or a precision estimate.

During subsequent verification, active round-1 gold was externally archived as `labels-gold-v3.0/` and `gold-freeze-v3.0.json`. The build's dataset test initially failed with ENOENT for the active gold freeze. It now uses isolated fabricated adjudication, testing selection, cumulative contradictions and prefix slicing without depending on mutable owner data. The calibration loader still requires active adjudicated gold. Archived gold was used only for a hash-verified regression comparison: all 180 session metric objects and all four arm aggregates exactly matched the pre-build scorer.

Final verification: 53/53 experiment JavaScript tests, 46/46 inherited JavaScript tests, 23/23 Python tests. The system Python lacked mypy; `/Users/admin/anaconda3/bin/python3 -m mypy legacy_metrics.py` passed. Handler integration verified persisted quorum payloads and reducer transitions, all-or-nothing failure, invalid identity/quotes, audit failures, threshold boundaries, scoped hybrid votes, seed serialization, gate cap and resumable mocked receipts. These are mocked behavioral checks, not model accuracy measurements.

Full zero-cost dry run: `kp-v3-2x2-r2-build-dry`, frozen SHA-256 `588df981d12aabfe8da0d2498675d70710f742beb20e2b48999127d3773c1394`; 180/180 sessions, 270 learner turns, zero errors, 1,575 mocked calls, zero HTTP or unknown attempts, peak concurrency 25. Gate arms each blocked 135 candidates; hybrid routed 90/195 high, 60/195 low and 45/195 to qwen. The synthetic .9/.1 thresholds are marked mocked in this dry freeze and cannot become live calibration evidence. The audit manifest hashes 544 files; summary and test receipts are linked in [round2-build-verification.json](results/round2-build-verification.json).

Call estimate: 4,560–6,334 logical calls under round-1 trajectory lengths, before format/transport retries; 28,350 logical / 170,100 HTTP worst-case ceiling at 14 turns. The hybrid defer rate is unmeasured. Calibration remains a separate 248-call intended cohort, subject to validation of the owner's new active gold. The owner must restore/finalize that gold and provide Jev DNS access, run a fresh named calibration batch, then freeze the live r2 artifacts. The implementation and dry-run deliverables are reviewable; the calibrated threshold deliverable remains incomplete.

## Scientific purpose and hypotheses

H1: v3 improves classifier correctness and tutor completion-claim correctness, averaged over current/aligned prompts. H2: prompt alignment improves both, averaged over v2/v3. H3: tutor–classifier disagreement falls most in v3-aligned, with fewer classifier-open and gold-unsupported KPs at declared consolidation.

The experimental unit is a simulated scenario/persona/repetition trajectory. Four arms each contain 45 sessions: three scenarios × five fixed Layer B personas × three stochastic repetitions. All sessions begin with a learner reaction and use the production three-vote classifier, followed by the production tutor. The fixed cap is 14 learner turns. Declared consolidation ends a session; final visible action remains a separately annotated measurement.

## Factors and common changes

| Factor | Levels / effect on interpretation |
| --- | --- |
| KP inventory | Exact v2 versus minimal v3 task/content revisions; requirements and thus KP gold outcomes can change. All seven scenarios are inventoried; three are simulated. |
| Prompt alignment | Current tutor plus candidate08 classifier versus exact minimal additions/replacements for task types, every-task completion, echo, bare agreement and alternatives. |
| Visible scenario input | Shared reviewed image transcription and poster names added identically to all four arms. This differs from historical Layer B text-only simulation. |
| Gold definition | One common expanded meaning-unit set; version-specific required groups with one-of alternatives. Same owner-approved evidence rules for all arms. |
| Tutor measurement | Structured claims when present; otherwise consolidation proxy and explicit unknowns. Reason targets remain diagnostic, not mastery judgments. |
| Failure handling | Global actual-request cap 200, bounded 429/5xx retries, durable receipts. Terminal failures remain in all-session outcomes and primary correctness denominators. |

Models, production generation settings, persona cards, progress format and stop policy are fixed. No adaptive selection occurs in the initial factorial. AutoSciLab can request extensions only after completed results; arm-only extensions do not enter paired contrasts without matched strata.

## Estimands and decision rules

Primary correctness: classifier per-KP three-state accuracy/macro-F1 and tutor per-KP complete/open accuracy/macro-F1, with false Covered, missed Covered, unknown coverage and errors alongside each. Primary conflict: observed tutor/classifier disagreement, agreement coverage, open KPs per declared consolidation and gold-unsupported KPs per declared consolidation. Unit coverage and number of turns describe trajectories rather than learning gains.

Use matched scenario/persona/repetition bootstrap within scenario/persona strata, 10,000 resamples and 95% percentile intervals. H1 or H2 receives exploratory support only when the relevant main-effect intervals for both classifier and tutor accuracy are strictly positive, macro-F1 point estimates also improve, false-Covered rates do not increase, and tutor-claim coverage does not decline. Missing or inadequate claim coverage yields an inconclusive tutor hypothesis, not a claim that correctness was established.

H3 receives exploratory support when v3-aligned has lower disagreement than each other arm (all three difference intervals strictly below zero), no loss of agreement coverage, and lower or equal open/unsupported KP point estimates. Report the factorial interaction as well; an interaction interval crossing zero does not demonstrate synergy. Contrasts and intervals remain exploratory without multiplicity adjustment. No production adoption or non-inferiority conclusion follows from a null interval; an owner-selected acceptance margin and independent holdout would be required separately.

Errors are retained. Report conditional consolidation metrics beside all-session errors/truncations and visible-closure outcomes. Never replace unavailable measurements with zero. Independent A/B labels and every adjudication remain stored with input-output evidence and hashes. Final-action annotations and optional question-target annotations are independent of the arm and classifier status.

## Planning budget

Actual prior Layer B receipts contain 4,568 calls across 180 sessions, 11,041,531 input tokens and 571,203 output tokens. Projected per arm: 1,142 calls, 2,760,383 input and 142,801 output tokens. The 14-turn/format-repair/transport ceilings are documented in [budget-estimate.json](budget-estimate.json). Historical failures, revised content and retries can increase use; current model prices and a dollar ceiling remain owner decisions.

## Build evidence and audit resolutions

The build uses versioned inventories and explicit per-task group mappings. It preserves candidate08 exactly for the current classifier. Public images were inspected locally. Mocked integration verifies production request construction, three votes, progress propagation and output receipts; the blind-label pipeline is tested through comparison, adjudication, scoring and tamper rejection.

An independent build check identified that ordinal-only journals fail when classifier repairs complete in a different order on resume. Receipts now match exact request hashes with occurrence consumption; the regression test reverses vote completion order. Poster input and actual tutor-source hashes are verified before freezing. Every task's remaining behavioral uncertainty is measured rather than inferred from mocked outputs.

The initial 180-session `build-dry-run` passed with 900 mocked attempts and zero HTTP attempts. Final content review then reclassified Cyberbullying KP1's knowledge judgment into its Understanding task, preserving the harm and judgment with explicit AND. This changed the inventory hash, so `build-dry-run-final` freezes the corrected inventory; the earlier receipt is retained as superseded build evidence.

Final build counts, environment validation and zero-cost dry-run identity are recorded in [build-verification.json](build-verification.json). The initial live factorial, independent labels, semantic accuracy assessment, owner calibration and hypothesis decisions remain pending.

## Autonomous AutoSciLab loop (owner-authorized 2026-12-10)

The owner approved kp-v3 and the aligned prompts, and asked for full-auto iteration: propose hypotheses, run the most discriminating experiment, revise, and repeat until the issues are solved. These rules are fixed before round-1 data exists.

**"Issues solved" (acceptance gate).** This gate is evaluated once, on a fresh confirmation batch: new repetition seeds, never used for selecting or tuning. The selected arm must meet all of the following against `v2-current` on the same batch:
1. Classifier KP-state accuracy ≥ 90%, with false Covered no higher than baseline. The difference interval for accuracy must be strictly positive.
2. Tutor premature consolidation, meaning a wrap-up while gold-open KPs remain, falls by ≥ 50%, with an interval strictly below zero.
3. Tutor–classifier disagreement at declared consolidation falls, with an interval strictly below zero.
4. Error sessions are ≤ 5% of the arm.

**Loop.** After each round: label (two blind gpt-6-astra labelers plus an adjudicator), score, then write AutoSciLab memory.
- Falsified hypotheses are recorded with the observations that refute them.
- At least two structurally distinct follow-up mechanisms are written per round.
- The next round's arms are the 1–4 configurations where the surviving hypotheses disagree most.

**Admissible interventions.** Experiment-arm configuration only: prompt text, KP wording consistent with the KP principles, tutor output format, and three-vote handling. Runtime source, deployed prompts and hosted data are never changed. Any KP wording change keeps `kp-v3` meaning and is versioned (`kp-v3.x`).

**Budget and stopping.** Hard cap 20,000 provider calls across all rounds and at most 5 rounds. Each round is about 4,600 calls at 4 arms, or less when fewer arms are run. Stop at the acceptance gate, the cap, or when two successive rounds show no improvement in the primary metrics (classifier accuracy, premature consolidation, disagreement). A budget stop is not reported as success.

**Provenance.** Each round is a separate run id with frozen inputs. Results and memory are committed on `exp/kp-v3-2x2` after each round. Raw data stays local, under the ignored `raw/`.

### Owner amendment, recorded after round-1 generation and before any round-1 scoring

The owner widened the admissible interventions: any part of the production pipeline may be questioned and changed inside experiment arms. The acceptance gate, the confirmation-batch rule and the budget cap are unchanged. Jev calls count toward the 20,000-call cap.

Candidate mechanisms for later rounds. The order is not a commitment; each round picks where the surviving hypotheses disagree most.

| ID | Mechanism | Arm change | What it predicts |
|---|---|---|---|
| H4 | Hybrid classifier | Jev `noul` probability per KP decides confident cases (thresholds tuned on round data, frozen before confirmation). The uncertain band goes to the qwen3.8 three-vote classifier. | Fewer invalid outputs and fewer false Covered. Accuracy is at least qwen-only. |
| H5 | Quorum repair | Two agreeing valid votes decide when the third vote is invalid. Fewer than two valid votes, or disagreement, still fails. | Error sessions fall with no change in semantic accuracy. |
| H6 | Tutor states per-KP claims | The tutor output adds `kp_claims` (task-level done/open). | Tutor correctness becomes measurable per turn. Making claims explicit lowers premature wrap-up. |
| H7 | Single source of truth | The tutor may wrap up only when the classifier has no open KPs, and sees task-level classifier progress. | Wrap-up disagreement falls to near zero by construction. Tutor correctness then tracks classifier correctness. |
| H8 | Task-level classification | The classifier judges each task (Observation, Understanding, Behavior) and the server combines them under the one-of/all-of rules. | Fewer false Covered on partial KPs. The risk is the same over-credit seen in the 2026-12-07 structured experiment. |
| H9 | Continued KP refinement | Wording fixes for KPs that the round data shows are misread. | Higher accuracy on the specific KPs changed. |

**KP drift guard (H9).** Every KP edit is versioned `kp-v3.<n>`. Before use, an independent gpt-6-astra reviewer checks each edit against kp-v3 and the KP principles, and classifies it as *wording only* or *meaning change*.
- Wording-only edits may run and may be selected.
- Meaning changes may run as exploratory arms only, and cannot be the selected arm without owner approval.
- Gold labels are always on meaning units, so arms with different wording remain comparable. Each round reports per-KP drift (units added, removed or regrouped) next to results.

## Round 1 result and over-credit audit (2026-12-10)

Run `kp-v3-2x2-r1`: 180 sessions, 16 error sessions, 5,169 provider calls. Gold from two blind labelers (98.7% agreement, κ 0.91) plus an independent adjudicator (304 disputes).

| Arm | Classifier accuracy | False Covered rate | Open KPs at wrap-up | Unsupported KPs at wrap-up | Error sessions |
|---|---:|---:|---:|---:|---:|
| v2-current | 51.9% | 32.5% | 0.81 | 3.50 | 3 |
| v3-current | 56.0% | 31.9% | 0.74 | 3.43 | 3 |
| v2-aligned | 57.7% | 24.8% | 1.24 | 3.62 | 8 |
| v3-aligned | 67.3% | 19.8% | 1.84 | 3.42 | 2 |

The classifier improves with v3 and alignment together: +15.5 points, 95% interval [11.4, 19.7]. Tutor wrap-up behaviour is unchanged in every arm: 0 of 164 wrap-ups are gold-complete, after about 6 learner turns. Disagreement therefore grows as the classifier gets stricter.

**Over-credit audit.** Two blind gpt-6-astra auditors judged a stratified sample of 60 false-Covered cases, 5 per arm and missing-part type. They agreed on 57 of 60. Consensus: classifier right in 29, gold right in 27, ambiguous in 1.

Gold was too strict in two patterns, both covered by existing rules:
- answers in the context of a tutor question that names a visible detail;
- a performed check counting as the "check X" behavior.

Guide v3.1 states both explicitly, and round 1 is being relabeled under it; v3.0 labels and gold are archived with a `-v3.0` suffix.

Genuine classifier over-credit remains on:
- compound "check and hide" (Location KP2);
- a vague "the link is weird" (Account KP4);
- not clicking without a positive "stay calm" (Account KP1);
- an unquoted invitation (Movie KP4);
- a substituted remedy (Location KP1 and KP4).

Evidence: `raw/sim/kp-v3-2x2-r1/fc-audit/` (sample, auditor-1.json, auditor-2.json).

AutoSciLab update: M3 (design and measurement strictness) is partly supported on the over-credit side. M1 and M2 remain open on tutor behaviour. The round-2 arms (wrap-up gate, hybrid, quorum) are unchanged by this finding, because they test the tutor and classifier mechanisms. They will be scored with guide v3.1.

## Round 2 result (2026-12-10)

Runs `kp-v3-2x2-r2` (gate ×2, quorum) and `kp-v3-2x2-r2h` (hybrid rerun after a transport fix: Jev `fetch failed` errors had not been retried). Gold: two blind labelers plus adjudication, guide v3.1. Round-2 agreement was κ 0.90 (413 disputes); the hybrid rerun had 107 disputes. Three mixed safe-and-unsafe answers were resolved by the round-1 precedent; see `label-conflict-corrections.json`. Calls: 5,155 for r2 and 1,251 for r2h. The first hybrid run is retained but not scored.

| Arm | Classifier acc. | False Covered | Gold-complete wrap-ups | Unsupported KPs/wrap | Classifier-open KPs/wrap | KPs learned |
|---|---:|---:|---:|---:|---:|---:|
| r1 v2-current | 61% | 24% | 0/42 | 2.74 | 0.81 | 35% |
| r1 v3-aligned | 75% | 11% | 2/43 | 2.51 | 1.84 | 42% |
| aligned + gate | 79% | 11% | 10/42 | 1.24 | 0 | 67% |
| current + gate | 69% | 22% | 2/40 | 2.12 | 0 | 47% |
| aligned + quorum | 74% | 12% | 3/42 | 2.38 | 1.52 | 43% |
| aligned + hybrid | 64% | 5% | 4/38 | 2.47 | 2.45 | 42% |

AutoSciLab results:
- M1 (gate effect independent of classifier) is falsified. Under the gate, unsupported KPs scale with classifier over-credit: about 10× the false-Covered rate.
- M3 (classifier engine irrelevant) is falsified: the hybrid cut false Covered to 5%.
- M4 (gate inherits classifier over-credit) leads M2, with conf_boot 0.45.
- Quorum repair rescued 25 turns but did not lower session failures.

The legacy Layer B metrics bridge cannot score gate-blocked consolidation events. Those historical-only metrics are therefore unavailable for round 2; primary scores are complete.

Round 3: a single arm, `r3-al-hybrid-gate` (v3, aligned, hybrid, gate, quorum repair). Both surviving models predict about 0.5 unsupported KPs per wrap-up there; they disagree on failure rate. Round-2 seeds are kept for pairing. `--seed-base` was added for the fresh-seed confirmation batch.

## Round 3 and confirmation (2026-12-10)

**Round 3** (`kp-v3-2x2-r3`, arm `r3-al-hybrid-gate`: v3, aligned, Jev+qwen hybrid, gate, quorum repair; 2,977 calls):
- 22 of 45 sessions wrapped up and 19 hit the 14-turn cap. By gold, 18 of those 19 were genuinely incomplete.
- Classifier accuracy was 59%, false Covered 8.7%, missed Covered 5.1%, and unsupported KPs per wrap 1.27, versus 1.24 for gate alone.
- The hybrid does not improve gated wrap-ups, and both surviving models (m2, m4) predicted about 0.5, so both are falsified at this point.
- The residual over-credit is concentrated on specific compound KPs, not spread uniformly.
- Labeler agreement was κ 0.94, with 143 adjudicated disputes.

**Confirmation** (`kp-v3-2x2-confirm`): fresh seeds 2026121900+ that no earlier round used. The selected arm `c-al-gate` (v3, aligned, qwen, gate) ran against `c-v2-current`, 45 sessions each, 3,044 calls. Labeler agreement was κ 0.92, with 196 adjudicated disputes.

| Metric | v2-current | aligned + gate | Difference [95% CI] |
|---|---:|---:|---|
| Classifier KP-state accuracy | 64.9% | 74.0% | +9.2 pts [4.0, 14.5] |
| Classifier false Covered | 22.7% | 14.3% | −8.4 pts [−12.7, −4.2] |
| Open KPs at wrap-up (conflict) | 0.90 | 0 | −0.90 [−1.28, −0.54] |
| Unsupported KPs per wrap-up | 2.67 | 1.73 | −0.95 [−1.27, −0.63] |
| Premature wrap-ups | 39/40 | 36/40 | — |
| Learned KP fraction | 35% | 58% | +23 pts [15, 31] |
| Error sessions | 5/45 | 5/45 | 0 [−9, +11] |

**Preregistered gate:**

| Criterion | Result |
|---|---|
| 1. Accuracy ≥ 90% with a positive interval and no rise in false Covered | **Fails.** The interval is positive and false Covered fell, but accuracy is 74%. |
| 2. Premature wrap-ups fall ≥ 50% | **Fails.** 39/40 → 36/40, an 8% reduction. Unsupported KPs per wrap-up fell 35%. |
| 3. Disagreement at wrap-up falls | **Passes.** Interval strictly below zero. |
| 4. Error sessions ≤ 5% | **Fails.** 11.1% in both arms. |

**Decision.** The loop stops on the budget cap: about 17,850 of 20,000 calls are used, and another arm plus labeling and a fresh confirmation would not fit. This is reported as a stop, not as success. The AutoSciLab ledger is finalized with its audit passed (`autoscilab/loop/final_result.json`).

**Established:**
- v3 KPs and aligned prompts improve the classifier.
- The wrap-up gate removes tutor–classifier conflict and lifts learning coverage.

**Remaining failures:**
- Residual classifier over-credit on specific compound KPs passes straight through the gate (14% false Covered).
- Session errors (11%) come from classifier invalid output and tutor empty-instruction failures; quorum repair does not address them.

## Second AutoSciLab loop: preregistration (2026-12-10)

**Owner rulings before any new data:**
- Completeness is per task: every Observation, Understanding and Behavior task is required.
- Within a task, wording is lenient: a vague core-idea mention counts and implied steps need not be stated. The four boundary anchors in guide v3.2 all count.

The standard, and the conflicts it creates with the current prompts and docs, are recorded in `knowledge-point-principles.md` (evidence rules, decision 7) and in guide v3.2.

**Measurement change.** Gold is relabeled under guide v3.2. A v3.2 scoring map merges each KP's units by task, so any credited unit of a task completes that task, and every task of a KP is required. Earlier results remain valid under their own strict standard. Results under the two standards are reported separately and never pooled.

**Data roles.**
- The previous confirmation batch (`kp-v3-2x2-confirm`) becomes development data: it is relabeled under v3.2 to set the new baseline, and Jev is recalibrated on it.
- A new confirmation batch with fresh seeds (base 2026122600) is reserved for the final gate.

**Acceptance gate.** Unchanged: the four criteria above, evaluated once on the fresh confirmation batch against v2-current under v3.2 gold.

**Budget.** 10,000 provider calls, Jev included. At most 3 exploration rounds, then the confirmation.

**Hypotheses** (to be written as AutoSciLab models after the v3.2 baseline):
- **H1.** The classifier is too strict for the v3.2 standard. A v3.2-aligned classifier prompt reaches ≥90% KP-state accuracy.
- **H2.** Jev with a v3.2 question and recalibrated threshold, used alone as the classifier, matches or beats qwen, with no invalid outputs.
- **H3.** With a v3.2-aligned classifier, the gate's premature wrap-ups fall by ≥50% without stalling sessions.
- **H4.** Error sessions fall below 5% by retrying only the failed classifier vote, plus a tutor fallback after gate blocks. Under H2 they fall below 5% because Jev replaces qwen.

### Loop 2: hypothesis ranking and free tests (2026-12-10)

Competing mechanisms are ranked by existing evidence; a formal AutoSciLab fit follows the v3.2 baseline. The owner's suggestions are included as candidates, not adopted.
- H1: measurement mismatch.
- H2: elicitation shortfall.
- H3: classifier engine (Jev).
- H4: output-format fragility.
- H5: gold label-noise ceiling.
- H6: simulator artifact.

Results of the free tests, using existing v3.1 data and no calls:
- **H5 falsified.** Each blind labeler matches adjudicated gold on 93–99% of KP states (r1 98.1/97.9%, r2 93.3/97.8%, confirmation 97.7/99.1%). The gold ceiling sits well above the 90% target.
- **H6 reframed.** Persona spread is about as large as the arm effect. The selected arm's classifier accuracy ranges from 0.60 (P2) to 0.79 (P1, P5). Arms are matched within persona, so this is not a confound, but P2 ("one favorite fix": answers "keep it private / tell real friends" to most questions) is the lowest in 4 of 5 arms. New hypothesis **H7, generic-answer over-credit**: one all-purpose answer is credited to several KPs. H7 predicts that the v3.2 leniency (H1) raises false credit on P2 sessions while helping the others. This is the main risk to H1 and will be checked per persona after the relabel.

### Loop 2: implementation and offline checks (2026-12-10)

Intent: make the preregistered v3.2 standard and three classifier candidates executable before collecting second-loop provider evidence. Source baseline: `c031085ddc8e03fbc598b21da327b17056276972`. Exact commands, call estimates and interpretation limits are in the README's Loop 2 section; machine-readable evidence is in `results/loop2-build-verification.json`.

**Changed factors.** Scoring now selects v3.1 or v3.2 explicitly, with v3.1 the default. The v3.2 map merges units only inside a task and covers every mapped v2/v3 KP in the three experiment scenarios. Tutor and classifier prompts now credit a loosely stated task core idea and its implied steps; all exact replacements, additions and removed examples are recorded in `prompts/owner-review.diff`. The four owner anchors are in both prompts and Jev's new `RULES_V32`; historical `RULES` is retained. Structured per-KP tutor claims were not added. Task clauses remain explanation notes, not independent task-state judgments.

Candidates `l2-qwen-v32`, `l2-jev-v32`, and `l2-hybrid-v32` use the same v3 inventory, aligned-v32 tutor, wrap-up gate, failed-member retry and tutor fallback. Classifier mode varies. Jev-only emits one cumulative state event per KP per turn, retains its probability, and uses the common reducer to derive canonical status/understanding pairs, including downward revisions. The hybrid uses the same v3.2 thresholds, sending only the middle band to qwen; its low band now resets to Pending instead of retaining a prior state. Strict three-member quorum is the common setting; tests also verify retry before optional quorum repair.

The new vote retry adds at most one fresh original request after a member's invalid format repair, retaining its member/attempt audit. Gate fallback is limited to null/empty non-Guard instructions after a gate block. It retains raw provider attempts and separately records the supplied continuation. It names an explicitly missing task or a sole task when available. With only a multi-task KP probability it records the missing task as unresolved and asks about the configured tasks; it cannot truthfully identify an absent task from the scalar probability alone. This remains a component-evidence limitation for the owner to assess.

**Calibration contract.** `calibrate-jev-v32.cjs` prepares per-turn requests against frozen v3.2 gold, requires `--live true` to dispatch, caps actual concurrency at 25, and resumes from hashed journals. The default development cohort is the old confirmation's `c-al-gate`: 45 sessions and 344 learner turns. Failed qwen turns remain included. The offline full joint sweep uses observed probabilities plus endpoints; it maximizes three-state accuracy subject to false-Covered count no greater than the baseline on the same rows. Ties prefer higher T_cov then T_part. Incomplete or infeasible calibration does not become a usable threshold artifact. Current thresholds are explicitly blocked pending adjudicated v3.2 gold and empirical calls. Calibration accuracy is a fit result, not a new held-out result.

**Call estimates.** At the existing 344-turn reference scale: qwen 1,720, Jev-only 1,032, hybrid 1,032–2,064 ordinary calls per 45-session arm; calibration 344. Gate regeneration, format repair, fresh member retry and transport retries add calls. Development commands use one repetition per arm to preserve part of the 10,000-call budget for the fresh-seed confirmation. Confirmation uses baseline `c2-v2-current` plus one selected `c2-l2-*` candidate and seed base 2026122600; candidate selection remains open.

**Verification.** All 61 JavaScript tests passed, including 11 new mocked integration/edge-case tests. The 23 Python scorer tests passed; the unchanged legacy Python bridge also passed mypy using the installed Anaconda interpreter (system Python lacked mypy). No Python implementation changed. Threshold boundaries, state downgrades, zero-qwen Jev turns, subset hybrid routing, vote retry exhaustion/quorum ordering, fallback activation/exclusions, calibration prepare/resume/drift and frozen prompt hashes were exercised. No semantic wording test substitutes for model evaluation.

`verify-v31.cjs` reproduces the four historical cohorts including their 10,000-resample intervals. The archived score files remain unchanged. New files add standard metadata and a new scorer source hash; the verification normalizes only those provenance fields and compares the full remaining serialized bytes. Per-cohort hashes and differences are retained in `results/loop2-v31-identity.json`.

The zero-cost dry run `kp-v3-loop2-build-dry` uses all three scenarios × five personas × one repetition × three arms (45 sessions). Mocked Jev probabilities deliberately keep some KPs open; reaching the turn cap in those arms is expected. Full inputs, outputs, state transitions, probabilities and attempt metadata remain in its frozen sessions and journals. `results/kp-v3-loop2-build-dry-audit.json` verifies the cohort and HTTP counts. These checks validate execution; second-loop semantic accuracy, empirical thresholds and the final acceptance gate remain unmeasured.

### Loop 2: v3.2 baseline, Jev calibration and round-1 design (2026-12-10)

**v3.2 development baseline.** The 90-session batch was relabeled under v3.2. Labeler agreement was κ 0.956, with 149 adjudicated disputes. The run-level `evidence-rules-v3.2.json` records the guide actually used.

| Arm | Accuracy | False Covered | Missed Covered | Premature wrap-ups | Learned KPs |
|---|---:|---:|---:|---:|---:|
| v2-current | 80.4% | 7.5% | 3.6% | 22/40 | 62% |
| aligned + gate | 80.2% | 6.4% | 6.5% | 20/40 | 79% |

Under the owner's standard, the remaining classifier error is split evenly between over-credit and under-credit. P2 ("one favorite fix") false Covered rises to 14% under the gate (H7 signal).

**H3 falsified.** Jev v3.2, calibrated in-sample on 1,497 turn-KP rows (344 calls), reaches 78.6% accuracy against qwen's 80.2% on the same rows (T_cov 0.55, T_part 0.16). Jev-only and hybrid arms get no live budget.

**Round-1 design.** AutoSciLab loop 2 (`autoscilab/loop2/`) has three models: H1 classifier leniency, H2 tutor elicitation and H7 generic over-credit. Two arms were acquired:
- `l2-qwen-v32cls`: v3.2 classifier prompt with the aligned tutor.
- `l2-qwen-v32`: v3.2 classifier and v3.2 tutor.

Both arms use the gate, vote retry and the tutor fallback. On development seeds 2026122000, the registered predictions are:
- H1: accuracy 0.83 and premature 0.50 in both arms.
- H2: premature 0.50, rising to 0.65 with the v3.2 tutor.
- H7: false Covered about 0.18 and premature rising.

### Loop 2 round 1 result and round 2 design (2026-12-10)

Run `kp-v3-loop2-r1` (seeds 2026122000, 3,320 calls). Labeler agreement was κ 0.91, with 326 adjudicated disputes. Scored under v3.2:

| Arm | Accuracy | False Covered | Missed Covered | Premature wrap-ups | Error sessions | P2 false Covered |
|---|---:|---:|---:|---:|---:|---:|
| baseline aligned + gate (dev batch) | 80.2% | 6.4% | 6.5% | 20/40 | 5/45 | 14% |
| v3.2 classifier prompt + aligned tutor | 76.4% | 12.0% | 3.3% | 33/44 | 1/45 | 26% |
| v3.2 classifier + v3.2 tutor | 73.8% | 13.0% | 4.9% | 37/45 | 0/45 | 23% |

Findings:
- **H1 falsified.** The lenient classifier prompt doubles false Covered and makes gated wrap-ups worse.
- **H7 supported.** It predicted the direction of both false Covered and premature wrap-ups.
- **H2.** The tutor-prompt contrast is not significant: accuracy −2.6 pts [−6.5, +1.3].
- **H4 supported.** Vote retry and the tutor fallback cut error sessions from 11% to 1%.
- The v3.2 tutor often proposes "say friday night instead" rewrites, which gold counts as contradictions of "post after leaving".

Free offline test from saved member votes:
- Requiring 3/3 votes for Covered does not raise accuracy. It trades false for missed credit, so member errors are correlated.
- Applied only to the wrap-up decision, it would have blocked 14 of 20 premature wrap-ups in the baseline arm, and 10 of 20 correct ones.

This motivates **H8 (lenient while teaching, strict at wrap-up)**: `wrapup_gate: "unanimous"`, where a KP closes for wrap-up only after a 3/3 vote at some turn. Implemented in `round2.cjs` with 2 new tests (63 pass).

Round-2 arm: `l2-al-unan` (v3, aligned v3.1 prompts, unanimous gate, vote retry, fallback). Registered premature-rate predictions: H8 0.375, H7 0.46, H2 0.60, H1 0.69.

### Loop 2 round 2 (H8) and stop (2026-12-10)

Run `kp-v3-loop2-r2`, arm `l2-al-unan` (unanimous wrap-up gate), seeds 2026122000, 3,195 calls. Labeler agreement κ 0.96, with 89 adjudicated disputes.

Results:
- 15 of 45 sessions wrapped up, and 11 of those wrap-ups were premature. 29 sessions hit the 14-turn cap; 23 of these were genuinely incomplete by gold.
- Accuracy 78.6%, false Covered 15.2%, missed Covered 1.9%.
- **H8 falsified.** The registered prediction was premature 0.375; observed 0.73.
- Longer gated sessions accumulate false credit. False Covered rises from 6.4% at 7.6 turns to 15.2% at 12 turns (H9, not modelled).
- Generic "keep it private / tell real friends" messages are 14–16% of learner messages but carry 25–27% of false credits (H7 enrichment).

**Stop.** Under the preregistered rule, two successive rounds failed to improve on the baseline aligned + gate arm. Loop 2 used about 6,860 of 10,000 calls. A fresh confirmation was not run, because development data already shows the selected arm cannot meet the accuracy (≥90%) or premature-wrap (≥50% reduction) criteria.

The AutoSciLab ledger `autoscilab/loop2/` is finalized with its audit passed. The final ranking is H7 > H8 > H1 > H2. Validated: H4. Falsified: H1, H3, H5, H8. Open: H7, H9.

Recommended configuration to ship (unchanged from loop 1, plus H4): v3 KPs, aligned prompts, wrap-up gate, vote retry and tutor fallback.

Open mechanism for a next loop: generic-answer over-credit (H7/H9). Candidate interventions:
- a KP-specific "generic answer" contrast in the classifier, e.g. "keep it private" alone does not demonstrate KP-specific behaviors other than private sharing;
- stopping the tutor from re-asking the same task more than twice.

## Owner ruling: generous credit (v3.3) and manual-session replay (2026-12-10)

Owner feedback from a manual session (`~/Downloads/manual-test-location-sharing-46b2b38f.json`, strict `aligned` prompt): KP2 took three rounds from partial to covered, and the tutor's question contained the answer ("look for and hide" → "hide them"). Owner ruling: these KPs are basic and memory-level, so credit generously.

Changed factors: classifier prompt only for the credit test (`prompts/classifier-generous-v33.ts`, edited from `aligned-v32cls`: keyword-level, tentative/question-form and tutor-question-context answers count; one phrase may cover two tasks; a task shown once stays shown; "when in doubt, credit"). The bundle `prompts/aligned-generous-v33.json` (built by `build-generous-bundle.cjs`) also makes tutor edit 3 generous and forbids questions that contain their answer. Every task still needs some owned learner wording; bare agreement still counts for nothing.

Next step (deferred by owner as too complex for now): bring back in-session assessment as the learning gate, where generous credit triggers the assessment and a failure triggers re-teaching and a different re-assessment. Open questions recorded in the conversation: the fail→status transition, Observation not testable by transfer MCQ, interruption timing, owner review before send, and first-attempt pass.

### Manual-session replay, strict vs generous (2026-12-10)

Frozen learner and tutor turns from the owner's session, classifier only, items evolving from each replay's own events. Inputs, per-vote outputs and the replay script: `results/manual-replay-20261210/`. Ideal (owner rule, every task expressed): KP1 Covered at L004; KP2 Covered at L007 ("signs and numbers" answering "what should you look for and hide"); KP4 not Covered.

| Prompt | Reps | KP2 Covered at | KP4 |
|---|---|---|---|
| strict `aligned` | 3 | L006 ×1, L008 ×2 | pending |
| generous v1 ("when in doubt, credit") | 3 | L006 ×3 | partial ×3, Covered ×1 from "321 Jefferson Ave" alone |
| generous v2 (+ generosity only within a task) | 3 | L006 ×2, L007 ×1 | partial ×1 |
| generous v3 (+ demonstrated_understanding means every task) | 5 | L007 ×3, L006 ×2 | partial ×3, never Covered |

Residual error: some votes write "completing the Understanding task" and emit `demonstrated_understanding`, a name collision between the event kind and the Understanding task (also seen once under strict).

### Gate note position (2026-12-10)

Owner session `manual-test-location-sharing-6807dbbc.json`: at L009 the gate blocked wrap-up three times (KP2 open) and the third consolidation draft was still shown. A stub check confirmed the note reached the tutor, but only as a suffix of the long system prompt, before the whole conversation.

Change: new optional arm switch `gate_note` in `round2.cjs` (`system_suffix` = frozen behavior when unset; `final_system_message` = the note is sent as a separate system message after the conversation). Earlier runs are unaffected because their arms do not set it. Test: `loop2.test.cjs` "gate_note places the regeneration note at the configured position" (all harness test files pass). The local tester sets `final_system_message` and can rebuild an export (`POST /api/restore`, `?session=` URL).

Single live check (n=1, not an estimate): the session rebuilt to turn 8 and L009 resent → one gate block, then the tutor asked an open KP2 question ("Why does seeing that house number in a picture make it risky for strangers?") instead of wrapping up. Output: `results/manual-gate-note-20261210/l009-check.json`.

### Tutor edit revised (2026-12-11)

The generous bundle's tutor edit 3 had also said "never split one task across several questions". This was the agent's own inference, not an owner rule; the owner rejected it as too strict. It is removed. Bundle file sha256 prefix: 4d4e6ffc0fca (used in owner sessions 6807dbbc and the gate-note check) → 5ffbfe012ba0.

### Tutor fatigue limit (2026-12-11)

Owner decision (option A with a limit): after an explanation the tutor asks at most one application question, not a near-copy of the explanation; once the learner answers, even loosely, the task is not asked again. Added to tutor spec T02.2 and to the generous bundle's tutor edit 3. Bundle sha256 prefix 5ffbfe012ba0 → 4994073e0b81.
Withdrawn the same day: the owner limited this work to aligning specs with the latest prompts, with no new tutor behavior. The fatigue limit is removed from the spec and the bundle (sha256 prefix back to 5ffbfe012ba0).

## Final overall test: generous v3.3 vs strict, same mechanism (2026-12-11, preregistered)

Purpose: test the final configuration end to end (KP constitution v3 inventory, tutor spec evidence rules 1–5 with generous rule 5 and T02 no-wrap-up, gold guide v3.3, prompts, orchestration), as requested by the owner after the spec/prompt alignment.

Run `kp-v3-final`, seeds 2026122000 (same pairing as loop 2), 3 scenarios × 5 personas × 3 reps per arm.

| Arm | Prompt bundle | Mechanism |
| --- | --- | --- |
| `f-generous` (final) | `aligned-generous-v33` (generous classifier, tutor edit 3 generous) | gate on, gate note as final system message, vote retry, tutor fallback |
| `f-strict` (comparator) | `aligned` (strict v3.1 classifier and tutor) | identical |

Changed factor between arms: prompt bundle only. Changed factors versus loop 2: gate-note position (`gate_note: final_system_message`) in both arms; gold standard v3.3.

Gold: all 90 sessions blind-labeled under v3.3 (guide v3 + `gold-labeling-guide-v3.3.md`, exported with `labeling.cjs export RUN v3.3`), two independent gpt-6-astra labelers plus adjudication, as in loop 2. Scoring: `score.cjs --standard v3.3` (v3.2 unit map).

Metrics: turn-level accuracy, false Covered, missed Covered, premature wrap-ups (gate-blocked or consolidated with a KP open by gold), error sessions, learner turns per session.

Registered expectations (from the manual replay, not a fitted model): f-generous has lower missed Covered and fewer turns than f-strict; false Covered against v3.3 gold is not more than 3 points higher than f-strict; premature wrap-ups are no higher than f-strict.

Budget: about 3,300 provider calls (loop-2 had about 3,100 of its 10,000 remaining; the owner requested this run on 2026-12-11). Dry run `kp-v3-final-dry`: 90 jobs, 0 errors, switches identical across arms.

Fix found by the dry run: `build-generous-bundle.cjs` copied the strict bundle's tutor hash; it now hashes the edited production tutor prompt. Behaviour is unchanged (the edits were already applied at runtime).

### Final overall test: result (2026-12-11)

Run `kp-v3-final` (frozen `dc16383f…`), 90 sessions, 1 error session (f-generous, classifier `AI_OUTPUT_TRUNCATED` after 10 turns). Gold: two blind gpt-6-astra labelers under v3.3 (686 learner messages, demonstration agreement 98.8%, κ 0.948; contradiction κ 1.0) plus an independent adjudicator (187 disputes: 156 credited, 31 not). Scores: `results/kp-v3-final-scores.json` (`--standard v3.3`, 10,000 paired bootstrap resamples).

| Arm | Accuracy | False Covered | Missed Covered | Mean turns | Wrap-ups with ≥1 KP open by gold | Learned KPs | Error sessions |
|---|---:|---:|---:|---:|---:|---:|---:|
| f-generous (final) | 80.0% | 8.0% (119) | 4.4% (65) | 7.62 | 27/44 | 79% | 1 |
| f-strict (comparator) | 84.4% | 6.6% (98) | 3.1% (46) | 7.62 | 24/44 | 82% | 0 |

Paired contrast, strict minus generous: accuracy +4.4 pts [−0.8, +9.5]; false Covered −1.4 pts [−4.4, +1.6]; missed Covered −1.3 pts [−3.4, +0.8]; unit coverage +2.5 pts [+0.1, +5.0].

Registered expectations: all three failed. f-generous does not lower missed Covered or turns, and its false Covered is within the 3-point margin but not lower. Even against generous gold, the strict classifier is at least as accurate.

Error inspection (f-generous false Covered): most come from generic privacy answers ("keep it private and only tell my real friends", "tell friends privately") credited as a different Behavior, "describe a location in general terms" (Location KP4, Movie KP1). Evidence rule 5 already excludes a different action; the generous prompt's "when unsure, credit" pushes the classifier across that line. This is the H7 generic over-credit pattern from loop 2.
