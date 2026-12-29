'use strict';

import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(__dirname, '..');
const FamilyNote = require(path.join(ROOT, 'packets_family_note.js'));
const StationBilingual = require(path.join(ROOT, 'packets_station_bilingual.js'));
const WeekPlanner = require(path.join(ROOT, 'packets_week_planner.js'));
const LessonBlock = require(path.join(ROOT, 'packets_lesson_block.js'));
const DistrictSetup = require(path.join(ROOT, 'packets_district_setup.js'));
const MultiSchool = require(path.join(ROOT, 'dev-tools', 'build_multi_school_release.cjs'));

function read(rel) {
  return fs.readFileSync(path.join(ROOT, rel), 'utf8');
}

describe('Sprint 31: Batch 22-Language Weekly Family Notes, Class/Classroom Codename Chips & Multi-School --plan Matrix', () => {
  it('builds 2-up cut-apart RTL multilingual batch family notes and exports them from Weekly Rotation Planner', () => {
    const html = FamilyNote.buildBatchFamilyNotesHtml([
      { title: 'Group A <script>x</script>', studioLabel: 'Weekly Rotation', items: [{ primary: 'Mon: Word Chaining', secondary: '9:00-9:20' }] },
      { title: 'Group B', studioLabel: 'Weekly Rotation', items: [{ primary: 'Tue: Fractions', secondary: '9:25-9:45' }] },
      { title: 'Group C', studioLabel: 'Weekly Rotation', items: [{ primary: 'Wed: Vocabulary', secondary: '9:50-10:10' }] }
    ], { homeLang: 'ar', stationBilingual: StationBilingual, now: new Date(2026, 11, 14) });

    expect(html).toContain("script-src 'none'");
    expect(html).toContain('name="referrer" content="no-referrer"');
    expect((html.match(/<section class="sheet">/g) || []).length).toBe(2);
    expect((html.match(/<article class="slip">/g) || []).length).toBe(3);
    expect(html).toContain('dir="rtl"');
    expect(html).toContain('lang="ar"');
    expect(html).not.toContain('<script>x</script>');
    expect(html).toContain('&lt;script&gt;x&lt;/script&gt;');

    const dom = new JSDOM(read('packets-week-planner.html'), { url: 'https://packets.example.test/packets-week-planner.html' });
    dom.window.AlloPacketStationBilingual = StationBilingual;
    dom.window.AlloPacketFamilyNote = FamilyNote;
    let downloadedName = '';
    dom.window.URL.createObjectURL = () => 'blob:family-notes';
    dom.window.URL.revokeObjectURL = () => {};
    const origClick = dom.window.HTMLAnchorElement.prototype.click;
    dom.window.HTMLAnchorElement.prototype.click = function () { downloadedName = this.download || ''; };

    WeekPlanner.mount(dom.window.document, dom.window);
    const doc = dom.window.document;
    const langSel = doc.getElementById('wk-family-lang');
    expect(langSel.options.length).toBeGreaterThan(15);
    langSel.value = 'es';
    doc.getElementById('wk-print-family-notes').click();

    expect(downloadedName).toMatch(/^Packets-weekly-family-notes-\d{4}-\d{2}-\d{2}\.html$/);
    expect(doc.getElementById('wk-status').textContent).toContain('3 group(s)');
    dom.window.HTMLAnchorElement.prototype.click = origClick;
  });

  it('extracts code names from Class Settings & Google Classroom JSON, rejects locked vaults, and wires clickable chips in both planners', async () => {
    const classJson = JSON.stringify({
      kind: 'alloflow-packets-class/1',
      version: 1,
      students: [{ code: 'BlueFox', fullName: 'IGNORE ME' }, { code: 'RedPanda' }, { code: 'GreenOwl' }]
    });
    const classroomJson = JSON.stringify({
      exportVersion: 4,
      students: { 'Silver Hawk': '', 'Mint Fox': '', 'Gold Bear': '' },
      learnerIds: { 'Silver Hawk': 'id-1' }
    });
    const lockedJson = JSON.stringify({ kind: 'alloflow-rti-vault/1', ct: 'abc', salt: 'def' });

    const rClass = WeekPlanner.extractCodeNamesFromRoster(classJson);
    expect(rClass.ok).toBe(true);
    expect(rClass.source).toBe('class');
    expect(rClass.codes).toEqual(['BlueFox', 'RedPanda', 'GreenOwl']);

    const rClassroom = LessonBlock.extractCodeNamesFromRoster(classroomJson);
    expect(rClassroom.ok).toBe(true);
    expect(rClassroom.source).toBe('classroom');
    expect(rClassroom.codes).toEqual(['Silver Hawk', 'Mint Fox', 'Gold Bear']);

    expect(WeekPlanner.extractCodeNamesFromRoster(lockedJson).ok).toBe(false);
    expect(LessonBlock.extractCodeNamesFromRoster(lockedJson).ok).toBe(false);

    // Weekly Planner chip picker
    const wkDom = new JSDOM(read('packets-week-planner.html'), { url: 'https://packets.example.test/packets-week-planner.html' });
    WeekPlanner.mount(wkDom.window.document, wkDom.window);
    const wdoc = wkDom.window.document;
    const wInput = wdoc.getElementById('wk-roster-file');
    Object.defineProperty(wInput, 'files', {
      value: [{ name: 'classroom-roster.json', text: () => Promise.resolve(classroomJson) }]
    });
    wInput.dispatchEvent(new wkDom.window.Event('change'));
    await new Promise((r) => setTimeout(r, 10));

    const wChips = wdoc.querySelectorAll('#wk-roster-chips button[data-wk-code]');
    expect(wChips.length).toBe(3);
    wChips[0].click();
    wChips[1].click();
    expect(wdoc.getElementById('wk-add-codes').value).toBe('Silver Hawk, Mint Fox');
    expect(wChips[0].getAttribute('aria-pressed')).toBe('true');

    // Lesson Block chip picker + live Studio Hub sync
    const lbDom = new JSDOM(read('packets-lesson-block.html'), { url: 'https://packets.example.test/packets-lesson-block.html' });
    LessonBlock.mount(lbDom.window.document, lbDom.window);
    const ldoc = lbDom.window.document;
    const lInput = ldoc.getElementById('lb-roster-file');
    Object.defineProperty(lInput, 'files', {
      value: [{ name: 'my-class.json', text: () => Promise.resolve(classJson) }]
    });
    lInput.dispatchEvent(new lbDom.window.Event('change'));
    await new Promise((r) => setTimeout(r, 10));

    const lChips = ldoc.querySelectorAll('#lb-roster-chips button[data-lb-code]');
    expect(lChips.length).toBe(3);
    lChips[0].click();
    lChips[2].click();
    expect(ldoc.getElementById('lb-learners').value).toBe('BlueFox, GreenOwl');
    const fracLink = ldoc.querySelector('a[data-lb-studio="fractions"]');
    expect(fracLink.getAttribute('href')).toBe('packets-fraction-teach.html#learners=BlueFox%2CGreenOwl');
  });

  it('validates multi-school rosters in --plan dry-run CLI and renders live per-school Rollout Matrix in District Setup', () => {
    expect(MultiSchool.parseArgv(['--roster=schools.json', '--plan'])).toMatchObject({
      rosterPath: 'schools.json',
      plan: true,
      out: ''
    });

    const rosterJson = JSON.stringify({
      kind: 'alloflow-multi-school-roster/1',
      version: 1,
      districtName: 'Oakridge USD',
      allowedMailboxDomain: 'oakridge.k12.us',
      classroomOAuth: { clientId: '1234567890-abcdef.apps.googleusercontent.com' },
      schools: [
        { id: 'cedar-elem', name: 'Cedar Elementary', mode: 'offline' },
        { id: 'river-middle', name: 'River Middle', mode: 'apps-script' },
        { id: 'valley-high', name: 'Valley High', mode: 'oauth', origins: ['https://packets-hs.oakridge.k12.us'] }
      ]
    });
    const planRes = MultiSchool.planMultiSchoolRelease({ rosterJson });
    expect(planRes.ok).toBe(true);
    expect(planRes.dryRun).toBe(true);
    expect(planRes.counts).toEqual({ offline: 1, appsScript: 1, oauth: 1 });
    expect(planRes.planText).toContain('DRY RUN — 0 files written');
    expect(planRes.planText).toContain('Valley High [valley-high]');
    expect(planRes.planText).toContain('https://packets-hs.oakridge.k12.us');

    const badPlan = MultiSchool.planMultiSchoolRelease({ rosterJson: '{"secret":"AFSK1.bad"}' });
    expect(badPlan.ok).toBe(false);

    // Browser Rollout Matrix in packets-district-setup.html
    const dsDom = new JSDOM(read('packets-district-setup.html'), { url: 'https://packets.example.test/packets-district-setup.html' });
    DistrictSetup.mount(dsDom.window.document, dsDom.window);
    const ddoc = dsDom.window.document;
    ddoc.getElementById('ds-name').value = 'Oakridge USD';
    ddoc.getElementById('ds-domain').value = 'oakridge.k12.us';
    ddoc.getElementById('ds-multi-schools').value = [
      'Cedar Elementary | offline',
      'River Middle | apps-script',
      'Valley High | oauth'
    ].join('\n');
    ddoc.getElementById('ds-multi-schools').dispatchEvent(new dsDom.window.Event('input'));

    const items = ddoc.querySelectorAll('#ds-multi-matrix li');
    expect(items.length).toBe(3);
    expect(items[0].className).toContain('ds-pf-pass');
    expect(items[1].className).toContain('ds-pf-pass');
    expect(items[2].className).toContain('ds-pf-fail');
    expect(items[2].textContent).toContain('Needs');
    expect(ddoc.getElementById('ds-multi-cmd').textContent).toContain('--plan');
    expect(ddoc.getElementById('ds-multi-cmd').textContent).toContain('--out=./oakridge-usd-rollout');
  });

  it('hardens printable family/summary HTML, prompt read-aloud race/Escape/local-voice, roster picker ergonomics, breakdown labels, wait change dispatch, and handoff size cap', () => {
    const Handoff = require(path.join(ROOT, 'packets_handoff.js'));

    // 1. Standalone printable HTML parity (light color-scheme, forced-colors, black-on-white print, RTL, scope="col")
    const singleNote = FamilyNote.buildFamilyPracticeNoteHtml({
      title: 'Fractions',
      homeLang: 'ar',
      stationBilingual: StationBilingual,
      items: [{ primary: '1/2 vs 3/8' }],
      now: new Date(2026, 11, 14)
    });
    const batchNote = FamilyNote.buildBatchFamilyNotesHtml([
      { title: 'Fractions', items: [{ primary: '1/2 vs 3/8' }] }
    ], { homeLang: 'ar', stationBilingual: StationBilingual, now: new Date(2026, 11, 14) });
    const summaryHtml = FamilyNote.buildStudioSessionSummaryHtml({
      studioTitle: 'Fraction Studio',
      learners: ['BlueFox', 'RedPanda'],
      breakdownRows: [{ codeName: 'BlueFox', scoreText: '3/4 (75%)', missedText: '3/8 vs 1/2' }],
      now: new Date(2026, 11, 14)
    });
    for (const docHtml of [singleNote, batchNote, summaryHtml]) {
      expect(docHtml).toContain(':root{color-scheme:light}');
      expect(docHtml).toContain('@media (forced-colors:active)');
      expect(docHtml).toContain('color:#000;background:#fff');
      expect(docHtml).not.toMatch(/\sstyle\s*=/i);
    }
    expect(singleNote).toContain('.lang-box[dir=rtl]{text-align:right}');
    expect(singleNote).toContain('border-inline-start:4px solid #124e45');
    expect(batchNote).toContain('.lang-box[dir=rtl]{text-align:right}');
    expect(batchNote).toContain('border-inline-start:4px solid #124e45');
    expect(summaryHtml).toContain('<th scope="col">Student (code)</th><th scope="col">First-try</th><th scope="col">Items to firm up</th>');

    // 2. Prompt read-aloud: stale utterance guard + localService English voice preference + Escape stops speech even with single-key shortcuts off
    const raDom = new JSDOM(
      '<!doctype html><html><body>' +
      '<input type="checkbox" data-studio-disable-shortcuts="1" checked>' +
      '<section id="live"><p id="p1">Find 3 + 4 = ?</p><button type="button" data-speak-prompt="1" data-speak-live="live" data-speak-targets="p1">Read aloud (S)</button></section>' +
      '</body></html>',
      { url: 'https://packets.example.test/studio.html' }
    );
    const spoken = [];
    const cloudVoice = { name: 'Cloud EN', lang: 'en-US', localService: false };
    const localVoice = { name: 'Local EN-US', lang: 'en-US', localService: true };
    const fakeWin = {
      speechSynthesis: {
        getVoices: () => [cloudVoice, localVoice],
        speak: (u) => { spoken.push(u); },
        cancel: () => {}
      },
      SpeechSynthesisUtterance: class FakeUtter { constructor(text) { this.text = text; } },
      addEventListener: raDom.window.addEventListener.bind(raDom.window)
    };
    expect(FamilyNote.mountPromptReadAloud(raDom.window.document, fakeWin)).toBe(1);
    const speakBtn = raDom.window.document.querySelector('[data-speak-prompt="1"]');
    speakBtn.click(); // utterance #1
    expect(spoken.length).toBe(1);
    expect(spoken[0].voice).toBe(localVoice);
    expect(speakBtn.getAttribute('aria-pressed')).toBe('true');
    speakBtn.click(); // stop
    speakBtn.click(); // utterance #2
    expect(spoken.length).toBe(2);
    expect(speakBtn.getAttribute('aria-pressed')).toBe('true');
    // Late async onerror/onend from utterance #1 MUST NOT flip utterance #2 off
    spoken[0].onerror();
    spoken[0].onend();
    expect(speakBtn.getAttribute('aria-pressed')).toBe('true');
    expect(speakBtn.textContent).toBe('Stop audio (S)');
    // Escape silences active speech even when single-key shortcuts checkbox is checked
    raDom.window.document.dispatchEvent(new raDom.window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(speakBtn.getAttribute('aria-pressed')).toBe('false');
    expect(speakBtn.textContent).toBe('Read aloud (S)');
    raDom.window.close();

    // 3. Roster picker: reader.onerror feedback, manual input sync, and 6-student cap announcement
    const rpDom = new JSDOM(
      '<!doctype html><html><body>' +
      '<input id="codes" value="">' +
      '<p id="st"></p>' +
      '<div data-roster-picker="1" data-roster-target="codes" data-roster-status="st">' +
      '<button type="button" data-roster-load>Load</button>' +
      '<input type="file" data-roster-file>' +
      '<div data-roster-chips hidden></div></div></body></html>',
      { url: 'https://packets.example.test/studio.html' }
    );
    let nextReaderMode = 'error';
    rpDom.window.FileReader = class MockFileReader {
      readAsText() {
        if (nextReaderMode === 'error') {
          if (typeof this.onerror === 'function') this.onerror();
        } else {
          this.result = 'Fox1\nFox2\nFox3\nFox4\nFox5\nFox6\nFox7\n';
          if (typeof this.onload === 'function') this.onload();
        }
      }
    };
    expect(FamilyNote.mountRosterPickers(rpDom.window.document)).toBe(1);
    const fileInput = rpDom.window.document.querySelector('[data-roster-file]');
    const statusP = rpDom.window.document.getElementById('st');
    const codesInput = rpDom.window.document.getElementById('codes');
    Object.defineProperty(fileInput, 'files', { configurable: true, value: [{ name: 'bad.csv', size: 12 }] });
    fileInput.dispatchEvent(new rpDom.window.Event('change'));
    expect(statusP.textContent).toContain('Could not read that roster file');

    nextReaderMode = 'ok';
    fileInput.dispatchEvent(new rpDom.window.Event('change'));
    const chips = () => rpDom.window.document.querySelectorAll('[data-roster-chip]');
    expect(chips().length).toBe(7);
    for (let i = 0; i < 6; i++) chips()[i].click();
    expect(codesInput.value).toBe('Fox1, Fox2, Fox3, Fox4, Fox5, Fox6');
    chips()[6].click(); // 7th chip hits cap
    expect(codesInput.value).toBe('Fox1, Fox2, Fox3, Fox4, Fox5, Fox6');
    expect(statusP.textContent).toContain('hold up to 6 code names');
    expect(statusP.textContent).toContain('Fox7');
    // Manual typing updates chip aria-pressed state
    codesInput.value = 'Fox2, Fox7';
    codesInput.dispatchEvent(new rpDom.window.Event('input', { bubbles: true }));
    expect(chips()[0].getAttribute('aria-pressed')).toBe('false');
    expect(chips()[1].getAttribute('aria-pressed')).toBe('true');
    expect(chips()[6].getAttribute('aria-pressed')).toBe('true');
    rpDom.window.close();

    // 4. Breakdown table per-student accessible labels + applySharedStudioParams wait change dispatch
    const bdDom = new JSDOM(
      '<!doctype html><html><body><div id="bd"></div>' +
      '<select data-wait-pace-select="1"><option value="default">Default</option><option value="extended">Extended</option><option value="0">Untimed</option></select>' +
      '</body></html>',
      { url: 'https://packets.example.test/studio.html#wait=extended' }
    );
    let waitChanges = 0;
    const waitSel = bdDom.window.document.querySelector('[data-wait-pace-select="1"]');
    waitSel.addEventListener('change', () => { waitChanges += 1; });
    expect(FamilyNote.applySharedStudioParams(bdDom.window.document, bdDom.window)).toBe(true);
    expect(waitSel.value).toBe('extended');
    expect(waitChanges).toBe(1);

    FamilyNote.renderSmallGroupBreakdownTable(bdDom.window.document, bdDom.window.document.getElementById('bd'), {
      learners: ['BlueFox', 'RedPanda'],
      outcomes: [{ entry: { label: '3/8 vs 1/2' }, studentMarks: { BlueFox: false, RedPanda: true } }]
    }, {
      studioPage: 'packets-fraction-teach.html',
      offlineQuizHrefOf: () => 'packets-quiz-bank.html#solo=1'
    });
    expect(bdDom.window.document.querySelector('[data-breakdown-solo="BlueFox"]').getAttribute('aria-label')).toBe('Teach solo for BlueFox');
    expect(bdDom.window.document.querySelector('[data-breakdown-quiz="BlueFox"]').getAttribute('aria-label')).toBe('Open exit ticket for BlueFox');
    expect(bdDom.window.document.querySelector('[data-breakdown-family="BlueFox"]').getAttribute('aria-label')).toBe('Print family slip for BlueFox');
    bdDom.window.close();

    // 5. Classroom roster handoff button rejects oversized (>512 KB) JSON messages before parsing
    const hDom = new JSDOM('<!doctype html><html><body><div id="box"></div></body></html>', {
      url: 'https://packets.example.test/packets-class.html'
    });
    const replies = [];
    const fakePopup = { postMessage: (msg) => replies.push(msg) };
    hDom.window.open = () => fakePopup;
    let importedCodes = null;
    const hBtn = Handoff.mountClassroomRosterButton(hDom.window.document.getElementById('box'), (codes) => { importedCodes = codes; });
    hBtn.click();
    const bigEvent = new hDom.window.MessageEvent('message', {
      origin: 'https://packets.example.test',
      data: { type: 'alloflow-classroom-roster', protocol: 1, json: 'x'.repeat(600 * 1024) }
    });
    Object.defineProperty(bigEvent, 'source', { value: fakePopup });
    hDom.window.dispatchEvent(bigEvent);
    expect(importedCodes).toBeNull();
    expect(replies.length).toBe(1);
    expect(replies[0].ok).toBe(false);
    expect(replies[0].message).toContain('too large');
    hDom.window.close();
  });
});
