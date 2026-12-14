'use strict';

import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(__dirname, '..');
const WeekPlanner = require(path.join(ROOT, 'packets_week_planner.js'));
const LessonBlock = require(path.join(ROOT, 'packets_lesson_block.js'));
const DriveDeliver = require(path.join(ROOT, 'packets_drive_deliver.js'));
const DistrictSetup = require(path.join(ROOT, 'packets_district_setup.js'));
const { buildRelease } = require(path.join(ROOT, 'dev-tools', 'build_district_release.cjs'));

function read(rel) {
  return fs.readFileSync(path.join(ROOT, rel), 'utf8');
}

describe('Sprint 30: Weekly Quick-Add & Day Block Launch, Drive Paper Quiz & Validator, Teacher Day-1 Rollout Card', () => {
  it('parses time durations, formats Quick-Add rows, and launches a full-day rotation end-to-end into Lesson Block Runner', () => {
    expect(WeekPlanner.parseDurationMinutes('9:00–9:20')).toBe(20);
    expect(WeekPlanner.parseDurationMinutes('11:45 - 12:05')).toBe(20);
    expect(WeekPlanner.parseDurationMinutes('12:50-1:10')).toBe(20);
    expect(WeekPlanner.parseDurationMinutes('bad')).toBe(15);

    const row = WeekPlanner.formatGroupRowFromFields({
      label: 'Group D | Fractions',
      time: '1:30–1:50',
      learners: 'SilverHawk, TealWolf',
      words: 'half, fourth',
      days: ['fractions', 'number_line', 'fractions', '-', 'block:fractions_mastery_20']
    });
    expect(row.split('|').length).toBe(9);
    expect(row).toContain('Group D - Fractions');

    const wkHtml = read('packets-week-planner.html');
    const wkDom = new JSDOM(wkHtml, { url: 'https://packets.example.test/packets-week-planner.html' });
    WeekPlanner.mount(wkDom.window.document, wkDom.window);

    const wdoc = wkDom.window.document;
    wdoc.getElementById('wk-add-label').value = 'Group D · Fractions';
    wdoc.getElementById('wk-add-time').value = '1:30–1:50';
    wdoc.getElementById('wk-add-codes').value = 'SilverHawk, TealWolf';
    wdoc.getElementById('wk-add-words').value = 'half, whole';
    wdoc.getElementById('wk-add-d0').value = 'fractions';
    wdoc.getElementById('wk-add-d2').value = 'block:fractions_mastery_20';
    wdoc.getElementById('wk-add-btn').click();

    expect(wdoc.querySelectorAll('.wk-table tbody tr').length).toBe(4);
    expect(wdoc.getElementById('wk-status').textContent).toContain('Added group');

    const filter = wdoc.getElementById('wk-day-filter');
    filter.value = '2'; // Wednesday
    filter.dispatchEvent(new wkDom.window.Event('change'));

    const launchBtn = wdoc.getElementById('wk-launch-day-block');
    expect(launchBtn.textContent).toContain('Launch Wed rotation in Lesson Block (4 groups)');
    const href = launchBtn.getAttribute('href');
    expect(href).toMatch(/^packets-lesson-block\.html#title=Wed/);

    // Arrive in Lesson Block Runner with the exact generated fragment URL
    const lbHtml = read('packets-lesson-block.html');
    const lbDom = new JSDOM(lbHtml, { url: 'https://packets.example.test/' + href });
    LessonBlock.mount(lbDom.window.document, lbDom.window);

    const ldoc = lbDom.window.document;
    expect(ldoc.getElementById('lb-preset').value).toBe('__custom__');
    expect(ldoc.getElementById('lb-title').value).toContain('Wed');
    const loadedSteps = LessonBlock.parseStepLines(ldoc.getElementById('lb-steps').value);
    expect(loadedSteps.length).toBe(4);
    expect(loadedSteps[3].minutes).toBe(20);
    expect(loadedSteps[3].studio).toBe('fractions');
    expect(ldoc.getElementById('lb-learners').value).toContain('BlueFox');
    expect(ldoc.getElementById('lb-words').value).toContain('half');
    expect(lbDom.window.location.hash).toBe('');
    expect(ldoc.getElementById('lb-setup-status').textContent).toContain('Loaded from Weekly Rotation');
  });

  it('validates Google Form lines live and exports an offline zero-script printable paper quiz & detached answer key', () => {
    const sample = [
      'What is 3/4 equivalent to? | 1/2 | *6/8 | 2/3',
      'Which fraction is greater? | 2/5 | 3/5',
      'Explain how you know 2/4 equals 1/2.'
    ].join('\n');

    const summary = DriveDeliver.summarizeFormDraft(sample);
    expect(summary.total).toBe(3);
    expect(summary.mcCount).toBe(2);
    expect(summary.autoGradedCount).toBe(1);
    expect(summary.shortCount).toBe(1);
    expect(summary.missingKeyLines).toEqual([2]);
    expect(summary.message).toContain('question #2');

    const items = DriveDeliver.parseFormLines('What is 2 + 2? | 3 | *4 | 5\nExplain <script>alert(1)</script>');
    const paperHtml = DriveDeliver.buildPrintableFormQuizHtml('Math <script>x</script>', items, { now: new Date(2026, 11, 14) });
    expect(paperHtml).toContain("script-src 'none'");
    expect(paperHtml).toContain('name="referrer" content="no-referrer"');
    expect(paperHtml).toContain('page-break-before:always');
    expect(paperHtml).toContain('Teacher Answer Key');
    expect(paperHtml).toContain('<strong>B. 4</strong>');
    expect(paperHtml).not.toContain('*4');
    expect(paperHtml).not.toContain('<script>alert(1)</script>');
    expect(paperHtml).toContain('&lt;script&gt;alert(1)&lt;/script&gt;');

    // JSDOM end-to-end arrival without connecting a Class Mailbox
    const driveHtml = read('packets-drive.html');
    const url = 'https://packets.example.test/packets-drive.html#form-title=' +
      encodeURIComponent('Fractions Exit Ticket') + '&form-lines=' + encodeURIComponent(sample);
    const dom = new JSDOM(driveHtml, { url });
    let capturedBlobText = '';
    dom.window.URL.createObjectURL = (blob) => {
      capturedBlobText = blob ? 'ok' : '';
      return 'blob:paper-quiz';
    };
    dom.window.URL.revokeObjectURL = () => {};
    DriveDeliver.mount(dom.window.document, dom.window);

    const doc = dom.window.document;
    expect(doc.getElementById('drive-form-section').hidden).toBe(false);
    expect(dom.window.location.hash).toBe('');
    expect(doc.getElementById('form-parse-hint').textContent).toContain('3 questions ready');
    expect(doc.getElementById('form-parse-hint').textContent).toContain('question #2');

    doc.getElementById('form-download-paper').click();
    expect(capturedBlobText).toBe('ok');
    expect(doc.getElementById('drive-form-status').textContent).toContain('fractions-exit-ticket-paper-quiz-and-key.html');
    expect(doc.getElementById('drive-form-status').textContent).toContain('zero mailbox needed');
  });

  it('generates Mode A/B/C Teacher Day-1 Quick-Start Cards and bundles TEACHER-DAY-1-QUICK-CARD.html strictly outside site/', () => {
    const modeA = DistrictSetup.buildDistrictConfig({ mode: 'offline', name: 'Oak <script>USD</script>' });
    const cardA = DistrictSetup.formatTeacherRolloutCardHtml(modeA);
    expect(cardA).toContain("script-src 'none'");
    expect(cardA).toContain('Mode A');
    expect(cardA).toContain('Sealed QR');
    expect(cardA).toContain('packets-week-planner.html');
    expect(cardA).not.toContain('<script>USD</script>');

    const modeC = DistrictSetup.buildDistrictConfig({
      mode: 'oauth',
      name: 'Springfield USD',
      domain: 'springfield.k12.us',
      clientId: '1234567890-abcdef.apps.googleusercontent.com',
      origins: 'https://packets.springfield.k12.us'
    });
    expect(modeC.ok).toBe(true);
    const cardC = DistrictSetup.formatTeacherRolloutCardHtml(modeC);
    expect(cardC).toContain('classroom-import.html');
    expect(cardC).toContain('@springfield.k12.us');
    expect(cardC).toContain('https://packets.springfield.k12.us');

    // Verify browser mount button exists
    const dsDom = new JSDOM(read('packets-district-setup.html'), { url: 'https://packets.example.test/packets-district-setup.html' });
    DistrictSetup.mount(dsDom.window.document, dsDom.window);
    expect(dsDom.window.document.getElementById('ds-download-teacher-card')).toBeTruthy();

    // Verify turnkey build_district_release.cjs writes docs/TEACHER-DAY-1-QUICK-CARD.html outside site/
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'alloflow-sprint30-rel-'));
    try {
      const cfgPath = path.join(tmpDir, 'springfield.json');
      fs.writeFileSync(cfgPath, modeC.serialized, 'utf8');
      const outDir = path.join(tmpDir, 'release');
      const res = buildRelease({
        out: outDir,
        districtConfig: cfgPath,
        pages: ['packets.html', 'packets-verify.html'],
        log: () => {}
      });
      expect(res.ok).toBe(true);
      expect(fs.existsSync(res.itDocs.teacherCardPath)).toBe(true);
      expect(fs.existsSync(path.join(res.siteDir, 'TEACHER-DAY-1-QUICK-CARD.html'))).toBe(false);
      expect(fs.readFileSync(res.itDocs.teacherCardPath, 'utf8')).toContain('Springfield USD');
      expect(fs.readFileSync(res.summaryPath, 'utf8')).toContain('docs/TEACHER-DAY-1-QUICK-CARD.html');
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });
});
