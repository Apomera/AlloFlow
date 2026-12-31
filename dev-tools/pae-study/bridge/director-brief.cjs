'use strict';

// Script-free, form-free 1-Page PAE Director Executive Brief & 3-Minute Demo Script.
// Strictly fits 1 US Letter page with <=1px overflow in offline Chromium.
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');

const escape = value => String(value ?? '').replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));

const DIRECTOR_BRIEF = Object.freeze({
  kicker: 'AlloFlow · Portland Adult Education · Leadership & Maine Adult Ed Director Brief',
  title: 'PAE Director Executive Brief & 3-Minute Demo Script',
  subtitle: 'Waitlist Bridge & Full Study Library — day-one adult learning with zero cost, zero login, zero PII, and full offline audio',
  badgeLines: ['1-Page Leadership Brief', 'Zero Cost · Zero IT Delay'],
  kpis: [
    { strong: '16 Languages · 3 RTL', detail: '4,719 clips incl. 128 tab guides, 375 bilingual LESLLA & 292 UI keys' },
    { strong: '984 Audited MCQs · 20 Banks', detail: '30 Quick Lessons, 12 EFL 1–4 Stories, 24 CASAS Listening, 12 HiSET Labs' },
    { strong: 'Vocab, Math & Family', detail: '60 Vocab, 4 SVG Math, Resume/Budget, PPS Parent Bridge & Point-Speak' },
    { strong: 'Zero PII · 7 Staff PDFs', detail: 'Zero login/localStorage, 1-Scan QR Slips, Tutor Guides, Lobby QR Poster' },
  ],
  cards: [
    {
      title: '1. The Waitlist Bridge Problem & Solution',
      accent: false,
      bullets: [
        'Day-one momentum: waitlisted adults at 14 Locust St scan a welcome card or lobby poster and start a useful English, math, citizenship, or job lesson in under 60 seconds—no account, email, or placement test required.',
        'Zero privacy or ClassLink/AppTrack delay: Full Study Library uses 0 accounts, 0 localStorage, 0 third-party calls, and 0 server DB (NDPA/FERPA ready); Study Summary Slips show Pre→Post Growth with paper-only name lines.',
        'Works away from Wi-Fi & on shared Lab Chromebooks: saves small phone packs (~8–9 MB Guided per language, ~9–39 MB selective track, ~87 MB Full Library), with loaner guest mode (?shared=1) and 1-click Clear all.',
        'Built-in UDL accessibility: WCAG 2.1 AA (0 axe violations), Instant Quick-Find search, 4-Card Goal Launcher + Focus Mode, Reading Ruler, Soft Night / Warm Paper / AAA High-Contrast themes, and Dyslexia Spacing.',
      ],
    },
    {
      title: '2. Complementing Essential Education & BurlingtonEnglish',
      accent: true,
      bullets: [
        'No paid seat lockouts during waitlists: AlloFlow fills the intake-to-enrollment gap and supports drop-in Lab review so paid Essential Education and BurlingtonEnglish seats stay focused on enrolled classes.',
        'Honest non-official boundary: voluntary independent practice only—produces zero official attendance, placement, credit, or MaineSTARS / NRS proxy hours unless PAE later requests separate Maine DOE guidance.',
        'Ready for volunteer tutors & intake staff: ships with 7 print-ready US Letter PDFs (Language Guide, 16-Language Phrase Cards, 6-Track Tutor Companion, IT Privacy Brief, Lobby Poster, Pilot Kit, Executive Brief).',
        'Zero-cost static hosting: serve only the static site/ folder on any approved HTTPS host (zero backend servers, zero subscriptions, zero student databases to secure or maintain).',
      ],
    },
  ],
  demoSteps: [
    {
      heading: 'Step 1 (0:00–0:45) · Open Start here.html → 2-Min Director Tour',
      body: 'Click “2-Minute Director & Staff Tour” (site/pae-library.html#tour=1) to step through Read-Along Stories, Voice Lab, SVG Balance Scale, Exam Toolkit, Offline Packs, and Slip QR—or type “resume” / “balance scale” in Quick-Find.',
    },
    {
      heading: 'Step 2 (0:45–1:30) · Switch to Arabic / Somali / Persian + 0.75× Audio',
      body: 'Switch language in the header to verify instant RTL layout, 100% localized studio controls, and L1 Phonology tips, then tap the spoken home-language tab guide or Play Slowly (0.75×) on any clip.',
    },
    {
      heading: 'Step 3 (1:30–2:15) · Live Airplane Mode Offline Test on a Phone',
      body: 'On Wi-Fi, save Guided (~8–9 MB) or a selective track (~9–39 MB, such as diglit or uscis), turn on Airplane Mode, reload the same link, and play a studio clip + complete a drill completely offline.',
    },
    {
      heading: 'Step 4 (2:15–3:00) · 1-Scan QR Slip Rollup & Clear all Wipe',
      body: 'Show the learner-carried Waitlist Study Summary Slip (PAE1| QR + PAE-XXXX-XXXX), decode it in staff/pae-waitlist-bridge-totals.html (blocking PII automatically), then tap Clear all to verify zero storage.',
    },
  ],
  pilotChecklist: [
    'Pre-Launch Native-Speaker & Device Review (0 IT integration needed): Check wording and draft studio recordings with fluent speakers in staff/pae-language-review.html, and log 2–3 phone/Chromebook tests in staff/pae-device-check.html.',
    'Static HTTPS Host & 14 Locust St Lobby Setup: Upload only site/ to an approved HTTPS static host, verify with node dev-tools/verify_pae_host_bundle.cjs, post PAE-Lobby-Poster.pdf in the waiting room, and place 6-station Lab QR Table Tents.',
    '6-Week Voluntary Pilot (30–50 Volunteers): Hand out 2-up QR Starter Packs, pair Learning Lab volunteers with PAE-Tutor-Companion.pdf, and evaluate aggregate outcomes & QR slip rollups locally in staff/pae-waitlist-bridge-totals.html.',
  ],
  footerLeft: 'Portland Adult Education · 14 Locust St · AlloFlow Leadership Copy · Keep staff/ off public site/',
  footerRight: 'Zero Cost · Zero Login · Voluntary Practice Only · Page 1 of 1',
});

function renderSheet() {
  const kpiHtml = DIRECTOR_BRIEF.kpis.map(k =>
    `<div class="kpi"><strong>${escape(k.strong)}</strong><span>${escape(k.detail)}</span></div>`
  ).join('');

  const cardsHtml = DIRECTOR_BRIEF.cards.map(card => [
    `<article class="card${card.accent ? ' accent' : ''}">`,
    `<h3>${escape(card.title)}</h3>`,
    '<ul>',
    ...card.bullets.map(b => `<li>${escape(b)}</li>`),
    '</ul>',
    '</article>',
  ].join('')).join('\n');

  const demoHtml = DIRECTOR_BRIEF.demoSteps.map(step =>
    `<li><strong>${escape(step.heading)}</strong>${escape(step.body)}</li>`
  ).join('\n');

  const checklistHtml = DIRECTOR_BRIEF.pilotChecklist.map(item =>
    `<li>${escape(item)}</li>`
  ).join('');

  return [
    '<section class="sheet" id="sheet-director-brief" aria-labelledby="title-director-brief">',
    '<header class="sheet-head">',
    '<div>',
    `<p class="kicker">${escape(DIRECTOR_BRIEF.kicker)}</p>`,
    `<h2 id="title-director-brief">${escape(DIRECTOR_BRIEF.title)}</h2>`,
    `<p class="subtitle">${escape(DIRECTOR_BRIEF.subtitle)}</p>`,
    '</div>',
    `<div class="sheet-badge">${DIRECTOR_BRIEF.badgeLines.map(escape).join('<br>')}</div>`,
    '</header>',
    `<div class="kpi-strip">${kpiHtml}</div>`,
    `<div class="grid-2">\n${cardsHtml}\n</div>`,
    '<section class="demo-box" aria-labelledby="demo-heading">',
    '<h3 id="demo-heading">3. 3-Minute Live Demo Script for PAE Leadership &amp; Teachers</h3>',
    `<ol class="demo-steps">\n${demoHtml}\n</ol>`,
    '</section>',
    '<section class="pilot-box" aria-labelledby="pilot-heading">',
    '<h3 id="pilot-heading">4. Zero-Risk 6-Week Pilot Launch Checklist (Zero IT Integration Required)</h3>',
    `<ul>${checklistHtml}</ul>`,
    '</section>',
    '<footer class="sheet-foot">',
    `<span>${escape(DIRECTOR_BRIEF.footerLeft)}</span>`,
    `<span>${escape(DIRECTOR_BRIEF.footerRight)}</span>`,
    '</footer>',
    '</section>',
  ].join('\n');
}

function directorBrief() {
  const template = fs.readFileSync(path.join(__dirname, 'director-brief.html'), 'utf8').replace(/\r\n/g, '\n');
  const style = template.match(/<style>([\s\S]*?)<\/style>/)[1];
  const styleHash = createHash('sha256').update(style).digest('base64');
  return template
    .replace('__STYLE__', styleHash)
    .replace('__SHEET__', () => renderSheet());
}

directorBrief.DIRECTOR_BRIEF = DIRECTOR_BRIEF;
module.exports = directorBrief;
