'use strict';

/**
 * AlloFlow Multilingual Translation Kit — Optional Pipeline Component.
 *
 * Provides:
 *   1. Canonical Portland Public Schools (PPS) + general language metadata registry
 *      with native-script endonyms, BCP-47 tags, RTL flags, script Unicode checks,
 *      and honest community-review priority tiers.
 *   2. Deterministic Translation Accuracy & Fidelity Checker (`checkTranslationAccuracy`)
 *      verifying 100% numeric/currency/date/phone/email/URL preservation, HTML structural
 *      parity, target-script Unicode integrity, RTL/logical CSS readiness, and untranslated
 *      source leakage, plus optional blind back-translation negation/clause checks.
 *   3. WCAG 2.1 AA Native-Script Language Switcher Bar (`injectLanguageSwitcherBar`)
 *      with pure-HTML, zero-JS `<details class="allo-lang-menu">` link menu (CSP
 *      `script-src 'none'` & WCAG 3.2.2 safe) + matching PDF/UA-2 download button
 *      (automatically hidden in `@media print` so printed PDFs stay clean).
 *
 * Honesty & Scope: Automated fidelity checks verify structural, numeric, link, script,
 * and RTL integrity; they do NOT certify translation accuracy or cultural fluency.
 * Every AI-translated document remains an unsigned draft until reviewed by qualified
 * bilingual staff (e.g., PPS Multilingual & Multicultural Center) or native speakers.
 */

const PPS_MAJOR_LANGUAGES = Object.freeze([
  { code: 'en', name: 'English', nativeName: 'English', dir: 'ltr', script: 'latin', reviewTier: 'source' },
  { code: 'es', name: 'Spanish', nativeName: 'Español', dir: 'ltr', script: 'latin', reviewTier: 'bilingual_review' },
  { code: 'fr', name: 'French', nativeName: 'Français', dir: 'ltr', script: 'latin', reviewTier: 'bilingual_review' },
  { code: 'pt', name: 'Portuguese', nativeName: 'Português', dir: 'ltr', script: 'latin', reviewTier: 'bilingual_review' },
  { code: 'ar', name: 'Arabic', nativeName: 'العربية', dir: 'rtl', script: 'arabic', reviewTier: 'bilingual_review' },
  { code: 'so', name: 'Somali', nativeName: 'Soomaali', dir: 'ltr', script: 'latin', reviewTier: 'community_review_priority' },
  { code: 'km', name: 'Khmer', nativeName: 'ខ្មែរ', dir: 'ltr', script: 'khmer', reviewTier: 'community_review_priority' },
  { code: 'vi', name: 'Vietnamese', nativeName: 'Tiếng Việt', dir: 'ltr', script: 'vietnamese', reviewTier: 'bilingual_review' },
  { code: 'ach', name: 'Acholi', nativeName: 'Leb Acoli', dir: 'ltr', script: 'latin', reviewTier: 'community_review_priority' },
  { code: 'ln', name: 'Lingala', nativeName: 'Lingála', dir: 'ltr', script: 'latin', reviewTier: 'community_review_priority' },
  { code: 'rw', name: 'Kinyarwanda', nativeName: 'Ikinyarwanda', dir: 'ltr', script: 'latin', reviewTier: 'community_review_priority' },
  { code: 'fa', name: 'Persian / Dari', nativeName: 'فارسی / دری', dir: 'rtl', script: 'arabic', reviewTier: 'community_review_priority' },
]);

const RTL_LANG_RE = /^(?:ar|he|iw|fa|prs|ps|ur|yi|ku|dv|sd|ug)(?:-|$)/i;

const EXTRA_LANGUAGE_SCRIPTS = Object.freeze({
  he: { name: 'Hebrew', nativeName: 'עברית', dir: 'rtl', script: 'hebrew', reviewTier: 'bilingual_review' },
  iw: { name: 'Hebrew', nativeName: 'עברית', dir: 'rtl', script: 'hebrew', reviewTier: 'bilingual_review' },
  ur: { name: 'Urdu', nativeName: 'اردو', dir: 'rtl', script: 'arabic', reviewTier: 'bilingual_review' },
  ps: { name: 'Pashto', nativeName: 'پښتو', dir: 'rtl', script: 'arabic', reviewTier: 'community_review_priority' },
  prs: { name: 'Dari', nativeName: 'دری', dir: 'rtl', script: 'arabic', reviewTier: 'community_review_priority' },
  ru: { name: 'Russian', nativeName: 'Русский', dir: 'ltr', script: 'cyrillic', reviewTier: 'bilingual_review' },
  uk: { name: 'Ukrainian', nativeName: 'Українська', dir: 'ltr', script: 'cyrillic', reviewTier: 'bilingual_review' },
  zh: { name: 'Chinese', nativeName: '中文', dir: 'ltr', script: 'cjk', reviewTier: 'bilingual_review' },
  ja: { name: 'Japanese', nativeName: '日本語', dir: 'ltr', script: 'cjk', reviewTier: 'bilingual_review' },
  ko: { name: 'Korean', nativeName: '한국어', dir: 'ltr', script: 'cjk', reviewTier: 'bilingual_review' },
});

function getLanguageInfo(code) {
  const norm = String(code || '').trim().toLowerCase();
  const base = norm.split('-')[0];
  const hit = PPS_MAJOR_LANGUAGES.find((l) => l.code === norm || l.code === base);
  if (hit) return { ...hit };
  if (Object.prototype.hasOwnProperty.call(EXTRA_LANGUAGE_SCRIPTS, base)) {
    return { code: norm || base, ...EXTRA_LANGUAGE_SCRIPTS[base] };
  }
  return {
    code: norm || 'und',
    name: norm || 'Unknown',
    nativeName: norm || 'Unknown',
    dir: RTL_LANG_RE.test(norm) ? 'rtl' : 'ltr',
    script: RTL_LANG_RE.test(norm) ? 'rtl-other' : 'latin',
    reviewTier: 'community_review_priority',
  };
}

/**
 * Normalize localized numerals (Arabic-Indic ٠-٩, Eastern Arabic-Indic ۰-۹, Khmer ០-៩)
 * to ASCII 0-9 so numeric preservation checks work accurately across scripts.
 */
function normalizeLocalizedDigits(str) {
  let out = String(str || '');
  out = out.replace(/[\u0660-\u0669]/g, (c) => String(c.charCodeAt(0) - 0x0660));
  out = out.replace(/[\u06F0-\u06F9]/g, (c) => String(c.charCodeAt(0) - 0x06f0));
  out = out.replace(/[\u17E0-\u17E9]/g, (c) => String(c.charCodeAt(0) - 0x17e0));
  return out;
}

const CHROME_STRIP_ATTR_RE = /\bdata-allo-(?:lang-switcher|translation-note|audio-bar|bilingual-review|bi-en-pane|low-vision-bar|udl-bar|udl-mask|karaoke|nocost-qa|advisory-banner|review-chrome|review-banner|framing-banner|retranslate-flag)(?=[\s=/>]|$)|\bid\s*=\s*(?:"(?:allo-reader-bar|allo-lv-bar|allo-udl-mask)"|'(?:allo-reader-bar|allo-lv-bar|allo-udl-mask)'|(?:allo-reader-bar|allo-lv-bar|allo-udl-mask)(?=[\s/>]|$))|\bclass\s*=\s*(?:"[^"]*\b(?:allo-lv-bar|allo-udl-bar|allo-udl-mask|allo-karaoke|allo-translation-draft-banner|allo-advisory-banner|allo-qa-banner|allo-review-banner|allo-draft-banner)\b[^"]*"|'[^']*\b(?:allo-lv-bar|allo-udl-bar|allo-udl-mask|allo-karaoke|allo-translation-draft-banner|allo-advisory-banner|allo-qa-banner|allo-review-banner|allo-draft-banner)\b[^']*')/i;
const VOID_HTML_TAGS = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source', 'track', 'wbr']);
const RTL_PHYSICAL_CSS_RE = /(?:^|[\s;{])(?:(?:border-(?:left|right)(?:-(?:width|color|style))?|padding-(?:left|right)|margin-(?:left|right))\s*:|text-align\s*:\s*(?:left|right)\b)/i;

function findTagClose(html, openIdx) {
  let quote = '';
  for (let i = openIdx + 1; i < html.length; i++) {
    const ch = html[i];
    if (quote) {
      if (ch === quote) quote = '';
    } else if (ch === '"' || ch === "'") {
      quote = ch;
    } else if (ch === '>') {
      return i;
    }
  }
  return -1;
}

function stripBalancedChromeElements(html, attrRe) {
  const src = String(html || '');
  const out = [];
  let pos = 0;
  while (pos < src.length) {
    const lt = src.indexOf('<', pos);
    if (lt === -1) {
      out.push(src.slice(pos));
      break;
    }
    const next = src[lt + 1];
    if (!next || next === '/' || next === '!' || next === '?') {
      const gt = findTagClose(src, lt);
      if (gt === -1) {
        out.push(src.slice(pos));
        break;
      }
      out.push(src.slice(pos, gt + 1));
      pos = gt + 1;
      continue;
    }
    const gt = findTagClose(src, lt);
    if (gt === -1) {
      out.push(src.slice(pos));
      break;
    }
    const inside = src.slice(lt + 1, gt);
    const nameM = /^([A-Za-z][A-Za-z0-9:-]*)/.exec(inside);
    if (!nameM) {
      out.push(src.slice(pos, gt + 1));
      pos = gt + 1;
      continue;
    }
    const tagName = nameM[1].toLowerCase();
    const attrText = inside.slice(nameM[0].length);
    if (!attrRe.test(attrText)) {
      out.push(src.slice(pos, gt + 1));
      pos = gt + 1;
      continue;
    }
    out.push(src.slice(pos, lt), ' ');
    const selfClosing = /\/\s*$/.test(inside) || VOID_HTML_TAGS.has(tagName);
    if (selfClosing) {
      pos = gt + 1;
      continue;
    }
    // Linear-time depth scan to consume nested same-tag children (e.g. nested <div> inside audio bar).
    let depth = 1;
    let scan = gt + 1;
    while (scan < src.length && depth > 0) {
      const nlt = src.indexOf('<', scan);
      if (nlt === -1) {
        scan = src.length;
        break;
      }
      const ngt = findTagClose(src, nlt);
      if (ngt === -1) {
        scan = src.length;
        break;
      }
      const nInside = src.slice(nlt + 1, ngt);
      if (nInside[0] === '/') {
        const cm = /^\/\s*([A-Za-z][A-Za-z0-9:-]*)/.exec(nInside);
        if (cm && cm[1].toLowerCase() === tagName) depth--;
      } else if (nInside[0] !== '!' && nInside[0] !== '?') {
        const om = /^([A-Za-z][A-Za-z0-9:-]*)/.exec(nInside);
        if (om && om[1].toLowerCase() === tagName && !/\/\s*$/.test(nInside)) depth++;
      }
      scan = ngt + 1;
    }
    pos = scan;
  }
  return out.join('');
}

function stripNonVisibleHtml(html) {
  const withoutCommentsAndCode = String(html || '')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ')
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ');
  return stripBalancedChromeElements(withoutCommentsAndCode, CHROME_STRIP_ATTR_RE);
}

function decodeHtmlEntities(str) {
  return String(str || '').replace(/&(nbsp|amp|lt|gt|quot|apos|#(\d+)|#x([0-9a-f]+));/gi, (_whole, name, dec, hex) => {
    const low = name.toLowerCase();
    if (low === 'nbsp') return ' ';
    if (low === 'amp') return '&';
    if (low === 'lt') return '<';
    if (low === 'gt') return '>';
    if (low === 'quot') return '"';
    if (low === 'apos') return "'";
    const cp = dec !== undefined ? parseInt(dec, 10) : parseInt(hex, 16);
    if (Number.isSafeInteger(cp) && cp > 0 && cp <= 0x10ffff && (cp < 0xd800 || cp > 0xdfff)) {
      if (cp === 0xa0) return ' ';
      return String.fromCodePoint(cp);
    }
    return ' ';
  });
}

function extractVisibleText(html) {
  const body = stripNonVisibleHtml(html);
  return decodeHtmlEntities(body.replace(/<[^>]+>/g, ' '))
    .replace(/\s+/g, ' ')
    .trim();
}

function normalizeCanonicalNumericToken(rawTok) {
  let s = String(rawTok || '').replace(/\s+/g, '').replace(/\u2212/g, '-');
  if (!s) return '';
  // Normalize sign placement so "-$5" and "$-5" canonicalize identically.
  let sign = '';
  let currency = '';
  let suffix = '';
  if (s.startsWith('-')) {
    sign = '-';
    s = s.slice(1);
  }
  const curM = /^([$€£¥])/.exec(s);
  if (curM) {
    currency = curM[1];
    s = s.slice(1);
    if (!sign && s.startsWith('-')) {
      sign = '-';
      s = s.slice(1);
    }
  }
  if (s.endsWith('%')) {
    suffix = '%';
    s = s.slice(0, -1);
  }
  if (s.includes(',') && s.includes('.')) {
    const lastComma = s.lastIndexOf(',');
    const lastDot = s.lastIndexOf('.');
    if (lastComma > lastDot && /^\d{1,2}$/.test(s.slice(lastComma + 1))) {
      // European format e.g. 1.234,56 -> 1234.56
      s = s.replace(/\./g, '').replace(',', '.');
    } else {
      // US/UK format e.g. 1,234.56 -> 1234.56
      s = s.replace(/,/g, '');
    }
  } else if (s.includes(',')) {
    const parts = s.split(',');
    if (parts.length === 2 && /^\d{1,2}$/.test(parts[1])) {
      // European decimal comma e.g. 3,5 or 12,75 -> 3.5 / 12.75
      s = parts[0] + '.' + parts[1];
    } else if (parts.length >= 2 && parts.slice(1).every((p) => /^\d{3}$/.test(p))) {
      // Thousands grouping e.g. 1,000 or 1,234,567 -> 1000 / 1234567
      s = parts.join('');
    } else {
      // Ambiguous comma placement: keep '.' only if decimal-like, else strip
      s = s.replace(/,/g, '.');
    }
  }
  if (!/\d/.test(s)) return '';
  return sign + currency + s + suffix;
}

function extractCanonicalNumbers(text) {
  const norm = normalizeLocalizedDigits(text).replace(/\u2212/g, '-');
  // Preserve standalone/leading negative signs (ASCII '-' not preceded by word/digit/slash, or Unicode '−' converted above),
  // common currency symbols ($, €, £, ¥), thousands/decimal commas, and trailing percent.
  const re = /(^|[^\w/$€£¥])?(-?\s*(?:[$€£¥]\s*-?\s*)?\d(?:[\d.,]*\d)?%?)/g;
  const counts = new Map();
  let m;
  while ((m = re.exec(norm)) !== null) {
    let tok = m[2];
    const leadBoundary = m[1];
    // Do not absorb a hyphen inside a hyphenated identifier/date/range/spaced phone number
    // (e.g. "2026-12-20", "(877) 362 - 3500", "§ 071 - 101 - VII", "2024 - 25", "room-4") as a minus sign.
    const tokStart = m.index + (leadBoundary ? leadBoundary.length : 0);
    const prefix = norm.slice(0, tokStart);
    if (tok.startsWith('-') && ((leadBoundary === undefined && m.index > 0) || /\d\s*$/.test(prefix))) {
      tok = tok.slice(1).trimStart();
    }
    const clean = normalizeCanonicalNumericToken(tok);
    if (!clean) continue;
    counts.set(clean, (counts.get(clean) || 0) + 1);
  }
  return counts;
}

function extractUrls(html) {
  const clean = stripNonVisibleHtml(html);
  const urls = new Set();
  const re = /\bhref\s*=\s*(?:"((?:https?:\/\/|mailto:|tel:)[^"]+)"|'((?:https?:\/\/|mailto:|tel:)[^']+)')/gi;
  let m;
  while ((m = re.exec(clean)) !== null) {
    urls.add((m[1] || m[2] || '').trim());
  }
  return urls;
}

function extractEmails(text) {
  return new Set((String(text || '').match(/[A-Za-z0-9][A-Za-z0-9._%+-]*@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g) || []).map((e) => e.toLowerCase()));
}

function countStructureTags(html) {
  const clean = stripNonVisibleHtml(html);
  const count = (re) => (clean.match(re) || []).length;
  return {
    headings: count(/<h[1-6]\b/gi),
    tables: count(/<table\b/gi),
    rows: count(/<tr\b/gi),
    formControls: count(/<(?:input|select|textarea)\b/gi),
    images: count(/<img\b/gi),
    links: count(/<a\b[^>]*href=/gi),
  };
}

function escapeHtml(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function escapeJsonForHtmlScript(value) {
  return JSON.stringify(value)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

function sanitizeSwitcherHref(raw) {
  const s = String(raw || '').trim();
  if (!s || /[\x00-\x1f\x7f<>"'`]/.test(s)) return '';
  if (/^(?:javascript|vbscript|data|file):/i.test(s) || /^\/\//.test(s)) return '';
  if (/^https:\/\//i.test(s)) {
    try {
      const u = new URL(s);
      return u.protocol === 'https:' && !u.username && !u.password ? u.href : '';
    } catch (_) {
      return '';
    }
  }
  if (/^[a-z][a-z0-9+.-]*:/i.test(s)) return '';
  if (/(?:^|[\\/])\.\.(?:[\\/]|$)/.test(s) || s.startsWith('/')) return '';
  return s;
}

/**
 * Deterministic Translation Accuracy & Fidelity Checker.
 * Compares the English source HTML against a translated HTML document for `targetLangCode`.
 */
function checkTranslationAccuracy(sourceHtml, translatedHtml, targetLangCode, opts = {}) {
  const lang = getLanguageInfo(targetLangCode);
  const srcText = extractVisibleText(sourceHtml);
  const dstText = extractVisibleText(translatedHtml);
  const findings = [];
  const add = (severity, code, detail, sample) => findings.push({ severity, code, detail, ...(sample ? { sample } : {}) });

  // 1. HTML lang / dir / RTL logical CSS checks
  const htmlTagM = /<html\b([^>]*)>/i.exec(String(translatedHtml || ''));
  const htmlAttrs = htmlTagM ? htmlTagM[1] : '';
  const langAttrM = /\blang\s*=\s*(?:"([^"]+)"|'([^']+)')/i.exec(htmlAttrs);
  const dirAttrM = /\bdir\s*=\s*(?:"([^"]+)"|'([^']+)')/i.exec(htmlAttrs);

  const expectedBase = lang.code.split('-')[0].toLowerCase();
  const actualLang = (langAttrM ? (langAttrM[1] || langAttrM[2]) : '').trim().toLowerCase();
  const actualDir = (dirAttrM ? (dirAttrM[1] || dirAttrM[2]) : '').trim().toLowerCase();
  if (!actualLang || (actualLang !== lang.code && actualLang.split('-')[0] !== expectedBase)) {
    add('fail', 'lang-attr-mismatch', `Expected <html lang="${lang.code}">, found "${actualLang || '(missing)'}".`);
  }
  if (lang.dir === 'rtl' && actualDir !== 'rtl') {
    add('fail', 'rtl-dir-missing', `RTL language "${lang.name}" requires dir="rtl" on <html>.`);
  }
  if (lang.dir === 'ltr' && actualDir === 'rtl') {
    add('fail', 'ltr-dir-wrong', `LTR language "${lang.name}" must not declare dir="rtl".`);
  }
  if (lang.dir === 'rtl') {
    const styleBlocks = String(translatedHtml || '').match(/<style\b[^>]*>[\s\S]*?<\/style>/gi) || [];
    const physHits = [];
    for (const blk of styleBlocks) {
      if (/data-allo-(?:lang-switcher|bi|low-vision)-css/i.test(blk)) continue;
      if (RTL_PHYSICAL_CSS_RE.test(blk)) physHits.push('physical CSS in RTL <style>');
    }
    const cleanForInline = stripNonVisibleHtml(translatedHtml);
    const inlineStyleRe = /\bstyle\s*=\s*(?:"([^"]*)"|'([^']*)')/gi;
    let ism;
    while ((ism = inlineStyleRe.exec(cleanForInline)) !== null) {
      const decl = ism[1] !== undefined ? ism[1] : ism[2];
      if (RTL_PHYSICAL_CSS_RE.test(decl)) {
        physHits.push('physical CSS in RTL inline style');
        break;
      }
    }
    if (physHits.length) {
      add('warn', 'rtl-physical-css', 'RTL document still contains physical *-left/*-right or text-align:left|right CSS rules; prefer logical inline-start / inline-end properties.');
    }
  }

  // 2. Mojibake & replacement char check
  const moji = dstText.match(/\uFFFD|â€”|â€“|â€™|Ã©|Ã¡|Ã±/g) || [];
  if (moji.length) {
    add('fail', 'encoding-mojibake', `Detected ${moji.length} corrupted/mojibake character sequence(s) in translated text.`, moji.slice(0, 5));
  }

  // 3. Target-script Unicode integrity check
  const letters = dstText.replace(/[\s\d\p{P}\p{S}]/gu, '');
  let scriptCoveragePct = 100;
  if (letters.length >= 20) {
    if (lang.script === 'arabic') {
      const arChars = (letters.match(/[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/g) || []).length;
      scriptCoveragePct = Math.round((arChars / letters.length) * 100);
      if (scriptCoveragePct < 45) {
        add('fail', 'target-script-low', `Arabic script coverage is only ${scriptCoveragePct}% of letters (expected >= 45%); check for untranslated English.`);
      }
    } else if (lang.script === 'hebrew') {
      const heChars = (letters.match(/[\u0590-\u05FF]/g) || []).length;
      scriptCoveragePct = Math.round((heChars / letters.length) * 100);
      if (scriptCoveragePct < 45) {
        add('fail', 'target-script-low', `Hebrew script coverage is only ${scriptCoveragePct}% of letters (expected >= 45%); check for untranslated English.`);
      }
    } else if (lang.script === 'cyrillic') {
      const cyChars = (letters.match(/[\u0400-\u04FF]/g) || []).length;
      scriptCoveragePct = Math.round((cyChars / letters.length) * 100);
      if (scriptCoveragePct < 45) {
        add('fail', 'target-script-low', `Cyrillic script coverage is only ${scriptCoveragePct}% of letters (expected >= 45%); check for untranslated English.`);
      }
    } else if (lang.script === 'khmer') {
      const kmChars = (letters.match(/[\u1780-\u17FF\u19E0-\u19FF]/g) || []).length;
      scriptCoveragePct = Math.round((kmChars / letters.length) * 100);
      if (scriptCoveragePct < 45) {
        add('fail', 'target-script-low', `Khmer script coverage is only ${scriptCoveragePct}% of letters (expected >= 45%); check for untranslated English.`);
      }
    } else if (lang.script === 'cjk') {
      const cjkChars = (letters.match(/[\u3400-\u4DBF\u4E00-\u9FFF\u3040-\u309F\u30A0-\u30FF\uAC00-\uD7AF]/g) || []).length;
      scriptCoveragePct = Math.round((cjkChars / letters.length) * 100);
      if (scriptCoveragePct < 35) {
        add('fail', 'target-script-low', `CJK script coverage is only ${scriptCoveragePct}% of letters (expected >= 35%); check for untranslated English.`);
      }
    } else if (lang.script === 'vietnamese') {
      const viMarks = (letters.match(/[ăâđêôơưàáảãạằắẳẵặầấẩẫậèéẻẽẹềếểễệìíỉĩịòóỏõọồốổỗộờớởỡợùúủũụừứửữựỳýỷỹỵ]/gi) || []).length;
      scriptCoveragePct = Math.round((viMarks / letters.length) * 100);
      if (viMarks < 3) {
        add('warn', 'target-diacritics-missing', 'Very few Vietnamese diacritics detected; verify translation did not fall back to English or strip tone marks.');
      }
    }
  }

  // 4. Text length sanity ratio (catches truncated/gutted translations)
  const lenRatio = srcText.length > 0 ? +(dstText.length / srcText.length).toFixed(2) : 1;
  const minRatio = lang.script === 'khmer' || /^(?:zh|ja|ko)/.test(lang.code) ? 0.35 : 0.55;
  if (srcText.length >= 80 && lenRatio < minRatio) {
    add('fail', 'translation-truncated', `Translated text length ratio is ${lenRatio} (${dstText.length} vs ${srcText.length} source chars); content may have been dropped.`);
  }

  // 5. Numeric, currency, date, email & URL fidelity
  const srcNums = extractCanonicalNumbers(srcText);
  const dstNums = extractCanonicalNumbers(dstText);
  const missingNumbers = [];
  for (const [tok, cnt] of srcNums.entries()) {
    const have = dstNums.get(tok) || 0;
    // Allow currency token "$40"/"€20"/"£15"/"¥500" to match localized bare "40"/"20" (e.g. "20 euros") across both keys
    const bare = tok.replace(/^[$€£¥]/, '');
    const combined = tok === bare ? have : have + (dstNums.get(bare) || 0);
    if (combined < cnt) {
      missingNumbers.push(tok);
    }
  }
  if (missingNumbers.length) {
    add('fail', 'numeric-fidelity-loss', `${missingNumbers.length} number/currency token(s) from English source are missing in translation.`, missingNumbers.slice(0, 8));
  }

  const srcEmails = extractEmails(srcText);
  const dstEmails = extractEmails(dstText);
  const missingEmails = Array.from(srcEmails).filter((e) => !dstEmails.has(e));
  if (missingEmails.length) {
    add('fail', 'email-missing', `Email address(es) missing or altered in translation.`, missingEmails);
  }

  const srcUrls = extractUrls(sourceHtml);
  const dstUrls = extractUrls(translatedHtml);
  const missingUrls = Array.from(srcUrls).filter((u) => !dstUrls.has(u));
  if (missingUrls.length) {
    add('fail', 'url-href-altered', `${missingUrls.length} link href URL(s) from English source were altered or dropped.`, missingUrls.slice(0, 5));
  }

  // 6. Structural parity
  const srcStruct = countStructureTags(sourceHtml);
  const dstStruct = countStructureTags(translatedHtml);
  const structMismatches = [];
  for (const k of ['headings', 'tables', 'rows', 'formControls', 'images']) {
    if (srcStruct[k] !== dstStruct[k]) {
      structMismatches.push(`${k}: source=${srcStruct[k]} vs translated=${dstStruct[k]}`);
    }
  }
  if (structMismatches.length) {
    add('fail', 'structure-parity-mismatch', 'HTML element structure changed during translation.', structMismatches);
  }

  // 7. Untranslated English sentence leakage check (for non-English targets)
  if (expectedBase !== 'en' && srcText.length > 100) {
    const srcSents = srcText.split(/(?<=[.!?])\s+/).map((s) => s.trim()).filter((s) => s.split(/\s+/).length >= 6);
    const leaked = srcSents.filter((s) => dstText.includes(s));
    if (leaked.length >= 2 || (srcSents.length > 0 && leaked.length / srcSents.length >= 0.25)) {
      add('warn', 'untranslated-english-leakage', `${leaked.length} multi-word English sentence(s) appear copied verbatim into ${lang.name}.`, leaked.slice(0, 3));
    }
  }

  // 8. Optional blind back-translation check (if caller passes `opts.backTranslatedText`)
  let backTranslation = null;
  if (opts && typeof opts.backTranslatedText === 'string' && opts.backTranslatedText.trim()) {
    backTranslation = verifyBackTranslationEquivalence(srcText, opts.backTranslatedText);
    if (backTranslation.negationDelta >= 2) {
      add('warn', 'back-translation-negation-shift', `Blind back-translation negation count shifted (${backTranslation.sourceNegations} source vs ${backTranslation.backNegations} back-translated); verify no "not/never/must not" clauses flipped.`);
    }
    if (backTranslation.keywordRecallPct < 55) {
      add('warn', 'back-translation-low-recall', `Blind back-translation key-term recall is ${backTranslation.keywordRecallPct}% (expected >= 55%); check for omitted details.`);
    }
  }

  // 9. Community-review tier advisory for lower-resource Portland languages
  if (lang.reviewTier === 'community_review_priority') {
    add(
      'info',
      'low-resource-language-review-priority',
      `${lang.name} (${lang.nativeName}) is a lower-resource community language where AI translation accuracy varies; prioritize native-speaker / PPS Multilingual & Multicultural Center verification before publication.`
    );
  }

  const failCount = findings.filter((f) => f.severity === 'fail').length;
  const warnCount = findings.filter((f) => f.severity === 'warn').length;
  return {
    language: lang,
    status: failCount > 0 ? 'failed' : warnCount > 0 ? 'warn' : 'passed',
    failCount,
    warnCount,
    metrics: {
      sourceChars: srcText.length,
      translatedChars: dstText.length,
      lengthRatio: lenRatio,
      scriptCoveragePct,
      sourceNumbersChecked: srcNums.size,
      missingNumberCount: missingNumbers.length,
      urlsPreserved: srcUrls.size - missingUrls.length,
      urlsTotal: srcUrls.size,
      structure: { source: srcStruct, translated: dstStruct },
    },
    backTranslation,
    findings,
    reviewRequired: true,
    scope:
      'Automated translation fidelity checks verify numbers, links, structure, script encoding, and RTL setup; they do not certify translation accuracy or cultural fluency. Have a qualified bilingual reviewer or the PPS Multilingual & Multicultural Center verify before official publication.',
  };
}

/**
 * Compares original English text vs. an independent blind back-translation to detect
 * flipped negations and major omitted concepts.
 */
function verifyBackTranslationEquivalence(sourceEnglish, backTranslatedEnglish) {
  const negRe = /\b(?:not|never|no|none|cannot|can't|won't|don't|doesn't|must not|prohibited|forbidden|without)\b/gi;
  const srcNeg = (String(sourceEnglish || '').match(negRe) || []).length;
  const backNeg = (String(backTranslatedEnglish || '').match(negRe) || []).length;

  const stop = new Set(['about', 'after', 'again', 'against', 'their', 'there', 'these', 'those', 'which', 'where', 'while', 'would', 'should', 'could', 'other', 'under', 'every', 'between', 'through', 'during', 'before', 'because']);
  const tokens = (s) =>
    new Set(
      String(s || '')
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, ' ')
        .split(/\s+/)
        .filter((w) => w.length >= 5 && !stop.has(w))
    );
  const srcSet = tokens(sourceEnglish);
  const backSet = tokens(backTranslatedEnglish);
  let matched = 0;
  for (const w of srcSet) if (backSet.has(w)) matched++;
  const recallPct = srcSet.size > 0 ? Math.round((matched / srcSet.size) * 100) : 100;
  return {
    sourceNegations: srcNeg,
    backNegations: backNeg,
    negationDelta: Math.abs(srcNeg - backNeg),
    keywordRecallPct: recallPct,
  };
}

/**
 * Injects a WCAG 2.1 AA Native-Script Language Switcher Bar + per-language PDF/UA-2
 * download link into an accessible HTML page.
 *
 * - Lists every available language in its OWN native script with proper `lang`, `hreflang`, and `dir`.
 * - Uses a pure-HTML, zero-JS `<details class="allo-lang-menu">` link menu (`0` `onchange=` handlers,
 *   compatible with strict `script-src 'none'` CSP and WCAG 3.2.2 On Input).
 * - Inserts after `<nav class="skip-nav">...</nav>` when present (avoiding nested `<nav>` elements).
 * - Automatically hidden in `@media print` so printed PDF/UA-2 outputs stay clean.
 * - For non-English drafts, shows a clear unsigned bilingual-review notice.
 */
function injectLanguageSwitcherBar(html, { currentLang = 'en', availableLangs = [], pdfHref = '', reviewBannerText = '', orgReviewLabel = '' } = {}) {
  let out = String(html || '');
  // Strip any prior injected switcher so re-runs stay idempotent
  out = out.replace(/<style\b[^>]*data-allo-lang-switcher-css="1"[^>]*>[\s\S]*?<\/style>\s*/gi, '');
  out = out.replace(/<nav\b[^>]*data-allo-lang-switcher="1"[^>]*>[\s\S]*?<\/nav>\s*/gi, '');
  out = out.replace(/<div\b[^>]*data-allo-translation-note="true"[^>]*>[\s\S]*?<\/div>\s*/gi, '');

  const cur = getLanguageInfo(currentLang);
  const items = availableLangs.map((entry) => {
    const info = getLanguageInfo(entry.code);
    const safeHref = sanitizeSwitcherHref(entry.href);
    return {
      code: info.code,
      name: info.name,
      nativeName: entry.nativeName || info.nativeName,
      href: safeHref,
      dir: info.dir,
      reviewTier: info.reviewTier,
    };
  }).filter((it) => Boolean(it.href));
  const safePdfHref = sanitizeSwitcherHref(pdfHref);

  const switcherCss = [
    '<style data-allo-lang-switcher-css="1">',
    '.allo-lang-switcher{background:#f8fafc;border:1px solid #cbd5e1;border-radius:8px;padding:0.65rem 0.9rem;margin:0 auto 1.15rem;max-width:960px;display:flex;flex-wrap:wrap;align-items:center;gap:0.65rem 1rem;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;font-size:0.9rem;color:#0f172a;direction:ltr;}',
    '.allo-lang-menu{min-width:0;max-width:100%;}',
    '.allo-lang-menu[open]{flex:1 1 100%;}',
    '.allo-lang-menu summary{cursor:pointer;font-size:0.92rem;font-weight:700;color:#0f172a;background:#ffffff;border:1.5px solid #475569;border-radius:6px;padding:0.4rem 0.78rem;min-height:36px;display:inline-flex;flex-wrap:wrap;align-items:center;gap:0.35rem;list-style:none;}',
    '.allo-lang-menu summary::-webkit-details-marker{display:none;}',
    '.allo-lang-menu summary::after{content:"\\25BE";font-size:0.82rem;color:#1e3a8a;margin-inline-start:0.18rem;}',
    '.allo-lang-menu[open] summary{border-color:#1e3a8a;background:#eff6ff;}',
    '.allo-lang-menu[open] summary::after{content:"\\25B4";}',
    '.allo-lang-menu-k,.allo-lang-menu-count{color:#334155;font-weight:600;font-size:0.85rem;}',
    '.allo-lang-menu-list{list-style:none;margin:0.55rem 0 0;padding:0;display:flex;flex-wrap:wrap;gap:0.45rem;}',
    '.allo-lang-menu-list li{margin:0;}',
    '.allo-lang-menu-list a{display:inline-flex;align-items:center;min-height:36px;padding:0.32rem 0.68rem;border:1.5px solid #64748b;border-radius:6px;background:#ffffff;color:#0f172a;text-decoration:none;font-size:0.85rem;font-weight:600;}',
    '.allo-lang-menu-list a:hover{background:#eff6ff;border-color:#1e3a8a;color:#0f172a;}',
    '.allo-lang-menu-list a[aria-current="page"]{background:#1e3a8a;color:#ffffff;border-color:#1e3a8a;}',
    '.allo-lang-switcher a:focus-visible,.allo-lang-switcher summary:focus-visible{outline:3px solid #1d4ed8;outline-offset:2px;}',
    '.allo-lang-pdf-btn{display:inline-flex;align-items:center;min-height:36px;padding:0.4rem 0.8rem;border-radius:6px;background:#0f172a;color:#ffffff!important;text-decoration:none;font-weight:700;font-size:0.86rem;margin-inline-start:auto;}',
    '.allo-lang-pdf-btn:hover{background:#1e293b;}',
    '.allo-translation-draft-banner{max-width:960px;margin:0 auto 1rem;padding:0.65rem 0.9rem;border-radius:6px;background:#fffbeb;border:1px solid #d97706;border-inline-start:4px solid #b45309;color:#451a03;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;font-size:0.88rem;line-height:1.45;}',
    '@media print{.allo-lang-switcher,.allo-translation-draft-banner{display:none!important;}}',
    ...(cur.dir === 'rtl'
      ? [
          '.skip-link:not(:focus):not(:focus-visible),.allo-skip-link:not(:focus):not(:focus-visible){left:auto!important;right:auto!important;inset-inline-start:0.5rem!important;width:1px!important;height:1px!important;padding:0!important;margin:-1px!important;overflow:hidden!important;clip:rect(0,0,0,0)!important;clip-path:inset(50%)!important;white-space:nowrap!important;}',
          '.skip-link:focus,.skip-link:focus-visible,.allo-skip-link:focus,.allo-skip-link:focus-visible{left:auto!important;right:auto!important;inset-inline-start:0.75rem!important;top:0.75rem!important;width:auto!important;height:auto!important;margin:0!important;overflow:visible!important;clip:auto!important;clip-path:none!important;white-space:normal!important;}',
        ]
      : []),
    '</style>',
  ].join('');

  const formatLabel = (it) => (it.nativeName === it.name ? it.nativeName : `${it.nativeName} (${it.name})`);
  const curEntry = items.find((it) => it.code === cur.code) || cur;
  const curLabel = formatLabel(curEntry);
  const curDirAttr = curEntry.dir === 'rtl' ? ' dir="rtl"' : '';

  const listItemsHtml = items
    .map((it) => {
      const ariaCur = it.code === cur.code ? ' aria-current="page"' : '';
      const dirAttr = it.dir === 'rtl' ? ' dir="rtl"' : '';
      return `<li><a href="${escapeHtml(it.href)}" hreflang="${escapeHtml(it.code)}" lang="${escapeHtml(it.code)}"${dirAttr}${ariaCur}>${escapeHtml(formatLabel(it))}</a></li>`;
    })
    .join('');

  const pdfBtnHtml = safePdfHref
    ? `<a class="allo-lang-pdf-btn" href="${escapeHtml(safePdfHref)}">Accessible PDF/UA-2 (${escapeHtml(cur.nativeName)})</a>`
    : '';

  const navHtml = [
    '<nav class="allo-lang-switcher" data-allo-lang-switcher="1" aria-label="Document language selector">',
    '  <details class="allo-lang-menu">',
    `    <summary><span class="allo-lang-menu-k">Language:</span> <span lang="${escapeHtml(curEntry.code)}"${curDirAttr}>${escapeHtml(curLabel)}</span> <span class="allo-lang-menu-count">(${items.length})</span></summary>`,
    `    <ul class="allo-lang-menu-list">${listItemsHtml}</ul>`,
    '  </details>',
    ...(pdfBtnHtml ? [`  ${pdfBtnHtml}`] : []),
    '</nav>',
  ].join('\n');

  const reviewOrg = String(orgReviewLabel || '').trim() || 'PPS Multilingual & Multicultural Center';
  const draftBanner =
    cur.code !== 'en'
      ? `<div class="allo-translation-draft-banner" data-allo-translation-note="true" role="note" dir="ltr"><strong>Unsigned Translation Draft (${escapeHtml(cur.name)} / ${escapeHtml(cur.nativeName)}):</strong> ${escapeHtml(
          reviewBannerText ||
            `AI-translated draft generated from the verified accessible English document. Automated fidelity checks verified structure, links, numbers, and script formatting, but a qualified bilingual speaker or ${reviewOrg} must review wording before official publication.`
        )}</div>`
      : '';

  if (/<\/head>/i.test(out)) {
    out = out.replace(/<\/head>/i, () => switcherCss + '\n</head>');
  } else {
    out = switcherCss + '\n' + out;
  }

  const block = navHtml + (draftBanner ? '\n' + draftBanner : '');
  // Place right after <nav class="skip-nav">...</nav> if present (avoid nested <nav>),
  // else after a legacy bare .skip-link, else right after <body>.
  if (/(<nav\b[^>]*class="[^"]*\bskip-nav\b[^"]*"[^>]*>[\s\S]*?<\/nav>)/i.test(out)) {
    out = out.replace(/(<nav\b[^>]*class="[^"]*\bskip-nav\b[^"]*"[^>]*>[\s\S]*?<\/nav>)/i, (_m, g1) => g1 + '\n' + block);
  } else if (/(<a\b[^>]*class="[^"]*skip-link[^"]*"[^>]*>[\s\S]*?<\/a>)/i.test(out)) {
    out = out.replace(/(<a\b[^>]*class="[^"]*skip-link[^"]*"[^>]*>[\s\S]*?<\/a>)/i, (_m, g1) => g1 + '\n' + block);
  } else if (/<body\b[^>]*>/i.test(out)) {
    out = out.replace(/(<body\b[^>]*>)/i, (_m, g1) => g1 + '\n' + block);
  } else {
    out = block + '\n' + out;
  }
  return out;
}

/**
 * Injects an accessible, structure-locked Bilingual Review & Sign-Off editor
 * into non-English translated HTML pages.
 *
 * - Words-only editing (`contenteditable="plaintext-only"` on safe leaf text blocks;
 *   blocks line breaks and strips pasted HTML so WCAG/PDF/UA-2 structure and RTL stay intact).
 * - Optional side-by-side English source reference drawer (fetches `sourceEnglishHref`
 *   on HTTP/HTTPS with a direct new-tab fallback for local `file://` opens).
 * - Live number/phone/email/URL fidelity check while editing (advisory, never blocking).
 * - Explicit bilingual reviewer sign-off attestation + one-click download of both
 *   the clean Signed Reviewed HTML and a plain-text Before/After Change Log (.txt).
 * - Completely hidden in `@media print` and stripped cleanly from downloaded exports.
 */
function relaxMetaCspForInlineScript(html) {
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

function injectBilingualReviewEditor(html, { currentLang = 'es', sourceEnglishHref = 'accessible_en.html', docSlug = 'document', orgReviewLabel = '' } = {}) {
  let out = String(html || '');
  const cur = getLanguageInfo(currentLang);
  if (cur.code === 'en') return out;
  out = relaxMetaCspForInlineScript(out);

  // Idempotent cleanup of any prior injected bilingual review chrome
  out = out.replace(/<style\b[^>]*data-allo-bi-css="1"[^>]*>[\s\S]*?<\/style>\s*/gi, '');
  out = out.replace(/<section\b[^>]*data-allo-bilingual-review="1"[^>]*>[\s\S]*?<\/section>\s*/gi, '');
  out = out.replace(/<aside\b[^>]*data-allo-bi-en-pane="1"[^>]*>[\s\S]*?<\/aside>\s*/gi, '');
  out = out.replace(/<script\b[^>]*data-allo-bi-js="1"[^>]*>[\s\S]*?<\/script>\s*/gi, '');

  const safeSlug = String(docSlug || 'document').replace(/[^a-zA-Z0-9_-]+/g, '_').slice(0, 64) || 'document';
  const cleanEnHref = sanitizeSwitcherHref(sourceEnglishHref) || 'accessible_en.html';
  const safeEnHref = escapeHtml(cleanEnHref);
  const reviewOrg = String(orgReviewLabel || '').trim() || 'PPS Multilingual & Multicultural Center';
  const returnOrg = String(orgReviewLabel || '').trim() || 'PPS Communications / Multilingual & Multicultural Center';

  const biCss = [
    '<style data-allo-bi-css="1">',
    '.allo-bi-wrap{max-width:960px;margin:0 auto 1rem;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;direction:ltr;text-align:start;color:#0f172a;}',
    '.allo-bi-bar{display:flex;flex-wrap:wrap;align-items:center;gap:0.55rem 0.75rem;padding:0.65rem 0.9rem;background:#f0fdfa;border:1.5px solid #0f766e;border-radius:8px;}',
    '.allo-bi-title{font-weight:800;color:#115e59;font-size:0.9rem;margin-right:auto;}',
    '.allo-bi-btn{display:inline-flex;align-items:center;gap:0.35rem;padding:0.42rem 0.85rem;border-radius:6px;border:1.5px solid #0f766e;background:#ffffff;color:#115e59;font-weight:700;font-size:0.86rem;cursor:pointer;min-height:36px;}',
    '.allo-bi-btn:hover{background:#ccfbf1;}',
    '.allo-bi-btn[aria-pressed="true"],.allo-bi-btn.primary{background:#0f766e;color:#ffffff;border-color:#0f766e;}',
    '.allo-bi-btn.primary:hover{background:#115e59;}',
    '.allo-bi-btn.dark{background:#0f172a;color:#ffffff;border-color:#0f172a;}',
    '.allo-bi-btn.dark:hover{background:#1e293b;}',
    '.allo-bi-btn:focus-visible,.allo-bi-field input:focus-visible,.allo-bi-field select:focus-visible{outline:3px solid #1d4ed8;outline-offset:2px;}',
    '.allo-bi-panel{margin-top:0.65rem;padding:0.95rem 1.05rem;background:#ffffff;border:1.5px solid #94a3b8;border-radius:8px;box-shadow:0 2px 8px rgba(15,23,42,0.06);}',
    '.allo-bi-status{padding:0.5rem 0.75rem;border-radius:6px;background:#f8fafc;border:1px solid #cbd5e1;font-size:0.86rem;margin:0 0 0.8rem;color:#0f172a;}',
    '.allo-bi-status.warn{background:#fef3c7;border-color:#d97706;color:#78350f;}',
    '.allo-bi-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:0.65rem 0.9rem;margin-bottom:0.85rem;}',
    '.allo-bi-field label{display:block;font-size:0.82rem;font-weight:700;color:#1e293b;margin-bottom:0.25rem;}',
    '.allo-bi-field input,.allo-bi-field select{width:100%;box-sizing:border-box;padding:0.42rem 0.6rem;border:1.5px solid #64748b;border-radius:6px;font-size:0.88rem;color:#0f172a;background:#ffffff;min-height:36px;}',
    '.allo-bi-actions{display:flex;flex-wrap:wrap;gap:0.55rem;align-items:center;}',
    '.allo-bi-note{font-size:0.8rem;color:#334155;margin:0.65rem 0 0;line-height:1.45;}',
    'body.allo-bi-editing [data-allo-bi-editable="1"]{outline:1.5px dashed #0f766e;outline-offset:3px;border-radius:3px;background:#f0fdfa;}',
    'body.allo-bi-editing [data-allo-bi-editable="1"]:focus{outline:2.5px solid #1d4ed8;background:#fefce8;}',
    'body.allo-bi-split main{max-width:none!important;}',
    '.allo-bi-en-pane{box-sizing:border-box;max-width:960px;margin:0 auto 1rem;padding:0 1.05rem 0.9rem;background:#f8fafc;border:1.5px solid #475569;border-radius:8px;direction:ltr;text-align:start;max-height:420px;overflow-y:auto;}',
    '.allo-bi-en-pane-head{position:sticky;top:0;z-index:2;background:#f8fafc;display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:0.45rem 0.75rem;border-bottom:1px solid #cbd5e1;padding:0.65rem 0 0.5rem;margin-bottom:0.65rem;}',
    '.allo-bi-en-pane-head strong{font-size:0.92rem;color:#0f172a;}',
    '.allo-bi-en-pane-actions{display:flex;flex-wrap:wrap;align-items:center;gap:0.45rem 0.7rem;}',
    '.allo-bi-mini-btn{display:inline-flex;align-items:center;padding:0.25rem 0.6rem;min-height:30px;border-radius:6px;border:1.5px solid #0f766e;background:#ffffff;color:#115e59;font-weight:700;font-size:0.8rem;cursor:pointer;}',
    '.allo-bi-mini-btn:hover{background:#ccfbf1;}',
    '.allo-bi-mini-btn[aria-pressed="true"]{background:#0f766e;color:#ffffff;border-color:#0f766e;}',
    '.allo-bi-mini-btn[aria-pressed="true"]:hover{background:#115e59;}',
    '.allo-bi-mini-btn:focus-visible,.allo-bi-en-pane-head a:focus-visible{outline:3px solid #1d4ed8;outline-offset:2px;}',
    '.allo-bi-en-pane-head a{color:#1d4ed8;font-weight:700;font-size:0.84rem;}',
    '.allo-bi-sync-note{font-size:0.78rem;color:#334155;margin:0;}',
    '@media (min-width:1160px){body.allo-bi-split{display:grid;grid-template-columns:1fr 1fr;gap:1.25rem;align-items:start;padding:0.75rem 1.25rem;}body.allo-bi-split .allo-lang-switcher,body.allo-bi-split .allo-translation-draft-banner,body.allo-bi-split .allo-bi-wrap{grid-column:1 / -1;width:100%;max-width:1400px;}body.allo-bi-split .allo-bi-en-pane{grid-column:1;max-height:calc(100vh - 1.5rem);position:sticky;top:0.75rem;margin:0;width:auto;min-width:0;}body.allo-bi-split main{grid-column:2;margin:0;min-width:0;}}',
    '@media print{[data-allo-bilingual-review],[data-allo-bi-en-pane]{display:none!important;}}',
    '</style>',
  ].join('');

  const biSection = [
    `<section class="allo-bi-wrap" data-allo-bilingual-review="1" aria-label="Bilingual review and sign-off controls" dir="ltr">`,
    '  <div class="allo-bi-bar">',
    `    <span class="allo-bi-title">Bilingual Reviewer Tools (${escapeHtml(cur.name)} / ${escapeHtml(cur.nativeName)})</span>`,
    '    <button type="button" id="allo-bi-toggle" class="allo-bi-btn primary" aria-expanded="false" aria-controls="allo-bi-panel">Edit &amp; Sign Off</button>',
    '    <button type="button" id="allo-bi-en-btn" class="allo-bi-btn" aria-pressed="false" aria-controls="allo-bi-en-pane">English Reference</button>',
    '  </div>',
    '  <div id="allo-bi-panel" class="allo-bi-panel" hidden>',
    '    <div id="allo-bi-status" class="allo-bi-status" role="status" aria-live="polite">Words-only editing is off. Turn editing on to click any heading, paragraph, list item, or table cell and refine wording while keeping HTML accessibility tags and RTL layout locked.</div>',
    '    <div class="allo-bi-actions" style="margin-bottom:0.85rem;">',
    '      <button type="button" id="allo-bi-edit-btn" class="allo-bi-btn" aria-pressed="false">Enable Words-Only Editing</button>',
    '      <button type="button" id="allo-bi-reset-btn" class="allo-bi-btn">Reset Edits</button>',
    '    </div>',
    '    <div class="allo-bi-grid">',
    '      <div class="allo-bi-field"><label for="allo-bi-name">Reviewer Name</label><input id="allo-bi-name" type="text" autocomplete="name" placeholder="Full name"></div>',
    `      <div class="allo-bi-field"><label for="allo-bi-role">Role / Organization</label><input id="allo-bi-role" type="text" placeholder="e.g. ${escapeHtml(reviewOrg)}"></div>`,
    '      <div class="allo-bi-field"><label for="allo-bi-outcome">Review Status</label><select id="allo-bi-outcome"><option value="edited_ready">Edited wording — ready for PDF/UA-2 rebuild</option><option value="approved_as_is">Approved wording — ready for PDF/UA-2 rebuild</option><option value="needs_followup">Needs further review before publication</option></select></div>',
    '      <div class="allo-bi-field"><label for="allo-bi-notes">Reviewer Notes (optional)</label><input id="allo-bi-notes" type="text" placeholder="Dialect, terminology, or follow-up notes"></div>',
    '    </div>',
    '    <div class="allo-bi-actions">',
    '      <button type="button" id="allo-bi-dl-html" class="allo-bi-btn dark">Download Signed Reviewed HTML</button>',
    '      <button type="button" id="allo-bi-dl-diff" class="allo-bi-btn">Download Change Log (.txt)</button>',
    '    </div>',
    `    <p class="allo-bi-note"><strong>Governance note:</strong> Downloading saves your signed copy locally so you can return it to ${escapeHtml(returnOrg)} for deterministic PDF/UA-2 regeneration and final approval. Public site files are never overwritten directly from the browser.</p>`,
    '  </div>',
    '</section>',
    `<aside id="allo-bi-en-pane" class="allo-bi-en-pane" data-allo-bi-en-pane="1" aria-label="English source document reference" hidden dir="ltr">`,
    `  <div class="allo-bi-en-pane-head"><div><strong>English Source Reference</strong><p id="allo-bi-sync-note" class="allo-bi-sync-note" aria-live="polite">Scroll sync ready</p></div><div class="allo-bi-en-pane-actions"><button type="button" id="allo-bi-sync-btn" class="allo-bi-mini-btn" aria-pressed="true" title="Keep matching English and translated sections aligned while scrolling">Sync scroll</button><a href="${safeEnHref}" target="_blank" rel="noopener noreferrer">Open English in new tab</a></div></div>`,
    '  <div id="allo-bi-en-body">Loading English source...</div>',
    '</aside>',
  ].join('\n');

  const biScript = `<script data-allo-bi-js="1">(function(){
var LANG=${escapeJsonForHtmlScript(cur.code)},LANG_NAME=${escapeJsonForHtmlScript(cur.name)},SLUG=${escapeJsonForHtmlScript(safeSlug)},EN_HREF=${escapeJsonForHtmlScript(cleanEnHref)},RETURN_ORG=${escapeJsonForHtmlScript(returnOrg)};
var EDIT_SEL='h1,h2,h3,h4,h5,h6,p,li,td,th,figcaption,caption,dt,dd';
var UNSAFE_CHILD='table,ul,ol,form,input,select,textarea,button,img,svg,math,nav,iframe,script,style';
var editing=false,enLoaded=false,enReady=false,syncEnabled=true,syncRaf=0,baselines=new Map(),baseTokens=null;
function $(id){return document.getElementById(id);}
function esc(s){return String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');}
function getRoot(){return document.querySelector('main')||document.body;}
function getBlocks(){
  var r=getRoot(),els=r?r.querySelectorAll(EDIT_SEL):[],out=[];
  for(var i=0;i<els.length;i++){
    var el=els[i];
    if(el.closest('[data-allo-bilingual-review],[data-allo-bi-en-pane],[data-allo-lang-switcher],[data-allo-translation-note],[data-allo-karaoke],[data-allo-audio-bar],[data-allo-voice-choice],.allo-seek-other'))continue;
    if(el.querySelector(UNSAFE_CHILD))continue;
    if(!String(el.textContent||'').trim())continue;
    out.push(el);
  }
  return out;
}
function extractTokens(txt){
  var s=String(txt||'').replace(/[\\u0660-\\u0669]/g,function(c){return String(c.charCodeAt(0)-0x0660);}).replace(/[\\u06F0-\\u06F9]/g,function(c){return String(c.charCodeAt(0)-0x06F0);}).replace(/[\\u17E0-\\u17E9]/g,function(c){return String(c.charCodeAt(0)-0x17E0);});
  var m=s.match(/(?:https?:\\/\\/[^\\s<>]+|[A-Z0-9._%+-]+@[A-Z0-9.-]+\\.[A-Z]{2,}|\\$?\\d[\\d,.:/%-]*\\d|\\b\\d{2,}\\b)/gi)||[];
  var set={};for(var i=0;i<m.length;i++){var k=m[i].replace(/[.,;:!?)]+$/,'');if(k.length>=2)set[k.toLowerCase()]=k;}
  return set;
}
function ensureBaselines(){
  var bs=getBlocks();
  for(var i=0;i<bs.length;i++){if(!baselines.has(bs[i]))baselines.set(bs[i],String(bs[i].textContent||''));}
  if(!baseTokens){var all='';for(var j=0;j<bs.length;j++)all+=' '+baselines.get(bs[j]);baseTokens=extractTokens(all);}
  return bs;
}
function collectChanges(){
  var bs=ensureBaselines(),diffs=[];
  for(var i=0;i<bs.length;i++){
    var b=baselines.get(bs[i]),c=String(bs[i].textContent||'');
    if(b.trim()!==c.trim())diffs.push({tag:bs[i].tagName.toLowerCase(),before:b.trim(),after:c.trim()});
  }
  return diffs;
}
function updateStatus(){
  var st=$('allo-bi-status');if(!st)return;
  var diffs=collectChanges(),bs=ensureBaselines(),curAll='';
  for(var i=0;i<bs.length;i++)curAll+=' '+String(bs[i].textContent||'');
  var curTok=extractTokens(curAll),missing=[];
  for(var k in baseTokens){if(!curTok[k])missing.push(baseTokens[k]);}
  var baseMsg=(editing?'Words-only editing ON. ':'Words-only editing OFF. ')+diffs.length+' wording edit(s) made.';
  if(missing.length){
    st.className='allo-bi-status warn';
    st.textContent=baseMsg+' Advisory check: verify modified/removed numbers or contacts ('+missing.slice(0,6).join(', ')+').';
  }else{
    st.className='allo-bi-status';
    st.textContent=baseMsg+(diffs.length?' All baseline numbers, dates, and contacts preserved.':' Click any text block when editing is enabled.');
  }
}
function setEditing(on){
  editing=!!on;
  // A passage button inside a list item must not block or count as an edit.
  document.querySelectorAll('.allo-seek-text-switch').forEach(function(toggle){
    if(editing&&toggle.getAttribute('aria-pressed')==='true')toggle.click();
    toggle.disabled=editing;
  });
  var btn=$('allo-bi-edit-btn');
  if(btn){btn.setAttribute('aria-pressed',editing?'true':'false');btn.textContent=editing?'Disable Words-Only Editing':'Enable Words-Only Editing';}
  document.body.classList.toggle('allo-bi-editing',editing);
  var bs=ensureBaselines();
  for(var i=0;i<bs.length;i++){
    if(editing){
      bs[i].setAttribute('data-allo-bi-editable','1');
      bs[i].setAttribute('contenteditable','plaintext-only');
      if(bs[i].contentEditable!=='plaintext-only')bs[i].setAttribute('contenteditable','true');
    }else{
      bs[i].removeAttribute('contenteditable');
      bs[i].removeAttribute('data-allo-bi-editable');
    }
  }
  updateStatus();
}
document.addEventListener('beforeinput',function(e){
  if(!editing)return;
  var t=e.target&&e.target.nodeType===1?e.target:(e.target&&e.target.parentElement);
  if(!t||!t.closest||!t.closest('[data-allo-bi-editable="1"]'))return;
  if(e.inputType==='insertParagraph'||e.inputType==='insertLineBreak'){e.preventDefault();return;}
  if(e.inputType==='insertFromPaste'&&e.dataTransfer){
    var raw=e.dataTransfer.getData('text/plain');
    if(typeof raw==='string'){var flat=raw.replace(/\\r?\\n+/g,' ');e.preventDefault();try{document.execCommand('insertText',false,flat);}catch(_){}}
  }
});
document.addEventListener('input',function(e){
  var t=e.target&&e.target.nodeType===1?e.target:(e.target&&e.target.parentElement);
  if(editing&&t&&t.closest&&t.closest('[data-allo-bi-editable="1"]'))updateStatus();
});
var tBtn=$('allo-bi-toggle'),panel=$('allo-bi-panel');
if(tBtn&&panel){
  tBtn.addEventListener('click',function(){
    var open=panel.hasAttribute('hidden');
    if(open)panel.removeAttribute('hidden');else panel.setAttribute('hidden','');
    tBtn.setAttribute('aria-expanded',open?'true':'false');
    if(open&&!editing)setEditing(true);
  });
}
var eBtn=$('allo-bi-edit-btn');if(eBtn)eBtn.addEventListener('click',function(){setEditing(!editing);});
var rBtn=$('allo-bi-reset-btn');if(rBtn)rBtn.addEventListener('click',function(){
  baselines.forEach(function(orig,el){el.textContent=orig;});updateStatus();
});
var enBtn=$('allo-bi-en-btn'),enPane=$('allo-bi-en-pane'),enBody=$('allo-bi-en-body'),syncBtn=$('allo-bi-sync-btn'),syncNote=$('allo-bi-sync-note');
var EN_STRIP_SEL='script,style,iframe,object,embed,base,noscript,template,meta[http-equiv="refresh" i],meta[http-equiv="content-security-policy" i],link[href^="http" i],link[href^="//"],[data-allo-lang-switcher],[data-allo-audio-bar],[data-allo-brf-link],[data-allo-epub-link],[data-allo-bilingual-review],[data-allo-bi-en-pane],[data-allo-low-vision-bar],[data-allo-translation-note],[data-allo-plain-note],[data-allo-review-chrome],#allo-reader-bar,#allo-reader-ruler,#allo-reader-style,#allo-reader-script,#allo-ka-style,#allo-ka-script,.allo-ka-bar,.allo-ka-audios,.alloflow-audio-downloads,.alloflow-reading-tools-shell,.alloflow-anno-colors,#alloflow-reader-line,#alloflow-reader-mask,.alloflow-export-save-tools,#allo-lv-bar,.allo-lv-bar,.allo-img-controls,.allo-audio-bar,.allo-alt-bar,.allo-download-bar,.allo-skip-link,a.skip-link,audio,video';
var CHROME_SKIP='[data-allo-bilingual-review],[data-allo-bi-en-pane],[data-allo-lang-switcher],[data-allo-translation-note],[data-allo-plain-note],[data-allo-low-vision-bar],[data-allo-review-chrome],#allo-reader-bar,#allo-reader-ruler,#allo-lv-bar,.allo-lv-bar,[data-allo-karaoke],[data-allo-audio-bar],[data-allo-voice-choice],.allo-seek-other';
function topLevelMatches(root,sel){
  var nodes=root?root.querySelectorAll(sel):[],out=[];
  for(var i=0;i<nodes.length;i++){
    var el=nodes[i];
    if(el.closest(CHROME_SKIP)&&root!==enBody)continue;
    if(el.parentElement&&el.parentElement.closest(sel)&&root.contains(el.parentElement.closest(sel)))continue;
    var r=el.getBoundingClientRect();
    if(r.height<8)continue;
    out.push(el);
  }
  return out;
}
function getSyncPairs(){
  var mainEl=getRoot();
  if(!mainEl||!enBody||!enReady)return {mode:'none',left:[],right:[]};
  var cardSel='section,article,[data-slide],.slide,.slide-card';
  var rCards=topLevelMatches(mainEl,cardSel),lCards=topLevelMatches(enBody,cardSel);
  if(rCards.length>=2&&rCards.length===lCards.length)return {mode:'section',left:lCards,right:rCards};
  var hSel='h1,h2,h3,h4';
  var rHeads=topLevelMatches(mainEl,hSel),lHeads=topLevelMatches(enBody,hSel);
  if(rHeads.length>=2&&rHeads.length===lHeads.length)return {mode:'heading',left:lHeads,right:rHeads};
  return {mode:'proportional',left:[],right:[]};
}
function enScrollOffsetFor(el){
  var pRect=enPane.getBoundingClientRect();
  return el.getBoundingClientRect().top-pRect.top+enPane.scrollTop;
}
function updateSyncNote(msg){if(syncNote&&syncNote.textContent!==msg)syncNote.textContent=msg;}
function syncEnPaneNow(){
  if(!enPane||enPane.hasAttribute('hidden')||!enReady||!syncEnabled)return;
  if(!document.body.classList.contains('allo-bi-split'))return;
  var head=enPane.querySelector('.allo-bi-en-pane-head');
  var headH=head?head.getBoundingClientRect().height:0;
  var paneRect=enPane.getBoundingClientRect();
  var pairs=getSyncPairs();
  if((pairs.mode==='section'||pairs.mode==='heading')&&pairs.left.length>=2){
    var lastLeftH=pairs.left[pairs.left.length-1].getBoundingClientRect().height;
    var neededPad=Math.max(0,Math.ceil(enPane.clientHeight-headH-lastLeftH-16));
    enBody.style.paddingBottom=neededPad?neededPad+'px':'';
  }else{
    enBody.style.paddingBottom='';
  }
  var maxEn=Math.max(0,enPane.scrollHeight-enPane.clientHeight);
  if((pairs.mode==='section'||pairs.mode==='heading')&&pairs.left.length>=2){
    var refY=paneRect.top+headH+8;
    var rTops=[],lOffs=[];
    for(var i=0;i<pairs.right.length;i++){
      rTops.push(pairs.right[i].getBoundingClientRect().top);
      lOffs.push(Math.max(0,enScrollOffsetFor(pairs.left[i])-headH-8));
    }
    var desired=lOffs[0];
    if(refY<=rTops[0]){
      desired=0;
    }else if(refY>=rTops[rTops.length-1]){
      var lastSpan=Math.max(1,pairs.right[pairs.right.length-1].getBoundingClientRect().height);
      var tailT=Math.min(1,Math.max(0,(refY-rTops[rTops.length-1])/lastSpan));
      desired=lOffs[lOffs.length-1]+tailT*Math.max(0,maxEn-lOffs[lOffs.length-1]);
    }else{
      for(var idx=0;idx<rTops.length-1;idx++){
        if(refY>=rTops[idx]&&refY<rTops[idx+1]){
          var span=Math.max(1,rTops[idx+1]-rTops[idx]);
          var frac=(refY-rTops[idx])/span;
          desired=lOffs[idx]+frac*(lOffs[idx+1]-lOffs[idx]);
          break;
        }
      }
    }
    enPane.scrollTop=Math.min(maxEn,Math.max(0,Math.round(desired)));
    updateSyncNote('Synced by '+pairs.mode+' ('+pairs.left.length+' pairs)');
    return;
  }
  var mainEl=getRoot();
  var mainRect=mainEl?mainEl.getBoundingClientRect():{top:0,height:document.documentElement.scrollHeight};
  var maxMain=Math.max(1,mainRect.height-enPane.clientHeight+headH);
  var prog=Math.min(1,Math.max(0,(paneRect.top-mainRect.top)/maxMain));
  enPane.scrollTop=Math.round(prog*maxEn);
  updateSyncNote('Synced proportionally');
}
function scheduleSync(){
  if(syncRaf||!syncEnabled||!enReady||!enPane||enPane.hasAttribute('hidden'))return;
  var raf=window.requestAnimationFrame||function(fn){return setTimeout(fn,16);};
  syncRaf=raf(function(){syncRaf=0;syncEnPaneNow();});
}
if(syncBtn){
  syncBtn.addEventListener('click',function(){
    syncEnabled=!syncEnabled;
    syncBtn.setAttribute('aria-pressed',syncEnabled?'true':'false');
    if(syncEnabled){
      updateSyncNote('Scroll sync on');
      syncEnPaneNow();
    }else{
      enBody.style.paddingBottom='';
      updateSyncNote('Free scroll (sync off)');
    }
  });
}
window.addEventListener('scroll',scheduleSync,{passive:true});
window.addEventListener('resize',scheduleSync,{passive:true});
if(enBtn&&enPane){
  enBtn.addEventListener('click',function(){
    var show=enPane.hasAttribute('hidden');
    if(show)enPane.removeAttribute('hidden');else enPane.setAttribute('hidden','');
    enBtn.setAttribute('aria-pressed',show?'true':'false');
    document.body.classList.toggle('allo-bi-split',show);
    if(show&&!enLoaded){
      enLoaded=true;
      fetch(EN_HREF,{credentials:'same-origin'}).then(function(r){if(!r.ok)throw new Error('HTTP '+r.status);return r.text();}).then(function(html){
        var doc=new DOMParser().parseFromString(html,'text/html');
        var m=doc.querySelector('main')||doc.body;
        if(m){
          var rm=m.querySelectorAll(EN_STRIP_SEL);
          for(var i=0;i<rm.length;i++)rm[i].remove();
          var allEls=m.querySelectorAll('*');
          for(var j=0;j<allEls.length;j++){
            var attrs=allEls[j].attributes;
            for(var k=attrs.length-1;k>=0;k--){
              var an=attrs[k].name.toLowerCase(),av=String(attrs[k].value||'').trim(),norm=av.replace(/[\\u0000-\\u0020]+/g,'');
              if(/^on/.test(an)||an==='srcdoc'||an==='ping'){allEls[j].removeAttribute(attrs[k].name);continue;}
              if(an==='style'&&(/(?:expression\\s*\\(|javascript:|vbscript:|-moz-binding|@import)/i.test(av)||/url\\s*\\(\\s*["']?\\s*(?:https?:|\\/\\/|file:|javascript:|data:(?!image\\/(?:png|jpeg|jpg|gif|webp|avif);))/i.test(av))){allEls[j].removeAttribute(attrs[k].name);continue;}
              if(an==='srcset'&&/(?:javascript|vbscript|file):|^\\s*(?:https?:)?\\/\\//i.test(av)){allEls[j].removeAttribute(attrs[k].name);continue;}
              if((an==='href'||an==='src'||an==='poster'||an==='xlink:href'||an==='action'||an==='formaction')&&(/^(?:javascript|vbscript|file):/i.test(norm)||/^data:(?!image\\/(?:png|jpeg|jpg|gif|webp|avif);)/i.test(norm))){
                allEls[j].removeAttribute(attrs[k].name);
              }
            }
          }
          var frag=document.createDocumentFragment();
          var child=m.firstChild;
          while(child){frag.appendChild(document.importNode(child,true));child=child.nextSibling;}
          enBody.replaceChildren(frag);
          enReady=true;
          var imgs=enBody.querySelectorAll('img');
          for(var im=0;im<imgs.length;im++){imgs[im].addEventListener('load',scheduleSync,{once:true});}
          scheduleSync();
        }
      }).catch(function(){
        enReady=false;
        updateSyncNote('Open English in new tab to compare locally');
        var fbP=document.createElement('p');
        fbP.appendChild(document.createTextNode('Inline English preview requires HTTP/HTTPS hosting. '));
        var fbA=document.createElement('a');
        var cleanEnHref=String(EN_HREF||'').trim().replace(/[\\u0000-\\u0020]+/g,'');
        if(cleanEnHref&&!/^(?:javascript|vbscript|data|file):/i.test(cleanEnHref)){fbA.setAttribute('href',EN_HREF);}
        fbA.setAttribute('target','_blank');fbA.setAttribute('rel','noopener noreferrer');
        fbA.textContent='Open English source in a new tab';
        fbP.appendChild(fbA);fbP.appendChild(document.createTextNode('.'));
        enBody.replaceChildren(fbP);
      });
    }else if(show&&enReady){
      scheduleSync();
    }
  });
}
function triggerDownload(filename,content,mime){
  var blob=new Blob([content],{type:mime}),a=document.createElement('a');
  a.href=URL.createObjectURL(blob);a.download=filename;document.body.appendChild(a);a.click();
  setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},1000);
}
var dlHtml=$('allo-bi-dl-html');
if(dlHtml)dlHtml.addEventListener('click',function(){
  var name=($('allo-bi-name')&&$('allo-bi-name').value||'').trim()||'Unnamed Reviewer';
  var role=($('allo-bi-role')&&$('allo-bi-role').value||'').trim()||'Bilingual Reviewer';
  var outcome=($('allo-bi-outcome')&&$('allo-bi-outcome').value)||'edited_ready';
  var notes=($('allo-bi-notes')&&$('allo-bi-notes').value||'').trim();
  var diffs=collectChanges(),ts=new Date().toISOString();
  var clone=document.documentElement.cloneNode(true);
  // Runtime controls, flags and temporary audio URLs do not survive reopening.
  var panels='[data-allo-karaoke],details[data-allo-voice-choice],details.allo-seek-other';
  var current=document.querySelectorAll(panels),copies=clone.querySelectorAll(panels);
  for(var i=0;i<current.length;i++){
    var saved=current[i].__alloInitialReader;
    if(saved&&copies[i])copies[i].replaceWith(saved.cloneNode(true));
  }
  clone.querySelectorAll('button.allo-seek-passage').forEach(function(n){n.remove();});
  if(diffs.length)clone.querySelectorAll('.allo-karaoke-stale').forEach(function(n){n.removeAttribute('hidden');});
  clone.querySelectorAll('[contenteditable]').forEach(function(n){n.removeAttribute('contenteditable');n.removeAttribute('data-allo-bi-editable');});
  if(clone.querySelector('body')){clone.querySelector('body').classList.remove('allo-bi-editing','allo-bi-split');}
  clone.querySelectorAll('[data-allo-bilingual-review],[data-allo-bi-en-pane],[data-allo-bi-css],[data-allo-bi-js]').forEach(function(n){n.remove();});
  var oldAtt=clone.querySelector('#allo-bilingual-attestation');if(oldAtt)oldAtt.remove();
  var att=document.createElement('section');
  att.id='allo-bilingual-attestation';att.setAttribute('data-allo-bilingual-signed','1');att.setAttribute('dir','ltr');att.setAttribute('aria-label','Bilingual review attestation');
  att.style.cssText='max-width:960px;margin:1.5rem auto;padding:1rem 1.2rem;background:#ecfdf5;border:2px solid #0f766e;border-radius:8px;font-family:system-ui,sans-serif;font-size:0.9rem;color:#0f172a;';
  function addMetaPair(parent,label,val,suffix){
    var st=document.createElement('strong');st.textContent=label;parent.appendChild(st);
    parent.appendChild(document.createTextNode(' '+val+(suffix||'')));
  }
  var attH=document.createElement('h2');
  attH.style.cssText='margin:0 0 0.5rem;color:#115e59;font-size:1.05rem;';
  attH.textContent='Bilingual Review Record ('+LANG_NAME+')';
  att.appendChild(attH);
  var attMeta=document.createElement('p');
  attMeta.style.cssText='margin:0 0 0.45rem;';
  addMetaPair(attMeta,'Reviewer:',name+' ('+role+')',' | ');
  addMetaPair(attMeta,'Status:',outcome,' | ');
  addMetaPair(attMeta,'Timestamp:',ts,' | ');
  addMetaPair(attMeta,'Wording edits:',String(diffs.length),'');
  att.appendChild(attMeta);
  if(notes){
    var attNotes=document.createElement('p');
    attNotes.style.cssText='margin:0 0 0.45rem;';
    addMetaPair(attNotes,'Notes:',notes,'');
    att.appendChild(attNotes);
  }
  var attRet=document.createElement('p');
  attRet.style.cssText='margin:0 0 0.6rem;font-size:0.84rem;color:#334155;';
  attRet.textContent='Return this file to '+RETURN_ORG+' to regenerate and re-validate the paired Tagged PDF/UA-2 before final public release.';
  att.appendChild(attRet);
  if(diffs.length){
    var det=document.createElement('details');det.setAttribute('open','');
    var sum=document.createElement('summary');var sumSt=document.createElement('strong');
    sumSt.textContent='Exact Wording Changes ('+diffs.length+')';sum.appendChild(sumSt);det.appendChild(sum);
    var tbl=document.createElement('table');
    tbl.style.cssText='width:100%;border-collapse:collapse;margin-top:0.5rem;font-size:0.84rem;';
    var cap=document.createElement('caption');cap.style.cssText='text-align:start;font-weight:700;margin-bottom:0.35rem;';
    cap.textContent='Wording changes made during bilingual review';tbl.appendChild(cap);
    var thead=document.createElement('thead'),hrow=document.createElement('tr');
    ['Block','Before','After'].forEach(function(lbl){
      var th=document.createElement('th');th.setAttribute('scope','col');
      th.style.cssText='text-align:start;border-bottom:1px solid #94a3b8;padding:4px;';
      th.textContent=lbl;hrow.appendChild(th);
    });
    thead.appendChild(hrow);tbl.appendChild(thead);
    var tbody=document.createElement('tbody');
    diffs.forEach(function(d,idx){
      var tr=document.createElement('tr');
      [(idx+1)+' ('+d.tag+')',d.before,d.after].forEach(function(val){
        var td=document.createElement('td');td.textContent=val;tr.appendChild(td);
      });
      tbody.appendChild(tr);
    });
    tbl.appendChild(tbody);det.appendChild(tbl);att.appendChild(det);
  }
  if(diffs.length&&clone.querySelector('[data-allo-karaoke],[data-allo-audio-bar]')){
    var audioNote=document.createElement('p');
    audioNote.textContent='Check the recordings and captions against the edited wording.';
    att.appendChild(audioNote);
  }
  var b=clone.querySelector('body');if(b)b.appendChild(att);
  triggerDownload(SLUG+'_'+LANG+'_BILINGUAL_REVIEWED.html','<!DOCTYPE html>\\n'+clone.outerHTML,'text/html;charset=utf-8');
});
var dlDiff=$('allo-bi-dl-diff');
if(dlDiff)dlDiff.addEventListener('click',function(){
  var name=($('allo-bi-name')&&$('allo-bi-name').value||'').trim()||'Unnamed Reviewer';
  var role=($('allo-bi-role')&&$('allo-bi-role').value||'').trim()||'Bilingual Reviewer';
  var outcome=($('allo-bi-outcome')&&$('allo-bi-outcome').value)||'edited_ready';
  var notes=($('allo-bi-notes')&&$('allo-bi-notes').value||'').trim();
  var diffs=collectChanges(),lines=[
    'ALLOFLOW BILINGUAL REVIEW CHANGE LOG',
    'Document: '+SLUG,
    'Language: '+LANG_NAME+' ('+LANG+')',
    'Reviewer: '+name+' ('+role+')',
    'Status: '+outcome,
    'Timestamp: '+new Date().toISOString(),
    'Notes: '+(notes||'(none)'),
    'Total Wording Edits: '+diffs.length,
    '------------------------------------------------------------'
  ];
  diffs.forEach(function(d,i){lines.push('['+(i+1)+'] <'+d.tag+'>','  BEFORE: '+d.before,'  AFTER:  '+d.after,'');});
  triggerDownload(SLUG+'_'+LANG+'_REVIEW_CHANGES.txt',lines.join('\\n'),'text/plain;charset=utf-8');
});
})();</script>`;

  if (/<\/head>/i.test(out)) {
    out = out.replace(/<\/head>/i, biCss + '\n</head>');
  } else {
    out = biCss + '\n' + out;
  }

  // Insert directly after the unsigned translation draft banner if present, else after switcher nav or <body>
  if (/(<div\b[^>]*data-allo-translation-note="true"[^>]*>[\s\S]*?<\/div>)/i.test(out)) {
    out = out.replace(/(<div\b[^>]*data-allo-translation-note="true"[^>]*>[\s\S]*?<\/div>)/i, (_m, g1) => g1 + '\n' + biSection);
  } else if (/(<nav\b[^>]*data-allo-lang-switcher="1"[^>]*>[\s\S]*?<\/nav>)/i.test(out)) {
    out = out.replace(/(<nav\b[^>]*data-allo-lang-switcher="1"[^>]*>[\s\S]*?<\/nav>)/i, (_m, g1) => g1 + '\n' + biSection);
  } else if (/<body\b[^>]*>/i.test(out)) {
    out = out.replace(/(<body\b[^>]*>)/i, (_m, g1) => g1 + '\n' + biSection);
  } else {
    out = biSection + '\n' + out;
  }

  if (/<\/body>/i.test(out)) {
    out = out.replace(/<\/body>/i, () => biScript + '\n</body>');
  } else {
    out = out + '\n' + biScript;
  }
  return out;
}

module.exports = {
  PPS_MAJOR_LANGUAGES,
  getLanguageInfo,
  normalizeLocalizedDigits,
  sanitizeSwitcherHref,
  checkTranslationAccuracy,
  verifyBackTranslationEquivalence,
  injectLanguageSwitcherBar,
  injectBilingualReviewEditor,
};
