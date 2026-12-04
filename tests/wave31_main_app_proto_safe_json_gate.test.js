import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const ROOT = path.resolve(__dirname, '..');
const PUBLIC_DIR = path.join(ROOT, 'desktop', 'web-app', 'public');

const WAVE31_STEMS = [
  'utils_pure',
  'adventure_handlers',
  'adventure',
  'anchor_charts',
  'audio_helpers',
  'concept_quest_teacher',
  'content_engine',
  'dispro_analyzer',
  'gemini_api',
  'glossary_helpers',
  'guided_mode_config',
  'immersive_reader',
  'lesson_board',
  'math_helpers',
  'phase_k_helpers',
  'read_aloud_artifact_contract',
  'shared_activity',
  'timeline_revision',
  'tts',
  'view_guided_mode_banner',
  'view_spotlight_tour',
];

function findBareJsonParseCalls(src) {
  const n = src.length;
  const hits = [];
  let i = 0;

  function skipString(pos) {
    const q = src[pos];
    pos++;
    while (pos < n) {
      const ch = src[pos];
      if (ch === '\\') { pos += 2; continue; }
      if (q === '`' && ch === '$' && src[pos + 1] === '{') {
        pos += 2;
        let depth = 1;
        while (pos < n && depth > 0) {
          const c2 = src[pos];
          if (c2 === '\'' || c2 === '"' || c2 === '`') { pos = skipString(pos); continue; }
          if (c2 === '/' && src[pos + 1] === '/') { pos = skipLineComment(pos); continue; }
          if (c2 === '/' && src[pos + 1] === '*') { pos = skipBlockComment(pos); continue; }
          if (c2 === '{') depth++;
          else if (c2 === '}') depth--;
          pos++;
        }
        continue;
      }
      if (ch === q) return pos + 1;
      pos++;
    }
    return pos;
  }
  function skipLineComment(pos) { while (pos < n && src[pos] !== '\n') pos++; return pos; }
  function skipBlockComment(pos) { pos += 2; while (pos < n && !(src[pos] === '*' && src[pos + 1] === '/')) pos++; return pos + 2; }
  function isRegexStart(pos) {
    let p = pos - 1;
    while (p >= 0 && /\s/.test(src[p])) p--;
    if (p < 0) return true;
    const prev = src[p];
    if ('(,=:[!&|?{};+-*~^%<>'.includes(prev)) return true;
    const before = src.slice(Math.max(0, p - 10), p + 1);
    return /(?:^|[^\w$])(?:return|typeof|void|delete|throw|case|in|of|else|do|yield|await)$/.test(before);
  }
  function skipRegex(pos) {
    pos++;
    let inClass = false;
    while (pos < n) {
      const ch = src[pos];
      if (ch === '\\') { pos += 2; continue; }
      if (ch === '[') inClass = true;
      else if (ch === ']') inClass = false;
      else if (ch === '/' && !inClass) { pos++; while (pos < n && /[a-z]/i.test(src[pos])) pos++; return pos; }
      else if (ch === '\n') return pos;
      pos++;
    }
    return pos;
  }
  function scanCallArgs(openParenPos) {
    let p = openParenPos + 1, parenDepth = 1, bracketDepth = 0, braceDepth = 0, topCommas = 0;
    while (p < n && parenDepth > 0) {
      const ch = src[p];
      if (ch === '\'' || ch === '"' || ch === '`') { p = skipString(p); continue; }
      if (ch === '/' && src[p + 1] === '/') { p = skipLineComment(p); continue; }
      if (ch === '/' && src[p + 1] === '*') { p = skipBlockComment(p); continue; }
      if (ch === '/' && isRegexStart(p)) { p = skipRegex(p); continue; }
      if (ch === '(') parenDepth++;
      else if (ch === ')') { parenDepth--; if (parenDepth === 0) return { closeParenPos: p, topCommas }; }
      else if (ch === '[') bracketDepth++;
      else if (ch === ']') bracketDepth--;
      else if (ch === '{') braceDepth++;
      else if (ch === '}') braceDepth--;
      else if (ch === ',' && parenDepth === 1 && bracketDepth === 0 && braceDepth === 0) topCommas++;
      p++;
    }
    return null;
  }

  while (i < n) {
    const ch = src[i];
    if (ch === '\'' || ch === '"' || ch === '`') { i = skipString(i); continue; }
    if (ch === '/' && src[i + 1] === '/') { i = skipLineComment(i); continue; }
    if (ch === '/' && src[i + 1] === '*') { i = skipBlockComment(i); continue; }
    if (ch === '/' && isRegexStart(i)) { i = skipRegex(i); continue; }
    if (ch === 'J' && src.startsWith('JSON.parse', i)) {
      const prevCh = i > 0 ? src[i - 1] : '';
      if (!/[\w$.]/.test(prevCh)) {
        let j = i + 10;
        while (j < n && /\s/.test(src[j])) j++;
        if (src[j] === '(') {
          const res = scanCallArgs(j);
          if (res && res.topCommas === 0) {
            const inner = src.slice(j + 1, res.closeParenPos).trim();
            if (!/^JSON\.stringify\s*\(/.test(inner) && inner.length > 0) {
              const line = src.slice(0, i).split('\n').length;
              hits.push(`L${line}: JSON.parse(${inner.slice(0, 60)})`);
            }
          }
        }
      }
    }
    i++;
  }
  return hits;
}

describe('Wave 31 — Main-App Shared safeJsonParse, storageDB & 21-Module Prototype-Safety Gate', () => {
  it('utils_pure_module.js safeJsonParse and storageDB.get strip __proto__, constructor, and prototype at runtime', async () => {
    const store = new Map();
    const sandbox = {
      console,
      setTimeout,
      clearTimeout,
      setInterval: () => 0,
      clearInterval: () => {},
      URL,
      window: null,
      document: { addEventListener: () => {}, visibilityState: 'visible' },
      localStorage: { length: 0, key: () => null, getItem: () => null, setItem: () => {}, removeItem: () => {} },
      idbKeyval: {
        get: async (k) => store.get(k),
        set: async (k, v) => { store.set(k, v); },
      },
    };
    sandbox.window = sandbox;
    sandbox.globalThis = sandbox;
    sandbox.self = sandbox;
    sandbox.addEventListener = () => {};
    sandbox.location = { href: 'https://alloflow.dev/app/', origin: 'https://alloflow.dev', pathname: '/app/' };

    const modSrc = fs.readFileSync(path.join(ROOT, 'utils_pure_module.js'), 'utf8');
    vm.runInNewContext(modSrc, sandbox, { filename: 'utils_pure_module.js' });

    const utils = sandbox.AlloModules && sandbox.AlloModules.UtilsPure;
    expect(utils && typeof utils.safeJsonParse).toBe('function');
    expect(utils && utils.storageDB && typeof utils.storageDB.get).toBe('function');

    const poisoned = '{"__proto__":{"w31Polluted":true},"constructor":{"prototype":{"w31Polluted2":true}},"prototype":{"bad":1},"nested":{"__proto__":{"w31Nested":true},"title":"Clean"}}';
    const parsed = utils.safeJsonParse(poisoned);
    expect(({}).w31Polluted).toBeUndefined();
    expect(({}).w31Polluted2).toBeUndefined();
    expect(({}).w31Nested).toBeUndefined();
    expect(Object.prototype.hasOwnProperty.call(parsed, '__proto__')).toBe(false);
    expect(Object.prototype.hasOwnProperty.call(parsed, 'constructor')).toBe(false);
    expect(Object.prototype.hasOwnProperty.call(parsed, 'prototype')).toBe(false);
    expect(Object.prototype.hasOwnProperty.call(parsed.nested, '__proto__')).toBe(false);
    expect(parsed.nested.title).toBe('Clean');

    // Also test fenced markdown AI response path through safeJsonParse
    const fenced = '```json\n' + poisoned + '\n```';
    const parsedFenced = utils.safeJsonParse(fenced);
    expect(Object.prototype.hasOwnProperty.call(parsedFenced, '__proto__')).toBe(false);
    expect(parsedFenced.nested.title).toBe('Clean');

    // Test storageDB.get with raw JSON string in IndexedDB
    store.set('w31-key', poisoned);
    const loaded = await utils.storageDB.get('w31-key', { localOnly: true });
    expect(({}).w31Polluted).toBeUndefined();
    expect(Object.prototype.hasOwnProperty.call(loaded, '__proto__')).toBe(false);
    expect(Object.prototype.hasOwnProperty.call(loaded, 'constructor')).toBe(false);
    expect(Object.prototype.hasOwnProperty.call(loaded.nested, '__proto__')).toBe(false);
    expect(loaded.nested.title).toBe('Clean');
  });

  it('enforces zero bare single-argument untrusted JSON.parse calls across all 21 Wave 31 main-app *_source.jsx files', () => {
    const violations = [];
    for (const stem of WAVE31_STEMS) {
      const file = `${stem}_source.jsx`;
      const src = fs.readFileSync(path.join(ROOT, file), 'utf8');
      const hits = findBareJsonParseCalls(src);
      if (hits.length) violations.push(`${file}: ${hits.join('; ')}`);
    }
    expect(violations).toEqual([]);
  });

  it('keeps all 21 Wave 31 compiled *_module.js bundles byte-identical to desktop/web-app/public mirrors', () => {
    for (const stem of WAVE31_STEMS) {
      const mod = `${stem}_module.js`;
      const rootBuf = fs.readFileSync(path.join(ROOT, mod));
      const pubBuf = fs.readFileSync(path.join(PUBLIC_DIR, mod));
      expect(pubBuf.equals(rootBuf), `${mod} desktop mirror drift`).toBe(true);
    }
  });
});
