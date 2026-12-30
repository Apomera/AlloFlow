/**
 * Wave 51: EPUB 3 / UEB BRF rich-content normalization (unresolved relative images,
 * interactive form controls, and BRF typography) plus PDF core table ARIA / empty-header hardening.
 */
import { describe, it, expect } from 'vitest';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const JSZip = require('jszip');
const Exporters = require('../desktop/mcp/remediation_node_exporters.cjs');
const PdfCore = require('../desktop/mcp/remediation_pdf_core.cjs');

const TINY_PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';

describe('Wave 51: remediation_node_exporters.cjs rich-content normalization', () => {
  it('converts unresolved relative <img> to [Image description: ...] while preserving data-URI images and making EPUB valid', async () => {
    const html = [
      '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Map Doc</title></head><body><main>',
      '<h1>Campus Floor Maps</h1>',
      '<p>Level 1 overview:</p>',
      '<img src="floor_1.webp" alt="Bartle Library floor 1 map">',
      '<img src="decorative-divider.png" alt="">',
      `<img src="${TINY_PNG}" alt="Embedded legend dot">`,
      '</main></body></html>',
    ].join('\n');

    const epub = await Exporters.exportAltFormatNode({ html, title: 'Map Doc', format: 'epub' });
    expect(epub.supported).toBe(true);
    expect(epub.valid).toBe(true);
    expect(epub.structuralErrors).toEqual([]);
    expect(epub.normalizations.imagesReplaced).toBe(2);

    const z = await JSZip.loadAsync(Buffer.from(epub.b64, 'base64'));
    const xhtml = await z.file('OEBPS/content.xhtml').async('string');
    expect(xhtml).not.toContain('floor_1.webp');
    expect(xhtml).not.toContain('decorative-divider.png');
    expect(xhtml).toContain('[Image description: Bartle Library floor 1 map]');
    expect(xhtml).toContain('images/img-1.png');

    // Opt-out preserves raw relative image untouched
    const rawCheck = Exporters.normalizeHtmlForAltFormatExport(html, { format: 'epub', normalizeRichContent: false });
    expect(rawCheck.html).toContain('floor_1.webp');
    expect(rawCheck.stats.imagesReplaced).toBe(0);
  });

  it('renders interactive form controls as readable [Fill-in], [Checkbox], and [Option] markers in EPUB & BRF without leaking scripts', async () => {
    const html = [
      '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Intake Form</title></head><body><main>',
      '<h1>Student Intake Form</h1>',
      '<form>',
      '  <div><label for="full-name">Full Name</label><input id="full-name" type="text"></div>',
      '  <div><label for="email">Email Address</label><input id="email" type="email"></div>',
      '  <div><label for="dob">Date of Birth</label><input id="dob" type="date"></div>',
      '  <div><label for="phone">Phone</label><input id="phone" type="tel"></div>',
      '  <div><label><input type="checkbox" checked> I agree to terms</label></div>',
      '  <div><label><input type="radio" name="term" value="fall"> Fall Semester</label></div>',
      '  <div><label for="dept">Department</label><select id="dept"><option value="">-- Select --</option><option>Psychology</option><option selected>Biology</option></select></div>',
      '  <div><label for="notes">Notes</label><textarea id="notes">Bring photo ID</textarea></div>',
      '  <input type="hidden" name="csrf" value="abc">',
      '  <table><tbody><tr><th><label for="tbl-id">Student ID</label></th><td><input id="tbl-id" type="text"></td></tr></tbody></table>',
      '</form>',
      '<script>window.evil = true;</script>',
      '</main></body></html>',
    ].join('\n');

    const epub = await Exporters.exportAltFormatNode({ html, title: 'Intake Form', format: 'epub' });
    expect(epub.valid).toBe(true);
    expect(epub.normalizations.controlsReplaced).toBe(9);
    const z = await JSZip.loadAsync(Buffer.from(epub.b64, 'base64'));
    const xhtml = await z.file('OEBPS/content.xhtml').async('string');
    expect(xhtml).not.toContain('<script');
    expect(xhtml).toContain('[Fill-in: Full Name]');
    expect(xhtml).toContain('[Fill-in: Email Address]');
    expect(xhtml).toContain('[Fill-in: Date of Birth]');
    expect(xhtml).toContain('[Fill-in: Phone]');
    expect(xhtml).toContain('[Checkbox (checked): I agree to terms]');
    expect(xhtml).toContain('[Option: Fall Semester]');
    expect(xhtml).toContain('[Fill-in: Department (Biology)]');
    expect(xhtml).toContain('[Fill-in: Notes: Bring photo ID]');
    // Table-cell label in <th> stays intact (not hollowed out)
    expect(xhtml).toContain('Student ID');
    expect(xhtml).toContain('[Fill-in: Student ID]');

    const brf = await Exporters.exportAltFormatNode({ html, title: 'Intake Form', format: 'brf' });
    expect(brf.droppedCharacters).toBe(0);
    expect(brf.brf).toContain('FILL-IN');
    expect(brf.brf).toContain('CHECKBOX');
    expect(brf.brf).toContain('OPTION');
  });

  it('normalizes dropped Unicode typography/bullets/checkboxes/arrows before UEB Grade-1 BRF export', async () => {
    const html = [
      '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Symbols</title></head><body><main>',
      '<h1>Checklist &amp; Arrows</h1>',
      '<p>Item:\u00A0“test”—it’s 2026–2027…\u200B • ½\u202Fcup 3\u20444 cup ↑ ↓ → ← ▸ ▪ □ ☐ ☑ ✓ ✔</p>',
      '</main></body></html>',
    ].join('\n');

    const brf = await Exporters.exportAltFormatNode({ html, title: 'Symbols', format: 'brf' });
    expect(brf.supported).toBe(true);
    expect(brf.droppedCharacters).toBe(0);
    expect(brf.normalizations.typographyCharsNormalized).toBeGreaterThanOrEqual(10);
    expect(brf.brf).toContain('UP');
    expect(brf.brf).toContain('DOWN');
    expect(brf.brf).toContain('CHECKED');

    const inspected = Exporters.inspectBrailleExportNode({ html });
    expect(inspected.supported).toBe(true);
    expect(inspected.omissionSummary.droppedCount).toBe(0);
    expect(inspected.reviewRequired).toBe(false);
  });
});

describe('Wave 51: remediation_pdf_core.cjs table ARIA and empty header hardening', () => {
  it('converts empty <th> cells to <td>, strips nested role="table"/"grid", and fills empty scope="" without breaking complex H43 tables', () => {
    const raw = [
      '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>Table Edge</title></head><body><main>',
      '<table>',
      '  <thead><tr><th scope="col">&nbsp;</th><th scope="">Fall 2026</th><th>Spring 2027</th></tr></thead>',
      '  <tbody><tr><th scope="row">Enrollment</th><td><div role="table"><span role="grid">120</span></div></td><td>135</td></tr></tbody>',
      '</table>',
      '<table>',
      '  <thead>',
      '    <tr><th rowspan="2"></th><th colspan="2">Term Totals</th></tr>',
      '    <tr><th>Fall</th><th>Spring</th></tr>',
      '  </thead>',
      '  <tbody><tr><th>Math</th><td>40</td><td>45</td></tr></tbody>',
      '</table>',
      '</main></body></html>',
    ].join('\n');

    const out = PdfCore.prepareHtmlForChromiumPdf(raw, { title: 'Table Edge', lang: 'en' }).html;
    // Empty top-left <th> cells converted to <td> (preserving rowspan="2" on complex table!)
    expect(out).not.toMatch(/<th\b[^>]*>\s*(?:&nbsp;)?\s*<\/th>/i);
    expect(out).toMatch(/<td[^>]*>\s*&nbsp;\s*<\/td>/i);
    expect(out).toMatch(/<td\s+rowspan="2"\s*><\/td>/i);
    // Empty scope="" filled with scope="col", missing scope filled with scope="col"
    expect(out).toContain('<th scope="col">Fall 2026</th>');
    expect(out).toContain('<th scope="col">Spring 2027</th>');
    // Conflicting nested role="table" / role="grid" stripped inside real semantic <table>
    expect(out).not.toMatch(/<(?:div|span)\b[^>]*role="(?:table|grid)"/i);
    // Complex H43 id + headers table association still intact
    expect(out).toMatch(/headers="[^"]+"/i);
  });
});
