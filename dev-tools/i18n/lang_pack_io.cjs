'use strict';
// Shared I/O and sharding helpers for AlloFlow language packs.
//
// Each language pack is split on disk into:
//   - lang/<slug>.js               core pack (everything except bulk `stem`, plus shared hub/UI `stem.*` keys)
//   - lang/stem/<slug>.p1.js       balanced STEAM Lab shard 1 ({ "stem": { ... } })
//   - lang/stem/<slug>.p2.js       balanced STEAM Lab shard 2 ({ "stem": { ... } })
//   - lang/stem/<slug>.p3.js       balanced STEAM Lab shard 3 ({ "stem": { ... } })
//   - lang/stem/shard_index.json   deterministic tool -> shard (1..3) assignment
//
// Splitting keeps every file well under Cloudflare Pages' 25 MiB limit even at
// 100% 3-byte UTF-8 STEAM Lab translation coverage, and cuts initial locale boot
// downloads by ~55-70%.

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const ROOT = path.resolve(__dirname, '..', '..');
const SHARD_COUNT = 12;
const SHARD_NAMES = Object.freeze(Array.from({ length: SHARD_COUNT }, (_, i) => `p${i + 1}`));
const PINNED_TOOL_SHARDS = Object.freeze({ anatomy: 1 });

function normalizeStemAlias(key) {
  return String(key || '').trim().toLowerCase().replace(/[^a-z0-9]/g, '');
}

const isPlainObject = (v) => !!v && typeof v === 'object' && !Array.isArray(v);

function deepMerge(base, extra) {
  if (!isPlainObject(extra)) return isPlainObject(base) ? base : extra;
  if (!isPlainObject(base)) {
    const copy = {};
    for (const key of Object.keys(extra)) {
      if (key === '__proto__' || key === 'constructor' || key === 'prototype') continue;
      copy[key] = deepMerge(undefined, extra[key]);
    }
    return copy;
  }
  const out = { ...base };
  for (const key of Object.keys(extra)) {
    if (key === '__proto__' || key === 'constructor' || key === 'prototype') continue;
    out[key] = deepMerge(Object.prototype.hasOwnProperty.call(base, key) ? base[key] : undefined, extra[key]);
  }
  return out;
}

function getPath(obj, parts) {
  return parts.reduce((cur, part) => (cur && typeof cur === 'object' ? cur[part] : undefined), obj);
}

function setPath(obj, parts, value) {
  let cur = obj;
  for (let i = 0; i < parts.length - 1; i++) {
    if (!cur[parts[i]] || typeof cur[parts[i]] !== 'object') cur[parts[i]] = {};
    cur = cur[parts[i]];
  }
  cur[parts[parts.length - 1]] = value;
}

function orderLike(full, subset) {
  if (!isPlainObject(subset)) return subset;
  const out = {};
  for (const key of Object.keys(full)) {
    if (Object.prototype.hasOwnProperty.call(subset, key)) {
      out[key] = orderLike(full[key], subset[key]);
    }
  }
  for (const key of Object.keys(subset)) {
    if (!Object.prototype.hasOwnProperty.call(out, key)) out[key] = subset[key];
  }
  return out;
}

function fnv1a(str) {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h >>> 0;
}

function getSharedStemSpec(rootDir = ROOT) {
  const splitMod = require(path.join(rootDir, 'dev-tools', 'build_ui_strings_split.cjs'));
  return splitMod.stemLiterals(splitMod.readerFiles(rootDir));
}

function computeShardIndex(uiStringsObj, shardCount = SHARD_COUNT) {
  const stem = uiStringsObj && uiStringsObj.stem;
  if (!isPlainObject(stem)) throw new Error('ui_strings.js has no stem section');
  const groups = new Map();
  for (const key of Object.keys(stem)) {
    const norm = normalizeStemAlias(key) || key;
    const bytes = Buffer.byteLength(JSON.stringify({ [key]: stem[key] }));
    const g = groups.get(norm) || { norm, keys: [], bytes: 0, pinned: null };
    g.keys.push(key);
    g.bytes += bytes;
    const pin = PINNED_TOOL_SHARDS[key];
    if (pin && pin >= 1 && pin <= shardCount) g.pinned = pin;
    groups.set(norm, g);
  }
  const entries = [...groups.values()];
  entries.sort((a, b) => (b.bytes - a.bytes) || a.norm.localeCompare(b.norm));
  const totals = new Array(shardCount).fill(0);
  const rawTools = {};
  for (const entry of entries) {
    if (entry.pinned) {
      const idx = entry.pinned - 1;
      for (const k of entry.keys) rawTools[k] = entry.pinned;
      totals[idx] += entry.bytes;
    }
  }
  for (const entry of entries) {
    if (entry.pinned) continue;
    let best = 0;
    for (let i = 1; i < shardCount; i++) {
      if (totals[i] < totals[best]) best = i;
    }
    for (const k of entry.keys) rawTools[k] = best + 1;
    totals[best] += entry.bytes;
  }
  const tools = {};
  for (const key of Object.keys(rawTools).sort()) tools[key] = rawTools[key];
  return {
    version: 1,
    shardCount,
    shards: Array.from({ length: shardCount }, (_, i) => `p${i + 1}`),
    tools,
  };
}

function shardIndexForTool(toolKey, shardIndex) {
  const count = (shardIndex && shardIndex.shardCount) || SHARD_COUNT;
  if (shardIndex && shardIndex.tools && Object.prototype.hasOwnProperty.call(shardIndex.tools, toolKey)) {
    const n = Number(shardIndex.tools[toolKey]);
    if (Number.isInteger(n) && n >= 1 && n <= count) return n;
  }
  return (fnv1a(String(toolKey)) % count) + 1;
}

function splitPackObject(fullPack, { sharedStemSpec, shardIndex } = {}) {
  const count = (shardIndex && shardIndex.shardCount) || SHARD_COUNT;
  const stem = isPlainObject(fullPack && fullPack.stem) ? fullPack.stem : null;
  const shared = {};
  if (stem && sharedStemSpec) {
    const { exact, prefixes } = sharedStemSpec;
    for (const key of [...exact, ...prefixes].sort()) {
      const parts = key.split('.');
      const val = getPath(fullPack, parts);
      if (val !== undefined) setPath(shared, parts.slice(1), val);
    }
  }
  const core = {};
  for (const [top, value] of Object.entries(fullPack || {})) {
    if (top !== 'stem') core[top] = value;
    else if (Object.keys(shared).length) core.stem = orderLike(value, shared);
  }
  const shardMaps = {};
  for (let i = 1; i <= count; i++) shardMaps[`p${i}`] = { stem: {} };
  if (stem) {
    for (const toolKey of Object.keys(stem)) {
      const idx = shardIndexForTool(toolKey, shardIndex);
      shardMaps[`p${idx}`].stem[toolKey] = stem[toolKey];
    }
  }
  return { core, shards: shardMaps };
}

function mergePackParts(coreObj, shardObjs) {
  const base = isPlainObject(coreObj) ? { ...coreObj } : {};
  let stem = isPlainObject(base.stem) ? base.stem : {};
  let hadStem = isPlainObject(base.stem);
  for (const part of shardObjs || []) {
    if (isPlainObject(part) && isPlainObject(part.stem)) {
      stem = deepMerge(stem, part.stem);
      hadStem = true;
    }
  }
  if (hadStem) base.stem = stem;
  return base;
}

const _shardIndexCache = new Map();
function readShardIndex(langDir = path.join(ROOT, 'lang')) {
  const file = path.join(langDir, 'stem', 'shard_index.json');
  if (!fs.existsSync(file)) return null;
  const stat = fs.statSync(file);
  const cached = _shardIndexCache.get(file);
  if (cached && cached.mtimeMs === stat.mtimeMs && cached.size === stat.size) return cached.data;
  const data = JSON.parse(fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, ''));
  _shardIndexCache.set(file, { mtimeMs: stat.mtimeMs, size: stat.size, data });
  return data;
}

function readJsonFile(filePath) {
  return JSON.parse(fs.readFileSync(filePath, 'utf8').replace(/^\uFEFF/, ''));
}

function shardFilesForSlug(slug, langDir = path.join(ROOT, 'lang')) {
  const index = readShardIndex(langDir);
  const names = (index && Array.isArray(index.shards) && index.shards.length) ? index.shards : SHARD_NAMES;
  const stemDir = path.join(langDir, 'stem');
  return names.map((name) => path.join(stemDir, `${slug}.${name}.js`));
}

function readFullLangPack(slug, { langDir = path.join(ROOT, 'lang') } = {}) {
  const coreFile = path.join(langDir, `${slug}.js`);
  const core = readJsonFile(coreFile);
  const shardPaths = shardFilesForSlug(slug, langDir);
  const shardObjs = [];
  for (const sp of shardPaths) {
    if (fs.existsSync(sp)) shardObjs.push(readJsonFile(sp));
  }
  return shardObjs.length ? mergePackParts(core, shardObjs) : core;
}

function readLangStemSubtree(slug, toolKey, { langDir = path.join(ROOT, 'lang') } = {}) {
  const index = readShardIndex(langDir);
  if (index) {
    const idx = shardIndexForTool(toolKey, index);
    const shardFile = path.join(langDir, 'stem', `${slug}.p${idx}.js`);
    if (fs.existsSync(shardFile)) {
      const parsed = readJsonFile(shardFile);
      if (parsed && isPlainObject(parsed.stem) && Object.prototype.hasOwnProperty.call(parsed.stem, toolKey)) {
        return parsed.stem[toolKey];
      }
    }
  }
  const coreFile = path.join(langDir, `${slug}.js`);
  const core = readJsonFile(coreFile);
  if (core && isPlainObject(core.stem) && Object.prototype.hasOwnProperty.call(core.stem, toolKey)) {
    return core.stem[toolKey];
  }
  // Last resort: scan all shards in case toolKey wasn't in shard_index yet.
  for (const sp of shardFilesForSlug(slug, langDir)) {
    if (!fs.existsSync(sp)) continue;
    const parsed = readJsonFile(sp);
    if (parsed && isPlainObject(parsed.stem) && Object.prototype.hasOwnProperty.call(parsed.stem, toolKey)) {
      return parsed.stem[toolKey];
    }
  }
  return undefined;
}

function atomicWriteText(filePath, text) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  const tmp = `${filePath}.shard-${process.pid}-${crypto.randomBytes(4).toString('hex')}.tmp`;
  try {
    fs.writeFileSync(tmp, text, 'utf8');
    fs.renameSync(tmp, filePath);
  } catch (err) {
    try { fs.unlinkSync(tmp); } catch (_) {}
    throw err;
  }
}

function writeSplitLangPack(slug, fullPack, { rootDir = ROOT, sharedStemSpec, shardIndex, mirror = false } = {}) {
  const langDir = path.join(rootDir, 'lang');
  const spec = sharedStemSpec || getSharedStemSpec(rootDir);
  const index = shardIndex || readShardIndex(langDir) || computeShardIndex(readJsonFile(path.join(rootDir, 'ui_strings.js')));
  const { core, shards } = splitPackObject(fullPack, { sharedStemSpec: spec, shardIndex: index });
  const writtenRel = [];
  const coreRel = `lang/${slug}.js`;
  atomicWriteText(path.join(rootDir, coreRel), JSON.stringify(core, null, 2) + '\n');
  writtenRel.push(coreRel);
  for (const [shardName, shardObj] of Object.entries(shards)) {
    const rel = `lang/stem/${slug}.${shardName}.js`;
    atomicWriteText(path.join(rootDir, rel), JSON.stringify(shardObj) + '\n');
    writtenRel.push(rel);
  }
  if (mirror) {
    const { mirrorDeliverables } = require(path.join(rootDir, 'dev-tools', 'mirror_deliverables.cjs'));
    mirrorDeliverables(writtenRel, { rootDir });
  }
  return writtenRel;
}

module.exports = {
  ROOT,
  SHARD_COUNT,
  SHARD_NAMES,
  isPlainObject,
  deepMerge,
  getSharedStemSpec,
  computeShardIndex,
  shardIndexForTool,
  splitPackObject,
  mergePackParts,
  readShardIndex,
  shardFilesForSlug,
  readFullLangPack,
  readLangStemSubtree,
  atomicWriteText,
  writeSplitLangPack,
};
