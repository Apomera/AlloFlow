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
  subtitle: 'Checks for the Waitlist Bridge, Full Study Library and staff tools before a local pilot',
  badgeLines: ['Review copy', 'Local pilot'],
  kpis: [
    { strong: 'No sign-in required', detail: 'No roster connection is needed' },
    { strong: 'Personal or guest', detail: 'Ask before saving progress' },
    { strong: 'Static HTTPS site', detail: 'Keep the staff folder private' },
    { strong: '16 language choices', detail: 'Review translations and audio' },
  ],
  cards: [
    {
      title: '1. Data Privacy & Shared-Device Hygiene',
      accent: false,
      bullets: [
        'On a personal device, the guide can save progress in localStorage. Anyone sharing the browser may be able to see it. On loaners use ?shared=1 and choose a guest visit.',
        'The library keeps work in the tab. Use End visit or Next Student, then Switch learner in the guide. Check the blank view and close previous tabs, including previews.',
        'The private HTML copy saves progress. Codes, notes, essays and interview answers are opt-in. Downloaded files, printouts and installed lessons remain after reset.',
        'Keep the microphone optional. Offer a quiet route. Use invented details in every exercise and review permissions before enabling recording on a managed device.',
      ],
    },
    {
      title: '2. Hosting and offline updates',
      accent: false,
      bullets: [
        'Serve only site/ on an approved HTTPS origin. Keep staff/, summaries and private copies off that origin. Review server access logs, retention and who can see them.',
        'Check actual responses against site/_headers, including content security, framing, referrer, microphone and caching rules. Some hosts require separate configuration.',
        'The service worker checks downloaded files against its manifest. Confirm the intended version on both a fresh device and a device with an older download.',
        'Plan about 5–7 MB per guided language, 12–45 MB per selected track or 91–94 MB for a full language pack. Allow for browser overhead. Test a cold reload with Wi-Fi off.',
      ],
    },
    {
      title: '3. Access checks and remaining work',
      accent: false,
      bullets: [
        'Use automated WCAG 2.1 AA checks to find issues. They cover selected views and cannot certify accessibility. Test each proposed configuration with people who use it.',
        'Check keyboard order, visible focus, zoom and screen-reader announcements. On a small phone try large text and the Arabic, Pashto and Persian right-to-left layouts.',
        'Test reading without sound, slow playback, translated hints and a failed download. New civics prompts may rely on text or a local device voice.',
        'Ask fluent speakers to review language and audio in context. Keep HTML alternatives and check PDF reading order, the paper answer key and QR destinations.',
      ],
    },
    {
      title: '4. Optional sharing and practice totals',
      accent: true,
      bullets: [
        'The learner can decline to share. A library JSON or QR slip includes practice details and may include a random visit code. Treat it as sensitive, even without a name.',
        'The checksum detects changed content. It does not establish identity or the truth of a score. Review same-visit updates and avoid combining overlapping snapshots.',
        'Summarize slips, timer minutes and self-reported minutes separately. Compare checks only within slips with both scales known. Keep small groups private.',
        'Use the CSV for local pilot review only. The app cannot establish attendance, placement, eligibility, earned credit or reportable hours.',
      ],
    },
  ],
  ppsChecklist: [
    { label: 'PPS ClassLink / AppTrack', detail: 'Confirm the district approval path and owner.' },
    { label: 'NDPA / FERPA review', detail: 'Ask the district to assess use, retention and disclosure.' },
    { label: 'Loaner return', detail: 'Test a second guest and check files, tabs and printouts.' },
    { label: 'Support plan', detail: 'Assign someone to handle updates and access problems.' },
  ],
  verificationCommands: [
    {
      cmd: 'node dev-tools/verify_pae_host_bundle.cjs',
      desc: 'Check the extracted files, audio manifests and proposed host headers locally.',
    },
    {
      cmd: 'node dev-tools/package_pae_pilot.cjs --check-extracted',
      desc: 'Compare the extracted copy with the ZIP using the same PDF options used for packaging.',
    },
    {
      cmd: 'node dev-tools/audit_pae_mcq_quality.cjs',
      desc: 'Review flagged choices with a teacher. Check spoken examples separately.',
    },
  ],
  footerLeft: 'PAE Learning Lab · IT Security, Privacy & Accessibility Brief · Keep staff/ off public site/',
  footerRight: 'Voluntary practice only · Page 1 of 1',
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
    `<li><strong>${escape(row.label)}</strong> ${escape(row.detail)}</li>`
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
    '<h3 id="pps-heading">5. Questions for the district review</h3>',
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
