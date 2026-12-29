'use strict';

// CI only. Keep local manifest checks offline and leave refs and FETCH_HEAD alone.
const fs = require('node:fs');
const { execFileSync } = require('node:child_process');
const { readEmbeddedManifest } = require('./build_browser_delivery_manifest.cjs');

const { fallbackCommit } = readEmbeddedManifest(fs.readFileSync('AlloFlowANTI.txt', 'utf8'));
if (fallbackCommit !== null) {
  if (!/^[0-9a-f]{40}$/.test(fallbackCommit)) throw new Error('Invalid delivery pin');
  const git = (...args) => execFileSync('git', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
  if (git('rev-parse', '--is-shallow-repository') === 'true') {
    try {
      git('cat-file', '-e', fallbackCommit + '^{commit}');
    } catch {
      if (process.env.GITHUB_ACTIONS !== 'true') throw new Error('Missing pinned revision. Fetch it before verifying this checkout.');
      git('fetch', '--no-tags', '--no-write-fetch-head', '--no-recurse-submodules', '--depth=1', 'origin', fallbackCommit);
    }
  }
}
