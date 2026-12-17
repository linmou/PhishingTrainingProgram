# Code Smell Monitor Report

- repo: `/Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/tutor-voice-stage/tutor-system`
- scope: `src/__tests__/ai_assistant.bdd.test.tsx, src/__tests__/ai_openai_integration.bdd.test.ts, src/__tests__/ai_suggestion_tracking.bdd.test.tsx, src/contexts/__tests__/RoomContext.transferModes.test.tsx, src/contexts/__tests__/roomHtmlReport.test.ts, src/contexts/roomHtmlReport.ts, src/services/__tests__/aiService.authFallback.test.ts, src/services/__tests__/aiService.edgeBoundary.test.ts, src/services/__tests__/aiService.guardMode.test.ts, src/services/__tests__/aiService.multiAgentRequired.test.ts, src/services/__tests__/aiService.provenance.test.ts, src/services/__tests__/aiService.requestOwnership.test.ts, src/services/__tests__/aiService.voiceStage.test.ts, src/services/__tests__/checklistOrdering.regression.test.ts, src/services/__tests__/promptComparisonRooms.integration.test.ts, src/services/__tests__/qwenPromptBrevity.integration.test.ts, src/services/__tests__/tutorVoicePrompt.test.ts, src/services/aiService.ts, src/services/prompts/tutorVoicePrompt.ts`
- detected stacks: `javascript, typescript`
- output: `/Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/tutor-voice-stage/evals/promptfoo/voice-stage/release/code-smell/scoped`

## Coverage
Complete: False
- complexity: covered
- dead_code: partial
- static_safety: partial
- duplication: covered
- production_reachability: unavailable
- coupling: unavailable
- behavioral_redundancy: partial
- dependency_health: partial
- security: failed
- data_access: covered

## Headline Signals
- `jscpd_clones`: 34
- `eslint_errors`: 27
- `eslint_warnings`: 3
- `behavioral_redundancy_findings`: [
  {
    "type": "state_effect_resource_overlap",
    "classification": "candidate",
    "resource": "db:messages",
    "resourceKey": "room_id=roomId",
    "trigger": "state update setCurrentRoom -> effect dependency currentRoom",
    "source": {
      "entrypoint": "joinRoom",
      "file": "src/contexts/useRoomMembership.ts",
      "line": 141,
      "column": 34,
      "path": [
        {
          "name": "joinRoom",
          "file": "src/contexts/useRoomMembership.ts",
          "line": 141
        },
        {
          "name": "readRoomMessagePages",
          "file": "src/contexts/roomMessageSync.ts",
          "line": 10
        }
      ],
      "operation": {
        "file": "src/contexts/roomMessageSync.ts",
        "line": 17,
        "column": 17
      }
    },
    "counterpart": {
      "entrypoint": "useEffect@36",
      "file": "src/contexts/useRoomRealtime.ts",
      "line": 36,
      "path": [
        {
          "name": "useEffect@36",
          "file": "src/contexts/useRoomRealtime.ts",
          "line": 36
        },
        {
          "name": "startRoomMessageSync",
          "file": "src/contexts/roomMessageSync.ts",
          "line": 33
        },
        {
          "name": "reconcile",
          "file": "src/contexts/roomMessageSync.ts",
          "line": 42
        },
        {
          "name": "readRoomMessagePages",
          "file": "src/contexts/roomMessageSync.ts",
          "line": 10
        }
      ],
      "operation": {
        "file": "src/contexts/roomMessageSync.ts",
        "line": 17,
        "column": 17
      }
    },
    "wiring": {
      "file": "src/contexts/RoomContext.tsx",
      "line": 119,
      "provider": "useRoomMembership",
      "consumer": "useRoomRealtime",
      "sharedState": [
        "currentRoom"
      ]
    },
    "note": "Both paths can read the same resource around a state transition. Recovery/subscription timing may justify both reads."
  },
  {
    "type": "same_entrypoint_repeated_read",
    "classification": "candidate",
    "source": {
      "file": "scripts/browser-e2e/workflows/assessment-configuration.js",
      "line": 26,
      "column": 1
    },
    "resource": "db:feature_flags",
    "callSites": [
      {
        "file": "scripts/browser-e2e/workflows/assessment-configuration.js",
        "line": 27,
        "column": 26
      },
      {
        "file": "scripts/browser-e2e/workflows/assessment-configuration.js",
        "line": 34,
        "column": 26
      }
    ],
    "note": "The same entrypoint calls a read-producing callee multiple times with comparable arguments; control-flow guards may make paths exclusive."
  },
  {
    "type": "same_entrypoint_repeated_read",
    "classification": "candidate",
    "source": {
      "file": "src/services/checklistService.ts",
      "line": 142,
      "column": 3
    },
    "resource": "db:session_checklists",
    "callSites": [
      {
        "file": "src/services/checklistService.ts",
        "line": 160,
        "column": 29
      },
      {
        "file": "src/services/checklistService.ts",
        "line": 167,
        "column": 36
      }
    ],
    "note": "The same entrypoint calls a read-producing callee multiple times with comparable arguments; control-flow guards may make paths exclusive."
  },
  {
    "type": "same_entrypoint_repeated_read",
    "classification": "candidate",
    "source": {
      "file": "src/services/checklistService.ts",
      "line": 142,
      "column": 3
    },
    "resource": "db:checklist_items",
    "callSites": [
      {
        "file": "src/services/checklistService.ts",
        "line": 160,
        "column": 29
      },
      {
        "file": "src/services/checklistService.ts",
        "line": 167,
        "column": 36
      }
    ],
    "note": "The same entrypoint calls a read-producing callee multiple times with comparable arguments; control-flow guards may make paths exclusive."
  },
  {
    "type": "same_entrypoint_repeated_read",
    "classification": "candidate",
    "source": {
      "file": "src/pages/StudentView.tsx",
      "line": 157,
      "column": 15
    },
    "resource": "db:rooms",
    "callSites": [
      {
        "file": "src/pages/StudentView.tsx",
        "line": 185,
        "column": 33
      },
      {
        "file": "src/pages/StudentView.tsx",
        "line": 204,
        "column": 33
      }
    ],
    "note": "The same entrypoint calls a read-producing callee multiple times with comparable arguments; control-flow guards may make paths exclusive."
  },
  {
    "type": "same_entrypoint_repeated_read",
    "classification": "candidate",
    "source": {
      "file": "src/pages/StudentView.tsx",
      "line": 157,
      "column": 15
    },
    "resource": "db:sessions",
    "callSites": [
      {
        "file": "src/pages/StudentView.tsx",
        "line": 185,
        "column": 33
      },
      {
        "file": "src/pages/StudentView.tsx",
        "line": 204,
        "column": 33
      }
    ],
    "note": "The same entrypoint calls a read-producing callee multiple times with comparable arguments; control-flow guards may make paths exclusive."
  },
  {
    "type": "same_entrypoint_repeated_read",
    "classification": "candidate",
    "source": {
      "file": "src/hooks/useRoomLearningStatus.ts",
      "line": 11,
      "column": 13
    },
    "resource": "db:sessions",
    "callSites": [
      {
        "file": "src/hooks/useRoomLearningStatus.ts",
        "line": 41,
        "column": 102
      },
      {
        "file": "src/hooks/useRoomLearningStatus.ts",
        "line": 45,
        "column": 41
      },
      {
        "file": "src/hooks/useRoomLearningStatus.ts",
        "line": 47,
        "column": 10
      }
    ],
    "note": "The same entrypoint calls a read-producing callee multiple times with comparable arguments; control-flow guards may make paths exclusive."
  },
  {
    "type": "same_entrypoint_repeated_read",
    "classification": "candidate",
    "source": {
      "file": "src/hooks/useRoomLearningStatus.ts",
      "line": 11,
      "column": 13
    },
    "resource": "db:users",
    "callSites": [
      {
        "file": "src/hooks/useRoomLearningStatus.ts",
        "line": 41,
        "column": 102
      },
      {
        "file": "src/hooks/useRoomLearningStatus.ts",
        "line": 45,
        "column": 41
      },
      {
        "file": "src/hooks/useRoomLearningStatus.ts",
        "line": 47,
        "column": 10
      }
    ],
    "note": "The same entrypoint calls a read-producing callee multiple times with comparable arguments; control-flow guards may make paths exclusive."
  },
  {
    "type": "same_entrypoint_repeated_read",
    "classification": "candidate",
    "source": {
      "file": "src/hooks/useRoomLearningStatus.ts",
      "line": 11,
      "column": 13
    },
    "resource": "db:session_checklists",
    "callSites": [
      {
        "file": "src/hooks/useRoomLearningStatus.ts",
        "line": 41,
        "column": 102
      },
      {
        "file": "src/hooks/useRoomLearningStatus.ts",
        "line": 45,
        "column": 41
      },
      {
        "file": "src/hooks/useRoomLearningStatus.ts",
        "line": 47,
        "column": 10
      }
    ],
    "note": "The same entrypoint calls a read-producing callee multiple times with comparable arguments; control-flow guards may make paths exclusive."
  },
  {
    "type": "same_entrypoint_repeated_read",
    "classification": "candidate",
    "source": {
      "file": "src/hooks/useRoomLearningStatus.ts",
      "line": 11,
      "column": 13
    },
    "resource": "db:messages",
    "callSites": [
      {
        "file": "src/hooks/useRoomLearningStatus.ts",
        "line": 41,
        "column": 102
      },
      {
        "file": "src/hooks/useRoomLearningStatus.ts",
        "line": 45,
        "column": 41
      },
      {
        "file": "src/hooks/useRoomLearningStatus.ts",
        "line": 47,
        "column": 10
      }
    ],
    "note": "The same entrypoint calls a read-producing callee multiple times with comparable arguments; control-flow guards may make paths exclusive."
  },
  {
    "type": "same_entrypoint_repeated_read",
    "classification": "candidate",
    "source": {
      "file": "src/pages/ObserverView.tsx",
      "line": 45,
      "column": 15
    },
    "resource": "db:rooms",
    "callSites": [
      {
        "file": "src/pages/ObserverView.tsx",
        "line": 46,
        "column": 9
      },
      {
        "file": "src/pages/ObserverView.tsx",
        "line": 61,
        "column": 21
      }
    ],
    "note": "The same entrypoint calls a read-producing callee multiple times with comparable arguments; control-flow guards may make paths exclusive."
  },
  {
    "type": "periodic_state_allocation",
    "classification": "candidate",
    "at": {
      "file": "src/contexts/useRoomRealtime.ts",
      "line": 205,
      "column": 26
    },
    "setter": [
      "setTypingUsers"
    ],
    "timer": "1000",
    "explanation": "Periodic callback may allocate a new state value even when its logical contents are unchanged."
  },
  {
    "type": "periodic_state_allocation",
    "classification": "candidate",
    "at": {
      "file": "src/components/ImageUpload.tsx",
      "line": 179,
      "column": 34
    },
    "setter": [
      "setUploadState"
    ],
    "timer": "100",
    "explanation": "Periodic callback may allocate a new state value even when its logical contents are unchanged."
  }
]
- `behavioral_redundancy_status`: partial
- `knip_production_comparison`: incomplete: both normal and production Knip must run successfully

## Tool Results
- `eslint` exit `1` in `4.477`s: `/Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/tutor-voice-stage/tutor-system/node_modules/.bin/eslint --format json src/__tests__/ai_assistant.bdd.test.tsx src/__tests__/ai_openai_integration.bdd.test.ts src/__tests__/ai_suggestion_tracking.bdd.test.tsx src/contexts/__tests__/RoomContext.transferModes.test.tsx src/contexts/__tests__/roomHtmlReport.test.ts src/contexts/roomHtmlReport.ts src/services/__tests__/aiService.authFallback.test.ts src/services/__tests__/aiService.edgeBoundary.test.ts src/services/__tests__/aiService.guardMode.test.ts src/services/__tests__/aiService.multiAgentRequired.test.ts src/services/__tests__/aiService.provenance.test.ts src/services/__tests__/aiService.requestOwnership.test.ts src/services/__tests__/aiService.voiceStage.test.ts src/services/__tests__/checklistOrdering.regression.test.ts src/services/__tests__/promptComparisonRooms.integration.test.ts src/services/__tests__/qwenPromptBrevity.integration.test.ts src/services/__tests__/tutorVoicePrompt.test.ts src/services/aiService.ts src/services/prompts/tutorVoicePrompt.ts`
- `jscpd` exit `0` in `0.302`s: `jscpd --reporters json --output /Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/tutor-voice-stage/evals/promptfoo/voice-stage/release/code-smell/scoped/raw/jscpd_report --ignore **/.git/**,**/node_modules/**,**/.code-smell-monitor/**,**/coverage/**,**/dist/**,**/build/** src/__tests__/ai_assistant.bdd.test.tsx src/__tests__/ai_openai_integration.bdd.test.ts src/__tests__/ai_suggestion_tracking.bdd.test.tsx src/contexts/__tests__/RoomContext.transferModes.test.tsx src/contexts/__tests__/roomHtmlReport.test.ts src/contexts/roomHtmlReport.ts src/services/__tests__/aiService.authFallback.test.ts src/services/__tests__/aiService.edgeBoundary.test.ts src/services/__tests__/aiService.guardMode.test.ts src/services/__tests__/aiService.multiAgentRequired.test.ts src/services/__tests__/aiService.provenance.test.ts src/services/__tests__/aiService.requestOwnership.test.ts src/services/__tests__/aiService.voiceStage.test.ts src/services/__tests__/checklistOrdering.regression.test.ts src/services/__tests__/promptComparisonRooms.integration.test.ts src/services/__tests__/qwenPromptBrevity.integration.test.ts src/services/__tests__/tutorVoicePrompt.test.ts src/services/aiService.ts src/services/prompts/tutorVoicePrompt.ts`
- `knip_dead_code` exit `127` in `0`s: `knip_dead_code`
- `knip_production` exit `127` in `0`s: `knip_production`
- `madge_circular` exit `127` in `0`s: `madge_circular`
- `behavioral_redundancy` exit `0` in `11.368`s: `node /Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/tutor-voice-stage/.agents/skills/phishingtrainingprogram-code-smell-monitor/scripts/behavioral_redundancy.cjs --repo /Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/tutor-voice-stage/tutor-system`
- `depcheck` exit `127` in `0`s: `depcheck`
- `package_audit` exit `1` in `93.159`s: `npm audit --json`
- `tsc_no_emit` exit `2` in `29.32`s: `/Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/tutor-voice-stage/tutor-system/node_modules/.bin/tsc --noEmit`
- `gitleaks` exit `-15` in `155.88`s: `gitleaks detect --no-banner --redact --report-format json --report-path /Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/tutor-voice-stage/evals/promptfoo/voice-stage/release/code-smell/scoped/raw/gitleaks.json`
- `local:data-access` exit `1` in `77.647`s: `node /Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/tutor-voice-stage/.agents/skills/phishingtrainingprogram-code-smell-monitor/scripts/data_access.cjs --repo /Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/tutor-voice-stage/tutor-system --scope-file /var/folders/l2/1wqq76v13t776y0_974q5skw0000gp/T/tmplgfw0moy.txt --out /Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/tutor-voice-stage/evals/promptfoo/voice-stage/release/code-smell/scoped/raw/local_data-access.json --query-apis /Users/admin/Documents/GitHub.nosynchr/PhishingTrainingProgram-worktrees/tutor-voice-stage/.agents/skills/phishingtrainingprogram-code-smell-monitor/detectors/tutor-system.query-apis.json`
- `local:deno-check` exit `0` in `0.0`s: ``
- `local:deno-lint` exit `0` in `0.0`s: ``
- `local:jscpd` exit `0` in `0.0`s: ``
- `local:lizard` exit `0` in `0.0`s: ``
- `local:squawk` exit `0` in `0.0`s: ``
- `local:deno-cycles` exit `0` in `0.0`s: ``
- `local:sql-complexity` exit `0` in `0.0`s: ``

## Review Prompts
- Check highest-complexity functions before extracting abstractions.
- Treat dead-code reports as suspected when routing, decorators, plugins, or dynamic imports exist.
- Compare Knip normal vs production-mode candidates without deleting or excluding tests from the repository.
- For reachable implementation or repeated-execution overlap, review call paths, event triggers, and resource reads; imports alone are insufficient.
- Investigate circular dependencies before moving shared code.
- Keep security/dependency findings separate from maintainability findings.
- Re-run the same scope after changes and compare this report with the new one.

## Behavioral redundancy candidates (advisory)
- coverage: `partial`; files analyzed: `172`
- `state_effect_resource_overlap`: `src/contexts/useRoomMembership.ts:141`; resource `db:messages`; classification `candidate`
  - details: {"type": "state_effect_resource_overlap", "classification": "candidate", "resource": "db:messages", "resourceKey": "room_id=roomId", "trigger": "state update setCurrentRoom -> effect dependency currentRoom", "source": {"entrypoint": "joinRoom", "file": "src/contexts/useRoomMembership.ts", "line": 141, "column": 34, "path": [{"name": "joinRoom", "file": "src/contexts/useRoomMembership.ts", "line": 141}, {"name": "readRoomMessagePages", "file": "src/contexts/roomMessageSync.ts", "line": 10}], "operation": {"file": "src/contexts/roomMessageSync.ts", "line": 17, "column": 17}}, "counterpart": {"entrypoint": "useEffect@36", "file": "src/contexts/useRoomRealtime.ts", "line": 36, "path": [{"name": "useEffect@36", "file": "src/contexts/useRoomRealtime.ts", "line": 36}, {"name": "startRoomMessageSync", "file": "src/contexts/roomMessageSync.ts", "line": 33}, {"name": "reconcile", "file": "src/contexts/roomMessageSync.ts", "line": 42}, {"name": "readRoomMessagePages", "file": "src/contexts/roomMessageSync.ts", "line": 10}], "operation": {"file": "src/contexts/roomMessageSync.ts", "line": 17, "column": 17}}, "wiring": {"file": "src/contexts/RoomContext.tsx", "line": 119, "provider": "useRoomMembership", "consumer": "useRoomRealtime", "sharedState": ["currentRoom"]}, "note": "Both paths can read the same resource around a state transition. Recovery/subscription timing may justify both reads."}
- `same_entrypoint_repeated_read`: `scripts/browser-e2e/workflows/assessment-configuration.js:26`; resource `db:feature_flags`; classification `candidate`
  - details: {"type": "same_entrypoint_repeated_read", "classification": "candidate", "source": {"file": "scripts/browser-e2e/workflows/assessment-configuration.js", "line": 26, "column": 1}, "resource": "db:feature_flags", "callSites": [{"file": "scripts/browser-e2e/workflows/assessment-configuration.js", "line": 27, "column": 26}, {"file": "scripts/browser-e2e/workflows/assessment-configuration.js", "line": 34, "column": 26}], "note": "The same entrypoint calls a read-producing callee multiple times with comparable arguments; control-flow guards may make paths exclusive."}
- `same_entrypoint_repeated_read`: `src/services/checklistService.ts:142`; resource `db:session_checklists`; classification `candidate`
  - details: {"type": "same_entrypoint_repeated_read", "classification": "candidate", "source": {"file": "src/services/checklistService.ts", "line": 142, "column": 3}, "resource": "db:session_checklists", "callSites": [{"file": "src/services/checklistService.ts", "line": 160, "column": 29}, {"file": "src/services/checklistService.ts", "line": 167, "column": 36}], "note": "The same entrypoint calls a read-producing callee multiple times with comparable arguments; control-flow guards may make paths exclusive."}
- `same_entrypoint_repeated_read`: `src/services/checklistService.ts:142`; resource `db:checklist_items`; classification `candidate`
  - details: {"type": "same_entrypoint_repeated_read", "classification": "candidate", "source": {"file": "src/services/checklistService.ts", "line": 142, "column": 3}, "resource": "db:checklist_items", "callSites": [{"file": "src/services/checklistService.ts", "line": 160, "column": 29}, {"file": "src/services/checklistService.ts", "line": 167, "column": 36}], "note": "The same entrypoint calls a read-producing callee multiple times with comparable arguments; control-flow guards may make paths exclusive."}
- `same_entrypoint_repeated_read`: `src/pages/StudentView.tsx:157`; resource `db:rooms`; classification `candidate`
  - details: {"type": "same_entrypoint_repeated_read", "classification": "candidate", "source": {"file": "src/pages/StudentView.tsx", "line": 157, "column": 15}, "resource": "db:rooms", "callSites": [{"file": "src/pages/StudentView.tsx", "line": 185, "column": 33}, {"file": "src/pages/StudentView.tsx", "line": 204, "column": 33}], "note": "The same entrypoint calls a read-producing callee multiple times with comparable arguments; control-flow guards may make paths exclusive."}
- `same_entrypoint_repeated_read`: `src/pages/StudentView.tsx:157`; resource `db:sessions`; classification `candidate`
  - details: {"type": "same_entrypoint_repeated_read", "classification": "candidate", "source": {"file": "src/pages/StudentView.tsx", "line": 157, "column": 15}, "resource": "db:sessions", "callSites": [{"file": "src/pages/StudentView.tsx", "line": 185, "column": 33}, {"file": "src/pages/StudentView.tsx", "line": 204, "column": 33}], "note": "The same entrypoint calls a read-producing callee multiple times with comparable arguments; control-flow guards may make paths exclusive."}
- `same_entrypoint_repeated_read`: `src/hooks/useRoomLearningStatus.ts:11`; resource `db:sessions`; classification `candidate`
  - details: {"type": "same_entrypoint_repeated_read", "classification": "candidate", "source": {"file": "src/hooks/useRoomLearningStatus.ts", "line": 11, "column": 13}, "resource": "db:sessions", "callSites": [{"file": "src/hooks/useRoomLearningStatus.ts", "line": 41, "column": 102}, {"file": "src/hooks/useRoomLearningStatus.ts", "line": 45, "column": 41}, {"file": "src/hooks/useRoomLearningStatus.ts", "line": 47, "column": 10}], "note": "The same entrypoint calls a read-producing callee multiple times with comparable arguments; control-flow guards may make paths exclusive."}
- `same_entrypoint_repeated_read`: `src/hooks/useRoomLearningStatus.ts:11`; resource `db:users`; classification `candidate`
  - details: {"type": "same_entrypoint_repeated_read", "classification": "candidate", "source": {"file": "src/hooks/useRoomLearningStatus.ts", "line": 11, "column": 13}, "resource": "db:users", "callSites": [{"file": "src/hooks/useRoomLearningStatus.ts", "line": 41, "column": 102}, {"file": "src/hooks/useRoomLearningStatus.ts", "line": 45, "column": 41}, {"file": "src/hooks/useRoomLearningStatus.ts", "line": 47, "column": 10}], "note": "The same entrypoint calls a read-producing callee multiple times with comparable arguments; control-flow guards may make paths exclusive."}
- `same_entrypoint_repeated_read`: `src/hooks/useRoomLearningStatus.ts:11`; resource `db:session_checklists`; classification `candidate`
  - details: {"type": "same_entrypoint_repeated_read", "classification": "candidate", "source": {"file": "src/hooks/useRoomLearningStatus.ts", "line": 11, "column": 13}, "resource": "db:session_checklists", "callSites": [{"file": "src/hooks/useRoomLearningStatus.ts", "line": 41, "column": 102}, {"file": "src/hooks/useRoomLearningStatus.ts", "line": 45, "column": 41}, {"file": "src/hooks/useRoomLearningStatus.ts", "line": 47, "column": 10}], "note": "The same entrypoint calls a read-producing callee multiple times with comparable arguments; control-flow guards may make paths exclusive."}
- `same_entrypoint_repeated_read`: `src/hooks/useRoomLearningStatus.ts:11`; resource `db:messages`; classification `candidate`
  - details: {"type": "same_entrypoint_repeated_read", "classification": "candidate", "source": {"file": "src/hooks/useRoomLearningStatus.ts", "line": 11, "column": 13}, "resource": "db:messages", "callSites": [{"file": "src/hooks/useRoomLearningStatus.ts", "line": 41, "column": 102}, {"file": "src/hooks/useRoomLearningStatus.ts", "line": 45, "column": 41}, {"file": "src/hooks/useRoomLearningStatus.ts", "line": 47, "column": 10}], "note": "The same entrypoint calls a read-producing callee multiple times with comparable arguments; control-flow guards may make paths exclusive."}
- `same_entrypoint_repeated_read`: `src/pages/ObserverView.tsx:45`; resource `db:rooms`; classification `candidate`
  - details: {"type": "same_entrypoint_repeated_read", "classification": "candidate", "source": {"file": "src/pages/ObserverView.tsx", "line": 45, "column": 15}, "resource": "db:rooms", "callSites": [{"file": "src/pages/ObserverView.tsx", "line": 46, "column": 9}, {"file": "src/pages/ObserverView.tsx", "line": 61, "column": 21}], "note": "The same entrypoint calls a read-producing callee multiple times with comparable arguments; control-flow guards may make paths exclusive."}
- `periodic_state_allocation`: `src/contexts/useRoomRealtime.ts:205`; resource `unknown`; classification `candidate`
  - details: {"type": "periodic_state_allocation", "classification": "candidate", "at": {"file": "src/contexts/useRoomRealtime.ts", "line": 205, "column": 26}, "setter": ["setTypingUsers"], "timer": "1000", "explanation": "Periodic callback may allocate a new state value even when its logical contents are unchanged."}
- `periodic_state_allocation`: `src/components/ImageUpload.tsx:179`; resource `unknown`; classification `candidate`
  - details: {"type": "periodic_state_allocation", "classification": "candidate", "at": {"file": "src/components/ImageUpload.tsx", "line": 179, "column": 34}, "setter": ["setUploadState"], "timer": "100", "explanation": "Periodic callback may allocate a new state value even when its logical contents are unchanged."}
- omissions: {"file_limit": 0, "parse_errors": [], "unresolved_relative_imports": [{"file": "src/types/assessment.ts", "module": "./learningProgress.ts"}, {"file": "src/services/assessmentRendering.ts", "module": "../types/assessment.ts"}, {"file": "src/services/assessmentValidation.ts", "module": "./assessmentRendering.ts"}, {"file": "src/services/ecologicalTutorCall.ts", "module": "../types/index.ts"}, {"file": "src/services/ecologicalTutorCall.ts", "module": "../types/checklist.ts"}, {"file": "src/services/ecologicalTutorCall.ts", "module": "./prompts/activeTutorAgentPrompt.ts"}, {"file": "src/services/ecologicalTutorCall.ts", "module": "../contexts/assessmentCondition.ts"}, {"file": "src/services/assessmentAnswerParser.ts", "module": "../types/assessment.ts"}, {"file": "src/services/assessmentGrading.ts", "module": "../types/assessment.ts"}, {"file": "src/services/learningProgressTransitions.ts", "module": "../types/learningProgress.ts"}, {"file": "src/services/learningProgressTransitions.ts", "module": "../types/learningProgress.ts"}, {"file": "src/services/transferAssessmentOrchestrator.ts", "module": "../types/assessment.ts"}, {"file": "src/services/transferAssessmentOrchestrator.ts", "module": "../types/assessment.ts"}, {"file": "src/services/transferAssessmentOrchestrator.ts", "module": "../types/learningProgress.ts"}, {"file": "src/services/transferAssessmentOrchestrator.ts", "module": "./assessmentAnswerParser.ts"}, {"file": "src/services/transferAssessmentOrchestrator.ts", "module": "./assessmentGrading.ts"}, {"file": "src/services/transferAssessmentOrchestrator.ts", "module": "./learningProgressTransitions.ts"}, {"file": "supabase/functions/ai-api/index.ts", "module": "./cyberbullying.ts"}, {"file": "supabase/functions/assessment-api/index.ts", "module": "../../../src/services/learningAnalysisPrompt.ts"}, {"file": "supabase/functions/assessment-api/index.ts", "module": "../../../src/services/transferAssessmentOrchestrator.ts"}, {"file": "supabase/functions/assessment-api/index.ts", "module": "../../../src/services/ecologicalTutorCall.ts"}, {"file": "supabase/functions/assessment-api/index.ts", "module": "../../../src/services/assessmentValidation.ts"}, {"file": "supabase/functions/assessment-api/index.ts", "module": "../../../src/services/assessmentAnswerParser.ts"}, {"file": "supabase/functions/assessment-api/index.ts", "module": "../../../src/services/assessmentRendering.ts"}, {"file": "supabase/functions/assessment-api/index.ts", "module": "../../../src/services/learningProgressTransitions.ts"}, {"file": "supabase/functions/assessment-api/index.ts", "module": "../../../src/services/learningProgressTransitions.ts"}]}

## Local detector candidates (advisory)
- `local:data-access` status `findings`; categories `data_access`
  - `unbounded_read` `src/services/aiService.ts:1444` label `static_risk`: supabase:ai_assistant_config_logs read has no bound (limit/range/single or a bound argument)
  - omissions: {"file_limit": 0, "parse_errors": [], "unmatched_apis": [], "unanalyzed_languages": {}}
- `local:deno-check` status `not_applicable`; categories `static_safety`
- `local:deno-lint` status `not_applicable`; categories `static_safety, dead_code`
- `local:jscpd` status `not_applicable`; categories `duplication`
- `local:lizard` status `not_applicable`; categories `complexity`
- `local:squawk` status `not_applicable`; categories `static_safety`
- `local:deno-cycles` status `not_applicable`; categories `coupling`
- `local:sql-complexity` status `not_applicable`; categories `complexity`
