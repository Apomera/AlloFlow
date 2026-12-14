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
});
