#!/usr/bin/env node
'use strict';
// Wave 12B: Lazy .js strand-sharding for 32.1 MB of offline math Read Aloud audio.
// Splits:
//   - packets_read_aloud_math_routines.js (891 clips, ~16.0 MB)
//       -> packets_math_routines_audio_shards/index.js + 6 .js strand shards
//   - packets_read_aloud_math_secondary.js (438 clips, ~15.3 MB)
//       -> packets_math_secondary_audio_shards/index.js + 3 .js strand shards
//
// Keeps packets_read_aloud_math_routines.js and packets_read_aloud_math_secondary.js
// untouched on disk for backwards-compatibility with direct Node consumers/tests.
// All shards are strict-CSP same-origin .js scripts (connect-src 'none' safe).
//
// Usage:
//   node dev-tools/shard_math_read_aloud.cjs
//   node dev-tools/shard_math_read_aloud.cjs --check

const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..');

const ROUTINES_DIR_REL = 'packets_math_routines_audio_shards';
const SECONDARY_DIR_REL = 'packets_math_secondary_audio_shards';

const ROUTINE_STRANDS = [
  { id: 'counting_ten', routines: ['five-frame', 'ten-frame', 'count-on', 'doubles'] },
  { id: 'add_sub_regroup', routines: ['near-doubles', 'make-ten', 'bridge-ten'] },
  { id: 'mult_div_groups', routines: ['equal-sharing', 'equal-groups', 'full-groups', 'enough-space'] },
  { id: 'fractions', routines: ['equivalent-fractions', 'like-denominators', 'unlike-denominators'] },
  { id: 'decimals_percents', routines: ['decimal-to-percent', 'percent-to-decimal', 'fraction-to-percent'] },
  { id: 'word_problems', routines: ['combine-and-share', 'groups-then-change', 'missing-start'] },
];

const SECONDARY_STRANDS = ['rational', 'algebra', 'geometry'];

function readAloudClipKey(text) {
  return String(text == null ? '' : text).replace(/\s+/g, ' ').trim().replace(/[.:]$/, '').trim();
}

function cleanSecondarySpoken(raw) {
  if (typeof raw !== 'string') return raw;
  return raw
    .replace(/[Δ∆]\s*y\s*\/\s*[Δ∆]\s*x/gi, 'delta y over delta x')
    .replace(/[Δ∆]\s*([a-zA-Z])/g, 'delta $1')
    .replace(/[Δ∆]/g, 'delta')
    .replace(/\s*≈\s*/g, ' is approximately ')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function collectStrings(val, out, depth) {
  if ((depth || 0) > 10 || val == null) return;
  if (typeof val === 'string') {
    const k = readAloudClipKey(val);
    if (k) out.add(k);
    return;
  }
  if (Array.isArray(val)) {
    for (const item of val) collectStrings(item, out, (depth || 0) + 1);
    return;
  }
  if (typeof val === 'object') {
    for (const k of Object.keys(val)) {
      if (k === 'drawing' || k === 'build' || k === 'readAloudClips' || k === 'readAloudSpoken' || k === 'svg' || k === 'visualSvg') continue;
      collectStrings(val[k], out, (depth || 0) + 1);
    }
  }
}

function metaOf(data) {
  return {
    voice: data.voice || '',
    made: data.made || '',
    humanReviewed: !!data.humanReviewed,
    kbps: Number(data.kbps) || 24,
    loudnessRms: Number(data.loudnessRms) || 0,
    gaps: data.gaps || '',
    glue: Array.isArray(data.glue) ? data.glue.slice() : [],
  };
}

function createEmptyShard(id, meta) {
  return Object.assign({}, meta, {
    shardId: id,
    modes: {},
    spoken: {},
    ms: {},
    clips: {},
  });
}

function assignClipToShard(shardObj, data, key, spokenCleanFn) {
  if (data.clips && Object.prototype.hasOwnProperty.call(data.clips, key)) {
    shardObj.clips[key] = data.clips[key];
  }
  if (data.modes && Object.prototype.hasOwnProperty.call(data.modes, key)) {
    shardObj.modes[key] = data.modes[key];
  }
  if (data.ms && Object.prototype.hasOwnProperty.call(data.ms, key)) {
    shardObj.ms[key] = data.ms[key];
  }
  if (data.spoken && Object.prototype.hasOwnProperty.call(data.spoken, key)) {
    const rawSpoken = data.spoken[key];
    shardObj.spoken[key] = typeof spokenCleanFn === 'function' ? spokenCleanFn(rawSpoken) : rawSpoken;
  }
}

function classifyRoutineFallback(key) {
  const s = String(key || '').toLowerCase();
  if (/%|percent|decimal|0\.\d|\.\d+/.test(s)) return 'decimals_percents';
  if (/\d+\s*\/\s*\d+|fraction|numerator|denominator|third|fourth|fifth|sixth|eighth|twelfth|half|halves|quarter/.test(s)) return 'fractions';
  if (/equal|share|shared|each|groups?|trays?|packs?|boxes?|bags?|carton|cases?|mugs?|plates?|rows?|buns|rolls|tables?|teams?|multiply|divide|×|÷/.test(s)) return 'mult_div_groups';
  if (/flew away|landed|to begin with|before any|picked up|got off|left\?|sold|gave .* away|remaining/.test(s)) return 'word_problems';
  if (/bridge|make ten|near double|regroup|subtract|minus|−|left|fewer|difference/.test(s)) return 'add_sub_regroup';
  return 'counting_ten';
}

function buildRoutinesShards() {
  const data = require(path.join(ROOT, 'packets_read_aloud_math_routines.js'));
  const routinesBank = require(path.join(ROOT, 'packets_math_routines.js'));
  const meta = metaOf(data);

  const routineToPrimary = Object.create(null);
  for (const def of ROUTINE_STRANDS) {
    for (const rid of def.routines) routineToPrimary[rid] = def.id;
  }

  const keyToRoutines = Object.create(null);
  const routineKeys = Object.create(null);
  for (const r of (routinesBank.routines || [])) {
    const bag = new Set();
    collectStrings(r, bag, 0);
    // Also collect generated fresh-practice prompts across sample seeds if available
    if (typeof routinesBank.generateFreshPractice === 'function') {
      for (let seed = 1; seed <= 4; seed++) {
        try {
          const fresh = routinesBank.generateFreshPractice(r.id, seed);
          if (fresh) collectStrings(fresh, bag, 0);
        } catch (_) {}
      }
    }
    routineKeys[r.id] = bag;
    for (const k of bag) {
      if (!keyToRoutines[k]) keyToRoutines[k] = [];
      if (keyToRoutines[k].indexOf(r.id) < 0) keyToRoutines[k].push(r.id);
    }
  }

  const shards = Object.create(null);
  for (const def of ROUTINE_STRANDS) shards[def.id] = createEmptyShard(def.id, meta);

  const keyToShard = Object.create(null);
  const allKeys = Object.keys(data.clips || {}).sort();
  const shardSizes = Object.create(null);
  for (const def of ROUTINE_STRANDS) shardSizes[def.id] = 0;

  for (const key of allKeys) {
    let target = '';
    const rList = keyToRoutines[key];
    if (rList && rList.length) {
      target = routineToPrimary[rList[0]] || '';
    }
    if (!target) {
      // Pick heuristic strand, balancing if a bucket grows past 220 clips
      const guess = classifyRoutineFallback(key);
      if (shardSizes[guess] < 200) {
        target = guess;
      } else {
        target = ROUTINE_STRANDS.slice().sort((a, b) => shardSizes[a.id] - shardSizes[b.id])[0].id;
      }
    }
    assignClipToShard(shards[target], data, key, null);
    keyToShard[key] = target;
    shardSizes[target] += 1;
  }

  // Also ensure any spoken-only entries not in clips are assigned cleanly
  for (const key of Object.keys(data.spoken || {}).sort()) {
    if (keyToShard[key]) continue;
    const rList = keyToRoutines[key];
    const target = (rList && rList.length && routineToPrimary[rList[0]]) || classifyRoutineFallback(key);
    assignClipToShard(shards[target], data, key, null);
    keyToShard[key] = target;
  }

  // Build routineToShards so ensureForRoutine(routineId) loads every shard containing any clip for that routine
  const routineToShards = Object.create(null);
  for (const r of (routinesBank.routines || [])) {
    const primary = routineToPrimary[r.id] || ROUTINE_STRANDS[0].id;
    const set = [primary];
    for (const k of (routineKeys[r.id] || [])) {
      const sh = keyToShard[k];
      if (sh && set.indexOf(sh) < 0) set.push(sh);
    }
    routineToShards[r.id] = set;
  }

  return { shards, keyToShard, routineToShards, meta, totalClips: allKeys.length };
}

function classifySecondaryFallback(key) {
  const s = String(key || '').toLowerCase();
  if (/slope|intercept|linear|coordinate|quadrant|pythag|hypotenuse|triangle|circle|cylinder|prism|volume|surface area|area of|radius|diameter|circumference|angle|median|mean|iqr|interquartile|box plot|dot plot|scatter|probability|data|π|pi\b|Δy|delta y/.test(s)) {
    return 'geometry';
  }
  if (/equation|variable|solve|inequalit|ratio|proportion|unit rate|scale|percent|discount|tax|tip|commission|distributive|combine like|coefficient|expression|factor|binomial|quadratic|x\s*[+\-−=<>≤≥]|2x|3x|4x|5x/.test(s)) {
    return 'algebra';
  }
  return 'rational';
}

function buildSecondaryShards() {
  const data = require(path.join(ROOT, 'packets_read_aloud_math_secondary.js'));
  const secBuilder = require(path.join(ROOT, 'packet_math_secondary_builder.js'));
  const plBuilder = require(path.join(ROOT, 'packet_math_placement_builder.js'));
  const meta = metaOf(data);

  const strandAlias = {
    rational: 'rational',
    rational_ops: 'rational',
    algebra: 'algebra',
    proportions_algebra: 'algebra',
    geometry: 'geometry',
    geometry_data: 'geometry',
  };

  const keyToStrands = Object.create(null);
  const strandKeys = { rational: new Set(), algebra: new Set(), geometry: new Set() };
  const unitToStrand = Object.create(null);

  for (const u of (secBuilder.UNITS || [])) {
    const st = strandAlias[String(u.strand || '').toLowerCase()] || 'rational';
    unitToStrand[u.id] = st;
    const bag = new Set();
    collectStrings(u, bag, 0);
    // Include Form A and Form B generated lessons if available
    if (typeof secBuilder.buildLesson === 'function') {
      for (const form of ['A', 'B']) {
        try {
          const les = secBuilder.buildLesson({ unitId: u.id, form, mode: 'practice' });
          if (les) collectStrings(les, bag, 0);
        } catch (_) {}
      }
    }
    for (const k of bag) {
      strandKeys[st].add(k);
      if (!keyToStrands[k]) keyToStrands[k] = [];
      if (keyToStrands[k].indexOf(st) < 0) keyToStrands[k].push(st);
    }
  }

  for (const it of (plBuilder.PLACEMENT_ITEMS || [])) {
    const st = strandAlias[String(it.strand || '').toLowerCase()] || 'rational';
    const bag = new Set();
    collectStrings(it, bag, 0);
    for (const k of bag) {
      strandKeys[st].add(k);
      if (!keyToStrands[k]) keyToStrands[k] = [];
      if (keyToStrands[k].indexOf(st) < 0) keyToStrands[k].push(st);
    }
  }

  const shards = Object.create(null);
  for (const st of SECONDARY_STRANDS) shards[st] = createEmptyShard(st, meta);

  const keyToShard = Object.create(null);
  const allKeys = Object.keys(data.clips || {}).sort();

  for (const key of allKeys) {
    const list = keyToStrands[key];
    const target = (list && list.length) ? list[0] : classifySecondaryFallback(key);
    assignClipToShard(shards[target], data, key, cleanSecondarySpoken);
    keyToShard[key] = target;
  }

  for (const key of Object.keys(data.spoken || {}).sort()) {
    if (keyToShard[key]) continue;
    const list = keyToStrands[key];
    const target = (list && list.length) ? list[0] : classifySecondaryFallback(key);
    assignClipToShard(shards[target], data, key, cleanSecondarySpoken);
    keyToShard[key] = target;
  }

  const strandToShards = Object.create(null);
  for (const st of SECONDARY_STRANDS) {
    const set = [st];
    for (const k of strandKeys[st]) {
      const sh = keyToShard[k];
      if (sh && set.indexOf(sh) < 0) set.push(sh);
    }
    strandToShards[st] = set;
  }
  strandToShards.rational_ops = strandToShards.rational.slice();
  strandToShards.proportions_algebra = strandToShards.algebra.slice();
  strandToShards.geometry_data = strandToShards.geometry.slice();

  return { shards, keyToShard, strandToShards, unitToStrand, meta, totalClips: allKeys.length };
}

function formatShardFile(opts) {
  const { kind, clipSlot, globalVar, shardId, payload } = opts;
  return [
    '// Generated by dev-tools/shard_math_read_aloud.cjs (' + kind + ' shard: ' + shardId + ').',
    '// Strict-CSP same-origin lazy audio shard (script-src \'self\'; connect-src \'none\').',
    '(function (root) {',
    "  'use strict';",
    '  var SHARD = ' + JSON.stringify(payload) + ';',
    '  if (root) {',
    '    root.AlloPacketReadAloudClips = root.AlloPacketReadAloudClips || {};',
    '    var cur = root.AlloPacketReadAloudClips.' + clipSlot + ' || root.' + globalVar + ' || {',
    '      voice: SHARD.voice, made: SHARD.made, humanReviewed: SHARD.humanReviewed,',
    '      kbps: SHARD.kbps, loudnessRms: SHARD.loudnessRms, gaps: SHARD.gaps,',
    '      glue: Array.isArray(SHARD.glue) ? SHARD.glue.slice() : [],',
    '      modes: {}, spoken: {}, ms: {}, clips: {}, loadedShards: {}',
    '    };',
    '    cur.modes = cur.modes || {};',
    '    cur.spoken = cur.spoken || {};',
    '    cur.ms = cur.ms || {};',
    '    cur.clips = cur.clips || {};',
    '    cur.loadedShards = cur.loadedShards || {};',
    '    var k;',
    '    for (k in SHARD.modes) { if (Object.prototype.hasOwnProperty.call(SHARD.modes, k)) cur.modes[k] = SHARD.modes[k]; }',
    '    for (k in SHARD.spoken) { if (Object.prototype.hasOwnProperty.call(SHARD.spoken, k)) cur.spoken[k] = SHARD.spoken[k]; }',
    '    for (k in SHARD.ms) { if (Object.prototype.hasOwnProperty.call(SHARD.ms, k)) cur.ms[k] = SHARD.ms[k]; }',
    '    for (k in SHARD.clips) { if (Object.prototype.hasOwnProperty.call(SHARD.clips, k)) cur.clips[k] = SHARD.clips[k]; }',
    '    cur.loadedShards[SHARD.shardId] = true;',
    '    root.AlloPacketReadAloudClips.' + clipSlot + ' = cur;',
    '    root.' + globalVar + ' = cur;',
    '  }',
    "  if (typeof module === 'object' && module && module.exports) module.exports = SHARD;",
    "})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this));",
    '',
  ].join('\n');
}

function formatIndexFile(opts) {
  const { kind, clipSlot, globalVar, loaderVar, dirRel, shardList, keyToShard, groupMapName, groupMap, unitMap } = opts;
  const manifest = {
    version: 1,
    kind,
    dir: dirRel,
    shards: shardList,
    keyToShard,
  };
  manifest[groupMapName] = groupMap;
  if (unitMap) manifest.unitToStrand = unitMap;

  const groupMethod = kind === 'math_routines'
    ? [
        '  function shardsForRoutine(routineId) {',
        "    var id = String(routineId == null ? '' : routineId).trim().toLowerCase();",
        '    if (id && Object.prototype.hasOwnProperty.call(INDEX.routineToShards, id)) {',
        '      return INDEX.routineToShards[id].slice();',
        '    }',
        '    return INDEX.shards.length ? [INDEX.shards[0].id] : [];',
        '  }',
        '  function ensureForRoutine(routineId) {',
        '    var ids = shardsForRoutine(routineId);',
        '    return Promise.all(ids.map(ensureShard)).then(function () { return getStore(); });',
        '  }',
      ].join('\n')
    : [
        '  function resolveStrandId(strandOrUnit) {',
        "    var raw = String(strandOrUnit == null ? '' : strandOrUnit).trim().toLowerCase();",
        "    if (!raw) return 'rational';",
        '    if (INDEX.unitToStrand && Object.prototype.hasOwnProperty.call(INDEX.unitToStrand, raw)) return INDEX.unitToStrand[raw];',
        "    if (raw === 'rational_ops' || raw.indexOf('rat') === 0 || raw.indexOf('ms_rat') === 0) return 'rational';",
        "    if (raw === 'proportions_algebra' || raw.indexOf('alg') === 0 || raw.indexOf('prop') === 0 || raw.indexOf('ms_alg') === 0) return 'algebra';",
        "    if (raw === 'geometry_data' || raw.indexOf('geo') === 0 || raw.indexOf('ms_geo') === 0) return 'geometry';",
        '    return raw;',
        '  }',
        '  function shardsForStrand(strandOrUnit) {',
        '    var st = resolveStrandId(strandOrUnit);',
        '    if (Object.prototype.hasOwnProperty.call(INDEX.strandToShards, st)) {',
        '      return INDEX.strandToShards[st].slice();',
        '    }',
        '    return INDEX.shards.map(function (s) { return s.id; });',
        '  }',
        '  function ensureForStrand(strandOrUnit) {',
        '    var ids = shardsForStrand(strandOrUnit);',
        '    return Promise.all(ids.map(ensureShard)).then(function () { return getStore(); });',
        '  }',
      ].join('\n');

  const extraExport = kind === 'math_routines'
    ? '    shardsForRoutine: shardsForRoutine,\n    ensureForRoutine: ensureForRoutine,\n    routineToShards: INDEX.routineToShards,'
    : '    shardsForStrand: shardsForStrand,\n    ensureForStrand: ensureForStrand,\n    strandToShards: INDEX.strandToShards,\n    unitToStrand: INDEX.unitToStrand,';

  return [
    '// Generated by dev-tools/shard_math_read_aloud.cjs (lazy ' + kind + ' audio shard index).',
    '// Strict-CSP same-origin .js shard loader (connect-src \'none\' safe; zero fetch()).',
    '(function (root) {',
    "  'use strict';",
    '  var INDEX = ' + JSON.stringify(manifest) + ';',
    '  var SHARD_BY_ID = Object.create(null);',
    '  INDEX.shards.forEach(function (s) { SHARD_BY_ID[s.id] = s; });',
    '  var inflight = Object.create(null);',
    '  function keyFor(text) {',
    "    return String(text == null ? '' : text).replace(/\\s+/g, ' ').trim().replace(/[.:]$/, '').trim();",
    '  }',
    '  function getStore() {',
    '    if (!root) return null;',
    '    var s = (root.AlloPacketReadAloudClips && root.AlloPacketReadAloudClips.' + clipSlot + ') || root.' + globalVar + ' || null;',
    '    return s;',
    '  }',
    '  function shardForText(text) {',
    '    var k = keyFor(text);',
    "    if (!k) return '';",
    "    return Object.prototype.hasOwnProperty.call(INDEX.keyToShard, k) ? INDEX.keyToShard[k] : '';",
    '  }',
    '  function ensureShard(shardId) {',
    '    var desc = shardId && SHARD_BY_ID[shardId];',
    '    if (!desc) return Promise.resolve(getStore());',
    '    var cur = getStore();',
    '    if (cur && cur.loadedShards && cur.loadedShards[shardId]) return Promise.resolve(cur);',
    '    if (inflight[shardId]) return inflight[shardId];',
    '    // Node / CommonJS fallback for tests & offline build tooling',
    "    if (typeof module === 'object' && typeof require === 'function' && (typeof document === 'undefined' || !document || !document.head)) {",
    '      try {',
    "        require('./' + shardId + '.js');",
    '      } catch (_) {}',
    '      return Promise.resolve(getStore());',
    '    }',
    "    var doc = (typeof document !== 'undefined' && document) ? document : (root && root.document);",
    '    if (!doc || !doc.head) return Promise.resolve(getStore());',
    '    var p = new Promise(function (resolve) {',
    "      var existing = doc.querySelector('script[src=\"' + desc.url + '\"]');",
    '      if (existing) {',
    "        if (existing.getAttribute('data-loaded') === '1') { resolve(getStore()); return; }",
    '        existing.addEventListener(\'load\', function () { resolve(getStore()); }, { once: true });',
    '        existing.addEventListener(\'error\', function () { resolve(getStore()); }, { once: true });',
    '        return;',
    '      }',
    "      var s = doc.createElement('script');",
    '      s.src = desc.url;',
    '      s.defer = true;',
    "      s.addEventListener('load', function () { s.setAttribute('data-loaded', '1'); resolve(getStore()); }, { once: true });",
    "      s.addEventListener('error', function () { resolve(getStore()); }, { once: true });",
    '      doc.head.appendChild(s);',
    '    }).then(function (store) {',
    '      delete inflight[shardId];',
    '      return store;',
    '    });',
    '    inflight[shardId] = p;',
    '    return p;',
    '  }',
    '  function ensureForText(text) {',
    '    var sid = shardForText(text);',
    '    if (!sid) return Promise.resolve(getStore());',
    '    return ensureShard(sid);',
    '  }',
    groupMethod,
    '  function ensureAll() {',
    '    return Promise.all(INDEX.shards.map(function (s) { return ensureShard(s.id); })).then(function () { return getStore(); });',
    '  }',
    '  function lookup(text) {',
    '    var k = keyFor(text);',
    '    var store = getStore();',
    '    if (!k || !store) return null;',
    '    var clip = (store.clips && Object.prototype.hasOwnProperty.call(store.clips, k)) ? store.clips[k] : "";',
    '    var spoken = (store.spoken && Object.prototype.hasOwnProperty.call(store.spoken, k)) ? store.spoken[k] : "";',
    '    var mode = (store.modes && Object.prototype.hasOwnProperty.call(store.modes, k)) ? store.modes[k] : "";',
    '    var ms = (store.ms && Object.prototype.hasOwnProperty.call(store.ms, k)) ? store.ms[k] : 0;',
    '    if (!clip && !spoken) return null;',
    '    return { key: k, clip: clip, spoken: spoken, mode: mode, ms: ms };',
    '  }',
    '  var api = {',
    '    version: INDEX.version,',
    '    kind: INDEX.kind,',
    '    dir: INDEX.dir,',
    '    shards: INDEX.shards,',
    '    keyToShard: INDEX.keyToShard,',
    extraExport,
    '    keyFor: keyFor,',
    '    shardForText: shardForText,',
    '    ensureShard: ensureShard,',
    '    ensureForText: ensureForText,',
    '    ensureAll: ensureAll,',
    '    lookup: lookup,',
    '    getStore: getStore',
    '  };',
    '  if (root) root.' + loaderVar + ' = api;',
    "  if (typeof module === 'object' && module && module.exports) module.exports = api;",
    "})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this));",
    '',
  ].join('\n');
}

function writeOrCheckSet(spec, checkOnly) {
  const outDir = path.join(ROOT, spec.dirRel);
  if (!fs.existsSync(outDir)) {
    if (checkOnly) throw new Error('Missing shard directory: ' + spec.dirRel);
    fs.mkdirSync(outDir, { recursive: true });
  }
  const shardList = [];
  let totalShardClips = 0;
  for (const sid of spec.shardIds) {
    const payload = spec.shards[sid];
    const rel = spec.dirRel + '/' + sid + '.js';
    const abs = path.join(ROOT, rel);
    const src = formatShardFile({
      kind: spec.kind,
      clipSlot: spec.clipSlot,
      globalVar: spec.globalVar,
      shardId: sid,
      payload,
    });
    const bytes = Buffer.byteLength(src, 'utf8');
    const count = Object.keys(payload.clips).length;
    totalShardClips += count;
    shardList.push({ id: sid, url: rel, bytes, count });
    if (checkOnly) {
      if (!fs.existsSync(abs) || fs.readFileSync(abs, 'utf8') !== src) {
        throw new Error('Shard out of date: ' + rel);
      }
    } else {
      fs.writeFileSync(abs, src, 'utf8');
      console.log('Wrote ' + rel + ' (' + count + ' clips, ' + Math.round(bytes / 1024) + ' KB)');
    }
  }
  if (totalShardClips !== spec.totalClips) {
    throw new Error(spec.kind + ' clip count mismatch: sharded ' + totalShardClips + ' vs source ' + spec.totalClips);
  }
  const indexRel = spec.dirRel + '/index.js';
  const indexAbs = path.join(ROOT, indexRel);
  const indexSrc = formatIndexFile({
    kind: spec.kind,
    clipSlot: spec.clipSlot,
    globalVar: spec.globalVar,
    loaderVar: spec.loaderVar,
    dirRel: spec.dirRel,
    shardList,
    keyToShard: spec.keyToShard,
    groupMapName: spec.groupMapName,
    groupMap: spec.groupMap,
    unitMap: spec.unitMap || null,
  });
  const indexBytes = Buffer.byteLength(indexSrc, 'utf8');
  if (checkOnly) {
    if (!fs.existsSync(indexAbs) || fs.readFileSync(indexAbs, 'utf8') !== indexSrc) {
      throw new Error('Shard index out of date: ' + indexRel);
    }
  } else {
    fs.writeFileSync(indexAbs, indexSrc, 'utf8');
    console.log('Wrote ' + indexRel + ' (' + shardList.length + ' shards, ' + Math.round(indexBytes / 1024) + ' KB)');
  }
  return { shardList, indexBytes, totalShardClips };
}

function main() {
  const checkOnly = process.argv.includes('--check');
  const routines = buildRoutinesShards();
  const secondary = buildSecondaryShards();

  const rOut = writeOrCheckSet({
    kind: 'math_routines',
    clipSlot: 'math_routines',
    globalVar: 'AlloPacketReadAloudMathRoutines',
    loaderVar: 'AlloPacketReadAloudMathRoutinesLoader',
    dirRel: ROUTINES_DIR_REL,
    shardIds: ROUTINE_STRANDS.map((d) => d.id),
    shards: routines.shards,
    keyToShard: routines.keyToShard,
    groupMapName: 'routineToShards',
    groupMap: routines.routineToShards,
    totalClips: routines.totalClips,
  }, checkOnly);

  const sOut = writeOrCheckSet({
    kind: 'math_secondary',
    clipSlot: 'math_secondary',
    globalVar: 'AlloPacketReadAloudMathSecondary',
    loaderVar: 'AlloPacketReadAloudMathSecondaryLoader',
    dirRel: SECONDARY_DIR_REL,
    shardIds: SECONDARY_STRANDS,
    shards: secondary.shards,
    keyToShard: secondary.keyToShard,
    groupMapName: 'strandToShards',
    groupMap: secondary.strandToShards,
    unitMap: secondary.unitToStrand,
    totalClips: secondary.totalClips,
  }, checkOnly);

  if (checkOnly) {
    console.log('Verified math audio shards: routines=' + rOut.totalShardClips + ' clips (6 shards), secondary=' + sOut.totalShardClips + ' clips (3 shards).');
  }
}

if (require.main === module) {
  main();
}

module.exports = {
  ROUTINES_DIR_REL,
  SECONDARY_DIR_REL,
  ROUTINE_STRANDS,
  SECONDARY_STRANDS,
  readAloudClipKey,
  cleanSecondarySpoken,
  buildRoutinesShards,
  buildSecondaryShards,
};
