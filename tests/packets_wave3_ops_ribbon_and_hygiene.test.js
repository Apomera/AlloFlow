// Wave 3 verification suite:
// Classroom ops quick-nav .sec-ribbon across all 8 teacher workflow pages (zero added CSS/JS assets),
// board/fullscreen presentation hide classes, strict CSP/inline hygiene, unique nav landmarks, and proof asset counts.
import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { JSDOM } from 'jsdom';

const ROOT = process.cwd();
const read = (file) => readFileSync(path.join(ROOT, file), 'utf8');

const CLASSROOM_OPS_PAGES = [
  { file: 'packets-class.html', expectedAssets: 39, proofFileCountWord: null, boardHide: null },
  { file: 'packets-packs.html', expectedAssets: 14, proofFileCountWord: 'fourteen', boardHide: null },
  { file: 'packets-playlist.html', expectedAssets: 23, proofFileCountWord: 'twenty-three', boardHide: null },
  {
    file: 'packets-lesson-block.html',
    expectedAssets: 14,
    proofFileCountWord: null,
    boardHide: { cls: 'lb-hide-board', css: 'packets-lesson-block.css', rule: 'body.lb-board-mode .lb-hide-board' },
  },
  {
    file: 'packets-week-planner.html',
    expectedAssets: 14,
    proofFileCountWord: null,
    boardHide: { cls: 'wk-hide-board', css: 'packets-week-planner.css', rule: 'body.wk-board-mode .wk-hide-board' },
  },
  { file: 'packets-quiz-export.html', expectedAssets: 18, proofFileCountWord: null, boardHide: null },
  {
    file: 'packets-projector.html',
    expectedAssets: 8,
    proofFileCountWord: null,
    boardHide: { cls: 'proj-chrome', css: 'packets-projector.css', rule: 'body.proj-wall-fullscreen .proj-chrome' },
  },
  { file: 'packets-desk-cards.html', expectedAssets: 9, proofFileCountWord: null, boardHide: null },
];

const EXPECTED_RIBBON_LINKS = [
  ['packets-class.html', 'Make for my class'],
  ['packets-packs.html', 'Starter Packs'],
  ['packets-playlist.html', 'Unit Playlists'],
  ['packets-lesson-block.html', 'Lesson Block'],
  ['packets-week-planner.html', 'Weekly Planner'],
  ['packets-quiz-export.html', 'Quiz & Exit Tickets'],
  ['packets-projector.html', 'Classroom Projector'],
  ['packets-desk-cards.html', 'QR Desk Cards'],
];

const BRITISH = /\b(practise|standardise|licence|colour|behaviour|favourite|centre|whilst|maths|organise|customise|programme)\b/i;

function countPageAssets(doc) {
  return 1
    + doc.querySelectorAll('script[src]').length
    + doc.querySelectorAll('link[rel="stylesheet"]').length
    + doc.querySelectorAll('link[rel="icon"]').length;
}

describe('Wave 3 — Classroom ops quick-nav .sec-ribbon across all 8 teacher workflow pages', () => {
  it('renders nav.sec-ribbon.no-print[aria-label="Classroom tools workspace"] inside <main> with all 8 links, exact aria-current, and zero broken links', () => {
    for (const spec of CLASSROOM_OPS_PAGES) {
      const { file, expectedAssets, proofFileCountWord, boardHide } = spec;
      const html = read(file);
      const doc = new JSDOM(html).window.document;

      const ribbon = doc.querySelector('main nav.sec-ribbon.no-print[aria-label="Classroom tools workspace"]');
      expect(ribbon, `${file} missing Classroom tools workspace ribbon`).toBeTruthy();
      expect(ribbon.querySelector('.sec-ribbon-label')?.textContent.trim(), `${file} ribbon label`).toBe('Classroom tools');

      if (boardHide) {
        expect(ribbon.classList.contains(boardHide.cls), `${file} ribbon carries ${boardHide.cls}`).toBe(true);
        const css = read(boardHide.css);
        expect(css, `${boardHide.css} hides ${boardHide.cls}`).toContain(boardHide.rule);
      }

      const links = [...ribbon.querySelectorAll('a[href]')];
      expect(links, `${file} ribbon link count`).toHaveLength(8);
      expect(links.map((a) => [a.getAttribute('href'), a.textContent.trim()]), `${file} ribbon links`).toEqual(EXPECTED_RIBBON_LINKS);

      const current = links.filter((a) => a.getAttribute('aria-current') === 'page');
      expect(current, `${file} exactly one aria-current="page" in ribbon`).toHaveLength(1);
      expect(current[0].getAttribute('href'), `${file} aria-current matches filename`).toBe(file);

      for (const a of doc.querySelectorAll('main a[href]')) {
        const raw = a.getAttribute('href') || '';
        if (!raw || raw.startsWith('#') || raw === './' || /^https?:\/\//i.test(raw)) continue;
        const clean = raw.split('#')[0].split('?')[0];
        expect(existsSync(path.join(ROOT, clean)), `${file} broken local link ${raw}`).toBe(true);
      }

      // Asset counts and proof drawer file counts remain unchanged
      expect(countPageAssets(doc), `${file} total asset count unchanged`).toBe(expectedAssets);
      if (proofFileCountWord) {
        expect(doc.querySelector('details.proof #file-count')?.textContent.trim(), `${file} proof #file-count preserved`).toBe(proofFileCountWord);
      }

      // Ribbon copy uses American spelling and clean tone
      expect(ribbon.textContent, `${file} ribbon American spelling`).not.toMatch(BRITISH);
      expect(ribbon.textContent, `${file} ribbon no exclamation marks`).not.toContain('!');
    }
  });

  it('preserves strict CSP, zero inline scripts/styles/handlers, unique nav landmarks, clean headings, and print-hide CSS across all 8 pages', () => {
    const baseCss = read('packets.css');
    expect(baseCss).toContain('.sec-ribbon {');
    expect(baseCss).toMatch(/@media print\s*\{[\s\S]*\.sec-ribbon/);

    for (const { file } of CLASSROOM_OPS_PAGES) {
      const html = read(file);
      const doc = new JSDOM(html).window.document;

      const csp = doc.querySelector('meta[http-equiv="Content-Security-Policy"]')?.getAttribute('content') || '';
      expect(csp, `${file} strict default-src`).toContain("default-src 'none'");
      expect(csp, `${file} strict script-src`).toContain("script-src 'self'");
      expect(csp, `${file} strict style-src`).toContain("style-src 'self'");

      expect(doc.querySelectorAll('script:not([src])'), `${file} zero inline scripts`).toHaveLength(0);
      expect(doc.querySelectorAll('style'), `${file} zero inline style blocks`).toHaveLength(0);
      expect(html, `${file} zero inline style attributes`).not.toMatch(/\sstyle\s*=/i);
      expect(html, `${file} zero inline event handlers`).not.toMatch(/\son[a-z]+\s*=/i);

      // Unique labeled <nav> landmarks across the page
      const navLabels = [...doc.querySelectorAll('nav')].map((n) => (n.getAttribute('aria-label') || '').trim());
      expect(navLabels.every(Boolean), `${file} every <nav> has aria-label`).toBe(true);
      expect(new Set(navLabels).size, `${file} unique <nav> aria-label values`).toBe(navLabels.length);

      // Clean heading hierarchy & <noscript> inside <main>
      expect(doc.querySelectorAll('h1'), `${file} single h1`).toHaveLength(1);
      const levels = [...doc.querySelectorAll('h1,h2,h3,h4,h5,h6')].map((h) => Number(h.tagName[1]));
      for (let i = 1; i < levels.length; i++) {
        expect(levels[i], `${file} heading skip at index ${i}`).toBeLessThanOrEqual(levels[i - 1] + 1);
      }
      expect(doc.querySelector('main noscript'), `${file} has <noscript> inside <main>`).toBeTruthy();
    }
  });

  it('clears active setInterval timers on pagehide in packets-projector.js and packets_pathway_passage.js', async () => {
    // 1. packets-projector.js
    const projDom = new JSDOM(read('packets-projector.html'), {
      url: 'https://packets.test/packets-projector.html',
      runScripts: 'outside-only',
    });
    const pw = projDom.window;
    const clearedProj = [];
    let nextProjId = 100;
    pw.setInterval = () => ++nextProjId;
    pw.clearInterval = (id) => { clearedProj.push(id); };
    try {
      vm.runInContext(read('packets-projector.js'), projDom.getInternalVMContext(), { filename: 'packets-projector.js' });
      const toggleBtn = pw.document.getElementById('proj-timer-toggle');
      toggleBtn.click();
      expect(toggleBtn.textContent).toBe('Pause calm timer');
      expect(nextProjId).toBe(101);
      pw.dispatchEvent(new pw.Event('pagehide'));
      expect(clearedProj).toContain(101);
      expect(toggleBtn.textContent).toBe('Start calm timer');
    } finally {
      pw.close();
    }

    // 2. packets_pathway_passage.js
    const passDom = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>', {
      url: 'https://packets.test/packets-pathway.html',
      runScripts: 'outside-only',
    });
    const gw = passDom.window;
    const clearedPass = [];
    let nextPassId = 200;
    let pausedCount = 0;
    gw.setInterval = () => ++nextPassId;
    gw.clearInterval = (id) => { clearedPass.push(id); };
    gw.fetch = async (url) => ({
      ok: true,
      json: async () => (String(url).endsWith('index.json')
        ? { passages: { p1: { file: 'p1.json' } } }
        : { passageId: 'p1', texts: { s_0_0: 'Hello world.' }, clips: { s_0_0: 'data:audio/mpeg;base64,AA==' } }),
    });
    gw.Audio = function FakeAudio() {
      this.paused = false;
      this.currentTime = 0;
      this.duration = 1;
      this.play = () => {
        if (typeof this.onplaying === 'function') this.onplaying();
        return Promise.resolve();
      };
      this.pause = () => {
        this.paused = true;
        pausedCount += 1;
      };
    };
    try {
      vm.runInContext(read('packets_pathway_passage.js'), passDom.getInternalVMContext(), { filename: 'packets_pathway_passage.js' });
      const d = gw.document;
      const el = (tag, cls, txt) => {
        const n = d.createElement(tag);
        if (cls) n.className = cls;
        if (txt != null) n.textContent = txt;
        return n;
      };
      gw.AlloPathwayPassage.mount(
        d.getElementById('host'),
        { passage: { id: 'p1', title: 'Sample', paragraphs: [['Hello world.']] } },
        { phase: 'guided', markedParagraph: 0 },
        { el, stop: () => {}, speech: { cancel: () => {}, speak: () => false } }
      );
      d.querySelector('[data-passage-action="play"]').click();
      await new Promise((r) => setTimeout(r, 20));
      expect(nextPassId).toBe(201);
      gw.dispatchEvent(new gw.Event('pagehide'));
      expect(clearedPass).toContain(201);
      expect(pausedCount).toBeGreaterThanOrEqual(1);
    } finally {
      gw.close();
    }
  });
});
