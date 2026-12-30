import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { loadAlloModule } from './setup.js';

const require = createRequire(import.meta.url);
let React, createRoot, act;
let root, host, rsSibling;

beforeAll(() => {
  React = require(resolve('desktop/web-app/node_modules/react'));
  ({ createRoot } = require(resolve('desktop/web-app/node_modules/react-dom/client')));
  act = React.act || require(resolve('desktop/web-app/node_modules/react-dom/test-utils')).act;
  window.React = globalThis.React = React;
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  window.AlloLanguageContext = React.createContext({ t: (k) => k });
  window.AlloIcons = new Proxy({}, { get: () => () => null });

  loadAlloModule('view_session_modal_module.js');
  loadAlloModule('view_info_modal_module.js');
  loadAlloModule('view_misc_modals_module.js');
  loadAlloModule('ui_modals_module.js');
}, 30000);

afterEach(() => {
  if (root) act(() => root.unmount());
  root = null;
  host?.remove();
  host = null;
  rsSibling?.remove();
  rsSibling = null;
  document.documentElement.dir = 'ltr';
  window.__alloFocusTrapStack = [];
  window.__alloScrollLockState = { count: 0, prev: '' };
  vi.restoreAllMocks();
});

function mount(el, dir = 'ltr') {
  document.documentElement.dir = dir;
  rsSibling = document.createElement('div');
  rsSibling.setAttribute('data-allo-reading-settings', 'true');
  const rsBtn = document.createElement('button');
  rsBtn.type = 'button';
  rsBtn.textContent = 'Reading Settings';
  rsSibling.appendChild(rsBtn);
  document.body.appendChild(rsSibling);

  host = document.createElement('div');
  host.dir = dir;
  document.body.appendChild(host);
  root = createRoot(host);
  act(() => root.render(el));
  return { host, rsSibling, rsBtn };
}

function pressKey(target, key) {
  act(() => {
    target.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
  });
}

describe('Round 39: Core Modals (SessionModal, InfoModal, MiscModals, UIModals) a11y', () => {
  it('SessionModal guards backdrop drag-out and preserves [data-allo-reading-settings] from inert & Escape', () => {
    const raw = window.AlloModules.ViewSessionModal || window.AlloModules.SessionModal;
    const Comp = typeof raw === 'function' || raw?.$$typeof ? raw : (raw?.SessionModal || raw?.default || Object.values(raw || {}).find(v => typeof v === 'function' || v?.$$typeof));
    expect(typeof Comp === 'function' || !!Comp?.$$typeof).toBe(true);

    const onClose = vi.fn();
    const { host: container, rsSibling: rs, rsBtn } = mount(
      React.createElement(Comp, {
        activeSessionCode: 'ABC123',
        handleSetShowSessionModalToFalse: onClose,
        sessionData: { mode: 'async', isLocalOnly: true },
        t: () => '',
      })
    );

    // Reading Settings sibling must NOT be marked inert / aria-hidden
    expect(rs.hasAttribute('inert')).toBe(false);
    expect(rs.getAttribute('aria-hidden')).toBeNull();

    // Escape inside Reading Settings must NOT close SessionModal
    pressKey(rsBtn, 'Escape');
    expect(onClose).not.toHaveBeenCalled();

    const backdrop = container.querySelector('[role="presentation"]');
    const dialog = container.querySelector('[data-session-modal="true"]');
    expect(backdrop).toBeTruthy();
    expect(dialog).toBeTruthy();

    // Backdrop drag-out must NOT close SessionModal
    act(() => {
      dialog.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
      backdrop.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });
    expect(onClose).not.toHaveBeenCalled();

    // Direct backdrop click closes cleanly
    act(() => {
      backdrop.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
      backdrop.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('InfoModal guards backdrop drag-out and preserves [data-allo-reading-settings] from inert & Escape', () => {
    const raw = window.AlloModules.ViewInfoModal || window.AlloModules.InfoModal;
    const Comp = typeof raw === 'function' || raw?.$$typeof ? raw : (raw?.InfoModal || raw?.default || Object.values(raw || {}).find(v => typeof v === 'function' || v?.$$typeof));
    expect(typeof Comp === 'function' || !!Comp?.$$typeof).toBe(true);

    const onClose = vi.fn();
    const { host: container, rsSibling: rs, rsBtn } = mount(
      React.createElement(Comp, {
        handleSetShowInfoModalToFalse: onClose,
        infoModalTab: 'about',
        handleSetInfoModalTabToAbout: vi.fn(),
        handleSetInfoModalTabToAtlas: vi.fn(),
        handleSetInfoModalTabToFeatures: vi.fn(),
        handleSetInfoModalTabToPrivacy: vi.fn(),
        handleSetInfoModalTabToCredits: vi.fn(),
        t: () => '',
      })
    );

    expect(rs.hasAttribute('inert')).toBe(false);
    expect(rs.getAttribute('aria-hidden')).toBeNull();

    pressKey(rsBtn, 'Escape');
    expect(onClose).not.toHaveBeenCalled();

    const backdrop = container.querySelector('[role="presentation"]');
    const dialog = container.querySelector('[data-info-modal="true"]');
    expect(backdrop).toBeTruthy();
    expect(dialog).toBeTruthy();

    // Backdrop drag-out must NOT close InfoModal
    act(() => {
      dialog.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
      backdrop.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });
    expect(onClose).not.toHaveBeenCalled();

    // Direct backdrop click closes cleanly
    act(() => {
      backdrop.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }));
      backdrop.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('ViewMiscModals & UIModals guard Reading Settings, select:open, and layer open-details Escape', () => {
    const miscSrc = readFileSync('view_misc_modals_source.jsx', 'utf8');
    const miscMod = readFileSync('view_misc_modals_module.js', 'utf8');
    expect(miscSrc).toContain('[data-allo-reading-settings]');
    expect(miscSrc).toContain('select:open');
    expect(miscSrc).toContain("closest('details[open]')");
    expect(miscMod).toContain('[data-allo-reading-settings]');
    expect(miscMod).toContain('select:open');

    const uiSrc = readFileSync('ui_modals_source.jsx', 'utf8');
    const uiMod = readFileSync('ui_modals_module.js', 'utf8');
    expect(uiSrc).toContain('[data-allo-reading-settings]');
    expect(uiSrc).toContain("e.target.closest('details[open]')");
    expect(uiSrc).toContain('paddingInlineEnd: botReserve');
    expect(uiMod).toContain('[data-allo-reading-settings]');
    expect(uiMod).toContain('paddingInlineEnd');
  });
});
