'use strict';

/**
 * One-shot Multi-Format Accessible Bundle Exporter for AlloFlow MCP.
 * Given a remediated semantic HTML file, exports any requested combination of:
 *   - html          (copied/canonical accessible HTML, optional low-vision toolbar)
 *   - pdfua2        (Chromium tagged PDF/UA-2 + optional veraPDF verification)
 *   - brf           (UEB Grade 1 Braille .brf ready for embossers/refreshable displays)
 *   - epub          (EPUB 3 reflowable e-book)
 *   - before_after  (Interactive Before/After Screen-Reader Transcript HTML)
 * and writes a bundle_manifest.json with SHA-256 digests and verification summaries.
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const BeforeAfter = require('./remediation_before_after.cjs');
const Verification = require('./remediation_verification.cjs');
const { imageReview, layoutReview } = require('./remediation_image_review.cjs');
const ReviewCopySbs = require('./review_copy_side_by_side.cjs');
let UdlReaderBar = null;
try { UdlReaderBar = require('./remediation_udl_reader_bar.cjs'); } catch (_) { UdlReaderBar = null; }
let NodeExporters = null;
try { NodeExporters = require('./remediation_node_exporters.cjs'); } catch (_) { NodeExporters = null; }
let ShowcaseCoreAudit = null;
let ShowcaseCoreReader = null;
let ShowcaseCoreQa = null;
let ShowcaseCoreTools = null;
try { ShowcaseCoreAudit = require(path.join(__dirname, '..', '..', 'dev-tools', 'showcase-core', 'comprehensive_audit_builder.cjs')); } catch (_) { ShowcaseCoreAudit = null; }
try { ShowcaseCoreReader = require(path.join(__dirname, '..', '..', 'dev-tools', 'showcase-core', 'reader_v10_injector.cjs')); } catch (_) { ShowcaseCoreReader = null; }
try { ShowcaseCoreQa = require(path.join(__dirname, '..', '..', 'dev-tools', 'showcase-core', 'human_qa_workbench.cjs')); } catch (_) { ShowcaseCoreQa = null; }
try { ShowcaseCoreTools = require(path.join(__dirname, '..', '..', 'dev-tools', 'showcase-core', 'universal_tools_pack.cjs')); } catch (_) { ShowcaseCoreTools = null; }

const MAX_BUNDLE_HTML_BYTES = 32 * 1024 * 1024;
const MAX_BUNDLE_HASH_BYTES = 256 * 1024 * 1024;

function readBoundedTextNoFollow(filePath, maxBytes = MAX_BUNDLE_HTML_BYTES) {
  const ls = fs.lstatSync(filePath);
  if (ls.isSymbolicLink() || !ls.isFile() || ls.size > maxBytes) {
    throw new Error('Rejected symlink, non-file, or oversized bundle input: ' + path.basename(String(filePath)));
  }
  const fd = fs.openSync(filePath, fs.constants.O_RDONLY | (fs.constants.O_NOFOLLOW || 0));
  try {
    const st = fs.fstatSync(fd);
    if (!st.isFile() || st.size > maxBytes) {
      throw new Error('Rejected non-file or oversized bundle input after open: ' + path.basename(String(filePath)));
    }
    return fs.readFileSync(fd, 'utf8');
  } finally {
    fs.closeSync(fd);
  }
}

// Publish without replacing a path that appeared while a renderer was running.
// A same-directory hard link exposes complete bytes atomically on NTFS and POSIX.
function publishNewFile(source, target) {
  try {
    fs.linkSync(source, target);
  } catch (error) {
    if (!['ENOTSUP', 'EOPNOTSUPP', 'ENOSYS', 'EPERM', 'EXDEV'].includes(error.code)) throw error;
    fs.copyFileSync(source, target, fs.constants.COPYFILE_EXCL);
  }
}

function writeFileAtomic(destPath, data, encoding) {
  const abs = path.resolve(destPath);
  fs.mkdirSync(path.dirname(abs), { recursive: true });
  const tmp = `${abs}.${process.pid}-${crypto.randomBytes(6).toString('hex')}.tmp`;
  const fd = fs.openSync(tmp, fs.constants.O_WRONLY | fs.constants.O_CREAT | fs.constants.O_EXCL | (fs.constants.O_NOFOLLOW || 0), 0o600);
  try {
    try {
      if (Buffer.isBuffer(data)) {
        fs.writeFileSync(fd, data);
      } else {
        fs.writeFileSync(fd, String(data), encoding || 'utf8');
      }
      fs.fsyncSync(fd);
    } finally {
      fs.closeSync(fd);
    }
    publishNewFile(tmp, abs);
  } finally {
    try { fs.unlinkSync(tmp); } catch (_) {}
  }
}

function sha256File(filePath) {
  const ls = fs.lstatSync(filePath);
  if (ls.isSymbolicLink() || !ls.isFile() || ls.size > MAX_BUNDLE_HASH_BYTES) {
    throw new Error('Rejected symlink, non-file, or oversized bundle artifact: ' + path.basename(String(filePath)));
  }
  const fd = fs.openSync(filePath, fs.constants.O_RDONLY | (fs.constants.O_NOFOLLOW || 0));
  const h = crypto.createHash('sha256');
  const buf = Buffer.allocUnsafe(1024 * 1024);
  try {
    const st = fs.fstatSync(fd);
    if (!st.isFile() || st.size > MAX_BUNDLE_HASH_BYTES) {
      throw new Error('Rejected non-file or oversized bundle artifact after open: ' + path.basename(String(filePath)));
    }
    let n;
    while ((n = fs.readSync(fd, buf, 0, buf.length, null)) > 0) {
      h.update(n === buf.length ? buf : buf.subarray(0, n));
    }
    return h.digest('hex');
  } finally {
    fs.closeSync(fd);
  }
}

// Balanced block stripper for AlloFlow interactive web chrome & advisory banners so
// .brf Braille exports never embed UI toolbar labels ("Warm Sepia", "Review Audio", etc.)
// while preserving clean document links (including <a class="skip-link">).
function stripAlloChromeBlocks(html) {
  const src = String(html || '');
  const openRe = /<(nav|section|div|aside|header|footer|p)\b([^>]*)>/gi;
  const isAlloChrome = (attrs) => (
    /\bdata-allo-(?:low-vision-bar|udl-bar|udl-mask|karaoke|nocost-qa|advisory-banner|review-chrome|review-banner|framing-banner|hotspot-overlay|lang-switcher|bilingual-review|bi-en-pane)\b/i.test(attrs)
    || /\bid\s*=\s*(?:"allo-(?:lv-bar|udl-mask|reader-bar|reader-ruler)"|'allo-(?:lv-bar|udl-mask|reader-bar|reader-ruler)')/i.test(attrs)
    || /\bclass\s*=\s*(?:"[^"]*\b(?:allo-lv-bar|allo-udl-bar|allo-udl-mask|allo-karaoke|allo-hotspot-overlay|allo-lang-switcher|allo-translation-draft-banner|allo-advisory-banner|allo-qa-banner|allo-review-banner|allo-draft-banner)\b[^"]*"|'[^']*\b(?:allo-lv-bar|allo-udl-bar|allo-udl-mask|allo-karaoke|allo-hotspot-overlay|allo-lang-switcher|allo-translation-draft-banner|allo-advisory-banner|allo-qa-banner|allo-review-banner|allo-draft-banner)\b[^']*')/i.test(attrs)
  );
  let out = '';
  let pos = 0;
  let m;
  while ((m = openRe.exec(src)) !== null) {
    if (m.index < pos) continue;
    if (!isAlloChrome(m[2] || '')) continue;
    const tag = m[1].toLowerCase();
    out += src.slice(pos, m.index) + ' ';
    const nestedRe = new RegExp('<(/?)' + tag + '\\b[^>]*>', 'gi');
    nestedRe.lastIndex = openRe.lastIndex;
    let depth = 1;
    let t;
    while ((t = nestedRe.exec(src)) !== null) {
      if (t[1] === '/') {
        depth -= 1;
        if (depth === 0) { pos = nestedRe.lastIndex; break; }
      } else if (!/\/\s*>$/.test(t[0])) {
        depth += 1;
      }
    }
    if (depth > 0) { pos = src.length; break; }
    openRe.lastIndex = pos;
  }
  return out + src.slice(pos);
}

function htmlToPlainTextForBraille(html) {
  const safeCodePoint = (cp) => {
    if (!Number.isFinite(cp) || cp <= 0 || cp > 0x10ffff) return '';
    if (cp >= 0xd800 && cp <= 0xdfff) return '';
    if (cp < 0x20 && cp !== 0x09 && cp !== 0x0a) return '';
    return String.fromCodePoint(cp);
  };
  return stripAlloChromeBlocks(BeforeAfter.stripHiddenElements(
    String(html || '').replace(/<(script|style|head|noscript|template)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, '')
  ))
    // Preserve spoken math descriptions (or fallback MathML text while stripping <annotation>) and flag error math
    .replace(/<math\b([^>]*)>([\s\S]*?)<\/math>/gi, (_m, attrs, inner) => {
      if (/<merror\b/i.test(inner || '') || /\b(?:temml-error|katex-error|mjx-merror)\b/i.test(attrs || '') || /\b(?:Temml|KaTeX)?\s*ParseError\s*:/i.test(inner || '')) {
        return ' [Math parse error - review required] ';
      }
      const spokenM = /\b(?:alttext|aria-label)\s*=\s*(?:"([^"]*)"|'([^']*)')/i.exec(attrs || '');
      const spoken = spokenM ? (spokenM[1] || spokenM[2] || '').trim() : '';
      if (spoken && !/\b(?:Temml|KaTeX)?\s*ParseError\s*:/i.test(spoken)) return ` [Math: ${spoken}] `;
      const fallback = String(inner || '')
        .replace(/<annotation(?:-xml)?\b[^>]*>[\s\S]*?<\/annotation(?:-xml)?\s*>/gi, ' ')
        .replace(/<[^>]+>/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
      return fallback ? ` [Math: ${fallback}] ` : ' ';
    })
    .replace(/<svg\b([^>]*)>([\s\S]*?)<\/svg>/gi, (_m, attrs, inner) => {
      if (/\brole\s*=\s*(?:"(?:presentation|none)"|'(?:presentation|none)')/i.test(attrs || '')) return ' ';
      const ariaM = /\baria-label\s*=\s*(?:"([^"]*)"|'([^']*)')/i.exec(attrs || '');
      const aria = ariaM ? (ariaM[1] || ariaM[2] || '').trim() : '';
      if (aria) return ` [Graphic: ${aria}] `;
      const titles = [];
      const tdRe = /<(title|desc)\b[^>]*>([\s\S]*?)<\/\1\s*>/gi;
      let tdm;
      while ((tdm = tdRe.exec(inner || '')) !== null) {
        const txt = String(tdm[2] || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
        if (txt) titles.push(txt);
      }
      return titles.length ? ` [Graphic: ${titles.join('. ')}] ` : ' ';
    })
    .replace(/<img\b([^>]*)>/gi, (_m, attrs) => {
      const altM = /\balt\s*=\s*(?:"([^"]*)"|'([^']*)')/i.exec(attrs || '');
      const alt = altM ? (altM[1] || altM[2] || '').trim() : '';
      return alt ? ` [Image: ${alt}] ` : ' ';
    })
    .replace(/<input\b([^>]*)>/gi, (_m, attrs) => {
      const a = attrs || '';
      if (/\b(?:hidden|inert)\b(?:\s*=|\s|$)/i.test(a) || /\baria-hidden\s*=\s*(?:"true"|'true'|true\b)/i.test(a)) return ' ';
      const typeM = /\btype\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i.exec(a);
      const type = String((typeM && (typeM[1] || typeM[2] || typeM[3])) || 'text').toLowerCase();
      if (['hidden', 'file', 'submit', 'reset', 'button', 'image'].includes(type)) return ' ';
      const sensitive = type === 'password' || /\bautocomplete\s*=\s*(?:"[^"]*\b(?:current-password|new-password|one-time-code|cc-number|cc-csc)\b[^"]*"|'[^']*\b(?:current-password|new-password|one-time-code|cc-number|cc-csc)\b[^']*')/i.test(a);
      const lblRe = sensitive
        ? /\b(?:aria-label|name)\s*=\s*(?:"([^"]*)"|'([^']*)')/i
        : /\b(?:aria-label|placeholder|name)\s*=\s*(?:"([^"]*)"|'([^']*)')/i;
      const lblM = lblRe.exec(a);
      const lbl = lblM ? (lblM[1] || lblM[2] || '').trim() : '';
      if (type === 'checkbox') return /\bchecked\b/i.test(a) ? ` [Checked${lbl ? ': ' + lbl : ''}] ` : ` [Unchecked${lbl ? ': ' + lbl : ''}] `;
      if (type === 'radio') return /\bchecked\b/i.test(a) ? ` [Selected${lbl ? ': ' + lbl : ''}] ` : ` [Option${lbl ? ': ' + lbl : ''}] `;
      return lbl ? ` [Fill-in: ${lbl}] ` : ' [Fill-in] ';
    })
    .replace(/<textarea\b([^>]*)>([\s\S]*?)<\/textarea>/gi, (_m, attrs, inner) => {
      const a = attrs || '';
      if (/\b(?:hidden|inert)\b(?:\s*=|\s|$)/i.test(a) || /\baria-hidden\s*=\s*(?:"true"|'true'|true\b)/i.test(a)) return ' ';
      const sensitive = /\bautocomplete\s*=\s*(?:"[^"]*\b(?:current-password|new-password|one-time-code|cc-number|cc-csc)\b[^"]*"|'[^']*\b(?:current-password|new-password|one-time-code|cc-number|cc-csc)\b[^']*')/i.test(a);
      const val = sensitive ? '' : String(inner || '').replace(/\s+/g, ' ').trim();
      const lblRe = sensitive
        ? /\b(?:aria-label|name)\s*=\s*(?:"([^"]*)"|'([^']*)')/i
        : /\b(?:aria-label|placeholder|name)\s*=\s*(?:"([^"]*)"|'([^']*)')/i;
      const lblM = lblRe.exec(a);
      const lbl = lblM ? (lblM[1] || lblM[2] || '').trim() : '';
      if (val) return ` [Fill-in${lbl ? ' ' + lbl : ''}: ${val}] `;
      return lbl ? ` [Fill-in: ${lbl}] ` : ' [Fill-in] ';
    })
    .replace(/<\/t[hd]\s*>\s*(?=<t[hd]\b)/gi, ' | ')
    .replace(/<\/?(?:h[1-6]|p|li|tr|div|section|article|figcaption|caption|blockquote|br|hr)[^>]*>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&mdash;|&ndash;/gi, '-')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => safeCodePoint(parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec) => safeCodePoint(parseInt(dec, 10)))
    .replace(/&amp;/gi, '&')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

// UEB Grade 1 NABCC ASCII Braille encoder (40-char line wrap) used as a deterministic fallback
// when AlloFlow's full NodeExporters Braille module is not supplied. Uses standard NABCC
// punctuation cells (4=period, 1=comma, 2=semicolon, 3=colon, 6=!, 8=?, '<'/'\">' parens)
// and Grade 1 letter indicator (;) when a-j immediately follows a digit.
const NABCC_PUNCT = Object.freeze({
  '.': '4',
  ',': '1',
  ';': '2',
  ':': '3',
  '!': '6',
  '?': '8',
  '-': '-',
  "'": "'",
  '/': '_/',
  '(': '"<',
  ')': '">',
  '[': '.<',
  ']': '.>',
  '{': '_<',
  '}': '_>',
  '$': '@s',
  '%': '.0',
  '+': '"6',
  '=': '"7',
  '&': '@&',
  '*': '"9',
  '<': '@<',
  '>': '@>',
  '@': '@a',
  '#': '_?',
  '_': '.-',
  '\\': '_*',
  '|': '_\\',
  '^': '@5',
  '~': '@9',
});

const BRF_OPEN_QUOTE = '\uE000';
const BRF_CLOSE_QUOTE = '\uE001';

// Safe typographic normalization before NABCC encoding (mirrors document_exporters_module.js
// without inventing dot patterns or silently hiding non-Latin/symbol drops like © or Arabic).
const BRF_TYPOGRAPHY_MAP = Object.freeze({
  '\u00A0': ' ',
  '\u202F': ' ',
  '\u2009': ' ',
  '\u2002': ' ',
  '\u2003': ' ',
  '\u2007': ' ',
  '\u00AD': '',
  '\u200B': '',
  '\uFEFF': '',
  '\u2018': "'",
  '\u2019': "'",
  '\u2032': "'",
  '\u2033': '"',
  '\u2013': '-',
  '\u2212': '-',
  '\u2014': '--',
  '\u2026': '...',
  '\u2022': '-',
  '\u00BD': '1/2',
  '\u00BC': '1/4',
  '\u00BE': '3/4',
  '\u2153': '1/3',
  '\u2154': '2/3',
  '\u215B': '1/8',
  '\u215C': '3/8',
  '\u215D': '5/8',
  '\u215E': '7/8',
  '\u00B0': ' deg ',
  '\u00B1': '+/-',
  '\u00D7': '*',
  '\u00F7': '/',
  '\u2264': '<=',
  '\u2265': '>=',
  '\u2260': '!=',
  '\u2248': '~',
  '\u2192': '->',
  '\u2190': '<-',
  '\u2194': '<->',
  '\u00B9': '^1',
  '\u00B2': '^2',
  '\u00B3': '^3',
});
const BRF_TYPOGRAPHY_RE = new RegExp(
  '[' + Object.keys(BRF_TYPOGRAPHY_MAP).join('') + ']',
  'g'
);

function fallbackTextToBrfWithStats(text, lineWidth = 40) {
  const width = Math.max(10, Math.floor(Number(lineWidth) || 40));
  const numSign = '#';
  const capSign = ',';
  const digitMap = { '1': 'a', '2': 'b', '3': 'c', '4': 'd', '5': 'e', '6': 'f', '7': 'g', '8': 'h', '9': 'i', '0': 'j' };
  let norm = String(text || '')
    .replace(/[\u201C\u00AB]/g, BRF_OPEN_QUOTE)
    .replace(/[\u201D\u00BB]/g, BRF_CLOSE_QUOTE)
    .replace(BRF_TYPOGRAPHY_RE, (c) => BRF_TYPOGRAPHY_MAP[c]);
  let diacriticsSimplified = 0;
  try {
    const nfd = norm.normalize('NFD');
    norm = nfd
      .replace(/([A-Za-z])([\u0300-\u036F]+)/g, (_, base, marks) => {
        diacriticsSimplified += marks.length;
        return base;
      })
      .normalize('NFC');
  } catch (_) {}
  const lines = [];
  let droppedCharacters = 0;
  const droppedCharsSeen = new Set();
  for (const para of norm.split(/\n+/)) {
    const words = para.trim().split(/\s+/).filter(Boolean);
    let cur = '';
    for (const w of words) {
      let encoded = '';
      let inNum = false;
      let quoteOpen = true;
      for (const ch of w) {
        if (ch >= '0' && ch <= '9') {
          if (!inNum) { encoded += numSign; inNum = true; }
          encoded += digitMap[ch];
        } else if (ch === '.' && inNum) {
          // Decimal point inside a numeric run stays in numeric mode (UEB dot 256 = '4').
          encoded += '4';
        } else if (ch === ',' && inNum) {
          // Thousands separator inside a numeric run stays in numeric mode (UEB dot 2 = '1').
          encoded += '1';
        } else {
          const prevInNum = inNum;
          inNum = false;
          if (ch >= 'A' && ch <= 'Z') {
            const lower = ch.toLowerCase();
            if (prevInNum && lower >= 'a' && lower <= 'j') encoded += ';';
            encoded += capSign + lower;
          } else if (ch >= 'a' && ch <= 'z') {
            if (prevInNum && ch >= 'a' && ch <= 'j') encoded += ';';
            encoded += ch;
          } else if (ch === BRF_OPEN_QUOTE) {
            encoded += '8';
            quoteOpen = false;
          } else if (ch === BRF_CLOSE_QUOTE) {
            encoded += '0';
            quoteOpen = true;
          } else if (ch === '"') {
            encoded += quoteOpen ? '8' : '0';
            quoteOpen = !quoteOpen;
          } else if (Object.prototype.hasOwnProperty.call(NABCC_PUNCT, ch)) {
            encoded += NABCC_PUNCT[ch];
          } else {
            droppedCharacters += 1;
            if (droppedCharsSeen.size < 16) droppedCharsSeen.add(ch);
          }
        }
      }
      if (!encoded) continue;
      if (cur.length + (cur ? 1 : 0) + encoded.length > width) {
        if (cur) lines.push(cur);
        let rem = encoded;
        while (rem.length > width) {
          lines.push(rem.slice(0, width));
          rem = rem.slice(width);
        }
        cur = rem;
      } else {
        cur = cur ? cur + ' ' + encoded : encoded;
      }
    }
    if (cur) lines.push(cur);
    lines.push('');
  }
  return {
    brf: lines.join('\r\n').trim() + '\r\n',
    droppedCharacters,
    droppedSample: Array.from(droppedCharsSeen),
    diacriticsSimplified,
  };
}

function fallbackTextToBrf(text, lineWidth = 40) {
  return fallbackTextToBrfWithStats(text, lineWidth).brf;
}

const LOW_VISION_TOOLBAR_CSS = `
  .allo-lv-bar{background:#f1f5f9;border-bottom:2px solid #cbd5e1;padding:0.6rem 1.2rem;display:flex;flex-wrap:wrap;gap:0.45rem;align-items:center;font-size:0.84rem;color:#0f172a}
  .allo-lv-btn{padding:0.35rem 0.68rem;min-height:36px;border-radius:6px;border:1px solid #64748b;background:#fff;color:#0f172a;font-weight:700;font-size:0.82rem;cursor:pointer}
  .allo-lv-btn:focus-visible{outline:3px solid #004488;outline-offset:2px}
  .allo-lv-btn[aria-pressed="true"]{background:#0f2942;color:#fff;border-color:#0f2942}
  .allo-lv-status{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);clip:rect(0,0,0,0);white-space:nowrap}
  body.allo-theme-yob,body.allo-theme-yob :is(main,article,section,aside,header,footer,nav,.allo-lv-bar,table,thead,tbody,tfoot,tr,th,td,blockquote,pre,code,figure,figcaption,caption,fieldset,legend,details,summary,mark,dl,dt,dd,input,select,textarea,button,.allo-lv-btn,.card,.callout,.page-shell,.doc-wrap,.container){background:#000!important;background-image:none!important;color:#ffea00!important;border-color:#ffea00!important}
  body.allo-theme-yob :is(a,h1,h2,h3,h4,h5,h6,p,li,span,strong,em,label,dt,dd,summary,legend,mark,svg){color:#ffea00!important}
  body.allo-theme-yob svg :is(path,circle,rect,line,polygon,polyline,ellipse):not([fill="none"]){fill:currentColor!important}
  body.allo-theme-yob svg :is(path,circle,rect,line,polygon,polyline,ellipse)[stroke]:not([stroke="none"]){stroke:currentColor!important}
  body.allo-theme-yob .allo-lv-btn[aria-pressed="true"]{background:#ffea00!important;color:#000!important;border-color:#ffea00!important}
  body.allo-theme-yob .allo-lv-btn:focus-visible,body.allo-theme-yob :is(a,button,input,select,textarea):focus-visible{outline:3px solid #ffea00!important;outline-offset:2px!important}
  body.allo-theme-yob a{text-decoration:underline!important}
  body.allo-theme-wob,body.allo-theme-wob :is(main,article,section,aside,header,footer,nav,.allo-lv-bar,table,thead,tbody,tfoot,tr,th,td,blockquote,pre,code,figure,figcaption,caption,fieldset,legend,details,summary,mark,dl,dt,dd,input,select,textarea,button,.allo-lv-btn,.card,.callout,.page-shell,.doc-wrap,.container){background:#0b0f19!important;background-image:none!important;color:#fff!important;border-color:#94a3b8!important}
  body.allo-theme-wob :is(a,h1,h2,h3,h4,h5,h6,p,li,span,strong,em,label,dt,dd,summary,legend,mark,svg){color:#fff!important}
  body.allo-theme-wob svg :is(path,circle,rect,line,polygon,polyline,ellipse):not([fill="none"]){fill:currentColor!important}
  body.allo-theme-wob svg :is(path,circle,rect,line,polygon,polyline,ellipse)[stroke]:not([stroke="none"]){stroke:currentColor!important}
  body.allo-theme-wob .allo-lv-btn[aria-pressed="true"]{background:#fff!important;color:#0b0f19!important;border-color:#fff!important}
  body.allo-theme-wob .allo-lv-btn:focus-visible,body.allo-theme-wob :is(a,button,input,select,textarea):focus-visible{outline:3px solid #93c5fd!important;outline-offset:2px!important}
  body.allo-theme-wob a{color:#93c5fd!important;text-decoration:underline!important}
  body.allo-lv-wide{letter-spacing:0.06em;word-spacing:0.14em;line-height:1.95!important}
  @media (prefers-reduced-motion:reduce){*,*::before,*::after{transition:none!important;animation:none!important;scroll-behavior:auto!important}}
  @media (forced-colors:active){.allo-lv-btn[aria-pressed="true"]{border:2px solid Highlight}.allo-lv-btn:focus-visible{outline:3px solid Highlight}}
  @media print{.allo-lv-bar{display:none!important}}
`;

function buildLargePrintHtml(html, opts = {}) {
  const fontSizePt = Math.max(16, Math.min(28, Number(opts.fontSizePt) || 18));
  let out = String(html || '');
  const lpCss = `
  /* APH/ACB Large Print Edition (${fontSizePt}pt sans-serif, high contrast, print-ready; uses system fallback if Atkinson Hyperlegible is not installed locally) */
  @page{size:letter portrait;margin:0.65in;}
  html,body{font-family:"Atkinson Hyperlegible",Verdana,Arial,Helvetica,sans-serif!important;font-size:calc(${fontSizePt}pt * var(--allo-udl-scale, var(--allo-lv-scale, 1)))!important;line-height:1.7!important;letter-spacing:0.02em!important;background:#ffffff!important;color:#000000!important;margin:0;padding:0;}
  body{padding:1.25rem!important;max-width:52rem!important;margin:0 auto!important;}
  main,article,section,.page-shell,.doc-wrap,.container{max-width:100%!important;width:auto!important;padding:0!important;background:#ffffff!important;color:#000000!important;}
  h1{font-size:1.55em!important;line-height:1.3!important;margin:0.8em 0 0.45em!important;color:#000000!important;}
  h2{font-size:1.32em!important;line-height:1.32!important;margin:0.85em 0 0.4em!important;color:#000000!important;}
  h3,h4,h5,h6{font-size:1.15em!important;line-height:1.35!important;margin:0.75em 0 0.35em!important;color:#000000!important;}
  p,li,td,th,dd,dt,blockquote,figcaption,caption{font-size:1em!important;line-height:1.7!important;color:#000000!important;overflow-wrap:break-word!important;}
  a{color:#0000ee!important;text-decoration:underline!important;text-underline-offset:0.15em!important;}
  a:focus-visible,button:focus-visible{outline:3px solid #000000!important;outline-offset:3px!important;}
  img,svg{max-width:100%!important;height:auto!important;}
  table{width:100%!important;border-collapse:collapse!important;margin:1em 0!important;}
  th,td{border:2px solid #000000!important;padding:0.45em 0.55em!important;text-align:start!important;background:#ffffff!important;}
  th{background:#f1f5f9!important;font-weight:700!important;}
  @media (prefers-reduced-motion:reduce){*,*::before,*::after{transition:none!important;animation:none!important;scroll-behavior:auto!important;}}
  @media (forced-colors:active){a:focus-visible,button:focus-visible{outline:3px solid Highlight!important;}}
  @media print{body{padding:0!important;max-width:none!important;}h1,h2,h3,h4,h5,h6,caption{break-after:avoid;page-break-after:avoid;}tr,figure{break-inside:avoid;page-break-inside:avoid;}}
  `;
  if (!out.includes('data-allo-large-print="1"')) {
    const tag = `<style data-allo-large-print="1">${lpCss}</style>`;
    if (/<\/head>/i.test(out)) out = out.replace(/<\/head>/i, () => `${tag}\n</head>`);
    else out = `<!DOCTYPE html>\n<html lang="en"><head><meta charset="utf-8">${tag}</head><body>${out}</body></html>`;
  }
  if (opts.includeUdlReaderBar && UdlReaderBar && typeof UdlReaderBar.injectUdlReaderToolbar === 'function') {
    return UdlReaderBar.injectUdlReaderToolbar(out);
  }
  return opts.includeLowVisionToolbar ? injectLowVisionToolbar(out) : out;
}

function relaxStrictScriptCsp(html) {
  return String(html || '').replace(
    /<meta\b[^>]*\bhttp-equiv\s*=\s*(?:"Content-Security-Policy"|'Content-Security-Policy')[^>]*>/gi,
    (tag) => tag.replace(/\bcontent\s*=\s*(?:"([^"]*)"|'([^']*)')/i, (_m, dq, sq) => {
      const q = dq !== undefined ? '"' : "'";
      let next = dq !== undefined ? dq : sq;
      if (/\bscript-src\s+'none'/i.test(next)) {
        next = next.replace(/\bscript-src\s+'none'/i, "script-src 'unsafe-inline'");
      } else if (/\bdefault-src\s+'none'/i.test(next) && !/\bscript-src\b/i.test(next)) {
        next = next.trim().replace(/;?\s*$/, "; script-src 'unsafe-inline';");
      }
      return `content=${q}${next}${q}`;
    }),
  );
}

function injectLowVisionToolbar(html) {
  let out = String(html || '');
  // Never stack a second reading-controls <nav> when a low-vision or UDL toolbar is already present.
  if (out.includes('class="allo-lv-bar"') || out.includes('data-allo-low-vision-bar="1"') || out.includes('data-allo-udl-bar="1"')) return out;
  out = relaxStrictScriptCsp(out);
  const bar = `<nav class="allo-lv-bar" data-allo-low-vision-bar="1" aria-label="Low-vision reading controls"><strong>Low-Vision Controls:</strong><span role="group" aria-label="Text size" style="display:inline-flex;flex-wrap:wrap;gap:0.35rem"><button type="button" class="allo-lv-btn" data-lv-size="1rem" data-lv-scale="1" aria-pressed="true">100%</button><button type="button" class="allo-lv-btn" data-lv-size="1.5rem" data-lv-scale="1.5" aria-pressed="false">150%</button><button type="button" class="allo-lv-btn" data-lv-size="2rem" data-lv-scale="2" aria-pressed="false">200% XL</button></span><span role="group" aria-label="Color theme" style="display:inline-flex;flex-wrap:wrap;gap:0.35rem"><button type="button" class="allo-lv-btn" data-lv-theme="std" aria-pressed="true">Standard</button><button type="button" class="allo-lv-btn" data-lv-theme="yob" aria-pressed="false">Yellow on Black</button><button type="button" class="allo-lv-btn" data-lv-theme="wob" aria-pressed="false">White on Black</button></span><span role="group" aria-label="Text spacing" style="display:inline-flex;flex-wrap:wrap;gap:0.35rem"><button type="button" class="allo-lv-btn" data-lv-wide="1" aria-pressed="false">Wide Spacing</button></span><span id="allo-lv-status" class="allo-lv-status" role="status" aria-live="polite"></span></nav>`;
  const script = `<script>(function(){var st=document.getElementById('allo-lv-status');function say(m){if(st)st.textContent=m;}document.querySelectorAll('[data-lv-size]').forEach(function(b){b.addEventListener('click',function(){document.documentElement.style.fontSize=b.dataset.lvSize;document.documentElement.style.setProperty('--allo-lv-scale',b.dataset.lvScale||'1');document.querySelectorAll('[data-lv-size]').forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false');});say('Text size set to '+b.textContent);});});document.querySelectorAll('[data-lv-theme]').forEach(function(b){b.addEventListener('click',function(){document.body.classList.remove('allo-theme-yob','allo-theme-wob');if(b.dataset.lvTheme!=='std')document.body.classList.add('allo-theme-'+b.dataset.lvTheme);document.querySelectorAll('[data-lv-theme]').forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false');});say('Color theme set to '+b.textContent);});});document.querySelectorAll('[data-lv-wide]').forEach(function(b){b.addEventListener('click',function(){var on=document.body.classList.toggle('allo-lv-wide');b.setAttribute('aria-pressed',on?'true':'false');say('Wide spacing '+(on?'enabled':'disabled'));});});})();</script>`;
  if (/<\/head>/i.test(out)) out = out.replace(/<\/head>/i, () => `<style>${LOW_VISION_TOOLBAR_CSS}</style></head>`);
  // Insert after skip-nav / skip-link (WCAG 2.4.1: skip link must remain first focusable element).
  if (/(<nav\b[^>]*class=["'][^"']*\bskip-nav\b[^"']*["'][^>]*>[\s\S]*?<\/nav>)/i.test(out)) {
    out = out.replace(/(<nav\b[^>]*class=["'][^"']*\bskip-nav\b[^"']*["'][^>]*>[\s\S]*?<\/nav>)/i, (_m, g1) => g1 + '\n' + bar);
  } else if (/(<a\b[^>]*class=["'][^"']*\bskip-link\b[^"']*["'][^>]*>[\s\S]*?<\/a>)/i.test(out)) {
    out = out.replace(/(<a\b[^>]*class=["'][^"']*\bskip-link\b[^"']*["'][^>]*>[\s\S]*?<\/a>)/i, (_m, g1) => g1 + '\n' + bar);
  } else if (/<body\b[^>]*>/i.test(out)) {
    out = out.replace(/(<body\b[^>]*>)/i, (_m, g1) => g1 + '\n' + bar);
  }
  if (/<\/body>/i.test(out)) out = out.replace(/<\/body>/i, () => `${script}\n</body>`);
  return out;
}

function brailleEvidence(out, dryRun = false) {
  const summary = out.omissionSummary || null;
  const droppedCharacters = Number(out.droppedCharacters ?? summary?.droppedCount) || 0;
  const diacriticsSimplified = Number(summary?.diacriticsSimplified ?? out.diacriticsSimplified) || 0;
  const warnings = new Set(Array.isArray(out.warnings) ? out.warnings : []);
  if (summary?.warningText) warnings.add(summary.warningText);
  if (diacriticsSimplified) warnings.add(summary?.diacriticsNote ||
    'Check accented words with a Braille transcriber. ' + diacriticsSimplified + ' diacritic marks were simplified.');
  const reviewRequired = Boolean(out.reviewRequired || droppedCharacters || diacriticsSimplified ||
    summary?.hasOmissions || summary?.hasNonLatinOmissions || out.nonLatinOmitted);
  if (reviewRequired && !warnings.size) warnings.add('Check the Braille edition with a transcriber before use.');
  return {
    grade: out.grade, code: out.code, droppedCharacters, sourceCharacters: out.sourceCharacters, humanReviewRequired: true,
    diacriticsSimplified, droppedScripts: out.droppedScripts || summary?.scripts || [],
    nonLatinOmitted: Boolean(out.nonLatinOmitted || summary?.hasNonLatinOmissions), omissionSummary: summary,
    recommendedAlternatives: out.recommendedAlternatives || summary?.recommendedAlternatives || [],
    reviewRequired, deliveryStatus: reviewRequired ? 'review_required' : (dryRun ? 'preview' : (out.deliveryStatus || 'generated')),
    warnings: [...warnings],
  };
}

function describeFile(file) {
  return { path: file, bytes: fs.statSync(file).size, sha256: sha256File(file) };
}

function propagateCancellation(error, signal) {
  if (signal?.aborted || error?.name === 'AbortError' || error?.code === 'ALLOFLOW_VALIDATION_CANCELLED' ||
      error?.code === 'ALLOFLOW_EPUB_ARCHIVE_UNSAFE' || error?.rpcCode) throw error;
}

async function epubEvidence(dest, out, validate, signal) {
  let verification;
  try {
    verification = await validate?.(dest);
  } catch (error) {
    propagateCancellation(error, signal);
    verification = { error: String(error.message || error).slice(0, 400) };
  }
  const { sha256, bytes } = describeFile(dest);
  const warnings = new Set(Array.isArray(out.warnings) ? out.warnings : []);
  if (!verification || verification.inputSha256 !== sha256 || verification.inputBytes !== bytes) {
    const error = verification?.error || (verification ? 'EPUB evidence does not match the exported bytes.' : 'Independent EPUB validation was unavailable.');
    verification = { status: 'review-required', reviewRequired: true, humanReviewRequired: true, files: {}, error };
    warnings.add(error);
  } else {
    for (const name of ['archive', 'epubcheck', 'ace']) {
      const check = verification.checks?.[name];
      if (check?.status !== 'passed') {
        const detail = check?.error || check?.reason;
        warnings.add('EPUB ' + name + ' ' + (check?.status || 'unavailable') + (detail ? '. ' + detail : '.'));
      }
    }
  }
  if (out.valid === false) warnings.add('The EPUB structural self-check found errors.');
  const reviewRequired = out.valid === false || verification.reviewRequired !== false ||
    verification.status !== 'complete-for-tested-scope' ||
    ['archive', 'epubcheck', 'ace'].some((name) => verification.checks?.[name]?.status !== 'passed');
  if (reviewRequired && !warnings.size) warnings.add('Independent EPUB checks require review.');
  return {
    sha256, bytes, epubValidation: verification, verificationFiles: verification.files, humanReviewRequired: true,
    warnings: [...warnings], reviewRequired, deliveryStatus: reviewRequired ? 'review-required' : verification.status,
  };
}

// Keep sibling links working. Reserve a common stem across processes and
// publish each output exclusively, including the final manifest.
async function exportAccessibleBundle(opts = {}) {
  const htmlPath = opts.htmlPath;
  if (!htmlPath || !fs.existsSync(htmlPath)) throw new Error('exportAccessibleBundle requires an existing htmlPath.');
  const html = readBoundedTextNoFollow(htmlPath);
  const outputDir = path.resolve(opts.outputDir || path.dirname(htmlPath));
  const check = (file) => { if (opts.checkPath) opts.checkPath(file, 'bundle output'); return file; };
  fs.mkdirSync(check(outputDir), { recursive: true });
  const dir = fs.lstatSync(check(outputDir));
  if (!dir.isDirectory() || dir.isSymbolicLink()) throw new Error('A regular output directory is required.');
  const raw = path.basename(String(opts.stem || path.basename(htmlPath, path.extname(htmlPath))));
  let base = raw.replace(/[^a-zA-Z0-9._-]+/g, '_').replace(/^\.+/, '').slice(0, 120) || 'accessible_document';
  if (/^(?:CON|PRN|AUX|NUL|COM[1-9]|LPT[1-9])(?:\.|$)/i.test(base)) base = '_' + base;
  const requested = Array.isArray(opts.formats) && opts.formats.length
    ? opts.formats.map((f) => String(f).toLowerCase())
    : ['html', 'pdfua2', 'brf', 'epub', 'before_after'];
  const wantReviewCopy = requested.includes('review_copy') || opts.includeReviewCopy === true;

  for (let run = 1; run <= 1000; run++) {
    const suffix = run === 1 ? '' : '-' + run;
    const stem = base + suffix;
    const lock = check(path.join(outputDir, '.' + stem + '-bundle-run'));
    try { fs.mkdirSync(lock, { mode: 0o700 }); } catch (error) {
      if (error.code === 'EEXIST') continue;
      throw error;
    }
    try {
      const names = { manifest: stem + '_bundle_manifest.json' };
      if (requested.includes('html')) names.html = stem + '.html';
      if (wantReviewCopy) names.reviewCopy = opts.reviewCopyFilename || (run === 1 ? '04_HUMAN_REVIEW_COPY_UNSIGNED.html' : stem + '_review_copy_unsigned.html');
      if (requested.includes('large_print')) names.largePrint = stem + '_large_print.html';
      if (requested.includes('brf')) names.brf = stem + '.brf';
      if (requested.includes('epub')) names.epub = stem + '.epub';
      if (requested.includes('before_after')) names.comparison = stem + '_before_after.html';
      if (requested.includes('pdfua2')) {
        names.pdf = stem + '_UA2.pdf';
        names.pdfReview = stem + '_UA2-review-required.pdf';
      }
      const paths = Object.fromEntries(Object.entries(names).map(([k, n]) => [k, path.join(outputDir, n)]));
      if (Object.values(paths).some((p) => fs.lstatSync(p, { throwIfNoEntry: false }))) continue;
      Object.values(paths).forEach(check);
      return await renderBundle(opts, html, requested, outputDir, paths, base, wantReviewCopy);
    } finally {
      fs.rmdirSync(lock);
    }
  }
  throw new Error('Could not reserve a free bundle name.');
}

function mathErrorReview(html) {
  const det = NodeExporters && typeof NodeExporters.detectBrokenMathErrorsInHtml === 'function'
    ? NodeExporters.detectBrokenMathErrorsInHtml(html)
    : (() => {
      const m = String(html || '').match(/(?:class\s*=\s*["'][^"']*\b(?:temml-error|katex-error|mjx-merror)\b|<merror\b|\b(?:Temml|KaTeX)?\s*ParseError\s*:)/gi) || [];
      return { count: m.length, samples: m.slice(0, 5) };
    })();
  if (!det || !det.count) return null;
  return {
    count: det.count,
    samples: det.samples,
    message: `Detected ${det.count} broken math parse error(s) (.temml-error / <merror> / ParseError) in source HTML; repair equations before publishing any format.`,
  };
}

async function renderBundle(opts, html, requested, outputDir, paths, stem, wantReviewCopy) {
  const imageHold = imageReview(html);
  const layoutHold = layoutReview(html);
  const mathHold = mathErrorReview(html);
  const write = (dest, data) => {
    if (opts.checkPath) opts.checkPath(dest, 'bundle output');
    writeFileAtomic(dest, data, 'utf8');
  };
  const title = opts.title || stem;
  const lang = opts.lang || 'en';
  const canUseNodeExporters = Boolean(
    opts.assetsRoot &&
    NodeExporters &&
    typeof NodeExporters.exportAltFormatNode === 'function' &&
    process.env.ALLOFLOW_MCP_DISABLE_NODE_EXPORTERS !== '1'
  );

  const artifacts = {};
  const skippedFormats = [];

  if (requested.includes('html')) {
    const dest = paths.html;
    const useUdlBar = Boolean(opts.includeUdlReaderBar && UdlReaderBar && typeof UdlReaderBar.injectUdlReaderToolbar === 'function');
    let outHtml = useUdlBar
      ? UdlReaderBar.injectUdlReaderToolbar(html)
      : (opts.includeLowVisionToolbar ? injectLowVisionToolbar(html) : html);
    let audioMode = null;
    if (opts.includeReadAloudFallback && ShowcaseCoreReader) {
      const dirFiles = fs.existsSync(outputDir) ? fs.readdirSync(outputDir) : [];
      const preferredMp3 = typeof ShowcaseCoreReader.pickPreferredMp3 === 'function'
        ? ShowcaseCoreReader.pickPreferredMp3(dirFiles)
        : null;
      if (preferredMp3 && typeof ShowcaseCoreReader.injectRecordedAudioPlayer === 'function') {
        const engineLabel = typeof ShowcaseCoreReader.inferAudioEngineLabel === 'function'
          ? ShowcaseCoreReader.inferAudioEngineLabel(preferredMp3)
          : 'Recorded Audio';
        const matchVtt = dirFiles.find((f) => f.toLowerCase() === preferredMp3.replace(/\.mp3$/i, '.vtt').toLowerCase())
          || dirFiles.find((f) => /\.vtt$/i.test(f));
        const cues = (matchVtt && UdlReaderBar && typeof UdlReaderBar.parseWebVttCues === 'function')
          ? UdlReaderBar.parseWebVttCues(fs.readFileSync(path.join(outputDir, matchVtt), 'utf8'))
          : [];
        if (cues.length > 0 && UdlReaderBar && typeof UdlReaderBar.injectSyncedReadAlongPlayer === 'function') {
          outHtml = ShowcaseCoreReader.ensureInteractiveCsp(outHtml, true);
          outHtml = UdlReaderBar.injectSyncedReadAlongPlayer(outHtml, {
            id: 'allo-v10-karaoke',
            label: `Listen & Read Along (${String(lang || 'en').toUpperCase()} · ${engineLabel})`,
            audioSrc: preferredMp3,
            cues,
            srclang: lang,
          });
          audioMode = 'synced-mp3-karaoke';
        } else {
          outHtml = ShowcaseCoreReader.injectRecordedAudioPlayer(outHtml, {
            audioSrc: preferredMp3,
            label: `Listen to Recorded Audio (${String(lang || 'en').toUpperCase()} · ${engineLabel})`,
            engineLabel,
          });
          audioMode = 'recorded-mp3-player';
        }
      } else if (typeof ShowcaseCoreReader.injectSpeechFallback === 'function') {
        outHtml = ShowcaseCoreReader.injectSpeechFallback(outHtml);
        audioMode = 'speech-fallback';
      }
    }
    write(dest, outHtml);
    artifacts.html = {
      path: dest,
      bytes: fs.statSync(dest).size,
      sha256: sha256File(dest),
      lowVisionToolbar: !useUdlBar && Boolean(opts.includeLowVisionToolbar),
      ...(useUdlBar ? { udlReaderBar: true } : {}),
      ...(opts.includeReadAloudFallback ? { readAloudFallback: true } : {}),
      ...(audioMode ? { audioMode } : {}),
    };
  }

  if (requested.includes('cms_dropin') && ShowcaseCoreTools && typeof ShowcaseCoreTools.stripForCmsDropin === 'function') {
    const dest = path.join(outputDir, `${stem}_cms_dropin.html`);
    const dropinHtml = ShowcaseCoreTools.stripForCmsDropin(html, title, opts.orgName || 'Public Organization');
    write(dest, dropinHtml);
    artifacts.cms_dropin = {
      path: dest,
      bytes: fs.statSync(dest).size,
      sha256: sha256File(dest),
      zeroJs: true,
    };
  }

  if (wantReviewCopy) {
    const dest = paths.reviewCopy;
    const sourcePdfHref = opts.originalPdfHref
      || (opts.sourcePdfPath ? path.relative(outputDir, opts.sourcePdfPath).replace(/\\/g, '/') : '');
    const upgraded = ReviewCopySbs.upgradeUnsignedReviewCopyHtml(html, {
      originalPdfHref: sourcePdfHref,
      baseName: stem,
      origTitle: title,
    });
    write(dest, upgraded.html);
    if (opts.includeV10QaWorkbench && ShowcaseCoreQa && typeof ShowcaseCoreQa.upgradeHumanQaWorkbench === 'function') {
      try { ShowcaseCoreQa.upgradeHumanQaWorkbench(outputDir, { force: true }); } catch (_) {}
    }
    artifacts.review_copy = {
      path: dest,
      bytes: fs.statSync(dest).size,
      sha256: sha256File(dest),
      editable: true,
      sideBySidePdf: upgraded.hasSideBySidePdf,
      ...(opts.includeV10QaWorkbench ? { v10QaWorkbench: true } : {}),
    };
  }

  if (requested.includes('audit_report') && ShowcaseCoreAudit && typeof ShowcaseCoreAudit.buildDocComprehensiveAudit === 'function') {
    try {
      const audRes = ShowcaseCoreAudit.buildDocComprehensiveAudit(outputDir, {
        orgName: opts.orgName || '',
        force: true,
        writeValidationJson: true,
      });
      const audPath = path.join(outputDir, '05_ACCESSIBILITY_CHECK_REPORT.html');
      if (fs.existsSync(audPath)) {
        artifacts.audit_report = {
          path: audPath,
          bytes: fs.statSync(audPath).size,
          sha256: sha256File(audPath),
          gateStatus: audRes.gateStatus,
          estimatedHumanQaMinutes: audRes.estimatedHumanQaMinutes,
        };
      }
    } catch (_) {}
  }

  if (requested.includes('large_print')) {
    const dest = paths.largePrint;
    const fontSizePt = Math.max(16, Math.min(28, Number(opts.largePrintFontPt) || 18));
    const useUdlBar = Boolean(opts.includeUdlReaderBar && UdlReaderBar && typeof UdlReaderBar.injectUdlReaderToolbar === 'function');
    const lpHtml = buildLargePrintHtml(html, {
      fontSizePt,
      includeUdlReaderBar: useUdlBar,
      includeLowVisionToolbar: !useUdlBar && Boolean(opts.includeLowVisionToolbar),
    });
    write(dest, lpHtml);
    artifacts.large_print = {
      path: dest,
      bytes: fs.statSync(dest).size,
      sha256: sha256File(dest),
      fontSizePt,
      standard: 'APH/ACB-Large-Print-18pt',
      lowVisionToolbar: !useUdlBar && Boolean(opts.includeLowVisionToolbar),
      ...(useUdlBar ? { udlReaderBar: true } : {}),
    };
  }

  if (requested.includes('brf')) {
    const dest = paths.brf;
    let brfMeta;
    const fast = !opts.brfEncoder && canUseNodeExporters
      ? await NodeExporters.exportAltFormatNode({ html, title, format: 'brf', assetsRoot: opts.assetsRoot })
      : null;
    if (typeof opts.brfEncoder === 'function') {
      write(dest, await opts.brfEncoder(html, { title, lang }));
      brfMeta = { engine: 'custom', reviewRequired: true, warnings: ['Review the custom Braille output with a transcriber.'] };
    } else if (fast?.supported && fast.b64) {
      write(dest, Buffer.from(fast.b64, 'base64'));
      brfMeta = { engine: 'alloflow-node-exporters', ...brailleEvidence(fast) };
    } else {
      const fb = fallbackTextToBrfWithStats(htmlToPlainTextForBraille(html));
      write(dest, fb.brf);
      brfMeta = { engine: 'fallback-nabcc', droppedCharacters: fb.droppedCharacters, droppedSample: fb.droppedSample,
        diacriticsSimplified: fb.diacriticsSimplified, warnings: [], reviewRequired: true };
      if (fb.droppedCharacters > 0) {
        brfMeta.warnings.push('Fallback Grade 1 NABCC Braille dropped ' + fb.droppedCharacters + ' unsupported character(s) (sample: ' + fb.droppedSample.join(' ') + '). Human braille review required.');
      }
      if (fb.diacriticsSimplified > 0) {
        brfMeta.warnings.push('Fallback Grade 1 ASCII BRF simplified ' + fb.diacriticsSimplified + ' Latin diacritic mark(s) to base letters. Verify accented words with a Braille transcriber.');
      }
      brfMeta.warnings.push('The fallback NABCC encoder produces uncontracted UEB Grade 1. Review the Braille manually.');
    }
    artifacts.brf = { ...describeFile(dest), standard: 'UEB-Grade-1', deliveryStatus: 'review_required', ...brfMeta };
  }

  if (requested.includes('epub')) {
    const dest = paths.epub;
    let fast;
    if (typeof opts.epubBuilder === 'function') {
      const bytes = await opts.epubBuilder(html, { title, lang, dest });
      if (Buffer.isBuffer(bytes)) write(dest, bytes);
    } else if (canUseNodeExporters) {
      fast = await NodeExporters.exportAltFormatNode({ html, title, format: 'epub', assetsRoot: opts.assetsRoot });
      if (fast?.supported && fast.b64) write(dest, Buffer.from(fast.b64, 'base64'));
    }
    if (fs.existsSync(dest)) {
      artifacts.epub = {
        path: dest, valid: fast?.valid, selfChecked: fast?.selfChecked, structuralErrors: fast?.structuralErrors,
        ...await epubEvidence(dest, fast || {}, opts.epubValidator, opts.signal),
      };
    } else {
      skippedFormats.push({ format: 'epub', reason: 'epubBuilder_unavailable' });
    }
  }

  if (requested.includes('pdfua2')) {
    if (typeof opts.pdfRenderer !== 'function') {
      skippedFormats.push({ format: 'pdfua2', reason: 'pdfRenderer_unavailable' });
    } else {
      // First write to a review-labelled path. Only byte-bound UA-2 evidence
      // can promote the document to the normal filename.
      const dest = paths.pdfReview;
      const rendered = await opts.pdfRenderer(html, { title, lang, dest });
      if (Buffer.isBuffer(rendered?.bytes)) write(dest, rendered.bytes);
      if (!fs.existsSync(dest)) throw new Error('PDF renderer did not produce a file.');
      let raw = rendered?.verification;
      let failure = rendered?.verificationError;
      if (opts.pdfValidator) {
        try { raw = await opts.pdfValidator(dest); } catch (error) {
          propagateCancellation(error, opts.signal);
          failure = String(error.message || error).slice(0, 400);
        }
      }
      const artifact = describeFile(dest);
      const evidence = Verification.pdfUaEvidence(failure ? { error: failure } : raw, {
        profile: 'ua2', requested: true, hasPdf: true, sha256: artifact.sha256, bytes: artifact.bytes,
      });
      const reviewRequired = evidence.status !== 'passed' || Boolean(imageHold || layoutHold || mathHold);
      const warnings = [];
      if (evidence.status === 'unavailable') {
        failure = evidence.error || evidence.reason;
        warnings.push('PDF/UA-2 verification unavailable. ' + failure);
      } else if (evidence.status !== 'passed') {
        warnings.push('The PDF failed independent PDF/UA-2 validation. Check the reported rules before distributing.');
      } else if (!imageHold && !layoutHold && !mathHold) {
        if (opts.checkPath) opts.checkPath(paths.pdf, 'verified PDF');
        publishNewFile(dest, paths.pdf);
        fs.unlinkSync(dest);
        artifact.path = paths.pdf;
      }
      artifacts.pdfua2 = {
        ...artifact, verification: evidence, ...(failure ? { verificationError: failure } : {}),
        reviewRequired, warnings, deliveryStatus: reviewRequired ? 'review-required' : 'complete-for-tested-scope',
      };
    }
  }

  if (requested.includes('before_after')) {
    const dest = paths.comparison;
    const v = artifacts.pdfua2?.verification;
    const ua2Summary = v && (v.status === 'unavailable'
      ? 'Independent verification unavailable. Review required.'
      : v.failedChecks + ' failed / ' + (v.passedChecks ?? 'unknown') + ' passed');
    const reportHtml = BeforeAfter.generateBeforeAfterHtml({
      title, originalText: opts.originalText, originalStatus: opts.originalStatus,
      originalFindings: opts.originalFindings, remediatedHtml: html,
      ua2Summary, badgeStatus: v?.status === 'passed' ? 'pass' : (v?.status === 'failed' ? 'fail' : 'unverified'),
    });
    write(dest, reportHtml);
    artifacts.before_after = { ...describeFile(dest), ...BeforeAfter.previewEvidence(opts) };
  }

  const outputs = Object.values(artifacts);
  for (const output of outputs) {
    output.deliveryStatus ||= 'generated';
    output.humanReviewRequired = true;
    if (imageHold || layoutHold || mathHold) {
      output.reviewRequired = true;
      output.deliveryStatus = 'review-required';
      output.warnings = [...new Set([...(output.warnings || []), ...[imageHold, layoutHold, mathHold].filter(Boolean).map(hold => hold.message)])];
    }
  }
  const warnings = [...new Set(outputs.flatMap((a) => a.warnings || []))];
  for (const skipped of skippedFormats) warnings.push('Skipped ' + skipped.format + ' (' + skipped.reason + ').');
  const reviewRequired = Boolean(skippedFormats.length || outputs.some((a) => a.reviewRequired));
  const manifest = {
    schema: 'alloflow.accessible_bundle.v1',
    sourceHtmlSha256: crypto.createHash('sha256').update(html).digest('hex'),
    generatedAt: new Date().toISOString(),
    title, lang, requestedFormats: requested, artifacts,
    ...(imageHold ? { imageReview: imageHold } : {}),
    ...(layoutHold ? { layoutReview: layoutHold } : {}),
    ...(mathHold ? { mathErrorReview: mathHold } : {}),
    warnings, reviewRequired, humanReviewRequired: true,
    deliveryStatus: reviewRequired ? 'review-required' : 'generated',
    ...(skippedFormats.length ? { skippedFormats } : {}),
  };
  const manifestPath = paths.manifest;
  write(manifestPath, JSON.stringify(manifest, null, 2));
  return { manifestPath, manifest };
}

module.exports = {
  htmlToPlainTextForBraille,
  fallbackTextToBrf,
  fallbackTextToBrfWithStats,
  injectLowVisionToolbar,
  buildLargePrintHtml,
  brailleEvidence,
  epubEvidence,
  exportAccessibleBundle,
};
