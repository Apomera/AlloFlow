import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ROOT = path.resolve('.');
const PUBLIC_ROOT = path.join(ROOT, 'desktop', 'web-app', 'public');

const DESKTOP_SRC_FILES = [
  'desktop/web-app/src/content_engine_source.jsx',
  'desktop/web-app/src/generate_dispatcher_source.jsx',
  'desktop/web-app/src/teacher_module.js',
  'desktop/web-app/src/teacher_source.jsx',
];

function findBareJsonParseCalls(src) {
  const n = src.length, hits = [];
  let i = 0;
  function skipString(pos) {
    const q = src[pos++];
    while (pos < n) {
      const ch = src[pos];
      if (ch === '\\') { pos += 2; continue; }
      if (q === '`' && ch === '$' && src[pos + 1] === '{') {
        pos += 2; let d = 1;
        while (pos < n && d > 0) {
          const c2 = src[pos];
          if (c2 === '\'' || c2 === '"' || c2 === '`') { pos = skipString(pos); continue; }
          if (c2 === '/' && src[pos + 1] === '/') { while (pos < n && src[pos] !== '\n') pos++; continue; }
          if (c2 === '/' && src[pos + 1] === '*') { pos += 2; while (pos < n && !(src[pos] === '*' && src[pos + 1] === '/')) pos++; pos += 2; continue; }
          if (c2 === '{') d++; else if (c2 === '}') d--;
          pos++;
        }
        continue;
      }
      if (ch === q) return pos + 1;
      pos++;
    }
    return pos;
  }
  function isRegexStart(pos) {
    let p = pos - 1; while (p >= 0 && /\s/.test(src[p])) p--;
    if (p < 0) return true;
    const prev = src[p];
    if ('(,=:[!&|?{};+-*~^%<>'.includes(prev)) return true;
    const before = src.slice(Math.max(0, p - 10), p + 1);
    return /(?:^|[^\w$])(?:return|typeof|void|delete|throw|case|in|of|else|do|yield|await)$/.test(before);
  }
  function skipRegex(pos) {
    pos++; let inClass = false;
    while (pos < n) {
      const ch = src[pos];
      if (ch === '\\') { pos += 2; continue; }
      if (ch === '[') inClass = true; else if (ch === ']') inClass = false;
      else if (ch === '/' && !inClass) { pos++; while (pos < n && /[a-z]/i.test(src[pos])) pos++; return pos; }
      else if (ch === '\n') return pos;
      pos++;
    }
    return pos;
  }
  while (i < n) {
    const ch = src[i];
    if (ch === '\'' || ch === '"' || ch === '`') { i = skipString(i); continue; }
    if (ch === '/' && src[i + 1] === '/') { while (i < n && src[i] !== '\n') i++; continue; }
    if (ch === '/' && src[i + 1] === '*') { i += 2; while (i < n && !(src[i] === '*' && src[i + 1] === '/')) i++; i += 2; continue; }
    if (ch === '/' && isRegexStart(i)) { i = skipRegex(i); continue; }
    if (ch === 'J' && src.startsWith('JSON.parse', i) && !/[\w$.]/.test(src[i - 1] || '')) {
      let j = i + 10; while (j < n && /\s/.test(src[j])) j++;
      if (src[j] === '(') {
        let p = j + 1, pd = 1, bd = 0, cd = 0, cm = 0;
        while (p < n && pd > 0) {
          const x = src[p];
          if (x === '\'' || x === '"' || x === '`') { p = skipString(p); continue; }
          if (x === '/' && src[p + 1] === '/') { while (p < n && src[p] !== '\n') p++; continue; }
          if (x === '/' && src[p + 1] === '*') { p += 2; while (p < n && !(src[p] === '*' && src[p + 1] === '/')) p++; p += 2; continue; }
          if (x === '(') pd++; else if (x === ')') { pd--; if (pd === 0) break; }
          else if (x === '[') bd++; else if (x === ']') bd--;
          else if (x === '{') cd++; else if (x === '}') cd--;
          else if (x === ',' && pd === 1 && bd === 0 && cd === 0) cm++;
          p++;
        }
        const inner = src.slice(j + 1, p).trim();
        if (pd === 0 && cm === 0 && inner && !/^JSON\.stringify\s*\(/.test(inner)) {
          hits.push({ line: src.slice(0, i).split('\n').length, expr: inner.replace(/\s+/g, ' ').slice(0, 60) });
        }
      }
    }
    i++;
  }
  return hits;
}

describe('Wave 41: Clipboard Fallback Resilience & desktop/web-app/src Prototype-Safe JSON.parse Gate', () => {
  it('runtime: command-center.js writeClipboard falls back cleanly to execCommand when clipboard.writeText rejects and cleans up textarea', async () => {
    const src = fs.readFileSync(path.join(ROOT, 'desktop/command-center/command-center.js'), 'utf8');
    const fnMatch = src.match(/async function writeClipboard\(text\)\s*\{[\s\S]*?\n  \}/);
    expect(fnMatch).toBeTruthy();

    let removed = 0;
    let execResult = true;
    const makeEnv = () => {
      const fakeArea = { value: '', style: {}, setAttribute: () => {}, select: () => {}, remove: () => { removed++; } };
      return {
        navigator: { clipboard: { writeText: async () => { throw new Error('NotAllowedError'); } } },
        document: {
          createElement: () => fakeArea,
          body: { appendChild: () => {} },
          execCommand: (cmd) => (cmd === 'copy' ? execResult : false),
        },
        Error,
        Promise,
      };
    };

    const ctx1 = vm.createContext(makeEnv());
    vm.runInContext(fnMatch[0] + '\nthis.__writeClipboard = writeClipboard;', ctx1);
    await expect(ctx1.__writeClipboard('diagnostics payload')).resolves.toBeUndefined();
    expect(removed).toBe(1);

    execResult = false;
    const ctx2 = vm.createContext(makeEnv());
    vm.runInContext(fnMatch[0] + '\nthis.__writeClipboard = writeClipboard;', ctx2);
    await expect(ctx2.__writeClipboard('diagnostics payload')).rejects.toThrow(/Clipboard access was denied/i);
    expect(removed).toBe(2);
  });

  it('guards both copy paths in view_lesson_teaching_script source and compiled module with execCommand fallback', () => {
    for (const rel of ['view_lesson_teaching_script_source.jsx', 'view_lesson_teaching_script_module.js']) {
      const src = fs.readFileSync(path.join(ROOT, rel), 'utf8');
      const fallbackMatches = src.match(/document\.execCommand\('copy'\)/g) || [];
      expect(fallbackMatches.length, `${rel} should have execCommand fallback on both copy paths`).toBeGreaterThanOrEqual(2);
      const cleanupMatches = src.match(/finally\s*\{\s*area\.remove\(\);\s*\}/g) || [];
      expect(cleanupMatches.length, `${rel} should clean up temporary textarea in finally`).toBeGreaterThanOrEqual(2);
    }
  });

  it('enforces zero bare JSON.parse calls across all 4 desktop/web-app/src source/module files', () => {
    const violations = [];
    for (const rel of DESKTOP_SRC_FILES) {
      const hits = findBareJsonParseCalls(fs.readFileSync(path.join(ROOT, rel), 'utf8'));
      if (hits.length) violations.push(`${rel}: ${hits.map((h) => `L${h.line}`).join(', ')}`);
    }
    expect(violations).toEqual([]);
  });

  it('keeps view_lesson_teaching_script_module.js byte-identical to desktop/web-app/public and all 3 host manifests aligned', () => {
    const rootBuf = fs.readFileSync(path.join(ROOT, 'view_lesson_teaching_script_module.js'));
    const pubBuf = fs.readFileSync(path.join(PUBLIC_ROOT, 'view_lesson_teaching_script_module.js'));
    expect(Buffer.compare(rootBuf, pubBuf)).toBe(0);

    const manifestMod = require('../dev-tools/build_browser_delivery_manifest.cjs');
    const hosts = ['AlloFlowANTI.txt', 'desktop/web-app/src/AlloFlowANTI.txt', 'desktop/web-app/src/App.jsx'];
    const ids = hosts.map((rel) => manifestMod.readEmbeddedManifest(fs.readFileSync(path.join(ROOT, rel), 'utf8')).releaseId);
    expect(ids[0]).toBeTruthy();
    expect(ids[1]).toBe(ids[0]);
    expect(ids[2]).toBe(ids[0]);
  });
});
