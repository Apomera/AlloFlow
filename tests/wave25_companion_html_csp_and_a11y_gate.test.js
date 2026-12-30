import { describe, expect, it } from 'vitest';
import { indexOfOrThrow } from './helpers/anchored_slice.js';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const ROOT = process.cwd();
const PUBLIC_DIR = path.join(ROOT, 'desktop', 'web-app', 'public');

function readRootAndVerifyMirror(relPath) {
  const rootBuf = fs.readFileSync(path.join(ROOT, relPath));
  const pubBuf = fs.readFileSync(path.join(PUBLIC_DIR, relPath));
  expect(pubBuf.equals(rootBuf)).toBe(true);
  return rootBuf.toString('utf8');
}

describe('Wave 25: Shipped companion HTML CSP, safe JSON parsing & WCAG 2.1 AA parity gates', () => {
  it('enforces zero-network CSP and prototype-safe _sbSafeParse in storage_bridge.html (and public mirror)', () => {
    const html = readRootAndVerifyMirror('storage_bridge.html');
    expect(html).toMatch(/<html\b[^>]*lang=["']en["']/i);
    expect(html).toMatch(/<meta\b[^>]*name=["']referrer["'][^>]*content=["']no-referrer["']/i);
    const cspMatch = html.match(/<meta\b[^>]*http-equiv=["']Content-Security-Policy["'][^>]*content="([^"]+)"/i);
    expect(cspMatch).toBeTruthy();
    const csp = cspMatch[1];
    expect(csp).toContain("default-src 'none'");
    expect(csp).toContain("connect-src 'none'");
    expect(csp).toContain("object-src 'none'");
    expect(csp).toContain("form-action 'none'");
    expect(csp).toContain("base-uri 'none'");

    const fnIdx = html.indexOf('function _sbSafeParse(');
    expect(fnIdx).toBeGreaterThan(-1);
    const fnSlice = html.slice(fnIdx, indexOfOrThrow(html, 'function getBridgeVerifier('));
    const parseFn = vm.runInNewContext(`${fnSlice}\n_sbSafeParse;`, {});
    const poisoned = '{"__proto__":{"w25SbPolluted":true},"constructor":{"prototype":{"w25SbPolluted2":true}},"kind":"pwhash"}';
    const parsed = parseFn(poisoned);
    expect(parsed.kind).toBe('pwhash');
    expect(Object.prototype.hasOwnProperty.call(parsed, '__proto__')).toBe(false);
    expect(Object.prototype.hasOwnProperty.call(parsed, 'constructor')).toBe(false);
    expect(({}).w25SbPolluted).toBeUndefined();
    expect(({}).w25SbPolluted2).toBeUndefined();
  });

  it('enforces strict script-src self (zero unsafe-inline scripts) CSP across Kitchen Lab & Life Skills Outing apps', () => {
    const strictScriptSelfPages = [
      'stem_lab/kitchen_studio/index.html',
      'stem_lab/kitchen_studio/recipe_lab.html',
      'stem_lab/kitchen_studio/recipe_lab_avatar.html',
      'stem_lab/kitchen_studio/recipe_lab_investigation.html',
      'life_skills_outing/life_skills_outing.html',
    ];
    for (const rel of strictScriptSelfPages) {
      const html = readRootAndVerifyMirror(rel);
      expect(html, rel).toMatch(/<html\b[^>]*lang=["']en["']/i);
      expect(html, rel).toMatch(/<meta\b[^>]*name=["']referrer["'][^>]*content=["']no-referrer["']/i);
      const cspMatch = html.match(/<meta\b[^>]*http-equiv=["']Content-Security-Policy["'][^>]*content="([^"]+)"/i);
      expect(cspMatch, rel).toBeTruthy();
      const csp = cspMatch[1];
      expect(csp, rel).toMatch(/script-src\s+'self'\s*;/);
      expect(csp, rel).toContain("object-src 'none'");
      expect(csp, rel).toContain("base-uri 'none'");
      expect(csp, rel).toContain("form-action 'none'");
    }
  });

  it('enforces CSP, no-referrer, and core landmarks across all 6 Life Skills 3D companion apps', () => {
    const labs = [
      'life_skills_capstone/life_skills_capstone.html',
      'life_skills_kitchen/life_skills_kitchen.html',
      'life_skills_laundry/life_skills_laundry.html',
      'life_skills_repair/life_skills_repair.html',
      'life_skills_safety/life_skills_safety.html',
      'life_skills_transit/life_skills_transit.html',
    ];
    for (const rel of labs) {
      const html = readRootAndVerifyMirror(rel);
      expect(html, rel).toMatch(/<html\b[^>]*lang=["']en["']/i);
      expect(html, rel).toMatch(/<meta\b[^>]*name=["']referrer["'][^>]*content=["']no-referrer["']/i);
      expect(html, rel).toMatch(/<meta\b[^>]*http-equiv=["']Content-Security-Policy["']/i);
      expect(html, rel).toMatch(/object-src\s+'none'/);
      expect(html, rel).toMatch(/form-action\s+'none'/);
      expect(html, rel).toMatch(/<main\b|role=["']main["']/i);
      expect(html, rel).toMatch(/:focus-visible/i);
      expect(html, rel).toMatch(/prefers-reduced-motion/i);
    }
  });

  it('enforces zero-network CSP and WCAG baseline across all 4 shipped educator manuals and quick cards', () => {
    const manuals = [
      'docs/dynamic_assessment_guide.html',
      'educator-evaluation-manual.html',
      'school-rewards-manual.html',
      'school-rewards-quick-cards.html',
    ];
    for (const rel of manuals) {
      const html = readRootAndVerifyMirror(rel);
      expect(html, rel).toMatch(/<html\b[^>]*lang=["']en["']/i);
      expect(html, rel).toMatch(/<meta\b[^>]*name=["']referrer["'][^>]*content=["']no-referrer["']/i);
      const cspMatch = html.match(/<meta\b[^>]*http-equiv=["']Content-Security-Policy["'][^>]*content="([^"]+)"/i);
      expect(cspMatch, rel).toBeTruthy();
      expect(cspMatch[1], rel).toContain("connect-src 'none'");
      expect(cspMatch[1], rel).toContain("object-src 'none'");
      expect(cspMatch[1], rel).toContain("form-action 'none'");
      expect(html, rel).toMatch(/<main\b|role=["']main["']/i);
      expect(html, rel).toMatch(/:focus-visible/i);
      expect(html, rel).toMatch(/prefers-reduced-motion/i);
    }
  });

  it('enforces CSP, no-referrer, <html lang>, <title>, viewport, and explicit button types across core shipped standalone HTML apps', () => {
    const coreCompanions = [
      'storage_bridge.html',
      'classroom-import.html',
      'educator-evaluation.html',
      'it_coach/it_coach.html',
      'whiteboard/whiteboard.html',
      'text_inquiry/text_inquiry.html',
      'zoom_gallery/zoom_gallery.html',
      'data_lab/data_lab.html',
      'allo_sheet/allo_sheet.html',
      'packets.html',
    ];
    for (const rel of coreCompanions) {
      const html = fs.readFileSync(path.join(ROOT, rel), 'utf8');
      expect(html, rel).toMatch(/<html\b[^>]*lang=/i);
      expect(html, rel).toMatch(/<title\b[^>]*>[^<]+<\/title>/i);
      expect(html, rel).toMatch(/<meta\b[^>]*name=["']viewport["']/i);
      expect(html, rel).toMatch(/<meta\b[^>]*name=["']referrer["'][^>]*content=["']no-referrer["']/i);
      expect(html, rel).toMatch(/<meta\b[^>]*http-equiv=["']Content-Security-Policy["']/i);

      const noScripts = html.replace(/<script\b[\s\S]*?<\/script>/gi, '');
      const missingType = [];
      for (const bm of noScripts.matchAll(/<button\b([^>]*)>/gi)) {
        if (!/\btype\s*=/i.test(bm[1])) missingType.push(bm[0].slice(0, 60));
      }
      expect(missingType, `${rel} <button> missing type=`).toEqual([]);
    }

    // Shared companion stylesheets retain focus-visible, reduced-motion, and forced-colors
    for (const cssRel of ['packets.css', 'allo_sheet/allo_sheet.css', 'life_skills_outing/outing.css']) {
      const css = fs.readFileSync(path.join(ROOT, cssRel), 'utf8');
      expect(css, cssRel).toMatch(/:focus-visible/);
      expect(css, cssRel).toMatch(/prefers-reduced-motion/);
      expect(css, cssRel).toMatch(/forced-colors/);
    }
  });
});
