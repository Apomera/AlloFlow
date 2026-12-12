'use strict';

// Shared local-only merge for UI translations. A draft is
// either a complete set or additions to an existing pack, as the caller decides.
const fs = require('node:fs');
const assert = require('node:assert/strict');
const writeAtomic = require('../write_generated_atomic.cjs');
const { EXCLUDE } = require('./lang_src_lib.cjs');
const { mirrorDeliverables, MIRROR_DIRS } = require('../mirror_deliverables.cjs');
const read = file => fs.readFileSync(file, 'utf8');
const parse = file => JSON.parse(read(file));
const format = obj => JSON.stringify(obj, null, 2) + '\n';
const get = (obj, key) => key.split('.').reduce((v, part) => v?.[part], obj);
const tokens = text => (text.match(/\{\w+\}/g) || []).sort().join('|');

function mergeReviewedUI({ name, count, validate, canReplace = () => false,
  allowUnchanged = false, localizedSpacing = () => false }) {
  const args = process.argv.slice(2);
  const apply = args.includes('--apply');
  const check = args.includes('--check');
  const only = args.filter(x => !x.startsWith('--'));
  assert(!(apply && check) && args.every(x => !x.startsWith('--') || ['--apply', '--check'].includes(x)),
    'Use --check or --apply separately, optionally followed by language slugs');

  const fileFor = slug => 'translations/pending/' + name + '-' + slug + '.json';
  const english = { ...parse('ui_strings_boot.js'), ...parse('ui_strings_studios.js') };
  const source = parse(fileFor('en'));
  const entries = Object.entries(source);
  assert(entries.length === count, name + ' English key count');
  for (const [key, value] of entries) {
    assert(typeof value === 'string' && get(english, key) === value, 'English source changed at ' + key);
  }

  const mf = 'lang/manifest.json';
  const manifestStart = read(mf);
  const manifest = JSON.parse(manifestStart);
  const packs = manifest.available.filter(x => !EXCLUDE.has(x.slug) && (!only.length || only.includes(x.slug)));
  assert(!only.length || packs.length === only.length, 'Excluded, unknown or duplicate language slug');
  const pending = [];
  let total = 0;
  let changes = 0;
  for (const entry of packs) {
    const { slug } = entry;
    const draftFile = fileFor(slug);
    const draftText = read(draftFile);
    const draft = JSON.parse(draftText);
    assert(draft && typeof draft === 'object' && !Array.isArray(draft), slug + ' invalid draft');
    const keys = Object.keys(draft);
    assert((keys.length || allowUnchanged) && keys.every(k => Object.hasOwn(source, k)), slug + ' empty draft or unknown key');
    const file = 'lang/' + slug + '.js';
    const start = read(file);
    const pack = JSON.parse(start);
    if (apply) assert(format(pack) === start, 'Unexpected formatting in ' + file);
    const translations = {};
    let added = 0;
    for (const [key, original] of entries) {
      const old = get(pack, key);
      const value = Object.hasOwn(draft, key) ? draft[key] : old;
      const label = slug + ' ' + key;
      assert(typeof value === 'string' && value.trim() && !/[\u0000-\u0009\u000b-\u001f<>\uFFFD]/.test(value), 'Invalid text at ' + label);
      assert(value.split('\n').length === original.split('\n').length, 'Line count mismatch at ' + label);
      assert(tokens(value) === tokens(original) && !/[{}]/.test(value.replace(/\{\w+\}/g, '')), 'Placeholder mismatch at ' + label);
      const sameSpacing = value.match(/^\s*/)[0] === original.match(/^\s*/)[0] &&
        value.match(/\s*$/)[0] === original.match(/\s*$/)[0];
      assert(sameSpacing || localizedSpacing(slug, key, value), 'Spacing mismatch at ' + label);
      translations[key] = value;
      if (old === value) continue;
      assert(!check, 'Unmerged draft at ' + label);
      assert(old == null || old === original || canReplace(slug, key, old, draft), 'Review existing ' + label);
      const path = key.split('.');
      const last = path.pop();
      let obj = pack;
      for (const part of path) obj = obj[part] ??= {};
      if (old == null) added++;
      obj[last] = value;
      changes++;
    }
    validate({ slug, draft, translations, entries, english });
    total += keys.length;
    const out = check ? start : format(pack);
    if (apply || check) {
      assert(entry.bytes === Buffer.byteLength(start), 'Stale byte count ' + file);
      for (const dir of MIRROR_DIRS) {
        const copy = read(dir + '/' + file);
        assert(copy === start || copy === out, 'Mirror changed independently: ' + dir + '/' + file);
      }
    }
    if (out !== start) pending.push({ file, start, out, entry, added, draftFile, draftText });
  }
  if (apply || check) {
    for (const dir of MIRROR_DIRS) assert(read(dir + '/' + mf) === manifestStart, 'Manifest drift in ' + dir);
  }
  if (apply && pending.length) {
    assert(read(mf) === manifestStart && pending.every(p => read(p.file) === p.start &&
      read(p.draftFile) === p.draftText), 'Inputs changed');
    for (const { file, start, out, entry, added } of pending) {
      assert(read(file) === start, 'Changed ' + file);
      writeAtomic(file, out);
      entry.keys += added;
      entry.bytes = Buffer.byteLength(out);
      entry.updated = fs.statSync(file).mtime.toISOString().slice(0, 10);
    }
    manifest.generated = new Date().toISOString();
    assert(read(mf) === manifestStart, 'Concurrent manifest edit');
    writeAtomic(mf, format(manifest));
    mirrorDeliverables([...pending.map(p => p.file), mf]);
  }
  console.log(name + ': ' + packs.length + ' packs, ' + entries.length + ' keys, ' + total +
    ' draft entries, ' + changes + (apply ? ' updates' : ' awaiting merge'));
}

module.exports = { mergeReviewedUI };
