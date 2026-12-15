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

describe('Wave 14 Enhancements — Multilingual Copy/Echo Overlap, Present Cards C Shortcut & Scroll Cue, and Sound Studio Progress/Next Unpracticed', () => {
  it('1. Adventure Rubric detectSourceCopyOverlap handles accented Spanish/French, Arabic, CJK, and guillemets/corner-bracket quotes accurately', () => {
    const rubric = require(path.join(ROOT, 'adventure_rubric_module.js'));

    // Spanish unquoted verbatim copy IS detected (previously mangled accented letters!)
    const esSource = 'Los castores construyen presas fuertes con ramas y barro para reducir la velocidad del agua del río y proteger el ecosistema húmedo.';
    const esCopied = 'Los castores construyen presas fuertes con ramas y barro para reducir la velocidad del agua del rio y proteger el ecosistema humedo.';
    const esCheck = rubric.detectSourceCopyOverlap(esCopied, esSource);
    expect(esCheck.wordCount).toBeGreaterThanOrEqual(20);
    expect(esCheck.isExcessiveCopy).toBe(true);

    // French properly quoted with guillemets «...» + own synthesis is NOT penalized!
    const frSource = 'Les castors construisent des barrages solides avec des branches et de la boue pour ralentir le courant de la rivière et protéger les zones humides.';
    const frQuoted = 'Dans le premier paragraphe, l’auteur explique que « Les castors construisent des barrages solides avec des branches et de la boue pour ralentir le courant de la rivière ». Cela montre pourquoi les étangs créés aident les grenouilles et les oiseaux à survivre toute l’année.';
    const frCheck = rubric.detectSourceCopyOverlap(frQuoted, frSource);
    expect(frCheck.isExcessiveCopy).toBe(false);

    // Chinese unquoted verbatim copy IS detected; properly quoted 「...」 + own synthesis is NOT penalized
    const zhSource = '海狸用树枝和泥土建造坚固的水坝来减缓河水流动的速度，从而创造出安全宁静的湿地池塘并保护青蛙和水鸟。';
    const zhCopied = '海狸用树枝和泥土建造坚固的水坝来减缓河水流动的速度，从而创造出安全宁静的湿地池塘并保护青蛙和水鸟。';
    expect(rubric.detectSourceCopyOverlap(zhCopied, zhSource).isExcessiveCopy).toBe(true);

    const zhQuoted = '在第一段中，作者写到「海狸用树枝和泥土建造坚固的水坝来减缓河水流动的速度」。我认为这说明保护自然环境中的关键物种非常重要，因为它们能够改变水流并帮助其他动植物安全成长。';
    expect(rubric.detectSourceCopyOverlap(zhQuoted, zhSource).isExcessiveCopy).toBe(false);

    // Arabic unquoted copy IS detected (previously 0 words!)
    const arSource = 'تبني القنادس سدودا قوية من الأغصان والطين لإبطاء تدفق مياه النهر السريعة وإنشاء برك آمنة تحمي الضفادع والطيور المائية طوال العام.';
    const arCheck = rubric.detectSourceCopyOverlap(arSource, arSource);
    expect(arCheck.wordCount).toBeGreaterThanOrEqual(18);
    expect(arCheck.isExcessiveCopy).toBe(true);
  });

  it('2. Present Cards supports C key to cycle card styles, updates swatches/stage/status, and documents C in Keyboard shortcuts', async () => {
    const dom = new JSDOM('<!doctype html><html><body></body></html>', {
      url: 'https://packets.test/packets-present-export.html',
      runScripts: 'outside-only',
    });
    doms.push(dom);
    const w = dom.window;
    w.eval(read('word_practice_module.js'));

    w.AlloModules.WordPractice.open({
      title: 'Theme Cycle Deck',
      words: [{ word: 'rug', definition: 'A floor mat.' }],
      options: { mode: 'vocabulary', repetitions: 1, shuffle: false, cardTheme: 'paper' },
    });

    const presentBtn = [...w.document.querySelectorAll('button')].find((b) => b.textContent === 'Present');
    presentBtn.click();
    await new Promise((r) => setTimeout(r, 20));

    const player = w.document.querySelector('.awp-player');
    const stage = w.document.querySelector('.awp-stage');
    expect(w.document.querySelector('.awp-key-help').textContent).toContain('C: card style');
    expect(stage.dataset.awpCardTheme).toBe('paper');

    // Press C repeatedly: paper -> cream -> mist -> sage -> midnight -> paper
    const expectedOrder = ['cream', 'mist', 'sage', 'midnight', 'paper'];
    for (const theme of expectedOrder) {
      player.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'c', bubbles: true }));
      expect(stage.dataset.awpCardTheme).toBe(theme);
      expect(player.querySelector(`[data-awp-theme-swatch="${theme}"]`).getAttribute('aria-pressed')).toBe('true');
    }
    expect(w.document.querySelector('.awp-status').textContent).toContain('Card style');
  });

  it('3. Sound Teaching Sequences updates semantic <progress> bar and Next unpracticed button cleanly across words and sounds', () => {
    const dom = new JSDOM('<!doctype html><html><body></body></html>', {
      url: 'https://packets.test/packets-make.html',
      runScripts: 'outside-only',
    });
    doms.push(dom);
    const w = dom.window;
    w.eval(read('packets_sound_teach_lines_en.js'));
    w.eval(read('packets_sound_teach_studio.js'));
    const studio = w.AlloSoundTeachStudio;
    const dict = require(path.join(ROOT, 'word_sounds_phonemes_en.js'));

    studio.open({
      words: ['ship', 'bus', 'ham'],
      dictionary: dict,
      initialMode: 'words',
      loadTeachClips: async () => ({}),
      loadPhonemeClip: async () => '',
      loadWordClip: async () => '',
    });

    const prog = w.document.getElementById('sts-progress');
    const nextUnp = w.document.getElementById('sts-next-unpracticed');
    expect(prog).toBeTruthy();
    expect(prog.hidden).toBe(false);
    expect(prog.max).toBe(3);
    expect(prog.value).toBe(0);
    expect(nextUnp.hidden).toBe(false);
    expect(nextUnp.textContent).toBe('Next unpracticed word');

    // Practice "ship" via Beat 3 sound count (3)
    w.document.querySelector('[data-sts-count-choice="3"]').click();
    expect(prog.value).toBe(1);

    // Click Next unpracticed word -> jumps to "bus"
    nextUnp.click();
    expect(w.document.querySelector('[data-sts-word-tile="bus"]')).toBeTruthy();

    // Practice "bus" (3 sounds) and jump to "ham"
    w.document.querySelector('[data-sts-count-choice="3"]').click();
    expect(prog.value).toBe(2);
    nextUnp.click();
    expect(w.document.querySelector('[data-sts-word-tile="ham"]')).toBeTruthy();
    expect(nextUnp.hidden).toBe(true); // no OTHER unpracticed word left

    // Practice "ham" -> progress reaches 3/3 and pos-note announces "All 3 practiced"
    w.document.querySelector('[data-sts-count-choice="3"]').click();
    expect(prog.value).toBe(3);
    expect(w.document.getElementById('sts-pos-note').textContent).toContain('All 3 practiced');
  });

  it('4. All 5 Wave 14 deliverables have byte-identical 4-copy mirror parity across desktop/', () => {
    const files = [
      'adventure_rubric_module.js',
      'word_practice_ui.js',
      'word_practice_module.js',
      'packets_sound_teach_studio.js',
      'packets-print-cards.css',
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
