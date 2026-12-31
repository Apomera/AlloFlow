import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const trailEngine = require('../packets_story_trail.js');
const ROOT = process.cwd();

function mountInDom(config, extraOpts = {}) {
  const dom = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>', {
    url: 'http://localhost/packets-story-trail.html',
  });
  const { window } = dom;
  const host = window.document.getElementById('host');
  const spoken = [];
  window.__stSpeakFallback = (text, onDone) => {
    spoken.push(String(text || ''));
    if (typeof onDone === 'function') onDone();
    return true;
  };
  const ctrl = trailEngine.mountStoryTrail(host, Object.assign({
    initialConfig: config,
    speakFallback: window.__stSpeakFallback,
  }, extraOpts));
  return { dom, window, doc: window.document, host, ctrl, spoken };
}

describe('Story Trail Wave 2 — Leg A (Math & Vocab integrity)', () => {
  it('prevents math_missing audio and SVG visuals from leaking the hidden operand', () => {
    expect(trailEngine.factWords('6 + 4', 'missing', 'b')).toEqual(['six', 'plus', 'blank', 'equals', 'ten']);
    expect(trailEngine.factWords('6 * 4', 'missing', 'a')).toEqual(['blank', 'times', 'four', 'equals', 'twenty', 'four']);
    expect(trailEngine.factWords('14 - 6', 'missing', 'b')).toEqual(['fourteen', 'minus', 'blank', 'equals', 'eight']);
    expect(trailEngine.factWords('24 / 4', 'missing', 'b')).toEqual(['twenty', 'four', 'divided', 'by', 'blank', 'equals', 'six']);

    const dom = new JSDOM('<!doctype html><html><body></body></html>');
    const divSvg = trailEngine.buildMathVisualSvg(dom.window.document, '24 / 4', 'missing', { missingSlot: 'b' });
    expect(divSvg).toBeTruthy();
    expect(divSvg.getAttribute('data-st-math-visual')).toBe('missing');
    expect(divSvg.getAttribute('data-st-math-kind')).toBe('missing-balance');
    expect(divSvg.textContent).toContain('24');
    expect(divSvg.textContent).toContain('6');
    expect(divSvg.textContent).toContain('?');
    expect(divSvg.textContent).not.toMatch(/\b4\b/);
    expect(divSvg.getAttribute('aria-label')).not.toMatch(/\b4\b/);
    expect(divSvg.outerHTML).not.toContain('style=');

    // Mount live math trail at Lighthouse Stop 3 and verify math_missing hint & retries stay unknown-safe
    const { host, ctrl } = mountInDom({
      subject: 'math',
      words: '6 + 4, 8 + 5, 14 - 6, 24 / 4, 6 * 4, 9 + 3',
      stop1: 'brook',
      stop2: 'garden',
      stop3: 'lighthouse',
      seed: 'w2-missing-1',
    });
    host.querySelector('[data-st-action="start-trail"]').click();
    // Solve Stop 1 and Stop 2, then Stop 3 trial 0 to reach Stop 3 trial 1 (math_missing)
    let foundMissing = false;
    let mSceneIdx = 0;
    let mTrialIdx = 0;
    for (let guard = 0; guard < 50; guard++) {
      const run = ctrl.getCurrentRun();
      const enterBtn = host.querySelector('[data-st-action="enter-stop"]');
      if (enterBtn) { enterBtn.click(); mSceneIdx += 1; mTrialIdx = 0; continue; }
      const nextBtn = host.querySelector('[data-st-action="next-trial"]');
      if (nextBtn) { nextBtn.click(); mTrialIdx += 1; continue; }
      const beacon = host.querySelector('[data-st-beacon-card="1"]');
      if (beacon && beacon.textContent.includes('___')) {
        foundMissing = true;
        const factBtn = host.querySelector('[data-st-fact-audio]');
        expect(factBtn).toBeTruthy();
        expect(factBtn.getAttribute('data-st-fact-audio')).toBe('missing');

        const activeTrial = run.scenes[2].trials.find((t) => t.activity === 'math_missing' && t.masked === beacon.textContent);
        expect(activeTrial).toBeTruthy();

        // Hint shows unknown-safe missing balance visual
        host.querySelector('[data-st-action="show-hint"]').click();
        const hintSvg = host.querySelector('.st-feedback-boxes [data-st-math-visual]');
        expect(hintSvg).toBeTruthy();
        expect(hintSvg.getAttribute('data-st-math-visual')).toBe('missing');
        expect(hintSvg.textContent).not.toContain('trays');

        // Two wrong attempts trigger unknown-safe micro-model
        const wrongBtns = [...host.querySelectorAll('[data-st-choice]')].filter((b) => b.getAttribute('data-st-choice') !== activeTrial.target);
        wrongBtns[0].click();
        const retrySvg = host.querySelector('.st-feedback-boxes [data-st-math-visual]');
        expect(retrySvg.getAttribute('data-st-math-visual')).toBe('missing');
        wrongBtns[1].click();
        const microSvg = host.querySelector('.st-model [data-st-math-visual]');
        expect(microSvg).toBeTruthy();
        expect(microSvg.getAttribute('data-st-math-visual')).toBe('missing');
        break;
      }
      // Auto-solve non-missing trials
      const choices = [...host.querySelectorAll('[data-st-choice]')];
      const cur = run.scenes[mSceneIdx]?.trials[mTrialIdx];
      const right = choices.find((b) => cur && b.getAttribute('data-st-choice') === cur.target) || choices[0];
      right.click();
    }
    expect(foundMissing).toBe(true);
  });

  it('prevents 2-miss adaptive micro-models from leaking hidden vocab words or Math Train target', () => {
    const vbInfo = trailEngine.buildAdaptiveMicroModelInfo(
      { word: 'unhappy', activity: 'vocab_build', scene: 'bridge', parts: ['un-', 'happy'], vocabDef: 'feeling sad or upset', hint: 'Start with "un-" and join 2 word parts in order.' },
      'vocab',
      're- + happy',
      {}
    );
    expect(vbInfo.morphParts).toEqual([]);
    expect(vbInfo.stepTip).not.toContain('un- + happy');
    expect(vbInfo.stepTip.toLowerCase()).not.toContain('unhappy');
    expect(vbInfo.clueText).not.toContain('un-');

    const vcInfo = trailEngine.buildAdaptiveMicroModelInfo(
      { word: 'unhappy', activity: 'vocab_context', scene: 'meadow', vocabDef: 'feeling sad or upset', hint: 'Meaning clue: feeling sad or upset' },
      'vocab',
      'preview',
      {}
    );
    expect(vcInfo.morphParts).toEqual([]);
    expect(vcInfo.stepTip).not.toContain('un- + happy');

    // Non-hidden vocab_meaning on Brook may still show morphParts
    const vmInfo = trailEngine.buildAdaptiveMicroModelInfo(
      { word: 'unhappy', activity: 'vocab_meaning', scene: 'brook', hint: 'Think of how unhappy is used.' },
      'vocab',
      'to look before',
      {}
    );
    expect(vmInfo.morphParts).toEqual(['un-', 'happy']);

    // Math Train (Engine #10) must not render the target rail car ten-frame
    const trainInfo = trailEngine.buildAdaptiveMicroModelInfo(
      { word: '6 + 4', activity: 'math_rehearsal', scene: 'train', masked: 'Engine #10', hint: 'Work out each car.' },
      'math',
      '7 + 2',
      {}
    );
    expect(trainInfo.showMathManipulative).toBe(false);
    expect(trainInfo.factExpr).toBe('');
    expect(trainInfo.stepTip).not.toContain('6 + 4');

    // math_missing micro-model must stay unknown-safe
    const missInfo = trailEngine.buildAdaptiveMicroModelInfo(
      { word: '8 + 5', activity: 'math_missing', scene: 'lighthouse', masked: '8 + ___ = 13', missingSlot: 'b', hint: 'Think: 8 plus what number equals 13?' },
      'math',
      '4',
      {}
    );
    expect(missInfo.mathVisualMode).toBe('missing');
    expect(missInfo.stepTip).not.toMatch(/\b5\b/);
  });

  it('generates dynamic op-matched non-leaking worked examples for math_bridge, math_family, and math_missing', () => {
    const fam = trailEngine.modelForTrial({ word: '6 + 4', activity: 'math_family', scene: 'meadow' }, 'math');
    expect(fam.expr).not.toBe('6 + 4');
    expect(fam.title).not.toContain('6 + 4');
    expect(fam.title).toContain('\u2194');

    const miss = trailEngine.modelForTrial({ word: '6 + 4', activity: 'math_missing', scene: 'lighthouse' }, 'math');
    expect(miss.expr).not.toBe('6 + 4');
    expect(miss.title).not.toContain('6 + ___ = 10');
    expect(miss.title).toContain('___');

    const missMul = trailEngine.modelForTrial({ word: '3 * 4', activity: 'math_missing', scene: 'lighthouse' }, 'math');
    expect(missMul.expr).not.toBe('3 \u00d7 4');
    expect(missMul.title).toContain('\u00d7');

    const brAdd = trailEngine.modelForTrial({ word: '8 + 5', activity: 'math_bridge', scene: 'bridge' }, 'math');
    expect(brAdd.expr).not.toBe('8 + 5');
    expect(brAdd.title).toContain('+');

    const brSub = trailEngine.modelForTrial({ word: '14 - 6', activity: 'math_bridge', scene: 'bridge' }, 'math');
    expect(brSub.expr).not.toBe('14 \u2212 6');
    expect(brSub.title).toContain('\u2212');
    expect(brSub.text).toContain('\u2212');
  });

  it('supports trailFraction decks cleanly across all 4 Word Wall study modes', () => {
    const { doc, host } = mountInDom({
      subject: 'math',
      words: '1/2, 1/3, 3/4, 2/6',
      stop1: 'brook',
      stop2: 'crates',
      stop3: 'lantern',
      seed: 'w2-ww-frac-1',
    });
    const wwBtn = host.querySelector('[data-st-action="open-word-wall"]');
    expect(wwBtn).toBeTruthy();
    wwBtn.click();
    const dlg = doc.querySelector('[data-st-wordwall-dialog="1"]');
    expect(dlg).toBeTruthy();

    // 1. Flip Cards front & back
    const frontCard = dlg.querySelector('[data-st-flashcard="1"]');
    expect(frontCard).toBeTruthy();
    expect(frontCard.querySelector('.st-fraction-strip')).toBeTruthy();
    expect(frontCard.querySelector('[data-st-ww-hear="1"]').textContent).toBe('Hear fraction');
    dlg.querySelector('[data-st-ww-flip="1"]').click();
    const backCard = dlg.querySelector('[data-st-flashcard="1"]');
    expect(backCard.textContent).not.toContain('Say the sounds smoothly');
    expect(backCard.textContent).toContain('Equivalent fraction');
    expect(backCard.querySelectorAll('.st-fraction-strip').length).toBe(2);

    // 2. Quick Quiz
    dlg.querySelector('[data-st-ww-mode="quiz"]').click();
    const quizCard = dlg.querySelector('[data-st-ww-quiz="1"]');
    expect(quizCard.querySelector('.st-fraction-strip')).toBeTruthy();
    const qOpts = [...quizCard.querySelectorAll('[data-st-ww-quiz-opt]')].map((b) => b.getAttribute('data-st-ww-quiz-opt'));
    expect(qOpts.length).toBeGreaterThanOrEqual(3);
    expect(qOpts.every((o) => /^\d+\/\d+$/.test(o))).toBe(true);
    expect(qOpts).not.toContain('ship');
    expect(qOpts).not.toContain('frog');

    // 3. Match Pairs
    dlg.querySelector('[data-st-ww-mode="match"]').click();
    const matchCards = [...dlg.querySelectorAll('[data-st-ww-match-card]')];
    expect(matchCards.length).toBe(8);
    expect(matchCards.every((c) => /^\d+\/\d+$/.test(c.getAttribute('data-st-match-pair')))).toBe(true);

    // 4. Spell & Build
    dlg.querySelector('[data-st-ww-mode="build"]').click();
    const buildCard = dlg.querySelector('[data-st-ww-build="1"]');
    const buildWord = buildCard.getAttribute('data-st-ww-build-word');
    expect(/^\d+\/\d+$/.test(buildWord)).toBe(true);
    expect(buildCard.querySelector('.st-fraction-strip')).toBeTruthy();
    const parts = [buildWord.split('/')[0], '/', buildWord.split('/')[1]];
    parts.forEach((p) => {
      const tile = [...dlg.querySelectorAll('[data-st-ww-tile]:not(:disabled)')].find((b) => b.getAttribute('data-st-ww-tile-text') === p);
      expect(tile).toBeTruthy();
      tile.click();
    });
    expect(dlg.querySelector('.st-ww-quiz-feedback.is-right')).toBeTruthy();
  });

  it('fixes Fraction Stop 2 duplicate 1/2, Math Crates firstSplit hint, Clock 12:00 dial, and Vocab Bridge/Meadow Hear direction', () => {
    // 1. Fraction Stop 2 has no duplicate '1/2' and places '1/2' first
    const rFrac = trailEngine.createStoryRun({
      subject: 'math',
      words: '1/2, 2/4, 3/6, 1/3, 2/6, 3/4',
      stop1: 'brook',
      stop2: 'crates',
      stop3: 'lantern',
      seed: 'w2-frac-dup-1',
    });
    const stop2Words = rFrac.scenes[1].trials.map((t) => t.word);
    expect(stop2Words[0]).toBe('1/2');
    expect(stop2Words.filter((w) => w === '1/2').length).toBe(1);

    // 2. Math Crates all-make-10 preserves firstSplit hint (does not say compare the result)
    const rMake10 = trailEngine.createStoryRun({
      subject: 'math',
      words: '6+4, 7+3, 8+2, 5+5, 9+1, 1+9, 2+8, 3+7',
      stop1: 'train',
      stop2: 'crates',
      stop3: 'lantern',
      seed: 'w2-make10-1',
    });
    expect(rMake10.scenes[1].bins.map((b) => b.id)).toEqual(['a-le5', 'a-gt5']);
    rMake10.scenes[1].trials.forEach((t) => {
      expect(t.hint).toContain('first number');
      expect(t.hint).not.toContain('compare the result');
    });

    // 3. Clock Stop 2 target 12:00 does not open pre-solved at 12:00
    const { host: cHost, ctrl: cCtrl } = mountInDom({
      subject: 'math',
      words: '12:00, 2:00, 6:30, 11:30',
      stop1: 'brook',
      stop2: 'crates',
      stop3: 'lantern',
      seed: 'w2-clock-12',
    });
    cHost.querySelector('[data-st-action="start-trail"]').click();
    let checkedTwelve = false;
    let cSceneIdx = 0;
    let cTrialIdx = 0;
    for (let g = 0; g < 45; g++) {
      const enter = cHost.querySelector('[data-st-action="enter-stop"]');
      if (enter) { enter.click(); cSceneIdx += 1; cTrialIdx = 0; continue; }
      const next = cHost.querySelector('[data-st-action="next-trial"]');
      if (next) { next.click(); cTrialIdx += 1; continue; }
      const prompt = cHost.querySelector('.st-prompt')?.textContent || '';
      if (prompt.includes('twelve o\u2019clock')) {
        const status = cHost.querySelector('.st-board-status');
        expect(status).toBeTruthy();
        expect(status.textContent).not.toContain('12:00');
        expect(status.textContent).toContain('6:00');
        checkedTwelve = true;
        break;
      }
      const run = cCtrl.getCurrentRun();
      const cur = run.scenes[cSceneIdx]?.trials[cTrialIdx];
      const btn = [...cHost.querySelectorAll('[data-st-choice]')].find((b) => cur && b.getAttribute('data-st-choice') === cur.target)
        || cHost.querySelector('[data-st-choice]');
      btn.click();
    }
    expect(checkedTwelve).toBe(true);

    // 4. Vocab Bridge (vocab_build) and Meadow (vocab_context) render Hear direction
    const { host: vHost, ctrl: vCtrl, spoken: vSpoken } = mountInDom({
      subject: 'vocab',
      words: trailEngine.MORPH_VOCAB_ENTRIES,
      stop1: 'bridge',
      stop2: 'meadow',
      stop3: 'lighthouse',
      seed: 'w2-vocab-dir-1',
    });
    vHost.querySelector('[data-st-action="start-trail"]').click();
    const bridgeDir = vHost.querySelector('[data-st-read-clue="1"]');
    expect(bridgeDir).toBeTruthy();
    expect(bridgeDir.textContent).toBe('Hear direction');
    bridgeDir.click();
    expect(vSpoken[vSpoken.length - 1]).toContain('Build the word plank by plank');
    const bTrial0 = vCtrl.getCurrentRun().scenes[0].trials[0];
    expect(vSpoken[vSpoken.length - 1].toLowerCase()).not.toContain(bTrial0.word);

    // Advance through Bridge Stop 1 to Meadow Stop 2 (vocab_context)
    for (let g = 0; g < 40; g++) {
      const enter = vHost.querySelector('[data-st-action="enter-stop"]');
      if (enter) { enter.click(); continue; }
      const next = vHost.querySelector('[data-st-action="next-trial"]');
      if (next) { next.click(); continue; }
      const plankWrap = vHost.querySelector('[data-st-plank-builder="1"]');
      if (plankWrap) {
        const promptTxt = vHost.querySelector('.st-prompt').textContent;
        const tr = vCtrl.getCurrentRun().scenes[0].trials.find((t) => t.prompt === promptTxt);
        tr.parts.forEach((p) => {
          const tb = [...vHost.querySelectorAll('.st-plank-tile:not(:disabled)')].find((b) => b.getAttribute('data-st-choice') === p);
          tb.click();
        });
        continue;
      }
      // Now at Meadow vocab_context
      const meadowDir = vHost.querySelector('[data-st-read-clue="1"]');
      expect(meadowDir).toBeTruthy();
      expect(meadowDir.textContent).toBe('Hear direction');
      meadowDir.click();
      expect(vSpoken[vSpoken.length - 1]).toContain('blank');
      // Verify retry shows Meaning clue instead of duplicating blank sentence
      const trM = vCtrl.getCurrentRun().scenes[1].trials[0];
      const wrongM = [...vHost.querySelectorAll('[data-st-choice]')].find((b) => b.getAttribute('data-st-choice') !== trM.target);
      wrongM.click();
      expect(vHost.querySelector('.st-feedback-boxes').textContent).toContain('Meaning clue:');
      break;
    }

    // 5. Zero speechSynthesis tokens invariant (M15)
    const src = fs.readFileSync(path.join(ROOT, 'packets_story_trail.js'), 'utf8');
    expect(src).not.toMatch(/speechSynthesis/);
  });
});

describe('Story Trail Wave 2 — Leg B (Phonics integrity)', () => {
  it('enforces phoneme invariance on Brook/Orchard sound-swap clues across variable-sound studies', () => {
    const normSound = (s) => (s === 'ur' || s === 'ir' ? 'er' : s);
    const variableSets = [
      ['snow', 'grow', 'slow', 'glow', 'cow', 'town', 'down', 'brown', 'low', 'now', 'bow'],
      ['team', 'leaf', 'seat', 'clean', 'bread', 'head', 'great', 'break', 'read', 'dead'],
      ['moon', 'food', 'spoon', 'room', 'book', 'foot', 'wood', 'good', 'boot', 'cook', 'cool'],
      ['thin', 'thick', 'path', 'moth', 'this', 'that', 'them', 'these'],
      ['cat', 'cake', 'city', 'race', 'gum', 'goat', 'gem', 'page', 'cage', 'get', 'gap'],
      ['ship', 'chip', 'chin', 'shin', 'shop', 'chop', 'chat', 'shut'],
      ['cape', 'tape', 'kite', 'bite', 'hope', 'rope', 'cone', 'bone'],
    ];

    let checkedSwaps = 0;
    for (const pool of variableSets) {
      for (let s = 1; s <= 6; s++) {
        const run = trailEngine.createStoryRun({
          subject: 'phonics',
          words: pool.join(', '),
          stop1: 'brook',
          stop2: 'garden',
          stop3: 'lantern',
          seed: 'w2-swap-' + pool[0] + '-' + s,
        });
        for (const sc of run.scenes.slice(0, 2)) {
          for (const tr of sc.trials) {
            if (!tr.clueWord || !tr.swapFrom || !tr.swapTo) continue;
            checkedSwaps += 1;
            const a = trailEngine.soundLabels(tr.clueWord).map(normSound);
            const b = trailEngine.soundLabels(tr.word).map(normSound);
            expect(a.length).toBe(b.length);
            let diffs = 0;
            for (let i = 0; i < a.length; i++) {
              if (a[i] !== b[i]) diffs += 1;
            }
            expect(diffs).toBe(1);
          }
        }
      }
    }
    expect(checkedSwaps).toBeGreaterThan(0);

    // Specifically verify classic invalid pairs are never generated as swaps
    const rng = trailEngine.mulberry32(trailEngine.hashSeed('w2-invalid-swaps'));
    for (const [target, pool] of [
      ['now', ['low', 'bow', 'now']],
      ['head', ['read', 'head']],
      ['bread', ['break', 'bread']],
      ['food', ['foot', 'good', 'wood', 'food']],
      ['this', ['thin', 'thick', 'this']],
      ['cage', ['cat', 'cage']],
      ['gem', ['gum', 'get', 'gem']],
    ]) {
      for (let k = 0; k < 10; k++) {
        const info = trailEngine.buildPhonicsClueInfo(target, pool, rng, 'stone', false);
        if (info.clueWord && info.swapFrom && info.swapTo) {
          const a = trailEngine.soundLabels(info.clueWord).map(normSound);
          const b = trailEngine.soundLabels(target).map(normSound);
          let diffs = 0;
          for (let i = 0; i < Math.max(a.length, b.length); i++) if (a[i] !== b[i]) diffs += 1;
          expect(diffs).toBe(1);
        }
      }
    }
  });

  it('gives accurate silent-e vowel coaching hints on Brook and Orchard silent-e pairs', () => {
    const run = trailEngine.createStoryRun({
      subject: 'phonics',
      words: 'cap, cape, tap, tape, kit, kite, hop, hope, bit, bite',
      stop1: 'brook',
      stop2: 'garden',
      stop3: 'lantern',
      seed: 'w2-silente-hint-1',
    });
    let checked = 0;
    for (const sc of run.scenes.slice(0, 2)) {
      for (const tr of sc.trials) {
        if (!tr.clueWord) continue;
        if (tr.clueWord + 'e' === tr.word || tr.word + 'e' === tr.clueWord) {
          checked += 1;
          expect(tr.hint).not.toMatch(/Change just the middle part/i);
          expect(tr.hint).toMatch(/silent e/i);
          expect(tr.hint).not.toContain('"' + tr.word + '"');
        }
      }
    }
    expect(checked).toBeGreaterThanOrEqual(4);
  });

  it('omits false spelling claims on cross-spelling Meadow rhymes and excludes pattern-matching distractors', () => {
    const sets = [
      ['team', 'leaf', 'seat', 'clean', 'bread', 'head', 'great', 'break'],
      ['thin', 'thick', 'path', 'moth', 'this', 'that', 'them', 'these'],
      ['star', 'farm', 'corn', 'fork', 'fern', 'bird', 'turn', 'curl'],
      ['huge', 'write', 'that', 'feather', 'cake', 'shine', 'tree', 'sheep'],
    ];
    let crossRimeCount = 0;
    let patternCount = 0;
    for (const words of sets) {
      for (let s = 1; s <= 5; s++) {
        const run = trailEngine.createStoryRun({
          subject: 'phonics',
          words: words.join(', '),
          stop1: 'brook',
          stop2: 'meadow',
          stop3: 'lantern',
          seed: 'w2-meadow-' + words[0] + '-' + s,
        });
        const meadow = run.scenes[1];
        for (const tr of meadow.trials) {
          if (tr.activity !== 'pattern_match') continue;
          if (tr.matchKind === 'rime') {
            if (!tr.anchorWord.endsWith(tr.highlightPart)) {
              crossRimeCount += 1;
              expect(tr.prompt).not.toMatch(/same -/);
              expect(tr.hint).not.toMatch(/same -/);
            }
          } else if (tr.matchKind === 'pattern') {
            patternCount += 1;
            const wrong = tr.choices.filter((c) => c !== tr.word);
            if (tr.sharedPattern === 'Digraph th') {
              wrong.forEach((c) => expect(c).not.toContain('th'));
            }
            if (tr.sharedPattern === 'Silent-e (VCe)') {
              wrong.forEach((c) => expect(/[^e]e$/.test(c) && c.length >= 4 && /[aeiou][^aeiou]e$/.test(c)).toBe(false));
            }
          }
        }
      }
    }
    expect(crossRimeCount).toBeGreaterThan(0);
    expect(patternCount).toBeGreaterThan(0);
  });

  it('uses grapheme-family foils and blocks real-word completions in Lantern missing_letter', () => {
    const forbiddenRealWords = new Set(['pack', 'rash', 'cash', 'no', 'waves', 'tries', 'dogs', 'wishes']);
    const cases = [
      { words: 'cat, cup, cake, corn, city, cent, face, race', seed: 'w2-ml-c' },
      { words: 'gum, gate, goat, gift, gem, giant, page, cage', seed: 'w2-ml-g' },
      { words: 'night, light, bright, sight, high, fight', seed: 'w2-ml-igh' },
      { words: 'claw, draw, saw, paw, jaw, raw', seed: 'w2-ml-aw' },
      { words: 'new, few, blew, grew, flew, stew', seed: 'w2-ml-ew' },
      { words: 'wished, washed, waved, cleaned, ended, painted, tried, stopped', seed: 'w2-ml-past' },
      { words: 'cats, cups, dogs, bees, dishes, boxes, buses, wishes', seed: 'w2-ml-pl' },
    ];
    let awMasked = false;
    let familyChecked = 0;
    for (const c of cases) {
      for (let i = 1; i <= 6; i++) {
        const run = trailEngine.createStoryRun({
          subject: 'phonics',
          words: c.words,
          stop1: 'brook',
          stop2: 'crates',
          stop3: 'lantern',
          seed: c.seed + '-' + i,
        });
        for (const tr of run.scenes[2].trials) {
          if (tr.activity !== 'missing_letter') continue;
          expect(tr.choices.length).toBe(4);
          if (tr.word === 'claw') {
            expect(tr.target).toBe('aw');
            expect(tr.masked).toBe('cl___');
            awMasked = true;
          }
          if (['ce', 'ge', 'igh', 'ew', 'aw'].includes(tr.target)) {
            familyChecked += 1;
            expect(tr.choices).not.toContain('sh');
            expect(tr.choices).not.toContain('ch');
            expect(tr.choices).not.toContain('ck');
          }
          tr.choices.forEach((choice) => {
            if (choice === tr.target) return;
            const filled = tr.masked.replace('___', choice);
            expect(forbiddenRealWords.has(filled)).toBe(false);
          });
        }
      }
    }
    expect(awMasked).toBe(true);
    expect(familyChecked).toBeGreaterThan(0);
  });

  it('guards Lighthouse star_spell foils against real English words and preserves zero speechSynthesis tokens', () => {
    const realWordFoils = new Set([
      'teem', 'tern', 'spat', 'coke', 'boar', 'bawl', 'pare', 'pox',
      'begs', 'bids', 'bets', 'balls', 'bulls', 'buys', 'bases', 'cots',
    ]);
    const decks = [
      'team, leaf, seat, clean, bread, head, great, break',
      'star, farm, corn, fork, fern, bird, turn, curl',
      'plan, clap, flip, slip, stop, spot, frog, drum',
      'cake, bear, bowl, bare, box, cent, bell, bees',
      'bags, beds, bells, boys, buses, cats, cups, dogs',
    ];
    let starCount = 0;
    for (const words of decks) {
      for (let s = 1; s <= 6; s++) {
        const run = trailEngine.createStoryRun({
          subject: 'phonics',
          words,
          stop1: 'bridge',
          stop2: 'meadow',
          stop3: 'lighthouse',
          seed: 'w2-star-' + s + '-' + words.slice(0, 4),
        });
        for (const tr of run.scenes[2].trials) {
          if (tr.activity !== 'star_spell') continue;
          starCount += 1;
          expect(tr.choices.length).toBe(4);
          tr.choices.forEach((choice) => {
            if (choice === tr.word) return;
            expect(realWordFoils.has(choice)).toBe(false);
          });
        }
      }
    }
    expect(starCount).toBeGreaterThan(0);

    const src = fs.readFileSync(path.join(ROOT, 'packets_story_trail.js'), 'utf8');
    expect(src).not.toMatch(/speechSynthesis/);
  });
});

describe('Story Trail Wave 2 — Leg C (Data Safety, Cross-Tab Sync & Exports)', () => {
  it('preserves dailyCozy in backups, accepts unencrypted progress-backup envelopes, and restores encrypted backups via [data-st-backup-passcode]', async () => {
    const today = new Date();
    const dateKey = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
    const state = {
      day: 4,
      unlockedIds: ['brass-lamp', 'herb-box'],
      placed: {
        workbench: { itemId: 'brass-lamp', zone: 'workbench', words: ['ship', 'chip'], title: 'Digraphs', seed: 'd1', day: 2 },
      },
      dailyCozy: { date: dateKey, trail: true, story: true, explore: false },
    };

    // 1. dailyCozy round-trip in exportCottageBackup -> importCottageBackup
    const rawBackup = trailEngine.exportCottageBackup(state);
    expect(rawBackup.cottage.dailyCozy).toEqual({ date: dateKey, trail: true, story: true, explore: false });
    const legacyRestored = trailEngine.importCottageBackup(JSON.stringify(rawBackup));
    expect(legacyRestored.ok).toBe(true);
    expect(legacyRestored.cottage.dailyCozy).toEqual({ date: dateKey, trail: true, story: true, explore: false });

    // 2. Unencrypted alloflow-progress-backup envelope accepted by importCottageBackup
    const plainEnv = await trailEngine.encryptProgressBackup(null, rawBackup, '');
    expect(plainEnv.kind).toBe('alloflow-progress-backup');
    expect(plainEnv.encrypted).toBe(false);
    const plainRestored = trailEngine.importCottageBackup(JSON.stringify(plainEnv));
    expect(plainRestored.ok).toBe(true);
    expect(plainRestored.cottage.day).toBe(4);
    expect(plainRestored.cottage.unlockedIds).toEqual(['brass-lamp', 'herb-box']);
    expect(plainRestored.cottage.dailyCozy.story).toBe(true);

    // 3. Encrypted alloflow-progress-backup returns encrypted_backup in sync importCottageBackup
    //    and restores cleanly on an unlocked browser via Portfolio [data-st-backup-passcode]
    const encEnv = await trailEngine.encryptProgressBackup(globalThis, rawBackup, 'cozy-pass-42');
    expect(encEnv.encrypted).toBe(true);
    expect(trailEngine.importCottageBackup(JSON.stringify(encEnv))).toEqual({ ok: false, reason: 'encrypted_backup' });

    const { window: win, doc, host, ctrl } = mountInDom({
      subject: 'phonics',
      words: 'ship, chip, chin, shin',
      seed: 'w2-enc-restore',
    });
    if (!win.crypto || !win.crypto.subtle) {
      Object.defineProperty(win, 'crypto', { value: globalThis.crypto, configurable: true });
    }
    // Open My Progress -> Teacher tab (no local passcode lock set -> sessionPasscode is '')
    host.querySelector('[data-st-action="open-progress"]').click();
    const dlg = doc.querySelector('[data-st-progress-dialog="1"]');
    expect(dlg).toBeTruthy();
    dlg.querySelector('[data-st-progress-tab="teacher"]').click();

    const passInput = dlg.querySelector('[data-st-backup-passcode="1"]');
    expect(passInput).toBeTruthy();
    expect(passInput.getAttribute('aria-label')).toBeTruthy();
    passInput.value = 'cozy-pass-42';

    const fileInput = dlg.querySelector('[data-st-action="import-progress-backup"]');
    expect(fileInput).toBeTruthy();
    const fakeFile = {
      size: JSON.stringify(encEnv).length,
      text: () => Promise.resolve(JSON.stringify(encEnv)),
    };
    Object.defineProperty(fileInput, 'files', { value: [fakeFile], configurable: true });
    fileInput.dispatchEvent(new win.Event('change', { bubbles: true }));

    // Poll up to 1500ms for async WebCrypto PBKDF2 + AES-GCM decryption (avoids load flakes)
    let after = ctrl.getCottageState();
    const deadline = Date.now() + 1500;
    while (after.day !== 4 && Date.now() < deadline) {
      await new Promise((resolve) => setTimeout(resolve, 25));
      after = ctrl.getCottageState();
    }
    expect(after.day).toBe(4);
    expect(after.unlockedIds).toEqual(['brass-lamp', 'herb-box']);
    expect(after.dailyCozy.trail).toBe(true);
    expect(after.dailyCozy.story).toBe(true);
  });

  it('reconciles pendingCottageSync before finishRun & placePendingItem, clamps activeRoom, and syncs all UDL HUD controls', () => {
    const { window: win, host, ctrl } = mountInDom({
      subject: 'phonics',
      words: 'ship, chip, chin, shin',
      stop1: 'brook',
      stop2: 'crates',
      stop3: 'lantern',
      seed: 'w2-sync-1',
    });

    // 1. Start a trail in Tab 1; simulate Tab 2 saving progress while Tab 1 is mid-trail
    host.querySelector('[data-st-action="start-trail"]').click();
    const tab2State = {
      day: 3,
      unlockedIds: ['herb-box'],
      placed: {
        window: { itemId: 'herb-box', zone: 'window', words: ['cat', 'hat'], title: 'Tab 2 Errand', seed: 't2-1', day: 2 },
      },
      memories: {
        'herb-box': { words: ['cat', 'hat'], title: 'Tab 2 Errand', seed: 't2-1', day: 2, subject: 'phonics' },
      },
      log: [
        { day: 2, date: '2026-12-28', sessionId: 'tab2-sess-1', title: 'Tab 2 Errand', subject: 'phonics', firstTryPct: 100, itemName: 'Window Herb Box', seed: 't2-1' },
      ],
    };
    trailEngine.saveCottageState(win, tab2State);
    win.dispatchEvent(new win.StorageEvent('storage', { key: trailEngine.STORE_KEY }));

    // Complete Tab 1 trail -> finishRun must merge Tab 2's state instead of overwriting it
    let sIdx = 0;
    let tIdx = 0;
    for (let guard = 0; guard < 60; guard++) {
      if (host.querySelector('[data-st-action="place-pending"]')) break;
      const enter = host.querySelector('[data-st-action="enter-stop"]');
      if (enter) { enter.click(); sIdx += 1; tIdx = 0; continue; }
      const next = host.querySelector('[data-st-action="next-trial"]');
      if (next) { next.click(); tIdx += 1; continue; }
      const run = ctrl.getCurrentRun();
      const cur = run.scenes[sIdx]?.trials[tIdx];
      const choices = [...host.querySelectorAll('[data-st-choice]')];
      const right = choices.find((b) => cur && b.getAttribute('data-st-choice') === cur.target) || choices[0];
      right.click();
    }
    expect(host.querySelector('[data-st-action="place-pending"]')).toBeTruthy();

    const afterFinish = ctrl.getCottageState();
    expect(afterFinish.unlockedIds).toContain('herb-box');
    expect(afterFinish.placed.window?.itemId).toBe('herb-box');
    expect(afterFinish.log.some((e) => e.sessionId === 'tab2-sess-1')).toBe(true);

    // Simulate Tab 2 placing another item while Tab 1 still has pendingItemId before placement
    const tab2After = Object.assign({}, afterFinish, {
      unlockedIds: [...afterFinish.unlockedIds, 'patchwork-rug'],
      placed: Object.assign({}, afterFinish.placed, {
        rug: { itemId: 'patchwork-rug', zone: 'rug', words: ['sun', 'run'], title: 'Tab 2 Rug', seed: 't2-2', day: 3 },
      }),
    });
    trailEngine.saveCottageState(win, tab2After);
    win.dispatchEvent(new win.StorageEvent('storage', { key: trailEngine.STORE_KEY }));

    host.querySelector('[data-st-action="place-pending"]').click();
    const afterPlace = ctrl.getCottageState();
    expect(afterPlace.unlockedIds).toContain('herb-box');
    expect(afterPlace.unlockedIds).toContain('patchwork-rug');
    expect(afterPlace.placed.window?.itemId).toBe('herb-box');
    expect(afterPlace.placed.rug?.itemId).toBe('patchwork-rug');

    // 2. Unlock Observatory, switch to Observatory tab, then simulate Tab 2 resetting cottage to Day 1
    const obsState = {
      day: 7,
      unlockedIds: ['brass-lamp', 'herb-box', 'patchwork-rug', 'story-shelf', 'copper-kettle', 'star-map'],
      placed: {
        workbench: { itemId: 'brass-lamp', zone: 'workbench', words: ['ship'], title: 'A', seed: '1', day: 1 },
        window: { itemId: 'herb-box', zone: 'window', words: ['chip'], title: 'B', seed: '2', day: 2 },
        rug: { itemId: 'patchwork-rug', zone: 'rug', words: ['chin'], title: 'C', seed: '3', day: 3 },
        bookshelf: { itemId: 'story-shelf', zone: 'bookshelf', words: ['shin'], title: 'D', seed: '4', day: 4 },
        hearth: { itemId: 'copper-kettle', zone: 'hearth', words: ['shop'], title: 'E', seed: '5', day: 5 },
        wall: { itemId: 'star-map', zone: 'wall', words: ['chop'], title: 'F', seed: '6', day: 6 },
      },
    };
    trailEngine.saveCottageState(win, obsState);
    win.dispatchEvent(new win.StorageEvent('storage', { key: trailEngine.STORE_KEY }));
    const obsTab = host.querySelector('[data-st-room="observatory"]');
    expect(obsTab.disabled).toBe(false);
    obsTab.click();
    expect(host.querySelector('[data-st-room="observatory"]').getAttribute('aria-pressed')).toBe('true');

    // Tab 2 resets cottage -> activeRoom must clamp back to 'cottage'
    trailEngine.saveCottageState(win, { day: 1, unlockedIds: [], placed: {} });
    win.dispatchEvent(new win.StorageEvent('storage', { key: trailEngine.STORE_KEY }));
    expect(host.querySelector('[data-st-room="observatory"]').disabled).toBe(true);
    expect(host.querySelector('[data-st-room="cottage"]').getAttribute('aria-pressed')).toBe('true');
    expect(host.querySelector('.st-cottage-svg')).toBeTruthy();

    // 3. onUdlStorage updates [data-st-rate], [data-st-font-choice], Display & pace (N), and slowAudio accurately
    trailEngine.saveUdlPrefs(win, {
      sound: true,
      readAloud: false,
      audioRate: 0.75,
      slowAudio: true,
      readFont: 'friendly',
      largePrint: true,
      duskMode: true,
    });
    win.dispatchEvent(new win.StorageEvent('storage', { key: trailEngine.UDL_STORE_KEY }));
    expect(host.querySelector('[data-st-rate="0.75"]').getAttribute('aria-pressed')).toBe('true');
    expect(host.querySelector('[data-st-rate="0.8"]').getAttribute('aria-pressed')).toBe('false');
    expect(host.querySelector('[data-st-rate="1"]').getAttribute('aria-pressed')).toBe('false');
    expect(host.querySelector('[data-st-font-choice="friendly"]').getAttribute('aria-pressed')).toBe('true');
    expect(host.querySelector('[data-st-font-choice="sans"]').getAttribute('aria-pressed')).toBe('false');
    expect(host.querySelector('[data-st-udl="largePrint"]').getAttribute('aria-pressed')).toBe('true');
    expect(host.querySelector('[data-st-udl="duskMode"]').getAttribute('aria-pressed')).toBe('true');
    const moreBtn = host.querySelector('[data-st-hud-more="1"]');
    expect(moreBtn.getAttribute('data-st-active-count')).toBe('4');
    expect(moreBtn.textContent).toBe('Display & pace (4)');
  });

  it('forwards route/stops/classicMechanics/adventure/skill in buildWeekStripHtml and adapts Word Search grid up to 14x14', () => {
    // 1. Week Strip honors explicit route / stops
    const wkHtml = trailEngine.buildWeekStripHtml({
      subject: 'phonics',
      words: 'ship, chip, chin, shin, shop, chop',
      seed: 'w2-wk',
      title: 'Coastal Route Week',
      route: 'bridge-meadow-lighthouse',
      classicMechanics: true,
      adventure: { style: 'field' },
      skill: 'digraphs',
    }, {});
    const wkDom = new JSDOM(wkHtml).window.document;
    const dayCards = [...wkDom.querySelectorAll('[data-st-week-day]')];
    expect(dayCards).toHaveLength(5);
    dayCards.forEach((card) => {
      expect(card.textContent).toContain('Mill Bridge');
      expect(card.textContent).toContain('Meadow');
      expect(card.textContent).toContain('Lighthouse');
    });

    // Individual stop1-stop3 overrides work too
    const wkStopHtml = trailEngine.buildWeekStripHtml({
      subject: 'phonics',
      words: 'ship, chip, chin, shin',
      seed: 'w2-wk-stops',
      stop1: 'train',
      stop2: 'garden',
      stop3: 'lighthouse',
    }, {});
    expect(wkStopHtml).toContain('Express \u2192 Orchard \u2192 Lighthouse');

    // 2. Word Search stays 10x10 for short words and adapts up to 14x14 for ROOT_VOCAB_ENTRIES
    const shortWs = trailEngine.buildPrintableWordSearchHtml(['ship', 'chip', 'chin', 'shin'], null, { title: 'Short' });
    const shortDom = new JSDOM(shortWs).window.document;
    expect(shortDom.querySelector('[data-st-ws-grid="1"]').getAttribute('data-st-ws-size')).toBe('10');
    expect(shortDom.querySelectorAll('.ws-cell')).toHaveLength(100);

    const rootWs = trailEngine.buildPrintableWordSearchHtml(trailEngine.ROOT_VOCAB_ENTRIES, null, {
      title: 'Word Roots Hunt',
      subject: 'vocab',
    });
    const rootDom = new JSDOM(rootWs).window.document;
    expect(rootDom.querySelector('[data-st-ws-grid="1"]').getAttribute('data-st-ws-size')).toBe('14');
    expect(rootDom.querySelectorAll('.ws-cell')).toHaveLength(196);
    expect(rootWs).toContain('14\u00d714 grid');
    expect(rootWs).toContain('grid-template-columns:repeat(14,minmax(0,1fr))');
    // Built-in 11-14 letter root words are placed (not silently dropped!)
    expect(rootWs).toContain('RECONSTRUCTION');
    expect(rootWs).toContain('TRANSPORTATION');
    expect(rootWs).toContain('UNPREDICTABLE');
    expect(rootWs).toContain('CHRONOLOGICAL');

    // Station Pack ribbon reflects 14x14 when Word Search adapts
    const stationPack = trailEngine.buildPrintableStationPackHtml(trailEngine.ROOT_VOCAB_ENTRIES, null, {
      title: 'Word Roots Pack',
      subject: 'vocab',
    });
    expect(stationPack).toContain('Station 3 of 3 \u00b7 14\u00d714 Word Search');

    // Zero speechSynthesis tokens invariant (M15)
    const src = fs.readFileSync(path.join(ROOT, 'packets_story_trail.js'), 'utf8');
    expect(src).not.toMatch(/speechSynthesis/);
  });
});
