import { describe, it, expect, vi, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import vm from 'node:vm';
import { loadAlloModule } from './setup.js';

const ROOT = process.cwd();
const require = createRequire(import.meta.url);
const MODULES_DIR = resolve(ROOT, 'desktop/web-app/node_modules');

const read = (rel) => readFileSync(resolve(ROOT, rel), 'utf8');
const sha256 = (rel) => createHash('sha256').update(readFileSync(resolve(ROOT, rel))).digest('hex');

const WAVE42_DELIVERABLES = [
  'stem_lab/stem_tool_weathersystems.js',
  'stem_lab/stem_tool_singing.js',
  'live_share_module.js',
  'view_glossary_module.js',
  'story_forge_module.js',
];

const HOST_FILES = [
  'AlloFlowANTI.txt',
  'desktop/web-app/src/AlloFlowANTI.txt',
  'desktop/web-app/src/App.jsx',
];

describe('Wave 42: Fetch Timeout Guards & Live Share Student Join Dialog A11y', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('guards Open-Meteo regional weather fetch in stem_tool_weathersystems.js with AbortController, cleanup, and privacy options', () => {
    const src = read('stem_lab/stem_tool_weathersystems.js');
    const start = src.indexOf('function loadRegionalWeatherField()');
    const end = src.indexOf('function sampleGeographicMapCenter()', start);
    expect(start).toBeGreaterThan(0);
    expect(end).toBeGreaterThan(start);
    const fn = src.slice(start, end);

    expect(fn).toContain('new AbortController()');
    expect(fn).toContain('clearTimeout(tid)');
    expect(fn).toContain("credentials: 'omit'");
    expect(fn).toContain("referrerPolicy: 'no-referrer'");
    expect(fn).toContain('fetchOpts.signal = ac.signal');
    expect(fn).toContain('window.fetch(url, fetchOpts)');
    expect(fn).toContain("error.name === 'AbortError'");
    // Ensure clearReqTimer is called on both fulfillment and rejection paths
    const clearCalls = fn.match(/\bclearReqTimer\(\)/g) || [];
    expect(clearCalls.length).toBeGreaterThanOrEqual(2);
  });

  it('guards createSongPacks getBuffer fetches in stem_tool_singing.js with AbortController timeout and runtime abort', async () => {
    const src = read('stem_lab/stem_tool_singing.js');
    const start = src.indexOf('var mod_song_packs = (function () {');
    const end = src.indexOf('var mod_library = (function () {', start);
    expect(start).toBeGreaterThan(0);
    expect(end).toBeGreaterThan(start);
    const block = src.slice(start, end);

    expect(block).toContain('new AbortController()');
    expect(block).toContain('{ signal: ac.signal }');
    expect(block).toContain('clearTimeout(tid)');

    // Execute the exact mod_song_packs IIFE in a clean VM and verify timeout aborts hanging fetch
    const sandbox = {
      URL,
      AbortController,
      TextDecoder,
      Uint8Array,
      Map,
      Error,
      Number,
      Array,
      Object,
      setTimeout,
      clearTimeout,
      globalThis: {},
    };
    const mod = vm.runInNewContext(`${block}\nmod_song_packs;`, sandbox);
    expect(typeof mod.createSongPacks).toBe('function');

    let observedSignal = null;
    let abortObserved = false;
    const hangingFetch = (_url, opts) => new Promise((_resolve, reject) => {
      observedSignal = opts && opts.signal;
      if (observedSignal) {
        observedSignal.addEventListener('abort', () => {
          abortObserved = true;
          const err = new Error('Aborted');
          err.name = 'AbortError';
          reject(err);
        }, { once: true });
      }
    });

    const lib = mod.createSongPacks({
      baseUrl: 'https://example.test/song_library/',
      fetchFn: hangingFetch,
      verify: false,
      retries: 0,
      timeoutMs: 25,
    });

    await expect(lib.load()).rejects.toMatchObject({ name: 'AbortError' });
    expect(observedSignal).toBeTruthy();
    expect(abortObserved).toBe(true);
    expect(observedSignal.aborted).toBe(true);
  });

  it('guards glossary offline symbol shard fetches in source and compiled view_glossary_module.js with AbortController + finally cleanup', () => {
    for (const rel of ['glossary_image_controls_source.jsx', 'view_glossary_module.js']) {
      const src = read(rel);
      const idx = src.indexOf('const fetchShards = async bank');
      expect(idx, `${rel} missing fetchShards`).toBeGreaterThan(-1);
      const snippet = src.slice(idx, idx + 850);
      expect(snippet, `${rel} missing AbortController`).toContain('new AbortController()');
      expect(snippet, `${rel} missing signal pass-through`).toMatch(/fetch\(sh\.url,\s*\{\s*signal:\s*ac\.signal\s*\}\)/);
      expect(snippet, `${rel} missing finally clearTimeout`).toContain('clearTimeout(tid)');
    }
  });

  it('guards narration audio fetch in story_forge_source.jsx and compiled story_forge_module.js with AbortController + finally cleanup', () => {
    for (const rel of ['story_forge_source.jsx', 'story_forge_module.js']) {
      const src = read(rel);
      const idx = src.indexOf('const encodeStoryAudio = async');
      expect(idx, `${rel} missing encodeStoryAudio`).toBeGreaterThan(-1);
      // 674ad195a5 grew the data:/embedded branches; slice to the end of encodeStoryAudio itself.
      const end = src.indexOf('\n  };', idx);
      expect(end, `${rel} missing encodeStoryAudio end`).toBeGreaterThan(idx);
      const snippet = src.slice(idx, end);
      expect(snippet, `${rel} missing AbortController`).toContain('new AbortController()');
      expect(snippet, `${rel} missing signal pass-through`).toContain('fetch(raw, { signal: ac.signal })');
      expect(snippet, `${rel} missing finally clearTimeout`).toContain('clearTimeout(tid)');
    }
  });

  it('renders LiveShareStudentJoin with modal dialog ARIA semantics and Escape-to-cancel behavior', () => {
    const React = require(resolve(MODULES_DIR, 'react'));
    const ReactDOMClient = require(resolve(MODULES_DIR, 'react-dom/client'));
    const { act } = require(resolve(MODULES_DIR, 'react-dom/test-utils'));
    global.React = window.React = React;
    global.IS_REACT_ACT_ENVIRONMENT = true;
    loadAlloModule('live_share_module.js');
    const LS = window.AlloModules?.LiveShareView;
    expect(LS && typeof LS.LiveShareStudentJoin).toBe('function');

    const onExit = vi.fn();
    const host = document.createElement('div');
    document.body.appendChild(host);
    const root = ReactDOMClient.createRoot(host);

    try {
      act(() => {
        root.render(
          React.createElement(LS.LiveShareStudentJoin, {
            params: { code: 'K7M4P', secret: 'AbCdEfGhIjKlMnOpQrSt1234', matchmakerUrl: 'wss://example.test/ws', pinRequired: false, allowFirstNames: false },
            onExit,
            onResource: () => {},
            t: (_k, fb) => fb,
          })
        );
      });

      const dialog = host.querySelector('[data-live-share-student-join]');
      expect(dialog).toBeTruthy();
      expect(dialog.getAttribute('role')).toBe('dialog');
      expect(dialog.getAttribute('aria-modal')).toBe('true');

      const labelledBy = dialog.getAttribute('aria-labelledby');
      expect(labelledBy).toBe('live-share-student-join-title');
      const heading = host.querySelector(`#${labelledBy}`);
      expect(heading && heading.tagName).toBe('H2');
      expect(heading.textContent.trim().length).toBeGreaterThan(0);

      const describedBy = dialog.getAttribute('aria-describedby');
      expect(describedBy).toBe('live-share-student-join-desc');
      const desc = host.querySelector(`#${describedBy}`);
      expect(desc && desc.tagName).toBe('P');
      expect(desc.textContent.trim().length).toBeGreaterThan(0);

      // Ctrl+Escape and IME composition Escape must NOT exit
      act(() => {
        window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', ctrlKey: true, bubbles: true, cancelable: true }));
      });
      expect(onExit).not.toHaveBeenCalled();

      act(() => {
        const imeEvt = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true });
        Object.defineProperty(imeEvt, 'isComposing', { value: true });
        window.dispatchEvent(imeEvt);
      });
      expect(onExit).not.toHaveBeenCalled();

      // Plain Escape dismisses the student join dialog cleanly
      act(() => {
        window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
      });
      expect(onExit).toHaveBeenCalledTimes(1);
    } finally {
      try { act(() => root.unmount()); } catch (_) {}
      host.remove();
    }
  });

  it('keeps all 5 Wave 42 deliverables byte-exact across root and desktop/web-app/public mirrors', () => {
    for (const rel of WAVE42_DELIVERABLES) {
      expect(sha256(rel), `Mirror drift for ${rel}`).toBe(sha256(`desktop/web-app/public/${rel}`));
    }
  });

  it('keeps all 8-hex ?v= CDN pins fresh and all 3 host browser delivery manifests identical', () => {
    const manifestMod = require('../dev-tools/build_browser_delivery_manifest.cjs');
    const pinRegex = /([A-Za-z0-9_./-]+\.(?:js|css|html|json))\?v=([0-9a-f]{8})\b/g;

    const manifests = [];
    for (const hostRel of HOST_FILES) {
      const hostSrc = read(hostRel);
      const embedded = manifestMod.readEmbeddedManifest(hostSrc);
      expect(embedded && embedded.releaseId, `${hostRel} missing embedded browser delivery manifest`).toBeTruthy();
      manifests.push(embedded);

      const stalePins = [];
      let pm;
      pinRegex.lastIndex = 0;
      while ((pm = pinRegex.exec(hostSrc)) !== null) {
        const assetRel = pm[1].replace(/^\/+/, '');
        const pin = pm[2];
        if (embedded.assets && embedded.assets[assetRel]) {
          const actual8 = sha256(assetRel).slice(0, 8);
          if (actual8 !== pin) {
            stalePins.push(`${hostRel}: ${assetRel}?v=${pin} != ${actual8}`);
          }
        }
      }
      expect(stalePins, `Stale ?v= pins in ${hostRel}`).toEqual([]);
    }

    expect(manifests[1].releaseId).toBe(manifests[0].releaseId);
    expect(manifests[2].releaseId).toBe(manifests[0].releaseId);
  });
});
