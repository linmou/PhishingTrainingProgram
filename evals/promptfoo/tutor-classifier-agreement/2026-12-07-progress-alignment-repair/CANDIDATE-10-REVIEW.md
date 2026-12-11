# Candidate 10 independent audit

Intent: review the proposed semantic refinement against its evidence and unchanged progress contract.

Updated: 2026-12-08. Auditor: independent `candidate09_review` agent. Verdict: **clear** for the revised candidate's bounded diagnostic. Both initial findings below are resolved.

Reviewed `CANDIDATE-10.md`, candidate08 source at `34877bdc745f5623c984decbb1b53a2d5f1659d6`, current candidate09 source, the evaluation contract, PLAN, corrected cases, comparison01 receipts and comparison02 report/receipts. The revised prospective source, with the two quoted paragraphs joined by one newline, hashes to `4e8e103fc873422fef67d91608eb6e8aecc4e470e394093bfb0d07f6c55f3e3a`; its system-prompt declaration hashes to `d280c415dd75cb7fb3a0d45673fcef2f80ad9d342c89fb3668493e600ad33234`. Verify those hashes after application and before calls. The initially reviewed source hash was `d9fffceb925f98cf571e25aefe29569588154549a8da7d3669aee31770f4148b` and was not cleared.

## Resolved findings

1. The initial imperative to interpret the message as a reply risked confusing an actual clarification question with a demonstrated answer. The revised paragraph says to interpret it in relation to the preceding question, explicitly distinguish an answer from clarification, and retain noncredit for a vague intention or question about how to perform an action. Resolved.
2. The initial “earns partial credit” risked granting another event on an already-partial item. The revision calls this partial evidence and defers event selection to EVENT SELECTION. This preserves the status-dependent transition rules. Resolved.

## Grounding and compatibility

The proposed rule families follow the existing requirements: contextual meaning and equivalent demonstration, learner-owned history, item-specific completeness, and correct target/object matching. No case IDs, answer keywords, changed labels or case-specific exception appear in the replacement. The phone receipt names a completed observation yet emits partial credit; the photo receipt misreads an answer as a question; the invitation receipt overlooks prior learner evidence. In comparison02's candidate08 `movie-private-remedy` receipt, the model explicitly uses “find out where i live” to satisfy recognition that a public invitation reaches strangers. The object-matching rule addresses that observed substitution.

Returning to candidate08 restores its output mapping; this candidate is not cumulative with candidate09. The proposed replacement leaves examples, schema, all four combined-builder selectors, ownership rules and event selection intact. The fixed cases, three repetitions, production settings and original strict gates are appropriate for a further exposed diagnostic. Generalization, sequential progress and tutor acceptance remain unestablished. No model calls or runtime edits were made by this audit.
