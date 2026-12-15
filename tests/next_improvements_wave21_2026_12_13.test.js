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

describe('Wave 21 Enhancements — CJK Writing Task Preservation & Multilingual Non-Effort Check, Present Cards Active Timer Indicator & Sound Studio Print Session Markers', () => {
  it('1. Adventure Rubric preserves concise Chinese/Japanese writing prompts and flags multilingual non-effort placeholders cleanly', () => {
    const rubric = require(path.join(ROOT, 'adventure_rubric_module.js'));

    // Concise Chinese prompt (16 chars, < 22 Latin threshold) must be preserved instead of replaced by English fallback
    const zhTask = rubric.validateAndNormalizeWritingTask(
      { archetype: 'textual_proof', prompt: '结合第一段说明海狸如何建造水坝。' },
      '森林河流里水位正在上升。你需要决定是否加固木堤。'
    );
    expect(zhTask.prompt).toBe('结合第一段说明海狸如何建造水坝。');

    // Concise Japanese prompt (15 chars) preserved
    const jaTask = rubric.validateAndNormalizeWritingTask(
      { archetype: 'causal_explanation', prompt: '第1段落をもとにダムの役割を説明せよ。' },
      '川の流れが速くなっています。'
    );
    expect(jaTask.prompt).toBe('第1段落をもとにダムの役割を説明せよ。');

    // Multilingual non-effort placeholders receive non_effort nudge across ES/FR/DE/ZH/JA/AR
    for (const sample of ['no sé', 'je ne sais pas', 'ich weiß nicht', '不知道', '分かりません', 'لا أعرف', 'تخطي']) {
      const check = rubric.checkPreflightEffort(sample, { gradeBand: '68', rigorMode: 'standards' });
      expect(check.ok, `expected "${sample}" to fail preflight`).toBe(false);
      expect(check.warningCode, `expected "${sample}" to be non_effort`).toBe('non_effort');
    }
  });

  it('2. Present Cards Timed mode exposes data-awp-running on .awp-timer and data-awp-timer-active on .awp-stage', async () => {
    const dom = new JSDOM('<!doctype html><html><body></body></html>', {
      url: 'https://packets.test/packets-present-export.html',
      runScripts: 'outside-only',
    });
    doms.push(dom);
    const w = dom.window;
    w.eval(read('word_practice_module.js'));

    w.AlloModules.WordPractice.open({
      title: 'Timed Mode Deck',
      words: [
        { word: 'dam', definition: 'A wall across moving water.' },
        { word: 'rug', definition: 'A soft floor mat.' },
      ],
      options: { mode: 'vocabulary', autoAdvance: true, intervalSeconds: 5, repetitions: 1, shuffle: false, includeAudio: false },
    });

    [...w.document.querySelectorAll('button')].find((b) => b.textContent === 'Present').click();
    await new Promise((r) => setTimeout(r, 20));

    const timerBtn = w.document.querySelector('.awp-timer');
    const stage = w.document.querySelector('.awp-stage');
    expect(timerBtn).toBeTruthy();
    expect(timerBtn.dataset.awpRunning).toBe('false');
    expect(stage.hasAttribute('data-awp-timer-active')).toBe(false);

    // Start timer -> active indicator lights up on both button and stage
    timerBtn.click();
    expect(timerBtn.dataset.awpRunning).toBe('true');
    expect(timerBtn.textContent).toBe('Pause timer');
    expect(stage.dataset.awpTimerActive).toBe('true');
    expect(stage.style.getPropertyValue('--awp-timer-ms')).toBe('5000ms');

    // Pause timer -> clears active indicator cleanly
    timerBtn.click();
    expect(timerBtn.dataset.awpRunning).toBe('false');
    expect(timerBtn.textContent).toBe('Start timer');
    expect(stage.hasAttribute('data-awp-timer-active')).toBe(false);

    const css = [...w.document.querySelectorAll('style')].map((s) => s.textContent || '').join('\n');
    expect(css).toContain('button.awp-timer[data-awp-running=true]');
    expect(css).toContain('@keyframes awpTimerPulse');
  });

  it('3. Sound Teaching Sequences reflects practiced (✓) and Ask-again (! ... [Ask again]) markers on the printable Elkonin sheet', async () => {
    const dom = new JSDOM('<!doctype html><html><body></body></html>', {
      url: 'https://packets.test/packets-make.html',
      runScripts: 'outside-only',
    });
    doms.push(dom);
    const w = dom.window;
    w.eval(read('packets_sound_teach_lines_en.js'));
    w.eval(read('packets_sound_teach_studio.js'));
    const dict = require(path.join(ROOT, 'word_sounds_phonemes_en.js'));

    const offlineHtml = await w.AlloSoundTeachStudio.buildBundleTeachHtml({
      title: 'Wave 21 Print Sheet Deck',
      words: ['ship', 'bus'],
      dictionary: dict,
    });
    const offDom = new JSDOM(offlineHtml, { url: 'file:///offline/deck.html', runScripts: 'dangerously' });
    doms.push(offDom);
    const ow = offDom.window;
    const od = ow.document;

    od.getElementById('off-mode-words').click();
    // Before practice/flagging, terms stay plain
    const initialTerms = [...od.querySelectorAll('.print-word-row strong')].map((n) => n.textContent);
    expect(initialTerms).toEqual(['ship', 'bus']);

    // Flag 'ship' as Ask again (M), jump to 'bus' (N), mark 'bus' practiced -> print grid updates immediately without tab switch!
    od.getElementById('off-flag-missed').click();
    ow.document.dispatchEvent(new ow.KeyboardEvent('keydown', { key: 'n', bubbles: true, cancelable: true }));
    od.querySelector('[data-off-count-choice="3"]').click();

    const updatedTerms = [...od.querySelectorAll('.print-word-row strong')].map((n) => n.textContent);
    expect(updatedTerms).toEqual(['! ship [Ask again]', '✓ bus']);
  });

  it('4. All 4 Wave 21 deliverables have byte-identical 4-copy mirror parity across desktop/', () => {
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
