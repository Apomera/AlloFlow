'use strict';

// Script-free, form-free 1-Page IT Security, Privacy & Accessibility Brief
// for PAE & district IT reviewers. Strictly fits 1 US Letter page with <=1px overflow.
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');

const escape = value => String(value ?? '').replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));

const BRIEF_DATA = Object.freeze({
  kicker: 'AlloFlow · Portland Adult Education · District IT, Security & Accessibility Review',
  title: 'IT Security, Privacy & Accessibility Brief',
  subtitle: 'Static, offline-capable adult education practice platform (Waitlist Bridge & Full Study Library)',
  badgeLines: ['1-Page Executive Brief', 'Static · Zero-PII'],
  kpis: [
    { strong: 'Zero PII · Zero Login', detail: 'No accounts, rosters, cookies, analytics, or third-party tracking' },
    { strong: 'Zero localStorage', detail: 'Library keeps state in RAM only; 1-click Clear all on shared PCs' },
    { strong: 'Strict SHA-256 CSP', detail: "connect-src 'none', X-Frame-Options: DENY, 100% static files" },
    { strong: 'WCAG 2.1 AA · 0 Errors', detail: 'Verified 360px & 1280px, 16 languages incl. AR/PS/FA RTL' },
  ],
  cards: [
    {
      title: '1. Data Privacy & Shared-Device Hygiene',
      accent: false,
      bullets: [
        'Full Study Library (pae-library.html): zero localStorage, zero sessionStorage, zero indexedDB, and zero cookies. All quiz marks, study timers, and Leitner boxes stay in tab memory until closed or wiped via Clear all.',
        'Optional learner-carried exports: offline backup HTML files and 1-page Zero-PII Waitlist Study Summary Slips (deterministic SHA-256 code PAE-XXXX-XXXX + PAE1| QR) exclude names, emails, phone numbers, DOBs, and student IDs.',
        'Guided Bridge (pae-study.html): local-only browser progress with dedicated loaner mode (?shared=1) that hides unlocked profiles, supports ephemeral guest visits, and allows optional 6-digit profile codes.',
        'Opt-in microphone self-checks (Record & Compare): strictly local tab-RAM Blobs released immediately on stop, tab switch, or unload; never uploaded. Guided Bridge enforces Permissions-Policy: microphone=().',
      ],
    },
    {
      title: '2. Application Security & Static Hosting (site/)',
      accent: false,
      bullets: [
        '100% static deployment: serve only the site/ folder over program-approved HTTPS (Cloudflare Pages, Netlify, or district static web host). Zero backend servers, databases, API keys, or external CDNs/fonts.',
        'Defense-in-depth CSP: every learner and staff page enforces exact inline SHA-256 style/script hashes with default-src \'none\', connect-src \'none\' (or same-origin audio/worker), base-uri \'none\', and form-action \'none\'.',
        'DOM & supply-chain safety: zero eval(), zero new Function(), and zero untrusted innerHTML sinks in pae-library.html; offline Service Worker (pae-offline-sw.js) caches only manifest-verified same-origin files.',
        'Host headers (site/_headers): enforces X-Frame-Options: DENY, Referrer-Policy: no-referrer, Permissions-Policy, and Cache-Control: no-cache on HTML and SW. All staff/ tools remain strictly off the public web root.',
      ],
    },
    {
      title: '3. Accessibility Compliance (WCAG 2.1 AA / VPAT)',
      accent: false,
      bullets: [
        'Automated & live Chromium axe-core WCAG 2.1 A/AA verification passes with 0 violations across 360px mobile and 1280px desktop viewports, all 4 themes (Light, Warm Paper, Soft Night, AAA High Contrast), and all staff tools.',
        'Keyboard & motor access: full Tab/Shift+Tab navigation, visible focus outlines, >=44–48px touch targets, 0px horizontal overflow at 360px, Chromebook shortcuts (1/2/3, R, Enter), and global Escape exit for audio & Projector Mode.',
        'Multilingual & sensory access: 100% 16-language studio UI (292 keys × 16 langs) with AR/PS/FA RTL, 0.75× slow audio, Reading Ruler, Dyslexia Spacing, Large Text, High Contrast, and silent Quiet Mode.',
        'Screen-reader & print readiness: semantic HTML5 landmarks, ARIA live regions, accessible pure-DOM SVGs, and 7 tagged US Letter PDFs (Language Guide, Phrase Cards, Tutor Companion, IT Brief, Lobby Poster, Pilot Kit, Director Brief).',
      ],
    },
    {
      title: '4. Content Scope, Offline Footprint & Reporting',
      accent: true,
      bullets: [
        'Verified media & item banks: 4,719 studio/draft MP3 recordings across 4 manifests (3,234 bridge + 237 core + 720 multilingual + 528 pre-literate, incl. 128 spoken tab guides & 375 bilingual LESLLA prompts) and 984 audited 4-choice MCQs across 20 banks.',
        'Offline storage footprint: ~8–9 MB per language for Guided Bridge, ~9–39 MB per selective Library track (diglit, uscis, workforce, hiset, esol), ~87 MB Full Library, and ~134 MB deterministic pilot ZIP.',
        'Staff offline tools (kept in staff/): recursive PII-blocking Cohort Slip Rollup (JSON + PAE1| QR), Multi-Device Readiness Matrix, Lab QR Table Tents, 14 Locust St Lobby QR Poster, and Language Review CLI (--validate-audio).',
        'Compliance & reporting boundary: voluntary independent practice only—produces zero official attendance, placement, credit, or reportable MaineSTARS / NRS proxy hours without separate Maine DOE authorization.',
      ],
    },
  ],
  ppsChecklist: [
    { label: '0 Accounts / 0 Roster Sync', detail: 'No student/staff logins, no ClassLink roster export, no Infinite Campus API keys required.' },
    { label: '0 PII · NDPA / FERPA / Maine Privacy', detail: 'Zero collection, storage, or transmission of names, DOBs, emails, student IDs, or education records.' },
    { label: '0 Third-Party Network Calls', detail: "Strict connect-src 'none' CSP; zero external CDNs, fonts, analytics beacons, or vendor sub-processors." },
    { label: '0 Backend Server / 100% Self-Hostable', detail: 'Zero server database; PPS IT can host static site/ files directly on an existing district HTTPS web server.' },
  ],
  verificationCommands: [
    {
      cmd: 'node dev-tools/verify_pae_host_bundle.cjs [--live-url=https://...]',
      desc: 'Verifies SHA256SUMS.txt (site/* + staff/*), all 4 audio manifests (4,719 MP3s), and required security/cache directives in site/_headers.',
    },
    {
      cmd: 'node dev-tools/package_pae_pilot.cjs --check-extracted',
      desc: 'Confirms byte-for-byte deterministic ZIP, extracted kit tree, 8 loose staff handouts, and all 7 verified PDF editions.',
    },
    {
      cmd: 'node dev-tools/audit_pae_mcq_quality.cjs ; node dev-tools/audit_pae_audio_quality.cjs --bank=bridge',
      desc: 'Audits all 984 MCQs across 20 banks (0 errors) and all 3,234 bridge MP3 clips (0 hard acoustic defects).',
    },
  ],
  footerLeft: 'PAE Learning Lab · IT Security, Privacy & Accessibility Brief · Keep staff/ off public site/',
  footerRight: 'Static Zero-PII Architecture · Voluntary Practice Only · Page 1 of 1',
});

function renderSheet() {
  const kpiHtml = BRIEF_DATA.kpis.map(k =>
    `<div class="kpi"><strong>${escape(k.strong)}</strong><span>${escape(k.detail)}</span></div>`
  ).join('');

  const cardsHtml = BRIEF_DATA.cards.map(card => [
    `<article class="card${card.accent ? ' accent' : ''}">`,
    `<h3>${escape(card.title)}</h3>`,
    '<ul>',
    ...card.bullets.map(b => `<li>${escape(b)}</li>`),
    '</ul>',
    '</article>',
  ].join('')).join('\n');

  const ppsHtml = BRIEF_DATA.ppsChecklist.map(row =>
    `<li><strong>✓ ${escape(row.label)}:</strong> ${escape(row.detail)}</li>`
  ).join('');

  const verifyHtml = BRIEF_DATA.verificationCommands.map(row =>
    `<li><code>${escape(row.cmd)}</code> — ${escape(row.desc)}</li>`
  ).join('');

  return [
    '<section class="sheet" id="sheet-it-brief" aria-labelledby="title-it-brief">',
    '<header class="sheet-head">',
    '<div>',
    `<p class="kicker">${escape(BRIEF_DATA.kicker)}</p>`,
    `<h2 id="title-it-brief">${escape(BRIEF_DATA.title)}</h2>`,
    `<p class="subtitle">${escape(BRIEF_DATA.subtitle)}</p>`,
    '</div>',
    `<div class="sheet-badge">${BRIEF_DATA.badgeLines.map(escape).join('<br>')}</div>`,
    '</header>',
    `<div class="kpi-strip">${kpiHtml}</div>`,
    `<div class="grid-2">\n${cardsHtml}\n</div>`,
    '<section class="pps-box" aria-labelledby="pps-heading">',
    '<h3 id="pps-heading">5. PPS ClassLink / AppTrack &amp; NDPA / FERPA Readiness Checklist</h3>',
    `<ul class="pps-grid">${ppsHtml}</ul>`,
    '</section>',
    '<section class="verify-box" aria-labelledby="verify-heading">',
    '<h3 id="verify-heading">6. Reproducible Local &amp; Pre-Launch Verification Commands</h3>',
    `<ul>${verifyHtml}</ul>`,
    '</section>',
    '<footer class="sheet-foot">',
    `<span>${escape(BRIEF_DATA.footerLeft)}</span>`,
    `<span>${escape(BRIEF_DATA.footerRight)}</span>`,
    '</footer>',
    '</section>',
  ].join('\n');
}

function itPrivacyBrief() {
  const template = fs.readFileSync(path.join(__dirname, 'it-privacy-brief.html'), 'utf8').replace(/\r\n/g, '\n');
  const style = template.match(/<style>([\s\S]*?)<\/style>/)[1];
  const styleHash = createHash('sha256').update(style).digest('base64');
  return template
    .replace('__STYLE__', styleHash)
    .replace('__SHEET__', () => renderSheet());
}

itPrivacyBrief.BRIEF_DATA = BRIEF_DATA;
module.exports = itPrivacyBrief;
