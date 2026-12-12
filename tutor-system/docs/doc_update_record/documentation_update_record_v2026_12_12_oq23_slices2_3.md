# OQ-23 due and delivery documentation

Intent: identify the local due/delivery implementation and browser workflow's remaining dependencies.

Date: 2026-12-12 UTC. Source baseline: `cc70cd78`. Candidate: uncommitted Slices 2–3.

The browser guide now documents `--workflow=assessment-delivery --condition=in_dialogue`,
one-at-a-time inline answers, D10 follow-up sequencing, full due-target draining,
and fixture restoration/cleanup. This workflow awaits the Slices 4–5 UI and D10 behavior.

[Local validation](../../../plan/oq23-assessment-timing/validation/slices2-3-validation.md)
records six passing SQL suites including the observed concurrent-send lock wait,
49 passing Jest tests, 38 passing browser-harness tests, 437 baseline TypeScript
diagnostics, and three SQL failures reproduced identically before/after migration.
It also records the exact live cyberbullying sender error and exit-body byte equality.
