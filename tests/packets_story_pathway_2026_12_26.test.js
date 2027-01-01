import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const { resolve, present } = require('../packets_story_pathway.js');
const story = require('../packets_story_trail.js');
const read = file => readFileSync(file, 'utf8');
const params = hash => Object.fromEntries(new URLSearchParams(hash.slice(1)));

describe('Guided Pathway links into Story Trail', () => {
  it('follows all 16 links emitted by the Reading controller and their older equivalents', () => {
    const dom = new JSDOM(read('packets-pathway.html'), {
      url: 'https://packets.test/packets-pathway.html#step=5&student=TestReader',
      runScripts: 'outside-only'
    });
    const win = dom.window;
    const doc = win.document;
    try {
      for (const file of ['packets_pathway_bank.js', 'packets_pathway_powerup.js', 'packets_pathway_returns.js', 'packets_pathway_engine.js', 'packets-pathway.js']) {
        win.eval(read(file));
      }
      doc.dispatchEvent(new win.Event('DOMContentLoaded'));
      const link = doc.getElementById('pw-story-trail-link');
      expect(params(link.hash).step).toBe('5');
      for (let step = 1; step <= 16; step++) {
        doc.getElementById('pw-step-select').value = String(step);
        doc.getElementById('pw-jump-step').click();
        expect(link.hidden).toBe(false);
        expect(link.pathname).toBe('/packets-story-trail.html');
        expect(link.href).not.toContain('TestReader');
        const source = params(link.hash);
        const { subject, title, words } = source;
        expect(source).toMatchObject({ pathway: 'reading', step: String(step), subject: step <= 10 ? 'phonics' : 'vocab' });
        const result = resolve(source);
        expect(result.blocked, title).toBe(false);
        expect(result.links[0][0]).toBe('packets-pathway.html#step=' + step);
        const run = story.createStoryRun(result.params);
        const terms = words.split(', ');
        expect(new Set(terms).size).toBe(terms.length);
        if (step <= 10) {
          expect(run.words).toEqual(terms.filter(term => !term.includes(' ')));
          expect(result.phrases).toEqual(terms.filter(term => term.includes(' ')));
        } else {
          expect(run.words).toEqual(terms.map(term => term === 'one clear principle' ? 'principle' : term));
          for (const line of result.params.words.split('\n')) {
            const [word, meaning, sentence] = line.split(' | ');
            expect(meaning.length).toBeGreaterThan(8);
            expect(sentence.match(/___/g)).toHaveLength(1);
            expect(sentence.toLowerCase()).not.toMatch(new RegExp('\\b' + word + '\\b'));
          }
        }
        // Older Reading links omitted PowerUp words and deleted phrase spaces.
        const previous = { subject, title };
        if (step <= 10) previous.words = terms.map(term => term.replace(/ /g, '')).join(', ');
        expect(resolve(previous)).toEqual(result);
      }
    } finally {
      win.close();
    }
  });

  it('matches current Guided Math warm-ups through Step 20 and preserves old lesson titles', () => {
    const bank = require('../packets_math_pathway_bank.js');
    for (const m of bank.MILESTONES) {
      const request = { subject: 'math', pathway: 'math', step: String(m.step), title: 'Step ' + m.step + ': ' + m.name };
      if (m.step === 12) request.words = '14 × 23, 25 × 16';
      const result = resolve(request);
      expect(result.blocked).toBe(false);
      expect(result.links[0][0]).toBe(m.studioHref);
      expect(result.links.at(-1)[0]).toBe('packets-math-pathway.html#step=' + m.step);
      expect(story.createStoryRun(result.params).words.length).toBeGreaterThanOrEqual(2);
      expect(resolve({ ...request, words: '100 + 13, 25 - 8' }).blocked).toBe(true);
    }
    const older = resolve({ subject: 'math', title: 'Step 17: Data & Statistics — Dot Plots, Mean, Median & IQR' });
    expect(older.links[0][0]).toBe('packets-data-teach.html');
    expect(older.links.at(-1)[0]).toBe('packets-math-pathway.html#step=19');
    expect(resolve({ subject: 'math', pathway: 'math', step: '21' }).blocked).toBe(true);
  });

  it('recovers the Guided Math Step 7 title-only URL as equivalent fraction bars', () => {
    const hash = '#subject=math&title=Step%207%3A%20Unit%20Fractions%20%26%20Equivalent%20Fraction%20Bars';
    const result = resolve(params(hash));
    expect(result.blocked).toBe(false);
    expect(result.params).toMatchObject({
      pathway: 'math', subject: 'math', step: '7', skill: 'equivalent-fractions',
      words: '1/2, 1/3, 1/4, 2/3, 3/4, 2/4, 3/6, 4/6, 6/8'
    });
    expect(resolve({ pathway: 'math', step: '7', subject: 'math' })).toEqual(result);
    expect(resolve(result.params)).toEqual(result);
  });

  it.each([
    [1, 'Make-10 & Early Number Jumps', ['4 + 6', '7 + 6']],
    [3, 'Open Number-Line Addition & Subtraction', ['14 + 18', '42 − 17', '23 + 25', '36 − 17']],
    [5, 'Multiplication Arrays & Equal Groups', ['3 × 5', '4 × 6', '6 × 4', '6 × 7']],
    [6, 'Partial Products & Area Models', ['14 × 6', '23 × 4', '35 × 7', '12 × 14']],
    [12, 'Bridge: Two-Digit Area Models & Rational Comparisons', ['14 × 23', '25 × 16']]
  ])('uses the actual Guided Math Step %i calculations', (step, name, expected) => {
    const result = resolve({ subject: 'math', title: 'Step ' + step + ': ' + name });
    expect(result.blocked).toBe(false);
    expect(story.createStoryRun(result.params).words).toEqual(expected);
    expect(result.links.every(([href]) => existsSync(href.split('#')[0]))).toBe(true);
  });

  it.each([
    [2, 'Tens, Ones & Place-Value Trading', 'place-value'],
    [4, 'Three-Digit Place Value & Hundreds Trading', 'place-value'],
    [8, 'Comparing & Adding Fractions Visually', 'fraction'],
    [9, 'Analog Clocks, Elapsed Time & Fraction Lines', 'time'],
    [10, 'Balance-Scale 1- & 2-Step Equations', 'balance'],
    [11, 'Bridge: Signed Integers on the Number Line', 'number-line'],
    [13, 'Bridge: Multi-Step Equations & Inverse Operations', 'balance']
  ])('offers a playable Story Trail math set plus the companion visual lesson for Guided Math Step %i', (step, name, studio) => {
    const result = resolve({ subject: 'math', title: 'Step ' + step + ': ' + name });
    expect(result.blocked).toBe(false);
    expect(result.params).toBeTruthy();
    expect(story.createStoryRun(result.params).words.length).toBeGreaterThan(0);
    expect(result.links[0][0]).toBe('packets-' + studio + '-teach.html');
    expect(result.links.every(([href]) => existsSync(href.split('#')[0]))).toBe(true);
  });

  it('keeps whole phrases playable across lesson changes and restores only its own hidden mount', () => {
    const dom = new JSDOM('<main><div id="mount">Story game</div><details>Setup</details></main>');
    const doc = dom.window.document;
    const mount = doc.getElementById('mount');
    try {
      present(mount, resolve({ pathway: 'math', step: '8' }));
      expect(mount.hidden).toBe(false);
      expect(doc.querySelector('main > details').hidden).toBe(false);
      expect(doc.querySelector('a').getAttribute('href')).toBe('packets-fraction-teach.html#preset=unlike_den_g46');
      for (const [step, phrase] of [[3, 'big red van'], [5, 'crisp wind'], [7, 'near the shore'], [16, 'one clear principle']]) {
        const result = resolve({ pathway: 'reading', step });
        present(mount, result);
        expect(mount.hidden).toBe(false);
        expect(doc.querySelectorAll('#st-pathway-notice')).toHaveLength(1);
        const buttons = [...doc.querySelectorAll('#st-pathway-notice button')];
        const feedback = doc.querySelector('[role="status"]');
        buttons.find(button => button.textContent !== phrase).click();
        expect(feedback.textContent).toContain('Try again');
        buttons.find(button => button.textContent === phrase).click();
        expect(feedback.textContent).toContain(phrase);
        expect(feedback.textContent).not.toContain('___');
        expect(result.params.words).not.toContain(phrase.replace(/ /g, ''));
      }
      present(mount, null);
      expect(doc.getElementById('st-pathway-notice')).toBeNull();
      expect(mount.textContent).toBe('Story game');
      mount.hidden = true;
      present(mount, null);
      expect(mount.hidden).toBe(true);
    } finally {
      dom.window.close();
    }
  });

  it('does not replace ordinary teacher lists or silently accept mismatched assignments', () => {
    const custom = { subject: 'phonics', title: 'Step 5: Consonant Blends', words: 'black, drag, step' };
    expect(resolve(null)).toBeNull();
    expect(resolve(custom)).toBeNull();
    expect(resolve({ subject: 'math', skill: 'equivalent-fractions', words: '1/4, 2/8' })).toBeNull();
    expect(resolve({ ...custom, pathway: 'reading', step: '5' }).blocked).toBe(true);
    expect(resolve({ pathway: 'reading', step: '5', subject: 'math' }).blocked).toBe(true);
    expect(resolve({ pathway: 'math', step: '7', skill: 'multiplication' }).blocked).toBe(true);
    expect(resolve({ pathway: 'math', step: 'constructor' }).blocked).toBe(true);
    const source = Object.freeze({ pathway: 'reading', step: '11', learner: 'TestReader', route: 'bay', seed: 'A' });
    expect(resolve(source).params).toMatchObject(source);
  });
});
