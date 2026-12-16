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
 *      with `<select>` dropdown + zero-JS `<details>` link fallback + matching PDF/UA-2
 *      download button (automatically hidden in `@media print` so printed PDFs stay clean).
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
]);

const RTL_LANG_RE = /^(?:ar|he|iw|fa|prs|ps|ur|yi|ku|dv|sd|ug)(?:-|$)/i;

function getLanguageInfo(code) {
  const norm = String(code || '').trim().toLowerCase();
  const base = norm.split('-')[0];
  const hit = PPS_MAJOR_LANGUAGES.find((l) => l.code === norm || l.code === base);
  if (hit) return { ...hit };
  return {
    code: norm || 'und',
    name: norm || 'Unknown',
    nativeName: norm || 'Unknown',
    dir: RTL_LANG_RE.test(norm) ? 'rtl' : 'ltr',
    script: RTL_LANG_RE.test(norm) ? 'arabic' : 'latin',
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

function stripNonVisibleHtml(html) {
  return String(html || '')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ')
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ')
    .replace(/<nav\b[^>]*data-allo-lang-switcher="1"[^>]*>[\s\S]*?<\/nav>/gi, ' ')
    .replace(/<p\b[^>]*data-allo-translation-note="true"[^>]*>[\s\S]*?<\/p>/gi, ' ')
    .replace(/<div\b[^>]*data-allo-translation-note="true"[^>]*>[\s\S]*?<\/div>/gi, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ');
}

function extractVisibleText(html) {
  const body = stripNonVisibleHtml(html);
  return body
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;|&#160;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

function extractCanonicalNumbers(text) {
  const norm = normalizeLocalizedDigits(text);
  // Extract numbers with optional decimals/commas/percent/currency (ignore standalone single digits inside prose noise if needed, keep >=2 digits or currency/percent)
  const raw = norm.match(/(?:\$\s*)?\d[\d,]*(?:\.\d+)?%?/g) || [];
  const counts = new Map();
  for (const tok of raw) {
    const clean = tok.replace(/\s+/g, '').replace(/,/g, '');
    if (!clean) continue;
    counts.set(clean, (counts.get(clean) || 0) + 1);
  }
  return counts;
}

function extractUrls(html) {
  const clean = stripNonVisibleHtml(html);
  const urls = new Set();
  const re = /\bhref\s*=\s*"((?:https?:\/\/|mailto:|tel:)[^"]+)"/gi;
  let m;
  while ((m = re.exec(clean)) !== null) {
    urls.add(m[1].trim());
  }
  return urls;
}

function extractEmails(text) {
  return new Set((String(text || '').match(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g) || []).map((e) => e.toLowerCase()));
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
  const langAttrM = /\blang="([^"]+)"/i.exec(htmlAttrs);
  const dirAttrM = /\bdir="([^"]+)"/i.exec(htmlAttrs);

  const expectedBase = lang.code.split('-')[0].toLowerCase();
  const actualLang = (langAttrM ? langAttrM[1] : '').trim().toLowerCase();
  if (!actualLang || (actualLang !== lang.code && actualLang.split('-')[0] !== expectedBase)) {
    add('fail', 'lang-attr-mismatch', `Expected <html lang="${lang.code}">, found "${actualLang || '(missing)'}".`);
  }
  if (lang.dir === 'rtl' && (!dirAttrM || dirAttrM[1].toLowerCase() !== 'rtl')) {
    add('fail', 'rtl-dir-missing', `RTL language "${lang.name}" requires dir="rtl" on <html>.`);
  }
  if (lang.dir === 'ltr' && dirAttrM && dirAttrM[1].toLowerCase() === 'rtl') {
    add('fail', 'ltr-dir-wrong', `LTR language "${lang.name}" must not declare dir="rtl".`);
  }
  if (lang.dir === 'rtl') {
    const styleBlocks = String(translatedHtml || '').match(/<style\b[^>]*>[\s\S]*?<\/style>/gi) || [];
    const physHits = [];
    for (const blk of styleBlocks) {
      if (/\b(?:border-left|padding-left|margin-left)\s*:/i.test(blk)) physHits.push('physical *-left CSS in RTL style');
    }
    if (physHits.length) {
      add('warn', 'rtl-physical-css', 'RTL document still contains physical *-left CSS rules; prefer logical border-inline-start / padding-inline-start.');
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
    } else if (lang.script === 'khmer') {
      const kmChars = (letters.match(/[\u1780-\u17FF\u19E0-\u19FF]/g) || []).length;
      scriptCoveragePct = Math.round((kmChars / letters.length) * 100);
      if (scriptCoveragePct < 45) {
        add('fail', 'target-script-low', `Khmer script coverage is only ${scriptCoveragePct}% of letters (expected >= 45%); check for untranslated English.`);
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
    // Allow currency token "$40" to match localized "40" (e.g. "٤٠ دولارًا" + "$40") across both keys
    const bare = tok.replace(/^\$/, '');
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
 * - Lists every available language in its OWN native script with proper `lang` & `hreflang`.
 * - Works BOTH with a compact `<select>` dropdown AND with a zero-JS `<details>` link menu.
 * - Automatically hidden in `@media print` so printed PDF/UA-2 outputs stay clean.
 * - For non-English drafts, shows a clear unsigned bilingual-review notice.
 */
function injectLanguageSwitcherBar(html, { currentLang = 'en', availableLangs = [], pdfHref = '', reviewBannerText = '' } = {}) {
  let out = String(html || '');
  // Strip any prior injected switcher so re-runs stay idempotent
  out = out.replace(/<style\b[^>]*data-allo-lang-switcher-css="1"[^>]*>[\s\S]*?<\/style>\s*/gi, '');
  out = out.replace(/<nav\b[^>]*data-allo-lang-switcher="1"[^>]*>[\s\S]*?<\/nav>\s*/gi, '');
  out = out.replace(/<div\b[^>]*data-allo-translation-note="true"[^>]*>[\s\S]*?<\/div>\s*/gi, '');

  const cur = getLanguageInfo(currentLang);
  const items = availableLangs.map((entry) => {
    const info = getLanguageInfo(entry.code);
    return {
      code: info.code,
      name: info.name,
      nativeName: entry.nativeName || info.nativeName,
      href: entry.href,
      dir: info.dir,
      reviewTier: info.reviewTier,
    };
  });

  const switcherCss = [
    '<style data-allo-lang-switcher-css="1">',
    '.allo-lang-switcher{background:#f8fafc;border:1px solid #cbd5e1;border-radius:8px;padding:0.65rem 0.9rem;margin:0 auto 1.15rem;max-width:960px;display:flex;flex-wrap:wrap;align-items:center;gap:0.65rem 1rem;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;font-size:0.9rem;color:#0f172a;direction:ltr;}',
    '.allo-lang-switcher label{font-weight:700;color:#0f172a;margin:0;}',
    '.allo-lang-switcher select{font-size:0.92rem;padding:0.35rem 0.6rem;border:1.5px solid #475569;border-radius:6px;background:#ffffff;color:#0f172a;font-weight:600;min-height:36px;}',
    '.allo-lang-switcher select:focus-visible,.allo-lang-switcher a:focus-visible,.allo-lang-switcher summary:focus-visible{outline:3px solid #1d4ed8;outline-offset:2px;}',
    '.allo-lang-pdf-btn{display:inline-flex;align-items:center;padding:0.4rem 0.8rem;border-radius:6px;background:#0f172a;color:#ffffff!important;text-decoration:none;font-weight:700;font-size:0.86rem;}',
    '.allo-lang-pdf-btn:hover{background:#1e293b;}',
    '.allo-lang-list{margin-inline-start:auto;}',
    '.allo-lang-list summary{cursor:pointer;font-weight:600;color:#1e3a8a;padding:0.2rem 0.35rem;}',
    '.allo-lang-list ul{list-style:none;margin:0.45rem 0 0;padding:0;display:flex;flex-wrap:wrap;gap:0.4rem;}',
    '.allo-lang-list a{display:inline-block;padding:0.22rem 0.55rem;border:1px solid #94a3b8;border-radius:5px;background:#ffffff;color:#0f172a;text-decoration:none;font-size:0.84rem;font-weight:600;}',
    '.allo-lang-list a[aria-current="page"]{background:#1e3a8a;color:#ffffff;border-color:#1e3a8a;}',
    '.allo-translation-draft-banner{max-width:960px;margin:0 auto 1rem;padding:0.65rem 0.9rem;border-radius:6px;background:#fffbeb;border:1px solid #d97706;border-inline-start:4px solid #b45309;color:#451a03;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;font-size:0.88rem;line-height:1.45;}',
    '@media print{.allo-lang-switcher,.allo-translation-draft-banner{display:none!important;}}',
    '</style>',
  ].join('');

  const optionsHtml = items
    .map((it) => {
      const sel = it.code === cur.code ? ' selected' : '';
      const label = it.nativeName === it.name ? it.nativeName : `${it.nativeName} (${it.name})`;
      return `<option value="${escapeHtml(it.href)}" lang="${escapeHtml(it.code)}"${sel}>${escapeHtml(label)}</option>`;
    })
    .join('');

  const listItemsHtml = items
    .map((it) => {
      const ariaCur = it.code === cur.code ? ' aria-current="page"' : '';
      return `<li><a href="${escapeHtml(it.href)}" hreflang="${escapeHtml(it.code)}" lang="${escapeHtml(it.code)}"${ariaCur}>${escapeHtml(it.nativeName)}</a></li>`;
    })
    .join('');

  const pdfBtnHtml = pdfHref
    ? `<a class="allo-lang-pdf-btn" href="${escapeHtml(pdfHref)}">Accessible PDF/UA-2 (${escapeHtml(cur.nativeName)})</a>`
    : '';

  const navHtml = [
    '<nav class="allo-lang-switcher" data-allo-lang-switcher="1" aria-label="Document language selector">',
    '  <label for="allo-lang-select">Language:</label>',
    `  <select id="allo-lang-select" onchange="if(this.value)window.location.href=this.value;">${optionsHtml}</select>`,
    `  ${pdfBtnHtml}`,
    `  <details class="allo-lang-list"><summary>All languages (${items.length})</summary><ul>${listItemsHtml}</ul></details>`,
    '</nav>',
  ].join('\n');

  const draftBanner =
    cur.code !== 'en'
      ? `<div class="allo-translation-draft-banner" data-allo-translation-note="true" role="note" dir="ltr"><strong>Unsigned Translation Draft (${escapeHtml(cur.name)} / ${escapeHtml(cur.nativeName)}):</strong> ${escapeHtml(
          reviewBannerText ||
            'AI-translated draft generated from the verified accessible English document. Automated fidelity checks verified structure, links, numbers, and script formatting, but a qualified bilingual speaker or the PPS Multilingual & Multicultural Center must review wording before official publication.'
        )}</div>`
      : '';

  if (/<\/head>/i.test(out)) {
    out = out.replace(/<\/head>/i, switcherCss + '\n</head>');
  } else {
    out = switcherCss + '\n' + out;
  }

  const block = navHtml + (draftBanner ? '\n' + draftBanner : '');
  // Place right after .skip-link if present, else right after <body>
  if (/(<a\b[^>]*class="[^"]*skip-link[^"]*"[^>]*>[\s\S]*?<\/a>)/i.test(out)) {
    out = out.replace(/(<a\b[^>]*class="[^"]*skip-link[^"]*"[^>]*>[\s\S]*?<\/a>)/i, '$1\n' + block);
  } else if (/<body\b[^>]*>/i.test(out)) {
    out = out.replace(/(<body\b[^>]*>)/i, '$1\n' + block);
  } else {
    out = block + '\n' + out;
  }
  return out;
}

module.exports = {
  PPS_MAJOR_LANGUAGES,
  getLanguageInfo,
  normalizeLocalizedDigits,
  checkTranslationAccuracy,
  verifyBackTranslationEquivalence,
  injectLanguageSwitcherBar,
};
