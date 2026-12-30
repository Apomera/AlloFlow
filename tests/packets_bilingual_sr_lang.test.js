import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const stationBi = require('../packets_station_bilingual.js');
const iepFamily = require('../packets_iep_family.js');
const plaafp = require('../packets_plaafp.js');

describe('Bilingual Screen-Reader Pronunciation: real DOM lang & dir attributes', () => {
  it('replaces CSS ::after attr(data-bi-label) subtitles with real DOM .bi-ctrl-sub rules', () => {
    const src = readFileSync('packets_station_bilingual.js', 'utf8');
    expect(src).not.toMatch(/::after\s*\{\s*content:\s*attr\(data-bi-label\)/);
    expect(stationBi.BILINGUAL_CSS).toContain('.bi-ctrl-sub');
    expect(stationBi.BILINGUAL_CSS).toContain('.bi-ctrl-sub[dir=rtl]');
  });

  it('injects real DOM <span class="bi-ctrl-sub" lang dir> nodes on controls with zero duplication and clean English reset', () => {
    const dom = new JSDOM(`<!doctype html>
      <html lang="en"><body>
        <header id="bi-host"></header>
        <main>
          <button id="btn-start" type="button">Start</button>
          <button id="btn-next" type="button">Next</button>
          <button id="btn-check" type="button">Check</button>
          <details><summary id="sum-help">Reading tools</summary></details>
          <div id="overlay-host"></div>
        </main>
      </body></html>`, { url: 'https://school.test/' });

    const w = dom.window;
    const doc = w.document;
    const el = (tag, attrs, children) => {
      const node = doc.createElement(tag);
      if (attrs) {
        Object.keys(attrs).forEach((k) => {
          if (k === 'text') node.textContent = attrs[k];
          else if (k === 'on') {
            Object.keys(attrs[k]).forEach((ev) => node.addEventListener(ev, attrs[k][ev]));
          } else if (attrs[k] != null) node.setAttribute(k, String(attrs[k]));
        });
      }
      if (Array.isArray(children)) {
        children.forEach((c) => {
          if (typeof c === 'string') node.appendChild(doc.createTextNode(c));
          else if (c) node.appendChild(c);
        });
      }
      return node;
    };

    try {
      const biData = stationBi.bilingualBundle(['es', 'ar', 'ur'], {
        es: [{ word: 'fraction', translation: 'fracción' }],
        ar: [{ word: 'fraction', translation: 'كسر' }],
        ur: [{ word: 'fraction', translation: 'کسر' }]
      });

      const ctl = stationBi.takeHomeBilingual({ doc, el, data: biData });
      expect(ctl).toBeTruthy();
      expect(ctl.bar).toBeTruthy();
      doc.getElementById('bi-host').appendChild(ctl.bar);

      // Language bar buttons carry explicit lang & dir
      const arBtn = ctl.bar.querySelector('[data-bilingual-lang="ar"]');
      const esBtn = ctl.bar.querySelector('[data-bilingual-lang="es"]');
      const urBtn = ctl.bar.querySelector('[data-bilingual-lang="ur"]');
      const enBtn = ctl.bar.querySelector('[data-bilingual-lang=""]');
      expect(arBtn.getAttribute('lang')).toBe('ar');
      expect(arBtn.getAttribute('dir')).toBe('rtl');
      expect(esBtn.getAttribute('lang')).toBe('es');
      expect(esBtn.getAttribute('dir')).toBe('ltr');

      // Switch to Spanish (LTR)
      esBtn.click();
      const startBtn = doc.getElementById('btn-start');
      const startSubs = startBtn.querySelectorAll('.bi-ctrl-sub');
      expect(startSubs).toHaveLength(1);
      expect(startSubs[0].getAttribute('lang')).toBe('es');
      expect(startSubs[0].getAttribute('dir')).toBe('ltr');
      expect(startSubs[0].textContent.trim().length).toBeGreaterThan(0);

      // Calling syncChrome() repeatedly produces ZERO duplication and preserves original English text matching
      if (typeof ctl.syncChrome === 'function') {
        ctl.syncChrome();
        ctl.syncChrome();
      } else {
        esBtn.click();
        esBtn.click();
      }
      expect(startBtn.querySelectorAll('.bi-ctrl-sub')).toHaveLength(1);

      // Switch to Arabic (RTL)
      arBtn.click();
      const arSubs = startBtn.querySelectorAll('.bi-ctrl-sub');
      expect(arSubs).toHaveLength(1);
      expect(arSubs[0].getAttribute('lang')).toBe('ar');
      expect(arSubs[0].getAttribute('dir')).toBe('rtl');
      expect(arSubs[0].textContent.trim().length).toBeGreaterThan(0);

      // Overlay banner and glossary items carry explicit lang & dir
      if (typeof ctl.overlay === 'function') {
        const ovHost = doc.getElementById('overlay-host');
        const ov = ctl.overlay(ovHost, { screen: 'home', text: 'Practice your fraction skills.' });
        if (ov && typeof ov.paint === 'function') ov.paint();
        const arNodes = ovHost.querySelectorAll('[lang="ar"][dir="rtl"]');
        expect(arNodes.length).toBeGreaterThan(0);
      }

      // Switch to Urdu (RTL)
      urBtn.click();
      const urSubs = startBtn.querySelectorAll('.bi-ctrl-sub');
      expect(urSubs).toHaveLength(1);
      expect(urSubs[0].getAttribute('lang')).toBe('ur');
      expect(urSubs[0].getAttribute('dir')).toBe('rtl');

      // Return to English: all .bi-ctrl-sub nodes cleaned up completely
      enBtn.click();
      expect(doc.querySelectorAll('.bi-ctrl-sub')).toHaveLength(0);
      expect(startBtn.textContent.trim()).toBe('Start');

      // Verify picker control native language names carry explicit lang and dir
      const pickerWrap = doc.createElement('div');
      const picker = stationBi.createBilingualPickerControl(doc, { initial: ['es', 'ar'] });
      pickerWrap.appendChild(picker.node);
      const arPickerLabel = pickerWrap.querySelector('[lang="ar"][dir="rtl"]');
      expect(arPickerLabel).not.toBeNull();
    } finally {
      w.close();
    }
  });

  it('adds explicit lang and dir attributes across translated runs in packets_iep_family.js', () => {
    expect(typeof iepFamily.dirOf).toBe('function');
    expect(iepFamily.dirOf('es')).toBe('ltr');
    expect(iepFamily.dirOf('ar')).toBe('rtl');
    expect(iepFamily.dirOf('ur')).toBe('rtl');
    expect(typeof iepFamily.preview).toBe('function');

    const arPreview = iepFamily.preview('ar');
    expect(arPreview.code).toBe('ar');
    expect(arPreview.dir).toBe('rtl');
    expect(arPreview.title.length).toBeGreaterThan(0);
    expect(arPreview.ask.length).toBeGreaterThan(0);

    const sampleData = {
      draft: 'Student completed 24 practice items with 88% first-try accuracy.',
      strengths: ['Reads CVC words accurately'],
      nextSteps: ['Practice multisyllabic decoding'],
      supports: ['Audio read-aloud'],
      metrics: [{ label: 'Accuracy', value: '88%' }],
      dates: '2026-10-01 to 2026-10-31',
      count: 3
    };

    const arHtml = iepFamily.build(sampleData, 'ar');
    const arDom = new JSDOM(arHtml);
    const arDoc = arDom.window.document;
    try {
      expect(arDoc.documentElement.getAttribute('lang')).toBe('ar');
      expect(arDoc.documentElement.getAttribute('dir')).toBe('rtl');
      const h1 = arDoc.querySelector('h1');
      expect(h1.getAttribute('lang')).toBe('ar');
      expect(h1.getAttribute('dir')).toBe('rtl');
      const enRuns = [...arDoc.querySelectorAll('[lang="en"]')];
      expect(enRuns.length).toBeGreaterThan(0);
      for (const el of enRuns) {
        expect(el.getAttribute('dir')).toBe('ltr');
      }
    } finally {
      arDom.window.close();
    }

    const esHtml = iepFamily.build(sampleData, 'es');
    const esDom = new JSDOM(esHtml);
    const esDoc = esDom.window.document;
    try {
      expect(esDoc.documentElement.getAttribute('lang')).toBe('es');
      expect(esDoc.documentElement.getAttribute('dir')).toBe('ltr');
      expect(esDoc.querySelector('h1').getAttribute('lang')).toBe('es');
      expect(esDoc.querySelector('h1').getAttribute('dir')).toBe('ltr');
    } finally {
      esDom.window.close();
    }
  });

  it('adds explicit lang and dir on family language selector, translated family notes, glossary, and passages in packets_plaafp.js', () => {
    const dom = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>', {
      url: 'https://school.test/'
    });
    const w = dom.window;
    const doc = w.document;
    try {
      w.AlloIepFamily = iepFamily;
      const host = doc.getElementById('host');
      const data = {
        draft: 'Learner demonstrated strong decoding across 3 practice sessions.',
        strengths: ['Short vowels'],
        nextSteps: ['Long vowels'],
        supports: ['Visual cues'],
        metrics: [],
        dates: '2026-10-01',
        count: 3
      };

      plaafp.mount(host, data, {
        doc,
        win: w,
        family: iepFamily,
        glossary: [
          { word: 'blend', translation: 'mezclar', lang: 'es', dir: 'ltr' },
          { word: 'vowel', translation: 'حرف علة', lang: 'ar', dir: 'rtl' }
        ],
        passages: [
          { title: 'Nota familiar', text: 'Practique cinco minutos al día.', lang: 'es', dir: 'ltr' },
          { title: 'ملاحظة للأسرة', text: 'تدرّب خمس دقائق يومياً.', lang: 'ar', dir: 'rtl' }
        ]
      });

      const select = host.querySelector('select');
      expect(select).not.toBeNull();
      const arOpt = [...select.options].find((o) => o.value === 'ar');
      expect(arOpt).toBeTruthy();
      expect(arOpt.getAttribute('lang')).toBe('ar');
      expect(arOpt.getAttribute('dir')).toBe('rtl');

      // Translated glossary and passage runs carry explicit lang & dir
      const esGloss = host.querySelector('[lang="es"][dir="ltr"]');
      const arGloss = host.querySelector('[lang="ar"][dir="rtl"]');
      expect(esGloss).not.toBeNull();
      expect(arGloss).not.toBeNull();

      // Selecting Arabic updates live family note with explicit lang="ar" dir="rtl"
      select.value = 'ar';
      select.dispatchEvent(new w.Event('change', { bubbles: true }));
      const note = host.querySelector('.af-iep-family-note');
      expect(note).not.toBeNull();
      expect(note.hidden).toBe(false);
      expect(note.getAttribute('lang')).toBe('ar');
      expect(note.getAttribute('dir')).toBe('rtl');
      expect(note.textContent.trim().length).toBeGreaterThan(0);

      // Adjacent inline status spans exist for copy & family sheet buttons
      const statuses = host.querySelectorAll('.inline-action-status[aria-live="polite"]');
      expect(statuses.length).toBeGreaterThanOrEqual(2);

      // Zero inline style attributes
      expect(host.querySelectorAll('[style]')).toHaveLength(0);
    } finally {
      w.close();
    }
  });
});
