import { describe, it, expect } from 'vitest';
import path from 'node:path';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const ROOT = process.cwd();
const engine = require(path.join(ROOT, 'packets_story_trail.js'));

describe('Story Trail Wave 36 — Interactive Retell Anchor Re-Read, Classroom Anthology Parity & Valley Passport Fluency Milestones', () => {
  it('prints all 15 Fluent passages in buildPrintableAnthologyHtml with word counts, paragraph breaks, calm fluency strip, and strict CSP', () => {
    const dom = new JSDOM('<!doctype html><html><body></body></html>');
    const html = engine.buildPrintableAnthologyHtml('read-fluent', dom.window.document);
    expect(html).toContain("script-src 'none'");
    expect(html).not.toMatch(/<script\b/i);
    const pages = html.match(/data-st-anthology-page="/g) || [];
    expect(pages).toHaveLength(15);
    expect(html).toContain('data-st-passage-id="read45"');
    expect(html).toContain('data-st-anthology-word-count="1"');
    expect(html).toContain('175 words');
    expect(html).toContain('data-st-anthology-para-break="1"');
    expect(html).toContain('data-st-anthology-fluency="1"');
  });

  it('surfaces Fluency & Oral Retell Milestones in buildValleyPassportHtml under strict CSP', () => {
    const dom = new JSDOM('<!doctype html><html><body></body></html>');
    const st = {
      day: 4,
      fluencyChecks: [
        { passageId: 'read45', title: 'How curb cuts redesigned sidewalks for everyone', wordsRead: 175, elapsedSec: 82, wcpm: 128, paceBand: 'Fluent & Expressive', rubric: ['accuracy', 'phrasing'] },
      ],
      retoldPassages: ['read45', 'read41'],
    };
    const html = engine.buildValleyPassportHtml(st, dom.window.document);
    expect(html).toContain("script-src 'none'");
    expect(html).not.toMatch(/<script\b/i);
    expect(html).toContain('data-st-passport-fluency="1"');
    expect(html).toContain('Latest estimate 128 WPM');
    expect(html).not.toContain('WCPM');
    expect(html).toContain('2 practiced');
  });

  it('renders interactive Retell Anchor buttons that jump to and highlight proved evidence sentences during Retell', () => {
    const dom = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>', {
      url: 'http://127.0.0.1/packets-story-trail.html',
    });
    const { window } = dom;
    const doc = window.document;
    const host = doc.getElementById('host');
    const ctrl = engine.mountStoryTrail(host, {
      initialConfig: { subject: 'phonics', words: 'ship, chip', listening: 'read45', seed: 'w36-retell' },
    });

    host.querySelector('[data-st-action="listen-library"]').click();
    const dlg = doc.querySelector('dialog[open].st-listen-room');
    const task45 = engine.listeningTask('read45');

    for (let qi = 0; qi < task45.data.questions.length; qi++) {
      dlg.querySelector(`[data-st-listen-line="${task45.data.questions[qi][0]}"]`).click();
      dlg.querySelector('[data-st-practice="listen-next"]').click();
    }

    const anchor0 = dlg.querySelector('[data-st-retell-anchor="2"]');
    expect(anchor0).toBeTruthy();
    expect(anchor0.tagName).toBe('BUTTON');
    anchor0.click();
    expect(anchor0.getAttribute('aria-current')).toBe('true');
    const line2 = dlg.querySelector('[data-st-listen-line="2"]');
    expect(line2.classList.contains('st-listen-current')).toBe(true);
    ctrl.destroy();
  });
});
