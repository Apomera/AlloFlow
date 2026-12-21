#!/usr/bin/env node
/**
 * Fail-closed QA & hygiene gate for PPS Accessibility Showcase packages (v8 / v9+).
 * Read-only: exits 0 if no P0 blockers remain, exit 1 if P0 defects are detected.
 *
 * Usage:
 *   node docs/pps-showcase-v9-drafts/audit_pps_v9_gate.cjs <path-to-showcase-dir> [--json]
 */
'use strict';

const fs = require('fs');
const path = require('path');

const args = process.argv.slice(2);
const asJson = args.includes('--json');
const targetDir = args.find(a => !a.startsWith('--'));
if (!targetDir || !fs.existsSync(targetDir)) {
  console.error('Usage: node audit_pps_v9_gate.cjs <showcase-dir> [--json]');
  process.exit(2);
}

const stripHtml = s => s
  .replace(/<script[\s\S]*?<\/script>/gi, ' ')
  .replace(/<style[\s\S]*?<\/style>/gi, ' ')
  .replace(/<[^>]+>/g, ' ')
  .replace(/&nbsp;/g, ' ')
  .replace(/&amp;/g, '&')
  .replace(/\s+/g, ' ')
  .trim();

const stripCalendarWeekdays = s => s
  .replace(/\b(?:S\s+M\s+T\s+W\s+T\s+F\s+S|M\s+T\s+W\s+T\s+F|F\s+S\s+S\s+M\s+T\s+W)(?:\s+(?:S\s+M\s+T\s+W\s+T\s+F\s+S|M\s+T\s+W\s+T\s+F|F\s+S\s+S\s+M\s+T\s+W))*\b/g, ' ');

const parseCsvRow = (line) => {
  const out = []; let cur = ''; let inQ = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (inQ) {
      if (c === '"' && line[i + 1] === '"') { cur += '"'; i++; }
      else if (c === '"') inQ = false;
      else cur += c;
    } else {
      if (c === '"') inQ = true;
      else if (c === ',') { out.push(cur); cur = ''; }
      else cur += c;
    }
  }
  out.push(cur);
  return out;
};

const tierBySlug = new Map();
const urlToSlugs = new Map();
let manifestMetrics = null;
let manifestRowsCount = 0;

const remDir = path.join(targetDir, 'remediated_documents');
const mlDir = path.join(targetDir, 'multilingual');
const catPath = path.join(targetDir, 'compare_catalog.json');
const startPath = path.join(targetDir, '00_START_HERE.html');
const execPath = path.join(targetDir, '01_EXECUTIVE_SUMMARY_FOR_PPS_LEADERSHIP.html');
const readmePath = path.join(targetDir, 'README.txt');
const csvPath = path.join(targetDir, 'FINALSITE_UPLOAD_MANIFEST.csv');
const reqPath = path.join(targetDir, 'REQUEST_ACCESSIBLE_COPY.html');

const p0 = [];
const p1 = [];
const metrics = {};

const cat = fs.existsSync(catPath) ? JSON.parse(fs.readFileSync(catPath, 'utf8')) : null;
const remDirs = fs.existsSync(remDir)
  ? fs.readdirSync(remDir, { withFileTypes: true }).filter(e => e.isDirectory()).map(e => e.name)
  : [];
const docCount = remDirs.length;
metrics.remediatedDirCount = docCount;
metrics.catalogCount = cat ? (cat.docs || []).length : null;

// Pre-load Finalsite manifest so English checks can report active vs. archive tiers
if (fs.existsSync(csvPath)) {
  const lines = fs.readFileSync(csvPath, 'utf8').replace(/^\uFEFF/, '').split(/\r?\n/).filter(Boolean);
  const hdr = parseCsvRow(lines[0]).map(h => h.trim().toLowerCase());
  const slugIdx = hdr.indexOf('docslug') >= 0 ? hdr.indexOf('docslug') : 1;
  const tierIdx = hdr.indexOf('triagetier');
  const urlIdx = hdr.indexOf('matchedliveurl') >= 0 ? hdr.indexOf('matchedliveurl') : 6;
  const uuidIdx = hdr.indexOf('matchedfinalsiteuuid') >= 0 ? hdr.indexOf('matchedfinalsiteuuid') : 7;
  let matchedUrl = 0;
  let matchedUuid = 0;
  for (let i = 1; i < lines.length; i++) {
    const cols = parseCsvRow(lines[i]);
    const slug = (cols[slugIdx] || '').trim();
    const tier = tierIdx >= 0 ? (cols[tierIdx] || '').trim() : 'UNCLASSIFIED';
    const url = (cols[urlIdx] || '').trim();
    const uuid = (cols[uuidIdx] || '').trim();
    if (slug) tierBySlug.set(slug, tier || 'UNCLASSIFIED');
    if (url) {
      matchedUrl++;
      if (!urlToSlugs.has(url)) urlToSlugs.set(url, []);
      if (slug) urlToSlugs.get(url).push(slug);
    }
    if (uuid) matchedUuid++;
  }
  manifestRowsCount = lines.length - 1;
  const dupUrlGroups = [...urlToSlugs.values()].filter(arr => arr.length > 1);
  manifestMetrics = {
    rows: manifestRowsCount,
    matchedUrl,
    matchedUuid,
    unmatchedUrl: manifestRowsCount - matchedUrl,
    duplicateMatchedUrlGroups: dupUrlGroups.length,
  };
}

// 1. Count reconciliation across top-level files
if (!cat) {
  p0.push('Missing compare_catalog.json');
} else if (cat.docs.length !== docCount || cat.count !== docCount) {
  p0.push(`Count mismatch: remediated_documents=${docCount}, catalog.count=${cat.count}, catalog.docs=${cat.docs.length}`);
}

const docCountStr = String(docCount);
if (fs.existsSync(startPath)) {
  const sh = fs.readFileSync(startPath, 'utf8');
  const staleMatches = [...new Set((sh.match(/\b(?:313|513|713|967)\b(?=\s+(?:unique|live|v\d|\/))/gi) || []))];
  const heroNums = sh.slice(0, 12000).match(/(\d[\d,]*)\s+Unique Docs/i);
  if (heroNums && heroNums[1].replace(/,/g, '') !== docCountStr) {
    p0.push(`00_START_HERE.html hero says "${heroNums[0]}" but disk has ${docCount} docs`);
  }
  if (staleMatches.length) {
    p1.push(`00_START_HERE.html contains potential stale doc-count references: ${staleMatches.join(', ')}`);
  }
}

if (fs.existsSync(readmePath)) {
  const rm = fs.readFileSync(readmePath, 'utf8');
  const rmMatch = rm.match(/Contains\s+(\d+)\s+unique/i);
  if (rmMatch && Number(rmMatch[1]) !== docCount) {
    p0.push(`README.txt says ${rmMatch[1]} unique docs, disk has ${docCount}`);
  }
}

if (fs.existsSync(execPath)) {
  const ex = fs.readFileSync(execPath, 'utf8');
  const h2Nums = [...ex.matchAll(/<h2[^>]*>\s*(\d+)\./gi)].map(m => m[1]);
  const dupH2 = h2Nums.filter((n, i) => h2Nums.indexOf(n) !== i);
  if (dupH2.length) p1.push(`01_EXECUTIVE_SUMMARY_FOR_PPS_LEADERSHIP.html has duplicate h2 section numbers: ${[...new Set(dupH2)].join(', ')}`);
  if (/16\s+months/i.test(ex)) p1.push('01_EXECUTIVE_SUMMARY_FOR_PPS_LEADERSHIP.html says "16 months" (check days remaining until April 26, 2027)');
  const audioHigh = ex.match(/7-Language Audio[\s\S]{0,220}\$(1[5-9]|[2-9]\d),000/i);
  if (audioHigh) p1.push('01_EXECUTIVE_SUMMARY_FOR_PPS_LEADERSHIP.html prices synthetic TTS audio at $15K+ (overstates TTS vs. studio narration)');
}

// 2. Per-doc structural quality checks
let zeroTableLong = 0;
let zeroImgBatch = 0;
let missingEqualAccess = 0;
let missingOriginal = 0;
let garbledCount = 0;
let flattenedPageMarkers = 0;
let aiAwaitsTemplate = 0;
let oversizedFiles = [];
const zeroTableSamples = [];
const garbledSamples = [];
const missingOrigList = [];
const zeroTableByTier = {};
const garbledByTier = {};
const flattenedByTier = {};
const bump = (map, k) => { map[k] = (map[k] || 0) + 1; };

for (const d of remDirs) {
  const tier = tierBySlug.get(d) || 'UNCLASSIFIED';
  const dp = path.join(remDir, d);
  const files = fs.readdirSync(dp);
  for (const f of files) {
    const sz = fs.statSync(path.join(dp, f)).size;
    if (sz > 25 * 1024 * 1024) oversizedFiles.push(`${d}/${f} (${(sz / 1048576).toFixed(1)} MiB)`);
  }
  if (!files.some(f => f.startsWith('01_ORIGINAL'))) {
    missingOriginal++;
    missingOrigList.push(d);
  }
  const webPath = path.join(dp, '03_ACCESSIBLE_WEB_VERSION.html');
  if (fs.existsSync(webPath)) {
    const h = fs.readFileSync(webPath, 'utf8');
    const main = (h.match(/<main[^>]*>([\s\S]*?)<\/main>/i) || ['', h])[1];
    const txt = stripHtml(main);
    const words = txt ? txt.split(/\s+/).length : 0;
    const tables = (main.match(/<table\b/gi) || []).length;
    const imgs = (main.match(/<img\b/gi) || []).length;
    if (tables === 0 && words > 3000) {
      zeroTableLong++;
      bump(zeroTableByTier, tier);
      if (zeroTableSamples.length < 10) zeroTableSamples.push(`${d} (${words}w, ${tier})`);
    }
    if (tables === 0 && imgs === 0 && words > 500 && /\bPage\s+[1-9]\d*\b/.test(txt)) {
      flattenedPageMarkers++;
      bump(flattenedByTier, tier);
    }
    if (imgs === 0 && words > 5000) zeroImgBatch++;
    if (/(?:\b[A-Za-z]\s+){5,}[A-Za-z]\b|(?:\b\d\s+:\s+\d\b)/.test(stripCalendarWeekdays(txt))) {
      garbledCount++;
      bump(garbledByTier, tier);
      if (garbledSamples.length < 10) garbledSamples.push(`${d} (${tier})`);
    }
  }
  const repPath = path.join(dp, '05_ACCESSIBILITY_CHECK_REPORT.html');
  if (fs.existsSync(repPath)) {
    const r = fs.readFileSync(repPath, 'utf8');
    if (!/Equal Access/i.test(r)) missingEqualAccess++;
    if (/Complete the AI semantic review/i.test(r)) aiAwaitsTemplate++;
  }
}

const activeCount = (map) => Object.entries(map).reduce((s, [k, v]) => s + (/^T[123]_/.test(k) ? v : 0), 0);
metrics.english = {
  missingOriginal,
  oversizedOver25MiB: oversizedFiles.length,
  zeroTableOver3000Words: zeroTableLong,
  zeroTableByTier,
  flattenedPageMarkersNoTablesNoImgs: flattenedPageMarkers,
  flattenedByTier,
  longZeroImageOver5000Words: zeroImgBatch,
  garbledKerningDocs: garbledCount,
  garbledByTier,
  missingEqualAccessReports: missingEqualAccess,
  reportsSayingCompleteAiReview: aiAwaitsTemplate,
};

const ztActive = tierBySlug.size ? ` (${activeCount(zeroTableByTier)} active T1–T3)` : '';
const gkActive = tierBySlug.size ? ` (${activeCount(garbledByTier)} active T1–T3)` : '';
if (zeroTableLong > 0) p0.push(`${zeroTableLong} long docs (>3,000 words) have 0 <table> tags${ztActive} (e.g., ${zeroTableSamples.slice(0, 5).join(', ')})`);
if (garbledCount > 0) p0.push(`${garbledCount} English docs contain spaced/kerning-garbled text${gkActive} (e.g., ${garbledSamples.slice(0, 5).join(', ')})`);
if (flattenedPageMarkers > 0) p1.push(`${flattenedPageMarkers} docs (>500w) have literal "Page N" markers with 0 tables and 0 images`);
if (missingEqualAccess > 0) p1.push(`${missingEqualAccess} reports omit IBM Equal Access verification`);
if (missingOriginal > 0) p1.push(`${missingOriginal} doc folder(s) missing 01_ORIGINAL*: ${missingOrigList.slice(0, 5).join(', ')}`);
if (oversizedFiles.length > 0) p1.push(`${oversizedFiles.length} file(s) exceed Cloudflare Pages 25 MiB limit: ${oversizedFiles.slice(0, 3).join(', ')}`);

// 3. Multilingual hygiene & fidelity checks
if (fs.existsSync(mlDir)) {
  const mlSlugs = fs.readdirSync(mlDir, { withFileTypes: true })
    .filter(e => e.isDirectory() && e.name !== 'mmc_reviewed_drop')
    .map(e => e.name);
  const fppsInMl = mlSlugs.filter(s => /fpps/i.test(s));
  const expiredInMl = mlSlugs.filter(s => /(?:201[5-9]|202[0-3]|_22_23|_23_24|_24_25|2024_2025|2024_25|2023_24|sy24|cep_income_form|elem_allergen_lunch|sbhc_enrollment|high_school_choice_lottery_rules_final_posting_septemb)/i.test(s));
  let mlGarbled = [];
  let mlRawBrf = 0;
  let mlFails = 0;
  let mlWarns = 0;

  for (const s of mlSlugs) {
    const enP = path.join(mlDir, s, 'accessible_en.html');
    if (fs.existsSync(enP)) {
      const h = fs.readFileSync(enP, 'utf8');
      const main = (h.match(/<main[^>]*>([\s\S]*?)<\/main>/i) || ['', h])[1]
        .replace(/<section[^>]*data-allo-audio-bar="1"[\s\S]*?<\/section>/gi, ' ');
      if (/(?:\b[A-Za-z]\s+){4,}[A-Za-z]\b|(?:\b\d\s+:\s+\d\b)/.test(stripCalendarWeekdays(stripHtml(main)))) mlGarbled.push(s);
    }
    const brfP = path.join(mlDir, s, 'braille_en.brf');
    if (fs.existsSync(brfP)) {
      const brf = fs.readFileSync(brfP, 'utf8').slice(0, 500);
      if (/SKIP TO MAIN CONTENT|\.<,IMAGE/i.test(brf)) mlRawBrf++;
    }
  }
  const mlHubP = path.join(mlDir, '00_START_HERE.html');
  if (fs.existsSync(mlHubP)) {
    const hub = fs.readFileSync(mlHubP, 'utf8');
    mlFails = (hub.match(/<td[^>]*>\s*failed\b[^<]*<\/td>/gi) || []).length;
    mlWarns = (hub.match(/<td[^>]*>\s*warn\b[^<]*<\/td>/gi) || []).length;
  }

  metrics.multilingual = {
    docCount: mlSlugs.length,
    fppsOutOfScope: fppsInMl.length,
    expiredHeuristic: expiredInMl.length,
    garbledEnglishSources: mlGarbled.length,
    rawUiChromeInBrf: mlRawBrf,
    matrixFidelityFailed: mlFails,
    matrixFidelityWarn: mlWarns,
  };

  if (mlGarbled.length > 0) p0.push(`${mlGarbled.length} multilingual doc(s) built from garbled English text: ${mlGarbled.join(', ')}`);
  if (mlFails > 0) p0.push(`${mlFails} multilingual edition(s) marked "failed" in multilingual/00_START_HERE.html`);
  if (fppsInMl.length > 0) p1.push(`${fppsInMl.length} FPPS doc(s) bundled inside PPS multilingual/: ${fppsInMl.join(', ')}`);
  if (expiredInMl.length > 0) p1.push(`${expiredInMl.length} likely expired/prior-year doc(s) inside multilingual/ (move to archive/review)`);
  if (mlRawBrf > 0) p1.push(`${mlRawBrf} .brf Braille file(s) contain raw UI chrome/alt markers (SKIP TO MAIN CONTENT / IMAGE)`);
  if (mlWarns > 0) p1.push(`${mlWarns} multilingual edition(s) carry fidelity warnings (e.g., rtl-physical-css / untranslated leakage)`);
}

// 4. Finalsite upload manifest checks (computed during pre-load above)
if (manifestMetrics) {
  metrics.manifest = manifestMetrics;
  if (manifestRowsCount !== docCount) p0.push(`FINALSITE_UPLOAD_MANIFEST.csv rows=${manifestRowsCount} != remediated_documents=${docCount}`);
  if (manifestMetrics.unmatchedUrl > 0) p1.push(`FINALSITE_UPLOAD_MANIFEST.csv has ${manifestMetrics.unmatchedUrl}/${manifestRowsCount} unmatched live URLs (Day-1 CMS CSV needed)`);
  if (manifestMetrics.duplicateMatchedUrlGroups > 0) {
    const dupPairs = [...urlToSlugs.values()].filter(a => a.length > 1).map(a => a.map(s => s.split('_')[0]).join('/'));
    p1.push(`FINALSITE_UPLOAD_MANIFEST.csv has ${manifestMetrics.duplicateMatchedUrlGroups} duplicate MatchedLiveURL group(s) (disambiguate Agenda vs. Packet: ${dupPairs.join(', ')})`);
  }
}

// 5. REQUEST_ACCESSIBLE_COPY.html email-OR-phone conflict check
if (fs.existsSync(reqPath)) {
  const rq = fs.readFileSync(reqPath, 'utf8');
  if (/Email Address \(or Phone Number/i.test(rq) && /id="reqEmail"[^>]*\brequired\b/i.test(rq)) {
    p0.push('REQUEST_ACCESSIBLE_COPY.html says "Email Address (or Phone Number)" but marks reqEmail required (blocks phone-only users)');
  }
}

const out = { targetDir, pass: p0.length === 0, p0Count: p0.length, p1Count: p1.length, metrics, p0, p1 };
if (asJson) {
  console.log(JSON.stringify(out, null, 2));
} else {
  console.log(`PPS Showcase Gate Audit — ${targetDir}`);
  console.log(`Result: ${out.pass ? 'PASS (0 P0 blockers)' : `FAIL (${p0.length} P0 blocker(s), ${p1.length} P1 warning(s))`}`);
  console.log('\nMetrics:', JSON.stringify(metrics, null, 2));
  if (p0.length) {
    console.log('\nP0 Blockers (must fix before handing to human reviewers):');
    p0.forEach(x => console.log('  [P0] ' + x));
  }
  if (p1.length) {
    console.log('\nP1 Warnings / Hygiene Items:');
    p1.forEach(x => console.log('  [P1] ' + x));
  }
}
process.exit(out.pass ? 0 : 1);
