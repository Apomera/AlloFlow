// The actual downloadable reading file, with no network or browser voice.
import { afterEach, describe, expect, it } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const builder = require('../packet_pathway_builder.js');
const reader = require('../packets_results_reader.js');
const active = [];
afterEach(() => { for (const w of active.splice(0)) w.close(); });
function recordings(groups = ['01_04']) {
  const window = {};
  for (const path of ['packets_pathway_picture_audio.js', ...groups.map(name => 'packets_pathway_book_audio/steps_' + name + '.js')]) {
    runInNewContext(readFileSync(path, 'utf8'), { window });
  }
  return { bookAudio: window.AlloPathwayBookAudio, pictureAudio: window.AlloPathwayPictureAudio, requireActivityAudio: true };
}
function open(currentStep, opts = {}, blockFirstPlay = false) {
  const html = builder.buildOfflineWindowHtml({ currentStep, learnerCode: 'Demo', ...opts });
  const played = [], saved = [], requests = [];
  const { window: w } = new JSDOM(html, {
    runScripts: 'dangerously',
    pretendToBeVisual: true,
    url: 'file:///practice.html',
    beforeParse(w) {
      w.fetch = (...args) => { requests.push(args); throw Error('Network disabled'); };
      w.Audio = class {
        constructor(src) { this.src = src; this.currentTime = 0; this.paused = true; }
        play() {
          played.push(this);
          if (blockFirstPlay && played.length === 1) return Promise.reject(new w.DOMException('Tap first', 'NotAllowedError'));
          this.paused = false;
          return Promise.resolve();
        }
        pause() { this.paused = true; }
      };
      w.Blob = class { constructor(parts) { this.text = parts.join(''); } };
      w.URL.createObjectURL = blob => { saved.push(blob.text); return 'blob:local'; };
      w.URL.revokeObjectURL = () => {};
      w.HTMLAnchorElement.prototype.click = () => {};
    }
  });
  active.push(w);
  const d = w.document;
  const one = s => d.querySelector(s);
  const all = s => Array.from(d.querySelectorAll(s));
  const click = s => one(s).click();
  const choose = n => click('[data-pw-choice="' + n + '"]');
  const step = n => all('#pw-map .pw-step').find(b => b.textContent.startsWith('Step ' + n + ' ')).click();
  const data = JSON.parse(one('#pw-data').textContent);
  return { w, d, one, all, click, choose, step, data, saved, played, requests };
}

describe('three-step reading file', () => {
  it('plays a rhyme and its choices in displayed order, with independent replay and optional print', () => {
    const window = {};
    for (const file of ['packets_pathway_picture_audio.js', 'packets_pathway_book_audio/lesson_01.js']) {
      runInNewContext(readFileSync(file, 'utf8'), { window });
    }
    const { w, one, all, choose, click, data, saved, played, requests, step } = open(1, {
      schoolMode: false, pictureAudio: window.AlloPathwayPictureAudio,
      practiceAudio: { 1: window.AlloPathwayPracticeAudio.lesson_01 },
    });
    expect(played[0].src === data.pictureAudio.lines[data.items[0].prompt]).toBe(true);
    expect(one('[data-model-word] strong').hidden).toBe(true);
    choose(data.items[0].answer);
    expect(played[0].paused).toBe(true);
    expect(all('.pw-listening-pair .pw-choice svg')).toHaveLength(0);
    expect(all('.pw-listening-pair [data-replay-choice]')).toHaveLength(4);
    choose(data.items[1].answer);
    choose(data.items[2].answer);
    const cake = data.items[3];
    expect(cake.prompt).toMatch(/rhymes with CAKE/);
    expect(one('#pw-stage h2').textContent).toBe('Which word rhymes?');
    expect(all('.pw-choice svg')).toHaveLength(4);
    expect(all('[data-pw-caption][hidden]')).toHaveLength(4);
    expect(played.at(-1).src === data.practiceAudio['lines:Which word rhymes with cake?']).toBe(true);
    for (const [index, word] of cake.choices.entries()) {
      played.at(-1).onended();
      expect(played.at(-1).src === data.practiceAudio['words:' + word]).toBe(true);
      expect(one('.pw-choice.is-speaking').dataset.pwChoice).toBe(String(index));
    }
    played.at(-1).onended();
    expect(one('.is-speaking')).toBeNull();
    click('[data-pw-words]');
    expect(one('#pw-stage h2').textContent).toBe(cake.prompt);
    expect(all('[data-pw-caption]:not([hidden])').map(n => n.textContent)).toEqual(cake.choices);
    click('[data-pw-words]');
    click('[data-replay-choice="2"]');
    expect(played.at(-1).src === data.practiceAudio['words:lake']).toBe(true);
    w.document.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(one('#pw-stop').hidden).toBe(true);
    expect(one('.is-speaking')).toBeNull();
    expect(played.at(-1).paused).toBe(true);
    click('[data-replay-choice="2"]');
    click('[data-pw-auto]');
    expect(played.at(-1).paused).toBe(true);
    const count = played.length;
    choose(cake.answer);
    expect(played).toHaveLength(count);
    expect(one('[data-pw-auto]').getAttribute('aria-pressed')).toBe('false');
    click('#pw-json');
    const results = JSON.parse(saved[0]).items;
    expect(results).toHaveLength(4);
    expect(results.slice(0, 3).every(r => !r.supports.listen_requested)).toBe(true);
    expect(results[3]).toMatchObject({ firstTry: true, responses: ['lake'], supports: { listen_requested: 1 } });
    expect(results[3].supports.clue_requested).toBeUndefined();
    step(3);
    expect(one('[data-pw-words]')).toBeNull();
    expect(one('.pw-top #pw-listen')).toBeTruthy();
    expect(requests).toEqual([]);
  });

  it('recovers from a browser requiring a tap, and provides words without a voice or recording', async () => {
    const window = {};
    runInNewContext(readFileSync('packets_pathway_picture_audio.js', 'utf8'), { window });
    const { one, click, played, data, choose, saved } = open(1, { pictureAudio: window.AlloPathwayPictureAudio }, true);
    await Promise.resolve();
    expect(one('#pw-audio-status').textContent).toContain('Press Listen');
    expect(one('.pw-listening-tools #pw-listen')).toBeTruthy();
    expect(one('[data-pw-caption]').hidden).toBe(true);
    click('#pw-listen');
    expect(played[1].src === data.pictureAudio.lines[data.items[0].prompt]).toBe(true);
    expect(one('#pw-audio-status').textContent).toBe('');
    expect(one('#pw-json').disabled).toBe(true);
    choose(data.items[0].answer);
    click('#pw-json');
    expect(JSON.parse(saved[0]).items[0].supports.listen_requested).toBeUndefined();
    const silent = open(1);
    expect(silent.one('#pw-audio-status').textContent).toMatch(/unavailable/);
    expect(silent.one('#pw-stage h2').textContent).toBe(silent.data.items[0].prompt);
    expect(silent.all('[data-pw-caption]:not([hidden])')).toHaveLength(4);
    expect(silent.requests).toEqual([]);
    const blend = open(2, { schoolMode: false });
    blend.choose(blend.data.items.find(item => item.step === 2).answer);
    expect(blend.one('#pw-stage h2').textContent).toMatch(/m · a · p/);
    expect(blend.one('#pw-audio-status').textContent).toMatch(/unavailable/);
  });

  it('keeps print for decoding, letter selection, and tasks beyond the early listening steps', () => {
    const items = builder.buildPayload({ currentStep: 1 }).items;
    const listens = id => builder.narration.listeningTask(items.find(it => it.id === id));
    expect(listens('s2_03')).toBeTruthy();
    expect(listens('s2_09')).toBe('');
    expect(listens('s1_09')).toBe('');
    expect(items.filter(it => it.step === 3).some(builder.narration.listeningTask)).toBe(false);
  });

  it('packs only the matching books, recordings, illustrations and choices, never a stale or remote take', () => {
    const opts = recordings(['01_04', '05_08']);
    const range = builder.buildPayload({ ...opts, currentStep: 4 });
    expect(Object.keys(range.books)).toEqual(['3', '4', '5']);
    const page = range.books[5].pages[0];
    const group = opts.bookAudio[5];
    expect(page.src === group.books[5][0].src).toBe(true);
    expect(Object.keys(range.pictureAudio.words)).toHaveLength(0);
    expect(Object.keys(range.illustrations)).not.toContain('cat');
    expect(Object.keys(range.bookWords)).toEqual([...new Set(Object.values(range.books).flatMap(book =>
      book.pages.flatMap(p => p.text.split(/\s+/).map(t => t.toLowerCase().replace(/[^a-z'-]/g, '')))))]);
    group.books[5][0].text += ' Wrong version.';
    expect(() => builder.buildPayload({ ...opts, currentStep: 4 })).toThrow(/incomplete/);
    opts.pictureAudio.words.cat = 'https://example.invalid/clip.mp3';
    expect(() => builder.buildOfflineWindowHtml({ ...opts, currentStep: 1 })).toThrow(/incomplete/);
    const light = builder.buildOfflineWindowHtml({ currentStep: 1 });
    expect(light).not.toMatch(/https?:\/\/|data:audio\/mpeg;base64,[A-Za-z0-9+/]{10}/);
  });

  it('provides each picture and each supported position equally, without changing the answer words', () => {
    const opts = recordings();
    expect(opts.pictureAudio).toMatchObject({ voice: 'gemini-3.8-flash-tts', speaker: 'Aoede' });
    const data = builder.buildPayload({ currentStep: 1, ...opts });
    const phonemes = require('../word_sounds_phonemes_en.js');
    const sound = (word, task) => {
      const codes = phonemes.lookup(word)[0];
      if (task === 'rhyme') return codes.slice(codes.findIndex(s => /^(?:a|e|i|o|u|ay|ee|ie|oa|oo|ar|or)$/.test(s))).join('.');
      return codes[task === 'middle' ? 1 : 0];
    };
    for (const step of [1, 2]) {
      const cards = data.items.filter(it => it.step === step && it.pictureChoices);
      expect(cards).toHaveLength(24);
      for (let start = 0; start < cards.length; start += 4) {
        const group = cards.slice(start, start + 4);
        expect(group.map(it => it.answer).sort()).toEqual([0, 1, 2, 3]);
        expect(group.map(it => it.guidedAnswer).sort()).toEqual([0, 0, 1, 1]);
      }
      for (const card of cards) {
        expect(card.pictureChoices[card.answer]).toBe(card.targetWord);
        expect(card.guidedPictureChoices[card.guidedAnswer]).toBe(card.targetWord);
        expect(card.microLesson.checkChoices[card.microLesson.checkAnswer]).not.toBe(card.targetWord);
        const c = card.listening, ml = card.microLesson;
        for (const [anchor, choices, index] of [
          [card.anchorWord, card.choices, card.answer],
          [card.anchorWord, card.guidedChoices, card.guidedAnswer],
          [ml.checkStimulus, ml.checkChoices, ml.checkAnswer],
        ]) {
          const model = sound(anchor, card.soundTask);
          expect(choices.filter(w => sound(w, card.soundTask) === model)).toEqual([choices[index]]);
        }
        for (const [other, parts] of Object.entries(c.compare)) {
          const keys = parts.filter(p => p[0] === 'sounds').map(p => p[1]);
          expect(keys).toEqual(card.soundTask === 'rhyme' ? [] : [sound(other, card.soundTask), card.phonemeKey]);
        }
        for (const plan of [c.check, c.example, c.transfer, c.model, ...Object.values(c.compare)]) {
          for (const [group, label] of plan) expect(data.pictureAudio[group][label]?.startsWith('data:audio/mpeg;base64,')).toBe(true);
        }
        for (const k of card.pictureChoices.concat(ml.checkChoices, card.anchorWord, ml.checkStimulus)) {
          expect(data.illustrations[k].shapes.length).toBeGreaterThan(0);
          expect(data.pictureAudio.words[k]).toMatch(/^data:audio\/mpeg;base64,/);
        }
      }
    }
  });

  it('keeps hearings, page turns and step changes separate from a learner response', async () => {
    const { w, one, all, click, step, data, saved, played, requests } = open(1, recordings());
    expect(all('[data-picture-word] svg').length).toBe(4);
    click('[data-replay-picture="cat"]');
    expect(played.at(-1).src === data.pictureAudio.words.cat).toBe(true);
    expect(one('#pw-json').disabled).toBe(true);
    const former = played.at(-1);
    click('[data-picture-word="bed"]');
    expect(all('[data-picture-word]').length).toBe(2);
    expect(former.paused).toBe(true);
    expect(all('[data-model-word]').map(b => b.dataset.modelWord)).toEqual(['bed', 'soap']);
    const media = data.pictureAudio;
    for (const clip of [media.lines['Listen to the first sound.'], media.words.bed, media.sounds.b,
      media.lines['Now listen for this sound.'], media.words.soap, media.sounds.s]) {
      expect(played.at(-1).src === clip).toBe(true);
      played.at(-1).onended();
    }
    expect(one('#pw-json').disabled).toBe(true);
    click('[data-pw-listen="phoneme"]');
    expect(played.at(-1).src === media.sounds.s).toBe(true);
    click('#pw-book');
    click('#pw-book-read-aloud');
    const take = played.at(-1);
    const ended = take.onended;
    expect(take.src === data.books[1].pages[0].src).toBe(true);
    expect(one('.pw-book-word.is-speaking').textContent).toBe('Sam');
    click('#pw-book-pause');
    expect(take.paused).toBe(true);
    click('#pw-book-pause');
    expect(take.paused).toBe(false);
    click('#pw-book-next');
    expect(take.paused).toBe(true);
    click('.pw-book-word');
    ended();
    expect(played.at(-1).src === data.bookWords.sam).toBe(true);
    expect(played.at(-1).paused).toBe(false);
    expect(one('#pw-json').disabled).toBe(true);
    click('#pw-book');
    expect(played.at(-1).paused).toBe(true);
    step(2);
    step(1);
    expect(all('[data-picture-word]').length).toBe(2);
    click('#pw-book');
    expect(one('.pw-reader .pw-meta').textContent).toContain('Page 2');
    click('#pw-book');
    click('[data-picture-word="cat"]');
    expect(one('.pw-pictures h2').textContent).toContain('sand');
    const old = one('[data-picture-word="sock"]');
    old.click();
    old.click();
    w.document.dispatchEvent(new w.KeyboardEvent('keydown', { key: '1', repeat: true, bubbles: true }));
    click('#pw-json');
    click('#pw-csv');
    const result = JSON.parse(saved[0]);
    expect(result.items).toHaveLength(1);
    expect(result.items[0]).toMatchObject({ responses: ['bed', 'cat', 'sock'], firstTry: false, correct: true,
      responsePhases: ['standard', 'guided', 'micro_lesson'], supports: { listen_requested: 1 } });
    for (const text of saved) {
      const session = (await reader.read(text)).sessions[0];
      expect(session.items[0]).toMatchObject({
        firstTry: false, correct: true, supports: 'listen_requested:1', responses: ['bed', 'cat', 'sock']
      });
    }
    expect(requests).toEqual([]);
  });

  it('lets a learner try again after intervening items without changing the original score or earning a second first try', async () => {
    const { one, choose, step, click, data, saved } = open(14);
    const items = data.items.filter(i => i.step === 14);
    const first = items[0];
    choose((first.answer + 1) % first.choices.length);
    step(15);
    step(14);
    expect(one('.pw-cue')).toBeTruthy();
    choose(first.guidedAnswer);
    choose(items[1].answer);
    choose(items[2].answer);
    expect(one('#pw-stage h2').textContent).toBe(first.prompt);
    expect(one('[data-pw-retry]')).toBeTruthy();
    choose(first.answer);
    click('#pw-json');
    click('#pw-csv');
    const result = JSON.parse(saved[0]);
    expect(result.score).toMatchObject({ total: 3, right: 3, value: 14 });
    expect(result.items.at(-1)).toMatchObject({ correct: true, practice: true, firstTry: false, scored: false });
    for (const text of saved) {
      const session = (await reader.read(text)).sessions[0];
      expect(session.items.map(it => !!it.practice)).toEqual([false, false, false, true]);
      expect(session.items.map(it => it.firstTry)).toEqual([false, true, true, false]);
    }
    // Only two of the three scored attempts were independent. Complete
    // the other six on new examples, then pass a previously unseen story.
    const seen = new Set(result.items.map(row => row.itemId));
    for (let n = 0; n < 6; n++) {
      const active = items.find(q => q.prompt === one('#pw-stage h2').textContent);
      expect(active).toBeTruthy();
      expect(seen.has(active.id)).toBe(false);
      seen.add(active.id);
      choose(active.answer);
      expect(one('.pw-celebration')).toBeNull();
    }
    expect(one('#pw-stage h2').textContent).toContain('Story Check');
    click('#pw-story');
    const cap = data.storyForms[14][0];
    for (const q of cap.questions) {
      if (q.kind === 'evidence_click') click('[data-evidence-sentence="' + q.evidenceIndex + '"]');
      else choose(q.answer);
    }
    expect(one('.pw-celebration')).toBeTruthy();
    expect(one('[data-pw-choice]')).toBeNull();
    click('.pw-celebration button');
    expect(one('#pw-stage h2').textContent).toBe(data.items.find(it => it.step === 15).prompt);
    click('#pw-json');
    const next = JSON.parse(saved[2]);
    expect(next.sessionId).not.toBe(result.sessionId);
    expect(next.items).toHaveLength(6 + cap.questions.length);
    expect(next.score.value).toBe(14);
    expect(next.pathwayEvidence.coverage.find(row => row.step === 14))
      .toMatchObject({ complete: true, count: 8, story: true });
  });
});
