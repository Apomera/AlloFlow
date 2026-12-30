import { describe, it, expect } from 'vitest';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const pdfCore = require('../desktop/mcp/remediation_pdf_core.cjs');
const narrationPlan = require('../desktop/mcp/remediation_narration_plan.cjs');
const googleIntake = require('../desktop/mcp/remediation_google_intake.cjs');
const beforeAfter = require('../desktop/mcp/remediation_before_after.cjs');
const bundleExport = require('../desktop/mcp/remediation_bundle_export.cjs');
const geminiTts = require('../desktop/mcp/remediation_gemini_tts.cjs');
const showcaseBuilder = require('../desktop/mcp/remediation_showcase_builder.cjs');
const fillableForm = require('../desktop/mcp/remediation_fillable_form.cjs');

describe('MCP Pipeline Upgrades #1-#5', () => {
  it('#1 wrapBareDivInlineContentForPdfUa wraps leaf inline <div>s in <p> while preserving block & role="math" divs', () => {
    const html = `
      <main>
        <div class="spoken"><strong>NVDA announces:</strong> x equals 2.</div>
        <div class="math-box" role="math" aria-label="x equals 2"><math><mi>x</mi><mo>=</mo><mn>2</mn></math></div>
        <div class="card"><p>Already wrapped</p></div>
        <div aria-hidden="true">Hidden decorative text</div>
      </main>
    `;
    const out = pdfCore.wrapBareDivInlineContentForPdfUa(html);
    expect(out).toContain('<div class="spoken"><p style="margin:0"><strong>NVDA announces:</strong> x equals 2.</p></div>');
    expect(out).toContain('<div class="math-box" role="math" aria-label="x equals 2"><math>');
    expect(out).toContain('<div class="card"><p>Already wrapped</p></div>');
    expect(out).toContain('<div aria-hidden="true">Hidden decorative text</div>');
  });

  it('#3 sanitizePiperVoiceConfigJson strips multi-codepoint diphthongs while keeping single-codepoint IPA keys', () => {
    const cfg = {
      phoneme_id_map: {
        '_': [0],
        '^': [1],
        'a': [14],
        'aɪ': [120],
        'aʊ': [121],
        'ɔɪ': [122],
        'eɪ': [123],
        'oʊ': [124],
        'ʃ': [45],
      },
    };
    const res = narrationPlan.sanitizePiperVoiceConfigJson(JSON.stringify(cfg));
    expect(res.modified).toBe(true);
    expect(res.removedKeys).toEqual(['aɪ', 'aʊ', 'ɔɪ', 'eɪ', 'oʊ']);
    expect(Object.keys(res.config.phoneme_id_map)).toEqual(['_', '^', 'a', 'ʃ']);
  });

  it('#5 parsePublicGoogleDocUrl validates Google Docs/Sheets/Slides and rejects non-Google hosts', () => {
    const doc = googleIntake.parsePublicGoogleDocUrl('https://docs.google.com/document/d/1AbCdEfGhIjKlMnOpQrStUvWxYz/edit?usp=sharing');
    expect(doc).toMatchObject({
      kind: 'document',
      ext: '.docx',
      exportUrl: 'https://docs.google.com/document/d/1AbCdEfGhIjKlMnOpQrStUvWxYz/export?format=docx',
    });
    const sheet = googleIntake.parsePublicGoogleDocUrl('https://docs.google.com/spreadsheets/d/1AbCdEfGhIjKlMnOpQrStUvWxYz/edit#gid=0');
    expect(sheet.exportUrl).toBe('https://docs.google.com/spreadsheets/d/1AbCdEfGhIjKlMnOpQrStUvWxYz/export?format=xlsx');
    expect(googleIntake.parsePublicGoogleDocUrl('https://evil.example.com/document/d/1AbCdEfGhIjKlMnOpQrStUvWxYz/edit')).toBeNull();
    expect(googleIntake.parsePublicGoogleDocUrl('http://docs.google.com/document/d/1AbCdEfGhIjKlMnOpQrStUvWxYz/edit')).toBeNull();
  });

  it('#5 fetchPublicGoogleDocToFile rejects private HTML sign-in pages and saves valid PK ZIP exports', async () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'allo-gdoc-'));
    try {
      await expect(
        googleIntake.fetchPublicGoogleDocToFile(
          'https://docs.google.com/document/d/1AbCdEfGhIjKlMnOpQrStUvWxYz/edit',
          tmp,
          {
            fetchImpl: async () => ({
              ok: true,
              status: 200,
              arrayBuffer: async () => Buffer.from('<!DOCTYPE html><html><title>Sign in - accounts.google.com</title></html>'),
            }),
          }
        )
      ).rejects.toThrow(/not publicly downloadable/i);

      const saved = await googleIntake.fetchPublicGoogleDocToFile(
        'https://docs.google.com/document/d/1AbCdEfGhIjKlMnOpQrStUvWxYz/edit',
        tmp,
        {
          fileStem: 'sample_handbook',
          fetchImpl: async () => ({
            ok: true,
            status: 200,
            arrayBuffer: async () => Buffer.from([0x50, 0x4b, 0x03, 0x04, 0x14, 0x00, 0x00, 0x00]),
          }),
        }
      );
      expect(saved.filePath.endsWith('sample_handbook.docx')).toBe(true);
      expect(fs.existsSync(saved.filePath)).toBe(true);
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  });

  it('#4 generateBeforeAfterHtml builds semantic screen-reader transcript comparison', () => {
    const html = beforeAfter.generateBeforeAfterHtml({
      title: 'Iris Network Intake Form',
      originalText: 'Client Referral Form\nName Date Phone',
      originalFindings: ['Missing PDF/UA tag tree', 'Unlabelled form fields'],
      remediatedHtml: '<h1>Client Referral Form</h1><p>Complete this form to request vision rehabilitation services.</p><table><tr><th>Field</th><th>Required</th></tr><tr><td>Name</td><td>Yes</td></tr></table>',
      ua2Summary: '0 failed / 1200 passed',
    });
    expect(html).toContain('[Heading Level 1] Client Referral Form');
    expect(html).toContain('[Table: 2 rows, headers: Field | Required]');
    expect(html).toContain('Missing PDF/UA tag tree');
    expect(html).toContain('0 failed / 1200 passed');
  });

  it('#2 exportAccessibleBundle exports HTML + UEB BRF + Before/After + manifest in one shot', async () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'allo-bundle-'));
    try {
      const srcHtml = path.join(tmp, 'source.html');
      fs.writeFileSync(srcHtml, '<!DOCTYPE html><html lang="en"><head><title>Iris Guide</title></head><body><h1>Iris Network Vision Guide</h1><p>Call 207-774-6273 for low vision services in Portland, Maine.</p></body></html>');
      const outDir = path.join(tmp, 'out');
      const res = await bundleExport.exportAccessibleBundle({
        htmlPath: srcHtml,
        outputDir: outDir,
        stem: 'iris_guide',
        title: 'Iris Network Vision Guide',
        lang: 'en',
        formats: ['html', 'brf', 'before_after'],
        originalText: 'Iris Network Vision Guide 207-774-6273',
      });
      expect(fs.existsSync(res.manifestPath)).toBe(true);
      expect(fs.existsSync(res.manifest.artifacts.html.path)).toBe(true);
      expect(fs.existsSync(res.manifest.artifacts.brf.path)).toBe(true);
      expect(fs.existsSync(res.manifest.artifacts.before_after.path)).toBe(true);
      const brf = fs.readFileSync(res.manifest.artifacts.brf.path, 'utf8');
      expect(brf).toContain(',iris');
      expect(brf).toContain('#bjg');

      const withLv = bundleExport.injectLowVisionToolbar('<html><head></head><body><h1>Test</h1></body></html>');
      expect(withLv).toContain('Yellow on Black');
      expect(withLv).toContain('allo-lv-bar');
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  });

  it('#6 Gemini TTS opt-in provider routes via selectVoice and synthesizes WAV from Interactions REST response', async () => {
    const route = narrationPlan.selectVoice({ language: 'so', provider: 'gemini', voice: 'auto', mode: 'natural' }, []);
    expect(route).toEqual({ provider: 'gemini', language: 'so', voice: 'Kore' });

    const fakeWav = Buffer.from('RIFF\x24\x00\x00\x00WAVEfmt ', 'binary');
    let capturedHeaders = null;
    const out = await geminiTts.synthesizeGeminiTtsWav({
      text: 'Welcome to The Iris Network.',
      apiKey: 'test-key-123',
      voice: 'Kore',
      fetchImpl: async (_url, init) => {
        capturedHeaders = init.headers;
        return {
          ok: true,
          status: 200,
          json: async () => ({
            steps: [{ type: 'model_output', content: [{ type: 'audio', data: fakeWav.toString('base64') }] }],
          }),
        };
      },
    });
    expect(capturedHeaders['x-goog-api-key']).toBe('test-key-123');
    expect(out.provider).toBe('gemini');
    expect(out.bytes.equals(fakeWav)).toBe(true);
  });

  it('#7 buildOrganizationShowcasePortal writes all 4 WCAG-ready portal files with escaped HTML and exact KPI totals', () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'allo-portal-'));
    try {
      const res = showcaseBuilder.buildOrganizationShowcasePortal({
        outputDir: tmp,
        orgName: 'Maine Test <Org> & Co',
        tagline: 'Accessible pilot portal',
        accentColor: '#0f2942',
        results: [
          {
            id: 'doc_1',
            title: 'Intake <Form>',
            category: 'Forms',
            origFailedChecks: 12,
            newFailedChecks: 0,
            newPassedChecks: 1250,
            relHtml: 'docs/doc_1/doc_1.html',
            relPdf: 'docs/doc_1/doc_1_UA2.pdf',
            relBrf: 'docs/doc_1/doc_1.brf',
            relEpub: 'docs/doc_1/doc_1.epub',
          },
          {
            id: 'doc_2',
            title: 'Brochure 2025',
            category: 'Outreach',
            origFailedChecks: 5,
            newFailedChecks: 0,
            newPassedChecks: 750,
            relHtml: 'docs/doc_2/doc_2.html',
            relPdf: 'docs/doc_2/doc_2_UA2.pdf',
          },
        ],
      });
      expect(res.totalDocs).toBe(2);
      expect(res.totalPassed).toBe(2000);
      expect(res.totalFailed).toBe(0);
      expect(fs.existsSync(res.indexPath)).toBe(true);
      expect(fs.existsSync(res.comparePath)).toBe(true);
      expect(fs.existsSync(res.requestPath)).toBe(true);
      expect(fs.existsSync(res.summaryPath)).toBe(true);
      const indexHtml = fs.readFileSync(res.indexPath, 'utf8');
      expect(indexHtml).toContain('Maine Test &lt;Org&gt; &amp; Co');
      expect(indexHtml).toContain('Intake &lt;Form&gt;');
      expect(indexHtml).not.toContain('Intake <Form>');
      expect(indexHtml).toContain('2,000 passed');
      const summary = JSON.parse(fs.readFileSync(res.summaryPath, 'utf8'));
      expect(summary.schema).toBe('alloflow.showcase_portal.v1');
      expect(summary.totalPassed).toBe(2000);
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  });

  it('#8 generateAccessibleFillableFormHtml builds WCAG 2.1 AA local forms with fieldset, label-for, alert summary, Low-Vision toolbar, and HTML escaping', () => {
    const html = fillableForm.generateAccessibleFillableFormHtml({
      title: 'Client <Intake> & Referral',
      subtitle: 'Accessible web form',
      orgName: 'Maine Partner <Org>',
      accentColor: '#0f2942',
      includeLowVisionToolbar: true,
      sections: [
        {
          id: 'contact',
          legend: 'Contact <Details>',
          fields: [
            { id: 'full_name', name: 'full_name', label: 'Full Name', type: 'text', required: true, autocomplete: 'name' },
            {
              id: 'comm_mode',
              name: 'comm_mode',
              label: 'Preferred Format',
              type: 'checkbox-group',
              required: true,
              options: ['Large Print', 'UEB Braille (.brf)', 'Audio (MP3)'],
            },
          ],
        },
      ],
    });
    expect(html).toContain('<fieldset class="form-section" id="contact">');
    expect(html).toContain('<legend>Contact &lt;Details&gt;</legend>');
    expect(html).toContain('<label class="field-label" for="full_name">');
    expect(html).toContain('aria-required="true"');
    expect(html).toContain('role="alert"');
    expect(html).toContain('allo-lv-bar');
    expect(html).toContain('Client &lt;Intake&gt; &amp; Referral');
    expect(html).not.toContain('Client <Intake>');
    expect(html).toContain('Maine Partner &lt;Org&gt;');
  });
});
