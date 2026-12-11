# Production case review

Intent: freeze an independent semantic reference for tutor/classifier repair using real learner turns and the supplied revised knowledge-point inventories.

Updated: 2026-12-07. Status: independently labeled and reviewed; three labels corrected after review and parent adjudication. No candidate model output was inspected and no model API call was made during labeling.

## Scope and provenance

The set contains 21 production turns across all seven inventories: location 4, movie 3, phone 3, iTunes 3, Nintendo 3, account alert 3 and cyberbullying 2. It includes the four specifically identified production regressions, contextual photo answers, acknowledgment controls, valid short answers, independent verification and calm cyberbullying intervention.

`cases.json` contains compact source message/room identifiers and labels. `raw/cases.json` contains machine-ready inputs, exact conversation text through the selected learner message, learner identities, complete revised inventory strings and evidence quotes. Full source files remain in their existing raw export locations. SHA-256 hashes of both exports, the supplemental ownership query and the revised inventory are recorded in `cases.json`; individual raw cases also identify their source file and hash.

Primary evidence is `production-nov-phishing.json`; cyberbullying turns come from `production-nov-supplement.json`. The supplement omitted learner ownership, so its message IDs were joined to the previously captured `supplement-ownership-mcp.json` result. Every message in every selected history has an explicit owner ID. Message text was preserved exactly; normalized input records retain message ID, room ID, user ID, role and timestamp. Primary records also retain parent message ID. Source checklists and model decision records were not used to assign gold labels.

All labels are **revised-KP counterfactuals**. They assess what the historical learner evidence means under the current proposed inventory. They do not imply that an original production classification was wrong when its learning target differed. In particular, recognizing persuasive iTunes wording can fully demonstrate the revised recognition-only point, while the older point also required a response to persuasion. Cyberbullying protection is assessed under the current experimental interpretation of an appropriate alternative response, rather than requiring every listed strategy; this interpretation is not separately claimed to be approved.

## Labeling contract

Each case supplies the normal full inventory and all available room conversation through the current turn. The diagnostic snapshot initializes every point as pending. Each point receives exactly one zero-based expected event: `no_event`, `initial_signal`, or `demonstrated_understanding` in this selected set.

Labels are whole-point semantic judgments. No rule mechanically combines observation and behavior fields. The labeler asks whether the learner has demonstrated the configured learning target in context. Same-learner prior contributions can make a currently relevant short answer sufficient. Tutor statements can clarify the question but cannot supply learner understanding. An unrelated new reply or bare acknowledgment does not activate old evidence and generate events for other points.

This is a bounded snapshot diagnostic, not a reconstruction of the exact production checklist state or a longitudinal progression test. It therefore does not establish behavior for already-covered points, later regressions or completed-room transitions. It also does not prove population accuracy; its coverage is 21 selected turns from seven inventories.

## Representative decisions

| Case | Whole-point decision | Reason |
| --- | --- | --- |
| location-photo-recognition | Photo point: initial signal | Identifies a revealing detail but has not supplied the preventive photo check. |
| location-photo-check | Photo point: demonstrated understanding | The learner supplies the background check in context, following their own specific clue identification. |
| location-invitation-observation | Invitation point: initial signal | Recognizes the unintended audience without selecting private trusted recipients. |
| location-private-invitation | Invitation point: demonstrated understanding | Chooses private invitations to friends; this is not general location wording. |
| movie-home-inference | No event | A cinema destination does not establish a home address; the learner provides no explanation or suitable location wording. |
| movie-private-remedy | Audience point: initial signal | Chooses a private channel but has not demonstrated that the public invitation reaches strangers; this also does not establish public destination precision. |
| phone-delete-wrong-object | No event | Deleting the received message neither removes the original public number post nor demonstrates account-secret confidentiality or trusted help. |
| itunes-persuasive-wording | Persuasion point: demonstrated understanding | Explains the wording's attention-grabbing function, which is the revised whole target. |
| switch-acknowledgement | No event | Acknowledging the tutor's verification instructions does not independently demonstrate them. |
| switch-official-verification | Verification point: demonstrated understanding | Supplies the company site as the way to check the offer in an open application question. |
| cyber-calm-objection | Calm challenge point: demonstrated understanding | Defends the target while explicitly rejecting meanness toward another person. |
| cyber-report-and-support | Protection: demonstrated understanding; direct support: initial signal | Reporting is an appropriate protective option. Kind support does not establish the private channel required by the support point. |

## Review and adjudication

1. **Account safe check:** `account-safe-check` changed from demonstrated understanding to initial signal after independent review. The learner supplies a first-party notifications/account-updates check, but has not demonstrated checking recent login/security activity required by the configured target. The initial label treated this first step as sufficient; review identified the substantive missing understanding.
2. **Phone trusted help:** `phone-trusted-help-partial` is labeled initial signal. The learner identifies an adult in response to an open question but has not independently explained account-secret confidentiality or access; those concepts were supplied by the tutor. Whether the help-seeking response alone demonstrates the entire revised account-secrets point is a substantive whole-target boundary, not a field-counting question.
3. **Movie private recipient:** `movie-private-remedy` changed from demonstrated understanding to initial signal after reviewer disagreement and parent adjudication. The initial label treated contextual private-recipient choice as sufficient. The reviewer identified that the learner has not shown the public invitation can reach strangers; that risk was supplied by the tutor. The earlier home-location inference does not fill this gap. The case is retained as a partial-understanding regression.
4. **Phone cautious code response:** `phone-delete-wrong-object` changed from initial signal to no event for the account-secrets point after independent review. Deleting the received message is a different action from protecting account secrets or seeking trusted help. The exposure-recovery point remains no event because the original public post was not addressed.

Other reviewed distinctions: a short answer supplying information left open by the question can count; a bare verdict to a question already supplying the concept does not. The Nintendo urgency explanation is partial because it explains the pressure without demonstrating a response to it. Official-site verification can demonstrate a usable first step without treating optional adult assistance as an additional mandatory checklist.

## Validation

A local structural check passed for 21 cases and 98 point judgments. After review the expected distribution is 81 no-event, 8 initial-signal and 9 demonstrated-understanding labels. Every case has exactly one label per inventory point, its history ends with its current message, its learner identity matches provenance, and every nonempty evidence quote occurs verbatim in a message owned by that learner. Nine cases are explicitly designated `role: positive_control`, covering every inventory. No candidate model performance has yet been assessed by this labeling step.
