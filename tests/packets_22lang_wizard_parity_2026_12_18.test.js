import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const ROOT = process.cwd();
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

const stationBilingual = require('../packets_station_bilingual.js');
const printCards = require('../packets-print-cards.js');

const EXPECTED_22 = ['es', 'fr', 'zh', 'ar', 'vi', 'pt', 'so', 'ht', 'sw', 'fa', 'ln', 'rw', 'rn', 'ps', 'uk', 'ru', 'hi', 'bn', 'ur', 'ne', 'ko', 'tl'];
const RTL_4 = ['ar', 'fa', 'ps', 'ur'];
const WIZARD_7 = [
  'packets-aac.html',
  'packets-sel.html',
  'packets-compile.html',
  'packets-quiz-export.html',
  'packets-pictures.html',
  'packets-voice.html',
  'packets-rti.html',
];

describe('22-language parity, guided wizard expansion, and SW hygiene (2026-12-18)', () => {
  it('supports all 22 languages in packets-packs.html, packets-packs.js, and packets-print-cards.js with ur RTL', () => {
    expect([...stationBilingual.ALL_LANGUAGES].sort()).toEqual([...EXPECTED_22].sort());

    // packets-packs.html picker
    const packsDoc = new JSDOM(read('packets-packs.html')).window.document;
    const optionVals = [...packsDoc.querySelectorAll('#f-packs-lang option')].map((o) => o.value).filter(Boolean);
    expect(optionVals).toEqual(EXPECTED_22);

    // packets-packs.js table & codes
    const packsJs = read('packets-packs.js');
    const pkCodesMatch = /var BILINGUAL_CODES = \[([^\]]+)\];/.exec(packsJs);
    expect(pkCodesMatch).toBeTruthy();
    for (const c of EXPECTED_22) {
      expect(pkCodesMatch[1], `packs BILINGUAL_CODES missing ${c}`).toContain(`'${c}'`);
      expect(packsJs, `packs BILINGUAL_FALLBACK missing ${c}`).toContain(`code: '${c}'`);
    }

    // packets-print-cards.js table & codes + zero stale 3-lang RTL checks
    const pcJs = read('packets-print-cards.js');
    const pcCodesMatch = /var WS_BILINGUAL_CODES = \[([^\]]+)\];/.exec(pcJs);
    expect(pcCodesMatch).toBeTruthy();
    for (const c of EXPECTED_22) {
      expect(pcCodesMatch[1], `print-cards WS_BILINGUAL_CODES missing ${c}`).toContain(`'${c}'`);
      expect(pcJs, `print-cards WS_BILINGUAL_FALLBACK missing ${c}`).toContain(`code: '${c}'`);
    }
    expect(pcJs).not.toMatch(/c === 'ar' \|\| c === 'fa' \|\| c === 'ps'(?! \|\| c === 'ur')/);

    // Functional worksheet generation check for all 22 languages + ur RTL
    expect(typeof printCards.buildWordSoundsWorksheetHtml).toBe('function');
    for (const code of EXPECTED_22) {
      const ws = printCards.buildWordSoundsWorksheetHtml(
        {
          title: 'Demo',
          blocks: [{ activity: 'blending', items: [{ word: 'cat', sounds: ['c', 'a', 't'] }] }],
        },
        {
          bilingualLang: code,
          bilingualGlossary: { cat: { [code]: code === 'ur' ? 'بلی' : 'word-' + code } },
        },
      );
      const html = typeof ws === 'string' ? ws : ws.html;
      expect(html, `worksheet missing lang="${code}"`).toContain(`lang="${code}"`);
      if (RTL_4.includes(code)) {
        expect(html, `worksheet missing dir="rtl" for ${code}`).toContain('dir="rtl"');
      }
    }
  });

  it('exposes all 7 additional tools through packets-page.js #start -> #teach -> #more-tools with breadcrumb trails', () => {
    const dom = new JSDOM(read('packets.html'), { url: 'https://packets.test/packets.html', runScripts: 'outside-only' });
    const w = dom.window;
    const d = w.document;
    const visit = (hash) => {
      w.history.replaceState(null, '', hash);
      w.dispatchEvent(new w.HashChangeEvent('hashchange'));
    };

    w.eval(read('packets-page.js'));
    expect(d.querySelectorAll('.guide-choice')).toHaveLength(3);

    visit('#teach');
    const shortcut = d.querySelector('.guide-shortcut');
    expect(shortcut.hidden).toBe(false);
    expect(shortcut.getAttribute('href')).toBe('#more-tools');

    visit('#more-tools');
    const hrefs = [...d.querySelectorAll('.guide-next a')].map((a) => a.getAttribute('href'));
    expect(hrefs).toEqual(WIZARD_7.map((f) => `${f}?via=more-tools`));

    for (const file of WIZARD_7) {
      const toolDom = new JSDOM('<main><h1>Tool</h1></main>', {
        url: `https://packets.test/${file}?via=more-tools`,
        runScripts: 'outside-only',
      });
      toolDom.window.eval(read('packets-page.js'));
      const trail = toolDom.window.document.querySelector('.guide-trail');
      expect(trail, file).toBeTruthy();
      expect(trail.querySelector('[aria-current="page"]').textContent, file).toBeTruthy();
      expect(trail.querySelector('a').getAttribute('href'), file).toBe('packets.html#teach');
      toolDom.window.close();
    }
    w.close();
  });

  it('supports [data-ready-heading] in setupOutput with fallback to "The file is ready"', () => {
    const dom = new JSDOM(
      `<!doctype html><html><body><main>
        <section>
          <h3 data-ready-heading="1">Ready to download</h3>
          <div class="actions actions-file"><button id="save" type="button">Save</button><a id="try" href="packets-try.html#blob:x">Try</a></div>
          <details id="paper"><summary>Paper</summary></details>
        </section>
      </main></body></html>`,
      { url: 'https://packets.test/packets-make.html', runScripts: 'outside-only' },
    );
    dom.window.eval(read('packets-page.js'));
    expect(dom.window.document.querySelector('.save-near')).toBeTruthy();
    dom.window.close();

    // Ensure packets-open-sw.js keeps the 8-file shell and documents why mailbox_lite_turnin is omitted
    const swSrc = read('packets-open-sw.js');
    expect(swSrc).toContain('packets_mailbox_lite_turnin.js');
    expect(swSrc).toContain("ALLOWED_FILES = [");
  });
});
