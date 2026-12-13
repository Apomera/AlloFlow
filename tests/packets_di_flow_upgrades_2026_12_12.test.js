// 2026-12-12: Direct Instruction flow upgrades across Phonics, Read-Along, Vocabulary,
// help-ladder runtime, faded modeling, Together/device script surfacing, and diagnostic handoffs.
import { afterEach, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const ladder = require('../word_sounds_take_home/help_ladder.js');
const tool = require('../dev-tools/make_word_sounds_packet.cjs');
const { dictionary, core, loader, wordlist, builder } = tool.loadParts();
const BANKS = tool.loadBanks({ shards: false });
const cards = require('../packets-print-cards.js');
const reopen = require('../packets_reopen.js');
const verify = require('../packets_verify_core.js');

const read = (rel) => readFileSync(rel, 'utf8');
const squash = (s) => String(s || '').replace(/\s+/g, ' ').trim();
const fakeWav = async (uri) => 'data:audio/wav;base64,' + Buffer.concat([Buffer.from('RIFF0000WAVE'), Buffer.from(String(uri).slice(-48))]).toString('base64');

const opened = [];
afterEach(() => { while (opened.length) { try { opened.pop().close(); } catch (_) {} } });

function openStudentPacket(html) {
  const played = [];
  const dom = new JSDOM(html, {
    runScripts: 'dangerously',
    pretendToBeVisual: true,
    url: 'https://packets.test/student.html',
    beforeParse(w) {
      w.fetch = () => Promise.reject(new Error('offline'));
      w.Audio = class FakeAudio {
        constructor(src) { this.src = src || ''; this.preservesPitch = true; this.playbackRate = 1; }
        play() {
          played.push(this.src);
          setTimeout(() => { if (this.onended) this.onended(); }, 0);
          return Promise.resolve();
        }
        pause() {}
      };
      w.Element.prototype.scrollIntoView = function () {};
    },
  });
  opened.push(dom.window);
  return { dom, w: dom.window, d: dom.window.document, played };
}

describe('1. Teacher script surfacing in Together and On a device modes (packets-page.js)', () => {
  it.each([
    ['packets-make.html', 'print-di-script', 'Teacher script'],
    ['packets-vocab.html', 'print-vocab-di-script', 'Teacher script'],
    ['packets-read-along.html', 'preview-script', 'Teacher script (read-aloud)'],
  ])('surfaces a synced Teacher script proxy after `share` in %s and hides when the source hides', async (file, srcId, expectedLabel) => {
    const dom = new JSDOM(read(file), { url: 'https://packets.test/' + file + '?via=reading-together', runScripts: 'outside-only' });
    const w = dom.window, d = w.document;
    opened.push(w);
    w.eval(read('packets-page.js'));
    const src = d.getElementById(srcId);
    expect(src).toBeTruthy();
    const togetherBtn = d.getElementById('together-teacher-script');
    const deviceBtn = d.getElementById('device-teacher-script');
    expect(togetherBtn).toBeTruthy();
    expect(deviceBtn).toBeTruthy();
    expect(togetherBtn.textContent).toBe(expectedLabel);
    expect(deviceBtn.textContent).toBe(expectedLabel);
    // `share` ("Use one shared file") must remain the first <button> inside .output-together.
    const firstTogetherButton = d.querySelector('.output-together button');
    expect(firstTogetherButton.textContent).toBe('Use one shared file');
    // Starts hidden while source button is hidden, unhides when source unhides, and clicks through.
    expect(togetherBtn.hidden).toBe(true);
    expect(deviceBtn.hidden).toBe(true);
    let clicks = 0;
    src.addEventListener('click', () => { clicks++; });
    src.hidden = false;
    await Promise.resolve();
    expect(togetherBtn.hidden).toBe(false);
    expect(deviceBtn.hidden).toBe(false);
    togetherBtn.click();
    deviceBtn.click();
    expect(clicks).toBe(2);
    // Check mode hides source -> proxies hide automatically.
    src.hidden = true;
    await Promise.resolve();
    expect(togetherBtn.hidden).toBe(true);
    expect(deviceBtn.hidden).toBe(true);
  });
});

describe('2. Help-ladder cue accuracy, swap visual/audio, fillInOrder, and Guided Practice fading', () => {
  it('isolation.helpSteps and runStep render position-aware cue labels (first, middle, last, ordinal)', () => {
    const ctx = { timings: ladder.TIMINGS, closestWrongIndex: ladder.closestWrongIndex };
    const mk = (pos, posName, phonemes, target) => ({
      position: pos, positionName: posName, target, phonemes,
      phonemeClips: phonemes.map((_, i) => 'p' + i), wordAudio: 'w',
      choices: [{ label: target, audio: 'pt' }, { label: 'm', audio: 'pm' }],
    });
    const lastStep = loader.ADAPTERS.isolation.helpSteps(mk(2, 'last', ['k', 'a', 't'], 't'), ctx).find((s) => s.id === 'cue');
    const midStep = loader.ADAPTERS.isolation.helpSteps(mk(1, 'middle', ['k', 'a', 't'], 'a'), ctx).find((s) => s.id === 'cue');
    const ordStep = loader.ADAPTERS.isolation.helpSteps(mk(1, '', ['s', 't', 'o', 'p'], 't'), ctx).find((s) => s.id === 'cue');
    expect(lastStep).toMatchObject({ label: 'Here is the last sound', cuePosition: 'last' });
    expect(midStep).toMatchObject({ label: 'Here is the middle sound', cuePosition: 'middle' });
    expect(ordStep).toMatchObject({ label: 'Here is sound 2', cuePosition: 'n', cueIndex: 1 });

    // Verify runStep displays and announces the exact position-aware message.
    const dom = new JSDOM('<!doctype html><div id="slot"></div><div id="area"></div>');
    const d = dom.window.document;
    opened.push(dom.window);
    const announced = [];
    const el = (tag, attrs, children) => {
      const n = d.createElement(tag);
      Object.keys(attrs || {}).forEach((k) => {
        if (k === 'text') n.textContent = attrs[k];
        else if (k === 'on') Object.keys(attrs.on).forEach((ev) => n.addEventListener(ev, attrs.on[ev]));
        else if (attrs[k] !== false && attrs[k] != null) n.setAttribute(k, attrs[k] === true ? '' : attrs[k]);
      });
      (children || []).forEach((c) => { if (c) n.appendChild(typeof c === 'string' ? d.createTextNode(c) : c); });
      return n;
    };
    const L = Object.assign({}, loader.DEFAULT_LABELS, loader.HELP_LADDER_LABELS);
    const fmt = (s, v) => String(s).replace(/\{(\w+)\}/g, (_, k) => (v && v[k] != null ? v[k] : ''));
    const hl = loader._helpLadder({
      doc: d, win: dom.window, el, fmt, L,
      announce: (m) => announced.push(m),
      play: () => Promise.resolve(true),
      lesson: { showLetters: true, helpPlan: { mode: 'dynamic', ladder: 'full' } },
      helpCore: loader.HELP_LADDER,
      helpSteps: { isolation: loader.ADAPTERS.isolation.helpSteps, manipulation: loader.ADAPTERS.manipulation.helpSteps },
    });
    const slot = d.getElementById('slot');
    hl.runStep('cue', { activity: 'isolation' }, mk(2, 'last', ['k', 'a', 't'], 't'), d.getElementById('area'), slot, false);
    expect(slot.querySelector('.help-ladder-msg').textContent).toBe('Here is the last sound');
    expect(announced.pop()).toBe('Here is the last sound');

    // Manipulation cue says "Listen to the sound that changes" and model renders the swapped sound box.
    const manipItem = {
      target: 'sat', type: 'substitution', phonemes: ['m', 'a', 't'], targetPhonemes: ['s', 'a', 't'], changeIndex: 0,
      phonemeClips: ['pm', 'pa', 'pt'], targetPhonemeClips: ['ps', 'pa', 'pt'], wordAudio: 'wm', answerAudio: ['wsat'],
      choices: [{ text: 'sat', audio: 'wsat' }, { text: 'cat', audio: 'wcat' }],
    };
    const manipSteps = loader.ADAPTERS.manipulation.helpSteps(manipItem, ctx);
    expect(manipSteps.find((s) => s.id === 'cue').label).toBe('Listen to the sound that changes');
    expect(manipSteps.find((s) => s.id === 'model').audio).toEqual(['ps', 'pa', 'pt', 'wsat']);
    expect(manipSteps.find((s) => s.id === 'model').fillInOrder).toBe(true);
    hl.runStep('cue', { activity: 'manipulation' }, manipItem, d.getElementById('area'), slot, false);
    expect(slot.querySelector('.help-ladder-msg').textContent).toBe('Listen to the sound that changes');
    hl.runStep('model', { activity: 'manipulation' }, manipItem, d.getElementById('area'), slot, false);
    const swappedBox = slot.querySelector('[data-help-swapped="1"]');
    expect(swappedBox).toBeTruthy();
    expect(swappedBox.textContent).toBe('s');
  });

  it('blending and counting model steps use fillInOrder, and shouldModelBefore fades cleanly after fadeAfter items', () => {
    const ctx = { timings: ladder.TIMINGS, closestWrongIndex: ladder.closestWrongIndex };
    const bSteps = loader.ADAPTERS.blending.helpSteps({
      target: 'cat', phonemes: ['k', 'a', 't'], sounds: ['a0', 'a1', 'a2'], wordAudio: 'w',
      choices: [{ text: 'cat', audio: 'w' }, { text: 'dog', audio: 'w2' }],
    }, ctx);
    expect(bSteps.find((s) => s.id === 'cue').cuePosition).toBe('first_two');
    expect(bSteps.find((s) => s.id === 'model').fillInOrder).toBe(true);
    const cSteps = loader.ADAPTERS.counting.helpSteps({
      target: '3', phonemes: ['k', 'a', 't'], phonemeClips: ['a0', 'a1', 'a2'], wordAudio: 'w',
    }, ctx);
    expect(cSteps.find((s) => s.id === 'model').fillInOrder).toBe(true);

    // Pure fadeAfter behavior without changing default normalizePlan output when omitted.
    const plain = ladder.normalizePlan({ mode: 'practice' });
    expect(plain.fadeAfter).toBeUndefined();
    expect(ladder.shouldModelBefore(plain, 0)).toBe(true);
    expect(ladder.shouldModelBefore(plain, 5)).toBe(true);

    const faded = ladder.normalizePlan({ mode: 'practice', fadeAfter: 2 });
    expect(faded.fadeAfter).toBe(2);
    expect([0, 1, 2, 3].map((i) => ladder.shouldModelBefore(faded, i))).toEqual([true, true, false, false]);
  });

  it('Guided practice with fadeAfter=2 defers blending autoplay on items 1-2, fades modeling on item 3, and round-trips through reopen', async () => {
    const built = await builder.buildPacket({
      words: ['cat', 'dog', 'sun'],
      activities: ['blending'],
      seed: 1,
      core, dictionary, banks: BANKS, loader, wordlist, toWav: fakeWav,
      helpPlan: { mode: 'practice', ladder: 'full', fadeAfter: 2 },
    });
    expect(verify.verifyPacket(built.html).result).toBe('closed');
    const back = reopen.read(built.html, {
      verify, wordSounds: ['blending'], activities: ['blending'], seeds: { A: 1, B: 2, C: 3 }, labels: [],
    });
    expect(back.ok).toBe(true);
    expect(back.helpPlan.fadeAfter).toBe(2);

    const lesson = JSON.parse(/var lesson=(.*);\nvar labels=/.exec(built.html)[1]);
    const run = openStudentPacket(built.html);
    const { d, w } = run;
    const adj = d.getElementById('learner-adj'), ani = d.getElementById('learner-animal');
    if (adj && ani) { adj.value = 'Bold'; ani.value = 'Fox'; adj.dispatchEvent(new w.Event('change')); }
    d.querySelector('button.primary').click();
    await new Promise((r) => setTimeout(r, 15));

    const answerCurrentRight = async (idx) => {
      const it = lesson.blocks[0].items[idx];
      const rightIdx = it.choices.findIndex((c) => c.text.toLowerCase() === it.target.toLowerCase());
      d.querySelectorAll('ul.choices > li.choice button.primary')[rightIdx].click();
      d.querySelector('[data-next]').click();
      await new Promise((r) => setTimeout(r, 15));
    };

    // Item 1: modeled first ("Watch and listen" / "Your turn." ladder bar present).
    expect(d.querySelector('[data-help-step="model"]')).toBeTruthy();
    await answerCurrentRight(0);
    // Item 2: modeled first.
    expect(d.querySelector('[data-help-step="model"]')).toBeTruthy();
    await answerCurrentRight(1);
    // Item 3: faded! No before-item model bar.
    expect(d.querySelector('[data-help-step="model"]')).toBeNull();
  });
});

describe('3. Whole-word teaching panel: L1 bridge cue & interactive segmentation tap boxes', () => {
  it('shows affirming L1 bridge note on Blend Sounds Beat 1 when enabled by the teacher', async () => {
    const l1Bridge = {
      lang: 'es',
      name: 'Spanish',
      sounds: {
        sh: { partner: 'ch', note: 'In Spanish, /sh/ and /ch/ can feel close. Listening to both side by side helps your ear catch the difference.' },
        i: { partner: 'ee', note: 'In Spanish, short /i/ is close to /ee/. Listening closely helps your ear hear the difference.' },
        o: { partner: 'a', note: 'In Spanish, vowel sounds can feel close. Listening closely helps your ear catch the difference.' },
        p: { partner: 'b', note: 'Listening to both sounds side by side helps your ear catch the difference.' },
      },
    };
    const built = await builder.buildPacket({
      words: ['ship', 'shop'],
      activities: ['blending'],
      seed: 1,
      showLetters: true,
      core, dictionary, banks: BANKS, loader, wordlist, toWav: fakeWav,
      helpPlan: { mode: 'dynamic', ladder: 'short' },
      l1Bridge,
    });
    const lesson = JSON.parse(/var lesson=(.*);\nvar labels=/.exec(built.html)[1]);
    const run = openStudentPacket(built.html);
    const { d, w } = run;
    const adj = d.getElementById('learner-adj'), ani = d.getElementById('learner-animal');
    if (adj && ani) { adj.value = 'Calm'; ani.value = 'Owl'; adj.dispatchEvent(new w.Event('change')); }
    d.querySelector('button.primary').click();
    await new Promise((r) => setTimeout(r, 15));

    const bItem = lesson.blocks[0].items[0];
    const rightB = bItem.choices.findIndex((c) => c.text.toLowerCase() === bItem.target.toLowerCase());
    const wrongBs = bItem.choices.map((c, idx) => ({ c, idx })).filter((x) => x.idx !== rightB);
    const activeChoice = (idx) => {
      const btns = [...d.querySelectorAll('ul.choices > li.choice button.primary')];
      return btns[idx] && btns[idx].getAttribute('aria-disabled') !== 'true'
        ? btns[idx]
        : btns.find((b, bi) => bi !== rightB && b.getAttribute('aria-disabled') !== 'true');
    };
    activeChoice(wrongBs[0].idx).click();
    activeChoice((wrongBs[1] || wrongBs[0]).idx).click();
    expect(d.querySelector('[data-teach-panel="1"]')).toBeTruthy();
    expect(d.querySelector('[data-teach-l1-bridge="1"]')).toBeTruthy();
    expect(d.querySelector('[data-teach-l1-bridge="1"]').textContent).toContain('Spanish');
  });

  it('renders tappable sound boxes on Break it Down Beat 3 that play each phoneme and confirm completion', async () => {
    const built = await builder.buildPacket({
      words: ['ship', 'shop'],
      activities: ['segmentation'],
      seed: 1,
      showLetters: true,
      core, dictionary, banks: BANKS, loader, wordlist, toWav: fakeWav,
      helpPlan: { mode: 'dynamic', ladder: 'short' },
    });
    const lesson = JSON.parse(/var lesson=(.*);\nvar labels=/.exec(built.html)[1]);
    const segItem = lesson.blocks[0].items[0];
    const run = openStudentPacket(built.html);
    const { d, w } = run;
    const adj = d.getElementById('learner-adj'), ani = d.getElementById('learner-animal');
    if (adj && ani) { adj.value = 'Calm'; ani.value = 'Owl'; adj.dispatchEvent(new w.Event('change')); }
    d.querySelector('button.primary').click();
    await new Promise((r) => setTimeout(r, 15));
    expect(d.querySelector('[data-seg-tray]')).toBeTruthy();

    const submitWrongSeg = () => {
      const clearBtn = [...d.querySelectorAll('button')].find((b) => b.textContent.trim() === 'Empty the boxes');
      if (clearBtn && clearBtn.getAttribute('aria-disabled') !== 'true') clearBtn.click();
      const used = new Set();
      const want = segItem.sounds.map((s) => {
        const at = segItem.chips.findIndex((c, ci) => !used.has(ci) && c.label === s);
        used.add(at);
        return at;
      });
      const spare = segItem.chips.findIndex((c, ci) => !used.has(ci) && c.label !== segItem.sounds[0]);
      if (spare >= 0) want[0] = spare;
      else { const tmp = want[0]; want[0] = want[1]; want[1] = tmp; }
      want.forEach((ci, bi) => {
        d.querySelector('[data-seg-tile="' + ci + '"]').click();
        d.querySelector('[data-seg-box="' + bi + '"]').click();
      });
      const checkBtn = [...d.querySelectorAll('button.primary')].find((b) => b.textContent.trim() === 'Check');
      checkBtn.click();
    };
    submitWrongSeg();
    submitWrongSeg();
    expect(d.querySelector('[data-teach-panel="1"]')).toBeTruthy();
    d.querySelector('[data-teach-next="say"]').click();
    d.querySelector('[data-teach-next="turn"]').click();
    const tapBtns = [...d.querySelectorAll('[data-teach-seg-tap]')];
    expect(tapBtns).toHaveLength(segItem.sounds.length);
    const playedBefore = run.played.length;
    tapBtns.forEach((b) => b.click());
    expect(run.played.length).toBeGreaterThanOrEqual(playedBefore + segItem.sounds.length);
    expect(d.querySelector('[data-teach-turn-feedback="1"]').textContent).toContain('tapped every sound');
    expect(d.querySelector('[data-teach-return="1"]').disabled).toBe(false);
  });
});

describe('4. Phonics & Vocabulary Teacher Script upgrades (packets-print-cards.js)', () => {
  it('uses exact Sound Swap wording, shows grapheme mapping on encoding rows, and powers on-screen audio + live tally', () => {
    const state = {
      title: 'Digraph Lesson',
      words: ['ship', 'shop'],
      activities: ['mapping', 'manipulation'],
      helpMode: 'practice',
      helpFadeAfter: 2,
      core,
      dictionary,
      lesson: {
        audio: { w_ship: 'data:audio/wav;base64,UklGRg==', p_sh: 'data:audio/wav;base64,UklGRg==' },
        blocks: [
          { activity: 'mapping', items: [{ word: 'ship', phonemes: ['sh', 'i', 'p'], wordAudio: 'w_ship', phonemeClips: ['p_sh'] }, { word: 'shop', phonemes: ['sh', 'o', 'p'] }] },
          { activity: 'manipulation', items: [{ word: 'ship', phonemes: ['sh', 'i', 'p'], target: 'chip', instructionText: 'Say ship. Change /sh/ to /ch/.', wordAudio: 'w_ship' }] },
        ],
      },
    };
    const model = cards.buildDirectInstructionScriptModel(state);
    const mapSec = model.sections.find((s) => s.id === 'test_mapping');
    const manipSec = model.sections.find((s) => s.id === 'test_manipulation');
    const fixSec = model.sections.find((s) => s.id === 'correction');
    expect(mapSec.items[0].secondary).toContain('letters: sh · i · p');
    expect(manipSec.turns[0].lines[0].say).toContain('Say ship. Change /sh/ to /ch/.');
    expect(fixSec.notes.join(' ')).toContain('first 2 words');

    // Interactive on-screen view: audio buttons, live tally + missed bar, and Fix a miss jump link.
    const dom = new JSDOM('<!doctype html><html><body><main><button id="open" type="button">Open</button></main></body></html>', { pretendToBeVisual: true });
    const w = dom.window, d = w.document;
    opened.push(w);
    w.scrollTo = () => {};
    let playedCount = 0;
    w.Audio = class FakeAudio {
      constructor(src) { this.src = src; }
      addEventListener() {}
      play() { playedCount++; return Promise.resolve(); }
      pause() {}
    };
    const api = cards.create(d, w);
    api.openDirectInstructionScript(state);
    const view = api.diScriptView();
    const playBtns = view.querySelectorAll('[data-di-play="1"]');
    expect(playBtns.length).toBeGreaterThanOrEqual(2);
    playBtns[0].click();
    expect(playedCount).toBe(1);
    expect(view.querySelector('[data-di-jump-fix="1"]').getAttribute('href')).toBe('#pc-di-sec-correction');

    const missBtns = view.querySelectorAll('[data-di-mark="miss"]');
    expect(missBtns.length).toBeGreaterThanOrEqual(2);
    expect(view.querySelector('[data-di-missed-bar="1"]').hidden).toBe(true);
    missBtns[0].click();
    expect(view.querySelector('[data-di-missed-bar="1"]').hidden).toBe(false);
    expect(view.querySelector('[data-di-missed-bar="1"]').textContent).toContain('ship');
    view.querySelector('.pc-di-clear-marks').click();
    expect(view.querySelector('[data-di-missed-bar="1"]').hidden).toBe(true);
  });

  it('builds a zero-AI Vocabulary Direct Instruction Teacher script and blocks Check mode', () => {
    const entries = [
      { word: 'habitat', meaning: 'the natural home of a plant or animal', example: 'A pond is a frog habitat.', blank: 'A pond is a frog ____.', blankAnswer: 'habitat' },
      { word: 'predator', meaning: 'an animal that hunts other animals', example: 'The hawk is a predator.', blank: 'The hawk is a ____.', blankAnswer: 'predator' },
    ];
    const checkModel = cards.buildVocabDiScriptModel({ title: 'Science Words', mode: 'probe', entries });
    expect(checkModel.empty).toBe(true);
    expect(checkModel.isCheckMode).toBe(true);

    const model = cards.buildVocabDiScriptModel({
      title: 'Science Words',
      mode: 'practice',
      teachMissed: true,
      entries,
      bilingualGlossary: { habitat: { es: 'hábitat' } },
    });
    expect(model.empty).toBe(false);
    expect(model.sections.map((s) => s.id)).toEqual(['test_vocab_teach', 'test_vocab_check', 'correction', 'close']);
    const text = cards.vocabDiScriptToText(model);
    expect(text).toContain('habitat');
    expect(text).toContain('the natural home of a plant or animal');
    expect(text).toContain('A pond is a frog habitat.');
    expect(text).toContain('es: hábitat');
    const html = cards.buildVocabDiScriptHtml({ title: '<img src=x>', mode: 'practice', entries });
    expect(html).not.toMatch(/<img|<script/i);
    expect(html).toContain("default-src 'none'");
  });
});

describe('5. Read-Along Teacher script pre-teach & preview, and Diagnostic script handoffs', () => {
  it('Read-Along script renders optional Key words to preview and echo tip while keeping 3 h2s and strict CSP', () => {
    const html = read('packets-read-along.html');
    const dom = new JSDOM(html, { url: 'https://packets.test/packets-read-along.html', runScripts: 'outside-only' });
    const w = dom.window, d = w.document;
    opened.push(w);
    for (const sc of d.querySelectorAll('script[src]')) {
      const src = sc.getAttribute('src');
      if (src === 'packets_voice_engine.js') continue;
      w.eval(read(src));
    }
    const api = w.AlloReadAlongWorksheet;
    const scriptHtml = api.buildReadAloudScriptHtml({
      title: 'How Clouds Form',
      lang: 'en',
      mode: 'practice',
      pages: [['Sunlight warms the water.', 'Water turns into vapor.']],
      questions: [{ id: 'q1', prompt: 'What warms the water?', kind: 'mc', choices: ['Sunlight', 'Snow'], answer: 0, evidence: [0] }],
      wordMeanings: { vapor: 'water in the form of gas' },
      bilingualGlossary: { vapor: { es: 'vapor' } },
    });
    expect(scriptHtml).toContain("script-src 'none'");
    const sdoc = new JSDOM(scriptHtml).window.document;
    expect([...sdoc.querySelectorAll('h2')].map((h) => h.textContent)).toEqual(['Before reading', 'During reading', 'After reading']);
    expect(sdoc.querySelector('[data-script-preteach="1"]').textContent).toContain('vapor');
    expect(sdoc.querySelector('[data-script-preteach="1"]').textContent).toContain('water in the form of gas');
    expect(squash(sdoc.body.textContent)).toContain('Echo option:');
  });

  it('Sound Check and Word Reading Check expose Open Teacher script links wired with script=1', () => {
    const scDoc = new JSDOM(read('packets-sound-check.html')).window.document;
    const catDoc = new JSDOM(read('packets-cat.html')).window.document;
    expect(scDoc.getElementById('sc-open-script').textContent).toBe('Open Teacher script');
    expect(scDoc.getElementById('sc-open-script').hidden).toBe(true);
    expect(catDoc.getElementById('cat-open-script').textContent).toBe('Open Teacher script');
    expect(catDoc.getElementById('cat-open-script').hidden).toBe(true);
    expect(read('packets-sound-check.js')).toContain("'+ '&script=1'".replace("'+ '", ''));
    expect(read('packets-cat.js')).toContain("'&script=1'");
  });
});
