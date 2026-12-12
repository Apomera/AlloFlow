// A complete audit can still leave a visually identical PDF saying the opposite.
// Only the scripted model response changes between the two runs.
import { test, expect } from '@playwright/test';
import * as fs from 'node:fs';
import * as path from 'node:path';
const root = path.resolve(__dirname, '../..');
const { PDFDocument, StandardFonts, PDFDict, PDFArray, PDFName } = require(path.join(root, 'desktop/mcp/vendor/pdf-lib.min.js'));
const title = 'Winter science journal';
const readings = [
  'At sunrise the thermometer read -5 degrees Celsius outside the school.',
  'By midday the thermometer read 3 degrees Celsius in the garden.',
  'Compare both readings and explain how the temperature changed.',
];

async function makeWorksheet(filePath: string) {
  const pdf = await PDFDocument.create();
  pdf.setTitle(title);
  pdf.setLanguage('en');
  const page = pdf.addPage([612, 792]);
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  [title, ...readings].forEach((s, i) => page.drawText(s, { x: 54, y: 735 - 42 * i, size: i ? 12 : 19, font }));
  fs.writeFileSync(filePath, await pdf.save(), { flag: 'wx' });
}

async function spokenParagraphs(b64: string) {
  const pdf = await PDFDocument.load(Buffer.from(b64, 'base64'));
  expect(pdf.catalog.has(PDFName.of('StructTreeRoot'))).toBe(true);
  // Indirect object numbers are storage order. Read only reachable structure
  // children, in order, respecting replacement text on their parent.
  const text: string[] = [];
  const seen = new Set();
  function walk(entry: any) {
    const node = pdf.context.lookup(entry);
    if (!(node instanceof PDFArray || node instanceof PDFDict)) return;
    if (seen.has(node)) throw new Error('Duplicate or circular structure entry');
    seen.add(node);
    if (node instanceof PDFArray) {
      for (let i = 0; i < node.size(); i++) walk(node.get(i));
      return;
    }
    const spoken = node.lookup(PDFName.of('ActualText'))?.decodeText?.();
    if (typeof spoken === 'string') text.push(spoken);
    else walk(node.get(PDFName.of('K')));
  }
  walk(pdf.catalog.get(PDFName.of('StructTreeRoot')));
  return text;
}

for (const split of [false, true]) {
  test('preserves signed readings and holds a swapped sign, ' + (split ? 'split' : 'standalone'), async ({}, info) => {
    test.setTimeout(180000);
    const filePath = info.outputPath('winter.pdf');
    await makeWorksheet(filePath);
    const env = { ALLOFLOW_MCP_NO_KEY_FILES: '1', ALLOFLOW_MCP_OFFLINE_ASSETS: '1',
      ALLOFLOW_MCP_HEADFUL: '0', ALLOFLOW_MCP_ASSETS_DIR: root, GEMINI_API_KEY: '', GOOGLE_API_KEY: '' };
    const original = Object.fromEntries(Object.keys(env).map(key => [key, process.env[key]]));
    let driver: any, manifest: string[] | undefined, saved: string[] = [];
    try {
      Object.assign(process.env, env);
      const engine = require(path.join(root, 'desktop/mcp/remediation_headless_driver.cjs'));
      expect(engine.ASSETS_ROOT).toBe(root);
      manifest = engine.MODULE_FILES;
      saved = [...manifest!];
      if (split) {
        const index = manifest!.indexOf('doc_pipeline_module.js');
        expect(index).toBeGreaterThanOrEqual(0);
        manifest!.splice(index, 1, 'doc_pipeline_browser_module.js', 'pdf_remediation_module.js', 'pdf_tagging_module.js');
      }
      driver = engine.createDriver({ log() {} });
      for (const moved of [false, true]) {
        const lines = moved ? readings.map(line => line.replace('read -5', 'read 5').replace('read 3', 'read -3')) : readings;
        let replacements = 0;
        const modelBridge = ({ prompt }: { prompt: string }) => {
          const reply = driver._selfTestScriptedReply(prompt);
          if (!reply.includes('AlloFlow connector self test document')) return reply;
          replacements++;
          if (reply.startsWith('[{')) return JSON.stringify([title, ...lines].map((text, i) =>
            ({ type: i ? 'p' : 'h1', id: 'synthetic-' + i, text })));
          if (reply.startsWith('# ')) return '# ' + title + '\n\n' + lines.join('\n\n');
          if (reply.startsWith('<h1>')) return '<h1>' + title + '</h1>' + lines.map(line => '<p>' + line + '</p>').join('');
          throw Error('Update the scripted response for the new prompt');
        };
        const result = await driver.remediate({ filePath, modelBridge, targetScore: 95, fixPasses: 2, polishPasses: 0,
          taggedPdf: true, autoContinue: false, onLog: () => {} });
        expect(replacements).toBeGreaterThan(0);
        expect(result).toMatchObject({ afterScore: 100, verificationState: 'complete', verificationHtmlBound: true });
        expect(result.contentCoverage).toMatchObject({ missingTokens: 0, reviewRequired: moved });
        for (const line of lines) expect(result.accessibleHtml).toContain(line);
        if (!moved) {
          expect(result.verdict.level).toBe('ready');
          expect(result.taggedPdfDelivery?.code).toBe('verified');
          const spoken = await spokenParagraphs(result.taggedPdfB64);
          expect(spoken).toEqual([title, ...readings]);
        } else {
          expect(result.verdict.level).toBe('review');
          expect(result.fidelityNotes).toEqual(expect.arrayContaining([expect.objectContaining({ kind: 'numeric' })]));
          expect(result.taggedPdfB64).toBeFalsy();
          expect(result.taggedPdfError).toBe('content_coverage_requires_review');
        }
      }
    } finally {
      if (manifest) manifest.splice(0, manifest.length, ...saved);
      for (const [key, value] of Object.entries(original)) {
        if (value === undefined) delete process.env[key];
        else process.env[key] = value;
      }
      await driver?.close();
    }
  });
}
