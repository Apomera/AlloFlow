// @vitest-environment jsdom
// 2026-11-29: three small improvements to Packets student files, run on REAL built files in jsdom.
// 1. Read aloud (takeHomeReadAloud) also reads the answer choices that show as text, and says so on screen when the
//    device has no voice for the file's language (before, the button was only hidden).
// 2. The start screen has "Type a name instead" beside the code name lists, and Continue does not ask for a name again.
// 3. After an answer, the feedback line and Next are scrolled into view when they are below the screen.
import { describe, it, expect } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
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
const core = new Function(readFileSync(path.join(ROOT, 'word_sounds_core.js'), 'utf8') + ';return createWordSoundsCore();')();

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const LOCAL_VOICE = { name: 'Local English', lang: 'en-US', localService: true };

// A device voice stand-in. voices: the list getVoices() hands over now (change it, then arrive(), for a late voice).
function speechMock(voices) {
  const spoken = [];
  const listeners = [];
  const synth = {
    speaking: false,
    pending: false,
    voices: voices || [LOCAL_VOICE],
    getVoices() { return synth.voices; },
    speak(u) { spoken.push(u.text); },
    cancel() {},
    addEventListener(type, fn) { if (type === 'voiceschanged') listeners.push(fn); },
    removeEventListener(type, fn) { const at = listeners.indexOf(fn); if (at >= 0) listeners.splice(at, 1); },
    arrive(list) { synth.voices = list; listeners.slice().forEach((fn) => fn()); },
  };
  return { synth, spoken, Utterance: class { constructor(text) { this.text = String(text || ''); } } };
}

// Opens a built file with its script running. speech: a speechMock(), or null for a browser with no speech at all.
function boot(html, { speech = speechMock(), url = 'https://packets.local/student.html', beforeParse } = {}) {
  const dom = new JSDOM(html, { url, runScripts: 'dangerously', pretendToBeVisual: true, beforeParse(win) {
    if (speech) { win.speechSynthesis = speech.synth; win.SpeechSynthesisUtterance = speech.Utterance; }
    else { delete win.speechSynthesis; delete win.SpeechSynthesisUtterance; }
    win.URL.createObjectURL = () => 'blob:test-url';
    win.URL.revokeObjectURL = () => {};
    if (beforeParse) beforeParse(win);
  } });
  const win = dom.window, doc = win.document;
  const start = (name = 'Tester') => {
    doc.getElementById('learner-name').value = name;
    doc.querySelector('#app button.primary').click();
    const begin = doc.querySelector('[data-check-begin]');
    if (begin) begin.click();
  };
  const read = () => { doc.querySelector('[data-read-aloud-btn]').click(); return speech.spoken[speech.spoken.length - 1]; };
  return { dom, win, doc, speech, start, read };
}

const choicePacket = (templateId, extra) => {
  const tpl = choice.templateById(templateId);
  return { tpl, html: choice.buildChoicePacket(Object.assign({ loader, adapters: sortWriteAdapters, activity: tpl.activity, title: tpl.title, item: tpl.item }, extra || {})).html };
};
const stemPacket = (starterId, itemIndex) => {
  const st = stem.starterById(starterId);
  return { item: st.items[itemIndex], html: stem.buildStemLabPacket({ loader, activity: st.activity, title: st.title, items: [st.items[itemIndex]], datasetCsv: st.datasetCsv, unit: st.unit }).html };
};
const starterItem = (mod, starterId, itemIndex) => {
  const st = mod.findStarter(starterId);
  return { activity: st.activity, item: st.items[itemIndex] };
};

describe('takeHomeReadAloud: getChoices', () => {
  // The helper alone, with the smallest ctx it needs.
  const run = (options, labels) => {
    const dom = new JSDOM('<!doctype html><html lang="en"><body><div id="app"><div id="root"><p class="q">Q</p></div></div></body></html>', { pretendToBeVisual: true });
    const win = dom.window, doc = win.document;
    const speech = speechMock();
    win.speechSynthesis = speech.synth;
    win.SpeechSynthesisUtterance = speech.Utterance;
    const el = (tag, attrs, children) => {
      const node = doc.createElement(tag);
      Object.keys(attrs || {}).forEach((k) => {
        if (k === 'on') Object.keys(attrs.on).forEach((ev) => node.addEventListener(ev, attrs.on[ev]));
        else if (k === 'text') node.textContent = attrs.text;
        else if (k === 'hidden') node.hidden = !!attrs.hidden;
        else node.setAttribute(k, attrs[k]);
      });
      (children || []).forEach((c) => { if (c) node.appendChild(c); });
      return node;
    };
    const ctx = { root: doc.getElementById('root'), L: labels || {}, el, support() {} };
    loader._readAloud(ctx, loader._deviceVoice, options);
    doc.querySelector('[data-read-aloud-btn]').click();
    const said = speech.spoken[0];
    win.close();
    return said;
  };

  it('reads the question, then each choice with its number', () => {
    expect(run({ getText: () => 'Which one is a mammal?', getChoices: () => ['A whale', 'A shark.', '  ', 'A tuna'] }))
      .toBe('Which one is a mammal? Choice 1 of 3: A whale. Choice 2 of 3: A shark. Choice 3 of 3: A tuna.');
  });
  it('reads a titled plain list without numbers, and numbers a list of its own from 1', () => {
    expect(run({ getText: () => 'Sort the cards.', getChoices: () => [{ title: 'Cards to sort', plain: true, items: ['Ice', 'Steam'] }, 'Solid', 'Gas', { items: ['Up', 'Down'] }] }))
      .toBe('Sort the cards. Cards to sort. Ice. Steam. Choice 1 of 2: Solid. Choice 2 of 2: Gas. Choice 1 of 2: Up. Choice 2 of 2: Down.');
  });
  it('uses the file\'s own words for "Choice n of total" (the Hear all label, already in every language pack)', () => {
    expect(run({ getText: () => 'Pregunta.', getChoices: () => ['Uno', 'Dos'] }, { hear_all_now: 'Opción {n} de {total}' }))
      .toBe('Pregunta. Opción 1 de 2: Uno. Opción 2 de 2: Dos.');
  });
  it('says only the question when there are no choices, when getChoices is missing, or when it throws', () => {
    expect(run({ getText: () => 'Type the number.', getChoices: () => [] })).toBe('Type the number.');
    expect(run({ getText: () => 'Type the number.' })).toBe('Type the number.');
    expect(run({ getText: () => 'Type the number.', getChoices: () => { throw new Error('x'); } })).toBe('Type the number.');
    expect(run({ getText: () => 'A $& price', getChoices: () => ["$' and $1"] })).toBe("A $& price Choice 1 of 1: $' and $1.");
  });
});

describe('Read aloud reads the choices on screen: Sort, Order, Choice Board (packet_choice_builder.js)', () => {
  it('sort: the cards still to sort, then the groups by number; never the hint', () => {
    const { tpl, html } = choicePacket('sci_states_matter_sort');
    const t = boot(html);
    t.start();
    const said = t.read();
    // 2026-11-29: the cards come out in a mixed order; Read aloud follows the tray as it is on screen.
    const trayLine = () => 'Cards to sort. ' + [...t.doc.querySelectorAll('[data-cs-tray] [data-cs-card]')]
      .map((n) => [n.querySelector('.cs-card-text'), n.querySelector('.cs-card-detail')].filter(Boolean).map((x) => x.textContent).join('. ')).join('. ') + '.';
    expect(trayLine()).toContain('Ice cube. Hard frozen water.');
    expect(said).toContain('Sort each example into Solid, Liquid, or Gas.');
    expect(said).toContain(trayLine());
    expect(said).toContain('Choice 1 of 3: Solid. Keeps its own shape. Choice 2 of 3: Liquid. Flows to fit its container. Choice 3 of 3: Gas. Spreads out to fill space.');
    expect(said).not.toContain('(6)');
    expect(said).not.toContain(tpl.item.hint);
    expect(said).not.toMatch(/Not placed yet|Place here|Show hint|Check my sort/);
    // A card that is placed is no longer in "Cards to sort"; the groups stay.
    const select = t.doc.querySelector('[data-cs-select="c1"]');
    select.value = 'solid';
    select.dispatchEvent(new t.win.Event('change', { bubbles: true }));
    t.doc.querySelector('[data-read-aloud-btn]').click();
    const again = t.read();
    expect(trayLine()).not.toContain('Ice cube');
    expect(again).toContain(trayLine());
    expect(again).not.toContain('Ice cube');
    expect(again).toContain('Choice 1 of 3: Solid.');
    t.win.close();
  });

  it('order: the steps as they stand on screen, by number', () => {
    const { tpl, html } = choicePacket('sci_water_cycle_seq');
    const t = boot(html);
    t.start();
    const said = t.read();
    const onScreen = [...t.doc.querySelectorAll('[data-sq-step]')].map((row) => row.querySelector('.sq-label').textContent);
    expect(onScreen).toHaveLength(4);
    onScreen.forEach((label, i) => expect(said).toContain('Choice ' + (i + 1) + ' of 4: ' + label + '.'));
    expect(said).not.toContain(tpl.item.hint);
    expect(said).not.toMatch(/Up\.|Down\.|#1|Place\./);
    t.win.close();
  });

  it('choice board: the paths first; after a pick, what that path shows; writing has no choices', () => {
    const board = choicePacket('ela_story_elements_choice');
    const t = boot(board.html);
    t.start();
    const first = t.read();
    expect(first).toContain('Choice 1 of 3: Sort Story Parts. Sort story clues into Characters, Setting, and Plot Events.');
    expect(first).toContain('Choice 3 of 3: Complete Story Statements.');
    expect(first).not.toMatch(/Concept Sort|Cloze \/ Short-Answer/);
    t.doc.querySelector('[data-cb-pick="cloze_short"]').click();
    const cloze = t.read();
    expect(cloze).toContain('Use the word bank or type the term that completes each sentence.');
    expect(cloze).toContain('Word bank (tap a word to insert it). setting. conflict. climax. resolution.');
    expect(cloze).not.toContain('Choice 1 of 3: Sort Story Parts');
    expect(cloze).not.toContain('Read each sentence aloud to check if the term fits');
    t.win.close();

    const writing = choicePacket('ela_claim_evidence_write');
    const w = boot(writing.html);
    w.start();
    const said = w.read();
    expect(said).toContain('State a clear claim');
    expect(said).not.toMatch(/Choice \d+ of/);
    expect(said).not.toContain('engagement.');
    w.win.close();
  });
});

describe('Read aloud reads the choices on screen: STEM Lab (packet_stem_lab_builder.js)', () => {
  it('multiple choice: each answer by number, without the button\'s own "1."; never the hint', () => {
    const { item, html } = stemPacket('circuit_series_basics', 0);
    const t = boot(html);
    t.start();
    const said = t.read();
    expect(said).toContain(item.prompt);
    // 2026-12-07: STEM Lab shuffles the answer buttons since 2026-12-06 (wave 156), so the order read is the order on screen.
    const shown = [...t.doc.querySelectorAll('.stem-mc-btn')].map((b) => b.textContent.replace(/^\d+\.\s+/, '').trim());
    expect(shown.slice().sort()).toEqual(item.choices.slice().sort());
    shown.forEach((c, i) => expect(said).toContain('Choice ' + (i + 1) + ' of ' + shown.length + ': ' + c + '.'));
    expect(said).not.toMatch(/: \d\. /);
    expect(said).not.toContain(item.hint);
    t.win.close();
  });
  it('a typed number has no choices; angle names are read', () => {
    const typed = stemPacket('data_plant_growth', 0);
    const t = boot(typed.html);
    t.start();
    expect(t.read()).not.toMatch(/Choice \d+ of/);
    t.win.close();
    const angle = stemPacket('geom_angles_triangles', 0);
    const a = boot(angle.html);
    a.start();
    expect(a.read()).toContain('Choice 1 of 4: Acute. Choice 2 of 4: Right. Choice 3 of 4: Obtuse.');
    a.win.close();
  });
});

describe('Read aloud reads the choices on screen: Life Skills (packet_life_skills_builder.js)', () => {
  const one = (starterId, itemIndex, extra) => {
    const s = starterItem(life, starterId, itemIndex);
    return { item: s.item, html: life.buildLifeSkillsPacket(Object.assign({ loader, activity: s.activity, starterId, items: [s.item] }, extra || {})).html };
  };
  it('answer buttons, budget items and steps to order are read; bills and coins are not', () => {
    const transit = one('ls_transit_routes', 0);
    const t = boot(transit.html);
    t.start();
    const said = t.read();
    // 2026-11-29: the answer buttons come out in a mixed order; Read aloud follows the order on screen.
    const shown = [...t.doc.querySelectorAll('[data-ls-choice]')].map((b) => b.textContent);
    expect(shown.slice().sort()).toEqual(transit.item.choices.map((c) => c.label).sort());
    shown.forEach((label, i) => expect(said).toContain('Choice ' + (i + 1) + ' of 3: ' + label));
    expect(said).not.toContain(transit.item.hint);
    expect(said).not.toContain(transit.item.explain);
    t.win.close();

    const budget = boot(one('ls_money_change', 3).html);
    budget.start();
    expect(budget.read()).toContain('Choice 1 of 5: Whole Wheat Bread (needed), $3.50.');
    budget.win.close();

    const coins = boot(one('ls_money_change', 0).html);
    coins.start();
    expect(coins.read()).not.toMatch(/Choice \d+ of|Quarter|Dime/);
    coins.win.close();

    const steps = boot(one('ls_kitchen_safety', 1).html);
    steps.start();
    const order = [...steps.doc.querySelectorAll('[data-lk-step] .lk-seq-text')].map((n) => n.textContent);
    const heard = steps.read();
    expect(order).toHaveLength(4);
    order.forEach((text, i) => expect(heard).toContain('Choice ' + (i + 1) + ' of 4: ' + text));
    steps.win.close();
  });
  it('laundry sort: the clothes and the loads, never the care tags (reading the tag is the skill)', () => {
    const t = boot(one('ls_laundry_care', 0).html);
    t.start();
    const said = t.read();
    expect(said).toContain('White Cotton T-Shirt. New Dark Blue Jeans. Knit Wool Cardigan.');
    expect(said).toContain('Choice 1 of 3: Whites & Lights. Choice 2 of 3: Darks & Colors. Choice 3 of 3: Delicates (Cold).');
    expect(said).not.toMatch(/Cold Wash|Tumble Dry|No Bleach|Wash with Darks/);
    expect(said.match(/Whites & Lights/g)).toHaveLength(1);
    t.win.close();
  });
  it('a sign check keeps Read aloud off unless the teacher turned the accommodation on', () => {
    const off = boot(one('ls_community_signs', 0, { mode: 'probe', form: 'Form A' }).html);
    off.start();
    expect(off.doc.querySelector('[data-ls-choice]')).toBeTruthy();
    expect(off.doc.querySelector('[data-read-aloud-btn]')).toBeNull();
    expect(off.doc.querySelector('[data-read-aloud-no-voice]')).toBeNull();
    off.win.close();

    const on = boot(one('ls_community_signs', 0, { mode: 'probe', form: 'Form A', allowReadAloudInCheck: true }).html);
    on.start();
    const said = on.read();
    expect(said).toContain('Sign: EXIT.');
    const firstShown = on.doc.querySelector('[data-ls-choice]').textContent;
    expect(said).toContain('Choice 1 of 3: ' + firstShown);
    expect(said).toContain('Walk calmly through this door to leave the building.');
    on.win.close();
  });
});

describe('Read aloud reads the choices on screen: Manipulatives and SEL', () => {
  const manipOne = (starterId, itemIndex, extra) => {
    const s = starterItem(manip, starterId, itemIndex);
    return manip.buildManipulativePacket(Object.assign({ loader, activity: s.activity, starterId, items: [s.item] }, extra || {})).html;
  };
  it('manipulatives have no choices, except the three compare buttons in practice (never named in a check)', () => {
    const blocks = boot(manipOne('b10_place_value_g2', 0));
    blocks.start();
    expect(blocks.read()).not.toMatch(/Choice \d+ of/);
    blocks.win.close();

    const practice = boot(manipOne('frac_compare_add_g5', 0));
    practice.start();
    expect(practice.doc.querySelectorAll('[data-fb-cmp]')).toHaveLength(3);
    expect(practice.read()).toContain('Choice 1 of 3: Less than. Choice 2 of 3: Equal to. Choice 3 of 3: Greater than.');
    practice.win.close();

    const check = boot(manipOne('frac_compare_add_g5', 0, { mode: 'probe', form: 'Form A' }));
    check.start();
    expect(check.doc.querySelectorAll('[data-fb-cmp]')).toHaveLength(3);
    const said = check.read();
    expect(said).toContain('Compare 2/3 and 3/6');
    expect(said).not.toMatch(/Choice \d+ of|Less than|Greater than/);
    check.win.close();
  });
  it('SEL: checklist steps, strategy cards and supports are read; the private check-in and typed notes never are', () => {
    const steps = boot(sel.buildSelPacket({ loader, starterId: 'sel_first_then_routine' }).html);
    steps.start();
    expect(steps.read()).toContain('1. Open my materials and read the directions. 2. Start with the first question or section.');
    steps.win.close();

    const calm = boot(sel.buildSelPacket({ loader, starterId: 'sel_calm_reset_cards' }).html);
    calm.start();
    calm.doc.querySelector('[data-cm-state="wiggled"]').click();
    calm.doc.querySelector('[data-cm-tab="ground"]').click();
    const calmSaid = calm.read();
    expect(calmSaid).toContain('Choice 1 of 5: Paced breathing. Choice 2 of 5: 5-4-3-2-1 grounding.');
    expect(calmSaid).toContain('5 things I can see around me right now.');
    expect(calmSaid).not.toMatch(/Wiggled up|Ready to learn|Low energy|Need a break/);
    expect(calmSaid).not.toContain('Roll shoulders slowly');
    calm.win.close();

    const reflect = boot(sel.buildSelPacket({ loader, starterId: 'sel_udl_goal_check' }).html);
    reflect.start();
    reflect.doc.querySelector('[data-ur-goal]').value = 'SECRET_PRIVATE_GOAL_NOTE';
    const reflectSaid = reflect.read();
    expect(reflectSaid).toContain('Choice 1 of 7: Reading aloud. Choice 2 of 7: Larger print.');
    expect(reflectSaid).not.toContain('SECRET_PRIVATE_GOAL_NOTE');
    reflect.win.close();

    const timer = boot(sel.buildSelPacket({ loader, starterId: 'sel_focus_break_blocks' }).html);
    timer.start();
    expect(timer.read()).not.toMatch(/Choice \d+ of/);
    timer.win.close();
  });
});

describe('Read aloud on a device with no voice says so', () => {
  const NOTE = 'This device has no built-in reading voice.';
  it('a browser with no speech at all: the note stands in place of the button at once, and the tools panel says it', () => {
    const t = boot(stemPacket('circuit_series_basics', 0).html, { speech: null });
    t.start();
    const btn = t.doc.querySelector('[data-read-aloud-btn]');
    const note = t.doc.querySelector('[data-read-aloud-no-voice]');
    expect(btn.hidden).toBe(true);
    expect(note.hidden).toBe(false);
    expect(note.textContent).toBe(NOTE);
    expect(note.className).toBe('muted');
    expect(note.parentNode).toBe(btn.parentNode);
    expect(t.doc.querySelector('[data-tools-no-voice]').hidden).toBe(false);
    t.win.close();
  });
  it('no voice for the language yet: the note waits a moment, shows, and gives way to the button when a voice comes', async () => {
    const speech = speechMock([]);
    const t = boot(stemPacket('circuit_series_basics', 0).html, { speech });
    t.start();
    const btn = t.doc.querySelector('[data-read-aloud-btn]');
    const note = t.doc.querySelector('[data-read-aloud-no-voice]');
    expect(btn.hidden).toBe(true);
    expect(note.hidden).toBe(true);
    await wait(1400);
    expect(note.hidden).toBe(false);
    expect(btn.hidden).toBe(true);
    expect(t.doc.querySelector('[data-tools-no-voice]').hidden).toBe(false);
    // Nothing about it is written into the results (see the report of 2026-11-29: it would count as a support used).
    const key = Object.keys(t.win.localStorage).find((k) => k.startsWith('alloflow-take-home:'));
    expect(Object.keys(JSON.parse(t.win.localStorage.getItem(key)).items[0].supports)).toEqual([]);
    speech.synth.arrive([LOCAL_VOICE]);
    expect(note.hidden).toBe(true);
    expect(btn.hidden).toBe(false);
    expect(t.doc.querySelector('[data-tools-no-voice]').hidden).toBe(true);
    expect(t.read()).toContain('Choice 1 of 3:');
    t.win.close();
  });
  it('a voice that comes within the wait (Chrome): the note never shows', async () => {
    const speech = speechMock([]);
    const t = boot(stemPacket('circuit_series_basics', 0).html, { speech });
    t.start();
    const note = t.doc.querySelector('[data-read-aloud-no-voice]');
    await wait(100);
    speech.synth.arrive([LOCAL_VOICE]);
    expect(t.doc.querySelector('[data-read-aloud-btn]').hidden).toBe(false);
    await wait(1300);
    expect(note.hidden).toBe(true);
    t.win.close();
  });
  it('a device with a voice never shows the note', () => {
    const t = boot(stemPacket('circuit_series_basics', 0).html);
    t.start();
    expect(t.doc.querySelector('[data-read-aloud-btn]').hidden).toBe(false);
    expect(t.doc.querySelector('[data-read-aloud-no-voice]').hidden).toBe(true);
    expect(t.doc.querySelector('[data-tools-no-voice]').hidden).toBe(true);
    t.win.close();
  });
});

// A small Word Sounds file (two multiple-choice items), as tests/word_sounds_take_home_player_safety.test.js builds it.
const wav = (tag) => { const b = Buffer.alloc(64); b.write('RIFF'); b.write('WAVE', 8); b.write(String(tag).slice(0, 8), 44); return b.toString('base64'); };
const uri = (tag) => 'data:audio/wav;base64,' + wav(tag);
const BANKS = {
  isolation: { '1st': uri('q1'), '2nd': uri('q2'), '3rd': uri('q3') },
  phonemes: { k: uri('k'), a: uri('a'), t: uri('t'), m: uri('m'), p: uri('p'), s: uri('s') },
  instructions: { fb_great_job: uri('gj'), fb_try_again_listen: uri('ta') },
};
const word = (w, position, correct, options) => ({ word: w, targetWord: w, term: w, _ttsAssets: { [w]: { mime: 'audio/wav', base64: wav(w) } },
  activityItems: { isolation: { position, correctSound: correct, options } } });
const PACK = () => [word('cat', 0, 'k', ['k', 'a', 't', 'm']), word('map', 2, 'p', ['m', 'a', 'p', 's'])];
let seq = 0;
const buildPlain = (labels) => loader.buildHtml(loader.lessonFromPack(PACK(), { core, banks: BANKS, title: 'Short a', lessonId: 'L-1129-' + (++seq) }).lesson, { core, labels });

function open(html, { url = 'https://take-home.test/', storage, beforeParse } = {}) {
  const dom = new JSDOM(html, { runScripts: 'dangerously', pretendToBeVisual: true, url, beforeParse(w) {
    w.Audio = class { constructor() { this.src = ''; } play() { return Promise.resolve(); } pause() {} };
    w.URL.createObjectURL = () => 'blob:results';
    w.URL.revokeObjectURL = () => {};
    Object.keys(storage || {}).forEach((k) => w.localStorage.setItem(k, storage[k]));
    if (beforeParse) beforeParse(w);
  } });
  const w = dom.window, d = w.document;
  const button = (text) => [...d.querySelectorAll('#app button')].filter((b) => !b.closest('[hidden]')).find((b) => b.textContent === text);
  const key = (k, target = d.activeElement || d.body) => target.dispatchEvent(new w.KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true }));
  const heading = () => d.querySelector('#app h2').textContent;
  const storeKey = () => Object.keys(w.localStorage).find((x) => x.startsWith('alloflow-take-home:'));
  const stored = () => (storeKey() ? JSON.parse(w.localStorage.getItem(storeKey())) : null);
  const kept = () => (storeKey() ? { [storeKey()]: w.localStorage.getItem(storeKey()) } : {});
  const lesson = JSON.parse(/var lesson=(.*);\nvar labels=/.exec(html)[1]);
  const items = lesson.blocks.flatMap((b) => b.items);
  const rightKey = (i) => String(items[i].choices.findIndex((c) => c.label === items[i].target) + 1);
  const wrongKey = (i) => String(items[i].choices.findIndex((c) => c.label !== items[i].target) + 1);
  return { dom, w, d, button, key, heading, stored, kept, items, rightKey, wrongKey };
}

describe('the start screen: a code name, or a typed name', () => {
  it('code names come first; "Type a name instead" shows a labelled text box in their place, and Enter starts', () => {
    const t = open(buildPlain());
    const box = t.d.getElementById('learner-name'), picker = t.d.querySelector('[data-codename-picker]'), mode = t.d.querySelector('[data-name-mode]');
    const label = t.d.querySelector('label[for="learner-adj"]');
    expect(label.textContent).toBe('Your code name or first name');
    expect(box.hidden).toBe(true);
    expect(picker.hidden).toBe(false);
    expect(mode.textContent).toBe('Type a name instead');
    expect(mode.className).toBe('');
    expect(t.d.getElementById('learner-adj').options).toHaveLength(47);
    expect(t.d.getElementById('learner-animal').options).toHaveLength(55);
    expect(picker.compareDocumentPosition(mode) & t.w.Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();

    mode.click();
    expect(box.hidden).toBe(false);
    expect(box.type).toBe('text');
    expect(box.getAttribute('maxlength')).toBe('60');
    expect(box.getAttribute('autocomplete')).toBe('off');
    expect(picker.hidden).toBe(true);
    expect(label.getAttribute('for')).toBe('learner-name');
    expect(mode.textContent).toBe('Pick a code name instead');
    expect(t.d.activeElement).toBe(box);
    box.value = '  Maya R ';
    t.key('Enter', box);
    expect(t.heading()).toMatch(/Find Sounds: 1 of 2/);
    expect(t.stored().name).toBe('Maya R');
  });

  it('whichever shows sets the name: going back to the lists drops the typed name, and a picked code name is used', () => {
    const t = open(buildPlain());
    const box = t.d.getElementById('learner-name'), mode = t.d.querySelector('[data-name-mode]');
    const adj = t.d.getElementById('learner-adj'), animal = t.d.getElementById('learner-animal');
    mode.click();
    box.value = 'Maya';
    mode.click();
    expect(box.hidden).toBe(true);
    expect(box.value).toBe('');
    expect(t.d.activeElement).toBe(adj);
    adj.value = 'Brave'; adj.dispatchEvent(new t.w.Event('change', { bubbles: true }));
    animal.value = 'Otter'; animal.dispatchEvent(new t.w.Event('change', { bubbles: true }));
    expect(t.d.querySelector('[data-codename-note]').textContent).toBe('Code name: Brave Otter');
    expect(t.d.querySelector('[data-codename-note]').hidden).toBe(false);
    // The code name picked so far is there to edit when the box opens, and the note steps aside.
    mode.click();
    expect(box.value).toBe('Brave Otter');
    expect(t.d.querySelector('[data-codename-note]').hidden).toBe(true);
    mode.click();
    t.button('Start').click();
    expect(t.stored().name).toBe('Brave Otter');
  });

  it('a name the teacher gave shows in the text box, unless it is a code name from the two lists', () => {
    const given = open(buildPlain(), { url: 'https://take-home.test/#learner=Maya%20R' });
    const box = given.d.getElementById('learner-name');
    expect(box.hidden).toBe(false);
    expect(box.value).toBe('Maya R');
    expect(given.d.querySelector('[data-codename-picker]').hidden).toBe(true);
    expect(given.d.querySelector('[data-codename-note]').hidden).toBe(true);
    expect(given.d.querySelector('label[for="learner-name"]').textContent).toBe('Your code name or first name');
    expect(given.d.querySelector('[data-name-mode]').textContent).toBe('Pick a code name instead');
    given.button('Start').click();
    expect(given.stored().name).toBe('Maya R');

    const code = open(buildPlain(), { url: 'https://take-home.test/#learner=Brave%20Otter' });
    expect(code.d.getElementById('learner-name').hidden).toBe(true);
    expect(code.d.querySelector('[data-codename-picker]').hidden).toBe(false);
    expect(code.d.getElementById('learner-adj').value).toBe('Brave');
    expect(code.d.getElementById('learner-animal').value).toBe('Otter');
    code.button('Start').click();
    expect(code.stored().name).toBe('Brave Otter');
  });

  it('the words on the screen come from the labels, with the same English when a pack has none', () => {
    const t = open(buildPlain({ name_pick_adjective: 'Elige un adjetivo', name_pick_animal: 'Elige un animal', name_code_name: 'Nombre en clave: {name}',
      name_type_instead: 'Escribe un nombre', name_pick_instead: 'Elige un nombre en clave' }));
    const adj = t.d.getElementById('learner-adj'), animal = t.d.getElementById('learner-animal'), mode = t.d.querySelector('[data-name-mode]');
    expect(adj.getAttribute('aria-label')).toBe('Elige un adjetivo');
    expect(adj.options[0].textContent).toBe('Elige un adjetivo');
    expect(animal.getAttribute('aria-label')).toBe('Elige un animal');
    expect(animal.options[0].textContent).toBe('Elige un animal');
    expect(mode.textContent).toBe('Escribe un nombre');
    adj.value = 'Calm'; adj.dispatchEvent(new t.w.Event('change', { bubbles: true }));
    animal.value = 'Swan'; animal.dispatchEvent(new t.w.Event('change', { bubbles: true }));
    expect(t.d.querySelector('[data-codename-note]').textContent).toBe('Nombre en clave: Calm Swan');
    mode.click();
    expect(mode.textContent).toBe('Elige un nombre en clave');

    const en = open(buildPlain());
    expect(en.d.getElementById('learner-adj').getAttribute('aria-label')).toBe('Pick an adjective');
    expect(en.d.getElementById('learner-adj').options[0].textContent).toBe('Pick an adjective');
    expect(en.d.getElementById('learner-animal').options[0].textContent).toBe('Pick an animal');
  });

  it('Continue does not ask for a name again after a refresh; Start over still asks once', async () => {
    const html = buildPlain();
    const first = open(html);
    first.button('Start').click();
    expect(first.d.querySelector('[data-name-prompt]').hidden).toBe(false);
    first.button('Continue without a name').click();
    first.key(first.rightKey(0));
    first.button('Next').click();
    expect(first.heading()).toMatch(/Find Sounds: 2 of 2/);
    expect(first.stored().name).toBe('');

    // A file opened again first looks for another open copy of itself (a moment), then shows its start screen.
    const place = first.kept();
    first.w.close();
    const again = open(html, { storage: place });
    await wait(500);
    expect(again.d.querySelector('[data-continue]')).toBeTruthy();
    again.d.querySelector('[data-continue]').click();
    expect(again.heading()).toMatch(/Find Sounds: 2 of 2/);
    expect(again.stored().name).toBe('');

    // New answers are another matter: a nameless Start over asks, once.
    again.w.close();
    const over = open(html, { storage: place });
    await wait(500);
    over.d.querySelector('[data-start-over]').click();
    over.d.querySelector('[data-start-over-yes]').click();
    expect(over.d.querySelector('[data-name-prompt]').hidden).toBe(false);
    expect(over.heading()).not.toMatch(/Find Sounds/);
    over.button('Continue without a name').click();
    expect(over.heading()).toMatch(/Find Sounds: 1 of 2/);
  });
});

describe('after an answer, the feedback line and Next come into view', () => {
  // jsdom lays nothing out: the test says where Next and the feedback line are, and records each scrollIntoView.
  const stage = (html, extra) => {
    const calls = [];
    const place = { nextBottom: 1300, feedbackTop: 1200 };
    const t = open(html, Object.assign({}, extra, { beforeParse(w) {
      w.Element.prototype.scrollIntoView = function (o) { calls.push({ el: this, o }); };
      w.Element.prototype.getBoundingClientRect = function () {
        if (this.hasAttribute('data-next')) return { top: place.nextBottom - 48, bottom: place.nextBottom };
        if (this.hasAttribute('data-feedback')) return { top: place.feedbackTop, bottom: place.feedbackTop + 30 };
        return { top: 0, bottom: 0 };
      };
      if (extra && extra.beforeParse) extra.beforeParse(w);
    } }));
    const go = () => { t.d.getElementById('learner-name').value = 'Ana'; t.button('Start').click(); calls.length = 0; };
    return { t, calls, place, go };
  };

  it('below the screen: Next is scrolled to the nearest edge, smoothly, and the focus is where it was put before', () => {
    const { t, calls, go } = stage(buildPlain());
    go();
    expect(t.w.innerHeight).toBeLessThan(1300);
    t.key(t.rightKey(0));
    const next = t.d.querySelector('[data-next]');
    expect(next.hidden).toBe(false);
    expect(calls).toHaveLength(1);
    expect(calls[0].el).toBe(next);
    expect(calls[0].o).toEqual({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });
    expect(t.d.activeElement).toBe(next);
  });

  it('already in view: nothing scrolls', () => {
    const { t, calls, place, go } = stage(buildPlain());
    place.nextBottom = 600; place.feedbackTop = 500;
    go();
    t.key(t.rightKey(0));
    expect(t.d.querySelector('[data-next]').hidden).toBe(false);
    expect(calls).toHaveLength(0);
  });

  it('above the screen: the feedback line is brought back, not Next', () => {
    const { t, calls, place, go } = stage(buildPlain());
    place.nextBottom = 40; place.feedbackTop = -60;
    go();
    t.key(t.rightKey(0));
    expect(calls).toHaveLength(1);
    expect(calls[0].el).toBe(t.d.querySelector('[data-feedback]'));
  });

  it('with the Motion tool on Less, or the device set to reduce motion, the move is instant', () => {
    const tool = stage(buildPlain());
    tool.go();
    tool.t.d.querySelector('[data-tool="motion-1"]').click();
    tool.t.key(tool.t.rightKey(0), tool.t.d.body);
    expect(tool.calls).toHaveLength(1);
    expect(tool.calls[0].o.behavior).toBe('auto');

    const device = stage(buildPlain(), { beforeParse(w) { w.matchMedia = (q) => ({ matches: /prefers-reduced-motion:\s*reduce/.test(q), addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }); } });
    device.go();
    device.t.key(device.t.rightKey(0));
    expect(device.calls).toHaveLength(1);
    expect(device.calls[0].o.behavior).toBe('auto');
  });

  it('a first wrong try keeps its own small scroll; an answered question opened again does not scroll', async () => {
    const html = buildPlain();
    const { t, calls, go } = stage(html);
    go();
    t.key(t.wrongKey(0));
    expect(t.d.querySelector('[data-next]').hidden).toBe(true);
    expect(calls).toHaveLength(1);
    expect(calls[0].el).toBe(t.d.querySelector('[data-feedback]'));
    expect(calls[0].o).toEqual({ block: 'nearest' });
    t.key(t.rightKey(0));
    expect(calls).toHaveLength(2);
    t.button('Next').click();
    t.key(t.rightKey(1));
    expect(calls).toHaveLength(3);

    // The same answers, opened again: the second question shows its outcome and Next, and nothing moves.
    const place = t.kept();
    t.w.close();
    const back = stage(html, { storage: place });
    await wait(500);
    back.calls.length = 0;
    back.t.d.querySelector('[data-continue]').click();
    expect(back.t.heading()).toMatch(/Find Sounds: 2 of 2/);
    expect(back.t.d.querySelector('[data-next]').hidden).toBe(false);
    expect(back.calls).toHaveLength(0);
  });
});
