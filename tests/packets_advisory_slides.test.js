import { describe, it, expect } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
const require = createRequire(import.meta.url);
const lib = require('../packets_sel_scope_sequence.js');
const bands = lib.GRADE_BANDS.map(b => b.id);
const options = { sequence: 'regulation' };
const phases = ['Warm-up', 'Read-aloud frame', 'Practice activity', 'Closing choice'];
const key = (k, extra) => document.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true, ...extra }));

describe('Advisory slide decks and Tier 3 practice', () => {
  it('makes a script-free four-slide handout for all 126 grade and week combinations', () => {
    for (const grade of bands) {
      const lessons = [...lib.listWeeks(grade), ...Array.from({ length: 12 }, (_, i) => lib.regulationLesson(i + 1, grade))];
      expect(lessons).toHaveLength(42);
      for (const lesson of lessons) {
        const slides = lib.slides(lesson);
        expect(slides.map(s => s.phase)).toEqual(phases);
        expect(slides.every(s => s.minutes > 0 && s.text.length > 25)).toBe(true);
        expect(slides.reduce((n, s) => n + s.minutes, 0)).toBe(lesson.durationMin);
        const html = lib.deckHtml(lesson);
        expect(html).toContain("script-src 'none'");
        expect(html).not.toMatch(/<script|\son\w+\s*=|https?:\/\/|<iframe|<input|<form|<textarea|\b(?:undefined|NaN)\b/i);
        expect(html.match(/<section class="af-board af-paper"/g)).toHaveLength(4);
        expect(html).toContain('href="#slide-4"');
        expect(html).toContain('Start again');
        if (lesson.staff) expect(html).not.toContain(lesson.staff);
      }
    }
  });
  it('covers all seven regulation tools and keeps adult guidance in every staff guide', () => {
    const links = new Set();
    for (const grade of bands) {
      const pacing = lib.buildFullYearScopeTableHtml(grade, options);
      expect(pacing.match(/<tr>/g)).toHaveLength(13);
      for (let i = 1; i <= 12; i++) {
        const lesson = lib.regulationLesson(i, grade);
        links.add(lesson.linkedToolId);
        const script = lib.buildScriptedLessonGuideHtml(i, grade, options);
        expect(script).not.toMatch(/<script|undefined|NaN/);
        const doc = new DOMParser().parseFromString(script, 'text/html');
        expect(doc.body.textContent).toContain(lesson.staff);
        expect(doc.body.textContent).toContain(lesson.linkedToolName);
        expect(pacing).toContain('W' + i + '</strong>');
        expect(new Set(bands.map(b => lib.regulationLesson(i, b).warmUp)).size).toBe(3);
      }
    }
    expect(links).toEqual(new Set(['windowOfTolerance', 'tipp', 'somaticReset', 'thoughtRecord', 'bigFeelings', 'safety', 'behaviorLens']));
    expect(() => lib.regulationLesson(13, 'K-5')).toThrow();
    const lesson = lib.regulationLesson(4, 'K-5');
    const hostile = lib.deckHtml({ ...lesson, title: '<script>document.title="x"</script>', scriptedPrompt: '<img src=x onerror=alert()>' });
    expect(new DOMParser().parseFromString(hostile, 'text/html').querySelector('img,script')).toBeNull();
  });
  it('traps focus on the board, handles paging, closes completely and never opens Behavior Lens', () => {
    document.body.innerHTML = '<main><div id="slot"></div></main><div id="already" inert></div>';
    const opened = [];
    const dispose = lib.mount(document.querySelector('#slot'), id => opened.push(id));
    const pick = code => document.getElementById('sel-hub-scope-' + code);
    const choose = (code, v) => { pick(code).value = v; pick(code).dispatchEvent(new Event('change')); };
    choose('sequence', 'regulation');
    expect(pick('week').options.length).toBe(12);
    expect(pick('family').hidden).toBe(true);
    choose('week', '8');
    expect(pick('tool').hidden).toBe(true);
    pick('tool').click();
    expect(opened).toEqual([]);
    choose('week', '4');
    pick('tool').click();
    expect(opened).toEqual(['tipp']);
    const start = pick('present');
    start.click();
    const board = document.querySelector('.af-live');
    expect(document.activeElement).toBe(board);
    expect(document.querySelector('main').hasAttribute('inert')).toBe(true);
    const current = () => board.querySelector('h2').textContent.split(' · ')[0];
    key('ArrowLeft');
    expect(current()).toBe(phases[0]);
    key('ArrowRight');
    expect(current()).toBe(phases[1]);
    key('PageDown');
    expect(current()).toBe(phases[2]);
    key('PageUp');
    expect(current()).toBe(phases[1]);
    key('Home');
    expect(current()).toBe(phases[0]);
    key('End');
    expect(current()).toBe(phases[3]);
    key('Tab', { shiftKey: true });
    expect(document.activeElement.textContent).toBe('Exit');
    key('Tab');
    expect(document.activeElement.textContent).toBe('Back');
    key('Escape');
    expect(document.activeElement).toBe(start);
    expect(document.querySelector('main').hasAttribute('inert')).toBe(false);
    expect(document.querySelector('#already').hasAttribute('inert')).toBe(true);
    choose('sequence', 'advisory');
    expect(pick('family').hidden).toBe(false);
    start.click();
    dispose();
    expect(document.querySelector('.af-live')).toBeNull();
    expect(key('ArrowRight')).toBe(true);
    document.body.replaceChildren();
  });
  it('loads on the strict Packets page with the same style rules as the lazy teacher panel', () => {
    expect(readFileSync('packets-advisory.css', 'utf8').replace(/\r/g, '').trim()).toBe(lib.styles.trim());
    const html = readFileSync('packets-sel.html', 'utf8');
    expect(html).toContain('id="sel-advisory"');
    expect(html).toContain('src="packets_sel_scope_sequence.js" defer');
    expect(html).toContain('href="packets-advisory.css"');
    expect(html).toContain("connect-src 'none'");
  });
});
