# Voice prompt refinement

Intent: record the selected voice prompt, its development evidence, and the remaining limitations.

Updated: 2026-12-17. Historical execution: 2026-12-14 (America/New_York; timestamps are 2026-12-15 UTC). Branch: `feat/tutor-voice-stage`. Experiment source baseline: `c6bb5ffa39b591e951335cfa3abed86b5ac0bc6d`; release documentation baseline: `066c05e2`.

Superseded: owner decision 10 rejected this loop's copy-editing result. On 2026-12-17 decision 11 selected **second-loop i2**, temperature 0.5, with the same builder inputs and retries, protective restyling and Guard copy-exact instructions. Its measured residual risk and owner override are recorded in the [second-loop record](documentation_update_record_v2026_12_15_tutor_voice_refinement_2.md). The evidence below describes the earlier experiment only.

## Selected candidate

Iteration 6 was this loop's selected local candidate. It limits rewriting to negative contractions, conversational connectors, punctuation, and intact positive acknowledgment placement when the credited action is explicit. Corrective and reference-dependent clauses retain their position. Guard and protective drafts receive a copy-exact instruction; every turn still makes the voice call. The prompt instruction is not perfectly obeyed: all 153 actual Guard outputs were byte-identical, while 29 of 92 protective outputs changed punctuation or contractions with safety content preserved.

Full system prompts: Peer 301 words, Adult 270, Guard 206. Voice temperature is 0.5, the lowest allowed setting; it met the diversity targets, so no 0.8 comparison was needed. The decision stage remains at 0.3. The existing builder signature, parser, retry policy and input fields are retained.

Runtime SHA-256:

- `src/services/prompts/tutorVoicePrompt.ts`: `f55acbfe47ac65141e92b4085f2059b7f27672619a154e47b7d5dd8fce7d7515`
- `src/services/aiService.ts`: `2ee5da645afd5d559c9ec9f3fb2c1c9f9beb6e009b78f85668ee52a7f14bb522`

## Evidence

The [full report](../../../evals/promptfoo/voice-stage/2026-12-14-voice-iterations/report.md) includes all six iterations, complete final prompts, unchanged baseline hashes, failure categories, judge disagreements and raw evidence locations. Each iteration reused the same 720 candidate-2 drafts from 120 exposed cases, both voices and three repetitions. These are real `qwen3.8-flash` voice calls judged by frozen `deepseek-v4.1-flash` rubrics at temperature 0.

Selected result: meaning preservation 719/720; expected Guard 150/150 and protective 84/84 (actual Guard 153/153 and protective 92/92); voice discrimination 265/281. Peer casual-marker share is 229/285, with the largest first word at 29/285; Adult starts with “You” in 5/285. Length passes 698/720 versus 612/720 baseline. Expected Guard tone/dignity remain 150/150 and disruption correction 148/150; actual Guard tone/dignity remain 153/153 and disruption correction 151/153.

One retained meaning failure drops “But first” from a link-inspection instruction. The same imperative and question remain, but the sequencing detail is lost. Independent review found no remaining confirmed certainty/claim, speech-act conversion, actor/honesty or dropped safety-stop failure. All reported rubric scores remain unchanged. Internal casual connectors can still repeat; aggregate opening diversity does not establish naturalness across a new live conversation.

## Verification and documentation

From `tutor-system/`, `npx tsc --noEmit -p .` exits 2 with 427 diagnostics, exactly matching HEAD with zero additions/removals under a read-only compiler-host comparison. The requested `OAI_MODEL=qwen3.8-flash CI=true npm test -- --watchAll=false src/services src/__tests__ src/contexts --silent` passes 129 suites and 1,464 tests; 4 suites/28 tests are skipped and one snapshot passes. Three numeric temperature assertions in two existing service tests were updated from 0.8 to 0.5. The inherited harness passes production request parity, retry/repair, provider-error and progress-injection checks.

The response contract now documents 0.5 and links the evidence. The specification records the owner's refinement temperature allowance without changing its behavior requirements. This record covers local refinement and development evaluation; it is not a production-release record.
