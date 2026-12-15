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

describe('Wave 27 Enhancements — CAT Instruction Watchdog, Sound Studio & Audio Companion Key Hardening + Universal L Slow Alias, and Adventure Short-Reading Clear Focus Recovery', () => {
  it('1. CAT createInstructionPlayer recovers from stalled instruction audio via a duration-calibrated watchdog (live & offline HTML) without holding back the test word', () => {
    vi.useFakeTimers();
    const catBuilder = require(path.join(ROOT, 'packet_cat_builder.js'));
    const wav = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=';
    let paused = 0;
    const mockAudio = {
      duration: 1.4,
      src: '',
      onended: null,
      onerror: null,
      onloadedmetadata: null,
      pause() { paused++; },
      play() { return Promise.resolve(); },
    };
    const ins = catBuilder.createInstructionPlayer({ main: wav }, () => mockAudio);
    let wordReleased = 0;
    ins.play(['main'], () => { wordReleased++; });

    // Simulate metadata load; clip stalls and never fires onended or onerror
    expect(typeof mockAudio.onloadedmetadata).toBe('function');
    mockAudio.onloadedmetadata();
    vi.advanceTimersByTime(4900);
    expect(wordReleased).toBe(0);
    vi.advanceTimersByTime(200);
    expect(wordReleased).toBe(1);
    expect(paused).toBeGreaterThanOrEqual(1);

    // Calling stop() cancels the watchdog so then() never runs after cancellation
    let cancelledRan = 0;
    ins.play(['main'], () => { cancelledRan++; });
    ins.stop();
    vi.advanceTimersByTime(20000);
    expect(cancelledRan).toBe(0);

    // Offline CAT HTML embeds the updated watchdog + strict SHA-256 CSP
    const sampleItems = Array.from({ length: 12 }, (_, i) => ({
      id: `w${i + 1}`,
      word: ['cat', 'map', 'sun', 'hop', 'ship', 'frog', 'cake', 'rain', 'star', 'cloud', 'pilot', 'nature'][i],
      tier: Math.min(8, Math.floor(i / 2) + 1),
      b: -1.5 + i * 0.25,
      audio: wav,
      distractors: ['bat', 'hat', 'mat'],
    }));
    const offline = catBuilder.buildOfflineHtml({
      mode: 'student',
      pool: { poolId: 'w27', label: 'Wave 27 Pool', items: sampleItems },
      instructionClips: { main: wav },
    });
    expect(offline.html).toMatch(/script-src 'sha256-[A-Za-z0-9+/=]+'/);
    expect(offline.html).toContain('Math.max(5000, Math.min(25000, Math.ceil(dur * 1000) + 2000))');
  });

  it('2. Sound Teaching Sequences and Worksheet Audio Companion guard IME/repeat/tab-Space and support universal L slow-audio alias alongside S (live + offline)', () => {
    const stsSrc = read('packets_sound_teach_studio.js');
    const pcSrc = read('packets-print-cards.js');

    // Offline & live Sound Teaching Sequences: IME/repeat/contentEditable/role-tab Space guard + S/L slow alias
    expect(stsSrc).toContain('e.repeat || e.isComposing || e.keyCode === 229');
    expect(stsSrc).toContain('t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)');
    expect(stsSrc).toContain('k === "s" || k === "S" || k === "l" || k === "L"');
    expect(stsSrc).toContain('Slow playback (0.75x) on.');
    expect(stsSrc).toContain('S/L slow');
    expect(stsSrc).toContain('ev.repeat || ev.ctrlKey || ev.metaKey || ev.altKey || ev.isComposing || ev.keyCode === 229');
    expect(stsSrc).toContain("k === 's' || k === 'S' || k === 'l' || k === 'L'");

    // Offline & live Worksheet Audio Companion: repeat guard + S/L slow alias
    expect(pcSrc).toContain('if(e.repeat||e.ctrlKey||e.metaKey||e.altKey||e.isComposing||e.keyCode===229)return;');
    expect(pcSrc).toContain('e.key==="s"||e.key==="S"||e.key==="l"||e.key==="L"');
    expect(pcSrc).toContain('if (event.repeat || event.ctrlKey || event.metaKey || event.altKey || event.isComposing || event.keyCode === 229) return;');
    expect(pcSrc).toContain("event.key === 's' || event.key === 'S' || event.key === 'l' || event.key === 'L'");
  });

  it('3. Adventure Source Reading Drawers restore keyboard focus to the drawer <summary> when clearing filters on short (<= 4 paragraph) readings via Escape or Clear', () => {
    const srcJsx = read('view_adventure_source.jsx');
    const built = read('view_adventure_module.js');

    expect(srcJsx).toContain('if (numberedSrc.paragraphs.length <= 4)');
    expect(srcJsx).toContain('if (numberedSource.paragraphs.length <= 4)');
    expect(srcJsx).toContain("det.querySelector('summary')");
    expect(built).toMatch(/numberedSrc\.paragraphs\.length\s*<=\s*4/);
    expect(built).toMatch(/numberedSource\.paragraphs\.length\s*<=\s*4/);
    expect(built).toMatch(/querySelector\(['"]summary['"]\)/);
  });

  it('4. All 4 Wave 27 deliverables have byte-identical 4-copy mirror parity across desktop/', () => {
    const files = [
      'packet_cat_builder.js',
      'packets_sound_teach_studio.js',
      'packets-print-cards.js',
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
