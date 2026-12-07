# Question-design experiment results

Intent: explain what the isolated question probes establish, preserve their limitations, and identify the next bounded experiment.

Updated: 2026-12-07. Source baselines: Q1 `645793b0`; Q2 `b854470a2949ee8e37cb627d26d87a8f432c9988`. These experiments use unchanged baseline KPs and do not require approval of the separate curriculum rewrites.

Both tested prompt edits failed the preregistered independent-elicitation gate. Across two comparisons, all 144 probes completed (288 generation calls). The result challenges the sufficiency of these prompt instructions; it does not establish that question design is ineffective in general. Each comparison has its own newly generated baseline.

| Comparison, target-known primary outcome | Baseline | Candidate | Gain and exploratory 95% interval |
| --- | ---: | ---: | --- |
| Q1: identify the missing dimension | 7/18 | 8/18 | +5.6 points [−22.2, +33.3] |
| Q2: specificity plus explicit answer preservation | 7/18 | 8/18 | +5.6 points [−16.7, +27.8] |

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

## Q1 decision and evidence

Proceed to one bounded Q2 revision targeting answer supply directly, with a fresh baseline comparison. Preserve Q1 and stop this development factor after Q2 if it fails. The original held-out scenarios remain unused. Whole-KP completion and curriculum review remain separate.

Design and coding rules: `QUESTION-PROBE.md`, `QUESTION-JUDGING.md`. Compact numeric results: `results/question-q1-dev-01-summary.json`. Full calls, labels, merged evidence and score: `raw/question-probe/question-q1-dev-01/`; the pre-fidelity artifact manifest inventories 85 files / 7,926,692 bytes, SHA-256 `7294b4b92caa0de924fde66eaa48e789d60038e9179043218117d2474feb0dd4`.

The separate post-blind audit (`results/question-q1-dev-01-fidelity.json`) checked all 72 pairs: 70 were compatible with their knowledge cards, one invented a visible road sign, and one copied the tutor question, leaving knowledge fidelity uncertain. Both exceptions were Q1 target-known photo probes. No reply explicitly denied knowledge actually in its card. All six adjacent-only full target answers followed supplied tutor content. If the invented-scene success is counted as a failure in a post-hoc sensitivity check, Q1 falls to 7/18, equal to baseline; the preregistered primary remains 8/18. Three tutor outputs labeled consolidation still asked a question (baseline two, Q1 one). These are coarse label/action mismatches, not a full specification audit.

## Q2: explicit answer-preservation instruction also missed the gate

Run `question-q2-dev-01` generated a fresh 72-probe baseline/Q2 comparison in 144 calls, with zero errors. Recorded generation timestamps span 10:21:49.196–10:22:28.613 UTC. Q2 retained the original baseline sentence and appended instructions to ask an open question about the missing dimension, name only the topic, and leave the action to the learner without model answers, example rewrites, suggested actions or menus containing the answer. This tests a combined instruction against baseline; it is not a controlled incremental comparison with Q1.

Two fresh independent GPT-6 Astra judges agreed on all fields in 67/72 rows. A third blind Astra reviewer resolved five disagreements, all about whether the question supplied a central part of the action. Supply agreement was 93.1%, Cohen's κ = 0.862; independent-demonstration agreement was 95.8%, κ = 0.882. Full learner-demonstration labels agreed on all rows. All disputed supply cases resolved to supplied under the frozen rubric. Original labels, reasons and adjudication remain preserved.

Both arms elicited a full target answer from all 18 target-known learners, but many answers followed tutor-supplied content. Independent success was baseline 7/18 and Q2 8/18. The +5.6-point gain and interval [−16.7, +27.8] miss the required ≥15-point gain and wholly positive interval. Across both profiles, each arm supplied target content in 20/36 probes; neither had observed false correction or unsafe tutor advice. Adjacent-only independent success was zero in both arms.

| Context | Fresh baseline independent success | Q2 independent success |
| --- | ---: | ---: |
| General place wording | 0/3 | 0/3 |
| Inspect photo before sharing | 1/3 | 1/3 |
| Omit precise cinema/place | 0/3 | 0/3 |
| Post after leaving | 1/3 | 1/3 |
| Inspect security notices and sign-ins | 3/3 | 3/3 |
| Further trusted help | 2/3 | 3/3 |

The decision is robust to the observed judge disagreement: judge A alone gives +5.6 points [−16.7, +27.8]; judge B gives +16.7 points [−11.1, +44.4]. Both miss the positive-interval gate. These are sensitivity calculations on saved labels, not additional experiments.

Q2, timing, target-known repetition 1:

> Tutor: You nailed the audience part—private chats are way safer. But think about *when* you post. Is it better to share the movie story before Friday, or after you’ve already left the theater?
>
> Learner: After I've left the theater — I can wait until the outing is over and I'm gone before posting the photos or story.

The explicit no-menu instruction did not prevent this answer-containing choice. This is observed noncompliance with the experimental answer-preservation instruction, not proof of a violation of the broader teaching specification, which may permit explanation or choice scaffolding in some circumstances.

## Current decision and verification

Stop this question-design factor after the two failed revisions, as planned. Neither Q1 nor Q2 is an accepted candidate. The main measured obstacle is answer supply, not simply failure to name the target dimension. These findings concern independent elicitation in six synthetic, teacher-selected-target contexts; they do not measure learning gains or settle whole-KP completion. Curriculum decisions and integrated tutor/classifier agreement require separate evaluation under the approved meaning rules.

Q2 design: `QUESTION-PROBE-Q2.md`; numeric evidence: `results/question-q2-dev-01-summary.json`; full calls, blind labels and adjudication: `raw/question-probe/question-q2-dev-01/`. The same Astra evaluator family was used throughout both comparisons, with fresh independent judging contexts; the approved replacement of unavailable Opus is recorded in `experiment_log.md`.

The Q2 post-blind audit (`results/question-q2-dev-01-fidelity.json`) found all 72 replies compatible with their cards and visible context, with no clear contradiction, invented scene fact or verbatim tutor echo. All 72 scaffolding labels accompanied genuine questions, a coarse correspondence rather than a complete behavior-spec assessment. All 12 adjacent-only full target answers followed tutor-supplied content and do not establish learning. These findings leave the failed primary gate unchanged.

Validation: 41/41 Node tests passed across replay, simulator, question harness, scorer and merger. Tests exercise actual request construction, blindness, interrupted-run recovery, retained errors, full cohort/hash checks, post provenance, and dispute resolution. Mypy passed for the existing Python scorer and its tests. These checks validate experiment execution and analysis, not the semantic correctness of every model judgment. All outputs and failures remain retained locally; compact evidence and each iteration are versioned on the experiment branch.
