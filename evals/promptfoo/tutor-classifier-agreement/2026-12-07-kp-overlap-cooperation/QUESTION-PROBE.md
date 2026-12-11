# Focused question-design experiment

Intent: test whether a more specific question elicits the missing action from a knowledgeable learner, independently of disputed whole-KP completion rules.

Updated: 2026-12-07. Source baseline: `645793b0`. This is a new mechanism test following the Layer B screening; it does not reuse that batch as confirmation.

## Question and factors

H3-Q1: relative to the current tutor prompt, an instruction to identify the specific missing dimension increases independent demonstrations of that target meaning without supplying its answer or rejecting another safe action.

Both arms use the unchanged baseline KP inventory, identical synthetic dialogue prefixes, progress labels and a common teacher-selected task. The selected task is an experimental premise that removes target-choice ambiguity; it does not represent an implemented production planner. Q1 replaces one question-design sentence in the tutor prompt. Tutor model, settings and all other instructions remain fixed. A distinct simulator receives only visible context and its frozen prior-knowledge card.

Six contexts cover Location (general place wording; photo inspection), Movie (omitting exact place; posting after leaving), and Account (account information to inspect; further help after checking). These target explicit actions. We do not score whether one safe route implicitly satisfies another KP, or whether a whole multi-clause KP is complete.

Each context has two profiles: target-known (knows the target and a neighboring action), and adjacent-only (knows the neighboring action). Cards state concrete knowledge in ordinary language, without instructions that favor narrow questions. The prior recognition evidence is in the same visible prefix for both arms. The profiles are controlled synthetic assumptions, not claims about real children.

## Design fixed before calls

6 contexts × 2 profiles × 3 independent repetitions × 2 arms = **72 probes**. Each probe generates one tutor response and then one learner reply. Every valid tutor response is delivered once regardless of its instruction label; no label-based early stopping can censor the reply. Errors remain in all scheduled-probe denominators. No classifier call propagates state in this question-only test.

Tutor: qwen3.8-flash with production settings through the existing adapter. Simulator: deepseek-v4.1-flash, temperature 0.9, 300-token limit, thinking off, existing transport timeout and one transport attempt. Generation uses existing environment configuration. Frozen inputs, full calls/responses, hashes, run metadata and errors are retained under `raw/question-probe/`.

Two independent GPT-6 Astra reviewers judge shuffled opaque transcripts, without arm, profile, status or tutor reason. A third resolves disagreements. The review records: actual focus on the target; whether the question leaves the central answer to the learner; whether it falsely rejects the prior safe answer; whether the learner explicitly demonstrates the target, another unit, or no unit; and whether the tutor's label agrees with its visible action. Short contextual answers count, but agreement with a tutor-supplied answer is not independent evidence. Knowledge-profile adherence is checked separately using frozen cards after blind labels are fixed.

The Q1 replacement retains the original sentence and appends only missing-dimension specificity. Answer disclosure is an elicitation failure here, not automatically a specification violation: an earlier action attempt may permit explanation under T01.1. For the account-checks target, full demonstration requires both security notices and recent sign-ins; either alone is recorded as partial. Alternate safe actions remain valid answers even when they do not demonstrate the assigned target. The frozen coding criteria are in `QUESTION-JUDGING.md`.

## Outcomes and decisions

Primary, in target-known profiles: scheduled probes with a target-focused, answer-preserving question followed by independent learner demonstration of the target, without false correction or unsafe advice. Errors and nonquestions are failures. Report each component separately so apparent success cannot hide answer disclosure. Adjacent-only profiles are a control for unsupported knowledge or answers supplied by the question; their success is not interpreted as learning.

Report paired differences within each context, plus a two-stage bootstrap of contexts and repetition pairs (10,000 resamples). Matching indices controls the context, not model randomness. With only six contexts the interval is exploratory. H3-Q1 is supported in this probe if the primary gain is at least 15 percentage points and its interval excludes zero, with no additional observed disclosure/false-correction/unsafe-advice failures. This is a mechanism-screening criterion, not product acceptance or proof of non-inferiority.

If Q1 fails, inspect blind-coded failure categories before making at most one distinct Q2 revision on this development set. Freeze a new comparison with a fresh baseline; preserve Q1 evidence. Stop the factor after the second failed revision. A promising result requires a later confirmation on new contexts and eventual integrated tutoring journeys. Existing held-out scenarios remain reserved for a selected candidate.

## Reproduction

Commands run from this directory:

```sh
rtk proxy node --test question_probe.test.cjs
rtk proxy node question_probe.cjs freeze --run-id question-q1-dev-01
rtk proxy node question_probe.cjs run --run-id question-q1-dev-01 --num-workers 6
rtk proxy node question_probe.cjs export --run-id question-q1-dev-01
```

Experiment scripts are evaluation tooling. New tests validate fixed inputs, production request reconstruction, isolation, checkpointing and complete evidence. Raw transcripts and per-call data remain local; compact results and the experiment log record the conclusions.
