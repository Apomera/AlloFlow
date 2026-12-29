#!/usr/bin/env node
// Compile just the reusable Packets teacher tools. No browser profile, arbitrary
// folder traversal, returns, roster, school config, or private draft is an input.
// Scan with --plan. Write to a NEW folder or a NEW ZIP only when requested.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { crc32, deflateRawSync } = require('node:zlib');
const { RUNTIME, INDEXES, EXCLUDED, MAX_FILE_BYTES, stripExternalCspHosts } = require('./build_packets_site.cjs');
const store = require('../teacher-kit/kit-store.js');
const ROOT = path.resolve(__dirname, '..');
const PAGES = new Set([
  'results', 'class', 'qr', 'open', 'verify', 'try', 'playlist', 'lesson', 'lesson-block', 'week-planner',
  'reading-plan', 'pathway', 'literacy-cbm', 'comprehension', 'grammar', 'morphology', 'maze', 'read-along',
  'math-practice', 'math-teach', 'math-routines', 'math-pathway', 'math-studio', 'manipulatives',
  'check', 'choice', 'sound-check', 'cat', 'make', 'packs', 'vocab', 'vocab-lookup', 'present-export',
  'chain-teach', 'vocab-teach', 'sentence-teach', 'morphology-teach', 'fluency-teach', 'spelling-teach',
  'number-line-teach', 'area-model-teach', 'word-problem-teach', 'fraction-teach', 'balance-teach',
  'time-teach', 'place-value-teach', 'symbol-runner', 'story-trail', 'sound-skills-guide', 'my-progress'
].map(name => 'packets-' + name + '.html'));
const SKIP = new Set([
  'packets-open-sw.js', // the root student opener keeps its own registration
  'packets-reading-download.js', // standalone ZIP for the online reading page
  'packets_voice_engine.js' // optional connected voice provisioning
]);
const DIGEST = body => createHash('sha256').update(body).digest('hex');
const extraScripts = ['packets_verify_core.js', 'packets_learning_review.js'];
const isJson = source => source.endsWith('.json');
const outputOf = name => 'program/' + name + (isJson(name) ? '.js' : '');

function material(source, bytes) {
  if (isJson(source)) {
    const text = bytes.toString('utf8').replace(/^\uFEFF/, '');
    JSON.parse(text);
    return Buffer.from('window.AlloTeachingKitData.deliver(' + JSON.stringify('program/' + source) + ',' + JSON.stringify(text) + ');\n');
  }
  if (source === 'packets-open.js') {
    const text = bytes.toString('utf8');
    if (!text.includes('var swSupported = !!(')) throw Error('Review the student launcher registration before packaging.');
    return Buffer.from(text.replace('var swSupported = !!(', 'var swSupported = false && !!('));
  }
  if (source === 'packets-pathway.js' || source === 'packets_pathway_passage.js') {
    // The packaged bank reader works even on file: origins.
    return Buffer.from(bytes.toString('utf8').replace(/(window|root)\.location\.protocol === 'file:'/g,
      "($1.location.protocol === 'file:' && !$1.AlloTeachingKitData)"));
  }
  if (source === 'word_sounds_take_home_loader.js' || source === 'packets-page.js') {
    // A child's open instructions must never point at a version-specific teacher URL.
    return Buffer.from(bytes.toString('utf8').replace("at.pathname.replace(/[^/]*$/, '') + 'packets-open.html'",
      "at.pathname.split('/teacher-kit/')[0] + '/packets-open.html'"));
  }
  return bytes;
}
function pageHtml(name, original, hosted) {
  const home = hosted ? '../../../' : '../Start%20here.html';
  let html = stripExternalCspHosts(original)
    .replace(/<html\b/, '<html data-teaching-tool' + (name === 'packets-reading-plan.html' ? ' data-reading-kit' : ''))
    .replace(/<script\b[^>]*\bsrc="([^"]+)"[^>]*><\/script>/gi, (tag, src) => SKIP.has(src) ? '' : tag)
    .replace(/<nav aria-label="Other Packets tools">/, '<nav data-static-menu aria-label="Other offline tools">')
    .replace(/(<a class="brand" href=")[^"]*(")/, '$1' + home + '$2')
    .replace(/<a\b[^>]*\bhref="([^"]*)"[^>]*>[\s\S]*?<\/a>/gi, (tag, href) => {
      const dest = href.split(/[?#]/)[0];
      if (dest === './' || dest === 'packets.html') return '<a href="' + home + '">Teaching kit</a>';
      if (/^packets-[a-z0-9-]+\.html$/.test(dest) && !PAGES.has(dest)) return '';
      if (/^https?:|^mailto:/i.test(dest)) return '';
      return tag;
    })
    .replace(/<li>This page loads <span id="file-count">[\s\S]*?<\/li>/,
      '<li>The kit start page lists the included materials and checks this installation.</li>')
    .replace(/<body\b[^>]*>/, '$&\n<div class="no-print wrap" id="kit-navigation"><a class="top-link" href="' + home +
      '">Teaching kit start page</a><p hidden id="kit-warning" role="alert"></p></div>');
  const scripts = '<script src="../kit-inventory.js"></script>\n<script src="../kit-data.js"></script>\n<script src="kit-page.js"></script>\n';
  html = html.replace(/(?=<script\b|<\/head>)/, scripts);
  if (name === 'packets-results.html') {
    const add = extraScripts.filter(src => !html.includes('src="' + src + '"'));
    html = html.replace(/(?=<script\b[^>]*\bsrc="packets-results\.js")/, add.map(src => '<script src="' + src + '" defer></script>\n').join(''));
    if (extraScripts.some(src => !html.includes('src="' + src + '"'))) throw Error('Review the results page script order.');
  }
  if (!html.includes('data-teaching-tool') || !html.includes('id="kit-warning"') || !html.includes(scripts)) {
    throw Error('Review the offline page layout in ' + name);
  }
  return html;
}
function planKit(options = {}) {
  const root = fs.realpathSync(options.assetDir || ROOT);
  const records = new Map(), names = new Set(), missing = new Set();
  const hosted = !!options.site;
  const compact = !!options.compact;
  const isBulkAudio = source => /(?:packets_word_audio_shards|packets_comp_audio_shards|packets_cat_pools|audio_shards)\//i.test(source) || /\.(?:mp3|wav|ogg)$/i.test(source);
  function file(source) {
    if (!/^[A-Za-z0-9_.-]+(?:\/[A-Za-z0-9_.-]+)*$/.test(source) || source.includes('..') ||
        EXCLUDED.some(regex => regex.test(source))) throw Error('Unexpected teaching kit input ' + source);
    const location = path.join(root, source);
    if (!fs.existsSync(location)) { missing.add(source); return null; }
    const relative = path.relative(root, fs.realpathSync(location));
    if (relative.startsWith('..') || path.isAbsolute(relative)) throw Error('File outside the reusable teaching materials ' + source);
    const stat = fs.statSync(location);
    if (!stat.isFile() || stat.size < 1 || stat.size > MAX_FILE_BYTES) throw Error('Invalid source size for ' + source);
    return { location, size: stat.size };
  }
  function read(source) {
    const item = file(source);
    return item && fs.readFileSync(item.location, 'utf8');
  }
  function add(out, source, body) {
    if (!store.validPath(out) || records.has(out)) throw Error('Unsafe or duplicate kit path ' + out);
    const item = file(source);
    if (item) records.set(out, {
      path: out, source, size: body ? Buffer.byteLength(body) : item.size,
      read: () => body ? Buffer.from(body) : material(source, fs.readFileSync(item.location))
    });
  }
  function want(source) {
    source = source.replace(/^\.\//, '').split(/[?#]/)[0];
    if (!source || names.has(source) || SKIP.has(source) || source === 'kit-page.js') return;
    if (compact && isBulkAudio(source)) return;
    if (source.startsWith('data:') || source === '../kit-inventory.js' || source === '../kit-data.js') return;
    if (!/\.(?:js|json|css|svg|png|woff2?|webp|gif|jpe?g|mp3|wav|ogg)$/i.test(source)) throw Error('Review new runtime dependency ' + source);
    names.add(source);
    add(outputOf(source), source);
    if (source.endsWith('.css')) {
      const css = read(source) || '';
      for (const m of css.matchAll(/url\(\s*['"]?([^'")]+)['"]?\s*\)|@import\s+['"]([^'"]+)['"]/g)) {
        const url = m[1] || m[2];
        if (!/^(?:data:|#)/.test(url)) want(path.posix.join(path.posix.dirname(source), url));
      }
    }
  }
  for (const name of store.SHELL) add(name, 'teacher-kit/' + name);
  add('program/kit-page.js', 'teacher-kit/kit-page.js');
  add('program/License.txt', 'LICENSE');
  add('program/Third-party.txt', 'THIRD_PARTY_LICENSES.md');
  add('program/School-guide.txt', 'docs/packets-reading-school-guide.md');
  add('program/Scoring-notes.txt', 'docs/packets-reading-errata.md');
  for (const name of PAGES) {
    const source = read(name);
    if (!source) continue;
    const html = pageHtml(name, source, hosted);
    add(outputOf(name), name, html);
    for (const m of html.matchAll(/<(?:script|link|img|source|audio|video)\b[^>]*?\b(?:src|href)=["']([^"']+)["']/gi)) want(m[1]);
  }
  for (const required of ['packets_teacher_drafts.js', 'packets_handoff.js', 'packets_results_reader.js', 'packets_rti_vault.js', 'packets_qr_crypto.js', 'packets_zip.js', 'packets-mark.svg']) want(required);
  // Follow the same explicit lazy dependencies as the maintained school site.
  // Never collect the contents of an entire directory.
  for (const name of names) {
    for (const row of RUNTIME) if (row.from === name) row.files.forEach(want);
  }
  const seen = new Set();
  for (const idx of INDEXES) {
    if (idx.kind === 'url-list' && names.has(idx.from)) {
      // Symbol bank metadata also contains attribution URLs. Never retrieve them.
      const urls = Array.from((read(idx.from) || '').matchAll(/"url":"([^"]+)"/g), m => m[1])
        .filter(url => !/^(?:https?:)?\/\//i.test(url));
      if (!urls.length) throw Error('Missing bank entries in ' + idx.from);
      urls.forEach(want);
    } else if (idx.list && names.has(idx.list) && !seen.has(idx.list)) {
      seen.add(idx.list);
      const text = read(idx.list);
      if (!text) continue;
      const index = JSON.parse(text);
      const field = {
        'alloflow-word-audio-index/1': 'shards',
        'alloflow-cat-pool-index/1': 'pools',
        'alloflow-comp-audio-shards/1': 'passages'
      }[index.format];
      if (!field || !index[field] || !Object.keys(index[field]).length) throw Error('Unknown teaching kit bank ' + idx.list);
      for (const row of Object.values(index[field])) {
        if (!/^[a-z0-9_-]+\.json$/.test(row.file)) throw Error('Invalid bank file in ' + idx.list);
        want(path.posix.dirname(idx.list) + '/' + row.file);
      }
    }
  }
  const worker = hosted && file('teacher-kit/teacher-kit-sw.js');
  const assets = Array.from(records.values()).sort((a, b) => a.path < b.path ? -1 : 1);
  return { assets, hosted, compact, worker, missing: Array.from(missing), sourceBytes: assets.reduce((n, f) => n + f.size, 0) };
}

// Both formats use the same emitter, one bank at a time. Only names, byte
// counts and fingerprints survive across banks. This also allows tiny fixtures.
function emit(plan, write) {
  if (plan.missing.length) throw Error('Missing teaching kit materials: ' + plan.missing.join(', '));
  const entries = [];
  function send(name, body) {
    if (!body || !body.length || body.length > MAX_FILE_BYTES) throw Error('Invalid packaged size for ' + name);
    const entry = { path: name, bytes: body.length, sha256: DIGEST(body) };
    write(name, body);
    entries.push(entry);
  }
  let start;
  for (const asset of plan.assets) {
    const bytes = asset.read();
    if (asset.path === 'index.html') start = bytes;
    send(asset.path, bytes);
  }
  const manifest = store.validate({
    format: store.FORMAT, version: '1.' + DIGEST(JSON.stringify(entries)).slice(0, 16),
    audioMode: plan.compact ? 'compact' : 'full',
    files: entries.slice(), bytes: entries.reduce((n, item) => n + item.bytes, 0)
  });
  send(store.INVENTORY, Buffer.from(store.encode(manifest)));
  if (plan.hosted) send('teacher-kit-sw.js', fs.readFileSync(plan.worker.location));
  else send('Start here.html', start);
  return { entries, version: manifest.version, bytes: entries.reduce((n, item) => n + item.bytes, 0) };
}

function writeFolder(out, options = {}) {
  const plan = planKit(options);
  if (plan.missing.length) throw Error('Missing teaching kit materials: ' + plan.missing.join(', '));
  if (options.site && path.basename(out) !== 'teacher-kit') throw Error('The hosted kit requires its own teacher-kit/ scope.');
  fs.mkdirSync(out); // never overwrite the previous release
  return emit(plan, (name, bytes) => {
    const dest = path.join(out, name);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.writeFileSync(dest, bytes, { flag: 'wx' });
  });
}

// Single-file buffering keeps ZIP generation bounded on school computers.
// Use classic ZIP records with UTF-8 names, a fixed date and no extra metadata.
function zip(plan, write) {
  if (plan.hosted) throw Error('A computer ZIP needs the extracted-folder edition.');
  const directory = [];
  let offset = 0;
  function send(body) {
    if (offset + body.length >= 0xffffffff) throw Error('Kit too large for a classic ZIP.');
    write(body);
    offset += body.length;
  }
  const result = emit(plan, (name, bytes) => {
    const label = Buffer.from(name);
    const compressed = deflateRawSync(bytes, { level: 5 });
    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50);
    local.writeUInt16LE(20, 4);
    local.writeUInt16LE(0x800, 6);
    local.writeUInt16LE(8, 8);
    local.writeUInt16LE(33, 12);
    local.writeUInt32LE(crc32(bytes), 14);
    local.writeUInt32LE(compressed.length, 18);
    local.writeUInt32LE(bytes.length, 22);
    local.writeUInt16LE(label.length, 26);
    const central = Buffer.alloc(46);
    central.writeUInt32LE(0x02014b50);
    central.writeUInt16LE(20, 4);
    local.copy(central, 6, 4);
    central.writeUInt32LE(offset, 42);
    directory.push(Buffer.concat([central, label]));
    send(local);
    send(label);
    send(compressed);
  });
  const start = offset;
  directory.forEach(send);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50);
  end.writeUInt16LE(directory.length, 8);
  end.writeUInt16LE(directory.length, 10);
  end.writeUInt32LE(offset - start, 12);
  end.writeUInt32LE(start, 16);
  send(end);
  return { ...result, zipBytes: offset };
}
function writeZip(out, options = {}) {
  const plan = planKit(options);
  if (plan.missing.length) throw Error('Missing teaching kit materials: ' + plan.missing.join(', '));
  const fd = fs.openSync(out, 'wx');
  try {
    return zip(plan, bytes => {
      let offset = 0;
      while (offset < bytes.length) {
        const n = fs.writeSync(fd, bytes, offset, bytes.length - offset);
        if (!n) throw Error('Unable to finish the teacher kit archive.');
        offset += n;
      }
    });
  } finally { fs.closeSync(fd); }
}
module.exports = { PAGES, planKit, material, pageHtml, emit, zip, writeFolder, writeZip };
if (require.main === module) {
  const args = process.argv.slice(2);
  const compact = args.includes('--compact');
  const positional = args.filter(a => a !== '--compact');
  const [action, target] = positional;
  if (action === '--plan') {
    const list = planKit({ site: true, compact });
    console.log(list.assets.length + ' files, ' + (list.sourceBytes / 1048576).toFixed(1) + ' MiB of source materials before packaging' + (compact ? ' (compact, without bulk audio).' : '.'));
    if (list.missing.length) { console.error('Missing materials:', list.missing.join(', ')); process.exitCode = 1; }
  } else {
    if (!target || !['--folder', '--site', '--zip'].includes(action)) throw Error('Use --plan [--compact], --folder NEW_FOLDER, --zip NEW.zip or --site NEW_PARENT/teacher-kit.');
    const result = action === '--zip' ? writeZip(target, { compact }) : writeFolder(target, { site: action === '--site', compact });
    console.log('Prepared version ' + result.version + ' with ' + result.entries.length + ' files, ' + result.bytes + ' bytes.');
  }
}
