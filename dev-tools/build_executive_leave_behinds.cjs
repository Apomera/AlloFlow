#!/usr/bin/env node
'use strict';

/**
 * AlloFlow Showcase v10.5 — Printable 1-Page QR-Coded Executive Leave-Behind Generator.
 *
 * Uses repo `qrcode.js` (zero external deps, crisp inline SVG QR codes) to generate
 * `tools/EXECUTIVE_LEAVE_BEHIND.html` (Letter 1-page print-ready handout) across all
 * 50 standalone Desktop showcases + Maine Portfolio Hub, with scannable QR codes to:
 *   1. Live Showcase Hub URL
 *   2. Interactive Visual X-Ray Curtain Demo
 *   3. 1-Click IT Native HTML CMS Drop-In Pack
 */

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const vm = require('node:vm');

const REPO_ROOT = path.resolve(__dirname, '..');
const DESKTOP = 'C:/Users/cabba/OneDrive/Desktop';
const { inferShowcaseMeta } = require('./showcase-core/universal_tools_pack.cjs');

// Load repo qrcode.js into an isolated VM sandbox cleanly
const qrSandbox = {};
vm.runInNewContext(fs.readFileSync(path.join(REPO_ROOT, 'qrcode.js'), 'utf8'), qrSandbox);
const qrcodeFn = qrSandbox.qrcode;

function makeQrSvg(url, label) {
  const qr = qrcodeFn(0, 'M');
  qr.addData(String(url));
  qr.make();
  const raw = qr.createSvgTag({ cellSize: 3, margin: 2, scalable: true });
  return raw.replace('<svg ', `<svg role="img" aria-label="${escHtml(label)}" `);
}

function escHtml(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function buildLeaveBehindHtml({ meta, liveBase, docCount, mp3Count, hasXray, hasFormsHub }) {
  const hubUrl = liveBase || 'https://alloflow-maine-a11y-portfolio.pages.dev/';
  const xrayUrl = hasXray ? `${hubUrl.replace(/\/$/, '')}/tools/XRAY_BEFORE_AFTER.html` : `${hubUrl.replace(/\/$/, '')}/BEFORE_AFTER_DEMO.html`;
  const cmsUrl = `${hubUrl.replace(/\/$/, '')}/tools/NATIVE_HTML_CMS_DROPIN_PACK/index.html`;
  const estLow = Math.max(400, docCount * 40);
  const estHigh = Math.max(1100, docCount * 110);

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<meta name="referrer" content="no-referrer">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src 'self' data:; base-uri 'none'; form-action 'none'; object-src 'none'">
<title>1-Page Executive Leave-Behind — ${escHtml(meta.displayTitle)}</title>
<style>
  *,*::before,*::after{box-sizing:border-box}
  body{font-family:system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;color:#0f172a;background:#f1f5f9;margin:0;padding:16px;line-height:1.38;font-size:.86rem}
  .sheet{max-width:840px;margin:0 auto;background:#fff;border:1px solid #cbd5e1;border-radius:10px;padding:18px 22px}
  header{background:#0b2545;color:#fff;margin:-18px -22px 12px;padding:14px 22px;border-radius:10px 10px 0 0;border-bottom:4px solid #f4c44e}
  .kicker{margin:0 0 2px;font-size:.7rem;text-transform:uppercase;letter-spacing:.06em;color:#fde68a;font-weight:700}
  h1{margin:0 0 4px;font-size:1.25rem}
  .sub{margin:0;font-size:.8rem;color:#e2e8f0}
  .kpis{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:10px 0 12px}
  .kpi{background:#f8fafc;border:1px solid #cbd5e1;border-top:3px solid #0d6e6e;border-radius:6px;padding:7px 9px}
  .kpi strong{display:block;font-size:1rem;color:#0b2545}
  .kpi span{font-size:.72rem;color:#334155}
  .cols{display:grid;grid-template-columns:1.1fr .9fr;gap:14px;margin:8px 0 12px}
  h2{margin:6px 0 5px;font-size:.92rem;color:#0b2545;border-inline-start:4px solid #0d6e6e;padding-inline-start:8px}
  ul{margin:0 0 8px;padding-inline-start:16px;font-size:.8rem}
  li{margin-bottom:4px}
  .qr-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin:12px 0}
  .qr-card{border:1px solid #cbd5e1;border-radius:8px;padding:10px;text-align:center;background:#f8fafc}
  .qr-card svg{width:104px;height:104px;display:block;margin:0 auto 6px}
  .qr-card strong{display:block;font-size:.8rem;color:#0b2545;margin-bottom:2px}
  .qr-card span{display:block;font-size:.68rem;color:#334155;word-break:break-all}
  .note{background:#fffbeb;border:1px solid #fcd34d;border-inline-start:4px solid #b45309;border-radius:6px;padding:8px 10px;font-size:.74rem;color:#78350f}
  footer{display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-top:10px;padding-top:8px;border-top:1px solid #cbd5e1;font-size:.74rem;color:#334155}
  @page{size:Letter;margin:.3in}
  @media print{body{background:#fff;padding:0}.sheet{border:0;padding:0;max-width:none}header{margin:0 0 10px;border-radius:0}.no-print{display:none}}
</style>
</head>
<body>
<div class="sheet">
  <header>
    <p class="kicker">AlloFlow Open-Source Accessibility Showcase v10 · 1-Page Printable Executive Brief</p>
    <h1>${escHtml(meta.displayTitle)}</h1>
    <p class="sub">${docCount.toLocaleString('en-US')} Public Documents Pre-Remediated at $0 Software Cost · Target Window: ${escHtml(meta.deadlineLabel)}</p>
  </header>
  <main>
    <div class="kpis">
      <div class="kpi"><strong>${docCount.toLocaleString('en-US')} Docs</strong><span>Multi-format accessible drafts</span></div>
      <div class="kpi"><strong>$0 Software</strong><span>vs. $${estLow.toLocaleString('en-US')}–$${estHigh.toLocaleString('en-US')} vendor floor</span></div>
      <div class="kpi"><strong>${mp3Count.toLocaleString('en-US')} Audio</strong><span>Synced karaoke + Reading Tools</span></div>
      <div class="kpi"><strong>1-Click IT Kit</strong><span>${escHtml(meta.cmsLabel.split('/')[0].trim())} / CMS HTML ready</span></div>
    </div>
    <div class="cols">
      <div>
        <h2>What Is Ready to Inspect Today (Zero Vendor Lock-In)</h2>
        <ul>
          <li><strong>Full Multi-Format Parity:</strong> Semantic HTML5 (with UDL Reading Tools &amp; Click-to-Listen Karaoke), Tagged PDF/UA-2, EPUB 3, and UEB Braille (<code>.brf</code>).</li>
          <li><strong>Interactive Human QA Workbench:</strong> Side-by-side PDF vs. HTML verification with 6-point checklist and tamper-evident SHA-256 sign-off export.</li>
          <li><strong>1-Click CMS HTML Drop-Ins:</strong> Copy clean, zero-JS semantic HTML straight into ${escHtml(meta.cmsLabel)} after human review—stopping PDF maintenance loops.</li>
          ${hasFormsHub ? '<li><strong>HTML5 Fillable Web-Form Twins:</strong> Mobile- and screen-reader-native web forms converted directly from legacy PDF AcroForms.</li>' : ''}
        </ul>
      </div>
      <div>
        <h2>Zero-Egress Security &amp; Local Human QA Funding</h2>
        <ul>
          <li><strong>100% Local &amp; Open Source (GNU AGPL-3.0):</strong> Strict <code>connect-src \'none\'</code> CSP on all outputs; zero student, patient, or patron PII uploaded.</li>
          <li><strong>Direct Grant Impact:</strong> Because software cost is $0, 100% of district or grant funding can pay local blind/AT testers, Braille transcribers, and bilingual liaisons.</li>
          <li><strong>Day-2 Sustainability:</strong> Includes a 3-step Tuesday Morning workflow so new documents stay accessible after ${escHtml(meta.deadline)}.</li>
        </ul>
      </div>
    </div>
    <div class="qr-grid" role="region" aria-label="Scannable quick-access QR codes">
      <div class="qr-card">
        ${makeQrSvg(hubUrl, 'QR code to Live Showcase Hub')}
        <strong>1. Live Showcase Hub</strong>
        <span>${escHtml(hubUrl)}</span>
      </div>
      <div class="qr-card">
        ${makeQrSvg(xrayUrl, 'QR code to Interactive Visual X-Ray Demo')}
        <strong>2. Interactive Visual X-Ray</strong>
        <span>Before/After PDF/UA-2 Curtain Slider</span>
      </div>
      <div class="qr-card">
        ${makeQrSvg(cmsUrl, 'QR code to 1-Click IT CMS Drop-In Pack')}
        <strong>3. 1-Click IT CMS Pack</strong>
        <span>Clean semantic HTML snippets</span>
      </div>
    </div>
    <div class="note" role="note"><strong>Honesty &amp; Governance Notice:</strong> Provided at no cost ($0) with zero organizational endorsement claimed. Automated checks (veraPDF, axe-core, 4-pillar QA) are advisory pre-screens, <strong>not</strong> legal ADA Title II, Section 508, or WCAG compliance certification. Qualified human review remains required prior to official publication.</div>
  </main>
  <footer>
    <span>AlloFlow Open-Source Suite (GNU AGPL-3.0) · Contact: aaron.pomeranz@maine.edu</span>
    <span class="no-print"><a href="../index.html">Back to Hub</a> · Press Ctrl+P to print 1-page Letter handout</span>
  </footer>
</div>
</body>
</html>
`;
}

function main() {
  const hubIdxPath = path.join(DESKTOP, 'AlloFlow-Maine-Portfolio-Hub', 'portfolio_search_index.json');
  const urlMap = new Map();
  if (fs.existsSync(hubIdxPath)) {
    const j = JSON.parse(fs.readFileSync(hubIdxPath, 'utf8'));
    for (const s of j.showcases || []) {
      if (s.base) urlMap.set(String(s.name || '').toLowerCase(), s.base);
    }
  }
  const KNOWN_URLS = {
    'AlloFlow-Maine-Portfolio-Hub': 'https://alloflow-maine-a11y-portfolio.pages.dev/',
    'AlloFlow-PPS-Evidence-Package-UPDATED-v9': 'https://alloflow-pps-a11y-showcase.pages.dev/',
    'AlloFlow-Binghamton-Psych-Showcase': 'https://alloflow-binghamton-psych-showcase.pages.dev/',
    'AlloFlow-MECDHH-GBSD-Showcase': 'https://alloflow-mecdhh-gbsd-showcase.pages.dev/',
    'AlloFlow-Maine-Courts-Legal-Access-Showcase': 'https://alloflow-maine-courts-legal-access-showcase.pages.dev/',
    'AlloFlow-City-of-Portland-Showcase': 'https://alloflow-city-of-portland-showcase.pages.dev/',
    'AlloFlow-Maine-DOE-SpEd-Showcase': 'https://alloflow-maine-doe-sped-showcase.pages.dev/',
    'AlloFlow-DRM-MaineCITE-Showcase': 'https://alloflow-drm-mainecite-showcase.pages.dev/',
    'AlloFlow-Maine-Health-Equity-Showcase': 'https://alloflow-maine-health-equity-showcase.pages.dev/',
    'AlloFlow-USM-Roux-Showcase': 'https://alloflow-usm-a11y-showcase.pages.dev/',
    'AlloFlow-CAST-AEM-Showcase': 'https://alloflow-cast-aem-showcase.pages.dev/',
    'AlloFlow-Federal-A11y-Showcase': 'https://alloflow-federal-a11y-showcase.pages.dev/',
    'AlloFlow-Iris-Network-Showcase': 'https://alloflow-iris-network-showcase.pages.dev/',
    'AlloFlow-FPAE-Evidence-Package': 'https://alloflow-fpae-a11y-showcase.pages.dev/',
    'AlloFlow-FPPS-Evidence-Package': 'https://alloflow-fpps-a11y-showcase.pages.dev/',
    'AlloFlow-Maine-2027-Transit-Utilities-Expansion': 'https://alloflow-maine-2027-transit-utilities-expansion.pages.dev/',
    'AlloFlow-Cumberland-County-Schools-Showcase': 'https://alloflow-cumberland-schools-showcase.pages.dev/',
    'AlloFlow-Greater-Portland-Youth-Family-Coalition-Showcase': 'https://alloflow-portland-family-coalition-showcase.pages.dev/',
    'AlloFlow-Maine-Adult-Ed-Network-Showcase': 'https://alloflow-maine-adult-ed-showcase.pages.dev/',
    'AlloFlow-Maine-Advocacy-Networks-Showcase': 'https://alloflow-maine-advocacy-networks-showcase.pages.dev/',
    'AlloFlow-Maine-Aging-Disability-Recovery-Showcase': 'https://alloflow-maine-aging-disability-recovery-showcase.pages.dev/',
    'AlloFlow-Maine-Arts-Museums-Culture-Showcase': 'https://alloflow-maine-arts-museums-culture-showcase.pages.dev/',
    'AlloFlow-Maine-Civic-Life-PFML-Showcase': 'https://alloflow-maine-civic-life-pfml-showcase.pages.dev/',
    'AlloFlow-Maine-Civic-SMCC-Showcase': 'https://alloflow-maine-civic-a11y-showcase.pages.dev/',
    'AlloFlow-Maine-Community-Action-CAPs-Showcase': 'https://alloflow-maine-community-action-showcase.pages.dev/',
    'AlloFlow-Maine-Community-Partners-Showcase': 'https://alloflow-maine-community-partners-showcase.pages.dev/',
    'AlloFlow-Maine-Conservation-Trails-Outdoors-Showcase': 'https://alloflow-maine-conservation-trails-showcase.pages.dev/',
    'AlloFlow-Maine-FQHCs-Rural-Health-Showcase': 'https://alloflow-maine-fqhc-rural-health-showcase.pages.dev/',
    'AlloFlow-Maine-Gateway-Districts-Showcase': 'https://alloflow-maine-gateway-districts-showcase.pages.dev/',
    'AlloFlow-Maine-Housing-Hunger-SafetyNet-Showcase': 'https://alloflow-maine-housing-hunger-showcase.pages.dev/',
    'AlloFlow-Maine-K12-SpEd-MTSS-Showcase': 'https://alloflow-maine-k12-mtss-showcase.pages.dev/',
    'AlloFlow-Maine-Libraries-Literacy-Showcase': 'https://alloflow-maine-libraries-literacy-showcase.pages.dev/',
    'AlloFlow-Maine-MCCS-DHHS-Showcase': 'https://alloflow-maine-mccs-dhhs-showcase.pages.dev/',
    'AlloFlow-Maine-Municipalities-2028-Showcase': 'https://alloflow-maine-municipalities-2028-showcase.pages.dev/',
    'AlloFlow-Maine-Regional-K12-Districts-Showcase': 'https://alloflow-maine-regional-k12-districts-showcase.pages.dev/',
    'AlloFlow-Maine-Rural-Counties-2028-Showcase': 'https://alloflow-maine-rural-2028-showcase.pages.dev/',
    'AlloFlow-Maine-State-Agencies-Libraries-Transit-Showcase': 'https://alloflow-maine-state-civic-access-showcase.pages.dev/',
    'AlloFlow-Maine-Veterans-Military-Families-Showcase': 'https://alloflow-maine-veterans-military-showcase.pages.dev/',
    'AlloFlow-Maine-Workforce-SBDC-Coastal-Showcase': 'https://alloflow-maine-workforce-sbdc-coastal-showcase.pages.dev/',
    'AlloFlow-MCCS-7Campus-Deep-Showcase': 'https://alloflow-mccs-7campus-deep-showcase.pages.dev/',
    'AlloFlow-PPS-2026-27-Fresh-Expansion': 'https://alloflow-pps-fresh-expansion-showcase.pages.dev/',
    'AlloFlow-PPS-Affiliates-Clinical-Gov': 'https://alloflow-pps-clinical-governance.pages.dev/',
    'AlloFlow-PPS-Affiliates-College-STEM-Meals': 'https://alloflow-pps-college-stem-meals.pages.dev/',
    'AlloFlow-PPS-Affiliates-Housing-City-Transit': 'https://alloflow-pps-housing-city-transit.pages.dev/',
    'AlloFlow-PPS-Affiliates-Multilingual-Youth': 'https://alloflow-pps-multilingual-youth.pages.dev/',
    'AlloFlow-UMaine-Extension-Showcase': 'https://alloflow-umaine-extension-showcase.pages.dev/',
    'AlloFlow-UMaine-Orono-Deep-Showcase': 'https://alloflow-umaine-orono-deep-showcase.pages.dev/',
    'AlloFlow-UMS-All-Campuses-Cutler-Showcase': 'https://alloflow-ums-all-campuses-showcase.pages.dev/',
    'AlloFlow-UMS-Governance-UMF-UMA-Showcase': 'https://alloflow-ums-governance-umf-uma-showcase.pages.dev/',
    'AlloFlow-UMS-Northern-Maritime-Showcase': 'https://alloflow-ums-northern-maritime-showcase.pages.dev/',
    'AlloFlow-USM-Cutler-Deep-Showcase': 'https://alloflow-usm-cutler-deep-showcase.pages.dev/',
  };

  let hubHealthTotals = { docs: 6053, mp3s: 4241 };
  const hubHealthPath = path.join(DESKTOP, 'AlloFlow-Maine-Portfolio-Hub', 'portfolio_health.json');
  if (fs.existsSync(hubHealthPath)) {
    try {
      const hh = JSON.parse(fs.readFileSync(hubHealthPath, 'utf8'));
      if (hh.totalDocs) hubHealthTotals.docs = hh.totalDocs;
      if (hh.totalMp3s) hubHealthTotals.mp3s = hh.totalMp3s;
    } catch (_) {}
  }

  let count = 0;
  for (const ent of fs.readdirSync(DESKTOP, { withFileTypes: true })) {
    if (!ent.isDirectory() || !ent.name.startsWith('AlloFlow-') || ent.name.includes('Oversized-Originals')) continue;
    const scDir = path.join(DESKTOP, ent.name);
    const toolsDir = path.join(scDir, 'tools');
    if (!fs.existsSync(toolsDir)) fs.mkdirSync(toolsDir, { recursive: true });
    const meta = inferShowcaseMeta(scDir);
    let docCount = 0;
    let mp3Count = 0;
    const statsPath = path.join(scDir, 'showcase_live_stats.json');
    if (fs.existsSync(statsPath)) {
      try {
        const st = JSON.parse(fs.readFileSync(statsPath, 'utf8'));
        docCount = st.totalDocs || st.diskDocDirs || 0;
        mp3Count = (st.artifacts && st.artifacts.audioMp3) || 0;
      } catch (_) {}
    }
    if (ent.name === 'AlloFlow-Maine-Portfolio-Hub') { docCount = hubHealthTotals.docs; mp3Count = hubHealthTotals.mp3s; }

    const liveBase = KNOWN_URLS[ent.name] || `https://${ent.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.pages.dev/`;
    const hasXray = fs.existsSync(path.join(toolsDir, 'XRAY_BEFORE_AFTER.html'));
    const hasFormsHub = fs.existsSync(path.join(toolsDir, 'FILLABLE_WEB_FORMS_HUB.html'));
    const html = buildLeaveBehindHtml({ meta, liveBase, docCount, mp3Count, hasXray, hasFormsHub });
    const outPath = path.join(toolsDir, 'EXECUTIVE_LEAVE_BEHIND.html');
    const prevHtml = fs.existsSync(outPath) ? fs.readFileSync(outPath, 'utf8') : null;
    if (prevHtml !== html) {
      fs.writeFileSync(outPath, html, 'utf8');
    }

    // Update SHA256SUMS.txt (skip PPS so concurrent PPS builders retain ownership of PPS SHA256SUMS.txt)
    const sumsPath = path.join(scDir, 'SHA256SUMS.txt');
    if (ent.name !== 'AlloFlow-PPS-Evidence-Package-UPDATED-v9' && fs.existsSync(sumsPath)) {
      const h = crypto.createHash('sha256').update(Buffer.from(html, 'utf8')).digest('hex');
      const rel = 'tools/EXECUTIVE_LEAVE_BEHIND.html';
      const expectedLine = `${h}  ${rel}`;
      const rawSums = fs.readFileSync(sumsPath, 'utf8');
      let found = false;
      let changed = false;
      const lines = rawSums.split(/\r?\n/).filter(Boolean).map((l) => {
        if (l.endsWith('  ' + rel)) {
          found = true;
          if (l !== expectedLine) changed = true;
          return expectedLine;
        }
        return l;
      });
      if (!found) {
        lines.push(expectedLine);
        changed = true;
      }
      if (changed) {
        fs.writeFileSync(sumsPath, lines.join('\n') + '\n', 'utf8');
      }
    }
    count++;
  }
  console.log(`[QR LEAVE-BEHIND] Generated 1-page printable QR Executive Leave-Behinds across ${count} showcases!`);
}

main();
