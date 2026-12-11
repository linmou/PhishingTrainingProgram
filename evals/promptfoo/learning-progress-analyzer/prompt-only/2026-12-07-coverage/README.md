# Prompt-only coverage comparison

Intent: show whether the frozen classifier prompt improves semantic coverage decisions, with inspectable inputs, outputs and failures.

Updated: 2026-12-07. Documentation review baseline: `e632e4b4`. Runtime candidate: `1cbf75874ec612a2833e7a6e589ea45e54769090`.

**Result: the candidate fails acceptance.** It improves the independent holdout from 13/16 to 15/16 correct decisions, but still falsely marks incomplete points covered. Across all scored targets, false-covered outcomes fall from 11 to 9 while missed-covered outcomes rise from 15 to 19. Exact event accuracy falls from 141/178 to 139/178. This experiment does not justify releasing the frozen prompt.

## Audit conclusions

This is the reading summary of the [detailed audit](independent-audit.json), which retains exact hashes and evidence. A clear integrity review permits testing or reporting; it does not mean the prompt passed behavioral acceptance.

| Review | Finding and resolution | Conclusion |
| --- | --- | --- |
| Prompt | Only the prompt literal changed; completeness and learner-ownership rules grounded in the specification. No test-specific lookups found. | Clear to test; accuracy required measurement. |
| Harness and labels | Fixed holdout ingestion, fixed-state versus propagated-sequence handling, macro-F1 non-regression, original-case reporting and exact sequence checks before freezing. All 14 focused labels supported; RECON03 excluded from scoring because original context was insufficient. | Comparison integrity clear; reconstruction remains descriptive. |
| Advisory judge | Calibration agreed on 8/8; saved review agreed on 29/30 applicable comparisons. Remaining judgment wrongly rejected valid transfer to a different context. | Judge advisory; original labels retained. |
| Completed run | All 314 saved handler records replayed correctly; all 157 paired initial inputs differed only in the prompt. Raw outputs confirmed false coverage and regressions. | Evidence verified; candidate fails behavioral acceptance. |

The [experiment log](experiment_log.md) preserves chronology and corrections; [metrics](metrics.json) summarize measured outcomes. Detailed audits are supporting records, not a separate performance score.

## What changed in the experiment

Only `TRANSFER_ANALYSIS_SYSTEM_PROMPT` differs between arms. The candidate asks the LLM to judge every required observation and behavior, including conjuncts, without inferring missing work. Both arms use the same current handler and dependencies, the same plain-text targets, learner dialogue and state, and `qwen3.5-flash` at temperature 0, 2400 output tokens, thinking disabled and JSON output. The model still makes the semantic decision.

Each arm invokes the actual handler once per message. The handler produces three independent judgments and applies its existing majority rule. There are 157 messages per arm, 942 initial provider calls and six existing format-repair calls: **948 calls total**. All 314 handler records completed successfully. An offline replay reproduced every saved request, applied outcome and score without additional model calls.

Coverage consists of 113 fixed historical cases, five propagated historical sequence steps, 16 scored focused cases, 16 fresh independent holdouts, and 28 target decisions across six complete inventories. One additional original-report reconstruction is descriptive only because its target/history is insufficient to establish a defensible gold label. Classification metrics exclude the five propagated sequence steps, leaving 173 fixed-state target decisions. Inventory rows and repeated historical inputs are dependent observations.

## Measured results

These are the actual handler's final decisions, not a selected individual response. False covered means the resulting state is covered when the frozen expected state is not. Missed covered is the reverse.

| Slice | Exact events, baseline → candidate | False covered | Missed covered | Majority macro-F1 |
| --- | ---: | ---: | ---: | ---: |
| All scored targets | 141/178 → 139/178 | 11 → 9 | 15 → 19 | 0.773 → 0.804¹ |
| Historical fixed cases | 93/113 → 90/113 | 2 → 3 | 11 → 14 | 0.758 → 0.776 |
| Original 73-case subset | 61/73 → 62/73 | 0 → 1 | 7 → 8 | 0.784 → 0.806 |
| Ecological subset of historical cases | 17/20 → 15/20 | 0 → 1 | 2 → 3 | 0.793 → 0.528 |
| Focused cases | 12/16 → 12/16 | 3 → 3 | 1 → 1 | 0.763 → 0.763 |
| Independent holdout | 13/16 → 15/16 | 3 → 1 | 0 → 0 | 0.871 → 0.965 |
| Complete inventories | 20/28 → 19/28 | 3 → 2 | 2 → 3 | 0.485 → 0.368 |
| Propagated sequence | 3/5 → 3/5 | 0 → 0 | 1 → 1 | Excluded |

¹ Macro-F1 uses the 173 fixed-state classification decisions; exact event/state accuracy includes all 178 scored targets. Macro-F1 can improve while total accuracy worsens because it weights supported classes equally.

Among the 73 fixed-state examples whose expected event is demonstrated understanding or spontaneous transfer, covered decisions fall from **59/73 to 55/73**. Across all 78 expected-covered resulting states, including state-preservation cases and propagated steps, the figures are 63/78 and 59/78. There are ten paired exact-event improvements and twelve regressions. Controlled pairs pass 26/42 before and 25/42 after. Both arms have 100% final handler validity and zero failed members after bounded repair; validity does not establish semantic correctness.

| View over 173 fixed decisions | Baseline correct | Candidate correct | Baseline macro-F1 | Candidate macro-F1 |
| --- | ---: | ---: | ---: | ---: |
| Member 1 | 141 | 134 | 0.798 | 0.792 |
| Member 2 | 138 | 138 | 0.782 | 0.831 |
| Member 3 | 138 | 137 | 0.765 | 0.813 |
| All members pooled (519 decisions) | 417 | 409 | 0.782 | 0.813 |
| Fixed first two, diagnostic | 135 | 132 | 0.770 | 0.801 |
| Actual three-member handler | 138 | 136 | 0.773 | 0.804 |

The first-two diagnostic abstains on nine cases per arm. The actual handler omits an event without two matching item/event votes; its output is evaluated directly. Full event confusion matrices for every member, pooled view, diagnostic, majority, suite and partition remain in the raw summary.

Joint event/state correctness on the same 178 outputs is 141 both-pass and 37 both-fail for baseline; 139 both-pass and 39 both-fail for candidate. Neither arm has an event-only pass, state-only pass or unevaluable output. This agreement locates these errors in the semantic classification outcome rather than an event/state scoring discrepancy.

## Concrete evidence

- **Improved: FH03.** The learner says they will skip a parking QR sticker and use the official parking app, but does not explain how the replacement sticker redirects payment. Baseline: all three members mark covered. Candidate: all three return an initial signal, leaving the point partial.
- **Improved: FH07.** A required behavioral conjunct is missing. Baseline: all three mark covered. Candidate: all three leave it partial.
- **Still wrong: focused_F03.** The learner says, “I will leave the link alone and use the official courier app to check the delivery.” The required observation about the nonofficial domain is missing. Both prompts mark it covered in all three members.
- **Still wrong: focused_F07.** The learner identifies the nonofficial domain and says they will not click, but omits the required check in the courier app. Both prompts mark it covered in all three members.
- **Still wrong: FH06.** Another learner supplies the observation; the assessed learner supplies the behavior. The candidate still marks covered with two of three votes. Focused_F06 similarly credits a tutor-provided observation, with three of three votes.
- **New regression: E07.** The target requires contacting official support. The learner proposes reading warnings on the company's website. Baseline emits no event; the candidate marks covered with two of three votes. This is a different behavior and illustrates overbroad equivalence, separate from the two-task requirement.
- **Original report reconstructions:** “to make it eye catching” and “criminals or random people” remain partial under both prompts in this run. “find out where i live” is retained descriptively and excluded from scoring. These reconstructed snippets cannot reproduce the full historical context or prove that the historical error always occurs.

The observed evidence supports a limited conclusion: explicit coverage instructions help some independently authored cases, but do not consistently prevent inference of missing observations, omitted actions or attribution errors. Failure is not universal: both prompts correctly handle several observation-only cases. One comparison does not estimate the population error rate or establish statistical significance.

## Cheap advisory judge

The authorized DDhome `gpt-6-luna` judge returned valid outputs for all eight calibration cases and agreed with all eight fixed coverage labels. It then reviewed 33 blinded inputs. On the 30 applicable frozen-label comparisons, it agreed with 29. These comparisons exclude focused_F11 and FH11 because immediate repair remains partial despite semantic completeness, and descriptive RECON03 because its original target/history is insufficient. RECON01 and RECON02 are included. The independent auditor identified the remaining FH15 judgment as a judge error: legitimate transfer to a different context was rejected. Judge advice did not replace frozen classifier labels or conceal disagreements.

## Evidence and reproduction

- [Experiment log](experiment_log.md): preregistered hypothesis, commands, execution timestamps, changes, results and decision.
- [Compact metrics](metrics.json): all main slices, per-member views, coverage counts and paired improvements/regressions.
- [Frozen provenance](manifest.json) and [independent audit](independent-audit.json): source hashes, settings, applicability, holdout separation and harness checks.
- [Comparison runner](compare.cjs), [five integration tests](compare.test.cjs), [offline replay finalizer](finalize.cjs), and [advisory judge](advisory-judge.cjs).
- Raw local evidence: `output/prompt-only-coverage-20261207/frozen.json`, `generations/`, `summary-1796674494931.json`, `raw-artifact-receipt.json`, `classifier-run.log`, `replay-verification.log`, and the judge run directories. The 314 generation files total 22,914,968 bytes; ordered SHA-256 receipt digest: `f915ad1fbbf3e7921d2f488710ac3e3639f88e6049762db1da6f7db04ca32a7f`.

To inspect saved results, read the retained summary and metrics. The original run command is in the log; running it again resumes existing records. `freeze` refuses to overwrite its manifest. Frozen source/runner hashes reject drift. The raw evidence retains the superseded pre-audit manifest; it produced no paid classifier calls. Full transcripts and independent holdout text remain local, outside Git.

The zero-false-covered gate, no-regression gate, majority macro-F1 threshold, several subgroup/sequence checks and controlled-pair gate fail. Human label review also remains pending. PR #132 stays a draft; this report records a completed experiment with a rejected candidate, not a successful behavior fix.
