# Structured evidence and decision consistency

Intent: repair the remaining false-credit votes without losing the repeated attribution-only majority improvement, while continuing toward correct product progress.

Updated: 2026-12-09. Source baseline: `08efde3`.

## Evidence and question

AutoSciLab01 attribution-only achieved27/27 majority judgments twice, but three of162 individual judgments falsely covered an item. Saved outputs expose two specific contradictions: iTunes labels its answer assent_to_tutor_supplied_answer then credits it; movie either drops its observation task or substitutes a destination risk for the absence-from-home requirement. More requirement wording in the previous experiment did not preserve the gain and did not consistently produce the requested records.

This successor changes the classifier output representation: compact JSON evidence_checks fields before final events, preserving explicit attribution. A second candidate adds an LLM consistency instruction. Coverage remains the classifier's semantic event decision. There is no Edge/SQL derivation of coverage. The actual handler accepts additional top-level keys; it consumes events and validates its existing contract. This experiment independently measures structural evidence-field compliance without changing provider responses, retries, event parsing or scores.

## Conditions and predictions

Public input format=0 is the saved attribution-only result pooled over queries2 and5 from AutoSciLab01, explicitly historical:0/54 majority errors and3/162 individual false credits. It uses zero new calls. Format=1 changes the OUTPUT instruction to require evidence_checks. Format=2 uses exactly the same structured output plus a final decision-consistency instruction. Changed factors are output schema, instruction packaging/length, and for2 consistency wording. Output formatting can affect model attention, so effects are not isolated internal mechanisms.

Three parameter-free models predict individual false-credit rate: null predicts3/162 for all formats; structured-sufficient predicts zero for1 and2; consistency-required predicts3/162 for0/1 and zero for2. These are deliberately discriminating repair predictions, not fitted laws. They can all fail; do not select a winner as proof of a complete explanation.

## Fixed execution and budget

Reuse screen-replay.cjs with the same six full inventories/histories,27 judgments, candidate08 frozen source, qwen3.8-flash temp0/max2400/thinkingoff, three votes and up to two format attempts. Each new candidate is18 initial provider calls, at most36 with repairs. Two candidate queries, maximum72 new calls. Historical reference introduces temporal variation and representation changes; do not call this a simultaneous baseline. Do not reuse old prompt-format adherence as if it were current schema compliance.

AutoSciLab environment has no oracle command: manual observations are measurements from immutable actual-handler reports, not synthetic outcomes. Record historical reference first; fit/acquire determines which candidate is measured next. The measurement importer checks report/receipt hashes and calculates observable rates and schema compliance. All paid calls run through the existing persistent reservation adapter. Actual raw requests/responses and failures remain preserved. No edits to frozen candidates after dispatch. This is a new bounded continuation authorized by the user's request to continue, not a completion claim for the product task.

## Gates and downstream work

Candidate screen:27/27 majority correct, zero individual false credits, zero handler failures, unchanged control correctness; additionally18/18 final responses must structurally provide complete evidence_checks with exact item IDs, declared enum values, component/evidence types, and selected_event matching the actual returned event. Structural inspection checks declared shape/consistency only; it does not decide whether coverage is semantically warranted. Report shape failures separately without rewriting handler decisions or triggering unconfigured repairs. Valid fields do not establish sound semantic component judgments.

If a candidate passes, retain it for a separate full production-regression/ordinary sample and independently labeled new cases, followed by sequential progress and tutor integration checks. No deployment until full gates and repository release workflow pass. A failed small screen returns to evidence-backed repair, not a request for routine user decisions. This bounded record is not permission to spend unlimited calls.

## Reproduction and human review

Freeze each candidate with screen-replay.cjs using `../raw/model-01/frozen.json`, its PATCH.json, this PLAN.md and REVIEW.md; outputs under `../raw/autoscilab-02/structured` or `consistency`. Run with --num-workers2 and generate report.json. Engine workdir is `../raw/autoscilab-02/engine`. Store model source, measurements, predictions, hypotheses and final audit. A human-readable local `../progress-review.html` renders prior results, new results, actual dialogue and remaining gates; it is generated from retained evidence and does not replace the run record.
