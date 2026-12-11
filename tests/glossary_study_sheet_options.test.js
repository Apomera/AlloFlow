// The student study sheet (2026-12-10): picture, word and meaning columns, with a Customize panel
// whose choices are remembered. Word-tier labels are for teachers and must not appear on it.
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { React, ReactDOMClient, act } from './helpers/games_live_harness.js';
import { loadAlloModule } from './setup.js';

const require = createRequire(import.meta.url);
const { glossaryMediaProps } = require(process.cwd().replace(/\\/g, '/') + '/tests/helpers/glossary_media_fixture.cjs');
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

beforeAll(() => {
  window.React = React;
  delete window.AlloModules?.GlossaryView;
  new Function(readFileSync('view_glossary_module.js', 'utf8'))();
  loadAlloModule('glossary_helpers_module.js');
  loadAlloModule('phase_k_helpers_module.js');
});
const cleanups = [];
beforeEach(() => localStorage.clear());
afterEach(() => {
  cleanups.splice(0).reverse().forEach(fn => fn());
  vi.restoreAllMocks();
  localStorage.clear();
});

const items = [
  {
    entryId: 'process', term: 'process', def: 'A series of steps or actions.', tier: 'Academic',
    image: 'data:image/png;base64,AAAA', contextSentence: 'This process helps create power.',
    phoneticSpelling: 'PRAH-ses', etymology: 'Latin procedere, to go forward',
    translations: { French: 'processus : Une série d’étapes.' }
  },
  { entryId: 'silicon', term: 'silicon', def: 'A shiny gray material.', tier: 'Domain-Specific', image: 'data:image/png;base64,AAAA', translations: { French: 'silicium : Un matériau gris.' } }
];
const build = (options, extra = {}) => window.AlloModules.GlossaryView.helpers.glossaryBuildStudySheetHtml({ title: 'Words', items, options, ...extra });
const page = (options, extra) => new DOMParser().parseFromString(build(options, extra), 'text/html');
const row = doc => doc.querySelector('table.sheet tbody tr');

describe('study sheet layout', () => {
  it('puts the translated word under the English word and the translated meaning under the English meaning', () => {
    const first = row(page());
    expect([...first.children].map(cell => cell.className)).toEqual(['img-cell', 'word-cell', 'mean-cell']);
    const french = first.querySelector('.word-cell strong[lang="fr"]');
    expect(french.textContent).toBe('processus');
    expect(first.querySelector('.word-cell').textContent.indexOf('process')).toBeLessThan(first.querySelector('.word-cell').textContent.indexOf('processus'));
    expect(first.querySelector('.mean-cell [lang="fr"]').textContent).toBe('Une série d’étapes.');
    expect(first.querySelector('.mean-cell').textContent).not.toContain('processus');
    expect(first.querySelector('.mean-cell').textContent).toContain('This process helps create power.');
  });
  it('has a name line, and no word tiers, export mode or print date', () => {
    const doc = page();
    expect(doc.querySelector('.name-line').textContent).toContain('Name');
    expect(doc.body.textContent).not.toMatch(/Academic|Domain-Specific|Tier|Mode:|Exported:/);
  });
  it('drops the picture column when no word has a picture', () => {
    const doc = page(null, { items: items.map(item => ({ ...item, image: '' })) });
    expect(doc.querySelector('.img-cell')).toBeNull();
  });
});

describe('study sheet options', () => {
  it.each([
    ['pictures', doc => !!doc.querySelector('img')],
    ['translations', doc => !!doc.querySelector('[lang="fr"]')],
    ['sentence', doc => doc.body.textContent.includes('This process helps create power.')],
    ['pronunciation', doc => doc.body.textContent.includes('PRAH-ses')],
  ])('%s is on at first and can be turned off', (key, shown) => {
    expect(shown(page())).toBe(true);
    expect(shown(page({ [key]: false }))).toBe(false);
  });
  it.each([
    ['roots', doc => doc.body.textContent.includes('Latin procedere')],
    ['writing', doc => doc.querySelectorAll('.write').length === 2],
    ['fold', doc => !!doc.querySelector('table.fold') && !!doc.querySelector('.fold-note')],
    ['large', doc => doc.body.classList.contains('large')],
  ])('%s is off at first and can be turned on', (key, shown) => {
    expect(shown(page())).toBe(false);
    expect(shown(page({ [key]: true }))).toBe(true);
  });
  it('never lets a study sheet option put an answer on the self-quiz', () => {
    const quiz = build({ pictures: true, translations: true, sentence: true, roots: true }, { selfCheck: true });
    expect(quiz).not.toContain('A series of steps');
    expect(quiz).not.toContain('processus');
    expect(quiz).not.toContain('data:image');
  });
});

describe('the Customize button', () => {
  function mount() {
    const container = document.createElement('div');
    document.body.append(container);
    const root = ReactDOMClient.createRoot(container);
    const quiet = vi.spyOn(console, 'error').mockImplementation(() => {});
    const props = glossaryMediaProps({
      generatedContent: { id: 'g', type: 'glossary', config: { language: 'English' }, data: items },
      filteredGlossaryData: items.map((item, i) => ({ ...item, _originalIdx: i })), displayLanguages: ['French'], selectedLanguages: ['French'],
    });
    act(() => root.render(React.createElement(window.AlloModules.GlossaryView, props)));
    cleanups.push(() => { act(() => root.unmount()); container.remove(); quiet.mockRestore(); });
    return container;
  }
  const open = host => act(() => host.querySelector('[data-glossary-study-options-toggle]').click());
  it('downloads what is ticked and remembers the choice next time', async () => {
    const blobs = [];
    URL.createObjectURL ||= () => '';
    URL.revokeObjectURL ||= () => {};
    vi.spyOn(URL, 'createObjectURL').mockImplementation(blob => { blobs.push(blob); return 'blob:x'; });
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    const read = async host => {
      act(() => host.querySelector('[data-glossary-download-study]').click());
      return new Promise(done => { const reader = new FileReader(); reader.onload = () => done(reader.result); reader.readAsText(blobs.at(-1)); });
    };
    const host = mount();
    expect(host.querySelector('[data-glossary-study-options]')).toBeNull();
    expect(await read(host)).toContain('processus');
    open(host);
    const box = host.querySelector('[data-study-option="translations"]');
    expect(box.checked).toBe(true);
    act(() => box.click());
    expect(await read(host)).not.toContain('processus');
    cleanups.splice(0).forEach(fn => fn());
    const again = mount();
    open(again);
    expect(again.querySelector('[data-study-option="translations"]').checked).toBe(false);
    expect(await read(again)).not.toContain('processus');
  });
  it('offers only what this glossary can show', () => {
    const host = mount();
    open(host);
    const offered = [...host.querySelectorAll('[data-study-option]')].map(node => node.dataset.studyOption);
    expect(offered).toEqual(expect.arrayContaining(['pictures', 'translations', 'sentence', 'roots', 'writing', 'fold', 'large']));
  });
  it('ignores damaged saved choices', () => {
    localStorage.setItem('allo_glossary_study_sheet', '{not json');
    const host = mount();
    open(host);
    expect(host.querySelector('[data-study-option="pictures"]').checked).toBe(true);
  });
});
