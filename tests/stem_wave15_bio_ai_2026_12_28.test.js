import { describe, it, expect, vi } from 'vitest';
import { createRequire } from 'node:module';
import fs from 'fs';
import path from 'path';

const require = createRequire(import.meta.url);
const ROOT = process.cwd();
const MODULES_DIR = ['desktop/web-app/node_modules', 'node_modules']
  .map((p) => path.resolve(ROOT, p))
  .find((p) => fs.existsSync(path.resolve(p, 'react')));
const React = require(path.resolve(MODULES_DIR, 'react'));
const { createRoot } = require(path.resolve(MODULES_DIR, 'react-dom/client'));
const { act } = require(path.resolve(MODULES_DIR, 'react-dom/test-utils'));

function mountNode(element) {
  const container = document.createElement('div');
  document.body.appendChild(container);
  const root = createRoot(container);
  act(() => { root.render(element); });
  return {
    container,
    unmount() {
      act(() => { root.unmount(); });
      container.remove();
    }
  };
}

function loadStemTool(filename) {
  window.StemLab = {
    _registry: {},
    _order: [],
    registerTool(id, cfg) { cfg.id = id; this._registry[id] = cfg; this._order.push(id); },
    isRegistered(id) { return !!this._registry[id]; },
    getRegisteredTools() { return this._order.map((id) => this._registry[id]); },
    renderTool(id, ctx) { return this._registry[id].render(ctx); }
  };
  const src = fs.readFileSync(path.join(ROOT, 'stem_lab', filename), 'utf8');
  new Function(src)();
  return window.StemLab;
}

describe('Wave 15 Flagship Biology (AlphaFold ΔpLDDT + CVD) & AI (LLM Citation Audit Sandbox)', () => {
  it('AlphaFold toggles Okabe-Ito colorblind palette and renders Missense ΔpLDDT SVG Lab with keyboard tabs', () => {
    const lab = loadStemTool('stem_tool_alphafold.js');
    const announceToSR = vi.fn();
    const ctx = {
      React,
      t: (_k, fb) => fb || _k,
      theme: 'dark',
      isDark: true,
      isContrast: false,
      toolData: {},
      setToolData: vi.fn(),
      announceToSR
    };
    const { container, unmount } = mountNode(React.createElement(() => lab.renderTool(lab._order[0], ctx)));
    try {
      const cvdBtn = container.querySelector('[data-alphafold-cvd="1"]');
      expect(cvdBtn).toBeTruthy();
      expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');
      act(() => { cvdBtn.click(); });
      expect(cvdBtn.getAttribute('aria-pressed')).toBe('true');

      // Keyboard roving across ribbon -> pae -> variant
      const tabRibbon = container.querySelector('#af-stage-tab-ribbon');
      const tabPae = container.querySelector('#af-stage-tab-pae');
      const tabVariant = container.querySelector('#af-stage-tab-variant');
      expect(tabVariant).toBeTruthy();
      tabRibbon.focus();
      act(() => { tabRibbon.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true })); });
      expect(tabPae.getAttribute('aria-selected')).toBe('true');
      act(() => { tabPae.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true })); });
      expect(tabVariant.getAttribute('aria-selected')).toBe('true');

      // Verify Missense ΔpLDDT SVG chart, case switching, and interpretation check
      const varFig = container.querySelector('[data-alphafold-variant-lab="hbb_e6v"]');
      expect(varFig).toBeTruthy();
      expect(varFig.querySelector('svg')).toBeTruthy();

      const tp53Btn = container.querySelector('[data-alphafold-variant-case="tp53_r175h"]');
      expect(tp53Btn).toBeTruthy();
      act(() => { tp53Btn.click(); });
      expect(container.querySelector('[data-alphafold-variant-lab="tp53_r175h"]')).toBeTruthy();

      const optHyp = container.querySelector('[data-alphafold-variant-opt="hypothesis"]');
      act(() => { optHyp.click(); });
      const fb = container.querySelector('[data-alphafold-variant-lab="tp53_r175h"] [role="status"]');
      expect(fb && fb.getAttribute('data-correct')).toBe('true');
    } finally {
      unmount();
    }
  });

  it('LLM Literacy runs Claim & Citation Verification Sandbox (4/4) and exports strict-CSP rubric (.html)', () => {
    const lab = loadStemTool('stem_tool_llm_literacy.js');
    const addToast = vi.fn();
    let capturedBlob = null;
    const origCreate = URL.createObjectURL;
    const origRevoke = URL.revokeObjectURL;
    URL.createObjectURL = vi.fn((b) => { capturedBlob = b; return 'blob:rubric'; });
    URL.revokeObjectURL = vi.fn();

    const ctx = {
      React,
      t: (_k, fb) => fb || _k,
      theme: 'light',
      isDark: false,
      isContrast: false,
      toolData: { llmLiteracy: { section: 'ref' } },
      setToolData: vi.fn(),
      update: vi.fn(),
      updateMulti: vi.fn(),
      addToast,
      announceToSR: vi.fn()
    };
    const { container, unmount } = mountNode(React.createElement(() => lab.renderTool('llmLiteracy', ctx)));
    try {
      // Navigate to Quick Reference if not already on section 'ref'
      if (!container.querySelector('[data-llm-citation-sandbox="1"]')) {
        const refBtn = Array.from(container.querySelectorAll('button')).find((b) => /Quick Reference|7\./i.test(b.textContent || ''));
        if (refBtn) act(() => { refBtn.click(); });
      }
      const sandbox = container.querySelector('[data-llm-citation-sandbox="1"]');
      expect(sandbox).toBeTruthy();
      sandbox.open = true;

      const answers = { cit1: 'fabricated', cit2: 'overclaim', cit3: 'verified', cit4: 'cutoff' };
      Object.entries(answers).forEach(([cid, ans]) => {
        const card = sandbox.querySelector(`[data-llm-audit-case="${cid}"]`);
        expect(card).toBeTruthy();
        const btn = card.querySelector(`[data-llm-audit-opt="${ans}"]`);
        act(() => { btn.click(); });
        const status = card.querySelector('[data-llm-audit-correct]');
        expect(status && status.getAttribute('data-llm-audit-correct')).toBe('true');
      });
      expect(sandbox.querySelector('summary').textContent).toContain('4/4 verified');

      const rubricBtn = container.querySelector('[data-llm-rubric-export="html"]');
      expect(rubricBtn).toBeTruthy();
      act(() => { rubricBtn.click(); });
      expect(capturedBlob).toBeTruthy();
      expect(addToast).toHaveBeenCalled();
    } finally {
      unmount();
      URL.createObjectURL = origCreate;
      URL.revokeObjectURL = origRevoke;
    }
  });
});
