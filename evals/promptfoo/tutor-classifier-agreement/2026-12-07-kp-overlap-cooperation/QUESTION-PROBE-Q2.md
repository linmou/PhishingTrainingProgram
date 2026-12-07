# Q2: specific questions that preserve the learner's answer

Intent: test the one remaining question-design revision after Q1 failed its acceptance gate, preserving the original evidence and using a new baseline sample.

Updated: 2026-12-07. Source baseline: `b854470a2949ee8e37cb627d26d87a8f432c9988`. Prospective hypothesis H5, linked to RQ2; motivated by Q1's observed answer supply, not preregistered before Q1.

## Changed factor and hypothesis

Q1 supplied required action content in 18/36 probes and achieved only 8/18 independent target-known successes versus baseline 7/18. Q2 tests a combined specificity and explicit answer-preservation instruction against the original baseline. It does not isolate the incremental effect of answer preservation relative to Q1 because Q1 is not an arm in this run.

Retain the baseline sentence verbatim and append exactly:

> Ask one open question about the missing dimension, such as wording, timing, audience, or a check. Name only the topic to decide; leave the safety action for the learner to supply. Do not include a model answer, example rewrite, suggested action, or a menu containing the correct choice.

Prediction: fewer supplied answers and a higher rate of focused, independent target demonstration. A general question that avoids disclosure but fails to identify the dimension still fails the primary endpoint.

## Fixed comparison and stopping rule

Reuse the six contexts, two prior-knowledge profiles, three repetitions and unchanged baseline KPs from `QUESTION-PROBE.md`; generate 72 NEW probes across baseline and question-q2. All fixture text, teacher-selected task premises, models, settings, transport, one-tutor/one-learner horizon and scheduled denominators remain the same. Freeze this supplement, both arm configs and the original design/rubric before calls. Keep learner cards hidden from tutor and judges. Use two fresh independent GPT-6 Astra judges and adjudicate disagreements before unblinding.

The original `QUESTION-JUDGING.md` remains authoritative. Primary target-known success, separate adjacent-only controls, component/guard outcomes, and 10,000-resample paired context bootstrap remain unchanged. Support requires at least +15 percentage points, an interval wholly above zero, and no additional observed supplied-answer, false-correction or unsafe-advice events. Preserve profile-fidelity anomalies in the primary analysis and audit them separately; do not change simulator instructions between arms or runs to hide those limits.

If Q2 misses any gate, stop this question-design factor after the two failed revisions. If it passes, label it a development mechanism candidate requiring new-context confirmation and integrated tutoring evaluation. Neither outcome determines curriculum approval, whole-KP completion, production acceptance or real learner gains. The existing held-out scenarios remain unopened.

## Commands

Run from this experiment directory, with Node v22.12.0:

```sh
rtk proxy node question_probe.cjs freeze --run-id question-q2-dev-01 --candidate question-q2
rtk proxy node question_probe.cjs run --run-id question-q2-dev-01 --num-workers 6
rtk proxy node question_probe.cjs export --run-id question-q2-dev-01
```

Use the same blind merge and score commands as Q1 with the new run directory. Store complete inputs, outputs, labels, errors and hashes under `raw/question-probe/question-q2-dev-01/`; commit only code/configuration, compact evidence and the experiment log.
