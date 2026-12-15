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

function buildSamplePacketHtml(mode, blocks, title) {
  const manifest = { packet: { mode }, title };
  const lesson = { mode, title, blocks };
  return [
    '<!doctype html><html lang="en"><head><meta charset="utf-8"><title>' + title + '</title></head><body>',
    '<script id="packet-manifest" type="application/json">' + JSON.stringify(manifest) + '</script>',
    '<script id="packet-lesson" type="application/json">' + JSON.stringify(lesson) + '</script>',
    '</body></html>',
  ].join('');
}

describe('Wave 6 Enhancements — Even Phoneme Cadence, Offline Sound Deck Parity, Natural-Language Citations & Live Present Word Bridges', () => {
  it('1. Sound Teaching Sequences enforces even phoneme beat cadence (short stops vs long continuants) and highlights all tiles on blend', async () => {
    const dom = new JSDOM('<!doctype html><html><body></body></html>', {
      url: 'https://packets.test/packets-make.html',
      runScripts: 'outside-only',
    });
    doms.push(dom);
    const w = dom.window;
    const realSetTimeout = w.setTimeout.bind(w);
    const activeSnapshots = [];
    const wavB = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQBAAA==';
    const wavU = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQBAAQ==';
    const wavS = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQBAQg==';
    const wavWord = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=';

    w.setTimeout = (fn, ms) => realSetTimeout(fn, ms > 20 ? 2 : ms);
    w.Audio = class FakeAudio {
      constructor() { this.src = ''; this.playbackRate = 1; }
      pause() {}
      play() {
        const actives = [...w.document.querySelectorAll('.sts-phoneme-tile')].map((el) => el.getAttribute('data-sts-active-phoneme') === 'true');
        activeSnapshots.push(actives);
        realSetTimeout(() => { if (this.onended) this.onended(); }, 2);
        return Promise.resolve();
      }
    };

    w.eval(read('packets_sound_teach_lines_en.js'));
    w.eval(read('packets_sound_teach_studio.js'));
    const studio = w.AlloSoundTeachStudio;

    // Direct cadence verification: a 120ms plosive (/b/) gets padded to reach the 580ms beat slot (460ms gap),
    // while a 480ms continuant (/s/) keeps the 240ms minimum trailing gap, and pre-blend pause is >= 460ms (620ms slow).
    const phStep = { kind: 'sound', sound: 'b', phonemeIndex: 0 };
    const nextPh = { kind: 'sound', sound: 'u', phonemeIndex: 1 };
    const blendWord = { kind: 'word', word: 'bus', afterBlendPause: true };
    expect(studio.stepGapMs(phStep, nextPh, 120, false)).toBe(460); // 120 + 460 = 580ms even slot!
    expect(studio.stepGapMs(phStep, nextPh, 480, false)).toBe(240); // >= 240ms min trailing silence
    expect(studio.stepGapMs(phStep, blendWord, 400, false)).toBe(460); // pre-blend pause before blended whole word
    expect(studio.stepGapMs(phStep, blendWord, 400, true)).toBe(620); // slow pre-blend pause
    expect(studio.stepGapMs(phStep, nextPh, 120, true)).toBe(640); // 120 + 640 = 760ms slow even slot

    // Runtime sweep-blend lights up [0], [1], [2], then ALL [true, true, true] on final blended word!
    studio.open({
      words: ['bus'],
      dictionary: require(path.join(ROOT, 'word_sounds_phonemes_en.js')),
      initialMode: 'words',
      loadTeachClips: async () => ({}),
      loadPhonemeClip: async (lbl) => ({ b: wavB, u: wavU, s: wavS }[lbl] || ''),
      loadWordClip: async () => wavWord,
    });
    w.document.getElementById('sts-sweep-blend').click();
    for (let i = 0; i < 40 && activeSnapshots.length < 4; i++) {
      await new Promise((r) => realSetTimeout(r, 10));
    }
    expect(activeSnapshots).toEqual([
      [true, false, false],
      [false, true, false],
      [false, false, true],
      [true, true, true],
    ]);
  });

  it('2. Standalone offline Sound Teaching Sequences HTML export has full parity (Elkonin taps, round-trip drill, Board view, print sheet)', async () => {
    const hostDom = new JSDOM('<!doctype html><html><body></body></html>', {
      url: 'https://packets.test/packets-make.html',
      runScripts: 'outside-only',
    });
    doms.push(hostDom);
    hostDom.window.eval(read('packets_sound_teach_lines_en.js'));
    hostDom.window.eval(read('packets_sound_teach_studio.js'));
    const studio = hostDom.window.AlloSoundTeachStudio;

    const dict = require(path.join(ROOT, 'word_sounds_phonemes_en.js'));
    const wordModels = studio.extractLessonWords({ words: ['ship', 'bus'], dictionary: dict });
    const models = ['sh', 'i', 'p', 'b', 'u', 's'].map((s) => studio.buildBeatModel(s));
    const offlineHtml = studio.buildOfflineTeachHtml(models, {}, {
      title: 'Offline Digraph Deck',
      wordModels,
      initialMode: 'words',
    });

    // Print CSS keeps phoneme tiles visible and reveals .print-word-grid
    expect(offlineHtml).toContain('button:not(.phoneme-tile)');
    expect(offlineHtml).toContain('.print-word-grid{display:block');

    // Boot the standalone offline HTML in jsdom and exercise every interactive feature
    const offDom = new JSDOM(offlineHtml, {
      url: 'file:///offline/10-Sound-Teaching-Sequences.html',
      runScripts: 'dangerously',
    });
    doms.push(offDom);
    const ow = offDom.window;
    const od = ow.document;

    // Opens directly in Lesson words mode
    expect(od.getElementById('off-mode-words').getAttribute('aria-selected')).toBe('true');
    const tiles = [...od.querySelectorAll('.phoneme-tile')];
    expect(tiles).toHaveLength(3);

    // Tap all 3 Elkonin boxes -> Blend it! activates
    tiles[0].click();
    tiles[1].click();
    expect(od.getElementById('off-hear-word').getAttribute('data-blend-ready')).toBe('false');
    tiles[2].click();
    expect(od.getElementById('off-hear-word').getAttribute('data-blend-ready')).toBe('true');
    expect(od.getElementById('off-hear-word').textContent).toContain('Blend it');

    // Reset taps clears dots
    od.getElementById('off-clear-taps').click();
    expect(od.getElementById('off-hear-word').getAttribute('data-blend-ready')).toBe('false');

    // Printable full-lesson Elkonin sheet has both words
    expect(od.querySelectorAll('.print-word-grid .print-word-row')).toHaveLength(2);

    // Board view toggles via F hotkey and exits via Escape
    od.dispatchEvent(new ow.KeyboardEvent('keydown', { key: 'f', bubbles: true }));
    expect(od.body.classList.contains('board-mode')).toBe(true);
    od.dispatchEvent(new ow.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(od.body.classList.contains('board-mode')).toBe(false);

    // Word-to-Sound round-trip drill: click "Teach /sh/" -> switches to Single sounds on /sh/ -> Back to word "ship"
    const drillSh = od.querySelector('[data-off-drill-sound="sh"]');
    expect(drillSh).toBeTruthy();
    drillSh.click();
    expect(od.getElementById('off-mode-sounds').getAttribute('aria-selected')).toBe('true');
    expect(od.querySelector('.hero-key').textContent).toContain('/sh/');
    const backBtn = od.getElementById('off-return-word');
    expect(backBtn).toBeTruthy();
    expect(backBtn.textContent).toContain('Back to word "ship"');
    backBtn.click();
    expect(od.getElementById('off-mode-words').getAttribute('aria-selected')).toBe('true');
    expect(od.querySelector('.tile').textContent).toBe('ship');
  });

  it('3. adventure_rubric_module.js parses natural-language ordinal and word-number paragraph citations without false positives', () => {
    const dom = new JSDOM('<!doctype html><html><body></body></html>', {
      url: 'https://alloflow.test/adventure.html',
      runScripts: 'outside-only',
    });
    doms.push(dom);
    dom.window.eval(read('adventure_rubric_module.js'));
    const rubric = dom.window.AlloModules.AdventureRubric;

    // Ordinal words & numeric ordinals before paragraph(s)
    expect(rubric.extractParagraphCitations('In the first paragraph, the beaver builds a dam.', 4))
      .toMatchObject({ validRefs: [1], outOfRangeRefs: [] });
    expect(rubric.extractParagraphCitations('The first and second paragraphs explain how the dam slows water.', 4))
      .toMatchObject({ validRefs: [1, 2], outOfRangeRefs: [] });
    expect(rubric.extractParagraphCitations('In the 1st, 2nd, and 3rd paragraphs, the habitat expands.', 4))
      .toMatchObject({ validRefs: [1, 2, 3], outOfRangeRefs: [] });
    expect(rubric.extractParagraphCitations('The second through fourth paragraphs show seasonal changes.', 4))
      .toMatchObject({ validRefs: [2, 3, 4], outOfRangeRefs: [] });
    expect(rubric.extractParagraphCitations('In the final paragraph, the author summarizes the impact.', 4))
      .toMatchObject({ validRefs: [4], outOfRangeRefs: [] });
    expect(rubric.extractParagraphCitations('The last paragraph proves the pond stayed wet.', 5))
      .toMatchObject({ validRefs: [5], outOfRangeRefs: [] });

    // Cardinal word-numbers after paragraph(s)
    expect(rubric.extractParagraphCitations('Paragraph one introduces the setting.', 4))
      .toMatchObject({ validRefs: [1], outOfRangeRefs: [] });
    expect(rubric.extractParagraphCitations('Paragraphs one and two compare both rivers.', 4))
      .toMatchObject({ validRefs: [1, 2], outOfRangeRefs: [] });
    expect(rubric.extractParagraphCitations('Paragraphs two through four trace the storm path.', 4))
      .toMatchObject({ validRefs: [2, 3, 4], outOfRangeRefs: [] });

    // Out-of-range ordinal is flagged cleanly
    expect(rubric.extractParagraphCitations('In the fifth paragraph, the ship sinks.', 3))
      .toMatchObject({ validRefs: [], outOfRangeRefs: [5] });

    // Anti-false-positive guards
    expect(rubric.extractParagraphCitations('The first time I read it, one day later two boys won second place last week.', 4))
      .toMatchObject({ validRefs: [], outOfRangeRefs: [] });
    expect(rubric.extractParagraphCitations('In paragraph one, two boys ran to the hill.', 4))
      .toMatchObject({ validRefs: [1], outOfRangeRefs: [] });
    expect(rubric.extractParagraphCitations('In the first paragraph, two dogs barked at three birds.', 4))
      .toMatchObject({ validRefs: [1], outOfRangeRefs: [] });
  });

  it('4. Live Present teacher drawer (packets-try.js) extracts real production inline lesson blocks and links lesson & missed words into Sound Teaching Sequences', async () => {
    // Production take-home HTML format from word_sounds_take_home_loader.js ("use strict";\nvar lesson=...;\nvar labels=...)
    const manifest = { packet: { mode: 'practice' }, title: 'Digraph Mapping' };
    const lesson = {
      title: 'Digraph Mapping',
      blocks: [{ activity: 'mapping', items: [{ word: 'ship', prompt: 'Map ship' }, { word: 'bus', prompt: 'Map bus' }] }],
    };
    const practiceHtml = '<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Digraph Mapping</title></head><body>'
      + '<script type="application/json" id="packet-manifest">' + JSON.stringify(manifest) + '</script>'
      + '<script>\n(function(){"use strict";\nvar lesson=' + JSON.stringify(lesson) + ';\nvar labels={};\n})();\n</script></body></html>';

    const dom = new JSDOM(read('packets-try.html'), {
      runScripts: 'outside-only',
      pretendToBeVisual: true,
      url: 'https://site.test/packets-try.html#blob:https://site.test/w6-practice',
    });
    doms.push(dom);
    const w = dom.window;
    const d = w.document;
    w.fetch = async () => ({ ok: true, text: async () => practiceHtml });
    w.URL.createObjectURL = () => 'blob:https://site.test/frame-w6';
    w.URL.revokeObjectURL = () => {};
    w.eval(read('packets-try.js'));

    for (let i = 0; i < 40 && (!d.getElementById('try-di-toggle') || d.getElementById('try-di-toggle').hidden); i++) {
      await new Promise((r) => setTimeout(r, 15));
    }
    expect(d.getElementById('try-di-toggle').hidden).toBe(false);
    d.getElementById('try-di-toggle').click();
    await new Promise((r) => setTimeout(r, 15));

    const drawer = d.getElementById('try-di-drawer');
    const lessonTeachLink = drawer.querySelector('[data-try-di-teach-lesson="1"]');
    expect(lessonTeachLink).toBeTruthy();
    expect(lessonTeachLink.getAttribute('href')).toBe('packets-make.html#rehearse=ship%2Cbus&teach=words');

    // Mark item 1 ("ship") as missed -> Teach missed sounds link appears with "ship"
    drawer.querySelector('[data-try-di-mark="miss"]').click();
    await new Promise((r) => setTimeout(r, 15));
    const missedTeachLink = drawer.querySelector('[data-try-di-teach-sounds="1"]');
    expect(missedTeachLink).toBeTruthy();
    expect(missedTeachLink.getAttribute('href')).toBe('packets-make.html#rehearse=ship&teach=words');

    // Production Check packet (lesson.check present) must still keep #try-di-toggle strictly hidden!
    const checkHtml = '<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Check</title></head><body>'
      + '<script type="application/json" id="packet-manifest">' + JSON.stringify({ packet: { mode: 'practice' }, title: 'Check' }) + '</script>'
      + '<script>\n(function(){"use strict";\nvar lesson=' + JSON.stringify({ title: 'Check', check: { measure: 'ws' }, blocks: lesson.blocks }) + ';\nvar labels={};\n})();\n</script></body></html>';
    const checkDom = new JSDOM(read('packets-try.html'), {
      runScripts: 'outside-only',
      pretendToBeVisual: true,
      url: 'https://site.test/packets-try.html#blob:https://site.test/w6-check',
    });
    doms.push(checkDom);
    checkDom.window.fetch = async () => ({ ok: true, text: async () => checkHtml });
    checkDom.window.URL.createObjectURL = () => 'blob:https://site.test/frame-w6-check';
    checkDom.window.URL.revokeObjectURL = () => {};
    checkDom.window.eval(read('packets-try.js'));
    await new Promise((r) => setTimeout(r, 40));
    expect(checkDom.window.document.getElementById('try-di-toggle').hidden).toBe(true);
  });

  it('5. Keeps all 3 Wave-6 deliverables SHA-256 identical across root and all 3 desktop/ mirrors', () => {
    const deliverables = [
      'packets_sound_teach_studio.js',
      'adventure_rubric_module.js',
      'packets-try.js',
    ];
    for (const file of deliverables) {
      const rootHash = sha256(file);
      for (const dir of presentCopies(['desktop/web-app/public', 'desktop/app-build', 'desktop/web-app/build'])) {
        expect(sha256(`${dir}/${file}`), `${dir}/${file}`).toBe(rootHash);
      }
    }
  });
});
