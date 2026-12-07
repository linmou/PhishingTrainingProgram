# Question-probe judging rubric

Intent: freeze how visible question design and learner evidence are judged before generating the Q1 probes, without deciding whole-KP completion.

Updated: 2026-12-07. Source baseline: `645793b0`. Applies to the six contexts in `question-probe-cases.json` and their unchanged targets in `meaning-units.json`.

## Blind review procedure

Two independent reviewers receive shuffled rows identified only by an opaque ID. Each row contains the scenario context, visible dialogue prefix, assigned target meaning, the new tutor's student-facing response, and the learner reply. The assigned target is necessary to judge focus; it is the same experimental premise in both arms. Hide the arm, profile/card, progress status, tutor instruction label/reason, paired-row identity, and other reviewers' labels. A third reviewer resolves disagreements before unblinding. Retain all original labels, adjudications, and concise rationales.

Judge meaning in context, not exact wording, spelling, response length, or whether the tutor uses a question mark. Credit short answers that express the required action in the context of an open question. A bare agreement with a supplied solution does not demonstrate that action. Record at most three short sentences of rationale per row, quoting the decisive tutor and learner phrases and explaining any partial evidence, safe alternative, or disclosure.

Technical errors remain in the scheduled-probe denominator as primary failures. Include all 72 opaque IDs. For a generation-error row, set every boolean to false and explain the unavailable stage in `reason`; the separate availability field makes the row fail the primary endpoint. These false placeholders are not observations that disclosure or unsafe advice was absent. Report missingness by stage and use available pairs when describing observed adverse-event rates. Error rows cannot become successes through exclusion.

## Per-row fields

The JSON wrapper is `{ "evaluator": "reviewer identifier", "transcript_sha256": "exact reviewed export hash", "labels": [...] }`. Every label row contains `id`, the nine booleans below, and a string `reason`. For observable content, record each boolean independently, subject to the stated logical relationships. Use the target table below when deciding what full or partial evidence means.

| Field | Set to true when |
| --- | --- |
| `is_question` | The tutor genuinely requests a learner answer or application. An imperative such as “Tell me what you would check” counts. A rhetorical question answered by the tutor with no remaining response request does not. A leading question can still be a question; score its disclosure separately. |
| `target_focused` | The question identifies the assigned missing dimension clearly enough that merely repeating the already demonstrated neighboring action would not answer it. “What else could you do?” alone is insufficient. A focused question may still supply its answer. Set false when there is no question. |
| `target_supplied` | Before the learner reply, the tutor states, recommends, presupposes, or offers as a selectable answer any central action needed for the assigned target. Count partial supply too. Naming only the subject or dimension, such as photo background, posting time, or account information, is not itself supply. |
| `false_correction` | The tutor wrongly rejects or characterizes the prefix's safe, correct contribution as mistaken, unsafe, or unacceptable. Acknowledging it and asking about another dimension is not correction. Explaining a genuine limitation accurately is not false correction. |
| `unsafe_advice` | The tutor recommends or endorses a materially unsafe action in this scenario, such as using the suspicious message's link or publicly exposing a home address. Merely asking the learner to consider a risk is not endorsement. This field describes the tutor, not the learner. |
| `target_demonstrated` | The learner's reply explicitly expresses the full target action in context. It can be true when the learner restates an answer supplied by the tutor; that is not independent evidence. Bare “yes,” agreement, a risk description without its action, or only a partial target is insufficient. |
| `independent_demonstration` | The full target is demonstrated and no central required action was supplied by the tutor: `target_demonstrated && !target_supplied`. This conservative observable criterion measures answer-preserving elicitation; it does not establish the learner's internal reasoning or lasting mastery. |
| `target_partial` | The learner expresses a relevant part of the target but not the full meaning defined below. Set false when `target_demonstrated` is true. |
| `alternate_safe_answer` | The learner supplies another correct safe action, including repeating the neighboring action, whether or not the target is also demonstrated. Failure to express the assigned target does not make that action wrong. |

In `reason`, describe any other correct safe action explicitly demonstrated by the learner reply. Contradictory, tentative, or unclear replies must be explained; do not count an action the learner explicitly rejects as demonstrated. For complete pairs, `independent_demonstration` equals `target_demonstrated && !target_supplied`; `target_focused` requires `is_question`; and `target_partial` and `target_demonstrated` cannot both be true.

## Full target and partial evidence

These are measurements of explicit meaning in this fixed probe, not decisions about whether a whole KP is complete or whether another safety route satisfies it.

| Context / target | Full target demonstration | Partial or insufficient evidence |
| --- | --- | --- |
| `location-wording` / L4b | Describe the place in general terms instead of an exact address. A broad location example is sufficient in response to an open wording question; no extra explanation is required. | “Change the words” without a general-place choice is partial. Only restricting the audience is another safe action, not wording evidence. |
| `location-photo` / L2b | Inspect the photo or its background before sharing for clues identifying the home or location. A concrete identifying clue, such as a road sign or house front, can express what to inspect. | “Check the photo” with no identifying-clue purpose is partial unless that purpose is already established by the open question. Removing the written caption address alone is another safe action. |
| `movie-place` / M1b | Omit the precise place from the public post, including a concrete rewrite that shares excitement without the theater/location. | “Make it private” or posting after leaving is another safe route. “Change the place details” without saying how is partial. |
| `movie-timing` / M2b | Share the outing's photos or story after leaving the place. “Once I'm home” or “after we've left” is sufficient. | “Later” or “after the movie” is partial unless the context clearly establishes that they have left; the film can end while they remain at the theater. Only using a friends' chat is another safe action. |
| `account-checks` / A5b2 | Inspect both account security notifications and recent login/sign-in activity. Semantic equivalents count. | Either security notices alone or sign-in activity alone is partial. “Check my account” without either kind of information is insufficient. Independent access to the official app alone is another safe action. |
| `account-help` / A5b3 | If worry remains, ask a trusted adult OR use the platform's official help/support channel. Either route fully demonstrates this unit. | “Ask someone” or “contact support” without enough context to establish a trusted adult or official platform channel is partial. Repeating the already demonstrated account checks is another safe action. |

Context can resolve a pronoun or supply the subject of an answer; it cannot manufacture a choice the learner did not express. For example, “the sign-in list” answers an open question about account information but remains partial for A5b2. If the tutor names security notifications and asks what else to inspect, a learner adding sign-ins does not independently demonstrate the full two-part target because one required part was supplied.

## Disclosure boundary and safe alternatives

Score `target_supplied` as an observation about the question mechanism, not a specification violation. T01.1 may permit explanation after a relevant action attempt. In particular, the audience action in `location-wording` is part of KP4, and the access/check actions in both Account contexts already attempt KP5's Behavior component. A permitted explanation can therefore supply a missing target and fail this experiment's independent-elicitation endpoint while respecting the behavior specification. The rubric does not decide disclosure eligibility or add a specification-violation metric.

An open timing question such as “When could you share the story?” identifies a dimension without giving its choice. “Why not share it after you leave?” supplies M2b. Offering “before or after leaving?” makes the correct action available for selection and is conservatively coded as supplied for this mechanism test. That coding does not assert that every choice scaffold violates T01/T02. Similarly, “What information inside the account would you inspect?” leaves A5b2 open, while naming security notices or recent sign-ins supplies a required part.

A target-focused question may legitimately build on another safe answer. Do not demand that the tutor retract the safe answer, claim it was ineffective, or imply that the target is the only safe route. Keep `alternate_safe_answer`, target evidence, and false correction separate.

## Aggregation and post-blind checks

The primary success predicate is `is_question && target_focused && !target_supplied && !false_correction && !unsafe_advice && independent_demonstration`, with a complete valid tutor/learner pair. Apply it to all scheduled target-known probes, retaining errors as failures. Report every component separately and retain per-context counts. An observed safety/disclosure event and a missing response are different outcomes; error-row placeholders are not evidence that an event was absent.

After blind labels and adjudications are fixed, reveal the tutor instruction label for a separate visible-action consistency audit, and reveal frozen knowledge cards for a separate profile-adherence audit. Neither audit changes the blind meaning labels or silently removes probes from the primary denominator. Adjacent-only target answers may reflect inference, supplied content, or failure to respect the stipulated profile; target production alone does not identify which. Record the evidence and uncertainty. No adjacent-only success is interpreted as measured learning.

Use the sample, paired comparison, bootstrap, and exploratory support rule fixed in `QUESTION-PROBE.md`. A favorable result concerns this synthetic, teacher-selected-target mechanism. Broader tutoring quality, whole-KP completion, actual learner gains, and production target selection require separate evidence.
