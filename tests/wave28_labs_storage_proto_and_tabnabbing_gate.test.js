import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const ROOT = path.resolve(__dirname, '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

describe('Wave 28 — STEM Lab Storage Resilience, Imported JSON Prototype Safety & Referrer/Tabnabbing Gate', () => {
  it('stem_lab/stem_tool_echolocation.js guards every localStorage access inside try/catch', () => {
    const lines = read('stem_lab/stem_tool_echolocation.js').split(/\r?\n/);
    const unguarded = [];
    lines.forEach((line, i) => {
      if (!/\blocalStorage\.(?:getItem|setItem|removeItem)\s*\(/.test(line)) return;
      const ctx = lines.slice(Math.max(0, i - 6), Math.min(lines.length, i + 3)).join(' ');
      if (!/\btry\s*\{/.test(ctx)) unguarded.push(`L${i + 1}: ${line.trim()}`);
    });
    expect(unguarded).toEqual([]);
  });

  it('stem_lab/stem_tool_echotrainer.js strips prototype-pollution keys in loadEchoProgress()', () => {
    const src = read('stem_lab/stem_tool_echotrainer.js');
    const idx = src.indexOf('function loadEchoProgress()');
    expect(idx).toBeGreaterThan(-1);
    const slice = src.slice(idx, idx + 450);
    expect(slice).toMatch(/JSON\.parse\s*\(\s*raw\s*,[\s\S]*?__proto__[\s\S]*?constructor[\s\S]*?prototype/);
  });

  it('stem_lab/stem_tool_circuit.js strips prototype-pollution keys across all 3 imported JSON parsers', () => {
    const src = read('stem_lab/stem_tool_circuit.js');
    for (const fnName of ['function parseCircuitDesign(', 'function parseCircuitNetworkDesign(', 'function parseCircuitInvestigation(']) {
      const idx = src.indexOf(fnName);
      expect(idx, fnName).toBeGreaterThan(-1);
      const slice = src.slice(idx, idx + 450);
      expect(slice, fnName).toMatch(/JSON\.parse\s*\(\s*text\s*,[\s\S]*?__proto__[\s\S]*?constructor[\s\S]*?prototype/);
    }

    // Runtime verification: extract parseCircuitDesign and execute with a poisoned __proto__ JSON payload
    const start = src.indexOf('function parseCircuitDesign(text)');
    const end = src.indexOf('\n  function ', start + 20);
    const fnSrc = src.slice(start, end);
    const sandbox = {};
    vm.runInNewContext(`${fnSrc}\nthis.parseCircuitDesign = parseCircuitDesign;`, sandbox);
    const poisoned = '{"__proto__":{"w28CircuitPolluted":true},"format":"circuit-design-v1","circuit":{"__proto__":{"w28Nested":true},"mode":"series","voltage":9,"components":[{"type":"resistor","value":100}]}}';
    const parsed = sandbox.parseCircuitDesign(poisoned);
    expect(({}).w28CircuitPolluted).toBeUndefined();
    expect(({}).w28Nested).toBeUndefined();
    expect(parsed.mode).toBe('series');
    expect(parsed.voltage).toBe(9);
  });

  it('stem_lab/stem_tool_coasterlab.js and stem_tool_printlab.js strip prototype-pollution keys on imported JSON files', () => {
    const coaster = read('stem_lab/stem_tool_coasterlab.js');
    for (const fnName of ['function parseDesignJson(', 'function parseLabPacket(']) {
      const idx = coaster.indexOf(fnName);
      expect(idx, fnName).toBeGreaterThan(-1);
      const slice = coaster.slice(idx, idx + 400);
      expect(slice, fnName).toMatch(/JSON\.parse\s*\(\s*raw\s*,[\s\S]*?__proto__[\s\S]*?constructor[\s\S]*?prototype/);
    }

    // Runtime verification of parseLabPacket with poisoned __proto__ payload
    const start = coaster.indexOf('function parseLabPacket(raw)');
    const end = coaster.indexOf('\nfunction importLabPacket', start);
    const fnSrc = coaster.slice(start, end);
    const sandbox = { LAB_PACKET_MAX_JSON_CHARS: 200000, LAB_PACKET_SCHEMA: 1 };
    vm.runInNewContext(`${fnSrc}\nthis.parseLabPacket = parseLabPacket;`, sandbox);
    const poisoned = '{"__proto__":{"w28CoasterPolluted":true},"constructor":{"bad":1},"type":"coaster-lab-packet","version":1,"design":{"points":[]}}';
    const pkt = sandbox.parseLabPacket(poisoned);
    expect(({}).w28CoasterPolluted).toBeUndefined();
    expect(Object.prototype.hasOwnProperty.call(pkt, '__proto__')).toBe(false);
    expect(Object.prototype.hasOwnProperty.call(pkt, 'constructor')).toBe(false);
    expect(pkt.type).toBe('coaster-lab-packet');

    const printlab = read('stem_lab/stem_tool_printlab.js');
    const plIdx = printlab.indexOf("if (accepted.format === 'RECIPE')");
    expect(plIdx).toBeGreaterThan(-1);
    const plSlice = printlab.slice(plIdx, plIdx + 350);
    expect(plSlice).toMatch(/JSON\.parse\s*\(\s*utf8\s*\(\s*bytes\s*\)\s*,[\s\S]*?__proto__[\s\S]*?constructor[\s\S]*?prototype/);
  });

  it('stem_lab/kitchen_studio/ uses rel="noopener noreferrer" on all target="_blank" links and revivers on all localStorage JSON.parse calls', () => {
    const ksDir = path.join(ROOT, 'stem_lab', 'kitchen_studio');
    const ksFiles = fs.readdirSync(ksDir).filter((f) => /\.(html|js)$/.test(f)).sort();
    for (const f of ksFiles) {
      const txt = fs.readFileSync(path.join(ksDir, f), 'utf8');
      const blankAnchors = txt.match(/<a\b[^>]*target\s*=\s*["']_blank["'][^>]*>/gi) || [];
      for (const a of blankAnchors) {
        expect(a, `${f} anchor missing noopener`).toMatch(/rel\s*=\s*["'][^"']*\bnoopener\b/i);
        expect(a, `${f} anchor missing noreferrer`).toMatch(/rel\s*=\s*["'][^"']*\bnoreferrer\b/i);
      }
      const lines = txt.split(/\r?\n/);
      lines.forEach((line, i) => {
        if (/JSON\.parse\s*\([^)]*localStorage\.getItem/.test(line)) {
          const win = lines.slice(i, Math.min(lines.length, i + 3)).join(' ');
          expect(win, `${f}:${i + 1} localStorage JSON.parse missing reviver`).toMatch(/__proto__/);
        }
      });
    }
  });

  it('accessibility_demo.html and utils_pure_source/module use rel="noopener noreferrer" for _blank links', () => {
    const demo = read('accessibility_demo.html');
    const demoAnchors = demo.match(/<a\b[^>]*target\s*=\s*["']_blank["'][^>]*>/gi) || [];
    expect(demoAnchors.length).toBeGreaterThan(0);
    for (const a of demoAnchors) {
      expect(a).toMatch(/rel\s*=\s*["'][^"']*\bnoopener\b/i);
      expect(a).toMatch(/rel\s*=\s*["'][^"']*\bnoreferrer\b/i);
    }

    for (const f of ['utils_pure_source.jsx', 'utils_pure_module.js']) {
      const src = read(f);
      expect(src, f).toContain("link.rel = 'noopener noreferrer'");
    }
  });

  it('all 13 shipped Wave 28 deliverables match desktop/web-app/public mirrors byte-for-byte', () => {
    const mirrored = [
      'utils_pure_module.js',
      'stem_lab/stem_tool_echolocation.js',
      'stem_lab/stem_tool_echotrainer.js',
      'stem_lab/stem_tool_circuit.js',
      'stem_lab/stem_tool_coasterlab.js',
      'stem_lab/stem_tool_printlab.js',
      'stem_lab/kitchen_studio/index.html',
      'stem_lab/kitchen_studio/kitchen_studio.js',
      'stem_lab/kitchen_studio/recipe_lab.js',
      'stem_lab/kitchen_studio/recipe_lab_avatar.js',
      'stem_lab/kitchen_studio/recipe_lab_handwashing.js',
      'stem_lab/kitchen_studio/recipe_lab_investigation.js',
      'stem_lab/kitchen_studio/recipe_lab_rinsing.js',
    ];
    for (const rel of mirrored) {
      expect(read(path.join('desktop', 'web-app', 'public', rel)), `${rel} desktop mirror drift`).toBe(read(rel));
    }
  });
});
