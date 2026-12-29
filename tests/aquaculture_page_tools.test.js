// Reading pages: larger text, the language of the page, the voice, the page to print, and one spoken message per press.
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { act, createLab, source } from './helpers/aquaculture_lab_helpers.js';

const lab = createLab();
let H;
beforeAll(async () => { H = await lab.mount('home'); lab.unmount(); });
afterEach(() => { lab.unmount(); delete window.speechSynthesis; delete window.SpeechSynthesisUtterance; delete window.__alloGlobalMute; });
const $ = (selector) => lab.host.querySelector(selector);
const $$ = (selector) => [...lab.host.querySelectorAll(selector)];
const LABS = ['ecosystem', 'sim', 'growout', 'stockHunt', 'musseldeep', 'rightofway', 'hatcherycount', 'closuredesk'];
const groups = source.slice(source.indexOf('var TAB_GROUPS = ['), source.indexOf('function getTopicLocation'));
const pages = [...groups.matchAll(/\{ id: '([^']+)', label: [^\n]*?\}/g)].filter((match) => !match[0].includes('tabs:')).map((match) => match[1]).filter((id) => LABS.concat('home', 'quiz', 'teacherstudio').indexOf(id) < 0);
const voice = () => {
  const said = [];
  window.SpeechSynthesisUtterance = function (text) { this.text = text; };
  window.speechSynthesis = { speak: vi.fn((item) => said.push(item)), cancel: vi.fn() };
  return said;
};

describe('Listen to a page', () => {
  it('makes short parts that hold every word of the page once', () => {
    for (const id of ['water', 'hatchery', 'foodsafety', 'lease', 'climate']) {
      const parts = H.pageParts(id);
      expect(parts.length, id).toBeGreaterThan(3);
      parts.forEach((part) => { expect(part.length, part).toBeLessThanOrEqual(220); expect(part).not.toMatch(/[\u2190-\u21FF\uD800-\uDFFF]/); });
      const words = (text) => text.toLowerCase().match(/[a-z]{4,}/g).length;
      expect(Math.abs(words(parts.join(' ')) - words(H.pageText(id))), id).toBeLessThan(words(H.pageText(id)) * .02);
    }
  });
  it('reads on by itself, pauses on the same part, and stops when the page changes', async () => {
    const said = voice();
    await lab.mount('water');
    await lab.click('Listen to this page');
    expect(said).toHaveLength(1); expect(said[0].lang).toBe('en-US');
    await act(async () => said[0].onend());
    expect(said).toHaveLength(2); expect($('.aq-listen-place').textContent).toContain('Part 2 of');
    await lab.click('Pause');
    await act(async () => said[1].onend());
    expect(said).toHaveLength(2);
    await lab.click('Go on listening');
    expect(said[2].text).toBe(said[1].text);
    window.speechSynthesis.cancel.mockClear();
    await lab.click($$('.aq-primary-nav button')[0]);
    expect(window.speechSynthesis.cancel).toHaveBeenCalled();
    await act(async () => said[2].onend());
    expect(said).toHaveLength(3);
  });
  it('keeps the keyboard place when the page ends, and does not call an interruption a fault', async () => {
    const said = voice(), parts = H.pageParts('knots').length;
    await lab.mount('knots');
    await lab.click('Listen to this page');
    await act(async () => said[0].onerror({ error: 'interrupted' }));
    await act(async () => { await new Promise((done) => setTimeout(done, 60)); });
    expect(document.getElementById('allo-live-aq').textContent).not.toContain('could not read');
    await lab.click('Go on listening');
    $('.aq-listen-stop').focus();
    for (let part = 0; part < parts; part++) { const current = said[said.length - 1]; await act(async () => current.onend()); }
    await act(async () => { await new Promise((done) => setTimeout(done, 20)); });
    expect($('.aq-listen-stop')).toBeNull();
    expect(document.activeElement).toBe($('.aq-listen'));
  });
  it('stays silent when sound is off, and hides the button without a voice', async () => {
    const said = voice(); window.__alloGlobalMute = true;
    await lab.mount('water');
    await lab.click('Listen to this page');
    expect(said).toHaveLength(0);
    await act(async () => { await new Promise((done) => setTimeout(done, 60)); });
    expect(document.getElementById('allo-live-aq').textContent).toContain('Sound is off');
    lab.unmount(); delete window.speechSynthesis; delete window.SpeechSynthesisUtterance;
    await lab.mount('water');
    expect($('.aq-listen')).toBeNull(); expect($('.aq-print-page')).toBeTruthy();
  });
});

describe('The page to print', () => {
  const doc = (id) => new DOMParser().parseFromString(H.readingPageHtml(id), 'text/html');
  it('lists glossary words once, leaves out the phone hint and keeps words apart', () => {
    ['glossary', 'extglossary'].forEach((id) => expect(H.readingPageHtml(id), id).not.toContain('Words on this page'));
    ['chart', 'watercol', 'buoyage', 'musseldeep'].forEach((id) => { expect(doc(id).body.textContent, id).not.toContain('Swipe sideways'); expect(H.pageParts(id).join(' '), id).not.toContain('Swipe sideways'); });
    expect(doc('bibext').body.textContent).not.toMatch(/ManagementEnvironmental|acidificationNature|foodsFrontiers/);
  });
  it('works for every reading page, with no code, no buttons and no style from the screen', () => {
    expect(pages.length).toBeGreaterThan(100);
    pages.forEach((id) => {
      const html = H.readingPageHtml(id), page = new DOMParser().parseFromString(html, 'text/html');
      expect(html.startsWith('<!doctype html><html lang="en" dir="ltr">'), id).toBe(true);
      expect(page.querySelectorAll('script, button, input, svg, body [style], a, [onclick]'), id).toHaveLength(0);
      expect(page.querySelector('main').textContent.trim().length, id).toBeGreaterThan(200);
      expect(html, id).not.toMatch(/undefined|\[object Object\]|NaN/);
    });
  });
  it('keeps the answers on the last page only', () => {
    const page = doc('foodsafety'), questions = H.quizQuestions.filter((item) => item.pages.includes('foodsafety')).slice(0, 4);
    const answers = page.querySelector('.answers'), last = page.body.lastElementChild;
    expect(questions.length).toBeGreaterThan(0); expect(last).toBe(answers);
    const lines = [...answers.querySelectorAll('li')];
    answers.remove();
    questions.forEach((item, index) => {
      expect(page.body.textContent).toContain(item.q); expect(page.body.textContent).not.toContain(item.explain);
      const letter = lines[index].textContent[0], choices = [...page.querySelectorAll('.q ol')[index].children].map((line) => line.textContent);
      expect(choices).toContain(letter + '. ' + item.a[item.correct]);
    });
  });
  it('names its sources and says how far it was checked', () => {
    const text = doc('foodsafety').body.textContent, trust = H.contentTrustForTopic('foodsafety');
    expect(text).toContain(trust.label); expect(text).toContain(trust.checked); expect(text).toMatch(/https?:\/\//);
  });
});

describe('Reading comfort and language', () => {
  it('puts reading pages and activity pages in their own text sizes', async () => {
    await lab.mount('water'); expect($('.aq-reading')).toBeTruthy(); expect($('.aq-roomy')).toBeNull(); lab.unmount();
    await lab.mount('growout'); expect($('.aq-roomy')).toBeTruthy(); expect($('.aq-reading')).toBeNull(); expect($('.aq-page-tools')).toBeNull();
  });
});

describe('One spoken message per press', () => {
  it('has no second live region beside the shared one on the busy labs', async () => {
    for (const id of ['musseldeep', 'ecosystem']) {
      await lab.mount(id);
      const live = $$('[aria-live]:not([aria-live="off"]), [role="status"], [role="alert"]').filter((item) => item.id !== 'allo-live-aq');
      expect(live.map((item) => item.outerHTML.slice(0, 160)).join(' || '), id).toBe('');
      lab.unmount();
    }
  });
});
