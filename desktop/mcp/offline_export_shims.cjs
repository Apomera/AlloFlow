'use strict';
/**
 * Shared offline browser/DOM export shims for AlloFlow MCP exporters, headless driver,
 * and narration runtime. Single source of truth for React stubbing, ZIP generation via
 * desktop/mcp/zip_writer.cjs, and OOXML DOCX packaging.
 */

const fs = require('fs');
const path = require('path');
const { zipFileMap } = require('./zip_writer.cjs');

const EXPORT_MODULE = 'document_exporters_module.js';
const LEGACY_EXPORT_MODULE = 'view_pdf_audit_module.js';
const ALT_FORMATS = Object.freeze({ epub: 'epub', daisy: 'daisy', brf: 'brf', braille: 'brf' });
const OFFICE_FORMATS = Object.freeze({ docx: 'docx', odt: 'odt' });

// Prefer the React-free document_exporters_module.js (~245 KB) over the full React
// view_pdf_audit_module.js (~2.1 MB), falling back cleanly for older asset bundles.
function resolveExportModule(assetsRoot) {
  const root = path.resolve(assetsRoot || '.');
  const preferredPath = path.join(root, EXPORT_MODULE);
  if (fs.existsSync(preferredPath)) {
    return { fileName: EXPORT_MODULE, modulePath: preferredPath, needsReactStub: false };
  }
  const legacyPath = path.join(root, LEGACY_EXPORT_MODULE);
  if (fs.existsSync(legacyPath)) {
    return { fileName: LEGACY_EXPORT_MODULE, modulePath: legacyPath, needsReactStub: true };
  }
  return { fileName: EXPORT_MODULE, modulePath: preferredPath, needsReactStub: false, missing: true };
}

function runOfflineZip({ entries, storeFirst }) {
  const fileMap = {};
  for (const entry of (entries || [])) {
    if (!entry || typeof entry.name !== 'string') continue;
    fileMap[entry.name] = entry.isBase64
      ? Buffer.from(String(entry.data || ''), 'base64')
      : String(entry.data || '');
  }
  return zipFileMap(fileMap, storeFirst || undefined).toString('base64');
}

async function installOfflineZipBridge(page) {
  await page.exposeFunction('__alloOfflineZip', ({ entries, storeFirst }) => (
    runOfflineZip({ entries, storeFirst })
  ));
}

// Minimal inert React/ReactDOM surface: view_pdf_audit_module.js destructures hooks at IIFE
// top-level, while AltFormatExports, AccessibleOfficeExport, and DocumentNarrationExports are
// pure DOM/string/ZIP builders that never mount a React tree.
const OFFLINE_REACT_STUB = [
  'window.React = window.React || {',
  '  useState: function (v) { return [typeof v === "function" ? v() : v, function () {}]; },',
  '  useEffect: function () {},',
  '  useRef: function (v) { return { current: v }; },',
  '  useMemo: function (fn) { return fn(); },',
  '  useCallback: function (fn) { return fn; },',
  '  useContext: function () { return null; },',
  '  Fragment: Symbol("Fragment"),',
  '  createElement: function () { return null; },',
  '};',
  'window.ReactDOM = window.ReactDOM || {};',
].join('\n');

// Offline JSZip shim backed directly by desktop/mcp/zip_writer.cjs via window.__alloOfflineZip.
const OFFLINE_JSZIP_SHIM = [
  'window.JSZip = function OfflineJSZip() {',
  '  this._entries = [];',
  '  this._storeFirst = null;',
  '};',
  'window.JSZip.prototype.file = function (name, data, opts) {',
  '  var o = opts || {};',
  '  var entryName = String(name);',
  '  if (o.compression === "STORE" && !this._storeFirst) this._storeFirst = entryName;',
  '  var isBase64 = o.base64 === true;',
  '  var payload;',
  '  if (isBase64) {',
  '    payload = String(data || "");',
  '  } else if (data instanceof Uint8Array || data instanceof ArrayBuffer || ArrayBuffer.isView(data)) {',
  '    var bytes = data instanceof ArrayBuffer ? new Uint8Array(data) : new Uint8Array(data.buffer, data.byteOffset, data.byteLength);',
  '    var s = "";',
  '    for (var i = 0; i < bytes.length; i += 8192) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 8192));',
  '    payload = btoa(s);',
  '    isBase64 = true;',
  '  } else {',
  '    payload = String(data == null ? "" : data);',
  '  }',
  '  this._entries.push({ name: entryName, data: payload, isBase64: isBase64 });',
  '  return this;',
  '};',
  'window.JSZip.prototype.generateAsync = async function (opts) {',
  '  var o = opts || {};',
  '  var b64 = await window.__alloOfflineZip({ entries: this._entries, storeFirst: this._storeFirst });',
  '  if (o.type === "base64") return b64;',
  '  var bin = atob(b64);',
  '  var out = new Uint8Array(bin.length);',
  '  for (var i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);',
  '  if (o.type === "uint8array") return out;',
  '  return new Blob([out], { type: o.mimeType || "application/zip" });',
  '};',
].join('\n');

// Offline OOXML DOCX builder shim implementing the window.docx surface consumed by
// AccessibleOfficeExport.build (view_pdf_audit_module.js) and backed by __alloOfflineZip.
const OFFLINE_DOCX_SHIM = '(' + function () {
  function xmlEsc(v) {
    return String(v == null ? '' : v)
      .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '')
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&apos;');
  }
  function bytesToB64(data) {
    var bytes = data instanceof ArrayBuffer
      ? new Uint8Array(data)
      : (ArrayBuffer.isView(data) ? new Uint8Array(data.buffer, data.byteOffset, data.byteLength) : new Uint8Array(0));
    var s = '';
    for (var i = 0; i < bytes.length; i += 8192) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 8192));
    return { b64: btoa(s), bytes: bytes };
  }
  function sniffImageType(bytes) {
    if (bytes.length >= 8 && bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4E && bytes[3] === 0x47) {
      return { ext: 'png', mime: 'image/png' };
    }
    if (bytes.length >= 3 && bytes[0] === 0xFF && bytes[1] === 0xD8 && bytes[2] === 0xFF) {
      return { ext: 'jpeg', mime: 'image/jpeg' };
    }
    if (bytes.length >= 6 && bytes[0] === 0x47 && bytes[1] === 0x49 && bytes[2] === 0x46) {
      return { ext: 'gif', mime: 'image/gif' };
    }
    if (bytes.length >= 12 && bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46) {
      return { ext: 'webp', mime: 'image/webp' };
    }
    return { ext: 'png', mime: 'image/png' };
  }
  function TextRun(opts) { this._kind = 'text'; this.opts = opts || {}; }
  function MathRun(text) { this._kind = 'mathRun'; this.text = typeof text === 'string' ? text : String((text && text.text) || ''); }
  function MathComponent(opts) { this._kind = 'math'; this.opts = opts || {}; }
  function ExternalHyperlink(opts) { this._kind = 'hyperlink'; this.opts = opts || {}; }
  function InternalHyperlink(opts) { this._kind = 'internalHyperlink'; this.opts = opts || {}; }
  function Bookmark(opts) { this._kind = 'bookmark'; this.opts = opts || {}; }
  function ImageRun(opts) { this._kind = 'image'; this.opts = opts || {}; }
  function FootnoteReferenceRun(id) { this._kind = 'footnoteRef'; this.id = id; }
  function PageBreak() { this._kind = 'pageBreak'; }
  function Paragraph(opts) { this._kind = 'paragraph'; this.opts = opts || {}; }
  function Header(opts) { this._kind = 'header'; this.opts = opts || {}; }
  function Footer(opts) { this._kind = 'footer'; this.opts = opts || {}; }
  function Table(opts) { this._kind = 'table'; this.opts = opts || {}; }
  function TableRow(opts) { this._kind = 'tableRow'; this.opts = opts || {}; }
  function TableCell(opts) { this._kind = 'tableCell'; this.opts = opts || {}; }
  function Document(opts) { this._kind = 'document'; this.opts = opts || {}; }
  var ImportedXmlComponent = {
    fromXmlString: function (xml) { return { _kind: 'rawXml', xml: String(xml || '') }; },
  };

  function buildDocxEntries(docObj) {
    var opts = (docObj && docObj.opts) || {};
    var docLang = (opts.styles && opts.styles.default && opts.styles.default.document && opts.styles.default.document.run && opts.styles.default.document.run.language && opts.styles.default.document.run.language.value) || 'en';
    var title = String(opts.title || 'AlloFlow Document');
    var creator = String(opts.creator || 'AlloFlow');
    var rels = [
      { id: 'rId1', type: 'http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles', target: 'styles.xml' },
      { id: 'rId2', type: 'http://schemas.openxmlformats.org/officeDocument/2006/relationships/numbering', target: 'numbering.xml' },
    ];
    var nextRelId = 3;
    var footnoteRels = [];
    var nextFootnoteRelId = 1;
    var activeRelSink = {
      add: function (rel) {
        var id = 'rId' + (nextRelId++);
        rels.push(Object.assign({ id: id }, rel));
        return id;
      },
    };
    var hasFootnotes = !!(opts.footnotes && Object.keys(opts.footnotes).length);
    if (hasFootnotes) {
      rels.push({ id: 'rId' + (nextRelId++), type: 'http://schemas.openxmlformats.org/officeDocument/2006/relationships/footnotes', target: 'footnotes.xml' });
    }
    var mediaEntries = [];
    var mediaExts = {};
    var nextImgId = 1;
    var nextDrawingId = 1;
    var nextBookmarkId = 1;
    var numRefToId = Object.create(null);
    var numConfigs = (opts.numbering && Array.isArray(opts.numbering.config)) ? opts.numbering.config : [];
    for (var ni = 0; ni < numConfigs.length; ni++) {
      if (numConfigs[ni] && numConfigs[ni].reference) numRefToId[numConfigs[ni].reference] = ni + 2;
    }

    function renderInline(item) {
      if (!item) return '';
      if (item._kind === 'rawXml') return item.xml;
      if (item._kind === 'mathRun') {
        return '<m:r><m:t>' + xmlEsc(item.text || '') + '</m:t></m:r>';
      }
      if (item._kind === 'math') {
        var mKids = Array.isArray(item.opts && item.opts.children)
          ? item.opts.children.map(function (c) {
            if (!c) return '';
            if (c._kind === 'mathRun') return '<m:r><m:t>' + xmlEsc(c.text || '') + '</m:t></m:r>';
            if (c._kind === 'rawXml') return c.xml;
            if (typeof c === 'string') return '<m:r><m:t>' + xmlEsc(c) + '</m:t></m:r>';
            return renderInline(c);
          }).join('')
          : '';
        return mKids ? '<m:oMath>' + mKids + '</m:oMath>' : '';
      }
      if (item._kind === 'pageBreak') return '<w:r><w:br w:type="page"/></w:r>';
      if (item._kind === 'footnoteRef') {
        return '<w:r><w:rPr><w:rStyle w:val="FootnoteReference"/></w:rPr><w:footnoteReference w:id="' + xmlEsc(item.id) + '"/></w:r>';
      }
      if (item._kind === 'bookmark') {
        var bmId = nextBookmarkId++;
        var bmName = String((item.opts && (item.opts.id || item.opts.name)) || ('bm_' + bmId)).replace(/[^A-Za-z0-9_]/g, '_').slice(0, 40) || ('bm_' + bmId);
        var bmKids = Array.isArray(item.opts && item.opts.children) ? item.opts.children.map(renderInline).join('') : '';
        return '<w:bookmarkStart w:id="' + bmId + '" w:name="' + xmlEsc(bmName) + '"/>' + bmKids + '<w:bookmarkEnd w:id="' + bmId + '"/>';
      }
      if (item._kind === 'internalHyperlink') {
        var anchorName = String((item.opts && item.opts.anchor) || '').replace(/^#/, '').replace(/[^A-Za-z0-9_]/g, '_').slice(0, 40);
        var iKids = Array.isArray(item.opts && item.opts.children) ? item.opts.children.map(renderInline).join('') : '';
        if (!anchorName) return iKids;
        return '<w:hyperlink w:anchor="' + xmlEsc(anchorName) + '" w:history="1">' + iKids + '</w:hyperlink>';
      }
      if (item._kind === 'hyperlink') {
        var hLink = String((item.opts && item.opts.link) || '').trim();
        var hKids = Array.isArray(item.opts && item.opts.children) ? item.opts.children.map(renderInline).join('') : '';
        if (hLink && hLink.charAt(0) === '#') {
          var hAnchor = hLink.slice(1).replace(/[^A-Za-z0-9_]/g, '_').slice(0, 40);
          return hAnchor ? '<w:hyperlink w:anchor="' + xmlEsc(hAnchor) + '" w:history="1">' + hKids + '</w:hyperlink>' : hKids;
        }
        if (!hLink || !/^(?:https?:|mailto:|tel:)/i.test(hLink)) return hKids;
        var rId = activeRelSink.add({ type: 'http://schemas.openxmlformats.org/officeDocument/2006/relationships/hyperlink', target: hLink, external: true });
        return '<w:hyperlink r:id="' + rId + '" w:history="1">' + hKids + '</w:hyperlink>';
      }
      if (item._kind === 'image') {
        var io = item.opts || {};
        var enc = bytesToB64(io.data);
        var info = sniffImageType(enc.bytes);
        var imgIdx = nextImgId++;
        var docPrId = nextDrawingId++;
        var picId = nextDrawingId++;
        var target = 'media/image' + imgIdx + '.' + info.ext;
        mediaEntries.push({ name: 'word/' + target, data: enc.b64, isBase64: true });
        mediaExts[info.ext] = info.mime;
        var imgRelId = activeRelSink.add({ type: 'http://schemas.openxmlformats.org/officeDocument/2006/relationships/image', target: target });
        var wPx = Math.max(1, Math.round((io.transformation && io.transformation.width) || 120));
        var hPx = Math.max(1, Math.round((io.transformation && io.transformation.height) || 90));
        var cx = wPx * 9525;
        var cy = hPx * 9525;
        var alt = io.altText || {};
        var isDecorative = alt.decorative === true || (alt.description === '' && (alt.title == null || alt.title === ''));
        var altName = xmlEsc(alt.name != null && alt.name !== '' ? alt.name : 'image' + imgIdx);
        var altDesc = isDecorative ? '' : xmlEsc(alt.description != null ? alt.description : (alt.title != null ? alt.title : 'Image'));
        var altTitle = isDecorative ? '' : xmlEsc(alt.title != null ? alt.title : (alt.description != null ? alt.description : 'Image'));
        var decorativeExtXml = isDecorative
          ? '<a:extLst xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:ext uri="{C183D7F6-B498-43B3-948B-1728B52AA6E4}"><adec:decorative xmlns:adec="http://schemas.microsoft.com/office/drawing/2017/decorative" val="1"/></a:ext></a:extLst>'
          : '';
        return '<w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0">'
          + '<wp:extent cx="' + cx + '" cy="' + cy + '"/>'
          + '<wp:docPr id="' + docPrId + '" name="' + altName + '" descr="' + altDesc + '" title="' + altTitle + '"'
          + (decorativeExtXml ? '>' + decorativeExtXml + '</wp:docPr>' : '/>')
          + '<wp:cNvGraphicFramePr><a:graphicFrameLocks xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" noChangeAspect="1"/></wp:cNvGraphicFramePr>'
          + '<a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main">'
          + '<a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture">'
          + '<pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture">'
          + '<pic:nvPicPr><pic:cNvPr id="' + picId + '" name="' + altName + '" descr="' + altDesc + '"'
          + (decorativeExtXml ? '>' + decorativeExtXml + '</pic:cNvPr>' : '/>')
          + '<pic:cNvPicPr/></pic:nvPicPr>'
          + '<pic:blipFill><a:blip r:embed="' + imgRelId + '"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill>'
          + '<pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="' + cx + '" cy="' + cy + '"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr>'
          + '</pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>';
      }
      if (item._kind === 'text') {
        var o = item.opts || {};
        if (o.break) return '<w:r><w:br/></w:r>';
        // ECMA-376 CT_RPr strict element order: rStyle, rFonts, b, i, strike, color, sz, szCs, highlight, u, vertAlign, rtl, lang
        var rPr = [];
        if (o.style) rPr.push('<w:rStyle w:val="' + xmlEsc(o.style) + '"/>');
        if (o.font) rPr.push('<w:rFonts w:ascii="' + xmlEsc(o.font) + '" w:hAnsi="' + xmlEsc(o.font) + '" w:cs="' + xmlEsc(o.font) + '" w:eastAsia="' + xmlEsc(o.font) + '"/>');
        if (o.bold) rPr.push('<w:b/>');
        if (o.italics) rPr.push('<w:i/>');
        if (o.strike) rPr.push('<w:strike/>');
        if (o.color) {
          var hexCol = String(o.color).replace(/^#/, '');
          if (/^[0-9a-fA-F]{6}$/.test(hexCol)) rPr.push('<w:color w:val="' + hexCol.toUpperCase() + '"/>');
        }
        if (o.size) rPr.push('<w:sz w:val="' + xmlEsc(o.size) + '"/><w:szCs w:val="' + xmlEsc(o.size) + '"/>');
        if (o.highlight) rPr.push('<w:highlight w:val="' + xmlEsc(o.highlight) + '"/>');
        if (o.underline) rPr.push('<w:u w:val="single"/>');
        if (o.superScript) rPr.push('<w:vertAlign w:val="superscript"/>');
        else if (o.subScript) rPr.push('<w:vertAlign w:val="subscript"/>');
        if (o.rightToLeft) rPr.push('<w:rtl/>');
        if (o.language && o.language.value) {
          var langVal = String(o.language.value);
          var langEsc = xmlEsc(langVal);
          var langAttrs = 'w:val="' + langEsc + '"';
          if (/^(?:ar|arc|he|iw|fa|prs|ur|ps|sd|ug|yi|dv|ku|ckb|syr)(?:[-_]|$)/i.test(langVal)) langAttrs += ' w:bidi="' + langEsc + '"';
          if (/^(?:zh|ja|ko)(?:[-_]|$)/i.test(langVal)) langAttrs += ' w:eastAsia="' + langEsc + '"';
          rPr.push('<w:lang ' + langAttrs + '/>');
        }
        return '<w:r>' + (rPr.length ? '<w:rPr>' + rPr.join('') + '</w:rPr>' : '')
          + '<w:t xml:space="preserve">' + xmlEsc(o.text == null ? '' : o.text) + '</w:t></w:r>';
      }
      return '';
    }

    function renderParagraph(p) {
      var o = (p && p.opts) || {};
      // ECMA-376 CT_PPr order: pStyle, keepNext, numPr, pBdr, shd, bidi, spacing, ind, jc
      var pPr = [];
      if (o.heading) pPr.push('<w:pStyle w:val="' + xmlEsc(o.heading) + '"/>');
      else if (o.style) pPr.push('<w:pStyle w:val="' + xmlEsc(o.style) + '"/>');
      if (o.keepNext) pPr.push('<w:keepNext/>');
      if (o.bullet) {
        pPr.push('<w:numPr><w:ilvl w:val="' + Math.max(0, Number(o.bullet.level || 0)) + '"/><w:numId w:val="1"/></w:numPr>');
      } else if (o.numbering && o.numbering.reference) {
        var numId = numRefToId[o.numbering.reference] || 2;
        pPr.push('<w:numPr><w:ilvl w:val="' + Math.max(0, Number(o.numbering.level || 0)) + '"/><w:numId w:val="' + numId + '"/></w:numPr>');
      }
      if (o.border && typeof o.border === 'object') {
        var bSides = ['top', 'left', 'bottom', 'right'].map(function (side) {
          var b = o.border[side];
          if (!b || typeof b !== 'object') return '';
          var bStyle = xmlEsc(b.style || 'single');
          var bSz = Number.isFinite(Number(b.size)) ? Math.max(1, Math.round(Number(b.size))) : 4;
          var bSpace = Number.isFinite(Number(b.space)) ? Math.max(0, Math.round(Number(b.space))) : 1;
          var bColor = String(b.color || 'auto').replace(/^#/, '');
          return '<w:' + side + ' w:val="' + bStyle + '" w:sz="' + bSz + '" w:space="' + bSpace + '" w:color="' + xmlEsc(bColor) + '"/>';
        }).filter(Boolean);
        if (bSides.length) pPr.push('<w:pBdr>' + bSides.join('') + '</w:pBdr>');
      }
      if (o.shading && o.shading.fill) {
        pPr.push('<w:shd w:val="' + xmlEsc(o.shading.type || 'clear') + '" w:color="auto" w:fill="' + xmlEsc(String(o.shading.fill).replace(/^#/, '')) + '"/>');
      }
      if (o.bidirectional) pPr.push('<w:bidi/>');
      if (o.spacing && typeof o.spacing === 'object') {
        var spAttrs = [];
        if (Number.isFinite(Number(o.spacing.before))) spAttrs.push('w:before="' + Math.max(0, Math.round(Number(o.spacing.before))) + '"');
        if (Number.isFinite(Number(o.spacing.after))) spAttrs.push('w:after="' + Math.max(0, Math.round(Number(o.spacing.after))) + '"');
        if (Number.isFinite(Number(o.spacing.line))) spAttrs.push('w:line="' + Math.max(1, Math.round(Number(o.spacing.line))) + '"');
        if (o.spacing.lineRule) spAttrs.push('w:lineRule="' + xmlEsc(o.spacing.lineRule) + '"');
        if (spAttrs.length) pPr.push('<w:spacing ' + spAttrs.join(' ') + '/>');
      }
      if (o.indent) {
        var indAttrs = [];
        if (Number.isFinite(Number(o.indent.left)) && Number(o.indent.left) !== 0) indAttrs.push('w:left="' + Math.round(Number(o.indent.left)) + '"');
        if (Number.isFinite(Number(o.indent.right)) && Number(o.indent.right) !== 0) indAttrs.push('w:right="' + Math.round(Number(o.indent.right)) + '"');
        if (Number.isFinite(Number(o.indent.hanging)) && Number(o.indent.hanging) !== 0) indAttrs.push('w:hanging="' + Math.round(Number(o.indent.hanging)) + '"');
        if (indAttrs.length) pPr.push('<w:ind ' + indAttrs.join(' ') + '/>');
      }
      if (o.alignment) pPr.push('<w:jc w:val="' + xmlEsc(o.alignment) + '"/>');
      var kids = Array.isArray(o.children) ? o.children.map(renderInline).join('') : '';
      return '<w:p>' + (pPr.length ? '<w:pPr>' + pPr.join('') + '</w:pPr>' : '') + kids + '</w:p>';
    }

    function renderTable(t) {
      var o = (t && t.opts) || {};
      var rows = Array.isArray(o.rows) ? o.rows : [];
      var activeRowSpans = [];
      var maxCols = 0;
      var hasFirstRowHeader = rows.length > 0 && Boolean(
        rows[0] && rows[0].opts && (
          rows[0].opts.tableHeader === true
          || (rows[0].opts.tableHeader !== false && Array.isArray(rows[0].opts.children) && rows[0].opts.children.length > 0 && rows[0].opts.children.every(function (c) { return c && c.opts && (c.opts.header === true || c.opts.tableHeader === true); }))
        )
      );
      var hasFirstColHeader = Boolean(o.firstColumn);
      var inLeadingHeaderBlock = true;
      var rowsXml = rows.map(function (row) {
        var ro = (row && row.opts) || {};
        var cells = Array.isArray(ro.children) ? ro.children : [];
        var allCellsHeader = cells.length > 0 && cells.every(function (c) { return c && c.opts && (c.opts.header === true || c.opts.tableHeader === true); });
        var isHeaderRow = ro.tableHeader === true || (inLeadingHeaderBlock && ro.tableHeader !== false && allCellsHeader);
        if (!isHeaderRow) inLeadingHeaderBlock = false;
        var trPr = [];
        if (ro.cantSplit !== false) trPr.push('<w:cantSplit/>');
        if (isHeaderRow) trPr.push('<w:tblHeader/>');
        var cellsXml = [];
        var col = 0;
        function emitCovered() {
          while (activeRowSpans[col] && activeRowSpans[col].remaining > 0) {
            var span = activeRowSpans[col];
            var cs = span.colSpan || 1;
            cellsXml.push('<w:tc><w:tcPr>' + (cs > 1 ? '<w:gridSpan w:val="' + cs + '"/>' : '') + '<w:vMerge/></w:tcPr><w:p/></w:tc>');
            for (var k = 0; k < cs; k++) {
              if (activeRowSpans[col + k]) activeRowSpans[col + k].remaining = Math.max(0, activeRowSpans[col + k].remaining - 1);
            }
            col += cs;
          }
        }
        for (var ci = 0; ci < cells.length; ci++) {
          emitCovered();
          var co = (cells[ci] && cells[ci].opts) || {};
          if (col === 0 && co.rowHeader) hasFirstColHeader = true;
          var rawCSpan = Math.min(256, Math.max(1, Math.trunc(Number(co.columnSpan) || 1)));
          // Clamp cSpan so it never overlaps an active rowspan in a later column.
          var cSpan = 1;
          while (cSpan < rawCSpan && !(activeRowSpans[col + cSpan] && activeRowSpans[col + cSpan].remaining > 0)) cSpan++;
          var rSpan = Math.min(1000, Math.max(1, Math.trunc(Number(co.rowSpan) || 1)));
          var tcPr = [];
          if (co.width && Number.isFinite(Number(co.width.size)) && Number(co.width.size) > 0) {
            tcPr.push('<w:tcW w:w="' + Math.round(Number(co.width.size)) + '" w:type="' + xmlEsc(co.width.type || 'dxa') + '"/>');
          }
          if (cSpan > 1) tcPr.push('<w:gridSpan w:val="' + cSpan + '"/>');
          if (rSpan > 1) {
            tcPr.push('<w:vMerge w:val="restart"/>');
            for (var rk = 0; rk < cSpan; rk++) {
              activeRowSpans[col + rk] = { remaining: rSpan - 1, colSpan: rk === 0 ? cSpan : 1 };
            }
          }
          if (co.shading && co.shading.fill) {
            tcPr.push('<w:shd w:val="' + xmlEsc(co.shading.type || 'clear') + '" w:color="auto" w:fill="' + xmlEsc(String(co.shading.fill).replace(/^#/, '')) + '"/>');
          }
          var bodyXml = Array.isArray(co.children) && co.children.length
            ? co.children.map(renderBlock).join('')
            : '<w:p/>';
          cellsXml.push('<w:tc>' + (tcPr.length ? '<w:tcPr>' + tcPr.join('') + '</w:tcPr>' : '') + bodyXml + '</w:tc>');
          col += cSpan;
        }
        emitCovered();
        if (col > maxCols) maxCols = col;
        return '<w:tr>' + (trPr.length ? '<w:trPr>' + trPr.join('') + '</w:trPr>' : '') + cellsXml.join('') + '</w:tr>';
      }).join('');
      var safeMaxCols = Math.min(256, Math.max(1, maxCols));
      var defaultColW = Math.max(720, Math.floor(9360 / safeMaxCols));
      var providedCols = Array.isArray(o.columnWidths) ? o.columnWidths : null;
      var tblGridXml = '<w:tblGrid>' + Array.from({ length: safeMaxCols }, function (_, idx) {
        var cw = providedCols && Number.isFinite(Number(providedCols[idx])) && Number(providedCols[idx]) > 0
          ? Math.round(Number(providedCols[idx]))
          : defaultColW;
        return '<w:gridCol w:w="' + cw + '"/>';
      }).join('') + '</w:tblGrid>';
      var tblWXml = (o.width && Number.isFinite(Number(o.width.size)) && Number(o.width.size) > 0)
        ? '<w:tblW w:w="' + Math.round(Number(o.width.size)) + '" w:type="' + xmlEsc(o.width.type || 'dxa') + '"/>'
        : '<w:tblW w:w="5000" w:type="pct"/>';
      var tblLookVal = ((hasFirstRowHeader ? 0x0020 : 0) | (hasFirstColHeader ? 0x0080 : 0) | 0x0400).toString(16).toUpperCase().padStart(4, '0');
      var tblLookXml = '<w:tblLook w:val="' + tblLookVal + '" w:firstRow="' + (hasFirstRowHeader ? '1' : '0')
        + '" w:lastRow="0" w:firstColumn="' + (hasFirstColHeader ? '1' : '0')
        + '" w:lastColumn="0" w:noHBand="0" w:noVBand="1"/>';
      var tblCaptionXml = o.caption ? '<w:tblCaption w:val="' + xmlEsc(String(o.caption).slice(0, 300)) + '"/>' : '';
      var tblDescXml = o.description ? '<w:tblDescription w:val="' + xmlEsc(String(o.description).slice(0, 500)) + '"/>' : '';
      // ECMA-376 EG_TblPrBase strict order: tblStyle, bidiVisual, tblW, tblLook, tblCaption, tblDescription
      return '<w:tbl><w:tblPr><w:tblStyle w:val="' + xmlEsc(o.style || 'TableGrid') + '"/>'
        + (o.visuallyRightToLeft ? '<w:bidiVisual/>' : '')
        + tblWXml
        + tblLookXml
        + tblCaptionXml
        + tblDescXml
        + '</w:tblPr>' + tblGridXml + rowsXml + '</w:tbl>';
    }

    function renderBlock(block) {
      if (!block) return '';
      if (block._kind === 'paragraph') return renderParagraph(block);
      if (block._kind === 'table') return renderTable(block);
      return '';
    }

    var sections = Array.isArray(opts.sections) ? opts.sections : [];
    var bodyParts = [];
    var chromeEntries = [];
    var chromeOverrides = [];
    var nextHdrNum = 1;
    var nextFtrNum = 1;
    function buildChromePart(kind, partObj, partName) {
      if (!partObj || !partObj.opts || !Array.isArray(partObj.opts.children) || !partObj.opts.children.length) return null;
      var partRels = [];
      var nextPartRelId = 1;
      var prevSink = activeRelSink;
      activeRelSink = {
        add: function (rel) {
          var id = 'rId' + (nextPartRelId++);
          partRels.push(Object.assign({ id: id }, rel));
          return id;
        },
      };
      var innerXml = '';
      try {
        innerXml = partObj.opts.children.map(renderBlock).join('');
      } finally {
        activeRelSink = prevSink;
      }
      var tag = kind === 'header' ? 'w:hdr' : 'w:ftr';
      var partXml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n'
        + '<' + tag + ' xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"'
        + ' xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"'
        + ' xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"'
        + ' xmlns:m="http://schemas.openxmlformats.org/officeDocument/2006/math">'
        + innerXml + '</' + tag + '>';
      var partRelsXml = partRels.length
        ? ('<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n'
          + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
          + partRels.map(function (r) {
            return '<Relationship Id="' + xmlEsc(r.id) + '" Type="' + xmlEsc(r.type) + '" Target="' + xmlEsc(r.target) + '"'
              + (r.external ? ' TargetMode="External"' : '') + '/>';
          }).join('') + '</Relationships>')
        : null;
      var relId = 'rId' + (nextRelId++);
      rels.push({
        id: relId,
        type: kind === 'header'
          ? 'http://schemas.openxmlformats.org/officeDocument/2006/relationships/header'
          : 'http://schemas.openxmlformats.org/officeDocument/2006/relationships/footer',
        target: partName,
      });
      var ct = kind === 'header'
        ? 'application/vnd.openxmlformats-officedocument.wordprocessingml.header+xml'
        : 'application/vnd.openxmlformats-officedocument.wordprocessingml.footer+xml';
      chromeOverrides.push('<Override PartName="/word/' + xmlEsc(partName) + '" ContentType="' + ct + '"/>');
      chromeEntries.push({ name: 'word/' + partName, data: partXml, isBase64: false });
      if (partRelsXml) chromeEntries.push({ name: 'word/_rels/' + partName + '.rels', data: partRelsXml, isBase64: false });
      return { relId: relId };
    }
    function buildSectPrXml(sec, hRelId, fRelId) {
      var pg = sec && sec.properties && sec.properties.page;
      var pgSize = pg && pg.size;
      var pgW = pgSize && Number.isFinite(Number(pgSize.width)) && Number(pgSize.width) > 0 ? Math.round(Number(pgSize.width)) : 12240;
      var pgH = pgSize && Number.isFinite(Number(pgSize.height)) && Number(pgSize.height) > 0 ? Math.round(Number(pgSize.height)) : 15840;
      var pgOrient = pgSize && String(pgSize.orientation || '').toLowerCase() === 'landscape' ? ' w:orient="landscape"' : '';
      var mar = pg && pg.margin;
      var mTop = mar && Number.isFinite(Number(mar.top)) && Number(mar.top) >= 0 ? Math.round(Number(mar.top)) : 1440;
      var mRight = mar && Number.isFinite(Number(mar.right)) && Number(mar.right) >= 0 ? Math.round(Number(mar.right)) : 1440;
      var mBottom = mar && Number.isFinite(Number(mar.bottom)) && Number(mar.bottom) >= 0 ? Math.round(Number(mar.bottom)) : 1440;
      var mLeft = mar && Number.isFinite(Number(mar.left)) && Number(mar.left) >= 0 ? Math.round(Number(mar.left)) : 1440;
      var refs = (hRelId ? '<w:headerReference w:type="default" r:id="' + hRelId + '"/>' : '')
        + (fRelId ? '<w:footerReference w:type="default" r:id="' + fRelId + '"/>' : '');
      return '<w:sectPr>' + refs + '<w:pgSz w:w="' + pgW + '" w:h="' + pgH + '"' + pgOrient + '/><w:pgMar w:top="' + mTop + '" w:right="' + mRight + '" w:bottom="' + mBottom + '" w:left="' + mLeft + '"/></w:sectPr>';
    }
    var lastSectPrXml = buildSectPrXml(sections[0] || null, null, null);
    for (var si = 0; si < sections.length; si++) {
      var sec = sections[si] || {};
      var secHRel = null;
      var secFRel = null;
      if (sec.headers && sec.headers.default) {
        var builtH = buildChromePart('header', sec.headers.default, 'header' + (nextHdrNum++) + '.xml');
        if (builtH) secHRel = builtH.relId;
      }
      if (sec.footers && sec.footers.default) {
        var builtF = buildChromePart('footer', sec.footers.default, 'footer' + (nextFtrNum++) + '.xml');
        if (builtF) secFRel = builtF.relId;
      }
      var secChildren = Array.isArray(sec.children) ? sec.children : [];
      for (var bi = 0; bi < secChildren.length; bi++) bodyParts.push(renderBlock(secChildren[bi]));
      var sectPr = buildSectPrXml(sec, secHRel, secFRel);
      if (si < sections.length - 1) {
        bodyParts.push('<w:p><w:pPr>' + sectPr + '</w:pPr></w:p>');
      } else {
        lastSectPrXml = sectPr;
      }
    }
    if (!bodyParts.length) bodyParts.push('<w:p><w:r><w:t> </w:t></w:r></w:p>');

    var documentXml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n'
      + '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"'
      + ' xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"'
      + ' xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"'
      + ' xmlns:m="http://schemas.openxmlformats.org/officeDocument/2006/math">'
      + '<w:body>' + bodyParts.join('') + lastSectPrXml + '</w:body></w:document>';

    var docLangEsc = xmlEsc(docLang);
    var docLangAttrs = 'w:val="' + docLangEsc + '"';
    if (/^(?:ar|arc|he|iw|fa|prs|ur|ps|sd|ug|yi|dv|ku|ckb|syr)(?:[-_]|$)/i.test(docLang)) docLangAttrs += ' w:bidi="' + docLangEsc + '"';
    if (/^(?:zh|ja|ko)(?:[-_]|$)/i.test(docLang)) docLangAttrs += ' w:eastAsia="' + docLangEsc + '"';
    var styleDefs = (opts.styles && opts.styles.default) || {};
    var defDocRun = (styleDefs.document && styleDefs.document.run) || {};
    var defDocPara = (styleDefs.document && styleDefs.document.paragraph) || {};
    var docDefRPr = [];
    if (defDocRun.font) {
      var df = xmlEsc(defDocRun.font);
      docDefRPr.push('<w:rFonts w:ascii="' + df + '" w:hAnsi="' + df + '" w:cs="' + df + '" w:eastAsia="' + df + '"/>');
    }
    if (defDocRun.color) {
      var dCol = String(defDocRun.color).replace(/^#/, '');
      if (/^[0-9a-fA-F]{6}$/.test(dCol)) docDefRPr.push('<w:color w:val="' + dCol.toUpperCase() + '"/>');
    }
    if (Number.isFinite(Number(defDocRun.size)) && Number(defDocRun.size) > 0) {
      var dSz = Math.round(Number(defDocRun.size));
      docDefRPr.push('<w:sz w:val="' + dSz + '"/><w:szCs w:val="' + dSz + '"/>');
    }
    docDefRPr.push('<w:lang ' + docLangAttrs + '/>');
    var docDefPPr = '';
    if (defDocPara.spacing && typeof defDocPara.spacing === 'object') {
      var dsp = [];
      if (Number.isFinite(Number(defDocPara.spacing.before))) dsp.push('w:before="' + Math.max(0, Math.round(Number(defDocPara.spacing.before))) + '"');
      if (Number.isFinite(Number(defDocPara.spacing.after))) dsp.push('w:after="' + Math.max(0, Math.round(Number(defDocPara.spacing.after))) + '"');
      if (Number.isFinite(Number(defDocPara.spacing.line))) dsp.push('w:line="' + Math.max(1, Math.round(Number(defDocPara.spacing.line))) + '"');
      if (defDocPara.spacing.lineRule) dsp.push('w:lineRule="' + xmlEsc(defDocPara.spacing.lineRule) + '"');
      if (dsp.length) docDefPPr = '<w:pPr><w:spacing ' + dsp.join(' ') + '/></w:pPr>';
    }
    var headingStyles = [1, 2, 3, 4, 5, 6].map(function (lvl) {
      var defSz = [36, 30, 26, 24, 22, 20][lvl - 1];
      var hOverride = styleDefs['heading' + lvl] && styleDefs['heading' + lvl].run;
      var hRPr = [];
      if (hOverride && hOverride.font) {
        var hf = xmlEsc(hOverride.font);
        hRPr.push('<w:rFonts w:ascii="' + hf + '" w:hAnsi="' + hf + '" w:cs="' + hf + '" w:eastAsia="' + hf + '"/>');
      }
      if (!hOverride || hOverride.bold !== false) hRPr.push('<w:b/>');
      if (hOverride && hOverride.italics) hRPr.push('<w:i/>');
      if (hOverride && hOverride.color) {
        var hc = String(hOverride.color).replace(/^#/, '');
        if (/^[0-9a-fA-F]{6}$/.test(hc)) hRPr.push('<w:color w:val="' + hc.toUpperCase() + '"/>');
      }
      var sz = (hOverride && Number.isFinite(Number(hOverride.size)) && Number(hOverride.size) > 0) ? Math.round(Number(hOverride.size)) : defSz;
      hRPr.push('<w:sz w:val="' + sz + '"/><w:szCs w:val="' + sz + '"/>');
      return '<w:style w:type="paragraph" w:styleId="Heading' + lvl + '">'
        + '<w:name w:val="heading ' + lvl + '"/>'
        + '<w:basedOn w:val="Normal"/><w:qFormat/>'
        + '<w:pPr><w:keepNext/><w:outlineLvl w:val="' + (lvl - 1) + '"/></w:pPr>'
        + '<w:rPr>' + hRPr.join('') + '</w:rPr></w:style>';
    }).join('');
    var stylesXml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n'
      + '<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">'
      + '<w:docDefaults><w:rPrDefault><w:rPr>' + docDefRPr.join('') + '</w:rPr></w:rPrDefault>'
      + (docDefPPr ? '<w:pPrDefault>' + docDefPPr + '</w:pPrDefault>' : '<w:pPrDefault/>')
      + '</w:docDefaults>'
      + '<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/></w:style>'
      + '<w:style w:type="paragraph" w:styleId="Caption"><w:name w:val="caption"/><w:basedOn w:val="Normal"/><w:qFormat/><w:pPr><w:keepNext/></w:pPr><w:rPr><w:i/><w:sz w:val="20"/><w:szCs w:val="20"/></w:rPr></w:style>'
      + headingStyles
      + '<w:style w:type="character" w:styleId="Hyperlink"><w:name w:val="Hyperlink"/><w:rPr><w:color w:val="0563C1"/><w:u w:val="single"/></w:rPr></w:style>'
      + '<w:style w:type="character" w:styleId="FootnoteReference"><w:name w:val="footnote reference"/><w:rPr><w:vertAlign w:val="superscript"/></w:rPr></w:style>'
      + '<w:style w:type="table" w:styleId="TableGrid"><w:name w:val="Table Grid"/><w:tblPr><w:tblBorders>'
      + '<w:top w:val="single" w:sz="4" w:space="0" w:color="auto"/><w:left w:val="single" w:sz="4" w:space="0" w:color="auto"/>'
      + '<w:bottom w:val="single" w:sz="4" w:space="0" w:color="auto"/><w:right w:val="single" w:sz="4" w:space="0" w:color="auto"/>'
      + '<w:insideH w:val="single" w:sz="4" w:space="0" w:color="auto"/><w:insideV w:val="single" w:sz="4" w:space="0" w:color="auto"/>'
      + '</w:tblBorders></w:tblPr></w:style></w:styles>';

    var abstractNums = [
      '<w:abstractNum w:abstractNumId="0">' + [0, 1, 2, 3, 4, 5, 6, 7, 8].map(function (l) {
        return '<w:lvl w:ilvl="' + l + '"><w:start w:val="1"/><w:numFmt w:val="bullet"/><w:lvlText w:val="&#x2022;"/><w:lvlJc w:val="left"/><w:pPr><w:ind w:left="' + ((l + 1) * 720) + '" w:hanging="360"/></w:pPr></w:lvl>';
      }).join('') + '</w:abstractNum>',
    ];
    var numMappings = ['<w:num w:numId="1"><w:abstractNumId w:val="0"/></w:num>'];
    var totalOrdered = Math.max(numConfigs.length, 1);
    var ALLOWED_NUM_FMTS = { decimal: 'decimal', lowerLetter: 'lowerLetter', upperLetter: 'upperLetter', lowerRoman: 'lowerRoman', upperRoman: 'upperRoman', bullet: 'bullet' };
    var ALLOWED_LVL_JC = { left: 'left', right: 'right', center: 'center', start: 'left', end: 'right' };
    for (var oi = 0; oi < totalOrdered; oi++) {
      var absId = oi + 1;
      var nId = oi + 2;
      abstractNums.push('<w:abstractNum w:abstractNumId="' + absId + '">' + [0, 1, 2, 3, 4].map(function (l) {
        var levels = (numConfigs[oi] && numConfigs[oi].levels) || [];
        var level = levels.find(function (item) { return item && item.level === l; });
        var start = level && Number.isSafeInteger(level.start) ? level.start : 1;
        var numFmt = (level && typeof level.format === 'string' && ALLOWED_NUM_FMTS[level.format]) ? ALLOWED_NUM_FMTS[level.format] : 'decimal';
        var lvlText = (level && typeof level.text === 'string' && level.text.trim()) ? level.text.trim() : ('%' + (l + 1) + '.');
        var lvlJc = (level && typeof level.alignment === 'string' && ALLOWED_LVL_JC[level.alignment]) ? ALLOWED_LVL_JC[level.alignment] : 'left';
        return '<w:lvl w:ilvl="' + l + '"><w:start w:val="' + start + '"/><w:numFmt w:val="' + xmlEsc(numFmt) + '"/><w:lvlText w:val="' + xmlEsc(lvlText) + '"/><w:lvlJc w:val="' + xmlEsc(lvlJc) + '"/><w:pPr><w:ind w:left="' + ((l + 1) * 720) + '" w:hanging="360"/></w:pPr></w:lvl>';
      }).join('') + '</w:abstractNum>');
      numMappings.push('<w:num w:numId="' + nId + '"><w:abstractNumId w:val="' + absId + '"/></w:num>');
    }
    var numberingXml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n'
      + '<w:numbering xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">'
      + abstractNums.join('') + numMappings.join('') + '</w:numbering>';

    var footnotesXml = null;
    var footnotesRelsXml = null;
    if (hasFootnotes) {
      var prevRelSink = activeRelSink;
      activeRelSink = {
        add: function (rel) {
          var id = 'rId' + (nextFootnoteRelId++);
          footnoteRels.push(Object.assign({ id: id }, rel));
          return id;
        },
      };
      var fnBody;
      try {
        fnBody = Object.keys(opts.footnotes).map(function (id) {
          var entry = opts.footnotes[id] || {};
          var kids = Array.isArray(entry.children) ? entry.children.map(renderBlock).join('') : '<w:p/>';
          return '<w:footnote w:id="' + xmlEsc(id) + '">' + kids + '</w:footnote>';
        }).join('');
      } finally {
        activeRelSink = prevRelSink;
      }
      footnotesXml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n'
        + '<w:footnotes xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"'
        + ' xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"'
        + ' xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"'
        + ' xmlns:m="http://schemas.openxmlformats.org/officeDocument/2006/math">'
        + '<w:footnote w:type="separator" w:id="-1"><w:p><w:r><w:separator/></w:r></w:p></w:footnote>'
        + '<w:footnote w:type="continuationSeparator" w:id="0"><w:p><w:r><w:continuationSeparator/></w:r></w:p></w:footnote>'
        + fnBody + '</w:footnotes>';
      if (footnoteRels.length) {
        footnotesRelsXml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n'
          + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
          + footnoteRels.map(function (r) {
            return '<Relationship Id="' + xmlEsc(r.id) + '" Type="' + xmlEsc(r.type) + '" Target="' + xmlEsc(r.target) + '"'
              + (r.external ? ' TargetMode="External"' : '') + '/>';
          }).join('') + '</Relationships>';
      }
    }

    var docRelsXml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n'
      + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
      + rels.map(function (r) {
        return '<Relationship Id="' + xmlEsc(r.id) + '" Type="' + xmlEsc(r.type) + '" Target="' + xmlEsc(r.target) + '"'
          + (r.external ? ' TargetMode="External"' : '') + '/>';
      }).join('') + '</Relationships>';

    var rootRelsXml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n'
      + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
      + '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>'
      + '<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/>'
      + '</Relationships>';

    var coreXml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n'
      + '<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties"'
      + ' xmlns:dc="http://purl.org/dc/elements/1.1/">'
      + '<dc:title>' + xmlEsc(title) + '</dc:title>'
      + '<dc:creator>' + xmlEsc(creator) + '</dc:creator>'
      + '<dc:language>' + xmlEsc(docLang) + '</dc:language>'
      + '</cp:coreProperties>';

    var mediaDefaultTypes = Object.keys(mediaExts).map(function (ext) {
      return '<Default Extension="' + xmlEsc(ext) + '" ContentType="' + xmlEsc(mediaExts[ext]) + '"/>';
    }).join('');
    var contentTypesXml = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n'
      + '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'
      + '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>'
      + '<Default Extension="xml" ContentType="application/xml"/>'
      + mediaDefaultTypes
      + '<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>'
      + '<Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>'
      + '<Override PartName="/word/numbering.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.numbering+xml"/>'
      + chromeOverrides.join('')
      + (footnotesXml ? '<Override PartName="/word/footnotes.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footnotes+xml"/>' : '')
      + '<Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>'
      + '</Types>';

    var entries = [
      { name: '[Content_Types].xml', data: contentTypesXml, isBase64: false },
      { name: '_rels/.rels', data: rootRelsXml, isBase64: false },
      { name: 'docProps/core.xml', data: coreXml, isBase64: false },
      { name: 'word/document.xml', data: documentXml, isBase64: false },
      { name: 'word/_rels/document.xml.rels', data: docRelsXml, isBase64: false },
      { name: 'word/styles.xml', data: stylesXml, isBase64: false },
      { name: 'word/numbering.xml', data: numberingXml, isBase64: false },
    ];
    for (var ci = 0; ci < chromeEntries.length; ci++) entries.push(chromeEntries[ci]);
    if (footnotesXml) entries.push({ name: 'word/footnotes.xml', data: footnotesXml, isBase64: false });
    if (footnotesRelsXml) entries.push({ name: 'word/_rels/footnotes.xml.rels', data: footnotesRelsXml, isBase64: false });
    for (var mi = 0; mi < mediaEntries.length; mi++) entries.push(mediaEntries[mi]);
    return entries;
  }

  window.docx = window.docx || {
    HeadingLevel: { HEADING_1: 'Heading1', HEADING_2: 'Heading2', HEADING_3: 'Heading3', HEADING_4: 'Heading4', HEADING_5: 'Heading5', HEADING_6: 'Heading6' },
    AlignmentType: { CENTER: 'center', START: 'start', LEFT: 'left', RIGHT: 'right', BOTH: 'both' },
    BorderStyle: { SINGLE: 'single', DOUBLE: 'double', DOTTED: 'dotted', DASHED: 'dashed', NONE: 'none' },
    WidthType: { PERCENTAGE: 'pct', DXA: 'dxa', AUTO: 'auto' },
    LevelFormat: { DECIMAL: 'decimal', BULLET: 'bullet', LOWER_LETTER: 'lowerLetter', UPPER_LETTER: 'upperLetter', LOWER_ROMAN: 'lowerRoman', UPPER_ROMAN: 'upperRoman' },
    LineRuleType: { AUTO: 'auto' },
    HighlightColor: { YELLOW: 'yellow' },
    ShadingType: { CLEAR: 'clear', SOLID: 'solid' },
    TextRun: TextRun,
    Math: MathComponent,
    MathRun: MathRun,
    ExternalHyperlink: ExternalHyperlink,
    InternalHyperlink: InternalHyperlink,
    Bookmark: Bookmark,
    ImageRun: ImageRun,
    FootnoteReferenceRun: FootnoteReferenceRun,
    PageBreak: PageBreak,
    Paragraph: Paragraph,
    Header: Header,
    Footer: Footer,
    Table: Table,
    TableRow: TableRow,
    TableCell: TableCell,
    Document: Document,
    ImportedXmlComponent: ImportedXmlComponent,
    Packer: {
      toBlob: async function (docObj) {
        var entries = buildDocxEntries(docObj);
        var b64 = await window.__alloOfflineZip({ entries: entries, storeFirst: null });
        var bin = atob(b64);
        var out = new Uint8Array(bin.length);
        for (var i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
        return new Blob([out], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
      },
    },
  };
}.toString() + ')();';

module.exports = {
  EXPORT_MODULE,
  LEGACY_EXPORT_MODULE,
  resolveExportModule,
  ALT_FORMATS,
  OFFICE_FORMATS,
  OFFLINE_REACT_STUB,
  OFFLINE_JSZIP_SHIM,
  OFFLINE_DOCX_SHIM,
  runOfflineZip,
  installOfflineZipBridge,
};
