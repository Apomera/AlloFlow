'use strict';

import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(__dirname, '..');
const StationBilingual = require(path.join(ROOT, 'packets_station_bilingual.js'));
const FamilyNote = require(path.join(ROOT, 'packets_family_note.js'));

function read(rel) {
  return fs.readFileSync(path.join(ROOT, rel), 'utf8');
}

describe('Sprint 33: 14-Studio Master CSP/RTL/22-Language/Family-Note & Larger-Text (A+) Gate', () => {
  it('verifies strict CSP, zero inline styles/handlers, zero innerHTML, forced-colors, and focus-visible across all 14 studios + both planners', () => {
    const pages = [
      ['packets-chain-teach.html', 'packets-chain-teach.css', 'packets_chain_teach_studio.js'],
      ['packets-spelling-teach.html', 'packets-spelling-teach.css', 'packets_spelling_teach_studio.js'],
      ['packets-morphology-teach.html', 'packets-morphology-teach.css', 'packets_morphology_teach_studio.js'],
      ['packets-vocab-teach.html', 'packets-vocab-teach.css', 'packets_vocab_teach_studio.js'],
      ['packets-fluency-teach.html', 'packets-fluency-teach.css', 'packets_fluency_teach_studio.js'],
      ['packets-sentence-teach.html', 'packets-sentence-teach.css', 'packets_sentence_teach_studio.js'],
      ['packets-math-teach.html', 'packets-math-teach.css', 'packets_math_teach_studio.js'],
      ['packets-place-value-teach.html', 'packets-place-value-teach.css', 'packets_place_value_teach_studio.js'],
      ['packets-number-line-teach.html', 'packets-number-line-teach.css', 'packets_number_line_teach_studio.js'],
      ['packets-area-model-teach.html', 'packets-area-model-teach.css', 'packets_area_model_teach_studio.js'],
      ['packets-time-teach.html', 'packets-time-teach.css', 'packets_time_teach_studio.js'],
      ['packets-word-problem-teach.html', 'packets-word-problem-teach.css', 'packets_word_problem_teach_studio.js'],
      ['packets-fraction-teach.html', 'packets-fraction-teach.css', 'packets_fraction_teach_studio.js'],
      ['packets-balance-teach.html', 'packets-balance-teach.css', 'packets_balance_teach_studio.js'],
      ['packets-lesson-block.html', 'packets-lesson-block.css', 'packets_lesson_block.js'],
      ['packets-week-planner.html', 'packets-week-planner.css', 'packets_week_planner.js']
    ];

    for (const [htmlFile, cssFile, jsFile] of pages) {
      const html = read(htmlFile);
      const expectedConnect = htmlFile === 'packets-vocab-teach.html' ? "connect-src 'self'" : "connect-src 'none'";
      // 2026-12-18 / 2026-12-23: all 14 live DI teaching studios lazy-load per-studio shards via
      // packets_di_audio_refresher.js (no eager 5.28 MiB packets_di_audio_bank.js) and keep media-src data: blob:.
      const spoken = htmlFile.endsWith('-teach.html');
      expect(html.includes('packets_di_audio_bank.js'), htmlFile + ' no eager audio bank').toBe(false);
      expect(html.includes('packets_di_audio_refresher.js'), htmlFile + ' lazy audio refresher').toBe(spoken);
      const hasDataImg = /packets-(?:math|place-value|number-line|area-model|time|word-problem|fraction|balance)-teach\.html|packets-(?:lesson-block|week-planner)\.html/.test(htmlFile);
      expect(html, htmlFile + ' CSP').toContain("content=\"default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'" + (hasDataImg ? ' data:' : '') + '; ' + (spoken ? 'media-src data: blob:; ' : '') + expectedConnect + "; form-action 'none'; base-uri 'none'\"");
      expect(html, htmlFile + ' referrer').toContain('<meta name="referrer" content="no-referrer">');
      expect(html, htmlFile + ' product-name').toContain('<span id="product-name">AlloFlow Packets</span>');
      expect(html, htmlFile + ' packets-page.js').toContain('<script src="packets-page.js" defer></script>');
      expect(html, htmlFile + ' no inline style').not.toMatch(/\sstyle=/i);
      expect(html, htmlFile + ' no inline handler').not.toMatch(/\son[a-z]+=/i);

      const js = read(jsFile);
      expect(js, jsFile + ' no innerHTML').not.toMatch(/\.innerHTML\b|\.outerHTML\b|insertAdjacentHTML/);
      expect(js, jsFile + ' no eval').not.toMatch(/\beval\(|new Function\(/);

      const css = read(cssFile);
      expect(css, cssFile + ' forced-colors').toContain('forced-colors: active');
      expect(css, cssFile + ' focus-visible').toContain(':focus-visible');
    }
  });

  it('renders authentic Arabic RTL translations (zero English fallback) and toggles Larger text (A+) across all 6 newer studios', () => {
    const specs = [
      { html: 'packets-place-value-teach.html', js: 'packets_place_value_teach_studio.js', prefix: 'pv' },
      { html: 'packets-area-model-teach.html', js: 'packets_area_model_teach_studio.js', prefix: 'am' },
      { html: 'packets-time-teach.html', js: 'packets_time_teach_studio.js', prefix: 'tm' },
      { html: 'packets-balance-teach.html', js: 'packets_balance_teach_studio.js', prefix: 'bs' },
      { html: 'packets-number-line-teach.html', js: 'packets_number_line_teach_studio.js', prefix: 'nl' },
      { html: 'packets-morphology-teach.html', js: 'packets_morphology_teach_studio.js', prefix: 'mt' }
    ];

    for (const s of specs) {
      const api = require(path.join(ROOT, s.js));
      const dom = new JSDOM(read(s.html), { url: 'https://packets.example.test/' + s.html });
      dom.window.AlloPacketStationBilingual = StationBilingual;
      dom.window.AlloPacketFamilyNote = FamilyNote;
      api.mount(dom.window.document, dom.window);

      const doc = dom.window.document;
      const langSel = doc.getElementById(s.prefix + '-home-lang');
      langSel.value = 'ar';
      doc.getElementById(s.prefix + '-start').click();

      const bar = doc.getElementById(s.prefix + '-bilingual-bar');
      expect(bar.hidden, s.prefix + ' bar visible').toBe(false);
      expect(bar.getAttribute('dir'), s.prefix + ' RTL dir').toBe('rtl');
      // Must contain genuine Arabic script beyond just the language name
      const afterColon = String(bar.textContent || '').split(':').slice(1).join(':');
      expect(afterColon, s.prefix + ' genuine Arabic prompt').toMatch(/[\u0600-\u06FF]{4,}/);

      const sizeBtn = doc.getElementById(s.prefix + '-text-size');
      expect(sizeBtn, s.prefix + ' A+ button exists').toBeTruthy();
      sizeBtn.click();
      expect(doc.body.classList.contains(s.prefix + '-text-lg'), s.prefix + ' text-lg class').toBe(true);
      expect(sizeBtn.getAttribute('aria-pressed')).toBe('true');
      expect(sizeBtn.textContent).toBe('Normal text (A)');
    }
  });

  it('includes translated family_note_heading, family_note body, and offline_badge in single and batch Family Practice Notes', () => {
    const esSingle = FamilyNote.buildFamilyPracticeNoteHtml({
      title: 'Fraction Comparison',
      studioLabel: 'Fraction Studio',
      items: [{ primary: '3/4 > 2/3', secondary: 'Compare to 1/2' }],
      homeLang: 'es',
      stationBilingual: StationBilingual
    });
    expect(esSingle).toContain('Nota para la familia');
    expect(esSingle).toContain('Sin internet · Sin cuenta · Sin IA');
    expect(esSingle).toContain('lang="es"');
    expect(esSingle).not.toContain('dir="rtl"');

    const arBatch = FamilyNote.buildBatchFamilyNotesHtml([
      { title: 'Group A', studioLabel: 'Weekly Rotation', items: [{ primary: 'Mon: Morphology' }] }
    ], { homeLang: 'ar', stationBilingual: StationBilingual });
    expect(arBatch).toContain('dir="rtl"');
    expect(arBatch).toContain('lang="ar"');
    expect(arBatch).toMatch(/[\u0600-\u06FF]{8,}/);
    expect(arBatch).toContain("script-src 'none'");
  });
});
