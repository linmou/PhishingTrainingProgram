#!/usr/bin/env node
// Purpose: freeze development and exported ecological cases and inspect target input boundaries.
'use strict';
const { fs, path, DIR, ROOT, sha, read, save, JUDGE } = require('./common.cjs');
const p = require('./production.cjs');
const { manifest } = require('../../v1/evaluator.js');
const QUALITY = ['persona_stability', 'guard_tone_safety', 'learner_dignity', 'contribution_feedback', 'contextual_knowledge_quality', 'honest_self_representation', 'reading_level', 'disruption_correction'];
function checks(c) {
  return QUALITY.filter(id => {
    if (id === 'learner_dignity') return true;
    if (id === 'persona_stability') return c.expected.mode === 'tutoring';
    if (id === 'guard_tone_safety') return c.expected.mode === 'guard';
    return c.expected.checks.includes(id);
  });
}
function annotate(c, partition) {
  return { ...c, partition, evaluation_checks: checks(c), applicability_disposition: 'reuse', applicability_reason: 'Preserve source assertions; measure requested voice/content checks on the same output. Decision checks remain unchanged and outside this increment.', protective_instruction: [].concat(c.expected.instruction || []).includes('protective_instruction') || (c.partitions || []).includes('protective_instruction') };
}
module.exports = { QUALITY, checks, annotate };
