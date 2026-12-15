#!/usr/bin/env node
// check_staleness_delta.cjs — POINT-OF-EDIT staleness detection.
//
// check_lang_staleness.cjs answers "what is stale RIGHT NOW, in total?" — it compares
// live English against the blessed baseline. That is the right cumulative accounting,
// but by the time it fires (verify:gate, at deploy) the English edit that caused the
// drift is already several commits back, and the symptom shows up as a "localization
// regression": a pack string that quietly describes the OLD wording.
//
// This tool answers the other question, at the moment it is cheapest to answer:
//     "The English strings I am about to commit — which packs do they make stale?"
//
// It diffs the English source files (ui_strings.js + help_strings.js) between a git
// ref and the version being committed, and for every key whose English WORDING moved
// it reports exactly which packs already hold a real (non-passthrough) translation and
// will therefore go stale. Renames/rewords are the whole failure class; pure additions
// are gap-report territory and are counted separately, not flagged.
//
// USAGE
//   node dev-tools/i18n/check_staleness_delta.cjs                 # staged (index) vs HEAD  — hook mode
//   node dev-tools/i18n/check_staleness_delta.cjs --worktree      # working tree vs HEAD
//   node dev-tools/i18n/check_staleness_delta.cjs --base <ref>    # ... vs an arbitrary ref (e.g. a release tag)
//   node dev-tools/i18n/check_staleness_delta.cjs --gate          # exit 1 on ANY reword that strands a translation
//   node dev-tools/i18n/check_staleness_delta.cjs --quiet         # one-line summary
//
// Guarded namespaces (the same list check_lang_staleness.cjs hard-gates on) ALWAYS exit 1:
// there a stale pack value overrides a product rename on a visible surface.
//
// A pack counts as up to date for a reworded key in two ways (base HEAD, core keys only):
//   1. its translation changed in this commit and the key is blessed in the baseline; or
//   2. lang_pack_review_baseline.json records a review of exactly that translation against
//      exactly the new English (record_pack_translation_review.cjs). This is the pack that
//      already said the right thing and was correctly left alone. The record must be in
//      the commit, and the reviewed value must be the one being committed.
//
// Output: dev-tools/i18n/lang_staleness/_delta.json — { key: { english, packs: [slug,...] } },
// the same shape merge_stale_translations.cjs consumes, so a re-translation pass can
// read it directly instead of re-deriving the worklist.
'use strict';
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const L = require('./lang_src_lib.cjs');

const argv = process.argv.slice(2);
const QUIET = argv.includes('--quiet');
const GATE = argv.includes('--gate');
const WORKTREE = argv.includes('--worktree');
const baseIdx = argv.indexOf('--base');
const BASE = baseIdx !== -1 ? argv[baseIdx + 1] : 'HEAD';

// Kept in sync with check_lang_staleness.cjs GUARDED — surface-name namespaces where a
// stale pack value OVERRIDES the current English instead of merely lagging it.
const GUARDED = ['sidebar', 'tools', 'glossary', 'visuals', 'universal', 'launch_pad', 'storage', 'alignment_graph', 'guided', 'hints'];

const REL_UI = 'ui_strings.js';
const REL_HELP = 'help_strings.js';
const REL_BASELINE = 'dev-tools/i18n/lang_source_baseline.json';
const REL_REVIEWS = 'dev-tools/i18n/lang_pack_review_baseline.json';

function git(args) {
  return execFileSync('git', args, { cwd: L.ROOT, encoding: 'utf8', maxBuffer: 256 * 1024 * 1024, stdio: ['ignore', 'pipe', 'pipe'] });
}

// File content as of a git ref, or null when the path does not exist there.
function showRef(ref, rel) {
  try {
    return execFileSync('git', ['show', ref + ':' + rel], { cwd: L.ROOT, encoding: 'utf8', maxBuffer: 256 * 1024 * 1024, stdio: ['ignore', 'pipe', 'ignore'] });
  } catch (_) { return null; }
}

// The version being committed: the staged blob by default, the working tree with --worktree.
// Falls back to the working tree when nothing is staged for that path, so the tool is still
// useful when run ad hoc, mid-edit, against an empty index.
function loadWorktree(rel) {
  const abs = path.join(L.ROOT, rel);
  return fs.existsSync(abs) ? fs.readFileSync(abs, 'utf8') : null;
}
function loadIncoming(rel) {
  if (!WORKTREE) {
    try { return git(['show', ':0:' + rel]); } catch (_) { /* not staged - fall through */ }
  }
  return loadWorktree(rel);
}

// ui_strings.js is bare JSON despite the .js extension; help_strings.js is a JS object
// literal behind a comment header, mapped into help_mode.* (matches lang_src_lib.cjs).
function parseUi(text) {
  if (text == null) return {};
  return L.flatten(JSON.parse(text.replace(/^﻿/, '')));
}
function parseHelp(text) {
  if (text == null) return {};
  const H = new Function('return (' + text.slice(text.indexOf('{')) + ')')();
  const out = {};
  for (const [k, v] of Object.entries(H)) out['help_mode.' + k] = v;
  return out;
}
function sourceAt(loader) {
  return Object.assign({}, parseUi(loader(REL_UI)), parseHelp(loader(REL_HELP)));
}

let before, after;
try {
  before = sourceAt(rel => showRef(BASE, rel));
  after = sourceAt(rel => loadIncoming(rel));
} catch (e) {
  console.error('check_staleness_delta: could not parse the English sources (' + e.message + ').');
  console.error('  check_lang_json.cjs owns malformed-JSON errors; fix that first.');
  process.exit(1);
}

const changed = [], added = [], removed = [];
for (const k of Object.keys(after)) {
  if (!(k in before)) { added.push(k); continue; }
  if (L.hashEn(before[k]) !== L.hashEn(after[k])) changed.push(k);
}
for (const k of Object.keys(before)) if (!(k in after)) removed.push(k);

if (!changed.length) {
  if (!QUIET) {
    console.log('check_staleness_delta: no English rewording vs ' + BASE +
      ' (' + added.length + ' added, ' + removed.length + ' removed - gap-report territory).');
  }
  process.exit(0);
}

// Only now, once a reword really happened, pay the ~8s cost of loading all 62 packs.
let incomingBaseline = {};
try {
  const bTxt = WORKTREE ? loadIncoming(REL_BASELINE) : showRef(':0', REL_BASELINE);
  if (bTxt) incomingBaseline = JSON.parse(bTxt.replace(/^\uFEFF/, ''));
} catch (_) { incomingBaseline = {}; }

// Per-pack review ledger as committed: the staged blob in hook mode, so a record that is
// only on disk cannot clear a commit that does not carry it.
function parseReviews(text) {
  try {
    const parsed = text ? JSON.parse(text.replace(/^\uFEFF/, '')) : {};
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  } catch (_) { return {}; }
}
const incomingReviews = parseReviews(WORKTREE ? loadIncoming(REL_REVIEWS) : showRef(':0', REL_REVIEWS));
let diskReviews = null; // loaded only to explain a hook-mode failure

function loadCorePack(ref, slug) {
  const text = showRef(ref, 'lang/' + slug + '.js');
  if (!text) return null;
  try {
    const raw = JSON.parse(text.replace(/^\uFEFF/, ''));
    return raw && typeof raw === 'object' && !Array.isArray(raw) ? L.flatten(raw) : null;
  } catch (_) { return null; }
}

const slugs = L.getLangSlugs();
const delta = {};
let resolvedInCommit = 0, resolvedByReview = 0, reviewNotCommitted = 0;
for (const slug of slugs) {
  const pack = L.loadPack(slug);
  if (!pack) continue; // check_lang_json owns parse errors
  // Read from git only when a key needs it: each is a multi-megabyte blob per pack.
  let previous, incoming;
  const previousPack = () => (previous === undefined ? (previous = loadCorePack(BASE, slug)) : previous);
  const incomingPack = () => (incoming === undefined ? (incoming = WORKTREE ? pack : loadCorePack(':0', slug)) : incoming);
  for (const k of changed) {
    const pv = pack[k];
    if (pv === undefined) continue;                  // not translated yet -> gap report's job
    if (L.norm(pv) === L.norm(before[k])) continue;  // old English passthrough -> gap report's job
    if (L.norm(pv) === L.norm(after[k])) continue;   // new English passthrough -> gap report's job
    // Count a first or revised translation only with the matching English baseline.
    // The hook must see the same translation in the index as on disk.
    if (BASE === 'HEAD' && !k.startsWith('stem.')) {
      if (incomingBaseline[k] === L.hashEn(after[k])) {
        if (L.updatedCoreTranslation(previousPack(), incomingPack(), k, pv)) {
          resolvedInCommit++;
          continue;
        }
      }
      // A review record for this pack, typically a translation that was already right and
      // kept. It must match the new English and this translation, and the value being
      // committed must be the value that was reviewed.
      if (L.packReviewMatches(incomingReviews, slug, k, after[k], pv)) {
        const committed = incomingPack();
        if (committed && Object.hasOwn(committed, k) && L.norm(committed[k]) === L.norm(pv)) {
          resolvedByReview++;
          continue;
        }
      } else if (!WORKTREE) {
        if (diskReviews === null) diskReviews = parseReviews(loadWorktree(REL_REVIEWS));
        if (L.packReviewMatches(diskReviews, slug, k, after[k], pv)) reviewNotCommitted++;
      }
    }
    (delta[k] = delta[k] || { english: after[k], packs: [] }).packs.push(slug);
  }
}

fs.mkdirSync(L.STALE_DIR, { recursive: true });
fs.writeFileSync(
  path.join(L.STALE_DIR, '_delta.json'),
  JSON.stringify({
    base: BASE,
    mode: WORKTREE ? 'worktree' : 'staged',
    changedKeys: changed.slice().sort(),
    addedKeys: added.length,
    removedKeys: removed.length,
    delta,
  }, null, 2) + '\n'
);

const stranding = Object.keys(delta);
const totalStranded = stranding.reduce((n, k) => n + delta[k].packs.length, 0);
const guarded = stranding.filter(k => GUARDED.includes(k.split('.')[0]));

console.log('check_staleness_delta: ' + changed.length + ' English string(s) reworded vs ' + BASE +
  '; ' + stranding.length + ' of them strand ' + totalStranded + ' existing translation(s).');

if (!QUIET) {
  for (const k of stranding.slice(0, 25)) {
    console.log('  - ' + k + ' -> ' + delta[k].packs.length + ' pack(s) now stale');
    console.log('      was: ' + JSON.stringify(L.norm(before[k])).slice(0, 110));
    console.log('      now: ' + JSON.stringify(L.norm(after[k])).slice(0, 110));
  }
  if (stranding.length > 25) console.log('  ...and ' + (stranding.length - 25) + ' more');
  const clean = changed.filter(k => !(k in delta));
  if (clean.length) console.log('  (' + clean.length + ' reworded key(s) strand nothing - untranslated, passthrough or resolved everywhere.)');
  if (resolvedInCommit || resolvedByReview) {
    console.log('  (Counted as up to date: ' + resolvedInCommit + ' translation(s) updated in this commit, ' +
      resolvedByReview + ' covered by a review record in ' + REL_REVIEWS + '.)');
  }
}
if (reviewNotCommitted) {
  console.log('  NOTE: ' + reviewNotCommitted + ' of these have a matching review record on disk that is not in this commit.');
  console.log('        Include ' + REL_REVIEWS + ' in the commit.');
}

if (stranding.length) {
  console.log('\n  Worklist: dev-tools/i18n/lang_staleness/_delta.json');
  console.log('  Re-translate:  npm run i18n:merge-stale        (dry run; -- --apply to write)');
  console.log('  Then clear:    node dev-tools/i18n/bless_lang_sources.cjs ' +
    stranding.slice(0, 3).map(k => '--key ' + k).join(' ') + (stranding.length > 3 ? ' ...' : ''));
  console.log('  Already right: node dev-tools/i18n/record_pack_translation_review.cjs --lang=<slug> --key=<key> --apply');
  console.log('                 (only for a translation you checked against the new English and kept)');
}

if (guarded.length) {
  console.error('\nFAIL: ' + guarded.length + ' reworded key(s) are in a GUARDED namespace [' + GUARDED.join(', ') + ']:');
  for (const k of guarded) console.error('   ' + k + ' (' + delta[k].packs.length + ' pack(s))');
  console.error('   A stale pack value on these surfaces OVERRIDES the rename you just made.');
  process.exit(1);
}
process.exit(GATE && stranding.length ? 1 : 0);
