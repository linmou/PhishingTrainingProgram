# Gold labeling and scoring guide v3.4 (within-KP shallow-to-deep entailment)

Intent: preserve atomic learner meaning-unit labeling while scoring KP completion under the owner's 2026-12-12 within-KP hierarchy rule (`Observation < Understanding < Behavior`).

Updated: 2026-12-12. Base: `gold-labeling-guide-v3.md` (rules 1–14) + `gold-labeling-guide-v3.3.md` (rules 15–18). Authority: KP evidence rule 6 in `tutor-system/docs/ai-behaviors/tutor-behavior-specification.md`.

## Labeling rules (unchanged atomic units + generic-verdict boundary)

Blind labelers still label atomic meaning units per learner message using rules 1–18 (generous within-unit credit, echo counts, bare agreement / yes-no demonstrate nothing, question context supplies the referent for short substantive answers, contradictions recorded explicitly).
- **Rule 19 (Generic verdict ≠ Understanding):** A bare generic verdict (`"looks fake"`, `"looks weird"`, `"sus"`, `"scam"`, `"sketchy"`) without stating the KP's specific Understanding reason (e.g., fear/panic pressure, unfamiliar/misspelled sender, vague account, unofficial/non-company domain, hidden short-link destination) NEVER demonstrates an Understanding unit, because the learner may be guessing. If the learner also names a visible cue (`"the red warning thing looks fake"`, `"the link looks weird"`), tag only the Observation unit (if one exists for that cue), not the Understanding unit.

## Deterministic KP outcome rule (`v3.4` within-KP hierarchy)

Each KP contains 1 to 3 task groups ordered from shallow to deep:
- Rank 0: `observation`
- Rank 1: `understanding`
- Rank 2: `behavior`

Given the learner's cumulative demonstrated unit set `shown` and active (unrepaired) contradicted unit set `contradicted`:
1. **Active contradiction check:** If any unit belonging to any task of this KP is currently in `contradicted`, the KP is NOT `covered` (it is `needs_review` if previously partial/covered, else `pending`).
2. **Within-KP downward entailment:** A task group at rank `r` is **satisfied** iff:
   - at least one of its `any_of` units is in `shown`, **OR**
   - at least one deeper task group (`rank > r`) **in the same KP** has a unit in `shown`.
3. **KP state:**
   - `covered`: every task group in the KP is satisfied (equivalently, the deepest configured task group of the KP is satisfied, with no active contradiction).
   - `partially_covered`: at least one shallower task group is satisfied, while a deeper configured task group in the same KP is still unmet.
   - `pending`: no task group in the KP is satisfied.

## Key implications

- **Account Security KP4** (`Obs < Und`): demonstrating `A4u` (domain is not official / does not belong to a real social media company — NOT a bare `"looks weird"` or `"looks fake"`) covers KP4 without requiring the learner to re-quote `testdrive.info` (`A4o2`).
- **Account Security KP5** (`Und < Beh`): demonstrating any safe official checking behavior (`A5b_*`) covers KP5 without requiring a separate prose restatement of `A5u`.
- **Movie Meetup KP1–KP4 & Location Sharing KP1–KP4** (`Obs [< Und] < Beh`): demonstrating the KP's configured positive safe Behavior (e.g., `"post after leaving"`, `"describe the area vaguely"`, `"share privately"`, `"take the post down"`) covers that KP without dragging the learner backward to parrot `"Regal"`, `"THIS FRIDAY"`, or `"321 Jefferson Ave"`.
- **Account Security KP1–KP3**:
  - Under `kp-v3` (3 tasks: `Obs < Und < Beh`), `Beh` is still the deepest task (`Stay calm`, `Check sender carefully`, `Ask which account`), so `Und` satisfies `Obs` (`partially_covered`), and `Beh` satisfies `Obs + Und` (`covered`).
  - Under `cleaned-8t` (2 tasks: `Obs < Und`), `Und` is the deepest task, so `Und` immediately satisfies `Obs` and covers the KP.
- **What never changes:**
  - Shallow never satisfies deep (`Obs ⇏ Und/Beh`, `Und ⇏ Beh`).
  - Cross-KP never entails (`KP5 Beh` never covers `KP1–KP4`; generic `"keep it private"` never covers `"describe location vaguely"`).
  - Bare agreement / yes-no (`"ok"`, `"no"`, `"not at all"`) demonstrates no unit.
