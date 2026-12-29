'use strict';

/**
 * Offline Chromium-backed tagged PDF renderer and PDF/UA-1 post-processor
 * for the AlloFlow MCP driver.
 *
 * Uses only Node built-ins (zlib) plus an already-launched Playwright Chromium
 * browser instance. Renders sanitized HTML in a JavaScript-disabled,
 * service-worker-blocked, deny-all network context via Chromium's native
 * HarfBuzz + ICU BiDi + Skia tagged PDF engine, then applies a classic
 * incremental PDF/UA-1 finalization update in memory.
 */

const zlib = require('zlib');
const crypto = require('crypto');

const MAX_HTML_BYTES = 24 * 1024 * 1024;
const MAX_MATHML_FRAGMENTS = 128;
const MAX_MATHML_FRAGMENT_BYTES = 128 * 1024;
const MAX_MATHML_TOTAL_BYTES = 2 * 1024 * 1024;
const MATHML_XMLNS = 'http://www.w3.org/1998/Math/MathML';
const MATHML_SENTINEL_PREFIX = '__ALLOFLOW_MATHML_AF_';

const PAINTING_OPS = new Set([
  'f', 'F', 'f*', 'B', 'B*', 'b', 'b*', 'S', 's',
  'Tj', 'TJ', '"', "'", 'Do', 'sh', 'EI',
]);

const NON_STANDARD_ROLES = Object.freeze({
  Em: 'Span',
  Strong: 'Span',
  Aside: 'Sect',
  Sub: 'Span',
  Title: 'H1',
  FENote: 'Note',
});

function isRtlLanguage(languageNameOrCode) {
  if (!languageNameOrCode) return false;
  const s = String(languageNameOrCode).trim().toLowerCase();
  if (!s) return false;
  const code = s.split(/[-_]/)[0];
  const rtlCodes = new Set(['ar', 'arc', 'he', 'iw', 'fa', 'prs', 'ur', 'ps', 'ku', 'ckb', 'sd', 'ug', 'yi', 'dv', 'syr', 'nqo']);
  if (rtlCodes.has(s) || rtlCodes.has(code)) return true;
  const rtlNames = new Set([
    'arabic', 'hebrew', 'persian', 'farsi', 'dari', 'urdu', 'kurdish', 'sorani',
    'pashto', 'pushto', 'yiddish', 'sindhi', 'uyghur', 'uighur', 'divehi', 'dhivehi',
    'maldivian', 'aramaic', 'syriac',
  ]);
  return s.split(/[^a-z]+/).some((tok) => tok && rtlNames.has(tok));
}

function xmlEscape(value) {
  return String(value || '')
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '')
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&apos;');
}

function decodeEntities(text) {
  return String(text || '')
    .replace(/&#x([0-9a-f]+);/gi, (_m, hex) => {
      const cp = parseInt(hex, 16);
      if (!Number.isFinite(cp) || cp <= 0 || cp > 0x10FFFF || (cp >= 0xD800 && cp <= 0xDFFF)) return '';
      return String.fromCodePoint(cp);
    })
    .replace(/&#(\d+);/g, (_m, dec) => {
      const cp = parseInt(dec, 10);
      if (!Number.isFinite(cp) || cp <= 0 || cp > 0x10FFFF || (cp >= 0xD800 && cp <= 0xDFFF)) return '';
      return String.fromCodePoint(cp);
    })
    .replace(/&nbsp;/gi, ' ')
    .replace(/&lt;/g, '<').replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"').replace(/&apos;/g, "'")
    .replace(/&amp;/g, '&')
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function pdfTextString(value) {
  const buf = Buffer.from('\uFEFF' + String(value), 'utf16le');
  buf.swap16(); // utf16le -> utf16be
  return '<' + buf.toString('hex').toUpperCase() + '>';
}

function extractHtmlTitle(html) {
  const src = String(html || '');
  const headMatch = /<head\b[^>]*>([\s\S]*?)<\/head>/i.exec(src);
  if (headMatch) {
    const cleanHead = headMatch[1]
      .replace(/<!--[\s\S]*?-->/g, '')
      .replace(/<(script|style|template)\b[^>]*>[\s\S]*?<\/\1>/gi, '');
    const titleInHead = /<title\b[^>]*>([\s\S]*?)<\/title>/i.exec(cleanHead);
    if (titleInHead) {
      const t = decodeEntities(titleInHead[1]);
      if (t) return t;
    }
  }
  // Fallback for fragments without <head>: never let an inline <svg><title> or comment hijack PDF /Title.
  const scrubbed = src
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<(svg|script|style|template)\b[^>]*>[\s\S]*?<\/\1>/gi, '');
  const match = /<title\b[^>]*>([\s\S]*?)<\/title>/i.exec(scrubbed);
  if (!match) return '';
  return decodeEntities(match[1]);
}

function extractHtmlLang(html) {
  const htmlOpen = /<html\b([^>]*)>/i.exec(String(html || ''));
  if (!htmlOpen) return '';
  const match = /(?:^|\s)lang\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i.exec(htmlOpen[1] || '');
  const raw = match ? (match[1] !== undefined ? match[1] : (match[2] !== undefined ? match[2] : (match[3] || ''))) : '';
  const cleaned = raw.trim();
  return /^[a-z]{2,3}(?:-[a-z0-9]{1,8})*$/i.test(cleaned) ? cleaned : '';
}

function extractAnchorTexts(html) {
  const src = String(html || '');
  const map = new Map();
  const resolveLabelByIds = (idList) => {
    const parts = [];
    for (const rawId of String(idList || '').trim().split(/\s+/)) {
      if (!rawId) continue;
      const escId = rawId.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const re = new RegExp(`<([a-zA-Z][a-zA-Z0-9:-]*)\\b[^>]*\\bid\\s*=\\s*(?:"${escId}"|'${escId}'|${escId}(?=[\\s>/]))[^>]*>([\\s\\S]*?)<\\/\\1>`, 'i');
      const hit = re.exec(src);
      if (hit) {
        const txt = decodeEntities(hit[2].replace(/<(style|script|svg)\b[^>]*>[\s\S]*?<\/\1>/gi, '').replace(/<[^>]+>/g, ''));
        if (txt) parts.push(txt);
      }
    }
    return parts.join(' ').trim();
  };
  const anchorPattern = /<a(\s[^>]*?)>([\s\S]*?)<\/a>/gi;
  let match;
  while ((match = anchorPattern.exec(src)) !== null) {
    const attrs = match[1] || '';
    const inner = match[2] || '';
    const hrefMatch = /\bhref\s*=\s*(?:"([^"]*)"|'([^']*)')/i.exec(attrs);
    if (!hrefMatch) continue;
    const rawHref = hrefMatch[1] !== undefined ? hrefMatch[1] : hrefMatch[2];
    const href = decodeEntities(rawHref);
    if (!href || map.has(href)) continue;
    const labelledByMatch = /\baria-labelledby\s*=\s*(?:"([^"]*\S[^"]*)"|'([^']*\S[^']*)')/i.exec(attrs);
    let text = labelledByMatch ? resolveLabelByIds(labelledByMatch[1] || labelledByMatch[2]) : '';
    if (!text) {
      const ariaLabelMatch = /\baria-label\s*=\s*(?:"([^"]*\S[^"]*)"|'([^']*\S[^']*)')/i.exec(attrs);
      if (ariaLabelMatch) text = decodeEntities(ariaLabelMatch[1] || ariaLabelMatch[2]);
    }
    if (!text) {
      text = decodeEntities(
        inner
          .replace(/<(style|script|svg)\b[^>]*>[\s\S]*?<\/\1>/gi, '')
          .replace(/<[^>]+>/g, '')
      );
    }
    if (!text) {
      const imgAlt = /<img\b[^>]*\balt\s*=\s*(?:"([^"]*\S[^"]*)"|'([^']*\S[^']*)')/i.exec(inner);
      if (imgAlt) text = decodeEntities(imgAlt[1] || imgAlt[2]);
    }
    if (!text) {
      const svgAria = /<svg\b[^>]*\baria-label\s*=\s*(?:"([^"]*\S[^"]*)"|'([^']*\S[^']*)')/i.exec(inner);
      const svgTitle = !svgAria && /<svg\b[\s\S]*?<title\b[^>]*>([^<]*\S[^<]*)<\/title>/i.exec(inner);
      if (svgAria) text = decodeEntities(svgAria[1] || svgAria[2]);
      else if (svgTitle) text = decodeEntities(svgTitle[1]);
    }
    if (!text) {
      const titleMatch = /\btitle\s*=\s*(?:"([^"]*\S[^"]*)"|'([^']*\S[^']*)')/i.exec(attrs);
      if (titleMatch) text = decodeEntities(titleMatch[1] || titleMatch[2]);
    }
    if (text) map.set(href, text);
  }
  return map;
}

function findHtmlTagClose(src, startIdx) {
  let quote = null;
  for (let i = startIdx; i < src.length; i += 1) {
    const ch = src[i];
    if (quote) {
      if (ch === quote) quote = null;
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
    } else if (ch === '>') {
      return i;
    }
  }
  return -1;
}

/**
 * Scan top-level <math ...>...</math> elements in exact document order while
 * skipping comments, <script>, and <style>, and properly tracking nested <math>.
 */
function scanTopLevelMathElements(html) {
  const src = String(html || '');
  const results = [];
  let i = 0;
  const len = src.length;

  while (i < len) {
    const lt = src.indexOf('<', i);
    if (lt < 0) break;

    if (src.startsWith('<!--', lt)) {
      const endComment = src.indexOf('-->', lt + 4);
      i = endComment < 0 ? len : endComment + 3;
      continue;
    }

    const skipBlock = /^<(script|style|template)(?=[\s>/])/i.exec(src.slice(lt, lt + 16));
    if (skipBlock) {
      const tagClose = findHtmlTagClose(src, lt + 1 + skipBlock[1].length);
      if (tagClose < 0) break;
      const closeRe = new RegExp(`</${skipBlock[1]}\\s*>`, 'ig');
      closeRe.lastIndex = tagClose + 1;
      const cm = closeRe.exec(src);
      i = cm ? closeRe.lastIndex : len;
      continue;
    }

    if (/^<math(?=[\s>/])/i.test(src.slice(lt, lt + 7))) {
      const openEnd = findHtmlTagClose(src, lt + 5);
      if (openEnd < 0) break;
      const isSelfClosing = /\/\s*$/.test(src.slice(lt + 5, openEnd));
      if (isSelfClosing) {
        i = openEnd + 1;
        continue;
      }

      let depth = 1;
      let cursor = openEnd + 1;
      let closeEnd = -1;
      while (cursor < len && depth > 0) {
        const nextLt = src.indexOf('<', cursor);
        if (nextLt < 0) break;
        if (src.startsWith('<!--', nextLt)) {
          const ec = src.indexOf('-->', nextLt + 4);
          cursor = ec < 0 ? len : ec + 3;
          continue;
        }
        if (/^<\/math\s*>/i.test(src.slice(nextLt, nextLt + 16))) {
          const gt = src.indexOf('>', nextLt + 6);
          if (gt < 0) break;
          depth -= 1;
          cursor = gt + 1;
          if (depth === 0) {
            closeEnd = cursor;
            break;
          }
          continue;
        }
        if (/^<math(?=[\s>/])/i.test(src.slice(nextLt, nextLt + 7))) {
          const gt = findHtmlTagClose(src, nextLt + 5);
          if (gt < 0) break;
          if (!/\/\s*$/.test(src.slice(nextLt + 5, gt))) depth += 1;
          cursor = gt + 1;
          continue;
        }
        cursor = nextLt + 1;
      }

      if (closeEnd > openEnd) {
        results.push({
          start: lt,
          openTagEnd: openEnd + 1,
          end: closeEnd,
          raw: src.slice(lt, closeEnd),
        });
        i = closeEnd;
        continue;
      }
      i = openEnd + 1;
      continue;
    }

    i = lt + 1;
  }

  return results;
}

/**
 * Validate and normalize a single <math>...</math> XML fragment for PDF/UA-2
 * Associated Files (/AF, application/mathml+xml). Rejects active markup,
 * event handlers, DTD/ENTITY declarations, and oversized fragments.
 */
function sanitizeMathMlFragment(rawFragment) {
  if (typeof rawFragment !== 'string') return null;
  let xml = rawFragment.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '').trim();
  if (!xml) return null;
  if (!/^<math(?=[\s>])/i.test(xml) || !/<\/math\s*>$/i.test(xml)) return null;

  const openEnd = findHtmlTagClose(xml, 5);
  if (openEnd < 0) return null;
  const closeMatch = /<\/math\s*>$/i.exec(xml);
  if (!closeMatch || closeMatch.index <= openEnd) return null;
  const inner = xml.slice(openEnd + 1, closeMatch.index);
  if (!inner.trim()) return null;

  // Reject dangerous embedded elements, XML PIs, DTD/ENTITY declarations, and
  // broken MathML/Temml/KaTeX error nodes (<merror>, .temml-error, ParseError:).
  if (/<(?:script|iframe|object|embed|applet|base|meta|link|form|merror)\b/i.test(xml)) return null;
  if (/<!(?:DOCTYPE|ENTITY)\b/i.test(xml)) return null;
  if (/<\?[\s\S]*?\?>/.test(xml)) return null;
  if (/\bclass\s*=\s*(?:"[^"]*\b(?:temml-error|katex-error|mjx-merror)\b[^"]*"|'[^']*\b(?:temml-error|katex-error|mjx-merror)\b[^']*')/i.test(xml)) return null;
  if (/\b(?:ParseError|KaTeX parse error|Temml parse error)\s*:/i.test(xml)) return null;

  // Inspect tag attributes only for event handlers and active URL schemes
  // so mathematical prose in <mtext> (e.g. "one = 1") is never false-positived.
  let pos = 0;
  while (pos < xml.length) {
    const lt = xml.indexOf('<', pos);
    if (lt < 0) break;
    if (xml.startsWith('<!--', lt)) {
      const ec = xml.indexOf('-->', lt + 4);
      pos = ec < 0 ? xml.length : ec + 3;
      continue;
    }
    const gt = findHtmlTagClose(xml, lt + 1);
    if (gt < 0) return null;
    const tagContent = xml.slice(lt + 1, gt);
    if (!tagContent.startsWith('/')) {
      const nameEnd = tagContent.search(/[\s/]/);
      const tagAttrs = nameEnd >= 0 ? tagContent.slice(nameEnd) : '';
      if (tagAttrs) {
        if (/(?:^|[\s/])on[a-z]+\s*=/i.test(tagAttrs)) return null;
        if (/(?:javascript|vbscript)\s*:/i.test(tagAttrs)) return null;
        if (/data\s*:\s*(?:text\/html|image\/svg\+xml)/i.test(tagAttrs)) return null;
      }
    }
    pos = gt + 1;
  }

  // Normalize root <math ...>...</math> casing and ensure standard MathML xmlns.
  let rootAttrs = xml.slice(5, openEnd);
  if (/\bxmlns\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/i.test(rootAttrs)) {
    rootAttrs = rootAttrs.replace(/\bxmlns\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/i, `xmlns="${MATHML_XMLNS}"`);
  } else {
    rootAttrs = ` xmlns="${MATHML_XMLNS}"` + rootAttrs;
  }
  xml = `<math${rootAttrs}>${inner}</math>`;

  if (Buffer.byteLength(xml, 'utf8') > MAX_MATHML_FRAGMENT_BYTES) return null;
  return xml;
}

/**
 * Extract valid, sanitized Presentation/Content MathML <math>...</math> fragments
 * from an HTML document in exact document order with strict count and size caps.
 */
function extractMathMlFragmentsFromHtml(html) {
  const spans = scanTopLevelMathElements(html);
  const fragments = [];
  let totalBytes = 0;
  for (const span of spans) {
    if (fragments.length >= MAX_MATHML_FRAGMENTS) break;
    const cleaned = sanitizeMathMlFragment(span.raw);
    if (!cleaned) continue;
    const byteLen = Buffer.byteLength(cleaned, 'utf8');
    if (totalBytes + byteLen > MAX_MATHML_TOTAL_BYTES) break;
    fragments.push(cleaned);
    totalBytes += byteLen;
  }
  return fragments;
}

function isErrorMathMlFragment(rawFragment) {
  if (typeof rawFragment !== 'string') return false;
  return /<merror\b/i.test(rawFragment)
    || /\bclass\s*=\s*(?:"[^"]*\b(?:temml-error|katex-error|mjx-merror)\b[^"]*"|'[^']*\b(?:temml-error|katex-error|mjx-merror)\b[^']*')/i.test(rawFragment)
    || /\b(?:ParseError|KaTeX parse error|Temml parse error)\s*:/i.test(rawFragment);
}

/**
 * Returns true when a <math> fragment wraps only a trivial plain number, currency,
 * or percentage (e.g., <math><mn>8</mn></math>, <math><mrow><mn>100</mn><mi>%</mi></mrow></math>,
 * <math><mn>6,800</mn></math>) with no mathematical structure (fractions, roots, scripts,
 * matrices, operators between terms, or variables). Used to avoid polluting PDF/UA-2
 * with unnecessary /Formula /AF MathML blobs for plain prose numbers.
 */
function isTrivialPlainNumberMathMl(rawFragment) {
  if (typeof rawFragment !== 'string' || !/<math\b/i.test(rawFragment)) return false;
  if (isErrorMathMlFragment(rawFragment)) return false;
  const cleaned = rawFragment
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<annotation(?:-xml)?\b[^>]*>[\s\S]*?<\/annotation(?:-xml)?\s*>/gi, '');
  // Any structural MathML element indicates real math, never a trivial scalar.
  if (/<(?:mfrac|msqrt|mroot|msup|msub|msubsup|munder|mover|munderover|mtable|mtr|mtd|mmultiscripts|mfenced|menclose|mstack|mlongdiv)\b/i.test(cleaned)) {
    return false;
  }
  const visible = decodeEntities(cleaned.replace(/<[^>]+>/g, ' '))
    .replace(/\u2212/g, '-')
    .replace(/\s+/g, ' ')
    .trim();
  if (!visible) return false;
  return /^[+-]?\s*(?:[$€£¥]\s*)?\d[\d,]*(?:\.\d+)?\s*%?$/.test(visible);
}

function extractMathMlAltText(mathXml, index) {
  const openEnd = findHtmlTagClose(String(mathXml || ''), 5);
  const attrs = openEnd > 5 ? String(mathXml).slice(5, openEnd) : '';
  const ariaMatch = /\baria-label\s*=\s*(?:"([^"]*)"|'([^']*)')/i.exec(attrs);
  const altMatch = /\balttext\s*=\s*(?:"([^"]*)"|'([^']*)')/i.exec(attrs);
  const rawLabel = ariaMatch
    ? (ariaMatch[1] !== undefined ? ariaMatch[1] : ariaMatch[2])
    : (altMatch ? (altMatch[1] !== undefined ? altMatch[1] : altMatch[2]) : '');
  const decodedLabel = decodeEntities(rawLabel);
  if (decodedLabel && !/\b(?:ParseError|KaTeX parse error|Temml parse error)\s*:/i.test(decodedLabel)) return decodedLabel.slice(0, 240);
  const textContent = decodeEntities(
    String(mathXml || '')
      .replace(/<annotation(?:-xml)?\b[^>]*>[\s\S]*?<\/annotation(?:-xml)?>/gi, ' ')
      .replace(/<[^>]+>/g, ' '),
  );
  if (textContent && !/\b(?:ParseError|KaTeX parse error|Temml parse error)\s*:/i.test(textContent)) return textContent.slice(0, 240);
  return `Formula ${index + 1}`;
}

/**
 * Transiently annotate valid <math> opening tags with role="img" and a deterministic
 * sentinel aria-label so Chromium emits a dedicated StructElem per equation without
 * altering MathML visual layout. finalizeTaggedPdfBytes upgrades each sentinel node
 * to /S /Formula, restores the clean /Alt text, and attaches /AF [filespecRef].
 */
function countNonMathErrorSpans(html) {
  const src = String(html || '').replace(/<math\b[^>]*>[\s\S]*?<\/math\s*>/gi, ' ');
  const m = src.match(/<[^>]*\bclass\s*=\s*(?:"[^"]*\b(?:temml-error|katex-error|mjx-merror)\b[^"]*"|'[^']*\b(?:temml-error|katex-error|mjx-merror)\b[^']*')[^>]*>/gi);
  return m ? m.length : 0;
}

function instrumentMathMlForChromiumPdf(html) {
  const src = String(html || '');
  const spans = scanTopLevelMathElements(src);
  const nonMathErrors = countNonMathErrorSpans(src);
  if (!spans.length) return { html: src, fragments: [], rejectedErrorMathCount: nonMathErrors, skippedTrivialMathCount: 0 };

  const sentinelPrefix = `${MATHML_SENTINEL_PREFIX}${crypto.randomBytes(8).toString('hex')}_`;
  const fragments = [];
  const edits = [];
  let totalBytes = 0;
  let rejectedErrorMathCount = nonMathErrors;
  let skippedTrivialMathCount = 0;
  for (const span of spans) {
    if (isErrorMathMlFragment(span.raw)) {
      rejectedErrorMathCount += 1;
      continue;
    }
    if (isTrivialPlainNumberMathMl(span.raw)) {
      skippedTrivialMathCount += 1;
      continue;
    }
    if (fragments.length >= MAX_MATHML_FRAGMENTS) break;
    const cleaned = sanitizeMathMlFragment(span.raw);
    if (!cleaned) continue;
    const byteLen = Buffer.byteLength(cleaned, 'utf8');
    if (totalBytes + byteLen > MAX_MATHML_TOTAL_BYTES) break;
    const idx = fragments.length;
    fragments.push(cleaned);
    totalBytes += byteLen;

    const altText = extractMathMlAltText(cleaned, idx);
    const openTag = src.slice(span.start, span.openTagEnd);
    let attrs = openTag.slice(5, -1);
    attrs = attrs
      .replace(/\s+\brole\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
      .replace(/\s+\baria-label\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '');
    const sentinel = `${sentinelPrefix}${idx}__|${altText}`;
    const replacementOpen = `<math${attrs} role="img" aria-label="${xmlEscape(sentinel)}">`;
    edits.push({ start: span.start, end: span.openTagEnd, text: replacementOpen });
  }

  if (!edits.length) return { html: src, fragments: [], sentinelPrefix, rejectedErrorMathCount, skippedTrivialMathCount };
  let out = '';
  let last = 0;
  for (const edit of edits) {
    out += src.slice(last, edit.start) + edit.text;
    last = edit.end;
  }
  out += src.slice(last);
  return { html: out, fragments, sentinelPrefix, rejectedErrorMathCount, skippedTrivialMathCount };
}

function decodePdfLiteralString(rawInner) {
  let out = '';
  for (let i = 0; i < rawInner.length; i += 1) {
    const ch = rawInner[i];
    if (ch !== '\\') {
      out += ch;
      continue;
    }
    if (i + 1 >= rawInner.length) break;
    const next = rawInner[++i];
    if (next === 'n') out += '\n';
    else if (next === 'r') out += '\r';
    else if (next === 't') out += '\t';
    else if (next === 'b') out += '\b';
    else if (next === 'f') out += '\f';
    else if (next === '\r') {
      if (rawInner[i + 1] === '\n') i += 1;
    } else if (next === '\n') {
      // line continuation
    } else if (/[0-7]/.test(next)) {
      let oct = next;
      if (i + 1 < rawInner.length && /[0-7]/.test(rawInner[i + 1])) oct += rawInner[++i];
      if (i + 1 < rawInner.length && /[0-7]/.test(rawInner[i + 1])) oct += rawInner[++i];
      out += String.fromCharCode(parseInt(oct, 8) & 0xff);
    } else {
      out += next;
    }
  }
  return out;
}

function decodePdfHexString(hexInner) {
  const clean = String(hexInner || '').replace(/\s+/g, '');
  const padded = clean.length % 2 === 1 ? clean + '0' : clean;
  const buf = Buffer.from(padded, 'hex');
  if (buf.length >= 2 && buf[0] === 0xfe && buf[1] === 0xff) {
    const payload = Buffer.from(buf.subarray(2));
    if (payload.length % 2 === 1) return payload.toString('latin1');
    payload.swap16();
    return payload.toString('utf16le');
  }
  return buf.toString('latin1');
}

function findPdfStringValueAfter(body, keyRegex) {
  const km = keyRegex.exec(body);
  if (!km) return null;
  let pos = km.index + km[0].length;
  while (pos < body.length && /\s/.test(body[pos])) pos += 1;
  if (pos >= body.length) return null;

  if (body[pos] === '<' && body[pos + 1] !== '<') {
    const close = body.indexOf('>', pos + 1);
    if (close < 0) return null;
    return {
      keyStart: km.index,
      start: pos,
      end: close + 1,
      decoded: decodePdfHexString(body.slice(pos + 1, close)),
    };
  }
  if (body[pos] === '(') {
    let depth = 1;
    let i = pos + 1;
    while (i < body.length && depth > 0) {
      if (body[i] === '\\') {
        i += 2;
        continue;
      }
      if (body[i] === '(') depth += 1;
      else if (body[i] === ')') depth -= 1;
      i += 1;
    }
    if (depth !== 0) return null;
    return {
      keyStart: km.index,
      start: pos,
      end: i,
      decoded: decodePdfLiteralString(body.slice(pos + 1, i - 1)),
    };
  }
  return null;
}

function attachAfRefToDictBody(dictBody, refStr) {
  if (/\/AF\s*\[/.test(dictBody)) {
    return dictBody.replace(/\/AF\s*\[([^\]]*)\]/, (_m, inner) => {
      const trimmed = inner.trim();
      return trimmed ? `/AF [${trimmed} ${refStr}]` : `/AF [${refStr}]`;
    });
  }
  if (/\/Type\s*\/StructElem\b/.test(dictBody)) {
    return dictBody.replace(/\/Type\s*\/StructElem\b/, (m) => `${m}\n/AF [${refStr}]`);
  }
  return dictBody.replace(/<<\s*/, (m) => `${m}/AF [${refStr}]\n`);
}

/**
 * Detect whether HTML contains non-WinAnsi, CJK, RTL/BiDi, Indic, or other
 * scripts that pdf-lib's offline WinAnsi typeset path would drop or fail to shape.
 */
function detectNonLatinOrShapingScript(html, langHint) {
  const src = String(html || '');
  const htmlLang = extractHtmlLang(src);
  const effectiveLang = String(langHint || htmlLang || '').trim();
  const hasRtlAttr = /<(?:html|body|main)\b[^>]*\bdir\s*=\s*["']?\s*rtl\b/i.test(src);
  const rtlLang = isRtlLanguage(effectiveLang);

  // Strip style/script/comments and tags; keep visible text + img alt text.
  const altTexts = [];
  src.replace(/<img\b[^>]*\balt\s*=\s*(?:"([^"]*)"|'([^']*)')/gi, (_m, a, b) => {
    altTexts.push(a !== undefined ? a : b);
    return _m;
  });
  const bodyOnly = src
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ')
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<[^>]+>/g, ' ');
  const visible = decodeEntities(bodyOnly + ' ' + altTexts.join(' '));
  const punctNormalized = visible
    .replace(/[\u2018\u2019\u201A\u2032]/g, "'")
    .replace(/[\u201C\u201D\u201E\u2033]/g, '"')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/\u2026/g, '...')
    .replace(/\u00A0/g, ' ');

  const ranges = {
    arabic: /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/g,
    hebrew: /[\u0590-\u05FF]/g,
    devanagari: /[\u0900-\u097F]/g,
    indic: /[\u0980-\u0DFF]/g,
    thai: /[\u0E00-\u0E7F]/g,
    lao: /[\u0E80-\u0EFF]/g,
    khmer: /[\u1780-\u17FF]/g,
    myanmar: /[\u1000-\u109F]/g,
    ethiopic: /[\u1200-\u137F]/g,
    latinplus: /[\u0370-\u03FF\u0400-\u04FF]/g,
    latinext: /[\u0100-\u024F\u1E00-\u1EFF]/g,
  };
  const kana = (punctNormalized.match(/[\u3040-\u30FF]/g) || []).length;
  const hangul = (punctNormalized.match(/[\uAC00-\uD7AF]/g) || []).length;
  const han = (punctNormalized.match(/[\u3400-\u9FFF\uF900-\uFAFF]/g) || []).length;
  const cjk = kana + hangul + han;

  let best = null;
  let bestCount = 0;
  for (const key of Object.keys(ranges)) {
    const count = (punctNormalized.match(ranges[key]) || []).length;
    if (count > bestCount) {
      bestCount = count;
      best = key;
    }
  }
  if (cjk > 0 && cjk >= bestCount) {
    best = kana > 0 ? 'japanese' : (hangul > 0 ? 'korean' : 'chinese');
    bestCount = cjk;
  }

  const hasMathMl = /<math(?=[\s>])/i.test(src);
  const nonWinAnsiCount = (punctNormalized.match(/[^\x20-\xFF\n\r\t]/g) || []).length;
  const isRtl = hasRtlAttr || rtlLang || best === 'arabic' || best === 'hebrew';
  const needsChromium = isRtl || best !== null || nonWinAnsiCount > 0 || hasMathMl;
  let reason = null;
  if (isRtl) reason = 'rtl-bidi-shaping';
  else if (best) reason = 'non-latin-script:' + best;
  else if (hasMathMl) reason = 'mathml-layout-and-af';
  else if (nonWinAnsiCount > 0) reason = 'non-winansi-characters';

  return { needsChromium, script: best, isRtl, hasMathMl, nonWinAnsiCount, reason };
}

const DEDICATED_MATH_FONT_RE = /(?:^|[^a-z])(?:cmmi|cmsy|cmex|cmbsy|msam|msbm|eufm|eusm|euex|eurm|eubm|cambriamath|latinmodernmath|lmmath|stix(?:two)?math|stixsize|stixintegrals|stixvariants|stixgeneral|mtextra|mtmi|mtsy|euclidmath|euclidsymbol|euclidextra|txmi|txsy|txex|pxmi|pxsy|newtxmi|newtxsy|newpxmi|rtxmi|zplm|asanamath|xitsmath|minionmath|libertinusmath|firamath|texgyre[a-z]*math|mathematica[1-7]|mathtype)(?=$|[\d_-]|[^a-z])/i;
const SYMBOL_MATH_FONT_RE = /(?:^|[^a-z])(?:symbol|symbolmt|standardsyml|advps[a-z0-9]*sym)(?=$|[\d_-]|[^a-z])/i;

function detectMathFontsInPdfBytes(pdfBuffer) {
  const buf = Buffer.isBuffer(pdfBuffer) ? pdfBuffer : Buffer.from(pdfBuffer || '');
  const src = buf.toString('latin1');
  const dedicated = new Set();
  const symbol = new Set();
  const re = /\/BaseFont\s*\/([A-Za-z0-9_+.,-]{2,120})/g;
  let m;
  let hits = 0;
  while ((m = re.exec(src)) !== null && hits < 4000) {
    hits += 1;
    const clean = String(m[1] || '').replace(/^[A-Z]{6}\+/, '').trim();
    if (!clean) continue;
    if (DEDICATED_MATH_FONT_RE.test(clean)) dedicated.add(clean);
    else if (SYMBOL_MATH_FONT_RE.test(clean)) symbol.add(clean);
  }
  return {
    hasDedicatedMathFonts: dedicated.size > 0,
    dedicatedMathFonts: Array.from(dedicated).sort(),
    symbolFonts: Array.from(symbol).sort(),
  };
}

/**
 * Fail-closed HTML validation & normalization before feeding HTML to Chromium's
 * print-to-PDF engine. Rejects active HTML and non-data media while safely
 * stripping benign external font/stylesheet imports so AlloFlow's own
 * accessible HTML renders 100% offline.
 */
/**
 * Wrap leaf <div> elements that contain bare inline text/tags (and no block-level
 * children) in <p style="margin:0"> so Chromium's PDF tagger emits <P> rather than
 * bare <Span> directly under <Document> (which violates ISO 32005 Table 5 Document-Span).
 */
/**
 * Deterministically enrich HTML <th> cells lacking explicit scope/headers attributes with
 * WCAG / PDF/UA-compliant scope="col" / "colgroup" / "row" / "rowgroup" so both web screen
 * readers (NVDA/JAWS/VoiceOver) and Chromium's PDF tagger receive complete table semantics.
 */
function normalizeTableAriaAndEmptyHeadersInHtml(html) {
  const src = String(html || '');
  if (!/<table\b/i.test(src)) return src;
  return src.replace(/<table\b([^>]*)>([\s\S]*?)<\/table>/gi, (_whole, tableAttrs, tableInner) => {
    // 1. Strip conflicting nested role="table" / "grid" / "treegrid" inside a real semantic <table>.
    let inner = tableInner.replace(
      /<(?!table\b)([a-zA-Z][a-zA-Z0-9:-]*)\b([^>]*?)>/gi,
      (tagMatch, tagName, attrs) => {
        if (!/\brole\s*=\s*(?:"(?:table|grid|treegrid)"|'(?:table|grid|treegrid)'|(?:table|grid|treegrid)(?=[\s/>]))/i.test(attrs)) {
          return tagMatch;
        }
        const cleaned = attrs.replace(/\s*\brole\s*=\s*(?:"(?:table|grid|treegrid)"|'(?:table|grid|treegrid)'|(?:table|grid|treegrid)(?=[\s/>]))/gi, '');
        return `<${tagName}${cleaned}>`;
      }
    );
    // 2. Convert empty header cells (<th></th> or whitespace/&nbsp;-only with no media/label) to <td></td>
    //    so Chromium/PDF/UA & WCAG checkers never emit empty-table-header defects while preserving grid geometry.
    inner = inner.replace(/<th\b([^>]*)>([\s\S]*?)<\/th>/gi, (thWhole, attrs, body) => {
      if (/\b(?:aria-label|aria-labelledby|title)\s*=\s*(?:"[^"\s][^"]*"|'[^'\s][^']*'|[^\s>]+)/i.test(attrs)) {
        return thWhole;
      }
      if (/<(?:img|svg|math|input|select|textarea|button)\b/i.test(body)) return thWhole;
      const textOnly = body
        .replace(/<!--[\s\S]*?-->/g, '')
        .replace(/<[^>]+>/g, '')
        .replace(/&nbsp;|&#160;|&#x0*a0;|\u00A0/gi, '')
        .trim();
      if (textOnly.length > 0) return thWhole;
      const tdAttrs = attrs.replace(/\s*\bscope\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '');
      return `<td${tdAttrs}>${body}</td>`;
    });
    return `<table${tableAttrs}>${inner}</table>`;
  });
}

function ensureTableHeaderScopesInHtml(html) {
  const src = String(html || '');
  if (!/<th\b/i.test(src)) return src;
  const addScopeToTh = (thOpenTag, defaultScope) => {
    if (/\b(?:scope|headers)\s*=\s*(?:"[^"\s][^"]*"|'[^'\s][^']*'|[^\s>"']+)/i.test(thOpenTag)) return thOpenTag;
    let scope = defaultScope;
    if (defaultScope === 'col') {
      const cs = /\bcolspan\s*=\s*(?:"(\d+)"|'(\d+)'|(\d+))/i.exec(thOpenTag);
      if (cs && Number(cs[1] || cs[2] || cs[3]) > 1) scope = 'colgroup';
    } else if (defaultScope === 'row') {
      const rs = /\browspan\s*=\s*(?:"(\d+)"|'(\d+)'|(\d+))/i.exec(thOpenTag);
      if (rs && Number(rs[1] || rs[2] || rs[3]) > 1) scope = 'rowgroup';
    }
    if (/\bscope\s*=\s*(?:""|'')/i.test(thOpenTag)) {
      return thOpenTag.replace(/\bscope\s*=\s*(?:""|'')/i, `scope="${scope}"`);
    }
    return thOpenTag.replace(/^<th\b/i, `<th scope="${scope}"`);
  };
  return src.replace(/<table\b[^>]*>[\s\S]*?<\/table>/gi, (tableHtml) => {
    // 1. Inside <thead>, every <th> is a column (or colgroup) header.
    let out = tableHtml.replace(/<thead\b[^>]*>[\s\S]*?<\/thead>/gi, (theadHtml) =>
      theadHtml.replace(/<th\b[^>]*>/gi, (thTag) => addScopeToTh(thTag, 'col'))
    );
    // 2. For remaining <tr> blocks (outside <thead>, or tables without <thead>):
    //    if a <tr> contains ONLY <th> cells (no <td>), treat them as column headers;
    //    if a <tr> mixes <th> and <td>, treat its <th> cells as row headers.
    out = out.replace(/<tr\b[^>]*>[\s\S]*?<\/tr>/gi, (trHtml) => {
      if (!/<th\b/i.test(trHtml)) return trHtml;
      const hasTd = /<td\b/i.test(trHtml);
      const rowDefault = hasTd ? 'row' : 'col';
      return trHtml.replace(/<th\b[^>]*>/gi, (thTag) => addScopeToTh(thTag, rowDefault));
    });
    return out;
  });
}

/**
 * Deterministically enrich complex HTML data tables (tables with multi-row <thead> or
 * colspan/rowspan header cells) with WCAG 1.3.1 Technique H43 explicit `id` + `headers`
 * associations using an exact 2D (row, col) grid occupancy matrix.
 * Simple 1-row-header tables are left lightweight (handled by ensureTableHeaderScopesInHtml).
 * Preserves any existing `id` or `headers` attributes untouched.
 */
function enrichComplexTableHeadersInHtml(html) {
  const src = String(html || '');
  if (!/<table\b/i.test(src) || !/<th\b/i.test(src)) return src;
  let tableSeq = 0;

  return src.replace(/<table\b[^>]*>[\s\S]*?<\/table>/gi, (tableHtml) => {
    tableSeq += 1;
    // Detect whether this table is complex: >=2 <tr> in <thead>, >=2 leading all-<th> rows,
    // any <th> with colspan>1 or rowspan>1, or mid-table spanning row-group panel headers.
    const theadMatch = /<thead\b[^>]*>([\s\S]*?)<\/thead>/i.exec(tableHtml);
    const tfootMatch = /<tfoot\b[^>]*>([\s\S]*?)<\/tfoot>/i.exec(tableHtml);
    const theadRowCount = theadMatch ? (theadMatch[1].match(/<tr\b/gi) || []).length : 0;
    const thOpenTags = tableHtml.match(/<th\b[^>]*>/gi) || [];
    const hasSpannedTh = thOpenTags.some((tag) => {
      const cs = /\bcolspan\s*=\s*(?:"(\d+)"|'(\d+)'|(\d+))/i.exec(tag);
      const rs = /\browspan\s*=\s*(?:"(\d+)"|'(\d+)'|(\d+))/i.exec(tag);
      return (cs && Number(cs[1] || cs[2] || cs[3]) > 1) || (rs && Number(rs[1] || rs[2] || rs[3]) > 1);
    });
    const rawTrs = tableHtml.match(/<tr\b[^>]*>[\s\S]*?<\/tr>/gi) || [];
    let leadingAllThRows = 0;
    for (const trStr of rawTrs) {
      if (/<th\b/i.test(trStr) && !/<td\b/i.test(trStr)) leadingAllThRows += 1;
      else break;
    }
    if (theadRowCount < 2 && leadingAllThRows < 2 && !hasSpannedTh) return tableHtml;

    // Parse all <tr> segments with exact character offsets inside tableHtml.
    const trRe = /<tr\b[^>]*>[\s\S]*?<\/tr>/gi;
    const rows = [];
    let trM;
    while ((trM = trRe.exec(tableHtml)) !== null) {
      const trStart = trM.index;
      const trStr = trM[0];
      const cellRe = /<(th|td)\b([^>]*)>/gi;
      const cells = [];
      let cM;
      while ((cM = cellRe.exec(trStr)) !== null) {
        const tag = cM[1].toLowerCase();
        const attrs = cM[2] || '';
        const csM = /\bcolspan\s*=\s*(?:"(\d+)"|'(\d+)'|(\d+))/i.exec(attrs);
        const rsM = /\browspan\s*=\s*(?:"(\d+)"|'(\d+)'|(\d+))/i.exec(attrs);
        const idM = /\bid\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i.exec(attrs);
        const hdrM = /\bheaders\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i.exec(attrs);
        const scopeM = /\bscope\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i.exec(attrs);
        const colspan = csM ? Math.max(1, Math.min(40, Number(csM[1] || csM[2] || csM[3]) || 1)) : 1;
        const rowspan = rsM ? Math.max(1, Math.min(200, Number(rsM[1] || rsM[2] || rsM[3]) || 1)) : 1;
        cells.push({
          tag,
          attrs,
          absStart: trStart + cM.index,
          absEnd: trStart + cM.index + cM[0].length,
          colspan,
          rowspan,
          existingId: idM ? (idM[1] || idM[2] || idM[3] || '').trim() : '',
          existingHeaders: hdrM ? (hdrM[1] || hdrM[2] || hdrM[3] || '').trim() : '',
          scope: scopeM ? (scopeM[1] || scopeM[2] || scopeM[3] || '').trim().toLowerCase() : '',
          assignedId: '',
          colStart: 0,
          colEnd: 0,
          rowIdx: rows.length,
        });
      }
      const inThead = theadMatch ? (trStart >= theadMatch.index && trStart < theadMatch.index + theadMatch[0].length) : false;
      const inTfoot = tfootMatch ? (trStart >= tfootMatch.index && trStart < tfootMatch.index + tfootMatch[0].length) : false;
      const allTh = cells.length > 0 && cells.every((c) => c.tag === 'th');
      const hasTd = cells.some((c) => c.tag === 'td');
      rows.push({ cells, inThead, inTfoot, allTh, hasTd });
    }
    if (!rows.length) return tableHtml;

    // Build exact 2D occupancy grid: grid[r][c] = cell reference.
    const grid = [];
    const usedIds = new Set();
    for (const r of rows) {
      for (const c of r.cells) {
        if (c.existingId) usedIds.add(c.existingId);
      }
    }
    const allocId = (rIdx, cIdx) => {
      let cand = `allo-th-t${tableSeq}-r${rIdx}-c${cIdx}`;
      let n = 1;
      while (usedIds.has(cand)) { cand = `allo-th-t${tableSeq}-r${rIdx}-c${cIdx}-${n++}`; }
      usedIds.add(cand);
      return cand;
    };

    let hasSeenDataRow = false;
    let hasSeenColHeaderRow = false;
    const rowGroupBannerByRow = [];
    let currentRowGroupBanner = null;
    for (let rIdx = 0; rIdx < rows.length; rIdx += 1) {
      if (!grid[rIdx]) grid[rIdx] = [];
      let cCursor = 0;
      const rowMeta = rows[rIdx];
      const isRowGroupBannerRow = !rowMeta.inThead && !rowMeta.inTfoot && rowMeta.allTh
        && rowMeta.cells.length === 1 && rowMeta.cells[0].colspan >= 2 && hasSeenColHeaderRow;
      rowMeta.isRowGroupBanner = isRowGroupBannerRow;
      for (const cell of rowMeta.cells) {
        while (grid[rIdx][cCursor]) cCursor += 1;
        cell.colStart = cCursor;
        cell.colEnd = cCursor + cell.colspan - 1;
        if (cell.tag === 'th') {
          cell.assignedId = cell.existingId || allocId(rIdx, cCursor);
          cell.isRowGroupBanner = isRowGroupBannerRow;
          if (isRowGroupBannerRow) {
            cell.isColHeader = false;
          } else if (cell.scope === 'row' || cell.scope === 'rowgroup') {
            cell.isColHeader = false;
          } else if (cell.scope === 'col' || cell.scope === 'colgroup') {
            cell.isColHeader = !rowMeta.inTfoot;
          } else {
            cell.isColHeader = !rowMeta.inTfoot && (rowMeta.inThead || (rowMeta.allTh && !hasSeenDataRow));
          }
          if (cell.isColHeader) hasSeenColHeaderRow = true;
        }
        for (let dr = 0; dr < cell.rowspan; dr += 1) {
          const rr = rIdx + dr;
          if (!grid[rr]) grid[rr] = [];
          for (let dc = 0; dc < cell.colspan; dc += 1) {
            grid[rr][cCursor + dc] = cell;
          }
        }
        cCursor += cell.colspan;
      }
      if (isRowGroupBannerRow) {
        currentRowGroupBanner = rowMeta.cells[0];
        rowGroupBannerByRow[rIdx] = null;
      } else {
        rowGroupBannerByRow[rIdx] = (!rowMeta.inThead && !rowMeta.inTfoot) ? currentRowGroupBanner : null;
      }
      if (rowMeta.hasTd && !rowMeta.inThead) hasSeenDataRow = true;
    }

    // Collect edits (applied back-to-front so string offsets stay exact).
    // Complex merged-cell tables use pure id + headers across every <th>/<td> (removing conflicting
    // scope attributes so IBM Equal Access table_headers_related passes cleanly alongside WCAG H43).
    const edits = [];
    for (let rIdx = 0; rIdx < rows.length; rIdx += 1) {
      const activeBanner = rowGroupBannerByRow[rIdx];
      for (const cell of rows[rIdx].cells) {
        const cleanedAttrs = cell.tag === 'th'
          ? cell.attrs.replace(/\s*\bscope\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
          : cell.attrs;
        const hadScope = cell.tag === 'th' && cleanedAttrs !== cell.attrs;
        const addAttrs = [];
        if (cell.tag === 'th' && !cell.existingId && cell.assignedId) {
          addAttrs.push(`id="${cell.assignedId}"`);
        }
        if (!cell.existingHeaders) {
          const hdrIds = [];
          const pushId = (id) => { if (id && id !== cell.assignedId && !hdrIds.includes(id)) hdrIds.push(id); };
          if (cell.tag === 'td') {
            // 1. All column headers above this cell overlapping its column span (top-to-bottom)
            for (let rr = 0; rr < rIdx; rr += 1) {
              const rowArr = grid[rr] || [];
              for (let cc = cell.colStart; cc <= cell.colEnd; cc += 1) {
                const cand = rowArr[cc];
                if (cand && cand.tag === 'th' && cand.isColHeader) pushId(cand.assignedId);
              }
            }
            // 2. Most recent spanning row-group / panel banner above (if any)
            if (activeBanner && activeBanner.assignedId) pushId(activeBanner.assignedId);
            // 3. All row headers to the left of this cell overlapping its row span (left-to-right)
            for (let cc = 0; cc < cell.colStart; cc += 1) {
              for (let rr = rIdx; rr < rIdx + cell.rowspan; rr += 1) {
                const cand = (grid[rr] || [])[cc];
                if (cand && cand.tag === 'th' && !cand.isColHeader && !cand.isRowGroupBanner) pushId(cand.assignedId);
              }
            }
          } else if (cell.tag === 'th' && cell.isColHeader && rIdx > 0) {
            // Sub-column header in multi-row <thead>: link to spanning parent group headers above
            for (let rr = 0; rr < rIdx; rr += 1) {
              const rowArr = grid[rr] || [];
              for (let cc = cell.colStart; cc <= cell.colEnd; cc += 1) {
                const cand = rowArr[cc];
                if (cand && cand.tag === 'th' && cand.isColHeader && cand.rowIdx < rIdx) pushId(cand.assignedId);
              }
            }
          } else if (cell.tag === 'th' && !cell.isColHeader && !cell.isRowGroupBanner && rIdx > 0) {
            // Row header cell in <tbody>/<tfoot>: link to column headers directly above its column span,
            // active row-group panel banner above, and any parent spanning row headers to its left.
            for (let rr = 0; rr < rIdx; rr += 1) {
              const rowArr = grid[rr] || [];
              for (let cc = cell.colStart; cc <= cell.colEnd; cc += 1) {
                const cand = rowArr[cc];
                if (cand && cand.tag === 'th' && cand.isColHeader) pushId(cand.assignedId);
              }
            }
            if (activeBanner && activeBanner.assignedId) pushId(activeBanner.assignedId);
            for (let cc = 0; cc < cell.colStart; cc += 1) {
              for (let rr = rIdx; rr < rIdx + cell.rowspan; rr += 1) {
                const cand = (grid[rr] || [])[cc];
                if (cand && cand.tag === 'th' && !cand.isColHeader && !cand.isRowGroupBanner) pushId(cand.assignedId);
              }
            }
          }
          if (hdrIds.length) {
            addAttrs.push(`headers="${hdrIds.join(' ')}"`);
          }
        }
        if (addAttrs.length || hadScope) {
          const prefix = addAttrs.length ? ` ${addAttrs.join(' ')}` : '';
          edits.push({
            start: cell.absStart,
            end: cell.absEnd,
            replacement: `<${cell.tag}${prefix}${cleanedAttrs}>`,
          });
        }
      }
    }
    if (!edits.length) return tableHtml;
    edits.sort((a, b) => b.start - a.start);
    let out = tableHtml;
    for (const e of edits) {
      out = out.slice(0, e.start) + e.replacement + out.slice(e.end);
    }
    return out;
  });
}

/**
 * Deterministically enrich HTML footnotes and endnotes with bidirectional doc-noteref /
 * doc-footnote (or doc-endnote) ARIA semantics and accessible back-links so Chromium's
 * tagged PDF output keeps paired reference/note structure intact without breaking PDF/UA-2.
 * Idempotent: skips notes that already carry an .allo-backref link.
 */
function enrichFootnotesAndEndnotesInHtml(html) {
  let out = String(html || '');
  if (!out || !/(?:doc-noteref|doc-footnote|doc-endnote|href\s*=\s*["']#(?:fn|en\d|note|footnote|endnote))/i.test(out)) {
    return out;
  }
  const explicitNoteIds = new Set();
  out.replace(/<(?:aside|li|div|p)\b([^>]*)>/gi, (whole, attrs) => {
    if (/\brole\s*=\s*(?:"doc-(?:footnote|endnote)"|'doc-(?:footnote|endnote)')/i.test(attrs)) {
      const im = /\bid\s*=\s*(?:"([^"]+)"|'([^']+)')/i.exec(attrs);
      if (im) explicitNoteIds.add(String(im[1] || im[2]).trim());
    }
    return whole;
  });
  const refToNote = new Map();
  let refSeq = 0;

  // 1. Annotate footnote/endnote reference links and record refId -> targetId pairs
  //    (explicitly skip back-reference links such as #fnref1, #enref1, #noteref-1, role="doc-backlink", or .allo-backref)
  out = out.replace(/<a\b([^>]*)>/gi, (whole, attrs) => {
    if (/\brole\s*=\s*(?:"doc-backlink"|'doc-backlink')/i.test(attrs)) return whole;
    if (/\bclass\s*=\s*(?:"[^"]*\ballo-backref\b[^"]*"|'[^']*\ballo-backref\b[^']*')/i.test(attrs)) return whole;
    const anyHrefM = /\bhref\s*=\s*(?:"(#[^"]+)"|'(#[^']+)')/i.exec(attrs);
    if (!anyHrefM) return whole;
    const rawHashTarget = String(anyHrefM[1] || anyHrefM[2] || '');
    const targetId = rawHashTarget.replace(/^#/, '').trim();
    if (!targetId) return whole;
    if (/^(?:fnref|enref|noteref|footnote[-_]?ref|endnote[-_]?ref|ref[-_]?\d|back)/i.test(targetId)) return whole;
    const isNoteref = /\brole\s*=\s*(?:"doc-noteref"|'doc-noteref')/i.test(attrs)
      || /\bepub:type\s*=\s*(?:"noteref"|'noteref')/i.test(attrs)
      || explicitNoteIds.has(targetId)
      || /^(?:fn|note|footnote|endnote)(?:$|[-_\d])/i.test(targetId)
      || /^en[-_]?\d/i.test(targetId);
    if (!isNoteref) return whole;
    let idM = /\bid\s*=\s*(?:"([^"]+)"|'([^']+)')/i.exec(attrs);
    let refId = idM ? String(idM[1] || idM[2]).trim() : '';
    let nextAttrs = attrs;
    if (!refId) {
      refSeq += 1;
      refId = `allo-noteref-${refSeq}`;
      nextAttrs += ` id="${refId}"`;
    }
    if (!/\brole\s*=/i.test(nextAttrs)) nextAttrs += ' role="doc-noteref"';
    if (!/\baria-describedby\s*=/i.test(nextAttrs)) nextAttrs += ` aria-describedby="${targetId}"`;
    if (!refToNote.has(targetId)) {
      refToNote.set(targetId, { refId, index: refToNote.size + 1 });
    }
    return `<a${nextAttrs}>`;
  });

  if (refToNote.size === 0) return out;

  // 2. Pair matching target note containers (<aside>, <li>, <div>, <p>) with doc-footnote/endnote role & back-link
  for (const [targetId, meta] of refToNote.entries()) {
    const escapedId = targetId.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const escapedRefId = meta.refId.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const noteRe = new RegExp(`<(aside|li|div|p)\\b([^>]*\\bid\\s*=\\s*(?:"${escapedId}"|'${escapedId}')[^>]*)>([\\s\\S]*?)<\\/\\1>`, 'i');
    out = out.replace(noteRe, (whole, tag, attrs, inner) => {
      let nextAttrs = attrs;
      const isEndnote = /endnote/i.test(targetId) || /\bdoc-endnote\b/i.test(attrs);
      if (!/\brole\s*=/i.test(nextAttrs)) {
        nextAttrs += ` role="${isEndnote ? 'doc-endnote' : 'doc-footnote'}"`;
      }
      if (!/\baria-label\s*=/i.test(nextAttrs) && !/\baria-labelledby\s*=/i.test(nextAttrs)) {
        nextAttrs += ` aria-label="${isEndnote ? 'Endnote' : 'Footnote'} ${meta.index}"`;
      }
      const hasBackref = /class\s*=\s*(?:"[^"]*\ballo-backref\b[^"]*"|'[^']*\ballo-backref\b[^']*')/i.test(inner)
        || /\brole\s*=\s*(?:"doc-backlink"|'doc-backlink')/i.test(inner)
        || new RegExp(`<a\\b[^>]*\\bhref\\s*=\\s*(?:"#${escapedRefId}"|'#${escapedRefId}')`, 'i').test(inner);
      const backref = hasBackref
        ? ''
        : ` <a class="allo-backref" href="#${meta.refId}" aria-label="Back to reference ${meta.index}">&#8617;</a>`;
      return `<${tag}${nextAttrs}>${inner}${backref}</${tag}>`;
    });
  }

  return out;
}

function normalizeDefinitionListsForPdfUa(html) {
  const src = String(html || '');
  if (!/<dl\b/i.test(src)) return src;
  const BLOCK_CHILD_RE = /<(?:div|p|h[1-6]|ul|ol|li|dl|table|thead|tbody|tfoot|tr|section|article|header|footer|main|nav|aside|figure|figcaption|blockquote|pre|hr|form|fieldset|details|summary|math|svg|iframe|canvas|video|audio|address)\b/i;
  const wrapTermOrDef = (tagName, attrs, inner) => {
    if (BLOCK_CHILD_RE.test(inner)) return `<${tagName}${attrs}>${inner}</${tagName}>`;
    const stripped = inner.replace(/<!--[\s\S]*?-->/g, '').replace(/<[^>]+>/g, '').trim();
    if (!stripped) return `<${tagName}${attrs}>${inner}</${tagName}>`;
    return `<${tagName}${attrs}><p style="margin:0">${inner}</p></${tagName}>`;
  };
  return src.replace(/<dl(\b[^>]*)>([\s\S]*?)<\/dl>/gi, (_whole, dlAttrs, dlInner) => {
    // Unwrap plain layout <div> wrappers inside <dl> (preserving attributes when non-plain),
    // and ensure bare inline <dt>/<dd> content is wrapped in <p> so Chromium does not emit
    // ISO 32005 Table 5 Document-Span violations (transparent NonStruct -> Span under Document).
    let next = dlInner.replace(/<div>([\s\S]*?)<\/div>/gi, '$1');
    next = next.replace(/<(dt|dd)(\b[^>]*)>([\s\S]*?)<\/\1>/gi, (_m, t, attrs, inner) => wrapTermOrDef(t, attrs || '', inner));
    return `<dl${dlAttrs}>${next}</dl>`;
  });
}

function findBalancedTagSpans(html, tagName) {
  const re = new RegExp(`<(/?)${tagName}\\b([^>]*)>`, 'gi');
  const stack = [];
  const spans = [];
  let m;
  while ((m = re.exec(html)) !== null) {
    const isClose = m[1] === '/';
    const rawTag = m[0];
    if (!isClose) {
      if (/\/>\s*$/.test(rawTag)) continue;
      stack.push({ start: m.index, openEnd: m.index + rawTag.length, attrs: m[2] || '' });
    } else if (stack.length > 0) {
      const open = stack.pop();
      spans.push({
        start: open.start,
        openEnd: open.openEnd,
        closeStart: m.index,
        end: m.index + rawTag.length,
        attrs: open.attrs,
      });
    }
  }
  return spans;
}

function mergeClassAttr(attrs, clsToAdd) {
  if (/\bclass\s*=\s*(?:"([^"]*)"|'([^']*)')/i.test(attrs)) {
    return attrs.replace(/\bclass\s*=\s*(?:"([^"]*)"|'([^']*)')/i, (_m, dq, sq) => {
      const cur = (dq !== undefined ? dq : sq).trim();
      const parts = cur ? cur.split(/\s+/) : [];
      if (!parts.includes(clsToAdd)) parts.push(clsToAdd);
      return `class="${parts.join(' ')}"`;
    });
  }
  return `${attrs} class="${clsToAdd}"`;
}

/**
 * Unwrap <figure> containers whose only visual content is decorative empty-alt <img>
 * elements OR text-only media-less <figure> blocks (without aria-label/aria-labelledby)
 * so Chromium does not emit PDF/UA-2 ISO 14289-2 8.2.5.28.2 failing /Figure tags without /Alt.
 * Preserves <figcaption> text as a paragraph.
 */
function unwrapDecorativeFiguresForPdfUa(html) {
  const src = String(html || '');
  if (!/<figure\b/i.test(src)) return src;
  const spans = findBalancedTagSpans(src, 'figure')
    .sort((a, b) => a.start - b.start);
  const topSpans = [];
  let cursor = 0;
  for (const s of spans) {
    if (s.start < cursor) continue;
    topSpans.push(s);
    cursor = s.end;
  }
  const NON_DECORATIVE_MEDIA_RE = /<(?:table|math|svg|canvas|video|audio)\b/i;
  let out = src;
  for (let i = topSpans.length - 1; i >= 0; i--) {
    const s = topSpans[i];
    const inner = src.slice(s.openEnd, s.closeStart);
    if (NON_DECORATIVE_MEDIA_RE.test(inner)) continue;
    const imgs = [...inner.matchAll(/<img\b([^>]*)>/gi)];
    if (imgs.length === 0) {
      // Text-only <figure> without visual media or explicit accessible name: Chromium maps
      // <figure> to /S /Figure without /Alt, failing ISO 14289-2 8.2.5.28.2.
      if (/\b(?:aria-label|aria-labelledby)\s*=/i.test(s.attrs || '')) continue;
    } else {
      let allDecorativeEmptyAlt = true;
      for (const im of imgs) {
        const a = im[1] || '';
        const altMatch = /\balt\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]*))/i.exec(a);
        if (!altMatch) { allDecorativeEmptyAlt = false; break; }
        const altVal = altMatch[1] !== undefined ? altMatch[1] : (altMatch[2] !== undefined ? altMatch[2] : (altMatch[3] || ''));
        if (altVal.trim() !== '') { allDecorativeEmptyAlt = false; break; }
      }
      if (!allDecorativeEmptyAlt) continue;
    }
    const nextInner = inner
      .replace(/<img\b([^>]*?)(\/?)>/gi, (_m, rawAttrs, selfClose) => {
        let a = rawAttrs || '';
        if (!/\brole\s*=/i.test(a)) a += ' role="presentation"';
        if (!/\baria-hidden\s*=/i.test(a)) a += ' aria-hidden="true"';
        return `<img${a}${selfClose}>`;
      })
      .replace(/<figcaption(\b[^>]*)>/gi, (_m, fa) => `<p${mergeClassAttr(fa || '', 'allo-decorative-caption')}>`)
      .replace(/<\/figcaption>/gi, '</p>');
    const divAttrs = mergeClassAttr(s.attrs || '', 'allo-decorative-figure-block');
    out = out.slice(0, s.start) + `<div${divAttrs}>${nextInner}</div>` + out.slice(s.end);
  }
  return out;
}

/**
 * Balanced-depth wrapper for bare inline content inside role="note" or
 * .allo-unsigned-banner <div> elements (even when nested inside outer <div>s)
 * to prevent ISO 32005 Table 5 Document-Span (<Document> -> <Span>) failures.
 */
function wrapBareNoteInlineContentForPdfUa(html) {
  const src = String(html || '');
  if (!/<div\b/i.test(src)) return src;
  const NOTE_DIV_RE = /\brole\s*=\s*["']?note\b|\bclass\s*=\s*["'][^"']*\ballo-unsigned-banner\b/i;
  const BLOCK_CHILD_RE = /<(?:div|p|h[1-6]|ul|ol|li|dl|table|thead|tbody|tfoot|tr|section|article|header|footer|main|nav|aside|figure|figcaption|blockquote|pre|hr|form|fieldset|details|summary|math|svg|iframe|canvas|video|audio|address)\b/i;
  const spans = findBalancedTagSpans(src, 'div')
    .filter((s) => NOTE_DIV_RE.test(s.attrs))
    .sort((a, b) => b.openEnd - a.openEnd);
  let out = src;
  for (const s of spans) {
    const inner = out.slice(s.openEnd, s.closeStart);
    if (BLOCK_CHILD_RE.test(inner)) continue;
    const stripped = inner.replace(/<!--[\s\S]*?-->/g, '').replace(/<[^>]+>/g, '').trim();
    if (!stripped) continue;
    out = out.slice(0, s.openEnd) + `<p style="margin:0">${inner}</p>` + out.slice(s.closeStart);
  }
  return out;
}

function wrapBareDivInlineContentForPdfUa(html) {
  const src = String(html || '');
  if (!/<div\b/i.test(src)) return src;
  const BLOCK_CHILD_RE = /<(?:div|p|h[1-6]|ul|ol|li|dl|table|thead|tbody|tfoot|tr|section|article|header|footer|main|nav|aside|figure|figcaption|blockquote|pre|hr|form|fieldset|details|summary|math|svg|iframe|canvas|video|audio|address)\b/i;
  const SKIP_ATTR_RE = /\b(?:aria-hidden\s*=\s*["']?true|role\s*=\s*["']?(?:math|img|table|presentation|none|region|navigation|banner|contentinfo|main|complementary)|contenteditable|data-allo-no-wrap)\b/i;
  return src.replace(/<div(\b[^>]*)>([\s\S]*?)<\/div>/gi, (whole, attrs, inner) => {
    if (SKIP_ATTR_RE.test(attrs || '')) return whole;
    if (BLOCK_CHILD_RE.test(inner)) return whole;
    // Only wrap if there is actual visible text (not purely whitespace/comments)
    const stripped = inner.replace(/<!--[\s\S]*?-->/g, '').replace(/<[^>]+>/g, '').trim();
    if (!stripped) return whole;
    return `<div${attrs}><p style="margin:0">${inner}</p></div>`;
  });
}

function prepareHtmlForChromiumPdf(rawHtml, opts) {
  const o = opts || {};
  if (typeof rawHtml !== 'string' || !rawHtml.trim()) {
    throw new Error('Chromium tagged PDF requires non-empty HTML input.');
  }
  if (Buffer.byteLength(rawHtml, 'utf8') > MAX_HTML_BYTES) {
    throw new Error('HTML input exceeds the 24 MiB limit.');
  }
  // Inspect only opening HTML tag attribute blocks (never body prose such as
  // "When one = 1, solve for x.") so ordinary text and code examples never trip
  // active-HTML checks while inline event handlers and active URLs stay blocked.
  if (/<(?:script|iframe|object|embed|base)\b/i.test(rawHtml)) {
    throw new Error('Active HTML content is not allowed.');
  }
  const openingTagRe = /<[a-zA-Z][a-zA-Z0-9:-]*((?:[\s/]+(?:[^>"'\s/]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s"'=<>`]+))?))*[\s/]*)\/?>/g;
  let openTagMatch;
  while ((openTagMatch = openingTagRe.exec(rawHtml)) !== null) {
    const attrSegment = openTagMatch[1] || '';
    if (!attrSegment) continue;
    const singleAttrRe = /(?:^|[\s/])([a-zA-Z_:][a-zA-Z0-9_.:-]*)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
    let am;
    while ((am = singleAttrRe.exec(attrSegment)) !== null) {
      const aName = am[1].toLowerCase();
      if (/^on[a-z]+$/.test(aName) && am[0].indexOf('=') !== -1) {
        throw new Error('Active HTML content is not allowed.');
      }
      if (aName === 'href' || aName === 'src' || aName === 'xlink:href' || aName === 'poster' || aName === 'srcset' || aName === 'formaction' || aName === 'action') {
        const rawAVal = am[2] !== undefined ? am[2] : (am[3] !== undefined ? am[3] : (am[4] || ''));
        const aVal = decodeEntities(rawAVal).replace(/[\u0000-\u0020]+/g, '');
        if (/^(?:javascript:|vbscript:|data:(?:text\/html|image\/svg\+xml))/i.test(aVal)) {
          throw new Error('Active JavaScript or active data URLs are not allowed.');
        }
      }
    }
  }
  if (/<meta\b[^>]*\bhttp-equiv\s*=\s*["']?\s*refresh\b/i.test(rawHtml)) {
    throw new Error('Meta refresh navigation is not allowed.');
  }

  // Strip benign external stylesheet links / @import rules (e.g. Google Fonts
  // embedded in AlloFlow's reader CSS) before validating remaining resources.
  let html = rawHtml
    .replace(/<link\b[^>]*\brel\s*=\s*["']?stylesheet["']?[^>]*\bhref\s*=\s*["'](?:https?:)?\/\/[^"']+["'][^>]*>/gi, '')
    .replace(/<link\b[^>]*\bhref\s*=\s*["'](?:https?:)?\/\/[^"']+["'][^>]*\brel\s*=\s*["']?stylesheet["']?[^>]*>/gi, '')
    .replace(/<link\b[^>]*\brel\s*=\s*["']?(?:preconnect|dns-prefetch)["']?[^>]*>/gi, '')
    .replace(/@import\s+(?:url\(\s*)?["']?(?:https?:)?\/\/[^"')\s;]+["']?\s*\)?[^;]*;?/gi, '');

  const resourceUrls = [];
  const tagPattern = /<(?:img|link|source|image|video|audio|track)\b([^>]*)>/gi;
  let tagMatch;
  while ((tagMatch = tagPattern.exec(html)) !== null) {
    const attrs = tagMatch[1] || '';
    const attrPattern = /\b(src|href|xlink:href|poster|srcset)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+))/gi;
    let attrMatch;
    while ((attrMatch = attrPattern.exec(attrs)) !== null) {
      const attrName = attrMatch[1].toLowerCase();
      const rawVal = (attrMatch[2] !== undefined ? attrMatch[2] : (attrMatch[3] !== undefined ? attrMatch[3] : attrMatch[4])) || '';
      if (attrName === 'srcset') {
        // Parse srcset candidates without splitting commas embedded inside data:... URLs.
        let pos = 0;
        const s = rawVal;
        while (pos < s.length) {
          while (pos < s.length && /[\s,]/.test(s[pos])) pos += 1;
          if (pos >= s.length) break;
          let urlEnd = pos;
          if (/^data:/i.test(s.slice(pos))) {
            while (urlEnd < s.length && !/\s/.test(s[urlEnd])) urlEnd += 1;
            const tok = s.slice(pos, urlEnd).replace(/,+$/, '');
            if (tok) resourceUrls.push(decodeEntities(tok));
          } else {
            while (urlEnd < s.length && !/[\s,]/.test(s[urlEnd])) urlEnd += 1;
            const tok = s.slice(pos, urlEnd);
            if (tok) resourceUrls.push(decodeEntities(tok));
          }
          pos = urlEnd;
          while (pos < s.length && s[pos] !== ',') pos += 1;
          if (pos < s.length && s[pos] === ',') pos += 1;
        }
      } else if (rawVal.trim()) {
        resourceUrls.push(decodeEntities(rawVal.trim()));
      }
    }
  }
  if (resourceUrls.some((url) => !/^data:/i.test(url) || /^data:\s*(?:text\/html|image\/svg\+xml)/i.test(url))) {
    throw new Error('External or file-backed resources are not allowed; embed images as data URLs.');
  }
  const cssChunks = [];
  const styleBlockRe = /<style\b[^>]*>([\s\S]*?)<\/style>/gi;
  let sbMatch;
  while ((sbMatch = styleBlockRe.exec(html)) !== null) cssChunks.push(sbMatch[1] || '');
  const inlineStyleTagRe = /<[a-zA-Z][a-zA-Z0-9:-]*\b[^>]*[\s/]style\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+))[^>]*>/gi;
  let isMatch;
  while ((isMatch = inlineStyleTagRe.exec(html)) !== null) cssChunks.push(decodeEntities(isMatch[1] !== undefined ? isMatch[1] : (isMatch[2] !== undefined ? isMatch[2] : (isMatch[3] || ''))));
  for (const cssText of cssChunks) {
    if (/@import\b/i.test(cssText) || /url\(\s*["']?(?!data:|#)/i.test(cssText) || /url\(\s*["']?data:\s*(?:text\/html|image\/svg\+xml)/i.test(cssText)) {
      throw new Error('External CSS resources are not allowed.');
    }
  }

  // Strip non-printable control characters, replacement char U+FFFD, Unicode noncharacters
  // (U+FDD0–U+FDEF, U+FFFE, U+FFFF — e.g. PDFium soft-hyphen markers), and Private Use Area
  // glyphs (U+E000–U+F8FF, e.g. Wingdings bullets from PDF text extraction) that lack font
  // glyphs in system fonts and cause Chromium to emit .notdef (ISO 14289-2 8.4.5.8 / 8.4.5.9).
  html = html.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F\uFDD0-\uFDEF\uFFFD\uFFFE\uFFFF\uE000-\uF8FF]/g, '');

  // Prevent ISO 32005 Table 5 Document-Span failures from <dl>, nested role="note" /
  // .allo-unsigned-banner <div>s, and leaf <div>s containing bare inline text;
  // unwrap decorative alt="" <figure> wrappers so Chromium artifacts them cleanly (8.2.5.28.2);
  // ensure every <th> table header carries explicit scope="col"|"colgroup"|"row"|"rowgroup",
  // and bind multi-row / spanned complex tables with explicit WCAG 1.3.1 H43 id + headers.
  html = normalizeDefinitionListsForPdfUa(html);
  html = enrichFootnotesAndEndnotesInHtml(html);
  html = wrapBareNoteInlineContentForPdfUa(html);
  html = wrapBareDivInlineContentForPdfUa(html);
  html = unwrapDecorativeFiguresForPdfUa(html);
  html = normalizeTableAriaAndEmptyHeadersInHtml(html);
  html = ensureTableHeaderScopesInHtml(html);
  html = enrichComplexTableHeadersInHtml(html);

  const existingLang = extractHtmlLang(html);
  const requestedLang = typeof o.lang === 'string' && /^[a-z]{2,3}(?:-[a-z0-9]{1,8})*$/i.test(o.lang.trim())
    ? o.lang.trim()
    : '';
  const finalLang = existingLang || requestedLang || 'en';
  const existingTitle = extractHtmlTitle(html);
  const requestedTitle = typeof o.title === 'string' ? decodeEntities(o.title) : '';
  const finalTitle = (existingTitle && !/^Accessible Document\b/i.test(existingTitle))
    ? existingTitle
    : (requestedTitle || existingTitle || 'Accessible document');
  const wantRtl = isRtlLanguage(finalLang);

  // Wrap fragments or normalize <html>/<head>/<title> so Chromium always emits /Lang and /Title.
  if (!/<html\b/i.test(html)) {
    const dirAttr = wantRtl ? ' dir="rtl"' : '';
    html = `<!DOCTYPE html>\n<html lang="${xmlEscape(finalLang)}"${dirAttr}><head><meta charset="utf-8"><title>${xmlEscape(finalTitle)}</title></head><body>${html}</body></html>`;
  } else {
    html = html.replace(/<html\b([^>]*)>/i, (whole, attrs) => {
      let next = attrs || '';
      if (!existingLang) {
        if (/(?:^|\s)lang\s*=/i.test(next)) {
          next = next.replace(/(^|\s)lang\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/i, (_m, pre) => `${pre}lang="${xmlEscape(finalLang)}"`);
        } else {
          next += ` lang="${xmlEscape(finalLang)}"`;
        }
      }
      if (wantRtl && !/(?:^|\s)dir\s*=/i.test(next)) next += ' dir="rtl"';
      return `<html${next}>`;
    });
    const headRe = /(<head\b[^>]*>)([\s\S]*?)(<\/head>)/i;
    const headMatch = headRe.exec(html);
    if (headMatch) {
      let headInner = headMatch[2];
      if (!/<title\b/i.test(headInner)) {
        headInner = `<title>${xmlEscape(finalTitle)}</title>` + headInner;
      } else if ((!existingTitle || /^Accessible Document\b/i.test(existingTitle)) && requestedTitle) {
        headInner = headInner.replace(/<title[^>]*>[\s\S]*?<\/title>/i, () => `<title>${xmlEscape(finalTitle)}</title>`);
      }
      html = html.slice(0, headMatch.index) + headMatch[1] + headInner + headMatch[3] + html.slice(headMatch.index + headMatch[0].length);
    } else {
      html = html.replace(/<html\b([^>]*)>/i, (_m, attrs) => `<html${attrs}><head><meta charset="utf-8"><title>${xmlEscape(finalTitle)}</title></head>`);
    }
  }

  // The printer passes no margins, so a page with no @page rule printed edge to edge (templates that
  // zero .page-shell padding in @media print). Put a default first in <head>: any @page in the
  // document comes later and wins. A heading also keeps to the text after it: annual reports left their
  // section headings alone at a page foot (FPPS FY19, 2026-12-16), and is never split: Chromium broke a
  // two-line heading across pages rather than move it (FPPS FY18). A document's own rule still wins.
  if (!/data-allo-default-page-margin/i.test(html)) {
    html = html.replace(/<head\b[^>]*>/i, (open) => open + '<style data-allo-default-page-margin="1">@page{margin:0.5in;}thead th a{color:inherit;text-decoration:underline;}@media print{thead{display:table-row-group;}body,main,.page-shell,.doc-wrap,.container{padding-bottom:0;margin-bottom:0;}h1,h2,h3,h4,h5,h6{break-after:avoid;page-break-after:avoid;break-inside:avoid;page-break-inside:avoid;}[data-allo-low-vision-bar],[data-allo-lang-switcher],[data-allo-bilingual-review],[data-allo-bi-en-pane],[data-allo-review-chrome],#allo-lv-bar,#allo-reader-bar,#allo-reader-ruler{display:none!important;}}</style>');
  }

  // Prevent Chromium print-to-PDF from clipping columns of wide tables (7+ columns) off the right
  // margin or duplicating tfoot across page breaks (which breaks ISO 14289-1 7.2-43 column parity).
  let maxTableCols = 0;
  let multiPageTableCandidate = false;
  let wideTableCount = 0;
  let narrowTableCount = 0;
  if (/<table\b/i.test(html)) {
    // Scan EVERY <table> (up to 500 tables, first 6 rows per table) instead of stopping at row 40.
    const tableRe = /<table\b([^>]*)>([\s\S]*?)<\/table>/gi;
    const wideTagInserts = [];
    let tM;
    let scannedTables = 0;
    while ((tM = tableRe.exec(html)) !== null && scannedTables < 500) {
      scannedTables += 1;
      const tBody = tM[2] || '';
      const hasThead = /<thead\b/i.test(tBody);
      const trRe = /<tr\b[^>]*>([\s\S]*?)<\/tr>/gi;
      let trM;
      let tCols = 0;
      let tRows = 0;
      const rowOcc = [];
      while ((trM = trRe.exec(tBody)) !== null) {
        tRows += 1;
        if (tRows <= 6) {
          const rIdx = tRows - 1;
          if (!rowOcc[rIdx]) rowOcc[rIdx] = new Set();
          let col = 0;
          const cellRe = /<(?:th|td)\b([^>]*)>/gi;
          let cm;
          while ((cm = cellRe.exec(trM[1])) !== null) {
            while (rowOcc[rIdx].has(col)) col += 1;
            const cAttrs = cm[1] || '';
            const spanM = /\bcolspan\s*=\s*(?:"(\d+)"|'(\d+)'|(\d+))/i.exec(cAttrs);
            const rspanM = /\browspan\s*=\s*(?:"(\d+)"|'(\d+)'|(\d+))/i.exec(cAttrs);
            const cSpan = spanM ? Math.max(1, Math.min(40, Number(spanM[1] || spanM[2] || spanM[3]) || 1)) : 1;
            const rSpan = rspanM ? Math.max(1, Math.min(6, Number(rspanM[1] || rspanM[2] || rspanM[3]) || 1)) : 1;
            for (let dr = 0; dr < rSpan && (rIdx + dr) < 6; dr += 1) {
              if (!rowOcc[rIdx + dr]) rowOcc[rIdx + dr] = new Set();
              for (let dc = 0; dc < cSpan; dc += 1) rowOcc[rIdx + dr].add(col + dc);
            }
            col += cSpan;
          }
          const rowWidth = Math.max(col, rowOcc[rIdx].size ? Math.max(...rowOcc[rIdx]) + 1 : 0);
          if (rowWidth > tCols) tCols = rowWidth;
        }
        if (tRows >= 10 || (hasThead && tRows >= 6)) multiPageTableCandidate = true;
      }
      if (tCols > maxTableCols) maxTableCols = tCols;
      if (tCols >= 8) {
        wideTableCount += 1;
        const openAttrs = tM[1] || '';
        if (!/\ballo-wide-table\b/i.test(openAttrs)) {
          wideTagInserts.push({ index: tM.index, openLen: 6 + openAttrs.length, openAttrs });
        }
      } else {
        narrowTableCount += 1;
      }
    }
    if (wideTagInserts.length > 0 && !/data-allo-wide-table-print/i.test(html)) {
      for (let wi = wideTagInserts.length - 1; wi >= 0; wi -= 1) {
        const ins = wideTagInserts[wi];
        const nextOpen = /\bclass\s*=\s*(?:"([^"]*)"|'([^']*)')/i.test(ins.openAttrs)
          ? '<table' + ins.openAttrs.replace(/\bclass\s*=\s*(?:"([^"]*)"|'([^']*)')/i, (_cm, dq, sq) => `class="${(dq !== undefined ? dq : sq).trim()} allo-wide-table"`) + '>'
          : '<table class="allo-wide-table"' + ins.openAttrs + '>';
        html = html.slice(0, ins.index) + nextOpen + html.slice(ins.index + ins.openLen + 1);
      }
    }
    if (maxTableCols >= 7 && !/data-allo-wide-table-print/i.test(html)) {
      const hasExplicitPageRule = /@page\b/i.test(html.replace(/<style data-allo-default-page-margin="1">[^<]*<\/style>/i, ''));
      const fontPt = maxTableCols >= 12 ? '6.5pt' : (maxTableCols >= 9 ? '7.5pt' : '8.5pt');
      // Use CSS named page `@page wide` when wide tables coexist with portrait narrative/narrow tables
      // so narrative pages stay portrait while wide financial/allergen tables render landscape.
      const pageRule = (!hasExplicitPageRule && maxTableCols >= 8)
        ? (narrowTableCount > 0 || html.length > 12000
          ? '@page{size:letter portrait;margin:0.6in;}@page wide{size:letter landscape;margin:0.45in;}table.allo-wide-table,.allo-wide-table-wrap{page:wide;}'
          : '@page{size:letter landscape;margin:0.4in;}')
        : '';
      const wideCss = '<style data-allo-wide-table-print="1">'
        + pageRule
        + '@media print{body{max-width:none!important;padding:0!important;}div,section,main{overflow:visible!important;max-width:none!important;}'
        + 'table{width:100%!important;table-layout:fixed!important;border-collapse:collapse!important;font-size:' + fontPt + '!important;}'
        + 'th,td{padding:2px 3px!important;overflow-wrap:anywhere!important;word-break:break-word!important;}'
        + 'thead{display:table-header-group;}tfoot{display:table-row-group;}tr{break-inside:avoid;}}'
        + '</style>';
      if (/<\/head>/i.test(html)) {
        html = html.replace(/<\/head>/i, () => wideCss + '</head>');
      }
    } else if (multiPageTableCandidate && !/data-allo-table-pagination-print/i.test(html) && !/data-allo-stitched-print/i.test(html)) {
      const pageTableCss = '<style data-allo-table-pagination-print="1">'
        + '@media print{thead{display:table-header-group;}tfoot{display:table-row-group;}tr{break-inside:avoid;}}'
        + '</style>';
      if (/<\/head>/i.test(html)) {
        html = html.replace(/<\/head>/i, () => pageTableCss + '</head>');
      }
    }
  }

  // Prevent Chromium print-to-PDF from splitting figures from captions or orphaning table captions.
  if (/<(?:figure|caption)\b/i.test(html) && !/data-allo-figure-print/i.test(html) && /<\/head>/i.test(html)) {
    const figurePrintCss = '<style data-allo-figure-print="1">'
      + '@media print{figure{break-inside:avoid;page-break-inside:avoid;}figcaption{break-before:avoid;page-break-before:avoid;}caption{caption-side:top;break-after:avoid;page-break-after:avoid;}}'
      + '</style>';
    html = html.replace(/<\/head>/i, () => figurePrintCss + '</head>');
  }

  // Hide AlloFlow interactive reading toolbars, karaoke players, hotspot overlays, and
  // non-print chrome during print-to-PDF (kept in a separate <style> from sliver-guard so
  // border-sliver rules never carry display:none).
  if (!/data-allo-print-chrome-hide/i.test(html) && /<\/head>/i.test(html)) {
    const chromeHideCss = '<style data-allo-print-chrome-hide="1">'
      + '@media print{[data-allo-udl-bar],[data-allo-udl-mask],#allo-udl-mask,[data-allo-karaoke],[data-allo-hotspot-overlay],.allo-hotspot-overlay,.allo-translation-draft-banner,.allo-advisory-banner,.allo-qa-banner,.allo-review-banner,.allo-draft-banner,nav.skip-nav{display:none!important;}}'
      + '</style>';
    html = html.replace(/<\/head>/i, () => chromeHideCss + '</head>');
  }

  // Suppress decorative print border/background slivers on common wrapper boxes (keeps
  // honest unsigned banners visible with clean dark text) so Chromium does not emit
  // unartifacted sliver paths that fail ISO 14289-2 8.2.2 test 1, and cap figure image
  // height so figures stay single-page (avoiding 8.2.5.28.2 split MCR wrappers).
  if (!/data-allo-print-border-sliver-guard/i.test(html) && /<\/head>/i.test(html)) {
    const sliverGuardCss = '<style data-allo-print-border-sliver-guard="1">'
      + '@media print{'
      + 'header.doc-header,.doc-visuals,.w25-recovered,.w25-fig,.allo-unsigned-banner,figure,.allo-decorative-figure-block{box-shadow:none!important;border-color:transparent!important;border-radius:0!important;background-image:none!important;background-color:transparent!important;}'
      + 'header.doc-header,.doc-visuals,.w25-recovered,.w25-fig,.allo-unsigned-banner{color:#0f172a!important;}'
      + 'header.doc-header a,.allo-unsigned-banner a{color:#0b4f8a!important;}'
      + 'figure,.allo-decorative-figure-block{break-inside:avoid;page-break-inside:avoid;}'
      + 'figure img,.allo-decorative-figure-block img{max-width:100%;width:auto;max-height:7.2in;height:auto;display:block;margin:0 auto;}'
      + '.allo-decorative-caption{font-size:0.85em;color:#334155;margin:0.35em 0 0;}'
      + '}'
      + '</style>';
    html = html.replace(/<\/head>/i, () => sliverGuardCss + '</head>');
  }

  // Offline MathML print typography & page-break guard (Round 13 Track B)
  if (/<math(?=[\s>])/i.test(html) && !/data-allo-math-print/i.test(html) && /<\/head>/i.test(html)) {
    const mathPrintCss = '<style data-allo-math-print="1">'
      + 'math{font-family:"Cambria Math","STIX Two Math","Latin Modern Math","DejaVu Math TeX Gyre",math,serif;font-size:1em;}'
      + 'math[display="block"]{display:block;margin:0.75em auto;text-align:center;break-inside:avoid;page-break-inside:avoid;}'
      + '</style>';
    html = html.replace(/<\/head>/i, () => mathPrintCss + '</head>');
  }

  // Prevent off-screen skip links (e.g. inset-inline-start: -9999px) from shifting Chromium RTL PDF print output
  if (/\bskip-link\b/i.test(html) && !/data-allo-skiplink-print/i.test(html) && /<\/head>/i.test(html)) {
    const skipPrintCss = '<style data-allo-skiplink-print="1">@media print{.skip-link{display:none!important;}}</style>';
    html = html.replace(/<\/head>/i, () => skipPrintCss + '</head>');
  }

  // Center <figcaption> cleanly beneath centered <figure> images when the document has not explicitly
  // set text-align on figcaption. Zero-specificity :where() ensures any explicit author rule or inline
  // text-align:left/start always wins while keeping table/list/multi-paragraph/unavailable captions start-aligned.
  if (/<figure(?=[\s>])/i.test(html) && /<figcaption(?=[\s>])/i.test(html) && !/data-allo-figcaption-align/i.test(html) && /<\/head>/i.test(html)) {
    const styleBlocksText = (html.match(/<style\b[^>]*>[\s\S]*?<\/style>/gi) || []).join('\n');
    if (!/\bfigcaption\b[^{]*\{[^}]*\btext-align\s*:/i.test(styleBlocksText)) {
      const figAlignCss = '<style data-allo-figcaption-align="1">'
        + ':where(figure) :where(figcaption){text-align:center;margin-inline:auto;max-width:62ch;}'
        + ':where(figure[data-image-unavailable="true"] figcaption,figure:has(table) figcaption,figure:has(ul,ol) figcaption,figure[style*="text-align: left" i] figcaption,figure[style*="text-align:left" i] figcaption,figure[style*="text-align: start" i] figcaption,figure[style*="text-align:start" i] figcaption,figcaption:has(table,ul,ol,dl,p + p)){text-align:start;margin-inline:0;max-width:none;}'
        + ':where(figcaption :is(table,ul,ol,dl)){text-align:start;}'
        + '</style>';
      html = html.replace(/<\/head>/i, () => figAlignCss + '</head>');
    }
  }

  // 16:9 Landscape Slide-Deck Print Preset (Round 14):
  // Applies widescreen 13.333in x 7.5in @page + framed slide cards in @media print when explicitly
  // requested (`layoutPreset: 'slides_16x9'`) or auto-detected on landscape presentation decks
  // (excluding wide 8+ col spreadsheets/financial matrices). Companion HTML stays responsive at 320px.
  const slideDeckDetection = detectSlideDeckLayout(html, {
    layoutPreset: o.layoutPreset,
    sourcePageMeta: o.sourcePageMeta,
    maxTableCols,
  });
  if (slideDeckDetection.apply) {
    html = applySlideDeck16x9Preset(html, slideDeckDetection);
  }

  return {
    html,
    title: finalTitle,
    lang: finalLang,
    layoutPresetApplied: slideDeckDetection.apply ? 'slides_16x9' : 'document',
    slideDeckDetection,
    anchorTexts: extractAnchorTexts(html),
    mathMlFragments: extractMathMlFragmentsFromHtml(html),
  };
}

function extractPdfPageLayoutMeta(pdfBuffer) {
  const empty = {
    pageCount: 0,
    landscapePages: 0,
    landscapeRatio: 0,
    medianWidthPt: 0,
    medianHeightPt: 0,
    medianAspectRatio: 0,
    isStandardSlideRatio: false,
    isWideSheetSize: false,
    isSlideDeckCandidate: false,
  };
  if (!pdfBuffer || !pdfBuffer.length) return empty;
  const raw = Buffer.from(pdfBuffer).toString('latin1');
  const pageDims = [];
  // Inspect /Type /Page object dictionaries (not /Pages) when present to pick up per-page /Rotate
  // and /MediaBox cleanly; fall back to scanning all /MediaBox entries if inherited from /Pages.
  const pageDictRe = /\/Type\s*\/Page\b(?!s)([\s\S]{0,1600}?)(?:>>|\bendobj\b)/g;
  let pm;
  while ((pm = pageDictRe.exec(raw)) !== null && pageDims.length < 500) {
    const seg = pm[1] || '';
    const boxM = /\/(?:CropBox|MediaBox)\s*\[\s*(-?[\d.]+)\s+(-?[\d.]+)\s+(-?[\d.]+)\s+(-?[\d.]+)\s*\]/.exec(seg);
    if (!boxM) continue;
    let w = Math.abs(parseFloat(boxM[3]) - parseFloat(boxM[1]));
    let h = Math.abs(parseFloat(boxM[4]) - parseFloat(boxM[2]));
    const rotM = /\/Rotate\s+(-?\d+)/.exec(seg);
    const rot = rotM ? (((parseInt(rotM[1], 10) % 360) + 360) % 360) : 0;
    if (rot === 90 || rot === 270) { const tmp = w; w = h; h = tmp; }
    if (w > 10 && h > 10) pageDims.push({ w, h, ratio: w / h });
  }
  if (pageDims.length === 0) {
    const boxRe = /\/MediaBox\s*\[\s*(-?[\d.]+)\s+(-?[\d.]+)\s+(-?[\d.]+)\s+(-?[\d.]+)\s*\]/g;
    let bm;
    while ((bm = boxRe.exec(raw)) !== null && pageDims.length < 500) {
      const w = Math.abs(parseFloat(bm[3]) - parseFloat(bm[1]));
      const h = Math.abs(parseFloat(bm[4]) - parseFloat(bm[2]));
      if (w > 10 && h > 10) pageDims.push({ w, h, ratio: w / h });
    }
  }
  if (pageDims.length === 0) return empty;
  const pageCount = pageDims.length;
  const landscapePages = pageDims.filter((d) => d.ratio >= 1.25).length;
  const landscapeRatio = landscapePages / pageCount;
  const medianOf = (arr) => {
    const s = arr.slice().sort((a, b) => a - b);
    const mid = Math.floor(s.length / 2);
    return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
  };
  const medianWidthPt = Math.round(medianOf(pageDims.map((d) => d.w)));
  const medianHeightPt = Math.round(medianOf(pageDims.map((d) => d.h)));
  const medianAspectRatio = Number(medianOf(pageDims.map((d) => d.ratio)).toFixed(3));
  // Exclude Legal-landscape (1008x612) and Ledger/Tabloid-landscape (1224x792) financial spreadsheets
  // unless HTML explicitly declares slide sections.
  const isWideSheetSize = (
    (Math.abs(medianWidthPt - 1008) <= 14 && Math.abs(medianHeightPt - 612) <= 14)
    || (Math.abs(medianWidthPt - 1224) <= 14 && Math.abs(medianHeightPt - 792) <= 14)
  );
  // Standard slide ratios: US Letter landscape (1.294), 4:3 (1.333), 16:10 (1.60), 16:9 (1.778)
  const isStandardSlideRatio = medianAspectRatio >= 1.25 && medianAspectRatio <= 1.88;
  const isSlideDeckCandidate = pageCount >= 3 && landscapeRatio >= 0.7 && isStandardSlideRatio && !isWideSheetSize;
  return {
    pageCount,
    landscapePages,
    landscapeRatio: Number(landscapeRatio.toFixed(3)),
    medianWidthPt,
    medianHeightPt,
    medianAspectRatio,
    isStandardSlideRatio,
    isWideSheetSize,
    isSlideDeckCandidate,
  };
}

function detectSlideDeckLayout(html, opts) {
  const o = opts || {};
  const src = String(html || '');
  const rawPreset = typeof o.layoutPreset === 'string' ? o.layoutPreset.trim().toLowerCase() : 'auto';
  const layoutPreset = (rawPreset === 'document' || rawPreset === 'slides_16x9') ? rawPreset : 'auto';
  const explicitSlideSectionMatches = src.match(/<(?:section|article|div)\b[^>]*\b(?:class\s*=\s*["'][^"']*\b(?:slide|allo-slide)\b[^"']*["']|data-allo-slide\s*=\s*["']true["'])/gi) || [];
  const hasTitleSlideHeader = /<header\b[^>]*\bclass\s*=\s*["'][^"']*\b(?:title-slide|allo-title-slide)\b/i.test(src);
  const explicitSlideCount = explicitSlideSectionMatches.length;
  const hasExplicitSlideSections = explicitSlideCount >= 2 || (explicitSlideCount >= 1 && hasTitleSlideHeader);
  const h2Count = (src.match(/<h2\b/gi) || []).length;
  const maxTableCols = Number.isFinite(Number(o.maxTableCols)) ? Number(o.maxTableCols) : 0;

  if (layoutPreset === 'document') {
    return {
      apply: false,
      preset: 'document',
      reason: 'explicit_document',
      hasExplicitSlideSections,
      explicitSlideCount,
      h2Count,
    };
  }
  if (layoutPreset === 'slides_16x9') {
    return {
      apply: true,
      preset: 'slides_16x9',
      reason: 'explicit_slides_16x9',
      hasExplicitSlideSections,
      explicitSlideCount,
      h2Count,
    };
  }
  if (explicitSlideCount >= 3 || (explicitSlideCount >= 2 && hasTitleSlideHeader)) {
    return {
      apply: true,
      preset: 'slides_16x9',
      reason: 'html_slide_sections',
      hasExplicitSlideSections: true,
      explicitSlideCount,
      h2Count,
    };
  }
  const meta = o.sourcePageMeta && typeof o.sourcePageMeta === 'object' ? o.sourcePageMeta : null;
  if (meta && meta.isSlideDeckCandidate && maxTableCols < 8 && h2Count >= 3) {
    return {
      apply: true,
      preset: 'slides_16x9',
      reason: 'source_landscape_slide_deck',
      hasExplicitSlideSections,
      explicitSlideCount,
      h2Count,
    };
  }
  return {
    apply: false,
    preset: 'document',
    reason: 'default_document',
    hasExplicitSlideSections,
    explicitSlideCount,
    h2Count,
  };
}

function applySlideDeck16x9Preset(html, detection) {
  const src = String(html || '');
  if (!src || /data-allo-slide-preset\s*=\s*["']16x9["']/i.test(src) || !/<\/head>/i.test(src)) {
    return src;
  }
  const hasExplicitSlides = Boolean(detection && detection.hasExplicitSlideSections);
  const slideSectionCss = hasExplicitSlides
    ? (
      'header.title-slide,.allo-title-slide{min-height:6.35in;display:flex!important;flex-direction:column!important;justify-content:center!important;border:1.5pt solid #cbd5e1!important;border-inline-start:8pt solid #00263e!important;border-radius:6pt!important;padding:0.55in 0.65in!important;margin:0!important;box-sizing:border-box!important;background:#f8fafc!important;break-inside:auto!important;}'
      + 'nav.slide-toc,nav.toc{break-before:page!important;page-break-before:always!important;break-inside:auto!important;min-height:6.2in;border:1.5pt solid #cbd5e1!important;border-inline-start:6pt solid #00618a!important;border-radius:6pt!important;padding:0.35in 0.48in!important;margin:0!important;box-sizing:border-box!important;}'
      + 'nav.slide-toc ol,nav.toc ol{font-size:10.5pt!important;line-height:1.45!important;gap:0.28rem 1.8rem!important;}'
      + 'section.slide,article.slide,section.allo-slide,[data-allo-slide="true"]{break-before:page!important;page-break-before:always!important;break-inside:auto!important;page-break-inside:auto!important;min-height:6.35in;border:1.5pt solid #cbd5e1!important;border-inline-start:6pt solid #00618a!important;border-radius:6pt!important;padding:0.36in 0.5in!important;margin:0!important;box-sizing:border-box!important;background:#ffffff!important;}'
      + 'section.slide:last-of-type,article.slide:last-of-type,section.allo-slide:last-of-type,[data-allo-slide="true"]:last-of-type{min-height:5.45in!important;}'
      + 'footer.doc-footer{margin-top:0.16in!important;padding-top:0.1in!important;font-size:9pt!important;break-inside:avoid!important;}'
    )
    : (
      'main{max-width:none!important;margin:0!important;padding:0.34in 0.46in!important;box-sizing:border-box!important;}'
      + 'h1{font-size:26pt!important;line-height:1.18!important;margin:1.35in 0 0.3in!important;padding:0 0 0.18in!important;border-bottom:3pt solid #00263e!important;color:#0f172a!important;}'
      + 'main > h2,article > h2,body > h2{break-before:page!important;page-break-before:always!important;break-after:avoid!important;page-break-after:avoid!important;margin:0 0 0.24in!important;padding:0.14in 0.22in!important;border-inline-start:6pt solid #00618a!important;background:#f8fafc!important;border-start-end-radius:4pt!important;border-end-end-radius:4pt!important;font-size:18.5pt!important;line-height:1.22!important;color:#0f172a!important;}'
    );
  const presetCss = '<style data-allo-slide-preset="16x9">'
    + '@page{size:13.333in 7.5in;margin:0.4in 0.5in;}'
    + '@media print{'
    + 'html{margin:0!important;padding:0!important;background:transparent!important;}'
    + 'body{margin:0!important;padding:0!important;max-width:none!important;width:100%!important;font-size:13pt!important;line-height:1.45!important;}'
    + '.doc-container{max-width:none!important;width:100%!important;margin:0!important;padding:0!important;}'
    + '.skip-link{display:none!important;}'
    + 'h1{font-size:25pt!important;line-height:1.18!important;}'
    + 'h2{font-size:18pt!important;line-height:1.22!important;break-after:avoid!important;page-break-after:avoid!important;}'
    + 'h3{font-size:13.5pt!important;line-height:1.28!important;break-after:avoid!important;page-break-after:avoid!important;}'
    + 'p,li{font-size:12.5pt!important;line-height:1.44!important;}'
    + 'ul,ol{margin-bottom:0.16in!important;}'
    + 'li{margin-bottom:0.06in!important;}'
    + 'figure,tr,.callout-box{break-inside:avoid!important;page-break-inside:avoid!important;}'
    + 'figure img,img{max-height:4.15in!important;max-width:100%!important;width:auto!important;height:auto!important;object-fit:contain!important;}'
    + 'table{width:100%!important;border-collapse:collapse!important;font-size:11pt!important;}'
    + 'thead{display:table-header-group;}tfoot{display:table-row-group;}'
    + slideSectionCss
    + '}'
    + '</style>';
  return src.replace(/<\/head>/i, () => presetCss + '</head>');
}

function lastToken(line) {
  const parts = line.trim().split(/\s+/);
  return parts[parts.length - 1];
}

const PATH_BUILD_OPS = new Set(['m', 'l', 'c', 'v', 'y', 'h', 're']);

function wrapUntaggedPrefix(content) {
  // Wrap any unmarked painting operations outside marked-content sequences
  // (BDC/BMC ... EMC) — covering both the untagged prefix AND mid-stream/trailing
  // gaps where Chromium Skia emits unmarked form controls (<select> text,
  // whitespace glyphs between <label> and <input>/<textarea>, or borders),
  // including untagged fills/strokes/text inside mixed q/BT frames before or after BDC.
  if (!/(?:^|[\s>])(?:BDC|BMC)\b/.test(content)) return null;

  const lines = content.split('\n');
  const out = [];
  let mcDepth = 0;
  let btStart = -1;
  let btPaints = false;
  let btHasMc = false;
  let btSpans = [];
  let pathStart = -1;
  const qStack = [];
  let changed = false;

  const wrapSpans = (spans) => {
    if (!spans.length) return;
    // Apply from highest index to lowest so earlier indices stay valid.
    const sorted = spans.slice().sort((a, b) => b[0] - a[0]);
    for (const [start, end] of sorted) {
      out.splice(end + 1, 0, 'EMC');
      out.splice(start, 0, '/Artifact BMC');
      changed = true;
    }
    spans.length = 0;
  };

  const flushMixedAncestors = () => {
    // Collect pending untagged spans from BT and any ancestor q frames that are about
    // to transition into mixed (hasMc = true) frames, then wrap them in reverse index order.
    const toWrap = [];
    if (btSpans.length) {
      for (const sp of btSpans) toWrap.push(sp);
      btSpans = [];
    }
    for (let i = 0; i < qStack.length; i += 1) {
      const f = qStack[i];
      if (f.untaggedSpans.length) {
        for (const sp of f.untaggedSpans) toWrap.push(sp);
        f.untaggedSpans = [];
      }
      f.hasMc = true;
    }
    if (toWrap.length) wrapSpans(toWrap);
  };

  const markAncestorsHasMc = () => {
    for (let i = 0; i < qStack.length; i += 1) qStack[i].hasMc = true;
  };

  for (const line of lines) {
    const trimmed = line.trim();
    const isMcOpen = /(?:^|[\s>])(?:BDC|BMC)\s*$/.test(trimmed);
    const isMcClose = trimmed === 'EMC';

    if (isMcOpen) {
      if (mcDepth === 0) {
        pathStart = -1;
        if (btStart >= 0) btHasMc = true;
        flushMixedAncestors();
      }
      mcDepth += 1;
      out.push(line);
      continue;
    }
    if (isMcClose) {
      mcDepth = Math.max(0, mcDepth - 1);
      pathStart = -1;
      out.push(line);
      continue;
    }

    if (mcDepth > 0) {
      out.push(line);
      continue;
    }

    // Outside any marked-content sequence (mcDepth === 0):
    if (trimmed === 'q') {
      pathStart = -1;
      qStack.push({ startIdx: out.length, paints: false, hasMc: false, untaggedSpans: [] });
      out.push(line);
      continue;
    }
    if (trimmed === 'Q') {
      pathStart = -1;
      out.push(line);
      if (qStack.length) {
        const frame = qStack.pop();
        if (frame.paints && !frame.hasMc) {
          out.splice(frame.startIdx, 0, '/Artifact BMC');
          out.push('EMC');
          changed = true;
          markAncestorsHasMc();
        } else if (frame.hasMc && frame.untaggedSpans.length) {
          wrapSpans(frame.untaggedSpans);
        }
      }
      continue;
    }
    if (trimmed === 'BT') {
      pathStart = -1;
      btStart = out.length;
      btPaints = false;
      btHasMc = false;
      btSpans = [];
      out.push(line);
      continue;
    }
    if (trimmed === 'ET') {
      pathStart = -1;
      out.push(line);
      if (btStart >= 0) {
        if (btPaints && !btHasMc) {
          out.splice(btStart, 0, '/Artifact BMC');
          out.push('EMC');
          changed = true;
          markAncestorsHasMc();
        } else if (btHasMc && btSpans.length) {
          wrapSpans(btSpans);
        }
        btStart = -1;
        btPaints = false;
        btHasMc = false;
        btSpans = [];
      }
      continue;
    }

    const tok = trimmed ? lastToken(trimmed) : '';
    if (btStart < 0 && PATH_BUILD_OPS.has(tok) && pathStart < 0) {
      pathStart = out.length;
    }
    out.push(line);
    if (tok === 'n') {
      pathStart = -1;
    } else if (tok && PAINTING_OPS.has(tok)) {
      const spanStart = (btStart < 0 && pathStart >= 0) ? pathStart : (out.length - 1);
      const spanEnd = out.length - 1;
      pathStart = -1;
      if (btStart >= 0) {
        btPaints = true;
        if (btHasMc) {
          wrapSpans([[spanStart, spanEnd]]);
        } else {
          btSpans.push([spanStart, spanEnd]);
        }
      } else if (qStack.length && !qStack[qStack.length - 1].hasMc) {
        const topFrame = qStack[qStack.length - 1];
        topFrame.paints = true;
        topFrame.untaggedSpans.push([spanStart, spanEnd]);
      } else {
        wrapSpans([[spanStart, spanEnd]]);
        markAncestorsHasMc();
      }
    }
  }

  if (!changed) return null;
  return out.join('\n');
}

/**
 * ISO 14289-1:2014 clause 7.21.7 (testNumber 2): Unicode values in a ToUnicode
 * CMap must be > 0 and never U+FEFF or U+FFFE. Chromium's Skia PDF backend
 * emits `<GID> <0000>` in `beginbfchar` for shaped Indic (e.g. Devanagari)
 * conjunct/matra glyphs even when they are already wrapped in `/ActualText`.
 * Replacing forbidden destinations with `<200D>` (Zero Width Joiner) satisfies
 * both 7.21.7-1 and 7.21.7-2 while preserving `/ActualText` reading/copy fidelity.
 */
function sanitizeToUnicodeCmapStream(cmapText) {
  if (typeof cmapText !== 'string' || !cmapText.includes('begincmap')) {
    return { text: cmapText, fixedCount: 0 };
  }
  let fixedCount = 0;
  let updated = cmapText.replace(/(\d+)\s+beginbfchar([\s\S]*?)endbfchar/g, (_whole, countStr, block) => {
    const replaced = block.replace(/<([0-9a-fA-F]+)>(\s+)<([0-9a-fA-F]+)>/g, (m, src, ws, dst) => {
      if (/^(?:0000|feff|fffe)$/i.test(dst)) {
        fixedCount += 1;
        return `<${src}>${ws}<200D>`;
      }
      return m;
    });
    return `${countStr} beginbfchar${replaced}endbfchar`;
  });
  updated = updated.replace(/(\d+)\s+beginbfrange([\s\S]*?)endbfrange/g, (_whole, countStr, block) => {
    const replaced = block.replace(
      /(<([0-9a-fA-F]+)>\s*<([0-9a-fA-F]+)>\s*)(?:\[([^\]]*)\]|<([0-9a-fA-F]+)>)/g,
      (m, prefix, lowHex, highHex, arrBody, scalarHex) => {
        if (arrBody !== undefined) {
          let arrChanged = false;
          const nextArr = arrBody.replace(/<([0-9a-fA-F]+)>/g, (am, hex) => {
            if (/^(?:0000|feff|fffe)$/i.test(hex)) {
              fixedCount += 1;
              arrChanged = true;
              return '<200D>';
            }
            return am;
          });
          return arrChanged ? `${prefix}[${nextArr}]` : m;
        }
        const low = parseInt(lowHex, 16);
        const high = parseInt(highHex, 16);
        const span = Number.isFinite(low) && Number.isFinite(high) && high >= low ? (high - low + 1) : 1;
        const startCp = scalarHex.length === 4 ? parseInt(scalarHex, 16) : NaN;
        const crossesForbidden = Number.isFinite(startCp) && (
          startCp === 0
          || (startCp <= 0xFEFF && startCp + span - 1 >= 0xFEFF)
          || (startCp <= 0xFFFE && startCp + span - 1 >= 0xFFFE)
        );
        if (!/^(?:0000|feff|fffe)$/i.test(scalarHex) && !crossesForbidden) return m;
        if (span > 1 && span <= 256 && Number.isFinite(startCp)) {
          const items = [];
          for (let i = 0; i < span; i += 1) {
            const cp = startCp + i;
            if (cp === 0 || cp === 0xFEFF || cp === 0xFFFE) {
              fixedCount += 1;
              items.push('<200D>');
            } else {
              items.push('<' + cp.toString(16).toUpperCase().padStart(4, '0') + '>');
            }
          }
          return `${prefix}[${items.join(' ')}]`;
        }
        fixedCount += 1;
        return `${prefix}<200D>`;
      },
    );
    return `${countStr} beginbfrange${replaced}endbfrange`;
  });
  return { text: updated, fixedCount };
}

const WTPDF_DECLARATION_URIS = Object.freeze({
  accessibility: 'http://pdfa.org/declarations/wtpdf#accessibility1.0',
  reuse: 'http://pdfa.org/declarations/wtpdf#reuse1.0',
});

function resolveWtpdfDeclarationUris(wtpdfDeclarations) {
  if (!Array.isArray(wtpdfDeclarations) || !wtpdfDeclarations.length) return [];
  const seen = new Set();
  const out = [];
  for (const raw of wtpdfDeclarations) {
    const key = String(raw || '').trim().toLowerCase();
    const uri = WTPDF_DECLARATION_URIS[key]
      || (key === WTPDF_DECLARATION_URIS.accessibility.toLowerCase() ? WTPDF_DECLARATION_URIS.accessibility : '')
      || (key === WTPDF_DECLARATION_URIS.reuse.toLowerCase() ? WTPDF_DECLARATION_URIS.reuse : '');
    if (uri && !seen.has(uri)) {
      seen.add(uri);
      out.push(uri);
    }
  }
  return out;
}

function buildXmpPacket(title, pdfuaPart, subject, wtpdfDeclarations) {
  const partNum = pdfuaPart === 2 || pdfuaPart === '2' ? 2 : (pdfuaPart === 1 || pdfuaPart === '1' ? 1 : null);
  const identification = partNum === 2
    ? `\n   <pdfuaid:part>2</pdfuaid:part>\n   <pdfuaid:rev>2024</pdfuaid:rev>`
    : (partNum === 1 ? `\n   <pdfuaid:part>1</pdfuaid:part>` : '');
  const description = (typeof subject === 'string' && subject.trim())
    ? `\n   <dc:description>\n    <rdf:Alt>\n     <rdf:li xml:lang="x-default">${xmlEscape(subject.trim().slice(0, 500))}</rdf:li>\n    </rdf:Alt>\n   </dc:description>`
    : '';
  const wtpdfUris = resolveWtpdfDeclarationUris(wtpdfDeclarations);
  const pdfdNs = wtpdfUris.length
    ? `\n    xmlns:pdfd="http://pdfa.org/declarations/"`
    : '';
  const wtpdfBlock = wtpdfUris.length
    ? `\n   <pdfd:declarations>\n    <rdf:Bag>${wtpdfUris.map((uri) => `\n     <rdf:li rdf:parseType="Resource">\n      <pdfd:conformsTo>${xmlEscape(uri)}</pdfd:conformsTo>\n     </rdf:li>`).join('')}\n    </rdf:Bag>\n   </pdfd:declarations>`
    : '';
  const xml = `<?xpacket begin="\uFEFF" id="W5M0MpCehiHzreSzNTczkc9d"?>
<x:xmpmeta xmlns:x="adobe:ns:meta/">
 <rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#">
  <rdf:Description rdf:about=""
    xmlns:dc="http://purl.org/dc/elements/1.1/"
    xmlns:pdfuaid="http://www.aiim.org/pdfua/ns/id/"${pdfdNs}>
   <dc:title>
    <rdf:Alt>
     <rdf:li xml:lang="x-default">${xmlEscape(title)}</rdf:li>
    </rdf:Alt>
   </dc:title>${description}${identification}${wtpdfBlock}
  </rdf:Description>
 </rdf:RDF>
</x:xmpmeta>
<?xpacket end="w"?>`;
  return Buffer.from(xml, 'utf8');
}

function finalizeTaggedPdfBytes(originalBuffer, opts) {
  const o = opts || {};
  const original = Buffer.isBuffer(originalBuffer) ? originalBuffer : Buffer.from(originalBuffer);
  const title = o.title || 'Accessible document';
  const pdfuaPart = o.pdfuaPart !== undefined ? o.pdfuaPart : (o.pdfuaId !== undefined ? o.pdfuaId : 1);
  const anchorTexts = o.anchorTexts || null;
  const text = original.toString('latin1');

  if (/\/Type\s*\/(?:XRef|ObjStm)\b/.test(text)) {
    throw new Error('Finalize expects a classic xref table without object streams.');
  }
  const startxrefIdx = text.lastIndexOf('startxref');
  if (startxrefIdx < 0) throw new Error('Finalize could not find startxref.');
  const prevStartMatch = /\d+/.exec(text.slice(startxrefIdx + 'startxref'.length));
  if (!prevStartMatch) throw new Error('Finalize could not read the xref offset.');
  const prevStart = Number(prevStartMatch[0]);

  const trailerIdx = text.lastIndexOf('trailer');
  if (trailerIdx < 0) throw new Error('Finalize could not find the trailer.');
  const trailerText = text.slice(trailerIdx, startxrefIdx);
  const sizeMatch = /\/Size\s+(\d+)/.exec(trailerText);
  const rootMatch = /\/Root\s+(\d+)\s+0\s+R/.exec(trailerText);
  if (!sizeMatch || !rootMatch) throw new Error('Finalize could not parse the trailer.');
  const infoMatch = /\/Info\s+(\d+)\s+0\s+R/.exec(trailerText);
  const size = Number(sizeMatch[1]);
  const rootNum = Number(rootMatch[1]);

  const objectSpans = new Map();
  const headerPattern = /(?:^|[\r\n])(\d+)\s+0\s+obj(?:\s|(?=[<\[(/%]))/g;
  let header;
  while ((header = headerPattern.exec(text)) !== null) {
    const num = Number(header[1]);
    const start = header.index + (/^[\r\n]/.test(header[0]) ? 1 : 0);
    const searchFrom = headerPattern.lastIndex;
    const nextEndobj = text.indexOf('endobj', searchFrom);
    if (nextEndobj < 0) throw new Error(`Finalize found no endobj for object ${num}.`);
    const dictSlice = text.slice(searchFrom, nextEndobj);
    const streamMatch = /(?:^|[\r\n\s>])stream\r?\n/.exec(dictSlice);
    let endIdx = nextEndobj;
    if (streamMatch) {
      const streamDataStart = searchFrom + streamMatch.index + streamMatch[0].length;
      const dictPrefix = dictSlice.slice(0, streamMatch.index);
      const lenMatch = /\/Length\s+(\d+)\b(?!\s+\d+\s+R)/.exec(dictPrefix);
      const minEndstreamPos = lenMatch ? (streamDataStart + Number(lenMatch[1])) : streamDataStart;
      let endstreamIdx = text.indexOf('endstream', minEndstreamPos);
      if (endstreamIdx < 0) endstreamIdx = text.indexOf('endstream', streamDataStart);
      if (endstreamIdx >= 0) {
        const afterStreamEndobj = text.indexOf('endobj', endstreamIdx + 'endstream'.length);
        if (afterStreamEndobj >= 0) endIdx = afterStreamEndobj;
      }
    }
    objectSpans.set(num, { start, end: endIdx + 'endobj'.length });
    headerPattern.lastIndex = endIdx + 'endobj'.length;
  }

  const replacementMap = new Map();
  const setReplacement = (num, bodyBuf) => {
    replacementMap.set(num, Buffer.isBuffer(bodyBuf) ? bodyBuf : Buffer.from(String(bodyBuf), 'latin1'));
  };
  const getObjectText = (num) => {
    if (replacementMap.has(num)) return replacementMap.get(num).toString('latin1');
    const span = objectSpans.get(num);
    return span ? text.slice(span.start, span.end) : '';
  };

  const catalogSpan = objectSpans.get(rootNum);
  if (!catalogSpan) throw new Error('Finalize could not locate the Catalog object.');
  const catalogSource = text.slice(catalogSpan.start, catalogSpan.end);
  if (/\/Metadata\b/.test(catalogSource)) {
    throw new Error('Finalize expects a Catalog without an existing Metadata entry.');
  }

  const contentNums = new Set();
  const toUnicodeNums = new Set();
  const pageStructParents = new Map();
  const pageToContentNums = new Map();
  for (const [objNum, span] of objectSpans) {
    const body = text.slice(span.start, span.end);
    const tuRef = /\/ToUnicode\s+(\d+)\s+0\s+R\b/.exec(body);
    if (tuRef) toUnicodeNums.add(Number(tuRef[1]));
    if (!/\/Type\s*\/Page\b/.test(body) || /\/Type\s*\/Pages\b/.test(body)) continue;
    const spMatch = /\/StructParents\s+(\d+)\b/.exec(body);
    if (spMatch) pageStructParents.set(objNum, Number(spMatch[1]));
    const pageStreams = [];
    const direct = /\/Contents\s+(\d+)\s+0\s+R/.exec(body);
    if (direct) {
      const sNum = Number(direct[1]);
      contentNums.add(sNum);
      pageStreams.push(sNum);
      pageToContentNums.set(objNum, pageStreams);
      continue;
    }
    const array = /\/Contents\s*\[([^\]]*)\]/.exec(body);
    if (array) {
      for (const ref of array[1].matchAll(/(\d+)\s+0\s+R/g)) {
        const sNum = Number(ref[1]);
        contentNums.add(sNum);
        pageStreams.push(sNum);
      }
      if (pageStreams.length) pageToContentNums.set(objNum, pageStreams);
    }
  }
  if (!contentNums.size) throw new Error('Finalize found no page content streams.');

  const inflatedContentStreams = new Map();
  const readInflatedStream = (num) => {
    if (inflatedContentStreams.has(num)) return inflatedContentStreams.get(num);
    const span = objectSpans.get(num);
    if (!span) return null;
    const body = text.slice(span.start, span.end);
    const streamIdx = body.indexOf('stream');
    if (streamIdx < 0) return null;
    const dictHeader = body.slice(0, streamIdx);
    const hasFilter = /\/Filter\b/.test(dictHeader);
    const isFlate = /\/Filter\s*(?:\/FlateDecode|\[\s*\/FlateDecode\s*\])/.test(dictHeader);
    if (hasFilter && !isFlate) return null;
    let dataStart = streamIdx + 'stream'.length;
    if (body[dataStart] === '\r') dataStart += 1;
    if (body[dataStart] === '\n') dataStart += 1;
    const dataEnd = body.lastIndexOf('endstream');
    if (dataEnd < 0) return null;
    const raw = original.subarray(span.start + dataStart, span.start + dataEnd);
    const inflated = isFlate
      ? zlib.inflateSync(raw, { maxOutputLength: 64 * 1024 * 1024 }).toString('latin1')
      : raw.toString('latin1');
    inflatedContentStreams.set(num, inflated);
    return inflated;
  };
  const writeInflatedStream = (num, newContent) => {
    inflatedContentStreams.set(num, newContent);
    const deflated = zlib.deflateSync(Buffer.from(newContent, 'latin1'));
    setReplacement(num, Buffer.concat([
      Buffer.from(`${num} 0 obj\n<</Filter /FlateDecode /Length ${deflated.length}>>\nstream\n`, 'latin1'),
      deflated,
      Buffer.from('\nendstream\nendobj\n', 'latin1'),
    ]));
  };

  let wrappedStreams = 0;
  for (const num of contentNums) {
    const span = objectSpans.get(num);
    if (!span) throw new Error(`Finalize could not locate content stream object ${num}.`);
    const inflated = readInflatedStream(num);
    if (inflated === null) continue;
    const rewritten = wrapUntaggedPrefix(inflated);
    if (rewritten === null) continue;
    writeInflatedStream(num, rewritten);
    wrappedStreams += 1;
  }

  let cmapEntriesFixed = 0;
  for (const num of toUnicodeNums) {
    const span = objectSpans.get(num);
    if (!span) continue;
    const body = text.slice(span.start, span.end);
    const streamIdx = body.indexOf('stream');
    if (streamIdx < 0) continue;
    let dataStart = streamIdx + 'stream'.length;
    if (body[dataStart] === '\r') dataStart += 1;
    if (body[dataStart] === '\n') dataStart += 1;
    const dataEnd = body.lastIndexOf('endstream');
    if (dataEnd < 0) continue;
    const isFlate = /\/Filter\s*\/FlateDecode\b/.test(body);
    let cmapStr;
    try {
      const raw = original.subarray(span.start + dataStart, span.start + dataEnd);
      cmapStr = isFlate ? zlib.inflateSync(raw, { maxOutputLength: 16 * 1024 * 1024 }).toString('latin1') : raw.toString('latin1');
    } catch (_) {
      continue;
    }
    const sanitized = sanitizeToUnicodeCmapStream(cmapStr);
    if (sanitized.fixedCount === 0) continue;
    cmapEntriesFixed += sanitized.fixedCount;
    const outStream = isFlate
      ? zlib.deflateSync(Buffer.from(sanitized.text, 'latin1'))
      : Buffer.from(sanitized.text, 'latin1');
    const dictHeader = isFlate
      ? `<</Filter /FlateDecode /Length ${outStream.length}>>`
      : `<</Length ${outStream.length}>>`;
    setReplacement(num, Buffer.concat([
      Buffer.from(`${num} 0 obj\n${dictHeader}\nstream\n`, 'latin1'),
      outStream,
      Buffer.from('\nendstream\nendobj\n', 'latin1'),
    ]));
  }

  let linkContentsAdded = 0;
  let linkFlagsFixed = 0;
  for (const [num] of objectSpans) {
    let body = getObjectText(num);
    if (!/\/Subtype\s*\/Link\b/.test(body)) continue;
    let changed = false;
    if (!/\/Contents\b/.test(body)) {
      let actionText = body;
      const actionRef = /\/A\s+(\d+)\s+0\s+R\b/.exec(body);
      if (actionRef) {
        const aBody = getObjectText(Number(actionRef[1]));
        if (aBody) actionText += '\n' + aBody;
      }
      const uri = /\/URI\s*\(((?:[^()\\]|\\.)*)\)/.exec(actionText);
      const uriText = uri ? uri[1].replace(/\\([()\\])/g, '$1') : '';
      let description = (anchorTexts && uriText && anchorTexts.get(uriText)) || uriText;
      if (!description) {
        const destMatch = /\/(?:Dest|D)\s*(?:\(((?:[^()\\]|\\.)*)\)|\/([^\s/\[\]<>()]+))/.exec(actionText);
        const destName = destMatch
          ? (destMatch[1] !== undefined ? destMatch[1].replace(/\\([()\\])/g, '$1') : destMatch[2])
          : '';
        if (destName) {
          const cleanDest = destName.replace(/^#/, '');
          let decodedDest = cleanDest;
          try { decodedDest = decodeURIComponent(cleanDest); } catch (_) {}
          description = (anchorTexts && (anchorTexts.get('#' + cleanDest) || anchorTexts.get('#' + decodedDest)))
            || ('Jump to ' + decodedDest);
        }
      }
      description = description || 'Link';
      body = body.replace(/\/Subtype\s*\/Link\b/, (m) => m + '\n/Contents ' + pdfTextString(description));
      linkContentsAdded += 1;
      changed = true;
    }
    if (!/\/F\s+\d+\b/.test(body)) {
      body = body.replace(/\/Subtype\s*\/Link\b/, (m) => m + '\n/F 4');
      linkFlagsFixed += 1;
      changed = true;
    }
    if (changed) {
      setReplacement(num, Buffer.from(body + '\n', 'latin1'));
    }
  }

  // ISO 14289-1:2014 clause 7.18.5 / ISO 32000-1 §14.8.4.4.2:
  // Every /Subtype /Link annotation must be enclosed in a /S /Link StructElem.
  // When HTML anchors carry DPUB-ARIA roles (e.g. role="doc-noteref" or role="doc-backlink"),
  // Chromium emits the enclosing StructElem as /S /NonStruct (or /S /Span) instead of /S /Link.
  // ONLY upgrade inline /NonStruct or /Span wrappers (NEVER structural containers like /LI, /TD,
  // /TH, /TR, /P, /Div, /Sect, nor children of /L or /TR, nor wrappers containing block StructElems)
  // so ISO 32005 Table 5 (L-Link, TR-Link, Link-P) can never be violated.
  let linkStructRolesFixed = 0;
  {
    const FORBIDDEN_LINK_PARENTS = new Set(['L', 'TR', 'Table', 'THead', 'TBody', 'TFoot', 'DL']);
    const FORBIDDEN_LINK_CHILDREN = new Set([
      'P', 'H', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6',
      'L', 'LI', 'LBody', 'Lbl', 'Table', 'TR', 'TH', 'TD', 'THead', 'TBody', 'TFoot',
      'Div', 'Sect', 'Part', 'Art', 'Document', 'BlockQuote', 'Caption', 'Note', 'FENote', 'Aside',
    ]);
    const roleOfObj = (num) => {
      const b = getObjectText(num);
      if (!b || !/\/Type\s*\/StructElem\b/.test(b)) return '';
      const sm = /\/S\s*\/([A-Za-z0-9_.-]+)/.exec(b);
      return sm ? sm[1] : '';
    };
    const linkAnnotNums = new Set();
    const indirectLinkObjrs = new Set();
    for (const [objNum] of objectSpans) {
      const b = getObjectText(objNum);
      if (/\/Subtype\s*\/Link\b/.test(b)) linkAnnotNums.add(objNum);
    }
    if (linkAnnotNums.size > 0) {
      for (const [objNum] of objectSpans) {
        const b = getObjectText(objNum);
        if (!/\/Type\s*\/OBJR\b/.test(b) || /\/Type\s*\/StructElem\b/.test(b)) continue;
        const oRefM = /\/Obj\s+(\d+)\s+0\s+R\b/.exec(b);
        if (oRefM && linkAnnotNums.has(Number(oRefM[1]))) indirectLinkObjrs.add(objNum);
      }
      for (const [seNum] of objectSpans) {
        const seBody = getObjectText(seNum);
        if (!/\/Type\s*\/StructElem\b/.test(seBody)) continue;
        const sMatch = /\/S\s*\/([A-Za-z0-9_.-]+)/.exec(seBody);
        const curRole = sMatch ? sMatch[1] : '';
        if (curRole !== 'NonStruct' && curRole !== 'Span' && curRole !== 'Reference') continue;
        // Never turn a direct child of /L, /TR, /Table etc. into /Link (prevents L-Link / TR-Link).
        const pMatch = /\/P\s+(\d+)\s+0\s+R\b/.exec(seBody);
        if (pMatch && FORBIDDEN_LINK_PARENTS.has(roleOfObj(Number(pMatch[1])))) continue;
        let ownsLinkObjr = false;
        for (const om of seBody.matchAll(/<<[^<>]*\/Type\s*\/OBJR[^<>]*\/Obj\s+(\d+)\s+0\s+R[^<>]*>>/g)) {
          if (linkAnnotNums.has(Number(om[1]))) { ownsLinkObjr = true; break; }
        }
        const kSectionM = /\/K\s*(?:\[([\s\S]*?)\]|(\d+)\s+0\s+R\b)/.exec(seBody);
        const kText = kSectionM ? (kSectionM[1] || (kSectionM[2] ? `${kSectionM[2]} 0 R` : '')) : '';
        if (!ownsLinkObjr && indirectLinkObjrs.size > 0 && kText) {
          for (const rm of kText.matchAll(/(\d+)\s+0\s+R\b/g)) {
            if (indirectLinkObjrs.has(Number(rm[1]))) { ownsLinkObjr = true; break; }
          }
        }
        if (!ownsLinkObjr) continue;
        // Never upgrade a wrapper that contains block-level StructElem children (prevents Link-P).
        let hasBlockChild = false;
        if (kText) {
          const strippedK = kText.replace(/<<[^<>]*\/Type\s*\/OBJR[^<>]*>>/g, '');
          for (const rm of strippedK.matchAll(/(\d+)\s+0\s+R\b/g)) {
            if (FORBIDDEN_LINK_CHILDREN.has(roleOfObj(Number(rm[1])))) { hasBlockChild = true; break; }
          }
        }
        if (hasBlockChild) continue;
        setReplacement(seNum, Buffer.from(seBody.replace(/\/S\s*\/(?:NonStruct|Span|Reference)\b/, '/S /Link') + '\n', 'latin1'));
        linkStructRolesFixed += 1;
      }
    }
  }

  // Matterhorn 09-004 / ISO 14289-1 §7.18.3 / ISO 14289-2 §8.9: ensure every /Type /Page
  // specifies /Tabs /S (follow document structure order) so keyboard & screen-reader tab
  // navigation matches the logical tag tree rather than raw visual coordinates.
  let pageTabOrdersFixed = 0;
  for (const [objNum] of objectSpans) {
    const body = getObjectText(objNum);
    if (!/\/Type\s*\/Page\b/.test(body) || /\/Type\s*\/Pages\b/.test(body)) continue;
    if (/\/Tabs\s*\/S\b/.test(body)) continue;
    const updatedPage = /\/Tabs\s*\/\w+\b/.test(body)
      ? body.replace(/\/Tabs\s*\/\w+\b/, '/Tabs /S')
      : body.replace(/\/Type\s*\/Page\b/, '/Type /Page\n/Tabs /S');
    setReplacement(objNum, Buffer.from(updatedPage + '\n', 'latin1'));
    pageTabOrdersFixed += 1;
  }

  const structRef = /\/StructTreeRoot\s+(\d+)\s+0\s+R/.exec(catalogSource);
  const structNum = structRef ? Number(structRef[1]) : null;
  const rolesPresent = Object.keys(NON_STANDARD_ROLES).filter(
    (role) => new RegExp(`/S\\s*/${role}\\b`).test(text),
  );
  if (rolesPresent.length) {
    if (structNum === null) throw new Error('Finalize found non-standard roles but no StructTreeRoot.');
    const structSource = getObjectText(structNum);
    if (!structSource) throw new Error('Finalize could not locate the StructTreeRoot object.');
    const inlineRoleMap = /\/RoleMap\s*<<([\s\S]*?)>>/.exec(structSource);
    const indirectRoleMap = !inlineRoleMap ? /\/RoleMap\s+(\d+)\s+0\s+R\b/.exec(structSource) : null;
    if (inlineRoleMap) {
      const missing = rolesPresent.filter((role) => !new RegExp(`/${role}\\b`).test(inlineRoleMap[1]));
      if (missing.length) {
        const extra = missing.map((role) => `/${role} /${NON_STANDARD_ROLES[role]}`).join(' ');
        setReplacement(structNum, Buffer.from(
          structSource.replace(/\/RoleMap\s*<<([\s\S]*?)>>/, (_, inner) => `/RoleMap <<${inner.trim()} ${extra}>>`) + '\n',
          'latin1',
        ));
      }
    } else if (indirectRoleMap) {
      const rmNum = Number(indirectRoleMap[1]);
      const rmSource = getObjectText(rmNum);
      if (rmSource) {
        const missing = rolesPresent.filter((role) => !new RegExp(`/${role}\\b`).test(rmSource));
        if (missing.length) {
          const extra = missing.map((role) => `/${role} /${NON_STANDARD_ROLES[role]}`).join(' ');
          setReplacement(rmNum, Buffer.from(
            rmSource.replace(/>>\s*endobj/, ` ${extra}>>\nendobj`) + '\n',
            'latin1',
          ));
        }
      }
    } else {
      const roleMap = rolesPresent.map((role) => `/${role} /${NON_STANDARD_ROLES[role]}`).join(' ');
      setReplacement(structNum, Buffer.from(
        structSource.replace('/Type /StructTreeRoot', `/Type /StructTreeRoot\n/RoleMap <<${roleMap}>>`) + '\n',
        'latin1',
      ));
    }
  }

  let nextObjectNumber = size;
  const structTypeOf = (objNum) => {
    const src = getObjectText(objNum);
    if (!src) return null;
    const found = /\/S\s*\/(\w+)/.exec(src);
    return found ? found[1] : null;
  };
  // Normalize invalid /NonStruct or /Div direct children inside /L (e.g., <ol><li> inside
  // role="doc-endnotes") to /LI so both ISO 14289-1 §7.2-19 and ISO 32005 Table 5 (<L>) pass,
  // and so the immediately following /LI -> /LBody normalizer wraps their body cleanly.
  let listItemsNormalized = 0;
  let listNumberingAdded = 0;
  for (const [num] of objectSpans) {
    const body = getObjectText(num);
    if (!/\/S\s*\/L\b/.test(body)) continue;
    const childRefs = [];
    const arrayKids = /\/K\s*\[([^\]]*)\]/.exec(body);
    if (arrayKids) {
      if (arrayKids[1].includes('<<')) continue;
      for (const m of arrayKids[1].matchAll(/(\d+)\s+0\s+R/g)) childRefs.push(Number(m[1]));
    } else {
      const singleRef = /\/K\s+(\d+)\s+0\s+R\b/.exec(body);
      if (singleRef) childRefs.push(Number(singleRef[1]));
    }
    let hasLblChild = false;
    for (const childRef of childRefs) {
      let childType = structTypeOf(childRef);
      if (childType === 'NonStruct' || childType === 'Div') {
        const childBody = getObjectText(childRef);
        if (childBody) {
          setReplacement(childRef, Buffer.from(childBody.replace(/\/S\s*\/(?:NonStruct|Div)\b/, '/S /LI') + '\n', 'latin1'));
          listItemsNormalized += 1;
          childType = 'LI';
        }
      }
      if (childType === 'LI' && !hasLblChild) {
        const liBody = getObjectText(childRef);
        const liArr = /\/K\s*\[([^\]]*)\]/.exec(liBody || '');
        const liRefs = liArr
          ? [...liArr[1].matchAll(/(\d+)\s+0\s+R/g)].map((m) => Number(m[1]))
          : (() => { const sr = /\/K\s+(\d+)\s+0\s+R\b/.exec(liBody || ''); return sr ? [Number(sr[1])] : []; })();
        if (liRefs.some((r) => structTypeOf(r) === 'Lbl')) hasLblChild = true;
      }
    }
    // ISO 14289-2:2024 Clause 8.2.5.25: when /LI children carry /Lbl elements,
    // the parent /L must specify a non-None /ListNumbering attribute.
    if (hasLblChild) {
      const curLBody = getObjectText(num);
      const indirectAMatch = /\/A\s+(\d+)\s+0\s+R\b/.exec(curLBody);
      if (/\/ListNumbering\s*\/None\b/.test(curLBody)) {
        setReplacement(num, Buffer.from(curLBody.replace(/\/ListNumbering\s*\/None\b/, '/ListNumbering /Decimal') + '\n', 'latin1'));
        listNumberingAdded += 1;
      } else if (indirectAMatch) {
        const attrObjNum = Number(indirectAMatch[1]);
        const attrBody = getObjectText(attrObjNum) || '';
        if (/\/ListNumbering\s*\/None\b/.test(attrBody)) {
          setReplacement(attrObjNum, Buffer.from(attrBody.replace(/\/ListNumbering\s*\/None\b/, '/ListNumbering /Decimal') + '\n', 'latin1'));
          listNumberingAdded += 1;
        } else if (!/\/ListNumbering\b/.test(attrBody)) {
          const updatedL = curLBody.replace(
            /\/A\s+\d+\s+0\s+R\b/,
            `/A [${attrObjNum} 0 R <</O /List /ListNumbering /Decimal>>]`,
          );
          setReplacement(num, Buffer.from(updatedL + '\n', 'latin1'));
          listNumberingAdded += 1;
        }
      } else if (!/\/ListNumbering\b/.test(curLBody)) {
        let updatedL;
        if (/\/A\s*\[/.test(curLBody)) {
          updatedL = curLBody.replace(/\/A\s*\[/, '/A [<</O /List /ListNumbering /Decimal>> ');
        } else if (/\/A\s*<<[\s\S]*?>>/.test(curLBody)) {
          updatedL = curLBody.replace(/\/A\s*(<<[\s\S]*?>>)/, '/A [$1 <</O /List /ListNumbering /Decimal>>]');
        } else {
          updatedL = curLBody.replace(/\/S\s*\/L\b/, '/S /L\n/A [<</O /List /ListNumbering /Decimal>>]');
        }
        setReplacement(num, Buffer.from(updatedL + '\n', 'latin1'));
        listNumberingAdded += 1;
      }
    }
  }

  const movedMcids = [];
  for (const [num] of objectSpans) {
    const body = getObjectText(num);
    if (!/\/S\s*\/LI\b/.test(body)) continue;
    const pgMatch = /\/Pg\s+(\d+)\s+0\s+R/.exec(body);
    const pgNum = pgMatch ? Number(pgMatch[1]) : null;
    const pgClause = pgMatch ? `\n/Pg ${pgMatch[1]} 0 R` : '';
    const arrayKids = /\/K\s*\[([^\]]*)\]/.exec(body);
    if (arrayKids) {
      if (arrayKids[1].includes('<<')) continue;
      const tokens = [];
      const tokenRe = /(\d+)\s+0\s+R|\b(\d+)\b/g;
      let tok;
      while ((tok = tokenRe.exec(arrayKids[1])) !== null) {
        if (tok[1] !== undefined) {
          tokens.push({ kind: 'ref', ref: Number(tok[1]), raw: `${tok[1]} 0 R` });
        } else {
          tokens.push({ kind: 'mcid', mcid: Number(tok[2]), raw: tok[2] });
        }
      }
      const labels = [];
      const existingBodies = [];
      const restTokens = [];
      let hasNonLblRef = false;
      for (const item of tokens) {
        if (item.kind === 'ref') {
          const type = structTypeOf(item.ref);
          if (type === 'Lbl') labels.push(item.raw);
          else if (type === 'LBody') existingBodies.push(item.raw);
          else {
            hasNonLblRef = true;
            restTokens.push(item);
          }
        } else {
          restTokens.push(item);
        }
      }
      const needsWrap = hasNonLblRef || (labels.length > 0 && existingBodies.length === 0 && restTokens.length > 0);
      if (!needsWrap || !restTokens.length) continue;
      const bodyNum = nextObjectNumber++;
      setReplacement(bodyNum, Buffer.from(
        `${bodyNum} 0 obj\n<</Type /StructElem\n/S /LBody\n/P ${num} 0 R${pgClause}\n`
          + `/K [${restTokens.map((item) => item.raw).join(' ')}]>>\nendobj\n`,
        'latin1',
      ));
      const newKids = [...labels, ...existingBodies, `${bodyNum} 0 R`].join(' ');
      setReplacement(num, Buffer.from(body.replace(/\/K\s*\[[^\]]*\]/, `/K [${newKids}]`) + '\n', 'latin1'));
      const mcidSet = new Set();
      for (const item of restTokens) {
        if (item.kind === 'mcid') {
          mcidSet.add(item.mcid);
          continue;
        }
        const childBody = getObjectText(item.ref);
        if (!childBody) continue;
        setReplacement(item.ref, Buffer.from(childBody.replace(/\/P\s+\d+\s+0\s+R/, `/P ${bodyNum} 0 R`) + '\n', 'latin1'));
      }
      if (mcidSet.size && pgNum !== null) {
        movedMcids.push({ pgNum, liNum: num, bodyNum, mcids: mcidSet });
      }
      continue;
    }
    const singleRef = /\/K\s+(\d+)\s+0\s+R\b/.exec(body);
    if (!singleRef) continue;
    const ref = Number(singleRef[1]);
    const type = structTypeOf(ref);
    if (type === 'Lbl' || type === 'LBody') continue;
    const bodyNum = nextObjectNumber++;
    setReplacement(bodyNum, Buffer.from(
      `${bodyNum} 0 obj\n<</Type /StructElem\n/S /LBody\n/P ${num} 0 R${pgClause}\n`
        + `/K ${ref} 0 R>>\nendobj\n`,
      'latin1',
    ));
    setReplacement(num, Buffer.from(body.replace(/\/K\s+\d+\s+0\s+R\b/, `/K ${bodyNum} 0 R`) + '\n', 'latin1'));
    const childBody = getObjectText(ref);
    if (childBody) {
      setReplacement(ref, Buffer.from(childBody.replace(/\/P\s+\d+\s+0\s+R/, `/P ${bodyNum} 0 R`) + '\n', 'latin1'));
    }
  }

  // Reusable helper to synchronize /ParentTree when MCIDs are re-parented (e.g. /LI -> /LBody)
  // or detached as /Artifact (e.g. graphics-only CSS table borders on /Table in PDF/UA-2).
  const applyParentTreeMoves = (movesList) => {
    if (!movesList.length || structNum === null) return;
    const movesByStructParents = new Map();
    for (const move of movesList) {
      const spKey = pageStructParents.get(move.pgNum);
      if (spKey === undefined) continue;
      if (!movesByStructParents.has(spKey)) movesByStructParents.set(spKey, []);
      movesByStructParents.get(spKey).push(move);
    }
    if (!movesByStructParents.size) return;
    const patchMcidArrayText = (arrText, moves) => {
      const entries = [];
      const entryRe = /(\d+\s+0\s+R|\bnull\b)/g;
      let em;
      while ((em = entryRe.exec(arrText)) !== null) entries.push(em[1]);
      let changed = false;
      for (const move of moves) {
        const fromRef = `${move.liNum} 0 R`;
        const toRef = move.toRef !== undefined ? move.toRef : `${move.bodyNum} 0 R`;
        for (const mcid of move.mcids) {
          if (mcid >= 0 && mcid < entries.length && entries[mcid] === fromRef) {
            entries[mcid] = toRef;
            changed = true;
          }
        }
      }
      return changed ? entries.join(' ') : null;
    };
    const structSource = getObjectText(structNum);
    const ptRef = /\/ParentTree\s+(\d+)\s+0\s+R\b/.exec(structSource);
    const queue = ptRef ? [Number(ptRef[1])] : [];
    const visited = new Set();
    while (queue.length) {
      const nodeNum = queue.shift();
      if (visited.has(nodeNum)) continue;
      visited.add(nodeNum);
      let nodeText = getObjectText(nodeNum);
      if (!nodeText) continue;
      const kidsM = /\/Kids\s*\[([^\]]*)\]/.exec(nodeText);
      if (kidsM) {
        for (const km of kidsM[1].matchAll(/(\d+)\s+0\s+R/g)) queue.push(Number(km[1]));
      }
      const numsIdx = nodeText.search(/\/Nums\s*\[/);
      if (numsIdx < 0) continue;
      const openBracket = nodeText.indexOf('[', numsIdx);
      if (openBracket < 0) continue;
      let depth = 0;
      let closeBracket = -1;
      for (let ci = openBracket; ci < nodeText.length; ci += 1) {
        if (nodeText[ci] === '[') depth += 1;
        else if (nodeText[ci] === ']') {
          depth -= 1;
          if (depth === 0) { closeBracket = ci; break; }
        }
      }
      if (closeBracket < 0) continue;
      const numsInner = nodeText.slice(openBracket + 1, closeBracket);
      const pairRe = /(\d+)\s+(?:(\d+)\s+0\s+R|\[([^\]]*)\])/g;
      let nodeChanged = false;
      const updatedNumsInner = numsInner.replace(pairRe, (full, keyStr, refStr, inlineArr) => {
        const spKey = Number(keyStr);
        const moves = movesByStructParents.get(spKey);
        if (!moves) return full;
        if (refStr !== undefined) {
          const arrNum = Number(refStr);
          const arrObjText = getObjectText(arrNum);
          const arrMatch = /\[([^\]]*)\]/.exec(arrObjText);
          if (arrMatch) {
            const patched = patchMcidArrayText(arrMatch[1], moves);
            if (patched !== null) {
              setReplacement(arrNum, Buffer.from(arrObjText.replace(/\[[^\]]*\]/, `[${patched}]`) + '\n', 'latin1'));
            }
          }
          return full;
        }
        if (inlineArr !== undefined) {
          const patched = patchMcidArrayText(inlineArr, moves);
          if (patched !== null) {
            nodeChanged = true;
            return `${keyStr} [${patched}]`;
          }
        }
        return full;
      });
      if (nodeChanged) {
        nodeText = nodeText.slice(0, openBracket + 1) + updatedNumsInner + nodeText.slice(closeBracket);
        setReplacement(nodeNum, Buffer.from(nodeText + '\n', 'latin1'));
      }
    }
  };
  applyParentTreeMoves(movedMcids);

  /*
   * PDF/UA-1 clause 7.3-1 & ISO 32005 / PDF/UA-2 §8.2.5.27:
   * 1) For HTML <figure><img alt="..."><figcaption>...</figcaption></figure>,
   *    Chromium emits an inner /Figure WITH /Alt wrapped inside an outer /Figure
   *    WITHOUT /Alt. Re-tag such wrapper /Figure elements as /Sect (non-transparent
   *    in ISO 32005:2023 so a sibling /Caption stays bound to the figure section rather
   *    than leaking to /Document; leaves real alt-less figures untouched).
   * 2) Similarly, upgrade any existing /Div that directly owns a /Caption child to /Sect.
   */
  const extractChildRefs = (objBody) => {
    const refs = [];
    const arr = /\/K\s*\[([^\]]*)\]/.exec(objBody || '');
    if (arr) {
      if (arr[1].includes('<<')) return refs;
      for (const m of arr[1].matchAll(/(\d+)\s+0\s+R/g)) refs.push(Number(m[1]));
    } else {
      const single = /\/K\s+(\d+)\s+0\s+R\b/.exec(objBody || '');
      if (single) refs.push(Number(single[1]));
    }
    return refs;
  };
  const hasDescendantFigureWithAlt = (refs, depth, seen) => {
    if (depth > 4) return false;
    for (const refNum of refs) {
      if (seen.has(refNum)) continue;
      seen.add(refNum);
      const childBody = getObjectText(refNum);
      if (!childBody) continue;
      if (/\/S\s*\/Figure\b/.test(childBody) && /\/(?:Alt|ActualText)\b/.test(childBody)) return true;
      if (/\/S\s*\/(?:Div|NonStruct|Sect|Part|Art|P|Span)\b/.test(childBody)) {
        const grandKids = extractChildRefs(childBody);
        if (grandKids.length && hasDescendantFigureWithAlt(grandKids, depth + 1, seen)) return true;
      }
    }
    return false;
  };
  let figureWrappersNormalized = 0;
  let captionContainersNormalized = 0;
  let middleCaptionsReordered = 0;
  for (const [num] of objectSpans) {
    const body = getObjectText(num);
    const isAltlessFigure = /\/S\s*\/Figure\b/.test(body) && !/\/(?:Alt|ActualText)\b/.test(body);
    const isDiv = /\/S\s*\/Div\b/.test(body);
    if (!isAltlessFigure && !isDiv) continue;
    const arrayKids = /\/K\s*\[([^\]]*)\]/.exec(body);
    const childRefs = extractChildRefs(body);
    if (!childRefs.length) continue;
    if (isAltlessFigure) {
      // Chromium emits an outer alt-less /Figure for HTML <figure> wrapping an inner /Figure WITH /Alt
      // (e.g., <img alt="..."> or <svg role="img" aria-label="...">). When <figure> also has CSS border
      // or background styling, Chromium attaches a direct decorative-box MCID alongside the inner /Figure
      // and /Caption children. Only real alt-less figures (without a descendant /Figure carrying /Alt) stay untouched.
      if (!hasDescendantFigureWithAlt(childRefs, 0, new Set([num]))) continue;
      const hasCaptionChild = childRefs.some((refNum) => structTypeOf(refNum) === 'Caption');
      setReplacement(num, Buffer.from(body.replace(/\/S\s*\/Figure\b/, hasCaptionChild ? '/S /Sect' : '/S /Div') + '\n', 'latin1'));
      figureWrappersNormalized += 1;
      if (hasCaptionChild) captionContainersNormalized += 1;
    } else if (isDiv) {
      const hasCaptionChild = childRefs.some((refNum) => structTypeOf(refNum) === 'Caption');
      if (!hasCaptionChild) continue;
      setReplacement(num, Buffer.from(body.replace(/\/S\s*\/Div\b/, '/S /Sect') + '\n', 'latin1'));
      captionContainersNormalized += 1;
    }
  }
  // ISO 14289-2:2024 Clause 8.2.5.27: when present, /Caption must be the first or last child
  // of its parent structure element (e.g., <figure><img/><figcaption/><img/></figure>).
  for (const [num] of objectSpans) {
    const body = getObjectText(num);
    if (!/\/S\s*\/(?:Sect|Figure|Table|Part|Art)\b/.test(body)) continue;
    const arrayKids = /\/K\s*\[([^\]]*)\]/.exec(body);
    if (!arrayKids || arrayKids[1].includes('<<')) continue;
    const tokens = [];
    const tokRe = /(\d+)\s+0\s+R|\b(\d+)\b/g;
    let tm;
    while ((tm = tokRe.exec(arrayKids[1])) !== null) {
      if (tm[1] !== undefined) tokens.push({ kind: 'ref', ref: Number(tm[1]), raw: `${tm[1]} 0 R` });
      else tokens.push({ kind: 'mcid', raw: tm[2] });
    }
    if (tokens.length < 3) continue;
    const midCaptionIdxs = [];
    for (let i = 1; i < tokens.length - 1; i += 1) {
      if (tokens[i].kind === 'ref' && structTypeOf(tokens[i].ref) === 'Caption') {
        midCaptionIdxs.push(i);
      }
    }
    if (!midCaptionIdxs.length) continue;
    const moved = [];
    const remaining = [];
    for (let i = 0; i < tokens.length; i += 1) {
      if (midCaptionIdxs.includes(i)) moved.push(tokens[i].raw);
      else remaining.push(tokens[i].raw);
    }
    const reordered = [...moved, ...remaining].join(' ');
    setReplacement(num, Buffer.from(body.replace(/\/K\s*\[[^\]]*\]/, `/K [${reordered}]`) + '\n', 'latin1'));
    middleCaptionsReordered += moved.length;
  }

  // Matterhorn 15-003 / ISO 14289-1 §7.5 / PDF/UA-2 §8.2.5.26:
  // Ensure every /S /TH table header cell carries an explicit /Scope (/Column or /Row)
  // attribute when neither /Scope nor /Headers is already declared.
  let tableHeaderScopesAdded = 0;
  {
    const thHasScopeOrHeaders = (thBody) => {
      if (/\/(?:Scope|Headers)\b/.test(thBody)) return true;
      const aRef = /\/A\s+(\d+)\s+0\s+R\b/.exec(thBody);
      if (aRef) {
        const aBody = getObjectText(Number(aRef[1])) || '';
        if (/\/(?:Scope|Headers)\b/.test(aBody)) return true;
      }
      const aArr = /\/A\s*\[([^\]]*)\]/.exec(thBody);
      if (aArr) {
        for (const rm of aArr[1].matchAll(/(\d+)\s+0\s+R/g)) {
          const refBody = getObjectText(Number(rm[1])) || '';
          if (/\/(?:Scope|Headers)\b/.test(refBody)) return true;
        }
      }
      return false;
    };
    const injectThScope = (thNum, scopeVal) => {
      const thBody = getObjectText(thNum);
      if (!thBody || thHasScopeOrHeaders(thBody)) return false;
      let updated;
      const indirectA = /\/A\s+(\d+)\s+0\s+R\b/.exec(thBody);
      if (indirectA) {
        updated = thBody.replace(/\/A\s+(\d+)\s+0\s+R\b/, `/A [$1 0 R <</O /Table /Scope /${scopeVal}>>]`);
      } else if (/\/A\s*\[/.test(thBody)) {
        if (/\/O\s*\/Table\b/.test(thBody)) {
          updated = thBody.replace(/\/O\s*\/Table\b/, `/O /Table /Scope /${scopeVal}`);
        } else {
          updated = thBody.replace(/\/A\s*\[/, `/A [<</O /Table /Scope /${scopeVal}>> `);
        }
      } else if (/\/A\s*<<[\s\S]*?>>/.test(thBody)) {
        if (/\/O\s*\/Table\b/.test(thBody)) {
          updated = thBody.replace(/\/O\s*\/Table\b/, `/O /Table /Scope /${scopeVal}`);
        } else {
          updated = thBody.replace(/\/A\s*(<<[\s\S]*?>>)/, `/A [$1 <</O /Table /Scope /${scopeVal}>>]`);
        }
      } else {
        updated = thBody.replace(/\/S\s*\/TH\b/, `/S /TH\n/A <</O /Table /Scope /${scopeVal}>>`);
      }
      setReplacement(thNum, Buffer.from(updated + '\n', 'latin1'));
      tableHeaderScopesAdded += 1;
      return true;
    };

    // Walk /TR rows to determine row vs column context for each /TH child.
    const thHandled = new Set();
    for (const [trNum] of objectSpans) {
      if (structTypeOf(trNum) !== 'TR') continue;
      const trBody = getObjectText(trNum);
      const cellRefs = extractChildRefs(trBody);
      if (!cellRefs.length) continue;
      const parentMatch = /\/P\s+(\d+)\s+0\s+R\b/.exec(trBody);
      const parentType = parentMatch ? structTypeOf(Number(parentMatch[1])) : null;
      const hasTd = cellRefs.some((r) => structTypeOf(r) === 'TD');
      const scopeForRow = (parentType === 'THead' || (parentType !== 'TFoot' && !hasTd)) ? 'Column' : 'Row';
      for (const cRef of cellRefs) {
        if (structTypeOf(cRef) === 'TH') {
          injectThScope(cRef, scopeForRow);
          thHandled.add(cRef);
        }
      }
    }
    // Catch any standalone /TH not directly linked from a /TR array (fallback to /Column).
    for (const [num] of objectSpans) {
      if (thHandled.has(num)) continue;
      if (structTypeOf(num) === 'TH') injectThScope(num, 'Column');
    }
  }

  // ISO 14289-1 §7.5 / ISO 32000-2 §14.8.5.7 / JAWS & PAC 2024 Complex Table Parity:
  // For complex PDF /Table trees (multi-row /THead or any /TH with /ColSpan > 1 or /RowSpan > 1),
  // solve the exact 2D occupancy grid, assign unique /ID byte strings to every /TH, register them
  // in StructTreeRoot /IDTree (merging any existing entries in ascending ASCII byte order per
  // ISO 32000-1 §7.9.6), and bind /Headers arrays onto every /TD and nested sub/row-header /TH.
  let complexTableHeaderLinksAdded = 0;
  let idTreeEntriesAdded = 0;
  if (structNum !== null) {
    const parseNameTreeEntries = (treeObjOrInline) => {
      const pairs = [];
      const seenNodes = new Set();
      const walkTree = (src, nodeNum) => {
        if (!src) return;
        if (nodeNum !== null) {
          if (seenNodes.has(nodeNum) || seenNodes.size > 256) return;
          seenNodes.add(nodeNum);
        }
        const namesM = /\/Names\s*\[([\s\S]*?)\]/.exec(src);
        if (namesM) {
          const entryRe = /(?:\(((?:[^()\\]|\\.)*)\)|<([0-9A-Fa-f\s]*)>)\s+(\d+)\s+0\s+R\b/g;
          let em;
          while ((em = entryRe.exec(namesM[1])) !== null) {
            const key = em[1] !== undefined ? decodePdfLiteralString(em[1]) : decodePdfHexString(em[2]);
            pairs.push({ id: key, num: Number(em[3]), rawKey: em[1] !== undefined ? `(${em[1]})` : `<${em[2]}>` });
          }
        }
        const kidsM = /\/Kids\s*\[([^\]]*)\]/.exec(src);
        if (kidsM) {
          for (const km of kidsM[1].matchAll(/(\d+)\s+0\s+R\b/g)) {
            const kNum = Number(km[1]);
            walkTree(getObjectText(kNum), kNum);
          }
        }
      };
      if (typeof treeObjOrInline === 'number') walkTree(getObjectText(treeObjOrInline), treeObjOrInline);
      else walkTree(treeObjOrInline, null);
      return pairs;
    };
    const existingStructForIdTree = getObjectText(structNum) || '';
    const existingIdTreeRef = /\/IDTree\s+(\d+)\s+0\s+R\b/.exec(existingStructForIdTree);
    const existingIdTreeInline = !existingIdTreeRef ? /\/IDTree\s*<<([\s\S]*?)>>/.exec(existingStructForIdTree) : null;
    const existingIdTreePairs = existingIdTreeRef
      ? parseNameTreeEntries(Number(existingIdTreeRef[1]))
      : (existingIdTreeInline ? parseNameTreeEntries(existingIdTreeInline[1]) : []);
    const readCellAttrNumber = (cellBody, keyName) => {
      const re = new RegExp(`\\/${keyName}\\s+(\\d+)\\b`);
      let m = re.exec(cellBody);
      if (m) return Math.max(1, Math.min(200, Number(m[1]) || 1));
      const indA = /\/A\s+(\d+)\s+0\s+R\b/.exec(cellBody);
      if (indA) {
        m = re.exec(getObjectText(Number(indA[1])) || '');
        if (m) return Math.max(1, Math.min(200, Number(m[1]) || 1));
      }
      const arrA = /\/A\s*\[([^\]]*)\]/.exec(cellBody);
      if (arrA) {
        for (const rm of arrA[1].matchAll(/(\d+)\s+0\s+R/g)) {
          m = re.exec(getObjectText(Number(rm[1])) || '');
          if (m) return Math.max(1, Math.min(200, Number(m[1]) || 1));
        }
      }
      return 1;
    };
    const cellHasHeadersAttr = (cellBody) => {
      if (/\/Headers\b/.test(cellBody)) return true;
      const indA = /\/A\s+(\d+)\s+0\s+R\b/.exec(cellBody);
      if (indA && /\/Headers\b/.test(getObjectText(Number(indA[1])) || '')) return true;
      const arrA = /\/A\s*\[([^\]]*)\]/.exec(cellBody);
      if (arrA) {
        for (const rm of arrA[1].matchAll(/(\d+)\s+0\s+R/g)) {
          if (/\/Headers\b/.test(getObjectText(Number(rm[1])) || '')) return true;
        }
      }
      return false;
    };
    const injectHeadersAttr = (cellNum, headerIds) => {
      if (!headerIds.length) return false;
      const cellBody = getObjectText(cellNum);
      if (!cellBody || cellHasHeadersAttr(cellBody)) return false;
      const hdrArr = `[${headerIds.map((id) => `(${id})`).join(' ')}]`;
      let updated;
      const indA = /\/A\s+(\d+)\s+0\s+R\b/.exec(cellBody);
      if (indA) {
        updated = cellBody.replace(/\/A\s+(\d+)\s+0\s+R\b/, (_m, refId) => `/A [${refId} 0 R <</O /Table /Headers ${hdrArr}>>]`);
      } else if (/\/A\s*\[/.test(cellBody)) {
        if (/\/O\s*\/Table\b/.test(cellBody)) {
          updated = cellBody.replace(/\/O\s*\/Table\b/, () => `/O /Table /Headers ${hdrArr}`);
        } else {
          updated = cellBody.replace(/\/A\s*\[/, () => `/A [<</O /Table /Headers ${hdrArr}>> `);
        }
      } else if (/\/A\s*<<[\s\S]*?>>/.test(cellBody)) {
        if (/\/O\s*\/Table\b/.test(cellBody)) {
          updated = cellBody.replace(/\/O\s*\/Table\b/, () => `/O /Table /Headers ${hdrArr}`);
        } else {
          updated = cellBody.replace(/\/A\s*(<<[\s\S]*?>>)/, (_m, dict) => `/A [${dict} <</O /Table /Headers ${hdrArr}>>]`);
        }
      } else {
        updated = cellBody.replace(/(\/S\s*\/(?:TD|TH)\b)/, (_m, sTag) => `${sTag}\n/A <</O /Table /Headers ${hdrArr}>>`);
      }
      setReplacement(cellNum, Buffer.from(updated + '\n', 'latin1'));
      complexTableHeaderLinksAdded += 1;
      return true;
    };

    const idTreePairs = [];
    const usedIds = new Set();
    for (const [objNum] of objectSpans) {
      const b = getObjectText(objNum);
      const idM = /\/ID\s*\(((?:[^()\\]|\\.)*)\)/.exec(b);
      if (idM) usedIds.add(idM[1]);
    }
    let complexTableSeq = 0;
    for (const [tblNum] of objectSpans) {
      if (structTypeOf(tblNum) !== 'Table') continue;
      // Collect ordered /TR rows inside /Table (walking through /THead, /TBody, /TFoot).
      const orderedRows = [];
      let theadRowCount = 0;
      const collectRows = (parentNum, inTHead, inTFoot, depth) => {
        if (depth > 4) return;
        for (const kidRef of extractChildRefs(getObjectText(parentNum))) {
          const kt = structTypeOf(kidRef);
          if (kt === 'TR') {
            const cells = extractChildRefs(getObjectText(kidRef))
              .filter((r) => { const ct = structTypeOf(r); return ct === 'TH' || ct === 'TD'; })
              .map((r) => {
                const cb = getObjectText(r);
                const role = structTypeOf(r);
                const exIdM = /\/ID\s*\(((?:[^()\\]|\\.)*)\)/.exec(cb);
                return {
                  num: r,
                  role,
                  colspan: readCellAttrNumber(cb, 'ColSpan'),
                  rowspan: readCellAttrNumber(cb, 'RowSpan'),
                  existingId: exIdM ? exIdM[1] : '',
                  id: '',
                  colStart: 0,
                  colEnd: 0,
                  rowIdx: orderedRows.length,
                  isColHeader: false,
                };
              });
            if (cells.length) {
              if (inTHead) theadRowCount += 1;
              const allTh = !inTFoot && cells.every((c) => c.role === 'TH');
              orderedRows.push({ cells, inTHead, inTFoot, allTh });
            }
          } else if (kt === 'THead' || kt === 'TBody' || kt === 'TFoot') {
            collectRows(kidRef, inTHead || kt === 'THead', inTFoot || kt === 'TFoot', depth + 1);
          }
        }
      };
      collectRows(tblNum, false, false, 0);
      if (!orderedRows.length) continue;

      const allThRowCount = orderedRows.filter((r) => r.allTh).length;
      const hasSpannedTh = orderedRows.some((r) => r.cells.some((c) => c.role === 'TH' && (c.colspan > 1 || c.rowspan > 1)));
      if (theadRowCount < 2 && allThRowCount < 2 && !hasSpannedTh) continue;

      complexTableSeq += 1;
      const grid = [];
      const pad = (n, w) => String(n).padStart(w, '0');
      let pdfHasSeenDataRow = false;
      let pdfHasSeenColHeaderRow = false;
      const pdfRowGroupBannerByRow = [];
      let pdfCurrentBanner = null;
      for (let rIdx = 0; rIdx < orderedRows.length; rIdx += 1) {
        if (!grid[rIdx]) grid[rIdx] = [];
        let cCursor = 0;
        const rowInfo = orderedRows[rIdx];
        const isBannerRow = !rowInfo.inTHead && !rowInfo.inTFoot && rowInfo.allTh
          && rowInfo.cells.length === 1 && rowInfo.cells[0].colspan >= 2 && pdfHasSeenColHeaderRow;
        for (const cell of rowInfo.cells) {
          while (grid[rIdx][cCursor]) cCursor += 1;
          cell.colStart = cCursor;
          cell.colEnd = cCursor + cell.colspan - 1;
          if (cell.role === 'TH') {
            cell.isRowGroupBanner = isBannerRow;
            cell.isColHeader = !isBannerRow && !rowInfo.inTFoot && (rowInfo.inTHead || (rowInfo.allTh && !pdfHasSeenDataRow));
            if (cell.isColHeader) pdfHasSeenColHeaderRow = true;
            if (cell.existingId) {
              cell.id = cell.existingId;
            } else {
              let cand = `allo_th_${pad(complexTableSeq, 3)}_${pad(rIdx, 3)}_${pad(cCursor, 2)}`;
              let dup = 1;
              while (usedIds.has(cand)) { cand = `allo_th_${pad(complexTableSeq, 3)}_${pad(rIdx, 3)}_${pad(cCursor, 2)}_${dup++}`; }
              usedIds.add(cand);
              cell.id = cand;
              const curTh = getObjectText(cell.num);
              if (curTh && !/\/ID\b/.test(curTh)) {
                setReplacement(cell.num, Buffer.from(curTh.replace(/\/S\s*\/TH\b/, () => `/S /TH\n/ID (${cand})`) + '\n', 'latin1'));
              }
            }
            idTreePairs.push({ id: cell.id, num: cell.num });
          }
          for (let dr = 0; dr < cell.rowspan; dr += 1) {
            const rr = rIdx + dr;
            if (!grid[rr]) grid[rr] = [];
            for (let dc = 0; dc < cell.colspan; dc += 1) {
              grid[rr][cCursor + dc] = cell;
            }
          }
          cCursor += cell.colspan;
        }
        if (isBannerRow) {
          pdfCurrentBanner = rowInfo.cells[0];
          pdfRowGroupBannerByRow[rIdx] = null;
        } else {
          pdfRowGroupBannerByRow[rIdx] = (!rowInfo.inTHead && !rowInfo.inTFoot) ? pdfCurrentBanner : null;
        }
        if (rowInfo.cells.some((c) => c.role === 'TD') && !rowInfo.inTHead) pdfHasSeenDataRow = true;
      }

      for (let rIdx = 0; rIdx < orderedRows.length; rIdx += 1) {
        const activeBanner = pdfRowGroupBannerByRow[rIdx];
        for (const cell of orderedRows[rIdx].cells) {
          const hdrIds = [];
          const pushId = (id) => { if (id && id !== cell.id && !hdrIds.includes(id)) hdrIds.push(id); };
          if (cell.role === 'TD') {
            for (let rr = 0; rr < rIdx; rr += 1) {
              const rowArr = grid[rr] || [];
              for (let cc = cell.colStart; cc <= cell.colEnd; cc += 1) {
                const cand = rowArr[cc];
                if (cand && cand.role === 'TH' && cand.isColHeader) pushId(cand.id);
              }
            }
            if (activeBanner && activeBanner.id) pushId(activeBanner.id);
            for (let cc = 0; cc < cell.colStart; cc += 1) {
              for (let rr = rIdx; rr < rIdx + cell.rowspan; rr += 1) {
                const cand = (grid[rr] || [])[cc];
                if (cand && cand.role === 'TH' && !cand.isColHeader && !cand.isRowGroupBanner) pushId(cand.id);
              }
            }
          } else if (cell.role === 'TH' && cell.isColHeader && rIdx > 0) {
            for (let rr = 0; rr < rIdx; rr += 1) {
              const rowArr = grid[rr] || [];
              for (let cc = cell.colStart; cc <= cell.colEnd; cc += 1) {
                const cand = rowArr[cc];
                if (cand && cand.role === 'TH' && cand.isColHeader && cand.rowIdx < rIdx) pushId(cand.id);
              }
            }
          } else if (cell.role === 'TH' && !cell.isColHeader && !cell.isRowGroupBanner && rIdx > 0) {
            for (let rr = 0; rr < rIdx; rr += 1) {
              const rowArr = grid[rr] || [];
              for (let cc = cell.colStart; cc <= cell.colEnd; cc += 1) {
                const cand = rowArr[cc];
                if (cand && cand.role === 'TH' && cand.isColHeader) pushId(cand.id);
              }
            }
            if (activeBanner && activeBanner.id) pushId(activeBanner.id);
            for (let cc = 0; cc < cell.colStart; cc += 1) {
              for (let rr = rIdx; rr < rIdx + cell.rowspan; rr += 1) {
                const cand = (grid[rr] || [])[cc];
                if (cand && cand.role === 'TH' && !cand.isColHeader && !cand.isRowGroupBanner) pushId(cand.id);
              }
            }
          }
          if (hdrIds.length) injectHeadersAttr(cell.num, hdrIds);
        }
      }
    }

    if (idTreePairs.length) {
      // Merge existing /IDTree entries + new /TH entries, deduplicated & sorted in ascending ASCII byte order (ISO 32000-1 §7.9.6).
      const byId = new Map();
      for (const p of existingIdTreePairs) {
        if (!byId.has(p.id)) byId.set(p.id, { num: p.num, rawKey: p.rawKey });
      }
      let addedNewCount = 0;
      for (const p of idTreePairs) {
        if (!byId.has(p.id)) {
          byId.set(p.id, { num: p.num, rawKey: `(${p.id})` });
          addedNewCount += 1;
        }
      }
      const sorted = [...byId.entries()].sort((a, b) => (a[0] < b[0] ? -1 : (a[0] > b[0] ? 1 : 0)));
      const idTreeNum = nextObjectNumber++;
      const namesList = sorted.map(([, val]) => `${val.rawKey} ${val.num} 0 R`).join(' ');
      setReplacement(idTreeNum, Buffer.from(`${idTreeNum} 0 obj\n<</Names [${namesList}]>>\nendobj\n`, 'latin1'));
      const curStruct = getObjectText(structNum);
      if (curStruct) {
        let nextStruct;
        if (/\/IDTree\s+\d+\s+0\s+R\b/.test(curStruct)) {
          nextStruct = curStruct.replace(/\/IDTree\s+\d+\s+0\s+R\b/, `/IDTree ${idTreeNum} 0 R`);
        } else if (/\/IDTree\s*<<[\s\S]*?>>/.test(curStruct)) {
          nextStruct = curStruct.replace(/\/IDTree\s*<<[\s\S]*?>>/, `/IDTree ${idTreeNum} 0 R`);
        } else {
          nextStruct = curStruct.replace('/Type /StructTreeRoot', `/Type /StructTreeRoot\n/IDTree ${idTreeNum} 0 R`);
        }
        setReplacement(structNum, Buffer.from(nextStruct + '\n', 'latin1'));
      }
      idTreeEntriesAdded = addedNewCount;
    }
  }

  /*
   * PDF/UA-2 MathML Associated Files (/AF) pass (verified 106/106 compliant on veraPDF PDF/UA-1):
   * Embeds each sanitized Presentation/Content MathML fragment as an /EmbeddedFile
   * (/Subtype /application#2Fmathml+xml) with a /Filespec (/F, /UF, /Desc, /AFRelationship /Supplement, /EF),
   * links /AF [filespecRef] onto the corresponding /S /Formula StructElem (upgrading Chromium's
   * sentinel-tagged <math> elements cleanly to /S /Formula with restored /Alt text, or matching
   * existing /Formula, math /Figure / /Div, or /Document fallbacks), and registers all filespecs
   * in Catalog /Names /EmbeddedFiles (lexicographically sorted per ISO 32000-1 §7.9.6).
   */
  const wantMathMlAf = o.attachMathMlAf !== false;
  const validMathFragments = [];
  let rejectedErrorMathCount = Number.isInteger(o.rejectedErrorMathCount) ? o.rejectedErrorMathCount : 0;
  let skippedTrivialMathCount = Number.isInteger(o.skippedTrivialMathCount) ? o.skippedTrivialMathCount : 0;
  if (wantMathMlAf && Array.isArray(o.mathMlFragments) && o.mathMlFragments.length) {
    let totalMathBytes = 0;
    for (const rawFrag of o.mathMlFragments) {
      if (isErrorMathMlFragment(rawFrag)) {
        rejectedErrorMathCount += 1;
        continue;
      }
      if (isTrivialPlainNumberMathMl(rawFrag)) {
        skippedTrivialMathCount += 1;
        continue;
      }
      if (validMathFragments.length >= MAX_MATHML_FRAGMENTS) break;
      const cleaned = sanitizeMathMlFragment(rawFrag);
      if (!cleaned) continue;
      const fragBytes = Buffer.byteLength(cleaned, 'utf8');
      if (totalMathBytes + fragBytes > MAX_MATHML_TOTAL_BYTES) break;
      validMathFragments.push(cleaned);
      totalMathBytes += fragBytes;
    }
  }

  const activeSentinelPrefix = (typeof o.mathSentinelPrefix === 'string' && o.mathSentinelPrefix.startsWith(MATHML_SENTINEL_PREFIX))
    ? o.mathSentinelPrefix
    : MATHML_SENTINEL_PREFIX;
  const sentinelTargets = new Map();
  for (const [num] of objectSpans) {
    const body = getObjectText(num);
    if (!/\/Type\s*\/StructElem\b/.test(body) || !/\/Alt\b/.test(body)) continue;
    const altVal = findPdfStringValueAfter(body, /\/Alt\b/);
    if (!altVal || !altVal.decoded.startsWith(activeSentinelPrefix)) continue;
    const rest = altVal.decoded.slice(activeSentinelPrefix.length);
    const sep = rest.indexOf('__|');
    if (sep < 0) continue;
    const idx = Number(rest.slice(0, sep));
    const cleanAlt = rest.slice(sep + 3);
    if (Number.isInteger(idx) && idx >= 0 && idx < validMathFragments.length && !sentinelTargets.has(idx)) {
      sentinelTargets.set(idx, { num, cleanAlt });
    } else {
      // Strip any stray/unmatched sentinel so internal markers never leak into output PDFs.
      const restored = body.slice(0, altVal.start) + pdfTextString(cleanAlt || 'Formula') + body.slice(altVal.end);
      setReplacement(num, Buffer.from(restored + '\n', 'latin1'));
    }
  }

  let mathMlAfAttached = 0;
  const attachedMathSpecs = [];
  const catalogAfRefs = [];
  if (validMathFragments.length) {
    for (let idx = 0; idx < validMathFragments.length; idx += 1) {
      const mathXml = validMathFragments[idx];
      const mathBuf = Buffer.from(mathXml, 'utf8');
      const filename = `formula-${idx + 1}.mml`;
      const desc = `MathML representation of formula ${idx + 1}`;
      const efNum = nextObjectNumber++;
      setReplacement(efNum, Buffer.concat([
        Buffer.from(
          `${efNum} 0 obj\n<</Type /EmbeddedFile /Subtype /application#2Fmathml+xml /Length ${mathBuf.length} /Params <</Size ${mathBuf.length}>>>>\nstream\n`,
          'latin1',
        ),
        mathBuf,
        Buffer.from('\nendstream\nendobj\n', 'latin1'),
      ]));
      const fsNum = nextObjectNumber++;
      setReplacement(fsNum, Buffer.from(
        `${fsNum} 0 obj\n<</Type /Filespec /F (${filename}) /UF (${filename}) /Desc (${desc}) /AFRelationship /Supplement /EF <</F ${efNum} 0 R /UF ${efNum} 0 R>>>>\nendobj\n`,
        'latin1',
      ));
      attachedMathSpecs.push({ idx, filename, efNum, fsNum, mathXml, linkedStructNum: null });
    }

    const usedStructNums = new Set();

    // Pass 1: Bind sentinel-tagged Chromium <math> elements -> /S /Formula + clean /Alt + /AF.
    for (const spec of attachedMathSpecs) {
      const target = sentinelTargets.get(spec.idx);
      if (!target) continue;
      let body = getObjectText(target.num);
      const altVal = findPdfStringValueAfter(body, /\/Alt\b/);
      const finalAlt = target.cleanAlt || extractMathMlAltText(spec.mathXml, spec.idx);
      if (altVal) {
        body = body.slice(0, altVal.start) + pdfTextString(finalAlt) + body.slice(altVal.end);
      } else {
        body = body.replace(/\/Type\s*\/StructElem\b/, (m) => `${m}\n/Alt ${pdfTextString(finalAlt)}`);
      }
      body = body.replace(/\/S\s*\/\w+/, '/S /Formula');
      body = attachAfRefToDictBody(body, `${spec.fsNum} 0 R`);
      setReplacement(target.num, Buffer.from(body + '\n', 'latin1'));
      spec.linkedStructNum = target.num;
      usedStructNums.add(target.num);
    }

    // Pass 2: Bind remaining specs to existing /S /Formula StructElems in document order.
    const existingFormulaNums = [];
    for (const [num] of objectSpans) {
      if (usedStructNums.has(num)) continue;
      const body = getObjectText(num);
      if (/\/Type\s*\/StructElem\b/.test(body) && /\/S\s*\/Formula\b/.test(body)) {
        existingFormulaNums.push(num);
      }
    }
    let formulaCursor = 0;
    for (const spec of attachedMathSpecs) {
      if (spec.linkedStructNum !== null) continue;
      if (formulaCursor >= existingFormulaNums.length) break;
      const targetNum = existingFormulaNums[formulaCursor++];
      let body = getObjectText(targetNum);
      if (!/\/(?:Alt|ActualText)\b/.test(body)) {
        const fallbackAlt = extractMathMlAltText(spec.mathXml, spec.idx);
        body = body.replace(/\/S\s*\/Formula\b/, (m) => `${m}\n/Alt ${pdfTextString(fallbackAlt)}`);
      }
      body = attachAfRefToDictBody(body, `${spec.fsNum} 0 R`);
      setReplacement(targetNum, Buffer.from(body + '\n', 'latin1'));
      spec.linkedStructNum = targetNum;
      usedStructNums.add(targetNum);
    }

    // Pass 3: Fallback for un-instrumented PDFs — math-labeled /Figure or /Div, then /Document + Catalog /AF.
    const unlinkedAfterFormula = attachedMathSpecs.filter((s) => s.linkedStructNum === null);
    if (unlinkedAfterFormula.length) {
      const mathFallbackNums = [];
      let documentStructNum = null;
      for (const [num] of objectSpans) {
        if (usedStructNums.has(num)) continue;
        const body = getObjectText(num);
        if (!/\/Type\s*\/StructElem\b/.test(body)) continue;
        if (documentStructNum === null && /\/S\s*\/Document\b/.test(body)) {
          documentStructNum = num;
        }
        if (/\/S\s*\/(?:Figure|Div)\b/.test(body)) {
          const altVal = findPdfStringValueAfter(body, /\/Alt\b/);
          const tVal = findPdfStringValueAfter(body, /\/T\b/);
          const label = ((altVal && altVal.decoded) || '') + ' ' + ((tVal && tVal.decoded) || '');
          if (/\b(?:math|formula|equation)\b/i.test(label)) {
            mathFallbackNums.push(num);
          }
        }
      }
      let fbCursor = 0;
      for (const spec of unlinkedAfterFormula) {
        if (fbCursor < mathFallbackNums.length) {
          const targetNum = mathFallbackNums[fbCursor++];
          const body = attachAfRefToDictBody(getObjectText(targetNum), `${spec.fsNum} 0 R`);
          setReplacement(targetNum, Buffer.from(body + '\n', 'latin1'));
          spec.linkedStructNum = targetNum;
          usedStructNums.add(targetNum);
        } else {
          if (documentStructNum !== null) {
            const docBody = attachAfRefToDictBody(getObjectText(documentStructNum), `${spec.fsNum} 0 R`);
            setReplacement(documentStructNum, Buffer.from(docBody + '\n', 'latin1'));
            spec.linkedStructNum = documentStructNum;
          }
          catalogAfRefs.push(`${spec.fsNum} 0 R`);
        }
      }
    }

    mathMlAfAttached = attachedMathSpecs.length;
  }

  const effectivePdfuaPart = pdfuaPart === 'auto'
    ? (attachedMathSpecs.length > 0 ? 2 : 1)
    : (pdfuaPart === 2 || pdfuaPart === '2' ? 2 : (pdfuaPart === 1 || pdfuaPart === '1' ? 1 : null));
  const claimPdfuaId = o.withholdPdfuaId === true
    ? false
    : (o.claimPdfuaId !== undefined ? Boolean(o.claimPdfuaId) : Boolean(effectivePdfuaPart));
  const xmpClaimPart = claimPdfuaId ? effectivePdfuaPart : null;

  // PDF/UA-2 (ISO 14289-2:2024) structural conformance when effectivePdfuaPart === 2:
  // 1) Clause 8.2.5.2: root /Document StructElem carries the PDF 2.0 standard namespace
  //    (http://iso.org/pdf2/ssn), registered in StructTreeRoot /Namespaces.
  // 2) Clause 8.8: internal document destinations (Outlines & GoTo links) carry PDF 2.0
  //    structure destinations (/SD [<structElemRef> /Fit]) alongside their /D fallback.
  let pdf2NamespaceAdded = false;
  let structDestinationsConverted = 0;
  let tableBorderMcidsArtifacted = 0;
  let transparentDocLeavesPromoted = 0;
  if (effectivePdfuaPart === 2 && structNum !== null) {
    const pdf2NsNum = nextObjectNumber++;
    setReplacement(pdf2NsNum, Buffer.from(
      `${pdf2NsNum} 0 obj\n<</Type /Namespace\n/NS (http://iso.org/pdf2/ssn)>>\nendobj\n`,
      'latin1',
    ));
    const curStructSrc = getObjectText(structNum);
    if (curStructSrc) {
      let nextStructSrc = curStructSrc;
      if (!/\/Namespaces\b/.test(nextStructSrc)) {
        nextStructSrc = nextStructSrc.replace('/Type /StructTreeRoot', `/Type /StructTreeRoot\n/Namespaces [${pdf2NsNum} 0 R]`);
      } else {
        nextStructSrc = nextStructSrc.replace(/\/Namespaces\s*\[([^\]]*)\]/, (_, inner) => `/Namespaces [${inner.trim()} ${pdf2NsNum} 0 R]`);
      }
      setReplacement(structNum, Buffer.from(nextStructSrc + '\n', 'latin1'));
      const rootKMatch = /\/K\s+(?:\[([^\]]*)\]|(\d+)\s+0\s+R)/.exec(curStructSrc);
      const rootKidNums = [];
      if (rootKMatch) {
        if (rootKMatch[2]) rootKidNums.push(Number(rootKMatch[2]));
        else if (rootKMatch[1]) {
          for (const m of rootKMatch[1].matchAll(/(\d+)\s+0\s+R/g)) rootKidNums.push(Number(m[1]));
        }
      }
      let docElemNum = null;
      for (const kidNum of rootKidNums) {
        const kidSrc = getObjectText(kidNum);
        if (kidSrc && /\/S\s*\/Document\b/.test(kidSrc)) {
          docElemNum = kidNum;
          if (!/\/NS\b/.test(kidSrc)) {
            setReplacement(kidNum, Buffer.from(
              kidSrc.replace('/S /Document', `/S /Document\n/NS ${pdf2NsNum} 0 R`) + '\n',
              'latin1',
            ));
          }
          pdf2NamespaceAdded = true;
          break;
        }
      }
      // Collect outline /SE anchors (pageNum, y -> structElemNum) and Catalog /Dests map
      // so both Outline items AND internal anchor /Link annotations (/Dest /id) get PDF 2.0
      // structure destinations (/SD [structRef /Fit]) per ISO 14289-2:2024 Clause 8.8.
      const seAnchors = [];
      const namedDests = new Map();
      const destsRefMatch = /\/Dests\s+(\d+)\s+0\s+R\b/.exec(catalogSource);
      const destsObjNum = destsRefMatch ? Number(destsRefMatch[1]) : null;
      if (destsObjNum !== null) {
        const destsSrc = getObjectText(destsObjNum) || '';
        for (const dm of destsSrc.matchAll(/\/([^\s/\[\]()<>]+)\s*(\[[^\]]+\])/g)) {
          namedDests.set(dm[1], dm[2]);
        }
      }
      for (const [objNum] of objectSpans) {
        const objSrc = getObjectText(objNum);
        if (!objSrc) continue;
        const seMatch = /\/SE\s+(\d+)\s+0\s+R\b/.exec(objSrc);
        const destMatch = /\/Dest\s*\[(\d+)\s+0\s+R\s+\/XYZ\s+[-\d.]+\s+([-\d.]+)/.exec(objSrc);
        if (seMatch && destMatch) {
          seAnchors.push({ pageNum: Number(destMatch[1]), y: Number(destMatch[2]), structNum: Number(seMatch[1]) });
        }
      }
      const matchStructForDestArray = (destArray) => {
        const dm = /\[(\d+)\s+0\s+R(?:\s+\/XYZ\s+[-\d.]+\s+([-\d.]+))?/.exec(destArray || '');
        if (dm && seAnchors.length) {
          const pg = Number(dm[1]);
          const y = dm[2] !== undefined ? Number(dm[2]) : null;
          let best = null;
          let bestDist = Infinity;
          for (const a of seAnchors) {
            if (a.pageNum !== pg) continue;
            const d = y !== null ? Math.abs(a.y - y) : 0;
            if (d < bestDist) { bestDist = d; best = a.structNum; }
          }
          if (best !== null && bestDist <= 48) return best;
        }
        return docElemNum;
      };
      // Convert internal /Dest [...] outline items, named /Dest /name links, and GoTo links
      // to ISO 32000-2 structure destinations (/SD [structRef /Fit]).
      let convertedNamedDestLink = false;
      for (const [objNum] of objectSpans) {
        const objSrc = getObjectText(objNum);
        if (!objSrc) continue;
        if (/\/Dest\s*\[[^\]]+\]/.test(objSrc) && !/\/SD\s*\[/.test(objSrc)) {
          const seMatch = /\/SE\s+(\d+)\s+0\s+R\b/.exec(objSrc);
          const destMatch = /\/Dest\s*(\[[^\]]+\])/.exec(objSrc);
          const targetStruct = seMatch ? Number(seMatch[1]) : matchStructForDestArray(destMatch && destMatch[1]);
          if (targetStruct !== null && destMatch) {
            const updatedObj = objSrc.replace(
              /\/Dest\s*\[[^\]]+\]/,
              `/A <</S /GoTo /D ${destMatch[1]} /SD [${targetStruct} 0 R /Fit]>>`,
            );
            setReplacement(objNum, Buffer.from(updatedObj + '\n', 'latin1'));
            structDestinationsConverted += 1;
          }
        } else if (/\/Subtype\s*\/Link\b/.test(objSrc) && /\/Dest\s+\/([^\s/\[\]()<>]+)/.test(objSrc) && !/\/SD\s*\[/.test(objSrc)) {
          const nameMatch = /\/Dest\s+\/([^\s/\[\]()<>]+)/.exec(objSrc);
          const destArr = nameMatch ? namedDests.get(nameMatch[1]) : null;
          const targetStruct = matchStructForDestArray(destArr);
          if (targetStruct !== null) {
            const dPart = destArr ? `/D ${destArr} ` : '';
            const updatedObj = objSrc.replace(
              /\/Dest\s+\/[^\s/\[\]()<>]+/,
              `/A <</S /GoTo ${dPart}/SD [${targetStruct} 0 R /Fit]>>`,
            );
            setReplacement(objNum, Buffer.from(updatedObj + '\n', 'latin1'));
            structDestinationsConverted += 1;
            convertedNamedDestLink = true;
          }
        } else if (/\/S\s*\/GoTo\b/.test(objSrc) && /\/D\s*\[[^\]]+\]/.test(objSrc) && !/\/SD\s*\[/.test(objSrc)) {
          const seMatch = /\/SE\s+(\d+)\s+0\s+R\b/.exec(objSrc);
          const dMatch = /\/D\s*(\[[^\]]+\])/.exec(objSrc);
          const targetStruct = seMatch ? Number(seMatch[1]) : matchStructForDestArray(dMatch && dMatch[1]);
          if (targetStruct !== null) {
            const updatedObj = objSrc.replace(
              /(\/S\s*\/GoTo\b)/,
              `$1 /SD [${targetStruct} 0 R /Fit]`,
            );
            setReplacement(objNum, Buffer.from(updatedObj + '\n', 'latin1'));
            structDestinationsConverted += 1;
          }
        }
      }
      // Preserve /Catalog /Dests named destinations so external deep links (#section-1) keep working;
      // upgrade bare destination arrays to ISO 32000-2 §12.3.2.3 dicts carrying /SD structure destinations.
      if (convertedNamedDestLink && destsObjNum !== null) {
        const destsSrc = getObjectText(destsObjNum) || '';
        const upgradedDests = destsSrc.replace(/\/([^\s/\[\]()<>]+)\s*(\[[^\]]+\])/g, (whole, name, arr) => {
          const targetStruct = matchStructForDestArray(arr);
          if (targetStruct === null) return whole;
          return `/${name} <</D ${arr} /SD [${targetStruct} 0 R /Fit]>>`;
        });
        if (upgradedDests && upgradedDests !== destsSrc) {
          setReplacement(destsObjNum, Buffer.from(upgradedDests + '\n', 'latin1'));
        }
      }

      // 3) ISO 32005:2023 Table 5 (Table/THead/TBody/TFoot/TR/L/Document/Part/Art/Sect/Aside/BlockQuote-content):
      //    Chromium Skia tags CSS border-collapse grid rectangles on /Table (including multi-page /MCR dicts),
      //    zebra-stripe row backgrounds (`tbody tr:nth-child(even) { background: ... }`) on /TR / /TBody,
      //    and CSS box borders/backgrounds on styled <figure>/<section> (/Sect) as direct graphics-only MCIDs.
      //    Re-tag those pure-graphics MCIDs as /Artifact BMC and detach them from the container and /ParentTree
      //    (never dropping any block that contains text operators \bBT\b).
      const tableArtifactMoves = [];
      const findMcidBlock = (streamStr, targetMcid) => {
        const openRe = new RegExp(`\\/\\w+\\s*<<[^>]*?\\/MCID\\s+${targetMcid}\\b[^>]*?>>\\s*BDC\\b`);
        const om = openRe.exec(streamStr);
        if (!om) return null;
        const bodyStart = om.index + om[0].length;
        const opRe = /\b(?:BMC|BDC|EMC)\b/g;
        opRe.lastIndex = bodyStart;
        let depth = 1, opm;
        while ((opm = opRe.exec(streamStr)) !== null) {
          if (opm[0] === 'EMC') {
            depth -= 1;
            if (depth === 0) {
              return {
                start: om.index,
                openEnd: bodyStart,
                closeStart: opm.index,
                end: opm.index + 3,
                inner: streamStr.slice(bodyStart, opm.index),
              };
            }
          } else {
            depth += 1;
          }
        }
        return null;
      };
      for (const [tableNum] of objectSpans) {
        const tBody = getObjectText(tableNum);
        if (!/\/S\s*\/(?:Table|THead|TBody|TFoot|TR|L|Document|Part|Art|Sect|Aside|BlockQuote)\b/.test(tBody)) continue;
        const pgMatch = /\/Pg\s+(\d+)\s+0\s+R\b/.exec(tBody);
        const defaultPgNum = pgMatch ? Number(pgMatch[1]) : null;
        const arrayKids = /\/K\s*\[([^\]]*)\]/.exec(tBody);
        if (!arrayKids) continue;
        const tokens = [];
        const tokRe = /(<<[\s\S]*?>>)|(\d+)\s+0\s+R|\b(\d+)\b/g;
        let tm;
        while ((tm = tokRe.exec(arrayKids[1])) !== null) {
          if (tm[1] !== undefined) {
            const dict = tm[1];
            const isMcr = /\/Type\s*\/MCR\b/.test(dict);
            const mcrMcidM = isMcr && /\/MCID\s+(\d+)\b/.exec(dict);
            const mcrPgM = isMcr && /\/Pg\s+(\d+)\s+0\s+R\b/.exec(dict);
            const mcrPg = mcrPgM ? Number(mcrPgM[1]) : defaultPgNum;
            if (isMcr && mcrMcidM && mcrPg) {
              tokens.push({ kind: 'mcid', mcid: Number(mcrMcidM[1]), pgNum: mcrPg, raw: dict });
            } else {
              tokens.push({ kind: 'other', raw: dict });
            }
          } else if (tm[2] !== undefined) {
            tokens.push({ kind: 'ref', raw: `${tm[2]} 0 R` });
          } else if (defaultPgNum) {
            tokens.push({ kind: 'mcid', mcid: Number(tm[3]), pgNum: defaultPgNum, raw: tm[3] });
          } else {
            tokens.push({ kind: 'other', raw: tm[3] });
          }
        }
        const removedByPage = new Map();
        const keptRaw = [];
        for (const tok of tokens) {
          if (tok.kind !== 'mcid') {
            keptRaw.push(tok.raw);
            continue;
          }
          const streamNums = pageToContentNums.get(tok.pgNum) || [];
          let artifacted = false;
          for (const sNum of streamNums) {
            const curStream = readInflatedStream(sNum);
            if (!curStream) continue;
            const blk = findMcidBlock(curStream, tok.mcid);
            if (!blk) continue;
            // Only artifact if the marked-content block has zero text objects (pure borders/fills).
            if (!/\bBT\b/.test(blk.inner)) {
              const updatedStream = curStream.slice(0, blk.start)
                + '/Artifact BMC'
                + blk.inner
                + 'EMC'
                + curStream.slice(blk.end);
              writeInflatedStream(sNum, updatedStream);
              artifacted = true;
              break;
            }
          }
          if (artifacted) {
            if (!removedByPage.has(tok.pgNum)) removedByPage.set(tok.pgNum, new Set());
            removedByPage.get(tok.pgNum).add(tok.mcid);
            tableBorderMcidsArtifacted += 1;
          } else {
            keptRaw.push(tok.raw);
          }
        }
        if (removedByPage.size) {
          setReplacement(tableNum, Buffer.from(
            tBody.replace(/\/K\s*\[[^\]]*\]/, `/K [${keptRaw.join(' ')}]`) + '\n',
            'latin1',
          ));
          for (const [pg, mcids] of removedByPage.entries()) {
            tableArtifactMoves.push({ pgNum: pg, liNum: tableNum, toRef: 'null', mcids });
          }
        }
      }
      if (tableArtifactMoves.length) {
        applyParentTreeMoves(tableArtifactMoves);
      }

      // 4) ISO 32005:2023 Table 5 (Document/Part/Art/Sect/Aside/BlockQuote-content):
      //    /NonStruct and /Div are transparent in PDF 2.0, so nested /NonStruct chains
      //    (e.g. HTML <dl><dt><dd>, <details><summary>, or bare <div> text inside
      //    <main>/<article>/<section>/<aside>/<blockquote>) leak bare content items into
      //    grouping containers that forbid direct content. Promote leaf transparent wrappers
      //    that directly own MCID/MCR content items to /P.
      {
        const extractChildInfo = (objText) => {
          const refs = [];
          let hasDirectContent = false;
          const arrM = /\/K\s*\[([^\]]*)\]/.exec(objText);
          if (arrM) {
            if (/\/Type\s*\/MCR\b/.test(arrM[1])) hasDirectContent = true;
            const tokRe = /(\d+)\s+0\s+R|\b(\d+)\b/g;
            let tm;
            while ((tm = tokRe.exec(arrM[1])) !== null) {
              if (tm[1] !== undefined) refs.push(Number(tm[1]));
              else hasDirectContent = true;
            }
            return { refs, hasDirectContent };
          }
          const singleRef = /\/K\s+(\d+)\s+0\s+R\b/.exec(objText);
          if (singleRef) {
            refs.push(Number(singleRef[1]));
            return { refs, hasDirectContent: false };
          }
          if (/\/K\s+\d+\b/.test(objText) || /\/K\s*<<[\s\S]*?\/Type\s*\/MCR\b/.test(objText)) {
            hasDirectContent = true;
          }
          return { refs, hasDirectContent };
        };
        const GROUPING_NO_CONTENT = new Set(['Document', 'Part', 'Art', 'Sect', 'Aside', 'BlockQuote']);
        const BLOCK_ROLES = new Set(['P', 'H', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'Table', 'L', 'Sect', 'Div', 'NonStruct', 'BlockQuote', 'Aside', 'Part', 'Art', 'Figure', 'Caption', 'Title', 'FENote', 'Note']);
        const mixedTransparentMoves = [];
        const wrapDirectContentKids = (containerNum, containerText) => {
          const arrM = /\/K\s*\[([\s\S]*?)\]/.exec(containerText);
          const pgM = /\/Pg\s+(\d+)\s+0\s+R\b/.exec(containerText);
          const defaultPg = pgM ? Number(pgM[1]) : null;
          if (!arrM) return false;
          const body = arrM[1];
          const tokRe = /<<([^<>]*\/Type\s*\/MCR\b[^<>]*)>>|(\d+)\s+0\s+R|\b(\d+)\b/g;
          const newKids = [];
          let runPg = null;
          let runMcids = [];
          let wrappedAny = false;
          const flushRun = () => {
            if (!runMcids.length || !runPg) { runMcids = []; runPg = null; return; }
            const pNum = nextObjectNumber++;
            const pK = runMcids.length === 1 ? String(runMcids[0]) : `[${runMcids.join(' ')}]`;
            setReplacement(pNum, Buffer.from(
              `${pNum} 0 obj\n<</Type /StructElem\n/S /P\n/NS ${pdf2NsNum} 0 R\n/P ${containerNum} 0 R\n/Pg ${runPg} 0 R\n/K ${pK}>>\nendobj\n`,
              'latin1',
            ));
            newKids.push(`${pNum} 0 R`);
            mixedTransparentMoves.push({ pgNum: runPg, liNum: containerNum, toRef: `${pNum} 0 R`, mcids: new Set(runMcids) });
            transparentDocLeavesPromoted += 1;
            wrappedAny = true;
            runMcids = [];
            runPg = null;
          };
          let tm;
          while ((tm = tokRe.exec(body)) !== null) {
            if (tm[1] !== undefined) {
              const mPg = /\/Pg\s+(\d+)\s+0\s+R\b/.exec(tm[1]);
              const mId = /\/MCID\s+(\d+)\b/.exec(tm[1]);
              if (mPg && mId) {
                const pgVal = Number(mPg[1]);
                if (runPg !== null && runPg !== pgVal) flushRun();
                runPg = pgVal;
                runMcids.push(Number(mId[1]));
              } else {
                flushRun();
                newKids.push(`<<${tm[1]}>>`);
              }
            } else if (tm[2] !== undefined) {
              flushRun();
              newKids.push(`${tm[2]} 0 R`);
            } else if (tm[3] !== undefined && defaultPg !== null) {
              if (runPg !== null && runPg !== defaultPg) flushRun();
              runPg = defaultPg;
              runMcids.push(Number(tm[3]));
            } else if (tm[3] !== undefined) {
              flushRun();
              newKids.push(tm[3]);
            }
          }
          flushRun();
          if (wrappedAny) {
            setReplacement(containerNum, Buffer.from(
              containerText.replace(/\/K\s*\[[\s\S]*?\]/, `/K [${newKids.join(' ')}]`) + '\n',
              'latin1',
            ));
          }
          return wrappedAny;
        };
        const bfs = [];
        const seen = new Set();
        for (const [grpNum] of objectSpans) {
          const grpType = structTypeOf(grpNum);
          if (!GROUPING_NO_CONTENT.has(grpType)) continue;
          const grpText = getObjectText(grpNum);
          if (!grpText) continue;
          seen.add(grpNum);
          const grpInfo = extractChildInfo(grpText);
          if (grpInfo.hasDirectContent) {
            wrapDirectContentKids(grpNum, grpText);
          }
          for (const r of grpInfo.refs) bfs.push(r);
        }
        while (bfs.length) {
          const curNum = bfs.shift();
          if (seen.has(curNum)) continue;
          seen.add(curNum);
          const curType = structTypeOf(curNum);
          if (curType !== 'NonStruct' && curType !== 'Div') continue;
          const curText = getObjectText(curNum);
          if (!curText) continue;
          const info = extractChildInfo(curText);
          const hasBlockChild = info.refs.some((r) => BLOCK_ROLES.has(structTypeOf(r)));
          if (info.hasDirectContent && !hasBlockChild) {
            setReplacement(curNum, Buffer.from(
              curText.replace(/\/S\s*\/(?:NonStruct|Div)\b/, '/S /P') + '\n',
              'latin1',
            ));
            transparentDocLeavesPromoted += 1;
          } else {
            if (info.hasDirectContent && hasBlockChild) {
              // Mixed transparent container (direct MCIDs or /MCR dicts + block StructElem children):
              // wrap ONLY direct content items into child /P nodes so block children are never nested inside /P.
              wrapDirectContentKids(curNum, curText);
            }
            for (const r of info.refs) {
              if (!seen.has(r)) bfs.push(r);
            }
          }
        }
        // Normalize Chromium /LI omissions (ISO 32005 Table 5 LI-Span/LI-P + ISO 14289-2 8.2.5.25):
        // when CSS grid / list-style:none causes Chromium to emit Span/P/MCID directly inside /LI
        // without an /LBody wrapper, wrap those non-Lbl/non-LBody children into a valid /LBody.
        for (const liNum of Array.from(objectSpans.keys())) {
          if (structTypeOf(liNum) !== 'LI') continue;
          const liText = getObjectText(liNum);
          if (!liText) continue;
          const liPgM = /\/Pg\s+(\d+)\s+0\s+R\b/.exec(liText);
          const liDefaultPg = liPgM ? Number(liPgM[1]) : null;
          const arrM = /\/K\s*\[([\s\S]*?)\]/.exec(liText);
          const singleRefM = !arrM ? /\/K\s+(\d+)\s+0\s+R\b/.exec(liText) : null;
          const singleMcidM = (!arrM && !singleRefM) ? /\/K\s+(\d+)\b(?!\s+\d+\s+R)/.exec(liText) : null;
          const bodyTokens = arrM
            ? arrM[1]
            : (singleRefM ? `${singleRefM[1]} 0 R` : (singleMcidM ? singleMcidM[1] : ''));
          if (!bodyTokens) continue;
          const tokRe = /<<([^<>]*\/Type\s*\/MCR\b[^<>]*)>>|(\d+)\s+0\s+R|\b(\d+)\b/g;
          const kept = [];
          const movedKids = [];
          const movedRefs = [];
          const mcidsByPg = new Map();
          let tm;
          while ((tm = tokRe.exec(bodyTokens)) !== null) {
            if (tm[1] !== undefined) {
              movedKids.push(`<<${tm[1]}>>`);
              const mPg = /\/Pg\s+(\d+)\s+0\s+R\b/.exec(tm[1]);
              const mId = /\/MCID\s+(\d+)\b/.exec(tm[1]);
              if (mPg && mId) {
                const pgVal = Number(mPg[1]);
                if (!mcidsByPg.has(pgVal)) mcidsByPg.set(pgVal, new Set());
                mcidsByPg.get(pgVal).add(Number(mId[1]));
              }
            } else if (tm[2] !== undefined) {
              const refNum = Number(tm[2]);
              const rType = structTypeOf(refNum);
              if (rType === 'Lbl' || rType === 'LBody') kept.push(`${refNum} 0 R`);
              else {
                movedKids.push(`${refNum} 0 R`);
                movedRefs.push(refNum);
              }
            } else if (tm[3] !== undefined) {
              movedKids.push(tm[3]);
              if (liDefaultPg !== null) {
                if (!mcidsByPg.has(liDefaultPg)) mcidsByPg.set(liDefaultPg, new Set());
                mcidsByPg.get(liDefaultPg).add(Number(tm[3]));
              }
            }
          }
          if (!movedKids.length) continue;
          const lbodyNum = nextObjectNumber++;
          const lbK = movedKids.length === 1 ? movedKids[0] : `[${movedKids.join(' ')}]`;
          const lbPgPart = liDefaultPg !== null ? `\n/Pg ${liDefaultPg} 0 R` : '';
          setReplacement(lbodyNum, Buffer.from(
            `${lbodyNum} 0 obj\n<</Type /StructElem\n/S /LBody\n/NS ${pdf2NsNum} 0 R\n/P ${liNum} 0 R${lbPgPart}\n/K ${lbK}>>\nendobj\n`,
            'latin1',
          ));
          for (const refNum of movedRefs) {
            const childTxt = getObjectText(refNum);
            if (!childTxt) continue;
            const patched = /\/P\s+\d+\s+0\s+R\b/.test(childTxt)
              ? childTxt.replace(/\/P\s+\d+\s+0\s+R\b/, `/P ${lbodyNum} 0 R`)
              : childTxt.replace(/\/Type\s*\/StructElem\b/, `/Type /StructElem\n/P ${lbodyNum} 0 R`);
            setReplacement(refNum, Buffer.from(patched + '\n', 'latin1'));
          }
          for (const [pgVal, mset] of mcidsByPg) {
            mixedTransparentMoves.push({ pgNum: pgVal, liNum, toRef: `${lbodyNum} 0 R`, mcids: mset });
          }
          kept.push(`${lbodyNum} 0 R`);
          const newLiK = kept.length === 1 ? kept[0] : `[${kept.join(' ')}]`;
          const updatedLi = arrM
            ? liText.replace(/\/K\s*\[[\s\S]*?\]/, `/K ${newLiK}`)
            : (singleRefM
              ? liText.replace(/\/K\s+\d+\s+0\s+R\b/, `/K ${newLiK}`)
              : liText.replace(/\/K\s+\d+\b(?!\s+\d+\s+R)/, `/K ${newLiK}`));
          setReplacement(liNum, Buffer.from(updatedLi + '\n', 'latin1'));
        }
        if (mixedTransparentMoves.length) {
          applyParentTreeMoves(mixedTransparentMoves);
        }
      }
    }
  }
  const metadataNum = nextObjectNumber++;
  const xmp = buildXmpPacket(title, xmpClaimPart, typeof o.subject === 'string' ? o.subject : '', o.wtpdfDeclarations);
  setReplacement(metadataNum, Buffer.concat([
    Buffer.from(`${metadataNum} 0 obj\n<</Type /Metadata /Subtype /XML /Length ${xmp.length}>>\nstream\n`, 'latin1'),
    xmp,
    Buffer.from('\nendstream\nendobj\n', 'latin1'),
  ]));
  let updatedCatalog = getObjectText(rootNum).replace('/Type /Catalog', `/Type /Catalog\n/Metadata ${metadataNum} 0 R`);
  let catalogLangAdded = false;
  if (!/\/Lang\b/.test(updatedCatalog)) {
    const fallbackLang = (typeof o.lang === 'string' && /^[a-z]{2,3}(?:-[a-z0-9]{1,8})*$/i.test(o.lang.trim()))
      ? o.lang.trim()
      : 'en';
    updatedCatalog = updatedCatalog.replace('/Type /Catalog', () => `/Type /Catalog\n/Lang (${fallbackLang})`);
    catalogLangAdded = true;
  }
  if (effectivePdfuaPart === 2 && !/\/Version\s*\/2\.0\b/.test(updatedCatalog)) {
    updatedCatalog = updatedCatalog.replace('/Type /Catalog', '/Type /Catalog\n/Version /2.0');
  }
  const wantR2L = String(o.direction || '').toLowerCase() === 'rtl';
  const ensureViewerPrefsEntries = (inner) => {
    let out = String(inner || '').trim();
    if (!/\/DisplayDocTitle\b/.test(out)) out += (out ? ' ' : '') + '/DisplayDocTitle true';
    else out = out.replace(/\/DisplayDocTitle\s+false\b/g, '/DisplayDocTitle true');
    if (wantR2L && !/\/Direction\b/.test(out)) out += ' /Direction /R2L';
    return out;
  };
  const indirectVp = /\/ViewerPreferences\s+(\d+)\s+0\s+R\b/.exec(updatedCatalog);
  const inlineVp = !indirectVp ? /\/ViewerPreferences\s*<<([\s\S]*?)>>/.exec(updatedCatalog) : null;
  if (indirectVp) {
    const vpNum = Number(indirectVp[1]);
    const vpSrc = getObjectText(vpNum);
    if (vpSrc) {
      const nextVpSrc = vpSrc.replace(/<<([\s\S]*?)>>/, (_m, inner) => `<<${ensureViewerPrefsEntries(inner)}>>`);
      setReplacement(vpNum, Buffer.from(nextVpSrc + '\n', 'latin1'));
    }
  } else if (inlineVp) {
    updatedCatalog = updatedCatalog.replace(
      /\/ViewerPreferences\s*<<([\s\S]*?)>>/,
      (_m, inner) => `/ViewerPreferences <<${ensureViewerPrefsEntries(inner)}>>`,
    );
  } else {
    updatedCatalog = updatedCatalog.replace(
      '/Type /Catalog',
      `/Type /Catalog\n/ViewerPreferences <<${ensureViewerPrefsEntries('')}>>`,
    );
  }
  if (attachedMathSpecs.length) {
    const parseEfNameTree = (srcOrNum) => {
      const out = [];
      const seen = new Set();
      const walk = (src, n) => {
        if (!src) return;
        if (n !== null) {
          if (seen.has(n) || seen.size > 256) return;
          seen.add(n);
        }
        const nm = /\/Names\s*\[([\s\S]*?)\]/.exec(src);
        if (nm) {
          const eRe = /(?:\(((?:[^()\\]|\\.)*)\)|<([0-9A-Fa-f\s]*)>)\s+(\d+)\s+0\s+R\b/g;
          let em;
          while ((em = eRe.exec(nm[1])) !== null) {
            const key = em[1] !== undefined ? decodePdfLiteralString(em[1]) : decodePdfHexString(em[2]);
            out.push({ key, rawKey: em[1] !== undefined ? `(${em[1]})` : `<${em[2]}>`, ref: `${em[3]} 0 R` });
          }
        }
        const km = /\/Kids\s*\[([^\]]*)\]/.exec(src);
        if (km) {
          for (const k of km[1].matchAll(/(\d+)\s+0\s+R\b/g)) walk(getObjectText(Number(k[1])), Number(k[1]));
        }
      };
      if (typeof srcOrNum === 'number') walk(getObjectText(srcOrNum), srcOrNum);
      else walk(srcOrNum, null);
      return out;
    };
    const indirectNames = /\/Names\s+(\d+)\s+0\s+R\b/.exec(updatedCatalog);
    const inlineNames = !indirectNames ? /\/Names\s*<<([\s\S]*?)>>/.exec(updatedCatalog) : null;
    const namesContainerSrc = indirectNames
      ? (getObjectText(Number(indirectNames[1])) || '')
      : (inlineNames ? inlineNames[1] : '');
    let existingEfEntries = [];
    if (namesContainerSrc) {
      const indEf = /\/EmbeddedFiles\s+(\d+)\s+0\s+R\b/.exec(namesContainerSrc);
      const inlEf = !indEf ? /\/EmbeddedFiles\s*<<([\s\S]*?)>>/.exec(namesContainerSrc) : null;
      if (indEf) existingEfEntries = parseEfNameTree(Number(indEf[1]));
      else if (inlEf) existingEfEntries = parseEfNameTree(inlEf[1]);
    }
    const mergedEfMap = new Map();
    for (const ex of existingEfEntries) mergedEfMap.set(ex.key, ex);
    for (const s of attachedMathSpecs) {
      let fn = s.filename;
      let dup = 2;
      while (mergedEfMap.has(fn)) {
        fn = `formula-${s.idx + 1}-${dup++}.mml`;
      }
      mergedEfMap.set(fn, { key: fn, rawKey: `(${fn})`, ref: `${s.fsNum} 0 R` });
    }
    const sortedEf = [...mergedEfMap.values()].sort((a, b) => (a.key < b.key ? -1 : (a.key > b.key ? 1 : 0)));
    const efTreeNum = nextObjectNumber++;
    const namesEntries = sortedEf.map((e) => `${e.rawKey} ${e.ref}`).join(' ');
    setReplacement(efTreeNum, Buffer.from(
      `${efTreeNum} 0 obj\n<</Names [${namesEntries}]>>\nendobj\n`,
      'latin1',
    ));
    if (indirectNames) {
      const namesNum = Number(indirectNames[1]);
      const namesSrc = getObjectText(namesNum);
      if (namesSrc) {
        const nextNamesSrc = /\/EmbeddedFiles\b/.test(namesSrc)
          ? namesSrc.replace(/\/EmbeddedFiles\s+(?:\d+\s+0\s+R|<<[\s\S]*?>>)/, `/EmbeddedFiles ${efTreeNum} 0 R`)
          : namesSrc.replace(/>>\s*endobj/, ` /EmbeddedFiles ${efTreeNum} 0 R>>\nendobj`);
        setReplacement(namesNum, Buffer.from(nextNamesSrc + '\n', 'latin1'));
      }
    } else if (inlineNames) {
      updatedCatalog = updatedCatalog.replace(
        /\/Names\s*<<([\s\S]*?)>>/,
        (_m, inner) => (/\/EmbeddedFiles\b/.test(inner)
          ? `/Names <<${inner.replace(/\/EmbeddedFiles\s+(?:\d+\s+0\s+R|<<[\s\S]*?>>)/, `/EmbeddedFiles ${efTreeNum} 0 R`)}>>`
          : `/Names <<${inner.trim()} /EmbeddedFiles ${efTreeNum} 0 R>>`),
      );
    } else {
      updatedCatalog = updatedCatalog.replace('/Type /Catalog', `/Type /Catalog\n/Names <</EmbeddedFiles ${efTreeNum} 0 R>>`);
    }
    if (catalogAfRefs.length) {
      updatedCatalog = attachAfRefToDictBody(updatedCatalog, catalogAfRefs.join(' '));
    }
  }
  setReplacement(rootNum, Buffer.from(updatedCatalog + '\n', 'latin1'));

  const pieces = [original];
  let cursor = original.length;
  if (original[original.length - 1] !== 0x0a) {
    pieces.push(Buffer.from('\n', 'latin1'));
    cursor += 1;
  }
  const offsets = new Map();
  for (const [num, body] of [...replacementMap.entries()].sort((a, b) => a[0] - b[0])) {
    offsets.set(num, cursor);
    pieces.push(body);
    cursor += body.length;
  }

  const numbers = [...offsets.keys()].sort((a, b) => a - b);
  let xref = 'xref\n';
  let run = [numbers[0]];
  const flushRun = () => {
    xref += `${run[0]} ${run.length}\n`;
    for (const num of run) {
      xref += `${String(offsets.get(num)).padStart(10, '0')} 00000 n\r\n`;
    }
  };
  for (let i = 1; i < numbers.length; i += 1) {
    if (numbers[i] === run[run.length - 1] + 1) run.push(numbers[i]);
    else { flushRun(); run = [numbers[i]]; }
  }
  flushRun();

  const newSize = Math.max(size, nextObjectNumber);
  let trailer = `trailer\n<</Size ${newSize}\n/Root ${rootNum} 0 R\n`;
  if (infoMatch) trailer += `/Info ${Number(infoMatch[1])} 0 R\n`;
  trailer += `/Prev ${prevStart}>>\nstartxref\n${cursor}\n%%EOF\n`;
  pieces.push(Buffer.from(xref + trailer, 'latin1'));

  return {
    bytes: Buffer.concat(pieces),
    summary: {
      wrappedContentStreams: wrappedStreams,
      cmapEntriesFixed,
      metadataAdded: true,
      catalogLangAdded,
      linkContentsAdded,
      linkFlagsFixed,
      linkStructRolesFixed,
      pageTabOrdersFixed,
      tableHeaderScopesAdded,
      complexTableHeaderLinksAdded,
      idTreeEntriesAdded,
      listItemsNormalized,
      listNumberingAdded,
      figureWrappersNormalized,
      captionContainersNormalized,
      middleCaptionsReordered,
      tableBorderMcidsArtifacted,
      transparentDocLeavesPromoted,
      mathMlAfAttached,
      rejectedErrorMathCount,
      skippedTrivialMathCount,
      pdf2NamespaceAdded,
      structDestinationsConverted,
      pdfuaIdentifierClaimed: Boolean(xmpClaimPart),
      pdfuaPart: effectivePdfuaPart,
    },
  };
}

function structuralMarkersFromBuffer(pdfBuffer) {
  const text = Buffer.from(pdfBuffer).toString('latin1');
  return {
    structTreeRoot: text.includes('/StructTreeRoot'),
    markInfo: text.includes('/MarkInfo'),
    marked: /\/Marked\s+true\b/.test(text),
    language: text.includes('/Lang'),
    title: text.includes('/Title'),
    xmpMetadata: /\/Type\s*\/Metadata\b/.test(text),
  };
}

/**
 * Fast, pure-JS offline PAC 2024 / Matterhorn Structural Tag-Tree Auditor.
 * Resolves the latest revision of every indirect object (handling incremental updates)
 * and evaluates 11 core Matterhorn / PDF/UA checkpoints directly on the PDF tag tree.
 */
function inspectPdfTagTreeMatterhorn(pdfBuffer) {
  const buf = Buffer.from(pdfBuffer);
  const text = buf.toString('latin1');
  const objects = new Map();
  const headerRe = /(?:^|[\r\n])(\d+)\s+0\s+obj(?:\s|(?=[<\[(/%]))/g;
  let hm;
  while ((hm = headerRe.exec(text)) !== null) {
    const num = Number(hm[1]);
    const start = hm.index + (/^[\r\n]/.test(hm[0]) ? 1 : 0);
    const searchFrom = headerRe.lastIndex;
    const nextEndobj = text.indexOf('endobj', searchFrom);
    if (nextEndobj < 0) break;
    const dictSlice = text.slice(searchFrom, nextEndobj);
    const streamMatch = /(?:^|[\r\n\s>])stream\r?\n/.exec(dictSlice);
    let endIdx = nextEndobj;
    if (streamMatch) {
      const streamDataStart = searchFrom + streamMatch.index + streamMatch[0].length;
      const dictPrefix = dictSlice.slice(0, streamMatch.index);
      const lenMatch = /\/Length\s+(\d+)\b(?!\s+\d+\s+R)/.exec(dictPrefix);
      const minEndstreamPos = lenMatch ? (streamDataStart + Number(lenMatch[1])) : streamDataStart;
      let endstreamIdx = text.indexOf('endstream', minEndstreamPos);
      if (endstreamIdx < 0) endstreamIdx = text.indexOf('endstream', streamDataStart);
      if (endstreamIdx >= 0) {
        const afterStreamEndobj = text.indexOf('endobj', endstreamIdx + 'endstream'.length);
        if (afterStreamEndobj >= 0) endIdx = afterStreamEndobj;
      }
    }
    // Latest revision wins for incremental PDF updates
    objects.set(num, text.slice(start, endIdx + 'endobj'.length));
    headerRe.lastIndex = endIdx + 'endobj'.length;
  }

  // Decode PDF 1.5+/2.0 Compressed Object Streams (/ObjStm) so Acrobat/InDesign/Chrome/pdf-lib
  // compressed objects (/StructTreeRoot, /StructElem, /Page, /Link, /Catalog, /RoleMap) are audited.
  let objStmDecoded = 0;
  let objStmSkippedDecodeParms = 0;
  let totalInflatedBytes = 0;
  const MAX_INFLATE_STREAMS = 120;
  const MAX_SINGLE_INFLATE_BYTES = 16 * 1024 * 1024;
  const MAX_TOTAL_INFLATE_BYTES = 32 * 1024 * 1024;
  const zlibMod = require('zlib');
  for (const [, rawObj] of Array.from(objects.entries())) {
    if (objStmDecoded >= MAX_INFLATE_STREAMS || totalInflatedBytes >= MAX_TOTAL_INFLATE_BYTES) break;
    const stKwM = /(?:^|[\r\n\s>])stream\r?\n/.exec(rawObj);
    if (!stKwM) continue;
    const objDict = rawObj.slice(0, stKwM.index + (rawObj[stKwM.index] === '>' ? 1 : 0));
    if (!/\/Type\s*\/ObjStm\b/.test(objDict)) continue;
    if (/\/DecodeParms\b/.test(objDict)) { objStmSkippedDecodeParms += 1; continue; }
    if (!/\/Filter\s*(?:\/FlateDecode\b|\[\s*\/FlateDecode\s*\])/.test(objDict)) continue;
    const nMatch = /\/N\s+(\d+)\b/.exec(objDict);
    const firstMatch = /\/First\s+(\d+)\b/.exec(objDict);
    if (!nMatch || !firstMatch) continue;
    const nObjs = Number(nMatch[1]);
    const firstOffset = Number(firstMatch[1]);
    if (!Number.isSafeInteger(nObjs) || nObjs <= 0 || nObjs > 10000 || !Number.isSafeInteger(firstOffset) || firstOffset < 0) continue;
    const dataStart = stKwM.index + stKwM[0].length;
    const lenMatch = /\/Length\s+(\d+)\b(?!\s+\d+\s+R)/.exec(objDict);
    const endKw = lenMatch
      ? (rawObj.indexOf('endstream', dataStart + Number(lenMatch[1])) >= 0 ? rawObj.indexOf('endstream', dataStart + Number(lenMatch[1])) : rawObj.indexOf('endstream', dataStart))
      : rawObj.indexOf('endstream', dataStart);
    if (endKw <= dataStart) continue;
    let sliceEnd = endKw;
    while (sliceEnd > dataStart && (rawObj[sliceEnd - 1] === '\n' || rawObj[sliceEnd - 1] === '\r')) sliceEnd -= 1;
    const compressed = Buffer.from(rawObj.slice(dataStart, sliceEnd), 'latin1');
    try {
      const remaining = Math.min(MAX_SINGLE_INFLATE_BYTES, MAX_TOTAL_INFLATE_BYTES - totalInflatedBytes);
      const inflated = zlibMod.inflateSync(compressed, { maxOutputLength: remaining });
      totalInflatedBytes += inflated.length;
      objStmDecoded += 1;
      const infText = inflated.toString('latin1');
      if (firstOffset >= infText.length) continue;
      const headerNums = infText.slice(0, firstOffset).trim().split(/\s+/).map(Number);
      const entries = [];
      for (let i = 0; i + 1 < headerNums.length && entries.length < nObjs; i += 2) {
        const oNum = headerNums[i];
        const relOff = headerNums[i + 1];
        if (Number.isSafeInteger(oNum) && oNum > 0 && Number.isSafeInteger(relOff) && relOff >= 0) {
          entries.push([oNum, firstOffset + relOff]);
        }
      }
      for (let i = 0; i < entries.length; i += 1) {
        const [oNum, oStart] = entries[i];
        const oEnd = i + 1 < entries.length ? entries[i + 1][1] : infText.length;
        if (oStart >= oEnd || oStart < firstOffset || oEnd > infText.length) continue;
        // Let newer /ObjStm incremental updates override earlier uncompressed revisions (per PDF 1.5+).
        objects.set(oNum, `${oNum} 0 obj\n${infText.slice(oStart, oEnd).trim()}\nendobj`);
      }
    } catch (_) {
      // Skip unreadable or over-budget compressed object stream without crashing audit.
    }
  }

  const getObj = (n) => objects.get(n) || '';
  const typeOfStruct = (n) => {
    const m = /\/S\s*\/([A-Za-z0-9_.-]+)/.exec(getObj(n));
    return m ? m[1] : null;
  };
  const kidRefsOf = (body) => {
    const refs = [];
    const arr = /\/K\s*\[([^\]]*)\]/.exec(body || '');
    if (arr) {
      for (const m of arr[1].matchAll(/(\d+)\s+0\s+R/g)) refs.push(Number(m[1]));
    } else {
      const sr = /\/K\s+(\d+)\s+0\s+R\b/.exec(body || '');
      if (sr) refs.push(Number(sr[1]));
    }
    return refs;
  };

  let catalogBody = '';
  let structRootBody = '';
  const pages = [];
  const links = [];
  const figures = [];
  const formulas = [];
  const thCells = [];
  const lists = [];
  const listItems = [];
  const structElements = [];

  for (const [num, body] of objects) {
    if (/\/Type\s*\/Catalog\b/.test(body)) catalogBody = body;
    else if (/\/Type\s*\/StructTreeRoot\b/.test(body)) structRootBody = body;
    else if (/\/Type\s*\/Page\b/.test(body) && !/\/Type\s*\/Pages\b/.test(body)) pages.push({ num, body });
    if (/\/Subtype\s*\/Link\b/.test(body)) links.push({ num, body });
    if (/\/Type\s*\/StructElem\b/.test(body)) {
      const s = typeOfStruct(num);
      structElements.push({ num, s, body });
      if (s === 'Figure') figures.push({ num, body });
      else if (s === 'Formula') formulas.push({ num, body });
      else if (s === 'TH') thCells.push({ num, body });
      else if (s === 'L') lists.push({ num, body });
      else if (s === 'LI') listItems.push({ num, body });
    }
  }

  // Resolve RoleMap + Namespaces + cycle detection
  const roleMapped = new Set();
  const roleMapEntries = new Map();
  if (structRootBody) {
    let rmText = '';
    const inlineRm = /\/RoleMap\s*<<([\s\S]*?)>>/.exec(structRootBody);
    if (inlineRm) rmText = inlineRm[1];
    else {
      const indRm = /\/RoleMap\s+(\d+)\s+0\s+R\b/.exec(structRootBody);
      if (indRm) rmText = getObj(Number(indRm[1]));
    }
    for (const m of rmText.matchAll(/\/([A-Za-z0-9_.-]+)\s+\/([A-Za-z0-9_.-]+)/g)) {
      roleMapped.add(m[1]);
      roleMapEntries.set(m[1], m[2]);
    }
  }
  const roleMapCycles = [];
  for (const startRole of roleMapEntries.keys()) {
    const seen = new Set([startRole]);
    let cur = roleMapEntries.get(startRole);
    while (cur && roleMapEntries.has(cur)) {
      if (seen.has(cur)) {
        roleMapCycles.push(`${startRole}->...->${cur}`);
        break;
      }
      seen.add(cur);
      cur = roleMapEntries.get(cur);
    }
  }
  const hasPdf2Namespace = /http:\/\/iso\.org\/pdf2\/ssn/.test(text);

  // Check 1: Marked + StructTreeRoot
  const hasMarked = /\/Marked\s+true\b/.test(catalogBody) || (() => {
    const mi = /\/MarkInfo\s+(\d+)\s+0\s+R\b/.exec(catalogBody);
    return mi ? /\/Marked\s+true\b/.test(getObj(Number(mi[1]))) : false;
  })();
  const hasStructTree = Boolean(structRootBody) && /\/StructTreeRoot\b/.test(catalogBody);

  // Check 2: DisplayDocTitle + XMP Metadata dc:title
  const hasDisplayDocTitle = /\/DisplayDocTitle\s+true\b/.test(catalogBody) || (() => {
    const vp = /\/ViewerPreferences\s+(\d+)\s+0\s+R\b/.exec(catalogBody);
    return vp ? /\/DisplayDocTitle\s+true\b/.test(getObj(Number(vp[1]))) : false;
  })();
  const metaRef = /\/Metadata\s+(\d+)\s+0\s+R\b/.exec(catalogBody);
  const metaBody = metaRef ? getObj(Number(metaRef[1])) : '';
  const hasXmpTitle = /<dc:title\b/i.test(metaBody);

  // Check 3: Catalog /Lang (+ advisory RTL /ViewerPreferences /Direction /R2L check)
  const langMatch = /\/Lang\s*\(([^)]+)\)/.exec(catalogBody);
  const catalogLangValue = langMatch ? langMatch[1].trim() : '';
  const hasLang = Boolean(catalogLangValue) || /\/Lang\s*<[0-9A-Fa-f]+>/.test(catalogBody);
  const vpRefForDir = /\/ViewerPreferences\s+(\d+)\s+0\s+R\b/.exec(catalogBody);
  const vpDirBody = vpRefForDir ? getObj(Number(vpRefForDir[1])) : catalogBody;
  const hasDirectionR2L = /\/Direction\s*\/R2L\b/.test(vpDirBody);
  const isRtlCatalogLang = Boolean(catalogLangValue && isRtlLanguage(catalogLangValue));
  const rtlDirection = {
    catalogLang: catalogLangValue || null,
    isRtlLang: isRtlCatalogLang,
    hasDirectionR2L,
    needsR2L: isRtlCatalogLang && !hasDirectionR2L,
  };

  // Check 4: Pages with /Annots must have /Tabs /S
  const pagesWithAnnots = pages.filter((p) => /\/Annots\b/.test(p.body));
  const pagesMissingTabsS = pagesWithAnnots.filter((p) => !/\/Tabs\s*\/S\b/.test(p.body));

  const resolveRoleMapped = (role) => {
    const seen = new Set();
    let cur = role;
    while (cur && roleMapEntries.has(cur) && !seen.has(cur)) {
      seen.add(cur);
      cur = roleMapEntries.get(cur);
    }
    return cur;
  };

  // Check 5: Every /Subtype /Link has /Contents AND (when /OBJR-tagged in a StructTree) sits inside a /S /Link StructElem (ISO 14289-1 §7.18.5)
  const linksMissingContents = links.filter((l) => !/\/Contents\s*(?:\([^)]+\)|<[0-9A-Fa-f]+>)/.test(l.body));
  const linkObjrParentRoles = new Map();
  if (structRootBody && links.length) {
    const linkNumSet = new Set(links.map((l) => l.num));
    const indirectObjrToLink = new Map();
    for (const [objNum, body] of objects) {
      if (!/\/Type\s*\/OBJR\b/.test(body) || /\/Type\s*\/StructElem\b/.test(body)) continue;
      const om = /\/Obj\s+(\d+)\s+0\s+R\b/.exec(body);
      if (om && linkNumSet.has(Number(om[1]))) indirectObjrToLink.set(objNum, Number(om[1]));
    }
    for (const se of structElements) {
      const effectiveRole = resolveRoleMapped(se.s);
      for (const om of se.body.matchAll(/<<[^<>]*\/Type\s*\/OBJR[^<>]*\/Obj\s+(\d+)\s+0\s+R[^<>]*>>/g)) {
        const lNum = Number(om[1]);
        if (linkNumSet.has(lNum)) linkObjrParentRoles.set(lNum, effectiveRole);
      }
      if (indirectObjrToLink.size) {
        for (const rm of se.body.matchAll(/(\d+)\s+0\s+R\b/g)) {
          const target = indirectObjrToLink.get(Number(rm[1]));
          if (target !== undefined) linkObjrParentRoles.set(target, effectiveRole);
        }
      }
    }
  }
  const linksBadStructRole = links.filter((l) => {
    const role = linkObjrParentRoles.get(l.num);
    return role !== undefined && role !== 'Link';
  });

  // Check 6: Every /S /TH has /Scope or /Headers
  const thMissingScope = thCells.filter(({ body }) => {
    if (/\/(?:Scope|Headers)\b/.test(body)) return false;
    const indA = /\/A\s+(\d+)\s+0\s+R\b/.exec(body);
    if (indA && /\/(?:Scope|Headers)\b/.test(getObj(Number(indA[1])))) return false;
    const arrA = /\/A\s*\[([^\]]*)\]/.exec(body);
    if (arrA) {
      for (const rm of arrA[1].matchAll(/(\d+)\s+0\s+R/g)) {
        if (/\/(?:Scope|Headers)\b/.test(getObj(Number(rm[1])))) return false;
      }
    }
    return true;
  });

  // Check 7: Every /S /Figure (and /S /Formula per ISO 14289-1 §7.3 / Matterhorn 13-008) has non-empty /Alt or /ActualText
  const NON_EMPTY_PDF_STR_RE = /\/(?:Alt|ActualText)\s*(?:\((?:[^()\\]|\\.)+\)|<(?!FEFF>)[0-9A-Fa-f]{2,}>)/i;
  const figuresMissingAlt = figures.filter(({ body }) => !NON_EMPTY_PDF_STR_RE.test(body));
  const formulasMissingAlt = formulas.filter(({ body }) => !NON_EMPTY_PDF_STR_RE.test(body));

  // Check 8: Heading hierarchy (DFS order from StructTreeRoot, resolving /RoleMap custom roles e.g. /Title -> /H1)
  const headingLevels = [];
  const visitedTree = new Set();
  const walkStruct = (num) => {
    if (visitedTree.has(num)) return;
    visitedTree.add(num);
    const body = getObj(num);
    if (!body) return;
    const rawS = typeOfStruct(num);
    const s = rawS ? resolveRoleMapped(rawS) : null;
    if (s && /^H([1-6])$/.test(s)) headingLevels.push(Number(s[1]));
    for (const k of kidRefsOf(body)) walkStruct(k);
  };
  if (structRootBody) {
    for (const k of kidRefsOf(structRootBody)) walkStruct(k);
  }
  const headingSkips = [];
  for (let i = 1; i < headingLevels.length; i += 1) {
    if (headingLevels[i] > headingLevels[i - 1] + 1) {
      headingSkips.push(`H${headingLevels[i - 1]}->H${headingLevels[i]}`);
    }
  }

  // Check 9: List nesting (/L -> /LI, /Caption, /L; /LI -> /Lbl, /LBody)
  let badListChildren = 0;
  for (const { body } of lists) {
    for (const kid of kidRefsOf(body)) {
      const kt = typeOfStruct(kid);
      if (kt && !['LI', 'Caption', 'L'].includes(kt)) badListChildren += 1;
    }
  }
  let badListItemChildren = 0;
  for (const { body } of listItems) {
    for (const kid of kidRefsOf(body)) {
      const kt = typeOfStruct(kid);
      if (kt && !['Lbl', 'LBody'].includes(kt)) badListItemChildren += 1;
    }
  }

  // Check 10: Standard roles (PDF 1.7 vs PDF 2.0 namespace) or declared in /RoleMap
  const PDF17_STD_ROLES = new Set([
    'Document', 'Part', 'Art', 'Sect', 'Div', 'BlockQuote', 'Caption', 'TOC', 'TOCI',
    'Index', 'NonStruct', 'Private', 'P', 'H', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6',
    'L', 'LI', 'Lbl', 'LBody', 'Table', 'TR', 'TH', 'TD', 'THead', 'TBody', 'TFoot',
    'Span', 'Quote', 'Note', 'Reference', 'BibEntry', 'Code', 'Link', 'Annot',
    'Ruby', 'RB', 'RT', 'RP', 'Warichu', 'WT', 'WP', 'Figure', 'Formula', 'Form',
  ]);
  const PDF20_ONLY_ROLES = new Set(['DocumentFragment', 'Title', 'FENote', 'Sub', 'Artifact', 'Aside', 'Em', 'Strong']);
  const isStandardRole = (role) => PDF17_STD_ROLES.has(role) || (hasPdf2Namespace && (PDF20_ONLY_ROLES.has(role) || /^H[7-9]$/.test(role)));
  const resolvesToStandardRole = (role) => {
    const seen = new Set();
    let cur = role;
    while (cur) {
      if (isStandardRole(cur)) return true;
      if (seen.has(cur) || !roleMapEntries.has(cur)) return false;
      seen.add(cur);
      cur = roleMapEntries.get(cur);
    }
    return false;
  };
  const unmappedRoles = Array.from(new Set(
    structElements
      .map((e) => e.s)
      .filter((s) => s && !resolvesToStandardRole(s))
  ));

  // Check 11: Multi-page PDF bookmarks (/Outlines on Catalog for documents >= 4 pages; WCAG PDF2)
  const needsBookmarks = pages.length >= 4;
  const hasOutlines = /\/Outlines\s+\d+\s+0\s+R\b/.test(catalogBody);
  const pdfVerMatch = /^%PDF-(\d+\.\d+)/.exec(text.slice(0, 1024));
  const pdfVersion = pdfVerMatch ? pdfVerMatch[1] : null;
  const pdfVersionNum = pdfVersion ? parseFloat(pdfVersion) : NaN;
  const xmpScanText = metaBody || text;
  const uaPartMatch = /<pdfuaid:part>\s*([12])\s*<\/pdfuaid:part>|pdfuaid:part\s*=\s*["']([12])["']/i.exec(xmpScanText);
  const pdfUaPart = uaPartMatch ? (uaPartMatch[1] || uaPartMatch[2]) : null;
  const wtpdfDeclarations = [];
  for (const wm of xmpScanText.matchAll(/<pdfd:conformsTo>\s*http:\/\/pdfa\.org\/declarations\/wtpdf#(accessibility|reuse)1\.0\s*<\/pdfd:conformsTo>/gi)) {
    const level = wm[1].toLowerCase();
    if (!wtpdfDeclarations.includes(level)) wtpdfDeclarations.push(level);
  }
  const hasBookmarksForLongDoc = !needsBookmarks || hasOutlines;

  const checkpoints = [
    { id: '01-005', name: 'Marked PDF & StructTreeRoot', pass: hasMarked && hasStructTree, detail: hasMarked && hasStructTree ? 'Marked=true and StructTreeRoot present' : `Marked=${hasMarked}, StructTreeRoot=${hasStructTree}` },
    { id: '07-001', name: 'DisplayDocTitle & XMP dc:title', pass: hasDisplayDocTitle && hasXmpTitle, detail: hasDisplayDocTitle && hasXmpTitle ? 'DisplayDocTitle=true and XMP dc:title present' : `DisplayDocTitle=${hasDisplayDocTitle}, XMPTitle=${hasXmpTitle}` },
    { id: '11-001', name: 'Document Language (/Lang)', pass: hasLang, detail: hasLang ? 'Catalog /Lang declared' : 'Catalog missing /Lang' },
    { id: '09-004', name: 'Page Tab Order (/Tabs /S)', pass: pagesMissingTabsS.length === 0, detail: pagesMissingTabsS.length === 0 ? `All ${pagesWithAnnots.length} annotated page(s) use /Tabs /S` : `${pagesMissingTabsS.length} annotated page(s) missing /Tabs /S` },
    { id: '13-004', name: 'Link Annotations (/Contents & /Link Tag)', pass: linksMissingContents.length === 0 && linksBadStructRole.length === 0, detail: (linksMissingContents.length === 0 && linksBadStructRole.length === 0) ? `All ${links.length} link(s) carry /Contents and valid /Link tagging` : [linksMissingContents.length ? `${linksMissingContents.length} of ${links.length} link(s) missing /Contents` : '', linksBadStructRole.length ? `${linksBadStructRole.length} link(s) tagged outside /Link StructElem` : ''].filter(Boolean).join('; ') },
    { id: '15-003', name: 'Table Header Scope (/TH /Scope)', pass: thMissingScope.length === 0, detail: thMissingScope.length === 0 ? `All ${thCells.length} /TH header cell(s) carry /Scope or /Headers` : `${thMissingScope.length} of ${thCells.length} /TH cell(s) missing /Scope` },
    { id: '13-001', name: 'Figure & Formula Alternative Text (/Alt)', pass: figuresMissingAlt.length === 0 && formulasMissingAlt.length === 0, detail: (figuresMissingAlt.length === 0 && formulasMissingAlt.length === 0) ? `All ${figures.length} /Figure and ${formulas.length} /Formula element(s) carry /Alt` : [figuresMissingAlt.length ? `${figuresMissingAlt.length} of ${figures.length} /Figure element(s) missing /Alt` : '', formulasMissingAlt.length ? `${formulasMissingAlt.length} of ${formulas.length} /Formula element(s) missing /Alt` : ''].filter(Boolean).join('; ') },
    { id: '14-001', name: 'Heading Hierarchy (No Skips)', pass: headingSkips.length === 0, detail: headingSkips.length === 0 ? `${headingLevels.length} PDF heading(s) in sequential order` : `Skipped heading levels: ${headingSkips.join(', ')}` },
    { id: '16-001', name: 'List Tag Nesting (/L -> /LI -> /LBody)', pass: badListChildren === 0 && badListItemChildren === 0, detail: (badListChildren === 0 && badListItemChildren === 0) ? `${lists.length} list(s), ${listItems.length} list item(s) cleanly nested` : `Invalid children: ${badListChildren} in /L, ${badListItemChildren} in /LI` },
    { id: '01-006', name: 'Standard Roles / RoleMap', pass: unmappedRoles.length === 0 && roleMapCycles.length === 0, detail: (unmappedRoles.length === 0 && roleMapCycles.length === 0) ? 'All structure roles are standard or role-mapped' : [unmappedRoles.length ? `Unmapped role(s): ${unmappedRoles.join(', ')}` : '', roleMapCycles.length ? `RoleMap cycle(s): ${roleMapCycles.join(', ')}` : ''].filter(Boolean).join('; ') },
    { id: 'PDF2-Outlines', name: 'PDF Bookmarks (/Outlines for 4+ pages)', pass: !needsBookmarks || hasOutlines, detail: !needsBookmarks ? `N/A (${pages.length} page(s) <= 3)` : (hasOutlines ? `Catalog /Outlines present across ${pages.length} pages` : `Multi-page PDF (${pages.length} pages) missing Catalog /Outlines bookmarks`) },
  ];

  const figuresMissingBBox = figures.filter(({ body }) => {
    if (/\/BBox\s*\[/.test(body)) return false;
    const indA = /\/A\s+(\d+)\s+0\s+R\b/.exec(body);
    if (indA && /\/BBox\s*\[/.test(getObj(Number(indA[1])))) return false;
    const arrA = /\/A\s*\[([^\]]*)\]/.exec(body);
    if (arrA) {
      for (const rm of arrA[1].matchAll(/(\d+)\s+0\s+R/g)) {
        if (/\/BBox\s*\[/.test(getObj(Number(rm[1])))) return false;
      }
    }
    return true;
  });

  const hasParentTree = /\/ParentTree\s+\d+\s+0\s+R\b|\/ParentTree\s*<</.test(structRootBody);
  const countNumsArray = (nodeBody) => {
    const numsStartM = /\/Nums\s*\[/.exec(nodeBody || '');
    if (!numsStartM) return 0;
    let depth = 1;
    let idx = numsStartM.index + numsStartM[0].length;
    const start = idx;
    let inParen = 0;
    let inHex = false;
    let inComment = false;
    while (idx < nodeBody.length && depth > 0) {
      const ch = nodeBody[idx];
      if (inComment) { if (ch === '\n' || ch === '\r') inComment = false; idx += 1; continue; }
      if (inParen > 0) {
        if (ch === '\\') { idx += 2; continue; }
        if (ch === '(') inParen += 1;
        else if (ch === ')') inParen -= 1;
        idx += 1; continue;
      }
      if (inHex) { if (ch === '>') inHex = false; idx += 1; continue; }
      if (ch === '%') { inComment = true; idx += 1; continue; }
      if (ch === '(') { inParen = 1; idx += 1; continue; }
      if (ch === '<' && nodeBody[idx + 1] !== '<') { inHex = true; idx += 1; continue; }
      if (ch === '[') depth += 1;
      else if (ch === ']') depth -= 1;
      idx += 1;
    }
    const numsBody = nodeBody.slice(start, depth === 0 ? idx - 1 : idx);
    let count = 0;
    let d = 0;
    inParen = 0; inHex = false; inComment = false;
    for (let i = 0; i < numsBody.length; ) {
      const ch = numsBody[i];
      if (inComment) { if (ch === '\n' || ch === '\r') inComment = false; i += 1; continue; }
      if (inParen > 0) { if (ch === '\\') { i += 2; continue; } if (ch === '(') inParen += 1; else if (ch === ')') inParen -= 1; i += 1; continue; }
      if (inHex) { if (ch === '>') inHex = false; i += 1; continue; }
      if (ch === '%') { inComment = true; i += 1; continue; }
      if (ch === '(') { inParen = 1; i += 1; continue; }
      if (ch === '<' && numsBody[i + 1] !== '<') { inHex = true; i += 1; continue; }
      if (ch === '[') { d += 1; i += 1; continue; }
      if (ch === ']') { d = Math.max(0, d - 1); i += 1; continue; }
      if (d === 0 && /\d/.test(ch)) {
        let j = i;
        while (j < numsBody.length && /\d/.test(numsBody[j])) j += 1;
        count += 1;
        let k = j;
        while (k < numsBody.length && /\s/.test(numsBody[k])) k += 1;
        if (numsBody[k] === '[') {
          let vd = 1; k += 1;
          while (k < numsBody.length && vd > 0) {
            if (numsBody[k] === '[') vd += 1;
            else if (numsBody[k] === ']') vd -= 1;
            k += 1;
          }
        } else {
          const refM = /^\d+\s+\d+\s+R\b/.exec(numsBody.slice(k));
          if (refM) k += refM[0].length;
        }
        i = k;
        continue;
      }
      i += 1;
    }
    return count;
  };
  let parentTreeNumsCount = 0;
  if (hasParentTree) {
    const ptRefM = /\/ParentTree\s+(\d+)\s+0\s+R\b/.exec(structRootBody);
    const ptVisited = new Set();
    const walkParentTree = (nodeBody, nodeNum) => {
      if (!nodeBody) return;
      if (nodeNum !== null) {
        if (ptVisited.has(nodeNum) || ptVisited.size >= 256) return;
        ptVisited.add(nodeNum);
      }
      parentTreeNumsCount += countNumsArray(nodeBody);
      const kidsM = /\/Kids\s*\[([^\]]*)\]/.exec(nodeBody);
      if (kidsM) {
        for (const km of kidsM[1].matchAll(/(\d+)\s+0\s+R/g)) {
          const kNum = Number(km[1]);
          walkParentTree(getObj(kNum), kNum);
        }
      }
    };
    if (ptRefM) walkParentTree(getObj(Number(ptRefM[1])), Number(ptRefM[1]));
    else walkParentTree(structRootBody, null);
  }
  const hasXRefStream = /\/Type\s*\/XRef\b/.test(text);

  const passedChecks = checkpoints.filter((c) => c.pass).length;
  const failedChecks = checkpoints.length - passedChecks;
  const wtpdfReady = Number.isFinite(pdfVersionNum) && pdfVersionNum >= 2.0 && hasMarked && hasStructTree && hasPdf2Namespace && failedChecks === 0;
  return {
    ok: failedChecks === 0,
    passedChecks,
    failedChecks,
    totalChecks: checkpoints.length,
    scorePct: Math.round((passedChecks / checkpoints.length) * 100),
    compressedObjectsSupported: true,
    objStmDecoded,
    ...(objStmSkippedDecodeParms ? { objStmSkippedDecodeParms } : {}),
    hasParentTree,
    hasXRefStream,
    pdfVersion,
    hasPdf2Namespace,
    pdfUaPart,
    wtpdfDeclarations,
    hasBookmarksForLongDoc,
    wtpdfReady,
    rtlDirection,
    ...(hasXRefStream ? { compressedXRefNote: 'PDF uses a PDF 1.5+ compressed /XRef stream; read-only inspection succeeded, while incremental Matterhorn patching requires classic xref tables.' } : {}),
    ...(roleMapCycles.length ? { roleMapCycles } : {}),
    checkpoints,
    summaryCounts: {
      pages: pages.length,
      links: links.length,
      figures: figures.length,
      figuresMissingBBox: figuresMissingBBox.length,
      formulas: formulas.length,
      formulasMissingAlt: formulasMissingAlt.length,
      linksBadStructRole: linksBadStructRole.length,
      thCells: thCells.length,
      headings: headingLevels.length,
      lists: lists.length,
      objStmDecoded,
    ...(objStmSkippedDecodeParms ? { objStmSkippedDecodeParms } : {}),
      parentTreeNumsCount,
    },
  };
}

/**
 * Pure preflight helper reporting whether a PDF buffer can safely run incremental
 * Matterhorn patching (patchPdfMatterhornAttributes) or classic-xref finalization
 * (finalizeTaggedPdfBytes) without a clean rebuild.
 */
function inspectPdfStructureLimits(pdfBuffer) {
  const buf = Buffer.isBuffer(pdfBuffer) ? pdfBuffer : Buffer.from(pdfBuffer || '');
  const text = buf.toString('latin1');
  const verMatch = /^%PDF-(\d+\.\d+)/.exec(text.slice(0, 1024));
  const pdfVersion = verMatch ? verMatch[1] : null;
  const hasXRefStream = /\/Type\s*\/XRef\b/.test(text);
  const hasObjStm = /\/Type\s*\/ObjStm\b/.test(text);

  const startxrefIdx = text.lastIndexOf('startxref');
  const trailerIdx = text.lastIndexOf('trailer');
  const hasClassicTrailer = startxrefIdx >= 0 && trailerIdx >= 0 && trailerIdx < startxrefIdx;
  const trailerText = hasClassicTrailer ? text.slice(trailerIdx, startxrefIdx) : '';
  const prevStartMatch = hasClassicTrailer ? /\d+/.exec(text.slice(startxrefIdx + 'startxref'.length)) : null;
  const sizeMatch = hasClassicTrailer ? /\/Size\s+(\d+)/.exec(trailerText) : null;
  const rootMatch = hasClassicTrailer ? /\/Root\s+(\d+)\s+0\s+R/.exec(trailerText) : null;
  const size = sizeMatch ? Number(sizeMatch[1]) : NaN;
  const rootNum = rootMatch ? Number(rootMatch[1]) : NaN;
  const trailerReadable = Boolean(
    hasClassicTrailer
    && prevStartMatch
    && Number.isSafeInteger(size) && size >= 1
    && Number.isSafeInteger(rootNum) && rootNum > 0 && rootNum < size
  );

  let hasEncrypt = false;
  if (hasClassicTrailer && /\/Encrypt\b/.test(trailerText)) {
    hasEncrypt = true;
  } else if (hasXRefStream) {
    let scan = 0;
    while (scan < text.length) {
      const xrefPos = text.indexOf('/XRef', scan);
      if (xrefPos < 0) break;
      const dictStart = text.lastIndexOf('<<', xrefPos);
      const streamPos = text.indexOf('stream', xrefPos);
      const dictEnd = streamPos >= 0 ? streamPos : Math.min(text.length, xrefPos + 512);
      if (dictStart >= 0 && dictEnd - dictStart <= 4096) {
        const dictSlice = text.slice(dictStart, dictEnd);
        if (/\/Type\s*\/XRef\b/.test(dictSlice) && /\/Encrypt\b/.test(dictSlice)) {
          hasEncrypt = true;
          break;
        }
      }
      scan = xrefPos + 5;
    }
  }

  let hasCatalogMetadata = false;
  if (trailerReadable) {
    const rootRe = new RegExp(`(?:^|[\\r\\n])${rootNum}\\s+0\\s+obj(?:\\s|(?=[<\\[(/%]))`, 'g');
    let rm;
    let catalogBody = '';
    while ((rm = rootRe.exec(text)) !== null) {
      const endObj = text.indexOf('endobj', rootRe.lastIndex);
      if (endObj >= 0) catalogBody = text.slice(rootRe.lastIndex, endObj);
    }
    if (catalogBody && /\/Metadata\b/.test(catalogBody)) hasCatalogMetadata = true;
  }

  const reasons = [];
  if (!hasClassicTrailer) reasons.push('non_classic_xref');
  else if (!trailerReadable) reasons.push('unreadable_trailer');
  if (hasXRefStream) reasons.push('xref_stream');
  if (hasObjStm) reasons.push('object_stream');
  if (hasEncrypt) reasons.push('encrypted');
  if (hasCatalogMetadata) reasons.push('catalog_has_existing_metadata');

  const patchableIncremental = hasClassicTrailer && trailerReadable && !hasXRefStream && !hasEncrypt;
  const finalizeCompatible = hasClassicTrailer && trailerReadable && !hasXRefStream && !hasObjStm && !hasEncrypt && !hasCatalogMetadata;

  return {
    pdfVersion,
    hasXRefStream,
    hasObjStm,
    hasEncrypt,
    patchableIncremental,
    finalizeCompatible,
    reasons,
  };
}

/**
 * Safe incremental-update Matterhorn post-pass for already-tagged PDFs (such as
 * original-layout pdf-lib exports that already carry XMP /Metadata).
 * Patches ONLY missing PAC 2024 / Matterhorn attributes:
 *   - /Tabs /S on /Type /Page (09-004)
 *   - /Scope (/Column or /Row) on /S /TH lacking /Scope & /Headers (15-003)
 *   - /F 4 on /Subtype /Link lacking /F (28-001)
 *   - /Lang on /Catalog if missing (11-001)
 *   - /DisplayDocTitle true on /ViewerPreferences if missing (07-001)
 * Never mutates existing XMP, streams, or fonts; returns original bytes untouched if nothing is missing
 * or if the PDF uses a compressed XRef stream without a classic trailer.
 */
function patchPdfMatterhornAttributes(pdfBuffer, opts = {}) {
  const original = Buffer.from(pdfBuffer);
  const text = original.toString('latin1');
  const startxrefIdx = text.lastIndexOf('startxref');
  const trailerIdx = text.lastIndexOf('trailer');
  if (startxrefIdx < 0 || trailerIdx < 0 || trailerIdx > startxrefIdx) {
    return { modified: false, skipped: 'non_classic_xref', bytes: original, summary: {} };
  }
  const prevStartMatch = /\d+/.exec(text.slice(startxrefIdx + 'startxref'.length));
  const trailerText = text.slice(trailerIdx, startxrefIdx);
  if (/\/Encrypt\b/.test(trailerText)) {
    return { modified: false, skipped: 'encrypted', bytes: original, summary: {} };
  }
  const sizeMatch = /\/Size\s+(\d+)/.exec(trailerText);
  const rootMatch = /\/Root\s+(\d+)\s+0\s+R/.exec(trailerText);
  if (!prevStartMatch || !sizeMatch || !rootMatch) {
    return { modified: false, skipped: 'unreadable_trailer', bytes: original, summary: {} };
  }
  const prevStart = Number(prevStartMatch[0]);
  const infoMatch = /\/Info\s+(\d+)\s+0\s+R/.exec(trailerText);
  const size = Number(sizeMatch[1]);
  const rootNum = Number(rootMatch[1]);
  if (!Number.isSafeInteger(size) || size < 1 || !Number.isSafeInteger(rootNum) || rootNum <= 0 || rootNum >= size) {
    return { modified: false, skipped: 'unreadable_trailer', bytes: original, summary: {} };
  }

  const objectSpans = new Map();
  const headerRe = /(?:^|[\r\n])(\d+)\s+0\s+obj(?:\s|(?=[<\[(/%]))/g;
  let hm;
  while ((hm = headerRe.exec(text)) !== null) {
    const num = Number(hm[1]);
    const start = hm.index + (/^[\r\n]/.test(hm[0]) ? 1 : 0);
    const searchFrom = headerRe.lastIndex;
    const nextEndobj = text.indexOf('endobj', searchFrom);
    if (nextEndobj < 0) return { modified: false, skipped: 'truncated_object', bytes: original, summary: {} };
    const dictSlice = text.slice(searchFrom, nextEndobj);
    const streamMatch = /(?:^|[\r\n\s>])stream\r?\n/.exec(dictSlice);
    let endIdx = nextEndobj;
    if (streamMatch) {
      const streamDataStart = searchFrom + streamMatch.index + streamMatch[0].length;
      const dictPrefix = dictSlice.slice(0, streamMatch.index);
      const lenMatch = /\/Length\s+(\d+)\b(?!\s+\d+\s+R)/.exec(dictPrefix);
      const minEndstreamPos = lenMatch ? (streamDataStart + Number(lenMatch[1])) : streamDataStart;
      let endstreamIdx = text.indexOf('endstream', minEndstreamPos);
      if (endstreamIdx < 0) endstreamIdx = text.indexOf('endstream', streamDataStart);
      if (endstreamIdx >= 0) {
        const afterStreamEndobj = text.indexOf('endobj', endstreamIdx + 'endstream'.length);
        if (afterStreamEndobj >= 0) endIdx = afterStreamEndobj;
      }
    }
    objectSpans.set(num, { start, end: endIdx + 'endobj'.length });
    headerRe.lastIndex = endIdx + 'endobj'.length;
  }

  const replacementMap = new Map();
  const setReplacement = (num, bodyStr) => {
    if (!Number.isInteger(num) || num <= 0 || num >= size) return;
    replacementMap.set(num, Buffer.from(bodyStr, 'latin1'));
  };
  const splitDictAndTail = (rawBody) => {
    const m = /(?:^|[\r\n\s>])stream\r?\n/.exec(rawBody || '');
    if (!m) return { dict: rawBody || '', tail: '' };
    const splitAt = m.index + (rawBody[m.index] === '>' ? 1 : 0);
    return { dict: rawBody.slice(0, splitAt), tail: rawBody.slice(splitAt) };
  };
  const getObjectText = (num) => {
    if (replacementMap.has(num)) return replacementMap.get(num).toString('latin1');
    const span = objectSpans.get(num);
    return span ? text.slice(span.start, span.end) : '';
  };
  const structTypeOf = (num) => {
    const m = /\/S\s*\/(\w+)/.exec(getObjectText(num));
    return m ? m[1] : null;
  };
  const extractChildRefs = (body) => {
    const refs = [];
    const arr = /\/K\s*\[([^\]]*)\]/.exec(body || '');
    if (arr) {
      if (!arr[1].includes('<<')) {
        for (const m of arr[1].matchAll(/(\d+)\s+0\s+R/g)) refs.push(Number(m[1]));
      }
    } else {
      const sr = /\/K\s+(\d+)\s+0\s+R\b/.exec(body || '');
      if (sr) refs.push(Number(sr[1]));
    }
    return refs;
  };

  let pageTabOrdersFixed = 0;
  let linkFlagsFixed = 0;
  let linkContentsAdded = 0;
  let tableHeaderScopesAdded = 0;
  let catalogLangAdded = false;
  let displayDocTitleFixed = false;

  // 1. Page /Tabs /S
  for (const [objNum] of objectSpans) {
    if (objNum <= 0 || objNum >= size) continue;
    const { dict, tail } = splitDictAndTail(getObjectText(objNum));
    if (!/\/Type\s*\/Page\b/.test(dict) || /\/Type\s*\/Pages\b/.test(dict)) continue;
    if (/\/Tabs\s*\/S\b/.test(dict)) continue;
    const updated = /\/Tabs\s*\/\w+\b/.test(dict)
      ? dict.replace(/\/Tabs\s*\/\w+\b/, '/Tabs /S')
      : dict.replace(/\/Type\s*\/Page\b/, '/Type /Page\n/Tabs /S');
    setReplacement(objNum, updated + tail + '\n');
    pageTabOrdersFixed += 1;
  }

  // 2. Link /F 4 and fallback /Contents (13-004 / 28-001)
  const anchorTextMap = opts.anchorTexts instanceof Map ? opts.anchorTexts : null;
  for (const [objNum] of objectSpans) {
    if (objNum <= 0 || objNum >= size) continue;
    const { dict, tail } = splitDictAndTail(getObjectText(objNum));
    if (!/\/Subtype\s*\/Link\b/.test(dict)) continue;
    let nextBody = dict;
    let changed = false;
    if (!/\/F\s+\d+\b/.test(nextBody)) {
      nextBody = nextBody.replace(/\/Subtype\s*\/Link\b/, '/Subtype /Link\n/F 4');
      linkFlagsFixed += 1;
      changed = true;
    }
    if (!/\/Contents\s*(?:\((?:[^()\\]|\\.)+\)|<(?!FEFF>)[0-9A-Fa-f]{2,}>)/i.test(nextBody)) {
      let uriText = '';
      const directUri = findPdfStringValueAfter(nextBody, /\/URI(?=\s*(?:\(|<[0-9A-Fa-f]))/);
      if (directUri && directUri.decoded) {
        uriText = directUri.decoded.trim();
      } else {
        const indAct = /\/A\s+(\d+)\s+0\s+R\b/.exec(nextBody);
        if (indAct) {
          const actUri = findPdfStringValueAfter(splitDictAndTail(getObjectText(Number(indAct[1]))).dict, /\/URI(?=\s*(?:\(|<[0-9A-Fa-f]))/);
          if (actUri && actUri.decoded) uriText = actUri.decoded.trim();
        }
      }
      const label = (anchorTextMap && uriText && anchorTextMap.get(uriText)) || uriText;
      if (label) {
        const encoded = pdfTextString(label.slice(0, 240));
        nextBody = /\/Contents\s*(?:\(\)|<>|<FEFF>)/i.test(nextBody)
          ? nextBody.replace(/\/Contents\s*(?:\(\)|<>|<FEFF>)/i, () => `/Contents ${encoded}`)
          : nextBody.replace(/\/Subtype\s*\/Link\b/, (m) => `${m}\n/Contents ${encoded}`);
        linkContentsAdded += 1;
        changed = true;
      }
    }
    if (changed) setReplacement(objNum, nextBody + tail + '\n');
  }

  // 3. /TH /Scope (/Column or /Row)
  const thHasScopeOrHeaders = (thBody) => {
    if (/\/(?:Scope|Headers)\b/.test(thBody)) return true;
    const indA = /\/A\s+(\d+)\s+0\s+R\b/.exec(thBody);
    if (indA && /\/(?:Scope|Headers)\b/.test(getObjectText(Number(indA[1])))) return true;
    const arrA = /\/A\s*\[([^\]]*)\]/.exec(thBody);
    if (arrA) {
      for (const rm of arrA[1].matchAll(/(\d+)\s+0\s+R/g)) {
        if (/\/(?:Scope|Headers)\b/.test(getObjectText(Number(rm[1])))) return true;
      }
    }
    return false;
  };
  const injectThScope = (thNum, scopeVal) => {
    const thBody = getObjectText(thNum);
    if (!thBody || thHasScopeOrHeaders(thBody)) return;
    let updated;
    const indA = /\/A\s+(\d+)\s+0\s+R\b/.exec(thBody);
    if (indA) {
      updated = thBody.replace(/\/A\s+(\d+)\s+0\s+R\b/, `/A [$1 0 R <</O /Table /Scope /${scopeVal}>>]`);
    } else if (/\/A\s*\[/.test(thBody)) {
      updated = /\/O\s*\/Table\b/.test(thBody)
        ? thBody.replace(/\/O\s*\/Table\b/, `/O /Table /Scope /${scopeVal}`)
        : thBody.replace(/\/A\s*\[/, `/A [<</O /Table /Scope /${scopeVal}>> `);
    } else if (/\/A\s*<<[\s\S]*?>>/.test(thBody)) {
      updated = /\/O\s*\/Table\b/.test(thBody)
        ? thBody.replace(/\/O\s*\/Table\b/, `/O /Table /Scope /${scopeVal}`)
        : thBody.replace(/\/A\s*(<<[\s\S]*?>>)/, `/A [$1 <</O /Table /Scope /${scopeVal}>>]`);
    } else {
      updated = thBody.replace(/\/S\s*\/TH\b/, `/S /TH\n/A <</O /Table /Scope /${scopeVal}>>`);
    }
    setReplacement(thNum, updated + '\n');
    tableHeaderScopesAdded += 1;
  };
  const thSeen = new Set();
  for (const [trNum] of objectSpans) {
    if (structTypeOf(trNum) !== 'TR') continue;
    const trBody = getObjectText(trNum);
    const cellRefs = extractChildRefs(trBody);
    if (!cellRefs.length) continue;
    const parentM = /\/P\s+(\d+)\s+0\s+R\b/.exec(trBody);
    const parentType = parentM ? structTypeOf(Number(parentM[1])) : null;
    const hasTd = cellRefs.some((r) => structTypeOf(r) === 'TD');
    const scopeVal = (parentType === 'THead' || (parentType !== 'TFoot' && !hasTd)) ? 'Column' : 'Row';
    for (const r of cellRefs) {
      if (structTypeOf(r) === 'TH') {
        injectThScope(r, scopeVal);
        thSeen.add(r);
      }
    }
  }
  for (const [objNum] of objectSpans) {
    if (!thSeen.has(objNum) && structTypeOf(objNum) === 'TH') injectThScope(objNum, 'Column');
  }

  // 4. Catalog /Lang & /ViewerPreferences /DisplayDocTitle true (+ /Direction /R2L for RTL languages)
  let rtlDirectionAdded = false;
  let catBody = getObjectText(rootNum);
  if (catBody) {
    let catChanged = false;
    const existingLangM = /\/Lang\s*\(([^)]+)\)/.exec(catBody);
    let effectiveLang = existingLangM ? existingLangM[1].trim() : '';
    if (!/\/Lang\s*(?:\([^)]+\)|<[0-9A-Fa-f]+>)/.test(catBody)) {
      const langVal = (typeof opts.lang === 'string' && /^[a-z]{2,3}(?:-[a-z0-9]{1,8})*$/i.test(opts.lang.trim()))
        ? opts.lang.trim()
        : 'en';
      catBody = catBody.replace(/\/Type\s*\/Catalog\b/, (m) => `${m}\n/Lang (${langVal})`);
      effectiveLang = langVal;
      catalogLangAdded = true;
      catChanged = true;
    } else if (!effectiveLang && typeof opts.lang === 'string') {
      effectiveLang = opts.lang.trim();
    }
    const wantR2L = isRtlLanguage(effectiveLang) || String(opts.direction || '').toLowerCase() === 'rtl';
    const patchVpInner = (inner) => {
      let next = String(inner || '').trim();
      let changedVp = false;
      if (!/\/DisplayDocTitle\s+true\b/.test(next)) {
        next = /\/DisplayDocTitle\s+false\b/.test(next)
          ? next.replace(/\/DisplayDocTitle\s+false\b/g, '/DisplayDocTitle true')
          : `${next}${next ? ' ' : ''}/DisplayDocTitle true`;
        displayDocTitleFixed = true;
        changedVp = true;
      }
      if (wantR2L && !/\/Direction\s*\/R2L\b/.test(next)) {
        next = /\/Direction\s*\/L2R\b/.test(next)
          ? next.replace(/\/Direction\s*\/L2R\b/g, '/Direction /R2L')
          : `${next}${next ? ' ' : ''}/Direction /R2L`;
        rtlDirectionAdded = true;
        changedVp = true;
      }
      return { next, changedVp };
    };
    const indVp = /\/ViewerPreferences\s+(\d+)\s+0\s+R\b/.exec(catBody);
    const inlVp = !indVp ? /\/ViewerPreferences\s*<<([\s\S]*?)>>/.exec(catBody) : null;
    if (indVp) {
      const vpNum = Number(indVp[1]);
      const vpSrc = getObjectText(vpNum);
      if (vpSrc) {
        let didChange = false;
        const nextVp = vpSrc.replace(/<<([\s\S]*?)>>/, (_m, inner) => {
          const patched = patchVpInner(inner);
          didChange = patched.changedVp;
          return `<<${patched.next}>>`;
        });
        if (didChange) setReplacement(vpNum, nextVp + '\n');
      }
    } else if (inlVp) {
      const patched = patchVpInner(inlVp[1]);
      if (patched.changedVp) {
        catBody = catBody.replace(/\/ViewerPreferences\s*<<([\s\S]*?)>>/, () => `/ViewerPreferences <<${patched.next}>>`);
        catChanged = true;
      }
    } else {
      const patched = patchVpInner('');
      catBody = catBody.replace(/\/Type\s*\/Catalog\b/, () => `/Type /Catalog\n/ViewerPreferences <<${patched.next}>>`);
      catChanged = true;
    }
    if (catChanged) setReplacement(rootNum, catBody + '\n');
  }

  const summary = { pageTabOrdersFixed, linkFlagsFixed, linkContentsAdded, tableHeaderScopesAdded, catalogLangAdded, displayDocTitleFixed, rtlDirectionAdded };
  if (replacementMap.size === 0) {
    return { modified: false, bytes: original, summary };
  }

  const pieces = [original];
  let cursor = original.length;
  if (original[original.length - 1] !== 0x0a) {
    pieces.push(Buffer.from('\n', 'latin1'));
    cursor += 1;
  }
  const offsets = new Map();
  for (const [num, body] of [...replacementMap.entries()].sort((a, b) => a[0] - b[0])) {
    offsets.set(num, cursor);
    pieces.push(body);
    cursor += body.length;
  }
  const numbers = [...offsets.keys()].sort((a, b) => a - b);
  let xref = 'xref\n';
  let run = [numbers[0]];
  const flushRun = () => {
    xref += `${run[0]} ${run.length}\n`;
    for (const n of run) xref += `${String(offsets.get(n)).padStart(10, '0')} 00000 n\r\n`;
  };
  for (let i = 1; i < numbers.length; i += 1) {
    if (numbers[i] === run[run.length - 1] + 1) run.push(numbers[i]);
    else { flushRun(); run = [numbers[i]]; }
  }
  flushRun();

  let trailer = `trailer\n<</Size ${size}\n/Root ${rootNum} 0 R\n`;
  if (infoMatch) trailer += `/Info ${Number(infoMatch[1])} 0 R\n`;
  trailer += `/Prev ${prevStart}>>\nstartxref\n${cursor}\n%%EOF\n`;
  pieces.push(Buffer.from(xref + trailer, 'latin1'));

  return { modified: true, bytes: Buffer.concat(pieces), summary };
}

/**
 * Deterministic multi-chunk page-range planner for large PDFs (16–130+ pages such as
 * budget books, Form 990s, and handbooks). Produces balanced `page_range` slices capped
 * at 64 parts (matching `edited_html_parts`), respects optional section break pages,
 * and avoids orphan 1–3 page tail slices.
 */
function planLargeDocumentChunks(pageCount, opts = {}) {
  const totalPages = Number.isInteger(pageCount) && pageCount > 0 ? pageCount : 0;
  const threshold = Number.isInteger(opts.threshold) && opts.threshold > 0 ? opts.threshold : 15;
  if (totalPages <= threshold) {
    return {
      recommended: false,
      totalPages,
      chunkCount: totalPages > 0 ? 1 : 0,
      targetPagesPerChunk: totalPages,
      chunks: totalPages > 0 ? [{ index: 1, startPage: 1, endPage: totalPages, pageRange: totalPages === 1 ? '1' : `1-${totalPages}`, pages: totalPages }] : [],
      workflowHint: 'Single-pass remediation fits within standard document length.',
    };
  }
  const hasDenseMath = Array.isArray(opts.mathDensePages) && opts.mathDensePages.length >= 4;
  let target = Number.isInteger(opts.targetPagesPerChunk) && opts.targetPagesPerChunk >= 2
    ? opts.targetPagesPerChunk
    : (hasDenseMath ? 8 : 12);
  // Ensure total chunk count never exceeds edited_html_parts max (64)
  if (Math.ceil(totalPages / target) > 64) {
    target = Math.ceil(totalPages / 64);
  }

  const breakSet = new Set(
    (Array.isArray(opts.breakBeforePages) ? opts.breakBeforePages : [])
      .map((n) => Number(n))
      .filter((n) => Number.isInteger(n) && n > 1 && n <= totalPages)
  );

  const rawRanges = [];
  let start = 1;
  while (start <= totalPages) {
    let end = Math.min(totalPages, start + target - 1);
    // Snap backward to a natural section break within the final 35% of the target window
    if (end < totalPages && breakSet.size > 0) {
      const minSnap = start + Math.max(2, Math.floor(target * 0.65));
      for (let p = end + 1; p >= minSnap; p -= 1) {
        if (breakSet.has(p)) {
          end = p - 1;
          break;
        }
      }
    }
    rawRanges.push({ startPage: start, endPage: end });
    start = end + 1;
  }

  // Merge tiny 1–3 page tail orphan into the preceding chunk when it stays reasonable (<= target + 3)
  if (rawRanges.length >= 2) {
    const last = rawRanges[rawRanges.length - 1];
    const prev = rawRanges[rawRanges.length - 2];
    const lastLen = last.endPage - last.startPage + 1;
    const prevLen = prev.endPage - prev.startPage + 1;
    if (lastLen <= 3 && prevLen + lastLen <= target + 3) {
      prev.endPage = last.endPage;
      rawRanges.pop();
    }
  }

  // Guarantee chunk count never exceeds edited_html_parts max (64) even after breakBeforePages snaps.
  while (rawRanges.length > 64) {
    let bestIdx = 0;
    let bestCombined = Infinity;
    for (let i = 0; i < rawRanges.length - 1; i += 1) {
      const combined = (rawRanges[i + 1].endPage - rawRanges[i].startPage + 1);
      if (combined < bestCombined) {
        bestCombined = combined;
        bestIdx = i;
      }
    }
    rawRanges[bestIdx].endPage = rawRanges[bestIdx + 1].endPage;
    rawRanges.splice(bestIdx + 1, 1);
  }

  const chunks = rawRanges.map((r, i) => ({
    index: i + 1,
    startPage: r.startPage,
    endPage: r.endPage,
    pageRange: r.startPage === r.endPage ? String(r.startPage) : `${r.startPage}-${r.endPage}`,
    pages: r.endPage - r.startPage + 1,
  }));

  return {
    recommended: true,
    totalPages,
    chunkCount: chunks.length,
    targetPagesPerChunk: target,
    chunks,
    workflowHint: `Large ${totalPages}-page PDF: remediate in ${chunks.length} page_range chunk(s) (${chunks.map((c) => c.pageRange).join(', ')}), then pass all chunk HTML files via edited_html_parts to pdf_remediate_agent_start or pdf_finalize_edited_html (with automatic split-table merging, TOC generation, and clean_rebuild PDF/UA-2 export).`,
  };
}

/**
 * Strips hallucinated empty-body placeholder tables (e.g. `Col 1 | ... | Col 3` with empty `<tbody>`)
 * without ever touching real data tables that have non-empty body cells.
 */
function stripEmptyPlaceholderTables(html) {
  const src = String(html || '');
  let removed = 0;
  const out = src.replace(
    /(?:<div\b[^>]*class=["'][^"']*table-wrap[^"']*["'][^>]*>\s*)?<table\b[^>]*>[\s\S]*?<\/table>(?:\s*<\/div>)?/gi,
    (block) => {
      const hasColPlaceholder = /<th\b[^>]*>\s*Col\s*\d+\s*<\/th>/i.test(block);
      if (!hasColPlaceholder) return block;
      const tbM = /<tbody\b[^>]*>([\s\S]*?)<\/tbody>/i.exec(block);
      const bodyText = tbM ? tbM[1].replace(/<[^>]+>/g, '').trim() : '';
      if (!tbM || !bodyText) {
        removed += 1;
        return '';
      }
      return block;
    },
  );
  return { html: out, removed };
}

/**
 * Smart Cover-Page & Vector-Artwork Preserver:
 * Detects when Page 1 of a multi-page remediated HTML document is an executive cover page
 * (low text density + cover artwork or supplied cropped vector graphic) and:
 *   1. Removes any hallucinated empty-body cover table (e.g. `Col 1 | Title | Col 3`),
 *   2. Preserves the cover artwork at the top of Page 1 with accessible alt text,
 *   3. Preserves any `<a class="skip-link">` from `<header class="doc-header">` (WCAG 2.4.1), and
 *   4. Wraps the cover title/subtitles in a WCAG AAA (>=14:1 contrast) branded cover banner
 *      so documents retain executive visual polish without sacrificing PDF/UA-2 accessibility.
 */
function preserveCoverPageArtworkInHtml(html, opts) {
  const src = String(html || '');
  const o = opts || {};
  const page1Re = /<section\b[^>]*\bid=["']page-1["'][^>]*>([\s\S]*?)<\/section>/i;
  const m = page1Re.exec(src);
  if (!m) return { html: src, applied: false, reason: 'no_page_1_section' };
  const inner = m[1];
  if (/\bexec-cover\b/.test(m[0])) return { html: src, applied: false, reason: 'already_formatted' };

  // Extract paragraphs (and non-"Source Page" headings) inside page 1 (excluding table contents)
  const withoutTables = inner.replace(/<div\b[^>]*class=["'][^"']*table-wrap[^"']*["'][^>]*>[\s\S]*?<\/div>/gi, '')
    .replace(/<table\b[^>]*>[\s\S]*?<\/table>/gi, '');
  const pMatches = [...withoutTables.matchAll(/<(?:p|h[1-3])\b[^>]*>([\s\S]*?)<\/(?:p|h[1-3])>/gi)]
    .map((x) => decodeEntities(x[1].replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim())
    .filter((t) => t && !/^source page \d+(?:\s+of\s+\d+)?$/i.test(t));

  // Detect fake empty-body cover tables (e.g., Col 1 | Title | Col 3)
  const STRICT_RASTER_DATA_URI_RE = /^data:image\/(?:png|jpeg|jpg|gif|webp|avif);base64,[A-Za-z0-9+/=\s]+$/i;
  const hasEmptyCoverTable = /<table\b[^>]*>[\s\S]*?<tbody\b[^>]*>\s*<\/tbody>[\s\S]*?<\/table>/i.test(inner);
  const figImgM = /<img\b[^>]*\bsrc=["'](data:image\/[^"']+)["'][^>]*>/i.exec(inner);
  const rawArtCandidate = typeof o.coverArtworkDataUri === 'string' && o.coverArtworkDataUri.trim()
    ? o.coverArtworkDataUri.trim()
    : (figImgM ? figImgM[1].trim() : '');
  const coverArtSrc = STRICT_RASTER_DATA_URI_RE.test(rawArtCandidate) ? rawArtCandidate.replace(/\s+/g, '') : '';

  const isCoverCandidate = (
    pMatches.length >= 2 && pMatches.length <= 12
    && pMatches.every((p) => p.length <= 160)
    && (Boolean(coverArtSrc) || hasEmptyCoverTable)
  );
  if (!isCoverCandidate) {
    return { html: src, applied: false, reason: 'not_a_cover_page', paragraphs: pMatches.length };
  }

  const contrastRatioWithWhite = (hex) => {
    const clean = hex.slice(1);
    const ch = [0, 2, 4].map((off) => {
      const c = parseInt(clean.slice(off, off + 2), 16) / 255;
      return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    });
    const L = 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2];
    return 1.05 / (L + 0.05);
  };
  const candidateBg = /^#[0-9a-f]{6}$/i.test(String(o.bannerBg || '')) ? String(o.bannerBg) : '#0b2545';
  const brandBg = contrastRatioWithWhite(candidateBg) >= 4.5 ? candidateBg : '#0b2545';
  const accentColor = /^#[0-9a-f]{6}$/i.test(String(o.accentColor || '')) ? o.accentColor : '#f4c44e';
  const altText = xmlEscape(String(o.coverArtworkAlt || 'Cover illustration preserved from original document page 1 (verify description during human review).'));
  const titleLine = xmlEscape(pMatches[0]);
  const subLines = pMatches.slice(1, -1).map((t) => xmlEscape(t));
  const dateLine = pMatches.length >= 3 ? xmlEscape(pMatches[pMatches.length - 1]) : '';

  // Avoid creating a second <h1> when the document body outside <header class="doc-header"> and page-1 already carries an <h1>.
  const withoutDocHeaderAndPage1 = src
    .replace(/<header\b[^>]*class=["'][^"']*doc-header[^"']*["'][^>]*>[\s\S]*?<\/header>/gi, '')
    .replace(page1Re, '');
  const bodyAlreadyHasH1 = /<h1\b/i.test(withoutDocHeaderAndPage1);

  const coverCss = `<style data-allo-exec-cover="1">
.exec-cover{border:1px solid #cbd5e1;border-radius:10px;overflow:hidden;margin:0 0 24px;background:#fff;break-after:page;page-break-after:always}
.exec-cover-art{margin:0;padding:18px 20px 10px;border:0;background:#fff;text-align:center}
.exec-cover-art img{max-width:88%;max-height:4.5in;height:auto;display:block;margin:0 auto}
.exec-cover-banner{background:${brandBg};color:#ffffff;border-top:6px solid ${accentColor};padding:28px 28px 30px;text-align:center}
.exec-cover-banner h1,.exec-cover-banner .cover-title{margin:0 0 10px;font-size:2rem;line-height:1.18;font-weight:700;color:#ffffff;border:0;padding:0}
.exec-cover-banner .cover-sub{margin:0 0 8px;font-size:1.2rem;font-weight:700;color:#f1f5f9}
.exec-cover-banner .cover-date{margin:0;font-size:1rem;color:#fde68a;font-weight:600}
@media print{.exec-cover{border:0;border-radius:0;margin:0;min-height:9.2in;display:flex;flex-direction:column;justify-content:space-between}.exec-cover-banner{-webkit-print-color-adjust:exact;print-color-adjust:exact;margin-top:auto}}
</style>`;

  const artBlock = coverArtSrc
    ? `<figure class="exec-cover-art"><img src="${xmlEscape(coverArtSrc)}" alt="${altText}"></figure>`
    : '';
  const headingEl = bodyAlreadyHasH1
    ? `<p id="cover-h1" class="cover-title">${titleLine}</p>`
    : `<h1 id="cover-h1">${titleLine}</h1>`;
  const coverSection = `<section class="exec-cover" id="page-1" aria-labelledby="cover-h1">${artBlock}<div class="exec-cover-banner">${headingEl}${subLines.map((s) => `<p class="cover-sub">${s}</p>`).join('')}${dateLine ? `<p class="cover-date">${dateLine}</p>` : ''}</div></section>`;

  let out = src;
  if (!out.includes('data-allo-exec-cover="1"')) {
    out = out.replace(/<\/head>/i, () => `${coverCss}\n</head>`);
  }
  out = out.replace(/<header\b[^>]*class=["'][^"']*doc-header[^"']*["'][^>]*>([\s\S]*?)<\/header>\s*/i, (_hdr, hdrInner) => {
    const skipNavM = /<nav\b[^>]*class=["'][^"']*skip-nav[^"']*["'][^>]*>[\s\S]*?<\/nav>/i.exec(hdrInner || '');
    if (skipNavM) return `${skipNavM[0]}\n`;
    const skipM = /<a\b[^>]*class=["'][^"']*skip-link[^"']*["'][^>]*>[\s\S]*?<\/a>/i.exec(hdrInner || '');
    return skipM ? `<nav class="skip-nav" aria-label="Skip link">${skipM[0]}</nav>\n` : '';
  });
  out = out.replace(page1Re, () => coverSection);
  return {
    html: out,
    applied: true,
    removedEmptyCoverTable: hasEmptyCoverTable,
    preservedCoverArtwork: Boolean(coverArtSrc),
  };
}

const CHROMIUM_PRIVACY_ARGS = Object.freeze([
  '--disable-background-networking',
  '--disable-background-timer-throttling',
  '--disable-backgrounding-occluded-windows',
  '--disable-component-update',
  '--disable-default-apps',
  '--disable-domain-reliability',
  '--disable-features=AutofillServerCommunication,MediaRouter,OptimizationHints',
  '--disable-renderer-backgrounding',
  '--disable-sync',
  '--metrics-recording-only',
  '--no-first-run',
  '--webrtc-ip-handling-policy=disable_non_proxied_udp',
  '--force-webrtc-ip-handling-policy',
]);

module.exports = {
  CHROMIUM_PRIVACY_ARGS,
  MAX_HTML_BYTES,
  MAX_MATHML_FRAGMENTS,
  MAX_MATHML_FRAGMENT_BYTES,
  MAX_MATHML_TOTAL_BYTES,
  MATHML_XMLNS,
  NON_STANDARD_ROLES,
  isRtlLanguage,
  xmlEscape,
  decodeEntities,
  pdfTextString,
  extractHtmlTitle,
  extractHtmlLang,
  extractAnchorTexts,
  sanitizeMathMlFragment,
  extractMathMlFragmentsFromHtml,
  isTrivialPlainNumberMathMl,
  instrumentMathMlForChromiumPdf,
  detectNonLatinOrShapingScript,
  detectMathFontsInPdfBytes,
  extractPdfPageLayoutMeta,
  detectSlideDeckLayout,
  stripEmptyPlaceholderTables,
  preserveCoverPageArtworkInHtml,
  applySlideDeck16x9Preset,
  prepareHtmlForChromiumPdf,
  enrichFootnotesAndEndnotesInHtml,
  normalizeTableAriaAndEmptyHeadersInHtml,
  ensureTableHeaderScopesInHtml,
  enrichComplexTableHeadersInHtml,
  unwrapDecorativeFiguresForPdfUa,
  wrapBareNoteInlineContentForPdfUa,
  wrapBareDivInlineContentForPdfUa,
  wrapUntaggedPrefix,
  sanitizeToUnicodeCmapStream,
  buildXmpPacket,
  finalizeTaggedPdfBytes,
  patchPdfMatterhornAttributes,
  planLargeDocumentChunks,
  structuralMarkersFromBuffer,
  inspectPdfTagTreeMatterhorn,
  inspectPdfStructureLimits,
};
