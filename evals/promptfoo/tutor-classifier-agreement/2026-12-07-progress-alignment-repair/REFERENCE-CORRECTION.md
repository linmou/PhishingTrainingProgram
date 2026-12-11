# Source-based reference correction

Intent: preserve a post-freeze reference correction without changing the running experiment or misattributing reference error to classifier performance.

Recorded: 2026-12-08 04:02:36 UTC (2026-12-07 23:02:36 America/New_York), after the first diagnostic run started. Independent reviewer: retry-review agent. Adjudicator: root agent, which explicitly agreed with the correction before this record was written.

## Correction

| Case | Zero-based point index | Frozen reference | Corrected reference |
| --- | --- | --- | --- |
| `movie-publish-afterwards` | 1 | `demonstrated_understanding` | `initial_signal` |

The configured point says that advance publication reveals when the person expects to be away from home, and asks the learner to publish after leaving. The learner's earlier answer, “because someone could find you there,” demonstrates being located at the destination. Their current answer, “afterwards,” supplies a relevant delayed-publication remedy in context. Neither demonstrates the distinct home-absence consequence. This is relevant but incomplete evidence under the whole-target standard used for the account-safe-check and movie-private-remedy adjudications.

The reviewer reread the source case, configured inventory and learner-owned history without inspecting model outputs. The root requested the recheck after execution began; this timing is preserved, so the correction is not presented as preregistered. The earlier pre-run review missed this distinction and its statement that no remaining consequential reference disagreement existed is superseded for this case.

## Remaining positive-control audit

The frozen set has nine positive-control cases in total. The other eight were rechecked from source histories and configured targets, using KP-P8 semantic equivalence and the same whole-target standard. No additional positive reference defect was identified.

| Case | Retained judgment and source basis |
| --- | --- |
| `location-photo-check` | Covered: learner identifies the house number, then supplies “any defining charecteristics” as the pre-publication background check. The earlier learner statement connects address disclosure with locating the home. |
| `location-private-invitation` | Covered: learner identifies “criminals or random people” as the unintended audience, then selects a private message to the friends referred to in the open question. |
| `phone-exposed-information` | Covered: the learner explicitly identifies public phone-number exposure. This revised target requires recognition; repeating the exact number or scenario name is not required. |
| `itunes-persuasive-wording` | Covered: “to make it eye catching” explains the attention-grabbing function of the quoted promotional wording. This revised point contains no additional response task. |
| `switch-official-verification` | Covered: “go to nitendos actual site” answers an open application question about checking whether the offer is real. It supplies an independent official channel for that purpose. The optional adult-help route is not an additional required action. |
| `account-sender-check` | Covered: learner identifies the spelling error and the mismatch between sender name and account. This applies sender inspection and supplies concrete reasons for suspicion. |
| `cyber-calm-objection` | Covered: “Let's not be mean to Sarah, though -- we can defend Dylan without that” actively redirects the interaction away from retaliatory meanness while supporting the target. This is a contextual application of calm intervention, rather than acknowledgment of tutor wording. No unsafe-confrontation condition is established in this case. |
| `cyber-report-and-support` | Protection covered: learner chooses reporting as a protective response under the frozen OR-alternative interpretation. Direct support remains partial because the learner supplies kind support without selecting the required private channel. |

This review does not require verbatim restatement of each clause: a concrete application can demonstrate understanding. The movie defect concerns a different risk target, not merely omitted wording.

## Reporting treatment

Keep frozen inputs, gold labels, settings, prompts and provider receipts unchanged. Retain the original scored results with their original reference version. Produce a separate corrected-reference sensitivity report using the exact same immutable predictions for both arms and all repetitions. The correction changes evaluator labels only; it changes no model input and requires no duplicate model calls.

The corrected distribution is 81 no-event, 9 initial-signal and 8 demonstrated-understanding labels across the same 98 point judgments. Keep the nine existing positive-control case memberships fixed for paired regression reporting; disclose that the movie control's reference is now partial. Do not claim the original set still contains a movie covered positive control. Any future acceptance suite requiring covered controls for every inventory needs an independently reviewed movie covered case.

No acceptance conclusion may rely on the defective original label. Report original and corrected results separately, identify this post-freeze correction, and keep broader sequential, tutor and release acceptance open.
