'use strict';
// Undo a full Test Prep rebuild that stopped partway.
//
// WHY: build_test_prep_pack_manifest.cjs (without --manifest-only) runs about 45 bank builders
// that write straight into test_prep/, then several polish steps that put the reviewed detail
// back. A failure between the two leaves bare builder output on disk. On 2026-11-29 a polish
// step threw and 14 AP bank files were left without their rationales (about 118,000 lines),
// twice in one afternoon: once from a hand run and once from a unit test that runs the builder.
// Nothing reported it; `git status` was the only sign.
//
// HOW: no copy is taken (the two bank folders are 250 MB each and this laptop is usually short
// of disk). The source folder and its deploy mirror hold the same bytes, so a file one side has
// lost can be taken back from the other. Every file is hashed before the rebuild; after a
// failure, each changed file is restored from its twin only when the twin still has exactly the
// bytes recorded before the rebuild. Anything that cannot be proven that way is left alone and
// listed.
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');

function fileHash(filePath) {
  return crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex');
}

function folderHashes(dir) {
  const hashes = new Map();
  if (!fs.existsSync(dir)) return hashes;
  for (const name of fs.readdirSync(dir).sort()) {
    const filePath = path.join(dir, name);
    if (fs.statSync(filePath).isFile()) hashes.set(name, fileHash(filePath));
  }
  return hashes;
}

// folders: [{ label, dir }, { label, dir }] — the source folder and its mirror, in either order.
function snapshotBankFiles(folders) {
  if (!Array.isArray(folders) || folders.length !== 2) throw new Error('snapshotBankFiles needs exactly two folders (source and mirror).');
  return folders.map(({ label, dir }) => ({ label, dir, hashes: folderHashes(dir) }));
}

function restoreAfterFailedRebuild(snapshot) {
  const report = { restored: [], unrestorable: [], created: [] };
  for (let index = 0; index < snapshot.length; index += 1) {
    const side = snapshot[index];
    const twin = snapshot[1 - index];
    for (const [name, before] of side.hashes) {
      const filePath = path.join(side.dir, name);
      const current = fs.existsSync(filePath) ? fileHash(filePath) : null;
      if (current === before) continue;
      const twinPath = path.join(twin.dir, name);
      if (fs.existsSync(twinPath) && fileHash(twinPath) === before) {
        fs.copyFileSync(twinPath, filePath);
        if (fileHash(filePath) === before) { report.restored.push(side.label + '/' + name); continue; }
      }
      report.unrestorable.push(side.label + '/' + name);
    }
    if (fs.existsSync(side.dir)) {
      for (const name of fs.readdirSync(side.dir).sort()) {
        if (!side.hashes.has(name) && fs.statSync(path.join(side.dir, name)).isFile()) report.created.push(side.label + '/' + name);
      }
    }
  }
  return report;
}

function describeRestore(report) {
  const lines = [];
  if (!report.restored.length && !report.unrestorable.length && !report.created.length) {
    lines.push('[test-prep rebuild] stopped before finishing; no bank file had changed.');
    return lines.join('\n');
  }
  lines.push('[test-prep rebuild] stopped before finishing. ' + report.restored.length + ' changed file(s) were put back from their mirror copy.');
  if (report.unrestorable.length) {
    lines.push('[test-prep rebuild] ' + report.unrestorable.length + ' changed file(s) could NOT be put back (no mirror copy with the earlier bytes). Check these by hand:');
    for (const name of report.unrestorable.slice(0, 40)) lines.push('  ' + name);
    if (report.unrestorable.length > 40) lines.push('  ... and ' + (report.unrestorable.length - 40) + ' more');
  }
  if (report.created.length) {
    lines.push('[test-prep rebuild] ' + report.created.length + ' new file(s) were left in place:');
    for (const name of report.created.slice(0, 20)) lines.push('  ' + name);
  }
  return lines.join('\n');
}

module.exports = { snapshotBankFiles, restoreAfterFailedRebuild, describeRestore, folderHashes };
