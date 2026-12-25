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
const ReviewCopySbs = require('./review_copy_side_by_side.cjs');
let UdlReaderBar = null;
try { UdlReaderBar = require('./remediation_udl_reader_bar.cjs'); } catch (_) { UdlReaderBar = null; }
let NodeExporters = null;
try { NodeExporters = require('./remediation_node_exporters.cjs'); } catch (_) { NodeExporters = null; }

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

function writeFileAtomic(destPath, data, encoding) {
  const abs = path.resolve(destPath);
  fs.mkdirSync(path.dirname(abs), { recursive: true });
  if (fs.existsSync(abs)) {
    const existing = fs.lstatSync(abs);
    if (existing.isSymbolicLink() || !existing.isFile()) {
      throw new Error('Refusing to overwrite symlink or non-regular file: ' + path.basename(abs));
    }
  }
  const tmp = `${abs}.${process.pid}-${crypto.randomBytes(6).toString('hex')}.tmp`;
  let renamed = false;
  try {
    if (Buffer.isBuffer(data)) {
      fs.writeFileSync(tmp, data, { flag: 'wx', mode: 0o600 });
    } else {
      fs.writeFileSync(tmp, String(data), { encoding: encoding || 'utf8', flag: 'wx', mode: 0o600 });
    }
    fs.renameSync(tmp, abs);
    renamed = true;
  } finally {
    if (!renamed) {
      try { fs.unlinkSync(tmp); } catch (_) {}
    }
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
    /\bdata-allo-(?:low-vision-bar|udl-bar|udl-mask|karaoke|nocost-qa|advisory-banner|review-chrome|review-banner|framing-banner)\b/i.test(attrs)
    || /\bid\s*=\s*(?:"allo-(?:lv-bar|udl-mask)"|'allo-(?:lv-bar|udl-mask)')/i.test(attrs)
    || /\bclass\s*=\s*(?:"[^"]*\b(?:allo-lv-bar|allo-udl-bar|allo-udl-mask|allo-karaoke|allo-translation-draft-banner|allo-advisory-banner|allo-qa-banner|allo-review-banner|allo-draft-banner)\b[^"]*"|'[^']*\b(?:allo-lv-bar|allo-udl-bar|allo-udl-mask|allo-karaoke|allo-translation-draft-banner|allo-advisory-banner|allo-qa-banner|allo-review-banner|allo-draft-banner)\b[^']*')/i.test(attrs)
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
  return stripAlloChromeBlocks(
    String(html || '').replace(/<(script|style|head|noscript|template)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, '')
  )
    // Preserve spoken math descriptions and informative image alt text before stripping tags
    .replace(/<math\b([^>]*)>[\s\S]*?<\/math>/gi, (_m, attrs) => {
      const spokenM = /\b(?:alttext|aria-label)\s*=\s*(?:"([^"]*)"|'([^']*)')/i.exec(attrs || '');
      const spoken = spokenM ? (spokenM[1] || spokenM[2] || '').trim() : '';
      return spoken ? ` [Math: ${spoken}] ` : ' ';
    })
    .replace(/<img\b([^>]*)>/gi, (_m, attrs) => {
      const altM = /\balt\s*=\s*(?:"([^"]*)"|'([^']*)')/i.exec(attrs || '');
      const alt = altM ? (altM[1] || altM[2] || '').trim() : '';
      return alt ? ` [Image: ${alt}] ` : ' ';
    })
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
  body.allo-theme-yob,body.allo-theme-yob :is(main,article,section,aside,header,footer,nav,.allo-lv-bar,table,thead,tbody,tfoot,tr,th,td,blockquote,pre,code,figure,figcaption,caption,input,select,textarea,button,.allo-lv-btn,.card,.callout,.page-shell,.doc-wrap,.container){background:#000!important;background-image:none!important;color:#ffea00!important;border-color:#ffea00!important}
  body.allo-theme-yob :is(a,h1,h2,h3,h4,h5,h6,p,li,span,strong,em,label,dt,dd,summary,svg){color:#ffea00!important}
  body.allo-theme-yob svg :is(path,circle,rect,line,polygon,polyline,ellipse):not([fill="none"]){fill:currentColor!important}
  body.allo-theme-yob svg :is(path,circle,rect,line,polygon,polyline,ellipse)[stroke]:not([stroke="none"]){stroke:currentColor!important}
  body.allo-theme-yob .allo-lv-btn[aria-pressed="true"]{background:#ffea00!important;color:#000!important;border-color:#ffea00!important}
  body.allo-theme-yob .allo-lv-btn:focus-visible,body.allo-theme-yob :is(a,button,input,select,textarea):focus-visible{outline:3px solid #ffea00!important;outline-offset:2px!important}
  body.allo-theme-yob a{text-decoration:underline!important}
  body.allo-theme-wob,body.allo-theme-wob :is(main,article,section,aside,header,footer,nav,.allo-lv-bar,table,thead,tbody,tfoot,tr,th,td,blockquote,pre,code,figure,figcaption,caption,input,select,textarea,button,.allo-lv-btn,.card,.callout,.page-shell,.doc-wrap,.container){background:#0b0f19!important;background-image:none!important;color:#fff!important;border-color:#94a3b8!important}
  body.allo-theme-wob :is(a,h1,h2,h3,h4,h5,h6,p,li,span,strong,em,label,dt,dd,summary,svg){color:#fff!important}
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
  html,body{font-family:"Atkinson Hyperlegible",Verdana,Arial,Helvetica,sans-serif!important;font-size:calc(${fontSizePt}pt * var(--allo-lv-scale, 1))!important;line-height:1.7!important;letter-spacing:0.02em!important;background:#ffffff!important;color:#000000!important;margin:0;padding:0;}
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

function injectLowVisionToolbar(html) {
  let out = String(html || '');
  // Never stack a second reading-controls <nav> when a low-vision or UDL toolbar is already present.
  if (out.includes('class="allo-lv-bar"') || out.includes('data-allo-low-vision-bar="1"') || out.includes('data-allo-udl-bar="1"')) return out;
  const bar = `<nav class="allo-lv-bar" data-allo-low-vision-bar="1" aria-label="Low-vision reading controls"><strong>Low-Vision Controls:</strong><span role="group" aria-label="Text size" style="display:inline-flex;flex-wrap:wrap;gap:0.35rem"><button type="button" class="allo-lv-btn" data-lv-size="1rem" data-lv-scale="1" aria-pressed="true">100%</button><button type="button" class="allo-lv-btn" data-lv-size="1.5rem" data-lv-scale="1.5" aria-pressed="false">150%</button><button type="button" class="allo-lv-btn" data-lv-size="2rem" data-lv-scale="2" aria-pressed="false">200% XL</button></span><span role="group" aria-label="Color theme" style="display:inline-flex;flex-wrap:wrap;gap:0.35rem"><button type="button" class="allo-lv-btn" data-lv-theme="std" aria-pressed="true">Standard</button><button type="button" class="allo-lv-btn" data-lv-theme="yob" aria-pressed="false">Yellow on Black</button><button type="button" class="allo-lv-btn" data-lv-theme="wob" aria-pressed="false">White on Black</button></span><span role="group" aria-label="Text spacing" style="display:inline-flex;flex-wrap:wrap;gap:0.35rem"><button type="button" class="allo-lv-btn" data-lv-wide="1" aria-pressed="false">Wide Spacing</button></span><span id="allo-lv-status" class="allo-lv-status" role="status" aria-live="polite"></span></nav>`;
  const script = `<script>(function(){var st=document.getElementById('allo-lv-status');function say(m){if(st)st.textContent=m;}document.querySelectorAll('[data-lv-size]').forEach(function(b){b.addEventListener('click',function(){document.documentElement.style.fontSize=b.dataset.lvSize;document.documentElement.style.setProperty('--allo-lv-scale',b.dataset.lvScale||'1');document.querySelectorAll('[data-lv-size]').forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false');});say('Text size set to '+b.textContent);});});document.querySelectorAll('[data-lv-theme]').forEach(function(b){b.addEventListener('click',function(){document.body.classList.remove('allo-theme-yob','allo-theme-wob');if(b.dataset.lvTheme!=='std')document.body.classList.add('allo-theme-'+b.dataset.lvTheme);document.querySelectorAll('[data-lv-theme]').forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false');});say('Color theme set to '+b.textContent);});});document.querySelectorAll('[data-lv-wide]').forEach(function(b){b.addEventListener('click',function(){var on=document.body.classList.toggle('allo-lv-wide');b.setAttribute('aria-pressed',on?'true':'false');say('Wide spacing '+(on?'enabled':'disabled'));});});})();</script>`;
  if (/<\/head>/i.test(out)) out = out.replace(/<\/head>/i, () => `<style>${LOW_VISION_TOOLBAR_CSS}</style></head>`);
  if (/<body\b[^>]*>/i.test(out)) out = out.replace(/(<body\b[^>]*>)/i, (_m, g1) => g1 + '\n' + bar);
  if (/<\/body>/i.test(out)) out = out.replace(/<\/body>/i, () => `${script}\n</body>`);
  return out;
}

async function exportAccessibleBundle(opts = {}) {
  const htmlPath = opts.htmlPath;
  if (!htmlPath || !fs.existsSync(htmlPath)) {
    throw new Error('exportAccessibleBundle requires an existing htmlPath.');
  }
  const html = readBoundedTextNoFollow(htmlPath);
  const outputDir = opts.outputDir || path.dirname(htmlPath);
  fs.mkdirSync(outputDir, { recursive: true });
  const rawStem = path.basename(String(opts.stem || path.basename(htmlPath, path.extname(htmlPath))));
  let stem = rawStem.replace(/[^a-zA-Z0-9._-]+/g, '_').replace(/^\.+/, '') || 'accessible_document';
  if (/^(?:CON|PRN|AUX|NUL|COM[1-9]|LPT[1-9])(?:\.|$)/i.test(stem)) {
    stem = '_' + stem;
  }
  const requested = Array.isArray(opts.formats) && opts.formats.length
    ? opts.formats.map((f) => String(f).toLowerCase())
    : ['html', 'pdfua2', 'brf', 'epub', 'before_after'];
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
    const dest = path.join(outputDir, `${stem}.html`);
    const useUdlBar = Boolean(opts.includeUdlReaderBar && UdlReaderBar && typeof UdlReaderBar.injectUdlReaderToolbar === 'function');
    const outHtml = useUdlBar
      ? UdlReaderBar.injectUdlReaderToolbar(html)
      : (opts.includeLowVisionToolbar ? injectLowVisionToolbar(html) : html);
    const resolvedDest = path.resolve(dest);
    const resolvedSrc = path.resolve(htmlPath);
    const isSamePath = process.platform === 'win32'
      ? resolvedDest.toLowerCase() === resolvedSrc.toLowerCase()
      : resolvedDest === resolvedSrc;
    if (useUdlBar || opts.includeLowVisionToolbar || !isSamePath) {
      writeFileAtomic(dest, outHtml, 'utf8');
    }
    artifacts.html = {
      path: dest,
      bytes: fs.statSync(dest).size,
      sha256: sha256File(dest),
      lowVisionToolbar: !useUdlBar && Boolean(opts.includeLowVisionToolbar),
      ...(useUdlBar ? { udlReaderBar: true } : {}),
    };
  }

  if (requested.includes('review_copy') || opts.includeReviewCopy === true) {
    const dest = path.join(outputDir, opts.reviewCopyFilename || '04_HUMAN_REVIEW_COPY_UNSIGNED.html');
    const sourcePdfHref = opts.originalPdfHref
      || (opts.sourcePdfPath ? path.relative(outputDir, opts.sourcePdfPath).replace(/\\/g, '/') : '');
    const upgraded = ReviewCopySbs.upgradeUnsignedReviewCopyHtml(html, {
      originalPdfHref: sourcePdfHref,
      baseName: stem,
      origTitle: title,
    });
    writeFileAtomic(dest, upgraded.html, 'utf8');
    artifacts.review_copy = {
      path: dest,
      bytes: fs.statSync(dest).size,
      sha256: sha256File(dest),
      editable: true,
      sideBySidePdf: upgraded.hasSideBySidePdf,
    };
  }

  if (requested.includes('large_print')) {
    const dest = path.join(outputDir, `${stem}_large_print.html`);
    const fontSizePt = Math.max(16, Math.min(28, Number(opts.largePrintFontPt) || 18));
    const useUdlBar = Boolean(opts.includeUdlReaderBar && UdlReaderBar && typeof UdlReaderBar.injectUdlReaderToolbar === 'function');
    const lpHtml = buildLargePrintHtml(html, {
      fontSizePt,
      includeUdlReaderBar: useUdlBar,
      includeLowVisionToolbar: !useUdlBar && Boolean(opts.includeLowVisionToolbar),
    });
    writeFileAtomic(dest, lpHtml, 'utf8');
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
    const dest = path.join(outputDir, `${stem}.brf`);
    let brfMeta = { standard: 'UEB-Grade-1', engine: 'fallback-nabcc', droppedCharacters: 0, reviewRequired: true };
    if (typeof opts.brfEncoder === 'function') {
      const brfText = await opts.brfEncoder(html, { title, lang });
      writeFileAtomic(dest, brfText, 'utf8');
      brfMeta.engine = 'custom';
    } else if (canUseNodeExporters) {
      const fast = await NodeExporters.exportAltFormatNode({ html, title, format: 'brf', assetsRoot: opts.assetsRoot });
      if (fast && fast.supported && fast.b64) {
        writeFileAtomic(dest, Buffer.from(fast.b64, 'base64'));
        brfMeta = {
          standard: 'UEB-Grade-1',
          engine: 'alloflow-node-exporters',
          droppedCharacters: Number(fast.droppedCharacters) || 0,
          reviewRequired: Boolean(fast.reviewRequired || (Number(fast.droppedCharacters) || 0) > 0),
          warnings: Array.isArray(fast.warnings) ? fast.warnings : [],
        };
      } else {
        const fb = fallbackTextToBrfWithStats(htmlToPlainTextForBraille(html));
        writeFileAtomic(dest, fb.brf, 'utf8');
        brfMeta.droppedCharacters = fb.droppedCharacters;
        brfMeta.droppedSample = fb.droppedSample;
        brfMeta.diacriticsSimplified = fb.diacriticsSimplified;
        brfMeta.warnings = [];
        if (fb.droppedCharacters > 0) {
          brfMeta.reviewRequired = true;
          brfMeta.warnings.push('Fallback Grade 1 NABCC Braille dropped ' + fb.droppedCharacters + ' unsupported character(s) (sample: ' + fb.droppedSample.join(' ') + '). Human braille review required.');
        }
        if (fb.diacriticsSimplified > 0) {
          brfMeta.reviewRequired = true;
          brfMeta.warnings.push('Fallback Grade 1 ASCII BRF simplified ' + fb.diacriticsSimplified + ' Latin diacritic mark(s) to base letters; verify accented words with a braille transcriber.');
        }
        brfMeta.warnings.push('Fallback NABCC encoder outputs uncontracted UEB Grade 1 only (no Grade 2 contractions, Nemeth math, or table formatting); human braille review required.');
      }
    } else {
      const fb = fallbackTextToBrfWithStats(htmlToPlainTextForBraille(html));
      writeFileAtomic(dest, fb.brf, 'utf8');
      brfMeta.droppedCharacters = fb.droppedCharacters;
      brfMeta.droppedSample = fb.droppedSample;
      brfMeta.diacriticsSimplified = fb.diacriticsSimplified;
      brfMeta.warnings = [];
      if (fb.droppedCharacters > 0) {
        brfMeta.reviewRequired = true;
        brfMeta.warnings.push('Fallback Grade 1 NABCC Braille dropped ' + fb.droppedCharacters + ' unsupported character(s) (sample: ' + fb.droppedSample.join(' ') + '). Human braille review required.');
      }
      if (fb.diacriticsSimplified > 0) {
        brfMeta.reviewRequired = true;
        brfMeta.warnings.push('Fallback Grade 1 ASCII BRF simplified ' + fb.diacriticsSimplified + ' Latin diacritic mark(s) to base letters; verify accented words with a braille transcriber.');
      }
      brfMeta.warnings.push('Fallback NABCC encoder outputs uncontracted UEB Grade 1 only (no Grade 2 contractions, Nemeth math, or table formatting); human braille review required.');
    }
    artifacts.brf = Object.assign({ path: dest, bytes: fs.statSync(dest).size, sha256: sha256File(dest) }, brfMeta);
  }

  if (requested.includes('epub')) {
    const dest = path.join(outputDir, `${stem}.epub`);
    if (typeof opts.epubBuilder === 'function') {
      const epubBytes = await opts.epubBuilder(html, { title, lang, dest });
      if (Buffer.isBuffer(epubBytes)) writeFileAtomic(dest, epubBytes);
      if (fs.existsSync(dest)) {
        artifacts.epub = { path: dest, bytes: fs.statSync(dest).size, sha256: sha256File(dest) };
      }
    } else if (canUseNodeExporters) {
      const fast = await NodeExporters.exportAltFormatNode({ html, title, format: 'epub', assetsRoot: opts.assetsRoot });
      if (fast && fast.supported && fast.b64) {
        writeFileAtomic(dest, Buffer.from(fast.b64, 'base64'));
        artifacts.epub = {
          path: dest,
          bytes: fs.statSync(dest).size,
          sha256: sha256File(dest),
          valid: fast.valid,
          selfChecked: fast.selfChecked,
        };
      } else {
        skippedFormats.push({ format: 'epub', reason: 'epubBuilder_unavailable' });
      }
    } else {
      skippedFormats.push({ format: 'epub', reason: 'epubBuilder_unavailable' });
    }
  }

  if (requested.includes('pdfua2')) {
    if (typeof opts.pdfRenderer === 'function') {
      const dest = path.join(outputDir, `${stem}_UA2.pdf`);
      const pdfRes = await opts.pdfRenderer(html, { title, lang, dest });
      if (pdfRes && Buffer.isBuffer(pdfRes.bytes)) writeFileAtomic(dest, pdfRes.bytes);
      if (fs.existsSync(dest)) {
        artifacts.pdfua2 = {
          path: dest,
          bytes: fs.statSync(dest).size,
          sha256: sha256File(dest),
          verification: pdfRes && pdfRes.verification ? pdfRes.verification : null,
        };
      }
    } else {
      skippedFormats.push({ format: 'pdfua2', reason: 'pdfRenderer_unavailable' });
    }
  }

  if (requested.includes('before_after')) {
    const dest = path.join(outputDir, `${stem}_before_after.html`);
    const v = artifacts.pdfua2 && artifacts.pdfua2.verification;
    const hasFailNum = Boolean(v && typeof v.failedChecks === 'number' && Number.isFinite(v.failedChecks) && v.failedChecks >= 0);
    const hasPassNum = Boolean(v && typeof v.passedChecks === 'number' && Number.isFinite(v.passedChecks) && v.passedChecks >= 0);
    let ua2Summary = null;
    let badgeStatus = 'unverified';
    if (hasFailNum) {
      ua2Summary = `${v.failedChecks} failed / ${hasPassNum ? v.passedChecks : 'unknown'} passed`;
      badgeStatus = v.failedChecks > 0 ? 'fail' : (hasPassNum && v.passedChecks > 0 ? 'pass' : 'unverified');
    } else if (v) {
      ua2Summary = 'PDF/UA-2 check unavailable — manual review required';
    }
    const reportHtml = BeforeAfter.generateBeforeAfterHtml({
      title,
      originalText: opts.originalText || '',
      originalFindings: opts.originalFindings || [],
      remediatedHtml: html,
      ua2Summary,
      badgeStatus,
    });
    writeFileAtomic(dest, reportHtml, 'utf8');
    artifacts.before_after = { path: dest, bytes: fs.statSync(dest).size, sha256: sha256File(dest) };
  }

  const manifest = {
    schema: 'alloflow.accessible_bundle.v1',
    generatedAt: new Date().toISOString(),
    title,
    lang,
    requestedFormats: requested,
    artifacts,
    ...(skippedFormats.length ? { skippedFormats } : {}),
  };
  const manifestPath = path.join(outputDir, `${stem}_bundle_manifest.json`);
  writeFileAtomic(manifestPath, JSON.stringify(manifest, null, 2), 'utf8');
  return { manifestPath, manifest };
}

module.exports = {
  htmlToPlainTextForBraille,
  fallbackTextToBrf,
  fallbackTextToBrfWithStats,
  injectLowVisionToolbar,
  buildLargePrintHtml,
  exportAccessibleBundle,
};
