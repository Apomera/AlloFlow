import { describe, expect, it } from 'vitest';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const gate = require('../dev-tools/check_live_sw_integrity.cjs');

function makeSw(html) {
  const buf = Buffer.from(html, 'utf8');
  const sha384 = createHash('sha384').update(buf).digest('hex');
  return `const RELEASE_FILES = {"./index.html":{"sha384":"${sha384}","bytes":${buf.length}}};`;
}

describe('live SW integrity gate (dev-tools/check_live_sw_integrity.cjs)', () => {
  it('passes when live HTML matches sw.js bytes and SHA-384 with zero edge-injected scripts', () => {
    const cleanHtml = '<!doctype html><html><body><div id="root"></div></body></html>';
    const result = gate.verifyLiveOriginHtml({
      htmlBuf: Buffer.from(cleanHtml, 'utf8'),
      swSource: makeSw(cleanHtml),
    });
    expect(result.ok).toBe(true);
    expect(result.errors).toEqual([]);
    expect(result.injectedScripts).toEqual([]);
    expect(result.actualBytes).toBe(Buffer.byteLength(cleanHtml, 'utf8'));
  });

  it('catches Cloudflare Web Analytics beacon.min.js edge injection and byte/SHA-384 drift', () => {
    const cleanHtml = '<!doctype html><html><body><div id="root"></div></body></html>';
    const beacon = '<script type="module" src="https://static.cloudflareinsights.com/beacon.min.js/vce701" data-cf-beacon=\'{"version":"2024.11.0","token":"14cf3d901bb544adb661c8a865e415637","r":1,"spa":2}\' crossorigin="anonymous"></script>';
    const mutatedHtml = cleanHtml.replace('</body>', `${beacon}</body>`);
    const result = gate.verifyLiveOriginHtml({
      htmlBuf: Buffer.from(mutatedHtml, 'utf8'),
      swSource: makeSw(cleanHtml),
    });
    expect(result.ok).toBe(false);
    expect(result.injectedScripts.length).toBe(1);
    expect(result.injectedScripts[0].injector).toContain('Cloudflare Web Analytics');
    expect(result.errors.some((e) => e.includes('Byte length mismatch'))).toBe(true);
    expect(result.errors.some((e) => e.includes('SHA-384 mismatch'))).toBe(true);
  });

  it('fails clearly when sw.js does not declare the requested asset path', () => {
    const result = gate.verifyLiveOriginHtml({
      htmlBuf: Buffer.from('<html></html>', 'utf8'),
      swSource: 'const RELEASE_FILES = {};',
    });
    expect(result.ok).toBe(false);
    expect(result.errors[0]).toContain('Could not parse expected');
  });

  it('matches local app/index.html against local app/sw.js cleanly', () => {
    const localHtml = readFileSync(resolve(process.cwd(), 'app/index.html'));
    const localSw = readFileSync(resolve(process.cwd(), 'app/sw.js'), 'utf8');
    const result = gate.verifyLiveOriginHtml({ htmlBuf: localHtml, swSource: localSw });
    expect(result.ok).toBe(true);
    expect(result.injectedScripts).toEqual([]);
  });

  it('rejects Cache-Control: no-store on shell HTML and positive max-age on sw.js', () => {
    const cleanHtml = '<!doctype html><html><body><div id="root"></div></body></html>';
    const swSource = makeSw(cleanHtml);

    const badHtml = gate.verifyLiveOriginHtml({
      htmlBuf: Buffer.from(cleanHtml, 'utf8'),
      swSource,
      htmlCacheControl: 'no-store',
      swCacheControl: 'no-store, no-cache, must-revalidate, max-age=0',
    });
    expect(badHtml.ok).toBe(false);
    expect(badHtml.errors.some((e) => e.includes('blocks app/sw.js from caching ./index.html'))).toBe(true);

    const badSw = gate.verifyLiveOriginHtml({
      htmlBuf: Buffer.from(cleanHtml, 'utf8'),
      swSource,
      htmlCacheControl: 'no-cache',
      swCacheControl: 'max-age=14400',
    });
    expect(badSw.ok).toBe(false);
    expect(badSw.errors.some((e) => e.includes('stale SW after deploys'))).toBe(true);

    const goodBoth = gate.verifyLiveOriginHtml({
      htmlBuf: Buffer.from(cleanHtml, 'utf8'),
      swSource,
      htmlCacheControl: 'no-cache',
      swCacheControl: 'no-store, no-cache, must-revalidate, max-age=0',
    });
    expect(goodBoth.ok).toBe(true);
  });

  it('keeps _headers and firebase.json cache policies compatible with app/sw.js precaching', () => {
    const headersText = readFileSync(resolve(process.cwd(), '_headers'), 'utf8');
    expect(headersText).toMatch(/\/app\/\r?\n\s+Cache-Control:\s*no-cache\r?\n/);
    expect(headersText).toMatch(/\/app\/index\.html\r?\n\s+Cache-Control:\s*no-cache\r?\n/);
    expect(headersText).toMatch(/\/app\/sw\.js\r?\n\s+Cache-Control:\s*no-store,\s*no-cache,\s*must-revalidate,\s*max-age=0\r?\n/);

    const fb = JSON.parse(readFileSync(resolve(process.cwd(), 'desktop/web-app/firebase.json'), 'utf8'));
    const headerVal = (src) => {
      const block = fb.hosting.headers.find((h) => h.source === src);
      return block?.headers?.find((h) => h.key === 'Cache-Control')?.value || '';
    };
    expect(headerVal('/')).toBe('no-cache');
    expect(headerVal('/index.html')).toBe('no-cache');
    expect(headerVal('/sw.js')).toBe('no-store, no-cache, must-revalidate, max-age=0');
  });
});
