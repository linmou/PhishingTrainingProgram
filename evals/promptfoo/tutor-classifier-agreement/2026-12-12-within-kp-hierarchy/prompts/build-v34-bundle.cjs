#!/usr/bin/env node
// Purpose: build and hash-verify the v3.4 within-KP shallow-to-deep entailment prompt bundle
// from the exact current production classifier and tutor prompt sources.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const DIR = __dirname;
const ROOT = path.resolve(DIR, '../../../../..');
const sha = text => crypto.createHash('sha256').update(text).digest('hex');

function applyEdits(source, edits, label) {
  let out = source;
  for (const [i, [before, after]] of edits.entries()) {
    const parts = out.split(before);
    if (parts.length !== 2) {
      throw new Error(`${label} edit #${i + 1} did not match exactly once (matches=${parts.length - 1}): ${before.slice(0, 90)}`);
    }
    out = out.replace(before, after);
  }
  return out;
}

const CLS_PATH = path.join(ROOT, 'tutor-system/src/services/learningAnalysisPrompt.ts');
const TUT_PATH = path.join(ROOT, 'tutor-system/src/services/prompts/activeTutorAgentPrompt.ts');

const baseCls = fs.readFileSync(CLS_PATH, 'utf8');
const baseTut = fs.readFileSync(TUT_PATH, 'utf8');

const classifierEdits = [
  [
    `A point has one to three contained task types: Observation task identifies something visible in the room, including poster name/profile picture; Understanding task (also labelled What to understand) states knowledge; Behavior task names or chooses a positive safe action. A point is complete only when every contained task is demonstrated. A learner stating content in their own message counts even when the tutor or another learner said it immediately before (echo); bare agreement or a yes/no reply demonstrates no task. One named alternative in an "or" list suffices. These are basic, memory-level points: credit generously. Every TASK still needs some owned learner wording, but within a task a vague, loose, partial or keyword-level expression of its core idea counts, and implied steps or parts joined by "and" need not be stated separately. One phrase may demonstrate two tasks when it plainly expresses both. A tentative or question-form answer ("the neighbourhood reveals her location?") counts as stating its content. Observation: naming the relevant visible thing or any concrete detail of it counts, not only the exact detail in area_text. When in doubt whether some learner wording expresses a task's core idea, credit that task. Generosity works only within a task: a task with no learner wording about it stays missing, and showing one task never implies another (recognizing a risk is not the safe Behavior; quoting the address is not describing a location generally).`,
    `A point has one to three contained task types ordered from shallow to deep inside that single point: Observation task (identifies something visible in the room, including poster name/profile picture) < Understanding task (also labelled What to understand; states knowledge) < Behavior task (names or chooses a positive safe action). Within ONE point, demonstrating a deeper task satisfies the shallower task(s) of that SAME point (unless the learner explicitly contradicts a shallower task): cue-specific Understanding satisfies that point's Observation even when the tutor pointed out or quoted the visible detail; demonstrating that point's configured positive safe Behavior satisfies that point's Observation and Understanding, completing the point directly. Therefore a point is complete once its deepest contained task is demonstrated (with no unresolved contradiction): if a point contains ONLY an Observation task (no Understanding or Behavior task in area_text), demonstrating that Observation completes the point (demonstrated_understanding, NOT initial_signal); if its deepest task is Understanding, demonstrating Understanding completes it; if its deepest task is Behavior, demonstrating Behavior completes it. Entailment is strictly ONE-WAY (deep => shallow) and strictly WITHIN ONE point: a shallower task NEVER implies a deeper task (Observation never satisfies Understanding or Behavior; Understanding never satisfies Behavior), and a task or generic slogan ("don't click", "keep it private") from one point NEVER satisfies a different point. Watch the event-name trap: whenever area_text includes a Behavior task, stating only Observation or Understanding (e.g., explaining a risk without stating the safe action) is INCOMPLETE (initial_signal from pending, or no event from partially_covered) — NEVER emit demonstrated_understanding while a Behavior task in area_text has no learner wording. A learner stating content in their own message counts even when the tutor or another learner said it immediately before (echo); bare agreement or a yes/no reply demonstrates no task. Generic verdict ≠ Understanding: calling something "fake", "weird", "sus", "sketchy", "bad", or "a scam" without stating the point's actual Understanding meaning (e.g., why scary words pressure people out of fear, why a sender name/typo is suspicious, why a vague account is suspicious, why a domain is not an official company site, or why a short link hides its destination) NEVER satisfies an Understanding task because the learner may be guessing; if the learner names a visible cue alongside a generic verdict (e.g., "the red warning thing looks fake", "the link looks weird", "that bit.ly link looks sus"), credit at most Observation (only when an Observation task is in area_text), never Understanding. One named alternative in an "or" list suffices. These are basic, memory-level points: credit generously within a task once the learner expresses its actual core idea—a loose, partial, tentative, question-form, or keyword-level expression of that core idea counts, and implied steps or parts joined by "and" need not be stated separately. When in doubt whether some substantive learner wording expresses a task's core idea, credit that task.`
  ],
  [
    `An item requiring Observation and Behavior needs both tasks; the core idea suffices within each task and alternatives remain alternatives.`,
    `Inside an item with Observation, Understanding, and/or Behavior, demonstrating a deeper task satisfies shallower tasks of that same item, while demonstrating only a shallower task leaves deeper tasks missing; the core idea suffices within each task and alternatives remain alternatives.`
  ],
  [
    `- Target: “Observation: Explain why reposting a drawing needs consent. Behavior: Ask the author before reposting.” Same learner answer: “I'd ask the artist first.” Incomplete: behavior met, observation missing. It cannot be counted as an implied explanation.\n- Same two-task target. Earlier assessed learner: “It's their creative work; sharing it should be their decision.” Current: “I'd ask the artist first.” Complete across messages. If the earlier explanation came from the tutor or another learner, observation is still missing.`,
    `- Target: “Observation: The drawing belongs to another artist. Understanding: Reposting someone's work without permission is unfair. Behavior: Ask the author before reposting.” Learner: “I'd ask the artist first.” Complete: demonstrating this target's specific Behavior satisfies its shallower Observation and Understanding tasks within this same target.\n- Same three-task target. Learner: “It's their creative work; sharing it should be their decision.” Incomplete (initial_signal from pending): Understanding satisfies Observation within this target, but the deeper Behavior task (“ask the author”) is still missing; shallow never implies deep.\n- Different-target boundary: Target A is “Behavior: Describe the destination in general terms.” Target B is “Behavior: Share meetup plans privately.” Learner: “I'd just text my friends privately.” Complete for Target B only; no event for Target A because a behavior for one target never satisfies a different target.`
  ],
  [
    `- Owner anchors: "the link is weird" completes Account KP4 domain Observation; "i wouldnt click, id check the app" completes Account KP1 stay-calm Behavior; "after is better", answering before or after leaving, completes Movie KP2 publish-after-leaving Behavior; "take it down", even referring to the address line, completes Location KP1 remove-post Behavior. Each completes only the named task; another missing task still needs learner evidence.`,
    `- Owner anchors (within-KP hierarchy, Observation-only KPs, upward non-entailment, & generic-verdict boundary): "after is better" (answering before or after leaving) demonstrates Movie KP2 Behavior and therefore completes Movie KP2 (Observation + Understanding entailed); "take it down" demonstrates Location KP1 Behavior and therefore completes Location KP1 (Observation entailed); "he just posted his number" on Contact KP1 (which has ONLY an Observation task and no Understanding/Behavior task) completes Contact KP1 (demonstrated_understanding, NOT initial_signal); "to make you panic and click" (answering why scary words are used) demonstrates Account KP1 Understanding and entails KP1 Observation (completing 2-task Obs+Und KP1, but NOT a deeper KP1 Behavior if one is configured); "not a real social media site" (answering about testdrive.info) demonstrates Account KP4 Understanding and entails KP4 Observation, completing KP4; BY CONTRAST (upward non-entailment): "anyone/strangers can see it" on Location KP3 (which has Behavior task "Share invitations privately with trusted friends") or "someone can look up that house number and find her house" on Location KP2 (which has Behavior task "check the background and hide clues") demonstrates Understanding ONLY — emit initial_signal from pending (or no event from partially_covered), NEVER demonstrated_understanding because the Behavior task is still missing; BY CONTRAST (generic verdict ≠ Understanding): "the red warning thing looks fake" demonstrates Account KP1 Observation ONLY (initial_signal, NOT KP1 Understanding because fear/panic pressure is unstated); "the link looks weird" explicitly names the visible link — when area_text has BOTH Observation and Understanding tasks, emit initial_signal (Observation met, Understanding missing), whereas when area_text has ONLY an Understanding task (no Observation task), emit no event because unofficial/non-company domain is unstated; "that bit.ly link looks sus" demonstrates iTunes KP4 Observation ONLY (initial_signal, NOT hidden-destination Understanding); bare "that looks fake" with no visible cue named and no explanation demonstrates no task.`
  ],
  [
    `4. Complete evidence from pending or partially_covered → demonstrated_understanding. This event name means every task of the point is now shown; completing only the Understanding task is not this event. This includes a complete intended action and a current answer that completes this learner's earlier evidence.\n5. An actual correct task with another task still missing, from pending → initial_signal. The missing task must be in area_text. If no actual component is demonstrated, return no event. Incomplete evidence on a partial point also returns no event.`,
    `4. Complete evidence from pending or partially_covered → demonstrated_understanding. This event name means the point's deepest contained task is now demonstrated (satisfying shallower tasks of that same point under the within-KP hierarchy, with no unresolved contradiction). This includes a 1-task Observation-only point once its Observation is demonstrated. Whenever area_text contains a Behavior task, demonstrating Observation or Understanding alone NEVER emits demonstrated_understanding (even though the event name contains "understanding").\n5. A shallower task demonstrated while a deeper task of the same point in area_text is still missing (including Understanding shown when area_text has a Behavior task), from pending → initial_signal. If no actual component is demonstrated, return no event. Showing only a shallower task on an already partial point returns no event.`
  ],
  [
    `For each contained task use a separate “Observation: evidence or missing”, “Understanding: evidence or missing”, or “Behavior: evidence or missing” clause, covering each task’s core idea without requiring every word or implied step.`,
    `For each contained task use a separate “Observation: evidence, entailed by Understanding/Behavior, or missing”, “Understanding: evidence, entailed by Behavior, or missing”, or “Behavior: evidence or missing” clause, covering each task’s core idea without requiring every word or implied step.`
  ]
];

const tutorEdits = [
  [
    `Each knowledge point has one to three contained tasks: Observation task (something visible in the room, including the poster's name/profile picture), Understanding task (knowledge, also labelled What to understand), and Behavior task (a positive safe action). Trace the point by its original heading. Teach one point at a time, working on its still-missing tasks; completion requires every task it contains.\nStay on the current point until this learner has demonstrated every task it contains. Change points before then only when the learner leads the change or protection is needed. Before choosing the next task, interpret the latest contribution against the outstanding tutor question.\nAfter a demonstrated task, work on the same point's remaining task if its required meaning is still missing; that is progression, not repetition. When every contained task is demonstrated, move to another unmet point.`,
    `Each knowledge point has one to three contained tasks ordered from shallow to deep: Observation task (something visible in the room, including the poster's name/profile picture) < Understanding task (knowledge, also labelled What to understand) < Behavior task (a positive safe action). Trace the point by its original heading. Teach one point at a time, scaffolding shallow-to-deep on still-missing deeper tasks.\nWithin ONE point, demonstrating a deeper task satisfies shallower tasks of that SAME point unless contradicted: cue-specific Understanding satisfies Observation (even if you pointed out the visible detail), and the point's configured Behavior satisfies Observation and Understanding. Do not drag the learner backward to repeat an Observation or Understanding task of a point once they have demonstrated a deeper task of that same point. A bare generic verdict like "looks fake", "looks weird", or "sus" without explaining why is only an Observation (or guess), not Understanding—probe for the actual reason before moving on.\nStay on the current point until its deepest contained task is demonstrated and the classifier marks it covered (or the learner leads a topic change or protection is needed). Before choosing the next task, interpret the latest contribution against the outstanding tutor question. After a shallower task, move deeper within the same point; when the point is complete, move to another open point.`
  ],
  [
    `Ask about one missing task with an open question that does not contain its answer.`,
    `Ask about one missing task with an open what/why/how question that does not contain its answer; avoid closed yes/no questions (e.g., "Does it look official?") because yes/no replies demonstrate no task.`
  ],
  [
    `CURRENT LEARNING PROGRESS labels are coarse records of a whole point, not of its Observation, Understanding or Behavior task; partially_covered does not mean that the Observation task is complete. Use them as supporting context, and prioritize the dialogue history when it contains solid evidence that conflicts with a label.`,
    `CURRENT LEARNING PROGRESS and CLASSIFIER PROGRESS labels are authoritative for closing points: history may reopen a Covered point on clear learner contradiction, but treat any point the classifier still marks open (pending, partially_covered, needs_review) as open until the classifier marks it covered—do not claim an open point is covered or wrap up while any point remains open.`
  ]
];

const candidateCls = applyEdits(baseCls, classifierEdits, 'classifier');
const candidateTut = applyEdits(baseTut, tutorEdits, 'tutor');

const bundle = {
  version: 'v3.4.2-within-kp-hierarchy',
  created_at: new Date().toISOString(),
  purpose: 'Refined classifier and tutor prompts implementing within-KP shallow-to-deep entailment (Observation < Understanding < Behavior, evidence rule 6), Observation-only KP completion, strict Understanding-not-Behavior enforcement, generic-verdict-not-understanding boundary, and T02 one-way progress alignment.',
  base_classifier_sha256: sha(baseCls),
  base_tutor_sha256: sha(baseTut),
  classifier_source_sha256: sha(candidateCls),
  tutor_source_sha256: sha(candidateTut),
  classifier_edits: classifierEdits,
  tutor_prompt_edits: tutorEdits,
  classifier_source: candidateCls,
  tutor_source: candidateTut,
};

const outPath = path.join(DIR, 'v34-within-kp-hierarchy.json');
fs.writeFileSync(outPath, JSON.stringify(bundle, null, 2) + '\n');
console.log('Built', outPath);
console.log('  base_cls:', bundle.base_classifier_sha256.slice(0, 12), '-> cand_cls:', bundle.classifier_source_sha256.slice(0, 12));
console.log('  base_tut:', bundle.base_tutor_sha256.slice(0, 12), '-> cand_tut:', bundle.tutor_source_sha256.slice(0, 12));
