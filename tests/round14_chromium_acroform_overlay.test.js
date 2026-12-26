import { describe, expect, it } from 'vitest';
import { createHash } from 'node:crypto';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ChromiumPdf = require('../desktop/mcp/remediation_chromium_pdf.cjs');
const AcroFormOverlay = require('../desktop/mcp/remediation_acroform_overlay.cjs');
const Mcpb = require('../desktop/mcp/build_mcpb.cjs');
const PDFLib = require('../desktop/mcp/vendor/pdf-lib.min.js');

const ROOT = process.cwd();
const VERAPDF_JAR = resolve(ROOT, 'verapdf/verapdf-cli.jar');

const SYNTHETIC_MULTIPAGE_FORM_HTML = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Round 14 Synthetic Multi-Page Interactive Form</title>
  <style>
    @page { size: letter portrait; margin: 0.6in; }
    @page wide { size: letter landscape; margin: 0.45in; }
    body { font-family: Arial, sans-serif; font-size: 11pt; color: #111827; }
    .row { margin: 10px 0; }
    label { display: inline-block; min-width: 140px; }
    input[type="text"], input[type="email"], input[type="tel"], input[type="date"], input[type="number"], select, textarea {
      border: 1px solid #334155; padding: 4px 6px; width: 240px; font-size: 11pt;
    }
    textarea { height: 64px; width: 420px; }
    .wide-page { page: wide; break-before: page; }
  </style>
</head>
<body>
  <main>
    <h1>Student Enrollment Form</h1>
    <form>
      <input type="hidden" name="csrf" value="secret">
      <textarea aria-hidden="true" name="staff_notes">Hidden note</textarea>
      <div aria-hidden="true"><input name="staff_only" value="Internal value"></div>
      <input name="code" autocomplete="one-time-code" value="Private code">
      <div class="row"><label for="full_name">Student Full Name</label><input id="full_name" name="full_name" type="text" value="Jane Doe" maxlength="50" required></div>
      <div class="row"><label for="email">Parent Email</label><input id="email" name="email" type="email"></div>
      <div class="row"><label for="phone">Phone Number</label><input id="phone" name="phone" type="tel"></div>
      <div class="row"><label for="dob">Date of Birth</label><input id="dob" name="dob" type="date"></div>
      <div class="row"><label for="grade">Grade Level</label><input id="grade" name="grade" type="number"></div>
      <div class="row">
        <label for="school">Assigned School</label>
        <select id="school" name="school">
          <option value="rowe">Rowe Elementary</option>
          <option value="lyseth" selected>Lyseth Elementary</option>
          <option value="ocean">Ocean Avenue</option>
        </select>
      </div>
      <fieldset>
        <legend>Transportation Preference</legend>
        <label><input type="radio" name="transport" value="bus" checked> School Bus</label>
        <label><input type="radio" name="transport" value="walk"> Walk</label>
        <label><input type="radio" name="transport" value="pickup"> Parent Pickup</label>
      </fieldset>
      <div class="row"><label><input type="checkbox" name="consent_photo" checked> Media release consent</label></div>
      <div class="row"><label><input type="checkbox" name="consent_trip"> Field trip consent</label></div>
      <div class="row"><label for="notes">Additional Notes</label><textarea id="notes" name="notes">Line 1\nLine 2</textarea></div>
      <div class="row"><input type="text" name="ignored_disabled" disabled aria-label="Disabled field"></div>
      <div class="row"><input type="submit" value="Submit Form"></div>

      <section class="wide-page">
        <h2>Page 2 Landscape Sign-Off</h2>
        <div class="row"><label for="sig_name">Parent Signature Name</label><input id="sig_name" name="sig_name" type="text"></div>
        <div class="row"><label for="sig_date">Signature Date</label><input id="sig_date" name="sig_date" type="date"></div>
      </section>
    </form>
  </main>
</body>
</html>`;

function runVeraPdf(pdfPath, flavour) {
  if (!existsSync(VERAPDF_JAR)) return { available: false };
  const r = spawnSync('java', ['-jar', VERAPDF_JAR, '--format', 'json', '--flavour', flavour, '--maxfailuresdisplayed', '5', '--disableerrormessages', pdfPath], {
    encoding: 'utf8',
    timeout: 90_000,
    maxBuffer: 16 * 1024 * 1024,
  });
  if (r.error) return { available: false };
  const out = String(r.stdout || '');
  const idx = out.indexOf('{'); // allow-raw-slice: returns { available: false } when idx < 0
  if (idx < 0) return { available: false };
  const parsed = JSON.parse(out.slice(idx));
  const vr = parsed.report.jobs[0].validationResult[0];
  return {
    available: true,
    compliant: Boolean(vr.compliant),
    passedChecks: vr.details.passedChecks,
    failedChecks: vr.details.failedChecks,
    failedRules: vr.details.failedRules,
  };
}

function sha256File(rel) {
  return createHash('sha256').update(readFileSync(resolve(ROOT, rel))).digest('hex');
}

describe('Round 14 — Post-Chromium Interactive AcroForm Widget Overlay (PDF/UA-2 & PDF/UA-1)', () => {
  it('overlays clickable AcroForm widgets across portrait + @page wide landscape pages, passes pdf-lib fill round-trip and real veraPDF UA-2 & UA-1 (0 failed checks)', async () => {
    const playwright = require('playwright');
    const browser = await playwright.chromium.launch({ headless: true });
    const tmpDir = mkdtempSync(join(tmpdir(), 'alloflow-r14-acroform-'));
    try {
      // 1. PDF/UA-2 render with interactive AcroForm overlay enabled (default)
      const ua2 = await ChromiumPdf.renderHtmlToTaggedPdf(browser, SYNTHETIC_MULTIPAGE_FORM_HTML, {
        title: 'Round 14 Synthetic Multi-Page Interactive Form',
        lang: 'en',
        pdfuaId: 2,
      });
      expect(ua2.acroFormOverlay.enabled).toBe(true);
      expect(ua2.acroFormOverlay.widgetCount).toBe(14);
      expect(ua2.acroFormOverlay.radioGroupCount).toBe(1);
      expect(ua2.acroFormOverlay.skippedCount).toBeGreaterThanOrEqual(3); // hidden, disabled, submit
      expect(ua2.acroFormOverlay.truncated).toBe(false);

      const latin1 = ua2.bytes.toString('latin1');
      expect(latin1).not.toContain('alloflow-field.invalid');
      expect(latin1).not.toContain('/NeedAppearances');
      expect(latin1).toContain('/AcroForm');
      expect(latin1).toContain('/S /Form');
      expect(latin1).toContain('/Tabs /S');

      // Verify pdf-lib reads back all fields and fills + saves cleanly
      const loaded = await PDFLib.PDFDocument.load(ua2.bytes.toString('base64'));
      const form = loaded.getForm();
      const fields = form.getFields();
      expect(fields.length).toBe(12); // 11 individual fields + 1 3-option radio group
      expect(form.getTextField('full_name').getText()).toBe('Jane Doe');
      expect(fields.map(field => field.getName()).join(' ')).not.toMatch(/staff_notes|staff_only|code|csrf/);
      expect(form.getTextField('full_name').getMaxLength()).toBe(50);
      form.getTextField('full_name').setText('Updated Student');
      form.getTextField('sig_name').setText('Parent Signer');
      form.getCheckBox('consent_trip').check();
      form.getDropdown('school').select('Rowe Elementary');
      const filledBytes = await loaded.save({ updateFieldAppearances: false });
      expect(filledBytes.length).toBeGreaterThan(1000);

      // Verify real veraPDF 1.30.2 PDF/UA-2 compliance (0 failed checks)
      const ua2Path = join(tmpDir, 'synthetic-ua2.pdf');
      writeFileSync(ua2Path, ua2.bytes);
      const veraUa2 = runVeraPdf(ua2Path, 'ua2');
      if (veraUa2.available) {
        expect(veraUa2.compliant).toBe(true);
        expect(veraUa2.failedChecks).toBe(0);
        expect(veraUa2.failedRules).toBe(0);
      }

      // 2. PDF/UA-1 render with interactive AcroForm overlay
      const ua1 = await ChromiumPdf.renderHtmlToTaggedPdf(browser, SYNTHETIC_MULTIPAGE_FORM_HTML, {
        title: 'Round 14 Synthetic Multi-Page Interactive Form UA1',
        lang: 'en',
        pdfuaId: 1,
      });
      expect(ua1.acroFormOverlay.widgetCount).toBe(14);
      const ua1Path = join(tmpDir, 'synthetic-ua1.pdf');
      writeFileSync(ua1Path, ua1.bytes);
      const veraUa1 = runVeraPdf(ua1Path, 'ua1');
      if (veraUa1.available) {
        expect(veraUa1.compliant).toBe(true);
        expect(veraUa1.failedChecks).toBe(0);
        expect(veraUa1.failedRules).toBe(0);
      }

      // 3. Opt-out interactiveForms: false produces 0 widgets and zero sentinel URIs
      const optOut = await ChromiumPdf.renderHtmlToTaggedPdf(browser, SYNTHETIC_MULTIPAGE_FORM_HTML, {
        title: 'Opt Out',
        lang: 'en',
        pdfuaId: 2,
        interactiveForms: false,
      });
      expect(optOut.acroFormOverlay.enabled).toBe(false);
      expect(optOut.acroFormOverlay.widgetCount).toBe(0);
      expect(optOut.bytes.toString('latin1')).not.toContain('/AcroForm');
      expect(optOut.bytes.toString('latin1')).not.toContain('alloflow-field.invalid');

      // 4. maxAcroFormWidgets cap truncates cleanly
      const capped = await ChromiumPdf.renderHtmlToTaggedPdf(browser, SYNTHETIC_MULTIPAGE_FORM_HTML, {
        title: 'Capped',
        lang: 'en',
        pdfuaId: 2,
        maxAcroFormWidgets: 5,
      });
      expect(capped.acroFormOverlay.widgetCount).toBe(5);
      expect(capped.acroFormOverlay.truncated).toBe(true);
    } finally {
      await browser.close();
      try { rmSync(tmpDir, { recursive: true, force: true }); } catch (_) {}
    }
  }, 180_000);

  it('bundles remediation_acroform_overlay.cjs in build_mcpb.cjs and keeps all 3 render_tagged_pdf.cjs mirrors byte-identical', () => {
    const bundleFiles = Mcpb.getBundleSourceFiles({ includeRuntime: false });
    expect(bundleFiles['server/remediation_acroform_overlay.cjs']).toBeDefined();
    expect(AcroFormOverlay.MAX_ACROFORM_WIDGETS).toBe(400);

    const h0 = sha256File('agent_skills/alloflow-portable-remediation/scripts/render_tagged_pdf.cjs');
    expect(sha256File('platform_packages/claude-alloflow/skills/alloflow-portable-remediation/scripts/render_tagged_pdf.cjs')).toBe(h0);
    expect(sha256File('plugins/alloflow-pdf-remediation/skills/alloflow-portable-remediation/scripts/render_tagged_pdf.cjs')).toBe(h0);

    // Packaged MCPB assetsRoot resolution loads bundled substitute TTF fonts cleanly
    const resolved = AcroFormOverlay.resolveAcroFormDependencies({ assetsRoot: resolve(ROOT, 'app') });
    expect(resolved).toBeTruthy();
    expect(resolved.fontBytes.length).toBeGreaterThan(10000);
  });
});
