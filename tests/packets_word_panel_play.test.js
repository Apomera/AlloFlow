import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';
import { fakeIndexedDB } from './helpers/packets_fake_indexeddb.js';

// Section 1 tests: full phoneme bank in Packets ("Edit this word" -> "Change the sounds"),
// per-sound Play + "Play the sounds" sequence, missing-recording messaging with no network call,
// shared phoneme_bank_data.js parity with dictionary labels, and no AI endpoint in student files.
const require = createRequire(import.meta.url);
const tool = require('../dev-tools/make_word_sounds_packet.cjs');
const { dictionary, core, loader, wordlist, builder } = tool.loadParts();
const BANKS = tool.loadBanks({ shards: false });
const myWords = require('../packets_my_words.js');
const panelKit = require('../packets-words.js');
const bankData = require('../phoneme_bank_data.js');

const WAV = 'data:audio/wav;base64,' + Buffer.concat([Buffer.from('RIFF0000WAVEfmt '), Buffer.alloc(64)]).toString('base64');
const SOUND_GROUPS = [
  ['Short vowels', [['a', 'cat'], ['e', 'bed'], ['i', 'sit'], ['o', 'hot'], ['u', 'cup'], ['oo_short', 'book'], ['schwa', 'about']]],
  ['Long vowels', [['ay', 'day'], ['ee', 'see'], ['ie', 'pie'], ['oa', 'boat'], ['oo', 'moon']]],
  ['Other vowels', [['aw', 'saw'], ['ow', 'cow'], ['oy', 'boy'], ['ar', 'car'], ['er', 'her'], ['ir', 'bird'], ['or', 'corn'], ['ur', 'turn'], ['air', 'fair'], ['ear', 'ear']]],
  ['Consonants', [['b', 'bat'], ['ch', 'chip'], ['d', 'dog'], ['dh', 'this'], ['f', 'fun'], ['g', 'go'], ['h', 'hat'], ['j', 'jump'], ['k', 'kite'], ['l', 'leg'], ['m', 'man'], ['n', 'net'], ['ng', 'sing'], ['p', 'pet'], ['r', 'red'], ['s', 'sun'], ['sh', 'ship'], ['t', 'top'], ['th', 'thin'], ['v', 'van'], ['w', 'wet'], ['y', 'yes'], ['z', 'zoo'], ['zh', 'measure']]],
];
const SOUND_NAMES = { schwa: 'schwa (uh)', oo_short: 'short oo' };
const soundName = (l) => SOUND_NAMES[l] || l;
const tick = (ms = 0) => new Promise((r) => setTimeout(r, ms));

function mountPanel(word, { phonemeClip, suggestSounds, storeEntries } = {}) {
  const dom = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>', { runScripts: 'outside-only', url: 'https://packets.example/packets-make.html' });
  const w = dom.window;
  const played = [];
  const fetched = [];
  w.fetch = (url) => { fetched.push(String(url)); return Promise.reject(new Error('no network')); };
  w.Audio = class FakeAudio {
    constructor(src) { this.src = src; this.paused = false; }
    play() { played.push(this.src); return Promise.resolve(); }
    pause() { this.paused = true; }
  };
  const store = myWords.create({ indexedDB: fakeIndexedDB() });
  const initPromise = Promise.all(Object.entries(storeEntries || {}).map(([k, v]) => store.put(k, v)));
  w.AlloPacketMyWords = store;
  w.AlloPhonemeBankData = bankData;
  // Re-evaluate packets-words.js against the jsdom window
  const panelCode = readFileSync('packets-words.js', 'utf8');
  w.eval(panelCode);
  const env = {
    store,
    core,
    wordlist,
    soundGroups: SOUND_GROUPS,
    soundName,
    bankClip: () => Promise.resolve(null),
    bankNote: () => '',
    phonemeClip,
    suggestSounds,
    getLabelMode: () => w.localStorage.getItem('alloflow_packets_bank_label_mode') || 'ipa',
    setLabelMode: (mode) => w.localStorage.setItem('alloflow_packets_bank_label_mode', mode),
  };
  const factory = w.AlloPacketWordPanel.create(env);
  const host = w.document.getElementById('host');
  return {
    dom, w, store, played, fetched, initPromise,
    open: async () => {
      await initPromise;
      const inst = factory.open(host, word, { onClose: () => inst.destroy() });
      const entry = await store.get(word);
      inst.update(entry);
      await tick(20);
      return inst;
    },
  };
}

describe('Section 1: shared phoneme_bank_data.js', () => {
  it('contains all 6 main-app groups and maps every bank key to a dictionary sound label', () => {
    expect(Object.keys(bankData.PHONEME_BANK)).toEqual([
      'Consonants', 'Digraphs', 'Vowels (Short)', 'Vowels (Long)', 'Diphthongs', 'R-Controlled',
    ]);
    const coreSet = new Set(dictionary.labels);
    const covered = new Set();
    for (const keys of Object.values(bankData.PHONEME_BANK)) {
      for (const k of keys) {
        const mapped = bankData.toCoreLabel(k, dictionary.labels, core.PHONEME_BANK_MATCHES);
        expect(coreSet.has(mapped), `${k} -> ${mapped}`).toBe(true);
        covered.add(mapped);
        expect(bankData.PHONEME_GUIDE[k], `guide for ${k}`).toBeTruthy();
        expect(bankData.resolveDisplay(k).ipa, `ipa for ${k}`).toBeTruthy();
      }
    }
    // Every dictionary sound label is reachable from the shared bank.
    expect([...covered].sort()).toEqual(dictionary.labels.slice().sort());
    // Spelling aliases map to Packets core labels.
    expect(bankData.toCoreLabel('c', dictionary.labels, core.PHONEME_BANK_MATCHES)).toBe('k');
    expect(bankData.toCoreLabel('ck', dictionary.labels, core.PHONEME_BANK_MATCHES)).toBe('k');
    expect(bankData.toCoreLabel('ph', dictionary.labels, core.PHONEME_BANK_MATCHES)).toBe('f');
    expect(bankData.toCoreLabel('wh', dictionary.labels, core.PHONEME_BANK_MATCHES)).toBe('w');
    expect(bankData.toCoreLabel('ea', dictionary.labels, core.PHONEME_BANK_MATCHES)).toBe('ee');
    expect(bankData.toCoreLabel('ue', dictionary.labels, core.PHONEME_BANK_MATCHES)).toBe('oo');
  });
});

describe('Section 1: Packets word panel full phoneme bank & sound playback', () => {
  it('gives each sound chip a Play button naming the sound, and Play the sounds plays them in order', async () => {
    const requested = [];
    const ctx = mountPanel('ship', {
      phonemeClip: (label) => {
        requested.push(label);
        return Promise.resolve('data:audio/wav;base64,' + Buffer.from('RIFF0000WAVE' + label).toString('base64'));
      },
    });
    const inst = await ctx.open();
    const changeBtn = inst.root.querySelector('[data-wp="change-sounds"]');
    expect(changeBtn.disabled).toBe(false);
    changeBtn.click();

    const chips = [...inst.root.querySelectorAll('.wp-chip')];
    expect(chips.map((c) => c.getAttribute('data-sound'))).toEqual(['sh', 'i', 'p']);
    // Each sound row has a Play button with an aria-label naming the sound.
    const playBtns = chips.map((c) => c.querySelector('[data-wp="play-sound"]'));
    expect(playBtns.map((b) => b.getAttribute('aria-label'))).toEqual([
      'Play sound sh', 'Play sound i', 'Play sound p',
    ]);

    // Single sound play.
    playBtns[0].click();
    await tick(20);
    expect(requested).toEqual(['sh']);
    expect(ctx.played).toHaveLength(1);

    // Play the sounds (sequence in order).
    requested.length = 0;
    ctx.played.length = 0;
    inst.root.querySelector('[data-wp="play-sequence"]').click();
    await tick(1050);
    expect(requested).toEqual(['sh', 'i', 'p']);
    expect(ctx.played).toHaveLength(3);
    expect(ctx.fetched).toEqual([]);

    // Closing the panel stops an active sequence cleanly.
    requested.length = 0;
    inst.root.querySelector('[data-wp="play-sequence"]').click();
    await tick(20);
    inst.destroy();
    await tick(900);
    expect(requested.length).toBeLessThan(3);
    ctx.dom.window.close();
  });

  it('with no recordings, Play reports it plainly and makes no network request', async () => {
    const ctx = mountPanel('cat', { phonemeClip: () => Promise.resolve(null) });
    const inst = await ctx.open();
    inst.root.querySelector('[data-wp="change-sounds"]').click();
    inst.root.querySelector('.wp-chip [data-wp="play-sound"]').click();
    await tick(30);
    const status = inst.root.querySelector('.wp-part .wp-said').textContent;
    expect(status).toContain('No recording is available for k');
    expect(ctx.played).toHaveLength(0);
    expect(ctx.fetched).toEqual([]);
    ctx.dom.window.close();
  });

  it('opens the 6-group phoneme bank, switches IPA/letters, reveals spellings, adds mapped core labels, and has no AI Check button', async () => {
    const ctx = mountPanel('cat', { phonemeClip: () => Promise.resolve(WAV) });
    const inst = await ctx.open();
    inst.root.querySelector('[data-wp="change-sounds"]').click();

    // No AI Check button and no Suggest button when no AI helper is provided.
    expect(inst.root.querySelector('[data-wp="suggest-sounds"]')).toBeNull();
    expect(inst.root.textContent).not.toMatch(/\bAI Check\b/i);

    const toggle = inst.root.querySelector('[data-wp="add-sound-toggle"]');
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    toggle.click();
    expect(toggle.getAttribute('aria-expanded')).toBe('true');

    const cats = [...inst.root.querySelectorAll('.wp-bank-cat-title')].map((h) => h.textContent);
    expect(cats).toEqual(['Consonants', 'Digraphs', 'Vowels (Short)', 'Vowels (Long)', 'Diphthongs', 'R-Controlled']);

    // IPA / letters view toggle persists in localStorage.
    expect(inst.root.querySelector('[data-wp="label-mode-ipa"]').getAttribute('aria-pressed')).toBe('true');
    inst.root.querySelector('[data-wp="label-mode-letters"]').click();
    expect(inst.root.querySelector('[data-wp="label-mode-letters"]').getAttribute('aria-pressed')).toBe('true');
    expect(ctx.w.localStorage.getItem('alloflow_packets_bank_label_mode')).toBe('letters');

    // Spellings reveal works for multi-grapheme sounds (e.g., sh).
    const shMore = inst.root.querySelector('[data-wp="bank-spellings"][data-bank-key="sh"]');
    expect(shMore).toBeTruthy();
    shMore.click();
    expect(inst.root.querySelector('.wp-bank-spellings').textContent).toContain('ship');

    // Clicking 'ph' in the bank adds its core label 'f' and announces it.
    inst.root.querySelector('[data-wp="bank-add"][data-bank-key="ph"]').click();
    expect([...inst.root.querySelectorAll('.wp-chip')].map((c) => c.getAttribute('data-sound'))).toEqual(['k', 'a', 't', 'f']);
    expect(inst.root.querySelector('.wp-part .wp-said').textContent).toBe('f added as sound 4.');

    // Keyboard reorder (move earlier) and remove work and announce.
    const chipsNow = [...inst.root.querySelectorAll('.wp-chip')];
    chipsNow[3].querySelector('[data-wp="move-earlier"]').click();
    expect([...inst.root.querySelectorAll('.wp-chip')].map((c) => c.getAttribute('data-sound'))).toEqual(['k', 'a', 'f', 't']);
    inst.root.querySelectorAll('.wp-chip')[2].querySelector('[data-wp="remove-sound"]').click();
    expect([...inst.root.querySelectorAll('.wp-chip')].map((c) => c.getAttribute('data-sound'))).toEqual(['k', 'a', 't']);
    ctx.dom.window.close();
  });

  it('built student file freezes soundSource and has no reference to any AI endpoint', async () => {
    const fakeWav = async (uri) => 'data:audio/wav;base64,' + Buffer.concat([Buffer.from('RIFF0000WAVE'), Buffer.from(uri.slice(-48))]).toString('base64');
    const built = await builder.buildPacket({
      words: ['cat', 'dog'],
      activities: ['isolation', 'blending', 'segmentation'],
      seed: 3,
      core,
      dictionary,
      banks: BANKS,
      loader,
      wordlist,
      toWav: fakeWav,
      own: {
        cat: { sounds: { sounds: ['k', 'a', 't'], confirmedBy: 'teacher', confirmedAt: '2026-11-27T12:00:00.000Z' } },
      },
    });
    const lesson = JSON.parse(/var lesson=(.*);\nvar labels=/.exec(built.html)[1]);
    const iso = lesson.blocks.find((b) => b.activity === 'isolation').items;
    const catItem = iso.find((i) => i.word === 'cat');
    const dogItem = iso.find((i) => i.word === 'dog');
    expect(catItem.soundSource).toBe('teacher');
    expect(catItem.soundConfirmedBy).toBe('teacher');
    expect(catItem.phonemes).toEqual(['k', 'a', 't']);
    expect(dogItem.soundSource).toBe('dictionary');
    expect(dogItem.phonemes).toEqual(['d', 'o', 'g']);
    // No AI endpoints anywhere in the student file.
    expect(built.html).not.toMatch(/generativelanguage\.googleapis\.com|api\.openai\.com|api\.anthropic\.com|alloflow-catalog-submit|callGemini|callImagen/i);
  });
});
