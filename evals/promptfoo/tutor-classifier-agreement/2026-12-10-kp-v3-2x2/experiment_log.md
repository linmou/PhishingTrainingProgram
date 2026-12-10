# KP v3 × prompt alignment preregistration

Intent: register factors, hypotheses, estimands and decision rules before any model-generated experiment data exists.

Updated: 2026-12-10. Source baseline: `978cda3e336bc857df12c46b1c9418afe5b2a21e`. Status: build and mocked verification; semantic experiment pending.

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
