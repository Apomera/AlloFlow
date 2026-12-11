import { afterAll, describe, expect, it } from 'vitest';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { tmpdir } from 'node:os';

// Independent-verification and deterministic-recall layer of the portable
// skill: verify-init/verify-check plus extract-text ground truth.

const ROOT = process.cwd();
const ENGINE = resolve(ROOT, 'agent_skills/alloflow-portable-remediation/scripts/alloflow_portable.py');
const PLAN = resolve(ROOT, 'tests/fixtures/alloflow-portable-plan.json');
const SOURCE = resolve(ROOT, 'test-assets/multi-column-scrambled.pdf');
const BORN_DIGITAL = resolve(ROOT, 'test-assets/multi-column-sample.pdf');
const PYTHON = process.env.ALLOFLOW_TEST_PYTHON || (process.platform === 'win32' ? 'python' : 'python3');
// Real digest of SOURCE: a placeholder would fail the plan/source binding check
// first, so a validation test would pass for the wrong reason.
const SOURCE_SHA256 = createHash('sha256').update(readFileSync(SOURCE)).digest('hex');

const scratch = mkdtempSync(join(tmpdir(), 'alloflow-portable-verify-'));
afterAll(() => rmSync(scratch, { recursive: true, force: true }));

function runPortable(args) {
  const result = spawnSync(PYTHON, [ENGINE, ...args], {
    cwd: ROOT,
    encoding: 'utf8',
    timeout: 240_000,
    env: { ...process.env },
  });
  let json;
  try {
    json = JSON.parse(result.stdout);
  } catch {
    json = undefined;
  }
  return { status: result.status, json, stderr: result.stderr, stdout: result.stdout };
}

function rebuiltHtml() {
  const output = join(scratch, 'html-only');
  const result = runPortable([
    'remediate',
    '--source', SOURCE,
    '--plan', PLAN,
    '--out-dir', output,
    '--pdf', 'never',
  ]);
  expect(result.status, result.stderr || result.stdout).toBe(0);
  return join(output, 'multi-column-scrambled-accessible.html');
}

describe('deterministic text extraction', () => {
  it('recovers tokens from a born-digital PDF', () => {
    const result = runPortable(['extract-text', '--source', BORN_DIGITAL, '--include-text']);
    expect(result.status, result.stderr || result.stdout).toBe(0);
    expect(result.json.tokens).toBeGreaterThan(200);
    expect(result.json.text.toLowerCase()).toContain('water cycle');
  });

  it('reports recall channels inside the remediation report', () => {
    const output = join(scratch, 'recall-run');
    const result = runPortable([
      'remediate',
      '--source', SOURCE,
      '--plan', PLAN,
      '--out-dir', output,
      '--pdf', 'never',
    ]);
    expect(result.status, result.stderr || result.stdout).toBe(0);
    const report = JSON.parse(
      readFileSync(join(output, 'multi-column-scrambled-accessibility-report.json'), 'utf8'),
    );
    expect(report.checks.sourceTextRecall).toBeDefined();
    expect(report.checks.outputTextRecall.status).toBe('not_run'); // no PDF generated
    expect(report.checks.independentVerification.status).toBe('not_run');
  });
});

describe('independent verification', () => {
  const html = rebuiltHtml();
  const worksheetPath = join(scratch, 'worksheet.json');
  const checkArgs = [
    'verify-check',
    '--worksheet', worksheetPath,
    '--plan', PLAN,
    '--source', SOURCE,
    '--html', html,
  ];

  it('derives a bound worksheet from the plan', () => {
    const result = runPortable([
      'verify-init',
      '--plan', PLAN,
      '--source', SOURCE,
      '--html', html,
      '--out', worksheetPath,
    ]);
    expect(result.status, result.stderr || result.stdout).toBe(0);
    const worksheet = JSON.parse(readFileSync(worksheetPath, 'utf8'));
    expect(worksheet.items.length).toBeGreaterThan(3);
    expect(worksheet.binding.plan_sha256).toMatch(/^[0-9a-f]{64}$/);
    expect(worksheet.items.every((item) => item.status === null)).toBe(true);
  });

  it('refuses an unfilled worksheet and a non-isolated verifier', () => {
    const unfilled = runPortable(checkArgs);
    expect(unfilled.status).toBe(3);

    const worksheet = JSON.parse(readFileSync(worksheetPath, 'utf8'));
    for (const item of worksheet.items) item.status = 'verified';
    worksheet.verifier = {
      model: 'test-model',
      context_isolation: 'same-context', // not allowed
      read_source_directly: true,
      statement: 'I read the source and the rebuild directly and compared every worksheet item.',
    };
    writeFileSync(worksheetPath, JSON.stringify(worksheet, null, 2));
    const nonIsolated = runPortable(checkArgs);
    expect(nonIsolated.status).toBe(3);
    expect(nonIsolated.json.error).toMatch(/fresh-context/);
  });

  it('stamps a verified report for a complete attested worksheet', () => {
    const worksheet = JSON.parse(readFileSync(worksheetPath, 'utf8'));
    for (const item of worksheet.items) item.status = 'verified';
    worksheet.verifier = {
      model: 'test-model',
      context_isolation: 'fresh-context',
      read_source_directly: true,
      statement: 'I read the source and the rebuild directly and compared every worksheet item.',
    };
    writeFileSync(worksheetPath, JSON.stringify(worksheet, null, 2));
    const result = runPortable(checkArgs);
    expect(result.status, result.stderr || result.stdout).toBe(0);
    expect(result.json.result).toBe('verified');
    expect(result.json.counts.discrepancies).toBe(0);
  });

  it('surfaces discrepancies with exit code 9', () => {
    const worksheet = JSON.parse(readFileSync(worksheetPath, 'utf8'));
    worksheet.items[0].status = 'discrepancy';
    worksheet.items[0].note = 'Source column two paragraph order differs from the rebuild.';
    writeFileSync(worksheetPath, JSON.stringify(worksheet, null, 2));
    const result = runPortable(checkArgs);
    expect(result.status).toBe(9);
    expect(result.json.result).toBe('discrepancies-found');
    expect(result.json.discrepancies).toHaveLength(1);
  });
});


// module-scope helpers for the cell_runs / merge-plans suites
function planWithTable(blocks) {
  const plan = {
    schema_version: '1.0',
    document: {
      title: 'Cells fixture', language: 'en', source_page_count: 1,
      source_sha256: SOURCE_SHA256, document_type: 'report',
    },
    blocks: [{ type: 'heading', level: 1, text: 'H', source_page: 1 }, ...blocks],
    review_notes: ['fixture'],
  };
  const file = join(scratch, `cells-${Math.random().toString(36).slice(2, 10)}.json`);
  writeFileSync(file, JSON.stringify(plan));
  return file;
}
function lintTable(planFile) {
  const out = join(scratch, `cells-out-${Math.random().toString(36).slice(2, 10)}`);
  return runPortable(['remediate', '--source', SOURCE, '--plan', planFile, '--out-dir', out, '--pdf', 'never']);
}

describe('inline styling (runs)', () => {
  const planWith = (blocks) => {
    const plan = {
      schema_version: '1.0',
      document: {
        title: 'Runs fixture',
        language: 'en',
        source_page_count: 1,
        source_sha256: SOURCE_SHA256,
        document_type: 'report',
      },
      blocks: [{ type: 'heading', level: 1, text: 'H', source_page: 1 }, ...blocks],
      review_notes: ['fixture'],
    };
    const file = join(scratch, `runs-${Math.abs(JSON.stringify(blocks).length)}-${blocks[0].type}.json`);
    writeFileSync(file, JSON.stringify(plan));
    return file;
  };
  const lint = (planFile) => {
    // remediate --pdf never exercises full plan validation without a browser.
    const out = join(scratch, `runs-out-${Math.random().toString(36).slice(2, 10)}`);
    return runPortable(['remediate', '--source', SOURCE, '--plan', planFile, '--out-dir', out, '--pdf', 'never']);
  };

  it('rejects runs that do not reproduce the block text', () => {
    const file = planWith([{
      type: 'paragraph',
      text: 'Hello brave world',
      runs: [{ text: 'Hello ', style: 'normal' }, { text: 'BRAVE', style: 'emphasis' }],
      source_page: 1,
    }]);
    const result = lint(file);
    expect(result.status).not.toBe(0);
    expect(result.json?.error).toMatch(/reproduce the block's text exactly/i);
  });

  it('rejects an unknown run style and a mismatched item_runs length', () => {
    const badStyle = lint(planWith([{
      type: 'paragraph', text: 'ab', runs: [{ text: 'ab', style: 'shouty' }], source_page: 1,
    }]));
    expect(badStyle.status).not.toBe(0);
    expect(badStyle.json?.error).toMatch(/style must be one of/i);

    const badLength = lint(planWith([{
      type: 'list', ordered: false, items: ['a', 'b'],
      item_runs: [[{ text: 'a', style: 'emphasis' }]], source_page: 1,
    }]));
    expect(badLength.status).not.toBe(0);
    expect(badLength.json?.error).toMatch(/one entry per item/i);
  });


  it('renders linked runs and rejects unsafe href schemes', () => {
    const output = join(scratch, 'runs-links');
    const good = planWith([{
      type: 'paragraph',
      text: 'See the site now',
      runs: [
        { text: 'See ', style: 'normal' },
        { text: 'the site', style: 'normal', href: 'https://example.org/x' },
        { text: ' now', style: 'normal' },
      ],
      source_page: 1,
    }]);
    const result = runPortable(['remediate', '--source', SOURCE, '--plan', good, '--out-dir', output, '--pdf', 'never']);
    expect(result.status, result.stderr || result.stdout).toBe(0);
    const html = readFileSync(join(output, 'multi-column-scrambled-accessible.html'), 'utf8');
    expect(html).toContain('<a href="https://example.org/x">the site</a>');

    const bad = lint(planWith([{
      type: 'paragraph', text: 'x y', runs: [{ text: 'x y', href: 'javascript:alert(1)' }], source_page: 1,
    }]));
    expect(bad.status).not.toBe(0);
    expect(bad.json?.error).toMatch(/safe scheme/i);
  });

  it('renders emphasis and strong, and leaves unstyled plans unchanged', () => {
    const output = join(scratch, 'runs-render');
    const file = planWith([{
      type: 'paragraph',
      text: 'plain then loud',
      runs: [{ text: 'plain then ', style: 'normal' }, { text: 'loud', style: 'strong' }],
      source_page: 1,
    }, {
      type: 'list', ordered: false, items: ['a) opt'],
      item_runs: [[{ text: 'a) ', style: 'strong' }, { text: 'opt', style: 'emphasis' }]],
      source_page: 1,
    }]);
    const result = runPortable(['remediate', '--source', SOURCE, '--plan', file, '--out-dir', output, '--pdf', 'never']);
    expect(result.status, result.stderr || result.stdout).toBe(0);
    const html = readFileSync(join(output, 'multi-column-scrambled-accessible.html'), 'utf8');
    expect(html).toContain('plain then <strong>loud</strong>');
    expect(html).toContain('<li><strong>a) </strong><em>opt</em></li>');
  });
});

describe('table cell styling (cell_runs)', () => {
  const table = (cellRuns) => [{
    type: 'table', caption: 'T', columns: ['A', 'B'],
    rows: [['Deadline: May 31', 'mandatory']], row_headers: true,
    ...(cellRuns !== undefined ? { cell_runs: cellRuns } : {}),
    source_page: 1,
  }];

  it('renders styled cells and refuses bad shapes', () => {
    const output = join(scratch, 'cells-good');
    const good = planWithTable(table([[
      [{ text: 'Deadline: ', style: 'strong' }, { text: 'May 31', style: 'normal' }],
      [{ text: 'mandatory', style: 'emphasis' }],
    ]]));
    const result = runPortable(['remediate', '--source', SOURCE, '--plan', good, '--out-dir', output, '--pdf', 'never']);
    expect(result.status, result.stderr || result.stdout).toBe(0);
    const html = readFileSync(join(output, 'multi-column-scrambled-accessible.html'), 'utf8');
    expect(html).toContain('<th scope="row"><strong>Deadline: </strong>May 31</th>');
    expect(html).toContain('<td><em>mandatory</em></td>');

    const badRows = lintTable(planWithTable(table([null, null]))); // 2 entries, 1 row
    expect(badRows.status).not.toBe(0);
    expect(badRows.json?.error).toMatch(/one entry per row/i);

    const badText = lintTable(planWithTable(table([[[{ text: 'WRONG', style: 'strong' }], null]])));
    expect(badText.status).not.toBe(0);
    expect(badText.json?.error).toMatch(/reproduce the block's text exactly/i);
  });
});

describe('merge-plans (multi-session tranches)', () => {
  const doc = {
    title: 'Merge fixture', language: 'en', source_page_count: 3,
    source_sha256: SOURCE_SHA256, document_type: 'report',
  };
  const tranche = (name, blocks, document = doc) => {
    const file = join(scratch, name);
    writeFileSync(file, JSON.stringify({
      schema_version: '1.0', document, blocks, review_notes: ['n'],
    }));
    return file;
  };
  const t1 = () => tranche('m-t1.json', [
    { type: 'heading', level: 1, text: 'Doc', source_page: 1 },
    { type: 'paragraph', text: 'One.', source_page: 1 },
  ]);
  const t2 = () => tranche('m-t2.json', [
    { type: 'paragraph', text: 'Two.', source_page: 2 },
  ]);

  it('merges in-order tranches, reports uncovered pages, and refuses violations', () => {
    const out = join(scratch, 'm-merged.json');
    const merged = runPortable(['merge-plans', '--tranches', t1(), t2(), '--out', out]);
    expect(merged.status, merged.stderr || merged.stdout).toBe(0);
    expect(merged.json.blocks).toBe(3);
    expect(merged.json.pagesWithoutBlocks).toEqual([3]);

    const reordered = runPortable(['merge-plans', '--tranches', t2(), t1(), '--out', join(scratch, 'm-bad1.json')]);
    expect(reordered.status).not.toBe(0);
    expect(reordered.json?.error).toMatch(/reading order|already covered/i);

    const otherDoc = tranche('m-t3.json',
      [{ type: 'paragraph', text: 'X.', source_page: 3 }],
      { ...doc, title: 'Different' });
    const mismatch = runPortable(['merge-plans', '--tranches', t1(), otherDoc, '--out', join(scratch, 'm-bad2.json')]);
    expect(mismatch.status).not.toBe(0);
    expect(mismatch.json?.error).toMatch(/different document header/i);
  });
});

// Corpus round 7 — simple-font code-to-text precedence layers, Python port.
// Same runtime-generated fixture as the JS side (tests/helpers/ligature_fixture.js):
// Differences /f_i (AGL underscore rule), ToUnicode U+FB01 expansion, and the
// synthetic-CFF built-in encoding that fires when nothing else names the glyph.
describe('simple-font decoding layers (ligature fixture)', () => {
  it('extract-text resolves all three layers with no control-char residue', async () => {
    const { buildLigatureFixturePdf } = await import('./helpers/ligature_fixture.js');
    const fixture = join(scratch, 'ligature-fixture.pdf');
    writeFileSync(fixture, buildLigatureFixturePdf());
    const result = runPortable(['extract-text', '--source', fixture, '--include-text']);
    expect(result.status, result.stderr || result.stdout).toBe(0);
    expect(result.json.text).toContain('qualified'); // /Differences [31 /f_i]
    expect(result.json.text).toContain('benefit'); // ToUnicode -> U+FB01 -> 'fi'
    expect(result.json.text).toContain('confirm'); // CFF program encoding
    expect(/[\x00-\x08\x0B\x0C\x0E-\x1F]/.test(result.json.text)).toBe(false);
  });
});

// Corpus round 8 — Form XObjects are read once per DRAW, in stream order, and
// a self-referential resource dictionary no longer re-enters itself. Same
// runtime-generated fixture as the JS side (tests/helpers/stamped_xobject_fixture.js):
// /Fm0 holds "STAMP" and is drawn three times between ALPHA, BETA and GAMMA.
describe('stamped Form XObject extraction', () => {
  it('extract-text reads each draw once, in place', async () => {
    const { buildStampedXObjectPdf } = await import('./helpers/stamped_xobject_fixture.js');
    const fixture = join(scratch, 'stamped-xobject.pdf');
    writeFileSync(fixture, buildStampedXObjectPdf());
    const result = runPortable(['extract-text', '--source', fixture, '--include-text']);
    expect(result.status, result.stderr || result.stdout).toBe(0);
    const order = result.json.text.match(/ALPHA|BETA|GAMMA|STAMP/g) || [];
    expect(order).toEqual(['ALPHA', 'STAMP', 'BETA', 'STAMP', 'GAMMA', 'STAMP']);
  });
});

describe('deterministic OOXML extract-office parity (.docx and .pptx)', () => {
  // 1x1 valid PNG pixel
  const TINY_PNG = Buffer.from(
    '89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000d49444154789c6360000000020001e221bc330000000049454e44ae426082',
    'hex',
  );

  it('extracts DOCX ordered blocks, headings, lists, safe links, spanning tables, textboxes, footnotes, headers, and images (+ --out-dir)', async () => {
    const JSZip = (await import('jszip')).default;
    const zip = new JSZip();
    zip.file(
      'word/document.xml',
      `<?xml version="1.0" encoding="UTF-8"?>
      <w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"
                  xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"
                  xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"
                  xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main">
        <w:body>
          <w:p>
            <w:pPr><w:pStyle w:val="Heading1"/></w:pPr>
            <w:r><w:t>Lab Report</w:t></w:r>
            <w:del><w:r><w:delText>Draft Deleted</w:delText></w:r></w:del>
          </w:p>
          <w:p>
            <w:pPr><w:numPr><w:ilvl w:val="0"/><w:numId w:val="1"/></w:numPr></w:pPr>
            <w:r><w:t>Read </w:t></w:r>
            <w:hyperlink r:id="rLinkGood"><w:r><w:t>CAST UDL</w:t></w:r></w:hyperlink>
            <w:hyperlink r:id="rLinkBad"><w:r><w:t>Ignore JS</w:t></w:r></w:hyperlink>
            <w:r><w:drawing><wp:inline><wp:docPr id="1" name="Diagram 1" descr="Water cycle diagram"/><a:graphic><a:graphicData><pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:blipFill><a:blip r:embed="rImg1"/></pic:blipFill></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>
            <w:r><w:txbxContent><w:p><w:r><w:t>Callout box reminder</w:t></w:r></w:p></w:txbxContent></w:r>
          </w:p>
          <w:tbl>
            <w:tr>
              <w:trPr><w:tblHeader/></w:trPr>
              <w:tc><w:p><w:r><w:t>Region</w:t></w:r></w:p></w:tc>
              <w:tc><w:tcPr><w:gridSpan w:val="2"/></w:tcPr><w:p><w:r><w:t>Scores</w:t></w:r></w:p></w:tc>
            </w:tr>
            <w:tr>
              <w:tc><w:tcPr><w:vMerge w:val="restart"/></w:tcPr><w:p><w:r><w:t>North</w:t></w:r></w:p></w:tc>
              <w:tc><w:p><w:r><w:t>Q1</w:t></w:r></w:p></w:tc>
              <w:tc><w:p><w:r><w:t>92</w:t></w:r></w:p></w:tc>
            </w:tr>
            <w:tr>
              <w:tc><w:tcPr><w:vMerge/></w:tcPr><w:p/></w:tc>
              <w:tc><w:p><w:r><w:t>Q2</w:t></w:r></w:p></w:tc>
              <w:tc><w:p><w:r><w:t>96</w:t></w:r></w:p></w:tc>
            </w:tr>
          </w:tbl>
        </w:body>
      </w:document>`,
    );
    zip.file(
      'word/_rels/document.xml.rels',
      `<?xml version="1.0" encoding="UTF-8"?>
      <Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
        <Relationship Id="rLinkGood" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/hyperlink" Target="https://udlguidelines.cast.org/" TargetMode="External"/>
        <Relationship Id="rLinkBad" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/hyperlink" Target="javascript:alert(1)" TargetMode="External"/>
        <Relationship Id="rImg1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/chart.png"/>
      </Relationships>`,
    );
    zip.file('word/media/chart.png', TINY_PNG);
    zip.file(
      'word/footnotes.xml',
      `<?xml version="1.0" encoding="UTF-8"?>
      <w:footnotes xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
        <w:footnote w:type="separator" w:id="-1"><w:p><w:r><w:t>---</w:t></w:r></w:p></w:footnote>
        <w:footnote w:id="1"><w:p><w:r><w:t>Measured in Celsius.</w:t></w:r></w:p></w:footnote>
      </w:footnotes>`,
    );
    zip.file(
      'word/header1.xml',
      `<?xml version="1.0" encoding="UTF-8"?>
      <w:hdr xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:p><w:r><w:t>Science Unit 3</w:t></w:r></w:p></w:hdr>`,
    );

    const docxPath = join(scratch, 'sample.docx');
    const mediaDir = join(scratch, 'docx-media');
    writeFileSync(docxPath, await zip.generateAsync({ type: 'nodebuffer' }));

    const result = runPortable(['extract-office', '--source', docxPath, '--out-dir', mediaDir]);
    expect(result.status, result.stderr || result.stdout).toBe(0);
    const data = result.json;
    expect(data.kind).toBe('docx');
    expect(data.paragraphs[0]).toMatchObject({ text: 'Lab Report', style: 'Heading1' });
    expect(data.paragraphs[0].text).not.toContain('Draft Deleted');
    expect(data.paragraphs[1].listItem).toBe(true);
    expect(data.paragraphs[1].links).toEqual([{ text: 'CAST UDL', href: 'https://udlguidelines.cast.org/' }]);
    expect(data.textboxes).toEqual([{ text: 'Callout box reminder', paragraphs: ['Callout box reminder'] }]);
    expect(data.tables).toHaveLength(1);
    expect(data.tables[0].hasHeaderRow).toBe(true);
    expect(data.tables[0].rows[0][1]).toMatchObject({ text: 'Scores', isHeader: true, colspan: 2 });
    expect(data.tables[0].rows[1][0]).toMatchObject({ text: 'North', rowspan: 2 });
    expect(data.images).toHaveLength(1);
    expect(data.images[0]).toMatchObject({ name: 'Diagram 1', alt: 'Water cycle diagram', format: 'png' });
    expect(data.extractedImages).toHaveLength(1);
    expect(readFileSync(join(mediaDir, data.images[0].file)).equals(TINY_PNG)).toBe(true);
    expect(data.footnotes).toEqual([{ id: '1', text: 'Measured in Celsius.' }]);
    expect(data.headersFooters).toEqual([{ part: 'word/header1.xml', text: 'Science Unit 3' }]);
    expect(data.blocks.map((b) => b.kind)).toEqual(['paragraph', 'paragraph', 'image', 'textbox', 'table']);
  });

  it('extracts PPTX in presentation order with titles, tables, speaker notes via rels, links, charts, and embedded images', async () => {
    const JSZip = (await import('jszip')).default;
    const zip = new JSZip();
    // Reordered presentation: slide2 comes FIRST, slide1 comes SECOND.
    zip.file(
      'ppt/presentation.xml',
      `<?xml version="1.0" encoding="UTF-8"?>
      <p:presentation xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"
                      xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
        <p:sldIdLst>
          <p:sldId id="257" r:id="rSlide2"/>
          <p:sldId id="256" r:id="rSlide1"/>
        </p:sldIdLst>
      </p:presentation>`,
    );
    zip.file(
      'ppt/_rels/presentation.xml.rels',
      `<?xml version="1.0" encoding="UTF-8"?>
      <Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
        <Relationship Id="rSlide1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slide" Target="slides/slide1.xml"/>
        <Relationship Id="rSlide2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slide" Target="slides/slide2.xml"/>
      </Relationships>`,
    );
    zip.file(
      'ppt/slides/slide2.xml',
      `<?xml version="1.0" encoding="UTF-8"?>
      <p:sld xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"
             xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"
             xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
        <p:cSld><p:spTree>
          <p:sp>
            <p:nvSpPr><p:cNvPr id="2" name="Title 1"/><p:cNvSpPr/><p:nvPr><p:ph type="ctrTitle"/></p:nvPr></p:nvSpPr>
            <p:txBody><a:p><a:r><a:t>Opening Slide</a:t></a:r></a:p></p:txBody>
          </p:sp>
          <p:sp>
            <p:nvSpPr><p:cNvPr id="3" name="Body 1"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr>
            <p:txBody><a:p><a:r><a:rPr><a:hlinkClick r:id="rHref"/></a:rPr><a:t>Course Portal</a:t></a:r></a:p></p:txBody>
          </p:sp>
          <p:pic>
            <p:nvPicPr><p:cNvPr id="4" name="Logo" descr="School crest"/><p:cNvPicPr/><p:nvPr/></p:nvPicPr>
            <p:blipFill><a:blip r:embed="rPic"/></p:blipFill>
          </p:pic>
          <p:graphicFrame>
            <a:graphic><a:graphicData>
              <a:tbl>
                <a:tblPr firstRow="1"/>
                <a:tr><a:tc><a:txBody><a:p><a:r><a:t>Metric</a:t></a:r></a:p></a:txBody></a:tc><a:tc><a:txBody><a:p><a:r><a:t>Value</a:t></a:r></a:p></a:txBody></a:tc></a:tr>
                <a:tr><a:tc><a:txBody><a:p><a:r><a:t>Attendance</a:t></a:r></a:p></a:txBody></a:tc><a:tc><a:txBody><a:p><a:r><a:t>98%</a:t></a:r></a:p></a:txBody></a:tc></a:tr>
              </a:tbl>
            </a:graphicData></a:graphic>
          </p:graphicFrame>
        </p:spTree></p:cSld>
      </p:sld>`,
    );
    zip.file(
      'ppt/slides/_rels/slide2.xml.rels',
      `<?xml version="1.0" encoding="UTF-8"?>
      <Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
        <Relationship Id="rHref" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/hyperlink" Target="https://example.edu/portal" TargetMode="External"/>
        <Relationship Id="rPic" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="../media/crest.png"/>
        <Relationship Id="rNotes" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/notesSlide" Target="../notesSlides/notesSlide9.xml"/>
        <Relationship Id="rChart" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/chart" Target="../charts/chart1.xml"/>
      </Relationships>`,
    );
    zip.file('ppt/media/crest.png', TINY_PNG);
    zip.file(
      'ppt/notesSlides/notesSlide9.xml',
      `<?xml version="1.0" encoding="UTF-8"?>
      <p:notes xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"
               xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main">
        <p:cSld><p:spTree>
          <p:sp><p:nvSpPr><p:cNvPr id="2" name="Slide Number"/><p:cNvSpPr/><p:nvPr><p:ph type="sldNum"/></p:nvPr></p:nvSpPr><p:txBody><a:p><a:r><a:t>1</a:t></a:r></a:p></p:txBody></p:sp>
          <p:sp><p:nvSpPr><p:cNvPr id="3" name="Notes"/><p:cNvSpPr/><p:nvPr><p:ph type="body"/></p:nvPr></p:nvSpPr><p:txBody><a:p><a:r><a:t>Remind students about lab safety.</a:t></a:r></a:p></p:txBody></p:sp>
        </p:spTree></p:cSld>
      </p:notes>`,
    );
    zip.file(
      'ppt/charts/chart1.xml',
      `<?xml version="1.0" encoding="UTF-8"?>
      <c:chartSpace xmlns:c="http://schemas.openxmlformats.org/drawingml/2006/chart" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main">
        <c:chart>
          <c:title><c:tx><c:rich><a:p><a:r><a:t>Quiz Growth</a:t></a:r></a:p></c:rich></c:tx></c:title>
          <c:plotArea><c:barChart><c:ser>
            <c:tx><c:strRef><c:strCache><c:pt idx="0"><c:v>Fall</c:v></c:pt></c:strCache></c:strRef></c:tx>
            <c:cat><c:strRef><c:strCache><c:pt idx="0"><c:v>Unit 1</c:v></c:pt><c:pt idx="1"><c:v>Unit 2</c:v></c:pt></c:strCache></c:strRef></c:cat>
            <c:val><c:numRef><c:numCache><c:pt idx="0"><c:v>81</c:v></c:pt><c:pt idx="1"><c:v>90</c:v></c:pt></c:numCache></c:numRef></c:val>
          </c:ser></c:barChart></c:plotArea>
        </c:chart>
      </c:chartSpace>`,
    );
    zip.file(
      'ppt/slides/slide1.xml',
      `<?xml version="1.0" encoding="UTF-8"?>
      <p:sld xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"
             xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main">
        <p:cSld><p:spTree><p:sp>
          <p:nvSpPr><p:cNvPr id="2" name="Title 2"/><p:cNvSpPr/><p:nvPr><p:ph type="title"/></p:nvPr></p:nvSpPr>
          <p:txBody><a:p><a:r><a:t>Second Slide</a:t></a:r></a:p></p:txBody>
        </p:sp></p:spTree></p:cSld>
      </p:sld>`,
    );

    const pptxPath = join(scratch, 'deck.pptx');
    const mediaDir = join(scratch, 'pptx-media');
    writeFileSync(pptxPath, await zip.generateAsync({ type: 'nodebuffer' }));

    const result = runPortable(['extract-office', '--source', pptxPath, '--out-dir', mediaDir]);
    expect(result.status, result.stderr || result.stdout).toBe(0);
    const data = result.json;
    expect(data.kind).toBe('pptx');
    expect(data.slides).toHaveLength(2);
    // Presentation order put slide2 first!
    expect(data.slides[0].title).toBe('Opening Slide');
    expect(data.slides[1].title).toBe('Second Slide');
    expect(data.slides[0].notes).toBe('Remind students about lab safety.');
    expect(data.slides[0].links).toEqual([{ text: 'Course Portal', href: 'https://example.edu/portal' }]);
    expect(data.slides[0].tables).toHaveLength(1);
    expect(data.slides[0].tables[0].rows[0][0]).toMatchObject({ text: 'Metric', isHeader: true });
    expect(data.slides[0].tables[0].rows[1][1]).toMatchObject({ text: '98%' });
    // Table cells are not duplicated into slide texts.
    expect(data.slides[0].texts).not.toContain('Attendance');
    expect(data.slides[0].images[0]).toMatchObject({ name: 'Logo', alt: 'School crest', format: 'png' });
    expect(readFileSync(join(mediaDir, data.slides[0].images[0].file)).equals(TINY_PNG)).toBe(true);
    expect(data.slides[0].charts).toEqual([
      {
        archivePath: 'ppt/charts/chart1.xml',
        title: 'Quiz Growth',
        series: [{ name: 'Fall', categories: ['Unit 1', 'Unit 2'], values: ['81', '90'] }],
      },
    ]);
  });
});
