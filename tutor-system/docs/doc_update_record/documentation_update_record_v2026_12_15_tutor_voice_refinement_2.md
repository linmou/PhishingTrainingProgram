# Voice refinement: classmate authenticity and restructuring

Intent: connect the second voice-prompt experiment to the local runtime candidate and its measured acceptance limits.

Updated: 2026-12-15. Source baseline: `779b93cef3e20e13a191cf88ad37982508d0560e`. Changes remain uncommitted because the sandbox cannot write the shared Git worktree index.

The six-iteration experiment did not satisfy all owner acceptance gates. The retained candidate is iteration 5 at temperature 0.5; this is a failed candidate for inspection, not an accepted release. Its complete system prompts contain 365 Peer, 325 Adult and 40 Guard words. Three invented examples per tutoring voice demonstrate restyling; protective replies receive the configured voice and Guard uses a separate copy-exact prompt.

On the complete development set, meaning preservation is 713/720, including 92/92 actual protective replies and 153/153 actual Guard replies. All Guard outputs match their drafts byte for byte. Peer classmate voice is 136/284 (47.9%), below 85%; Peer restructuring is 120/284 (42.3%), below 50%. The independent review still found certainty/claim, speech-act and honesty failures. The owner's concern about surface editing remains unresolved. Temperature 0.8 improved these Peer metrics slightly but did not pass either gate and reduced meaning preservation.

The existing message-builder inputs, parser and production retry policy remain intact. The experiment harness was repaired after iteration 3 exposed a failure to send format-repair retries; a new integration test verifies the real service retry path. Raw records and the earlier harness version are preserved in the experiment directory.

The final requested Jest run passes 129 suites and 1,464 tests (four suites and 28 tests skipped; one snapshot passes). The requested TypeScript command exits 2 with 427 diagnostics, exactly matching HEAD, with no new or removed diagnostics. Existing application tests required no further edits in this loop.

Evidence: [report](../../../evals/promptfoo/voice-stage/2026-12-14-voice-iterations-2/report.md), [experiment log](../../../evals/promptfoo/voice-stage/2026-12-14-voice-iterations-2/experiment_log.md), [acceptance](../../../evals/promptfoo/voice-stage/2026-12-14-voice-iterations-2/acceptance.json), and [independent selection review](../../../evals/promptfoo/voice-stage/2026-12-14-voice-iterations-2/independent-selection-review.json).
