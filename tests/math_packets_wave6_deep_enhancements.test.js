import { afterEach, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const read = (p) => readFileSync(p, 'utf8');
const verifyCore = require('../packets_verify_core.js');
const stationBilingual = require('../packets_station_bilingual.js');
const takeHome = (() => {
  const w = {};
  new Function('window', read('word_sounds_take_home_loader.js'))(w);
  return w.AlloWordSoundsTakeHome;
})();

const openedDoms = [];
afterEach(async () => {
  await new Promise((r) => setTimeout(r, 0));
  while (openedDoms.length) {
    try { openedDoms.pop().close(); } catch (_) {}
  }
});

function expectVerifyClosed(html, fileName) {
  const verdict = verifyCore.verifyPacket(html, { fileName });
  expect(verdict.ok, fileName + ' ok').toBe(true);
  expect(verdict.result, fileName + ' result').toBe('closed');
  expect(verdict.counts.notExpected, fileName + ' notExpected').toBe(0);
  expect(verdict.counts.look, fileName + ' look').toBe(0);
  return verdict;
}

// Wave 6 Deep Enhancements regression test suite (2026-12-25):
// Populated incrementally as each Wave 6 workstream lands:
//   W6-1: AlloPacketMathRender & DOCX OMML upgrades (@docx-compiler)
//   W6-2: 14-Language Secondary Math Glossary & Visual Practice 3-Step Hint Ladder (@teach-b)
//   W6-3: Visual Math Routines 1-click DOCX, Secondary Models drawer & offline glossary (@routines-models)
//   W6-4: Secondary Math interactive SVG widgets, Form B, scratchpad, worked-example & glossary (@secondary-math)
//   W6-5: Math Placement 1-click DOCX, 14-language directions/glossary & precision routing (@facts-checks)
//   W6-6: Results/Follow-up extended diagnostics + math_studio_check + Brief DOCX + Class DOCX/audio (@results-class)
//   W6-7: Starter Packs weekly track audio/DOCX/pacing guide & Playlist audio/unit preview/DOCX (@teach-core-a)
//   W6-8: Math Intervention Studio 24-col CSV export, stacked-fraction studio_check & site plan (@di-studio)
describe('Wave 6 verification harness', () => {
  it('loads shared Packets verification core & bilingual helpers cleanly', () => {
    expect(typeof verifyCore.verifyPacket).toBe('function');
    expect(typeof stationBilingual.getMathSpokenOperators).toBe('function');
    expect(typeof JSDOM).toBe('function');
    expect(read('packets_math_render.js').length).toBeGreaterThan(1000);
    expect(openedDoms.length).toBe(0);
  });
});

// ============================================================================
// W6-1. AlloPacketMathRender & DOCX OMML Upgrades (@docx-compiler)
// ============================================================================
describe('W6-1. packets_math_render.js & packets_docx.js Wave 6 math equivalence, speech, DOM & native OMML (@docx-compiler)', () => {
  const mathRender = require('../packets_math_render.js');
  const docx = require('../packets_docx.js');
  const zipLib = require('../packets_zip.js');

  function stripJsComments(src) {
    return src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:\\])\/\/[^\n]*/g, '$1');
  }

  function readDocxXml(res) {
    const text = new TextDecoder('utf-8').decode(res.bytes);
    const docStart = text.indexOf('<w:document');
    const docEnd = text.indexOf('</w:document>');
    expect(docStart).toBeGreaterThan(0);
    expect(docEnd).toBeGreaterThan(docStart);
    return text.slice(docStart, docEnd + '</w:document>'.length);
  }

  it('evaluates scientific notation, equivalent ratios, compound inequalities, linear equations & absolute value equivalence cleanly', () => {
    // (a) Scientific notation
    expect(mathRender.areEquivalent('3.2 × 10^4', '3.2e4', 'scientific')).toBe(true);
    expect(mathRender.areEquivalent('3.2e4', '32000', 'scientific')).toBe(true);
    expect(mathRender.areEquivalent('3.2 × 10^4', '32000', { kind: 'scientific' })).toBe(true);
    expect(mathRender.areEquivalent('4.5 × 10^-3', '0.0045', 'auto')).toBe(true);
    expect(mathRender.areEquivalent('6.02 × 10^23', '6.02e23', 'scientific')).toBe(true);
    expect(mathRender.areEquivalent('3.2 × 10^4', '3.2 × 10^5', 'scientific')).toBe(false);
    expect(mathRender.areEquivalent('3.2e4', '3200', 'scientific')).toBe(false);

    // (b) Equivalent ratios (order-sensitive, clock-safe)
    expect(mathRender.areEquivalent('3:4', '6:8', 'ratio')).toBe(true);
    expect(mathRender.areEquivalent('3:4', '3 to 4', { kind: 'ratio' })).toBe(true);
    expect(mathRender.areEquivalent('6:8', '3 to 4', 'auto')).toBe(true);
    expect(mathRender.areEquivalent('2:3:4', '4:6:8', 'ratio')).toBe(true);
    expect(mathRender.areEquivalent('3:4', '4:3', 'ratio')).toBe(false);
    expect(mathRender.areEquivalent('3:4', '5:6', 'ratio')).toBe(false);

    // (c) Compound inequalities
    expect(mathRender.areEquivalent('-2 < x <= 5', '5 >= x > -2', 'compound_inequality')).toBe(true);
    expect(mathRender.areEquivalent('−2 < x ≤ 5', '5 ≥ x > −2', 'auto')).toBe(true);
    expect(mathRender.areEquivalent('-2 < x <= 5', '-2 <= x < 5', 'compound_inequality')).toBe(false);
    expect(mathRender.areEquivalent('-2 < x <= 5', '6 >= x > -2', 'compound_inequality')).toBe(false);

    // (d) Linear equation equivalence (rearrangement, scaling, rational coeff; rejects uncombined terms)
    expect(mathRender.areEquivalent('y = 2x + 3', 'y = 3 + 2x', 'equation')).toBe(true);
    expect(mathRender.areEquivalent('y = 2x + 3', '2x + 3 = y', 'auto')).toBe(true);
    expect(mathRender.areEquivalent('y = 2x + 3', 'y - 2x = 3', 'equation')).toBe(true);
    expect(mathRender.areEquivalent('y = 2x + 3', '2x - y = -3', 'equation')).toBe(true);
    expect(mathRender.areEquivalent('y = 2x + 3', '2y = 4x + 6', 'equation')).toBe(true);
    expect(mathRender.areEquivalent('y = (1/2)x + 1', '2y = x + 2', 'equation')).toBe(true);
    expect(mathRender.areEquivalent('y = x + x + 3', 'y = 2x + 3', 'equation')).toBe(false);
    expect(mathRender.areEquivalent('y = 2x + 3', 'y = 3x + 2', 'equation')).toBe(false);

    // (e) Absolute value
    expect(mathRender.areEquivalent('|-7|', '7', 'auto')).toBe(true);
    expect(mathRender.areEquivalent('|3 - 10|', '7', 'number')).toBe(true);
    expect(mathRender.areEquivalent('|x - 3| = 5', '5 = |x - 3|', 'equation')).toBe(true);
    expect(mathRender.areEquivalent('|x - 3| = 5', '|3 - x| = 5', 'auto')).toBe(true);
    expect(mathRender.areEquivalent('|-7|', '-7', 'auto')).toBe(false);
    expect(mathRender.areEquivalent('|x - 3| = 5', '|x + 3| = 5', 'equation')).toBe(false);
  });

  it('speaks scientific notation, ratios (without mangling clock/prose colons) & absolute value, renders pure-DOM pipes/E-notation & keeps embedSource parity', () => {
    expect(mathRender.toSpokenMath('3.2 × 10^4')).toBe('three point two times ten to the fourth power');
    expect(mathRender.toSpokenMath('3.2e4')).toBe('three point two times ten to the fourth power');
    const esSci = mathRender.toSpokenMath('3.2 × 10^4', 'es', stationBilingual);
    expect(esSci).toMatch(/3\.2/);
    expect(esSci).toMatch(/10/);

    expect(mathRender.toSpokenMath('3:4')).toBe('3 to 4');
    expect(mathRender.toSpokenMath('2:3:4')).toBe('2 to 3 to 4');
    expect(mathRender.toSpokenMath('Divide by 4: 140')).not.toContain('4 to 140');
    expect(mathRender.toSpokenMath('3:15 pm')).not.toContain('3 to 15');
    expect(mathRender.toSpokenMath('3:05')).not.toContain('3 to 05');
    expect(mathRender.toSpokenMath('12:00')).not.toContain('12 to 00');
    expect(mathRender.toSpokenMath('1:02:03')).not.toContain('1 to 02');

    expect(mathRender.toSpokenMath('|-7|')).toContain('the absolute value of negative 7');
    expect(mathRender.toSpokenMath('|x - 3| = 5')).toContain('the absolute value of');
    expect(mathRender.toSpokenMath('|x - 3| = 5')).toContain('equals 5');

    // Pure-DOM renderMathNodes + zero innerHTML in source
    const dom = new JSDOM('<!doctype html><html><body></body></html>');
    openedDoms.push(dom.window);
    const absNode = mathRender.renderMathNodes(dom.window.document, '|x - 3| = 5');
    expect(absNode.querySelector('.am-abs')).not.toBeNull();
    expect(absNode.querySelectorAll('.am-abs-bar').length).toBe(2);
    expect(absNode.querySelector('.sr-only')?.textContent).toContain('the absolute value of');

    const sciNode = mathRender.renderMathNodes(dom.window.document, '3.2e4');
    expect(sciNode.querySelector('sup.am-sup')).not.toBeNull();
    expect(sciNode.querySelector('sup.am-sup').textContent).toBe('4');
    expect(sciNode.textContent).toContain('×');

    const cleanSrc = stripJsComments(read('packets_math_render.js'));
    expect(cleanSrc).not.toMatch(/\.innerHTML\s*=|\.outerHTML\s*=|insertAdjacentHTML|document\.write/);

    // embedSource() parity inside standalone function
    const embedded = new Function(mathRender.embedSource({ varName: 'MR' }) + '\nreturn MR;')();
    expect(embedded.areEquivalent('3.2 × 10^4', '32000', 'scientific')).toBe(true);
    expect(embedded.areEquivalent('3:4', '6:8', 'ratio')).toBe(true);
    expect(embedded.areEquivalent('-2 < x <= 5', '5 >= x > -2', 'compound_inequality')).toBe(true);
    expect(embedded.areEquivalent('y = 2x + 3', '2x + 3 = y', 'equation')).toBe(true);
    expect(embedded.areEquivalent('|x - 3| = 5', '|3 - x| = 5', 'equation')).toBe(true);
  });

  it('emits strict-XML native Word OMML (<m:oMath>) for absolute value pipes, scientific notation & single-object compound inequalities', () => {
    const res = docx.buildVisualMathDocx({
      title: 'Wave 6 OMML Upgrade',
      answerKeyOn: true,
      sections: [
        {
          heading: 'Absolute Value, Scientific Notation & Compound Inequalities',
          items: [
            { prompt: 'Evaluate |-7| and solve |x - 3| = 5', answer: 'x = 8 or x = -2' },
            { prompt: 'Write 3.2 × 10^4 and 4.5e-3 in standard form', answer: '32000 and 0.0045' },
            { prompt: 'Graph the compound inequality -2 <= x < 5', answer: '−2 ≤ x < 5' },
          ],
        },
      ],
    }, { zip: zipLib });
    expect(res && res.bytes && res.bytes.length).toBeGreaterThan(2000);
    const docXml = readDocxXml(res);
    const parsed = new DOMParser().parseFromString(docXml, 'application/xml');
    expect(parsed.querySelector('parsererror')).toBeNull();

    // Absolute value delimiter <m:d> with begChr="|" and endChr="|"
    expect(docXml).toContain('<m:d>');
    expect(docXml).toMatch(/<m:begChr\s+m:val="\|"\s*\/>/);
    expect(docXml).toMatch(/<m:endChr\s+m:val="\|"\s*\/>/);

    // Scientific notation <m:sSup> on 10 (including E-notation 4.5e-3)
    const oMaths = docXml.match(/<m:oMath>[\s\S]*?<\/m:oMath>/g) || [];
    expect(oMaths.length).toBeGreaterThanOrEqual(4);
    expect(oMaths.some((m) => m.includes('<m:sSup>') && m.includes('10') && m.includes('4'))).toBe(true);
    expect(oMaths.some((m) => m.includes('<m:sSup>') && m.includes('10') && (m.includes('−3') || m.includes('-3')))).toBe(true);

    // Compound inequality inside ONE unified <m:oMath> element
    expect(oMaths.some((m) => (m.includes('−2') || m.includes('-2')) && m.includes('≤') && m.includes('x') && (m.includes('&lt;') || m.includes('<m:t>&lt;</m:t>')) && m.includes('5'))).toBe(true);
  });
});

// ============================================================================
// W6-2. 14-Language Secondary Math Glossary & 3-Step Hint Ladder (@teach-b)
// ============================================================================
describe('W6-2. packets_station_bilingual.js 14-lang secondary glossary & packets_math_visual_practice.js Wave 6 equivalence + 3-Step Hint Ladder (@teach-b)', () => {
  const vp = require('../packets_math_visual_practice.js');
  const mathRender = require('../packets_math_render.js');

  it('exposes all 10 Wave 6 secondary math concepts across all 14 languages with RTL metadata and topic aliases', () => {
    const required10 = [
      'slope', 'y-intercept', 'inequality', 'rational number', 'proportion',
      'Pythagorean theorem', 'median', 'interquartile range', 'scientific notation', 'absolute value',
    ];
    expect(stationBilingual.MATH_GLOSSARY).toBeTruthy();
    const langs = Array.isArray(stationBilingual.SUPPORTED_LANGUAGES)
      ? stationBilingual.SUPPORTED_LANGUAGES
      : Object.keys(stationBilingual.SUPPORTED_LANGUAGES || {});
    expect(langs.length).toBe(14);

    for (const lang of langs) {
      const res = stationBilingual.getMathGlossary('secondary', lang);
      expect(res && Array.isArray(res.terms), 'secondary ' + lang).toBe(true);
      const keys = new Set(res.terms.map((t) => String(t.en || t.term || t.key || '').toLowerCase()));
      for (const term of required10) {
        expect(keys.has(term.toLowerCase()), lang + ' missing ' + term).toBe(true);
        const entry = res.terms.find((t) => String(t.en || t.term || t.key || '').toLowerCase() === term.toLowerCase());
        expect(entry && String(entry.tr || entry.translation || entry.translated || '').trim().length, lang + ' empty ' + term).toBeGreaterThan(0);
      }
      if (['ar', 'fa', 'ps'].includes(lang)) expect(res.rtl).toBe(true);
    }

    for (const alias of ['math_secondary', 'rational', 'algebra', 'geometry', 'secondary_models', 'placement', 'math_placement']) {
      const aRes = stationBilingual.getMathGlossary(alias, 'es');
      expect(aRes && aRes.terms && aRes.terms.length, 'alias ' + alias).toBeGreaterThanOrEqual(10);
    }
  });

  it('upgrades packets_math_visual_practice with Wave 6 equivalence, keyboard 3-Step Hint Ladder in Practice mode, and strictly stripped Check mode (VerifyCore closed 0/0)', () => {
    const vpSrc = read('packets_math_visual_practice.js');
    expect(vpSrc).not.toMatch(/\.innerHTML\s*=|\.outerHTML\s*=|\beval\s*\(/);

    // Host-side Wave 6 equivalence across all 5 new kinds
    expect(vp.areEquivalent('3.2e4', '32000', 'scientific')).toBe(true);
    expect(vp.areEquivalent('6:8', '3:4', 'ratio')).toBe(true);
    expect(vp.areEquivalent('4:6:8', '2:3:4', 'ratio')).toBe(true);
    expect(vp.areEquivalent('5 >= x > -2', '-2 < x <= 5', 'compound_inequality')).toBe(true);
    expect(vp.areEquivalent('y - 2x = 3', 'y = 2x + 3', 'equation')).toBe(true);
    expect(vp.areEquivalent('|3 - x| = 5', '|x - 3| = 5', 'equation')).toBe(true);

    const baseOpts = {
      prefix: 'sec',
      studioTitle: 'Secondary Visual Practice',
      title: 'Wave 6 Mixed Practice',
      homeLang: 'es',
      stationBilingual,
      mathRender,
      items: [
        {
          id: 'w6-1',
          prompt: 'Solve |x - 3| = 5',
          word: '|x - 3| = 5',
          target: '|x - 3| = 5',
          answerKind: 'equation',
          hintText: 'Think of distance from 3 on the number line.',
          svgHint: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 30"><line x1="5" y1="15" x2="95" y2="15" stroke="#111"/></svg>',
          solutionText: 'Distance is symmetric so |3 - x| = 5.',
        },
        {
          id: 'w6-2',
          prompt: 'Write 3.2 × 10^4 in standard form',
          word: '3.2 × 10^4',
          target: '32000',
          answerKind: 'scientific',
          hintText: 'Move the decimal point 4 places right.',
        },
      ],
    };

    // Practice mode: VerifyCore closed 0/0 + interactive 3-Step Hint Ladder + .am-abs DOM
    const pracHtml = vp.buildHtml({ ...baseOpts, mode: 'practice' });
    expectVerifyClosed(pracHtml, 'vp-wave6-practice.html');
    const domP = new JSDOM(pracHtml, { runScripts: 'dangerously', url: 'https://packet.test/vp-prac.html' });
    openedDoms.push(domP.window);
    const dp = domP.window.document;
    const nameIn = dp.querySelector('input[type="text"]');
    if (nameIn) nameIn.value = 'Sage3';
    const startP = [...dp.querySelectorAll('button')].find((b) => /start|begin/i.test(b.textContent) && !b.hidden);
    if (startP) startP.click();

    expect(dp.querySelector('#vp-prompt .am-abs')).not.toBeNull();
    const hintBtn = dp.querySelector('#vp-hint');
    expect(hintBtn).not.toBeNull();
    // Step 1 -> Step 2 -> Step 3 via click + Alt+H
    hintBtn.click();
    expect(dp.querySelectorAll('#vp-hint-ladder li').length).toBe(1);
    hintBtn.click();
    expect(dp.querySelectorAll('#vp-hint-ladder li').length).toBe(2);
    const ansInput = dp.querySelector('#vp-answer, input[data-vp-input], input.vp-input, main input[type="text"]');
    ansInput.dispatchEvent(new domP.window.KeyboardEvent('keydown', { key: 'h', altKey: true, bubbles: true }));
    expect(dp.querySelectorAll('#vp-hint-ladder li').length).toBe(3);

    // Check mode: strictly strips hint ladder, svgHint, solutionText, glossary definitions
    const chkHtml = vp.buildHtml({ ...baseOpts, mode: 'check' });
    const chkVerdict = expectVerifyClosed(chkHtml, 'vp-wave6-check.html');
    expect(chkVerdict.about && chkVerdict.about.checkIntegrityClean).toBe(true);
    expect(chkHtml).not.toContain('vp-hint-ladder');
    expect(chkHtml).not.toContain('Distance is symmetric so');
    expect(chkHtml).not.toContain('Think of distance from 3');
  });
});

// ============================================================================
// W6-3. Visual Math Routines DOCX, Secondary Models Drawer & Offline Glossary (@routines-models)
// ============================================================================
describe('W6-3. packets-math-routines.html & packets-math-routines.js 1-click DOCX, 6 secondary models & offline 14-lang glossary (@routines-models)', () => {
  const vmApp = require('../packets-math-routines.js');
  const docx = require('../packets_docx.js');
  const zipLib = require('../packets_zip.js');
  const png1x1 = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8DwHwAFBQIAX8jx0gAAAABJRU5ErkJggg==';

  function readDocxXml(bytes) {
    const text = new TextDecoder('utf-8').decode(bytes);
    const s = text.indexOf('<w:document');
    const e = text.indexOf('</w:document>');
    expect(s).toBeGreaterThan(0);
    expect(e).toBeGreaterThan(s);
    return text.slice(s, e + '</w:document>'.length);
  }

  it('lazy-loads zip/docx (not eager in <head>) and produces valid async DOCX handouts with embedded SVGs, blank mat, OMML & Check-mode hygiene', async () => {
    const html = read('packets-math-routines.html');
    expect(html).not.toMatch(/<script[^>]+packets_(?:zip|docx)\.js/);
    expect(html).toContain('id="mr-docx"');
    expect(html).toContain('id="mr-secondary-models"');
    expect(html).toContain('id="mr-sec-open"');
    expect(html).toContain('id="mr-sec-docx"');

    const rasterCalls = [];
    const rasterizer = async (svgUri) => {
      rasterCalls.push(svgUri);
      return png1x1;
    };
    const pracDocx = await vmApp.docxFileAsync('make-ten', false, 'es', { docxLib: docx, zip: zipLib, rasterizer });
    expect(pracDocx && pracDocx.bytes && pracDocx.bytes.length).toBeGreaterThan(3000);
    expect(rasterCalls.length).toBeGreaterThanOrEqual(2);
    const pracXml = readDocxXml(pracDocx.bytes);
    expect(new DOMParser().parseFromString(pracXml, 'application/xml').querySelector('parsererror')).toBeNull();
    expect(pracXml).toContain('Blank Printable Work Mat');
    expect(pracXml).toMatch(/drawing|blip/i);

    // Check/Review mode strips worked model & non-frame practice scaffolds (only blank mat rasterized)
    const revCalls = [];
    const revDocx = await vmApp.docxFileAsync('make-ten', true, 'en', {
      docxLib: docx,
      zip: zipLib,
      rasterizer: async (uri) => { revCalls.push(uri); return png1x1; },
    });
    expect(revDocx && revDocx.bytes && revDocx.bytes.length).toBeGreaterThan(2000);
    expect(revCalls.length).toBeLessThan(rasterCalls.length);
  });

  it('wires all 6 Wave 5 secondary visual models, blank mats, Secondary Math handoff links & async secondary DOCX', async () => {
    const expectedIds = ['coordinate', 'inequality', 'chips', 'distributive', 'data_plot', 'pythagorean'];
    const ids = vmApp.secondaryModels.map((m) => m.kind);
    for (const id of expectedIds) expect(ids).toContain(id);

    for (const m of vmApp.secondaryModels) {
      const href = vmApp.secondaryHref(m.kind, ['Blue7']);
      expect(href).toMatch(/^packets-math-secondary\.html#strand=/);
      expect(href).toContain('unit=');
      expect(href).toContain('learners=Blue7');

      const matHtml = vmApp.secondaryMatFile(m.kind);
      expect(matHtml).toContain('<svg');
      expect(matHtml).not.toMatch(/NaN|undefined|Infinity/);
    }

    const secDocx = await vmApp.secondaryDocxFileAsync('coordinate', 'es', {
      docxLib: docx,
      zip: zipLib,
      rasterizer: async () => png1x1,
    });
    expect(secDocx && secDocx.bytes && secDocx.bytes.length).toBeGreaterThan(2000);
    const secXml = readDocxXml(secDocx.bytes);
    expect(new DOMParser().parseFromString(secXml, 'application/xml').querySelector('parsererror')).toBeNull();
  });

  it('embeds 14-language bilingual math glossary drawer inside offline studentFile() with RTL support and VerifyCore closed (0/0)', () => {
    const gloss = vmApp.buildOfflineBilingualGlossary(vmApp.compile('make-ten'));
    expect(gloss && Object.keys(gloss).length).toBe(14);
    expect(Array.isArray(gloss.ar) && gloss.ar.length).toBeGreaterThanOrEqual(6);
    expect(Array.isArray(gloss.ps) && gloss.ps.length).toBeGreaterThanOrEqual(6);

    const offlineHtml = vmApp.studentFile('make-ten', false, 0, 'ar');
    expect(offlineHtml).toContain('data-mr-bilingual-glossary');
    expectVerifyClosed(offlineHtml, 'make-ten-offline.html');
  });
});

// ============================================================================
// W6-4. Secondary Math Widgets, Parallel Form B, Scratchpad & Glossary (@secondary-math)
// ============================================================================
describe('W6-4. Secondary Math interactive pure-DOM SVG widgets, Form B, scratchpad, worked example & 14-lang glossary (@secondary-math)', () => {
  const sec = require('../packet_math_secondary_builder.js');
  const zipLib = require('../packets_zip.js');
  const mathRender = require('../packets_math_render.js');

  function openOfflineHtml(html) {
    const dom = new JSDOM(html, { runScripts: 'dangerously', url: 'https://local.test/packet.html' });
    openedDoms.push(dom.window);
    return dom.window;
  }

  function startStudent(win) {
    const doc = win.document;
    const inp = doc.querySelector('#learner-name');
    if (inp) inp.value = 'River7';
    const adj = doc.querySelector('#learner-adj');
    const ani = doc.querySelector('#learner-animal');
    if (adj && ani) { adj.selectedIndex = 1; ani.selectedIndex = 1; }
    const startBtn = doc.querySelector('#app button.primary');
    expect(startBtn).not.toBeNull();
    startBtn.click();
  }

  it('keeps the original answer history when a student uses a guided example after two misses', () => {
    const built = sec.buildHtml({ unitId: 'ms_rat_u1', mode: 'practice', loader: takeHome, mathRender, stationBilingual });
    const w = openOfflineHtml(built.html);
    startStudent(w);
    const doc = w.document;
    const q = (selector) => doc.querySelector(selector);
    const key = 'alloflow-take-home:' + built.lesson.lessonId + ':' + built.lesson.revision;
    const current = () => JSON.parse(w.localStorage.getItem(key)).items[0];
    const item = built.lesson.blocks[0].items[0];
    const field = q('[data-sec-answer-input]');
    const enter = (input, value) => {
      input.value = value;
      input.dispatchEvent(new w.Event('input', { bubbles: true }));
      input.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Enter', cancelable: true, bubbles: true }));
    };
    expect(doc.querySelector('label[for="' + field.id + '"]').textContent).toMatch(/answer/i);
    enter(field, ' ');
    expect(field.getAttribute('aria-invalid')).toBe('true');
    expect(doc.activeElement).toBe(field);
    enter(field, '101');
    expect(field.hasAttribute('aria-invalid')).toBe(false);
    expect(current().responses).toEqual(['101']);
    const help = q('[data-sec-rescue]');
    expect(help.hidden).toBe(true);
    enter(field, '102');
    expect(current().responses).toEqual(['101', '102']);
    expect(help.hidden).toBe(false);
    expect(doc.activeElement).toBe(help.querySelector('h3'));
    const step = [...help.querySelectorAll('[data-rescue-stage="2"] button')];
    const correct = item.rescue.microCheck.answer;
    step.find((b) => b.textContent !== correct).click();
    expect(help.querySelector('[role="status"]').hidden).toBe(false);
    step.find((b) => b.textContent === correct).click();
    const transfer = q('[data-rescue-transfer-input]');
    expect(doc.activeElement).toBe(transfer);
    enter(transfer, '');
    expect(doc.activeElement).toBe(transfer);
    enter(transfer, String(item.rescue.transfer.target));
    expect(doc.activeElement).toBe(field);
    expect(help.hidden).toBe(true);
    expect(field.disabled).toBe(false);
    enter(field, String(item.target));
    expect(current()).toMatchObject({
      done: true, firstTry: false, correct: true, attempts: 3,
      responses: ['101', '102', String(item.target)],
    });
    expect(current().practice).toBeFalsy();
    expect(q('[data-sec-math-item]').hasAttribute('data-ms-finished')).toBe(true);
    expect(q('[data-next]').hidden).toBe(false);
  });

  it('provides 33 disjoint Form B units (99 items) without altering Form A prompts, plus AB 6-packet bundle & maker controls', () => {
    expect(sec.UNITS.length).toBe(33);
    expect(sec.allBuiltInPrompts().length).toBe(99);
    for (const u of sec.UNITS) {
      const formA = sec.getUnitItems(u.id, 'A');
      const formB = sec.getUnitItems(u.id, 'B');
      expect(formA.length).toBe(3);
      expect(formB.length).toBe(3);
      const aPrompts = new Set(formA.map((x) => x.prompt));
      formB.forEach((b, idx) => {
        expect(aPrompts.has(b.prompt), u.id + ' Form B prompt overlap').toBe(false);
        expect(String(b.target).trim(), u.id + ' Form B slot ' + idx + ' target overlap').not.toBe(String(formA[idx].target).trim());
      });
    }

    // Maker HTML preserves #file-count === eighteen and exposes Form A/B selectors
    const makerHtml = read('packets-math-secondary.html');
    expect(makerHtml).toContain('id="ms-form"');
    expect(makerHtml).toContain('id="ms-bundle-form"');
    expect(makerHtml).toMatch(/id="file-count"[^>]*>eighteen</);

    // 3-Strand Bundle ZIP with bundleForms: 'AB' emits 6 student HTML packets (A + B for 3 strands) + Teacher Key
    const abZip = sec.buildTier1BundleZip({ bundleForms: 'AB', mode: 'practice', loader: takeHome, mathRender, stationBilingual }, zipLib);
    expect(abZip && abZip.files).toBeTruthy();
    const studentHtmlEntries = abZip.files.filter((f) => /\.html$/i.test(f.name) && !/Teacher-Answer-Key/i.test(f.name));
    expect(studentHtmlEntries.length).toBe(6);
    expect(studentHtmlEntries.some((f) => f.name.includes('-form-b.html'))).toBe(true);
  });

  it('mounts and operates all 4 interactive pure-DOM SVG widgets + scratchpad + worked example + 14-lang glossary in Practice mode, strips scaffolds in Check mode, and passes VerifyCore closed (0/0)', () => {
    const widgetChecks = [
      { unitId: 'ms_rat_u1', sel: '[data-ms-chips-mat="1"]', action: (doc) => {
        const addPos = Array.from(doc.querySelectorAll('[data-ms-chips-mat="1"] button')).find((b) => /\+1/.test(b.textContent));
        expect(addPos).toBeTruthy();
        addPos.click();
        expect(doc.querySelector('[data-ms-chips-readout]').textContent.length).toBeGreaterThan(0);
      }},
      { unitId: 'ms_geo_u2', sel: '[data-coord-plane="1"]', action: (doc) => {
        const pt = doc.querySelector('[data-coord-pt]');
        expect(pt).not.toBeNull();
        pt.dispatchEvent(new doc.defaultView.MouseEvent('click', { bubbles: true }));
        expect(doc.querySelector('[data-coord-marker="1"]')).not.toBeNull();
        const triBtn = doc.querySelector('[data-coord-toggle-tri="1"]');
        expect(triBtn).not.toBeNull();
        triBtn.click();
      }},
      { unitId: 'ms_alg_u4', sel: '[data-area-box="1"]', action: (doc) => {
        const i1 = doc.querySelector('[data-area-inp="1"]');
        const i2 = doc.querySelector('[data-area-inp="2"]');
        expect(i1 && i2).toBeTruthy();
        i1.value = '6x'; i1.dispatchEvent(new doc.defaultView.Event('input', { bubbles: true }));
        i2.value = '9'; i2.dispatchEvent(new doc.defaultView.Event('input', { bubbles: true }));
        const chk = doc.querySelector('[data-area-check="1"]');
        expect(chk).not.toBeNull();
        chk.click();
      }},
      { unitId: 'ms_alg_u7', sel: '[data-inequality-plotter="1"]', action: (doc) => {
        const tick = doc.querySelector('[data-ray-tick]');
        expect(tick).not.toBeNull();
        tick.dispatchEvent(new doc.defaultView.MouseEvent('click', { bubbles: true }));
      }},
    ];

    for (const w of widgetChecks) {
      for (const form of ['A', 'B']) {
        const prac = sec.buildHtml({ unitId: w.unitId, form, mode: 'practice', homeLanguages: ['ar'], loader: takeHome, mathRender, stationBilingual });
        expectVerifyClosed(prac.html, prac.filename);

        const chk = sec.buildHtml({ unitId: w.unitId, form, mode: 'check', homeLanguages: ['ar'], loader: takeHome, mathRender, stationBilingual });
        expectVerifyClosed(chk.html, chk.filename);

        if (form === 'B') {
          // Practice DOM: widget works, worked-example & glossary drawer present (with Arabic RTL)
          const pWin = openOfflineHtml(prac.html);
          startStudent(pWin);
          expect(pWin.document.querySelector(w.sel), w.unitId + ' widget').not.toBeNull();
          w.action(pWin.document);
          const workedToggle = pWin.document.querySelector('[data-ms-worked-toggle="1"]');
          expect(workedToggle).not.toBeNull();
          workedToggle.click();
          expect(pWin.document.querySelector('[data-ms-worked-panel="1"]')).not.toBeNull();
          const gloss = pWin.document.querySelector('[data-ms-glossary-drawer="1"]');
          expect(gloss).not.toBeNull();
          expect(gloss.querySelector('[dir="rtl"]')).not.toBeNull();

          // Check DOM: scratchpad, worked-example & glossary drawer strictly stripped!
          const cWin = openOfflineHtml(chk.html);
          startStudent(cWin);
          expect(cWin.document.querySelector('[data-ms-scratchpad="1"]')).toBeNull();
          expect(cWin.document.querySelector('[data-ms-worked-toggle="1"]')).toBeNull();
          expect(cWin.document.querySelector('[data-ms-glossary-drawer="1"]')).toBeNull();
        }
      }
    }

    // Equation Scratchpad on ms_alg_u5 Practice vs Check
    const eqPrac = sec.buildHtml({ unitId: 'ms_alg_u5', form: 'A', mode: 'practice', loader: takeHome, mathRender, stationBilingual });
    const eqWin = openOfflineHtml(eqPrac.html);
    startStudent(eqWin);
    const pad = eqWin.document.querySelector('[data-ms-scratchpad="1"]');
    expect(pad).not.toBeNull();
    const stepInp = pad.querySelector('input');
    expect(stepInp).not.toBeNull();
    stepInp.value = '2x = 12';
    stepInp.dispatchEvent(new eqWin.Event('input', { bubbles: true }));
    const chkBtn = Array.from(pad.querySelectorAll('button')).find((b) => /check step/i.test(b.textContent));
    expect(chkBtn).toBeTruthy();
    chkBtn.click();
    expect(pad.querySelector('.ms-scratch-ok, .ms-scratch-bad')).not.toBeNull();
  });
});

// ============================================================================
// W6-5. Math Placement 1-Click DOCX, 14-Lang Directions/Glossary & Precision Routing (@facts-checks)
// ============================================================================
describe('W6-5. Math Placement 1-click editable DOCX + scoring guide, 14-lang glossary/audio & precision routing (@facts-checks)', () => {
  const mp = require('../packet_math_placement_builder.js');
  const sec = require('../packet_math_secondary_builder.js');
  const docx = require('../packets_docx.js');
  const zipLib = require('../packets_zip.js');
  const mathRender = require('../packets_math_render.js');
  const secClips = require('../packets_read_aloud_math_secondary.js');
  const png1x1 = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8DwHwAFBQIAX8jx0gAAAABJRU5ErkJggg==';

  function readDocxXml(bytes) {
    const text = new TextDecoder('utf-8').decode(bytes);
    const s = text.indexOf('<w:document');
    const e = text.indexOf('</w:document>');
    expect(s).toBeGreaterThan(0);
    expect(e).toBeGreaterThan(s);
    return text.slice(s, e + '</w:document>'.length);
  }

  it('produces strict-XML editable Placement Check + Detached Scoring Guide DOCXs with 10 essential SVGs, OMML & Check-mode zero-hint hygiene, keeping #file-count exact', async () => {
    const html = read('packets-math-placement.html');
    expect(html).toContain('id="mp-download-docx"');
    expect(html).toContain('id="mp-download-guide-docx"');
    expect(html).toContain('id="mp-include-glossary"');
    expect(html).toContain('id="mp-multi-lang-fold"');
    expect(html).toContain('id="mp-run-glossary"');
    expect(html).toMatch(/id="file-count"[^>]*>thirteen</);
    expect(read('packets-math-placement.js')).not.toMatch(/\.innerHTML\s*=/);

    // 10 pure monochrome placement stimulus SVGs
    const svgs = mp.PLACEMENT_ITEMS.map((it) => mp.buildPlacementItemSvg(it)).filter(Boolean);
    expect(svgs.length).toBe(10);
    for (const s of svgs) {
      expect(s).toContain('<svg');
      expect(s).not.toMatch(/<script|onload=|onclick=|NaN|undefined/i);
    }

    const rasterCalls = [];
    const model = mp.buildPlacementDocxModel({ homeLanguages: ['es'], includeGlossary: false }, { stationBilingual });
    expect(model && model.mode).toBe('check');
    const fullDocx = await docx.buildVisualMathDocxAsync(model, {
      zip: zipLib,
      rasterizer: async (uri) => { rasterCalls.push(uri); return png1x1; },
    });
    expect(rasterCalls.length).toBe(10);
    const xml = readDocxXml(fullDocx.bytes);
    expect(new DOMParser().parseFromString(xml, 'application/xml').querySelector('parsererror')).toBeNull();
    expect(xml).toContain('<m:oMath>');
    expect(xml).toContain('<w:drawing>');

    // Standalone Teacher Placement Scoring Guide DOCX
    const guideModel = mp.buildPlacementScoringGuideDocxModel({}, { stationBilingual });
    const guideDocx = await docx.buildVisualMathDocxAsync(guideModel, { zip: zipLib, rasterizer: async () => png1x1 });
    expect(guideDocx && guideDocx.bytes && guideDocx.bytes.length).toBeGreaterThan(2000);
    const gXml = readDocxXml(guideDocx.bytes);
    expect(new DOMParser().parseFromString(gXml, 'application/xml').querySelector('parsererror')).toBeNull();
  });

  it('scopes exact 24/24 Placement Kore MP3 clips cleanly in EN & multilingual RTL offline files (VerifyCore closed 0/0) and routes all 24 skills to valid Secondary units & Studio skills', () => {
    expect(mp.PLACEMENT_ITEMS.length).toBe(24);
    const modKeys = Object.keys(mp.PRACTICE_MODULES);
    expect(modKeys.length).toBe(7);

    // 24/24 SKILL_ROUTING entries map to real Secondary Math units
    for (const item of mp.PLACEMENT_ITEMS) {
      const route = mp.SKILL_ROUTING[item.skill];
      expect(route, 'SKILL_ROUTING ' + item.skill).toBeTruthy();
      expect(sec.unitById(route.unit), 'unitById ' + route.unit).toBeTruthy();
      expect(typeof route.studioSkill === 'string' && route.studioSkill.length > 0).toBe(true);
    }

    // computePlacement emits precision Secondary Math + Math Studio deep links
    const answers = {};
    mp.PLACEMENT_ITEMS.forEach((it, idx) => { answers[it.id] = idx % 2 === 0 ? it.target : 'wrong'; });
    const placement = mp.computePlacement(answers);
    expect(placement && placement.strands).toBeTruthy();
    for (const strandId of ['rational_ops', 'proportions_algebra', 'geometry_data']) {
      const st = placement.strands[strandId];
      expect(st.recommendedUnit).toBeTruthy();
      expect(st.secondaryHref).toMatch(/^packets-math-secondary\.html#strand=/);
      expect(st.secondaryHref).toContain('unit=' + st.recommendedUnit);
      expect(st.recommendedStudioSkill).toBeTruthy();
      expect(st.studioHref).toMatch(/^packets-math-studio\.html#from=placement&skill=/);
    }

    // Multilingual RTL + exact 24/24 Kore MP3 clips under VerifyCore closed 0/0 & lean file size
    const built = mp.buildHtml({
      homeLanguages: ['es', 'ar'],
      includeGlossary: true,
      readAloudClips: secClips,
      loader: takeHome,
      mathRender,
      stationBilingual,
    });
    expect(built && built.html).toContain('data:audio/mpeg;base64,');
    expect(built.html.length).toBeLessThan(2000000);
    expectVerifyClosed(built.html, built.filename);

    // Practice module scoping + VerifyCore closed 0/0
    const mod = mp.buildPracticeHtml({
      moduleId: modKeys[0],
      readAloudClips: secClips,
      loader: takeHome,
      mathRender,
      stationBilingual,
    });
    expect(mod && mod.html).toContain('data:audio/mpeg;base64,');
    expectVerifyClosed(mod.html, mod.filename);
  });
});

// ============================================================================
// W6-7. Starter Packs Weekly Audio/DOCX/Pacing Guide & Playlists (@teach-core-a)
// ============================================================================
describe('W6-7. Starter Packs 8-week math track audio/DOCX/pacing guide & Playlists audio/unit preview/DOCX (@teach-core-a)', () => {
  const packs = require('../packets_starter_packs.js');
  const pl = require('../packet_playlist_builder.js');
  const sec = require('../packet_math_secondary_builder.js');
  const docx = require('../packets_docx.js');
  const zipLib = require('../packets_zip.js');
  const mathRender = require('../packets_math_render.js');
  const secClips = require('../packets_read_aloud_math_secondary.js');

  function readDocxXml(bytes) {
    const text = new TextDecoder('utf-8').decode(bytes);
    const s = text.indexOf('<w:document');
    const e = text.indexOf('</w:document>');
    expect(s).toBeGreaterThan(0);
    expect(e).toBeGreaterThan(s);
    return text.slice(s, e + '</w:document>'.length);
  }

  it('preserves PACKS (67) & STARTER_ARCS (12) counts and bundles Kore MP3 clips, 8 weekly OMML DOCXs & calm Pacing Guide inside weekly track ZIPs', async () => {
    expect(packs.PACKS.length).toBe(67);
    expect(packs.MATH_WEEKLY_TRACKS.length).toBe(3);
    expect(pl.STARTER_ARCS.length).toBe(12);

    const pacing = packs.buildMathWeeklyPacingGuideHtml('math_bridge');
    expect(pacing).toContain("script-src 'none'");
    expect(pacing).toContain("connect-src 'none'");
    expect(pacing).not.toMatch(/\blearner\b/i);
    const pacingBody = pacing.slice(pacing.indexOf('<body'));
    expect(pacingBody).not.toContain('!');

    const placement = require('../packet_math_placement_builder.js');
    const selBuilder = require('../packet_sel_builder.js');
    const built = packs.buildMathWeeklyTrackZip('math_bridge', zipLib, {
      loader: takeHome,
      docx,
      playlist: pl,
      sel: selBuilder,
      mathSecondary: sec,
      mathPlacement: placement,
      mathRender,
      stationBilingual,
      readAloudClips: secClips,
    });
    expect(built && Array.isArray(built.files)).toBe(true);
    const names = built.files.map((f) => f.fileName || f.name);
    expect(names).toContain('00-8-Week-Pacing-Guide.html');
    const docxNames = names.filter((n) => /\.docx$/i.test(n));
    expect(docxNames.length).toBe(8);
    // Unpack generated ZIP to verify Week 1 DOCX XML + Week 1 HTML Kore MP3 clips + VerifyCore
    // Read STORE ZIP entries (PK\x03\x04 local headers) built by packets_zip.js
    const readStoreZip = (bytes) => {
      const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
      const dec = new TextDecoder('utf-8');
      const out = [];
      let off = 0;
      while (off + 30 <= bytes.length && view.getUint32(off, true) === 0x04034b50) {
        const compLen = view.getUint32(off + 18, true);
        const nameLen = view.getUint16(off + 26, true);
        const extraLen = view.getUint16(off + 28, true);
        const name = dec.decode(bytes.subarray(off + 30, off + 30 + nameLen));
        const dataStart = off + 30 + nameLen + extraLen;
        out.push({ name, bytes: bytes.subarray(dataStart, dataStart + compLen) });
        off = dataStart + compLen;
      }
      return out;
    };
    const totalLen = built.parts.reduce((acc, p) => acc + p.length, 0);
    const zipBytes = new Uint8Array(totalLen);
    let o = 0;
    for (const p of built.parts) { zipBytes.set(p, o); o += p.length; }
    const unpacked = readStoreZip(zipBytes);
    const w1DocxEntry = unpacked.find((e) => /01-Week-1-.*\.docx$/i.test(e.name));
    expect(w1DocxEntry).toBeTruthy();
    const w1Xml = readDocxXml(w1DocxEntry.bytes);
    expect(new DOMParser().parseFromString(w1Xml, 'application/xml').querySelector('parsererror')).toBeNull();

    const w1HtmlEntry = unpacked.find((e) => /01-Week-1-.*\.html$/i.test(e.name));
    expect(w1HtmlEntry).toBeTruthy();
    const w1Html = new TextDecoder('utf-8').decode(w1HtmlEntry.bytes);
    expect(w1Html).toContain('data:audio/mpeg;base64,');
    expectVerifyClosed(w1Html, w1HtmlEntry.name);
  });

  it('wires math_secondary Kore clips, unitId persistence, Secondary Math unit selector preview & 1-click companion DOCX in Playlists', () => {
    const res = pl.buildPlaylistPacket({
      title: 'Secondary Algebra Playlist',
      stages: [
        { activity: 'math_sec_algebra', title: 'Equations Practice', unitId: 'ms_alg_u5', mode: 'practice' },
        { activity: 'math_sec_algebra', title: 'Inequalities Practice', unitId: 'ms_alg_u7', mode: 'practice' },
      ],
      loader: takeHome,
      mathSecondary: sec,
      mathRender,
      stationBilingual,
      readAloudClips: { math_secondary: secClips },
    });
    expect(res && res.html).toContain('data:audio/mpeg;base64,');
    expectVerifyClosed(res.html, res.filename);

    // unitId round-trip via readPlaylistPacket
    const parsed = pl.readPlaylistPacket(res.html);
    expect(parsed && parsed.stages && parsed.stages[0] && parsed.stages[0].unitId).toBe('ms_alg_u5');
    expect(parsed.stages[1].unitId).toBe('ms_alg_u7');

    // Companion DOCX model -> valid strict-XML .docx
    const model = pl.buildMathCompanionDocxModel(res, { mathSecondary: sec, mathRender, stationBilingual });
    expect(model && Array.isArray(model.sections) && model.sections.length).toBeGreaterThan(0);
    const companionDocx = docx.buildVisualMathDocx(model, { zip: zipLib });
    expect(companionDocx && companionDocx.bytes && companionDocx.bytes.length).toBeGreaterThan(2000);
    const cXml = readDocxXml(companionDocx.bytes);
    expect(new DOMParser().parseFromString(cXml, 'application/xml').querySelector('parsererror')).toBeNull();

    // Static hygiene & selector hooks in packets-playlist.js / packets-packs.js
    const plJs = read('packets-playlist.js');
    expect(plJs).toContain('data-stage-sec-unit');
    expect(plJs).toContain('data-stage-sec-preview');
    expect(plJs).toContain('download-math-docx');
    expect(plJs).toContain('05-Math-Companion-Handout.docx');
    expect(plJs).not.toMatch(/\.innerHTML\s*=/);
    const packsJs = read('packets-packs.js');
    expect(packsJs).toContain('ensureDocxTools');
    expect(packsJs).not.toMatch(/\.innerHTML\s*=/);
  });
});

// ============================================================================
// W6-6. Results/Follow-up Extended Diagnostics, math_studio_check, Brief DOCX & Class (@results-class)
// ============================================================================
describe('W6-6. Results extended diagnostics, math_studio_check CSV, Small-Group Brief DOCX & Class audio/DOCX (@results-class)', () => {
  const rr = require('../packets_results_reader.js');
  const fu = require('../packets_followup.js');
  const docx = require('../packets_docx.js');
  const zipLib = require('../packets_zip.js');

  function readDocxXml(bytes) {
    const text = new TextDecoder('utf-8').decode(bytes);
    const s = text.indexOf('<w:document');
    const e = text.indexOf('</w:document>');
    expect(s).toBeGreaterThan(0);
    expect(e).toBeGreaterThan(s);
    return text.slice(s, e + '</w:document>'.length);
  }

  it('registers Wave 5 extended-fact diagnostics + Wave 6 math_studio_check CSV contract with SHA-256 integrity, 160-char prompts & Follow-up routing', async () => {
    expect(rr.EXTENDED_ACTIVITIES.math_studio_check[1]).toBe('visual_math');
    for (const tok of [
      'diag_sign_error', 'diag_frac_add_den', 'diag_decimal_place', 'diag_eq_inverse',
      'diag_regroup_carry', 'diag_regroup_borrow', 'diag_ratio_scale', 'diag_remainder_drop',
      'diag_area_partial', 'diag_studio_path_0', 'diag_studio_path_1',
    ]) {
      expect(rr.MATH_DIAG_LABELS[tok], tok).toBeTruthy();
      expect(rr.mathCheckPatternMeta(tok), tok + ' meta').toBeTruthy();
    }

    // Zero (?<= lookbehind in packets_followup.js and packets-results.js
    expect(read('packets_followup.js')).not.toContain('(?<=');
    expect(read('packets-results.js')).not.toContain('(?<=');

    // Build canonical 24-col alloflow-packet-result/1 CSV for math_studio_check with SHA-256 #integrity
    const header = rr.COLUMNS.join(',');
    const longPrompt = 'Solve the two-step linear equation 3x + 7 = 28 by isolating the variable term first.';
    expect(longPrompt.length).toBeGreaterThan(60);
    const sid = 'studio-a1b2c3d4-linearEq-a-check-1';
    const pid = 'math-studio-linearEq';
    const form = 'A-check';
    const mkRow = (n, prompt, target, resp, ok, sup) => [
      'alloflow-packet-result/1', sid, pid, '1', form, 'check', 'Oak4',
      '2026-12-25T00:00:00', '2026-12-25T00:00:00', '0',
      String(n), 'linearEq_a_check_' + n, 'math_studio_check', '1-step & 2-step linear equations',
      '1', prompt, target, resp, ok ? '1' : '0', ok ? '1' : '0', '1', '0', sup, '',
    ].map(rr.csvCell).join(',');

    const dataLines = [
      mkRow(1, longPrompt, '7', '7', true, 'skill:linearEq;tier:developing;series:A;form:check'),
      mkRow(2, 'Solve 2x - 5 = 11', '8', '3', false, 'skill:linearEq;tier:developing;series:A;form:check;diag_eq_inverse'),
      mkRow(3, 'Solve 4x + 2 = 18', '4', '4', true, 'skill:linearEq;tier:developing;series:A;form:check'),
      mkRow(4, 'Solve 5x - 10 = 15', '5', '1', false, 'skill:linearEq;tier:developing;series:A;form:check;diag_eq_inverse'),
      mkRow(5, 'Solve 3x = 24', '8', '8', true, 'skill:linearEq;tier:developing;series:A;form:check'),
    ];
    const prefix = [pid, '1', form, sid].join('|');
    const hash = await rr.sha256(prefix + '\n' + dataLines.join('\n'));
    const csv = [
      header,
      ...dataLines,
      ['#summary', sid, 'title=1-step & 2-step linear equations', 'skill_id=linearEq', 'mastery_tier=developing', 'score=3/5', 'strand=algebra'].map(rr.csvCell).join(','),
      ['#integrity', 'sha256', hash].map(rr.csvCell).join(','),
    ].join('\n');

    const parsed = await rr.read(csv, 'studio-check.csv');
    expect(parsed.ok).toBe(true);
    expect(parsed.sessions.length).toBe(1);
    const sess = parsed.sessions[0];
    expect(sess.integrity).toBe('ok');
    expect(sess.items[0].word).toBe(longPrompt);

    const addedUp = rr.addUp([sess]);
    const mReport = rr.mathTeachingReport([sess]);
    expect(mReport).toBeTruthy();
    const gReport = rr.groupMathTeachingReport(addedUp.learners);
    expect(gReport && gReport.hasData).toBe(true);
    expect(gReport.misconceptionRows && gReport.misconceptionRows.length).toBeGreaterThan(0);
    expect(gReport.misconceptionRows.some((m) => m.code === 'diag_eq_inverse' && /packets-balance-teach\.html|packets-math-secondary\.html|packets-math-studio\.html/.test(m.href || ''))).toBe(true);

    // Follow-up analyzes math_studio_check and routes cleanly
    const fuRes = fu.analyzeFollowup({ scope: 'student', learner: addedUp.learners[0] }, { reader: rr });
    expect(fuRes).toBeTruthy();
    expect(fuRes.hasAny).toBe(true);
    expect(JSON.stringify(fuRes)).toMatch(/linearEq|packets-math-studio\.html|packets-balance-teach\.html/);
  });

  it('generates 1-click Editable Word Math Small-Group Intervention Brief (.docx) in batches of 6 and wires Class DOCX + Kore MP3 clips', async () => {
    const resJs = read('packets-results.js');
    expect(resJs).toContain('buildMathSmallGroupBriefDocxModel');
    expect(resJs).toContain('data-group-math-brief-docx');
    expect(resJs).toContain('ensureDocxTools');

    // Verify Class materials/build/planning hooks & zero innerHTML
    const cbJs = read('packets_class_build.js');
    const cmJs = read('packets_class_materials.js');
    const cpJs = read('packets_class_planning.js');
    expect(cbJs).toContain('classMathCompanionDocxAsync');
    expect(cbJs).toContain('resolveMathReadAloudClips');
    expect(cbJs).toContain('packets_math_routines_audio_shards/index.js');
    expect(cbJs).toContain('packets_math_secondary_audio_shards/index.js');
    expect(cmJs).toContain('math-docx-handout');
    expect(cpJs).toContain('data-class-math-plan-docx');
    expect(cbJs).not.toMatch(/\.innerHTML\s*=/);
    expect(cmJs).not.toMatch(/\.innerHTML\s*=/);
    expect(cpJs).not.toMatch(/\.innerHTML\s*=/);

    // Build 8 real parsed math_rehearsal sessions via rr.read() -> ensure Brief DOCX chunks into batches of 6 (6 + 2)
    const header = rr.COLUMNS.join(',');
    const sessions = [];
    for (const code of ['Ash1', 'Bay2', 'Cob3', 'Dew4', 'Elm5', 'Fir6', 'Gum7', 'Hop8']) {
      const sid = 'sess-ext-' + code;
      const rows = [
        ['alloflow-packet-result/1', sid, 'math-fact-ext', '1', 'A', 'practice', code, '2026-12-25T10:00:00', '2026-12-25T10:05:00', '300', '1', 'i1', 'math_rehearsal', 'Math Facts', '1', '-7 + 12', '5', '-5', '0', '0', '1', '3200', 'diag_sign_error', ''],
        ['alloflow-packet-result/1', sid, 'math-fact-ext', '1', 'A', 'practice', code, '2026-12-25T10:00:00', '2026-12-25T10:05:00', '300', '2', 'i2', 'math_rehearsal', 'Math Facts', '1', '2x + 3 = 11', '4', '7', '0', '0', '1', '3500', 'diag_eq_inverse', ''],
      ].map((r) => r.map(rr.csvCell).join(','));
      const csv = [header, ...rows, ['#summary', sid, 'title=Extended Math Facts', 'items_given=2', 'attempted=2', 'correct=0'].map(rr.csvCell).join(',')].join('\n');
      const r = await rr.read(csv, code + '.csv');
      expect(r.ok).toBe(true);
      sessions.push(r.sessions[0]);
    }
    const addedGroup = rr.addUp(sessions);
    const gMathDi = rr.groupMathTeachingReport(addedGroup.learners);
    expect(gMathDi.hasData).toBe(true);

    const html = read('packets-results.html');
    const dom = new JSDOM(html, { url: 'https://local.test/packets-results.html', runScripts: 'dangerously' });
    openedDoms.push(dom.window);
    dom.window.AlloPacketResults = rr;
    dom.window.AlloPacketFollowup = fu;
    dom.window.AlloPacketDocx = docx;
    dom.window.AlloPacketZip = zipLib;
    dom.window.eval(resJs);
    expect(dom.window.AlloPacketResultsUi && typeof dom.window.AlloPacketResultsUi.buildMathSmallGroupBriefDocxModel).toBe('function');
    const briefModel = dom.window.AlloPacketResultsUi.buildMathSmallGroupBriefDocxModel(gMathDi, null, null, addedGroup.learners);
    expect(briefModel).toBeTruthy();
    const briefDocx = docx.buildGeneralHandoutDocx(briefModel, { zip: zipLib, mathTypography: true, hideHeaderFields: true, answerKeyOn: false });
    expect(briefDocx && briefDocx.bytes && briefDocx.bytes.length).toBeGreaterThan(2000);
    const bXml = readDocxXml(briefDocx.bytes);
    expect(new DOMParser().parseFromString(bXml, 'application/xml').querySelector('parsererror')).toBeNull();
    expect(bXml).toContain('Ash1');
    expect(bXml).toContain('Hop8');
    expect(bXml).toMatch(/Group 1|Batch 1|Table 1|1–6|1-6/i);
    expect(bXml).toMatch(/Group 2|Batch 2|Table 2|7–8|7-8/i);
  });
});

// ============================================================================
// W6-8. Math Intervention Studio 24-Col CSV Export, studio_check & Site Plan (@di-studio)
// ============================================================================
describe('W6-8. Math Intervention Studio 24-col CSV export, stacked-fraction studio_check & Wave 6 site RUNTIME (@di-studio)', () => {
  const ev = require('../dev-tools/math-di-studio/evidence.js');
  const rr = require('../packets_results_reader.js');
  const site = require('../dev-tools/build_packets_site.cjs');

  it('produces canonical 24-column alloflow-packet-result/1 CSV from MathEvidence.resultsCsv that validates cleanly in packets_results_reader.js', async () => {
    expect(ev.RESULT_COLUMNS).toEqual(rr.COLUMNS);
    const lesson = {
      id: 'linearEq',
      title: '1-step & 2-step linear equations',
      strand: 'algebra',
      probes: ['q1'],
      items: [
        { q: 'Solve 2x + 3 = 11', n: '4' },
        { q: 'Solve 3x - 5 = 10', n: '5' },
        { q: 'Solve 4x + 1 = 21', n: '5' },
        { q: 'Solve 5x - 2 = 18', n: '4' },
        { q: 'Solve 6x = 42', n: '7' },
        { q: 'Solve 2x + 1 = 9', n: '4' },
        { q: 'Solve 3x - 2 = 13', n: '5' },
        { q: 'Solve 4x + 3 = 23', n: '5' },
        { q: 'Solve 5x - 1 = 19', n: '4' },
        { q: 'Solve 7x = 49', n: '7' },
      ],
    };
    const state = ev.fresh(lesson);
    ev.add(state, {
      id: 'linearEq',
      formSet: 'A',
      form: 'check',
      series: 'A',
      date: '2026-12-25',
      sid: 'studio-test-1',
      right: 3,
      total: 5,
      rows: [
        { q: 'Solve 2x + 3 = 11', n: '4', number: '4', correct: true, helped: false },
        { q: 'Solve 3x - 5 = 10', n: '5', number: '1', correct: false, helped: false },
        { q: 'Solve 4x + 1 = 21', n: '5', number: '5', correct: true, helped: false },
        { q: 'Solve 5x - 2 = 18', n: '4', number: '2', correct: false, helped: false },
        { q: 'Solve 6x = 42', n: '7', number: '7', correct: true, helped: false },
      ],
    });
    const out = await ev.resultsCsv([lesson], [state], { studentCode: 'Pine9', series: 'a1b2c3d4' }, { sha256: rr.sha256 });
    const csv = typeof out === 'string' ? out : out.csv;
    expect(typeof csv).toBe('string');
    expect(csv).toContain('math_studio_check');
    expect(csv).toContain('#summary');
    expect(csv).toContain('#integrity');

    const parsed = await rr.read(csv, 'studio-export.csv');
    expect(parsed.ok).toBe(true);
    expect(parsed.sessions.length).toBe(1);
    expect(parsed.sessions[0].integrity).toBe('ok');
    expect(parsed.sessions[0].learner).toBe('Pine9');
    expect(parsed.sessions[0].items.length).toBe(5);
    expect(parsed.sessions[0].items[0].activity).toBe('math_studio_check');
  });

  it('upgrades studio_check.js with pure-DOM stacked fractions & localService spoken math and registers Wave 6 lazy RUNTIME scripts in build_packets_site.cjs', () => {
    const scSrc = read('dev-tools/math-di-studio/studio_check.js');
    expect(scSrc).toContain('buildMathNode');
    expect(scSrc).toContain('fraction-notation');
    expect(scSrc).toContain('spokenMath');
    expect(scSrc).toContain('sc-listen');
    expect(scSrc).not.toMatch(/\.onkeydown\s*=/);

    const recSrc = read('dev-tools/math-di-studio/records.js');
    const tchSrc = read('dev-tools/math-di-studio/teacher.js');
    expect(recSrc).toContain('exportResultsCsv');
    expect(tchSrc).toContain('t-export-csv');
    expect(tchSrc).toContain('student-code');

    const siteSrc = read('dev-tools/build_packets_site.cjs');
    expect(siteSrc).toContain('packets-math-routines.js');
    expect(siteSrc).toContain('packets_math_routines_audio_shards/index.js');
    expect(siteSrc).toContain('packets_math_secondary_audio_shards/index.js');

    const planPlacement = site.plan({ pages: ['packets.html', 'packets-math-placement.html'] });
    expect(planPlacement.files.has('packets_docx.js')).toBe(true);
    const planRoutines = site.plan({ pages: ['packets.html', 'packets-math-routines.html'] });
    expect(planRoutines.files.has('packets_zip.js')).toBe(true);
    expect(planRoutines.files.has('packets_docx.js')).toBe(true);
    const planClass = site.plan({ pages: ['packets.html', 'packets-class.html'] });
    expect(planClass.files.has('packets_docx.js')).toBe(true);
    expect(planClass.files.has('packets_math_routines_audio_shards/index.js')).toBe(true);
    expect(planClass.files.has('packets_math_secondary_audio_shards/index.js')).toBe(true);
  });
});
