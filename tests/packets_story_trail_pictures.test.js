// Paints every picture in the Story Trail listening library. All the scenes share
// one set of drawing helpers, so a new scene can break an older one.
import { beforeAll, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { JSDOM } from 'jsdom';

const BAD = /NaN|undefined|Infinity|\[object/;
let doc;
let api;

beforeAll(() => {
  const dom = new JSDOM('<!doctype html><html><head></head><body></body></html>', { runScripts: 'outside-only', url: 'https://example.test/' });
  dom.window.eval(readFileSync(resolve(process.cwd(), 'packets_story_trail.js'), 'utf8'));
  api = dom.window.AlloPacketStoryTrail;
  doc = dom.window.document;
}, 240000);

// Gradient ids count up with every picture, so leave them out of comparisons.
const plain = (svg) => svg.outerHTML.replace(/st-[a-z]+-[\w-]*\d+[\w-]*/g, 'id');
const numbers = (svg) => Array.from(svg.querySelectorAll('text')).map((node) => node.textContent);

describe('Story Trail pictures', () => {
  it('paints every sentence of every passage, at any moment', () => {
    const ids = Array.from({ length: 30 }, (_, i) => `read${i + 1}`);
    ids.forEach((id) => {
      const task = api.listeningTask(id);
      const { marks, duration } = task.data;
      const stills = new Set();
      marks.forEach((start, line) => {
        // The three oldest passages do not list their full length.
        const end = marks[line + 1] || duration || start + 3.6;
        const frame = api.readingFrame(doc, task, line);
        const early = start + (end - start) * 0.3;
        frame.seek(early);
        const first = frame.svg.outerHTML;
        expect(first, `${id} sentence ${line + 1}`).not.toMatch(BAD);
        frame.still();
        expect(frame.svg.outerHTML, `${id} sentence ${line + 1}, end`).not.toMatch(BAD);
        stills.add(plain(frame.svg));
        // Going back to a moment draws exactly the same picture.
        frame.seek(early);
        expect(frame.svg.outerHTML === first, `${id} sentence ${line + 1}, again`).toBe(true);
      });
      expect(stills.size, `${id} has its own picture for each sentence`).toBe(marks.length);
    });
  }, 240000);

  it('shows the amounts of each Math story and keeps the answer for the end', () => {
    for (let i = 1; i <= 12; i += 1) {
      const id = `math${i}`;
      const task = api.listeningTask(id);
      const [, , a, op, b] = task.data;
      const answer = String(op === '×' ? a * b : op === '+' ? a + b : a - b);
      const before = api.buildMathStoryScene(doc, task, false);
      const after = api.buildMathStoryScene(doc, task, true);
      const shown = (svg) => numbers(svg).map((text) => text.replace(/ (ft|in all)$/, ''));
      expect(before.outerHTML, id).not.toMatch(BAD);
      expect(after.outerHTML, id).not.toMatch(BAD);
      expect(shown(before), id).toContain('?');
      expect(shown(before), id).not.toContain(answer);
      expect(shown(after), id).toContain(answer);
      expect(shown(after), id).not.toContain('?');
      // A story gives a start and a change, or one group and how many groups.
      const given = shown(before);
      expect(given.includes(String(a)) || given.includes(String(b)), id).toBe(true);
    }
  }, 60000);
});
