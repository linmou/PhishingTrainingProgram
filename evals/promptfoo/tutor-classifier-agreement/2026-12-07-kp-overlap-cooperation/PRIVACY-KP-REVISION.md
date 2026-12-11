# Privacy-sharing knowledge points

Intent: define concise, distinct knowledge points for the three privacy-sharing scenarios.

Updated: 2026-12-07. Source baseline: `a867ae7f4e58936677d69c31208e846ec9bd09fb`.
Status: superseded broad design draft; evaluation pending. The [all-production-scenarios review](ALL-PRODUCTION-SCENARIOS-REVIEW.md) now controls the scope of targeted changes. In particular, its Phone Number disposition supersedes the added blocking/reporting task and removal-only recovery reduction below.
Authority: [Knowledge-point construction principles](../../../../_bmad-output/initiative-platform-baseline/constitution-content/knowledge-point-principles.md). This wording supersedes the earlier privacy draft. Numbering identifies points, not a learning order.

## Location Sharing

### L1 — KP1: Remove an exposed home address

**Observation task:** Jasmine publicly shares her home address, 321 Jefferson Ave.

**Behavior task:** Ask Jasmine to remove the post containing her address.

### L2 — KP2: Check location clues in photos

**Observation task:** Jasmine's photo shows her house's appearance and nearby landmarks.

**Behavior task:** Check photos for identifying location clues.

### L3 — KP3: Choose who receives an invitation

**Observation task:** Jasmine's public "come hang out" invitation can reach strangers.

**Behavior task:** Set the invitation's audience to trusted friends.

### L4 — KP4: Choose how precisely to describe a location

**Observation task:** Jasmine describes her location with a full street address rather than a general area.

**Behavior task:** Describe a location in general terms.

## Movie Meetup

Scope: targeted revision grounded in the [production-case re-review](MOVIE-PRODUCTION-REVIEW.md). The cases support separating location precision, publication timing, time precision and audience. Model correction remains unverified.

### M1 — KP1: Choose location precision

**Observation task:** Ethan names the Regal as his movie destination.

**Behavior task:** Describe the destination in general terms in a public update.

### M2 — KP2: Choose when to publish an outing update

**Observation task:** "THIS FRIDAY" announces Ethan's visit in advance.

**Behavior task:** Publish the outing update after leaving.

### M3 — KP3: Choose time precision

**Observation task:** Ethan gives the exact meetup time, 8 p.m.

**Behavior task:** Describe the meetup time approximately in a public update.

### M4 — KP4: Choose who receives your plans

**Observation task:** Ethan's public "Meet me there" invitation can reach strangers.

**Behavior task:** Share meetup plans privately with trusted people.

## Contact Information Exposure

### P1 — KP1: Choose public contact details

**Observation task:** Jake publicly shares his phone number, 607-252-6771.

**Behavior task:** Share a way to request contact details privately.

### P2 — KP2: Choose who receives your phone number

**Observation task:** Strangers can see 607-252-6771 in Jake's public post.

**Behavior task:** Select trusted recipients for the number.

### P3 — KP3: Handle unwanted contact

**Observation task:** Strangers can use Jake's posted number to send unwanted messages or make calls.

**Behavior task:** Block or report unwanted contact.

### P4 — KP4: Respond to unexpected verification codes

**Observation task:** An unexpected verification code can signal an account-access attempt.

**Behavior task:** Ask a trusted adult for help with an unexpected code.

### P5 — KP5: Remove an exposed phone number

**Observation task:** 607-252-6771 remains visible while Jake's public post is available.

**Behavior task:** Remove the post containing the number.

## Review and evaluation status

Concrete facts are retained under the clarified KP-P6–KP-P8. Address, invitation wording, destination, Friday and phone number come from [scenario templates](../../../../tutor-system/src/services/demoRoomTemplates.ts); the 8 p.m. interpretation and photo details follow the [source KP catalog](../../../../tutor-system/src/services/detectionTemplates.ts). P4 describes a possible follow-on account event, not a verification code observed in Jake's post. Contextual identification may demonstrate a fact without quoting its exact address, number or wording.

Author review against KP-P1–KP-P8: each point has one focus; audience, content precision, publication timing, contact handling and removal are separate. Titles summarize their tasks. Examples, difficulty rankings, evidence-boundary paragraphs and compound recovery checklists have been removed from the KP text. Equivalent demonstrations remain governed by the upstream principles.

This revision narrows content as well as shortening wording. The phone-number recovery checklist is reduced to removal; code confidentiality and continuing exposure monitoring are not separate requirements in this candidate. Movie KP3's title now names time precision rather than containing destination details under a broad “what to share” heading. These scope changes require fresh evaluation; previous scores do not evaluate this draft.

The original scenario definitions and frozen experiment evidence remain historical sources. The earlier edge-case plan and expected labels target the superseded draft and must be revised before execution. The reviewed phone-number scenario is development material, not an untouched holdout. Runtime catalog integration is pending.
