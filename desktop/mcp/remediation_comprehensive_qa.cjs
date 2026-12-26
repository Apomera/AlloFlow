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

const GENERIC_ALT_RE = /^(?:image|img|photo|picture|graphic|figure|chart|graph|map|diagram|table|screenshot|icon|banner|slide|page|untitled|dsc_?\d+|img_?\d+|\d+\.(?:png|jpe?g|gif|webp|svg))$/i;
const GENERIC_TITLE_RE = /^(?:document|untitled(?:\s+document)?|page|index|home|new\s+document|accessible\s+document)$/i;
const BARE_URL_LINK_RE = /^https?:\/\/\S{24,}$/i;
const LEFTOVER_PAGE_NUM_RE = /^(?:page\s+\d+(?:\s+of\s+\d+)?|\d+\s*\/\s*\d+|-\s*\d+\s*-)$/i;
const HYPHEN_SPLIT_RE = /\b[A-Za-zÀ-ÖØ-öø-ÿ]{3,}-\s+[a-zà-öø-ÿ]{3,}\b/;
const PHONE_RE = /(?:\(\d{3}\)\s*|\b\d{3}[-.])\d{3}[-.]\d{4}\b/g;
const DISTRICT_ACRONYMS = ['IEP', 'FAPE', 'LRE', 'ESSA', 'FERPA', 'IDEA', 'ELL', 'MLL', 'PBIS', 'MTSS', 'SBHC', 'CIP', 'CBA', 'MOU'];
const RAW_LATEX_PROSE_RE = /\$\$[^$]{2,160}\$\$|\\(?:frac|sqrt|sum|int|alpha|beta|theta|leq|geq|neq|times|cdot)\b/;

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
  const rgbM = /^rgb\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*\)$/.exec(s);
  if (rgbM) {
    const vals = [Number(rgbM[1]), Number(rgbM[2]), Number(rgbM[3])];
    if (vals.every((v) => v >= 0 && v <= 255)) return vals;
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
  const text = String(plainText || '');
  const latinChars = (text.match(/[A-Za-zÀ-ÖØ-öø-ÿ]/g) || []).length;
  const nonLatinCounts = {};
  let totalNonLatin = 0;
  for (const [code, spec] of Object.entries(NON_LATIN_LANG_SCRIPTS)) {
    const n = (text.match(spec.re) || []).length;
    nonLatinCounts[code] = n;
    if (code === 'ar' || code === 'he' || code === 'km' || code === 'zh' || code === 'ru' || code === 'el' || code === 'hi' || code === 'th') {
      totalNonLatin += n;
    }
  }
  const totalLetters = latinChars + totalNonLatin;
  if (totalLetters >= 40) {
    if (Object.prototype.hasOwnProperty.call(NON_LATIN_LANG_SCRIPTS, langCode)) {
      const expected = nonLatinCounts[langCode] || 0;
      const expectedRatio = expected / totalLetters;
      const latinRatio = latinChars / totalLetters;
      if (expectedRatio < 0.1 && latinRatio >= 0.75) {
        return {
          severity: 'fail',
          code: 'declared-lang-script-mismatch',
          detail: `Declared lang="${langCode}" (${NON_LATIN_LANG_SCRIPTS[langCode].label} script) contradicts body text (${Math.round(latinRatio * 100)}% Latin, ${Math.round(expectedRatio * 100)}% expected script). Correct <html lang> and PDF /Lang before distribution (WCAG 3.1.1).`,
        };
      }
    } else if (LATIN_ONLY_LANGS.has(langCode)) {
      const latinRatio = latinChars / totalLetters;
      const nonLatinRatio = totalNonLatin / totalLetters;
      if (latinRatio < 0.2 && nonLatinRatio >= 0.6) {
        return {
          severity: 'fail',
          code: 'declared-lang-script-mismatch',
          detail: `Declared Latin-script lang="${langCode}" contradicts body text (${Math.round(nonLatinRatio * 100)}% non-Latin script, ${Math.round(latinRatio * 100)}% Latin). Correct <html lang>, dir, and PDF /Lang before distribution (WCAG 3.1.1).`,
        };
      }
    }
  }
  // Conservative Latin-language prose mismatch check (e.g., English roadmap mis-tagged lang="id-ID" or lang="es")
  if (langCode !== 'en' && LATIN_ONLY_LANGS.has(langCode)) {
    const words = (text.toLowerCase().match(/\b[a-zà-öø-ÿ]{2,}\b/g) || []);
    if (words.length >= 30) {
      let enHits = 0;
      const targetSet = NON_EN_LATIN_STOPWORDS[langCode] || null;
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
          detail: `Declared lang="${langCode}" appears to mismatch English body prose (${enHits}/${words.length} = ${Math.round(enRatio * 100)}% English function words${targetSet ? `, ${targetHits} "${langCode}" matches` : ''}). Verify <html lang> and PDF /Lang (WCAG 3.1.1).`,
        };
      }
    }
  }
  return null;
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
  const matches = String(text || '').match(/(?:\$\d[\d,]*(?:\.\d+)?|\b\d{4}\b|\b\d{1,3}(?:,\d{3})+\b|\b\d+\.\d+%?)/g) || [];
  return Array.from(new Set(matches.map((m) => m.replace(/,/g, ''))));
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
    if (GENERIC_ALT_RE.test(alt) || /^(?:figure|image|photo|graphic|visual)\s*#?\s*\d+[.:]?$/i.test(alt) || /\.(?:png|jpe?g|gif|webp|svg|bmp)$/i.test(alt)) {
      findings.push({ severity: 'fail', code: 'generic-or-filename-alt', detail: `Non-descriptive alt text: "${alt.slice(0, 80)}"` });
    } else if (/^(?:image|picture|photo|graphic)\s+of\b/i.test(alt)) {
      findings.push({ severity: 'warn', code: 'redundant-alt-prefix', detail: `Alt text starts with a redundant prefix ("image of" / "photo of"): "${alt.slice(0, 80)}"` });
    } else if (/^(?:chart|graph|map|diagram|infographic)\b/i.test(alt) && alt.length < 45) {
      findings.push({ severity: 'warn', code: 'brief-complex-graphic-alt', detail: `Complex graphic alt text may omit key data/trends (${alt.length} chars): "${alt}"` });
    }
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
  const headingRe = /<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>/gi;
  let lastLevel = 0;
  let headingCount = 0;
  let h1Count = 0;
  let longAllCapsCount = 0;
  let m;
  while ((m = headingRe.exec(html)) !== null) {
    const lvl = Number(m[1]);
    const txt = stripTags(m[2]);
    headingCount += 1;
    if (lvl === 1) h1Count += 1;
    if (lastLevel > 0 && lvl > lastLevel + 1) {
      findings.push({ severity: 'fail', code: 'skipped-heading-level', detail: `Heading skipped from H${lastLevel} to H${lvl}: "${txt.slice(0, 60)}"` });
    }
    if (!txt) {
      findings.push({ severity: 'fail', code: 'empty-heading', detail: `Empty <h${lvl}> element found.` });
    } else if (txt.length >= 40 && /[A-Z]{4,}/.test(txt) && txt === txt.toUpperCase() && !/[a-z]/.test(txt)) {
      longAllCapsCount += 1;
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

  const pRe = /<p\b[^>]*>([\s\S]*?)<\/p>/gi;
  let totalParas = 0;
  let tinyFragCount = 0;
  let leftoverPageNums = 0;
  let hyphenSplits = 0;
  while ((m = pRe.exec(html)) !== null) {
    const txt = stripTags(m[1]);
    if (!txt) continue;
    totalParas += 1;
    if (LEFTOVER_PAGE_NUM_RE.test(txt)) leftoverPageNums += 1;
    if (HYPHEN_SPLIT_RE.test(txt)) hyphenSplits += 1;
    if (txt.length > 0 && txt.length < 28 && !/[.!?:"']$/.test(txt)) tinyFragCount += 1;
    if (txt.length >= 45 && /[A-Z]{6,}/.test(txt) && txt === txt.toUpperCase() && !/[a-z]/.test(txt)) longAllCapsCount += 1;
  }
  if (leftoverPageNums > 0) {
    findings.push({ severity: 'warn', code: 'leftover-page-numbers', detail: `${leftoverPageNums} paragraph(s) look like leftover running page numbers ("Page X of Y").` });
  }
  if (hyphenSplits >= 3) {
    findings.push({ severity: 'warn', code: 'hyphenated-line-breaks', detail: `${hyphenSplits} paragraph(s) contain mid-word hyphenation breaks ("word- split") that disrupt screen-reader pronunciation.` });
  }
  if (longAllCapsCount > 0) {
    findings.push({ severity: 'warn', code: 'long-all-caps-block', detail: `${longAllCapsCount} long ALL-CAPS heading/paragraph block(s) may be read letter-by-letter by some screen readers.` });
  }
  const tinyRatio = totalParas >= 12 ? tinyFragCount / totalParas : 0;
  if (tinyRatio > 0.45) {
    findings.push({ severity: 'warn', code: 'possible-multicolumn-fragmentation', detail: `${Math.round(tinyRatio * 100)}% of paragraphs (${tinyFragCount}/${totalParas}) are short unpunctuated fragments — verify multi-column reading order.` });
  }

  // Source-to-output number retention parity (when sourceText is supplied)
  let missingSourceNumbers = [];
  if (typeof o.sourceText === 'string' && o.sourceText.trim().length >= 80) {
    const srcNums = extractSignificantNumbers(o.sourceText);
    const outPlain = stripTags(html).replace(/,/g, '');
    missingSourceNumbers = srcNums.filter((n) => !outPlain.includes(n));
    if (missingSourceNumbers.length > 0) {
      findings.push({
        severity: missingSourceNumbers.length >= 3 ? 'fail' : 'warn',
        code: 'source-number-retention-loss',
        detail: `${missingSourceNumbers.length} significant number/year/dollar token(s) from source text were not found in remediated HTML (sample: ${missingSourceNumbers.slice(0, 5).join(', ')}).`,
      });
    }
  }

  return {
    pillar: 'reading_order_and_flow',
    status: findings.some((f) => f.severity === 'fail') ? 'needs_fix' : (findings.length ? 'review' : 'pass'),
    metrics: {
      headingCount,
      h1Count,
      totalParas,
      leftoverPageNums,
      hyphenSplits,
      longAllCapsCount,
      tinyFragPct: Math.round(tinyRatio * 100),
      missingSourceNumberCount: missingSourceNumbers.length,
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
  const bodies = [];
  const src = String(html || '');
  const tagRe = /<(\/?)table\b[^>]*>/gi;
  let depth = 0;
  let bodyStart = -1;
  let m;
  while ((m = tagRe.exec(src)) !== null) {
    const isClose = m[1] === '/';
    if (!isClose) {
      if (depth === 0) bodyStart = m.index + m[0].length;
      depth += 1;
    } else if (depth > 0) {
      depth -= 1;
      if (depth === 0 && bodyStart >= 0) {
        bodies.push(src.slice(bodyStart, m.index));
        bodyStart = -1;
      }
    }
  }
  return bodies;
}

function auditScreenReaderAndTablesPillar(html) {
  const findings = [];
  for (const issue of ImageReview.inspectLayout(html)) {
    findings.push({ severity: issue.caution ? 'warn' : 'fail', code: issue.kind, detail: issue.msg });
  }
  const tableBodies = extractTopLevelTables(html);
  let tableCount = 0;
  let wideTables = 0;
  let missingCaption = 0;
  let missingHeaders = 0;
  let unscopedHeaders = 0;
  let unevenTables = 0;
  let m;
  for (const body of tableBodies) {
    tableCount += 1;
    if (!/<caption\b/i.test(body)) missingCaption += 1;
    if (!/<th\b/i.test(body)) missingHeaders += 1;
    const thOpens = body.match(/<th\b[^>]*>/gi) || [];
    for (const thTag of thOpens) {
      if (!/\b(?:scope|headers)\s*=/i.test(thTag)) unscopedHeaders += 1;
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
    }
  }
  if (missingHeaders > 0) {
    findings.push({ severity: 'fail', code: 'table-missing-th', detail: `${missingHeaders} of ${tableCount} table(s) have no <th> header cells (screen readers cannot announce column/row context).` });
  }
  if (unscopedHeaders > 0) {
    findings.push({ severity: 'warn', code: 'table-th-missing-scope', detail: `${unscopedHeaders} <th> cell(s) lack explicit scope or headers attributes (recommended for PAC 2024 Matterhorn 15-003 and complex NVDA/JAWS navigation).` });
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

  // Link audit: bare URLs, generic labels, duplicate text -> different destinations, broken #anchors, duplicate IDs
  const idCounts = new Map();
  const idRe = /\bid\s*=\s*(?:"([^"]+)"|'([^']+)')/gi;
  let idM;
  while ((idM = idRe.exec(html)) !== null) {
    const val = (idM[1] || idM[2] || '').trim();
    if (val) idCounts.set(val, (idCounts.get(val) || 0) + 1);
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
  const brokenAnchors = [];
  const linkTargetsByText = new Map();
  while ((m = aRe.exec(html)) !== null) {
    totalLinks += 1;
    const attrs = m[1] || '';
    const inner = m[2] || '';
    const hrefM = /\bhref\s*=\s*(?:"([^"]*)"|'([^']*)')/i.exec(attrs);
    const href = (hrefM ? (hrefM[1] !== undefined ? hrefM[1] : hrefM[2]) : '').trim();
    const txt = stripTags(inner);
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
      if (!idCounts.has(targetId) && !brokenAnchors.includes(targetId)) {
        brokenAnchors.push(targetId);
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
  if (brokenAnchors.length > 0) {
    findings.push({ severity: 'fail', code: 'broken-internal-anchor', detail: `${brokenAnchors.length} internal anchor link(s) point to missing id target(s): #${brokenAnchors.slice(0, 5).join(', #')}.` });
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
  const htmlWithoutNestedLabelControls = String(html || '').replace(/<label\b[^>]*>[\s\S]*?<\/label>/gi, ' ');
  const controlRe = /<(input|select|textarea)\b([^>]*)>/gi;
  let unlabeledFormControls = 0;
  let fcM;
  while ((fcM = controlRe.exec(htmlWithoutNestedLabelControls)) !== null) {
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
  if (unlabeledFormControls > 0) {
    findings.push({
      severity: 'fail',
      code: 'form-control-missing-label',
      detail: `${unlabeledFormControls} interactive form control(s) lack an associated <label>, aria-label, aria-labelledby, or title (WCAG 1.3.1 / 4.1.2).`,
    });
  }

  // Unlinked plain-text phone numbers outside <a> tags
  const htmlNoLinks = String(html || '').replace(/<a\b[^>]*>[\s\S]*?<\/a>/gi, ' ');
  const plainNoLinks = stripTags(htmlNoLinks);
  const unlinkedPhones = Array.from(new Set(plainNoLinks.match(PHONE_RE) || []));
  if (unlinkedPhones.length > 0) {
    findings.push({ severity: 'warn', code: 'unlinked-phone-number', detail: `${unlinkedPhones.length} plain-text phone number(s) not wrapped in tel: links (sample: ${unlinkedPhones.slice(0, 3).join(', ')}).` });
  }

  // Unexplained K-12 acronyms on family-facing English docs
  const fullPlain = stripTags(html);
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

  // MathML accessibility & raw unrendered LaTeX leak check
  const mathRe = /<math\b([^>]*)>([\s\S]*?)<\/math>/gi;
  let mathElements = 0;
  let emptyMathCount = 0;
  let missingMathAltCount = 0;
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
    const hasAccessibleAttr = /\b(?:alttext|aria-label|aria-labelledby)\s*=\s*(?:"[^"]*\S[^"]*"|'[^']*\S[^']*')/i.test(mAttrs)
      || /<annotation\b/i.test(mInner);
    if (!hasAccessibleAttr) missingMathAltCount += 1;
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
  const proseWithoutCodeOrMath = String(html || '')
    .replace(/<(?:math|code|pre|script|style)\b[\s\S]*?<\/(?:math|code|pre|script|style)\s*>/gi, ' ');
  const plainForLatex = stripTags(proseWithoutCodeOrMath);
  const hasRawLatexInProse = RAW_LATEX_PROSE_RE.test(plainForLatex);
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
      totalLinks,
      emptyLinks,
      bareUrlLinks,
      genericLinks,
      duplicateAmbiguousLinks,
      brokenAnchorCount: brokenAnchors.length,
      duplicateIdCount: duplicateIds.length,
      unlabeledFormControls,
      unlinkedPhoneCount: unlinkedPhones.length,
      unexplainedAcronymCount: unexplainedAcronyms.length,
      hasMainLandmark: !hasBodyTag || hasMainLandmark,
      unlabelledNavCount: unlabelledNavs,
      danglingAriaIdCount: danglingAriaIds.length,
      nestedInteractiveControls,
      mathElements,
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
  const lang = (o.lang || declaredLang || 'en').toLowerCase().split('-')[0];
  const plainBody = stripTags(html);
  const langMismatch = !missingHtmlLang ? detectDeclaredLangMismatch(plainBody, lang) : null;
  if (lang === 'en') {
    const baseFindings = missingHtmlLang
      ? [{ severity: 'fail', code: 'missing-html-lang', detail: 'Full HTML document <html> element is missing a valid BCP-47 lang attribute (WCAG 3.1.1).' }]
      : [];
    if (langMismatch) baseFindings.push(langMismatch);
    // Even in English-root multilingual flyers (e.g., 8-language K-12 notices), catch substantial
    // inline Arabic/Hebrew blocks that lack dir="rtl" so RTL reading order is not silently corrupted.
    const plain = plainBody;
    const rtlMatches = plain.match(/[\u0600-\u06FF\u0590-\u05FF]/g) || [];
    const hasRtlDir = /\bdir\s*=\s*(?:"rtl"|'rtl')/i.test(String(html || ''));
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
  const p3 = auditScreenReaderAndTablesPillar(cleanHtml);
  const p4 = auditMultilingualPillar(cleanHtml, o);

  const pillars = [p1, p2, p3, p4];
  const allFindings = pillars.flatMap((p) => p.findings.map((f) => ({ pillar: p.pillar, ...f })));
  const failCount = allFindings.filter((f) => f.severity === 'fail').length;
  const warnCount = allFindings.filter((f) => f.severity === 'warn').length;

  const overallStatus = failCount > 0 ? 'needs_fix' : (warnCount > 0 ? 'ready_for_human_qa' : 'clean_for_human_qa');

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
      const rawStage2Issues = dry && Array.isArray(dry.findings)
        ? dry.findings
        : (dry && Array.isArray(dry.issues) ? dry.issues : []);
      const stage2FailCount = Number.isFinite(Number(dry && dry.failCount))
        ? Number(dry.failCount)
        : rawStage2Issues.filter((i) => i && (i.severity === 'error' || i.severity === 'fail')).length;
      const stage2WarnCount = Number.isFinite(Number(dry && dry.warnCount))
        ? Number(dry.warnCount)
        : rawStage2Issues.filter((i) => i && i.severity === 'warn').length;
      stage2 = {
        ran: true,
        status: dry && dry.status ? dry.status : 'completed',
        failCount: stage2FailCount,
        warnCount: stage2WarnCount,
        issueCount: rawStage2Issues.length,
        findingsTruncated: rawStage2Issues.length > 20,
        issues: rawStage2Issues.slice(0, 20),
        findings: rawStage2Issues.slice(0, 20),
        summary: dry && dry.summary
          ? dry.summary
          : (dry ? {
              axSummary: dry.axSummary,
              formSummary: dry.formSummary,
              mathSummary: dry.mathSummary,
              ...(dry.layoutSummary ? { layoutSummary: dry.layoutSummary } : {}),
              ...(dry.pdfStructSummary ? { pdfStructSummary: dry.pdfStructSummary } : {}),
            } : undefined),
      };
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

  const totalFails = stage1.failCount
    + (pdfMatterhornAudit ? Number(pdfMatterhornAudit.failedChecks || 0) : 0)
    + (stage2.ran ? Number(stage2.failCount || 0) : 0)
    + (stage3.ran && Array.isArray(stage3.findings) ? stage3.findings.filter((f) => f.severity === 'error' || f.severity === 'fail' || f.severity === 'high').length : 0);
  const totalWarns = stage1.warnCount
    + (stage2.ran ? Number(stage2.warnCount || 0) : 0)
    + (stage3.ran && Array.isArray(stage3.findings) ? stage3.findings.filter((f) => f.severity === 'warn' || f.severity === 'medium').length : 0)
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
};
