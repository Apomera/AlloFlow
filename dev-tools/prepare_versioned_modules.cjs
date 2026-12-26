#!/usr/bin/env node
'use strict';

// Materialize only inside the disposable, reviewed Cloudflare candidate. The
// legacy CDN tree, desktop-local paths and immutable Git backup remain intact.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { assertHostCurrent, canonical, MAX_ASSET_BYTES } = require('./build_browser_delivery_manifest.cjs');

function modulePath(name, entry) {
  assert(/^[A-Za-z0-9_-]+_module\.js$/.test(name) && entry.versioned === true, 'Unexpected module name');
  assert(/^sha384-[a-zA-Z0-9+/]{64}$/.test(entry.integrity), 'Missing approved digest');
  return 'module-files/' + Buffer.from(entry.integrity.slice(7), 'base64').toString('base64url') + '/' + name;
}

function verifiedBytes(file, entry) {
  const stat = fs.lstatSync(file);
  assert(stat.isFile() && !stat.isSymbolicLink() && stat.size === entry.bytes, 'Unexpected module file ' + path.basename(file));
  const bytes = fs.readFileSync(file);
  assert.equal('sha384-' + createHash('sha384').update(bytes).digest('base64'), entry.integrity, 'Module bytes changed for ' + path.basename(file));
  return bytes;
}

function materialize({ root, shell, manifest }) {
  assert.equal(manifest.schemaVersion, 2, 'Build the candidate with --versioned-modules');
  for (const dir of [root, shell]) {
    const stat = fs.lstatSync(dir);
    assert(stat.isDirectory() && !stat.isSymbolicLink(), 'An ordinary directory is required');
  }
  const modules = Object.entries(manifest.assets).filter(([, entry]) => entry.versioned);
  assert(modules.length, 'Candidate has no versioned modules');
  const target = path.join(shell, 'module-files');
  const { releaseId, ...payload } = manifest;
  const catalog = canonical(payload);
  assert.equal(createHash('sha256').update(catalog).digest('hex'), releaseId, 'Unverified delivery ID');
  // Always start in a fresh tree. Retention is an explicit, separate step.
  fs.mkdirSync(target);
  fs.writeFileSync(path.join(target, releaseId + '.json'), catalog, { flag: 'wx' });
  for (const [name, entry] of modules) {
    const dest = path.join(shell, modulePath(name, entry));
    const bytes = verifiedBytes(path.join(root, name), entry);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.writeFileSync(dest, bytes, { flag: 'wx' });
    verifiedBytes(dest, entry);
  }
  return modules.length;
}

// The prior release ID is supplied by the release operator, never by the
// response server. Verify the exact catalog before trusting any entry. The
// generated catalog lists the current release alone, so retention stops at one.
const publicRoot = 'https://alloflow-cdn.pages.dev/app/';

async function readPublished(relative, limit, request) {
  const response = await request(publicRoot + relative, {
    credentials: 'omit', redirect: 'error', signal: AbortSignal.timeout(45000)
  });
  assert(response.status === 200 && !response.redirected && response.body, 'Previous asset unavailable: ' + relative);
  let size = 0;
  const chunks = [];
  for await (const chunk of response.body) {
    size += chunk.byteLength;
    assert(size <= limit, 'Previous asset too large: ' + relative);
    chunks.push(chunk);
  }
  return Buffer.concat(chunks, size);
}

async function retainPrevious({ shell, manifest, previousId, request = fetch }) {
  if (previousId == null || previousId === '' || previousId === manifest.releaseId) return 0;
  assert(typeof previousId === 'string' && /^[a-f0-9]{64}$/.test(previousId), 'Expected the complete previous delivery ID');
  const target = path.join(shell, 'module-files');
  for (const dir of [shell, target]) assert(fs.lstatSync(dir).isDirectory(), 'Expected a prepared candidate directory');
  const bytes = await readPublished('module-files/' + previousId + '.json', 2 * 1024 * 1024, request);
  assert.equal(createHash('sha256').update(bytes).digest('hex'), previousId, 'Previous catalog does not match the selected delivery ID');
  const catalog = JSON.parse(bytes.toString('utf8'));
  assert(catalog.schemaVersion === 2 && catalog.assets && typeof catalog.assets === 'object', 'Expected a versioned delivery catalog');
  let retained = 0;
  // Omit retired modules and never overwrite the new release. Unchanged
  // modules already have their old address and cost no extra transfer.
  for (const [name, current] of Object.entries(manifest.assets)) {
    const entry = catalog.assets[name];
    if (!current.versioned || !entry || entry.versioned !== true || entry.integrity === current.integrity) continue;
    const relative = modulePath(name, entry);
    assert(Number.isSafeInteger(entry.bytes) && entry.bytes > 0 && entry.bytes <= MAX_ASSET_BYTES, 'Invalid previous asset size');
    const data = await readPublished(relative, entry.bytes, request);
    assert(data.length === entry.bytes && 'sha384-' + createHash('sha384').update(data).digest('base64') === entry.integrity,
      'Previous module differs from the approved bytes: ' + name);
    const dest = path.join(shell, relative);
    if (!fs.existsSync(path.dirname(dest))) fs.mkdirSync(path.dirname(dest));
    assert(fs.lstatSync(path.dirname(dest)).isDirectory(), 'Unexpected previous asset directory');
    fs.writeFileSync(dest, data, { flag: 'wx' });
    verifiedBytes(dest, entry);
    retained++;
  }
  return retained;
}

if (require.main === module) {
  const root = path.resolve(__dirname, '..');
  const manifest = assertHostCurrent({ root, hostFile: 'AlloFlowANTI.txt' });
  assert(manifest.fallbackCommit && manifest.fallbackCommit === process.env.GITHUB_SHA, 'Candidate must pin the selected source revision');
  const shell = path.join(root, 'app');
  console.log('Verified versioned modules:', materialize({ root, shell, manifest }));
  console.log('Delivery ID for the next candidate:', manifest.releaseId);
  retainPrevious({ shell, manifest, previousId: process.env.ALLOFLOW_PREVIOUS_DELIVERY_ID })
    .then(count => console.log('Retained previous modules:', count))
    .catch(error => { console.error(error.message); process.exitCode = 1; });
}
module.exports = { modulePath, materialize, verifiedBytes, retainPrevious };
