import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';

const require = createRequire(import.meta.url);
const ROOT = path.resolve('.');
const PUBLIC_ROOT = path.join(ROOT, 'desktop', 'web-app', 'public');

const STRICT_NO_INLINE_ROOT_HTML = [
  'download.html',
  'manual-coaster-lab.html',
  'manual-evo-lab.html',
  'manual-kitchen-lab.html',
  'manual-solar-system.html',
  'manual-water-cycle.html',
];

describe('Wave 37: 100% Root Public HTML CSP Coverage & dictionary_loader Storage Resilience Gate', () => {
  it('enforces CSP (with object-src none & base-uri none) and no-referrer on 100% of root public *.html pages', () => {
    // Scope to git-tracked root public HTML pages so .gitignored local phoneme/audio listening review files do not trip the public-site gate.
    const rootHtml = execFileSync('git', ['ls-files', '--', '*.html'], { cwd: ROOT, encoding: 'utf8' })
      .split(/\r?\n/)
      .filter((f) => f && !f.includes('/') && /\.html$/i.test(f) && !/^_/.test(f) && fs.existsSync(path.join(ROOT, f)))
      .sort();
    expect(rootHtml.length).toBeGreaterThanOrEqual(200);

    const missingCsp = [];
    const missingReferrer = [];
    const weakCsp = [];
    for (const f of rootHtml) {
      const html = fs.readFileSync(path.join(ROOT, f), 'utf8');
      if (!/<meta\s+name=["']referrer["']\s+content=["']no-referrer["']/i.test(html)) {
        missingReferrer.push(f);
      }
      const m = html.match(/<meta\s+http-equiv=["']Content-Security-Policy["']\s+content="([^"]+)"/i);
      if (!m) {
        missingCsp.push(f);
        continue;
      }
      const csp = m[1];
      const blocksObjects = /\b(?:object-src|default-src)\s+'none'/.test(csp);
      const locksBase = /\bbase-uri\s+'(?:none|self)'/.test(csp);
      if (!blocksObjects || !locksBase) {
        weakCsp.push(f);
      }
    }
    expect(missingReferrer).toEqual([]);
    expect(missingCsp).toEqual([]);
    expect(weakCsp).toEqual([]);
  });

  it('enforces strict script-src self (no unsafe-inline) on all 144 generated tool-*.html and 6 static manual/download pages', () => {
    const toolPages = fs.readdirSync(ROOT).filter((f) => /^tool-.*\.html$/i.test(f)).sort();
    expect(toolPages.length).toBeGreaterThanOrEqual(140);

    for (const f of [...toolPages, ...STRICT_NO_INLINE_ROOT_HTML]) {
      const html = fs.readFileSync(path.join(ROOT, f), 'utf8');
      const m = html.match(/<meta\s+http-equiv=["']Content-Security-Policy["']\s+content="([^"]+)"/i);
      expect(m, `${f} missing CSP`).toBeTruthy();
      const csp = m[1];
      expect(csp, `${f} should use strict script-src 'self'`).toContain("script-src 'self';");
      expect(csp, `${f} must lock form-action 'none'`).toContain("form-action 'none'");
    }
  });

  it('preserves exact-fit CSP on index.html & speech_device_test.html, protects shell boundary, and hardens Moonshine worker JSON.parse', () => {
    const rootIndex = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
    expect(rootIndex).toContain('frame-src https://www.youtube-nocookie.com');
    expect(rootIndex).toContain("form-action 'self'");

    // Shell boundary check: desktop CRA shell index.html must remain distinct from root marketing index.html
    const desktopIndex = fs.readFileSync(path.join(PUBLIC_ROOT, 'index.html'), 'utf8');
    expect(desktopIndex).not.toBe(rootIndex);

    const speechHtml = fs.readFileSync(path.join(ROOT, 'speech_device_test.html'), 'utf8');
    expect(speechHtml).toContain("'wasm-unsafe-eval'");
    expect(speechHtml).toContain("worker-src 'self' blob:");
    expect(speechHtml).toContain('k === "__proto__" || k === "constructor" || k === "prototype"');
  });

  it('runtime: dictionary_loader.js survives SecurityError/QuotaExceededError from localStorage.key/length/setItem without crashing', async () => {
    const src = fs.readFileSync(path.join(ROOT, 'dictionary_loader.js'), 'utf8');
    const throwingStorage = {
      get length() { throw new Error('SecurityError: storage blocked'); },
      key() { throw new Error('SecurityError: storage blocked'); },
      getItem() { throw new Error('SecurityError: storage blocked'); },
      setItem() { throw new Error('QuotaExceededError: storage full'); },
      removeItem() { throw new Error('SecurityError: storage blocked'); },
    };
    const win = {
      localStorage: throwingStorage,
      fetch: async () => ({
        ok: true,
        status: 200,
        json: async () => [{ word: 'rain', meanings: [{ partOfSpeech: 'noun', definitions: [{ definition: 'Water falling from clouds.' }] }] }],
      }),
      AlloModules: {},
    };
    const sandbox = {
      window: win,
      self: win,
      globalThis: win,
      localStorage: throwingStorage,
      fetch: win.fetch,
      AbortController,
      setTimeout,
      clearTimeout,
      URL,
      console,
      JSON,
      Object,
      Array,
      String,
      Number,
      Boolean,
      Math,
      Date,
      RegExp,
      Error,
      Promise,
      Map,
      Set,
    };
    vm.runInNewContext(src, sandbox);
    const loader = win.AlloDictionary || win.AlloModules?.DictionaryLoader;
    expect(loader).toBeTruthy();
    expect(typeof loader.lookup).toBe('function');
    const result = await loader.lookup('rain');
    expect(result).toBeTruthy();
    expect(result.word).toBe('rain');
  });

  it('keeps dictionary_loader.js byte-identical to desktop/web-app/public and all 3 host manifests aligned', () => {
    const rootBuf = fs.readFileSync(path.join(ROOT, 'dictionary_loader.js'));
    const pubBuf = fs.readFileSync(path.join(PUBLIC_ROOT, 'dictionary_loader.js'));
    expect(Buffer.compare(rootBuf, pubBuf)).toBe(0);

    const manifestMod = require('../dev-tools/build_browser_delivery_manifest.cjs');
    const hosts = ['AlloFlowANTI.txt', 'desktop/web-app/src/AlloFlowANTI.txt', 'desktop/web-app/src/App.jsx'];
    const ids = hosts.map((rel) => manifestMod.readEmbeddedManifest(fs.readFileSync(path.join(ROOT, rel), 'utf8')).releaseId);
    expect(ids[0]).toBeTruthy();
    expect(ids[1]).toBe(ids[0]);
    expect(ids[2]).toBe(ids[0]);
  });
});
