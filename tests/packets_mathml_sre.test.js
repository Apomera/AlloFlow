import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import vm from 'node:vm';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const mathRender = require('../packets_math_render.js');
const mathModelsFactory = require('../packets_math_models.js');
const areaStudio = require('../packets_area_model_teach_studio.js');
const balanceStudio = require('../packets_balance_teach_studio.js');
const fractionStudio = require('../packets_fraction_teach_studio.js');
const numberLineStudio = require('../packets_number_line_teach_studio.js');
const mathRoutinesApi = require('../packets-math-routines.js');
const verifier = require('../packets_verify_core.js');

const MATHML_NS = 'http://www.w3.org/1998/Math/MathML';

function makeDoc() {
  return new JSDOM('<!doctype html><html lang="en"><body><div id="host"></div></body></html>').window.document;
}

describe('packets_math_render.js: Pure-DOM Semantic MathML', () => {
  it('enforces strict CSP hygiene (zero .innerHTML, zero inline style=, zero external URLs)', () => {
    const src = readFileSync('packets_math_render.js', 'utf8');
    expect(src).not.toMatch(/\.innerHTML\b|\.outerHTML\b|insertAdjacentHTML|document\.write/i);
    expect(src).not.toMatch(/\bstyle\s*=/i);
    expect(src).not.toMatch(/https?:\/\//i);
  });

  it('emits semantic <math> DOM elements for fractions, mixed numbers, exponents, roots, equations, inequalities, coordinates, and negative numbers', () => {
    const doc = makeDoc();

    // 1. Fraction (inline)
    const frac = mathRender.createMathMLElement('3/4', { doc, display: 'inline' });
    expect(frac.namespaceURI).toBe(MATHML_NS);
    expect(frac.localName).toBe('math');
    expect(frac.getAttribute('display')).toBe('inline');
    const mfrac = frac.querySelector('mfrac');
    expect(mfrac).toBeTruthy();
    expect(mfrac.children[0].localName).toBe('mn');
    expect(mfrac.children[0].textContent).toBe('3');
    expect(mfrac.children[1].localName).toBe('mn');
    expect(mfrac.children[1].textContent).toBe('4');

    // 2. Mixed number (2 3/4) with invisible plus U+2064
    const mixed = mathRender.createMathMLElement('2 3/4', { doc });
    expect(mixed.querySelector('mfrac')).toBeTruthy();
    const mos = [...mixed.querySelectorAll('mo')].map((n) => n.textContent);
    expect(mos).toContain('\u2064');
    expect(mixed.querySelector('mn').textContent).toBe('2');

    // 3. Exponents (x^2 and 2^{n+1} and Unicode x³)
    const exp1 = mathRender.createMathMLElement('x^2', { doc, display: 'block' });
    expect(exp1.getAttribute('display')).toBe('block');
    const msup = exp1.querySelector('msup');
    expect(msup).toBeTruthy();
    expect(msup.children[0].localName).toBe('mi');
    expect(msup.children[0].textContent).toBe('x');
    expect(msup.children[1].localName).toBe('mn');
    expect(msup.children[1].textContent).toBe('2');

    const exp2 = mathRender.createMathMLElement('x\u00b3', { doc });
    expect(exp2.querySelector('msup')).toBeTruthy();
    expect(exp2.querySelector('msup').children[1].textContent).toBe('3');

    // 4. Square root & cube root
    const sq = mathRender.createMathMLElement('sqrt(16)', { doc });
    expect(sq.querySelector('msqrt')).toBeTruthy();
    expect(sq.querySelector('msqrt mn').textContent).toBe('16');

    const cbrt = mathRender.createMathMLElement('\\sqrt[3]{27}', { doc });
    expect(cbrt.querySelector('mroot')).toBeTruthy();
    expect(cbrt.querySelector('mroot').children[0].textContent).toBe('27');
    expect(cbrt.querySelector('mroot').children[1].textContent).toBe('3');

    // 5. Equation with implicit multiplication (2x + 3 = 11)
    const eq = mathRender.createMathMLElement('2x + 3 = 11', { doc });
    const eqOps = [...eq.querySelectorAll('mo')].map((n) => n.textContent);
    expect(eqOps).toContain('\u2062');
    expect(eqOps).toContain('+');
    expect(eqOps).toContain('=');
    expect([...eq.querySelectorAll('mi')].map((n) => n.textContent)).toEqual(['x']);

    // 6. Inequalities (x <= -5, y >= 2, a != b)
    const ineq = mathRender.createMathMLElement('x <= -5', { doc });
    const ineqOps = [...ineq.querySelectorAll('mo')].map((n) => n.textContent);
    expect(ineqOps).toContain('\u2264');
    expect(ineqOps).toContain('\u2212');
    const prefixMinus = ineq.querySelector('mo[form="prefix"]');
    expect(prefixMinus).toBeTruthy();
    expect(prefixMinus.textContent).toBe('\u2212');

    // 7. Coordinates ((3, -4))
    const coord = mathRender.createMathMLElement('(3, -4)', { doc });
    const fences = [...coord.querySelectorAll('mo[fence="true"]')].map((n) => n.textContent);
    expect(fences).toEqual(['(', ')']);
    expect(coord.querySelector('mo[separator="true"]').textContent).toBe(',');
    expect(coord.querySelector('mo[form="prefix"]').textContent).toBe('\u2212');

    // 8. Negative number (-3.5)
    const neg = mathRender.createMathMLElement('-3.5', { doc });
    expect(neg.querySelector('mo[form="prefix"]').textContent).toBe('\u2212');
    expect(neg.querySelector('mn').textContent).toBe('3.5');
  });

  it('produces valid compacted embedSource() that executes cleanly in an isolated VM context', () => {
    const src = mathRender.embedSource();
    expect(typeof src).toBe('string');
    expect(src.length).toBeGreaterThan(1000);
    expect(src).not.toMatch(/https?:\/\//i);
    expect(src).not.toMatch(/\.innerHTML\b/);

    const doc = makeDoc();
    const sandbox = { window: {}, globalThis: {}, document: doc };
    sandbox.window = sandbox;
    sandbox.globalThis = sandbox;
    const embedded = vm.runInNewContext(src, sandbox);
    expect(embedded).toBeTruthy();
    expect(sandbox.AlloPacketMathRender).toBe(embedded);

    const m = embedded.createMathMLElement('2 3/4 + x^2 = sqrt(16)', { doc });
    expect(m.localName).toBe('math');
    expect(m.querySelector('mfrac')).toBeTruthy();
    expect(m.querySelector('msup')).toBeTruthy();
    expect(m.querySelector('msqrt')).toBeTruthy();
    expect(embedded.toSpokenMath('3/4')).toBe('3 fourths');
  });

  it('normalizes spoken math offline and integrates optional host SRE without double-reading', async () => {
    expect(mathRender.toSpokenMath('3/4')).toBe('3 fourths');
    expect(mathRender.toSpokenMath('2 3/4')).toBe('2 and 3 fourths');
    expect(mathRender.toSpokenMath('x^2')).toBe('x squared');
    expect(mathRender.toSpokenMath('sqrt(16)')).toBe('square root of 16');
    expect(mathRender.toSpokenMath('(3, -4)')).toBe('point 3 comma negative 4');
    expect(mathRender.toSpokenMath('x <= -5')).toBe('x is less than or equal to negative 5');
    expect(mathRender.toSpokenMath('2x + 3 = 11')).toBe('2 x plus 3 equals 11');

    // Offline fallback when AlloMathSpeech is not loaded
    const offlineSpoken = await mathRender.toSpokenMathAsync('3/4');
    expect(offlineSpoken).toBe('3 fourths');

    // Optional host SRE (sre-assets) integration with allowRemoteFallback: false
    const doc = makeDoc();
    let sreCalledOpts = null;
    const sandbox = {
      window: null,
      globalThis: null,
      document: doc,
      AlloMathSpeech: {
        ready: () => true,
        toSpeech: (mml, opts) => {
          sreCalledOpts = { mml, opts };
          return Promise.resolve('three fourths');
        }
      }
    };
    sandbox.window = sandbox;
    sandbox.globalThis = sandbox;
    const hostRuntime = vm.runInNewContext(mathRender.embedSource(), sandbox);
    const sreSpoken = await hostRuntime.toSpokenMathAsync('3/4', { lang: 'en' });
    expect(sreSpoken).toBe('three fourths');
    expect(sreCalledOpts.mml).toContain('<mfrac>');
    expect(sreCalledOpts.opts.allowRemoteFallback).toBe(false);

    // Zero double-read guarantee: renderMathInto mounts visible <math> with NO sibling .sr-only duplicate
    const host = doc.getElementById('host');
    const staleSr = doc.createElement('span');
    staleSr.className = 'sr-only';
    staleSr.textContent = '3 fourths';
    host.appendChild(staleSr);

    mathRender.renderMathInto(host, '3/4', { doc });
    expect(host.querySelectorAll('math')).toHaveLength(1);
    expect(host.querySelector('.sr-only')).toBeNull();
    expect(host.getAttribute('data-math-spoken')).toBe('3 fourths');
    expect(mathRender.hasDoubleReadDuplicate(host)).toBe(false);

    // Verify helper detects an accidental double-read duplicate if injected
    const badDupe = doc.createElement('span');
    badDupe.className = 'sr-only';
    badDupe.textContent = '3 fourths';
    host.appendChild(badDupe);
    expect(mathRender.hasDoubleReadDuplicate(host)).toBe(true);
  });
});

describe('Visual Math Model Text & Data-Table Disclosures', () => {
  it('renders keyboard-accessible <details class="math-model-table-disclosure"> across number lines, area models, fraction bars, and balance scales', () => {
    const doc = makeDoc();
    const models = mathModelsFactory();

    // Number line via packets_math_models.js
    const nlSpec = { kind: 'line', start: 7, distance: 6, ones: false };
    const nlTask = models.task(nlSpec, [3, 3]);
    expect(nlTask.tableModel.kind).toBe('number-line');
    const nlDisc = models.createModelTableDisclosure(doc, nlSpec, [3, 3]);
    expect(nlDisc.localName).toBe('details');
    expect(nlDisc.className).toBe('math-model-table-disclosure');
    expect(nlDisc.querySelector('summary').textContent).toBe('Show visual model as text and table');
    expect(nlDisc.querySelector('table caption').textContent).toContain('Number line');
    expect(nlDisc.querySelectorAll('th[scope="col"]').length).toBeGreaterThanOrEqual(2);
    expect(nlDisc.querySelectorAll('tbody tr').length).toBeGreaterThanOrEqual(2);

    // Fraction bars via packets_math_models.js
    const fbSpec = { kind: 'bars', bars: [[1, 3], [1, 4]], parts: 12, subtract: false };
    const fbDisc = models.createModelTableDisclosure(doc, fbSpec, [4, 3]);
    expect(fbDisc.getAttribute('data-model-kind')).toBe('fraction-bars');
    expect(fbDisc.textContent).toContain('4/12');
    expect(fbDisc.textContent).toContain('3/12');

    // Area model studio disclosure (does not leak product when unrevealed)
    const amProb = areaStudio.analyzeAreaModel(23, 14);
    const amHidden = areaStudio.buildAreaModelTableDisclosure(doc, amProb, false, false);
    expect(amHidden.className).toBe('math-model-table-disclosure');
    expect(amHidden.querySelector('summary').textContent).toBe('Show visual model as text and table');
    expect(amHidden.textContent).not.toContain(String(amProb.answer));
    const amShown = areaStudio.buildAreaModelTableDisclosure(doc, amProb, true, true);
    expect(amShown.textContent).toContain(String(amProb.answer));

    // Balance scale studio disclosure (does not leak x when unrevealed)
    const bsEq = balanceStudio.analyzeEquation('2x + 3 = 11');
    const bsHidden = balanceStudio.buildBalanceScaleTableDisclosure(doc, bsEq, false, false);
    expect(bsHidden.className).toBe('math-model-table-disclosure');
    expect(bsHidden.textContent).toContain('2x + 3');
    expect(bsHidden.textContent).not.toContain('x = 4');
    const bsShown = balanceStudio.buildBalanceScaleTableDisclosure(doc, bsEq, true, true);
    expect(bsShown.textContent).toContain('x = 4');

    // Fraction teach studio disclosure (does not leak comparison symbol when unrevealed)
    const frPair = fractionStudio.analyzePair(3, 4, 2, 3);
    const frHidden = fractionStudio.buildFractionTableDisclosure(doc, frPair, false);
    expect(frHidden.className).toBe('math-model-table-disclosure');
    expect(frHidden.textContent).toContain('3/4');
    expect(frHidden.textContent).toContain('2/3');
    expect(frHidden.textContent).not.toContain('3/4 > 2/3');

    // Open number line studio disclosure (does not leak answer when unrevealed)
    const nlProb = numberLineStudio.analyzeNumberLine('38 + 25');
    const nlStudioHidden = numberLineStudio.buildNumberLineTableDisclosure(doc, nlProb, true, false, false);
    expect(nlStudioHidden.className).toBe('math-model-table-disclosure');
    expect(nlStudioHidden.textContent).toContain('38');
    expect(nlStudioHidden.textContent).not.toContain('63');
  });

  it('wires visual model disclosures and MathML into packets-math-practice.js worksheets and offline math routines files', () => {
    const html = readFileSync('packets-math-practice.html', 'utf8');
    const dom = new JSDOM(html, { runScripts: 'outside-only', url: 'https://packets.test/packets-math-practice.html' });
    const w = dom.window;
    w.eval(readFileSync('packets_math_render.js', 'utf8'));
    for (const s of dom.window.document.querySelectorAll('script[src]')) {
      w.eval(readFileSync(s.getAttribute('src'), 'utf8'));
    }

    const wsHtml = w.AlloMathWorksheet.buildMathWorksheetHtml({
      title: 'Accessible Fact Practice',
      scaffolded: true,
      includeAnswerKey: false,
      facts: [
        { a: 6, b: 7, op: 'add' },
        { a: 14, b: 5, op: 'sub' },
        { a: 3, b: 4, op: 'mul' },
        { a: 12, b: 3, op: 'div' }
      ]
    });
    const wsDoc = new JSDOM(wsHtml).window.document;
    const disclosures = [...wsDoc.querySelectorAll('details.math-model-table-disclosure')];
    expect(disclosures).toHaveLength(4);
    for (const d of disclosures) {
      expect(d.querySelector('summary').textContent).toBe('Show visual model as text and table');
      expect(d.querySelector('table caption')).toBeTruthy();
    }

    // Pure-DOM MathML rendering via AlloMathWorksheet.renderFactMath (zero double-read)
    const box = dom.window.document.createElement('div');
    w.AlloMathWorksheet.renderFactMath(box, '7 x 8 = 56');
    expect(box.querySelector('math')).toBeTruthy();
    expect(w.AlloPacketMathRender.hasDoubleReadDuplicate(box)).toBe(false);

    // Offline visual math routine student file embeds AlloPacketMathRender cleanly and verifies closed
    const studentHtml = mathRoutinesApi.studentFile('make-ten');
    const report = verifier.verifyPacket(studentHtml);
    expect(report.result).toBe('closed');
    expect(studentHtml).toContain('AlloPacketMathRender');
  });
});
