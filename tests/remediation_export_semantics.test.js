// Open the bytes from the same offline serializers the connector uses.
import { it, expect, afterAll } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
const require = createRequire(import.meta.url);
const JSZip = require('jszip');
const E = require('../desktop/mcp/remediation_node_exporters.cjs');
afterAll(() => E.resetNodeExporterCache());

const list = '<ol start="4"><li>Measure <ol reversed start="8"><li>East</li><li>West</li></ol></li>' +
  '<li>Compare</li><li value="10">Explain</li><li>Check</li></ol>';
const fields = '<form><p><label id="label" for="obs">Observation</label> <input id="obs" value="Frost present"></p>' +
  '<p><label><input type="checkbox" checked> Measured twice</label></p>' +
  '<p>Direction <select><option>North</option><option selected>South</option></select></p>' +
  '<p><input type="hidden" value="SECRET1"><input type="password" value="SECRET2">' +
  '<input type="file" value="SECRET3"></p></form>';
const doc = body => '<!doctype html><html lang="en"><head><title>Weather</title></head>' +
  '<body><main><h1>Weather</h1>' + body + '</main></body></html>';
const parse = xml => {
  const d = new DOMParser().parseFromString(xml, 'application/xml');
  expect(d.querySelector('parsererror')).toBeNull();
  return d;
};
async function archive(format, body = list) {
  const build = /^(docx|odt)$/.test(format) ? E.exportAccessibleOfficeNode : E.exportAltFormatNode;
  const result = await build({ html: doc(body), title: 'Weather', format });
  expect(result.supported, result.reason).toBe(true);
  const z = await JSZip.loadAsync(Buffer.from(result.b64, 'base64'), { checkCRC32: true });
  return async name => z.file(name).async('string');
}
const segments = (body, mode = 'accessible') => {
  const { plan } = E.planDocumentNode({ html: doc(body), mode, language: 'auto' });
  expect(plan.contentCoverage).toMatchObject({ status: 'matched', missingUnits: 0 });
  return plan.segments.map(s => s.text).join(' ').replace(/\s+/g, ' ');
};

it('uses real Word numbering references for nested, reversed and reset counters', async () => {
  const read = await archive('docx');
  const body = parse(await read('word/document.xml'));
  const numbering = parse(await read('word/numbering.xml'));
  const elements = (root, name) => Array.from(root.getElementsByTagName('w:' + name));
  const value = (root, name) => elements(root, name)[0].getAttribute('w:val');
  const starts = new Map();
  for (const n of elements(numbering, 'num')) {
    const id = value(n, 'abstractNumId');
    const def = elements(numbering, 'abstractNum').find(a => a.getAttribute('w:abstractNumId') === id);
    starts.set(n.getAttribute('w:numId'), elements(def, 'lvl').map(lvl => Number(value(lvl, 'start'))));
  }
  const next = new Map(), actual = [];
  for (const p of elements(body, 'p')) {
    if (!elements(p, 'numPr').length) continue;
    const id = value(p, 'numId'), level = Number(value(p, 'ilvl'));
    const number = next.get(id) ?? starts.get(id)[level];
    actual.push(number);
    next.set(id, number + 1);
  }
  expect(actual).toEqual([4, 8, 7, 5, 10, 11]);
});
it('persists the same counter restarts in ODT and DTBook', async () => {
  const odt = parse(await (await archive('odt'))('content.xml'));
  const dtbook = parse(await (await archive('daisy'))('dtbook.xml'));
  expect(Array.from(odt.getElementsByTagName('text:list-item')).map(x => x.getAttribute('text:start-value')).filter(Boolean))
    .toEqual(['4', '8', '7', '10']);
  expect(Array.from(dtbook.getElementsByTagName('list')).map(x => x.getAttribute('start')).filter(Boolean))
    .toEqual(['4', '8', '7', '10']);
});
it('preserves visible static form labels and detects orphan labels in final XHTML', async () => {
  const z = await archive('epub', fields + list);
  const xhtml = await z('OEBPS/content.xhtml');
  const page = parse(xhtml);
  expect(page.querySelector('label[for],form,input,textarea,select')).toBeNull();
  expect(page.documentElement.textContent).toContain('Observation');
  expect(page.getElementById('obs')?.textContent).toBe('Frost present');
  expect(page.documentElement.textContent).toContain('[x]');
  expect(page.documentElement.textContent).toContain('South');
  expect(xhtml).not.toMatch(/SECRET/);
  const files = { mimetype: 'application/epub+zip', 'META-INF/container.xml': await z('META-INF/container.xml'),
    'OEBPS/content.xhtml': xhtml.replace('</body>', '<label for="gone">Orphan</label></body>') };
  const opf = files['META-INF/container.xml'].match(/full-path="([^"]+)"/)[1];
  files[opf] = await z(opf);
  const check = E.validateEpubNode(files);
  expect(check.issues.some(i => i.code === 'xhtml-label-target')).toBe(true);
});
it.each(['accessible', 'natural'])('keeps source task details in %s narration', mode => {
  const body = list + fields + '<p>Area 12 m<sup>2</sup>. Formula H<sub>2</sub>O.</p>';
  const words = segments(body, mode);
  expect(words).toMatch(/4\. Measure.*8\. East.*7\. West.*5\. Compare.*10\. Explain.*11\. Check/);
  expect(words).toContain('Frost present');
  expect(words).toContain('checked');
  expect(words).toContain('South');
  expect(words).toContain('superscript 2');
  expect(words).toContain('subscript 2');
  expect(words).not.toContain('SECRET');
  expect(segments(body.replace(' checked', ''), mode)).toContain('not checked');
  expect(segments(body.replace('Frost present', 'No frost'), mode)).toContain('No frost');
});
it('checks the spoken field value even when the label and all prose survive', () => {
  const module = new Function('DOMParser', readFileSync('document_narration_text_module.js', 'utf8') + ';return AlloNarrationText;')(DOMParser);
  const planner = require('../desktop/mcp/remediation_narration_plan.cjs');
  const result = planner.planDocument({ html: doc('<p>Reading <input value="Frost"></p>'), mode: 'accessible' }, {
    ...module, sanitize: html => html,
    accessibleText: html => [{ language: 'en', text: html.includes('Reading') ? 'Reading' : 'Weather' }],
  });
  expect(result.contentCoverage).toMatchObject({ status: 'blocked', missingUnits: 1 });
});
it('marks unrepresentable braille text for review and keeps a clean control', async () => {
  const build = text => E.exportAltFormatNode({ format: 'brf', html: doc('<p>' + text + '</p>'), title: 'Weather' });
  expect(await build('Frost')).toMatchObject({ reviewRequired: false, droppedCharacters: 0, fileName: 'Weather.brf' });
  expect(await build('Frost ب')).toMatchObject({ reviewRequired: true, deliveryStatus: 'review_required', droppedCharacters: 1, fileName: 'Weather-REVIEW.brf' });
});
