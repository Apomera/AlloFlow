import { describe, expect, it } from 'vitest';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const tool = require('../dev-tools/make_word_sounds_packet.cjs');
const parts = tool.loadParts();
const T = parts.loader;
const banks = tool.loadBanks({ shards: false });
const packet = (helpPlan, directions) => parts.builder.buildPacket({
  ...parts, banks: { ...banks, directions }, seed: 7, words: ['cat'], allowUnconverted: true,
  activities: ['segmentation', 'isolation'], helpPlan,
});
const L = Object.assign({}, T.DEFAULT_LABELS, T.HELP_LADDER_LABELS);
const fmt = (s, v) => String(s).replace(/\{(\w+)\}/g, (_, k) => (v && v[k] != null ? v[k] : ''));
const page = () => {
  const d = new JSDOM('<!doctype html><div id="root"></div>').window.document;
  const el = (tag, attrs, children) => {
    const node = d.createElement(tag);
    Object.keys(attrs || {}).forEach((k) => {
      if (k === 'text') node.textContent = attrs[k];
      else if (k === 'on') Object.keys(attrs.on).forEach((ev) => node.addEventListener(ev, attrs.on[ev]));
      else if (attrs[k] !== false && attrs[k] != null) node.setAttribute(k, attrs[k] === true ? '' : attrs[k]);
    });
    (children || []).forEach((c) => { if (c) node.appendChild(typeof c === 'string' ? d.createTextNode(c) : c); });
    return node;
  };
  return { d, el, root: d.getElementById('root') };
};
const ITEM = { id: 'i1', word: 'cat', position: 0, target: 'k', phonemes: ['k', 'a', 't'], promptAudio: 'p', wordAudio: 'w',
  choices: [{ label: 'k', audio: 'a1' }, { label: 'm', audio: 'a2' }, { label: 's', audio: 'a3' }] };
const findSounds = (showLetters, labels) => {
  const p = page();
  T.ADAPTERS.isolation.render(ITEM, { root: p.root, el: p.el, fmt, L: labels || L, showLetters, ordinal: () => 'first', support() {},
    play: () => Promise.resolve(true), playAll() {}, isDone: () => false, answer: () => 'correct', matches: (a, b) => a === b, sound: (l) => '/' + l + '/' });
  return p.root;
};

describe('Find Sounds: colored shapes in place of numbers', () => {
  it('letters off: a shape on each Listen and each choice, named for screen readers, no digits shown', () => {
    const root = findSounds(false);
    const choices = [...root.querySelectorAll('li.choice')];
    expect(choices).toHaveLength(3);
    expect(choices.map((c) => c.textContent).join('|')).not.toMatch(/\d/);
    expect(root.querySelectorAll('.snd-mk')).toHaveLength(6);
    expect(choices.map((c) => c.querySelector('.snd-mk-big').getAttribute('data-shape'))).toEqual(['0', '1', '2']);
    const [listen, choose] = choices[1].querySelectorAll('button');
    expect([listen.getAttribute('aria-label'), choose.getAttribute('aria-label')]).toEqual(['Listen to the square', 'Choose the square']);
    // Hear all outlines the choice without its number badge.
    expect(choices.map((c) => c.getAttribute('data-marker'))).toEqual(['circle', 'square', 'triangle']);
  });
  it('letters on, and a translation made before the shapes, are as before', () => {
    const on = findSounds(true);
    expect(on.querySelector('.snd-mk')).toBeNull();
    expect(on.textContent).toContain('/k/');
    const old = findSounds(false, Object.assign({}, L, { choose_marker: '' }));
    expect(old.querySelector('.snd-mk')).toBeNull();
    expect(old.querySelectorAll('.fw-num')).toHaveLength(3);
  });
  it('keeps older translations of the choices and score in a generated file', async () => {
    const { lesson } = await packet(null);
    const labels = { choose_sound: 'Elige el sonido {n}', done_summary: '{first} de {total}', done_activity: '{first} de {total}' };
    const html = T.buildHtml(lesson, { core: parts.core, labels });
    const actual = JSON.parse(/var labels=(.*);\nvar matches=/.exec(html)[1]);
    expect(actual).toMatchObject({ ...labels, choose_marker: '', done_count: '', done_cheer: '', done_activity_count: '' });
  });
});

describe('Break it Down: the model fills in, fades, then "Your turn."', () => {
  const segSteps = T.ADAPTERS.segmentation.helpSteps;
  const ITEM_SEG = { sounds: ['sh', 'i', 'p'], phonemes: ['sh', 'i', 'p'], chips: [{ label: 'p' }, { label: 'sh' }, { label: 'f' }, { label: 'i' }],
    answerAudio: ['w', 'c1', 'c2', 'c3'], wordAudio: 'w' };
  it('each box of the model names its tile color slot', () => {
    const model = segSteps(ITEM_SEG, {}).find((s) => s.id === 'model');
    expect(model.fillInOrder).toBe(true);
    expect(model.boxes.map((b) => b.slot)).toEqual([1, 3, 0]);
  });
  it.each(['normal', 'reduced', 'less'])('fills in order and plays the recorded handoff (%s motion)', async (motion) => {
    const p = page();
    const timers = [], played = [];
    const win = { setTimeout: (f, ms) => { timers.push([f, ms]); return timers.length; }, clearTimeout() {} };
    win.matchMedia = () => ({ matches: motion === 'reduced' });
    if (motion === 'less') p.d.documentElement.setAttribute('data-lt-motion', '1');
    const hl = T._helpLadder({ doc: p.d, win, el: p.el, fmt, L, announce() {},
      lesson: { feedback: { yourTurn: 'turn' }, showLetters: false, helpPlan: { mode: 'practice', before: true, afterMiss: true, afterItem: true, ladder: 'full' } },
      play: (id) => { played.push(id); return Promise.resolve(true); }, helpCore: T.HELP_LADDER, helpSteps: { segmentation: segSteps } });
    const slot = p.d.createElement('div');
    hl.runStep('model', { activity: 'segmentation' }, ITEM_SEG, p.d.createElement('div'), slot, true);
    const boxes = () => [...slot.querySelectorAll('[data-help-box]')];
    const lit = () => boxes().map((b) => b.classList.contains('is-lit'));
    const settle = () => new Promise((r) => setTimeout(r, 0));
    expect(lit()).toEqual([true, false, false]);
    expect(slot.querySelector('[data-help-boxes]').textContent).toBe('');
    expect(boxes()[0].getAttribute('style')).toContain('var(--c1b');
    await settle(); timers.shift()[0](); await settle();
    expect(lit()).toEqual([true, true, false]);
    let faded = false;
    for (let g = 0; g < 10 && timers.length; g++) {
      const [f, ms] = timers.shift();
      if (ms === 650) faded = boxes().every((b) => b.classList.contains('is-fading'));
      f(); await settle();
    }
    expect(faded).toBe(motion === 'normal');
    expect(lit()).toEqual([false, false, false]);
    expect(slot.querySelector('.help-ladder-msg').textContent).toBe('Your turn.');
    expect(slot.querySelector('.help-ladder-msg').getAttribute('role')).toBe('status');
    expect(played).toEqual(['c1', 'c2', 'c3', 'w', 'turn']);
  });
});

describe('offline practice and check files', () => {
  it('embeds a single handoff in the selected language even with teaching after misses off', async () => {
    const directions = require('../audio_bank_directions_es.json');
    const { lesson, html } = await packet({ mode: 'custom', before: true, afterMiss: false }, directions);
    expect(lesson.teach).toBeUndefined();
    expect(lesson.audio[lesson.feedback.yourTurn]).toBe(directions.teach.yourTurn);
    expect(html).toContain(directions.teach.yourTurn);
    expect(html).toContain('@media (prefers-reduced-motion:no-preference){.done-stars i{animation:lt-pop');
    expect(html).toContain('[data-lt-motion="1"] *{transition:none!important;animation:none!important}');
    expect(html).toContain('.help-ladder-box{transition:opacity');
  });
  it('omits the recorded handoff and practice motion from checks', async () => {
    const { lesson, html } = await packet({ mode: 'check' });
    expect(lesson.feedback.yourTurn).toBeUndefined();
    expect(html).not.toContain('.done-stars i{animation:');
    expect(html).not.toContain('.help-ladder-box{transition:');
  });
});
