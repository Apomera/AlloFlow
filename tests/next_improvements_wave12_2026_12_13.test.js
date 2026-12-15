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

describe('Wave 12 Enhancements — Present/Worksheet/CAT Audio Stall Watchdogs & Global Multilingual Citations/Reasoning', () => {
  it('1. Present Cards (word_practice_ui.js) audio stall watchdog advances cleanly across all phonemes when Audio never fires onended', async () => {
    const dom = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>', {
      url: 'https://packets.test/packets-present-export.html',
      runScripts: 'outside-only',
    });
    doms.push(dom);
    const w = dom.window;

    const realSetTimeout = globalThis.setTimeout;
    const realClearTimeout = globalThis.clearTimeout;
    let watchdogCalls = 0;
    w.setTimeout = (fn, ms) => {
      if (ms >= 4000) watchdogCalls++;
      return realSetTimeout(fn, ms >= 4000 ? 12 : Math.min(ms, 8));
    };
    w.clearTimeout = (id) => realClearTimeout(id);

    let playCalls = 0;
    let pauseCalls = 0;
    w.Audio = class StallingPresentAudio {
      constructor(src) {
        this.src = src || '';
        this.duration = 0.6;
        this.currentTime = 0;
      }
      load() {}
      removeAttribute() {}
      play() { playCalls++; return Promise.resolve(); }
      pause() { pauseCalls++; }
    };

    w.eval(read('word_practice_module.js'));
    const wav = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=';
    w.AlloModules.WordPractice.open({
      words: [{
        word: 'bus',
        wordAudio: wav,
        phonemes: [
          { label: 'b', audio: wav },
          { label: 'u', audio: wav },
          { label: 's', audio: wav },
        ],
      }],
      options: { mode: 'words', repetitions: 1, shuffle: false, includeAudio: true },
    });

    const presentBtn = [...w.document.querySelectorAll('button')].find((b) => b.textContent === 'Present');
    expect(presentBtn).toBeTruthy();
    presentBtn.click();
    await new Promise((r) => realSetTimeout(r, 20));

    const soundsBtn = [...w.document.querySelectorAll('button')].find((b) => /hear sounds/i.test(b.textContent || ''));
    expect(soundsBtn).toBeTruthy();
    soundsBtn.click();

    await new Promise((r) => realSetTimeout(r, 150));

    expect(playCalls).toBe(3); // all 3 phonemes played instead of freezing on #1
    expect(watchdogCalls).toBe(3);
    expect(pauseCalls).toBeGreaterThanOrEqual(3);
    expect(soundsBtn.hasAttribute('data-awp-playing')).toBe(false);
    expect(w.document.body.textContent).not.toContain('could not play the recording');
  });

  it('2. Worksheet Audio Companion (live + offline HTML) and Word Reading Check (packets-cat.js) include audio stall watchdogs', async () => {
    const pcSrc = read('packets-print-cards.js');
    expect(pcSrc).toContain('audioClipCancel = done');
    expect(pcSrc).toContain('a.onloadedmetadata = function () { if (!settled) armWd(); }');
    expect(pcSrc).toContain('clipCancel=done');
    expect(pcSrc).toContain('a.onloadedmetadata=function(){if(!settled)arm();}');

    const catSrc = read('packets-cat.js');
    expect(catSrc).toContain('var audioWatchdog = null;');
    expect(catSrc).toContain('function clearAudioWatchdog()');
    expect(catSrc).toContain('var armAudioWatchdog = function ()');
    expect(catSrc).toContain('activeAudio.onloadedmetadata = function ()');

    // Verify standalone offline Worksheet Audio Companion actually recovers from a stalling Audio element in JSDOM
    const dom = new JSDOM('<!doctype html><html><body></body></html>', {
      url: 'https://packets.test/packets-make.html',
      runScripts: 'outside-only',
    });
    doms.push(dom);
    const w = dom.window;
    w.eval(read('word_sounds_core.js'));
    w.eval(read('packets-print-cards.js'));

    const wav = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=';
    const offlineHtml = w.AlloPacketPrintCards.buildAudioCompanionHtml({
      title: 'Watchdog Audio Check',
      sections: [{ label: 'Blending', activity: 'blending', scored: true, itemIndices: [0] }],
      items: [{
        sectionLabel: 'Blending',
        numInSection: 1,
        numLabel: '1',
        word: 'bus',
        script: '/b/ /u/ /s/',
        answer: 'bus',
        segmented: true,
        promptClips: [],
        mainClips: ['c1', 'c2'],
        choiceClips: [],
      }],
      audio: { c1: wav, c2: wav },
      hasSoundGap: true,
      hasDirections: false,
    });
    expect(offlineHtml).toContain('onloadedmetadata');

    const realSetTimeout = globalThis.setTimeout;
    const realClearTimeout = globalThis.clearTimeout;
    let offPlays = 0;
    let offWd = 0;
    const offDom = new JSDOM(offlineHtml, {
      url: 'file:///offline/audio-companion.html',
      runScripts: 'dangerously',
      beforeParse(win) {
        win.setTimeout = (fn, ms) => {
          if (ms >= 4000) offWd++;
          return realSetTimeout(fn, ms >= 4000 ? 12 : Math.min(ms, 8));
        };
        win.clearTimeout = (id) => realClearTimeout(id);
        win.Audio = class StallingCompanionAudio {
          constructor() { this.duration = 0.5; this.currentTime = 0; }
          play() { offPlays++; return Promise.resolve(); }
          pause() {}
        };
      },
    });
    doms.push(offDom);

    const playBtn = [...offDom.window.document.querySelectorAll('button')].find((b) => /play item/i.test(b.textContent || ''));
    expect(playBtn).toBeTruthy();
    playBtn.click();
    await new Promise((r) => realSetTimeout(r, 150));

    expect(offPlays).toBe(2);
    expect(offWd).toBe(2);
    expect(playBtn.textContent).toBe('Play item');
  });

  it('3. Adventure Rubric extractParagraphCitations supports Chinese, Japanese, Arabic, German, Portuguese, and Italian with strict false-positive guards', () => {
    const rubric = require(path.join(ROOT, 'adventure_rubric_module.js'));
    const cite = (txt, maxP = 6) => rubric.extractParagraphCitations(txt, maxP).validRefs;

    // Chinese
    expect(cite('在第一段中，作者解释了海狸如何建造水坝。')).toEqual([1]);
    expect(cite('根据第1、2段的内容，湿地可以保护动物。')).toEqual([1, 2]);
    expect(cite('第2至4段说明了水流减慢的原因。')).toEqual([2, 3, 4]);
    expect(cite('第一段到第三段解释了生态作用。')).toEqual([1, 2, 3]);
    expect(cite('最后一段总结了湿地的重要性。', 5)).toEqual([5]);
    expect(cite('这是我第一次看到海狸，第一天非常开心。')).toEqual([]);

    // Japanese
    expect(cite('第一段落ではビーバーのダムが説明されています。')).toEqual([1]);
    expect(cite('第2から4段落を読むと理由が分かります。')).toEqual([2, 3, 4]);
    expect(cite('第一段落から第3段落を参照してください。')).toEqual([1, 2, 3]);
    expect(cite('2段落目に具体例があります。')).toEqual([2]);
    expect(cite('最後の段落でまとめられています。', 4)).toEqual([4]);
    expect(cite('最初の質問に答えました。')).toEqual([]);

    // Arabic (Western + Arabic-Indic digits + feminine ordinals + ranges)
    expect(cite('في الفقرة الأولى يشرح الكاتب بناء السدود.')).toEqual([1]);
    expect(cite('تذكر الفقرة ٢ أهمية الماء.')).toEqual([2]);
    expect(cite('توضح الفقرات 1 إلى 3 كيف تحمي السدود الحيوانات.')).toEqual([1, 2, 3]);
    expect(cite('في الفقرة الأخيرة نرى النتيجة.', 5)).toEqual([5]);
    expect(cite('في المرة الأولى رأيت نهراً جميلاً.')).toEqual([]);

    // German
    expect(cite('Im Absatz 1 erklärt der Autor den Dammbau.')).toEqual([1]);
    expect(cite('Die Absätze 1 bis 3 zeigen die Folgen.')).toEqual([1, 2, 3]);
    expect(cite('Im 2. und 3. Absatz stehen Belege.')).toEqual([2, 3]);
    expect(cite('Der letzte Absatz fasst alles zusammen.', 4)).toEqual([4]);
    expect(cite('Der erste Tag war sehr sonnig.')).toEqual([]);

    // Portuguese & Italian
    expect(cite('No primeiro parágrafo e no parágrafo 3 vemos evidências.')).toEqual([3, 1]);
    expect(cite('Os parágrafos 2 até 4 explicam o processo.')).toEqual([2, 3, 4]);
    expect(cite('Nel paragrafo 2 e 3 l’autore spiega il motivo.')).toEqual([2, 3]);
    expect(cite('Nel primo paragrafo c’è la prova.')).toEqual([1]);

    // English anti-false-positive guard preserved
    expect(cite('In paragraph 1 a two-year study began.')).toEqual([1]);
    expect(cite('In ¶1, 50 years later, the pond grew.')).toEqual([1]);
  });

  it('4. Adventure Mode live reasoning cues support German, Portuguese, Italian, Chinese, Japanese, and Arabic', () => {
    const jsx = read('view_adventure_source.jsx');
    const built = read('view_adventure_module.js');
    for (const token of ['weil', 'deshalb', 'portanto', 'perche', '因为', '所以', 'なぜなら', 'だから', 'لأن', 'لذلك']) {
      expect(jsx).toContain(token);
      expect(built).toContain(token);
    }
  });

  it('5. All 6 Wave 12 deliverables have byte-identical 4-copy mirror parity across desktop/', () => {
    const files = [
      'word_practice_ui.js',
      'word_practice_module.js',
      'packets-print-cards.js',
      'packets-cat.js',
      'adventure_rubric_module.js',
      'view_adventure_module.js',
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
