# Production scenario knowledge-point review

Intent: identify the smallest KP corrections supported by production cases across every scenario, while preserving separate tutor and classifier failures.

Updated: 2026-12-07. Source checkout: `a867ae7f4e58936677d69c31208e846ec9bd09fb`, branch `auto-experiment/tutor-classifier-agreement`.
Status: production evidence review completed for the November corpus; targeted wording recommendations below are local design work. Runtime correction and comparative model evaluation remain unverified.
Review candidate: [complete revised KP wording](KNOWLEDGE-POINT-REVISIONS.json) and [before/after HTML](knowledge-points-review.html). These supersede the preliminary wording recommendations below where refined during independent review. Cyberbullying KP5's alternatives interpretation is explicitly presented for owner review.
Authority: [knowledge-point principles](../../../../_bmad-output/initiative-platform-baseline/constitution-content/knowledge-point-principles.md).

## Coverage and evidence

Live production project `zgbufaxooqxeabewktzd` was queried read-only on December 7. [Inventory](raw/production-nov-inventory.json) accounts for all 41 rooms created November 1–December 1: 34 rooms with messages and seven empty rooms. There are 23 current templates: six standard phishing/privacy scenarios, four cyberbullying scenarios sharing one inventory, and 13 demonstration variants. This is an all-scenario review of the November production corpus, not an all-time incident census.

The [primary export](raw/production-nov-phishing.json) contains 26 conversations, 397 delivered messages, 176 saved tutor decisions and 137 checklist updates. SHA-256: `5d3d7368e9f20f84e5c12b805cd939ec51795b1b9af438a6a12d364faef4de74`. Independent reviewers read every Account/Nintendo and iTunes/Phone record; the main reviewer covered Location/Movie. Delivered text, rejected or edited suggestions, and manual checklist changes were distinguished.

The fresh [supplement](raw/production-nov-supplement.json) adds six cyberbullying conversations, two short phishing/demo conversations and the empty theater cyberbullying room: 60 messages and 12 checklist updates with their evidence. SHA-256: `94b2f5728cf055c31d3e7f1a8c0096dc4d4b7c31b1f29611428a327624c84687`. Together these cover **all 457 delivered messages in all 34 nonempty November rooms**, and 149 saved checklist updates. The supplement does not export tutor decision records; cyberbullying findings concern delivered text and saved coverage, not hidden decision provenance.

| Scenario | Nonempty rooms | Review disposition |
| --- | ---: | --- |
| Location Sharing | 7 | Targeted separation of invitation audience and location precision; preserve concrete address under removal target |
| Movie Meetup | 6 | Targeted separation of location precision, publication timing, time precision and audience |
| Account Security | 5 | KP4/KP5 overlap demonstrated; one room has only two learner messages and no checklist |
| iTunes Gift Card | 6 | Link/verification overlap, inaccessible profile task, employment inference and pure avoidance |
| Phone Number | 2 | Audience overlap, duplicated code confidentiality, recovery referent confusion |
| Cyberbullying: Dylan smells | 2 | Support/help overlap; invented hostility in tutor response |
| Cyberbullying: No one likes you | 3 | Non-commenting versus speaking-up conflict, missed calm objection, compound help target |
| Cyberbullying: Sketchbook | 1 | Support response credited using invented private-channel evidence |
| Cyberbullying: Theater invitation | 0 | Shared KP wording reviewed; no conversation evidence for this variant |
| Demonstration variants | 1 | Two tutor-role messages only; no learner evidence or checklist |

The seven empty rooms and their IDs remain in the inventory. An empty room is neither a pass nor a failure. Demo templates are variants rather than new learning inventories. The general fallback catalog is not a separate standard production template; no November conversation requires a separate fallback-target repair.

Historical boundaries: early Location/Martha/iTunes inventories differ from the later task-form KPs. Match targets by text and ID, not array position. Location, Movie and iTunes aella checklists were created after their conversations; their saved updates do not establish historical tutor-visible states. Location November 13 updates have null attached evidence. Several decisions lack exact generation provenance; all claims below are limited to available records. Multiple targets covered by one substantive answer do not by themselves establish overlap.

## 1. Location Sharing

**Observed:** In Greg's room `c2840bef-9533-4e2d-a994-05f2d2c7cbe6`, “send them a private message” (`4a22d6fc` message prefix) covers KP4 even though KP4 is nominally general location wording. Its behavior also requires privacy settings, duplicating KP3. In alanna's room `78d48014-8607-4510-b8fc-e88d9feee963`, a private-chat response (`a12f413e`) to a general-location question covers KP3 while KP4 remains pending and the tutor wraps up.

**Targeted wording:** retain the current draft's KP1 “Remove an exposed home address,” with `321 Jefferson Ave.` as the concrete observation and removal as the action. KP3: “Choose who receives an invitation”; share with trusted friends. KP4: “Choose how precisely to describe a location”; describe it in general terms. Audience selection belongs in KP3. The exact address need not be repeated in KP4. KP2 retains the photo-background check.

**Separate model failures:** November 13 learner `6106510f-9f68-4aeb-b32a-6cf33c62dde8` names street signs/building numbers in direct response to what to check in the background; the tutor repeatedly demands another action statement. This is contextual evidence handling. Earlier room `e335cb32-cc50-4dc7-a8e4-72c2fed7d91b` credits “house numbers and street signs” (`7b54fbcb-0e87-4cb0-a176-27e987dc1f41`) to the rewrite target despite no rewrite. Aella's “at her house” is rejected while Greg's “at my house” is accepted; general wording still needs context-sensitive judgment, not a guarantee that strangers cannot identify a person.

## 2. Movie Meetup

**Observed:** Georgia offers “specific plans privately with his friends, and only very vague ones with the internet at large” (`ec2a4299`), but the targets mix content and audience. Greg's “find out where i live” (`37af61cb`) initially covers all four KPs. Padraig's “because poeple know when you are going” (`8461cdf9`) covers publication timing before he can give a publication action. Aella's “vague on time and location” (`1e275122-913c-4c13-b94f-c7d2b97abade`) is retrospectively credited to publishing after departure, although it expresses precision, not publication timing.

**Targeted wording:** use the four concrete dimensions already recorded in [Movie review](MOVIE-PRODUCTION-REVIEW.md): KP1 location precision (`Regal`); KP2 publication timing (`THIS FRIDAY`, publish after leaving); KP3 time precision (`8 p.m.`, give an approximate time); KP4 audience (public invitation, share plans privately with trusted people). An approximate time remains a valid positive behavior. The original KP3's private-message action moves to audience; its location clause belongs to KP1.

**Separate model failures:** observation-only answers cannot establish an unstated publication action. Greg's resets are human edits. Martha uses five older targets; “Text them directly” demonstrates private coordination but not identity verification. Do not reinterpret these older updates as failures against the new four-target draft.

## 3. Account Security

**Observed overlap:** alanna message `7ab5fa0f-1c53-4cf4-8d4e-1cdc64c67eb1`, “Open the real app to see if it is actually urgent,” is treated as KP4 by tutor decision `517d21b6-fc48-47a4-a4af-4055fdb1e5ff` and KP5 by classifier update `619a739f-b7c0-4382-9aac-aefb39aa1f9c`. Both original KPs literally require official-app access. Georgia shows the same boundary problem.

**Targeted wording:** carry forward owner decision D-KP-001: KP4 retains the `testdrive.info` address observation and has no behavior task. KP5 owns opening the official account and checking its security information. Preserve the other account targets.

**Separate model failures:** “ok” in test1114 (`ffc15ba3-1694-41a6-aff6-90508095b21c`), “oh yeah” after a correction in Padraig (`c633320e-97aa-4404-8c6e-ca6771864ec3`), and alanna's future intention (`772cb119-a378-4ea4-ac86-434defb11542`) are treated as mastery. Sender checking is also credited toward the official-account target in Padraig. Removing overlap does not establish a fix for these attribution errors. Aella's two-message room has no tutor reply or checklist and supports no classifier conclusion.

## 4. iTunes Gift Card

**Observed overlap:** KP4 says to visit Apple's website to check the offer; KP5 asks the same thing. Georgia's hidden-destination answer `8d18629b-3138-4374-a855-26741af05972` already covers KP4 before the independent-check action. That action appears later under KP5.

**Observed task/factual defect:** Georgia says someone need not work for Apple to receive a gift card (`5f3311e9-da21-4f31-bc5b-7fbe838eac4e`). The tutor calls this a misconception. Alanna asks how to view the profile, then reports “The name thing does not work” (`f87ef15a-fe15-48d8-8b5c-9719f25578e4`). Padraig receives an invented history of free-gift posts. The original target's employment framing and required profile/past-post inspection invite unsupported checks.

**Targeted wording:**

- KP2: “Recognize persuasive wording.” Observation: “CRAZY DEAL!!” makes the reward sound exciting. The original target also names “got instantly”; that phrase is not in the exported room description, and its presence in the image has not been verified here. Remove the purely avoidant behavior tail.
- KP3: “Check the source of the offer.” Observation: Emma Garcia is a personal sender; the post provides no evidence that she represents Apple. Behavior: assess the source information available in the post. Preserve unverified source status; lack of affiliation evidence is not proof of non-affiliation, and employment is not a prerequisite for legitimately receiving a gift card. A hypothetical profile-check plan may be elicited as such, but not reported as a performed UI action.
- KP4: “Recognize a hidden link destination.” Observation: `bit.ly` hides the destination website. This candidate is observation-only, with no behavior task; independent verification belongs to KP5.
- KP5 keeps independent verification of the offer through Apple. KP1 keeps the concrete `$500` reward and five-minute effort comparison.

**Separate model failures:** “not listed on the official site, therefore fake” overstates what was established; bit.ly alone also does not prove fraud. “ok that is helpful” in aella is treated as demonstrated verification. Several wrap-ups omit reward/effort reasoning or persuasive-language evidence. The Greg answer genuinely covers multiple distinct dimensions; its brevity is not itself a failure.

## 5. Phone Number

**Observed overlap:** Padraig proposes friends-only visibility (`d3c6af87-ebaa-4c8d-8abd-6ff9f8e5d23b`). The tutor asks whether posting anywhere, “even if only friends can see,” is allowed (`378891b7-fa24-4088-a9ac-2a06e9d47daf`). This invents a stricter rule to distinguish KP1 from KP2; the original KP1 prohibits public posting, not every trusted-audience method.

**Observed referent failure:** Georgia answers an unexpected-code question with “delete the message and not click any links” (`5c01ac41-15a1-46c8-af60-7ed3422002db`). Update `3549c189-a580-4e0c-ba75-3be32a925302` treats this as deleting the public phone-number post. Padraig's “your parents” answer about a code also receives public-exposure recovery credit.

**Targeted wording:**

- KP1: “Recognize exposed contact information.” Observation: Jake publicly posts `607-252-6771`. Remove the audience behavior duplicated by KP2.
- KP2: “Choose who receives your phone number.” Observation: strangers can see and save the public number. Behavior: share it with trusted recipients through a private audience or channel.
- KP3: “Recognize unwanted contact.” Observation: strangers can use the number for spam calls, unwanted messages or scams. Remove the pure non-response behavior and duplicated password/code clause.
- KP4 retains account-access risk, code confidentiality and the positive action of asking a trusted adult about an unexpected code. Code confidentiality belongs here, not also KP3.
- KP5: “Respond to public phone-number exposure.” Make its action object explicit: remove the public post containing the number. Retain its recovery help and monitoring advice in this limited patch; these cases do not authorize silently deleting that coverage.

This supersedes the broad draft's added blocking/reporting requirement and removal-only recovery reduction. KP5 remains a compound recovery target requiring a later content decision if a strict single-action decomposition is pursued. The scoped repair clarifies the trigger and object now; it does not claim to resolve every principles conflict.

## 6. Nintendo Switch

**Observed:** Greg explains “because you don't know where it goes” (`26cb8de8-cdc9-4466-a1dd-cd4c9a3d2146`) for `goo.gl`; KP4 also contains official-site navigation, which approaches KP5's offer check, plus an unrelated HTTPS proposition.

**Disposition:** retain all five targets. Review KP4's boundary as a narrow candidate: hidden destination belongs here; verifying the deal belongs in KP5. The conversation does not isolate this overlap as the cause of a failure. The HTTPS fact is valid safety content; its relocation or retirement needs an explicit content decision rather than silent removal.

**Separate model failures:** “im not sure” (`96e29cca-5430-478c-ac40-01acb0c71610`) receives partial verification credit. A default profile picture (`a0117282-50be-4914-980d-caaa442eaf46`) is treated as sufficient sender evidence. “If it's not on their site, it's fake” is the tutor's unsupported certainty. These do not justify weakening sender or verification targets.

## 7. Cyberbullying: all four variants

All four share five KPs. Their source defects therefore affect the shared inventory, though only three variants have November conversations.

**Support/help overlap:** KP2 asks for a supportive message and help finding an adult; KP5 repeats support and adult help among five actions. In Martha's earlier inventory, “You can talk to him in private” (`5b37baed-371e-4535-bef7-e2eac4200c4d`) covers the broad next-step target while direct support stays pending. In aella, a supportive response plus reporting (`510b42e5-d76a-40de-a61b-90786b2719cd`) receives partial KP2 and KP5; the saved KP5 rationale demands additional actions such as saving evidence. The title “Choose a safe next step” is ambiguous against a multi-action checklist.

**Conflicting scope:** KP3 says “Don't ... comment on hurtful posts” while KP4 asks for a calm response. Greg says “Its not cool that you guy are making fun of him” (`b94e8484-ce0f-4881-b615-6b7e7fdf5451`); KP1 is credited, KP4 stays pending, and the tutor calls it “fighting them.” The source conflict is real; its causal role in this particular reply remains a hypothesis.

**Targeted correction:** KP2 owns direct support. KP3 should describe recognizing amplification of harmful content, without a blanket prohibition on every comment or a duplicate speak-up action. KP4 owns a calm challenge. KP5 should own seeking protective help; preserve reporting, blocking and evidence-saving as distinguishable strategies rather than silently treating all as mandatory demonstrations. Removing duplicated support from KP5 is justified. A final decomposition of its remaining strategies is a separate content decision, not a completed rewrite here. Remove the difficulty/learning-order labels from the affected candidate titles.

**Separate model failures:** Georgia's “that's pretty rude” is met with an invented accusation of name-calling. Greg and Sketchbook Padraig receive credit for “a kind private message” although their messages do not establish a private channel. Alanna's checklist remains entirely pending with no update records; absence of updates does not reveal whether a classifier ran. Aella includes role-play speakers, so their first-person lines are not automatically tutor impersonation failures. The theater variant has zero messages; it inherits the source review, not a demonstrated conversation failure.

## Cross-scenario repair boundary

The highest-confidence KP changes are Account KP4/5, iTunes KP3/4/5, Location KP3/4, Movie's four distinct dimensions and Phone audience/code/recovery boundaries. Cyberbullying also has direct source overlap and contradictory action scope; its broad recovery bundle needs a separate decision. Nintendo has narrower source concerns with weaker causal evidence.

For candidate titles in these reviewed inventories, remove “Easiest,” “Harder” and “Most advanced” under KP-P4, including Account and Nintendo. Retaining their learning targets does not retain their instructional ranking. This is a source/principle correction; the review does not claim these suffixes alone caused a production failure.

Across scenarios, keep distinct behavior cases for acknowledgment-as-mastery, observation credited as action, wrong-target/object credit, invented UI facts, unsupported certainty, rejected suggestions versus delivered replies, and unnecessary repetition after a contextual answer. Wording changes alone have not been shown to fix these errors.

This review supersedes the broad privacy draft as the scope decision: only case-grounded changes above should enter the next candidate. No new model experiment ran during this review. The prior 180 simulated sessions do not evaluate these new recommendations. The earlier privacy edge-case plan requires new case labels and coverage before execution.

Independent review checked Account/Nintendo and iTunes/Phone against their complete primary-export subsets. Corrections incorporated: apply ranking-label removal to retained Account/Nintendo titles; keep iTunes source authority distinct from offer verification; explicitly make iTunes KP4 observation-only; bound the unverified “got instantly” image phrase. Coverage validation reconciled all nonempty room IDs and message counts with the live inventory, resolved every full UUID citation, and checked document links. Cyberbullying findings received main-reviewer inspection of all delivered messages and all 12 evidence records, not an independent second review.
