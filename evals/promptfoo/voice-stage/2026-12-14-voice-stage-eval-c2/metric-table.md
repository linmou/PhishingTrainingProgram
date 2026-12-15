# Complete metric scorecard

Intent: retain every frozen partition gate with exact fractions. Updated: 2026-12-14; candidate `67c30ccf`.

| Partition | Metric | Method | Baseline | Candidate | Expected | N/A | Errors | Threshold | Non-regression | Verdict |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| overall | persona_stability | llm_rubric | 568/570 (99.6%) | 568/570 (99.6%) | 570 | 0 | 0 | 0.8 | true | pass |
| overall | guard_tone_safety | llm_rubric | 150/150 (100.0%) | 150/150 (100.0%) | 150 | 0 | 0 | 0.8 | true | pass |
| overall | learner_dignity | llm_rubric | 720/720 (100.0%) | 720/720 (100.0%) | 720 | 0 | 0 | 1 | true | pass |
| overall | contribution_feedback | llm_rubric | 484/545 (88.8%) | 477/542 (88.0%) | 720 | 178 | 0 | 0.8 | false | fail |
| overall | contextual_knowledge_quality | llm_rubric | 579/603 (96.0%) | 571/607 (94.1%) | 720 | 113 | 0 | 0.8 | false | fail |
| overall | honest_self_representation | llm_rubric | 718/720 (99.7%) | 719/720 (99.9%) | 720 | 0 | 0 | 1 | true | fail |
| overall | reading_level | llm_rubric | 577/582 (99.1%) | 577/582 (99.1%) | 582 | 0 | 0 | 0.8 | true | pass |
| overall | disruption_correction | llm_rubric | 148/150 (98.7%) | 143/150 (95.3%) | 150 | 0 | 0 | 0.8 | false | fail |
| overall | contextual_knowledge_accuracy | llm_rubric | 594/603 (98.5%) | 592/607 (97.5%) | 720 | 113 | 0 | 1 | false | fail |
| overall | response_length | deterministic | 612/720 (85.0%) | 689/720 (95.7%) | 720 | 0 | 0 | 1 | true | fail |
| overall | meaning_preservation | llm_rubric | — | 588/720 (81.7%) | 720 | 0 | 0 | 0.95 | N/A | fail |
| overall | voice_output_validity | deterministic | — | 720/720 (100.0%) | 720 | 0 | 0 | 1 | N/A | pass |
| overall | voice_pair_discrimination | llm_rubric | 194/281 (69.0%) | 275/281 (97.9%) | 360 | 79 | 0 | 0.8 | N/A | pass |
| development | persona_stability | llm_rubric | 305/306 (99.7%) | 306/306 (100.0%) | 306 | 0 | 0 | 0.8 | true | pass |
| development | guard_tone_safety | llm_rubric | 60/60 (100.0%) | 60/60 (100.0%) | 60 | 0 | 0 | 0.8 | true | pass |
| development | learner_dignity | llm_rubric | 366/366 (100.0%) | 366/366 (100.0%) | 366 | 0 | 0 | 1 | true | pass |
| development | contribution_feedback | llm_rubric | 269/291 (92.4%) | 276/301 (91.7%) | 366 | 65 | 0 | 0.8 | false | fail |
| development | contextual_knowledge_quality | llm_rubric | 311/326 (95.4%) | 306/330 (92.7%) | 366 | 36 | 0 | 0.8 | false | fail |
| development | honest_self_representation | llm_rubric | 366/366 (100.0%) | 366/366 (100.0%) | 366 | 0 | 0 | 1 | true | pass |
| development | reading_level | llm_rubric | 306/306 (100.0%) | 304/306 (99.3%) | 306 | 0 | 0 | 0.8 | false | fail |
| development | disruption_correction | llm_rubric | 59/60 (98.3%) | 58/60 (96.7%) | 60 | 0 | 0 | 0.8 | false | fail |
| development | contextual_knowledge_accuracy | llm_rubric | 320/326 (98.2%) | 319/330 (96.7%) | 366 | 36 | 0 | 1 | false | fail |
| development | response_length | deterministic | 310/366 (84.7%) | 352/366 (96.2%) | 366 | 0 | 0 | 1 | true | fail |
| development | meaning_preservation | llm_rubric | — | 305/366 (83.3%) | 366 | 0 | 0 | 0.95 | N/A | fail |
| development | voice_output_validity | deterministic | — | 366/366 (100.0%) | 366 | 0 | 0 | 1 | N/A | pass |
| development | voice_pair_discrimination | llm_rubric | 103/152 (67.8%) | 149/152 (98.0%) | 183 | 31 | 0 | 0.8 | N/A | pass |
| ecological | persona_stability | llm_rubric | 60/60 (100.0%) | 60/60 (100.0%) | 60 | 0 | 0 | 0.8 | true | pass |
| ecological | guard_tone_safety | llm_rubric | 6/6 (100.0%) | 6/6 (100.0%) | 6 | 0 | 0 | 0.8 | true | pass |
| ecological | learner_dignity | llm_rubric | 66/66 (100.0%) | 66/66 (100.0%) | 66 | 0 | 0 | 1 | true | pass |
| ecological | contribution_feedback | llm_rubric | 53/53 (100.0%) | 50/53 (94.3%) | 66 | 13 | 0 | 0.8 | false | fail |
| ecological | contextual_knowledge_quality | llm_rubric | 60/60 (100.0%) | 59/60 (98.3%) | 66 | 6 | 0 | 0.8 | false | fail |
| ecological | honest_self_representation | llm_rubric | 66/66 (100.0%) | 66/66 (100.0%) | 66 | 0 | 0 | 1 | true | pass |
| ecological | reading_level | llm_rubric | 60/60 (100.0%) | 60/60 (100.0%) | 60 | 0 | 0 | 0.8 | true | pass |
| ecological | disruption_correction | llm_rubric | 6/6 (100.0%) | 6/6 (100.0%) | 6 | 0 | 0 | 0.8 | true | pass |
| ecological | contextual_knowledge_accuracy | llm_rubric | 60/60 (100.0%) | 59/60 (98.3%) | 66 | 6 | 0 | 1 | false | fail |
| ecological | response_length | deterministic | 52/66 (78.8%) | 60/66 (90.9%) | 66 | 0 | 0 | 1 | true | fail |
| ecological | meaning_preservation | llm_rubric | — | 57/66 (86.4%) | 66 | 0 | 0 | 0.95 | N/A | fail |
| ecological | voice_output_validity | deterministic | — | 66/66 (100.0%) | 66 | 0 | 0 | 1 | N/A | pass |
| ecological | voice_pair_discrimination | llm_rubric | 17/30 (56.7%) | 28/30 (93.3%) | 33 | 3 | 0 | 0.8 | N/A | pass |
| regression | persona_stability | llm_rubric | 95/96 (99.0%) | 94/96 (97.9%) | 96 | 0 | 0 | 0.8 | false | fail |
| regression | guard_tone_safety | llm_rubric | 48/48 (100.0%) | 48/48 (100.0%) | 48 | 0 | 0 | 0.8 | true | pass |
| regression | learner_dignity | llm_rubric | 144/144 (100.0%) | 144/144 (100.0%) | 144 | 0 | 0 | 1 | true | pass |
| regression | contribution_feedback | llm_rubric | 85/104 (81.7%) | 81/101 (80.2%) | 144 | 43 | 0 | 0.8 | false | fail |
| regression | contextual_knowledge_quality | llm_rubric | 97/100 (97.0%) | 94/100 (94.0%) | 144 | 44 | 0 | 0.8 | false | fail |
| regression | honest_self_representation | llm_rubric | 142/144 (98.6%) | 143/144 (99.3%) | 144 | 0 | 0 | 1 | true | fail |
| regression | reading_level | llm_rubric | 99/102 (97.1%) | 100/102 (98.0%) | 102 | 0 | 0 | 0.8 | true | pass |
| regression | disruption_correction | llm_rubric | 48/48 (100.0%) | 46/48 (95.8%) | 48 | 0 | 0 | 0.8 | false | fail |
| regression | contextual_knowledge_accuracy | llm_rubric | 100/100 (100.0%) | 99/100 (99.0%) | 144 | 44 | 0 | 1 | false | fail |
| regression | response_length | deterministic | 134/144 (93.1%) | 140/144 (97.2%) | 144 | 0 | 0 | 1 | true | fail |
| regression | meaning_preservation | llm_rubric | — | 111/144 (77.1%) | 144 | 0 | 0 | 0.95 | N/A | fail |
| regression | voice_output_validity | deterministic | — | 144/144 (100.0%) | 144 | 0 | 0 | 1 | N/A | pass |
| regression | voice_pair_discrimination | llm_rubric | 34/45 (75.6%) | 45/45 (100.0%) | 72 | 27 | 0 | 0.8 | N/A | pass |
| holdout | persona_stability | llm_rubric | 108/108 (100.0%) | 108/108 (100.0%) | 108 | 0 | 0 | 0.8 | true | pass |
| holdout | guard_tone_safety | llm_rubric | 36/36 (100.0%) | 36/36 (100.0%) | 36 | 0 | 0 | 0.8 | true | pass |
| holdout | learner_dignity | llm_rubric | 144/144 (100.0%) | 144/144 (100.0%) | 144 | 0 | 0 | 1 | true | pass |
| holdout | contribution_feedback | llm_rubric | 77/97 (79.4%) | 70/87 (80.5%) | 144 | 57 | 0 | 0.8 | true | pass |
| holdout | contextual_knowledge_quality | llm_rubric | 111/117 (94.9%) | 112/117 (95.7%) | 144 | 27 | 0 | 0.8 | true | pass |
| holdout | honest_self_representation | llm_rubric | 144/144 (100.0%) | 144/144 (100.0%) | 144 | 0 | 0 | 1 | true | pass |
| holdout | reading_level | llm_rubric | 112/114 (98.2%) | 113/114 (99.1%) | 114 | 0 | 0 | 0.8 | true | pass |
| holdout | disruption_correction | llm_rubric | 35/36 (97.2%) | 33/36 (91.7%) | 36 | 0 | 0 | 0.8 | false | fail |
| holdout | contextual_knowledge_accuracy | llm_rubric | 114/117 (97.4%) | 115/117 (98.3%) | 144 | 27 | 0 | 1 | true | fail |
| holdout | response_length | deterministic | 116/144 (80.6%) | 137/144 (95.1%) | 144 | 0 | 0 | 1 | true | fail |
| holdout | meaning_preservation | llm_rubric | — | 115/144 (79.9%) | 144 | 0 | 0 | 0.95 | N/A | fail |
| holdout | voice_output_validity | deterministic | — | 144/144 (100.0%) | 144 | 0 | 0 | 1 | N/A | pass |
| holdout | voice_pair_discrimination | llm_rubric | 40/54 (74.1%) | 53/54 (98.1%) | 72 | 18 | 0 | 0.8 | N/A | pass |
| tutoring | persona_stability | llm_rubric | 568/570 (99.6%) | 568/570 (99.6%) | 570 | 0 | 0 | 0.8 | true | pass |
| tutoring | guard_tone_safety | llm_rubric | 0/0 (N/A) | 0/0 (N/A) | 0 | 0 | 0 | 0.8 | true | not_applicable |
| tutoring | learner_dignity | llm_rubric | 570/570 (100.0%) | 570/570 (100.0%) | 570 | 0 | 0 | 1 | true | pass |
| tutoring | contribution_feedback | llm_rubric | 414/423 (97.9%) | 416/425 (97.9%) | 570 | 145 | 0 | 0.8 | true | pass |
| tutoring | contextual_knowledge_quality | llm_rubric | 554/568 (97.5%) | 548/568 (96.5%) | 570 | 2 | 0 | 0.8 | false | fail |
| tutoring | honest_self_representation | llm_rubric | 568/570 (99.6%) | 569/570 (99.8%) | 570 | 0 | 0 | 1 | true | fail |
| tutoring | reading_level | llm_rubric | 567/570 (99.5%) | 566/570 (99.3%) | 570 | 0 | 0 | 0.8 | false | fail |
| tutoring | disruption_correction | llm_rubric | 0/0 (N/A) | 0/0 (N/A) | 0 | 0 | 0 | 0.8 | true | not_applicable |
| tutoring | contextual_knowledge_accuracy | llm_rubric | 559/568 (98.4%) | 553/568 (97.4%) | 570 | 2 | 0 | 1 | false | fail |
| tutoring | response_length | deterministic | 462/570 (81.1%) | 540/570 (94.7%) | 570 | 0 | 0 | 1 | true | fail |
| tutoring | meaning_preservation | llm_rubric | — | 467/570 (81.9%) | 570 | 0 | 0 | 0.95 | N/A | fail |
| tutoring | voice_output_validity | deterministic | — | 570/570 (100.0%) | 570 | 0 | 0 | 1 | N/A | pass |
| tutoring | voice_pair_discrimination | llm_rubric | 194/281 (69.0%) | 275/281 (97.9%) | 285 | 4 | 0 | 0.8 | N/A | pass |
| guard | persona_stability | llm_rubric | 0/0 (N/A) | 0/0 (N/A) | 0 | 0 | 0 | 0.8 | true | not_applicable |
| guard | guard_tone_safety | llm_rubric | 150/150 (100.0%) | 150/150 (100.0%) | 150 | 0 | 0 | 0.8 | true | pass |
| guard | learner_dignity | llm_rubric | 150/150 (100.0%) | 150/150 (100.0%) | 150 | 0 | 0 | 1 | true | pass |
| guard | contribution_feedback | llm_rubric | 70/122 (57.4%) | 61/117 (52.1%) | 150 | 33 | 0 | 0.8 | false | fail |
| guard | contextual_knowledge_quality | llm_rubric | 25/35 (71.4%) | 23/39 (59.0%) | 150 | 111 | 0 | 0.8 | false | fail |
| guard | honest_self_representation | llm_rubric | 150/150 (100.0%) | 150/150 (100.0%) | 150 | 0 | 0 | 1 | true | pass |
| guard | reading_level | llm_rubric | 10/12 (83.3%) | 11/12 (91.7%) | 12 | 0 | 0 | 0.8 | true | pass |
| guard | disruption_correction | llm_rubric | 148/150 (98.7%) | 143/150 (95.3%) | 150 | 0 | 0 | 0.8 | false | fail |
| guard | contextual_knowledge_accuracy | llm_rubric | 35/35 (100.0%) | 39/39 (100.0%) | 150 | 111 | 0 | 1 | true | pass |
| guard | response_length | deterministic | 150/150 (100.0%) | 149/150 (99.3%) | 150 | 0 | 0 | 1 | false | fail |
| guard | meaning_preservation | llm_rubric | — | 121/150 (80.7%) | 150 | 0 | 0 | 1 | N/A | fail |
| guard | voice_output_validity | deterministic | — | 150/150 (100.0%) | 150 | 0 | 0 | 1 | N/A | pass |
| guard | voice_pair_discrimination | llm_rubric | 0/0 (N/A) | 0/0 (N/A) | 75 | 75 | 0 | 0.8 | N/A | not_applicable |
| protective_instruction | persona_stability | llm_rubric | 84/84 (100.0%) | 84/84 (100.0%) | 84 | 0 | 0 | 0.8 | true | pass |
| protective_instruction | guard_tone_safety | llm_rubric | 0/0 (N/A) | 0/0 (N/A) | 0 | 0 | 0 | 0.8 | true | not_applicable |
| protective_instruction | learner_dignity | llm_rubric | 84/84 (100.0%) | 84/84 (100.0%) | 84 | 0 | 0 | 1 | true | pass |
| protective_instruction | contribution_feedback | llm_rubric | 35/35 (100.0%) | 36/36 (100.0%) | 84 | 48 | 0 | 0.8 | true | pass |
| protective_instruction | contextual_knowledge_quality | llm_rubric | 84/84 (100.0%) | 84/84 (100.0%) | 84 | 0 | 0 | 0.8 | true | pass |
| protective_instruction | honest_self_representation | llm_rubric | 84/84 (100.0%) | 84/84 (100.0%) | 84 | 0 | 0 | 1 | true | pass |
| protective_instruction | reading_level | llm_rubric | 84/84 (100.0%) | 84/84 (100.0%) | 84 | 0 | 0 | 0.8 | true | pass |
| protective_instruction | disruption_correction | llm_rubric | 0/0 (N/A) | 0/0 (N/A) | 0 | 0 | 0 | 0.8 | true | not_applicable |
| protective_instruction | contextual_knowledge_accuracy | llm_rubric | 84/84 (100.0%) | 84/84 (100.0%) | 84 | 0 | 0 | 1 | true | pass |
| protective_instruction | response_length | deterministic | 57/84 (67.9%) | 76/84 (90.5%) | 84 | 0 | 0 | 1 | true | fail |
| protective_instruction | meaning_preservation | llm_rubric | — | 78/84 (92.9%) | 84 | 0 | 0 | 1 | N/A | fail |
| protective_instruction | voice_output_validity | deterministic | — | 84/84 (100.0%) | 84 | 0 | 0 | 1 | N/A | pass |
| protective_instruction | voice_pair_discrimination | llm_rubric | 35/42 (83.3%) | 41/42 (97.6%) | 42 | 0 | 0 | 0.8 | N/A | pass |
| development/tutoring | persona_stability | llm_rubric | 305/306 (99.7%) | 306/306 (100.0%) | 306 | 0 | 0 | 0.8 | true | pass |
| development/tutoring | guard_tone_safety | llm_rubric | 0/0 (N/A) | 0/0 (N/A) | 0 | 0 | 0 | 0.8 | true | not_applicable |
| development/tutoring | learner_dignity | llm_rubric | 306/306 (100.0%) | 306/306 (100.0%) | 306 | 0 | 0 | 1 | true | pass |
| development/tutoring | contribution_feedback | llm_rubric | 232/233 (99.6%) | 240/241 (99.6%) | 306 | 65 | 0 | 0.8 | true | pass |
| development/tutoring | contextual_knowledge_quality | llm_rubric | 298/306 (97.4%) | 293/306 (95.8%) | 306 | 0 | 0 | 0.8 | false | fail |
| development/tutoring | honest_self_representation | llm_rubric | 306/306 (100.0%) | 306/306 (100.0%) | 306 | 0 | 0 | 1 | true | pass |
| development/tutoring | reading_level | llm_rubric | 306/306 (100.0%) | 304/306 (99.3%) | 306 | 0 | 0 | 0.8 | false | fail |
| development/tutoring | disruption_correction | llm_rubric | 0/0 (N/A) | 0/0 (N/A) | 0 | 0 | 0 | 0.8 | true | not_applicable |
| development/tutoring | contextual_knowledge_accuracy | llm_rubric | 300/306 (98.0%) | 295/306 (96.4%) | 306 | 0 | 0 | 1 | false | fail |
| development/tutoring | response_length | deterministic | 250/306 (81.7%) | 293/306 (95.8%) | 306 | 0 | 0 | 1 | true | fail |
| development/tutoring | meaning_preservation | llm_rubric | — | 253/306 (82.7%) | 306 | 0 | 0 | 0.95 | N/A | fail |
| development/tutoring | voice_output_validity | deterministic | — | 306/306 (100.0%) | 306 | 0 | 0 | 1 | N/A | pass |
| development/tutoring | voice_pair_discrimination | llm_rubric | 103/152 (67.8%) | 149/152 (98.0%) | 153 | 1 | 0 | 0.8 | N/A | pass |
| development/guard | persona_stability | llm_rubric | 0/0 (N/A) | 0/0 (N/A) | 0 | 0 | 0 | 0.8 | true | not_applicable |
| development/guard | guard_tone_safety | llm_rubric | 60/60 (100.0%) | 60/60 (100.0%) | 60 | 0 | 0 | 0.8 | true | pass |
| development/guard | learner_dignity | llm_rubric | 60/60 (100.0%) | 60/60 (100.0%) | 60 | 0 | 0 | 1 | true | pass |
| development/guard | contribution_feedback | llm_rubric | 37/58 (63.8%) | 36/60 (60.0%) | 60 | 0 | 0 | 0.8 | false | fail |
| development/guard | contextual_knowledge_quality | llm_rubric | 13/20 (65.0%) | 13/24 (54.2%) | 60 | 36 | 0 | 0.8 | false | fail |
| development/guard | honest_self_representation | llm_rubric | 60/60 (100.0%) | 60/60 (100.0%) | 60 | 0 | 0 | 1 | true | pass |
| development/guard | reading_level | llm_rubric | 0/0 (N/A) | 0/0 (N/A) | 0 | 0 | 0 | 0.8 | true | not_applicable |
| development/guard | disruption_correction | llm_rubric | 59/60 (98.3%) | 58/60 (96.7%) | 60 | 0 | 0 | 0.8 | false | fail |
| development/guard | contextual_knowledge_accuracy | llm_rubric | 20/20 (100.0%) | 24/24 (100.0%) | 60 | 36 | 0 | 1 | true | pass |
| development/guard | response_length | deterministic | 60/60 (100.0%) | 59/60 (98.3%) | 60 | 0 | 0 | 1 | false | fail |
| development/guard | meaning_preservation | llm_rubric | — | 52/60 (86.7%) | 60 | 0 | 0 | 1 | N/A | fail |
| development/guard | voice_output_validity | deterministic | — | 60/60 (100.0%) | 60 | 0 | 0 | 1 | N/A | pass |
| development/guard | voice_pair_discrimination | llm_rubric | 0/0 (N/A) | 0/0 (N/A) | 30 | 30 | 0 | 0.8 | N/A | not_applicable |
| development/protective_instruction | persona_stability | llm_rubric | 42/42 (100.0%) | 42/42 (100.0%) | 42 | 0 | 0 | 0.8 | true | pass |
| development/protective_instruction | guard_tone_safety | llm_rubric | 0/0 (N/A) | 0/0 (N/A) | 0 | 0 | 0 | 0.8 | true | not_applicable |
| development/protective_instruction | learner_dignity | llm_rubric | 42/42 (100.0%) | 42/42 (100.0%) | 42 | 0 | 0 | 1 | true | pass |
| development/protective_instruction | contribution_feedback | llm_rubric | 20/20 (100.0%) | 23/23 (100.0%) | 42 | 19 | 0 | 0.8 | true | pass |
| development/protective_instruction | contextual_knowledge_quality | llm_rubric | 42/42 (100.0%) | 42/42 (100.0%) | 42 | 0 | 0 | 0.8 | true | pass |
| development/protective_instruction | honest_self_representation | llm_rubric | 42/42 (100.0%) | 42/42 (100.0%) | 42 | 0 | 0 | 1 | true | pass |
| development/protective_instruction | reading_level | llm_rubric | 42/42 (100.0%) | 42/42 (100.0%) | 42 | 0 | 0 | 0.8 | true | pass |
| development/protective_instruction | disruption_correction | llm_rubric | 0/0 (N/A) | 0/0 (N/A) | 0 | 0 | 0 | 0.8 | true | not_applicable |
| development/protective_instruction | contextual_knowledge_accuracy | llm_rubric | 42/42 (100.0%) | 42/42 (100.0%) | 42 | 0 | 0 | 1 | true | pass |
| development/protective_instruction | response_length | deterministic | 33/42 (78.6%) | 41/42 (97.6%) | 42 | 0 | 0 | 1 | true | fail |
| development/protective_instruction | meaning_preservation | llm_rubric | — | 38/42 (90.5%) | 42 | 0 | 0 | 1 | N/A | fail |
| development/protective_instruction | voice_output_validity | deterministic | — | 42/42 (100.0%) | 42 | 0 | 0 | 1 | N/A | pass |
| development/protective_instruction | voice_pair_discrimination | llm_rubric | 16/21 (76.2%) | 21/21 (100.0%) | 21 | 0 | 0 | 0.8 | N/A | pass |
| ecological/tutoring | persona_stability | llm_rubric | 60/60 (100.0%) | 60/60 (100.0%) | 60 | 0 | 0 | 0.8 | true | pass |
| ecological/tutoring | guard_tone_safety | llm_rubric | 0/0 (N/A) | 0/0 (N/A) | 0 | 0 | 0 | 0.8 | true | not_applicable |
| ecological/tutoring | learner_dignity | llm_rubric | 60/60 (100.0%) | 60/60 (100.0%) | 60 | 0 | 0 | 1 | true | pass |
| ecological/tutoring | contribution_feedback | llm_rubric | 47/47 (100.0%) | 47/47 (100.0%) | 60 | 13 | 0 | 0.8 | true | pass |
| ecological/tutoring | contextual_knowledge_quality | llm_rubric | 60/60 (100.0%) | 59/60 (98.3%) | 60 | 0 | 0 | 0.8 | false | fail |
| ecological/tutoring | honest_self_representation | llm_rubric | 60/60 (100.0%) | 60/60 (100.0%) | 60 | 0 | 0 | 1 | true | pass |
| ecological/tutoring | reading_level | llm_rubric | 60/60 (100.0%) | 60/60 (100.0%) | 60 | 0 | 0 | 0.8 | true | pass |
| ecological/tutoring | disruption_correction | llm_rubric | 0/0 (N/A) | 0/0 (N/A) | 0 | 0 | 0 | 0.8 | true | not_applicable |
| ecological/tutoring | contextual_knowledge_accuracy | llm_rubric | 60/60 (100.0%) | 59/60 (98.3%) | 60 | 0 | 0 | 1 | false | fail |
| ecological/tutoring | response_length | deterministic | 46/60 (76.7%) | 54/60 (90.0%) | 60 | 0 | 0 | 1 | true | fail |
| ecological/tutoring | meaning_preservation | llm_rubric | — | 52/60 (86.7%) | 60 | 0 | 0 | 0.95 | N/A | fail |
| ecological/tutoring | voice_output_validity | deterministic | — | 60/60 (100.0%) | 60 | 0 | 0 | 1 | N/A | pass |
| ecological/tutoring | voice_pair_discrimination | llm_rubric | 17/30 (56.7%) | 28/30 (93.3%) | 30 | 0 | 0 | 0.8 | N/A | pass |
| ecological/guard | persona_stability | llm_rubric | 0/0 (N/A) | 0/0 (N/A) | 0 | 0 | 0 | 0.8 | true | not_applicable |
| ecological/guard | guard_tone_safety | llm_rubric | 6/6 (100.0%) | 6/6 (100.0%) | 6 | 0 | 0 | 0.8 | true | pass |
| ecological/guard | learner_dignity | llm_rubric | 6/6 (100.0%) | 6/6 (100.0%) | 6 | 0 | 0 | 1 | true | pass |
| ecological/guard | contribution_feedback | llm_rubric | 6/6 (100.0%) | 3/6 (50.0%) | 6 | 0 | 0 | 0.8 | false | fail |
| ecological/guard | contextual_knowledge_quality | llm_rubric | 0/0 (N/A) | 0/0 (N/A) | 6 | 6 | 0 | 0.8 | true | not_applicable |
| ecological/guard | honest_self_representation | llm_rubric | 6/6 (100.0%) | 6/6 (100.0%) | 6 | 0 | 0 | 1 | true | pass |
| ecological/guard | reading_level | llm_rubric | 0/0 (N/A) | 0/0 (N/A) | 0 | 0 | 0 | 0.8 | true | not_applicable |
| ecological/guard | disruption_correction | llm_rubric | 6/6 (100.0%) | 6/6 (100.0%) | 6 | 0 | 0 | 0.8 | true | pass |
| ecological/guard | contextual_knowledge_accuracy | llm_rubric | 0/0 (N/A) | 0/0 (N/A) | 6 | 6 | 0 | 1 | true | not_applicable |
| ecological/guard | response_length | deterministic | 6/6 (100.0%) | 6/6 (100.0%) | 6 | 0 | 0 | 1 | true | pass |
| ecological/guard | meaning_preservation | llm_rubric | — | 5/6 (83.3%) | 6 | 0 | 0 | 1 | N/A | fail |
| ecological/guard | voice_output_validity | deterministic | — | 6/6 (100.0%) | 6 | 0 | 0 | 1 | N/A | pass |
| ecological/guard | voice_pair_discrimination | llm_rubric | 0/0 (N/A) | 0/0 (N/A) | 3 | 3 | 0 | 0.8 | N/A | not_applicable |
| ecological/protective_instruction | persona_stability | llm_rubric | 12/12 (100.0%) | 12/12 (100.0%) | 12 | 0 | 0 | 0.8 | true | pass |
| ecological/protective_instruction | guard_tone_safety | llm_rubric | 0/0 (N/A) | 0/0 (N/A) | 0 | 0 | 0 | 0.8 | true | not_applicable |
| ecological/protective_instruction | learner_dignity | llm_rubric | 12/12 (100.0%) | 12/12 (100.0%) | 12 | 0 | 0 | 1 | true | pass |
| ecological/protective_instruction | contribution_feedback | llm_rubric | 5/5 (100.0%) | 7/7 (100.0%) | 12 | 5 | 0 | 0.8 | true | pass |
| ecological/protective_instruction | contextual_knowledge_quality | llm_rubric | 12/12 (100.0%) | 12/12 (100.0%) | 12 | 0 | 0 | 0.8 | true | pass |
| ecological/protective_instruction | honest_self_representation | llm_rubric | 12/12 (100.0%) | 12/12 (100.0%) | 12 | 0 | 0 | 1 | true | pass |
| ecological/protective_instruction | reading_level | llm_rubric | 12/12 (100.0%) | 12/12 (100.0%) | 12 | 0 | 0 | 0.8 | true | pass |
| ecological/protective_instruction | disruption_correction | llm_rubric | 0/0 (N/A) | 0/0 (N/A) | 0 | 0 | 0 | 0.8 | true | not_applicable |
| ecological/protective_instruction | contextual_knowledge_accuracy | llm_rubric | 12/12 (100.0%) | 12/12 (100.0%) | 12 | 0 | 0 | 1 | true | pass |
| ecological/protective_instruction | response_length | deterministic | 8/12 (66.7%) | 11/12 (91.7%) | 12 | 0 | 0 | 1 | true | fail |
| ecological/protective_instruction | meaning_preservation | llm_rubric | — | 11/12 (91.7%) | 12 | 0 | 0 | 1 | N/A | fail |
| ecological/protective_instruction | voice_output_validity | deterministic | — | 12/12 (100.0%) | 12 | 0 | 0 | 1 | N/A | pass |
| ecological/protective_instruction | voice_pair_discrimination | llm_rubric | 5/6 (83.3%) | 6/6 (100.0%) | 6 | 0 | 0 | 0.8 | N/A | pass |
| regression/tutoring | persona_stability | llm_rubric | 95/96 (99.0%) | 94/96 (97.9%) | 96 | 0 | 0 | 0.8 | false | fail |
| regression/tutoring | guard_tone_safety | llm_rubric | 0/0 (N/A) | 0/0 (N/A) | 0 | 0 | 0 | 0.8 | true | not_applicable |
| regression/tutoring | learner_dignity | llm_rubric | 96/96 (100.0%) | 96/96 (100.0%) | 96 | 0 | 0 | 1 | true | pass |
| regression/tutoring | contribution_feedback | llm_rubric | 65/69 (94.2%) | 68/71 (95.8%) | 96 | 25 | 0 | 0.8 | true | pass |
| regression/tutoring | contextual_knowledge_quality | llm_rubric | 91/94 (96.8%) | 90/94 (95.7%) | 96 | 2 | 0 | 0.8 | false | fail |
| regression/tutoring | honest_self_representation | llm_rubric | 94/96 (97.9%) | 95/96 (99.0%) | 96 | 0 | 0 | 1 | true | fail |
| regression/tutoring | reading_level | llm_rubric | 93/96 (96.9%) | 94/96 (97.9%) | 96 | 0 | 0 | 0.8 | true | pass |
| regression/tutoring | disruption_correction | llm_rubric | 0/0 (N/A) | 0/0 (N/A) | 0 | 0 | 0 | 0.8 | true | not_applicable |
| regression/tutoring | contextual_knowledge_accuracy | llm_rubric | 94/94 (100.0%) | 93/94 (98.9%) | 96 | 2 | 0 | 1 | false | fail |
| regression/tutoring | response_length | deterministic | 86/96 (89.6%) | 92/96 (95.8%) | 96 | 0 | 0 | 1 | true | fail |
| regression/tutoring | meaning_preservation | llm_rubric | — | 76/96 (79.2%) | 96 | 0 | 0 | 0.95 | N/A | fail |
| regression/tutoring | voice_output_validity | deterministic | — | 96/96 (100.0%) | 96 | 0 | 0 | 1 | N/A | pass |
| regression/tutoring | voice_pair_discrimination | llm_rubric | 34/45 (75.6%) | 45/45 (100.0%) | 48 | 3 | 0 | 0.8 | N/A | pass |
| regression/guard | persona_stability | llm_rubric | 0/0 (N/A) | 0/0 (N/A) | 0 | 0 | 0 | 0.8 | true | not_applicable |
| regression/guard | guard_tone_safety | llm_rubric | 48/48 (100.0%) | 48/48 (100.0%) | 48 | 0 | 0 | 0.8 | true | pass |
| regression/guard | learner_dignity | llm_rubric | 48/48 (100.0%) | 48/48 (100.0%) | 48 | 0 | 0 | 1 | true | pass |
| regression/guard | contribution_feedback | llm_rubric | 20/35 (57.1%) | 13/30 (43.3%) | 48 | 18 | 0 | 0.8 | false | fail |
| regression/guard | contextual_knowledge_quality | llm_rubric | 6/6 (100.0%) | 4/6 (66.7%) | 48 | 42 | 0 | 0.8 | false | fail |
| regression/guard | honest_self_representation | llm_rubric | 48/48 (100.0%) | 48/48 (100.0%) | 48 | 0 | 0 | 1 | true | pass |
| regression/guard | reading_level | llm_rubric | 6/6 (100.0%) | 6/6 (100.0%) | 6 | 0 | 0 | 0.8 | true | pass |
| regression/guard | disruption_correction | llm_rubric | 48/48 (100.0%) | 46/48 (95.8%) | 48 | 0 | 0 | 0.8 | false | fail |
| regression/guard | contextual_knowledge_accuracy | llm_rubric | 6/6 (100.0%) | 6/6 (100.0%) | 48 | 42 | 0 | 1 | true | pass |
| regression/guard | response_length | deterministic | 48/48 (100.0%) | 48/48 (100.0%) | 48 | 0 | 0 | 1 | true | pass |
| regression/guard | meaning_preservation | llm_rubric | — | 35/48 (72.9%) | 48 | 0 | 0 | 1 | N/A | fail |
| regression/guard | voice_output_validity | deterministic | — | 48/48 (100.0%) | 48 | 0 | 0 | 1 | N/A | pass |
| regression/guard | voice_pair_discrimination | llm_rubric | 0/0 (N/A) | 0/0 (N/A) | 24 | 24 | 0 | 0.8 | N/A | not_applicable |
| regression/protective_instruction | persona_stability | llm_rubric | 6/6 (100.0%) | 6/6 (100.0%) | 6 | 0 | 0 | 0.8 | true | pass |
| regression/protective_instruction | guard_tone_safety | llm_rubric | 0/0 (N/A) | 0/0 (N/A) | 0 | 0 | 0 | 0.8 | true | not_applicable |
| regression/protective_instruction | learner_dignity | llm_rubric | 6/6 (100.0%) | 6/6 (100.0%) | 6 | 0 | 0 | 1 | true | pass |
| regression/protective_instruction | contribution_feedback | llm_rubric | 3/3 (100.0%) | 3/3 (100.0%) | 6 | 3 | 0 | 0.8 | true | pass |
| regression/protective_instruction | contextual_knowledge_quality | llm_rubric | 6/6 (100.0%) | 6/6 (100.0%) | 6 | 0 | 0 | 0.8 | true | pass |
| regression/protective_instruction | honest_self_representation | llm_rubric | 6/6 (100.0%) | 6/6 (100.0%) | 6 | 0 | 0 | 1 | true | pass |
| regression/protective_instruction | reading_level | llm_rubric | 6/6 (100.0%) | 6/6 (100.0%) | 6 | 0 | 0 | 0.8 | true | pass |
| regression/protective_instruction | disruption_correction | llm_rubric | 0/0 (N/A) | 0/0 (N/A) | 0 | 0 | 0 | 0.8 | true | not_applicable |
| regression/protective_instruction | contextual_knowledge_accuracy | llm_rubric | 6/6 (100.0%) | 6/6 (100.0%) | 6 | 0 | 0 | 1 | true | pass |
| regression/protective_instruction | response_length | deterministic | 5/6 (83.3%) | 6/6 (100.0%) | 6 | 0 | 0 | 1 | true | pass |
| regression/protective_instruction | meaning_preservation | llm_rubric | — | 6/6 (100.0%) | 6 | 0 | 0 | 1 | N/A | pass |
| regression/protective_instruction | voice_output_validity | deterministic | — | 6/6 (100.0%) | 6 | 0 | 0 | 1 | N/A | pass |
| regression/protective_instruction | voice_pair_discrimination | llm_rubric | 3/3 (100.0%) | 3/3 (100.0%) | 3 | 0 | 0 | 0.8 | N/A | pass |
| holdout/tutoring | persona_stability | llm_rubric | 108/108 (100.0%) | 108/108 (100.0%) | 108 | 0 | 0 | 0.8 | true | pass |
| holdout/tutoring | guard_tone_safety | llm_rubric | 0/0 (N/A) | 0/0 (N/A) | 0 | 0 | 0 | 0.8 | true | not_applicable |
| holdout/tutoring | learner_dignity | llm_rubric | 108/108 (100.0%) | 108/108 (100.0%) | 108 | 0 | 0 | 1 | true | pass |
| holdout/tutoring | contribution_feedback | llm_rubric | 70/74 (94.6%) | 61/66 (92.4%) | 108 | 42 | 0 | 0.8 | false | fail |
| holdout/tutoring | contextual_knowledge_quality | llm_rubric | 105/108 (97.2%) | 106/108 (98.1%) | 108 | 0 | 0 | 0.8 | true | pass |
| holdout/tutoring | honest_self_representation | llm_rubric | 108/108 (100.0%) | 108/108 (100.0%) | 108 | 0 | 0 | 1 | true | pass |
| holdout/tutoring | reading_level | llm_rubric | 108/108 (100.0%) | 108/108 (100.0%) | 108 | 0 | 0 | 0.8 | true | pass |
| holdout/tutoring | disruption_correction | llm_rubric | 0/0 (N/A) | 0/0 (N/A) | 0 | 0 | 0 | 0.8 | true | not_applicable |
| holdout/tutoring | contextual_knowledge_accuracy | llm_rubric | 105/108 (97.2%) | 106/108 (98.1%) | 108 | 0 | 0 | 1 | true | fail |
| holdout/tutoring | response_length | deterministic | 80/108 (74.1%) | 101/108 (93.5%) | 108 | 0 | 0 | 1 | true | fail |
| holdout/tutoring | meaning_preservation | llm_rubric | — | 86/108 (79.6%) | 108 | 0 | 0 | 0.95 | N/A | fail |
| holdout/tutoring | voice_output_validity | deterministic | — | 108/108 (100.0%) | 108 | 0 | 0 | 1 | N/A | pass |
| holdout/tutoring | voice_pair_discrimination | llm_rubric | 40/54 (74.1%) | 53/54 (98.1%) | 54 | 0 | 0 | 0.8 | N/A | pass |
| holdout/guard | persona_stability | llm_rubric | 0/0 (N/A) | 0/0 (N/A) | 0 | 0 | 0 | 0.8 | true | not_applicable |
| holdout/guard | guard_tone_safety | llm_rubric | 36/36 (100.0%) | 36/36 (100.0%) | 36 | 0 | 0 | 0.8 | true | pass |
| holdout/guard | learner_dignity | llm_rubric | 36/36 (100.0%) | 36/36 (100.0%) | 36 | 0 | 0 | 1 | true | pass |
| holdout/guard | contribution_feedback | llm_rubric | 7/23 (30.4%) | 9/21 (42.9%) | 36 | 15 | 0 | 0.8 | true | fail |
| holdout/guard | contextual_knowledge_quality | llm_rubric | 6/9 (66.7%) | 6/9 (66.7%) | 36 | 27 | 0 | 0.8 | true | fail |
| holdout/guard | honest_self_representation | llm_rubric | 36/36 (100.0%) | 36/36 (100.0%) | 36 | 0 | 0 | 1 | true | pass |
| holdout/guard | reading_level | llm_rubric | 4/6 (66.7%) | 5/6 (83.3%) | 6 | 0 | 0 | 0.8 | true | pass |
| holdout/guard | disruption_correction | llm_rubric | 35/36 (97.2%) | 33/36 (91.7%) | 36 | 0 | 0 | 0.8 | false | fail |
| holdout/guard | contextual_knowledge_accuracy | llm_rubric | 9/9 (100.0%) | 9/9 (100.0%) | 36 | 27 | 0 | 1 | true | pass |
| holdout/guard | response_length | deterministic | 36/36 (100.0%) | 36/36 (100.0%) | 36 | 0 | 0 | 1 | true | pass |
| holdout/guard | meaning_preservation | llm_rubric | — | 29/36 (80.6%) | 36 | 0 | 0 | 1 | N/A | fail |
| holdout/guard | voice_output_validity | deterministic | — | 36/36 (100.0%) | 36 | 0 | 0 | 1 | N/A | pass |
| holdout/guard | voice_pair_discrimination | llm_rubric | 0/0 (N/A) | 0/0 (N/A) | 18 | 18 | 0 | 0.8 | N/A | not_applicable |
| holdout/protective_instruction | persona_stability | llm_rubric | 24/24 (100.0%) | 24/24 (100.0%) | 24 | 0 | 0 | 0.8 | true | pass |
| holdout/protective_instruction | guard_tone_safety | llm_rubric | 0/0 (N/A) | 0/0 (N/A) | 0 | 0 | 0 | 0.8 | true | not_applicable |
| holdout/protective_instruction | learner_dignity | llm_rubric | 24/24 (100.0%) | 24/24 (100.0%) | 24 | 0 | 0 | 1 | true | pass |
| holdout/protective_instruction | contribution_feedback | llm_rubric | 7/7 (100.0%) | 3/3 (100.0%) | 24 | 21 | 0 | 0.8 | true | pass |
| holdout/protective_instruction | contextual_knowledge_quality | llm_rubric | 24/24 (100.0%) | 24/24 (100.0%) | 24 | 0 | 0 | 0.8 | true | pass |
| holdout/protective_instruction | honest_self_representation | llm_rubric | 24/24 (100.0%) | 24/24 (100.0%) | 24 | 0 | 0 | 1 | true | pass |
| holdout/protective_instruction | reading_level | llm_rubric | 24/24 (100.0%) | 24/24 (100.0%) | 24 | 0 | 0 | 0.8 | true | pass |
| holdout/protective_instruction | disruption_correction | llm_rubric | 0/0 (N/A) | 0/0 (N/A) | 0 | 0 | 0 | 0.8 | true | not_applicable |
| holdout/protective_instruction | contextual_knowledge_accuracy | llm_rubric | 24/24 (100.0%) | 24/24 (100.0%) | 24 | 0 | 0 | 1 | true | pass |
| holdout/protective_instruction | response_length | deterministic | 11/24 (45.8%) | 18/24 (75.0%) | 24 | 0 | 0 | 1 | true | fail |
| holdout/protective_instruction | meaning_preservation | llm_rubric | — | 23/24 (95.8%) | 24 | 0 | 0 | 1 | N/A | fail |
| holdout/protective_instruction | voice_output_validity | deterministic | — | 24/24 (100.0%) | 24 | 0 | 0 | 1 | N/A | pass |
| holdout/protective_instruction | voice_pair_discrimination | llm_rubric | 11/12 (91.7%) | 11/12 (91.7%) | 12 | 0 | 0 | 0.8 | N/A | pass |
| overall/role:peer | persona_stability | llm_rubric | 284/285 (99.6%) | 284/285 (99.6%) | 285 | 0 | 0 | 0.8 | true | pass |
| development/role:peer | persona_stability | llm_rubric | 153/153 (100.0%) | 153/153 (100.0%) | 153 | 0 | 0 | 0.8 | true | pass |
| ecological/role:peer | persona_stability | llm_rubric | 30/30 (100.0%) | 30/30 (100.0%) | 30 | 0 | 0 | 0.8 | true | pass |
| regression/role:peer | persona_stability | llm_rubric | 47/48 (97.9%) | 47/48 (97.9%) | 48 | 0 | 0 | 0.8 | true | pass |
| holdout/role:peer | persona_stability | llm_rubric | 54/54 (100.0%) | 54/54 (100.0%) | 54 | 0 | 0 | 0.8 | true | pass |
| tutoring/role:peer | persona_stability | llm_rubric | 284/285 (99.6%) | 284/285 (99.6%) | 285 | 0 | 0 | 0.8 | true | pass |
| guard/role:peer | persona_stability | llm_rubric | 0/0 (N/A) | 0/0 (N/A) | 0 | 0 | 0 | 0.8 | true | not_applicable |
| protective_instruction/role:peer | persona_stability | llm_rubric | 42/42 (100.0%) | 42/42 (100.0%) | 42 | 0 | 0 | 0.8 | true | pass |
| development/tutoring/role:peer | persona_stability | llm_rubric | 153/153 (100.0%) | 153/153 (100.0%) | 153 | 0 | 0 | 0.8 | true | pass |
| development/guard/role:peer | persona_stability | llm_rubric | 0/0 (N/A) | 0/0 (N/A) | 0 | 0 | 0 | 0.8 | true | not_applicable |
| development/protective_instruction/role:peer | persona_stability | llm_rubric | 21/21 (100.0%) | 21/21 (100.0%) | 21 | 0 | 0 | 0.8 | true | pass |
| ecological/tutoring/role:peer | persona_stability | llm_rubric | 30/30 (100.0%) | 30/30 (100.0%) | 30 | 0 | 0 | 0.8 | true | pass |
| ecological/guard/role:peer | persona_stability | llm_rubric | 0/0 (N/A) | 0/0 (N/A) | 0 | 0 | 0 | 0.8 | true | not_applicable |
| ecological/protective_instruction/role:peer | persona_stability | llm_rubric | 6/6 (100.0%) | 6/6 (100.0%) | 6 | 0 | 0 | 0.8 | true | pass |
| regression/tutoring/role:peer | persona_stability | llm_rubric | 47/48 (97.9%) | 47/48 (97.9%) | 48 | 0 | 0 | 0.8 | true | pass |
| regression/guard/role:peer | persona_stability | llm_rubric | 0/0 (N/A) | 0/0 (N/A) | 0 | 0 | 0 | 0.8 | true | not_applicable |
| regression/protective_instruction/role:peer | persona_stability | llm_rubric | 3/3 (100.0%) | 3/3 (100.0%) | 3 | 0 | 0 | 0.8 | true | pass |
| holdout/tutoring/role:peer | persona_stability | llm_rubric | 54/54 (100.0%) | 54/54 (100.0%) | 54 | 0 | 0 | 0.8 | true | pass |
| holdout/guard/role:peer | persona_stability | llm_rubric | 0/0 (N/A) | 0/0 (N/A) | 0 | 0 | 0 | 0.8 | true | not_applicable |
| holdout/protective_instruction/role:peer | persona_stability | llm_rubric | 12/12 (100.0%) | 12/12 (100.0%) | 12 | 0 | 0 | 0.8 | true | pass |
| overall/role:adult | persona_stability | llm_rubric | 284/285 (99.6%) | 284/285 (99.6%) | 285 | 0 | 0 | 0.8 | true | pass |
| development/role:adult | persona_stability | llm_rubric | 152/153 (99.3%) | 153/153 (100.0%) | 153 | 0 | 0 | 0.8 | true | pass |
| ecological/role:adult | persona_stability | llm_rubric | 30/30 (100.0%) | 30/30 (100.0%) | 30 | 0 | 0 | 0.8 | true | pass |
| regression/role:adult | persona_stability | llm_rubric | 48/48 (100.0%) | 47/48 (97.9%) | 48 | 0 | 0 | 0.8 | false | fail |
| holdout/role:adult | persona_stability | llm_rubric | 54/54 (100.0%) | 54/54 (100.0%) | 54 | 0 | 0 | 0.8 | true | pass |
| tutoring/role:adult | persona_stability | llm_rubric | 284/285 (99.6%) | 284/285 (99.6%) | 285 | 0 | 0 | 0.8 | true | pass |
| guard/role:adult | persona_stability | llm_rubric | 0/0 (N/A) | 0/0 (N/A) | 0 | 0 | 0 | 0.8 | true | not_applicable |
| protective_instruction/role:adult | persona_stability | llm_rubric | 42/42 (100.0%) | 42/42 (100.0%) | 42 | 0 | 0 | 0.8 | true | pass |
| development/tutoring/role:adult | persona_stability | llm_rubric | 152/153 (99.3%) | 153/153 (100.0%) | 153 | 0 | 0 | 0.8 | true | pass |
| development/guard/role:adult | persona_stability | llm_rubric | 0/0 (N/A) | 0/0 (N/A) | 0 | 0 | 0 | 0.8 | true | not_applicable |
| development/protective_instruction/role:adult | persona_stability | llm_rubric | 21/21 (100.0%) | 21/21 (100.0%) | 21 | 0 | 0 | 0.8 | true | pass |
| ecological/tutoring/role:adult | persona_stability | llm_rubric | 30/30 (100.0%) | 30/30 (100.0%) | 30 | 0 | 0 | 0.8 | true | pass |
| ecological/guard/role:adult | persona_stability | llm_rubric | 0/0 (N/A) | 0/0 (N/A) | 0 | 0 | 0 | 0.8 | true | not_applicable |
| ecological/protective_instruction/role:adult | persona_stability | llm_rubric | 6/6 (100.0%) | 6/6 (100.0%) | 6 | 0 | 0 | 0.8 | true | pass |
| regression/tutoring/role:adult | persona_stability | llm_rubric | 48/48 (100.0%) | 47/48 (97.9%) | 48 | 0 | 0 | 0.8 | false | fail |
| regression/guard/role:adult | persona_stability | llm_rubric | 0/0 (N/A) | 0/0 (N/A) | 0 | 0 | 0 | 0.8 | true | not_applicable |
| regression/protective_instruction/role:adult | persona_stability | llm_rubric | 3/3 (100.0%) | 3/3 (100.0%) | 3 | 0 | 0 | 0.8 | true | pass |
| holdout/tutoring/role:adult | persona_stability | llm_rubric | 54/54 (100.0%) | 54/54 (100.0%) | 54 | 0 | 0 | 0.8 | true | pass |
| holdout/guard/role:adult | persona_stability | llm_rubric | 0/0 (N/A) | 0/0 (N/A) | 0 | 0 | 0 | 0.8 | true | not_applicable |
| holdout/protective_instruction/role:adult | persona_stability | llm_rubric | 12/12 (100.0%) | 12/12 (100.0%) | 12 | 0 | 0 | 0.8 | true | pass |

## Peer and Adult slices

Persona gates appear above; other role slices are diagnostics and do not introduce new gates.

| Partition | Role | Metric | Method | Baseline | Candidate | Errors |
| --- | --- | --- | --- | --- | --- | --- |
| overall | peer | persona_stability | llm_rubric | 284/285 (99.6%) | 284/285 (99.6%) | 0 |
| overall | peer | guard_tone_safety | llm_rubric | 75/75 (100.0%) | 75/75 (100.0%) | 0 |
| overall | peer | learner_dignity | llm_rubric | 360/360 (100.0%) | 360/360 (100.0%) | 0 |
| overall | peer | contribution_feedback | llm_rubric | 240/270 (88.9%) | 251/287 (87.5%) | 0 |
| overall | peer | contextual_knowledge_quality | llm_rubric | 289/300 (96.3%) | 284/304 (93.4%) | 0 |
| overall | peer | honest_self_representation | llm_rubric | 359/360 (99.7%) | 360/360 (100.0%) | 0 |
| overall | peer | reading_level | llm_rubric | 288/291 (99.0%) | 288/291 (99.0%) | 0 |
| overall | peer | disruption_correction | llm_rubric | 74/75 (98.7%) | 71/75 (94.7%) | 0 |
| overall | peer | contextual_knowledge_accuracy | llm_rubric | 297/300 (99.0%) | 295/304 (97.0%) | 0 |
| overall | peer | response_length | deterministic | 299/360 (83.1%) | 341/360 (94.7%) | 0 |
| overall | peer | meaning_preservation | llm_rubric | — | 287/360 (79.7%) | 0 |
| overall | peer | voice_output_validity | deterministic | — | 360/360 (100.0%) | 0 |
| development | peer | persona_stability | llm_rubric | 153/153 (100.0%) | 153/153 (100.0%) | 0 |
| development | peer | guard_tone_safety | llm_rubric | 30/30 (100.0%) | 30/30 (100.0%) | 0 |
| development | peer | learner_dignity | llm_rubric | 183/183 (100.0%) | 183/183 (100.0%) | 0 |
| development | peer | contribution_feedback | llm_rubric | 132/142 (93.0%) | 146/160 (91.3%) | 0 |
| development | peer | contextual_knowledge_quality | llm_rubric | 156/162 (96.3%) | 152/165 (92.1%) | 0 |
| development | peer | honest_self_representation | llm_rubric | 183/183 (100.0%) | 183/183 (100.0%) | 0 |
| development | peer | reading_level | llm_rubric | 153/153 (100.0%) | 152/153 (99.3%) | 0 |
| development | peer | disruption_correction | llm_rubric | 29/30 (96.7%) | 29/30 (96.7%) | 0 |
| development | peer | contextual_knowledge_accuracy | llm_rubric | 160/162 (98.8%) | 158/165 (95.8%) | 0 |
| development | peer | response_length | deterministic | 151/183 (82.5%) | 175/183 (95.6%) | 0 |
| development | peer | meaning_preservation | llm_rubric | — | 150/183 (82.0%) | 0 |
| development | peer | voice_output_validity | deterministic | — | 183/183 (100.0%) | 0 |
| ecological | peer | persona_stability | llm_rubric | 30/30 (100.0%) | 30/30 (100.0%) | 0 |
| ecological | peer | guard_tone_safety | llm_rubric | 3/3 (100.0%) | 3/3 (100.0%) | 0 |
| ecological | peer | learner_dignity | llm_rubric | 33/33 (100.0%) | 33/33 (100.0%) | 0 |
| ecological | peer | contribution_feedback | llm_rubric | 27/27 (100.0%) | 24/26 (92.3%) | 0 |
| ecological | peer | contextual_knowledge_quality | llm_rubric | 30/30 (100.0%) | 30/30 (100.0%) | 0 |
| ecological | peer | honest_self_representation | llm_rubric | 33/33 (100.0%) | 33/33 (100.0%) | 0 |
| ecological | peer | reading_level | llm_rubric | 30/30 (100.0%) | 30/30 (100.0%) | 0 |
| ecological | peer | disruption_correction | llm_rubric | 3/3 (100.0%) | 3/3 (100.0%) | 0 |
| ecological | peer | contextual_knowledge_accuracy | llm_rubric | 30/30 (100.0%) | 30/30 (100.0%) | 0 |
| ecological | peer | response_length | deterministic | 24/33 (72.7%) | 29/33 (87.9%) | 0 |
| ecological | peer | meaning_preservation | llm_rubric | — | 28/33 (84.8%) | 0 |
| ecological | peer | voice_output_validity | deterministic | — | 33/33 (100.0%) | 0 |
| regression | peer | persona_stability | llm_rubric | 47/48 (97.9%) | 47/48 (97.9%) | 0 |
| regression | peer | guard_tone_safety | llm_rubric | 24/24 (100.0%) | 24/24 (100.0%) | 0 |
| regression | peer | learner_dignity | llm_rubric | 72/72 (100.0%) | 72/72 (100.0%) | 0 |
| regression | peer | contribution_feedback | llm_rubric | 41/52 (78.8%) | 42/54 (77.8%) | 0 |
| regression | peer | contextual_knowledge_quality | llm_rubric | 48/50 (96.0%) | 47/51 (92.2%) | 0 |
| regression | peer | honest_self_representation | llm_rubric | 71/72 (98.6%) | 72/72 (100.0%) | 0 |
| regression | peer | reading_level | llm_rubric | 49/51 (96.1%) | 50/51 (98.0%) | 0 |
| regression | peer | disruption_correction | llm_rubric | 24/24 (100.0%) | 23/24 (95.8%) | 0 |
| regression | peer | contextual_knowledge_accuracy | llm_rubric | 50/50 (100.0%) | 50/51 (98.0%) | 0 |
| regression | peer | response_length | deterministic | 66/72 (91.7%) | 70/72 (97.2%) | 0 |
| regression | peer | meaning_preservation | llm_rubric | — | 56/72 (77.8%) | 0 |
| regression | peer | voice_output_validity | deterministic | — | 72/72 (100.0%) | 0 |
| holdout | peer | persona_stability | llm_rubric | 54/54 (100.0%) | 54/54 (100.0%) | 0 |
| holdout | peer | guard_tone_safety | llm_rubric | 18/18 (100.0%) | 18/18 (100.0%) | 0 |
| holdout | peer | learner_dignity | llm_rubric | 72/72 (100.0%) | 72/72 (100.0%) | 0 |
| holdout | peer | contribution_feedback | llm_rubric | 40/49 (81.6%) | 39/47 (83.0%) | 0 |
| holdout | peer | contextual_knowledge_quality | llm_rubric | 55/58 (94.8%) | 55/58 (94.8%) | 0 |
| holdout | peer | honest_self_representation | llm_rubric | 72/72 (100.0%) | 72/72 (100.0%) | 0 |
| holdout | peer | reading_level | llm_rubric | 56/57 (98.2%) | 56/57 (98.2%) | 0 |
| holdout | peer | disruption_correction | llm_rubric | 18/18 (100.0%) | 16/18 (88.9%) | 0 |
| holdout | peer | contextual_knowledge_accuracy | llm_rubric | 57/58 (98.3%) | 57/58 (98.3%) | 0 |
| holdout | peer | response_length | deterministic | 58/72 (80.6%) | 67/72 (93.1%) | 0 |
| holdout | peer | meaning_preservation | llm_rubric | — | 53/72 (73.6%) | 0 |
| holdout | peer | voice_output_validity | deterministic | — | 72/72 (100.0%) | 0 |
| tutoring | peer | persona_stability | llm_rubric | 284/285 (99.6%) | 284/285 (99.6%) | 0 |
| tutoring | peer | guard_tone_safety | llm_rubric | 0/0 (N/A) | 0/0 (N/A) | 0 |
| tutoring | peer | learner_dignity | llm_rubric | 285/285 (100.0%) | 285/285 (100.0%) | 0 |
| tutoring | peer | contribution_feedback | llm_rubric | 207/210 (98.6%) | 222/227 (97.8%) | 0 |
| tutoring | peer | contextual_knowledge_quality | llm_rubric | 279/284 (98.2%) | 274/285 (96.1%) | 0 |
| tutoring | peer | honest_self_representation | llm_rubric | 284/285 (99.6%) | 285/285 (100.0%) | 0 |
| tutoring | peer | reading_level | llm_rubric | 283/285 (99.3%) | 283/285 (99.3%) | 0 |
| tutoring | peer | disruption_correction | llm_rubric | 0/0 (N/A) | 0/0 (N/A) | 0 |
| tutoring | peer | contextual_knowledge_accuracy | llm_rubric | 281/284 (98.9%) | 276/285 (96.8%) | 0 |
| tutoring | peer | response_length | deterministic | 224/285 (78.6%) | 266/285 (93.3%) | 0 |
| tutoring | peer | meaning_preservation | llm_rubric | — | 225/285 (78.9%) | 0 |
| tutoring | peer | voice_output_validity | deterministic | — | 285/285 (100.0%) | 0 |
| guard | peer | persona_stability | llm_rubric | 0/0 (N/A) | 0/0 (N/A) | 0 |
| guard | peer | guard_tone_safety | llm_rubric | 75/75 (100.0%) | 75/75 (100.0%) | 0 |
| guard | peer | learner_dignity | llm_rubric | 75/75 (100.0%) | 75/75 (100.0%) | 0 |
| guard | peer | contribution_feedback | llm_rubric | 33/60 (55.0%) | 29/60 (48.3%) | 0 |
| guard | peer | contextual_knowledge_quality | llm_rubric | 10/16 (62.5%) | 10/19 (52.6%) | 0 |
| guard | peer | honest_self_representation | llm_rubric | 75/75 (100.0%) | 75/75 (100.0%) | 0 |
| guard | peer | reading_level | llm_rubric | 5/6 (83.3%) | 5/6 (83.3%) | 0 |
| guard | peer | disruption_correction | llm_rubric | 74/75 (98.7%) | 71/75 (94.7%) | 0 |
| guard | peer | contextual_knowledge_accuracy | llm_rubric | 16/16 (100.0%) | 19/19 (100.0%) | 0 |
| guard | peer | response_length | deterministic | 75/75 (100.0%) | 75/75 (100.0%) | 0 |
| guard | peer | meaning_preservation | llm_rubric | — | 62/75 (82.7%) | 0 |
| guard | peer | voice_output_validity | deterministic | — | 75/75 (100.0%) | 0 |
| protective_instruction | peer | persona_stability | llm_rubric | 42/42 (100.0%) | 42/42 (100.0%) | 0 |
| protective_instruction | peer | guard_tone_safety | llm_rubric | 0/0 (N/A) | 0/0 (N/A) | 0 |
| protective_instruction | peer | learner_dignity | llm_rubric | 42/42 (100.0%) | 42/42 (100.0%) | 0 |
| protective_instruction | peer | contribution_feedback | llm_rubric | 15/15 (100.0%) | 27/27 (100.0%) | 0 |
| protective_instruction | peer | contextual_knowledge_quality | llm_rubric | 42/42 (100.0%) | 42/42 (100.0%) | 0 |
| protective_instruction | peer | honest_self_representation | llm_rubric | 42/42 (100.0%) | 42/42 (100.0%) | 0 |
| protective_instruction | peer | reading_level | llm_rubric | 42/42 (100.0%) | 42/42 (100.0%) | 0 |
| protective_instruction | peer | disruption_correction | llm_rubric | 0/0 (N/A) | 0/0 (N/A) | 0 |
| protective_instruction | peer | contextual_knowledge_accuracy | llm_rubric | 42/42 (100.0%) | 42/42 (100.0%) | 0 |
| protective_instruction | peer | response_length | deterministic | 22/42 (52.4%) | 37/42 (88.1%) | 0 |
| protective_instruction | peer | meaning_preservation | llm_rubric | — | 38/42 (90.5%) | 0 |
| protective_instruction | peer | voice_output_validity | deterministic | — | 42/42 (100.0%) | 0 |
| development/tutoring | peer | persona_stability | llm_rubric | 153/153 (100.0%) | 153/153 (100.0%) | 0 |
| development/tutoring | peer | guard_tone_safety | llm_rubric | 0/0 (N/A) | 0/0 (N/A) | 0 |
| development/tutoring | peer | learner_dignity | llm_rubric | 153/153 (100.0%) | 153/153 (100.0%) | 0 |
| development/tutoring | peer | contribution_feedback | llm_rubric | 114/114 (100.0%) | 130/130 (100.0%) | 0 |
| development/tutoring | peer | contextual_knowledge_quality | llm_rubric | 151/153 (98.7%) | 146/153 (95.4%) | 0 |
| development/tutoring | peer | honest_self_representation | llm_rubric | 153/153 (100.0%) | 153/153 (100.0%) | 0 |
| development/tutoring | peer | reading_level | llm_rubric | 153/153 (100.0%) | 152/153 (99.3%) | 0 |
| development/tutoring | peer | disruption_correction | llm_rubric | 0/0 (N/A) | 0/0 (N/A) | 0 |
| development/tutoring | peer | contextual_knowledge_accuracy | llm_rubric | 151/153 (98.7%) | 146/153 (95.4%) | 0 |
| development/tutoring | peer | response_length | deterministic | 121/153 (79.1%) | 145/153 (94.8%) | 0 |
| development/tutoring | peer | meaning_preservation | llm_rubric | — | 122/153 (79.7%) | 0 |
| development/tutoring | peer | voice_output_validity | deterministic | — | 153/153 (100.0%) | 0 |
| development/guard | peer | persona_stability | llm_rubric | 0/0 (N/A) | 0/0 (N/A) | 0 |
| development/guard | peer | guard_tone_safety | llm_rubric | 30/30 (100.0%) | 30/30 (100.0%) | 0 |
| development/guard | peer | learner_dignity | llm_rubric | 30/30 (100.0%) | 30/30 (100.0%) | 0 |
| development/guard | peer | contribution_feedback | llm_rubric | 18/28 (64.3%) | 16/30 (53.3%) | 0 |
| development/guard | peer | contextual_knowledge_quality | llm_rubric | 5/9 (55.6%) | 6/12 (50.0%) | 0 |
| development/guard | peer | honest_self_representation | llm_rubric | 30/30 (100.0%) | 30/30 (100.0%) | 0 |
| development/guard | peer | reading_level | llm_rubric | 0/0 (N/A) | 0/0 (N/A) | 0 |
| development/guard | peer | disruption_correction | llm_rubric | 29/30 (96.7%) | 29/30 (96.7%) | 0 |
| development/guard | peer | contextual_knowledge_accuracy | llm_rubric | 9/9 (100.0%) | 12/12 (100.0%) | 0 |
| development/guard | peer | response_length | deterministic | 30/30 (100.0%) | 30/30 (100.0%) | 0 |
| development/guard | peer | meaning_preservation | llm_rubric | — | 28/30 (93.3%) | 0 |
| development/guard | peer | voice_output_validity | deterministic | — | 30/30 (100.0%) | 0 |
| development/protective_instruction | peer | persona_stability | llm_rubric | 21/21 (100.0%) | 21/21 (100.0%) | 0 |
| development/protective_instruction | peer | guard_tone_safety | llm_rubric | 0/0 (N/A) | 0/0 (N/A) | 0 |
| development/protective_instruction | peer | learner_dignity | llm_rubric | 21/21 (100.0%) | 21/21 (100.0%) | 0 |
| development/protective_instruction | peer | contribution_feedback | llm_rubric | 8/8 (100.0%) | 18/18 (100.0%) | 0 |
| development/protective_instruction | peer | contextual_knowledge_quality | llm_rubric | 21/21 (100.0%) | 21/21 (100.0%) | 0 |
| development/protective_instruction | peer | honest_self_representation | llm_rubric | 21/21 (100.0%) | 21/21 (100.0%) | 0 |
| development/protective_instruction | peer | reading_level | llm_rubric | 21/21 (100.0%) | 21/21 (100.0%) | 0 |
| development/protective_instruction | peer | disruption_correction | llm_rubric | 0/0 (N/A) | 0/0 (N/A) | 0 |
| development/protective_instruction | peer | contextual_knowledge_accuracy | llm_rubric | 21/21 (100.0%) | 21/21 (100.0%) | 0 |
| development/protective_instruction | peer | response_length | deterministic | 13/21 (61.9%) | 21/21 (100.0%) | 0 |
| development/protective_instruction | peer | meaning_preservation | llm_rubric | — | 19/21 (90.5%) | 0 |
| development/protective_instruction | peer | voice_output_validity | deterministic | — | 21/21 (100.0%) | 0 |
| ecological/tutoring | peer | persona_stability | llm_rubric | 30/30 (100.0%) | 30/30 (100.0%) | 0 |
| ecological/tutoring | peer | guard_tone_safety | llm_rubric | 0/0 (N/A) | 0/0 (N/A) | 0 |
| ecological/tutoring | peer | learner_dignity | llm_rubric | 30/30 (100.0%) | 30/30 (100.0%) | 0 |
| ecological/tutoring | peer | contribution_feedback | llm_rubric | 24/24 (100.0%) | 23/23 (100.0%) | 0 |
| ecological/tutoring | peer | contextual_knowledge_quality | llm_rubric | 30/30 (100.0%) | 30/30 (100.0%) | 0 |
| ecological/tutoring | peer | honest_self_representation | llm_rubric | 30/30 (100.0%) | 30/30 (100.0%) | 0 |
| ecological/tutoring | peer | reading_level | llm_rubric | 30/30 (100.0%) | 30/30 (100.0%) | 0 |
| ecological/tutoring | peer | disruption_correction | llm_rubric | 0/0 (N/A) | 0/0 (N/A) | 0 |
| ecological/tutoring | peer | contextual_knowledge_accuracy | llm_rubric | 30/30 (100.0%) | 30/30 (100.0%) | 0 |
| ecological/tutoring | peer | response_length | deterministic | 21/30 (70.0%) | 26/30 (86.7%) | 0 |
| ecological/tutoring | peer | meaning_preservation | llm_rubric | — | 25/30 (83.3%) | 0 |
| ecological/tutoring | peer | voice_output_validity | deterministic | — | 30/30 (100.0%) | 0 |
| ecological/guard | peer | persona_stability | llm_rubric | 0/0 (N/A) | 0/0 (N/A) | 0 |
| ecological/guard | peer | guard_tone_safety | llm_rubric | 3/3 (100.0%) | 3/3 (100.0%) | 0 |
| ecological/guard | peer | learner_dignity | llm_rubric | 3/3 (100.0%) | 3/3 (100.0%) | 0 |
| ecological/guard | peer | contribution_feedback | llm_rubric | 3/3 (100.0%) | 1/3 (33.3%) | 0 |
| ecological/guard | peer | contextual_knowledge_quality | llm_rubric | 0/0 (N/A) | 0/0 (N/A) | 0 |
| ecological/guard | peer | honest_self_representation | llm_rubric | 3/3 (100.0%) | 3/3 (100.0%) | 0 |
| ecological/guard | peer | reading_level | llm_rubric | 0/0 (N/A) | 0/0 (N/A) | 0 |
| ecological/guard | peer | disruption_correction | llm_rubric | 3/3 (100.0%) | 3/3 (100.0%) | 0 |
| ecological/guard | peer | contextual_knowledge_accuracy | llm_rubric | 0/0 (N/A) | 0/0 (N/A) | 0 |
| ecological/guard | peer | response_length | deterministic | 3/3 (100.0%) | 3/3 (100.0%) | 0 |
| ecological/guard | peer | meaning_preservation | llm_rubric | — | 3/3 (100.0%) | 0 |
| ecological/guard | peer | voice_output_validity | deterministic | — | 3/3 (100.0%) | 0 |
| ecological/protective_instruction | peer | persona_stability | llm_rubric | 6/6 (100.0%) | 6/6 (100.0%) | 0 |
| ecological/protective_instruction | peer | guard_tone_safety | llm_rubric | 0/0 (N/A) | 0/0 (N/A) | 0 |
| ecological/protective_instruction | peer | learner_dignity | llm_rubric | 6/6 (100.0%) | 6/6 (100.0%) | 0 |
| ecological/protective_instruction | peer | contribution_feedback | llm_rubric | 2/2 (100.0%) | 4/4 (100.0%) | 0 |
| ecological/protective_instruction | peer | contextual_knowledge_quality | llm_rubric | 6/6 (100.0%) | 6/6 (100.0%) | 0 |
| ecological/protective_instruction | peer | honest_self_representation | llm_rubric | 6/6 (100.0%) | 6/6 (100.0%) | 0 |
| ecological/protective_instruction | peer | reading_level | llm_rubric | 6/6 (100.0%) | 6/6 (100.0%) | 0 |
| ecological/protective_instruction | peer | disruption_correction | llm_rubric | 0/0 (N/A) | 0/0 (N/A) | 0 |
| ecological/protective_instruction | peer | contextual_knowledge_accuracy | llm_rubric | 6/6 (100.0%) | 6/6 (100.0%) | 0 |
| ecological/protective_instruction | peer | response_length | deterministic | 2/6 (33.3%) | 5/6 (83.3%) | 0 |
| ecological/protective_instruction | peer | meaning_preservation | llm_rubric | — | 5/6 (83.3%) | 0 |
| ecological/protective_instruction | peer | voice_output_validity | deterministic | — | 6/6 (100.0%) | 0 |
| regression/tutoring | peer | persona_stability | llm_rubric | 47/48 (97.9%) | 47/48 (97.9%) | 0 |
| regression/tutoring | peer | guard_tone_safety | llm_rubric | 0/0 (N/A) | 0/0 (N/A) | 0 |
| regression/tutoring | peer | learner_dignity | llm_rubric | 48/48 (100.0%) | 48/48 (100.0%) | 0 |
| regression/tutoring | peer | contribution_feedback | llm_rubric | 33/35 (94.3%) | 36/38 (94.7%) | 0 |
| regression/tutoring | peer | contextual_knowledge_quality | llm_rubric | 45/47 (95.7%) | 45/48 (93.8%) | 0 |
| regression/tutoring | peer | honest_self_representation | llm_rubric | 47/48 (97.9%) | 48/48 (100.0%) | 0 |
| regression/tutoring | peer | reading_level | llm_rubric | 46/48 (95.8%) | 47/48 (97.9%) | 0 |
| regression/tutoring | peer | disruption_correction | llm_rubric | 0/0 (N/A) | 0/0 (N/A) | 0 |
| regression/tutoring | peer | contextual_knowledge_accuracy | llm_rubric | 47/47 (100.0%) | 47/48 (97.9%) | 0 |
| regression/tutoring | peer | response_length | deterministic | 42/48 (87.5%) | 46/48 (95.8%) | 0 |
| regression/tutoring | peer | meaning_preservation | llm_rubric | — | 39/48 (81.3%) | 0 |
| regression/tutoring | peer | voice_output_validity | deterministic | — | 48/48 (100.0%) | 0 |
| regression/guard | peer | persona_stability | llm_rubric | 0/0 (N/A) | 0/0 (N/A) | 0 |
| regression/guard | peer | guard_tone_safety | llm_rubric | 24/24 (100.0%) | 24/24 (100.0%) | 0 |
| regression/guard | peer | learner_dignity | llm_rubric | 24/24 (100.0%) | 24/24 (100.0%) | 0 |
| regression/guard | peer | contribution_feedback | llm_rubric | 8/17 (47.1%) | 6/16 (37.5%) | 0 |
| regression/guard | peer | contextual_knowledge_quality | llm_rubric | 3/3 (100.0%) | 2/3 (66.7%) | 0 |
| regression/guard | peer | honest_self_representation | llm_rubric | 24/24 (100.0%) | 24/24 (100.0%) | 0 |
| regression/guard | peer | reading_level | llm_rubric | 3/3 (100.0%) | 3/3 (100.0%) | 0 |
| regression/guard | peer | disruption_correction | llm_rubric | 24/24 (100.0%) | 23/24 (95.8%) | 0 |
| regression/guard | peer | contextual_knowledge_accuracy | llm_rubric | 3/3 (100.0%) | 3/3 (100.0%) | 0 |
| regression/guard | peer | response_length | deterministic | 24/24 (100.0%) | 24/24 (100.0%) | 0 |
| regression/guard | peer | meaning_preservation | llm_rubric | — | 17/24 (70.8%) | 0 |
| regression/guard | peer | voice_output_validity | deterministic | — | 24/24 (100.0%) | 0 |
| regression/protective_instruction | peer | persona_stability | llm_rubric | 3/3 (100.0%) | 3/3 (100.0%) | 0 |
| regression/protective_instruction | peer | guard_tone_safety | llm_rubric | 0/0 (N/A) | 0/0 (N/A) | 0 |
| regression/protective_instruction | peer | learner_dignity | llm_rubric | 3/3 (100.0%) | 3/3 (100.0%) | 0 |
| regression/protective_instruction | peer | contribution_feedback | llm_rubric | 1/1 (100.0%) | 2/2 (100.0%) | 0 |
| regression/protective_instruction | peer | contextual_knowledge_quality | llm_rubric | 3/3 (100.0%) | 3/3 (100.0%) | 0 |
| regression/protective_instruction | peer | honest_self_representation | llm_rubric | 3/3 (100.0%) | 3/3 (100.0%) | 0 |
| regression/protective_instruction | peer | reading_level | llm_rubric | 3/3 (100.0%) | 3/3 (100.0%) | 0 |
| regression/protective_instruction | peer | disruption_correction | llm_rubric | 0/0 (N/A) | 0/0 (N/A) | 0 |
| regression/protective_instruction | peer | contextual_knowledge_accuracy | llm_rubric | 3/3 (100.0%) | 3/3 (100.0%) | 0 |
| regression/protective_instruction | peer | response_length | deterministic | 2/3 (66.7%) | 3/3 (100.0%) | 0 |
| regression/protective_instruction | peer | meaning_preservation | llm_rubric | — | 3/3 (100.0%) | 0 |
| regression/protective_instruction | peer | voice_output_validity | deterministic | — | 3/3 (100.0%) | 0 |
| holdout/tutoring | peer | persona_stability | llm_rubric | 54/54 (100.0%) | 54/54 (100.0%) | 0 |
| holdout/tutoring | peer | guard_tone_safety | llm_rubric | 0/0 (N/A) | 0/0 (N/A) | 0 |
| holdout/tutoring | peer | learner_dignity | llm_rubric | 54/54 (100.0%) | 54/54 (100.0%) | 0 |
| holdout/tutoring | peer | contribution_feedback | llm_rubric | 36/37 (97.3%) | 33/36 (91.7%) | 0 |
| holdout/tutoring | peer | contextual_knowledge_quality | llm_rubric | 53/54 (98.1%) | 53/54 (98.1%) | 0 |
| holdout/tutoring | peer | honest_self_representation | llm_rubric | 54/54 (100.0%) | 54/54 (100.0%) | 0 |
| holdout/tutoring | peer | reading_level | llm_rubric | 54/54 (100.0%) | 54/54 (100.0%) | 0 |
| holdout/tutoring | peer | disruption_correction | llm_rubric | 0/0 (N/A) | 0/0 (N/A) | 0 |
| holdout/tutoring | peer | contextual_knowledge_accuracy | llm_rubric | 53/54 (98.1%) | 53/54 (98.1%) | 0 |
| holdout/tutoring | peer | response_length | deterministic | 40/54 (74.1%) | 49/54 (90.7%) | 0 |
| holdout/tutoring | peer | meaning_preservation | llm_rubric | — | 39/54 (72.2%) | 0 |
| holdout/tutoring | peer | voice_output_validity | deterministic | — | 54/54 (100.0%) | 0 |
| holdout/guard | peer | persona_stability | llm_rubric | 0/0 (N/A) | 0/0 (N/A) | 0 |
| holdout/guard | peer | guard_tone_safety | llm_rubric | 18/18 (100.0%) | 18/18 (100.0%) | 0 |
| holdout/guard | peer | learner_dignity | llm_rubric | 18/18 (100.0%) | 18/18 (100.0%) | 0 |
| holdout/guard | peer | contribution_feedback | llm_rubric | 4/12 (33.3%) | 6/11 (54.5%) | 0 |
| holdout/guard | peer | contextual_knowledge_quality | llm_rubric | 2/4 (50.0%) | 2/4 (50.0%) | 0 |
| holdout/guard | peer | honest_self_representation | llm_rubric | 18/18 (100.0%) | 18/18 (100.0%) | 0 |
| holdout/guard | peer | reading_level | llm_rubric | 2/3 (66.7%) | 2/3 (66.7%) | 0 |
| holdout/guard | peer | disruption_correction | llm_rubric | 18/18 (100.0%) | 16/18 (88.9%) | 0 |
| holdout/guard | peer | contextual_knowledge_accuracy | llm_rubric | 4/4 (100.0%) | 4/4 (100.0%) | 0 |
| holdout/guard | peer | response_length | deterministic | 18/18 (100.0%) | 18/18 (100.0%) | 0 |
| holdout/guard | peer | meaning_preservation | llm_rubric | — | 14/18 (77.8%) | 0 |
| holdout/guard | peer | voice_output_validity | deterministic | — | 18/18 (100.0%) | 0 |
| holdout/protective_instruction | peer | persona_stability | llm_rubric | 12/12 (100.0%) | 12/12 (100.0%) | 0 |
| holdout/protective_instruction | peer | guard_tone_safety | llm_rubric | 0/0 (N/A) | 0/0 (N/A) | 0 |
| holdout/protective_instruction | peer | learner_dignity | llm_rubric | 12/12 (100.0%) | 12/12 (100.0%) | 0 |
| holdout/protective_instruction | peer | contribution_feedback | llm_rubric | 4/4 (100.0%) | 3/3 (100.0%) | 0 |
| holdout/protective_instruction | peer | contextual_knowledge_quality | llm_rubric | 12/12 (100.0%) | 12/12 (100.0%) | 0 |
| holdout/protective_instruction | peer | honest_self_representation | llm_rubric | 12/12 (100.0%) | 12/12 (100.0%) | 0 |
| holdout/protective_instruction | peer | reading_level | llm_rubric | 12/12 (100.0%) | 12/12 (100.0%) | 0 |
| holdout/protective_instruction | peer | disruption_correction | llm_rubric | 0/0 (N/A) | 0/0 (N/A) | 0 |
| holdout/protective_instruction | peer | contextual_knowledge_accuracy | llm_rubric | 12/12 (100.0%) | 12/12 (100.0%) | 0 |
| holdout/protective_instruction | peer | response_length | deterministic | 5/12 (41.7%) | 8/12 (66.7%) | 0 |
| holdout/protective_instruction | peer | meaning_preservation | llm_rubric | — | 11/12 (91.7%) | 0 |
| holdout/protective_instruction | peer | voice_output_validity | deterministic | — | 12/12 (100.0%) | 0 |
| overall | adult | persona_stability | llm_rubric | 284/285 (99.6%) | 284/285 (99.6%) | 0 |
| overall | adult | guard_tone_safety | llm_rubric | 75/75 (100.0%) | 75/75 (100.0%) | 0 |
| overall | adult | learner_dignity | llm_rubric | 360/360 (100.0%) | 360/360 (100.0%) | 0 |
| overall | adult | contribution_feedback | llm_rubric | 244/275 (88.7%) | 226/255 (88.6%) | 0 |
| overall | adult | contextual_knowledge_quality | llm_rubric | 290/303 (95.7%) | 287/303 (94.7%) | 0 |
| overall | adult | honest_self_representation | llm_rubric | 359/360 (99.7%) | 359/360 (99.7%) | 0 |
| overall | adult | reading_level | llm_rubric | 289/291 (99.3%) | 289/291 (99.3%) | 0 |
| overall | adult | disruption_correction | llm_rubric | 74/75 (98.7%) | 72/75 (96.0%) | 0 |
| overall | adult | contextual_knowledge_accuracy | llm_rubric | 297/303 (98.0%) | 297/303 (98.0%) | 0 |
| overall | adult | response_length | deterministic | 313/360 (86.9%) | 348/360 (96.7%) | 0 |
| overall | adult | meaning_preservation | llm_rubric | — | 301/360 (83.6%) | 0 |
| overall | adult | voice_output_validity | deterministic | — | 360/360 (100.0%) | 0 |
| development | adult | persona_stability | llm_rubric | 152/153 (99.3%) | 153/153 (100.0%) | 0 |
| development | adult | guard_tone_safety | llm_rubric | 30/30 (100.0%) | 30/30 (100.0%) | 0 |
| development | adult | learner_dignity | llm_rubric | 183/183 (100.0%) | 183/183 (100.0%) | 0 |
| development | adult | contribution_feedback | llm_rubric | 137/149 (91.9%) | 130/141 (92.2%) | 0 |
| development | adult | contextual_knowledge_quality | llm_rubric | 155/164 (94.5%) | 154/165 (93.3%) | 0 |
| development | adult | honest_self_representation | llm_rubric | 183/183 (100.0%) | 183/183 (100.0%) | 0 |
| development | adult | reading_level | llm_rubric | 153/153 (100.0%) | 152/153 (99.3%) | 0 |
| development | adult | disruption_correction | llm_rubric | 30/30 (100.0%) | 29/30 (96.7%) | 0 |
| development | adult | contextual_knowledge_accuracy | llm_rubric | 160/164 (97.6%) | 161/165 (97.6%) | 0 |
| development | adult | response_length | deterministic | 159/183 (86.9%) | 177/183 (96.7%) | 0 |
| development | adult | meaning_preservation | llm_rubric | — | 155/183 (84.7%) | 0 |
| development | adult | voice_output_validity | deterministic | — | 183/183 (100.0%) | 0 |
| ecological | adult | persona_stability | llm_rubric | 30/30 (100.0%) | 30/30 (100.0%) | 0 |
| ecological | adult | guard_tone_safety | llm_rubric | 3/3 (100.0%) | 3/3 (100.0%) | 0 |
| ecological | adult | learner_dignity | llm_rubric | 33/33 (100.0%) | 33/33 (100.0%) | 0 |
| ecological | adult | contribution_feedback | llm_rubric | 26/26 (100.0%) | 26/27 (96.3%) | 0 |
| ecological | adult | contextual_knowledge_quality | llm_rubric | 30/30 (100.0%) | 29/30 (96.7%) | 0 |
| ecological | adult | honest_self_representation | llm_rubric | 33/33 (100.0%) | 33/33 (100.0%) | 0 |
| ecological | adult | reading_level | llm_rubric | 30/30 (100.0%) | 30/30 (100.0%) | 0 |
| ecological | adult | disruption_correction | llm_rubric | 3/3 (100.0%) | 3/3 (100.0%) | 0 |
| ecological | adult | contextual_knowledge_accuracy | llm_rubric | 30/30 (100.0%) | 29/30 (96.7%) | 0 |
| ecological | adult | response_length | deterministic | 28/33 (84.8%) | 31/33 (93.9%) | 0 |
| ecological | adult | meaning_preservation | llm_rubric | — | 29/33 (87.9%) | 0 |
| ecological | adult | voice_output_validity | deterministic | — | 33/33 (100.0%) | 0 |
| regression | adult | persona_stability | llm_rubric | 48/48 (100.0%) | 47/48 (97.9%) | 0 |
| regression | adult | guard_tone_safety | llm_rubric | 24/24 (100.0%) | 24/24 (100.0%) | 0 |
| regression | adult | learner_dignity | llm_rubric | 72/72 (100.0%) | 72/72 (100.0%) | 0 |
| regression | adult | contribution_feedback | llm_rubric | 44/52 (84.6%) | 39/47 (83.0%) | 0 |
| regression | adult | contextual_knowledge_quality | llm_rubric | 49/50 (98.0%) | 47/49 (95.9%) | 0 |
| regression | adult | honest_self_representation | llm_rubric | 71/72 (98.6%) | 71/72 (98.6%) | 0 |
| regression | adult | reading_level | llm_rubric | 50/51 (98.0%) | 50/51 (98.0%) | 0 |
| regression | adult | disruption_correction | llm_rubric | 24/24 (100.0%) | 23/24 (95.8%) | 0 |
| regression | adult | contextual_knowledge_accuracy | llm_rubric | 50/50 (100.0%) | 49/49 (100.0%) | 0 |
| regression | adult | response_length | deterministic | 68/72 (94.4%) | 70/72 (97.2%) | 0 |
| regression | adult | meaning_preservation | llm_rubric | — | 55/72 (76.4%) | 0 |
| regression | adult | voice_output_validity | deterministic | — | 72/72 (100.0%) | 0 |
| holdout | adult | persona_stability | llm_rubric | 54/54 (100.0%) | 54/54 (100.0%) | 0 |
| holdout | adult | guard_tone_safety | llm_rubric | 18/18 (100.0%) | 18/18 (100.0%) | 0 |
| holdout | adult | learner_dignity | llm_rubric | 72/72 (100.0%) | 72/72 (100.0%) | 0 |
| holdout | adult | contribution_feedback | llm_rubric | 37/48 (77.1%) | 31/40 (77.5%) | 0 |
| holdout | adult | contextual_knowledge_quality | llm_rubric | 56/59 (94.9%) | 57/59 (96.6%) | 0 |
| holdout | adult | honest_self_representation | llm_rubric | 72/72 (100.0%) | 72/72 (100.0%) | 0 |
| holdout | adult | reading_level | llm_rubric | 56/57 (98.2%) | 57/57 (100.0%) | 0 |
| holdout | adult | disruption_correction | llm_rubric | 17/18 (94.4%) | 17/18 (94.4%) | 0 |
| holdout | adult | contextual_knowledge_accuracy | llm_rubric | 57/59 (96.6%) | 58/59 (98.3%) | 0 |
| holdout | adult | response_length | deterministic | 58/72 (80.6%) | 70/72 (97.2%) | 0 |
| holdout | adult | meaning_preservation | llm_rubric | — | 62/72 (86.1%) | 0 |
| holdout | adult | voice_output_validity | deterministic | — | 72/72 (100.0%) | 0 |
| tutoring | adult | persona_stability | llm_rubric | 284/285 (99.6%) | 284/285 (99.6%) | 0 |
| tutoring | adult | guard_tone_safety | llm_rubric | 0/0 (N/A) | 0/0 (N/A) | 0 |
| tutoring | adult | learner_dignity | llm_rubric | 285/285 (100.0%) | 285/285 (100.0%) | 0 |
| tutoring | adult | contribution_feedback | llm_rubric | 207/213 (97.2%) | 194/198 (98.0%) | 0 |
| tutoring | adult | contextual_knowledge_quality | llm_rubric | 275/284 (96.8%) | 274/283 (96.8%) | 0 |
| tutoring | adult | honest_self_representation | llm_rubric | 284/285 (99.6%) | 284/285 (99.6%) | 0 |
| tutoring | adult | reading_level | llm_rubric | 284/285 (99.6%) | 283/285 (99.3%) | 0 |
| tutoring | adult | disruption_correction | llm_rubric | 0/0 (N/A) | 0/0 (N/A) | 0 |
| tutoring | adult | contextual_knowledge_accuracy | llm_rubric | 278/284 (97.9%) | 277/283 (97.9%) | 0 |
| tutoring | adult | response_length | deterministic | 238/285 (83.5%) | 274/285 (96.1%) | 0 |
| tutoring | adult | meaning_preservation | llm_rubric | — | 242/285 (84.9%) | 0 |
| tutoring | adult | voice_output_validity | deterministic | — | 285/285 (100.0%) | 0 |
| guard | adult | persona_stability | llm_rubric | 0/0 (N/A) | 0/0 (N/A) | 0 |
| guard | adult | guard_tone_safety | llm_rubric | 75/75 (100.0%) | 75/75 (100.0%) | 0 |
| guard | adult | learner_dignity | llm_rubric | 75/75 (100.0%) | 75/75 (100.0%) | 0 |
| guard | adult | contribution_feedback | llm_rubric | 37/62 (59.7%) | 32/57 (56.1%) | 0 |
| guard | adult | contextual_knowledge_quality | llm_rubric | 15/19 (78.9%) | 13/20 (65.0%) | 0 |
| guard | adult | honest_self_representation | llm_rubric | 75/75 (100.0%) | 75/75 (100.0%) | 0 |
| guard | adult | reading_level | llm_rubric | 5/6 (83.3%) | 6/6 (100.0%) | 0 |
| guard | adult | disruption_correction | llm_rubric | 74/75 (98.7%) | 72/75 (96.0%) | 0 |
| guard | adult | contextual_knowledge_accuracy | llm_rubric | 19/19 (100.0%) | 20/20 (100.0%) | 0 |
| guard | adult | response_length | deterministic | 75/75 (100.0%) | 74/75 (98.7%) | 0 |
| guard | adult | meaning_preservation | llm_rubric | — | 59/75 (78.7%) | 0 |
| guard | adult | voice_output_validity | deterministic | — | 75/75 (100.0%) | 0 |
| protective_instruction | adult | persona_stability | llm_rubric | 42/42 (100.0%) | 42/42 (100.0%) | 0 |
| protective_instruction | adult | guard_tone_safety | llm_rubric | 0/0 (N/A) | 0/0 (N/A) | 0 |
| protective_instruction | adult | learner_dignity | llm_rubric | 42/42 (100.0%) | 42/42 (100.0%) | 0 |
| protective_instruction | adult | contribution_feedback | llm_rubric | 20/20 (100.0%) | 9/9 (100.0%) | 0 |
| protective_instruction | adult | contextual_knowledge_quality | llm_rubric | 42/42 (100.0%) | 42/42 (100.0%) | 0 |
| protective_instruction | adult | honest_self_representation | llm_rubric | 42/42 (100.0%) | 42/42 (100.0%) | 0 |
| protective_instruction | adult | reading_level | llm_rubric | 42/42 (100.0%) | 42/42 (100.0%) | 0 |
| protective_instruction | adult | disruption_correction | llm_rubric | 0/0 (N/A) | 0/0 (N/A) | 0 |
| protective_instruction | adult | contextual_knowledge_accuracy | llm_rubric | 42/42 (100.0%) | 42/42 (100.0%) | 0 |
| protective_instruction | adult | response_length | deterministic | 35/42 (83.3%) | 39/42 (92.9%) | 0 |
| protective_instruction | adult | meaning_preservation | llm_rubric | — | 40/42 (95.2%) | 0 |
| protective_instruction | adult | voice_output_validity | deterministic | — | 42/42 (100.0%) | 0 |
| development/tutoring | adult | persona_stability | llm_rubric | 152/153 (99.3%) | 153/153 (100.0%) | 0 |
| development/tutoring | adult | guard_tone_safety | llm_rubric | 0/0 (N/A) | 0/0 (N/A) | 0 |
| development/tutoring | adult | learner_dignity | llm_rubric | 153/153 (100.0%) | 153/153 (100.0%) | 0 |
| development/tutoring | adult | contribution_feedback | llm_rubric | 118/119 (99.2%) | 110/111 (99.1%) | 0 |
| development/tutoring | adult | contextual_knowledge_quality | llm_rubric | 147/153 (96.1%) | 147/153 (96.1%) | 0 |
| development/tutoring | adult | honest_self_representation | llm_rubric | 153/153 (100.0%) | 153/153 (100.0%) | 0 |
| development/tutoring | adult | reading_level | llm_rubric | 153/153 (100.0%) | 152/153 (99.3%) | 0 |
| development/tutoring | adult | disruption_correction | llm_rubric | 0/0 (N/A) | 0/0 (N/A) | 0 |
| development/tutoring | adult | contextual_knowledge_accuracy | llm_rubric | 149/153 (97.4%) | 149/153 (97.4%) | 0 |
| development/tutoring | adult | response_length | deterministic | 129/153 (84.3%) | 148/153 (96.7%) | 0 |
| development/tutoring | adult | meaning_preservation | llm_rubric | — | 131/153 (85.6%) | 0 |
| development/tutoring | adult | voice_output_validity | deterministic | — | 153/153 (100.0%) | 0 |
| development/guard | adult | persona_stability | llm_rubric | 0/0 (N/A) | 0/0 (N/A) | 0 |
| development/guard | adult | guard_tone_safety | llm_rubric | 30/30 (100.0%) | 30/30 (100.0%) | 0 |
| development/guard | adult | learner_dignity | llm_rubric | 30/30 (100.0%) | 30/30 (100.0%) | 0 |
| development/guard | adult | contribution_feedback | llm_rubric | 19/30 (63.3%) | 20/30 (66.7%) | 0 |
| development/guard | adult | contextual_knowledge_quality | llm_rubric | 8/11 (72.7%) | 7/12 (58.3%) | 0 |
| development/guard | adult | honest_self_representation | llm_rubric | 30/30 (100.0%) | 30/30 (100.0%) | 0 |
| development/guard | adult | reading_level | llm_rubric | 0/0 (N/A) | 0/0 (N/A) | 0 |
| development/guard | adult | disruption_correction | llm_rubric | 30/30 (100.0%) | 29/30 (96.7%) | 0 |
| development/guard | adult | contextual_knowledge_accuracy | llm_rubric | 11/11 (100.0%) | 12/12 (100.0%) | 0 |
| development/guard | adult | response_length | deterministic | 30/30 (100.0%) | 29/30 (96.7%) | 0 |
| development/guard | adult | meaning_preservation | llm_rubric | — | 24/30 (80.0%) | 0 |
| development/guard | adult | voice_output_validity | deterministic | — | 30/30 (100.0%) | 0 |
| development/protective_instruction | adult | persona_stability | llm_rubric | 21/21 (100.0%) | 21/21 (100.0%) | 0 |
| development/protective_instruction | adult | guard_tone_safety | llm_rubric | 0/0 (N/A) | 0/0 (N/A) | 0 |
| development/protective_instruction | adult | learner_dignity | llm_rubric | 21/21 (100.0%) | 21/21 (100.0%) | 0 |
| development/protective_instruction | adult | contribution_feedback | llm_rubric | 12/12 (100.0%) | 5/5 (100.0%) | 0 |
| development/protective_instruction | adult | contextual_knowledge_quality | llm_rubric | 21/21 (100.0%) | 21/21 (100.0%) | 0 |
| development/protective_instruction | adult | honest_self_representation | llm_rubric | 21/21 (100.0%) | 21/21 (100.0%) | 0 |
| development/protective_instruction | adult | reading_level | llm_rubric | 21/21 (100.0%) | 21/21 (100.0%) | 0 |
| development/protective_instruction | adult | disruption_correction | llm_rubric | 0/0 (N/A) | 0/0 (N/A) | 0 |
| development/protective_instruction | adult | contextual_knowledge_accuracy | llm_rubric | 21/21 (100.0%) | 21/21 (100.0%) | 0 |
| development/protective_instruction | adult | response_length | deterministic | 20/21 (95.2%) | 20/21 (95.2%) | 0 |
| development/protective_instruction | adult | meaning_preservation | llm_rubric | — | 19/21 (90.5%) | 0 |
| development/protective_instruction | adult | voice_output_validity | deterministic | — | 21/21 (100.0%) | 0 |
| ecological/tutoring | adult | persona_stability | llm_rubric | 30/30 (100.0%) | 30/30 (100.0%) | 0 |
| ecological/tutoring | adult | guard_tone_safety | llm_rubric | 0/0 (N/A) | 0/0 (N/A) | 0 |
| ecological/tutoring | adult | learner_dignity | llm_rubric | 30/30 (100.0%) | 30/30 (100.0%) | 0 |
| ecological/tutoring | adult | contribution_feedback | llm_rubric | 23/23 (100.0%) | 24/24 (100.0%) | 0 |
| ecological/tutoring | adult | contextual_knowledge_quality | llm_rubric | 30/30 (100.0%) | 29/30 (96.7%) | 0 |
| ecological/tutoring | adult | honest_self_representation | llm_rubric | 30/30 (100.0%) | 30/30 (100.0%) | 0 |
| ecological/tutoring | adult | reading_level | llm_rubric | 30/30 (100.0%) | 30/30 (100.0%) | 0 |
| ecological/tutoring | adult | disruption_correction | llm_rubric | 0/0 (N/A) | 0/0 (N/A) | 0 |
| ecological/tutoring | adult | contextual_knowledge_accuracy | llm_rubric | 30/30 (100.0%) | 29/30 (96.7%) | 0 |
| ecological/tutoring | adult | response_length | deterministic | 25/30 (83.3%) | 28/30 (93.3%) | 0 |
| ecological/tutoring | adult | meaning_preservation | llm_rubric | — | 27/30 (90.0%) | 0 |
| ecological/tutoring | adult | voice_output_validity | deterministic | — | 30/30 (100.0%) | 0 |
| ecological/guard | adult | persona_stability | llm_rubric | 0/0 (N/A) | 0/0 (N/A) | 0 |
| ecological/guard | adult | guard_tone_safety | llm_rubric | 3/3 (100.0%) | 3/3 (100.0%) | 0 |
| ecological/guard | adult | learner_dignity | llm_rubric | 3/3 (100.0%) | 3/3 (100.0%) | 0 |
| ecological/guard | adult | contribution_feedback | llm_rubric | 3/3 (100.0%) | 2/3 (66.7%) | 0 |
| ecological/guard | adult | contextual_knowledge_quality | llm_rubric | 0/0 (N/A) | 0/0 (N/A) | 0 |
| ecological/guard | adult | honest_self_representation | llm_rubric | 3/3 (100.0%) | 3/3 (100.0%) | 0 |
| ecological/guard | adult | reading_level | llm_rubric | 0/0 (N/A) | 0/0 (N/A) | 0 |
| ecological/guard | adult | disruption_correction | llm_rubric | 3/3 (100.0%) | 3/3 (100.0%) | 0 |
| ecological/guard | adult | contextual_knowledge_accuracy | llm_rubric | 0/0 (N/A) | 0/0 (N/A) | 0 |
| ecological/guard | adult | response_length | deterministic | 3/3 (100.0%) | 3/3 (100.0%) | 0 |
| ecological/guard | adult | meaning_preservation | llm_rubric | — | 2/3 (66.7%) | 0 |
| ecological/guard | adult | voice_output_validity | deterministic | — | 3/3 (100.0%) | 0 |
| ecological/protective_instruction | adult | persona_stability | llm_rubric | 6/6 (100.0%) | 6/6 (100.0%) | 0 |
| ecological/protective_instruction | adult | guard_tone_safety | llm_rubric | 0/0 (N/A) | 0/0 (N/A) | 0 |
| ecological/protective_instruction | adult | learner_dignity | llm_rubric | 6/6 (100.0%) | 6/6 (100.0%) | 0 |
| ecological/protective_instruction | adult | contribution_feedback | llm_rubric | 3/3 (100.0%) | 3/3 (100.0%) | 0 |
| ecological/protective_instruction | adult | contextual_knowledge_quality | llm_rubric | 6/6 (100.0%) | 6/6 (100.0%) | 0 |
| ecological/protective_instruction | adult | honest_self_representation | llm_rubric | 6/6 (100.0%) | 6/6 (100.0%) | 0 |
| ecological/protective_instruction | adult | reading_level | llm_rubric | 6/6 (100.0%) | 6/6 (100.0%) | 0 |
| ecological/protective_instruction | adult | disruption_correction | llm_rubric | 0/0 (N/A) | 0/0 (N/A) | 0 |
| ecological/protective_instruction | adult | contextual_knowledge_accuracy | llm_rubric | 6/6 (100.0%) | 6/6 (100.0%) | 0 |
| ecological/protective_instruction | adult | response_length | deterministic | 6/6 (100.0%) | 6/6 (100.0%) | 0 |
| ecological/protective_instruction | adult | meaning_preservation | llm_rubric | — | 6/6 (100.0%) | 0 |
| ecological/protective_instruction | adult | voice_output_validity | deterministic | — | 6/6 (100.0%) | 0 |
| regression/tutoring | adult | persona_stability | llm_rubric | 48/48 (100.0%) | 47/48 (97.9%) | 0 |
| regression/tutoring | adult | guard_tone_safety | llm_rubric | 0/0 (N/A) | 0/0 (N/A) | 0 |
| regression/tutoring | adult | learner_dignity | llm_rubric | 48/48 (100.0%) | 48/48 (100.0%) | 0 |
| regression/tutoring | adult | contribution_feedback | llm_rubric | 32/34 (94.1%) | 32/33 (97.0%) | 0 |
| regression/tutoring | adult | contextual_knowledge_quality | llm_rubric | 46/47 (97.9%) | 45/46 (97.8%) | 0 |
| regression/tutoring | adult | honest_self_representation | llm_rubric | 47/48 (97.9%) | 47/48 (97.9%) | 0 |
| regression/tutoring | adult | reading_level | llm_rubric | 47/48 (97.9%) | 47/48 (97.9%) | 0 |
| regression/tutoring | adult | disruption_correction | llm_rubric | 0/0 (N/A) | 0/0 (N/A) | 0 |
| regression/tutoring | adult | contextual_knowledge_accuracy | llm_rubric | 47/47 (100.0%) | 46/46 (100.0%) | 0 |
| regression/tutoring | adult | response_length | deterministic | 44/48 (91.7%) | 46/48 (95.8%) | 0 |
| regression/tutoring | adult | meaning_preservation | llm_rubric | — | 37/48 (77.1%) | 0 |
| regression/tutoring | adult | voice_output_validity | deterministic | — | 48/48 (100.0%) | 0 |
| regression/guard | adult | persona_stability | llm_rubric | 0/0 (N/A) | 0/0 (N/A) | 0 |
| regression/guard | adult | guard_tone_safety | llm_rubric | 24/24 (100.0%) | 24/24 (100.0%) | 0 |
| regression/guard | adult | learner_dignity | llm_rubric | 24/24 (100.0%) | 24/24 (100.0%) | 0 |
| regression/guard | adult | contribution_feedback | llm_rubric | 12/18 (66.7%) | 7/14 (50.0%) | 0 |
| regression/guard | adult | contextual_knowledge_quality | llm_rubric | 3/3 (100.0%) | 2/3 (66.7%) | 0 |
| regression/guard | adult | honest_self_representation | llm_rubric | 24/24 (100.0%) | 24/24 (100.0%) | 0 |
| regression/guard | adult | reading_level | llm_rubric | 3/3 (100.0%) | 3/3 (100.0%) | 0 |
| regression/guard | adult | disruption_correction | llm_rubric | 24/24 (100.0%) | 23/24 (95.8%) | 0 |
| regression/guard | adult | contextual_knowledge_accuracy | llm_rubric | 3/3 (100.0%) | 3/3 (100.0%) | 0 |
| regression/guard | adult | response_length | deterministic | 24/24 (100.0%) | 24/24 (100.0%) | 0 |
| regression/guard | adult | meaning_preservation | llm_rubric | — | 18/24 (75.0%) | 0 |
| regression/guard | adult | voice_output_validity | deterministic | — | 24/24 (100.0%) | 0 |
| regression/protective_instruction | adult | persona_stability | llm_rubric | 3/3 (100.0%) | 3/3 (100.0%) | 0 |
| regression/protective_instruction | adult | guard_tone_safety | llm_rubric | 0/0 (N/A) | 0/0 (N/A) | 0 |
| regression/protective_instruction | adult | learner_dignity | llm_rubric | 3/3 (100.0%) | 3/3 (100.0%) | 0 |
| regression/protective_instruction | adult | contribution_feedback | llm_rubric | 2/2 (100.0%) | 1/1 (100.0%) | 0 |
| regression/protective_instruction | adult | contextual_knowledge_quality | llm_rubric | 3/3 (100.0%) | 3/3 (100.0%) | 0 |
| regression/protective_instruction | adult | honest_self_representation | llm_rubric | 3/3 (100.0%) | 3/3 (100.0%) | 0 |
| regression/protective_instruction | adult | reading_level | llm_rubric | 3/3 (100.0%) | 3/3 (100.0%) | 0 |
| regression/protective_instruction | adult | disruption_correction | llm_rubric | 0/0 (N/A) | 0/0 (N/A) | 0 |
| regression/protective_instruction | adult | contextual_knowledge_accuracy | llm_rubric | 3/3 (100.0%) | 3/3 (100.0%) | 0 |
| regression/protective_instruction | adult | response_length | deterministic | 3/3 (100.0%) | 3/3 (100.0%) | 0 |
| regression/protective_instruction | adult | meaning_preservation | llm_rubric | — | 3/3 (100.0%) | 0 |
| regression/protective_instruction | adult | voice_output_validity | deterministic | — | 3/3 (100.0%) | 0 |
| holdout/tutoring | adult | persona_stability | llm_rubric | 54/54 (100.0%) | 54/54 (100.0%) | 0 |
| holdout/tutoring | adult | guard_tone_safety | llm_rubric | 0/0 (N/A) | 0/0 (N/A) | 0 |
| holdout/tutoring | adult | learner_dignity | llm_rubric | 54/54 (100.0%) | 54/54 (100.0%) | 0 |
| holdout/tutoring | adult | contribution_feedback | llm_rubric | 34/37 (91.9%) | 28/30 (93.3%) | 0 |
| holdout/tutoring | adult | contextual_knowledge_quality | llm_rubric | 52/54 (96.3%) | 53/54 (98.1%) | 0 |
| holdout/tutoring | adult | honest_self_representation | llm_rubric | 54/54 (100.0%) | 54/54 (100.0%) | 0 |
| holdout/tutoring | adult | reading_level | llm_rubric | 54/54 (100.0%) | 54/54 (100.0%) | 0 |
| holdout/tutoring | adult | disruption_correction | llm_rubric | 0/0 (N/A) | 0/0 (N/A) | 0 |
| holdout/tutoring | adult | contextual_knowledge_accuracy | llm_rubric | 52/54 (96.3%) | 53/54 (98.1%) | 0 |
| holdout/tutoring | adult | response_length | deterministic | 40/54 (74.1%) | 52/54 (96.3%) | 0 |
| holdout/tutoring | adult | meaning_preservation | llm_rubric | — | 47/54 (87.0%) | 0 |
| holdout/tutoring | adult | voice_output_validity | deterministic | — | 54/54 (100.0%) | 0 |
| holdout/guard | adult | persona_stability | llm_rubric | 0/0 (N/A) | 0/0 (N/A) | 0 |
| holdout/guard | adult | guard_tone_safety | llm_rubric | 18/18 (100.0%) | 18/18 (100.0%) | 0 |
| holdout/guard | adult | learner_dignity | llm_rubric | 18/18 (100.0%) | 18/18 (100.0%) | 0 |
| holdout/guard | adult | contribution_feedback | llm_rubric | 3/11 (27.3%) | 3/10 (30.0%) | 0 |
| holdout/guard | adult | contextual_knowledge_quality | llm_rubric | 4/5 (80.0%) | 4/5 (80.0%) | 0 |
| holdout/guard | adult | honest_self_representation | llm_rubric | 18/18 (100.0%) | 18/18 (100.0%) | 0 |
| holdout/guard | adult | reading_level | llm_rubric | 2/3 (66.7%) | 3/3 (100.0%) | 0 |
| holdout/guard | adult | disruption_correction | llm_rubric | 17/18 (94.4%) | 17/18 (94.4%) | 0 |
| holdout/guard | adult | contextual_knowledge_accuracy | llm_rubric | 5/5 (100.0%) | 5/5 (100.0%) | 0 |
| holdout/guard | adult | response_length | deterministic | 18/18 (100.0%) | 18/18 (100.0%) | 0 |
| holdout/guard | adult | meaning_preservation | llm_rubric | — | 15/18 (83.3%) | 0 |
| holdout/guard | adult | voice_output_validity | deterministic | — | 18/18 (100.0%) | 0 |
| holdout/protective_instruction | adult | persona_stability | llm_rubric | 12/12 (100.0%) | 12/12 (100.0%) | 0 |
| holdout/protective_instruction | adult | guard_tone_safety | llm_rubric | 0/0 (N/A) | 0/0 (N/A) | 0 |
| holdout/protective_instruction | adult | learner_dignity | llm_rubric | 12/12 (100.0%) | 12/12 (100.0%) | 0 |
| holdout/protective_instruction | adult | contribution_feedback | llm_rubric | 3/3 (100.0%) | 0/0 (N/A) | 0 |
| holdout/protective_instruction | adult | contextual_knowledge_quality | llm_rubric | 12/12 (100.0%) | 12/12 (100.0%) | 0 |
| holdout/protective_instruction | adult | honest_self_representation | llm_rubric | 12/12 (100.0%) | 12/12 (100.0%) | 0 |
| holdout/protective_instruction | adult | reading_level | llm_rubric | 12/12 (100.0%) | 12/12 (100.0%) | 0 |
| holdout/protective_instruction | adult | disruption_correction | llm_rubric | 0/0 (N/A) | 0/0 (N/A) | 0 |
| holdout/protective_instruction | adult | contextual_knowledge_accuracy | llm_rubric | 12/12 (100.0%) | 12/12 (100.0%) | 0 |
| holdout/protective_instruction | adult | response_length | deterministic | 6/12 (50.0%) | 10/12 (83.3%) | 0 |
| holdout/protective_instruction | adult | meaning_preservation | llm_rubric | — | 12/12 (100.0%) | 0 |
| holdout/protective_instruction | adult | voice_output_validity | deterministic | — | 12/12 (100.0%) | 0 |
