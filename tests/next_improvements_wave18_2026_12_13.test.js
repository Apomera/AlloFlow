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

describe('Wave 18 Enhancements — Multilingual Reference/Bibliography Exclusion, Sound Studio N/C Keyboard Parity & Present Cards Round-Complete Recovery', () => {
  it('1. Adventure Rubric omits multilingual bibliography/reference footers across ES/FR/DE/ZH/JA/AR without dropping genuine narrative prose', () => {
    const rubric = require(path.join(ROOT, 'adventure_rubric_module.js'));

    // Spanish soft "Fuentes" followed by numbered academic references -> omitted
    const esWithRefs = [
      'Los castores viven en ríos de bosques fríos y construyen presas resistentes con ramas y barro.',
      'Estas presas frenan la corriente y crean estanques donde habitan peces, ranas y aves acuáticas.',
      'Fuentes',
      '1. García, M. (2021). Ecología de los castores boreales.',
      '2. López, R. (2020). Humedales naturales. https://example.org/humedales',
    ].join('\n\n');
    const esRes = rubric.formatNumberedSource(esWithRefs, 10000);
    expect(esRes.omittedReferenceSection).toBe(true);
    expect(esRes.paragraphs).toHaveLength(2);
    expect(esRes.formatted).not.toContain('García');

    // Spanish soft "Fuentes" followed by genuine narrative body prose -> NOT omitted
    const esWithProse = [
      'El agua dulce es esencial para todos los seres vivos en la montaña.',
      'Fuentes',
      'Las fuentes naturales de agua limpia nacen del deshielo primaveral en las cumbres altas. Estas corrientes frías alimentan ríos enteros durante el verano y mantienen verdes los valles.',
    ].join('\n\n');
    const esSafe = rubric.formatNumberedSource(esWithProse, 10000);
    expect(esSafe.omittedReferenceSection).toBe(false);
    expect(esSafe.formatted).toContain('Las fuentes naturales de agua limpia');

    // French hard "Bibliographie" -> omitted
    const frNum = rubric.formatNumberedSource([
      'Les castors modifient les ruisseaux pour créer des zones humides stables.',
      'Bibliographie',
      'Dupont, A. (2019). Les castors d’Europe.',
    ].join('\n\n'), 10000);
    expect(frNum.omittedReferenceSection).toBe(true);
    expect(frNum.paragraphs).toHaveLength(1);

    // German hard "Literaturverzeichnis" -> omitted
    const deNum = rubric.formatNumberedSource([
      'Biber bauen Dämme aus Ästen und Schlamm, um ruhige Teiche anzulegen.',
      'Literaturverzeichnis',
      'Müller, K. (2021). Feuchtgebiete in Mitteleuropa.',
    ].join('\n\n'), 10000);
    expect(deNum.omittedReferenceSection).toBe(true);
    expect(deNum.paragraphs).toHaveLength(1);

    // Chinese hard "参考文献" -> omitted
    const zhNum = rubric.formatNumberedSource([
      '海狸用树枝和泥土建造坚固的水坝，使浅溪变成安静的池塘。',
      '参考文献：',
      '1. 王明（2021）。海狸与湿地生态。',
    ].join('\n\n'), 10000);
    expect(zhNum.omittedReferenceSection).toBe(true);
    expect(zhNum.paragraphs).toHaveLength(1);

    // Japanese soft "出典" with full-width bullet/year -> omitted
    const jaNum = rubric.formatNumberedSource([
      'ビーバーは枝や泥を使って川の流れをせき止め、安全な池を作ります。',
      '出典',
      '・田中太郎（2022）湿地の生態系とビーバー',
    ].join('\n\n'), 10000);
    expect(jaNum.omittedReferenceSection).toBe(true);
    expect(jaNum.paragraphs).toHaveLength(1);

    // Arabic soft "المصادر" with Arabic-Indic numeral & year -> omitted
    const arNum = rubric.formatNumberedSource([
      'تبني القنادس سدوداً متينة من الأغصان والطين لإنشاء برك عميقة وآمنة.',
      'المصادر',
      '١. أحمد محمود (2022). القنادس والبيئة المائية.',
    ].join('\n\n'), 10000);
    expect(arNum.omittedReferenceSection).toBe(true);
    expect(arNum.paragraphs).toHaveLength(1);
    expect(arNum.formatted).not.toContain('أحمد محمود');
  });

  it('2. Sound Teaching Sequences supports N (next unpracticed) and C (contrast) keyboard parity in both live and offline decks', async () => {
    const dom = new JSDOM('<!doctype html><html><body></body></html>', {
      url: 'https://packets.test/packets-make.html',
      runScripts: 'outside-only',
    });
    doms.push(dom);
    const w = dom.window;
    w.eval(read('packets_sound_teach_lines_en.js'));
    w.eval(read('packets_sound_teach_studio.js'));
    const dict = require(path.join(ROOT, 'word_sounds_phonemes_en.js'));

    // Live keyboard hint documents N next unpracticed
    const src = read('packets_sound_teach_studio.js');
    expect(src).toContain('N next unpracticed');

    // Offline deck has .key-hint + N next unpracticed jump + C contrast sound shortcut
    const offlineHtml = await w.AlloSoundTeachStudio.buildBundleTeachHtml({
      title: 'Wave 18 Offline Deck',
      words: ['ship', 'bus'],
      dictionary: dict,
    });
    expect(offlineHtml).toContain('class="key-hint no-print"');
    expect(offlineHtml).toContain('N next unpracticed');
    expect(offlineHtml).toContain('C contrast');

    const offDom = new JSDOM(offlineHtml, { url: 'file:///offline/deck.html', runScripts: 'dangerously' });
    doms.push(offDom);
    const ow = offDom.window;
    const od = ow.document;

    // Switch to Lesson words mode, mark 'ship' done, press 'n' -> moves to 'bus'
    od.getElementById('off-mode-words').click();
    expect(od.querySelector('.tile').textContent).toBe('ship');
    od.querySelector('[data-off-count-choice="3"]').click();
    ow.document.dispatchEvent(new ow.KeyboardEvent('keydown', { key: 'n', bubbles: true, cancelable: true }));
    expect(od.querySelector('.tile').textContent).toBe('bus');
    expect(od.getElementById('sts-status').textContent).toContain('Moved to next unpracticed word: "bus"');

    // Pressing 'n' again while 'bus' is the only remaining unpracticed word reports helpful status
    ow.document.dispatchEvent(new ow.KeyboardEvent('keydown', { key: 'n', bubbles: true, cancelable: true }));
    expect(od.getElementById('sts-status').textContent).toBe('This is the last unpracticed word.');

    // Mark 'bus' done too, then press 'n' -> reports all practiced
    od.querySelector('[data-off-count-choice="3"]').click();
    ow.document.dispatchEvent(new ow.KeyboardEvent('keydown', { key: 'n', bubbles: true, cancelable: true }));
    expect(od.getElementById('sts-status').textContent).toBe('All lesson words are practiced.');
  });

  it('3. Present Cards supports ArrowLeft recovery, R (Start review), N (New round), and C (Card style) on the Round Complete screen', async () => {
    const dom = new JSDOM('<!doctype html><html><body></body></html>', {
      url: 'https://packets.test/packets-present-export.html',
      runScripts: 'outside-only',
    });
    doms.push(dom);
    const w = dom.window;
    w.eval(read('word_practice_module.js'));

    w.AlloModules.WordPractice.open({
      title: 'Round Recovery Deck',
      words: [
        { word: 'dam', definition: 'A wall across water.' },
        { word: 'rug', definition: 'A soft floor mat.' },
      ],
      options: { mode: 'vocabulary', repetitions: 1, shuffle: false, includeAudio: false },
    });
    [...w.document.querySelectorAll('button')].find((b) => b.textContent === 'Present').click();
    await new Promise((r) => setTimeout(r, 20));

    const press = (key) => {
      const target = w.document.activeElement || w.document.body;
      target.dispatchEvent(new w.KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
    };

    // Mark card 1 ('dam') for review, advance through card 2 onto Round Complete
    w.document.querySelector('.awp-review').click();
    w.document.querySelector('.awp-next').click();
    w.document.querySelector('.awp-next').click();
    const roundPanel = w.document.querySelector('.awp-round-actions');
    const roundHeading = roundPanel.querySelector('h2');
    expect(roundHeading.hidden).toBe(false);
    expect(w.document.querySelector('.awp-next').disabled).toBe(true);

    // ArrowLeft recovers cleanly back onto Card 2 of 2
    press('ArrowLeft');
    expect(roundHeading.hidden).toBe(true);
    expect(w.document.querySelector('.awp-progress').textContent).toBe('Card 2 of 2');
    expect(w.document.querySelector('.awp-next').disabled).toBe(false);

    // Return to Round Complete -> C cycles card theme, R starts review of marked word ('dam')
    w.document.querySelector('.awp-next').click();
    expect(roundHeading.hidden).toBe(false);
    press('c');
    expect(w.document.querySelector('.awp-stage').dataset.awpCardTheme).toBe('cream');
    press('r');
    expect(roundHeading.hidden).toBe(true);
    expect(w.document.querySelector('.awp-progress').textContent).toBe('Card 1 of 1');
    expect(w.document.querySelector('.awp-word').textContent).toBe('dam');

    // Finish the 1-card review round, press N -> starts a fresh 2-card round
    w.document.querySelector('.awp-next').click();
    expect(roundHeading.hidden).toBe(false);
    press('n');
    expect(roundHeading.hidden).toBe(true);
    expect(w.document.querySelector('.awp-progress').textContent).toBe('Card 1 of 2');
  });

  it('4. All 4 Wave 18 deliverables have byte-identical 4-copy mirror parity across desktop/', () => {
    const files = [
      'adventure_rubric_module.js',
      'packets_sound_teach_studio.js',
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
