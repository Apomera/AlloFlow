import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import { loadAlloModule } from './setup.js';

const require = createRequire(import.meta.url);
const modulesDir = path.resolve(process.cwd(), 'desktop/web-app/node_modules');
const ROOT = process.cwd();

let React;
let ReactDOMClient;
let act;
let TestPrepHub;
let root;
let host;

function setInputValue(input, value) {
  const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')?.set;
  setter.call(input, value);
  input.dispatchEvent(new Event('input', { bubbles: true }));
}

function pressKey(target, init) {
  const evt = new KeyboardEvent('keydown', { bubbles: true, cancelable: true, ...init });
  target.dispatchEvent(evt);
  return evt;
}

beforeAll(() => {
  React = require(path.resolve(modulesDir, 'react'));
  ReactDOMClient = require(path.resolve(modulesDir, 'react-dom/client'));
  act = React.act || require(path.resolve(modulesDir, 'react-dom/test-utils')).act;
  global.React = window.React = React;
  global.IS_REACT_ACT_ENVIRONMENT = true;

  loadAlloModule('test_prep_hub_module.js');
  TestPrepHub = window.AlloModules.TestPrepHub?.TestPrepHub || window.AlloModules.TestPrepHub;
});

afterEach(async () => {
  if (root) {
    await act(async () => root.unmount());
    root = null;
  }
  host?.remove();
  host = null;
  window.__alloFocusTrapStack = [];
  window.__alloScrollLockState = { count: 0, prev: '' };
  localStorage.clear();
  vi.restoreAllMocks();
});

describe('Wave 17: Workspace-wide search Escape-to-clear & modal Escape defaultPrevented regression gate', () => {
  it('enforces 100% onKeyDown Escape-to-clear coverage on every React type="search" input in *_source.jsx', () => {
    const sourceFiles = fs.readdirSync(ROOT).filter((f) => /_source\.jsx$/.test(f));
    const skippedAssembled = new Set(['doc_pipeline_source.jsx', 'view_pdf_audit_source.jsx']);
    const missing = [];

    for (const rel of sourceFiles) {
      if (skippedAssembled.has(rel)) continue;
      const lines = fs.readFileSync(path.join(ROOT, rel), 'utf8').split('\n');
      lines.forEach((line, i) => {
        if (/(?<!\[)\btype\s*=\s*["']search["']/.test(line)) {
          const ctx = lines.slice(Math.max(0, i - 3), Math.min(lines.length, i + 16)).join(' ');
          if (!/onKeyDown/.test(ctx)) missing.push(`${rel}:${i + 1}`);
        }
      });
    }

    expect(missing).toEqual([]);
  });

  it('enforces explicit type= on every <button> inside <form> across *_source.jsx', () => {
    const sourceFiles = fs.readdirSync(ROOT).filter((f) => /_source\.jsx$/.test(f));
    const skippedAssembled = new Set(['doc_pipeline_source.jsx', 'view_pdf_audit_source.jsx']);
    const missing = [];

    for (const rel of sourceFiles) {
      if (skippedAssembled.has(rel)) continue;
      const src = fs.readFileSync(path.join(ROOT, rel), 'utf8');
      const forms = src.match(/<form\b[\s\S]*?<\/form>/g) || [];
      let count = 0;
      for (const fm of forms) {
        const btns = fm.match(/<button\b(?![^>]*\btype\s*=)[^>]*>/g) || [];
        count += btns.length;
      }
      if (count > 0) missing.push(`${rel}: ${count}`);
    }

    expect(missing).toEqual([]);
  });

  it('enforces defaultPrevented hygiene on Escape keydown listeners across hardened *_source.jsx files', () => {
    const sourceFiles = fs.readdirSync(ROOT).filter((f) => /_source\.jsx$/.test(f));
    const skipped = new Set([
      'doc_pipeline_source.jsx',
      'view_pdf_audit_source.jsx',
      'word_sounds_setup_source.jsx',
    ]);
    const unguarded = [];

    for (const rel of sourceFiles) {
      if (skipped.has(rel)) continue;
      const lines = fs.readFileSync(path.join(ROOT, rel), 'utf8').split('\n');
      lines.forEach((line, i) => {
        if (/addEventListener\s*\(\s*['"]keydown['"]/.test(line)) {
          // Inspect the handler body (up to 75 lines above or 15 lines below for inline callbacks)
          const wide = lines.slice(Math.max(0, i - 75), Math.min(lines.length, i + 15)).join('\n');
          // Match actual key === 'Escape' or key !== 'Escape' branches (ignore comments)
          if (/\.key\s*[!=]==?\s*['"]Escape['"]/.test(wide) && !/defaultPrevented/.test(wide)) {
            unguarded.push(`${rel}:${i + 1}`);
          }
        }
      });
    }

    expect(unguarded).toEqual([]);
  });

  it('TestPrepHub runtime: Escape focus trap ignores defaultPrevented, IME composing, and modifier combos, then closes on clean Escape', async () => {
    expect(typeof TestPrepHub).toBe('function');
    const onClose = vi.fn();
    host = document.createElement('div');
    document.body.appendChild(host);
    root = ReactDOMClient.createRoot(host);

    await act(async () => {
      root.render(React.createElement(TestPrepHub, {
        isOpen: true,
        onClose,
        t: () => '',
      }));
      await Promise.resolve();
    });

    const dialog = host.querySelector('[role="dialog"]');
    expect(dialog).toBeTruthy();

    // IME composing Escape must NOT close TestPrepHub
    await act(async () => {
      pressKey(dialog, { key: 'Escape', isComposing: true });
    });
    expect(onClose).not.toHaveBeenCalled();

    // Ctrl+Escape must NOT close TestPrepHub
    await act(async () => {
      pressKey(dialog, { key: 'Escape', ctrlKey: true });
    });
    expect(onClose).not.toHaveBeenCalled();

    // Pre-prevented Escape (e.g. from any of the 18 search inputs calling _tpHandleSearchEscape) must NOT close TestPrepHub
    await act(async () => {
      const prevEvt = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
      prevEvt.preventDefault();
      document.dispatchEvent(prevEvt);
    });
    expect(onClose).not.toHaveBeenCalled();

    // Clean unprevented Escape closes TestPrepHub
    await act(async () => {
      pressKey(dialog, { key: 'Escape' });
    });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('verifies all 18 Wave 17 compiled modules and live desktop/web-app/src mirrors are synchronized', () => {
    // Live desktop src mirrors
    expect(fs.readFileSync('desktop/web-app/src/games_source.jsx', 'utf8'))
      .toBe(fs.readFileSync('games_source.jsx', 'utf8'));
    expect(fs.readFileSync('desktop/web-app/src/view_visual_supports_modal_source.jsx', 'utf8'))
      .toBe(fs.readFileSync('view_visual_supports_modal_source.jsx', 'utf8'));

    // Compiled modules ship our exact Wave 17 guards
    expect(fs.readFileSync('annotation_suite_module.js', 'utf8')).toMatch(/data-anno-sidebar-search[\s\S]{0,600}Escape[\s\S]{0,250}setSearchQuery\(['"]{2}\)/);
    expect(fs.readFileSync('view_live_session_dock_module.js', 'utf8')).toMatch(/data-live-dock-roster-search[\s\S]{0,600}Escape[\s\S]{0,250}setRosterSearch\(['"]{2}\)/);
    expect(fs.readFileSync('view_misc_panels_module.js', 'utf8')).toMatch(/if\s*\(\s*event\.defaultPrevented\s*\)\s*return;[\s\S]{0,120}Escape[\s\S]{0,250}onChoose\(['"]skip['"]\)/);
    const tphMod = fs.readFileSync('test_prep_hub_module.js', 'utf8');
    expect(tphMod).toContain('_tpHandleSearchEscape');
    expect(tphMod).toMatch(/event\.defaultPrevented\s*\|\|\s*event\.nativeEvent\?\.isComposing/);
    expect(fs.readFileSync('games_module.js', 'utf8')).toMatch(/if\s*\(\s*event\.defaultPrevented\s*\)\s*return;[\s\S]{0,160}closest\?\.\(['"]\[role="dialog"\]['"]\)/);
    expect(fs.readFileSync('text_utility_helpers_module.js', 'utf8')).toMatch(/event\.defaultPrevented\s*\|\|\s*event\.isComposing/);
    expect(fs.readFileSync('view_adventure_module.js', 'utf8')).toMatch(/event\.defaultPrevented[\s\S]{0,120}__alloAdvDialogHandled/);
    expect(fs.readFileSync('view_lesson_map_module.js', 'utf8')).toMatch(/e\.defaultPrevented\s*\|\|\s*e\.isComposing[\s\S]{0,180}setOpenDiffBox\(['"]{2}\)/);
    expect(fs.readFileSync('view_misc_modals_module.js', 'utf8')).toMatch(/ev\.defaultPrevented\s*\|\|\s*ev\.ctrlKey/);
    expect(fs.readFileSync('view_quiz_module.js', 'utf8')).toMatch(/Escape['"]\s*&&\s*!event\.defaultPrevented/);
    expect(fs.readFileSync('view_renderers_module.js', 'utf8')).toMatch(/event\.defaultPrevented\s*\|\|\s*event\.isComposing/);
    expect(fs.readFileSync('view_export_preview_module.js', 'utf8')).toMatch(/keyEvent\.defaultPrevented\s*\|\|\s*keyEvent\.isComposing/);
    expect(fs.readFileSync('view_visual_supports_modal_module.js', 'utf8')).toMatch(/e\.defaultPrevented\s*\|\|\s*e\.isComposing[\s\S]{0,360}setArmReset\(false\)/);
    expect(fs.readFileSync('export_module.js', 'utf8')).toMatch(/e\.defaultPrevented\s*\|\|\s*!focusMode/);
    expect(fs.readFileSync('allo_commands_module.js', 'utf8')).toMatch(/event\.defaultPrevented\s*\|\|\s*event\.isComposing/);
    expect(fs.readFileSync('live_aac_module.js', 'utf8')).toMatch(/event\.defaultPrevented\s*\|\|\s*event\.isComposing/);
    expect(fs.readFileSync('view_assignment_center_module.js', 'utf8')).toMatch(/if\s*\(\s*event\.defaultPrevented\s*\)\s*return;/);
    expect(fs.readFileSync('view_persona_chat_module.js', 'utf8')).toMatch(/event\.defaultPrevented\s*\|\|\s*event\.isComposing/);
  });
});
