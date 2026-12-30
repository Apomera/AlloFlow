'use strict';

/**
 * Offline document runtime, SRE math-speech runtime, hash-verified vendor bundle
 * (including staged `assetsAlias` deduplication), and TrueType substitute-font
 * resolver for the AlloFlow MCP driver.
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { Worker } = require('worker_threads');

const VENDOR_BOOT_PATH = '/__alloflow_mcp_vendor/';
const VENDOR_BOOT_URL = 'http://127.0.0.1/app/__alloflow_mcp_boot__';
const DOCUMENT_RUNTIME_PREFIX = '/app/';

const MATH_SPEECH_PINNED_SRI = Object.freeze({
  'sre-assets/sre.js': 'sha384-V6pm6tmsS6X3JRrqBMUp1aiYPpyJw3PJGy2mJEyN0cQ60kQaa0gO3v2xO8XPS8YB',
  'sre-assets/temml.min.js': 'sha384-rrgXoAeRkjyrFF8sChql+YEBo5IEpurNPomZGI9Wm2M2/ej1uTcA/K7oGIT4tae6',
  'sre-assets/Temml-Local.css': 'sha384-wrAonPpTrJ/7uzMC8LnKSeFSXi7NiAzdpkDAI+GD2Y5mFH9JFCJdHlscsQRFVr7x',
});

const NORMALIZED_VENDOR_TEXT_PATHS = Object.freeze(['THIRD_PARTY_NOTICES.md']);
const NORMALIZED_VENDOR_TEXT_PATH_SET = new Set(NORMALIZED_VENDOR_TEXT_PATHS);

const MAX_LOCAL_FONT_BYTES = 16 * 1024 * 1024;
const REQUIRED_TTF_TABLES = Object.freeze(['head', 'hhea', 'maxp', 'hmtx', 'loca', 'glyf']);

function readRegularFileBoundedNoFollow(filePath, maxBytes, encoding) {
  const ls = fs.lstatSync(filePath);
  if (ls.isSymbolicLink() || !ls.isFile()) throw new Error('symlink or non-regular file');
  const fd = fs.openSync(filePath, fs.constants.O_RDONLY | (fs.constants.O_NOFOLLOW || 0));
  try {
    const st = fs.fstatSync(fd);
    if (!st.isFile()) throw new Error('not a regular file');
    if (maxBytes && st.size > maxBytes) throw new Error('exceeds size limit (' + maxBytes + ' bytes)');
    return encoding ? fs.readFileSync(fd, encoding) : fs.readFileSync(fd);
  } finally {
    fs.closeSync(fd);
  }
}

function mathAssetContentType(relPath) {
  const low = String(relPath || '').toLowerCase();
  if (low.endsWith('.js')) return 'text/javascript; charset=utf-8';
  if (low.endsWith('.json')) return 'application/json; charset=utf-8';
  if (low.endsWith('.css')) return 'text/css; charset=utf-8';
  if (low.endsWith('.woff2')) return 'font/woff2';
  return 'application/octet-stream';
}

function normalizeVendorAssetBytes(entry, input) {
  const bytes = Buffer.isBuffer(input) ? input : Buffer.from(input || '');
  if (!entry || entry.normalization === undefined) return bytes;
  if (!NORMALIZED_VENDOR_TEXT_PATH_SET.has(entry.path)) {
    throw new Error('AlloFlow MCP vendor normalization is allowed only for an explicitly identified text asset: ' + String(entry.path || 'unknown'));
  }
  if (entry.normalization !== 'lf') {
    throw new Error('AlloFlow MCP vendor manifest contains an unsupported normalization policy: ' + String(entry.normalization));
  }
  const text = bytes.toString('utf8');
  if (!Buffer.from(text, 'utf8').equals(bytes)) {
    throw new Error('AlloFlow MCP vendor text asset is not valid UTF-8: ' + String(entry.path || 'unknown'));
  }
  return Buffer.from(text.replace(/\r\n?/g, '\n'), 'utf8');
}

function vendorContentType(name) {
  if (/\.wasm$/i.test(name)) return 'application/wasm';
  if (/\.json$/i.test(name)) return 'application/json';
  if (/\.css$/i.test(name)) return 'text/css';
  return 'application/javascript; charset=utf-8';
}

function bundledTesseractLanguages(files) {
  const langs = new Set();
  for (const name of (files instanceof Map ? files.keys() : Object.keys(files || {}))) {
    const m = /^tessdata\/([A-Za-z0-9_+-]+)\.traineddata(?:\.gz)?$/.exec(String(name).replace(/\\/g, '/'));
    if (m) langs.add(m[1]);
  }
  return [...langs].sort();
}

function buildSubstituteFontRoutes() {
  const routes = new Map();
  const addMirrors = (family, style, urls) => {
    const spec = Object.freeze({ family, style });
    for (const url of urls) routes.set(url, spec);
  };
  const styles = ['reg', 'bold', 'italic', 'bolditalic'];
  for (const style of styles) {
    const libName = 'LiberationSans-' + (style === 'reg' ? 'Regular' : style === 'bold' ? 'Bold' : style === 'italic' ? 'Italic' : 'BoldItalic') + '.ttf';
    addMirrors('sans', style, [
      'https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/standard_fonts/' + libName,
      'https://unpkg.com/pdfjs-dist@3.11.174/standard_fonts/' + libName,
    ]);
    const tinosName = style === 'reg' ? '400Regular/Tinos_400Regular.ttf'
      : style === 'bold' ? '700Bold/Tinos_700Bold.ttf'
        : style === 'italic' ? '400Regular_Italic/Tinos_400Regular_Italic.ttf'
          : '700Bold_Italic/Tinos_700Bold_Italic.ttf';
    addMirrors('times', style, [
      'https://cdn.jsdelivr.net/npm/@expo-google-fonts/tinos@0.4.2/' + tinosName,
      'https://unpkg.com/@expo-google-fonts/tinos@0.4.2/' + tinosName,
    ]);
    const serifName = 'DejaVuSerif' + (style === 'reg' ? '' : style === 'bold' ? '-Bold' : style === 'italic' ? '-Italic' : '-BoldItalic') + '.ttf';
    addMirrors('serif', style, [
      'https://cdn.jsdelivr.net/npm/dejavu-fonts-ttf@2.37/ttf/' + serifName,
      'https://unpkg.com/dejavu-fonts-ttf@2.37/ttf/' + serifName,
    ]);
    const monoName = 'DejaVuSansMono' + (style === 'reg' ? '' : style === 'bold' ? '-Bold' : style === 'italic' ? '-Oblique' : '-BoldOblique') + '.ttf';
    addMirrors('mono', style, [
      'https://cdn.jsdelivr.net/npm/dejavu-fonts-ttf@2.37/ttf/' + monoName,
      'https://unpkg.com/dejavu-fonts-ttf@2.37/ttf/' + monoName,
    ]);
  }
  addMirrors('sans', 'reg', [
    'https://cdn.jsdelivr.net/gh/notofonts/notofonts.github.io/fonts/NotoSans/hinted/ttf/NotoSans-Regular.ttf',
    'https://fastly.jsdelivr.net/gh/notofonts/notofonts.github.io/fonts/NotoSans/hinted/ttf/NotoSans-Regular.ttf',
  ]);
  addMirrors('sans', 'bold', [
    'https://cdn.jsdelivr.net/gh/notofonts/notofonts.github.io/fonts/NotoSans/hinted/ttf/NotoSans-Bold.ttf',
    'https://fastly.jsdelivr.net/gh/notofonts/notofonts.github.io/fonts/NotoSans/hinted/ttf/NotoSans-Bold.ttf',
  ]);
  return routes;
}
const SUBSTITUTE_FONT_ROUTES = buildSubstituteFontRoutes();

function buildFirstPartySubstituteFontRoutes() {
  const routes = new Map();
  const addFirstParty = (family, style, filename) => {
    const spec = Object.freeze({ family, style, filename });
    routes.set('http://127.0.0.1/app/vendor/fonts/substitutes/' + filename, spec);
    routes.set('https://alloflow-cdn.pages.dev/vendor/fonts/substitutes/' + filename, spec);
  };
  for (const style of ['reg', 'bold', 'italic', 'bolditalic']) {
    addFirstParty('sans', style, 'LiberationSans-' + (style === 'reg' ? 'Regular' : style === 'bold' ? 'Bold' : style === 'italic' ? 'Italic' : 'BoldItalic') + '.ttf');
    addFirstParty('times', style, style === 'reg' ? 'Tinos_400Regular.ttf' : style === 'bold' ? 'Tinos_700Bold.ttf' : style === 'italic' ? 'Tinos_400Regular_Italic.ttf' : 'Tinos_700Bold_Italic.ttf');
    addFirstParty('serif', style, 'DejaVuSerif' + (style === 'reg' ? '' : style === 'bold' ? '-Bold' : style === 'italic' ? '-Italic' : '-BoldItalic') + '.ttf');
    addFirstParty('mono', style, 'DejaVuSansMono' + (style === 'reg' ? '' : style === 'bold' ? '-Bold' : style === 'italic' ? '-Oblique' : '-BoldOblique') + '.ttf');
  }
  return routes;
}
const FIRST_PARTY_SUBSTITUTE_FONT_ROUTES = buildFirstPartySubstituteFontRoutes();

const LOCAL_FONT_CANDIDATES = Object.freeze({
  'sans:reg': Object.freeze(['LiberationSans-Regular.ttf', 'Arimo-Regular.ttf', 'arial.ttf', 'Arial.ttf', 'DejaVuSans.ttf']),
  'sans:bold': Object.freeze(['LiberationSans-Bold.ttf', 'Arimo-Bold.ttf', 'arialbd.ttf', 'Arial Bold.ttf', 'DejaVuSans-Bold.ttf']),
  'sans:italic': Object.freeze(['LiberationSans-Italic.ttf', 'Arimo-Italic.ttf', 'ariali.ttf', 'Arial Italic.ttf', 'DejaVuSans-Oblique.ttf']),
  'sans:bolditalic': Object.freeze(['LiberationSans-BoldItalic.ttf', 'Arimo-BoldItalic.ttf', 'arialbi.ttf', 'Arial Bold Italic.ttf', 'DejaVuSans-BoldOblique.ttf']),
  'times:reg': Object.freeze(['Tinos_400Regular.ttf', 'LiberationSerif-Regular.ttf', 'Tinos-Regular.ttf', 'times.ttf', 'Times New Roman.ttf', 'DejaVuSerif.ttf']),
  'times:bold': Object.freeze(['Tinos_700Bold.ttf', 'LiberationSerif-Bold.ttf', 'Tinos-Bold.ttf', 'timesbd.ttf', 'Times New Roman Bold.ttf', 'DejaVuSerif-Bold.ttf']),
  'times:italic': Object.freeze(['Tinos_400Regular_Italic.ttf', 'LiberationSerif-Italic.ttf', 'Tinos-Italic.ttf', 'timesi.ttf', 'Times New Roman Italic.ttf', 'DejaVuSerif-Italic.ttf']),
  'times:bolditalic': Object.freeze(['Tinos_700Bold_Italic.ttf', 'LiberationSerif-BoldItalic.ttf', 'Tinos-BoldItalic.ttf', 'timesbi.ttf', 'Times New Roman Bold Italic.ttf', 'DejaVuSerif-BoldItalic.ttf']),
  'serif:reg': Object.freeze(['DejaVuSerif.ttf', 'georgia.ttf', 'Georgia.ttf', 'LiberationSerif-Regular.ttf', 'times.ttf', 'Times New Roman.ttf']),
  'serif:bold': Object.freeze(['DejaVuSerif-Bold.ttf', 'georgiab.ttf', 'Georgia Bold.ttf', 'LiberationSerif-Bold.ttf', 'timesbd.ttf', 'Times New Roman Bold.ttf']),
  'serif:italic': Object.freeze(['DejaVuSerif-Italic.ttf', 'georgiai.ttf', 'Georgia Italic.ttf', 'LiberationSerif-Italic.ttf', 'timesi.ttf', 'Times New Roman Italic.ttf']),
  'serif:bolditalic': Object.freeze(['DejaVuSerif-BoldItalic.ttf', 'georgiaz.ttf', 'Georgia Bold Italic.ttf', 'LiberationSerif-BoldItalic.ttf', 'timesbi.ttf', 'Times New Roman Bold Italic.ttf']),
  'mono:reg': Object.freeze(['DejaVuSansMono.ttf', 'LiberationMono-Regular.ttf', 'Cousine-Regular.ttf', 'cour.ttf', 'Courier New.ttf', 'consola.ttf']),
  'mono:bold': Object.freeze(['DejaVuSansMono-Bold.ttf', 'LiberationMono-Bold.ttf', 'Cousine-Bold.ttf', 'courbd.ttf', 'Courier New Bold.ttf', 'consolab.ttf']),
  'mono:italic': Object.freeze(['DejaVuSansMono-Oblique.ttf', 'LiberationMono-Italic.ttf', 'Cousine-Italic.ttf', 'couri.ttf', 'Courier New Italic.ttf', 'consolai.ttf']),
  'mono:bolditalic': Object.freeze(['DejaVuSansMono-BoldOblique.ttf', 'LiberationMono-BoldItalic.ttf', 'Cousine-BoldItalic.ttf', 'courbi.ttf', 'Courier New Bold Italic.ttf', 'consolaz.ttf']),
});

function localFontRootsForPlatform(platform = process.platform, env = process.env) {
  if (platform === 'win32') {
    const winDir = (env && env.WINDIR) || 'C:\\Windows';
    return [{ dir: path.join(winDir, 'Fonts'), boundary: path.join(winDir, 'Fonts') }];
  }
  if (platform === 'darwin') {
    return [
      { dir: '/System/Library/Fonts/Supplemental', boundary: '/System/Library/Fonts' },
      { dir: '/Library/Fonts', boundary: '/Library/Fonts' },
    ];
  }
  return [
    { dir: '/usr/share/fonts/truetype/liberation', boundary: '/usr/share/fonts' },
    { dir: '/usr/share/fonts/truetype/liberation2', boundary: '/usr/share/fonts' },
    { dir: '/usr/share/fonts/truetype/croscore', boundary: '/usr/share/fonts' },
    { dir: '/usr/share/fonts/truetype/dejavu', boundary: '/usr/share/fonts' },
    { dir: '/usr/share/fonts/liberation', boundary: '/usr/share/fonts' },
    { dir: '/usr/share/fonts/dejavu', boundary: '/usr/share/fonts' },
  ];
}

function validateTrueTypeFontBuffer(buf) {
  if (!Buffer.isBuffer(buf) || buf.length < 12 || buf.length > MAX_LOCAL_FONT_BYTES) return false;
  const sfntVersion = buf.readUInt32BE(0);
  const isTrueType = sfntVersion === 0x00010000 || sfntVersion === 0x74727565;
  if (!isTrueType) return false;
  const numTables = buf.readUInt16BE(4);
  if (numTables < REQUIRED_TTF_TABLES.length || 12 + numTables * 16 > buf.length) return false;
  const found = new Set();
  let os2Offset = -1;
  let os2Length = 0;
  for (let i = 0; i < numTables; i++) {
    const off = 12 + i * 16;
    const tag = buf.subarray(off, off + 4).toString('latin1');
    const tblOffset = buf.readUInt32BE(off + 8);
    const tblLength = buf.readUInt32BE(off + 12);
    if (tblOffset > buf.length || tblLength > buf.length || tblOffset + tblLength > buf.length) return false;
    found.add(tag);
    if (tag === 'OS/2') {
      os2Offset = tblOffset;
      os2Length = tblLength;
    }
  }
  for (const req of REQUIRED_TTF_TABLES) {
    if (!found.has(req)) return false;
  }
  if (os2Offset >= 0 && os2Length >= 10) {
    const fsType = buf.readUInt16BE(os2Offset + 8);
    if ((fsType & 0x0002) !== 0) return false;
  }
  return true;
}

function isPathContainedInRoot(realCandidate, realBoundary, platform = process.platform) {
  const norm = (p) => (platform === 'win32' ? p.toLowerCase() : p);
  const sepChar = platform === 'win32' ? '\\' : '/';
  const cand = norm(realCandidate);
  const bound = norm(realBoundary);
  const sep = bound.endsWith(sepChar) ? '' : sepChar;
  return cand.startsWith(bound + sep);
}

function createDriverRuntimeAssets({ assetsRoot, repoRoot, mcpDir }) {
  const ASSETS_ROOT = assetsRoot;
  const REPO_ROOT = repoRoot || path.resolve(__dirname, '..', '..');
  const MCP_DIR = mcpDir || __dirname;

  let vendorBundleCache = null;
  let documentRuntimeCache = null;
  let mathSpeechRuntimeCache = null;
  let vendorPrehash = null;
  let vendorPrehashPromise = null;
  const localSubstituteFontCache = new Map();

  function readDocumentRuntime(root = ASSETS_ROOT) {
    const realRoot = fs.realpathSync(root);
    const read = (relative, maximum) => {
      if (typeof relative !== 'string' || !/^[A-Za-z0-9._/-]+$/.test(relative)
        || relative.split('/').some((part) => !part || part === '.' || part === '..')) {
        throw new Error('Unsafe document runtime path: ' + relative);
      }
      let absolute = realRoot;
      for (const part of relative.split('/')) {
        absolute = path.join(absolute, part);
        if (fs.lstatSync(absolute).isSymbolicLink()) throw new Error('Document runtime symlink: ' + relative);
      }
      const real = fs.realpathSync(absolute);
      const contained = path.relative(realRoot, real);
      if (!contained || contained === '..' || contained.startsWith('..' + path.sep) || path.isAbsolute(contained)) {
        throw new Error('Invalid document runtime file: ' + relative);
      }
      try {
        return readRegularFileBoundedNoFollow(real, maximum);
      } catch (_) {
        throw new Error('Invalid document runtime file: ' + relative);
      }
    };
    const sourceFiles = ['document_runtime_integrity.json', 'runtime_graph_delivery_policy.js', 'runtime_graph_host.js'];
    const manifest = JSON.parse(read(sourceFiles[0], 2 * 1024 * 1024).toString('utf8'), function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; });
    if (manifest.schemaVersion !== 1 || !manifest.assets || Array.isArray(manifest.assets)
      || !Object.keys(manifest.assets).length || !manifest.graphs) throw new Error('Invalid document runtime manifest');
    const files = new Map();
    for (const record of Object.values(manifest.assets)) {
      if (!record || typeof record.path !== 'string' || !record.path.startsWith('runtime_assets/document/')
        || !Number.isSafeInteger(record.bytes) || record.bytes < 1 || record.bytes > 128 * 1024 * 1024
        || !/^[a-f0-9]{96}$/.test(record.sha384) || !['script', 'worker', 'wasm', 'module'].includes(record.kind)
        || files.has(DOCUMENT_RUNTIME_PREFIX + record.path)) throw new Error('Invalid document runtime asset record');
      const bytes = read(record.path, record.bytes);
      const sha384 = crypto.createHash('sha384').update(bytes).digest('hex');
      if (bytes.length !== record.bytes || sha384 !== record.sha384) throw new Error('Document runtime hash mismatch: ' + record.path);
      files.set(DOCUMENT_RUNTIME_PREFIX + record.path, { body: bytes, kind: record.kind });
      sourceFiles.push(record.path);
    }
    const source = sourceFiles.slice(1, 3).map((name) => read(name, 2 * 1024 * 1024).toString('utf8')).join('\n');
    return { manifest, files, source, sourceFiles };
  }

  function loadDocumentRuntime() {
    if (documentRuntimeCache) return documentRuntimeCache;
    try {
      documentRuntimeCache = { ok: true, ...readDocumentRuntime() };
    } catch (error) {
      documentRuntimeCache = { ok: false, error: String((error && error.message) || error) };
    }
    return documentRuntimeCache;
  }

  function verifyDocumentRuntime() {
    const runtime = loadDocumentRuntime();
    return { hashVerified: runtime.ok, files: runtime.ok ? runtime.files.size : 0, error: runtime.error };
  }

  function loadMathSpeechRuntime(root = ASSETS_ROOT) {
    if (root === ASSETS_ROOT && mathSpeechRuntimeCache) return mathSpeechRuntimeCache;
    const result = { ok: false, files: new Map(), error: null };
    try {
      const baseReal = fs.realpathSync(root);
      const readSafe = (rel) => {
        const normRel = String(rel || '').replace(/\\/g, '/').replace(/^\/+/, '');
        const segs = normRel.split('/');
        if (!normRel || segs.some((s) => !s || s === '.' || s === '..')) throw new Error('Invalid math asset path: ' + rel);
        if (!/\.(?:js|json|css|woff2)$/i.test(normRel)) return null;
        let cur = baseReal;
        for (const seg of segs) {
          cur = path.join(cur, seg);
          const lst = fs.lstatSync(cur);
          if (lst.isSymbolicLink()) throw new Error('Symlink refused in math runtime: ' + normRel);
        }
        const realFile = fs.realpathSync(cur);
        if (!isPathContainedInRoot(realFile, baseReal)) throw new Error('Path escape in math runtime: ' + normRel);
        let body;
        try {
          body = readRegularFileBoundedNoFollow(realFile, 2 * 1024 * 1024);
        } catch (_) {
          return null;
        }
        if (body.length < 1) return null;
        const expectedSri = MATH_SPEECH_PINNED_SRI[normRel];
        if (expectedSri) {
          const actualSri = 'sha384-' + crypto.createHash('sha384').update(body).digest('base64');
          if (actualSri !== expectedSri) throw new Error('Math asset SRI mismatch: ' + normRel);
        }
        return body;
      };
      const loaderPath = path.join(baseReal, 'sre_loader.js');
      const assetsDir = path.join(baseReal, 'sre-assets');
      if (!fs.existsSync(loaderPath) || !fs.existsSync(assetsDir)) {
        result.error = 'sre_assets_absent';
        if (root === ASSETS_ROOT) mathSpeechRuntimeCache = result;
        return result;
      }
      const loaderBody = readSafe('sre_loader.js');
      if (!loaderBody) throw new Error('sre_loader.js unreadable');
      result.files.set('/app/sre_loader.js', { body: loaderBody, contentType: mathAssetContentType('sre_loader.js') });
      const walkDir = (dirAbs, relPrefix, depth) => {
        if (depth > 3) return;
        for (const ent of fs.readdirSync(dirAbs, { withFileTypes: true })) {
          if (ent.isSymbolicLink()) continue;
          const childAbs = path.join(dirAbs, ent.name);
          const childRel = relPrefix + '/' + ent.name;
          if (ent.isDirectory()) walkDir(childAbs, childRel, depth + 1);
          else if (ent.isFile() && /\.(?:js|json|css|woff2)$/i.test(ent.name)) {
            const body = readSafe(childRel);
            if (body) result.files.set('/app/' + childRel, { body, contentType: mathAssetContentType(childRel) });
          }
        }
      };
      walkDir(assetsDir, 'sre-assets', 0);
      for (const pinned of Object.keys(MATH_SPEECH_PINNED_SRI)) {
        if (!result.files.has('/app/' + pinned)) throw new Error('Required math runtime asset missing: ' + pinned);
      }
      result.ok = true;
    } catch (err) {
      result.ok = false;
      result.files = new Map();
      result.error = String((err && err.message) || err);
    }
    if (root === ASSETS_ROOT) mathSpeechRuntimeCache = result;
    return result;
  }

  function resolveVendorRoot() {
    const candidates = [
      path.join(MCP_DIR, 'vendor'),
      path.join(ASSETS_ROOT, 'vendor'),
    ];
    return candidates.find((root) => fs.existsSync(path.join(root, 'manifest.json'))) || candidates[0];
  }

  function prehashVendorBundle() {
    if (vendorPrehashPromise) return vendorPrehashPromise;
    vendorPrehashPromise = new Promise((resolve) => {
      let manifest;
      const root = resolveVendorRoot();
      try { manifest = JSON.parse(readRegularFileBoundedNoFollow(path.join(root, 'manifest.json'), 4 * 1024 * 1024, 'utf8'), function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; }); } catch (_) { return resolve(null); }
      const assetsBase = path.resolve(ASSETS_ROOT);
      const entries = (manifest && Array.isArray(manifest.files) ? manifest.files : [])
        .filter((e) => e && typeof e.path === 'string' && e.normalization === undefined && !e.path.includes('..'))
        .map((e) => {
          if (typeof e.assetsAlias === 'string' && /^runtime_assets\/document\/[A-Za-z0-9._/-]+$/.test(e.assetsAlias) && !e.assetsAlias.includes('..')) {
            return { path: e.path, absolute: path.resolve(assetsBase, ...e.assetsAlias.split('/')) };
          }
          return { path: e.path, absolute: path.resolve(root, e.path) };
        });
      if (!entries.length) return resolve(null);
      const source = `
        const { parentPort, workerData } = require('worker_threads');
        const fs = require('fs'); const crypto = require('crypto');
        const out = {};
        (async () => {
          for (const e of workerData.entries) {
            try {
              const before = fs.lstatSync(e.absolute);
              if (before.isSymbolicLink() || !before.isFile()) continue;
              const fd = fs.openSync(e.absolute, fs.constants.O_RDONLY | (fs.constants.O_NOFOLLOW || 0));
              let bytes = 0; let sha256; let after;
              try {
                const fst = fs.fstatSync(fd);
                if (!fst.isFile()) continue;
                const hash = crypto.createHash('sha256');
                const chunk = Buffer.allocUnsafe(256 * 1024);
                let n = 0;
                while ((n = fs.readSync(fd, chunk, 0, chunk.length, null)) > 0) {
                  bytes += n;
                  hash.update(n === chunk.length ? chunk : chunk.subarray(0, n));
                }
                sha256 = hash.digest('hex');
                after = fs.fstatSync(fd);
              } finally { fs.closeSync(fd); }
              if (before.size !== after.size || before.mtimeMs !== after.mtimeMs) continue;
              out[e.path] = { bytes, sha256, mtimeMs: after.mtimeMs, ctimeMs: after.ctimeMs };
            } catch (_) {}
          }
          parentPort.postMessage(out);
        })();`;
      let worker;
      try { worker = new Worker(source, { eval: true, workerData: { entries } }); } catch (_) { return resolve(null); }
      worker.once('message', (out) => { vendorPrehash = new Map(Object.entries(out || {})); resolve(vendorPrehash); });
      worker.once('error', () => resolve(null));
      worker.once('exit', () => resolve(vendorPrehash));
    });
    return vendorPrehashPromise;
  }

  function loadVendorBundle(opts) {
    const customRoots = opts && typeof opts === 'object' && (opts.vendorRoot || opts.assetsRoot);
    if (!customRoots && vendorBundleCache) return vendorBundleCache;
    const root = customRoots && opts.vendorRoot ? path.resolve(opts.vendorRoot) : resolveVendorRoot();
    const assetsBase = customRoots && opts.assetsRoot ? path.resolve(opts.assetsRoot) : path.resolve(ASSETS_ROOT);
    const manifestPath = path.join(root, 'manifest.json');
    let manifest;
    try { manifest = JSON.parse(readRegularFileBoundedNoFollow(manifestPath, 4 * 1024 * 1024, 'utf8'), function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; }); } catch (error) {
      throw new Error('AlloFlow MCP vendor manifest is missing or invalid: ' + manifestPath + ' (' + error.message + ')');
    }
    if (!manifest || manifest.schema !== 1 || !Array.isArray(manifest.files) || !manifest.files.length) {
      throw new Error('AlloFlow MCP vendor manifest has an unsupported schema: ' + manifestPath);
    }
    const files = new Map();
    for (const entry of manifest.files) {
      if (!entry || typeof entry.path !== 'string' || entry.path.startsWith('/') || entry.path.includes('..')
        || !/^[A-Za-z0-9._/-]+$/.test(entry.path) || !Number.isSafeInteger(entry.bytes)
        || (entry.normalization !== undefined && entry.normalization !== 'lf')
        || !/^[a-f0-9]{64}$/u.test(entry.sha256)) {
        throw new Error('AlloFlow MCP vendor manifest contains an unsafe entry: ' + JSON.stringify(entry));
      }
      let absolute;
      if (entry.assetsAlias !== undefined) {
        if (typeof entry.assetsAlias !== 'string'
          || entry.assetsAlias.startsWith('/')
          || entry.assetsAlias.includes('..')
          || !/^runtime_assets\/document\/[A-Za-z0-9._/-]+$/.test(entry.assetsAlias)) {
          throw new Error('AlloFlow MCP vendor manifest contains an unsafe assetsAlias: ' + JSON.stringify(entry));
        }
        absolute = path.resolve(assetsBase, ...entry.assetsAlias.split('/'));
        if (!absolute.startsWith(assetsBase + path.sep) || files.has(entry.path)) {
          throw new Error('AlloFlow MCP vendor manifest contains a duplicate or out-of-root assetsAlias: ' + entry.path);
        }
      } else {
        absolute = path.resolve(root, entry.path);
        if (!absolute.startsWith(path.resolve(root) + path.sep) || files.has(entry.path)) {
          throw new Error('AlloFlow MCP vendor manifest contains a duplicate or out-of-root entry: ' + entry.path);
        }
      }
      try {
        const lstat = fs.lstatSync(absolute);
        if (lstat.isSymbolicLink() || !lstat.isFile()) {
          throw new Error('symlink or non-regular file');
        }
      } catch (error) {
        throw new Error('AlloFlow MCP vendor asset is missing or unsafe: ' + entry.path + ' (' + error.message + ')');
      }
      const browserAsset = !entry.path.startsWith('epubcheck/');
      const pre = !customRoots && !browserAsset && entry.normalization === undefined && vendorPrehash ? vendorPrehash.get(entry.path) : null;
      let preStat = null;
      if (pre) { try { preStat = fs.lstatSync(absolute); } catch (_) { preStat = null; } }
      if (pre && preStat && !preStat.isSymbolicLink() && preStat.isFile() && preStat.size === entry.bytes && pre.bytes === entry.bytes && pre.sha256 === entry.sha256 && preStat.mtimeMs === pre.mtimeMs && preStat.ctimeMs === pre.ctimeMs) {
        files.set(entry.path, { path: absolute, body: null, bytes: entry.bytes, sha256: pre.sha256 });
        continue;
      }
      let bytes;
      try { bytes = normalizeVendorAssetBytes(entry, readRegularFileBoundedNoFollow(absolute, 128 * 1024 * 1024)); } catch (error) {
        throw new Error('AlloFlow MCP vendor asset is missing: ' + entry.path + ' (' + error.message + ')');
      }
      const sha256 = crypto.createHash('sha256').update(bytes).digest('hex');
      if (bytes.length !== entry.bytes || sha256 !== entry.sha256) {
        throw new Error('AlloFlow MCP vendor asset failed hash verification: ' + entry.path);
      }
      files.set(entry.path, { path: absolute, body: browserAsset ? bytes : null, bytes: entry.bytes, sha256 });
    }
    const result = { root, files };
    if (!customRoots) vendorBundleCache = result;
    return result;
  }

  function verifyVendorBundle(opts) {
    try {
      const bundle = loadVendorBundle(opts);
      return { present: true, hashVerified: true, root: bundle.root, files: bundle.files.size };
    } catch (error) {
      return { present: false, hashVerified: false, root: null, files: 0, error: String((error && error.message) || error) };
    }
  }

  function vendorAssetPath(name) {
    const asset = loadVendorBundle().files.get(name);
    if (!asset) throw new Error('AlloFlow MCP vendor asset is not in the manifest: ' + name);
    return asset.path;
  }

  function vendorAssetUrl(name) {
    if (!loadVendorBundle().files.has(name)) throw new Error('AlloFlow MCP vendor asset is not in the manifest: ' + name);
    const encoded = name.split('/').map((part) => encodeURIComponent(part)).join('/');
    return 'http://127.0.0.1' + VENDOR_BOOT_PATH + encoded;
  }

  function vendoredSubstituteFontRoots() {
    const seen = new Set();
    const roots = [];
    for (const base of [ASSETS_ROOT, REPO_ROOT]) {
      if (!base) continue;
      const dir = path.join(base, 'vendor', 'fonts', 'substitutes');
      if (seen.has(dir)) continue;
      seen.add(dir);
      try {
        if (fs.existsSync(dir)) roots.push({ dir, boundary: dir });
      } catch (_) {}
    }
    return roots;
  }

  function resolveLocalSubstituteFont(family, style, options) {
    const key = String(family || '') + ':' + String(style || '');
    const candidates = LOCAL_FONT_CANDIDATES[key];
    if (!candidates) return null;
    const useCache = !(options && options.roots);
    if (useCache && localSubstituteFontCache.has(key)) return localSubstituteFontCache.get(key);

    const platform = (options && options.platform) || process.platform;
    const roots = (options && options.roots) || [...vendoredSubstituteFontRoots(), ...localFontRootsForPlatform(platform)];
    let resolved = null;
    for (const entry of roots) {
      const dir = typeof entry === 'string' ? entry : entry.dir;
      const boundary = typeof entry === 'string' ? entry : (entry.boundary || entry.dir);
      let realDir;
      let realBoundary;
      try {
        realDir = fs.realpathSync(dir);
        realBoundary = fs.realpathSync(boundary);
      } catch (_) {
        continue;
      }
      for (const basename of candidates) {
        if (!basename || basename.includes('/') || basename.includes('\\') || basename.includes('..')) continue;
        const candidatePath = path.join(realDir, basename);
        let realCandidate;
        try {
          realCandidate = fs.realpathSync(candidatePath);
          if (!isPathContainedInRoot(realCandidate, realBoundary, platform)) continue;
          const bytes = readRegularFileBoundedNoFollow(realCandidate, MAX_LOCAL_FONT_BYTES);
          if (bytes.length < 12) continue;
          if (!validateTrueTypeFontBuffer(bytes)) continue;
          resolved = { bytes, filePath: realCandidate, family, style };
          break;
        } catch (_) {
          continue;
        }
      }
      if (resolved) break;
    }
    if (useCache) localSubstituteFontCache.set(key, resolved);
    return resolved;
  }

  return {
    VENDOR_BOOT_PATH,
    VENDOR_BOOT_URL,
    DOCUMENT_RUNTIME_PREFIX,
    MATH_SPEECH_PINNED_SRI,
    NORMALIZED_VENDOR_TEXT_PATHS,
    SUBSTITUTE_FONT_ROUTES,
    FIRST_PARTY_SUBSTITUTE_FONT_ROUTES,
    readDocumentRuntime,
    loadDocumentRuntime,
    verifyDocumentRuntime,
    mathAssetContentType,
    loadMathSpeechRuntime,
    prehashVendorBundle,
    normalizeVendorAssetBytes,
    resolveVendorRoot,
    vendorContentType,
    bundledTesseractLanguages,
    loadVendorBundle,
    verifyVendorBundle,
    vendorAssetPath,
    vendorAssetUrl,
    vendoredSubstituteFontRoots,
    localFontRootsForPlatform,
    validateTrueTypeFontBuffer,
    isPathContainedInRoot,
    resolveLocalSubstituteFont,
  };
}

module.exports = {
  createDriverRuntimeAssets,
  VENDOR_BOOT_PATH,
  VENDOR_BOOT_URL,
  DOCUMENT_RUNTIME_PREFIX,
  MATH_SPEECH_PINNED_SRI,
  NORMALIZED_VENDOR_TEXT_PATHS,
  SUBSTITUTE_FONT_ROUTES,
  FIRST_PARTY_SUBSTITUTE_FONT_ROUTES,
  mathAssetContentType,
  normalizeVendorAssetBytes,
  vendorContentType,
  bundledTesseractLanguages,
  localFontRootsForPlatform,
  validateTrueTypeFontBuffer,
  isPathContainedInRoot,
};
