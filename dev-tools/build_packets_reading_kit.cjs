#!/usr/bin/env node
// Build a local teacher-only ZIP from the same sources as the Packets site.
// node dev-tools/build_packets_reading_kit.cjs <new-output.zip>
// Use --audio to include local recordings in a larger kit for a school drive.
// Neither edition needs a site build, model, account or network access.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const zip = require('../packets_zip.js');
const ROOT = path.resolve(__dirname, '..');
const EDITION = '3.3';
const read = f => fs.readFileSync(path.join(ROOT, f));
const plan = 'packets-reading-plan.html';
const guide = 'School-guide.html';
const errata = 'Scoring-notes.html';
const start = 'Start here.html';

// The site loads these on demand. The extracted planner needs the same
// dependencies locally, in order, before its first lesson or file import.
const PLANNER_SCRIPTS = [
  'packets_results_reader.js', 'word_sounds_take_home_loader.js', 'packets_morphology_bank.js', 'packet_morphology_builder.js',
  'packets_grammar_bank.js', 'packet_grammar_builder.js', 'packet_maze_builder.js', 'packets_comp_passages.js',
  'packet_comprehension_builder.js', 'packet_playlist_builder.js', 'packet_hs_placement_builder.js',
  'packets_pathway_passage.js', 'packets_pathway_checks.js', 'packets_pathway_bank.js', 'packets_pathway_deep_banks.js',
  'packets_pathway_expanded_modes.js', 'packets_pathway_powerup.js', 'packets_pathway_minibooks.js',
  'packets_pathway_generators.js', 'packet_pathway_builder.js', 'packets_pathway_returns.js',
  'packets_pathway_oral.js', 'packets_pathway_engine.js'
];

function escape(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

// The guides have one title and short paragraphs with headings. Treat all text
// as data. This deliberately does not interpret links or HTML from Markdown.
function documentPage(md) {
  const sections = md.trim().split(/\r?\n\r?\n/);
  const title = escape(sections[0].replace(/^# /, ''));
  const body = sections.map(s => {
    const level = /^(#{1,3}) /.exec(s);
    const tag = level ? 'h' + level[1].length : 'p';
    return '<' + tag + '>' + escape(s.replace(/^#{1,3} /, '')) + '</' + tag + '>';
  }).join('\n');
  return [
    '<!doctype html><html lang="en"><head><meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width,initial-scale=1">',
    '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'self\'; base-uri \'none\'">',
    '<title>' + title + '</title><link rel="stylesheet" href="program/guide.css"></head><body>',
    '<nav aria-label="Pilot kit"><a href="Start%20here.html">Reading plans</a> · <a href="' + guide + '">School guide</a> · <a href="' + errata + '">Scoring notes</a></nav>',
    '<main>' + body + '</main></body></html>'
  ].join('\n');
}

// In a site build, package the exact page, scripts and styles that were copied.
// Read the two staff guides from the project. They do not ship as loose source files.
function recordingFiles() {
  const builder = require('../packet_pathway_builder.js');
  const names = new Set();
  for (let n = 1; n <= 16; ++n) {
    const m = builder.stepMedia(n);
    for (const file of [m.practiceFile, m.checkFile, m.bookFile, m.pictureFile]) {
      if (file) names.add(file);
    }
  }
  return [...names];
}

// The site keeps one small ZIP and the same local media used for a single
// lesson. The user can combine them on demand without a second site copy.
function audioDownload(entries, archiveBytes) {
  const files = recordingFiles().map(file => {
    const entry = entries.find(row => row.path === file);
    if (!entry || !entry.bytes || !/^[a-f0-9]{64}$/.test(entry.sha256)) throw Error('Incomplete recording ' + file);
    return { file, bytes: entry.bytes, integrity: 'sha256-' + Buffer.from(entry.sha256, 'hex').toString('base64') };
  });
  // STORE format uses 30 local header bytes, 46 central directory bytes
  // and the UTF-8 name twice. The extra attribute selects recorded lessons.
  const bytes = files.reduce((n, e) => n + e.bytes + 76 + 2 * Buffer.byteLength('program/' + e.file),
    archiveBytes + Buffer.byteLength(' data-reading-audio'));
  return { files, bytes };
}

function buildKit(assetDir = ROOT, options = {}) {
  const audio = options.audio === true;
  const asset = f => fs.readFileSync(path.join(assetDir, f));
  const files = new Map();
  function add(name, bytes) {
    if (files.has(name)) throw Error('Duplicate kit file ' + name);
    files.set(name, Buffer.from(bytes));
  }
  const original = asset(plan).toString('utf8');
  const localScripts = PLANNER_SCRIPTS.filter(file => !original.includes('src="' + file + '"'))
    .map(file => '<script defer src="' + file + '"></script>\n').join('');
  const html = original.replace('<html lang="en">', '<html lang="en" data-reading-kit' + (audio ? ' data-reading-audio' : '') + '>')
    .replace('<script defer src="packets-reading-plan.js">', localScripts + '$&')
    .replace(/<script defer src="(?:packets-reading-download|packets_pathway_recordings)\.js"><\/script>\r?\n/g, '')
    .replace(/<div class="wrap wrap-narrow top-row">[\s\S]+?<\/div>\s*(?=<details class="proof">)/,
      '<div class="wrap wrap-narrow top-row"><strong id="product-name">AlloFlow Packets</strong>' +
      '<a class="top-link" href="' + guide + '" target="_blank" rel="noopener">School guide</a>' +
      '<a class="top-link" href="' + errata + '" target="_blank" rel="noopener">Scoring notes</a></div>\n')
    .replace(/<nav class="sec-ribbon\b[\s\S]*?<\/nav>\s*/g, '')
    .replace(/<a href="packets-pathway.html[^"]+">Open Guided Reading with school checks<\/a>/,
      '<p class="rp-note">After making a plan, choose Teach &amp; share to download one Guided Reading step.</p>')
    .replace(/<p><a href="packets-packs.html">Starter packs[\s\S]+?<\/p>/,
      '<p>Offline pilot kit ' + EDITION + ' · <a href="License.txt" target="_blank" rel="noopener">License and source terms</a></p>')
    .replace(/\b(src|href)="([a-z0-9_.-]+\.(?:js|css|svg))"/gi, (_, attr, source) => {
      add('program/' + source, asset(source));
      return attr + '="program/' + source + '"';
    });
  add(start, html);
  add(guide, documentPage(read('docs/packets-reading-school-guide.md').toString('utf8')));
  add(errata, documentPage(read('docs/packets-reading-errata.md').toString('utf8')));
  add('License.txt', asset('LICENSE'));
  add('program/guide.css', [
    'body{max-width:68ch;margin:2rem auto 6rem;padding:0 1.1rem;color:#15333a;background:#fcfbf6;font:1.1rem/1.6 system-ui,sans-serif;overflow-wrap:anywhere}',
    'h1,h2,h3{line-height:1.2;break-after:avoid}h1,h2{font-family:Georgia,serif;color:#0c4543}h1{font-size:2.1rem}h2{margin-top:1.9em}',
    'a{color:#105650;text-underline-offset:.2em}nav{padding:0 0 1em;border-bottom:1px solid #b0c4bd}a:focus-visible{outline:3px solid #964a19}',
    '@media print{body{font-size:11pt;color:black;background:white;max-width:none;margin:0}nav{display:none}p{orphans:3;widows:3}}'
  ].join('\n'));
  if (!html.includes('data-reading-kit') || html.includes('packets-reading-download.js') || !files.has('program/packets-reading-plan.js') ||
      PLANNER_SCRIPTS.some(file => !files.has('program/' + file))) throw Error('Teacher page layout changed.');
  for (const [name, data] of files) {
    if (!name.endsWith('.html')) continue;
    for (const match of data.toString('utf8').matchAll(/\b(?:src|href)="([^"]+)"/g)) {
      const destination = decodeURIComponent(match[1].split('#')[0]);
      if (destination && !files.has(destination)) throw Error('Missing kit file ' + name + ' -> ' + destination);
    }
  }
  // Keep additions after the blank kit, in the same order as the browser.
  if (audio) for (const file of recordingFiles()) add('program/' + file, asset(file));
  const archive = zip.create();
  for (const [name, data] of files) archive.add(name, data);
  const bytes = Buffer.concat(archive.finish());
  const records = zip.readZip(bytes);
  if (records.length !== files.size || records.some(rec =>
    !rec.crcOk || !files.has(rec.name) || !files.get(rec.name).equals(rec.bytes))) {
    throw Error('Could not verify the kit contents.');
  }
  return bytes;
}

module.exports = { buildKit, recordingFiles, audioDownload, EDITION, PLANNER_SCRIPTS };
if (require.main === module) {
  const out = process.argv[2];
  if (!out || !/\.zip$/i.test(out)) throw Error('Choose a new .zip file for the teacher kit.');
  if (process.argv.length > 4 || (process.argv[3] && process.argv[3] !== '--audio')) throw Error('Use <output.zip> [--audio].');
  const bytes = buildKit(ROOT, { audio: process.argv[3] === '--audio' });
  fs.writeFileSync(out, bytes, { flag: 'wx' });
  console.log('Verified ' + bytes.length + ' bytes. Extract the ZIP and open ' + start + '.');
}
