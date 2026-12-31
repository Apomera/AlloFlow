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

describe('Story Trail Wave 4 — Leg A (Vocab Scenarios, 3-Stage Review Garden, Field Dispatch)', () => {
  it('fixes ungrammatical verb/adjective foils in VOCAB_SCENARIOS and adds Hear choices audio on Lighthouse vocab_apply', () => {
    const scens = trailEngine.VOCAB_SCENARIOS;
    expect(scens).toBeTruthy();
    expect(Object.keys(scens).length).toBeGreaterThanOrEqual(39);

    // Verbs must never be used as concrete nouns after "a/an + adj" or "mug of"
    const verbWords = ['evaporate', 'adapt', 'observe', 'survive', 'predict', 'compare', 'resolve', 'analyze', 'summarize', 'justify', 'contrast', 'evaluate', 'preview', 'disagree', 'contradict'];
    verbWords.forEach((w) => {
      const entry = scens[w];
      expect(entry, `Missing VOCAB_SCENARIOS.${w}`).toBeTruthy();
      expect(entry.foils.length).toBe(3);
      entry.foils.forEach((foil) => {
        expect(foil.toLowerCase()).toContain(w);
        expect(foil).not.toMatch(new RegExp('\\b(a|an|of)\\s+(?:(?!to\\b)[a-z]+\\s+){0,2}' + w + '\\b', 'i'));
      });
    });

    // Beneficial foil 3 must no longer be plausibly true ("beneficial lantern") or use beneficial as a noun
    expect(scens.beneficial.foils.join(' ')).not.toContain('beneficial lantern');
    scens.beneficial.foils.forEach((foil) => {
      expect(foil).not.toMatch(/\b(a|an)\s+(?:[a-z]+\s+){0,1}beneficial\b/i);
    });

    // Mount Lighthouse vocab_apply and test Hear choices sequential playback + stopKokoroVoice cancellation
    const { window, host, ctrl } = mountInDom({
      subject: 'vocab',
      words: trailEngine.DEFAULT_VOCAB_ENTRIES,
      stop1: 'brook',
      stop2: 'garden',
      stop3: 'lighthouse',
      seed: 'w4-vocab-apply-1',
    });
    const manualQueue = [];
    const speakCapture = (text, onDone) => {
      manualQueue.push({ text: String(text || ''), onDone });
      return true;
    };
    window.__stSpeakFallback = speakCapture;

    // Re-mount with manual steppable speakFallback so we can verify .st-listen-focus & cancellation mid-sequence
    const dom2 = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>', {
      url: 'http://localhost/packets-story-trail.html',
    });
    const host2 = dom2.window.document.getElementById('host');
    const ctrl2 = trailEngine.mountStoryTrail(host2, {
      initialConfig: {
        subject: 'vocab',
        words: trailEngine.DEFAULT_VOCAB_ENTRIES,
        stop1: 'brook',
        stop2: 'garden',
        stop3: 'lighthouse',
        seed: 'w4-vocab-apply-1',
      },
      speakFallback: speakCapture,
    });
    host2.querySelector('[data-st-action="start-trail"]').click();
    let si = 0;
    let ti = 0;
    let foundApply = false;
    for (let g = 0; g < 50; g++) {
      const enter = host2.querySelector('[data-st-action="enter-stop"]');
      if (enter) { enter.click(); si += 1; ti = 0; continue; }
      const next = host2.querySelector('[data-st-action="next-trial"]');
      if (next) { next.click(); ti += 1; continue; }
      const rcBtn = host2.querySelector('[data-st-read-choices="1"]');
      if (rcBtn) {
        foundApply = true;
        expect(rcBtn.textContent).toContain('Hear choices');
        manualQueue.length = 0;
        rcBtn.click();
        expect(rcBtn.textContent).toBe('Stop reading');
        expect(manualQueue.length).toBe(1);
        expect(manualQueue[0].text).toMatch(/^Choice 1\./);
        const focused = [...host2.querySelectorAll('.st-choice.st-listen-focus')];
        expect(focused.length).toBe(1);
        // Cancel mid-sequence via stopKokoroVoice
        trailEngine.stopKokoroVoice(dom2.window);
        expect(host2.querySelectorAll('.st-choice.st-listen-focus').length).toBe(0);
        expect(rcBtn.textContent).toContain('Hear choices');
        break;
      }
      const cur = ctrl2.getCurrentRun().scenes[si]?.trials[ti];
      const right = [...host2.querySelectorAll('[data-st-choice]')].find((b) => cur && b.getAttribute('data-st-choice') === cur.target) || host2.querySelector('[data-st-choice]');
      right.click();
    }
    expect(foundApply).toBe(true);
    expect(host).toBeTruthy();
    expect(ctrl).toBeTruthy();
    expect(window).toBeTruthy();
  });

  it('plants up to 3 missed/hinted items and escalates Review Garden across 3 SoR/Math stages', () => {
    const cottage = { reviewGarden: [] };
    const run = trailEngine.createStoryRun({
      subject: 'phonics',
      words: ['ship', 'chip', 'chin', 'shin', 'shop', 'chop', 'chat', 'shut'],
      stop1: 'brook',
      stop2: 'crates',
      stop3: 'lantern',
      seed: 'w4-garden-1',
    });
    const initial = [
      { word: 'ship', firstTry: false, hintUsed: false, modelUsed: false },
      { word: 'chip', firstTry: false, hintUsed: false, modelUsed: false },
      { word: 'chin', firstTry: true, hintUsed: true, modelUsed: false },
      { word: 'shop', firstTry: false, hintUsed: false, modelUsed: false },
    ];
    trailEngine.plantReview(cottage, run, initial);
    expect(cottage.reviewGarden.length).toBe(3);
    expect(cottage.reviewGarden.map((p) => p.word).sort()).toEqual(['chip', 'ship', 'shop']);

    // Phonics 3-stage escalation: Stage 0 recognition -> Stage 1 sound-tile build -> Stage 2 novel transfer
    const pPlant = { id: 'p-ship', kind: 'phonics', subject: 'phonics', word: 'ship', mate: 'chip', stage: 0, checks: 0 };
    const p0 = trailEngine.reviewChallenge(pPlant);
    expect(p0.stageMode).toBe('recognition');
    expect(Array.isArray(p0.choices)).toBe(true);

    const p1 = trailEngine.reviewChallenge(Object.assign({}, pPlant, { stage: 1 }));
    expect(p1.stageMode).toBe('construct');
    expect(Array.isArray(p1.buildParts)).toBe(true);
    expect(p1.buildParts).toEqual(['sh', 'i', 'p']);
    expect(p1.answer).toBe('ship');

    const p2 = trailEngine.reviewChallenge(Object.assign({}, pPlant, { stage: 2 }));
    expect(p2.stageMode).toBe('transfer');
    expect(p2.transferWord).toBeTruthy();
    expect(p2.transferWord).not.toBe('ship');
    expect(p2.transferWord).not.toBe('chip');
    expect(p2.choices).toContain(p2.answer);

    // Math 3-stage escalation: Stage 0 recognition -> Stage 1 missing part -> Stage 2 derived sibling fact
    const mPlant = { id: 'm-6+4', kind: 'math', subject: 'math', word: '6 + 4', stage: 0, checks: 0 };
    const m0 = trailEngine.reviewChallenge(mPlant);
    expect(m0.stageMode).toBe('recognition');
    expect(m0.answer).toBe('10');

    const m1 = trailEngine.reviewChallenge(Object.assign({}, mPlant, { stage: 1 }));
    expect(m1.stageMode).toBe('construct');
    expect(m1.prompt).toContain('___');
    expect(m1.answer).toBe('4');

    const m2 = trailEngine.reviewChallenge(Object.assign({}, mPlant, { stage: 2 }));
    expect(m2.stageMode).toBe('transfer');
    expect(m2.derivedExpr).toBeTruthy();
    expect(m2.derivedExpr).not.toBe('6 + 4');
    expect(m2.choices).toContain(m2.answer);

    // Vocab 3-stage escalation: Stage 0 definition -> Stage 1 sentence context -> Stage 2 scenario transfer
    const vPlant = { id: 'v-habitat', kind: 'vocab', subject: 'vocab', word: 'habitat', mate: 'predator', def: 'the natural home where a plant or animal lives', blank: 'A pond is a ___ for frogs and water lilies.', stage: 0, checks: 0 };
    const v0 = trailEngine.reviewChallenge(vPlant);
    expect(v0.stageMode).toBe('recognition');
    expect(v0.answer).toBe('habitat');

    const v1 = trailEngine.reviewChallenge(Object.assign({}, vPlant, { stage: 1 }));
    expect(v1.stageMode).toBe('construct');
    expect(v1.prompt).toContain('___');
    expect(v1.answer).toBe('habitat');

    const v2 = trailEngine.reviewChallenge(Object.assign({}, vPlant, { stage: 2 }));
    expect(v2.stageMode).toBe('transfer');
    expect(v2.answer).toBe(trailEngine.VOCAB_SCENARIOS.habitat.correct);

    // Live JSDOM Review Garden Stage 1 Phonics renders interactive tile builder and advances to Stage 2
    const dom = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>', {
      url: 'http://localhost/packets-story-trail.html',
    });
    const dueToday = new Date();
    const dateKey = [dueToday.getFullYear(), String(dueToday.getMonth() + 1).padStart(2, '0'), String(dueToday.getDate()).padStart(2, '0')].join('-');
    dom.window.localStorage.setItem(trailEngine.STORE_KEY, JSON.stringify({
      version: 1,
      day: 2,
      reviewGarden: [Object.assign({}, pPlant, { stage: 1, due: dateKey })],
    }));
    const host = dom.window.document.getElementById('host');
    trailEngine.mountStoryTrail(host, {
      initialConfig: { subject: 'phonics', words: ['ship', 'chip', 'chin', 'shin'], seed: 'w4-rg-ui' },
    });
    host.querySelector('[data-st-action="review-garden"]').click();
    const dlg = dom.window.document.querySelector('dialog[open]');
    expect(dlg).toBeTruthy();
    dlg.querySelector('[data-st-practice="review-open"]').click();
    expect(dlg.querySelector('[data-st-plank-builder="1"]')).toBeTruthy();
    ['sh', 'i', 'p'].forEach((part) => {
      const tile = [...dlg.querySelectorAll('.st-plank-tile:not(:disabled)')].find((b) => b.getAttribute('data-st-choice') === part);
      expect(tile).toBeTruthy();
      tile.click();
    });
    expect(dlg.textContent).toContain('A new leaf!');
  });

  it('assembles a decodable Field Dispatch at Trail Finish with grapheme marks and Hear dispatch audio', () => {
    const pRun = trailEngine.createStoryRun({
      subject: 'phonics',
      words: ['ship', 'chip', 'chin', 'shin', 'shop', 'chop'],
      stop1: 'brook',
      stop2: 'crates',
      stop3: 'lantern',
      seed: 'w4-disp-p',
    });
    const pDisp = trailEngine.buildFieldDispatch(pRun);
    expect(pDisp).toBeTruthy();
    expect(pDisp.lines.length).toBeGreaterThanOrEqual(2);
    expect(pDisp.lines.length).toBeLessThanOrEqual(4);
    expect(pDisp.lines[0].focusPart).toBeTruthy();

    const vRun = trailEngine.createStoryRun({
      subject: 'vocab',
      words: trailEngine.DEFAULT_VOCAB_ENTRIES,
      stop1: 'brook',
      stop2: 'crates',
      stop3: 'lantern',
      seed: 'w4-disp-v',
    });
    const vDisp = trailEngine.buildFieldDispatch(vRun);
    expect(vDisp).toBeTruthy();
    expect(vDisp.lines.length).toBeGreaterThanOrEqual(2);
    expect(vDisp.lines.length).toBeLessThanOrEqual(4);

    const mRun = trailEngine.createStoryRun({
      subject: 'math',
      words: '6+4, 7+3, 8+2, 5+5',
      stop1: 'brook',
      stop2: 'crates',
      stop3: 'lantern',
      seed: 'w4-disp-m',
    });
    expect(trailEngine.buildFieldDispatch(mRun)).toBeNull();

    // Complete a short phonics run in JSDOM and verify .st-field-dispatch renders on Trail Complete reward screen
    const { window, host, ctrl, spoken } = mountInDom({
      subject: 'phonics',
      words: ['ship', 'chip', 'chin', 'shin', 'shop', 'chop'],
      stop1: 'brook',
      stop2: 'garden',
      stop3: 'lantern',
      seed: 'w4-disp-live',
    }, { offlineStudent: true });
    host.querySelector('[data-st-action="start-trail"]').click();
    let si = 0;
    let ti = 0;
    for (let g = 0; g < 60; g++) {
      if (host.querySelector('[data-st-field-dispatch="1"]')) break;
      const enter = host.querySelector('[data-st-action="enter-stop"]');
      if (enter) { enter.click(); si += 1; ti = 0; continue; }
      const next = host.querySelector('[data-st-action="next-trial"]');
      if (next) { next.click(); ti += 1; continue; }
      const cur = ctrl.getCurrentRun().scenes[si]?.trials[ti];
      const right = [...host.querySelectorAll('[data-st-choice]')].find((b) => cur && b.getAttribute('data-st-choice') === cur.target) || host.querySelector('[data-st-choice]');
      right.click();
    }
    const dispEl = host.querySelector('[data-st-field-dispatch="1"]');
    expect(dispEl).toBeTruthy();
    expect(dispEl.classList.contains('st-field-dispatch')).toBe(true);
    expect(dispEl.querySelectorAll('.st-dispatch-line').length).toBeGreaterThanOrEqual(2);
    expect(dispEl.querySelectorAll('mark.st-dispatch-mark').length).toBeGreaterThanOrEqual(2);
    const hearDisp = dispEl.querySelector('[data-st-hear-dispatch="1"]');
    expect(hearDisp).toBeTruthy();
    expect(hearDisp.textContent).toBe('Hear dispatch');
    spoken.length = 0;
    hearDisp.click();
    expect(spoken.length).toBeGreaterThanOrEqual(1);
    trailEngine.stopKokoroVoice(window);
    expect(hearDisp.textContent).toBe('Hear dispatch');

    // M15 invariant: zero speechSynthesis tokens
    const src = fs.readFileSync(path.join(ROOT, 'packets_story_trail.js'), 'utf8');
    expect(src).not.toMatch(/speechSynthesis/);
  });
});

describe('Story Trail Wave 4 — Leg B (Workbench, Word Wall Quiz, Sound Stepper, Shortcuts, 9-Lang Cues, Cognates, UDL Focus/Tint, Core-Word Retell)', () => {
  it('hides the target word/line in Workbench assemble() behind a Peek toggle', () => {
    const { doc, host } = mountInDom({
      subject: 'phonics',
      words: ['ship', 'chip', 'chin', 'shin'],
      seed: 'w4-bench-1',
    });
    host.querySelector('[data-st-action="workbench"]').click();
    const dlg = doc.querySelector('dialog[open]');
    expect(dlg).toBeTruthy();
    const wordBtn = [...dlg.querySelectorAll('[data-st-practice="bench-word"]')].find((b) => b.textContent === 'ship');
    expect(wordBtn).toBeTruthy();
    wordBtn.click();

    const heading = dlg.querySelector('h3');
    expect(heading.textContent).toBe('Build this word from memory');
    expect(heading.textContent).not.toContain('ship');

    const peekBtn = dlg.querySelector('[data-st-practice="bench-peek"]');
    const peekEl = dlg.querySelector('[data-st-bench-peek="1"]');
    expect(peekBtn).toBeTruthy();
    expect(peekBtn.getAttribute('aria-pressed')).toBe('false');
    expect(peekEl).toBeTruthy();
    expect(peekEl.hidden).toBe(true);
    expect(peekEl.textContent).toBe('ship');

    peekBtn.click();
    expect(peekBtn.getAttribute('aria-pressed')).toBe('true');
    expect(peekEl.hidden).toBe(false);
    expect(peekBtn.textContent).toBe('Hide word');

    peekBtn.click();
    expect(peekBtn.getAttribute('aria-pressed')).toBe('false');
    expect(peekEl.hidden).toBe(true);
    expect(peekBtn.textContent).toBe('Peek word');
  });

  it('masks Word Wall Quick Quiz phonics hints instead of leaking full spelling', () => {
    const { doc, host } = mountInDom({
      subject: 'phonics',
      words: ['ship', 'chip', 'shop', 'chop', 'chat', 'shut'],
      seed: 'w4-ww-mask-1',
    });
    host.querySelector('[data-st-action="open-word-wall"]').click();
    const dlg = doc.querySelector('dialog[open]');
    expect(dlg).toBeTruthy();
    dlg.querySelector('[data-st-ww-mode="quiz"]').click();
    const qCard = dlg.querySelector('[data-st-ww-quiz="1"]');
    expect(qCard).toBeTruthy();
    const targetWord = qCard.getAttribute('data-st-ww-quiz-word');
    const wrongOpts = [...dlg.querySelectorAll('[data-st-ww-quiz-opt]')].filter(
      (b) => b.getAttribute('data-st-ww-quiz-opt').toLowerCase() !== targetWord.toLowerCase()
    );
    expect(wrongOpts.length).toBeGreaterThanOrEqual(2);

    // 1st wrong guess: masked sound-count boxes only, never full target spelling
    wrongOpts[0].click();
    const fb1 = dlg.querySelector('.st-ww-quiz-feedback.is-hint');
    expect(fb1).toBeTruthy();
    const masked1 = fb1.querySelector('[data-st-ww-masked-boxes="1"]');
    expect(masked1).toBeTruthy();
    expect(masked1.querySelectorAll('.st-ww-masked-box').length).toBeGreaterThanOrEqual(2);
    expect(fb1.textContent.toLowerCase()).not.toContain(targetWord.toLowerCase());
    expect(fb1.querySelector('[data-st-ww-first-sound="1"]')).toBeNull();

    // 2nd wrong guess: reveals first-sound clue only, still never full target spelling
    const wrongOpts2 = [...dlg.querySelectorAll('[data-st-ww-quiz-opt]:not(:disabled)')].filter(
      (b) => b.getAttribute('data-st-ww-quiz-opt').toLowerCase() !== targetWord.toLowerCase()
    );
    wrongOpts2[0].click();
    const fb2 = dlg.querySelector('.st-ww-quiz-feedback.is-hint');
    expect(fb2.querySelector('[data-st-ww-masked-boxes="1"]')).toBeTruthy();
    const firstClue = fb2.querySelector('[data-st-ww-first-sound="1"]');
    expect(firstClue).toBeTruthy();
    expect(firstClue.textContent).toContain('Starts with');
    expect(fb2.textContent.toLowerCase()).not.toContain(targetWord.toLowerCase());
  });

  it('populates default Sound Story records when jumping straight to Step 4 and reaching Recap', () => {
    const dom = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>', {
      url: 'http://localhost/packets-story-trail.html',
    });
    dom.window.localStorage.setItem(trailEngine.STORE_KEY, JSON.stringify({
      version: 1,
      day: 3,
      completedStories: ['sound:pup'],
    }));
    const host = dom.window.document.getElementById('host');
    trailEngine.mountStoryTrail(host, {
      initialConfig: { subject: 'phonics', words: ['pup', 'cup', 'cap', 'map'], seed: 'w4-ss-step4' },
    });
    host.querySelector('[data-st-action="sound-stories"]').click();
    const dlg = dom.window.document.querySelector('dialog[open]');
    expect(dlg).toBeTruthy();
    dlg.querySelector('[data-st-practice="open-sound-story"]').click();
    const storyDlg = dom.window.document.querySelector('dialog[open]');
    expect(storyDlg).toBeTruthy();

    // Jump straight to Step 4 ("My story") via stepper
    const stepBtns = [...storyDlg.querySelectorAll('[data-st-sound-step]')];
    expect(stepBtns.length).toBe(5);
    stepBtns[4].click();
    expect(storyDlg.getAttribute('data-st-phase')).toBe('sound-read');

    // Answer the story question and click "Try a new pair"
    const rightReason = [...storyDlg.querySelectorAll('[data-st-practice="reason"]')].find(
      (b) => b.textContent === trailEngine.SOUND_STORIES.pup.answers[0]
    );
    expect(rightReason).toBeTruthy();
    rightReason.click();
    const transferBtn = storyDlg.querySelector('[data-st-practice="sound-transfer"]');
    expect(transferBtn && !transferBtn.hidden).toBe(true);
    transferBtn.click();

    // Complete transfer swap by clicking the right position + right letter
    const pair = trailEngine.storyChallenge(trailEngine.SOUND_STORIES.pup.transfer);
    const posBtn = storyDlg.querySelector(`[data-st-practice="position"][data-st-location="${pair.index}"]`);
    expect(posBtn).toBeTruthy();
    posBtn.click();
    const letterBtns = [...storyDlg.querySelectorAll('[data-st-practice="spelling"]')];
    expect(letterBtns.length).toBeGreaterThanOrEqual(2);
    for (const lb of letterBtns) {
      lb.click();
      if (storyDlg.getAttribute('data-st-phase') === 'sound-recap') break;
    }
    expect(storyDlg.getAttribute('data-st-phase')).toBe('sound-recap');
    expect(storyDlg.querySelectorAll('.st-retell-change').length).toBe(3);
  });

  it('wires Keys shortcut parity in Listening Room (S -> slow) and Storybooks (S/W/G/A/M without double-toggle)', () => {
    const { window, doc, host, ctrl } = mountInDom({
      subject: 'phonics',
      words: ['ship', 'chip', 'chin', 'shin'],
      seed: 'w4-keys-1',
    });

    // Listening Room: S toggles listen-slow on read1
    host.querySelector('[data-st-action="listen-library"]').click();
    let dlg = doc.querySelector('dialog[open]');
    const read1Card = dlg.querySelector('[data-st-listen-card="read1"]');
    if (read1Card) read1Card.click();
    const slowBtn = dlg.querySelector('[data-st-practice="listen-slow"]');
    expect(slowBtn).toBeTruthy();
    expect(slowBtn.getAttribute('aria-pressed')).toBe('false');
    dlg.dispatchEvent(new window.KeyboardEvent('keydown', { key: 's', bubbles: true, cancelable: true }));
    expect(slowBtn.getAttribute('aria-pressed')).toBe('true');
    dlg.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'S', bubbles: true, cancelable: true }));
    expect(slowBtn.getAttribute('aria-pressed')).toBe('false');
    dlg.querySelector('[data-st-practice="close"]').click();

    // Storybooks: W, G, S, A, M shortcuts
    host.querySelector('[data-st-action="bookshelf"]').click();
    dlg = doc.querySelector('dialog[open]');
    dlg.querySelector('[data-st-practice="open-book"]').click();
    dlg = doc.querySelector('dialog[open]');

    // W toggles word-help ONCE (no double-toggle)
    const whBtn = dlg.querySelector('[data-st-practice="word-help"]');
    expect(whBtn).toBeTruthy();
    expect(whBtn.getAttribute('aria-pressed')).toBe('false');
    dlg.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'w', bubbles: true, cancelable: true }));
    expect(whBtn.getAttribute('aria-pressed')).toBe('true');
    dlg.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'W', bubbles: true, cancelable: true }));
    expect(whBtn.getAttribute('aria-pressed')).toBe('false');

    // G toggles line-focus ONCE
    const fgBtn = dlg.querySelector('[data-st-practice="line-focus"]');
    expect(fgBtn).toBeTruthy();
    expect(fgBtn.getAttribute('aria-pressed')).toBe('false');
    dlg.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'g', bubbles: true, cancelable: true }));
    expect(fgBtn.getAttribute('aria-pressed')).toBe('true');

    // S toggles reading speed between 1.0 and 0.8
    expect(ctrl.getUdlPrefs().audioRate).toBe(1);
    dlg.dispatchEvent(new window.KeyboardEvent('keydown', { key: 's', bubbles: true, cancelable: true }));
    expect(ctrl.getUdlPrefs().audioRate).toBe(0.8);
    dlg.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'S', bubbles: true, cancelable: true }));
    expect(ctrl.getUdlPrefs().audioRate).toBe(1);

    // Move to Page 2 -> A triggers act-it-out -> A inside Act It Out toggles change-scene
    dlg.querySelector('[data-st-practice="forward"]').click();
    dlg.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'a', bubbles: true, cancelable: true }));
    expect(dlg.getAttribute('data-st-phase')).toBe('moment');
    expect(dlg.querySelector('[data-st-after="0"]')).toBeTruthy();
    dlg.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'a', bubbles: true, cancelable: true }));
    expect(dlg.querySelector('[data-st-after="1"]')).toBeTruthy();

    // Go back to Page 2 -> M triggers story-aloud (one-line reader)
    dlg.querySelector('[data-st-practice="moment-back"]').click();
    dlg.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'm', bubbles: true, cancelable: true }));
    expect(dlg.getAttribute('data-st-phase')).toBe('one-line');
  });

  it('provides 9-language task cues and deterministic ES/FR/PT cognates without leaking hidden vocab words', () => {
    const coreLangs = ['es', 'pt', 'fr', 'ar', 'vi', 'zh', 'so', 'uk', 'hi'];
    const taskSlots = ['taskSwap', 'taskBlend', 'taskSort', 'taskSpell', 'taskMeaning', 'taskMath'];
    coreLangs.forEach((lang) => {
      const pack = trailEngine.HOME_ENCOURAGEMENT[lang];
      expect(pack, `Missing HOME_ENCOURAGEMENT.${lang}`).toBeTruthy();
      taskSlots.forEach((slot) => {
        expect(typeof pack[slot]).toBe('string');
        expect(pack[slot].trim().length).toBeGreaterThan(4);
      });
    });

    // Cognate helper lookups
    expect(trailEngine.lookupVocabCognate('habitat', 'es')).toEqual({ lang: 'es', label: 'Español', cognate: 'hábitat' });
    expect(trailEngine.lookupVocabCognate('microscope', 'fr')).toEqual({ lang: 'fr', label: 'Français', cognate: 'microscope' });
    expect(trailEngine.lookupVocabCognate('gravity', 'pt')).toEqual({ lang: 'pt', label: 'Português', cognate: 'gravidade' });
    expect(trailEngine.lookupVocabCognate('evidence', 'fr')).toBeNull(); // avoids false friend

    // Trail task cues render with RTL dir for Arabic
    const arCtx = mountInDom({
      subject: 'math',
      words: '6 + 4, 7 + 3, 8 + 2, 5 + 5',
      homeLang: 'ar',
      seed: 'w4-ar-cue',
    });
    arCtx.host.querySelector('[data-st-action="start-trail"]').click();
    const arTask = arCtx.host.querySelector('[data-st-bilingual-slot="taskMath"]');
    expect(arTask).toBeTruthy();
    expect(arTask.getAttribute('lang')).toBe('ar');
    expect(arTask.getAttribute('dir')).toBe('rtl');

    // Vocab trail with Spanish: Stop 1 (train, hiddenWord=true) must NOT leak cognate pre-answer,
    // while post-answer solved scaffold DOES show cognate; Family Card also shows cognate
    const esCtx = mountInDom({
      subject: 'vocab',
      words: trailEngine.DEFAULT_VOCAB_ENTRIES,
      stop1: 'train',
      stop2: 'crates',
      stop3: 'lantern',
      homeLang: 'es',
      seed: 'w4-es-cog',
    });
    esCtx.host.querySelector('[data-st-action="start-trail"]').click();
    expect(esCtx.host.querySelector('[data-st-bilingual-slot="taskMeaning"]')).toBeTruthy();
    expect(esCtx.host.querySelector('[data-st-vocab-cognate="1"]')).toBeNull();

    // Solve first trial and verify solved scaffold renders cognate when word has one
    const firstTrial = esCtx.ctrl.getCurrentRun().scenes[0].trials[0];
    const rightBtn = [...esCtx.host.querySelectorAll('[data-st-choice]')].find(
      (b) => b.getAttribute('data-st-choice') === firstTrial.target
    );
    expect(rightBtn).toBeTruthy();
    rightBtn.click();
    const expectedCog = trailEngine.lookupVocabCognate(firstTrial.word, 'es');
    if (expectedCog) {
      const solvedCog = esCtx.host.querySelector('[data-st-vocab-scaffold="solved"] [data-st-vocab-cognate="1"]');
      expect(solvedCog).toBeTruthy();
      expect(solvedCog.textContent).toContain(expectedCog.cognate);
    }

    const fcHtml = esCtx.ctrl.getFamilyCardHtml();
    expect(fcHtml).toContain('data-st-fc-cognate="1"');
    expect(fcHtml).toContain('hábitat');
  });

  it('persists and cross-tab syncs trail-wide focusGuide and vowelTint UDL prefs and renders tint spans accurately', () => {
    const { window, doc, host, ctrl } = mountInDom({
      subject: 'phonics',
      words: ['basket', 'picnic', 'ship', 'chip'],
      stop1: 'brook',
      stop2: 'crates',
      stop3: 'lantern',
      seed: 'w4-udl-tint',
    });
    const shell = host.querySelector('.st-shell');
    expect(shell.getAttribute('data-st-focus-guide')).toBe('0');
    expect(shell.getAttribute('data-st-vowel-tint')).toBe('0');

    // Start trail so we can verify live re-rendering of tint spans & focus-line
    host.querySelector('[data-st-action="start-trail"]').click();
    expect(host.querySelector('.st-prompt.st-focus-line')).toBeTruthy();

    // Toggle both via HUD controls
    host.querySelector('[data-st-udl="focusGuide"]').click();
    host.querySelector('[data-st-udl="vowelTint"]').click();
    expect(shell.getAttribute('data-st-focus-guide')).toBe('1');
    expect(shell.getAttribute('data-st-vowel-tint')).toBe('1');

    const saved = JSON.parse(window.localStorage.getItem(trailEngine.UDL_STORE_KEY));
    expect(saved.focusGuide).toBe(true);
    expect(saved.vowelTint).toBe(true);

    // Direct renderTintedText verification: single-syllable vowel tint + multisyllabic syllable alternation + exact text preservation
    const probe = doc.createElement('span');
    trailEngine.renderTintedText(doc, probe, 'ship basket', true);
    expect(probe.textContent).toBe('ship basket');
    expect(probe.querySelectorAll('.st-tint-vowel').length).toBeGreaterThanOrEqual(1);
    expect(probe.querySelectorAll('.st-tint-syl-a').length).toBeGreaterThanOrEqual(1);
    expect(probe.querySelectorAll('.st-tint-syl-b').length).toBeGreaterThanOrEqual(1);

    // Trail choice labels received vowel/syllable tint spans
    expect(host.querySelector('.st-choice-label .st-tint-vowel, .st-choice-label .st-tint-syl-a')).toBeTruthy();

    // Cross-tab storage event turns both off and updates DOM
    window.localStorage.setItem(trailEngine.UDL_STORE_KEY, JSON.stringify(Object.assign({}, saved, { focusGuide: false, vowelTint: false })));
    window.dispatchEvent(new window.StorageEvent('storage', { key: trailEngine.UDL_STORE_KEY }));
    expect(shell.getAttribute('data-st-focus-guide')).toBe('0');
    expect(shell.getAttribute('data-st-vowel-tint')).toBe('0');
    expect(ctrl.getUdlPrefs().focusGuide).toBe(false);
    expect(ctrl.getUdlPrefs().vowelTint).toBe(false);
  });

  it('mounts 4-symbol Core-Word Retell Strip in Storybook retell() and My Story with zero inline SVG styles', () => {
    const dom = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>', {
      url: 'http://localhost/packets-story-trail.html',
    });
    const { window } = dom;
    const spoken = [];
    window.__stSpeakFallback = (text, onDone) => {
      spoken.push(String(text || ''));
      if (typeof onDone === 'function') onDone();
      return true;
    };
    window.localStorage.setItem(trailEngine.STORE_KEY, JSON.stringify({
      version: 1,
      day: 4,
      neighbors: {
        mina: {
          visits: 1,
          stories: [{
            visitorId: 'mina',
            episode: 1,
            day: 3,
            branchId: 'gold-pennant',
            label: 'Raise the gold pennant',
            title: 'Harbor Rescue',
            setup: 'Fog rolled over the bay.',
            effect: 'The boat spotted our gold pennant.',
            finale: 'Everyone sailed safely home.',
            retell: 'How did your signal help?',
          }],
        },
      },
    }));
    const host = window.document.getElementById('host');
    trailEngine.mountStoryTrail(host, {
      initialConfig: { subject: 'phonics', words: ['ship', 'chip', 'chin', 'shin'], seed: 'w4-aac-1' },
      speakFallback: window.__stSpeakFallback,
    });

    // 1. Verify inside Storybook retell()
    host.querySelector('[data-st-action="bookshelf"]').click();
    let dlg = window.document.querySelector('dialog[open]');
    dlg.querySelector('[data-st-practice="open-book"]').click();
    dlg = window.document.querySelector('dialog[open]');
    // Advance to retell via stepper or forward buttons
    dlg.querySelector('[data-st-practice="forward"]').click();
    dlg.querySelector('[data-st-practice="forward"]').click();
    dlg.querySelector('[data-st-practice="forward"]').click();
    expect(dlg.getAttribute('data-st-phase')).toBe('retell');

    const strip1 = dlg.querySelector('[data-st-aac-retell="1"]');
    expect(strip1).toBeTruthy();
    const chips1 = [...strip1.querySelectorAll('.st-aac-chip')];
    expect(chips1.map((c) => c.getAttribute('data-st-aac-chip'))).toEqual(['first', 'changed', 'because', 'helped']);
    chips1.forEach((c) => {
      const svg = c.querySelector('svg');
      expect(svg).toBeTruthy();
      expect(svg.hasAttribute('style')).toBe(false);
    });
    spoken.length = 0;
    chips1[1].click();
    expect(chips1[1].getAttribute('aria-pressed')).toBe('true');
    expect(chips1[0].getAttribute('aria-pressed')).toBe('false');
    expect(dlg.querySelector('[data-st-aac-frame="1"]').textContent).toContain('changed');
    expect(spoken.some((s) => s.includes('changed'))).toBe(true);
    dlg.querySelector('[data-st-practice="close"]').click();

    // 2. Verify inside My Story (personalPage)
    host.querySelector('[data-st-action="bookshelf"]').click();
    dlg = window.document.querySelector('dialog[open]');
    const memBtn = dlg.querySelector('[data-st-practice="open-memory"]');
    expect(memBtn).toBeTruthy();
    memBtn.click();
    dlg = window.document.querySelector('dialog[open]');
    expect(dlg.getAttribute('data-st-phase')).toBe('my-story');
    const strip2 = dlg.querySelector('[data-st-aac-retell="1"]');
    expect(strip2).toBeTruthy();
    expect(strip2.querySelectorAll('.st-aac-chip').length).toBe(4);
    [...strip2.querySelectorAll('svg')].forEach((svg) => {
      expect(svg.hasAttribute('style')).toBe(false);
    });

    // M15 & M98 invariants
    const src = fs.readFileSync(path.join(ROOT, 'packets_story_trail.js'), 'utf8');
    expect(src).not.toMatch(/speechSynthesis/);
    expect((src.match(/__stDefaultAudioRate\)\s*\|\|\s*1\);/g) || []).length).toBeGreaterThanOrEqual(3);
  });
});

describe('Story Trail Wave 4 Phase 2: fluent read4-9 narration, biome note audio, and standalone HTML diet', () => {
  it('ships all 68 Wave 4 Gemini Aoede clips (32 biome notes in companion pack + 36 read4-9 sentences with marks in listening_ext)', () => {
    const audioRe = /^data:audio\/(?:mpeg|mp3);base64,[A-Za-z0-9+/=]+$/i;
    const kokoroBank = require('../packets_story_trail_kokoro_bank.js');
    const companionPack = require('../packets_story_trail_companion.js');
    const extPack = require('../packets_story_trail_listening_ext.js');

    const biomeKeys = Object.keys(companionPack.companion || {}).filter((k) => k.startsWith('biome:'));
    expect(biomeKeys).toHaveLength(32);
    biomeKeys.forEach((k) => expect(companionPack.companion[k]).toMatch(audioRe));

    expect(Object.keys(extPack.listeningExt || {})).toEqual(expect.arrayContaining(['read4', 'read5', 'read6', 'read7', 'read8', 'read9']));
    let totalSents = 0;
    for (let i = 4; i <= 9; i++) {
      const id = 'read' + i;
      const entry = kokoroBank.listeningExt[id];
      const lt = trailEngine.listeningTask(id);
      expect(entry.clips).toHaveLength(lt.data.sentences.length);
      expect(entry.marks).toHaveLength(lt.data.sentences.length);
      entry.clips.forEach((u, idx) => {
        expect(u).toMatch(audioRe);
        const words = lt.data.sentences[idx].trim().split(/\s+/);
        expect(entry.marks[idx]).toHaveLength(words.length);
        expect(entry.marks[idx][0]).toBe(0);
      });
      totalSents += entry.clips.length;
    }
    expect(totalSents).toBe(36);
  });

  it('plays fluent Gemini Aoede sentences with karaoke marks for read4-9 and plays biome note clips on explicit Hear note click', () => {
    const kokoroBank = require('../packets_story_trail_kokoro_bank.js');
    const dom = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>', {
      url: 'http://localhost/packets-story-trail.html',
    });
    const { window } = dom;
    window.AlloPacketStoryTrailVoices = kokoroBank;
    const played = [];
    const clips = [];
    window.Audio = function (src) {
      this.src = src;
      this.playbackRate = 1;
      this.currentTime = 0;
      this.paused = false;
      this._listeners = {};
      this.pause = () => { this.paused = true; };
      this.addEventListener = (ev, fn) => {
        if (!this._listeners[ev]) this._listeners[ev] = [];
        this._listeners[ev].push(fn);
      };
      this.emit = (ev) => { (this._listeners[ev] || []).forEach((fn) => fn()); };
      this.play = () => { played.push(src); return Promise.resolve(); };
      clips.push(this);
    };

    const host = window.document.getElementById('host');
    const ctrl = trailEngine.mountStoryTrail(host, {
      initialConfig: { subject: 'phonics', words: ['ship', 'chip', 'chin', 'shin'], story: 'oren', seed: 'w4-p2-audio', listening: 'read4' },
      defaultUdl: { sound: true, readAloud: false },
    });

    // 1. Listening Room read4 plays fluent listeningExt.read4.clips[0] (not isolated word clips) and advances karaoke tokens
    host.querySelector('[data-st-action="listen-library"]').click();
    const lDlg = host.querySelector('dialog.st-workshop');
    played.length = 0;
    lDlg.querySelector('[data-st-practice="listen-read4"]').click();
    expect(played[0]).toBe(kokoroBank.listeningExt.read4.clips[0]);
    const clip0 = clips[clips.length - 1];
    const mark2 = kokoroBank.listeningExt.read4.marks[0][2];
    clip0.currentTime = (mark2 + 50) / 1000;
    clip0.emit('timeupdate');
    const hiTok = lDlg.querySelector('[data-st-tok-active="1"]');
    expect(hiTok).toBeTruthy();
    expect(hiTok.getAttribute('data-st-tok-idx')).toBe('2');
    lDlg.querySelector('[data-st-practice="close"]').click();

    // 2. Trail stop arrival renders Hear note button for COMPANION_BIOME_NOTES with zero auto-play, playing biome:pip:<stop> on click
    played.length = 0;
    ctrl.startTrail();
    const stop0 = ctrl.getCurrentRun().route[0];
    expect(played.length).toBe(0); // no noisy auto-play
    const hearNoteBtn = host.querySelector('[data-st-hear-biome-note="' + stop0 + '"]');
    expect(hearNoteBtn).toBeTruthy();
    hearNoteBtn.click();
    expect(played[played.length - 1]).toBe(kokoroBank.companion['biome:pip:' + stop0]);

    ctrl.destroy();
  });

  it('slims Standalone Offline HTML via episode-scoped harbor voices and stubbing teacher-only builders while keeping student footer printables intact', () => {
    const kokoroBank = require('../packets_story_trail_kokoro_bank.js');
    const prevGlobal = globalThis.AlloPacketStoryTrailVoices;
    globalThis.AlloPacketStoryTrailVoices = kokoroBank;
    try {
      const minaHtml = trailEngine.buildStandaloneStoryTrailHtml({
        subject: 'phonics',
        words: ['cat', 'hat', 'mat', 'sat'],
        story: 'mina',
        seed: 'w4-mina-diet',
      });
      expect(/speechSynthesis|SpeechSynthesisUtterance/.test(minaHtml)).toBe(false);
      // Teacher-only builders stubbed in standalone output
      expect(minaHtml).toContain('function buildTeacherPrepHtml(){return "";}');
      expect(minaHtml).toContain('function buildSoundCardsHtml(){return "";}');
      expect(minaHtml).toContain('function buildStandaloneStoryTrailHtml(){return "";}');
      // Student footer printables remain intact
      expect(minaHtml).toContain('st-dl-postcard');
      expect(minaHtml).toContain('st-dl-worksheet');
      expect(minaHtml).toContain('st-dl-passport');
      // Mina harbor voices episode-scoped (far fewer than all 347 3-episode clips)
      const vm = minaHtml.match(/window\.AlloPacketStoryTrailVoices=(\{.*?\});<\/script>/);
      expect(vm).toBeTruthy();
      const emb = JSON.parse(vm[1]);
      expect(Object.keys(emb.harbor || {}).length).toBeGreaterThan(20);
      expect(Object.keys(emb.harbor || {}).length).toBeLessThan(120);

      // Extended reading read4 embeds subset.listeningExt.read4 only
      const r4Html = trailEngine.buildStandaloneStoryTrailHtml({
        subject: 'phonics',
        words: ['ship', 'chip'],
        story: 'oren',
        listening: 'read4',
        seed: 'w4-r4-sa',
      });
      const rm = r4Html.match(/window\.AlloPacketStoryTrailVoices=(\{.*?\});<\/script>/);
      expect(rm).toBeTruthy();
      const embR4 = JSON.parse(rm[1]);
      expect(Object.keys(embR4.listeningExt || {})).toEqual(['read4']);
      expect(embR4.listeningExt.read4.clips).toHaveLength(6);
    } finally {
      globalThis.AlloPacketStoryTrailVoices = prevGlobal;
    }
  });
});
