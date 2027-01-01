#!/usr/bin/env node
'use strict';

/**
 * AlloFlow Track E1 — High-Priority Maine 2027 Transit, Utilities, Higher-Ed & School Flagships Builder.
 *
 * Fetches verified HTTP 200 public PDFs from curated Maine public institutions (zero PII),
 * extracts structured text/pages via pypdf, generates full v10 multi-format accessible bundles
 * (semantic HTML5, interactive WCAG 2.2 AA HTML5 Fillable Web-Form Twins for applications,
 * Human Review Workbench, Comprehensive Audit Report, 03_VALIDATION_SUMMARY.json, UEB Braille .brf,
 * EPUB 3), builds the standalone showcase hub (`AlloFlow-Maine-2027-Transit-Utilities-Expansion`),
 * runs `upgrade_showcase_parity.cjs`, and verifies with `validate_showcase_package.cjs`.
 */

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { execFileSync } = require('node:child_process');

const REPO_ROOT = path.resolve(__dirname, '..');
const OUT_SHOWCASE = 'C:/Users/cabba/OneDrive/Desktop/AlloFlow-Maine-2027-Transit-Utilities-Expansion';
const BundleExport = require(path.join(REPO_ROOT, 'desktop', 'mcp', 'remediation_bundle_export.cjs'));
const { upgradeShowcase } = require('./upgrade_showcase_parity.cjs');

const E1_SOURCES = [
  {
    slug: 'e1_01_pwd_2025_water_quality_ccr',
    org: 'Portland Water District',
    sector: 'Municipal Utility',
    title: 'Portland Water District — 2025 Annual Water Quality Report (CCR)',
    url: 'https://www.pwd.org/wp-content/uploads/2025/05/2025_Annual_Water_Quality_Report.pdf',
    isForm: false,
    deadline: '2027-04-26',
  },
  {
    slug: 'e1_02_rtp_ada_paratransit_application',
    org: 'Regional Transportation Program / GP METRO',
    sector: 'Public Transit',
    title: 'ADA Complementary Paratransit Rider Application',
    url: 'https://www.rtprides.org/wp-content/uploads/ADA-Rider-Application-October-2019.pdf',
    isForm: true,
    formType: 'paratransit',
    deadline: '2027-04-26',
  },
  {
    slug: 'e1_03_rtp_new_rider_application_2025',
    org: 'Regional Transportation Program (RTP)',
    sector: 'Public Transit',
    title: 'RTP New Rider Application (2025)',
    url: 'https://www.rtprides.org/wp-content/uploads/New-Rider-Application-2025-1.pdf',
    isForm: true,
    formType: 'rider',
    deadline: '2027-04-26',
  },
  {
    slug: 'e1_04_rtp_ada_paratransit_policy',
    org: 'Regional Transportation Program / GP METRO',
    sector: 'Public Transit',
    title: 'ADA Complementary Paratransit Policy and Procedures',
    url: 'https://www.rtprides.org/wp-content/uploads/ADA-Complimentary-Paratransit-Policy-and-Procedures-09-2023.pdf',
    isForm: false,
    deadline: '2027-04-26',
  },
  {
    slug: 'e1_05_usm_2025_clery_security_fire_safety',
    org: 'University of Southern Maine',
    sector: 'Higher Education',
    title: 'USM 2025 Annual Security and Fire Safety Report (Clery Act)',
    url: 'https://usm.maine.edu/public-safety/wp-content/uploads/sites/388/2022/07/2025-Annual-Security-and-Fire-Safety-Report-Sept-20-2026.pdf',
    isForm: false,
    deadline: '2027-04-26',
  },
  {
    slug: 'e1_06_phs_course_catalog',
    org: 'Portland High School (PPS)',
    sector: 'K-12 Schools',
    title: 'Portland High School Course Catalog',
    url: 'https://phs.portlandschools.org/fs/resource-manager/view/0440944a-c40f-45bf-9cc8-23ff5d0422f2',
    isForm: false,
    deadline: '2027-04-26',
  },
  {
    slug: 'e1_07_king_ms_family_newsletter_a',
    org: 'King Middle School (PPS)',
    sector: 'K-12 Schools',
    title: 'King Middle School Family & Athletics Information',
    url: 'https://king.portlandschools.org/fs/resource-manager/view/2a2e0091-c0ac-43ee-93a3-79fc3f245393',
    isForm: false,
    deadline: '2027-04-26',
  },
  {
    slug: 'e1_08_king_ms_family_newsletter_b',
    org: 'King Middle School (PPS)',
    sector: 'K-12 Schools',
    title: 'King Middle School Multilingual & Community Update',
    url: 'https://king.portlandschools.org/fs/resource-manager/view/af9f5f56-fabc-4947-a33c-cd5bf51d4332',
    isForm: false,
    deadline: '2027-04-26',
  },
];

function escHtml(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const PY_EXTRACT_PDF = `
import json, sys
from pypdf import PdfReader

r = PdfReader(sys.argv[1])
pages = []
for idx, p in enumerate(r.pages, 1):
    txt = (p.extract_text() or '').strip()
    pages.append({"page": idx, "text": txt})
meta = {
    "numPages": len(r.pages),
    "isTagged": bool(r.trailer["/Root"].get("/StructTreeRoot")),
    "lang": str(r.trailer["/Root"].get("/Lang") or ""),
    "pages": pages,
}
print(json.dumps(meta))
`;

function buildSemanticHtmlFromPages(src, extracted) {
  const sections = extracted.pages.map((p) => {
    const lines = String(p.text || '').split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    const blocks = [];
    let listOpen = false;
    for (const line of lines) {
      if (/^[•●▪\-*]\s+/.test(line)) {
        if (!listOpen) { blocks.push('<ul>'); listOpen = true; }
        blocks.push(`<li>${escHtml(line.replace(/^[•●▪\-*]\s+/, ''))}</li>`);
      } else {
        if (listOpen) { blocks.push('</ul>'); listOpen = false; }
        if (line.length >= 4 && line.length <= 75 && /^[A-Z0-9][A-Z0-9\s&/—:-]+$/.test(line) && !/^\d+$/.test(line)) {
          blocks.push(`<h3>${escHtml(line)}</h3>`);
        } else {
          blocks.push(`<p>${escHtml(line)}</p>`);
        }
      }
    }
    if (listOpen) blocks.push('</ul>');
    return `<section aria-labelledby="pg-${p.page}"><h2 id="pg-${p.page}">Section ${p.page} (Source Page ${p.page})</h2>${blocks.join('\n') || '<p><em>Visual or form-only page — verify against original PDF in the Human Review Workbench.</em></p>'}</section>`;
  }).join('\n');

  const formLinkHtml = src.isForm
    ? `<p><a href="03b_FILLABLE_WEB_FORM.html" style="display:inline-block;padding:8px 14px;border-radius:6px;background:#0d6e6e;color:#fff;font-weight:700;text-decoration:none">Open Accessible HTML5 Fillable Web-Form Twin</a></p>`
    : '';

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<meta name="referrer" content="no-referrer">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src 'self' data:; script-src 'unsafe-inline'; connect-src 'none'; base-uri 'none'; form-action 'none'; object-src 'none'">
<title>${escHtml(src.title)} — Accessible Web Version</title>
<style>
  body{font-family:system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;color:#0f172a;background:#f8fafc;margin:0;padding:18px;line-height:1.6}
  .skip-link{position:absolute;left:-9999px;background:#0b2545;color:#fff;padding:10px 14px;font-weight:700;text-decoration:none}
  .skip-link:focus{position:fixed;left:12px;top:12px;z-index:1000;outline:3px solid #ffd166}
  main{max-width:920px;margin:0 auto;background:#fff;border:1px solid #cbd5e1;border-radius:10px;padding:24px 28px}
  h1{color:#0b2545;margin-top:0;font-size:1.55rem}
  h2{color:#0b2545;border-inline-start:4px solid #0d6e6e;padding-inline-start:10px;margin-top:24px;font-size:1.18rem}
  h3{color:#1e293b;margin-top:16px;font-size:1rem}
  .meta-note{background:#fffbeb;border:1px solid #fcd34d;border-inline-start:5px solid #b45309;border-radius:8px;padding:10px 14px;margin:12px 0 18px;font-size:.88rem;color:#78350f}
</style>
</head>
<body>
<nav class="skip-nav" aria-label="Skip link"><a class="skip-link" href="#main-content">Skip to main content</a></nav>
<main id="main-content">
  <h1>${escHtml(src.title)}</h1>
  <p><strong>Organization:</strong> ${escHtml(src.org)} · <strong>Sector:</strong> ${escHtml(src.sector)} · <strong>Source Pages:</strong> ${extracted.numPages} · <strong>Original PDF Tagged:</strong> ${extracted.isTagged ? 'Yes' : 'No (untagged baseline)'}</p>
  <aside class="meta-note allo-draft-banner" role="note"><strong>Pre-Remediation Accessible Draft (Human Review Required):</strong> Converted locally at $0 software cost from the public document. Advisory pre-screen only — human verification is required prior to official publication.</aside>
  ${formLinkHtml}
  ${sections}
</main>
</body>
</html>
`;
}

function buildFillableWebFormTwin(src) {
  const isParatransit = src.formType === 'paratransit';
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<meta name="referrer" content="no-referrer">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; connect-src 'none'; base-uri 'none'; form-action 'none'; object-src 'none'">
<title>${escHtml(src.title)} — Accessible HTML5 Fillable Web-Form Twin</title>
<style>
  *,*::before,*::after{box-sizing:border-box}
  body{font-family:system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;color:#0f172a;background:#f1f5f9;margin:0;padding:18px;line-height:1.5}
  .skip-link{position:absolute;left:-9999px;background:#0b2545;color:#fff;padding:10px 14px;font-weight:700;text-decoration:none}
  .skip-link:focus{position:fixed;left:12px;top:12px;z-index:1000;outline:3px solid #ffd166}
  main{max-width:860px;margin:0 auto;background:#fff;border:1px solid #cbd5e1;border-radius:12px;padding:24px 28px}
  h1{color:#0b2545;margin-top:0}
  fieldset{border:1px solid #94a3b8;border-radius:8px;padding:14px 18px;margin:16px 0}
  legend{font-weight:700;color:#0b2545;padding:0 6px}
  .row{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px;margin-bottom:10px}
  label{display:flex;flex-direction:column;gap:4px;font-size:.9rem;font-weight:600;color:#1e293b}
  input[type="text"],input[type="tel"],input[type="email"],input[type="date"],select,textarea{padding:8px 10px;border:1px solid #64748b;border-radius:6px;font:inherit;font-weight:400}
  input:focus-visible,select:focus-visible,textarea:focus-visible,button:focus-visible{outline:3px solid #f59e0b;outline-offset:2px}
  .chk{flex-direction:row;align-items:center;gap:8px;font-weight:400}
  .btn{appearance:none;border:1px solid #0b2545;background:#0b2545;color:#fff;padding:9px 16px;border-radius:6px;font-weight:700;font-size:.92rem;cursor:pointer;margin-inline-end:8px}
  .btn.sec{background:#fff;color:#0b2545}
  .err-box{background:#fee2e2;border:2px solid #dc2626;border-radius:8px;padding:12px 16px;margin:12px 0;color:#991b1b}
  .note{background:#f0fdfa;border:1px solid #0d9488;border-inline-start:5px solid #0d6e6e;border-radius:8px;padding:10px 14px;margin:0 0 16px;font-size:.88rem;color:#134e4a}
  @media print{body{background:#fff;padding:0}main{border:0;padding:0}.no-print{display:none!important}}
</style>
</head>
<body>
<nav aria-label="Skip link"><a class="skip-link" href="#main-content">Skip to accessible form</a></nav>
<main id="main-content">
  <h1>${escHtml(src.title)} (Accessible HTML5 Web-Form Twin)</h1>
  <div class="note" role="note"><strong>100% Local &amp; Private Form Prototype:</strong> Nothing typed into this accessible web-form twin is transmitted over any network (<code>connect-src 'none'</code>). Complete fields with keyboard or screen reader, validate required entries, and click <strong>Print / Save Completed Copy</strong> to submit via ${escHtml(src.org)}'s official channel.</div>
  <div id="err-summary" class="err-box" role="alert" hidden></div>
  <form id="twin-form" novalidate>
    <fieldset>
      <legend>1. Applicant Information</legend>
      <div class="row">
        <label for="f-name">Full Legal Name *<input id="f-name" name="fullName" type="text" required autocomplete="name"></label>
        <label for="f-dob">Date of Birth *<input id="f-dob" name="dob" type="date" required></label>
      </div>
      <div class="row">
        <label for="f-addr">Street Address *<input id="f-addr" name="street" type="text" required autocomplete="street-address"></label>
        <label for="f-city">City / Town &amp; ZIP *<input id="f-city" name="cityZip" type="text" required></label>
      </div>
      <div class="row">
        <label for="f-phone">Primary Phone *<input id="f-phone" name="phone" type="tel" required autocomplete="tel"></label>
        <label for="f-email">Email Address (optional)<input id="f-email" name="email" type="email" autocomplete="email"></label>
      </div>
    </fieldset>
    <fieldset>
      <legend>2. Emergency Contact &amp; Preferred Format</legend>
      <div class="row">
        <label for="f-ec-name">Emergency Contact Name<input id="f-ec-name" name="ecName" type="text"></label>
        <label for="f-ec-phone">Emergency Contact Phone<input id="f-ec-phone" name="ecPhone" type="tel"></label>
      </div>
      <label for="f-fmt">Preferred Written Communication Format
        <select id="f-fmt" name="format">
          <option value="standard">Standard Print / Email</option>
          <option value="large_print">Large Print (18pt–20pt)</option>
          <option value="braille">UEB Braille (.brf)</option>
          <option value="audio">Audio Read-Along / Accessible HTML</option>
        </select>
      </label>
    </fieldset>
    ${isParatransit ? `<fieldset>
      <legend>3. Mobility &amp; Accessibility Accommodations (ADA Paratransit)</legend>
      <label class="chk"><input type="checkbox" name="mob" value="wheelchair"> Manual or power wheelchair / scooter</label>
      <label class="chk"><input type="checkbox" name="mob" value="walker"> Walker, cane, or crutches</label>
      <label class="chk"><input type="checkbox" name="mob" value="service_animal"> Service animal</label>
      <label class="chk"><input type="checkbox" name="mob" value="pca"> Personal Care Attendant (PCA) required</label>
      <label for="f-notes" style="margin-top:8px">Describe how disability or health condition affects using fixed-route bus service:<textarea id="f-notes" rows="3"></textarea></label>
    </fieldset>` : `<fieldset>
      <legend>3. Ride Eligibility &amp; Program Needs</legend>
      <label class="chk"><input type="checkbox" name="prog" value="medical"> Medical / healthcare appointments</label>
      <label class="chk"><input type="checkbox" name="prog" value="work"> Employment / job training</label>
      <label class="chk"><input type="checkbox" name="prog" value="senior"> Older adult / community transit</label>
      <label for="f-notes" style="margin-top:8px">Additional rider accessibility notes:<textarea id="f-notes" rows="3"></textarea></label>
    </fieldset>`}
    <div class="no-print" style="margin-top:16px">
      <button type="submit" class="btn">Validate &amp; Print / Save Completed Copy</button>
      <button type="reset" class="btn sec">Clear Form</button>
      <a class="btn sec" href="03_ACCESSIBLE_WEB_VERSION.html" style="text-decoration:none">Back to Accessible Document</a>
    </div>
  </form>
</main>
<script>(function(){
  var form=document.getElementById('twin-form'), box=document.getElementById('err-summary');
  form.addEventListener('submit',function(ev){
    ev.preventDefault();
    var req=[].slice.call(form.querySelectorAll('[required]'));
    var missing=req.filter(function(el){return !String(el.value||'').trim();});
    if(missing.length){
      while(box.firstChild)box.removeChild(box.firstChild);
      var p=document.createElement('p');p.style.margin='0 0 6px';p.style.fontWeight='700';
      p.textContent='Please complete '+missing.length+' required field(s) before printing:';
      box.appendChild(p);
      var ul=document.createElement('ul');ul.style.margin='0';
      missing.forEach(function(el){
        var li=document.createElement('li');
        var a=document.createElement('a');a.href='#'+el.id;
        a.textContent=(el.closest('label')?el.closest('label').textContent.replace('*','').trim():el.name);
        a.addEventListener('click',function(e){e.preventDefault();el.focus();});
        li.appendChild(a);ul.appendChild(li);
      });
      box.appendChild(ul);box.hidden=false;box.setAttribute('tabindex','-1');box.focus();
      return;
    }
    box.hidden=true;
    window.print();
  });
})();</script>
</body>
</html>
`;
}

async function run() {
  fs.mkdirSync(path.join(OUT_SHOWCASE, 'remediated_documents'), { recursive: true });
  const built = [];

  for (const src of E1_SOURCES) {
    const docDir = path.join(OUT_SHOWCASE, 'remediated_documents', src.slug);
    fs.mkdirSync(docDir, { recursive: true });
    const origPdf = path.join(docDir, '01_ORIGINAL.pdf');

    if (!fs.existsSync(origPdf)) {
      try {
        const res = await fetch(src.url, { redirect: 'follow', headers: { 'User-Agent': 'AlloFlow-Public-A11y-Showcase/1.0' } });
        if (!res.ok) {
          console.log(`[SKIP] ${src.slug}: HTTP ${res.status}`);
          fs.rmSync(docDir, { recursive: true, force: true });
          continue;
        }
        const buf = Buffer.from(await res.arrayBuffer());
        if (buf.length < 1000 || buf.length > 24 * 1024 * 1024 || buf.subarray(0, 4).toString() !== '%PDF') {
          console.log(`[SKIP] ${src.slug}: invalid or oversized PDF (${buf.length}B)`);
          fs.rmSync(docDir, { recursive: true, force: true });
          continue;
        }
        fs.writeFileSync(origPdf, buf);
      } catch (e) {
        console.log(`[SKIP] ${src.slug}: fetch error ${e.message}`);
        fs.rmSync(docDir, { recursive: true, force: true });
        continue;
      }
    }

    let extracted;
    try {
      const raw = execFileSync('py', ['-3', '-c', PY_EXTRACT_PDF, origPdf], { encoding: 'utf8', maxBuffer: 32 * 1024 * 1024 });
      extracted = JSON.parse(raw);
    } catch (e) {
      console.log(`[SKIP] ${src.slug}: pypdf error ${e.message}`);
      continue;
    }

    const webHtml = buildSemanticHtmlFromPages(src, extracted);
    const webPath = path.join(docDir, '03_ACCESSIBLE_WEB_VERSION.html');
    fs.writeFileSync(webPath, webHtml, 'utf8');

    if (src.isForm) {
      fs.writeFileSync(path.join(docDir, '03b_FILLABLE_WEB_FORM.html'), buildFillableWebFormTwin(src), 'utf8');
    }

    // Export BRF + Review Workbench via desktop/mcp/remediation_bundle_export.cjs
    try {
      await BundleExport.exportAccessibleBundle({
        htmlPath: webPath,
        outputDir: docDir,
        stem: src.slug,
        title: src.title,
        lang: 'en',
        formats: ['brf', 'review_copy'],
        includeReviewCopy: true,
        reviewCopyFilename: '04_HUMAN_REVIEW_COPY_UNSIGNED.html',
        originalPdfHref: '01_ORIGINAL.pdf',
      });
      // Remove raw MCP bundle_manifest.json (contains absolute local paths); 03_VALIDATION_SUMMARY.json holds relative digests cleanly
      const rawMan = path.join(docDir, `${src.slug}_bundle_manifest.json`);
      if (fs.existsSync(rawMan)) fs.unlinkSync(rawMan);
    } catch (e) {
      console.log(`[WARN] ${src.slug} bundle export: ${e.message}`);
    }

    built.push({ ...src, pages: extracted.numPages, isTagged: extracted.isTagged });
    console.log(`[E1 BUILT] ${src.slug}: ${extracted.numPages} pages (form=${src.isForm})`);
  }

  // Build Showcase Hub index.html === 00_START_HERE.html + _headers + robots.txt + 404.html + SHA256SUMS.txt
  const rowsHtml = built.map((b) => `
    <tr data-gate="READY_FOR_HUMAN_QA" data-tier="T1_ACTIVE_VITAL">
      <td><strong>${escHtml(b.title)}</strong><br><code>${escHtml(b.slug)}</code></td>
      <td>${escHtml(b.org)}<br><small>${escHtml(b.sector)}</small></td>
      <td>${b.pages} pp · ${b.isForm ? '<strong>Fillable Web-Form Twin</strong>' : 'Multi-format'}</td>
      <td>
        <a href="remediated_documents/${escHtml(b.slug)}/03_ACCESSIBLE_WEB_VERSION.html">Accessible Web</a> ·
        ${b.isForm ? `<a href="remediated_documents/${escHtml(b.slug)}/03b_FILLABLE_WEB_FORM.html"><strong>Fillable Form</strong></a> · ` : ''}
        <a href="remediated_documents/${escHtml(b.slug)}/04_HUMAN_REVIEW_COPY_UNSIGNED.html">Review Workbench</a> ·
        <a href="remediated_documents/${escHtml(b.slug)}/05_ACCESSIBILITY_CHECK_REPORT.html">Audit Report</a>
      </td>
    </tr>`).join('\n');

  const indexHtml = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<meta name="referrer" content="no-referrer">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src 'self' data:; script-src 'unsafe-inline'; connect-src 'none'; base-uri 'none'; form-action 'none'; object-src 'none'">
<title>Maine 2027 Transit, Utilities &amp; School Flagships Expansion — AlloFlow v10</title>
<style>
  *,*::before,*::after{box-sizing:border-box}
  body{font-family:system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;color:#0f172a;background:#f1f5f9;margin:0;padding:18px;line-height:1.5}
  .skip-link{position:absolute;left:-9999px;background:#0b2545;color:#fff;padding:10px 14px;font-weight:700;text-decoration:none}
  .skip-link:focus{position:fixed;left:12px;top:12px;z-index:1000;outline:3px solid #ffd166}
  .wrap{max-width:1100px;margin:0 auto;background:#fff;border:1px solid #cbd5e1;border-radius:12px;padding:24px 28px}
  header{background:#0b2545;color:#fff;margin:-24px -28px 20px;padding:22px 28px;border-radius:12px 12px 0 0;border-bottom:4px solid #f4c44e}
  h1{margin:0 0 6px;font-size:1.5rem}
  .sub{margin:0;font-size:.92rem;color:#e2e8f0}
  .note{background:#f0fdfa;border:1px solid #0d9488;border-inline-start:5px solid #0d6e6e;border-radius:8px;padding:12px 15px;margin:0 0 18px;font-size:.88rem;color:#134e4a}
  table{width:100%;border-collapse:collapse;font-size:.88rem;margin:12px 0}
  th,td{border:1px solid #cbd5e1;padding:8px 10px;text-align:left;vertical-align:top}
  thead th{background:#0b2545;color:#fff}
  tbody tr:nth-child(even){background:#f8fafc}
  a{color:#005a8d;font-weight:600}
</style>
</head>
<body>
<nav aria-label="Skip link"><a class="skip-link" href="#main-content">Skip to document catalog</a></nav>
<div class="wrap">
  <header>
    <h1>Maine 2027 Transit, Utilities &amp; School Flagships Expansion</h1>
    <p class="sub">AlloFlow Showcase v10 Track E1 · Portland Water District, RTP/GP METRO Paratransit (with Accessible HTML5 Web-Form Twins), USM Clery Act, and Portland High / King Middle School · <span data-live-countdown="2027-04-26">2027-04-26</span> until ADA Title II</p>
  </header>
  <main id="main-content">
    <div class="note" role="note"><strong>Provided at $0 Software Cost — Human Verification Required:</strong> All public-interest documents below were pre-remediated locally with zero cloud PII egress. Automated checks are advisory pre-screens, <strong>not</strong> legal ADA Title II, Section 508, or WCAG compliance certification.</div>
    <table>
      <thead><tr><th scope="col">Document</th><th scope="col">Organization</th><th scope="col">Scope</th><th scope="col">Accessible Formats &amp; Review</th></tr></thead>
      <tbody id="docRows">${rowsHtml}</tbody>
    </table>
  </main>
</div>
</body>
</html>
`;

  fs.writeFileSync(path.join(OUT_SHOWCASE, 'index.html'), indexHtml, 'utf8');
  fs.writeFileSync(path.join(OUT_SHOWCASE, '00_START_HERE.html'), indexHtml, 'utf8');
  fs.writeFileSync(path.join(OUT_SHOWCASE, '_headers'), '/*\n  X-Robots-Tag: noindex, nofollow\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: no-referrer\n', 'utf8');
  fs.writeFileSync(path.join(OUT_SHOWCASE, 'robots.txt'), 'User-agent: *\nDisallow: /\n', 'utf8');
  fs.writeFileSync(path.join(OUT_SHOWCASE, '404.html'), '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="robots" content="noindex, nofollow"><title>404 Not Found</title></head><body><main><h1>Page Not Found</h1><p><a href="index.html">Return to Showcase Hub</a></p></main></body></html>\n', 'utf8');
  fs.writeFileSync(path.join(OUT_SHOWCASE, 'SHA256SUMS.txt'), '', 'utf8');

  const upg = upgradeShowcase(OUT_SHOWCASE, { force: true, skipXray: true });
  console.log('TRACK E1 EXPANSION RESULT:', JSON.stringify(upg, null, 2));
  if (!upg.validatorOk) process.exitCode = 1;
}

if (require.main === module) run();
