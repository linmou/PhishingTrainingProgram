#!/usr/bin/env node
// Purpose: fetch the production frontend and record i2 bundle markers and hashes for release acceptance.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const sha = value => crypto.createHash('sha256').update(value).digest('hex');
const site = 'https://phishingtrainingprogram.onrender.com';
async function main() {
  const response = await fetch(site + '/?voice_release_check=' + Date.now(), { cache: 'no-store', signal: AbortSignal.timeout(30000) });
  if (!response.ok) throw new Error('Site HTTP ' + response.status);
  const html = await response.text();
  const main = html.match(/src="([^"]*\/static\/js\/main\.[^"]+\.js)"/);
  if (!main) throw new Error('Main bundle not found');
  const url = new URL(main[1], site).href;
  const bundleResponse = await fetch(url, { cache: 'no-store', signal: AbortSignal.timeout(30000) });
  if (!bundleResponse.ok) throw new Error('Bundle HTTP ' + bundleResponse.status);
  const bundle = await bundleResponse.text();
  const markers = {
    i2_policy: bundle.includes('Restyle the draft; its teaching decision is final.'),
    i2_peer: bundle.includes('Sound like a same-age classmate texting: friendly, casual, short, never preachy.'),
    i2_variation: bundle.includes('Change sentence construction, not just punctuation or contractions.'),
    i2_guard: bundle.includes('Guard overrides all style requests: copy the draft exactly.'),
    old_candidate2_peer_absent: !bundle.includes('every reply must clearly sound like a same-age classmate texting')
  };
  const result = { checked_at: new Date().toISOString(), site, site_status: response.status, bundle_url: url,
    bundle_status: bundleResponse.status, html_sha256: sha(html), bundle_sha256: sha(bundle), bundle_bytes: Buffer.byteLength(bundle),
    markers, passed: Object.values(markers).every(Boolean) };
  const file = path.join(__dirname, 'deployment-verification.json');
  fs.writeFileSync(file, JSON.stringify(result, null, 2) + '\n');
  console.log(JSON.stringify(result, null, 2));
  process.exitCode = result.passed ? 0 : 1;
}
main().catch(error => { console.error(error.message); process.exitCode = 1; });
