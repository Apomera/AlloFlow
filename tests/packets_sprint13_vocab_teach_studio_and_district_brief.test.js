import { afterEach, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { TextDecoder, TextEncoder } from 'node:util';
import vm from 'node:vm';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const vocabStudio = require('../packets_vocab_teach_studio.js');
const setupApi = require('../packets_district_setup.js');
const resultsReader = require('../packets_results_reader.js');

const read = (file) => readFileSync(file, 'utf8');
const openWindows = [];
afterEach(() => {
  while (openWindows.length) {
    try { openWindows.pop().close(); } catch (_) {}
  }
});

describe('Sprint 13: On-Screen Vocabulary Direct Instruction Studio (packets-vocab-teach)', () => {
  it('runs 3-student Small-Group scoring, schedules delayed return after 2 words, graduates firm-up on 2 distinct days, and exports standard CSV readable by Add up results', async () => {
    const entries = vocabStudio.parseVocabLines([
      'habitat | natural home of a plant or animal | A pond is a habitat for frogs.',
      'adapt | change to live in a new place | Desert plants adapt by storing water.',
      'observe | watch details carefully | We observe seeds each morning.'
    ].join('\n'));
    expect(entries).toHaveLength(3);

    const sess = vocabStudio.createVocabSession(entries, { learners: ['BlueFox', 'RedPanda', 'GreenOwl'] });
    expect(sess.current().entry.word).toBe('habitat');
    expect(sess.advancePhase()).toBe('together');
    expect(sess.advancePhase()).toBe('ask');

    // Word 1 (habitat): RedPanda misses -> triggers fix cue + delayed return after 2 words!
    const r1 = sess.markGroup({ BlueFox: true, RedPanda: false, GreenOwl: true });
    expect(r1.action).toBe('fix');
    expect(r1.scheduledReturn).toBe(true);
    sess.advancePhase(); // leave fix -> adapt

    // Word 2 (adapt) and Word 3 (observe): all Got it
    sess.advancePhase(); sess.advancePhase();
    sess.markGroup({ BlueFox: true, RedPanda: true, GreenOwl: true });
    sess.advancePhase(); sess.advancePhase();
    sess.markGroup({ BlueFox: true, RedPanda: true, GreenOwl: true });

    // Delayed return for habitat -> all Got it!
    expect(sess.current().entry.word).toBe('habitat');
    expect(sess.current().isRecheck).toBe(true);
    sess.markGroup({ BlueFox: true, RedPanda: true, GreenOwl: true });
    expect(sess.isDone()).toBe(true);

    const sum = sess.summary();
    expect(sum.firstTryRight).toHaveLength(2);
    expect(sum.recheckRight).toHaveLength(1);
    expect(sum.needFirmUp.map((o) => o.word)).toEqual(['habitat']);

    // 2-distinct-day firm-up graduation
    let store = vocabStudio.applyOutcomesToFirmUp(null, sum.outcomes, { day: '2026-12-13', moveOnDays: 2 });
    expect(vocabStudio.activeFirmUpEntries(store).map((e) => e.word)).toEqual(['habitat']);
    store = vocabStudio.applyOutcomesToFirmUp(store, [{ entry: entries[0], firstTryGotIt: true }], { day: '2026-12-13', moveOnDays: 2 });
    expect(vocabStudio.activeFirmUpEntries(store)).toHaveLength(1);
    store = vocabStudio.applyOutcomesToFirmUp(store, [{ entry: entries[0], firstTryGotIt: true }], { day: '2026-12-14', moveOnDays: 2 });
    expect(vocabStudio.activeFirmUpEntries(store)).toHaveLength(0);

    // Real AlloPacketResults.read() round-trip -> 3 distinct student sessions!
    const csv = vocabStudio.buildVocabResultCsv(sum, { title: 'Science Habitats' });
    const parsed = await resultsReader.read(csv, { name: 'vocab-teach.csv' });
    expect(parsed.ok).toBe(true);
    expect(parsed.sessions).toHaveLength(3);
    const byCode = Object.fromEntries(parsed.sessions.map((s) => [s.learner, s]));
    expect(byCode.BlueFox.items.find((i) => i.word === 'habitat').firstTry).toBe(true);
    const rp = byCode.RedPanda.items.find((i) => i.word === 'habitat');
    expect(rp.firstTry).toBe(false);
    expect(rp.correct).toBe(true);
    expect(rp.tries).toBe(2);

    // Printable zero-script teacher desk script
    const scriptHtml = vocabStudio.buildVocabScriptHtml(entries, { title: 'Unit 2 <Vocab>', learners: ['BlueFox', 'RedPanda'] });
    expect(scriptHtml).toContain("default-src 'none'; script-src 'none'");
    expect(scriptHtml).not.toContain('<script');
    expect(scriptHtml).toContain('<th>BlueFox</th><th>RedPanda</th>');
    expect(scriptHtml).toContain('Unit 2 &lt;Vocab&gt;');
  });

  it('boots packets-vocab-teach.html with strict CSP, renders RTL Arabic prompt strip + group chips, and exposes link in packets-page.js #reading-together', () => {
    const html = read('packets-vocab-teach.html');
    expect(html).toContain("connect-src 'self'");
    expect(html).toContain("style-src 'self'");
    const dom = new JSDOM(html, { url: 'https://packets.test/packets-vocab-teach.html', runScripts: 'outside-only' });
    const w = dom.window, d = w.document;
    openWindows.push(w);
    w.TextEncoder = TextEncoder;
    w.TextDecoder = TextDecoder;

    const ctx = dom.getInternalVMContext();
    for (const s of ['packets-page.js', 'packets_vocab_bank_en.js', 'packets_station_bilingual.js', 'packets_handoff.js', 'packets_teach_studio_core.js', 'packets_vocab_teach_studio.js']) {
      vm.runInContext(read(s), ctx, { filename: s });
    }

    d.getElementById('vt-learner').value = 'BlueFox, RedPanda';
    d.getElementById('vt-home-lang').value = 'ar';
    d.getElementById('vt-start').click();

    expect(d.getElementById('vt-live').hidden).toBe(false);
    expect(d.getElementById('vt-bilingual-bar').hidden).toBe(false);
    expect(d.getElementById('vt-bilingual-bar').dir).toBe('rtl');
    expect(d.getElementById('vt-word').textContent).toBe('habitat');

    d.getElementById('vt-next-phase').click(); // together
    d.getElementById('vt-next-phase').click(); // ask
    expect(d.getElementById('vt-meaning-box').classList.contains('vt-meaning-hidden')).toBe(true);
    const chips = d.querySelectorAll('#vt-group-marks .vt-student-chip');
    expect(chips).toHaveLength(2);
    chips[1].click();
    d.getElementById('vt-save-group-turn').click();
    expect(d.getElementById('vt-correction').hidden).toBe(false);

    expect(read('packets-page.js')).toContain("'packets-vocab-teach.html'");
  });
});

describe('Sprint 13: District Setup Wizard Config Round-Trip & Printable 1-Page IT Security Brief', () => {
  it('parses existing district-config.json safely, refuses files with secrets, and builds a zero-script printable IT Security Review Brief', () => {
    const built = setupApi.buildDistrictConfig({
      mode: 'oauth',
      name: 'Cedar Creek <USD>',
      domain: 'cedarcreek.k12.us',
      clientId: '777888-cc.apps.googleusercontent.com',
      origins: 'https://packets.cedarcreek.k12.us'
    });
    expect(built.ok).toBe(true);

    const parsed = setupApi.parseExistingDistrictConfig(built.serialized);
    expect(parsed.ok).toBe(true);
    expect(parsed.fields.mode).toBe('oauth');
    expect(parsed.fields.domain).toBe('cedarcreek.k12.us');
    expect(parsed.fields.clientId).toBe('777888-cc.apps.googleusercontent.com');

    // Refuse leaked secret material on import
    const leaked = setupApi.parseExistingDistrictConfig('{"kind":"alloflow-district-config/1","rtiDistrictPublicKey":"AFSK1.SuperSecretKey123456"}');
    expect(leaked.ok).toBe(false);
    expect(leaked.error).toContain('Refused file');

    // Printable 1-page IT Security Review Brief
    const briefHtml = setupApi.formatItSecurityBriefHtml(built);
    expect(briefHtml).toContain("default-src 'none'; script-src 'none'");
    expect(briefHtml).not.toContain('<script');
    expect(briefHtml).toContain('Cedar Creek &lt;USD&gt;');
    expect(briefHtml).toContain('cedarcreek.k12.us');
    expect(briefHtml).toContain('classroom.courses.readonly');
    expect(briefHtml).toContain('build_district_release.cjs');
    expect(read('packets-district-setup.html')).toContain('id="ds-load-config"');
    expect(read('packets-district-setup.html')).toContain('id="ds-download-brief"');
  });
});
