// Offline PDF annotation → extraction → repair → original-layout tagger → edited delivery.
// Keep the same words and URLs throughout. Only the label/destination pairing changes.
import { test, expect } from '@playwright/test';
import * as fs from 'node:fs';
import * as path from 'node:path';

const root = path.resolve(__dirname, '../..');
const { PDFDocument, StandardFonts, PDFString, PDFName } = require(path.join(root, 'desktop/mcp/vendor/pdf-lib.min.js'));
const title = 'School workshop registration';
const lines = [
  'Choose the registration form that matches your workshop schedule.',
  'Morning registration form',
  'Evening registration form',
  'Bring your confirmation to the classroom on the day of the workshop.',
];
const urls = ['https://example.edu/register?group=Morning', 'https://example.edu/register?group=Evening'];

async function registrationPdf(filePath: string) {
  const pdf = await PDFDocument.create();
  pdf.setTitle(title);
  pdf.setLanguage('en');
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const page = pdf.addPage([612, 792]);
  const annotations: any[] = [];
  [title, ...lines].forEach((s, i) => {
    const x = 54, y = 735 - 42 * i, size = i ? 12 : 19;
    page.drawText(s, { x, y, size, font });
    if (i !== 2 && i !== 3) return;
    annotations.push(pdf.context.register(pdf.context.obj({
      Type: 'Annot', Subtype: 'Link', Rect: [x, y - 2, x + font.widthOfTextAtSize(s, size), y + size + 1],
      Border: [0, 0, 0], A: { S: 'URI', URI: PDFString.of(urls[i - 2]) },
    })));
  });
  page.node.set(PDFName.of('Annots'), pdf.context.obj(annotations));
  fs.writeFileSync(filePath, await pdf.save(), { flag: 'wx' });
}

async function inspectDeliveredLinks(b64: string) {
  const pdf = await PDFDocument.load(Buffer.from(b64, 'base64'));
  expect(pdf.catalog.has(PDFName.of('StructTreeRoot'))).toBe(true);
  const annotations = pdf.getPage(0).node.Annots();
  const targets = [];
  for (let i = 0; i < annotations.size(); i++) {
    const annot = pdf.context.lookup(annotations.get(i));
    if (annot.get(PDFName.of('Subtype'))?.toString() !== '/Link') continue;
    const action = pdf.context.lookup(annot.get(PDFName.of('A')));
    targets.push({ y: annot.lookup(PDFName.of('Rect')).lookup(1).asNumber(),
      url: action.lookup(PDFName.of('URI')).decodeText() });
  }
  expect(targets.sort((a, b) => b.y - a.y).map(t => t.url)).toEqual(urls);
}

async function timetablePdf(filePath: string) {
  const pdf = await PDFDocument.create();
  const heading = 'After school workshops';
  const instructions = 'Check the meeting day for your course before reserving one of the available seats.';
  const rows = [['Course', 'Meeting day', 'Seats'], ['Drawing', 'Tuesday', '14'], ['Music', 'Thursday', '9']];
  pdf.setTitle(heading);
  pdf.setLanguage('en');
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const page = pdf.addPage([612, 792]);
  page.drawText(heading, { x: 54, y: 736, size: 18, font });
  page.drawText(instructions, { x: 54, y: 698, size: 12, font });
  for (let i = 0; i <= 3; i++) {
    const x = 54 + 160 * i, y = 652 - 38 * i;
    page.drawLine({ start: { x, y: 652 }, end: { x, y: 538 }, thickness: 1 });
    page.drawLine({ start: { x: 54, y }, end: { x: 534, y }, thickness: 1 });
  }
  rows.forEach((row, r) => row.forEach((text, c) => {
    page.drawText(text, { x: 64 + 160 * c, y: 630 - 38 * r, size: 12, font });
  }));
  fs.writeFileSync(filePath, await pdf.save(), { flag: 'wx' });
  return '<!doctype html><html lang="en"><head><meta charset="utf-8"><title>' + heading + '</title></head>' +
    '<body><main><h1>' + heading + '</h1><p>' + instructions + '</p><table>' +
    rows.map((row, r) => '<tr>' + row.map((s, c) => r === 0 ? '<th scope="col">' + s + '</th>' :
      c === 0 ? '<th scope="row">' + s + '</th>' : '<td>' + s + '</td>').join('') + '</tr>').join('') +
    '</table></main></body></html>';
}

async function withDriver(split: boolean, runTest: (driver: any) => Promise<void>) {
    const env = { ALLOFLOW_MCP_NO_KEY_FILES: '1', ALLOFLOW_MCP_OFFLINE_ASSETS: '1',
      ALLOFLOW_MCP_HEADFUL: '0', ALLOFLOW_MCP_ASSETS_DIR: root, GEMINI_API_KEY: '', GOOGLE_API_KEY: '' };
    const original = Object.fromEntries(Object.keys(env).map(k => [k, process.env[k]]));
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
      await runTest(driver);
    } finally {
      if (manifest) manifest.splice(0, manifest.length, ...saved);
      for (const [key, value] of Object.entries(original)) {
        if (value === undefined) delete process.env[key];
        else process.env[key] = value;
      }
      await driver?.close();
    }
}

for (const split of [false, true]) {
  const variant = split ? 'split' : 'standalone';
  test('detects shifted cells from the ruled PDF grid, ' + variant, async ({}, info) => {
    test.setTimeout(180000);
    const filePath = info.outputPath('courses.pdf');
    const original = await timetablePdf(filePath);
    await withDriver(split, async driver => {
      const shifted = original.replace('Tuesday', 'TEMP').replace('Thursday', 'Tuesday').replace('TEMP', 'Thursday');
      const check = (editedHtml: string) => driver.finalizeEdited({ filePath, editedHtml, reviewer: 'Local test', onLog() {} });
      const moved = await check(shifted);
      expect(moved.contentCoverage).toMatchObject({ tokenRecall: 1, missingTokens: 0, relationshipReviewRequired: true });
      expect(moved.fidelityNotes).toEqual(expect.arrayContaining([expect.objectContaining({
        kind: 'tableAssociation', count: 2, evidence: [
          { page: 1, table: 1, row: 2, column: 2, reason: 'changed-cell' },
          { page: 1, table: 1, row: 3, column: 2, reason: 'changed-cell' },
        ],
      })]));
      expect(moved.verdict.level).toBe('review');
      expect(moved.taggedPdfB64).toBeFalsy();
      const fixed = await check(original);
      expect(fixed.contentCoverage.reviewRequired).toBe(false);
      expect(fixed.fidelityNotes.some((n: any) => n.kind === 'tableAssociation')).toBe(false);
      expect(fixed.taggedPdfDelivery?.code).toBe('verified');
    });
  });

  test('checks working PDF links across edits, ' + variant, async ({}, info) => {
    test.setTimeout(180000);
    const filePath = info.outputPath('registration.pdf');
    await registrationPdf(filePath);
    await withDriver(split, async driver => {
      let replies = 0;
      const modelBridge = ({ prompt }: { prompt: string }) => {
        const reply = driver._selfTestScriptedReply(prompt);
        if (!reply.includes('AlloFlow connector self test document')) return reply;
        replies++;
        if (reply.startsWith('[{')) return JSON.stringify([title, ...lines].map((text, i) =>
          ({ type: i ? 'p' : 'h1', id: 'registration-' + i, text })));
        if (reply.startsWith('# ')) return '# ' + title + '\n\n' + lines.join('\n\n');
        if (reply.startsWith('<h1>')) return '<h1>' + title + '</h1>' + lines.map(s => '<p>' + s + '</p>').join('');
        throw Error('Unknown model response shape');
      };
      const run = await driver.remediate({ filePath, modelBridge, targetScore: 95, fixPasses: 2, polishPasses: 0,
        taggedPdf: true, autoContinue: false, onLog() {} });
      expect(replies).toBeGreaterThan(0);
      expect(run.contentCoverage).toMatchObject({ missingTokens: 0, reviewRequired: false });
      const html = run.accessibleHtml;
      for (let i = 0; i < urls.length; i++) expect(html).toContain('href="' + urls[i] + '">' + lines[i + 1] + '</a>');
      expect(run.verdict.level).toBe('ready');
      expect(run.taggedPdfDelivery?.code).toBe('verified');
      await inspectDeliveredLinks(run.taggedPdfB64);

      const editedHtml = html.replaceAll(urls[0], '@@swap@@').replaceAll(urls[1], urls[0]).replaceAll('@@swap@@', urls[1]);
      for (const exportMode of ['original_layout', 'clean_rebuild']) {
        const changed = await driver.finalizeEdited({ filePath, editedHtml, exportMode, reviewer: 'Local test', onLog() {} });
        expect(changed.contentCoverage).toMatchObject({ missingTokens: 0, tokenRecall: 1, relationshipReviewRequired: true, reviewRequired: true });
        expect(changed.verdict.level).toBe('review');
        const note = changed.fidelityNotes.find((n: any) => n.kind === 'linkDestination');
        expect(note).toMatchObject({ count: 2, evidence: [{ page: 1, link: 1, reason: 'wrong-target' }, { page: 1, link: 2, reason: 'wrong-target' }] });
        expect(JSON.stringify(note)).not.toMatch(/example\.edu|registration|Morning|Evening/);
        expect(changed.taggedPdfB64).toBeFalsy();
        expect(changed.taggedPdfHeld).toBeFalsy();
      }
      const fixed = await driver.finalizeEdited({ filePath, editedHtml: html, reviewer: 'Local test', onLog() {} });
      expect(fixed.contentCoverage.reviewRequired).toBe(false);
      expect(fixed.fidelityNotes.some((n: any) => n.kind === 'linkDestination')).toBe(false);
      expect(fixed.taggedPdfDelivery?.code).toBe('verified');
      await inspectDeliveredLinks(fixed.taggedPdfB64);
    });
  });
}
