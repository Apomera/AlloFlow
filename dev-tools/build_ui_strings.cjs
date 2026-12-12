#!/usr/bin/env node
/**
 * Modular English UI Strings compiler (Phase 2).
 *
 * Source of truth layout under i18n_src/en/ (excluded from CDN via .assetsignore):
 *   - i18n_src/en/manifest.json        exact top-level & stem key order for deterministic output
 *   - i18n_src/en/core/<domain>.json   large non-STEM sections (sel, lesson_board, etc.)
 *   - i18n_src/en/core/_shared.json    remaining smaller non-STEM sections
 *   - i18n_src/en/stem/<tool>.json     1 file per stem.<tool> subtree (median ~27 KB)
 *
 * Commands:
 *   node dev-tools/build_ui_strings.cjs --split   bootstrap/sync i18n_src/en/ from ui_strings.js
 *   node dev-tools/build_ui_strings.cjs           compile i18n_src/en/ -> ui_strings.js + split shards
 *   node dev-tools/build_ui_strings.cjs --check   verify i18n_src/en/ matches ui_strings.js losslessly
 */
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { isDeepStrictEqual } = require('node:util');

const ROOT = path.resolve(__dirname, '..');
const SRC_ROOT = path.join(ROOT, 'i18n_src', 'en');
const CORE_DIR = path.join(SRC_ROOT, 'core');
const STEM_DIR = path.join(SRC_ROOT, 'stem');
const MANIFEST_PATH = path.join(SRC_ROOT, 'manifest.json');
const MONOLITH_PATH = path.join(ROOT, 'ui_strings.js');

const DEDICATED_CORE_SECTIONS = Object.freeze([
  'sel', 'lesson_board', 'educator_evaluation', 'word_sounds', 'pdf_audit',
  'behavior_lens', 'guided', 'about', 'toasts', 'export_preview',
  'quiz', 'adventure', 'test_prep', 'report_writer', 'simplified',
]);

function atomicWrite(filePath, text) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  const tmp = `${filePath}.uistr-${process.pid}-${crypto.randomBytes(4).toString('hex')}.tmp`;
  try {
    fs.writeFileSync(tmp, text, 'utf8');
    fs.renameSync(tmp, filePath);
  } catch (err) {
    try { fs.unlinkSync(tmp); } catch (_) {}
    throw err;
  }
}

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, 'utf8').replace(/^\uFEFF/, ''));
}

function splitFromMonolith(rootDir = ROOT) {
  const srcRoot = path.join(rootDir, 'i18n_src', 'en');
  const coreDir = path.join(srcRoot, 'core');
  const stemDir = path.join(srcRoot, 'stem');
  const full = readJson(path.join(rootDir, 'ui_strings.js'));
  const topOrder = Object.keys(full);
  const stemOrder = Object.keys(full.stem || {});

  fs.mkdirSync(coreDir, { recursive: true });
  fs.mkdirSync(stemDir, { recursive: true });

  const dedicatedSet = new Set(DEDICATED_CORE_SECTIONS);
  const shared = {};
  const coreFiles = [];

  for (const key of topOrder) {
    if (key === 'stem') continue;
    if (dedicatedSet.has(key)) {
      const rel = `core/${key}.json`;
      atomicWrite(path.join(srcRoot, rel), JSON.stringify({ [key]: full[key] }, null, 2) + '\n');
      coreFiles.push(rel);
    } else {
      shared[key] = full[key];
    }
  }
  atomicWrite(path.join(coreDir, '_shared.json'), JSON.stringify(shared, null, 2) + '\n');
  coreFiles.push('core/_shared.json');

  const stemByFile = new Map();
  for (const toolKey of stemOrder) {
    const fileStem = toolKey.toLowerCase();
    const bucket = stemByFile.get(fileStem) || {};
    bucket[toolKey] = full.stem[toolKey];
    stemByFile.set(fileStem, bucket);
  }
  const stemFiles = [];
  for (const [fileStem, bucket] of stemByFile.entries()) {
    const rel = `stem/${fileStem}.json`;
    atomicWrite(path.join(srcRoot, rel), JSON.stringify(bucket, null, 2) + '\n');
    stemFiles.push(rel);
  }

  const manifest = {
    version: 1,
    topOrder,
    stemOrder,
    dedicatedCoreSections: [...DEDICATED_CORE_SECTIONS],
  };
  atomicWrite(path.join(srcRoot, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');

  // Remove any stale stem files that no longer exist in ui_strings.js.
  const expectedStemNames = new Set([...stemByFile.keys()].map((k) => `${k}.json`));
  for (const name of fs.readdirSync(stemDir)) {
    if (name.endsWith('.json') && !expectedStemNames.has(name.toLowerCase())) {
      fs.unlinkSync(path.join(stemDir, name));
    }
  }

  return { coreFileCount: coreFiles.length, stemFileCount: stemFiles.length, topKeyCount: topOrder.length };
}

function assembleFromSource(rootDir = ROOT) {
  const srcRoot = path.join(rootDir, 'i18n_src', 'en');
  const coreDir = path.join(srcRoot, 'core');
  const stemDir = path.join(srcRoot, 'stem');
  const manifest = readJson(path.join(srcRoot, 'manifest.json'));

  const coreEntries = {};
  for (const name of fs.readdirSync(coreDir).filter((f) => f.endsWith('.json')).sort()) {
    const chunk = readJson(path.join(coreDir, name));
    for (const [k, v] of Object.entries(chunk)) {
      if (Object.prototype.hasOwnProperty.call(coreEntries, k)) {
        throw new Error(`Duplicate top-level key "${k}" in i18n_src/en/core/${name}`);
      }
      coreEntries[k] = v;
    }
  }

  const stemEntries = {};
  for (const name of fs.readdirSync(stemDir).filter((f) => f.endsWith('.json')).sort()) {
    const chunk = readJson(path.join(stemDir, name));
    for (const [k, v] of Object.entries(chunk)) {
      if (Object.prototype.hasOwnProperty.call(stemEntries, k)) {
        throw new Error(`Duplicate stem key "${k}" in i18n_src/en/stem/${name}`);
      }
      stemEntries[k] = v;
    }
  }

  const orderedStem = {};
  for (const k of manifest.stemOrder || []) {
    if (Object.prototype.hasOwnProperty.call(stemEntries, k)) orderedStem[k] = stemEntries[k];
  }
  for (const k of Object.keys(stemEntries).sort()) {
    if (!Object.prototype.hasOwnProperty.call(orderedStem, k)) orderedStem[k] = stemEntries[k];
  }

  const assembled = {};
  for (const k of manifest.topOrder || []) {
    if (k === 'stem') assembled.stem = orderedStem;
    else if (Object.prototype.hasOwnProperty.call(coreEntries, k)) assembled[k] = coreEntries[k];
  }
  for (const k of Object.keys(coreEntries).sort()) {
    if (!Object.prototype.hasOwnProperty.call(assembled, k)) assembled[k] = coreEntries[k];
  }
  if (!Object.prototype.hasOwnProperty.call(assembled, 'stem') && Object.keys(orderedStem).length) {
    assembled.stem = orderedStem;
  }
  return assembled;
}

function checkMode(rootDir = ROOT) {
  if (!fs.existsSync(path.join(rootDir, 'i18n_src', 'en', 'manifest.json'))) {
    console.error('build_ui_strings --check: missing i18n_src/en/manifest.json (run --split first)');
    return 1;
  }
  const assembled = assembleFromSource(rootDir);
  const current = readJson(path.join(rootDir, 'ui_strings.js'));
  if (!isDeepStrictEqual(assembled, current)) {
    console.error('build_ui_strings --check: i18n_src/en/ and ui_strings.js differ (run node dev-tools/build_ui_strings.cjs)');
    return 1;
  }
  console.log(`✓ build_ui_strings --check: i18n_src/en/ matches ui_strings.js losslessly (${Object.keys(assembled).length} top-level keys, ${Object.keys(assembled.stem || {}).length} stem tools).`);
  return 0;
}

function buildMode(rootDir = ROOT) {
  const assembled = assembleFromSource(rootDir);
  const text = JSON.stringify(assembled, null, 2) + '\n';
  const monolithPath = path.join(rootDir, 'ui_strings.js');
  const existing = fs.existsSync(monolithPath) ? fs.readFileSync(monolithPath, 'utf8') : '';
  let wroteMonolith = false;
  if (existing !== text) {
    atomicWrite(monolithPath, text);
    wroteMonolith = true;
  }
  const splitRes = require(path.join(rootDir, 'dev-tools', 'build_ui_strings_split.cjs')).run({ root: rootDir });
  console.log(`✓ build_ui_strings: ${wroteMonolith ? 'updated ui_strings.js' : 'ui_strings.js current'}, split wrote ${splitRes.wrote.length} derived file(s).`);
  return 0;
}

if (require.main === module) {
  const args = process.argv.slice(2);
  if (args.includes('--split')) {
    const res = splitFromMonolith(ROOT);
    console.log(`✓ Split ui_strings.js -> i18n_src/en/ (${res.coreFileCount} core files + ${res.stemFileCount} stem tool files).`);
    process.exitCode = checkMode(ROOT);
  } else if (args.includes('--check')) {
    process.exitCode = checkMode(ROOT);
  } else {
    process.exitCode = buildMode(ROOT);
  }
}

module.exports = { DEDICATED_CORE_SECTIONS, splitFromMonolith, assembleFromSource, checkMode, buildMode };
