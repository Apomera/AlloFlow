import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { loadAlloModule } from './setup.js';

const require = createRequire(import.meta.url);
const ROOT = process.cwd();
const modulesDir = path.resolve(ROOT, 'desktop/web-app/node_modules');

let React;
let createRoot;
let act;
let LessonMapView;
let root;
let host;

beforeAll(() => {
  React = require(path.resolve(modulesDir, 'react'));
  ({ createRoot } = require(path.resolve(modulesDir, 'react-dom/client')));
  act = React.act || require(path.resolve(modulesDir, 'react-dom/test-utils')).act;
  global.React = window.React = React;
  global.IS_REACT_ACT_ENVIRONMENT = true;

  loadAlloModule('view_lesson_map_module.js');
  LessonMapView = window.AlloModules.LessonMapView;
});

afterEach(async () => {
  if (root) {
    await act(async () => root.unmount());
    root = null;
  }
  host?.remove();
  host = null;
  delete window.alloCopyText;
  vi.restoreAllMocks();
});

describe('Wave 18: Workspace-wide sandboxed-iframe clipboard resilience & inline Escape guards', () => {
  it('enforces 0 bare navigator.clipboard.writeText calls without alloCopyText / execCommand fallback across the workspace', () => {
    const files = fs.readdirSync(ROOT).filter((f) =>
      /_source\.(jsx?|js)$/.test(f) &&
      f !== 'doc_pipeline_source.jsx' &&
      f !== 'view_pdf_audit_source.jsx' &&
      f !== 'word_sounds_setup_source.jsx'
    );
    for (const sub of ['remediation_modules/view', 'remediation_modules/pipeline']) {
      const dir = path.join(ROOT, sub);
      if (fs.existsSync(dir)) {
        for (const f of fs.readdirSync(dir).filter((x) => /\.(jsx?|js)$/.test(x))) {
          files.push(path.join(sub, f).replace(/\\/g, '/'));
        }
      }
    }

    const bare = [];
    for (const rel of files) {
      const lines = fs.readFileSync(path.join(ROOT, rel), 'utf8').split('\n');
      lines.forEach((line, i) => {
        if (/navigator\.clipboard\??\.writeText\s*\(/.test(line)) {
          const ctx = lines.slice(Math.max(0, i - 14), Math.min(lines.length, i + 18)).join('\n');
          if (!/alloCopyText/.test(ctx) && !/execCommand\s*\(\s*['"]copy['"]\s*\)/.test(ctx)) {
            bare.push(`${rel}:${i + 1}`);
          }
        }
      });
    }

    expect(bare).toEqual([]);
  });

  it('LessonMapView runtime: falls back cleanly to window.alloCopyText and execCommand in sandboxed iframes, and avoids false-positive success toast when all clipboard APIs fail', async () => {
    const addToast = vi.fn();
    const originalClipboard = navigator.clipboard;
    const originalExecCommand = document.execCommand;

    try {
      Object.defineProperty(navigator, 'clipboard', {
        configurable: true,
        value: {
          writeText: vi.fn(() => Promise.reject(new DOMException('Blocked in sandboxed iframe', 'NotAllowedError'))),
        },
      });

      host = document.createElement('div');
      document.body.appendChild(host);
      root = createRoot(host);

      await act(async () => {
        root.render(React.createElement(LessonMapView, {
          inputText: 'Photosynthesis converts sunlight into chemical energy.',
          sourceTopic: 'Photosynthesis',
          gradeLevel: '5th Grade',
          history: [{ id: 'g1', type: 'glossary', title: 'Glossary', data: [{ term: 'Chlorophyll', def: 'Green pigment' }] }],
          addToast,
          aiTextAvailable: true,
        }));
      });

      const copyBtn = host.querySelector('[data-lesson-map-copy-summary]');
      expect(copyBtn).toBeTruthy();

      // 1. Prefer window.alloCopyText when available
      window.alloCopyText = vi.fn(async () => true);
      await act(async () => {
        copyBtn.click();
        await Promise.resolve();
      });
      expect(window.alloCopyText).toHaveBeenCalledTimes(1);
      expect(window.alloCopyText.mock.calls[0][0]).toContain('Photosynthesis');
      expect(addToast).toHaveBeenLastCalledWith(expect.any(String), 'success');

      // 2. When window.alloCopyText is absent and navigator.clipboard rejects, fall back to execCommand('copy')
      delete window.alloCopyText;
      document.execCommand = vi.fn(() => true);
      await act(async () => {
        copyBtn.click();
        await Promise.resolve();
        await Promise.resolve();
      });
      expect(document.execCommand).toHaveBeenCalledWith('copy');
      expect(addToast).toHaveBeenLastCalledWith(expect.any(String), 'success');

      // 3. When every clipboard mechanism fails, show failure info toast (NEVER false-positive success!)
      addToast.mockClear();
      document.execCommand = vi.fn(() => false);
      await act(async () => {
        copyBtn.click();
        await Promise.resolve();
        await Promise.resolve();
      });
      expect(addToast).toHaveBeenCalledWith(expect.any(String), 'info');
      expect(addToast).not.toHaveBeenCalledWith(expect.any(String), 'success');
    } finally {
      Object.defineProperty(navigator, 'clipboard', { configurable: true, value: originalClipboard });
      document.execCommand = originalExecCommand;
    }
  });

  it('verifies all 7 Wave 18 compiled modules ship resilient clipboard fallbacks and IME Escape guards', () => {
    for (const mod of [
      'annotation_suite_module.js',
      'live_share_module.js',
      'teacher_module.js',
      'view_lesson_map_module.js',
      'view_live_lesson_run_module.js',
      'view_quiz_module.js',
    ]) {
      const code = fs.readFileSync(path.join(ROOT, mod), 'utf8');
      expect(code, `${mod} missing alloCopyText`).toContain('alloCopyText');
      expect(code, `${mod} missing execCommand copy fallback`).toMatch(/execCommand\(['"]copy['"]\)/);
    }

    const simplified = fs.readFileSync(path.join(ROOT, 'view_simplified_module.js'), 'utf8');
    expect(simplified).toMatch(/dismissPending\(\)/);
    expect(simplified).toMatch(/e\.isComposing\s*\|\|\s*e\.nativeEvent\?\.isComposing[\s\S]{0,160}closeWordHelpCard\(\)/);
  });
});
