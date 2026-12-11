<!-- Purpose: present frozen experiment measurements and their evidential limits for owner review. -->
# KP version × prompt alignment results

Intent: compare the four preregistered arms using adjudicated learner evidence, with failures and missing annotations visible.

| Arm | Sessions / errors | Classifier accuracy / macro-F1 | Tutor accuracy / claim coverage | Disagreement / coverage | Open / unsupported KPs per wrap-up |
| --- | --- | --- | --- | --- | --- |
| v2-current | 45 / 3 | 61.1% / 0.584 | 5.7% / 15.6% | 18.7% / 15.6% | 0.810 / 2.738 |
| v3-current | 45 / 3 | 69.5% / 0.669 | 7.7% / 16.3% | 16.9% / 16.3% | 0.738 / 2.286 |
| v2-aligned | 45 / 8 | 63.3% / 0.605 | 4.6% / 14.9% | 28.9% / 14.9% | 1.243 / 2.973 |
| v3-aligned | 45 / 2 | 74.9% / 0.739 | 7.3% / 17.4% | 42.2% / 17.4% | 1.837 / 2.512 |

Tutor accuracy includes unknown claims as incorrect. Agreement is conditional on available claims, so read it with its coverage. Missing claims cannot establish that the models agree.

| Arm | Declared / gold-complete wrap-ups | Annotated / declared wrap-ups | Wrap-ups requesting another turn | Gold-complete visible closures | Error-only success bounds |
| --- | --- | --- | --- | --- | --- |
| v2-current | 42 / 0 | 0 / 42 | unavailable | unavailable | unavailable |
| v3-current | 42 / 2 | 0 / 42 | unavailable | unavailable | unavailable |
| v2-aligned | 37 / 0 | 0 / 37 | unavailable | unavailable | unavailable |
| v3-aligned | 43 / 2 | 0 / 43 | unavailable | unavailable | unavailable |

Visible closure requires an independent annotation that the final tutor response requests no next learner turn. The harness stops at declared consolidation even when the visible response asks for another reply. Those replies are unobserved.

Error bounds are extreme sensitivity bounds, not predicted recovery: the upper bound treats every error session as an eventual correct visible closure while keeping observed premature wrap-ups and turn-cap outcomes unchanged. Bounds are unavailable until all terminal actions are annotated.

| Contrast | Classifier accuracy difference [95% interval] | Tutor accuracy difference [95% interval] | Disagreement difference [95% interval] |
| --- | --- | --- | --- |
| v3-current-minus-v2-current | 0.084 [0.031, 0.136] | 0.020 [0.008, 0.032] | -0.017 [-0.120, 0.086] |
| v2-aligned-minus-v2-current | 0.022 [-0.023, 0.069] | -0.011 [-0.024, 0.002] | 0.102 [-0.008, 0.219] |
| v3-aligned-minus-v2-current | 0.138 [0.091, 0.184] | 0.016 [0.004, 0.028] | 0.236 [0.111, 0.357] |
| v2-aligned-minus-v3-current | -0.062 [-0.129, 0.006] | -0.031 [-0.042, -0.020] | 0.120 [0.042, 0.199] |
| v3-aligned-minus-v3-current | 0.054 [-0.007, 0.116] | -0.004 [-0.017, 0.010] | 0.253 [0.152, 0.355] |
| v3-aligned-minus-v2-aligned | 0.116 [0.062, 0.168] | 0.027 [0.017, 0.038] | 0.133 [0.034, 0.225] |
| kp_main_effect | 0.100 [0.060, 0.139] | 0.024 [0.018, 0.030] | 0.058 [-0.010, 0.125] |
| alignment_main_effect | 0.038 [-0.003, 0.081] | -0.008 [-0.017, 0.002] | 0.178 [0.102, 0.257] |
| interaction | 0.032 [-0.038, 0.101] | 0.008 [-0.012, 0.026] | 0.151 [-0.003, 0.296] |

Intervals resample matched scenario/persona/repetition records together within scenario/persona strata. Repetition indices match independently generated trajectories; identical learner inputs are not assumed.

The machine-readable scores retain expanded and original Layer B unit coverage, per-KP correctness, false/missed Covered, error outputs, and independent question-target annotation coverage. A/B evaluator sensitivity is not computed by this scorer; these are adjudicated-gold results.

Terminal-action annotations: missing; closure and error-recovery bounds are unresolved.
No candidate acceptance is inferred automatically. Apply the preregistered decision rules and inspect tutor-claim/annotation coverage before interpreting H1–H3.
