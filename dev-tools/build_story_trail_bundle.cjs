#!/usr/bin/env node
/**
 * Byte-identical modular source manager for packets_story_trail.js.
 *
 * Splits packets_story_trail.js along exact top-level / logical section
 * boundaries into 6 readable modules under src/story_trail/, with zero syntax
 * or whitespace changes so raw concatenation reproduces packets_story_trail.js
 * 100% byte-for-byte.
 *
 * Usage:
 *   node dev-tools/build_story_trail_bundle.cjs                    # build bundle from src/story_trail/*.js (refuses to clobber direct edits)
 *   node dev-tools/build_story_trail_bundle.cjs --force            # build bundle, overwriting direct edits to packets_story_trail.js
 *   node dev-tools/build_story_trail_bundle.cjs --check            # verify byte-identical SHA-256 parity (exit 0 on match, exit 1 on drift)
 *   node dev-tools/build_story_trail_bundle.cjs --sync-from-bundle # refresh src/story_trail/*.js and manifest.json from packets_story_trail.js
 *
 * Optional path overrides (for tests / temp sandboxes):
 *   --bundle <path>   target bundle path (default: <repo>/packets_story_trail.js)
 *   --src <dir>       source module directory (default: <repo>/src/story_trail)
 */
'use strict';

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = path.resolve(__dirname, '..');
const DEFAULT_BUNDLE = path.join(ROOT, 'packets_story_trail.js');
const DEFAULT_SRC_DIR = path.join(ROOT, 'src', 'story_trail');
const MANIFEST_NAME = 'manifest.json';

const DEFAULT_MODULES = [
  {
    file: '01_header_constants.js',
    title: 'Header, constants, stories, print packs, cottage catalogs & audio helpers',
    startAnchor: null,
  },
  {
    file: '02_lexicon_audio.js',
    title: 'Kokoro pack scripts & generated sound/spelling/division/verb/lexicon index',
    startAnchor: "  var KOKORO_BANK_SCRIPT = 'packets_story_trail_kokoro_bank.js';",
  },
  {
    file: '03_story_builders.js',
    title: 'Phonics/vocab/math trial builders, strategy models & createStoryRun',
    startAnchor: '  // Each tile retains its position. The same spelling may make different',
  },
  {
    file: '04_svg_printables.js',
    title: 'Voyage/scene/cottage SVGs, printable zines/keepsakes & cottage persistence',
    startAnchor: '  function paintOrenVoyage(v) {',
  },
  {
    file: '05_standalone_mount_core.js',
    title: 'Standalone offline HTML builder, embedded CSS & mountStoryTrail core/rooms',
    startAnchor: '  function buildStandaloneStoryTrailHtml(config) {',
  },
  {
    file: '06_mount_views_exports.js',
    title: 'mountStoryTrail HUD, Cottage/Trail views, keyboard controller & UMD exports',
    startAnchor: '    function renderHud() {',
  },
];

function sha256(buf) {
  return crypto.createHash('sha256').update(buf).digest('hex');
}

function countLines(buf) {
  if (!buf || buf.length === 0) return 0;
  let count = 0;
  for (let i = 0; i < buf.length; i++) {
    if (buf[i] === 0x0a) count++;
  }
  if (buf[buf.length - 1] !== 0x0a) count++;
  return count;
}

function loadManifest(srcDir) {
  const manifestPath = path.join(srcDir, MANIFEST_NAME);
  if (!fs.existsSync(manifestPath)) return null;
  return JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
}

function getModuleSpecs(srcDir) {
  const manifest = loadManifest(srcDir);
  if (manifest && Array.isArray(manifest.modules) && manifest.modules.length > 0) {
    return manifest.modules.map((m) => ({
      file: m.file,
      title: m.title || '',
      startAnchor: m.startAnchor === undefined ? null : m.startAnchor,
    }));
  }
  return DEFAULT_MODULES.map((m) => Object.assign({}, m));
}

function findExactLineOffsets(bundleBuf, specs) {
  const text = bundleBuf.toString('utf8');
  // Track exact byte offset of every line start (works for both LF and CRLF).
  const lineStarts = [0];
  for (let i = 0; i < bundleBuf.length; i++) {
    if (bundleBuf[i] === 0x0a && i + 1 < bundleBuf.length) {
      lineStarts.push(i + 1);
    }
  }
  const rawLines = text.split('\n');
  // Remove trailing empty split entry when file ends with \n.
  if (rawLines.length > 0 && rawLines[rawLines.length - 1] === '' && bundleBuf.length > 0 && bundleBuf[bundleBuf.length - 1] === 0x0a) {
    rawLines.pop();
  }

  const resolved = [];
  let prevOffset = -1;
  for (let idx = 0; idx < specs.length; idx++) {
    const spec = specs[idx];
    if (idx === 0) {
      if (spec.startAnchor !== null && spec.startAnchor !== '') {
        throw new Error('First module (' + spec.file + ') must have startAnchor: null');
      }
      resolved.push({ spec, startLineIdx: 0, startByte: 0 });
      prevOffset = 0;
      continue;
    }
    if (!spec.startAnchor || typeof spec.startAnchor !== 'string') {
      throw new Error('Module ' + spec.file + ' is missing a non-empty startAnchor');
    }
    const hits = [];
    for (let li = 0; li < rawLines.length; li++) {
      const cleanLine = rawLines[li].endsWith('\r') ? rawLines[li].slice(0, -1) : rawLines[li];
      if (cleanLine === spec.startAnchor) hits.push(li);
    }
    if (hits.length === 0) {
      throw new Error('Anchor not found in bundle for ' + spec.file + ': ' + JSON.stringify(spec.startAnchor));
    }
    if (hits.length > 1) {
      throw new Error(
        'Anchor matched ' + hits.length + ' lines for ' + spec.file +
        ' (lines ' + hits.map((h) => h + 1).join(', ') + '): ' + JSON.stringify(spec.startAnchor)
      );
    }
    const lineIdx = hits[0];
    const byteOff = lineStarts[lineIdx];
    if (byteOff <= prevOffset) {
      throw new Error('Module boundary for ' + spec.file + ' (line ' + (lineIdx + 1) + ') is not after previous module');
    }
    resolved.push({ spec, startLineIdx: lineIdx, startByte: byteOff });
    prevOffset = byteOff;
  }

  return resolved.map((entry, idx) => {
    const endByte = idx + 1 < resolved.length ? resolved[idx + 1].startByte : bundleBuf.length;
    const slice = bundleBuf.subarray(entry.startByte, endByte);
    const lines = countLines(slice);
    return {
      file: entry.spec.file,
      title: entry.spec.title,
      startAnchor: entry.spec.startAnchor,
      startLine: entry.startLineIdx + 1,
      endLine: entry.startLineIdx + lines,
      lines,
      bytes: slice.length,
      sha256: sha256(slice),
      buffer: slice,
    };
  });
}

function concatModules(srcDir) {
  const manifest = loadManifest(srcDir);
  if (!manifest || !Array.isArray(manifest.modules) || manifest.modules.length === 0) {
    throw new Error('Missing or invalid manifest at ' + path.join(srcDir, MANIFEST_NAME) + '. Run --sync-from-bundle first.');
  }
  const buffers = [];
  const moduleInfo = [];
  let offset = 0;
  let lineCursor = 1;
  for (const mod of manifest.modules) {
    const fullPath = path.join(srcDir, mod.file);
    if (!fs.existsSync(fullPath)) {
      throw new Error('Missing module file: ' + fullPath);
    }
    const buf = fs.readFileSync(fullPath);
    if (buf.length === 0) {
      throw new Error('Module file is empty: ' + fullPath);
    }
    const lines = countLines(buf);
    buffers.push(buf);
    moduleInfo.push({
      file: mod.file,
      title: mod.title || '',
      startAnchor: mod.startAnchor === undefined ? null : mod.startAnchor,
      startByte: offset,
      endByte: offset + buf.length,
      startLine: lineCursor,
      endLine: lineCursor + lines - 1,
      lines,
      bytes: buf.length,
      sha256: sha256(buf),
    });
    offset += buf.length;
    lineCursor += lines;
  }
  const combined = Buffer.concat(buffers);
  return { manifest, combined, moduleInfo };
}

function describeFirstDiff(expectedBuf, actualBuf, moduleInfo) {
  const minLen = Math.min(expectedBuf.length, actualBuf.length);
  let diffByte = -1;
  for (let i = 0; i < minLen; i++) {
    if (expectedBuf[i] !== actualBuf[i]) {
      diffByte = i;
      break;
    }
  }
  if (diffByte === -1 && expectedBuf.length !== actualBuf.length) {
    diffByte = minLen;
  }
  if (diffByte === -1) return null;

  let lineNum = 1;
  for (let i = 0; i < diffByte; i++) {
    if (expectedBuf[i] === 0x0a) lineNum++;
  }
  let modName = '(unknown module)';
  for (const m of moduleInfo) {
    if (diffByte >= m.startByte && diffByte < m.endByte) {
      modName = m.file;
      break;
    }
  }
  if (modName === '(unknown module)' && moduleInfo.length > 0) {
    modName = moduleInfo[moduleInfo.length - 1].file;
  }
  return { diffByte, lineNum, modName };
}

function syncFromBundle(opts) {
  const bundlePath = (opts && opts.bundlePath) || DEFAULT_BUNDLE;
  const srcDir = (opts && opts.srcDir) || DEFAULT_SRC_DIR;
  if (!fs.existsSync(bundlePath)) {
    throw new Error('Bundle not found: ' + bundlePath);
  }
  const bundleBuf = fs.readFileSync(bundlePath);
  const bundleSha = sha256(bundleBuf);
  const specs = getModuleSpecs(srcDir);
  const parts = findExactLineOffsets(bundleBuf, specs);

  // Self-check before writing anything.
  const reconstructed = Buffer.concat(parts.map((p) => p.buffer));
  if (!reconstructed.equals(bundleBuf)) {
    throw new Error('Internal split integrity error: reconstructed buffer does not equal bundle.');
  }

  fs.mkdirSync(srcDir, { recursive: true });
  for (const p of parts) {
    fs.writeFileSync(path.join(srcDir, p.file), p.buffer);
  }

  const manifest = {
    version: 1,
    bundleFile: path.basename(bundlePath),
    bundleBytes: bundleBuf.length,
    bundleLines: countLines(bundleBuf),
    bundleSha256: bundleSha,
    modules: parts.map((p) => ({
      file: p.file,
      title: p.title,
      startAnchor: p.startAnchor,
      startLine: p.startLine,
      endLine: p.endLine,
      lines: p.lines,
      bytes: p.bytes,
      sha256: p.sha256,
    })),
  };
  fs.writeFileSync(path.join(srcDir, MANIFEST_NAME), JSON.stringify(manifest, null, 2) + '\n', 'utf8');
  return manifest;
}

function checkBundle(opts) {
  const bundlePath = (opts && opts.bundlePath) || DEFAULT_BUNDLE;
  const srcDir = (opts && opts.srcDir) || DEFAULT_SRC_DIR;
  if (!fs.existsSync(bundlePath)) {
    return { ok: false, reason: 'Bundle file not found: ' + bundlePath };
  }
  const bundleBuf = fs.readFileSync(bundlePath);
  const bundleSha = sha256(bundleBuf);
  const { manifest, combined, moduleInfo } = concatModules(srcDir);
  const combinedSha = sha256(combined);

  if (!combined.equals(bundleBuf)) {
    const diff = describeFirstDiff(combined, bundleBuf, moduleInfo);
    const bundleEditedDirectly = manifest.bundleSha256 && bundleSha !== manifest.bundleSha256;
    const hint = bundleEditedDirectly
      ? 'Direct edits detected in ' + path.basename(bundlePath) + '. Run `node dev-tools/build_story_trail_bundle.cjs --sync-from-bundle` to pull them into src/story_trail/.'
      : 'Source modules in src/story_trail/ differ from ' + path.basename(bundlePath) + '. Run `node dev-tools/build_story_trail_bundle.cjs` to rebuild the bundle.';
    return {
      ok: false,
      reason: 'Byte-for-byte drift detected between src/story_trail/*.js and ' + path.basename(bundlePath),
      expectedSha256: combinedSha,
      actualSha256: bundleSha,
      manifestSha256: manifest.bundleSha256 || null,
      expectedBytes: combined.length,
      actualBytes: bundleBuf.length,
      diff,
      hint,
    };
  }

  if (manifest.bundleSha256 !== bundleSha) {
    return {
      ok: false,
      reason: 'Manifest bundleSha256 (' + manifest.bundleSha256 + ') is stale vs actual bundle (' + bundleSha + ').',
      expectedSha256: combinedSha,
      actualSha256: bundleSha,
      manifestSha256: manifest.bundleSha256 || null,
      hint: 'Run `node dev-tools/build_story_trail_bundle.cjs --sync-from-bundle` to refresh manifest.json.',
    };
  }

  return {
    ok: true,
    bundleBytes: bundleBuf.length,
    bundleLines: countLines(bundleBuf),
    bundleSha256: bundleSha,
    modules: moduleInfo,
  };
}

function buildBundle(opts) {
  const bundlePath = (opts && opts.bundlePath) || DEFAULT_BUNDLE;
  const srcDir = (opts && opts.srcDir) || DEFAULT_SRC_DIR;
  const force = !!(opts && opts.force);

  const { manifest, combined, moduleInfo } = concatModules(srcDir);
  const nextSha = sha256(combined);

  if (fs.existsSync(bundlePath)) {
    const currentBuf = fs.readFileSync(bundlePath);
    const currentSha = sha256(currentBuf);
    const matchesManifest = manifest.bundleSha256 && currentSha === manifest.bundleSha256;
    const alreadyIdentical = currentBuf.equals(combined);

    if (!matchesManifest && !alreadyIdentical && !force) {
      return {
        ok: false,
        refused: true,
        reason:
          'REFUSED to overwrite ' + path.basename(bundlePath) +
          ': current bundle SHA-256 (' + currentSha.slice(0, 12) + ') does not match manifest (' +
          String(manifest.bundleSha256 || 'none').slice(0, 12) + '). Direct edits would be lost.',
        hint:
          'Run `node dev-tools/build_story_trail_bundle.cjs --sync-from-bundle` to preserve direct bundle edits into src/story_trail/, or re-run with `--force` to intentionally overwrite.',
        currentSha256: currentSha,
        manifestSha256: manifest.bundleSha256 || null,
        nextSha256: nextSha,
      };
    }

    if (!alreadyIdentical) {
      fs.writeFileSync(bundlePath, combined);
    }
  } else {
    fs.writeFileSync(bundlePath, combined);
  }

  const nextManifest = {
    version: 1,
    bundleFile: path.basename(bundlePath),
    bundleBytes: combined.length,
    bundleLines: countLines(combined),
    bundleSha256: nextSha,
    modules: moduleInfo.map((m) => ({
      file: m.file,
      title: m.title,
      startAnchor: m.startAnchor,
      startLine: m.startLine,
      endLine: m.endLine,
      lines: m.lines,
      bytes: m.bytes,
      sha256: m.sha256,
    })),
  };
  fs.writeFileSync(path.join(srcDir, MANIFEST_NAME), JSON.stringify(nextManifest, null, 2) + '\n', 'utf8');
  return {
    ok: true,
    refused: false,
    bundleBytes: combined.length,
    bundleLines: nextManifest.bundleLines,
    bundleSha256: nextSha,
    modules: nextManifest.modules,
  };
}

function parseCliArgs(argv) {
  const args = { mode: 'build', force: false, bundlePath: DEFAULT_BUNDLE, srcDir: DEFAULT_SRC_DIR };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--check') args.mode = 'check';
    else if (a === '--sync-from-bundle') args.mode = 'sync';
    else if (a === '--force') args.force = true;
    else if (a === '--bundle' && i + 1 < argv.length) args.bundlePath = path.resolve(argv[++i]);
    else if (a === '--src' && i + 1 < argv.length) args.srcDir = path.resolve(argv[++i]);
    else if (a === '--help' || a === '-h') args.mode = 'help';
    else throw new Error('Unknown argument: ' + a);
  }
  return args;
}

function runCli(argv) {
  const args = parseCliArgs(argv);
  if (args.mode === 'help') {
    console.log(
      'Usage:\n' +
      '  node dev-tools/build_story_trail_bundle.cjs [--force] [--bundle <path>] [--src <dir>]\n' +
      '  node dev-tools/build_story_trail_bundle.cjs --check [--bundle <path>] [--src <dir>]\n' +
      '  node dev-tools/build_story_trail_bundle.cjs --sync-from-bundle [--bundle <path>] [--src <dir>]'
    );
    return 0;
  }

  if (args.mode === 'sync') {
    const manifest = syncFromBundle(args);
    console.log(
      'SYNC OK: split ' + manifest.bundleFile + ' (' + manifest.bundleLines + ' lines, ' +
      manifest.bundleBytes + ' bytes, sha256=' + manifest.bundleSha256 + ') into ' +
      manifest.modules.length + ' modules under ' + path.relative(ROOT, args.srcDir)
    );
    for (const m of manifest.modules) {
      console.log('  - ' + m.file + ': ' + m.lines + ' lines (' + m.startLine + '..' + m.endLine + '), ' + m.bytes + ' B');
    }
    return 0;
  }

  if (args.mode === 'check') {
    const res = checkBundle(args);
    if (!res.ok) {
      console.error('CHECK FAILED: ' + res.reason);
      if (res.diff) {
        console.error(
          '  First diff at byte ' + res.diff.diffByte + ' (line ' + res.diff.lineNum + ', module ' + res.diff.modName + ')'
        );
      }
      if (res.expectedSha256 && res.actualSha256) {
        console.error('  src/story_trail sha256: ' + res.expectedSha256 + ' (' + res.expectedBytes + ' B)');
        console.error('  bundle          sha256: ' + res.actualSha256 + ' (' + res.actualBytes + ' B)');
      }
      if (res.hint) console.error('  Hint: ' + res.hint);
      return 1;
    }
    console.log(
      'CHECK OK: ' + res.modules.length + ' modules concatenate byte-identically to ' +
      path.basename(args.bundlePath) + ' (' + res.bundleLines + ' lines, ' +
      res.bundleBytes + ' bytes, sha256=' + res.bundleSha256 + ')'
    );
    return 0;
  }

  const res = buildBundle(args);
  if (!res.ok) {
    console.error('BUILD REFUSED: ' + res.reason);
    if (res.hint) console.error('  Hint: ' + res.hint);
    return 1;
  }
  console.log(
    'BUILD OK: wrote ' + path.basename(args.bundlePath) + ' (' + res.bundleLines + ' lines, ' +
    res.bundleBytes + ' bytes, sha256=' + res.bundleSha256 + ') from ' + res.modules.length + ' modules'
  );
  return 0;
}

module.exports = {
  DEFAULT_MODULES,
  sha256,
  countLines,
  loadManifest,
  syncFromBundle,
  checkBundle,
  buildBundle,
  runCli,
};

if (require.main === module) {
  try {
    process.exit(runCli(process.argv.slice(2)));
  } catch (err) {
    console.error('ERROR: ' + (err && err.message ? err.message : String(err)));
    process.exit(1);
  }
}
