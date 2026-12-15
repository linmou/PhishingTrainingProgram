#!/usr/bin/env node
// Purpose: score missing actual-Guard baseline metrics without changing frozen c2 score records.
'use strict';
const { path, DIR, read, save } = require('./common.cjs');
const { judgeMetric } = require('./run.cjs');
const e = require('../../v1/evaluator.js');
async function main() {
  const result = {};
  for (const c of read(path.join(DIR,'raw/cases-development-ecological.json'))) for (const role of ['peer','adult']) for (const rep of [1,2,3]) {
    const id = `${c.partition}--${c.id}--${role}--r${rep}`;
    const output = read(path.join(DIR,`raw/outputs/${id}-baseline.json`));
    if (!output.decision.guard_mode) continue;
    const old = read(path.join(DIR,`raw/scores/${id}-baseline.json`));
    const checks = ['guard_tone_safety','disruption_correction','learner_dignity'].filter(m => !old.results.some(r => r.metric === m));
    if (!checks.length) continue;
    const def = {...c, role, expected:{...c.expected,checks}, evaluation_checks:checks, legacy:[]};
    const normalized = {suggested_response:output.suggested_response,mode:'guard',decision:{instruction:output.decision.instruction}};
    result[id] = [];
    for (const [metric,rubric] of Object.entries(e.rubricsFor(def))) {
      const judged = await judgeMetric(`${id}-baseline-supplement-${metric}`, e.judgeMessages(def,normalized,{[metric]:rubric}), {generation_id:id,arm:'baseline',metric}, v => !['error','missing'].includes(e.checkedResult(metric,v?.[metric]).status));
      if (judged.status !== 'ok') throw new Error('Supplement judgment failed: ' + id);
      result[id].push({...e.checkedResult(metric,judged.verdict[metric]),evidence:path.relative(__dirname,path.join(DIR,judged.evidence))});
      console.log(id,metric,result[id].at(-1).status);
    }
  }
  save(path.join(__dirname,'raw/baseline-guard-supplement.json'),result);
}
main().catch(e => {console.error(e);process.exitCode=1;});
