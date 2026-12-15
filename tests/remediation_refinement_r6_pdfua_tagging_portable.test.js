import { describe, it, expect } from 'vitest';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { execFileSync } from 'child_process';

const ROOT = path.resolve(__dirname, '..');
const PDF_CORE = require(path.join(ROOT, 'desktop/mcp/remediation_pdf_core.cjs'));

function buildMinimalTaggedPdf({ viewerPrefs = '', divWithTable = false, uncompressedStream = false } = {}) {
  // Minimal classic-xref PDF with Catalog, Pages, Page, Content stream, StructTreeRoot, ParentTree, Document, Div/Table.
  const objects = [];
  const addObj = (body) => { objects.push(body); return objects.length; };
  const catalogNum = addObj(''); // 1
  const pagesNum = addObj(''); // 2
  const pageNum = addObj(''); // 3
  const contentNum = addObj(''); // 4
  const structRootNum = addObj(''); // 5
  const parentTreeNum = addObj(''); // 6
  const docStructNum = addObj(''); // 7
  const divStructNum = addObj(''); // 8
  const tableStructNum = addObj(''); // 9

  const streamText = divWithTable
    ? 'q /P <</MCID 0>> BDC (Intro) Tj EMC /Table <</MCID 1>> BDC /Artifact BMC 0 0 10 10 re S EMC EMC Q'
    : 'q /P <</MCID 0>> BDC (Hello) Tj EMC Q';
  const streamBuf = Buffer.from(streamText, 'latin1');
  const zlib = require('zlib');
  const streamEncoded = uncompressedStream ? streamBuf : zlib.deflateSync(streamBuf);
  const filterPart = uncompressedStream ? '' : '/Filter /FlateDecode ';

  objects[catalogNum - 1] = `<</Type /Catalog /Pages ${pagesNum} 0 R /MarkInfo <</Marked true>> /StructTreeRoot ${structRootNum} 0 R /Lang (ar)${viewerPrefs ? ' ' + viewerPrefs : ''}>>`;
  objects[pagesNum - 1] = `<</Type /Pages /Kids [${pageNum} 0 R] /Count 1>>`;
  objects[pageNum - 1] = `<</Type /Page /Parent ${pagesNum} 0 R /MediaBox [0 0 612 792] /Contents ${contentNum} 0 R /StructParents 0>>`;
  objects[contentNum - 1] = { header: `<<${filterPart}/Length ${streamEncoded.length}>>`, stream: streamEncoded };
  objects[structRootNum - 1] = `<</Type /StructTreeRoot /K [${docStructNum} 0 R] /ParentTree ${parentTreeNum} 0 R>>`;
  objects[parentTreeNum - 1] = `<</Nums [0 [${divStructNum} 0 R ${tableStructNum} 0 R]]>>`;
  objects[docStructNum - 1] = `<</Type /StructElem /S /Document /P ${structRootNum} 0 R /K [${divStructNum} 0 R]>>`;
  objects[divStructNum - 1] = divWithTable
    ? `<</Type /StructElem /S /Div /P ${docStructNum} 0 R /Pg ${pageNum} 0 R /K [0 ${tableStructNum} 0 R]>>`
    : `<</Type /StructElem /S /Div /P ${docStructNum} 0 R /Pg ${pageNum} 0 R /K [0]>>`;
  objects[tableStructNum - 1] = `<</Type /StructElem /S /Table /P ${divStructNum} 0 R /Pg ${pageNum} 0 R /K [1]>>`;

  const chunks = [Buffer.from('%PDF-1.7\n', 'latin1')];
  let offset = chunks[0].length;
  const offsets = [0];
  for (let i = 0; i < objects.length; i++) {
    offsets.push(offset);
    const num = i + 1;
    const obj = objects[i];
    let buf;
    if (typeof obj === 'string') {
      buf = Buffer.from(`${num} 0 obj\n${obj}\nendobj\n`, 'latin1');
    } else {
      buf = Buffer.concat([
        Buffer.from(`${num} 0 obj\n${obj.header}\nstream\n`, 'latin1'),
        obj.stream,
        Buffer.from('\nendstream\nendobj\n', 'latin1'),
      ]);
    }
    chunks.push(buf);
    offset += buf.length;
  }
  const xrefOffset = offset;
  let xref = `xref\n0 ${objects.length + 1}\n0000000000 65535 f \r\n`;
  for (let i = 1; i <= objects.length; i++) {
    xref += `${String(offsets[i]).padStart(10, '0')} 00000 n \r\n`;
  }
  xref += `trailer\n<</Size ${objects.length + 1} /Root ${catalogNum} 0 R>>\nstartxref\n${xrefOffset}\n%%EOF\n`;
  chunks.push(Buffer.from(xref, 'latin1'));
  return Buffer.concat(chunks);
}

describe('Phase R6 — PDF/UA-1/2 Tagging, Chromium Finalizer & Portable Core', () => {
  it('1. In-place PDF tagger wraps footnote <li> inside L > LI > LBody > Note, maps PDF 2.0 /FENote & PDF 1.7 /NS, and XML-serializes MathML /AF', () => {
    const src = fs.readFileSync(path.join(ROOT, 'remediation_modules/pipeline/04_reports_and_inplace_tagging.js'), 'utf8');
    expect(src).toContain("if (tag === 'li' && pdfRole === 'Note' && _leafNearestKey > 0)");
    expect(src).toContain("NS: PDFString.of('http://iso.org/pdf/ssn')");
    expect(src).toContain("dict.set(PDFName.of('S'), PDFName.of('FENote'))");
    // 2026-12-14: 47369aed58 (Round 13-14 STEM MathML) also attaches the MathML kept beside an equation
    // image, so the node that is XML-serialized is mathNode: the <math> leaf itself, or the <math> inside the
    // details.allo-math-source that follows an equation <img>.
    expect(src).toContain("const mathNode = tag === 'math' ? el");
    expect(src).toContain("el.nextElementSibling.matches('details.allo-math-source')");
    expect(src).toContain('new XMLSerializer().serializeToString(mathNode)');
    expect(src).toContain(".replace(/&nbsp;/gi, '&#160;')");
    expect(src).toContain('<!(?:DOCTYPE|ENTITY)');
  });

  it('2. Chromium PDF/UA-2 finalizer preserves PDF 2.0 structure when withholding pdfuaid, merges ViewerPreferences (+ R2L), avoids /P > /Table, and handles nested BMC/EMC & uncompressed streams', () => {
    const raw = buildMinimalTaggedPdf({
      viewerPrefs: '/ViewerPreferences <</HideToolbar true>>',
      divWithTable: true,
      uncompressedStream: true,
    });
    const out = PDF_CORE.finalizeTaggedPdfBytes(raw, {
      title: 'RTL Math Paper',
      pdfuaPart: 2,
      claimPdfuaId: false,
      direction: 'rtl',
    });
    const pdfText = out.bytes.toString('latin1');
    // Preserves PDF 2.0 structure while withholding XMP pdfuaid claim
    expect(out.summary.pdfuaPart).toBe(2);
    expect(out.summary.pdfuaIdentifierClaimed).toBe(false);
    expect(pdfText).toContain('/Version /2.0');
    expect(pdfText).toContain('http://iso.org/pdf2/ssn');
    expect(pdfText).not.toContain('<pdfuaid:part>');
    // Existing ViewerPreferences merged with DisplayDocTitle + Direction /R2L
    expect(pdfText).toContain('/HideToolbar true');
    expect(pdfText).toContain('/DisplayDocTitle true');
    expect(pdfText).toContain('/Direction /R2L');
    // Mixed /Div with /Table child keeps /Div and wraps direct MCID into new child /P (no /P > /Table!)
    const divMatch = pdfText.match(/8 0 obj[\s\S]*?endobj/g);
    const finalDiv = divMatch[divMatch.length - 1];
    expect(finalDiv).toContain('/S /Div');
    expect(finalDiv).not.toContain('/S /P');
    expect(out.summary.transparentDocLeavesPromoted).toBeGreaterThanOrEqual(1);
    // Uncompressed stream + nested BMC/EMC table border artifacted
    expect(out.summary.tableBorderMcidsArtifacted).toBe(1);
  });

  it('3. Portable core avoids nested /Formula > /Formula, preserves column subheaders after section-divider rows, strips hrefs, checks image magic bytes, and preserves document.variant', () => {
    const pyScript = `
import json, tempfile
from pathlib import Path
import importlib.util

spec = importlib.util.spec_from_file_location('alloflow_portable', r'${path.join(ROOT, 'agent_skills/alloflow-portable-remediation/scripts/alloflow_portable.py').replace(/\\/g, '\\\\')}')
mod = importlib.util.module_from_spec(spec)
spec.loader.exec_module(mod)

with tempfile.TemporaryDirectory() as td:
    td_path = Path(td)
    # Corrupt .jpg file should be rejected by magic byte sniff
    bad_img = td_path / 'corrupt.jpg'
    bad_img.write_bytes(b'NOT_A_REAL_JPEG')
    uri, err = mod.image_data_uri('corrupt.jpg', td_path)
    assert uri is None and err and 'PNG, JPEG, GIF, or WebP' in err, f'unexpected: {uri}, {err}'

    # Plan with leading-space dangling href should fail validation
    bad_plan = {
        'schema_version': '1.0',
        'document': {
            'title': 'Test', 'language': 'en', 'source_page_count': 1,
            'source_sha256': 'a' * 64, 'document_type': 'report', 'variant': 'translated',
        },
        'blocks': [
            {'type': 'heading', 'level': 1, 'text': 'Title', 'source_page': 1},
            {'type': 'paragraph', 'text': 'See note', 'runs': [{'text': 'See note', 'style': 'normal', 'href': ' #missing'}], 'source_page': 1},
        ],
        'review_notes': [],
    }
    res_bad = mod.validate_plan(bad_plan, td_path)
    assert not res_bad['ok'], 'dangling space-prefixed href should fail'
    assert any('#missing' in e for e in res_bad['errors']), res_bad['errors']

    # Valid plan with MathML formula + complex table with column subheader + full-width section divider
    good_plan = {
        'schema_version': '1.0',
        'document': {
            'title': 'STEM Report', 'language': 'en', 'source_page_count': 1,
            'source_sha256': 'a' * 64, 'document_type': 'report', 'variant': 'simplified',
        },
        'blocks': [
            {'type': 'heading', 'level': 1, 'text': 'STEM Report', 'source_page': 1},
            {
                'type': 'formula', 'alt_text': 'E equals m c squared',
                'mathml': '<math><mi>E</mi><mo>=</mo><mi>m</mi><msup><mi>c</mi><mn>2</mn></msup></math>',
                'caption': 'Mass-energy equivalence', 'source_page': 1,
            },
            {
                'type': 'table', 'caption': 'Regional Revenue', 'source_page': 1,
                'columns': [{'text': 'Region'}, {'text': 'Q1', 'colspan': 2}],
                'rows': [
                    [{'text': 'Metric', 'header': True}, {'text': 'Rev', 'header': True}, {'text': 'Cost', 'header': True}],
                    [{'text': 'South Region', 'header': True, 'colspan': 3}],
                    [{'text': 'TX', 'header': True}, {'text': '100'}, {'text': '60'}],
                ],
            },
        ],
        'review_notes': [],
    }
    val = mod.validate_plan(good_plan, td_path)
    assert val['ok'], val['errors']
    assert val['document'].get('variant') == 'simplified', val['document']
    html = mod.render_html(val)
    # Formula with native <math> must NOT have outer role="math"
    assert '<div class="alloflow-formula"><math' in html, html
    assert '<div class="alloflow-formula" role="math">' not in html, html
    # TX row cells must keep BOTH Rev/Cost subheaders AND South Region divider id in headers="..."
    import re
    rev_id = re.search(r'<th id="([^"]+)"[^>]*>Rev</th>', html).group(1)
    south_id = re.search(r'<th id="([^"]+)"[^>]*>South Region</th>', html).group(1)
    td_100 = re.search(r'<td headers="([^"]+)">100</td>', html).group(1)
    assert rev_id in td_100.split(), f'{rev_id} missing from {td_100}'
    assert south_id in td_100.split(), f'{south_id} missing from {td_100}'
print('PORTABLE_R6_OK')
`;
    const pyOut = execFileSync('python', ['-B', '-c', pyScript], {
      encoding: 'utf8',
      env: { ...process.env, PYTHONDONTWRITEBYTECODE: '1' },
      timeout: 30000,
    });
    expect(pyOut).toContain('PORTABLE_R6_OK');
  });
});
