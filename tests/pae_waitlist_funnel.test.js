// @vitest-environment node
import { afterEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';

const read = file => readFileSync(file, 'utf8');
const windows = [];
afterEach(() => { while (windows.length) windows.pop().close(); });

function packets(file, preferences) {
  const { window: w } = new JSDOM(read(file), {
    url: 'https://example.test/offline/' + file, runScripts: 'outside-only'
  });
  windows.push(w);
  if (preferences) w.localStorage.setItem('alloflow-packets-udl/1', JSON.stringify(preferences));
  const link = href => {
    const a = w.document.createElement('a');
    a.href = href;
    w.document.body.append(a);
    return a;
  };
  const specific = link('pae-study.html?shared=1#lang=fr');
  const external = link('https://elsewhere.test/pae-study.html');
  const targets = [...w.document.querySelectorAll('a[href="pae-study.html"]')];
  w.eval(read('packets-page.js'));
  return { w, targets, specific, external };
}

function find(w, term) {
  const input = w.document.getElementById('home-quick-find-input');
  input.value = term;
  input.dispatchEvent(new w.Event('input', { bubbles: true }));
  return w.document.querySelector('#home-quick-find .home-quick-find-link');
}

describe('Opening Adult Study from Packets', () => {
  it.each([['packets.html', 1], ['packets-literacy.html', 2]])(
    'carries only matching support settings from %s and restores the bare links on reset', (file, count) => {
      const { w, targets, specific, external } = packets(file, {
        srQuiet: true, hc: true, large: true, lang: 'ar', font: true, slow: true
      });
      expect(targets).toHaveLength(count);
      for (const a of targets) {
        expect(Object.fromEntries(new URL(a.href).searchParams)).toEqual({ quiet: '1', theme: 'contrast', large: '1' });
      }
      w.AlloPacketUdl.setPref('srQuiet', false);
      for (const a of targets) expect(new URL(a.href).searchParams.has('quiet')).toBe(false);
      w.AlloPacketUdl.reset();
      for (const a of targets) expect(a.getAttribute('href')).toBe('pae-study.html');
      expect(specific.getAttribute('href')).toBe('pae-study.html?shared=1#lang=fr');
      expect(external.href).toBe('https://elsewhere.test/pae-study.html');
    });

  it('keeps local names as text and honors a quiet host even without a query string', async () => {
    const html = read('pae-study.html');
    expect(html).not.toMatch(/\b(?:innerHTML|outerHTML|insertAdjacentHTML)\b|\sstyle\s*=/i);
    const sample = 'English & <b data-copy="1">English</b>';
    const testHtml = html.replace(/(id="lesson-data">)(.+?)(<\/script>)/, (_, start, data, end) => {
      const course = JSON.parse(data);
      course.languages.find(item => item.code === 'en').name = sample;
      return start + JSON.stringify(course).replace(/</g, '\\u003c') + end;
    });
    const play = vi.fn().mockResolvedValue(undefined);
    const { window: adult } = new JSDOM(testHtml, {
      url: 'https://example.test/pae-study.html', runScripts: 'dangerously',
      beforeParse(a) {
        a.AlloPacketUdl = { isScreenReaderQuiet: () => true };
        a.scrollTo = vi.fn();
        a.Audio = class { play = play; pause() {} };
      }
    });
    windows.push(adult);
    const action = id => adult.document.querySelector('[data-do="' + id + '"]');
    expect(action('language:en').textContent).toBe(sample);
    expect(adult.document.querySelector('[data-copy]')).toBeNull();
    action('language:en').click();
    await new Promise(resolve => setImmediate(resolve));
    expect(action('quiet').getAttribute('aria-pressed')).toBe('true');
    action('goal:job').click();
    await new Promise(resolve => setImmediate(resolve));
    expect(adult.document.querySelector('.learning')).not.toBeNull();
    expect(play).not.toHaveBeenCalled();
  });

  it('finds seven offline job tasks, reads only on request and returns to the same task after practice', () => {
    const speak = vi.fn(), cancel = vi.fn();
    const voice = { lang: 'en-US', localService: true };
    const { window: w } = new JSDOM(read('pae-library.html'), {
      url: 'https://example.test/pae-library.html?shared=1&quiet=1&lang=ar',
      runScripts: 'dangerously',
      beforeParse(win) {
        win.scrollTo = vi.fn();
        win.speechSynthesis = {
          getVoices: () => [{ lang: 'en-US', localService: false }, voice], speak, cancel
        };
        win.SpeechSynthesisUtterance = class { constructor(text) { this.text = text; } };
      }
    });
    windows.push(w);
    const doc = w.document;
    const $ = id => doc.getElementById(id);
    const shelf = $('job-tasks');
    expect(doc.documentElement.dir).toBe('rtl');
    expect(shelf.closest('[lang]').lang).toBe('en');
    expect(shelf.open).toBe(false);
    const search = $('pae-quick-find-input');
    search.value = 'welding';
    search.dispatchEvent(new w.Event('input'));
    search.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Enter', cancelable: true }));
    expect(shelf.open).toBe(true);
    expect(doc.activeElement.id).toBe('job-tasks-title');
    const tasks = Array.from(shelf.querySelectorAll('.job-task'));
    expect(tasks.map(task => task.querySelector('strong').textContent)).toEqual([
      'Auto Repair', 'Welding', 'RoadReady', 'PaperTrail', 'Typing Practice', 'Career Compass', 'Kitchen & Food Safety'
    ]);
    for (const task of tasks) {
      task.open = true;
      const answer = task.querySelector('details');
      expect(answer.open).toBe(false);
      answer.open = true;
      const link = task.querySelector('a');
      expect(link.getAttribute('href')).toMatch(/^#[a-z0-9-]+$/);
      link.click();
      expect(doc.querySelector(link.hash).contains(doc.activeElement)).toBe(true);
      $('studio-return').click();
      expect(doc.activeElement === link).toBe(true);
      expect(task.open && answer.open).toBe(true);
      expect($('studio-return')).toBeNull();
    }
    expect(speak).not.toHaveBeenCalled();
    const [hear, explain] = tasks[0].querySelectorAll('button');
    hear.click();
    expect(speak.mock.calls[0][0].text).toBe(tasks[0].querySelector('p').textContent);
    expect(speak.mock.calls[0][0].voice).toBe(voice);
    explain.click();
    expect(speak.mock.calls[1][0].text).toBe(tasks[0].querySelector(':scope > details > p').textContent);
    cancel.mockClear();
    $('job-audio-stop').click();
    expect(cancel).toHaveBeenCalledOnce();
    expect(doc.activeElement === explain).toBe(true);
    expect(w.localStorage.length).toBe(0);
  });

  it('finds the waiting list, keeps visible results in sync and respects quiet on the first Arabic lesson', async () => {
    const { w } = packets('packets.html');
    expect(find(w, 'adult study')?.getAttribute('href')).toBe('pae-study.html');
    expect(w.localStorage.length).toBe(0);
    const result = find(w, 'waitlist');
    expect(result).toBeTruthy();
    w.AlloPacketUdl.setPref('srQuiet', true);
    expect(result.getAttribute('href')).toBe('pae-study.html?quiet=1');
    expect(find(w, 'ESOL').href).toBe(result.href);
    const play = vi.fn().mockResolvedValue(undefined);
    const { window: adult } = new JSDOM(read('pae-study.html'), {
      url: result.href, runScripts: 'dangerously', pretendToBeVisual: true,
      beforeParse(a) {
        a.scrollTo = vi.fn();
        a.Audio = class { play = play; pause() {} };
      }
    });
    windows.push(adult);
    const doc = adult.document;
    async function tap(action) {
      doc.querySelector('[data-do="' + action + '"]').click();
      await new Promise(resolve => setImmediate(resolve));
    }
    expect(doc.querySelectorAll('[data-do^="language:"]')).toHaveLength(16);
    expect(adult.localStorage.length).toBe(0);
    await tap('language:ar');
    expect(doc.documentElement.dir).toBe('rtl');
    expect(doc.querySelectorAll('[data-do^="goal:"]')).toHaveLength(6);
    expect(doc.querySelector('[data-do="quiet"]').getAttribute('aria-pressed')).toBe('true');
    await tap('goal:english');
    expect(doc.body.dataset.screen).toBe('learn');
    expect(doc.querySelector('[data-do^="echo:"]')).toBeNull();
    expect(play).not.toHaveBeenCalled();
    // Personal mode records the chosen lesson. It must not import any
    // Packets profile, language, or browsing state to pass quiet mode along.
    expect(Object.keys(adult.localStorage).every(key => key.startsWith('alloflow.pae.bridge.'))).toBe(true);
    w.AlloPacketUdl.reset();
    expect(find(w, 'waitlist').getAttribute('href')).toBe('pae-study.html');
  });
});
