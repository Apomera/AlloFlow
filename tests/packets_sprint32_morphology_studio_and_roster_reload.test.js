'use strict';

import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(__dirname, '..');
const MorphStudio = require(path.join(ROOT, 'packets_morphology_teach_studio.js'));
const ResultsReader = require(path.join(ROOT, 'packets_results_reader.js'));
const DriveDeliver = require(path.join(ROOT, 'packets_drive_deliver.js'));
const StationBilingual = require(path.join(ROOT, 'packets_station_bilingual.js'));
const FamilyNote = require(path.join(ROOT, 'packets_family_note.js'));
const LessonBlock = require(path.join(ROOT, 'packets_lesson_block.js'));
const WeekPlanner = require(path.join(ROOT, 'packets_week_planner.js'));
const DistrictSetup = require(path.join(ROOT, 'packets_district_setup.js'));

function read(rel) {
  return fs.readFileSync(path.join(ROOT, rel), 'utf8');
}

describe('Sprint 32: Morphology & Multisyllabic Studio (14th Studio) & District Multi-School Roster Reload', () => {
  it('analyzes morphemes, runs small-group session with Undo + 2-day firm-up, parses CSV via AlloPacketResults, and builds auto-graded Form lines & zero-script matrix', async () => {
    const academic = MorphStudio.analyzeMorphemeLine('un + predict + able | not able to be known ahead | Mountain weather is unpredictable.');
    expect(academic.word).toBe('unpredictable');
    expect(academic.parts.map((p) => p.role)).toEqual(['prefix', 'root', 'suffix']);
    expect(academic.parts[0].meaning).toContain('not');

    const autoSplit = MorphStudio.analyzeMorphemeLine('unhelpful');
    expect(autoSplit.parts.map((p) => p.text)).toEqual(['un', 'help', 'ful']);
    expect(autoSplit.parts.map((p) => p.role)).toEqual(['prefix', 'root', 'suffix']);

    const entries = MorphStudio.parseMorphemeLines(MorphStudio.PRESETS[1].lines.join('\n'));
    expect(entries.length).toBe(6);

    const session = MorphStudio.createSession(entries, { learners: 'BlueFox, RedPanda, GreenOwl' });
    expect(session.learners).toEqual(['BlueFox', 'RedPanda', 'GreenOwl']);
    session.advancePhase();
    session.advancePhase();
    expect(session.getPhase()).toBe('read');

    // Mark first word missed by RedPanda -> schedules delayed return after 2 words
    session.mark(false, { BlueFox: true, RedPanda: false, GreenOwl: true });
    expect(session.totalPlanned()).toBe(7);
    expect(session.canUndo()).toBe(true);
    expect(session.undo()).toBe(true);
    expect(session.totalPlanned()).toBe(6);

    // Re-mark first word missed, then finish remaining
    session.mark(false, { BlueFox: true, RedPanda: false, GreenOwl: true });
    while (!session.isDone()) session.mark(true);
    const sum = session.summary();
    expect(sum.totalItems).toBe(7);

    // 2-distinct-day firm-up graduation
    let store = MorphStudio.recordFirmUpResult(null, entries[0], false, '2026-12-13');
    expect(MorphStudio.activeFirmUpEntries(store).length).toBe(1);
    store = MorphStudio.recordFirmUpResult(store, entries[0], true, '2026-12-14');
    expect(MorphStudio.activeFirmUpEntries(store).length).toBe(1);
    store = MorphStudio.recordFirmUpResult(store, entries[0], true, '2026-12-15');
    expect(MorphStudio.activeFirmUpEntries(store).length).toBe(0);

    // Real AlloPacketResults.read() CSV round-trip
    const csv = MorphStudio.buildResultsCsv(sum, { title: 'Gr 4-5 Morphemes', now: new Date(2026, 11, 13) });
    const parsed = await ResultsReader.read(csv, { name: 'morph.csv' });
    expect(parsed.ok).toBe(true);
    expect(parsed.sessions.length).toBe(3);
    expect(parsed.sessions[0].items[0].activity).toBe('syllable_blending');

    // Auto-graded Google Form lines validated via DriveDeliver
    const formLines = MorphStudio.buildMorphologyFormLines(entries);
    const formSummary = DriveDeliver.summarizeFormDraft(formLines);
    expect(formSummary.total).toBe(6);
    expect(formSummary.autoGradedCount).toBe(6);
    expect(formSummary.missingKeyLines).toEqual([]);

    // Zero-script printable matrix XSS defense
    const matrixHtml = MorphStudio.buildPrintableMatrixHtml([
      MorphStudio.analyzeMorphemeLine('re + play | <script>alert(1)</script> | Example.')
    ]);
    expect(matrixHtml).toContain("script-src 'none'");
    expect(matrixHtml).toContain('name="referrer" content="no-referrer"');
    expect(matrixHtml).not.toContain('<script>alert(1)</script>');
    expect(matrixHtml).toContain('&lt;script&gt;alert(1)&lt;/script&gt;');
  });

  it('mounts packets-morphology-teach.html with strict CSP, #learners=&words= scrubbing, RTL Arabic, V/R/A+/Board controls, and wires 14-studio Hub & 12-studio Radar', () => {
    const html = read('packets-morphology-teach.html');
    const css = read('packets-morphology-teach.css');
    // 2026-12-14 (9203fab891): the studio plays the recorded Direct Instruction lines of packets_di_audio_bank.js, which
    // holds them as data: addresses, so the rule also names media-src data: blob:. Nothing else was loosened.
    expect(html).toContain("content=\"default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; media-src data: blob:; connect-src 'none'; form-action 'none'; base-uri 'none'\"");
    expect(html).toContain('<meta name="referrer" content="no-referrer">');
    expect(html).toContain('<span id="product-name">AlloFlow Packets</span>');
    expect(html).not.toMatch(/\sstyle=/i);
    expect(css).toContain('forced-colors: active');
    expect(css).toContain(':focus-visible');
    expect(css).toContain('prefers-color-scheme: dark');

    const dom = new JSDOM(html, {
      url: 'https://packets.example.test/packets-morphology-teach.html#learners=BlueFox%2CRedPanda&words=unhelpful%2Crebuild'
    });
    dom.window.AlloPacketStationBilingual = StationBilingual;
    dom.window.AlloPacketFamilyNote = FamilyNote;
    dom.window.URL.createObjectURL = () => 'blob:morph-note';
    dom.window.URL.revokeObjectURL = () => {};
    MorphStudio.mount(dom.window.document, dom.window);

    const doc = dom.window.document;
    expect(doc.getElementById('mt-learners').value).toBe('BlueFox, RedPanda');
    expect(doc.getElementById('mt-words').value).toContain('unhelpful');
    expect(dom.window.location.hash).toBe('');

    doc.getElementById('mt-home-lang').value = 'ar';
    doc.getElementById('mt-start').click();
    expect(doc.getElementById('mt-live').hidden).toBe(false);
    expect(doc.getElementById('mt-bilingual-bar').getAttribute('dir')).toBe('rtl');
    expect(doc.querySelectorAll('.mt-tile').length).toBe(3);

    doc.getElementById('mt-toggle-scaffold').click();
    expect(doc.getElementById('mt-syllable-bar').hidden).toBe(false);
    expect(doc.querySelectorAll('.mt-tile-gloss').length).toBe(3);

    doc.getElementById('mt-reveal-btn').click();
    expect(doc.getElementById('mt-reveal-box').hidden).toBe(false);

    doc.getElementById('mt-text-size').click();
    expect(doc.body.classList.contains('mt-text-lg')).toBe(true);
    doc.getElementById('mt-board-toggle').click();
    expect(doc.body.classList.contains('mt-board-mode')).toBe(true);
    doc.dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(doc.body.classList.contains('mt-board-mode')).toBe(false);

    // Cross-app wiring checks
    const pageJs = read('packets-page.js');
    expect(pageJs.match(/packets-morphology-teach\.html/g)?.length).toBeGreaterThanOrEqual(2);

    const lbDom = new JSDOM(read('packets-lesson-block.html'), { url: 'https://packets.example.test/packets-lesson-block.html' });
    expect(lbDom.window.document.querySelectorAll('#lb-studio-hub a[data-lb-studio]').length).toBe(14);
    expect(LessonBlock.STUDIO_CATALOG.morphology.href).toBe('packets-morphology-teach.html');
    const fakeStore = new Map([
      ['alloflow-morph-teach-firmup/1', JSON.stringify({ items: { unpredictable: { word: 'unpredictable', active: true } } })]
    ]);
    const radar = LessonBlock.scanLocalFirmUpQueues({ getItem: (k) => fakeStore.get(k) || null });
    expect(radar.some((r) => r.studio === 'morphology' && r.count === 1)).toBe(true);
    expect(LessonBlock.buildStudioDirectoryHtml({}).includes('packets-morphology-teach.html')).toBe(true);

    const wkMorph = WeekPlanner.resolveCellAction('morphology', ['BlueFox'], ['unhelpful']);
    expect(wkMorph.href).toBe('packets-morphology-teach.html#learners=BlueFox&words=unhelpful');
    expect(wkMorph.firmKey).toBe('alloflow-morph-teach-firmup/1');
  });

  it('reloads existing multi-school roster JSON into District Setup, rejects secrets, and updates the live Rollout Matrix', async () => {
    const base = DistrictSetup.buildDistrictConfig({
      mode: 'oauth',
      name: 'Oakridge USD',
      domain: 'oakridge.k12.us',
      clientId: '1234567890-abcdef.apps.googleusercontent.com',
      origins: 'https://packets.oakridge.k12.us'
    });
    const built = DistrictSetup.buildMultiSchoolRoster(
      'Cedar Elementary | offline\nValley High | oauth | https://packets-hs.oakridge.k12.us',
      base
    );
    expect(built.ok).toBe(true);

    const parsed = DistrictSetup.parseExistingMultiSchoolRoster(built.serialized);
    expect(parsed.ok).toBe(true);
    expect(parsed.schoolCount).toBe(2);
    expect(parsed.linesText).toContain('Valley High | oauth | https://packets-hs.oakridge.k12.us');

    expect(DistrictSetup.parseExistingMultiSchoolRoster('{"kind":"alloflow-multi-school-roster/1","secret":"GOCSPX-leak"}').ok).toBe(false);
    expect(DistrictSetup.parseExistingMultiSchoolRoster('{"kind":"wrong"}').ok).toBe(false);

    const dsDom = new JSDOM(read('packets-district-setup.html'), { url: 'https://packets.example.test/packets-district-setup.html' });
    DistrictSetup.mount(dsDom.window.document, dsDom.window);
    const ddoc = dsDom.window.document;
    const fInput = ddoc.getElementById('ds-roster-file');
    Object.defineProperty(fInput, 'files', {
      value: [{ name: 'oakridge-schools-roster.json', text: () => Promise.resolve(built.serialized) }]
    });
    fInput.dispatchEvent(new dsDom.window.Event('change'));
    await new Promise((r) => setTimeout(r, 10));

    expect(ddoc.getElementById('ds-name').value).toBe('Oakridge USD');
    expect(ddoc.getElementById('ds-domain').value).toBe('oakridge.k12.us');
    expect(ddoc.getElementById('ds-multi-schools').value).toContain('Cedar Elementary | offline');
    const matrixItems = ddoc.querySelectorAll('#ds-multi-matrix li');
    expect(matrixItems.length).toBe(2);
    expect(matrixItems[0].className).toContain('ds-pf-pass');
    expect(matrixItems[1].className).toContain('ds-pf-pass');
    expect(ddoc.getElementById('ds-multi-status').textContent).toContain('Loaded 2 school(s)');
    expect(ddoc.getElementById('ds-copy-multi-cmd')).toBeTruthy();
  });
});
