# Independent input-label pre-run review

Intent: verify the bounded label-framing intervention preserves the intended execution and evidence controls.

Updated: 2026-12-09. Source baseline: `08efde3`.

## Verdict

**Ready to freeze one six-case candidate screen:18 initial calls, at most36 including repairs.** This review covers PLAN.md, input-screen.cjs, its tests and the reused execution paths. Engine scaffolding and future result interpretation require their own checks. No paid calls were made.

Both mechanical tests passed independently on Node22.12.0. Reversing the two generic line-label substitutions reconstructs every original KP body across all21 source cases, including observation-only points; embedded non-label text remains unchanged. The actual-handler test retains the complete movie inventory and dialogue, executes three mocked votes, reports no classification error and preserves request fidelity.

The adapter builds the attribution-only prompt from the frozen candidate08 source, checks bundle identity against the first experiment source and validates the saved query2 baseline receipts against that bundle and settings. The new frozen artifact list now includes screen-replay.cjs and model-replay.cjs, resolving the initial adapter-drift concern. The existing persistent reservation cap is retained.

## Interpretation limits

The task bodies are byte-preserved, but “Required learner demonstration” strengthens the apparent obligation and can change how the model interprets observation text. PLAN.md explicitly identifies that framing/salience intervention. A result must not be described as semantic equivalence or an isolated causal explanation of previous failures.

Historical query2 is the paired reference; query5 provides observed repeat variability. Neither is a concurrent control. One new exposed-panel repetition cannot establish generalization or reliability. Keep individual-vote failures and missing/invalid outputs visible even if majority judgments improve. This candidate requires no extra structured fields and leaves component adequacy to the LLM; the mechanical tests do not assess semantic accuracy.

The reviewed plan also declares the user-authorized100-worker setting: the six-case queue bounds active work to six cases and up to18 member requests. This differs from the historical two-worker condition, adding a provider load/timing confound. Separate transport failures from semantic results. The run cap remains36 total requests regardless of worker count.

## Reviewed hashes

Paths are relative to the parent experiment directory. Values are file SHA-256.

| Artifact | SHA-256 |
| --- | --- |
| autoscilab-03/PLAN.md | `4760fdce48047eaaeb1ed1c5dbb4848a413a1162916970ccb695e456ba606937` |
| autoscilab-03/input-screen.cjs | `8e626a4e275adfffa03e8b27491a3158b21fb9549eba528289c5cafdb85097bf` |
| autoscilab-03/input-screen.test.cjs | `25df496d89a84797ee66ae7c75b02066fb3bd98ae3df154e208408e4e462a07d` |
| screen-replay.cjs | `938f0e6011f1775b587b8b378b1423fb39fdfd166e8f54cd85ad415f81992ce4` |
| model-replay.cjs | `611e20f4679d83b3467ec92d5a7889d2b4132ef387df5d19c831ca20d2d4a3f5` |
