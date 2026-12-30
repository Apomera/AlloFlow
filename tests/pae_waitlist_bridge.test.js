import { createHash, webcrypto } from 'node:crypto';
import { readFileSync, existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';

const require = createRequire(import.meta.url);
const { JSDOM } = require('jsdom');
const root = resolve(import.meta.dirname, '..');
const read = path => readFileSync(resolve(root, path), 'utf8');
const html = read('pae-study.html');
const course = JSON.parse(html.match(/id="lesson-data">(.+?)<\/script>/)[1]);
const model = require('../dev-tools/pae-study/bridge/learning.cjs')(course);
const makeVault = require('../dev-tools/pae-study/bridge/profiles.cjs');
const digest = (body, enc = 'hex') => createHash('sha256').update(body).digest(enc);
const day = '2026-12-29';
const sessions = [];
afterEach(() => {
  for (const win of sessions.splice(0)) win.close();
  vi.restoreAllMocks();
});
function start(goal = 'english', lang = 'en') {
  const p = model.fresh(lang);
  p.goal = goal;
  model.start(p);
  return p;
}
function launch(search = '', before) {
  let now = 0;
  const clips = [];
  const { window: win } = new JSDOM(html, {
    url: 'https://example.test/learning/pae-study.html' + search,
    runScripts: 'dangerously', pretendToBeVisual: true,
    beforeParse(w) {
      w.scrollTo = vi.fn();
      w.performance.now = () => now;
      w.Audio = class {
        constructor(src) { this.src = src; }
        play() { clips.push(this); return Promise.resolve(); }
        pause() {}
      };
      before?.(w);
    }
  });
  sessions.push(win);
  const find = selector => win.document.querySelector(selector);
  const button = action => find('[data-do="' + action + '"]');
  const click = async action => {
    expect(button(action), action).toBeTruthy();
    button(action).click();
    await new Promise(resolve => setImmediate(resolve));
  };
  const progress = () => JSON.parse(win.localStorage.getItem('alloflow.pae.bridge.v1.bus'))?.progress;
  return { win, clips, find, button, click, progress, tick: ms => { now += ms; } };
}

describe('PAE Waitlist Bridge public release', () => {
  it('keeps the entry small, portable and independent of the full library and all recording permissions', () => {
    expect(Buffer.byteLength(html)).toBeLessThan(325000);
    expect(html.includes("connect-src 'none'")).toBe(true);
    expect(html.includes("worker-src 'self'")).toBe(true);
    expect(/<script[^>]+src=|getUserMedia|SpeechRecognition|XMLHttpRequest|WebSocket|sendBeacon|document\.cookie|\bfetch\(|\beval\(|\bFunction\(/.test(html)).toBe(false);
    for (const [, body] of html.matchAll(/<(?:style|script)>([\s\S]*?)<\/(?:style|script)>/g)) {
      expect(html.includes("'sha256-" + digest(body, 'base64') + "'")).toBe(true);
    }
    const hub = read('test_prep_hub_module.js');
    for (const [key, file] of [['sha256', 'pae-study.html'], ['librarySha256', 'pae-library.html']]) {
      expect(hub.includes('"' + key + '":"' + digest(read(file)) + '"'), file).toBe(true);
    }
    const clips = Object.values(JSON.parse(read('pae_bridge_audio/manifest.json')).clips);
    expect(clips).toHaveLength(100);
    const replies = [...new Set(Object.values(course.sets).flatMap(s => s.options.filter(v => !v.startsWith('@'))))];
    expect(replies).toHaveLength(29);
    expect(Object.keys(course.answerClips).sort()).toEqual(replies.sort());
    const captions = JSON.parse(read('dev-tools/pae-study/bridge/answer-clips.json'));
    for (const reply of replies) {
      const clip = course.answerClips[reply];
      expect(captions[clip][0]).toBe(reply);
      expect(clips.find(entry => entry.file === clip + '.mp3')?.text).toBe(captions[clip][1]);
    }
    for (const entry of clips) {
      const file = 'pae_bridge_audio/' + entry.file;
      const bytes = readFileSync(resolve(root, file));
      expect(bytes.length).toBe(entry.bytes);
      expect(digest(bytes)).toBe(entry.sha256);
      for (const mirror of ['desktop/web-app/public', 'desktop/web-app/build', 'desktop/app-build']) {
        if (existsSync(resolve(root, mirror))) expect(digest(readFileSync(resolve(root, mirror, file))), file).toBe(entry.sha256);
      }
    }
  });

  it('ships the same controls and word meanings in all 16 locales and marks the four device-voice languages', () => {
    expect(course.languages.map(item => item.code)).toEqual(['en','pt','fr','ar','so','sw','es','ht','vi','zh','ln','rw','km','rn','ps','fa']);
    expect(course.languages.filter(item => item.dir === 'rtl').map(item => item.code)).toEqual(['ar','ps','fa']);
    expect(Object.keys(course.ui.en).length).toBeGreaterThanOrEqual(141);
    const cards = Object.values(course.cards).filter(c => c.meaning);
    expect(cards.length).toBeGreaterThanOrEqual(53);
    for (const { code, recorded, voiceNote, libraryNote } of course.languages) {
      expect(Object.keys(course.ui[code]).sort()).toEqual(Object.keys(course.ui.en).sort());
      expect(Object.values(course.ui[code]).every(text => typeof text === 'string' && text.trim())).toBe(true);
      if (code !== 'en') expect(cards.every(c => !!c.meaning[code]?.trim()), code).toBe(true);
      if (!recorded) expect(voiceNote && libraryNote, code).toBeTruthy();
    }
    expect(course.languages.filter(lang => lang.recorded)).toHaveLength(12);
  });

  it('matches each guided word, translation and spoken task to its recording transcript', () => {
    const index = new Map();
    for (const folder of ['pae_audio', 'pae_bridge_audio', 'pae_prelit_audio', 'pae_multilingual_audio']) {
      const { clips } = JSON.parse(read(folder + '/manifest.json'));
      for (const clip of Object.values(clips)) index.set(folder + '/' + clip.file, clip);
    }
    function check(file, text) {
      const clip = index.get(file);
      expect(clip, file).toBeDefined();
      if (clip.text !== undefined) expect(clip.text, file).toBe(text);
      else expect(clip.textSha256, file).toBe(digest(text));
    }
    for (const card of Object.values(course.cards)) {
      check(card.audio, card.example || card.en);
      if (card.letter) check(card.letter.audio, card.letter.text);
      if (!card.meaning) continue;
      for (const { code, recorded } of course.languages) {
        if (code === 'en' || !recorded) continue;
        const file = card.native.replace('@', code);
        check(file, card.meaning[code]);
        expect(index.get(file).lang, file).toBe(code);
      }
    }
    for (const set of Object.values(course.sets)) {
      if (set.audio) check(set.audio, set.prompt);
      if (set.questionAudio) check(set.questionAudio, set.question);
    }
    for (const row of Object.values(course.challenge).flat()) {
      if (row.audio) check(row.audio, row.passage || row.prompt);
    }
  });

  it('can restore every step and every answer in all goal, pace and duration combinations', () => {
    expect(model.goals).toEqual(['english', 'school', 'citizen', 'drive', 'health', 'job']);
    const visited = new Set();
    let steps = 0;
    for (const [goal, units] of Object.entries(course.byGoal)) {
      for (const id of units) for (const focus of ['normal', 'reading', 'conversation', 'sounds', 'support', 'challenge']) {
        for (const short of [false, true]) {
          let p = model.fresh('so');
          p.goal = goal;
          p.short = short;
          model.path(p).chosen = id;
          model.start(p).focus = focus;
          visited.add(id);
          let done = false;
          while (!done) {
            p = model.restore(p);
            const lesson = model.lesson(p);
            const kind = model.activities(lesson, short)[lesson.step];
            const q = model.question(lesson, kind);
            if (!course.ui.so[q.instruction]) throw Error('Missing instruction for ' + id);
            if (kind === 'reply' && !(q.card || q.audio)) throw Error('Unrecorded prompt in ' + id);
            if (q.choices) {
              if (new Set(q.choices).size !== q.choices.length || !q.choices[q.answer]) throw Error('Ambiguous ' + id);
              if (model.advance(p,day)) throw Error('Skipped answer for ' + id);
              if (!model.answer(p,q.answer,day)) throw Error('Unanswerable ' + id);
              p = model.restore(p);
              if (model.answer(p,q.answer,day)) throw Error('Duplicate answer for ' + id);
            }
            done = model.advance(p,day);
            if (++steps > 8000) throw Error('Lesson did not terminate');
          }
          const restored = model.restore(p);
          if (restored.evidence.length !== 1 || restored.evidence[0].id !== id ||
              model.summary(restored).completed !== restored.evidence[0].steps) throw Error('Missing evidence for ' + id);
        }
      }
    }
    expect(visited.size).toBe(Object.keys(course.sets).length);
    expect(steps).toBeGreaterThan(2000);
  });

  it('changes practice from observed attempts without assigning placement or adding artificial minutes', () => {
    expect(model.recommend({ letter: '100' })).toBe('sounds');
    expect(model.recommend({ word: '010', picture: '111' })).toBe('reading');
    expect(model.recommend({ reply: '00', word: '11' })).toBe('conversation');
    expect(model.recommend({ picture: '00' })).toBe('support');
    expect(model.recommend({ picture: '11', reply: '11' })).toBe('normal');
    expect(model.recommend({ picture: '11', reply: '11', letter: '11', word: '11' })).toBe('challenge');
    const p = start();
    model.advance(p,day);
    const l = model.lesson(p);
    const q = model.question(l,'picture');
    model.answer(p,(q.answer + 1) % q.choices.length,day);
    expect(l.hint).toBe(false);
    model.answer(p,(q.answer + 1) % q.choices.length,day);
    expect(l.hint).toBe(true);
    expect(model.answer(p,q.answer,day)).toBe(true);
    expect(l.first).toBe(0);
    expect(model.path(p).history.picture).toBe('0');
    expect(model.summary(p).time).toBe(0);
    expect(model.summary(p).lessons).toBe(0);
    expect(JSON.stringify(p)).not.toMatch(/placement|credit|efl|attendance|proxy|WIOA/i);
  });

  it('keeps short and regular lessons separate, varies harder questions on return, and ignores long idle gaps', () => {
    const p = start();
    model.advance(p, day);
    p.short = true;
    expect(model.start(p).step).toBe(0);
    p.short = false;
    expect(model.start(p).step).toBe(1);
    model.practice(p, 1000, day);
    model.practice(p, 12 * 3600000, day);
    expect(model.summary(p).time).toBe(1000);
    const track = model.path(p);
    track.focus = 'challenge';
    const questions = [1, 1 + course.byGoal.english.length].map(n => {
      track.number = n;
      track.full = null;
      return model.question(model.start(p), 'check').text;
    });
    expect(new Set(questions).size).toBe(2);
    expect(course.cards.trip.en).not.toContain('Casco Street');
  });
});

describe('Practice across days, topics and devices', () => {
  it('offers one supported regular lesson after a hard question without trapping a reader at the easier pace', () => {
    let p = start();
    const track = model.path(p);
    track.history = { picture: '11', letter: '11', word: '11', reply: '11', check: '0' };
    model.select(p, 'route');
    expect(model.start(p, day).focus).toBe('challenge');
    const finish = date => {
      while (model.lesson(p)) {
        const l = model.lesson(p);
        const kind = model.activities(l, p.short)[l.step];
        const q = model.question(l, kind);
        if (kind === 'check') l.hint = true;
        if (q.choices) model.answer(p, q.answer, date);
        model.advance(p, date);
      }
      p = model.restore(p);
    };
    finish(day);
    expect(model.path(p).guidedRetry).toBe(true);
    p.short = true;
    model.start(p, '2026-12-30');
    finish('2026-12-30');
    expect(model.path(p).guidedRetry).toBe(true);
    p.short = false;
    expect(model.start(p, '2026-12-30')).toMatchObject({ focus: 'support', revisit: null });
    finish('2026-12-30');
    expect(model.path(p).guidedRetry).toBe(false);
    expect(model.start(p, '2026-12-30')).toMatchObject({ focus: 'challenge', revisit: { kind: 'check', id: 'route' } });
  });

  it('revisits a missed skill once in a regular lesson, then retires it after two later independent answers', () => {
    let p = start();
    const finish = (date, miss = false) => {
      while (model.lesson(p)) {
        p = model.restore(p);
        const row = model.lesson(p);
        const kind = model.activities(row, p.short)[row.step];
        const q = model.question(row, kind);
        if (q.choices) {
          if (miss && kind === 'picture') model.answer(p, (q.answer + 1) % q.choices.length, date);
          expect(model.answer(p, q.answer, date)).toBe(true);
        }
        model.advance(p, date);
      }
    };
    finish(day, true);
    expect(model.path(p).practiceAgain).toEqual([{ id: 'hello', kind: 'picture', seed: 0, due: '2026-12-30', once: false }]);
    expect(model.start(p, day).revisit).toBeNull();
    finish(day);
    p.short = true;
    const ride = model.start(p, '2026-12-30');
    expect(ride.revisit).toBeNull();
    expect(model.activities(ride, true)).toHaveLength(3);
    finish('2026-12-30');
    p.short = false;
    const row = model.start(p, '2026-12-30');
    expect(model.activities(row, false).filter(k => k === 'revisit')).toHaveLength(1);
    expect(model.question(row, 'revisit').listen).toBe(course.sets.hello.word);
    finish('2026-12-30');
    expect(p.evidence.at(-1).revisited).toBe('hello');
    expect(model.path(p).practiceAgain[0]).toMatchObject({ once: true, due: '2027-01-02' });
    expect(model.start(p, '2027-01-01').revisit).toBeNull();
    finish('2027-01-01');
    expect(model.start(p, '2027-01-02').revisit.id).toBe('hello');
    finish('2027-01-02');
    expect(model.path(p).practiceAgain).toEqual([]);
    expect(model.summary(p)).toMatchObject({ lessons: 6, days: 4, time: 0 });
  });

  it('keeps a different question from the same topic due and rejects invalid saved activities', () => {
    const p = start();
    const track = model.path(p);
    const pending = { id: 'route', kind: 'check', seed: 1, once: true, due: day };
    track.practiceAgain.push(pending);
    model.select(p, 'route');
    track.focus = 'challenge';
    const row = model.start(p, day);
    expect(course.challenge[course.sets.route.extra].length).toBeGreaterThan(1);
    expect(row.seed).toBe(0);
    row.step = model.activities(row, false).indexOf('check');
    const q = model.question(row, 'check');
    expect(model.answer(p, q.answer, day)).toBe(true);
    expect(track.practiceAgain).toEqual([pending]);
    track.full = null;
    expect(model.restore(p).paths.english.paused.full.hello.step).toBe(0);
    track.practiceAgain[0].id = 'shift';
    expect(() => model.restore(p)).toThrow();
    delete track.practiceAgain;
    track.paused.full.route = track.paused.full.hello;
    expect(() => model.restore(p)).toThrow();
    delete track.paused;
    delete p.slow;
    const restored = model.restore(p);
    expect(restored.slow).toBe(false);
    expect(model.path(restored)).toMatchObject({ paused: { full: {}, quick: {} }, practiceAgain: [] });
  });

  it('shows a transcript without giving away a choice, remembers speed, and can resume after a detour', async () => {
    const { click, clips, find, progress, button } = launch('?lang=en');
    await click('goal:english');
    await click('speed');
    expect(clips.at(-1).playbackRate).toBe(0.75);
    expect(clips.at(-1).preservesPitch).toBe(true);
    expect(button('speed').textContent).toBe(course.ui.en.normalSpeed);
    expect(button('speed').hasAttribute('aria-pressed')).toBe(false);
    await click('next');
    expect(find('#caption').hidden).toBe(true);
    await click('reveal');
    expect(find('#caption').hidden).toBe(false);
    expect(find('.right-answer')).toBeNull();
    expect(model.lesson(progress())).toMatchObject({ caption: true, hint: false, tries: 0 });
    const select = async id => { await click('menu'); await click('focus'); await click('unit:' + id); };
    await select('route');
    await click('next');
    const restored = model.restore(progress());
    expect(restored.slow).toBe(true);
    expect(model.path(restored).paused.full.hello).toMatchObject({ step: 1, caption: true });
    await select('hello');
    expect(find('#caption').hidden).toBe(false);
    expect(model.lesson(progress()).step).toBe(1);
    await click('answer:' + model.question(model.lesson(progress()), 'picture').answer);
    expect(model.lesson(progress()).first).toBe(1);
    await click('next');
    const letters = model.question(model.lesson(progress()), 'letter').choices;
    for (const [i, choice] of letters.entries()) {
      await click('play:option-' + i);
      const card = Object.values(course.cards).find(c => c.letter && c.en[0].toUpperCase() === choice);
      expect(clips.at(-1).src).toBe('./' + card.letter.audio);
    }
    await click('speed');
    expect(clips.at(-1).playbackRate).toBe(1);
    expect(button('speed').textContent).toBe(course.ui.en.slow);
    await click('length');
    expect(model.lesson(progress()).step).toBe(0);
    await click('length');
    expect(model.lesson(progress()).step).toBe(2);
    expect(model.summary(progress()).lessons).toBe(0);
  });

  it('matches the spoken choice to the bus or clock even after shuffling on an RTL screen', async () => {
    const { click, progress, win, clips } = launch('?lang=ar');
    await click('goal:english');
    await click('length');
    for (const id of ['route', 'visit']) {
      await click('menu');
      await click('focus');
      await click('unit:' + id);
      await click('next');
      await click('answer:' + model.question(model.lesson(progress()), 'picture').answer);
      await click('next');
      const q = model.question(model.lesson(progress()), 'reply');
      const choices = win.document.querySelectorAll('.scenes .answer');
      expect(choices).toHaveLength(3);
      for (const [i, choice] of q.choices.entries()) {
        const svg = choices[i].querySelector('svg.art');
        expect(svg.getAttribute('dir')).toBe('ltr');
        if (id === 'route') expect(svg.textContent).toBe(choice.slice(4));
        else expect(svg.querySelectorAll('[transform]')).toHaveLength(12);
        await click('play:option-' + i);
        expect(clips.at(-1).src).toBe('./pae_bridge_audio/' + course.answerClips[choice] + '.mp3');
      }
    }
    expect(model.summary(progress()).lessons).toBe(0);
  });
});

describe('Offline sound and language switching', () => {
  it('checks its own language when another tab changes a pack and invalidates pre-removal replies', async () => {
    const sent = [];
    let receive;
    const worker = { scriptURL: 'https://example.test/learning/pae-offline-sw.js', postMessage: msg => sent.push(msg) };
    let registration = { scope: 'https://example.test/learning/pae-', active: worker };
    const serviceWorker = {
      addEventListener: (type, handler) => { if (type === 'message') receive = handler; },
      getRegistration: async () => registration, register: vi.fn()
    };
    const { click, find, win } = launch('?lang=pt', w => {
      Object.defineProperty(w, 'isSecureContext', { value: true });
      Object.defineProperty(w.navigator, 'serviceWorker', { value: serviceWorker });
    });
    await click('offline');
    const status = requestId => receive({ source: worker, data: { type: 'PAE_OFFLINE_STATUS', lang: 'pt',
      ready: true, libraryReady: true, available: ['pt'], present: true, requestId } });
    await receive({ source: worker, data: { type: 'PAE_OFFLINE_CHANGED' } });
    const check = sent.at(-1);
    expect(check).toMatchObject({ type: 'CHECK_PAE_OFFLINE', homeLang: 'pt', verify: false });
    await status(check.requestId);
    expect(find('#audio-check').hidden).toBe(false);
    await receive({ source: worker, data: { type: 'PAE_OFFLINE_CLEARED' } });
    await status(check.requestId);
    expect(find('#progress-text').textContent).toBe(course.ui.pt.removed);
    for (const item of ['audio-check', 'guided-badge', 'library-badge', 'saved-languages', 'saved-return']) {
      expect(find('#' + item).hidden, item).toBe(true);
    }
    await receive({ source: worker, data: { type: 'PAE_OFFLINE_CHANGED' } });
    await status(sent.at(-1).requestId);
    expect(find('#guided-badge').hidden).toBe(false);
    registration = null;
    win.document.dispatchEvent(new win.Event('visibilitychange'));
    await new Promise(resolve => setImmediate(resolve));
    expect(find('#guided-badge').hidden).toBe(true);
    expect(find('#library-badge').hidden).toBe(true);
    expect(find('#guided-save').hidden).toBe(false);
    expect(serviceWorker.register).not.toHaveBeenCalled();
    expect(win.localStorage.length).toBe(0);
  });

  it('requests fresh status after changing languages during verification and ignores a late answer', async () => {
    const sent = [];
    let receive;
    const worker = { scriptURL: 'https://example.test/learning/pae-offline-sw.js', postMessage: msg => sent.push(msg) };
    const serviceWorker = {
      addEventListener: (_, callback) => { receive = callback; },
      getRegistration: async () => ({ scope: 'https://example.test/learning/pae-', active: worker })
    };
    const status = (lang, verify = false) => receive({ source: worker,
      data: { type: 'PAE_OFFLINE_STATUS', lang, verify, ready: true, present: true, libraryReady: true } });
    const { click, find, win } = launch('?lang=en', w => {
      Object.defineProperty(w, 'isSecureContext', { value: true });
      Object.defineProperty(w.navigator, 'serviceWorker', { value: serviceWorker });
    });
    await click('goal:english');
    await click('offline');
    await status('en');
    await click('verify');
    expect(sent.at(-1)).toMatchObject({ homeLang: 'en', verify: true });
    await click('menu');
    await click('language');
    await click('language:ar');
    await click('offline');
    expect(find('#progress-text').textContent).toBe(course.ui.ar.checking);
    await status('en', true);
    expect(sent.at(-1)).toMatchObject({ homeLang: 'ar', verify: false });
    expect(find('#audio-check').hidden).toBe(true);
    await status('ar');
    await status('en');
    expect(find('#progress-text').textContent).toBe(course.ui.ar.ready);
    expect(find('#audio-check').hidden).toBe(false);
    await click('audio-test');
    expect(find('#audio-check-result').textContent).toBe(course.ui.ar.audioTips);
    expect(win.document.querySelector('#audio-reply').hidden).toBe(true);
  });

  it('lets an offline guest return to the current question after a library detour without saving to disk', async () => {
    const { click, find, win } = launch('?shared=1&lang=so', w => {
      Object.defineProperty(w.navigator, 'onLine', { value: false });
    });
    await click('guest');
    await click('goal:english');
    await click('next');
    await click('reveal');
    find('a.library').click();
    expect(win.document.body.dataset.screen).toBe('offline');
    expect(find('#library-notice').hidden).toBe(false);
    expect(find('#library-notice').textContent).toContain(course.ui.so.libraryOffline);
    await click('back');
    expect(win.document.body.dataset.screen).toBe('learn');
    expect(find('#caption').hidden).toBe(false);
    expect(win.localStorage.length).toBe(1);
    expect(win.localStorage.key(0)).toBe('alloflow.pae.bridge.v1.shared');
  });

  it('decodes the verified saved bytes if a media element rejects blobs, and refuses altered audio without URL or speech fallback', async () => {
    const file = 'pae_bridge_audio/intro.mp3';
    const bytes = readFileSync(resolve(root, file));
    const catalog = { version: 'a'.repeat(20), files: { [file]: digest(bytes, 'base64') } };
    const sounds = [], nodes = [];
    let broken = false, receive;
    const controller = { scriptURL: 'https://example.test/learning/pae-offline-sw.js' };
    const { click, find, win } = launch('?lang=en', w => {
      Object.defineProperty(w, 'isSecureContext', { value: true });
      Object.defineProperty(w, 'crypto', { value: webcrypto });
      Object.defineProperty(w.navigator, 'serviceWorker', { value: {
        controller, addEventListener: (_, fn) => { receive = fn; }, getRegistration: async () => null
      } });
      w.caches = { match: async (url, opts) => opts.cacheName.endsWith('catalog') ?
        { json: async () => catalog } : new Response(broken ? bytes.subarray(1) : bytes) };
      w.Blob = Blob;
      w.URL.createObjectURL = () => 'blob:checked';
      w.URL.revokeObjectURL = vi.fn();
      w.Audio = class {
        play() { sounds.push(this.src); return Promise.reject(new w.DOMException('MP3 blob', 'NotSupportedError')); }
        pause() {}
      };
      w.AudioContext = class {
        state = 'running';
        async decodeAudioData(data) {
          if (digest(Buffer.from(data)) !== digest(bytes)) throw Error('unexpected bytes');
          return { duration: 1 };
        }
        async close() {}
        createBufferSource() {
          const node = { start: vi.fn(), stop: vi.fn(), disconnect: vi.fn(), connect: vi.fn(), playbackRate: {} };
          nodes.push(node);
          return node;
        }
      };
      w.speechSynthesis = { getVoices: () => [{ localService: true, lang: 'en-US' }], speak: vi.fn() };
      w.SpeechSynthesisUtterance = class {};
    });
    await click('offline');
    await receive({ source: controller, data: { type: 'PAE_OFFLINE_STATUS', lang: 'en', ready: true, present: true } });
    await click('audio-test');
    await vi.waitFor(() => expect(nodes).toHaveLength(1));
    expect(nodes[0].start).toHaveBeenCalledOnce();
    expect(find('#audio-reply').hidden).toBe(true);
    nodes[0].onended();
    expect(find('#audio-reply').hidden).toBe(false);
    await click('silent');
    expect(find('#audio-check-result').textContent).toBe(course.ui.en.audioTips);
    await click('audio-test');
    await vi.waitFor(() => expect(nodes).toHaveLength(2));
    await click('back');
    expect(nodes[1].stop).toHaveBeenCalledOnce();
    expect(nodes[1].onended).toBeNull();
    await click('offline');
    broken = true;
    await click('audio-test');
    await vi.waitFor(() => expect(find('#audio-check-result').textContent).toBe(course.ui.en.audioTips));
    expect(sounds).toEqual(['blob:checked', 'blob:checked']);
    expect(win.speechSynthesis.speak).not.toHaveBeenCalled();
    expect(win.URL.revokeObjectURL).toHaveBeenCalledTimes(2);
  });
});

describe('Guided visits and private learning records', () => {
  it('starts on a language choice, narrates the six goals, and saves only after goal selection', async () => {
    const { win, clips, click, button, progress, find } = launch();
    expect(win.localStorage.length).toBe(0);
    expect(win.document.body.dataset.screen).toBe('language');
    await click('language:en');
    await click('listen');
    expect(clips.at(-1).src).toContain('goal.mp3');
    for (const goal of model.goals) {
      clips.at(-1).onended();
      expect(clips.at(-1).src).toBe('./pae_bridge_audio/' + goal + '.mp3');
      expect(button('goal:' + goal).classList.contains('playing')).toBe(true);
    }
    await click('listen');
    expect(find('.playing')).toBeNull();
    await click('help');
    expect(clips.at(-1).src).toContain('helptext.mp3');
    expect(win.localStorage.length).toBe(0);
    await click('goal:english');
    expect(win.document.body.dataset.screen).toBe('learn');
    expect(progress().goal).toBe('english');
    expect(clips.at(-1).src).toContain('/en/pb-pol-09.mp3');
    await click('next');
    expect(model.lesson(progress()).step).toBe(1);
    const q = model.question(model.lesson(progress()), 'picture');
    await click('answer:' + q.answer);
    expect(model.lesson(progress()).answered).toBe(true);
    expect(find('.prompt-title h1').textContent).toBe(course.ui.en.good);
    expect(button('listen').getAttribute('aria-label')).toContain(course.ui.en.good);
    await click('people');
    expect(win.localStorage.getItem('alloflow.pae.bridge.v1.last')).toBeNull();
    expect(win.localStorage.getItem('alloflow.pae.bridge.v1.shared')).toBe('1');
  });

  it('supports quiet RTL practice without requests for audio or speech and remembers independent goals', async () => {
    const { win, clips, click, progress } = launch('?lang=ar');
    expect(win.document.documentElement.dir).toBe('rtl');
    await click('quiet');
    await click('goal:english');
    await click('next');
    await click('listen');
    await click('menu');
    await click('goal-edit');
    await click('goal:job');
    const p = progress();
    expect(p.quiet).toBe(true);
    expect(p.paths.english.full.step).toBe(1);
    expect(p.paths.job.full.step).toBe(0);
    expect(clips).toEqual([]);
    await click('menu');
    await click('language');
    await click('language:so');
    expect(win.location.search).toBe('');
    expect(progress().lang).toBe('so');
  });

  it('can return an empty personal phone to normal use but never offers auto-open from a shared Lab link', async () => {
    const device = launch();
    await device.click('people');
    await device.click('personal');
    await device.click('language:en');
    await device.click('goal:school');
    expect(device.win.localStorage.getItem('alloflow.pae.bridge.v1.last')).toBe('bus');
    const shared = launch('?shared=1');
    expect(shared.button('personal')).toBeNull();
  });

  it('only uses matching local voices and provides a native-language text fallback when unavailable', async () => {
    const speak = vi.fn();
    const { click, clips, find } = launch('', w => {
      w.speechSynthesis = { getVoices: () => [{lang:'fa-IR',localService:false},{lang:'rn',localService:true}], speak, cancel: vi.fn() };
      w.SpeechSynthesisUtterance = class { constructor(text) { this.text = text; } };
    });
    await click('play:preview-fa');
    expect(speak).not.toHaveBeenCalled();
    expect(clips).toEqual([]);
    expect(find('#message').textContent).toContain(course.cards['pol-09'].meaning.fa);
    expect(find('#message').lang).toBe('fa');
    expect(find('#message').dir).toBe('rtl');
    await click('play:preview-rn');
    expect(find('#message').hidden).toBe(true);
    expect(speak.mock.calls[0][0].lang).toBe('rn');
    await click('play:preview-ar');
    expect(clips.at(-1).src).toBe('./pae_multilingual_audio/ar/pb-pol-09.mp3');
  });

  it('places missing-voice and quiet-mode preview notices inline without obscuring language choices or writing storage', async () => {
    const { win, click, find, button, clips, progress } = launch('?shared=1&lang=fr');
    const storage = JSON.stringify(win.localStorage);
    await click('language');
    const note = find('#message');
    for (const code of ['km', 'rn', 'ps', 'fa']) {
      const preview = button('play:preview-' + code);
      await click('play:preview-' + code);
      expect(note.hidden).toBe(false);
      expect(note.lang).toBe(code);
      expect(note.textContent).toContain(course.cards['pol-09'].meaning[code]);
      expect(note.previousElementSibling).toBe(preview.closest('.language-tile'));
      expect([...win.document.querySelectorAll('[aria-describedby="message"]')]).toEqual([preview]);
    }
    await click('play:preview-ar');
    expect(note.hidden).toBe(true);
    expect(find('[aria-describedby="message"]')).toBeNull();
    expect(clips).toHaveLength(1);
    await click('back');
    await click('quiet');
    await click('language');
    await click('play:preview-so');
    expect(note.lang).toBe('fr');
    expect(note.textContent).toBe(course.ui.fr.quietText);
    expect(note.previousElementSibling).toBe(button('play:preview-so').closest('.language-tile'));
    expect(clips).toHaveLength(1);
    await click('listen');
    expect(note).toBe(find('.language-grid').firstElementChild);
    expect(button('play:preview-so').hasAttribute('aria-describedby')).toBe(false);
    expect(button('listen').getAttribute('aria-describedby')).toBe('message');
    expect(clips).toHaveLength(1);
    await click('language:so');
    expect(win.document.documentElement.lang).toBe('so');
    expect(find('#message')).toBe(note);
    expect(note.hidden).toBe(true);
    expect(note.textContent).toBe('');
    expect(find('[aria-describedby="message"]')).toBeNull();
    expect(JSON.stringify(win.localStorage)).toBe(storage);
    expect(progress()).toBeUndefined();
  });

  it('announces English captions in English, then switches back to the language of the feedback', async () => {
    const { click, find, progress } = launch();
    await click('language:ar');
    await click('goal:english');
    await click('next');
    await click('reveal');
    const status = find('#announcer');
    expect(status.textContent).toBe(find('#caption').textContent);
    expect(status.lang).toBe('en');
    expect(status.dir).toBe('ltr');
    const question = model.question(progress().paths.english.full, 'picture');
    await click('answer:' + question.answer);
    expect(status.textContent).toBe(course.ui.ar.good);
    expect(status.lang).toBe('ar');
    expect(status.dir).toBe('rtl');
  });

  it('celebrates real thresholds, never counts an inactive tab, and keeps teacher evidence distinct from attendance', async () => {
    const p = start();
    p.days[day] = 600 * 60000 - 5000;
    const { win, tick, click, find, progress } = launch('', w => {
      const prefix = 'alloflow.pae.bridge.v1.';
      w.localStorage.setItem(prefix + 'last','bus');
      w.localStorage.setItem(prefix + 'bus',JSON.stringify({format:'pae-practice-v1',type:'local',progress:p}));
    });
    await new Promise(resolve => setImmediate(resolve));
    await click('continue');
    tick(2000);
    win.dispatchEvent(new win.Event('blur'));
    tick(1800000);
    win.dispatchEvent(new win.Event('focus'));
    tick(3000);
    await click('next');
    expect(model.summary(progress()).time).toBe(600 * 60000);
    for (let i = 0; win.document.body.dataset.screen === 'learn' && i < 12; i++) {
      const l = model.lesson(progress());
      const q = model.question(l,model.activities(l,false)[l.step]);
      if (q.choices) await click('answer:' + q.answer);
      await click('next');
    }
    expect(find('.badge').textContent).toContain('10 hr');
    await click('record');
    expect([...win.document.querySelectorAll('.met')].map(el=>el.textContent)).toMatchObject([
      expect.stringContaining('30 min'),expect.stringContaining('1 hr'),expect.stringContaining('3 hr'),expect.stringContaining('10 hr')
    ]);
    expect(find('#receipt').textContent).toContain(course.ui.en.personal);
    expect(find('#receipt').textContent).not.toMatch(/WIOA|MaineSTARS|proxy hours|Measurable Skill Gain/i);
    await click('review');
    expect(find('#receipt').textContent).toContain(course.ui.en.review);
    expect(find('.evidence').textContent).toContain('Nice to meet you.');
    expect(find('#receipt').textContent).toContain(course.ui.en.evidence);
  });

  it('lets a visitor change the picker language and begin quietly without opening someone else’s record', async () => {
    const slot = 'alloflow.pae.bridge.v1.bus';
    const person = JSON.stringify({format:'pae-practice-v1', type:'local', progress:start('job', 'so')});
    const { win, button, click, clips } = launch('?shared=1&lang=fr', w => w.localStorage.setItem(slot, person));
    const screen = () => win.document.body.dataset.screen;
    const url = win.location.href;
    expect(button('person:bus')).toBeNull();
    await click('language');
    await click('back');
    expect(screen()).toBe('people');
    await click('language');
    expect(button('play:preview-ar')).toBeTruthy();
    await click('language:ar');
    expect(screen()).toBe('people');
    expect(win.document.documentElement.dir).toBe('rtl');
    expect(button('guest').textContent).toContain(course.ui.ar.guest);
    expect(button('person:bus')).toBeNull();
    expect(win.location.href).toBe(url);
    await click('quiet');
    await click('guest');
    expect(screen()).toBe('goal');
    expect(button('quiet').getAttribute('aria-pressed')).toBe('true');
    await click('goal:english');
    expect(screen()).toBe('learn');
    expect(clips).toHaveLength(0);
    await click('people');
    await click('confirmed');
    expect(screen()).toBe('people');
    expect(win.document.documentElement.lang).toBe('fr');
    expect(win.document.documentElement.dir).toBe('ltr');
    expect(button('quiet').getAttribute('aria-pressed')).toBe('false');
    expect(win.localStorage.getItem(slot)).toBe(person);
    expect(win.localStorage.length).toBe(2);
  });

  it('uses the selected language once for a new profile and restores its own language after a later unlock', async () => {
    const { win, button, click, find, clips } = launch('?shared=1', w => {
      Object.defineProperty(w, 'crypto', { value: webcrypto });
      Object.assign(w, { TextEncoder, TextDecoder });
    });
    const screen = () => win.document.body.dataset.screen;
    const saved = () => win.localStorage.getItem('alloflow.pae.bridge.v1.bus');
    await click('language');
    await click('language:so');
    await click('new');
    expect(screen()).toBe('pin');
    expect(find('h1').textContent).toBe(course.ui.so.tryCode);
    find('#code').value = find('#repeat-code').value = '540216';
    await click('submit-code');
    await vi.waitFor(() => expect(screen()).toBe('goal'), {timeout:8000});
    await click('goal:english');
    await vi.waitFor(() => expect(saved()).toBeTruthy(), {timeout:8000});
    await click('people');
    await vi.waitFor(() => expect(button('person:bus')?.disabled).toBe(false), {timeout:8000});
    expect(win.document.documentElement.lang).toBe('en');
    const encrypted = saved();
    await click('language');
    await click('language:fa');
    await click('quiet');
    await click('person:bus');
    expect(find('h1').textContent).toBe(course.ui.fa.code);
    find('#code').value = '۵۴۰۲۱۶';
    await click('submit-code');
    await vi.waitFor(() => expect(screen()).toBe('home'), {timeout:8000});
    expect(win.document.documentElement.lang).toBe('so');
    expect(saved()).toBe(encrypted);
    expect(button('quiet').getAttribute('aria-pressed')).toBe('true');
    const count = clips.length;
    await click('continue');
    expect(clips).toHaveLength(count);
    win.dispatchEvent(new win.Event('pagehide'));
    expect(screen()).toBe('people');
    expect(win.document.documentElement.lang).toBe('en');
    expect(find('.answer')).toBeNull();
    await vi.waitFor(() => expect(find('#stage').hasAttribute('aria-busy')).toBe(false), {timeout:8000});
    expect(button('guest').disabled).toBe(false);
  }, 40000);

  it('keeps the dedicated loaner link in the guest and protected picker across a library visit', async () => {
    const bus = 'alloflow.pae.bridge.v1.bus';
    const morning = 'alloflow.pae.bridge.v1.morning';
    const personal = JSON.stringify({ format:'pae-practice-v1', type:'local', progress:start('job','so') });
    const seed = w => {
      w.localStorage.setItem(bus, personal);
      w.localStorage.setItem(morning, JSON.stringify({ type:'locked' }));
    };
    const shared = launch('?lang=fa&shared=1&extra=discard', seed);
    expect(shared.button('person:bus')).toBeNull();
    expect(shared.button('person:morning')).toBeTruthy();
    // The other tab can reuse a slot while this page is in the background.
    shared.win.localStorage.setItem(morning, personal);
    await shared.click('person:morning');
    expect(shared.win.document.body.dataset.screen).toBe('people');
    await shared.click('guest');
    await shared.click('goal:english');
    expect(shared.find('a.library').href).toBe('https://example.test/learning/pae-library.html?lang=fa&shared=1');
    expect(shared.win.localStorage.getItem(bus)).toBe(personal);
    expect(shared.win.localStorage.getItem(morning)).toBe(personal);
    const home = launch('',seed);
    await home.click('person:bus');
    expect(home.win.document.body.dataset.screen).toBe('home');
    expect(home.win.document.documentElement.lang).toBe('so');
    expect(home.find('a.library').href).toBe('https://example.test/learning/pae-library.html?lang=so');
  });

  it('stops a pending code prompt if the profile was removed and replaced by an unlocked profile', async () => {
    const slot = 'alloflow.pae.bridge.v1.bus';
    const personal = JSON.stringify({format:'pae-practice-v1', type:'local',progress:start()});
    const { click, find, win } = launch('?shared=1', w => w.localStorage.setItem(slot, JSON.stringify({type:'locked'})));
    await click('person:bus');
    expect(win.document.body.dataset.screen).toBe('pin');
    win.localStorage.setItem(slot, personal);
    find('#code').value = '123456';
    await click('submit-code');
    expect(win.document.body.dataset.screen).toBe('pin');
    expect(find('#code').value).toBe('');
    expect(win.localStorage.getItem(slot)).toBe(personal);
  });

  it('opens a shared guest without writing any lesson state and rejects malformed progress before display', async () => {
    const { win, click, progress } = launch('?shared=1');
    await click('guest');
    await click('language:so');
    await click('goal:health');
    await click('next');
    expect(progress()).toBeUndefined();
    expect(win.localStorage.length).toBe(1); // shared-device preference only
    for (const mutate of [
      p => p.lang = '__proto__', p => p.goal = 'constructor', p => p.paths.english.full.id = '<script>',
      p => p.paths.english.full.step = 999, p => p.days['2024-02-31'] = 20,
      p => p.paths.english.full.answered = true, p => p.evidence.push({ id:'missing' })
    ]) {
      const p = start();
      mutate(p);
      expect(() => model.restore(p)).toThrow();
    }
  });

  it('never reopens a profile after a phone switch interrupts the code check, even if the tab returns first', async () => {
    const data = new Map();
    const seed = makeVault({ crypto: webcrypto, btoa, atob, localStorage: {
      getItem: k => data.get(k) ?? null, setItem: (k, v) => data.set(k, v), removeItem: k => data.delete(k)
    }}, model, reason => { throw Error(reason); });
    const p = start();
    seed.reset('bus');
    await seed.save(p);
    await seed.protect(p, '540216');
    const backup = await seed.backup(p);
    let unlock, save, pauseOpen = true, pauseSave = false;
    const { win, click, find, button } = launch('?shared=1', w => {
      for (const [key, value] of data) w.localStorage.setItem(key, value);
      const subtle = {};
      for (const method of ['importKey', 'deriveKey', 'decrypt', 'encrypt']) {
        subtle[method] = async (...args) => {
          const result = await webcrypto.subtle[method](...args);
          if (pauseOpen && method === 'decrypt') await new Promise(resolve => { unlock = resolve; });
          if (pauseSave && method === 'encrypt') await new Promise(resolve => { save = resolve; });
          return result;
        };
      }
      Object.defineProperty(w.crypto, 'subtle', { value: subtle });
      Object.assign(w, { TextEncoder, TextDecoder });
    });
    const screen = () => win.document.body.dataset.screen;
    const code = async () => {
      await click('person:bus');
      find('#code').value = '540216';
      await click('submit-code');
    };
    const visibility = hidden => {
      Object.defineProperty(win.document, 'hidden', { value: hidden, configurable: true });
      win.document.dispatchEvent(new win.Event('visibilitychange'));
    };
    for (const event of ['visibilitychange', 'pagehide']) {
      unlock = null;
      await code();
      await vi.waitFor(() => expect(typeof unlock).toBe('function'), { timeout: 8000 });
      if (event === 'pagehide') {
        win.dispatchEvent(new win.Event('pagehide'));
        win.dispatchEvent(new win.Event('pageshow'));
      } else {
        visibility(true);
        visibility(false);
      }
      expect(screen()).toBe('people');
      expect(find('#code')).toBeNull();
      unlock();
      await new Promise(resolve => setImmediate(resolve));
      expect(screen()).toBe('people');
      expect(button('continue')).toBeNull();
    }
    pauseOpen = false;
    await code();
    await vi.waitFor(() => expect(screen()).toBe('home'), { timeout: 8000 });
    await click('continue');
    expect(screen()).toBe('learn');
    const key = 'alloflow.pae.bridge.v1.bus';
    await vi.waitFor(() => expect(win.localStorage.getItem(key) !== data.get(key)).toBe(true), { timeout: 8000 });
    const before = win.localStorage.getItem(key);
    pauseSave = true;
    await click('next');
    await vi.waitFor(() => expect(typeof save).toBe('function'), { timeout: 8000 });
    find('#announcer').textContent = 'Previous caption';
    win.dispatchEvent(new win.Event('pagehide'));
    // Cover the screen immediately without discarding a save that is still finishing.
    expect(screen()).toBe('people');
    expect(find('#announcer').textContent).toBe('');
    expect(find('.answer')).toBeNull();
    expect(find('#stage').getAttribute('aria-busy')).toBe('true');
    expect(button('guest').disabled).toBe(true);
    expect(button('language').disabled).toBe(true);
    pauseSave = false;
    save();
    await vi.waitFor(() => expect(win.localStorage.getItem(key) !== before).toBe(true), { timeout: 8000 });
    await vi.waitFor(() => expect(button('guest').disabled).toBe(false), {timeout:8000});
    expect(find('#stage').hasAttribute('aria-busy')).toBe(false);
    const same = makeVault(win, model, reason => { throw Error(reason); });
    expect(model.lesson(await same.open('bus', '540216')).step).toBe(1);
    await expect(same.recover(backup, '540216', () => false)).rejects.toThrow();
    expect(same.list()).toHaveLength(1);
  }, 60000);

  it('keeps guest and personal practice on the current activity when changing apps', async () => {
    for (const query of ['', '?shared=1']) {
      const { win, click, find } = launch(query);
      if (query) await click('guest');
      await click('language:en');
      await click('goal:english');
      await click('next');
      win.dispatchEvent(new win.Event('pagehide'));
      win.dispatchEvent(new win.Event('pageshow'));
      expect(win.document.body.dataset.screen).toBe('learn');
      expect(find('.answer')).toBeTruthy();
    }
  });

  it('refuses to overwrite a newer tab, reports unavailable device storage and keeps locked backups locked', async () => {
    const data = new Map(), errors = [];
    const w = { crypto:webcrypto, btoa, atob, localStorage: {
      getItem: key => data.get(key) ?? null, setItem: (k,v) => data.set(k,v), removeItem: k => data.delete(k)
    }};
    const build = () => makeVault(w, model, e => errors.push(e));
    const a = build(), b = build();
    const p = start();
    a.reset('bus');
    await a.save(p);
    const prior = await b.open('bus');
    model.advance(p,day);
    await a.save(p);
    await b.save(prior);
    expect(errors).toEqual(['lost']);
    expect(model.lesson(await build().open('bus')).step).toBe(1);
    await a.protect(p,'٠١٢٣٤٥');
    const backup = await a.backup(p);
    expect(backup).not.toMatch(/english|hello|012345|evidence/);
    expect(a.last()).toBe('');
    await expect(build().open('bus','099999')).rejects.toThrow();
    expect(await build().recover(backup,'012345')).toEqual(p);
    expect(a.list().map(row => row.locked)).toEqual([true,true]);
    const noSpace = build();
    noSpace.reset('phone');
    w.localStorage.setItem = () => { throw Error('Full'); };
    await noSpace.save(p);
    expect(errors).toEqual(['lost', 'volatile']);
  });
});

describe('Voluntary pilot reporting', () => {
  it('builds the staff comparison from the actual release and offers only existing language recordings', () => {
    const render = require('../dev-tools/pae-study/bridge/language-review.cjs');
    const source = render(html, JSON.parse(read('pae_bridge_audio/manifest.json')));
    for (const [, body] of source.matchAll(/<(?:style|script)>([\s\S]*?)<\/(?:style|script)>/g)) {
      expect(source.includes("'sha256-" + digest(body, 'base64') + "'")).toBe(true);
    }
    const { window: w } = new JSDOM(source, {
      runScripts: 'dangerously', url: 'https://example.test/staff/pae-language-review.html'
    });
    sessions.push(w);
    const el = id => w.document.getElementById(id);
    const choose = (id, value) => {
      el(id).value = value;
      el(id).dispatchEvent(new w.Event('change'));
    };
    const localText = () => Array.from(el('rows').children, li => li.lastElementChild.querySelector('span').textContent);
    const words = Object.values(course.cards).filter(item => item.meaning);
    expect(el('language').options.length).toBe(course.languages.length);
    expect(el('rows').textContent).toContain(course.ui.pt.lab);
    for (const { code, recorded, dir, voiceNote, libraryNote } of course.languages) {
      choose('language', code);
      choose('section', 'all');
      const keys = Object.keys(course.ui.en);
      expect(localText()).toEqual([...keys.map(k => course.ui[code][k]), ...[voiceNote, libraryNote].filter(Boolean)]);
      expect(el('rows').firstElementChild.lastElementChild.querySelector('span').dir).toBe(dir);
      choose('section', 'words');
      expect(localText()).toEqual(words.map(w => code === 'en' ? w.example || w.en : w.meaning[code]));
      const buttons = el('rows').querySelectorAll('li > div:last-child button');
      expect(buttons.length).toBe(recorded && code !== 'en' ? words.length : 0);
      if (buttons.length) expect(words.every(w => existsSync(resolve(root, w.native.replace('@', code))))).toBe(true);
    }
    choose('section', 'replies');
    const captions = JSON.parse(read('dev-tools/pae-study/bridge/answer-clips.json'));
    expect(localText()).toEqual(Object.values(captions).map(row => row[1]));
    expect(el('rows').querySelectorAll('button')).toHaveLength(29);
    expect(el('rows').lastElementChild.lastElementChild.querySelector('span').lang).toBe('en');
    expect(w.localStorage.length + w.sessionStorage.length).toBe(0);
  }, 30000);

  it('checks the phone voice separately without substituting English audio or a remote voice', () => {
    const render = require('../dev-tools/pae-study/bridge/language-review.cjs');
    const source = render(html, JSON.parse(read('pae_bridge_audio/manifest.json')));
    const speak = vi.fn(), cancel = vi.fn();
    const voices = [{ lang: 'fa-IR', localService: false }, { lang: 'en-US', localService: true }];
    const { window: w } = new JSDOM(source, {
      runScripts: 'dangerously', url: 'https://example.test/staff/pae-language-review.html',
      beforeParse(win) {
        win.speechSynthesis = { getVoices: () => voices, speak, cancel };
        win.SpeechSynthesisUtterance = class { constructor(text) { this.text = text; } };
        win.Audio = vi.fn();
      }
    });
    sessions.push(w);
    const el = id => w.document.getElementById(id);
    const choose = (id, value) => {
      el(id).value = value;
      el(id).dispatchEvent(new w.Event('change'));
    };
    const play = () => el('device-play').click();
    choose('language', 'fa');
    expect(el('sample').dir).toBe('rtl');
    expect(el('sample').lang).toBe('fa');
    play();
    expect(el('device-status').textContent).toContain('No matching voice');
    expect(speak).not.toHaveBeenCalled();
    voices.push({ lang: 'fa_IR', localService: true });
    for (const { value } of el('sample-key').options) {
      choose('sample-key', value);
      play();
      const line = speak.mock.lastCall[0];
      expect(line.text).toBe(course.ui.fa[value]);
      expect(line.voice).toBe(voices[2]);
      expect(line.rate).toBe(0.88);
      expect(el('device-play').textContent).toBe('Stop voice');
      line.onend();
      expect(el('device-status').textContent).toContain('Could you hear');
    }
    play();
    const previous = speak.mock.lastCall[0];
    choose('language', 'rn');
    expect(cancel).toHaveBeenCalled();
    previous.onend();
    expect(el('device-status').textContent).toBe('');
    expect(el('sample').dir).toBe('ltr');
    choose('section', 'replies');
    expect(el('device').hidden).toBe(true);
    expect(w.Audio).not.toHaveBeenCalled();
    expect(el('player').hasAttribute('src')).toBe(false);
    expect(w.localStorage.length + w.sessionStorage.length).toBe(0);
  });

  it('shows how missing replies affect the range across all starters without treating unknowns as answers', () => {
    const { window: w } = new JSDOM(read('docs/pae-waitlist-bridge-totals.html'), {
      runScripts: 'dangerously', url: 'https://example.test/staff/totals.html'
    });
    sessions.push(w);
    const el = id => w.document.getElementById(id);
    const update = values => {
      for (const [key, value] of Object.entries(values)) el(key).value = String(value);
      el('started').dispatchEvent(new w.Event('input', { bubbles: true }));
    };
    const cell = (row, column = 1) => el('measures').rows[row].cells[column].textContent;
    // One positive reply among 40 starters tells us little about the whole group.
    update({ observed:43, started:40, returnKnown:1, returned:1 });
    expect(cell(3,0)).toContain('known replies');
    expect(cell(3)).toBe('1 of 1 (100.0%)');
    expect(el('bounds').textContent).toContain('Seven-day return could range from 2.5% to 100.0%');
    expect(el('bounds').textContent).not.toContain('One hour by week six');
    update({ saidKnown:10, saidHour:8, shownKnown:6 });
    expect(el('print').disabled).toBe(true);
    expect(el('bounds').textContent).toBe('');
    expect(el('errors').textContent).toContain('all four');
    update({ shownHour:1 });
    expect(el('print').disabled).toBe(false);
    expect(cell(4)).toBe('9 of 16 (56.3%)');
    expect(el('hourKnown').value).toBe('');
    expect(el('sources').textContent).toContain('8 of 10 (80.0%)');
    expect(el('sources').textContent).toContain('1 of 6 (16.7%)');
    expect(el('bounds').textContent).toContain('One hour by week six could range from 22.5% to 82.5%');
    update({ shownHour:7 });
    expect(el('errors').textContent).toContain('records shown');
    expect(el('sources').textContent).toBe('');
    update({ shownHour:1, hourKnown:18, hour:8 });
    expect(el('errors').textContent).toContain('one-hour answers differs');
    expect(el('errors').textContent).toContain('reached one hour differs');
    update({ hourKnown:16, hour:9, returnKnown:40 });
    expect(el('print').disabled).toBe(false);
    expect(el('bounds').textContent).not.toContain('Seven-day return');
    update({ hourKnown:'', hour:'', shownKnown:0, shownHour:0, saidKnown:40, saidHour:14 });
    expect(el('sources').textContent).toContain('no answers');
    expect(el('bounds').textContent).toBe('');
    expect(cell(4)).toBe('14 of 40 (35.0%)');
    update({ returnKnown:0, returned:0 });
    expect(cell(3,3)).toBe('Pending');
    expect(el('bounds').textContent).toBe('');
    update({ returnKnown:'', returned:41 });
    expect(el('print').disabled).toBe(true);
    w.confirm = () => true;
    el('hourBreakdown').open = true;
    el('clear').click();
    expect(el('hourBreakdown').open).toBe(false);
    expect(el('sources').textContent + el('bounds').textContent).toBe('');
    expect(w.localStorage.length + w.sessionStorage.length).toBe(0);
  });

  it('keeps a quiet completion separate from a sound failure without changing the seven targets', () => {
    const { window: w } = new JSDOM(read('docs/pae-waitlist-bridge-totals.html'), {
      runScripts: 'dangerously', url: 'https://example.test/staff/totals.html'
    });
    sessions.push(w);
    const el = id => w.document.getElementById(id);
    const summary = () => el('offlineDetail').textContent;
    const audioRate = () => el('measures').rows[5].cells[1].textContent;
    const update = values => {
      for (const [key, value] of Object.entries(values)) el(key).value = String(value);
      el('offline').dispatchEvent(new w.Event('input', { bubbles: true }));
    };
    update({ observed:10, offline:8, passed:4 });
    expect(summary()).toBe('');
    expect(audioRate()).toBe('4 of 8 (50.0%)');
    update({ choseQuiet:2, noSound:1 });
    expect(el('errors').textContent).toContain('three counts for lessons without sound');
    expect(el('print').disabled).toBe(true);
    update({ soundUnknown:0 });
    expect(el('measures').rows.length).toBe(7);
    expect(el('print').disabled).toBe(false);
    expect(summary()).toContain('with or without sound 7 of 8 (87.5%)');
    expect(summary()).toContain('Quiet by choice 2. Audio failed 1. Other or unknown 0.');
    expect(audioRate()).toBe('4 of 8 (50.0%)');
    expect(el('silent').value).toBe('');
    update({ silent:2 });
    expect(el('errors').textContent).toContain('against the three reasons');
    expect(el('offlineDetail').hidden).toBe(true);
    update({ silent:'', passed:6 });
    expect(el('errors').textContent).toContain('Count each offline attempt once');
    update({ passed:5, choseQuiet:'', noSound:'', soundUnknown:'', silent:3 });
    expect(summary()).toContain('8 of 8 (100.0%)');
    expect(summary()).not.toContain('Audio failed');
    expect(audioRate()).toBe('5 of 8 (62.5%)');
    update({ started:8, unaided:6, staff:'0 0 0 0 0 0 0 0 0 0' });
    expect(el('errors').textContent).toContain('Too many zero times');
    update({ staff:'0 0 0 0 0 0 0 0 3 4' });
    expect(el('errors').textContent).toBe('');
    el('soundBreakdown').open = true;
    w.confirm = () => true;
    el('clear').click();
    expect(el('soundBreakdown').open).toBe(false);
    expect(summary()).toBe('');
    expect(w.localStorage.length + w.sessionStorage.length).toBe(0);
  });

  it('shows timing gaps, keeps download delays separate and catches impossible counts with missing fields', () => {
    const { window: w } = new JSDOM(read('docs/pae-waitlist-bridge-totals.html'), {
      runScripts: 'dangerously', url: 'https://example.test/staff/totals.html'
    });
    sessions.push(w);
    const el = id => w.document.getElementById(id);
    const update = values => {
      for (const [key, value] of Object.entries(values)) el(key).value = String(value);
      el('staff').dispatchEvent(new w.Event('input', { bubbles: true }));
    };
    const time = (row, col) => el('measures').rows[row].cells[col];
    update({ observed:43, started:40, unaided:39, times:'14', staff:'0', waiting:'91, 21, 120, 74' });
    expect(time(1,1).textContent).toBe('14 s (1 of 40 timed)');
    expect(time(6,1).textContent).toBe('0 s (1 of 43 timed)');
    for (const row of [1,6]) {
      expect(time(row,3).textContent).toBe('Incomplete');
      expect(time(row,3).hasAttribute('data-met')).toBe(false);
    }
    expect(el('timing').textContent).toBe('Started with help 1. Did not start 3. Median download wait 82.5 s (4 timed).');
    expect(el('print').disabled).toBe(false);
    update({ staff:'10 21 3 8 9' });
    expect(el('errors').textContent).toContain('Too many visits with staff help');
    expect(el('timing').textContent).toBe('');
    expect(el('print').disabled).toBe(true);
    update({ observed:3, started:'', unaided:'', staff:'', waiting:'5 8 10 11', passed:2, silent:2, fullDone:4 });
    expect(el('errors').textContent).toContain('download wait');
    expect(el('errors').textContent).toContain('Count each offline attempt once');
    expect(el('errors').textContent).toContain('Check full lesson completions');
    update({ started:2, times:'59,61', staff:'0 180 200', waiting:'5', passed:1, silent:1, fullDone:1 });
    expect(time(1,3).textContent).toBe('Below target');
    expect(time(6,3).textContent).toBe('Below target');
    update({ times:'58 61', staff:'0 179 240', waiting:'900 807 750' });
    expect(time(1,3).textContent).toBe('Met');
    expect(time(6,3).textContent).toBe('Met');
    expect(el('timing').textContent).toContain('807 s (3 timed)');
    w.confirm = () => true;
    el('clear').click();
    expect(el('waiting').value + el('timing').textContent).toBe('');
    expect(w.localStorage.length + w.sessionStorage.length).toBe(0);
  });

  it('distinguishes improvement after a prompt from a new independent answer on the same task', () => {
    const { window: w } = new JSDOM(read('docs/pae-waitlist-bridge-totals.html'), {
      runScripts: 'dangerously', url: 'https://example.test/staff/totals.html'
    });
    sessions.push(w);
    const el = id => w.document.getElementById(id);
    const set = (id, value) => {
      el(id).value = String(value);
      el(id).dispatchEvent(new w.Event('input', { bubbles: true }));
    };
    const text = () => el('tasks').textContent;
    const add = id => el(id).nextElementSibling.click();
    const finish = task => el(task + 'Tally').querySelector('.btns button').click();
    el('breakdown').open = el('busTally').open = true;
    set('observed', 8);
    set('started', 7);
    add('busPair01');
    expect(el('busCounted').textContent).toContain('1 pair counted');
    expect(el('print').disabled).toBe(true);
    expect(text()).toBe('');
    // Both go up by one point. Only the second reaches an unaided first answer.
    add('busPair12');
    finish('bus');
    expect(el('busPair00').value).toBe('0');
    expect(el('busPair01').value).toBe('1');
    expect(text()).toContain('Bus numbers (2 pairs) · 2 higher');
    expect(text()).toContain('0 of 2 at first, 1 of 2 in week six');
    expect(text()).toContain('1 of 2 later answered independently');
    set('busPair22', 2);
    set('busPair20', 1);
    expect(text()).toContain('3 of 5 at first, 3 of 5 in week six');
    expect(text()).toContain('1 of 2 later answered independently');
    expect(el('busUp').value).toBe('');
    set('clockPair02', 2);
    set('clockPair11', 1);
    finish('clock');
    expect(text()).toContain('Appointment times (3 pairs) · 2 higher, 1 unchanged, 0 lower.');
    expect(text()).toContain('2 of 3 later answered independently');
    expect(el('detail').textContent).toContain('4 of 8 (50.0%)');
    expect(el('print').disabled).toBe(false);
    expect(el('measures').rows.length).toBe(7);
    set('busUp', 3);
    expect(el('errors').textContent).toContain('differ from the paired scores');
    expect(text()).toBe('');
    set('busUp', 2);
    expect(el('print').disabled).toBe(false);
    add('clockPair22');
    expect(el('errors').textContent).toContain('exceed volunteers');
    set('clockPair22', -1);
    expect(el('print').disabled).toBe(true);
    set('clockPair22', 0);
    set('busUp', '');
    const clear = el('busTally').querySelector('button.secondary');
    w.confirm = () => false;
    clear.click();
    expect(el('busPair12').value).toBe('1');
    w.confirm = () => true;
    clear.click();
    expect(text()).not.toContain('Bus numbers');
    expect(text()).toContain('Appointment times');
    expect(el('detail').textContent).toContain('2 of 3');
    el('clear').click();
    expect(el('clockPair02').value).toBe('');
    expect(el('busTally').open).toBe(false);
    expect(el('clockCounted').textContent).toBe('');
    expect(text()).toBe('');
    expect(w.localStorage.length + w.sessionStorage.length).toBe(0);
  });

  it('calculates paired changes for all nine first-visit and week-six combinations', () => {
    const { window: w } = new JSDOM(read('docs/pae-waitlist-bridge-totals.html'), {
      runScripts: 'dangerously', url: 'https://example.test/staff/totals.html'
    });
    sessions.push(w);
    const el = id => w.document.getElementById(id);
    const cells = Array.from(el('clockTally').querySelectorAll('input'));
    expect(cells).toHaveLength(9);
    for (const initial of [0, 1, 2]) {
      for (const final of [0, 1, 2]) {
        cells.forEach(field => { field.value = '0'; });
        el('clockPair' + initial + final).nextElementSibling.click();
        const result = el('tasks').textContent;
        expect(result).toContain('1 ' + (initial < final ? 'higher' : initial === final ? 'unchanged' : 'lower'));
        expect(result).toContain(Number(initial === 2) + ' of 1 at first, ' + Number(final === 2) + ' of 1 in week six');
        if (initial === 2) expect(result).not.toContain('needed help at first');
        else expect(result).toContain(Number(final === 2) + ' of 1 later answered independently');
      }
    }
    cells.forEach(field => { field.value = '0'; });
    el('clockPair00').dispatchEvent(new w.Event('input', { bubbles: true }));
    expect(el('tasks').textContent).toContain('0 pairs');
    expect(el('tasks').textContent).not.toMatch(/of 0|NaN|Infinity/);
  });

  it('uses the intended denominators and strict timing cutoffs without saving participant data', () => {
    const source = read('docs/pae-waitlist-bridge-totals.html').replace(/\r\n/g, '\n');
    expect(source.includes("connect-src 'none'")).toBe(true);
    for (const [, body] of source.matchAll(/<(?:style|script)>([\s\S]*?)<\/(?:style|script)>/g)) {
      expect(source.includes("'sha256-" + digest(body, 'base64') + "'")).toBe(true);
    }
    const { window: w } = new JSDOM(source, { runScripts: 'dangerously', url: 'https://example.test/staff/totals.html' });
    sessions.push(w);
    const el = id => w.document.getElementById(id);
    const results = () => Array.from(el('measures').rows).map(r => r.cells[3].textContent);
    const update = values => {
      for (const [key, value] of Object.entries(values)) el(key).value = String(value);
      el('started').dispatchEvent(new w.Event('input', { bubbles: true }));
    };
    expect(results()).toEqual(Array(7).fill('Pending'));
    update({ observed:10, started:8, unaided:8, short:2, shortDone:1, fullDone:5,
      times:'10,20,30,40,60,80,100,120', staff:'0 0 0 0 0 0 0 0 30 180',
      returnKnown:4, returned:2, hourKnown:5, hour:2, offline:4, passed:4, silent:0, pairs:3, improved:2 });
    expect(results()).toEqual(Array(7).fill('Met'));
    expect(el('coverage').textContent).toContain('seven days 4 and at six weeks 3');
    expect(el('detail').textContent).toContain('2 of 3 (66.7%)');
    update({ busUp: 1 });
    expect(el('print').disabled).toBe(true);
    expect(el('errors').textContent).toContain('all three counts for bus numbers');
    update({ busSame: 0, busDown: 1, clockUp: 1, clockSame: 0, clockDown: 0 });
    expect(el('tasks').textContent).toContain('Bus numbers (2 pairs) · 1 higher, 0 unchanged, 1 lower.');
    expect(el('tasks').textContent).toContain('Appointment times (1 pair)');
    expect(el('print').disabled).toBe(false);
    update({ pairs: 5 });
    expect(el('print').disabled).toBe(true);
    update({ pairs: '', improved: '' });
    expect(el('detail').textContent).toContain('2 of 3 (66.7%)');
    expect(results()).toEqual(Array(7).fill('Met'));
    update({ times:'40 80', staff:'180', passed:3, silent:1 });
    expect(results()).toEqual(['Met','Incomplete','Met','Met','Met','Below target','Incomplete']);
    update({ returned:6 });
    expect(el('print').disabled).toBe(true);
    expect(el('errors').textContent).toContain('Returns exceed known answers.');
    update({ returned:0, returnKnown:0, staff:'not a time' });
    expect(el('print').disabled).toBe(true);
    update({ staff:'' });
    expect(el('print').disabled).toBe(false);
    expect(results()[3]).toBe('Pending');
    expect(w.localStorage.length + w.sessionStorage.length).toBe(0);
    w.confirm = () => true;
    el('clear').click();
    expect(el('tasks').textContent).toBe('');
    expect(results()).toEqual(Array(7).fill('Pending'));
  });
});
