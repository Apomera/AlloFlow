// @vitest-environment jsdom
import { describe, it, expect, beforeEach } from 'vitest';
import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { setupBehaviorLens, React, ReactDOMServer } from './helpers/behavior_lens_harness.js';
import { presentCopies } from './helpers/build_mirrors.js';

const require = createRequire(import.meta.url);
const root = process.cwd();
const sha256 = (rel) => createHash('sha256').update(readFileSync(resolve(root, rel))).digest('hex');

describe('BehaviorLens lazy learning module split', () => {
  beforeEach(() => {
    window.localStorage.clear();
    globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  });

  it('loads behavior_lens_learning_module.js standalone and registers all 7 learning tools', () => {
    const prevAlloModules = window.AlloModules;
    try {
      window.AlloModules = {};
      window.React = React;
      globalThis.React = React;
      const src = readFileSync(resolve(root, 'behavior_lens_learning_module.js'), 'utf8');
      new Function(src)();
      const mod = window.AlloModules.BehaviorLensLearning;
      expect(mod).toBeTruthy();
      for (const name of ['PracticeSandbox', 'ABAGlossary', 'CaseStudyEngine', 'PDLearningPath', 'MIPractice', 'FunctionQuiz', 'ABAQuiz']) {
        expect(typeof mod[name]).toBe('function');
      }
      expect(Array.isArray(mod.PD_MODULES)).toBe(true);
      expect(mod.PD_MODULES.length).toBeGreaterThanOrEqual(6);

      // Ensure ABAGlossary has zero duplicate term keys (prevents duplicate cards and React key warnings)
      const glossaryTerms = [...src.matchAll(/^\s*\{\s*term:\s*'([^']+)'/gm)].map((m) => m[1]);
      expect(glossaryTerms.length).toBeGreaterThanOrEqual(60);
      expect(new Set(glossaryTerms).size).toBe(glossaryTerms.length);

      // Render every extracted component standalone (without main BehaviorLens helpers)
      const noop = () => {};
      const passthroughT = (_k, fb) => (typeof fb === 'string' ? fb : undefined);
      expect(ReactDOMServer.renderToStaticMarkup(React.createElement(mod.ABAGlossary, { t: passthroughT }))).toContain('Glossary');
      expect(ReactDOMServer.renderToStaticMarkup(React.createElement(mod.PracticeSandbox, { onLoadScenario: noop, abcEntries: [], callGemini: null, t: passthroughT, addToast: noop }))).toContain('Practice');
      expect(ReactDOMServer.renderToStaticMarkup(React.createElement(mod.CaseStudyEngine, { callGemini: null, t: passthroughT, addToast: noop }))).toContain('Case Study');
      expect(ReactDOMServer.renderToStaticMarkup(React.createElement(mod.PDLearningPath, { t: passthroughT, addToast: noop, onOpenTool: noop, ephemeralOnly: true }))).toContain('Learning');
      expect(ReactDOMServer.renderToStaticMarkup(React.createElement(mod.MIPractice, { callGemini: null, t: passthroughT, addToast: noop }))).toContain('Motivational');
      expect(ReactDOMServer.renderToStaticMarkup(React.createElement(mod.FunctionQuiz, { t: passthroughT, addToast: noop }))).toContain('Function');
      expect(ReactDOMServer.renderToStaticMarkup(React.createElement(mod.ABAQuiz, { t: passthroughT, addToast: noop }))).toContain('ABA Knowledge Quiz');
    } finally {
      window.AlloModules = prevAlloModules;
    }
  });

  it('shows accessible loading status when learning module is absent and triggers lazy loader on mount', async () => {
    setupBehaviorLens();
    const ReactDOMClient = require(resolve(root, 'desktop/web-app/node_modules/react-dom/client'));
    const { act } = require(resolve(root, 'desktop/web-app/node_modules/react'));
    const savedLearning = window.AlloModules.BehaviorLensLearning;
    const savedLoader = window.__alloLazyBehaviorLensLearning;
    let loaderCalls = 0;
    const container = document.createElement('div');
    document.body.appendChild(container);
    const rootNode = ReactDOMClient.createRoot(container);

    try {
      delete window.AlloModules.BehaviorLensLearning;
      window.__alloLazyBehaviorLensLearning = () => { loaderCalls += 1; };

      await act(async () => {
        rootNode.render(React.createElement(window.AlloModules.BehaviorLensLearnPractice, {
          t: (_k, fb) => (typeof fb === 'string' ? fb : undefined),
          addToast: () => {},
          onClose: () => {},
          onOpenClinical: () => {}
        }));
      });

      // Learn & Practice prefetches the learning module on mount
      expect(loaderCalls).toBeGreaterThanOrEqual(1);

      // Click the ABA Concept Glossary card while the lazy module is still unloaded
      const glossaryBtn = Array.from(container.querySelectorAll('button')).find(b => /ABA Concept Glossary/i.test(b.textContent || ''));
      expect(glossaryBtn).toBeTruthy();
      await act(async () => { glossaryBtn.click(); });

      const slot = container.querySelector('[data-behavior-lens-learning-slot="ABAGlossary"]');
      expect(slot).toBeTruthy();
      expect(slot.getAttribute('role')).toBe('status');
      expect(slot.getAttribute('aria-live')).toBe('polite');
      expect(slot.textContent).toMatch(/Loading BehaviorLens learning tool/i);

      // Now simulate the lazy module finishing its load and dispatching registry change
      window.AlloModules.BehaviorLensLearning = savedLearning;
      await act(async () => {
        window.dispatchEvent(new CustomEvent('alloflow:module-registry-changed', { detail: { name: 'BehaviorLensLearning' } }));
      });

      expect(container.querySelector('[data-behavior-lens-learning-slot="ABAGlossary"]')).toBeNull();
      expect(container.textContent).toMatch(/Glossary|Search ABA terms/i);
    } finally {
      await act(async () => { rootNode.unmount(); });
      container.remove();
      window.AlloModules.BehaviorLensLearning = savedLearning;
      window.__alloLazyBehaviorLensLearning = savedLoader;
    }
  });

  it('shrinks behavior_lens_module.js, keeps CaseStudy scoring sync, and wires all hosts and mirrors', () => {
    const mainSrc = readFileSync(resolve(root, 'behavior_lens_module.js'), 'utf8');
    const learnSrc = readFileSync(resolve(root, 'behavior_lens_learning_module.js'), 'utf8');

    expect(Buffer.byteLength(learnSrc, 'utf8')).toBeGreaterThan(150 * 1024);
    expect(mainSrc).not.toContain('    const PracticeSandbox =');
    expect(mainSrc).not.toContain('    const ABAGlossary =');
    expect(mainSrc).not.toContain('    const CaseStudyEngine =');
    expect(mainSrc).not.toContain('    const PDLearningPath =');
    expect(mainSrc).not.toContain('    const MIPractice =');
    expect(mainSrc).not.toContain('    const FunctionQuiz =');
    expect(mainSrc).not.toContain('    const ABAQuiz =');
    expect(mainSrc).toContain('window.AlloModules.BehaviorLensCaseStudy =');
    expect(mainSrc).toContain('window.AlloModules.BehaviorLensLearningHelpers =');

    // Host wiring + build.js inventory
    for (const host of ['AlloFlowANTI.txt', 'desktop/web-app/src/App.jsx', 'desktop/web-app/src/AlloFlowANTI.txt']) {
      const text = readFileSync(resolve(root, host), 'utf8');
      expect(text, host).toContain('__alloLazyBehaviorLensLearning');
      expect(text, host).toContain('behavior_lens_learning_module.js');
    }
    expect(readFileSync(resolve(root, 'build.js'), 'utf8')).toContain("filename: 'behavior_lens_learning_module.js'");

    // 4-way mirror parity for both modules
    for (const file of ['behavior_lens_learning_module.js', 'behavior_lens_module.js']) {
      const expected = sha256(file);
      for (const dir of presentCopies(['desktop/web-app/public', 'desktop/web-app/build', 'desktop/app-build'])) {
        const target = `${dir}/${file}`;
        expect(existsSync(resolve(root, target)), target).toBe(true);
        expect(sha256(target), target).toBe(expected);
      }
    }
  });
});
