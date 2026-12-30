#!/usr/bin/env node
'use strict';

/**
 * Build Binghamton University Native HTML CMS Drop-In Pack (Wave 46 + Wave 47 Track 47C).
 *
 * Reads 12 concise Binghamton University PDFs (5 Psychology + 7 Campus-Wide),
 * strips AlloFlow showcase chrome (skip links, back/meta nav, scripts, styles, audit-note wrapper),
 * PRESERVES `bp_06`'s honest `OCR_DRAFT_NEEDS_PROOFREAD` warning banner, and emits:
 *   1. 12 zero-JS, Modern Campus / Omni CMS / Google Sites-ready standalone semantic HTML drop-ins
 *      (`<slug>_cms_dropin.html`, scoped Bearcat Green CSS, noindex/nofollow, zero inline scripts).
 *   2. `index.html` — WCAG 2.2 AA interactive preview hub with 1-click "Copy Clean CMS Snippet"
 *      buttons (expand+select fallback, zero `innerHTML`, CSP-safe).
 */

const fs = require('node:fs');
const path = require('node:path');

const DEFAULT_SHOWCASE_DIR = 'C:/Users/cabba/OneDrive/Desktop/AlloFlow-Binghamton-Psych-Showcase';
const DROPIN_DOCS = [
  {
    slug: 'bp_02_apa_admissions_outcomes_data',
    label: 'APA C-26D Admissions, Outcomes & Licensure Tables',
    unit: 'Clinical Psychology PhD',
    pages: 6,
    ocrDraft: false,
    sourceUrl: 'https://www.binghamton.edu/psychology/documents/programs-education-and-training-outcomes.pdf',
  },
  {
    slug: 'bp_03_clinical_50_state_licensure',
    label: 'Clinical Psychology 50-State Licensure Disclosure',
    unit: 'Clinical Psychology PhD',
    pages: 3,
    ocrDraft: false,
    sourceUrl: 'https://www.binghamton.edu/psychology/documents/binghamtonuniversityprofessionallicensing_clinicalpsychology.pdf',
  },
  {
    slug: 'bp_05_bns_degree_requirements',
    label: 'Behavioral Neuroscience (BNS) Degree Requirements Checklist',
    unit: 'Behavioral Neuroscience',
    pages: 1,
    ocrDraft: false,
    sourceUrl: 'https://www.binghamton.edu/psychology/documents/BNS-Requirements.pdf',
  },
  {
    slug: 'bp_06_bns_preliminary_exams',
    label: 'Behavioral Neuroscience (BNS) Preliminary Exams Guide (OCR Draft)',
    unit: 'Behavioral Neuroscience',
    pages: 2,
    ocrDraft: true,
    sourceUrl: 'https://www.binghamton.edu/psychology/documents/bns-preliminary-exams.pdf',
  },
  {
    slug: 'bp_07_cognitive_phd_timeline',
    label: 'Cognitive & Brain Sciences PhD Program Timeline',
    unit: 'Cognitive & Brain Sciences',
    pages: 3,
    ocrDraft: false,
    sourceUrl: 'https://www.binghamton.edu/psychology/documents/timelineforcognitivestudents.pdf',
  },
  {
    slug: 'ops_emergency_emergency_action_plan',
    label: 'Binghamton University Emergency Action Plan',
    unit: 'Environmental Health & Safety',
    orgLine: 'Binghamton University (SUNY) · Environmental Health & Safety',
    pages: 2,
    ocrDraft: false,
    sourceUrl: 'https://www.binghamton.edu/offices/environmental-health-safety/pdfs/emergency_action_plan.pdf',
  },
  {
    slug: 'ops_student_accounts_undergradtuitionfall2026',
    label: 'Undergraduate Tuition and Fee Rates — Fall 2026',
    unit: 'Student Accounts',
    orgLine: 'Binghamton University (SUNY) · Student Accounts',
    pages: 1,
    ocrDraft: false,
    sourceUrl: 'https://www.binghamton.edu/student-accounts/tuition-fees/tuition-semester/undergradtuitionfall2026.pdf',
  },
  {
    slug: 'ops_student_accounts_graduatetuitionfall2024',
    label: 'Graduate Tuition and Fee Rates — Fall 2024',
    unit: 'Student Accounts',
    orgLine: 'Binghamton University (SUNY) · Student Accounts',
    pages: 1,
    ocrDraft: false,
    sourceUrl: 'https://www.binghamton.edu/student-accounts/tuition-fees/tuition-semester/graduatetuitionfall2024.pdf',
  },
  {
    slug: 'ops_campus_map_buildinglist',
    label: 'State Facilities and Residence Halls by Name (07-08-26)',
    unit: 'Facilities Management',
    orgLine: 'Binghamton University (SUNY) · Facilities Management',
    pages: 1,
    ocrDraft: false,
    sourceUrl: 'https://www.binghamton.edu/facilities-management/service-requests/buildinglist.pdf',
  },
  {
    slug: 'ops_accessibility_electronic_and_information_technology_accessibility_policy',
    label: 'EIT Accessibility Policy (Draft 2.0, April 21, 2020)',
    unit: 'Faculty Senate / Accessibility',
    orgLine: 'Binghamton University (SUNY) · Faculty Senate / Accessibility',
    pages: 4,
    ocrDraft: false,
    sourceUrl: 'https://www.binghamton.edu/faculty-senate/docs/9-1-2020/electronic-and-information-technology-accessibility-policy.pdf',
  },
  {
    slug: 'ba_06_harpur_grade_grievance',
    label: 'Harpur College Academic Grade Grievance Procedures (Updated 8/30/24)',
    unit: 'Harpur College of Arts & Sciences',
    orgLine: 'Binghamton University (SUNY) · Harpur College of Arts & Sciences',
    pages: 5,
    ocrDraft: false,
    sourceUrl: 'https://www.binghamton.edu/harpur/documents/grade-grievance-procedures.pdf',
  },
  {
    slug: 'ops_isss_letter_of_invitation_graduation_spring_2027',
    label: 'ISSS Graduation Invitation Letter (Spring 2027)',
    unit: 'ISSS (International Students)',
    orgLine: 'Binghamton University (SUNY) · International Student & Scholar Services',
    pages: 1,
    ocrDraft: false,
    sourceUrl: 'https://www.binghamton.edu/international/student-scholar-services/forms/pdf/letter_of_invitation_graduation_spring_2027.pdf',
  },
];

function escHtml(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function stripBinghamtonChrome(html, meta) {
  const titleMatch = /<title[^>]*>([\s\S]*?)<\/title>/i.exec(html);
  const rawTitle = titleMatch ? titleMatch[1].replace(/\s*[—-]\s*Accessible Web Version\s*$/i, '').replace(/\s+/g, ' ').trim() : meta.label;
  const h1Match = /<header[^>]*class="[^"]*doc-head[^"]*"[^>]*>[\s\S]*?<h1[^>]*>([\s\S]*?)<\/h1>/i.exec(html);
  const h1Text = h1Match ? h1Match[1].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim() : rawTitle;
  const mainMatch = /<main[^>]*>([\s\S]*?)<\/main>/i.exec(html);
  let inner = mainMatch ? mainMatch[1] : html;

  // Preserve ocr-banner for OCR drafts so human-proofread obligation travels with the snippet!
  inner = inner
    .replace(/<script\b[\s\S]*?<\/script>/gi, '')
    .replace(/<style\b[\s\S]*?<\/style>/gi, '')
    .replace(/<nav\b[^>]*class="[^"]*skip-nav[^"]*"[^>]*>[\s\S]*?<\/nav>/gi, '')
    .replace(/<a\b[^>]*class="[^"]*skip-link[^"]*"[^>]*>[\s\S]*?<\/a>/gi, '')
    .replace(/<aside\b[^>]*class="[^"]*audit-note[^"]*"[^>]*>[\s\S]*?<\/aside>/gi, '')
    .replace(/<div\b[^>]*class="[^"]*meta-links[^"]*"[^>]*>[\s\S]*?<\/div>/gi, '')
    .replace(/\s+data-allo-[a-z0-9-]+(?:="[^"]*")?/gi, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  // Ensure zero-JS horizontal table wrappers remain keyboard-scrollable (axe scrollable-region-focusable + IBM valid landmark role).
  inner = inner.replace(/<div\b([^>]*class="[^"]*\btable-wrap\b[^"]*"[^>]*)>/gi, (full, attrs) => {
    if (/\btabindex\s*=/i.test(attrs)) return full;
    const lblMatch = /data-scroll-label="([^"]+)"/i.exec(attrs);
    const label = lblMatch ? lblMatch[1] : `${h1Text} data table`;
    const roleAttr = /\brole\s*=/i.test(attrs) ? '' : ' role="region"';
    const ariaAttr = /\baria-label\s*=/i.test(attrs) ? '' : ` aria-label="${escHtml(label)}"`;
    return `<div${attrs} tabindex="0"${roleAttr}${ariaAttr}>`;
  });

  if (meta.ocrDraft && !/OCR_DRAFT_NEEDS_PROOFREAD/.test(inner)) {
    inner = `<aside class="bu-ocr-warning" role="note"><p><strong>OCR_DRAFT_NEEDS_PROOFREAD:</strong> Extracted offline from an image-only scan. Faculty proofread against the original PDF is required before publishing.</p></aside>\n${inner}`;
  }

  const orgLine = meta.orgLine || `Binghamton University (SUNY) · Department of Psychology · ${meta.unit}`;
  const snippet = `<article class="bu-cms-content" aria-label="${escHtml(h1Text)}">\n<header class="bu-doc-header">\n  <p class="bu-org">${escHtml(orgLine)}</p>\n  <h1>${escHtml(h1Text)}</h1>\n</header>\n${inner}\n</article>\n`;
  const words = snippet.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().split(' ').filter(Boolean).length;
  const tableCount = (snippet.match(/<table\b/gi) || []).length;
  return { title: h1Text, snippet, words, tableCount };
}

function renderStandaloneDropin(title, snippet) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<meta name="referrer" content="no-referrer">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'; object-src 'none'">
<title>${escHtml(title)} — Clean Native HTML CMS Drop-In</title>
<style>
  *,*::before,*::after{box-sizing:border-box}
  body{font-family:system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;line-height:1.6;color:#0f172a;background:#fff;margin:0;padding:1.5rem 1.25rem;overflow-wrap:anywhere}
  .bu-cms-content{max-width:900px;margin:0 auto}
  .bu-doc-header{border-bottom:3px solid #00432b;padding-bottom:0.75rem;margin-bottom:1.15rem}
  .bu-org{font-size:0.8rem;font-weight:700;text-transform:uppercase;letter-spacing:0.05em;color:#005a43;margin:0 0 0.25rem}
  h1{font-size:1.55rem;line-height:1.25;margin:0;color:#00432b}
  h2{font-size:1.18rem;line-height:1.3;margin:1.35rem 0 0.45rem;color:#00432b;border-bottom:1px solid #cbd5e1;padding-bottom:0.2rem}
  h3{font-size:1.02rem;margin:1rem 0 0.35rem;color:#0f172a}
  p{margin:0 0 0.72rem}
  ul,ol{margin:0 0 0.85rem;padding-inline-start:1.45rem}
  li{margin-bottom:0.3rem}
  a{color:#005a43;text-decoration:underline;text-underline-offset:2px}
  a:focus-visible{outline:3px solid #005a43;outline-offset:2px}
  .ocr-banner,.bu-ocr-warning{background:#fef3c7;border:2px solid #b45309;border-inline-start:6px solid #92400e;color:#451a03;border-radius:8px;padding:0.85rem 1rem;margin-bottom:1.1rem;font-size:0.89rem}
  .ocr-banner p,.bu-ocr-warning p{margin:0}
  .diagram-box{background:#eff6ff;border:1px solid #93c5fd;border-inline-start:5px solid #1d4ed8;border-radius:8px;padding:0.85rem 1rem;margin:1rem 0}
  section.doc-page{margin-bottom:1.25rem}
  .table-wrap{width:100%;overflow-x:auto;margin:0.85rem 0 1rem;border:1px solid #cbd5e1;border-radius:8px}
  table{width:100%;border-collapse:collapse;font-size:0.86rem}
  caption{caption-side:top;text-align:left;font-weight:700;color:#00432b;padding:0.5rem 0.65rem;background:#f0fdf4;border-bottom:1px solid #bbf7d0}
  th,td{border-bottom:1px solid #e2e8f0;padding:0.48rem 0.62rem;text-align:left;vertical-align:top}
  thead th{background:#00432b;color:#fff;font-size:0.8rem}
  tbody th{background:#f8fafc;color:#0f172a;font-weight:700}
  tbody tr:nth-child(even) td{background:#f8fafc}
  code{font-family:ui-monospace,SFMono-Regular,Consolas,monospace;font-size:0.82rem;overflow-wrap:anywhere}
  @media (forced-colors:active){.table-wrap,.ocr-banner,.bu-ocr-warning{border:1px solid CanvasText}}
  @media print{body{padding:0}.bu-cms-content{max-width:none}.table-wrap{overflow:visible}}
</style>
</head>
<body>
${snippet}</body>
</html>
`;
}

function buildBinghamtonNativeHtmlPack({ showcaseDir = DEFAULT_SHOWCASE_DIR } = {}) {
  const docsRoot = path.join(showcaseDir, 'docs');
  const outDir = path.join(showcaseDir, 'tools', 'NATIVE_HTML_DROPIN_PACK');
  fs.mkdirSync(outDir, { recursive: true });

  const docs = [];
  for (const meta of DROPIN_DOCS) {
    const srcHtml = path.join(docsRoot, meta.slug, '03_ACCESSIBLE_WEB_VERSION.html');
    if (!fs.existsSync(srcHtml)) {
      throw new Error(`Missing source HTML for Binghamton drop-in doc: ${srcHtml}`);
    }
    const raw = fs.readFileSync(srcHtml, 'utf8');
    const { title, snippet, words, tableCount } = stripBinghamtonChrome(raw, meta);
    const dropinName = `${meta.slug}_cms_dropin.html`;
    const dropinHtml = renderStandaloneDropin(title, snippet);
    const outPath = path.join(outDir, dropinName);
    fs.writeFileSync(outPath, dropinHtml, 'utf8');
    docs.push({
      ...meta,
      title,
      words,
      tableCount,
      dropinName,
      dropinBytes: Buffer.byteLength(dropinHtml, 'utf8'),
      snippetBytes: Buffer.byteLength(snippet, 'utf8'),
      snippet,
    });
  }

  const cards = docs.map((d, i) => `
    <article class="card${d.ocrDraft ? ' is-ocr' : ''}">
      <div class="card-head">
        <div class="card-info">
          <div class="pill-row">
            <span class="kicker-num">Drop-In #${i + 1}</span>
            <span class="unit-pill">${escHtml(d.unit)}</span>
            ${d.ocrDraft ? '<span class="ocr-pill">OCR_DRAFT_NEEDS_PROOFREAD</span>' : '<span class="ready-pill">Zero-JS Semantic HTML</span>'}
          </div>
          <h2>${escHtml(d.title)}</h2>
          <p class="meta"><code>${escHtml(d.slug)}</code> &middot; ${d.pages} pp &middot; ${d.words.toLocaleString('en-US')} words &middot; ${d.tableCount} table(s) &middot; ${Math.max(1, Math.round(d.dropinBytes / 1024))} KB standalone HTML</p>
        </div>
        <div class="btn-row">
          <a class="btn pri" href="${escHtml(d.dropinName)}">Preview Clean HTML</a>
          <a class="btn sec" href="../../docs/${escHtml(d.slug)}/01_ORIGINAL.pdf">Original PDF</a>
          <button type="button" class="btn copy-btn" data-snippet-id="snip-${i}">Copy Clean CMS Snippet</button>
        </div>
      </div>
      <details>
        <summary>Inspect raw Modern Campus / Omni CMS / Google Sites HTML snippet (${Math.max(1, Math.round(d.snippetBytes / 1024))} KB)</summary>
        <textarea id="snip-${i}" readonly aria-label="Clean HTML snippet for ${escHtml(d.title)}">${escHtml(d.snippet)}</textarea>
      </details>
    </article>`).join('\n');

  const indexHtml = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<meta name="referrer" content="no-referrer">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; base-uri 'none'; form-action 'none'; object-src 'none'">
<title>Binghamton University — 12-Doc Native HTML CMS Drop-In Pack</title>
<style>
  *,*::before,*::after{box-sizing:border-box}
  body{font-family:system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;margin:0;background:#f8fafc;color:#0f172a;line-height:1.55;overflow-wrap:anywhere}
  .skip-link{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap;background:#00432b;color:#fff;padding:0.6rem 1rem;font-weight:700;text-decoration:none;z-index:1000}
  .skip-link:focus{position:fixed;top:0.5rem;left:0.5rem;width:auto;height:auto;overflow:visible;clip-path:none;outline:3px solid #ffd166;outline-offset:2px}
  a:focus-visible,button:focus-visible,textarea:focus-visible,summary:focus-visible{outline:3px solid #005a43;outline-offset:2px}
  .top-nav{background:#00301e;padding:0.5rem 1.25rem;border-bottom:1px solid rgba(255,255,255,0.2)}
  .top-nav .inner,header .inner,main,footer .inner{max-width:1080px;margin:0 auto}
  .top-nav a{color:#fff;text-decoration:none;font-weight:700;font-size:0.83rem;padding:0.26rem 0.65rem;border:1px solid rgba(255,255,255,0.35);border-radius:6px;display:inline-block;margin:0.15rem 0.35rem 0.15rem 0}
  .top-nav a:hover{background:#fff;color:#00301e}
  header.hero{background:#00432b;color:#fff;padding:1.55rem 1.25rem;border-bottom:5px solid #6ec1e4}
  .kicker{margin:0 0 0.25rem;font-size:0.78rem;font-weight:700;text-transform:uppercase;letter-spacing:0.06em;color:#bbf7d0}
  h1{margin:0 0 0.42rem;font-size:1.6rem;line-height:1.2}
  header p{margin:0;color:#e2f5ec;max-width:860px}
  main{padding:1.25rem 1.25rem 2.5rem}
  .note{background:#fffbeb;border:1px solid #f59e0b;border-inline-start:5px solid #b45309;color:#78350f;border-radius:8px;padding:0.82rem 1rem;margin-bottom:1rem;font-size:0.88rem}
  .status{margin:0 0 0.95rem;padding:0.58rem 0.85rem;border-radius:8px;background:#ecfdf5;color:#00432b;border:1px solid #86efac;font-weight:700;font-size:0.86rem}
  .card{background:#fff;border:1px solid #cbd5e1;border-top:4px solid #005a43;border-radius:10px;padding:1rem 1.15rem;margin-bottom:0.95rem}
  .card.is-ocr{border-top-color:#b45309}
  .card-head{display:flex;flex-wrap:wrap;justify-content:space-between;gap:0.75rem;align-items:flex-start}
  .card-info{flex:1 1 380px;min-width:0}
  .pill-row{display:flex;flex-wrap:wrap;gap:0.35rem;margin-bottom:0.3rem}
  .kicker-num{display:inline-block;background:#dcfce7;color:#14532d;font-weight:700;font-size:0.74rem;padding:0.16rem 0.52rem;border-radius:999px}
  .unit-pill{display:inline-block;background:#e0f2fe;color:#0c4a6e;font-weight:700;font-size:0.74rem;padding:0.16rem 0.52rem;border-radius:999px}
  .ready-pill{display:inline-block;background:#f1f5f9;color:#334155;font-weight:700;font-size:0.74rem;padding:0.16rem 0.52rem;border-radius:999px}
  .ocr-pill{display:inline-block;background:#fef3c7;color:#78350f;border:1px solid #d97706;font-weight:700;font-size:0.74rem;padding:0.14rem 0.52rem;border-radius:999px}
  .card h2{margin:0 0 0.2rem;font-size:1.08rem;color:#00432b}
  .meta{margin:0;font-size:0.82rem;color:#475569}
  .btn-row{display:flex;flex-wrap:wrap;gap:0.45rem;align-items:center}
  .btn{display:inline-block;padding:0.46rem 0.82rem;min-height:36px;border-radius:7px;font-weight:700;font-size:0.83rem;text-decoration:none;border:1.5px solid #00432b;cursor:pointer;font-family:inherit;background:#fff;color:#00432b;line-height:1.25}
  .btn.pri{background:#00432b;color:#fff}
  .btn.sec{background:#e0f2fe;color:#0b2545;border-color:#7dd3fc}
  .copy-btn{background:#ffd166;color:#00301e;border-color:#b45309}
  details{margin-top:0.72rem}
  summary{cursor:pointer;font-weight:700;color:#005a43;font-size:0.85rem;padding:0.2rem 0;min-height:24px}
  textarea{width:100%;min-height:175px;margin-top:0.45rem;padding:0.62rem;border:1px solid #64748b;border-radius:6px;font-family:ui-monospace,SFMono-Regular,Consolas,monospace;font-size:0.78rem;color:#0f172a;background:#f8fafc}
  footer{background:#00301e;color:#e2f5ec;padding:1rem 1.25rem;font-size:0.82rem}
  footer a{color:#ffd166}
  @media (forced-colors:active){.card,.note,.status{border:1px solid CanvasText}}
  @media print{.skip-link,.top-nav,.btn-row,.status{display:none!important}body{background:#fff}.card{break-inside:avoid}}
</style>
</head>
<body>
<a class="skip-link" href="#main-content">Skip to main content</a>
<nav class="top-nav" aria-label="Drop-in pack navigation"><div class="inner">
  <a href="../../index.html">&larr; Back to Binghamton Showcase</a>
  <a href="../../02_PROFESSORS_5MIN_PLAYBOOK.html">5-Min Playbook</a>
  <a href="../../03_SUNY_SCALE_ESTIMATOR.html">SUNY Scale Estimator</a>
  <a href="../CAMPUS_DAY2_MONITOR_PREVIEW.html">Day-2 Site &amp; Drive Monitor Preview</a>
  <a href="../../BEFORE_AFTER_DEMO.html">Before/After Slider &amp; Audio</a>
</div></nav>
<header class="hero"><div class="inner">
  <p class="kicker">Binghamton University (SUNY) &middot; 5 Psychology + 7 Campus-Wide Docs &middot; Modern Campus / Omni CMS Ready</p>
  <h1>12-Doc Native HTML CMS Drop-In Pack</h1>
  <p>Zero-JavaScript semantic HTML snippets stripped of AlloFlow showcase chrome so department and campus offices can paste concise handbooks, tuition sheets, emergency plans, policies, and checklists straight into web pages &mdash; <strong>permanently retiring recurring PDF re-tagging</strong> every time a date or requirement changes.</p>
</div></header>
<main id="main-content">
  <div class="note" role="note"><strong>Honest Human Review &amp; Permanence Note:</strong> Compare every draft verbatim against its <code>01_ORIGINAL.pdf</code> before pasting into Modern Campus / Omni CMS or Google Sites. Automated conversion is an advisory draft only (<code>complianceClaim: false</code>), not legal ADA Title II, Section 508, or SUNY Policy 6901 certification. <strong>Note:</strong> <code>bp_06_bns_preliminary_exams</code> carries its mandatory <code>OCR_DRAFT_NEEDS_PROOFREAD</code> banner inside the snippet itself because it originated from a 0-character scan.</div>
  <p id="copy-status" class="status" role="status" aria-live="polite">Ready &mdash; click &ldquo;Copy Clean CMS Snippet&rdquo; on any card (or expand to inspect and copy manually).</p>
  ${cards}
</main>
<footer><div class="inner"><p>Generated deterministically by <code>dev-tools/build_binghamton_native_html_pack.cjs</code> &middot; Open-Source AlloFlow (GNU AGPL-3.0) &middot; Independent technical preview (no Binghamton University or SUNY endorsement implied).</p></div></footer>
<script>
(function(){
  var statusEl = document.getElementById('copy-status');
  var buttons = document.querySelectorAll('.copy-btn');
  for (var i = 0; i < buttons.length; i++) {
    buttons[i].addEventListener('click', function(){
      var ta = document.getElementById(this.getAttribute('data-snippet-id'));
      if (!ta) return;
      var det = ta.closest('details');
      var txt = ta.value;
      function setMsg(msg){ if (statusEl) statusEl.textContent = msg; }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(txt).then(function(){
          setMsg('Copied clean CMS HTML snippet (' + txt.length.toLocaleString('en-US') + ' chars) to clipboard.');
        }, function(){
          if (det) det.open = true;
          ta.focus();
          ta.select();
          setMsg('Clipboard unavailable — snippet expanded and selected for Ctrl+C / Cmd+C.');
        });
      } else {
        if (det) det.open = true;
        ta.focus();
        ta.select();
        setMsg('Snippet expanded and selected for Ctrl+C / Cmd+C.');
      }
    });
  }
})();
</script>
</body>
</html>
`;
  fs.writeFileSync(path.join(outDir, 'index.html'), indexHtml, 'utf8');
  return {
    ok: true,
    outDir,
    count: docs.length,
    indexBytes: Buffer.byteLength(indexHtml, 'utf8'),
    docs: docs.map(({ snippet, ...rest }) => rest),
  };
}

if (require.main === module) {
  const args = process.argv.slice(2);
  let showcaseDir = DEFAULT_SHOWCASE_DIR;
  const idx = args.indexOf('--dir');
  if (idx !== -1 && args[idx + 1]) showcaseDir = args[idx + 1];
  console.log(JSON.stringify(buildBinghamtonNativeHtmlPack({ showcaseDir }), null, 2));
}

module.exports = { DROPIN_DOCS, stripBinghamtonChrome, buildBinghamtonNativeHtmlPack };
