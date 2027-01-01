#!/usr/bin/env node
'use strict';

// Local handoff for the six-week proposal. Only the public build and its
// named recordings go in site/. Staff materials stay outside the web root.
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const JSZip = require('jszip');
const { buildPaeStudy } = require('./build_pae_study.cjs');
const languageReview = require('./pae-study/bridge/language-review.cjs');
const deviceCheck = require('./pae-study/bridge/device-check.cjs');
const listeningCards = require('./pae-study/bridge/listening-cards.cjs');
const welcomeCards = require('./pae-study/bridge/welcome-cards.cjs');
const phraseSheets = require('./pae-study/bridge/phrase-sheets.cjs');
const tutorCompanion = require('./pae-study/bridge/tutor-companion.cjs');
const deskTents = require('./pae-study/bridge/desk-tents.cjs');
const itPrivacyBrief = require('./pae-study/bridge/it-privacy-brief.cjs');
const lobbyPoster = require('./pae-study/bridge/lobby-poster.cjs');
const directorBrief = require('./pae-study/bridge/director-brief.cjs');
const { verifyPrintEdition } = require('./build_pae_phrase_sheets.cjs');
const { verifyPrintEdition: verifyTutorEdition } = require('./build_pae_tutor_companion.cjs');
const { verifyPrintEdition: verifyItBriefEdition } = require('./build_pae_it_brief.cjs');
const { verifyPrintEdition: verifyLobbyPosterEdition } = require('./build_pae_lobby_poster.cjs');
const { verifyPrintEdition: verifyDirectorBriefEdition } = require('./build_pae_director_brief.cjs');
const { readPilotPrint } = require('./build_pae_pilot_pdf.cjs');
const pilotStart = require('./pae-study/bridge/pilot-start.cjs');
const { writeGeneratedFile } = require('./write_generated_file.cjs');
const root = path.resolve(__dirname, '..');
const read = rel => fs.readFileSync(path.join(root, rel));
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const banks = ['pae_audio', 'pae_bridge_audio', 'pae_multilingual_audio', 'pae_prelit_audio'];

async function pack() {
  const args = process.argv.slice(2);
  for (const arg of args) {
    if (!/^--(?:kit|phrases|languages|tutor|it-brief|poster|director-brief)=.+/.test(arg) && arg !== '--check' && arg !== '--check-extracted') {
      throw Error('Usage: node dev-tools/package_pae_pilot.cjs [--kit=file] [--phrases=file] [--languages=file] [--tutor=file] [--it-brief=file] [--poster=file] [--director-brief=file] [--check | --check-extracted]');
    }
  }
  const zip = new JSZip();
  const sums = new Map();
  function add(rel, bytes) {
    if (zip.file(rel)) throw Error('Duplicate ' + rel);
    sums.set(rel, hash(bytes));
    zip.file(rel, bytes, { date: new Date('2026-01-01T00:00:00Z'), createFolders: false,
      compression: rel.endsWith('.mp3') ? 'STORE' : 'DEFLATE' });
  }
  const { files } = buildPaeStudy();
  for (const [rel, body] of Object.entries(files)) {
    if (!read(rel).equals(Buffer.from(body))) throw Error('Rebuild ' + rel);
    if (!rel.endsWith('/manifest.json')) add('site/' + rel, body);
  }
  let count = 0;
  for (const folder of banks) {
    const manifest = folder + '/manifest.json';
    const inventory = read(manifest);
    add('site/' + manifest, inventory);
    for (const row of Object.values(JSON.parse(inventory).clips)) {
      if (!/^(?:[a-z]{2}\/)?[a-z0-9_-]+\.mp3$/.test(row.file)) throw Error('Invalid recording path');
      const rel = folder + '/' + row.file;
      const bytes = read(rel);
      if (row.bytes !== bytes.length || hash(bytes) !== row.sha256) throw Error('Changed recording ' + rel);
      add('site/' + rel, bytes);
      count++;
    }
  }
  const rules = read('_headers').toString('utf8').replace(/\r\n/g, '\n').split(/(?=^\/)/m)
    .filter(block => /^\/pae[-_]/.test(block));
  add('site/_headers', rules.join(''));
  for (const file of ['LICENSE', 'THIRD_PARTY_LICENSES.md']) add('site/' + file, read(file));
  for (const name of ['pae-waitlist-bridge-pilot.md', 'pae-waitlist-bridge-observation.html', 'pae-waitlist-bridge-totals.html']) {
    add('staff/' + name, read('docs/' + name));
  }
  add('staff/pae-language-review.html', languageReview(files['pae-study.html'],
    JSON.parse(files['pae_bridge_audio/manifest.json'])));
  add('staff/pae-device-check.html', deviceCheck(files['pae-study.html']));
  const cards = listeningCards(files['pae-study.html']);
  add('staff/pae-listening-cards.html', cards);
  const welcome = welcomeCards(files['pae-study.html']);
  add('staff/pae-welcome-cards.html', welcome);
  const sheet = 'PAE-Waitlist-Bridge-Pilot-Kit.pdf';
  const supplied = process.argv.find(value => value.startsWith('--kit='));
  if (supplied) add('staff/' + sheet, readPilotPrint(path.resolve(supplied.slice(6))));
  const phrases = phraseSheets(files['pae-study.html']);
  const print = process.argv.find(value => value.startsWith('--phrases='));
  add('staff/pae-everyday-phrases.html', phrases);
  if (print) add('staff/PAE-Everyday-Phrases.pdf', verifyPrintEdition(path.resolve(print.slice(10)), phrases));
  const book = process.argv.find(value => value.startsWith('--languages='));
  if (book) add('staff/PAE-Language-Guide.pdf', verifyPrintEdition(path.resolve(book.slice('--languages='.length)), welcome, 17));
  const tutorHtml = tutorCompanion();
  const tutorPdf = process.argv.find(value => value.startsWith('--tutor='));
  add('staff/pae-tutor-companion.html', tutorHtml);
  if (tutorPdf) add('staff/PAE-Tutor-Companion.pdf', verifyTutorEdition(path.resolve(tutorPdf.slice('--tutor='.length)), tutorHtml, 6));
  const deskTentsHtml = deskTents();
  add('staff/pae-desk-tents.html', deskTentsHtml);
  const itBriefHtml = itPrivacyBrief();
  const itBriefPdf = process.argv.find(value => value.startsWith('--it-brief='));
  add('staff/pae-it-privacy-brief.html', itBriefHtml);
  if (itBriefPdf) add('staff/PAE-IT-Privacy-Accessibility-Brief.pdf', verifyItBriefEdition(path.resolve(itBriefPdf.slice('--it-brief='.length)), itBriefHtml, 1));
  const lobbyPosterHtml = lobbyPoster(files['pae-study.html']);
  const lobbyPosterPdf = process.argv.find(value => value.startsWith('--poster='));
  add('staff/pae-lobby-poster.html', lobbyPosterHtml);
  if (lobbyPosterPdf) add('staff/PAE-Lobby-Poster.pdf', verifyLobbyPosterEdition(path.resolve(lobbyPosterPdf.slice('--poster='.length)), lobbyPosterHtml, 1));
  const directorBriefHtml = directorBrief();
  const directorBriefPdf = process.argv.find(value => value.startsWith('--director-brief='));
  add('staff/pae-director-brief.html', directorBriefHtml);
  if (directorBriefPdf) add('staff/PAE-Director-Executive-Brief.pdf', verifyDirectorBriefEdition(path.resolve(directorBriefPdf.slice('--director-brief='.length)), directorBriefHtml, 1));
  add('Start here.html', pilotStart(read('docs/pae-waitlist-bridge-pilot.md'), supplied ? sheet : null, !!print, !!book, !!tutorPdf, !!itBriefPdf, !!lobbyPosterPdf, !!directorBriefPdf));
  add('Start here.txt', [
    'AlloFlow | Waitlist Bridge',
    '',
    'Extract the entire ZIP first. Open Start here.html for the guide and staff tools.',
    'Open site/pae-study.html for a local learner preview.',
    'Choose your language and a goal. The separate library is site/pae-library.html.',
    'Keep the folders together so the browser can find the recordings.',
    '',
    'For browser downloads, use an approved HTTPS host or a localhost test server.',
    'Serve the contents of site/ together, preserving the file names and bytes.',
    'Test /pae-study.html and /pae-study.html#coach on that host before printing a QR.',
    'Open staff/pae-device-check.html on another device or print a blank copy.',
    'Use a test profile. Mark sound, offline access, progress and privacy separately.',
    'Open staff/pae-welcome-cards.html to make an invitation for any of the 16 guided languages.',
    'Choose Find a language together for a board you can use or print before entering an address.',
    'Tap a speaker for a greeting. Tap the language name to select it for an invitation.',
    'Choose Show the invitation to read or print the voluntary practice message without a code.',
    ...(book ? ['Open staff/PAE-Language-Guide.pdf for a board with numbered pages for all 16 invitations.'] : []),
    'All 16 invitations include built-in recorded read-aloud. Offer an interpreter if needed.',
    'Paste the approved HTTPS link ending in /pae-study.html. Test the code on a second phone.',
    'After the first lesson, choose Take home · offline steps for a picture guide in the selected language.',
    'On Wi-Fi, download Guided learning (about 5-7 MB). Tap Check download, then Test saved audio.',
    'With permission, turn off Wi-Fi and mobile data. Reopen the link in the same browser.',
    'Finish a lesson and check the saved progress. Restore the original connection settings.',
    'Optional library downloads vary by language. Allow about 12-45 MB per track or 91-94 MB for the full library. Check the displayed size first.',
    'In the full library, choose a study area and then Activities. On a small phone, open Study areas to see the list.',
    'For an optional 15-question check, open Dashboard, Activities, then 15 practice questions.',
    'Pause holds answers in this tab. On a private device, save a private HTML copy and open that file to continue later.',
    'A backup from the guide is a separate JSON file. Keep these files private. Audio packs are separate downloads.',
    'For civics, choose general practice if unsure. The 2008 and 2025 versions have separate 65/20 lists. Some prompts are text or use a local voice.',
    'The shared-device link is /pae-study.html?shared=1. Use guest visits on loaners.',
    'Use a dedicated browser profile. The loaner link hides unlocked profiles without locking them.',
    'Use End visit or Next Student in the library and Switch learner in the guide. Check open tabs, files and printouts before sharing the device.',
    'The extracted site is a local preview. Public invitations need a working web address.',
    '',
    'Read staff/pae-waitlist-bridge-pilot.md before inviting learners.',
    'Use staff/pae-language-review.html to compare translations and play clips with a fluent reviewer.',
    'Save notes for each language as a separate review file. Leave out names and learner details.',
    'Open up to 16 reviews together. Review progress shows flagged and unchecked items by language.',
    'In Everyday phrase cards, check wording before giving anyone a paper copy.',
    'Open staff/pae-everyday-phrases.html for eight cut-apart cards across Starter 8 and five topic packs in each guided language.',
    ...(print ? ['For paper copies, print the matching page of staff/PAE-Everyday-Phrases.pdf.'] : []),
    'Open staff/pae-tutor-companion.html for six 1-on-1 volunteer tutor routine sheets covering every PAE track.',
    ...(tutorPdf ? ['For paper tutor binders, print staff/PAE-Tutor-Companion.pdf (6 Letter pages).'] : []),
    'Open staff/pae-desk-tents.html to print 2-up foldable QR table tents for six Learning Lab study stations.',
    'Open staff/pae-lobby-poster.html to print a 1-page 16-language waiting-room lobby QR wall poster for 14 Locust St.',
    ...(lobbyPosterPdf ? ['The stock PAE-Lobby-Poster.pdf shows a placeholder. Generate and test an approved QR code before posting.'] : []),
    'Open staff/pae-director-brief.html for the 1-page PAE Director Executive Brief & 3-Minute Demo Script.',
    ...(directorBriefPdf ? ['Share staff/PAE-Director-Executive-Brief.pdf (1 Letter page) with PAE leadership and Maine Adult Ed directors.'] : []),
    'Review storage, access and district approval questions in staff/pae-it-privacy-brief.html.',
    ...(itBriefPdf ? ['Share staff/PAE-IT-Privacy-Accessibility-Brief.pdf (1 Letter page) with PAE and district IT reviewers.'] : []),
    'In staff/pae-waitlist-bridge-totals.html import a voluntary final library slip by JSON or PAE1| QR. Review changes before replacing an earlier slip.',
    'The practice summary CSV reports slips and separates timer and self-reported minutes. Keep it private and out of official attendance systems.',
    'In the guided lesson, save useful phrases and open My phrases to show or print them.',
    'Select “Try this device’s voice” to check local speech separately from English recordings.',
    'In Spoken answer choices, check that the recordings match the bus numbers and times.',
    'Open staff/pae-listening-cards.html to use the paper listening cards on a phone.',
    'Choose the sentence privately and tap Show the cards before handing over the phone.',
    'This one file includes its own recordings. It can also be printed.',
    'Use the observation sheet on paper. The totals page calculates the seven measures locally.',
    'Include zero for visits without staff help. Leave unknown times out. Enter download waits separately.',
    'Check translations, voices, shared-device privacy and real phones with staff first.',
    'Participation is voluntary. This pilot does not record official attendance or credit.',
    'Keep the staff folder and completed forms off the public site.',
    ''
  ].join('\r\n'));
  const manifest = Array.from(sums, ([name, digest]) => digest + '  ' + name).sort().join('\n') + '\n';
  add('SHA256SUMS.txt', manifest);
  const bytes = await zip.generateAsync({ type: 'nodebuffer', streamFiles: true });
  const out = path.join(root, 'output', 'PAE-Waitlist-Bridge.zip');
  const outputs = new Map([
    [path.join(root, 'output', 'PAE-Listen-and-Point.html'), cards],
    [path.join(root, 'output', 'PAE-Welcome-Cards.html'), welcome],
    [path.join(root, 'output', 'PAE-Everyday-Phrases.html'), phrases],
    [path.join(root, 'output', 'PAE-Tutor-Companion.html'), tutorHtml],
    [path.join(root, 'output', 'PAE-Desk-Tents.html'), deskTentsHtml],
    [path.join(root, 'output', 'PAE-IT-Privacy-Accessibility-Brief.html'), itBriefHtml],
    [path.join(root, 'output', 'PAE-Lobby-Poster.html'), lobbyPosterHtml],
    [path.join(root, 'output', 'PAE-Director-Executive-Brief.html'), directorBriefHtml],
    [out, bytes],
  ]);
  const extracted = args.includes('--check-extracted');
  if (extracted || args.includes('--check')) {
    // Compare the deterministic ZIP and the loose handouts. In a copied kit,
    // read only the expected public and staff files, never any volunteer notes.
    for (const [file, data] of outputs) {
      if (!fs.readFileSync(file).equals(Buffer.isBuffer(data) ? data : Buffer.from(data))) {
        throw Error(path.basename(file) + ' differs from this build. Check the PDF options and source files.');
      }
    }
    if (extracted) {
      const folder = path.join(root, 'output', 'PAE-Waitlist-Bridge');
      const base = fs.realpathSync(folder) + path.sep;
      for (const [name, digest] of sums) {
        const file = path.join(folder, name);
        if (!fs.lstatSync(file).isFile() || !fs.realpathSync(file).startsWith(base) || hash(fs.readFileSync(file)) !== digest) {
          throw Error('Check the extracted copy of ' + name);
        }
      }
    }
    console.log('Verified the ZIP and eight handouts' + (extracted ? ' plus ' + sums.size + ' extracted files' : '') + '.');
    return;
  }
  fs.mkdirSync(path.dirname(out), { recursive: true });
  for (const [file, data] of outputs) writeGeneratedFile(file, data);
  console.log(out, count + ' site recordings, 16 greetings reused in welcome cards, 6 additional staff cues, ' + bytes.length + ' bytes');
}
pack().catch(error => { console.error(error.message); process.exitCode = 1; });
