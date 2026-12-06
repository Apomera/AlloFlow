import { describe, it, expect } from 'vitest';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(__dirname, '..');
require(path.join(ROOT, 'word_sounds_take_home_loader.js'));
const loader = globalThis.AlloWordSoundsTakeHome;
const sortWriteAdapters = require(path.join(ROOT, 'packet_sort_write_adapters.js'));
const choice = require(path.join(ROOT, 'packet_choice_builder.js'));
const stem = require(path.join(ROOT, 'packet_stem_lab_builder.js'));
const life = require(path.join(ROOT, 'packet_life_skills_builder.js'));
const manip = require(path.join(ROOT, 'packet_manipulative_builder.js'));
const sel = require(path.join(ROOT, 'packet_sel_builder.js'));
const vocab = require(path.join(ROOT, 'packet_vocab_builder.js'));
const verifyCore = require(path.join(ROOT, 'packets_verify_core.js'));

function createSpeechMock(initialVoices) {
  let voices = Array.isArray(initialVoices)
    ? initialVoices.slice()
    : [{ name: 'Local English', lang: 'en-US', localService: true }];
  const spoken = [];
  const listeners = { voiceschanged: [] };
  let cancelCount = 0;
  let speaking = false;
  let current = null;

  class MockUtterance {
    constructor(text) {
      this.text = String(text || '');
      this.rate = 1;
      this.lang = '';
      this.voice = null;
      this.onend = null;
      this.onerror = null;
    }
  }

  const synth = {
    get speaking() { return speaking; },
    pending: false,
    getVoices() { return voices.slice(); },
    addEventListener(ev, fn) {
      if (!listeners[ev]) listeners[ev] = [];
      listeners[ev].push(fn);
    },
    removeEventListener(ev, fn) {
      if (!listeners[ev]) return;
      listeners[ev] = listeners[ev].filter((f) => f !== fn);
    },
    speak(u) {
      speaking = true;
      current = u;
      spoken.push({ text: u.text, rate: u.rate, lang: u.lang, voice: u.voice, utterance: u });
      // 2026-11-29: this voice starts at once. A reading is counted only once the voice has started
      // (tests/packets_round2_player_a11y_2026_11_29.test.js), so a stand-in that never says so counts none.
      if (typeof u.onstart === 'function') u.onstart();
    },
    cancel() {
      cancelCount += 1;
      speaking = false;
      current = null;
    },
    finishCurrent() {
      const u = current;
      speaking = false;
      current = null;
      if (u && typeof u.onend === 'function') u.onend();
    },
  };

  return {
    synth,
    MockUtterance,
    spoken,
    get cancelCount() { return cancelCount; },
    get speaking() { return speaking; },
    setVoices(next, fireEvent = true) {
      voices = Array.isArray(next) ? next.slice() : [];
      if (fireEvent) {
        (listeners.voiceschanged || []).slice().forEach((fn) => fn());
      }
    },
  };
}

function bootPacket(html, opts = {}) {
  const speech = opts.noSpeech ? null : createSpeechMock(opts.voices);
  const downloads = [];
  const dom = new JSDOM(html, {
    url: 'https://packets.local/student.html',
    runScripts: 'dangerously',
    pretendToBeVisual: true,
    beforeParse(win) {
      if (speech) {
        win.speechSynthesis = speech.synth;
        win.SpeechSynthesisUtterance = speech.MockUtterance;
      } else {
        delete win.speechSynthesis;
        delete win.SpeechSynthesisUtterance;
      }
      let nextBlobId = 1;
      const blobContents = new Map();
      win.URL.createObjectURL = (blob) => {
        const id = 'blob:test-' + (nextBlobId++);
        blobContents.set(id, blob);
        return id;
      };
      win.URL.revokeObjectURL = () => {};
      win._blobContents = blobContents;
    },
  });
  const doc = dom.window.document;
  if (opts.lang) doc.documentElement.lang = opts.lang;
  if (opts.audioSpeed) doc.documentElement.setAttribute('data-audio-speed', opts.audioSpeed);

  const origCreate = doc.createElement.bind(doc);
  doc.createElement = function (tag) {
    const node = origCreate(tag);
    if (String(tag).toLowerCase() === 'a') {
      node.click = function () {
        const blob = dom.window._blobContents.get(node.href);
        downloads.push({ download: node.download, href: node.href, blob });
      };
    }
    return node;
  };

  const start = (learner = 'Wave50Tester') => {
    const inp = doc.getElementById('learner-name');
    if (inp) inp.value = learner;
    const btn = doc.querySelector('#app button.primary');
    if (!btn) throw new Error('Start button not found');
    btn.click();
  };

  return { dom, win: dom.window, doc, speech, downloads, start };
}

async function expectClosedVerified(html) {
  const report = await verifyCore.verifyPacket(html);
  expect(report.ok).toBe(true);
  expect(report.result).toBe('closed');
  expect(report.counts.look).toBe(0);
  expect(report.counts.notExpected).toBe(0);
  // Subtract allowlisted offline goDeeper attribution links (https://alloflow.dev/...) alongside http-equiv.
  const goDeeperMatches = (html.match(/https:\/\/alloflow\.dev\//g) || []).length;
  expect(html.split('http').length - 1).toBe((html.split('http-equiv').length - 1) + goDeeperMatches);
}

async function readBlobText(blob) {
  if (!blob) return '';
  if (typeof blob.text === 'function') return blob.text();
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = reject;
    reader.readAsText(blob);
  });
}

describe('Wave 50 P0 — Sealed Check TOOLS, Strict Local Read Aloud & Check Gating', () => {
  it('includes readAloud and slowAudio in sealed Check score.tools, #score CSV tools_used, and Teacher Review', async () => {
    const made = manip.buildManipulativePacket({
      loader,
      starterId: 'bal_one_step_g6',
      mode: 'probe',
      form: 'Form A',
      allowReadAloudInCheck: true,
      items: [manip.findStarter('bal_one_step_g6').items[0]],
    });
    expect(made.lesson.check.readAloudAccommodation).toBe(true);
    await expectClosedVerified(made.html);

    const parts = verifyCore.readParts(made.html);
    expect(parts.manifest.check.readAloudAccommodation).toBe(true);

    const t = bootPacket(made.html);
    t.start('CheckStudent');
    const beginBtn = t.doc.querySelector('[data-check-begin]');
    if (beginBtn) beginBtn.click();

    // Enable 0.75x slow audio via Reading Tools Aa toolbar
    t.doc.querySelector('[data-tools-open]').click();
    const slowBtn = t.doc.querySelector('[data-tool-audio-speed]');
    expect(slowBtn).toBeTruthy();
    slowBtn.click();
    expect(t.doc.documentElement.getAttribute('data-audio-speed')).toBe('0.75');

    // Click Read aloud on the scored check item
    const raBtn = t.doc.querySelector('[data-read-aloud-btn]');
    expect(raBtn && !raBtn.hidden).toBe(true);
    raBtn.click();
    expect(t.speech.spoken.length).toBe(1);
    expect(t.speech.spoken[0].rate).toBe(0.75);

    // Wait past the 250ms anti-double-tap guard, then submit answer
    await new Promise((r) => setTimeout(r, 280));
    t.doc.querySelector('[data-bal-x]').value = '4';
    t.doc.querySelector('[data-mn-submit]').click();

    // Open in-file Teacher Review screen and verify Read aloud + Slower (0.75x) appear
    const teacherOpen = t.doc.querySelector('[data-teacher-open]');
    expect(teacherOpen).toBeTruthy();
    teacherOpen.click();
    const reviewText = t.doc.querySelector('[data-review]').textContent;
    expect(reviewText).toContain('Read aloud');
    expect(reviewText).toContain('Audio speed: Slower (0.75x)');
    t.doc.querySelector('[data-review-close]').click();

    // Save CSV and JSON results, verify #score tools_used and JSON score.tools
    const csvBtn = t.doc.querySelector('[data-save-csv]') || Array.from(t.doc.querySelectorAll('button')).find((b) => /CSV/i.test(b.textContent));
    expect(csvBtn).toBeTruthy();
    csvBtn.click();
    const moreFold = t.doc.querySelector('details');
    if (moreFold) moreFold.open = true;
    const jsonBtn = Array.from(t.doc.querySelectorAll('button')).find((b) => /Save my work as a file/i.test(b.textContent));
    expect(jsonBtn).toBeTruthy();
    jsonBtn.click();

    const csvDl = t.downloads.find((d) => /\.csv$/i.test(d.download));
    const jsonDl = t.downloads.find((d) => /\.json$/i.test(d.download));
    expect(csvDl).toBeTruthy();
    expect(jsonDl).toBeTruthy();

    const csvText = await readBlobText(csvDl.blob);
    const scoreLine = csvText.split(/\r?\n/).find((l) => l.startsWith('"#score"'));
    expect(scoreLine).toBeTruthy();
    expect(scoreLine).toContain('tools_used=');
    expect(scoreLine).toContain('readAloud');
    expect(scoreLine).toContain('slowAudio');

    const jsonObj = JSON.parse(await readBlobText(jsonDl.blob));
    expect(jsonObj.score.tools).toContain('readAloud');
    expect(jsonObj.score.tools).toContain('slowAudio');

    const parsed = loader.parseResult(jsonObj);
    expect(parsed.ok).toBe(true);
    expect(parsed.result.score.tools).toContain('readAloud');
    expect(parsed.result.score.tools).toContain('slowAudio');

    t.dom.window.close();
  });

  it('strictly enforces localService === true (zero cloud fallback) and recovers cleanly on voiceschanged with exact BCP-47 boundary matching', async () => {
    const tpl = choice.templateById('sci_states_matter_sort');
    const made = choice.buildChoicePacket({
      loader,
      adapters: sortWriteAdapters,
      activity: 'concept_sort',
      title: tpl.title,
      item: tpl.item,
      labels: { read_aloud: 'Leer en voz alta', stop_reading: 'Detener lectura' },
    });
    await expectClosedVerified(made.html);

    // 1. Cloud-only voices + wrong-language local voice ('eo' must NOT match 'en'!)
    const tCloud = bootPacket(made.html, {
      voices: [
        { name: 'Cloud English', lang: 'en-US', localService: false },
        { name: 'Local Esperanto', lang: 'eo', localService: true },
        { name: 'Local Spanish', lang: 'es-MX', localService: true },
      ],
    });
    tCloud.start();
    const btnCloud = tCloud.doc.querySelector('[data-read-aloud-btn]');
    expect(btnCloud).toBeTruthy();
    expect(btnCloud.hidden).toBe(true);
    expect(btnCloud.textContent).toBe('Leer en voz alta');
    // Even forced click must NOT fall back to cloud TTS
    btnCloud.click();
    expect(tCloud.speech.spoken.length).toBe(0);
    expect(btnCloud.getAttribute('aria-pressed')).toBe('false');
    tCloud.dom.window.close();

    // 2. Empty voices at first load -> voiceschanged adds a local en-GB voice -> unhides & speaks
    const tAsync = bootPacket(made.html, { voices: [] });
    tAsync.start();
    const btnAsync = tAsync.doc.querySelector('[data-read-aloud-btn]');
    expect(btnAsync).toBeTruthy();
    expect(btnAsync.hidden).toBe(true);
    btnAsync.click();
    expect(tAsync.speech.spoken.length).toBe(0);

    // Cloud voice arriving on voiceschanged must still keep button hidden
    tAsync.speech.setVoices([{ name: 'Cloud Only', lang: 'en-US', localService: false }], true);
    expect(btnAsync.hidden).toBe(true);

    // Local voice arriving on voiceschanged unhides button and uses localized labels
    tAsync.speech.setVoices([
      { name: 'Cloud Only', lang: 'en-US', localService: false },
      { name: 'Local UK', lang: 'en-GB', localService: true },
    ], true);
    expect(btnAsync.hidden).toBe(false);
    btnAsync.click();
    expect(tAsync.speech.spoken.length).toBe(1);
    expect(tAsync.speech.spoken[0].voice.localService).toBe(true);
    expect(tAsync.speech.spoken[0].voice.name).toBe('Local UK');
    expect(btnAsync.textContent).toBe('Detener lectura');
    tAsync.dom.window.close();
  });

  it('gates Read Aloud in life_signs Check mode by default (never speaks Sign title), and enables + stamps accommodation when allowReadAloudInCheck is true', async () => {
    // Default life_signs Check: Read Aloud OFF, no speechSynthesis in HTML
    const defaultCheck = life.buildLifeSkillsPacket({
      loader,
      starterId: 'ls_community_signs',
      mode: 'probe',
      form: 'Form A',
    });
    expect(defaultCheck.lesson.check.readAloudAccommodation).toBeUndefined();
    expect(defaultCheck.html).not.toMatch(/\bspeechSynthesis\b/);
    await expectClosedVerified(defaultCheck.html);

    const tDef = bootPacket(defaultCheck.html);
    tDef.start();
    const beginDef = tDef.doc.querySelector('[data-check-begin]');
    if (beginDef) beginDef.click();
    expect(tDef.doc.querySelector('[data-read-aloud-btn]')).toBeNull();
    tDef.dom.window.close();

    // Mixed life skills Check containing life_signs (omitted flag): life_signs item still has NO Read Aloud
    const signsStarter = life.findStarter('ls_community_signs');
    const moneyStarter = life.findStarter('ls_money_change');
    const mixedCheck = life.buildLifeSkillsPacket({
      loader,
      activity: 'mixed',
      mode: 'probe',
      blocks: [
        { activity: 'life_signs', items: [signsStarter.items[0]] },
        { activity: 'life_money', items: [moneyStarter.items[0]] },
      ],
    });
    await expectClosedVerified(mixedCheck.html);
    const tMix = bootPacket(mixedCheck.html);
    tMix.start();
    const beginMix = tMix.doc.querySelector('[data-check-begin]');
    if (beginMix) beginMix.click();
    expect(tMix.doc.querySelector('[data-read-aloud-btn]')).toBeNull();
    tMix.dom.window.close();

    // Explicit accommodation: allowReadAloudInCheck: true
    const accCheck = life.buildLifeSkillsPacket({
      loader,
      starterId: 'ls_community_signs',
      mode: 'probe',
      form: 'Form A',
      allowReadAloudInCheck: true,
    });
    expect(accCheck.lesson.check.readAloudAccommodation).toBe(true);
    await expectClosedVerified(accCheck.html);
    const accParts = verifyCore.readParts(accCheck.html);
    expect(accParts.manifest.check.readAloudAccommodation).toBe(true);

    const tAcc = bootPacket(accCheck.html);
    tAcc.start();
    const beginAcc = tAcc.doc.querySelector('[data-check-begin]');
    if (beginAcc) beginAcc.click();
    const btnAcc = tAcc.doc.querySelector('[data-read-aloud-btn]');
    expect(btnAcc && !btnAcc.hidden).toBe(true);
    btnAcc.click();
    expect(tAcc.speech.spoken.length).toBe(1);
    expect(tAcc.speech.spoken[0].text).toContain('Sign:');
    tAcc.dom.window.close();

    // Practice mode preserves Read Aloud on life_signs
    const pracSigns = life.buildLifeSkillsPacket({ loader, starterId: 'ls_community_signs' });
    await expectClosedVerified(pracSigns.html);
    const tPrac = bootPacket(pracSigns.html);
    tPrac.start();
    const btnPrac = tPrac.doc.querySelector('[data-read-aloud-btn]');
    expect(btnPrac && !btnPrac.hidden).toBe(true);
    tPrac.dom.window.close();
  });

  it('honors allowReadAloudInCheck: false / true across choice, stem_lab, manipulatives, and vocab builders', async () => {
    const choiceTpl = choice.templateById('sci_states_matter_sort');
    const cOff = choice.buildChoicePacket({
      loader, adapters: sortWriteAdapters, activity: 'concept_sort', title: choiceTpl.title, item: choiceTpl.item,
      mode: 'probe', allowReadAloudInCheck: false,
    });
    expect(cOff.html).not.toMatch(/\bspeechSynthesis\b/);
    await expectClosedVerified(cOff.html);

    const cOn = choice.buildChoicePacket({
      loader, adapters: sortWriteAdapters, activity: 'concept_sort', title: choiceTpl.title, item: choiceTpl.item,
      mode: 'probe', allowReadAloudInCheck: true,
    });
    expect(cOn.lesson.check.readAloudAccommodation).toBe(true);
    await expectClosedVerified(cOn.html);

    const st = stem.starterById('circuit_series_basics');
    const sOff = stem.buildStemLabPacket({
      loader, activity: st.activity, title: st.title, items: st.items,
      mode: 'probe', allowReadAloudInCheck: false,
    });
    expect(sOff.html).not.toMatch(/\bspeechSynthesis\b/);
    await expectClosedVerified(sOff.html);

    const sOn = stem.buildStemLabPacket({
      loader, activity: st.activity, title: st.title, items: st.items,
      mode: 'probe', allowReadAloudInCheck: true,
    });
    expect(sOn.lesson.check.readAloudAccommodation).toBe(true);
    await expectClosedVerified(sOn.html);

    const mOff = manip.buildManipulativePacket({
      loader, starterId: 'bal_one_step_g6', mode: 'probe', allowReadAloudInCheck: false,
    });
    expect(mOff.html).not.toMatch(/\bspeechSynthesis\b/);
    await expectClosedVerified(mOff.html);

    // Vocab check mode gating
    const rows = [
      { key: 'orbit', word: 'orbit', senseId: 's1', def: 'The curved path of one object around another in space', wrong: [{ word: 'crater', def: 'A bowl-shaped hole on a planet surface' }, { word: 'comet', def: 'An icy body that travels near the sun' }, { word: 'eclipse', def: 'When one space body blocks light to another' }] },
      { key: 'crater', word: 'crater', senseId: 's2', def: 'A bowl-shaped hole on a planet surface', wrong: [{ word: 'orbit', def: 'The curved path of one object around another in space' }, { word: 'comet', def: 'An icy body that travels near the sun' }, { word: 'eclipse', def: 'When one space body blocks light to another' }] },
      { key: 'comet', word: 'comet', senseId: 's3', def: 'An icy body that travels near the sun', wrong: [{ word: 'orbit', def: 'The curved path of one object around another in space' }, { word: 'crater', def: 'A bowl-shaped hole on a planet surface' }, { word: 'eclipse', def: 'When one space body blocks light to another' }] },
      { key: 'eclipse', word: 'eclipse', senseId: 's4', def: 'When one space body blocks light to another', wrong: [{ word: 'orbit', def: 'The curved path of one object around another in space' }, { word: 'crater', def: 'A bowl-shaped hole on a planet surface' }, { word: 'comet', def: 'An icy body that travels near the sun' }] },
    ];
    const vLessonOff = vocab.lessonFromVocab({ loader, rows, types: ['meaning'], mode: 'check', allowReadAloudInCheck: false });
    expect(vLessonOff.check.readAloudAccommodation).toBeUndefined();
    expect(vLessonOff.blocks[0].items.every((it) => it.read === false)).toBe(true);
    const vBuiltOff = vocab.buildVocabPacket({ loader, lesson: vLessonOff, rows });
    expect(vBuiltOff.manifest.vocab.readAloud).toBe(false);

    const vLessonOn = vocab.lessonFromVocab({ loader, rows, types: ['meaning'], mode: 'check', allowReadAloudInCheck: true });
    expect(vLessonOn.check.readAloudAccommodation).toBe(true);
    expect(vLessonOn.blocks[0].items.every((it) => it.read === true)).toBe(true);
    const vBuiltOn = vocab.buildVocabPacket({ loader, lesson: vLessonOn, rows });
    expect(vBuiltOn.manifest.check.readAloudAccommodation).toBe(true);
    expect(vBuiltOn.manifest.vocab.readAloud).toBe(true);
  });

  it('localizes segmentation.js put-back and selected labels in adapter and ui_strings.js while preserving letter_tracing & symbol_runner', () => {
    const seg = loader.ADAPTERS.segmentation;
    expect(seg.labels.segmentation_put_back).toBe('↩ Put back');
    expect(seg.labels.segmentation_put_back_label).toBe('Put back in sound pool');
    expect(seg.labels.segmentation_selected).toContain('{sound}');

    // Verify letter_tracing & symbol_runner stayed intact after loader rebuild
    expect(loader.ADAPTERS.letter_tracing).toBeTruthy();
    expect(loader.ADAPTERS.letter_tracing.labels.letter_tracing_demo).toBe('Show how');
    expect(loader.CHECK_ADAPTERS.symbol_runner).toBeTruthy();

    // Verify ui_strings.js contains synced take_home_player_* labels
    const ui = JSON.parse(fs.readFileSync(path.join(ROOT, 'ui_strings.js'), 'utf8')).word_sounds;
    expect(ui.take_home_player_segmentation_put_back).toBe('↩ Put back');
    expect(ui.take_home_player_segmentation_put_back_label).toBe('Put back in sound pool');
    expect(ui.take_home_player_segmentation_selected).toBe('{sound} selected. Choose another box to move it, or tap Put back.');
    expect(ui.take_home_player_read_aloud).toBe('Read aloud');
    expect(ui.take_home_player_stop_reading).toBe('Stop reading');

    // Render segmentation with custom localized labels and assert put-back button + selection text use them
    const dom = new JSDOM('<!doctype html><html><body><div id="root"></div></body></html>');
    const doc = dom.window.document;
    const rootEl = doc.getElementById('root');
    const announced = [];
    const customL = Object.assign({}, loader.DEFAULT_LABELS, seg.labels, {
      segmentation_put_back: '↩ Devolver',
      segmentation_put_back_label: 'Devolver al grupo de sonidos',
      segmentation_selected: '{sound} seleccionado. Elige otra caja o toca Devolver.',
    });
    const el = (tag, attrs, children) => {
      const node = doc.createElement(tag);
      Object.keys(attrs || {}).forEach((k) => {
        if (k === 'text') node.textContent = attrs[k];
        else if (k === 'on') Object.keys(attrs.on).forEach((ev) => node.addEventListener(ev, attrs.on[ev]));
        else if (attrs[k] !== false && attrs[k] != null) node.setAttribute(k, attrs[k] === true ? '' : attrs[k]);
      });
      (children || []).forEach((c) => { if (c) node.appendChild(typeof c === 'string' ? doc.createTextNode(c) : c); });
      return node;
    };
    const item = {
      sounds: ['k', 'a', 't'],
      chips: [{ label: 'k', audio: 'a1' }, { label: 'a', audio: 'a2' }, { label: 't', audio: 'a3' }],
      wordAudio: 'w1',
      promptAudio: 'p1',
    };
    seg.render(item, {
      root: rootEl,
      el,
      L: customL,
      showLetters: true,
      fmt: (tpl, p) => String(tpl || '').replace(/\{(\w+)\}/g, (m, k) => (p && p[k] != null ? p[k] : m)),
      play: () => Promise.resolve(true),
      announce: (msg) => announced.push(msg),
      support: () => {},
      isDone: () => false,
      answer: () => 'correct',
    });

    const putBackBtn = rootEl.querySelector('[data-seg-put-back]');
    expect(putBackBtn).toBeTruthy();
    expect(putBackBtn.textContent).toBe('↩ Devolver');
    expect(putBackBtn.getAttribute('aria-label')).toBe('Devolver al grupo de sonidos');

    // Place tile 0 into box 0, then tap box 0 to select it
    rootEl.querySelector('[data-seg-tile="0"]').click();
    rootEl.querySelector('[data-seg-box="0"]').click();
    rootEl.querySelector('[data-seg-box="0"]').click();
    // segmentation writes to its live status node [data-seg-say] directly to prevent duplicate screen-reader speech.
    const sayEl = rootEl.querySelector('[data-seg-say]');
    const statusText = (sayEl && sayEl.textContent) || announced[announced.length - 1] || '';
    expect(statusText).toContain('seleccionado');
    dom.window.close();
  });

  it('keeps SEL Read Aloud working through consolidated takeHomeReadAloud without duplicated speechSynthesis wrapper', async () => {
    const made = sel.buildSelPacket({ loader, starterId: 'sel_first_then_routine' });
    await expectClosedVerified(made.html);
    const t = bootPacket(made.html);
    t.start();
    const btn = t.doc.querySelector('[data-read-aloud-btn]');
    expect(btn && !btn.hidden).toBe(true);
    btn.click();
    expect(t.speech.spoken.length).toBe(1);
    expect(t.speech.spoken[0].voice.localService).toBe(true);
    t.dom.window.close();
  });
});
