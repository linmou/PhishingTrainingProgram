# Voice refinement: classmate authenticity and restructuring

Intent: connect the second voice-prompt experiment to the local runtime candidate and its measured acceptance limits.

Updated: 2026-12-17. Frozen experiment source baseline: `779b93cef3e20e13a191cf88ad37982508d0560e`; release documentation baseline: `066c05e2`.

The six-iteration experiment did not satisfy all benchmark gates. On 2026-12-17 the owner decided “i2 is good enough, let's just use i2” (specification decision 11). Loop-2 i2 replaces the previously retained i5 candidate, byte-identical to local `raw/i2/freeze.json`, at temperature 0.5, max_tokens 600 and thinking disabled. Its complete system prompts contain 312 Peer, 302 Adult and 144 Guard words. Three invented examples per tutoring voice demonstrate restyling; protective replies receive the configured voice and Guard receives the common policy plus its copy-exact override. Inputs remain draft, guard_mode, instruction and recent_tutor_replies (last two tutor replies).

Accepted i2 risk: meaning preservation 673/720 (93.5%), protective meaning 85/92, Peer classmate voice 218/284 (76.8%), restructured Peer 246/284 and Adult 262/283, voice-pair discrimination 266/281 and length 709/720. Guard outputs are byte-identical. Independent review identified 23 certainty/claim and 19 speech-act findings. This is a knowing owner override of unmet benchmark gates, not a claim that those gates passed. Sealed v3 evaluation is release evidence only; no retuning is authorized.

The existing message-builder inputs, parser and production retry policy remain intact. The experiment harness was repaired after iteration 3 exposed a failure to send format-repair retries; a new integration test verifies the real service retry path. Raw records and the earlier harness version are preserved in the experiment directory.

Historical loop verification: Jest passed 129 suites and 1,464 tests (four suites and 28 tests skipped; one snapshot passed). TypeScript exited 2 with 427 diagnostics, exactly matching the then-HEAD. Current release verification is recorded separately in the [2026-12-17 release record](documentation_update_record_v2026_12_17_tutor_voice_i2_release.md).

Evidence: [report](../../../evals/promptfoo/voice-stage/2026-12-14-voice-iterations-2/report.md), [experiment log](../../../evals/promptfoo/voice-stage/2026-12-14-voice-iterations-2/experiment_log.md), [acceptance](../../../evals/promptfoo/voice-stage/2026-12-14-voice-iterations-2/acceptance.json), and [independent selection review](../../../evals/promptfoo/voice-stage/2026-12-14-voice-iterations-2/independent-selection-review.json).
