import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(__dirname, '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

function extractCsp(html, label) {
  const m = html.match(/<meta\s+http-equiv="Content-Security-Policy"\s+content="([^"]+)"/i);
  expect(m, `${label} missing CSP meta tag`).toBeTruthy();
  return m[1];
}

describe('Wave 29 — Remaining Shipped Standalone HTML CSP, Referrer & Practice Portal Hardening Gate', () => {
  it('all 30 Teacher Guide HTML pages (guide/*.html) carry exact-fit CSP and no-referrer (online pages forbid unsafe-inline scripts)', () => {
    const guideDir = path.join(ROOT, 'guide');
    const pages = fs.readdirSync(guideDir).filter((f) => /\.html$/i.test(f)).sort();
    expect(pages.length).toBeGreaterThanOrEqual(28);
    expect(pages).toContain('index.html');
    expect(pages).toContain('offline.html');

    for (const name of pages) {
      const html = read(path.join('guide', name));
      expect(html, `guide/${name}`).toContain('<meta name="referrer" content="no-referrer">');
      const csp = extractCsp(html, `guide/${name}`);
      expect(csp, `guide/${name}`).toContain("default-src 'none'");
      expect(csp, `guide/${name}`).toContain("connect-src 'self'");
      expect(csp, `guide/${name}`).toContain("base-uri 'none'");
      expect(csp, `guide/${name}`).toContain("object-src 'none'");
      const hasInlineScript = [...html.matchAll(/<script\b(?![^>]*\bsrc\s*=)(?![^>]*type\s*=\s*["']application\/(?:json|ld\+json)["'])[^>]*>([\s\S]*?)<\/script>/gi)]
        .some((m) => m[1].trim().length > 0);
      if (hasInlineScript) {
        expect(csp, `guide/${name}`).toContain("script-src 'self' 'unsafe-inline'");
      } else {
        expect(csp, `guide/${name} should not allow unsafe-inline scripts`).toMatch(/script-src 'self';/);
      }
    }
  });

  it('school-rewards-practice.html carries exact-fit CSP, no-referrer, guarded localStorage, and prototype-safe JSON.parse', () => {
    const html = read('school-rewards-practice.html');
    expect(html).toContain('<meta name="referrer" content="no-referrer">');
    const csp = extractCsp(html, 'school-rewards-practice.html');
    expect(csp).toContain("default-src 'none'");
    expect(csp).toContain("connect-src 'self' https://alloflow-cdn.pages.dev");
    expect(csp).toContain("img-src 'self' data: blob:");
    expect(csp).toContain("base-uri 'none'");
    expect(csp).toContain("object-src 'none'");

    // Guarded tourCustom localStorage read & prototype-safe revivers in wrapper scripts
    expect(html).toContain("tourCustom=(function(){try{return !!localStorage.getItem(P.tourKey)}catch(e){return false}})()");
    expect(html).toMatch(/function readJson\(key,fallback\)\{try\{var v=JSON\.parse\(localStorage\.getItem\(key\)\|\|'null',function\(k,val\)\{return\(k==='__proto__'\|\|k==='constructor'\|\|k==='prototype'\)\?undefined:val\}\)/);
    expect(html).toMatch(/function readTour\(\)\{try\{var t=JSON\.parse\(localStorage\.getItem\(P\.tourKey\)\|\|'null',function\(k,v\)\{return\(k==='__proto__'\|\|k==='constructor'\|\|k==='prototype'\)\?undefined:v\}\)/);
    expect(html).toMatch(/var data=JSON\.parse\(String\(reader\.result\|\|''\),function\(k,v\)\{return\(k==='__proto__'\|\|k==='constructor'\|\|k==='prototype'\)\?undefined:v\}\)/);
  });

  it('geometry_world_demo.html, changelog.html, launch.html, ways-to-use.html, and library.html carry exact-fit CSP and no-referrer', () => {
    const specs = [
      { file: 'geometry_world_demo.html', connect: "connect-src 'none'", form: "form-action 'none'" },
      { file: 'changelog.html', connect: "connect-src 'self'", form: "form-action 'none'" },
      { file: 'launch.html', connect: "connect-src 'self'", form: "form-action 'none'" },
      { file: 'ways-to-use.html', connect: "connect-src 'self'", form: "form-action 'none'", font: "font-src 'self'" },
      { file: 'library.html', connect: "connect-src 'self' https://raw.githubusercontent.com", form: "form-action 'self'", font: "font-src 'self'" },
    ];
    for (const s of specs) {
      const html = read(s.file);
      expect(html, s.file).toContain('<meta name="referrer" content="no-referrer">');
      const csp = extractCsp(html, s.file);
      expect(csp, s.file).toContain("default-src 'none'");
      expect(csp, s.file).toContain(s.connect);
      expect(csp, s.file).toContain(s.form);
      expect(csp, s.file).toContain("base-uri 'none'");
      expect(csp, s.file).toContain("object-src 'none'");
      if (s.font) expect(csp, s.file).toContain(s.font);
    }

    // changelog.html JSON.parse includes prototype-pollution reviver
    const changelog = read('changelog.html');
    expect(changelog).toMatch(/JSON\.parse\s*\(\s*text\s*,[\s\S]*?"__proto__"[\s\S]*?"constructor"[\s\S]*?"prototype"/);
  });

  it('all 7 mirrored Wave 29 standalone HTML deliverables match desktop/web-app/public byte-for-byte', () => {
    const mirrored = [
      'guide/offline.html',
      'school-rewards-practice.html',
      'geometry_world_demo.html',
      'changelog.html',
      'launch.html',
      'ways-to-use.html',
      'library.html',
    ];
    for (const rel of mirrored) {
      expect(read(path.join('desktop', 'web-app', 'public', rel)), `${rel} mirror drift`).toBe(read(rel));
    }
  });
});
