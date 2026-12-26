#!/usr/bin/env node
'use strict';

// Create a blank review worksheet. Never infer permission from a source URL,
// a validation result or the presence of a local copy. Never modify a kit.
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const isStandalone = name => /\.(pdf|mp3|epub|docx)$/i.test(name);

function entries(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name, 'en'));
}

function readJson(file) {
  if (!fs.lstatSync(file).isFile()) throw new Error('Expected a regular file at ' + file);
  return JSON.parse(fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, ''));
}

// A sparse checkout can omit entire kits. Read names from the committed tree
// without fetching blobs, opening a remote, or consulting the shared index.
function committedPaths(root) {
  const repo = path.dirname(root);
  if (!fs.existsSync(path.join(repo, '.git'))) return [];
  const list = execFileSync('git', ['--no-optional-locks', 'ls-tree', '-r', '--name-only', '-z', 'HEAD', '--', 'review_kits/'], {
    cwd: repo, encoding: 'utf8', windowsHide: true, maxBuffer: 8 * 1024 * 1024,
    env: { ...process.env, GIT_NO_LAZY_FETCH: '1' },
  });
  return list.split('\0').filter(name => name.startsWith('review_kits/')).map(name => name.slice('review_kits/'.length));
}

function inventory(root, committed = []) {
  const docs = new Map();
  const kits = fs.existsSync(root) ? entries(root).filter(e => e.isDirectory()) : [];
  for (const kit of kits) {
    const dir = path.join(root, kit.name);
    for (const manifest of entries(dir).filter(e => e.isFile() && /_portfolio_manifest\.json$/i.test(e.name))) {
      for (const doc of readJson(path.join(dir, manifest.name)).documents) {
        if (!doc.showcase || !doc.id) throw new Error('Missing kit or document ID in ' + manifest.name);
        const key = doc.showcase + '/' + doc.id;
        if (docs.has(key)) throw new Error('Duplicate portfolio entry for ' + key);
        docs.set(key, {
          kit: doc.showcase, id: doc.id, title: doc.title, source: doc.sourceUrl || doc.sourceFile,
          kind: 'Index reference', location: kit.name + '/' + manifest.name, formats: '',
        });
      }
    }
  }

  for (const { name: kit } of kits) {
    const dir = path.join(root, kit);
    for (const entry of entries(dir)) {
      if (entry.isFile() && isStandalone(entry.name)) {
        const key = kit + '/' + entry.name;
        if (docs.has(key)) throw new Error('Duplicate standalone file for ' + key);
        docs.set(key, {
          kit, id: entry.name, title: entry.name, source: '', kind: 'Standalone file',
          location: key, formats: path.extname(entry.name).slice(1).toUpperCase(),
        });
      }
      if (!entry.isDirectory() || entry.name !== 'remediated_documents') continue;
      const base = path.join(dir, entry.name);
      for (const folder of entries(base).filter(e => e.isDirectory())) {
        const id = folder.name;
        const key = kit + '/' + id;
        const previous = docs.get(key);
        const location = kit + '/' + entry.name + '/' + id;
        const files = entries(path.join(base, id)).filter(e => e.isFile()).map(e => e.name);
        const summary = files.includes('03_VALIDATION_SUMMARY.json')
          ? readJson(path.join(base, id, '03_VALIDATION_SUMMARY.json')) : {};
        const meta = summary.document || summary;
        const original = files.find(name => /^\d+_ORIGINAL/i.test(name));
        const formats = new Set(files.filter(name => !/\.json$/i.test(name))
          .map(name => path.extname(name).slice(1).toUpperCase()).filter(Boolean));
        docs.set(key, {
          kit, id, title: previous?.title || meta.title || id,
          source: previous?.source || meta.sourceUrl || original || '',
          kind: 'Local folder', location, formats: [...formats].sort().join(', '),
        });
      }
    }
  }
  for (const name of committed) {
    const parts = name.split('/');
    const [kit, section, folder, file] = parts;
    const standalone = parts.length === 2 && isStandalone(section);
    if (!standalone && (section !== 'remediated_documents' || !folder || !file)) continue;
    const id = standalone ? section : folder;
    const key = kit + '/' + id;
    const prior = docs.get(key);
    const formats = new Set(prior?.formats ? prior.formats.split(', ') : []);
    const ext = path.extname(name).slice(1).toUpperCase();
    if (ext && ext !== 'JSON') formats.add(ext);
    const local = prior?.kind === 'Local folder' || prior?.kind === 'Standalone file';
    docs.set(key, {
      kit, id, title: prior?.title || id,
      source: prior?.source || (/^\d+_ORIGINAL/i.test(file || '') ? file : ''),
      kind: local ? prior.kind : standalone ? 'Committed file' : 'Committed folder',
      location: standalone ? key : kit + '/' + section + '/' + id,
      formats: [...formats].sort().join(', '),
      committed: true,
    });
  }
  if (!docs.size) throw new Error('No review documents found. Check the working tree.');
  const order = ['Local folder', 'Standalone file', 'Committed folder', 'Committed file', 'Index reference'];
  return [...docs.values()].sort((a, b) => order.indexOf(a.kind) - order.indexOf(b.kind)
    || a.kit.localeCompare(b.kit, 'en') || a.id.localeCompare(b.id, 'en'));
}

function csv(rows) {
  function field(value) {
    const cleaned = String(value ?? '').replace(/[\r\n\t]+/g, ' ').trim();
    const inert = /^[=+\-@]/.test(cleaned) ? "'" + cleaned : cleaned;
    return '"' + inert.replace(/"/g, '""') + '"';
  }
  const headers = ['Kit', 'Document ID', 'Title', 'Source URL or filename', 'Found via',
    'Location within review_kits', 'Formats found', 'Review status', 'Rights holder',
    'Basis or license', 'Permitted formats and use', 'Required credit or conditions',
    'Private evidence reference', 'Reviewer', 'Reviewed on', 'Recheck on', 'Decision and follow-up', 'Found in HEAD'];
  const lines = [headers, ...rows.map(r => [r.kit, r.id, r.title, r.source, r.kind, r.location,
    r.formats, 'Unverified', '', '', '', '', '', '', '', '', '', r.committed ? 'Yes' : 'Unconfirmed'])];
  return '\uFEFF' + lines.map(row => row.map(field).join(',')).join('\r\n') + '\r\n';
}

module.exports = { inventory, csv, committedPaths };
if (require.main === module) {
  const output = process.argv[2];
  if (process.argv.length !== 3 || !/\.csv$/i.test(output)) {
    console.error('Usage: node dev-tools/review_kit_permissions.cjs <new-private-file.csv>');
    process.exitCode = 2;
  } else {
    const root = path.resolve(__dirname, '../review_kits');
    const rows = inventory(root, committedPaths(root));
    fs.writeFileSync(output, csv(rows), { flag: 'wx' });
    console.log('Created ' + rows.length + ' unverified entries. Keep completed reviews private.');
  }
}
