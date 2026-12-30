#!/usr/bin/env node
// Derive ui_strings_core.js and ui_strings_stem.js from ui_strings.js (2026-11-17).
//
// ui_strings.js stays the single, full source of truth (tests, dev-tools and old app
// shells read it). The app boots from the core file (everything except `stem`, plus the
// stem keys that code outside the STEM tools reads) and loads the stem file only when
// STEAM Lab is used. The `stem` section is ~80% of ui_strings.js.
//
//   node dev-tools/build_ui_strings_split.cjs           write both files if they changed
//   node dev-tools/build_ui_strings_split.cjs --check   exit 1 if either file is stale
//
// Core keeps every `stem.*` literal found in code outside stem_lab/stem_tool_*.js (the
// STEAM Lab hub, root modules, SEL Hub). A literal ending in "." (a dynamic prefix such
// as 'stem.tools_menu.' + id) keeps that whole subtree.
'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const SOURCE = path.join(ROOT, 'ui_strings.js');
const CORE = path.join(ROOT, 'ui_strings_core.js');
const STEM = path.join(ROOT, 'ui_strings_stem.js');

function readerFiles(root = ROOT) {
  const files = [];
  for (const name of fs.readdirSync(root)) {
    // Root stem_tool_*.js and explain_integrity_source_preview.js are stale copies the app never loads.
    if (!name.endsWith('.js') || /^ui_strings/.test(name) || /^stem_tool_/.test(name) || name === 'explain_integrity_source_preview.js') continue;
    const full = path.join(root, name);
    if (fs.statSync(full).isFile()) files.push(full);
  }
  const hub = path.join(root, 'stem_lab', 'stem_lab_module.js');
  if (fs.existsSync(hub)) files.push(hub);
  const sel = path.join(root, 'sel_hub');
  if (fs.existsSync(sel)) for (const name of fs.readdirSync(sel)) if (name.endsWith('.js')) files.push(path.join(sel, name));
  return files;
}

function stemLiterals(files) {
  const exact = new Set(), prefixes = new Set();
  const re = /['"`](stem\.[A-Za-z0-9_.$-]*)['"`]/g;
  for (const file of files) {
    const text = fs.readFileSync(file, 'utf8');
    if (text.indexOf('stem.') < 0) continue;
    let m;
    while ((m = re.exec(text))) {
      const key = m[1];
      if (key.endsWith('.')) prefixes.add(key.slice(0, -1));
      else exact.add(key);
    }
    // `stem.section.${id}` keeps the whole section.
    const templ = /`(stem\.[A-Za-z0-9_.]*?)\.?\$\{/g;
    while ((m = templ.exec(text))) if (m[1] !== 'stem') prefixes.add(m[1]);
  }
  return { exact, prefixes };
}

const getPath = (obj, parts) => parts.reduce((cur, part) => (cur && typeof cur === 'object' ? cur[part] : undefined), obj);
function setPath(obj, parts, value) {
  let cur = obj;
  for (let i = 0; i < parts.length - 1; i++) {
    if (!cur[parts[i]] || typeof cur[parts[i]] !== 'object') cur[parts[i]] = {};
    cur = cur[parts[i]];
  }
  cur[parts[parts.length - 1]] = value;
}

const STUDIO_STRING_SECTIONS = new Set([
  'sel', 'lesson_board', 'educator_evaluation', 'word_sounds', 'pdf_audit',
  'behavior_lens', 'about', 'export_preview', 'adventure', 'test_prep',
  'report_writer', 'tour', 'cmd', 'math_fluency', 'humanities', 'studio',
  'lingua', 'story_forge', 'memory_palace', 'connected_escape', 'concept_quest',
  'chat_guide', 'bot_events', 'allohaven', 'reading_library', 'symbol_studio',
  'dynamic_assessment', 'school_rewards', 'walkthrough', 'communications_studio',
  'seating_chart', 'leadership_hub', 'maine_sld', 'admin_hub', 'video_studio',
  'whiteboard', 'music_studio', 'timeline_studio', 'research_hub', 'brand_profile',
  'mtss', 'sped_timelines', 'dispro', 'meeting_docs', 'family_announcements',
  'udl_walkthrough', 'diagnosis_eligibility', 'poet_tree', 'lit_lab', 'open_groove',
  'remediation', 'accessibility_lab', 'audit_remediator', 'cinematic_studio',
  'community_catalog', 'own_sources', 'unit_path', 'mind_map', 'pd',
  'alignment_report', 'lesson_plan',
  // Additional lazy-loaded studio, admin, and specialist namespaces moved out of cold-boot
  'maineSldPractice', 'schoolrewards', 'adminhub', 'comms', 'meetdocs', 'udlwalk',
  'research_hub_ed', 'baking', 'arccity', 'spedtl', 'famann', 'bl', 'catalog',
  'memory_aid', 'engineering', 'scientific', 'word_practice', 'class_analytics',
  'lesson_script', 'throughline', 'pictionary', 'anchor_chart', 'audit_report',
  'doc_pipeline', 'concept_space', 'organizer_reflection', 'applied_challenge',
  'storyforge_updates', 'fix_it_desk', 'standards_finder', 'learning_web_explorer',
  'volume_builder', 'alignment_graph', 'ptour', 'cg3d', 'syllable_prep',
  'video_library', 'bingo', 'live_aac', 'a11y_lab', 'persona', 'escape_room',
  'note_taking', 'dbq', 'math_create', 'fluency', 'arcade', 'matching',
  'flashcards', 'studio_sharing', 'audit', 'table_chart', 'image_editor',
  'udl_chat', 'lesson_import', 'probes', 'note_insights', 'notebook',
]);
const STUDIO_STRING_PREFIXES = [
  'sel_', 'lesson_board_', 'educator_eval', 'pdf_audit_', 'behavior_lens_',
  'report_writer_', 'test_prep_', 'allohaven_', 'story_forge_', 'lingua_',
  'reading_library_', 'readinglib_', 'catalog_', 'symbol_studio_', 'dynamic_assess',
  'school_rewards_', 'walkthrough_', 'seating_chart_', 'maine_sld_', 'video_studio_',
  'remediation_',
];
const isStudioSectionKey = (k) => STUDIO_STRING_SECTIONS.has(k) || STUDIO_STRING_PREFIXES.some((p) => k.startsWith(p));

function resolveToolShard(toolKey, shardIndex, aliasShards, io) {
  if (shardIndex && shardIndex.tools && Object.prototype.hasOwnProperty.call(shardIndex.tools, toolKey)) {
    return io.shardIndexForTool(toolKey, shardIndex);
  }
  const norm = String(toolKey || '').trim().toLowerCase().replace(/[^a-z0-9]/g, '');
  if (norm && aliasShards.has(norm)) return aliasShards.get(norm);
  return io.shardIndexForTool(toolKey, shardIndex);
}

function derive(sourceText, files = readerFiles(), { root = ROOT } = {}) {
  const strings = JSON.parse(sourceText);
  if (!strings || typeof strings !== 'object' || !strings.stem || typeof strings.stem !== 'object') {
    throw new Error('ui_strings.js has no stem section');
  }
  const { exact, prefixes } = stemLiterals(files);
  const shared = {};
  // Walk the literal keys in a stable order so the output is deterministic.
  for (const key of [...exact, ...prefixes].sort()) {
    const parts = key.split('.');
    const value = getPath(strings, parts);
    if (value !== undefined) setPath(shared, parts.slice(1), value);
  }
  // Keep the source order: rebuild `stem` for core with only the shared keys.
  const core = {};
  for (const [top, value] of Object.entries(strings)) {
    if (top !== 'stem') core[top] = value;
    else if (Object.keys(shared).length) core.stem = orderLike(value, shared);
  }
  const boot = {};
  const studios = {};
  for (const [top, value] of Object.entries(core)) {
    if (isStudioSectionKey(top)) studios[top] = value;
    else boot[top] = value;
  }
  const io = require('./i18n/lang_pack_io.cjs');
  const shardIndex = io.readShardIndex(path.join(root, 'lang')) || io.computeShardIndex(strings);
  const aliasShards = new Map();
  if (shardIndex && shardIndex.tools && typeof shardIndex.tools === 'object') {
    for (const [k, v] of Object.entries(shardIndex.tools)) {
      const n = Number(v);
      const norm = String(k || '').trim().toLowerCase().replace(/[^a-z0-9]/g, '');
      if (norm && Number.isInteger(n) && n >= 1 && n <= shardIndex.shardCount && !aliasShards.has(norm)) {
        aliasShards.set(norm, n);
      }
    }
  }
  const stemShards = {};
  for (const shardName of shardIndex.shards) stemShards[shardName] = { stem: {} };
  for (const toolKey of Object.keys(strings.stem)) {
    const idx = resolveToolShard(toolKey, shardIndex, aliasShards, io);
    stemShards[`p${idx}`].stem[toolKey] = strings.stem[toolKey];
  }
  const stemShardTexts = {};
  for (const [shardName, shardObj] of Object.entries(stemShards)) {
    stemShardTexts[shardName] = JSON.stringify(shardObj) + '\n';
  }
  return {
    core: JSON.stringify(core, null, 2) + '\n',
    boot: JSON.stringify(boot) + '\n',
    studios: JSON.stringify(studios) + '\n',
    stem: JSON.stringify({ stem: strings.stem }) + '\n',
    stemShards: stemShardTexts,
    shardCount: shardIndex.shardCount,
    sharedKeys: exact.size,
    sharedPrefixes: prefixes.size,
  };
}

// Order `subset` like `full` (both objects), recursively.
function orderLike(full, subset) {
  if (!subset || typeof subset !== 'object' || Array.isArray(subset)) return subset;
  const out = {};
  for (const key of Object.keys(full)) if (Object.prototype.hasOwnProperty.call(subset, key)) out[key] = orderLike(full[key], subset[key]);
  return out;
}

function run({ check = false, root = ROOT } = {}) {
  const sourcePath = path.join(root, 'ui_strings.js');
  const corePath = path.join(root, 'ui_strings_core.js');
  const bootPath = path.join(root, 'ui_strings_boot.js');
  const studiosPath = path.join(root, 'ui_strings_studios.js');
  const stemPath = path.join(root, 'ui_strings_stem.js');
  if (!fs.existsSync(sourcePath)) { console.log('ui_strings split: no ui_strings.js, skipped'); return 0; }
  const out = derive(fs.readFileSync(sourcePath, 'utf8'), readerFiles(root), { root });
  const pairs = [
    [corePath, out.core],
    [bootPath, out.boot],
    [studiosPath, out.studios],
    [stemPath, out.stem],
    ...Object.entries(out.stemShards).map(([shardName, text]) => [path.join(root, `ui_strings_stem.${shardName}.js`), text]),
  ];
  const stale = pairs.filter(([file, text]) => !fs.existsSync(file) || fs.readFileSync(file, 'utf8') !== text);
  if (check) {
    if (stale.length) {
      console.error('ui_strings split is stale: ' + stale.map(([f]) => path.basename(f)).join(', ') + '. Run: node dev-tools/build_ui_strings_split.cjs');
      return 1;
    }
    console.log(`ui_strings split is current (boot + studios + core + stem + ${out.shardCount} stem shards)`);
    return 0;
  }
  for (const [file, text] of stale) {
    const tmp = file + '.split-' + process.pid + '.tmp';
    fs.writeFileSync(tmp, text, 'utf8');
    fs.renameSync(tmp, file);
  }
  const wrote = stale.map(([f]) => path.basename(f));
  console.log(`ui_strings split: boot ${(Buffer.byteLength(out.boot) / 1048576).toFixed(2)} MB, studios ${(Buffer.byteLength(out.studios) / 1048576).toFixed(2)} MB, core ${(Buffer.byteLength(out.core) / 1048576).toFixed(2)} MB (${out.sharedKeys} shared stem keys), stem ${(Buffer.byteLength(out.stem) / 1048576).toFixed(2)} MB (${out.shardCount} shards); ${wrote.length ? 'wrote ' + wrote.length + ' file(s)' : 'unchanged'}`);
  return { code: 0, wrote };
}

module.exports = { derive, readerFiles, stemLiterals, run };
if (require.main === module) {
  const res = run({ check: process.argv.includes('--check') });
  process.exitCode = typeof res === 'number' ? res : (res && res.code) || 0;
}
