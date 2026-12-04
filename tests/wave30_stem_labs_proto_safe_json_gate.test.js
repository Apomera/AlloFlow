import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const ROOT = path.resolve(__dirname, '..');
const STEM_DIR = path.join(ROOT, 'stem_lab');
const PUBLIC_STEM_DIR = path.join(ROOT, 'desktop', 'web-app', 'public', 'stem_lab');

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
  function skipLineComment(pos) {
    while (pos < n && src[pos] !== '\n') pos++;
    return pos;
  }
  function skipBlockComment(pos) {
    pos += 2;
    while (pos < n && !(src[pos] === '*' && src[pos + 1] === '/')) pos++;
    return pos + 2;
  }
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
      else if (ch === '/' && !inClass) {
        pos++;
        while (pos < n && /[a-z]/i.test(src[pos])) pos++;
        return pos;
      } else if (ch === '\n') return pos;
      pos++;
    }
    return pos;
  }
  function scanCallArgs(openParenPos) {
    let p = openParenPos + 1;
    let parenDepth = 1;
    let bracketDepth = 0;
    let braceDepth = 0;
    let topCommas = 0;
    while (p < n && parenDepth > 0) {
      const ch = src[p];
      if (ch === '\'' || ch === '"' || ch === '`') { p = skipString(p); continue; }
      if (ch === '/' && src[p + 1] === '/') { p = skipLineComment(p); continue; }
      if (ch === '/' && src[p + 1] === '*') { p = skipBlockComment(p); continue; }
      if (ch === '/' && isRegexStart(p)) { p = skipRegex(p); continue; }
      if (ch === '(') parenDepth++;
      else if (ch === ')') {
        parenDepth--;
        if (parenDepth === 0) return { closeParenPos: p, topCommas };
      } else if (ch === '[') bracketDepth++;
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
            if (!/^JSON\.stringify\s*\(/.test(inner) && inner !== 'history[idx]' && inner.length > 0) {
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

const WAVE30_FILES = [
  'stem_tool_a11yauditor.js', 'stem_tool_accesslens.js', 'stem_tool_allobotsage.js',
  'stem_tool_angles.js', 'stem_tool_assessmentliteracy.js', 'stem_tool_astronomy.js',
  'stem_tool_beehive.js', 'stem_tool_birdlab.js', 'stem_tool_cephalopodlab.js',
  'stem_tool_coasterlab.js', 'stem_tool_dataplot.js', 'stem_tool_decomposer.js',
  'stem_tool_dissection.js', 'stem_tool_dna.js', 'stem_tool_epidemic.js',
  'stem_tool_fieldjourneys.js', 'stem_tool_fisherlab.js', 'stem_tool_flightsim.js',
  'stem_tool_freeforms.js', 'stem_tool_heatlab.js', 'stem_tool_logiclab.js',
  'stem_tool_money.js', 'stem_tool_nutritionlab.js', 'stem_tool_oratory.js',
  'stem_tool_perception.js', 'stem_tool_physics.js', 'stem_tool_playlab.js',
  'stem_tool_printingpress.js', 'stem_tool_raptorhunt.js', 'stem_tool_renewables.js',
  'stem_tool_roadready.js', 'stem_tool_scaleexplorer.js', 'stem_tool_spaceexplorer.js',
  'stem_tool_spacestation.js', 'stem_tool_statslab.js', 'stem_tool_swimlab.js',
  'stem_tool_throwlab.js', 'stem_tool_watercycle.js', 'stem_tool_wave.js',
  'stem_tool_weldlab.js', 'stem_tool_worldbuilder.js',
];

describe('Wave 30 — 100% STEM Lab Prototype-Safe JSON.parse Gate', () => {
  it('enforces zero single-argument untrusted JSON.parse calls across all stem_lab/stem_tool_*.js modules', () => {
    const allTools = fs.readdirSync(STEM_DIR)
      .filter((n) => /^stem_tool_.*\.js$/.test(n) && n !== 'stem_tool_applab.js')
      .sort();
    expect(allTools.length).toBeGreaterThan(80);

    const violations = [];
    for (const name of allTools) {
      const src = fs.readFileSync(path.join(STEM_DIR, name), 'utf8');
      const hits = findBareJsonParseCalls(src);
      if (hits.length) violations.push(`${name}: ${hits.join('; ')}`);
    }
    expect(violations).toEqual([]);
  });

  it('runtime check: hardened lsGet helpers strip __proto__, constructor, and prototype while preserving valid fields', () => {
    for (const file of ['stem_tool_birdlab.js', 'stem_tool_nutritionlab.js', 'stem_tool_roadready.js', 'stem_tool_weldlab.js']) {
      const src = fs.readFileSync(path.join(STEM_DIR, file), 'utf8');
      const line = src.split(/\r?\n/).find((l) => /function lsGet\s*\(/.test(l));
      expect(line, `${file} missing lsGet`).toBeTruthy();

      const poisoned = '{"__proto__":{"w30Polluted":true},"constructor":{"bad":1},"prototype":{"bad":2},"score":99}';
      const sandbox = { localStorage: { getItem: () => poisoned } };
      vm.runInNewContext(`${line}\nthis.res = lsGet('k', {});`, sandbox);

      expect(({}).w30Polluted).toBeUndefined();
      expect(Object.prototype.w30Polluted).toBeUndefined();
      expect(Object.prototype.hasOwnProperty.call(sandbox.res, '__proto__')).toBe(false);
      expect(Object.prototype.hasOwnProperty.call(sandbox.res, 'constructor')).toBe(false);
      expect(Object.prototype.hasOwnProperty.call(sandbox.res, 'prototype')).toBe(false);
      expect(sandbox.res.score).toBe(99);
    }
  });

  it('keeps all 41 Wave 30 hardened STEM lab modules byte-identical to desktop/web-app/public/stem_lab mirrors', () => {
    for (const name of WAVE30_FILES) {
      const rootBuf = fs.readFileSync(path.join(STEM_DIR, name));
      const pubBuf = fs.readFileSync(path.join(PUBLIC_STEM_DIR, name));
      expect(pubBuf.equals(rootBuf), `${name} desktop mirror drift`).toBe(true);
    }
  });
});
