'use strict';

/**
 * AlloFlow — Formal 3-Stage Post-Remediation Comprehensive QA Pass
 *
 * Bridges the gap between deterministic checkers (veraPDF, axe-core, IBM Equal Access)
 * and human assistive-technology review across 3 layered stages:
 *
 *   Stage 1 — Enhanced 4-Pillar Content & Structure Pre-Screen (fast, deterministic):
 *     Pillar 1: Visual & Alt-Text Quality (generic/filename alt text, brief chart/map alt)
 *     Pillar 2: Reading Order & Flow (skipped/empty headings, leftover "Page X of Y",
 *               hyphenation splits, multi-column fragmentation, long ALL-CAPS blocks,
 *               source-to-output number retention parity)
 *     Pillar 3: Screen-Reader Speech & Complex Tables (captions, <th> headers, uneven
 *               row column parity, wide 7+ col tables, bare raw URLs, generic links,
 *               duplicate link text -> different URLs, unlinked phone numbers, unexplained
 *               district acronyms)
 *     Pillar 4: Multilingual & Cultural Review Readiness (numeric/link/structure parity,
 *               dir="rtl", community-review priority tiering)
 *
 *   Stage 2 — Live Chromium Accessibility Tree & Screen-Reader Speech Dry-Run
 *     (accessibility_tree_speech_dryrun.cjs: real AXTree roles, table headers, speech)
 *
 *   Stage 3 — Multimodal Rendered-PDF Vision QA (ON by default when a vision bridge is
 *     available; opt-out via skipVisionQa: true for large unattended batch sweeps).
 *
 * Honesty contract: Advisory pre-screen only — catches defects early so human reviewers
 * focus on genuine judgment calls. Never replaces human AT testing or native-speaker sign-off.
 */

const fs = require('fs');
const TranslationKit = require('./multilingual_translation_kit.cjs');
const SpeechDryRun = require('./accessibility_tree_speech_dryrun.cjs');
const ImageReview = require('./remediation_image_review.cjs');
const PdfCore = require('./remediation_pdf_core.cjs');
const OcrPreReview = require('./ocr_pre_review_qa.cjs');

const GENERIC_ALT_RE = /^(?:image|img|photo|picture|graphic|figure|chart|graph|map|diagram|table|screenshot|icon|banner|slide|page|untitled|logo|seal|emblem|placeholder|thumbnail|watermark|decorative|divider|spacer|tbd|n\/a|none|alt\s+text|no\s+alt\s+text|dsc_?\d+|img_?\d+|\d+\.(?:png|jpe?g|gif|webp|svg))$/i;
const GENERIC_TITLE_RE = /^(?:document|untitled(?:\s+document)?|page|index|home|new\s+document|accessible\s+document)$/i;
const BARE_URL_LINK_RE = /^https?:\/\/\S{24,}$/i;
const LEFTOVER_PAGE_NUM_RE = /^(?:page\s+\d+(?:\s+of\s+\d+)?|\d+\s*\/\s*\d+|-\s*\d+\s*-)$/i;
const PAGE_NUM_HEADING_RE = /^(?:page|pg\.?|p\.?)\s*\d+(?:\s*(?:of|\/)\s*\d+)?$/i;
const HYPHEN_SPLIT_RE = /\b[A-Za-zÀ-ÖØ-öø-ÿ]{3,}-\s+[a-zà-öø-ÿ]{3,}\b/;
const MID_WORD_KERNING_SPLIT_RE = /\b(?:(?:[Ss]e\s+lf|[Tt]h\s+e|[Aa]n\s+d|[Ee]v\s+aluation|[Aa]ccred\s+itation|[Ii]nstit\s+ution|[Cc]onstitue\s+ncy|[Uu]ndergradua\s+te|[Oo]rganiza\s+tion|[Aa]dministr\s+ation|[Ee]duca\s+tion|[Gg]overn\s+ment|[Cc]ommun\s+ity|[Dd]epart\s+ment|[Rr]equire\s+ment|[Aa]ssess\s+ment|[Ii]nform\s+ation|[Dd]evelop\s+ment)|[A-Za-z][a-z]{3,}\s+(?:tion|tions|sion|sions|ment|ments|ity|ities|ency|encies|ance|ances|ence|ences|ness|ible|ous|ive|ical|ically))\b/g;
const PSEUDO_BULLET_P_RE = /^(?:[•●○▪▫■□◆◇‣⁃▸▹►▻–—\-*]|\(\s*\d{1,2}\s*\)|[a-z]\))\s+\S/;
const STUBBED_FIGURE_RE = /\[(?:diagram|figure|chart|graph|image|visual|photo)\s*:\s*[^\]\n]{0,80}\b(?:see\s+original\s+pdf|omitted|not\s+reproduced|placeholder)\b[^\]\n]{0,80}\]|\bdraft\s+visual\b[^.\n]{0,80}\b(?:review|original|source|placeholder)\b/i;
const SCOPE_DISCLOSURE_PROSE_RE = /\b(?:structured\s+reference|reference\s+edition|selected[- ]chapters?\s+preview|summary\s+(?:edition|version|scope)|abridged|condensed\s+(?:summary|reference)|statistical\s+summary|scope\s+disclosure)\b/i;
const PHONE_RE = /(?:\(\d{3}\)\s*|\b\d{3}[-.])\d{3}[-.]\d{4}\b/g;
const DISTRICT_ACRONYMS = ['IEP', 'FAPE', 'LRE', 'ESSA', 'FERPA', 'IDEA', 'ELL', 'MLL', 'PBIS', 'MTSS', 'SBHC', 'CIP', 'CBA', 'MOU'];
const RAW_LATEX_CMD_RE = /\\(?:frac|sqrt|binom|sum|int|alpha|beta|gamma|theta|lambda|sigma|infty|leq|geq|neq|times|cdot)\b/;
const RAW_LATEX_DOLLAR_RE = /\$\$[^$\n]{2,160}\$\$/;
const CORRUPTED_ATTR_ENTITY_RE = /&amp;(?:[a-zA-Z][a-zA-Z0-9]{1,10}|#\d{1,6}|#[xX][0-9a-fA-F]{1,6});|&amp;(?:[a-zA-Z]{1,10}|#\d{1,6}|#[xX][0-9a-fA-F]{1,6})$|&(?:#\d{1,6}|#[xX][0-9a-fA-F]{1,6}|(?:nd|md|ld|rd|ls|rs|nb|hel|qu|ap|am)[a-z]{0,7})$/;
const PUA_GLYPH_RE = /[\uE000-\uF8FF]/g;
const MOJIBAKE_SEQ_RE = /Ã¢â‚¬|â€™|â€œ|â€\u009d|â€”|â€“|Ã©|Ã¨|Ã±|Ã¡|Ã³|Ãº|Ã¼|Ã¶|Ã¤|Â\u00a0/g;
const LEAKED_HTML_ATTR_RE = /\b(?:data-allo-spoken|data-allo-latex|aria-label)\s*=\s*["'][^"'\n]{0,80}|\btabindex\s*=\s*["']0["']\s*>/i;
const ESCAPED_MATH_SPAN_IN_CODE_RE = /<code\b[^>]*>[\s\S]*?(?:&lt;span\b[^>]*\beq-inline\b|<(?:\s*)(?:apply|ci|cn|cerror|times|divide|plus|minus|log|ln|sin|cos|exp)\b[^>]*>\s*<\/(?:apply|ci|cn|cerror|times|divide|plus|minus|log|ln|sin|cos|exp)>)[\s\S]*?<\/code>/gi;
const PIPELINE_META_IN_MAIN_RE = /\b(?:veraPDF(?:\s+\d[\d.]*)?\s+(?:PDF\/UA|pass|passed|0\s+failed|validation|compliant)|Matterhorn\s+Protocol|PDF\/UA-[12]\s+(?:compliance\s+note|remediation\s+note|0\s+failed\s+checks|validated\s+by\s+veraPDF))\b/i;
const RAW_MD_LINE_RE = /(?:^|\n)\s*(?:#{2,6}\s+\S|```|\|(?:\s*:?-{3,}:?\s*\|)+)/;
const RAW_MD_LINK_RE = /\[[^\]\n]{2,80}\]\(https?:\/\/[^\s)\n]+\)/;
const RAW_MD_BOLD_RE = /(?:^|[\s(])\*\*[^\s*](?:[^*\n]{1,80}[^\s*])?\*\*(?=[\s.,;:!?)]|$)/;

const NAMED_CSS_COLORS = Object.freeze({
  white: [255, 255, 255],
  black: [0, 0, 0],
  red: [255, 0, 0],
  green: [0, 128, 0],
  blue: [0, 0, 255],
  yellow: [255, 255, 0],
  gray: [128, 128, 128],
  grey: [128, 128, 128],
  silver: [192, 192, 192],
  lightgray: [211, 211, 211],
  lightgrey: [211, 211, 211],
  darkgray: [169, 169, 169],
  darkgrey: [169, 169, 169],
  navy: [0, 0, 128],
  teal: [0, 128, 128],
  maroon: [128, 0, 0],
  purple: [128, 0, 128],
  orange: [255, 165, 0],
  cyan: [0, 255, 255],
  aqua: [0, 255, 255],
  magenta: [255, 0, 255],
  pink: [255, 192, 203],
  brown: [165, 42, 42],
  gold: [255, 215, 0],
  beige: [245, 245, 220],
  ivory: [255, 255, 240],
});

const NON_LATIN_LANG_SCRIPTS = Object.freeze({
  ar: { label: 'Arabic', re: /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/g },
  fa: { label: 'Persian/Arabic', re: /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/g },
  ur: { label: 'Urdu/Arabic', re: /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/g },
  he: { label: 'Hebrew', re: /[\u0590-\u05FF]/g },
  km: { label: 'Khmer', re: /[\u1780-\u17FF]/g },
  zh: { label: 'CJK', re: /[\u4E00-\u9FFF]/g },
  ja: { label: 'Japanese', re: /[\u3040-\u30FF\u4E00-\u9FFF]/g },
  ko: { label: 'Korean', re: /[\uAC00-\uD7AF\u1100-\u11FF]/g },
  ru: { label: 'Cyrillic', re: /[\u0400-\u04FF]/g },
  uk: { label: 'Cyrillic', re: /[\u0400-\u04FF]/g },
  el: { label: 'Greek', re: /[\u0370-\u03FF]/g },
  hi: { label: 'Devanagari', re: /[\u0900-\u097F]/g },
  th: { label: 'Thai', re: /[\u0E00-\u0E7F]/g },
});
const LATIN_ONLY_LANGS = new Set(['en', 'es', 'fr', 'pt', 'de', 'it', 'nl', 'id', 'ms', 'so', 'vi', 'tl', 'sw', 'ln', 'rw', 'ach', 'tr', 'pl']);
const ENGLISH_STOPWORDS = new Set(['the', 'and', 'of', 'to', 'in', 'for', 'with', 'that', 'this', 'from', 'your', 'will', 'are', 'have', 'not', 'you', 'our', 'all', 'can', 'their', 'about', 'which', 'more', 'please', 'school', 'students']);
const NON_EN_LATIN_STOPWORDS = Object.freeze({
  id: new Set(['yang', 'dan', 'di', 'dengan', 'untuk', 'dari', 'pada', 'ini', 'tidak', 'adalah', 'dalam', 'akan', 'atau', 'oleh', 'sebagai', 'dapat', 'juga', 'kepada']),
  es: new Set(['el', 'la', 'los', 'las', 'de', 'del', 'en', 'con', 'para', 'por', 'que', 'una', 'unos', 'este', 'esta', 'como', 'sobre', 'pero', 'puede', 'su', 'sus']),
  fr: new Set(['le', 'la', 'les', 'des', 'du', 'de', 'et', 'dans', 'pour', 'avec', 'sur', 'par', 'que', 'qui', 'une', 'est', 'sont', 'vous', 'votre', 'nous', 'pas']),
  pt: new Set(['o', 'os', 'as', 'do', 'da', 'dos', 'das', 'em', 'com', 'para', 'por', 'que', 'uma', 'como', 'mais', 'seu', 'sua', 'pode', 'sobre', 'entre', 'pelo']),
  de: new Set(['der', 'die', 'das', 'und', 'den', 'dem', 'des', 'ein', 'eine', 'mit', 'für', 'von', 'auf', 'ist', 'sind', 'nicht', 'auch', 'wird', 'oder', 'nach']),
  so: new Set(['iyo', 'ka', 'ku', 'la', 'waxaa', 'oo', 'in', 'ah', 'ee', 'si', 'u', 'loo', 'ama', 'waa', 'ayaa', 'kale', 'haddii', 'dhammaan']),
  vi: new Set(['của', 'và', 'các', 'cho', 'trong', 'được', 'không', 'với', 'một', 'những', 'người', 'này', 'theo', 'khi', 'từ', 'để', 'về']),
});

function parseCssColorRgb(raw) {
  const s = String(raw || '').trim().toLowerCase();
  if (!s) return null;
  if (Object.prototype.hasOwnProperty.call(NAMED_CSS_COLORS, s)) {
    return NAMED_CSS_COLORS[s].slice();
  }
  const hex3 = /^#([0-9a-f]{3})$/.exec(s);
  if (hex3) {
    const h = hex3[1];
    return [parseInt(h[0] + h[0], 16), parseInt(h[1] + h[1], 16), parseInt(h[2] + h[2], 16)];
  }
  const hex6 = /^#([0-9a-f]{6})$/.exec(s);
  if (hex6) {
    const h = hex6[1];
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
  }
  const rgbM = /^rgba?\(\s*(\d{1,3})\s*[,\s]\s*(\d{1,3})\s*[,\s]\s*(\d{1,3})(?:\s*[,/]\s*([0-9.]+%?))?\s*\)$/.exec(s);
  if (rgbM) {
    const vals = [Number(rgbM[1]), Number(rgbM[2]), Number(rgbM[3])];
    if (!vals.every((v) => v >= 0 && v <= 255)) return null;
    if (rgbM[4] !== undefined) {
      const a = rgbM[4].endsWith('%') ? parseFloat(rgbM[4]) / 100 : parseFloat(rgbM[4]);
      if (!Number.isFinite(a) || a <= 0) return null;
      const alpha = Math.max(0, Math.min(1, a));
      if (alpha < 0.999) {
        return vals.map((c) => Math.round(c * alpha + 255 * (1 - alpha)));
      }
    }
    return vals;
  }
  return null;
}

function relativeLuminance(rgb) {
  const lin = rgb.map((c) => {
    const v = c / 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2];
}

function contrastRatioRgb(fg, bg) {
  const l1 = relativeLuminance(fg);
  const l2 = relativeLuminance(bg);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

function auditInlineContrastFindings(html) {
  const findings = [];
  const elRe = /<([a-z][a-z0-9-]*)\b([^>]*\bstyle\s*=\s*(?:"([^"]*)"|'([^']*)')[^>]*)>/gi;
  let lowCount = 0;
  let failCount = 0;
  let worstSample = null;
  let m;
  while ((m = elRe.exec(html)) !== null) {
    const tag = m[1].toLowerCase();
    const style = String(m[3] !== undefined ? m[3] : m[4] || '');
    const fgM = /(?:^|;)\s*color\s*:\s*([^;!]+)/i.exec(style);
    const bgM = /(?:^|;)\s*background(?:-color)?\s*:\s*([^;!]+)/i.exec(style);
    if (!fgM || !bgM) continue;
    const fgRgb = parseCssColorRgb(fgM[1].trim());
    // Extract first solid color token from background shorthand if needed
    const bgTokens = bgM[1].trim().split(/\s+/);
    let bgRgb = parseCssColorRgb(bgM[1].trim());
    if (!bgRgb) {
      for (const tok of bgTokens) {
        bgRgb = parseCssColorRgb(tok);
        if (bgRgb) break;
      }
    }
    if (!fgRgb || !bgRgb) continue;
    const ratio = contrastRatioRgb(fgRgb, bgRgb);
    const isLarge = /^h[1-3]$/.test(tag) || /font-size\s*:\s*(?:2[4-9]|[3-9]\d)px|font-size\s*:\s*(?:1[89]|[2-9]\d)pt/i.test(style);
    const threshold = isLarge ? 3.0 : 4.5;
    if (ratio < threshold) {
      lowCount += 1;
      if (ratio < 3.0) failCount += 1;
      if (!worstSample || ratio < worstSample.ratio) {
        worstSample = { tag, fg: fgM[1].trim(), bg: bgM[1].trim(), ratio: +ratio.toFixed(2), threshold };
      }
    }
  }
  if (lowCount > 0 && worstSample) {
    findings.push({
      severity: failCount > 0 ? 'fail' : 'warn',
      code: 'low-inline-color-contrast',
      detail: `${lowCount} element(s) declare inline color/background pairs below WCAG 2.2 AA contrast (worst: <${worstSample.tag}> ${worstSample.fg} on ${worstSample.bg} = ${worstSample.ratio}:1, required >= ${worstSample.threshold}:1).`,
    });
  }
  return { lowCount, failCount, findings };
}

function detectDeclaredLangMismatch(plainText, langCode) {
  const baseLang = String(langCode || '').trim().toLowerCase().split(/[-_]/)[0];
  if (!baseLang) return null;
  const text = String(plainText || '');
  const latinChars = (text.match(/[A-Za-zÀ-ÖØ-öø-ÿ]/g) || []).length;
  const nonLatinCounts = {};
  for (const [code, spec] of Object.entries(NON_LATIN_LANG_SCRIPTS)) {
    nonLatinCounts[code] = (text.match(spec.re) || []).length;
  }
  // Disjoint script counts so Arabic/Persian/Urdu or Han/Japanese Kana/Korean Hangul are never double-counted or dropped
  const kanaCount = (text.match(/[\u3040-\u30FF]/g) || []).length;
  const totalNonLatin = (nonLatinCounts.ar || 0)
    + (nonLatinCounts.he || 0)
    + (nonLatinCounts.km || 0)
    + (nonLatinCounts.zh || 0)
    + kanaCount
    + (nonLatinCounts.ko || 0)
    + (nonLatinCounts.ru || 0)
    + (nonLatinCounts.el || 0)
    + (nonLatinCounts.hi || 0)
    + (nonLatinCounts.th || 0);
  const totalLetters = latinChars + totalNonLatin;
  if (totalLetters >= 40) {
    if (Object.prototype.hasOwnProperty.call(NON_LATIN_LANG_SCRIPTS, baseLang)) {
      const expected = nonLatinCounts[baseLang] || 0;
      const expectedRatio = expected / totalLetters;
      const latinRatio = latinChars / totalLetters;
      if (expectedRatio < 0.1 && latinRatio >= 0.75) {
        return {
          severity: 'fail',
          code: 'declared-lang-script-mismatch',
          detail: `Declared lang="${baseLang}" (${NON_LATIN_LANG_SCRIPTS[baseLang].label} script) contradicts body text (${Math.round(latinRatio * 100)}% Latin, ${Math.round(expectedRatio * 100)}% expected script). Correct <html lang> and PDF /Lang before distribution (WCAG 3.1.1).`,
        };
      }
    } else if (LATIN_ONLY_LANGS.has(baseLang)) {
      const latinRatio = latinChars / totalLetters;
      const nonLatinRatio = totalNonLatin / totalLetters;
      if (latinRatio < 0.2 && nonLatinRatio >= 0.6) {
        return {
          severity: 'fail',
          code: 'declared-lang-script-mismatch',
          detail: `Declared Latin-script lang="${baseLang}" contradicts body text (${Math.round(nonLatinRatio * 100)}% non-Latin script, ${Math.round(latinRatio * 100)}% Latin). Correct <html lang>, dir, and PDF /Lang before distribution (WCAG 3.1.1).`,
        };
      }
    }
  }
  // Conservative Latin-language prose mismatch check (e.g., English roadmap mis-tagged lang="id-ID" or lang="es")
  if (baseLang !== 'en' && LATIN_ONLY_LANGS.has(baseLang)) {
    const words = (text.toLowerCase().match(/\b[a-zà-öø-ÿ]{2,}\b/g) || []);
    if (words.length >= 30) {
      let enHits = 0;
      const targetSet = NON_EN_LATIN_STOPWORDS[baseLang] || null;
      let targetHits = 0;
      for (const w of words) {
        if (ENGLISH_STOPWORDS.has(w)) enHits += 1;
        if (targetSet && targetSet.has(w)) targetHits += 1;
      }
      const enRatio = enHits / words.length;
      const targetRatio = targetHits / words.length;
      if (enHits >= 8 && enRatio >= 0.18 && (!targetSet || targetRatio < 0.03)) {
        return {
          severity: 'warn',
          code: 'declared-lang-prose-mismatch',
          detail: `Declared lang="${baseLang}" appears to mismatch English body prose (${enHits}/${words.length} = ${Math.round(enRatio * 100)}% English function words${targetSet ? `, ${targetHits} "${baseLang}" matches` : ''}). Verify <html lang> and PDF /Lang (WCAG 3.1.1).`,
        };
      }
    }
  }
  return null;
}

function stripAlloChromeBlocks(html) {
  const src = String(html || '');
  const openRe = /<(div|nav|section|aside)\b([^>]*)>/gi;
  const isChrome = (attrs) => (
    /\bdata-allo-(?:lang-switcher|udl-bar|udl-mask|low-vision-bar|karaoke|hotspot-overlay|bilingual-review|bi-en-pane|review-chrome|nocost-qa|advisory-banner|review-banner|framing-banner)\b/i.test(attrs)
    || /\bid\s*=\s*(?:"allo-(?:reader-bar|reader-ruler|lv-bar|udl-mask)"|'allo-(?:reader-bar|reader-ruler|lv-bar|udl-mask)')/i.test(attrs)
  );
  let out = '';
  let pos = 0;
  let m;
  while ((m = openRe.exec(src)) !== null) {
    if (m.index < pos) continue;
    if (!isChrome(m[2] || '')) continue;
    const tag = m[1].toLowerCase();
    out += src.slice(pos, m.index) + ' ';
    const tagRe = new RegExp('<(/?)' + tag + '\\b[^>]*>', 'gi');
    tagRe.lastIndex = openRe.lastIndex;
    let depth = 1;
    let t;
    while ((t = tagRe.exec(src)) !== null) {
      if (t[1] === '/') {
        depth -= 1;
        if (depth === 0) { pos = tagRe.lastIndex; break; }
      } else if (!/\/\s*>$/.test(t[0])) {
        depth += 1;
      }
    }
    if (depth > 0) { pos = src.length; break; }
    openRe.lastIndex = pos;
  }
  return out + src.slice(pos);
}

function scrubInertHtml(html) {
  return String(html || '')
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<template\b[^>]*>[\s\S]*?<\/template>/gi, ' ');
}

function stripTags(html) {
  return String(html || '')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ')
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractSignificantNumbers(text) {
  const normalized = String(text || '').replace(/\u2212/g, '-');
  const matches = normalized.match(/(?:-\$\d[\d,]*(?:\.\d+)?|\$-?\d[\d,]*(?:\.\d+)?|-\d[\d,]*(?:\.\d+)?%?|(?<!\d)\d{1,3}(?:,\d{3})+(?:\.\d+)?%?|(?<!\d)\d{4}\b|(?<!\d)\d+\.\d+%?|(?<!\d)\d+%)/g) || [];
  return Array.from(new Set(matches.map((m) => m.replace(/,/g, ''))));
}

function hasExactNumericToken(haystackNormalized, token) {
  const esc = String(token || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = new RegExp(`(?<![\\d.,-])${esc}(?![\\d.])`);
  return re.test(haystackNormalized);
}

function auditAltTextPillar(html) {
  const { images, issues, counts } = ImageReview.scanImages(html);
  const findings = issues.map(({ code, field, index }) => ({
    severity: 'fail', code, field, index,
    detail: field === 'heading' ? 'The recovered visuals section still requests human alt text review.'
      : field === 'caption'
      ? 'Figure caption ' + index + ' contains draft review instructions. Check it against the source.'
      : 'Image ' + index + ' has an unfinished description in ' + field + '. Check its purpose and meaning against the source.',
  }));
  const totalImages = images.length;
  let decorativeImages = 0;
  for (const alt of images) {
    if (alt === null) {
      findings.push({ severity: 'fail', code: 'missing-alt-attribute', detail: 'Image is missing an alt attribute.' });
      continue;
    }
    if (alt === '') {
      decorativeImages += 1;
      continue;
    }
    if (ImageReview.isDraftDescription(alt)) continue;
    if (GENERIC_ALT_RE.test(alt) || /^(?:figure|image|photo|graphic|visual|chart|table|diagram|graph|map)\s*#?\s*\d+[.:]?$/i.test(alt) || /\.(?:png|jpe?g|gif|webp|svg|bmp)$/i.test(alt)) {
      findings.push({ severity: 'fail', code: 'generic-or-filename-alt', detail: `Non-descriptive alt text: "${alt.slice(0, 80)}"` });
    } else if (/^(?:image|picture|photo|graphic)\s+of\b/i.test(alt)) {
      findings.push({ severity: 'warn', code: 'redundant-alt-prefix', detail: `Alt text starts with a redundant prefix ("image of" / "photo of"): "${alt.slice(0, 80)}"` });
    } else if (/^(?:chart|graph|map|diagram|infographic)\b/i.test(alt) && alt.length < 45) {
      findings.push({ severity: 'warn', code: 'brief-complex-graphic-alt', detail: `Complex graphic alt text may omit key data/trends (${alt.length} chars): "${alt}"` });
    }
  }
  // Catch unnamed inline <svg> elements that are neither decorative nor labeled
  const svgRe = /<svg\b([^>]*)>([\s\S]*?)<\/svg>/gi;
  let svgM;
  let unnamedInlineSvgs = 0;
  while ((svgM = svgRe.exec(html)) !== null) {
    const attrs = svgM[1] || '';
    const inner = svgM[2] || '';
    if (/\baria-hidden\s*=\s*(?:"true"|'true')/i.test(attrs) || /\brole\s*=\s*(?:"(?:presentation|none)"|'(?:presentation|none)')/i.test(attrs)) {
      continue;
    }
    const hasLabel = /\b(?:aria-label|aria-labelledby)\s*=\s*(?:"[^"]*\S[^"]*"|'[^']*\S[^']*')/i.test(attrs)
      || /<title\b[^>]*>[^<]*\S[^<]*<\/title>/i.test(inner);
    if (!hasLabel) unnamedInlineSvgs += 1;
  }
  if (unnamedInlineSvgs > 0) {
    findings.push({
      severity: 'fail',
      code: 'unnamed-inline-svg',
      detail: `${unnamedInlineSvgs} inline <svg> graphic(s) lack aria-label, aria-labelledby, <title>, or aria-hidden="true" (WCAG 1.1.1).`,
    });
  }
  // Catch double-escaped or mid-entity-truncated HTML entities & mid-word 120-char truncation inside aria-label / alt / title attributes
  const attrEntRe = /\b(aria-label|alt|title)\s*=\s*(?:"([^"]*)"|'([^']*)')/gi;
  let aeM;
  let corruptedAttrEntityCount = 0;
  const corruptedAttrSamples = [];
  let truncatedAriaLabelCount = 0;
  const truncatedAriaSamples = [];
  while ((aeM = attrEntRe.exec(html)) !== null) {
    const attrName = aeM[1].toLowerCase();
    const rawVal = aeM[2] !== undefined ? aeM[2] : (aeM[3] || '');
    if (CORRUPTED_ATTR_ENTITY_RE.test(rawVal)) {
      corruptedAttrEntityCount += 1;
      if (corruptedAttrSamples.length < 3) {
        corruptedAttrSamples.push(`${attrName}="${rawVal.slice(0, 80)}"`);
      }
    } else if (attrName === 'aria-label' && rawVal.length >= 118 && rawVal.length <= 122) {
      const openParens = (rawVal.match(/\(/g) || []).length;
      const closeParens = (rawVal.match(/\)/g) || []).length;
      const endsCutWord = /(?:,\s*[A-Z][a-z]{0,2}|\bfrom\s+source\s+PD?|\b(?:of|for|in|to|and|the|with|from)\s+[A-Za-z]{1,2})$/.test(rawVal);
      if (openParens > closeParens || endsCutWord) {
        truncatedAriaLabelCount += 1;
        if (truncatedAriaSamples.length < 3) truncatedAriaSamples.push(`"${rawVal.slice(-45)}"`);
      }
    }
  }
  if (corruptedAttrEntityCount > 0) {
    findings.push({
      severity: 'fail',
      code: 'corrupted-entity-in-accessible-attr',
      detail: `${corruptedAttrEntityCount} accessible attribute(s) contain double-escaped or mid-entity-truncated HTML entities (${corruptedAttrSamples.join('; ')}), which screen readers read aloud literally.`,
    });
  }
  if (truncatedAriaLabelCount > 0) {
    findings.push({
      severity: 'warn',
      code: 'truncated-aria-label',
      detail: `${truncatedAriaLabelCount} aria-label attribute(s) appear truncated mid-word or mid-clause near the 120-character limit (${truncatedAriaSamples.join('; ')}).`,
    });
  }
  // Catch <figure> blocks that have a meaningful <figcaption> paired with an empty alt="" image
  const figRe = /<figure\b[^>]*>([\s\S]*?)<\/figure>/gi;
  let figM;
  let emptyAltCaptionedFigures = 0;
  while ((figM = figRe.exec(html)) !== null) {
    const inner = figM[1] || '';
    const capM = /<figcaption\b[^>]*>([\s\S]*?)<\/figcaption>/i.exec(inner);
    if (!capM || !stripTags(capM[1])) continue;
    if (/<img\b[^>]*\balt\s*=\s*(?:""|'')/i.test(inner)) {
      emptyAltCaptionedFigures += 1;
    }
  }
  if (emptyAltCaptionedFigures > 0) {
    findings.push({
      severity: 'warn',
      code: 'empty-alt-inside-captioned-figure',
      detail: `${emptyAltCaptionedFigures} <figure> with a non-empty <figcaption> contains an <img alt="">; verify whether the image is truly decorative or needs descriptive alt text.`,
    });
  }
  const inlineContrast = auditInlineContrastFindings(html);
  for (const cf of inlineContrast.findings) findings.push(cf);
  return {
    pillar: 'visual_and_alt_text',
    status: findings.some((f) => f.severity === 'fail') ? 'needs_fix' : (findings.length ? 'review' : 'pass'),
    metrics: {
      totalImages,
      decorativeImages,
      informativeImages: totalImages - decorativeImages,
      draftAlternatives: counts.alternatives,
      draftCaptions: counts.captions,
      unnamedInlineSvgs,
      corruptedAttrEntityCount,
      truncatedAriaLabelCount,
      emptyAltCaptionedFigures,
      lowInlineContrastCount: inlineContrast.lowCount,
    },
    findings,
    visionQaRecommended: totalImages > 0,
  };
}

function auditReadingOrderPillar(html, opts) {
  const o = opts || {};
  const findings = [];
  const docHtml = stripAlloChromeBlocks(html);
  const headingRe = /<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>/gi;
  let lastLevel = 0;
  let lastHeadingTxt = '';
  let headingCount = 0;
  let h1Count = 0;
  let longAllCapsCount = 0;
  let pageNumberHeadings = 0;
  let overlongHeadings = 0;
  let dupConsecutiveHeadings = 0;
  let m;
  while ((m = headingRe.exec(docHtml)) !== null) {
    const lvl = Number(m[1]);
    const txt = stripTags(m[2]);
    headingCount += 1;
    if (lvl === 1) h1Count += 1;
    if (lastLevel > 0 && lvl > lastLevel + 1) {
      findings.push({ severity: 'fail', code: 'skipped-heading-level', detail: `Heading skipped from H${lastLevel} to H${lvl}: "${txt.slice(0, 60)}"` });
    }
    if (!txt) {
      findings.push({ severity: 'fail', code: 'empty-heading', detail: `Empty <h${lvl}> element found.` });
    } else {
      if (lvl >= 2 && PAGE_NUM_HEADING_RE.test(txt)) pageNumberHeadings += 1;
      if (txt.length > 180) overlongHeadings += 1;
      if (lastHeadingTxt && txt.toLowerCase() === lastHeadingTxt.toLowerCase()) dupConsecutiveHeadings += 1;
      if (txt.length >= 40 && /[A-Z]{4,}/.test(txt) && txt === txt.toUpperCase() && !/[a-z]/.test(txt)) {
        longAllCapsCount += 1;
      }
      lastHeadingTxt = txt;
    }
    lastLevel = lvl;
  }
  if (/<head\b/i.test(html)) {
    const titleM = /<title\b[^>]*>([\s\S]*?)<\/title>/i.exec(html);
    const titleText = titleM ? stripTags(titleM[1]) : '';
    if (!titleText) {
      findings.push({ severity: 'fail', code: 'missing-document-title', detail: 'Full HTML document is missing a non-empty <title> element (WCAG 2.4.2).' });
    } else if (GENERIC_TITLE_RE.test(titleText)) {
      findings.push({ severity: 'warn', code: 'generic-document-title', detail: `Document <title> is generic ("${titleText}"); replace with the specific document title (WCAG 2.4.2).` });
    }
  }
  if (h1Count === 0) {
    findings.push({ severity: 'fail', code: 'missing-h1', detail: 'Document has no <h1> title heading.' });
  } else if (h1Count > 1) {
    findings.push({ severity: 'warn', code: 'multiple-h1', detail: `Document has ${h1Count} <h1> elements; verify single main title.` });
  }
  if (pageNumberHeadings > 0) {
    findings.push({ severity: 'warn', code: 'page-number-heading', detail: `${pageNumberHeadings} heading(s) are bare page-number markers (e.g., "Page 1") instead of descriptive section titles (WCAG 2.4.6).` });
  }
  if (overlongHeadings > 0) {
    findings.push({ severity: 'warn', code: 'overlong-heading', detail: `${overlongHeadings} heading(s) exceed 180 characters (possible body paragraph mis-tagged as a heading).` });
  }
  if (dupConsecutiveHeadings > 0) {
    findings.push({ severity: 'warn', code: 'duplicate-consecutive-heading', detail: `${dupConsecutiveHeadings} consecutive duplicate heading(s) detected in document outline.` });
  }

  const pRe = /<p\b[^>]*>([\s\S]*?)<\/p>/gi;
  let totalParas = 0;
  let tinyFragCount = 0;
  let leftoverPageNums = 0;
  let bareIntPageNums = 0;
  let hyphenSplits = 0;
  let midWordKerningSplits = 0;
  const midWordKerningSamples = [];
  let stubbedFigureProseCount = 0;
  const boilerplateCounts = new Map();
  const stripNonProseForFlow = (s) => String(s || '')
    .replace(/<(?:math|code|pre|svg)\b[\s\S]*?<\/(?:math|code|pre|svg)\s*>/gi, ' ')
    .replace(/<span\b[^>]*\brole\s*=\s*(?:"math"|'math')[^>]*>[\s\S]*?<\/span>/gi, ' ');
  while ((m = pRe.exec(docHtml)) !== null) {
    const txt = stripTags(m[1]);
    if (!txt) continue;
    totalParas += 1;
    if (LEFTOVER_PAGE_NUM_RE.test(txt)) leftoverPageNums += 1;
    else if (/^\d{1,4}$/.test(txt)) bareIntPageNums += 1;
    if (HYPHEN_SPLIT_RE.test(txt)) hyphenSplits += 1;
    const proseOnlyTxt = stripTags(stripNonProseForFlow(m[1]));
    MID_WORD_KERNING_SPLIT_RE.lastIndex = 0;
    const kernHits = proseOnlyTxt.match(MID_WORD_KERNING_SPLIT_RE) || [];
    if (kernHits.length > 0) {
      midWordKerningSplits += kernHits.length;
      for (const kh of kernHits) {
        if (midWordKerningSamples.length < 4 && !midWordKerningSamples.includes(kh)) midWordKerningSamples.push(kh);
      }
    }
    if (STUBBED_FIGURE_RE.test(txt)) stubbedFigureProseCount += 1;
    if (txt.length > 0 && txt.length < 28 && !/[.!?:"']$/.test(txt)) tinyFragCount += 1;
    if (txt.length >= 45 && /[A-Z]{6,}/.test(txt) && txt === txt.toUpperCase() && !/[a-z]/.test(txt)) longAllCapsCount += 1;
    if (txt.length >= 20 && txt.length <= 160) {
      boilerplateCounts.set(txt, (boilerplateCounts.get(txt) || 0) + 1);
    }
  }
  // Consecutive pseudo-bullet <p> runs (>=4 adjacent <p> elements starting with bullet/dash markers)
  let pseudoBulletRuns = 0;
  let maxPseudoBulletRun = 0;
  let curPseudoRun = 0;
  const seqTagRe = /<(p|h[1-6]|ul|ol|table|section|div|blockquote|figure)\b[^>]*>([\s\S]*?)<\/\1>/gi;
  let seqM;
  while ((seqM = seqTagRe.exec(docHtml)) !== null) {
    const tName = seqM[1].toLowerCase();
    if (tName === 'p') {
      const pTxt = stripTags(seqM[2]);
      if (PSEUDO_BULLET_P_RE.test(pTxt)) {
        curPseudoRun += 1;
        if (curPseudoRun > maxPseudoBulletRun) maxPseudoBulletRun = curPseudoRun;
      } else {
        if (curPseudoRun >= 4) pseudoBulletRuns += 1;
        curPseudoRun = 0;
      }
    } else if (tName !== 'div' && tName !== 'section') {
      if (curPseudoRun >= 4) pseudoBulletRuns += 1;
      curPseudoRun = 0;
    }
  }
  if (curPseudoRun >= 4) pseudoBulletRuns += 1;

  // Pipe-interleaved multi-column spam (e.g. cutler_web_12: <li>Left Col | Right Col</li>)
  // Strip <math>, <code>, <pre>, <svg> and role="math" spans so conditional probability formulas
  // like P(q | M_d) inside <math><mo>|</mo></math> do not false-positive.
  const listItems = docHtml.match(/<(?:li|p)\b[^>]*>[\s\S]*?<\/(?:li|p)>/gi) || [];
  let pipeInterleavedItems = 0;
  for (const rawItem of listItems) {
    const itTxt = stripTags(stripNonProseForFlow(rawItem));
    if (itTxt.length >= 16 && /\S\s+\|\s+\S/.test(itTxt) && !/^\s*\|/.test(itTxt)) {
      pipeInterleavedItems += 1;
    }
  }
  const pipeInterleavedRatio = listItems.length >= 10 ? pipeInterleavedItems / listItems.length : 0;

  if (bareIntPageNums >= 3) leftoverPageNums += bareIntPageNums;
  const repeatedBoilerplate = Array.from(boilerplateCounts.entries()).filter(([, c]) => c >= 4);
  if (leftoverPageNums > 0) {
    findings.push({ severity: 'warn', code: 'leftover-page-numbers', detail: `${leftoverPageNums} paragraph(s) look like leftover running page numbers ("Page X of Y" or standalone page digits).` });
  }
  if (pseudoBulletRuns > 0) {
    findings.push({
      severity: 'warn',
      code: 'pseudo-bullet-paragraphs',
      detail: `${pseudoBulletRuns} run(s) of >=4 consecutive bulleted <p> paragraphs (longest: ${maxPseudoBulletRun}); convert to semantic <ul>/<ol> lists (WCAG 1.3.1).`,
    });
  }
  if (repeatedBoilerplate.length > 0) {
    const top = repeatedBoilerplate.sort((a, b) => b[1] - a[1])[0];
    findings.push({
      severity: 'warn',
      code: 'repeated-boilerplate-paragraph',
      detail: `${repeatedBoilerplate.length} identical boilerplate paragraph(s) repeat >=4 times (top: "${top[0].slice(0, 65)}" x${top[1]}); verify whether running headers/footers leaked into body text.`,
    });
  }
  if (hyphenSplits >= 3) {
    findings.push({ severity: 'warn', code: 'hyphenated-line-breaks', detail: `${hyphenSplits} paragraph(s) contain mid-word hyphenation breaks ("word- split") that disrupt screen-reader pronunciation.` });
  }
  if (midWordKerningSplits >= 3) {
    findings.push({
      severity: 'warn',
      code: 'mid-word-kerning-splits',
      detail: `${midWordKerningSplits} mid-word PDF kerning split(s) detected in body prose (sample: "${midWordKerningSamples.join('", "')}"); rejoin broken words before narration or publication.`,
    });
  }
  if (stubbedFigureProseCount > 0) {
    findings.push({
      severity: 'warn',
      code: 'stubbed-figure-description',
      detail: `${stubbedFigureProseCount} paragraph(s) contain placeholder/stubbed figure descriptions (e.g., "[Diagram: - see original PDF...]"); replace with source-grounded visual descriptions.`,
    });
  }
  if (pipeInterleavedItems >= 8 && pipeInterleavedRatio >= 0.2) {
    findings.push({
      severity: 'fail',
      code: 'pipe-interleaved-multicolumn',
      detail: `${pipeInterleavedItems} of ${listItems.length} list/paragraph items (${Math.round(pipeInterleavedRatio * 100)}%) contain pipe-separated multi-column joins ("Left | Right"), corrupting reading order (WCAG 1.3.2).`,
    });
  }
  if (longAllCapsCount > 0) {
    findings.push({ severity: 'warn', code: 'long-all-caps-block', detail: `${longAllCapsCount} long ALL-CAPS heading/paragraph block(s) may be read letter-by-letter by some screen readers.` });
  }
  const tinyRatio = totalParas >= 12 ? tinyFragCount / totalParas : 0;
  if (tinyRatio > 0.45) {
    findings.push({ severity: 'warn', code: 'possible-multicolumn-fragmentation', detail: `${Math.round(tinyRatio * 100)}% of paragraphs (${tinyFragCount}/${totalParas}) are short unpunctuated fragments — verify multi-column reading order.` });
  }

  // Visible-prose encoding, PUA symbol, OCR gibberish, raw Markdown & leaked HTML-attribute hygiene
  const proseCleanHtml = docHtml
    .replace(/<(?:code|pre|math|svg|script|style|noscript|template)\b[\s\S]*?<\/(?:code|pre|math|svg|script|style|noscript|template)\s*>/gi, ' ');
  const visibleProse = stripTags(proseCleanHtml);
  const puaMatches = visibleProse.match(PUA_GLYPH_RE) || [];
  if (puaMatches.length > 0) {
    const hexSamples = Array.from(new Set(puaMatches.map((ch) => 'U+' + ch.charCodeAt(0).toString(16).toUpperCase().padStart(4, '0')))).slice(0, 5);
    findings.push({
      severity: 'fail',
      code: 'pua-symbol-glyph-leak',
      detail: `${puaMatches.length} Private Use Area (Wingdings/Symbol) glyph(s) leaked into visible prose (${hexSamples.join(', ')}); screen readers skip or misread PUA characters.`,
    });
  }
  const replacementCharCount = (visibleProse.match(/\uFFFD/g) || []).length;
  const mojibakeSeqCount = (visibleProse.match(MOJIBAKE_SEQ_RE) || []).length;
  if (replacementCharCount > 0 || mojibakeSeqCount > 0) {
    findings.push({
      severity: (replacementCharCount > 0 || mojibakeSeqCount >= 2) ? 'fail' : 'warn',
      code: 'mojibake-or-replacement-char',
      detail: `Encoding corruption detected in visible prose (${replacementCharCount} U+FFFD replacement char(s), ${mojibakeSeqCount} UTF-8 mojibake sequence(s)).`,
    });
  }
  const gibberishTokens = [];
  for (const tok of visibleProse.split(/\s+/)) {
    if (!tok || /^(?:https?:\/\/|www\.)/i.test(tok) || /[\/@_\\]/.test(tok)) continue;
    const alpha = tok.replace(/[^A-Za-z]/g, '');
    if (alpha.length < 7) continue;
    if (/([A-Za-z])\1{6,}/.test(alpha)) {
      gibberishTokens.push(tok.slice(0, 40));
    } else if (alpha.length >= 26) {
      const uniq = new Set(alpha.toLowerCase().split('')).size;
      if (uniq / alpha.length <= 0.25) gibberishTokens.push(tok.slice(0, 40));
    }
    if (gibberishTokens.length >= 5) break;
  }
  if (gibberishTokens.length > 0) {
    findings.push({
      severity: 'fail',
      code: 'ocr-gibberish-token',
      detail: `${gibberishTokens.length} OCR dot-leader or repeated-character gibberish token(s) detected (sample: "${gibberishTokens[0]}").`,
    });
  }
  if (LEAKED_HTML_ATTR_RE.test(visibleProse)) {
    const leakM = LEAKED_HTML_ATTR_RE.exec(visibleProse);
    findings.push({
      severity: 'fail',
      code: 'leaked-html-attribute-in-prose',
      detail: `Raw HTML attribute markup leaked into visible prose ("${(leakM ? leakM[0] : '').slice(0, 70)}").`,
    });
  }
  // Catch MathML converter firing inside <code> or unescaped empty Content MathML tags (<apply></apply>) inside <code>
  const corruptedCodeMathMatches = docHtml.match(ESCAPED_MATH_SPAN_IN_CODE_RE) || [];
  if (corruptedCodeMathMatches.length > 0) {
    findings.push({
      severity: 'fail',
      code: 'corrupted-math-inside-code',
      detail: `${corruptedCodeMathMatches.length} <code> element(s) contain escaped math-span markup (&lt;span class="eq-inline") or empty unescaped Content MathML tags (<apply>/<ci>/<cn>/<log>) that render broken or blank.`,
    });
  }
  // Catch injected veraPDF / remediation pipeline meta-commentary leaked inside <main> on non-accessibility documents
  const mainBlockM = /<main\b[^>]*>([\s\S]*?)<\/main>/i.exec(docHtml);
  const titleAndH1 = ((/<title\b[^>]*>([\s\S]*?)<\/title>/i.exec(html) || [])[1] || '')
    + ' ' + ((/<h1\b[^>]*>([\s\S]*?)<\/h1>/i.exec(docHtml) || [])[1] || '');
  const isAccessibilityTopicDoc = /\b(?:accessibility|wcag|pdf\/ua|verapdf|screen\s+reader|remediation|ict\s+accessibility|section\s+508|ada\s+title\s+ii)\b/i.test(stripTags(titleAndH1));
  if (mainBlockM && !isAccessibilityTopicDoc) {
    const mainPlain = stripTags(mainBlockM[1]);
    if (PIPELINE_META_IN_MAIN_RE.test(mainPlain)) {
      const metaM = PIPELINE_META_IN_MAIN_RE.exec(mainPlain);
      findings.push({
        severity: 'warn',
        code: 'pipeline-meta-commentary-in-main',
        detail: `Remediation/validator meta-commentary ("${(metaM ? metaM[0] : '').slice(0, 70)}") appears inside <main> body prose; keep pipeline notes out of source document content.`,
      });
    }
  }
  // Per-block raw Markdown check (never spans across </p><p>, preventing cross-paragraph footnote ** false positives)
  const blockRe = /<(?:p|li|td|th|dd|blockquote)\b[^>]*>([\s\S]*?)<\/(?:p|li|td|th|dd|blockquote)>/gi;
  let bm;
  let rawMarkdownBlocks = 0;
  let rawMarkdownSample = '';
  while ((bm = blockRe.exec(proseCleanHtml)) !== null) {
    const bTxt = stripTags(bm[1]);
    if (!bTxt) continue;
    const hasMdLine = RAW_MD_LINE_RE.test(bTxt);
    const hasMdLink = RAW_MD_LINK_RE.test(bTxt);
    // Exclude footnote markers like "**Note:..." at start of paragraph
    const hasMdBold = !/^\*{2,4}\s*[^*]/.test(bTxt) && RAW_MD_BOLD_RE.test(bTxt);
    if (hasMdLine || hasMdLink || hasMdBold) {
      rawMarkdownBlocks += 1;
      if (!rawMarkdownSample) rawMarkdownSample = bTxt.slice(0, 80);
    }
  }
  if (rawMarkdownBlocks > 0) {
    findings.push({
      severity: 'warn',
      code: 'raw-markdown-in-prose',
      detail: `${rawMarkdownBlocks} prose block(s) contain unrendered raw Markdown syntax (sample: "${rawMarkdownSample}").`,
    });
  }
  // Empty <section> elements (heading only, zero sibling content)
  const secRe = /<section\b[^>]*>([\s\S]*?)<\/section>/gi;
  let sm;
  let emptySections = 0;
  while ((sm = secRe.exec(docHtml)) !== null) {
    const inner = sm[1] || '';
    if (/<section\b/i.test(inner)) continue;
    const withoutHeading = inner.replace(/<h[1-6]\b[^>]*>[\s\S]*?<\/h[1-6]>/gi, ' ');
    if (/<h[1-6]\b/i.test(inner) && !stripTags(withoutHeading) && !/<(?:img|svg|table|math|input|select|textarea|iframe|video|audio)\b/i.test(withoutHeading)) {
      emptySections += 1;
    }
  }
  if (emptySections > 0) {
    findings.push({
      severity: 'warn',
      code: 'empty-section',
      detail: `${emptySections} <section> element(s) contain a heading with no body content.`,
    });
  }

  // Source-to-output number retention parity, severe truncation & condensed scope-disclosure check (when sourceText is supplied)
  let missingSourceNumbers = [];
  let possibleTruncation = false;
  let missingScopeDisclosure = false;
  if (typeof o.sourceText === 'string' && o.sourceText.trim().length >= 80) {
    const srcTrimmed = o.sourceText.trim();
    const srcNums = extractSignificantNumbers(srcTrimmed);
    const outPlainNorm = stripTags(docHtml).replace(/\u2212/g, '-').replace(/,/g, '');
    missingSourceNumbers = srcNums.filter((n) => !hasExactNumericToken(outPlainNorm, n));
    if (missingSourceNumbers.length > 0) {
      findings.push({
        severity: missingSourceNumbers.length >= 3 ? 'fail' : 'warn',
        code: 'source-number-retention-loss',
        detail: `${missingSourceNumbers.length} significant number/year/dollar/percent token(s) from source text were not found in remediated HTML (sample: ${missingSourceNumbers.slice(0, 5).join(', ')}).`,
      });
    }
    if (srcTrimmed.length >= 400 && outPlainNorm.length < Math.floor(srcTrimmed.length * 0.25)) {
      possibleTruncation = true;
      findings.push({
        severity: 'fail',
        code: 'possible-content-truncation',
        detail: `Remediated visible text (${outPlainNorm.length} chars) is less than 25% of source text (${srcTrimmed.length} chars) — verify no pages or sections were truncated.`,
      });
    }
    if (srcTrimmed.length >= 600 && outPlainNorm.length < Math.floor(srcTrimmed.length * 0.45)) {
      const hasExplicitDisclosure = /\bdata-allo-scope-disclosure\b/i.test(html)
        || SCOPE_DISCLOSURE_PROSE_RE.test(outPlainNorm);
      if (!hasExplicitDisclosure) {
        missingScopeDisclosure = true;
        const pct = Math.round((outPlainNorm.length / srcTrimmed.length) * 100);
        findings.push({
          severity: 'warn',
          code: 'condensed-output-missing-scope-disclosure',
          detail: `Remediated visible text (${pct}% of source length, <45%) lacks an explicit scope/abridgment disclosure (data-allo-scope-disclosure or Reference Edition notice).`,
        });
      }
    }
  }

  return {
    pillar: 'reading_order_and_flow',
    status: findings.some((f) => f.severity === 'fail') ? 'needs_fix' : (findings.length ? 'review' : 'pass'),
    metrics: {
      headingCount,
      h1Count,
      pageNumberHeadings,
      overlongHeadings,
      dupConsecutiveHeadings,
      totalParas,
      leftoverPageNums,
      pseudoBulletRuns,
      repeatedBoilerplateCount: repeatedBoilerplate.length,
      hyphenSplits,
      midWordKerningSplits,
      stubbedFigureProseCount,
      pipeInterleavedItems,
      longAllCapsCount,
      puaGlyphCount: puaMatches.length,
      mojibakeCount: replacementCharCount + mojibakeSeqCount,
      ocrGibberishCount: gibberishTokens.length,
      rawMarkdownBlocks,
      emptySections,
      tinyFragPct: Math.round(tinyRatio * 100),
      missingSourceNumberCount: missingSourceNumbers.length,
      possibleTruncation,
      missingScopeDisclosure,
    },
    findings,
  };
}

function computeTableRowEffectiveColumnCounts(rows) {
  // Real 2D occupancy grid so valid complex tables with rowspan/colspan do not
  // false-positive as uneven column counts while genuinely broken rows still flag.
  const occupied = new Map();
  const counts = [];
  const limit = Math.min(rows.length, 60);
  for (let r = 0; r < limit; r += 1) {
    const rowOcc = occupied.get(r) || new Set();
    let col = 0;
    const cellRe = /<(?:th|td)\b([^>]*)>/gi;
    let cm;
    let sawCell = false;
    while ((cm = cellRe.exec(rows[r])) !== null) {
      sawCell = true;
      while (rowOcc.has(col)) col += 1;
      const attrs = cm[1] || '';
      const csM = /\bcolspan\s*=\s*(?:"(\d+)"|'(\d+)'|(\d+))/i.exec(attrs);
      const rsM = /\browspan\s*=\s*(?:"(\d+)"|'(\d+)'|(\d+))/i.exec(attrs);
      const colspan = csM ? Math.max(1, Math.min(40, Number(csM[1] || csM[2] || csM[3]) || 1)) : 1;
      const rowspan = rsM ? Math.max(1, Math.min(60, Number(rsM[1] || rsM[2] || rsM[3]) || 1)) : 1;
      for (let dr = 0; dr < rowspan && (r + dr) < limit; dr += 1) {
        let occ = occupied.get(r + dr);
        if (!occ) {
          occ = new Set();
          occupied.set(r + dr, occ);
        }
        for (let dc = 0; dc < colspan; dc += 1) occ.add(col + dc);
      }
      col += colspan;
    }
    const maxOcc = rowOcc.size ? Math.max(...rowOcc) + 1 : 0;
    counts.push(sawCell || maxOcc > 0 ? Math.max(col, maxOcc) : 0);
  }
  return counts;
}

function extractTopLevelTables(html) {
  const tables = [];
  const src = String(html || '');
  const tagRe = /<(\/?)table\b([^>]*)>/gi;
  let depth = 0;
  let bodyStart = -1;
  let openAttrs = '';
  let m;
  while ((m = tagRe.exec(src)) !== null) {
    const isClose = m[1] === '/';
    if (!isClose) {
      if (depth === 0) {
        bodyStart = m.index + m[0].length;
        openAttrs = m[2] || '';
      }
      depth += 1;
    } else if (depth > 0) {
      depth -= 1;
      if (depth === 0 && bodyStart >= 0) {
        tables.push({ attrs: openAttrs, body: src.slice(bodyStart, m.index) });
        bodyStart = -1;
        openAttrs = '';
      }
    }
  }
  return tables;
}

function isTrivialPlainNumberMathMl(mathInner) {
  const cleaned = String(mathInner || '')
    .replace(/<annotation(?:-xml)?\b[^>]*>[\s\S]*?<\/annotation(?:-xml)?>/gi, '')
    .trim();
  if (!cleaned) return false;
  // Any structural MathML construct means it's real math
  if (/<(?:mfrac|msqrt|mroot|msup|msub|msubsup|munder|mover|munderover|mtable|mtr|mtd|mmultiscripts|mfenced|merror)\b/i.test(cleaned)) {
    return false;
  }
  if (!/<mn\b/i.test(cleaned)) return false;
  // Treat <mi>%</mi> or currency symbol <mi>$</mi> as trivial formatting (catches <mn>100</mn><mi>%</mi>), while real variable <mi>x</mi> is real math
  const miRe = /<mi\b[^>]*>([\s\S]*?)<\/mi>/gi;
  let mim;
  while ((mim = miRe.exec(cleaned)) !== null) {
    const miTxt = stripTags(mim[1]);
    if (!/^(?:%|\$|€|£|¥)$/.test(miTxt)) return false;
  }
  const ops = [];
  const moRe = /<mo\b[^>]*>([\s\S]*?)<\/mo>/gi;
  let om;
  while ((om = moRe.exec(cleaned)) !== null) {
    ops.push(stripTags(om[1]));
  }
  // Only allow trivial formatting tokens (%, $, €, £, leading +/-/comma/period); real operators (=, <, >, +, ×, ÷, etc.) are real math
  if (ops.some((op) => !/^(?:%|\$|€|£|¥|,|\.|[+\-\u2212])$/.test(op))) return false;
  const mnCount = (cleaned.match(/<mn\b/gi) || []).length;
  // Multiple numbers with +/- (e.g. "2 + 3") is an arithmetic expression, not a single plain number
  if (mnCount > 1 && ops.some((op) => /^[+\-\u2212]$/.test(op))) return false;
  return mnCount === 1;
}

function auditScreenReaderAndTablesPillar(html, opts) {
  const o = opts || {};
  const findings = [];
  for (const issue of ImageReview.inspectLayout(html)) {
    findings.push({ severity: issue.caution ? 'warn' : 'fail', code: issue.kind, detail: issue.msg });
  }
  const tables = extractTopLevelTables(html);
  let tableCount = 0;
  let wideTables = 0;
  let missingCaption = 0;
  let missingHeaders = 0;
  let unscopedHeaders = 0;
  let unevenTables = 0;
  let emptyThCount = 0;
  let mostlyEmptyTables = 0;
  let suspectedLayoutTables = 0;
  let genericColHeaderTables = 0;
  let complexHeaderTablesMissingIds = 0;
  let m;
  for (const { attrs: tblAttrs, body } of tables) {
    if (/\brole\s*=\s*(?:"(?:presentation|none)"|'(?:presentation|none)')/i.test(tblAttrs)) continue;
    tableCount += 1;
    if (!/<caption\b/i.test(body)) missingCaption += 1;
    const hasTh = /<th\b/i.test(body);
    if (!hasTh) missingHeaders += 1;
    const referencedHeaderIds = new Set();
    const hdrAttrRe = /\bheaders\s*=\s*(?:"([^"]*)"|'([^']*)')/gi;
    let hdrM;
    while ((hdrM = hdrAttrRe.exec(body)) !== null) {
      const vals = (hdrM[1] !== undefined ? hdrM[1] : hdrM[2] || '').trim();
      if (vals) {
        for (const tok of vals.split(/\s+/)) {
          if (tok) referencedHeaderIds.add(tok);
        }
      }
    }
    const thOpens = body.match(/<th\b[^>]*>/gi) || [];
    for (const thTag of thOpens) {
      if (/\b(?:scope|headers)\s*=/i.test(thTag)) continue;
      const thIdM = /\bid\s*=\s*(?:"([^"]*)"|'([^']*)')/i.exec(thTag);
      const thId = thIdM ? (thIdM[1] !== undefined ? thIdM[1] : thIdM[2] || '').trim() : '';
      if (thId && referencedHeaderIds.has(thId)) continue;
      unscopedHeaders += 1;
    }
    // Complex multi-row spanned-header tables (e.g. <thead> with >=2 <tr> and colspan/rowspan > 1) need headers/id bindings
    const theadM = /<thead\b[^>]*>([\s\S]*?)<\/thead>/i.exec(body);
    const theadRows = theadM ? (theadM[1].match(/<tr\b[^>]*>[\s\S]*?<\/tr>/gi) || []) : [];
    const hasMultiRowSpannedThead = theadRows.length >= 2 && /\b(?:colspan|rowspan)\s*=\s*(?:"[2-9]\d*"|'[2-9]\d*'|[2-9]\d*)/i.test(theadM[1]);
    if (hasMultiRowSpannedThead) {
      const hasThIds = /<th\b[^>]*\bid\s*=\s*(?:"[^"]*\S[^"]*"|'[^']*\S[^']*')/i.test(theadM[1]);
      const hasCellHeaders = /<(?:td|th)\b[^>]*\bheaders\s*=\s*(?:"[^"]*\S[^"]*"|'[^']*\S[^']*')/i.test(body);
      if (!hasThIds || !hasCellHeaders) complexHeaderTablesMissingIds += 1;
    }
    const rows = body.match(/<tr\b[^>]*>[\s\S]*?<\/tr>/gi) || [];
    if (rows.length > 0) {
      const effectiveCols = computeTableRowEffectiveColumnCounts(rows);
      const firstCols = effectiveCols[0] || 0;
      if (firstCols >= 7) wideTables += 1;
      let hasUneven = false;
      for (let i = 1; i < effectiveCols.length; i += 1) {
        const c = effectiveCols[i];
        if (c > 0 && c !== firstCols) {
          hasUneven = true;
          break;
        }
      }
      if (hasUneven) unevenTables += 1;

      // Empty non-corner <th> cells, synthetic "Column N" ghost headers, and sparse/mostly-empty <td> grids
      let totalTd = 0;
      let emptyTd = 0;
      let syntheticColTh = 0;
      for (let rIdx = 0; rIdx < rows.length; rIdx += 1) {
        const cellRe = /<(th|td)\b([^>]*)>([\s\S]*?)<\/\1>/gi;
        let cm;
        let cIdx = 0;
        while ((cm = cellRe.exec(rows[rIdx])) !== null) {
          const cTag = cm[1].toLowerCase();
          const cAttrs = cm[2] || '';
          const cInner = cm[3] || '';
          const cText = stripTags(cInner);
          const hasVisualOrAria = /\b(?:aria-label|aria-labelledby)\s*=\s*(?:"[^"]*\S[^"]*"|'[^']*\S[^']*')/i.test(cAttrs)
            || /<(?:img\b[^>]*\balt\s*=\s*(?:"[^"]*\S[^"]*"|'[^']*\S[^']*')|input\b|select\b|textarea\b|button\b|math\b)/i.test(cInner);
          if (cTag === 'th') {
            if (!cText && !hasVisualOrAria && !(rIdx === 0 && cIdx === 0)) emptyThCount += 1;
            else if (/^column\s*\d+$/i.test(cText)) syntheticColTh += 1;
          } else {
            totalTd += 1;
            if (!cText && !hasVisualOrAria) emptyTd += 1;
          }
          cIdx += 1;
        }
      }
      if (syntheticColTh >= 2) genericColHeaderTables += 1;
      if (totalTd >= 10 && (emptyTd / totalTd) > 0.55) mostlyEmptyTables += 1;
      if (!hasTh && (rows.length <= 1 || firstCols <= 1 || /<h[1-6]\b/i.test(body))) {
        suspectedLayoutTables += 1;
      }
    }
  }
  if (missingHeaders > 0) {
    findings.push({ severity: 'fail', code: 'table-missing-th', detail: `${missingHeaders} of ${tableCount} table(s) have no <th> header cells (screen readers cannot announce column/row context).` });
  }
  if (genericColHeaderTables > 0) {
    findings.push({ severity: 'warn', code: 'table-generic-column-headers', detail: `${genericColHeaderTables} table(s) use synthetic placeholder headers ("Column 2", "Column 3", ...); check for ghost spacer columns or shifted headers.` });
  }
  if (suspectedLayoutTables > 0) {
    findings.push({ severity: 'warn', code: 'suspected-layout-table', detail: `${suspectedLayoutTables} headerless table(s) look like layout tables (1 row/column or containing headings); replace with semantic CSS layout or mark role="presentation".` });
  }
  if (emptyThCount > 0) {
    findings.push({ severity: 'warn', code: 'table-empty-th', detail: `${emptyThCount} non-corner <th> header cell(s) are empty; provide header text or convert non-header cells to <td>.` });
  }
  if (mostlyEmptyTables > 0) {
    findings.push({ severity: 'warn', code: 'table-mostly-empty-cells', detail: `${mostlyEmptyTables} table(s) have >55% empty <td> cells; verify against source for fragmented layout/chart extraction.` });
  }
  if (unscopedHeaders > 0) {
    findings.push({ severity: 'warn', code: 'table-th-missing-scope', detail: `${unscopedHeaders} <th> cell(s) lack explicit scope or headers attributes (recommended for PAC 2024 Matterhorn 15-003 and complex NVDA/JAWS navigation).` });
  }
  if (complexHeaderTablesMissingIds > 0) {
    findings.push({ severity: 'warn', code: 'table-complex-headers-missing-id-bindings', detail: `${complexHeaderTablesMissingIds} multi-row spanned-header table(s) lack explicit <th id="..."> and cell headers="..." associations (WCAG 1.3.1 / PDF/UA Matterhorn 15-003).` });
  }
  if (unevenTables > 0) {
    findings.push({ severity: 'warn', code: 'table-uneven-column-count', detail: `${unevenTables} table(s) have rows whose column count differs from the header row — verify NVDA/JAWS column announcements.` });
  }
  if (missingCaption > 0) {
    findings.push({ severity: 'warn', code: 'table-missing-caption', detail: `${missingCaption} of ${tableCount} table(s) lack a <caption> describing the table's purpose.` });
  }
  if (wideTables > 0) {
    findings.push({ severity: 'warn', code: 'wide-table-cognitive-load', detail: `${wideTables} table(s) have 7+ columns; verify NVDA/JAWS/VoiceOver cell-header announcements.` });
  }

  // Link audit: bare URLs, generic labels, duplicate text -> different destinations, broken #anchors & skip links, duplicate IDs
  // Strip inner text of <script>/<style>/<code>/<pre> before scanning element id="..." so escaped XML/HTML samples never false-positive
  const htmlForIdScan = String(html || '').replace(/(<(?:script|style|code|pre)\b[^>]*>)[\s\S]*?(<\/(?:script|style|code|pre)\s*>)/gi, '$1$2');
  const idCounts = new Map();
  const tagOpenRe = /<[a-z][a-z0-9:-]*\b([^>]*)>/gi;
  let tagM;
  while ((tagM = tagOpenRe.exec(htmlForIdScan)) !== null) {
    const idAttrM = /\bid\s*=\s*(?:"([^"]+)"|'([^']+)')/i.exec(tagM[1] || '');
    if (idAttrM) {
      const val = (idAttrM[1] || idAttrM[2] || '').trim();
      if (val) idCounts.set(val, (idCounts.get(val) || 0) + 1);
    }
  }
  const duplicateIds = Array.from(idCounts.entries()).filter(([, c]) => c > 1).map(([id]) => id);
  if (duplicateIds.length > 0) {
    findings.push({ severity: 'fail', code: 'duplicate-element-id', detail: `${duplicateIds.length} duplicate id attribute(s) found (${duplicateIds.slice(0, 5).join(', ')}), which break ARIA/label/table-header associations.` });
  }

  const aRe = /<a\b([^>]*)>([\s\S]*?)<\/a>/gi;
  let totalLinks = 0;
  let emptyLinks = 0;
  let bareUrlLinks = 0;
  let genericLinks = 0;
  let hasValidSkipLink = false;
  const brokenSkipTargets = [];
  const brokenAnchors = [];
  const linkTargetsByText = new Map();
  while ((m = aRe.exec(html)) !== null) {
    totalLinks += 1;
    const attrs = m[1] || '';
    const inner = m[2] || '';
    const hrefM = /\bhref\s*=\s*(?:"([^"]*)"|'([^']*)')/i.exec(attrs);
    const href = (hrefM ? (hrefM[1] !== undefined ? hrefM[1] : hrefM[2]) : '').trim();
    const txt = stripTags(inner);
    const isSkipLink = /\bclass\s*=\s*(?:"[^"]*\bskip-link\b[^"]*"|'[^']*\bskip-link\b[^']*')/i.test(attrs) || /^skip\s+to\b/i.test(txt);
    if (href && !txt) {
      const hasAccName = /\b(?:aria-label|aria-labelledby|title)\s*=\s*(?:"[^"]*\S[^"]*"|'[^']*\S[^']*')/i.test(attrs)
        || /<img\b[^>]*\balt\s*=\s*(?:"[^"]*\S[^"]*"|'[^']*\S[^']*')/i.test(inner)
        || /<svg\b[^>]*\baria-label\s*=\s*(?:"[^"]*\S[^"]*"|'[^']*\S[^']*')/i.test(inner)
        || /<svg\b[\s\S]*?<title\b[^>]*>[^<]*\S[^<]*<\/title>/i.test(inner);
      if (!hasAccName) emptyLinks += 1;
    }
    if (BARE_URL_LINK_RE.test(txt)) bareUrlLinks += 1;
    else if (/^(?:click here|here|link|more|read more|download)$/i.test(txt)) genericLinks += 1;
    if (href.startsWith('#') && href.length > 1) {
      let targetId = href.slice(1);
      try { targetId = decodeURIComponent(targetId); } catch (_) {}
      if (!idCounts.has(targetId)) {
        if (!brokenAnchors.includes(targetId)) brokenAnchors.push(targetId);
        if (isSkipLink && !brokenSkipTargets.includes(targetId)) brokenSkipTargets.push(targetId);
      } else if (isSkipLink) {
        hasValidSkipLink = true;
      }
    } else if (txt && href) {
      const key = txt.toLowerCase();
      if (!linkTargetsByText.has(key)) linkTargetsByText.set(key, new Set());
      linkTargetsByText.get(key).add(href);
    }
  }
  if (emptyLinks > 0) {
    findings.push({ severity: 'fail', code: 'empty-link', detail: `${emptyLinks} link(s) have no visible text, aria-label, title, or nested image alt text (WCAG 2.4.4 / 4.1.2).` });
  }
  if (brokenSkipTargets.length > 0) {
    findings.push({ severity: 'fail', code: 'broken-skip-link', detail: `Skip link points to missing id target: #${brokenSkipTargets.join(', #')} (WCAG 2.4.1).` });
  }
  if (brokenAnchors.length > 0) {
    findings.push({ severity: 'fail', code: 'broken-internal-anchor', detail: `${brokenAnchors.length} internal anchor link(s) point to missing id target(s): #${brokenAnchors.slice(0, 5).join(', #')}.` });
  }
  // WCAG 2.4.1 Bypass Blocks: warn when a full document has <header> or <nav> preceding <main> without a skip link
  const mainOpenIdx = html.search(/<main\b/i);
  const bodyOpenIdx = html.search(/<body\b/i);
  if (bodyOpenIdx >= 0 && mainOpenIdx > bodyOpenIdx && !hasValidSkipLink && brokenSkipTargets.length === 0) {
    const beforeMain = stripAlloChromeBlocks(html.slice(bodyOpenIdx, mainOpenIdx));
    if (/<(?:header|nav)\b/i.test(beforeMain)) {
      findings.push({
        severity: 'warn',
        code: 'missing-skip-link',
        detail: 'Document has <header>/<nav> content preceding <main> without a skip-to-main-content link (WCAG 2.4.1).',
      });
    }
  }
  let duplicateAmbiguousLinks = 0;
  for (const [, hrefs] of linkTargetsByText.entries()) {
    if (hrefs.size > 1) duplicateAmbiguousLinks += 1;
  }
  if (bareUrlLinks > 0) {
    findings.push({ severity: 'warn', code: 'bare-url-link-text', detail: `${bareUrlLinks} link(s) use raw URLs as visible link text; replace with descriptive link labels where practical.` });
  }
  if (genericLinks > 0) {
    findings.push({ severity: 'warn', code: 'generic-link-text', detail: `${genericLinks} link(s) use generic labels ("click here" / "more") that lose meaning in screen-reader link lists.` });
  }
  if (duplicateAmbiguousLinks > 0) {
    findings.push({ severity: 'warn', code: 'duplicate-ambiguous-link-text', detail: `${duplicateAmbiguousLinks} link label(s) are reused for different destination URLs (WCAG 2.4.4).` });
  }

  // Form control accessible-name audit (WCAG 1.3.1 / 3.3.2 / 4.1.2)
  const labelForIds = new Set();
  const danglingLabelForIds = [];
  const labelForRe = /<label\b[^>]*\bfor\s*=\s*(?:"([^"]+)"|'([^']+)')/gi;
  let lfM;
  while ((lfM = labelForRe.exec(html)) !== null) {
    const target = (lfM[1] || lfM[2] || '').trim();
    if (target) {
      labelForIds.add(target);
      if (!idCounts.has(target) && !danglingLabelForIds.includes(target)) {
        danglingLabelForIds.push(target);
      }
    }
  }
  if (danglingLabelForIds.length > 0) {
    findings.push({
      severity: 'fail',
      code: 'dangling-label-for',
      detail: `${danglingLabelForIds.length} <label for="..."> attribute(s) point to missing id target(s): ${danglingLabelForIds.slice(0, 5).join(', ')} (WCAG 1.3.1 / 4.1.2).`,
    });
  }
  // Only exempt controls inside a wrapping <label> when that <label> actually has non-empty accessible text!
  const htmlWithoutNamedWrappingLabels = String(html || '').replace(/<label\b([^>]*)>([\s\S]*?)<\/label>/gi, (whole, lAttrs, lInner) => {
    const labelOnly = String(lInner || '')
      .replace(/<(?:select|textarea)\b[\s\S]*?<\/(?:select|textarea)>/gi, ' ')
      .replace(/<input\b[^>]*>/gi, ' ');
    const labelText = stripTags(labelOnly);
    const hasInnerAlt = /<img\b[^>]*\balt\s*=\s*(?:"[^"]*\S[^"]*"|'[^']*\S[^']*')/i.test(labelOnly)
      || /\baria-label\s*=\s*(?:"[^"]*\S[^"]*"|'[^']*\S[^']*')/i.test(lAttrs || '');
    return (labelText || hasInnerAlt) ? ' ' : lInner;
  });
  const controlRe = /<(input|select|textarea)\b([^>]*)>/gi;
  let unlabeledFormControls = 0;
  let fcM;
  while ((fcM = controlRe.exec(htmlWithoutNamedWrappingLabels)) !== null) {
    const tagName = fcM[1].toLowerCase();
    const attrs = fcM[2] || '';
    if (tagName === 'input') {
      const typeM = /\btype\s*=\s*(?:"([^"]+)"|'([^']+)'|([^\s>]+))/i.exec(attrs);
      const t = (typeM ? (typeM[1] || typeM[2] || typeM[3] || '') : 'text').toLowerCase();
      if (/^(?:hidden|submit|button|reset|image)$/.test(t)) continue;
    }
    const hasAria = /\baria-label\s*=\s*(?:"[^"]*\S[^"]*"|'[^']*\S[^']*')/i.test(attrs)
      || /\baria-labelledby\s*=\s*(?:"[^"]*\S[^"]*"|'[^']*\S[^']*')/i.test(attrs)
      || /\btitle\s*=\s*(?:"[^"]*\S[^"]*"|'[^']*\S[^']*')/i.test(attrs);
    const idAttrM = /\bid\s*=\s*(?:"([^"]+)"|'([^']+)')/i.exec(attrs);
    const controlId = (idAttrM ? (idAttrM[1] || idAttrM[2] || '') : '').trim();
    if (!hasAria && (!controlId || !labelForIds.has(controlId))) {
      unlabeledFormControls += 1;
    }
  }
  const totalInteractiveControls = (stripAlloChromeBlocks(html).match(/<(?:input\b(?![^>]*\btype\s*=\s*(?:"(?:hidden|submit|button|reset|image)"|'(?:hidden|submit|button|reset|image)'|(?:hidden|submit|button|reset|image)\b))|select\b|textarea\b)/gi) || []).length;
  const origAcroFields = Number.isSafeInteger(o.origAcroFormFields) ? o.origAcroFormFields : (Number.isSafeInteger(o.sourceAcroFormFieldCount) ? o.sourceAcroFormFieldCount : 0);
  const remPdfWidgets = Number.isSafeInteger(o.remPdfWidgets) ? o.remPdfWidgets : 0;
  const asciiCheckboxCount = (stripTags(stripAlloChromeBlocks(html)).match(/\[\s\]/g) || []).length;
  const staticUncheckedCells = (stripAlloChromeBlocks(html).match(/<td\b[^>]*>\s*unchecked\s*<\/td>/gi) || []).length;
  if (origAcroFields > 0 && totalInteractiveControls === 0 && remPdfWidgets === 0) {
    findings.push({
      severity: 'fail',
      code: 'flattened-fillable-form',
      detail: `Original PDF contained ${origAcroFields} fillable AcroForm field(s), but remediated HTML has 0 interactive form controls and remediated PDF has 0 widgets (fillable form was flattened).`,
    });
  } else if (totalInteractiveControls === 0 && (asciiCheckboxCount >= 4 || staticUncheckedCells >= 6)) {
    findings.push({
      severity: 'warn',
      code: 'flattened-fillable-form',
      detail: `Document has 0 interactive form controls alongside ${asciiCheckboxCount} literal "[ ]" checkbox(es) and ${staticUncheckedCells} static "Unchecked" cell(s); verify whether a fillable form was flattened.`,
    });
  }

  if (unlabeledFormControls > 0) {
    findings.push({
      severity: 'fail',
      code: 'form-control-missing-label',
      detail: `${unlabeledFormControls} interactive form control(s) lack an associated non-empty <label>, aria-label, aria-labelledby, or title (WCAG 1.3.1 / 4.1.2).`,
    });
  }

  // Unlinked plain-text phone numbers outside <a> tags
  const htmlNoLinks = stripAlloChromeBlocks(html).replace(/<a\b[^>]*>[\s\S]*?<\/a>/gi, ' ');
  const plainNoLinks = stripTags(htmlNoLinks);
  const unlinkedPhones = Array.from(new Set(plainNoLinks.match(PHONE_RE) || []));
  if (unlinkedPhones.length > 0) {
    findings.push({ severity: 'warn', code: 'unlinked-phone-number', detail: `${unlinkedPhones.length} plain-text phone number(s) not wrapped in tel: links (sample: ${unlinkedPhones.slice(0, 3).join(', ')}).` });
  }

  // Unexplained K-12 acronyms on family-facing English docs
  const fullPlain = stripTags(stripAlloChromeBlocks(html));
  const unexplainedAcronyms = [];
  for (const acr of DISTRICT_ACRONYMS) {
    const usedRe = new RegExp(`\\b${acr}\\b`);
    const definedRe = new RegExp(`\\(${acr}\\)|${acr}\\s*\\(`);
    if (usedRe.test(fullPlain) && !definedRe.test(fullPlain)) {
      unexplainedAcronyms.push(acr);
    }
  }
  if (unexplainedAcronyms.length >= 3) {
    findings.push({ severity: 'info', code: 'unexplained-district-acronyms', detail: `Acronyms used without parenthetical expansion: ${unexplainedAcronyms.slice(0, 6).join(', ')}. Consider expanding on first use for families.` });
  }

  // Landmark & ARIA structural hygiene (WCAG 1.3.1 / 2.4.1 / 4.1.2)
  const hasBodyTag = /<body\b/i.test(html);
  const hasMainLandmark = /<main\b/i.test(html) || /\brole\s*=\s*(?:"main"|'main')/i.test(html);
  if (hasBodyTag && !hasMainLandmark) {
    findings.push({
      severity: 'warn',
      code: 'missing-main-landmark',
      detail: 'Full HTML document lacks a <main> landmark (or role="main") for screen-reader landmark navigation (WCAG 1.3.1 / 2.4.1).',
    });
  }
  const navOpens = html.match(/<nav\b[^>]*>/gi) || [];
  let unlabelledNavs = 0;
  if (navOpens.length >= 2) {
    for (const navTag of navOpens) {
      if (!/\b(?:aria-label|aria-labelledby)\s*=\s*(?:"[^"]*\S[^"]*"|'[^']*\S[^']*')/i.test(navTag)) {
        unlabelledNavs += 1;
      }
    }
    if (unlabelledNavs >= 2) {
      findings.push({
        severity: 'warn',
        code: 'unlabelled-duplicate-nav-landmark',
        detail: `${unlabelledNavs} of ${navOpens.length} <nav> landmarks lack aria-label or aria-labelledby; distinguish multiple navigation regions for screen readers.`,
      });
    }
  }
  const danglingAriaIds = [];
  const ariaRefRe = /\baria-(?:labelledby|describedby)\s*=\s*(?:"([^"]+)"|'([^']+)')/gi;
  let arM;
  while ((arM = ariaRefRe.exec(html)) !== null) {
    const tokens = String(arM[1] || arM[2] || '').trim().split(/\s+/).filter(Boolean);
    for (const tok of tokens) {
      if (!idCounts.has(tok) && !danglingAriaIds.includes(tok)) danglingAriaIds.push(tok);
    }
  }
  if (danglingAriaIds.length > 0) {
    findings.push({
      severity: 'fail',
      code: 'dangling-aria-idref',
      detail: `${danglingAriaIds.length} aria-labelledby/aria-describedby reference(s) point to missing id target(s): ${danglingAriaIds.slice(0, 5).join(', ')} (WCAG 1.3.1 / 4.1.2).`,
    });
  }
  let nestedInteractiveControls = 0;
  const aInnerRe = /<a\b[^>]*>([\s\S]*?)<\/a>/gi;
  let aiM;
  while ((aiM = aInnerRe.exec(html)) !== null) {
    if (/<(?:button|select|textarea|input\b(?![^>]*type\s*=\s*["']?hidden))/i.test(aiM[1])) {
      nestedInteractiveControls += 1;
    }
  }
  const btnInnerRe = /<button\b[^>]*>([\s\S]*?)<\/button>/gi;
  let biM;
  while ((biM = btnInnerRe.exec(html)) !== null) {
    if (/<(?:a\b[^>]*\bhref\s*=|button\b|select\b|textarea\b|input\b(?![^>]*type\s*=\s*["']?hidden))/i.test(biM[1])) {
      nestedInteractiveControls += 1;
    }
  }
  if (nestedInteractiveControls > 0) {
    findings.push({
      severity: 'fail',
      code: 'nested-interactive-control',
      detail: `${nestedInteractiveControls} interactive control(s) are nested inside another <a> or <button>, which breaks keyboard and screen-reader activation (WCAG 4.1.2).`,
    });
  }

  // MathML accessibility, Temml/KaTeX/MathJax render errors, spoken ParseError leaks, trivial math & raw LaTeX
  const mathRenderErrorMatches = html.match(/<(?:merror\b|span\b[^>]*\bclass\s*=\s*(?:"[^"]*\b(?:temml-error|katex-error|mjx-merror)\b[^"]*"|'[^']*\b(?:temml-error|katex-error|mjx-merror)\b[^']*'))/gi) || [];
  const mathRenderErrors = mathRenderErrorMatches.length;
  if (mathRenderErrors > 0) {
    findings.push({
      severity: 'fail',
      code: 'math-render-error',
      detail: `${mathRenderErrors} broken math rendering error element(s) (.temml-error / .katex-error / <merror>) found; broken LaTeX equations must be fixed before distribution.`,
    });
  }
  // Inspect [role="math"] wrappers for spoken parse errors or raw LaTeX leaks (even when <math> was replaced by .temml-error)
  const roleMathRe = /<([a-z][a-z0-9-]*)\b([^>]*\brole\s*=\s*(?:"math"|'math')[^>]*)>/gi;
  let rm;
  let mathSpeechErrorCount = 0;
  const mathSpeechErrorSamples = [];
  const roleMathSpans = [];
  while ((rm = roleMathRe.exec(html)) !== null) {
    const attrs = rm[2] || '';
    const ariaM = /\baria-label\s*=\s*(?:"([^"]*)"|'([^']*)')/i.exec(attrs);
    const spokenM = /\bdata-allo-spoken\s*=\s*(?:"([^"]*)"|'([^']*)')/i.exec(attrs);
    const latexM = /\bdata-allo-latex\s*=\s*(?:"([^"]*)"|'([^']*)')/i.exec(attrs);
    const ariaVal = ariaM ? (ariaM[1] !== undefined ? ariaM[1] : ariaM[2] || '') : '';
    const spokenVal = spokenM ? (spokenM[1] !== undefined ? spokenM[1] : spokenM[2] || '') : '';
    const latexVal = latexM ? (latexM[1] !== undefined ? latexM[1] : latexM[2] || '') : '';
    roleMathSpans.push({ index: rm.index, hasLabel: Boolean(ariaVal.trim() || spokenVal.trim()) });
    for (const candidate of [ariaVal, spokenVal]) {
      if (!candidate.trim()) continue;
      const probs = SpeechDryRun.auditSpokenMathLabel(candidate, latexVal);
      for (const pr of probs) {
        if (pr.severity === 'fail') {
          mathSpeechErrorCount += 1;
          if (mathSpeechErrorSamples.length < 3) mathSpeechErrorSamples.push(pr.detail);
        }
      }
    }
  }
  const mathRe = /<math\b([^>]*)>([\s\S]*?)<\/math>/gi;
  let mathElements = 0;
  let emptyMathCount = 0;
  let missingMathAltCount = 0;
  let trivialMathCount = 0;
  let mm;
  while ((mm = mathRe.exec(html)) !== null) {
    mathElements += 1;
    const mAttrs = mm[1] || '';
    const mInner = mm[2] || '';
    const mPlain = stripTags(mInner);
    if (!mPlain) {
      emptyMathCount += 1;
      continue;
    }
    if (isTrivialPlainNumberMathMl(mInner)) trivialMathCount += 1;
    const altAttrM = /\b(?:alttext|aria-label)\s*=\s*(?:"([^"]*)"|'([^']*)')/i.exec(mAttrs);
    const altTextVal = altAttrM ? (altAttrM[1] !== undefined ? altAttrM[1] : altAttrM[2] || '') : '';
    if (altTextVal.trim()) {
      const probs = SpeechDryRun.auditSpokenMathLabel(altTextVal);
      for (const pr of probs) {
        if (pr.severity === 'fail') {
          mathSpeechErrorCount += 1;
          if (mathSpeechErrorSamples.length < 3) mathSpeechErrorSamples.push(pr.detail);
        }
      }
    }
    const preceding = html.slice(Math.max(0, mm.index - 400), mm.index);
    const enclosedInNamedRoleMath = /<span\b[^>]*\brole\s*=\s*(?:"math"|'math')[^>]*\baria-label\s*=\s*(?:"[^"]*\S[^"]*"|'[^']*\S[^']*')[^>]*>\s*$/i.test(preceding);
    const hasAccessibleAttr = /\b(?:alttext|aria-label|aria-labelledby)\s*=\s*(?:"[^"]*\S[^"]*"|'[^']*\S[^']*')/i.test(mAttrs)
      || /<annotation\b/i.test(mInner)
      || enclosedInNamedRoleMath;
    if (!hasAccessibleAttr) missingMathAltCount += 1;
  }
  if (mathSpeechErrorCount > 0) {
    findings.push({
      severity: 'fail',
      code: 'math-parse-error-speech',
      detail: `${mathSpeechErrorCount} math spoken label(s) contain ParseError text or raw LaTeX leaks (${mathSpeechErrorSamples.join(' | ')}).`,
    });
  }
  if (emptyMathCount > 0 || missingMathAltCount > 0) {
    findings.push({
      severity: emptyMathCount > 0 ? 'fail' : 'warn',
      code: 'mathml-missing-accessible-fallback',
      detail: emptyMathCount > 0
        ? `${emptyMathCount} empty <math> element(s) found; provide valid MathML with alttext/aria-label.`
        : `${missingMathAltCount} of ${mathElements} <math> element(s) lack alttext, aria-label, or <annotation> spoken fallback.`,
    });
  }
  if (trivialMathCount > 0) {
    findings.push({
      severity: 'warn',
      code: 'trivial-plain-number-mathml',
      detail: `${trivialMathCount} of ${mathElements} <math> element(s) wrap a plain number or percentage without mathematical operators or variables; render plain prose numbers as normal text so STEM metrics and screen-reader phrasing stay clean.`,
    });
  }
  const proseWithoutCodeOrMath = stripAlloChromeBlocks(html)
    .replace(/<(?:math|code|pre|script|style|noscript|template)\b[\s\S]*?<\/(?:math|code|pre|script|style|noscript|template)\s*>/gi, ' ');
  // Check raw LaTeX per block so currency signs in separate table cells never merge into $$...$$
  const latexBlockRe = /<(?:p|li|td|th|dd|blockquote|figcaption|h[1-6]|div)\b[^>]*>([\s\S]*?)<\/(?:p|li|td|th|dd|blockquote|figcaption|h[1-6]|div)>/gi;
  let hasRawLatexInProse = false;
  let lbM;
  while ((lbM = latexBlockRe.exec(proseWithoutCodeOrMath)) !== null) {
    if (/<(?:p|li|td|th|tr|table)\b/i.test(lbM[1])) continue;
    const bPlain = stripTags(lbM[1]);
    if (!bPlain) continue;
    if (RAW_LATEX_CMD_RE.test(bPlain)) {
      hasRawLatexInProse = true;
      break;
    }
    const dolM = RAW_LATEX_DOLLAR_RE.exec(bPlain);
    if (dolM) {
      const inside = dolM[0].slice(2, -2).trim();
      // Require mathematical structure inside $$...$$ (not adjacent currency table cells)
      if (/[\\^_=+\-*/<>]|^[a-zA-Z]\s*\(/.test(inside) && !/\$\s*$/.test(inside)) {
        hasRawLatexInProse = true;
        break;
      }
    }
  }
  if (!hasRawLatexInProse && !/<(?:p|li|td|th|h[1-6]|div)\b/i.test(proseWithoutCodeOrMath)) {
    const plainFallback = stripTags(proseWithoutCodeOrMath);
    if (RAW_LATEX_CMD_RE.test(plainFallback) || RAW_LATEX_DOLLAR_RE.test(plainFallback)) {
      hasRawLatexInProse = true;
    }
  }
  if (hasRawLatexInProse) {
    findings.push({
      severity: 'warn',
      code: 'raw-latex-in-prose',
      detail: 'Unrendered raw LaTeX syntax (e.g., $$...$$ or \\frac{) appears in visible prose; convert to accessible MathML with spoken fallback.',
    });
  }

  return {
    pillar: 'screen_reader_and_tables',
    status: findings.some((f) => f.severity === 'fail') ? 'needs_fix' : (findings.some((f) => f.severity === 'warn') ? 'review' : 'pass'),
    metrics: {
      tableCount,
      wideTables,
      unevenTables,
      missingCaption,
      missingHeaders,
      unscopedHeaders,
      emptyThCount,
      mostlyEmptyTables,
      suspectedLayoutTables,
      genericColHeaderTables,
      complexHeaderTablesMissingIds,
      totalLinks,
      emptyLinks,
      bareUrlLinks,
      genericLinks,
      duplicateAmbiguousLinks,
      brokenAnchorCount: brokenAnchors.length,
      brokenSkipLinkCount: brokenSkipTargets.length,
      duplicateIdCount: duplicateIds.length,
      totalInteractiveControls,
      unlabeledFormControls,
      unlinkedPhoneCount: unlinkedPhones.length,
      unexplainedAcronymCount: unexplainedAcronyms.length,
      hasMainLandmark: !hasBodyTag || hasMainLandmark,
      unlabelledNavCount: unlabelledNavs,
      danglingAriaIdCount: danglingAriaIds.length,
      nestedInteractiveControls,
      mathElements,
      mathRenderErrors,
      mathSpeechErrorCount,
      trivialMathCount,
      hasRawLatexInProse,
    },
    findings,
  };
}

function auditMultilingualPillar(html, opts) {
  const o = opts || {};
  const hasHtmlTag = /<html\b/i.test(String(html || ''));
  const langMatch = /<html\b[^>]*\blang\s*=\s*(?:"([^"]*)"|'([^']*)')/i.exec(html);
  const declaredLang = langMatch ? String(langMatch[1] !== undefined ? langMatch[1] : langMatch[2] || '').trim() : '';
  const missingHtmlLang = hasHtmlTag && !o.lang && !/^[a-z]{2,3}(?:-[a-z0-9]{2,8})*$/i.test(declaredLang);
  const lang = (o.lang || declaredLang || 'en').toLowerCase().split(/[-_]/)[0];
  const docOnlyHtml = stripAlloChromeBlocks(html);
  const plainBody = stripTags(docOnlyHtml);
  const langMismatch = !missingHtmlLang ? detectDeclaredLangMismatch(plainBody, lang) : null;
  if (lang === 'en') {
    const baseFindings = missingHtmlLang
      ? [{ severity: 'fail', code: 'missing-html-lang', detail: 'Full HTML document <html> element is missing a valid BCP-47 lang attribute (WCAG 3.1.1).' }]
      : [];
    if (langMismatch) baseFindings.push(langMismatch);
    // Even in English-root multilingual flyers (e.g., 8-language K-12 notices), catch substantial
    // inline Arabic/Hebrew blocks that lack dir="rtl" so RTL reading order is not silently corrupted.
    const plain = plainBody;
    const rtlMatches = plain.match(/[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\u0590-\u05FF]/g) || [];
    const hasRtlDir = /\bdir\s*=\s*(?:"rtl"|'rtl')/i.test(docOnlyHtml);
    if (rtlMatches.length >= 12 && !hasRtlDir) {
      baseFindings.push({
        severity: 'warn',
        code: 'unmarked-inline-rtl-segment',
        detail: `Document contains ${rtlMatches.length} Arabic/Hebrew character(s) without any dir="rtl" container; wrap RTL sections with lang and dir="rtl" and verify with a native reader.`,
      });
      return {
        pillar: 'multilingual_and_cultural',
        status: baseFindings.some((f) => f.severity === 'fail') ? 'needs_fix' : 'review',
        metrics: { lang: 'en', inlineRtlChars: rtlMatches.length, hasRtlDir: false, missingHtmlLang, langMismatch: Boolean(langMismatch) },
        findings: baseFindings,
        humanBilingualSignOffRequired: true,
      };
    }
    return {
      pillar: 'multilingual_and_cultural',
      status: baseFindings.some((f) => f.severity === 'fail') ? 'needs_fix' : (baseFindings.length ? 'review' : 'not_applicable'),
      metrics: { lang: 'en', inlineRtlChars: rtlMatches.length, hasRtlDir, missingHtmlLang, langMismatch: Boolean(langMismatch) },
      findings: baseFindings,
    };
  }
  const findings = [];
  if (langMismatch) findings.push(langMismatch);
  let fidelity = null;
  if (typeof o.sourceEnglishHtml === 'string' && o.sourceEnglishHtml.trim()) {
    fidelity = TranslationKit.checkTranslationAccuracy(o.sourceEnglishHtml, html, lang);
    for (const f of fidelity.findings || []) findings.push(f);
  }
  const info = TranslationKit.getLanguageInfo(lang);
  if (info && info.dir === 'rtl' && !/<html\b[^>]*\bdir\s*=\s*(?:"rtl"|'rtl')/i.test(html)) {
    findings.push({ severity: 'fail', code: 'missing-rtl-dir', detail: `RTL language "${lang}" is missing dir="rtl" on <html>.` });
  }
  return {
    pillar: 'multilingual_and_cultural',
    status: findings.some((f) => f.severity === 'fail') ? 'needs_fix' : 'review',
    metrics: { lang, reviewTier: info ? info.reviewTier : 'standard', fidelityStatus: fidelity ? fidelity.status : 'unchecked_no_source', langMismatch: Boolean(langMismatch) },
    findings,
    humanBilingualSignOffRequired: true,
  };
}

function runComprehensiveQaPass(html, opts) {
  const o = opts || {};
  const cleanHtml = scrubInertHtml(html);
  const p1 = auditAltTextPillar(cleanHtml);
  const p2 = auditReadingOrderPillar(cleanHtml, o);
  const p3 = auditScreenReaderAndTablesPillar(cleanHtml, o);
  const p4 = auditMultilingualPillar(cleanHtml, o);

  const pillars = [p1, p2, p3, p4];
  const allFindings = pillars.flatMap((p) => p.findings.map((f) => ({ pillar: p.pillar, ...f })));
  const failCount = allFindings.filter((f) => f.severity === 'fail').length;
  const warnCount = allFindings.filter((f) => f.severity === 'warn').length;

  const overallStatus = failCount > 0 ? 'needs_fix' : (warnCount > 0 ? 'ready_for_human_qa' : 'clean_for_human_qa');
  const ocrPreReview = OcrPreReview.analyzeOcrPreReview(cleanHtml, {
    lang: o.lang,
    tesseractTsv: o.tesseractTsv,
    tesseractTsvPath: o.tesseractTsvPath,
    pagePngs: o.pagePngs,
    minConf: o.ocrMinConf,
  });

  return {
    stage: 'stage_1_deterministic_4_pillar',
    overallStatus,
    failCount,
    warnCount,
    pillars: {
      visual_and_alt_text: p1,
      reading_order_and_flow: p2,
      screen_reader_and_tables: p3,
      multilingual_and_cultural: p4,
    },
    ocrPreReview,
    findings: allFindings,
    honestyScope: 'Advisory 4-pillar pre-screen covering alt-text descriptiveness, reading-order cues, screen-reader/table naturalness, and multilingual fidelity. Does not certify legal compliance or replace human assistive-technology testing and native-speaker review.',
  };
}

/**
 * Full 3-Stage Post-Remediation Comprehensive QA Orchestrator:
 *   Stage 1: Enhanced 4-Pillar Deterministic Pre-Screen (always runs)
 *   Stage 2: Live Chromium Accessibility Tree & Screen-Reader Speech Dry-Run (runs unless skipSpeechDryRun: true)
 *   Stage 3: Multimodal Rendered-PDF Vision QA (ON by default when visionQaCallback or precomputed aiVisualQa is present; opt-out via skipVisionQa: true)
 */
async function runFullThreeStageQa(opts) {
  const o = opts || {};
  const html = String(o.html || '');
  const stage1 = runComprehensiveQaPass(html, {
    lang: o.lang,
    sourceEnglishHtml: o.sourceEnglishHtml,
    sourceText: o.sourceText,
    origAcroFormFields: o.origAcroFormFields,
    sourceAcroFormFieldCount: o.sourceAcroFormFieldCount,
    remPdfWidgets: o.remPdfWidgets,
  });

  // Stage 2: Live Chromium AXTree & Speech Dry-Run
  let stage2 = { ran: false, reason: 'skipped' };
  if (o.skipSpeechDryRun !== true && html.trim()) {
    try {
      const dry = await SpeechDryRun.runAccessibilityTreeSpeechDryRun({
        html,
        pdfPath: o.pdfPath,
        pdfBase64: o.pdfBase64,
        assetsRoot: o.assetsRoot,
        signal: o.signal || null,
        browser: o.browser || null,
      });
      if (!dry || typeof dry !== 'object' || Array.isArray(dry)) {
        stage2 = { ran: false, reason: 'speech_dry_run_unavailable: malformed_result' };
      } else {
        const rawStage2Issues = Array.isArray(dry.findings)
          ? dry.findings
          : (Array.isArray(dry.issues) ? dry.issues : []);
        const stage2FailCount = (typeof dry.failCount === 'number' && Number.isFinite(dry.failCount) && dry.failCount >= 0)
          ? dry.failCount
          : rawStage2Issues.filter((i) => i && (i.severity === 'error' || i.severity === 'fail')).length;
        const stage2WarnCount = (typeof dry.warnCount === 'number' && Number.isFinite(dry.warnCount) && dry.warnCount >= 0)
          ? dry.warnCount
          : rawStage2Issues.filter((i) => i && i.severity === 'warn').length;
        stage2 = {
          ran: true,
          status: dry.status ? dry.status : 'completed',
          failCount: stage2FailCount,
          warnCount: stage2WarnCount,
          issueCount: rawStage2Issues.length,
          findingsTruncated: rawStage2Issues.length > 20,
          issues: rawStage2Issues.slice(0, 20),
          findings: rawStage2Issues.slice(0, 20),
          summary: dry.summary
            ? dry.summary
            : {
                axSummary: dry.axSummary,
                formSummary: dry.formSummary,
                mathSummary: dry.mathSummary,
                ...(dry.layoutSummary ? { layoutSummary: dry.layoutSummary } : {}),
                ...(dry.pdfStructSummary ? { pdfStructSummary: dry.pdfStructSummary } : {}),
              },
        };
      }
    } catch (err) {
      stage2 = { ran: false, reason: `speech_dry_run_unavailable: ${String((err && err.message) || err).slice(0, 120)}` };
    }
  }

  // Stage 3: Multimodal Rendered-PDF Vision QA (ON by default unless skipVisionQa === true)
  let stage3 = { ran: false, reason: 'no_vision_bridge_configured' };
  if (o.skipVisionQa === true) {
    stage3 = { ran: false, reason: 'opted_out_via_skipVisionQa' };
  } else if (o.aiVisualQa && typeof o.aiVisualQa === 'object') {
    stage3 = {
      ran: true,
      status: o.aiVisualQa.status || 'completed',
      pagesInspected: o.aiVisualQa.pagesInspected || 0,
      totalPdfPages: o.aiVisualQa.totalPdfPages || o.aiVisualQa.totalPages || 0,
      samplingStrategy: o.aiVisualQa.samplingStrategy || 'full',
      findings: Array.isArray(o.aiVisualQa.findings) ? o.aiVisualQa.findings : [],
    };
  } else if (typeof o.visionQaCallback === 'function') {
    try {
      const vOut = await o.visionQaCallback();
      stage3 = Object.assign({ ran: true }, vOut || {});
    } catch (err) {
      stage3 = { ran: false, reason: `vision_qa_error: ${String((err && err.message) || err).slice(0, 120)}` };
    }
  }

  // Stage 1B (PDF Tag-Tree PAC 2024 / Matterhorn Audit): deterministic offline check on PDF bytes when supplied.
  let pdfMatterhornAudit = null;
  try {
    let pdfBuf = null;
    if (Buffer.isBuffer(o.pdfBytes) || o.pdfBytes instanceof Uint8Array) pdfBuf = Buffer.from(o.pdfBytes);
    else if (typeof o.pdfBase64 === 'string' && o.pdfBase64.trim()) pdfBuf = Buffer.from(o.pdfBase64, 'base64');
    else if (typeof o.pdfPath === 'string' && o.pdfPath.trim() && fs.existsSync(o.pdfPath)) {
      const ls = fs.lstatSync(o.pdfPath);
      if (ls.isSymbolicLink() || !ls.isFile() || ls.size > 128 * 1024 * 1024) {
        throw new Error('PDF path rejected for Stage 1B audit (symlink, non-file, or exceeds 128 MiB).');
      }
      const fd = fs.openSync(o.pdfPath, fs.constants.O_RDONLY | (fs.constants.O_NOFOLLOW || 0));
      try {
        const st = fs.fstatSync(fd);
        if (!st.isFile() || st.size > 128 * 1024 * 1024) {
          throw new Error('PDF path rejected for Stage 1B audit (non-file or exceeds 128 MiB).');
        }
        pdfBuf = fs.readFileSync(fd);
      } finally {
        fs.closeSync(fd);
      }
    }
    if (pdfBuf && pdfBuf.length > 0) {
      pdfMatterhornAudit = PdfCore.inspectPdfTagTreeMatterhorn(pdfBuf);
    }
  } catch (err) {
    pdfMatterhornAudit = { ok: false, error: String((err && err.message) || err).slice(0, 160), failedChecks: 1, passedChecks: 0, totalChecks: 0, checkpoints: [] };
  }

  const stage2Errored = !stage2.ran && typeof stage2.reason === 'string' && stage2.reason.startsWith('speech_dry_run_unavailable');
  const stage3Errored = !stage3.ran && typeof stage3.reason === 'string' && stage3.reason.startsWith('vision_qa_error');
  const matterhornErrored = Boolean(pdfMatterhornAudit && pdfMatterhornAudit.ok === false && pdfMatterhornAudit.error);
  const incompleteStages = [
    ...(stage2Errored ? ['stage_2_axtree_speech_dry_run'] : []),
    ...(stage3Errored ? ['stage_3_multimodal_vision_qa'] : []),
    ...(matterhornErrored ? ['stage_1b_pdf_matterhorn_tag_tree'] : []),
  ];

  const stage3Findings = stage3.ran && Array.isArray(stage3.findings) ? stage3.findings : [];
  const stage3ExplicitFails = stage3Findings.filter((f) => {
    const sev = String((f && f.severity) || '').toLowerCase();
    return sev === 'error' || sev === 'fail' || sev === 'high' || sev === 'serious' || sev === 'critical';
  }).length;
  const stage3Fails = stage3ExplicitFails > 0
    ? stage3ExplicitFails
    : (stage3.ran && String(stage3.status || '').toLowerCase() === 'issues-found' ? 1 : 0);
  const stage3Warns = stage3Findings.filter((f) => {
    const sev = String((f && f.severity) || '').toLowerCase();
    return sev === 'warn' || sev === 'warning' || sev === 'medium' || sev === 'moderate' || sev === 'minor' || sev === 'low';
  }).length;

  const totalFails = stage1.failCount
    + (pdfMatterhornAudit ? Number(pdfMatterhornAudit.failedChecks || 0) : 0)
    + (stage2.ran ? Number(stage2.failCount || 0) : 0)
    + stage3Fails;
  const totalWarns = stage1.warnCount
    + (stage2.ran ? Number(stage2.warnCount || 0) : 0)
    + stage3Warns
    + incompleteStages.length;

  const overallStatus = totalFails > 0
    ? 'needs_fix'
    : (incompleteStages.length > 0 ? 'incomplete_needs_review' : (totalWarns > 0 ? 'ready_for_human_qa' : 'clean_for_human_qa'));

  return {
    overallStatus,
    ...(incompleteStages.length > 0 ? { incompleteStages } : {}),
    stagesCompleted: [
      'stage_1_deterministic_4_pillar',
      ...(pdfMatterhornAudit ? ['stage_1b_pdf_matterhorn_tag_tree'] : []),
      ...(stage2.ran ? ['stage_2_axtree_speech_dry_run'] : []),
      ...(stage3.ran ? ['stage_3_multimodal_vision_qa'] : []),
    ],
    visionQaRan: Boolean(stage3.ran),
    visionQaReason: stage3.ran ? 'completed' : stage3.reason,
    stage1,
    ...(pdfMatterhornAudit ? { pdfMatterhornAudit } : {}),
    stage2,
    stage3,
    honestyScope: stage1.honestyScope,
  };
}

module.exports = {
  runComprehensiveQaPass,
  runFullThreeStageQa,
  auditAltTextPillar,
  auditReadingOrderPillar,
  auditScreenReaderAndTablesPillar,
  auditMultilingualPillar,
  detectDeclaredLangMismatch,
  auditInlineContrastFindings,
  analyzeOcrPreReview: OcrPreReview.analyzeOcrPreReview,
};
