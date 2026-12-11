# Constitution governance, scope and generous credit

Intent: record the owner's 2026-12-11 rulings on constitution governance and scope, and where the generous-credit rule and its grounding were placed.

Date: 2026-12-11. Source baseline: `6feeb0ad` (branch `exp/kp-v3-2x2`).

Owner rulings:

- **Governance:** humans draft constitution changes and AI only polishes them. AI drafts only in an emergency, and the human review must give reasons; a bare "approve" is not a review. Constitutions hold general principles only; feature rules, credit rules and LLM orchestration belong in specifications and rubrics. Conditional priority rules in the product constitution may include details and examples.
- **Scope:** the tutoring constitution covers the LLM tutor and learning tracing, because teachers need learning progress to be transparent and observable.
- **Evidence and credit rules** are AI behavior. They do not belong in the KP constitution or in evaluation documents.
- **Learning coverage across rooms:** learners take several rooms and the KPs are connected, so coverage is the easier goal and design effort goes to avoiding repetition. The analyzer therefore credits basic KPs generously.

Changed:
- `_bmad-output/initiative-platform-baseline/constitution-content/knowledge-point-principles.md` renamed to `knowledge-point-constitution.md`; links in the product constitution, PRD, initiative index, `tutor-system/docs/README.md` and the tutor specification updated. Experiment files under `evals/` keep the old path because several are hash-pinned.
- All three constitutions: a governance comment at the top. The product constitution's also states the priority-rule exception.
- Knowledge-point constitution: the Evidence rules section is removed; the credit-rules line now points to the AI behavior specifications; decisions 8 and 9 recorded.
- Tutoring constitution 1.1 → 1.2: scope paragraph widened to learning tracing; decision record row added. No principle, constraint or rule changed. The product constitution's children table records the scope.
- PRD: §1 states that each learner works through several phishing and privacy rooms; §11 records the coverage decision with the owner's reasons, grounding P1/P5 and the accepted P4 tension.
- `tutor-system/docs/ai-behaviors/tutor-behavior-specification.md`: evidence rules 1–5 moved here; rule 5 widened to generous credit with examples from the owner's sessions; a grounding paragraph cites the PRD decision, P1/P5/P4 and tutoring constitution 1.2; TA02's stale "parts joined by 'and' are each required" replaced; constitution pin updated to 1.2.
- `tutor-system/docs/ai-behaviors/tutor-behavior-evaluation-plan.md`: constitution pin updated to 1.2.
- Tutor specification T02: the owner narrowed the 2026-11-15 "history governs" decision to one direction. The history may reopen a Covered point; only the analyzer closes an open point; the tutor does not wrap up while any point is open. Cause recorded: session 6807dbbc.
- `evals/promptfoo/tutor-classifier-agreement/2026-12-10-kp-v3-2x2/gold-labeling-guide-v3.3.md`: new v3.3 classifier gold-label rules 15–18 and anchors from the owner's sessions, in a separate file because the v3.2 guide's hash is pinned.
- The experiment tutor prompt no longer says "never split one task across several questions": that was the agent's own inference, rejected by the owner as too strict.
- Deleted the AI-drafted proposal `tutor-system/docs/ai-behaviors/constitution-proposal-2026-12-10-generous-credit.md`, never adopted.

Not changed:
- Production runtime prompts and code. The generous classifier and the gate-note position exist only as experiment configuration (`aligned-generous-v33`, `gate_note`) on this branch.
- Tutor-specification rules for questions that contain their answer, the wrap-up gate and the tutor following the recorded state: still to be specified.
- A tutor fatigue limit (at most one application question after an explanation) was agreed, then withdrawn: the owner limited this work to aligning specs with the latest prompts, and no prompt implements it. Existing anti-repetition rules (T02, T02.1, T02.2) are unchanged.
- Tutor rubrics: `evals/promptfoo/rubrics/v1` is a frozen, hash-pinned registry (v1.4), so `learning_state_target.md` was not edited. Checking wrap-up against the recorded state needs a new registry version with calibration.
- Loop-2 results are still scored against the stricter v3.2 standard.
- Independent grounding review of the moved and widened evidence rules is pending.
