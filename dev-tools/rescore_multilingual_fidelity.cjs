#!/usr/bin/env node
/**
 * District-agnostic multilingual fidelity rescoring CLI.
 *
 * Scans <dir>/multilingual/<slug>/accessible_*.html (comparing each translated
 * edition against accessible_en.html after stripping injected AlloFlow chrome)
 * using desktop/mcp/multilingual_translation_kit.cjs.
 *
 * Usage:
 *   node dev-tools/rescore_multilingual_fidelity.cjs --dir <showcase-dir> [options]
 *
 * Options:
 *   --dir <path>                 Showcase root containing multilingual/ (required)
 *   --archived-prefixes <csv>    Optional comma-separated slug prefixes to treat as archived
 *   --archived-slugs <path|csv>  Optional JSON file or comma-separated list of archived slugs
 *   --out <path>                 Write full JSON report atomically to file
 *   --json                       Print JSON summary to stdout
 *   --fail-on-active-error       Exit 1 if any non-archived edition fails hard checks
 *   --help, -h                   Show this help text
 */
'use strict';

const fs = require('node:fs');
const path = require('node:path');

const Kit = require(path.resolve(__dirname, '..', 'desktop', 'mcp', 'multilingual_translation_kit.cjs'));

const VOID_TAGS = new Set([
  'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta',
  'param', 'source', 'track', 'wbr',
]);

const CHROME_ATTR_RE = /\b(?:data-allo-lang-switcher|data-allo-audio-bar|data-allo-translation-note|data-allo-bilingual-review|data-allo-bi-en-pane|data-allo-low-vision-bar|data-allo-brf-link|data-allo-epub-link|data-allo-review-chrome)\b|\bid="(?:allo-bi-en-pane|allo-bi-panel)"|\bclass="[^"]*\b(?:allo-lang-switcher|allo-translation-draft-banner|allo-bi-wrap|allo-bi-en-pane|allo-lv-bar|skip-link)\b[^"]*"/i;

const ARCHIVE_BANNER_RE = /data-allo-archive-exempt\s*=\s*["']?1["']?|ARCHIVE_EXEMPT_35_201/i;

const SKIP_DIRS = new Set(['mmc_reviewed_drop']);

// Linear-time balanced element remover for injected AlloFlow chrome (zero JSDOM overhead).
function removeBalancedElements(html, shouldDrop) {
  const tagRe = /<(\/?)([a-zA-Z][a-zA-Z0-9-]*)(\b[^>]*?)?(\/?)>/g;
  let out = '';
  let last = 0;
  let dropTag = null;
  let dropDepth = 0;
  let m;
  while ((m = tagRe.exec(html)) !== null) {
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
    if (!isClose && shouldDrop(name, attrs)) {
      out += html.slice(last, m.index);
      if (isSelf) {
        last = m.index + m[0].length;
      } else {
        dropTag = name;
        dropDepth = 1;
      }
    }
  }
  if (dropTag === null) out += html.slice(last);
  return out;
}

function stripChrome(html) {
  const withoutScripts = String(html || '')
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, '');
  return removeBalancedElements(withoutScripts, (_name, attrs) => CHROME_ATTR_RE.test(attrs));
}

function extractCompactDigits(html) {
  const txt = Kit.normalizeLocalizedDigits(String(html || '').replace(/<[^>]+>/g, ' '));
  const collapsed = txt.replace(/\b(\d)\s+(?=\d\b)/g, '$1').replace(/\s*:\s*/g, ':');
  const set = new Set();
  for (const m of collapsed.match(/\d[\d,.:/%-]*\d|\b\d{2,}\b/g) || []) {
    set.add(m.replace(/[,.:/-]+$/g, ''));
  }
  return set;
}

function loadArchivedSlugs(showcaseDir, opts) {
  const slugSet = new Set();
  const prefixes = Array.isArray(opts.archivedPrefixes)
    ? opts.archivedPrefixes.map((p) => String(p || '').trim()).filter(Boolean)
    : [];

  if (opts.archivedSlugs instanceof Set) {
    for (const s of opts.archivedSlugs) if (s) slugSet.add(String(s).trim());
  } else if (Array.isArray(opts.archivedSlugs)) {
    for (const s of opts.archivedSlugs) if (s) slugSet.add(String(s).trim());
  } else if (typeof opts.archivedSlugs === 'string' && opts.archivedSlugs.trim()) {
    const raw = opts.archivedSlugs.trim();
    if (fs.existsSync(raw)) {
      const parsed = JSON.parse(fs.readFileSync(raw, 'utf8'));
      const arr = Array.isArray(parsed)
        ? parsed
        : (parsed.archivedSlugs || parsed.slugs || parsed.ids || []);
      for (const s of arr) if (s) slugSet.add(String(s).trim());
    } else {
      for (const s of raw.split(',')) if (s.trim()) slugSet.add(s.trim());
    }
  }

  // Auto-detect archive-exempt slugs from showcase_manifest.json when present.
  const manifestPath = path.join(showcaseDir, 'showcase_manifest.json');
  if (fs.existsSync(manifestPath)) {
    try {
      const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
      const docs = Array.isArray(manifest) ? manifest : (manifest.docs || manifest.documents || []);
      for (const d of docs) {
        if (!d || typeof d !== 'object') continue;
        const isArch = d.triageTier === 'ARCHIVE_EXEMPT_35_201' || d.archived === true;
        if (isArch) {
          if (d.mlSlug) slugSet.add(String(d.mlSlug).trim());
          if (d.id) slugSet.add(String(d.id).trim());
        }
      }
    } catch {
      // Ignore malformed optional manifest; banner/flag detection still runs.
    }
  }

  return { slugSet, prefixes };
}

/**
 * Programmatically rescore all translated editions inside <showcaseDir>/multilingual/.
 * @param {object} opts
 * @param {string} opts.dir Showcase root directory (containing multilingual/)
 * @param {string[]} [opts.archivedPrefixes] Optional slug prefixes treated as archived
 * @param {string|string[]|Set<string>} [opts.archivedSlugs] Optional slug list or JSON path
 * @returns {object} Structured summary and per-doc/per-language fidelity results
 */
function rescoreMultilingualDir(opts = {}) {
  const showcaseDir = path.resolve(String(opts.dir || ''));
  if (!opts.dir || !fs.existsSync(showcaseDir)) {
    throw new Error(`Showcase directory not found: ${opts.dir || '(empty)'}`);
  }
  const mlDir = path.join(showcaseDir, 'multilingual');
  if (!fs.existsSync(mlDir) || !fs.statSync(mlDir).isDirectory()) {
    throw new Error(`Missing multilingual/ directory under: ${showcaseDir}`);
  }

  const { slugSet, prefixes } = loadArchivedSlugs(showcaseDir, opts);
  const dirs = fs.readdirSync(mlDir, { withFileTypes: true })
    .filter((d) => d.isDirectory() && !SKIP_DIRS.has(d.name))
    .map((d) => d.name)
    .sort();

  let totalMlDocs = 0;
  let skippedNoEnglish = 0;
  let totalPassed = 0;
  let totalWarn = 0;
  let totalFailed = 0;
  let activePassed = 0;
  let activeWarn = 0;
  let activeFailed = 0;
  let archivedPassed = 0;
  let archivedWarn = 0;
  let archivedFailed = 0;
  let formatOnlyNumericResolved = 0;

  const failCodeCounts = {};
  const warnCodeCounts = {};
  const docResults = {};
  const failDocs = [];
  const activeFailDocs = [];
  const archivedFailDocs = [];
  const warnLeakDocs = [];

  for (const slug of dirs) {
    const dPath = path.join(mlDir, slug);
    const enPath = path.join(dPath, 'accessible_en.html');
    if (!fs.existsSync(enPath)) {
      skippedNoEnglish += 1;
      continue;
    }

    totalMlDocs += 1;
    const enRaw = fs.readFileSync(enPath, 'utf8');
    const enHtmlClean = stripChrome(enRaw);
    const enCompactNums = extractCompactDigits(enHtmlClean);
    const archived = slugSet.has(slug)
      || prefixes.some((p) => slug.startsWith(p))
      || ARCHIVE_BANNER_RE.test(enRaw);

    const langs = {};
    const files = fs.readdirSync(dPath)
      .filter((f) => /^accessible_(?!en\.)[a-z]+\.html$/i.test(f))
      .sort();

    let docHasFail = false;
    let docHasActiveFail = false;
    let docHasArchivedFail = false;
    const docFailDetails = [];
    const docActiveFailDetails = [];
    const docArchivedFailDetails = [];

    for (const fn of files) {
      const langCode = fn.match(/^accessible_([a-z]+)\.html$/i)[1].toLowerCase();
      const rawHtml = fs.readFileSync(path.join(dPath, fn), 'utf8');
      const cleanHtml = stripChrome(rawHtml);

      const rep = Kit.checkTranslationAccuracy(enHtmlClean, cleanHtml, langCode);
      const findings = Array.isArray(rep.findings) ? rep.findings : [];
      const hardFails = findings.filter((f) => f.severity === 'fail' || f.severity === 'error');
      const warns = findings.filter((f) => f.severity === 'warn' || f.severity === 'warning');

      let numericFormatOnly = false;
      if (hardFails.some((f) => f.code === 'numeric-fidelity-loss')) {
        const tgtCompact = extractCompactDigits(cleanHtml);
        let missingAfterCompact = 0;
        for (const tok of enCompactNums) {
          if (tok.length >= 2 && !tgtCompact.has(tok)) missingAfterCompact += 1;
        }
        if (missingAfterCompact === 0) {
          numericFormatOnly = true;
          formatOnlyNumericResolved += 1;
        }
      }

      const effectiveHardFails = numericFormatOnly
        ? hardFails.filter((f) => f.code !== 'numeric-fidelity-loss')
        : hardFails;

      const status = effectiveHardFails.length > 0 ? 'failed' : (warns.length > 0 ? 'warn' : 'passed');
      const edArchived = archived || ARCHIVE_BANNER_RE.test(rawHtml);

      if (status === 'failed') {
        totalFailed += 1;
        docHasFail = true;
        if (edArchived) {
          archivedFailed += 1;
          docHasArchivedFail = true;
        } else {
          activeFailed += 1;
          docHasActiveFail = true;
        }
        for (const f of effectiveHardFails) {
          failCodeCounts[f.code] = (failCodeCounts[f.code] || 0) + 1;
          const detail = `${langCode}:${f.code}(${(f.sample || []).slice(0, 3).join(',')})`;
          docFailDetails.push(detail);
          if (edArchived) docArchivedFailDetails.push(detail);
          else docActiveFailDetails.push(detail);
        }
      } else if (status === 'warn') {
        totalWarn += 1;
        if (edArchived) archivedWarn += 1; else activeWarn += 1;
      } else {
        totalPassed += 1;
        if (edArchived) archivedPassed += 1; else activePassed += 1;
      }

      for (const w of warns) {
        warnCodeCounts[w.code] = (warnCodeCounts[w.code] || 0) + 1;
        if (w.code === 'untranslated-english-leakage') warnLeakDocs.push(`${slug}:${langCode}`);
      }

      langs[langCode] = {
        status,
        archived: edArchived,
        archivedDisplay: edArchived ? 'archived (§ 35.201)' : null,
        rawStatus: rep.status,
        failCount: effectiveHardFails.length,
        warnCount: warns.length,
        failCodes: effectiveHardFails.map((f) => f.code),
        warnCodes: warns.map((w) => w.code),
        failSamples: effectiveHardFails.map((f) => ({ code: f.code, sample: (f.sample || []).slice(0, 4) })),
        numericFormatOnly,
        retranslateFlagged: rawHtml.includes('data-allo-retranslate-flag="1"'),
      };
    }

    docResults[slug] = langs;
    if (docHasFail) {
      failDocs.push({ slug, archived: docHasArchivedFail && !docHasActiveFail, details: docFailDetails.slice(0, 8) });
      if (docHasActiveFail) activeFailDocs.push({ slug, details: docActiveFailDetails.slice(0, 8) });
      if (docHasArchivedFail) archivedFailDocs.push({ slug, details: docArchivedFailDetails.slice(0, 8) });
    }
  }

  return {
    schema: 'alloflow.multilingual_fidelity_rescore.v1',
    generatedAt: new Date().toISOString(),
    chromeStrippedForScoring: true,
    totalMlDocs,
    skippedNoEnglish,
    totalPassed,
    totalWarn,
    totalFailed,
    activePassed,
    activeWarn,
    activeFailed,
    archivedPassed,
    archivedWarn,
    archivedFailed,
    formatOnlyNumericResolved,
    failCodeCounts,
    warnCodeCounts,
    failDocsCount: failDocs.length,
    activeFailDocsCount: activeFailDocs.length,
    archivedFailDocsCount: archivedFailDocs.length,
    failDocs,
    activeFailDocs,
    archivedFailDocs,
    warnLeakCount: warnLeakDocs.length,
    warnLeakDocs,
    docs: docResults,
  };
}

function parseArgs(argv) {
  const opts = {
    dir: '',
    archivedPrefixes: [],
    archivedSlugs: '',
    out: '',
    json: false,
    failOnActiveError: false,
    help: false,
  };
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === '--help' || a === '-h') opts.help = true;
    else if (a === '--json') opts.json = true;
    else if (a === '--fail-on-active-error') opts.failOnActiveError = true;
    else if (a === '--dir') opts.dir = argv[++i] || '';
    else if (a.startsWith('--dir=')) opts.dir = a.slice(6);
    else if (a === '--archived-prefixes') opts.archivedPrefixes = (argv[++i] || '').split(',').map((s) => s.trim()).filter(Boolean);
    else if (a.startsWith('--archived-prefixes=')) opts.archivedPrefixes = a.slice(20).split(',').map((s) => s.trim()).filter(Boolean);
    else if (a === '--archived-slugs') opts.archivedSlugs = argv[++i] || '';
    else if (a.startsWith('--archived-slugs=')) opts.archivedSlugs = a.slice(17);
    else if (a === '--out') opts.out = argv[++i] || '';
    else if (a.startsWith('--out=')) opts.out = a.slice(6);
    else if (a.startsWith('--')) throw new Error(`Unknown option: ${a}`);
  }
  return opts;
}

function printHelp() {
  console.log([
    'Usage: node dev-tools/rescore_multilingual_fidelity.cjs --dir <showcase-dir> [options]',
    '',
    'Options:',
    '  --dir <path>                 Showcase root containing multilingual/ (required)',
    '  --archived-prefixes <csv>    Comma-separated slug prefixes treated as archived',
    '  --archived-slugs <path|csv>  JSON file or comma-separated list of archived slugs',
    '  --out <path>                 Write full JSON report atomically',
    '  --json                       Print JSON summary to stdout',
    '  --fail-on-active-error       Exit 1 if activeFailed > 0',
    '  --help, -h                   Show this help text',
  ].join('\n'));
}

function writeJsonAtomic(targetPath, data) {
  const abs = path.resolve(targetPath);
  fs.mkdirSync(path.dirname(abs), { recursive: true });
  const tmp = `${abs}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2) + '\n', 'utf8');
  fs.renameSync(tmp, abs);
}

function runCli(argv) {
  let opts;
  try {
    opts = parseArgs(argv);
  } catch (err) {
    console.error(`Error: ${err.message}`);
    process.exit(2);
  }
  if (opts.help) {
    printHelp();
    return 0;
  }
  if (!opts.dir) {
    console.error('Error: --dir <showcase-dir> is required (use --help for usage).');
    process.exit(2);
  }
  let res;
  try {
    res = rescoreMultilingualDir(opts);
  } catch (err) {
    console.error(`Error: ${err.message}`);
    process.exit(2);
  }
  if (opts.out) writeJsonAtomic(opts.out, res);

  const summary = {
    totalMlDocs: res.totalMlDocs,
    skippedNoEnglish: res.skippedNoEnglish,
    totalPassed: res.totalPassed,
    totalWarn: res.totalWarn,
    totalFailed: res.totalFailed,
    activePassed: res.activePassed,
    activeWarn: res.activeWarn,
    activeFailed: res.activeFailed,
    archivedPassed: res.archivedPassed,
    archivedWarn: res.archivedWarn,
    archivedFailed: res.archivedFailed,
    formatOnlyNumericResolved: res.formatOnlyNumericResolved,
    failCodeCounts: res.failCodeCounts,
    warnCodeCounts: res.warnCodeCounts,
    failDocsCount: res.failDocsCount,
    activeFailDocsCount: res.activeFailDocsCount,
    archivedFailDocsCount: res.archivedFailDocsCount,
    activeFailDocs: res.activeFailDocs,
    archivedFailDocs: res.archivedFailDocs,
  };

  if (opts.json) {
    console.log(JSON.stringify(summary, null, 2));
  } else {
    console.log(`Multilingual Fidelity Rescore — ${res.totalMlDocs} doc(s)`);
    console.log(`  Active:   ${res.activePassed} pass / ${res.activeWarn} warn / ${res.activeFailed} fail (${res.activeFailDocsCount} doc(s))`);
    console.log(`  Archived: ${res.archivedPassed} pass / ${res.archivedWarn} warn / ${res.archivedFailed} fail (${res.archivedFailDocsCount} doc(s))`);
    console.log(`  Total:    ${res.totalPassed} pass / ${res.totalWarn} warn / ${res.totalFailed} fail (format-only numeric resolved: ${res.formatOnlyNumericResolved})`);
    if (res.activeFailDocs.length) {
      console.log('  Active fail docs:');
      for (const d of res.activeFailDocs) console.log(`    - ${d.slug}: ${d.details.join('; ')}`);
    }
    if (res.archivedFailDocs.length) {
      console.log('  Archived fail docs:');
      for (const d of res.archivedFailDocs) console.log(`    - ${d.slug}: ${d.details.join('; ')}`);
    }
  }

  return (opts.failOnActiveError && res.activeFailed > 0) ? 1 : 0;
}

if (require.main === module) {
  process.exit(runCli(process.argv.slice(2)));
}

module.exports = {
  rescoreMultilingualDir,
  removeBalancedElements,
  stripChrome,
  extractCompactDigits,
  parseArgs,
  CHROME_ATTR_RE,
  ARCHIVE_BANNER_RE,
};
