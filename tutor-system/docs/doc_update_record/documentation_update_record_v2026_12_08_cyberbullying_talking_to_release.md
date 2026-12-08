# Cyberbullying talking_to release

Intent: record the staging and production release evidence for addressee-based character selection in `ai-api`.

Updated: 2026-12-08. Release commit: `46ff93aa` (merge of PR #138, change `929bdcf3`). Owner: linmou. Status: **`ai-api` production verified. `assessment-api` on the new model: staging verified, production check blocked** (see "Assessment-api model change").

## Scope

- Edge-only: `ai-api` (`index.ts`, `cyberbullying.ts`). No SQL and no frontend change.
- Behavior: the model reports `talking_to` (a character or `everyone`). The addressed character must reply unless the tutor selected one. `talking_to` is returned with the draft and stored in `generation_provenance`. Prompt version `copilot-89e7fda-supervised-v3-talking-to`. The peer-first order is removed.
- Inherited change: `f0c94962` (11-13, read the model from `OAI_MODEL`) had never been deployed to `ai-api`. It is released here too, which closes the `ai-api` part of the [11-13 model record](documentation_update_record_v2026_11_13_env_oai_model.md).
- Model decision: the user chose `qwen3.8-flash` for all of production, matching what production `ai-api` had always used. The user set `OAI_MODEL=qwen3.8-flash` on both projects at 2026-12-08 18:51–18:52 UTC (verified by SHA-256 digest `da666201…`). This also moved `assessment-api` from `qwen3.5-flash` to `qwen3.8-flash`. It reads the secret; its source was not redeployed. Production `private.transfer_provider_attempts` shows 93 valid `qwen3.5-flash` calls from 2026-11-17 to 2026-11-20 and no assessment traffic since then.

## Local evidence

- `deno test --allow-env --allow-net supabase/functions/ai-api/index.test.ts`: 23 passed. The 6 new tests failed before the change. `deno check` passed.
- Real-model replay on `qwen3.8-flash`, covering all 37 production student messages × 2 runs per prompt, plus 6 labelled addressee probes. Characters chosen moved from 70/74 Jerry to a spread across all five. Where `talking_to` named a character, that character replied in 46/46 cases. The probes were 12/12 correct. Evidence is kept outside git because it contains student messages.
- PR #138 CI: `frontend-build`, `frontend-jest` and `isolation-harness` all passed on the final head.

## Staging (`ciubrzggdqesgvfkpolj`)

- Lease `verification-locks/ciubrzggdqesgvfkpolj` was held from deployment through the checks, then released.
- `ai-api` was deployed from `46ff93aa` with `--use-api --no-verify-jwt`. Source hash `746a800358f5ff0e…`.
- First run: the secret write was refused because the token lacks `edge_functions_secrets_write`, so the checks ran on `qwen3.5-flash`. All contract checks passed. Production was held until the user updated the secret.
- Rerun on `qwen3.8-flash` with `scripts/check-ai-api-talking-to.sh` (room `07d90087…`):
  - stale contract → 409
  - invalid character → 400
  - auto draft → 200, `everyone`→victim
  - tutor-selected bully → 200, bully
  - provenance `talking_to` present; model `qwen3.8-flash`; chat pass-through → 200
  - room message and feedback counts were unchanged (10/10)

## Production (`zgbufaxooqxeabewktzd`)

- Precheck: the previous `ai-api` source hash was `fb06f78e…` (10-21 code), unchanged since that deploy. The version counter moved 6→8 because of secret updates only.
- Deployed the same commit. Source hash `746a800358f5ff0e…`, identical to staging.
- Checks in the QA_Tutor room `c76e1d3e…`:
  - stale contract → 409
  - invalid character → 400
  - auto draft → 200, `educator`→educator
  - tutor-selected bully → 200, bully
  - prompt version `v3-talking-to`, model `qwen3.8-flash`; chat pass-through → 200
- Cleanup: the operation writes nothing. QA room counts were 3 messages and 2 feedback rows, the same before and after.

## Assessment-api model change

Changing `OAI_MODEL` changed `assessment-api` configuration, so its earlier evidence no longer covers it (raised by Codex review on PR #139).

- Staging: `npm run test:e2e:staging -- --workflow=assessment-answer` **passed** on run `20261208191010-e4dfc54d` at commit `42aece5f`, under the runner's own staging lease. All 23 provider calls recorded `qwen3.8-flash`. Cleanup passed for rooms `d6b6b8f0…`, `79be49a2…` and `286de02f…`. One `qwen3.5-flash` string appears only as a room's stored `ai_model` field in the recovery backup.
- Production: `npm run test:e2e:production -- --workflow=assessment-answer` **failed its fixture precondition** on run `20261208191337-7c6afbd6`. The documented production fixture rooms `d6b6b8f0…`, `79be49a2…` and `286de02f…` do not exist in production. No assessment request was sent and no data was changed.
- Handoff: production acceptance for `assessment-api` on `qwen3.8-flash` stays open. Owner: linmou. The next action is to restore the production assessment fixture rooms (a production data change that needs the owner's approval), then rerun the production workflow. Alternatively, record the first real production assessment calls on `qwen3.8-flash`.

## Follow-ups

- The Supabase access token in the local `.env` cannot write Edge secrets. Secret changes need the dashboard or a token with `edge_functions_secrets_write`.
- The local `.env` has no `OAI_MODEL`, which the frontend build now requires. The browser runs passed it as `OAI_MODEL=qwen3.8-flash`.
- Render's frontend `OAI_MODEL` build value was not checked. It sets only the displayed and recorded model name, not the provider call.
