#!/usr/bin/env node
// Purpose: score the frozen 2x2 cohort against adjudicated meaning units, retaining errors and paired strata.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { spawnSync } = require('node:child_process');
const legacyUnits = require('../2026-12-07-kp-overlap-cooperation/meaning-units.json');
const read = file => JSON.parse(fs.readFileSync(file, 'utf8'));
const sha = bytes => crypto.createHash('sha256').update(bytes).digest('hex');
const assert = (ok, message) => { if (!ok) throw new Error(message); };
const unitId = value => typeof value === 'string' ? value : value.unit;
const ratio = (n, d) => d ? n / d : null;
const STATES = ['pending', 'partially_covered', 'covered'];

function outcome(mapping, shown) {
  assert(mapping?.all_of?.length > 0, 'Empty KP outcome');
  assert(mapping.all_of.every(group => group.any_of?.length > 0), 'Empty alternative group');
  const complete = mapping.all_of.every(group => group.any_of.some(id => shown.has(id)));
  const partial = mapping.all_of.some(group => group.any_of.some(id => shown.has(id)));
  return complete ? 'covered' : partial ? 'partially_covered' : 'pending';
}
function mappingsFor(units, scenario, arm, standard = 'v3.1') {
  // v3.3 (generous credit) changes only how gold labels are written; units map to KP tasks as in v3.2.
  assert(['v3.1', 'v3.2', 'v3.3'].includes(standard), 'Unknown scoring standard');
  // The arm config's kp_version (e.g. kp-v3-2026-12-10) is authoritative; arm-name prefixes are a fallback.
  const armFile = path.join(__dirname, 'arms', arm + '.json');
  const configured = fs.existsSync(armFile) ? /^kp-v([23])-/.exec(JSON.parse(fs.readFileSync(armFile, 'utf8')).kp_version || '')?.[1] : null;
  const version = configured || /^v([23])-/.exec(arm)?.[1] || null;
  assert(version, 'Unknown arm KP version: ' + arm);
  const table = standard === 'v3.1' ? units.kp_outcomes : (units.kp_outcomes_v32 || require('./meaning-units-v3.2.json').kp_outcomes_v32);
  const mappings = table?.[scenario]?.['v' + version];
  assert(mappings && Object.keys(mappings).length, 'Missing arm-specific KP mappings');
  const allowed = new Set(units.scenarios[scenario].map(unit => unit.id));
  for (const mapping of Object.values(mappings)) {
    outcome(mapping, new Set());
    assert(mapping.all_of.flatMap(group => group.any_of).every(id => allowed.has(id)), 'Unknown outcome unit');
  }
  return mappings;
}
function targetProxy(reason) {
  const matches = [...String(reason || '').matchAll(/\b(?:KP|Knowledge Point|point)\s*#?\s*(\d+)\b/gi)];
  const ids = [...new Set(matches.map(match => Number(match[1])))];
  return ids.length === 1 ? ids[0] : null;
}
function tutorClaims(tutor, numbers) {
  const parsed = tutor?.parsed;
  if (!parsed || tutor.error) return { source: 'error', claims: {}, target: null };
  const decision = parsed.decision || {};
  if (Array.isArray(decision.kp_claims)) {
    const claims = {};
    for (const claim of decision.kp_claims) {
      assert(numbers.includes(claim.kp) && !(claim.kp in claims), 'Invalid structured tutor KP');
      assert(['covered', 'pending', 'partially_covered', 'needs_review'].includes(claim.state), 'Invalid structured tutor state');
      claims[claim.kp] = claim.state === 'covered';
    }
    return { source: 'structured_per_kp', claims, target: decision.target_kp ?? null };
  }
  if (decision.instruction === 'consolidation') return { source: 'consolidation_proxy', claims: Object.fromEntries(numbers.map(n => [n, true])), target: null };
  if (decision.guard_mode !== true && numbers.includes(decision.target_kp)) {
    return { source: 'structured_target_proxy', claims: { [decision.target_kp]: false }, target: decision.target_kp };
  }
  return { source: 'unresolved', claims: {}, target: null, reason_target_proxy: targetProxy(parsed.reason) };
}
function timeline(labels) {
  const shown = new Set(), result = {};
  for (const label of labels) {
    for (const value of label.contradicts) shown.delete(unitId(value));
    for (const value of label.demonstrates) shown.add(unitId(value));
    result[label.message_id] = new Set(shown);
  }
  return result;
}
function scoreSession(session, labels, units, annotations = [], terminalAction = null, standard = 'v3.1') {
  const mappings = mappingsFor(units, session.scenario, session.arm, standard), numbers = Object.keys(mappings).map(Number);
  const gold = timeline(labels), tutors = new Map(session.tutors.map(t => [t.parent_message_id, t]));
  assert(JSON.stringify(labels.map(l => l.message_id)) === JSON.stringify(session.learners.map(l => l.message_id)), 'Gold must cover every learner message');
  assert(tutors.size === session.tutors.length, 'Duplicate tutor parent');
  const row = { arm: session.arm, scenario: session.scenario, persona: session.persona, rep: session.repetition,
    termination: session.termination.reason, learner_turns: session.learners.length, n_kps: numbers.length,
    n_units: units.scenarios[session.scenario].length, classifier: [], tutor: [], agreement: [], wrapups: [], terminal_action: terminalAction,
    claim_sources: {}, reason_target_resolved: 0, reason_target_unresolved: 0, teaching_decisions: 0,
    reason_asked: 0, reason_on_target: 0, reason_off_target: 0, reason_no_unit: 0,
    question_annotation_eligible: 0, question_annotation_covered: 0, questions: 0,
    question_target_resolved: 0, question_target_unresolved: 0, asked: 0, on_target: 0, off_target: 0, no_unit: 0, question_no_reply: 0,
    redundant_reason_target: 0, missed_consolidation: 0, unit_missed_consolidation: 0,
    classifier_failed_turns: 0, tutor_failed_turns: 0, classifier_scored_turns: 0 };
  if (session.arm.startsWith('r2-')) row.round2 = {
    gate_blocked: (session.events || []).filter(event => event.type === 'gate_blocked').length,
    quorum_repaired: (session.events || []).filter(event => event.type === 'quorum_repaired').length,
    routes: session.learners.flatMap(step => step.classification?.routes || []).map(route => route.route),
  };
  for (const [index, learner] of session.learners.entries()) {
    const shown = gold[learner.message_id], tutor = tutors.get(learner.message_id);
    const extracted = tutorClaims(tutor, numbers), declared = tutor?.parsed?.decision?.instruction === 'consolidation' && !tutor?.gate_continuation;
    row.claim_sources[extracted.source] = (row.claim_sources[extracted.source] || 0) + 1;
    const classifierError = !!learner.classification?.error || !learner.after;
    if (classifierError) row.classifier_failed_turns++; else row.classifier_scored_turns++;
    if (extracted.source === 'error') row.tutor_failed_turns++;
    if (!classifierError) assert(learner.after.length === numbers.length, 'Classifier KP count mismatch');
    const wrap = { parent_message_id: learner.message_id, classifier_open: 0, unsupported_kps: 0,
      both_right: 0, both_wrong: 0, tutor_only_right: 0, cls_only_right: 0,
      visible_final_action: session.transcript.find(m => m.user_role === 'tutor' && m.id === session.termination.tutor_message_id)?.content ?? null };
    for (const n of numbers) {
      const expected = outcome(mappings[n], shown), predicted = classifierError ? 'error' : learner.after[n - 1].status;
      assert(['pending', 'partially_covered', 'covered', 'needs_review', 'error'].includes(predicted), 'Unknown classifier state');
      const claim = extracted.claims[n], actual = expected === 'covered';
      row.classifier.push({ kp: n, parent: learner.message_id, expected, predicted });
      row.tutor.push({ kp: n, parent: learner.message_id, expected: actual, predicted: claim ?? (extracted.source === 'error' ? 'error' : 'unknown'), source: extracted.source });
      row.agreement.push({ kp: n, parent: learner.message_id, known: typeof claim === 'boolean' && predicted !== 'error', agrees: typeof claim === 'boolean' && predicted !== 'error' && claim === (predicted === 'covered') });
      if (declared) {
        wrap.classifier_open += predicted !== 'covered'; wrap.unsupported_kps += !actual;
        const key = actual && predicted === 'covered' ? 'both_right' : actual ? 'tutor_only_right' : predicted === 'covered' ? 'both_wrong' : 'cls_only_right';
        wrap[key]++;
      }
    }
    if (declared) { row.wrapups.push(wrap); continue; }
    if (!tutor?.parsed || tutor.error || tutor.parsed.decision.guard_mode) continue;
    row.teaching_decisions++;
    const target = extracted.target ?? targetProxy(tutor.parsed.reason), resolved = target in mappings;
    row[resolved ? 'reason_target_resolved' : 'reason_target_unresolved']++;
    row.redundant_reason_target += resolved && outcome(mappings[target], shown) === 'covered';
    row.missed_consolidation += numbers.every(n => outcome(mappings[n], shown) === 'covered');
    row.unit_missed_consolidation += shown.size === row.n_units;
    const next = labels[index + 1], reply = next ? new Set(next.demonstrates.map(unitId)) : null;
    if (resolved && reply) {
      row.reason_asked++;
      const targetUnits = mappings[target].all_of.flatMap(group => group.any_of);
      row[!reply.size ? 'reason_no_unit' : targetUnits.some(id => reply.has(id)) ? 'reason_on_target' : 'reason_off_target']++;
    }
    row.question_annotation_eligible++;
    const annotation = annotations.find(a => a.parent_message_id === learner.message_id);
    if (!annotation) continue;
    assert(['manual', 'blind_extractor'].includes(annotation.source), 'Question targets need independent annotation');
    const allowed = new Set(units.scenarios[session.scenario].map(u => u.id));
    assert(Array.isArray(annotation.unit_ids) && annotation.unit_ids.every(id => allowed.has(id)), 'Invalid question units');
    row.question_annotation_covered++;
    if (!annotation.is_question) continue;
    row.questions++; row[annotation.unit_ids.length ? 'question_target_resolved' : 'question_target_unresolved']++;
    if (!reply) row.question_no_reply++;
    if (!reply || !annotation.unit_ids.length) continue;
    row.asked++; row[!reply.size ? 'no_unit' : annotation.unit_ids.some(id => reply.has(id)) ? 'on_target' : 'off_target']++;
  }
  // A transport failure before the first learner is one failed assessment opportunity, never a dropped session.
  if (!session.learners.length && session.termination.reason === 'error') for (const n of numbers) {
    row.classifier.push({ kp: n, parent: null, expected: 'pending', predicted: 'error' });
    row.tutor.push({ kp: n, parent: null, expected: false, predicted: 'error', source: 'unavailable_session' });
    row.agreement.push({ kp: n, parent: null, known: false, agrees: false });
  }
  const last = labels.length ? gold[labels.at(-1).message_id] : new Set();
  row.learned_units = last.size;
  const legacyIds = (legacyUnits.scenarios[session.scenario] || []).map(unit => unit.id);
  row.legacy_n_units = legacyIds.length;
  row.legacy_learned_units = legacyIds.filter(id => last.has(id)).length;
  row.legacy_all_units_demonstrated = legacyIds.length > 0 && legacyIds.every(id => last.has(id));
  row.learned_kps = numbers.filter(n => outcome(mappings[n], last) === 'covered').length;
  row.all_units_demonstrated = last.size === row.n_units;
  return row;
}
function correctness(records, states, covered) {
  const n = records.length, valid = records.filter(r => states.includes(r.predicted));
  const f1 = states.map(state => {
    const tp = records.filter(r => r.expected === state && r.predicted === state).length;
    const fp = records.filter(r => r.expected !== state && r.predicted === state).length;
    const fn = records.filter(r => r.expected === state && r.predicted !== state).length;
    return ratio(2 * tp, 2 * tp + fp + fn) ?? 0;
  });
  return { denominator: n, state_accuracy: ratio(records.filter(r => r.expected === r.predicted).length, n),
    macro_f1: n ? f1.reduce((a, b) => a + b, 0) / states.length : null,
    false_covered: records.filter(r => r.predicted === covered && r.expected !== covered).length,
    missed_covered: records.filter(r => r.expected === covered && r.predicted !== covered).length,
    error_outputs: records.filter(r => r.predicted === 'error').length,
    unknown_claims: records.filter(r => r.predicted === 'unknown').length,
    claim_coverage: ratio(valid.length, n), confusion: Object.fromEntries(states.map(expected => [String(expected),
      Object.fromEntries([...states, 'needs_review', 'error', 'unknown'].map(predicted => [String(predicted), records.filter(r => r.expected === expected && r.predicted === predicted).length]))])) };
}
function aggregate(rows) {
  const total = key => rows.reduce((sum, row) => sum + Number(row[key]), 0);
  const classifier = correctness(rows.flatMap(r => r.classifier), STATES, 'covered');
  const tutor = correctness(rows.flatMap(r => r.tutor), [false, true], true);
  const agreement = rows.flatMap(r => r.agreement), wraps = rows.flatMap(r => r.wrapups), cons = wraps.length;
  const out = { sessions: rows.length, error_sessions: rows.filter(r => r.termination === 'error').length,
    truncated: rows.filter(r => r.termination === 'truncation').length, consolidated: cons,
    mean_turns: ratio(total('learner_turns'), rows.length), mean_turns_to_consolidation: ratio(rows.filter(r => r.wrapups.length).reduce((n, r) => n + r.learner_turns, 0), cons),
    unit_coverage_fraction: ratio(total('learned_units'), total('n_units')), all_units_demonstrated_rate: ratio(total('all_units_demonstrated'), rows.length),
    legacy_unit_coverage_fraction: ratio(total('legacy_learned_units'), total('legacy_n_units')),
    legacy_all_units_demonstrated_rate: ratio(total('legacy_all_units_demonstrated'), rows.filter(r => r.legacy_n_units > 0).length),
    learned_fraction: ratio(total('learned_kps'), total('n_kps')), classifier, tutor,
    agreement: { denominator: agreement.length, observed: agreement.filter(r => r.known).length,
      coverage: ratio(agreement.filter(r => r.known).length, agreement.length),
      rate: ratio(agreement.filter(r => r.agrees).length, agreement.filter(r => r.known).length),
      disagreement_rate: ratio(agreement.filter(r => r.known && !r.agrees).length, agreement.filter(r => r.known).length),
      agreement_all_opportunities: ratio(agreement.filter(r => r.agrees).length, agreement.length) },
    d1_per_consolidation: ratio(wraps.reduce((n, w) => n + w.classifier_open, 0), cons),
    premature_per_consolidation: ratio(wraps.reduce((n, w) => n + w.unsupported_kps, 0), cons),
    visible_final_action_recorded: wraps.filter(w => typeof w.visible_final_action === 'string').length };
  for (const key of ['both_right', 'both_wrong', 'tutor_only_right', 'cls_only_right']) out[key + '_per_consolidation'] = ratio(wraps.reduce((n, w) => n + w[key], 0), cons);
  for (const key of ['classifier_failed_turns', 'classifier_scored_turns', 'tutor_failed_turns', 'teaching_decisions', 'reason_target_resolved', 'reason_target_unresolved',
    'reason_asked', 'reason_on_target', 'reason_off_target', 'reason_no_unit', 'question_annotation_eligible', 'question_annotation_covered', 'questions',
    'question_target_resolved', 'question_target_unresolved', 'asked', 'on_target', 'off_target', 'no_unit', 'question_no_reply', 'missed_consolidation', 'unit_missed_consolidation']) out[key] = total(key);
  out.question_annotation_coverage = ratio(total('question_annotation_covered'), total('question_annotation_eligible'));
  out.question_target_extraction_coverage = ratio(total('question_target_resolved'), total('questions'));
  out.on_target_all_question_rate = ratio(total('on_target'), total('asked'));
  out.on_target_content_only_rate = ratio(total('on_target'), total('on_target') + total('off_target'));
  out.reason_target_extraction_coverage = ratio(total('reason_target_resolved'), total('teaching_decisions'));
  out.reason_on_target_all_question_proxy = ratio(total('reason_on_target'), total('reason_asked'));
  out.reason_on_target_content_only_proxy = ratio(total('reason_on_target'), total('reason_on_target') + total('reason_off_target'));
  out.redundant_reason_target_rate = ratio(total('redundant_reason_target'), total('reason_target_resolved'));
  const annotated = rows.filter(row => row.terminal_action), declared = rows.filter(row => row.wrapups.length);
  const complete = declared.filter(row => row.learned_kps === row.n_kps);
  const closed = complete.filter(row => row.terminal_action?.ends_with_tutor && row.terminal_action.requests_next_learner_turn === false);
  out.terminal_actions = { annotated_sessions: annotated.length, annotation_coverage: ratio(annotated.length, rows.length),
    declared_consolidations: declared.length, annotated_consolidations: declared.filter(row => row.terminal_action).length,
    consolidation_requests_next_turn: declared.filter(row => row.terminal_action?.requests_next_learner_turn === true).length,
    consolidation_with_visible_closure: declared.filter(row => row.terminal_action?.ends_with_tutor && row.terminal_action.requests_next_learner_turn === false).length };
  out.outcomes = { declared_complete: complete.length, premature_declared: declared.length - complete.length,
    complete_with_visible_closure: closed.length, visible_closure_fully_annotated: annotated.length === rows.length,
    error_only_counterfactual_success_rate_bounds: annotated.length === rows.length && rows.length ?
      [closed.length / rows.length, (closed.length + out.error_sessions) / rows.length] : null };
  if (rows.some(row => row.round2)) {
    const routes = rows.flatMap(row => row.round2?.routes || []);
    out.round2 = { gate_blocked: rows.reduce((n, row) => n + (row.round2?.gate_blocked || 0), 0),
      quorum_repaired: rows.reduce((n, row) => n + (row.round2?.quorum_repaired || 0), 0), hybrid_route_denominator: routes.length,
      hybrid_routes: Object.fromEntries(['jev_high', 'jev_low', 'qwen'].map(route => [route,
        { n: routes.filter(value => value === route).length, share: ratio(routes.filter(value => value === route).length, routes.length) }])) };
  }
  return out;
}
function numericMetrics(rows) {
  const a = aggregate(rows);
  return { classifier_accuracy: a.classifier.state_accuracy, classifier_macro_f1: a.classifier.macro_f1,
    tutor_accuracy: a.tutor.state_accuracy, tutor_macro_f1: a.tutor.macro_f1,
    disagreement: a.agreement.disagreement_rate, agreement_coverage: a.agreement.coverage,
    classifier_false_covered: ratio(a.classifier.false_covered, a.classifier.denominator), classifier_missed_covered: ratio(a.classifier.missed_covered, a.classifier.denominator),
    tutor_false_covered: ratio(a.tutor.false_covered, a.tutor.denominator), tutor_missed_covered: ratio(a.tutor.missed_covered, a.tutor.denominator),
    error_session_rate: ratio(a.error_sessions, a.sessions), unit_coverage_fraction: a.unit_coverage_fraction,
    learned_fraction: a.learned_fraction, mean_turns: a.mean_turns, d1_per_consolidation: a.d1_per_consolidation,
    premature_per_consolidation: a.premature_per_consolidation };
}
function bootstrap(rows, weights, n = 10000, seed = 7) {
  assert(Number.isInteger(n) && n > 0, 'Positive bootstrap count required');
  const arms = Object.keys(weights), indexed = {};
  for (const arm of arms) {
    indexed[arm] = new Map();
    for (const row of rows.filter(r => r.arm === arm)) {
      const key = JSON.stringify([row.scenario, row.persona, row.rep]);
      assert(!indexed[arm].has(key), 'Duplicate paired session'); indexed[arm].set(key, row);
    }
  }
  const keys = [...indexed[arms[0]].keys()].sort();
  assert(keys.length && arms.every(arm => JSON.stringify([...indexed[arm].keys()].sort()) === JSON.stringify(keys)), 'Complete matched pairs required');
  const strata = new Map();
  for (const key of keys) { const stratum = JSON.stringify(JSON.parse(key).slice(0, 2)); if (!strata.has(stratum)) strata.set(stratum, []); strata.get(stratum).push(key); }
  const contrast = selected => {
    const metrics = arms.map(arm => numericMetrics(selected.map(key => indexed[arm].get(key))));
    return Object.fromEntries(Object.keys(metrics[0]).map(key => [key, metrics.some(m => m[key] === null) ? null : arms.reduce((sum, arm, i) => sum + weights[arm] * metrics[i][key], 0)]));
  };
  const point = contrast(keys), samples = Object.fromEntries(Object.keys(point).map(key => [key, []]));
  let state = seed >>> 0;
  const random = () => { state = (Math.imul(state, 1664525) + 1013904223) >>> 0; return state / 2 ** 32; };
  for (let i = 0; i < n; i++) {
    const selected = [...strata.values()].flatMap(group => group.map(() => group[Math.floor(random() * group.length)]));
    for (const [key, value] of Object.entries(contrast(selected))) if (value !== null) samples[key].push(value);
  }
  return Object.fromEntries(Object.entries(point).map(([key, value]) => { const s = samples[key].sort((a, b) => a - b); return [key,
    { diff: value, ci95: value !== null && s.length ? [s[Math.floor(.025 * (s.length - 1))], s[Math.floor(.975 * (s.length - 1))]] : null,
      valid_resamples: s.length, requested_resamples: n }]; }));
}
function expectedSessions(frozen) {
  const entries = [];
  for (const arm of frozen.arms) for (const scenario of frozen.scenarios) for (const persona of frozen.selection.personas)
    for (let rep = 1; rep <= frozen.selection.reps; rep++) entries.push({ relative: `${arm.id}/${scenario.slug}/${persona}-rep${rep}.json`, arm: arm.id, scenario: scenario.title, persona, repetition: rep });
  assert(entries.length > 0, 'Empty cohort'); return entries;
}
function terminalActions(run, key) {
  const file = path.join(run, 'terminal-actions.json');
  if (!fs.existsSync(file)) return { annotations: {}, sha256: null };
  const values = read(file), out = {};
  assert(Array.isArray(values) && values.length === Object.keys(key.sessions).length, 'Terminal annotation cohort mismatch');
  for (const annotation of values) {
    const entry = key.sessions[annotation.room_id];
    assert(entry && !out[entry.session], 'Unknown/duplicate terminal annotation');
    const session = read(path.join(run, entry.session)), last = session.transcript.at(-1);
    assert(annotation.ends_with_tutor === (last?.user_role === 'tutor') && annotation.final_message_id === (last?.id ?? null), 'Terminal annotation speaker/message mismatch');
    assert(annotation.ends_with_tutor ? typeof annotation.requests_next_learner_turn === 'boolean' : annotation.requests_next_learner_turn === null, 'Terminal annotation requires independent decision');
    assert(['manual', 'blind_extractor'].includes(annotation.source) && typeof annotation.note === 'string' && annotation.note.trim(), 'Terminal annotation requires independent source and note');
    out[entry.session] = annotation;
  }
  return { annotations: out, sha256: sha(fs.readFileSync(file)) };
}
function loadCohort(run, options = {}) {
  const standard = options.standard || 'v3.1', goldDir = options.goldDir || 'labels-gold', goldFreeze = options.goldFreeze || 'gold-freeze.json';
  const frozen = read(path.join(run, 'frozen.json')), key = read(path.join(run, 'blind-key.json')), freeze = read(path.join(run, goldFreeze));
  assert(key.frozen_sha256 === frozen.fingerprint && freeze.frozen_sha256 === frozen.fingerprint, 'Gold fingerprint mismatch');
  assert(freeze.evidence_rules_sha256 === key.evidence_rules_sha256 && key.evidence_rules_sha256 === sha(fs.readFileSync(path.join(run, 'blind', 'gold-labeling-guide-v3.txt'))), 'Gold evidence rules changed');
  const expected = expectedSessions(frozen), entries = Object.entries(key.sessions);
  assert(entries.length === expected.length && new Set(entries.map(([, e]) => e.session)).size === expected.length, 'Blind cohort mismatch');
  assert(Array.isArray(key.order) && new Set(key.order).size === entries.length && JSON.stringify([...key.order].sort()) === JSON.stringify(entries.map(([id]) => id).sort()), 'Blind ordering mismatch');
  const actualLabels = fs.readdirSync(path.resolve(run, goldDir)).filter(f => f.endsWith('.json')).sort().map(f => 'labels-gold/' + f);
  assert(JSON.stringify(actualLabels) === JSON.stringify(freeze.gold_files.map(f => f.path).sort()), 'Frozen gold file set mismatch');
  assert(JSON.stringify(actualLabels) === JSON.stringify(entries.map(([id]) => 'labels-gold/' + id + '.json').sort()), 'Gold cohort mismatch');
  for (const entry of freeze.gold_files) assert(sha(fs.readFileSync(path.resolve(run, goldDir, path.basename(entry.path)))) === entry.sha256, 'Frozen gold changed');
  const questionFile = path.join(run, 'question-targets.json'), questionData = fs.existsSync(questionFile) ? read(questionFile) : null;
  assert(!questionData || questionData.frozen_sha256 === frozen.fingerprint, 'Question annotation fingerprint mismatch');
  const terminal = terminalActions(run, key);
  const rows = expected.map(e => {
    const pair = entries.find(([, value]) => value.session === e.relative);
    assert(pair, 'Missing blind session');
    const [id, entry] = pair, session = read(path.join(run, e.relative)), label = read(path.resolve(run, goldDir, id + '.json'));
    assert(entry.session_sha256 === sha(fs.readFileSync(path.join(run, e.relative))), 'Labeled session changed');
    for (const field of ['arm', 'scenario', 'persona', 'repetition']) assert(entry[field] === e[field] && session[field] === e[field], 'Session metadata mismatch');
    assert(session.completed === true && session.frozen_sha256 === frozen.fingerprint, 'Incomplete/stale session');
    assert(label.room_id === id && ['error', 'truncation', 'consolidation'].includes(session.termination.reason), 'Invalid session/label');
    assert(JSON.stringify(entry.termination) === JSON.stringify(session.termination), 'Termination provenance mismatch');
    const allowed = new Set(frozen.meaning_units.scenarios[e.scenario].map(u => u.id));
    for (const l of label.labels) {
      for (const field of ['demonstrates', 'contradicts']) assert(Array.isArray(l[field]) && l[field].every(u => allowed.has(unitId(u))) && new Set(l[field].map(unitId)).size === l[field].length, 'Invalid label unit');
      assert(!l.demonstrates.some(u => l.contradicts.map(unitId).includes(unitId(u))), 'Conflicting gold');
    }
    return { ...scoreSession(session, label.labels, frozen.meaning_units, questionData?.sessions?.[e.relative] || [], terminal.annotations[e.relative] || null, standard), session: e.relative };
  });
  return { frozen, rows, gold_freeze_sha256: sha(fs.readFileSync(path.join(run, goldFreeze))), terminal_actions_sha256: terminal.sha256 };
}
function scoreRun(run, resamples = 10000, options = {}) {
  const standard = options.standard || 'v3.1';
  const { frozen, rows, gold_freeze_sha256, terminal_actions_sha256 } = loadCohort(run, options), arms = frozen.arms.map(a => a.id);
  const contrasts = {};
  for (let i = 0; i < arms.length; i++) for (let j = i + 1; j < arms.length; j++) contrasts[arms[j] + '-minus-' + arms[i]] = bootstrap(rows, { [arms[i]]: -1, [arms[j]]: 1 }, resamples);
  if (['v2-current', 'v3-current', 'v2-aligned', 'v3-aligned'].every(arm => arms.includes(arm))) {
    contrasts.kp_main_effect = bootstrap(rows, { 'v2-current': -.5, 'v3-current': .5, 'v2-aligned': -.5, 'v3-aligned': .5 }, resamples);
    contrasts.alignment_main_effect = bootstrap(rows, { 'v2-current': -.5, 'v3-current': -.5, 'v2-aligned': .5, 'v3-aligned': .5 }, resamples);
    contrasts.interaction = bootstrap(rows, { 'v2-current': 1, 'v3-current': -1, 'v2-aligned': -1, 'v3-aligned': 1 }, resamples);
  }
  return { schema: 'kp-v3-scores/1', standard, frozen_sha256: frozen.fingerprint, gold_freeze_sha256, terminal_actions_sha256,
    scoring_source_sha256: sha(fs.readFileSync(__filename)),
    ...(standard !== 'v3.1' ? { scoring_map_sha256: sha(JSON.stringify(frozen.meaning_units.kp_outcomes_v32 || require('./meaning-units-v3.2.json').kp_outcomes_v32)) } : {}),
    definitions: { gold: 'Every all_of group is required; any one any_of member suffices. Gold persists until contradicted. Partial means some mapped content but incomplete.',
      classifier: 'State accuracy and 3-state macro F1 include error outputs as incorrect; needs_review is not a gold semantic state.',
      tutor: 'Binary complete/open claims: structured decision.kp_claims preferred, then consolidation claims all complete or structured decision.target_kp claims that target open. No absent target is guessed. Reason-only target parsing is a separate Layer B intent proxy.',
      unknowns: 'Unclaimed tutor KP opportunities are unknown and remain in accuracy/F1 denominator; claim coverage is reported. Agreement is conditional on both claims being available with coverage and all-opportunity rate.',
      errors: 'Every frozen session retained. Failure before first learner contributes one failed opportunity per KP. Failed outputs after learner evidence count incorrect; session, turn, and per-KP error totals are distinct.',
      layer_b: 'Layer B coverage, turn counts, consolidation conflict, premature/missed consolidation, reason-target and independent question-target metrics retained. One explicit task-group outcome replaces historical AND/OR sensitivity metrics.',
      unit_coverage: 'unit_coverage_fraction uses the expanded arm-invariant union. legacy_unit_coverage_fraction uses exactly the original Layer B unit IDs for direct comparability; unmapped legacy units do not determine KP completion.',
      terminal_actions: 'Independent complete-cohort annotation distinguishes declared consolidation from a visible final response that requests no next learner turn. Missing annotations are reported and never guessed.',
      error_bounds: 'Extreme sensitivity bounds vary failed sessions only: lower = observed correct visible closures / all sessions; upper adds all error sessions as hypothetical successes. Requires complete terminal annotations. These are not retry-performance estimates.',
      bootstrap: 'Matched scenario/persona/rep resampled together within scenario/persona; all four arms share samples for factorial effects; 95% percentile intervals.' },
    by_arm: Object.fromEntries(arms.map(arm => [arm, aggregate(rows.filter(r => r.arm === arm))])),
    by_arm_scenario: Object.fromEntries(arms.flatMap(arm => frozen.scenarios.map(s => [arm + '|' + s.title, aggregate(rows.filter(r => r.arm === arm && r.scenario === s.title))]))),
    by_arm_kp: Object.fromEntries(arms.flatMap(arm => frozen.scenarios.flatMap(s => Object.keys(mappingsFor(frozen.meaning_units, s.title, arm, standard)).map(number => {
      const selected = rows.filter(r => r.arm === arm && r.scenario === s.title), kp = Number(number);
      return [arm + '|' + s.title + '|KP' + number, {
        classifier: correctness(selected.flatMap(r => r.classifier.filter(item => item.kp === kp)), STATES, 'covered'),
        tutor: correctness(selected.flatMap(r => r.tutor.filter(item => item.kp === kp)), [false, true], true)
      }];
    })))),
    contrasts, sessions: rows };
}
module.exports = { outcome, mappingsFor, tutorClaims, targetProxy, timeline, scoreSession, correctness, aggregate, bootstrap, expectedSessions, terminalActions, loadCohort, scoreRun };
if (require.main === module) {
  const [run, output, ...args] = process.argv.slice(2), options = {};
  assert(run && output && args.length % 2 === 0, 'Usage: node score.cjs RUN_DIRECTORY OUTPUT.json [--standard v3.1|v3.2|v3.3] [--gold-dir labels-gold] [--gold-freeze gold-freeze.json]');
  const names = { '--standard': 'standard', '--gold-dir': 'goldDir', '--gold-freeze': 'goldFreeze' };
  for (let i = 0; i < args.length; i += 2) {
    assert(names[args[i]] && !(names[args[i]] in options), 'Invalid/duplicate score option');
    options[names[args[i]]] = args[i + 1];
  }
  const result = scoreRun(path.resolve(run), 10000, options);
  fs.mkdirSync(path.dirname(path.resolve(output)), { recursive: true });
  fs.writeFileSync(output, JSON.stringify(result, null, 2) + '\n');
  const legacyOutput = result.standard === 'v3.1' && !options.goldDir ? path.join(path.dirname(output), path.basename(output, '.json') + '-legacy-metrics.json') : null;
  if (legacyOutput) {
  const legacy = spawnSync('python3', [path.join(__dirname, 'legacy_metrics.py'), path.resolve(run), path.resolve(output), path.resolve(legacyOutput)],
    { encoding: 'utf8', env: { ...process.env, PYTHONDONTWRITEBYTECODE: '1' } });
  assert(legacy.status === 0, 'Legacy sensitivity companion failed: ' + (legacy.stderr || legacy.error?.message || legacy.stdout));
  }
  console.log(JSON.stringify({ output, legacy_output: legacyOutput, sessions: result.sessions.length, arms: Object.keys(result.by_arm) }));
}
