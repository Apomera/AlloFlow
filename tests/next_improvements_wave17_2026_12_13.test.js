import { describe, it, expect, afterEach, vi } from 'vitest';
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
  vi.useRealTimers();
  while (doms.length) {
    try { doms.pop().window.close(); } catch (_) {}
  }
});

describe('Wave 17 Enhancements — packets-words Audio Stall Watchdog, CJK & Arabic Heading Exclusion, and Present Cards Spelling/Meaning/Preview Polish', () => {
  it('1. packets-words.js recovers cleanly from a stalled finite-duration Audio clip during Play sounds sequence', async () => {
    vi.useFakeTimers();
    const dom = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>', {
      url: 'https://packets.test/packets-make.html',
      runScripts: 'outside-only',
    });
    doms.push(dom);
    const w = dom.window;

    let pausedCount = 0;
    let playedCount = 0;
    w.Audio = function FakeStalledAudio(uri) {
      this.src = uri;
      this.duration = 0.5; // finite duration — triggers duration-calibrated stall watchdog
      this.onended = null;
      this.onerror = null;
      this.onloadedmetadata = null;
      this.play = () => {
        playedCount += 1;
        return Promise.resolve(); // never fires onended (simulates Bluetooth / WebKit stall)
      };
      this.pause = () => {
        pausedCount += 1;
      };
    };

    w.eval(read('packets-words.js'));
    const panelApi = w.AlloPacketWordPanel.create({
      store: { available: () => Promise.resolve(true), put: () => Promise.resolve({}) },
      core: {
        dictionarySounds: () => ({ sounds: ['b', 'u'] }),
        alignGraphemes: () => [
          { text: 'b', start: 0, size: 1, at: 0 },
          { text: 'u', start: 1, size: 1, at: 1 },
        ],
      },
      soundGroups: [
        ['Consonants', [['b', 'bat']]],
        ['Vowels', [['u', 'up']]],
      ],
      phonemeClip: () => Promise.resolve('data:audio/wav;base64,UklGRg=='),
    });

    const host = w.document.getElementById('host');
    const handle = panelApi.open(host, 'bu', { openEditor: true });
    await vi.advanceTimersByTimeAsync(10);

    const playSeqBtn = host.querySelector('[data-wp="play-sequence"]');
    expect(playSeqBtn).toBeTruthy();
    expect(playSeqBtn.textContent).toBe('Play the sounds');

    playSeqBtn.click();
    await vi.advanceTimersByTimeAsync(20);
    expect(playSeqBtn.textContent).toBe('Stop sounds');
    expect(playedCount).toBe(1);

    // Advance past two 4500ms stall watchdogs + inter-sound gap -> sequence finishes instead of hanging forever
    await vi.advanceTimersByTimeAsync(12000);
    expect(playedCount).toBe(2);
    expect(pausedCount).toBeGreaterThanOrEqual(2);
    expect(playSeqBtn.textContent).toBe('Play the sounds');

    handle.destroy();
  });

  it('2. Adventure Rubric formatNumberedSource excludes Chinese, Japanese, and Arabic structural headings and question subheaders from [¶N] numbering', () => {
    const rubric = require(path.join(ROOT, 'adventure_rubric_module.js'));

    const zhPassage = [
      '第一章：海狸的水坝',
      '海狸生活在森林河流附近，它们用锋利的牙齿咬断树枝，再用泥土和石头把树枝堆叠起来建造坚固的水坝。',
      '海狸如何建造水坝？',
      '它们先在较浅的溪流中固定粗大的木干，随后不断填入树叶、泥巴和小石块，让水流逐渐减慢并形成深水池塘。',
      '总结',
      '这些安静的池塘不仅保护海狸免受捕食者伤害，还为青蛙、鱼类和水鸟提供了安全的栖息地与食物来源。',
    ].join('\n\n');

    const zhNum = rubric.formatNumberedSource(zhPassage, 10000);
    expect(zhNum.paragraphs).toHaveLength(3);
    expect(zhNum.headings.map((h) => h.text)).toEqual(['第一章：海狸的水坝', '海狸如何建造水坝？', '总结']);
    expect(zhNum.formatted).toContain('[¶1] 海狸生活在森林河流附近');
    expect(zhNum.formatted).toContain('[¶2] 它们先在较浅的溪流中固定');
    expect(zhNum.formatted).toContain('[¶3] 这些安静的池塘不仅保护海狸');

    const jaPassage = [
      '第1章 導入',
      'ビーバーは森の川辺に暮らし、丈夫な歯で木を切り倒して枝や泥を集めながら川の流れをせき止めるダムを作ります。',
      'ビーバーはどうやってダムを作るのか？',
      'まず浅瀬に太い枝を並べて土台を作り、その隙間に石や泥を丁寧に詰めることで静かで深い池を少しずつ広げていきます。',
      'まとめ',
      'こうしてできた湿地帯は、カエルや魚や水鳥にとって安全な隠れ家となり、地域の生態系を豊かに保つ役割を果たします。',
    ].join('\n\n');

    const jaNum = rubric.formatNumberedSource(jaPassage, 10000);
    expect(jaNum.paragraphs).toHaveLength(3);
    expect(jaNum.headings.map((h) => h.text)).toEqual(['第1章 導入', 'ビーバーはどうやってダムを作るのか？', 'まとめ']);

    const arPassage = [
      'مقدمة',
      'تعيش القنادس بالقرب من الأنهار والجداول في الغابات الشمالية، حيث تستخدم أسنانها القوية لقطع أغصان الأشجار وبناء سدود متينة.',
      'كيف تبني القنادس السدود؟',
      'تبدأ القنادس بتثبيت الفروع الكبيرة في قاع المجرى المائي ثم تسد الفراغات بالطين والحجارة حتى تهدأ المياه وتتكون بركة عميقة وآمنة.',
      'الخاتمة',
      'توفر هذه البرك الهادئة مأوى آمناً للضفادع والأسماك والطيور المائية، كما تساعد في حفظ مياه الأمطار خلال مواسم الجفاف الطويلة.',
    ].join('\n\n');

    const arNum = rubric.formatNumberedSource(arPassage, 10000);
    expect(arNum.paragraphs).toHaveLength(3);
    expect(arNum.headings.map((h) => h.text)).toEqual(['مقدمة', 'كيف تبني القنادس السدود؟', 'الخاتمة']);
    expect(arNum.formatted).toContain('[¶1] تعيش القنادس');
    expect(arNum.formatted).toContain('[¶2] تبدأ القنادس');
    expect(arNum.formatted).toContain('[¶3] توفر هذه البرك');
  });

  it('3. Present Cards renders polished Spelling prompt card, Meaning-first badge, and WYSIWYG Projector dark setup preview', async () => {
    const dom = new JSDOM('<!doctype html><html><body></body></html>', {
      url: 'https://packets.test/packets-present-export.html',
      runScripts: 'outside-only',
    });
    doms.push(dom);
    const w = dom.window;
    w.eval(read('word_practice_module.js'));

    w.AlloModules.WordPractice.open({
      title: 'Wave 17 Visual Check',
      words: [
        {
          word: 'dam',
          definition: 'A wall built across moving water to hold it back.',
          example: 'Beavers build a dam with sticks and mud.',
          phonemes: ['d', 'a', 'm'],
          wordAudio: 'data:audio/wav;base64,UklGRg==',
        },
      ],
      options: { mode: 'spelling', cardTheme: 'midnight', includeAudio: true, repetitions: 1, shuffle: false },
    });

    await new Promise((r) => setTimeout(r, 20));
    const preview = w.document.querySelector('.awp-card-preview');
    expect(preview).toBeTruthy();
    expect(preview.dataset.awpCardTheme).toBe('midnight');
    expect(preview.querySelector('.awp-spelling-prompt')).toBeTruthy();

    // Enter Present mode in Spelling -> shows .awp-spelling-prompt card
    [...w.document.querySelectorAll('button')].find((b) => b.textContent === 'Present').click();
    await new Promise((r) => setTimeout(r, 20));
    expect(w.document.querySelector('.awp-stage .awp-spelling-prompt')).toBeTruthy();

    // Verify injected CSS contains Wave 17 preview, spelling-prompt, and meaning-prompt rules
    const css = [...w.document.querySelectorAll('style')].map((s) => s.textContent || '').join('\n');
    expect(css).toContain('.awp-card-preview[data-awp-card-theme=midnight]');
    expect(css).toContain('.awp-card-preview .awp-preview-sound');
    expect(css).toContain('.awp-stage .awp-spelling-prompt');
    expect(css).toContain('.awp-stage .awp-meaning-prompt');
  });

  it('4. All 4 Wave 17 deliverables have byte-identical 4-copy mirror parity across desktop/', () => {
    const files = [
      'packets-words.js',
      'adventure_rubric_module.js',
      'word_practice_ui.js',
      'word_practice_module.js',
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
