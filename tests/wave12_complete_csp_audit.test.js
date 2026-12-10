import { describe, expect, it } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const ROOT = process.cwd();

describe('Wave 12: Complete workspace HTML export CSP & no-referrer audit', () => {
  it('hardens export_module.js IMS CC, Storybook Reader, and Flashcard Study Sheet exports', () => {
    const built = readFileSync(resolve(ROOT, 'export_module.js'), 'utf8');
    // IMS CC static resource page (zero executable scripts)
    // fec534c0da added object-src 'none'; connect-src 'none' to both policies.
    expect(built).toContain(
      "default-src 'none'; style-src 'unsafe-inline'; img-src data: blob: https:; media-src data: blob:; object-src 'none'; connect-src 'none'; base-uri 'none'; form-action 'none';"
    );
    // Interactive Storybook Reader & Flashcard Study Sheet (locked network/frame/base/form CSP)
    const interactiveCsp =
      "default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; img-src data: blob: https:; media-src data: blob:; object-src 'none'; connect-src 'none'; base-uri 'none'; form-action 'none';";
    const matches = built.split(interactiveCsp).length - 1;
    expect(matches).toBeGreaterThanOrEqual(2);
    expect(built).toContain('<meta name="referrer" content="no-referrer">');
  });

  it('hardens view_adventure_module.js Adventure Writing/Decision Portfolio HTML export', () => {
    const built = readFileSync(resolve(ROOT, 'view_adventure_module.js'), 'utf8');
    // 674ad195a5 allows data: images and adds object-src 'none'.
    expect(built).toMatch(
      /default-src \\?'none\\?'; style-src \\?'unsafe-inline\\?'; img-src data:; base-uri \\?'none\\?'; form-action \\?'none\\?'; object-src \\?'none\\?';/
    );
    expect(built).toContain('<meta name="referrer" content="no-referrer">');
  });

  it('hardens host_handlers_module.js Word Search and Class QR Code print sheets', () => {
    const built = readFileSync(resolve(ROOT, 'host_handlers_module.js'), 'utf8');
    expect(built).toMatch(
      /default-src \\?'none\\?'; style-src \\?'unsafe-inline\\?'; base-uri \\?'none\\?'; form-action \\?'none\\?';/
    );
    expect(built).toMatch(
      /default-src \\?'none\\?'; style-src \\?'unsafe-inline\\?'; img-src data:; base-uri \\?'none\\?'; form-action \\?'none\\?';/
    );
    expect(built).toContain('<meta name="referrer" content="no-referrer">');
  });

  it('enforces 100% Content-Security-Policy coverage across every standalone HTML exporter in the workspace', () => {
    // Files that only reference `<!DOCTYPE html>` for DOMParser parsing/re-serialization (not standalone document exports)
    const domParserOnly = new Set([
      'immersive_reader_source.jsx',
      'resource_image_controls_source.jsx',
    ]);
    const candidates = readdirSync(ROOT).filter(
      f =>
        (f.endsWith('_source.jsx') ||
          f.endsWith('_source.js') ||
          f === 'export_module.js' ||
          f === 'export_handlers_module.js') &&
        !f.startsWith('_tmp') &&
        !domParserOnly.has(f),
    );
    const missingCsp = [];
    const missingNoReferrer = [];
    for (const file of candidates) {
      const text = readFileSync(resolve(ROOT, file), 'utf8');
      if (/<!DOCTYPE html>/i.test(text)) {
        if (!/Content-Security-Policy/i.test(text)) missingCsp.push(file);
        if (!/no-referrer/i.test(text)) missingNoReferrer.push(file);
      }
    }
    expect(missingCsp).toEqual([]);
    expect(missingNoReferrer).toEqual([]);
  });

  it('hardens doc_pipeline_module.js Batch Accessibility Report and Accessibility Audit Report with strict CSP and no-referrer', () => {
    const built = readFileSync(resolve(ROOT, 'doc_pipeline_module.js'), 'utf8');
    const strictCspRe = /default-src \\?'none\\?'; style-src \\?'unsafe-inline\\?'; base-uri \\?'none\\?'; form-action \\?'none\\?';/;

    const batchIdx = built.indexOf('<title>Batch Accessibility Report</title>');
    expect(batchIdx).toBeGreaterThan(-1);
    const batchHead = built.slice(Math.max(0, batchIdx - 320), batchIdx + 60);
    expect(batchHead).toMatch(strictCspRe);
    expect(batchHead).toContain('no-referrer');

    const auditIdx = built.indexOf('<title>Accessibility Audit Report -');
    expect(auditIdx).toBeGreaterThan(-1);
    const auditHead = built.slice(Math.max(0, auditIdx - 320), auditIdx + 60);
    expect(auditHead).toMatch(strictCspRe);
    expect(auditHead).toContain('no-referrer');
  });
});
