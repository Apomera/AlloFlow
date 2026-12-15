import { describe, it, expect, afterEach } from 'vitest';
import { JSDOM } from 'jsdom';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { presentCopies } from './helpers/build_mirrors.js';

const ROOT = path.resolve(__dirname, '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const sha256 = (rel) => crypto.createHash('sha256').update(fs.readFileSync(path.join(ROOT, rel))).digest('hex');

const doms = [];
afterEach(() => {
  while (doms.length) {
    try { doms.pop().window.close(); } catch (_) {}
  }
});

describe('Wave 11 Enhancements — CAT Set Label Bug Fix, Multilingual Word Counting, Audio Stall Watchdog, Offline Print & Sound Practiced Checkmarks', () => {
  it('1. packets-cat.js fixes the /^Pool(?= \\d)/ regex bug so Pool 1..10 display as Set 1..10', () => {
    const src = read('packets-cat.js');
    expect(src).toContain('/^Pool(?= \\d)/');
    expect(src).not.toContain('/^Pool(?= d)/');
    const fnMatch = src.match(/function setName\(label\)\s*\{[^}]+\}/);
    expect(fnMatch).toBeTruthy();
    const setName = new Function('label', fnMatch[0].replace(/^function setName\(label\)\s*\{/, '').replace(/\}$/, ''));
    expect(setName('Pool 1')).toBe('Set 1');
    expect(setName('Pool 3')).toBe('Set 3');
    expect(setName('Pool 10')).toBe('Set 10');
    expect(setName('Custom list')).toBe('Custom list');
  });

  it('2. Adventure Rubric countWords accurately counts Chinese, Japanese, Arabic, and English drafts without false BRIEF DRAFT ALERT', () => {
    const rubric = require(path.join(ROOT, 'adventure_rubric_module.js'));
    expect(typeof rubric.countWords).toBe('function');

    const zhDraft = '在第一段中，作者解释了海狸如何用树枝和泥土建造坚固的水坝来减缓河水流动，并创造出安全的湿地栖息地来保护许多小型水生动物。';
    const jaDraft = '第一段落では、ビーバーが枝や泥を使って丈夫なダムを作り、川の流れを緩やかにして湿地の生き物を守る仕組みが説明されています。';
    const arDraft = 'في الفقرة الأولى يشرح الكاتب كيف تبني القنادس السدود من الأغصان والطين لإبطاء تدفق المياه وحماية الأراضي الرطبة والحيوانات الصغيرة.';
    const enDraft = 'In paragraph 1, the author explains how beavers build strong dams to slow moving water and protect wetlands.';

    expect(rubric.countWords(zhDraft, 'zh')).toBeGreaterThanOrEqual(20);
    expect(rubric.countWords(jaDraft, 'ja')).toBeGreaterThanOrEqual(15);
    expect(rubric.countWords(arDraft, 'ar')).toBeGreaterThanOrEqual(18);
    expect(rubric.countWords(enDraft, 'en')).toBe(18);

    const promptZh = rubric.buildPass1EvaluationPrompt({
      gradeLevel: '4',
      genre: 'Informational',
      title: 'Beavers',
      writingTask: { prompt: 'Explain how beavers help wetlands. Cite a paragraph.' },
      studentResponse: zhDraft,
      sourceText: 'Beavers build dams from sticks and mud. Their dams slow streams and create safe ponds for frogs and birds.',
      languageMode: 'zh',
    });
    expect(promptZh).toContain(zhDraft);
    expect(promptZh).not.toContain('BRIEF DRAFT ALERT');

    const promptAr = rubric.buildPass1EvaluationPrompt({
      gradeLevel: '4',
      genre: 'Informational',
      title: 'Beavers',
      writingTask: { prompt: 'Explain how beavers help wetlands. Cite a paragraph.' },
      studentResponse: arDraft,
      sourceText: 'Beavers build dams from sticks and mud. Their dams slow streams and create safe ponds for frogs and birds.',
      languageMode: 'ar',
    });
    expect(promptAr).toContain(arDraft);
    expect(promptAr).not.toContain('BRIEF DRAFT ALERT');

    // Very short Chinese draft (< minWords) SHOULD still trigger BRIEF DRAFT ALERT
    const shortZh = rubric.buildPass1EvaluationPrompt({
      gradeLevel: '4',
      genre: 'Informational',
      title: 'Beavers',
      writingTask: { prompt: 'Explain how beavers help wetlands.' },
      studentResponse: '海狸建坝。',
      sourceText: 'Beavers build dams.',
      languageMode: 'zh',
    });
    expect(shortZh).toContain('海狸建坝。');
    expect(shortZh).toContain('BRIEF DRAFT ALERT');

    // View source & built bundle both wire rubricApi.countWords
    expect(read('view_adventure_source.jsx')).toContain('rubricApi.countWords');
    expect(read('view_adventure_module.js')).toContain('countWords');
  });

  it('3. Sound Teaching Studio audio stall watchdog prevents playback hangs when Audio never fires onended', async () => {
    const dom = new JSDOM('<!doctype html><html><body></body></html>', {
      url: 'https://packets.test/packets-make.html',
      runScripts: 'outside-only',
    });
    doms.push(dom);
    const w = dom.window;

    // Fast timer harness: compress watchdog (>= 4000ms) and step gaps into 5ms ticks so the test runs rapidly
    const realSetTimeout = globalThis.setTimeout;
    const realClearTimeout = globalThis.clearTimeout;
    let watchdogTriggered = 0;
    w.setTimeout = (fn, ms) => {
      if (ms >= 4000) watchdogTriggered++;
      return realSetTimeout(fn, ms >= 4000 ? 10 : 1);
    };
    w.clearTimeout = (id) => realClearTimeout(id);

    // Stalling Audio mock: play() resolves, but onended/onerror NEVER fire
    let playCalls = 0;
    let pauseCalls = 0;
    w.Audio = class StallingAudio {
      constructor() { this.duration = 0.8; }
      play() { playCalls++; return Promise.resolve(); }
      pause() { pauseCalls++; }
    };

    w.eval(read('packets_sound_teach_lines_en.js'));
    w.eval(read('packets_sound_teach_studio.js'));
    const studio = w.AlloSoundTeachStudio;

    studio.open({
      sounds: ['sh', 'ch'],
      loadTeachClips: async () => ({}),
      loadPhonemeClip: async () => 'data:audio/wav;base64,UklGRg==',
      loadWordClip: async () => '',
    });

    // Click "Hear /sh/" -> invokes playOneClip with stalling Audio; watchdog should resolve cleanly & re-enable idle stop button
    const hearBtn = w.document.getElementById('sts-hear-target');
    hearBtn.click();
    await new Promise((r) => realSetTimeout(r, 80));

    expect(playCalls).toBeGreaterThanOrEqual(1);
    expect(watchdogTriggered).toBeGreaterThanOrEqual(1);
    expect(pauseCalls).toBeGreaterThanOrEqual(2); // initial pause + watchdog pause
    expect(w.document.getElementById('sts-stop').disabled).toBe(true);
    expect(w.document.getElementById('sts-status').textContent).toContain('Finished');
  });

  it('4. Dynamic Print button + Offline Print button + Single-Sound practiced checkmarks work in live studio and offline HTML export', async () => {
    const dom = new JSDOM('<!doctype html><html><body></body></html>', {
      url: 'https://packets.test/packets-make.html',
      runScripts: 'outside-only',
    });
    doms.push(dom);
    const w = dom.window;
    w.eval(read('packets_sound_teach_lines_en.js'));
    w.eval(read('packets_sound_teach_studio.js'));
    const studio = w.AlloSoundTeachStudio;
    const dict = require(path.join(ROOT, 'word_sounds_phonemes_en.js'));

    studio.open({
      words: ['ship', 'bus'],
      dictionary: dict,
      initialMode: 'words',
      loadTeachClips: async () => ({}),
      loadPhonemeClip: async () => '',
      loadWordClip: async () => '',
    });

    // Dynamic #sts-print label adapts to mode
    const printBtn = w.document.getElementById('sts-print');
    expect(printBtn.textContent).toBe('Print Elkonin sheet');

    // Switch to Single sounds mode
    w.document.getElementById('sts-mode-sounds').click();
    expect(printBtn.textContent).toBe('Print sequence');

    // Before ear check, sound pill is not marked practiced
    const firstSoundPill = w.document.querySelector('.sts-queue-pill[data-sts-sound]');
    expect(firstSoundPill).toBeTruthy();
    const firstSnd = firstSoundPill.getAttribute('data-sts-sound');
    expect(firstSoundPill.getAttribute('data-sts-sound-done')).toBe('false');
    expect(w.document.getElementById('sts-pos-note').textContent).not.toContain('practiced');

    // Answer Beat 3 ear check correctly -> sound pill gets checkmark & pos-note shows "1 practiced"
    const rightChoice = w.document.querySelector('[data-sts-correct="1"]');
    expect(rightChoice).toBeTruthy();
    rightChoice.click();

    const updatedPill = w.document.querySelector(`.sts-queue-pill[data-sts-sound="${firstSnd}"]`);
    expect(updatedPill.getAttribute('data-sts-sound-done')).toBe('true');
    expect(updatedPill.textContent.startsWith('✓ ')).toBe(true);
    expect(w.document.getElementById('sts-pos-note').textContent).toContain('1 practiced');

    // Offline HTML export has #off-print in both modes + Single-Sound practiced checkmarks + watchdog code
    const offlineHtml = await studio.buildBundleTeachHtml({
      title: 'Wave 11 Offline Deck',
      words: ['ship', 'bus'],
      dictionary: dict,
    });
    expect(offlineHtml).toContain('onloadedmetadata');
    const offDom = new JSDOM(offlineHtml, { url: 'file:///offline/deck.html', runScripts: 'dangerously' });
    doms.push(offDom);
    const od = offDom.window.document;

    // Starts in Single sounds mode with #off-print = "Print sequence"
    const offPrintSounds = od.getElementById('off-print');
    expect(offPrintSounds).toBeTruthy();
    expect(offPrintSounds.textContent).toBe('Print sequence');

    // Click Beat 3 right choice in offline Single sounds -> marks sound tab done with ✓
    const offSoundTab = od.querySelector('[data-off-sound]');
    expect(offSoundTab).toBeTruthy();
    expect(offSoundTab.getAttribute('data-off-sound-done')).toBe('false');
    od.querySelector('[data-off-correct="1"]').click();
    expect(offSoundTab.getAttribute('data-off-sound-done')).toBe('true');
    expect(offSoundTab.textContent.startsWith('✓ ')).toBe(true);

    // Switch offline export to Lesson words mode -> #off-print = "Print Elkonin sheet"
    od.getElementById('off-mode-words').click();
    const offPrintWords = od.getElementById('off-print');
    expect(offPrintWords).toBeTruthy();
    expect(offPrintWords.textContent).toBe('Print Elkonin sheet');
  });

  it('5. All 5 Wave 11 deliverables have byte-identical 4-copy mirror parity across desktop/', () => {
    const files = [
      'packets-cat.js',
      'adventure_rubric_module.js',
      'view_adventure_module.js',
      'packets_sound_teach_studio.js',
      'packets-print-cards.css',
    ];
    const mirrors = presentCopies(['desktop/web-app/public', 'desktop/web-app/build', 'desktop/app-build']);
    for (const f of files) {
      const rootHash = sha256(f);
      for (const m of mirrors) {
        expect(sha256(path.join(m, f)), `${f} mirror drift in ${m}`).toBe(rootHash);
      }
    }
  });
});
