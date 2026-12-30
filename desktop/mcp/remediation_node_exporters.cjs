'use strict';
/**
 * Zero-Chromium Node fast path for deterministic MCP document exports & read-along assembly.
 *
 * Executes the React-free document_exporters_module.js (~238 KB, with fallback to
 * view_pdf_audit_module.js when absent) inside a sandboxed vm.Context backed by
 * jsdom, with zero network egress and zero Chromium launch overhead.
 *
 * Supported operations:
 *   - Alt formats (exportAltFormatNode): epub, daisy, brf / braille
 *   - Accessible Office (exportAccessibleOfficeNode): docx, odt
 *     (pptx requires the external PptxGenJS library and returns { supported: false })
 *   - Narration text / planning / cached read-along assembly:
 *     buildNarrationTextNode, planDocumentNode, assembleReadAlongHtmlNode, assembleReadAlongEpubFilesNode
 *
 * If jsdom is unavailable, the caller explicitly opts out, or a DOM operation
 * fails with an unsupported-DOM error, this module returns { supported: false, reason }
 * so remediation_headless_driver.cjs / remediation_narration.cjs falls back transparently to Chromium.
 */

const fs = require('fs');
const path = require('path');
const vm = require('vm');
const crypto = require('crypto');
const { zipFileMap } = require('./zip_writer.cjs');
const {
  EXPORT_MODULE,
  LEGACY_EXPORT_MODULE,
  resolveExportModule,
  ALT_FORMATS,
  OFFICE_FORMATS,
  OFFLINE_REACT_STUB,
  OFFLINE_JSZIP_SHIM,
  OFFLINE_DOCX_SHIM,
  runOfflineZip,
} = require('./offline_export_shims.cjs');

const REPO_ROOT = path.resolve(__dirname, '..', '..');

function defaultAssetsRoot() {
  if (process.env.ALLOFLOW_MCP_ASSETS_DIR) return path.resolve(process.env.ALLOFLOW_MCP_ASSETS_DIR);
  if (fs.existsSync(path.join(REPO_ROOT, EXPORT_MODULE)) || fs.existsSync(path.join(REPO_ROOT, LEGACY_EXPORT_MODULE))) return REPO_ROOT;
  return path.resolve(__dirname, '..', 'assets');
}

// Use the same field filter in Chromium's print document and in static
// editions. Only the local generated helper is code. The document has
// already been loaded as markup with its scripts disabled.
async function preparePrintableFields(page, blankPasswordWidgets = false) {
  const helper = fs.readFileSync(path.join(defaultAssetsRoot(), 'document_narration_text_module.js'), 'utf8');
  return page.evaluate(`(() => {
    ${helper}
    const selector = 'input,textarea,select';
    const originalCount = document.querySelectorAll(selector).length;
    AlloNarrationText.prepareFields(document, false, { blankPasswordWidgets: ${blankPasswordWidgets === true} });
    return originalCount - document.querySelectorAll(selector).length;
  })()`);
}

function defaultLoadJsdom() {
  try {
    return require('jsdom');
  } catch (_) {
    return null;
  }
}

function encodeBase64Binary(str) {
  return Buffer.from(String(str == null ? '' : str), 'latin1').toString('base64');
}

function decodeBase64Binary(b64) {
  return Buffer.from(String(b64 == null ? '' : b64).replace(/\s+/g, ''), 'base64').toString('latin1');
}

// Cached sandboxed module runtime keyed by modulePath + mtimeMs + size so repeat exports
// take single-digit milliseconds without re-parsing the ~1.4 MB view_pdf_audit_module.js.
let _cachedRuntime = null;

function resetNodeExporterCache() {
  if (_cachedRuntime && _cachedRuntime.dom && _cachedRuntime.dom.window && typeof _cachedRuntime.dom.window.close === 'function') {
    try { _cachedRuntime.dom.window.close(); } catch (_) {}
  }
  _cachedRuntime = null;
}

const MAX_EXPORT_ASSET_BYTES = 16 * 1024 * 1024;

function readAssetTextBoundedNoFollow(filePath, maxBytes = MAX_EXPORT_ASSET_BYTES) {
  const ls = fs.lstatSync(filePath);
  if (ls.isSymbolicLink() || !ls.isFile() || ls.size > maxBytes) {
    throw new Error('Export runtime asset rejected (symlink, non-file, or exceeds limit): ' + path.basename(filePath));
  }
  const fd = fs.openSync(filePath, fs.constants.O_RDONLY | (fs.constants.O_NOFOLLOW || 0));
  try {
    const st = fs.fstatSync(fd);
    if (!st.isFile() || st.size > maxBytes) {
      throw new Error('Export runtime asset rejected after open: ' + path.basename(filePath));
    }
    return { text: fs.readFileSync(fd, 'utf8'), size: st.size, mtimeMs: st.mtimeMs };
  } finally {
    fs.closeSync(fd);
  }
}

function loadExportRuntime(opts) {
  const o = opts || {};
  if (o.disableNodeFastPath === true || process.env.ALLOFLOW_MCP_DISABLE_NODE_EXPORTERS === '1') {
    return { supported: false, reason: 'disabled' };
  }
  const jsdomMod = typeof o._loadJsdom === 'function' ? o._loadJsdom() : defaultLoadJsdom();
  if (!jsdomMod || typeof jsdomMod.JSDOM !== 'function') {
    return { supported: false, reason: 'jsdom-unavailable' };
  }
  const assetsRoot = o.assetsRoot ? path.resolve(o.assetsRoot) : defaultAssetsRoot();
  const resolved = resolveExportModule(assetsRoot);
  const modulePath = resolved.modulePath;
  if (resolved.missing || !fs.existsSync(modulePath)) {
    return { supported: false, reason: 'export-module-missing', modulePath };
  }
  let stat;
  try {
    stat = fs.lstatSync(modulePath);
    if (stat.isSymbolicLink() || !stat.isFile() || stat.size > MAX_EXPORT_ASSET_BYTES) {
      return { supported: false, reason: 'export-module-unreadable', modulePath };
    }
  } catch (_) {
    return { supported: false, reason: 'export-module-unreadable', modulePath };
  }
  const cacheKey = modulePath + ':' + stat.size + ':' + Math.trunc(stat.mtimeMs);
  if (!o.freshContext && _cachedRuntime && _cachedRuntime.cacheKey === cacheKey) {
    return { supported: true, runtime: _cachedRuntime };
  }

  const { JSDOM } = jsdomMod;
  const dom = new JSDOM('<!doctype html><html><head></head><body></body></html>', {
    url: 'http://127.0.0.1/',
    pretendToBeVisual: false,
  });
  const win = dom.window;
  const silentConsole = {
    log() {},
    info() {},
    warn() {},
    error() {},
    debug() {},
  };
  const BlobCtor = typeof globalThis.Blob === 'function' ? globalThis.Blob : win.Blob;
  const URLCtor = typeof globalThis.URL === 'function' ? globalThis.URL : win.URL;
  const URLSearchParamsCtor = typeof globalThis.URLSearchParams === 'function' ? globalThis.URLSearchParams : win.URLSearchParams;
  const TextEncoderCtor = typeof globalThis.TextEncoder === 'function' ? globalThis.TextEncoder : win.TextEncoder;
  const TextDecoderCtor = typeof globalThis.TextDecoder === 'function' ? globalThis.TextDecoder : win.TextDecoder;
  const webCrypto = (globalThis.crypto && typeof globalThis.crypto.randomUUID === 'function')
    ? globalThis.crypto
    : { randomUUID: () => crypto.randomUUID(), getRandomValues: (arr) => crypto.randomFillSync(arr) };

  // Attach offline shims & guards directly on the jsdom window so both global and window.* lookups match.
  win._isDesktopBundledApp = true;
  win.__alloOfflineZip = runOfflineZip;
  win.atob = decodeBase64Binary;
  win.btoa = encodeBase64Binary;
  win.Blob = BlobCtor;
  win.TextEncoder = TextEncoderCtor;
  win.TextDecoder = TextDecoderCtor;
  win.URL = URLCtor;
  win.URLSearchParams = URLSearchParamsCtor;
  win.console = silentConsole;
  win.fetch = () => Promise.reject(new Error('Network access is disabled in node-fast exporter'));

  const sandbox = {
    window: win,
    self: win,
    document: win.document,
    DOMParser: win.DOMParser,
    XMLSerializer: win.XMLSerializer,
    Node: win.Node,
    NodeFilter: win.NodeFilter,
    HTMLElement: win.HTMLElement,
    Element: win.Element,
    Document: win.Document,
    DocumentFragment: win.DocumentFragment,
    Text: win.Text,
    Comment: win.Comment,
    SVGElement: win.SVGElement,
    atob: decodeBase64Binary,
    btoa: encodeBase64Binary,
    TextEncoder: TextEncoderCtor,
    TextDecoder: TextDecoderCtor,
    URL: URLCtor,
    URLSearchParams: URLSearchParamsCtor,
    Blob: BlobCtor,
    crypto: webCrypto,
    Uint8Array,
    Int8Array,
    Uint16Array,
    Int16Array,
    Uint32Array,
    Int32Array,
    Float32Array,
    Float64Array,
    DataView,
    ArrayBuffer,
    Map,
    Set,
    WeakMap,
    WeakSet,
    Intl,
    console: silentConsole,
    setTimeout,
    clearTimeout,
    setInterval,
    clearInterval,
    queueMicrotask,
    structuredClone: typeof globalThis.structuredClone === 'function' ? globalThis.structuredClone : undefined,
    fetch: win.fetch,
  };
  sandbox.globalThis = sandbox;

  const ctx = vm.createContext(sandbox);
  try {
    if (resolved.needsReactStub) {
      vm.runInContext(OFFLINE_REACT_STUB, ctx, { filename: 'alloflow-offline-react-stub.js' });
    }
    vm.runInContext(OFFLINE_JSZIP_SHIM, ctx, { filename: 'alloflow-offline-jszip-shim.js' });
    vm.runInContext(OFFLINE_DOCX_SHIM, ctx, { filename: 'alloflow-offline-docx-shim.js' });
    const moduleSource = readAssetTextBoundedNoFollow(modulePath, MAX_EXPORT_ASSET_BYTES).text;
    vm.runInContext(moduleSource, ctx, { filename: resolved.fileName });
  } catch (err) {
    try { win.close(); } catch (_) {}
    throw err;
  }

  const mods = win.AlloModules || {};
  if (!mods.AltFormatExports || typeof mods.AltFormatExports.epub !== 'function') {
    try { win.close(); } catch (_) {}
    return { supported: false, reason: 'alt-format-exports-unavailable' };
  }

  const runtime = {
    cacheKey,
    assetsRoot,
    exportModule: resolved.fileName,
    reactFree: !resolved.needsReactStub,
    dom,
    ctx,
    window: win,
    AltFormatExports: mods.AltFormatExports,
    AccessibleOfficeExport: mods.AccessibleOfficeExport || null,
    DocumentNarrationExports: mods.DocumentNarrationExports || null,
  };
  if (!o.freshContext) {
    resetNodeExporterCache();
    _cachedRuntime = runtime;
  }
  return { supported: true, runtime };
}

function isNodeExporterAvailable(opts) {
  const loaded = loadExportRuntime(opts);
  return loaded.supported === true;
}

const BRF_TYPOGRAPHY_REPLACEMENTS = [
  [/[\u00A0\u2002\u2003\u2007\u2009\u202F]/g, ' '],
  [/[\u200B-\u200D\uFEFF\u00AD]/g, ''],
  [/\u2044/g, '/'],
  [/\u2191/g, ' (up) '],
  [/\u2193/g, ' (down) '],
  [/[\u2610\u25A1\u25A2\u25FB]/g, ' [ ] '],
  [/[\u2611\u2612]/g, ' [x] '],
  [/[\u2713\u2714\u2705]/g, ' [checked] '],
  [/[\u2717\u2718]/g, ' [x] '],
  [/[\u25B8\u25BA\u25B6\u25AA\u25AB\u25CF\u25CB\u25E6\u2023]/g, '- '],
  // Wave 52: real dropped STEM footnote/diacritic/Latin symbols found on UMaine research PDFs
  // (Greek letters α–Ω and math signs ± ≤ ≥ ≈ ≠ × ÷ ° ∞ ² ³ − · are intentionally preserved for
  // AltFormatExports.braille's native UEB Grade-1 braille output; non-Latin author scripts stay honestly dropped).
  [/\u00B4/g, "'"],
  [/\u2020/g, ' [dagger] '],
  [/\u2021/g, ' [double-dagger] '],
  [/\u2217/g, '*'],
  [/\u02DA/g, ' deg'],
  [/[\u00A8\u00B8]/g, ''],
  [/\u00F8/g, 'o'],
  [/\u00D8/g, 'O'],
  [/\u00DF/g, 'ss'],
  [/\u0131/g, 'i'],
];

function normalizeTypographyForBrf(text) {
  let out = String(text == null ? '' : text);
  let replaced = 0;
  for (const [re, rep] of BRF_TYPOGRAPHY_REPLACEMENTS) {
    out = out.replace(re, (m) => {
      replaced += m.length;
      return rep;
    });
  }
  return { text: out, replaced };
}

const SENSITIVE_AUTOCOMPLETE_TOKENS = new Set([
  'current-password',
  'new-password',
  'one-time-code',
  'cc-number',
  'cc-csc',
  'cc-exp',
  'cc-exp-month',
  'cc-exp-year',
]);

function isHiddenOrInertNode(el) {
  let cur = el;
  while (cur && cur.nodeType === 1) {
    if (cur.hasAttribute('hidden') || cur.hasAttribute('inert')) return true;
    const ariaHidden = String(cur.getAttribute('aria-hidden') || '').trim().toLowerCase();
    if (ariaHidden === 'true') return true;
    const style = String(cur.getAttribute('style') || '');
    if (/(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*hidden)\b/i.test(style)) return true;
    cur = cur.parentElement;
  }
  return false;
}

function isSensitiveFormControl(el, type) {
  if (type === 'password') return true;
  const ac = String((el && el.getAttribute && el.getAttribute('autocomplete')) || '').trim().toLowerCase();
  if (!ac) return false;
  return ac.split(/\s+/).some((tok) => SENSITIVE_AUTOCOMPLETE_TOKENS.has(tok));
}

function getControlLabelText(doc, el, labelByFor, opts) {
  const allowPlaceholder = !(opts && opts.allowPlaceholder === false);
  const labelledBy = (el.getAttribute('aria-labelledby') || '').trim();
  if (labelledBy && doc && typeof doc.getElementById === 'function') {
    const parts = labelledBy.split(/\s+/).map((refId) => {
      const target = doc.getElementById(refId);
      return target ? (target.textContent || '').replace(/\s+/g, ' ').trim() : '';
    }).filter(Boolean);
    if (parts.length) return parts.join(' ');
  }
  const aria = (el.getAttribute('aria-label') || '').replace(/\s+/g, ' ').trim();
  if (aria) return aria;
  const id = (el.getAttribute('id') || '').trim();
  if (id && labelByFor.has(id)) {
    const t = labelByFor.get(id).text;
    if (t) return t;
  }
  const parentLabel = el.closest && el.closest('label');
  if (parentLabel) {
    const clone = parentLabel.cloneNode(true);
    clone.querySelectorAll('input,select,textarea,button').forEach((n) => n.remove());
    const t = (clone.textContent || '').replace(/\s+/g, ' ').trim();
    if (t) return t;
  }
  const dataLabel = (el.getAttribute('data-label') || '').replace(/\s+/g, ' ').trim();
  if (dataLabel) return dataLabel;
  if (allowPlaceholder) {
    const placeholder = (el.getAttribute('placeholder') || '').replace(/\s+/g, ' ').trim();
    if (placeholder) return placeholder;
  }
  const name = (el.getAttribute('name') || '').replace(/\s+/g, ' ').trim();
  return name || 'field';
}

const ALT_EXPORT_CHROME_SELECTOR = [
  '[data-allo-udl-bar="1"]',
  '[data-allo-udl-mask="1"]',
  '[data-allo-low-vision-bar="1"]',
  '[data-allo-lang-switcher]',
  '[data-allo-bilingual-review]',
  '[data-allo-bi-en-pane]',
  '[data-allo-translation-note]',
  '#allo-reader-bar',
  '#allo-reader-ruler',
  '#allo-lv-bar',
  '.allo-lv-bar',
  '.allo-lang-switcher',
  '#allo-udl-mask',
  '[data-allo-karaoke="1"]',
  '[data-allo-nocost-qa="1"]',
  '[data-allo-advisory-banner="1"]',
  '[data-allo-review-chrome]',
  '[data-allo-review-banner="1"]',
  '[data-allo-framing-banner="1"]',
  '[data-allo-hotspot-overlay]',
  '.allo-hotspot-overlay',
  '.allo-translation-draft-banner',
  '.allo-advisory-banner',
  '.allo-qa-banner',
  '.allo-review-banner',
  '.allo-draft-banner',
  'nav.skip-nav',
  'a.skip-link',
  '.allo-skip-link',
].join(',');

function normalizeHtmlForAltFormatExport(html, opts) {
  const src = String(html == null ? '' : html);
  const o = opts || {};
  const stats = { imagesReplaced: 0, controlsReplaced: 0, typographyCharsNormalized: 0, chromeBlocksRemoved: 0 };
  if (!src || o.normalizeRichContent === false) return { html: src, stats };

  const format = String(o.format || '').toLowerCase();
  const stripChromeOnly = o.stripChromeOnly === true;
  const wantTypography = !stripChromeOnly && (o.normalizeTypography === true || format === 'brf');
  const maybeRelativeImg = !stripChromeOnly && /<img\b/i.test(src);
  const maybeOfficeAltOrMath = stripChromeOnly && (format === 'docx' || format === 'odt') && /<(?:img|math)\b/i.test(src);
  const maybeFormControl = !stripChromeOnly && /<(?:input|select|textarea)\b/i.test(src);
  const maybeScriptOrTemplate = /<(?:script|template)\b/i.test(src);
  const maybeAlloChrome = /data-allo-(?:udl-bar|udl-mask|low-vision-bar|lang-switcher|bilingual-review|bi-en-pane|translation-note|karaoke|nocost-qa|advisory-banner|review-chrome|review-banner|framing-banner|hotspot-overlay)|allo-(?:lv-bar|lang-switcher|reader-bar|reader-ruler|udl-mask|hotspot-overlay|translation-draft-banner|advisory-banner|qa-banner|review-banner|draft-banner|skip-link)|\bskip-(?:nav|link)\b/i.test(src);
  const maybeBrfChars = wantTypography && /[\u00A0\u00A8\u00AD\u00B4\u00B8\u00D8\u00DF\u00F8\u0131\u02DA\u2002\u2003\u2007\u2009\u200B-\u200D\u2020\u2021\u2023\u202F\u2044\u2191\u2193\u2217\u25A1\u25A2\u25AA\u25AB\u25B6\u25B8\u25BA\u25CB\u25CF\u25E6\u25FB\u2610-\u2612\u2705\u2713\u2714\u2717\u2718\uFEFF]/.test(src);

  if (!maybeRelativeImg && !maybeOfficeAltOrMath && !maybeFormControl && !maybeScriptOrTemplate && !maybeAlloChrome && !maybeBrfChars) {
    return { html: src, stats };
  }

  let win = o._window || null;
  let ownedWin = null;
  if (!win) {
    const jsdomMod = typeof o._loadJsdom === 'function' ? o._loadJsdom() : defaultLoadJsdom();
    if (!jsdomMod || typeof jsdomMod.JSDOM !== 'function') return { html: src, stats };
    ownedWin = new jsdomMod.JSDOM('<!doctype html><html><head></head><body></body></html>').window;
    win = ownedWin;
  }
  try {
    const doc = new win.DOMParser().parseFromString(src, 'text/html');
    if (!doc || !doc.body) return { html: src, stats };

    let changed = false;
    if (maybeScriptOrTemplate) {
      doc.querySelectorAll('script,template').forEach((el) => {
        el.remove();
        changed = true;
      });
    }
    if (maybeAlloChrome) {
      doc.body.querySelectorAll(ALT_EXPORT_CHROME_SELECTOR).forEach((el) => {
        if (el.parentNode) {
          el.remove();
          stats.chromeBlocksRemoved += 1;
          changed = true;
        }
      });
    }

  const resolvedSet = new Set(Array.isArray(o.resolvedImageSrcs) ? o.resolvedImageSrcs.map((s) => String(s || '').trim()) : []);
  if (maybeRelativeImg) {
    const imgs = Array.from(doc.body.querySelectorAll('img'));
    for (const img of imgs) {
      const rawSrc = (img.getAttribute('src') || '').trim();
      const isData = /^data:/i.test(rawSrc);
      const isRemote = /^(?:https?:)?\/\//i.test(rawSrc);
      if (isData || isRemote || (rawSrc && resolvedSet.has(rawSrc))) continue;
      const desc = (img.getAttribute('alt') || img.getAttribute('aria-label') || img.getAttribute('title') || '').replace(/\s+/g, ' ').trim();
      if (desc) {
        const span = doc.createElement('span');
        span.setAttribute('class', 'allo-img-placeholder');
        span.textContent = `[Image description: ${desc}]`;
        img.replaceWith(doc.createTextNode(' '), span, doc.createTextNode(' '));
      } else {
        img.remove();
      }
      stats.imagesReplaced += 1;
      changed = true;
    }
  }

  if (maybeOfficeAltOrMath) {
    // Preserve image alt text integrity (promote aria-labelledby / aria-label / figcaption when alt is missing)
    // and ensure <math> elements with spoken descriptions retain accessible text fallback in offline DOCX/ODT.
    doc.body.querySelectorAll('img').forEach((img) => {
      const role = String(img.getAttribute('role') || '').trim().toLowerCase();
      if (role === 'presentation' || role === 'none' || img.getAttribute('aria-hidden') === 'true') return;
      if (img.hasAttribute('alt')) {
        const curAlt = (img.getAttribute('alt') || '').trim();
        if (curAlt) return;
        // Explicit empty alt="" means decorative unless labelled via aria-label/aria-labelledby
        if (!img.getAttribute('aria-label') && !img.getAttribute('aria-labelledby')) return;
      }
      let derived = (img.getAttribute('aria-label') || '').replace(/\s+/g, ' ').trim();
      if (!derived) {
        const lby = (img.getAttribute('aria-labelledby') || '').trim();
        if (lby) {
          derived = lby.split(/\s+/).map((id) => {
            const target = doc.getElementById(id);
            return target ? (target.textContent || '').replace(/\s+/g, ' ').trim() : '';
          }).filter(Boolean).join(' ').trim();
        }
      }
      if (!derived) {
        const fig = img.closest && img.closest('figure');
        const cap = fig && fig.querySelector('figcaption');
        if (cap) derived = (cap.textContent || '').replace(/\s+/g, ' ').trim();
      }
      if (derived) {
        img.setAttribute('alt', derived);
        changed = true;
      }
    });
    doc.body.querySelectorAll('math').forEach((m) => {
      const spoken = (m.getAttribute('aria-label') || m.getAttribute('alttext') || m.getAttribute('data-allo-spoken') || '').replace(/\s+/g, ' ').trim();
      if (!spoken || /\b(?:Temml|KaTeX)?\s*ParseError\s*:/i.test(spoken)) return;
      if (!m.getAttribute('alttext')) {
        m.setAttribute('alttext', spoken);
        changed = true;
      }
      const clone = m.cloneNode(true);
      clone.querySelectorAll('annotation,annotation-xml').forEach((a) => a.remove());
      const visText = (clone.textContent || '').replace(/\s+/g, ' ').trim();
      if (!visText) {
        const mtext = doc.createElement('mtext');
        mtext.textContent = spoken;
        m.appendChild(mtext);
        changed = true;
      }
    });
  }

  if (maybeFormControl) {
    const labelByFor = new Map();
    doc.body.querySelectorAll('label[for]').forEach((lbl) => {
      const fid = (lbl.getAttribute('for') || '').trim();
      if (!fid) return;
      const clone = lbl.cloneNode(true);
      clone.querySelectorAll('input,select,textarea,button').forEach((n) => n.remove());
      const text = (clone.textContent || '').replace(/\s+/g, ' ').trim();
      if (text && !labelByFor.has(fid)) labelByFor.set(fid, { el: lbl, text });
    });

    const controls = Array.from(doc.body.querySelectorAll('input,select,textarea'));
    const labelsToRemove = new Set();
    for (const el of controls) {
      if (!el.parentNode) continue;
      const tag = String(el.tagName || '').toLowerCase();
      const type = String(el.getAttribute('type') || 'text').toLowerCase();
      if (
        isHiddenOrInertNode(el) ||
        (tag === 'input' && (type === 'hidden' || type === 'file' || type === 'submit' || type === 'reset' || type === 'button' || type === 'image'))
      ) {
        el.remove();
        changed = true;
        continue;
      }
      const sensitive = isSensitiveFormControl(el, type);
      const label = getControlLabelText(doc, el, labelByFor, { allowPlaceholder: !sensitive });
      let marker = '';
      if (tag === 'input' && type === 'checkbox') {
        marker = el.hasAttribute('checked') ? `[Checkbox (checked): ${label}]` : `[Checkbox: ${label}]`;
      } else if (tag === 'input' && type === 'radio') {
        marker = el.hasAttribute('checked') ? `[Option (selected): ${label}]` : `[Option: ${label}]`;
      } else if (tag === 'select') {
        const optsList = Array.from(el.querySelectorAll('option'))
          .map((opt) => ({
            text: (opt.textContent || '').replace(/\s+/g, ' ').trim(),
            selected: opt.hasAttribute('selected'),
            val: (opt.getAttribute('value') || '').trim(),
          }))
          .filter((opt) => opt.text && !/^--\s*select\b/i.test(opt.text));
        const selectedOpts = optsList.filter((opt) => opt.selected && opt.text);
        if (selectedOpts.length) {
          marker = `[Fill-in: ${label} (${selectedOpts.map((x) => x.text).join(', ')})]`;
        } else if (optsList.length) {
          marker = `[Fill-in: ${label} (options: ${optsList.slice(0, 8).map((x) => x.text).join(', ')})]`;
        } else {
          marker = `[Fill-in: ${label}]`;
        }
      } else if (tag === 'textarea') {
        const val = sensitive ? '' : (el.textContent || '').replace(/\s+/g, ' ').trim();
        marker = val ? `[Fill-in: ${label}: ${val}]` : `[Fill-in: ${label}]`;
      } else {
        const val = sensitive ? '' : (el.getAttribute('value') || '').replace(/\s+/g, ' ').trim();
        marker = val ? `[Fill-in: ${label} = ${val}]` : `[Fill-in: ${label}]`;
      }

      const elId = (el.getAttribute('id') || '').trim();
      const span = doc.createElement('span');
      span.setAttribute('class', 'allo-form-control-placeholder');
      if (elId) span.setAttribute('id', elId);
      span.textContent = marker;

      const parentLabel = el.closest && el.closest('label');
      if (parentLabel && parentLabel.querySelectorAll('input,select,textarea').length === 1 && !parentLabel.querySelector('table,ul,ol,div,p,h1,h2,h3,h4,h5,h6')) {
        if (!elId) {
          const parentId = (parentLabel.getAttribute('id') || '').trim();
          if (parentId) span.setAttribute('id', parentId);
        }
        parentLabel.replaceWith(doc.createTextNode(' '), span, doc.createTextNode(' '));
      } else {
        const linked = elId ? labelByFor.get(elId) : null;
        if (
          linked &&
          linked.el &&
          !linked.el.contains(el) &&
          linked.el.parentElement === el.parentElement &&
          !linked.el.querySelector('input,select,textarea,button,table,ul,ol,div,p')
        ) {
          labelsToRemove.add(linked.el);
        }
        el.replaceWith(doc.createTextNode(' '), span, doc.createTextNode(' '));
      }
      stats.controlsReplaced += 1;
      changed = true;
    }
    for (const lbl of labelsToRemove) {
      if (lbl.parentNode) lbl.remove();
    }
  }

  if (wantTypography) {
    const walker = doc.createTreeWalker(doc.body, win.NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      const parent = node.parentElement;
      if (parent && parent.closest('script,style,svg,math')) continue;
      const res = normalizeTypographyForBrf(node.nodeValue || '');
      if (res.replaced > 0) {
        node.nodeValue = res.text;
        stats.typographyCharsNormalized += res.replaced;
        changed = true;
      }
    }
  }

  if (!changed) return { html: src, stats };
  const hasDocType = /^\s*<!doctype\b/i.test(src);
  return {
    html: (hasDocType ? '<!DOCTYPE html>\n' : '') + doc.documentElement.outerHTML,
    stats,
  };
  } finally {
    if (ownedWin && typeof ownedWin.close === 'function') {
      try { ownedWin.close(); } catch (_) {}
    }
  }
}

function detectBrokenMathErrorsInHtml(html) {
  const src = String(html || '');
  const samples = [];
  const addSample = (s) => {
    const clean = String(s || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 120);
    if (clean && samples.length < 5) samples.push(clean);
  };
  let count = 0;
  const errElRe = /<(span|div|p|mrow)\b[^>]*\bclass\s*=\s*(?:"[^"]*\b(?:temml-error|katex-error|mjx-merror)\b[^"]*"|'[^']*\b(?:temml-error|katex-error|mjx-merror)\b[^']*')[^>]*>([\s\S]*?)<\/\1\s*>/gi;
  let stripped = src.replace(errElRe, (m, _t, inner) => {
    count += 1;
    addSample(inner || m);
    return ' ';
  });
  const errTagRe = /<[^>]*\bclass\s*=\s*(?:"[^"]*\b(?:temml-error|katex-error|mjx-merror)\b[^"]*"|'[^']*\b(?:temml-error|katex-error|mjx-merror)\b[^']*')[^>]*>/gi;
  stripped = stripped.replace(errTagRe, (m) => {
    count += 1;
    addSample(m);
    return ' ';
  });
  stripped = stripped.replace(/<merror\b[^>]*>[\s\S]*?<\/merror\s*>/gi, (m) => {
    count += 1;
    addSample(m);
    return ' ';
  });
  stripped = stripped.replace(/<merror\b[^>]*>/gi, (m) => {
    count += 1;
    addSample(m);
    return ' ';
  });
  const parseErrRe = /\b(?:Temml|KaTeX)?\s*ParseError\s*:[^<\n]{0,100}/gi;
  let pm;
  while ((pm = parseErrRe.exec(stripped)) !== null) {
    count += 1;
    addSample(pm[0]);
  }
  return { count, samples };
}

function hardenEpubPackageFiles(files) {
  if (!files || typeof files !== 'object') return files;
  const xhtmlPropsByHref = new Map();
  let anyMathMl = false;
  for (const [entryName, content] of Object.entries(files)) {
    if (typeof content !== 'string' || !/^OEBPS\/.+\.xhtml$/i.test(entryName)) continue;
    let xhtml = content;
    // 1. Ensure every <math> element carries the MathML XML namespace (required by EPUBCheck 5.3.0).
    if (/<math\b/i.test(xhtml)) {
      xhtml = xhtml.replace(/<math\b([^>]*)>/gi, (whole, attrs) => (
        /\bxmlns\s*=/i.test(attrs || '') ? whole : `<math xmlns="http://www.w3.org/1998/Math/MathML"${attrs || ''}>`
      ));
      anyMathMl = true;
    }
    // 2. Preserve valid same-document aria-describedby (strip only broken/dangling IDREFs that fail Ace/EPUBCheck)
    //    while keeping role="doc-noteref" and role="doc-backlink" intact.
    if (/\baria-describedby\s*=/i.test(xhtml)) {
      const presentIds = new Set();
      for (const m of xhtml.matchAll(/\bid\s*=\s*(?:"([^"]+)"|'([^']+)')/gi)) {
        const idVal = (m[1] !== undefined ? m[1] : m[2]).trim();
        if (idVal) presentIds.add(idVal);
      }
      xhtml = xhtml.replace(/\s+\baria-describedby\s*=\s*(?:"([^"]*)"|'([^']*)')/gi, (_m, dq, sq) => {
        const raw = dq !== undefined ? dq : sq;
        const valid = raw.trim().split(/\s+/).filter((id) => id && presentIds.has(id));
        return valid.length ? ` aria-describedby="${valid.join(' ')}"` : '';
      });
    }
    files[entryName] = xhtml;
    const href = entryName.replace(/^OEBPS\//, '');
    const needProps = [];
    if (/<math\b/i.test(xhtml)) needProps.push('mathml');
    if (/<svg\b/i.test(xhtml)) needProps.push('svg');
    if (needProps.length) xhtmlPropsByHref.set(href, needProps);
  }
  const opf = files['OEBPS/content.opf'];
  if (typeof opf === 'string' && (xhtmlPropsByHref.size > 0 || anyMathMl)) {
    let nextOpf = opf.replace(/<item\b([^>]*?)\/?>/gi, (tag, attrs) => {
      const hrefM = /\bhref\s*=\s*(?:"([^"]+)"|'([^']+)')/i.exec(attrs || '');
      const href = hrefM ? (hrefM[1] !== undefined ? hrefM[1] : hrefM[2]) : '';
      const needed = xhtmlPropsByHref.get(href);
      if (!needed || !needed.length) return tag;
      const propM = /\bproperties\s*=\s*(?:"([^"]*)"|'([^']*)')/i.exec(attrs || '');
      if (propM) {
        const existing = (propM[1] !== undefined ? propM[1] : propM[2]).trim().split(/\s+/).filter(Boolean);
        let changedProp = false;
        for (const p of needed) {
          if (!existing.includes(p)) { existing.push(p); changedProp = true; }
        }
        if (!changedProp) return tag;
        return tag.replace(/\bproperties\s*=\s*(?:"[^"]*"|'[^']*')/i, `properties="${existing.join(' ')}"`);
      }
      return tag.replace(/\/?>$/, (end) => ` properties="${needed.join(' ')}"${end}`);
    });
    if (anyMathMl && !/schema:accessibilityFeature["'][^>]*>\s*MathML\s*</i.test(nextOpf)) {
      nextOpf = nextOpf.replace(/<\/metadata>/i, '    <meta property="schema:accessibilityFeature">MathML</meta>\n  </metadata>');
    }
    files['OEBPS/content.opf'] = nextOpf;
  }
  return files;
}

// Expand Latin presentation ligatures and preserve two printed hyphens.
// Applying NFKC to a whole document could also change fractions and math.
function brailleTypography(html, win) {
  if (!/[\uFB00-\uFB06\u2010\u2011\u2000-\u200A\u202F\u205F]|&#|&(?:[a-z]+lig|hyphen|dash|puncsp|numsp|thinsp|hairsp|ensp|emsp(?:13|14)?|MediumSpace);/i.test(html)) return html;
  const doc = new win.DOMParser().parseFromString(html, 'text/html');
  const walker = doc.createTreeWalker(doc.body, win.NodeFilter.SHOW_TEXT);
  const expand = value => value.replace(/[\u2000-\u200A\u202F\u205F]/g, ' ').replace(/[\u2010\u2011]/g, '-').replace(/[\uFB00-\uFB06]/g, ch => ch.normalize('NFKC'));
  let changed = false;
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    if (node.parentElement?.closest('script,style,svg,math')) continue;
    const after = expand(node.data);
    if (after !== node.data) { node.data = after; changed = true; }
  }
  for (const img of doc.body.querySelectorAll('img[alt]')) {
    const after = expand(img.alt);
    if (after !== img.alt) { img.alt = after; changed = true; }
  }
  return changed ? doc.documentElement.outerHTML : html;
}

async function exportAltFormatNode(opts) {
  const o = opts || {};
  const format = ALT_FORMATS[String(o.format || '').toLowerCase()];
  if (!format) throw new Error('format must be one of: epub, daisy, brf');
  if (!o.html || typeof o.html !== 'string') throw new Error('html is required');

  const mathErrors = detectBrokenMathErrorsInHtml(o.html);
  if (mathErrors.count > 0 && o.failOnMathParseError === true) {
    throw new Error(`Refused to export ${format.toUpperCase()}: detected ${mathErrors.count} broken math parse error(s) (.temml-error / <merror> / ParseError).`);
  }

  const loaded = loadExportRuntime(o);
  if (!loaded.supported) return loaded;

  const title = String(o.title || 'document').replace(/\.\w+$/, '') || 'document';
  let fileStem = title.replace(/[\\/:*?"<>|\x00-\x1f]/g, '_').replace(/^\.+|\.+$/g, '').slice(0, 120) || 'document';
  if (/^(?:con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/i.test(fileStem)) fileStem = '_' + fileStem;
  const A = loaded.runtime.AltFormatExports;
  const normalized = normalizeHtmlForAltFormatExport(o.html, {
    format,
    resolvedImageSrcs: o.resolvedImageSrcs,
    normalizeRichContent: o.normalizeRichContent,
    normalizeTypography: o.normalizeTypography,
    _window: loaded.runtime.dom && loaded.runtime.dom.window,
  });
  const sourceHtml = normalized.html;

  if (format === 'brf') {
    const r = A.braille(brailleTypography(sourceHtml, loaded.runtime.window), o.builderOptions || undefined);
    const buf = Buffer.from(r.brf, 'ascii');
    const omissionSummary = r.omissionSummary || {
      hasOmissions: r.dropped > 0,
      hasNonLatinOmissions: false,
      droppedCount: r.dropped,
      nonLatinDroppedCount: 0,
      scripts: [],
      nonLatinScripts: [],
      recommendedAlternatives: r.dropped > 0 ? ['Tagged HTML', 'Accessible Word (DOCX)', 'EPUB 3', 'Audio Narration'] : [],
      warningText: r.dropped > 0 ? (r.dropped + ' character(s) had no uncontracted-braille equivalent and were dropped.') : '',
    };
    const warnings = [];
    if (r.dropped > 0) {
      warnings.push(r.dropped + ' character(s) had no uncontracted-braille equivalent and were dropped.');
      if (omissionSummary.warningText && !warnings.includes(omissionSummary.warningText)) {
        warnings.push(omissionSummary.warningText);
      }
    }
    if (mathErrors.count > 0) {
      warnings.push(`Detected ${mathErrors.count} broken math parse error(s) (.temml-error / <merror> / ParseError) in source HTML; repair equations before publishing BRF.`);
    }
    const needsReview = r.dropped > 0 || mathErrors.count > 0;
    return {
      supported: true,
      executionEngine: 'node-fast',
      format: 'brf',
      fileName: fileStem + (needsReview ? '-REVIEW.brf' : '.brf'),
      reviewRequired: needsReview,
      deliveryStatus: needsReview ? 'review_required' : 'generated',
      b64: buf.toString('base64'),
      bytes: buf.length,
      brf: r.brf,
      grade: r.grade,
      code: r.code,
      droppedCharacters: r.dropped,
      droppedScripts: omissionSummary.scripts,
      nonLatinOmitted: omissionSummary.hasNonLatinOmissions,
      omissionSummary,
      recommendedAlternatives: omissionSummary.recommendedAlternatives,
      sourceCharacters: r.text.length,
      normalizations: normalized.stats,
      mathParseErrorCount: mathErrors.count,
      ...(mathErrors.count > 0 ? { mathParseErrorSamples: mathErrors.samples } : {}),
      modelFree: true,
      warnings,
    };
  }

  const builderOpts = Object.assign({}, o.builderOptions || {}, { title });
  const pkg = format === 'epub' ? A.epub(sourceHtml, builderOpts) : A.daisy(sourceHtml, builderOpts);
  if (format === 'epub' && pkg && pkg.files) {
    hardenEpubPackageFiles(pkg.files);
    require('./remediation_delivery_files.cjs').offlineShowcaseLinks(pkg.files);
  }
  const errs = ((pkg && pkg.validation && pkg.validation.issues) || []).filter((i) => i.severity === 'error');
  const preEncoded = pkg && pkg.binaryFiles && typeof pkg.binaryFiles === 'object' ? pkg.binaryFiles : null;
  const zipFiles = {};
  for (const [entryName, entryVal] of Object.entries((pkg && pkg.files) || {})) {
    if (preEncoded && typeof preEncoded[entryName] === 'string') {
      zipFiles[entryName] = Buffer.from(preEncoded[entryName], 'base64');
    } else if (ArrayBuffer.isView(entryVal)) {
      zipFiles[entryName] = Buffer.from(entryVal.buffer, entryVal.byteOffset, entryVal.byteLength);
    } else if (entryVal instanceof ArrayBuffer) {
      zipFiles[entryName] = Buffer.from(entryVal);
    } else {
      zipFiles[entryName] = entryVal;
    }
  }
  const buf = zipFileMap(zipFiles, (pkg && pkg.storeFirst) || undefined);
  const warnings = errs.length
    ? [errs.length + ' structural issue(s) found by the built-in EPUB self-check; this file may not open in all readers. Not a substitute for epubcheck.']
    : [];
  if (mathErrors.count > 0) {
    warnings.push(`Detected ${mathErrors.count} broken math parse error(s) (.temml-error / <merror> / ParseError) in source HTML; repair equations before publishing ${format.toUpperCase()}.`);
  }
  return {
    supported: true,
    executionEngine: 'node-fast',
    format,
    fileName: fileStem + (format === 'epub' ? '.epub' : '-daisy.zip'),
    b64: buf.toString('base64'),
    bytes: buf.length,
    entries: Object.keys(zipFiles),
    files: pkg.files,
    language: pkg.lang,
    identifier: pkg.uid,
    navEntries: typeof pkg.headings === 'number' ? pkg.headings : undefined,
    normalizations: normalized.stats,
    mathParseErrorCount: mathErrors.count,
    ...(mathErrors.count > 0 ? { mathParseErrorSamples: mathErrors.samples, reviewRequired: true, deliveryStatus: 'review_required' } : {}),
    modelFree: true,
    structuralErrors: errs,
    selfChecked: format === 'epub',
    valid: format === 'epub' ? errs.length === 0 : undefined,
    validation: pkg.validation || null,
    warnings,
  };
}

async function exportAccessibleOfficeNode(opts) {
  const o = opts || {};
  const format = String(o.format || '').toLowerCase();
  if (!o.html || typeof o.html !== 'string') throw new Error('html is required');
  if (!OFFICE_FORMATS[format]) {
    return { supported: false, reason: 'unsupported-format' };
  }

  const mathErrors = detectBrokenMathErrorsInHtml(o.html);
  if (mathErrors.count > 0 && o.failOnMathParseError === true) {
    throw new Error(`Refused to export ${format.toUpperCase()}: detected ${mathErrors.count} broken math parse error(s) (.temml-error / <merror> / ParseError).`);
  }

  const loaded = loadExportRuntime(o);
  if (!loaded.supported) return loaded;

  const Office = loaded.runtime.AccessibleOfficeExport;
  if (!Office || typeof Office.build !== 'function') {
    return { supported: false, reason: 'accessible-office-export-unavailable' };
  }

  const cleaned = normalizeHtmlForAltFormatExport(o.html, {
    format,
    stripChromeOnly: true,
    normalizeRichContent: o.normalizeRichContent,
    _window: loaded.runtime.dom && loaded.runtime.dom.window,
  });

  const res = await Office.build({
    html: cleaned.html,
    title: o.title || 'AlloFlow Document',
    format,
  });
  if (!res || !res.blob) throw new Error('Office export returned no data');
  const ab = await res.blob.arrayBuffer();
  const buf = Buffer.from(ab);
  return {
    supported: true,
    executionEngine: 'node-fast',
    b64: buf.toString('base64'),
    fileName: res.fileName,
    message: res.message || null,
    counts: res.counts || null,
    mathParseErrorCount: mathErrors.count,
    ...(mathErrors.count > 0 ? {
      mathParseErrorSamples: mathErrors.samples,
      reviewRequired: true,
      deliveryStatus: 'review_required',
      warnings: [`Detected ${mathErrors.count} broken math parse error(s) (.temml-error / <merror> / ParseError) in source HTML; repair equations before publishing ${format.toUpperCase()}.`],
    } : {}),
  };
}

function validateEpubNode(files, opts) {
  const loaded = loadExportRuntime(opts);
  if (!loaded.supported) return loaded;
  const A = loaded.runtime.AltFormatExports;
  if (!A || typeof A.validateEpub !== 'function') {
    return { supported: false, reason: 'validate-epub-unavailable' };
  }
  return Object.assign({ supported: true }, A.validateEpub(files));
}

function ensureSanitizerLoaded(runtime) {
  const win = runtime && runtime.window;
  const factory = win && win.AlloModules && win.AlloModules.createDocPipeline;
  if (factory && typeof factory.sanitizeRemediationHtml === 'function') return true;
  if (!runtime || !runtime.ctx || !runtime.assetsRoot) return false;
  const pipePath = path.join(runtime.assetsRoot, 'doc_pipeline_module.js');
  if (!fs.existsSync(pipePath)) return false;
  // Also load DOMPurify if present in runtime_assets so sanitizeRemediationHtml uses full parser sanitization.
  const domPurifyCandidates = [
    path.join(runtime.assetsRoot, 'dompurify', '3.4.17', 'purify.min.js'),
    path.join(runtime.assetsRoot, 'runtime_assets', 'document', 'dompurify-3.4.17', 'purify.min.js'),
  ];
  for (const dpPath of domPurifyCandidates) {
    if (!win.DOMPurify && fs.existsSync(dpPath)) {
      try { vm.runInContext(readAssetTextBoundedNoFollow(dpPath, 4 * 1024 * 1024).text, runtime.ctx, { filename: 'purify.min.js' }); } catch (_) {}
      break;
    }
  }
  vm.runInContext(readAssetTextBoundedNoFollow(pipePath, MAX_EXPORT_ASSET_BYTES).text, runtime.ctx, { filename: 'doc_pipeline_module.js' });
  const loadedFactory = win && win.AlloModules && win.AlloModules.createDocPipeline;
  return !!(loadedFactory && typeof loadedFactory.sanitizeRemediationHtml === 'function');
}

function inspectBrailleExportNode(opts) {
  const o = opts || {};
  if (typeof o.html !== 'string') throw new Error('html is required');
  const loaded = loadExportRuntime(o);
  if (!loaded.supported) return loaded;
  const A = loaded.runtime.AltFormatExports;
  if (!A || typeof A.braille !== 'function') {
    return { supported: false, reason: 'alt-format-exports-unavailable' };
  }
  const normalized = normalizeHtmlForAltFormatExport(o.html, {
    format: 'brf',
    resolvedImageSrcs: o.resolvedImageSrcs,
    normalizeRichContent: o.normalizeRichContent,
    normalizeTypography: o.normalizeTypography,
    _window: loaded.runtime.dom && loaded.runtime.dom.window,
  });
  const sourceHtml = brailleTypography(normalized.html, loaded.runtime.window);
  const summary = typeof A.brailleOmissionSummary === 'function'
    ? A.brailleOmissionSummary(sourceHtml, o.builderOptions || undefined)
    : A.braille(sourceHtml, o.builderOptions || undefined).omissionSummary;
  return {
    supported: true,
    executionEngine: 'node-fast',
    exportModule: loaded.runtime.exportModule,
    reactFree: loaded.runtime.reactFree,
    reviewRequired: Boolean(summary && summary.hasOmissions),
    normalizations: normalized.stats,
    omissionSummary: summary || null,
  };
}

function buildNarrationTextNode(opts) {
  const o = opts || {};
  if (typeof o.html !== 'string') throw new Error('html is required');
  const loaded = loadExportRuntime(o);
  if (!loaded.supported) return loaded;
  const N = loaded.runtime.DocumentNarrationExports;
  if (!N || typeof N.naturalText !== 'function') {
    return { supported: false, reason: 'narration-exports-unavailable' };
  }
  const mode = String(o.mode || 'accessible').toLowerCase();
  if (mode === 'sanitize' && !ensureSanitizerLoaded(loaded.runtime)) {
    return { supported: false, reason: 'sanitizer-unavailable' };
  }
  const repeatHeaders = Boolean(o.repeatTableHeaders || o.announceTableHeaders);
  const narOpts = repeatHeaders ? { repeatTableHeaders: true } : undefined;
  const text = mode === 'natural'
    ? N.naturalText(o.html, narOpts)
    : (mode === 'sanitize' && typeof N.sanitize === 'function' ? N.sanitize(o.html) : N.accessibleText(o.html, o.labels || null, narOpts));
  return {
    supported: true,
    executionEngine: 'node-fast',
    exportModule: loaded.runtime.exportModule,
    reactFree: loaded.runtime.reactFree,
    mode,
    repeatTableHeaders: repeatHeaders,
    text: String(text || ''),
  };
}

function planDocumentNode(opts) {
  const o = opts || {};
  if (typeof o.html !== 'string') throw new Error('html is required');
  const loaded = loadExportRuntime(o);
  if (!loaded.supported) return loaded;
  const N = loaded.runtime.DocumentNarrationExports;
  if (!N || typeof N.naturalText !== 'function' || typeof N.accessibleText !== 'function') {
    return { supported: false, reason: 'narration-exports-unavailable' };
  }
  if (!ensureSanitizerLoaded(loaded.runtime)) {
    return { supported: false, reason: 'sanitizer-unavailable' };
  }
  const Planner = require('./remediation_narration_plan.cjs');
  const ctx = loaded.runtime.ctx;
  if (!ctx) return { supported: false, reason: 'vm-context-unavailable' };
  // Execute Planner.planDocument inside the jsdom VM realm so DOMParser, XMLSerializer,
  // Intl, and window.AlloModules.DocumentNarrationExports share one realm.
  ctx.__alloPlanFn = ctx.__alloPlanFn || vm.runInContext('(' + Planner.planDocument.toString() + ')', ctx, { filename: 'alloflow-narration-planner.js' });
  const plan = ctx.__alloPlanFn({
    html: o.html,
    mode: o.mode || 'accessible',
    language: o.language || 'auto',
    labels: o.labels || Planner.LABELS,
    repeatTableHeaders: Boolean(o.repeatTableHeaders || o.announceTableHeaders),
  });
  return {
    supported: true,
    executionEngine: 'node-fast',
    exportModule: loaded.runtime.exportModule,
    reactFree: loaded.runtime.reactFree,
    plan,
  };
}

function assembleReadAlongHtmlNode(opts) {
  const o = opts || {};
  if (typeof o.html !== 'string') throw new Error('html is required');
  const loaded = loadExportRuntime(o);
  if (!loaded.supported) return loaded;
  const ctx = loaded.runtime.ctx;
  if (!ctx) return { supported: false, reason: 'vm-context-unavailable' };
  ctx.__alloBuildReadAlongHtmlFn = ctx.__alloBuildReadAlongHtmlFn || vm.runInContext(
    '(function ({ html, audio, mode, labels }) {' +
    '  const doc = new DOMParser().parseFromString(html, "text/html");' +
    '  window.AlloModules.DocumentNarrationExports.prepareFields(doc, false);' +
    '  doc.querySelectorAll("script,iframe,object,embed,base,template,meta[http-equiv=\\"refresh\\" i],meta[http-equiv=\\"content-security-policy\\" i],link[href^=\\"http\\" i],link[href^=\\"//\\"]").forEach(el => el.remove());' +
    '  doc.querySelectorAll("*").forEach(el => {' +
    '    for (const attr of Array.from(el.attributes)) {' +
    '      const n = attr.name.toLowerCase();' +
    '      const norm = String(attr.value || "").replace(/[\\u0000-\\u0020]+/g, "");' +
    '      if (n.startsWith("on") || n === "srcdoc" || n === "ping") { el.removeAttribute(attr.name); continue; }' +
    '      if (n === "style" && (/(?:expression\\s*\\(|javascript:|vbscript:|-moz-binding|@import)/i.test(attr.value || "") || /url\\s*\\(\\s*["\']?\\s*(?:https?:|\\/\\/|file:|javascript:|data:(?!image\\/(?:png|jpeg|jpg|gif|webp|avif);))/i.test(attr.value || ""))) { el.removeAttribute(attr.name); continue; }' +
    '      if (n === "srcset" && /(?:javascript|vbscript|file):|^\\s*(?:https?:)?\\/\\//i.test(attr.value || "")) { el.removeAttribute(attr.name); continue; }' +
    '      if ((n === "href" || n === "src" || n === "poster" || n === "xlink:href" || n === "formaction" || n === "action") && (/^(?:javascript|vbscript|file):/i.test(norm) || /^data:(?!image\\/(?:png|jpeg|jpg|gif|webp|avif);)/i.test(norm))) el.removeAttribute(attr.name);' +
    '    }' +
    '  });' +
    '  const rawAudio = String(audio || "").trim();' +
    '  const audioNorm = rawAudio.replace(/[\\u0000-\\u0020]+/g, "");' +
    '  if (!rawAudio || /^(?:javascript|vbscript|file|https?):/i.test(audioNorm) || /^\\/\\//.test(audioNorm) || (/^data:/i.test(audioNorm) && !/^data:audio\\//i.test(audioNorm))) throw new Error("Unsafe or external audio source rejected in read-along HTML");' +
    '  const section = doc.createElement("section");' +
    '  const label = doc.createElement("p");' +
    '  label.textContent = (mode === "accessible" ? (labels && labels.playerAccessible || "Accessible narration") : (labels && labels.playerNatural || "Natural narration")) + " — " + (labels && labels.complete || "complete document");' +
    '  section.setAttribute("aria-label", label.textContent);' +
    '  if (!labels) section.lang = "en";' +
    '  const player = doc.createElement("audio");' +
    '  player.controls = true; player.preload = "none"; player.src = rawAudio; player.setAttribute("aria-label", label.textContent);' +
    '  section.append(label, player); doc.body.prepend(section);' +
    '  const csp = doc.createElement("meta");' +
    '  csp.httpEquiv = "Content-Security-Policy";' +
    '  const mediaSrc = /^data:audio\\//i.test(audioNorm) ? "media-src \'self\' data:" : "media-src \'self\'";' +
    '  csp.content = "default-src \'none\'; base-uri \'none\'; form-action \'none\'; object-src \'none\'; img-src data:; style-src \'unsafe-inline\'; " + mediaSrc + "; font-src data:";' +
    '  doc.head.prepend(csp);' +
    '  return "<!doctype html>\\n" + doc.documentElement.outerHTML;' +
    '})',
    ctx,
    { filename: 'alloflow-readalong-html.js' }
  );
  const html = ctx.__alloBuildReadAlongHtmlFn({
    html: o.html,
    audio: o.audio,
    mode: o.mode || 'accessible',
    labels: o.labels,
  });
  return { supported: true, executionEngine: 'node-fast', html };
}

function assembleReadAlongEpubFilesNode(opts) {
  const o = opts || {};
  if (!o.plan || !Array.isArray(o.durations)) throw new Error('plan and durations are required');
  const loaded = loadExportRuntime(o);
  if (!loaded.supported) return loaded;
  const ctx = loaded.runtime.ctx;
  if (!ctx) return { supported: false, reason: 'vm-context-unavailable' };
  ctx.__alloBuildReadAlongEpubFn = ctx.__alloBuildReadAlongEpubFn || vm.runInContext(
    '(function ({ plan, durations }) {' +
    '  const A = window.AlloModules; const N = A.DocumentNarrationExports;' +
    '  const pkg = A.AltFormatExports.epub(plan.html, { title: plan.title, externalizeImages: false });' +
    '  const moCss = \'<style type="text/css">.-epub-media-overlay-active{background-color:#ffea80;color:#111;}</style>\';' +
    '  if (/<\\/head>/i.test(pkg.files["OEBPS/content.xhtml"])) {' +
    '    pkg.files["OEBPS/content.xhtml"] = pkg.files["OEBPS/content.xhtml"].replace(/<\\/head>/i, () => moCss + "</head>");' +
    '  } else if (/<head\\s*\\/>/i.test(pkg.files["OEBPS/content.xhtml"])) {' +
    '    pkg.files["OEBPS/content.xhtml"] = pkg.files["OEBPS/content.xhtml"].replace(/<head\\s*\\/>/i, () => "<head>" + moCss + "</head>");' +
    '  }' +
    '  const bodyDoc = new DOMParser().parseFromString("<!doctype html><html><body>" + plan.bodyHtml + "</body></html>", "text/html");' +
    '  bodyDoc.querySelectorAll("script,iframe,object,embed,base,template,meta[http-equiv=\\"refresh\\" i],annotation,annotation-xml").forEach(el => el.remove());' +
    '  A.AltFormatExports.staticReadAlongControls(bodyDoc);' +
    '  bodyDoc.querySelectorAll("*").forEach(el => {' +
    '    for (const attr of Array.from(el.attributes)) {' +
    '      const n = attr.name.toLowerCase();' +
    '      const norm = String(attr.value || "").replace(/[\\u0000-\\u0020]+/g, "");' +
    '      if (n.startsWith("on") || n === "srcdoc" || n === "ping") { el.removeAttribute(attr.name); continue; }' +
    '      if (n === "style" && (/(?:expression\\s*\\(|javascript:|vbscript:|-moz-binding|@import)/i.test(attr.value || "") || /url\\s*\\(\\s*["\']?\\s*(?:https?:|\\/\\/|file:|javascript:|data:(?!image\\/(?:png|jpeg|jpg|gif|webp|avif);))/i.test(attr.value || ""))) { el.removeAttribute(attr.name); continue; }' +
    '      if (n === "srcset" && /(?:javascript|vbscript|file):/i.test(attr.value || "")) { el.removeAttribute(attr.name); continue; }' +
    '      if ((n === "href" || n === "src" || n === "poster" || n === "xlink:href" || n === "formaction" || n === "action") && (/^(?:javascript|vbscript|file):/i.test(norm) || /^data:(?!image\\/(?:png|jpeg|jpg|gif|webp|avif);)/i.test(norm))) el.removeAttribute(attr.name);' +
    '    }' +
    '  });' +
    '  bodyDoc.querySelectorAll("svg").forEach(svg => {' +
    '    if ((!svg.namespaceURI || svg.namespaceURI === "http://www.w3.org/1999/xhtml") && !svg.getAttribute("xmlns")) svg.setAttribute("xmlns", "http://www.w3.org/2000/svg");' +
    '  });' +
    '  bodyDoc.querySelectorAll("math").forEach(m => {' +
    '    if ((!m.namespaceURI || m.namespaceURI === "http://www.w3.org/1999/xhtml") && !m.getAttribute("xmlns")) m.setAttribute("xmlns", "http://www.w3.org/1998/Math/MathML");' +
    '  });' +
    '  const pinnedSegIds = new Set((Array.isArray(plan.segments) ? plan.segments : []).map(s => s && s.id).filter(Boolean));' +
    '  const seenIds = new Set();' +
    '  const dupEls = [];' +
    '  bodyDoc.querySelectorAll("[id]").forEach(el => {' +
    '    const curId = el.getAttribute("id");' +
    '    if (!curId) return;' +
    '    if (!seenIds.has(curId)) { seenIds.add(curId); return; }' +
    '    dupEls.push(el);' +
    '  });' +
    '  let dupSeq = 0;' +
    '  dupEls.forEach(el => {' +
    '    const base = el.getAttribute("id") || "id";' +
    '    let cand;' +
    '    do { cand = base + "-dup-" + (++dupSeq); } while (seenIds.has(cand) || pinnedSegIds.has(cand));' +
    '    el.setAttribute("id", cand);' +
    '    seenIds.add(cand);' +
    '  });' +
    '  const usedIds = new Set(seenIds);' +
    '  let secSeq = 0;' +
    '  bodyDoc.querySelectorAll("h1,h2,h3,h4,h5,h6").forEach(h => {' +
    '    if (!h.getAttribute("id")) { let cand; do { cand = "sec-" + (++secSeq); } while (usedIds.has(cand) || pinnedSegIds.has(cand)); h.setAttribute("id", cand); usedIds.add(cand); }' +
    '  });' +
    '  const cw = bodyDoc.createTreeWalker(bodyDoc.body, NodeFilter.SHOW_COMMENT);' +
    '  const comments = []; while (cw.nextNode()) comments.push(cw.currentNode);' +
    '  comments.forEach(c => { if (c.parentNode) c.parentNode.removeChild(c); });' +
    '  const cleanBody = Array.from(bodyDoc.body.childNodes).map(n => new XMLSerializer().serializeToString(n)).join("").replace(/\\sxmlns="([^"]+)"(?=[^<>]*\\sxmlns="\\1")/g, "").replace(/[\\u0000-\\u0008\\u000B\\u000C\\u000E-\\u001F\\uFFFE\\uFFFF]/g, "");' +
    '  pkg.files["OEBPS/content.xhtml"] = pkg.files["OEBPS/content.xhtml"].replace(/<body([^>]*)>[\\s\\S]*<\\/body>/i, (_m, attrs) => "<body" + (attrs || "") + ">" + cleanBody + "</body>");' +
    '  const escXml = s => String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/\'/g, "&apos;");' +
    '  const heads = Array.from(bodyDoc.querySelectorAll("h1[id],h2[id],h3[id],h4[id],h5[id],h6[id]"));' +
    '  const isRtl = /<(?:html|body)\\b[^>]*\\bdir\\s*=\\s*[\'"]?rtl\\b/i.test(plan.html) || /^(?:ar|fa|he|iw|ps|sd|ug|ur|yi)(?:-|$)/i.test(String(plan.lang || ""));' +
    '  const navHeadings = heads.map(h => ({ level: parseInt(String(h.tagName || "H1").slice(1), 10) || 1, id: h.getAttribute("id"), text: (h.textContent || "").replace(/\\s+/g, " ").trim() || "Section" }));' +
    '  const pageBreakEls = Array.from(bodyDoc.querySelectorAll("[role=\\"doc-pagebreak\\"][id], [epub\\\\:type=\\"pagebreak\\"][id], section[id^=\\"page-\\"]")).filter(el => /^(?:page-\\d+|\\S+)$/.test(el.getAttribute("id") || ""));' +
    '  const pageListNav = pageBreakEls.length >= 2 ? \'<nav epub:type="page-list" role="doc-pagelist" aria-labelledby="pagelist-heading"><h2 id="pagelist-heading" lang="en" dir="ltr">Page List</h2><ol>\' + pageBreakEls.map((el, idx) => { const pid = el.getAttribute("id"); const lbl = (el.getAttribute("aria-label") || el.getAttribute("title") || ((/^page-(\\d+)$/i.exec(pid) || [])[1] ? "Page " + (/^page-(\\d+)$/i.exec(pid))[1] : "Page " + (idx + 1))).replace(/\\s+/g, " ").trim(); return \'<li><a href="content.xhtml#\' + escXml(pid) + \'">\' + escXml(lbl) + "</a></li>"; }).join("") + "</ol></nav>" : "";' +
    '  if (typeof N.nav === "function") {' +
    '    pkg.files["OEBPS/nav.xhtml"] = N.nav(plan.title, plan.lang, isRtl, navHeadings);' +
    '    if (pageListNav && !/epub:type\\s*=\\s*["\']page-list["\']/i.test(pkg.files["OEBPS/nav.xhtml"])) {' +
    '      pkg.files["OEBPS/nav.xhtml"] = pkg.files["OEBPS/nav.xhtml"].replace(/<\\/main>/i, () => pageListNav + "</main>");' +
    '    }' +
    '  } else {' +
    '    const navItems = heads.length ? heads.map(h => \'<li><a href="content.xhtml#\' + escXml(h.getAttribute("id")) + \'">\' + (escXml((h.textContent || "").replace(/\\s+/g, " ").trim()) || "Section") + "</a></li>").join("\\n") : \'<li><a href="content.xhtml">Document</a></li>\';' +
    '    const landmarksNav = \'<nav epub:type="landmarks" role="navigation" aria-labelledby="landmarks-heading"><h2 id="landmarks-heading" lang="en" dir="ltr">Landmarks</h2><ol><li><a epub:type="bodymatter" href="content.xhtml">Start of Content</a></li></ol></nav>\';' +
    '    pkg.files["OEBPS/nav.xhtml"] = \'<?xml version="1.0" encoding="UTF-8"?>\\n<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" lang="\' + escXml(plan.lang) + \'" xml:lang="\' + escXml(plan.lang) + \'"\' + (isRtl ? \' dir="rtl"\' : "") + \'>\\n<head><title lang="en" dir="ltr">Navigation</title><style type="text/css">nav li{margin:0.5em 0}nav a{display:inline-block;min-width:24px;min-height:24px}</style></head>\\n<body><main><nav epub:type="toc" role="doc-toc"><h1 lang="en" dir="ltr">Table of Contents</h1><ol>\' + navItems + "</ol></nav>" + landmarksNav + pageListNav + "</main></body>\\n</html>";' +
    '  }' +
    '  const present = plan.segments.map(() => true);' +
    '  pkg.files["OEBPS/content.smil"] = N.smil(plan.segments, durations, "mp3", present);' +
    '  const props = [];' +
    '  if (/<svg\\b/i.test(cleanBody)) props.push("svg");' +
    '  if (/<math\\b/i.test(cleanBody)) props.push("mathml");' +
    '  if (/<(?:img|audio|video|source|object|iframe)\\b[^>]*(?:src|data)\\s*=\\s*["\']?(?:https?:)?\\/\\//i.test(cleanBody)) props.push("remote-resources");' +
    '  pkg.files["OEBPS/content.opf"] = N.opf(plan.title, plan.lang, plan.segments, durations.reduce((a, b) => a + b, 0), null, "mp3", "audio/mpeg", present, props, { rtl: isRtl });' +
    '  const check = { ...pkg.files }; for (let i = 0; i < plan.segments.length; i++) check["OEBPS/audio/seg" + (i + 1) + ".mp3"] = true;' +
    '  const errors = A.AltFormatExports.validateEpub(check).issues.filter(x => x.severity === "error");' +
    '  if (errors.length) throw Error("Read-along EPUB structural check failed: " + JSON.stringify(errors));' +
    '  return pkg.files;' +
    '})',
    ctx,
    { filename: 'alloflow-readalong-epub.js' }
  );
  const files = ctx.__alloBuildReadAlongEpubFn({ plan: o.plan, durations: o.durations });
  hardenEpubPackageFiles(files);
  require('./remediation_delivery_files.cjs').offlineShowcaseLinks(files);
  return { supported: true, executionEngine: 'node-fast', files };
}

module.exports = {
  preparePrintableFields,
  ALT_FORMATS,
  OFFICE_FORMATS,
  exportAltFormatNode,
  exportAccessibleOfficeNode,
  inspectBrailleExportNode,
  validateEpubNode,
  buildNarrationTextNode,
  planDocumentNode,
  assembleReadAlongHtmlNode,
  assembleReadAlongEpubFilesNode,
  isNodeExporterAvailable,
  normalizeTypographyForBrf,
  normalizeHtmlForAltFormatExport,
  detectBrokenMathErrorsInHtml,
  hardenEpubPackageFiles,
  resetNodeExporterCache,
};
