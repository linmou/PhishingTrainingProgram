# Candidate 09 independent refinement audit

Intent: check whether the proposed output-paragraph change is grounded, compatible with the actual handler, and ready for the bounded comparison.

Updated: 2026-12-08. Auditor: independent `candidate09_review` agent. Candidate author: root agent. Verdict: **clear** for the exact proposed candidate below, as a diagnostic experiment. This is not a behavior-acceptance or release verdict.

## Exact candidate and inspected evidence

The audited candidate replaces only the final output paragraph of `TRANSFER_ANALYSIS_SYSTEM_PROMPT` with the quoted paragraph in `CANDIDATE-09.md`. The runtime file had not yet been modified during this audit. Hashes were computed from the prospective source assembled in memory; the prefix and suffix around that paragraph were identical.

- Candidate08 system-prompt declaration SHA-256: `618e4cbe17bb42d237201f90078e2d73b500a02a0efac8da2edff2d15877a2fd`.
- Candidate09 system-prompt declaration SHA-256: `c6674bb65caa0d924b2406b2cc28ee7a3e800cf0be996c5489c6e3692848c5d7`.
- Candidate09 complete prospective `learningAnalysisPrompt.ts` SHA-256: `465ce8e6bd6ac2f6acbc0b40ae57266dd040e4f75c07fb3048cbb9dcaf9af895`.
- Declaration hashes include `export const TRANSFER_ANALYSIS_SYSTEM_PROMPT =` through its closing semicolon, matching the earlier review convention.
- Corrected `raw/cases-v2.json` SHA-256: `c8a6b2bca20c06d95260a4ff2d48831d44c9835307284612b577adcbd603cd3d`.

Inspected repository/application instructions, the evaluation contract, adopted knowledge-point principles, `PLAN.md`, `CANDIDATE-09.md`, `REFERENCE-CORRECTION.md`, earlier `REVIEW.md`, `replay.cjs`, the runtime prompt/builders, and the actual validation block in `assessment-api/index.ts`. Inspected comparison01's frozen settings, corrected report, and all failed final candidate receipts with their audit response endings. Compared original and corrected cases through the actual `scopeFor` builder.

## Findings

1. **Observed failure supports this bounded hypothesis.** Comparison01 has ten failed final candidate executions across its 63 executions; the baseline has none. Receipts include earlier-message evidence in `account-sender-check` and `movie-publish-afterwards`, invalid `no_event` events, and repair responses ending with `finish_reason: length` during repeated reconsideration. These observations justify testing output simplification; they do not establish that verbose instructions caused every invalid item ID or every semantic error.
2. **The replacement matches the real contract.** The handler requires an input item ID, the current message ID, a nonempty contiguous quote in the current message, a supported event kind, and nonempty explanations. The retained preceding paragraph specifies exact contiguous quotes and copying item IDs; the replacement reinforces the current-message anchor and empty-array representation. It does not alter the parser, repair policy, vote policy, or schema. The 45-word summary and 25-word event limit are prompt instructions, not newly enforced parser checks.
3. **Combined-builder compatibility is intact.** All four exact `.replace` selector strings occur before the replaced paragraph and remain unchanged. The combined builder still switches to all items, per-item eligibility, zero-or-one event per item, and the selected item's ID.
4. **Earlier and contextual evidence remain allowed.** The unchanged assessment rules explicitly combine same-learner history with relevant current evidence, reject other learners, accept concise contextual answers, and preserve actual requirement boundaries. The replacement explicitly permits earlier same-learner support while keeping event anchors current. Removing the requirement to print message/user IDs and component checklists changes the explanation format; it does not remove the ownership checks or component judgments. The sentence about omitting unsupported items must be read with those retained rules, including the cross-message completion example. Its actual effect remains an empirical question for positive controls and later sequential tests.
5. **No evaluation-answer shortcut was identified.** The changed text contains no case IDs, gold lookup, scenario-specific exception, or answer keyword. The output limits and exact evidence fields derive from a general formatting hypothesis and the existing contract. Teaching examples and semantic contrasts remain unchanged. There is no demonstrated generalization gain yet.
6. **The corrected reference preserves the experimental inputs.** All 21 original and v2 cases produce identical model scopes. Only `movie-publish-afterwards.expected` changes. The source-based correction remains separately documented, and the fixed positive-control membership remains visible.

## Execution boundary

Run candidate08 versus the exact candidate09 snapshot on the corrected 21-case set, with three fresh repetitions per arm. Preserve qwen3.5-flash, temperature 0, max_tokens 2400, thinking disabled, JSON format, three internal handler trials, two format attempts, and the unchanged transport policy. The existing request has no seed field; preserve that omission and record it. Freeze the actual edited candidate and verify the hashes above before calls; a different candidate needs updated review.

The original strict diagnostic gates remain: three-repetition ensemble macro-F1 strictly greater than 0.90 in the declared partition; zero false covered in final handler results; no baseline-correct positive-control regression; and no missing or invalid final outputs. Keep every failure in its denominator and report matched per-repetition, pooled, two-member and three-member results. A mere reduction in invalid outputs does not pass those gates. Also disclose any macro-F1 decline against candidate08: existing-metric non-regression remains required for eventual acceptance even though the diagnostic reporter does not independently gate that comparison.

These exposed production cases cannot establish unseen-holdout performance, complete sequential progress, normal tutor correctness, or hosted persistence. Retain those requirements and the missing movie covered positive control as open coverage. This audit made no model calls and changed no runtime code; the checks above were local artifact inspection and deterministic input/hash comparisons.
