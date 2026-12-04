import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ROOT = path.resolve('.');
const PUBLIC_ROOT = path.join(ROOT, 'desktop', 'web-app', 'public');

const WAVE35_FILES = [
  'desktop/electron/main.cjs',
  'desktop/runtime/alloflow-desktop-runtime.cjs',
  'desktop/runtime/allosheet-grist-bridge.cjs',
  'desktop/runtime/local-image-proxy.cjs',
  'desktop/command-center/command-center.js',
  'desktop/app-adapter/lan_session_adapter.snippet.js',
  'desktop/web-app/functions/index.js',
  'desktop/mcp/accessible_html_edit.cjs',
  'desktop/mcp/agent_core_stdio_security.cjs',
  'desktop/mcp/alloflow-mcp-stdio.cjs',
  'desktop/mcp/alloflow-remediation-mcp-stdio.cjs',
  'desktop/mcp/audit_bundle_dependencies.cjs',
  'desktop/mcp/build_mcpb.cjs',
  'desktop/mcp/fetch_epubcheck.cjs',
  'desktop/mcp/launcher/lib/bundle_manager.cjs',
  'desktop/mcp/launcher/lib/host_setup.cjs',
  'desktop/mcp/remediation_epub_validation.cjs',
  'desktop/mcp/remediation_headless_driver.cjs',
  'desktop/mcp/remediation_narration.cjs',
  'desktop/mcp/verify_mcpb_artifact.cjs',
  'desktop/scripts/build-desktop-web.cjs',
  'desktop/scripts/build-edition.cjs',
  'desktop/scripts/check-desktop-app-build.cjs',
  'desktop/scripts/check-runtime-contract.cjs',
  'desktop/scripts/package-windows-safe.cjs',
  'desktop/scripts/smoke-electron-ui.cjs',
  'desktop/scripts/test-desktop-artifact-verifier.cjs',
  'desktop/scripts/verify-desktop-artifacts.cjs',
  'desktop/scripts/verify-packaged-layout.cjs',
  'concept_quest_solo_gm_source.jsx',
  'concept_quest_solo_module.js',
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

describe('Wave 35: Desktop Electron, Runtime, MCP, Firebase Functions & Clean Root JSX prototype-safe JSON.parse gate', () => {
  it('has zero bare JSON.parse calls across all 31 Wave 35 files', () => {
    const violations = [];
    for (const rel of WAVE35_FILES) {
      const full = path.join(ROOT, rel);
      expect(fs.existsSync(full), `Missing file: ${rel}`).toBe(true);
      const hits = findBareJsonParseCalls(fs.readFileSync(full, 'utf8'));
      if (hits.length) {
        violations.push(`${rel}: ${hits.map((h) => `L${h.line}(${h.expr})`).join(', ')}`);
      }
    }
    expect(violations).toEqual([]);
  });

  it('keeps rebuilt concept_quest_solo_module.js byte-identical to desktop/web-app/public mirror and all 3 host manifests aligned', () => {
    const rootBuf = fs.readFileSync(path.join(ROOT, 'concept_quest_solo_module.js'));
    const pubBuf = fs.readFileSync(path.join(PUBLIC_ROOT, 'concept_quest_solo_module.js'));
    expect(Buffer.compare(rootBuf, pubBuf)).toBe(0);
    const manifestMod = require('../dev-tools/build_browser_delivery_manifest.cjs');
    const hosts = ['AlloFlowANTI.txt', 'desktop/web-app/src/AlloFlowANTI.txt', 'desktop/web-app/src/App.jsx'];
    const ids = hosts.map((rel) => manifestMod.readEmbeddedManifest(fs.readFileSync(path.join(ROOT, rel), 'utf8')).releaseId);
    expect(ids[0]).toBeTruthy();
    expect(ids[1]).toBe(ids[0]);
    expect(ids[2]).toBe(ids[0]);
  });

  it('runtime: agent_core_stdio_security.readConfigurationJson rejects __proto__, constructor, and prototype at parse time', () => {
    const { readConfigurationJson } = require('../desktop/mcp/agent_core_stdio_security.cjs');
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'wave35-cfg-'));
    try {
      for (const payload of [
        '{"__proto__":{"pollutedW35":true},"schemaVersion":"1.0"}',
        '{"constructor":{"prototype":{"pollutedW35":true}}}',
        '{"nested":{"prototype":{"pollutedW35":true}}}',
      ]) {
        const file = path.join(dir, 'cfg.json');
        fs.writeFileSync(file, payload, 'utf8');
        expect(() => readConfigurationJson(file)).toThrow(/Configuration must be a bounded regular UTF-8 JSON file/i);
      }
      expect(({}).pollutedW35).toBeUndefined();
      const validFile = path.join(dir, 'valid.json');
      fs.writeFileSync(validFile, '{"schemaVersion":"1.0","permissions":["artifact:read"]}', 'utf8');
      expect(readConfigurationJson(validFile)).toEqual({ schemaVersion: '1.0', permissions: ['artifact:read'] });
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });

  it('runtime: ConceptQuestSoloGMHelpers.parseResponse rejects __proto__/constructor/prototype in AI JSON', () => {
    const src = fs.readFileSync(path.join(ROOT, 'concept_quest_solo_module.js'), 'utf8');
    const sandbox = {
      window: {
        React: { createElement: () => null, Fragment: Symbol('Fragment'), useState: () => [null, () => {}], useEffect: () => {}, useRef: () => ({ current: null }), useMemo: (fn) => fn() },
        AlloModules: {},
      },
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
      Set,
      Map,
      Promise,
    };
    sandbox.self = sandbox.window;
    sandbox.globalThis = sandbox.window;
    vm.runInNewContext(src, sandbox);
    const gmHelpers = sandbox.window.AlloModules.ConceptQuestSoloGMHelpers;
    expect(typeof gmHelpers?.parseResponse).toBe('function');

    const ctx = { source: 'Water evaporates when heated.', attempted: true, quest: { phase: 'explore' }, room: {} };
    const malicious = '{"__proto__":{"pollutedW35":true},"narrative":"Look closely at the stream.","character":null,"feedback":"","evidence":"","choices":[{"intent":"investigate","label":"Check water","prompt":"Check the water."}],"memory":"Started."}';
    expect(() => gmHelpers.parseResponse(malicious, ctx)).toThrow('invalid-response');
    expect(({}).pollutedW35).toBeUndefined();

    const valid = '{"narrative":"Look closely at the stream.","character":null,"feedback":"","evidence":"","choices":[{"intent":"investigate","label":"Check water","prompt":"Check the water."}],"memory":"Started."}';
    const parsed = gmHelpers.parseResponse(valid, ctx);
    expect(parsed.narrative).toBe('Look closely at the stream.');
  });
});
