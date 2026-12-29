// @vitest-environment jsdom
import { beforeAll, afterEach, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { createHash } from 'node:crypto';
import { loadAlloModule } from './setup.js';
import { presentCopies } from './helpers/build_mirrors.js';

const require = createRequire(import.meta.url);
const root = process.cwd();
const sha256 = (rel) => createHash('sha256').update(readFileSync(resolve(root, rel))).digest('hex');

let React, createRoot, realApi, mounted, service;

beforeAll(() => {
  React = require(resolve(root, 'desktop/web-app/node_modules/react'));
  ({ createRoot } = require(resolve(root, 'desktop/web-app/node_modules/react-dom/client')));
  window.React = globalThis.React = React;
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  URL.createObjectURL = URL.createObjectURL || (() => 'blob:practice-report');
  URL.revokeObjectURL = URL.revokeObjectURL || (() => {});
  loadAlloModule('identifier_redaction_module.js');
  loadAlloModule('sensitive_workspace_module.js');
  loadAlloModule('report_writer_module.js');
  realApi = window.AlloModules.SensitiveWorkspace;
});

afterEach(async () => {
  if (mounted) {
    await React.act(async () => mounted.root.unmount());
    mounted.node.remove();
    mounted = null;
  }
  service?.dispose();
  service = null;
  window.AlloModules.SensitiveWorkspace = realApi;
  localStorage.clear();
  sessionStorage.clear();
  vi.restoreAllMocks();
});

const act = (fn) => React.act(async () => { await fn(); });

async function lockedWorkspaceFixture() {
  let stored = null;
  const compareAndSwap = vi.fn(async () => {
    stored = { mutated: true };
    return true;
  });
  const crypto = require('../allo_crypto_module.js');
  service = realApi.createService({
    repository: {
      read: async () => ({ store: null, revision: 0 }),
      compareAndSwap,
    },
    vaultModule: require('../allo_device_vault_module.js'),
    crypto,
    cryptoOptions: { iterations: crypto.MIN_PBKDF2_ITERATIONS },
    localStorage,
    sessionStorage,
    lifecycle: false,
    saveDelayMs: 100000,
    getContext: () => ({ learner: false, isCanvas: false }),
    policy: { version: 1, allowExternalAi: [] },
    confirmExport: vi.fn(() => true),
  });
  await service.init();
  window.AlloModules.SensitiveWorkspace = {
    ...realApi,
    Boundary: (props) => React.createElement(realApi.Boundary, { ...props, service }),
  };
  return { compareAndSwap, get stored() { return stored; } };
}

describe('Report Writer Practice Mode (Priority 4.1)', () => {
  it('opens ADHD-Combined and SLD-Reading sample cases straight from the locked setup screen with zero workspace reads/writes and returns cleanly to setup', async () => {
    localStorage.setItem('allo_rw_draft', 'PROTECTED_CANARY_DO_NOT_READ');
    const ws = await lockedWorkspaceFixture();

    const clinicalPropSpy = vi.fn(() => { throw new Error('Clinical prop accessed in practice mode'); });
    const callGemini = vi.fn(async () => '{}');
    const props = {
      onClose: vi.fn(),
      callGemini,
      addToast: vi.fn(),
      t: (k) => k,
    };
    Object.defineProperty(props, 'studentNickname', { get: clinicalPropSpy, enumerable: true });
    Object.defineProperty(props, 'dashboardData', { get: clinicalPropSpy, enumerable: true });
    Object.defineProperty(props, 'behaviorLensData', { get: clinicalPropSpy, enumerable: true });

    const node = document.createElement('div');
    document.body.appendChild(node);
    const rootNode = createRoot(node);
    mounted = { node, root: rootNode };

    function Harness() { return window.AlloModules.ReportWriter(props); }
    await act(() => rootNode.render(React.createElement(Harness)));

    // Initially on the protected setup screen — Practice Mode door button is visible
    expect(node.querySelector('#rw-dialog-surface')).toBeNull();
    const setup = node.querySelector('[data-sw-setup-dialog][role="dialog"][aria-modal="true"]');
    expect(setup.getAttribute('aria-label')).toContain('Report Writer');
    expect(document.activeElement).toBe(setup.querySelector('h2'));
    const practiceBtn = [...node.querySelectorAll('button')].find((b) => /Open Practice Mode/i.test(b.textContent || ''));
    expect(practiceBtn).toBeTruthy();

    // Open Practice Mode with zero password, recovery key, or backup
    await act(() => practiceBtn.click());
    expect(node.querySelector('[data-sw-setup-dialog]')).toBeNull();

    expect(node.querySelector('[data-rw-practice-mode="true"]')).toBeTruthy();
    expect(node.querySelector('[data-rw-practice-banner="true"]').textContent).toContain('Practice: sample case');
    expect(node.querySelector('[data-rw-practice-watermark="true"]').textContent).toContain('Practice: sample case');

    // Real-student inputs are locked and clinical props were never read
    const nameInput = node.querySelector('input[aria-label="Student code name"]');
    expect(nameInput).toBeTruthy();
    expect(nameInput.disabled).toBe(true);
    expect(nameInput.readOnly).toBe(true);
    expect(nameInput.value).toContain('PRACTICE');
    expect(node.querySelector('input[aria-label="Student age in years"]').value).toBe('8');
    expect(node.querySelector('input[aria-label="Student grade level"]').value).toBe('3rd');
    expect(clinicalPropSpy).not.toHaveBeenCalled();

    // Switch to Case B: SLD-Reading in one click
    const sldBtn = node.querySelector('[data-rw-practice-case="sld_reading"]');
    expect(sldBtn).toBeTruthy();
    await act(() => sldBtn.click());
    expect(node.querySelector('input[aria-label="Student age in years"]').value).toBe('10');
    expect(node.querySelector('input[aria-label="Student grade level"]').value).toBe('5th');

    // Step 4 shows the SLD-Reading synthetic scores (WIAT-4 Reading Composite 76)
    const steps = () => [...node.querySelectorAll('nav[aria-label="Report Writer steps"] button')];
    await act(() => steps()[3].click());
    expect(node.textContent).toContain('WIAT-4');
    expect(node.textContent).toContain('Reading Composite');

    // Step 10 hides Encrypted autosave and Load JSON so nothing can persist or import real files
    await act(() => steps()[9].click());
    expect(node.querySelector('#rw-persist-device')).toBeNull();
    expect(node.querySelector('#rw-import-area')).toBeNull();
    expect(node.textContent).toMatch(/memory only/i);

    // Zero protected workspace mutations, zero localStorage/sessionStorage leaks, zero AI calls
    expect(ws.compareAndSwap).not.toHaveBeenCalled();
    expect(ws.stored).toBeNull();
    expect(service.getStatus().phase).not.toBe('ready');
    expect(localStorage.getItem('allo_rw_draft')).toBe('PROTECTED_CANARY_DO_NOT_READ');
    expect(Object.keys(localStorage)).toEqual(['allo_rw_draft']);
    expect(sessionStorage.length).toBe(0);
    expect(callGemini).not.toHaveBeenCalled();
    expect(node.textContent).not.toContain('PROTECTED_CANARY_DO_NOT_READ');

    // Leaving Practice Mode returns to the normal protected setup screen
    const leaveBtn = node.querySelector('[data-rw-leave-practice="true"]');
    expect(leaveBtn).toBeTruthy();
    await act(() => leaveBtn.click());
    expect(node.querySelector('[data-rw-practice-mode="true"]')).toBeNull();
    expect(node.querySelector('#rw-dialog-surface')).toBeNull();
    expect([...node.querySelectorAll('button')].some((b) => /Open Practice Mode/i.test(b.textContent || ''))).toBe(true);
  });

  it('stamps the printable report HTML with the PRACTICE: SAMPLE CASE watermark and keeps all 4 mirrors byte-identical', () => {
    const src = readFileSync(resolve(root, 'report_writer_module.js'), 'utf8');
    expect(src).toContain("watermarkText: isPractice ? 'PRACTICE: SAMPLE CASE' : ''");
    expect(typeof window.AlloModules.ReportWriterPractice).toBe('function');

    const expected = sha256('report_writer_module.js');
    for (const dir of presentCopies(['desktop/web-app/public', 'desktop/web-app/build', 'desktop/app-build'])) {
      const target = `${dir}/report_writer_module.js`;
      expect(existsSync(resolve(root, target)), target).toBe(true);
      expect(sha256(target), target).toBe(expected);
    }
  });
});
