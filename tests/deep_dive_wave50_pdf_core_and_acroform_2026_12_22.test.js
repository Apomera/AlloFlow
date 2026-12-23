import { describe, it, expect } from 'vitest';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const PdfCore = require('../desktop/mcp/remediation_pdf_core.cjs');
const AcroOverlay = require('../desktop/mcp/remediation_acroform_overlay.cjs');

function makeMockPage(controls) {
  return {
    async evaluate(fn, arg) {
      const origDoc = globalThis.document;
      const origGcs = globalThis.getComputedStyle;
      const origCss = globalThis.CSS;
      globalThis.document = {
        querySelectorAll(sel) {
          return sel === 'input, textarea, select' ? controls : [];
        },
        getElementById() { return null; },
        querySelector() { return null; },
        createElement() {
          const attrs = new Map();
          return {
            setAttribute(k, v) { attrs.set(k, v); },
            getAttribute(k) { return attrs.get(k) || ''; },
          };
        },
      };
      globalThis.getComputedStyle = () => ({ display: 'block', visibility: 'visible', opacity: '1' });
      globalThis.CSS = { escape: (s) => String(s) };
      try {
        return fn(arg);
      } finally {
        globalThis.document = origDoc;
        globalThis.getComputedStyle = origGcs;
        globalThis.CSS = origCss;
      }
    },
  };
}

function makeInputControl(idx, extra = {}) {
  const attrs = new Map([
    ['type', extra.type || 'text'],
    ['name', extra.name || `field_${idx}`],
    ['aria-label', extra.label || `Field ${idx}`],
  ]);
  return {
    tagName: 'INPUT',
    id: extra.id || `f_${idx}`,
    name: extra.name || `field_${idx}`,
    disabled: Boolean(extra.disabled),
    required: false,
    readOnly: false,
    checked: false,
    value: '',
    style: { setProperty() {} },
    matches: () => Boolean(extra.disabled),
    getAttribute(k) { return attrs.get(k) ?? null; },
    hasAttribute(k) { return attrs.has(k); },
    setAttribute(k, v) { attrs.set(k, v); },
    closest() { return null; },
    getBoundingClientRect: () => ({ width: extra.hidden ? 0 : 120, height: extra.hidden ? 0 : 24, top: idx * 28, left: 10 }),
    insertAdjacentElement() {},
  };
}

describe('Wave 50 — PDF core Unicode noncharacter stripping & AcroForm truncation disclosure', () => {
  it('strips U+FDD0–U+FDEF, U+FFFE, and U+FFFF noncharacters in prepareHtmlForChromiumPdf', () => {
    const dirty = '<!DOCTYPE html><html lang="en"><head><title>Nonchar Test</title></head><body><p>Alpha\uFFFEBeta\uFFFFGamma\uFDD0Delta\uFDEFEpsilon\uFFFDZeta</p></body></html>';
    const res = PdfCore.prepareHtmlForChromiumPdf(dirty, { title: 'Nonchar Test', lang: 'en' });
    expect(res.html).not.toMatch(/[\uFDD0-\uFDEF\uFFFD\uFFFE\uFFFF]/);
    expect(res.html).toContain('AlphaBetaGammaDeltaEpsilonZeta');
  });

  it('preserves ordinary text, accented letters, and math symbols when stripping noncharacters', () => {
    const clean = '<!DOCTYPE html><html lang="en"><head><title>Keep Valid</title></head><body><p>Café — F(1, 34) = 28.20, p &lt; 0.001, η² = 0.42, \uFFFErepaired</p></body></html>';
    const res = PdfCore.prepareHtmlForChromiumPdf(clean, { title: 'Keep Valid', lang: 'en' });
    expect(res.html).toContain('Café — F(1, 34) = 28.20');
    expect(res.html).toContain('η² = 0.42');
    expect(res.html).toContain('repaired');
    expect(res.html).not.toContain('\uFFFE');
  });

  it('reports non-truncated counts cleanly when controls <= maxWidgets', async () => {
    const controls = [
      makeInputControl(1),
      makeInputControl(2),
      makeInputControl(3, { type: 'submit' }),
      makeInputControl(4, { disabled: true }),
    ];
    const out = await AcroOverlay.instrumentFormControlsInPage(makeMockPage(controls), 'n1', { maxWidgets: 5 });
    expect(out.truncated).toBe(false);
    expect(out.sourceWidgetCount).toBe(2);
    expect(out.preservedWidgetCount).toBe(2);
    expect(out.truncatedWidgetsCount).toBe(0);
    expect(out.truncationDisclosure).toBe('');
    expect(out.fields).toHaveLength(2);
    expect(out.skippedCount).toBe(2);
  });

  it('exposes explicit source/preserved/truncated counts and honest disclosure when controls > MAX_ACROFORM_WIDGETS', async () => {
    const controls = Array.from({ length: 405 }, (_, i) => makeInputControl(i + 1));
    controls.push(makeInputControl(406, { type: 'hidden' }));
    const out = await AcroOverlay.instrumentFormControlsInPage(makeMockPage(controls), 'n2');
    expect(AcroOverlay.MAX_ACROFORM_WIDGETS).toBe(400);
    expect(out.truncated).toBe(true);
    expect(out.sourceWidgetCount).toBe(405);
    expect(out.preservedWidgetCount).toBe(400);
    expect(out.truncatedWidgetsCount).toBe(5);
    expect(out.fields).toHaveLength(400);
    expect(out.skippedCount).toBe(6); // 5 truncated + 1 hidden
    expect(out.truncationDisclosure).toMatch(/Preserved 400 of 405/);
    expect(out.truncationDisclosure).toMatch(/5 omitted/);
    expect(out.truncationDisclosure).toMatch(/400/);
  });
});
