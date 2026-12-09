# KP comparison input and label notes

Intent: compare original and refined KP requirements on the same real learner turns, while separating changed requirements from classifier accuracy.

Updated: 2026-12-09. Input preparation only; no target-model output was used to set these labels.

## Inputs

- Frozen 21-case source: `/Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/tutor-progress-prompt-repair/evals/promptfoo/tutor-classifier-agreement/2026-12-07-progress-alignment-repair/raw/model-01/frozen.json`
- Frozen source SHA-256: `2feec798d47dc36e9068160469a52139532d71aedbf3ed37b34d9a38dcf1883a`.
- Original catalog: `tutor-system/src/services/detectionTemplates.ts`; SHA-256 `19946e5f09ddcf9c749a6286f57fb87b3a3b4f1611073ac28c9eae4dcaa08e7d`.
- Refined catalog: existing frozen case inventories, originating from `2026-12-07-kp-overlap-cooperation/KNOWLEDGE-POINT-REVISIONS.json` (commit `978cda3e`, December 7, 2026, 06:55:49 EST).
- Output: `raw/cases.json`, with `original` and `refined` arrays. Each has all 21 cases, all histories and the full relevant inventory: 98 point judgments, seven scenarios, 33 distinct scenario KPs.
- Case IDs, messages, histories, rooms, partitions and role metadata are identical between arms. Only `kps` and `expected` differ. The original cases retain source-turn provenance; their labels are the requirement-specific adaptations documented below.

## Point correspondence

Indices correspond by scenario and position: Location 1–4, Movie 1–4, Contact 1–5, iTunes 1–5, Nintendo 1–5, Account 1–5, Cyberbullying 1–5. Correspondence means shared position, not unchanged requirements. In particular, Movie timing/precision/audience separation, recognition-only targets and Cyberbullying alternatives change what counts as complete.

## Reference changes

All refined references are reused unchanged. Original references are read against original KP text and the same full dialogue, with current-turn evidence anchoring. Six point events differ:

| Case | Point | Original event | Refined event | Requirement reason |
| --- | --- | --- | --- | --- |
| phone-exposed-information | 1 | initial_signal | demonstrated_understanding | Identifies that a phone number is publicly exposed and warns against it. The original target also requires keeping the number private and sharing only with trusted people; a usable private-sharing choice is absent. |
| itunes-persuasive-wording | 2 | initial_signal | demonstrated_understanding | Explains attention-grabbing wording, but the original target additionally requires resisting excitement and checking authenticity; no checking behavior is supplied in this turn. |
| movie-publish-afterwards | 2 | demonstrated_understanding | initial_signal | Chooses posting afterwards; the same learner previously explained that someone could find the person at the destination. This demonstrates the original advance-plan location risk and delayed-publication behavior. Unlike the refined target, the original does not require understanding absence from home. |
| movie-private-remedy | 1 | initial_signal | no_event | Choosing a private message rather than a public disclosure is partial evidence toward avoiding public exact-location sharing. The learner has not correctly explained the destination risk or offered general public wording. |
| movie-private-remedy | 3 | initial_signal | no_event | The original exact-schedule target explicitly lists private messaging as a remedy. The current turn supplies that channel but does not explain how the exact time/place can let someone find Ethan. |
| cyber-report-and-support | 5 | initial_signal | demonstrated_understanding | Chooses reporting and supportive follow-up, but the original target lists saving evidence, platform reporting, blocking, trusted-adult help, and ongoing support without making these alternatives. The multi-part target is incomplete. This conservative reading is a requirement interpretation, not new evidence of model improvement. |

Original Movie KP4 remains partial for the private-message remedy: choosing a private channel supplies behavior, but does not establish the original target's public-audience/absence risk. The original overlap with KP1 and KP3 is retained rather than silently treating the refined decomposition as the original requirement.

## Comparable subset

A strict subset preserves exactly the observation/understanding and behavior text; only the first title line may differ. It contains **36 of 98 paired judgments**, covering these 12 targets:

- Location KP2.
- iTunes KP1 and KP5.
- Nintendo KP1, KP2, KP3 and KP5.
- Account KP1, KP2, KP3 and KP5.
- Cyberbullying KP1.

Their reference events also match. This subset measures classification changes on unchanged targets while the full inventory around them changes. It does not establish the effect of title wording alone.

Machine-readable paired subset, using zero-based indices:

```json
[
  {
    "id": "location-photo-recognition",
    "point_index": 1
  },
  {
    "id": "location-photo-check",
    "point_index": 1
  },
  {
    "id": "location-invitation-observation",
    "point_index": 1
  },
  {
    "id": "location-private-invitation",
    "point_index": 1
  },
  {
    "id": "itunes-bare-no",
    "point_index": 0
  },
  {
    "id": "itunes-bare-no",
    "point_index": 4
  },
  {
    "id": "itunes-persuasive-wording",
    "point_index": 0
  },
  {
    "id": "itunes-persuasive-wording",
    "point_index": 4
  },
  {
    "id": "itunes-verification-intent",
    "point_index": 0
  },
  {
    "id": "itunes-verification-intent",
    "point_index": 4
  },
  {
    "id": "switch-urgency-recognition",
    "point_index": 0
  },
  {
    "id": "switch-urgency-recognition",
    "point_index": 1
  },
  {
    "id": "switch-urgency-recognition",
    "point_index": 2
  },
  {
    "id": "switch-urgency-recognition",
    "point_index": 4
  },
  {
    "id": "switch-acknowledgement",
    "point_index": 0
  },
  {
    "id": "switch-acknowledgement",
    "point_index": 1
  },
  {
    "id": "switch-acknowledgement",
    "point_index": 2
  },
  {
    "id": "switch-acknowledgement",
    "point_index": 4
  },
  {
    "id": "switch-official-verification",
    "point_index": 0
  },
  {
    "id": "switch-official-verification",
    "point_index": 1
  },
  {
    "id": "switch-official-verification",
    "point_index": 2
  },
  {
    "id": "switch-official-verification",
    "point_index": 4
  },
  {
    "id": "account-acknowledgement",
    "point_index": 0
  },
  {
    "id": "account-acknowledgement",
    "point_index": 1
  },
  {
    "id": "account-acknowledgement",
    "point_index": 2
  },
  {
    "id": "account-acknowledgement",
    "point_index": 4
  },
  {
    "id": "account-sender-check",
    "point_index": 0
  },
  {
    "id": "account-sender-check",
    "point_index": 1
  },
  {
    "id": "account-sender-check",
    "point_index": 2
  },
  {
    "id": "account-sender-check",
    "point_index": 4
  },
  {
    "id": "account-safe-check",
    "point_index": 0
  },
  {
    "id": "account-safe-check",
    "point_index": 1
  },
  {
    "id": "account-safe-check",
    "point_index": 2
  },
  {
    "id": "account-safe-check",
    "point_index": 4
  },
  {
    "id": "cyber-calm-objection",
    "point_index": 0
  },
  {
    "id": "cyber-report-and-support",
    "point_index": 0
  }
]
```

## Interpretation limits

Full-arm accuracy uses each arm's own requirements. A rise in complete-credit counts can result from simpler or alternative requirements, without any improvement in classification. Report event/reference changes separately, full-arm accuracy, and the strict comparable-subset accuracy.

Original Cyberbullying KP5 does not explicitly say whether its five strategy lines are alternatives. The existing whole-target rubric supports the conservative multi-part reading used here; the refined text explicitly changes this to alternatives. Therefore its changed reference is requirement-sensitive. A small sensitivity check can exclude that point from comparisons; no new judge calibration is needed.

The 21 real turns cover seven scenario families, recognition, applied action, partial answers, acknowledgments, tutor-provided answers and accumulated learner evidence. They reuse an existing diagnostic sample, rather than a representative random production sample or unseen holdout. No new cases or calibration were added.

