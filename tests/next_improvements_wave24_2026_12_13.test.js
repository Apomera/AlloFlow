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

describe('Wave 24 Enhancements — Non-Latin Choice Reconciliation & Giveaway Audit, Present Cards Built-In 0.75x Slow Toggle + L Shortcut & Sound Studio V Swap Shortcut', () => {
  it('1. Adventure Rubric preserves non-Latin (ZH/AR/ES) choiceDesign keys on reorder and flags multilingual virtue/absolute giveaways', () => {
    const rubric = require(path.join(ROOT, 'adventure_rubric_module.js'));

    // Chinese reordered options preserve choiceDesign key instead of dropping to null!
    const zhDesign = [
      { text: '用树枝和泥土加固水坝', tier: 'optimal', rationale: 'Matches ¶2' },
      { text: '立刻拆除整座水坝', tier: 'misconception', rationale: 'Drains wetland' },
    ];
    const zhReordered = rubric.reconcileChoiceDesignForEditedOptions(zhDesign, ['立刻拆除整座水坝', '用树枝和泥土加固水坝']);
    expect(zhReordered).toBeTruthy();
    expect(zhReordered.map((d) => d.tier)).toEqual(['misconception', 'optimal']);

    // Arabic reordered options with harakat differences reconcile cleanly!
    const arDesign = [
      { text: 'تثبيت الفروع بالطين والحجارة', tier: 'optimal' },
      { text: 'ترك المجرى المائي دون سد', tier: 'plausible_distractor' },
    ];
    const arReordered = rubric.reconcileChoiceDesignForEditedOptions(arDesign, ['تَرك المَجرى المائي دون سَد', 'تَثبيت الفروع بالطين والحجارة']);
    expect(arReordered).toBeTruthy();
    expect(arReordered.map((d) => d.tier)).toEqual(['plausible_distractor', 'optimal']);

    // Multilingual giveaway audit catches Spanish virtue & absolute tells + Chinese absolute tell
    const esAudit = rubric.auditChoiceGiveaways({
      options: ['Cuidadosamente revisar la presa', 'Ignorar por completo el río siempre'],
      choiceDesign: [{ tier: 'optimal' }, { tier: 'misconception' }],
    });
    expect(esAudit.giveawayFlags).toContain('virtue_tell');
    expect(esAudit.giveawayFlags).toContain('absolute_tell');

    const zhAudit = rubric.auditChoiceGiveaways({
      options: ['仔细检查溪流中的树枝结构', '从不检查任何水位变化'],
      choiceDesign: [{ tier: 'optimal' }, { tier: 'misconception' }],
    });
    expect(zhAudit.giveawayFlags).toContain('virtue_tell');
    expect(zhAudit.giveawayFlags).toContain('absolute_tell');
  });

  it('2. Present Cards provides a built-in 0.75x slow toggle and L keyboard shortcut (and auto-dedupes when external data-pe-read-slow is present)', async () => {
    const dom = new JSDOM('<!doctype html><html><body></body></html>', {
      url: 'https://packets.test/app.html',
      runScripts: 'outside-only',
    });
    doms.push(dom);
    const w = dom.window;
    w.eval(read('word_practice_module.js'));

    const wav = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=';
    w.AlloModules.WordPractice.open({
      title: 'Wave 24 Built-In Slow Check',
      words: [{
        word: 'ship',
        wordAudio: wav,
        phonemes: [
          { label: 'sh', audio: wav },
          { label: 'i', audio: wav },
          { label: 'p', audio: wav },
        ],
      }],
      options: { mode: 'vocabulary', repetitions: 1, shuffle: false, includeAudio: true },
    });

    [...w.document.querySelectorAll('button')].find((b) => b.textContent === 'Present').click();
    await new Promise((r) => setTimeout(r, 20));

    const player = w.document.querySelector('.awp-player');
    const slowBtn = w.document.querySelector('.awp-controls .awp-slow');
    expect(slowBtn).toBeTruthy();
    expect(slowBtn.hidden).toBe(false);
    expect(slowBtn.textContent).toBe('0.75× slow');
    expect(slowBtn.getAttribute('aria-pressed')).toBe('false');

    // Press 'l' -> toggles 0.75x slow on & sets data-awp-slow="true"
    w.document.querySelector('.awp-stage').dispatchEvent(new w.KeyboardEvent('keydown', { key: 'l', bubbles: true, cancelable: true }));
    expect(player.getAttribute('data-awp-slow')).toBe('true');
    expect(slowBtn.getAttribute('aria-pressed')).toBe('true');
    expect(w.document.querySelector('.awp-status').textContent).toBe('Slow playback (0.75×) on.');

    // Press 'L' again -> toggles back to standard 1.0x
    w.document.querySelector('.awp-stage').dispatchEvent(new w.KeyboardEvent('keydown', { key: 'L', bubbles: true, cancelable: true }));
    expect(player.getAttribute('data-awp-slow')).toBe('false');
    expect(slowBtn.getAttribute('aria-pressed')).toBe('false');

    // Auto-dedupe CSS hides built-in .awp-slow when external [data-pe-read-slow] is injected by packets-present-export.js
    const css = [...w.document.querySelectorAll('style')].map((s) => s.textContent || '').join('\n');
    expect(css).toContain('.awp-controls:has([data-pe-read-slow]) button.awp-slow{display:none}');
  });

  it('3. Sound Teaching Sequences supports V shortcut to swap ear-check choice order in Single-Sound mode (live & offline)', async () => {
    const dom = new JSDOM('<!doctype html><html><body></body></html>', {
      url: 'https://packets.test/packets-make.html',
      runScripts: 'outside-only',
    });
    doms.push(dom);
    const w = dom.window;
    w.eval(read('packets_sound_teach_lines_en.js'));
    w.eval(read('packets_sound_teach_studio.js'));
    const dict = require(path.join(ROOT, 'word_sounds_phonemes_en.js'));

    expect(read('packets_sound_teach_studio.js')).toContain('V swap choices');

    const offlineHtml = await w.AlloSoundTeachStudio.buildBundleTeachHtml({
      title: 'Wave 24 Swap Shortcut Deck',
      words: ['ship', 'bus'],
      dictionary: dict,
    });
    expect(offlineHtml).toContain('V swap choices');

    const offDom = new JSDOM(offlineHtml, { url: 'file:///offline/deck.html', runScripts: 'dangerously' });
    doms.push(offDom);
    const ow = offDom.window;
    const od = ow.document;

    // Default Single-Sound mode: read choice order, press 'v', verify order flipped!
    const before = [...od.querySelectorAll('.choice-btn')].map((b) => b.getAttribute('data-off-correct'));
    expect(before).toHaveLength(2);
    od.dispatchEvent(new ow.KeyboardEvent('keydown', { key: 'v', bubbles: true, cancelable: true }));
    const after = [...od.querySelectorAll('.choice-btn')].map((b) => b.getAttribute('data-off-correct'));
    expect(after).toEqual([before[1], before[0]]);
    expect(od.getElementById('sts-status').textContent).toBe('Swapped choice order.');
  });

  it('4. All 4 Wave 24 deliverables have byte-identical 4-copy mirror parity across desktop/', () => {
    const files = [
      'adventure_rubric_module.js',
      'word_practice_ui.js',
      'word_practice_module.js',
      'packets_sound_teach_studio.js',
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
