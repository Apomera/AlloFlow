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

describe('Wave 20 Enhancements — Sound Skills Check Pitch Preservation, Present Sentence Numbered Keycap Badges & Adventure Citation Edge Cases', () => {
  it('1. Sound Skills Check createClipPlayer preserves vocal pitch at 0.75x in both live and offline HTML exports', () => {
    const scCore = require(path.join(ROOT, 'packet_sound_check_builder.js'));
    let seenAudio = null;
    const fakeWin = {
      Audio: function FakeAudio() {
        this.preservesPitch = false;
        this.defaultPlaybackRate = 1;
        this.playbackRate = 1;
        this.src = '';
        this.onended = null;
        this.onerror = null;
        this.onplaying = null;
        seenAudio = this;
        this.play = () => {
          if (typeof this.onplaying === 'function') this.onplaying();
          if (typeof this.onended === 'function') this.onended();
          return Promise.resolve();
        };
        this.pause = () => {};
      },
      setTimeout: (fn) => setTimeout(fn, 0),
      clearTimeout: (id) => clearTimeout(id),
    };

    let ended = false;
    const player = scCore.createClipPlayer(fakeWin);
    player.play([{ uri: 'data:audio/wav;base64,UklGRg==', ms: 400, gap: 0 }], {
      rate: 0.75,
      end: () => { ended = true; },
    });
    expect(ended).toBe(true);
    expect(seenAudio).toBeTruthy();
    expect(seenAudio.preservesPitch).toBe(true);
    expect(seenAudio.playbackRate).toBe(0.75);
    expect(seenAudio.defaultPlaybackRate).toBe(0.75);

    // Offline standalone Sound Skills Check HTML embeds createClipPlayer with preservesPitch intact
    const built = scCore.buildOfflineHtml({ form: 'A', startLevel: 3, mode: 'adult' });
    expect(built.html).toContain('preservesPitch');
  });

  it('2. Present Cards adds zero-DOM-node numbered keycap badges (data-awp-choice-num) in Sentence mode and Setup preview without altering button textContent', async () => {
    const dom = new JSDOM('<!doctype html><html><body></body></html>', {
      url: 'https://packets.test/packets-present-export.html',
      runScripts: 'outside-only',
    });
    doms.push(dom);
    const w = dom.window;
    w.eval(read('word_practice_module.js'));

    w.AlloModules.WordPractice.open({
      title: 'Sentence Badges Deck',
      words: [{
        word: 'dam',
        sentenceActivity: {
          prompt: 'Beavers build a ___ to slow moving water.',
          answer: 'dam',
          choices: ['rug', 'dam', 'ship'],
        },
      }],
      options: { mode: 'sentence', repetitions: 1, shuffle: false, includeAudio: false },
    });
    await new Promise((r) => setTimeout(r, 20));

    // Setup Card Preview choices have data-awp-choice-num 1..3 while keeping exact textContent
    const previewChoices = [...w.document.querySelectorAll('.awp-card-preview .awp-preview-choice')];
    expect(previewChoices.map((n) => n.dataset.awpChoiceNum)).toEqual(['1', '2', '3']);
    expect(previewChoices.map((n) => n.textContent)).toEqual(['rug', 'dam', 'ship']);

    // Live Present stage choices have data-awp-choice-num 1..3 and keep exact textContent + CSS ::before badge rule
    [...w.document.querySelectorAll('button')].find((b) => b.textContent === 'Present').click();
    await new Promise((r) => setTimeout(r, 20));

    const stageChoices = [...w.document.querySelectorAll('.awp-stage .awp-choices button')];
    expect(stageChoices.map((n) => n.dataset.awpChoiceNum)).toEqual(['1', '2', '3']);
    expect(stageChoices.map((n) => n.textContent)).toEqual(['rug', 'dam', 'ship']);

    // Pressing key '2' inside the player selects choice #2 ('dam') and solves the card
    (w.document.activeElement || w.document.querySelector('.awp-stage')).dispatchEvent(new w.KeyboardEvent('keydown', { key: '2', bubbles: true, cancelable: true }));
    expect(stageChoices[1].dataset.awpCorrect).toBe('true');

    const css = [...w.document.querySelectorAll('style')].map((s) => s.textContent || '').join('\n');
    expect(css).toContain('content:attr(data-awp-choice-num)');
  });

  it('3. Adventure Rubric extractParagraphCitations handles ¶¶, #N, Oxford-comma singular lists, and Arabic رقم without false-positive bare comma numbers', () => {
    const rubric = require(path.join(ROOT, 'adventure_rubric_module.js'));

    // Double pilcrow plural ¶¶
    expect(rubric.extractParagraphCitations('See ¶¶ 1, 2, 4 for the mechanism.', 5).validRefs).toEqual([1, 2, 4]);
    // Hash-prefixed paragraph numbers
    expect(rubric.extractParagraphCitations('According to Paragraph #2 and #4, beavers repair dams.', 5).validRefs).toEqual([2, 4]);
    expect(rubric.extractParagraphCitations('In Para #3, water slows down.', 5).validRefs).toEqual([3]);
    // Singular anchor + Oxford-comma coordinating list
    expect(rubric.extractParagraphCitations('In ¶1, 2, and 3, the passage describes wetland recovery.', 5).validRefs).toEqual([1, 2, 3]);
    expect(rubric.extractParagraphCitations('Paragraph 1, 2, and 4 show how the habitat shifts.', 5).validRefs).toEqual([1, 2, 4]);
    // Arabic "الفقرة رقم ٢" and "الفقرات رقم 1 و3"
    expect(rubric.extractParagraphCitations('حسب الفقرة رقم ٢، تبني القنادس السدود.', 5).validRefs).toEqual([2]);
    expect(rubric.extractParagraphCitations('في الفقرات رقم 1 و3 نرى أثر السدود.', 5).validRefs).toEqual([1, 3]);
    // Guard preserved: unrelated clause number after singular comma is STILL ignored!
    const guarded = rubric.extractParagraphCitations('In ¶1, 50 years later, the forest recovered.', 5);
    expect(guarded.allRefs).toEqual([1]);
    expect(guarded.outOfRangeRefs).toEqual([]);
  });

  it('4. All 4 Wave 20 deliverables have byte-identical 4-copy mirror parity across desktop/', () => {
    const files = [
      'packet_sound_check_builder.js',
      'word_practice_ui.js',
      'word_practice_module.js',
      'adventure_rubric_module.js',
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
