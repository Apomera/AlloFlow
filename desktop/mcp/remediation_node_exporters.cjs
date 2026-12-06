'use strict';
/**
 * Zero-Chromium Node fast path for deterministic MCP document exports.
 *
 * Executes the real shipped view_pdf_audit_module.js (the exact same bytes the
 * browser app and Chromium path run) inside a sandboxed vm.Context backed by
 * jsdom, with zero network egress and zero Chromium launch overhead.
 *
 * Supported formats:
 *   - Alt formats (exportAltFormatNode): epub, daisy, brf / braille
 *   - Accessible Office (exportAccessibleOfficeNode): docx, odt
 *     (pptx requires the external PptxGenJS library and returns { supported: false })
 *
 * If jsdom is unavailable, the caller explicitly opts out, or a DOM operation
 * fails with an unsupported-DOM error, this module returns { supported: false, reason }
 * so remediation_headless_driver.cjs falls back transparently to Chromium.
 */

const fs = require('fs');
const path = require('path');
const vm = require('vm');
const crypto = require('crypto');
const { zipFileMap } = require('./zip_writer.cjs');
const {
  EXPORT_MODULE,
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
  if (fs.existsSync(path.join(REPO_ROOT, EXPORT_MODULE))) return REPO_ROOT;
  return path.resolve(__dirname, '..', 'assets');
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
  const modulePath = path.join(assetsRoot, EXPORT_MODULE);
  if (!fs.existsSync(modulePath)) {
    return { supported: false, reason: 'export-module-missing', modulePath };
  }
  let stat;
  try { stat = fs.statSync(modulePath); } catch (_) {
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
  vm.runInContext(OFFLINE_REACT_STUB, ctx, { filename: 'alloflow-offline-react-stub.js' });
  vm.runInContext(OFFLINE_JSZIP_SHIM, ctx, { filename: 'alloflow-offline-jszip-shim.js' });
  vm.runInContext(OFFLINE_DOCX_SHIM, ctx, { filename: 'alloflow-offline-docx-shim.js' });
  const moduleSource = fs.readFileSync(modulePath, 'utf8');
  vm.runInContext(moduleSource, ctx, { filename: EXPORT_MODULE });

  const mods = win.AlloModules || {};
  if (!mods.AltFormatExports || typeof mods.AltFormatExports.epub !== 'function') {
    try { win.close(); } catch (_) {}
    return { supported: false, reason: 'alt-format-exports-unavailable' };
  }

  const runtime = {
    cacheKey,
    dom,
    window: win,
    AltFormatExports: mods.AltFormatExports,
    AccessibleOfficeExport: mods.AccessibleOfficeExport || null,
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

async function exportAltFormatNode(opts) {
  const o = opts || {};
  const format = ALT_FORMATS[String(o.format || '').toLowerCase()];
  if (!format) throw new Error('format must be one of: epub, daisy, brf');
  if (!o.html || typeof o.html !== 'string') throw new Error('html is required');

  const loaded = loadExportRuntime(o);
  if (!loaded.supported) return loaded;

  const title = String(o.title || 'document').replace(/\.\w+$/, '') || 'document';
  const fileStem = title.replace(/[\\/:*?"<>|\x00-\x1f]/g, '_').replace(/^\.+|\.+$/g, '').slice(0, 120) || 'document';
  const A = loaded.runtime.AltFormatExports;

  if (format === 'brf') {
    const r = A.braille(o.html, o.builderOptions || undefined);
    const buf = Buffer.from(r.brf, 'ascii');
    return {
      supported: true,
      executionEngine: 'node-fast',
      format: 'brf',
      fileName: fileStem + '.brf',
      b64: buf.toString('base64'),
      bytes: buf.length,
      brf: r.brf,
      grade: r.grade,
      code: r.code,
      droppedCharacters: r.dropped,
      sourceCharacters: r.text.length,
      modelFree: true,
      warnings: r.dropped > 0
        ? [r.dropped + ' character(s) had no uncontracted-braille equivalent and were dropped.']
        : [],
    };
  }

  const builderOpts = Object.assign({}, o.builderOptions || {}, { title });
  const pkg = format === 'epub' ? A.epub(o.html, builderOpts) : A.daisy(o.html, builderOpts);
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
    modelFree: true,
    structuralErrors: errs,
    selfChecked: format === 'epub',
    valid: format === 'epub' ? errs.length === 0 : undefined,
    validation: pkg.validation || null,
    warnings: errs.length
      ? [errs.length + ' structural issue(s) found by the built-in EPUB self-check; this file may not open in all readers. Not a substitute for epubcheck.']
      : [],
  };
}

async function exportAccessibleOfficeNode(opts) {
  const o = opts || {};
  const format = String(o.format || '').toLowerCase();
  if (!o.html || typeof o.html !== 'string') throw new Error('html is required');
  if (!OFFICE_FORMATS[format]) {
    return { supported: false, reason: 'unsupported-format' };
  }

  const loaded = loadExportRuntime(o);
  if (!loaded.supported) return loaded;

  const Office = loaded.runtime.AccessibleOfficeExport;
  if (!Office || typeof Office.build !== 'function') {
    return { supported: false, reason: 'accessible-office-export-unavailable' };
  }

  const res = await Office.build({
    html: o.html,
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

module.exports = {
  ALT_FORMATS,
  OFFICE_FORMATS,
  exportAltFormatNode,
  exportAccessibleOfficeNode,
  validateEpubNode,
  isNodeExporterAvailable,
  resetNodeExporterCache,
};
