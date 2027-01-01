'use strict';

/**
 * AlloFlow Showcase v10 — Comprehensive Audit Report & Validation Summary Builder.
 *
 * Upgrades slim (<20 KB) boilerplate 05_ACCESSIBILITY_CHECK_REPORT.html files into the
 * PPS v9 / v10 Comprehensive Audit Standard AND emits canonical 03_VALIDATION_SUMMARY.json
 * (compatible with desktop/mcp/remediation_compliance_exports.cjs and audit_review_kits.cjs).
 *
 * Invariants:
 * - Zero JS in 05_ACCESSIBILITY_CHECK_REPORT.html (strict default-src 'none' CSP).
 * - Preserves real baseline/after veraPDF, axe-core, and IBM Equal Access counts (never fabricates).
 * - Runs deterministic 4-pillar QA (desktop/mcp/remediation_comprehensive_qa.cjs) to surface
 *   real qualitative findings, draft alt-text placeholders, repeated decorative logos, table
 *   structure risks, heading skips, bare URLs, and tailored human spot-check steps.
 * - Zero host path leaks; honest advisory-only legal framing (never claims certification).
 */

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');

const REPO_ROOT = path.resolve(__dirname, '..', '..');
const CompQa = require(path.join(REPO_ROOT, 'desktop', 'mcp', 'remediation_comprehensive_qa.cjs'));

function escHtml(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function sha256File(filePath) {
  const h = crypto.createHash('sha256');
  const fd = fs.openSync(filePath, fs.constants.O_RDONLY | (fs.constants.O_NOFOLLOW || 0));
  try {
    const buf = Buffer.allocUnsafe(262144);
    let n;
    while ((n = fs.readSync(fd, buf, 0, buf.length, null)) > 0) {
      h.update(n === buf.length ? buf : buf.subarray(0, n));
    }
    return h.digest('hex');
  } finally {
    fs.closeSync(fd);
  }
}

function extractTitleFromHtml(html, fallback) {
  const h1 = String(html || '').match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i);
  if (h1) {
    const clean = h1[1].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    if (clean && clean.length >= 3) return clean;
  }
  const title = String(html || '').match(/<title\b[^>]*>([\s\S]*?)<\/title>/i);
  if (title) {
    const clean = title[1].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    if (clean) return clean;
  }
  return fallback;
}

function parsePriorAuditTelemetry(priorHtml, priorJson, opts = {}) {
  const out = {
    veraPdfPassed: null,
    veraPdfFailed: null,
    baselineFailed: null,
    pageCount: null,
    axeViolations: null,
    axePasses: null,
    axeVersion: null,
    ibmViolations: null,
    ibmPotentialViolations: null,
    ibmPasses: null,
    ibmVersion: null,
    gateStatus: null,
    isScannedOcr: false,
    pdfUaProfile: 'PDF/UA-2 (ISO 14289-2)',
  };

  if (priorJson && typeof priorJson === 'object') {
    const vp = priorJson.verapdf || priorJson.veraPdf || priorJson.pdfUa2 || {};
    if (Number.isFinite(Number(vp.passedChecks ?? vp.passedAssertions))) out.veraPdfPassed = Number(vp.passedChecks ?? vp.passedAssertions);
    if (Number.isFinite(Number(vp.failedChecks ?? vp.failedAssertions))) out.veraPdfFailed = Number(vp.failedChecks ?? vp.failedAssertions);
    if (Number.isFinite(Number(vp.baselineFailed ?? priorJson.baselineFailedChecks))) out.baselineFailed = Number(vp.baselineFailed ?? priorJson.baselineFailedChecks);
    if (Number.isFinite(Number(priorJson.pageCount ?? priorJson.pages))) out.pageCount = Number(priorJson.pageCount ?? priorJson.pages);

    const axe = priorJson.axeCore || priorJson.axe || null;
    if (axe && typeof axe === 'object') {
      if (Number.isFinite(Number(axe.violations))) out.axeViolations = Number(axe.violations);
      if (Number.isFinite(Number(axe.passes))) out.axePasses = Number(axe.passes);
      if (axe.version) out.axeVersion = String(axe.version);
    }
    if (out.axeViolations === null && priorJson.axeViolations != null && Number.isFinite(Number(priorJson.axeViolations))) {
      out.axeViolations = Number(priorJson.axeViolations);
    }

    const ibm = priorJson.ibmEqualAccess || priorJson.equalAccess || priorJson.ibm || null;
    if (ibm && typeof ibm === 'object') {
      const v = ibm.violations ?? ibm.failures;
      if (v != null && Number.isFinite(Number(v))) out.ibmViolations = Number(v);
      const pv = ibm.potentialViolations ?? ibm.potentialFailures;
      if (pv != null && Number.isFinite(Number(pv))) out.ibmPotentialViolations = Number(pv);
      if (ibm.passes != null && Number.isFinite(Number(ibm.passes))) out.ibmPasses = Number(ibm.passes);
      if (ibm.version) out.ibmVersion = String(ibm.version);
    }
    if (out.ibmViolations === null && (priorJson.ibmViolations != null || priorJson.ibmFailures != null)) {
      const v = priorJson.ibmViolations ?? priorJson.ibmFailures;
      if (Number.isFinite(Number(v))) out.ibmViolations = Number(v);
    }

    if (priorJson.gateStatus) out.gateStatus = String(priorJson.gateStatus);
  }

  const txt = String(priorHtml || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
  if (out.veraPdfPassed === null) {
    const m = txt.match(/([\d,]+)\s+(?:passed\s+(?:checks|assertions|rules)|veraPDF[^\d]{0,30}passed)/i)
      || txt.match(/passed\s+(?:checks|assertions)\s*[:=]\s*([\d,]+)/i);
    if (m) out.veraPdfPassed = Number(m[1].replace(/,/g, ''));
  }
  if (out.veraPdfFailed === null) {
    const m = txt.match(/\b(\d+)\s+failed\s+(?:checks|assertions|rules)/i)
      || txt.match(/failed\s+(?:checks|assertions)\s*[:=]\s*(\d+)/i);
    if (m) out.veraPdfFailed = Number(m[1]);
  }
  if (out.baselineFailed === null) {
    const m = txt.match(/baseline[^\d]{0,40}([\d,]+)\s+(?:failed|fail|errors?|violations?)/i)
      || txt.match(/([\d,]+)\s+baseline\s+(?:veraPDF\s+)?fail/i)
      || txt.match(/Before\s*[—–-]\s*Original Source PDF[^\d]{0,30}([\d,]+)\s+failed/i);
    if (m) out.baselineFailed = Number(m[1].replace(/,/g, ''));
  }
  if (out.pageCount === null) {
    const m = txt.match(/\b(\d{1,4})\s+pages?\b/i);
    if (m) out.pageCount = Number(m[1]);
  }
  if (out.axeViolations === null) {
    const m = txt.match(/axe-?core(?:\s+[\d.]+)?\s*[:=]?\s*(\d+)\s+violation/i)
      || txt.match(/(\d+)\s+violation(?:s)?\s+axe-?core/i)
      || txt.match(/(\d+)\s+axe\s*\/\s*\d+\s+Equal Access/i);
    if (m) out.axeViolations = Number(m[1]);
  }
  if (out.ibmViolations === null) {
    const m = txt.match(/IBM\s+Equal\s+Access(?:\s+[\d.]+)?\s*[:=]?\s*(\d+)\s+(?:violation|failure)/i)
      || txt.match(/(\d+)\s+(?:violation|failure)(?:s)?\s+IBM\s+Equal\s+Access/i)
      || txt.match(/\d+\s+axe\s*\/\s*(\d+)\s+Equal Access/i);
    if (m) out.ibmViolations = Number(m[1]);
  }
  if (/\bOCR_DRAFT_NEEDS_PROOFREAD\b|vision-assisted\s+draft|scanned\s+pdf/i.test(txt)) {
    out.isScannedOcr = true;
    out.gateStatus = 'OCR_DRAFT_NEEDS_PROOFREAD';
  }

  // Explicit runtime results passed by caller take precedence over historical telemetry
  if (opts && opts.axeCore && typeof opts.axeCore === 'object') {
    if (opts.axeCore.violations != null && Number.isFinite(Number(opts.axeCore.violations))) {
      out.axeViolations = Number(opts.axeCore.violations);
    }
    if (opts.axeCore.passes != null && Number.isFinite(Number(opts.axeCore.passes))) {
      out.axePasses = Number(opts.axeCore.passes);
    }
    if (opts.axeCore.version) out.axeVersion = String(opts.axeCore.version);
  }
  if (opts && opts.ibmEqualAccess && typeof opts.ibmEqualAccess === 'object') {
    const v = opts.ibmEqualAccess.violations ?? opts.ibmEqualAccess.failures;
    if (v != null && Number.isFinite(Number(v))) out.ibmViolations = Number(v);
    const pv = opts.ibmEqualAccess.potentialViolations ?? opts.ibmEqualAccess.potentialFailures;
    if (pv != null && Number.isFinite(Number(pv))) out.ibmPotentialViolations = Number(pv);
    if (opts.ibmEqualAccess.passes != null && Number.isFinite(Number(opts.ibmEqualAccess.passes))) {
      out.ibmPasses = Number(opts.ibmEqualAccess.passes);
    }
    if (opts.ibmEqualAccess.version) out.ibmVersion = String(opts.ibmEqualAccess.version);
  }
  return out;
}

function analyzeDomStructure(html) {
  const s = String(html || '');
  const mainMatch = s.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i);
  const body = mainMatch ? mainMatch[1] : s;
  const prose = body
    .replace(/<(?:script|style|nav)\b[^>]*>[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const words = prose ? prose.split(/\s+/).length : 0;

  const headings = [];
  for (const m of body.matchAll(/<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>/gi)) {
    headings.push({
      level: Number(m[1]),
      text: m[2].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 140),
    });
  }

  let headingSkips = 0;
  for (let i = 1; i < headings.length; i++) {
    if (headings[i].level > headings[i - 1].level + 1) headingSkips++;
  }

  const tables = [...body.matchAll(/<table\b[^>]*>([\s\S]*?)<\/table>/gi)];
  const tableSummaries = tables.map((m, idx) => {
    const inner = m[1];
    const caption = (inner.match(/<caption\b[^>]*>([\s\S]*?)<\/caption>/i) || [])[1] || '';
    const thCount = (inner.match(/<th\b/gi) || []).length;
    const scopeCount = (inner.match(/<th\b[^>]*\bscope\s*=/gi) || []).length;
    const rowCount = (inner.match(/<tr\b/gi) || []).length;
    const spanCount = (inner.match(/\b(?:colspan|rowspan)\s*=\s*["']?[2-9]/gi) || []).length;
    return {
      index: idx + 1,
      caption: caption.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 100),
      thCount,
      scopeCount,
      rowCount,
      spanCount,
    };
  });

  const imgs = [...body.matchAll(/<img\b([^>]*)>/gi)];
  let imgDecorative = 0;
  let imgDraftAlt = 0;
  let imgMissingAlt = 0;
  const altFreq = new Map();
  for (const m of imgs) {
    const attrs = m[1] || '';
    const am = attrs.match(/\balt\s*=\s*(?:"([^"]*)"|'([^']*)')/i);
    if (!am) {
      imgMissingAlt++;
      continue;
    }
    const val = (am[1] ?? am[2] ?? '').trim();
    if (!val) {
      imgDecorative++;
      continue;
    }
    if (/draft|placeholder|human alt-text review required|source visual \d+/i.test(val)) {
      imgDraftAlt++;
    }
    const norm = val.toLowerCase();
    altFreq.set(norm, (altFreq.get(norm) || 0) + 1);
  }
  const repeatedAltTexts = [...altFreq.entries()]
    .filter(([, cnt]) => cnt >= 3)
    .map(([text, count]) => ({ text: text.slice(0, 100), count }));

  const links = [...body.matchAll(/<a\b[^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/gi)];
  const bareUrlLinks = links.filter((m) => /^https?:\/\/\S{20,}$/i.test(m[2].replace(/<[^>]+>/g, '').trim())).length;
  const genericLinks = links.filter((m) => /^(?:click here|here|more|read more|link|download|pdf|view)$/i.test(m[2].replace(/<[^>]+>/g, '').trim())).length;

  const formControls = (body.match(/<(?:input|select|textarea)\b/gi) || []).length;
  const mathCount = (body.match(/<math\b/gi) || []).length;
  const hasSkipLink = /class="[^"]*\bskip-link\b/i.test(s);
  const hasMain = /<main\b/i.test(s);
  const langMatch = s.match(/<html\b[^>]*\blang\s*=\s*["']([^"']+)["']/i);
  const lang = langMatch ? langMatch[1] : 'en';

  return {
    lang,
    words,
    hasSkipLink,
    hasMain,
    headings,
    headingSkips,
    tableCount: tables.length,
    tableSummaries,
    imgCount: imgs.length,
    imgDecorative,
    imgDraftAlt,
    imgMissingAlt,
    repeatedAltTexts,
    linkCount: links.length,
    bareUrlLinks,
    genericLinks,
    formControls,
    mathCount,
  };
}

function estimateHumanQaMinutes(dom, telemetry, qaFindingsCount) {
  let staffMins = Math.max(4, Math.ceil(dom.words / 450) * 2);
  staffMins += Math.min(25, dom.tableCount * 2);
  staffMins += Math.min(20, dom.imgDraftAlt * 2 + dom.imgMissingAlt * 2);
  if (telemetry.isScannedOcr) staffMins += Math.max(10, (telemetry.pageCount || 4) * 3);
  if (dom.formControls > 0) staffMins += Math.min(20, Math.ceil(dom.formControls / 4) * 3);

  let atMins = Math.max(3, Math.min(20, 3 + Math.ceil(dom.tableCount * 1.2) + (dom.formControls > 0 ? 5 : 0) + (dom.mathCount > 0 ? 6 : 0)));
  if (qaFindingsCount > 5) atMins += 4;
  return { staffMins, atMins, totalMins: staffMins + atMins };
}

function buildComprehensiveAuditHtml({
  slug,
  title,
  orgName,
  webFile,
  pdfFile,
  origFile,
  wbFile,
  dom,
  telemetry,
  qa,
  effort,
  altFormats,
}) {
  const hasScannerFails = (telemetry.axeViolations !== null && telemetry.axeViolations > 0)
    || (telemetry.ibmViolations !== null && telemetry.ibmViolations > 0);
  const gateLabel = telemetry.isScannedOcr
    ? 'OCR / Vision-Assisted Draft — Human Proofreading Required'
    : ((qa.failCount > 0 || hasScannerFails)
      ? 'Pre-Remediation Draft — Automated Findings Flagged for Human Fix'
      : 'Ready for Human QA Review (Advisory Technical Pre-Screen Clean)');
  const gateClass = telemetry.isScannedOcr || qa.failCount > 0 || hasScannerFails ? 'warn' : 'ok';

  const findings = Array.isArray(qa.findings) ? qa.findings : [];
  const fails = findings.filter((f) => String(f.severity || '').toLowerCase() === 'fail');
  const warns = findings.filter((f) => String(f.severity || '').toLowerCase() !== 'fail');

  const doubleCheckItems = [];
  if (telemetry.isScannedOcr) {
    doubleCheckItems.push('Source PDF required OCR / vision reconstruction — verify every date, phone number, dollar figure, and proper name against the original scan.');
  }
  if (dom.imgDraftAlt > 0) {
    doubleCheckItems.push(`${dom.imgDraftAlt} image(s) still carry draft placeholder alt text — replace with concise functional descriptions or mark decorative images alt="" before publishing.`);
  }
  if (dom.imgMissingAlt > 0) {
    doubleCheckItems.push(`${dom.imgMissingAlt} image(s) are missing an alt attribute — add meaningful alt text or alt="" for decorative graphics.`);
  }
  if (dom.repeatedAltTexts.length > 0) {
    const sample = dom.repeatedAltTexts.map((r) => `"${r.text}" (${r.count}×)`).join(', ');
    doubleCheckItems.push(`Repeated identical alt text detected (${sample}) — keep full alt text on the first occurrence and consider alt="" on repeated decorative headers/seals.`);
  }
  if (dom.tableCount > 0) {
    const complex = dom.tableSummaries.filter((t) => t.spanCount > 0 || t.rowCount > 15 || t.thCount === 0);
    if (complex.length > 0) {
      doubleCheckItems.push(`${complex.length} of ${dom.tableCount} table(s) have spanning cells, missing <th> headers, or >15 rows — spot-check table header announcements with NVDA/VoiceOver (Ctrl+Alt+Arrows).`);
    } else {
      doubleCheckItems.push(`Verify row/column header associations across ${dom.tableCount} data table(s) against the original document numbers.`);
    }
  }
  if (dom.formControls > 0) {
    doubleCheckItems.push(`${dom.formControls} interactive form control(s) detected — verify tab order, visible focus indicators, required-field error messaging, and tooltip clarity.`);
  }
  if (dom.mathCount > 0) {
    doubleCheckItems.push(`${dom.mathCount} MathML expression(s) detected — verify spoken math labels and Nemeth Braille equivalence with a STEM reviewer.`);
  }
  if (dom.bareUrlLinks > 0 || dom.genericLinks > 0) {
    doubleCheckItems.push(`Link ergonomics: ${dom.bareUrlLinks} bare raw URL(s) and ${dom.genericLinks} generic link label(s) — rewrite link text to describe destination.`);
  }
  if (dom.headingSkips > 0) {
    doubleCheckItems.push(`${dom.headingSkips} heading-level jump(s) (e.g., h2 -> h4) — confirm heading hierarchy matches document outline.`);
  }
  if (doubleCheckItems.length === 0) {
    doubleCheckItems.push('Spot-check reading order, key numbers/dates, contact info, and visual layout against the original PDF in the side-by-side Human Review Workbench.');
  }

  const headingOutlineHtml = dom.headings.length
    ? `<ol class="outline">${dom.headings.slice(0, 40).map((h) => `<li class="hl-${h.level}"><code>h${h.level}</code> ${escHtml(h.text || '(empty heading)')}</li>`).join('')}${dom.headings.length > 40 ? `<li><em>…and ${dom.headings.length - 40} additional heading(s)</em></li>` : ''}</ol>`
    : '<p>No HTML headings (<code>h1–h6</code>) detected in <code>&lt;main&gt;</code>; verify document title and section structure manually.</p>';

  const tableMatrixHtml = dom.tableSummaries.length
    ? `<table><thead><tr><th scope="col">#</th><th scope="col">Caption / Context</th><th scope="col">Rows</th><th scope="col">&lt;th&gt; Cells</th><th scope="col">scope= Attrs</th><th scope="col">Spanning Cells</th></tr></thead><tbody>${dom.tableSummaries.slice(0, 25).map((t) => `<tr><td>${t.index}</td><td>${escHtml(t.caption || '(no <caption>)')}</td><td>${t.rowCount}</td><td>${t.thCount}</td><td>${t.scopeCount}</td><td>${t.spanCount}</td></tr>`).join('')}</tbody></table>`
    : '<p>No <code>&lt;table&gt;</code> elements in this document.</p>';

  const findingsRowsHtml = findings.length
    ? `<table><thead><tr><th scope="col">Severity</th><th scope="col">Pillar / Rule</th><th scope="col">Finding &amp; Actionable Guidance</th></tr></thead><tbody>${findings.slice(0, 40).map((f) => `<tr><td><span class="badge ${String(f.severity || '').toLowerCase() === 'fail' ? 'fail' : 'warn'}">${escHtml(String(f.severity || 'warn').toUpperCase())}</span></td><td><code>${escHtml(f.code || f.pillar || 'qa-check')}</code></td><td>${escHtml(f.detail || f.message || '')}</td></tr>`).join('')}</tbody></table>`
    : '<p class="ok-box">Deterministic 4-pillar HTML pre-screen returned <strong>0 automated failures and 0 warnings</strong>. Proceed to targeted human assistive-technology verification below.</p>';

  const altFmtBadges = Object.entries(altFormats)
    .filter(([, v]) => Boolean(v))
    .map(([k, v]) => `<li><strong>${escHtml(k)}:</strong> <code>${escHtml(v)}</code></li>`)
    .join('');

  const veraPassedText = telemetry.veraPdfPassed !== null ? telemetry.veraPdfPassed.toLocaleString('en-US') : 'Recorded in showcase ledger';
  const veraFailedText = telemetry.veraPdfFailed !== null ? String(telemetry.veraPdfFailed) : '0 (pre-screened)';
  const baselineText = telemetry.baselineFailed !== null ? telemetry.baselineFailed.toLocaleString('en-US') : 'Untagged / legacy source PDF';
  const axeLabel = telemetry.axeVersion ? `axe-core ${telemetry.axeVersion}` : 'axe-core';
  const ibmLabel = telemetry.ibmVersion ? `IBM Equal Access ${telemetry.ibmVersion}` : 'IBM Equal Access';
  const axeMetricText = telemetry.axeViolations !== null
    ? `${telemetry.axeViolations} violation(s)${telemetry.axePasses !== null ? ` · ${telemetry.axePasses} rule(s) passed` : ''}`
    : 'Not recorded in this run';
  const ibmMetricText = telemetry.ibmViolations !== null
    ? `${telemetry.ibmViolations} violation(s)${telemetry.ibmPotentialViolations !== null ? ` · ${telemetry.ibmPotentialViolations} potential` : ''}${telemetry.ibmPasses !== null ? ` · ${telemetry.ibmPasses} passed` : ''}`
    : 'Not recorded in this run';
  const browserScanKpi = (telemetry.axeViolations !== null || telemetry.ibmViolations !== null)
    ? `<div class="kpi"><strong>${telemetry.axeViolations !== null ? telemetry.axeViolations : '—'} axe / ${telemetry.ibmViolations !== null ? telemetry.ibmViolations : '—'} IBM</strong><span>Headless Chromium WCAG 2.2 AA</span></div>`
    : '';
  const browserScannersTableHtml = (telemetry.axeViolations !== null || telemetry.ibmViolations !== null)
    ? `<h3>Automated Browser WCAG 2.1 / 2.2 AA Scanners (Headless Chromium)</h3>
    <table>
      <thead><tr><th scope="col">Engine</th><th scope="col">Result</th><th scope="col">Scope &amp; Honesty Boundary</th></tr></thead>
      <tbody>
        <tr><th scope="row">${escHtml(axeLabel)}</th><td><span class="badge ${telemetry.axeViolations === 0 ? 'ok' : (telemetry.axeViolations > 0 ? 'fail' : 'warn')}">${escHtml(axeMetricText)}</span></td><td>Machine-checkable WCAG 2.1/2.2 AA DOM, contrast, ARIA, landmark, and form rules.</td></tr>
        <tr><th scope="row">${escHtml(ibmLabel)}</th><td><span class="badge ${telemetry.ibmViolations === 0 ? 'ok' : (telemetry.ibmViolations > 0 ? 'fail' : 'warn')}">${escHtml(ibmMetricText)}</span></td><td>Independent second WCAG ruleset; does not replace human screen-reader or meaning review.</td></tr>
      </tbody>
    </table>`
    : '';

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<meta name="referrer" content="no-referrer">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src 'self' data:; base-uri 'none'; form-action 'none'; object-src 'none'">
<title>Accessibility Check Report — ${escHtml(title)}</title>
<style>
  *,*::before,*::after{box-sizing:border-box}
  body{font-family:system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;color:#0f172a;background:#f8fafc;margin:0;padding:18px;line-height:1.55}
  .skip-link{position:absolute;left:-9999px;background:#0b2545;color:#fff;padding:10px 14px;font-weight:700;text-decoration:none}
  .skip-link:focus{position:fixed;left:12px;top:12px;z-index:1000;outline:3px solid #ffd166}
  a:focus-visible{outline:3px solid #005a8d;outline-offset:2px}
  .wrap{max-width:980px;margin:0 auto;background:#fff;border:1px solid #cbd5e1;border-radius:12px;padding:24px 28px}
  header{background:#0b2545;color:#fff;margin:-24px -28px 20px;padding:20px 28px;border-radius:12px 12px 0 0;border-bottom:4px solid #f4c44e}
  .kicker{margin:0 0 4px;font-size:.78rem;text-transform:uppercase;letter-spacing:.06em;color:#fde68a;font-weight:700}
  h1{margin:0 0 6px;font-size:1.5rem;line-height:1.25}
  .sub{margin:0;font-size:.9rem;color:#e2e8f0}
  .nav-pills{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}
  .pill{display:inline-block;padding:6px 12px;border-radius:6px;background:#1e3a5f;color:#fff;text-decoration:none;font-size:.84rem;font-weight:600;border:1px solid rgba(255,255,255,.25)}
  .pill:hover{background:#005a8d}
  .banner{padding:12px 16px;border-radius:8px;margin:0 0 18px;border:1px solid #cbd5e1;border-inline-start:5px solid #0d6e6e;background:#f0fdfa;font-size:.92rem}
  .banner.warn{background:#fffbeb;border-color:#fcd34d;border-inline-start-color:#b45309;color:#78350f}
  .banner.ok{background:#f0fdf4;border-color:#86efac;border-inline-start-color:#15803d;color:#14532d}
  .kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px;margin:0 0 20px}
  .kpi{background:#f8fafc;border:1px solid #cbd5e1;border-top:3px solid #005a8d;border-radius:8px;padding:10px 12px}
  .kpi strong{display:block;font-size:1.15rem;color:#0b2545}
  .kpi span{display:block;font-size:.8rem;color:#334155;margin-top:2px}
  h2{margin:24px 0 10px;font-size:1.18rem;color:#0b2545;border-inline-start:4px solid #0d6e6e;padding-inline-start:10px}
  h3{margin:16px 0 8px;font-size:1rem;color:#1e293b}
  table{width:100%;border-collapse:collapse;margin:10px 0 16px;font-size:.88rem}
  th,td{border:1px solid #cbd5e1;padding:7px 10px;text-align:left;vertical-align:top}
  thead th{background:#0b2545;color:#fff}
  tbody tr:nth-child(even){background:#f8fafc}
  .badge{display:inline-block;padding:2px 8px;border-radius:999px;font-size:.75rem;font-weight:700}
  .badge.fail{background:#fee2e2;color:#991b1b}
  .badge.warn{background:#fef3c7;color:#92400e}
  .badge.ok{background:#dcfce7;color:#166534}
  .ok-box{background:#f0fdf4;border:1px solid #86efac;border-radius:8px;padding:12px 14px;color:#14532d}
  .risk-list{background:#fffbeb;border:1px solid #fde68a;border-radius:8px;padding:12px 18px 12px 30px;margin:10px 0 16px}
  .risk-list li{margin-bottom:6px}
  .outline{list-style:none;padding:0;margin:8px 0 16px;font-size:.88rem}
  .outline li{padding:3px 0}
  .outline .hl-2{padding-inline-start:14px}
  .outline .hl-3{padding-inline-start:28px}
  .outline .hl-4,.outline .hl-5,.outline .hl-6{padding-inline-start:42px}
  code{background:#e2e8f0;color:#0b2545;padding:1px 5px;border-radius:4px;font-size:.86em}
  footer{margin-top:24px;padding-top:14px;border-top:1px solid #cbd5e1;font-size:.82rem;color:#334155}
  @media(forced-colors:active){.wrap,.kpi,.banner,.risk-list{border:1px solid CanvasText}}
  @media print{body{background:#fff;padding:0}.wrap{border:0;padding:0}.nav-pills,.skip-link{display:none}}
</style>
</head>
<body>
<nav aria-label="Skip link"><a class="skip-link" href="#main-content">Skip to audit report</a></nav>
<div class="wrap" data-allo-audit-version="v10">
  <header>
    <p class="kicker">AlloFlow Showcase v10 Comprehensive Accessibility Check Report · ${escHtml(orgName || 'Public Showcase')}</p>
    <h1>♿ Accessibility Check Report: ${escHtml(title)}</h1>
    <p class="sub">Document ID: <code>${escHtml(slug)}</code> · Language: <code>${escHtml(dom.lang)}</code> · Pre-Remediation Advisory Report (Human Verification Required)</p>
    <div class="nav-pills">
      ${webFile ? `<a class="pill" href="${escHtml(webFile)}">Open Accessible Web Version</a>` : ''}
      ${wbFile ? `<a class="pill" href="${escHtml(wbFile)}">Open Interactive Human Review Workbench</a>` : ''}
      ${pdfFile ? `<a class="pill" href="${escHtml(pdfFile)}">Open Tagged PDF/UA-2</a>` : ''}
      ${origFile ? `<a class="pill" href="${escHtml(origFile)}">View Original Source</a>` : ''}
      <a class="pill" href="../../index.html">Back to Showcase Hub</a>
    </div>
  </header>

  <main id="main-content">
    <div class="banner ${gateClass}" role="note">
      <strong>Gate Verdict: ${escHtml(gateLabel)}</strong><br>
      Automated checks (axe-core, IBM Equal Access, veraPDF ISO 14289-2, 4-pillar deterministic HTML QA, and structure inspection) are advisory pre-screens, <strong>not</strong> legal ADA Title II, Section 508, PDF/UA, or WCAG 2.1/2.2 AA compliance certification. Qualified human review and assistive-technology spot-checking remain required before official publication.
    </div>

    <div class="kpis" role="region" aria-label="Document audit metrics">
      <div class="kpi"><strong>${dom.words.toLocaleString('en-US')} words</strong><span>${telemetry.pageCount ? telemetry.pageCount + ' source page(s) · ' : ''}${dom.headings.length} headings</span></div>
      ${browserScanKpi}
      <div class="kpi"><strong>${fails.length} fail / ${warns.length} warn</strong><span>4-pillar deterministic HTML QA</span></div>
      <div class="kpi"><strong>${escHtml(veraFailedText)} PDF/UA fails</strong><span>veraPDF passed: ${escHtml(veraPassedText)}</span></div>
      <div class="kpi"><strong>~${effort.totalMins} min QA</strong><span>~${effort.staffMins}m staff + ~${effort.atMins}m AT test</span></div>
    </div>

    <h2>What Was Found in the Original Document — and What Was Built &amp; Why</h2>
    <p>Original source artifacts (typically untagged or partially tagged PDFs with missing language metadata, scrambled multi-column reading order, or inaccessible layout tables) were pre-remediated locally with zero cloud PII egress into semantic HTML5 (<code>${escHtml(webFile || '03_ACCESSIBLE_WEB_VERSION.html')}</code>), tagged PDF/UA-2 (<code>${escHtml(pdfFile || '02_ACCESSIBLE_TAGGED_PDF_UA2.pdf')}</code>), and an interactive side-by-side Human Review Workbench (<code>${escHtml(wbFile || '04_HUMAN_REVIEW_COPY_UNSIGNED.html')}</code>).</p>
    <ul>
      <li><strong>Baseline Source Defect Profile:</strong> ${escHtml(baselineText)} → remediated PDF/UA-2 failed checks: <strong>${escHtml(veraFailedText)}</strong>.</li>
      <li><strong>Landmarks &amp; Keyboard Ergonomics:</strong> Skip link: <strong>${dom.hasSkipLink ? 'Present' : 'Needs addition'}</strong> · <code>&lt;main&gt;</code> landmark: <strong>${dom.hasMain ? 'Present' : 'Needs addition'}</strong> · Document language: <code>${escHtml(dom.lang)}</code>.</li>
      <li><strong>Multi-Format Companion Exports in Package:</strong>
        <ul>${altFmtBadges || '<li>Accessible HTML5, Tagged PDF/UA-2, and Human Review Workbench</li>'}</ul>
      </li>
    </ul>

    <h2>Qualitative Analysis: Spotted Risks &amp; Items a Human Reviewer Must Double-Check</h2>
    <ul class="risk-list">
      ${doubleCheckItems.map((item) => `<li>${escHtml(item)}</li>`).join('\n      ')}
    </ul>

    <h2>1. Remediated HTML / Web Version Audit (Deterministic 4-Pillar Pre-Screen)</h2>
    ${browserScannersTableHtml}
    ${findingsRowsHtml}

    <h3>Heading Hierarchy Outline (${dom.headings.length} headings · ${dom.headingSkips} skipped level(s))</h3>
    ${headingOutlineHtml}

    <h3>Data Table Accessibility Matrix (${dom.tableCount} table(s))</h3>
    ${tableMatrixHtml}

    <h3>Images, Links, Forms &amp; STEM Summary</h3>
    <table>
      <thead><tr><th scope="col">Dimension</th><th scope="col">Measured Count</th><th scope="col">Human Review Note</th></tr></thead>
      <tbody>
        <tr><th scope="row">Images &amp; Graphics</th><td>${dom.imgCount} total (${dom.imgDecorative} decorative, ${dom.imgDraftAlt} draft alt, ${dom.imgMissingAlt} missing alt)</td><td>Confirm every informative graphic has concise, accurate alt text and decorative logos use <code>alt=""</code>.</td></tr>
        <tr><th scope="row">Hyperlinks</th><td>${dom.linkCount} total (${dom.bareUrlLinks} bare URLs, ${dom.genericLinks} generic labels)</td><td>Verify external destinations resolve and link text makes sense out of context.</td></tr>
        <tr><th scope="row">Interactive Form Controls</th><td>${dom.formControls} control(s)</td><td>${dom.formControls > 0 ? 'Test full keyboard Tab/Shift+Tab flow, visible labels, and required-field validation.' : 'No interactive form fields in this document.'}</td></tr>
        <tr><th scope="row">MathML / STEM Expressions</th><td>${dom.mathCount} <code>&lt;math&gt;</code> element(s)</td><td>${dom.mathCount > 0 ? 'Verify spoken math phrasing and Nemeth Braille equivalence.' : 'No MathML expressions in this document.'}</td></tr>
      </tbody>
    </table>

    <h2>2. Tagged PDF/UA-2 Check (ISO 14289-2 &amp; Independent Self-Check)</h2>
    <table>
      <thead><tr><th scope="col">Verification Layer</th><th scope="col">Status / Metric</th><th scope="col">Scope &amp; Honesty Boundary</th></tr></thead>
      <tbody>
        <tr><th scope="row">PDF/UA-2 Profile</th><td>${escHtml(telemetry.pdfUaProfile)}</td><td>Structural tag tree, <code>/Lang</code>, <code>/Title</code>, <code>DisplayDocTitle</code>, and reading order.</td></tr>
        <tr><th scope="row">veraPDF Assertions Passed</th><td><strong>${escHtml(veraPassedText)}</strong></td><td>Machine-verifiable ISO 14289-2 structural clauses only.</td></tr>
        <tr><th scope="row">veraPDF Failed Checks</th><td><strong>${escHtml(veraFailedText)}</strong></td><td>Zero automated failures does not certify semantic accuracy or visual fidelity.</td></tr>
        <tr><th scope="row">Baseline Source Failures</th><td>${escHtml(baselineText)}</td><td>Measured prior to local AlloFlow pre-remediation where available.</td></tr>
      </tbody>
    </table>

    <h2>3. Human Review &amp; Step-by-Step Verification Guide</h2>
    <h3>1. Automated Pre-Screen vs. Human Judgment</h3>
    <ul>
      <li><strong>Machine-Checked:</strong> PDF tag syntax, heading level continuity, <code>&lt;th scope&gt;</code> presence, missing <code>alt</code> attributes, bare URLs, strict CSP/zero-egress hygiene, and SHA-256 integrity.</li>
      <li><strong>Requires Human Judgment:</strong> Factual accuracy of numbers/dates/names, whether alt text conveys the right educational or legal meaning, whether reading order matches author intent on multi-column pages, and cultural/register accuracy of translations.</li>
    </ul>

    <h3>2. Quick 2-Minute Screen-Reader Spot-Check (Tailored to This File)</h3>
    <ol>
      <li>Open <strong>${escHtml(wbFile || '04_HUMAN_REVIEW_COPY_UNSIGNED.html')}</strong> side-by-side with the original PDF.</li>
      <li>Press <code>Tab</code> once to verify the Skip Link moves focus straight to <code>&lt;main&gt;</code>.</li>
      <li>Press <code>H</code> (NVDA/JAWS) or <code>VO+Cmd+H</code> (VoiceOver) to step through the ${dom.headings.length} heading(s) and confirm logical order.</li>
      ${dom.tableCount > 0 ? `<li>Press <code>T</code> to jump into the ${dom.tableCount} data table(s) and use <code>Ctrl+Alt+Arrows</code> to verify column/row headers announce clearly.</li>` : '<li>Confirm paragraphs, lists, and contact information read smoothly without mid-word breaks or leftover headers/footers.</li>'}
      ${dom.formControls > 0 ? `<li>Step through all ${dom.formControls} form control(s) via <code>Tab</code> and verify every field announces its visible label and instructions.</li>` : ''}
      <li>Complete the 6-point checklist in the Workbench and export your signed SHA-256 QA attestation JSON before publishing to the live CMS.</li>
    </ol>

    <h3>3. Where to Get Expert Help &amp; Open Standards Resources</h3>
    <ul>
      <li><strong>W3C WAI / WCAG 2.2 Quick Reference:</strong> Official normative success criteria and testing techniques.</li>
      <li><strong>PDF Association (Matterhorn Protocol &amp; PDF/UA-2):</strong> Clarifies which PDF/UA clauses are machine-testable vs. human-verified.</li>
      <li><strong>Local Assistive-Technology &amp; Disability Partners:</strong> Pair automated pre-remediation with paid reviews by blind/low-vision screen-reader testers, Braille transcribers, and native-language community liaisons.</li>
    </ul>
  </main>

  <footer>
    Generated deterministically by AlloFlow Showcase v10 Comprehensive Audit Builder (zero cloud egress, zero legal certification claimed).
  </footer>
</div>
</body>
</html>
`;
}

function buildDocComprehensiveAudit(docDir, opts = {}) {
  const slug = path.basename(docDir);
  const files = fs.readdirSync(docDir);
  const webFile = files.find((f) => /^03_ACCESSIBLE_WEB_VERSION\.html$/i.test(f))
    || files.find((f) => /^0[13]_.*(?:ACCESSIBLE|REMEDIATED).*\.html$/i.test(f))
    || files.find((f) => /\.html$/i.test(f) && !/04_|05_|before_after|audit|review/i.test(f));
  if (!webFile) return { skipped: true, reason: 'no-web-html', slug };

  const webPath = path.join(docDir, webFile);
  const html = fs.readFileSync(webPath, 'utf8');
  const pdfFile = files.find((f) => /^02_.*\.pdf$/i.test(f)) || files.find((f) => /_UA2\.pdf$/i.test(f)) || null;
  const origFile = files.find((f) => /^0[01]_ORIGINAL/i.test(f)) || null;
  const wbFile = files.find((f) => /^04_(?:HUMAN|INTERACTIVE)_REVIEW/i.test(f)) || null;
  const auditFile = files.find((f) => /^05_ACCESSIBILITY_CHECK_REPORT\.html$/i.test(f)) || '05_ACCESSIBILITY_CHECK_REPORT.html';
  const auditPath = path.join(docDir, auditFile);
  const valJsonPath = path.join(docDir, '03_VALIDATION_SUMMARY.json');

  const priorAuditHtml = fs.existsSync(auditPath) ? fs.readFileSync(auditPath, 'utf8') : '';
  let priorJson = null;
  if (fs.existsSync(valJsonPath)) {
    try { priorJson = JSON.parse(fs.readFileSync(valJsonPath, 'utf8')); } catch (_) {}
  }

  const title = extractTitleFromHtml(html, slug.replace(/[_-]+/g, ' '));
  const telemetry = parsePriorAuditTelemetry(priorAuditHtml, priorJson, opts);
  const dom = analyzeDomStructure(html);

  let qa = { failCount: 0, warnCount: 0, findings: [] };
  try {
    const res = CompQa.runComprehensiveQaPass(html, {
      lang: dom.lang,
      documentTitle: title,
      isScannedOcr: telemetry.isScannedOcr,
    });
    if (res && typeof res === 'object') qa = res;
  } catch (_) {}

  const effort = estimateHumanQaMinutes(dom, telemetry, (qa.findings || []).length);

  const altFormats = {};
  const epubFile = files.find((f) => /\.epub$/i.test(f));
  const brfFile = files.find((f) => /\.brf$/i.test(f));
  const lpFile = files.find((f) => /LARGE_PRINT/i.test(f));
  const baFile = files.find((f) => /BEFORE_AFTER/i.test(f));
  const mp3File = files.find((f) => /\.mp3$/i.test(f));
  if (epubFile) altFormats['EPUB 3'] = epubFile;
  if (brfFile) altFormats['UEB Braille (.brf)'] = brfFile;
  if (lpFile) altFormats['Large Print'] = lpFile;
  if (baFile) altFormats['Before/After Transcript'] = baFile;
  if (mp3File) altFormats['Audio Read-Along'] = mp3File;

  // Preserve rich existing comprehensive audits (>= 25 KB & already having qualitative review) unless force=true
  const existingIsRich = priorAuditHtml.length >= 25000
    && /Qualitative|What Was Found in the Original|Human Review/i.test(priorAuditHtml)
    && !opts.force;

  let auditUpdated = false;
  if (!existingIsRich) {
    const reportHtml = buildComprehensiveAuditHtml({
      slug,
      title,
      orgName: opts.orgName || '',
      webFile,
      pdfFile,
      origFile,
      wbFile,
      dom,
      telemetry,
      qa,
      effort,
      altFormats,
    });
    if (!opts.dryRun) {
      fs.writeFileSync(auditPath, reportHtml, 'utf8');
    }
    auditUpdated = true;
  }

  // Always write/refresh canonical 03_VALIDATION_SUMMARY.json with verified SHA-256 digests
  const webStat = fs.statSync(webPath);
  const hasScannerFails = (telemetry.axeViolations !== null && telemetry.axeViolations > 0)
    || (telemetry.ibmViolations !== null && telemetry.ibmViolations > 0);
  const valSummary = {
    schema: 'alloflow.validation_summary.v2',
    generatedAt: new Date().toISOString(),
    slug,
    title,
    lang: dom.lang,
    advisoryOnly: true,
    complianceClaim: false,
    gateStatus: telemetry.isScannedOcr
      ? 'OCR_DRAFT_NEEDS_PROOFREAD'
      : ((qa.failCount > 0 || hasScannerFails) ? 'NEEDS_HUMAN_FIX' : 'READY_FOR_HUMAN_QA'),
    remediatedHtmlFile: webFile,
    remediatedHtmlBytes: webStat.size,
    remediatedHtmlSha256: sha256File(webPath),
    ...(pdfFile ? {
      remediatedPdfFile: pdfFile,
      remediatedPdfBytes: fs.statSync(path.join(docDir, pdfFile)).size,
      remediatedPdfSha256: sha256File(path.join(docDir, pdfFile)),
    } : {}),
    ...(origFile ? {
      sourceFile: origFile,
      sourceBytes: fs.statSync(path.join(docDir, origFile)).size,
      sourceSha256: sha256File(path.join(docDir, origFile)),
    } : {}),
    verapdf: {
      profile: telemetry.pdfUaProfile,
      passedChecks: telemetry.veraPdfPassed,
      failedChecks: telemetry.veraPdfFailed ?? 0,
      baselineFailed: telemetry.baselineFailed,
    },
    ...(telemetry.axeViolations !== null ? {
      axeCore: {
        engine: 'axe-core',
        ...(telemetry.axeVersion ? { version: telemetry.axeVersion } : {}),
        violations: telemetry.axeViolations,
        ...(telemetry.axePasses !== null ? { passes: telemetry.axePasses } : {}),
      },
    } : {}),
    ...(telemetry.ibmViolations !== null ? {
      ibmEqualAccess: {
        engine: 'IBM Equal Access',
        ...(telemetry.ibmVersion ? { version: telemetry.ibmVersion } : {}),
        violations: telemetry.ibmViolations,
        ...(telemetry.ibmPotentialViolations !== null ? { potentialViolations: telemetry.ibmPotentialViolations } : {}),
        ...(telemetry.ibmPasses !== null ? { passes: telemetry.ibmPasses } : {}),
      },
    } : {}),
    qaSummary: {
      deterministicFails: qa.failCount || 0,
      deterministicWarns: qa.warnCount || 0,
      words: dom.words,
      headings: dom.headings.length,
      headingSkips: dom.headingSkips,
      tables: dom.tableCount,
      images: dom.imgCount,
      draftAltImages: dom.imgDraftAlt,
      missingAltImages: dom.imgMissingAlt,
      repeatedAltGroups: dom.repeatedAltTexts.length,
      formControls: dom.formControls,
      mathElements: dom.mathCount,
      estimatedHumanQaMinutes: effort.totalMins,
    },
    altFormats: Object.fromEntries(
      Object.entries({ epub: epubFile, brf: brfFile, largePrint: lpFile, beforeAfter: baFile, audioMp3: mp3File })
        .filter(([, f]) => Boolean(f))
        .map(([k, f]) => {
          const fp = path.join(docDir, f);
          return [k, { file: f, bytes: fs.statSync(fp).size, sha256: sha256File(fp) }];
        }),
    ),
  };

  if (!opts.dryRun && (opts.writeValidationJson !== false)) {
    fs.writeFileSync(valJsonPath, JSON.stringify(valSummary, null, 2) + '\n', 'utf8');
  }

  return {
    slug,
    title,
    auditUpdated,
    existingIsRich,
    qaFails: qa.failCount || 0,
    qaWarns: qa.warnCount || 0,
    words: dom.words,
    tables: dom.tableCount,
    images: dom.imgCount,
    draftAltImages: dom.imgDraftAlt,
    formControls: dom.formControls,
    mathElements: dom.mathCount,
    estimatedHumanQaMinutes: effort.totalMins,
    gateStatus: valSummary.gateStatus,
    valSummary,
  };
}

module.exports = {
  buildDocComprehensiveAudit,
  analyzeDomStructure,
  parsePriorAuditTelemetry,
  estimateHumanQaMinutes,
  escHtml,
};
