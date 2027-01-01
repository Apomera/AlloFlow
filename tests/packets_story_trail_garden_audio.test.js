import { afterEach, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';

const trail = createRequire(import.meta.url)('../packets_story_trail.js');
let win;
afterEach(() => win?.close());

describe('Word audio defaults shared by a teacher', () => {
  it('preserves explicit on and off in a setup code and the downloaded lesson, ignoring other values', () => {
    const read = file => readFileSync(file, 'utf8');
    win = new JSDOM(read('packets-story-trail.html'), {
      url: 'http://localhost/packets-story-trail.html', runScripts: 'outside-only'
    }).window;
    for (const script of ['packets_mailbox_lite_turnin.js', 'packets_di_example_builder.js',
      'packets_story_trail.js', 'qrcode.js', 'packets-story-trail.js']) win.eval(read(script));
    win.document.dispatchEvent(new win.Event('DOMContentLoaded'));
    for (const autoWord of [false, true, undefined, 'false']) {
      const input = { subject: 'phonics', words: 'shut, ship, chip, chin', seed: 'sound-check',
        defaultUdl: { autoWord, audioRate: 0.75 } };
      const decoded = win.__stDecodeSetupCode(win.__stEncodeSetupCode(input));
      const expected = typeof autoWord === 'boolean' ? autoWord : undefined;
      expect(decoded.defaultUdl.autoWord).toBe(expected);
      const html = trail.buildStandaloneStoryTrailHtml(input);
      const boot = '(function(){var cfg=';
      const start = html.lastIndexOf(boot) + boot.length;
      const config = JSON.parse(html.slice(start, html.indexOf(';var api=window.AlloPacketStoryTrail', start)));
      expect(config.defaultUdl.autoWord).toBe(expected);
      expect(config.defaultUdl.audioRate).toBe(0.75);
    }
  });
});

function garden({ quiet = false, autoWord = false, wall = false, sound = true } = {}) {
  win = new JSDOM('<main></main>', {
    url: 'http://localhost/packets-story-trail.html',
    pretendToBeVisual: true
  }).window;
  const doc = win.document, played = [], stopped = [];
  const clip = s => 'data:audio/mpeg;base64,' + Buffer.from(s).toString('base64');
  win.AlloPacketStoryTrailVoices = {
    words: { shut: clip('shut') },
    phonemes: { sh: clip('sh'), u: clip('u'), t: clip('t'), k: clip('k') },
    letters: { t: clip('letter name') }, cues: {}
  };
  win.Audio = class extends win.EventTarget {
    constructor(url) {
      super();
      this.part = Buffer.from(url.split(',')[1], 'base64').toString();
    }
    play() { played.push(this.part); return Promise.resolve(); }
    pause() { stopped.push(this.part); }
  };
  const plant = { id: 'p-shut', kind: 'phonics', subject: 'phonics', word: 'shut',
    mate: 'ship', stage: 1, checks: 0, due: '2000-01-01' };
  win.localStorage.setItem(trail.STORE_KEY, JSON.stringify({ version: 1, day: 2, reviewGarden: [plant] }));
  if (quiet) doc.documentElement.setAttribute('data-udl-sr-quiet', '1');
  trail.mountStoryTrail(doc.querySelector('main'), {
    initialConfig: { subject: 'phonics', words: ['shut', 'ship', 'chip', 'chin'], seed: 'sound-check' },
    defaultUdl: { audioRate: 0.75, sound, autoWord }
  });
  const get = selector => doc.querySelector(selector);
  const act = name => get('[data-st-practice="' + name + '"]').click();
  if (wall) {
    get('[data-st-action="open-word-wall"]').click();
    const input = get('[data-st-ww-search]');
    input.value = 'shut';
    input.dispatchEvent(new win.Event('input'));
    get('[data-st-ww-mode="build"]').click();
    expect(get('[data-st-ww-build-word]').dataset.stWwBuildWord).toBe('shut');
  } else {
    get('[data-st-action="review-garden"]').click();
    act('review-open');
  }
  const attr = wall ? 'data-st-ww-tile-text' : 'data-st-choice';
  const tap = (...parts) => parts.forEach(part => get('dialog [' + attr + '="' + part + '"]').click());
  const end = () => win.__stActiveVoice.dispatchEvent(new win.Event('ended'));
  const hear = part => vi.waitFor(() => expect(win.__stActiveVoice?.part).toBe(part), { timeout: 1500, interval: 10 });
  const wait = ms => new Promise(resolve => win.setTimeout(resolve, ms));
  return { get, tap, end, act, played, stopped, hear, wait };
}

describe('Sound mapping in Review Garden', () => {
  it('shows the result immediately but lets each selected sound finish in order', async () => {
    const a = garden();
    a.tap('sh', 'u', 't');
    expect(a.get('dialog[data-st-phase="review-complete"]').textContent).toContain('A new leaf!');
    expect(a.played).toEqual(['sh']);
    a.end();
    await a.hear('u');
    a.end();
    await a.hear('t');
    await a.wait(190);
    expect(a.played).toEqual(['sh', 'u', 't']);
    expect(a.stopped).toEqual([]);
    a.end();
    a.act('review-done');
    expect(a.stopped).toEqual([]);
  });

  it('does not pause the final sound when a deliberate tap opens the result', async () => {
    const a = garden();
    for (const part of ['sh', 'u']) {
      a.tap(part);
      await a.hear(part);
      a.end();
      await a.wait(80);
    }
    a.tap('t');
    expect(a.played).toEqual(['sh', 'u', 't']);
    expect(a.stopped).toEqual([]);
    a.end();
  });

  it('stops the queue on an edit, a new attempt, and leaving the result', async () => {
    const a = garden();
    a.tap('sh', 'u');
    a.get('[data-st-plank-undo]').click();
    await a.wait(80);
    expect(a.played).toEqual(['sh']);
    a.get('[data-st-plank-clear]').click();
    a.tap('u', 'sh', 't');
    expect(a.get('dialog[data-st-phase="review"]')).toBeTruthy();
    a.tap('sh', 'u', 't');
    expect(a.played).toEqual(['sh', 'u', 'sh']);
    a.act('close');
    await a.wait(120);
    expect(a.stopped).toEqual(['sh', 'u', 'sh']);
    expect(a.played).toEqual(a.stopped);
    expect(a.get('dialog')).toBeNull();
  });

  it('waits for the final sound before repeating the word, including when using number keys', async () => {
    const a = garden({ autoWord: true });
    expect(a.played).toEqual(['shut']);
    a.end();
    const key = name => win.document.activeElement.dispatchEvent(new win.KeyboardEvent('keydown',
      { key: name, bubbles: true, cancelable: true }));
    for (const part of ['sh', 'u', 't']) {
      const button = a.get('dialog [data-st-choice="' + part + '"]');
      key(button.dataset.stKey);
    }
    for (const [index, part] of ['sh', 'u', 't'].entries()) {
      await a.hear(part);
      expect(a.get('dialog [data-st-review-part].st-audio-playing').dataset.stReviewPart).toBe(String(index));
      if (part === 't') await a.wait(210);
      a.end();
    }
    await a.hear('shut');
    expect(a.played).toEqual(['shut', 'sh', 'u', 't', 'shut']);
    expect(a.stopped).toEqual([]);
    a.end();
  });

  it('keeps automatic speech silent in quiet mode but allows deliberate replay', async () => {
    const a = garden({ quiet: true, autoWord: true });
    expect(a.get('dialog [data-st-auto-word]').disabled).toBe(true);
    a.tap('sh', 'u', 't');
    expect(a.get('dialog[data-st-phase="review-complete"]')).toBeTruthy();
    expect(a.played).toEqual([]);
    a.act('review-replay');
    for (const part of ['sh', 'u', 't']) {
      await a.hear(part);
      a.end();
    }
    a.act('review-word');
    expect(a.played).toEqual(['sh', 'u', 't', 'shut']);
    a.end();
  });

  it('replays only the placed planks or the last attempt and clears it on a fresh start', async () => {
    const a = garden({ quiet: true });
    const replay = a.get('dialog [data-st-plank-replay]');
    expect(replay.disabled).toBe(true);
    a.tap('u', 'sh');
    replay.focus();
    replay.click();
    await a.hear('u');
    expect(a.get('.st-plank-placed.st-audio-playing').textContent).toBe('u');
    a.end();
    await a.hear('sh');
    a.end();
    expect(win.document.activeElement).toBe(replay);
    a.tap('t');
    expect(replay.textContent).toBe('Hear my last try');
    replay.click();
    for (const part of ['u', 'sh', 't']) {
      await a.hear(part);
      expect(a.get('.st-plank-tile.st-audio-playing').dataset.stChoice).toBe(part);
      a.end();
    }
    expect(a.played).toEqual(['u', 'sh', 'u', 'sh', 't']);
    a.tap('sh');
    expect(replay.textContent).toBe('Hear my planks');
    replay.focus();
    replay.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Backspace', bubbles: true, cancelable: true }));
    expect(replay.disabled).toBe(true);
    expect(win.document.activeElement.dataset.stChoice).toBe('sh');
    a.tap('sh', 'u', 't');
    expect(a.get('dialog').textContent).toContain('You worked it out.');
    const record = JSON.parse(win.localStorage.getItem(trail.STORE_KEY)).reviewGarden[0].last;
    expect(record.attempts).toBe(2);
  });

  it('shows a usable playback error and lets the learner retry without leaving', async () => {
    const a = garden({ quiet: true });
    a.tap('sh', 'u');
    const replay = a.get('[data-st-plank-replay]');
    replay.click();
    win.__stActiveVoice.dispatchEvent(new win.Event('error'));
    expect(a.get('.st-plank-note').textContent).toContain('Try again');
    expect(replay.classList.contains('st-audio-playing')).toBe(false);
    replay.click();
    await a.hear('sh');
    expect(a.get('.st-plank-note').textContent).toBe('');
    a.get('[data-st-plank-clear]').click();
    expect(a.get('[data-st-plank-replay]').disabled).toBe(true);
    expect(a.played).toEqual(['sh', 'sh']);
  });
});

describe('Spell & build in the Word Wall', () => {
  it('waits for each sound and keeps the highlight in the rebuilt slots', async () => {
    const a = garden({ wall: true, autoWord: true });
    await a.hear('shut');
    a.end();
    a.tap('sh', 'u', 't');
    expect(a.get('[data-st-ww-slot="2"]').textContent).toBe('t');
    for (const [i, part] of ['sh', 'u', 't'].entries()) {
      await a.hear(part);
      expect(a.get('[data-st-ww-slot].st-audio-playing').dataset.stWwSlot).toBe(String(i));
      a.end();
    }
    await a.hear('shut');
    expect(a.stopped).toEqual([]);
    expect(a.played).toEqual(['shut', 'sh', 'u', 't', 'shut']);
    a.end();
    a.get('dialog [data-st-auto-word]').click();
    expect(a.get('dialog [data-st-auto-word]').getAttribute('aria-pressed')).toBe('false');
  });

  it.each([{ quiet: true }, { sound: false }])('leaves tap sounds off for %j but keeps Hear word usable', async opt => {
    const a = garden({ wall: true, ...opt });
    a.tap('sh', 'u', 't');
    expect(a.played).toEqual([]);
    a.get('dialog [data-st-ww-hear]').click();
    await a.hear('shut');
    a.end();
  });

  it.each(['build-undo', 'build-clear', 'mode="flip"'])('discards pending sounds on %s', async action => {
    const a = garden({ wall: true });
    a.tap('sh', 'u');
    a.get('[data-st-ww-' + action + ']').click();
    await a.wait(200);
    expect(a.stopped).toEqual(['sh']);
    expect(a.played).toEqual(['sh']);
  });
});

describe('Finger-sweep blending', () => {
  function rail(word) {
    win = new JSDOM('<main></main>', { pretendToBeVisual: true }).window;
    const heard = [], blend = vi.fn();
    let finish;
    const boxes = trail.buildSoundBoxesEl(win.document, word, 'solved', -1, part => {
      heard.push(part);
      return new Promise(resolve => { finish = resolve; });
    }, blend);
    win.document.querySelector('main').appendChild(boxes);
    const slider = boxes.querySelector('[data-st-blend-slider]');
    const move = value => {
      slider.value = String(value);
      slider.dispatchEvent(new win.Event('input', { bubbles: true }));
    };
    const wait = ms => new Promise(resolve => win.setTimeout(resolve, ms));
    return { heard, blend, boxes, move, finish: ok => finish(ok), wait };
  }

  it.each([['shut', ['sh', 'u', 't']], ['cake', ['c', 'a', 'k']]])(
    'lets the final audible tile of %s finish before blending', async (word, parts) => {
      const a = rail(word);
      for (const n of [1, 2, 3]) a.move(n);
      if (word === 'cake') a.move(4);
      expect(a.heard).toEqual(parts);
      await a.wait(350);
      expect(a.blend).not.toHaveBeenCalled();
      a.finish(true);
      await vi.waitFor(() => expect(a.blend).toHaveBeenCalledOnce());
    });

  it.each(['error', 'reset', 'leave', 'new voice'])('cancels the pending blend on %s', async reason => {
    const a = rail('shut');
    a.move(1);
    a.move(3);
    a.finish(reason !== 'error');
    await Promise.resolve();
    if (reason === 'reset') a.move(0);
    if (reason === 'leave') a.boxes.remove();
    if (reason === 'new voice') win.__stVoiceSeq = 900;
    await a.wait(220);
    expect(a.blend).not.toHaveBeenCalled();
  });
});
