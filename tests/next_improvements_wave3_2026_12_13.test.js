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

describe('Wave 3 Enhancements — Elkonin Tap-to-Blend, Present-to-Teach Bridge, Adventure Live Readiness, and Offline Reassurance', () => {
  it('1. Sound Teaching Sequences v3 tracks Elkonin phoneme taps, activates Blend readiness, supports sweep-blend, and embeds sweep-blend offline', () => {
    const dom = new JSDOM('<!doctype html><html><body></body></html>', { url: 'https://packets.test/packets-make.html', runScripts: 'outside-only' });
    doms.push(dom);
    const w = dom.window;
    w.eval(read('packets_sound_teach_lines_en.js'));
    w.eval(read('packets_sound_teach_studio.js'));
    const studio = w.AlloSoundTeachStudio;

    studio.open({
      words: ['bus', 'ship'],
      dictionary: require(path.join(ROOT, 'word_sounds_phonemes_en.js')),
      initialMode: 'words',
    });

    const tiles = [...w.document.querySelectorAll('.sts-phoneme-tile')];
    const dots = [...w.document.querySelectorAll('.sts-tap-dot')];
    const hearBtn = w.document.getElementById('sts-hear-word');
    const clearBtn = w.document.getElementById('sts-clear-taps');
    const sweepBtn = w.document.getElementById('sts-sweep-blend');

    expect(tiles).toHaveLength(3);
    expect(dots).toHaveLength(3);
    expect(sweepBtn).toBeTruthy();
    expect(hearBtn.getAttribute('data-sts-blend-ready')).toBe('false');
    expect(clearBtn.hidden).toBe(true);

    // Tap first 2 phoneme tiles -> 2 of 3 sounds tapped, not yet blend-ready
    tiles[0].click();
    tiles[1].click();
    expect(dots[0].getAttribute('data-sts-tapped')).toBe('true');
    expect(dots[1].getAttribute('data-sts-tapped')).toBe('true');
    expect(dots[2].getAttribute('data-sts-tapped')).toBe('false');
    expect(clearBtn.hidden).toBe(false);
    expect(hearBtn.getAttribute('data-sts-blend-ready')).toBe('false');
    expect(w.document.getElementById('sts-tap-progress').textContent).toContain('2 of 3 sounds tapped');

    // Tap 3rd phoneme tile -> Blend ready!
    tiles[2].click();
    expect(hearBtn.getAttribute('data-sts-blend-ready')).toBe('true');
    expect(hearBtn.textContent).toContain('Blend it');
    expect(w.document.getElementById('sts-tap-progress').textContent).toContain('All 3 sounds tapped');

    // Reset taps clears progress dots
    clearBtn.click();
    expect(dots.every((d) => d.getAttribute('data-sts-tapped') === 'false')).toBe(true);
    expect(clearBtn.hidden).toBe(true);

    // Offline HTML export includes Say slow -> Blend fast and B/W hotkeys
    const wordModel = studio.buildWordBeatModel('bus', ['b', 'u', 's']);
    const html = studio.buildOfflineTeachHtml([studio.buildBeatModel('b')], {}, { title: 'Blend', wordModels: [wordModel] });
    expect(html).toContain('Say slow \\u2192 Blend fast');
    expect(html).toContain('k === "b" || k === "B"');
    expect(html).toContain('k === "w" || k === "W"');
  });

  it('2. Present Cards exposes a 1-click Teach sounds bridge to packets-make.html#rehearse=...&teach=words', () => {
    const html = read('packets-present-export.html');
    expect(html).toContain('id="pe-teach-sounds"');

    const dom = new JSDOM(html, { runScripts: 'outside-only', url: 'https://packets.test/packets-present-export.html' });
    doms.push(dom);
    const w = dom.window;
    for (const s of ['word_picture_matcher.js', 'word_practice_core.js', 'word_practice_media.js', 'word_practice_ui.js', 'packets_word_starters.js', 'packets-present-export.js']) {
      w.eval(read(s));
    }
    const href = w.AlloPacketsPresentExport.buildSoundTeachHref({
      items: [{ word: 'bus' }, { word: 'ship' }, { word: 'rug' }],
    });
    expect(href).toBe('packets-make.html#rehearse=bus%2Cship%2Crug&teach=words');

    const emptyHref = w.AlloPacketsPresentExport.buildSoundTeachHref({ items: [] });
    expect(emptyHref).toBe('packets-make.html#teach=1');
  });

  it('3. Adventure Mode source and rebuilt module render live draft readiness chips and inline out-of-range citation guard', () => {
    const jsx = read('view_adventure_source.jsx');
    const built = read('view_adventure_module.js');

    for (const src of [jsx, built]) {
      expect(src).toContain('data-adventure-inline-invalid-citation');
      expect(src).toContain('data-adventure-draft-readiness');
      expect(src).toContain('data-adventure-ready-length');
      expect(src).toContain('data-adventure-ready-citation');
      expect(src).toContain('data-adventure-ready-reasoning');
      expect(src).toContain('Explains why');
    }
  });

  it('4. packets-open.html displays live offline reassurance banner when navigator.onLine is false and hides when online', () => {
    const html = read('packets-open.html');
    expect(html).toContain('id="offline-net-banner"');
    const dom = new JSDOM(html, { runScripts: 'outside-only', url: 'https://packets.test/packets-open.html' });
    doms.push(dom);
    const w = dom.window;
    let online = false;
    Object.defineProperty(w.navigator, 'onLine', { configurable: true, get: () => online });
    for (const s of ['packets-page.js', 'packets_verify_core.js', 'packets_handoff.js', 'packets-open.js']) {
      w.eval(read(s));
    }
    const banner = w.document.getElementById('offline-net-banner');
    expect(banner.hidden).toBe(false);
    expect(banner.textContent).toContain('works without Wi-Fi');

    online = true;
    w.dispatchEvent(new w.Event('online'));
    expect(banner.hidden).toBe(true);

    online = false;
    w.dispatchEvent(new w.Event('offline'));
    expect(banner.hidden).toBe(false);
  });

  it('5. Keeps all 8 Wave-3 deliverables SHA-256 identical across root and all 3 desktop/ mirrors', () => {
    const deliverables = [
      'packets_sound_teach_studio.js',
      'packets-print-cards.css',
      'packets-present-export.html',
      'packets-present-export.js',
      'view_adventure_module.js',
      'packets-open.html',
      'packets-open.css',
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
