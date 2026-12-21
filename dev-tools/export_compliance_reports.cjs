#!/usr/bin/env node
'use strict';

/**
 * Zero-dependency batch compliance report exporter for AlloFlow review kits and
 * standalone 03_VALIDATION_SUMMARY.json files.
 *
 * Defaults to --dry-run (prints compact summary without writing anything).
 * Refuses to write inside review_kits/ unless --allow-in-kit is explicitly passed.
 *
 * Usage:
 *   node dev-tools/export_compliance_reports.cjs --kit usm-cutler-2026-12 --dry-run
 *   node dev-tools/export_compliance_reports.cjs --input path/to/03_VALIDATION_SUMMARY.json --out tmp/reports
 *   node dev-tools/export_compliance_reports.cjs --kit federal-corpus-2026-12 --out tmp/reports --formats earl,sarif,openacr
 */

const fs = require('fs');
const path = require('path');
const ComplianceExports = require(path.join(__dirname, '..', 'desktop', 'mcp', 'remediation_compliance_exports.cjs'));

const VALID_FORMATS = Object.freeze(['earl', 'sarif', 'openacr']);
const REPO_ROOT = path.resolve(__dirname, '..');
const REVIEW_KITS_ROOT = path.join(REPO_ROOT, 'review_kits');

function parseArgs(argv) {
  const opts = {
    input: null,
    kit: null,
    out: null,
    formats: VALID_FORMATS.slice(),
    dryRun: false,
    allowInKit: false,
  };
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === '--input' && argv[i + 1]) opts.input = path.resolve(argv[++i]);
    else if (a === '--kit' && argv[i + 1]) opts.kit = String(argv[++i]).trim();
    else if (a === '--out' && argv[i + 1]) opts.out = path.resolve(argv[++i]);
    else if (a === '--formats' && argv[i + 1]) {
      const list = String(argv[++i]).split(',').map((s) => s.trim().toLowerCase()).filter(Boolean);
      if (!list.length || list.some((f) => !VALID_FORMATS.includes(f))) {
        throw new Error(`Invalid --formats value. Expected comma-separated subset of: ${VALID_FORMATS.join(', ')}`);
      }
      opts.formats = Array.from(new Set(list));
    } else if (a === '--dry-run') opts.dryRun = true;
    else if (a === '--allow-in-kit') opts.allowInKit = true;
    else if (a === '--help' || a === '-h') opts.help = true;
    else throw new Error(`Unknown or incomplete argument: ${a}`);
  }
  if (!opts.out) opts.dryRun = true;
  return opts;
}

function findSummaryFiles(rootDir) {
  const found = [];
  const walk = (dir, depth) => {
    if (depth > 6) return;
    let entries;
    try { entries = fs.readdirSync(dir, { withFileTypes: true }); } catch (_) { return; }
    for (const ent of entries) {
      const full = path.join(dir, ent.name);
      let stat;
      try { stat = fs.lstatSync(full); } catch (_) { continue; }
      if (stat.isSymbolicLink()) continue;
      if (stat.isDirectory()) walk(full, depth + 1);
      else if (stat.isFile() && ent.name === '03_VALIDATION_SUMMARY.json') found.push(full);
    }
  };
  walk(rootDir, 0);
  found.sort();
  return found;
}

function buildQaFromNormalized(raw, norm) {
  const stage1Findings = [];
  if (norm.after.failedChecks !== null && norm.after.failedChecks > 0) {
    stage1Findings.push({
      code: `verapdf.${String(norm.profile || 'pdfua').toLowerCase().replace(/[^a-z0-9]+/g, '')}.failed_checks`,
      severity: 'error',
      detail: `${norm.profile}: ${norm.after.failedChecks} failed check(s) remaining${norm.after.passedChecks !== null ? ` (${norm.after.passedChecks} passed)` : ''}.`,
    });
  }
  if (norm.after.axeViolations !== null && norm.after.axeViolations > 0) {
    stage1Findings.push({
      code: 'axe.wcag22aa.violations',
      severity: 'error',
      detail: `axe-core reported ${norm.after.axeViolations} violation(s).`,
    });
  }
  if (norm.verificationIncomplete) {
    stage1Findings.push({
      code: 'verification.incomplete',
      severity: 'warning',
      detail: 'One or more automated validator counts are unavailable in the validation summary.',
    });
  }
  const hasErr = stage1Findings.some((f) => f.severity === 'error');
  return {
    overallStatus: hasErr ? 'needs_fix' : (norm.verificationIncomplete ? 'incomplete' : 'clean_for_human_qa'),
    stage1: {
      pillars: stage1Findings.length ? [{ pillar: 'validation_summary', findings: stage1Findings }] : [],
    },
    ...(raw && raw.wtpdfAudit ? { wtpdfAudit: raw.wtpdfAudit } : {}),
    stage2: { ran: false },
    stage3: { ran: false },
  };
}

function safeDocSlug(raw) {
  return String(raw || 'document').replace(/[^a-zA-Z0-9._-]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 80) || 'document';
}

function exportFromSummaries(summaryFiles, opts = {}) {
  const formats = Array.isArray(opts.formats) && opts.formats.length ? opts.formats : VALID_FORMATS;
  const dryRun = Boolean(opts.dryRun || !opts.out);
  const outDir = opts.out ? path.resolve(opts.out) : null;
  if (!dryRun && outDir) {
    const relToKits = path.relative(REVIEW_KITS_ROOT, outDir);
    const insideKits = relToKits === '' || (!relToKits.startsWith('..') && !path.isAbsolute(relToKits));
    if (insideKits && !opts.allowInKit) {
      throw new Error(`Refusing to write inside review_kits/ (${outDir}) without --allow-in-kit`);
    }
    fs.mkdirSync(outDir, { recursive: true });
  }

  const records = [];
  const usedSlugs = new Map();
  let parseErrors = 0;

  for (const filePath of summaryFiles) {
    let raw;
    try {
      raw = JSON.parse(fs.readFileSync(filePath, 'utf8'), (k, v) => (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v);
    } catch (_) {
      parseErrors += 1;
      continue;
    }
    const baseId = (raw && (raw.id || raw.docId)) || path.basename(path.dirname(filePath));
    const baseSlug = safeDocSlug(baseId);
    const seenCount = (usedSlugs.get(baseSlug) || 0) + 1;
    usedSlugs.set(baseSlug, seenCount);
    const docSlug = seenCount === 1 ? baseSlug : `${baseSlug}_${seenCount}`;
    const norm = ComplianceExports.normalizeValidationSummary(raw, { id: String(baseId) });
    const qa = buildQaFromNormalized(raw, norm);
    const meta = {
      title: String((raw && raw.title) || baseId),
      documentUri: `urn:alloflow:doc:${encodeURIComponent(String(baseId))}`,
      artifactUri: path.basename(filePath),
    };
    const written = {};
    if (!dryRun && outDir) {
      if (formats.includes('earl')) {
        const dest = path.join(outDir, `${docSlug}.earl.json`);
        fs.writeFileSync(dest, JSON.stringify(ComplianceExports.buildEarlJsonLdReport(qa, meta), null, 2) + '\n', 'utf8');
        written.earl = dest;
      }
      if (formats.includes('sarif')) {
        const dest = path.join(outDir, `${docSlug}.sarif.json`);
        fs.writeFileSync(dest, JSON.stringify(ComplianceExports.buildSarifReport(qa, meta), null, 2) + '\n', 'utf8');
        written.sarif = dest;
      }
      if (formats.includes('openacr')) {
        const dest = path.join(outDir, `${docSlug}.openacr.json`);
        fs.writeFileSync(dest, JSON.stringify(ComplianceExports.buildOpenAcrDraft(qa, meta), null, 2) + '\n', 'utf8');
        written.openacr = dest;
      }
    }
    records.push({
      id: String(baseId),
      slug: docSlug,
      profile: norm.profile,
      afterFailedChecks: norm.after.failedChecks,
      afterPassedChecks: norm.after.passedChecks,
      axeViolations: norm.after.axeViolations,
      verificationIncomplete: norm.verificationIncomplete,
      written,
    });
  }

  const summary = {
    schema: 'alloflow.compliance_batch_export.v1',
    dryRun,
    formats,
    documentsScanned: summaryFiles.length,
    documentsExported: records.length,
    parseErrors,
    outputDir: dryRun ? null : outDir,
    disclaimer: ComplianceExports.ADVISORY_DISCLAIMER,
    documents: records,
  };
  if (!dryRun && outDir) {
    fs.writeFileSync(path.join(outDir, 'summary.json'), JSON.stringify(summary, null, 2) + '\n', 'utf8');
  }
  return summary;
}

function runCli(argv = process.argv.slice(2)) {
  const opts = parseArgs(argv);
  if (opts.help || (!opts.input && !opts.kit)) {
    console.log('Usage: node dev-tools/export_compliance_reports.cjs (--input <03_VALIDATION_SUMMARY.json> | --kit <name>) [--out <dir>] [--formats earl,sarif,openacr] [--dry-run] [--allow-in-kit]');
    return opts.help ? 0 : 2;
  }
  let files = [];
  if (opts.input) {
    if (!fs.existsSync(opts.input)) throw new Error(`Input file not found: ${opts.input}`);
    files = [opts.input];
  } else {
    if (/[\\/]|\.\./.test(opts.kit)) throw new Error(`Invalid kit name: ${opts.kit}`);
    const kitDir = path.join(REVIEW_KITS_ROOT, opts.kit);
    if (!fs.existsSync(kitDir)) throw new Error(`Review kit not found: ${kitDir}`);
    files = findSummaryFiles(kitDir);
  }
  const summary = exportFromSummaries(files, opts);
  const compact = {
    schema: summary.schema,
    dryRun: summary.dryRun,
    formats: summary.formats,
    documentsScanned: summary.documentsScanned,
    documentsExported: summary.documentsExported,
    parseErrors: summary.parseErrors,
    outputDir: summary.outputDir,
    disclaimer: summary.disclaimer,
  };
  console.log(JSON.stringify(compact, null, 2));
  return summary.parseErrors > 0 ? 1 : 0;
}

if (require.main === module) {
  try {
    process.exitCode = runCli();
  } catch (err) {
    console.error(`[export_compliance_reports] ${err.message}`);
    process.exitCode = 1;
  }
}

module.exports = { runCli, exportFromSummaries, findSummaryFiles };
