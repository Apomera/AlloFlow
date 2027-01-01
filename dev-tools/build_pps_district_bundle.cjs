#!/usr/bin/env node
'use strict';
// Turnkey 1-command self-hosted Portland Public Schools (PPS) static deployment bundler.
// Composes with dev-tools/build_packets_site.cjs to package all Packets studios, Wave A-H PPS flagship
// deliverables, offline studio audio (PAE English + PAE 12-lang phrasebook + AlloPedia K-3 + PHS Hi-Lo + ORF),
// offline service workers, security _headers, vanity _redirects, and a complete SHA-256 packets-site-manifest.json in one pass.
//
// Usage:
//   node dev-tools/build_pps_district_bundle.cjs --out=<folder> [--offline-only]
//
// Zero external dependencies, zero network calls, zero accounts.
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const ROOT = path.resolve(__dirname, '..');
const siteBuilder = require(path.join(ROOT, 'dev-tools', 'build_packets_site.cjs'));

const MANIFEST = siteBuilder.MANIFEST;
const MAX_FILES = siteBuilder.MAX_FILES;
const MAX_FILE_BYTES = siteBuilder.MAX_FILE_BYTES;

const PPS_FLAGSHIP_FILES = [
  'pps-launch.html',
  'pps-launch.js',
  'pps-launch.css',
  'pae-study.html',
  'pae-library.html',
  'pae-offline-sw.js',
  'allopedia-k3.html',
  'allopedia-offline-sw.js',
  'allopedia_k3_articles.js',
  'ada-title2-workbench.html',
  'ada-title2-workbench.js',
  'remediation.html',
  'video_studio_module.js',
  'video_studio/video_studio.html',
  'LICENSE',
  'THIRD_PARTY_LICENSES.md',
];

const PPS_EXTRA_HTML_PAGES = [
  'pps-launch.html',
  'ada-title2-workbench.html',
  'remediation.html',
  'video_studio/video_studio.html',
];

const PPS_HEADER_PAGES = [
  'pps-launch.html',
  'pae-study.html',
  'pae-library.html',
  'allopedia-k3.html',
  'ada-title2-workbench.html',
  'remediation.html',
];

const PPS_AUDIO_DIRS = [
  { dir: 'pae_audio', label: 'PAE Adult Ed audio' },
  { dir: 'pae_bridge_audio', label: 'PAE guided instructions' },
  { dir: 'pae_multilingual_audio', label: 'PAE 12-Language Phrasebook audio' },
  { dir: 'pae_prelit_audio', label: 'PAE Pre-Literate 12-Language Gloss audio' },
  { dir: 'allopedia_audio', label: 'AlloPedia K-3 audio' },
  { dir: 'phs_hilo_audio', label: 'PHS PowerUp Hi-Lo audio' },
  { dir: 'orf_model_audio', label: 'ORF Fluency Model audio' },
];

const PPS_VANITY_REDIRECTS = [
  ['/pps', 'pps-launch.html'],
  ['/pps-tour', 'pps-launch.html?tour=1'],
  ['/pae', 'pae-study.html'],
  ['/ada', 'ada-title2-workbench.html'],
  ['/k3', 'allopedia-k3.html'],
];

function fail(msg) {
  const err = new Error(msg);
  err.ppsBundle = true;
  throw err;
}

function sha256(buf) {
  return crypto.createHash('sha256').update(buf).digest('hex');
}

function isLocalRef(v) {
  return !!v && !/^[a-z][a-z0-9+.-]*:/i.test(v) && !v.startsWith('//') && !v.startsWith('#');
}

function cleanRef(v) {
  return String(v || '').split('#')[0].split('?')[0].replace(/^\.\//, '');
}

function isRepoFile(relPath) {
  try {
    return fs.statSync(path.join(ROOT, relPath)).isFile();
  } catch (_) {
    return false;
  }
}

function discoverExtraAssets(initialFiles) {
  const found = new Set();
  const queue = [];
  const enqueue = (relPath) => {
    const normalized = relPath.split(path.sep).join('/').replace(/^\.\//, '');
    if (!normalized || normalized.startsWith('..') || path.isAbsolute(normalized)) return;
    if (found.has(normalized)) return;
    if (!isRepoFile(normalized)) fail('Required PPS bundle file not found in repository: ' + normalized);
    if (siteBuilder.EXCLUDED.some((re) => re.test(normalized))) {
      fail('Refusing to bundle excluded path: ' + normalized);
    }
    found.add(normalized);
    queue.push(normalized);
  };

  for (const f of initialFiles) enqueue(f);

  while (queue.length) {
    const current = queue.shift();
    const baseDir = path.posix.dirname(current);
    if (current.endsWith('.html')) {
      const html = fs.readFileSync(path.join(ROOT, current), 'utf8');
      for (const m of html.matchAll(/<(script|link|img|source)\b[^>]*?\s(src|href)="([^"]*)"/gi)) {
        const raw = m[3];
        if (!isLocalRef(raw)) continue;
        const cleaned = cleanRef(raw);
        if (!cleaned || cleaned === './') continue;
        const resolved = baseDir === '.' ? cleaned : path.posix.normalize(path.posix.join(baseDir, cleaned));
        if (isRepoFile(resolved)) enqueue(resolved);
      }
    } else if (current.endsWith('.css')) {
      const css = fs.readFileSync(path.join(ROOT, current), 'utf8');
      for (const m of css.matchAll(/url\(\s*['"]?([^'")]+)['"]?\s*\)|@import\s+['"]([^'"]+)['"]/g)) {
        const raw = m[1] || m[2];
        if (!isLocalRef(raw) || /^data:/i.test(raw)) continue;
        const cleaned = cleanRef(raw);
        if (!cleaned) continue;
        const resolved = baseDir === '.' ? cleaned : path.posix.normalize(path.posix.join(baseDir, cleaned));
        if (isRepoFile(resolved)) enqueue(resolved);
      }
    }
  }

  return [...found].sort();
}

function collectAudioDirFiles(dirName, rootDir) {
  const baseRoot = rootDir ? path.resolve(rootDir) : ROOT;
  const normalizedDir = String(dirName || '').replace(/\\/g, '/').replace(/^\/+|\/+$/g, '');
  if (!normalizedDir || normalizedDir.includes('..')) {
    fail('Invalid PPS audio directory name: ' + dirName);
  }
  const absDir = path.join(baseRoot, normalizedDir);
  if (!fs.existsSync(absDir)) {
    fail('Required PPS audio directory not found: ' + normalizedDir);
  }
  const rootStat = fs.lstatSync(absDir);
  if (rootStat.isSymbolicLink() || !rootStat.isDirectory()) {
    fail('Required PPS audio directory is invalid or symlinked: ' + normalizedDir);
  }
  const files = [];
  const bySubdir = {};
  let mp3Count = 0;
  let hasManifest = false;
  const walk = (dir, prefix, subdirName) => {
    const entries = fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
    for (const ent of entries) {
      const full = path.join(dir, ent.name);
      const relPath = prefix ? prefix + '/' + ent.name : ent.name;
      if (ent.isSymbolicLink()) {
        fail('Refusing to bundle symlinked audio path: ' + relPath);
      }
      if (ent.isDirectory()) {
        walk(full, relPath, subdirName ? subdirName + '/' + ent.name : ent.name);
      } else if (ent.isFile()) {
        if (siteBuilder.EXCLUDED.some((re) => re.test(relPath))) {
          fail('Refusing to bundle excluded audio path: ' + relPath);
        }
        if (ent.name === 'manifest.json' && prefix === normalizedDir) hasManifest = true;
        if (/\.mp3$/i.test(ent.name)) {
          mp3Count++;
          if (subdirName) {
            bySubdir[subdirName] = (bySubdir[subdirName] || 0) + 1;
          }
        }
        files.push(relPath);
      }
    }
  };
  walk(absDir, normalizedDir, '');
  files.sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
  if (!hasManifest) fail('Missing manifest.json inside ' + normalizedDir + '/');
  return { dir: normalizedDir, files, count: files.length, mp3Count, bySubdir };
}

function walkSiteFiles(dir, prefix) {
  const out = [];
  for (const ent of fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : 1))) {
    const full = path.join(dir, ent.name);
    const relPath = prefix ? prefix + '/' + ent.name : ent.name;
    if (ent.isDirectory()) out.push(...walkSiteFiles(full, relPath));
    else if (ent.isFile()) out.push({ rel: relPath, full });
  }
  return out;
}

function headersText(basePages, extraPages) {
  const uniquePages = [];
  const seen = new Set();
  for (const p of (basePages || []).concat(extraPages || [])) {
    if (!p || seen.has(p)) continue;
    seen.add(p);
    uniquePages.push(p);
  }
  const base = siteBuilder.headersText(uniquePages).trimEnd();
  const videoPolicy = siteBuilder.PERMISSIONS
    .map((f) => f + '=' + ((f === 'camera' || f === 'microphone' || f === 'display-capture') ? '(self)' : '()'))
    .join(', ');
  const extra = [
    '# Portland Public Schools (PPS) self-hosted toolkit, offline audio, and service workers (dev-tools/build_pps_district_bundle.cjs).',
    '/pps-launch*',
    '  ! X-Frame-Options',
    '  ! Referrer-Policy',
    '  ! X-Content-Type-Options',
    '  X-Frame-Options: DENY',
    '  Referrer-Policy: no-referrer',
    '  X-Content-Type-Options: nosniff',
    '/ada-title2-workbench*',
    '  ! X-Frame-Options',
    '  ! Referrer-Policy',
    '  ! X-Content-Type-Options',
    '  X-Frame-Options: DENY',
    '  Referrer-Policy: no-referrer',
    '  X-Content-Type-Options: nosniff',
    '/video_studio/*',
    '  ! X-Frame-Options',
    '  ! Referrer-Policy',
    '  ! X-Content-Type-Options',
    '  X-Frame-Options: DENY',
    '  Referrer-Policy: no-referrer',
    '  X-Content-Type-Options: nosniff',
    '  Permissions-Policy: ' + videoPolicy,
    '  Cache-Control: no-cache',
    '/pae_bridge_audio/*',
    '  Cache-Control: public, max-age=0, must-revalidate',
    '  X-Content-Type-Options: nosniff',
    '/pae_audio/*',
    '  Cache-Control: public, max-age=31536000, immutable',
    '  X-Content-Type-Options: nosniff',
    '/pae_multilingual_audio/*',
    '  Cache-Control: public, max-age=31536000, immutable',
    '  X-Content-Type-Options: nosniff',
    '/pae_prelit_audio/*',
    '  Cache-Control: public, max-age=31536000, immutable',
    '  X-Content-Type-Options: nosniff',
    '/allopedia_audio/*',
    '  Cache-Control: public, max-age=31536000, immutable',
    '  X-Content-Type-Options: nosniff',
    '/phs_hilo_audio/*',
    '  Cache-Control: public, max-age=31536000, immutable',
    '  X-Content-Type-Options: nosniff',
    '/orf_model_audio/*',
    '  Cache-Control: public, max-age=31536000, immutable',
    '  X-Content-Type-Options: nosniff',
    '/pae-offline-sw.js',
    '  ! Cache-Control',
    '  Cache-Control: no-cache',
    '  X-Content-Type-Options: nosniff',
    '/allopedia-offline-sw.js',
    '  ! Cache-Control',
    '  Cache-Control: no-cache',
    '  X-Content-Type-Options: nosniff',
  ];
  return base + '\n' + extra.join('\n') + '\n';
}

function redirectsText(basePages) {
  const base = siteBuilder.redirectsText(basePages).trimEnd();
  const lines = [
    base,
    '# Portland Public Schools (PPS) self-hosted toolkit vanity redirects (generated by dev-tools/build_pps_district_bundle.cjs).',
  ];
  for (const [from, target] of PPS_VANITY_REDIRECTS) {
    lines.push(from + ' /' + target + ' 302');
  }
  return lines.join('\n') + '\n';
}

function stampOfflineHtml(filePath, allowLoopbackHub) {
  if (!fs.existsSync(filePath)) return false;
  const html = fs.readFileSync(filePath, 'utf8');
  let updated = html;
  const offlineMeta = '<meta name="alloflow-offline-only" content="1">';
  if (!updated.includes('name="alloflow-offline-only"')) {
    updated = updated.includes('<meta name="referrer" content="no-referrer">')
      ? updated.replace('<meta name="referrer" content="no-referrer">', '<meta name="referrer" content="no-referrer">\n' + offlineMeta)
      : updated.replace('</head>', offlineMeta + '\n</head>');
  }
  updated = siteBuilder.stripExternalCspHosts(updated, { allowLoopbackHub: !!allowLoopbackHub });
  if (updated !== html) {
    fs.writeFileSync(filePath, updated, 'utf8');
    return true;
  }
  return false;
}

function buildBundle(options) {
  const opt = options || {};
  const out = siteBuilder.checkOut(opt.out);
  const log = opt.quiet ? () => {} : (s) => console.log(s);

  // Guard non-empty existing directory before invoking sub-builder.
  if (fs.existsSync(out)) {
    const existing = fs.readdirSync(out);
    if (existing.length && !existing.includes(MANIFEST)) {
      fail('Refusing to empty ' + out + ': it has files and no ' + MANIFEST + ' (not a folder this script made).');
    }
  }

  // 1. Build complete Packets site into --out via build_packets_site.cjs.
  const baseBuilt = siteBuilder.build({
    out,
    pages: opt.pages,
    offlineOnly: !!opt.offlineOnly,
    allowLoopbackHub: !!opt.allowLoopbackHub,
    slimVoices: !!opt.slimVoices,
    packAllopediaAudio: !!opt.packAllopediaAudio,
    singleTtsEngine: !!opt.singleTtsEngine,
    meaningAudio: opt.meaningAudio,
    districtRtiKey: opt.districtRtiKey,
    districtConfig: opt.districtConfig,
    mathStudio: opt.mathStudio,
    reuseMedia: opt.reuseMedia,
    quiet: true,
  });

  const alreadyCopied = new Set(baseBuilt.entries.map((e) => e.path));

  const copyVerified = (relPath) => {
    const from = path.join(ROOT, relPath);
    const to = path.join(out, relPath);
    const st = fs.statSync(from);
    if (st.size > MAX_FILE_BYTES) {
      fail(relPath + ' is ' + st.size + ' bytes; Cloudflare Pages takes at most 25 MiB (' + MAX_FILE_BYTES + ') for one file.');
    }
    fs.mkdirSync(path.dirname(to), { recursive: true });
    if (!opt.reuseMedia || !opt.reuseMedia(relPath, from, to)) {
      fs.copyFileSync(from, to);
    }
    const srcBuf = fs.readFileSync(from);
    const dstBuf = fs.readFileSync(to);
    if (!srcBuf.equals(dstBuf)) fail('Copied bytes differ for ' + relPath);
  };

  // 2. Copy all Wave A-H PPS flagship deliverables + local assets (preserving already-copied stamped files).
  const extraFiles = discoverExtraAssets(PPS_FLAGSHIP_FILES);
  let extraCopiedCount = 0;
  for (const relPath of extraFiles) {
    if (alreadyCopied.has(relPath)) continue;
    copyVerified(relPath);
    alreadyCopied.add(relPath);
    extraCopiedCount++;
  }

  // 3. Copy all offline audio bundles (flat and nested <lang>/*.mp3 audio dirs).
  const audioStats = {};
  let totalMp3s = 0;
  for (const spec of PPS_AUDIO_DIRS) {
    if (opt.packAllopediaAudio && spec.dir === 'allopedia_audio') {
      const packsDir = path.join(out, 'allopedia_audio', 'packs');
      const packFiles = fs.existsSync(packsDir) ? walkSiteFiles(packsDir, 'allopedia_audio/packs') : [];
      audioStats[spec.dir] = { files: packFiles.length, mp3s: 0, packed: true };
      continue;
    }
    if (spec.optional && !fs.existsSync(path.join(ROOT, spec.dir, 'manifest.json'))) {
      audioStats[spec.dir] = { files: 0, mp3s: 0, pending: true };
      continue;
    }
    const collected = collectAudioDirFiles(spec.dir);
    for (const relPath of collected.files) {
      if (alreadyCopied.has(relPath)) continue;
      copyVerified(relPath);
      alreadyCopied.add(relPath);
    }
    const statEntry = { files: collected.count, mp3s: collected.mp3Count };
    if (collected.bySubdir && Object.keys(collected.bySubdir).length > 0) {
      statEntry.bySubdir = collected.bySubdir;
    }
    audioStats[spec.dir] = statEntry;
    totalMp3s += collected.mp3Count;
  }

  // 4. In --offline-only mode, enforce air-gap meta + zero-external CSP on extra HTML pages too.
  if (opt.offlineOnly) {
    const extraOfflineHtml = ['pae-study.html', 'pae-library.html', 'allopedia-k3.html'].concat(PPS_EXTRA_HTML_PAGES);
    for (const htmlRel of extraOfflineHtml) {
      stampOfflineHtml(path.join(out, htmlRel), !!opt.allowLoopbackHub);
    }
  }

  // 5. Write complete PPS _headers and _redirects.
  const extraHeaderPages = PPS_HEADER_PAGES.slice();
  if (fs.existsSync(path.join(out, 'classroom-import.html'))) {
    extraHeaderPages.push('classroom-import.html');
  }
  const headers = headersText(baseBuilt.plan.pages, extraHeaderPages);
  fs.writeFileSync(path.join(out, '_headers'), headers, 'utf8');

  const redirects = redirectsText(baseBuilt.plan.pages);
  fs.writeFileSync(path.join(out, '_redirects'), redirects, 'utf8');

  // 6. Recompute complete deterministic SHA-256 packets-site-manifest.json covering EVERY file in --out.
  const diskFiles = walkSiteFiles(out, '').filter((f) => f.rel !== MANIFEST);
  const entries = [];
  let totalBytes = 0;
  for (const f of diskFiles) {
    const buf = fs.readFileSync(f.full);
    if (buf.length > MAX_FILE_BYTES) {
      fail(f.rel + ' is ' + buf.length + ' bytes; Cloudflare Pages takes at most 25 MiB (' + MAX_FILE_BYTES + ') for one file.');
    }
    totalBytes += buf.length;
    entries.push({ path: f.rel, bytes: buf.length, sha256: sha256(buf) });
  }
  entries.sort((a, b) => (a.path < b.path ? -1 : a.path > b.path ? 1 : 0));

  const count = entries.length + 1; // +1 for packets-site-manifest.json
  if (count > MAX_FILES) {
    fail(count + ' files; Cloudflare Pages takes at most ' + MAX_FILES + ' in one project.');
  }

  const baseManifestPath = path.join(out, MANIFEST);
  let baseManifest = {};
  if (fs.existsSync(baseManifestPath)) {
    try {
      baseManifest = JSON.parse(fs.readFileSync(baseManifestPath, 'utf8'));
    } catch (_) {
      baseManifest = {};
    }
  }

  const manifest = {
    kind: 'alloflow-packets-site/1',
    bundle: 'pps-district-self-host/1',
    built: new Date().toISOString(),
    source: 'dev-tools/build_pps_district_bundle.cjs',
    offlineOnly: !!opt.offlineOnly,
    ...(opt.offlineOnly && opt.allowLoopbackHub ? { allowLoopbackHub: true } : {}),
    ...(opt.slimVoices ? { slimVoices: true } : {}),
    ...(opt.packAllopediaAudio ? { packAllopediaAudio: true } : {}),
    ...(opt.singleTtsEngine ? { singleTtsEngine: true } : {}),
    files: entries.length,
    bytes: totalBytes,
    ppsBundle: {
      flagshipFiles: PPS_FLAGSHIP_FILES.slice(),
      audio: audioStats,
      totalMp3s,
    },
    runtime: baseManifest.runtime || baseBuilt.plan.runtime,
    otherSites: baseManifest.otherSites || siteBuilder.OTHER_SITES,
    entries,
  };
  fs.writeFileSync(baseManifestPath, JSON.stringify(manifest, null, 1) + '\n', 'utf8');

  log('Built PPS self-hosted static deployment bundle at ' + out);
  log('  Total files: ' + count + ' (including ' + MANIFEST + '), ' + totalBytes + ' bytes (' + (totalBytes / 1048576).toFixed(1) + ' MiB)');
  log('  Packets pages: ' + baseBuilt.plan.pages.length + ' | Extra PPS files added: ' + extraCopiedCount);
  log('  Offline audio: ' + PPS_AUDIO_DIRS.map((a) => a.dir + ' (' + audioStats[a.dir].files + ' files, ' + audioStats[a.dir].mp3s + ' MP3s)').join(' + ') + ' = ' + totalMp3s + ' MP3s');

  return {
    out,
    count,
    files: entries.length,
    totalBytes,
    entries,
    audio: audioStats,
    totalMp3s,
    headers,
    redirects,
    manifest,
  };
}

function parseArgv(argv) {
  const opts = {
    offlineOnly: false,
    allowLoopbackHub: false,
    slimVoices: false,
    packAllopediaAudio: false,
    singleTtsEngine: false,
    quiet: false,
    help: false,
  };
  const list = Array.isArray(argv) ? argv : [];
  for (let i = 0; i < list.length; i++) {
    const a = String(list[i] || '');
    if (a === '--help' || a === '-h') { opts.help = true; continue; }
    if (a === '--offline-only') { opts.offlineOnly = true; continue; }
    if (a === '--allow-loopback-hub') { opts.allowLoopbackHub = true; continue; }
    if (a === '--slim-voices') { opts.slimVoices = true; continue; }
    if (a === '--pack-allopedia-audio') { opts.packAllopediaAudio = true; continue; }
    if (a === '--single-tts-engine') { opts.singleTtsEngine = true; continue; }
    if (a === '--quiet' || a === '-q') { opts.quiet = true; continue; }
    const eq = a.indexOf('=');
    const key = eq >= 0 ? a.slice(0, eq) : a;
    const val = eq >= 0 ? a.slice(eq + 1) : (list[i + 1] && !String(list[i + 1]).startsWith('--') ? String(list[++i]) : '');
    if (key === '--out') opts.out = val;
    else if (key === '--meaning-audio') opts.meaningAudio = val;
    else if (key === '--district-rti-key') opts.districtRtiKey = val;
    else if (key === '--district-config') opts.districtConfig = val;
  }
  return opts;
}

function runCli(argv, io) {
  const log = (io && io.log) || console.log;
  const errLog = (io && io.error) || console.error;
  const opts = parseArgv(argv);
  if (opts.help) {
    log('Usage: node dev-tools/build_pps_district_bundle.cjs --out=<folder> [--offline-only] [--slim-voices] [--pack-allopedia-audio] [--single-tts-engine] [--district-config=<file.json>] [--district-rti-key=<AFPK1>] [--meaning-audio=<folder>] [--quiet]');
    return { ok: true, help: true };
  }
  try {
    const res = buildBundle(opts);
    return { ok: true, ...res };
  } catch (e) {
    errLog(e && (e.ppsBundle || e.packetsSite) ? 'build_pps_district_bundle: ' + e.message : e);
    return { ok: false, error: e && e.message ? e.message : String(e) };
  }
}

if (require.main === module) {
  const res = runCli(process.argv.slice(2));
  if (!res.ok) process.exitCode = 1;
}

module.exports = {
  buildBundle,
  headersText,
  redirectsText,
  parseArgv,
  runCli,
  discoverExtraAssets,
  collectAudioDirFiles,
  PPS_FLAGSHIP_FILES,
  PPS_EXTRA_HTML_PAGES,
  PPS_HEADER_PAGES,
  PPS_AUDIO_DIRS,
  PPS_VANITY_REDIRECTS,
  MANIFEST,
};
