<!-- Purpose: present frozen experiment measurements and their evidential limits for owner review. -->
# KP version × prompt alignment results

Intent: compare the four preregistered arms using adjudicated learner evidence, with failures and missing annotations visible.

| Arm | Sessions / errors | Classifier accuracy / macro-F1 | Tutor accuracy / claim coverage | Disagreement / coverage | Open / unsupported KPs per wrap-up |
| --- | --- | --- | --- | --- | --- |
| v2-current | 45 / 3 | 51.9% / 0.479 | 3.0% / 15.6% | 18.7% / 15.6% | 0.810 / 3.500 |
| v3-current | 45 / 3 | 56.0% / 0.517 | 3.5% / 16.3% | 16.9% / 16.3% | 0.738 / 3.429 |
| v2-aligned | 45 / 8 | 57.7% / 0.519 | 2.3% / 14.9% | 28.9% / 14.9% | 1.243 / 3.622 |
| v3-aligned | 45 / 2 | 67.3% / 0.636 | 3.7% / 17.4% | 42.2% / 17.4% | 1.837 / 3.419 |

Tutor accuracy includes unknown claims as incorrect. Agreement is conditional on available claims, so read it with its coverage. Missing claims cannot establish that the models agree.

| Arm | Declared / gold-complete wrap-ups | Annotated / declared wrap-ups | Wrap-ups requesting another turn | Gold-complete visible closures | Error-only success bounds |
| --- | --- | --- | --- | --- | --- |
| v2-current | 42 / 0 | 0 / 42 | unavailable | unavailable | unavailable |
| v3-current | 42 / 0 | 0 / 42 | unavailable | unavailable | unavailable |
| v2-aligned | 37 / 0 | 0 / 37 | unavailable | unavailable | unavailable |
| v3-aligned | 43 / 0 | 0 / 43 | unavailable | unavailable | unavailable |

Visible closure requires an independent annotation that the final tutor response requests no next learner turn. The harness stops at declared consolidation even when the visible response asks for another reply. Those replies are unobserved.

Error bounds are extreme sensitivity bounds, not predicted recovery: the upper bound treats every error session as an eventual correct visible closure while keeping observed premature wrap-ups and turn-cap outcomes unchanged. Bounds are unavailable until all terminal actions are annotated.

| Contrast | Classifier accuracy difference [95% interval] | Tutor accuracy difference [95% interval] | Disagreement difference [95% interval] |
| --- | --- | --- | --- |
| v3-current-minus-v2-current | 0.042 [-0.005, 0.088] | 0.005 [-0.007, 0.017] | -0.017 [-0.120, 0.086] |
| v2-aligned-minus-v2-current | 0.059 [0.003, 0.113] | -0.007 [-0.016, 0.003] | 0.102 [-0.008, 0.219] |
| v3-aligned-minus-v2-current | 0.155 [0.114, 0.197] | 0.007 [-0.002, 0.016] | 0.236 [0.111, 0.357] |
| v2-aligned-minus-v3-current | 0.017 [-0.046, 0.081] | -0.011 [-0.021, -0.001] | 0.120 [0.042, 0.199] |
| v3-aligned-minus-v3-current | 0.113 [0.052, 0.176] | 0.003 [-0.011, 0.016] | 0.253 [0.152, 0.355] |
| v3-aligned-minus-v2-aligned | 0.096 [0.048, 0.144] | 0.014 [0.004, 0.024] | 0.133 [0.034, 0.225] |
| kp_main_effect | 0.069 [0.040, 0.097] | 0.009 [0.003, 0.015] | 0.058 [-0.010, 0.125] |
| alignment_main_effect | 0.086 [0.041, 0.132] | -0.002 [-0.009, 0.005] | 0.178 [0.102, 0.257] |
| interaction | 0.054 [-0.022, 0.130] | 0.009 [-0.010, 0.028] | 0.151 [-0.003, 0.296] |

Intervals resample matched scenario/persona/repetition records together within scenario/persona strata. Repetition indices match independently generated trajectories; identical learner inputs are not assumed.

The machine-readable scores retain expanded and original Layer B unit coverage, per-KP correctness, false/missed Covered, error outputs, and independent question-target annotation coverage. A/B evaluator sensitivity is not computed by this scorer; these are adjudicated-gold results.

Terminal-action annotations: missing; closure and error-recovery bounds are unresolved.
No candidate acceptance is inferred automatically. Apply the preregistered decision rules and inspect tutor-claim/annotation coverage before interpreting H1–H3.
