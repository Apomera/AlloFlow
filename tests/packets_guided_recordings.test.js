// @vitest-environment node
import { describe, it, expect } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const builder = require('../packet_pathway_builder.js');
const voice = builder.narration;
const bank = require('../packets_pathway_bank.js');
const deep = require('../packets_pathway_deep_banks.js');
const gen = require('../packets_pathway_generators.js');
const engine = require('../packets_pathway_engine.js');
const pictures = require('../packets_pathway_expanded_modes.js');
const books = require('../packets_pathway_minibooks.js');
const wall = require('../packets_pathway_soundwall.js');
const read = f => readFileSync(f, 'utf8');
const sounds = JSON.parse(read('audio_bank/phonemes.json'));
const items = [...bank.ITEMS, ...deep.STEP_1_2_AUDIO_FIRST, ...books.DICTATION_ITEMS].map(bank.preparePracticeItem);
const find = id => items.find(t => t.id === id);
const soundKeys = parts => parts.filter(p => p[0] === 'sounds').map(p => p[1]);
const modelCases = items.filter(t => voice.model(t));

describe('Recorded directions, sound models and transfer', () => {
  it('models each early example with a picture and a valid spelling, with non-speech controls for silent letters', () => {
    expect(modelCases.length).toBeGreaterThanOrEqual(117);
    const covered = new Set();
    for (const task of modelCases) {
      const m = voice.model(task);
      covered.add(m.word);
      expect(pictures.PICTURE_SPECS[m.word]?.shapes.length, m.word).toBeGreaterThan(1);
      expect((m.parts || m.tiles.map(t => t.spelling)).join(''), task.id).toBe(m.word);
      const sequence = voice.soundSequence(m);
      for (const [type, key] of sequence) {
        expect(type).toBe('sounds');
        expect(sounds[key], task.id + ' ' + key).toMatch(/^data:audio\//);
      }
      if (Number.isInteger(m.focus)) expect(soundKeys(voice.hint(task))).toEqual([m.tiles[m.focus].key]);
      if (task.itemType === 'audio_dictation_spell') {
        expect(task.guidedHint).not.toMatch(/one tile for each sound/i);
        expect(new Set(task.choices).size).toBe(task.choices.length);
        expect(m.parts || m.tiles.map(t => t.spelling)).toEqual(task.graphemes);
      }
    }
    expect(covered.size).toBeGreaterThanOrEqual(85);
    expect(soundKeys(voice.soundSequence(voice.model(find('dict_s6_1'))))).toEqual(['k', 'ay', 'k']);
    expect(soundKeys(voice.soundSequence(voice.model(find('dict_s6_4'))))).toEqual(['f', 'l', 'oo', 't']);
    expect(soundKeys(voice.soundSequence(voice.model(find('s8_05'))))).toEqual(['n', 'o', 't']);
  });

  it('keeps the answer to an identification question out of the first listen and models the target on a clue', () => {
    const end = find('s2_03');
    expect(soundKeys(voice.prompt(end))).toEqual([]);
    expect(voice.shown(end, 'standard', true)).not.toContain('[g]');
    expect(soundKeys(voice.hint(end))).toEqual(['g']);
    expect(voice.label(end.choices[end.answer])).toEqual([['sounds', 'g']]);
    expect(voice.shown(find('s1_04'), 'standard', true)).toBe('basket');
    expect(voice.shown(find('s1_05'), 'micro_lesson', true)).toBe('elephant');
    expect(soundKeys(voice.prompt(find('s2_01')))).toEqual(['m', 'a', 'p']);
    expect(soundKeys(voice.prompt(find('s3_02')))).toEqual(['a', 'i']);
    expect(soundKeys(voice.prompt(find('s6_02')))).toEqual(['ie']);
    expect(soundKeys(voice.hint(find('af_letter_x')))).toEqual(['k', 's']);
    for (const item of bank.PLACEMENT_ITEMS.filter(t => ['pl_2a', 'pl_5a'].includes(t.id))) {
      expect(voice.shown(item, 'standard', true)).toBe('');
      expect(soundKeys(voice.prompt(item)).length).toBeGreaterThanOrEqual(3);
    }
    for (const item of items) {
      const parts = voice.clips(item, true);
      for (const [type, value] of parts) {
        if (type === 'lines') expect(value, item.id).not.toMatch(/\/[a-z]{1,5}\//i);
        if (type === 'sounds') expect(sounds[value], item.id).toBeTruthy();
      }
    }
  });

  it('lets a child replay individual sounds and a blend without a score, including a repeated consonant', () => {
    const { window: w } = new JSDOM('<body><main></main></body>');
    try {
      const host = w.document.querySelector('main');
      const played = [];
      const spell = find('dict_s6_1');
      builder.soundModelPanel(host, spell, () => {}, (parts, button) => {
        played.push({ parts, marks: builder.soundTargets(host, parts, button) });
      }, () => true);
      const parts = Array.from(host.querySelectorAll('.pw-part'));
      expect(parts.map(e => e.querySelector('strong').textContent)).toEqual(['c', 'a', 'k', 'e']);
      expect(parts[3].tagName).toBe('SPAN');
      expect(parts[3].textContent).toContain('silent');
      expect(host.querySelector('[data-pw-choice]')).toBeNull();
      parts[2].click();
      expect(played[0].parts).toEqual([['sounds', 'k']]);
      expect(played[0].marks[0]).toBe(parts[2]);
      host.querySelector('[data-pw-listen="blend"]').click();
      expect(played[1].parts).toEqual([['sounds', 'k'], ['sounds', 'ay'], ['sounds', 'k'], ['words', 'cake']]);
      expect(played[1].marks.slice(0, 3)).toEqual(parts.slice(0, 3));
      const old = parts[0];
      host.replaceChildren();
      old.click();
      expect(played).toHaveLength(2);
    } finally { w.close(); }
  });

  it('varies the key on every ladder and never substitutes a modeled correction for the first pick', () => {
    const positions = [0, 0, 0, 0];
    for (const raw of deep.WORD_CHAIN_ITEMS) {
      const item = bank.preparePracticeItem(raw);
      const trail = item.chain;
      const lesson = item.microLesson;
      const words = [trail[0].word, ...trail.map(r => r.targetWord)];
      expect(item.targetWord).toBe(words.at(-1));
      expect(item.stimulus).toBe(words[0]);
      expect(lesson.workedExamples[0].breakdown).toBe(words.join(' → '));
      expect(words).not.toContain(lesson.checkChange.word);
      expect(words).not.toContain(lesson.checkChoices[lesson.checkAnswer]);
      expect(soundKeys(voice.prompt(item, 'micro_lesson'))).toHaveLength(2);
      expect(lesson.checkStimulus).not.toMatch(/wait,|step 1|better:/i);
      expect(new Set(trail.map(r => r.options.indexOf(r.targetWord))).size).toBe(trail.length);
      const picks = [];
      trail.forEach((r, i) => {
        expect(r.word).toBe(words[i]);
        expect(new Set(r.options).size).toBe(4);
        expect(new Set(r.guidedOptions).size).toBe(2);
        expect(r.guidedOptions).toContain(r.targetWord);
        expect(r.options).toContain(r.targetWord);
        positions[r.options.indexOf(r.targetWord)]++;
        picks.push(r.options[0]);
        expect(soundKeys(voice.change(r))).toHaveLength(2);
        const first = voice.plan(item, 'standard', i);
        expect(first.filter(x => x[0] === 'words').map(x => x[1])).toEqual([r.word]);
        const missed = r.options.find(w => w !== r.targetWord);
        const correction = voice.correctChange(r, missed);
        expect(correction.filter(p => p[0] === 'words').map(p => p[1])).toEqual([missed, r.word, r.targetWord]);
        expect(voice.correctChange(r, 'Private response')).toEqual([]);
      });
      const br = engine.createBranchState(item, 0);
      expect(engine.submitBranchChoice(br, item, { chainPicks: picks }).phase).toBe('guided');
      expect(engine.submitBranchChoice(br, item, { chainPicks: words.slice(1) }).outcome).toBe('completed_guided');
    }
    expect(Math.max(...positions)).toBeLessThanOrEqual(10);
    expect(Math.min(...positions)).toBeGreaterThanOrEqual(6);
  });

  it('separates a sound from its letter name and removes copied answers from the next question', () => {
    const q = find('s4_03');
    expect(voice.option('sock', q, 'micro_lesson')).toEqual(['s', 'o', 'c', 'k'].map(c => ['letters', c]));
    expect(voice.option('sok', q, 'micro_lesson')).toHaveLength(3);
    for (const task of bank.ITEMS) {
      const ml = task.microLesson;
      const pick = ml.checkChoices[ml.checkAnswer];
      expect(ml.checkStimulus.trim().toLowerCase(), task.id).not.toBe(pick.trim().toLowerCase());
      if (task.step > 8 || !['phonics', 'phonological'].includes(task.strand)) continue;
      const shown = voice.shown(task, 'micro_lesson', true);
      if (shown && !shown.includes('+') && /^[a-z]+$/i.test(pick)) {
        expect(shown.toLowerCase().replace(/[^a-z]/g, ''), task.id).not.toBe(pick.toLowerCase());
      }
    }
    const same = find('s8_09').microLesson;
    expect(same.checkStimulus).toContain('rain');
    expect(same.checkChoices[same.checkAnswer]).toBe('The field was wet.');
  });
});

describe('Listening and spelling across the rotating practice pools', () => {
  it('holds back the spelling, then checks a different recorded word after the example', () => {
    const wordIndex = JSON.parse(read('word_audio_shards/index.json')).words;
    const levels = new Set();
    const positions = new Set();
    let count = 0;
    function check(raw) {
      const task = bank.preparePracticeItem(raw);
      const ml = task.microLesson;
      const key = ml.checkChoices[ml.checkAnswer];
      const cue = voice.shown(task, 'standard', true).replace(/[^a-z]/ig, '').toLowerCase();
      const first = voice.prompt(task).filter(q => q[0] === 'words');
      const next = voice.prompt(task, 'micro_lesson').filter(q => q[0] === 'words');
      expect(cue, raw.id).not.toBe(task.targetWord);
      expect(voice.shown(task, 'micro_lesson', true)).toBe('');
      expect(first).toEqual([['words', task.targetWord]]);
      expect(key).toBe(ml.checkAudioWord);
      expect(next, raw.id).toEqual([['words', key]]);
      expect(ml.checkChoices.some(word => task.choices.includes(word))).toBe(false);
      expect(new Set(ml.checkChoices).size).toBe(2);
      expect(voice.option(key, task, 'micro_lesson')).toEqual([...key].map(c => ['letters', c]));
      positions.add(ml.checkAnswer);
      if (raw.source === 'cat_pool') {
        expect(wordIndex[key]).toBeTruthy();
        levels.add(task.step);
        count++;
      }
    }
    for (let n = 1; n <= 10; n++) {
      const pool = JSON.parse(read('packets_cat_pools/pool-' + String(n).padStart(2, '0') + '.json'));
      for (let s = 3; s <= 10; s++) gen.generateFromCatPool(pool, s, { seed: 'transfer' }).forEach(check);
    }
    expect(count).toBe(960);
    expect(levels.size).toBe(8);
    expect(positions.size).toBe(2);
    const words = require('../word_sounds_wordlist_en.js');
    const buckets = pictures.classifyWordlistByStep(words);
    for (let s = 3; s <= 8; s++) {
      pictures.generateFromWordlist(words, s, { _cachedBuckets: buckets, seed: 'transfer' }).forEach(check);
    }
  }, 20000);
});

describe('A different task at the next teacher check', () => {
  it('supplies an answer guide for each lesson and routes only an exact skill and step to a group', () => {
    const checks = bank.LATER_CHECKS;
    const keys = Object.keys(bank.TEACHER_LESSONS);
    expect(Object.keys(checks).sort()).toEqual([...keys].sort());
    expect(new Set(keys.map(k => checks[k][0])).size).toBeGreaterThanOrEqual(59);
    for (const lesson of keys) {
      const plan = bank.TEACHER_LESSONS[lesson];
      const review = engine.teacherReview(1, '', lesson);
      expect(review.prompt, lesson).not.toBe(plan.exit);
      expect(review.key.trim().length).toBeGreaterThan(2);
      expect(review.skill).toBeUndefined();
    }
    const upper = require('../packets_pathway_powerup.js');
    const tasks = bank.ITEMS.concat(upper.POWERUP_ITEMS);
    for (let s = 1; s <= 16; ++s) tasks.push(...gen.getTactileItemsForStep(s), ...deep.getDeepItemsForStep(s, {}));
    for (let step = 11; step <= 16; ++step) tasks.push(...bank.getSchoolItems(step));
    const routes = new Map();
    for (const item of tasks) {
      const review = engine.teacherReview(item.step, item.skillCode);
      if (!review) continue;
      const sheet = engine.buildSkillBuilderSheet(item);
      expect(sheet.teacherReview, item.id).toEqual(review);
      expect(review.skill).toBe(item.skillCode);
      expect(review.step).toBe(item.step);
      expect(['word', 'sentence', 'meaning']).toContain(review.strand);
      expect(['sound', 'bridge', 'builder', 'advanced']).toContain(review.level);
      routes.set(item.step + '/' + item.skillCode, review.lessonId);
    }
    expect(routes.size).toBeGreaterThanOrEqual(27);
    expect(new Set(routes.values()).size).toBeGreaterThanOrEqual(10);
    expect(engine.teacherReview(5, 'digraph_sh_ch')).toBeNull();
    expect(engine.teacherReview(4, 'digraph_sh_ch words')).toBeNull();
    expect(engine.teacherReview(4, 'digraph_sh_ch', 'inference').skill).toBeUndefined();
    expect(engine.teacherReview(4, '', '__proto__')).toBeNull();
    expect(engine.teacherReview(17, '', 'detail')).toBeNull();
  });
});

describe('Downloadable speech coverage', () => {
  const audio = require('../dev-tools/build_guided_reading_audio.cjs');

  it('ships every recording advertised for a step and matches the first spoken lesson to the curriculum', () => {
    const index = require('../packets_pathway_recordings.js');
    const scope = { window: {} };
    runInNewContext(read('packets_pathway_recordings.js'), scope);
    expect(scope.window.AlloPathwayRecordings).toEqual(index);
    expect(new Set(index).size).toBe(index.length);
    const one = builder.stepMedia(1);
    expect(index).toContain(one.practiceFile);
    for (let step = 1; step <= 16; step++) {
      const m = builder.stepMedia(step);
      if (!index.includes(m.practiceFile)) continue;
      for (const address of [m.checkFile, m.bookFile, m.pictureFile].filter(Boolean)) {
        expect(index).toContain(address);
      }
    }
    runInNewContext(read(one.practiceFile), scope);
    const clips = scope.window.AlloPathwayPracticeAudio[one.lesson];
    const needed = audio.practiceFiles().files.get(one.lesson);
    expect(Object.keys(clips).sort()).toEqual([...needed.keys()].sort());
    for (const id of needed.keys()) {
      expect(clips[id].startsWith('data:audio/mpeg;base64,')).toBe(true);
    }
  });

  it('covers both the whole-word and sound-by-sound paths for every rotating spelling', () => {
    const wm = require('../packets_pathway_word_models.js');
    const words = require('../word_sounds_wordlist_en.js');
    const groups = pictures.classifyWordlistByStep(words);
    const plan = audio.practiceFiles();
    const letterBank = JSON.parse(read('audio_bank/letters.json'));
    const required = new Set();
    const missed = new Set();
    const targets = new Set();
    const lesson = number => plan.files.get('lesson_' + String(number).padStart(2, '0'));
    function examine(row) {
      const it = bank.preparePracticeItem(row);
      targets.add(it.id);
      const direct = lesson(it.step);
      for (const ask of [it.prompt, it.microLesson.checkPrompt]) {
        for (const part of voice.question(ask)) if (part[0] === 'lines') required.add(voice.id(part));
      }
      const clips = voice.clips(it, true).concat(voice.prompt(it, 'micro_lesson'));
      for (const part of clips) {
        const id = voice.id(part);
        if (direct.has(id)) continue;
        if (part[0] === 'sounds' && sounds[part[1]] && lesson(1).has(id)) continue;
        if (part[0] === 'letters' && letterBank[part[1]] && lesson(1).has(id)) continue;
        const more = plan.files.get('support_' + String(voice.bucket(id)).padStart(3, '0'));
        if (!more || !more.has(id)) missed.add(id);
      }
    }
    const seen = new Set();
    for (let step = 3; step <= 8; step++) {
      const group = groups[step];
      // The live generator is bounded. Exercise every possible target in
      // manageable groups, reusing the end only for a short last group.
      for (let i = 0; i < group.length; i += 145) {
        const block = group.length - i < 8 ? group.slice(-8) : group.slice(i, i + 145);
        for (const row of pictures.generateFromWordlist(words, step, { seed: 'all', limit: 200, _cachedBuckets: { [step]: block } })) {
          seen.add(row.targetWord);
          if (step === 6 && wm.spelling[row.targetWord] && !wm.spelling[row.targetWord].endsWith('e:-')) {
            throw Error('Check the quiet letter in ' + row.targetWord);
          }
          examine(row);
        }
      }
    }
    const all = Object.values(groups).flat().map(r => r.word);
    expect(seen).toEqual(new Set(all));
    expect(groups[5].map(r => r.word)).not.toContain('cube');
    expect(groups[6].map(r => r.word)).toContain('cube');
    expect(wm.spelling.brave).toBe('b r a:ay v e:-');
    for (let n = 1; n <= 10; n++) {
      const file = 'packets_cat_pools/pool-' + String(n).padStart(2, '0') + '.json';
      const pool = JSON.parse(read(file));
      for (let step = 3; step <= 10; step++) {
        for (const row of gen.generateFromCatPool(pool, step, { seed: 'all' })) examine(row);
      }
    }
    expect(targets.size).toBe(all.length + 960);
    expect(missed).toEqual(new Set());
    expect([...required].filter(id => !plan.prompts.has(id))).toEqual([]);
    for (const step of Object.keys(groups)) {
      const [sample] = pictures.generateFromWordlist(words, step, { _cachedBuckets: groups, limit: 1 });
      expect(plan.prompts.has('lines:' + sample.guidedHint)).toBe(true);
    }
  }, 45000);

  it('keeps the target out of the first listen, then models the actual sentence in both forms', () => {
    const seen = new Set();
    const voices = new Set();
    let illustrated = 0;
    let featured = 0;
    for (const it of deep.FLUENCY_ITEMS) {
      const [review] = bank.matchedReviews(it.step, it.skillCode, [it]);
      expect(review.choices[review.answer], it.targetWord).toBe(it.targetWord);
      for (const row of [it, review]) {
        const example = voice.model(row);
        const prompt = voice.prompt(row);
        const hint = voice.hint(row);
        const completed = voice.line(row.stimulus.replace('___', row.targetWord));
        expect(example.sentence.toLowerCase(), row.id).toBe(completed.toLowerCase());
        expect(prompt.some(p => p[1].includes('blank')), row.id).toBe(true);
        expect(prompt).not.toContainEqual(['lines', example.sentence]);
        expect(hint[0]).toEqual(['lines', example.sentence]);
        expect(example.printedWord.slice(example.start, example.start + example.heart.length)).toBe(example.heart);
        expect(example.cue).not.toMatch(/\/[a-z]+\//i);
        expect(example.cue).not.toContain('___');
        if (example.sound) {
          expect(soundKeys(hint)).toEqual([example.sound]);
          expect(typeof sounds[example.sound]).toBe('string');
          featured++;
        } else expect(soundKeys(hint)).toHaveLength(0);
        if (example.picture) {
          expect(pictures.PICTURE_SPECS[example.picture]?.shapes.length).toBeGreaterThan(0);
          illustrated++;
        }
        seen.add(row.id);
        voices.add(example.sentence);
      }
    }
    expect(seen.size).toBe(160);
    expect(voices.size).toBe(seen.size);
    expect(illustrated).toBeGreaterThanOrEqual(100);
    expect(featured).toBeGreaterThanOrEqual(90);
  });

  it('lets readers hear the sentence and just the marked part without another answer', () => {
    const browser = new JSDOM('<main></main>');
    const host = browser.window.document.querySelector('main');
    const listen = [], picturesSeen = [];
    function show(name) {
      const item = deep.FLUENCY_ITEMS.find(row => row.targetWord === name);
      host.replaceChildren();
      builder.soundModelPanel(host, item, (node, key) => picturesSeen.push(key), parts => listen.push(parts), () => true);
      expect(host.querySelector('u').textContent).toBe(item.heartPart);
      return item;
    }
    const item = show('friend');
    const sentence = host.querySelector('[data-model-sentence]');
    const now = host.querySelector('[data-pw-listen="marked"]');
    expect(picturesSeen).toEqual(['friend']);
    expect(builder.soundTargets(host, voice.hint(item))).toEqual([sentence, null, now]);
    sentence.click();
    now.click();
    expect(listen).toEqual([[['lines', 'I play with my best friend.']], [['sounds', 'e']]]);
    show('island');
    expect(host.querySelector('[data-pw-listen="marked"]')).toBeNull();
    now.click();
    expect(listen.length).toBe(2);
    browser.window.close();
  });

  it('rejects a truncated clip and a damaged interior frame before sharing a pack', () => {
    const w = {};
    runInNewContext(read('packets_pathway_picture_audio.js'), { window: w });
    const clip = Buffer.from(Object.values(w.AlloPathwayPictureAudio.lines)[0].split(',')[1], 'base64');
    expect(() => audio.checkMp3(clip, 'Gemini', 'question')).not.toThrow();
    expect(() => audio.checkMp3(clip.subarray(0, clip.length - 1), 'Gemini', 'question')).toThrow(/Invalid MP3/);
    clip[144] = 0;
    expect(() => audio.checkMp3(clip, 'Gemini', 'question')).toThrow(/Invalid MP3/);
  });
});

describe('Sound-bank examples from the wider practice lists', () => {
  it('reconstructs each word, uses the single dictionary pronunciation, and never guesses a silent letter', () => {
    const data = require('../packets_pathway_word_models.js');
    const lexicon = require('../word_sounds_phonemes_en.js');
    const spellings = Object.entries(data.spelling);
    expect(spellings.length).toBeGreaterThan(2000);
    let valid = 0;
    for (const [word, map] of spellings) {
      const m = voice.model({ source: 'wordlist_bank', targetWord: word, step: 4, soundSpelling: map });
      const keys = soundKeys(voice.soundSequence(m));
      const candidates = lexicon.lookup(word);
      if (candidates.length === 1 && candidates[0].join(' ') === keys.join(' ') &&
          m.tiles.map(t => t.spelling).join('') === word && keys.every(k => sounds[k])) valid++;
      else throw Error('Recheck spelling or sound mapping for ' + word);
    }
    expect(valid).toBe(spellings.length);
    expect(data.spelling.bake).toMatch(/ e:-$/);
    expect(data.spelling.knock).toMatch(/^k:- n /);
    expect(data.spelling.this).toMatch(/^th:dh /);
    for (const w of ['with', 'that', 'can', 'aunt']) expect(data.spelling[w], w).toBeUndefined();
    const art = read('packets_pathway_word_pictures.svg');
    expect(art).not.toMatch(/<(?:script|image|style|foreignObject|a)\b|\son\w+=|\shref=|url\(/i);
    expect(art).toMatch(/Mulberry/);
    expect(art).toMatch(/OpenMoji/);
    expect(art).toMatch(/CC BY-SA 4.0/);
    const symbols = [...art.matchAll(/<symbol id="(p\d+)"/g)].map(m => m[1]);
    expect(new Set(symbols)).toEqual(new Set(Object.values(data.pictures)));
    expect(symbols.length).toBeGreaterThan(400);
    expect(Object.keys(data.pictures).length).toBeGreaterThan(500);
    expect(Object.keys(data.pictures).some(w => pictures.PICTURE_SPECS[w])).toBe(false);
  });

  it('keeps same-sounding spellings out of a listening choice and exposes a true letter team', () => {
    const words = require('../word_sounds_wordlist_en.js');
    const buckets = pictures.classifyWordlistByStep(words);
    const rows = pictures.generateFromWordlist(words, 4, { _cachedBuckets: buckets, limit: 200 });
    const digraph = bank.preparePracticeItem(rows.find(r => r.targetWord === 'thin'));
    expect(voice.model(digraph).tiles[0]).toEqual({ spelling: 'th', key: 'th' });
    expect(soundKeys(voice.hint(digraph))).toEqual(['th', 'i', 'n']);
    expect(digraph.microLesson.workedExamples[0].breakdown).toBe('th · i · n');
    expect(gen.splitGraphemes('buzz')).toEqual(['b', 'u', 'zz']);
    const examples = ['meat', 'meet', 'dear', 'deer', 'bear', 'bare', 'creak', 'creek'];
    const rows7 = buckets[7].filter(row => examples.includes(row.word));
    expect(rows7).toHaveLength(8);
    const tests = pictures.generateFromWordlist(words, 7, { _cachedBuckets: { 7: rows7 }, limit: 20 });
    expect(tests).toHaveLength(8);
    for (const test of tests) {
      const check = test.microLesson;
      const noPair = (word, options) => {
        const index = examples.indexOf(word);
        expect(options, word).not.toContain(examples[index ^ 1]);
      };
      noPair(test.targetWord, test.choices);
      noPair(check.checkAudioWord, check.checkChoices);
    }
  });
});
