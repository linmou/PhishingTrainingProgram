# Independent H7 scorer audit

Intent: validate paired scoring and failure accounting without changing frozen generation artifacts or judging response semantics.

Updated: 2026-12-08. Status: mechanical scorer clear for independently frozen judgments. Reviewer: delegated `stateful_review` agent.

Reviewed `tutor-prompt-score.cjs`, its tests and the shared `tutor-score.cjs`. The wrapper requires exactly 114 blind UUIDs and key entries, 19 context groups, 126 planned slots including 12 reconstruction gaps, and 57 matched generated pairs. Shared checks enforce exact UUID/group/job membership, distinct planned slots, consistent applicability within each context, exact metric inventory and explicit valid metric statuses. Unknown or duplicate IDs and malformed applicability/status fields fail validation rather than receiving scores.

The CLI requires the independently frozen judgment SHA-256, verifies the frozen manifest fingerprint, matches each key slot to a frozen job and validated receipt, and compares receipt response/error with the blind row. It writes `scored.json` exclusively, so an existing result is not overwritten. Per-repetition, arm, pooled and paired summaries retain valid, invalid and unresolved outcomes separately. Reconstruction-gap applicability stays unknown. Incomplete generation fails explicitly rather than producing a partial H7 score.

Two findings were repaired in the separate wrapper. First, an applicable judge `error` on a valid response originally escaped the missing-only unresolved check and could incorrectly permit H7 support. The wrapper now blocks support unless every applicable generated metric is pass/fail. Second, grouped response error metadata now must equal the blind input error, closing a validity-context mismatch. Invalid targets cannot receive semantic pass/fail, and target failures prevent H7 support.

The first actual integration attempt exposed a source-reference mismatch: the independent judge correctly recorded the reviewed `review-groups.json` byte hash, while the shared scorer expects its underlying `blind.json` hash. The final wrapper now verifies both links separately before scoring: judgment source equals the SHA-256 of the actual group-package bytes; group source equals the SHA-256 of the actual blind-package bytes. Only after those checks does it pass a shallow in-memory judgment copy with the verified parent blind hash to the shared scorer. Original judgment bytes and source identity remain unchanged. The result records both verified hashes and the translation explicitly, alongside all input file hashes.

Ten mocked structural tests passed independently on the final wrapper. The new integration regression computes distinct serialized group/blind byte hashes, verifies the two-link join, confirms the original judgment object is unchanged and rejects a changed group byte hash. Existing source-mismatch checks reject a broken group-to-blind link. The CLI obtains both hashes directly from the same file bytes it parses, rather than accepting caller-supplied artifact hashes. This resolves the adapter contract without weakening provenance validation or modifying the shared scorer.

H7 support requires more paired continuation gains than losses, zero credit regressions, zero consolidation regressions, valid target outputs throughout and resolved applicable semantics. A tie or unresolved judgment is not support. This mechanical check accepts the independent judge's semantic decisions; it does not validate those decisions or establish production acceptance.

Reviewed SHA-256 identities:

| Artifact | Hash |
| --- | --- |
| tutor-prompt-score.cjs | `de11ff5602feed6f54823edc8b6e097ef90d33107429d2b17306e4449d4affdf` |
| tutor-prompt-score.test.cjs | `91089d66bb48d2810852adbe0b543d299c159e023adad5343c1a77bc2d41a411` |
| tutor-score.cjs | `429a27bb5b06c933ef08a0ff9faabde7e7952679ad07add3cf95f58170696822` |

No real target calls, judgment generation or actual-result scoring occurred in this audit. Existing frozen generation review and artifacts remain unchanged. The final wrapper is clear for the owner's write-once scoring invocation against the independently frozen judgments; unresolved semantic items remain unresolved.
