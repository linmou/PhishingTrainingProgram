#!/usr/bin/env node
// prompts/*.json and arms/*.json: verify source identity, exact patch reconstruction and isolated factor configuration.
'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const read = file => JSON.parse(fs.readFileSync(path.join(__dirname, file), 'utf8'));
const sha = value => crypto.createHash('sha256').update(value).digest('hex');
function apply(source, pairs) {
  for (const [before, after] of pairs) { assert.equal(source.split(before).length, 2); source = source.replace(before, after); }
  return source;
}
test('current classifier matches the frozen candidate08 source and all variants match their hashes', () => {
  const hashes = read('prompts/hashes.json'), current = read('prompts/current.json');
  assert.equal(sha(current.classifier_source), '5a7596212b168e2a61d431e5b4c5d653b475da1f912d53c141e098b2d3c613fe');
  assert.equal(current.provenance.classifier_bundle_sha256, '2ba3b0cf88c7a0726ec06ec83d8ed3761102f4b04cc678fd11d0e075e826d976');
  for (const variant of ['current', 'aligned']) {
    const bytes = fs.readFileSync(path.join(__dirname, 'prompts', variant + '.json')), config = JSON.parse(bytes);
    assert.equal(sha(bytes), hashes[variant].prompt_file_sha256);
    for (const field of ['classifier_source', 'tutor_source']) assert.equal(sha(config[field]), hashes[variant][field + '_sha256']);
    assert.equal(sha(JSON.stringify(config.tutor_prompt_edits)), hashes[variant].tutor_prompt_edits_sha256);
  }
  assert.equal(sha(fs.readFileSync(path.resolve(__dirname, '../../../..', current.provenance.tutor_source_path))), hashes.current.tutor_source_sha256);
});
test('aligned sources contain only the exact declared replacements', () => {
  const current = read('prompts/current.json'), aligned = read('prompts/aligned.json');
  assert.equal(apply(current.tutor_source, aligned.tutor_prompt_edits), aligned.tutor_source);
  assert.equal(apply(current.classifier_source, aligned.classifier_prompt_edits), aligned.classifier_source);
  assert.deepEqual(current.tutor_prompt_edits, []); assert.deepEqual(current.classifier_prompt_edits, []);
});
test('four arms vary only inventory and prompt factors with common model/progress settings', () => {
  for (const version of ['v2', 'v3']) for (const variant of ['current', 'aligned']) {
    const id = `${version}-${variant}`, arm = read(`arms/${id}.json`), prompt = read(arm.prompt_file);
    assert.equal(arm.id, id); assert.equal(arm.prompt_variant, variant);
    assert.equal(arm.kp_version, version === 'v2' ? 'kp-v2-2026-12-07' : 'kp-v3-2026-12-10');
    assert.deepEqual(arm.tutor_prompt_edits, prompt.tutor_prompt_edits);
    assert.equal(arm.tutor_model, 'qwen3.8-flash'); assert.equal(arm.classifier_model, 'qwen3.8-flash');
    assert.equal(arm.simulator_model, 'deepseek-v4.1-flash'); assert.equal(arm.progress_format, 'production');
    assert.deepEqual(arm.scenarios, ['Location Sharing', 'Movie Meetup', 'Account Security']);
  }
});
