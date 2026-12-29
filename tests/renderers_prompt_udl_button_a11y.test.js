import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { loadAlloModule } from './setup.js';

const require = createRequire(import.meta.url);
const modulesDir = resolve(process.cwd(), 'desktop/web-app/node_modules');

let React;
let ReactDOMClient;
let act;
let PromptDialog;
let UDLGuideButton;
let container;
let root;
let origDir;
let origSpeech;

const IconStub = (props) => React.createElement('svg', {
  'aria-hidden': props?.['aria-hidden'],
  className: props?.className || '',
  width: props?.size || 16,
  height: props?.size || 16,
});

function fireKey(target, key, opts = {}) {
  const ev = new window.KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...opts });
  target.dispatchEvent(ev);
  return ev;
}

beforeAll(() => {
  React = require(resolve(modulesDir, 'react'));
  ReactDOMClient = require(resolve(modulesDir, 'react-dom/client'));
  ({ act } = require(resolve(modulesDir, 'react-dom/test-utils')));
  global.React = window.React = React;
  global.IS_REACT_ACT_ENVIRONMENT = true;
  origDir = document.documentElement.dir;
  origSpeech = window.AlloSpeechPlayer;

  window.AlloIcons = Object.assign(window.AlloIcons || {}, {
    Edit3: IconStub,
    X: IconStub,
    MessageSquare: IconStub,
    ChevronDown: IconStub,
    ArrowRight: IconStub,
  });
  window.AlloSpeechPlayer = { speak: vi.fn(() => Promise.resolve()), stop: vi.fn() };

  loadAlloModule('view_prompt_dialog_module.js');
  loadAlloModule('view_udl_guide_button_module.js');

  PromptDialog = window.AlloModules.PromptDialog.PromptDialog;
  UDLGuideButton = window.AlloModules.UDLGuideButton.UDLGuideButton;
});

afterEach(async () => {
  if (root) {
    await act(async () => { root.unmount(); });
    root = null;
  }
  if (container) {
    container.remove();
    container = null;
  }
  document.documentElement.dir = origDir || '';
  window.__alloFocusTrapStack = [];
  vi.restoreAllMocks();
});

function mountHost() {
  container = document.createElement('div');
  document.body.appendChild(container);
  root = ReactDOMClient.createRoot(container);
}

describe('Round 25: Renderers, PromptDialog, and UDLGuideButton a11y', () => {
  it('labels PromptDialog inputs explicitly, supports filter ArrowDown + layered Escape, and RTL footer/header arrow roving', async () => {
    document.documentElement.dir = 'rtl';
    mountHost();
    const onCancel = vi.fn();
    const onSubmit = vi.fn();
    const choices = Array.from({ length: 6 }, (_, i) => ({
      value: `opt-${i + 1}`,
      label: `Option ${i + 1}`,
      description: `Description ${i + 1}`,
    }));

    // 1) Text input mode: explicit id + aria-label + RTL footer arrows
    await act(async () => {
      root.render(
        React.createElement(PromptDialog, {
          promptDialog: {
            title: 'Rename item',
            message: 'Enter a new title',
            defaultValue: 'Draft',
            onCancel,
            onSubmit,
          },
          setPromptDialog: vi.fn(),
          t: () => '',
        })
      );
    });

    const input = container.querySelector('#alloflow-prompt-input');
    expect(input).toBeTruthy();
    expect(input.getAttribute('aria-label')).toBe('Enter a new title');

    const footerBtns = Array.from(container.querySelectorAll('[data-prompt-dialog-footer="true"] button'));
    expect(footerBtns).toHaveLength(2);
    footerBtns[0].focus();
    await act(async () => { fireKey(footerBtns[0], 'ArrowLeft'); });
    expect(document.activeElement).toBe(footerBtns[1]);
    await act(async () => { fireKey(footerBtns[1], 'ArrowRight'); });
    expect(document.activeElement).toBe(footerBtns[0]);

    const headerBtns = Array.from(container.querySelectorAll('[data-prompt-dialog-actions="true"] button'));
    expect(headerBtns.length).toBeGreaterThanOrEqual(2);
    headerBtns[0].focus();
    await act(async () => { fireKey(headerBtns[0], 'ArrowLeft'); });
    expect(document.activeElement).toBe(headerBtns[1]);

    // 2) Choice filter mode: Escape clears query first; ArrowDown focuses first radio
    await act(async () => {
      root.render(
        React.createElement(PromptDialog, {
          promptDialog: {
            title: 'Pick source',
            message: 'Select a source',
            choices,
            onCancel,
            onSubmit,
          },
          setPromptDialog: vi.fn(),
          t: () => '',
        })
      );
    });

    const filterInput = container.querySelector('[data-prompt-choice-filter="true"]');
    expect(filterInput).toBeTruthy();
    filterInput.focus();
    await act(async () => {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
      setter.call(filterInput, 'Option 3');
      filterInput.dispatchEvent(new window.Event('input', { bubbles: true }));
    });
    expect(filterInput.value).toBe('Option 3');

    await act(async () => { fireKey(filterInput, 'Escape'); });
    expect(filterInput.value).toBe('');
    expect(onCancel).not.toHaveBeenCalled();

    await act(async () => { fireKey(filterInput, 'ArrowDown'); });
    const firstRadio = container.querySelector('input[type="radio"]');
    expect(document.activeElement).toBe(firstRadio);
  });

  it('announces UDLGuideButton toggle transitions via a polite live region and mirrors ArrowRight in RTL', async () => {
    mountHost();
    let setExpanded;
    function Harness() {
      const [open, setOpen] = React.useState(false);
      setExpanded = setOpen;
      return React.createElement(UDLGuideButton, {
        handleToggleShowUDLGuide: () => setOpen((v) => !v),
        showUDLGuide: open,
        t: (k) => ({ 'sidebar.ai_guide': 'AI Guide', 'common.open': 'Open', 'common.close': 'Close' }[k] || ''),
      });
    }

    await act(async () => { root.render(React.createElement(Harness)); });

    const btn = container.querySelector('[data-udl-guide-button="true"]');
    const status = container.querySelector('[data-udl-guide-status="true"]');
    expect(btn.getAttribute('aria-expanded')).toBe('false');
    expect(status.getAttribute('role')).toBe('status');
    expect(status.getAttribute('aria-live')).toBe('polite');
    expect(status.textContent).toBe('');
    expect(btn.innerHTML).toContain('rtl:rotate-180');

    await act(async () => { setExpanded(true); });
    expect(btn.getAttribute('aria-expanded')).toBe('true');
    expect(status.textContent).toContain('AI Guide');
    expect(status.textContent).toContain('Open');

    await act(async () => { setExpanded(false); });
    expect(btn.getAttribute('aria-expanded')).toBe('false');
    expect(status.textContent).toContain('Close');
  });

  it('keeps ViewRenderers decorative SVGs aria-hidden and concept-map nudge group keyboard-safe', () => {
    const src = readFileSync(resolve(process.cwd(), 'view_renderers_source.jsx'), 'utf8');
    expect(src).toContain('data-concept-map-nudge-group={node.id}');
    expect(src).toContain('<svg aria-hidden="true" width="48" height="48"');
    expect(src).toContain('rtl:rotate-180');
    expect(src).toContain('<X size={12} aria-hidden="true" />');
    expect(src).not.toContain('<div className="flex flex-col gap-1 min-w-[120px]" onClick={(e) => e.stopPropagation()}>');
  });
});
