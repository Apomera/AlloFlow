// About tab redesign (2026-12-08): the UDL principle cards link each named
// tool to its Feature Guide page, Back returns to About with focus on the same
// link, the at-a-glance counts come from the generated catalogs, and every
// string the tab shows is registered (a missing key shows raw in the app).
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { indexOfOrThrow } from './helpers/anchored_slice.js';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import axe from 'axe-core';
import { loadAlloModule } from './setup.js';

const require = createRequire(import.meta.url);
const modulesDir = resolve(process.cwd(), 'desktop/web-app/node_modules');
const strings = JSON.parse(readFileSync('ui_strings.js', 'utf8'));
// Host-like t() over the real registered English strings.
const registeredT = (key) => key.split('.').reduce((node, part) => (node && typeof node === 'object' ? node[part] : undefined), strings);

let React;
let act;
let ReactDOMClient;
let InfoModal;
const mounted = [];
const frame = () => new Promise((done) => setTimeout(done, 40));

beforeAll(() => {
  React = require(resolve(modulesDir, 'react'));
  ReactDOMClient = require(resolve(modulesDir, 'react-dom/client'));
  ({ act } = React);
  global.React = window.React = React;
  global.IS_REACT_ACT_ENVIRONMENT = true;
  for (const icon of ['Sparkles', 'X', 'Layers', 'BookOpen', 'CheckSquare', 'Search', 'ShieldCheck', 'MonitorPlay', 'ArrowLeft', 'ArrowRight', 'Heart', 'RefreshCw', 'MessageCircleQuestion']) {
    if (!window[icon]) window[icon] = () => null;
  }
  loadAlloModule('view_info_modal_module.js');
  InfoModal = window.AlloModules.InfoModal?.InfoModal || window.AlloModules.InfoModal;
});

afterEach(async () => {
  while (mounted.length) {
    const { root, host } = mounted.pop();
    await act(async () => { root.unmount(); });
    host.remove();
  }
  delete window.__alloFocusTrapStack;
  delete window.__alloScrollLockState;
  document.body.style.overflow = '';
});

// The host owns the tab state; this wrapper plays that part.
function mountModal({ isTeacherMode = true, t = registeredT } = {}) {
  function Host() {
    const [tab, setTab] = React.useState('about');
    const noop = () => {};
    return React.createElement(InfoModal, {
      infoModalTab: tab,
      handleSetInfoModalTabToAbout: () => setTab('about'),
      handleSetInfoModalTabToAtlas: () => setTab('atlas'),
      handleSetInfoModalTabToFeatures: () => setTab('features'),
      handleSetInfoModalTabToPrivacy: () => setTab('privacy'),
      handleSetInfoModalTabToOpenSource: () => setTab('opensource'),
      handleSetShowInfoModalToFalse: noop,
      safeRemoveItem: noop,
      setShowInfoModal: noop,
      setShowWizard: noop,
      t,
      isTeacherMode,
    });
  }
  const host = document.createElement('div');
  document.body.appendChild(host);
  const root = ReactDOMClient.createRoot(host);
  act(() => { root.render(React.createElement(Host)); });
  mounted.push({ root, host });
  return host.querySelector('[role="dialog"]');
}

describe('About tab redesign', () => {
  it('renders every registered string, real catalog counts, and the start cards in order', async () => {
    const dialog = mountModal();
    const panel = dialog.querySelector('[data-about-home="true"]');
    expect(panel).toBeTruthy();
    // No raw key leaks: every key the tab asks for is registered.
    expect(panel.textContent).not.toMatch(/\babout\.[a-z0-9_]+/);
    expect(panel.textContent).toContain(strings.about.hero_eyebrow);
    expect(panel.textContent).toContain('AGPL-3.0-or-later');
    // Section headings, in reading order, all at the same level.
    expect(Array.from(panel.querySelectorAll('h4')).map((h) => h.id)).toEqual([
      'about-alloflow-heading', 'about-start-heading', 'about-udl-heading', 'about-approach-heading', 'about-more-heading', 'about-a11y-heading',
    ]);
    // Counts come from the generated Atlas catalog, not hand-typed numbers.
    const src = readFileSync('view_info_modal_source.jsx', 'utf8');
    const at = indexOfOrThrow(src, 'const ATLAS_HUBS = ');
    const hubs = JSON.parse(src.slice(at + 'const ATLAS_HUBS = '.length, indexOfOrThrow(src, ';\nconst ATLAS_STEAM_DIRECT_LINKS', { from: at })));
    const total = (id) => String(hubs.find((hub) => hub.id === id).total);
    expect(panel.querySelector('[data-about-glance="steam"]').textContent).toContain(total('steam'));
    expect(panel.querySelector('[data-about-glance="sel"]').textContent).toContain(total('sel'));
    expect(Array.from(panel.querySelectorAll('[data-about-start]')).map((b) => b.getAttribute('data-about-start')))
      .toEqual(['video', 'atlas', 'features', 'palette', 'privacy']);
    // No em or en dashes in the English the tab shows.
    expect(panel.textContent).not.toMatch(/[–—]/);
    await act(async () => {
      const result = await axe.run(dialog, { rules: { 'color-contrast': { enabled: false }, region: { enabled: false } } });
      expect(result.violations, JSON.stringify(result.violations, null, 2)).toEqual([]);
    });
  });

  it('opens a tool guide from a UDL card, and Back returns to About with focus on that link', async () => {
    const dialog = mountModal();
    const link = dialog.querySelector('[data-about-guide-link="adventure-mode"]');
    expect(link).toBeTruthy();
    expect(link.textContent).toContain('opens its guide');
    await act(async () => { link.click(); });
    await frame();

    const back = dialog.querySelector('#info-modal-panel button');
    expect(dialog.querySelector('#info-tab-features').getAttribute('aria-selected')).toBe('true');
    expect(dialog.querySelector('#info-modal-panel h4').textContent).toBe('Adventure Mode');
    expect(back.textContent).toContain('Back to About');
    expect(document.activeElement).toBe(back);

    await act(async () => { back.click(); });
    await frame();
    expect(dialog.querySelector('#info-tab-about').getAttribute('aria-selected')).toBe('true');
    expect(document.activeElement).toBe(dialog.querySelector('[data-about-guide-link="adventure-mode"]'));
  });

  it('keeps the plain Feature Guide back path for guides opened from the grid', async () => {
    const dialog = mountModal();
    await act(async () => { dialog.querySelector('#info-tab-features').click(); });
    await frame();
    await act(async () => { dialog.querySelector('[data-feature-guide-key="glossary"]').click(); });
    await frame();
    const back = dialog.querySelector('#info-modal-panel button');
    expect(back.textContent).toContain('Back to Feature Guide');
    await act(async () => { back.click(); });
    await frame();
    expect(dialog.querySelector('#info-tab-features').getAttribute('aria-selected')).toBe('true');
    expect(document.activeElement).toBe(dialog.querySelector('[data-feature-guide-key="glossary"]'));
  });

  it('a glance tile opens the Atlas at that hub; a later plain Atlas visit does not jump', async () => {
    const dialog = mountModal();
    await act(async () => { dialog.querySelector('[data-about-glance="sel"]').click(); });
    await frame();
    await frame();
    expect(dialog.querySelector('#info-tab-atlas').getAttribute('aria-selected')).toBe('true');
    const focused = document.activeElement;
    expect(focused.tagName).toBe('SUMMARY');
    expect(focused.closest('details').open).toBe(true);
    expect(focused.closest('details').textContent).toContain('SEL');

    await act(async () => { dialog.querySelector('#info-tab-about').click(); });
    await act(async () => { dialog.querySelector('#info-tab-atlas').click(); });
    await frame();
    await frame();
    expect(document.activeElement.tagName).not.toBe('SUMMARY');

    await act(async () => { dialog.querySelector('#info-tab-about').click(); });
    await act(async () => { dialog.querySelector('[data-about-glance="guides"]').click(); });
    expect(dialog.querySelector('#info-tab-features').getAttribute('aria-selected')).toBe('true');
  });

  it('lists the Lesson Map first in the Feature Guide, with every field registered', async () => {
    const dialog = mountModal();
    await act(async () => { dialog.querySelector('#info-tab-features').click(); });
    const first = dialog.querySelector('[data-feature-guide-key]');
    expect(first.getAttribute('data-feature-guide-key')).toBe('lesson-map');
    expect(first.textContent).toContain(strings.about.fg.lesson_map.desc);
    await act(async () => { first.click(); });
    expect(dialog.querySelector('#info-modal-panel').textContent).toContain(strings.about.fg.lesson_map.tip);
  });

  it('names Gemini Canvas only on Canvas hosts', () => {
    window.__alloBuildStamp = { hash: 'abcdef123456', surface: 'canvas' };
    try {
      // jsdom runs on localhost: the host said "canvas", but this is not a Canvas host.
      const dialog = mountModal();
      const build = dialog.querySelector('[data-about-build]').textContent;
      expect(build).toContain('abcdef1234');
      expect(build).not.toContain('Gemini Canvas');
      expect(build).toContain(strings.about.surface_web);
    } finally {
      delete window.__alloBuildStamp;
    }
  });

  it('links only tools with a guide, and hides teacher-only items from learners', () => {
    const dialog = mountModal({ isTeacherMode: false });
    const linked = Array.from(dialog.querySelectorAll('[data-about-guide-link]')).map((b) => b.getAttribute('data-about-guide-link'));
    expect(linked).toEqual([
      'adventure-mode', 'interview-mode', 'sel-hub',
      'text-adaptation', 'translate', 'immersive-reader', 'read-aloud-voices',
      'concept-sort', 'writing-scaffolds', 'oral-fluency',
    ]);
    const text = dialog.textContent;
    expect(text).toContain('Student Interests:');
    expect(text).toContain('Clear criteria for writing, projects, and other tasks');
    expect(text).not.toContain(strings.about.allobot_tip);
    expect(text).not.toContain(strings.about.reset_wizard);
  });
});

// Round 3 (same day): the Open Source tab leads with the tools people use,
// its summary chips jump to their sections, the 112-library list can be
// filtered, and Feature Guide pages step to the previous / next guide.
describe('Open Source tab and Feature Guide paging', () => {
  async function openTab(dialog, id) {
    await act(async () => { dialog.querySelector('#info-tab-' + id).click(); });
    await frame();
  }

  it('renders registered strings in reading order with no squeezed names', async () => {
    const dialog = mountModal();
    await openTab(dialog, 'opensource');
    const home = dialog.querySelector('[data-oss-home="true"]');
    expect(home.textContent).not.toMatch(/\babout\.[a-z0-9_]+/);
    // Dashes only inside one project's own title, which must match the NOTICES file.
    expect(home.textContent.replace('REGOLITH — The Silence', '')).not.toMatch(/[–—]/);
    // Featured projects come first, then the library list, reading rights, media rules.
    const order = Array.from(home.querySelectorAll('#oss-featured-heading, [data-oss-section="libraries"], #oss-reading-heading, #oss-media-heading'))
      .map((node) => node.id || node.getAttribute('data-oss-section'));
    expect(order).toEqual(['oss-featured-heading', 'libraries', 'oss-reading-heading', 'oss-media-heading']);
    // Featured cards are a real list, each named by a heading.
    const cards = home.querySelectorAll('ul > li[data-oss-featured]');
    expect(cards.length).toBeGreaterThan(10);
    cards.forEach((card) => expect(card.querySelector('h6').textContent.length).toBeGreaterThan(1));
    // Every "Website" link says which project it belongs to.
    const website = home.querySelector('[data-oss-featured="codap"] a');
    expect(website.textContent).toContain('CODAP');
    expect(website.textContent).toContain(strings.common.opens_new_tab);
    await act(async () => {
      const result = await axe.run(dialog, { rules: { 'color-contrast': { enabled: false }, region: { enabled: false } } });
      expect(result.violations, JSON.stringify(result.violations, null, 2)).toEqual([]);
    });
  }, 20000); // axe over the 112-library tab takes ~4 s on this laptop

  it('summary chips jump to their section, and the library filter narrows the list', async () => {
    const dialog = mountModal();
    await openTab(dialog, 'opensource');
    const libs = dialog.querySelector('[data-oss-section="libraries"]');
    expect(libs.open).toBe(false);
    await act(async () => { dialog.querySelector('[data-oss-jump="libs"]').click(); });
    expect(libs.open).toBe(true);
    expect(document.activeElement).toBe(libs.querySelector('summary'));

    await act(async () => { dialog.querySelector('[data-oss-jump="reading"]').click(); });
    expect(dialog.querySelector('[data-oss-section="reading"]').open).toBe(true);

    const input = libs.querySelector('#oss-library-filter');
    const type = async (value) => {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
      await act(async () => { setter.call(input, value); input.dispatchEvent(new window.Event('input', { bubbles: true })); });
    };
    await type('braille');
    const names = Array.from(libs.querySelectorAll('li a')).map((a) => a.textContent);
    expect(names.some((name) => name.startsWith('liblouis'))).toBe(true);
    expect(names.length).toBeLessThan(10);
    expect(libs.querySelector('[role="status"]').textContent).toMatch(new RegExp('Showing ' + names.length + ' of \\d+ libraries'));

    await type('zzzz-no-match');
    expect(libs.textContent).toContain('No libraries match');
    await act(async () => { Array.from(libs.querySelectorAll('button')).find((b) => b.textContent === strings.about.clear_search).click(); });
    expect(input.value).toBe('');
    expect(libs.querySelectorAll('li a').length).toBeGreaterThan(100);
  });

  it('lists lesson tools in the Atlas; an entry opens its guide and Back returns to that entry', async () => {
    const dialog = mountModal();
    await act(async () => { dialog.querySelector('[data-about-glance="steam"]').click(); });
    await frame();
    await frame();
    // The documents hub now carries the lesson tools the Lesson Map makes.
    const entry = dialog.querySelector('[data-atlas-guide="quiz-games"]');
    expect(entry).toBeTruthy();
    expect(entry.textContent).toContain(strings.about.fg.quiz_games.title);
    expect(entry.textContent).toContain(strings.about.atlas_guide_sr);
    expect(dialog.querySelectorAll('[data-atlas-guide]').length).toBeGreaterThanOrEqual(25);

    await act(async () => { entry.click(); });
    await frame();
    expect(dialog.querySelector('#info-tab-features').getAttribute('aria-selected')).toBe('true');
    expect(dialog.querySelector('[data-feature-guide-title="true"]').textContent).toBe(strings.about.fg.quiz_games.title);
    const back = dialog.querySelector('#info-modal-panel button');
    expect(back.textContent).toContain(strings.about.fg_back_atlas);

    await act(async () => { back.click(); });
    await frame();
    await frame();
    expect(dialog.querySelector('#info-tab-atlas').getAttribute('aria-selected')).toBe('true');
    const returned = dialog.querySelector('[data-atlas-guide="quiz-games"]');
    expect(document.activeElement).toBe(returned);
    expect(returned.closest('details').open).toBe(true);
  });

  it('pages to the next and previous guide with focus on the new title', async () => {
    const dialog = mountModal();
    await openTab(dialog, 'features');
    const keys = Array.from(dialog.querySelectorAll('[data-feature-guide-key]')).map((b) => b.getAttribute('data-feature-guide-key'));
    await act(async () => { dialog.querySelector('[data-feature-guide-key="lesson-map"]').click(); });
    await frame();
    expect(dialog.querySelector('[data-feature-step="prev"]')).toBeNull();
    // Steps are a sequence, so they are an ordered list.
    expect(dialog.querySelector('#info-modal-panel ol li')).toBeTruthy();

    await act(async () => { dialog.querySelector('[data-feature-step="next"]').click(); });
    await frame();
    const title = dialog.querySelector('[data-feature-guide-title="true"]');
    expect(document.activeElement).toBe(title);
    const second = keys[1];
    expect(dialog.querySelector('[data-feature-step="prev"]').textContent).toContain(strings.about.fg.lesson_map.title);
    // Back still returns to the grid, with focus on the guide being read.
    await act(async () => { dialog.querySelector('#info-modal-panel button').click(); });
    await frame();
    expect(document.activeElement).toBe(dialog.querySelector('[data-feature-guide-key="' + second + '"]'));
  });
});
