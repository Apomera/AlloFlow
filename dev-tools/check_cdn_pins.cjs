#!/usr/bin/env node
'use strict';

/**
 * AlloFlow CDN Version Pin Verifier & Targeted Pin Refresher (Phase 6 / Track F)
 *
 * Scans a host file (default: AlloFlowANTI.txt) for `?v=<hex>` cache-busting pins
 * pointing to repository assets and verifies each pin matches the leading hex
 * characters of the file's SHA-256 digest.
 *
 * Usage:
 *   node dev-tools/check_cdn_pins.cjs [--host=AlloFlowANTI.txt] [--files=a.js,b.js] [--json]
 *   node dev-tools/check_cdn_pins.cjs --sync-files=a.js,b.js [--host=AlloFlowANTI.txt]
 */

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const ROOT = path.resolve(__dirname, '..');
const args = process.argv.slice(2);
const argVal = (prefix, fallback) => {
  const hit = args.find((a) => a.startsWith(prefix));
  return hit ? hit.slice(prefix.length) : fallback;
};

const hostRel = argVal('--host=', 'AlloFlowANTI.txt');
const hostPath = path.resolve(ROOT, hostRel);
const jsonMode = args.includes('--json');
const filesArg = argVal('--files=', '');
const syncFilesArg = argVal('--sync-files=', '');

const filterSet = filesArg
  ? new Set(filesArg.split(',').map((s) => s.trim().replace(/\\/g, '/').replace(/^\.\//, '')).filter(Boolean))
  : null;
const syncSet = syncFilesArg
  ? new Set(syncFilesArg.split(',').map((s) => s.trim().replace(/\\/g, '/').replace(/^\.\//, '')).filter(Boolean))
  : null;

const PIN_RE = /((?:https?:)?\/\/alloflow-cdn\.pages\.dev\/|\/)?([A-Za-z0-9_./-]+\.(?:js|css))\?v=([0-9a-f]{6,16})\b/gi;
const COMMIT_PIN_RE = /((?:https?:)?\/\/alloflow-cdn\.pages\.dev\/|\/)?([A-Za-z0-9_./-]+\.(?:js|css))\?v=([0-9a-f]{40})\b/gi;

function sha256File(absPath) {
  return crypto.createHash('sha256').update(fs.readFileSync(absPath)).digest('hex');
}

function normalizeRel(rawPath) {
  return String(rawPath || '').replace(/\\/g, '/').replace(/^\/+/, '');
}

function scanAndCheck(content) {
  const checked = [];
  const stale = [];
  const missing = [];
  const commitPinned = [];
  const digestCache = new Map();
  let match;
  COMMIT_PIN_RE.lastIndex = 0;
  while ((match = COMMIT_PIN_RE.exec(content)) !== null) {
    const rel = normalizeRel(match[2]);
    if (filterSet && !filterSet.has(rel)) continue;
    if (syncSet && !syncSet.has(rel)) continue;
    commitPinned.push({ file: rel, pin: match[3].toLowerCase() });
  }
  PIN_RE.lastIndex = 0;
  while ((match = PIN_RE.exec(content)) !== null) {
    const rel = normalizeRel(match[2]);
    const pin = match[3].toLowerCase();
    if (filterSet && !filterSet.has(rel)) continue;
    if (syncSet && !syncSet.has(rel)) continue;
    const abs = path.resolve(ROOT, rel);
    if (!abs.startsWith(ROOT + path.sep) && abs !== ROOT) continue;
    if (!fs.existsSync(abs) || !fs.statSync(abs).isFile()) {
      missing.push({ file: rel, pin });
      continue;
    }
    let digest = digestCache.get(rel);
    if (!digest) {
      digest = sha256File(abs);
      digestCache.set(rel, digest);
    }
    const expected = digest.slice(0, pin.length);
    checked.push({ file: rel, pin, expected });
    if (pin !== expected) {
      stale.push({ file: rel, pin, expected });
    }
  }
  return { checked, stale, missing, commitPinned };
}

function syncPins(content) {
  const updated = [];
  const digestCache = new Map();
  const next = content.replace(PIN_RE, (full, prefix, rawRel, rawPin) => {
    const rel = normalizeRel(rawRel);
    if (!syncSet.has(rel)) return full;
    const abs = path.resolve(ROOT, rel);
    if ((!abs.startsWith(ROOT + path.sep) && abs !== ROOT) || !fs.existsSync(abs) || !fs.statSync(abs).isFile()) {
      return full;
    }
    let digest = digestCache.get(rel);
    if (!digest) {
      digest = sha256File(abs);
      digestCache.set(rel, digest);
    }
    const expected = digest.slice(0, rawPin.length);
    if (rawPin.toLowerCase() !== expected) {
      updated.push({ file: rel, oldPin: rawPin, newPin: expected });
      return (prefix || '') + rawRel + '?v=' + expected;
    }
    return full;
  });
  return { next, updated };
}

if (!fs.existsSync(hostPath)) {
  console.error(`[check-cdn-pins] Host file not found: ${hostRel}`);
  process.exit(1);
}

let hostText = fs.readFileSync(hostPath, 'utf8');
if (syncSet) {
  const { next, updated } = syncPins(hostText);
  if (next !== hostText) {
    const tmp = `${hostPath}.pins-${process.pid}-${crypto.randomBytes(6).toString('hex')}.tmp`;
    let renamed = false;
    try {
      fs.writeFileSync(tmp, next, { encoding: 'utf8', flag: 'wx' });
      fs.renameSync(tmp, hostPath);
      renamed = true;
    } finally {
      if (!renamed) {
        try { fs.unlinkSync(tmp); } catch (_) {}
      }
    }
    hostText = next;
  }
  const verify = scanAndCheck(hostText);
  if (jsonMode) {
    console.log(JSON.stringify({ host: hostRel, mode: 'sync', updatedCount: updated.length, updated, staleCount: verify.stale.length }, null, 2));
  } else {
    console.log(`[check-cdn-pins] Synced ${updated.length} pin(s) in ${hostRel}; remaining stale among requested files: ${verify.stale.length}`);
  }
  process.exit(verify.stale.length === 0 ? 0 : 1);
}

const report = scanAndCheck(hostText);
if (jsonMode) {
  console.log(JSON.stringify({
    host: hostRel,
    checkedCount: report.checked.length,
    commitPinnedCount: report.commitPinned.length,
    staleCount: report.stale.length,
    missingCount: report.missing.length,
    stale: report.stale,
    missing: report.missing,
    commitPinned: report.commitPinned,
  }, null, 2));
} else if (report.stale.length === 0) {
  const extra = report.commitPinned.length ? ` (${report.commitPinned.length} 40-char commit pin(s) detected — stamped by deploy.sh, not SHA-256 content pins)` : '';
  console.log(`[check-cdn-pins] PASS — ${report.checked.length} pin(s) verified in ${hostRel}, 0 stale.${extra}`);
} else {
  console.error(`[check-cdn-pins] FAIL — ${report.stale.length} stale pin(s) out of ${report.checked.length} checked in ${hostRel}:`);
  report.stale.slice(0, 25).forEach((entry) => {
    console.error(`  - ${entry.file}: pinned ?v=${entry.pin}, current SHA-256 prefix is ${entry.expected}`);
  });
  if (report.stale.length > 25) console.error(`  ... and ${report.stale.length - 25} more.`);
}
process.exit(report.stale.length === 0 ? 0 : 1);
