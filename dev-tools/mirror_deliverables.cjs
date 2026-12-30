#!/usr/bin/env node
/**
 * Safe Deliverable Mirror Helper (mirror_deliverables.cjs)
 *
 * Mirrors approved root browser deliverables into:
 *   - desktop/web-app/public/
 *   - desktop/web-app/build/
 *   - desktop/app-build/
 *
 * Refuses to mirror shell-owned or environment-specific files (especially root
 * index.html, sw.js, asset-manifest.json, package.json, .env, .firebaserc) so
 * root marketing/config files can never overwrite CRA React app shells.
 */
'use strict';

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = path.resolve(__dirname, '..');
const MIRROR_DIRS = [
  path.join('desktop', 'web-app', 'public'),
  path.join('desktop', 'web-app', 'build'),
  path.join('desktop', 'app-build'),
];

const BLOCKED_EXACT = new Set([
  'index.html',
  'sw.js',
  'asset-manifest.json',
  'package.json',
  'package-lock.json',
  '.firebaserc',
  'firebase.json',
  'firebase.live-sessions.json',
  'agents.md',
  'claude.md',
  'rules.md',
]);

const BLOCKED_BASENAMES = new Set([
  '.env',
  '.env.local',
  '.env.production',
  '.env.development',
]);

function assertNoSymlinkSegments(rootDir, relPath, mustExist) {
  const resolvedRoot = path.resolve(rootDir);
  const rootStat = fs.lstatSync(resolvedRoot);
  if (rootStat.isSymbolicLink() || !rootStat.isDirectory()) {
    throw new Error(`Unsafe mirror root directory: ${resolvedRoot}`);
  }
  const parts = relPath.split('/').filter(Boolean);
  let cur = resolvedRoot;
  for (const part of parts) {
    cur = path.join(cur, part);
    const st = fs.lstatSync(cur, { throwIfNoEntry: false });
    if (!st) {
      if (mustExist) throw new Error(`Source file does not exist or is not a regular file: ${relPath}`);
      return;
    }
    if (st.isSymbolicLink()) {
      throw new Error(`Refusing to follow symbolic link while mirroring: ${cur}`);
    }
  }
}

function normalizeRelPath(inputPath, rootDir = ROOT) {
  if (typeof inputPath !== 'string' || !inputPath.trim()) {
    throw new Error('Empty path supplied to mirror_deliverables.');
  }
  const abs = path.resolve(rootDir, inputPath);
  const rel = path.relative(rootDir, abs).split(path.sep).join('/');
  if (!rel || rel.startsWith('..') || path.isAbsolute(rel)) {
    throw new Error(`Refusing to mirror path outside repo root: ${inputPath}`);
  }
  const lower = rel.toLowerCase();
  if (lower.startsWith('desktop/') || lower === 'desktop') {
    throw new Error(`Refusing to mirror a desktop/ path as source: ${rel}`);
  }
  if (lower.startsWith('app/') || lower === 'app' || lower.startsWith('claude token/') || lower === 'claude token') {
    throw new Error(`BLOCKED: "${rel}" must never be mirrored from root into desktop/.`);
  }
  const segments = rel.split('/');
  if (segments.some((seg) => seg.startsWith('.'))) {
    throw new Error(`BLOCKED: "${rel}" contains a hidden dotfile/dotdir segment and must not be mirrored.`);
  }
  const baseLower = path.basename(rel).toLowerCase();
  if (BLOCKED_EXACT.has(lower) || BLOCKED_BASENAMES.has(baseLower) || baseLower.startsWith('.env.')) {
    throw new Error(`BLOCKED: "${rel}" must never be mirrored from root into desktop/ (protects CRA app shell and environment config).`);
  }
  return { abs, rel };
}

function sha256Buffer(buf) {
  return crypto.createHash('sha256').update(buf).digest('hex');
}

function sha256File(filePath) {
  return sha256Buffer(fs.readFileSync(filePath));
}

function expandDeliverableOutputs(validated) {
  // The host loader and older desktop shells use both locations (see build.js).
  // Limit the flat alias to this one known source. Both destinations still pass
  // the normal symlink and byte-equality checks.
  return validated.flatMap((entry) => (entry.rel === 'stem_lab/stem_lab_module.js'
    ? [entry, { abs: entry.abs, rel: 'stem_lab_module.js' }]
    : [entry]));
}

function validateDeliverableSources(paths, rootDir) {
  if (!Array.isArray(paths) || paths.length === 0) {
    throw new Error('Provide one or more root-relative deliverable paths to mirror.');
  }
  return paths.map((p) => {
    const entry = normalizeRelPath(p, rootDir);
    assertNoSymlinkSegments(rootDir, entry.rel, true);
    const stat = fs.lstatSync(entry.abs, { throwIfNoEntry: false });
    if (!stat || stat.isSymbolicLink() || !stat.isFile()) {
      throw new Error(`Source file does not exist or is not a regular file: ${entry.rel}`);
    }
    return entry;
  });
}

function resolvePresentMirrors(rootDir, onWarn) {
  const present = [];
  const absentDirs = [];
  for (const mirrorDir of MIRROR_DIRS) {
    const mirrorRel = mirrorDir.split(path.sep).join('/');
    const targetRoot = path.join(rootDir, mirrorDir);
    if (!fs.existsSync(targetRoot)) {
      absentDirs.push(mirrorRel);
      continue;
    }
    assertNoSymlinkSegments(rootDir, mirrorRel, true);
    present.push({ mirrorDir, mirrorRel, targetRoot });
  }
  if (absentDirs.length > 0 && typeof onWarn === 'function') {
    for (const absent of absentDirs) {
      onWarn(`Warning: mirror target directory is absent and skipped: ${absent}`);
    }
  }
  return { present, absentDirs };
}

function checkDeliverableParity(paths, { rootDir = ROOT, onWarn = (msg) => console.warn(msg) } = {}) {
  const validated = validateDeliverableSources(paths, rootDir);
  const outputs = expandDeliverableOutputs(validated);
  const { present, absentDirs } = resolvePresentMirrors(rootDir, onWarn);

  const checked = [];
  const mismatches = [];
  for (const { abs, rel } of outputs) {
    const srcBytes = fs.readFileSync(abs);
    const srcHash = sha256Buffer(srcBytes);
    for (const { mirrorRel, targetRoot } of present) {
      assertNoSymlinkSegments(targetRoot, rel, false);
      const dest = path.join(targetRoot, rel);
      const st = fs.lstatSync(dest, { throwIfNoEntry: false });
      if (!st) {
        mismatches.push({
          rel,
          mirror: mirrorRel,
          dest,
          reason: 'missing',
          srcSha256: srcHash,
          destSha256: null,
        });
        continue;
      }
      if (st.isSymbolicLink() || !st.isFile()) {
        mismatches.push({
          rel,
          mirror: mirrorRel,
          dest,
          reason: 'not-regular-file',
          srcSha256: srcHash,
          destSha256: null,
        });
        continue;
      }
      const destHash = sha256File(dest);
      if (destHash !== srcHash) {
        mismatches.push({
          rel,
          mirror: mirrorRel,
          dest,
          reason: 'drift',
          srcSha256: srcHash,
          destSha256: destHash,
        });
        continue;
      }
      checked.push({ rel, mirror: mirrorRel, dest, sha256: srcHash, status: 'ok' });
    }
  }

  return {
    ok: mismatches.length === 0,
    checked,
    mismatches,
    absentDirs,
  };
}

function mirrorDeliverables(paths, { rootDir = ROOT, dryRun = false, onWarn = (msg) => console.warn(msg) } = {}) {
  const validated = validateDeliverableSources(paths, rootDir);
  const outputs = expandDeliverableOutputs(validated);
  const { present } = resolvePresentMirrors(rootDir, onWarn);

  const results = [];
  for (const { abs, rel } of outputs) {
    const srcBytes = fs.readFileSync(abs);
    const srcHash = sha256Buffer(srcBytes);
    for (const { targetRoot } of present) {
      assertNoSymlinkSegments(targetRoot, rel, false);
      const dest = path.join(targetRoot, rel);
      if (!dryRun) {
        fs.mkdirSync(path.dirname(dest), { recursive: true });
        assertNoSymlinkSegments(targetRoot, rel, false);
        const tmpDest = dest + '.mirror-' + process.pid + '-' + crypto.randomBytes(6).toString('hex');
        try {
          fs.writeFileSync(tmpDest, srcBytes, { flag: 'wx', flush: true });
          fs.renameSync(tmpDest, dest);
        } catch (err) {
          try { fs.unlinkSync(tmpDest); } catch (_) {}
          throw err;
        }
        const destHash = sha256File(dest);
        if (destHash !== srcHash) {
          throw new Error(`Parity mismatch after mirroring ${rel} to ${dest}`);
        }
      }
      results.push({ rel, dest, sha256: srcHash });
    }
  }
  return results;
}

if (require.main === module) {
  const args = process.argv.slice(2);
  const dryRun = args.includes('--dry-run');
  const checkOnly = args.includes('--check');
  const files = args.filter((a) => a !== '--dry-run' && a !== '--check');
  if (!files.length || (dryRun && checkOnly)) {
    console.error('Usage: node dev-tools/mirror_deliverables.cjs [--dry-run | --check] <rel-path> [...]');
    process.exit(2);
  }
  try {
    if (checkOnly) {
      const report = checkDeliverableParity(files, { rootDir: ROOT });
      if (!report.ok) {
        console.error(`Mirror parity check FAILED (${report.mismatches.length} mismatch(es) across ${files.length} deliverable(s)):`);
        for (const m of report.mismatches) {
          const detail = m.reason === 'drift'
            ? `SHA-256 drift (root=${m.srcSha256.slice(0, 12)}, mirror=${String(m.destSha256 || '').slice(0, 12)})`
            : m.reason;
          console.error(`  - ${m.mirror}/${m.rel}: ${detail}`);
        }
        process.exit(1);
      }
      console.log(`[check] Parity OK for ${files.length} deliverable(s) (${report.checked.length} mirror copies, SHA-256 verified).`);
    } else {
      const copied = mirrorDeliverables(files, { rootDir: ROOT, dryRun });
      console.log(`${dryRun ? '[dry-run] Would mirror' : 'Mirrored'} ${files.length} deliverable(s) (${copied.length} destination copies, SHA-256 verified).`);
    }
  } catch (err) {
    console.error(err.message);
    process.exit(1);
  }
}

module.exports = {
  mirrorDeliverables,
  checkDeliverableParity,
  normalizeRelPath,
  assertNoSymlinkSegments,
  BLOCKED_EXACT,
  BLOCKED_BASENAMES,
  MIRROR_DIRS,
};
