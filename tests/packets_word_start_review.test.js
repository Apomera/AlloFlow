import { it, expect } from 'vitest';
import { openMaker } from './helpers/packets_maker_page.js';

it('warns only the teacher, keeps reviewed words, and asks again after a change or reopen', async () => {
  const page = await openMaker({ hash: '#activities=spelling_bee,orthography,word_scramble' });
  const { $, seen, d } = page;
  try {
    $('next-1').click();
    expect(seen('word-start-filter')).toBe(true);
    expect($('f-word-start-filter').checked).toBe(true);
    page.choose('mode', 'own');
    page.set('f-own', 'analysis, cat');
    $('next-2').click();
    expect(seen('step-2')).toBe(true);
    expect(d.activeElement).toBe($('f-keep-word-starts'));
    expect($('word-start-warning').textContent).toMatch(/analysis.*vulgar/i);
    expect($('word-start-warning').textContent).not.toContain('cat');
    $('f-keep-word-starts').click();
    page.set('f-own', 'analysis, assist, cat');
    $('next-2').click();
    expect(seen('step-2')).toBe(true);
    expect($('f-keep-word-starts').checked).toBe(false);
    expect($('word-start-warning').textContent).toContain('assist');
    $('f-keep-word-starts').click();
    $('next-2').click();
    await page.ready();
    expect(seen('summary')).toBe(true);
    const file = page.built();
    expect(file).toContain('analysis');
    expect(file).not.toMatch(/reviewedWordStarts|filterWordStarts|word-start-warning|briefly form a vulgar/i);
    await page.open('practice.html', file);
    expect(seen('step-1')).toBe(true);
    $('next-1').click();
    expect(seen('step-2')).toBe(true);
    expect($('f-keep-word-starts').checked).toBe(false);
    expect(seen('word-start-review')).toBe(true);
    $('f-keep-word-starts').click();
    $('next-2').click();
    await page.ready();
    expect(seen('summary')).toBe(true);
  } finally { page.dom.window.close(); }
}, 30000);

it('keeps words in the manual checklist and counts only filtered automatic picks', async () => {
  const page = await openMaker({ firstVisit: true, hash: '#activities=spelling_bee' });
  const { $, d, seen } = page;
  const count = () => Number($('pick-line').textContent.replace(/[^0-9]/g, ''));
  try {
    $('next-1').click();
    expect($('f-stage').value).toBe('K early');
    page.set('f-stage', '');
    await page.until(() => /skipped by the spelling word filter/.test($('pick-out').textContent), 'the picker exclusions');
    const screened = count();
    const skipped = Number(/(\d+) words skipped by the spelling word filter/.exec($('pick-out').textContent)[1]);
    expect(skipped).toBeGreaterThan(0);
    $('f-word-start-filter').click();
    expect(count()).toBe(screened + skipped);
    $('f-word-start-filter').click();
    expect(count()).toBe(screened);
    $('pick-list').open = true;
    $('list-clear').click();
    page.set('f-find', 'assistant');
    const assistant = () => d.querySelector('#word-list input[value="assistant"]');
    await page.until(assistant, 'the filtered word in the teacher checklist');
    assistant().click();
    expect(seen('word-start-keep')).toBe(true);
    expect($('word-start-warning').textContent).toContain('assistant');
    $('next-2').click();
    expect(seen('step-2')).toBe(true);
    $('f-keep-word-starts').click();
    $('next-2').click();
    await page.ready();
    expect(seen('summary')).toBe(true);
    expect(page.built()).toContain('assistant');
  } finally { page.dom.window.close(); }
}, 30000);

it('allows a per-packet opt out and hides the filter for other activities', async () => {
  const page = await openMaker({ hash: '#activities=blending' });
  const { $, seen, d } = page;
  try {
    $('next-1').click();
    expect(seen('word-start-filter')).toBe(false);
    $('back-2').click();
    d.querySelector('input[value="spelling_bee"]').click();
    $('next-1').click();
    $('f-word-start-filter').click();
    page.choose('mode', 'own');
    page.set('f-own', 'assist, cat');
    await page.until(() => seen('word-start-review'), 'the teacher warning');
    expect(seen('word-start-keep')).toBe(false);
    expect($('word-start-warning').textContent).toContain('filter is off');
    $('next-2').click();
    await page.ready();
    expect(seen('summary')).toBe(true);
    const file = page.built();
    await page.open('practice.html', file);
    expect(seen('step-1')).toBe(true);
    $('next-1').click();
    expect(seen('step-2')).toBe(true);
    expect($('f-word-start-filter').checked).toBe(true);
    expect(seen('word-start-keep')).toBe(true);
    $('f-keep-word-starts').click();
    $('next-2').click();
    await page.ready();
    expect(seen('summary')).toBe(true);
  } finally { page.dom.window.close(); }
}, 30000);
