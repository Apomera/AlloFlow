#!/usr/bin/env node
// build_tool_index.cjs — build the STEM tool CAPABILITY INDEX.
//
// WHY THIS EXISTS
//   Two consumers need to know what tools can DO, and neither could:
//
//   1. STEM Lab search indexed only the catalog TILE blurb, so features that
//      live inside a tool were unfindable ("periodic table" returned nothing
//      while a 118-element table shipped inside Molecule Builder).
//   2. The lesson-plan prompt (prompts_library) asks the model to recommend
//      STEM tools, but was handed only {id, name, subjects, tags} — names,
//      not capabilities — and 39% of `subjects` fell through to a generic
//      'STEM' because the map covered 5 of the 16 category values in use.
//
//   Worse, that registry is populated by registerTool, which only runs once
//   the STEM plugins load ON DEMAND. A teacher who never opened the STEM Lab
//   generated lesson plans against an EMPTY tool list and simply got no
//   recommendations, silently.
//
// THE CONTRACT
//   This index is deliberately SMALL and derived, never authored. One record
//   per tool, built from the tool's own registerTool config. Tool SOURCE never
//   enters it (a single tool file can exceed 2 MB); only its self-description
//   and a keyword distillation do. That bound is what makes it safe to put in
//   front of a model.
//
// USAGE
//   node dev-tools/build_tool_index.cjs           # write tool_index.json
//   node dev-tools/build_tool_index.cjs --check   # verify freshness, no write
'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const STEM_DIR = path.join(ROOT, 'stem_lab');
const CATALOG = path.join(STEM_DIR, 'stem_lab_module.js');
const OUT = path.join(ROOT, 'tool_index.json');
const MIRROR = path.join(ROOT, 'desktop/web-app/public/tool_index.json');
const CHECK_ONLY = process.argv.includes('--check');

// These tools retain a hidden StemLab registration only so old saved links can
// resolve. Their discoverable home is outside STEM, so the STEM capability
// index must not surface them in search or model routing.
const NON_STEM_INDEX_IDS = new Set([
  'diagnosisEligibility',
  // Not a tool: Tool Forge's starter SKELETON is a string literal containing
  // `registerTool('myTool', …` with template text ("One line on what students
  // actually do here"), and the harvest read it as a real registration. It was
  // published on the promo directory and given a /my-tool deep link.
  'myTool',
]);

// Caps keep the artifact bounded no matter how verbose a tool becomes.
const MAX_DESC = 320;      // chars of self-description per tool
const MAX_KEYWORDS = 26;   // distilled, rarity-ranked terms per tool
const MAX_TOPICS = 14;     // in-tool content headings per tool

// Content-label harvest. A tool's self-description covers what it is; the
// headings INSIDE it cover what it teaches — which is where the previously
// unfindable terms lived ("attachment", "manifestation determination",
// "work rights & disclosure" are card titles, not desc text). Tools label
// content with `title:` or `name:` depending on vintage, so take both.
// Still bounded and still never source: headings only, capped, deduped.
const TOPIC_RE = /\b(?:title|name):\s*(['"])((?:\\.|(?!\1)[^\\])*)\1/g;
// Second source, and a big one: user-visible strings living as i18n FALLBACKS,
// e.g. __alloT('stem.parentingLab.m2_title', 'M2 — Attachment: the theory vs.
// the brand'). Module titles and section headers are routinely written this
// way, so a title:/name:-only harvest missed them — "attachment" was absent
// from the entire corpus until this was added.
const T_FALLBACK_RE = /\b(?:__alloT|t)\(\s*['"][\w.]+['"]\s*,\s*(['"])((?:\\.|(?!\1)[^\\])*)\1/g;
const TOPIC_SKIP = /^(?:https?:|#|[\d\s.,:%$-]+$)|^(?:ok|yes|no|next|back|done|close|start|stop|save|reset|undo|cancel|submit|continue|new|edit|delete|add|remove)$/i;

// Words that carry no routing signal.
const STOP = new Set(('the a an and or of for with to in on at by from as is are be your you их this that these those '
  + 'their there here what when how why who which while into onto out up down over under more most less least '
  + 'can could will would should may might must do does did done using use used it its can also both each every '
  + 'other than then them they we our us not no yes if but so such via per about across after before again '
  + 'real really very just only even much many one two three four five new full best good great learn learns '
  + 'learning explore explores exploring build builds building make makes making see sees seeing get gets '
  + 'practice practices student students teacher teachers class classroom tool tools lab labs interactive').split(/\s+/));

function firstMatch(src, re, fallback) {
  const m = src.match(re);
  return m ? m[1] : fallback;
}

// Pull the registerTool config head for one tool without executing anything.
function extractTools(file, src) {
  const out = [];
  // Two registration shapes exist. Nearly every tool passes the config inline
  // (`registerTool('id', { ... })`); stem_tool_fractions.js builds it first
  // (`var fracPlugin = { ... }`) and registers that one object under two ids,
  // 'fractionViz' and its legacy alias 'fractions'. Until 2026-09-10 only the
  // inline shape was matched, so Fraction Lab had no index row, no lesson-plan
  // recommendation and no /fraction-lab deep link. A named config is resolved
  // to its declaration; the same object registered twice yields one record,
  // under the first id, because the index is one record per TOOL.
  // 2026-11-29: two more shapes went unmatched, so a rebuild would have dropped both tools from
  // the index: microbiology reaches the registry through an alias of window
  // (`_mbWin.StemLab.registerTool`), and roadReady passes its config through a wrapper
  // (`registerTool('roadReady', rrWithDir({ ... }))`). Any object may now hold StemLab, and one
  // wrapper call around the config is looked through.
  const re = /\b[A-Za-z_$][\w$]*\.StemLab\.registerTool\s*\(\s*['"]([A-Za-z0-9_$]+)['"]\s*,\s*(?:[A-Za-z_$][\w$]*\s*\(\s*)?(\{|[A-Za-z_$][A-Za-z0-9_$]*)/g;
  const seenConfig = new Set();
  let m;
  while ((m = re.exec(src)) !== null) {
    const id = m[1];
    // Tool Forge ships sample plugins as SOURCE TEXT inside double-quoted string
    // literals ('safeDemo' in a bench preset, 'myTool' in the starter skeleton).
    // A match whose own line has an odd number of unescaped double quotes before
    // it sits inside such a string; it is example code, not a registration.
    const lineHead = src.slice(src.lastIndexOf('\n', m.index) + 1, m.index);
    if (((lineHead.match(/(?<!\\)"/g) || []).length) % 2 === 1) continue;
    let headAt = m.index;
    if (m[2] !== '{') {
      if (seenConfig.has(m[2])) continue;
      seenConfig.add(m[2]);
      const decl = src.match(new RegExp('\\b(?:var|let|const)\\s+' + m[2].replace(/\$/g, '\\$') + '\\s*=\\s*\\{'));
      if (!decl) continue; // not a literal we can read without executing
      headAt = decl.index;
    }
    // The config head is enough: icon/label/desc/color/category/questHooks all
    // precede render() by convention in every tool in this repo.
    const seg = src.slice(headAt, headAt + 6000);
    // Two spellings are in use. Most tools register `label:` + `desc:`; a sizeable
    // minority register `name:` + `description:` (roadReady, firstResponse, lifeSkills,
    // petsLab and twelve others). Reading only the first spelling harvested an EMPTY
    // description for sixteen tools that describe themselves perfectly well, which in turn
    // suppressed their landing page as "too thin to publish" — so the tools least visible
    // in search were the ones whose authors had picked the other key. Prefer `desc:` when
    // both appear, since that is the documented one.
    const label = firstMatch(seg, /\blabel:\s*['"]((?:\\.|[^'"\\])*)['"]/, null)
      ?? firstMatch(seg, /\bname:\s*['"]((?:\\.|[^'"\\])*)['"]/, id);
    const dm = seg.match(/\bdesc:\s*(['"])((?:\\.|(?!\1)[\s\S])*)\1/)
      || seg.match(/\bdescription:\s*(['"])((?:\\.|(?!\1)[\s\S])*)\1/);
    const description = dm ? dm[2] : '';
    const category = firstMatch(seg, /\bcategory:\s*['"]([a-z]+)['"]/, '');
    // Quest-hook labels describe capabilities in plain language — cheap signal.
    // The first `label:` is the TOOL's own label and is dropped, but only when the tool
    // actually used that key; a `name:`-style tool's first `label:` is already a quest.
    const usesLabelKey = /\blabel:\s*['"]/.test(seg.slice(0, (seg.match(/\bname:\s*['"]/) || { index: seg.length }).index));
    const quests = [...seg.matchAll(/\blabel:\s*['"]((?:\\.|[^'"\\])*)['"]/g)]
      .map((q) => q[1]).slice(usesLabelKey ? 1 : 0, usesLabelKey ? 5 : 4);
    out.push({ id, label, description, category, quests, file: path.basename(file) });
  }
  return out;
}

function decode(s) {
  return String(s || '')
    .replace(/\\u([0-9a-fA-F]{4})/g, (_, h) => String.fromCharCode(parseInt(h, 16)))
    .replace(/\\'/g, "'").replace(/\\"/g, '"').replace(/\\n/g, ' ')
    .replace(/\s+/g, ' ').trim();
}

function keywordsFrom(text) {
  const seen = new Set();
  const out = [];
  for (const w of String(text).toLowerCase().match(/[a-z][a-z0-9-]{3,}/g) || []) {
    if (STOP.has(w) || seen.has(w)) continue;
    seen.add(w);
    out.push(w);
    if (out.length >= MAX_KEYWORDS) break;
  }
  return out;
}

// Resolve a dotted ui_strings key ('stem.tools_menu.physics_chemistry') to its English string.
// ui_strings.js is strict JSON, so it is read and parsed rather than evaluated.
let _uiStrings = null;
function uiString(key) {
  if (!_uiStrings) {
    try { _uiStrings = JSON.parse(fs.readFileSync(path.join(ROOT, 'ui_strings.js'), 'utf8')); }
    catch (e) { _uiStrings = {}; }
  }
  let node = _uiStrings;
  for (const part of String(key).split('.')) {
    if (!node || typeof node !== 'object') return null;
    node = node[part];
  }
  return typeof node === 'string' && node.trim() ? node : null;
}

// The catalog carries the human-facing section a tool sits in, plus any
// hand-written search aliases. Both are useful routing signal.
// Read a tile's human-facing label, whichever of the three label forms it uses. Returns null when
// the tile has no label at all, so callers can fall back rather than publish an empty name.
function tileLabel(text) {
  // Both quote styles: a name containing an apostrophe is written double-quoted
  // (label: "RoadReady: Driver's Ed"), and a single-quote-only matcher fell through to the raw id.
  const literal = text.match(/label:\s*(['"])((?:\\.|(?!\1)[^\\])*)\1/);
  if (literal) return decode(literal[2]);
  const withFallback = text.match(/label:\s*t\(\s*'[^']+'\s*,\s*(['"])((?:\\.|(?!\1)[^\\])*)\1/);
  if (withFallback) return decode(withFallback[2]);
  const keyOnly = text.match(/label:\s*t\(\s*'([^']+)'\s*\)/);
  const resolved = keyOnly ? uiString(keyOnly[1]) : null;
  return resolved ? decode(resolved) : null;
}

function readCatalogContext() {
  const src = fs.readFileSync(CATALOG, 'utf8');
  const sections = {};   // toolId -> section label
  const labels = {};     // toolId -> human-facing tool name
  let current = '';
  const tileRe = /\{[^{}]*?\bid:\s*'([A-Za-z0-9_$]+)'[^{}]*?\}/g;
  // Walk the array in order, tracking the most recent category header.
  const arrStart = src.search(/^[ \t]*(?:var|let|const)\s+_allStemTools\s*=\s*\[/m);
  const region = arrStart >= 0 ? src.slice(arrStart) : src;
  // Window must exceed the longest tile desc, or long-desc tiles (the Law
  // Navigator, PaperTrail) never reach their `ready: true` and lose their
  // section. 400 was too small; descs here run past 600 chars.
  // The id class must accept ANY quoted id, not just identifier characters. `_cat_Physics&Chemistry`
  // carries an ampersand, so an [A-Za-z0-9_$]+ class failed to match that row at all — the header
  // was skipped silently and all six of its tools (molecule, wave, magnetism, titrationLab,
  // nuclearLab, opticsLab) inherited the preceding "Earth & Space Science" heading.
  const rowRe = /id:\s*'([^']+)'[\s\S]{0,1500}?(?:category:\s*true|ready:\s*true)/g;
  let r;
  while ((r = rowRe.exec(region)) !== null) {
    const id = r[1];
    const isHeader = /category:\s*true/.test(r[0]);
    if (isHeader) {
      // Three label forms appear on category headers, and all three must resolve or the header
      // silently keeps the PREVIOUS category — which is worse than blank, because every tool under
      // it is then filed under someone else's heading.
      //   'Geometry & Measurement'                      a plain literal
      //   t('stem.tools_menu.arts_music', 'Arts & Music') a key WITH an English fallback
      //   t('stem.tools_menu.physics_chemistry')          a key with NO fallback  <-- was unhandled
      // Measured 2026-09-03 before this fix: the first two headers (Math Fundamentals, Advanced
      // Math) use the bare form, so their 20 tools carried section ''; Physics & Chemistry uses it
      // too, so molecule, wave, magnetism, titrationLab, nuclearLab and opticsLab were all filed
      // under "Earth & Space Science". `section` feeds the search `_terms`, so those tools were
      // matchable on the wrong branch of science and the math tools on no branch at all.
      const keyOnly = r[0].match(/label:\s*t\(\s*'([^']+)'\s*\)/);
      const label = tileLabel(r[0]);
      if (!label && keyOnly) {
        throw new Error('Category header ' + id + ' uses t(' + JSON.stringify(keyOnly[1])
          + ') and ui_strings.js has no such key, so its section cannot be resolved. Add the key, '
          + 'or give the header an English fallback: t(key, \'English\').');
      }
      current = label ? String(label).replace(/^[^\w]+/, '').trim() : current;
    } else if (!id.startsWith('_cat_')) {
      sections[id] = current;
      // First wins: the catalog array is walked before any later array that reuses an id, so the
      // first label seen is the catalog tile's name rather than a mission or quest title.
      const own = tileLabel(r[0]);
      if (own && !labels[id]) labels[id] = own;
    }
  }
  const aliases = {};
  const aliasBlock = src.slice(src.indexOf('var _searchAliasMap = {'), src.indexOf('function _normalizeToolSearchText'));
  for (const a of aliasBlock.matchAll(/^\s+([A-Za-z][A-Za-z0-9_$]*):\s*'([^']*)'/gm)) aliases[a[1]] = a[2];
  return { sections, labels, aliases };
}

const { sections, labels: catalogLabels, aliases } = readCatalogContext();

const records = [];
for (const f of fs.readdirSync(STEM_DIR)) {
  if (!/^stem_tool_.*\.js$/.test(f) || f.endsWith('.bak')) continue;
  const p = path.join(STEM_DIR, f);
  const src = fs.readFileSync(p, 'utf8');
  // Harvest content headings once per FILE, then attach to the tool(s) it
  // registers (nearly always one). Longest-first so specific headings like
  // "Attachment: the theory vs. the brand" win the cap over generic ones.
  const topicSeen = new Set();
  const fileTopics = [];
  for (const tm of [...src.matchAll(TOPIC_RE), ...src.matchAll(T_FALLBACK_RE)]) {
    const raw = decode(tm[2]);
    if (raw.length < 6 || raw.length > 70) continue;
    if (TOPIC_SKIP.test(raw)) continue;
    if (!/[A-Za-z]{3}/.test(raw)) continue;
    const key = raw.toLowerCase();
    if (topicSeen.has(key)) continue;
    topicSeen.add(key);
    fileTopics.push(raw);
  }
  // Keep SOURCE order (curriculum order) for the displayed sample, but feed
  // EVERY heading into keyword extraction below. Sorting longest-first was a
  // mistake: it spent the cap on verbose headings and dropped exactly the
  // distinctive ones ("Attachment: the theory vs. the brand" lost its slot).
  const topics = fileTopics.slice(0, MAX_TOPICS);
  const allHeadings = fileTopics.join(' ');
  for (const t of extractTools(p, src)) {
    if (NON_STEM_INDEX_IDS.has(t.id)) continue;
    t.topics = topics;
    t.allHeadings = allHeadings;
    const description = decode(t.description).slice(0, MAX_DESC);
    // The catalog tile is the authority on a tool's NAME: it is what the STEM Lab renders and what
    // a teacher recognises. The per-file guess below it takes the first `label:` in the config head,
    // which lands on a quest hook when the tool declares questHooks first (appLab read "Generate
    // your first app", geologyExplorer "Identify 5 different rocks") and falls through to the raw id
    // when the head has no label at all ("codingPlayground", "petsLab"). 25 of 147 were wrong that
    // way before this fix, and those names reach both STEM search and the public tool directory.
    const label = catalogLabels[t.id] || decode(t.label);
    const section = sections[t.id] || '';
    const toolTopics = t.topics || [];
    records.push({
      id: t.id,
      label: label,
      section: section,
      // The tool's OWN description — the thing neither consumer could see.
      desc: description,
      // Headings from inside the tool: what it actually teaches.
      topics: toolTopics,
      // Filled in the rarity pass below (needs corpus-wide counts).
      keywords: [],
      _terms: [description, t.quests.map(decode).join(' '), aliases[t.id] || '', section, t.allHeadings || ''].join(' ')
    });
  }
}
// ── Rarity pass ──────────────────────────────────────────────────────────
// Keywords are bounded, so WHICH ones survive decides whether a search finds
// a tool. Taking the first N words gave every tool "practice, student, learn".
// Score each term by how RARE it is across the corpus: a term in one tool
// ("manifestation", "attachment", "titration") identifies it; a term in
// eighty tools does not. Bounded output, maximal discrimination.
const docFreq = Object.create(null);
for (const r of records) {
  for (const w of new Set(String(r._terms).toLowerCase().match(/[a-z][a-z0-9-]{3,}/g) || [])) {
    docFreq[w] = (docFreq[w] || 0) + 1;
  }
}
const N = records.length;
for (const r of records) {
  const counts = Object.create(null);
  for (const w of String(r._terms).toLowerCase().match(/[a-z][a-z0-9-]{3,}/g) || []) {
    if (STOP.has(w)) continue;
    counts[w] = (counts[w] || 0) + 1;
  }
  r.keywords = Object.keys(counts)
    // Terms in more than a third of all tools carry no routing signal.
    .filter((w) => docFreq[w] <= Math.max(2, Math.floor(N / 3)))
    .map((w) => ({ w: w, score: (1 + Math.log(counts[w])) * Math.log(N / docFreq[w]) }))
    .sort((a, b) => b.score - a.score || a.w.localeCompare(b.w))
    .slice(0, MAX_KEYWORDS)
    .map((x) => x.w);
  delete r._terms;
}
records.sort((a, b) => a.id.localeCompare(b.id));

const payload = {
  version: 1,
  generated: new Date().toISOString().slice(0, 10),
  count: records.length,
  note: 'Derived from each discoverable STEM tool\'s own registerTool config by dev-tools/build_tool_index.cjs. Never hand-edit; never add tool source.',
  tools: records
};
const json = JSON.stringify(payload);

if (CHECK_ONLY) {
  if (!fs.existsSync(OUT)) { console.error('tool_index.json missing — run without --check'); process.exit(1); }
  const cur = JSON.parse(fs.readFileSync(OUT, 'utf8'));
  const curIds = new Set(cur.tools.map((t) => t.id));
  const newIds = records.map((t) => t.id).filter((id) => !curIds.has(id));
  const goneIds = [...curIds].filter((id) => !records.some((t) => t.id === id));
  if (newIds.length || goneIds.length) {
    if (newIds.length) console.error('  tools missing from the index: ' + newIds.join(', '));
    if (goneIds.length) console.error('  stale entries in the index: ' + goneIds.join(', '));
    console.error('tool_index.json is stale — run: node dev-tools/build_tool_index.cjs');
    process.exit(1);
  }
  console.log('tool_index.json current: ' + cur.tools.length + ' tools.');
  process.exit(0);
}

fs.writeFileSync(OUT, json, 'utf8');
try { fs.writeFileSync(MIRROR, json, 'utf8'); } catch (_) {}
const withDesc = records.filter((t) => t.desc.length > 40).length;
console.log('tool_index.json: ' + records.length + ' tools, ' + Math.round(json.length / 1024) + ' KB');
console.log('  with a real self-description: ' + withDesc + '/' + records.length);
console.log('  avg keywords: ' + Math.round(records.reduce((n, t) => n + t.keywords.length, 0) / records.length));
console.log('  mirrored to desktop/web-app/public/tool_index.json');
