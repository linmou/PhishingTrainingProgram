# Candidate 09: concise output evidence

Intent: test whether the selected PR132 prompt's verbose evidence mapping causes invalid responses in full-inventory calls.

Updated: 2026-12-08. Parent runtime: `34877bdc745f5623c984decbb1b53a2d5f1659d6` (PR132 candidate08). Status: proposed, independent review pending.

## Observed trigger

Comparison01 has candidate responses with earlier-message IDs in event evidence, invalid item IDs and a truncated self-revising explanation. The baseline produces valid final responses throughout. Preserve all original receipts and the separately corrected reference scores.

## Single changed factor

Replace only the final output-instruction paragraph. Keep semantic evidence rules, contrast examples, event selection, actual provider settings, response schema, evidence-message builder and three-vote policy fixed. This tests an output instruction simplification; it does not yet address all observed semantic errors. No case wording or expected answer is inserted into the prompt.

Proposed replacement:

> Give one concise conclusion, not a transcript of your assessment. Overall explanation: at most 45 words. Event explanation: at most 25 words, stating the demonstrated requirement or the requirement still missing. Do not output a component-by-component checklist, intermediate alternatives or repeated revisions. For every event, evidence_message_id must equal the input's evidence_message_id, and evidence_quote must occur in the current learner message. Earlier same-learner evidence may support your judgment, but its message IDs and quotations must not replace the current event evidence. Omit items not supported by the current message. If no event applies, use events: [] rather than a no_event event. Return only the required JSON fields. The examples below abbreviate targets; judge the actual area_text.

## Comparison and decision

Run the same 21 cases with the separately adjudicated movie label, three repetitions per arm, unchanged qwen3.5-flash production settings. Baseline is PR132 candidate08; candidate is this paragraph replacement. Freeze both exact prompts and all inputs. Report original-production and candidate08 historical results separately rather than pooling incomparable arms.

Primary hypothesis: fewer invalid/truncated final handler responses without an increase in false coverage or loss of correct positive-control decisions. Reject promotion if invalid responses persist, false coverage increases, or positive controls regress. Full diagnostic gates from PLAN.md remain in force; even an improved format result is not semantic or product acceptance.

Required follow-up remains contextual equivalence, relevant prior learner evidence, correct object matching, sequential progress and normal tutor behavior. Do not change this candidate mid-run or reinterpret observed failures as passes.
