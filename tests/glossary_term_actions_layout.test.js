// 2026-11-29: glossary row layout restored after another session's uncommitted work
// was lost to a reset (recovered from a compiled build). The word's own actions
// (read aloud, Pronounce, download) sit directly under the word, above the picture;
// Pronounce is a visible text label, not a phonetic glyph; the definition carries
// its own read-aloud/download beside the text in view mode, and the separate
// definition toolbar remains only in Edit (and during unrevealed study cards).
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { React, ReactDOMClient, act } from './helpers/games_live_harness.js';
import { loadAlloModule } from './setup.js';

const REPO = process.cwd().replace(/\\/g, '/');
const require = createRequire(import.meta.url);
const { glossaryMediaProps } = require(REPO + '/tests/helpers/glossary_media_fixture.cjs');
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

beforeAll(() => {
  window.React = React;
  delete window.AlloModules?.GlossaryView;
  new Function(readFileSync('view_glossary_module.js', 'utf8'))();
  loadAlloModule('glossary_helpers_module.js');
  loadAlloModule('phase_k_helpers_module.js');
});

const cleanups = [];
afterEach(() => { cleanups.splice(0).reverse().forEach((fn) => fn()); vi.restoreAllMocks(); });

const data = [
  { entryId: 'w0', term: 'photosynthesis', def: 'How plants make food from light.', tier: 'Domain-Specific', image: 'data:image/png;base64,AAAA', imageSource: 'ai-generated' },
  { entryId: 'w1', term: 'chlorophyll', def: 'The green pigment in leaves.', tier: 'Domain-Specific' },
];
function props(extra = {}) {
  return glossaryMediaProps({
    generatedContent: { id: 'g', type: 'glossary', data },
    filteredGlossaryData: data.map((item, i) => ({ ...item, _originalIdx: i })),
    displayLanguages: [], selectedLanguages: [],
    handlePhonicsClick: () => {}, ...extra,
  });
}
function mount(extra) {
  const container = document.createElement('div');
  document.body.append(container);
  const root = ReactDOMClient.createRoot(container);
  const quiet = vi.spyOn(console, 'error').mockImplementation(() => {});
  act(() => root.render(React.createElement(window.AlloModules.GlossaryView, props(extra))));
  cleanups.push(() => { act(() => root.unmount()); container.remove(); quiet.mockRestore(); });
  return container;
}
const row = (c, id) => c.querySelector('tr[data-glossary-entry-key="entry:' + id + '"]');
const follows = (a, b) => !!(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);

describe('glossary term actions', () => {
  it('sit directly under the word, before the picture area', () => {
    const c = mount();
    const r = row(c, 'w0');
    const actions = r.querySelector('[data-glossary-term-actions]');
    expect(actions, 'term actions toolbar').not.toBeNull();
    expect(actions.getAttribute('role')).toBe('toolbar');
    expect(actions.getAttribute('aria-label')).toContain('photosynthesis');
    const img = r.querySelector('img');
    expect(img, 'row image').not.toBeNull();
    expect(follows(actions, img), 'actions come before the image').toBe(true);
    expect(actions.querySelector('[data-help-key="glossary_speak_term"]')).not.toBeNull();
    expect(actions.querySelector('[data-help-key="glossary_download_audio"]')).not.toBeNull();
  });

  it('shows Pronounce as visible text whose accessible name starts with it (no glyph)', () => {
    const c = mount();
    const pronounce = row(c, 'w0').querySelector('[data-help-key="glossary_pronounce_term"]');
    if (!pronounce) {
      // Rendered only when the entry has an English base or a custom pronunciation;
      // the source contract below still pins the label.
      expect(readFileSync('view_glossary_source.jsx', 'utf8')).toContain("{t('glossary.pronounce_term') || 'Pronounce'}</span>");
      return;
    }
    expect(pronounce.textContent).not.toContain('/əˈ/');
    const visible = pronounce.textContent.trim();
    expect(visible.length).toBeGreaterThan(0);
    expect(pronounce.getAttribute('aria-label').startsWith(visible)).toBe(true);
  });
});

describe('definition actions', () => {
  it('appear beside the definition text in view mode, with no second definition toolbar', () => {
    const c = mount();
    const r = row(c, 'w0');
    const inline = r.querySelector('[data-glossary-definition-actions]');
    expect(inline, 'inline definition toolbar').not.toBeNull();
    expect(inline.parentElement.querySelector('[data-glossary-prose]'), 'beside the prose').not.toBeNull();
    const defBars = [...r.querySelectorAll('[role="toolbar"]')].filter((el) => /Definition actions|definition_actions/.test(el.getAttribute('aria-label') || ''));
    expect(defBars).toHaveLength(1);
  });

  it('uses the separate definition toolbar in Edit mode instead', () => {
    const c = mount({ isEditingGlossary: true, canEditGlossary: true });
    const r = row(c, 'w0');
    expect(r.querySelector('[data-glossary-definition-actions]')).toBeNull();
    const defBars = [...r.querySelectorAll('[role="toolbar"]')].filter((el) => /Definition actions|definition_actions/.test(el.getAttribute('aria-label') || ''));
    expect(defBars).toHaveLength(1);
  });
});

describe('word roots summary', () => {
  it('has no decorative scroll emoji in its label', () => {
    const src = readFileSync('view_glossary_source.jsx', 'utf8');
    expect(src).not.toContain('select-none">📜 {t(\'glossary.etymology_label\')');
  });
});
