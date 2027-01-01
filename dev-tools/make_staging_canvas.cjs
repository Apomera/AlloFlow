#!/usr/bin/env node
'use strict';

// Generates a local, gitignored copy of AlloFlowANTI.txt whose CDN module URLs
// point at the Cloudflare Pages branch preview for `staging`
// (https://staging.alloflow-cdn.pages.dev/) instead of production `main`.
// Use --verify to check the preview's startup scripts before writing.

const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const SRC = path.join(ROOT, 'AlloFlowANTI.txt');
const OUT = path.join(ROOT, 'staging_AlloFlowANTI.txt');
const CDN = 'https://alloflow-cdn.pages.dev';

function previewUrls(source, origin) {
  // In an HTTPS frame the page origin differs from the script origin. Updating
  // only the paths works on blob: pages but leaves HTTPS rejecting those URLs.
  // Keep exactly one preview origin and leave unrelated message origins alone.
  return source.replaceAll(CDN + '/', origin + '/')
    .replaceAll("url.origin === '" + CDN + "'", "url.origin === '" + origin + "'")
    .replaceAll("parsed.origin !== '" + CDN + "'", "parsed.origin !== '" + origin + "'");
}

async function preparePreview(source, args, request) {
  const branchArg = args.find(a => a.startsWith('--branch='));
  const branch = (branchArg ? branchArg.slice('--branch='.length) : 'staging')
    .trim().toLowerCase().replace(/[^a-z0-9-]/g, '-');
  if (!branch) throw new Error('Branch name cannot be empty.');
  const origin = `https://${branch}.alloflow-cdn.pages.dev`;
  const previewHost = origin + '/';
  const rewritten = previewUrls(source, origin);
  let checked = 0;
  if (args.includes('--verify')) {
    const { startupScripts, scriptIssue, fetchPublicFile } = require('./make_verified_canvas.cjs');
    const { readEmbeddedManifest } = require('./build_browser_delivery_manifest.cjs');
    const { canvasCompileWarnings } = require('./check_anti_canvas_compile.cjs');
    const release = readEmbeddedManifest(source);
    const issues = canvasCompileWarnings(rewritten);
    if (issues.length) throw new Error('Canvas compile diagnostics: ' + issues.map(i => i.text).join(', '));
    const fetchFile = request || fetchPublicFile;
    for (const { name, file, url } of startupScripts(source, release)) {
      const target = previewUrls(url, origin);
      if (!target.startsWith(previewHost)) throw new Error('Unexpected script URL for ' + name);
      const issue = scriptIssue(await fetchFile(target), release.assets[file]);
      if (issue) throw new Error(`The ${branch} preview failed the ${name} check (${file}). ${issue}`);
      checked++;
    }
  }
  return { rewritten, previewHost, checked };
}

async function main() {
  const source = fs.readFileSync(SRC, 'utf8');
  const { rewritten, previewHost, checked } = await preparePreview(source, process.argv.slice(2));
  if (fs.readFileSync(SRC, 'utf8') !== source) throw new Error('AlloFlow changed during preparation. Please rerun.');
  require('./write_generated_atomic.cjs')(OUT, rewritten);
  console.log(`Wrote ${path.basename(OUT)} for ${previewHost}`);
  if (checked) console.log(`Verified ${checked} preview startup scripts. Use only in a private test Canvas.`);
  else console.warn('Unverified preview. Run again with --verify before pasting. For the published app use node dev-tools/make_verified_canvas.cjs.');
}

if (require.main === module) main().catch(error => {
  console.error(error.message);
  console.error('No preview written. An older file may still exist. For the published app use node dev-tools/make_verified_canvas.cjs.');
  process.exitCode = 1;
});
module.exports = { preparePreview };
