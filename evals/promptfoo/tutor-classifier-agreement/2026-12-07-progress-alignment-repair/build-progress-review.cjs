#!/usr/bin/env node
// Purpose: render the frozen classifier experiment as a private, offline progress review.
'use strict';

const fs = require('node:fs');
const path = require('node:path');

const root = __dirname;
const raw = path.join(root, 'raw', 'autoscilab-01');
const frozen = JSON.parse(fs.readFileSync(path.join(raw, 'frozen.json'), 'utf8'));
const reports = Array.from({ length: 6 }, (_, i) =>
  JSON.parse(fs.readFileSync(path.join(raw, `query-${i + 1}`, 'report.json'), 'utf8')));
const caseIds = frozen.cases.map(c => c.id);
const pointsPerCase = new Map(frozen.cases.map(c => [c.id, c.expected.length]));
for (const report of reports) {
  if (report.total !== 27 || report.rows.length !== 27 ||
      report.rows.some(row => !pointsPerCase.has(row.case_id) ||
        row.point_index < 0 || row.point_index >= pointsPerCase.get(row.case_id) ||
        !Array.isArray(row.members) || row.members.length !== 3)) {
    throw new Error(`Query ${report.query} does not match the frozen 27-point panel`);
  }
}

const cases = frozen.cases.map(c => ({
  id: c.id,
  scenario: c.source?.scenario || c.room?.scenario || c.id,
  role: c.role,
  dialogue: c.history.map(m => ({
    speaker: m.user_role === 'student' ? 'Learner' : m.user_role === 'tutor' ? 'Tutor' : m.user_role,
    text: m.content,
    current: m.id === c.message.id,
  })),
  points: c.expected.map((e, i) => ({
    label: `KP ${i + 1}`,
    text: c.kps[i],
    expected: e.event,
    reason: e.reason,
    evidence: e.evidence_quote,
  })),
}));
const successorPath = path.join(root, 'autoscilab-02', 'SUMMARY.json');
const successor = fs.existsSync(successorPath)
  ? JSON.parse(fs.readFileSync(successorPath, 'utf8')) : null;
const data = {
  cases,
  reports: reports.map(r => ({
    query: r.query,
    inputs: r.inputs,
    correct: r.correct,
    total: r.total,
    falseCredit: r.false_credit,
    missedCredit: r.missed_credit,
    memberFalseCredit: r.member_false_credit,
    invalid: r.invalid,
    rows: r.rows,
  })),
  successor,
};
// Keep embedded evidence inert even when dialogue contains HTML or script terminators.
const serialized = JSON.stringify(data).replace(/</g, '\\u003c')
  .replace(/>/g, '\\u003e').replace(/&/g, '\\u0026');
const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><link rel="icon" href="data:,">
<title>Tutor progress repair · evidence review</title>
<style>
:root{color-scheme:light;font:16px/1.5 system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;color:#203044;background:#f5f7f8}
*{box-sizing:border-box}body{margin:0}main{max-width:1120px;margin:auto;padding:32px 20px 80px}h1,h2,h3{line-height:1.2}h1{font-size:2rem;margin:0 0 12px}h2{font-size:1.36rem;margin:0 0 12px}h3{font-size:1.05rem}p{margin:8px 0 16px}.eyebrow{color:#476177;font-weight:700;font-size:.8rem;letter-spacing:.09em;text-transform:uppercase}.lead{font-size:1.1rem;max-width:850px}.panel{background:white;border:1px solid #dbe4e8;border-radius:14px;padding:22px;margin:20px 0;box-shadow:0 1px 3px #17314a0b}.status{border-left:5px solid #bd502b;background:#fff8f4}.status strong{color:#9c3d20}.metrics{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;margin:16px 0}.metric{border:1px solid #d9e4e6;border-radius:10px;padding:14px;background:#f9fcfc}.metric b{display:block;font-size:1.4rem;color:#174d59}.metric small{display:block;color:#526574}.muted{color:#586a77}.table-wrap{overflow-x:auto}table{border-collapse:collapse;width:100%;font-size:.9rem}th,td{border-bottom:1px solid #dfe6e8;padding:9px 10px;text-align:left;vertical-align:top}th{background:#edf3f4;color:#264654;white-space:nowrap}tr.bad{background:#fff4ef}tr.split{background:#fffbea}td.numeric{font-variant-numeric:tabular-nums;white-space:nowrap}.pill{display:inline-block;border-radius:20px;padding:2px 9px;background:#e8f1f3;color:#244e5e;font-size:.8rem}.pill.bad{background:#ffe0d5;color:#8a3219}.pill.good{background:#dcefe5;color:#24533a}.controls{display:flex;gap:14px;align-items:center;flex-wrap:wrap;margin:16px 0}select{padding:8px;border:1px solid #b9c9d0;border-radius:7px;background:white;font:inherit}label{font-weight:600}details{border:1px solid #dbe4e8;border-radius:9px;margin:12px 0;background:white}summary{cursor:pointer;padding:13px 15px;font-weight:650}details>div{padding:0 15px 15px}.dialogue{display:grid;gap:9px}.message{border-left:3px solid #8aa8b5;background:#f5f9fa;padding:9px 12px;border-radius:3px;white-space:pre-wrap}.message.current{border-color:#2b7666;background:#eaf6ef}.message b{display:block;font-size:.82rem;margin-bottom:3px}.kp{white-space:pre-wrap;background:#f6f9fa;padding:10px;border-radius:6px;margin:8px 0}.reason{color:#445963}.mono{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:.83rem}a{color:#175e77}pre{overflow:auto;white-space:pre-wrap;word-break:break-word;background:#f5f9fa;padding:13px;border-radius:7px}.checklist li{margin:7px 0}@media(max-width:650px){main{padding:20px 12px 60px}.panel{padding:16px}h1{font-size:1.7rem}}
</style></head><body><main>
<div class="eyebrow">Local evidence review · 9 December 2026</div>
<h1>Repairing tutor progress judgments</h1>
<p class="lead">The classifier must credit what a learner actually demonstrated for each knowledge point. This page traces the six-turn comparison from real dialogue to reference labels and model votes.</p>
<section class="panel status"><h2>Current product status</h2><p><strong>The issue is not fixed or deployed.</strong> The best prompt package scored 27/27 majority decisions twice on this exposed panel, but individual votes still made false-credit errors. No evaluated candidate passed the full acceptance gate.</p><p class="muted">The prompt in the experimental branch is a failed earlier candidate. The AutoSciLab prompt packages here are research artifacts.</p></section>
<section class="panel"><h2>What was tested</h2><p>Four prompt packages varied whether the classifier explicitly recorded learner attribution and whether it explicitly checked each requirement. Each query replayed the same six production-derived turns and 27 knowledge point judgments. Each turn made three classifier calls, for 18 calls per query. Baseline and attribution-only were each repeated; the other two packages ran once.</p><div class="metrics"><div class="metric"><b>6</b><small>frozen learner turns</small></div><div class="metric"><b>27</b><small>point judgments per query, not learners</small></div><div class="metric"><b>108</b><small>real provider calls</small></div><div class="metric"><b>431,031</b><small>provider tokens, including 28,605 completion</small></div></div><p class="muted">All 108 outputs were valid; no format repairs ran. Dollar cost is unknown because no verified billing rate was available.</p><div id="arms" class="table-wrap"></div><p class="muted">“Correct” compares the majority event with the frozen reference. False credit means the classifier marked a point Covered when the reference did not. Missed credit means the reference marked it Covered but the classifier did not. “Member false credit” counts individual votes before majority across 81 votes per query. A perfect majority score can hide member errors.</p></section>
<section class="panel"><h2>Observed result and interpretation</h2><p><strong>Observed:</strong> Attribution-only corrected the three majority errors in both repeats. Its individual votes still falsely credited movie KP 2 in both repeats and iTunes KP 1 in one repeat. The combined package restored both majority false-credit errors.</p><p><strong>Hypothesis:</strong> Explicitly separating learner-owned content from agreement with tutor-supplied content may help. The package comparison cannot isolate why it helped: instruction length and attention demands also changed. The cases were already exposed, and the requirement-only packages each had one run.</p></section>
<section class="panel"><h2>Inspect the evidence</h2><p>Open a case to read the learner and tutor exchange, every frozen knowledge point and reference reason, and all six queries’ majority and member decisions.</p><div class="controls"><label for="case-filter">Case</label><select id="case-filter"><option value="all">All six cases</option></select><label><input id="errors-only" type="checkbox"> Show only decision errors or split votes</label></div><div id="cases"></div></section>
<section class="panel"><h2>Successor experiment</h2><div id="successor"></div></section>
<section class="panel"><h2>Release checklist</h2><ul class="checklist"><li>Resolve remaining false-credit and under-credit cases, including individual votes.</li><li>Pass ordinary controls and an independently authored unseen set.</li><li>Verify sequential progress and normal tutor behavior with revised knowledge points.</li><li>Verify hosted persistence, then complete staging, merge and production acceptance.</li></ul><p class="muted">No hosted database writes or production checks were performed for this comparison.</p></section>
<section class="panel"><h2>Detailed records</h2><p><a href="README.md">Project status</a> · <a href="autoscilab-01/PLAN.md">Frozen plan</a> · <a href="autoscilab-01/RESULTS.md">Measured results</a> · <a href="autoscilab-01/RESULTS-REVIEW.md">Independent review</a> · <a href="autoscilab-01/experiment_log.md">Experiment log</a> · <a href="raw/autoscilab-01/frozen.json">Frozen input</a></p><p class="muted">The HTML embeds a selected view of local private evidence. Full requests, responses, and vote receipts remain in raw/autoscilab-01/query-1 through query-6.</p></section>
</main><script id="evidence" type="application/json">${serialized}</script><script>
'use strict';
const data=JSON.parse(document.getElementById('evidence').textContent);
const names={'0,0':'Baseline','1,0':'Attribution only','0,1':'Requirements only','1,1':'Combined'};
const eventNames={no_event:'No event',initial_signal:'Initial signal',demonstrated_understanding:'Demonstrated understanding'};
const label=x=>eventNames[x]||String(x);
const node=(tag,text,cls)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e};
const eventValue=x=>({no_event:0,initial_signal:1,demonstrated_understanding:2})[x]??-1;
const group=[['Baseline',[1,6]],['Attribution only',[2,5]],['Requirements only',[4]],['Combined',[3]]];
const armTable=node('table');const ah=node('tr');for(const h of ['Prompt package','Queries / repeats','Correct majority','False credit','Missed credit','Individual false credit'])ah.append(node('th',h));armTable.append(ah);
for(const [name,ids] of group){const rs=ids.map(id=>data.reports.find(r=>r.query===id));const tr=node('tr');for(const value of [name,ids.map(i=>'Q'+i).join(', '),rs.map(r=>r.correct+'/27').join(' · '),rs.map(r=>r.falseCredit).join(' · '),rs.map(r=>r.missedCredit).join(' · '),rs.map(r=>r.memberFalseCredit+'/81').join(' · ')])tr.append(node('td',value));armTable.append(tr)}
document.getElementById('arms').append(armTable);
const filter=document.getElementById('case-filter'),errors=document.getElementById('errors-only'),caseRoot=document.getElementById('cases');
for(const c of data.cases){const option=node('option',c.scenario+' · '+c.id);option.value=c.id;filter.append(option)}
function render(){caseRoot.replaceChildren();for(const c of data.cases){if(filter.value!=='all'&&filter.value!==c.id)continue;const d=node('details');const summary=node('summary',c.scenario+' · '+c.id+' · '+c.role);d.append(summary);const body=node('div');const dialogue=node('details');dialogue.append(node('summary','Actual learner and tutor dialogue'));const messages=node('div',undefined,'dialogue');for(const m of c.dialogue){const item=node('div',undefined,'message'+(m.current?' current':''));item.append(node('b',m.speaker+(m.current?' · assessed turn':'')),node('span',m.text));messages.append(item)}dialogue.append(messages);body.append(dialogue);
for(let i=0;i<c.points.length;i++){const p=c.points[i],entries=data.reports.map(r=>({report:r,row:r.rows.find(row=>row.case_id===c.id&&row.point_index===i)}));const relevant=entries.some(({row})=>row.actual!==row.expected||row.members.some(v=>v!==row.actual));if(errors.checked&&!relevant)continue;const point=node('details');const title=node('summary',p.label+' · reference: '+label(p.expected)+(relevant?' · review votes':''));point.append(title);const inner=node('div');inner.append(node('div',p.text,'kp'),node('p','Reference reason: '+p.reason,'reason'));if(p.evidence)inner.append(node('p','Reference quote: “'+p.evidence+'”','reason'));const wrap=node('div',undefined,'table-wrap'),table=node('table'),head=node('tr');for(const h of ['Query / package','Reference','Majority','Member 1','Member 2','Member 3'])head.append(node('th',h));table.append(head);for(const {report:r,row} of entries){const tr=node('tr',undefined,row.actual!==row.expected?'bad':row.members.some(v=>v!==row.actual)?'split':'');for(const v of ['Q'+r.query+' · '+names[r.inputs.attribution+','+r.inputs.requirements],label(row.expected),label(row.actual),...row.members.map(label)])tr.append(node('td',v));table.append(tr)}wrap.append(table);inner.append(wrap);point.append(inner);body.append(point)}if(errors.checked&&!body.querySelector('details:not(:first-child)'))body.append(node('p','No errors or split votes in this case.','muted'));d.append(body);caseRoot.append(d)}}
filter.addEventListener('change',render);errors.addEventListener('change',render);render();
const successor=document.getElementById('successor');if(data.successor){const s=data.successor;successor.append(node('p',s.status||'Successor results recorded.'));if(Array.isArray(s.conditions)){const wrap=node('div',undefined,'table-wrap'),table=node('table'),head=node('tr');for(const h of ['Condition','Correct majority','False credit','Missed credit','Individual false credit','Valid evidence records','Calls','Tokens'])head.append(node('th',h));table.append(head);for(const c of s.conditions){const tr=node('tr');for(const v of [c.name,c.correct+'/'+c.total,c.false_covered,c.missed_covered,c.member_false_credit,c.schema_valid+'/'+c.schema_total,c.calls,c.tokens])tr.append(node('td',v===undefined?'—':String(v)));table.append(tr)}wrap.append(table);successor.append(wrap)}if(s.conclusion)successor.append(node('p','Observed conclusion: '+s.conclusion));if(s.limitations)successor.append(node('p','Limits: '+(Array.isArray(s.limitations)?s.limitations.join(' '):s.limitations),'muted'));if(s.next_step)successor.append(node('p','Next step: '+s.next_step));const link=node('a','Open successor summary');link.href='autoscilab-02/SUMMARY.json';successor.append(link)}else{successor.append(node('p','A bounded successor is underway. No successor result is recorded in this page yet.','muted'))}
</script></body></html>\n`;
const output = path.join(root, 'progress-review.html');
fs.writeFileSync(output, html);
process.stdout.write(`Wrote ${output} (${Buffer.byteLength(html)} bytes)\n`);
