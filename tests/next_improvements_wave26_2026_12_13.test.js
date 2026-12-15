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

describe('Wave 26 Enhancements — Short-Reading Adventure Filter Clear, Offline Check L Shortcut & CAT Audio Watchdog, Arabic Harakat Masking & L Help Docs', () => {
  it('1. Adventure Source Reading Drawers keep the filter & Clear bar visible whenever sourceFilter is active even on <= 4 paragraph readings', () => {
    const srcJsx = read('view_adventure_source.jsx');
    const built = read('view_adventure_module.js');

    // Both choice drawer (numberedSrc) and writing drawer (numberedSource) check length > 4 || sourceFilter
    expect(srcJsx).toContain('{(numberedSrc.paragraphs.length > 4 || sourceFilter) && (');
    expect(srcJsx).toContain('{(numberedSource.paragraphs.length > 4 || sourceFilter) && (');
    expect(built).toMatch(/numberedSrc\.paragraphs\.length\s*>\s*4\s*\|\|\s*sourceFilter/);
    expect(built).toMatch(/numberedSource\.paragraphs\.length\s*>\s*4\s*\|\|\s*sourceFilter/);
  });

  it('2. Standalone offline Word Reading Check and Sound Skills Check wire L to 0.75x slow playback, preserve strict SHA-256 CSP, and include CAT audio stall watchdog', () => {
    const catBuilder = require(path.join(ROOT, 'packet_cat_builder.js'));
    const scBuilder = require(path.join(ROOT, 'packet_sound_check_builder.js'));

    const sampleItems = Array.from({ length: 12 }, (_, i) => ({
      id: `w${i + 1}`,
      word: ['cat', 'map', 'sun', 'hop', 'ship', 'frog', 'cake', 'rain', 'star', 'cloud', 'pilot', 'nature'][i],
      tier: Math.min(8, Math.floor(i / 2) + 1),
      b: -1.5 + i * 0.25,
      audio: 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=',
      distractors: ['bat', 'hat', 'mat'],
    }));
    const catOut = catBuilder.buildOfflineHtml({
      mode: 'adult',
      pool: { poolId: 'wave26', label: 'Wave 26 Pool', items: sampleItems },
    });
    const scOut = scBuilder.buildOfflineHtml({ form: 'A', mode: 'adult', autoPlayVoice: false });

    // Both offline HTML files include strict SHA-256 CSP, L keyboard handler, and title hint
    for (const out of [catOut, scOut]) {
      expect(out.html).toMatch(/script-src 'sha256-[A-Za-z0-9+/=]+'/);
      expect(out.html).toContain('if(ev.key==="l"||ev.key==="L"){var sb=$("b-slow-audio");if(sb&&!sb.hidden&&!sb.disabled){ev.preventDefault();sb.click();return;}}');
      expect(out.html).toContain('Toggle 0.75');
      expect(out.html).toContain('slower audio (L)');
    }

    // Offline Word Reading Check includes duration-calibrated audio stall watchdog cleared in stopAudio
    expect(catOut.html).toContain('audWd=0');
    expect(catOut.html).toContain('activeAudio.onloadedmetadata=null');
    expect(catOut.html).toContain('activeAudio.onloadedmetadata=function(){');
    expect(catOut.html).toContain('Math.max(4500,Math.min(20000,Math.ceil((dur/Math.max(0.5,r))*1000)+1800))');
  });

  it('3. Present Cards core.maskWord masks Arabic harakat-diacriticized words cleanly and Keyboard shortcuts documents L: slow while preserving T/1–9 and C', () => {
    const dom = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>', {
      url: 'https://packets.test/app.html',
      runScripts: 'outside-only',
    });
    doms.push(dom);
    const w = dom.window;
    w.eval(read('word_practice_module.js'));
    const core = w.AlloWordPracticeCore;

    // Arabic harakat / tashkeel & definite article masking
    expect(core.maskWord('يعيش القُنْدُسُ قرب الماء.', 'قندس')).toBe('يعيش ____ قرب الماء.');
    expect(core.maskWord('هذا قُنْدُسٌ صغير.', 'قندس')).toBe('هذا ____ صغير.');
    expect(core.maskWord('يبني قندس سداً قوياً.', 'القُنْدُسُ')).toBe('يبني ____ سداً قوياً.');
    // Non-matching Arabic word sharing prefix is NOT masked
    expect(core.maskWord('هذا عمل قندسي رائع.', 'قندس')).toBe('هذا عمل قندسي رائع.');

    // Keyboard shortcuts help text includes L: slow in both manual and timed modes without dropping T/1–9 or C
    const uiSrc = read('word_practice_ui.js');
    const modSrc = read('word_practice_module.js');
    for (const src of [uiSrc, modSrc]) {
      expect(src).toContain('H/S/B: word/sounds/blend · L: slow · T/1–9: tap sound · C: card style');
    }
    w.AlloModules.WordPractice.open({
      title: 'Wave 26 Shortcuts',
      language: 'English',
      words: [{ word: 'rug', definition: 'A small floor covering.' }],
      options: { mode: 'vocabulary', repetitions: 1, includeAudio: false, autoAdvance: false },
    });
    const overlay = w.document.querySelector('.awp-overlay');
    const presentBtn = [...overlay.querySelectorAll('button')].find((b) => b.textContent === 'Present');
    presentBtn.click();
    const helpText = overlay.querySelector('.awp-key-help p')?.textContent || '';
    expect(helpText).toContain('L: slow');
    expect(helpText).toContain('T/1–9: tap sound');
    expect(helpText).toContain('C: card style');
  });

  it('4. All 6 Wave 26 deliverables have byte-identical 4-copy mirror parity across desktop/', () => {
    const files = [
      'view_adventure_module.js',
      'packet_cat_builder.js',
      'packet_sound_check_builder.js',
      'word_practice_core.js',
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
