# Voice-stage evaluation records

Intent: locate the evaluation plan, calibration and executed comparisons for the compulsory tutor voice stage.

Updated: 2026-12-14. Tested source commit: `b85289d694effff2ab02c55ed84cc4cccff3bc28`.

The [plan](plan.md) defines the comparison; [rubrics](rubrics.json) and [calibration](calibration.json) define the new semantic checks.

| Run | Result | Record |
| --- | --- | --- |
| 2026-12-14, fixed b85289d6 candidate | Evaluation complete; candidate rejected. Voice discrimination improved, but meaning preservation, length and quality gates failed. Iteration commits blocked by shared Git metadata permissions. | [Report](2026-12-14-voice-stage-eval/report.md), [experiment log](2026-12-14-voice-stage-eval/experiment_log.md), [full metrics](2026-12-14-voice-stage-eval/metric-table.md) |

Raw per-call evidence is retained locally in the run's ignored `raw/` directory. Its location, file count, size and content hash are recorded in the report and provenance manifest.
