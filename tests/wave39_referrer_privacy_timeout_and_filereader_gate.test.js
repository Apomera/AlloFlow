import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ROOT = path.resolve('.');
const PUBLIC_ROOT = path.join(ROOT, 'desktop', 'web-app', 'public');

const WAVE39_FILEREADER_TOOLS = [
  'stem_lab/stem_tool_coding.js',
  'stem_lab/stem_tool_cyberdefense.js',
  'stem_lab/stem_tool_datastudio.js',
  'stem_lab/stem_tool_gamestudio.js',
  'stem_lab/stem_tool_geometryworld.js',
  'stem_lab/stem_tool_music.js',
  'stem_lab/stem_tool_roadready.js',
];

const WAVE39_MIRRORED = [
  'view_misc_modals_module.js',
  'sel_hub/sel_hub_module.js',
  'stem_lab/stem_tool_a11yauditor.js',
  'stem_lab/stem_tool_accesslens.js',
  'stem_lab/stem_tool_alphafold.js',
  'stem_lab/stem_tool_areaperimeter.js',
  'stem_lab/stem_tool_atctower.js',
  'stem_lab/stem_tool_autorepair.js',
  'stem_lab/stem_tool_cellatlas.js',
  'stem_lab/stem_tool_echotrainer.js',
  'stem_lab/stem_tool_firstresponse.js',
  'stem_lab/stem_tool_forge.js',
  'stem_lab/stem_tool_kitchenlab.js',
  'stem_lab/stem_tool_learning_lab.js',
  'stem_lab/stem_tool_pets.js',
  'stem_lab/stem_tool_printingpress.js',
  'stem_lab/stem_tool_ratios.js',
  'stem_lab/stem_tool_renewables.js',
  'stem_lab/stem_tool_simshelf.js',
  'stem_lab/stem_tool_swimlab.js',
  'stem_lab/stem_tool_trajectorycomputing.js',
  'stem_lab/stem_tool_zoomgallery.js',
  ...WAVE39_FILEREADER_TOOLS,
];

describe('Wave 39: STEM/SEL Referrer Privacy, Fetch Timeout & FileReader.onerror Gate', () => {
  it('enforces rel="noopener noreferrer" (zero noopener-only external links) across 100% of stem_lab/ and sel_hub/ JS modules', () => {
    const violations = [];
    for (const dir of ['stem_lab', 'sel_hub']) {
      const fullDir = path.join(ROOT, dir);
      for (const f of fs.readdirSync(fullDir).sort()) {
        if (!/\.js$/i.test(f) || /\.min\.js$|blockly_runtime/.test(f)) continue;
        const rel = `${dir}/${f}`;
        const lines = fs.readFileSync(path.join(fullDir, f), 'utf8').split(/\r?\n/);
        lines.forEach((line, idx) => {
          if (/\brel\s*[:=]\s*['"]noopener['"]/i.test(line)) {
            violations.push(`${rel}:${idx + 1}: ${line.trim().slice(0, 80)}`);
          }
        });
      }
    }
    expect(violations).toEqual([]);
  });

  it('bounds the Harper WASM cache probe in view_misc_modals_source.jsx and view_misc_modals_module.js with an AbortController timeout', () => {
    for (const rel of ['view_misc_modals_source.jsx', 'view_misc_modals_module.js']) {
      const src = fs.readFileSync(path.join(ROOT, rel), 'utf8');
      expect(src, `${rel} missing harperAc AbortController`).toContain('harperAc');
      expect(src, `${rel} missing harperTid clearTimeout cleanup`).toContain('clearTimeout(harperTid)');
    }
  });

  it('attaches reader.onerror handlers to every FileReader import in all 7 Wave 39 STEM tools', () => {
    for (const rel of WAVE39_FILEREADER_TOOLS) {
      const lines = fs.readFileSync(path.join(ROOT, rel), 'utf8').split(/\r?\n/);
      let foundRead = 0;
      lines.forEach((line, idx) => {
        if (!/\breader\.readAs(?:Text|DataURL|ArrayBuffer)\s*\(\s*file\b/.test(line)) return;
        foundRead++;
        let start = idx;
        while (start > Math.max(0, idx - 120) && !lines[start].includes('new FileReader')) start--;
        const block = lines.slice(start, idx + 2).join('\n');
        expect(block, `${rel}:${idx + 1} missing reader.onerror`).toMatch(/\.onerror\s*=/);
      });
      expect(foundRead, `${rel} expected FileReader call`).toBeGreaterThan(0);
    }
  });

  it('keeps all 29 shipped Wave 39 deliverables byte-identical to desktop/web-app/public and all 3 host manifests aligned', () => {
    for (const rel of WAVE39_MIRRORED) {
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
});
