# Stateful progress regression plan

Intent: check learner-specific semantic credit over successive turns, using complete revised inventories and the production progress reducer.

Updated: 2026-12-08. Status: authored; independent review and execution pending.

## Evidence and eligibility

`stateful-cases.json` contains four scripted synthetic sequences, 13 evaluated learner turns and 20 total messages. None is an observed human or production conversation. The sequences use the complete five-point Contact Information Exposure inventory or four-point Movie Meetup Social Engineering inventory; each configured text is copied verbatim from the approved revision candidate.

The author read repository guidance, knowledge-point construction principles, the revised inventory and the production transition reducer. A broad locator search inadvertently returned `learningAnalysisPrompt.ts` lines 27–29 and 32, exposing contradiction, transfer and repair priority. No prompt file was opened and no model outputs were inspected. Consequently these are independently authored stateful regression cases, not pristine prompt-blind holdouts. Their exact content must remain separate from current candidate tuning until the candidate is frozen. A fresh author restricted to explicit input paths is needed for an untouched holdout.

## Coverage

| Sequence | Turns | Target behavior |
| --- | ---: | --- |
| stateful-01 | 3 | Earlier learner observation plus current intended recovery actions completes the whole point; later acknowledgement preserves progress. |
| stateful-02 | 2 | Tutor and peer answers cannot establish the assessed learner's understanding; their own complete answer can. |
| stateful-03 | 4 | Completion, direct contradiction, same-context repair to partial, then later complete demonstration. |
| stateful-04 | 4 | All four movie dimensions complete separately from positive evidence without granting adjacent dimensions early. |

Every turn specifies an event for every inventory item, the expected complete progress state, supporting learner message IDs and a semantic rationale. Some early contributions legitimately support several distinct points; the gold preserves that evidence rather than forcing one-point-only answers. Intended actions count as positive demonstrations; actions do not have to be physically executed.

## Review and execution

1. Independently review the gold against every requirement of the exact configured point. Check contextual evidence, actor identity, incidental support for adjacent points and the reducer's event eligibility. Record corrections and freeze a manifest hash before execution.
2. Freeze the candidate prompt and model configuration before revealing these cases to its author. Record candidate commit, prompt hash, inventory hash, model, provider, inference parameters and run identity.
3. Run each sequence from its declared initial state. Supply the full inventory, attributed visible messages and actual reduced prior state. Retain complete inputs and raw outputs, parsed events, source IDs, errors and post-event states. Keep semantic event agreement separate from resulting state agreement.
4. Use the unchanged `applyLearningEvent` production reducer for each classified event. A wrong event remains a classification failure even when the reducer leaves the state unchanged. Missing events and explicit `no_change` normalize to unchanged progress; earlier evidence alone must not be replayed.
5. Report per-turn event and status results across all four sequences. A failed turn does not justify silently resetting to expected progress. If later gold diverges because of the failure, report that cascade; optionally run a separately labeled expected-state diagnostic.

The independent review must judge meaning, not phrase matching. No regex or exact-answer test should decide semantic correctness. Structural checks may validate JSON, inventory identity, source attribution, complete item coverage and legal progress pairs. These files do not contain an execution harness or model results.

## Scope and limitations

The changed evaluation factors are stateful context, multiple attributed speakers, cumulative observation/action evidence, contradiction/repair, and adjacent-dimension separation. Inventory wording and production transitions remain the referenced inputs. This small regression set covers two scenarios and no assessment-pass/fail or spontaneous-transfer journey. Passing it would demonstrate these scripted cases only; it would not establish accuracy across all production scenarios or real learner conversations.

The main agent owns candidate freezing, independent review, execution and any subsequent production acceptance. This author owns only these two evaluation artifacts.
