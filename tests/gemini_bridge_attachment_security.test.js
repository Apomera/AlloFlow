// @vitest-environment jsdom
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';

const IMAGE_DATA = 'data:image/png;base64,aW1hZ2U=';
const require = createRequire(import.meta.url);
const modulesDir = resolve(process.cwd(), 'desktop/web-app/node_modules');

let React;
let createRoot;
let act;
let root = null;
let host = null;

beforeAll(() => {
  React = require(resolve(modulesDir, 'react'));
  ({ createRoot } = require(resolve(modulesDir, 'react-dom/client')));
  act = React.act || require(resolve(modulesDir, 'react-dom/test-utils')).act;
  globalThis.React = window.React = React;
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
});

afterEach(async () => {
  if (root) { await act(async () => { root.unmount(); }); root = null; }
  host?.remove();
  host = null;
  window.__alloFocusTrapStack = [];
  vi.unstubAllGlobals();
});

// Renders the real send modal from one distributed copy. The attach label is React
// state (2026-11-29), so untrusted filenames are rendered as text nodes, never HTML.
async function attachmentHarness(modulePath) {
  window.AlloModules = window.AlloModules || {};
  delete window.AlloModules.ViewGeminiBridgeModule;
  new Function(readFileSync(modulePath, 'utf8'))();
  const BridgeSendModal = window.AlloModules.BridgeSendModal;
  const addToast = vi.fn();
  const setBridgeMessage = vi.fn();
  vi.stubGlobal('FileReader', class {
    readAsDataURL() { this.onload({ target: { result: IMAGE_DATA } }); }
  });
  host = document.createElement('div');
  document.body.appendChild(host);
  root = createRoot(host);
  await act(async () => {
    root.render(React.createElement(BridgeSendModal, {
      bridgeSendOpen: true, isTeacherMode: true, theme: 'light',
      bridgeHistory: [], bridgeChatMessages: [], bridgeOverrideGroups: false,
      activeSessionCode: '', rosterKey: {},
      callGemini: vi.fn(async () => '{"english":"Hi","translated":"Hola","terms":[]}'),
      setBridgeSending: () => {}, setBridgeHistory: () => {}, setBridgeSendOpen: () => {},
      setBridgeMessage, setBridgeF2FListening: () => {}, setBridgeOverrideGroups: () => {},
      t: key => key, addToast, warnLog: () => {},
    }));
  });
  const q = (sel) => host.querySelector(sel);
  return {
    addToast, setBridgeMessage,
    label: () => q('#bridge-attach-image-btn [data-bridge-attach-label]'),
    removeButton: () => q('#bridge-remove-image-btn'),
    async attach(name) {
      const input = q('#bridge-image-file-input');
      Object.defineProperty(input, 'files', { configurable: true, value: [new File(['image'], name, { type: 'image/png' })] });
      await act(async () => { input.dispatchEvent(new Event('change', { bubbles: true })); });
      expect(input.value).toBe('');
    },
    async remove() { await act(async () => { q('#bridge-remove-image-btn').click(); }); },
    async send(text) {
      const ta = q('#bridge-send-textarea');
      await act(async () => {
        Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value').set.call(ta, text);
        ta.dispatchEvent(new Event('input', { bubbles: true }));
      });
      await act(async () => { q('#bridge-send-button').click(); for (let i = 0; i < 8; i++) await Promise.resolve(); });
    },
  };
}

describe.each(['view_gemini_bridge_module.js', 'desktop/web-app/public/view_gemini_bridge_module.js'])('%s image attachment', modulePath => {
  it('does not interpret image filenames as HTML, including an event-bearing SVG within the truncation limit', async () => {
    const harness = await attachmentHarness(modulePath);
    for (const name of ['<svg onload=alert()>.png', '<b>photo</b>.png']) {
      await harness.attach(name);
      expect(harness.label().textContent).toBe(name.substring(0, 20) + (name.length > 20 ? '…' : ''));
      expect(harness.label().querySelector('*')).toBeNull();
      expect(host.querySelector('svg, b')).toBeNull();
      expect(harness.removeButton().style.display).toBe('flex');
    }
  });

  it('preserves normal attachment, filename truncation, removal, reattachment, and sends the attached image', async () => {
    const harness = await attachmentHarness(modulePath);
    await harness.attach('classroom.png');
    expect(harness.label().textContent).toBe('classroom.png');
    expect(host.querySelector('#bridge-attach-image-btn').getAttribute('aria-label')).toBe('Image attached: classroom.png');
    expect(harness.addToast).toHaveBeenLastCalledWith('Image attached: classroom.png', 'success');
    await harness.remove();
    expect(harness.label().textContent).toBe('Attach image');
    expect(harness.removeButton().style.display).toBe('none');
    const name = 'classroom-photo-with-a-long-name.png';
    await harness.attach(name);
    expect(harness.label().textContent).toBe(name.substring(0, 20) + '…');
    expect(harness.removeButton().style.display).toBe('flex');
    await harness.send('Leaves');
    expect(harness.setBridgeMessage).toHaveBeenCalledWith(expect.objectContaining({ imageUrl: IMAGE_DATA }));
    expect(harness.label().textContent).toBe('Attach image');
  });
});
