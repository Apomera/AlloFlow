#!/usr/bin/env node
/**
 * Generalized, zero-dependency extractor for official multilingual sibling
 * families inside an AlloFlow showcase directory.
 *
 * Zero AI fabrication: extracts verbatim headings (h1-h3), captions, and table
 * headers (th[scope="col"]) from existing official translated documents only.
 * Skips docs gated as REQUIRES_RE_EXTRACTION (so corrupted glyph layers never
 * pollute the glossary) and outputs an Excel-safe UTF-8 BOM CSV with RFC 4180
 * quoting and formula-injection neutralization.
 *
 * Usage:
 *   node dev-tools/extract_official_glossary.cjs --dir <showcase> --out <csv> [--json]
 */
'use strict';

const fs = require('node:fs');
const path = require('node:path');

const TARGET_LANGS = ['en', 'ar', 'es', 'fr', 'pt', 'so', 'vi', 'km', 'ach'];

const LANG_DETECTORS = [
  ['ar', /\b(?:arabic|arab|ara|rtl)\b/i],
  ['ach', /\b(?:acholi|ach|lacim)\b/i],
  ['es', /\b(?:spanish|espanol|español|esp|spa|padres|jardín|jardin)\b/i],
  ['fr', /\b(?:french|français|francais|fre|fra|un guide pour parent|inscrivez)\b/i],
  ['pt', /\b(?:portuguese|português|portugues|port|por|guia para os pais)\b/i],
  ['so', /\b(?:somali|soomaali|som|hagaha waalidka)\b/i],
  ['vi', /\b(?:vietnamese|tiếng việt|vie|hướng dẫn cho phụ huynh)\b/i],
  ['km', /\b(?:khmer|khm|ខ្មែរ)\b/i],
  ['en', /\b(?:english|eng)\b/i],
];

const VOID_TAGS = new Set([
  'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta',
  'param', 'source', 'track', 'wbr',
]);

const SKIP_CHROME_RE = /\b(?:allo-unsigned-banner|allo-lang-switcher|allo-translation-draft-banner|allo-bi-wrap|allo-bi-en-pane|allo-lv-bar|skip-link|data-allo-lang-switcher|data-allo-audio-bar|data-allo-translation-note|data-allo-bilingual-review|data-allo-review-chrome|data-allo-low-vision-bar)\b/i;

function parseArgs(argv) {
  const out = { dir: '', out: '', json: false };
  for (let i = 2; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === '--dir') out.dir = argv[++i] || '';
    else if (a === '--out') out.out = argv[++i] || '';
    else if (a === '--json') out.json = true;
    else if (a === '--help' || a === '-h') {
      console.log('Usage: node dev-tools/extract_official_glossary.cjs --dir <showcase> --out <csv> [--json]');
      process.exit(0);
    }
  }
  if (!out.dir || !out.out) {
    console.error('Error: --dir <showcase> and --out <csv> are required.');
    process.exit(2);
  }
  return out;
}

function decodeEntities(s) {
  return String(s || '').replace(/&(nbsp|amp|lt|gt|quot|apos|mdash|ndash|rsquo|lsquo|rdquo|ldquo|hellip|#(\d+)|#x([0-9a-f]+));/gi, (_, name, dec, hex) => {
    const low = name.toLowerCase();
    if (low === 'nbsp') return ' ';
    if (low === 'amp') return '&';
    if (low === 'lt') return '<';
    if (low === 'gt') return '>';
    if (low === 'quot') return '"';
    if (low === 'apos') return "'";
    if (low === 'mdash') return '—';
    if (low === 'ndash') return '–';
    if (low === 'rsquo' || low === 'lsquo') return "'";
    if (low === 'rdquo' || low === 'ldquo') return '"';
    if (low === 'hellip') return '...';
    const cp = dec !== undefined ? parseInt(dec, 10) : parseInt(hex, 16);
    if (Number.isSafeInteger(cp) && cp > 0 && cp <= 0x10ffff) return String.fromCodePoint(cp);
    return ' ';
  });
}

function stripTags(s) {
  return decodeEntities(String(s || '').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
}

function stripInjectedChrome(html) {
  let src = String(html || '')
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, '')
    .replace(/<!--[\s\S]*?-->/g, '');
  const tagRe = /<(\/?)([a-zA-Z][a-zA-Z0-9-]*)(\b[^>]*?)?(\/?)>/g;
  const out = [];
  let last = 0;
  let dropTag = null;
  let dropDepth = 0;
  let m;
  while ((m = tagRe.exec(src)) !== null) {
    const isClose = m[1] === '/';
    const name = m[2].toLowerCase();
    const attrs = m[3] || '';
    const isSelf = m[4] === '/' || VOID_TAGS.has(name);
    if (dropTag !== null) {
      if (name === dropTag && !isSelf) {
        if (!isClose) dropDepth += 1;
        else {
          dropDepth -= 1;
          if (dropDepth === 0) {
            dropTag = null;
            last = m.index + m[0].length;
          }
        }
      }
      continue;
    }
    if (!isClose && SKIP_CHROME_RE.test(attrs)) {
      out.push(src.slice(last, m.index));
      if (isSelf) last = m.index + m[0].length;
      else {
        dropTag = name;
        dropDepth = 1;
      }
    }
  }
  if (dropTag === null) out.push(src.slice(last));
  return out.join('');
}

function detectLanguage(doc, htmlText) {
  const slug = String(doc.id || doc.slug || '');
  const title = String(doc.title || '');
  const combined = `${slug} ${title}`.replace(/_/g, ' ');

  // Skip true multi-language combined flyers (e.g. 8-language single flyer) from single-lang mapping
  if (/\b\d+-language\b/i.test(title)) return null;

  // Check strong filename prefixes first (e.g. p302_fre..., 34_01_acholi..., 64_ar_...)
  if (/(?:^|[_\s-])(ar|arab|arabic|ara)(?:[_\s-]|$)/i.test(slug)) return 'ar';
  if (/(?:^|[_\s-])(es|esp|spanish)(?:[_\s-]|$)/i.test(slug)) return 'es';
  if (/(?:^|[_\s-])(fr|fre|french)(?:[_\s-]|$)/i.test(slug)) return 'fr';
  if (/(?:^|[_\s-])(pt|port|portuguese)(?:[_\s-]|$)/i.test(slug)) return 'pt';
  if (/(?:^|[_\s-])(so|som|somali)(?:[_\s-]|$)/i.test(slug)) return 'so';
  if (/(?:^|[_\s-])(vi|vie|vietnamese)(?:[_\s-]|$)/i.test(slug)) return 'vi';
  if (/(?:^|[_\s-])(km|khm|khmer)(?:[_\s-]|$)/i.test(slug)) return 'km';
  if (/(?:^|[_\s-])(ach|acholi)(?:[_\s-]|$)/i.test(slug)) return 'ach';
  if (/(?:^|[_\s-])(engl|english)(?:[_\s-]|$)/i.test(slug)) return 'en';
  if (/p302_fre/i.test(slug)) return 'fr';
  if (/p302_khm/i.test(slug)) return 'km';
  if (/p302_som/i.test(slug)) return 'so';
  if (/p302_vie/i.test(slug)) return 'vi';

  for (const [code, re] of LANG_DETECTORS) {
    if (re.test(combined)) return code;
  }

  // Fallback to <html lang="...">
  const lm = /<html\b[^>]*\blang\s*=\s*["']([a-z]{2,3})(?:-[a-z0-9]+)?["']/i.exec(htmlText || '');
  if (lm && TARGET_LANGS.includes(lm[1].toLowerCase())) return lm[1].toLowerCase();
  return 'en';
}

function classifyFamily(doc) {
  const s = `${doc.id || doc.slug || ''} ${doc.title || ''}`.toLowerCase();
  if (/title\s*ia|title1_brochure|title1parentbrochure|understandingtitleiprograms/.test(s) && !/list of title i|allocation|reiche|ocean avenue/.test(s)) {
    return { id: 'title_ia_parent_brochure', name: 'Title IA Parent Guide / Brochure' };
  }
  if (/parental[_\s-]+control[_\s-]+options/.test(s)) {
    return { id: 'parental_control_options_guide', name: 'Parental Control Options Guide for Families' };
  }
  if (/media[_\s-]+balance/.test(s)) {
    return { id: 'media_balance_well_being_6_12', name: 'Grades 6-12 Family Tips: Media Balance & Well-Being' };
  }
  if (/computer[_\s-]+use[_\s-]+agreement|laptop\/tablet agreement/.test(s)) {
    return { id: 'computer_use_agreement', name: 'Student & Parent Computer Use Agreement' };
  }
  if (/\bpolicy[_\s-]+acaa\b|\bacaa[_\s-]+(acholi|policy|final)\b|portuguese[_\s-]+acaa/.test(s) && !/acaa-r|acaa_r/.test(s)) {
    return { id: 'policy_acaa', name: 'Board Policy ACAA (Harassment & Discrimination)' };
  }
  if (/p517|childcare[_\s-]+letter|family child care letter/.test(s)) {
    return { id: 'p517_family_child_care_letter', name: 'P517 Family Child Care Letter' };
  }
  if (/cep[_\s-]+(arabic|french|income)|household income data/.test(s)) {
    return { id: 'cep_income_form', name: 'CEP Provision II Household Income Data Form' };
  }
  if (/kindergarten[_\s-]+flyer|kindergarten enrollment flyer|jardín de infantes|jardin de infantes/.test(s)) {
    return { id: 'kindergarten_enrollment_flyer', name: 'Kindergarten Enrollment Flyer (2024-2025)' };
  }
  if (/early[_\s-]+college/.test(s) && /spanish|summary/.test(s)) {
    return { id: 'usm_early_college_summary', name: 'Dual-Enrollment / USM Early College Summary Sheet' };
  }
  return null;
}

function extractTermsFromHtml(rawHtml) {
  const cleaned = stripInjectedChrome(rawHtml);
  const terms = [];
  const mainM = /<main\b[^>]*>([\s\S]*?)<\/main>/i.exec(cleaned);
  const scope = mainM ? mainM[1] : cleaned;

  const headingRe = /<(h[1-3])\b[^>]*>([\s\S]*?)<\/\1>/gi;
  let m;
  let hi = 0;
  while ((m = headingRe.exec(scope)) !== null) {
    const txt = stripTags(m[2]);
    if (!txt || txt.length > 220) continue;
    if (/^(?:accessibility check|table of contents|unsigned human review|important notice|recovered source visuals|draft extracted)/i.test(txt)) continue;
    terms.push({ type: `heading_${m[1].toLowerCase()}`, idx: hi, text: txt });
    hi += 1;
  }

  const thRe = /<th\b[^>]*\bscope\s*=\s*["']col["'][^>]*>([\s\S]*?)<\/th>/gi;
  let ti = 0;
  while ((m = thRe.exec(scope)) !== null) {
    const txt = stripTags(m[1]);
    if (!txt || txt.length > 100) continue;
    terms.push({ type: 'table_col_header', idx: ti, text: txt });
    ti += 1;
  }
  return terms;
}

function csvSafe(value) {
  let s = String(value == null ? '' : value).replace(/\r?\n/g, ' ').trim();
  if (s && /^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  if (/[",\r\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

function loadDocs(showcaseDir) {
  const manifestPath = path.join(showcaseDir, 'showcase_manifest.json');
  if (fs.existsSync(manifestPath)) {
    const man = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
    if (Array.isArray(man.docs)) return man.docs;
  }
  const remDir = path.join(showcaseDir, 'remediated_documents');
  if (!fs.existsSync(remDir)) return [];
  return fs.readdirSync(remDir, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => ({
      id: d.name,
      title: d.name,
      qualityGate: 'READY_FOR_HUMAN_QA',
      afterUrl: `remediated_documents/${d.name}/03_ACCESSIBLE_WEB_VERSION.html`,
    }));
}

function resolveDocHtmlPath(showcaseDir, doc) {
  const candidates = [];
  if (doc.afterUrl) candidates.push(path.join(showcaseDir, doc.afterUrl));
  const id = doc.id || doc.slug || '';
  if (id) {
    candidates.push(path.join(showcaseDir, 'remediated_documents', id, '03_ACCESSIBLE_WEB_VERSION.html'));
    candidates.push(path.join(showcaseDir, 'remediated_documents', id, '01_ACCESSIBLE_HTML_PREFERRED.html'));
  }
  for (const c of candidates) {
    if (fs.existsSync(c) && fs.statSync(c).isFile()) return c;
  }
  return '';
}

function main() {
  const args = parseArgs(process.argv);
  const showcaseDir = path.resolve(args.dir);
  const outCsv = path.resolve(args.out);
  const docs = loadDocs(showcaseDir);

  const families = new Map();
  const skippedDocs = [];
  let matchedDocs = 0;

  for (const doc of docs) {
    const fam = classifyFamily(doc);
    if (!fam) continue;
    const htmlPath = resolveDocHtmlPath(showcaseDir, doc);
    if (!htmlPath) {
      skippedDocs.push({ id: doc.id, reason: 'missing_html' });
      continue;
    }
    const rawHtml = fs.readFileSync(htmlPath, 'utf8');
    const lang = detectLanguage(doc, rawHtml);
    if (!lang) {
      skippedDocs.push({ id: doc.id, reason: 'multi_lang_combined_or_unknown' });
      continue;
    }
    if (doc.qualityGate === 'REQUIRES_RE_EXTRACTION') {
      skippedDocs.push({ id: doc.id, lang, family: fam.id, reason: 'gated_requires_re_extraction' });
      continue;
    }
    // Prefer canonical primary sibling per language if duplicates exist (e.g. Title IA: 54 over 131; ACAA: 334 over 450)
    if (!families.has(fam.id)) {
      families.set(fam.id, { id: fam.id, name: fam.name, byLang: new Map(), docs: [] });
    }
    const fObj = families.get(fam.id);
    const terms = extractTermsFromHtml(rawHtml);
    fObj.docs.push({ id: doc.id, title: doc.title, lang, termCount: terms.length });
    matchedDocs += 1;

    if (doc.id && /^54_pps_title1_parent_guide_brochure$/.test(doc.id)) {
      fObj.byLang.set(lang, { docId: doc.id, title: doc.title, terms, pinned: true });
    } else if (!fObj.byLang.has(lang) || (!fObj.byLang.get(lang).pinned && terms.length > fObj.byLang.get(lang).terms.length)) {
      fObj.byLang.set(lang, { docId: doc.id, title: doc.title, terms });
    }
  }

  const header = [
    'family_id',
    'family_name',
    'entry_type',
    'index',
    'alignment_confidence',
    'source_doc_en',
    ...TARGET_LANGS,
    'notes',
  ];
  const csvRows = [header.join(',')];

  let totalRows = 0;
  const familySummaries = [];

  for (const fObj of Array.from(families.values()).sort((a, b) => a.id.localeCompare(b.id))) {
    const langsPresent = Array.from(fObj.byLang.keys()).sort();
    // Always emit a verified document-title row first
    const titleRow = {
      family_id: fObj.id,
      family_name: fObj.name,
      entry_type: 'document_title',
      index: 0,
      alignment_confidence: fObj.byLang.has('en') ? 'exact_family_title' : 'no_en_anchor',
      source_doc_en: fObj.byLang.get('en')?.docId || '',
      notes: `languages=${langsPresent.join('|')}`,
    };
    for (const lc of TARGET_LANGS) {
      titleRow[lc] = fObj.byLang.get(lc)?.title || '';
    }
    csvRows.push(header.map((k) => csvSafe(titleRow[k] || '')).join(','));
    totalRows += 1;

    // Align h1-h3 headings and table column headers by type + index
    const types = ['heading_h1', 'heading_h2', 'heading_h3', 'table_col_header'];
    let famEntries = 0;
    for (const t of types) {
      const countsByLang = {};
      let maxIdx = 0;
      for (const [lc, entry] of fObj.byLang.entries()) {
        const list = entry.terms.filter((x) => x.type === t);
        countsByLang[lc] = list;
        if (list.length > maxIdx) maxIdx = list.length;
      }
      if (maxIdx === 0) continue;
      const nonEmptyCounts = new Set(Object.values(countsByLang).filter((a) => a.length > 0).map((a) => a.length));
      const conf = !fObj.byLang.has('en')
        ? 'no_en_anchor'
        : (nonEmptyCounts.size === 1 ? 'exact_positional_match' : 'partial_positional_review');

      for (let i = 0; i < Math.min(maxIdx, 40); i += 1) {
        const row = {
          family_id: fObj.id,
          family_name: fObj.name,
          entry_type: t,
          index: i + 1,
          alignment_confidence: conf,
          source_doc_en: fObj.byLang.get('en')?.docId || '',
          notes: conf === 'partial_positional_review'
            ? 'verify positional alignment against source PDF'
            : (conf === 'no_en_anchor' ? 'official non-EN sibling pair without EN anchor' : ''),
        };
        let nonEmpty = 0;
        for (const lc of TARGET_LANGS) {
          const val = countsByLang[lc]?.[i]?.text || '';
          row[lc] = val;
          if (val) nonEmpty += 1;
        }
        // Only keep rows with >= 2 languages or EN source
        if (nonEmpty >= 2 || row.en) {
          csvRows.push(header.map((k) => csvSafe(row[k] || '')).join(','));
          totalRows += 1;
          famEntries += 1;
        }
      }
    }
    familySummaries.push({
      family: fObj.id,
      name: fObj.name,
      docsIncluded: fObj.docs.length,
      languagesPresent: langsPresent,
      entriesExtracted: famEntries,
    });
  }

  fs.mkdirSync(path.dirname(outCsv), { recursive: true });
  // UTF-8 BOM for clean Excel opening of Arabic/Khmer/Vietnamese/French/Spanish/Portuguese
  fs.writeFileSync(outCsv, '\uFEFF' + csvRows.join('\n') + '\n', 'utf8');

  const summary = {
    schema: 'alloflow.official_glossary_extract.v1',
    showcaseDir: path.basename(showcaseDir),
    outCsv: path.basename(outCsv),
    families: familySummaries.length,
    officialDocsMatched: matchedDocs,
    skippedDocs,
    totalCsvRows: totalRows,
    familySummaries,
  };
  if (args.json) {
    console.log(JSON.stringify(summary, null, 2));
  } else {
    console.log(`Extracted ${totalRows} verbatim glossary rows across ${familySummaries.length} families (${matchedDocs} official docs, ${skippedDocs.length} skipped) -> ${outCsv}`);
  }
}

main();
