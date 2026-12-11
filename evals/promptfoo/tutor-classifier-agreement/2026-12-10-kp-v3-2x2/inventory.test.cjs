#!/usr/bin/env node
// Purpose: test inventory, meaning-unit mapping and public-image provenance structure without assessing semantic wording.
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const read = name => JSON.parse(fs.readFileSync(path.join(__dirname, name), 'utf8'));
const v2 = read('kp-v2-2026-12-07.json');
const v3 = read('kp-v3-2026-12-10.json');
const units = read('meaning-units-v3.json');
const original = read('../2026-12-07-kp-overlap-cooperation/KNOWLEDGE-POINT-REVISIONS.json');
const legacy = read('../2026-12-07-kp-overlap-cooperation/meaning-units.json');

test('inventories preserve all scenario and KP identities with named versions', () => {
  assert.equal(v2.version, 'kp-v2-2026-12-07');
  assert.equal(v3.version, 'kp-v3-2026-12-10');
  for (const inventory of [v2, v3]) {
    assert.equal(inventory.scenarios.length, 7);
    assert.equal(inventory.scenarios.flatMap(s => s.points).length, 33);
    assert.equal(new Set(inventory.scenarios.map(s => s.name)).size, 7);
    assert.deepEqual(inventory.scenarios.map(s => [s.name, s.points.map(p => p.id)]),
      original.scenarios.map(s => [s.name, s.points.map(p => p.id)]));
  }
});

test('v2 texts and v3 source provenance are exact source after fields', () => {
  original.scenarios.forEach((scenario, i) => scenario.points.forEach((point, j) => {
    assert.equal(v2.scenarios[i].points[j].text, point.after);
    assert.equal(v3.scenarios[i].points[j].v2_text, point.after);
  }));
});

test('each v3 KP has one to three distinct allowed task labels and review metadata', () => {
  for (const point of v3.scenarios.flatMap(s => s.points)) {
    const labels = [...point.text.matchAll(/^([A-Za-z ]+task):/gm)].map(m => m[1]);
    assert.ok(labels.length >= 1 && labels.length <= 3);
    assert.equal(new Set(labels).size, labels.length);
    assert.ok(labels.every(label => ['Observation task', 'Understanding task', 'Behavior task'].includes(label)));
    assert.ok(point.changes.length > 0 && point.changes.every(s => typeof s === 'string' && !s.includes('\n')));
    assert.ok(point.rules.length > 0 && point.rules.every(s => typeof s === 'string'));
  }
});

test('meaning-unit IDs are unique and all legacy IDs and texts remain stable', () => {
  const ids = Object.values(units.scenarios).flat().map(u => u.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const [scenario, oldUnits] of Object.entries(legacy.scenarios)) {
    for (const old of oldUnits) {
      const current = units.scenarios[scenario].find(u => u.id === old.id);
      assert.ok(current);
      assert.equal(current.text, old.text);
      assert.equal(current.component, old.component);
      assert.deepEqual(current.baseline_kps, old.baseline_kps);
    }
  }
});

test('all simulation KPs have nonempty explicit outcome groups and exact reverse mappings', () => {
  for (const [scenario, scenarioUnits] of Object.entries(units.scenarios)) {
    const byId = new Map(scenarioUnits.map(u => [u.id, u]));
    for (const [version, inventory] of [['v2', v2], ['v3', v3]]) {
      const points = inventory.scenarios.find(s => s.simulation_name === scenario).points;
      const outcomes = units.kp_outcomes[scenario][version];
      assert.deepEqual(Object.keys(outcomes).map(Number).sort(), points.map(p => p.id).sort());
      const reverse = new Map(scenarioUnits.map(u => [u.id, new Set()]));
      for (const [kp, outcome] of Object.entries(outcomes)) {
        assert.deepEqual(Object.keys(outcome), ['all_of']);
        assert.ok(Array.isArray(outcome.all_of) && outcome.all_of.length > 0);
        for (const group of outcome.all_of) {
          assert.deepEqual(Object.keys(group), ['any_of']);
          assert.ok(Array.isArray(group.any_of) && group.any_of.length > 0);
          assert.equal(new Set(group.any_of).size, group.any_of.length);
          for (const id of group.any_of) {
            assert.ok(byId.has(id), 'Unknown meaning-unit ID: ' + id);
            reverse.get(id).add(Number(kp));
          }
        }
      }
      for (const unit of scenarioUnits) {
        assert.ok(Array.isArray(unit[version + '_kps']));
        assert.deepEqual(unit[version + '_kps'].slice().sort(), [...reverse.get(unit.id)].sort());
      }
    }
  }
});

test('declared alternative groups exactly match multi-member one-of groups', () => {
  const expected = [];
  for (const [scenario, versions] of Object.entries(units.kp_outcomes)) {
    for (const [version, outcomes] of Object.entries(versions)) {
      for (const [kp, outcome] of Object.entries(outcomes)) {
        outcome.all_of.forEach((group, i) => {
          if (group.any_of.length > 1) expected.push({ id: `${scenario}:${version}:${kp}:${i + 1}`,
            scenario, version, kp: Number(kp), operator: 'one-of', units: group.any_of });
        });
      }
    }
  }
  assert.deepEqual(units.alternative_groups, expected);
});

test('public image descriptions have inspectable source files with matching hashes', () => {
  const posts = read('public-posts.json');
  assert.deepEqual(Object.keys(posts.scenarios).sort(), Object.keys(units.scenarios).sort());
  for (const post of Object.values(posts.scenarios)) {
    assert.equal(typeof post.poster, 'string');
    assert.ok(post.description.length > 0 && post.image_description.length > 0);
    assert.equal(path.basename(post.image_path), post.image_file);
    assert.match(post.image_sha256, /^[a-f0-9]{64}$/);
    assert.equal(crypto.createHash('sha256').update(fs.readFileSync(post.image_path)).digest('hex'), post.image_sha256);
    assert.ok(post.inspection.length > 0);
  }
});
