import { afterEach, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { TextDecoder, TextEncoder } from 'node:util';
import { JSDOM } from 'jsdom';
import { openMaker } from './helpers/packets_maker_page.js';

const read = file => readFileSync(file, 'utf8');
const opened = [];
afterEach(() => { for (const w of opened.splice(0)) w.close(); });

function visit(name, route, preferences) {
  const file = 'packets-' + name + '.html';
  const { window: w } = new JSDOM(read(file), {
    url: 'https://packets.test/' + file + route, runScripts: 'outside-only', pretendToBeVisual: true,
  });
  opened.push(w);
  w.TextEncoder = TextEncoder;
  w.TextDecoder = TextDecoder;
  w.matchMedia = () => ({ matches: false });
  w.fetch = async () => ({ ok: false, status: 404, json: async () => ({}) });
  w.HTMLElement.prototype.scrollIntoView = () => {};
  for (const [key, value] of Object.entries(preferences)) w.localStorage.setItem(key, JSON.stringify(value));
  for (const script of w.document.querySelectorAll('script[src]')) w.eval(read(script.getAttribute('src')));
  w.document.dispatchEvent(new w.Event('DOMContentLoaded', { bubbles: true }));
  return w;
}

describe('The shared save choices use each maker’s own controls', () => {
  it.each([
    'make', 'vocab', 'math-practice', 'check', 'read-along', 'symbol-runner', 'maze', 'manipulatives',
    'choice', 'aac', 'life-skills', 'stem-lab', 'sel', 'playlist', 'compile',
  ])('keeps the original controls and a current preview in %s', async (name) => {
    const file = 'packets-' + name + '.html';
    const { window: w } = new JSDOM(read(file), { url: 'https://packets.test/' + file, runScripts: 'outside-only' });
    opened.push(w);
    const d = w.document;
    const save = d.querySelector('#save, #sr-save-html');
    const preview = d.querySelector('#try, #sr-try-packet');
    w.eval(read('packets-page.js'));
    const radios = [...d.querySelectorAll('input[name="packet-output"]')];
    expect(radios.map(el => el.value)).toEqual(['device', 'paper', 'together']);
    const sheet = save.closest('[data-output]');
    expect(sheet.dataset.output).toBe('device');
    expect(sheet.querySelector('.output-actions')).toBe(save.parentElement);
    expect(preview.parentElement).toBe(save.parentElement);
    save.hidden = preview.hidden = preview.disabled = false;
    if (preview.tagName === 'A') preview.setAttribute('href', 'packets-try.html#blob:https://packets.test/first');
    await Promise.resolve();
    expect(sheet.querySelector('.output-picker').hidden).toBe(false);
    radios[1].click();
    const paper = sheet.querySelector('.output-paper');
    expect(paper).toBeTruthy();
    if (paper.tagName === 'DETAILS') expect(paper.open).toBe(true);
    radios[2].click();
    const present = sheet.querySelector('#present-class');
    expect(present.hidden).toBe(false);
    if (preview.tagName === 'A') {
      preview.setAttribute('href', 'packets-try.html#blob:https://packets.test/second');
      await Promise.resolve();
      expect(present.getAttribute('href')).toBe('packets-try.html?present=1#blob:https://packets.test/second');
      preview.hidden = true;
      await Promise.resolve();
      expect(present.hasAttribute('href')).toBe(false);
      expect(present.hidden).toBe(true);
    } else {
      // Quick Naming builds the preview when the teacher asks for it.
      let clicks = 0;
      preview.addEventListener('click', () => { clicks++; });
      present.click();
      expect(clicks).toBe(1);
    }
    radios[0].click();
    expect(sheet.dataset.output).toBe('device');
    expect(sheet.querySelector('#save, #sr-save-html')).toBe(save);
  });
});

describe('A choice in the home guide takes precedence over the previous lesson', () => {
  it.each([
    ['?via=reading#practice-mode', 'probe', 'practice'],
    ['?via=reading-checks#check-mode', 'practice', 'probe'],
    ['', 'practice', 'practice'],
  ])('opens Maze at %s and keeps unrelated options', (route, previous, expected) => {
    const w = visit('maze', route, { 'alloflow-packets-maze/1': { mode: previous, timeMin: 6 } });
    const d = w.document;
    expect(d.querySelector('input[name="mode"]:checked').value).toBe(expected);
    expect(d.querySelector('#practice-opts').hidden).toBe(expected !== 'practice');
    expect(d.querySelector('#check-opts').hidden).toBe(expected === 'practice');
    expect(d.querySelector('#f-time-min').value).toBe('6');
    expect(d.querySelector('#print-paper-maze').textContent).toBe(expected === 'practice' ? 'Print practice sheet' : 'Print paper check');
    expect(d.title).toContain(d.querySelector('main h1').textContent);
    expect(d.title).toContain(expected === 'practice' ? 'reading practice' : 'reading check');
    expect(w.location.hash).toBe('');
    expect(w.location.search).toBe(route.split('#')[0]);
    expect(JSON.parse(w.localStorage.getItem('alloflow-packets-maze/1')).mode).toBe(expected);
    expect(!!d.querySelector('.guide-trail')).toBe(!!route);
  });

  it('recognizes the standalone site address without the .html suffix', () => {
    const { window: w } = new JSDOM(read('packets-manipulatives.html'), {
      url: 'https://packets.test/packets-manipulatives?via=teach', runScripts: 'outside-only',
    });
    opened.push(w);
    w.eval(read('packets-page.js'));
    expect(w.document.querySelector('.guide-trail a').hash).toBe('#teach');
    expect(w.document.querySelector('.guide-trail').textContent).toContain('Math');
    expect(w.document.querySelector('#step-3').dataset.output).toBe('together');
  });

  it('starts a literacy visit to Quick Naming with letter sounds after math', () => {
    const w = visit('symbol-runner', '?via=reading#mode=letter_sounds', {
      'alloflow-packets-symbol-runner-v1': { mode: 'digits_single' },
    });
    expect(w.document.querySelector('#sr-mode').value).toBe('letter_sounds');
    expect(w.document.querySelector('input[name="sr-packet-mode"]:checked').value).toBe('practice');
    expect(w.location.hash).toBe('');
    expect(w.location.search).toBe('?via=reading');
  });

  it('keeps the path and the chosen class as a teacher switches formats', async () => {
    const page = await openMaker({
      hash: '?via=reading#help=standard',
      before(w) {
        w.localStorage.setItem('alloflow-packets-maker/1', JSON.stringify({
          v: 1, mode: 'pick', shape: 'CVC', stage: '', helpMode: 'check',
        }));
      },
    });
    const { d, w, $ } = page;
    opened.push(w);
    expect(d.querySelector('input[name="help-mode"]:checked').value).toBe('standard');
    expect(page.seen('reopen-note')).toBe(false);
    $('next-1').click();
    $('next-2').click();
    await page.ready();
    await page.until(() => !d.querySelector('.output-picker').hidden, 'the three output choices');
    const select = value => d.querySelector('input[name="packet-output"][value="' + value + '"]').click();
    expect([...d.querySelectorAll('.guide-trail a')].map(a => a.hash)).toEqual(['#practice', '#reading']);
    expect($('step-3').dataset.output).toBe('device');
    expect($('summary-more').closest('.output-review').open).toBe(false);
    expect($('print-worksheet').closest('details')).toBeNull();
    const built = page.built();
    select('paper');
    expect($('step-3').dataset.output).toBe('paper');
    select('together');
    expect($('present-class').getAttribute('href')).toBe($('try').getAttribute('href').replace('.html#', '.html?present=1#'));
    expect(page.built()).toBe(built);
    select('device');
    const list = 'BlueHeron7\nRedFox3';
    page.set('f-batch-names', list);
    select('together');
    expect($('present-class').hidden).toBe(true);
    expect($('present-class').hasAttribute('href')).toBe(false);
    const share = d.querySelector('.output-together button');
    expect(share.hidden).toBe(false);
    share.click();
    expect($('f-batch-names').value).toBe('');
    await page.until(() => !$('present-class').hidden, 'the shared presentation');
    select('device');
    d.querySelector('[data-class-switch]').click();
    expect($('f-batch-names').value).toBe(list);
    expect($('step-3').dataset.output).toBe('device');
  }, 30000); // 2026-12-14: opens the maker and makes a file; green in CI, but 8 s on a busy machine against the default 5 s.

  it('opens Together directly only for a matching teaching path', async () => {
    for (const [via, expected] of [['reading-together', 'together'], ['teach', 'device'], ['unknown', 'device']]) {
      const page = await openMaker({ hash: '?via=' + via + '#help=dynamic' });
      opened.push(page.w);
      expect(page.$('step-3').dataset.output).toBe(expected);
      expect(page.d.querySelector('input[name="packet-output"]:checked').value).toBe(expected);
      expect(page.d.querySelector('input[name="help-mode"]:checked').value).toBe('dynamic');
    }
  }, 30000); // 2026-12-14: three full openings of the maker, 2 to 4 s each; they do not fit the default 5 s (as in packets_make_batch.test.js).
});
