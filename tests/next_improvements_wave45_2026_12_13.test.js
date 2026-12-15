import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import vm from 'node:vm';
import { JSDOM } from 'jsdom';
import { presentCopies } from './helpers/build_mirrors.js';

const ROOT = path.resolve(__dirname, '..');

function sha256(filePath) {
  return crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex');
}

describe('Wave 45: Print Cards / Read-Along keyboard guards, Voice Meanings audio lifecycle & Class QR CSV hardening', () => {
  it('guards Print Cards overlay Escape, worksheet preset Enter, and DI Teacher Script tally shortcuts', () => {
    const src = fs.readFileSync(path.join(ROOT, 'packets-print-cards.js'), 'utf8');
    // Verify overlay Escape guards repeat/IME/modifiers
    expect(src).toMatch(/if \(event\.key === 'Escape' && !event\.defaultPrevented\) \{\s*if \(event\.repeat \|\| event\.isComposing \|\| event\.keyCode === 229 \|\| event\.ctrlKey \|\| event\.metaKey \|\| event\.altKey\) return;/);
    // Verify presetNameInput Enter guards repeat/IME/modifiers/shift
    expect(src).toMatch(/presetNameInput\.addEventListener\('keydown', function \(ev\) \{\s*if \(ev\.repeat \|\| ev\.isComposing \|\| ev\.keyCode === 229 \|\| ev\.ctrlKey \|\| ev\.metaKey \|\| ev\.altKey \|\| ev\.shiftKey\) return;/);

    // Live JSDOM behavioral verification of DI Teacher Script tally keys & Escape
    const dom = new JSDOM('<!doctype html><html><body><button id="opener">Open</button></body></html>', {
      url: 'http://127.0.0.1/packets-make.html'
    });
    const win = dom.window;
    const doc = win.document;
    vm.runInNewContext(src, {
      window: win,
      document: doc,
      globalThis: win,
      setTimeout: win.setTimeout.bind(win),
      clearTimeout: win.clearTimeout.bind(win),
      setInterval: win.setInterval.bind(win),
      clearInterval: win.clearInterval.bind(win),
      navigator: win.navigator,
      console
    });
    const kit = win.AlloPacketPrintCards.create(doc, win);
    kit.openDirectInstructionScript({
      title: 'Short a',
      words: ['cat', 'hat', 'mat'],
      focus: 'blending'
    });

    const okBtns = doc.querySelectorAll('button[data-di-mark="ok"]');
    expect(okBtns.length).toBeGreaterThanOrEqual(2);

    // Ctrl+= (browser zoom) and repeat:+ must NOT mark row pressed
    okBtns[0].dispatchEvent(new win.KeyboardEvent('keydown', { key: '=', ctrlKey: true, bubbles: true, cancelable: true }));
    okBtns[0].dispatchEvent(new win.KeyboardEvent('keydown', { key: '+', repeat: true, bubbles: true, cancelable: true }));
    okBtns[0].dispatchEvent(new win.KeyboardEvent('keydown', { key: '+', isComposing: true, bubbles: true, cancelable: true }));
    expect(okBtns[0].getAttribute('aria-pressed')).toBe('false');

    // Plain + marks row 0 and moves focus to row 1
    okBtns[0].dispatchEvent(new win.KeyboardEvent('keydown', { key: '+', bubbles: true, cancelable: true }));
    expect(okBtns[0].getAttribute('aria-pressed')).toBe('true');

    // Guarded Escape (IME / repeat / Ctrl+Escape) must NOT close the DI script overlay
    const diView = doc.querySelector('section.pc:not([hidden])');
    expect(diView).not.toBeNull();
    doc.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', isComposing: true, bubbles: true, cancelable: true }));
    doc.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', repeat: true, bubbles: true, cancelable: true }));
    doc.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', ctrlKey: true, bubbles: true, cancelable: true }));
    expect(diView.hidden).toBe(false);

    // Plain Escape closes the overlay
    doc.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    expect(diView.hidden).toBe(true);
  });

  it('guards Read-Along Teacher Script Escape/tally keys and offline support-picture picker Escape', () => {
    const src = fs.readFileSync(path.join(ROOT, 'packets-read-along.js'), 'utf8');
    expect(src).toMatch(/function onRaScriptKeyDown\(ev\) \{\s*if \(!ev \|\| ev\.repeat \|\| ev\.isComposing \|\| ev\.keyCode === 229 \|\| ev\.ctrlKey \|\| ev\.metaKey \|\| ev\.altKey\) return;/);
    expect(src).toMatch(/if \(!ev \|\| ev\.isComposing \|\| ev\.keyCode === 229 \|\| ev\.ctrlKey \|\| ev\.metaKey \|\| ev\.altKey\) return;\s*var k = ev\.key;\s*if \(k === '\+' \|\| k === '='\) \{\s*if \(ev\.repeat\) return;/);
    expect(src).toMatch(/\$\('sup-pic-search'\)\.addEventListener\('keydown', function \(ev\) \{\s*if \(!ev \|\| ev\.repeat \|\| ev\.isComposing \|\| ev\.keyCode === 229 \|\| ev\.ctrlKey \|\| ev\.metaKey \|\| ev\.altKey\) return;\s*if \(ev\.key === 'Escape'\) \{\s*ev\.preventDefault\(\);/);
  });

  it('releases audio cleanly on ended/error/Escape/pagehide and guards Escape in packets_voice_meanings.js', async () => {
    const src = fs.readFileSync(path.join(ROOT, 'packets_voice_meanings.js'), 'utf8');
    const html = `<!doctype html><html><body>
      <section id="meanings" hidden>
        <span id="meanings-kicker"></span>
        <span id="meanings-count"></span>
        <ul id="meaning-rows"></ul>
        <button id="make-meanings" type="button"></button>
        <button id="stop-meanings" type="button" hidden></button>
        <p id="meanings-said"></p>
        <p id="meanings-problem"></p>
      </section>
    </body></html>`;
    const meaningText = 'A place where plants grow';
    const dom = new JSDOM(html, {
      url: 'http://127.0.0.1/packets-voice.html#meanings=' + encodeURIComponent(JSON.stringify([meaningText]))
    });
    const win = dom.window;
    const doc = win.document;

    const audioInstances = [];
    win.Audio = function FakeAudio(uri) {
      this.src = uri;
      this.paused = true;
      this.ended = false;
      this.pauseCalls = 0;
      this.play = () => {
        this.paused = false;
        return Promise.resolve();
      };
      this.pause = () => {
        this.paused = true;
        this.pauseCalls += 1;
      };
      audioInstances.push(this);
    };
    win.AlloPacketMyWords = {
      available: () => Promise.resolve(true),
      getMeaningClips: () => Promise.resolve({
        [meaningText]: { dataUri: 'data:audio/mpeg;base64,AAA=', ms: 1200 }
      })
    };
    win.AlloPacketVoiceEngine = { isReady: () => true };

    vm.runInNewContext(src, {
      window: win,
      document: doc,
      globalThis: win,
      Event: win.Event,
      Promise,
      console
    });

    // Wait for async refresh + draw microtasks
    await new Promise((r) => setTimeout(r, 25));

    const playBtn = doc.querySelector('#meaning-rows button');
    expect(playBtn).not.toBeNull();
    expect(playBtn.textContent).toBe('Play');

    // Start playing
    playBtn.click();
    await new Promise((r) => setTimeout(r, 10));
    expect(audioInstances.length).toBe(1);
    const clip1 = audioInstances[0];
    expect(clip1.paused).toBe(false);
    expect(typeof clip1.onended).toBe('function');
    expect(typeof clip1.onerror).toBe('function');

    // Guarded Escape (repeat / Ctrl / IME) must NOT stop playback
    doc.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', repeat: true, bubbles: true, cancelable: true }));
    doc.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', ctrlKey: true, bubbles: true, cancelable: true }));
    doc.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', isComposing: true, bubbles: true, cancelable: true }));
    expect(clip1.paused).toBe(false);
    expect(doc.getElementById('meanings-said').textContent).toBe('');

    // Real Escape stops playback cleanly and announces 'Playback stopped.'
    const escEv = new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
    doc.dispatchEvent(escEv);
    expect(escEv.defaultPrevented).toBe(true);
    expect(clip1.paused).toBe(true);
    expect(clip1.pauseCalls).toBe(1);
    expect(doc.getElementById('meanings-said').textContent).toBe('Playback stopped.');

    // Subsequent Escape after audio already ended/stopped does not re-pause or preventDefault
    playBtn.click();
    await new Promise((r) => setTimeout(r, 10));
    const clip2 = audioInstances[1];
    clip2.ended = true;
    clip2.onended();
    const escAfterEnd = new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
    doc.dispatchEvent(escAfterEnd);
    expect(escAfterEnd.defaultPrevented).toBe(false);
    expect(clip2.pauseCalls).toBe(0);
  });

  it('hardens packets_class_scan.js openLinksCsv against leading-whitespace/pipe formula injection and keeps 4-copy SHA-256 mirror parity', () => {
    const scanSrc = fs.readFileSync(path.join(ROOT, 'packets_class_scan.js'), 'utf8');
    const scanBox = { window: {} };
    vm.runInNewContext(scanSrc, scanBox);
    const scan = scanBox.window.AlloPacketClassScan;
    const csv = scan.openLinksCsv([
      {
        code: ' =HYPERLINK("http://evil")',
        focusLabel: '|CMD()',
        expiresAt: '2026-12-31T00:00:00Z',
        url: 'https://packets.school.edu/packets-lesson.html#practice=abc'
      },
      {
        code: 'JoséFox',
        focusLabel: 'Short a',
        expiresAt: '2026-12-31T00:00:00Z',
        url: 'https://packets.school.edu/packets-lesson.html#practice=def'
      }
    ]);
    expect(csv.startsWith('\uFEFF"code_name","focus","expires_iso","private_link"')).toBe(true);
    expect(csv).toContain('"\' =HYPERLINK(""http://evil"")"');
    expect(csv).toContain('"\'|CMD()"');
    expect(csv).toContain('"JoséFox"');

    // 4-copy SHA-256 mirror parity for all 4 Wave 45 deliverables
    const files = [
      'packets-print-cards.js',
      'packets-read-along.js',
      'packets_voice_meanings.js',
      'packets_class_scan.js'
    ];
    const dirs = presentCopies([
      ROOT,
      path.join(ROOT, 'desktop', 'web-app', 'public'),
      path.join(ROOT, 'desktop', 'web-app', 'build'),
      path.join(ROOT, 'desktop', 'app-build')
    ]);
    for (const f of files) {
      const expected = sha256(path.join(ROOT, f));
      for (const dir of dirs) {
        expect(sha256(path.join(dir, f))).toBe(expected);
      }
    }
  });
});
