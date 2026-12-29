// view_pdf_validator_module.js
//
// Browser-side post-export PDF/UA-1 self-check. Same checks as the CLI
// validator at dev-tools/demo/exported_pdf_validator.cjs but runs in-Canvas
// against window.PDFLib (which is already loaded for the remediation pipeline).
//
// Wired into createTaggedPdf's return: after _bytes is produced, this module
// re-parses the bytes and runs structural assertions, attaching the result as
// `postExportValidator` on the createTaggedPdf return object. The Conformance
// Report renderer surfaces a compact pass/fail summary section.
//
// IMPORTANT: this is the IN-CANVAS validator. The CLI counterpart at
// dev-tools/demo/exported_pdf_validator.cjs is the dev/demo artifact (same
// checks, runs against any PDF on disk). veraPDF (Java) is the
// institutional-grade third-party validator that complements both —
// see dev-tools/demo/verapdf_check.cjs + docs/verapdf_install.md.
//
// UNIFIED CORE — shared directly by the in-Canvas browser runtime
// (window.AlloModules.PdfValidator) and the Node CLI validator
// (dev-tools/demo/exported_pdf_validator.cjs) via UMD/CJS module.exports.

(function (root, factory) {
  'use strict';

  var hasWindow = typeof window !== 'undefined';
  var hasModuleExports = typeof module === 'object' && module && module.exports;
  if (!hasWindow && !hasModuleExports) return;
  if (hasWindow && window.AlloModules && window.AlloModules.PdfValidator) {
    try { console.log('[PdfValidator] already loaded, skipping'); } catch (_) {}
    if (hasModuleExports) module.exports = window.AlloModules.PdfValidator;
    return;
  }

  var api = factory(hasWindow ? window : null, hasModuleExports);
  if (hasWindow) {
    window.AlloModules = window.AlloModules || {};
    window.AlloModules.PdfValidator = api;
    try { console.log('[PdfValidator] Loaded — window.AlloModules.PdfValidator.validateExportedPdfBytes(bytes)'); } catch (_) {}
  }
  if (hasModuleExports) {
    module.exports = api;
  }
})(typeof window !== 'undefined' ? window : (typeof globalThis !== 'undefined' ? globalThis : this), function (win, hasModuleExports) {
  'use strict';

  var LEAF_ROLES = ['H1','H2','H3','H4','H5','H6','Title','P','Figure','Formula','Caption','BlockQuote','Lbl','LBody','TH','TD','Span','Link','Note','FENote','Code','Sub','Em','Strong','Form'];
  var CONTAINER_ROLES = ['Document','DocumentFragment','Part','Article','Sect','Section','Aside','Div','NonStruct','Private','Artifact','Table','TR','TBody','THead','TFoot','L','LI'];

  function _ensurePdfValidatorA11yCss() {
    var doc = (win && win.document) || (typeof document !== 'undefined' ? document : null);
    if (!doc || !doc.head || typeof doc.getElementById !== 'function' || typeof doc.createElement !== 'function') return;
    if (doc.getElementById('allo-pdf-validator-a11y-css')) return;
    try {
      var st = doc.createElement('style');
      st.id = 'allo-pdf-validator-a11y-css';
      st.textContent =
        '[data-pdf-validator-ui="true"] :where(button, a, summary, input, select, textarea, [tabindex]):focus-visible, .allo-pdf-validator :where(button, a, summary, input, select, textarea, [tabindex]):focus-visible { outline: 3px solid #2563eb !important; outline-offset: 2px !important; }\n' +
        '@media (prefers-reduced-motion: reduce) { [data-pdf-validator-ui="true"], [data-pdf-validator-ui="true"] *, .allo-pdf-validator, .allo-pdf-validator * { animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; transition-duration: 0.01ms !important; scroll-behavior: auto !important; } }\n' +
        '@media (forced-colors: active) { [data-pdf-validator-ui="true"], .allo-pdf-validator { background: Canvas !important; color: CanvasText !important; border-color: CanvasText !important; } [data-pdf-validator-ui="true"] :where(button, summary, input, select), .allo-pdf-validator :where(button, summary, input, select) { background: ButtonFace !important; color: ButtonText !important; border: 2px solid ButtonText !important; } [data-pdf-validator-ui="true"] :focus-visible, .allo-pdf-validator :focus-visible { outline: 3px solid Highlight !important; outline-offset: 2px !important; } }';
      doc.head.appendChild(st);
    } catch (_) {}
  }

  function _announcePdfValidatorStatus(message) {
    var text = typeof message === 'string' ? message.trim() : '';
    if (!text) return;
    try {
      var doc = (win && win.document) || (typeof document !== 'undefined' ? document : null);
      if (doc && doc.body) {
        var region = doc.getElementById('allo-pdf-validator-status');
        if (!region) {
          region = doc.createElement('div');
          region.id = 'allo-pdf-validator-status';
          region.setAttribute('role', 'status');
          region.setAttribute('aria-live', 'polite');
          region.setAttribute('aria-atomic', 'true');
          region.style.cssText = 'position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0';
          doc.body.appendChild(region);
        }
        region.textContent = '';
        region.textContent = text;
      }
      if (win && typeof win.announceToSR === 'function') win.announceToSR(text);
    } catch (_) {}
  }
  _ensurePdfValidatorA11yCss();

  // ── Walk the StructTreeRoot once, collecting per-element facts ──
  function walkStructTree(stRoot, ctx, PDFLib, pageIndex) {
    if (!stRoot || !ctx || !PDFLib) return [];
    var PDFName = PDFLib.PDFName;
    var PDFArray = PDFLib.PDFArray;
    var PDFDict = PDFLib.PDFDict;
    var PDFRef = PDFLib.PDFRef;
    var PDFNumber = PDFLib.PDFNumber; // audit #22: real class so an integer-MCID /K leaf passes instanceof
    var nm = function (n) { return PDFName.of(n); };
    var resolve = function (o) {
      if (!(o instanceof PDFRef)) return o;
      try { return ctx.lookup(o); } catch (_) { return null; }
    };
    var decodePdfString = function (raw) {
      var o = resolve(raw);
      if (o == null) return '';
      try {
        if (typeof o.decodeText === 'function') return String(o.decodeText() || '');
        if (typeof o.asString === 'function') return String(o.asString() || '');
        var s = String(o);
        return s.replace(/^\(|\)$/g, '');
      } catch (_) { return ''; }
    };
    // Resolve /RoleMap so custom author roles (e.g. /Heading1 -> /H1) validate accurately.
    var STANDARD_ROLE_SET = Object.create(null);
    for (var sri = 0; sri < LEAF_ROLES.length; sri++) STANDARD_ROLE_SET[LEAF_ROLES[sri]] = 1;
    for (var sci = 0; sci < CONTAINER_ROLES.length; sci++) STANDARD_ROLE_SET[CONTAINER_ROLES[sci]] = 1;
    var roleMap = Object.create(null);
    try {
      var rmDict = stRoot.get ? resolve(stRoot.get(nm('RoleMap'))) : null;
      if (rmDict && rmDict.entries) {
        var rmCount = 0;
        for (var rmp of rmDict.entries()) {
          if (++rmCount > 512) break;
          var rKey = String(rmp[0] || '').replace(/^\//, '');
          var rVal = String(resolve(rmp[1]) || '').replace(/^\//, '');
          if (rKey && rVal && rKey !== '__proto__' && rKey !== 'constructor' && rKey !== 'prototype') {
            roleMap[rKey] = rVal;
          }
        }
      }
    } catch (_) {}
    var mapRole = function (rawRole) {
      var cur = rawRole;
      for (var hop = 0; hop < 4; hop++) {
        if (!cur || STANDARD_ROLE_SET[cur] || !roleMap[cur]) break;
        cur = roleMap[cur];
      }
      return cur;
    };
    var hasMathMlAssociatedFile = function (afRaw) {
      if (!afRaw) return false;
      var afResolved = resolve(afRaw);
      if (!afResolved) return false;
      var specs = [];
      if (afResolved instanceof PDFArray) {
        var afLen = Math.min(afResolved.size(), 32);
        for (var afi = 0; afi < afLen; afi++) specs.push(resolve(afResolved.get(afi)));
      } else {
        specs.push(afResolved);
      }
      for (var si = 0; si < specs.length; si++) {
        var fsDict = specs[si];
        if (!(fsDict instanceof PDFDict)) continue;
        var efDict = resolve(fsDict.get(nm('EF')));
        if (efDict instanceof PDFDict) {
          var efStream = resolve(efDict.get(nm('UF'))) || resolve(efDict.get(nm('F')));
          var efMeta = efStream && efStream.dict ? efStream.dict : (efStream instanceof PDFDict ? efStream : null);
          if (efMeta && efMeta.get) {
            var subStr = String(resolve(efMeta.get(nm('Subtype'))) || '').toLowerCase();
            if (subStr.indexOf('mathml') >= 0) return true;
          }
        }
        var fname = decodePdfString(fsDict.get(nm('UF')) || fsDict.get(nm('F'))).toLowerCase();
        if (/\.(?:mml|mathml)$/.test(fname)) return true;
      }
      return false;
    };
    var elems = [];
    var activeRefs = new Set();
    var MAX_STRUCT_ELEMS = 200000;
    var MAX_VISITS = 800000;
    var visits = 0;

    function walk(objIn, depth, parentRole) {
      if (++visits > MAX_VISITS || elems.length >= MAX_STRUCT_ELEMS) return false;
      var refKey = (objIn instanceof PDFRef) ? String(objIn) : '';
      if (refKey && activeRefs.has(refKey)) return false;
      var obj = resolve(objIn);
      if (depth > 60 || obj == null) return false;
      if (refKey) activeRefs.add(refKey);
      try {
        if (obj instanceof PDFArray) {
          var _any = false;
          for (var i = 0; i < obj.size(); i++) {
            if (visits > MAX_VISITS || elems.length >= MAX_STRUCT_ELEMS) break;
            if (walk(obj.get(i), depth + 1, parentRole)) _any = true;
          }
          return _any;
        }
        if (obj instanceof PDFNumber) return true;
        if (!(obj instanceof PDFDict)) return false;
        var S = obj.get(nm('S'));
        if (!S) {
          var _t0 = String(resolve(obj.get(nm('Type'))) || '');
          if (_t0 === '/MCR') return obj.get(nm('MCID')) != null;
          if (_t0 === '/OBJR') return obj.get(nm('Obj')) != null;
          var k0 = obj.get(nm('K'));
          if (k0 != null) return walk(k0, depth + 1, parentRole);
          return false;
        }
        var rawRole = String(S).replace(/^\//, '');
        var role = mapRole(rawRole);
        var K = obj.get(nm('K'));
        var hasContent = false, hasChild = false, pgRef = null;
        if (K != null) {
          var kr = resolve(K);
          var items;
          if (kr instanceof PDFArray) {
            items = [];
            var krLen = Math.min(kr.size(), 10000);
            for (var j = 0; j < krLen; j++) items.push(resolve(kr.get(j)));
          } else {
            items = [kr];
          }
          for (var x = 0; x < items.length; x++) {
            var it = items[x];
            if (it instanceof PDFNumber) hasContent = true; // integer MCID = marked content on the page (audit #22: was a constructor-NAME duck-type that mis-classed under the minified bundle → false-FAIL orphan)
            else if (it instanceof PDFDict) {
              var t = resolve(it.get(nm('Type')));
              var ts = t ? String(t) : '';
              if (ts === '/MCR') {
                if (it.get(nm('MCID')) != null) { hasContent = true; if (!pgRef) pgRef = it.get(nm('Pg')); }
              } else if (ts === '/OBJR') {
                if (it.get(nm('Obj')) != null) hasContent = true;
              } else if (it.get(nm('S'))) {
                hasChild = true;
              }
            }
          }
        }
        // ActualText VALUE (not just presence): needed for the pure-marker
        // /Lbl exemption — non-ASCII reloads as a hex string unless decoded.
        var atObj = resolve(obj.get(nm('ActualText')));
        var atText = decodePdfString(atObj);
        // /Scope DETECTION (audit #10, 2026-06-15): the "Every TH has /Scope" rule below previously
        // tested only for the PRESENCE of an /A attribute dict, so a TH whose /A carried layout attrs
        // (e.g. O:/Table seeded after a ColSpan/RowSpan edit) but NO /Scope key falsely PASSED — a
        // false-PASS in the credibility-bearing byte validator. /A may be a single attribute dict OR
        // an array of them, and either may be an indirect ref — scan them all for an actual /Scope key.
        var aObj = obj.get(nm('A'));
        var hasScope = false;
        if (aObj) {
          var ar = resolve(aObj);
          var aItems = [];
          if (ar instanceof PDFArray) { var arLen = Math.min(ar.size(), 256); for (var ai = 0; ai < arLen; ai++) aItems.push(resolve(ar.get(ai))); }
          else { aItems.push(ar); }
          for (var ax = 0; ax < aItems.length; ax++) { var ad = aItems[ax]; if (ad instanceof PDFDict && ad.get(nm('Scope'))) { hasScope = true; break; } }
        }
        var _myIdx = elems.length;
        var altObj = resolve(obj.get(nm('Alt')));
        var altText = decodePdfString(altObj);
        var _pgKey = String(pgRef || obj.get(nm('Pg')) || '');
        var elemLang = decodePdfString(obj.get(nm('Lang'))).trim();
        var afObj = obj.get(nm('AF'));
        elems.push({
          role: role,
          rawRole: rawRole,
          parentRole: parentRole || '',
          hasK: K != null,
          hasContent: hasContent,
          hasChild: hasChild,
          hasAlt: altText.trim().length > 0,
          altText: altText,
          page: pageIndex && pageIndex.has(_pgKey) ? pageIndex.get(_pgKey) : null,
          hasActualText: !!atObj && atText.trim().length > 0,
          actualText: atText,
          hasA: !!aObj,
          hasScope: hasScope,
          hasLang: elemLang.length > 0,
          hasID: !!resolve(obj.get(nm('ID'))),
          hasAf: !!afObj,
          hasMathMlAf: hasMathMlAssociatedFile(afObj),
        });
        if (K != null) { var _sub = walk(K, depth + 1, role); if (_sub) elems[_myIdx].hasDescContent = true; }
        return hasContent || !!elems[_myIdx].hasDescContent;
      } finally {
        if (refKey) activeRefs.delete(refKey);
      }
    }

    var rootK = stRoot && stRoot.get ? stRoot.get(nm('K')) : null;
    if (rootK != null) walk(rootK, 0, '');
    return elems;
  }

  // Pure list-marker /Lbl: its glyph lives inside the same content line the
  // sibling LBody's MCR covers, and one MCID maps to one StructElem — so a
  // marker-only Lbl can never be independently linked. The pipeline's
  // evidence-based UA gate exempts these; the validator must match or it
  // CONTRADICTS the shipped declaration on every document with a list.
  // Quote chars included: standard-14 '•' round-trips as '"' on some decode
  // paths (observed in the goldens).
  function isMarkerLbl(e) {
    if (!e || typeof e !== 'object' || e.role !== 'Lbl') return false;
    var t = String(e.actualText || '').replace(/^[(/]|\)$/g, '').trim();
    return /^(["'•◦▪‣·*–-]|\d{1,3}[.)]|[A-Za-z][.)])$/.test(t); // "b.": a lettered list (2026-12-09)
  }

  // ── Reading notes (2026-11-04, RSU 57 budget_v5) ── veraPDF and every rule below passed a tagged PDF whose tree read
  // on past its last section: bullets decoded as "u", page numbers, axis ticks, a second H1. These are things a person
  // should look at, from the tree alone. They are NOTES: status 'warn', never counted as a failure, so they cannot
  // change a verdict or hold a PDF. `elems` in tree order (page: 1-based or null). Returns [{ id, count, detail }].
  var READ_ROLES = Object.assign(Object.create(null), { H1: 1, H2: 1, H3: 1, H4: 1, H5: 1, H6: 1, P: 1, Caption: 1, BlockQuote: 1, LBody: 1, Figure: 1, TH: 1, TD: 1 });
  var FRAGMENT_ROLES = Object.assign(Object.create(null), { H1: 1, H2: 1, H3: 1, H4: 1, H5: 1, H6: 1, P: 1, Caption: 1, BlockQuote: 1 });
  var PLACEHOLDER_ALT = 'Image (description unavailable)';
  function readingNotes(elems) {
    if (!Array.isArray(elems)) return [];
    var safeElems = elems.filter(function (e) { return e && typeof e === 'object'; });
    var notes = [];
    var quote = function (s, n) { var t = String(s || '').replace(/\s+/g, ' ').trim(); return '"' + (t.length > n ? t.slice(0, n).replace(/\s+\S*$/, '') + '…' : t) + '"'; };
    var label = function (e) { var t = e.role === 'Figure' ? e.altText : e.actualText; return t ? ' at ' + quote(t, 50) : ''; }; // a text form's paragraph stores no text
    var h1 = safeElems.filter(function (e) { return e.role === 'H1'; });
    if (h1.length > 1) notes.push({ id: 'several-h1', count: h1.length, detail: 'The tagged PDF has ' + h1.length + ' top-level headings (' + h1.slice(0, 3).map(function (e) { return quote(e.actualText, 40); }).join(', ') + (h1.length > 3 ? ', …' : '') + '). A document usually has one: a screen reader user may take a later one for a new document.' });
    var seq = safeElems.filter(function (e) { return READ_ROLES[e.role] && e.hasContent && typeof e.page === 'number' && Number.isFinite(e.page); });
    var back = [];
    for (var i = 1; i < seq.length; i++) if (seq[i].page < seq[i - 1].page) back.push({ from: seq[i - 1].page, to: seq[i].page, at: seq[i] });
    if (back.length) notes.push({ id: 'goes-back', count: back.length, detail: 'A screen reader goes back to an earlier page ' + back.length + (back.length === 1 ? ' time' : ' times') + ' in the tagged PDF: from page ' + back[0].from + ' to page ' + back[0].to + label(back[0].at) + (back.length > 1 ? ', and more' : '') + '. Moved footnotes can do this; check that it reads in a sensible order.' });
    var frags = safeElems.filter(function (e) {
      if (!FRAGMENT_ROLES[e.role] || !e.hasContent) return false;
      var t = String(e.actualText || '').trim();
      return /^[A-Za-z]$/.test(t) || /^[^\p{L}\p{N}\s]{1,3}$/u.test(t) || /^\d{1,4}$/.test(t);
    });
    if (frags.length) notes.push({ id: 'stray-fragments', count: frags.length, detail: frags.length + ' tiny ' + (frags.length === 1 ? 'piece' : 'pieces') + ' of text ' + (frags.length === 1 ? 'is' : 'are') + ' read on ' + (frags.length === 1 ? 'its' : 'their') + ' own in the tagged PDF (' + frags.slice(0, 4).map(function (e) { return quote(e.actualText, 8); }).join(', ') + (frags.length > 4 ? ', …' : '') + '): often bullets or page numbers that should be page decoration.' });
    var ph = safeElems.filter(function (e) { return e.role === 'Figure' && e.altText === PLACEHOLDER_ALT; });
    if (ph.length) {
      var pgs = ph.map(function (e) { return e.page; }).filter(function (p, n, a) { return typeof p === 'number' && Number.isFinite(p) && a.indexOf(p) === n; });
      notes.push({ id: 'placeholder-alt', count: ph.length, detail: ph.length + (ph.length === 1 ? ' picture' : ' pictures') + ' in the tagged PDF ' + (ph.length === 1 ? 'has' : 'have') + ' no description and ' + (ph.length === 1 ? 'reads' : 'read') + ' "' + PLACEHOLDER_ALT + '"' + (pgs.length ? ' (page' + (pgs.length === 1 ? ' ' : 's ') + pgs.slice(0, 6).join(', ') + (pgs.length > 6 ? ', …' : '') + ')' : '') + '.' });
    }
    var headingSkips = [];
    var prevHeadingLevel = 0;
    for (var hi = 0; hi < safeElems.length; hi++) {
      var hm = /^H([1-6])$/.exec(String(safeElems[hi].role || ''));
      if (!hm) continue;
      var hLvl = Number(hm[1]);
      if (prevHeadingLevel > 0 && hLvl > prevHeadingLevel + 1) {
        headingSkips.push('H' + prevHeadingLevel + ' -> H' + hLvl);
      }
      prevHeadingLevel = hLvl;
    }
    if (headingSkips.length) {
      notes.push({ id: 'heading-skip', count: headingSkips.length, detail: 'The tagged PDF skips heading levels ' + headingSkips.length + (headingSkips.length === 1 ? ' time' : ' times') + ' (' + headingSkips.slice(0, 4).join(', ') + (headingSkips.length > 4 ? ', …' : '') + '). Sequential heading levels help screen reader users navigate the outline.' });
    }
    return notes;
  }

  var MAX_PDF_BYTES = 200 * 1024 * 1024;
  var MAX_XMP_BYTES = 1024 * 1024;

  function resolvePdfLib(options) {
    if (options && (options.pdfLib || options.PDFLib)) return options.pdfLib || options.PDFLib;
    if (win && win.PDFLib) return win.PDFLib;
    if (typeof window !== 'undefined' && window.PDFLib) return window.PDFLib;
    if (typeof globalThis !== 'undefined' && globalThis.PDFLib) return globalThis.PDFLib;
    if (hasModuleExports && typeof require === 'function') {
      var pathMod = null;
      try { pathMod = require('path'); } catch (_) {}
      var candidates = [
        pathMod && typeof __dirname === 'string' ? pathMod.join(__dirname, 'desktop', 'mcp', 'vendor', 'pdf-lib.min.js') : './desktop/mcp/vendor/pdf-lib.min.js',
        pathMod && typeof __dirname === 'string' ? pathMod.join(__dirname, 'node_modules', 'pdf-lib') : 'pdf-lib',
        'pdf-lib',
        'C:/tmp/node_modules/pdf-lib',
      ];
      for (var ci = 0; ci < candidates.length; ci++) {
        try {
          var loaded = require(candidates[ci]);
          if (loaded && loaded.PDFDocument) return loaded;
        } catch (_) {}
      }
    }
    return null;
  }

  // ── Main validator: takes PDF bytes (Uint8Array / Buffer / ArrayBuffer), returns a structured report ──
  async function validateExportedPdfBytes(bytes, options) {
    var PDFLib = resolvePdfLib(options);
    if (!PDFLib) {
      return {
        error: hasModuleExports
          ? 'pdf-lib not available — pass { pdfLib } in Node or load window.PDFLib in the browser'
          : 'window.PDFLib not available — this module must run after pdf-lib is loaded',
        checks: [],
        summary: { overall: 'ERROR', pass: 0, fail: 0 },
      };
    }
    var pdfBytes = null;
    if (bytes instanceof Uint8Array) pdfBytes = bytes;
    else if (typeof ArrayBuffer === 'function' && bytes instanceof ArrayBuffer) pdfBytes = new Uint8Array(bytes);
    else if (bytes && typeof bytes.byteLength === 'number' && typeof ArrayBuffer === 'function' && ArrayBuffer.isView && ArrayBuffer.isView(bytes)) pdfBytes = new Uint8Array(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    if (!pdfBytes || pdfBytes.byteLength === 0) {
      _announcePdfValidatorStatus('PDF accessibility validation error: Invalid or empty PDF bytes.');
      return { error: 'Invalid or empty PDF bytes', checks: [], summary: { overall: 'ERROR', pass: 0, fail: 0 } };
    }
    if (pdfBytes.byteLength > MAX_PDF_BYTES) {
      _announcePdfValidatorStatus('PDF accessibility validation error: PDF exceeds maximum validator size limit.');
      return { error: 'PDF exceeds maximum validator size limit', checks: [], summary: { overall: 'ERROR', pass: 0, fail: 0 } };
    }
    var PDFDocument = PDFLib.PDFDocument;
    var PDFName = PDFLib.PDFName;
    var PDFRef = PDFLib.PDFRef;

    var doc;
    try {
      doc = await PDFDocument.load(pdfBytes, { ignoreEncryption: true });
    } catch (e) {
      return { error: 'Failed to load PDF bytes: ' + (e && e.message), checks: [], summary: { overall: 'ERROR', pass: 0, fail: 0 } };
    }

    // Avoid a second full PDFDocument.load when pdf-lib exposes doc.isEncrypted directly.
    var isEncrypted = false;
    if (typeof doc.isEncrypted === 'boolean') {
      isEncrypted = doc.isEncrypted;
    } else {
      try {
        await PDFDocument.load(pdfBytes, { ignoreEncryption: false });
      } catch (e) {
        isEncrypted = /encrypted|password/i.test((e && e.message) || '');
      }
    }

    var ctx = doc.context;
    var catalog = doc.catalog;
    if (!ctx || !catalog || typeof catalog.get !== 'function') {
      return { error: 'PDF missing catalog or context', checks: [], summary: { overall: 'ERROR', pass: 0, fail: 0 } };
    }
    try {
    var nm = function (n) { return PDFName.of(n); };
    var resolve = function (o) {
      if (!(o instanceof PDFRef)) return o;
      try { return ctx.lookup(o); } catch (_) { return null; }
    };
    var decodeCatalogStr = function (raw) {
      var o = resolve(raw);
      if (o == null) return '';
      try {
        if (typeof o.decodeText === 'function') return String(o.decodeText() || '');
        if (typeof o.asString === 'function') return String(o.asString() || '');
        return String(o).replace(/^\(|\)$/g, '');
      } catch (_) { return ''; }
    };

    var stRoot = resolve(catalog.get(nm('StructTreeRoot')));
    var markInfo = resolve(catalog.get(nm('MarkInfo')));
    var markedRaw = markInfo && markInfo.get ? resolve(markInfo.get(nm('Marked'))) : null;
    var suspectsRaw = markInfo && markInfo.get ? resolve(markInfo.get(nm('Suspects'))) : null;
    var catalogVersionRaw = resolve(catalog.get(nm('Version')));
    var pdfVersion = catalogVersionRaw ? String(catalogVersionRaw).replace(/^\//, '').trim() : '';
    if (!pdfVersion) {
      try {
        var hdr = new TextDecoder('latin1').decode(pdfBytes.subarray(0, Math.min(32, pdfBytes.byteLength)));
        var vmHdr = /%PDF-(\d+\.\d+)/.exec(hdr);
        if (vmHdr) pdfVersion = vmHdr[1];
      } catch (_) {}
    }
    var langRaw = decodeCatalogStr(catalog.get(nm('Lang'))).replace(/[\x00-\x1f\x7f]/g, '').trim().slice(0, 64);
    var pages = doc.getPages();
    var viewerPrefs = resolve(catalog.get(nm('ViewerPreferences')));
    var displayDocTitle = viewerPrefs && viewerPrefs.get ? resolve(viewerPrefs.get(nm('DisplayDocTitle'))) : null;
    var outlines = resolve(catalog.get(nm('Outlines')));
    // /Info lives in the TRAILER, not the catalog — the old catalog lookup
    // made this rule fail on every document, including the pipeline's own
    // output (caught by the validator-parity golden, 2026-06-12). Use
    // pdf-lib's accessor, which reads the trailer correctly.
    var docTitle = null;
    try { docTitle = typeof doc.getTitle === 'function' ? (doc.getTitle() || null) : null; } catch (_) { docTitle = null; }

    // Font embedding walk — collect EVERY font dict, not just page-level /Font:
    // also nested form-XObject Resources, and Type0 DESCENDANT FontDescriptors (a
    // composite font's descriptor lives on its CIDFont, not the Type0 dict). The old
    // walk read only page /Font and checked FontDescriptor on the top font, so it (a)
    // missed fonts inside form XObjects and (b) miscounted Type0/Type3 — the exact
    // §7.21.4.1 divergence from veraPDF (pass-while-veraPDF-fails). (2026-06-19 parity)
    var fontsTotal = 0, fontsEmbedded = 0;
    var _seenFont = (typeof WeakSet === 'function') ? new WeakSet() : null;
    var _seenResources = (typeof WeakSet === 'function') ? new WeakSet() : null;
    var _fontWalkVisits = 0;
    var MAX_FONT_WALK_VISITS = 5000;
    function _fontEmbedded(font) {
      if (!font || !font.get) return false;
      var sub = String(resolve(font.get(nm('Subtype'))) || '');
      if (sub === '/Type3') return true; // glyphs are CharProcs content streams — embedded by definition
      var fd = resolve(font.get(nm('FontDescriptor')));
      if (!fd && sub === '/Type0') {
        var desc = resolve(font.get(nm('DescendantFonts')));
        var cid = (desc instanceof PDFLib.PDFArray && desc.size() > 0) ? resolve(desc.get(0)) : null;
        if (cid && cid.get) fd = resolve(cid.get(nm('FontDescriptor')));
      }
      if (fd && fd.get) return !!(resolve(fd.get(nm('FontFile'))) || resolve(fd.get(nm('FontFile2'))) || resolve(fd.get(nm('FontFile3'))));
      return false;
    }
    function _walkAppearanceEntry(apEntry, depth) {
      if (!apEntry || depth > 4 || ++_fontWalkVisits > MAX_FONT_WALK_VISITS) return;
      var resolved = resolve(apEntry);
      if (!resolved) return;
      var dict = resolved.dict ? resolved.dict : (resolved.get ? resolved : null);
      if (dict && dict.get && String(resolve(dict.get(nm('Subtype'))) || '') === '/Form') {
        _walkFonts(resolve(dict.get(nm('Resources'))), depth + 1);
      } else if (resolved.entries) {
        try {
          for (var apSub of resolved.entries()) {
            if (_fontWalkVisits > MAX_FONT_WALK_VISITS) break;
            var subObj = resolve(apSub[1]);
            var subDict = subObj && subObj.dict ? subObj.dict : (subObj && subObj.get ? subObj : null);
            if (subDict && subDict.get && String(resolve(subDict.get(nm('Subtype'))) || '') === '/Form') {
              _walkFonts(resolve(subDict.get(nm('Resources'))), depth + 1);
            }
          }
        } catch (_) {}
      }
    }
    function _walkFonts(resources, depth) {
      if (!resources || !resources.get || depth > 4 || ++_fontWalkVisits > MAX_FONT_WALK_VISITS) return;
      if (_seenResources) { if (_seenResources.has(resources)) return; _seenResources.add(resources); }
      var fontDict = resolve(resources.get(nm('Font')));
      if (fontDict && fontDict.entries) {
        try { for (var fp of fontDict.entries()) {
          if (_fontWalkVisits > MAX_FONT_WALK_VISITS) break;
          var f = resolve(fp[1]);
          if (!f || !f.get) continue;
          if (_seenFont) { if (_seenFont.has(f)) continue; _seenFont.add(f); }
          fontsTotal++; if (_fontEmbedded(f)) fontsEmbedded++;
        } } catch (_) {}
      }
      var xobj = resolve(resources.get(nm('XObject')));
      if (xobj && xobj.entries) {
        try { for (var xp of xobj.entries()) {
          if (_fontWalkVisits > MAX_FONT_WALK_VISITS) break;
          var xo = resolve(xp[1]);
          var xdict = xo && xo.dict ? xo.dict : (xo && xo.get ? xo : null);
          if (xdict && xdict.get && String(resolve(xdict.get(nm('Subtype'))) || '') === '/Form') {
            _walkFonts(resolve(xdict.get(nm('Resources'))), depth + 1);
          }
        } } catch (_) {}
      }
    }
    try {
      for (var p = 0; p < pages.length; p++) {
        var pageRes = (typeof pages[p].node.Resources === 'function' ? pages[p].node.Resources() : null) || resolve(pages[p].node.get(nm('Resources')));
        _walkFonts(pageRes, 0);
        var pAnnots = resolve(pages[p].node.get(nm('Annots')));
        if (pAnnots && typeof pAnnots.size === 'function') {
          var pAnnotsLen = Math.min(pAnnots.size(), 2000);
          for (var pa = 0; pa < pAnnotsLen; pa++) {
            var pAnnot = resolve(pAnnots.get(pa));
            var apDict = pAnnot && pAnnot.get ? resolve(pAnnot.get(nm('AP'))) : null;
            if (apDict && apDict.get) {
              _walkAppearanceEntry(apDict.get(nm('N')), 0);
              _walkAppearanceEntry(apDict.get(nm('R')), 0);
              _walkAppearanceEntry(apDict.get(nm('D')), 0);
            }
          }
        }
      }
    } catch (_) { /* best-effort */ }

    // Link annotations (PDF/UA-1 §7.18.5 + §7.18): each needs /Contents (the
    // alternate description) and /StructParent (reachability from the tree).
    // Link & Widget annotations (PDF/UA-1 §7.18.1, §7.18.5 + §7.18): Links need /Contents
    // and /StructParent; Widgets need /TU (tooltip, on widget or /Parent field) and /StructParent.
    // Annotated pages also need /Tabs /S (§7.18.3) so keyboard tab order follows structure.
    var linkAnnotsTotal = 0, linkAnnotsWithContents = 0, linkAnnotsWithStructParent = 0;
    var internalLinksTotal = 0, internalLinksWithSd = 0;
    var widgetAnnotsTotal = 0, widgetAnnotsWithTu = 0, widgetAnnotsWithContents = 0, widgetAnnotsWithStructParent = 0;
    var pagesWithAnnots = 0, pagesWithAnnotsTabsS = 0;
    var _isValidSdArray = function (sdObj) {
      var sd = resolve(sdObj);
      if (!(sd instanceof PDFLib.PDFArray) || sd.size() < 2) return false;
      var target = resolve(sd.get(0));
      return !!(target && target.get && (String(resolve(target.get(nm('Type'))) || '') === '/StructElem' || target.get(nm('S')) != null));
    };
    var _hasValidSd = function (actionObj) {
      if (!actionObj || !actionObj.get) return false;
      if (String(resolve(actionObj.get(nm('S'))) || '') !== '/GoTo') return false;
      return _isValidSdArray(actionObj.get(nm('SD')));
    };
    try {
      for (var lp = 0; lp < pages.length; lp++) {
        var lAnnots = resolve(pages[lp].node.get(nm('Annots')));
        if (!lAnnots || typeof lAnnots.size !== 'function' || lAnnots.size() === 0) continue;
        pagesWithAnnots++;
        if (String(resolve(pages[lp].node.get(nm('Tabs'))) || '') === '/S') pagesWithAnnotsTabsS++;
        var lAnnotsLen = Math.min(lAnnots.size(), 10000);
        for (var la = 0; la < lAnnotsLen; la++) {
          var annot = resolve(lAnnots.get(la));
          if (!annot || !annot.get) continue;
          var annotSub = String(resolve(annot.get(nm('Subtype'))) || '');
          if (annotSub === '/Link') {
            linkAnnotsTotal++;
            if (decodeCatalogStr(annot.get(nm('Contents'))).trim().length > 0) linkAnnotsWithContents++;
            if (annot.get(nm('StructParent')) != null) linkAnnotsWithStructParent++;
            var linkDest = annot.get(nm('Dest'));
            var linkDirectSd = annot.get(nm('SD'));
            var linkAct = resolve(annot.get(nm('A')));
            var isGoToAct = !!(linkAct && linkAct.get && String(resolve(linkAct.get(nm('S'))) || '') === '/GoTo');
            if (linkDest != null || linkDirectSd != null || isGoToAct) {
              internalLinksTotal++;
              if (_hasValidSd(linkAct) || _isValidSdArray(linkDirectSd)) internalLinksWithSd++;
            }
          } else if (annotSub === '/Widget') {
            widgetAnnotsTotal++;
            var tuText = decodeCatalogStr(annot.get(nm('TU'))).trim();
            if (!tuText) {
              var wParent = resolve(annot.get(nm('Parent')));
              if (wParent && wParent.get) tuText = decodeCatalogStr(wParent.get(nm('TU'))).trim();
            }
            if (tuText.length > 0) widgetAnnotsWithTu++;
            if (decodeCatalogStr(annot.get(nm('Contents'))).trim().length > 0) widgetAnnotsWithContents++;
            if (annot.get(nm('StructParent')) != null) widgetAnnotsWithStructParent++;
          }
        }
      }
    } catch (_) { /* best-effort */ }

    // PDF/UA-2 Clause 8.2.5.2 (standard structure namespace) & Clause 8.8 (outline /SD destinations).
    var hasPdf2SsnNamespace = false;
    var rootDocumentHasPdf2Namespace = false;
    var _isPdf2SsnDict = function (nsObj) {
      var d = resolve(nsObj);
      if (!d || !d.get) return false;
      return decodeCatalogStr(d.get(nm('NS'))).trim() === 'http://iso.org/pdf2/ssn';
    };
    try {
      if (stRoot && stRoot.get) {
        var nsArr = resolve(stRoot.get(nm('Namespaces')));
        if (nsArr instanceof PDFLib.PDFArray) {
          for (var nsi = 0; nsi < Math.min(nsArr.size(), 128); nsi++) {
            if (_isPdf2SsnDict(nsArr.get(nsi))) { hasPdf2SsnNamespace = true; break; }
          }
        }
        var rootK = resolve(stRoot.get(nm('K')));
        var topCandidates = [];
        if (rootK instanceof PDFLib.PDFArray) {
          for (var rki = 0; rki < Math.min(rootK.size(), 64); rki++) topCandidates.push(resolve(rootK.get(rki)));
        } else if (rootK) {
          topCandidates.push(rootK);
        }
        for (var tci = 0; tci < topCandidates.length; tci++) {
          var cand = topCandidates[tci];
          if (cand && cand.get && String(resolve(cand.get(nm('S'))) || '') === '/Document') {
            if (_isPdf2SsnDict(cand.get(nm('NS')))) { rootDocumentHasPdf2Namespace = true; break; }
          }
        }
      }
    } catch (_) { /* best-effort */ }

    var outlineItemsTotal = 0, outlineItemsWithSd = 0;
    try {
      if (outlines && outlines.get) {
        var _seenOutlines = (typeof WeakSet === 'function') ? new WeakSet() : null;
        var _outlineWalkCount = 0;
        var _walkOutline = function (itemRef, depth) {
          if (depth > 32) return;
          var cur = resolve(itemRef);
          while (cur && cur.get && ++_outlineWalkCount <= 5000) {
            if (_seenOutlines) { if (_seenOutlines.has(cur)) break; _seenOutlines.add(cur); }
            var oDest = cur.get(nm('Dest'));
            var oDirectSd = cur.get(nm('SD'));
            var oAct = resolve(cur.get(nm('A')));
            var oIsGoTo = !!(oAct && oAct.get && String(resolve(oAct.get(nm('S'))) || '') === '/GoTo');
            if (oDest != null || oDirectSd != null || oIsGoTo) {
              outlineItemsTotal++;
              if (_hasValidSd(oAct) || _isValidSdArray(oDirectSd)) outlineItemsWithSd++;
            }
            var firstChild = cur.get(nm('First'));
            if (firstChild) _walkOutline(firstChild, depth + 1);
            cur = resolve(cur.get(nm('Next')));
          }
        };
        var oFirst = outlines.get(nm('First'));
        if (oFirst) _walkOutline(oFirst, 0);
      }
    } catch (_) { /* best-effort */ }

    // XMP metadata text — for the declaration-consistency rule + §7.1 t8/t10 checks.
    // Supports uncompressed XMP as well as bounded FlateDecode XMP (via pdf-lib's
    // built-in FlateStream so browser UMD and Node CLI stay 100% identical).
    var _decodeXmpBytes = function (bytes) {
      if (!bytes || !bytes.byteLength) return '';
      var u8 = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
      if (u8.byteLength >= 2) {
        if (u8[0] === 0xFF && u8[1] === 0xFE) {
          try { return new TextDecoder('utf-16le').decode(u8); } catch (_) {}
        }
        if (u8[0] === 0xFE && u8[1] === 0xFF) {
          try { return new TextDecoder('utf-16be').decode(u8); } catch (_) {}
        }
      }
      return new TextDecoder('utf-8').decode(u8);
    };
    var xmpText = '', xmpUnreadable = false, xmpCompressed = false, hasMetadataStream = false;
    try {
      var metaStream = resolve(catalog.get(nm('Metadata')));
      if (metaStream) {
        hasMetadataStream = true;
        var metaFilter = metaStream.dict && metaStream.dict.get ? resolve(metaStream.dict.get(nm('Filter'))) : null;
        var metaBytes = metaStream.contents || (metaStream.getContents && metaStream.getContents());
        if (metaFilter) {
          var isSingleFlate = String(metaFilter) === '/FlateDecode'
            || (metaFilter instanceof PDFLib.PDFArray && metaFilter.size() === 1 && String(resolve(metaFilter.get(0))) === '/FlateDecode');
          if (isSingleFlate && typeof PDFLib.decodePDFRawStream === 'function' && metaBytes && metaBytes.byteLength > 0 && metaBytes.byteLength <= MAX_XMP_BYTES) {
            try {
              var decodedStream = PDFLib.decodePDFRawStream(metaStream);
              var inflated = typeof decodedStream.getBytes === 'function'
                ? decodedStream.getBytes(MAX_XMP_BYTES + 1)
                : decodedStream.decode();
              if (inflated && inflated.byteLength > 0 && inflated.byteLength <= MAX_XMP_BYTES) {
                var candidateXmp = _decodeXmpBytes(inflated);
                if (/<(?:x:xmpmeta|rdf:RDF|dc:|pdfuaid:|\?xpacket)/i.test(candidateXmp)) {
                  xmpText = candidateXmp;
                  xmpCompressed = true;
                } else {
                  xmpUnreadable = true;
                }
              } else {
                xmpUnreadable = true;
              }
            } catch (_) {
              xmpUnreadable = true;
            }
          } else {
            xmpUnreadable = true;
          }
        } else if (metaBytes && metaBytes.byteLength > MAX_XMP_BYTES) {
          xmpUnreadable = true;
        } else if (metaBytes) {
          xmpText = _decodeXmpBytes(metaBytes);
        }
      }
    } catch (_) { xmpUnreadable = true; }
    var uaPartMatch = xmpText.match(/<pdfuaid:part\b[^>]*>\s*([12])\s*<\/pdfuaid:part>|\bpdfuaid:part\s*=\s*["']([12])["']/i);
    var pdfuaPart = uaPartMatch ? Number(uaPartMatch[1] || uaPartMatch[2]) : null;
    var uaRevMatch = xmpText.match(/<pdfuaid:rev\b[^>]*>\s*([^<\s]+)\s*<\/pdfuaid:rev>|\bpdfuaid:rev\s*=\s*["']([^"']+)["']/i);
    var pdfuaRev = uaRevMatch ? String(uaRevMatch[1] || uaRevMatch[2]) : null;
    var uaDeclaredInXmp = pdfuaPart === 1 || pdfuaPart === 2;
    var xmpDcTitleMatch = xmpText.match(/<dc:title\b[^>]*>([\s\S]*?)<\/dc:title>/i);
    var xmpDcTitleText = xmpDcTitleMatch ? xmpDcTitleMatch[1].replace(/<[^>]+>/g, '').trim() : '';
    var hasParentTree = !!(stRoot && stRoot.get && resolve(stRoot.get(nm('ParentTree'))));

    // Walk the structure tree.
    var _pageIndex = new Map();
    for (var _pi = 0; _pi < pages.length; _pi++) _pageIndex.set(String(pages[_pi].ref), _pi + 1);
    var elems = stRoot ? walkStructTree(stRoot, ctx, PDFLib, _pageIndex) : [];
    var leaves = elems.filter(function (e) { return LEAF_ROLES.indexOf(e.role) >= 0; });
    var containers = elems.filter(function (e) { return CONTAINER_ROLES.indexOf(e.role) >= 0; });
    var markerLblCount = leaves.filter(isMarkerLbl).length;
    var isEmptyCell = function (e) { return (e.role === 'TH' || e.role === 'TD') && !e.hasK && (!e.hasActualText || e.actualText === ''); };
    var orphanedLeaves = leaves.filter(function (e) { return !e.hasContent && !e.hasDescContent && !isMarkerLbl(e) && !isEmptyCell(e); });
    // Containment (the veraPDF ISO 14289-1 7.2 structure class): cells inside
    // TR; TR inside Table/THead/TBody/TFoot; LI inside L; Lbl/LBody inside LI.
    var containment = { checked: 0, bad: [] };
    for (var ce = 0; ce < elems.length; ce++) {
      var el = elems[ce];
      // Parent -> child constraint (ISO 14289-1 §7.2 t10): TR may contain only TH/TD;
      // L may contain only Caption/LI/L; Table may contain only Caption/THead/TBody/TFoot/TR.
      if (el.parentRole === 'TR' && el.role !== 'TH' && el.role !== 'TD') {
        containment.checked++;
        if (containment.bad.length < 8) containment.bad.push(el.role + ' directly in TR');
      } else if (el.parentRole === 'L' && ['Caption', 'LI', 'L'].indexOf(el.role) === -1) {
        containment.checked++;
        if (containment.bad.length < 8) containment.bad.push(el.role + ' directly in L');
      } else if (el.parentRole === 'Table' && ['Caption', 'THead', 'TBody', 'TFoot', 'TR'].indexOf(el.role) === -1) {
        containment.checked++;
        if (containment.bad.length < 8) containment.bad.push(el.role + ' directly in Table');
      }
      var want = null;
      if (el.role === 'TH' || el.role === 'TD') want = ['TR'];
      else if (el.role === 'TR') want = ['Table', 'THead', 'TBody', 'TFoot'];
      else if (el.role === 'LI') want = ['L'];
      else if (el.role === 'LBody') want = ['LI'];
      else if (el.role === 'Lbl') want = ['LI', 'Note', 'FENote', 'Caption', 'BibEntry', 'TOCI', 'P', 'Div', 'Sect'];
      if (!want) continue;
      containment.checked++;
      if (want.indexOf(el.parentRole) === -1 && containment.bad.length < 8) containment.bad.push(el.role + ' in ' + (el.parentRole || '(root)'));
    }
    var byRoleMap = Object.create(null);
    for (var k = 0; k < elems.length; k++) byRoleMap[elems[k].role] = (byRoleMap[elems[k].role] || 0) + 1;
    var byRole = {};
    Object.keys(byRoleMap).forEach(function (rk) { if (rk !== '__proto__' && rk !== 'constructor' && rk !== 'prototype') byRole[rk] = byRoleMap[rk]; });
    var thElems = elems.filter(function (e) { return e.role === 'TH'; });
    var cellElems = elems.filter(function (e) { return e.role === 'TH' || e.role === 'TD'; });
    var figures = elems.filter(function (e) { return e.role === 'Figure'; });
    var formulas = elems.filter(function (e) { return e.role === 'Formula'; });

    var checks = [];
    function pass(rule, ok, detail) { checks.push({ rule: rule, status: ok ? 'pass' : 'fail', detail: detail || '' }); }

    pass('StructTreeRoot present', !!stRoot);
    pass('StructTreeRoot has /ParentTree', hasParentTree, hasParentTree ? 'present' : '(missing)');
    pass('MarkInfo /Marked true',
      String(markedRaw) === 'true' || (pdfuaPart === 2 && pdfVersion === '2.0' && markedRaw == null),
      String(markedRaw) === 'true' ? '' : (pdfuaPart === 2 && pdfVersion === '2.0' && markedRaw == null ? 'not required in PDF/UA-2 (PDF 2.0)' : String(markedRaw || '(missing)')));
    if (String(suspectsRaw) === 'true') {
      pass('MarkInfo /Suspects is not true', false, '/MarkInfo /Suspects=true flags an untrusted structure tree');
    }
    pass('Primary language set (/Lang)', !!langRaw, langRaw ? String(langRaw) : '');
    pass('Structure tree has content (rootK not null)', elems.length > 0, elems.length + ' elements');
    // A page with no printed heading (a one-page letter) has none to tag: AlloFlow's tagger marks that
    // case (it found only AI-written headings, none on the page, and left them out) and the title in
    // the document properties stands in. PDF/UA does not require headings. (2026-10-17, Aaron)
    var noPrintedHeadings = false;
    try { noPrintedHeadings = String(stRoot && stRoot.get ? stRoot.get(nm('AlloFlowNoPrintedHeadings')) : '') === 'true'; } catch (_) {}
    if (elems.some(function (e) { return /^H[1-6]$/.test(e.role); })) pass('At least one heading present', true);
    else if (noPrintedHeadings && docTitle) pass('At least one heading present', true, 'not applicable: the printed page has no headings; the document title is set in its properties');
    else pass('At least one heading present', false);
    pass('Every TH has /Scope', thElems.length === 0 || thElems.every(function (e) { return e.hasScope; }), thElems.length + ' TH cells');
    var _cellNoText = cellElems.filter(function (e) { return !e.hasActualText && !e.hasContent && !e.hasDescContent && !isEmptyCell(e); });
    pass('Every TH/TD has /ActualText', _cellNoText.length === 0, _cellNoText.length + '/' + cellElems.length + ' cells with neither linked content nor /ActualText');
    pass('Every Figure has /Alt', figures.length === 0 || figures.every(function (e) { return e.hasAlt || e.hasActualText; }), figures.length + ' figures');
    if (formulas.length > 0) {
      pass('Every Formula has /Alt or /ActualText', formulas.every(function (e) { return e.hasAlt || e.hasActualText; }), formulas.length + ' formulas');
    }
    pass('Document is NOT encrypted (AT requires read access)', !isEncrypted);
    pass('Document title set in metadata (/Info /Title)',
      !!docTitle || (pdfuaPart === 2 && !!xmpDcTitleText),
      docTitle ? String(docTitle).slice(0, 80) : (pdfuaPart === 2 && xmpDcTitleText ? 'PDF/UA-2 XMP dc:title: ' + xmpDcTitleText.slice(0, 60) : ''));
    pass('ViewerPreferences /DisplayDocTitle = true', String(displayDocTitle) === 'true', displayDocTitle ? String(displayDocTitle) : '(missing)');
    pass('All page fonts embedded', fontsTotal === 0 || fontsEmbedded === fontsTotal, fontsEmbedded + '/' + fontsTotal + ' fonts embedded');
    // Bookmarks come from headings, so a page with none (a letter) has none to list. (2026-12-10: since the AI-written title
    // stopped becoming a bookmark, every such document failed here and its tagged PDF was never delivered.)
    if (!outlines && noPrintedHeadings && docTitle) pass('Document outline (bookmarks) present', true, 'not applicable: the printed page has no headings');
    else pass('Document outline (bookmarks) present', !!outlines, outlines ? '(navigation aid)' : '(none)');
    pass('No orphaned semantic leaves', orphanedLeaves.length === 0,
      orphanedLeaves.length + '/' + leaves.length + ' orphaned' + (markerLblCount ? ' (' + markerLblCount + ' pure-marker Lbl exempted — see in-code rationale)' : ''));
    // ── Parity rules (2026-06-12): the gate/veraPDF contracts, verified from
    // the SHIPPED bytes so Canvas users (no Java) see the same reality. ──
    pass('Link annotations have /Contents (PDF/UA 7.18.5)',
      linkAnnotsTotal === 0 || linkAnnotsWithContents === linkAnnotsTotal,
      linkAnnotsTotal === 0 ? '0 link annotations' : linkAnnotsWithContents + '/' + linkAnnotsTotal + ' with alternate descriptions');
    pass('Link annotations reachable from the tag tree (/StructParent)',
      linkAnnotsTotal === 0 || linkAnnotsWithStructParent === linkAnnotsTotal,
      linkAnnotsTotal === 0 ? '0 link annotations' : linkAnnotsWithStructParent + '/' + linkAnnotsTotal + ' with /StructParent');
    if (widgetAnnotsTotal > 0) {
      pass('Widget annotations have /TU tooltip (PDF/UA 7.18.1)',
        widgetAnnotsWithTu === widgetAnnotsTotal,
        widgetAnnotsWithTu + '/' + widgetAnnotsTotal + ' with /TU');
      pass('Widget annotations reachable from the tag tree (/StructParent)',
        widgetAnnotsWithStructParent === widgetAnnotsTotal,
        widgetAnnotsWithStructParent + '/' + widgetAnnotsTotal + ' with /StructParent');
    }
    pass('Pages with annotations set /Tabs /S (PDF/UA 7.18.3)',
      pagesWithAnnots === 0 || pagesWithAnnotsTabsS === pagesWithAnnots,
      pagesWithAnnots === 0 ? '0 annotated pages' : pagesWithAnnotsTabsS + '/' + pagesWithAnnots + ' annotated pages with /Tabs /S');
    pass('Table/list containment (TH/TD in TR, TR in Table, LI in L, Lbl/LBody in LI)',
      containment.bad.length === 0,
      containment.checked === 0 ? 'no table/list structure' : (containment.bad.length === 0 ? containment.checked + ' containment edges OK' : 'bad: ' + containment.bad.join('; ')));
    pass('XMP metadata stream present (/Metadata, PDF/UA 7.1)',
      hasMetadataStream,
      hasMetadataStream ? (xmpUnreadable ? 'present (compressed)' : (xmpCompressed ? 'present (FlateDecode)' : 'present')) : '(missing)');
    if (xmpUnreadable) {
      checks.push({ rule: 'XMP dc:title non-empty (PDF/UA 7.1)', status: 'warn', detail: 'XMP stream is compressed/unreadable — checked externally via veraPDF instead' });
      checks.push({ rule: 'PDF/UA declaration is evidence-backed (XMP ↔ content linkage)', status: 'warn', detail: 'XMP stream is compressed/unreadable — checked externally via veraPDF instead' });
    } else {
      pass('XMP dc:title non-empty (PDF/UA 7.1)',
        hasMetadataStream && !!xmpDcTitleText,
        xmpDcTitleText ? xmpDcTitleText.slice(0, 80) : '(missing/empty)');
      if (pdfuaPart === 2) {
        pass('PDF/UA-2 requires PDF 2.0 (/Version 2.0)',
          pdfVersion === '2.0',
          pdfVersion ? 'PDF ' + pdfVersion : '(unknown version)');
        pass('PDF/UA-2 revision is 2024 (pdfuaid:rev)',
          pdfuaRev === '2024',
          pdfuaRev ? 'pdfuaid:rev=' + pdfuaRev : '(missing pdfuaid:rev)');
        pass('PDF/UA-2 standard structure namespace (ISO 14289-2 8.2.5.2)',
          hasPdf2SsnNamespace && rootDocumentHasPdf2Namespace,
          hasPdf2SsnNamespace
            ? (rootDocumentHasPdf2Namespace ? 'http://iso.org/pdf2/ssn bound on StructTreeRoot and root Document' : 'http://iso.org/pdf2/ssn present on StructTreeRoot, missing /NS on root Document')
            : 'missing http://iso.org/pdf2/ssn in StructTreeRoot /Namespaces');
        pass('PDF/UA-2 structure destinations /SD on outlines & internal links (ISO 14289-2 8.8)',
          (outlineItemsTotal === outlineItemsWithSd) && (internalLinksTotal === internalLinksWithSd),
          'outlines: ' + outlineItemsWithSd + '/' + outlineItemsTotal + ' with /SD; internal links: ' + internalLinksWithSd + '/' + internalLinksTotal + ' with /SD');
        if (widgetAnnotsTotal > 0) {
          pass('PDF/UA-2 widget annotations have /Contents description (ISO 14289-2 8.10.2.3)',
            widgetAnnotsWithContents === widgetAnnotsTotal,
            widgetAnnotsWithContents + '/' + widgetAnnotsTotal + ' with /Contents');
        }
      }
      // The evidence-based declaration contract: a pdfuaid:part=1|2 claim in the
      // XMP must be backed by zero orphaned content leaves. A WITHHELD claim is
      // a PASS (that's the honesty design working) — the detail says why.
      pass('PDF/UA declaration is evidence-backed (XMP ↔ content linkage)',
        !uaDeclaredInXmp || orphanedLeaves.length === 0,
        uaDeclaredInXmp
          ? 'declared (PDF/UA-' + pdfuaPart + '), ' + orphanedLeaves.length + ' orphaned leaves' + (orphanedLeaves.length > 0 ? ' — CLAIM NOT BACKED' : ' (backed)')
          : 'declaration withheld (' + orphanedLeaves.length + ' orphaned leaves) — honest posture');
    }
    // §7.1/§7.2 coverage honesty (2026-06-19 parity): this self-check validates the STRUCTURE TREE +
    // key dictionary properties, but does NOT parse page content streams to confirm every operator is
    // marked /Artifact or tagged with a reachable MCID. That is exactly the gap the independent veraPDF
    // validator caught on scanned docs (§7.1 test 3 ×100). Surface it as WARN — never a silent pass —
    // so a green self-check is not mistaken for full PDF/UA-1 conformance.
    checks.push({ rule: 'Content marking & MCID reachability (§7.1, §7.2)', status: 'warn',
      detail: 'Not verified here — this self-check does not parse page content streams. Run the independent veraPDF validation to confirm every content operator is marked /Artifact or tagged with a reachable MCID (the scanned-PDF gap).' });

    // Notes only: 'warn' is not counted below, so these never change summary.overall or delivery.
    var _readingNotes = [];
    try { _readingNotes = readingNotes(elems); } catch (_) { _readingNotes = []; }
    _readingNotes.forEach(function (n) { checks.push({ rule: 'Reading order note (a person should look)', status: 'warn', detail: n.detail }); });

    var passCount = checks.filter(function (c) { return c.status === 'pass'; }).length;
    var failCount = checks.filter(function (c) { return c.status === 'fail'; }).length;
    var overallVerdict = failCount === 0 ? 'PASS' : 'FAIL';
    _announcePdfValidatorStatus('PDF accessibility validation complete: ' + overallVerdict + ' (' + passCount + ' passed, ' + failCount + ' failed).');

    return {
      byteLength: pdfBytes.byteLength,
      pageCount: pages.length,
      isEncrypted: isEncrypted,
      catalogChecks: {
        hasStructTreeRoot: !!stRoot,
        hasParentTree: hasParentTree,
        hasMetadataStream: hasMetadataStream,
        xmpDcTitle: xmpDcTitleText || null,
        marked: String(markedRaw),
        suspects: suspectsRaw != null ? String(suspectsRaw) : null,
        pdfVersion: pdfVersion || null,
        lang: langRaw ? String(langRaw) : null,
        docTitle: docTitle ? String(docTitle).slice(0, 200) : null,
        displayDocTitle: displayDocTitle ? String(displayDocTitle) : null,
        hasOutline: !!outlines,
        pagesWithAnnots: pagesWithAnnots,
        pagesWithAnnotsTabsS: pagesWithAnnotsTabsS,
        fontsTotal: fontsTotal,
        fontsEmbedded: fontsEmbedded,
      },
      structureTally: {
        totalStructElems: elems.length,
        leafCount: leaves.length,
        containerCount: containers.length,
        orphanedLeafCount: orphanedLeaves.length,
        markerLblExempted: markerLblCount,
        orphanedRoles: orphanedLeaves.map(function (e) { return e.role; }),
        byRole: byRole,
      },
      linkAnnots: {
        total: linkAnnotsTotal,
        withContents: linkAnnotsWithContents,
        withStructParent: linkAnnotsWithStructParent,
        internalTotal: internalLinksTotal,
        internalWithSd: internalLinksWithSd,
      },
      pdfUa2Checks: {
        hasPdf2SsnNamespace: hasPdf2SsnNamespace,
        rootDocumentHasPdf2Namespace: rootDocumentHasPdf2Namespace,
        outlineItemsTotal: outlineItemsTotal,
        outlineItemsWithSd: outlineItemsWithSd,
        internalLinksTotal: internalLinksTotal,
        internalLinksWithSd: internalLinksWithSd,
        widgetsWithContents: widgetAnnotsWithContents,
      },
      widgetAnnots: {
        total: widgetAnnotsTotal,
        withTu: widgetAnnotsWithTu,
        withContents: widgetAnnotsWithContents,
        withStructParent: widgetAnnotsWithStructParent,
      },
      uaClaim: {
        declaredInXmp: uaDeclaredInXmp,
        pdfuaPart: pdfuaPart,
        pdfuaRev: pdfuaRev,
        pdfVersion: pdfVersion || null,
        xmpUnreadable: xmpUnreadable,
        xmpCompressed: xmpCompressed,
        evidenceBacked: xmpUnreadable ? null : (!uaDeclaredInXmp || orphanedLeaves.length === 0),
      },
      cellChecks: {
        thCount: thElems.length,
        thWithScope: thElems.filter(function (e) { return e.hasScope; }).length,
        cellCount: cellElems.length,
        cellsWithActualText: cellElems.filter(function (e) { return e.hasActualText; }).length,
        figureCount: figures.length,
        figuresWithAlt: figures.filter(function (e) { return e.hasAlt; }).length,
        figuresLinked: figures.filter(function (e) { return e.hasContent; }).length,
        formulaCount: formulas.length,
        formulasWithAlt: formulas.filter(function (e) { return e.hasAlt || e.hasActualText; }).length,
        formulasWithMathMlAf: formulas.filter(function (e) { return e.hasMathMlAf; }).length,
      },
      readingNotes: _readingNotes,
      checks: checks,
      summary: {
        pass: passCount,
        fail: failCount,
        overall: failCount === 0 ? 'PASS' : 'FAIL',
      },
    };
    } catch (err) {
      _announcePdfValidatorStatus('PDF accessibility validation error: ' + (err && err.message ? err.message : 'unknown error'));
      return { error: 'PDF validation error: ' + (err && err.message), checks: [], summary: { overall: 'ERROR', pass: 0, fail: 0 } };
    }
  }

  return Object.freeze({
    validateExportedPdfBytes: validateExportedPdfBytes,
    validatePdfStructure: validateExportedPdfBytes,
    readingNotes: readingNotes,
    walkStructTree: walkStructTree,
    isMarkerLbl: isMarkerLbl,
    LEAF_ROLES: Object.freeze(LEAF_ROLES.slice()),
    CONTAINER_ROLES: Object.freeze(CONTAINER_ROLES.slice()),
  });
});
