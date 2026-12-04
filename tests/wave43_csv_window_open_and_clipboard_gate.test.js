import { describe, it, expect, vi, afterEach } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import vm from 'node:vm';

const ROOT = process.cwd();
const require = createRequire(import.meta.url);
const read = (rel) => readFileSync(resolve(ROOT, rel), 'utf8');
const sha256 = (rel) => createHash('sha256').update(readFileSync(resolve(ROOT, rel))).digest('hex');

const WAVE43_FILES = [
  'stem_lab/stem_tool_aquaculture.js',
  'stem_lab/stem_tool_astronomy.js',
  'stem_lab/stem_tool_citylab.js',
  'stem_lab/stem_tool_datalab.js',
  'stem_lab/stem_tool_dataplot.js',
  'stem_lab/stem_tool_ecosystem.js',
  'stem_lab/stem_tool_geometryworld.js',
  'stem_lab/stem_tool_lawnavigator.js',
  'stem_lab/stem_tool_renewables.js',
  'stem_lab/stem_tool_solarsystem.js',
  'stem_lab/stem_tool_typingpractice.js',
  'stem_lab/stem_tool_wave.js',
  'stem_lab/stem_tool_weathersystems.js',
];

const HOST_FILES = [
  'AlloFlowANTI.txt',
  'desktop/web-app/src/AlloFlowANTI.txt',
  'desktop/web-app/src/App.jsx',
];

describe('Wave 43: STEM CSV Formula-Injection, window.open Privacy & Astronomy Clipboard Fallback', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('has zero unguarded CSV .replace(/"/g, \'""\') encoders across all stem_lab/ and sel_hub/ tools', () => {
    const violations = [];
    for (const dir of ['stem_lab', 'sel_hub']) {
      for (const f of readdirSync(resolve(ROOT, dir)).sort()) {
        if (!f.endsWith('.js')) continue;
        const rel = `${dir}/${f}`;
        const src = read(rel);
        if (!/text\/csv|\.csv\b/i.test(src)) continue;
        const lines = src.split(/\r?\n/);
        for (let i = 0; i < lines.length; i++) {
          if (/\.replace\(\s*\/"\/g\s*,\s*['"]""['"]\s*\)/.test(lines[i])) {
            const ctx = lines.slice(Math.max(0, i - 10), Math.min(lines.length, i + 6)).join('\n');
            const hasGuard = /\[[^\]]*=[+\-@\\]|\[[^\]]*\\?\+[^\]]*=|formula|['"]'['"]\s*\+/i.test(ctx);
            if (!hasGuard) {
              violations.push(`${rel}:${i + 1}`);
            }
          }
        }
      }
    }
    expect(violations).toEqual([]);
  });

  it('neutralizes spreadsheet formula injection in rnCsvCell and aqCsvCell while preserving numbers and normal strings', () => {
    const rnSrc = read('stem_lab/stem_tool_renewables.js');
    const rnMatch = rnSrc.match(/function rnCsvCell\(v\)\{[^\n]+\}/);
    expect(rnMatch, 'rnCsvCell definition missing').toBeTruthy();
    const rnCsvCell = vm.runInNewContext(`(${rnMatch[0]})`, { Number, String, isFinite });

    const aqSrc = read('stem_lab/stem_tool_aquaculture.js');
    const aqStart = aqSrc.indexOf('function aqCsvCell(value)');
    const aqEnd = aqSrc.indexOf('function aqEcosystemTimelineCsv', aqStart);
    expect(aqStart).toBeGreaterThan(-1);
    const aqCsvCell = vm.runInNewContext(`(${aqSrc.slice(aqStart, aqEnd).trim()})`, { Number, String, isFinite });

    // Dangerous spreadsheet payloads MUST be prefixed with a leading single quote inside CSV quotes
    const payloads = [
      '=SUM(A1:A2)',
      "+cmd|'/C calc'!A0",
      '-2+3+cmd|/C calc!A0',
      '@SUM(1,2)',
      '|id',
      '  =HYPERLINK("https://evil.test")',
      '\t=1+1',
      '\r=1+1',
    ];
    for (const p of payloads) {
      expect(rnCsvCell(p).startsWith('"\''), `rnCsvCell failed to neutralize ${JSON.stringify(p)}`).toBe(true);
      expect(aqCsvCell(p).startsWith('"\''), `aqCsvCell failed to neutralize ${JSON.stringify(p)}`).toBe(true);
    }

    // Raw numbers and plain signed numeric strings stay unprefixed
    expect(rnCsvCell(-12.5)).toBe('-12.5');
    expect(rnCsvCell(0)).toBe('0');
    expect(rnCsvCell('-12.5')).toBe('"-12.5"');
    expect(rnCsvCell('+3.14')).toBe('"+3.14"');
    expect(aqCsvCell(-12.5)).toBe('"-12.5"');
    expect(aqCsvCell('-12.5')).toBe('"-12.5"');

    // Normal text and JSON payloads stay untouched (with RFC 4180 quote escaping)
    expect(rnCsvCell('Hello, "world"')).toBe('"Hello, ""world"""');
    expect(rnCsvCell('{"wind":12}')).toBe('"{""wind"":12}"');
    expect(rnCsvCell(null)).toBe('');
  });

  it('falls back to textarea + document.execCommand("copy") in stem_tool_astronomy.js copyPlainText when clipboard.writeText rejects', async () => {
    const astroSrc = read('stem_lab/stem_tool_astronomy.js');
    const start = astroSrc.indexOf('function copyPlainText(text)');
    const end = astroSrc.indexOf('if (window.__alloAstroPure) Object.assign(window.__alloAstroPure, { HIP_TO_PATTERN', start);
    expect(start).toBeGreaterThan(0);
    expect(end).toBeGreaterThan(start);
    const fnSrc = astroSrc.slice(start, end).trim();

    let appendedNode = null;
    let removedNode = false;
    let copiedValue = '';
    const fakeDoc = {
      createElement: () => {
        const el = {
          value: '',
          style: { cssText: '' },
          setAttribute: () => {},
          select: () => { copiedValue = el.value; },
          remove: () => { removedNode = true; },
        };
        return el;
      },
      body: {
        appendChild: (el) => { appendedNode = el; },
      },
      execCommand: vi.fn(() => true),
    };

    const sandbox = {
      window: {},
      navigator: {
        clipboard: {
          writeText: vi.fn(() => Promise.reject(new Error('NotAllowedError'))),
        },
      },
      document: fakeDoc,
      Promise,
      Error,
    };

    const copyPlainText = vm.runInNewContext(`(${fnSrc})`, sandbox);
    await expect(copyPlainText('Tonight sky plan: Jupiter at 45 deg')).resolves.toBeUndefined();
    expect(sandbox.navigator.clipboard.writeText).toHaveBeenCalledTimes(1);
    expect(fakeDoc.execCommand).toHaveBeenCalledWith('copy');
    expect(appendedNode).toBeTruthy();
    expect(copiedValue).toBe('Tonight sky plan: Jupiter at 45 deg');
    expect(removedNode).toBe(true);

    // Also verify window.alloCopyText returning false falls back cleanly
    removedNode = false;
    fakeDoc.execCommand.mockClear();
    sandbox.window.alloCopyText = vi.fn(() => Promise.resolve(false));
    await expect(copyPlainText('Fallback after false')).resolves.toBeUndefined();
    expect(sandbox.window.alloCopyText).toHaveBeenCalledWith('Fallback after false');
    expect(fakeDoc.execCommand).toHaveBeenCalledWith('copy');
    expect(removedNode).toBe(true);
  });

  it('upgrades external window.open calls in stem_tool_datalab.js and stem_tool_lawnavigator.js to noopener,noreferrer and leaves zero noopener-only window.open calls across STEM/SEL', () => {
    expect(read('stem_lab/stem_tool_datalab.js')).toContain("window.open(url, '_blank', 'noopener,noreferrer')");
    expect(read('stem_lab/stem_tool_lawnavigator.js')).toContain("window.open(m.sourceUrl, '_blank', 'noopener,noreferrer')");

    const noopenerOnly = [];
    for (const dir of ['stem_lab', 'sel_hub']) {
      for (const f of readdirSync(resolve(ROOT, dir)).sort()) {
        if (!f.endsWith('.js')) continue;
        const rel = `${dir}/${f}`;
        const lines = read(rel).split(/\r?\n/);
        lines.forEach((l, i) => {
          if (/\bwindow\.open\s*\(/.test(l) && /['"][^'"]*noopener[^'"]*['"]/.test(l) && !/noreferrer/.test(l)) {
            noopenerOnly.push(`${rel}:${i + 1}`);
          }
        });
      }
    }
    expect(noopenerOnly).toEqual([]);
  });

  it('keeps all 13 Wave 43 STEM files byte-exact in desktop/web-app/public and all 3 host browser delivery manifests aligned', () => {
    for (const rel of WAVE43_FILES) {
      expect(sha256(rel), `Mirror drift: ${rel}`).toBe(sha256(`desktop/web-app/public/${rel}`));
    }

    const manifestMod = require('../dev-tools/build_browser_delivery_manifest.cjs');
    const pinRegex = /([A-Za-z0-9_./-]+\.(?:js|css|html|json))\?v=([0-9a-f]{8})\b/g;
    const releaseIds = [];
    for (const hostRel of HOST_FILES) {
      const hostSrc = read(hostRel);
      const embedded = manifestMod.readEmbeddedManifest(hostSrc);
      expect(embedded && embedded.releaseId, `${hostRel} missing embedded manifest`).toBeTruthy();
      releaseIds.push(embedded.releaseId);

      const stalePins = [];
      let pm;
      pinRegex.lastIndex = 0;
      while ((pm = pinRegex.exec(hostSrc)) !== null) {
        const assetRel = pm[1].replace(/^\/+/, '');
        if (embedded.assets && embedded.assets[assetRel]) {
          const actual8 = sha256(assetRel).slice(0, 8);
          if (actual8 !== pm[2]) stalePins.push(`${hostRel}: ${assetRel}?v=${pm[2]} != ${actual8}`);
        }
      }
      expect(stalePins).toEqual([]);
    }
    expect(releaseIds[1]).toBe(releaseIds[0]);
    expect(releaseIds[2]).toBe(releaseIds[0]);
  });
});
