import { afterEach, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { TextDecoder, TextEncoder } from 'node:util';
import vm from 'node:vm';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const fluencyStudio = require('../packets_fluency_teach_studio.js');
const vocabStudio = require('../packets_vocab_teach_studio.js');
const vocabBuilder = require('../packet_vocab_builder.js');
require('../word_sounds_take_home_loader.js');
const takeHomeLoader = globalThis.AlloWordSoundsTakeHome;
const stationBilingual = require('../packets_station_bilingual.js');
const verifyCore = require('../packets_verify_core.js');
const setupApi = require('../packets_district_setup.js');
const resultsReader = require('../packets_results_reader.js');

const read = (file) => readFileSync(file, 'utf8');
const openWindows = [];
afterEach(() => {
  while (openWindows.length) {
    try { openWindows.pop().close(); } catch (_) {}
  }
});

describe('Sprint 14: Fluency & Echo-Reading Studio, 1-Click Vocab Practice Build, and IT Approval Email', () => {
  it('computes WCPM/accuracy/prosody, exports multi-student Fluency CSV readable by Add up results, and generates zero-script Desk Sheet', async () => {
    const parsed = fluencyStudio.splitPassage('Sam walked to the wide pond. A green frog sat on a stone. Two white ducks watched the frog glide away.');
    expect(parsed.sentences).toHaveLength(3);
    expect(parsed.wordCount).toBe(21);
    expect(parsed.sentences[0].cumulativeWords).toBe(6);
    expect(parsed.sentences[2].cumulativeWords).toBe(21);

    // 20 words read in 30 seconds with 1 error inside range and 1 error past cutoff -> 19 correct -> 38 WCPM, 95% accuracy
    const metrics = fluencyStudio.computeFluencyMetrics({
      totalWords: 21,
      lastWordIndex: 19,
      errorIndices: [4, 20],
      elapsedSec: 30,
      prosody: { phrasing: true, punctuation: true, expression: false }
    });
    expect(metrics.wordsRead).toBe(20);
    expect(metrics.errors).toBe(1);
    expect(metrics.wordsCorrect).toBe(19);
    expect(metrics.wcpm).toBe(38);
    expect(metrics.accuracyPct).toBe(95);
    expect(metrics.prosodyScore).toBe(2);

    const csv = fluencyStudio.buildFluencyResultCsv({
      title: 'Sam at the Pond',
      learners: ['BlueFox', 'RedPanda'],
      metrics,
      gistByLearner: { BlueFox: true, RedPanda: false },
      flaggedWords: ['glide', 'marsh']
    });
    const out = await resultsReader.read(csv, { name: 'fluency-teach.csv' });
    expect(out.ok).toBe(true);
    expect(out.sessions).toHaveLength(2);
    const byCode = Object.fromEntries(out.sessions.map((s) => [s.learner, s]));
    expect(byCode.BlueFox.items).toHaveLength(4);
    expect(byCode.BlueFox.items[0].activity).toBe('read_along');
    expect(byCode.BlueFox.items[0].correct).toBe(true);
    expect(byCode.BlueFox.items[1].correct).toBe(true); // gist Got it
    expect(byCode.RedPanda.items[1].correct).toBe(false); // gist Not yet
    expect(byCode.RedPanda.items[2].word).toBe('glide');
    expect(byCode.RedPanda.items[2].correct).toBe(false);

    const sheetHtml = fluencyStudio.buildFluencyDeskSheetHtml(
      parsed,
      fluencyStudio.parsePreviewWords('marsh | soft wet land near water'),
      { title: 'Pond <Echo> Sheet', learners: 'BlueFox, RedPanda' }
    );
    expect(sheetHtml).toContain("default-src 'none'; script-src 'none'");
    expect(sheetHtml).not.toContain('<script');
    expect(sheetHtml).toContain('Pond &lt;Echo&gt; Sheet');
    expect(sheetHtml).toContain('soft wet land near water');
    expect(sheetHtml).toContain('<td class="cum">21</td>');
  });

  it('boots packets-fluency-teach.html with strict offline CSP, RTL Arabic prompt strip, live Echo flagging, Timed WCPM, Small-Group gist chips, and packets-page.js link', () => {
    const html = read('packets-fluency-teach.html');
    expect(html).toContain("connect-src 'none'");
    expect(html).toContain("style-src 'self'");
    const dom = new JSDOM(html, { url: 'https://packets.test/packets-fluency-teach.html', runScripts: 'outside-only' });
    const w = dom.window, d = w.document;
    openWindows.push(w);
    w.TextEncoder = TextEncoder;
    w.TextDecoder = TextDecoder;

    const ctx = dom.getInternalVMContext();
    for (const s of ['packets-page.js', 'packets_station_bilingual.js', 'packets_handoff.js', 'packets_teach_studio_core.js', 'packets_fluency_teach_studio.js']) {
      vm.runInContext(read(s), ctx, { filename: s });
    }

    d.getElementById('ft-learner').value = 'BlueFox, RedPanda';
    d.getElementById('ft-home-lang').value = 'ar';
    d.getElementById('ft-start').click();

    // Starts at Preview stage because preset has preview words
    expect(d.getElementById('ft-live').hidden).toBe(false);
    expect(d.getElementById('ft-stage-preview').hidden).toBe(false);
    expect(d.getElementById('ft-bilingual-bar').dir).toBe('rtl');
    expect(d.getElementById('ft-bilingual-bar').hidden).toBe(false);

    // Move to Echo Read and flag a tricky word
    d.getElementById('ft-preview-next').click();
    expect(d.getElementById('ft-stage-echo').hidden).toBe(false);
    const echoWords = d.querySelectorAll('#ft-sentence-box .ft-word-btn');
    expect(echoWords.length).toBeGreaterThan(3);
    echoWords[2].click();
    expect(d.getElementById('ft-echo-flagged').hidden).toBe(false);

    // Jump to Timed Read, mark a miscue, check prosody box
    d.getElementById('ft-echo-to-timed').click();
    expect(d.getElementById('ft-stage-timed').hidden).toBe(false);
    d.querySelectorAll('#ft-passage-box .ft-word-btn')[0].click();
    expect(d.querySelectorAll('#ft-passage-box .ft-word-btn')[0].classList.contains('ft-word-error')).toBe(true);
    d.getElementById('ft-pro-phrasing').checked = true;
    d.getElementById('ft-pro-phrasing').dispatchEvent(new w.Event('change'));
    expect(d.getElementById('ft-metrics').textContent).toContain('1 / 3');

    // Move to Gist & Look-Back with 2 student chips
    d.getElementById('ft-timed-next').click();
    expect(d.getElementById('ft-stage-gist').hidden).toBe(false);
    const chips = d.querySelectorAll('#ft-group-marks .ft-student-chip');
    expect(chips).toHaveLength(2);
    chips[1].click(); // RedPanda Not yet
    d.getElementById('ft-gist-save-group').click();

    // Finish summary displays metrics & flagged words
    expect(d.getElementById('ft-done').hidden).toBe(false);
    expect(d.getElementById('ft-done-lead').textContent).toContain('gist 1/2');
    expect(d.getElementById('ft-done-flagged-box').hidden).toBe(false);

    expect(read('packets-page.js')).toContain("'packets-fluency-teach.html'");
  });

  it('builds a verified offline Vocabulary Practice HTML file from taught words and hands it to Google Drive in packets-vocab-teach.html', async () => {
    const tooFew = vocabStudio.buildOfflineVocabPractice(vocabStudio.PRESETS[0].entries.slice(0, 3), {
      vocabBuilder, loader: takeHomeLoader
    });
    expect(tooFew.ok).toBe(false);
    expect(tooFew.error).toContain('at least 4');

    const built = vocabStudio.buildOfflineVocabPractice(vocabStudio.PRESETS[0].entries, {
      vocabBuilder,
      loader: takeHomeLoader,
      title: 'Habitats Practice',
      learner: 'BlueFox',
      homeLanguage: 'es',
      stationBilingual
    });
    expect(built.ok).toBe(true);
    expect(built.wordCount).toBe(5);
    expect(built.types).toEqual(['meaning', 'word', 'blank']);
    expect(built.sha256).toMatch(/^[a-f0-9]{64}$/);
    expect(built.html).toContain('id="packet-manifest"');
    const parts = verifyCore.readParts(built.html);
    expect(parts.manifest.vocab.mode).toBe('practice');
    expect(parts.manifest.vocab.repeatMissed).toBe(true);
    expect(parts.manifest.vocab.teachMissed).not.toBe(false);
    expect(parts.manifest.vocab.previewWords).toBe(true);
    expect(parts.lesson.teachWords.rows).toHaveLength(5);
    expect(parts.manifest.learner).toBe('BlueFox');

    // UI flow in packets-vocab-teach.html: finish preset -> click Send Practice file to Google Drive
    const html = read('packets-vocab-teach.html');
    const dom = new JSDOM(html, { url: 'https://packets.test/packets-vocab-teach.html', runScripts: 'outside-only' });
    const w = dom.window, d = w.document;
    openWindows.push(w);
    w.TextEncoder = TextEncoder;
    w.TextDecoder = TextDecoder;

    const ctx = dom.getInternalVMContext();
    for (const s of [
      'packets-page.js', 'packets_vocab_bank_en.js', 'packets_station_bilingual.js',
      'word_sounds_take_home_loader.js', 'packet_vocab_builder.js', 'packets_handoff.js', 'packets_teach_studio_core.js', 'packets_vocab_teach_studio.js'
    ]) {
      vm.runInContext(read(s), ctx, { filename: s });
    }

    const redirects = [];
    w.AlloPacketHandoff = {
      redirect: (file, href, hash) => {
        redirects.push({ name: file.name, byteLength: file.bytes.byteLength, href, hash });
        return Promise.resolve(true);
      }
    };

    d.getElementById('vt-start').click();
    d.getElementById('vt-finish-early').click();
    expect(d.getElementById('vt-done').hidden).toBe(false);

    d.getElementById('vt-practice-drive').click();
    await new Promise((r) => setTimeout(r, 10));
    expect(redirects).toHaveLength(1);
    expect(redirects[0].href).toBe('packets-drive.html');
    expect(redirects[0].hash).toBe('#deliver-file');
    expect(redirects[0].name).toMatch(/^Packets-vocab-practice-.*\.html$/);
    expect(redirects[0].byteLength).toBeGreaterThan(20000);
  });

  it('formats Mode A/B/C IT & Principal Approval Email snippets with zero secret leaks in packets-district-setup.html', () => {
    const modeA = setupApi.buildDistrictConfig({ mode: 'offline', name: 'Oakridge USD' });
    const emailA = setupApi.formatAdminEmailSnippet(modeA);
    expect(emailA).toContain('Subject: Quick IT & Privacy Review Request — AlloFlow Packets (Oakridge USD)');
    expect(emailA).toContain('Mode A — Strict Zero-Cloud Offline');
    expect(emailA).toContain("External network allowlist needed: NONE");

    const modeB = setupApi.buildDistrictConfig({ mode: 'apps-script', name: 'Springfield USD', domain: 'springfield.edu' });
    const emailB = setupApi.formatAdminEmailSnippet(modeB);
    expect(emailB).toContain('Mode B — District-Owned Google Apps Script Portal');
    expect(emailB).toContain('/a/macros/springfield.edu/s/.../exec');

    const modeC = setupApi.buildDistrictConfig({
      mode: 'oauth',
      name: 'Lincoln USD',
      domain: 'lincoln.k12.ca.us',
      clientId: '1234567890-abc123.apps.googleusercontent.com',
      origins: 'https://packets.lincoln.k12.ca.us'
    });
    const emailC = setupApi.formatAdminEmailSnippet(modeC);
    expect(emailC).toContain('Mode C — District-Owned Internal Google Cloud OAuth App');
    expect(emailC).toContain('1234567890-abc123.apps.googleusercontent.com');
    expect(emailC).not.toMatch(/AFSK1|GOCSPX/);

    const dom = new JSDOM(read('packets-district-setup.html'), {
      url: 'https://packets.test/packets-district-setup.html',
      runScripts: 'outside-only'
    });
    const w = dom.window, d = w.document;
    openWindows.push(w);
    const ctx = dom.getInternalVMContext();
    for (const s of ['packets-page.js', 'packets_qr_crypto.js', 'packets_district_setup.js']) {
      vm.runInContext(read(s), ctx, { filename: s });
    }
    d.getElementById('ds-name').value = 'Springfield USD';
    d.getElementById('ds-domain').value = 'springfield.edu';
    d.getElementById('ds-domain').dispatchEvent(new w.Event('input'));
    expect(d.getElementById('ds-email-preview').textContent).toContain('Springfield USD');
    expect(d.getElementById('ds-email-preview').textContent).toContain('/a/macros/springfield.edu/s/.../exec');
  });
});
