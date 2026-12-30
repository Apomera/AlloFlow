import { afterEach, describe, expect, it } from 'vitest';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { createRequire } from 'node:module';
import { TextDecoder, TextEncoder } from 'node:util';
import vm from 'node:vm';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const spellingStudio = require('../packets_spelling_teach_studio.js');
const resultsReader = require('../packets_results_reader.js');
const districtRelease = require('../dev-tools/build_district_release.cjs');
const setupApi = require('../packets_district_setup.js');

const read = (file) => readFileSync(file, 'utf8');
const openWindows = [];
const tempDirs = [];

afterEach(() => {
  while (openWindows.length) {
    try { openWindows.pop().close(); } catch (_) {}
  }
  while (tempDirs.length) {
    try { rmSync(tempDirs.pop(), { recursive: true, force: true }); } catch (_) {}
  }
});

describe('Sprint 15: Spelling & Sound-Box Dictation Studio, Fluency->Vocab/Spelling Handoffs, and Release IT Bundle', () => {
  it('auto-splits digraphs/VCe/vowel-teams, runs Small-Group dictation + delayed return + 2-day firm-up, exports Add-up-results CSV, and renders zero-script Elkonin sheet', async () => {
    expect(spellingStudio.autoSplitSoundBoxes('ship')).toEqual(['sh', 'i', 'p']);
    expect(spellingStudio.autoSplitSoundBoxes('shine')).toEqual(['sh', 'i_e', 'n']);
    expect(spellingStudio.autoSplitSoundBoxes('train')).toEqual(['t', 'r', 'ai', 'n']);

    const entries = spellingStudio.parseSpellingLines([
      'ship | sh-i-p | The big ship sailed.',
      'train | t-r-ai-n | The train arrived on time.',
      'shark | sh-ar-k | A shark swam past.'
    ].join('\n'));
    expect(entries).toHaveLength(3);

    const sess = spellingStudio.createSpellingSession(entries, { learners: ['BlueFox', 'RedPanda', 'GreenOwl'] });
    expect(sess.phase()).toBe('tap');
    expect(sess.tapBox()).toBe(1);
    expect(sess.tapBox()).toBe(2);
    expect(sess.advancePhase()).toBe('write');
    expect(sess.revealed()).toBe(false);
    expect(sess.reveal()).toBe(true);
    expect(sess.phase()).toBe('check');

    // RedPanda misses ship -> fix + delayed return scheduled after 2 words
    const r1 = sess.markGroup({ BlueFox: true, RedPanda: false, GreenOwl: true });
    expect(r1.action).toBe('fix');
    expect(r1.scheduledReturn).toBe(true);
    sess.advancePhase(); // train

    // train & shark: all Got it
    sess.advancePhase(); sess.reveal(); sess.mark(true);
    sess.advancePhase(); sess.reveal(); sess.mark(true);

    // Delayed return for ship -> starts at write phase
    expect(sess.current().entry.word).toBe('ship');
    expect(sess.current().isRecheck).toBe(true);
    expect(sess.phase()).toBe('write');
    sess.reveal();
    sess.mark(true);
    expect(sess.isDone()).toBe(true);

    const sum = sess.summary();
    expect(sum.firstTryRight).toHaveLength(2);
    expect(sum.recheckRight).toHaveLength(1);
    expect(sum.needFirmUp.map((o) => o.word)).toEqual(['ship']);

    // 2-distinct-day firm-up graduation
    let store = spellingStudio.applyOutcomesToFirmUp(null, sum.outcomes, { day: '2026-12-13', moveOnDays: 2 });
    expect(spellingStudio.activeFirmUpEntries(store).map((e) => e.word)).toEqual(['ship']);
    store = spellingStudio.applyOutcomesToFirmUp(store, [{ entry: entries[0], firstTryGotIt: true }], { day: '2026-12-13', moveOnDays: 2 });
    expect(spellingStudio.activeFirmUpEntries(store)).toHaveLength(1);
    store = spellingStudio.applyOutcomesToFirmUp(store, [{ entry: entries[0], firstTryGotIt: true }], { day: '2026-12-14', moveOnDays: 2 });
    expect(spellingStudio.activeFirmUpEntries(store)).toHaveLength(0);

    // Standard CSV round-trip through real AlloPacketResults.read()
    const csv = spellingStudio.buildSpellingResultCsv(sum, { title: 'Digraphs Dictation' });
    const parsed = await resultsReader.read(csv, { name: 'spelling-dictation.csv' });
    expect(parsed.ok).toBe(true);
    expect(parsed.sessions).toHaveLength(3);
    const byCode = Object.fromEntries(parsed.sessions.map((s) => [s.learner, s]));
    expect(byCode.BlueFox.items[0].activity).toBe('spelling_bee');
    expect(byCode.BlueFox.items[0].firstTry).toBe(true);
    const rpShip = byCode.RedPanda.items.find((i) => i.word === 'ship');
    expect(rpShip.firstTry).toBe(false);
    expect(rpShip.correct).toBe(true);
    expect(rpShip.tries).toBe(2);

    // Zero-script printable Elkonin sheet
    const sheetHtml = spellingStudio.buildElkoninSheetHtml(entries, { title: 'Unit 4 <Spelling>', learners: 'BlueFox, RedPanda' });
    expect(sheetHtml).toContain("default-src 'none'; script-src 'none'");
    expect(sheetHtml).not.toContain('<script');
    expect(sheetHtml).toContain('Unit 4 &lt;Spelling&gt;');
    expect(sheetHtml).toContain('sh · i · p');
  });

  it('boots packets-spelling-teach.html with strict offline CSP, RTL Arabic prompt strip, hidden spelling during Write, and packets-page.js links', () => {
    const html = read('packets-spelling-teach.html');
    expect(html).toContain("connect-src 'none'");
    expect(html).toContain("style-src 'self'");
    const dom = new JSDOM(html, { url: 'https://packets.test/packets-spelling-teach.html', runScripts: 'outside-only' });
    const w = dom.window, d = w.document;
    openWindows.push(w);
    w.TextEncoder = TextEncoder;
    w.TextDecoder = TextDecoder;

    const ctx = dom.getInternalVMContext();
    for (const s of ['packets-page.js', 'packets_station_bilingual.js', 'packets_handoff.js', 'packets_teach_studio_core.js', 'packets_spelling_teach_studio.js']) {
      vm.runInContext(read(s), ctx, { filename: s });
    }

    d.getElementById('st-learner').value = 'BlueFox, RedPanda';
    d.getElementById('st-home-lang').value = 'ar';
    d.getElementById('st-start').click();

    expect(d.getElementById('st-live').hidden).toBe(false);
    expect(d.getElementById('st-bilingual-bar').dir).toBe('rtl');
    expect(d.getElementById('st-word-reveal').hidden).toBe(true);
    expect(d.querySelectorAll('#st-boxes .st-box')).toHaveLength(3); // sh-i-p

    // Tap first sound box -> moves to Write with spelling still hidden
    d.getElementById('st-tap-next-box').click();
    expect(d.querySelectorAll('#st-boxes .st-box')[0].classList.contains('st-box-tapped')).toBe(true);
    d.getElementById('st-next-phase').click(); // write
    expect(d.getElementById('st-word-reveal').hidden).toBe(true);

    // Reveal -> Check shows word, boxes, and 2 student chips
    d.getElementById('st-reveal').click();
    expect(d.getElementById('st-word-reveal').hidden).toBe(false);
    expect(d.getElementById('st-word-reveal').textContent).toBe('ship');
    const chips = d.querySelectorAll('#st-group-marks .st-student-chip');
    expect(chips).toHaveLength(2);
    chips[1].click();
    d.getElementById('st-save-group-turn').click();
    expect(d.getElementById('st-correction').hidden).toBe(false);

    expect(read('packets-page.js')).toContain("'packets-spelling-teach.html'");
  });

  it('wires Fluency Studio flagged words directly into Vocabulary Studio and Spelling Studio via #words= and scrubs the URL hash', () => {
    // 1. Run Fluency Studio and flag tricky word
    const fDom = new JSDOM(read('packets-fluency-teach.html'), {
      url: 'https://packets.test/packets-fluency-teach.html',
      runScripts: 'outside-only'
    });
    openWindows.push(fDom.window);
    const fCtx = fDom.getInternalVMContext();
    for (const s of ['packets-page.js', 'packets_station_bilingual.js', 'packets_handoff.js', 'packets_teach_studio_core.js', 'packets_fluency_teach_studio.js']) {
      vm.runInContext(read(s), fCtx, { filename: s });
    }
    const fd = fDom.window.document;
    fd.getElementById('ft-start').click();
    fd.getElementById('ft-preview-next').click(); // Echo
    const firstWordBtn = fd.querySelectorAll('#ft-sentence-box .ft-word-btn')[4]; // "narrow"
    firstWordBtn.click();
    fd.getElementById('ft-finish-early').click();

    const vocabHref = fd.getElementById('ft-teach-vocab').getAttribute('href');
    const spellHref = fd.getElementById('ft-teach-spelling').getAttribute('href');
    expect(vocabHref).toMatch(/^packets-vocab-teach\.html#words=.*narrow/);
    expect(spellHref).toMatch(/^packets-spelling-teach\.html#words=.*narrow/);

    // 2. Open Vocabulary Studio with #words=marsh,ripple,glide (and dirty XSS chars)
    const vDom = new JSDOM(read('packets-vocab-teach.html'), {
      url: 'https://packets.test/packets-vocab-teach.html#words=marsh,ripple,<script>glide',
      runScripts: 'outside-only'
    });
    openWindows.push(vDom.window);
    const vCtx = vDom.getInternalVMContext();
    for (const s of ['packets-page.js', 'packets_vocab_bank_en.js', 'packets_station_bilingual.js', 'packets_handoff.js', 'packets_teach_studio_core.js', 'packets_vocab_teach_studio.js']) {
      vm.runInContext(read(s), vCtx, { filename: s });
    }
    expect(vDom.window.document.getElementById('vt-words').value).toContain('marsh\nripple');
    expect(vDom.window.document.getElementById('vt-words').value).not.toContain('<script>');
    expect(vDom.window.location.hash).toBe('');

    // 3. Open Spelling Studio with #words=marsh,shine
    const sDom = new JSDOM(read('packets-spelling-teach.html'), {
      url: 'https://packets.test/packets-spelling-teach.html#words=marsh,shine',
      runScripts: 'outside-only'
    });
    openWindows.push(sDom.window);
    const sCtx = sDom.getInternalVMContext();
    for (const s of ['packets-page.js', 'packets_station_bilingual.js', 'packets_handoff.js', 'packets_teach_studio_core.js', 'packets_spelling_teach_studio.js']) {
      vm.runInContext(read(s), sCtx, { filename: s });
    }
    const stVal = sDom.window.document.getElementById('st-words').value;
    expect(stVal).toContain('marsh | m-ar-sh');
    expect(stVal).toContain('shine | sh-i_e-n');
    expect(sDom.window.location.hash).toBe('');
  });

  it('auto-generates IT Security Brief, Allowlist Checklist, Approval Email, and Manifest SHA-256 outside site/ in build_district_release.cjs', () => {
    const tmp = mkdtempSync(path.join(tmpdir(), 'alloflow-sprint15-rel-'));
    tempDirs.push(tmp);
    const cfgPath = path.join(tmp, 'springfield-config.json');
    const builtCfg = setupApi.buildDistrictConfig({
      mode: 'apps-script',
      name: 'Springfield USD',
      domain: 'springfield.edu'
    });
    writeFileSync(cfgPath, builtCfg.serialized, 'utf8');

    const relOut = path.join(tmp, 'release');
    const res = districtRelease.buildRelease({
      out: relOut,
      districtConfig: cfgPath,
      pages: ['packets.html', 'packets-verify.html', 'packets-about.html', 'packets-class.html', 'packets-drive.html'],
      log: () => {}
    });
    expect(res.ok).toBe(true);
    expect(res.manifestSha256).toMatch(/^[a-f0-9]{64}$/);
    expect(existsSync(res.itDocs.briefPath)).toBe(true);
    expect(existsSync(res.itDocs.checklistPath)).toBe(true);
    expect(existsSync(res.itDocs.emailPath)).toBe(true);

    const briefHtml = readFileSync(res.itDocs.briefPath, 'utf8');
    expect(briefHtml).toContain("script-src 'none'");
    expect(briefHtml).toContain('Springfield USD');
    expect(briefHtml).toContain('springfield.edu');

    const emailTxt = readFileSync(res.itDocs.emailPath, 'utf8');
    expect(emailTxt).toContain('/a/macros/springfield.edu/s/.../exec');
    expect(emailTxt).not.toMatch(/AFSK1|GOCSPX/);

    const summaryTxt = readFileSync(res.summaryPath, 'utf8');
    expect(summaryTxt).toContain('Manifest SHA256: ' + res.manifestSha256);
    expect(summaryTxt).toContain('docs/IT-Security-Review-Brief.html');

    // Companion docs MUST NOT be inside site/ web root
    expect(existsSync(path.join(res.siteDir, 'IT-Security-Review-Brief.html'))).toBe(false);
    expect(existsSync(path.join(res.siteDir, 'docs'))).toBe(false);
  }, 120000);
});
