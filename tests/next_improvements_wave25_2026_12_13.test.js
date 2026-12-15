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

describe('Wave 25 Enhancements — Unicode Misconception/Spiral Tracking, Multilingual maskWord Protection & L Slow-Audio Shortcut in Checks', () => {
  it('1. Adventure Rubric tracks Chinese & Arabic misconceptions and spiraled mastery across extractPendingMisconceptionsForSpiral, portfolio, and class analytics', () => {
    const rubric = require(path.join(ROOT, 'adventure_rubric_module.js'));

    // 1a. Spaced-retrieval spiral extraction preserves Chinese & Arabic misconceptions instead of stripping to ""
    const zhHistory = [
      { type: 'feedback', choiceEvaluation: { tier: 'misconception', misconceptionTag: '混淆因果关系' } },
      { type: 'feedback', choiceEvaluation: { tier: 'optimal' } },
    ];
    const pendingZh = rubric.extractPendingMisconceptionsForSpiral(zhHistory, { minGap: 1, maxGap: 4 });
    expect(pendingZh.length).toBe(1);
    expect(pendingZh[0].tag).toBe('混淆因果关系');

    // 1b. Portfolio spiral mastery resolves non-Latin spiraledConcept cleanly
    const arAdvItem = {
      type: 'adventure',
      data: {
        snapshot: {
          history: [
            { type: 'feedback', choiceEvaluation: { tier: 'misconception', misconceptionTag: 'الخلط بين السبب والنتيجة' } },
            { type: 'scene', spiraledConcept: 'الخلط بين السبب والنتيجة' },
            { type: 'feedback', choiceEvaluation: { tier: 'optimal' } },
          ],
        },
      },
    };
    const portfolio = rubric.extractAdventureWritingPortfolio(arAdvItem);
    expect(portfolio.spiraledMastered).toEqual(['الخلط بين السبب والنتيجة']);

    // 1c. Teacher Dashboard class analytics aggregates Chinese & Arabic misconceptions (instead of dropping empty keys!)
    const students = [
      {
        history: [{
          type: 'adventure',
          data: { snapshot: { history: [{ type: 'feedback', choiceEvaluation: { tier: 'misconception', misconceptionTag: '混淆因果关系' } }] } },
        }],
      },
      {
        history: [{
          type: 'adventure',
          data: { snapshot: { history: [{ type: 'feedback', choiceEvaluation: { tier: 'misconception', misconceptionTag: '混淆因果关系' } }] } },
        }],
      },
    ];
    const classStats = rubric.aggregateClassAdventureAnalytics(students);
    expect(classStats.classMisconceptions.length).toBeGreaterThanOrEqual(1);
    expect(classStats.classMisconceptions[0].text).toBe('混淆因果关系');
    expect(classStats.classMisconceptions[0].count).toBe(2);
  });

  it('2. Present Cards core.maskWord masks Spanish/French accent-dropping plurals, -z -> -ces, and Arabic definite article forms without leaking answers', () => {
    const dom = new JSDOM('<!doctype html><html><body></body></html>', {
      url: 'https://packets.test/app.html',
      runScripts: 'outside-only',
    });
    doms.push(dom);
    const w = dom.window;
    w.eval(read('word_practice_core.js'));
    const core = w.AlloWordPracticeCore;

    // Spanish accent-dropping plural & -z -> -ces
    expect(core.maskWord('Los corazones laten muy rápido.', 'corazón')).toBe('Los ____ laten muy rápido.');
    expect(core.maskWord('Guarda los lápices en la caja.', 'lápiz')).toBe('Guarda los ____ en la caja.');
    expect(core.maskWord('Las luces iluminan el camino.', 'luz')).toBe('Las ____ iluminan el camino.');
    // French -eau -> -eaux
    expect(core.maskWord('Nous avons visité deux châteaux anciens.', 'château')).toBe('Nous avons visité deux ____ anciens.');
    // Arabic definite article prefix ال
    expect(core.maskWord('يبني القندس سداً قوياً.', 'قندس')).toBe('يبني ____ سداً قوياً.');
    expect(core.maskWord('شاهدت قندس في النهر.', 'القندس')).toBe('شاهدت ____ في النهر.');
    // English irregular/stem-change still intact
    expect(core.maskWord('The leaves fell while hopping.', 'leaf')).toBe('The ____ fell while hopping.');
  });

  it('3. Word Reading Check and Sound Skills Check wire the L keyboard shortcut to 0.75x slow playback and document it in shortcuts', () => {
    const catJs = read('packets-cat.js');
    const catHtml = read('packets-cat.html');
    const scJs = read('packets-sound-check.js');
    const scHtml = read('packets-sound-check.html');

    expect(catJs).toContain("if (ev.key === 'l' || ev.key === 'L')");
    expect(catJs).toContain("var slowBtn = $('cat-slow');");
    expect(catHtml).toContain('L: Slow audio (0.75×)');

    expect(scJs).toContain("if (ev.key === 'l' || ev.key === 'L')");
    expect(scJs).toContain("var slowBtn = $('sc-slow');");
    expect(scHtml).toContain('L: Slow audio (0.75×)');
  });

  it('4. All 7 Wave 25 deliverables have byte-identical 4-copy mirror parity across desktop/', () => {
    const files = [
      'adventure_rubric_module.js',
      'word_practice_core.js',
      'word_practice_module.js',
      'packets-cat.js',
      'packets-cat.html',
      'packets-sound-check.js',
      'packets-sound-check.html',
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
