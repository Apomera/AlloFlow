// 2026-12-07: spoken directions in a home language (Brazilian Portuguese first). The teacher picks it when making
// the file; the builder then takes the direction clips from a bank of that language, and English for any line the
// bank has no clip for. The rules this file holds: with no such bank an English file is made byte for byte as
// before; the maker page offers a language only for a bank it lists; and a bank no speaker of the language has
// checked is offered with a notice that says so (owner, 2026-12-07).
import { describe, expect, it } from 'vitest';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';
import { execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { indexOfOrThrow } from './helpers/anchored_slice.js';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(__dirname, '..');
const read = (name) => fs.readFileSync(path.join(ROOT, name), 'utf8');
const sha = (text) => crypto.createHash('sha256').update(text).digest('hex');
const tool = require('../dev-tools/make_word_sounds_packet.cjs');
const ingest = require('../dev-tools/ingest_gemini_audio_export.cjs');
const teachLines = require('../packets_sound_teach_lines_en.js');
const { dictionary, core, loader, wordlist, builder } = tool.loadParts();
const BANKS = tool.loadBanks({ shards: false });
const PRESET = ingest.loadPtBrDirectionsPreset();
const MAKER = read('packets-make.js');
const bridge = require('../packets_station_bilingual.js');

// Lines the Portuguese set has that no English recording stands behind today (the file shows them as text only).
const NO_ENGLISH_TWIN = ['inst_decoding', 'read_sentence', 'read_passage', 'sentence_match'];

const clip = (what) => 'data:audio/mpeg;base64,' + Buffer.from('pt-BR ' + what).toString('base64');
// A bank shaped as the import tool writes it, with one made-up clip per line of the preset.
const ptBank = () => {
  const bank = { _meta: { language: 'pt-BR' }, texts: {}, instructions: {}, isolation: {}, teach: {}, teachEnglish: {} };
  PRESET.forEach((row) => {
    const section = ingest.PT_BR_SECTIONS[row.category];
    const name = ingest.ptBrBankKey(section, row.key.slice(indexOfOrThrow(row.key, ':') + 1));
    bank[section][name] = clip(row.key);
    if (section === 'teach') bank.teachEnglish[name] = teachLines.FRAME[name];
  });
  return bank;
};
const WORDS = ['ship', 'shop', 'fish', 'chin', 'cat', 'map', 'sun', 'bed', 'rabbit', 'sunset', 'cake', 'rain'];
const make = async (directions, activities) => {
  const toWav = async (uri) => 'data:audio/wav;base64,' + Buffer.concat([Buffer.from('RIFF0000WAVE'), Buffer.from(sha(uri))]).toString('base64');
  const toMp3 = async (uri) => 'data:audio/mpeg;base64,' + Buffer.from('mp3 of ' + sha(uri)).toString('base64');
  const speak = async (word) => 'data:audio/webm;base64,' + Buffer.from('spoken ' + word).toString('base64');
  const banks = directions === undefined ? BANKS : Object.assign({}, BANKS, { directions });
  return builder.buildPacket({ seed: 1, createdAt: '2026-12-07', core, dictionary, banks, loader, wordlist, toWav, toMp3, speak, showLetters: true,
    words: WORDS, activities: activities || builder.SUPPORTED_ACTIVITIES.slice(), helpPlan: { mode: 'dynamic', ladder: 'full' } });
};
// kind|key -> the clip the file carries for it.
const clipsOf = (built) => {
  const out = {};
  built.manifest.audio.list.forEach((entry) => { out[entry.kind + '|' + entry.key] = built.lesson.audio[entry.id]; });
  return out;
};

describe('the builder: directions from a bank of another language (word_sounds_packet_builder.js)', () => {
  it('an English file is the same file with no bank, an empty bank, or a thing that is not a bank', async () => {
    const plain = await make(undefined);
    expect(plain.html.length).toBeGreaterThan(100000);
    for (const notABank of [null, {}, 'pt', [], { instructions: { inst_blending: 42 }, isolation: { '1st': 'not audio' }, teach: { picked: clip('x') } }]) {
      const again = await make(notABank);
      expect([JSON.stringify(notABank).slice(0, 40), sha(again.html)]).toEqual([JSON.stringify(notABank).slice(0, 40), sha(plain.html)]);
    }
  }, 240000);

  it('with a bank, each direction it has a clip for is said from it; words, sounds, letter names and mouth tips are not', async () => {
    const english = await make(undefined);
    const bank = ptBank();
    const portuguese = await make(bank);
    const en = clipsOf(english), pt = clipsOf(portuguese);
    // The same questions, the same clips asked for: only what some clips hold has changed.
    expect(Object.keys(pt)).toEqual(Object.keys(en));
    const frame = Object.keys(teachLines.FRAME).reduce((map, name) => { map[teachLines.FRAME[name]] = name; return map; }, {});
    const swapped = { instruction: 0, 'position question': 0, 'teaching line': 0 }, kept = {};
    Object.keys(pt).forEach((id) => {
      const at = indexOfOrThrow(id, '|'), kind = id.slice(0, at), key = id.slice(at + 1);
      const from = kind === 'instruction' ? bank.instructions[key] : kind === 'position question' ? bank.isolation[key]
        : kind === 'teaching line' && frame[key] ? bank.teach[frame[key]] : undefined;
      if (from) { expect([id, pt[id]]).toEqual([id, from]); swapped[kind]++; }
      else { expect([id, pt[id] === en[id]]).toEqual([id, true]); kept[kind] = (kept[kind] || 0) + 1; }
    });
    expect(swapped.instruction).toBeGreaterThanOrEqual(15);
    expect(swapped['position question']).toBeGreaterThanOrEqual(3);
    expect(swapped['teaching line']).toBe(7);
    // The lesson itself stays English: every word, every sound, the mouth tips and key words, and the letter names.
    expect(kept.word).toBeGreaterThan(20);
    expect(kept.sound).toBeGreaterThan(10);
    expect(kept['teaching line']).toBeGreaterThan(20);
    expect(Object.keys(pt).filter((id) => /^instruction\|letter_/.test(id)).length).toBeGreaterThan(0);
    Object.keys(pt).filter((id) => /^instruction\|letter_/.test(id)).forEach((id) => expect(pt[id]).toBe(en[id]));
    // Nothing a student reads or answers has changed.
    const questions = (built) => JSON.stringify(Object.assign({}, built.lesson, { audio: null, revision: null }));
    expect(questions(portuguese)).toBe(questions(english));
    expect(portuguese.lesson.lessonId).toBe(english.lesson.lessonId);
  }, 240000);

  it('a line the bank has no clip for is said in English, and so is a teaching line whose English words have changed', async () => {
    const acts = ['blending', 'isolation', 'segmentation'];
    const english = await make(undefined, acts);
    const bank = ptBank();
    delete bank.instructions.inst_blending;
    delete bank.isolation['1st'];
    delete bank.teach.listen;
    bank.teachEnglish.picked = 'You chose';
    const portuguese = await make(bank, acts);
    const en = clipsOf(english), pt = clipsOf(portuguese);
    ['instruction|inst_blending', 'position question|1st', 'teaching line|' + teachLines.FRAME.listen, 'teaching line|' + teachLines.FRAME.picked].forEach((id) => {
      expect([id, typeof en[id]]).toEqual([id, 'string']);
      expect([id, pt[id] === en[id]]).toEqual([id, true]);
    });
    expect(pt['instruction|inst_segmentation']).toBe(bank.instructions.inst_segmentation);
    expect(pt['teaching line|' + teachLines.FRAME.sayWithMe]).toBe(bank.teach.sayWithMe);
  }, 240000);
});

describe('the 48 Portuguese lines the Phoneme app records (Phoneme app.txt)', () => {
  it('each line has its own key, is marked Brazilian Portuguese, and is recorded as a phrase', () => {
    expect(PRESET.length).toBe(48);
    expect(new Set(PRESET.map((row) => row.key)).size).toBe(48);
    PRESET.forEach((row) => {
      expect([row.key, row.lang, row.itemMode]).toEqual([row.key, 'pt-BR', 'gap_clips']);
      expect([row.key, Object.keys(ingest.PT_BR_SECTIONS).indexOf(row.category) >= 0]).toEqual([row.key, true]);
      expect([row.key, /_pt_br:/.test(row.key)]).toEqual([row.key, true]);
      expect(String(row.text).trim().length).toBeGreaterThan(1);
    });
  });

  it('each line is named after the English line it replaces, so the builder finds it', () => {
    const noTwin = [];
    PRESET.forEach((row) => {
      const section = ingest.PT_BR_SECTIONS[row.category];
      const name = ingest.ptBrBankKey(section, row.key.slice(indexOfOrThrow(row.key, ':') + 1));
      const there = section === 'teach' ? typeof teachLines.FRAME[name] === 'string' : !!(BANKS[section] && BANKS[section][name]);
      if (!there) noTwin.push(name);
    });
    expect(noTwin.sort()).toEqual(NO_ENGLISH_TWIN.slice().sort());
    // Every teaching frame line has a Portuguese line.
    const taught = PRESET.filter((row) => row.category === 'teach_lines_pt_br').map((row) => ingest.ptBrBankKey('teach', row.key.slice(indexOfOrThrow(row.key, ':') + 1)));
    expect(taught.sort()).toEqual(Object.keys(teachLines.FRAME).sort());
  });

  it('the lines a reviewer reads in the draft document are the lines that get recorded', () => {
    const doc = read('docs/packets-word-sounds-directions-pt-br-draft.md');
    const rows = [...doc.matchAll(/\{ "key": "([^"]+)", "category": "([^"]+)", "text": "([^"]+)"/g)].map((m) => m[1] + ' | ' + m[2] + ' | ' + m[3]);
    expect(rows.length).toBe(48);
    expect(rows.sort()).toEqual(PRESET.map((row) => row.key + ' | ' + row.category + ' | ' + row.text).sort());
  });

  it('the English presets and prompts of the Phoneme app are untouched by the Portuguese one', () => {
    const app = read('Phoneme app.txt');
    // The teaching-lines preset is still read by the import tool as before.
    expect(app.indexOf('const ALLOFLOW_PT_BR_DIRECTIONS_PRESET = [')).toBeLessThan(app.indexOf('const ALLOFLOW_TEACH_LINES_PRESET = ['));
    const teach = JSON.parse(app.match(/const ALLOFLOW_TEACH_LINES_PRESET = \[[\s\S]*?\];/)[0].replace(/^const ALLOFLOW_TEACH_LINES_PRESET = /, '').replace(/;$/, ''));
    expect(teach.length).toBeGreaterThan(90);
    expect(teach.every((row) => /^teach:/.test(row.key))).toBe(true);
    expect(teach.every((row) => row.lang === undefined)).toBe(true);
    // The Portuguese wording is added to a prompt only for a line that says it is Portuguese.
    expect(app).toContain("meta?.lang === 'pt-BR'");
  });
});

// What must be true of a bank before the maker page may list it.
const bankProblems = (entry, readFile) => {
  const problems = [];
  if (!entry || typeof entry.lang !== 'string' || typeof entry.name !== 'string' || typeof entry.url !== 'string') return ['the entry needs lang, name and url'];
  let text = null;
  try { text = readFile(entry.url); } catch (_) { return [entry.url + ' is not in the repo']; }
  if (Buffer.byteLength(text) !== entry.bytes) problems.push('bytes says ' + entry.bytes + ', the file is ' + Buffer.byteLength(text));
  const bank = JSON.parse(text);
  // The page may offer a bank nobody has checked, but only while saying so: its entry has to tell the truth.
  const heard = !!bank._meta && bank._meta.humanReviewed === true;
  if (typeof entry.reviewed !== 'boolean') problems.push('the entry does not say whether the bank is reviewed');
  else if (entry.reviewed !== heard) problems.push('the entry says reviewed ' + entry.reviewed + ', the bank says humanReviewed ' + heard);
  if (!bank._meta || String(bank._meta.language || '').toLowerCase().indexOf(entry.lang.toLowerCase()) !== 0) problems.push('the bank is not in ' + entry.lang);
  const audio = (section) => Object.keys(bank[section] || {}).filter((k) => /^data:audio\/mpeg;base64,/.test(bank[section][k]));
  if (audio('instructions').length + audio('isolation').length + audio('teach').length === 0) problems.push('no clip in it');
  Object.keys(bank.teach || {}).forEach((name) => {
    if (!bank.teachEnglish || bank.teachEnglish[name] !== teachLines.FRAME[name]) problems.push('teaching line ' + name + ' does not name the English line it replaces');
  });
  return problems;
};

describe('the maker page: the choice is there only for a listed bank (packets-make.js)', () => {
  const listed = () => {
    const m = MAKER.match(/\n {2}var DIRECTION_BANKS = (\[[\s\S]*?\]);\n/);
    expect(m).not.toBe(null);
    return new Function('return ' + m[1] + ';')();
  };

  it('includes written prompts matching each language recording without adding unrelated activities', () => {
    const keys = ['blending','counting','decoding','letter_tracing','mapping','missing_letter','orthography',
      'read_passage','read_sentence','segmentation','sentence_match','spelling_bee','syllable_blending','syllable_counting','word_scramble'];
    expect(listed().map(b=>b.lang).sort()).toEqual(bridge.listWordSoundsLanguages().map(pack=>pack.code).sort());
    for (const b of listed()) {
      const text = JSON.parse(read(b.url)).texts.instructions;
      const pack = bridge.bilingualBundle([b.lang], null, keys).packs[b.lang];
      for (const activity of keys) {
        const k = activity === 'orthography' ? 'spelling_bee' : activity;
        expect(pack.directions[activity]).toBeTruthy();
        expect(pack.directions[activity]).toBe(text['inst_'+k] || text[k]);
      }
      expect(bridge.bilingualBundle([b.lang], null, ['counting']).packs[b.lang].directions).toEqual({counting:text.inst_counting});
    }
  });

  it('shows a written prompt in a generated file with English audio and updates it on language changes', async () => {
    const built = await make(undefined, ['blending']);
    const extra = ['uk','ru','hi','bn','ur','ne','ko','tl'];
    const html = loader.buildHtml(built.lesson, {core, stationBilingual:bridge, homeLanguages:['ht','sw','rn',...extra]});
    const dom = new JSDOM(html, {runScripts:'dangerously', pretendToBeVisual:true, url:'https://packets.test/',
      beforeParse(w) {
        w.HTMLElement.prototype.scrollIntoView = () => {};
        w.Audio = class { play() { return Promise.resolve(); } pause() {} };
      }});
    try {
      const d = dom.window.document;
      d.getElementById('learner-name').value = 'Sample';
      [...d.querySelectorAll('#app button')].find(b=>b.textContent.trim()==='Start').click();
      for (const code of ['ht','sw','rn']) {
        d.querySelector('[data-bilingual-lang="'+code+'"]').click();
        const banner = d.querySelector('[data-bilingual-banner="item"]');
        expect(banner.lang).toBe(code);
        expect(banner.querySelector('.bi-text').textContent).toBe(JSON.parse(read('audio_bank_directions_'+code+'.json')).texts.instructions.inst_blending);
      }
      for (const code of extra) {
        d.querySelector('[data-bilingual-lang="'+code+'"]').click();
        const banner = d.querySelector('[data-bilingual-banner="item"]');
        expect(banner.lang).toBe(code);
        expect(banner.dir).toBe(code === 'ur' ? 'rtl' : 'ltr');
        expect(banner.querySelector('.bi-text').textContent).toBe(bridge.bilingualBundle([code], null, ['blending']).packs[code].directions.blending);
      }
      d.querySelector('[data-bilingual-lang=""]').click();
      expect(d.querySelector('[data-bilingual-region="item"]').hidden).toBe(true);
    } finally { dom.window.close(); }
  }, 60000);

  it('every bank the page lists is in the repo, is the stated size, and is called reviewed only if the bank says so', () => {
    const banks = listed();
    expect(Array.isArray(banks)).toBe(true);
    banks.forEach((entry) => expect([entry && entry.url, bankProblems(entry, read)]).toEqual([entry && entry.url, []]));
    // No bank file in the repo is left unlisted without reason, and none is listed twice.
    expect(new Set(banks.map((b) => b.lang)).size).toBe(banks.length);
    // Portuguese (Brazil) and, from 2026-12-08/09, Spanish, French, Arabic and Somali are listed; all are awaiting review.
    expect(banks.map((b) => [b.lang, b.url, b.reviewed])).toEqual([['pt', 'audio_bank_directions_pt_br.json', false], ['es', 'audio_bank_directions_es.json', false], ['fr', 'audio_bank_directions_fr.json', false], ['ar', 'audio_bank_directions_ar.json', false], ['so', 'audio_bank_directions_so.json', false], ['ln', 'audio_bank_directions_ln.json', false], ['rw', 'audio_bank_directions_rw.json', false], ['zh', 'audio_bank_directions_zh.json', false], ['vi', 'audio_bank_directions_vi.json', false], ['ps', 'audio_bank_directions_ps.json', false], ['fa', 'audio_bank_directions_fa.json', false], ['ht', 'audio_bank_directions_ht.json', false], ['sw', 'audio_bank_directions_sw.json', false], ['rn', 'audio_bank_directions_rn.json', false],
      ['uk', 'audio_bank_directions_uk.json', false], ['ru', 'audio_bank_directions_ru.json', false], ['hi', 'audio_bank_directions_hi.json', false], ['bn', 'audio_bank_directions_bn.json', false], ['ur', 'audio_bank_directions_ur.json', false], ['ne', 'audio_bank_directions_ne.json', false], ['ko', 'audio_bank_directions_ko.json', false], ['tl', 'audio_bank_directions_tl.json', false]]);
  });

  it('that check refuses a bank that is missing, called reviewed when it is not, of another size or language, or empty', () => {
    const good = { _meta: { humanReviewed: true, language: 'pt-BR' }, instructions: { inst_blending: clip('a') }, isolation: {}, teach: { picked: clip('b') }, teachEnglish: { picked: teachLines.FRAME.picked } };
    const entry = (bank, reviewed) => { const text = JSON.stringify(bank); return [{ lang: 'pt', name: 'Portuguese (Brazil)', url: 'x.json', bytes: Buffer.byteLength(text), reviewed: reviewed === undefined ? true : reviewed }, () => text]; };
    expect(bankProblems(...entry(good))).toEqual([]);
    expect(bankProblems({ lang: 'pt', name: 'P', url: 'x.json', bytes: 1, reviewed: true }, () => { throw new Error('ENOENT'); })).toEqual(['x.json is not in the repo']);
    const unheard = Object.assign({}, good, { _meta: { humanReviewed: false, language: 'pt-BR' } });
    expect(bankProblems(...entry(unheard, true))[0]).toMatch(/says reviewed true, the bank says humanReviewed false/);
    expect(bankProblems(...entry(unheard, false))).toEqual([]);
    expect(bankProblems(...entry(good, false))[0]).toMatch(/says reviewed false, the bank says humanReviewed true/);
    const [noWord, readIt] = entry(good); delete noWord.reviewed;
    expect(bankProblems(noWord, readIt)[0]).toMatch(/does not say whether/);
    expect(bankProblems(...entry(Object.assign({}, good, { _meta: { humanReviewed: true, language: 'es-MX' } })))[0]).toMatch(/not in pt/);
    expect(bankProblems(...entry(Object.assign({}, good, { instructions: {}, teach: {} })))[0]).toMatch(/no clip/);
    expect(bankProblems(...entry(Object.assign({}, good, { teachEnglish: { picked: 'You chose' } })))[0]).toMatch(/teaching line picked/);
    const [e, r] = entry(good);
    expect(bankProblems(Object.assign({}, e, { bytes: e.bytes + 1 }), r)[0]).toMatch(/bytes says/);
    expect(bankProblems({ lang: 'pt' }, r)).toEqual(['the entry needs lang, name and url']);
  });

  it('a language with no bank is not offered, fetched or saved; both ways of making a file hand the bank on', () => {
    // The functions, lifted from the page and run with a state of our own.
    const fn = (name) => {
      const start = indexOfOrThrow(MAKER, '  function ' + name + '(');
      expect([name, start > 0]).toEqual([name, true]);
      return MAKER.slice(start, indexOfOrThrow(MAKER, '\n  }\n', { from: start }) + 4);
    };
    const world = (banks, state) => new Function('DIRECTION_BANKS', 'state', 'cleanHomeLanguages', 'openCache', 'readSoundFile',
      fn('directionBankFor') + fn('directionBankNow') + 'var directionSounds = Object.create(null), directionSoundsLoading = Object.create(null);' + fn('getDirectionSounds')
      + 'return { now: directionBankNow, get: getDirectionSounds };')(banks, state, (list) => (Array.isArray(list) ? list : []),
      () => { world.fetched++; return Promise.resolve(null); }, () => Promise.resolve({ data: { instructions: { a: clip('a') } } }));
    world.fetched = 0;
    const pt = { lang: 'pt', name: 'Portuguese (Brazil)', url: 'x.json', bytes: 1 };
    // Asked for, but no bank listed: English, and no request is made.
    const none = world([], { spokenDirections: 'pt', homeLanguages: ['pt'] });
    expect(none.now()).toBe(null);
    return none.get().then((got) => {
      expect(got).toBe(null);
      expect(world.fetched).toBe(0);
      // Listed, but not asked for; or asked for with Portuguese no longer a home language: English, no request.
      expect(world([pt], { spokenDirections: '', homeLanguages: ['pt'] }).now()).toBe(null);
      expect(world([pt], { spokenDirections: 'pt', homeLanguages: ['es'] }).now()).toBe(null);
      return world([pt], { spokenDirections: 'pt', homeLanguages: ['es'] }).get();
    }).then((got) => {
      expect(got).toBe(null);
      expect(world.fetched).toBe(0);
      const on = world([pt], { spokenDirections: 'pt', homeLanguages: ['es', 'pt'] });
      expect(on.now()).toBe(pt);
      return on.get();
    }).then((got) => {
      expect(got.instructions.a).toBe(clip('a'));
      expect(world.fetched).toBe(1);
      // The page's own code: the choice is drawn only from the list, and both build paths pass the bank to the builder.
      const ui = fn('syncSpokenDirectionsUi');
      expect(ui).toContain('DIRECTION_BANKS.filter(function (bank) { return selected.indexOf(bank.lang) >= 0; })');
      expect(ui.indexOf('if (!offered.length) {')).toBeLessThan(ui.indexOf("el('div', 'block')"));
      expect(MAKER).toContain('getTeachSounds(), getNonwordSounds(), getDirectionSounds()]).then(function (parts) {');
      expect(MAKER).toContain('banksWith(banks, clips, teachClips, nonwordClips, parts[4])');
      expect(MAKER).toContain('banksWith(banks, clips, parts[1], parts[2], parts[3])');
      expect(MAKER).toContain("if (directionClips && typeof directionClips === 'object') withWords.directions = directionClips;");
      expect(MAKER).toContain('if (directionBankNow()) payload.spokenDirections = state.spokenDirections;');
      expect(read('packets-make.html')).not.toContain('spoken-directions');
    });
  });
});

describe('the maker page: the choice and its awaiting-review notice, as drawn (packets-make.js)', () => {
  const fn = (name) => { const start = indexOfOrThrow(MAKER, '  function ' + name + '('); expect([name, start > 0]).toEqual([name, true]); return MAKER.slice(start, indexOfOrThrow(MAKER, '\n  }\n', { from: start }) + 4); };
  // The page, cut down to the home-language block and the functions that draw the choice.
  const page = (banks, state) => {
    document.body.innerHTML = '<div id="fold"><div class="block" id="bilingual-langs"></div><p id="after"></p></div>';
    const calls = { remember: 0, make: 0 };
    const el = (tag, className, text) => { const node = document.createElement(tag); if (className) node.className = className; if (text != null) node.textContent = text; return node; };
    const api = new Function('DIRECTION_BANKS', 'state', 'doc', '$', 'el', 'cleanHomeLanguages', 'remember', 'makeSoon', 'step',
      fn('directionBankFor') + fn('directionBankNow') + fn('spokenDirectionsReviewNote') + fn('syncSpokenDirectionsUi')
      + 'function syncStationBilingualUi() { syncSpokenDirectionsUi($("bilingual-langs"), cleanHomeLanguages(state.homeLanguages)); }'
      + 'return { sync: syncStationBilingualUi };')(banks, state, document, (id) => document.getElementById(id), el, (list) => (Array.isArray(list) ? list.slice() : []),
      () => { calls.remember++; }, () => { calls.make++; }, 3);
    return { sync: api.sync, calls, wrap: () => document.getElementById('spoken-directions'), box: () => document.getElementById('f-spoken-directions-pt'), note: () => document.getElementById('spoken-directions-review') };
  };
  const listed = () => new Function('return ' + MAKER.match(/\n {2}var DIRECTION_BANKS = (\[[\s\S]*?\]);\n/)[1] + ';')();

  it('Portuguese is offered only when it is a home language; ticking it shows the notice, and unticking takes it away', () => {
    // Simulate an unavailable bank without assuming any supported language lacks audio.
    const state = { homeLanguages: ['rn'], spokenDirections: '' };
    const p = page(listed().filter((b) => b.lang !== 'rn'), state);
    p.sync();
    expect(p.wrap()).toBe(null);
    state.homeLanguages = ['rn', 'pt'];
    p.sync();
    expect(p.wrap().previousElementSibling.id).toBe('bilingual-langs');
    expect(p.box().checked).toBe(false);
    expect(p.box().parentNode.textContent.trim()).toBe('Say the directions in Portuguese (Brazil)');
    expect(p.note().hidden).toBe(true);
    expect(p.note().textContent).toBe('');
    expect(document.getElementById('spoken-directions-hint').textContent).toMatch(/stay in English\..*about 1\.5 MB, fetched one time\./);
    // Ticked: the file is made again, the choice is saved, and the notice is there for a screen reader too.
    p.box().checked = true;
    p.box().dispatchEvent(new window.Event('change', { bubbles: true }));
    expect(state.spokenDirections).toBe('pt');
    expect([p.calls.remember, p.calls.make]).toEqual([1, 1]);
    expect(p.note().hidden).toBe(false);
    expect(p.note().getAttribute('role')).toBe('status');
    expect(p.note().textContent).toMatch(/^Awaiting human review\. The Portuguese \(Brazil\) recordings were made with a computer voice and have not yet been checked by a speaker of the language\./);
    expect(p.note().textContent).toMatch(/someone who speaks the language beside the student/);
    const sameBox = p.box();
    p.sync();
    expect(p.box()).toBe(sameBox); // not drawn again: the keyboard focus stays on the box
    p.box().checked = false;
    p.box().dispatchEvent(new window.Event('change', { bubbles: true }));
    expect(state.spokenDirections).toBe('');
    expect(p.note().hidden).toBe(true);
    // Portuguese taken away as a home language: the choice goes with it.
    state.homeLanguages = ['rn'];
    p.sync();
    expect(p.wrap()).toBe(null);
  });

  it.each([['es', 'Spanish'], ['zh', 'Chinese'], ['vi', 'Vietnamese'], ['ps', 'Pashto'], ['fa', 'Dari'], ['ht', 'Haitian Creole'], ['sw', 'Swahili'], ['rn', 'Kirundi']])('%s is offered as a home language, awaiting review', (code, name) => {
    const state = { homeLanguages: [code], spokenDirections: '' };
    const p = page(listed(), state);
    p.sync();
    const box = document.getElementById('f-spoken-directions-' + code);
    expect(box.checked).toBe(false);
    expect(box.parentNode.textContent.trim()).toBe('Say the directions in ' + name);
    box.checked = true;
    box.dispatchEvent(new window.Event('change', { bubbles: true }));
    expect(state.spokenDirections).toBe(code);
    expect(p.note().hidden).toBe(false);
    expect(p.note().textContent).toContain('Awaiting human review. The ' + name + ' recordings were made with a computer voice');
  });

  it('French is offered when French is a home language, awaiting review', () => {
    const state = { homeLanguages: ['fr'], spokenDirections: '' };
    const p = page(listed(), state);
    p.sync();
    const box = document.getElementById('f-spoken-directions-fr');
    expect(box.parentNode.textContent.trim()).toBe('Say the directions in French');
    box.checked = true;
    box.dispatchEvent(new window.Event('change', { bubbles: true }));
    expect(state.spokenDirections).toBe('fr');
    expect(p.note().textContent).toMatch(/^Awaiting human review\. The French recordings were made with a computer voice/);
  });

  it('a bank a speaker has checked is offered with no notice', () => {
    const state = { homeLanguages: ['pt'], spokenDirections: 'pt' };
    const p = page([{ lang: 'pt', name: 'Portuguese (Brazil)', url: 'x.json', bytes: 1485703, reviewed: true }], state);
    p.sync();
    expect(p.box().checked).toBe(true);
    expect(p.note().hidden).toBe(true);
    expect(p.note().textContent).toBe('');
  });

  it('the bank in the repo is what the builder uses: a file made with it says Blend Sounds and Find Sounds in Portuguese', async () => {
    const bank = JSON.parse(read('audio_bank_directions_pt_br.json'));
    expect(bank._meta.clipCount).toBe(48);
    const acts = ['blending', 'isolation'];
    const en = clipsOf(await make(undefined, acts)), pt = clipsOf(await make(bank, acts));
    ['instruction|inst_blending', 'instruction|which_word_did_you_hear', 'instruction|fb_try_again_listen'].forEach((id) => {
      expect([id, pt[id]]).toEqual([id, bank.instructions[id.slice(indexOfOrThrow(id, '|') + 1)]]);
      expect([id, pt[id] !== en[id]]).toEqual([id, true]);
    });
    expect(pt['position question|1st']).toBe(bank.isolation['1st']);
    expect(pt['teaching line|' + teachLines.FRAME.sayWithMe]).toBe(bank.teach.sayWithMe);
  }, 240000);

  // 2026-12-08/09: the Spanish, French, Arabic and Somali banks have all 48 lines (Spanish "de" and teaching "como en"
  // recorded again with the French batch, Arabic "the tenth sound" with the Somali one). A file made with any of them
  // says every direction in that language, joining lines included.
  it.each([['es', 'es-419'], ['fr', 'fr-FR'], ['ar', 'ar'], ['so', 'so'], ['ln', 'ln'], ['rw', 'rw'], ['zh', 'zh-CN'], ['vi', 'vi'], ['ps', 'ps'], ['fa', 'fa-AF'], ['ht', 'ht'], ['sw', 'sw'], ['rn', 'rn']])('the %s bank in the repo: every direction of the file comes from it', async (code, language) => {
    const bank = JSON.parse(read('audio_bank_directions_' + code + '.json'));
    expect([bank._meta.language, bank._meta.clipCount, bank._meta.missing, bank._meta.humanReviewed]).toEqual([language, 48, [], false]);
    const acts = ['blending', 'isolation', 'letter_tracing'];
    const en = clipsOf(await make(undefined, acts)), made = clipsOf(await make(bank, acts));
    const want = {
      'instruction|inst_blending': bank.instructions.inst_blending,
      'instruction|trace_letter': bank.instructions.trace_letter,
      'instruction|for': bank.instructions.for,
      'position question|1st': bank.isolation['1st'],
      ['teaching line|' + teachLines.FRAME.picked]: bank.teach.picked,
      ['teaching line|' + teachLines.FRAME.like]: bank.teach.like,
      ['teaching line|' + teachLines.FRAME.sayWithMe]: bank.teach.sayWithMe,
    };
    Object.keys(want).forEach((id) => {
      expect([id, typeof want[id] === 'string' && want[id].startsWith('data:audio/mpeg;base64,')]).toEqual([id, true]);
      expect([id, made[id] === want[id], made[id] !== en[id]]).toEqual([id, true, true]);
    });
  }, 240000);
});

describe('the import tool: a Portuguese export becomes a bank of its own (dev-tools/ingest_gemini_audio_export.cjs)', () => {
  const tone = (ms, hz) => {
    const rate = 24000, lead = Math.floor(rate * 0.2), n = Math.floor(rate * ms / 1000), buf = Buffer.alloc((lead * 2 + n) * 2);
    for (let i = 0; i < n; i++) buf.writeInt16LE(Math.round(Math.sin(2 * Math.PI * hz * i / rate) * 6000 * Math.min(1, i / 400, (n - i) / 400)), (lead + i) * 2);
    return buf.toString('base64');
  };
  const run = (args) => {
    try { return { code: 0, out: execFileSync('node', [path.join(ROOT, 'dev-tools/ingest_gemini_audio_export.cjs')].concat(args), { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }) }; }
    catch (error) { return { code: error.status, out: String(error.stdout) + String(error.stderr) }; }
  };

  it.skipIf(!tool.ffmpegOnPath())('takes the lines of the export, leaves out a clip recorded from other words, and refuses an English export', () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'allo-ptbr-'));
    try {
      const english = ['audio_bank.json', 'audio_bank_kokoro.json', 'audio_bank_teach.json', 'audio_bank/instructions.json', 'audio_bank/isolation.json'];
      const before = english.map((file) => sha(fs.readFileSync(path.join(ROOT, file))));
      const rows = [PRESET.find((r) => r.key === 'instructions_pt_br:inst_blending'), PRESET.find((r) => r.key === 'isolation_pt_br:1st'),
        PRESET.find((r) => r.key === 'teach_pt_br:say_with_me'), PRESET.find((r) => r.key === 'instructions_pt_br:as_in')];
      const exported = {};
      rows.forEach((row, i) => { exported[row.key] = { base64: tone(500 + i * 60, 200 + i * 20), sampleRate: 24000, text: i === 3 ? 'outras palavras' : row.text, category: row.category }; });
      exported['instructions:as_in'] = { base64: tone(400, 300), sampleRate: 24000, text: 'as in' };
      const input = path.join(dir, 'export.json'), out = path.join(dir, 'bank.json');
      fs.writeFileSync(input, JSON.stringify(exported));

      const dry = run(['--mode=directions-pt-br', '--input=' + input, '--out=' + out, '--dry-run']);
      expect(dry.code).toBe(0);
      expect(fs.existsSync(out)).toBe(false);

      const made = run(['--mode=directions-pt-br', '--input=' + input, '--out=' + out, '--voice=Aoede']);
      expect(made.code).toBe(0);
      expect(made.out).toContain('3/48 lines have a clip');
      expect(made.out).toMatch(/LEFT OUT, recorded from different words[^\n]*instructions_pt_br:as_in/);
      expect(made.out).toMatch(/Ignored, not a Portuguese direction line: instructions:as_in/);
      const bank = JSON.parse(fs.readFileSync(out, 'utf8'));
      expect([bank._meta.language, bank._meta.voice, bank._meta.humanReviewed, bank._meta.clipCount, bank._meta.lineCount]).toEqual(['pt-BR', 'Aoede', false, 3, 48]);
      expect(Object.keys(bank.instructions)).toEqual(['inst_blending']);
      expect(Object.keys(bank.isolation)).toEqual(['1st']);
      expect(Object.keys(bank.teach)).toEqual(['sayWithMe']);
      expect(bank.teachEnglish).toEqual(teachLines.FRAME);
      expect(bank.texts.instructions.inst_blending).toBe(rows[0].text);
      [bank.instructions.inst_blending, bank.isolation['1st'], bank.teach.sayWithMe].forEach((uri) => expect(uri).toMatch(/^data:audio\/mpeg;base64,/));
      // A new bank is unreviewed: the maker may list it as such, and not as reviewed.
      const listing = (reviewed) => bankProblems({ lang: 'pt', name: 'Portuguese (Brazil)', url: out, bytes: fs.statSync(out).size, reviewed }, (file) => fs.readFileSync(file, 'utf8'));
      expect(listing(false)).toEqual([]);
      expect(listing(true)[0]).toMatch(/says reviewed true/);

      const englishOnly = path.join(dir, 'english.json'), out2 = path.join(dir, 'bank2.json');
      fs.writeFileSync(englishOnly, JSON.stringify({ 'instructions:as_in': exported['instructions:as_in'] }));
      const refused = run(['--mode=directions-pt-br', '--input=' + englishOnly, '--out=' + out2]);
      expect(refused.code).not.toBe(0);
      expect(refused.out).toContain('No Portuguese direction clip in this export');
      expect(fs.existsSync(out2)).toBe(false);
      expect(english.map((file) => sha(fs.readFileSync(path.join(ROOT, file))))).toEqual(before);
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }, 120000);
});
