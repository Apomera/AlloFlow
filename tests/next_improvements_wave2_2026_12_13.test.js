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

describe('Wave 2 Improvements — Lazy Read-Aloud, Sound Teach v2.5, Present Cards Polish, Vault Recovery Cards & Offline Readout', () => {
  it('1. Lazy-loads read-aloud audio on Manipulatives (-1.48 MB) and STEM Lab (-1.14 MB) and fixes Life Skills default readAloud guard', { timeout: 15000 }, () => {
    const manipHtml = read('packets-manipulatives.html');
    const manipJs = read('packets-manipulatives.js');
    const stemHtml = read('packets-stem-lab.html');
    const stemJs = read('packets-stem-lab.js');
    const lifeJs = read('packets-life-skills.js');
    const buildJs = read('dev-tools/build_packets_site.cjs');

    expect(manipHtml).not.toContain('<script src="packets_read_aloud_manipulatives.js"');
    expect(manipHtml).toContain('<span id="file-count">fourteen</span>');
    // 2026-12-15: the 14 files grew to 2.89 MB / 2.75 MiB; packets_wave64 checks the figure against the real size.
    expect(manipHtml).toContain('about 2.8 MB');
    expect(manipJs).toContain('ensureReadAloudClips');
    expect(manipJs).toContain("packets_read_aloud_manipulatives.js");
    expect(manipJs).toContain("state.mode !== 'probe' || readAloudForBuild() !== false");

    expect(stemHtml).not.toContain('<script src="packets_read_aloud_stem_lab.js"');
    expect(stemHtml).toContain('<span id="file-count">fourteen</span>');
    expect(stemHtml).toContain('about 2.7 MB');
    expect(stemJs).toContain('ensureReadAloudClips');
    expect(stemJs).toContain("packets_read_aloud_stem_lab.js");
    expect(stemJs).toContain("state.mode !== 'probe' || readAloudForBuild() !== false");

    // Life Skills fix: readAloudForBuild() returns undefined for normal read-aloud on, so guard must check !== false!
    expect(lifeJs).toContain("state.mode !== 'probe' || readAloudForBuild() !== false");

    // Site build ships both lazy scripts in standard and --offline-only builds
    expect(buildJs).toContain("'packets_read_aloud_manipulatives.js'");
    expect(buildJs).toContain("'packets_read_aloud_stem_lab.js'");
    const plan = require(path.join(ROOT, 'dev-tools/build_packets_site.cjs')).plan({});
    expect(plan.files.has('packets_read_aloud_manipulatives.js')).toBe(true);
    expect(plan.files.has('packets_read_aloud_stem_lab.js')).toBe(true);
  });

  it('2. Sound Teaching Sequences v2.5 classifies stop vs. stretchable sounds and voiced/unvoiced minimal pairs across all 46 English sounds', () => {
    const studio = require(path.join(ROOT, 'packets_sound_teach_studio.js'));
    expect(studio.ALL_SOUND_LABELS).toHaveLength(46);

    const stopB = studio.articulationInfo('b', 'p');
    expect(stopB.manner).toBe('stop');
    expect(stopB.badge).toMatch(/Quick stop sound/i);
    expect(stopB.cue).toMatch(/-uh/);
    expect(stopB.voicePairNote).toMatch(/buzzes.*quiet air/i);

    const contS = studio.articulationInfo('s', 'z');
    expect(contS.manner).toBe('continuous');
    expect(contS.badge).toMatch(/Stretchable sound/i);
    expect(contS.voicePairNote).toMatch(/\/z\/.*\/s\//);

    const quickH = studio.articulationInfo('h');
    expect(quickH.manner).toBe('quick');
    expect(quickH.voicePairNote).toBe('');

    const model = studio.buildBeatModel('b', { contrast: 'p' });
    expect(model.articulation.manner).toBe('stop');
    expect(model.articulation.voicePairNote).toContain('Voice-box contrast');

    const html = studio.buildOfflineTeachHtml([model], {}, { title: 'Stop sounds' });
    expect(html).toContain('Quick stop sound');
    expect(html).toContain('Voice-box contrast');
    expect(html).toContain("addEventListener(\"keydown\"");
  });

  it('3. Sound Teaching Sequences v2.5 Board view toggle and keyboard shortcuts work cleanly in the live overlay', () => {
    const dom = new JSDOM('<!doctype html><html><body></body></html>', { url: 'https://packets.test/packets-make.html', runScripts: 'outside-only' });
    doms.push(dom);
    const w = dom.window;
    w.eval(read('packets_sound_teach_lines_en.js'));
    w.eval(read('packets_sound_teach_studio.js'));
    const studio = w.AlloSoundTeachStudio;

    studio.open({
      words: ['bus', 'ship'],
      dictionary: require(path.join(ROOT, 'word_sounds_phonemes_en.js')),
      sound: 'b',
      confused: 'p',
    });
    const view = w.document.getElementById('sound-teach-studio-view');
    expect(view.hidden).toBe(false);
    expect(w.document.querySelector('.sts-artic-pill').textContent).toBe('Quick stop sound');
    expect(w.document.querySelector('[data-sts-voice-pair="true"]').textContent).toContain('Voice-box contrast');

    // Toggle Board view via keyboard 'f'
    w.document.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'f', bubbles: true }));
    expect(view.classList.contains('sts-projector-mode')).toBe(true);
    expect(w.document.getElementById('sts-projector').getAttribute('aria-pressed')).toBe('true');

    // First Escape exits Board view without closing the studio!
    w.document.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(view.classList.contains('sts-projector-mode')).toBe(false);
    expect(view.hidden).toBe(false);

    // Toggle slow via 's', navigate via ArrowRight
    w.document.dispatchEvent(new w.KeyboardEvent('keydown', { key: 's', bubbles: true }));
    expect(w.document.getElementById('sts-slow').getAttribute('aria-pressed')).toBe('true');

    const beforeTile = w.document.querySelector('.sts-tile').textContent;
    w.document.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(w.document.querySelector('.sts-tile').textContent).not.toBe(beforeTile);

    // Switch to Lesson words mode and toggle hide word via 'h'
    w.document.getElementById('sts-mode-words').click();
    w.document.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'h', bubbles: true }));
    expect(w.document.querySelector('.sts-word-hidden')).toBeTruthy();

    // Second Escape closes the studio
    w.document.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(view.hidden).toBe(true);
  });

  it('4. Present Cards keeps 0.75x slow enabled even without local TTS voices and supports 1-9 phoneme hotkeys', async () => {
    const wav = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=';
    const hostDom = new JSDOM(read('packets-present-export.html'), { runScripts: 'outside-only', url: 'https://packets.test/packets-present-export.html' });
    doms.push(hostDom);
    const hw = hostDom.window;
    for (const s of ['word_picture_matcher.js', 'word_practice_core.js', 'word_practice_media.js', 'word_practice_ui.js', 'packets_word_starters.js', 'packets-present-export.js']) {
      hw.eval(read(s));
    }
    const html = hw.AlloPacketsPresentExport.buildPresentationHtml({
      title: 'Blend deck',
      language: 'en',
      words: [{
        word: 'bus',
        wordAudio: wav,
        phonemes: [
          { label: 'b', audio: wav },
          { label: 'u', audio: wav },
          { label: 's', audio: wav },
        ],
      }],
      options: { mode: 'blend', repetitions: 1, shuffle: false, includeAudio: true, includePictures: false },
    }, { fontId: 'arial' });

    const played = [];
    const playDom = new JSDOM(html, {
      runScripts: 'dangerously',
      pretendToBeVisual: true,
      url: 'https://packets.test/blend.html',
      beforeParse(win) {
        // Simulate device with NO speechSynthesis voices at all!
        win.speechSynthesis = { getVoices: () => [], speak: () => {}, cancel: () => {}, addEventListener: () => {} };
        win.Audio = class FakeAudio {
          constructor(src) { this.src = src || ''; this.playbackRate = 1; }
          play() {
            played.push({ rate: this.playbackRate });
            setTimeout(() => { if (this.onended) this.onended(); }, 5);
            return Promise.resolve();
          }
          pause() {}
        };
      },
    });
    doms.push(playDom);
    const pw = playDom.window;
    const pd = pw.document;
    const slowBtn = pd.getElementById('pe-read-slow');
    const readBtn = pd.getElementById('pe-read-aloud');

    // Even with zero TTS voices, 0.75x slow stays visible & enabled for recorded phoneme/word audio!
    expect(readBtn.hidden).toBe(true);
    expect(slowBtn.hidden).toBe(false);
    expect(slowBtn.disabled).toBe(false);

    slowBtn.click();
    expect(pd.getElementById('practice').getAttribute('data-awp-slow')).toBe('true');

    // Pressing '2' triggers the 2nd phoneme button (/u/) at 0.75x speed!
    const player = pd.querySelector('.awp-player');
    player.dispatchEvent(new pw.KeyboardEvent('keydown', { key: '2', bubbles: true }));
    await new Promise((r) => setTimeout(r, 25));
    expect(played).toHaveLength(1);
    expect(played[0].rate).toBe(0.75);
  });

  it('5. Class and Results pages include persistent Vault Recovery Code cards and packets-open shows cached shell count', () => {
    const classHtml = read('packets-class.html');
    const classJs = read('packets-class.js');
    const resHtml = read('packets-results.html');
    const resJs = read('packets-results.js');
    const openJs = read('packets-open.js');

    expect(classHtml).toContain('id="class-recovery-box"');
    expect(classHtml).toContain('id="class-recovery-copy"');
    expect(classHtml).toContain('id="class-recovery-done"');
    expect(classJs).toContain('showClassRecoveryCode');

    expect(resHtml).toContain('id="results-recovery-box"');
    expect(resHtml).toContain('id="results-recovery-copy"');
    expect(resHtml).toContain('id="results-recovery-done"');
    expect(resJs).toContain('showResultsRecoveryCode');

    expect(openJs).toContain('refreshOfflineCacheReadout');
    const cache = read('packets-open-sw.js').match(/var CACHE_NAME = '(alloflow-packets-open-shell-v\d+)'/);
    expect(cache).toBeTruthy();
    expect(openJs).toContain("var shellCache = '" + cache[1] + "'");
    expect(openJs).toContain('window.caches.open(shellCache)');
    expect(openJs).toContain('window.caches.delete(shellCache)');
  });

  it('6. Keeps all 17 Wave-2 browser deliverables SHA-256 identical across root and all 3 desktop/ mirrors', () => {
    const deliverables = [
      'packets-life-skills.js',
      'packets-manipulatives.html',
      'packets-manipulatives.js',
      'packets-stem-lab.html',
      'packets-stem-lab.js',
      'packets_sound_teach_studio.js',
      'packets-print-cards.css',
      'word_practice_ui.js',
      'word_practice_module.js',
      'packets-present-export.js',
      'packets-class.html',
      'packets-class.css',
      'packets-class.js',
      'packets-results.html',
      'packets-results.css',
      'packets-results.js',
      'packets-open.js',
    ];
    for (const file of deliverables) {
      const rootHash = sha256(file);
      for (const dir of presentCopies(['desktop/web-app/public', 'desktop/app-build', 'desktop/web-app/build'])) {
        expect(sha256(`${dir}/${file}`), `${dir}/${file}`).toBe(rootHash);
      }
    }
  });
});
