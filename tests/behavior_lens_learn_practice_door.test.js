import { beforeAll, beforeEach, afterEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { React, baseProps, setupBehaviorLens } from './helpers/behavior_lens_harness.js';
import { presentCopies } from './helpers/build_mirrors.js';

const require = createRequire(import.meta.url);
const { createRoot } = require(resolve('desktop/web-app/node_modules/react-dom/client'));
const SW = require('../sensitive_workspace_module.js');
const Crypto = require('../allo_crypto_module.js');
const Vault = require('../allo_device_vault_module.js');

const clone = value => (value == null ? value : JSON.parse(JSON.stringify(value)));
let host, root, service;
const tick = async (ms = 25) => React.act(async () => { await new Promise(r => setTimeout(r, ms)); });
const click = async (el) => {
  expect(el).toBeTruthy();
  await React.act(async () => { el.click(); });
  await tick();
};
const findButton = (predicate) => [...host.querySelectorAll('button')].find(predicate);

function createTestService() {
  const repository = {
    store: null,
    revision: 0,
    async read() { return { store: clone(this.store), revision: this.revision }; },
    async compareAndSwap(expected, next) {
      if (expected !== this.revision) return false;
      this.store = clone(next);
      this.revision += 1;
      return true;
    }
  };
  return SW.createService({
    repository,
    vaultModule: Vault,
    crypto: Crypto,
    cryptoOptions: { iterations: Crypto.MIN_PBKDF2_ITERATIONS },
    lifecycle: false,
    getContext: () => ({ learner: false, isCanvas: true }),
    getPolicy: () => ({ version: 1, allowCanvasRecords: true, allowExternalAi: [] })
  });
}

beforeAll(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  setupBehaviorLens();
});

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  service = createTestService();
  window.AlloModules.SensitiveWorkspace = {
    ...SW,
    Boundary: (props) => React.createElement(SW.Boundary, { ...props, service })
  };
  delete window.AlloModules.BehaviorLens;
  delete window.AlloModules.BehaviorLensLearnPractice;
  new Function(readFileSync(resolve('behavior_lens_module.js'), 'utf8'))();
});

afterEach(async () => {
  if (root) await React.act(async () => root.unmount());
  host?.remove();
  host = null;
  root = null;
  if (service) service.dispose();
  service = null;
  vi.restoreAllMocks();
});

describe('BehaviorLens Batch 2: Zero-setup Learn & Practice door (synthetic only)', () => {
  it('opens Learn & Practice straight from the locked/setup SensitiveWorkspace door with zero password, zero storage I/O, zero Firebase, and zero AI calls', async () => {
    localStorage.setItem('bl_student_roster', JSON.stringify([{ id: 'real-1', name: 'REAL_CLINICAL_CANARY' }]));
    const rawRead = vi.spyOn(Storage.prototype, 'getItem');
    const rawWrite = vi.spyOn(Storage.prototype, 'setItem');
    const provider = vi.fn(async () => 'SHOULD_NOT_CALL');
    const signIn = vi.fn();
    window.__alloFirebase = { signInAnonymously: signIn, onAuthStateChanged: vi.fn() };

    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);
    await React.act(async () => root.render(React.createElement(
      window.AlloModules.BehaviorLens,
      baseProps({ isTeacherMode: true, callGemini: provider, isCanvasEnv: false })
    )));
    await tick(80);

    const setup = host.querySelector('[data-sw-setup-dialog][role="dialog"][aria-modal="true"]');
    expect(setup.getAttribute('aria-label')).toContain('BehaviorLens');
    expect(document.activeElement).toBe(setup.querySelector('h2'));
    expect(host.textContent).toContain('Set up protected records');
    const practiceDoor = host.querySelector('[data-sw-practice-door]');
    expect(practiceDoor).toBeTruthy();
    const openPracticeBtn = findButton(b => b.textContent.includes('Open Learn & Practice'));
    expect(openPracticeBtn).toBeTruthy();

    // Opening the dialog must never activate practice automatically.
    expect(host.querySelector('button')).not.toBe(openPracticeBtn);

    // Enter Learn & Practice in one tap with no password or recovery key
    await click(openPracticeBtn);
    expect(host.querySelector('[data-bl-learn-practice="true"]')).toBeTruthy();
    expect(host.textContent).toContain('Learn & Practice Mode (Synthetic Data Only)');
    expect(host.textContent).toContain('Maya (Synthetic Case - Math Escape)');
    expect(host.textContent).not.toContain('REAL_CLINICAL_CANARY');

    // Switch synthetic cases in memory
    const caseSelect = host.querySelector('select[aria-label="Choose a synthetic practice case"]');
    expect(caseSelect).toBeTruthy();
    await React.act(async () => {
      caseSelect.value = 'leo_attention';
      caseSelect.dispatchEvent(new Event('change', { bubbles: true }));
    });
    await tick();
    expect(host.textContent).toContain('Leo (Synthetic Case - Peer Attention)');

    // Open learning tools that normally persist (PD Learning Path & Skill Tracker) + FBA guide + Glossary + Conditional Probability
    await click(findButton(b => b.textContent.includes('Open PD Learning Path')));
    expect(host.textContent).toContain('PD Learning Path');
    await click(host.querySelector('button[aria-label="Back to Learn and Practice tools"]'));

    await click(findButton(b => b.textContent.includes('Open Skill Tracker')));
    expect(host.textContent).toContain('Novice');
    await click(host.querySelector('button[aria-label="Back to Learn and Practice tools"]'));

    await click(findButton(b => b.textContent.includes('Open FBA Workflow Guide')));
    expect(host.textContent).toContain('Consent & Team Setup');
    expect(host.textContent).not.toContain('What Should I Do Next?');
    await click(host.querySelector('button[aria-label="Back to Learn and Practice tools"]'));

    await click(findButton(b => b.textContent.includes('Open Conditional Probability')));
    expect(host.textContent).toContain('Conditional Probability');
    await click(host.querySelector('button[aria-label="Back to Learn and Practice tools"]'));

    // Verify ZERO browser storage reads/writes, ZERO AI calls, ZERO Firebase sign-in
    expect(rawRead).not.toHaveBeenCalled();
    expect(rawWrite).not.toHaveBeenCalled();
    expect(provider).not.toHaveBeenCalled();
    expect(signIn).not.toHaveBeenCalled();

    // Switching back enters the untouched protected clinical workspace gate
    await click(findButton(b => b.textContent.includes('Switch to Protected Clinical Workspace')));
    await tick(60);
    expect(host.querySelector('[data-bl-learn-practice="true"]')).toBeNull();
    expect(host.textContent).toContain('Set up protected records');
  });

  it('supports direct standalone entry via BehaviorLensLearnPractice and initialMode="practice"', async () => {
    expect(typeof window.AlloModules.BehaviorLensLearnPractice).toBe('function');
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);
    await React.act(async () => root.render(React.createElement(
      window.AlloModules.BehaviorLens,
      baseProps({ isTeacherMode: true, initialMode: 'practice' })
    )));
    await tick();
    expect(host.querySelector('[data-bl-learn-practice="true"]')).toBeTruthy();
    expect(host.querySelectorAll('[data-bl-practice-card]').length).toBeGreaterThanOrEqual(14);
  });

  it('cycles keyboard focus and uses the existing lock before dismissing setup with Escape', async () => {
    const onClose = vi.fn();
    let finish;
    const lock = vi.fn(() => new Promise(resolve => { finish = resolve; }));
    const fixture = { init: async () => {}, getStatus: () => ({ phase: 'new' }), subscribe: () => () => {}, lock };
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);
    await React.act(async () => root.render(React.createElement(SW.Boundary, {
      React, service: fixture, feature: 'behavior-lens', setupDialog: true, onClose,
    })));
    const setup = host.querySelector('[data-sw-setup-dialog]');
    const first = setup.querySelector('button');
    const key = (name, shiftKey = false) => React.act(async () => {
      document.activeElement.dispatchEvent(new KeyboardEvent('keydown', { key: name, shiftKey, bubbles: true, cancelable: true }));
    });
    await key('Tab');
    expect(document.activeElement).toBe(first);
    await key('Tab', true);
    expect(document.activeElement).not.toBe(first);
    expect(setup.contains(document.activeElement)).toBe(true);
    await key('Tab');
    expect(document.activeElement).toBe(first);
    await key('Escape');
    expect(lock).toHaveBeenCalledWith('setup-close');
    expect(onClose).not.toHaveBeenCalled();
    expect(first.disabled).toBe(true);
    await React.act(async () => { finish(); });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('keeps all 4 deployment mirrors byte-identical for both behavior_lens_module.js and sensitive_workspace_module.js', () => {
    for (const file of ['behavior_lens_module.js', 'sensitive_workspace_module.js']) {
      const rootSrc = readFileSync(resolve(file), 'utf8');
      for (const mirror of presentCopies([
        `desktop/web-app/public/${file}`,
        `desktop/web-app/build/${file}`,
        `desktop/app-build/${file}`
      ])) {
        expect(readFileSync(resolve(mirror), 'utf8')).toBe(rootSrc);
      }
    }
  });
});
