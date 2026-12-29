import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { React, baseProps, renderStudio, setupSymbolStudio } from './helpers/symbol_studio_harness.js';
import { presentCopies } from './helpers/build_mirrors.js';

const require = createRequire(import.meta.url);
const { createRoot } = require(resolve(process.cwd(), 'desktop/web-app/node_modules/react-dom/client'));
const act = React.act;

let Studio;
let api;
let root;
let host;

const SAFE_SVG = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><circle cx="5" cy="5" r="4"/></svg>');

beforeAll(() => {
  Studio = setupSymbolStudio().SymbolStudio;
  api = window.AlloModules.SymbolStudioInternals;
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
});

afterEach(() => {
  if (root) act(() => root.unmount());
  root = null;
  host?.remove();
  host = null;
  vi.restoreAllMocks();
  localStorage.clear();
  delete window.AlloModules.SymbolBank;
  const main = document.getElementById('main-content');
  if (main) {
    main.className = '';
    main.removeAttribute('data-reading-theme');
  }
  document.documentElement.removeAttribute('data-reading-theme');
  document.body.removeAttribute('data-reading-theme');
});

function seedProfile() {
  localStorage.setItem('alloStudentProfiles', JSON.stringify([{ id: 'p1', name: 'Alex', codename: 'Calm Otter' }]));
  localStorage.setItem('alloActiveProfileId', JSON.stringify('p1'));
}

function control(ariaLabel) {
  const el = [...host.querySelectorAll('[aria-label]')].find((node) => node.getAttribute('aria-label') === ariaLabel);
  expect(el, `Missing control with aria-label="${ariaLabel}"`).toBeTruthy();
  return el;
}

async function click(ariaLabel) {
  await act(async () => {
    control(ariaLabel).click();
  });
}

async function typeInto(ariaLabel, value) {
  const el = control(ariaLabel);
  await act(async () => {
    const proto = el.tagName === 'TEXTAREA' ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype;
    Object.getOwnPropertyDescriptor(proto, 'value').set.call(el, value);
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
  });
}

async function mountStudio(tab = 'board', extraProps = {}) {
  seedProfile();
  host = document.createElement('div');
  document.body.appendChild(host);
  root = createRoot(host);
  await act(async () => {
    root.render(React.createElement(Studio, baseProps({
      initialTab: tab,
      draftStorage: { read: async () => null, write: async () => {}, remove: async () => {} },
      onCallTTS: null,
      ...extraProps,
    })));
  });
}

describe('Symbol Studio Phase 1 — Reading-theme parity & IndexedDB media store', () => {
  it('mirrors host reading themes (e.g. sepia) onto .ss-modal-root', () => {
    const main = document.getElementById('main-content') || document.body;
    main.setAttribute('data-reading-theme', 'sepia');
    const html = renderStudio({ tab: 'board' });
    expect(html).toContain('data-reading-theme="sepia"');
  });

  it('offloads large data URIs to ss-media:// pointers and hydrates them back cleanly', async () => {
    const store = api.createSymbolMediaStore({ indexedDB: null });
    const bigImg = 'data:image/png;base64,' + 'A'.repeat(200);
    const payload = { id: 'b1', words: [{ id: 'w1', label: 'water', image: bigImg }] };

    const { value: slim, offloadedCount } = await store.offloadValue(payload, 100);
    expect(offloadedCount).toBe(0); // memory cache still populated when idb is null
    expect(slim.words[0].image).toMatch(/^ss-media:\/\/m-/);

    const hydrated = await store.hydrateValue(slim);
    expect(hydrated.words[0].image).toBe(bigImg);
  });

  it('keeps all desktop mirrors byte-identical to root symbol_studio_module.js', () => {
    const rootSrc = readFileSync(resolve(process.cwd(), 'symbol_studio_module.js'), 'utf8');
    const copies = presentCopies([
      'desktop/web-app/public/symbol_studio_module.js',
      'desktop/web-app/build/symbol_studio_module.js',
      'desktop/app-build/symbol_studio_module.js',
    ]);
    expect(copies.length).toBeGreaterThan(0);
    for (const mirrorPath of copies) {
      expect(readFileSync(mirrorPath, 'utf8')).toBe(rootSrc);
    }
  });
});

describe('Symbol Studio Phase 2 — 4-Pillar navigation, offline-first symbols & manual authoring', () => {
  it('keeps the four workspace groups and all nine tools in the compact selector', async () => {
    await mountStudio('symbols');
    const nav = control('All tools');
    expect([...nav.querySelectorAll('optgroup')].map(group => group.label)).toEqual(['Create', 'Library', 'Practice', 'Progress']);
    expect([...nav.options].map(item => item.value).sort()).toEqual(['board','books','garden','quest','quickboards','saved','schedule','search','stories','symbols']);
    for (const id of ['board','garden']) {
      await act(async()=>{nav.value=id;nav.dispatchEvent(new Event('change',{bubbles:true}));});
      expect(host.querySelector('#ss-tab-'+id).getAttribute('aria-selected')).toBe('true');
    }
  }, 15000);

  it('builds a board completely offline using manual "+ Add Cell", offline SymbolBank resolution, and Cell Inspector', async () => {
    window.AlloModules.SymbolBank = {
      lookupAsync: async (word) => (word.toLowerCase() === 'water'
        ? { word: 'water', label: 'water', set: 'mulberry', dataUri: SAFE_SVG }
        : null),
    };
    await mountStudio('board', { onCallImagen: null, onCallGemini: null });

    await typeInto('New board cell word', 'water');
    await click('Add cell to board');

    // Offline SymbolBank auto-resolved the cell image + CC BY-SA credit without AI!
    const img = host.querySelector('#ss-pb img[alt="water"]');
    expect(img).toBeTruthy();
    expect(img.getAttribute('src')).toMatch(/^data:image\/svg\+xml/);
    expect(host.querySelector('#ss-pb [data-board-picture-credits]')?.textContent).toContain('Mulberry');

    // Open inline Cell Inspector and edit display label + alternate spoken text
    await click('Edit cell water');
    expect(host.querySelector('.ss-cell-inspector')).toBeTruthy();
    await typeInto('Cell display label', 'H2O');
    await typeInto('Cell alternate spoken text', 'water please');
    expect(host.textContent).toContain('H2O');

    // Close inspector
    await click('Close cell editor');
    expect(host.querySelector('.ss-cell-inspector')).toBeNull();
  });

  it('generates visual sequences offline using SymbolBank without requiring onCallImagen', async () => {
    window.AlloModules.SymbolBank = {
      lookupAsync: async (word) => ({ word, label: word, set: 'mulberry', dataUri: SAFE_SVG }),
    };
    await mountStudio('schedule', { onCallImagen: null, onCallGemini: null });

    await typeInto('Sequence steps, one per line', 'wash hands\neat snack');
    const genBtn = control('Generate visual sequence');
    expect(genBtn.disabled).toBe(false);

    await click('Generate visual sequence');
    const imgs = [...host.querySelectorAll('#ss-ps img')];
    expect(imgs).toHaveLength(2);
    expect(imgs[0].getAttribute('alt')).toBe('wash hands');
    expect(imgs[1].getAttribute('alt')).toBe('eat snack');
  });

  it('creates, adds, reorders, and edits a Social Story manually without AI', async () => {
    await mountStudio('stories', { onCallImagen: null, onCallGemini: null });

    await click('Start a blank social story manually');
    expect(host.textContent).toContain('Page 1 of 1');
    expect(control('Story page text').value).toBe('');
    await typeInto('Story page text','Today we can visit the park.');
    await click('Save story page text');
    await click('Add story page');
    expect(host.textContent).toContain('Page 2 of 2');
    expect(control('Story page text').value).toBe('');
    await typeInto('Story page text','I like to swing.');
    await click('Save story page text');
    await click('Move story page 2 earlier');
    expect(host.textContent).toContain('Page 1 of 2');
    expect(host.querySelector('.ss-story-page p').textContent).toBe('I like to swing.');
  });

  it('collapses Communication Builder, saves/loads Quick Boards, and exposes HTML export for all modes', async () => {
    await mountStudio('quickboards', { onCallImagen: null, onCallGemini: null });

    expect(control('Expand Communication Builder').getAttribute('aria-expanded')).toBe('false');
    await click('Expand Communication Builder');
    await click('Collapse Communication Builder');
    expect(control('Expand Communication Builder').getAttribute('aria-expanded')).toBe('false');

    // Switch to Choice Board and verify HTML export button is available (previously only First-Then!)
    await click('Choice Board Quick Board mode');
    expect(control('Export choice Quick Board as accessible HTML')).toBeTruthy();

    // Save Quick Board and verify it appears in Saved list
    await typeInto('Name for saved Quick Board', 'Recess Choices');
    await click('Save Quick Board');
    expect(control('Toggle saved Quick Boards').textContent).toContain('Saved (1)');
  });

  it('surfaces rescued AAC Usage Analytics directly inside Word Garden when sessions exist', async () => {
    seedProfile();
    localStorage.setItem('alloSymbolGallery__p1', JSON.stringify([
      { id: 'g1', label: 'more', category: 'other', image: SAFE_SVG },
    ]));
    localStorage.setItem('alloAACUsage__p1', JSON.stringify({
      p1: {
        sessions: [{
          date: new Date().toISOString(),
          boardTitle: 'Core',
          entries: [{ label: 'more' }, { label: 'more' }],
        }],
      },
    }));
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);
    await act(async () => {
      root.render(React.createElement(Studio, baseProps({
        initialTab: 'garden',
        draftStorage: { read: async () => null, write: async () => {}, remove: async () => {} },
      })));
    });
    expect(host.textContent).toContain('Saved AAC sessions:');
    expect(host.textContent).toContain('Top words:');
    expect(control('Toggle AAC Usage Analytics details')).toBeTruthy();
  });
});
