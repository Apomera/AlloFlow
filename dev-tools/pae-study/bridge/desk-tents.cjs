'use strict';

// Offline standalone staff generator for 2-up foldable Learning Lab QR Table Tents.
// Reuses the repo's pure-JS QR matrix encoder with strict SHA-256 CSP and zero network calls.
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');

const read = rel => fs.readFileSync(path.join(__dirname, rel), 'utf8').replace(/\r\n/g, '\n');
const sha = body => createHash('sha256').update(body).digest('base64');

const LAB_STATIONS = Object.freeze([
  {
    id: 'esol-read-along',
    num: 1,
    trackTag: 'ESOL Reading',
    badge: 'EFL 1–4 Stories',
    title: 'Read-Along Portland Stories',
    subtitle: '12 everyday Maine & Portland stories with sentence follow mode',
    hash: '#tab=esol&sub=read-along',
    steps: [
      '1. Pick EFL 1, 2, 3, or 4 and tap Listen (1.0×) or Slow (0.75×).',
      '2. Step through sentences and tap highlighted vocabulary words for plain-English help.',
      '3. Try the 2 comprehension checks and optional Language Bridge tips.',
    ],
  },
  {
    id: 'esol-numeracy',
    num: 2,
    trackTag: 'LESLLA & Beginning',
    badge: '25 Visual Drills',
    title: 'Survival Numeracy & Everyday Math',
    subtitle: 'Money, clocks, calendars, METRO bus routes & prescription labels',
    hash: '#tab=esol&sub=numeracy',
    steps: [
      '1. Choose your home language at the top if helpful (16 languages available).',
      '2. Tap Listen or 0.75× Slow on each visual card—pointing works without typing.',
      '3. Use Strike out to eliminate one option and check plain-language feedback.',
    ],
  },
  {
    id: 'hiset-math',
    num: 3,
    trackTag: 'HiSET & College',
    badge: 'Visual Math Lab',
    title: 'HiSET Math & Interactive Visuals',
    subtitle: 'Quick Lessons, Exam Toolkit & 4 interactive SVG math manipulatives',
    hash: '#tab=hiset&lesson=hiset-math',
    steps: [
      '1. Explore Fraction Bars, Algebra Balance Scale, Ratios & Tax, or Slope.',
      '2. Open the Exam Toolkit for the safe calculator, Formula Sheet, and Scratchpad.',
      '3. Practice HiSET or ACCUPLACER items with per-choice distractor feedback.',
    ],
  },
  {
    id: 'uscis',
    num: 4,
    trackTag: 'USCIS Citizenship',
    badge: 'Civics 100 + N-400',
    title: 'Citizenship, Civics & Interview',
    subtitle: 'All 100 Civics Q&As, 65/20 filter, N-400 simulator & writing check',
    hash: '#tab=uscis',
    steps: [
      '1. Search any Civics topic or toggle the 20 starred 65/20 questions filter.',
      '2. Rehearse oral N-400 officer questions with studio audio and safe sample replies.',
      '3. Practice USCIS reading and writing sentences with instant word-diff help.',
    ],
  },
  {
    id: 'career-cna',
    num: 5,
    trackTag: 'Career Credentials',
    badge: 'Maine CNA & CDL',
    title: 'Maine CNA & Career Preparation',
    subtitle: 'Clinical math drills, Maine BMV road signs & timed credential practice',
    hash: '#tab=career&sub=cna',
    steps: [
      '1. Practice Clinical Math conversions (mL/oz, lb/kg, military time) or Road Signs.',
      '2. Drill Maine CNA or CDL-B practice items and review Domain mastery bars.',
      '3. On shared Lab computers, tap Clear all before leaving so zero marks remain.',
    ],
  },
  {
    id: 'diglit',
    num: 6,
    trackTag: 'Digital Literacy',
    badge: '14 Modules + Typing',
    title: 'Northstar Digital Skills & Typing',
    subtitle: '14 practical computer modules & 6-drill offline keyboard sandbox',
    hash: '#tab=diglit',
    steps: [
      '1. Pick a Northstar module and listen to each real-world computer task.',
      '2. Practice practical job-form typing and accuracy in the 6-drill offline sandbox.',
      '3. Print a Zero-PII Study Summary Slip or download a private backup file if desired.',
    ],
  },
]);

function deskTents() {
  const encoder = read('../../../qrcode.js').replace(/_this\.createTableTag = [\s\S]*?(?=return _this;)/, '');
  const html = read('desk-tents.html')
    .replace('__ENCODER__', () => encoder)
    .replace('__STATIONS__', () => JSON.stringify(LAB_STATIONS).replace(/</g, '\\u003c'));
  return html
    .replace('__STYLE__', sha(html.match(/<style>([\s\S]*?)<\/style>/)[1]))
    .replace('__SCRIPT__', sha(html.match(/<script>([\s\S]*?)<\/script>/)[1]));
}

deskTents.LAB_STATIONS = LAB_STATIONS;
module.exports = deskTents;
