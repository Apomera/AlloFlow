import { afterEach, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { TextDecoder, TextEncoder } from 'node:util';
import vm from 'node:vm';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const fractionStudio = require('../packets_fraction_teach_studio.js');
const lessonBlock = require('../packets_lesson_block.js');
const setupApi = require('../packets_district_setup.js');
const resultsReader = require('../packets_results_reader.js');

const read = (file) => readFileSync(file, 'utf8');
const openWindows = [];

afterEach(() => {
  while (openWindows.length) {
    try { openWindows.pop().close(); } catch (_) {}
  }
});

describe('Sprint 20: Fraction Comparison Studio, All-Studios Firm-Up Radar, and Google Admin Console Guide', () => {
  it('analyzes fraction strategies (<, =, >), runs Small-Group session + delayed return + 2-day firm-up, exports Add-up-results CSV, and renders zero-script SVG worksheet', async () => {
    const p1 = fractionStudio.analyzePair(1, 4, 1, 8);
    expect(p1.rel).toBe('>');
    expect(p1.strategyTag).toBe('Same numerator');

    const p2 = fractionStudio.analyzePair(2, 3, 4, 6);
    expect(p2.rel).toBe('=');
    expect(p2.strategyTag).toBe('Equivalent fractions');

    const p3 = fractionStudio.analyzePair(3, 8, 1, 2);
    expect(p3.rel).toBe('<');
    expect(p3.strategyTag).toBe('Benchmark to 1/2');

    const p4 = fractionStudio.analyzePair(5, 6, 7, 8);
    expect(p4.rel).toBe('<');
    expect(p4.strategyTag).toBe('Distance from 1 whole');

    const pairs = fractionStudio.parseFractionLines('1/4 vs 1/8\n2/3 vs 4/6\n3/8 vs 1/2');
    expect(pairs).toHaveLength(3);

    const sess = fractionStudio.createFractionSession(pairs, { learners: ['BlueFox', 'RedPanda', 'GreenOwl'] });
    expect(sess.phase()).toBe('estimate');
    expect(sess.advancePhase()).toBe('visual');
    expect(sess.advancePhase()).toBe('check');

    // Pair 1: RedPanda misses -> fix + delayed return after 2 pairs
    const r1 = sess.markGroup({ BlueFox: true, RedPanda: false, GreenOwl: true });
    expect(r1.action).toBe('fix');
    expect(r1.scheduledReturn).toBe(true);
    sess.advancePhase();

    // Pairs 2 & 3: all Got it
    sess.advancePhase(); sess.advancePhase(); sess.mark(true);
    sess.advancePhase(); sess.advancePhase(); sess.mark(true);

    // Delayed return for pair 1
    expect(sess.current().isRecheck).toBe(true);
    expect(sess.phase()).toBe('check');
    sess.mark(true);
    expect(sess.isDone()).toBe(true);

    const sum = sess.summary();
    expect(sum.firstTryRight).toHaveLength(2);
    expect(sum.recheckRight).toHaveLength(1);
    expect(sum.needFirmUp).toHaveLength(1);

    // 2-day firm-up graduation
    let store = fractionStudio.applyOutcomesToFirmUp(null, sum.outcomes, { day: '2026-12-13', moveOnDays: 2 });
    expect(fractionStudio.activeFirmUpEntries(store)).toHaveLength(1);
    store = fractionStudio.applyOutcomesToFirmUp(store, [{ entry: pairs[0], firstTryGotIt: true }], { day: '2026-12-13', moveOnDays: 2 });
    expect(fractionStudio.activeFirmUpEntries(store)).toHaveLength(1);
    store = fractionStudio.applyOutcomesToFirmUp(store, [{ entry: pairs[0], firstTryGotIt: true }], { day: '2026-12-14', moveOnDays: 2 });
    expect(fractionStudio.activeFirmUpEntries(store)).toHaveLength(0);

    // Real AlloPacketResults.read() CSV round-trip
    const csv = fractionStudio.buildFractionResultCsv(sum, { title: 'Unit 5 Fractions' });
    const parsed = await resultsReader.read(csv, { name: 'fractions-teach.csv' });
    expect(parsed.ok).toBe(true);
    expect(parsed.sessions).toHaveLength(3);
    const byCode = Object.fromEntries(parsed.sessions.map((s) => [s.learner, s]));
    expect(byCode.BlueFox.items[0].activity).toBe('manip_fraction_bars');
    expect(byCode.BlueFox.items[0].firstTry).toBe(true);
    expect(byCode.RedPanda.items[0].firstTry).toBe(false);
    expect(byCode.RedPanda.items[0].correct).toBe(true);
    expect(byCode.RedPanda.items[0].tries).toBe(2);

    // Zero-script printable SVG strip worksheet
    const sheetHtml = fractionStudio.buildFractionWorksheetHtml(pairs, { title: 'Fractions <Gr 4>', learners: 'BlueFox, RedPanda' });
    expect(sheetHtml).toContain("default-src 'none'; script-src 'none'");
    expect(sheetHtml).not.toContain('<script');
    expect(sheetHtml).toContain('Fractions &lt;Gr 4&gt;');
    expect(sheetHtml).toContain('<svg viewBox="0 0 600 84"');
  });

  it('boots packets-fraction-teach.html with strict offline CSP, #learners= pre-fill, RTL Arabic strip, dual SVG strips + 0-1 number line, and navigation links', () => {
    const html = read('packets-fraction-teach.html');
    expect(html).toContain("connect-src 'none'");
    expect(html).toContain("style-src 'self'");
    const dom = new JSDOM(html, {
      url: 'https://packets.test/packets-fraction-teach.html#learners=BlueFox%2CRedPanda',
      runScripts: 'outside-only'
    });
    const w = dom.window, d = w.document;
    openWindows.push(w);
    w.TextEncoder = TextEncoder;
    w.TextDecoder = TextDecoder;

    const ctx = dom.getInternalVMContext();
    for (const s of ['packets-page.js', 'packets_station_bilingual.js', 'packets_handoff.js', 'packets_teach_studio_core.js', 'packets_fraction_teach_studio.js']) {
      vm.runInContext(read(s), ctx, { filename: s });
    }

    expect(d.getElementById('fr-learner').value).toBe('BlueFox, RedPanda');
    expect(w.location.hash).toBe('');

    d.getElementById('fr-home-lang').value = 'ar';
    d.getElementById('fr-start').click();
    expect(d.getElementById('fr-live').hidden).toBe(false);
    expect(d.getElementById('fr-bilingual-bar').dir).toBe('rtl');
    expect(d.getElementById('fr-visual').hidden).toBe(true);
    expect(d.getElementById('fr-rel-box').textContent).toBe('?');

    // Step 2: aligned strips + 0-1 number line SVG appears
    d.getElementById('fr-next-phase').click();
    expect(d.getElementById('fr-visual').hidden).toBe(false);
    expect(d.querySelector('#fr-visual svg.fr-visual-svg')).not.toBeNull();
    expect(d.querySelectorAll('#fr-visual svg circle')).toHaveLength(2);

    // Step 3: reveal symbol '>' + 2 group chips
    d.getElementById('fr-next-phase').click();
    expect(d.querySelectorAll('#fr-group-marks .fr-student-chip')).toHaveLength(2);
    d.getElementById('fr-reveal').click();
    expect(d.getElementById('fr-rel-box').textContent).toBe('>');

    expect(read('packets-page.js')).toContain("'packets-fraction-teach.html'");
    expect(lessonBlock.STUDIO_CATALOG.fractions.href).toBe('packets-fraction-teach.html');
    expect(lessonBlock.PRESETS.some((p) => p.id === 'fractions_mastery_20')).toBe(true);
  });

  it('scans all 6 studio localStorage firm-up queues in Today’s Firm-Up Radar and builds a tailored auto firm-up block in packets-lesson-block.html', () => {
    const storeData = {
      'alloflow-math-teach-firmup/1': JSON.stringify({
        facts: {
          'mul:7:8': { status: 'firm_up', fact: { a: 7, b: 8, op: 'mul' } },
          'add:2:2': { status: 'mastered', fact: { a: 2, b: 2, op: 'add' } }
        }
      }),
      'alloflow-vocab-teach-firmup/1': JSON.stringify({
        words: {
          habitat: { status: 'firm_up', entry: { word: 'habitat' } }
        }
      }),
      'alloflow-spelling-teach-firmup/1': JSON.stringify({
        items: {
          ship: { active: true, word: 'ship' },
          done: { active: false, word: 'done' }
        }
      }),
      'alloflow-fraction-teach-firmup/1': JSON.stringify({
        items: {
          '1/4|1/8': { active: true, labelA: '1/4', labelB: '1/8' }
        }
      })
    };
    const fakeStorage = { getItem: (k) => (Object.prototype.hasOwnProperty.call(storeData, k) ? storeData[k] : null) };
    const found = lessonBlock.scanLocalFirmUpQueues(fakeStorage);
    expect(found).toHaveLength(4);
    expect(found.map((r) => r.studio)).toEqual(['spelling', 'vocab', 'math', 'fractions']);
    expect(found.find((r) => r.studio === 'math').preview).toEqual(['7 × 8']);

    const dom = new JSDOM(read('packets-lesson-block.html'), {
      url: 'https://packets.test/packets-lesson-block.html',
      runScripts: 'outside-only'
    });
    const w = dom.window, d = w.document;
    openWindows.push(w);
    Object.keys(storeData).forEach((k) => w.localStorage.setItem(k, storeData[k]));

    const ctx = dom.getInternalVMContext();
    for (const s of ['packets-page.js', 'packets_handoff.js', 'packets_lesson_block.js']) {
      vm.runInContext(read(s), ctx, { filename: s });
    }

    expect(d.getElementById('lb-firmup-radar').hidden).toBe(false);
    expect(d.getElementById('lb-radar-heading').textContent).toContain('4 waiting across 4 studios');
    expect(d.querySelectorAll('#lb-radar-list li')).toHaveLength(4);

    d.getElementById('lb-build-auto-firmup').click();
    expect(d.getElementById('lb-title').value).toContain('Auto 1-Minute Firm-Up Sprint');
    expect(d.getElementById('lb-steps').value).toContain('| spelling |');
    expect(d.getElementById('lb-steps').value).toContain('| fractions |');
  });

  it('generates Mode A/B/C Google Workspace Admin Console & Cloud Console guides in packets-district-setup.html', () => {
    const modeA = setupApi.buildDistrictConfig({ mode: 'offline', name: 'Oakridge USD' });
    expect(setupApi.formatGoogleAdminGuide(modeA)).toContain('Google Cloud Console changes needed: NONE.');

    const modeB = setupApi.buildDistrictConfig({ mode: 'apps-script', name: 'Springfield USD', domain: 'springfield.edu' });
    const gB = setupApi.formatGoogleAdminGuide(modeB);
    expect(gB).toContain('ALLOWED_DOMAIN = springfield.edu');
    expect(gB).toContain('Who has access: Anyone within springfield.edu (DOMAIN)');

    const modeC = setupApi.buildDistrictConfig({
      mode: 'oauth',
      name: 'Lincoln USD',
      domain: 'lincoln.k12.ca.us',
      clientId: '1234567890-abc123.apps.googleusercontent.com',
      origins: 'https://packets.lincoln.k12.ca.us'
    });
    const gC = setupApi.formatGoogleAdminGuide(modeC);
    expect(gC).toContain('User Type: INTERNAL');
    expect(gC).toContain('classroom.courses.readonly');
    expect(gC).toContain('classroom.rosters.readonly');
    expect(gC).toContain('Teachers Organizational Unit ONLY');

    const dom = new JSDOM(read('packets-district-setup.html'), {
      url: 'https://packets.test/packets-district-setup.html',
      runScripts: 'outside-only'
    });
    openWindows.push(dom.window);
    const ctx = dom.getInternalVMContext();
    for (const s of ['packets-page.js', 'packets_qr_crypto.js', 'packets_district_setup.js']) {
      vm.runInContext(read(s), ctx, { filename: s });
    }
    const d = dom.window.document;
    d.getElementById('ds-mode-c').checked = true;
    d.getElementById('ds-mode-c').dispatchEvent(new dom.window.Event('change'));
    expect(d.getElementById('ds-gadmin-preview').textContent).toContain('User Type: INTERNAL');
  });
});
