import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

// A link whose action is /GoTo with a chained /Next /URI https://... (Google Docs export: FPPS 2024 grant
// guidelines, "Link to final report form") was counted as an "other or chained" action, so no tagged PDF was
// made. A /Next chain of only /GoTo and http(s)/mailto/tel /URI actions is navigation; anything else in the
// chain still counts.

const source = readFileSync(resolve(process.cwd(), 'doc_pipeline_source.jsx'), 'utf8');
const start = source.indexOf('function _alloScanActiveContent(pdfDoc, PDFLibNS)');
const end = source.indexOf('// ── S7', start);
if (start < 0 || end < 0) throw new Error('active-content scanner not found');
const scanActiveContent = new Function(`${source.slice(start, end)}\nreturn _alloScanActiveContent;`)();

const PDFLibNS = { PDFName: { of: (name) => name } };
const dict = (values = {}) => ({ get: (name) => values[name], keys: () => Object.keys(values) });
const array = (values) => ({ size: () => values.length, get: (index) => values[index] });
const link = (A) => ({ node: dict({ Annots: array([dict({ Subtype: '/Link', A })]) }) });
const scan = (pages) => scanActiveContent({ context: { lookup: (v) => v }, catalog: dict({}), getPages: () => pages }, PDFLibNS);
const types = (r) => r.findings.map((f) => f.type);
const goto = (Next) => dict({ S: '/GoTo', D: array(['page', '/FitH', 959]), Next });
const uri = (u, Next) => dict({ S: '/URI', URI: u, Next });

describe('link /Next chains', () => {
  it('treats /GoTo followed by an https /URI as navigation', () => {
    const r = scan([link(goto(uri('https://www.example.org/final-report-form/')))]);
    expect(r).toMatchObject({ complete: true, any: false, findings: [] });
    expect(r.externalLinks).toBe(1);
  });

  it('accepts an array chain of navigation actions', () => {
    const r = scan([link(goto(array([uri('mailto:someone@example.org'), goto()])))]);
    expect(r).toMatchObject({ any: false, findings: [] });
  });

  it('still counts a chain that runs anything else', () => {
    expect(types(scan([link(goto(uri('javascript:alert(1)')))]))).toEqual(['other-actions']);
    expect(types(scan([link(goto(dict({ S: '/Launch', F: 'x.exe' })))]))).toEqual(['other-actions']);
    expect(types(scan([link(goto(array([uri('https://example.org/'), dict({ S: '/JavaScript', JS: 'x' })])))]))).toEqual(['other-actions']);
    expect(types(scan([link(goto(uri('https://example.org/', dict({ S: '/SubmitForm' }))))]))).toEqual(['other-actions']);
    expect(types(scan([link(goto(uri('file:///c:/x')))]))).toEqual(['other-actions']);
  });

  it('counts a self-referencing chain', () => {
    const loopValues = { S: '/GoTo', D: array([]) };
    const loop = dict(loopValues);
    loopValues.Next = loop;
    expect(types(scan([link(loop)]))).toEqual(['other-actions']);
  });
});
