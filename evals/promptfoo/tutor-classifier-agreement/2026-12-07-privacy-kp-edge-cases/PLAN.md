# Privacy KP edge-case experiment

Intent: show the curriculum changes and test whether a live model distinguishes demonstrated actions under original and revised KP definitions.

Updated: 2026-12-07. Source baseline: a867ae7f4e58936677d69c31208e846ec9bd09fb, plus the owner's curriculum revision in the adjacent experiment.

Status: superseded, unexecuted plan. No live model calls ran. The 18 cases and proposed labels below target an earlier privacy draft, not the latest 33-KP review candidate. Refresh coverage, labels and evaluation design against [KNOWLEDGE-POINT-REVISIONS.json](../2026-12-07-kp-overlap-cooperation/KNOWLEDGE-POINT-REVISIONS.json) before execution. The sections below preserve the original proposal, not an execution-ready or frozen experiment.

## Scope and grounding

The approved [privacy revision](../2026-12-07-kp-overlap-cooperation/PRIVACY-KP-REVISION.md) interprets P1/P2 and H1 of the tutoring constitution 1.1. This diagnostic uses a common evidence-classification prompt, not the production classifier or tutor prompt. It tests curriculum interpretability, not production tutor/classifier agreement, question quality, safety of a whole post, or learning gain. Learner answers are author-scripted synthetic edge cases, not real children or simulated conversations. Expected labels are author-proposed then independently reviewed before calls; owner calibration remains pending.

## Frozen comparison

18 cases, 6 per scenario, both original and revised KP definitions, 3 calls per cell = 108 generations. Same case text and common prompt for each paired comparison. Qwen3.8-flash, temperature 0, maximum 700 output tokens, thinking disabled, JSON output, one transport attempt, 90-second timeout, configurable concurrency (planned 4 workers). Use the existing project runner and OAI configuration documented in tutor-system/.env.example. No alternative provider or model fallback. Freeze curriculum text, cases, expected labels, prompt, settings, runner and source hashes before execution. Preserve each request, response, timing, provider metadata and errors locally, with a compact tracked manifest. Resume skips completed calls under the same fingerprint; failed calls stay failures, never replaced by favorable retries.

## Labels and metrics

For a specified target KP, classify only the learner's demonstration of its Behavior task: none, partial, or full. Observations and other KPs are not scored as missing behavior. Full requires each distinct required action; listed channels/examples are alternatives. A purely negative restriction may be demonstrated by the learner's explicit avoidance, but does not alone demonstrate additional positive actions. Equivalent actions count. Unstated knowledge, tutor-supplied facts and bare agreement do not count. A later explicit contradiction defeats full demonstration. A private group does not establish trusted recipients.

Primary diagnostic: exact three-class accuracy across all scheduled generations and macro F1, by arm and scenario. Errors remain wrong in accuracy denominators. Show confusion matrices and per-class support; report repetitions separately, first-two consensus with disagreement/error as unresolved, and three-member majority with no majority or any unavailable member as unresolved. Report all per-case labels and raw responses. Same-label cases form a regression slice; changed-label cases demonstrate changed requirements and must not be portrayed as baseline model mistakes solely for following the old curriculum. No significance or generalization claim from 18 selected cases.

H1: the revised definitions can distinguish nearby privacy behaviors on these scripted cases. Diagnostic success signal: revised three-member accuracy exceeds 90%, each scenario meets 80%, and the unchanged-label slice does not regress. These are descriptive checks, not product acceptance gates. No eligible holdout, ecological evaluation, or production regression suite is included. Report unsuccessful checks plainly and stop after this fixed batch; this request does not call for iterative optimization.

## Coverage and controls

Cases include audience-only versus precision-only answers, positive controls, vague agreement, timing versus precision, bare private-channel wording, content versus recipients, blocking versus code protection, incomplete recovery and a contradiction. Case pairs isolate added/missing evidence; they are development examples, not unseen holdouts. Full negative cases are retained as well as favorable demonstrations. The common prompt receives neither arm ID nor case ID nor expected labels nor the design's evidence-boundary explanations. Only the scenario's KPs, selected KP number and learner answer vary as declared.

## Verification and artifacts

Check input extraction and complete cohort, expected class validity, no label leakage, invalid/truncated output handling, resume fingerprint protection and ensemble/error accounting. Inspect the HTML in a browser at desktop and narrow widths. Results: summary.json, raw/frozen.json, raw/jobs/*.json, evidence-manifest.json and report.html. The HTML contains the full before/after KP text, a scenario selector, all actual response records, expected versus observed labels and limits. It is generated locally, not published.
