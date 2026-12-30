import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { JSDOM } from 'jsdom';
import { createRequire } from 'node:module';
import { indexOfOrThrow } from './helpers/anchored_slice.js';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(__dirname, '..');

describe('Sprint 23 — Area Model Studio, 1-Click Drive Form Builder Handoff & District Config Diff', () => {
  it('analyzes 1x2, 2x2, and 1x3 area models, builds pure-DOM SVG boxes, runs DI + Undo + manip_area_model CSV + printable grid + 8-studio radar', () => {
    const am = require(path.join(ROOT, 'packets_area_model_teach_studio.js'));
    const lb = require(path.join(ROOT, 'packets_lesson_block.js'));

    // 2x2 area model: 24 x 18 = (20+4) x (10+8) -> 200 + 160 + 40 + 32 = 432
    const p22 = am.analyzeAreaModel(24, 18);
    expect(p22.answer).toBe(432);
    expect(p22.rows).toEqual([20, 4]);
    expect(p22.cols).toEqual([10, 8]);
    expect(p22.partials).toEqual([200, 160, 40, 32]);
    expect(p22.cells.length).toBe(4);

    // 1x3 area model: 6 x 238 = 6 x (200 + 30 + 8) = 1428
    const p13 = am.analyzeAreaModel(6, 238);
    expect(p13.answer).toBe(1428);
    expect(p13.rows).toEqual([6]);
    expect(p13.cols).toEqual([200, 30, 8]);
    expect(p13.partials).toEqual([1200, 180, 48]);

    // Rejects 1-digit x 1-digit (belongs in Math Facts) and 3x3 (>2 rows)
    expect(am.analyzeAreaModel(7, 8)).toBeNull();
    expect(am.analyzeAreaModel(123, 456)).toBeNull();

    const parsed = am.parseAreaModelLines('4 x 23\n24 x 18\n6 × 238\n24 x 18\nbad');
    expect(parsed.length).toBe(3);

    // Pure-DOM SVG Area Model (outline vs partials hidden vs revealed)
    const html = fs.readFileSync(path.join(ROOT, 'packets-area-model-teach.html'), 'utf8');
    const dom = new JSDOM(html, { url: 'https://packets.test/packets-area-model-teach.html#learners=BlueFox,RedPanda' });

    const svgOutline = am.buildAreaModelSvg(dom.window.document, p22, 'outline', { revealAnswer: false });
    expect(svgOutline.tagName.toLowerCase()).toBe('svg');
    expect(svgOutline.textContent).toContain('20 × 10 = ?');
    expect(svgOutline.textContent).not.toContain('432');

    const svgPartials = am.buildAreaModelSvg(dom.window.document, p22, 'partials', { revealAnswer: false });
    expect(svgPartials.textContent).toContain('200 + 160 + 40 + 32 = ?');
    expect(svgPartials.textContent).not.toContain('= 432');

    const svgRev = am.buildAreaModelSvg(dom.window.document, p22, 'partials', { revealAnswer: true });
    expect(svgRev.textContent).toContain('= 432');

    // Full DI session + togglePartials + Undo (Z) + Small-Group + delayed return
    const sess = am.createAreaModelSession(parsed, { learners: ['BlueFox', 'RedPanda'] });
    expect(sess.phase()).toBe('decompose');
    expect(sess.advancePhase()).toBe('box');
    expect(sess.togglePartials()).toBe(true);
    expect(sess.advancePhase()).toBe('check');

    sess.markGroup({ BlueFox: true, RedPanda: false });
    expect(sess.phase()).toBe('fix');
    expect(sess.totalTurns()).toBe(4);
    expect(sess.undo()).toBe(true);
    expect(sess.phase()).toBe('check');
    expect(sess.totalTurns()).toBe(3);

    // Complete session
    sess.markGroup({ BlueFox: true, RedPanda: false });
    sess.advancePhase();
    sess.advancePhase(); sess.advancePhase(); sess.mark(true);
    sess.advancePhase(); sess.advancePhase(); sess.mark(true);
    expect(sess.current().isRecheck).toBe(true);
    sess.mark(true);
    expect(sess.done()).toBe(true);

    const sum = sess.summary();
    expect(sum.firstTryRight.length).toBe(2);
    expect(sum.recheckRight.length).toBe(1);

    // 2-day firm-up graduation
    let store = am.applyOutcomesToFirmUp(null, sum.outcomes, { day: '2026-12-13', moveOnDays: 2 });
    expect(am.activeFirmUpEntries(store).map((e) => e.id)).toEqual(['4x23']);
    store = am.applyOutcomesToFirmUp(store, [{ entry: parsed[0], firstTryCorrect: true }], { day: '2026-12-14' });
    expect(am.activeFirmUpEntries(store).length).toBe(1);
    store = am.applyOutcomesToFirmUp(store, [{ entry: parsed[0], firstTryCorrect: true }], { day: '2026-12-15' });
    expect(am.activeFirmUpEntries(store).length).toBe(0);

    // CSV (manip_area_model) & zero-script printable worksheet
    const csv = am.buildAreaModelResultCsv(sum, { title: 'Area Model' });
    expect(csv).toContain('alloflow-packet-result/1');
    expect(csv).toContain(',manip_area_model,');
    expect(csv).toContain(',BlueFox,');
    expect(csv).toContain(',RedPanda,');

    const sheet = am.buildAreaModelWorksheetHtml(parsed, { title: 'Area Model Grid', learners: 'BlueFox, RedPanda' });
    expect(sheet).toContain("script-src 'none'");
    expect(sheet).not.toContain('<script');
    expect(sheet).toContain('24 × 18 = 432');

    // Mount verifies #learners= prefill, CSS hardening, and Lesson Block 8-studio wiring
    am.mount(dom.window.document, dom.window);
    expect(dom.window.document.getElementById('am-learner').value).toBe('BlueFox, RedPanda');
    const css = fs.readFileSync(path.join(ROOT, 'packets-area-model-teach.css'), 'utf8');
    expect(css).toContain('prefers-color-scheme: dark');
    expect(css).toContain('forced-colors: active');
    expect(css).toContain(':focus-visible');

    expect(lb.STUDIO_CATALOG.area_model.href).toBe('packets-area-model-teach.html');
    expect(lb.PRESETS.some((p) => p.id === 'area_model_20')).toBe(true);
    const fakeStore = new Map([[
      'alloflow-areamodel-teach-firmup/1',
      JSON.stringify({ kind: 'alloflow-areamodel-teach-firmup/1', items: { '24x18': { a: 24, b: 18, equation: '24 × 18', active: true } } })
    ]]);
    const radar = lb.scanLocalFirmUpQueues({ getItem: (k) => fakeStore.get(k) || null });
    expect(radar.length).toBe(1);
    expect(radar[0].studio).toBe('area_model');
    expect(radar[0].preview).toEqual(['24 × 18']);
  });

  it('hands off Google Form quiz lines via #form-title=&form-lines= from all 5 studios directly into packets-drive.html and scrubs the URL hash', () => {
    const am = require(path.join(ROOT, 'packets_area_model_teach_studio.js'));
    const pv = require(path.join(ROOT, 'packets_place_value_teach_studio.js'));
    const fr = require(path.join(ROOT, 'packets_fraction_teach_studio.js'));
    const wp = require(path.join(ROOT, 'packets_word_problem_teach_studio.js'));
    const vt = require(path.join(ROOT, 'packets_vocab_teach_studio.js'));
    const drive = require(path.join(ROOT, 'packets_drive_deliver.js'));

    // Area model authentic cross-term omission trap (24x18 -> 20*10 + 4*8 = 232!)
    const amLines = am.buildAreaModelFormLines(am.parseAreaModelLines('24 x 18\n4 x 23'));
    const amItems = drive.parseFormLines(amLines);
    expect(amItems[0].correct).toBe('432');
    expect(amItems[0].options).toContain('232');
    const amHref = am.buildDriveFormHandoffHref('Area Model Quick Check', amLines);
    expect(amHref.startsWith('packets-drive.html#form-title=')).toBe(true);

    // Vocabulary Studio meaning MC lines
    const vtLines = vt.buildVocabFormLines([
      { word: 'habitat', def: 'the natural home of a plant or animal' },
      { word: 'migrate', def: 'to travel from one place to another with the seasons' },
      { word: 'adapt', def: 'to change in a way that helps survive' }
    ]);
    const vtItems = drive.parseFormLines(vtLines);
    expect(vtItems.length).toBe(3);
    expect(vtItems[0].type).toBe('mc');
    expect(vtItems[0].correct).toBe('the natural home of a plant or animal');
    expect(vtItems[0].options.length).toBe(3);

    // Place Value, Fraction, and Word-Problem handoff href helpers
    expect(pv.buildDriveFormHandoffHref('PV Quiz', pv.buildPlaceValueFormLines(pv.parsePlaceValueLines('27 + 15')))).toContain('packets-drive.html#form-title=');
    expect(fr.buildDriveFormHandoffHref('FR Quiz', fr.buildFractionFormLines(fr.parseFractionLines('1/4 vs 1/8')))).toContain('packets-drive.html#form-title=');
    expect(wp.buildDriveFormHandoffHref('WP Quiz', wp.buildSchemaFormLines(wp.PRESETS[0].entries.slice(0, 2)))).toContain('packets-drive.html#form-title=');

    // Mount packets-drive.html with the generated hash and confirm auto-population + hash scrub + connect nudge
    const driveHtml = fs.readFileSync(path.join(ROOT, 'packets-drive.html'), 'utf8');
    const hashPart = amHref.slice(indexOfOrThrow(amHref, '#'));
    const dom = new JSDOM(driveHtml, { url: 'https://packets.test/packets-drive.html' + hashPart });
    drive.mount(dom.window.document, dom.window);

    expect(dom.window.location.hash).toBe('');
    expect(dom.window.document.getElementById('drive-form-section').hidden).toBe(false);
    expect(dom.window.document.getElementById('form-title').value).toBe('Area Model Quick Check');
    expect(dom.window.document.getElementById('form-items').value).toContain('*432');
    expect(dom.window.document.getElementById('drive-form-status').textContent).toContain('Loaded 2 auto-graded quiz question(s)');

    // Pressing Create Google Form before connecting gives a clear status message instead of silent no-op
    dom.window.document.getElementById('drive-send-form').click();
    expect(dom.window.document.getElementById('drive-form-status').textContent).toContain('Connect your Class Mailbox');
  });

  it('computes live District Config change diffs and renders before->after migration notices in packets-district-setup.html', () => {
    const ds = require(path.join(ROOT, 'packets_district_setup.js'));

    const baseFields = {
      mode: 'offline',
      name: 'Oakridge USD',
      domain: '',
      clientId: '',
      origins: '',
      allowedAccountIds: '',
      rtiPublicKey: ''
    };

    const same = ds.diffDistrictConfigs(baseFields, Object.assign({}, baseFields));
    expect(same.changed).toBe(false);
    expect(same.count).toBe(0);

    const upgraded = ds.diffDistrictConfigs(baseFields, {
      mode: 'oauth',
      name: 'Oakridge USD',
      domain: 'oakridge.k12.ca.us',
      clientId: '1234567890-abc.apps.googleusercontent.com',
      origins: 'https://packets.oakridge.k12.ca.us',
      allowedAccountIds: '',
      rtiPublicKey: 'AFPK1.ABCDEFGHIJKLMNOPQRSTUVWXYZ1234567890'
    });
    expect(upgraded.changed).toBe(true);
    expect(upgraded.count).toBe(5);
    expect(upgraded.requiresRebuild).toBe(true);
    expect(upgraded.summary).toContain('build_district_release.cjs');
    const keyChange = upgraded.changes.find((c) => c.field === 'rtiPublicKey');
    expect(keyChange.after).toContain('AFPK1.');
    expect(keyChange.after).toContain('…');

    // Verify HTML/CSS wiring
    const html = fs.readFileSync(path.join(ROOT, 'packets-district-setup.html'), 'utf8');
    const css = fs.readFileSync(path.join(ROOT, 'packets-district-setup.css'), 'utf8');
    expect(html).toContain('id="ds-diff-box"');
    expect(html).toContain('id="ds-diff-list"');
    expect(css).toContain('.ds-diff-box');
    expect(css).toContain('forced-colors: active');
  });
});
