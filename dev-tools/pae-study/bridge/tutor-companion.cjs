'use strict';

// Script-free, form-free 1-on-1 Volunteer Tutor Companion sheets across all 6
// PAE tracks. Pure CSS radio filtering hides controls in @media print so both
// the full 6-page PDF and single-track sheets print cleanly on US Letter paper.
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');

const escape = value => String(value ?? '').replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));

const TUTOR_TRACKS = Object.freeze([
  {
    id: 'leslla',
    num: 1,
    shortLabel: '1. LESLLA & Beginning ESOL',
    title: 'LESLLA & Beginning ESOL',
    audience: 'Adults new to English or building foundational print & number skills',
    whereToOpen: 'Guided Bridge (pae-study.html) + Library → ESOL → Pre-Literate & Phonics',
    offlinePack: 'Guided (~8–9\u00a0MB) or ESOL track (~34–36\u00a0MB)',
    steps: [
      {
        time: 'Min 0–2',
        heading: 'Welcome & Optional Summary Slip',
        bullets: [
          'Greet warmly and pick the learner’s home language in Guided Bridge or the Library header.',
          'Invite (never require) them to show their optional Waitlist Study Summary Slip or paper phrase cards.',
          'Confirm headphones or Quiet mode; never push sound or reading aloud if they prefer pointing.',
        ],
      },
      {
        time: 'Min 2–6',
        heading: 'Review Due Items & Slow Audio',
        bullets: [
          'Open Review due items or repeat 1 familiar lesson from Learn English (3 min practice works well).',
          'Tap Listen at 1.0×, then Play slowly (0.75×); model tapping Strike out on 1 clearly wrong picture or option.',
          'Read the plain-language About your choice feedback aloud together so the learner hears why an option fits.',
        ],
      },
      {
        time: 'Min 6–12',
        heading: 'LESLLA Survival Numeracy & Phrases',
        bullets: [
          'Practice 3–5 visual drills in LESLLA Survival Numeracy: Money, Clocks, Calendars, METRO Bus Routes, or Dosage.',
          'Use Listen + 0.75× Slow on each studio audio prompt, pointing directly to the bills, clock hands, or pill label.',
          'Try Practice saying it (Listen → Say → Listen, no mic needed) and pick 1 Everyday phrase card to carry home.',
        ],
      },
      {
        time: 'Min 12–15',
        heading: 'Save Offline & Shared-Device Close',
        bullets: [
          'Learner’s own phone (Wi-Fi): save Guided learning (~8–9\u00a0MB) or Save just one track → ESOL, then Test saved audio.',
          'Offer to print a fresh Waitlist Study Summary Slip (blank paper name line only) if they want a takeaway.',
          'Shared Chromebook/loaner: tap Switch learner (Guided) or Clear all (Library) before standing up.',
        ],
      },
    ],
    prompts: [
      '“Point to the picture or number first—we can listen as many times as you like at slow speed.”',
      '“Let’s cross out one choice that does not match the clock/bus sign, then check About your choice.”',
      '“Which one phrase would help at the clinic, bus stop, or school this week? Let’s save or print it.”',
    ],
    privacy: [
      'Voluntary practice only: zero effect on waitlist order, placement, or official attendance.',
      'Zero login and zero browser localStorage in the Library; optional backup files stay with the learner.',
      'Always clear shared Lab browsers (Clear all / Switch learner) and keep personal info off staff forms.',
    ],
    slipCue: 'Look for completed Pre-Literate signs, Survival Numeracy count (of 25), and 1-2 saved everyday phrases to rehearse next visit.',
  },
  {
    id: 'esol',
    num: 2,
    shortLabel: '2. ESOL & Workplace',
    title: 'ESOL & Workplace English',
    audience: 'ESOL Levels 1–5 learners preparing for Maine hospitality, retail, care, trades & office jobs',
    whereToOpen: 'Library (pae-library.html) → ESOL & Workplace (25 modules, 12 stories, 10 roleplays)',
    offlinePack: 'Save just one track → ESOL (~34–36\u00a0MB)',
    steps: [
      {
        time: 'Min 0–2',
        heading: 'Check Goals & Summary Slip',
        bullets: [
          'Review the learner’s optional Waitlist Study Summary Slip to see recent ESOL modules and hours practiced.',
          'Pick one real-world goal together (clinic call, landlord heat repair, pay stub check, interview, or job safety).',
          'Set the UI language for comfort while keeping workplace listening passages in clear spoken English.',
        ],
      },
      {
        time: 'Min 2–6',
        heading: 'Review Due Items & Distractor Talk',
        bullets: [
          'Clear 3–4 questions in Review due items (high-confidence misses marked Sure appear first in Box 1).',
          'Use studio audio + Strike out to eliminate two weak options before choosing, then discuss About your choice.',
          'Celebrate items promoted from Box 1 to Box 2 or Mastered (Box 3) on the Domain mastery bars.',
        ],
      },
      {
        time: 'Min 6–12',
        heading: 'Module Shadowing & Live Roleplay',
        bullets: [
          'Play 1 ESOL passage or Read-Along Portland Story (EFL 1–4, tap-to-define vocab, 0.75× slow audio).',
          'Complete both 4-choice checks together, reading the per-choice distractor feedback on any missed option.',
          'Run 1 Interactive Roleplay or Pronunciation minimal-pair turn (opt-in Record & Compare) + 2 Sentence Builder or Grammar Cloze drills.',
        ],
      },
      {
        time: 'Min 12–15',
        heading: 'Offline Track Pack & Privacy Close',
        bullets: [
          'Learner’s phone: under Save just one track, save ESOL (~34–36\u00a0MB) and run Verify saved files before leaving Wi-Fi.',
          'Offer to print a 1-page Waitlist Study Summary Slip or download an offline backup HTML file for home.',
          'Shared Chromebook: click Clear all → Yes, clear scores so the next learner starts with a blank slate.',
        ],
      },
    ],
    prompts: [
      '“Listen once for the main request without the transcript, then listen again while reading along.”',
      '“Before clicking Check, which choice can you Strike out—and why does About your choice rule it out?”',
      '“How would you say that politely to a Maine supervisor or customer in your own words?”',
    ],
    privacy: [
      'Never ask a learner to type real phone numbers, addresses, or employer names into shared Lab devices.',
      'Use fictional 555-01xx roleplay numbers; optional Waitlist Study Summary Slips keep name lines paper-only.',
      'Confirm Clear all on loaner Chromebooks before ending the session so zero marks remain in memory.',
    ],
    slipCue: 'Check ESOL & Workforce module count, high-confidence Review due items, and pick 1 workplace topic pack from Everyday phrase cards.',
  },
  {
    id: 'casas',
    num: 3,
    shortLabel: '3. CASAS Reading & Math',
    title: 'CASAS Reading, Listening & Applied Math',
    audience: 'Learners building everyday reading, listening, and math skills aligned with CASAS STEPS & GOALS',
    whereToOpen: 'Library → Practice (CASAS 100) + CASAS Tab (40 Simulator, 36 Docs, 30 Diagnostic)',
    offlinePack: 'Save just one track → ESOL (~34–36\u00a0MB)',
    steps: [
      {
        time: 'Min 0–2',
        heading: 'Review Slip & Domain Mastery Bars',
        bullets: [
          'Look at the learner’s optional Waitlist Study Summary Slip or open Domain mastery bars under CASAS.',
          'Pick the lowest-accuracy domain or an unfinished Authentic Document (pay stub, bus table, clinic notice, lease).',
          'Remind the learner that practice scores guide study only and are not official CASAS placement results.',
        ],
      },
      {
        time: 'Min 2–6',
        heading: 'Review Due Items & Evidence Strategy',
        bullets: [
          'Open a 2-minute Quick Lesson first if a domain is weak, or drill 3–5 Review due items (wrong-Sure misses first).',
          'Play the studio question audio, tap Strike out on options contradicting the facts, and check Sure/Unsure/Guessing.',
          'Compare About your choice with the main rationale so the learner sees the exact distractor trap.',
        ],
      },
      {
        time: 'Min 6–12',
        heading: 'Authentic Document & Applied Math Drill',
        bullets: [
          'Open 1 CASAS Authentic Document (36 Qs) or 4 items in CASAS STEPS/GOALS Practice Simulator (Form A or B).',
          'Have the learner point to the exact row, date, or dollar figure on the document before selecting an option.',
          'If doing Pre/Post Diagnostic (Form A/B), open the collapsible question review panel to walk through each rationale.',
        ],
      },
      {
        time: 'Min 12–15',
        heading: 'Next-Week Target, Offline & Clear',
        bullets: [
          'Set 1 concrete home goal (for example, 5 CASAS items or 2 Authentic Documents) on their personal device.',
          'Save just the ESOL/CASAS selective track pack (~34–36\u00a0MB) on Wi-Fi and verify saved files offline.',
          'Print an optional Waitlist Study Summary Slip if desired; click Clear all on any shared Chromebook.',
        ],
      },
    ],
    prompts: [
      '“Show me the exact line, column, or number in the notice/pay stub that proves this answer.”',
      '“Are you Sure, Unsure, or Guessing? Marking Sure on a tricky item helps bring it back in Review due items.”',
      '“What math step did the wrong option miss—subtracting the break, reading a table header, or unit conversion?”',
    ],
    privacy: [
      'Independent practice only—never represent practice percentages as official CASAS or NRS EFL levels.',
      'All Diagnostic and Simulator marks live only in tab memory (zero localStorage) until saved to a private file.',
      'On Lab computers, verify Clear all resets Coverage to 0 of 100 tried and clears Diagnostic review.',
    ],
    slipCue: 'Compare CASAS Domain mastery bars, Diagnostic Form A/B review notes, and remaining Review due items to select next week’s focus.',
  },
  {
    id: 'hiset',
    num: 4,
    shortLabel: '4. HiSET & College',
    title: 'HiSET High School Equivalency & College Transitions',
    audience: 'Learners studying for HiSET Reading, Writing, Math, Science, Social Studies & ACCUPLACER',
    whereToOpen: 'Library → Practice (HiSET 100, ACCUPLACER 100) + HiSET Tab (Formula Sheet & Writing)',
    offlinePack: 'Save just one track → HiSET (~21–22\u00a0MB)',
    steps: [
      {
        time: 'Min 0–2',
        heading: 'Inspect Slip & Weakest Domain',
        bullets: [
          'Check the learner’s optional Waitlist Study Summary Slip (active minutes + PAE-XXXX-XXXX code) and My Personal Study Plan.',
          'Choose one focused goal for the 15 minutes: 5 targeted MCQs, 1 Math Formula check, or 1 Writing outline.',
          'Remind them official HiSET centers provide an approved formula sheet and timed proctoring.',
        ],
      },
      {
        time: 'Min 2–6',
        heading: 'High-Confidence Misses & Strikethrough',
        bullets: [
          'Open Review due items first so any wrong-Sure Box 1 misconceptions get cleared before new content.',
          'Use studio question audio when helpful, Strike out 2 unsupported distractors, and pick a confidence level.',
          'Read About your choice carefully to separate a close plausible distractor from the evidence-backed key.',
        ],
      },
      {
        time: 'Min 6–12',
        heading: 'Formula Reference or Paired-Passage Writing',
        bullets: [
          'Math focus: open the in-quiz Exam Toolkit (safe Calculator, Formula Sheet drawer, Scratchpad) while solving 3–4 items.',
          'Writing focus: open 1 HiSET Writing prompt, play studio audio for Passage A and Passage B, and list 2 claims.',
          'Have the learner state which passage gives stronger evidence and draft a 3-sentence thesis + counterpoint.',
        ],
      },
      {
        time: 'Min 12–15',
        heading: 'Save HiSET Pack, Backup & Privacy Close',
        bullets: [
          'Learner’s device: save only the HiSET selective track pack (~21–22\u00a0MB) instead of the ~80\u00a0MB full library.',
          'Download an offline backup HTML file (preserves Leitner spaced-review boxes) or print a 1-page Summary Slip.',
          'Shared Chromebook: tap Clear all → Yes, clear scores before logging out of the Lab session.',
        ],
      },
    ],
    prompts: [
      '“Before solving, which formula from the 5-section sheet fits this question—and what unit is asked?”',
      '“Why did that distractor look tempting? Let’s read About your choice to spot the exact logic trap.”',
      '“After listening to Passage A and Passage B, what is one strong counterargument you must address?”',
    ],
    privacy: [
      'Practice scores build readiness only and do not award HiSET credit, ACCUPLACER placement, or attendance.',
      'Essays typed in the Writing Workshop stay in tab memory only—copy or print before closing if the learner wants them.',
      'Always tap Clear all on shared Lab computers so previous scores and spaced-review boxes are wiped.',
    ],
    slipCue: 'Track all 5 HiSET domain mastery bars, ACCUPLACER accuracy, and high-priority Review due items from the learner’s optional slip.',
  },
  {
    id: 'uscis',
    num: 5,
    shortLabel: '5. USCIS Citizenship',
    title: 'USCIS Citizenship, Civics 100 & N-400 Interview',
    audience: 'Learners preparing for the naturalization civics, English reading/writing & N-400 oral interview',
    whereToOpen: 'Library → Practice (USCIS 100) + USCIS Tab (Civics Deck, N-400 Simulator, Read/Write)',
    offlinePack: 'Save just one track → USCIS (~13–15\u00a0MB)',
    steps: [
      {
        time: 'Min 0–2',
        heading: 'Check Progress & 65/20 Eligibility Note',
        bullets: [
          'Review the learner’s optional Waitlist Study Summary Slip (USCIS mastery bars and last oral mock count).',
          'Note whether the learner wants all 100 Civics questions or the 20 starred 65/20 questions filter.',
          'Remind the learner never to share private immigration case numbers or legal facts during Lab practice.',
        ],
      },
      {
        time: 'Min 2–6',
        heading: 'Review Due Civics & Distractor Check',
        bullets: [
          'Run 4–5 questions in Review due items or USCIS Practice MCQs using studio audio + Strike out.',
          'Read About your choice on missed items so dates, branches of government, and amendments stay distinct.',
          'Use live Civics 100 search to look up any recurring tricky topic (for example, Constitution or Maine reps).',
        ],
      },
      {
        time: 'Min 6–12',
        heading: 'Oral Civics, N-400 Safe Replies & Writing',
        bullets: [
          'Play 4–5 Civics Q&A cards at 1.0× or 0.75× Slow; learner answers aloud first, then listens to the example answer.',
          'Practice 2 turns in the N-400 Officer Simulator with safe sample replies (plus polite “Could you repeat that?”).',
          'Finish with 2 official-style USCIS Writing sentences using the accessible word-diff check.',
        ],
      },
      {
        time: 'Min 12–15',
        heading: 'Save USCIS Offline Pack & Privacy Close',
        bullets: [
          'Learner’s phone: under Save just one track, download USCIS (~13–15\u00a0MB) and tap Verify saved files on Wi-Fi.',
          'Offer a blank-name-line Waitlist Study Summary Slip or private offline backup HTML to track weak civics domains.',
          'Shared Chromebook: verify any local mic preview stopped, then tap Clear all to wipe scores cleanly.',
        ],
      },
    ],
    prompts: [
      '“Answer out loud in a short, clear phrase first—then tap to check the studio example answer.”',
      '“If an officer speaks quickly, practice saying calmly: ‘Could you please repeat that question?’”',
      '“Check your spelling on the two writing sentences using the diff highlights before moving on.”',
    ],
    privacy: [
      'AlloFlow offers independent study practice only—never give legal immigration advice or collect A-numbers.',
      'Optional microphone self-checks stay strictly in tab memory and are revoked on navigation or tab close.',
      'Always tap Clear all on shared Lab computers so zero practice scores or responses remain.',
    ],
    slipCue: 'Look at USCIS Civics oral self-rated count, Domain mastery bars, and Review due items to select 10 focus cards for home.',
  },
  {
    id: 'workforce',
    num: 6,
    shortLabel: '6. Maine CNA, CDL & Digital Skills',
    title: 'Maine CNA, Driver/CDL-B & Northstar Digital Skills',
    audience: 'Job seekers preparing for Maine CNA Registry, Maine BMV/CDL-B permits, NMRC interviews & computer skills',
    whereToOpen: 'Library → Career Credentials (CNA/CDL) + Career Tab (Signs, Clinical Math) + Digital Skills',
    offlinePack: 'Save just one track → Workforce (~19–21\u00a0MB) or DigLit (~9–10\u00a0MB)',
    steps: [
      {
        time: 'Min 0–2',
        heading: 'Pick Credential Target & Review Slip',
        bullets: [
          'Review the learner’s optional Waitlist Study Summary Slip to check CNA, CDL-B, Clinical Math, Signs, or DigLit progress.',
          'Pick one track focus for today (Maine CNA safety/math, Maine BMV/CDL-B air brakes/signs, or Northstar computer tasks).',
          'Note that practice exams support study readiness only and are not official Maine DHHS, BMV, or Northstar tests.',
        ],
      },
      {
        time: 'Min 2–6',
        heading: 'Review Due Items & Strike Out Traps',
        bullets: [
          'Open Career Review due items (prioritizing high-confidence misses) and work 4 items with studio audio.',
          'Use Strike out to eliminate unsafe scope-of-practice, PSI threshold, or right-of-way distractors first.',
          'Read About your choice together to lock in exact clinical or FMCSA thresholds (e.g., 1 oz = 30 mL; 60 PSI alarm).',
        ],
      },
      {
        time: 'Min 6–12',
        heading: 'Applied Drill: Timed Check, Math, Signs or Typing',
        bullets: [
          'CNA track: do 3 Clinical Math drills (military time, I&O mL, lb/kg) or 4 Timed CNA items with domain mastery bars.',
          'CDL/BMV track: flip 4 Maine Road Signs flashcards + quiz, or drill 4 Timed CDL-B pre-trip / air-brake checks.',
          'Digital Skills: complete 1 Northstar module (5 studio-audio tasks) + 1 drill in the 6-drill offline typing sandbox.',
        ],
      },
      {
        time: 'Min 12–15',
        heading: 'Selective Track Download & Privacy Close',
        bullets: [
          'Learner’s phone: save just Workforce (~19–21\u00a0MB) or DigLit (~9–10\u00a0MB) on Wi-Fi and run Verify saved files.',
          'Offer to print a 1-page Waitlist Study Summary Slip or save an offline backup HTML for home study.',
          'Shared Chromebook: tap Clear all → Yes, clear scores so the shared browser leaves zero session traces.',
        ],
      },
    ],
    prompts: [
      '“Show your quick unit check: 1 oz = 30 mL, 1 kg = 2.2 lb, or governor cut-in ~100 / cut-out ~120–125 PSI.”',
      '“In CNA/CDL scenarios, Strike out any option that violates scope of practice or legal stopping rules first.”',
      '“After the typing drill, check accuracy before speed—real job forms care about exact email and address spelling.”',
    ],
    privacy: [
      'Not an official Maine DHHS CNA Registry, Maine BMV, FMCSA, or Northstar certificate examination.',
      'In Digital Skills typing/email drills, use only sample intake text—never real SSNs, passwords, or bank logins.',
      'Always clear shared Lab browsers (Clear all) before finishing; zero browser localStorage is ever written.',
    ],
    slipCue: 'Check CNA/CDL Domain mastery bars, Clinical Math & Road Signs counts, and completed Digital Literacy modules to set next week’s drill.',
  },
]);

function renderSheet(track, total) {
  const stepHtml = track.steps.map(step => [
    '<article class="step-card">',
    `<div class="step-top"><h3>${escape(step.heading)}</h3><span class="step-time">${escape(step.time)}</span></div>`,
    '<ul>',
    ...step.bullets.map(b => `<li>${escape(b)}</li>`),
    '</ul>',
    '</article>',
  ].join('')).join('');

  return [
    `<section class="sheet" id="sheet-${escape(track.id)}" data-track="${escape(track.id)}" aria-labelledby="title-${escape(track.id)}">`,
    '<header class="sheet-head">',
    '<div>',
    '<p class="kicker">AlloFlow · Portland Adult Education · Volunteer Tutor Companion</p>',
    `<h2 id="title-${escape(track.id)}">${escape(track.num)}. ${escape(track.title)}</h2>`,
    '</div>',
    `<div class="sheet-badge">Sheet ${track.num} of ${total}<br>15-Min 1-on-1</div>`,
    '</header>',
    '<div class="meta-strip">',
    `<div><strong>Best for</strong>${escape(track.audience)}</div>`,
    `<div><strong>Where to open</strong>${escape(track.whereToOpen)}</div>`,
    `<div><strong>Offline pack</strong>${escape(track.offlinePack)}</div>`,
    '</div>',
    '<p class="routine-title">15-Minute 1-on-1 Learning Lab Routine</p>',
    `<div class="routine-grid">${stepHtml}</div>`,
    '<div class="two-col">',
    '<div class="box">',
    '<h3>Helpful Tutor Prompts</h3>',
    '<ul>',
    ...track.prompts.map(p => `<li>${escape(p)}</li>`),
    '</ul>',
    '</div>',
    '<div class="box privacy">',
    '<h3>Boundaries &amp; Privacy Check</h3>',
    '<ul>',
    ...track.privacy.map(p => `<li>${escape(p)}</li>`),
    '</ul>',
    '</div>',
    '</div>',
    `<div class="slip-line"><strong>Reading the learner’s optional Waitlist Study Summary Slip:</strong> ${escape(track.slipCue)}</div>`,
    '<footer class="sheet-foot">',
    '<span>PAE Learning Lab · Staff &amp; Volunteer Copy · Keep off public site/ folder</span>',
    `<span>Track ${track.num} of ${total} · Voluntary practice only · Zero login</span>`,
    '</footer>',
    '</section>',
  ].join('\n');
}

function tutorCompanion() {
  const template = fs.readFileSync(path.join(__dirname, 'tutor-companion.html'), 'utf8').replace(/\r\n/g, '\n');
  const style = template.match(/<style>([\s\S]*?)<\/style>/)[1];
  const styleHash = createHash('sha256').update(style).digest('base64');

  const trackTabs = [
    '<label class="track-tab"><input type="radio" name="track" id="track-all" value="all" checked><span>All 6 tracks</span></label>',
    ...TUTOR_TRACKS.map(t => `<label class="track-tab"><input type="radio" name="track" id="track-${escape(t.id)}" value="${escape(t.id)}"><span>${escape(t.shortLabel)}</span></label>`),
  ].join('\n');

  const sheets = TUTOR_TRACKS.map(t => renderSheet(t, TUTOR_TRACKS.length)).join('\n');

  return template
    .replace('__STYLE__', styleHash)
    .replace('__TRACKS__', () => trackTabs)
    .replace('__SHEETS__', () => sheets);
}

tutorCompanion.TUTOR_TRACKS = TUTOR_TRACKS;
module.exports = tutorCompanion;
