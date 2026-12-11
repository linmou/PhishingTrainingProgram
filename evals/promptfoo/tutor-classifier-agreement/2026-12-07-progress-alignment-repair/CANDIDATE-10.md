# Candidate 10: item-specific evidence in context

Intent: repair repeated semantic errors while retaining the explicit requirement-to-evidence mapping that candidate09 removed.

Updated: 2026-12-08. Parent: PR132 candidate08 at `34877bdc745f5623c984decbb1b53a2d5f1659d6`. Status: proposed; independent audit pending.

## Evidence and changed factor

Comparison02 rejected candidate09: shorter output instructions reduced invalid final responses but increased false coverage from 4 to 25 pooled judgments against concurrent candidate08. Return to candidate08 as the parent; candidate09 is not a promoted baseline.

Candidate08 repeatedly misreads contextual fragments as questions, forgets prior evidence belonging to the learner, makes recognition-only targets partial because another target has missing behavior, and equates a mistaken home-location inference with recognition of a public invitation's audience. Candidate10 replaces the third ASSESS MEANING paragraph with the following item-specific evidence procedure. Output mapping, examples, event selection, schema, builders and provider settings remain candidate08's. This is a semantic-instruction factor, distinct from candidate09's output experiment.

> Interpret the current message in relation to the preceding question before judging it. A fragment can name what to inspect, explain a cause, or state an intended action without repeating the question. Distinguish such an answer from an actual request for clarification; do not require a full sentence. A vague intention or question about how to do something does not demonstrate that action. Context resolves the learner's meaning; it does not make the tutor's stated answer learner evidence. Bare agreement with a supplied answer demonstrates no new component.
>
> For each item independently, identify its actual requirements and match them to this learner's current and relevant earlier statements. Before marking a requirement missing, check the same learner's history. Match the specific object, property and consequence; sharing a broad safety theme does not make two different claims equivalent. A mistaken inference cannot supply a required correct observation. Do not infer a required observation from a precaution, or a precaution from an observation. A missing requirement in another item is irrelevant. An observation-only item is complete when that observation is demonstrated; do not require a behavior or exact names/numbers it does not demand. For a multi-part item, a genuine demonstrated component is partial evidence when other components are missing; select its event under EVENT SELECTION. A related but different action demonstrates no component.

The wording names no case answers or gold labels. Examples already present in candidate08 remain unchanged. Target meaning, not this procedure, determines whether an answer completes a point.

## Frozen comparison

Compare candidate08 versus candidate10 on corrected cases-v2, three repetitions per arm, full inventories/history and identical production settings. All strict gates in PLAN.md remain. Primary prediction: fewer semantic mistakes in valid responses, without new false coverage or lost positive controls; invalid final responses still fail acceptance. Report all errors in denominators and separate valid-response semantic diagnostics.

This exposed diagnostic is insufficient for acceptance. Sequential progress, normal tutor behavior, all-production-case coverage, new movie covered control and independent unseen cases remain required. Do not modify this run based on partial results.
