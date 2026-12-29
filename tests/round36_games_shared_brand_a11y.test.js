import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { loadAlloModule } from './setup.js';

const require = createRequire(import.meta.url);
let React, createRoot, act;
let root, host;

beforeAll(() => {
  React = require(resolve('desktop/web-app/node_modules/react'));
  ({ createRoot } = require(resolve('desktop/web-app/node_modules/react-dom/client')));
  act = React.act || require(resolve('desktop/web-app/node_modules/react-dom/test-utils')).act;
  window.React = globalThis.React = React;
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;

  loadAlloModule('brand_profile_editor_module.js');
  loadAlloModule('shared_activity_module.js');
  loadAlloModule('concept_quest_teacher_module.js');
  loadAlloModule('concept_pictionary_module.js');
}, 30000);

afterEach(() => {
  if (root) act(() => root.unmount());
  root = null;
  host?.remove();
  host = null;
  document.documentElement.dir = 'ltr';
  window.__alloFocusTrapStack = [];
  window.__alloScrollLockState = { count: 0, overflow: '' };
  delete window.AlloSpeechPlayer;
  vi.restoreAllMocks();
});

function mount(el, dir = 'ltr') {
  document.documentElement.dir = dir;
  host = document.createElement('div');
  host.dir = dir;
  document.body.appendChild(host);
  root = createRoot(host);
  act(() => root.render(el));
  return host;
}

function pressKey(target, key) {
  act(() => {
    target.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
  });
}

describe('Round 36: Brand Profile Editor, Shared Activity, Concept Quest Teacher, and Concept Pictionary a11y', () => {
  it('BrandProfileEditor guards backdrop drag-out, layers speech Escape, roves header actions in RTL, and uses lg:border-e', () => {
    const Editor = window.AlloModules.BrandProfileEditor;
    const Comp = typeof Editor === 'function' || Editor?.$$typeof ? Editor : (Editor?.BrandProfileEditor || Object.values(Editor || {}).find(v => typeof v === 'function' || v?.$$typeof));
    expect(Comp).toBeTruthy();

    const stopSpy = vi.fn();
    window.AlloSpeechPlayer = { speak: () => new Promise(() => {}), stop: stopSpy };
    const onClose = vi.fn();

    const container = mount(
      React.createElement(Comp, { isOpen: true, onClose, t: (k, fb) => fb || k }),
      'rtl'
    );

    const backdrop = container.querySelector('[role="presentation"]');
    const dialog = container.querySelector('[data-brand-profile-editor="true"]');
    expect(backdrop).toBeTruthy();
    expect(dialog).toBeTruthy();

    // Backdrop drag-out (mousedown inside dialog, mouseup/click on backdrop) must NOT close
    act(() => {
      dialog.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
      backdrop.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });
    expect(onClose).not.toHaveBeenCalled();

    // RTL roving on header actions
    const header = container.querySelector('[data-brand-header-actions="true"]');
    expect(header).toBeTruthy();
    const btns = Array.from(header.querySelectorAll('button:not([disabled])'));
    expect(btns.length).toBeGreaterThanOrEqual(2);
    btns[0].focus();
    pressKey(btns[0], 'ArrowLeft');
    expect(document.activeElement).toBe(btns[1]);

    // Speech-layered Escape stops speech first without closing
    const listenBtn = container.querySelector('[data-brand-listen="true"]');
    act(() => listenBtn.click());
    expect(listenBtn.getAttribute('aria-pressed')).toBe('true');

    pressKey(listenBtn, 'Escape');
    expect(stopSpy).toHaveBeenCalled();
    expect(onClose).not.toHaveBeenCalled();

    // Direct backdrop click (mousedown + click on backdrop) closes cleanly
    act(() => {
      backdrop.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
      backdrop.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });
    expect(onClose).toHaveBeenCalledTimes(1);

    const src = readFileSync('brand_profile_editor_source.jsx', 'utf8');
    expect(src).toContain('lg:border-e');
    expect(src).not.toContain('lg:border-r');
  });

  it('SharedActivity ReceivedReadingDelivery collapses on Escape without bubbling and uses logical RTL classes', () => {
    const Delivery = window.AlloModules.SharedActivity?.ReceivedReadingDelivery || window.AlloModules.ReceivedReadingDelivery;
    const src = readFileSync('shared_activity_source.jsx', 'utf8');
    expect(src).toContain('data-sa-wc-starters="true"');
    expect(src).toContain('data-sa-wc-digest="true"');
    expect(src).toContain('min-h-11 content-center cursor-pointer');
    expect(src).toContain('ms-1 text-rose-600');
    expect(src).toContain('list-disc ps-4');

    if (typeof Delivery === 'function') {
      const outerEscapeSpy = vi.fn();
      const container = mount(
        React.createElement('div', { onKeyDown: e => { if (e.key === 'Escape') outerEscapeSpy(); } },
          React.createElement(Delivery, {
            delivery: {
              contentsStatus: 'ready',
              reading: { form: 'original', bodyStatus: 'ready' },
              capabilities: {
                originalText: { availability: 'verified', inclusion: 'included' },
                adaptedText: { inclusion: 'omitted' },
                originalSupports: { reason: 'ok', inclusion: 'included', activeCount: 2 },
                adaptedSupports: { availability: 'verified', inclusion: 'omitted', activeCount: 0 },
                referenceAudio: { inclusion: 'omitted' },
                pictures: { reason: 'ok', omittedCount: 0 }
              }
            },
            t: () => ''
          })
        )
      );
      const det = container.querySelector('[data-received-reading-delivery]');
      if (det) {
        det.open = true;
        const sum = det.querySelector(':scope > summary');
        sum.focus();
        pressKey(sum, 'Escape');
        expect(det.open).toBe(false);
        expect(document.activeElement).toBe(sum);
        expect(outerEscapeSpy).not.toHaveBeenCalled();
      }
    }
  });

  it('ConceptQuestTeacher & ConceptPictionary guard Reading Settings, select:open, and layer open details Escape', () => {
    const cqSrc = readFileSync('concept_quest_teacher_source.jsx', 'utf8');
    expect(cqSrc).toContain('[data-allo-reading-settings]');
    expect(cqSrc).toContain('select:open');
    expect(cqSrc).toContain('e.target?.closest?.(\'details[open]\')');
    expect(cqSrc).toContain('data-cq-teacher-header-actions="true"');
    expect(cqSrc).toContain('data-cq-end-actions="true"');
    expect(cqSrc).toContain('float-end');

    const cpSrc = readFileSync('concept_pictionary_source.jsx', 'utf8');
    expect(cpSrc).toContain('[data-allo-reading-settings]');
    expect(cpSrc).toContain('select:open');
    expect(cpSrc).toContain('event.target.closest(\'details[open]\')');
  });
});
