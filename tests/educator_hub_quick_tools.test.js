// @vitest-environment jsdom
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { loadAlloModule } from './setup.js';

const require = createRequire(import.meta.url);
const modulesDir = resolve('desktop/web-app/node_modules');
const React = require(resolve(modulesDir, 'react'));
const { act } = React;
const { createRoot } = require(resolve(modulesDir, 'react-dom/client'));
const axe = require(resolve(modulesDir, 'axe-core'));

let Hub;
let host;
let root;

const find = (selector) => host.querySelector(selector);
const all = (selector) => Array.from(host.querySelectorAll(selector));
const click = (selector) => act(() => {
  const el = find(selector);
  expect(el, selector).toBeTruthy();
  expect(el.closest('[hidden]'), `${selector} should be visible`).toBeNull();
  el.click();
});
const write = (selector, value) => act(() => {
  const input = find(selector);
  expect(input, selector).toBeTruthy();
  const setter = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(input), 'value').set;
  setter.call(input, value);
  input.dispatchEvent(new Event('input', { bubbles: true }));
});
const choose = (selector, value) => act(() => {
  const select = find(selector);
  expect(select, selector).toBeTruthy();
  select.value = value;
  select.dispatchEvent(new Event('change', { bubbles: true }));
});

function mount(overrides = {}) {
  const props = {
    showEducatorHub: true,
    isTeacherMode: true,
    setShowEducatorHub: vi.fn(),
    openTeacherDashboard: vi.fn(),
    openTeachingWorkspace: vi.fn(),
    openDirectionsComposer: vi.fn(),
    openTextAdaptation: vi.fn(),
    openSubmissionInbox: vi.fn(),
    openCommunicationsStudio: vi.fn(),
    openFamilyConversation: vi.fn(),
    setBridgeSendOpen: vi.fn(),
    openWhiteboard: vi.fn(),
    setShowClassAnalytics: vi.fn(),
    t: () => '',
    ...overrides,
  };
  host = document.createElement('div');
  document.body.appendChild(host);
  root = createRoot(host);
  const render = (next) => act(() => root.render(React.createElement(Hub, { ...props, ...next })));
  render({});
  return { props, render };
}

beforeAll(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  window.React = globalThis.React = React;
  loadAlloModule('view_educator_hub_modal_module.js');
  Hub = window.AlloModules.EducatorHubModal.EducatorHubModal;
});

afterEach(() => {
  if (root) {
    act(() => root.unmount());
    host.remove();
    root = null;
  }
  window.__alloFocusTrapStack = [];
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  localStorage.clear();
  sessionStorage.clear();
});

describe('Educator Hub Quick Tools (MagicSchool AI parity)', () => {
  it('surfaces all 23 staff Quick Tools (10 instant generators + 13 core tools) and hides them outside teacher mode', () => {
    const { render } = mount();
    click('[data-educator-view="quick-tools"]');
    expect(find('[data-educator-quick-tools="true"]')).toBeTruthy();
    const generators = all('[data-quick-tools-group="generators"] [data-quick-tool-id]').map((n) => n.dataset.quickToolId);
    expect(generators).toEqual([
      'family-email',
      'accommodations-504',
      'transcript-quiz',
      'real-world-hook',
      'fast-rubric',
      'writing-feedback',
      'standards-unpacker',
      'dok-spiraler',
      'bell-ringer-review',
      'math-spiral-local',
    ]);
    const core = all('[data-quick-tools-group="core"] [data-quick-tool-id]');
    expect(core).toHaveLength(13);
    expect(generators.length + core.length).toBe(23);

    for (const mode of [{ isParentMode: true }, { isIndependentMode: true }, { isTeacherMode: false }]) {
      render(mode);
      expect(find('[data-educator-view="quick-tools"]')).toBeNull();
      expect(find('[data-educator-quick-tools="true"]')).toBeNull();
    }
  });

  it('composes multilingual Parent/Family Emails across all 6 PPS languages with bilingual English & Google Docs copy', async () => {
    const written = [];
    vi.stubGlobal('ClipboardItem', class {
      constructor(items) { this.items = items; }
    });
    vi.stubGlobal('navigator', {
      clipboard: {
        write: vi.fn(async (items) => { written.push(items); }),
        writeText: vi.fn(async () => {}),
      },
    });
    mount();
    click('[data-educator-view="quick-tools"]');
    click('[data-quick-tool-id="family-email"]');
    expect(find('[data-educator-task="family-email"]')).toBeTruthy();
    click('[data-task-example]');

    for (const [code, snippet] of [
      ['es', 'Buenas noticias'],
      ['fr', 'Nouvelles positives'],
      ['pt', 'Notícias positivas'],
      ['ar', 'رسالة إيجابية'],
      ['so', 'War wanaagsan'],
      ['en', 'Positive update'],
    ]) {
      choose('[data-email-field="lang"]', code);
      const preview = find('[data-task-output="family-email-draft"] [data-task-text]').textContent;
      expect(preview, code).toContain(snippet);
      if (code !== 'en') {
        expect(preview, `${code} bilingual English`).toContain('Positive update');
      }
    }

    choose('[data-email-field="lang"]', 'ar');
    await act(async () => { find('[data-task-copy-docs]').click(); });
    expect(written).toHaveLength(1);
    const htmlBlob = written[0][0].items['text/html'];
    const htmlText = await htmlBlob.text();
    expect(htmlText).toContain('lang="ar" dir="rtl"');
    expect(find('[data-task-output="family-email-draft"] [role="status"]').textContent).toContain('Google Docs');
  });

  it('builds a 4-domain 504 & IEP Accommodation Plan and discards temporary state on role switch', () => {
    const { render } = mount();
    click('[data-educator-view="quick-tools"]');
    click('[data-quick-tool-id="accommodations-504"]');
    expect(find('[data-educator-task="accommodations-504"]')).toBeTruthy();
    click('[data-accom-barrier="reading"]');
    click('[data-accom-barrier="multilingual"]');
    write('[data-accom-field="context"]', 'Science passage reading check');
    const plan = find('[data-task-output="504-iep-accommodations"] [data-task-text]').textContent;
    expect(plan).toContain('Presentation accommodations');
    expect(plan).toContain('Response accommodations');
    expect(plan).toContain('Setting accommodations');
    expect(plan).toContain('Timing & scheduling accommodations');
    expect(plan).toContain('AlloPedia 6-language explorer');

    // Role switch must immediately close the staff task panel and discard temporary input.
    render({ isParentMode: true });
    expect(find('[data-educator-task="accommodations-504"]')).toBeNull();
  });

  it('generates a Video / Transcript Quiz + Teacher Answer Key locally without network calls', () => {
    const fetchSpy = vi.fn();
    vi.stubGlobal('fetch', fetchSpy);
    mount();
    click('[data-educator-view="quick-tools"]');
    click('[data-quick-tool-id="transcript-quiz"]');
    click('[data-task-example]');
    const quiz = find('[data-task-output="video-transcript-quiz"] [data-task-text]').textContent;
    expect(quiz).toContain('How Photosynthesis Powers Plants — Quiz');
    expect(quiz).toContain('Student Questions');
    expect(quiz).toContain('Teacher Answer Key');
    expect(quiz).toContain('UDL Support Note');
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('generates a Real-World Hook & 3 Multiple Explanations from topic + student interests', () => {
    mount();
    click('[data-educator-view="quick-tools"]');
    click('[data-quick-tool-id="real-world-hook"]');
    write('[data-hook-field="topic"]', 'Casco Bay Tides');
    write('[data-hook-field="interests"]', 'kayaking and fishing');
    const out = find('[data-task-output="real-world-hook"] [data-task-text]').textContent;
    expect(out).toContain('1. Three-Minute Lesson Hook');
    expect(out).toContain('2. Multiple Explanations (Three Ways In)');
    expect(out).toContain('Everyday Analogy');
    expect(out).toContain('Concrete / Visual Model');
    expect(out).toContain('Plain-Language Step-by-Step');
    expect(out).toContain('kayaking and fishing');
  });

  it('generates a 4-level Fast Rubric Builder table formatted for Google Docs and surfaces via Browse search', async () => {
    const written = [];
    vi.stubGlobal('ClipboardItem', class {
      constructor(items) { this.items = items; }
    });
    vi.stubGlobal('navigator', {
      clipboard: {
        write: vi.fn(async (items) => { written.push(items); }),
        writeText: vi.fn(async () => {}),
      },
    });
    mount();
    // Search in Browse tools surfaces Quick Tool match shortcut
    write('#educator-hub-search', 'fast rubric');
    click('[data-quick-tool-match="fast-rubric"]');
    expect(find('[data-educator-task="fast-rubric"]')).toBeTruthy();
    choose('[data-fast-rubric-type]', 'science');
    choose('[data-fast-rubric-band]', '6–8');
    choose('[data-fast-rubric-scale]', '4');
    write('[data-fast-rubric-topic]', 'Thermal energy transfer');
    click('[data-fast-rubric-generate]');

    const preview = find('[data-task-output="rubric"] [data-task-text]').textContent;
    expect(preview).toContain('Science Explanation Rubric (6–8): Thermal energy transfer');
    expect(preview).toContain('Exemplary');

    await act(async () => { find('[data-task-copy-docs]').click(); });
    expect(written).toHaveLength(1);
    const html = await written[0][0].items['text/html'].text();
    expect(html).toContain('<table');
    expect(html).toContain('Exemplary');
    expect(html).toContain('Thermal energy transfer');
  });

  it('passes axe accessibility checks in Quick Tools view', async () => {
    mount();
    click('[data-educator-view="quick-tools"]');
    const dialog = find('[role="dialog"]');
    const results = await axe.run(dialog, { rules: { 'color-contrast': { enabled: false }, region: { enabled: false } } });
    expect(results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')).toEqual([]);
  });
});
