#!/usr/bin/env node
'use strict';

// node dev-tools/make_verified_canvas.cjs
// Export only a published Canvas release. A local desktop build can include
// unpublished scripts with different SRI hashes and no permitted remote fallback.
// This never changes the development host, a deployment or the Git index.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { createHash } = require('node:crypto');
const { execFileSync } = require('node:child_process');
const { readEmbeddedManifest } = require('./build_browser_delivery_manifest.cjs');
const { canvasCompileWarnings } = require('./check_anti_canvas_compile.cjs');
const writeAtomic = require('./write_generated_atomic.cjs');

const ROOT = path.resolve(__dirname, '..');
const CDN = 'https://alloflow-cdn.pages.dev/';
const RAW = 'https://raw.githubusercontent.com/Apomera/AlloFlow/';
const OUTPUT = path.join(__dirname, 'canvas_text_out', 'AlloFlow-Canvas.txt');
const hash = (body, algo = 'sha256', encoding = 'hex') =>
  createHash(algo).update(body).digest(encoding);

function replaceOnce(source, from, to) {
  const at = source.indexOf(from);
  if (at < 0 || at !== source.lastIndexOf(from)) {
    throw new Error('Canvas loader changed. Review the export before generating a paste.');
  }
  return source.slice(0, at) + to + source.slice(at + from.length);
}

function approvedCommit(release) {
  if (!/^[0-9a-f]{40}$/.test(release.fallbackCommit || '')) {
    throw new Error('This is a local build with no published fallback. Use a published release for Canvas.');
  }
  return release.fallbackCommit;
}

// The CDN's inventory can influence which approved location is tried first.
// Only the trusted host supplies the script names, hashes and mirror commit.
function preparePaste(source, different) {
  const release = readEmbeddedManifest(source);
  const commit = approvedCommit(release);
  const files = [...new Set(different)].sort();
  if (files.some(file => !Object.hasOwn(release.assets, file) || !/^[\w./-]+\.js$/.test(file))) {
    throw new Error('Unrecognized Canvas script path.');
  }
  if (!files.length) return source;
  const start = '    var localizeModuleUrl = function(url) {';
  let paste = replaceOnce(source, start, [
    '    const canvasPinnedModules = new Set(' + JSON.stringify(files) + ');',
    '    const canvasModuleUrl = (url) => {',
    '      if (!_isCanvasEnv || usesLocalModuleAssets || typeof url !== "string" || !url.startsWith("' + CDN + '")) return url;',
    '      const file = url.slice("' + CDN + '".length).split("?")[0];',
    '      return canvasPinnedModules.has(file) ? (__alloBrowserDelivery.fallbackUrl(url) || url) : url;',
    '    };',
    start,
  ].join('\n'));
  const registry = '      var entry = __alloModuleRegistry[name] || (__alloModuleRegistry[name] = {});\n      var loadGeneration = (entry.loadGeneration || 0) + 1;';
  paste = replaceOnce(paste, registry,
    '      const pagesModuleUrl = url;\n      url = canvasModuleUrl(url);\n' + registry);
  paste = replaceOnce(paste, 'var fb = standalone || moduleFallbackUrl(originalUrl, url);',
    'var fb = standalone || (url !== pagesModuleUrl ? pagesModuleUrl : moduleFallbackUrl(originalUrl, url));');
  paste = replaceOnce(paste, '__alloBrowserDelivery.configureScript(s, requestedPluginUrl);',
    '__alloBrowserDelivery.configureScript(s, canvasModuleUrl(requestedPluginUrl));');
  if (files.some(file => /^ui_strings(?:_\w+)?\.js$/.test(file))) {
    // These files are fetched as data. Keep labels aligned with their UI.
    const version = '    const version = _alloStringsRelease();';
    paste = replaceOnce(paste, version,
      '    if (_isCanvasEnv && !local) return { base: "' + RAW + commit + '/", pin: "", raw: null };\n' + version);
  }
  return paste;
}

function startupScripts(source, release = readEmbeddedManifest(source)) {
  const block = source.match(/const __alloBootCriticalModules = new Set\(\[([\s\S]+?)\]\)/);
  if (!block) throw new Error('Cannot identify the Canvas startup list.');
  const version = source.match(/var pluginCdnVersion = '([a-zA-Z0-9._-]+)'/);
  if (!version) throw new Error('Cannot identify the Canvas script version.');
  const names = new Set(Array.from(block[1].matchAll(/'(\w+)'/g), m => m[1]));
  names.add('SidebarPanels');
  names.add('CanvasRecoveryDialogView');
  // Resolve paths the same way the browser does, including releases that use
  // /app/module-files/<digest>/. Run only the policy from this local checkout.
  const policy = fs.readFileSync(path.join(ROOT, 'browser_delivery_policy.js'), 'utf8');
  const factory = vm.runInNewContext(policy + '\n_alloCreateBrowserDeliveryPolicy', { URL });
  const delivery = factory(release, { baseUrl: CDN });
  const scripts = new Map();
  for (const m of source.matchAll(/loadModule\('(\w+)',\s*'(https:\/\/alloflow-cdn\.pages\.dev\/[\w./?=&-]+)'/g)) {
    if (!names.has(m[1])) continue;
    const url = new URL(m[2]);
    const file = url.pathname.slice(1);
    // The regular loader adds a version to unversioned onboarding requests.
    if (!url.searchParams.has('v')) url.searchParams.set('v', version[1]);
    if (scripts.has(m[1]) && scripts.get(m[1]).file !== file) throw new Error('Ambiguous startup module: ' + m[1]);
    const script = delivery.configureScript({}, url.href);
    scripts.set(m[1], { name: m[1], file, url: script.src });
  }
  const missing = [...names].filter(name => !scripts.has(name));
  if (missing.length || !scripts.size) throw new Error('Missing Canvas modules: ' + missing.join(', '));
  return [...scripts.values()];
}

async function get(url) {
  const response = await fetch(url, { redirect: 'error', signal: AbortSignal.timeout(30000), headers: { Origin: 'null' } });
  if (!response.ok) throw new Error('HTTP ' + response.status + ' for ' + url);
  return { bytes: Buffer.from(await response.arrayBuffer()), headers: response.headers };
}

function scriptIssue(resource, expected) {
  if (!expected) return 'Script is missing from the approved release.';
  if (resource.headers.get('access-control-allow-origin') !== '*') return 'Missing cross-origin permission for Canvas.';
  if (!/^(application|text)\/(java|ecma)script(?:\s*;|$)/i.test(resource.headers.get('content-type') || '')) {
    return 'The server did not return JavaScript.';
  }
  if (resource.bytes.length !== expected.bytes) return `Expected ${expected.bytes} bytes and received ${resource.bytes.length}.`;
  if ('sha384-' + hash(resource.bytes, 'sha384', 'base64') !== expected.integrity) return 'The file size matches but the SHA-384 checksum differs.';
  return null;
}

async function verifyStartup(source, release, published, request = get) {
  const commit = approvedCommit(release);
  const preferred = new Set(Object.keys(release.assets).filter(file =>
    published.assets[file]?.integrity !== release.assets[file].integrity));
  const queue = startupScripts(source, release);
  const report = [];
  async function worker() {
    while (queue.length) {
      const { name, file, url } = queue.shift();
      const expected = release.assets[file];
      if (!expected) throw new Error('Unapproved script: ' + name);
      const pinned = 'https://cdn.jsdelivr.net/gh/Apomera/AlloFlow@' + commit + '/' + file;
      const locations = preferred.has(file) ? [pinned, url] : [url, pinned];
      const failures = [];
      let location;
      for (const candidate of locations) {
        let issue;
        try {
          issue = scriptIssue(await request(candidate), expected);
        } catch (error) {
          issue = error?.message || 'Request failed.';
        }
        if (issue === null) {
          location = candidate;
          break;
        }
        failures.push(new URL(candidate).hostname + ' — ' + issue);
      }
      if (!location) throw new Error('No verified copy of ' + name + '. No paste was written.\n' + failures.join('\n'));
      if (location === pinned) preferred.add(file);
      else preferred.delete(file);
      report.push({ name, file, location });
    }
  }
  await Promise.all([worker(), worker()]);
  return { preferred, report };
}

async function main() {
  // Never use fetched JSX as the program. Require a byte-for-byte match
  // between the known release in local Git and the current public source.
  const git = (...args) => execFileSync('git', ['--no-optional-locks', ...args], { cwd: ROOT, maxBuffer: 10 * 1024 * 1024 });
  const ref = git('rev-parse', '--verify', 'refs/remotes/origin/main^{commit}').toString().trim();
  const local = git('show', ref + ':AlloFlowANTI.txt');
  const publicFile = await get(RAW + 'main/AlloFlowANTI.txt');
  if (!local.equals(publicFile.bytes)) throw new Error('Local origin/main and public Canvas differ. Review the release before exporting.');
  const source = local.toString('utf8');
  const release = readEmbeddedManifest(source);
  const commit = approvedCommit(release);
  git('merge-base', '--is-ancestor', commit, ref);
  const published = readEmbeddedManifest((await get(CDN + 'AlloFlowANTI.txt')).bytes.toString('utf8'));
  const { preferred, report } = await verifyStartup(source, release, published);
  const paste = preparePaste(source, preferred);
  if (readEmbeddedManifest(paste).releaseId !== release.releaseId) throw new Error('Delivery identity changed during export.');
  const problems = canvasCompileWarnings(paste);
  if (problems.length) throw new Error('Canvas compile diagnostics: ' + problems.map(p => p.text).join(', '));
  const dir = path.dirname(OUTPUT);
  fs.mkdirSync(dir, { recursive: true });
  if (fs.lstatSync(dir).isSymbolicLink()) throw new Error('The Canvas output folder cannot be a symlink.');
  writeAtomic(OUTPUT, paste);
  console.log('Verified ' + report.length + ' startup modules. ' + report.filter(x => preferred.has(x.file)).length + ' use the pinned mirror first.');
  console.log('Canvas commit', ref, 'delivery', release.releaseId);
  console.log('Paste SHA256', hash(paste));
  console.log('Wrote', OUTPUT);
}

if (require.main === module) main().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
module.exports = { preparePaste, startupScripts, scriptIssue, verifyStartup, fetchPublicFile: get };
