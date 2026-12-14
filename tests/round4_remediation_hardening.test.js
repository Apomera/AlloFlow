// Round 4 remediation pipeline & MCP hardening regression tests:
//  1. Mid-page slide-number folio parity (_alloFolioNumbers) for PowerPoint slide decks.
//  2. DPUB-ARIA 1.1 footnote/endnote normalization (<li role="doc-footnote|doc-endnote">) in
//     both deterministic WCAG fixers and EPUB 3 XHTML export.
//  3. PdfAnnotations.matchToOutline preferring real content elements over <main> landmarks and
//     healing PDF kerning/ligature word splits ("Estimad as", "poss í vel").
//  4. assessSourceCoverage MathML token spacing (<msub>, <mfrac>) and multi-page repeated <thead>
//     continuation headers (including rowspan="2" Y-baseline extraction order).
//  5. Chromium PDF/UA-2 styled <figure> wrapper normalization + ISO 32005 Table 5 multi-page
//     /Table MCR & /Sect graphics-only MCID artifacting.
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const requireCjs = createRequire(import.meta.url);
const ROOT = process.cwd();
const PIPE_SRC = readFileSync(resolve(ROOT, 'doc_pipeline_source.jsx'), 'utf8');
const VIEW_SRC = readFileSync(resolve(ROOT, 'remediation_modules/view/03_epub_daisy_braille_narration.js'), 'utf8');
const FIXERS_SRC = readFileSync(resolve(ROOT, 'remediation_modules/pipeline/03_auditors_and_deterministic_fixers.js'), 'utf8');
const FIXLOOP_SRC = readFileSync(resolve(ROOT, 'remediation_modules/pipeline/03b_core_fix_loop.js'), 'utf8');
const PDF_CORE_SRC = readFileSync(resolve(ROOT, 'desktop/mcp/remediation_pdf_core.cjs'), 'utf8');

const DOMParserImpl = new JSDOM('').window.DOMParser;
const XMLSerializerImpl = new JSDOM('').window.XMLSerializer;

const NP = requireCjs(resolve(ROOT, 'desktop/mcp/remediation_narration_plan.cjs'));
const PdfAnnotations = requireCjs(resolve(ROOT, 'desktop/mcp/pdf_annotations.cjs'));

const sliceVarFn = (src, name) => {
  const a = src.indexOf('var ' + name + ' = function');
  expect(a, name).toBeGreaterThan(-1);
  return src.slice(a, src.indexOf('\n};\n', a) + 4);
};

describe('Round 4 — mid-page slide-number folio parity (_alloFolioNumbers)', () => {
  const folios = new Function(
    sliceVarFn(PIPE_SRC, '_alloFolioNumbers') + '\n' + sliceVarFn(PIPE_SRC, '_alloPageNumberStep') + '\nreturn _alloFolioNumbers;'
  )();

  it('credits a standalone mid-page slide number once >=60% (>=3) of pages carry sequential edge folios', () => {
    const pages = [
      { pageNum: 1, text: 'RSU 57 Budget Presentation' },
      { pageNum: 2, text: 'Budget Overview\nSchool year priorities\n2' },
      { pageNum: 3, text: 'Enrollment Summary\nProjected counts\n3' },
      { pageNum: 4, text: 'Staffing Plan\nDistrict updates\n4' },
      // Slide 5 has slide number "5" extracted mid-page before chart legend text
      { pageNum: 5, text: 'Per Pupil Chart\nAnnual spending breakdown\n5\nState average legend\nNotes follow here' },
      { pageNum: 6, text: 'Capital Maintenance\nBuilding upgrades\n6' },
    ];
    expect(folios(pages).split(' ').sort()).toEqual(['2', '3', '4', '5', '6']);
  });

  it('does NOT credit a mid-page number on a slide that does not match pageNum + step or lacks >=60% edge pattern', () => {
    const pages = [
      { pageNum: 1, text: 'Slide 1\nBody text\n1' },
      { pageNum: 2, text: 'Slide 2\nBody text\n2' },
      { pageNum: 3, text: 'Slide 3\nBody text\n3' },
      { pageNum: 4, text: 'Quarterly Summary\nBody text 99 mid-page\nNotes at bottom' },
    ];
    expect(folios(pages).split(' ')).not.toContain('99');
    expect(folios(pages).split(' ')).not.toContain('4');
  });
});

describe('Round 4 — DPUB-ARIA 1.1 footnote/endnote normalization', () => {
  it('deterministic WCAG fixer strips invalid doc-footnote and deprecated doc-endnote from <li> and stamps role="doc-endnotes" on enclosing <section>', () => {
    const start = FIXERS_SRC.indexOf('const fixInvalidDpubAriaRoles =');
    expect(start).toBeGreaterThan(-1);
    const end = FIXERS_SRC.indexOf('\n  };\n', start);
    const body = FIXERS_SRC.slice(start, end + 5);
    const _serializeDomEdit = (_orig, doc) => '<!DOCTYPE html>' + doc.documentElement.outerHTML;
    const fixInvalidDpubAriaRoles = new Function(
      'DOMParser', '_serializeDomEdit', 'warnLog',
      body + '\nreturn fixInvalidDpubAriaRoles;'
    )(DOMParserImpl, _serializeDomEdit, () => {});

    const raw = '<!DOCTYPE html><html lang="en"><body><main><section aria-labelledby="fn-h"><h2 id="fn-h">Notes</h2><ol><li id="fn1" role="doc-footnote">First note.</li><li id="fn2" role="doc-endnote">Second note.</li></ol></section></main></body></html>';
    const res = fixInvalidDpubAriaRoles(raw);
    expect(res.fixCount).toBe(2);
    expect(res.html).toContain('role="doc-endnotes"');
    expect(res.html).not.toMatch(/<li\b[^>]*\brole=/i);
    // Fix loop also runs the regex safeguard
    expect(FIXLOOP_SRC).toContain('doc-(?:footnote|endnote)');
  });

  it('EPUB 3 XHTML serializer strips <li role="doc-footnote|doc-endnote"> and marks enclosing <section role="doc-endnotes">', () => {
    expect(VIEW_SRC).toContain("r === 'doc-footnote' || r === 'doc-endnote'");
    expect(VIEW_SRC).toContain("sec.setAttribute('role', 'doc-endnotes')");
    // Execute DOM logic directly on realistic STEM footnote HTML
    const doc = new DOMParserImpl().parseFromString(
      '<!DOCTYPE html><html lang="en"><body><main><section aria-labelledby="n"><h2 id="n">Notes</h2><ol><li id="fn1" role="doc-footnote">Calibrate probes.</li></ol></section></main></body></html>',
      'text/html'
    );
    doc.querySelectorAll('li[role]').forEach((li) => {
      const r = String(li.getAttribute('role') || '').trim().toLowerCase();
      if (r === 'doc-footnote' || r === 'doc-endnote') {
        li.removeAttribute('role');
        const sec = li.closest && li.closest('section');
        if (sec && !sec.hasAttribute('role')) sec.setAttribute('role', 'doc-endnotes');
      }
    });
    const out = new XMLSerializerImpl().serializeToString(doc.documentElement);
    expect(out).toContain('role="doc-endnotes"');
    expect(out).not.toMatch(/role="doc-footnote"/);
    expect(out).not.toMatch(/role="doc-endnote"/);
  });
});

describe('Round 4 — PdfAnnotations.matchToOutline content priority & kerning healing', () => {
  const items = [
    {
      id: 'e2',
      kind: 'landmark',
      text: '',
      full: 'Carta às Famílias sobre Creche Estimadas famílias das Escolas Públicas de Portland Só nos foi possível oferecer esse tipo de programa às famílias neste outono porque as famílias que trabalham dependem disso.',
    },
    {
      id: 'e4',
      kind: 'paragraph',
      text: 'Estimadas famílias das Escolas Públicas de Portland,',
      full: 'Estimadas famílias das Escolas Públicas de Portland,',
    },
    {
      id: 'e6',
      kind: 'paragraph',
      text: 'Só nos foi possível oferecer esse tipo de programa às famílias neste outono porque a Verba de Alívio do Coronavírus (CRF) federais que recebemos nos permitiram pagar 13 parceiros.',
      full: 'Só nos foi possível oferecer esse tipo de programa às famílias neste outono porque a Verba de Alívio do Coronavírus (CRF) federais que recebemos nos permitiram pagar 13 parceiros.',
    },
  ];

  it('prefers real paragraph elements over <main> landmark and heals 2-piece & 3-piece PDF kerning splits', () => {
    const noteMatch = PdfAnnotations.matchToOutline('Estimad as famílias das Escolas Públicas de Portland,', items);
    expect(noteMatch).toMatchObject({ id: 'e4', kind: 'paragraph', match: 'contains the marked words' });

    const hlMatch = PdfAnnotations.matchToOutline(
      'nos foi poss í vel oferecer e sse tipo de programa à s fam í lias neste outono porque Coronavírus (CRF) federais que recebemos nos permitiram pagar 13 parceiros',
      items
    );
    expect(hlMatch).toMatchObject({ id: 'e6', kind: 'paragraph' });
  });

  it('still falls back to a landmark only when no non-landmark content element matches', () => {
    const onlyLandmark = [{ id: 'e2', kind: 'landmark', text: 'Document', full: 'Standalone landmark text only' }];
    expect(PdfAnnotations.matchToOutline('Standalone landmark text', onlyLandmark)).toMatchObject({ id: 'e2', kind: 'landmark' });
  });
});

describe('Round 4 — assessSourceCoverage MathML token spacing & repeated multi-page <thead>', () => {
  globalThis.DOMParser = globalThis.DOMParser || DOMParserImpl;

  it('spaces MathML token elements so <msub> and <mfrac> match PDF text layers without Wingdings interference', () => {
    const src = 'pH = pK + log ( [A - ] / [HA] ) a 10\nM = n / V\nCalibrate probes.';
    const html = `<!DOCTYPE html><html lang="en"><body><main>
      <p><math xmlns="http://www.w3.org/1998/Math/MathML"><mrow><mi>pH</mi><mo>=</mo><msub><mi>pK</mi><mi>a</mi></msub><mo>+</mo><msub><mi>log</mi><mn>10</mn></msub><mo>(</mo><mfrac><mrow><mo>[</mo><msup><mi>A</mi><mo>-</mo></msup><mo>]</mo></mrow><mrow><mo>[</mo><mi>HA</mi><mo>]</mo></mrow></mfrac><mo>)</mo></mrow></math></p>
      <p><math xmlns="http://www.w3.org/1998/Math/MathML"><mrow><mi>M</mi><mo>=</mo><mfrac><mi>n</mi><mi>V</mi></mfrac></mrow></math></p>
      <ol><li>Calibrate probes.</li></ol>
    </main></body></html>`;
    const r = NP.assessSourceCoverage({ sourceText: src, outputHtml: html, pages: [{ pageNum: 1, text: src }], method: 'pdf-text-layer' });
    // Only '/' from plain-text fraction notation isn't in <mfrac>; all alphanumeric tokens (pk, a, log, 10, n, v) must match!
    const missingAlphaNum = r.missingWords.map((w) => w.word).filter((w) => /[a-z0-9]/i.test(w));
    expect(missingAlphaNum).toEqual([]);
  });

  it('drops repeated top-of-page-2 <thead> continuation headers (including rowspan="2" baseline order) when preserved in HTML <thead>', () => {
    const p1 = [
      'Intro paragraph one with plenty of context.',
      'Intro paragraph two.',
      'Intro paragraph three.',
      'Intro paragraph four.',
      'Intro paragraph five.',
      'Intro paragraph six.',
      'Intro paragraph seven.',
      'Intro paragraph eight.',
      'Stock Volumes (mL)',
      'Trial Total Volume (mL)',
      '0.10 M Acetic Acid 0.10 M Sodium Acetate',
      'Trial 1 25.00 25.00 50.00',
      'Trial 2 30.00 20.00 50.00',
    ].join('\n');
    const p2 = [
      'Stock Volumes (mL)',
      'Trial Total Volume (mL)',
      '0.10 M Acetic Acid 0.10 M Sodium Acetate',
      'Trial 3 20.00 30.00 50.00',
    ].join('\n');
    const html = `<!DOCTYPE html><html lang="en"><body><main>
      <p>Intro paragraph one with plenty of context.</p>
      <p>Intro paragraph two.</p><p>Intro paragraph three.</p><p>Intro paragraph four.</p>
      <p>Intro paragraph five.</p><p>Intro paragraph six.</p><p>Intro paragraph seven.</p><p>Intro paragraph eight.</p>
      <table>
        <thead>
          <tr><th rowspan="2">Trial</th><th colspan="2">Stock Volumes (mL)</th><th rowspan="2">Total Volume (mL)</th></tr>
          <tr><th>0.10 M Acetic Acid</th><th>0.10 M Sodium Acetate</th></tr>
        </thead>
        <tbody>
          <tr><th>Trial 1</th><td>25.00</td><td>25.00</td><td>50.00</td></tr>
          <tr><th>Trial 2</th><td>30.00</td><td>20.00</td><td>50.00</td></tr>
          <tr><th>Trial 3</th><td>20.00</td><td>30.00</td><td>50.00</td></tr>
        </tbody>
      </table>
    </main></body></html>`;
    const r = NP.assessSourceCoverage({
      sourceText: p1 + '\n\n' + p2,
      outputHtml: html,
      pages: [{ pageNum: 1, text: p1 }, { pageNum: 2, text: p2 }],
      method: 'pdf-text-layer',
    });
    expect(r).toMatchObject({ status: 'matched', missingTokens: 0 });

    // Honesty guard: if output HTML actually drops <thead>, repeated headers are NOT credited and missing header tokens are caught.
    const noThead = html.replace(/<thead>[\s\S]*?<\/thead>/, '');
    const bad = NP.assessSourceCoverage({
      sourceText: p1 + '\n\n' + p2,
      outputHtml: noThead,
      pages: [{ pageNum: 1, text: p1 }, { pageNum: 2, text: p2 }],
      method: 'pdf-text-layer',
    });
    expect(bad.status).toBe('review_required');
    expect(bad.missingTokens).toBeGreaterThan(0);
  });
});

describe('Round 4 — PDF/UA-2 styled <figure> wrapper & ISO 32005 Table 5 multi-page MCR/Sect hardening', () => {
  it('remediation_pdf_core.cjs handles styled <figure> wrappers with direct box MCIDs and multi-page /Table MCRs + /Sect graphics MCIDs', () => {
    expect(PDF_CORE_SRC).toContain('/\\/S\\s*\\/(?:Table|THead|TBody|TFoot|TR|L|Document|Part|Art|Sect|Aside|BlockQuote)\\b/');
    expect(PDF_CORE_SRC).toContain('/\\/Type\\s*\\/MCR\\b/');
    expect(PDF_CORE_SRC).toContain('if (!hasDescendantFigureWithAlt(childRefs, 0, new Set([num]))) continue;');
    // Still preserves the zero-text guard so text MCIDs are never artifacted
    expect(PDF_CORE_SRC).toContain('if (!/\\bBT\\b/.test(blk.inner))');
  });
});
