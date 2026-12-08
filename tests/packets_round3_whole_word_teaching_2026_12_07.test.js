// 2026-12-07 round 3: a miss in Blend Sounds or Break it Down is taught as a whole word, and followed up in the
// same activity. Each file test builds a real Word Sounds packet with the repo's builder and plays it headless as a
// scripted student (choices for Find Sounds and Blend Sounds, tiles and boxes for Break it Down).
import { describe, expect, it } from 'vitest';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const ladder = require('../word_sounds_take_home/help_ladder.js');
const tool = require('../dev-tools/make_word_sounds_packet.cjs');
const { dictionary, core, loader, wordlist, builder } = tool.loadParts();
const BANKS = tool.loadBanks({ shards: false });

const fakeWav = async (uri) => 'data:audio/wav;base64,' + Buffer.concat([Buffer.from('RIFF0000WAVE'), Buffer.from(uri.slice(-48))]).toString('base64');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const text = (n) => (n ? n.textContent.replace(/\s+/g, ' ').trim() : '');
const WORDS = ['ship', 'shop', 'fish', 'chin', 'cat', 'map', 'sun', 'bed'];

async function build(opts) {
  const built = await builder.buildPacket(Object.assign({ seed: 1, core, dictionary, banks: BANKS, loader, wordlist, toWav: fakeWav, showLetters: true }, opts));
  const lesson = JSON.parse(/var lesson=(.*);\nvar labels=/.exec(built.html)[1]);
  return { built, lesson };
}

function open(html) {
  const dom = new JSDOM(html, { runScripts: 'dangerously', url: 'https://packets.test/file.html' });
  const w = dom.window, d = w.document;
  w.fetch = () => Promise.reject(new Error('offline'));
  const played = [];
  w.Audio = class FakeAudio {
    constructor(src) { this.src = src || ''; this.preservesPitch = true; this.playbackRate = 1; }
    play() { played.push(this.src); setTimeout(() => { if (this.onended) this.onended(); }, 0); return Promise.resolve(); }
    pause() {}
  };
  const downloads = [];
  w.URL.createObjectURL = (blob) => { downloads.push(blob); return 'blob:test/' + downloads.length; };
  w.URL.revokeObjectURL = () => {};
  w.Blob = class FakeBlob { constructor(parts, o) { this.body = parts.join(''); this.type = (o && o.type) || ''; } };
  w.HTMLAnchorElement.prototype.click = function () {};
  return { dom, w, d, downloads, played };
}

function savedState(w) {
  for (let i = 0; i < w.localStorage.length; i++) {
    const k = w.localStorage.key(i);
    if (/^alloflow-take-home:/.test(k)) { try { return JSON.parse(w.localStorage.getItem(k)); } catch (_) { /* next */ } }
  }
  return null;
}

// Fills the Break it Down boxes and presses Check. wrong: a spare tile (or a swap) goes in the first box.
function fillBoxes(d, it, wrong) {
  const clear = [...d.querySelectorAll('button')].find((b) => text(b) === 'Empty the boxes');
  if (clear && clear.getAttribute('aria-disabled') !== 'true') clear.click();
  const used = new Set();
  const want = it.sounds.map((s) => { const at = it.chips.findIndex((c, ci) => !used.has(ci) && c.label === s); used.add(at); return at; });
  if (wrong) {
    const spare = it.chips.findIndex((c, ci) => !used.has(ci) && c.label !== it.sounds[0]);
    if (spare >= 0) want[0] = spare;
    else { const t = want[0]; want[0] = want[1]; want[1] = t; }
  }
  want.forEach((ci, bi) => {
    d.querySelector('[data-seg-tile="' + ci + '"]').click();
    d.querySelector('[data-seg-box="' + bi + '"]').click();
  });
  const check = [...d.querySelectorAll('button.primary')].find((b) => text(b) === 'Check');
  check.click();
}

// Plays the file to the finish screen. misses(ctx) says whether the scripted student gets this question wrong every
// time it is asked. Returns what the student saw (each teaching panel in detail) and the saved result file.
async function play(run, lesson, misses) {
  const { d, w } = run;
  const byId = {};
  lesson.blocks.forEach((b) => b.items.forEach((it) => { byId[String(it.id)] = { activity: b.activity, item: it }; }));
  Object.keys(lesson.transferPool || {}).forEach((s) => lesson.transferPool[s].forEach((c) => { byId[String(c.item.id)] = { activity: c.activity, item: c.item, followUp: true }; }));
  const adj = d.getElementById('learner-adj'), ani = d.getElementById('learner-animal');
  if (adj && ani) { adj.value = adj.options[1].value; ani.value = ani.options[1].value; adj.dispatchEvent(new w.Event('change')); }
  d.querySelector('button.primary').click();
  await sleep(15);
  const seen = { headings: [], panels: [] };
  let current = null;
  const choices = () => [...d.querySelectorAll('ul.choices > li.choice button.primary')];
  const passPanel = async () => {
    const panel = d.querySelector('[data-teach-panel]');
    if (!panel) return false;
    const info = {
      from: current, sound: panel.getAttribute('data-teach-sound'), short: panel.getAttribute('data-teach-short') === '1',
      heading: text(panel.querySelector('.teach-heading')), pill: !!panel.querySelector('[data-teach-pill]'), notes: [], boxes: 0, model: '', words: [],
    };
    const look = () => {
      const model = panel.querySelector('[data-teach-word-model]');
      if (model) { info.model = model.getAttribute('data-teach-word-model'); info.boxes = model.querySelectorAll('li').length; }
      panel.querySelectorAll('[data-teach-op-note]').forEach((n) => info.notes.push(n.getAttribute('data-teach-op-note') + ': ' + text(n)));
    };
    look();
    const toSay = d.querySelector('[data-teach-next="say"]'); if (toSay) { toSay.click(); look(); }
    const toTurn = d.querySelector('[data-teach-next="turn"]'); if (toTurn) { toTurn.click(); look(); }
    const grid = panel.querySelector('[data-teach-check="word"]');
    if (grid) {
      info.words = [...grid.querySelectorAll('[data-teach-opt-pick]')].map((b) => b.getAttribute('data-teach-opt-pick') + ':' + text(b));
      grid.querySelector('[data-teach-opt-pick="other"]').click();
      info.afterOther = text(panel.querySelector('[data-teach-turn-feedback]'));
      grid.querySelector('[data-teach-opt-pick="target"]').click();
      info.afterTarget = text(panel.querySelector('[data-teach-turn-feedback]'));
    }
    info.replay = text(panel.querySelector('[data-teach-replay]'));
    seen.panels.push(info);
    d.querySelector('[data-teach-return="1"]').click();
    return true;
  };
  let guard = 0;
  while (!d.querySelector('[data-save-json]') && guard++ < 400) {
    if (await passPanel()) { await sleep(10); continue; }
    const next = d.querySelector('[data-next]');
    if (next && !next.hidden) { next.click(); await sleep(10); continue; }
    const st = savedState(w);
    const rec = st.items[st.index];
    const rawId = String(rec.itemId);
    const meta = byId[rawId.replace(/-(i\d+|post|again)$/, '')] || byId[rawId];
    if (!meta) throw new Error('no item for ' + rawId);
    seen.headings.push(text(d.querySelector('main h2')) || text(d.querySelector('h2')));
    const it = meta.item;
    current = { activity: meta.activity, word: it.word, followUp: !!meta.followUp };
    const wrong = misses({ activity: meta.activity, item: it, followUp: !!meta.followUp, part: rec.part || '' });
    let tries = 0;
    while (tries++ < 12) {
      if (await passPanel()) { await sleep(10); continue; }
      const nx = d.querySelector('[data-next]');
      if (nx && !nx.hidden) break;
      if (meta.activity === 'segmentation') {
        if (!d.querySelector('[data-seg-box]')) break;
        fillBoxes(d, it, wrong);
        await sleep(5);
        continue;
      }
      const rightAt = it.choices.findIndex((c) => (meta.activity === 'isolation' ? c.label === it.target : String(c.text).toLowerCase() === String(it.target).toLowerCase()));
      const live = choices().map((b, i) => ({ b, i })).filter((x) => x.b.getAttribute('aria-disabled') !== 'true' && !x.b.disabled);
      if (!live.length) break;
      const pick = wrong ? (live.find((x) => x.i !== rightAt) || live[0]) : (live.find((x) => x.i === rightAt) || live[0]);
      pick.b.click();
      await sleep(5);
    }
  }
  if (!d.querySelector('[data-save-json]')) throw new Error('the file did not reach its finish screen');
  const teacherLine = text(d.querySelector('[data-confer-dynamic]'));
  d.querySelector('[data-save-json]').click();
  const saved = JSON.parse(run.downloads[run.downloads.length - 1].body);
  return { seen, teacherLine, saved };
}

const clipIds = (value, lesson, into) => {
  const ids = into || new Set();
  const walk = (v) => {
    if (typeof v === 'string') { if (Object.prototype.hasOwnProperty.call(lesson.audio, v)) ids.add(v); } else if (v && typeof v === 'object') Object.keys(v).forEach((k) => walk(v[k]));
  };
  walk(value);
  return ids;
};

describe('round 3: the teaching plan for a whole-word miss', () => {
  const teach = { frame: { learnSound: 'f1', picked: 'f2', listen: 'f3', like: 'f4', sayWithMe: 'f5', yourTurn: 'f6', showMe: 'f7' },
    sounds: { sh: { say: 'Tip.', key: 'ship', soundClip: 'sSH', sayClip: 'tSH', keyClip: 'kSH', confusions: ['ch', 's'] }, ch: { say: 'Tip.', key: 'chin', soundClip: 'sCH' }, i: { say: 'Tip.', key: 'igloo', soundClip: 'sI' }, p: { say: 'Tip.', key: 'pig', soundClip: 'sP' } } };
  const blendItem = { word: 'ship', target: 'ship', phonemes: ['sh', 'i', 'p'], sounds: ['sSH', 'sI', 'sP'], wordAudio: 'wShip',
    choices: [{ text: 'chip', audio: 'wChip', phonemes: ['ch', 'i', 'p'] }, { text: 'ship', audio: 'wShip', phonemes: ['sh', 'i', 'p'] }] };
  const segItem = { word: 'ship', target: 'sh i p', sounds: ['sh', 'i', 'p'], phonemes: ['sh', 'i', 'p'], wordAudio: 'wShip', answerAudio: ['wShip', 'sSH', 'sI', 'sP'] };

  it('Blend Sounds: each sound then the word, the picked sound contrasted, and a two-word practice', () => {
    const target = ladder.teachTarget('blending', blendItem, 'chip');
    expect(target).toEqual({ sound: 'sh', picked: 'ch', at: 0 });
    const seq = ladder.teachSequenceFor(target, teach, { activity: 'blending', item: blendItem, response: 'chip' });
    expect(seq.operation).toMatchObject({ kind: 'blend', word: 'ship', wordClip: 'wShip', pickedWord: 'chip', pickedClip: 'wChip', clips: ['sSH', 'sI', 'sP'] });
    // Watch: "You picked" + the picked sound (a usual confusion), "Listen.", the three sounds, the word.
    expect(seq.beats[0]).toEqual({ id: 'watch', audio: ['f2', 'sCH', 'f3', 'sSH', 'sI', 'sP', 'wShip'], boxAt: [null, null, null, 0, 1, 2, 'word'] });
    expect(seq.beats[1]).toEqual({ id: 'say', audio: ['f5', 'sSH', 'sI', 'sP', 'wShip'], boxAt: [null, 0, 1, 2, 'word'] });
    // Your turn gives the sounds only, never the word: the student makes the word.
    expect(seq.beats[2]).toEqual({ id: 'turn', audio: ['f6', 'sSH', 'sI', 'sP'], boxAt: [null, 0, 1, 2] });
    expect(seq.beats[2].audio).not.toContain('wShip');
    expect(seq.supports).toEqual(['contrast_pair', 'word_model', 'say_with_me', 'your_turn']);
    expect(seq.reminderAudio).toEqual(['sSH', 'sI', 'sP', 'wShip']);
    // The one-sound lines (mouth tip, key word, "Let's learn this sound.") are not in a whole-word plan.
    const all = seq.beats.reduce((acc, b) => acc.concat(b.audio), []);
    ['f1', 'tSH', 'kSH', 'f4'].forEach((id) => expect(all).not.toContain(id));
    // The missed sound is still the one the record names.
    expect(seq.sound).toBe('sh');
  });

  it('Break it Down: the word, then each sound; "Your turn" gives the word only', () => {
    const target = ladder.teachTarget('segmentation', segItem, 'ch i p');
    expect(target).toEqual({ sound: 'sh', picked: 'ch', at: 0 });
    const seq = ladder.teachSequenceFor(target, teach, { activity: 'segmentation', item: segItem });
    expect(seq.operation).toMatchObject({ kind: 'segment', wordClip: 'wShip', clips: ['sSH', 'sI', 'sP'], pickedWord: null });
    expect(seq.beats[0].audio.slice(-4)).toEqual(['wShip', 'sSH', 'sI', 'sP']);
    expect(seq.beats[0].boxAt.slice(-4)).toEqual(['word', 0, 1, 2]);
    expect(seq.beats[2]).toEqual({ id: 'turn', audio: ['f6', 'wShip'], boxAt: [null, 'word'] });
    expect(seq.supports).toContain('word_model');
  });

  it('keeps the one-sound teaching for Find Sounds, and when the word cannot be modelled', () => {
    const iso = ladder.teachSequenceFor({ sound: 'sh', picked: 'ch', at: 0 }, teach, { activity: 'isolation', item: { word: 'ship', phonemes: ['sh', 'i', 'p'], position: 0 } });
    expect(iso.operation).toBeUndefined();
    expect(iso.beats[0].audio).toEqual(['f1', 'f2', 'sCH', 'f3', 'sSH', 'tSH', 'f4', 'kSH']);
    expect(iso.beats[0].boxAt).toBeUndefined();
    // A sound clip is missing, or the item has no clips (an older saved teaching round): no whole-word plan.
    expect(ladder.wordModelFor('blending', Object.assign({}, blendItem, { sounds: ['sSH', null, 'sP'] }), 'chip')).toBeNull();
    expect(ladder.wordModelFor('blending', { word: 'ship', phonemes: ['sh', 'i', 'p'] }, 'chip')).toBeNull();
    expect(ladder.wordModelFor('blending', Object.assign({}, blendItem, { wordAudio: null }), 'chip')).toBeNull();
    expect(ladder.wordModelFor('segmentation', { sounds: ['a'], answerAudio: ['w', 's'], wordAudio: 'w' }, '')).toBeNull();
    expect(ladder.wordModelFor('manipulation', blendItem, 'chip')).toBeNull();
    const plain = ladder.teachSequenceFor({ sound: 'sh', picked: 'ch', at: 0 }, teach, { activity: 'blending', item: { word: 'ship', phonemes: ['sh', 'i', 'p'] } });
    expect(plain.operation).toBeUndefined();
    expect(plain.beats[0].audio).toContain('tSH');
    // The right word, or a word that is not a choice, gives no two-word practice.
    expect(ladder.wordModelFor('blending', blendItem, 'ship').pickedWord).toBeNull();
    expect(ladder.wordModelFor('blending', blendItem, 'shop').pickedWord).toBeNull();
  });
});

describe('round 3: follow-up questions in the activity that was missed', () => {
  it('adds Blend Sounds and Break it Down questions that use only recordings already in the file', async () => {
    const { lesson } = await build({ words: WORDS, activities: ['isolation', 'blending', 'segmentation'], helpPlan: { mode: 'dynamic', ladder: 'full' } });
    const sounds = Object.keys(lesson.transferPool);
    expect(sounds.length).toBeGreaterThan(5);
    const base = clipIds(lesson.blocks, lesson);
    clipIds(lesson.teach, lesson, base);
    let blend = 0, seg = 0;
    sounds.forEach((s) => {
      const own = lesson.transferPool[s];
      clipIds(own.filter((c) => !c.forActivity), lesson, base);
      const b = own.filter((c) => c.forActivity === 'blending'), g = own.filter((c) => c.forActivity === 'segmentation');
      // Two or none: the close word and the different word, never the made-up word.
      expect([0, 2], s).toContain(b.length);
      expect([0, 2], s).toContain(g.length);
      const plainWords = own.filter((c) => !c.forActivity && c.transferType !== 'made-up').map((c) => c.item.word);
      b.concat(g).forEach((c) => {
        expect(c.activity).toBe(c.forActivity);
        expect(plainWords).toContain(c.item.word);
        expect(c.item).toMatchObject({ part: 'transfer', taughtSound: s, transferType: c.transferType });
        expect(['near', 'farther']).toContain(c.transferType);
      });
      b.forEach((c) => {
        blend++;
        expect(c.item.choices).toHaveLength(3);
        expect(c.item.choices.filter((ch) => ch.text === c.item.word)).toHaveLength(1);
        // Every choice carries its sounds (a miss is taught from the first sound that differs) and no two sound the same.
        c.item.choices.forEach((ch) => { expect(Array.isArray(ch.phonemes) && ch.phonemes.length, ch.text).toBeTruthy(); });
        expect(new Set(c.item.choices.map((ch) => ch.phonemes.join(' '))).size).toBe(3);
        expect(c.item.phonemes).toContain(s);
      });
      g.forEach((c) => {
        seg++;
        expect(c.item.sounds).toContain(s);
        expect(c.item.chips.length).toBeGreaterThan(c.item.sounds.length);
        c.item.sounds.forEach((snd) => expect(c.item.chips.map((ch) => ch.label)).toContain(snd));
      });
    });
    expect(blend).toBeGreaterThan(10);
    expect(seg).toBeGreaterThan(10);
    // Text only: no clip is in the file just for these questions.
    const extra = new Set();
    sounds.forEach((s) => clipIds(lesson.transferPool[s].filter((c) => c.forActivity), lesson, extra));
    expect([...extra].filter((id) => !base.has(id))).toEqual([]);
    // The answer is not always the same choice.
    const places = new Set();
    sounds.forEach((s) => lesson.transferPool[s].filter((c) => c.forActivity === 'blending').forEach((c) => places.add(c.item.choices.findIndex((ch) => ch.text === c.item.word))));
    expect(places.size).toBeGreaterThan(1);
  });

  it('has none of them without that activity in the packet, and none at all in a Check packet', async () => {
    const findOnly = await build({ words: WORDS, activities: ['isolation'], helpPlan: { mode: 'dynamic', ladder: 'full' } });
    Object.keys(findOnly.lesson.transferPool).forEach((s) => findOnly.lesson.transferPool[s].forEach((c) => { expect(c.forActivity).toBeUndefined(); expect(c.activity).toBe('isolation'); }));
    const check = await build({ words: WORDS, activities: ['isolation', 'blending', 'segmentation'], helpPlan: { mode: 'check' } });
    expect(check.lesson.transferPool).toBeFalsy();
    expect(check.lesson.teach).toBeFalsy();
    // The teaching words travel only with a file that teaches (the labels are JSON, so the key is quoted there).
    expect(check.built.html.includes('"teach_heading_blend"')).toBe(false);
    expect(findOnly.built.html.includes('"teach_heading_blend"')).toBe(true);
  });
});

describe('round 3: the Teacher script says how a whole-word miss is taught', () => {
  const cards = require('../packets-print-cards.js');
  const notes = (state) => cards.buildDirectInstructionScriptModel(state).sections.find((s) => s.id === 'correction').notes.join(' ');
  const pool = (acts) => {
    const out = { sh: [{ activity: 'isolation', transferType: 'near', item: { word: 'shirt' } }, { activity: 'isolation', transferType: 'farther', item: { word: 'cash' } }] };
    acts.forEach((a) => out.sh.push({ activity: a, forActivity: a, transferType: 'near', item: { word: 'shirt' } }, { activity: a, forActivity: a, transferType: 'farther', item: { word: 'cash' } }));
    return out;
  };
  const state = (acts, extra) => Object.assign({ title: 'sh words', sound: 'sh', helpMode: 'dynamic', dynamicFormat: 'graduated',
    words: ['ship', 'shop', 'shell', 'fish', 'brush', 'wish'], activities: ['isolation'].concat(acts), lesson: { teach: { sounds: { sh: {} } }, transferPool: pool(acts) } }, extra || {});

  it('names the activity and what is modelled, only when the file has such follow-ups', () => {
    expect(notes(state(['blending']))).toContain('A miss in Blend Sounds is taught with the whole word (each sound, then the word), and its follow-up items are in Blend Sounds, with the follow-up words below.');
    expect(notes(state(['segmentation']))).toContain('A miss in Break it Down is taught with the whole word (the word, then each sound), and its follow-up items are in Break it Down, with the follow-up words below.');
    expect(notes(state(['blending', 'segmentation']))).toContain('A miss in Blend Sounds or Break it Down is taught with the whole word (each sound, then the word; the word, then each sound), and its follow-up items are in the same activity, with the follow-up words below.');
    expect(notes(state([]))).not.toContain('whole word');
    expect(notes(state(['blending'], { helpMode: 'check' }))).not.toContain('whole word');
    expect(notes(state(['blending'], { helpMode: 'standard' }))).not.toContain('whole word');
    // The follow-up words are still listed once each: the same two words serve both activities.
    expect(cards.buildDirectInstructionScriptModel(state(['blending', 'segmentation'])).followUp.entries).toEqual(['/sh/: shirt, cash']);
  });
});

describe('round 3: the student file teaches the whole word', () => {
  it('Blend Sounds miss: the whole-word panel, a two-word practice, then two Blend Sounds follow-ups', async () => {
    const { built, lesson } = await build({ words: WORDS, activities: ['isolation', 'blending'], helpPlan: { mode: 'dynamic', ladder: 'full' } });
    const run = open(built.html);
    const out = await play(run, lesson, (c) => !c.followUp && c.activity === 'blending' && c.item.word === 'ship');
    expect(out.seen.panels).toHaveLength(1);
    const p = out.seen.panels[0];
    expect(p).toMatchObject({ short: false, heading: "Let's put the sounds together.", model: 'blend', boxes: 3, pill: false, replay: 'Hear the sounds' });
    expect(p.from).toMatchObject({ activity: 'blending', word: 'ship' });
    expect(p.notes).toEqual([
      'watch: Listen to each sound. Then hear them put together.',
      'say: Say each sound with the voice, then say the word. Nothing here is scored.',
      'turn: Hear the sounds, then tap the word they make. This is practice, not scored.',
    ]);
    // The right word and the word the student picked, by name (letters are on in this packet).
    expect(p.words.map((x) => x.split(':')[0]).sort()).toEqual(['other', 'target']);
    expect(p.words.find((x) => /^target:/.test(x))).toBe('target:ship');
    const pickedWord = p.words.find((x) => /^other:/.test(x)).slice(6);
    expect(lesson.blocks[1].items.find((x) => x.word === 'ship').choices.map((c) => c.text)).toContain(pickedWord);
    expect(p.afterOther).toBe('Listen once more, then try on your own.');
    expect(p.afterTarget).toBe('Nice! Those sounds make that word.');
    // The record: the sound that differed, the whole-word teaching, and follow-ups in Blend Sounds.
    const teachRow = out.saved.items.find((x) => x.part === 'teaching');
    expect(teachRow).toMatchObject({ activity: 'blending', word: 'ship', teachKind: 'full', taughtSound: p.sound });
    expect(teachRow.supportsUsed).toContain('word_model');
    expect(teachRow.supportsUsed).not.toContain('mouth_tip');
    const follow = out.saved.items.filter((x) => x.part === 'transfer');
    expect(follow.map((x) => [x.activity, x.taughtSound, x.taughtFrom, x.transferType])).toEqual([
      ['blending', p.sound, 'blending', 'near'], ['blending', p.sound, 'blending', 'farther'],
    ]);
    expect(follow.every((x) => x.correct && x.helpLevel === 0)).toBe(true);
    expect(out.seen.headings.filter((h) => /^Quick check/.test(h))).toEqual(['Quick check: 1 of 2', 'Quick check: 2 of 2']);
    expect(out.teacherLine).toContain('/' + p.sound + '/ 2 of 2');
    expect(out.teacherLine).not.toContain('missed in');
    // The result still checks, and reads the same way in the teacher's reader.
    const reader = require('../packets_results_reader.js');
    const read = await reader.read(JSON.stringify(out.saved), { name: 'r.json' });
    expect(read.sessions[0].integrity).toBe('ok');
    run.dom.window.close();
  });

  it('a Find Sounds miss is taught and followed up as before', async () => {
    const { built, lesson } = await build({ words: WORDS, activities: ['isolation', 'blending'], helpPlan: { mode: 'dynamic', ladder: 'full' } });
    const run = open(built.html);
    const firstI = lesson.blocks[0].items.find((x) => x.target === 'i');
    const out = await play(run, lesson, (c) => !c.followUp && c.activity === 'isolation' && c.item.id === firstI.id);
    expect(out.seen.panels[0]).toMatchObject({ heading: "Let's learn this sound.", model: '', sound: 'i', notes: [] });
    const follow = out.saved.items.filter((x) => x.part === 'transfer');
    expect(follow.map((x) => x.activity)).toEqual(['isolation', 'isolation', 'isolation']);
    expect(out.saved.items.find((x) => x.part === 'teaching').supportsUsed).not.toContain('word_model');
    run.dom.window.close();
  });

  it('Break it Down miss: the word then its sounds, and two Break it Down follow-ups', async () => {
    const { built, lesson } = await build({ words: WORDS, activities: ['isolation', 'segmentation'], helpPlan: { mode: 'dynamic', ladder: 'full' } });
    const run = open(built.html);
    const out = await play(run, lesson, (c) => !c.followUp && c.activity === 'segmentation' && c.item.word === 'ship');
    expect(out.seen.panels).toHaveLength(1);
    const p = out.seen.panels[0];
    expect(p).toMatchObject({ short: false, heading: "Let's break the word into its sounds.", model: 'segment', boxes: 3, pill: false, replay: 'Hear the word', words: [] });
    expect(p.notes[2]).toBe('turn: Hear the word, then say each sound out loud. This is practice, not scored.');
    const teachRow = out.saved.items.find((x) => x.part === 'teaching');
    expect(teachRow).toMatchObject({ activity: 'segmentation', word: 'ship', teachKind: 'full' });
    expect(teachRow.supportsUsed).toContain('word_model');
    const follow = out.saved.items.filter((x) => x.part === 'transfer');
    expect(follow.map((x) => [x.activity, x.taughtFrom, x.transferType])).toEqual([['segmentation', 'segmentation', 'near'], ['segmentation', 'segmentation', 'farther']]);
    expect(follow.every((x) => x.correct && x.helpLevel === 0)).toBe(true);
    const reader = require('../packets_results_reader.js');
    expect((await reader.read(JSON.stringify(out.saved), { name: 'r.json' })).sessions[0].integrity).toBe('ok');
    run.dom.window.close();
  });

  it('a second whole-word miss on the same sound gets the short whole-word reminder, never the one-sound panel', async () => {
    const { built, lesson } = await build({ words: WORDS, activities: ['isolation', 'blending'], helpPlan: { mode: 'dynamic', ladder: 'full' } });
    const run = open(built.html);
    // Misses every Blend Sounds question, the packet's own and the follow-ups.
    const out = await play(run, lesson, (c) => c.activity === 'blending');
    const panels = out.seen.panels;
    expect(panels.length).toBeGreaterThan(3);
    panels.forEach((p) => {
      expect(p.from.activity).toBe('blending');
      expect(p.heading).toBe(p.short ? "Let's hear the sounds and the word again." : "Let's put the sounds together.");
      expect(p.model).toBe('blend');
      expect(p.boxes).toBeGreaterThanOrEqual(2);
    });
    expect(panels.some((p) => p.short)).toBe(true);
    // At most three sounds get follow-up questions, two each.
    const follow = out.saved.items.filter((x) => x.part === 'transfer');
    expect(follow.length).toBeLessThanOrEqual(6);
    expect(follow.every((x) => x.activity === 'blending')).toBe(true);
    run.dom.window.close();
  });

  it('a sound taught in Blend Sounds, then missed in Break it Down: the whole Break it Down teaching, not a reminder of it', async () => {
    const { built, lesson } = await build({ words: WORDS, activities: ['blending', 'segmentation'], helpPlan: { mode: 'dynamic', ladder: 'full' } });
    const run = open(built.html);
    // Misses "ship" in Blend Sounds, then every Break it Down question.
    const out = await play(run, lesson, (c) => !c.followUp && (c.activity === 'segmentation' || (c.activity === 'blending' && c.item.word === 'ship')));
    const panels = out.seen.panels;
    const taughtSound = panels[0].sound;
    expect(panels[0]).toMatchObject({ short: false, model: 'blend', heading: "Let's put the sounds together." });
    expect(panels[0].from).toMatchObject({ activity: 'blending', word: 'ship' });
    const again = panels.slice(1).filter((p) => p.sound === taughtSound);
    // One more teaching for that sound (two is the limit), and it is the full one: breaking apart was not taught yet.
    expect(again).toHaveLength(1);
    expect(again[0]).toMatchObject({ short: false, model: 'segment', heading: "Let's break the word into its sounds." });
    expect(again[0].from.activity).toBe('segmentation');
    // Within Break it Down the usual order holds for every other sound: the full teaching, then the short reminder.
    const bySound = {};
    panels.filter((p) => p.sound !== taughtSound).forEach((p) => { (bySound[p.sound] = bySound[p.sound] || []).push(p.short); });
    Object.keys(bySound).forEach((s) => { expect(bySound[s].slice(0, 2), s).toEqual([false, true].slice(0, bySound[s].length)); expect(bySound[s].length, s).toBeLessThanOrEqual(2); });
    expect(Object.keys(bySound).length).toBeGreaterThan(2);
    // The saved rows say both were full teachings, and a third miss on that sound went to an adult.
    const rows = out.saved.items.filter((x) => x.part === 'teaching' && x.taughtSound === taughtSound);
    expect(rows.filter((x) => x.teachKind === 'full')).toHaveLength(2);
    expect(rows.filter((x) => x.teachKind === 'short')).toHaveLength(0);
    run.dom.window.close();
  });

  it('Test, teach, retest: the teaching round models the missed word and the retest is in Blend Sounds', async () => {
    const { built, lesson } = await build({ words: WORDS, activities: ['isolation', 'blending'], helpPlan: { mode: 'dynamic', format: 'sandwich' } });
    const run = open(built.html);
    const out = await play(run, lesson, (c) => !c.followUp && c.activity === 'blending' && c.item.word === 'ship');
    expect(out.seen.panels).toHaveLength(1);
    const p = out.seen.panels[0];
    expect(p).toMatchObject({ heading: "Let's put the sounds together.", model: 'blend', boxes: 3 });
    expect(p.words.find((x) => /^target:/.test(x))).toBe('target:ship');
    const post = out.saved.items.filter((x) => x.part === 'posttest');
    expect(post.map((x) => [x.activity, x.taughtSound, x.taughtFrom])).toEqual([['blending', p.sound, 'blending'], ['blending', p.sound, 'blending']]);
    expect(out.saved.items.find((x) => x.part === 'teaching').supportsUsed).toContain('word_model');
    run.dom.window.close();
  });
});
