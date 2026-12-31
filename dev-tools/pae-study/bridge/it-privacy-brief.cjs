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
        'Automated & live Chromium axe-core WCAG 2.1 A/AA verification passes with 0 violations across 360px mobile and 1280px desktop viewports, all learner tabs, and all 21+ staff tool states.',
        'Keyboard & motor access: full Tab/Shift+Tab navigation, visible focus outlines, >=44–48px touch targets, 0px horizontal overflow at 360px, Chromebook shortcuts (1/2/3, R, Enter), and global Escape exit for audio & Projector Mode.',
        'Multilingual & sensory access: native 16-language UI including right-to-left (dir="rtl") support for Arabic, Pashto, and Persian, plus 0.75× slow studio audio, Large Text, High Contrast, and silent Quiet Mode.',
        'Screen-reader & print readiness: semantic HTML5 landmarks, ARIA live announcements, accessible SVG graphics, and tagged US Letter PDF handouts (Language Guide, Phrase Cards, Tutor Companion, Pilot Kit, IT Brief).',
      ],
    },
    {
      title: '4. Content Scope, Offline Footprint & Reporting',
      accent: true,
      bullets: [
        'Verified media & item banks: 4,104 studio/draft MP3 recordings across 4 manifests (2,619 bridge + 237 core + 720 multilingual + 528 pre-literate) and 936 audited 4-choice MCQs across 18 banks with per-choice rationales.',
        'Offline storage footprint: ~8–9 MB per language for Guided Bridge, ~9–36 MB per selective Library track (diglit, uscis, workforce, hiset, esol), ~80 MB Full Library, and ~108 MB deterministic pilot ZIP.',
        'Staff offline tools (kept in staff/): recursive PII-blocking Cohort Slip Rollup (JSON + PAE1| QR verification), Multi-Device Readiness Matrix, Learning Lab QR Table Tents, and Language Review CLI (--validate-audio).',
        'Compliance & reporting boundary: voluntary independent practice only—produces zero official attendance, placement, credit, or reportable MaineSTARS / NRS proxy hours without separate Maine DOE authorization.',
      ],
    },
  ],
  verificationCommands: [
    {
      cmd: 'node dev-tools/verify_pae_host_bundle.cjs [--live-url=https://...]',
      desc: 'Verifies SHA256SUMS.txt (site/* + staff/*), all 4 audio manifests (4,104 MP3s), and required security/cache directives in site/_headers.',
    },
    {
      cmd: 'node dev-tools/package_pae_pilot.cjs --check-extracted',
      desc: 'Confirms byte-for-byte deterministic ZIP, extracted kit tree, loose staff handouts, and all 5 verified PDF editions.',
    },
    {
      cmd: 'node dev-tools/audit_pae_mcq_quality.cjs && node dev-tools/audit_pae_audio_quality.cjs --bank=bridge',
      desc: 'Audits all 936 MCQs across 18 banks (0 errors) and all 2,619 bridge MP3 clips (0 hard acoustic defects).',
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
    '<section class="verify-box" aria-labelledby="verify-heading">',
    '<h3 id="verify-heading">5. Reproducible Local &amp; Pre-Launch Verification Commands</h3>',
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
