# Structured knowledge coverage experiment

Intent: compare complete-point classification under the legacy flat target and explicit learning fields, preserving every generation and the existing regression suite.

Updated: 2026-12-07. Baseline: `164fed6f`.

Caller-selected parent: `evals/promptfoo/learning-progress-analyzer/structured-fields`, following the existing analyzer harness. This dated directory is the auto-exp experiment root. Runtime edits belong to the main agent. Independent holdout author: `/root/field_evaluation`; contents were frozen before any prompt or development dialogue was read. Initial SHA256: `d5a19b0d5b1d33b7ffd55150ee88d48a8da6db1512372cd4d96fa800c40ab8e1`.

## Frozen comparison policy

The primary task is binary complete-point coverage, compared against explicit user policy that all configured learning fields must be demonstrated. Macro-F1 averages reference-supported labels; zero denominators score zero. Three independent generations per case use qwen3.5-flash, temperature 0, max_tokens 2400, thinking disabled, JSON object output, no seed, and no semantic retries. Up to four workers and 500 API calls are allowed; at most three candidates. The caller verified actual production settings through read-only Supabase MCP; the configuration example's qwen3.8-flash differs and is not used. Credentials are loaded privately from the main checkout `.env`.

Report each repetition, pooled individual results, fixed members 1+2, and fixed members 1+2+3 overall and separately for ecological and eligible independent synthetic holdout cases. Individual macro-F1 must be at least .70; three-member macro-F1 must strictly exceed .90. Two-member disagreement abstains. Three-member candidate votes independently by field/verdict using the production helper; absence is missing evidence. Whole-point coverage is derived only after aggregation, preserving valid previous field evidence and invalidating contradictions. Abstention counts as incorrect; malformed output remains an error and cannot be removed from coverage.

Hard gates: 100% validity and manifest coverage; zero false complete classifications for observation-only or behavior-only requirements; every declared semantic pair correct; no worsening of the primary metric against baseline on the same partition. Per-field verdict confusion matrices are secondary diagnostics because the baseline has no field output. TA03 recovery and TA04 transfer are separately recorded; SQL lifecycle verification belongs to the caller and is not inferred from benchmark scores.

The baseline is immutable commit `164fed6f` and receives the same complete target meaning and dialogue as the candidate, with the old flat representation. Only candidate target representation, field evidence instructions, and field aggregation change. Preserve old suites and all old assertions. Legacy prompt/request equivalence and deterministic handler tests provide compatibility evidence; older different-request metrics cannot establish current performance. A full new legacy live benchmark is outside this bounded run and remains a stated coverage limitation.

## Case provenance and label review

Twelve development cases use version-controlled product templates, exported through the product exporter. Three keep focal learner text unchanged; nine change only that focal response to isolate the required behavior. All histories and configured task meanings remain product-derived. Eighteen holdouts use distinct synthetic domains and wording, independently authored from TA01–TA04 and the structured response contract. Private contents remain withheld from the runtime author until candidate freeze. Labels directly apply explicit user policy; they have agent author review, not independent human item-by-item review. Ambiguous cases are excluded before runs and recorded rather than guessed. Current exclusions: none.

Pre-run author review excluded one generic-care case because partial-versus-missing behavior is ambiguous. A recovery case received its explicit prior learner quote without changing its expected judgment. Final private holdout file SHA256: `bd6272c9b4dcb101fa339ea6ba40c5386c5c96865ad755e7359e2d4c01e807bb`; 17 cases remain eligible. The original independence hash above is retained; this packaging/label review preceded all model calls and was not informed by outputs.

Scope covers TA01 attribution, TA02 missing/partial/complete separate fields and accumulated evidence, TA03 contradiction, TA04 different-situation transfer, alternatives versus conjunctive requirements, and both observation/behavior and understanding/behavior schemas. Existing legacy case files remain unchanged and not applicable to new field metrics unless explicitly derived as separate cases. Historical result files retain their original labels, settings and verdicts.

## Evidence

Candidate01 is diagnostic: its request included redundant top-level event eligibility and an overly broad covered-item kind list. Candidate02 fixes packaging to the actual Edge builder, freezes a fresh baseline and candidate, and adds two synthetic recovery probes. Both sides receive the same new inputs and production settings. Candidate02 has 31 cases and 186 initial calls: 12 ecological, 17 eligible holdout, and 2 synthetic development recovery cases. The additional partition has the same classification gates. Both initial outputs and the configured one format-only repair are retained; no semantic retry is permitted.

The corrected scorer distinguishes a structurally valid legacy event rejected for an ineligible transition from malformed output, matching Edge behavior. Whole-point recovery also follows needs_review-to-partial before later fresh evidence can complete the target; existing all-demonstrated field records without a new accepted event cannot advance a partial state. Five scorer tests cover these boundaries. A deterministic legacy snapshot-loader failure was repaired by including the two newly shared dependencies; the original manifest and handler-resume tests now pass (2/2).

The immutable `output/` run directories contain full inputs, prompts, request bodies, raw/parsed responses, provider usage, identity hashes, and every per-case score. `experiment_log.md` is maintained by experiment-log-writer. Run summaries and compact manifests are tracked; raw generations are local excluded artifacts. Candidate acceptance requires an independent refinement audit of its exact source hash and complete declared comparison. Product staging/production evidence is a separate caller-owned gate.
