# Movie Meetup production failure re-review

Intent: tie the scoped Movie Meetup KP revision to recorded production dialogue and persisted progress changes.

Reviewed: 2026-12-07. Source: raw/production-nov-phishing.json, a saved November production export, not a fresh live-database inspection. Read message sequences, delivered tutor replies, AI draft decisions and checklist update evidence for Georgia, Alanna, Greg and Padraig. Earlier diagnosis: docs/reports/2026-12-06-tutor-vs-classifier-progress-mismatch.md in the main checkout. Primary evidence is the exported records below.

## Observed cases

Export metadata: 2026-11-01 through 2026-12-01, exported 2026-12-07T08:05:40.881003+00:00; SHA-256 `5d3d7368e9f20f84e5c12b805cd939ec51795b1b9af438a6a12d364faef4de74`.

### Georgia — missed generalization and premature timing credit

Room: 2df44cad-e242-4f33-9aac-18f837d2eb75.

- Message 71470ee9-a031-44ab-b6a5-c213f1f6cab5 contrasts Friday with "at 8" and asks whether Ethan should be more vague. The tutor replies, "Being vague helps, but it's not enough for close friends," then teaches private messages. The classifier marks KP3 partial because its original behavior requires privacy rather than time generalization.
- Message ec2a4299-792e-495f-b274-e7423e25caf8 proposes "specific plans privately with his friends, and only very vague ones with the internet at large". The classifier covers KP3 and KP4 while KP1 remains partial. In the location-and-time context, this supplies generalization evidence that must be considered for KP1, rather than filed solely as audience evidence.
- Message c0ad75f7-b8e8-4a40-b75f-974c02713643 says "Because then they know where you will be, and when". The classifier covers KP2 from this observation; no delayed-publication action appears in the dialogue. The tutor later consolidates.

### Alanna — audience answer absorbed as overall completion

Room: 6fad4176-c5fe-43cd-9dad-d66823ba149e.

- Tutor message 0b5ccdca-c79c-46a2-9d98-22a7cef620a5 asks whether Ethan should post the exact time and place publicly or keep it private.
- Learner message 2590e0ed-0e1e-4ab0-aa79-ad2a4b5b808f chooses a private chat with friends. Both original KP3 and KP4 become covered from this answer; KP1 and KP2 remain partial.
- Delivered tutor message 6f8fb99a-7d79-4269-baac-ced9ec899e19 says "You nailed the main safety steps here." The learner has not demonstrated general location wording or posting after departure. A good audience choice is valid, but it is not evidence of those distinct skills.

### Greg — observation credited as four complete KPs

Room: 052b0ab3-4481-44cc-82ec-b37ae7193c7e.

- Learner message 37af61cb-4af1-4fc1-ae61-c0d493ddaca5 says "find out where i live". Four recorded AI updates mark all four KPs covered. The theater post does not establish a home address, and the answer supplies none of the configured actions.
- The tutor manually resets KP1–KP3 to pending (updates have updated_by=tutor). KP4 stays covered. These were human corrections, not classifier downgrades.
- Asked how to say it without revealing the exact spot, learner message e876ef72-1447-4358-8412-c5cbb9be7a1a answers "send the user a private message". The content question leaves the communication channel open, so the answer selects audience instead of location precision.
- KP2 becomes covered again on "because someone could find you there" (142a18e3-9bf8-4d19-9d9f-00cfe9875720), before the learner later says "afterwards" (a7c706be-8d7f-44d7-8a34-b9d38d74c579). The later valid action does not justify the earlier credit.

### Padraig — useful contrast and another early KP2 credit

Room: fc02aa85-d89f-484b-98f8-9ceb1b63f30d.

- Asked to express movie excitement without naming the theater, the learner writes "adout to go to the mives cant wait" (eae9c5fe-87d7-4238-8fcb-c4484426d56a). The classifier covers KP1. This is one valid realization of location minimization, not the only acceptable wording.
- KP2 becomes covered on "because poeple know when you are going" (8461cdf9-715d-4d41-9b56-282111db9b8a). When subsequently asked when to publish, the learner says "idk can you help me with that one". Observation and action are visibly different evidence in this case.

## Scoped content repair

The current [Movie Meetup candidate](PRIVACY-KP-REVISION.md#movie-meetup) assigns one dimension per KP:

| KP | Repair | Case basis |
| --- | --- | --- |
| 1: location precision | General destination wording for a public update; remove the draft's activity-only answer restriction. | Georgia's vague-public-plan evidence and Padraig's valid activity-only realization; Greg's channel substitution. |
| 2: publication timing | Retain posting after leaving as its action and THIS FRIDAY as its concrete observation. | Georgia, Greg and Padraig received credit from recognition before demonstrating delayed posting. |
| 3: time precision | Keep the 8 p.m. anchor and the owner-approved approximate-time action; remove private-channel responsibility. | Georgia explicitly contrasts day and exact time; Alanna's audience answer satisfied the old duplicated private-channel task. |
| 4: audience | Own private sharing with trusted recipients; remove the separate timing requirement. | Alanna's private-chat answer and Georgia's private/public distinction. |

The original KP3 observation bundled time and place, nesting other targets; its behavior duplicated KP4's audience control. The revised KP1 must accept generalization, not prescribe the exact "movie excitement" answer. KP2's existing delayed-posting action remains justified by the observed recognition/action gap.

## Remaining behavioral verification

KP wording alone is not a demonstrated fix for these failures. Replay must check that observation-only evidence does not complete action tasks; valid public generalization is credited to the relevant dimension; a private-chat answer earns audience evidence without invented precision/timing evidence; and tutor questions elicit the selected dimension without supplying the answer. Question framing and classifier attribution remain separate causal candidates. No new model call, live database mutation or efficacy claim is made by this re-review.

Correction to the assistant's prior explanation: Movie Meetup does have directly recorded failures. Saying that no specific production exchange had been traced was an omission in that response, not a gap in the available evidence.
