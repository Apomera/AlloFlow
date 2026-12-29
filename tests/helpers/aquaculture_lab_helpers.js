// Shared setup for the AquacultureLab suites: mounts the real tool in jsdom on one topic.
import { readFileSync } from 'node:fs';
import { vi } from 'vitest';
import { React, ReactDOMClient, loadTool, makeCtx, resetStemLab } from './stem_widgets_smoke_harness.js';

export const { act } = React;
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
export const KEY = 'aquacultureLab.state.v1';
export const source = readFileSync('stem_lab/stem_tool_aquaculture.js', 'utf8').replace(/\r\n/g, '\n');
export const saved = () => JSON.parse(localStorage.getItem(KEY));

export function createLab() {
  let host, root;
  return {
    get host() { return host; },
    async mount(topic = 'home', state = {}) {
      localStorage.clear(); window.history.replaceState({}, '', '/'); resetStemLab();
      window.HTMLElement.prototype.scrollIntoView = vi.fn();
      window.matchMedia = vi.fn(() => ({ matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn(), addListener: vi.fn(), removeListener: vi.fn() }));
      localStorage.setItem(KEY, JSON.stringify({ lastTopic: topic, ...state }));
      host = document.createElement('div'); document.body.appendChild(host);
      const config = loadTool('stem_lab/stem_tool_aquaculture.js', 'aquacultureLab');
      root = ReactDOMClient.createRoot(host);
      await act(async () => { root.render(React.createElement(() => config.render(makeCtx({ React })))); });
      return window.AquacultureLearningHelpers;
    },
    unmount() { if (root) act(() => root.unmount()); root = null; if (host) host.remove(); localStorage.clear(); vi.restoreAllMocks(); },
    button(text) { return [...host.querySelectorAll('button')].find((item) => item.textContent.trim() === text || item.getAttribute('aria-label') === text); },
    async click(target) { await act(async () => { (typeof target === 'string' ? this.button(target) : target).click(); }); },
    async type(element, value) {
      await act(async () => {
        const proto = element.tagName === 'TEXTAREA' ? HTMLTextAreaElement : HTMLInputElement;
        Object.getOwnPropertyDescriptor(proto.prototype, 'value').set.call(element, String(value));
        element.dispatchEvent(new Event('input', { bubbles: true }));
      });
    }
  };
}
