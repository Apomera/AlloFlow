#!/usr/bin/env node
'use strict';

/**
 * Build Native HTML Drop-In Pilot Pack (Wave 44).
 *
 * Reads the 8 short vital PILOT_NOW_T1_READY policy/notice documents from PPS v9,
 * strips AlloFlow showcase chrome (skip links, review banners, inline scripts,
 * data-ml-seg attributes), and emits:
 *   1. 8 ultra-clean, Finalsite-ready standalone HTML drop-ins (`<slug>_cms_dropin.html`)
 *      with semantic headings/lists/tables/links, scoped CSS, noindex/nofollow, zero JS.
 *   2. `index.html` — WCAG 2.2 AA interactive preview hub with 1-click "Copy Clean CMS Snippet"
 *      buttons (zero `innerHTML`, CSP-safe, keyboard-accessible).
 */

const fs = require('node:fs');
const path = require('node:path');

const DEFAULT_PPS_DIR = 'C:/Users/cabba/OneDrive/Desktop/AlloFlow-PPS-Evidence-Package-UPDATED-v9';
const PILOT_SLUGS = [
  '415_iij_individualized_instruction_67aa7f',
  '319_ihbac_child_find',
  '362_ihbaa_special_ed_referral_and_use_of_gen_ed_inte',
  '77_pps_legal_notice_rfp_26087_bus_gps',
  '192_business_meeting_workshop_tuesday_april_1_2025',
  '317_ebca_comprehensive_emergency_management_plan_for',
  '59_pps_board_policy_ebca',
  '332_acab_harassment_and_sexual_harassment_of_sch_2',
];

function escHtml(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function stripShowcaseChrome(html) {
  const titleMatch = /<title[^>]*>([\s\S]*?)<\/title>/i.exec(html);
  const title = titleMatch ? titleMatch[1].replace(/\s+/g, ' ').trim() : 'PPS Document';
  const mainMatch = /<main[^>]*>([\s\S]*?)<\/main>/i.exec(html);
  let inner = '';
  if (mainMatch) {
    inner = mainMatch[1];
  } else {
    const bodyMatch = /<body[^>]*>([\s\S]*?)<\/body>/i.exec(html);
    inner = bodyMatch ? bodyMatch[1] : html;
  }

  // Extract doc header inside <header class="doc-header"> if sitting outside <main>
  const docHdrMatch = /<header\b[^>]*class="[^"]*doc-header[^"]*"[^>]*>[\s\S]*?<\/header>/i.exec(html);
  const headerOutsideMain = docHdrMatch && !inner.includes(docHdrMatch[0]) ? docHdrMatch[0] + '\n' : '';

  let clean = headerOutsideMain + inner;
  // Remove scripts, styles, skip links, review banners, and AlloFlow draft markers
  clean = clean
    .replace(/<script\b[\s\S]*?<\/script>/gi, '')
    .replace(/<style\b[\s\S]*?<\/style>/gi, '')
    .replace(/<nav\b[^>]*class="[^"]*skip-nav[^"]*"[^>]*>[\s\S]*?<\/nav>/gi, '')
    .replace(/<a\b[^>]*class="[^"]*skip-link[^"]*"[^>]*>[\s\S]*?<\/a>/gi, '')
    .replace(/<div\b[^>]*class="[^"]*review-banner[^"]*"[^>]*>[\s\S]*?<\/div>/gi, '')
    .replace(/<div\b[^>]*class="[^"]*reviewer-comment[^"]*"[^>]*>[\s\S]*?<\/div>/gi, '')
    .replace(/\s+data-(?:ml-seg|allo-[a-z0-9-]+)(?:="[^"]*")?/gi, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();

  // Ensure proper CMS snippet wrapper and check heading count
  const snippet = `<article class="pps-cms-content" aria-label="${escHtml(title)}">\n${clean}\n</article>\n`;
  const words = clean.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().split(' ').filter(Boolean).length;
  return { title, snippet, words };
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
<title>${escHtml(title)} — Clean Native HTML Drop-In</title>
<style>
  *,*::before,*::after{box-sizing:border-box}
  body{font-family:system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;line-height:1.6;color:#0f172a;background:#fff;margin:0;padding:1.5rem 1.25rem;overflow-wrap:anywhere}
  .pps-cms-content{max-width:780px;margin:0 auto}
  header.doc-header{border-bottom:3px solid #0b2545;padding-bottom:0.7rem;margin-bottom:1.1rem}
  .org,.org-line{font-size:0.84rem;font-weight:700;text-transform:uppercase;letter-spacing:0.04em;color:#0b2545;margin:0 0 0.25rem}
  .doc-code{margin:0.2rem 0 0;color:#475569;font-size:0.88rem}
  h1{font-size:1.55rem;line-height:1.25;margin:0;color:#0b2545}
  h2{font-size:1.18rem;line-height:1.3;margin:1.35rem 0 0.45rem;color:#0b2545;border-bottom:1px solid #cbd5e1;padding-bottom:0.2rem}
  h3{font-size:1.02rem;margin:1rem 0 0.35rem;color:#0f2942}
  p{margin:0 0 0.75rem}
  ul,ol{margin:0 0 0.9rem;padding-inline-start:1.45rem}
  li{margin-bottom:0.35rem}
  a{color:#005a8d;text-decoration:underline;text-underline-offset:2px}
  a:focus-visible{outline:3px solid #0b57d0;outline-offset:2px}
  table{width:100%;border-collapse:collapse;margin:0.85rem 0}
  th,td{border:1px solid #94a3b8;padding:0.5rem 0.65rem;text-align:left;vertical-align:top}
  thead th{background:#f1f5f9;color:#0b2545}
  .meta-block{background:#f8fafc;border:1px solid #cbd5e1;border-inline-start:4px solid #005a8d;border-radius:6px;padding:0.7rem 0.95rem;margin:0 0 1rem}
  .page-foot{margin-top:1.5rem;padding-top:0.55rem;border-top:1px solid #cbd5e1;font-size:0.85rem;color:#475569}
  @media print{body{padding:0}.pps-cms-content{max-width:none}}
</style>
</head>
<body>
${snippet}</body>
</html>
`;
}

function buildPilotPack({ ppsDir = DEFAULT_PPS_DIR } = {}) {
  const rd = path.join(ppsDir, 'remediated_documents');
  const outDir = path.join(ppsDir, 'tools', 'NATIVE_HTML_PILOT_PACK');
  fs.mkdirSync(outDir, { recursive: true });

  const docs = [];
  for (const slug of PILOT_SLUGS) {
    const srcHtml = path.join(rd, slug, '03_ACCESSIBLE_WEB_VERSION.html');
    if (!fs.existsSync(srcHtml)) {
      throw new Error(`Missing source HTML for pilot doc: ${srcHtml}`);
    }
    const raw = fs.readFileSync(srcHtml, 'utf8');
    const { title, snippet, words } = stripShowcaseChrome(raw);
    const dropinName = `${slug}_cms_dropin.html`;
    const dropinHtml = renderStandaloneDropin(title, snippet);
    fs.writeFileSync(path.join(outDir, dropinName), dropinHtml, 'utf8');
    docs.push({ slug, title, words, dropinName, dropinBytes: Buffer.byteLength(dropinHtml, 'utf8'), snippet });
  }

  const cards = docs.map((d, i) => `
    <article class="card">
      <div class="card-head">
        <div>
          <span class="kicker-num">Pilot #${i + 1}</span>
          <h2>${escHtml(d.title)}</h2>
          <p class="meta"><code>${escHtml(d.slug)}</code> &middot; ${d.words} words &middot; ${Math.max(1, Math.round(d.dropinBytes / 1024))} KB standalone HTML (zero JS)</p>
        </div>
        <div class="btn-row">
          <a class="btn pri" href="${escHtml(d.dropinName)}">Preview Clean HTML</a>
          <a class="btn sec" href="../../remediated_documents/${escHtml(d.slug)}/01_ORIGINAL.pdf">Original PDF</a>
          <button type="button" class="btn copy-btn" data-snippet-id="snip-${i}">Copy Clean CMS Snippet</button>
        </div>
      </div>
      <details>
        <summary>Inspect raw Finalsite-ready HTML snippet</summary>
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
<title>8-Doc Native HTML Drop-In Pilot Pack — Portland Public Schools</title>
<style>
  *,*::before,*::after{box-sizing:border-box}
  body{font-family:system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;margin:0;background:#f8fafc;color:#0f172a;line-height:1.55;overflow-wrap:anywhere}
  .skip-link{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap;background:#0b2545;color:#fff;padding:0.6rem 1rem;font-weight:700;text-decoration:none;z-index:1000}
  .skip-link:focus{position:fixed;top:0.5rem;left:0.5rem;width:auto;height:auto;overflow:visible;clip-path:none;outline:3px solid #ffd166;outline-offset:2px}
  a:focus-visible,button:focus-visible,textarea:focus-visible,summary:focus-visible{outline:3px solid #005a8d;outline-offset:2px}
  .top-nav{background:#14365f;padding:0.5rem 1.25rem}
  .top-nav .inner,header .inner,main,footer .inner{max-width:1080px;margin:0 auto}
  .top-nav a{color:#fff;text-decoration:none;font-weight:700;font-size:0.84rem;padding:0.25rem 0.65rem;border:1px solid rgba(255,255,255,0.35);border-radius:6px;display:inline-block;margin:0.15rem 0.35rem 0.15rem 0}
  header.hero{background:#0b2545;color:#fff;padding:1.5rem 1.25rem;border-bottom:5px solid #f4c44e}
  .kicker{margin:0 0 0.25rem;font-size:0.78rem;font-weight:700;text-transform:uppercase;letter-spacing:0.06em;color:#fde68a}
  h1{margin:0 0 0.4rem;font-size:1.6rem;line-height:1.2}
  header p{margin:0;color:#e2e8f0;max-width:860px}
  main{padding:1.25rem 1.25rem 2.5rem}
  .note{background:#fffbeb;border:1px solid #f59e0b;border-inline-start:5px solid #b45309;color:#78350f;border-radius:8px;padding:0.8rem 1rem;margin-bottom:1.1rem;font-size:0.88rem}
  .status{margin:0 0 0.9rem;padding:0.55rem 0.85rem;border-radius:8px;background:#eef2ff;color:#1e3a8a;border:1px solid #c7d2fe;font-weight:700;font-size:0.86rem}
  .card{background:#fff;border:1px solid #cbd5e1;border-top:4px solid #0d6e6e;border-radius:10px;padding:1rem 1.15rem;margin-bottom:0.95rem}
  .card-head{display:flex;flex-wrap:wrap;justify-content:space-between;gap:0.75rem;align-items:flex-start}
  .kicker-num{display:inline-block;background:#ccfbf1;color:#115e59;font-weight:700;font-size:0.74rem;padding:0.15rem 0.5rem;border-radius:999px;margin-bottom:0.25rem}
  .card h2{margin:0 0 0.2rem;font-size:1.08rem;color:#0b2545}
  .meta{margin:0;font-size:0.82rem;color:#475569}
  .btn-row{display:flex;flex-wrap:wrap;gap:0.45rem;align-items:center}
  .btn{display:inline-block;padding:0.42rem 0.78rem;border-radius:7px;font-weight:700;font-size:0.82rem;text-decoration:none;border:1px solid #0b2545;cursor:pointer;font-family:inherit;background:#fff;color:#0b2545}
  .btn.pri{background:#0b2545;color:#fff}
  .btn.sec{background:#eef2ff;color:#1e3a8a;border-color:#c7d2fe}
  .copy-btn{background:#ffd166;color:#0b2545;border-color:#b45309}
  details{margin-top:0.7rem}
  summary{cursor:pointer;font-weight:700;color:#005a8d;font-size:0.85rem;padding:0.2rem 0}
  textarea{width:100%;min-height:170px;margin-top:0.45rem;padding:0.6rem;border:1px solid #64748b;border-radius:6px;font-family:ui-monospace,SFMono-Regular,Consolas,monospace;font-size:0.78rem;color:#0f172a;background:#f8fafc}
  footer{background:#0b2545;color:#e2e8f0;padding:1rem 1.25rem;font-size:0.82rem}
  footer a{color:#fde68a}
  @media print{.skip-link,.top-nav,.btn-row,.status{display:none!important}body{background:#fff}.card{break-inside:avoid}}
</style>
</head>
<body>
<a class="skip-link" href="#main-content">Skip to main content</a>
<nav class="top-nav" aria-label="Pilot pack navigation"><div class="inner">
  <a href="../../00_START_HERE.html">&larr; Back to PPS v9 Showcase</a>
  <a href="../FINALSITE_MATCHER_PREVIEW.html">Finalsite Day-1 CSV Matcher</a>
  <a href="../../multilingual/GLOSSARY_CONSISTENCY_AUDIT.html">Wave 1 Glossary Audit</a>
</div></nav>
<header class="hero"><div class="inner">
  <p class="kicker">Finalsite Native HTML Pilot · PILOT_NOW_T1_READY (8 Short Vital Docs)</p>
  <h1>8-Doc Native HTML Drop-In Pilot Pack</h1>
  <p>Clean, zero-JavaScript semantic HTML snippets stripped of AlloFlow showcase chrome so PPS staff can paste these 8 short policies and notices directly into Finalsite &mdash; permanently retiring recurring PDF remediation on every future policy edit.</p>
</div></header>
<main id="main-content">
  <div class="note" role="note"><strong>Human Review &amp; Permanence Note:</strong> Compare each draft verbatim against its <code>01_ORIGINAL.pdf</code> before publishing in Finalsite. Automated conversion does not substitute for Board/policy-office review or human assistive-technology sign-off (<code>complianceClaim: false</code>). Once posted as native HTML, edits happen once on the web page — no PDF re-tagging required.</div>
  <p id="copy-status" class="status" role="status" aria-live="polite">Ready: click &ldquo;Copy Clean CMS Snippet&rdquo; on any card to copy clean HTML to your clipboard.</p>
  ${cards}
</main>
<footer><div class="inner"><p>Generated deterministically by <code>dev-tools/build_native_html_pilot_pack.cjs</code> · Open-Source AlloFlow (GNU AGPL-3.0) · Advisory Drafts Only.</p></div></footer>
<script>
(function(){
  var st = document.getElementById('copy-status');
  document.querySelectorAll('.copy-btn').forEach(function(btn){
    btn.addEventListener('click', function(){
      var ta = document.getElementById(btn.getAttribute('data-snippet-id'));
      var det = ta.closest('details');
      var txt = ta.value;
      function done(msg){ st.textContent = msg; }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(txt).then(function(){
          done('Copied clean Finalsite HTML snippet (' + txt.length + ' chars) to clipboard.');
        }, function(){
          if (det) det.open = true;
          ta.select();
          done('Clipboard blocked — snippet expanded and selected for manual Ctrl+C / Cmd+C.');
        });
      } else {
        if (det) det.open = true;
        ta.select();
        done('Snippet expanded and selected for manual Ctrl+C / Cmd+C.');
      }
    });
  });
})();
</script>
</body>
</html>
`;
  fs.writeFileSync(path.join(outDir, 'index.html'), indexHtml, 'utf8');
  return { ok: true, outDir, count: docs.length, docs: docs.map(({ snippet, ...rest }) => rest) };
}

if (require.main === module) {
  const args = process.argv.slice(2);
  let ppsDir = DEFAULT_PPS_DIR;
  const idx = args.indexOf('--pps-dir');
  if (idx !== -1 && args[idx + 1]) ppsDir = args[idx + 1];
  const res = buildPilotPack({ ppsDir });
  console.log(JSON.stringify(res, null, 2));
}

module.exports = { PILOT_SLUGS, stripShowcaseChrome, buildPilotPack };
