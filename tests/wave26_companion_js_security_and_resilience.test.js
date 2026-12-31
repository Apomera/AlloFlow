import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import zlib from 'node:zlib';

const ROOT = process.cwd();
const PUBLIC_DIR = path.join(ROOT, 'desktop', 'web-app', 'public');

function getCompanionJsFiles() {
  const dirs = [
    'allo_sheet',
    'life_skills_outing',
    'stem_lab/kitchen_studio',
    'whiteboard',
    'it_coach',
    'text_inquiry',
    'zoom_gallery',
    'data_lab',
    'access_lens',
  ];
  const files = [];
  for (const d of dirs) {
    const full = path.join(ROOT, d);
    if (!fs.existsSync(full)) continue;
    for (const name of fs.readdirSync(full)) {
      if (!/\.js$/i.test(name) || /\.min\.js$/i.test(name)) continue;
      const p = path.join(full, name);
      if (fs.statSync(p).isFile()) files.push(path.join(d, name).replace(/\\/g, '/'));
    }
  }
  for (const name of fs.readdirSync(ROOT)) {
    if (/^packets[-_].*\.js$/i.test(name) && !/_source\.js$/i.test(name) && fs.existsSync(path.join(PUBLIC_DIR, name))) {
      files.push(name);
    }
  }
  return files;
}

function isInsideTry(lines, i) {
  if (/\btry\s*\{/.test(lines[i])) return true;
  let depth = 0;
  for (let j = i - 1; j >= Math.max(0, i - 60); j--) {
    const l = lines[j];
    for (let k = l.length - 1; k >= 0; k--) {
      if (l[k] === '}') depth++;
      else if (l[k] === '{') {
        if (depth === 0) {
          if (/\btry\s*$/.test(l.slice(0, k))) return true;
        } else {
          depth--;
        }
      }
    }
  }
  return false;
}

describe('Wave 26: Standalone companion JS security, deflate bounds & clipboard resilience gates', () => {
  it('strips __proto__/constructor/prototype in allo_sheet_adapter.js parseAgentPlan (direct & sliced JSON)', () => {
    const src = fs.readFileSync(path.join(ROOT, 'allo_sheet/allo_sheet_adapter.js'), 'utf8');
    const sandbox = { window: {}, globalThis: {}, console, Math, Date, Object, Array, String, Number, Boolean, RegExp, JSON, Error };
    sandbox.self = sandbox.window;
    sandbox.window.AlloModules = {};
    vm.runInNewContext(src, sandbox);
    const api = sandbox.window.AlloModules.AlloSheetAdapter || sandbox.window.AlloSheetAdapter;
    expect(api && typeof api.parseAgentPlan === 'function').toBe(true);

    const poisonedDirect = '{"__proto__":{"w26AsPolluted":true},"constructor":{"prototype":{"w26AsPolluted2":true}},"summary":"Clean review","edits":[]}';
    const plan1 = api.parseAgentPlan(poisonedDirect, { records: [{ id: 'r1', score: 80 }], columns: ['score'] });
    expect(plan1.summary).toBe('Clean review');
    expect(({}).w26AsPolluted).toBeUndefined();
    expect(({}).w26AsPolluted2).toBeUndefined();

    const poisonedSliced = 'Here is the plan:\n' + poisonedDirect + '\nDone.';
    const plan2 = api.parseAgentPlan(poisonedSliced, { records: [{ id: 'r1', score: 80 }], columns: ['score'] });
    expect(plan2.summary).toBe('Clean review');
    expect(({}).w26AsPolluted).toBeUndefined();
    expect(({}).w26AsPolluted2).toBeUndefined();
  });

  it('aborts oversized ZIP deflate bombs and survives malformed UTF-8 in packets-qr.js', async () => {
    const src = fs.readFileSync(path.join(ROOT, 'packets-qr.js'), 'utf8');
    const startIdx = src.indexOf('function decodeUtf8(bytes)');
    const endIdx = src.indexOf('function unpackZipUniversal(bytes)');
    expect(startIdx).toBeGreaterThan(-1);
    expect(endIdx).toBeGreaterThan(startIdx);

    const concatHelper = `
      function concatUint8(list) {
        var len = 0;
        for (var i = 0; i < list.length; i++) len += list[i].length;
        var out = new Uint8Array(len);
        var off = 0;
        for (var j = 0; j < list.length; j++) { out.set(list[j], off); off += list[j].length; }
        return out;
      }
    `;
    const api = vm.runInNewContext(
      `var root = { DecompressionStream: typeof DecompressionStream === 'function' ? DecompressionStream : undefined };
       ${concatHelper}
       ${src.slice(startIdx, endIdx)}
       ({ decodeUtf8: decodeUtf8, inflateRaw: inflateRaw });`,
      { DecompressionStream, Uint8Array, Promise, Error, escape, decodeURIComponent }
    );

    // Malformed UTF-8 fallback when TextDecoder is unavailable must not throw URIError
    expect(() => api.decodeUtf8(new Uint8Array([0xff, 0xfe, 0x80]))).not.toThrow();

    // Legitimate deflated payload succeeds
    const okBytes = zlib.deflateRawSync(Buffer.from('Hello AlloFlow Packet!', 'utf8'));
    const inflated = await api.inflateRaw(new Uint8Array(okBytes), 4096);
    expect(Buffer.from(inflated).toString('utf8')).toBe('Hello AlloFlow Packet!');

    // 256 KB deflate bomb (~280 compressed bytes) aborts cleanly at 4 KB limit
    const bomb = zlib.deflateRawSync(Buffer.alloc(256 * 1024, 0x41));
    expect(bomb.length).toBeLessThan(1024);
    await expect(api.inflateRaw(new Uint8Array(bomb), 4096)).rejects.toThrow(/maximum decoded size/i);
  });

  it('handles corrupt base64 in packets_reopen.js decodeUtf8Base64 without throwing', () => {
    const src = fs.readFileSync(path.join(ROOT, 'packets_reopen.js'), 'utf8');
    const startIdx = src.indexOf('function decodeUtf8Base64(b64)');
    const endIdx = src.indexOf('function isSafeSvgText(svg)');
    expect(startIdx).toBeGreaterThan(-1);
    expect(endIdx).toBeGreaterThan(startIdx);

    const decodeFn = vm.runInNewContext(
      `${src.slice(startIdx, endIdx)}\ndecodeUtf8Base64;`,
      { atob, TextDecoder, Uint8Array, escape, decodeURIComponent }
    );
    expect(decodeFn('!!!not-valid-base64!!!')).toBe('');
    expect(decodeFn(Buffer.from('Hello café', 'utf8').toString('base64'))).toBe('Hello café');
  });

  it('keeps all 8 Wave 26 companion JS files byte-identical to desktop/web-app/public mirrors and hardened', () => {
    const wave26Files = [
      'allo_sheet/allo_sheet_adapter.js',
      'packets-cat.js',
      'packets-results.js',
      'packets-sound-check.js',
      'packets-make.js',
      'packets-open.js',
      'packets-qr.js',
      'packets_reopen.js',
    ];
    for (const rel of wave26Files) {
      const rootBuf = fs.readFileSync(path.join(ROOT, rel));
      const pubBuf = fs.readFileSync(path.join(PUBLIC_DIR, rel));
      expect(pubBuf.equals(rootBuf), `${rel} public mirror parity`).toBe(true);
    }

    const catSrc = fs.readFileSync(path.join(ROOT, 'packets-cat.js'), 'utf8');
    expect(catSrc).toMatch(/(?:f\.size\s*>\s*50\s*\*\s*1024\s*\*\s*1024|isFileWithinLimit\s*\(\s*f\s*,\s*50\s*\*\s*1024\s*\*\s*1024\s*\))/);
    expect(catSrc).toMatch(/(?:JSON\.parse\(txt,\s*function\s*\(k,\s*v\)[\s\S]{0,120}__proto__|safeJsonParse\s*\(\s*txt\b[\s\S]*__proto__|__proto__[\s\S]*safeJsonParse\s*\(\s*txt\b)/);

    const makeSrc = fs.readFileSync(path.join(ROOT, 'packets-make.js'), 'utf8');
    expect(makeSrc).toMatch(/JSON\.parse\(String\(reader\.result \|\| ''\),\s*function\s*\(k,\s*v\)[\s\S]{0,120}__proto__/);

    const openSrc = fs.readFileSync(path.join(ROOT, 'packets-open.js'), 'utf8');
    const reviverMatches = openSrc.match(/k === '__proto__' \|\| k === 'constructor' \|\| k === 'prototype'/g) || [];
    expect(reviverMatches.length).toBeGreaterThanOrEqual(3);
  });

  it('workspace gate: enforces zero silent clipboard no-ops, zero unguarded storage/decodeURIComponent, and zero unguarded CSV across all 187 companion JS files', () => {
    const files = getCompanionJsFiles();
    expect(files.length).toBeGreaterThan(100);

    const silentClipboard = [];
    const unguardedStorage = [];
    const unguardedDecode = [];
    const unguardedCsv = [];

    for (const f of files) {
      const src = fs.readFileSync(path.join(ROOT, f), 'utf8');
      const lines = src.split(/\r?\n/);

      lines.forEach((line, i) => {
        if (/^\s*\/\//.test(line)) return;
        if (/navigator\.clipboard\.writeText\s*\([^)]*\)\.then\([^,]+,\s*function\s*\(\)\s*\{\s*\}\s*\)/.test(line)) {
          silentClipboard.push(`${f}:${i + 1}`);
        }
        if (/(?:localStorage|sessionStorage)\.(?:getItem|setItem|removeItem)\s*\(/.test(line) && !isInsideTry(lines, i)) {
          unguardedStorage.push(`${f}:${i + 1}`);
        }
        if (/\bdecodeURIComponent\s*\(/.test(line) && !isInsideTry(lines, i)) {
          unguardedDecode.push(`${f}:${i + 1}`);
        }
      });

      if (/text\/csv/i.test(src) && !/[=+\-@]|csvCell|escapeCsv|csvSafe|formula/i.test(src)) {
        unguardedCsv.push(f);
      }
    }

    expect(silentClipboard).toEqual([]);
    expect(unguardedStorage).toEqual([]);
    expect(unguardedDecode).toEqual([]);
    expect(unguardedCsv).toEqual([]);
  });
});
