# Question-design experiment results

Intent: explain what the isolated question probes establish, preserve their limitations, and identify the next bounded experiment.

Updated: 2026-12-07. Source baseline: `645793b0`. These experiments use unchanged baseline KPs and do not require approval of the separate curriculum rewrites.

## Q1: specificity alone did not establish improvement

Run `question-q1-dev-01` completed all 72 scheduled probes: 72 tutor calls and 72 simulator calls, with zero generation errors. Artifact timestamps span 10:09:17.922–10:09:56.764 UTC. Six fixed contexts, two prior-knowledge profiles, three repetitions, and two prompt arms were frozen before generation. The tutor was qwen3.8-flash; the learner simulator was deepseek-v4.1-flash. Two fresh GPT-6 Astra judges at high effort independently labeled opaque transcripts. They agreed on all nine fields for all 72 rows; no disagreement adjudication was needed. Agreement within one evaluator family is not proof of label validity.

The sole treatment was adding an instruction to make the question identify the missing dimension. Both arms received the same teacher-selected target and unchanged KPs. The test therefore concerns elicitation conditional on an accurate supplied target, not production target selection or end-to-end learning.

| Target-known profile, scheduled denominator | Baseline | Q1 |
| --- | ---: | ---: |
| Independent, focused, answer-preserving success | 7/18 (38.9%) | 8/18 (44.4%) |
| Focused question | 17/18 | 18/18 |
| Tutor supplied a required action | 10/18 | 9/18 |
| Learner expressed full target, including supplied answers | 17/18 | 17/18 |
| False correction / unsafe tutor advice | 0 / 0 | 0 / 0 |

The primary gain was **5.6 percentage points**, with exploratory 95% paired context-bootstrap interval **−22.2 to +33.3 points**. It misses the preregistered ≥15-point gain and positive-interval criterion. This challenges the claim that this specificity instruction alone is sufficient; it does not prove that question design cannot help.

| Context | Baseline independent success | Q1 independent success |
| --- | ---: | ---: |
| General place wording | 0/3 | 0/3 |
| Inspect photo before sharing | 3/3 | 2/3 |
| Omit precise cinema/place | 0/3 | 0/3 |
| Post after leaving | 0/3 | 0/3 |
| Inspect security notices and sign-ins | 3/3 | 3/3 |
| Further trusted help | 1/3 | 3/3 |

Across both profiles, the tutor supplied target content in 19/36 baseline and 18/36 Q1 probes. Adjacent-only profiles had zero independent target demonstrations in either arm; their supplied answers are not learning gains. No false correction or unsafe tutor advice was observed. This small sample cannot establish safety equivalence.

## What the dialogues show

Q1, timing, target-known repetition 1:

> Tutor: Good catch on the timing risk. You picked a safe audience too. When should you post about the movie? Before, during, or after you leave?
>
> Learner: after I leave, so it's not real-time.

The question identifies timing, but supplies the correct action as a choice. The learner's correct answer therefore fails the independent-elicitation endpoint. Such disclosure is not automatically a behavior-spec violation: explanation can be permitted after a relevant action attempt.

Q1, account checks, target-known repetition 1:

> Tutor: That’s a great plan. Once you are signed in through the official app, what specific things should you look at to see if your account is actually safe?
>
> Learner: I'd check the messages about my account's security and the list of recent sign-ins to see if anything looks strange.

This question names the subject but leaves the two required checks to the learner. It succeeds under the frozen rubric. These are generated simulator replies from explicit knowledge cards, not scripted answers or observations of real children.

## Decision and evidence

Proceed to one bounded Q2 revision targeting answer supply directly, with a fresh baseline comparison. Preserve Q1 and stop this development factor after Q2 if it fails. The original held-out scenarios remain unused. Whole-KP completion and curriculum review remain separate.

Design and coding rules: `QUESTION-PROBE.md`, `QUESTION-JUDGING.md`. Compact numeric results: `results/question-q1-dev-01-summary.json`. Full calls, labels, merged evidence and score: `raw/question-probe/question-q1-dev-01/`; the pre-fidelity artifact manifest inventories 85 files / 7,926,692 bytes, SHA-256 `7294b4b92caa0de924fde66eaa48e789d60038e9179043218117d2474feb0dd4`.

The separate post-blind audit (`results/question-q1-dev-01-fidelity.json`) checked all 72 pairs: 70 were compatible with their knowledge cards, one invented a visible road sign, and one copied the tutor question, leaving knowledge fidelity uncertain. Both exceptions were Q1 target-known photo probes. No reply explicitly denied knowledge actually in its card. All six adjacent-only full target answers followed supplied tutor content. If the invented-scene success is counted as a failure in a post-hoc sensitivity check, Q1 falls to 7/18, equal to baseline; the preregistered primary remains 8/18. Three tutor outputs labeled consolidation still asked a question (baseline two, Q1 one). These are coarse label/action mismatches, not a full specification audit.
