// Guided Reader: MathML speech, bilingual lang-aware local voices, accessible table row-by-row reader,
// srQuiet mutual exclusion, and Wave 2 wiring across all 12 high-traffic Packets HTML pages.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { JSDOM } from 'jsdom';

const ROOT = process.cwd();
const MATHML_NS = 'http://www.w3.org/1998/Math/MathML';

const WAVE2_PAGES = [
  'packets-read-along.html',
  'packets-vocab.html',
  'packets-maze.html',
  'packets-math-practice.html',
  'packets-math-routines.html',
  'packets-my-progress.html',
  'packets-open.html',
  'packets-results.html',
  'packets-district-console.html',
  'packets-aac.html',
  'packets-life-skills.html',
  'packets-packs.html',
];

function readSrc(rel) {
  return fs.readFileSync(path.join(ROOT, rel), 'utf8');
}

function runScriptInWindow(rel) {
  const code = readSrc(rel);
  vm.runInThisContext(code, { filename: path.join(ROOT, rel) });
}

function installSpeechMock(voices) {
  const spoken = [];
  const defaultVoices = [
    { name: 'Cloud Spanish', lang: 'es-MX', localService: false, default: true },
    { name: 'Cloud Arabic', lang: 'ar-SA', localService: false, default: true },
    { name: 'Local English', lang: 'en-US', localService: true, default: true },
    { name: 'Local Spanish', lang: 'es-ES', localService: true, default: false },
    { name: 'Local Arabic', lang: 'ar-EG', localService: true, default: false },
  ];
  const mockSynth = {
    getVoices: () => (voices === undefined ? defaultVoices : voices),
    speak: vi.fn((utt) => { spoken.push(utt); }),
    cancel: vi.fn(),
    pause: vi.fn(),
    resume: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  };
  class MockUtterance {
    constructor(text) {
      this.text = text;
      this.lang = '';
      this.rate = 1;
      this.voice = null;
      this.onend = null;
      this.onerror = null;
    }
  }
  window.speechSynthesis = mockSynth;
  window.SpeechSynthesisUtterance = MockUtterance;
  return { mockSynth, spoken };
}

function mEl(doc, tag, children) {
  const el = doc.createElementNS(MATHML_NS, tag);
  if (typeof children === 'string') {
    el.textContent = children;
  } else if (Array.isArray(children)) {
    for (const c of children) el.appendChild(c);
  }
  return el;
}

function resetAll() {
  if (window.AlloPacketGuidedReader) {
    try { window.AlloPacketGuidedReader.disable(); } catch (_) {}
  }
  document.documentElement.lang = 'en';
  document.documentElement.removeAttribute('data-udl-sr-quiet');
  document.documentElement.removeAttribute('data-allo-sr-quiet');
  document.documentElement.removeAttribute('data-gr-reflow');
  document.body.textContent = '';
  window.localStorage.clear();
  delete window.AlloPacketUdl;
  delete window.AlloPacketPage;
  delete window.AlloPacketGuidedReader;
  delete window.AlloPacketMathRender;
}

describe('Guided Reader: MathML speech, bilingual local voices, and table row-by-row reader', () => {
  beforeEach(() => {
    resetAll();
  });

  afterEach(() => {
    resetAll();
  });

  it('enforces strict CSP hygiene (zero innerHTML, zero inline style=, zero external URLs)', () => {
    const js = readSrc('packets_guided_reader.js');
    const css = readSrc('packets-guided-reader.css');
    expect(js).not.toMatch(/\.innerHTML\b|\.outerHTML\b|insertAdjacentHTML\b/);
    expect(js).not.toMatch(/\bstyle\s*=/i);
    expect(js).not.toMatch(/setAttribute\s*\(\s*['"]style['"]/i);
    expect(js).not.toMatch(/\.style\./);
    expect(js).not.toMatch(/https?:\/\//i);
    expect(css).not.toMatch(/https?:\/\//i);
  });

  it('reads MathML fractions (3/4), exponents (x^2), square roots (sqrt(9)), and [data-spoken] cleanly without AlloPacketMathRender', () => {
    const { spoken } = installSpeechMock();
    const main = document.createElement('main');
    const host = document.createElement('div');
    host.setAttribute('data-udl-comfort-host', '');
    const pFrac = document.createElement('p');
    pFrac.append('Fraction: ', mEl(document, 'math', [
      mEl(document, 'mfrac', [mEl(document, 'mn', '3'), mEl(document, 'mn', '4')]),
    ]));
    const pExp = document.createElement('p');
    pExp.append('Power: ', mEl(document, 'math', [
      mEl(document, 'msup', [mEl(document, 'mi', 'x'), mEl(document, 'mn', '2')]),
    ]));
    const pSqrt = document.createElement('p');
    pSqrt.append('Root: ', mEl(document, 'math', [
      mEl(document, 'msqrt', [mEl(document, 'mn', '9')]),
    ]));
    const pSpoken = document.createElement('p');
    const customMath = mEl(document, 'math', [
      mEl(document, 'mfrac', [mEl(document, 'mn', '3'), mEl(document, 'mn', '4')]),
    ]);
    customMath.setAttribute('data-spoken', 'three quarters');
    pSpoken.append('Custom: ', customMath);

    main.append(host, pFrac, pExp, pSqrt, pSpoken);
    document.body.appendChild(main);

    runScriptInWindow('packets-page.js');
    runScriptInWindow('packets_guided_reader.js');
    const gr = window.AlloPacketGuidedReader;
    expect(window.AlloPacketMathRender).toBeUndefined();
    gr.enable();

    gr.focusElement(pFrac, { speak: true });
    expect(spoken[0].text).toBe('Fraction: 3 fourths');
    expect(spoken[0].text).not.toContain('34');

    gr.focusElement(pExp, { speak: true });
    expect(spoken[1].text).toBe('Power: x squared');
    expect(spoken[1].text).not.toContain('x2');

    gr.focusElement(pSqrt, { speak: true });
    expect(spoken[2].text).toBe('Root: square root of 9');

    gr.focusElement(pSpoken, { speak: true });
    expect(spoken[3].text).toBe('Custom: three quarters');
  });

  it('delegates MathML speech to window.AlloPacketMathRender.toSpokenMath when loaded', () => {
    const { spoken } = installSpeechMock();
    runScriptInWindow('packets_math_render.js');
    const spy = vi.spyOn(window.AlloPacketMathRender, 'toSpokenMath');

    const main = document.createElement('main');
    const host = document.createElement('div');
    host.setAttribute('data-udl-comfort-host', '');
    const sec = document.createElement('section');
    sec.setAttribute('aria-label', 'Algebra check');
    const fracMath = window.AlloPacketMathRender.createMathMLElement('3/4', { doc: document });
    const expMath = window.AlloPacketMathRender.createMathMLElement('x^2', { doc: document });
    const sqrtMath = window.AlloPacketMathRender.createMathMLElement('sqrt(9)', { doc: document });
    sec.append(fracMath, ' , ', expMath, ' , ', sqrtMath);
    main.append(host, sec);
    document.body.appendChild(main);

    runScriptInWindow('packets-page.js');
    runScriptInWindow('packets_guided_reader.js');
    const gr = window.AlloPacketGuidedReader;
    gr.enable();

    gr.focusElement(sec, { speak: true });
    expect(spy).toHaveBeenCalled();
    expect(spoken[0].text).toContain('3 fourths');
    expect(spoken[0].text).toContain('x squared');
    expect(spoken[0].text).toContain('square root of 9');
    expect(spoken[0].text).not.toContain('34');
  });

  it('selects lang-aware local-only voices for es, ar, and en, rejecting remote voices', () => {
    const { spoken } = installSpeechMock([
      { name: 'Cloud Spanish', lang: 'es-MX', localService: false, default: true },
      { name: 'Cloud Arabic', lang: 'ar-SA', localService: false, default: true },
      { name: 'Local English', lang: 'en-US', localService: true, default: true },
      { name: 'Local Spanish', lang: 'es-ES', localService: true, default: false },
      { name: 'Local Arabic', lang: 'ar-EG', localService: true, default: false },
      { name: 'Local French Implicit', lang: 'fr-FR' },
    ]);

    const main = document.createElement('main');
    const host = document.createElement('div');
    host.setAttribute('data-udl-comfort-host', '');

    const enHeading = document.createElement('h1');
    enHeading.textContent = 'Reading practice';

    const esSection = document.createElement('section');
    esSection.lang = 'es';
    const esPara = document.createElement('p');
    esPara.textContent = 'Practica las palabras nuevas.';
    esSection.appendChild(esPara);

    const arPara = document.createElement('p');
    arPara.lang = 'ar';
    arPara.dir = 'rtl';
    arPara.textContent = 'تدريب القراءة اليومي';

    const frPara = document.createElement('p');
    frPara.lang = 'fr';
    frPara.textContent = 'Bonjour la classe.';

    const dePara = document.createElement('p');
    dePara.lang = 'de';
    dePara.textContent = 'Guten Tag.';

    main.append(host, enHeading, esSection, arPara, frPara, dePara);
    document.body.appendChild(main);

    runScriptInWindow('packets-page.js');
    runScriptInWindow('packets_guided_reader.js');
    const gr = window.AlloPacketGuidedReader;
    gr.enable();

    // Inherited English from <html lang="en">
    expect(gr.resolveLang(enHeading)).toBe('en');
    gr.focusElement(enHeading, { speak: true });
    expect(spoken[0].lang).toBe('en-US');
    expect(spoken[0].voice.name).toBe('Local English');
    expect(spoken[0].voice.localService).not.toBe(false);

    // Inherited Spanish from ancestor <section lang="es"> (skips Cloud Spanish)
    expect(gr.resolveLang(esPara)).toBe('es');
    gr.focusElement(esPara, { speak: true });
    expect(spoken[1].lang).toBe('es-ES');
    expect(spoken[1].voice.name).toBe('Local Spanish');
    expect(spoken[1].voice.localService).toBe(true);

    // Direct Arabic on element (skips Cloud Arabic)
    expect(gr.resolveLang(arPara)).toBe('ar');
    gr.focusElement(arPara, { speak: true });
    expect(spoken[2].lang).toBe('ar-EG');
    expect(spoken[2].voice.name).toBe('Local Arabic');
    expect(spoken[2].voice.localService).toBe(true);

    // Voice with localService !== false (undefined) is accepted for French
    gr.focusElement(frPara, { speak: true });
    expect(spoken[3].lang).toBe('fr-FR');
    expect(spoken[3].voice.name).toBe('Local French Implicit');

    // Language with no installed local voice does NOT fall back to English or cloud
    gr.focusElement(dePara, { speak: true });
    expect(spoken).toHaveLength(4);
    expect(document.getElementById('gr-status-live').textContent).toContain('No local offline speech voice');
  });

  it('summarizes tables, pairs each row with <th scope="col"> headers, steps Next/Prev Row, and disables immediately on srQuiet', () => {
    const { mockSynth, spoken } = installSpeechMock();
    const main = document.createElement('main');
    const host = document.createElement('div');
    host.setAttribute('data-udl-comfort-host', '');
    const h1 = document.createElement('h1');
    h1.textContent = 'Math scores';

    const table = document.createElement('table');
    const caption = document.createElement('caption');
    caption.textContent = 'Fraction mastery table';
    const thead = document.createElement('thead');
    const hRow = document.createElement('tr');
    for (const label of ['Student', 'Fraction', 'Status']) {
      const th = document.createElement('th');
      th.setAttribute('scope', 'col');
      th.textContent = label;
      hRow.appendChild(th);
    }
    thead.appendChild(hRow);

    const tbody = document.createElement('tbody');
    const row1 = document.createElement('tr');
    const r1c1 = document.createElement('th');
    r1c1.setAttribute('scope', 'row');
    r1c1.textContent = 'Maya';
    const r1c2 = document.createElement('td');
    r1c2.appendChild(mEl(document, 'math', [
      mEl(document, 'mfrac', [mEl(document, 'mn', '3'), mEl(document, 'mn', '4')]),
    ]));
    const r1c3 = document.createElement('td');
    r1c3.textContent = 'Mastered';
    row1.append(r1c1, r1c2, r1c3);

    const row2 = document.createElement('tr');
    row2.lang = 'es';
    const r2c1 = document.createElement('th');
    r2c1.setAttribute('scope', 'row');
    r2c1.textContent = 'Diego';
    const r2c2 = document.createElement('td');
    r2c2.textContent = '90%';
    const r2c3 = document.createElement('td');
    r2c3.textContent = 'En progreso';
    row2.append(r2c1, r2c2, r2c3);

    tbody.append(row1, row2);
    table.append(caption, thead, tbody);

    const ariaTable = document.createElement('table');
    ariaTable.setAttribute('aria-label', 'Quick summary');
    const atr = document.createElement('tr');
    const atd = document.createElement('td');
    atd.textContent = 'Ready';
    atr.appendChild(atd);
    ariaTable.appendChild(atr);

    main.append(host, h1, table, ariaTable);
    document.body.appendChild(main);

    runScriptInWindow('packets-page.js');
    runScriptInWindow('packets_guided_reader.js');
    const gr = window.AlloPacketGuidedReader;
    gr.enable();

    const tableGroup = document.getElementById('gr-table-group');
    expect(tableGroup.hidden).toBe(true);

    // Focus table -> shows table controls and summarizes caption + row/col counts
    gr.focusElement(table);
    expect(tableGroup.hidden).toBe(false);
    const status = document.getElementById('gr-status-live');
    expect(status.textContent).toContain('Fraction mastery table');
    expect(status.textContent).toContain('2 rows');
    expect(status.textContent).toContain('3 columns');
    expect(document.getElementById('gr-table-row-pos').textContent).toBe('2 rows \u00d7 3 cols');

    // Summary also works with aria-label when caption is absent
    expect(gr.summarizeTable(ariaTable)).toContain('Quick summary, 1 row, 1 column.');

    // Click Next Row -> highlights row 1 and pairs with <th scope="col"> headers + MathML
    document.getElementById('gr-btn-next-row').click();
    expect(row1.classList.contains('gr-current-row')).toBe(true);
    expect(document.getElementById('gr-table-row-pos').textContent).toBe('Row 1 of 2');
    expect(status.textContent).toBe('Row 1 of 2: Student: Maya, Fraction: 3 fourths, Status: Mastered.');

    // Speaking active row reads header-paired row 1 in English
    expect(gr.speakCurrent()).toBe(true);
    expect(spoken[0].text).toBe('Row 1 of 2: Student: Maya, Fraction: 3 fourths, Status: Mastered.');
    expect(spoken[0].voice.name).toBe('Local English');

    // Click Next Row -> moves to Spanish row 2 and picks local Spanish voice
    document.getElementById('gr-btn-next-row').click();
    expect(row1.classList.contains('gr-current-row')).toBe(false);
    expect(row2.classList.contains('gr-current-row')).toBe(true);
    expect(status.textContent).toBe('Row 2 of 2: Student: Diego, Fraction: 90%, Status: En progreso.');
    expect(gr.speakCurrent()).toBe(true);
    expect(spoken[1].voice.name).toBe('Local Spanish');
    expect(spoken[1].lang).toBe('es-ES');

    // Click Prev Row -> steps back to row 1
    document.getElementById('gr-btn-prev-row').click();
    expect(row1.classList.contains('gr-current-row')).toBe(true);
    expect(gr.getState().tableRowIndex).toBe(0);

    // Focusing non-table hides table row controls and clears row highlight
    gr.focusElement(h1);
    expect(tableGroup.hidden).toBe(true);
    expect(row1.classList.contains('gr-current-row')).toBe(false);

    // Focus table again, step to row 1, then enable srQuiet -> hard mutual exclusion
    gr.focusElement(table);
    gr.nextRow({ speak: true });
    expect(row1.classList.contains('gr-current-row')).toBe(true);

    window.AlloPacketUdl.setPref('srQuiet', true);
    expect(mockSynth.cancel).toHaveBeenCalled();
    expect(gr.isEnabled()).toBe(false);
    expect(gr.isShortcutListenerBound()).toBe(false);
    expect(row1.classList.contains('gr-current-row')).toBe(false);
    expect(tableGroup.hidden).toBe(true);
    expect(document.getElementById('gr-reader-dock').hidden).toBe(true);
    expect(document.getElementById('gr-launch-btn').hidden).toBe(true);
    expect(gr.nextRow()).toBeNull();
    expect(gr.prevRow()).toBeNull();
    expect(gr.enable()).toBe(false);
  });
});

describe('Guided Reader Wave 2 wiring on 12 high-traffic Packets HTML pages', () => {
  it.each(WAVE2_PAGES)('wires CSS + defer JS, stays OFF by default, mounts comfort toggle, and honors srQuiet on %s', async (page) => {
    const html = readSrc(page);
    const dom = new JSDOM(html, { url: 'https://local.test/' + page, runScripts: 'outside-only' });
    const w = dom.window;
    const d = w.document;
    try {
      const cssLinks = d.querySelectorAll('link[rel="stylesheet"][href="packets-guided-reader.css"]');
      const jsTags = d.querySelectorAll('script[src="packets_guided_reader.js"]');
      expect(cssLinks).toHaveLength(1);
      expect(jsTags).toHaveLength(1);
      expect(jsTags[0].defer).toBe(true);

      // Zero inline style= or inline non-JSON script tags added
      expect(d.querySelectorAll('[style]')).toHaveLength(0);
      expect(d.querySelector('meta[http-equiv="Content-Security-Policy"]')).not.toBeNull();

      const speech = {
        cancel: vi.fn(),
        speak: vi.fn(),
        getVoices: () => [
          { localService: false, lang: 'es-MX' },
          { localService: true, lang: 'en-US' },
          { localService: true, lang: 'es-ES' },
        ],
      };
      w.HTMLMediaElement.prototype.pause = vi.fn();
      w.speechSynthesis = speech;
      w.SpeechSynthesisUtterance = class { constructor(text) { this.text = text; } };

      w.eval(readSrc('packets-page.js'));
      w.eval(readSrc('packets_guided_reader.js'));
      if (d.readyState === 'loading') {
        await new Promise((resolve) => d.addEventListener('DOMContentLoaded', resolve, { once: true }));
      }

      const gr = w.AlloPacketGuidedReader;
      expect(gr).toBeDefined();
      expect(gr.isEnabled()).toBe(false);
      expect(gr.isShortcutListenerBound()).toBe(false);
      expect(speech.speak).not.toHaveBeenCalled();
      expect(w.localStorage.length).toBe(0);

      expect(d.querySelectorAll('#udl-comfort-bar')).toHaveLength(1);
      expect(d.querySelectorAll('#gr-launch-btn')).toHaveLength(1);
      expect(d.getElementById('gr-reader-dock').hidden).toBe(true);

      // Opt-in enable works
      d.getElementById('gr-launch-btn').click();
      expect(gr.isEnabled()).toBe(true);
      expect(d.getElementById('gr-reader-dock').hidden).toBe(false);

      // Immediate disable on srQuiet
      w.AlloPacketUdl.setPref('srQuiet', true);
      expect(gr.isEnabled()).toBe(false);
      expect(gr.isShortcutListenerBound()).toBe(false);
      expect(d.getElementById('gr-reader-dock').hidden).toBe(true);
      expect(d.getElementById('gr-launch-btn').hidden).toBe(true);
    } finally {
      w.close();
    }
  });

  it('keeps root deliverables and desktop/web-app/public mirrors byte-identical', () => {
    const files = ['packets_guided_reader.js', 'packets-guided-reader.css', ...WAVE2_PAGES];
    for (const rel of files) {
      const rootBytes = fs.readFileSync(path.join(ROOT, rel));
      const mirrorPath = path.join(ROOT, 'desktop', 'web-app', 'public', rel);
      expect(fs.existsSync(mirrorPath), `missing mirror ${rel}`).toBe(true);
      expect(fs.readFileSync(mirrorPath).equals(rootBytes), `mirror drift on ${rel}`).toBe(true);
    }
  });
});
