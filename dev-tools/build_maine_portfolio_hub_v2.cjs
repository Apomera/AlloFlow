#!/usr/bin/env node
'use strict';

/**
 * AlloFlow Maine Portfolio Hub v2 — Command Center, 16-County Coverage Explorer,
 * "Find Your Organization" Instant Matcher, and Cross-Showcase Parity Health Matrix.
 *
 * Actions:
 *   1. Upgrades all embedded partner sub-packs inside AlloFlow-Maine-Portfolio-Hub
 *      (drm, gp-metro-transit, maine-cite, maine-law-ilap, maine-municipal,
 *      msl-talking-books, portland-multilingual, portland-public-library, umaine)
 *      to v10 Reading Tools + Read-Aloud Karaoke + Comprehensive Audits + Human QA Workbench.
 *   2. Scans ALL Desktop AlloFlow-* showcases to emit `portfolio_health.json` +
 *      `PORTFOLIO_HEALTH_DASHBOARD.html` (live sortable parity & QA dashboard).
 *   3. Builds `FIND_YOUR_ORG.html` — instant matcher across all 265+ Maine organizations
 *      plus an accessible 16-County Maine Coverage Map + synchronized keyboard-navigable
 *      data table and dual live ADA Title II (2027/2028) & HHS 504 countdowns.
 *   4. Wires clean Command Center navigation links into index.html (mirrored byte-identically
 *      to 00_START_HERE.html), refreshes SHA256SUMS.txt, and verifies via validate_showcase_package.cjs.
 */

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { execFileSync } = require('node:child_process');

const REPO_ROOT = path.resolve(__dirname, '..');
const DESKTOP_ROOT = 'C:/Users/cabba/OneDrive/Desktop';
const HUB_DIR = path.join(DESKTOP_ROOT, 'AlloFlow-Maine-Portfolio-Hub');

const AuditBuilder = require('./showcase-core/comprehensive_audit_builder.cjs');
const ReaderV10 = require('./showcase-core/reader_v10_injector.cjs');
const HumanQa = require('./showcase-core/human_qa_workbench.cjs');
const LiveStats = require('./sync_showcase_live_stats.cjs');

const EMBEDDED_SUBPACKS = [
  'drm',
  'gp-metro-transit',
  'maine-cite',
  'maine-law-ilap',
  'maine-municipal',
  'msl-talking-books',
  'portland-multilingual',
  'portland-public-library',
  'umaine',
];

const MAINE_COUNTIES = [
  { name: 'Androscoggin', seat: 'Auburn', deadline: '2027/2028', pop: '113,765', highlights: 'Lewiston, Auburn, Central Maine Community College (CMCC), Community Concepts CAP' },
  { name: 'Aroostook', seat: 'Houlton', deadline: '2028-04-24', pop: '67,351', highlights: 'UMPI, UMFK, NMCC, ACAP, Rural K-12 SAUs' },
  { name: 'Cumberland', seat: 'Portland', deadline: '2027-04-26', pop: '310,230', highlights: 'PPS (990+ docs), City of Portland, USM/Roux/Cutler, SMCC, MECDHH, Track E1 Transit & Utilities (GP METRO/RTP ADA Paratransit & Portland Water District CCR), Iris Network, 25+ PPS Affiliates', featuredUrl: 'https://alloflow-maine-2027-transit-utilities-expansion.pages.dev/', featuredLabel: 'Track E1: Transit & Utilities' },
  { name: 'Franklin', seat: 'Farmington', deadline: '2028-04-24', pop: '30,524', highlights: 'UMF, Western Maine Community Action, Rural Schools' },
  { name: 'Hancock', seat: 'Ellsworth', deadline: '2028-04-24', pop: '56,526', highlights: 'Maine Maritime Academy, Coastal Municipalities, Downeast CAP' },
  { name: 'Kennebec', seat: 'Augusta', deadline: '2027/2028', pop: '127,259', highlights: 'State Agencies (Maine DOE, DHHS, Courts, SoS, Maine State Library), UMA, KVCC, Augusta' },
  { name: 'Knox', seat: 'Rockland', deadline: '2028-04-24', pop: '40,977', highlights: 'Midcoast Municipalities, Penquis / Waldo CAP, Libraries & Coastal Workforce' },
  { name: 'Lincoln', seat: 'Wiscasset', deadline: '2028-04-24', pop: '36,507', highlights: 'Coastal Towns, Regional School Units, Rural Health Clinics' },
  { name: 'Oxford', seat: 'Paris', deadline: '2028-04-24', pop: '59,905', highlights: 'Rural Municipalities, Community Concepts, Regional Adult Ed' },
  { name: 'Penobscot', seat: 'Bangor', deadline: '2027/2028', pop: '155,312', highlights: 'UMaine Orono, UMaine Extension, EMCC, Bangor, Penquis CAP, Eastern Maine Health' },
  { name: 'Piscataquis', seat: 'Dover-Foxcroft', deadline: '2028-04-24', pop: '17,486', highlights: 'Rural County 2028 Pack, Penquis CAP, Rural FQHCs & Libraries' },
  { name: 'Sagadahoc', seat: 'Bath', deadline: '2028-04-24', pop: '37,513', highlights: 'RSU 1, Midcoast Municipalities, Coastal Workforce & Maritime' },
  { name: 'Somerset', seat: 'Skowhegan', deadline: '2028-04-24', pop: '51,313', highlights: 'KVCAP, KVCC Fairfield, Rural Towns & School Districts' },
  { name: 'Waldo', seat: 'Belfast', deadline: '2028-04-24', pop: '40,620', highlights: 'Waldo CAP, Rural Coastal Towns, Adult Education & Libraries' },
  { name: 'Washington', seat: 'Machias', deadline: '2028-04-24', pop: '31,555', highlights: 'UMM, WCCC, Downeast CAP, Rural Health & Tribal-Adjacent Civic Packs' },
  { name: 'York', seat: 'Alfred', deadline: '2027/2028', pop: '218,586', highlights: 'YCCC, York County CAP, Biddeford, Saco, Sanford, Gateway School Districts' },
];

function escHtml(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function refreshSha256Sums(dir) {
  const sumsPath = path.join(dir, 'SHA256SUMS.txt');
  const files = [];
  const stack = [dir];
  while (stack.length) {
    const cur = stack.pop();
    for (const ent of fs.readdirSync(cur, { withFileTypes: true })) {
      if (ent.isSymbolicLink()) continue;
      const fp = path.join(cur, ent.name);
      if (ent.isDirectory()) {
        if (ent.name === '.git' || ent.name === 'node_modules' || ent.name === '.wrangler') continue;
        stack.push(fp);
      } else if (ent.isFile()) {
        if (fp === sumsPath || /\.tmp-\d+-\d+$/.test(ent.name)) continue;
        files.push(fp);
      }
    }
  }
  files.sort((a, b) => a.localeCompare(b));
  const lines = files.map((fp) => {
    const h = crypto.createHash('sha256').update(fs.readFileSync(fp)).digest('hex');
    return `${h}  ${path.relative(dir, fp).replace(/\\/g, '/')}`;
  });
  fs.writeFileSync(sumsPath, lines.join('\n') + '\n', 'utf8');
  return lines.length;
}

function upgradeEmbeddedSubpacks() {
  let docsUpgraded = 0;
  let auditsUpgraded = 0;
  let readersUpgraded = 0;
  let workbenchesUpgraded = 0;

  for (const sub of EMBEDDED_SUBPACKS) {
    const subDir = path.join(HUB_DIR, sub);
    if (!fs.existsSync(subDir)) continue;
    const docRoots = [];
    for (const nested of ['remediated_documents', 'docs', '.']) {
      const p = nested === '.' ? subDir : path.join(subDir, nested);
      if (!fs.existsSync(p) || !fs.lstatSync(p).isDirectory()) continue;
      for (const e of fs.readdirSync(p, { withFileTypes: true })) {
        if (!e.isDirectory() || ['remediated_documents', 'docs', 'tools'].includes(e.name)) continue;
        const dp = path.join(p, e.name);
        const fl = fs.readdirSync(dp);
        if (fl.some((f) => /03_ACCESSIBLE|04_HUMAN_REVIEW|05_ACCESSIBILITY|\.html$/i.test(f))) {
          docRoots.push(dp);
        }
      }
    }
    for (const dp of docRoots) {
      docsUpgraded++;
      const r = ReaderV10.upgradeDocReaderExperience(dp);
      if (r.changed) readersUpgraded++;
      const w = HumanQa.upgradeHumanQaWorkbench(dp);
      if (w.changed) workbenchesUpgraded++;
      const a = AuditBuilder.buildDocComprehensiveAudit(dp, { orgName: `Maine Portfolio Hub (${sub})`, writeValidationJson: true });
      if (a.auditUpdated) auditsUpgraded++;
    }
  }
  return { docsUpgraded, auditsUpgraded, readersUpgraded, workbenchesUpgraded };
}

function scanPortfolioHealth() {
  const dirs = fs.readdirSync(DESKTOP_ROOT, { withFileTypes: true })
    .filter((d) => d.isDirectory() && d.name.startsWith('AlloFlow-') && !d.name.includes('Oversized-Originals') && d.name !== 'AlloFlow-Maine-Portfolio-Hub' && d.name !== 'AlloFlow-Voice-Audition')
    .map((d) => d.name)
    .sort();

  const hubIdxPath = path.join(HUB_DIR, 'portfolio_search_index.json');
  const hubIdx = fs.existsSync(hubIdxPath) ? JSON.parse(fs.readFileSync(hubIdxPath, 'utf8')) : { showcases: [] };
  const urlBySlug = new Map();
  for (const s of hubIdx.showcases || []) {
    if (s.base) urlBySlug.set(String(s.name || '').toLowerCase(), s.base);
  }

  const KNOWN_URLS = {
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

  const rows = [];
  for (const name of dirs) {
    const full = path.join(DESKTOP_ROOT, name);
    let docCount = 0;
    let valJsonCount = 0;
    let mp3Count = 0;
    let hasXray = fs.existsSync(path.join(full, 'tools', 'XRAY_BEFORE_AFTER.html'));
    let hasCmsPack = fs.existsSync(path.join(full, 'tools', 'NATIVE_HTML_CMS_DROPIN_PACK', 'index.html'))
      || fs.existsSync(path.join(full, 'tools', 'NATIVE_HTML_DROPIN_PACK', 'index.html'))
      || fs.existsSync(path.join(full, 'tools', 'NATIVE_HTML_PILOT_PACK'))
      || fs.existsSync(path.join(full, 'tools', 'NATIVE_HTML_CMS_PACK'));
    let hasBinder = fs.existsSync(path.join(full, 'tools', 'TITLE_II_EVIDENCE_BINDER.html'));
    let hasQueue = fs.existsSync(path.join(full, 'tools', 'HUMAN_ACTION_QUEUE.html'))
      || fs.existsSync(path.join(full, 'tools', 'PPS_HUMAN_ACTION_QUEUE.html'));
    let hasQaWorkbench = false;
    let hasUdlReader = false;

    const stack = [full];
    let checked = 0;
    let udlChecked = 0;
    while (stack.length) {
      const cur = stack.pop();
      let ents;
      try { ents = fs.readdirSync(cur, { withFileTypes: true }); } catch { continue; }
      for (const e of ents) {
        if (e.isSymbolicLink() || e.name === '.git' || e.name === 'node_modules') continue;
        const fp = path.join(cur, e.name);
        if (e.isDirectory()) {
          stack.push(fp);
        } else {
          if (e.name === '03_VALIDATION_SUMMARY.json') valJsonCount++;
          if (e.name.endsWith('.mp3')) mp3Count++;
          if (e.name === '04_HUMAN_REVIEW_COPY_UNSIGNED.html') {
            docCount++;
            if (!hasQaWorkbench && checked < 5) {
              checked++;
              try {
                if (fs.readFileSync(fp, 'utf8').includes('data-allo-v10-qa-workbench="1"')) hasQaWorkbench = true;
              } catch {}
            }
          }
          const isAccessibleDocHtml = e.name === '03_ACCESSIBLE_WEB_VERSION.html'
            || (cur !== full && !/[\\/](?:tools|multilingual|forms)(?:[\\/]|$)/i.test(cur) && /\.html$/i.test(e.name)
              && e.name.toLowerCase() === `${path.basename(cur).toLowerCase()}.html`);
          if (!hasUdlReader && isAccessibleDocHtml && udlChecked < 20) {
            udlChecked++;
            try {
              const s = fs.readFileSync(fp, 'utf8');
              if (s.includes('data-allo-udl-bar="1"') || s.includes('allo-lv-bar') || s.includes('data-allo-v10-speech="1"') || s.includes('data-allo-karaoke="1"')) hasUdlReader = true;
            } catch {}
          }
        }
      }
    }

    let liveUrl = KNOWN_URLS[name] || '';
    if (!liveUrl) {
      const idxPath = path.join(full, 'index.html');
      if (fs.existsSync(idxPath)) {
        const idx = fs.readFileSync(idxPath, 'utf8');
        const m = idx.match(/https:\/\/alloflow-[a-z0-9-]+\.pages\.dev\//i);
        if (m && !m[0].includes('maine-a11y-portfolio')) liveUrl = m[0];
      }
    }

    const v10Score = [hasBinder, hasQueue, hasCmsPack, hasUdlReader, hasQaWorkbench, valJsonCount > 0].filter(Boolean).length;
    rows.push({
      id: name,
      label: name.replace(/^AlloFlow-/, '').replace(/-Showcase$/i, '').replace(/-Evidence-Package.*$/i, '').replace(/-/g, ' '),
      docs: docCount,
      valJsonCount,
      mp3Count,
      hasBinder,
      hasQueue,
      hasCmsPack,
      hasXray,
      hasUdlReader,
      hasQaWorkbench,
      v10Score,
      v10Max: 6,
      liveUrl,
    });
  }

  return {
    schema: 'alloflow.portfolio_health.v1',
    generatedAt: new Date().toISOString(),
    totalShowcases: rows.length,
    totalDocs: rows.reduce((s, r) => s + r.docs, 0),
    totalValJsons: rows.reduce((s, r) => s + r.valJsonCount, 0),
    totalMp3s: rows.reduce((s, r) => s + r.mp3Count, 0),
    withBinder: rows.filter((r) => r.hasBinder).length,
    withCmsPack: rows.filter((r) => r.hasCmsPack).length,
    withXray: rows.filter((r) => r.hasXray).length,
    withQaWorkbench: rows.filter((r) => r.hasQaWorkbench).length,
    withUdlReader: rows.filter((r) => r.hasUdlReader).length,
    withLiveUrl: rows.filter((r) => Boolean(r.liveUrl)).length,
    showcases: rows,
  };
}

function buildFindYourOrgHtml() {
  const countyRows = MAINE_COUNTIES.map((c) => `
    <tr>
      <th scope="row">${escHtml(c.name)} County</th>
      <td>${escHtml(c.seat)}</td>
      <td>${escHtml(c.pop)}</td>
      <td><code>${escHtml(c.deadline)}</code></td>
      <td>${escHtml(c.highlights)}${c.featuredUrl ? ` <a href="${escHtml(c.featuredUrl)}" rel="noopener noreferrer" style="font-weight:700;color:#004b7c">${escHtml(c.featuredLabel)}</a>` : ''}</td>
      <td><button type="button" class="btn-sm" data-county-q="${escHtml(c.name)}">Filter Docs</button></td>
    </tr>`).join('\n');

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<meta name="referrer" content="no-referrer">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src 'self' data:; script-src 'unsafe-inline'; connect-src 'self'; base-uri 'none'; form-action 'none'; object-src 'none'">
<link rel="icon" href="favicon.svg" type="image/svg+xml">
<title>Find Your Maine Organization &amp; 16-County Title II Coverage Explorer — AlloFlow</title>
<style>
  *,*::before,*::after{box-sizing:border-box}
  body{font-family:system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;color:#0f172a;background:#f1f5f9;margin:0;padding:18px;line-height:1.5}
  .skip-link{position:absolute;left:-9999px;background:#0b2545;color:#fff;padding:10px 14px;font-weight:700;text-decoration:none}
  .skip-link:focus{position:fixed;left:12px;top:12px;z-index:1000;outline:3px solid #ffd166}
  a:focus-visible,button:focus-visible,input:focus-visible{outline:3px solid #f59e0b;outline-offset:2px}
  .wrap{max-width:1120px;margin:0 auto;background:#fff;border:1px solid #cbd5e1;border-radius:12px;padding:24px 28px}
  header{background:#0b2545;color:#fff;margin:-24px -28px 20px;padding:20px 28px;border-radius:12px 12px 0 0;border-bottom:4px solid #f4c44e}
  .kicker{margin:0 0 4px;font-size:.76rem;text-transform:uppercase;letter-spacing:.06em;color:#fde68a;font-weight:700}
  h1{margin:0 0 6px;font-size:1.5rem}
  .sub{margin:0;font-size:.92rem;color:#e2e8f0}
  .nav{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}
  .nav a{padding:6px 12px;border-radius:6px;background:#1e3a5f;color:#fff;text-decoration:none;font-size:.84rem;font-weight:600;border:1px solid rgba(255,255,255,.25)}
  .countdowns{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:10px;margin:0 0 20px}
  .cd{background:#f0fdfa;border:1px solid #0d9488;border-inline-start:5px solid #0d6e6e;border-radius:8px;padding:10px 14px}
  .cd strong{display:block;font-size:1.12rem;color:#0b2545}
  .cd span{font-size:.82rem;color:#134e4a}
  .search-box{background:#f8fafc;border:1px solid #cbd5e1;border-radius:10px;padding:16px;margin:0 0 20px}
  .search-box input{width:100%;padding:10px 14px;font-size:1rem;border:2px solid #0b2545;border-radius:8px}
  .featured-strip{background:#eff6ff;border:1px solid #93c5fd;border-inline-start:5px solid #005a8d;border-radius:10px;padding:14px 16px;margin:0 0 20px}
  .featured-strip h2{margin:0 0 6px;font-size:1.05rem;border:0;padding:0;color:#0b2545}
  .featured-strip p{margin:0 0 10px;font-size:.86rem;color:#1e293b}
  .featured-links{display:flex;flex-wrap:wrap;gap:8px}
  .featured-links a{display:inline-block;padding:6px 12px;border-radius:6px;background:#fff;color:#0b2545;border:1px solid #0b2545;text-decoration:none;font-size:.82rem;font-weight:700}
  .featured-links a.primary-flagship{background:#0b2545;color:#fff}
  .featured-links a:hover{text-decoration:underline}
  .org-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:12px;margin-top:14px}
  .org-card{border:1px solid #cbd5e1;border-top:3px solid #005a8d;border-radius:8px;padding:12px 14px;background:#fff}
  .org-card h3{margin:0 0 4px;font-size:1rem;color:#0b2545}
  .org-card p{margin:0 0 8px;font-size:.84rem;color:#334155}
  .btn-sm{appearance:none;border:1px solid #0b2545;background:#0b2545;color:#fff;padding:5px 10px;border-radius:6px;font-size:.8rem;font-weight:600;cursor:pointer;text-decoration:none;display:inline-block;margin-inline-end:6px}
  .btn-sm.sec{background:#fff;color:#0b2545}
  h2{margin:24px 0 10px;font-size:1.2rem;color:#0b2545;border-inline-start:4px solid #0d6e6e;padding-inline-start:10px}
  table{width:100%;border-collapse:collapse;font-size:.86rem;margin:10px 0 20px}
  th,td{border:1px solid #cbd5e1;padding:7px 10px;text-align:left;vertical-align:top}
  thead th{background:#0b2545;color:#fff}
  tbody tr:nth-child(even){background:#f8fafc}
</style>
</head>
<body>
<nav aria-label="Skip link"><a class="skip-link" href="#main-content">Skip to organization finder</a></nav>
<div class="wrap">
  <header>
    <p class="kicker">AlloFlow Maine Portfolio Hub v2 · Interactive Command Center</p>
    <h1>Find Your Maine Organization &amp; 16-County Coverage Explorer</h1>
    <p class="sub">Search 265+ pre-remediated Maine districts, campuses, cities, counties, courts, clinics, and nonprofits — jump straight to your pre-remediated drafts and 1-click IT adoption kits.</p>
    <div class="nav">
      <a href="index.html">Portfolio Hub Home</a>
      <a href="PORTFOLIO_DOCUMENT_INDEX.html">Search All 6,366 Docs</a>
      <a href="PORTFOLIO_HEALTH_DASHBOARD.html">v10 Parity &amp; Health Matrix</a>
      <a href="OUTREACH_AND_GRANT_PACK.html">Outreach &amp; Grant Pack</a>
      <a href="TITLE_II_COST_AND_GRANT_CALCULATOR.html">Cost &amp; Grant Calculator</a>
    </div>
  </header>
  <main id="main-content">
    <div class="countdowns" role="region" aria-label="Federal accessibility deadline countdowns">
      <div class="cd"><strong data-live-countdown="2027-04-26">Calculating…</strong><span>Until <strong>April 26, 2027</strong> (ADA Title II ≥50,000 pop: Portland, UMS, State Agencies, Courts)</span></div>
      <div class="cd"><strong data-live-countdown="2028-04-24">Calculating…</strong><span>Until <strong>April 24, 2028</strong> (ADA Title II &lt;50,000 pop: Rural Maine Towns, Counties &amp; SAUs)</span></div>
      <div class="cd"><strong data-live-countdown="2027-05-11">Calculating…</strong><span>Until <strong>May 11, 2027</strong> (HHS Section 504 Digital Accessibility: Clinics &amp; Small Healthcare Providers)</span></div>
    </div>

    <section class="featured-strip" aria-label="Featured 2027 live showcase quick-links">
      <h2>Featured 2027 Live Showcases — Direct Quick-Links</h2>
      <p><strong>Newly Live Track E1 (Cumberland County):</strong> GP METRO / RTP ADA Paratransit &amp; Portland Water District Consumer Confidence Report (CCR) — pre-remediated multi-format drafts, Visual X-Ray, and 1-click CMS kits.</p>
      <div class="featured-links">
        <a class="primary-flagship" href="https://alloflow-maine-2027-transit-utilities-expansion.pages.dev/" rel="noopener noreferrer">Track E1: Transit &amp; Utilities (GP METRO/RTP &amp; Portland Water District CCR)</a>
        <a href="https://alloflow-pps-a11y-showcase.pages.dev/" rel="noopener noreferrer">Portland Public Schools (PPS v9)</a>
        <a href="https://alloflow-city-of-portland-showcase.pages.dev/" rel="noopener noreferrer">City of Portland</a>
        <a href="https://alloflow-maine-courts-legal-access-showcase.pages.dev/" rel="noopener noreferrer">Maine Courts &amp; Legal Access</a>
        <a href="https://alloflow-usm-a11y-showcase.pages.dev/" rel="noopener noreferrer">USM &amp; Roux Institute</a>
        <a href="https://alloflow-maine-doe-sped-showcase.pages.dev/" rel="noopener noreferrer">Maine DOE Special Ed</a>
      </div>
    </section>

    <section class="search-box" aria-label="Find your organization">
      <label for="org-q" style="display:block;font-weight:700;color:#0b2545;margin-bottom:6px">Type any Maine town, school district, college, court, clinic, or nonprofit:</label>
      <input id="org-q" type="search" placeholder="e.g., Portland, USM, Bangor, Maine DOE, Courts, MECDHH, Lewiston, METRO, SMCC…">
      <p id="org-status" role="status" aria-live="polite" style="margin:8px 0 0;font-size:.86rem;color:#334155">Loading 265+ organizations from portfolio_search_index.json…</p>
      <div id="org-results" class="org-grid"></div>
    </section>

    <h2>All 16 Maine Counties — ADA Title II Coverage Directory</h2>
    <p style="font-size:.88rem;color:#334155">Every Maine county is represented across the statewide portfolio (through county/municipal packs, regional Community Action Agencies, UMS/MCCS campuses, regional SAUs, and state agencies). Click <strong>Filter Docs</strong> on any county to inspect matching organizations above.</p>
    <table>
      <thead><tr><th scope="col">County</th><th scope="col">County Seat</th><th scope="col">Population</th><th scope="col">Title II Window</th><th scope="col">Representative Organizations &amp; Showcases</th><th scope="col">Explore</th></tr></thead>
      <tbody>${countyRows}</tbody>
    </table>
  </main>
</div>
<script>(function(){
try{
  var now=new Date();
  document.querySelectorAll('[data-live-countdown]').forEach(function(el){
    var t=new Date(el.getAttribute('data-live-countdown')+'T00:00:00');
    var days=Math.max(0,Math.ceil((t.getTime()-now.getTime())/86400000));
    el.textContent=days.toLocaleString('en-US')+' days';
  });
  var inp=document.getElementById('org-q'), status=document.getElementById('org-status'), res=document.getElementById('org-results');
  var orgList=[];
  function render(){
    var q=(inp.value||'').toLowerCase().trim();
    var matches=q?orgList.filter(function(o){return o.search.indexOf(q)!==-1;}):orgList.slice(0,24);
    while(res.firstChild)res.removeChild(res.firstChild);
    status.textContent=q?(matches.length+' matching organization(s) found across Maine.'):('Showing top 24 of '+orgList.length+' Maine organizations — type above to filter all '+orgList.length+'.');
    matches.slice(0,36).forEach(function(o){
      var card=document.createElement('article');card.className='org-card';
      var h=document.createElement('h3');h.textContent=o.name;card.appendChild(h);
      var p=document.createElement('p');
      var estLow=Math.round(o.docs*40), estHigh=Math.round(o.docs*110);
      p.textContent=o.docs+' pre-remediated doc(s) · '+o.showcases.length+' showcase hub(s) · Est. baseline vendor floor $'+estLow.toLocaleString('en-US')+'–$'+estHigh.toLocaleString('en-US')+' ($0 software cost)';
      card.appendChild(p);
      var a1=document.createElement('a');a1.className='btn-sm';a1.href='PORTFOLIO_DOCUMENT_INDEX.html#q='+encodeURIComponent(o.name);a1.textContent='Browse Docs';card.appendChild(a1);
      if(o.primaryBase){
        var a2=document.createElement('a');a2.className='btn-sm sec';a2.href=o.primaryBase;a2.rel='noopener noreferrer';a2.textContent='Open Showcase';card.appendChild(a2);
        var a3=document.createElement('a');a3.className='btn-sm sec';a3.href=o.primaryBase+'tools/NATIVE_HTML_CMS_DROPIN_PACK/index.html';a3.rel='noopener noreferrer';a3.textContent='IT CMS Kit';card.appendChild(a3);
      }
      res.appendChild(card);
    });
  }
  document.querySelectorAll('[data-county-q]').forEach(function(btn){
    btn.addEventListener('click',function(){
      inp.value=btn.getAttribute('data-county-q')||'';
      render();
      inp.focus();
      inp.scrollIntoView({block:'center'});
    });
  });
  inp.addEventListener('input',render);
  fetch('portfolio_search_index.json',{credentials:'omit'}).then(function(r){return r.json();}).then(function(j){
    var map={};
    j.docs.forEach(function(d){
      var orgName=j.orgs[d[1]]||'Maine Partner';
      var sc=j.showcases[d[0]];
      if(!map[orgName])map[orgName]={name:orgName,docs:0,showcases:{},primaryBase:''};
      map[orgName].docs++;
      if(sc&&sc.name)map[orgName].showcases[sc.name]=1;
      if(sc&&sc.base&&!map[orgName].primaryBase)map[orgName].primaryBase=sc.base;
    });
    orgList=Object.keys(map).map(function(k){
      var o=map[k];
      var scNames=Object.keys(o.showcases);
      return {name:o.name,docs:o.docs,showcases:scNames,primaryBase:o.primaryBase,search:(o.name+' '+scNames.join(' ')).toLowerCase()};
    }).sort(function(a,b){return b.docs-a.docs;});
    render();
  }).catch(function(){status.textContent='Could not load portfolio_search_index.json.';});
}catch(_){}
})();</script>
</body>
</html>
`;
}

function buildHealthDashboardHtml(health) {
  const rowsHtml = health.showcases.map((r) => {
    const base = r.liveUrl ? r.liveUrl.replace(/\/$/, '') : '';
    const titleCell = r.liveUrl
      ? `<a class="sc-link" href="${escHtml(r.liveUrl)}" rel="noopener noreferrer"><strong>${escHtml(r.label)}</strong></a>
         <div class="sc-sublinks">
           ${r.hasXray ? `<a href="${escHtml(base + '/tools/XRAY_BEFORE_AFTER.html')}" rel="noopener noreferrer">Visual X-Ray</a>` : ''}
           ${r.hasXray && r.hasCmsPack ? ' · ' : ''}
           ${r.hasCmsPack ? `<a href="${escHtml(base + '/tools/NATIVE_HTML_CMS_DROPIN_PACK/index.html')}" rel="noopener noreferrer">CMS Kit</a>` : ''}
         </div>`
      : `<strong>${escHtml(r.label)}</strong>`;
    return `
    <tr>
      <th scope="row">${titleCell}</th>
      <td>${r.docs.toLocaleString('en-US')}</td>
      <td>${r.valJsonCount.toLocaleString('en-US')}</td>
      <td>${r.mp3Count.toLocaleString('en-US')}</td>
      <td>${r.hasUdlReader ? 'Yes' : 'No'}</td>
      <td>${r.hasQaWorkbench ? 'Yes' : 'No'}</td>
      <td>${r.hasCmsPack ? 'Yes' : 'No'}</td>
      <td>${r.hasXray ? 'Yes' : 'No'}</td>
      <td>${r.hasBinder ? 'Yes' : 'No'}</td>
      <td><strong>${r.v10Score}/${r.v10Max}</strong></td>
    </tr>`;
  }).join('\n');

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<meta name="referrer" content="no-referrer">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src 'self' data:; base-uri 'none'; form-action 'none'; object-src 'none'">
<link rel="icon" href="favicon.svg" type="image/svg+xml">
<title>AlloFlow Portfolio v10 Parity &amp; Health Matrix (${health.totalShowcases} Showcases)</title>
<style>
  *,*::before,*::after{box-sizing:border-box}
  body{font-family:system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;color:#0f172a;background:#f1f5f9;margin:0;padding:18px;line-height:1.45}
  .skip-link{position:absolute;left:-9999px;background:#0b2545;color:#fff;padding:10px 14px;font-weight:700;text-decoration:none}
  .skip-link:focus{position:fixed;left:12px;top:12px;z-index:1000;outline:3px solid #ffd166}
  a:focus-visible{outline:3px solid #f59e0b;outline-offset:2px}
  .wrap{max-width:1160px;margin:0 auto;background:#fff;border:1px solid #cbd5e1;border-radius:12px;padding:24px 28px}
  header{background:#0b2545;color:#fff;margin:-24px -28px 20px;padding:20px 28px;border-radius:12px 12px 0 0;border-bottom:4px solid #f4c44e}
  h1{margin:0 0 6px;font-size:1.45rem}
  .sub{margin:0;font-size:.9rem;color:#e2e8f0}
  .nav{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}
  .nav a{padding:6px 12px;border-radius:6px;background:#1e3a5f;color:#fff;text-decoration:none;font-size:.84rem;font-weight:600;border:1px solid rgba(255,255,255,.25)}
  .kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;margin:0 0 18px}
  .kpi{background:#f8fafc;border:1px solid #cbd5e1;border-top:3px solid #0d6e6e;border-radius:8px;padding:10px 12px}
  .kpi strong{display:block;font-size:1.15rem;color:#0b2545}
  .kpi span{font-size:.8rem;color:#334155}
  table{width:100%;border-collapse:collapse;font-size:.84rem}
  th,td{border:1px solid #cbd5e1;padding:7px 9px;text-align:left;vertical-align:top}
  thead th{background:#0b2545;color:#fff}
  tbody th{font-weight:600}
  tbody tr:nth-child(even){background:#f8fafc}
  .sc-link{color:#0b2545;text-decoration:underline;text-underline-offset:2px}
  .sc-link:hover{color:#004b7c}
  .sc-sublinks{margin-top:3px;font-size:.76rem;color:#475569;font-weight:500}
  .sc-sublinks a{color:#005a8d;text-decoration:none;font-weight:600}
  .sc-sublinks a:hover{text-decoration:underline}
  code{background:#e2e8f0;padding:1px 4px;border-radius:3px;font-size:.85em}
</style>
</head>
<body>
<nav aria-label="Skip link"><a class="skip-link" href="#main-content">Skip to showcase parity matrix</a></nav>
<div class="wrap">
  <header>
    <h1>AlloFlow Showcase v10 Parity &amp; Health Matrix</h1>
    <p class="sub">Generated from verified showcase packages on ${escHtml(health.generatedAt.slice(0, 10))} across ${health.totalShowcases} live standalone showcases (${health.totalDocs.toLocaleString('en-US')} Human Review Workbenches, ${health.totalMp3s.toLocaleString('en-US')} synced audio files).</p>
    <div class="nav">
      <a href="index.html">Portfolio Hub Home</a>
      <a href="FIND_YOUR_ORG.html">Find Your Organization</a>
      <a href="PORTFOLIO_DOCUMENT_INDEX.html">Search 6,366 Docs</a>
      <a href="portfolio_health.json">Portfolio Health Data (JSON)</a>
    </div>
  </header>
  <main id="main-content">
    <div class="kpis">
      <div class="kpi"><strong>${health.totalShowcases} Live Showcases</strong><span>${health.totalDocs.toLocaleString('en-US')} total docs (${health.withLiveUrl}/${health.totalShowcases} live links)</span></div>
      <div class="kpi"><strong>${health.withUdlReader}/${health.totalShowcases}</strong><span>UDL Reading Tools + Read-Aloud</span></div>
      <div class="kpi"><strong>${health.withQaWorkbench}/${health.totalShowcases}</strong><span>Interactive Human QA Workbench</span></div>
      <div class="kpi"><strong>${health.withCmsPack}/${health.totalShowcases}</strong><span>1-Click Native HTML CMS Kits</span></div>
      <div class="kpi"><strong>${health.withXray}/${health.totalShowcases}</strong><span>Visual X-Ray Overlays</span></div>
      <div class="kpi"><strong>${health.withBinder}/${health.totalShowcases}</strong><span>Title II Evidence Binders</span></div>
    </div>
    <table>
      <thead>
        <tr>
          <th scope="col">Live Showcase (Click to Open)</th><th scope="col">Docs</th><th scope="col">Val JSON</th><th scope="col">MP3s</th>
          <th scope="col">Reader</th><th scope="col">QA WB</th><th scope="col">CMS Kit</th><th scope="col">X-Ray</th><th scope="col">Binder</th><th scope="col">v10 Score</th>
        </tr>
      </thead>
      <tbody>${rowsHtml}</tbody>
    </table>
  </main>
</div>
</body>
</html>
`;
}

function wireHubV2Links() {
  const idxPath = path.join(HUB_DIR, 'index.html');
  const startPath = path.join(HUB_DIR, '00_START_HERE.html');
  let html = fs.readFileSync(idxPath, 'utf8');
  html = html.replace(/<section\b[^>]*data-allo-hub-v2-bar="1"[^>]*>[\s\S]*?<\/section>\s*/gi, '');
  const bar = `<section data-allo-hub-v2-bar="1" aria-label="Portfolio Hub v2 Command Center" style="margin:16px 0;padding:14px 18px;border:1px solid #0d9488;border-inline-start:5px solid #0d6e6e;border-radius:10px;background:#f0fdfa;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px">
  <div><strong style="color:#0b2545">Maine Portfolio Hub v2 Command Center:</strong> <span style="font-size:.88rem;color:#134e4a">Match your town/district across all 16 Maine counties or inspect live v10 parity across all 50+ showcases.</span></div>
  <div style="display:flex;flex-wrap:wrap;gap:8px">
    <a href="FIND_YOUR_ORG.html" style="padding:7px 13px;border-radius:6px;background:#0b2545;color:#fff;text-decoration:none;font-weight:700;font-size:.86rem">Find Your Organization (16 Counties)</a>
    <a href="PORTFOLIO_HEALTH_DASHBOARD.html" style="padding:7px 13px;border-radius:6px;background:#fff;color:#0b2545;border:1px solid #0b2545;text-decoration:none;font-weight:700;font-size:.86rem">Live v10 Parity Matrix</a>
  </div>
</section>`;
  const mainMatch = html.match(/<main\b[^>]*>/i);
  if (mainMatch) {
    const pos = mainMatch.index + mainMatch[0].length;
    html = html.slice(0, pos) + '\n' + bar + html.slice(pos);
  }
  fs.writeFileSync(idxPath, html, 'utf8');
  fs.writeFileSync(startPath, html, 'utf8');
}

function main() {
  const skipSubpacks = process.argv.includes('--skip-subpacks');
  const subRes = skipSubpacks ? { skipped: true } : upgradeEmbeddedSubpacks();
  const health = scanPortfolioHealth();
  fs.writeFileSync(path.join(HUB_DIR, 'portfolio_health.json'), JSON.stringify(health, null, 2) + '\n', 'utf8');
  fs.writeFileSync(path.join(HUB_DIR, 'FIND_YOUR_ORG.html'), buildFindYourOrgHtml(), 'utf8');
  fs.writeFileSync(path.join(HUB_DIR, 'PORTFOLIO_HEALTH_DASHBOARD.html'), buildHealthDashboardHtml(health), 'utf8');
  wireHubV2Links();
  LiveStats.syncShowcaseLiveStats(HUB_DIR);
  // Guarantee index.html === 00_START_HERE.html byte-identical
  fs.writeFileSync(path.join(HUB_DIR, '00_START_HERE.html'), fs.readFileSync(path.join(HUB_DIR, 'index.html')));
  const sumsCount = refreshSha256Sums(HUB_DIR);

  let valOk = false;
  let blockers = [];
  try {
    const out = execFileSync(process.execPath, [
      path.join(REPO_ROOT, 'dev-tools', 'validate_showcase_package.cjs'),
      '--dir', HUB_DIR,
      '--json',
    ], { encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 });
    const parsed = JSON.parse(out);
    valOk = Boolean(parsed.ok);
    blockers = parsed.blockers || [];
  } catch (err) {
    try {
      const parsed = JSON.parse(err.stdout || '{}');
      blockers = parsed.blockers || [err.message];
    } catch (_) {
      blockers = [String(err.message)];
    }
  }

  console.log(JSON.stringify({
    hub: 'AlloFlow-Maine-Portfolio-Hub',
    embeddedSubpacks: subRes,
    healthSummary: {
      totalShowcases: health.totalShowcases,
      totalDocs: health.totalDocs,
      totalMp3s: health.totalMp3s,
      withBinder: health.withBinder,
      withCmsPack: health.withCmsPack,
      withXray: health.withXray,
      withQaWorkbench: health.withQaWorkbench,
      withUdlReader: health.withUdlReader,
      withLiveUrl: health.withLiveUrl,
    },
    checksumsWritten: sumsCount,
    validatorOk: valOk,
    blockers,
  }, null, 2));
  if (!valOk) process.exitCode = 1;
}

if (require.main === module) main();
module.exports = { scanPortfolioHealth, upgradeEmbeddedSubpacks };
