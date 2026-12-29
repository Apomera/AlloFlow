'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { spawnSync } = require('node:child_process');

// Ignore transient editor/agent/build temp files during recursive directory walks
// while preserving real project dotfiles/dirs (e.g. .claude-plugin, .codex-plugin, .gitattributes).
function isTransientTempFile(name) {
  return (
    /^\.hermes-tmp(?:\.|$)/.test(name) ||
    /^\.tmp(?:\.|$)/i.test(name) ||
    /^\.#/.test(name) ||
    /^\..*\.sw[a-p]$/i.test(name) ||
    /^\.DS_Store$/i.test(name) ||
    /^Thumbs\.db$/i.test(name) ||
    /\.(?:tmp|bak|orig)$/i.test(name) ||
    /\.mirror-\d+-[a-f0-9]+$/i.test(name)
  );
}

// Hash declared inputs, including whole fixture trees. Missing paths are retained
// so deletion during a run is a recorded change, not a lost diagnostic.
function snapshotInputs(root, inputs) {
  const hashes = {};
  function visit(relative) {
    const absolute = path.resolve(root, relative);
    const key = path.relative(root, absolute).replace(/\\/g, '/');
    if (!key || key === '..' || key.startsWith('../') || path.isAbsolute(key)) throw new Error('Validation input must be inside the workspace: ' + relative);
    if (Object.hasOwn(hashes, key)) return; // A directory and its individual members can both be selected.
    let stat;
    try {
      // Explicit file selections must enforce the same no-link policy as tree
      // traversal. lstat on the final file alone follows any linked ancestors.
      let parent = path.resolve(root);
      for (const segment of key.split('/').slice(0, -1)) {
        parent = path.join(parent, segment);
        if (fs.lstatSync(parent).isSymbolicLink())
          throw new Error('Symlink validation input is unsupported: ' + path.relative(root, parent).replace(/\\/g, '/'));
      }
      stat = fs.lstatSync(absolute);
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
      hashes[key] = null; return;
    }
    if (stat.isSymbolicLink()) throw new Error('Symlink validation input is unsupported: ' + key);
    if (stat.isDirectory()) {
      for (const name of fs.readdirSync(absolute).sort()) {
        if (isTransientTempFile(name)) continue;
        visit(key + '/' + name);
      }
    } else if (stat.isFile()) hashes[key] = crypto.createHash('sha256').update(fs.readFileSync(absolute)).digest('hex');
    else throw new Error('Unsupported validation input: ' + key);
  }
  for (const input of inputs) visit(input);
  return Object.fromEntries(Object.entries(hashes).sort(([a], [b]) => a.localeCompare(b)));
}

// Re-evaluate the build map at both captures. New split handlers, runtime
// assets and optional files must participate in exactly the runs that use them.
function withBundleSources(selection) {
  const root = path.resolve(__dirname, '..');
  const sources = require('../desktop/mcp/build_mcpb.cjs').getBundleSourceFiles();
  const paths = Object.values(sources).map(file => path.relative(root, file).replace(/\\/g, '/'));
  return { ...selection, identityInputs: [...new Set([...selection.identityInputs, ...paths.sort()])] };
}

function captureIdentity(root, inputs) {
  const version = name => JSON.parse(fs.readFileSync(path.join(root, 'node_modules', name, 'package.json'), 'utf8')).version;
  const git = spawnSync('git', ['rev-parse', 'HEAD'], { cwd: root, encoding: 'utf8', shell: false, timeout: 10000, windowsHide: true });
  const browsers = JSON.parse(fs.readFileSync(path.join(root, 'node_modules/playwright-core/browsers.json'), 'utf8')).browsers
    .filter(browser => browser.name.startsWith('chromium')).map(({ name, revision, browserVersion }) => ({ name, revision, browserVersion }));
  return {
    capturedAt: new Date().toISOString(),
    gitHead: git.status === 0 && !git.error && !git.signal ? git.stdout.trim() || null : null,
    git: { exitCode: git.status ?? null, signal: git.signal ?? null, error: String(git.error?.message || (git.status !== 0 ? git.stderr || '' : '')).trim().slice(0, 500) || null },
    tools: { node: process.version, platform: process.platform, arch: process.arch, vitest: version('vitest'), playwright: version('@playwright/test'), jsdom: version('jsdom'), configuredBrowsers: browsers },
    inputSha256: snapshotInputs(root, inputs),
  };
}

function compareIdentity(before, after) {
  const a = before.inputSha256, b = after.inputSha256;
  return {
    changedInputs: [...new Set([...Object.keys(a), ...Object.keys(b)])].filter(file => a[file] !== b[file]).sort(),
    toolsChanged: JSON.stringify(before.tools) !== JSON.stringify(after.tools),
    gitHeadChanged: !!(before.gitHead && after.gitHead && before.gitHead !== after.gitHead),
    gitHeadVerified: !!(before.gitHead && after.gitHead),
  };
}
module.exports = { snapshotInputs, captureIdentity, compareIdentity, isTransientTempFile, withBundleSources };
