#!/usr/bin/env node
/*
 * check_stem_four_copy_parity.cjs — all FOUR STEM Lab copies must match, not two.
 *
 * WHY: STEM Lab tool modules live in four places:
 *
 *     stem_lab/                        source
 *     desktop/web-app/public/stem_lab  served by the CDN
 *     desktop/app-build/stem_lab       the packaged desktop app
 *     desktop/web-app/build/stem_lab   the React build output
 *
 * Comparing source against only ONE mirror lets two copies drift indefinitely
 * while tests stay green — so a student on the packaged desktop app could run
 * different code from a student on the web.
 *
 * This compares content hashes across all four copies and reports every copy
 * that differs from source. Modeled after check_sel_four_copy_parity.cjs.
 *
 * Usage:  node dev-tools/check_stem_four_copy_parity.cjs [--quiet] [--json] [--present-only]
 *         --present-only skips gitignored build dirs (desktop/app-build,
 *         desktop/web-app/build) only when their build root does not exist on
 *         disk (e.g. a fresh CI checkout); desktop/web-app/public/stem_lab is
 *         ALWAYS required.
 * Exit:   non-zero if any checked copy differs from source.
 */
'use strict';
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = process.cwd();
const QUIET = process.argv.includes('--quiet');
const AS_JSON = process.argv.includes('--json');
const PRESENT_ONLY = process.argv.includes('--present-only');

const SRC = 'stem_lab';
const ALL_MIRRORS = [
  { dir: 'desktop/web-app/public/stem_lab', buildRoot: null },
  { dir: 'desktop/app-build/stem_lab', buildRoot: 'desktop/app-build' },
  { dir: 'desktop/web-app/build/stem_lab', buildRoot: 'desktop/web-app/build' },
];

const MIRRORS = [];
const SKIPPED_MIRRORS = [];
for (const entry of ALL_MIRRORS) {
  if (PRESENT_ONLY && entry.buildRoot && !fs.existsSync(path.join(ROOT, entry.buildRoot))) {
    SKIPPED_MIRRORS.push(entry.dir);
  } else {
    MIRRORS.push(entry.dir);
  }
}

const sha256 = (p) => crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');

const srcDir = path.join(ROOT, SRC);
if (!fs.existsSync(srcDir)) {
  console.log('check_stem_four_copy_parity: stem_lab/ not found — skipped.');
  process.exit(0);
}

// Only the shipped top-level JS modules; ignore subdirs, JSON data, media, and docs.
const files = fs.readdirSync(srcDir).filter((f) => f.endsWith('.js')).sort();

const findings = [];
for (const f of files) {
  const srcPath = path.join(srcDir, f);
  const srcHash = sha256(srcPath);
  for (const m of MIRRORS) {
    const mp = path.join(ROOT, m, f);
    if (!fs.existsSync(mp)) {
      findings.push({ file: f, mirror: m, why: 'missing from this copy' });
      continue;
    }
    if (sha256(mp) !== srcHash) {
      findings.push({
        file: f,
        mirror: m,
        why: `content differs (source ${fs.statSync(srcPath).size}B, copy ${fs.statSync(mp).size}B)`,
      });
    }
  }
}

if (AS_JSON) {
  console.log(JSON.stringify({ compared: files.length, mirrors: MIRRORS, skippedMirrors: SKIPPED_MIRRORS, findings }, null, 2));
  process.exit(findings.length ? 1 : 0);
}

const byMirror = {};
for (const f of findings) (byMirror[f.mirror] = byMirror[f.mirror] || []).push(f);

for (const [m, list] of Object.entries(byMirror)) {
  console.log(`[STEM-COPY-DRIFT] ${m}  (${list.length} file(s))`);
  for (const d of list.slice(0, 10)) console.log(`    ${d.file} — ${d.why}`);
  if (list.length > 10) console.log(`    ...and ${list.length - 10} more`);
  console.log();
}

if (!QUIET) {
  console.log(`STEM .js files compared: ${files.length} x ${MIRRORS.length} copies` + (SKIPPED_MIRRORS.length ? ` (skipped absent build dirs: ${SKIPPED_MIRRORS.join(', ')})` : ''));
}

if (findings.length === 0) {
  console.log(`✓ check_stem_four_copy_parity: all ${MIRRORS.length + 1} checked STEM copies identical (${files.length} files).`);
} else {
  console.log(`✗ check_stem_four_copy_parity: ${findings.length} file/copy mismatch(es).`);
  console.log('  Re-sync every copy using the safe mirror helper:');
  console.log('    node dev-tools/mirror_deliverables.cjs stem_lab/<file>');
  console.log('  A stale BUILD output may be expected between builds — but say so out loud');
  console.log('  rather than letting a one-mirror test hide it.');
}

process.exit(findings.length ? 1 : 0);
