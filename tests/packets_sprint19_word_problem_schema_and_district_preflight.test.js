import { afterEach, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { TextDecoder, TextEncoder } from 'node:util';
import vm from 'node:vm';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const wpStudio = require('../packets_word_problem_teach_studio.js');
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

describe('Sprint 19: Math Word-Problem Schema & Bar-Model Studio, Lesson Block Math Schema Template, and District Pre-Flight + Manifest Inspector', () => {
  it('runs Small-Group schema session (total/compare/change/groups), schedules delayed return, graduates 2-day firm-up, exports Add-up-results CSV, and renders zero-script SVG worksheet', async () => {
    const entries = wpStudio.parseProblemLines([
      'total | 8 red and 6 green apples | 8 red | 6 green | Total apples | 8 + 6 = 14 | 14 apples',
      'compare | 14 pages vs 9 pages | Devon: 14 | Leo: 9 | Difference | 14 − 9 = 5 | 5 more pages',
      'groups | 4 tables with 6 kits each | 4 | 6 kits | Total kits | 4 × 6 = 24 | 24 kits'
    ].join('\n'));
    expect(entries).toHaveLength(3);
    expect(entries.map((e) => e.schema)).toEqual(['total', 'compare', 'groups']);

    const sess = wpStudio.createSchemaSession(entries, { learners: ['BlueFox', 'RedPanda', 'GreenOwl'] });
    expect(sess.phase()).toBe('read');
    expect(sess.advancePhase()).toBe('model');
    expect(sess.advancePhase()).toBe('solve');

    // Problem 1: RedPanda misses -> triggers fix + delayed return after 2 problems
    const r1 = sess.markGroup({ BlueFox: true, RedPanda: false, GreenOwl: true });
    expect(r1.action).toBe('fix');
    expect(r1.scheduledReturn).toBe(true);
    sess.advancePhase(); // problem 2

    // Problems 2 & 3: all Got it
    sess.advancePhase(); sess.advancePhase(); sess.mark(true);
    sess.advancePhase(); sess.advancePhase(); sess.mark(true);

    // Delayed return for problem 1 -> all Got it
    expect(sess.current().isRecheck).toBe(true);
    expect(sess.phase()).toBe('solve');
    sess.mark(true);
    expect(sess.isDone()).toBe(true);

    const sum = sess.summary();
    expect(sum.firstTryRight).toHaveLength(2);
    expect(sum.recheckRight).toHaveLength(1);
    expect(sum.needFirmUp).toHaveLength(1);

    // 2-distinct-day firm-up graduation
    let store = wpStudio.applyOutcomesToFirmUp(null, sum.outcomes, { day: '2026-12-13', moveOnDays: 2 });
    expect(wpStudio.activeFirmUpEntries(store)).toHaveLength(1);
    store = wpStudio.applyOutcomesToFirmUp(store, [{ entry: entries[0], firstTryGotIt: true }], { day: '2026-12-13', moveOnDays: 2 });
    expect(wpStudio.activeFirmUpEntries(store)).toHaveLength(1);
    store = wpStudio.applyOutcomesToFirmUp(store, [{ entry: entries[0], firstTryGotIt: true }], { day: '2026-12-14', moveOnDays: 2 });
    expect(wpStudio.activeFirmUpEntries(store)).toHaveLength(0);

    // Real AlloPacketResults.read() CSV round-trip
    const csv = wpStudio.buildSchemaResultCsv(sum, { title: 'Unit 4 Schemas' });
    const parsed = await resultsReader.read(csv, { name: 'word-problem-schemas.csv' });
    expect(parsed.ok).toBe(true);
    expect(parsed.sessions).toHaveLength(3);
    const byCode = Object.fromEntries(parsed.sessions.map((s) => [s.learner, s]));
    expect(byCode.BlueFox.items[0].activity).toBe('math_studio_worksheet');
    expect(byCode.BlueFox.items[0].firstTry).toBe(true);
    expect(byCode.RedPanda.items[0].firstTry).toBe(false);
    expect(byCode.RedPanda.items[0].correct).toBe(true);
    expect(byCode.RedPanda.items[0].tries).toBe(2);

    // Zero-script printable SVG bar-model worksheet
    const sheetHtml = wpStudio.buildSchemaWorksheetHtml(entries, { title: 'Schemas <Grade 3>', learners: 'BlueFox, RedPanda' });
    expect(sheetHtml).toContain("default-src 'none'; script-src 'none'");
    expect(sheetHtml).not.toContain('<script');
    expect(sheetHtml).toContain('Schemas &lt;Grade 3&gt;');
    expect(sheetHtml).toContain('<svg viewBox="0 0 600 120"');
  });

  it('boots packets-word-problem-teach.html with strict offline CSP, #learners= pre-fill, RTL Arabic strip, live pure-DOM SVG bar model, and Lesson Block / packets-page.js links', () => {
    const html = read('packets-word-problem-teach.html');
    expect(html).toContain("connect-src 'none'");
    expect(html).toContain("style-src 'self'");
    const dom = new JSDOM(html, {
      url: 'https://packets.test/packets-word-problem-teach.html#learners=BlueFox%2CRedPanda',
      runScripts: 'outside-only'
    });
    const w = dom.window, d = w.document;
    openWindows.push(w);
    w.TextEncoder = TextEncoder;
    w.TextDecoder = TextDecoder;

    const ctx = dom.getInternalVMContext();
    for (const s of ['packets-page.js', 'packets_station_bilingual.js', 'packets_handoff.js', 'packets_teach_studio_core.js', 'packets_word_problem_teach_studio.js']) {
      vm.runInContext(read(s), ctx, { filename: s });
    }

    expect(d.getElementById('wp-learner').value).toBe('BlueFox, RedPanda');
    expect(w.location.hash).toBe('');

    d.getElementById('wp-home-lang').value = 'ar';
    d.getElementById('wp-start').click();
    expect(d.getElementById('wp-live').hidden).toBe(false);
    expect(d.getElementById('wp-bilingual-bar').dir).toBe('rtl');
    expect(d.getElementById('wp-diagram').hidden).toBe(true);

    // Step 2: SVG bar model appears
    d.getElementById('wp-next-phase').click();
    expect(d.getElementById('wp-diagram').hidden).toBe(false);
    expect(d.querySelector('#wp-diagram svg.wp-diagram-svg')).not.toBeNull();

    // Step 3: Solve -> hidden solution + 2 student chips -> Reveal shows equation
    d.getElementById('wp-next-phase').click();
    expect(d.getElementById('wp-solution-box').classList.contains('wp-solution-hidden')).toBe(true);
    expect(d.querySelectorAll('#wp-group-marks .wp-student-chip')).toHaveLength(2);
    d.getElementById('wp-reveal').click();
    expect(d.getElementById('wp-solution-box').textContent).toContain('8 + 6 = 14');

    expect(read('packets-page.js')).toContain("'packets-word-problem-teach.html'");
    expect(lessonBlock.STUDIO_CATALOG.word_problem.href).toBe('packets-word-problem-teach.html');
    expect(lessonBlock.PRESETS.some((p) => p.id === 'math_schema_20')).toBe(true);
  });

  it('evaluates 5-point District Pre-Flight Scorecard and audits built packets-site-manifest.json offline in packets-district-setup.html', () => {
    const modeA = setupApi.buildDistrictConfig({ mode: 'offline', name: 'Oakridge USD' });
    const pfA = setupApi.evaluateDistrictPreflight(modeA);
    expect(pfA).toHaveLength(5);
    expect(pfA.find((c) => c.id === 'network').status).toBe('pass');
    expect(pfA.find((c) => c.id === 'network').detail).toContain('Zero external hosts');

    const modeCIncomplete = setupApi.buildDistrictConfig({ mode: 'oauth', name: 'Lincoln USD', domain: 'lincoln.edu' });
    const pfC = setupApi.evaluateDistrictPreflight(modeCIncomplete);
    expect(pfC.find((c) => c.id === 'schema').status).toBe('fail');
    expect(pfC.find((c) => c.id === 'network').status).toBe('fail');

    // Manifest audit: valid offline-only build
    const validSha = 'a'.repeat(64);
    const goodManifest = JSON.stringify({
      kind: 'alloflow-packets-site/1',
      built: '2026-12-13T17:00:00.000Z',
      bytes: 2 * 1048576,
      entries: [
        { path: 'packets.html', bytes: 10000, sha256: validSha },
        { path: 'packets-verify.html', bytes: 12000, sha256: validSha },
        { path: '_headers', bytes: 500, sha256: validSha }
      ]
    });
    const auditOk = setupApi.inspectBuiltSiteManifest(goodManifest);
    expect(auditOk.ok).toBe(true);
    expect(auditOk.pagesCount).toBe(2);
    expect(auditOk.posture).toContain('Air-Gapped Offline-Only');

    // Manifest audit: flags leaked secret file and bad SHA-256
    const badManifest = JSON.stringify({
      kind: 'alloflow-packets-site/1',
      built: '2026-12-13T17:00:00.000Z',
      bytes: 1000,
      entries: [
        { path: 'packets-drive.html', bytes: 500, sha256: 'not-a-hash' },
        { path: 'district-config.json', bytes: 500, sha256: validSha }
      ]
    });
    const auditBad = setupApi.inspectBuiltSiteManifest(badManifest);
    expect(auditBad.ok).toBe(false);
    expect(auditBad.badHashes).toBe(1);
    expect(auditBad.secretFiles).toEqual(['district-config.json']);
    expect(auditBad.hasHeaders).toBe(false);

    // JSDOM mount renders live 5-item scorecard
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
    expect(d.querySelectorAll('#ds-preflight-list .ds-pf-item')).toHaveLength(5);
    d.getElementById('ds-mode-a').checked = true;
    d.getElementById('ds-mode-a').dispatchEvent(new dom.window.Event('change'));
    expect(d.getElementById('ds-preflight-list').textContent).toContain('Air-gapped Mode A posture');
  });
});
