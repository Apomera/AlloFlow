import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const docxApi = require('../packets_docx.js');

// Valid 1x1 transparent PNG data URI for graphic/image tests
const TINY_PNG_URI =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';

// Minimal STORE ZIP reader matching packets_zip.js output (compression method 0)
function unzipStore(bytes) {
  const buf = Buffer.from(bytes);
  const files = {};
  let pos = 0;
  while (pos + 30 <= buf.length) {
    const sig = buf.readUInt32LE(pos);
    if (sig !== 0x04034b50) break;
    const compSize = buf.readUInt32LE(pos + 18);
    const nameLen = buf.readUInt16LE(pos + 26);
    const extraLen = buf.readUInt16LE(pos + 28);
    const nameStart = pos + 30;
    const name = buf.slice(nameStart, nameStart + nameLen).toString('utf8');
    const dataStart = nameStart + nameLen + extraLen;
    files[name] = buf.slice(dataStart, dataStart + compSize);
    pos = dataStart + compSize;
  }
  return files;
}

describe('1-Click TVI Exports: APH Large Print (20pt) & Braille-Prep Linear', () => {
  it('exposes largePrintAPH and braillePrep DENSITY presets and resolves aliases', () => {
    expect(docxApi.DENSITY.largePrintAPH).toBeDefined();
    expect(docxApi.DENSITY.largePrintAPH.bodyHp).toBe(40); // 20pt
    expect(docxApi.DENSITY.largePrintAPH.lineTw).toBe(360); // 1.5x line spacing
    expect(docxApi.DENSITY.largePrintAPH.margin).toBe(1440); // 1-inch margins
    expect(docxApi.DENSITY.largePrintAPH.defaultFont).toBe('Atkinson Hyperlegible');
    expect(docxApi.DENSITY.largePrintAPH.singleColumn).toBe(true);
    expect(docxApi.DENSITY.largePrintAPH.noItalics).toBe(true);
    expect(docxApi.DENSITY.largePrintAPH.highContrastInk).toBe(true);

    expect(docxApi.DENSITY.braillePrep).toBeDefined();
    expect(docxApi.DENSITY.braillePrep.margin).toBe(1440);
    expect(docxApi.DENSITY.braillePrep.singleColumn).toBe(true);
    expect(docxApi.DENSITY.braillePrep.linearUnboxed).toBe(true);
    expect(docxApi.DENSITY.braillePrep.noBoxes).toBe(true);
    expect(docxApi.DENSITY.braillePrep.noBorders).toBe(true);
    expect(docxApi.DENSITY.braillePrep.graphicPlaceholders).toBe(true);

    expect(docxApi.resolveDensity('largePrintAPH')).toBe(docxApi.DENSITY.largePrintAPH);
    expect(docxApi.resolveDensity('large-print-aph')).toBe(docxApi.DENSITY.largePrintAPH);
    expect(docxApi.resolveDensity('aph')).toBe(docxApi.DENSITY.largePrintAPH);
    expect(docxApi.resolveDensity('braillePrep')).toBe(docxApi.DENSITY.braillePrep);
    expect(docxApi.resolveDensity('braille-prep')).toBe(docxApi.DENSITY.braillePrep);
    expect(docxApi.resolveDensity('braille')).toBe(docxApi.DENSITY.braillePrep);
  });

  it('builds APH Large Print (.docx) with 20pt Atkinson Hyperlegible, 1.5x spacing, 1in margins, single-column, zero italics, and pure black ink', () => {
    const mathDoc = docxApi.buildMathWorksheetDocx({
      title: 'Multiplication Practice',
      directions: 'Solve each equation.',
      facts: [
        { expr: '3 * 4 = ___', answer: '12', visualAid: '3 rows of 4 dots' },
        { expr: '6 + 7 = ___', answer: '13' },
        { expr: '2/3 + 1/3 = ___', answer: '1' }
      ]
    }, { density: 'largePrintAPH' });

    expect(mathDoc).toBeTruthy();
    expect(mathDoc.bytes).toBeInstanceOf(Uint8Array);
    const zip = unzipStore(mathDoc.bytes);
    const stylesXml = zip['word/styles.xml'].toString('utf8');
    const docXml = zip['word/document.xml'].toString('utf8');

    // 20pt body (40 half-points), Atkinson Hyperlegible, 1.5x line spacing (360), 1-inch margins (1440)
    expect(stylesXml).toContain('Atkinson Hyperlegible');
    expect(stylesXml).toContain('w:sz w:val="40"');
    expect(stylesXml).toContain('w:line="360"');
    expect(docXml).toContain('w:top="1440"');
    expect(docXml).toContain('w:bottom="1440"');
    expect(docXml).toContain('w:left="1440"');
    expect(docXml).toContain('w:right="1440"');

    // Zero italics anywhere in styles or body (replaced by bold)
    expect(stylesXml).not.toMatch(/<w:i(?:\s|\/|>)|<w:iCs(?:\s|\/|>)/);
    expect(docXml).not.toMatch(/<w:i(?:\s|\/|>)|<w:iCs(?:\s|\/|>)/);

    // Single-column layout: no multi-column tables
    const tables = docXml.match(/<w:tbl>[\s\S]*?<\/w:tbl>/g) || [];
    for (const tbl of tables) {
      const cols = tbl.match(/<w:gridCol\b/g) || [];
      expect(cols.length).toBeLessThanOrEqual(1);
    }

    // High-contrast pure black ink (no light gray text runs)
    const colorMatches = docXml.match(/<w:color\s+w:val="([0-9A-Fa-f]{6})"/g) || [];
    for (const m of colorMatches) {
      expect(m).toContain('000000');
    }
  });

  it('builds Braille-Prep Linear (.docx) with Heading1/Heading2/Normal only, zero boxes/borders/tables, explicit [Graphic description: ...] placeholders, and OMML', () => {
    const mathDoc = docxApi.buildMathWorksheetDocx({
      title: 'Fractions and Equations',
      directions: 'Show your work for each item.',
      facts: [
        { expr: '3/4 + 1/4 = ___', answer: '1', visualAid: 'Fraction bar split into 4 equal fourths' },
        { expr: 'x + 5 = 12', answer: '7' }
      ]
    }, { density: 'braillePrep' });

    const mathZip = unzipStore(mathDoc.bytes);
    const mathXml = mathZip['word/document.xml'].toString('utf8');

    // Strictly linear single-column unboxed: zero tables, zero borders, zero shading, zero drawing/image binaries
    expect(mathXml).not.toContain('<w:tbl>');
    expect(mathXml).not.toContain('<w:pBdr>');
    expect(mathXml).not.toContain('<w:shd ');
    expect(mathXml).not.toContain('<w:drawing>');
    expect(Object.keys(mathZip).some((k) => k.startsWith('word/media/'))).toBe(false);

    // Semantic styles strictly Heading1 / Heading2 / Normal
    const pStyles = [...mathXml.matchAll(/<w:pStyle\s+w:val="([^"]+)"/g)].map((m) => m[1]);
    expect(pStyles.length).toBeGreaterThan(0);
    for (const st of pStyles) {
      expect(['Heading1', 'Heading2', 'Normal']).toContain(st);
    }

    // Explicit graphic placeholder + OMML equation markup for Duxbury DBT / BrailleBlaster
    expect(mathXml).toContain('[Graphic description: Fraction bar split into 4 equal fourths]');
    expect(mathXml).toContain('<m:oMath>');
    expect(mathXml).toContain('<m:f>');

    // Verify embedded raster image in a card/visual doc (<w:drawing>) becomes [Graphic description: ...] with zero media binaries
    const cardsDoc = docxApi.buildWordCardsDocx({
      title: 'Short Vowel Words',
      cards: [{ word: 'cat', pictureUri: TINY_PNG_URI }]
    }, { density: 'braillePrep' });
    const cardsZip = unzipStore(cardsDoc.bytes);
    const cardsXml = cardsZip['word/document.xml'].toString('utf8');
    expect(cardsXml).not.toContain('<w:drawing>');
    expect(cardsXml).not.toContain('<w:tbl>');
    expect(Object.keys(cardsZip).some((k) => k.startsWith('word/media/'))).toBe(false);
    expect(cardsXml).toContain('[Graphic description: cat]');
  });

  it('serializes clean linear Braille-Prep .txt via exportBraillePrepText(payload)', () => {
    const txt = docxApi.exportBraillePrepText({
      title: 'Ecosystems Study Guide',
      subtitle: 'Grade 5 Science',
      directions: 'Read the passage and answer the items.',
      passage: 'Producers make food using sunlight.\nConsumers eat other organisms.',
      graphics: [{ description: 'Food web diagram showing sun, grass, rabbit, and fox' }],
      facts: [
        { expr: '12 / 3 = ___', visualAid: '12 counters grouped into 3 equal sets' }
      ],
      entries: [
        { word: 'producer', definition: 'An organism that makes its own food', example: 'Grass is a producer.' }
      ],
      sections: [
        {
          heading: 'Check Understanding',
          items: [
            { prompt: 'Which organism is a producer?', choices: ['Grass', 'Rabbit', 'Fox'] }
          ]
        }
      ]
    });

    expect(txt).toContain('# Ecosystems Study Guide');
    expect(txt).toContain('Grade 5 Science');
    expect(txt).toContain('Directions: Read the passage and answer the items.');
    expect(txt).toContain('## Passage');
    expect(txt).toContain('Producers make food using sunlight.');
    expect(txt).toContain('[Graphic description: Food web diagram showing sun, grass, rabbit, and fox]');
    expect(txt).toContain('[Graphic description: 12 counters grouped into 3 equal sets]');
    expect(txt).toContain('## Vocabulary');
    expect(txt).toContain('producer: An organism that makes its own food');
    expect(txt).toContain('## Check Understanding');
    expect(txt).toContain('A. Grass');
    // No HTML tags or ASCII box-drawing characters
    expect(txt).not.toMatch(/<[a-z][^>]*>/i);
    expect(txt).not.toMatch(/[┌┐└┘─│╔╗╚╝═║]/);
  });

  it('exposes APH Large Print and Braille-Prep Linear options in both packet_exports_source.js and packet_exports_module.js', async () => {
    for (const file of ['packet_exports_source.js', 'packet_exports_module.js']) {
      const dom = new JSDOM('<!doctype html><html><body></body></html>', {
        url: 'https://school.test/',
        runScripts: 'outside-only'
      });
      const w = dom.window;
      try {
        w.AlloPacketDocx = docxApi;
        w.eval(readFileSync(file, 'utf8'));
        const mod = w.AlloModules && w.AlloModules.PacketExports;
        expect(mod, file).toBeDefined();
        expect(Array.isArray(mod.TVI_EXPORT_OPTIONS), file).toBe(true);
        const labels = mod.TVI_EXPORT_OPTIONS.map((o) => o.label);
        expect(labels.some((l) => l.includes('APH Large Print (20pt .docx)')), file).toBe(true);
        expect(labels.some((l) => l.includes('Braille-Prep Linear (.docx')), file).toBe(true);
        expect(labels.some((l) => l.includes('.txt')), file).toBe(true);

        const toasts = [];
        const handlers = mod.createHandlers({
          inputText: 'The quick brown fox jumps over the lazy dog.',
          generatedContent: { title: 'Fox Passage' },
          sourceTopic: 'Fox Passage',
          currentUiLanguage: 'English',
          t: () => '',
          addToast: (msg, kind) => toasts.push({ msg, kind }),
          warnLog: () => {}
        });

        expect(typeof handlers.getTviExportOptions).toBe('function');
        expect(typeof handlers.handleExportAphLargePrintDocx).toBe('function');
        expect(typeof handlers.handleExportBraillePrepDocx).toBe('function');
        expect(typeof handlers.handleExportBraillePrepText).toBe('function');
        // Existing handlers preserved
        expect(typeof handlers.handleSendToReadAlongPacket).toBe('function');
        expect(typeof handlers.handleSendToVocabPacket).toBe('function');
        expect(typeof handlers.handleSendToWordSoundsPacket).toBe('function');

        const aphRes = await handlers.handleExportAphLargePrintDocx({ download: false });
        expect(aphRes.ok).toBe(true);
        expect(aphRes.density).toBe('largePrintAPH');
        expect(aphRes.result.bytes).toBeInstanceOf(Uint8Array);

        const bpDocxRes = await handlers.handleExportBraillePrepDocx({ download: false });
        expect(bpDocxRes.ok).toBe(true);
        expect(bpDocxRes.density).toBe('braillePrep');
        expect(bpDocxRes.result.bytes).toBeInstanceOf(Uint8Array);

        const bpTxtRes = await handlers.handleExportBraillePrepText({ download: false });
        expect(bpTxtRes.ok).toBe(true);
        expect(bpTxtRes.format).toBe('txt');
        expect(bpTxtRes.text).toContain('# Fox Passage');
        expect(bpTxtRes.text).toContain('The quick brown fox');
        expect(toasts.length).toBeGreaterThanOrEqual(3);
      } finally {
        w.close();
      }
    }
  });

  it('defines @media print .print-large-aph CSS rules across all four Packets print stylesheets', () => {
    const cssFiles = [
      'packets-print-cards.css',
      'packets-check-print.css',
      'packets-math-practice-print.css',
      'packets-read-along-print.css'
    ];
    for (const file of cssFiles) {
      const css = readFileSync(file, 'utf8');
      expect(css, file).toContain('@media print');
      expect(css, file).toContain('.print-large-aph');
      expect(css, file).toContain('Atkinson Hyperlegible');
      expect(css, file).toContain('20pt');
      expect(css, file).toContain('1.5');
      expect(css, file).toContain('1in');
      expect(css, file).toContain('font-style: normal');
      expect(css, file).toContain('#000000');
    }
  });
});
