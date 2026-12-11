# Classifier model diagnostic

Intent: determine whether the observed semantic and exact-copying failures persist when the classifier model changes while its prompt and inputs stay fixed.

Updated: 2026-12-08. Source baseline: `b48d0f4`. Status: proposed; independent audit and preregistration required before execution.

## Evidence and hypothesis

Four prompt comparisons failed the production regression gates. Sequential replay also found invented item identifiers, nonliteral evidence quotations and truncation, alongside semantic under-crediting. Additional wording has not established a reliable classifier. Test model sensitivity before adding more instructions or changing runtime behavior.

Use candidate08, the PR132-selected prompt, identically in both arms. It is the `baseline` prompt snapshot in `raw/comparison-04/frozen.json`. Baseline model is qwen3.5-flash; candidate model is qwen3.8-flash, already documented as OAI_MODEL in `tutor-system/.env.example` and used by the tutor experiments. Endpoint and credentials use the existing configured provider. This is an explicit target-classifier model change; independent reference labels and the authorized GPT-6 Astra evaluator remain unchanged.

## Controlled comparison

Reuse all 21 corrected production-derived cases and every configured KP from the frozen comparison-04 bundle. Both arms start at pending with identical full histories and revised inventories. Preserve temperature 0, max_tokens 2400, thinking disabled, JSON output, three production member votes, two format attempts, and the existing transport policy. Use three independent repetitions per case/arm: 126 handler jobs and 294 item judgments per arm. Actual provider requests, including repairs, must be retained and counted.

Only the model identifier varies. No prompt edit, changed output schema, different evidence format, altered semantic reference or Edge/SQL coverage calculation is included. Record per-arm settings explicitly in the frozen manifest and verify each actual request uses the intended model. Missing or failed responses remain in all planned denominators; no silent fallback model is allowed.

## Scoring and next decision

Reuse the existing corrected whole-point scorer: per-repetition, pooled and fixed two/three-repetition ensembles; macro-F1, class-specific metrics, false and missed coverage, valid outputs, and positive-control regressions. Preserve the original gate: three-repetition ensemble macro-F1 greater than 0.90, zero false coverage in individual handler predictions, no baseline-correct positive-control regression, and all final outputs valid. The hypothesis is that qwen3.8-flash meets those gates where qwen3.5-flash fails under the same prompt. Record rejection if it does not; a higher average alone is not acceptance.

This exposed, counterfactual pending-snapshot set is diagnostic. Model promotion additionally needs sequential progression, tutor behavior, ordinary controls, independent holdouts, all known production failures and staged/production verification. Revised KP adoption and existing specification-grounding gaps remain separately recorded. No model has been changed in deployed runtime by this experiment.

## Evidence requirements

Freeze source prompts, corrected case labels, per-arm model settings, exact harness/dependency hashes and this plan after independent audit. Retain full requests, responses, attempts and reducer transitions in a new ignored `raw/model-01/` directory. The experiment log records the preregistered hypothesis, commands, real outcomes and interpretation; compact results and source hashes are committed separately from raw data.
