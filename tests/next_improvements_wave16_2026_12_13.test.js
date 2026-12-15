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

describe('Wave 16 Enhancements — Present Sentence Winning-Choice Highlight & Round Stats, Multilingual Heading Exclusion, and Sound Skills Check Missed-Words Handoff', () => {
  it('1. Present Cards highlights the winning Sentence choice button and shows Practiced N cards round summary', async () => {
    const dom = new JSDOM('<!doctype html><html><body></body></html>', {
      url: 'https://packets.test/packets-present-export.html',
      runScripts: 'outside-only',
    });
    doms.push(dom);
    const w = dom.window;
    w.eval(read('word_practice_module.js'));

    w.AlloModules.WordPractice.open({
      title: 'Sentence Practice Deck',
      words: [
        {
          word: 'dam',
          sentenceActivity: {
            prompt: 'Beavers build a ___ to slow moving water.',
            answer: 'dam',
            choices: ['rug', 'dam', 'ship'],
          },
        },
        {
          word: 'rug',
          sentenceActivity: {
            prompt: 'The puppy slept on the soft ___.',
            answer: 'rug',
            choices: ['rug', 'dam', 'ship'],
          },
        },
      ],
      options: { mode: 'sentence', repetitions: 1, shuffle: false },
    });

    [...w.document.querySelectorAll('button')].find((b) => b.textContent === 'Present').click();
    await new Promise((r) => setTimeout(r, 20));

    // Wrong choice gets data-awp-tried="true", winning choice gets data-awp-correct="true" + solved feedback
    const choices = [...w.document.querySelectorAll('.awp-choices button')];
    const wrongBtn = choices.find((b) => b.textContent === 'rug');
    const rightBtn = choices.find((b) => b.textContent === 'dam');
    wrongBtn.click();
    expect(wrongBtn.dataset.awpTried).toBe('true');
    expect(rightBtn.hasAttribute('data-awp-correct')).toBe(false);

    rightBtn.click();
    expect(rightBtn.dataset.awpCorrect).toBe('true');
    expect(w.document.querySelector('.awp-feedback').dataset.awpSolved).toBe('true');

    // Mark card 1 for review, advance to card 2, finish round -> round stats shows practiced + marked count
    w.document.querySelector('.awp-review').click();
    w.document.querySelector('.awp-next').click();
    w.document.querySelector('.awp-next').click();

    const stats = w.document.querySelector('.awp-round-stats');
    expect(stats.hidden).toBe(false);
    expect(stats.textContent).toBe('Practiced 2 cards · 1 marked for review');
  });

  it('2. Adventure Rubric formatNumberedSource excludes Spanish, French, and German headings and question subheaders from [¶N] numbering', () => {
    const rubric = require(path.join(ROOT, 'adventure_rubric_module.js'));

    const esPassage = [
      'Introducción',
      'Los castores viven cerca de los ríos y arroyos de los bosques del norte, donde usan ramas y barro para modificar su entorno natural.',
      '¿Cómo construyen los castores sus presas?',
      'Primero cortan ramas pequeñas con sus dientes fuertes y las apilan entre las piedras hasta frenar la corriente del agua y formar un estanque tranquilo.',
      'Resumen',
      'Gracias a estos estanques seguros, las ranas, los peces y las aves acuáticas encuentran alimento y refugio durante todas las estaciones del año.',
    ].join('\n\n');

    const esNum = rubric.formatNumberedSource(esPassage, 10000);
    expect(esNum.paragraphs).toHaveLength(3);
    expect(esNum.headings.map((h) => h.text)).toEqual(['Introducción', '¿Cómo construyen los castores sus presas?', 'Resumen']);
    expect(esNum.formatted).toContain('[¶1] Los castores');
    expect(esNum.formatted).toContain('[¶2] Primero cortan');
    expect(esNum.formatted).toContain('[¶3] Gracias a estos');

    const frPassage = [
      'Chapitre 1: Les zones humides',
      'Les castors transforment de petits ruisseaux en étangs profonds qui retiennent l’eau de pluie pendant les périodes sèches.',
      'Comment ces barrages aident-ils la faune ?',
      'L’eau calme offre un abri sûr aux amphibiens, aux insectes et aux oiseaux aquatiques qui dépendent de ces milieux riches.',
      'Conclusion',
      'Protéger les castors permet donc de restaurer naturellement des écosystèmes fragiles sans construire de grandes infrastructures humaines.',
    ].join('\n\n');

    const frNum = rubric.formatNumberedSource(frPassage, 10000);
    expect(frNum.paragraphs).toHaveLength(3);
    expect(frNum.headings.map((h) => h.text)).toEqual(['Chapitre 1: Les zones humides', 'Comment ces barrages aident-ils la faune ?', 'Conclusion']);

    const dePassage = [
      'Einleitung',
      'Biber bauen aus Ästen, Steinen und Schlamm stabile Dämme, die schnell fließende Bäche verlangsamen und kleine Teiche entstehen lassen.',
      'Warum sind Biberdämme für Feuchtgebiete wichtig?',
      'Durch das ruhige Wasser finden Frösche, Fische und Wasservögel das ganze Jahr über Schutz sowie ausreichend Nahrung im Uferbereich.',
      'Zusammenfassung',
      'Deshalb gelten Biber als wichtige Baumeister der Natur, deren Arbeit die Artenvielfalt ganzer Flusslandschaften dauerhaft stärkt.',
    ].join('\n\n');

    const deNum = rubric.formatNumberedSource(dePassage, 10000);
    expect(deNum.paragraphs).toHaveLength(3);
    expect(deNum.headings.map((h) => h.text)).toEqual(['Einleitung', 'Warum sind Biberdämme für Feuchtgebiete wichtig?', 'Zusammenfassung']);
  });

  it('3. Sound Skills Check (packets-sound-check.js) carries missed words into #sc-open-teach, #sc-open-script, and #sc-make-practice', () => {
    const src = read('packets-sound-check.js');
    expect(src).toContain('var scMissedWords = [];');
    expect(src).toContain("var scRehearsePrefix = scMissedWords.length ? ('rehearse=' + encodeURIComponent(scMissedWords.join(',')) + '&') : '';");
    expect(src).toContain("if (teachLink) teachLink.href = 'packets-make.html#' + scRehearsePrefix + 'activities='");
  });

  it('4. All 4 Wave 16 deliverables have byte-identical 4-copy mirror parity across desktop/', () => {
    const files = [
      'word_practice_ui.js',
      'word_practice_module.js',
      'adventure_rubric_module.js',
      'packets-sound-check.js',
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
