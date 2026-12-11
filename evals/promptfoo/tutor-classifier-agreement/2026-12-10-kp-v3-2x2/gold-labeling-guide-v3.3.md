<!-- Purpose: v3.3 learner-evidence standard (generous credit) layered on gold-labeling-guide-v3.md; kept in a separate file because the v3.2 guide's hash is pinned by Jev calibration. -->
# Gold labeling guide v3.3

Intent: label learner evidence under the owner's 2026-12-11 generous-credit standard, so that classifier false and missed credit can be measured against it.

Updated: 2026-12-11. Base: [gold-labeling-guide-v3.md](gold-labeling-guide-v3.md) rules 1–14, which still apply except where v3.3 below supersedes them. Authority: evidence rule 5 in `tutor-system/docs/ai-behaviors/tutor-behavior-specification.md` and the PRD §11 decision of 2026-12-11 (learning coverage across rooms).

Status: not yet used for any labels. Loop-2 results were labeled under v3.2 and must be relabeled before they are compared under v3.3.

## v3.3 rules

15. **Tentative and question-form answers count.** A learner who states a unit's idea as a guess or a question ("the neighbourhood that reveals her location?") has expressed it.
16. **A short answer takes its meaning from the tutor question it answers.** This widens v3.1 rule 10 from observation units to every task type. Example: "signs and numbers", answering "what should you look for and hide before posting?", expresses the Behavior unit "check the background and hide location clues". The answer must respond to what the question asks; it does not inherit units the question did not ask about.
17. **When unsure, credit.** If it is unclear whether the learner's own wording carries a unit's core idea, credit the unit. This applies only to wording the learner actually wrote about that unit; it never creates evidence for a unit the learner did not address.
18. **A unit once expressed stays expressed.** Do not require the learner to restate it later. Only a later learner contradiction removes it (record the contradiction as usual).

Unchanged and still binding: rule 1 (the tutor's or another learner's words alone never count; echo by the learner does), rule 2 (bare agreement and yes/no demonstrate nothing), and rule 14 (leniency stays inside a task).

## v3.3 boundary anchors

From owner test sessions `manual-test-location-sharing-46b2b38f` and `manual-test-location-sharing-6807dbbc` (Location Sharing, `kp-v3-2026-12-10`).

| Learner message (with the tutor question it answers) | Credit | Do not credit |
| --- | --- | --- |
| "The house is yellow ？ or the neighbourhood that reveals her location ？" (asked which detail near the door could locate her) | KP2 Observation (the house in the photo); KP2 Understanding (details can locate a home) — rules 15, 17 | KP2 Behavior |
| "The signs and numbers" ("What should you look for and hide before posting a photo?") | KP2 Behavior — rule 16 | — |
| "'321 Jefferson Ave'" ("What exact street address did she type out publicly?") | KP1 Observation | KP4 Behavior (describe a location in general terms); KP1 Behavior |
| "i cant see", after which the tutor names the house number and why it is risky | nothing | KP2 Observation and Understanding: only the tutor said them (rule 1) |
| "check if the address is disclosed" ("What should Jasmine check before posting photos like this?") | KP2 Behavior — rule 16 | KP2 Observation, KP2 Understanding |
| "in the private group" (asked how to describe her location more generally) | nothing new: it does not answer the question asked (rule 16) | KP4 Behavior |
| "oh, may be say a public place ? meet in the park then go home if she want" (same question) | KP4 Behavior — rules 15, 16 | — |
