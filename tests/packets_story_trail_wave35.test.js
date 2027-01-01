import { describe, it, expect } from 'vitest';
import path from 'node:path';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const ROOT = process.cwd();
const engine = require(path.join(ROOT, 'packets_story_trail.js'));

describe('Story Trail Wave 35 — Printable Fluency & Paragraph Parity, Oral Retell Scaffold & Shelf Mastery Telemetry', () => {
  it('renders paragraph breaks, word-count badge, and strict-CSP Calm Repeated-Reading Check box in buildPrintablePassageHtml', () => {
    const dom = new JSDOM('<!doctype html><html><body></body></html>');
    const html = engine.buildPrintablePassageHtml('read45', dom.window.document);
    expect(html).toContain("script-src 'none'");
    expect(html).not.toMatch(/<script\b/i);
    expect(html).toContain('data-st-print-word-count="1"');
    expect(html).toContain('175 words');
    const pbMatches = html.match(/data-st-print-para-break="1"/g) || [];
    expect(pbMatches).toHaveLength(2);
    expect(html).toContain('data-st-print-fluency-box="1"');
    expect(html).toContain('Read 1:');
    expect(html).toContain('Read 3:');
    expect(html).toContain('Accurate words');
    expect(html).toContain('Smooth phrasing');
    expect(html).toContain('Warm expression');
  });

  it('persists oral retell mastery, builds shelf telemetry summaries, and surfaces them live in Listening Room and Progress Report', () => {
    // Pure helper unit tests
    expect(engine.normalizeRetoldPassages(['read45', 'bad-id', 'read45', '__proto__'])).toEqual(['read45']);
    const fakeState = { fluencyChecks: [], retoldPassages: [] };
    const r1 = engine.markPassageRetold(fakeState, 'read45');
    expect(r1.ok).toBe(true);
    expect(r1.added).toBe(true);
    const r2 = engine.markPassageRetold(fakeState, 'read45');
    expect(r2.added).toBe(false);
    engine.recordFluencyCheck(fakeState, { passageId: 'read45', title: 'Curb cuts', wordsRead: 175, elapsedSec: 85, wcpm: 124, band: 'fluent', rubric: ['accuracy'] });
    expect(engine.buildShelfMasterySummary('read45', fakeState)).toBe('Est. 124 WPM · 1 read · Retold ✓');

    // Live Listening Room DOM flow on read45
    const dom = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>', {
      url: 'http://127.0.0.1/packets-story-trail.html',
    });
    const { window } = dom;
    const doc = window.document;
    const host = doc.getElementById('host');
    const ctrl = engine.mountStoryTrail(host, {
      initialConfig: { subject: 'phonics', words: 'ship, chip', listening: 'read45', seed: 'w35-dom' },
    });

    host.querySelector('[data-st-action="listen-library"]').click();
    const dlg = doc.querySelector('dialog[open].st-listen-room');
    const task45 = engine.listeningTask('read45');

    // Answer all 3 comprehension questions to reach Retell
    for (let qi = 0; qi < task45.data.questions.length; qi++) {
      const lineIdx = task45.data.questions[qi][0];
      dlg.querySelector(`[data-st-listen-line="${lineIdx}"]`).click();
      dlg.querySelector('[data-st-practice="listen-next"]').click();
    }

    // 3 Text-Evidence Oral Retell Anchors render cleanly
    const anchors = dlg.querySelectorAll('[data-st-retell-anchors="1"] .st-retell-anchor-chip');
    expect(anchors).toHaveLength(3);
    expect(anchors[0].textContent).toContain('Sentence 3');

    // Mark "I retold it aloud!" + save a Fluency Check
    const retellBtn = dlg.querySelector('[data-st-retell-done="1"]');
    expect(retellBtn).toBeTruthy();
    expect(retellBtn.getAttribute('aria-pressed')).toBe('false');
    retellBtn.click();
    expect(retellBtn.getAttribute('aria-pressed')).toBe('true');

    dlg.querySelector('[data-st-open-fluency="1"]').click();
    const panel = dlg.querySelector('[data-st-fluency-panel="1"]');
    panel.querySelector('[data-st-fluency-start="1"]').click();
    panel.querySelector('[data-st-fluency-stop="1"]').click();
    panel.querySelector('[data-st-fluency-save="1"]').click();

    // An instant start and stop records a reflection without inventing a reading rate.
    const metaEl = dlg.querySelector('[data-st-listen-card="read45"] [data-st-listen-card-meta="1"]');
    expect(metaEl).toBeTruthy();
    expect(metaEl.hidden).toBe(false);
    expect(metaEl.textContent).toContain('1 read');
    expect(metaEl.textContent).not.toMatch(/WC?PM/);
    expect(metaEl.textContent).toContain('Retold ✓');

    // Backup roundtrip preserves retoldPassages
    const bk = ctrl.exportBackupJson();
    ctrl.resetCottage();
    expect(ctrl.importBackupJson(bk).ok).toBe(true);
    expect(ctrl.getCottageState().retoldPassages).toEqual(['read45']);

    // Printable Progress Report surfaces oral retell count
    const repHtml = engine.buildPrintableProgressReportHtml(null, ctrl.getCottageState(), { doc });
    expect(repHtml).toContain('Oral retells practiced: 1');
    expect(repHtml).toContain("script-src 'none'");
    ctrl.destroy();
  });
});
