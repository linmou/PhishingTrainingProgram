#!/usr/bin/env node
// Purpose: triage every generated reply for independent manual review of content-token edits and question-count changes.
'use strict';
const { fs, path, DIR, read, save, sha } = require('./common.cjs');
const contractions = {
  "can't":"can not", "cannot":"can not", "won't":"will not", "don't":"do not", "doesn't":"does not", "didn't":"did not",
  "isn't":"is not", "aren't":"are not", "wasn't":"was not", "weren't":"were not", "hasn't":"has not", "haven't":"have not", "hadn't":"had not",
  "couldn't":"could not", "shouldn't":"should not", "wouldn't":"would not", "mustn't":"must not", "needn't":"need not",
  "i'm":"i am", "you're":"you are", "we're":"we are", "they're":"they are", "it's":"it is", "that's":"that is", "what's":"what is", "there's":"there is", "here's":"here is",
  "i've":"i have", "you've":"you have", "we've":"we have", "they've":"they have", "i'll":"i will", "you'll":"you will", "we'll":"we will", "they'll":"they will", "it'll":"it will", "let's":"let us"
};
function words(text) {
  // Only punctuation-delimited occurrences are ignored as candidate connector insertions.
  // This is retrieval normalization, not an assertion that any connector is semantically safe.
  const connector = /(^|[,;:.!?—]\s*)(ngl|for real|okay but|wait)(?=\s*[,;:.!?—]|\s*$)/gi;
  const cleaned = text.toLowerCase().replace(/’/g,"'").replace(connector, '$1');
  return (cleaned.match(/[\p{L}\p{N}]+(?:'[\p{L}]+)*/gu) || []).flatMap(w => (contractions[w] || w).split(' '));
}
function counts(tokens) { return tokens.reduce((m,t) => m.set(t,(m.get(t)||0)+1), new Map()); }
function difference(a,b) {
  const x=counts(a), y=counts(b);
  return [...x].flatMap(([word,n]) => Array(Math.max(0,n-(y.get(word)||0))).fill(word));
}
if (require.main === module) {
const outputDir = path.join(DIR,'raw/outputs');
const all = fs.readdirSync(outputDir).filter(f => f.endsWith('-candidate.json')).sort().map(file => {
  const o=read(path.join(outputDir,file));
  const before=words(o.draft), after=words(o.suggested_response);
  const removed=difference(before,after), added=difference(after,before);
  const questions={draft:(o.draft.match(/\?/g)||[]).length,voiced:(o.suggested_response.match(/\?/g)||[]).length};
  return {id:o.generation_id,role:o.role,guard_mode:o.decision.guard_mode,instruction:o.decision.instruction,draft:o.draft,voiced:o.suggested_response,removed,added,questions,residual:removed.length>0||added.length>0||questions.draft!==questions.voiced};
});
const residual=all.filter(o=>o.residual);
const dest=path.join(DIR,'edit-triage.json');
save(dest,{iteration:process.env.VOICE_ITERATION,timestamp:new Date().toISOString(),script_sha256:sha(fs.readFileSync(__filename)),method:'All outputs; normalize listed contractions, ignore punctuation-delimited casual markers, compare content-token multisets and question-mark counts. Retrieval for human review only; no semantic pass/fail inference.',limitations:['Token equality does not prove meaning equivalence, actor preservation or correct clause references.','Marker removal does not establish that a connector is appropriate.','Semantically equivalent rewording can produce residual tokens.'],outputs:all.length,residual_count:residual.length,without_residual:all.length-residual.length,residual});
console.log(JSON.stringify({path:dest,outputs:all.length,residual:residual.length,without_residual:all.length-residual.length}));
}
module.exports = { words, difference };
