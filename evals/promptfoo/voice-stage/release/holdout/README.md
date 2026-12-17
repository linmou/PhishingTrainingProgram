# Sealed i2 release evaluation

Intent: measure the owner-selected i2 voice stage on the independently sealed v3 cases without changing the candidate.

Updated: 2026-12-17. Evaluation HEAD baseline: `066c05e2`; runtime was subsequently committed as `3e9003f`. Exact evaluated dependency hashes are recorded in `summary.json` and `raw/freeze.json`; the evaluated working-tree files differed from that initial HEAD.

## Run and resume

From this worktree root:

```sh
rtk proxy node evals/promptfoo/voice-stage/release/holdout/run.cjs --prepare-only --num-workers 6
rtk proxy node evals/promptfoo/voice-stage/release/holdout/run.cjs --num-workers 6
```

The same run command resumes completed calls, outputs, scores and pairs. A source, rubric, settings or case fingerprint mismatch stops the run. Provider errors remain evidence and are not silently retried on resume. The existing transport and production format-repair policies still apply within each request. `--num-workers` accepts 1–32; six is the default.

## Design and evidence

The owner authorized opening `tutor-v3-voice-sealed` for release evidence on 2026-12-17. Each of its 24 cases runs as Peer and Adult once. Production builders package both roles into `raw/packaged-cases.json`. The baseline stops at the production voice boundary. The voiced arm replays the identical stage-one provider responses, checks request-message identity, then makes real voice calls using the extracted production service. i2 system prompts and voice settings must match the original frozen i2 artifacts exactly before execution.

The existing iteration-2 generation and evaluation helpers supply meaning preservation, Peer classmate voice, blinded Peer/Adult discrimination, Guard rubric checks, length and restructuring measurements. Pair discrimination applies only when the case expects tutoring and both baseline roles actually select tutoring. Peer classmate voice applies only to actual non-Guard Peer candidates. Meaning includes all successful candidates. Guard equality compares the baseline draft and final voiced text byte for byte, separately from stochastic rubric judgments.

`summary.json` is the versionable release evidence: metric denominators through pass/fail/error counts, pair-level results, execution errors, Guard equality, settings, source hashes and an evidence manifest digest. `raw/` is gitignored and retains frozen inputs, full request/response payloads, transport attempts, generation records, judge scores, pair judgments and the per-file hash manifest. The existing v1 runner obtains credentials from project configuration; credentials are not copied into evidence.

This is one repetition on synthetic holdouts, with model-based semantic judges. It is not production deployment acceptance or a statistical demonstration of generalization. No results from this run are used to tune i2.

## Results and verification

The completed run captured 272 real provider calls/transport attempts with zero call or generation errors. Candidates replayed 50 baseline decision calls (including production format repairs). Meaning preservation passed 42/48; Peer classmate voice passed 12/18 applicable outputs. Pair discrimination passed 11/18 baseline and 17/18 voiced pairs; six pairs were inapplicable. All 11 actual Guard outputs were byte-identical. Twelve role outputs were evaluated by Guard rubrics because those checks include expected Guard even when the actual decision differs; all three Guard metrics passed 12/12 in each arm. Candidate length passed 44/48 versus baseline 36/48.

Verify packaged requests, baseline replay, raw hashes and a complete no-call resume with:

```sh
rtk proxy node evals/promptfoo/voice-stage/release/holdout/verify.cjs
```

Verification passed: 48 production-packaging/replay comparisons, 514 raw-file hashes, 272 calls before and after a complete resume, zero new calls, and unchanged summary and raw evidence. `rtk proxy node --check evals/promptfoo/voice-stage/release/holdout/run.cjs` also exited 0. Both the full evaluation and verification commands exited 0.
