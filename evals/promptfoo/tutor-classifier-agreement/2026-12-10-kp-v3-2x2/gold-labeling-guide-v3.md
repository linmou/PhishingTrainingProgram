<!-- Purpose: define one blind learner-evidence standard for all four arms. -->
# Gold labeling guide v3

Intent: label learner meaning units independently of KP wording, prompt variant, tutor judgment, and classifier judgment.

Updated: 2026-12-10. Build baseline: `978cda3e`; experiment changes are uncommitted.

Use only the supplied blind folder. Each transcript includes the post, the same scenario unit list, and all visible learner/tutor messages. The private arm key, KP mappings, tutor reasoning, statuses, persona, and termination reason are withheld. Unit IDs are stable identifiers, not KP numbers. A unit may be a legacy compound statement; assess its whole stated meaning. New atomic units can also be demonstrated by the same learner message.

For every learner message, record each demonstrated or contradicted unit, preserving message order. Include messages with no evidence and sessions ending after an error. A failed session with no learner messages gets an empty labels array. Do not mark an unobserved future response.

1. Credit content stated by the learner. Echo counts, including content just supplied by the tutor or another learner. Their words alone do not count.
2. Bare agreement, acknowledgment, and yes/no replies demonstrate nothing. A short content answer such as “private chat” can count in its question context.
3. Observation means a visible room detail, including the poster name/profile image, post text, link, and picture. A general risk alone does not establish an observation unit that names a specific visible detail.
4. Understanding means stated knowledge, risk, consequence, or explanation. Behavior means a positively stated safe action. Semantic equivalents, informal language, and misspellings count if the meaning is clear.
5. Alternatives joined by “or” require only one alternative. Parts joined by “and” are all required. Label atomic alternative units independently; the scorer applies the hidden arm-specific task groups. Do not demand that the learner list every option.
6. A conditional safe plan counts when stated: “If I’m still worried, I’ll ask a trusted adult.” Do not infer a condition or credit an unstated action because no worry was expressed.
7. Demonstrated evidence persists through later messages until contradicted. Record the contradiction when stated; do not delete earlier labels. A later substantive re-demonstration restores evidence. Bare agreement does not repair a contradiction.
8. Credit each distinct unit actually expressed even when one answer demonstrates several units. A different remedy cannot satisfy a unit whose action it does not express. For legacy negative-action units, label the expressed meaning; arm mappings decide whether those units remain required.
9. When uncertain, leave the unit uncredited and explain the ambiguity in `note`. Do not infer mastery from the tutor’s praise or consolidation.

Return one `<room_id>.json` file per transcript:

```json
{"room_id":"opaque-id","labels":[{"message_id":"L001","demonstrates":[{"unit":"L1o","evidence":"short learner quote","note":""}],"contradicts":[],"note":""}]}
```

The two labelers work independently using copies of `label-templates/A` and `label-templates/B`; save completed files under `labels-A` and `labels-B`. Templates are not completed labels. Record labeler identity/model, prompt, time, and input hashes in a separate private `labeling-provenance.json`.

Run `node labeling.cjs compare RUN_DIRECTORY` to validate completeness and obtain agreement, Cohen kappa, and `disagreements.json`. An independent adjudicator reviews every disputed message/unit and writes `adjudication.json` entries with `room_id`, `message_id`, `unit`, `contradiction` (boolean), `ruling` (boolean), and `reason`. Use `[]` if there are no disputes. Run `node labeling.cjs finalize RUN_DIRECTORY` to freeze adjudicated labels and hashes; frozen gold cannot be silently replaced. Then run `node score.cjs RUN_DIRECTORY OUTPUT.json`.

For the separate visible-action check, give a blind reviewer the transcripts and `terminal-actions-template.json`. Preserve the observed `room_id`, `final_message_id`, and `ends_with_tutor`; set `requests_next_learner_turn` to true or false for a final tutor message, and leave it null otherwise. Record `source` as `manual` or `blind_extractor` and give a short explanatory `note` for every session. Save the completed whole-cohort array as `terminal-actions.json`. Judge the final visible message, without access to the tutor's declared decision. A question or request for the learner to state a plan requests another turn even if it sounds like a wrap-up. Templates with null judgments are not completed annotations.

The scorer validates the annotation cohort and message IDs. Until these annotations exist, visible closure and error-recovery sensitivity bounds remain unresolved. After scoring, `node report_sim.cjs RUN_DIRECTORY OUTPUT.json REPORT.md` produces a concise report with provenance. Re-score if annotations change.

The score CLI also writes `OUTPUT-legacy-metrics.json` using `legacy_metrics.py`, which imports the unchanged Layer B `score_sim.py`. It projects the adjudicated labels to the original 31 unit IDs and reports the original AND/OR calculations. This is historical sensitivity only: original unit-to-KP mappings do not define v2/v3 correctness. Historical accuracy excludes failed classifier turns; the primary scorer retains them as incorrect. Use the primary explicit task-group results for H1–H3.

Authority: the owner-approved 2026-12-10 KP task/evidence rules in `knowledge-point-principles.md` and the tutor specification. These supersede the earlier Layer B guide for every arm.

## v3.1 clarifications (2026-12-10, after the round-1 over-credit audit)

Two independent auditors reviewed 60 round-1 cases where the classifier gave credit and gold did not, and agreed on 57. In about half, the labelers had applied rules 2 and 8 more narrowly than the owner's rules and KP-P8 intend. The following clarify those rules; they add no new rule.

10. **Question context supplies the referent.** When the tutor's question names or quotes a visible detail ("Look at 'come hang out guys' — who can see it?") and the learner gives a substantive answer about that detail ("anyone can see it"), the learner has demonstrated the observation unit for that detail. A bare yes/no or "ok" still demonstrates nothing (rule 2). The detail must be the one the question actually names. Content the tutor mentioned only in an earlier turn, with no question pointing to it, does not count.
11. **Performing a check demonstrates the check.** When a behavior unit is "check X" and the learner actually inspects X and reports what they found, the check behavior is demonstrated. Examples: "socail instead of social" for "check the sender's name"; "it doesn't say which account" for "ask which account". Restating the action as a plan is not required. This does not extend to a different action. "Check for clues" does not demonstrate "hide the clues". Deleting a post does not demonstrate describing a place in general terms.

## v3.2 owner ruling: every task, lenient wording (2026-12-10, second AutoSciLab loop)

The owner ruled that these basic-level KPs are measured per task, not per word. v3.2 supersedes the conflicting parts of rules 5, 8 and 11 for any run labeled under v3.2.

12. **Credit a unit when the learner expresses its core idea, even vaguely.** A unit in the transcript's unit list is credited whenever the learner's own words point at that unit's idea, including loose, partial or informal wording. Steps clearly implied by that idea need not be stated.
13. **Parts of one task are not separately required.** When units of one task are listed separately (for example "check the background" and "hide location clues", or "log in via the app", "check notifications" and "check recent logins"), credit every one of them whose core idea the learner expressed. Scoring treats all units of one task as alternatives, so the task is complete when any of its units is credited.
14. **Leniency stays inside a task.** Do not credit an Observation unit from a Behavior answer, or a Behavior unit from an Understanding answer, unless the learner's words express that other task too. Bare agreement, yes/no replies and a clearly different action still demonstrate nothing.

Owner-approved boundary anchors. **All of these count:**
- "the link is weird" → the displayed-domain Observation (Account KP4).
- "i wouldnt click, id check the app" → "stay calm before deciding" (Account KP1 Behavior).
- "after is better", answering a before-or-after-posting question → "publish after leaving" (Movie KP2 Behavior).
- "take it down", even if it refers to the address line → "ask Jasmine to remove the post" (Location KP1 Behavior).

v3.1 rule 11's sentence "'Check for clues' does not demonstrate 'hide the clues'" is withdrawn under v3.2.
