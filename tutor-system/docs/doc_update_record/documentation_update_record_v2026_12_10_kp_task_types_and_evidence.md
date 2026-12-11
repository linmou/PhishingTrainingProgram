# KP task types and evidence rules

Intent: record the owner's 2026-12-10 KP design rulings and where they were applied.

Date: 2026-12-10. Source baseline: `978cda3e` (branch `auto-experiment/tutor-classifier-agreement`).

The owner made these rulings while reviewing tutor/classifier conflicts from the 2026-12-09 KP refinement tests:

- **Observation tasks:** only what the learner sees in the room. This includes the poster's name and profile picture.
- **Understanding tasks:** knowledge written as an observation is renamed an Understanding task, not removed. The exception is a statement that only restates the conclusion of its own Behavior task: Nintendo KP5's "There is no proof…" is removed.
- **Echo:** a learner stating content in their own message counts, even right after the tutor explained it. Bare agreement does not.
- **Alternatives:** one listed alternative is enough.

Changed:
- `_bmad-output/initiative-platform-baseline/constitution-content/knowledge-point-principles.md`: KP-P9 (observations from what the learner sees; knowledge becomes Understanding), new "Task types" and "Evidence rules" sections, and the decision record. The owner's request to summarize KP design there supersedes the 2026-12-07 exclusion of structural rules for these task types and evidence rules.
- `tutor-system/docs/ai-behaviors/tutor-behavior-specification.md`:
  - a 2026-12-10 clarification block;
  - T02 now completes a point on every contained task (one to three);
  - T02.1 and T02.2 now accept Understanding tasks and the echo rule;
  - TA01 states that echo counts;
  - TA02 states the alternatives rule and that completion requires every task.

Not changed:
- Runtime prompts (tutor and `TRANSFER_ANALYSIS_SYSTEM_PROMPT`), the structured field code, scenario KP content (`KNOWLEDGE-POINT-REVISIONS.json`), evaluation rubrics and reference labels.
- Each of these still needs alignment and re-evaluation. The `responsive_progression` and `recognition_before_action` rubrics and the 2026-12-09 panel labels conflict with the echo and alternatives rules until updated.
- Independent grounding review of the tutor-specification clarification is pending.
