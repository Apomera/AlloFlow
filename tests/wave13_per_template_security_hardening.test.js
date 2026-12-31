import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const ROOT = process.cwd();
const STRICT_CSP_RE = /default-src \\?'none\\?'; style-src \\?'unsafe-inline\\?'; (?:object-src \\?'none\\?'; )?base-uri \\?'none\\?'; form-action \\?'none\\?';/;

describe('Wave 13: Per-template CSP, no-referrer, and opener-isolation security hardening', () => {
  it('hardens every HTML export template in teacher_source.jsx and teacher_module.js with strict CSP and no-referrer', () => {
    const src = readFileSync(resolve(ROOT, 'teacher_source.jsx'), 'utf8');
    const lines = src.split('\n');
    const missing = [];
    lines.forEach((line, idx) => {
      if (/<!doctype html>/i.test(line) && !/DOMParser|parseFromString/i.test(line)) {
        const win = lines.slice(idx, Math.min(lines.length, idx + 8)).join(' ');
        if (!/Content-Security-Policy/i.test(win) || !/no-referrer/i.test(win)) {
          missing.push(idx + 1);
        }
      }
    });
    expect(missing).toEqual([]);

    const built = readFileSync(resolve(ROOT, 'teacher_module.js'), 'utf8');
    const downloadStart = built.indexOf('_tdDownloadHtmlDocument');
    expect(downloadStart).toBeGreaterThan(-1);
    const downloadSlice = built.slice(downloadStart, downloadStart + 900);
    expect(downloadSlice).toMatch(STRICT_CSP_RE);
    expect(downloadSlice).toContain('no-referrer');
  });

  it('hardens note_taking_templates_module.js notebook print and study packet exports without inline print scripts', () => {
    const built = readFileSync(resolve(ROOT, 'note_taking_templates_module.js'), 'utf8');
    const printIdx = built.indexOf('function _notebookPrintDocument');
    expect(printIdx).toBeGreaterThan(-1);
    const printSlice = built.slice(printIdx, printIdx + 1600);
    expect(printSlice).toMatch(STRICT_CSP_RE);
    expect(printSlice).toContain('no-referrer');
    expect(printSlice).not.toMatch(/<script\b/i);

    const studyIdx = built.indexOf('function _notebookStudyPacketHtml');
    expect(studyIdx).toBeGreaterThan(-1);
    // The packet builder grew (07ab565373); slice to the next top-level function so its CSP stays in scope.
    const studyEnd = built.indexOf('\nfunction ', studyIdx + 10);
    expect(studyEnd).toBeGreaterThan(studyIdx);
    const studySlice = built.slice(studyIdx, studyEnd);
    expect(studySlice).toMatch(STRICT_CSP_RE);
    expect(studySlice).toContain('no-referrer');

    expect(built).toContain('popup.focus();');
    expect(built).toContain('popup.print();');
  });

  it('hardens view_export_preview_module.js suggestion preview srcdoc with strict CSP and no-referrer', () => {
    const built = readFileSync(resolve(ROOT, 'view_export_preview_module.js'), 'utf8');
    const idx = built.indexOf('function _builderSuggestionPreviewSrcDoc');
    expect(idx).toBeGreaterThan(-1);
    const slice = built.slice(idx, idx + 900);
    expect(slice).toMatch(
      /default-src \\?'none\\?'; style-src \\?'unsafe-inline\\?'; img-src data: blob:; base-uri \\?'none\\?'; form-action \\?'none\\?';/
    );
    expect(slice).toContain('no-referrer');
  });

  it('hardens view_pdf_audit_module.js Accessibility Review Dashboard and Plain Language Summary without inline onclick print handlers', () => {
    const built = readFileSync(resolve(ROOT, 'view_pdf_audit_module.js'), 'utf8');

    const dashIdx = built.indexOf('Accessibility Review Dashboard</title>');
    expect(dashIdx).toBeGreaterThan(-1);
    const dashHead = built.slice(Math.max(0, dashIdx - 400), dashIdx + 100);
    expect(dashHead).toMatch(STRICT_CSP_RE);
    expect(dashHead).toContain('no-referrer');
    expect(built).toContain('data-pdf-audit-print-btn="true"');

    const sumIdx = built.indexOf('Plain Language Summary:');
    expect(sumIdx).toBeGreaterThan(-1);
    const sumHead = built.slice(Math.max(0, sumIdx - 400), sumIdx + 100);
    expect(sumHead).toMatch(STRICT_CSP_RE);
    expect(sumHead).toContain('no-referrer');
    expect(built).toContain('data-pdf-summary-print-btn="true"');
  });

  it('immediately severs window.opener on every pre-opened blank print window in export_handlers_module.js', () => {
    const built = readFileSync(resolve(ROOT, 'export_handlers_module.js'), 'utf8');
    const lines = built.split('\n');
    const preopenLines = [];
    lines.forEach((line, idx) => {
      const pair = lines.slice(idx, idx + 2).join(' ');
      if (/_preopenedPrintWindow\s*=/.test(line) && /window\.open\s*\(/.test(pair)) {
        preopenLines.push(idx);
        const nextThree = lines.slice(idx, idx + 4).join(' ');
        expect(nextThree).toContain('_preopenedPrintWindow.opener = null');
      }
    });
    expect(preopenLines.length).toBeGreaterThanOrEqual(2);
  });
});
