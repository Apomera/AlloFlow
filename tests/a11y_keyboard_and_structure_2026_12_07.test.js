// 2026-12-07 accessibility pass (docs/ui_complexity_review_2026-12-07.md, section 13).
// Measured in a browser on the deployed app first; each case below pins one fix.
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { indexOfOrThrow } from './helpers/anchored_slice.js';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { loadAlloModule } from './setup.js';

const read = (file) => readFileSync(resolve(process.cwd(), file), 'utf8');
const ANTI = read('AlloFlowANTI.txt');

describe('focus recovery after a screen change (host shell)', () => {
  const START = '  // A screen change that unmounts the focused control drops focus to <body>; send it to main.';
  const END = '  useEffect(() => {\n      if (!hasSelectedMode) {';
  const start = ANTI.indexOf(START);
  const end = ANTI.indexOf(END, start);

  // Runs the real effect with a small hook runner: refs persist, effects re-run when a dependency changes.
  function makeShell({ active = 'body', modalVisible = false, hasMain = true } = {}) {
    const refs = []; let refCursor = 0;
    let prevDeps = null; let cleanup = null;
    const timers = [];
    const main = { focus: vi.fn() };
    const body = { tag: 'body' };
    const other = { tag: 'button' };
    const doc = {
      body, documentElement: { tag: 'html' },
      activeElement: active === 'body' ? body : active === 'none' ? null : other,
      querySelectorAll: (sel) => (sel === '[aria-modal="true"]' ? [{ getClientRects: () => (modalVisible ? [{}] : []) }] : []),
      getElementById: (id) => (id === 'main-content' && hasMain ? main : null),
    };
    const run = new Function('useRef', 'useEffect', 'document', 'setTimeout', 'clearTimeout', 'hasSelectedRole', 'lessonMapSurface', ANTI.slice(start, end));
    const useRef = (initial) => { if (!refs[refCursor]) refs[refCursor] = { current: initial }; return refs[refCursor++]; };
    const useEffect = (fn, deps) => {
      const changed = !prevDeps || deps.some((d, i) => !Object.is(d, prevDeps[i]));
      prevDeps = deps;
      if (!changed) return;
      if (typeof cleanup === 'function') cleanup();
      cleanup = fn();
    };
    const fakeSetTimeout = (fn, ms) => { const t = { fn, ms, cleared: false }; timers.push(t); return t; };
    const fakeClearTimeout = (t) => { if (t) t.cleared = true; };
    return {
      main, doc, timers,
      render(hasSelectedRole, lessonMapSurface) { refCursor = 0; run(useRef, useEffect, doc, fakeSetTimeout, fakeClearTimeout, hasSelectedRole, lessonMapSurface); },
      flush() { timers.filter(t => !t.cleared && !t.done).forEach(t => { t.done = true; t.fn(); }); },
    };
  }

  it('finds the effect and declares it after the state it reads', () => {
    expect(start).toBeGreaterThan(-1);
    expect(end).toBeGreaterThan(start);
    expect(ANTI.indexOf('const [hasSelectedRole, setHasSelectedRole]')).toBeLessThan(start);
    expect(ANTI.indexOf("const [lessonMapSurface, setLessonMapSurface] = useState('map');")).toBeLessThan(start);
    expect(ANTI.slice(start, end)).toContain('}, [hasSelectedRole, lessonMapSurface]);');
  });

  it('does nothing on the first render', () => {
    const shell = makeShell();
    shell.render(false, 'map');
    shell.flush();
    expect(shell.timers).toHaveLength(0);
    expect(shell.main.focus).not.toHaveBeenCalled();
  });

  it.each([
    ['choosing a role door', [false, 'map'], [true, 'map']],
    ['opening a resource from the Lesson Map', [true, 'map'], [true, 'viewer']],
    ['going back to the Lesson Map', [true, 'viewer'], [true, 'map']],
  ])('moves lost focus to the main region after %s', (_label, before, after) => {
    const shell = makeShell({ active: 'body' });
    shell.render(...before);
    shell.render(...after);
    expect(shell.main.focus).not.toHaveBeenCalled(); // waits for the new screen to mount
    shell.flush();
    expect(shell.main.focus).toHaveBeenCalledTimes(1);
    expect(shell.main.focus).toHaveBeenCalledWith({ preventScroll: true });
  });

  it('also recovers when nothing at all is focused', () => {
    const shell = makeShell({ active: 'none' });
    shell.render(false, 'map'); shell.render(true, 'map'); shell.flush();
    expect(shell.main.focus).toHaveBeenCalledTimes(1);
  });

  it('leaves focus alone when a control still has it', () => {
    const shell = makeShell({ active: 'other' });
    shell.render(false, 'map'); shell.render(true, 'map'); shell.flush();
    expect(shell.main.focus).not.toHaveBeenCalled();
  });

  it('leaves focus alone while a modal dialog is on screen', () => {
    const shell = makeShell({ active: 'body', modalVisible: true });
    shell.render(false, 'map'); shell.render(true, 'map'); shell.flush();
    expect(shell.main.focus).not.toHaveBeenCalled();
  });

  it('survives a screen with no main region', () => {
    const shell = makeShell({ active: 'body', hasMain: false });
    shell.render(false, 'map'); shell.render(true, 'map');
    expect(() => shell.flush()).not.toThrow();
  });

  it('cancels the pending check when the screen changes again', () => {
    const shell = makeShell({ active: 'body' });
    shell.render(false, 'map'); shell.render(true, 'map'); shell.render(true, 'viewer');
    expect(shell.timers).toHaveLength(2);
    expect(shell.timers[0].cleared).toBe(true);
    shell.flush();
    expect(shell.main.focus).toHaveBeenCalledTimes(1);
  });

  it('does not re-run on an unrelated re-render', () => {
    const shell = makeShell({ active: 'body' });
    shell.render(true, 'map'); shell.render(true, 'map'); shell.flush();
    expect(shell.timers).toHaveLength(0);
  });
});

describe('header: "Settings & more" keeps keyboard focus', () => {
  const require = createRequire(import.meta.url);
  let React, createRoot, act, HeaderBar, root, host;
  beforeAll(() => {
    React = require(resolve('desktop/web-app/node_modules/react'));
    ({ createRoot } = require(resolve('desktop/web-app/node_modules/react-dom/client')));
    act = React.act;
    global.React = window.React = React;
    global.IS_REACT_ACT_ENVIRONMENT = true;
    window.AlloRoleContext = React.createContext({});
    window.AlloActiveViewContext = React.createContext({ activeView: 'simplified' });
    window.AlloThemeContext = React.createContext({ theme: 'light', colorOverlay: 'none' });
    loadAlloModule(process.env.ALLO_HEADER_CANDIDATE || 'view_header_module.js');
    ({ HeaderBar } = window.AlloModules.HeaderBar);
  });
  afterEach(() => {
    vi.useRealTimers();
    if (root) act(() => root.unmount());
    host?.remove(); root = null; host = null;
    document.querySelectorAll('[data-test-outside]').forEach(el => el.remove());
    localStorage.clear();
  });
  function HeaderHost({ props }) { return HeaderBar(props); }
  function mount({ collapsed = true, extra = {} } = {}) {
    localStorage.setItem('allo_header_collapsed', collapsed ? 'true' : 'false');
    const Blank = () => null;
    const props = new Proxy({ t: key => key, APP_CONFIG: {}, isStudentLinkMode: false, history: [], pptxLoaded: true, ...extra }, { get: (o, k) => k in o ? o[k] : typeof k !== 'string' ? undefined : /^[A-Z][a-z]/.test(k) ? Blank : /^(set|handle|on|toggle|open|close|start|join|dismiss|create)/.test(k) ? () => {} : undefined });
    const Shell = () => React.createElement(window.AlloActiveViewContext.Provider, { value: { activeView: 'simplified' } },
      React.createElement(window.AlloRoleContext.Provider, { value: { isTeacherMode: true, isIndependentMode: false, isParentMode: false } }, React.createElement(HeaderHost, { props })));
    host = document.createElement('div'); document.body.append(host); root = createRoot(host);
    act(() => root.render(React.createElement(Shell)));
  }
  const toggles = () => Array.from(host.querySelectorAll('[data-help-key="header_settings_toggle"]'));
  const press = (button) => {
    act(() => button.click());
    act(() => { vi.advanceTimersByTime(80); });
  };

  it('renders exactly one toggle in each state (the premise of the hand-off)', () => {
    mount({ collapsed: true });
    expect(toggles()).toHaveLength(1);
    expect(toggles()[0].getAttribute('aria-expanded')).toBe('false');
  });

  it('expanding moves focus to the expanded header\'s own toggle', () => {
    vi.useFakeTimers();
    mount({ collapsed: true });
    const compact = toggles()[0];
    act(() => compact.focus());
    press(compact);
    expect(compact.isConnected, 'the compact toggle unmounts').toBe(false);
    expect(toggles()).toHaveLength(1);
    expect(toggles()[0].getAttribute('aria-expanded')).toBe('true');
    expect(document.activeElement).toBe(toggles()[0]);
  });

  it('collapsing moves focus back to "Settings & more"', () => {
    vi.useFakeTimers();
    mount({ collapsed: false });
    const expanded = toggles()[0];
    expect(expanded.getAttribute('aria-expanded')).toBe('true');
    act(() => expanded.focus());
    press(expanded);
    expect(toggles()).toHaveLength(1);
    expect(toggles()[0].getAttribute('aria-expanded')).toBe('false');
    expect(document.activeElement).toBe(toggles()[0]);
  });

  it('does not take focus when the toggle was not the focused control', () => {
    vi.useFakeTimers();
    mount({ collapsed: true });
    const elsewhere = document.createElement('button');
    elsewhere.setAttribute('data-test-outside', '');
    document.body.append(elsewhere);
    act(() => elsewhere.focus());
    press(toggles()[0]);
    expect(toggles()[0].getAttribute('aria-expanded')).toBe('true');
    expect(document.activeElement).toBe(elsewhere);
  });

  // Escape folds the expanded header away. The cases after the first two are the times it must not.
  const escape = (el, init = {}) => {
    const event = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true, ...init });
    act(() => { el.dispatchEvent(event); });
    return event;
  };
  const isExpanded = () => host.querySelector('header').getAttribute('data-header-expanded') === 'true';
  const otherHeaderButton = () => Array.from(host.querySelectorAll('header button')).find(b => b.getAttribute('data-help-key') !== 'header_settings_toggle' && !b.hasAttribute('aria-expanded'));

  it('Escape on the expanded header collapses it, remembers that, and lands on "Settings & more"', () => {
    mount({ collapsed: false });
    const expanded = toggles()[0];
    expect(expanded.getAttribute('aria-keyshortcuts')).toBe('Escape');
    act(() => expanded.focus());
    const event = escape(expanded);
    expect(isExpanded()).toBe(false);
    expect(event.defaultPrevented).toBe(true);
    expect(localStorage.getItem('allo_header_collapsed')).toBe('true');
    expect(toggles()).toHaveLength(1);
    expect(toggles()[0].getAttribute('aria-expanded')).toBe('false');
    expect(toggles()[0].hasAttribute('aria-keyshortcuts')).toBe(false);
    expect(document.activeElement).toBe(toggles()[0]);
  });

  it('Escape works from any plain control in the expanded header', () => {
    mount({ collapsed: false });
    const button = otherHeaderButton();
    expect(button, 'the expanded header has another button').toBeTruthy();
    act(() => button.focus());
    escape(button);
    expect(isExpanded()).toBe(false);
    const active = document.activeElement;
    expect(active && active !== document.body && active.isConnected, 'focus is not lost').toBe(true);
  });

  it('Escape leaves an open header menu to close itself', () => {
    mount({ collapsed: false });
    const trigger = otherHeaderButton();
    trigger.setAttribute('aria-expanded', 'true');
    const event = escape(toggles()[0]);
    expect(isExpanded()).toBe(true);
    expect(event.defaultPrevented).toBe(false);
  });

  it.each([
    ['a text field', () => { const el = document.createElement('input'); el.type = 'text'; return el; }],
    ['a search field with no type', () => document.createElement('input')],
    ['a drop-down', () => document.createElement('select')],
    ['a menu item', () => { const menu = document.createElement('div'); menu.setAttribute('role', 'menu'); const item = document.createElement('button'); menu.append(item); return [menu, item]; }],
  ])('Escape inside %s in the header does not collapse it', (_label, make) => {
    mount({ collapsed: false });
    const made = make();
    const [node, target] = Array.isArray(made) ? made : [made, made];
    host.querySelector('header').append(node);
    escape(target);
    expect(isExpanded()).toBe(true);
  });

  it('Escape on a checkbox in the header still collapses it', () => {
    mount({ collapsed: false });
    const box = document.createElement('input'); box.type = 'checkbox';
    host.querySelector('header').append(box);
    escape(box);
    expect(isExpanded()).toBe(false);
  });

  it.each([
    ['with Ctrl held', { ctrlKey: true }],
    ['with Shift held', { shiftKey: true }],
    ['with Alt held', { altKey: true }],
  ])('Escape %s does nothing', (_label, init) => {
    mount({ collapsed: false });
    escape(toggles()[0], init);
    expect(isExpanded()).toBe(true);
  });

  it('another key does nothing', () => {
    mount({ collapsed: false });
    act(() => { toggles()[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true })); });
    expect(isExpanded()).toBe(true);
  });

  // 2026-12-14: was "Escape outside the header does nothing". Browser Defect #7 (4f44d6326a, 2026-12-13, pinned by
  // tests/ui_d1_stage1_content_first.test.js) added a document-level listener on purpose: Escape folds the expanded
  // header from anywhere when nothing else owns the key. The cases below are the times it must still stand down.
  it('Escape outside the header collapses it when nothing else owns the key', () => {
    mount({ collapsed: false });
    const elsewhere = document.createElement('button');
    elsewhere.setAttribute('data-test-outside', '');
    document.body.append(elsewhere);
    const event = escape(elsewhere);
    expect(isExpanded()).toBe(false);
    expect(event.defaultPrevented).toBe(true);
    expect(localStorage.getItem('allo_header_collapsed')).toBe('true');
  });

  it.each([
    ['a text field', () => { const el = document.createElement('input'); el.type = 'text'; return el; }],
    ['a drop-down', () => document.createElement('select')],
    ['a dialog', () => { const dialog = document.createElement('div'); dialog.setAttribute('role', 'dialog'); const item = document.createElement('button'); dialog.append(item); return [dialog, item]; }],
  ])('Escape outside the header, inside %s, is left alone', (_label, make) => {
    mount({ collapsed: false });
    const made = make();
    const [node, target] = Array.isArray(made) ? made : [made, made];
    node.setAttribute('data-test-outside', '');
    document.body.append(node);
    const event = escape(target);
    expect(isExpanded()).toBe(true);
    expect(event.defaultPrevented).toBe(false);
  });

  it('Escape outside the header is left alone while a modal is open', () => {
    mount({ collapsed: false });
    const modal = document.createElement('div');
    modal.setAttribute('aria-modal', 'true'); modal.setAttribute('data-test-outside', '');
    const elsewhere = document.createElement('button');
    elsewhere.setAttribute('data-test-outside', '');
    document.body.append(modal, elsewhere);
    const event = escape(elsewhere);
    expect(isExpanded()).toBe(true);
    expect(event.defaultPrevented).toBe(false);
  });

  it('Escape belongs to help mode while help mode is on', () => {
    mount({ collapsed: false, extra: { isHelpMode: true } });
    const event = escape(toggles()[0]);
    expect(isExpanded()).toBe(true);
    expect(event.defaultPrevented).toBe(false);
  });

  it('Escape belongs to the app tour while its card is on screen', () => {
    mount({ collapsed: false });
    const card = document.createElement('button');
    card.setAttribute('data-tour-close', 'true'); card.setAttribute('data-test-outside', '');
    document.body.append(card);
    const event = escape(toggles()[0]);
    expect(isExpanded()).toBe(true);
    expect(event.defaultPrevented).toBe(false);
  });

  it('Escape on the compact header is left alone', () => {
    mount({ collapsed: true });
    const event = escape(toggles()[0]);
    expect(isExpanded()).toBe(false);
    expect(event.defaultPrevented).toBe(false);
    expect(localStorage.getItem('allo_header_collapsed')).toBe('true');
  });
});

describe('phone reading area: controls are not parked under floating or sticky layers', () => {
  it('the Lesson Map resource strip only sticks from 640px up', () => {
    // At 320px the sticky strip is 262x540: it covered 22 of 44 focus stops and pushed 6 off screen.
    for (const file of ['view_lesson_map_source.jsx', 'view_lesson_map_module.js']) {
      const src = read(file);
      expect(src.split('sm:sticky sm:top-0 z-20 mb-3 flex flex-wrap items-center justify-between').length - 1, file).toBe(1);
      expect(src, file).not.toMatch(/["' ]sticky top-0 z-20 mb-3 flex flex-wrap/);
    }
  });

  it('the launcher reserves room at the bottom of the reading area on phones only', () => {
    for (const file of ['view_fab_stack_source.jsx', 'view_fab_stack_module.js']) {
      const src = read(file);
      const at = src.indexOf('#allo-resource {');
      expect(at, file).toBeGreaterThan(-1);
      expect(src.indexOf('#allo-resource {', at + 1), file + ': one rule only').toBe(-1);
      const rule = src.slice(at, indexOfOrThrow(src, '}', { from: at }));
      expect(rule, file).toMatch(/padding-bottom: 4\.75rem;\s+scroll-padding-bottom: 4\.75rem;/);
      const media = src.lastIndexOf('@media', at);
      expect(src.slice(media, indexOfOrThrow(src, '{', { from: media })), file).toContain('(max-width: 767px)');
      // Still inside that media block: every brace opened since "@media" is closed except the block's own and the rule's.
      const between = src.slice(media, at + '#allo-resource {'.length);
      expect((between.match(/\{/g) || []).length - (between.match(/\}/g) || []).length, file).toBe(2);
    }
  });
});

describe('structure fixes reach source and built module', () => {
  it('Test Prep: the tab bar cannot be squeezed by the panel below it', () => {
    for (const file of ['test_prep_hub_source.jsx']) {
      const src = read(file);
      const at = src.indexOf('role="tablist" aria-label={_alloE2T("test_prep.ui.test_prep_hub_sections"');
      expect(at, file).toBeGreaterThan(-1);
      const tag = src.slice(src.lastIndexOf('<nav', at), at);
      expect(tag).toContain('shrink-0');
      expect(tag).toContain('overflow-x-auto');
    }
    expect(read('test_prep_hub_module.js')).toMatch(/className:\s*"flex shrink-0 gap-1 overflow-x-auto border-b border-slate-200 bg-slate-50 px-3 pt-2",\s*role:\s*"tablist"/);
  });

  it('Test Prep: a goal card wraps a long exam list instead of cutting it off', () => {
    // "CompTIA (A+/Net+/Sec+/...)" has no spaces; without a width and break-words it ran 100px past the card.
    expect(read('test_prep_hub_source.jsx')).toContain("<span className={'mt-1 w-full break-words text-xs leading-snug ' + (pressed ?");
    expect(read('test_prep_hub_module.js')).toContain('className: "mt-1 w-full break-words text-xs leading-snug " + (pressed ?');
  });

  it('Lesson Map rail: Previous and Next are at least 24px wide', () => {
    const src = read('view_lesson_map_source.jsx');
    // 2026-12-13 (4f44d6326a): the Teaching Workspace header added a second Previous/Next pair at min-w-8.
    // Check every pair. Tailwind min-w-6 is 1.5rem = 24px, so 6 is the floor.
    for (const attr of ['data-lesson-map-rail-prev', 'data-lesson-map-rail-next']) {
      const hits = [...src.matchAll(new RegExp(attr + '\\s*\\n', 'g'))];
      expect(hits.length, attr).toBeGreaterThan(0);
      for (const hit of hits) {
        const cls = src.slice(hit.index, indexOfOrThrow(src, '>', { from: indexOfOrThrow(src, 'className="', { from: hit.index }) }));
        const minWidth = /\bmin-w-(\d+)\b/.exec(cls);
        expect(minWidth, attr).not.toBeNull();
        expect(Number(minWidth[1]), attr).toBeGreaterThanOrEqual(6);
        expect(cls, attr).toContain('justify-center');
      }
    }
    expect(read('view_lesson_map_module.js').split('lm-soft-btn min-h-11 min-w-6 inline-flex items-center justify-center').length - 1).toBe(2);
  });

  it('reading view: the text heading is announced one level below "Text Adaptation"', () => {
    expect(read('view_simplified_source.jsx')).toContain('<h4 aria-level={3} className={isTeacherMode ? "break-words font-sans text-sm font-semibold text-slate-800"');
    expect(read('view_simplified_module.js')).toContain('"aria-level":3,');
  });

  it('student save panel: its title is announced as a level 2 heading', () => {
    expect(read('view_student_save_adventure_source.jsx')).toContain('<h4 id={saveTitleId} aria-level={2}');
    expect(read('view_student_save_adventure_module.js')).toContain('"aria-level": 2');
  });

  it('AI guide: the button points at a panel that carries that id, open or collapsed', () => {
    const button = read('view_udl_guide_button_source.jsx');
    expect(button).toContain("panelId = 'udl-guide-panel'");
    expect(button).toContain('aria-controls={panelId || undefined}');
    const modal = read('view_misc_modals_source.jsx');
    expect(modal.split('<div ref={guideRef} id="udl-guide-panel" role="dialog"').length - 1).toBe(2);
    expect(read('view_misc_modals_module.js').split('id: "udl-guide-panel"').length - 1).toBe(2);
  });

  it('phone header: the brand mark holding the page h1 is hidden from sight, not from screen readers', () => {
    for (const file of ['view_header_source.jsx', 'view_header_module.js']) {
      const src = read(file);
      const rules = [...src.matchAll(/\.allo-premium-appbar \.allo-compact-brand-mark\s*\{([^}]*)\}/g)].map((m) => m[1]);
      expect(rules.length, file).toBeGreaterThanOrEqual(1);
      for (const rule of rules) {
        expect(rule, file).not.toContain('display: none');
      }
      const hiddenRules = rules.filter((r) => r.includes('clip: rect('));
      expect(hiddenRules.length, file).toBeGreaterThanOrEqual(1);
      for (const rule of hiddenRules) {
        expect(rule, file).toContain('position: absolute; width: 1px; height: 1px;');
      }
      expect(src, file).not.toMatch(/\.allo-compact-brand-mark,\s*\n\s*\.allo-premium-appbar \[data-header-engine-status\]/);
    }
  });
});
