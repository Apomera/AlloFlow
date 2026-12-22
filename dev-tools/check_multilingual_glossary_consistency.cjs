#!/usr/bin/env node
'use strict';

/**
 * AlloFlow Wave 44 Track 44D — Deterministic Wave 1 Glossary-Consistency Checker.
 *
 * Audits PPS multilingual HTML editions against:
 *   1. Official PPS glossary CSV (tools/PPS_OFFICIAL_37DOC_GLOSSARY.csv)
 *   2. Do-not-translate proper nouns / domains / portal names / phone prefixes
 *   3. Core recurring Wave 1 policy/calendar/school terms
 *
 * Honesty & Safety Guarantees:
 *   - ZERO invented AI translations: never proposes or writes target-language text.
 *   - Flags alignment_confidence === 'partial_positional_review' caveats honestly.
 *   - Strips injected AlloFlow chrome (including embedded English reference panes
 *     data-allo-bi-en-pane) so English chrome never skews preservation checks.
 *   - Formula-safe UTF-8 BOM CSV output and zero-innerHTML WCAG 2.2 AA HTML worksheet.
 *   - Advisory QA aid only (complianceClaim: false).
 *
 * Usage:
 *   node dev-tools/check_multilingual_glossary_consistency.cjs
 *     [--multilingual-dir <dir>] [--glossary-csv <path>] [--tracker-csv <path>]
 *     [--seed-csv <path>] [--out-csv <path>] [--out-html <path>]
 *     [--all-docs] [--json] [--help]
 */

const fs = require('node:fs');
const path = require('node:path');

const DEFAULT_PPS_ROOT = 'C:\\Users\\cabba\\OneDrive\\Desktop\\AlloFlow-PPS-Evidence-Package-UPDATED-v9';
const DEFAULT_MULTILINGUAL_DIR = path.join(DEFAULT_PPS_ROOT, 'multilingual');
const DEFAULT_GLOSSARY_CSV = path.join(DEFAULT_PPS_ROOT, 'tools', 'PPS_OFFICIAL_37DOC_GLOSSARY.csv');
const DEFAULT_TRACKER_CSV = path.join(DEFAULT_PPS_ROOT, 'tools', 'WAVE1_MULTILINGUAL_REVIEW_TRACKER.csv');
const DEFAULT_SEED_CSV = path.join(DEFAULT_PPS_ROOT, 'tools', 'PPS_WAVE1_GLOSSARY_SEED.csv');
const DEFAULT_OUT_CSV = path.join(DEFAULT_MULTILINGUAL_DIR, 'GLOSSARY_CONSISTENCY_AUDIT.csv');
const DEFAULT_OUT_HTML = path.join(DEFAULT_MULTILINGUAL_DIR, 'GLOSSARY_CONSISTENCY_AUDIT.html');

const TARGET_LANGS = ['ar', 'es', 'fa', 'fr', 'km', 'ln', 'pt', 'rw', 'so', 'vi', 'ach'];
const RTL_LANGS = new Set(['ar', 'fa', 'he', 'ur', 'ps', 'prs']);

const LANG_NAMES = {
  ar: 'Arabic',
  es: 'Spanish',
  fa: 'Persian / Dari',
  fr: 'French',
  km: 'Khmer',
  ln: 'Lingala',
  pt: 'Portuguese',
  rw: 'Kinyarwanda',
  so: 'Somali',
  vi: 'Vietnamese',
  ach: 'Acholi',
};

const DO_NOT_TRANSLATE_TERMS = [
  'portlandschools.org',
  'Infinite Campus',
  'Deering High School',
  'Portland High School',
  'Casco Bay High School',
  'LINQ Connect',
  '207-874-',
  'SUN Bucks',
  'RAM Block',
];

const CORE_WAVE1_TERMS = [
  { term: 'IEP', kind: 'acronym', enPattern: /\bIEP\b/, targetPattern: /\bIEP\b/i },
  { term: '504 Plan', kind: 'number_anchor', enPattern: /\b504(?:\s+Plan)?\b/i, targetPattern: /\b504\b/ },
  { term: 'Title II', kind: 'title_anchor', enPattern: /\bTitle\s+II\b/i, targetPattern: /\bTitle\s+II\b/i },
  { term: 'Child Find', kind: 'recurring' },
  { term: 'Early Release', kind: 'recurring' },
  { term: 'No School', kind: 'recurring' },
  { term: 'Portland Public Schools', kind: 'recurring' },
  { term: 'Free and Reduced', kind: 'recurring' },
  { term: 'Multilingual & Multicultural Center', kind: 'recurring' },
  { term: 'Superintendent', kind: 'recurring' },
  { term: 'Board of Public Education', kind: 'recurring' },
];

const VOID_HTML_TAGS = new Set([
  'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source', 'track', 'wbr',
]);

const CHROME_ATTR_RE = /(?:data-allo-(?:lang-switcher|translation-note|bilingual-review|bi-en-pane|audio-bar|reader-bar|review-hotspots)\b|\bid\s*=\s*["'](?:allo-reader-bar|allo-bi-en-pane|allo-bi-panel|allo-bi-status)["']|\bclass\s*=\s*["'][^"']*(?:skip-link|allo-lv-bar|allo-unsigned-banner|allo-review-banner|allo-translation-draft-banner|allo-lang-switcher|allo-bi-wrap|allo-bi-en-pane)[^"']*["'])/i;

const ENGLISH_WRAPPER_SUFFIX_RE = /(?:\((?:arabic|spanish|french|portuguese|somali|vietnamese|khmer|acholi|lingala|kinyarwanda|persian|dari|farsi)\)|-\s*(?:arabic|spanish|french|portuguese|somali|vietnamese|khmer|acholi|lingala|kinyarwanda|persian|dari|farsi))\s*$/i;

function parseCsv(rawText) {
  const text = String(rawText || '').replace(/^\uFEFF/, '');
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"' && text[i + 1] === '"') {
        field += '"';
        i += 1;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(field);
      field = '';
    } else if (ch === '\n') {
      row.push(field.replace(/\r$/, ''));
      rows.push(row);
      row = [];
      field = '';
    } else {
      field += ch;
    }
  }
  if (field.length > 0 || row.length > 0) {
    row.push(field.replace(/\r$/, ''));
    rows.push(row);
  }
  return rows.filter((r) => r.some((c) => String(c || '').trim() !== ''));
}

function csvCell(value) {
  let s = String(value == null ? '' : value);
  if (/^[=+\-@\t\r]/.test(s)) {
    s = `'${s}`;
  }
  if (/[",\r\n]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

function escapeHtml(value) {
  return String(value == null ? '' : value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function findTagClose(src, startLt) {
  let quote = null;
  for (let i = startLt + 1; i < src.length; i += 1) {
    const ch = src[i];
    if (quote) {
      if (ch === quote) quote = null;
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
    if (/\/\s*$/.test(inside) || VOID_HTML_TAGS.has(tagName)) {
      pos = gt + 1;
      continue;
    }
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
        if (cm && cm[1].toLowerCase() === tagName) depth -= 1;
      } else if (nInside[0] !== '!' && nInside[0] !== '?') {
        const om = /^([A-Za-z][A-Za-z0-9:-]*)/.exec(nInside);
        if (om && om[1].toLowerCase() === tagName && !/\/\s*$/.test(nInside)) depth += 1;
      }
      scan = ngt + 1;
    }
    pos = scan;
  }
  return out.join('');
}

function decodeHtmlEntities(str) {
  return String(str || '').replace(/&(nbsp|amp|lt|gt|quot|apos|rsquo|lsquo|ldquo|rdquo|ndash|mdash|#(\d+)|#x([0-9a-f]+));/gi, (_w, name, dec, hex) => {
    const low = name.toLowerCase();
    if (low === 'nbsp') return ' ';
    if (low === 'amp') return '&';
    if (low === 'lt') return '<';
    if (low === 'gt') return '>';
    if (low === 'quot') return '"';
    if (low === 'apos' || low === 'rsquo' || low === 'lsquo') return "'";
    if (low === 'ldquo' || low === 'rdquo') return '"';
    if (low === 'ndash' || low === 'mdash') return '-';
    const cp = dec !== undefined ? parseInt(dec, 10) : parseInt(hex, 16);
    if (Number.isSafeInteger(cp) && cp > 0 && cp <= 0x10ffff && (cp < 0xd800 || cp > 0xdfff)) {
      return cp === 0xa0 ? ' ' : String.fromCodePoint(cp);
    }
    return ' ';
  });
}

function extractCleanBodyText(html) {
  const withoutCode = String(html || '')
    .replace(/<head\b[^>]*>[\s\S]*?<\/head>/gi, ' ')
    .replace(/<(script|style|noscript)\b[^>]*>[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ');
  const stripped = stripBalancedChromeElements(withoutCode, CHROME_ATTR_RE);
  return decodeHtmlEntities(stripped.replace(/<[^>]+>/g, ' '))
    .normalize('NFC')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/\s+/g, ' ')
    .trim();
}

function normalizeForMatch(text) {
  return String(text || '')
    .normalize('NFC')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

function escapeRegExp(s) {
  return String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function containsTerm(haystackNorm, termNorm, opts = {}) {
  if (!termNorm) return false;
  if (opts.substring === true || /[^a-z0-9\s]/i.test(termNorm) || termNorm.endsWith('-')) {
    return haystackNorm.includes(termNorm);
  }
  const re = new RegExp(`(?:^|[^a-z0-9])${escapeRegExp(termNorm)}(?:$|[^a-z0-9])`, 'i');
  return re.test(haystackNorm);
}

function loadOfficialGlossaryEntries(glossaryCsvPath) {
  const stats = {
    totalCsvRows: 0,
    loadedEntries: 0,
    skippedNoEnAnchor: 0,
    skippedNoTranslations: 0,
    skippedEnglishTitleWrappers: 0,
    exactPositionalEntries: 0,
    partialPositionalEntries: 0,
    availableLangColumns: [],
    missingLangColumns: [],
  };
  if (!glossaryCsvPath || !fs.existsSync(glossaryCsvPath)) {
    return { entries: [], stats };
  }
  const rows = parseCsv(fs.readFileSync(glossaryCsvPath, 'utf8'));
  if (rows.length < 2) return { entries: [], stats };
  const headers = rows[0].map((h) => h.trim().toLowerCase());
  stats.availableLangColumns = TARGET_LANGS.filter((l) => headers.includes(l));
  stats.missingLangColumns = TARGET_LANGS.filter((l) => !headers.includes(l));
  stats.totalCsvRows = rows.length - 1;

  const entries = [];
  for (let i = 1; i < rows.length; i += 1) {
    const obj = {};
    headers.forEach((h, idx) => {
      obj[h] = String(rows[i][idx] || '').trim();
    });
    const en = obj.en || '';
    if (!en) {
      stats.skippedNoEnAnchor += 1;
      continue;
    }
    const translations = {};
    let isWrapperOnly = obj.entry_type === 'document_title' || obj.entry_type === 'heading_h1';
    let hasRealNonEn = false;
    for (const lang of stats.availableLangColumns) {
      const val = obj[lang] || '';
      if (!val) continue;
      if (isWrapperOnly && ENGLISH_WRAPPER_SUFFIX_RE.test(val)) {
        continue;
      }
      translations[lang] = val;
      hasRealNonEn = true;
    }
    if (!hasRealNonEn) {
      if (isWrapperOnly && stats.availableLangColumns.some((l) => Boolean(obj[l]))) {
        stats.skippedEnglishTitleWrappers += 1;
      } else {
        stats.skippedNoTranslations += 1;
      }
      continue;
    }
    const conf = obj.alignment_confidence || 'unspecified';
    if (conf === 'exact_positional_match') stats.exactPositionalEntries += 1;
    else if (conf === 'partial_positional_review') stats.partialPositionalEntries += 1;
    entries.push({
      familyId: obj.family_id || '',
      entryType: obj.entry_type || '',
      alignmentConfidence: conf,
      en,
      enNorm: normalizeForMatch(en),
      translations,
    });
    stats.loadedEntries += 1;
  }
  return { entries, stats };
}

function loadWave1Slugs(trackerCsvPath, multilingualDir, wave1Only) {
  if (!wave1Only) {
    return fs.readdirSync(multilingualDir, { withFileTypes: true })
      .filter((d) => d.isDirectory() && d.name !== 'mmc_reviewed_drop' && fs.existsSync(path.join(multilingualDir, d.name, 'accessible_en.html')))
      .map((d) => d.name)
      .sort();
  }
  if (trackerCsvPath && fs.existsSync(trackerCsvPath)) {
    const rows = parseCsv(fs.readFileSync(trackerCsvPath, 'utf8'));
    if (rows.length >= 2) {
      const hdr = rows[0].map((h) => h.trim().toLowerCase());
      const slugIdx = hdr.indexOf('docslug');
      if (slugIdx >= 0) {
        const unique = [...new Set(rows.slice(1).map((r) => String(r[slugIdx] || '').trim()).filter(Boolean))];
        return unique.filter((s) => fs.existsSync(path.join(multilingualDir, s, 'accessible_en.html')));
      }
    }
  }
  // Fallback for synthetic temp test dirs without a tracker CSV
  return fs.readdirSync(multilingualDir, { withFileTypes: true })
    .filter((d) => d.isDirectory() && d.name !== 'mmc_reviewed_drop' && fs.existsSync(path.join(multilingualDir, d.name, 'accessible_en.html')))
    .map((d) => d.name)
    .sort();
}

function loadSeedDntTerms(seedCsvPath) {
  const merged = new Set(DO_NOT_TRANSLATE_TERMS);
  if (!seedCsvPath || !fs.existsSync(seedCsvPath)) return Array.from(merged);
  const rows = parseCsv(fs.readFileSync(seedCsvPath, 'utf8'));
  if (rows.length < 2) return Array.from(merged);
  const hdr = rows[0].map((h) => h.trim().toLowerCase());
  const termIdx = hdr.indexOf('term_en');
  const ruleIdx = hdr.indexOf('handlingrule');
  if (termIdx < 0 || ruleIdx < 0) return Array.from(merged);
  for (const r of rows.slice(1)) {
    const term = String(r[termIdx] || '').trim();
    const rule = String(r[ruleIdx] || '').toLowerCase();
    if (term && (rule.includes('do not translate') || rule.includes('exact digits unchanged'))) {
      merged.add(term);
    }
  }
  return Array.from(merged);
}

function auditMultilingualGlossaryConsistency(opts = {}) {
  const multilingualDir = path.resolve(opts.multilingualDir || DEFAULT_MULTILINGUAL_DIR);
  const glossaryCsvPath = opts.glossaryCsvPath !== undefined ? opts.glossaryCsvPath : DEFAULT_GLOSSARY_CSV;
  const trackerCsvPath = opts.trackerCsvPath !== undefined ? opts.trackerCsvPath : DEFAULT_TRACKER_CSV;
  const seedCsvPath = opts.seedCsvPath !== undefined ? opts.seedCsvPath : DEFAULT_SEED_CSV;
  const wave1Only = opts.wave1Only !== false;

  if (!fs.existsSync(multilingualDir)) {
    throw new Error(`Multilingual directory not found: ${multilingualDir}`);
  }

  const slugs = loadWave1Slugs(trackerCsvPath, multilingualDir, wave1Only);
  const { entries: officialEntries, stats: glossaryStats } = loadOfficialGlossaryEntries(glossaryCsvPath);
  const dntTerms = loadSeedDntTerms(seedCsvPath);

  const findings = [];
  const byLanguage = {};
  for (const lang of TARGET_LANGS) {
    byLanguage[lang] = {
      lang,
      name: LANG_NAMES[lang] || lang,
      docsScanned: 0,
      matchesOfficial: 0,
      variantsExact: 0,
      variantsOrAlignment: 0,
      noOfficialEntryForLang: 0,
      properNounPreserved: 0,
      properNounAlteredOrDropped: 0,
      acronymOrNumberPreserved: 0,
      acronymOrNumberMissing: 0,
      enAnchorRetained: 0,
      localizedNeedsMmcConsistency: 0,
    };
  }

  const byTerm = new Map();
  const bumpTerm = (termKey, category, alignmentConfidence, field) => {
    if (!byTerm.has(termKey)) {
      byTerm.set(termKey, {
        term: termKey,
        category,
        alignmentConfidence: alignmentConfidence || 'n/a',
        enDocs: new Set(),
        langChecks: 0,
        officialMatches: 0,
        properNounPreserved: 0,
        properNounMissing: 0,
        needsMmcReview: 0,
      });
    }
    const t = byTerm.get(termKey);
    if (field) t[field] += 1;
    return t;
  };

  let translatedFilesScanned = 0;

  for (const slug of slugs) {
    const docDir = path.join(multilingualDir, slug);
    const enPath = path.join(docDir, 'accessible_en.html');
    const enTextRaw = extractCleanBodyText(fs.readFileSync(enPath, 'utf8'));
    const enNorm = normalizeForMatch(enTextRaw);

    const activeDnt = dntTerms.filter((t) => containsTerm(enNorm, normalizeForMatch(t), { substring: t.endsWith('-') || t.includes('.') }));
    const activeCore = CORE_WAVE1_TERMS.filter((c) => (c.enPattern ? c.enPattern.test(enTextRaw) : containsTerm(enNorm, normalizeForMatch(c.term))));
    const activeOfficial = officialEntries.filter((e) => containsTerm(enNorm, e.enNorm));

    for (const t of activeDnt) bumpTerm(t, 'do_not_translate', 'exact_dnt').enDocs.add(slug);
    for (const c of activeCore) bumpTerm(c.term, 'core_wave1_term', c.kind).enDocs.add(slug);
    for (const e of activeOfficial) bumpTerm(e.en, 'official_pps_glossary', e.alignmentConfidence).enDocs.add(slug);

    for (const lang of TARGET_LANGS) {
      const targetPath = path.join(docDir, `accessible_${lang}.html`);
      if (!fs.existsSync(targetPath)) continue;
      translatedFilesScanned += 1;
      byLanguage[lang].docsScanned += 1;

      const targetRaw = extractCleanBodyText(fs.readFileSync(targetPath, 'utf8'));
      const targetNorm = normalizeForMatch(targetRaw);

      // 1. Do-not-translate / proper nouns
      for (const term of activeDnt) {
        const preserved = containsTerm(targetNorm, normalizeForMatch(term), { substring: term.endsWith('-') || term.includes('.') });
        const status = preserved ? 'PROPER_NOUN_PRESERVED' : 'PROPER_NOUN_ALTERED_OR_DROPPED';
        const needsReview = !preserved;
        if (preserved) {
          byLanguage[lang].properNounPreserved += 1;
          bumpTerm(term, 'do_not_translate', 'exact_dnt', 'properNounPreserved').langChecks += 1;
        } else {
          byLanguage[lang].properNounAlteredOrDropped += 1;
          const rec = bumpTerm(term, 'do_not_translate', 'exact_dnt', 'properNounMissing');
          rec.langChecks += 1;
          rec.needsMmcReview += 1;
        }
        findings.push({
          docSlug: slug,
          langCode: lang,
          termCategory: 'do_not_translate',
          termEn: term,
          alignmentConfidence: 'exact_dnt',
          expectedOfficialPhrase: term,
          status,
          needsMmcReview: needsReview,
          notes: preserved
            ? 'Proper noun/domain/prefix retained verbatim in translated body.'
            : 'Expected proper noun/domain/prefix not found verbatim after stripping chrome; check for omission or over-translation.',
        });
      }

      // 2. Official PPS glossary CSV entries
      for (const entry of activeOfficial) {
        const officialPhrase = entry.translations[lang] || '';
        let status;
        let needsReview;
        let notes;
        if (!officialPhrase) {
          status = 'NO_OFFICIAL_PPS_ENTRY_FOR_LANG';
          needsReview = true;
          byLanguage[lang].noOfficialEntryForLang += 1;
          const rec = bumpTerm(entry.en, 'official_pps_glossary', entry.alignmentConfidence, 'needsMmcReview');
          rec.langChecks += 1;
          notes = `No verified PPS CSV phrase exists yet for ${lang}; never auto-filled.`;
        } else if (containsTerm(targetNorm, normalizeForMatch(officialPhrase))) {
          status = 'MATCHES_OFFICIAL_PPS_GLOSSARY';
          needsReview = false;
          byLanguage[lang].matchesOfficial += 1;
          bumpTerm(entry.en, 'official_pps_glossary', entry.alignmentConfidence, 'officialMatches').langChecks += 1;
          notes = entry.alignmentConfidence === 'exact_positional_match'
            ? 'Matches exact official PPS glossary phrase.'
            : 'Matches PPS CSV phrase (source row marked partial_positional_review).';
        } else if (entry.alignmentConfidence === 'exact_positional_match') {
          status = 'VARIANT_NEEDS_MMC_REVIEW';
          needsReview = true;
          byLanguage[lang].variantsExact += 1;
          const rec = bumpTerm(entry.en, 'official_pps_glossary', entry.alignmentConfidence, 'needsMmcReview');
          rec.langChecks += 1;
          notes = 'Translated body does not contain the exact official PPS glossary phrase verbatim; MMC reviewer to confirm.';
        } else {
          status = 'VARIANT_OR_ALIGNMENT_NEEDS_MMC_REVIEW';
          needsReview = true;
          byLanguage[lang].variantsOrAlignment += 1;
          const rec = bumpTerm(entry.en, 'official_pps_glossary', entry.alignmentConfidence, 'needsMmcReview');
          rec.langChecks += 1;
          notes = 'Differs from PPS CSV phrase, but source CSV row is partial_positional_review (possible alignment shift — verify source pair first).';
        }
        findings.push({
          docSlug: slug,
          langCode: lang,
          termCategory: 'official_pps_glossary',
          termEn: entry.en,
          alignmentConfidence: entry.alignmentConfidence,
          expectedOfficialPhrase: officialPhrase,
          status,
          needsMmcReview: needsReview,
          notes,
        });
      }

      // 3. Core recurring Wave 1 terms (no invented translations)
      for (const core of activeCore) {
        let status;
        let needsReview = false;
        let notes;
        if (core.kind === 'acronym' || core.kind === 'number_anchor') {
          const hit = core.targetPattern.test(targetRaw);
          if (hit) {
            status = core.kind === 'acronym' ? 'ACRONYM_PRESERVED' : 'NUMBER_ANCHOR_PRESERVED';
            byLanguage[lang].acronymOrNumberPreserved += 1;
            bumpTerm(core.term, 'core_wave1_term', core.kind, 'properNounPreserved').langChecks += 1;
            notes = 'Acronym or statutory number anchor retained in translated body.';
          } else {
            status = core.kind === 'acronym' ? 'ACRONYM_MISSING_NEEDS_MMC_REVIEW' : 'NUMBER_ANCHOR_MISSING_NEEDS_MMC_REVIEW';
            needsReview = true;
            byLanguage[lang].acronymOrNumberMissing += 1;
            const rec = bumpTerm(core.term, 'core_wave1_term', core.kind, 'needsMmcReview');
            rec.langChecks += 1;
            notes = 'Expected acronym/number anchor missing in translated body; verify whether glossed or omitted.';
          }
        } else {
          const retainedEn = core.targetPattern
            ? core.targetPattern.test(targetRaw)
            : containsTerm(targetNorm, normalizeForMatch(core.term));
          if (retainedEn) {
            status = 'EN_ANCHOR_RETAINED';
            byLanguage[lang].enAnchorRetained += 1;
            bumpTerm(core.term, 'core_wave1_term', core.kind, 'properNounPreserved').langChecks += 1;
            notes = 'English term retained verbatim (check if bilingual gloss is needed for family clarity).';
          } else {
            status = 'LOCALIZED_NEEDS_MMC_CONSISTENCY';
            needsReview = true;
            byLanguage[lang].localizedNeedsMmcConsistency += 1;
            const rec = bumpTerm(core.term, 'core_wave1_term', core.kind, 'needsMmcReview');
            rec.langChecks += 1;
            notes = 'Localized phrasing used without a verified PPS glossary CSV entry; MMC reviewer to confirm cross-doc consistency.';
          }
        }
        findings.push({
          docSlug: slug,
          langCode: lang,
          termCategory: 'core_wave1_term',
          termEn: core.term,
          alignmentConfidence: core.kind,
          expectedOfficialPhrase: '',
          status,
          needsMmcReview: needsReview,
          notes,
        });
      }
    }
  }

  const statusCounts = {};
  for (const f of findings) {
    statusCounts[f.status] = (statusCounts[f.status] || 0) + 1;
  }

  const termSummary = Array.from(byTerm.values())
    .map((t) => ({
      term: t.term,
      category: t.category,
      alignmentConfidence: t.alignmentConfidence,
      enDocCount: t.enDocs.size,
      langChecks: t.langChecks,
      officialMatches: t.officialMatches,
      properNounPreserved: t.properNounPreserved,
      properNounMissing: t.properNounMissing,
      needsMmcReview: t.needsMmcReview,
    }))
    .sort((a, b) => b.enDocCount - a.enDocCount || a.term.localeCompare(b.term));

  return {
    schema: 'alloflow.glossary_consistency_audit.v1',
    generatedAt: new Date().toISOString(),
    multilingualDir,
    glossaryCsvPath,
    wave1Only,
    docsScanned: slugs.length,
    translatedFilesScanned,
    languages: TARGET_LANGS,
    glossaryStats,
    totals: {
      totalChecks: findings.length,
      needsMmcReview: findings.filter((f) => f.needsMmcReview).length,
      passedOrPreserved: findings.filter((f) => !f.needsMmcReview).length,
      statusCounts,
    },
    byLanguage,
    termSummary,
    findings,
    advisoryOnly: true,
    complianceClaim: false,
    noInventedTranslations: true,
  };
}

function buildConsistencyCsv(report) {
  const header = [
    'DocSlug',
    'LangCode',
    'TermCategory',
    'TermEN',
    'AlignmentConfidence',
    'ExpectedOfficialPPSPhrase',
    'Status',
    'NeedsMmcReview',
    'Notes',
  ];
  const lines = [header.join(',')];
  for (const f of report.findings) {
    lines.push([
      csvCell(f.docSlug),
      csvCell(f.langCode),
      csvCell(f.termCategory),
      csvCell(f.termEn),
      csvCell(f.alignmentConfidence),
      csvCell(f.expectedOfficialPhrase),
      csvCell(f.status),
      csvCell(f.needsMmcReview ? 'YES' : 'NO'),
      csvCell(f.notes),
    ].join(','));
  }
  return `\uFEFF${lines.join('\r\n')}\r\n`;
}

function buildConsistencyHtml(report) {
  const statuses = Object.keys(report.totals.statusCounts).sort();
  const statusOptions = statuses
    .map((s) => `<option value="${escapeHtml(s)}">${escapeHtml(s)} (${report.totals.statusCounts[s]})</option>`)
    .join('');
  const langOptions = TARGET_LANGS
    .map((l) => `<option value="${escapeHtml(l)}">${escapeHtml(l)} — ${escapeHtml(LANG_NAMES[l] || l)}</option>`)
    .join('');

  const langRows = TARGET_LANGS.map((l) => {
    const m = report.byLanguage[l];
    const hasCsvCol = report.glossaryStats.availableLangColumns.includes(l);
    return `<tr>
      <th scope="row">${escapeHtml(l)} — ${escapeHtml(m.name)}${hasCsvCol ? '' : ' <span class="badge badge-warn">No CSV col</span>'}</th>
      <td>${m.docsScanned}</td>
      <td>${m.properNounPreserved}</td>
      <td>${m.properNounAlteredOrDropped}</td>
      <td>${m.matchesOfficial}</td>
      <td>${m.variantsExact}</td>
      <td>${m.variantsOrAlignment}</td>
      <td>${m.noOfficialEntryForLang}</td>
      <td>${m.acronymOrNumberPreserved} / ${m.acronymOrNumberMissing}</td>
      <td>${m.enAnchorRetained} / ${m.localizedNeedsMmcConsistency}</td>
    </tr>`;
  }).join('\n');

  const termRows = report.termSummary.map((t) => `<tr>
    <th scope="row">${escapeHtml(t.term)}</th>
    <td>${escapeHtml(t.category)}</td>
    <td>${escapeHtml(t.alignmentConfidence)}</td>
    <td>${t.enDocCount}</td>
    <td>${t.langChecks}</td>
    <td>${t.officialMatches}</td>
    <td>${t.properNounPreserved}</td>
    <td>${t.properNounMissing}</td>
    <td>${t.needsMmcReview}</td>
  </tr>`).join('\n');

  const findingRows = report.findings.map((f) => {
    const isRtl = RTL_LANGS.has(f.langCode);
    const badgeCls = f.needsMmcReview ? 'badge-warn' : 'badge-ok';
    const expectedAttr = f.expectedOfficialPhrase
      ? ` lang="${escapeHtml(f.langCode)}" dir="${isRtl ? 'rtl' : 'ltr'}"`
      : '';
    return `<tr data-lang="${escapeHtml(f.langCode)}" data-status="${escapeHtml(f.status)}" data-cat="${escapeHtml(f.termCategory)}" data-review="${f.needsMmcReview ? 'yes' : 'no'}">
      <td><code>${escapeHtml(f.docSlug)}</code></td>
      <td>${escapeHtml(f.langCode)}</td>
      <td>${escapeHtml(f.termCategory)}</td>
      <td>${escapeHtml(f.termEn)}</td>
      <td${expectedAttr}>${escapeHtml(f.expectedOfficialPhrase || '—')}</td>
      <td><span class="badge ${badgeCls}">${escapeHtml(f.status)}</span></td>
      <td>${f.needsMmcReview ? 'Yes' : 'No'}</td>
      <td>${escapeHtml(f.notes)}</td>
    </tr>`;
  }).join('\n');

  const missingCols = report.glossaryStats.missingLangColumns.length
    ? report.glossaryStats.missingLangColumns.join(', ')
    : 'none';

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex, nofollow">
  <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src 'self' data:; base-uri 'none'; form-action 'none';">
  <title>PPS Wave 1 Multilingual Glossary Consistency Audit — MMC QA Worksheet</title>
  <style>
    :root { --bg: #ffffff; --fg: #0f172a; --muted: #475569; --navy: #0b2545; --border: #cbd5e1; --soft: #f8fafc; --warn-bg: #fef3c7; --warn-fg: #78350f; --ok-bg: #dcfce7; --ok-fg: #14532d; }
    *, *::before, *::after { box-sizing: border-box; }
    body { margin: 0 auto; max-width: 1280px; padding: 16px 20px 48px; font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; color: var(--fg); background: var(--bg); line-height: 1.5; }
    .skip-link { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
    .skip-link:focus { position: static; width: auto; height: auto; clip-path: none; display: inline-block; padding: 8px 12px; background: var(--navy); color: #fff; font-weight: 700; margin-bottom: 8px; }
    header { border-bottom: 4px solid var(--navy); padding-bottom: 14px; margin-bottom: 18px; }
    h1 { margin: 0 0 6px; font-size: 1.6rem; color: var(--navy); }
    h2 { margin: 26px 0 10px; font-size: 1.2rem; color: var(--navy); }
    .banner { background: var(--warn-bg); color: var(--warn-fg); border-left: 5px solid #b45309; padding: 12px 14px; border-radius: 4px; margin: 14px 0; }
    .kpi-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 12px; margin: 14px 0; }
    .kpi { background: var(--soft); border: 1px solid var(--border); border-radius: 6px; padding: 12px; }
    .kpi-label { font-size: 0.85rem; color: var(--muted); display: block; }
    .kpi-value { font-size: 1.5rem; font-weight: 700; color: var(--navy); }
    .controls { display: flex; flex-wrap: wrap; gap: 10px; align-items: end; background: var(--soft); border: 1px solid var(--border); padding: 12px; border-radius: 6px; margin-bottom: 12px; }
    .controls label { display: flex; flex-direction: column; font-size: 0.85rem; font-weight: 600; gap: 4px; }
    .controls select, .controls input, .controls button { font: inherit; padding: 6px 10px; border: 1px solid #64748b; border-radius: 4px; background: #fff; color: var(--fg); }
    .controls button { background: var(--navy); color: #fff; font-weight: 600; cursor: pointer; }
    .controls button.secondary { background: #fff; color: var(--navy); }
    .controls button:focus-visible, .controls select:focus-visible, .controls input:focus-visible { outline: 3px solid #0b57d0; outline-offset: 2px; }
    .table-wrap { overflow-x: auto; border: 1px solid var(--border); border-radius: 6px; }
    table { width: 100%; border-collapse: collapse; font-size: 0.88rem; }
    caption { text-align: left; font-weight: 700; padding: 8px 10px; background: var(--soft); border-bottom: 1px solid var(--border); }
    th, td { border-bottom: 1px solid var(--border); padding: 7px 9px; text-align: left; vertical-align: top; }
    thead th { background: #e2e8f0; color: var(--fg); }
    .badge { display: inline-block; padding: 2px 6px; border-radius: 3px; font-size: 0.78rem; font-weight: 700; }
    .badge-ok { background: var(--ok-bg); color: var(--ok-fg); }
    .badge-warn { background: var(--warn-bg); color: var(--warn-fg); }
    code { font-family: ui-monospace, SFMono-Regular, Consolas, monospace; font-size: 0.82rem; }
    @media print { .controls, .skip-link { display: none !important; } body { max-width: none; padding: 0; } }
  </style>
</head>
<body>
  <a class="skip-link" href="#main-content">Skip to main content</a>
  <header>
    <h1>PPS Wave 1 Multilingual Glossary Consistency Audit</h1>
    <p>Deterministic MMC QA Worksheet · Generated ${escapeHtml(report.generatedAt)} · ${report.docsScanned} Wave 1 docs · ${report.translatedFilesScanned} translated HTML editions across ${TARGET_LANGS.length} languages.</p>
  </header>
  <main id="main-content">
    <div class="banner" role="note">
      <p><strong>Advisory QA Aid Only — No Invented Translations &amp; Not a Compliance Certification (<code>complianceClaim: false</code>):</strong> This report checks exact term presence after stripping injected AlloFlow chrome (including embedded English reference panes). It never generates AI translations. In <code>PPS_OFFICIAL_37DOC_GLOSSARY.csv</code>, languages without columns (<code>${escapeHtml(missingCols)}</code>) and rows marked <code>partial_positional_review</code> require qualified PPS Multilingual &amp; Multicultural Center (MMC) review.</p>
    </div>

    <section aria-label="Audit Summary KPIs" class="kpi-grid">
      <div class="kpi"><span class="kpi-label">Wave 1 Docs Scanned</span><span class="kpi-value">${report.docsScanned}</span></div>
      <div class="kpi"><span class="kpi-label">Translated Editions Checked</span><span class="kpi-value">${report.translatedFilesScanned}</span></div>
      <div class="kpi"><span class="kpi-label">Total Term Checks</span><span class="kpi-value">${report.totals.totalChecks}</span></div>
      <div class="kpi"><span class="kpi-label">Preserved / Official Match</span><span class="kpi-value">${report.totals.passedOrPreserved}</span></div>
      <div class="kpi"><span class="kpi-label">Needs MMC Review</span><span class="kpi-value">${report.totals.needsMmcReview}</span></div>
      <div class="kpi"><span class="kpi-label">Usable Official CSV Entries</span><span class="kpi-value">${report.glossaryStats.loadedEntries}</span></div>
    </section>

    <p><strong>Glossary CSV Audit Transparency:</strong> ${report.glossaryStats.totalCsvRows} rows read · ${report.glossaryStats.loadedEntries} usable non-EN entries (${report.glossaryStats.exactPositionalEntries} <code>exact_positional_match</code>, ${report.glossaryStats.partialPositionalEntries} <code>partial_positional_review</code>) · skipped: ${report.glossaryStats.skippedNoEnAnchor} no-EN-anchor, ${report.glossaryStats.skippedEnglishTitleWrappers} English-wrapper titles, ${report.glossaryStats.skippedNoTranslations} untranslated-only rows. Download raw CSV: <a href="GLOSSARY_CONSISTENCY_AUDIT.csv">GLOSSARY_CONSISTENCY_AUDIT.csv</a>.</p>

    <h2>1. Summary by Language</h2>
    <div class="table-wrap">
      <table>
        <caption>Per-language glossary consistency counts (after chrome stripping)</caption>
        <thead>
          <tr>
            <th scope="col">Language</th>
            <th scope="col">Docs</th>
            <th scope="col">DNT Kept</th>
            <th scope="col">DNT Flag</th>
            <th scope="col">Official Match</th>
            <th scope="col">Variant (Exact CSV)</th>
            <th scope="col">Variant (Partial CSV)</th>
            <th scope="col">No CSV Phrase</th>
            <th scope="col">Acronym/504 (OK/Flag)</th>
            <th scope="col">Core Wave 1 (EN/Local)</th>
          </tr>
        </thead>
        <tbody>
          ${langRows}
        </tbody>
      </table>
    </div>

    <h2>2. Cross-Document Term Summary</h2>
    <div class="table-wrap">
      <table>
        <caption>Recurring Wave 1 terms and official PPS glossary entries detected in English sources</caption>
        <thead>
          <tr>
            <th scope="col">English Term</th>
            <th scope="col">Category</th>
            <th scope="col">Source Basis</th>
            <th scope="col">EN Docs</th>
            <th scope="col">Lang Checks</th>
            <th scope="col">Official Matches</th>
            <th scope="col">Kept / Retained</th>
            <th scope="col">DNT Flag</th>
            <th scope="col">Needs MMC</th>
          </tr>
        </thead>
        <tbody>
          ${termRows}
        </tbody>
      </table>
    </div>

    <h2>3. Filterable Finding Worksheet</h2>
    <div class="controls" role="region" aria-label="Filter glossary findings">
      <label>Language
        <select id="f-lang">
          <option value="">All languages</option>
          ${langOptions}
        </select>
      </label>
      <label>Category
        <select id="f-cat">
          <option value="">All categories</option>
          <option value="do_not_translate">do_not_translate</option>
          <option value="official_pps_glossary">official_pps_glossary</option>
          <option value="core_wave1_term">core_wave1_term</option>
        </select>
      </label>
      <label>Status
        <select id="f-status">
          <option value="">All statuses</option>
          ${statusOptions}
        </select>
      </label>
      <label>MMC Review Only
        <select id="f-review">
          <option value="">Show all</option>
          <option value="yes">Needs MMC review only</option>
          <option value="no">Preserved / Match only</option>
        </select>
      </label>
      <label>Search doc or term
        <input id="f-search" type="search" placeholder="e.g. Child Find, 314">
      </label>
      <button type="button" class="secondary" id="f-reset">Reset</button>
      <button type="button" id="f-print">Print Worksheet</button>
    </div>
    <p id="f-count" role="status" aria-live="polite">Showing ${report.findings.length} of ${report.findings.length} checks.</p>
    <div class="table-wrap">
      <table id="findings-table">
        <caption>Document-by-language glossary checks</caption>
        <thead>
          <tr>
            <th scope="col">Doc Slug</th>
            <th scope="col">Lang</th>
            <th scope="col">Category</th>
            <th scope="col">English Term</th>
            <th scope="col">Official PPS Phrase</th>
            <th scope="col">Status</th>
            <th scope="col">Needs MMC</th>
            <th scope="col">Notes</th>
          </tr>
        </thead>
        <tbody>
          ${findingRows}
        </tbody>
      </table>
    </div>
  </main>
  <script>
    (function () {
      var rows = Array.prototype.slice.call(document.querySelectorAll('#findings-table tbody tr'));
      var elLang = document.getElementById('f-lang');
      var elCat = document.getElementById('f-cat');
      var elStatus = document.getElementById('f-status');
      var elReview = document.getElementById('f-review');
      var elSearch = document.getElementById('f-search');
      var elCount = document.getElementById('f-count');
      function applyFilters() {
        var lang = elLang.value;
        var cat = elCat.value;
        var status = elStatus.value;
        var review = elReview.value;
        var q = elSearch.value.trim().toLowerCase();
        var shown = 0;
        for (var i = 0; i < rows.length; i += 1) {
          var r = rows[i];
          var ok = (!lang || r.getAttribute('data-lang') === lang)
            && (!cat || r.getAttribute('data-cat') === cat)
            && (!status || r.getAttribute('data-status') === status)
            && (!review || r.getAttribute('data-review') === review)
            && (!q || r.textContent.toLowerCase().indexOf(q) !== -1);
          r.hidden = !ok;
          if (ok) shown += 1;
        }
        elCount.textContent = 'Showing ' + shown + ' of ' + rows.length + ' checks.';
      }
      elLang.addEventListener('change', applyFilters);
      elCat.addEventListener('change', applyFilters);
      elStatus.addEventListener('change', applyFilters);
      elReview.addEventListener('change', applyFilters);
      elSearch.addEventListener('input', applyFilters);
      document.getElementById('f-reset').addEventListener('click', function () {
        elLang.value = ''; elCat.value = ''; elStatus.value = ''; elReview.value = ''; elSearch.value = '';
        applyFilters();
      });
      document.getElementById('f-print').addEventListener('click', function () { window.print(); });
    }());
  </script>
</body>
</html>
`;
}

function writeFileAtomic(targetPath, content) {
  const abs = path.resolve(targetPath);
  fs.mkdirSync(path.dirname(abs), { recursive: true });
  const tmp = `${abs}.tmp-${process.pid}`;
  fs.writeFileSync(tmp, content, 'utf8');
  fs.renameSync(tmp, abs);
  return abs;
}

function parseArgs(argv) {
  const opts = {
    multilingualDir: DEFAULT_MULTILINGUAL_DIR,
    glossaryCsvPath: DEFAULT_GLOSSARY_CSV,
    trackerCsvPath: DEFAULT_TRACKER_CSV,
    seedCsvPath: DEFAULT_SEED_CSV,
    outCsv: DEFAULT_OUT_CSV,
    outHtml: DEFAULT_OUT_HTML,
    wave1Only: true,
    asJson: false,
    help: false,
  };
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === '--multilingual-dir' && argv[i + 1]) opts.multilingualDir = argv[++i];
    else if (a === '--glossary-csv' && argv[i + 1]) opts.glossaryCsvPath = argv[++i];
    else if (a === '--tracker-csv' && argv[i + 1]) opts.trackerCsvPath = argv[++i];
    else if (a === '--seed-csv' && argv[i + 1]) opts.seedCsvPath = argv[++i];
    else if (a === '--out-csv' && argv[i + 1]) opts.outCsv = argv[++i];
    else if (a === '--out-html' && argv[i + 1]) opts.outHtml = argv[++i];
    else if (a === '--all-docs') opts.wave1Only = false;
    else if (a === '--json') opts.asJson = true;
    else if (a === '--help' || a === '-h') opts.help = true;
    else throw new Error(`Unknown or incomplete argument: ${a}`);
  }
  return opts;
}

function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help) {
    console.log('Usage: node dev-tools/check_multilingual_glossary_consistency.cjs [--multilingual-dir <dir>] [--glossary-csv <path>] [--tracker-csv <path>] [--seed-csv <path>] [--out-csv <path>] [--out-html <path>] [--all-docs] [--json]');
    return;
  }
  const report = auditMultilingualGlossaryConsistency({
    multilingualDir: opts.multilingualDir,
    glossaryCsvPath: opts.glossaryCsvPath,
    trackerCsvPath: opts.trackerCsvPath,
    seedCsvPath: opts.seedCsvPath,
    wave1Only: opts.wave1Only,
  });
  writeFileAtomic(opts.outCsv, buildConsistencyCsv(report));
  writeFileAtomic(opts.outHtml, buildConsistencyHtml(report));

  if (opts.asJson) {
    const summary = { ...report };
    delete summary.findings;
    console.log(JSON.stringify(summary, null, 2));
  } else {
    console.log(`Glossary Consistency Audit: ${report.docsScanned} docs, ${report.translatedFilesScanned} translated files, ${report.totals.totalChecks} checks (${report.totals.passedOrPreserved} preserved/match, ${report.totals.needsMmcReview} need MMC review)`);
    console.log(`CSV:  ${path.resolve(opts.outCsv)}`);
    console.log(`HTML: ${path.resolve(opts.outHtml)}`);
  }
}

if (require.main === module) {
  try {
    main();
  } catch (err) {
    console.error(err && err.message ? err.message : String(err));
    process.exit(1);
  }
}

module.exports = {
  TARGET_LANGS,
  DO_NOT_TRANSLATE_TERMS,
  CORE_WAVE1_TERMS,
  parseCsv,
  csvCell,
  extractCleanBodyText,
  loadOfficialGlossaryEntries,
  auditMultilingualGlossaryConsistency,
  buildConsistencyCsv,
  buildConsistencyHtml,
};
