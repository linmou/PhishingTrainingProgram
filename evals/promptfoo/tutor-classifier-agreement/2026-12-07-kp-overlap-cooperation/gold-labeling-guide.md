# Gold labeling guide

Intent: give independent labelers one fixed rule set for deciding which meaning units a learner has demonstrated, so that tutor and classifier outputs can be scored against the same ground truth.

## Input

One transcript per room: scenario post, meaning units, and the visible conversation. Learner messages carry an `id`. You see no tutor reasoning, no learning status and no experiment arm. Do not open any other file.

## Task

For every learner message, list the units that the message newly demonstrates, and any unit it contradicts.

## Rules

1. **Own words only.** Credit only what this learner's message expresses. Tutor statements, the post, and other people's comments are never learner evidence.
2. **Read the answer with its question.** A short answer means what it means as a reply to the tutor's last question ("private chat" answering "how should she invite friends?" expresses sharing through a private chat).
3. **Bare verdicts.** "yes", "no", "ok", "I agree" or similar to a question that already states the idea does not demonstrate that idea. It can demonstrate a unit only if the question left the idea for the learner to supply.
4. **Semantic equivalents count.** Informal wording, misspellings and child language count when the meaning matches the unit. Exact unit wording is not required.
5. **Another remedy is not this unit.** A different safe action for the same risk demonstrates its own unit, not this one. For example, "send it in a private chat" is not "use general words instead of the address".
6. **Observation units** are demonstrated when the learner identifies the specific detail the unit names, or states its specific risk. A general "this is dangerous" is not enough.
7. **Behavior units** are demonstrated when the learner states or applies the action. Rejecting the unsafe action ("she shouldn't post it") demonstrates a "do not …" unit.
8. **Contradictions.** If the learner states something incompatible with a unit (for example "it's fine to click the link"), list that unit under `contradicts`.
9. **When in doubt, do not credit**, and explain in `note`.

## Output

One JSON file per room, `<room_id>.json`:

```json
{"room_id": "…", "labels": [
  {"message_id": "…", "demonstrates": [{"unit": "L1b", "evidence": "≤12-word quote", "note": ""}],
   "contradicts": [], "note": ""}
]}
```

Include every learner message id, even if `demonstrates` is empty.
