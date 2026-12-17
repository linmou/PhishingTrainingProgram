#!/usr/bin/env node
// Purpose: record local dependency hashes and complete raw-evidence inventory without copying bulk into Git.
'use strict';
const { fs, path, DIR, ROOT, sha, save, rawManifest } = require('./common.cjs');
require('./production.cjs');
require('../../v1/evaluator.js');
const label = process.argv[2] || 'final';
const paths = new Set(Object.keys(require.cache).filter(file => file.startsWith(ROOT + '/') && !file.includes('/node_modules/')));
for (const file of fs.readdirSync(DIR)) if (file.endsWith('.cjs')) paths.add(path.join(DIR, file));
const dependencies = [...paths].sort().map(file => ({ file: path.relative(ROOT, file), sha256: sha(fs.readFileSync(file)) }));
save(path.join(DIR, 'raw', `inventory-${label}.json`), rawManifest());
const manifest = rawManifest();
save(path.join(DIR, `provenance-${label}.json`), { recorded_at: new Date().toISOString(), dependencies, raw: { ...manifest, files: undefined } });
console.log(JSON.stringify({ label, dependencies: dependencies.length, raw_files: manifest.file_count, raw_bytes: manifest.size_bytes, raw_sha256: manifest.sha256 }));
