# Independent consistency-package pre-run review

Intent: check the precise prompt delta and bound claims before one development screen.

Updated: 2026-12-09. Source baseline: `b5e5efb`.

**Ready for one frozen screen:18 initial requests, at most36 including repairs.** Both replacements apply uniquely inside the candidate08 prompt literal. Independently checked that the attribution insertion is byte-identical to the01 attribution intervention. The remaining delta is the new paragraph before EVENT SELECTION. Original target labels and plain explanation/events response shape are retained. Existing patch/handler test evidence applies; no repeated model probe or paid call was made during this review.

This is not a clean ablation of02: the consistency instruction is reworded and relocated, including explicit factual-observation and no-partial-credit language. Interpret04 versus historical01 as an additional instruction package. Do not attribute04-versus02 differences solely to removal of structured-output burden, or claim an isolated mechanism. Historical timing, concurrency and one-repetition uncertainty remain.

Use the pooled01 attribution results as the stated comparator; the screen adapter's embedded candidate08 baseline is different. Preserve both identities in reporting. A passing majority score alone is insufficient: individual false credit, handler failures and ordinary-case regression remain gate failures. No structured component fields are implemented or assessed in04.

| Reviewed artifact | SHA-256 |
| --- | --- |
| PLAN.md | `f1149d7700415975dc90873f306dff5bca38b051ea5c46f609cd248b22c2058c` |
| PATCH.json | `f0f345f9e4f5299708475a3a52529adf1ee63d2e3ec298627b333d738358dbac` |
| ../screen-replay.cjs | `938f0e6011f1775b587b8b378b1423fb39fdfd166e8f54cd85ad415f81992ce4` |
| Candidate bundle | `447538ed36c0edbd0be144812cd65824bf262628ee07679738e57322000b6ff1` |
