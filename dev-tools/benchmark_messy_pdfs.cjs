#!/usr/bin/env node
'use strict';

/**
 * Blind 25-PDF messy-PDF benchmark runner (zero external npm deps, strictly read-only).
 *
 * Usage:
 *   node dev-tools/benchmark_messy_pdfs.cjs
 *   node dev-tools/benchmark_messy_pdfs.cjs --manifest tests/fixtures/messy_pdf_benchmark/manifest.json --markdown
 *   node dev-tools/benchmark_messy_pdfs.cjs --json
 *
 * Never fabricates competitor scores. Equidox, CommonLook, and Adobe Acrobat Pro
 * columns remain explicitly NOT_RUN_REQUIRES_LICENSE unless verified trial outputs
 * are separately recorded under SCOREBOARD_PROTOCOL.md.
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const REPO_ROOT = path.resolve(__dirname, '..');
const DEFAULT_MANIFEST = path.join(REPO_ROOT, 'tests', 'fixtures', 'messy_pdf_benchmark', 'manifest.json');
const COMPETITOR_PLACEHOLDER = 'NOT_RUN_REQUIRES_LICENSE';

function parseArgs(argv) {
  const opts = { manifest: DEFAULT_MANIFEST, format: 'summary' };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--manifest' && argv[i + 1]) {
      opts.manifest = path.resolve(argv[i + 1]);
      i += 1;
    } else if (arg === '--markdown' || arg === '--md') {
      opts.format = 'markdown';
    } else if (arg === '--json') {
      opts.format = 'json';
    } else if (arg === '--help' || arg === '-h') {
      console.log('Usage: node dev-tools/benchmark_messy_pdfs.cjs [--manifest <path>] [--markdown|--json]');
      process.exit(0);
    }
  }
  return opts;
}

function resolveEntryPath(p) {
  if (!p) return null;
  if (path.isAbsolute(p)) return p;
  return path.resolve(REPO_ROOT, p);
}

function sha256File(buf) {
  return crypto.createHash('sha256').update(buf).digest('hex');
}

function countMatches(str, re) {
  const m = str.match(re);
  return m ? m.length : 0;
}

function inspectPdfRaw(filePath) {
  if (!filePath || !fs.existsSync(filePath)) {
    return { exists: false, bytes: 0, sha256: null, pages: null, rawImages: null, hasAcroForm: null, hasStructTree: null, objStm: null };
  }
  const buf = fs.readFileSync(filePath);
  const latin1 = buf.toString('latin1');
  return {
    exists: true,
    bytes: buf.length,
    sha256: sha256File(buf),
    pages: countMatches(latin1, /\/Type\s*\/Page\b(?!\s*s\b)/g),
    rawImages: countMatches(latin1, /\/Subtype\s*\/Image\b/g),
    hasAcroForm: /\/AcroForm\b/.test(latin1),
    hasStructTree: /\/StructTreeRoot\b/.test(latin1),
    objStm: countMatches(latin1, /\/Type\s*\/ObjStm\b/g)
  };
}

function stripTagsToText(html) {
  return html
    .replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;|&#160;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/\s+/g, ' ')
    .trim();
}

function inspectHtml(filePath) {
  if (!filePath || !fs.existsSync(filePath)) {
    return {
      exists: false,
      bytes: 0,
      tables: 0,
      images: 0,
      svgs: 0,
      headings: 0,
      thScope: 0,
      emptyTd: 0,
      spacedKerningHits: 0,
      spacedKerningNonCalendarHits: 0,
      flattenedPageNCount: 0,
      hasLang: false,
      hasTitle: false,
      textLength: 0
    };
  }
  const html = fs.readFileSync(filePath, 'utf8');
  const text = stripTagsToText(html);
  const kernMatches = text.match(/\b(?:[A-Za-z]\s){3,}[A-Za-z]\b/g) || [];
  const nonCalendarKern = kernMatches.filter((m) => !/^M\s+T\s+W\s+T\s+F$/i.test(m.trim()));
  const tdMatches = html.match(/<td\b[^>]*>\s*<\/td>/gi) || [];
  return {
    exists: true,
    bytes: Buffer.byteLength(html, 'utf8'),
    tables: countMatches(html, /<table\b/gi),
    images: countMatches(html, /<img\b/gi),
    svgs: countMatches(html, /<svg\b/gi),
    headings: countMatches(html, /<h[1-6]\b/gi),
    thScope: countMatches(html, /<th\b[^>]*\bscope\s*=/gi),
    emptyTd: tdMatches.length,
    spacedKerningHits: kernMatches.length,
    spacedKerningNonCalendarHits: nonCalendarKern.length,
    flattenedPageNCount: countMatches(text, /\bPage\s+\d+\b/gi),
    hasLang: /<html\b[^>]*\blang\s*=\s*["'][^"']+["']/i.test(html),
    hasTitle: /<title\b[^>]*>\s*\S[\s\S]*?<\/title>/i.test(html),
    textLength: text.length
  };
}

function evaluateRescueHeuristic(entry, orig, html, pdf) {
  const reasons = [];
  if (!orig.exists) {
    reasons.push('missing_original_pdf');
    return { developerRescueRequired: true, reasons };
  }
  if (entry.expectsOcr && (!html.exists || !pdf.exists)) {
    reasons.push('pending_ocr_or_vision_transcription');
  } else {
    if (!html.exists) reasons.push('missing_rebuilt_html');
    if (!pdf.exists) reasons.push('missing_rebuilt_pdf');
  }
  if (html.exists) {
    if (html.spacedKerningNonCalendarHits >= 3) reasons.push('non_calendar_kerning_runs');
    if (entry.expectsTables && html.tables === 0) reasons.push('expected_tables_missing_in_html');
    if (entry.expectsImages && html.images === 0 && html.svgs === 0) reasons.push('expected_visuals_missing_in_html');
    if (html.emptyTd > 0) reasons.push('empty_td_cells_pdfua2_risk');
    if (html.textLength >= 1500 && html.headings === 0) reasons.push('no_headings_in_long_doc');
    if (!html.hasLang) reasons.push('missing_html_lang');
    if (!html.hasTitle) reasons.push('missing_html_title');
  }
  return {
    developerRescueRequired: reasons.length > 0,
    reasons
  };
}

function runBenchmark(manifestPath) {
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  const docs = Array.isArray(manifest.documents) ? manifest.documents : [];
  const results = docs.map((entry) => {
    const origPath = resolveEntryPath(entry.originalPdf);
    const htmlPath = resolveEntryPath(entry.rebuiltHtml);
    const pdfPath = resolveEntryPath(entry.rebuiltPdf);
    const orig = inspectPdfRaw(origPath);
    const html = inspectHtml(htmlPath);
    const pdf = inspectPdfRaw(pdfPath);
    const shaMatch = orig.exists && entry.sha256 ? orig.sha256 === entry.sha256 : null;
    const rescue = evaluateRescueHeuristic(entry, orig, html, pdf);
    return {
      id: entry.id,
      archetype: entry.archetype,
      title: entry.title,
      sourceCollection: entry.sourceCollection,
      origExists: orig.exists,
      origBytes: orig.bytes,
      origSha256Match: shaMatch,
      origPagesRaw: orig.pages,
      origRawImages: orig.rawImages,
      origHasAcroForm: orig.hasAcroForm,
      origHasStructTree: orig.hasStructTree,
      origObjStm: orig.objStm,
      htmlExists: html.exists,
      htmlBytes: html.bytes,
      htmlTables: html.tables,
      htmlImages: html.images,
      htmlSvgs: html.svgs,
      htmlHeadings: html.headings,
      htmlThScope: html.thScope,
      htmlEmptyTd: html.emptyTd,
      htmlKerningHits: html.spacedKerningHits,
      htmlKerningNonCalendarHits: html.spacedKerningNonCalendarHits,
      htmlFlattenedPageN: html.flattenedPageNCount,
      pdfExists: pdf.exists,
      pdfBytes: pdf.bytes,
      pdfHasStructTree: pdf.hasStructTree,
      alloflowRescueRequired: rescue.developerRescueRequired,
      rescueReasons: rescue.reasons,
      equidox: COMPETITOR_PLACEHOLDER,
      commonlook: COMPETITOR_PLACEHOLDER,
      adobeAcrobatPro: COMPETITOR_PLACEHOLDER
    };
  });

  const byArchetype = {};
  for (const r of results) {
    if (!byArchetype[r.archetype]) {
      byArchetype[r.archetype] = { total: 0, htmlPresent: 0, pdfPresent: 0, rescueRequired: 0, tablesRecovered: 0, imagesRecovered: 0, kerningFlags: 0 };
    }
    const b = byArchetype[r.archetype];
    b.total += 1;
    if (r.htmlExists) b.htmlPresent += 1;
    if (r.pdfExists) b.pdfPresent += 1;
    if (r.alloflowRescueRequired) b.rescueRequired += 1;
    if (r.htmlTables > 0) b.tablesRecovered += 1;
    if (r.htmlImages > 0 || r.htmlSvgs > 0) b.imagesRecovered += 1;
    if (r.htmlKerningNonCalendarHits > 0) b.kerningFlags += 1;
  }

  return {
    schema: manifest.schema || 'alloflow.messy_pdf_benchmark.v1',
    measuredAt: new Date().toISOString(),
    manifestPath: path.relative(REPO_ROOT, manifestPath).replace(/\\/g, '/'),
    totals: {
      documents: results.length,
      originalsFound: results.filter((r) => r.origExists).length,
      sha256Verified: results.filter((r) => r.origSha256Match === true).length,
      htmlPresent: results.filter((r) => r.htmlExists).length,
      pdfPresent: results.filter((r) => r.pdfExists).length,
      alloflowRescueRequired: results.filter((r) => r.alloflowRescueRequired).length,
      alloflowCleanAutomated: results.filter((r) => !r.alloflowRescueRequired).length,
      rescueRatePct: results.length ? Number(((results.filter((r) => r.alloflowRescueRequired).length / results.length) * 100).toFixed(1)) : 0,
      equidox: COMPETITOR_PLACEHOLDER,
      commonlook: COMPETITOR_PLACEHOLDER,
      adobeAcrobatPro: COMPETITOR_PLACEHOLDER
    },
    byArchetype,
    results
  };
}

function escapeMd(value) {
  return String(value == null ? '' : value).replace(/\|/g, '\\|');
}

function formatMarkdown(report) {
  const lines = [];
  lines.push('# Blind 25-PDF Messy-PDF Benchmark — Automated Baseline');
  lines.push('');
  lines.push(`- **Measured at:** \`${report.measuredAt}\``);
  lines.push(`- **Manifest:** \`${report.manifestPath}\``);
  lines.push(`- **Originals found / SHA-256 verified:** ${report.totals.originalsFound}/${report.totals.documents} found, ${report.totals.sha256Verified}/${report.totals.documents} SHA-256 match`);
  lines.push(`- **Rebuilt outputs present:** HTML ${report.totals.htmlPresent}/${report.totals.documents}, PDF ${report.totals.pdfPresent}/${report.totals.documents}`);
  lines.push(`- **Automated rescue-rate heuristic:** ${report.totals.alloflowRescueRequired}/${report.totals.documents} (${report.totals.rescueRatePct}%) require rebuild/OCR/repair`);
  lines.push(`- **External tool baselines:** Equidox=\`${COMPETITOR_PLACEHOLDER}\`, CommonLook=\`${COMPETITOR_PLACEHOLDER}\`, Adobe Acrobat Pro=\`${COMPETITOR_PLACEHOLDER}\``);
  lines.push('');
  lines.push('| ID | Archetype | Title | Orig Bytes | HTML Tbl/Img/Svg | Kern (non-cal) | Page N | Rescue? | Reasons | Equidox | CommonLook | Adobe Acrobat Pro |');
  lines.push('|---|---|---|---:|---:|---:|---:|---|---|---|---|---|');
  for (const r of report.results) {
    lines.push(
      `| \`${r.id}\` | \`${r.archetype}\` | ${escapeMd(r.title)} | ${r.origBytes} | ${r.htmlExists ? `${r.htmlTables}/${r.htmlImages}/${r.htmlSvgs}` : '—'} | ${r.htmlExists ? r.htmlKerningNonCalendarHits : '—'} | ${r.htmlExists ? r.htmlFlattenedPageN : '—'} | ${r.alloflowRescueRequired ? 'YES' : 'NO'} | ${escapeMd(r.rescueReasons.join(', ') || 'none')} | ${COMPETITOR_PLACEHOLDER} | ${COMPETITOR_PLACEHOLDER} | ${COMPETITOR_PLACEHOLDER} |`
    );
  }
  lines.push('');
  lines.push('> Automated heuristics flag structural defects only; they never certify WCAG 2.2 AA or PDF/UA conformance. Human AT review is required under `SCOREBOARD_PROTOCOL.md`.');
  return lines.join('\n');
}

function formatSummary(report) {
  const lines = [];
  lines.push(`Messy-PDF Benchmark (${report.totals.documents} docs) — ${report.manifestPath}`);
  lines.push(`Originals: ${report.totals.originalsFound}/${report.totals.documents} (SHA-256 verified: ${report.totals.sha256Verified})`);
  lines.push(`Rebuilt: HTML ${report.totals.htmlPresent}, PDF ${report.totals.pdfPresent}`);
  lines.push(`Rescue heuristic: ${report.totals.alloflowRescueRequired}/${report.totals.documents} (${report.totals.rescueRatePct}%) flagged`);
  lines.push(`Competitors: Equidox=${COMPETITOR_PLACEHOLDER} | CommonLook=${COMPETITOR_PLACEHOLDER} | Adobe=${COMPETITOR_PLACEHOLDER}`);
  lines.push('');
  for (const [arch, s] of Object.entries(report.byArchetype)) {
    lines.push(`  ${arch.padEnd(20)} total=${s.total} html=${s.htmlPresent} pdf=${s.pdfPresent} tbl=${s.tablesRecovered} img=${s.imagesRecovered} kern=${s.kerningFlags} rescue=${s.rescueRequired}`);
  }
  return lines.join('\n');
}

function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (!fs.existsSync(opts.manifest)) {
    console.error(`Manifest not found: ${opts.manifest}`);
    process.exit(1);
  }
  const report = runBenchmark(opts.manifest);
  if (opts.format === 'json') {
    console.log(JSON.stringify(report, null, 2));
  } else if (opts.format === 'markdown') {
    console.log(formatMarkdown(report));
  } else {
    console.log(formatSummary(report));
  }
}

main();
