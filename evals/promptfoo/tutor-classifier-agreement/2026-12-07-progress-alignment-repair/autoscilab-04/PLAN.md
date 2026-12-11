# Consistency instruction without structured-output burden

Intent: test a semantic consistency instruction package while preserving the strongest plain attribution prompt and its output contract.

Updated: 2026-12-09. Source baseline: `b5e5efb`.

Structured output with consistency in02 failed, confounding the extra consistency instruction with output representation and lengthy records.03 changed generic task labels but retained one movie false-credit vote and introduced a photo evidence_type format failure. This experiment returns to the exact original target inputs and attribution-only plain explanation/events contract. It adds one consistency paragraph before EVENT SELECTION: assent cannot become new progress; complete credit needs all actual learner-owned tasks; exact observation relationships cannot be replaced by related risks. No specific case, target or answer is named in the addition. PATCH.json identifies the complete delta from frozen candidate08.

This is not a clean ablation of02: consistency wording and placement also change, including an explicit reminder that a factual Observation statement is a learner task. Compare04 to historical01 as an added instruction package; do not attribute any difference solely to removal of structured fields.

One six-case screen,27 KP judgments,18initialcalls,max36withrepairs,100caseworkers per user request (at most18initialrequests concurrently). Preserve qwen3.8-flash temp0/max2400/thinkingoff, original3votehandler, full inventories/histories and labels. Reuse historical attribution-only queries2/5 as semantic comparator (54/54majority,3/162individualfalse); screen's embedded baseline08 is secondary and must not be confused with that comparator. No runtime or canonical KP changes. Three competing predictions are unchanged false-credit rate3/162, complete repair0, or regression6/81. AutoSciLab uses historical plus new measurements with existing relative-loss assumptions; two observations cannot establish a mechanism.

Success requires27/27majority correct,zeroindividualfalsecredit,zerohandlerfailures andnoordinarycontrolregression. Preserve all original errors and retries. No structured evidence fields are added or validated. If the screen passes, verify a repeated candidate and the full existing production panel in a separately bounded acceptance run; keep independent holdout, sequential progress, tutor and hosted release gates open. If it fails, record the concrete remaining contradiction before another change. All records and HTML maintained by GPT-6 Sol; independent audit by GPT-6 Astra.
