import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ROOT = path.resolve('.');
const PUBLIC_ROOT = path.join(ROOT, 'desktop', 'web-app', 'public');

const WAVE36_HTML_APPS = [
  'video_studio/video_studio.html',
  'it_coach/it_coach.html',
  'immersive_geometry/immersive_geometry.html',
  'alphafold_explorer/alphafold_explorer.html',
  'life_skills_capstone/life_skills_capstone.html',
  'life_skills_kitchen/life_skills_kitchen.html',
  'life_skills_laundry/life_skills_laundry.html',
  'life_skills_repair/life_skills_repair.html',
  'life_skills_safety/life_skills_safety.html',
  'life_skills_transit/life_skills_transit.html',
];

const WAVE36_REMOTE_MCP_AND_SPIKE_FILES = [
  'services/alloflow-remote-mcp/runner/server.cjs',
  'services/alloflow-remote-mcp/scripts/pilot-admission.cjs',
  'services/alloflow-remote-mcp/scripts/pilot-alerts.cjs',
  'services/alloflow-remote-mcp/scripts/pilot-lifecycle.cjs',
  'services/alloflow-remote-mcp/scripts/pilot-preflight.cjs',
  'services/alloflow-remote-mcp/scripts/pilot-provision.cjs',
  'services/alloflow-remote-mcp/scripts/pilot-release-canary.cjs',
  'services/alloflow-remote-mcp/scripts/stage-runner.cjs',
  'video_studio/spike/analyze.cjs',
  'video_studio/spike/compile_tutorial.cjs',
  'video_studio/spike/verify_compiled.cjs',
];

const WAVE36_MIRRORED_DELIVERABLES = [
  'sel_hub/sel_hub_module.js',
  'sel_hub/sel_tool_civicaction.js',
  'sel_hub/sel_tool_conflict.js',
  'sel_hub/sel_tool_coping.js',
  'sel_hub/sel_tool_crisiscompanion.js',
  'sel_hub/sel_tool_cultureexplorer.js',
  'sel_hub/sel_tool_practicejourneys.js',
  'sel_hub/sel_tool_restorativecircle.js',
  'sel_hub/sel_tool_sociallab.js',
  'sel_hub/sel_tool_upstander.js',
  'sel_hub/sel_tool_voicedetective.js',
  'sel_hub/sel_tool_zones.js',
  ...WAVE36_HTML_APPS,
];

function findBareJsonParseCalls(src) {
  const n = src.length;
  const hits = [];
  let i = 0;

  function skipString(pos) {
    const q = src[pos]; pos++;
    while (pos < n) {
      const ch = src[pos];
      if (ch === '\\') { pos += 2; continue; }
      if (q === '`' && ch === '$' && src[pos + 1] === '{') {
        pos += 2; let depth = 1;
        while (pos < n && depth > 0) {
          const c2 = src[pos];
          if (c2 === '\'' || c2 === '"' || c2 === '`') { pos = skipString(pos); continue; }
          if (c2 === '/' && src[pos + 1] === '/') { pos = skipLineComment(pos); continue; }
          if (c2 === '/' && src[pos + 1] === '*') { pos = skipBlockComment(pos); continue; }
          if (c2 === '{') depth++; else if (c2 === '}') depth--;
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
      else if (ch === '[') bracketDepth++; else if (ch === ']') bracketDepth--;
      else if (ch === '{') braceDepth++; else if (ch === '}') braceDepth--;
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
    if (ch === 'J' && src.startsWith('JSON.parse', i) && !/[\w$.]/.test(src[i - 1] || '')) {
      let j = i + 10; while (j < n && /\s/.test(src[j])) j++;
      if (src[j] === '(') {
        const res = scanCallArgs(j);
        if (res && res.topCommas === 0) {
          const inner = src.slice(j + 1, res.closeParenPos).trim();
          if (!/^JSON\.stringify\s*\(/.test(inner) && inner.length > 0) {
            const line = src.slice(0, i).split('\n').length;
            hits.push({ line, expr: inner.replace(/\s+/g, ' ').slice(0, 60) });
          }
        }
      }
    }
    i++;
  }
  return hits;
}

describe('Wave 36: SEL Hub (100%), Studio & Life Skills HTML Apps, and Remote MCP prototype-safe JSON.parse gate', () => {
  it('enforces zero bare JSON.parse calls across 100% of all JS files in sel_hub/', () => {
    const selDir = path.join(ROOT, 'sel_hub');
    const jsFiles = fs.readdirSync(selDir).filter((f) => /\.js$/i.test(f) && !/\.min\.js$/i.test(f)).sort();
    expect(jsFiles.length).toBeGreaterThanOrEqual(70);
    const violations = [];
    for (const f of jsFiles) {
      const hits = findBareJsonParseCalls(fs.readFileSync(path.join(selDir, f), 'utf8'));
      if (hits.length) violations.push(`sel_hub/${f}: ${hits.map((h) => `L${h.line}`).join(', ')}`);
    }
    expect(violations).toEqual([]);
  });

  it('enforces zero bare JSON.parse calls inside inline scripts of all 10 shipped Studio & Life Skills HTML apps', () => {
    const violations = [];
    for (const rel of WAVE36_HTML_APPS) {
      const html = fs.readFileSync(path.join(ROOT, rel), 'utf8');
      const re = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;
      let m;
      while ((m = re.exec(html))) {
        if (/application\/json/i.test(m[1])) continue;
        if (!m[2].trim()) continue;
        const hits = findBareJsonParseCalls(m[2]);
        if (hits.length) violations.push(`${rel}: ${hits.map((h) => `L${h.line}(${h.expr})`).join(', ')}`);
      }
    }
    expect(violations).toEqual([]);
  });

  it('enforces zero bare JSON.parse calls across remote MCP runner/pilot scripts and video_studio/spike helpers', () => {
    const violations = [];
    for (const rel of WAVE36_REMOTE_MCP_AND_SPIKE_FILES) {
      const hits = findBareJsonParseCalls(fs.readFileSync(path.join(ROOT, rel), 'utf8'));
      if (hits.length) violations.push(`${rel}: ${hits.map((h) => `L${h.line}`).join(', ')}`);
    }
    expect(violations).toEqual([]);
  });

  it('keeps all 22 shipped Wave 36 deliverables byte-identical to desktop/web-app/public and all 3 host manifests aligned', () => {
    for (const rel of WAVE36_MIRRORED_DELIVERABLES) {
      const rootBuf = fs.readFileSync(path.join(ROOT, rel));
      const pubBuf = fs.readFileSync(path.join(PUBLIC_ROOT, rel));
      expect(Buffer.compare(rootBuf, pubBuf), `Public mirror drift: ${rel}`).toBe(0);
    }
    const manifestMod = require('../dev-tools/build_browser_delivery_manifest.cjs');
    const hosts = ['AlloFlowANTI.txt', 'desktop/web-app/src/AlloFlowANTI.txt', 'desktop/web-app/src/App.jsx'];
    const ids = hosts.map((rel) => manifestMod.readEmbeddedManifest(fs.readFileSync(path.join(ROOT, rel), 'utf8')).releaseId);
    expect(ids[0]).toBeTruthy();
    expect(ids[1]).toBe(ids[0]);
    expect(ids[2]).toBe(ids[0]);
  });

  it('runtime: sel_hub/sel_tool_crisiscompanion.js loads cleanly and lsGet strips prototype-pollution keys', () => {
    const src = fs.readFileSync(path.join(ROOT, 'sel_hub/sel_tool_crisiscompanion.js'), 'utf8');
    let registered = null;
    const makeEl = () => ({ id: '', className: '', textContent: '', style: {}, setAttribute: () => {}, appendChild: () => {} });
    const fakeDoc = {
      getElementById: () => null,
      createElement: makeEl,
      head: { appendChild: () => {} },
      body: { appendChild: () => {} },
    };
    const store = new Map([
      ['test_cc_key', '{"__proto__":{"pollutedW36":true},"constructor":{"bad":1},"prototype":{"bad":2},"step1":"Talk to counselor"}'],
    ]);
    const ls = { getItem: (k) => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, v), removeItem: (k) => store.delete(k) };
    const win = {
      localStorage: ls,
      sessionStorage: ls,
      document: fakeDoc,
      SelHub: { register: (def) => { registered = def; }, registerTool: (def) => { registered = def; } },
      React: { createElement: () => null },
    };
    const sandbox = { window: win, self: win, globalThis: win, document: fakeDoc, localStorage: ls, sessionStorage: ls, console, JSON, Object, Array, String, Number, Boolean, Math, Date, RegExp, Error, Set, Map };
    vm.runInNewContext(src, sandbox);
    expect(registered).toBeTruthy();

    // Directly verify the hardened lsGet line from sel_tool_crisiscompanion.js against a polluted JSON payload
    const lsGetMatch = src.match(/function lsGet\([^\n]+/);
    expect(lsGetMatch).toBeTruthy();
    const parseCtx = vm.createContext({ localStorage: ls, JSON, Object });
    vm.runInContext(lsGetMatch[0] + '\nthis.__out = lsGet("test_cc_key", null);', parseCtx);
    expect(({}).pollutedW36).toBeUndefined();
    expect(Object.keys(parseCtx.__out)).toEqual(['step1']);
    expect(parseCtx.__out.step1).toBe('Talk to counselor');
  });
});
