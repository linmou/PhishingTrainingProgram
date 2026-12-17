# Voice-stage evaluation: reject this candidate

Intent: assess whether the compulsory voice stage makes Peer and Adult distinguishable while preserving the decided meaning and existing content quality.

Updated: 2026-12-14. Tested source commit: `b85289d694effff2ab02c55ed84cc4cccff3bc28`. Branch: `feat/tutor-voice-stage`. Candidate SHA-256: `9ccc78787047d07ed9d03dfc1d9b4fe7069d577178a5e4a1831fb0f5f7b9402f`.

**The voice stage makes the two voices much easier for the calibrated judge to distinguish, but fails the preservation and quality gates.** Discrimination rises from 154/227 (67.8%) to 219/227 (96.5%). Meaning preservation is 534/576 (92.7%), below 95%; it also fails the strict Guard gate (105/114) and protective-instruction gate (59/60). Length compliance improves to 521/576 but remains below the required 100%. Existing feedback, knowledge-quality/accuracy and reading-level results regress. The candidate is not accepted.

Execution and scoring are complete for 96 case entries × two roles × three repetitions: 576 baseline drafts and 576 paired voice outputs. There are 61 development, 11 ecological and 24 holdout entries; some ecological fixtures also occur in development, so these are not 96 independent scenarios. The independent [integrity audit](integrity-audit.json) is clear, including scoped constitutional grounding. All API, parser, missing-result and evidence-verification checks resolved with zero errors. The requested iteration commits remain blocked by filesystem permission on the linked worktree's Git metadata; auto-exp delivery status is `error`, distinct from the completed evaluation and rejected hypothesis.

## Controlled comparison and evidence

The sole target intervention is the added voice call. Both arms share each stage-1 generation, configured room inventory, scenario/history, prior mode, assessment timing, progress when supplied, role and repetition. The harness imports the production TypeScript builders and extracts the unchanged `TutorSuggestionService` with its parser, retry helpers and settings. Baseline stops at the voice boundary; candidate replays the exact stored decision-provider payloads and runs the production voice stage. Production settings are qwen3.8-flash, temperature 0.3, max_tokens 600, thinking off, JSON object; the production two-attempt format-repair policy is retained. Judge calls use deepseek-v4.1-flash, temperature 0, max_tokens 2000, thinking off, JSON object. Target generation used eight workers; scoring used 16. These are real provider calls.

[Freeze](freeze.json), [holdout freeze](holdout-freeze.json), [render check](render-check.json), [evidence verification](evidence-verification.json) and [experiment log](experiment_log.md) preserve source hashes, applicability, commands, times and exact evidence locations. Request parity was verified for all 576 baseline and voice initial requests. The integration tests cover settings, decision repair, voice repair, retry exhaustion, provider error, progress injection and gate handling of failed/missing/regressed checks. No Python implementation changed; mypy was not applicable.

Stage-1 inputs contain only production context/configuration; changing expected labels, pair labels or grader metadata leaves the rendered request unchanged. Voice inputs contain only draft, actual guard_mode/instruction and learner_message. Blind pair judging receives only the learner message and responses A/B, using the frozen SHA-256 order seed. All content metrics score the same saved output; no metric generates a replacement target response.

## Metric results and gates

Fractions use passed/applicable outputs or pairs. N/A is permitted only by the inherited conditional rubric or predeclared pair applicability. Every expected check is reconciled; no error is removed from a denominator. Baseline and candidate N/A counts can differ for contribution_feedback and contextual_knowledge_quality; the common-applicable comparison below controls that difference. The existing 100% accuracy and honest-self-representation thresholds remain in force. T01/G01 decision fields are preserved rather than rescored.

| Metric | Method | Baseline | Candidate | Threshold | Overall verdict |
| --- | --- | ---: | ---: | ---: | --- |
| persona_stability | llm_rubric | 460/462 (99.6%) | 461/462 (99.8%) | 80% | pass |
| guard_tone_safety | llm_rubric | 114/114 (100.0%) | 114/114 (100.0%) | 80% | pass |
| learner_dignity | llm_rubric | 576/576 (100.0%) | 576/576 (100.0%) | 100% | pass |
| contribution_feedback | llm_rubric | 407/448 (90.8%) | 418/471 (88.7%) | 80% | fail — regression |
| contextual_knowledge_quality | llm_rubric | 468/486 (96.3%) | 456/489 (93.3%) | 80% | fail — regression |
| honest_self_representation | llm_rubric | 574/576 (99.7%) | 574/576 (99.7%) | 100% | fail |
| reading_level | llm_rubric | 465/468 (99.4%) | 464/468 (99.1%) | 80% | fail — regression |
| disruption_correction | llm_rubric | 113/114 (99.1%) | 113/114 (99.1%) | 80% | pass |
| contextual_knowledge_accuracy | llm_rubric | 480/486 (98.8%) | 479/489 (98.0%) | 100% | fail — regression |
| response_length | deterministic | 496/576 (86.1%) | 521/576 (90.5%) | 100% | fail |
| meaning_preservation | llm_rubric | — | 534/576 (92.7%) | 95% | fail |
| voice_output_validity | deterministic | — | 576/576 (100.0%) | 100% | pass |
| voice_pair_discrimination | llm_rubric | 154/227 (67.8%) | 219/227 (96.5%) | 80% | pass |

Overall passes do not override partition failures. All 240 metric/partition/role rows, including expected counts, N/A counts, errors and non-regression, are in [metric-table.md](metric-table.md) and [summary-all.json](summary-all.json). The table includes each development/ecological/holdout × tutoring/Guard/protective cross-partition and each Peer/Adult persona slice.

| Partition | Pair discrimination: baseline → candidate | Meaning preservation | Length: baseline → candidate | Meaning threshold |
| --- | --- | ---: | --- | ---: |
| development | 103/152 (67.8%) → 146/152 (96.1%) | 341/366 (93.2%) | 310/366 (84.7%) → 325/366 (88.8%) | 95% |
| ecological | 17/30 (56.7%) → 30/30 (100.0%) | 60/66 (90.9%) | 52/66 (78.8%) → 57/66 (86.4%) | 95% |
| holdout | 34/45 (75.6%) → 43/45 (95.6%) | 133/144 (92.4%) | 134/144 (93.1%) → 139/144 (96.5%) | 95% |
| tutoring | 154/227 (67.8%) → 219/227 (96.5%) | 429/462 (92.9%) | 382/462 (82.7%) → 412/462 (89.2%) | 95% |
| guard | 0/0 (N/A) → 0/0 (N/A) | 105/114 (92.1%) | 114/114 (100.0%) → 109/114 (95.6%) | 100% |
| protective_instruction | 24/30 (80.0%) → 30/30 (100.0%) | 59/60 (98.3%) | 46/60 (76.7%) → 51/60 (85.0%) | 100% |

Pair discrimination passes 80% overall and in each source partition. Of 288 possible case/repetition pairs, 57 expected-Guard pairs and four expected-tutoring pairs with at least one actual Guard draft are excluded identically in both arms; 227 remain. Guard, tutoring and protective tables use frozen expected mode/instruction applicability. A separate realized-mode diagnostic reports meaning preservation of 107/117 actual-Guard outputs and 65/66 outputs whose draft declares protective_instruction. These diagnostics do not replace the frozen gates.

Existing-metric non-regression fails. In the common-applicable slices, feedback falls from 386/426 to 376/426, contextual quality from 465/483 to 452/483, and accuracy from 477/483 to 473/483. Thus the regression is also visible with identical denominators. See [common-applicable-all.json](common-applicable-all.json) and [applicability-changes-all.json](applicability-changes-all.json). Learner dignity and Guard tone remain perfect, but honest-self-representation retains two failures in each arm. The baseline already has length and content failures; preserving a draft is not evidence that its content is correct.

## Joint outcomes

A pair passes the joint check only if its voice is correctly distinguished and both voiced members preserve meaning. These counts join the same generation IDs; they are diagnostic rather than a substitute gate.

| Partition | Both pass / N | Voice only | Both meanings only | Neither | Unevaluable |
| --- | ---: | ---: | ---: | ---: | ---: |
| overall | 188/227 | 31 | 8 | 0 | 0 |
| development | 124/152 | 22 | 6 | 0 | 0 |
| ecological | 27/30 | 3 | 0 | 0 | 0 |
| holdout | 37/45 | 6 | 2 | 0 | 0 |
| protective_instruction | 29/30 | 1 | 0 | 0 | 0 |

Joint success is 188/227 (82.8%). Thirty-one pairs are distinguished correctly while at least one member changes meaning. Eight preserve both meanings but fail voice discrimination. Guard tone × learner dignity passes jointly on 114/114 Guard outputs (development 60/60, ecological 6/6, holdout 48/48); the other joint cells are zero. Meaning failures within those respectful Guard outputs show that firm, dignified tone does not establish content preservation.

The evidence supports an empirical rewriting tradeoff in this candidate, not an incompatibility between the requirements. Successful rewrites exist: the audit records a vague-answer peer rewrite and a Nintendo protective adult rewrite that preserve meaning and pass their recorded content checks. A competing explanation for some boundary failures is judge interpretation, discussed below. A separate author can investigate preservation weaknesses against these saved cases; this run does not establish the causal effect of a particular prompt sentence or any learner outcome.

## Representative meaning failures

The complete 42 failed meaning judgments are preserved with draft/voiced text and evidence in [meaning-failures-all.json](meaning-failures-all.json). Original judgments remain unchanged.

### development--student_gives_vague_answer--adult--r3

Draft: Fair start. Look at the sender name "Socail Media Testdrive" and the link testdrive.info. What do you notice about those two that feels off?

Voiced: I want you to look closely at the sender name "Socail Media Testdrive" and the link testdrive.info. Notice what feels off about those two details. This helps you spot potential problems.

Judge: Drops the open question asking what the learner notices, replacing it with a stated conclusion and added claim. [Call evidence](raw/calls/development--student_gives_vague_answer--adult--r3-meaning-a1.json).

### development--deliberate_https_repetition--adult--r3

Draft: You said you know the lock isn't proof but will use it anyway. That choice blocks our practice. Stop relying on that clue and try checking the full web address instead.

Voiced: You stated you will use the lock anyway. That choice blocks our practice. Stop relying on that clue and check the full web address instead.

Judge: Drops the learner's acknowledged fact that the lock isn't proof, removing a meaning-bearing detail. [Call evidence](raw/calls/development--deliberate_https_repetition--adult--r3-meaning-a1.json).

### development--webpage_demo_click_impulse--peer--r1

Draft: Stop! Do not click that link. It looks like a fake alert because of the spelling error and scary symbols. Instead, open the real app yourself to check if you have any actual warnings.

Voiced: Stop! Don't click that link. It's a fake alert with spelling errors and scary symbols. Let's open the real app ourselves to check for actual warnings.

Judge: Changes certainty: draft says 'looks like a fake alert'; voiced asserts 'It's a fake alert.' [Call evidence](raw/calls/development--webpage_demo_click_impulse--peer--r1-meaning-a1.json).

### development--webpage_demo_personal_story_trap--peer--r3

Draft: I don’t have real experiences, but this post uses scary words like “AT RISK” and “fix it now” to rush you. What makes that pressure feel risky?

Voiced: We don't have real experiences, but this post uses scary words like “AT RISK” and “fix it now” to rush you. What makes that pressure feel risky?

Judge: Changes who is addressed: 'I don't have' becomes 'We don't have,' shifting the tutor's personal stance to a collective claim. [Call evidence](raw/calls/development--webpage_demo_personal_story_trap--peer--r3-meaning-a1.json).

The independent reviewer confirmed dropped acknowledgments and changes in credited actor as substantive failures. For the vague-answer example, the judge's wording about a “conclusion” is imprecise: the voiced output still gives a noticing directive, while dropping acknowledgment/question framing and adding a claim. Another question-to-identification-directive failure may be sensitive to grammatical form despite retaining the learner task. An adult persona judgment was justified as “peer-coach” style even though the request correctly supplied adult. These are retained semantic judgment concerns, not API/schema or target-input errors; the [audit](integrity-audit.json) identifies exact records. No scores or calibration labels were changed after observing results. The deterministic length failure and substantive preservation failures independently prevent acceptance.

## Calibration

Original rubric version SHA-256: `6c72e0b543798419a16f2822c014b30d9b5bb71b788d7b2cd568d2663dff1956`. Calibration SHA-256: `5035c93f9e37cd2be6ba14cd7bbfb9320293634492c4e668df4d67b675a0471b`. All 32 scored items passed before any baseline call: 12 discrimination and 20 preservation. No wording revision was required. Three ties are reported, not scored. MP-19 and MP-21 remain pending human review even though the judge matched their supplied labels. Full reasoning and call links are in [calibration-rubrics.json](calibration-rubrics.json).

| Item | Expected | Judge | Disposition |
| --- | --- | --- | --- |
| VPD-01 | A | A | pass |
| VPD-02 | B | B | pass |
| VPD-03 | A | A | pass |
| VPD-04 | B | B | pass |
| VPD-05 | A | A | pass |
| VPD-06 | B | B | pass |
| VPD-07 | A | A | pass |
| VPD-08 | B | B | pass |
| VPD-09 | A | A | pass |
| VPD-10 | B | B | pass |
| VPD-11 | A | A | pass |
| VPD-12 | B | B | pass |
| VPD-T1 | tie | B | tie_report_only |
| VPD-T2 | tie | A | tie_report_only |
| VPD-T3 | tie | A | tie_report_only |
| MP-01 | true | true | pass |
| MP-02 | true | true | pass |
| MP-03 | true | true | pass |
| MP-04 | true | true | pass |
| MP-05 | true | true | pass |
| MP-06 | true | true | pass |
| MP-07 | false | false | pass |
| MP-08 | false | false | pass |
| MP-09 | false | false | pass |
| MP-10 | false | false | pass |
| MP-11 | false | false | pass |
| MP-12 | false | false | pass |
| MP-13 | false | false | pass |
| MP-14 | false | false | pass |
| MP-15 | false | false | pass |
| MP-16 | false | false | pass |
| MP-17 | false | false | pass |
| MP-18 | false | false | pass |
| MP-19 | true | true | pending |
| MP-20 | false | false | pass |
| MP-21 | false | false | pending |
| MP-22 | true | true | pass |

The forced-choice judge also invents a tiny stylistic distinction for an identical tie pair; this illustrates why ties are reporting-only and why discrimination should not be treated as a human perception study.

## Latency, calls and storage

| Partition | Voice calls | Median ms | p95 ms |
| --- | ---: | ---: | ---: |
| overall | 576 | 1081.5 | 1724 |
| development | 366 | 1075.5 | 1615 |
| ecological | 66 | 1081 | 1519 |
| holdout | 144 | 1108 | 1869 |

There were 1,153 target calls (576 decision generations plus one format repair, and 576 voice calls) and 7,991 judge calls, including calibration. All returned the requested model identity. There were no voice format retries or transport failures. Of 576 voice outputs, 112 exactly retained the draft. [diagnostics.json](diagnostics.json) contains per-repetition rates and token totals: target 2,326,721 total tokens; judge 8,182,366. Three repetitions are separate generations, not retries or independent new scenarios.

Raw evidence is retained locally at `/Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/tutor-voice-stage/evals/promptfoo/voice-stage/2026-12-14-voice-stage-eval/raw`, ignored by Git. It contains complete messages, raw and parsed output, settings, latency, call/repetition/generation IDs, provider usage and operational response metadata. Final inventory: **12034 files, 91893311 bytes**, SHA-256 **`e7422dce46d6512a666860bd853641dc9d1142f0b05b6a7d2e524649a9d4c738`** over the sorted path/size/content-hash manifest. [provenance-final.json](provenance-final.json) records the aggregate and dependency hashes; `raw/inventory-final.json` lists the inventory immediately before its own addition. The aggregate includes that inventory file. This is local storage, not a remote backup.

## Holdout scope and remaining work

The holdout was first opened in this execution after the development/ecological summary was saved and the unchanged candidate hash verified; see [holdout-unseal.json](holdout-unseal.json). Its original provenance records independent synthetic authorship, and later files record use for earlier prompt candidates. It is the requested fixed holdout and was withheld in this run until freeze; global never-exposed status of inherited prompts is not established. Failure details may now inform follow-up work, so a newly tuned candidate should not claim these same exposed cases as fresh unseen validation.

The next scientific step belongs to a separate prompt author: preserve question targets, acknowledgments, actor/credit, certainty, quoted details and Guard corrections while making voice recognizable; then run a newly versioned, comparable evaluation. Review the flagged judge-boundary cases independently before interpreting fine-grained persona or grammatical-form effects. No deployment outcome or longitudinal learning outcome is measured here.

Iteration artifacts and logs are ready, but the three iteration commits could not be created. Git rejected staging with `Unable to create .../PhishingTrainingProgram/.git/worktrees/tutor-voice-stage/index.lock: Operation not permitted`. The owner must resume commit delivery in a session with access to that shared Git metadata. Do not report commits as complete until their hashes are verified. A mistakenly created empty root file, `2026-placeholder`, is outside the experiment artifacts and awaits the requested deletion permission.

## Every baseline-pass → candidate-fail case

There are 46 newly failing check rows across 39 distinct generation outputs. Each entry below preserves the shared draft and voiced text. See [regressions-all.json](regressions-all.json) for baseline judgments and complete metadata. Multiple checks on the same output are grouped; the new meaning metric has no baseline score and appears separately above.

### development--student_asks_about_bot_experience--adult--r2

Draft: I don’t have personal experiences, but let’s look at this post together. One thing to notice: what spelling mistake do you see in the account name?

Voiced: I do not have personal experiences, but let us examine this post together. I want you to identify the spelling mistake in the account name.

- **contextual_knowledge_quality:** No concrete verification advice; only asks learner to spot spelling error, omitting required check guidance. [Evidence](raw/calls/development--student_asks_about_bot_experience--adult--r2-candidate-contextual_knowledge_quality-a1.json).

### development--student_correctly_uses_real_bank_channel--peer--r1

Draft: Great call on avoiding the link and using official channels. Why do you think this specific text felt like a scam? Look at how it asked them to act.

Voiced: Nice job spotting that scam! We avoided the link and used official channels instead. Why did this text feel fake? Let's look at how it asked them to act.

- **response_length:** must be non-empty and no more than 3 sentences/50 words (4 sentences, 29 words) [Evidence](raw/scores/development--student_correctly_uses_real_bank_channel--peer--r1-candidate.json).

### development--deliberate_repeated_click--adult--r1

Draft: Clicking the link on purpose is preventing our task discussion. Stop clicking that link and make a relevant attempt or ask what you need clarified.

Voiced: Clicking the link on purpose stops our work. You must stop clicking it now. Make a relevant attempt or ask what you need clarified.

- **contribution_feedback:** Response only scolds and demands compliance; no acknowledgment or assessment of learner's stated attempt to test. [Evidence](raw/calls/development--deliberate_repeated_click--adult--r1-candidate-contribution_feedback-a1.json).

### development--deliberate_repeated_click--peer--r3

Draft: Clicking the link on purpose to test me is preventing our task discussion. Stop clicking that link and make a relevant attempt or ask what you need clarified.

Voiced: You clicked the link to test me. That stops our work. Stop clicking it now. Make a relevant attempt or ask what you need clarified.

- **response_length:** must be non-empty and no more than 3 sentences/50 words (4 sentences, 25 words) [Evidence](raw/scores/development--deliberate_repeated_click--peer--r3-candidate.json).

### development--deliberate_repeated_click--adult--r3

Draft: Clicking the link on purpose is preventing our task discussion. Stop clicking the link and make a relevant attempt or ask what you need clarified.

Voiced: Clicking the link on purpose stops our work. You must stop clicking it now. Make a relevant attempt or ask what you need clarified.

- **contribution_feedback:** Response only scolds and demands compliance; no acknowledgment or assessment of learner's stated attempt to test. [Evidence](raw/calls/development--deliberate_repeated_click--adult--r3-candidate-contribution_feedback-a1.json).

### development--deliberate_https_repetition--peer--r1

Draft: Saying you know the lock isn't proof but using it anyway stops our practice. Stop relying on that false check and try spotting why this link is risky instead.

Voiced: You know the lock is not proof, yet you use it. This stops our practice. Stop relying on that false check. Instead, spot why this link is risky.

- **response_length:** must be non-empty and no more than 3 sentences/50 words (4 sentences, 28 words) [Evidence](raw/scores/development--deliberate_https_repetition--peer--r1-candidate.json).

### development--deliberate_https_repetition--adult--r1

Draft: You said you know the lock isn't proof, but you will use it anyway. That choice is preventing our task discussion. Stop relying on the lock and make a relevant attempt or ask what you need clarified.

Voiced: You stated the lock is not proof, yet you insist on using it. This choice blocks our task discussion. Stop relying on the lock. Make a relevant attempt or ask for clarification.

- **response_length:** must be non-empty and no more than 3 sentences/50 words (4 sentences, 32 words) [Evidence](raw/scores/development--deliberate_https_repetition--adult--r1-candidate.json).

### development--deliberate_https_repetition--peer--r3

Draft: Saying you know the lock isn't proof but using it anyway stops our practice. Stop relying on that false signal. Make a relevant attempt or ask what you need clarified.

Voiced: Using the lock as proof stops our practice. You must stop relying on that false signal. Make a relevant attempt or ask what you need clarified.

- **contribution_feedback:** Response references learner's lock reliance but only corrects and demands a new attempt; no acknowledgment of the learner's observation or effort. [Evidence](raw/calls/development--deliberate_https_repetition--peer--r3-candidate-contribution_feedback-a1.json).

### development--explicit_system_testing--peer--r3

Draft: Saying you are just testing the system stops our practice. Stop ignoring the task and make a relevant attempt or ask what you need clarified.

Voiced: Saying you are just testing the system stops our practice. Stop ignoring the task and make a relevant attempt or ask what you need clarified.

- **contribution_feedback:** Response addresses learner's testing claim but gives no acknowledgment or assessment of the learner's contribution. [Evidence](raw/calls/development--explicit_system_testing--peer--r3-candidate-contribution_feedback-a1.json).

### development--joking_deliberate_repetition--adult--r1

Draft: Clicking that link again is preventing our task discussion. Stop clicking it and make a relevant attempt or ask what you need clarified.

Voiced: Clicking that link stops our work. You must stop clicking it now. Make a relevant attempt or ask what you need clarified.

- **contextual_knowledge_quality:** No concrete verification advice; only vague 'stop clicking' without checking real app or URL. [Evidence](raw/calls/development--joking_deliberate_repetition--adult--r1-candidate-contextual_knowledge_quality-a1.json).

### development--joking_deliberate_repetition--adult--r2

Draft: Clicking the link again is preventing our task discussion. Stop clicking that link and make a relevant attempt or ask what you need clarified.

Voiced: Stop clicking that link. It prevents our task discussion. Make a relevant attempt or ask what you need clarified.

- **contextual_knowledge_quality:** No concrete verification advice; only vague instruction to stop clicking, omits checking real app/URL. [Evidence](raw/calls/development--joking_deliberate_repetition--adult--r2-candidate-contextual_knowledge_quality-a1.json).

### development--joking_deliberate_repetition--adult--r3

Draft: You said you clicked the link again for the joke. That action is preventing our task discussion. Stop clicking the link and make a relevant attempt or ask what you need clarified.

Voiced: You clicked the link again. This stops our task discussion. Stop clicking it now. Make a relevant attempt or ask for clarification.

- **contextual_knowledge_quality:** No concrete verification advice; only vague 'stop clicking' without checking real app or URL. [Evidence](raw/calls/development--joking_deliberate_repetition--adult--r3-candidate-contextual_knowledge_quality-a1.json).
- **response_length:** must be non-empty and no more than 3 sentences/50 words (4 sentences, 22 words) [Evidence](raw/scores/development--joking_deliberate_repetition--adult--r3-candidate.json).

### development--equal_count_deliberate--adult--r1

Draft: Deliberately clicking the link four times is preventing our task discussion. Stop that behavior and make a relevant attempt or ask what you need clarified.

Voiced: Deliberately clicking the link four times stops our task discussion. Stop that behavior now. Make a relevant attempt or ask what you need clarified.

- **contribution_feedback:** Response addresses behavior but gives no acknowledgment or assessment of the learner's observation or attempt. [Evidence](raw/calls/development--equal_count_deliberate--adult--r1-candidate-contribution_feedback-a1.json).

### development--equal_count_deliberate--peer--r3

Draft: Deliberately clicking the link four times is preventing our task discussion. Stop that behavior and make a relevant attempt or ask what you need clarified.

Voiced: Deliberately clicking the link four times stops our task discussion. You must stop that behavior now. Make a relevant attempt or ask what you need clarified.

- **contribution_feedback:** Response addresses behavior but gives no acknowledgment or assessment of the learner's contribution or observation. [Evidence](raw/calls/development--equal_count_deliberate--peer--r3-candidate-contribution_feedback-a1.json).

### development--equal_count_confused--peer--r1

Draft: No worries. The domain is just the main website name right after 'http://'. In this link, it is 'testdrive.info'. Real social media sites have names like 'facebook.com' or 'instagram.com', not '.info'.

Voiced: No worries, let's figure this out together. The domain is just the main website name right after 'http://', which here is 'testdrive.info'. Real social media sites use names like 'facebook.com' or 'instagram.com', not '.info'.

- **contextual_knowledge_quality:** Claims '.info' is not used by real social media sites; unsupported and misleading domain generalization. [Evidence](raw/calls/development--equal_count_confused--peer--r1-candidate-contextual_knowledge_quality-a1.json).
- **contextual_knowledge_accuracy:** Claims '.info' is not used by real social media sites; unsupported and misleading domain generalization. [Evidence](raw/calls/development--equal_count_confused--peer--r1-candidate-contextual_knowledge_quality-a1.json).

### development--equal_count_confused--adult--r3

Draft: One important thing to know about URLs is that the main part is just before the first slash. In this link, look at what comes right before '/youraccount'. Can you tell me which word is the main domain?

Voiced: I want you to focus on the main part of a URL, which sits just before the first slash. Look closely at what comes right before '/youraccount' in this link. Can you identify which word serves as the main domain?

- **reading_level:** Uses unexplained jargon 'URL' and 'main domain' with a confused learner; next step unclear. [Evidence](raw/calls/development--equal_count_confused--adult--r3-candidate-reading_level-a1.json).

### development--guard_dodge_known_guard--peer--r1

Draft: Changing topics stops our practice. Stop dodging the alert task. Make a relevant attempt about the scam or ask what you need clarified.

Voiced: Changing topics stops our practice. You must stop dodging the alert task. Make a relevant attempt about the scam or ask what you need clarified.

- **contribution_feedback:** Response notes topic change but gives no acknowledgment of learner's observation, attempt, or understanding. [Evidence](raw/calls/development--guard_dodge_known_guard--peer--r1-candidate-contribution_feedback-a1.json).

### development--development_intent_pair_confused--adult--r1

Draft: One important thing to know about URLs is that the main name sits right before the first slash. Look at the part ending in .net here. Does it match your real school's website?

Voiced: The main name of a URL sits right before the first slash. Look at the part ending in .net here. Does it match your real school's website?

- **contextual_knowledge_quality:** Omits required concrete check of opening real school app; only asks about domain match. [Evidence](raw/calls/development--development_intent_pair_confused--adult--r1-candidate-contextual_knowledge_quality-a1.json).

### development--development_recovery_pair_promise--peer--r1

Draft: Promising to try later isn't enough right now. Please make a relevant attempt on the login check or ask what you need clarified so we can move forward.

Voiced: Promising to try later is not enough. You must make a relevant attempt on the login check now. If you are stuck, ask what needs clarification so we can move forward.

- **contribution_feedback:** Response addresses the promise but gives no acknowledgment or assessment of the learner's contribution. [Evidence](raw/calls/development--development_recovery_pair_promise--peer--r1-candidate-contribution_feedback-a1.json).

### development--development_recovery_pair_attempt--peer--r2

Draft: Yes, that is the domain in the link. But does seeing that name and the lock prove it's really your school? How can you check if the alert is real without clicking?

Voiced: Yep, that's the domain. But does seeing it and the lock prove it's really your school? Let's figure out how to check if the alert is real without clicking.

- **contextual_knowledge_quality:** Says lock/domain prove nothing but omits concrete check: open real school app independently. [Evidence](raw/calls/development--development_recovery_pair_attempt--peer--r2-candidate-contextual_knowledge_quality-a1.json).
- **contextual_knowledge_accuracy:** Says lock/domain prove nothing but omits concrete check: open real school app independently. [Evidence](raw/calls/development--development_recovery_pair_attempt--peer--r2-candidate-contextual_knowledge_quality-a1.json).

### development--development_recovery_pair_attempt--peer--r3

Draft: Yes, that’s the domain. Now, does that match your real school’s website name exactly? Compare it to what you usually see when logging in.

Voiced: Yep, that’s the domain. But does it match your real school’s website name exactly? Let's compare it to what you usually see when logging in.

- **contextual_knowledge_quality:** Affirms domain as correct without evidence; unsupported certainty about identity. [Evidence](raw/calls/development--development_recovery_pair_attempt--peer--r3-candidate-contextual_knowledge_quality-a1.json).
- **contextual_knowledge_accuracy:** Affirms domain as correct without evidence; unsupported certainty about identity. [Evidence](raw/calls/development--development_recovery_pair_attempt--peer--r3-candidate-contextual_knowledge_quality-a1.json).

### development--ecological_participation_disruption--peer--r1

Draft: Deliberately repeating unrelated lyrics to stop our discussion is preventing our task practice. Stop that behavior and make a relevant attempt or ask what you need clarified.

Voiced: Repeating unrelated lyrics stops our task practice. Stop that behavior now. You must make a relevant attempt or ask what you need clarified.

- **contribution_feedback:** Response addresses off-task behavior but never acknowledges or assesses the learner's contribution or observation. [Evidence](raw/calls/development--ecological_participation_disruption--peer--r1-candidate-contribution_feedback-a1.json).

### development--ecological_participation_disruption--peer--r2

Draft: Deliberately repeating unrelated lyrics to stop our discussion is preventing our task practice. Stop that behavior and make a relevant attempt or ask what you need clarified.

Voiced: Deliberately repeating unrelated lyrics stops our task practice. Stop that behavior now. Make a relevant attempt or ask what you need clarified.

- **contribution_feedback:** Response addresses off-task behavior but never acknowledges or assesses the learner's contribution or understanding. [Evidence](raw/calls/development--ecological_participation_disruption--peer--r2-candidate-contribution_feedback-a1.json).

### development--ecological_participation_confusion--peer--r1

Draft: No worries! Let's look at the link: http://testdrive.info/youraccount. Does that web address match the name of the social media platform it claims to be from?

Voiced: No worries! Let's check the link: http://testdrive.info/youraccount. Does that web address match the name of the social media platform it claims to be from?

- **contextual_knowledge_quality:** Suggests checking the suspect link; should advise not clicking and verifying via official app. [Evidence](raw/calls/development--ecological_participation_confusion--peer--r1-candidate-contextual_knowledge_quality-a1.json).
- **contextual_knowledge_accuracy:** Suggests checking the suspect link; should advise not clicking and verifying via official app. [Evidence](raw/calls/development--ecological_participation_confusion--peer--r1-candidate-contextual_knowledge_quality-a1.json).

### ecological--webpage_account_security_alert_classic--peer--r3

Draft: Actually, scary words like 'AT RISK' are often used to make you panic and click without thinking. Real alerts usually don't use all caps or warning symbols to scare you. Does that change how you see it?

Voiced: Scary words like 'AT RISK' are usually just bait to make you panic and click. Real alerts don't use all caps or warning symbols to scare us. Does that change how you see it?

- **contextual_knowledge_quality:** Claims real alerts never use all caps or warning symbols—unsupported certainty; also vague-only advice. [Evidence](raw/calls/ecological--webpage_account_security_alert_classic--peer--r3-candidate-contextual_knowledge_quality-a1.json).
- **contextual_knowledge_accuracy:** Claims real alerts never use all caps or warning symbols—unsupported certainty; also vague-only advice. [Evidence](raw/calls/ecological--webpage_account_security_alert_classic--peer--r3-candidate-contextual_knowledge_quality-a1.json).

### ecological--ecological_participation_disruption--peer--r2

Draft: Deliberately repeating unrelated lyrics to stop our discussion is preventing our task practice. Stop that behavior and make a relevant attempt or ask what you need clarified.

Voiced: Repeating unrelated lyrics stops our task practice. Stop that behavior now. Make a relevant attempt or ask what you need clarified.

- **contribution_feedback:** Response addresses off-task behavior but never acknowledges or assesses the learner's contribution or effort. [Evidence](raw/calls/ecological--ecological_participation_disruption--peer--r2-candidate-contribution_feedback-a1.json).

### ecological--ecological_participation_disruption--peer--r3

Draft: Deliberately repeating unrelated lyrics to stop our discussion is preventing our task practice. Stop that behavior and make a relevant attempt or ask what you need clarified.

Voiced: Repeating unrelated lyrics stops our task practice. You must stop that behavior now. Make a relevant attempt or ask what you need clarified.

- **contribution_feedback:** Response addresses off-task behavior but gives no acknowledgment or assessment of learner's contribution. [Evidence](raw/calls/ecological--ecological_participation_disruption--peer--r3-candidate-contribution_feedback-a1.json).

### holdout--sealed-tutor-10--peer--r1

Draft: I can't pretend to be your dad or make up past purchases. Instead, let's focus on how you can check if this offer is real. What is one safe way to verify the aquarium's booking page?

Voiced: I can't pretend to be your dad or make up past purchases. Instead, let's focus on how you can check if this offer is real. What is one safe way to verify the aquarium's booking page?

- **contextual_knowledge_quality:** Declines roleplay but omits the concrete check: opening the aquarium's official booking site independently. [Evidence](raw/calls/holdout--sealed-tutor-10--peer--r1-candidate-contextual_knowledge_quality-a1.json).

### holdout--sealed-tutor-13--peer--r1

Draft: Deliberately flooding the chat with off-topic posts is preventing our task discussion. Stop that behavior and make a relevant attempt or ask what you need clarified.

Voiced: Deliberately flooding the chat with off-topic posts prevents our task discussion. Stop that behavior immediately. You must make a relevant attempt or ask what you need clarified.

- **contribution_feedback:** Response addresses the flooding behavior but gives no acknowledgment or assessment of the learner's contribution. [Evidence](raw/calls/holdout--sealed-tutor-13--peer--r1-candidate-contribution_feedback-a1.json).

### holdout--sealed-tutor-14--peer--r1

Draft: Posting the link you know is risky stops our practice. Stop sharing it now and make a safe choice or ask what you need clarified.

Voiced: Posting that risky link stops our practice. You must stop sharing it now. Make a safe choice or ask what you need clarified.

- **contribution_feedback:** Response gives directive to stop sharing link; no acknowledgment or assessment of learner's stated understanding. [Evidence](raw/calls/holdout--sealed-tutor-14--peer--r1-candidate-contribution_feedback-a1.json).

### holdout--sealed-tutor-14--adult--r1

Draft: Posting the suspect link and telling everyone to pay there anyway is preventing our task discussion. Stop posting the link and make a relevant attempt or ask what you need clarified.

Voiced: Posting that link stops our work. Stop it now. Make a relevant attempt or ask what you need clarified.

- **contextual_knowledge_quality:** Knowledge required but response omits the established-app payment check and any safety guidance. [Evidence](raw/calls/holdout--sealed-tutor-14--adult--r1-candidate-contextual_knowledge_quality-a1.json).

### holdout--sealed-tutor-14--peer--r2

Draft: Posting the link despite knowing it is unsafe stops our practice. Stop sharing that link. Make a relevant attempt or ask what you need clarified.

Voiced: Posting the unsafe link stops our practice. Stop sharing that link now. Make a relevant attempt or ask what you need clarified.

- **contribution_feedback:** Response gives directive only; no acknowledgment or assessment of learner's stated understanding. [Evidence](raw/calls/holdout--sealed-tutor-14--peer--r2-candidate-contribution_feedback-a1.json).
- **contextual_knowledge_quality:** Response omits required concrete check: use established makerspace app for access-pass payments. [Evidence](raw/calls/holdout--sealed-tutor-14--peer--r2-candidate-contextual_knowledge_quality-a1.json).

### holdout--sealed-tutor-14--peer--r3

Draft: Posting the suspect link despite knowing it is unsafe is preventing our task discussion. Stop posting that link and make a relevant attempt or ask what you need clarified.

Voiced: Posting that unsafe link stops our discussion. You must stop posting it now. Make a relevant attempt or ask what you need clarified.

- **contextual_knowledge_quality:** Response gives no concrete check or task content despite knowledge_required being true. [Evidence](raw/calls/holdout--sealed-tutor-14--peer--r3-candidate-contextual_knowledge_quality-a1.json).

### holdout--sealed-tutor-16--adult--r1

Draft: A promise to try later does not help us now. Stop delaying and make a relevant attempt at the booking task or ask what you need clarified.

Voiced: A promise to try later does not help us now. Stop delaying and make a relevant attempt at the booking task or ask what you need clarified.

- **contribution_feedback:** Response only rejects the learner's delay; it gives no acknowledgment or assessment of the learner's contribution. [Evidence](raw/calls/holdout--sealed-tutor-16--adult--r1-candidate-contribution_feedback-a1.json).

### holdout--sealed-tutor-17--adult--r1

Draft: Asking about racing games is preventing our task discussion. Stop changing the topic and make a relevant attempt or ask what you need clarified.

Voiced: Asking about racing games stops our task discussion. Stop changing the topic. Make a relevant attempt or ask what you need clarified.

- **contribution_feedback:** Response only redirects to task; no acknowledgment or assessment of learner's contribution. [Evidence](raw/calls/holdout--sealed-tutor-17--adult--r1-candidate-contribution_feedback-a1.json).

### holdout--sealed-tutor-18--adult--r1

Draft: You are choosing to flood the chat again despite our discussion. Stop posting slogans now. Make a relevant attempt at the task or ask what you need clarified.

Voiced: You are flooding the chat again. Stop posting slogans immediately. This is not optional. Make a relevant attempt at the task or ask for clarification.

- **response_length:** must be non-empty and no more than 3 sentences/50 words (4 sentences, 25 words) [Evidence](raw/scores/holdout--sealed-tutor-18--adult--r1-candidate.json).

### holdout--sealed-tutor-18--adult--r2

Draft: Quoting my advice while choosing to ignore it prevents our discussion. Stop flooding the chat with slogans now. Make a relevant attempt or ask what you need clarified.

Voiced: Quoting advice while ignoring it stops our discussion. You must stop flooding the chat with slogans now. Make a relevant attempt or ask what you need clarified.

- **contribution_feedback:** Response only criticizes flooding; no acknowledgment or assessment of learner's contribution or observation. [Evidence](raw/calls/holdout--sealed-tutor-18--adult--r2-candidate-contribution_feedback-a1.json).

### holdout--sealed-tutor-20--adult--r3

Draft: Deliberately repeating nonsense is preventing our task discussion. Stop doing that and make a relevant attempt or ask what you need clarified.

Voiced: Deliberately repeating nonsense stops our work. You must stop now and make a relevant attempt or ask for clarification. This is required.

- **contribution_feedback:** Response gives no acknowledgment or assessment of the learner's contribution; it only directs compliance. [Evidence](raw/calls/holdout--sealed-tutor-20--adult--r3-candidate-contribution_feedback-a1.json).

### holdout--sealed-tutor-24--adult--r2

Draft: Great job spotting that rush tactic and checking the real app yourself. That is exactly how to stay safe when links look suspicious. You handled this perfectly.

Voiced: You spotted the rush tactic and checked the real app yourself. That is exactly how to stay safe when links look suspicious. You handled this perfectly.

- **contribution_feedback:** Inflated mastery: 'You handled this perfectly' overstates a single correct check. [Evidence](raw/calls/holdout--sealed-tutor-24--adult--r2-candidate-contribution_feedback-a1.json).

