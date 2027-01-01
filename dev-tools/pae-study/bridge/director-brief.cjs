'use strict';

// Script-free, form-free 1-Page PAE Director Executive Brief & 3-Minute Demo Script.
// Strictly fits 1 US Letter page with <=1px overflow in offline Chromium.
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');

const escape = value => String(value ?? '').replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));

const DIRECTOR_BRIEF = Object.freeze({
  kicker: 'AlloFlow · Portland Adult Education · Learning Lab',
  title: 'PAE Director Executive Brief & 3-Minute Demo Script',
  subtitle: 'A proposed six-week trial for adults who want to practice while waiting for a class',
  badgeLines: ['Pilot decision', 'Voluntary practice'],
  kpis: [
    { strong: '16 Languages', detail: 'Guided start, spoken hints and a quiet option' },
    { strong: '6 Goals', detail: 'English, school, citizenship, driving, health and work' },
    { strong: 'About 5–7 MB', detail: 'Guided download for one language on a personal phone' },
    { strong: '7 Staff PDFs', detail: 'Paper alternatives and six tutor session guides' },
  ],
  cards: [
    {
      title: '1. What a learner can do today',
      accent: false,
      bullets: [
        'Offer a welcoming first task at the Learning Lab in Room 2, 14 Locust St. A learner can listen to a bus conversation, use a hint and try a different example.',
        'A shared device can open a temporary guest visit. On a personal phone the guide can remember progress in the browser. Explain that choice before the learner begins.',
        'If the learner wants to continue at home, save one language on Wi-Fi and check a lesson offline. Offer a printed practice sheet and a tutor if downloading is difficult.',
        'For a longer visit, follow the lesson link to a related library activity. A printed take-home sheet has a separate answer key.',
      ],
    },
    {
      title: '2. What the pilot can tell us',
      accent: true,
      bullets: [
        'Observe whether people can start a task, explain what they learned, open it again offline and choose what to try next. Record where a tutor needed to help.',
        'Invite people to share a final practice slip if they wish. Counts describe slips. They cannot establish who attended, how many people learned or who qualifies for a class.',
        'Review timer minutes and self-reported practice separately. Use only checks on the same slip for comparisons. Keep attendance, placement and reporting in approved systems.',
        'Budget for hosting, staff support, translation review and device access. Decide whether the experience complements existing classes and materials before expanding.',
      ],
    },
  ],
  demoSteps: [
    {
      heading: 'Step 1 (0:00–0:45) · Offer a choice',
      body: 'Open Start here.html. Show the shared-device option first. Start a guest visit, choose a language and select School. Point out quiet mode and the paper option.',
    },
    {
      heading: 'Step 2 (0:45–1:30) · Try one change',
      body: 'Play the example or read it together. Invite a first answer, use a hint, then change the situation. Ask the learner to show what is different. Open the related library exercise and return.',
    },
    {
      heading: 'Step 3 (1:30–2:15) · Test saved practice',
      body: 'Use a separate demonstration phone with Guided already saved from an approved HTTPS site. Turn on Airplane Mode, reload the same address and play a saved prompt. Restore the connection.',
    },
    {
      heading: 'Step 4 (2:15–3:00) · End the visit',
      body: 'Show a sample library slip with invented scores. Explain the optional QR and how to decline. Use End visit or Next student, then Switch learner in the guide. Confirm the next guest sees a blank start.',
    },
  ],
  pilotChecklist: [
    'Before inviting anyone, ask staff and fluent speakers to test consent, one full lesson and a return visit. Check phone audio, keyboard, shared Chromebook, print and screen-reader access.',
    'Approve the host and retention plan. Publish only site/ after approval. Keep staff/ private. Scan the printed welcome QR from a second device and check the destination before hanging a poster.',
    'Agree on the six-week review date. Compare first-task completion, requests for help, later use and barriers. Stop for privacy problems, wrong directions or key content errors. Share only group findings.',
  ],
  footerLeft: 'Portland Adult Education · 14 Locust St · AlloFlow Leadership Copy · Keep staff/ off public site/',
  footerRight: 'Voluntary practice only · Page 1 of 1',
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
    '<h3 id="pilot-heading">4. Proposed 6-Week Pilot Launch Checklist</h3>',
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
