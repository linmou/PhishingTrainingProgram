#!/usr/bin/env node
// Purpose: deterministic v3.4 within-KP hierarchy scoring (Observation < Understanding < Behavior)
// and mid-session mismatch detection for tutor/classifier alignment experiments.
'use strict';

const TASK_RANK = { observation: 0, understanding: 1, behavior: 2 };

function taskRank(component) {
  const key = String(component || '').toLowerCase();
  if (!(key in TASK_RANK)) throw new Error('Unknown task component: ' + component);
  return TASK_RANK[key];
}

/**
 * Compute KP state under v3.4 within-KP shallow-to-deep entailment:
 * Observation (0) < Understanding (1) < Behavior (2).
 *
 * - An active (unrepaired) contradiction on any unit of this KP prevents 'covered'.
 * - A task at rank r is satisfied if any of its units is in `shown` OR any deeper
 *   task (rank > r) of the SAME KP has a unit in `shown`.
 * - Upward entailment never occurs (shallow never satisfies deep).
 * - Cross-KP entailment never occurs (only units in `mapping.all_of` are inspected).
 */
function withinKpOutcome(mapping, shown, contradicted = new Set()) {
  if (!mapping?.all_of?.length) throw new Error('Empty KP mapping');
  const groups = mapping.all_of.map(g => {
    if (!g.any_of?.length) throw new Error('Empty any_of group');
    return {
      component: g.component,
      rank: taskRank(g.component),
      direct: g.any_of.some(id => shown.has(id)),
      contradicted: g.any_of.some(id => contradicted.has(id)),
    };
  });

  const hasContradiction = groups.some(g => g.contradicted);
  const maxDirectRank = groups.reduce((mx, g) => (g.direct ? Math.max(mx, g.rank) : mx), -1);

  if (hasContradiction) {
    // Active contradiction blocks coverage even if a deeper task was shown.
    return maxDirectRank >= 0 ? 'partially_covered' : 'pending';
  }

  const satisfied = groups.map(g => g.direct || maxDirectRank > g.rank);
  if (satisfied.every(Boolean)) return 'covered';
  if (satisfied.some(Boolean)) return 'partially_covered';
  return 'pending';
}

/**
 * Legacy v3.2/v3.3 strict all-task outcome (no downward entailment) for side-by-side comparison.
 */
function strictAllTasksOutcome(mapping, shown) {
  if (!mapping?.all_of?.length) throw new Error('Empty KP mapping');
  const complete = mapping.all_of.every(g => g.any_of.some(id => shown.has(id)));
  const partial = mapping.all_of.some(g => g.any_of.some(id => shown.has(id)));
  return complete ? 'covered' : partial ? 'partially_covered' : 'pending';
}

/**
 * Build cumulative shown and active-contradicted sets across a sequence of turn labels.
 * A later demonstration of a contradicted unit clears that unit's active contradiction.
 */
function cumulativeEvidence(labels) {
  const shown = new Set();
  const contradicted = new Set();
  const timeline = [];
  for (const label of labels) {
    for (const u of label.contradicts || []) {
      const id = typeof u === 'string' ? u : u.unit;
      shown.delete(id);
      contradicted.add(id);
    }
    for (const u of label.demonstrates || []) {
      const id = typeof u === 'string' ? u : u.unit;
      contradicted.delete(id);
      shown.add(id);
    }
    timeline.push({
      message_id: label.message_id,
      shown: new Set(shown),
      contradicted: new Set(contradicted),
    });
  }
  return timeline;
}

/**
 * Detect mid-session tutor/classifier misalignment signals on a single tutor turn:
 * - prematureClaimKps: tutor reason claims KP X is covered/completed/done while classifier has KP X open.
 * - backwardProbeKps: tutor asks a shallower Observation question on a KP the classifier already covers.
 * - yesNoQuestion: visible tutor response asks a closed yes/no question without an open wh-/how prompt.
 */
function detectTurnMismatch(tutorDecision, itemsAfterClassifier) {
  if (!tutorDecision) return { prematureClaimKps: [], redundantTargetKp: null, yesNoQuestion: false };
  const reason = String(tutorDecision.guard_reason || '').split('CONSOLIDATION GATE:')[0];
  const resp = String(tutorDecision.suggested_response || '');
  const openSet = new Set(itemsAfterClassifier.map((it, i) => (it.status !== 'covered' ? i + 1 : null)).filter(Boolean));
  const coveredSet = new Set(itemsAfterClassifier.map((it, i) => (it.status === 'covered' ? i + 1 : null)).filter(Boolean));

  const prematureClaimKps = [];
  for (const s of reason.split(/[.!?\n]+/)) {
    if (
      /\b(covered|complet(?:ed|es|ing)|satisf(?:ied|ies|ying)|met|done)\b/i.test(s) &&
      !/\b(not|partially|still|open|missing|unmet|incomplete|except|despite|marks?\b[^.]{0,30}\bopen)\b/i.test(s)
    ) {
      for (const m of s.matchAll(/\b(?:KP|Knowledge Point)\s*#?\s*([1-5])\b/gi)) {
        const kp = Number(m[1]);
        if (openSet.has(kp) && !prematureClaimKps.includes(kp)) prematureClaimKps.push(kp);
      }
    }
  }

  let redundantTargetKp = null;
  if (tutorDecision.instruction !== 'consolidation') {
    const moveMatch = reason.match(
      /\b(?:mov(?:e|ed|es|ing)\s+to|next[^.]{0,25}?is|scaffold[^.]{0,35}?|target(?:ing)?|focus(?:ing)?\s+on|reinforce|solidify|revisit(?:ing)?)\s+(?:KP|Knowledge Point)\s*#?\s*([1-5])\b/i
    );
    if (moveMatch) {
      const targetKp = Number(moveMatch[1]);
      if (coveredSet.has(targetKp)) redundantTargetKp = targetKp;
    }
  }

  const yesNoQuestion =
    /\b(?:does|do|is|are|can|would|should|did|was|were)\b[^?]{3,90}\?/i.test(resp) &&
    !/\b(?:why|what|how|which|where|who)\b[^?]{0,90}\?/i.test(resp);

  return { prematureClaimKps, redundantTargetKp, yesNoQuestion };
}

/**
 * Score a single-turn classifier case against expected event kind (or null for no event).
 */
function scoreTargetedCase(testCase, appliedEvents, error) {
  if (error) return { id: testCase.id, partition: testCase.partition, pass: false, expected: testCase.expected_event, actual: 'ERROR:' + error };
  const targetEvent = (appliedEvents || []).find(e => e.item_id === testCase.target_item_id) || null;
  const actual = targetEvent ? targetEvent.kind : null;
  const wrongOtherEvents = (appliedEvents || []).filter(e => e.item_id !== testCase.target_item_id && (testCase.forbidden_other_item_ids || []).includes(e.item_id));
  const pass = actual === testCase.expected_event && wrongOtherEvents.length === 0;
  return {
    id: testCase.id,
    partition: testCase.partition,
    pass,
    expected: testCase.expected_event,
    actual,
    wrong_other_events: wrongOtherEvents.map(e => ({ item_id: e.item_id, kind: e.kind })),
  };
}

module.exports = {
  TASK_RANK,
  withinKpOutcome,
  strictAllTasksOutcome,
  cumulativeEvidence,
  detectTurnMismatch,
  scoreTargetedCase,
};
