import { afterEach, describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { JSDOM } from 'jsdom';
import { presentCopies } from './helpers/build_mirrors.js';

const ROOT = process.cwd();
const read = (rel) => fs.readFileSync(path.resolve(ROOT, rel), 'utf8');
const sha256 = (rel) => createHash('sha256').update(fs.readFileSync(path.resolve(ROOT, rel))).digest('hex');

const coreSource = read('word_practice_core.js');
const uiSource = read('word_practice_ui.js');
const wav = 'data:audio/wav;base64,' + Buffer.from('RIFF' + '\0'.repeat(4) + 'WAVE' + '\0'.repeat(40)).toString('base64');

const doms = [];
afterEach(() => {
  while (doms.length) {
    try { doms.pop().window.close(); } catch (_) {}
  }
});

describe('Present Cards — even phoneme cadence, non-redundant Read Aloud, and visual polish', () => {
  it('paces short stop consonants and longer continuants (e.g. bus: /b/ 214ms, /u/ 425ms, /s/ 480ms) on an even beat with active tile highlighting', async () => {
    const dom = new JSDOM('<!doctype html><html><body></body></html>', {
      runScripts: 'outside-only',
      url: 'https://alloflow.example'
    });
    doms.push(dom);
    const win = dom.window;
    const clipDurations = [0.214, 0.425, 0.480]; // exact measured durations for bus (/b/, /u/, /s/)
    let createdIdx = 0;
    const events = [];
    const activeSnapshots = [];
    const waits = [];

    win.Audio = class FakeAudio {
      constructor(src) {
        this.src = src;
        this.duration = clipDurations[createdIdx % clipDurations.length];
        this.idx = createdIdx++;
        this.preload = '';
      }
      load() {}
      pause() {}
      removeAttribute() {}
      play() {
        const tiles = [...win.document.querySelectorAll('.awp-phoneme')];
        activeSnapshots.push(tiles.map((t) => t.getAttribute('data-awp-active') === 'true'));
        events.push({ type: 'play', idx: this.idx, durationMs: Math.round(this.duration * 1000) });
        Promise.resolve().then(() => { if (typeof this.onended === 'function') this.onended(); });
        return Promise.resolve();
      }
    };
    const realSetTimeout = win.setTimeout.bind(win);
    win.setTimeout = (fn, ms) => {
      if (ms >= 200 && ms <= 1200) {
        waits.push(ms);
        return realSetTimeout(fn, 0);
      }
      return realSetTimeout(fn, ms);
    };

    win.eval(coreSource);
    win.eval(uiSource);
    const ui = win.AlloModules.WordPractice;
    ui.open({
      words: [{
        word: 'bus',
        wordAudio: wav,
        phonemes: [
          { label: 'b', audio: wav },
          { label: 'u', audio: wav },
          { label: 's', audio: wav },
        ],
      }],
      options: { mode: 'blend', repetitions: 1, shuffle: false, includeAudio: true },
    });
    const btn = (label) => [...win.document.querySelectorAll('button')].find((b) => b.textContent === label && !b.parentElement.closest('[hidden]'));
    btn('Present').click();
    await new Promise((r) => realSetTimeout(r, 15));

    btn('Hear sounds').click();
    await new Promise((r) => realSetTimeout(r, 40));

    expect(events).toHaveLength(3);
    // Beat 1: /b/ (214ms) + 506ms wait = 720ms slot; Beat 2: /u/ (425ms) + 300ms min gap = 725ms slot!
    expect(waits).toEqual([506, 300]);
    expect(activeSnapshots).toEqual([
      [true, false, false],
      [false, true, false],
      [false, false, true],
    ]);
    // Clears active highlight and playing state after finishing.
    expect([...win.document.querySelectorAll('.awp-phoneme[data-awp-active="true"]')]).toHaveLength(0);
    expect(btn('Hear sounds').hasAttribute('data-awp-playing')).toBe(false);

    // 0.75x slow mode expands beat slot (960ms) and minimum gap (420ms).
    waits.length = 0;
    createdIdx = 0;
    win.document.querySelector('.awp-player').setAttribute('data-awp-slow', 'true');
    btn('Hear sounds').click();
    await new Promise((r) => realSetTimeout(r, 40));
    expect(waits).toEqual([746, 535]);
  });

  it('hides redundant Read slide aloud when Hear word is present on word-only cards, and shows Read meaning aloud after Show meaning', async () => {
    const hostDom = new JSDOM(read('packets-present-export.html'), {
      runScripts: 'outside-only',
      url: 'https://packets.test/packets-present-export.html',
    });
    doms.push(hostDom);
    const hw = hostDom.window;
    for (const s of ['word_picture_matcher.js', 'word_practice_core.js', 'word_practice_media.js', 'word_practice_ui.js', 'packets_word_starters.js', 'packets-present-export.js']) {
      hw.eval(read(s));
    }
    const html = hw.AlloPacketsPresentExport.buildPresentationHtml({
      title: 'Short vowels',
      language: 'en',
      words: [{
        word: 'rug',
        definition: 'a soft cloth that covers part of a floor',
        example: 'The baby sat on the rug.',
        wordAudio: wav,
        phonemes: [{ label: 'r', audio: wav }, { label: 'u', audio: wav }, { label: 'g', audio: wav }],
      }],
      options: { mode: 'vocabulary', repetitions: 1, shuffle: false, includeAudio: true, includePictures: false },
    }, { fontId: 'arial' });

    const spoken = [];
    const playDom = new JSDOM(html, {
      runScripts: 'dangerously',
      pretendToBeVisual: true,
      url: 'https://packets.test/short-vowels.html',
      beforeParse(win) {
        win.SpeechSynthesisUtterance = class FakeUtterance {
          constructor(text) { this.text = text; this.rate = 1; this.lang = 'en-US'; this.voice = null; }
        };
        win.speechSynthesis = {
          getVoices: () => [{ name: 'Local EN', lang: 'en-US', localService: true, default: true }],
          speak: (u) => { spoken.push(u); if (typeof u.onend === 'function') u.onend(); },
          cancel: () => {},
          addEventListener: () => {},
        };
      },
    });
    doms.push(playDom);
    const pd = playDom.window.document;
    const readBtn = pd.getElementById('pe-read-aloud');
    const slowBtn = pd.getElementById('pe-read-slow');
    const revealBtn = [...pd.querySelectorAll('.awp-controls button')].find((b) => b.textContent === 'Show meaning');

    // Front of card: Hear word/sounds are available and only "rug" is shown -> redundant Read slide aloud stays hidden,
    // while 0.75x slow stays visible and enabled so teachers can slow down Hear sounds & phoneme taps!
    expect(readBtn.hidden).toBe(true);
    expect(slowBtn.hidden).toBe(false);
    expect(slowBtn.disabled).toBe(false);

    // Click Show meaning -> Read meaning aloud & 0.75x slow appear cleanly!
    revealBtn.click();
    expect(readBtn.hidden).toBe(false);
    expect(slowBtn.hidden).toBe(false);
    expect(readBtn.textContent).toBe('Read meaning aloud');

    // Clicking Read meaning aloud reads the revealed meaning & example without robotically repeating the bare word.
    readBtn.click();
    expect(spoken).toHaveLength(1);
    expect(spoken[0].text).toContain('soft cloth');
    expect(spoken[0].text).not.toMatch(/^rug\./);

    // Toggling 0.75x slow also marks #practice with data-awp-slow="true" so Hear sounds honors slow pacing.
    slowBtn.click();
    expect(pd.getElementById('practice').getAttribute('data-awp-slow')).toBe('true');
  });

  it('includes layered presentation card styling and keeps all 3 Word Practice / Present deliverables mirrored', () => {
    expect(uiSource).toContain('inset 0 6px 0 0 var(--awp-card-accent');
    expect(uiSource).toContain('.awp-phoneme[data-awp-active=true]');
    expect(uiSource).toContain('button.awp-audio[data-awp-playing=true]');
    for (const file of ['word_practice_ui.js', 'word_practice_module.js', 'packets-present-export.js']) {
      const rootHash = sha256(file);
      for (const dir of presentCopies(['desktop/web-app/public', 'desktop/app-build', 'desktop/web-app/build'])) {
        expect(sha256(`${dir}/${file}`), `${dir}/${file}`).toBe(rootHash);
      }
    }
  });
});
