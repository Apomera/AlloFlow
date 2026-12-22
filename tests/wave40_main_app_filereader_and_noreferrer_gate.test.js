import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { indexOfOrThrow } from './helpers/anchored_slice.js';

const require = createRequire(import.meta.url);
const ROOT = path.resolve('.');
const PUBLIC_ROOT = path.join(ROOT, 'desktop', 'web-app', 'public');

const WAVE40_FILEREADER_SOURCES = [
  'host_handlers_source.jsx',
  'remediation_modules/view/05_pdf_audit_view_core.jsx',
  'view_pdf_audit_source.jsx',
  'view_timeline_source.jsx',
];

const WAVE40_MIRRORED = [
  'persona_session_artifact_module.js',
  'host_handlers_module.js',
  'view_pdf_audit_module.js',
  'view_timeline_module.js',
];

describe('Wave 40: Main-App FileReader.onerror & Persona Referrer Privacy Gate', () => {
  it('enforces rel = "noopener noreferrer" (zero noopener-only anchors) in persona_session_artifact source and bundle', () => {
    for (const rel of ['persona_session_artifact_source.jsx', 'persona_session_artifact_module.js']) {
      const src = fs.readFileSync(path.join(ROOT, rel), 'utf8');
      expect(src, `${rel} still has noopener-only rel`).not.toMatch(/\brel\s*=\s*['"]noopener['"]/);
      const matches = src.match(/anchor\.rel\s*=\s*['"]noopener noreferrer['"]/g) || [];
      expect(matches.length, `${rel} should set anchor.rel = 'noopener noreferrer' on both download anchors`).toBeGreaterThanOrEqual(2);
    }
  });

  it('attaches reader.onerror handlers to every FileReader upload in host_handlers, view_pdf_audit, and view_timeline', () => {
    for (const rel of WAVE40_FILEREADER_SOURCES) {
      const text = fs.readFileSync(path.join(ROOT, rel), 'utf8');
      const lines = text.split(/\r?\n/);
      let count = 0;
      lines.forEach((line, idx) => {
        if (!/\breader\.readAs(?:Text|DataURL|ArrayBuffer)\s*\(\s*file\b/.test(line)) return;
        count++;
        if (line.includes('new FileReader')) {
          // Single-line minified handler (e.g., view_timeline_source.jsx)
          const frPos = indexOfOrThrow(line, 'new FileReader');
          const readPos = indexOfOrThrow(line, 'reader.readAs', { from: frPos });
          expect(line.slice(frPos, readPos), `${rel}:${idx + 1} missing reader.onerror`).toMatch(/\.onerror\s*=/);
        } else {
          let start = idx;
          while (start > Math.max(0, idx - 120) && !lines[start].includes('new FileReader')) start--;
          const block = lines.slice(start, idx + 2).join('\n');
          expect(block, `${rel}:${idx + 1} missing reader.onerror`).toMatch(/\.onerror\s*=/);
        }
      });
      expect(count, `${rel} expected FileReader reads`).toBeGreaterThan(0);
    }
  });

  it('keeps all 4 Wave 40 rebuilt bundles byte-identical to desktop/web-app/public and all 3 host manifests aligned', () => {
    for (const rel of WAVE40_MIRRORED) {
      const rootBuf = fs.readFileSync(path.join(ROOT, rel));
      const pubBuf = fs.readFileSync(path.join(PUBLIC_ROOT, rel));
      expect(Buffer.compare(rootBuf, pubBuf), `Public mirror drift: ${rel}`).toBe(0);
    }

    const manifestMod = require('../dev-tools/build_browser_delivery_manifest.cjs');
    const hosts = ['AlloFlowANTI.txt', 'desktop/web-app/src/AlloFlowANTI.txt', 'desktop/web-app/src/App.jsx'];
    const hostTexts = hosts.map((rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8'));
    const ids = hostTexts.map((txt) => manifestMod.readEmbeddedManifest(txt).releaseId);
    expect(ids[0]).toBeTruthy();
    expect(ids[1]).toBe(ids[0]);
    expect(ids[2]).toBe(ids[0]);
    for (const pinnedMod of ['host_handlers_module.js', 'persona_session_artifact_module.js']) {
      const h8 = createHash('sha256').update(fs.readFileSync(path.join(ROOT, pinnedMod))).digest('hex').slice(0, 8);
      // Root AlloFlowANTI.txt loads from CDN with an 8-hex ?v= content-hash pin.
      expect(hostTexts[0], `${hosts[0]} stale ?v= pin for ${pinnedMod}`).toContain(`${pinnedMod}?v=${h8}`);
      // Desktop web-app hosts either load relative ./module.js (local SRI-verified) or carry the matching ?v= pin.
      for (let i = 1; i < hosts.length; i++) {
        const hasPin = hostTexts[i].includes(`${pinnedMod}?v=`);
        if (hasPin) {
          expect(hostTexts[i], `${hosts[i]} stale ?v= pin for ${pinnedMod}`).toContain(`${pinnedMod}?v=${h8}`);
        } else {
          expect(hostTexts[i], `${hosts[i]} missing local load for ${pinnedMod}`).toContain(`./${pinnedMod}`);
        }
      }
    }
  });
});
