// Wave 38 — 2026-12-13:
// 1. Offline Read-Along RSVP & Star-Crawl (word_sounds_take_home_loader.js): do not steal Space from focused overlay buttons, guard Space/P/M/F/R/Escape against key-repeat, and guard TEXTAREA/isContentEditable.
// 2. Sound Teaching Studio (packets_sound_teach_studio.js): mozPreservesPitch/webkitPreservesPitch fallbacks + defaultPlaybackRate sync in both live and offline slow-rate playOne.
// 3. Vocabulary Online Lookup (packets-vocab-lookup.js): modifier-guard Enter on #word, use win.fetch, and allow genuine Escape to abort an in-flight dictionary fetch.
// 4. 4-copy SHA-256 mirror parity for all 3 Wave 38 deliverables.
import { afterEach, describe, expect, it } from 'vitest';
import { createHash, webcrypto } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { JSDOM } from 'jsdom';
import { presentCopies } from './helpers/build_mirrors.js';

const require = createRequire(import.meta.url);
const RA = require('../packet_read_along_builder.js');
const studio = require('../packets_sound_teach_studio.js');
const teachLines = require('../packets_sound_teach_lines_en.js');

const ROOT = process.cwd();
const read = (rel) => readFileSync(resolve(ROOT, rel), 'utf8');
const sha256 = (rel) => createHash('sha256').update(readFileSync(resolve(ROOT, rel))).digest('hex');

const opened = [];
afterEach(() => {
  while (opened.length) {
    try { opened.pop().close(); } catch (_) {}
  }
});

function loadPacketsLoader() {
  const g = { crypto: webcrypto };
  g.window = g;
  new Function('window', read('word_sounds_take_home_loader.js')).call(g, g);
  return g.AlloWordSoundsTakeHome;
}

const wait = (ms = 15) => new Promise((r) => setTimeout(r, ms));
async function waitUntil(fn, ms = 2500) {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    if (fn()) return true;
    await wait(15);
  }
  return !!fn();
}

describe('Wave 38 — Read-Along overlay keyboard access, Sound Studio slow-rate pitch, and Vocab Lookup Escape abort', () => {
  it('1. RSVP & Star-Crawl overlays preserve Space on focused buttons and ignore repeated toggle/Escape keys', async () => {
    const loader = loadPacketsLoader();
    const sentences = RA.splitPassage('Do swarm upon the bright meadow. Bees hum softly in warm light.');
    const made = RA.lessonFromReadAlong({ loader, title: 'Meadow', sentences, clips: {} });
    const built = RA.buildReadAlongPacket({ made, loader });

    const dom = new JSDOM(built.html, {
      runScripts: 'dangerously',
      pretendToBeVisual: true,
      url: 'https://packet.test/read-along.html',
    });
    opened.push(dom.window);
    const w = dom.window, d = w.document;

    d.getElementById('learner-name').value = 'Sam';
    d.querySelector('#app button.primary').click();
    expect(await waitUntil(() => d.querySelector('[data-read-along-rsvp]'))).toBe(true);

    // --- RSVP ---
    d.querySelector('[data-read-along-rsvp]').click();
    const rsvpDlg = d.querySelector('[data-rsvp-dialog]');
    expect(rsvpDlg).toBeTruthy();
    const rsvpPlay = rsvpDlg.querySelector('[data-rsvp-play]');
    const rsvpPunct = rsvpDlg.querySelector('[data-rsvp-punct]');
    const rsvpClose = rsvpDlg.querySelector('[data-rsvp-close]');

    // Space on a non-Play button (Pause at punctuation / Close) must NOT be prevented or toggle Play.
    rsvpPunct.focus();
    const evPunctSpace = new w.KeyboardEvent('keydown', { key: ' ', bubbles: true, cancelable: true });
    rsvpPunct.dispatchEvent(evPunctSpace);
    expect(evPunctSpace.defaultPrevented).toBe(false);
    expect(rsvpPlay.textContent).toBe('Play');

    rsvpClose.focus();
    const evCloseSpace = new w.KeyboardEvent('keydown', { key: ' ', bubbles: true, cancelable: true });
    rsvpClose.dispatchEvent(evCloseSpace);
    expect(evCloseSpace.defaultPrevented).toBe(false);
    expect(rsvpPlay.textContent).toBe('Play');

    // Space on Play button toggles playback cleanly; repeat Space does NOT flip it back.
    rsvpPlay.focus();
    const evPlaySpace = new w.KeyboardEvent('keydown', { key: ' ', bubbles: true, cancelable: true });
    rsvpPlay.dispatchEvent(evPlaySpace);
    expect(evPlaySpace.defaultPrevented).toBe(true);
    expect(rsvpPlay.textContent).toBe('Pause');

    const evPlaySpaceRep = new w.KeyboardEvent('keydown', { key: ' ', repeat: true, bubbles: true, cancelable: true });
    rsvpPlay.dispatchEvent(evPlaySpaceRep);
    expect(evPlaySpaceRep.defaultPrevented).toBe(true);
    expect(rsvpPlay.textContent).toBe('Pause');

    // Repeat P and repeat Escape are ignored; genuine Escape closes dialog.
    const punctBefore = rsvpPunct.getAttribute('aria-pressed');
    d.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'p', repeat: true, bubbles: true, cancelable: true }));
    expect(rsvpPunct.getAttribute('aria-pressed')).toBe(punctBefore);

    d.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', repeat: true, bubbles: true, cancelable: true }));
    expect(d.querySelector('[data-rsvp-dialog]')).toBeTruthy();

    d.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    expect(d.querySelector('[data-rsvp-dialog]')).toBeNull();

    // --- Star-Crawl ---
    d.querySelector('[data-read-along-crawl]').click();
    const crawlDlg = d.querySelector('[data-crawl-dialog]');
    expect(crawlDlg).toBeTruthy();
    const crawlPlay = crawlDlg.querySelector('[data-crawl-play]');
    const crawlAmbient = crawlDlg.querySelector('[data-crawl-ambient]');
    const crawlFlat = crawlDlg.querySelector('[data-crawl-flat]');
    const crawlClose = crawlDlg.querySelector('[data-crawl-close]');
    const initialPlayLabel = crawlPlay.textContent;

    // Space on Ambient / Close must NOT be stolen or toggle Crawl play/pause.
    crawlAmbient.focus();
    const evAmbSpace = new w.KeyboardEvent('keydown', { key: ' ', bubbles: true, cancelable: true });
    crawlAmbient.dispatchEvent(evAmbSpace);
    expect(evAmbSpace.defaultPrevented).toBe(false);
    expect(crawlPlay.textContent).toBe(initialPlayLabel);

    crawlClose.focus();
    const evCrawlCloseSpace = new w.KeyboardEvent('keydown', { key: ' ', bubbles: true, cancelable: true });
    crawlClose.dispatchEvent(evCrawlCloseSpace);
    expect(evCrawlCloseSpace.defaultPrevented).toBe(false);

    // Space on Play toggles Crawl; repeat Space, repeat M, repeat F, repeat Escape are ignored.
    crawlPlay.focus();
    const evCrawlPlay = new w.KeyboardEvent('keydown', { key: ' ', bubbles: true, cancelable: true });
    crawlPlay.dispatchEvent(evCrawlPlay);
    expect(evCrawlPlay.defaultPrevented).toBe(true);
    const toggledLabel = crawlPlay.textContent;
    expect(toggledLabel).not.toBe(initialPlayLabel);

    crawlPlay.dispatchEvent(new w.KeyboardEvent('keydown', { key: ' ', repeat: true, bubbles: true, cancelable: true }));
    expect(crawlPlay.textContent).toBe(toggledLabel);

    const ambBefore = crawlAmbient.getAttribute('aria-pressed');
    d.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'm', repeat: true, bubbles: true, cancelable: true }));
    expect(crawlAmbient.getAttribute('aria-pressed')).toBe(ambBefore);

    if (crawlFlat) {
      const flatBefore = crawlFlat.getAttribute('aria-pressed');
      d.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'f', repeat: true, bubbles: true, cancelable: true }));
      expect(crawlFlat.getAttribute('aria-pressed')).toBe(flatBefore);
    }

    d.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', repeat: true, bubbles: true, cancelable: true }));
    expect(d.querySelector('[data-crawl-dialog]')).toBeTruthy();

    d.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    expect(d.querySelector('[data-crawl-dialog]')).toBeNull();
  });

  it('2. Sound Teaching Studio sets webkitPreservesPitch/mozPreservesPitch fallback and defaultPlaybackRate at 0.75x in both offline and live playOne', async () => {
    // Offline exported teaching deck: verify webkitPreservesPitch fallback + defaultPlaybackRate = 0.75 in slow mode.
    const fakeClip = 'data:audio/mpeg;base64,SUQzBAAAAAA=';
    const fakePhoneme = 'data:audio/wav;base64,UklGRg==';
    const mSh = studio.buildBeatModel('sh', { confused: 'ch' });
    const teachClips = {};
    for (const k of teachLines.audioTexts()) teachClips[k] = fakeClip;
    const html = studio.buildOfflineTeachHtml([mSh], {
      teach: teachClips,
      phonemes: { sh: fakePhoneme, ch: fakePhoneme },
    }, { title: 'Slow Pitch Check' });

    const offPlayed = [];
    const dom = new JSDOM(html, {
      runScripts: 'dangerously',
      pretendToBeVisual: true,
      url: 'https://packets.test/teach-sounds.html',
      beforeParse(w) {
        w.Audio = class WebkitAudio {
          constructor() {
            this.webkitPreservesPitch = false;
            this.defaultPlaybackRate = 1;
            this.playbackRate = 1;
          }
          play() {
            offPlayed.push({
              src: this.src,
              webkitPreservesPitch: this.webkitPreservesPitch,
              defaultPlaybackRate: this.defaultPlaybackRate,
              playbackRate: this.playbackRate,
            });
            setTimeout(() => { if (this.onended) this.onended(); }, 0);
            return Promise.resolve();
          }
          pause() {}
        };
      },
    });
    opened.push(dom.window);
    const d = dom.window.document;
    const slowBtn = Array.from(d.querySelectorAll('button')).find((b) => /0\.75.*slow/i.test(b.textContent || ''));
    expect(slowBtn).toBeTruthy();
    slowBtn.click();
    const hearBtn = Array.from(d.querySelectorAll('button')).find((b) => /Play full sequence|Play Watch/i.test(b.textContent || ''));
    expect(hearBtn).toBeTruthy();
    hearBtn.click();
    expect(await waitUntil(() => offPlayed.length >= 1, 1500)).toBe(true);
    expect(offPlayed[0].webkitPreservesPitch).toBe(true);
    expect(offPlayed[0].defaultPlaybackRate).toBe(0.75);
    expect(offPlayed[0].playbackRate).toBe(0.75);

    // Live studio source guard: both live and offline playOne include mozPreservesPitch, webkitPreservesPitch, and defaultPlaybackRate.
    const src = read('packets_sound_teach_studio.js');
    expect((src.match(/mozPreservesPitch/g) || []).length).toBeGreaterThanOrEqual(4);
    expect((src.match(/webkitPreservesPitch/g) || []).length).toBeGreaterThanOrEqual(4);
    expect((src.match(/defaultPlaybackRate\s*=\s*rate/g) || []).length).toBeGreaterThanOrEqual(2);
  });

  it('3. Vocabulary Lookup ignores modified Enter and lets genuine Escape abort an in-flight dictionary fetch', async () => {
    const dom = new JSDOM(read('packets-vocab-lookup.html'), {
      runScripts: 'outside-only',
      pretendToBeVisual: true,
      url: 'https://site.test/packets-vocab-lookup.html#word=habitat',
    });
    opened.push(dom.window);
    const w = dom.window, d = w.document;

    let fetchCalls = 0;
    let lastSignal = null;
    w.fetch = (_url, opts) => {
      fetchCalls++;
      lastSignal = opts && opts.signal;
      return new Promise((_resolve, reject) => {
        if (lastSignal) {
          lastSignal.addEventListener('abort', () => {
            const err = new Error('Aborted');
            err.name = 'AbortError';
            reject(err);
          });
        }
      });
    };

    w.eval(read('packets-vocab-lookup.js'));
    await wait(20);

    const onlineEl = d.getElementById('online-on');
    const wordEl = d.getElementById('word');
    const lookBtn = d.getElementById('look');
    const lineEl = d.getElementById('look-line');

    onlineEl.checked = true;
    onlineEl.dispatchEvent(new w.Event('change'));

    // Ctrl+Enter / Alt+Enter / Meta+Enter on #word must NOT trigger fetch.
    wordEl.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Enter', ctrlKey: true, bubbles: true, cancelable: true }));
    wordEl.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Enter', altKey: true, bubbles: true, cancelable: true }));
    wordEl.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Enter', metaKey: true, bubbles: true, cancelable: true }));
    expect(fetchCalls).toBe(0);

    // Genuine Enter starts the lookup.
    wordEl.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
    expect(fetchCalls).toBe(1);
    expect(lookBtn.disabled).toBe(true);
    expect(lineEl.textContent).toBe('Looking up habitat.');
    expect(lastSignal && lastSignal.aborted).toBe(false);

    // Repeat Escape and IME Escape must NOT abort the lookup.
    d.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', repeat: true, bubbles: true, cancelable: true }));
    d.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', isComposing: true, bubbles: true, cancelable: true }));
    expect(lastSignal.aborted).toBe(false);
    expect(lookBtn.disabled).toBe(true);

    // Genuine Escape aborts fetch, re-enables #look, and announces "Cancelled."
    const evEsc = new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
    d.dispatchEvent(evEsc);
    expect(evEsc.defaultPrevented).toBe(true);
    expect(lastSignal.aborted).toBe(true);
    expect(lookBtn.disabled).toBe(false);
    expect(lineEl.textContent).toBe('Cancelled.');

    // Subsequent Escape when idle does nothing (defaultPrevented stays false).
    const evIdleEsc = new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
    d.dispatchEvent(evIdleEsc);
    expect(evIdleEsc.defaultPrevented).toBe(false);
  });

  it('4. maintains 4-copy SHA-256 mirror parity for all Wave 38 deliverables', () => {
    const files = [
      'word_sounds_take_home_loader.js',
      'packets_sound_teach_studio.js',
      'packets-vocab-lookup.js',
    ];
    const mirrors = presentCopies(['desktop/web-app/public', 'desktop/web-app/build', 'desktop/app-build']);
    for (const rel of files) {
      const rootHash = sha256(rel);
      for (const dir of mirrors) {
        const dest = `${dir}/${rel}`;
        expect(existsSync(resolve(ROOT, dest)), `missing ${dest}`).toBe(true);
        expect(sha256(dest), `mismatch ${dest}`).toBe(rootHash);
      }
    }
  });
});
