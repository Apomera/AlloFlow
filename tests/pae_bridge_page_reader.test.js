// @vitest-environment node
import { afterEach, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const { JSDOM } = createRequire(import.meta.url)('jsdom');
const html = readFileSync(new URL('../pae-study.html', import.meta.url), 'utf8');
const course = JSON.parse(html.match(/id="lesson-data">(.+?)<\/script>/)[1]);
const sessions = [];
afterEach(() => {
  for (const w of sessions.splice(0)) w.close();
});

async function lesson(lang = 'en', search = '') {
  const played = [], errors = [];
  const { window: w } = new JSDOM(html, {
    url: 'https://example.test/pae-study.html?lang=' + lang + search,
    runScripts: 'dangerously', pretendToBeVisual: true,
    beforeParse(win) {
      win.scrollTo = () => {};
      win.addEventListener('error', event => errors.push(event.message));
      win.Audio = class {
        constructor(src) { this.src = src; }
        play() { played.push(this); return Promise.resolve(); }
        pause() { this.stopped = true; }
      };
      win.HTMLDialogElement.prototype.showModal = function () { this.open = true; };
      win.HTMLDialogElement.prototype.close = function () { this.open = false; };
    }
  });
  sessions.push(w);
  const doc = w.document;
  const get = id => doc.getElementById(id);
  const tick = () => new Promise(resolve => setImmediate(resolve));
  async function click(el) {
    expect(el).toBeTruthy();
    el.click();
    await tick();
    expect(errors).toEqual([]);
  }
  const action = id => click(doc.querySelector('[data-do="' + id + '"]'));
  const press = id => click(get(id));
  await tick();
  if (doc.body.dataset.screen === 'language') await action('language:' + lang);
  return { w, doc, get, action, press, played, errors };
}

describe('Step-by-step Page Reader in the guided PAE entry', () => {
  it('has local controls for every course language without another script or a new permission', () => {
    expect(course.languages.length).toBeGreaterThanOrEqual(16);
    for (const { code } of course.languages) {
      const { stepReader, stepFind } = course.ui[code];
      expect(stepReader, code).toBeTruthy();
      expect(stepFind, code).toBeTruthy();
      expect(stepReader).not.toBe(stepFind);
    }
    expect(html).not.toMatch(/<script[^>]+src=|\.innerHTML|\.outerHTML|insertAdjacentHTML| style=|getUserMedia/i);
    expect(html).toContain("connect-src 'none'");
    expect(Buffer.byteLength(html)).toBeLessThan(400000);
  });

  it('moves focus without activating a goal or writing a reader preference', async () => {
    const { doc, get, press, w, played } = await lesson();
    const before = JSON.stringify(w.localStorage);
    const count = played.length;
    await press('gr-launch-btn');
    expect(get('gr-reader-dock').open).toBe(true);
    expect(doc.activeElement).toBe(get('step-say'));
    expect(get('step-line').textContent).toBe(course.ui.en.goal);
    await press('step-prev');
    expect(played.length).toBe(count);
    await press('step-say');
    expect(played.at(-1).src).toMatch(/\/goal\.mp3$/);
    const first = played.at(-1);
    await press('step-next');
    expect(first.stopped).toBe(true);
    expect(get('step-line').textContent).toBe(course.ui.en.english);
    await press('step-find');
    expect(played.at(-1).stopped).toBe(true);
    expect(doc.activeElement.dataset.do).toBe('goal:english');
    expect(get('gr-reader-dock').open).toBe(false);
    expect(get('step-line').textContent).toBe('');
    expect(doc.body.dataset.screen).toBe('goal');
    expect(JSON.stringify(w.localStorage)).toBe(before);
  });

  it('plays English and Arabic recordings in order and stops as soon as quiet mode takes over', async () => {
    const { w, doc, get, press, action, played, errors } = await lesson('ar');
    await action('goal:english');
    await press('gr-launch-btn');
    await press('step-next');
    await press('step-next');
    expect(get('step-line').lang).toBe('en');
    expect(played.at(-1).src).toMatch(/\/en\/pb-pol-09\.mp3$/);
    await press('step-next');
    expect(get('step-line').lang).toBe('ar');
    expect(played.at(-1).src).toMatch(/\/ar\/pb-pol-09\.mp3$/);
    const current = played.at(-1);
    doc.documentElement.dataset.udlSrQuiet = '1';
    w.dispatchEvent(new w.Event('alloflow:udl-change'));
    expect(current.stopped).toBe(true);
    expect(get('gr-reader-dock').open).toBe(false);
    expect(get('gr-launch-btn')).toBeNull();
    expect(doc.activeElement.dataset.do).toBe('quiet');
    delete doc.documentElement.dataset.udlSrQuiet;
    w.dispatchEvent(new w.Event('alloflow-udl-change'));
    expect(get('gr-launch-btn')).toBeTruthy();
    await action('quiet');
    expect(get('gr-launch-btn')).toBeNull();
    expect(errors).toEqual([]);
  });

  it('keeps the listening caption hidden when a voice is missing and never chooses a picture', async () => {
    const { w, doc, get, action, press, played } = await lesson();
    await action('goal:english');
    await action('next');
    expect(get('caption').hidden).toBe(true);
    const before = JSON.stringify(w.localStorage);
    const choices = [...doc.querySelectorAll('button.answer')];
    expect(choices.length).toBeGreaterThan(1);
    await press('gr-launch-btn');
    w.document.dispatchEvent(new w.KeyboardEvent('keydown', { key: '1', bubbles: true }));
    await press('step-say');
    played.at(-1).onerror();
    expect(get('step-missing').hidden).toBe(false);
    expect(get('caption').hidden).toBe(true);
    await press('step-next');
    await press('step-next');
    expect(get('step-line').textContent).toBe(choices[0].querySelector('svg').getAttribute('aria-label'));
    await press('step-find');
    expect(doc.activeElement).toBe(choices[0]);
    expect(get('caption').hidden).toBe(true);
    expect(JSON.stringify(w.localStorage)).toBe(before);
  });

  it('excludes quiet visits and shared profile selection from the reader', async () => {
    const muted = await lesson('en', '&quiet=1');
    await muted.action('goal:english');
    expect(muted.get('gr-launch-btn')).toBeNull();
    expect(muted.played).toHaveLength(0);
    const shared = await lesson('ar', '&shared=1');
    expect(shared.doc.body.dataset.screen).toBe('people');
    expect(shared.get('gr-launch-btn')).toBeNull();
  });
});
