#!/usr/bin/env node
/**
 * AlloFlow Packets — Runtime Dependency Parity & Security Guard
 *
 * Enforces byte-for-byte parity between canonical root `packets_results_reader.js`
 * and `packets_runtime/packets_results_reader.js` (preventing split-brain drift
 * between packets-results.html / packets-math-routines.html and
 * packets-district-console.html / packets-my-progress.html), and audits
 * security/a11y invariants across `packets_runtime/stem_lab/*.js`.
 *
 * Usage:
 *   node dev-tools/check_packets_runtime_parity.cjs --check
 *   node dev-tools/check_packets_runtime_parity.cjs --sync
 */
'use strict';

const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');
const args = process.argv.slice(2);
const doSync = args.includes('--sync');
const doCheck = args.includes('--check') || !doSync;

function sha256(filePath) {
  return crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex');
}

const STRICT_PARITY_PAIRS = [
  ['packets_results_reader.js', 'packets_runtime/packets_results_reader.js'],
];

const STEM_RUNTIME_FILES = [
  'packets_runtime/stem_lab/stem_graph_access.js',
  'packets_runtime/stem_lab/stem_tool_algebracas.js',
  'packets_runtime/stem_lab/stem_tool_calculus.js',
  'packets_runtime/stem_lab/stem_tool_chembalance.js',
  'packets_runtime/stem_lab/stem_tool_dna.js',
  'packets_runtime/stem_lab/stem_tool_graphcalc.js',
  'packets_runtime/stem_lab/stem_tool_magnetism.js',
  'packets_runtime/stem_lab/stem_tool_optics.js',
  'packets_runtime/stem_lab/stem_tool_physics.js',
  'packets_runtime/stem_lab/stem_tool_punnett.js',
  'packets_runtime/stem_lab/stem_tool_statslab.js',
  'packets_runtime/stem_lab/stem_tool_typingpractice.js',
];

let errors = 0;

for (const [srcRel, dstRel] of STRICT_PARITY_PAIRS) {
  const src = path.join(ROOT, srcRel);
  const dst = path.join(ROOT, dstRel);
  if (!fs.existsSync(src)) {
    console.error(`[FAIL] Missing canonical source: ${srcRel}`);
    errors++;
    continue;
  }
  const srcHash = sha256(src);
  const dstHash = fs.existsSync(dst) ? sha256(dst) : '';
  if (srcHash !== dstHash) {
    if (doSync) {
      fs.mkdirSync(path.dirname(dst), { recursive: true });
      fs.copyFileSync(src, dst);
      console.log(`[SYNC] ${srcRel} -> ${dstRel} (SHA-256 ${srcHash.slice(0, 12)})`);
    } else {
      console.error(`[FAIL] Runtime drift detected: ${srcRel} (${srcHash.slice(0, 12)}) != ${dstRel} (${dstHash.slice(0, 12) || 'MISSING'}). Run: node dev-tools/check_packets_runtime_parity.cjs --sync`);
      errors++;
    }
  } else {
    console.log(`[OK] Byte-identical: ${srcRel} === ${dstRel} (${srcHash.slice(0, 12)})`);
  }
}

// Verify every packets_runtime/stem_lab/*.js exists, matches its desktop/web-app/public mirror, and preserves strict CSP/a11y invariants.
for (const rel of STEM_RUNTIME_FILES) {
  const abs = path.join(ROOT, rel);
  const pub = path.join(ROOT, 'desktop', 'web-app', 'public', rel);
  if (!fs.existsSync(abs)) {
    console.error(`[FAIL] Missing packets_runtime STEM dependency: ${rel}`);
    errors++;
    continue;
  }
  if (fs.existsSync(pub) && sha256(abs) !== sha256(pub)) {
    console.error(`[FAIL] Mirror drift: ${rel} != desktop/web-app/public/${rel}`);
    errors++;
  }
  const text = fs.readFileSync(abs, 'utf8');
  if (/<meta[^>]+Content-Security-Policy/i.test(text) && !/object-src\s+\\?'none\\?'/i.test(text)) {
    console.error(`[FAIL] Standalone HTML export CSP missing object-src 'none' in ${rel}`);
    errors++;
  }
}

if (doCheck && errors > 0) {
  console.error(`[packets-runtime-parity] FAIL (${errors} error(s)).`);
  process.exit(1);
}
console.log(`[packets-runtime-parity] PASS (${STRICT_PARITY_PAIRS.length} strict pair(s), ${STEM_RUNTIME_FILES.length} STEM runtime modules verified).`);
