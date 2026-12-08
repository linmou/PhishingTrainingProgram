#!/usr/bin/env node
// Purpose: evaluate responses saved by check-ai-api-talking-to.sh and fail on any status, field or reply-rule violation.
const fs = require('fs');
const path = require('path');

const CHARACTERS = ['same_age_peer', 'older_peer', 'victim', 'bully', 'educator'];
const PROMPT_VERSION = 'copilot-89e7fda-supervised-v3-talking-to';

function load(dir, name) {
  const status = Number(fs.readFileSync(path.join(dir, name + '.status'), 'utf8').trim());
  let body = null;
  try { body = JSON.parse(fs.readFileSync(path.join(dir, name + '.json'), 'utf8')); } catch { body = null; }
  return { status, body };
}

/** Returns the list of failures for one recorded case; an empty list means it passed. */
function evaluate(name, { status, body }) {
  const expected = { stale_contract: 409, invalid_char: 400, auto: 200, forced_bully: 200 }[name];
  const failures = [];
  if (status !== expected) failures.push(`status ${status}, expected ${expected}`);
  if (expected !== 200) return failures;

  const draft = body && body.ok === true ? body.data : null;
  if (!draft || typeof draft !== 'object') return [...failures, 'no draft in response'];
  const provenance = draft.generation_provenance || {};
  if (!CHARACTERS.includes(draft.raw_character)) failures.push(`invalid raw_character ${draft.raw_character}`);
  if (![...CHARACTERS, 'everyone'].includes(draft.talking_to)) failures.push(`invalid talking_to ${draft.talking_to}`);
  if (typeof draft.raw_response !== 'string' || !draft.raw_response.trim()) failures.push('empty raw_response');
  if (provenance.prompt_version !== PROMPT_VERSION) failures.push(`prompt_version ${provenance.prompt_version}`);
  if (provenance.talking_to !== draft.talking_to) failures.push('provenance.talking_to does not match talking_to');
  if (typeof provenance.model !== 'string' || !provenance.model) failures.push('missing provenance.model');
  if ('id' in draft) failures.push('draft has an id: the operation must not persist');
  if (name === 'forced_bully' && draft.raw_character !== 'bully') failures.push('tutor-selected bully did not reply');
  if (name === 'auto' && draft.talking_to !== 'everyone' && draft.talking_to !== draft.raw_character) {
    failures.push('addressed character did not reply');
  }
  return failures;
}

function main(dir) {
  let failed = false;
  for (const name of ['stale_contract', 'invalid_char', 'auto', 'forced_bully']) {
    const result = load(dir, name);
    const failures = evaluate(name, result);
    const draft = result.body && result.body.data;
    const detail = draft ? ` model=${draft.generation_provenance?.model} talking_to=${draft.talking_to} character=${draft.raw_character}` : '';
    console.log(`${failures.length ? 'FAIL' : 'PASS'} ${name.padEnd(15)} status=${result.status}${detail}${failures.length ? ' :: ' + failures.join('; ') : ''}`);
    failed ||= failures.length > 0;
  }
  process.exit(failed ? 1 : 0);
}

if (require.main === module) main(process.argv[2]);
module.exports = { evaluate };
