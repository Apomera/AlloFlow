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
const privateFields = '<input hidden value="SECRET4"><input aria-hidden="true" value="SECRET5">' +
  '<input style="display:none" value="SECRET6"><textarea hidden>SECRET7</textarea>' +
  '<div style="visibility:hidden"><textarea>SECRET8</textarea></div>' +
  '<form style="display:none"><select><option selected>SECRET9</option></select></form>' +
  '<input autocomplete="one-time-code" value="SECRET10"><template><input value="SECRET11"></template>' +
  '<p aria-hidden="true"><input value="SECRET12"></p><input type="image" value="SECRET13">' +
  '<style>.masked {display:none !important} #private-zone > textarea {visibility:hidden} input[name=redact] {display:none}</style>' +
  '<p class="masked"><input value="SECRET14"></p><div id="private-zone"><textarea>SECRET15</textarea></div>' +
  '<input name="redact" value="SECRET16">';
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
it('preserves visible static form labels and selected values in final XHTML', async () => {
  const z = await archive('epub', fields + list);
  const xhtml = await z('OEBPS/content.xhtml');
  const page = parse(xhtml);
  expect(page.querySelector('label[for],form,input,textarea,select')).toBeNull();
  expect(page.documentElement.textContent).toContain('Observation');
  expect(page.getElementById('obs')?.textContent).toBe('Frost present');
  expect(page.documentElement.textContent).toContain('[x]');
  expect(page.documentElement.textContent).toContain('South');
  expect(xhtml).not.toMatch(/SECRET/);
});
it('keeps labels and usable blanks for empty worksheet fields without duplicating existing labels', async () => {
  const body = '<p><input id="site" aria-label="Field site"></p>' +
    '<p><input id="observer" placeholder="Observer name"></p>' +
    '<p><label for="date">Date</label><input id="date" aria-label="Date"></p>';
  const page = parse(await (await archive('epub', body))('OEBPS/content.xhtml'));
  for (const [id, name] of [['site', 'Field site'], ['observer', 'Observer name'], ['date', 'Date']]) {
    const field = page.getElementById(id);
    expect(field.textContent.trim()).toBe('___');
    expect(field.parentElement.textContent.trim().replace(/\s+/g, ' ')).toBe(name + ' ___');
  }
});
it('detects orphan labels in final XHTML', async () => {
  const z = await archive('epub', fields);
  const xhtml = await z('OEBPS/content.xhtml');
  const files = { mimetype: 'application/epub+zip', 'META-INF/container.xml': await z('META-INF/container.xml'),
    'OEBPS/content.xhtml': xhtml.replace('</body>', '<label for="gone">Orphan</label></body>') };
  const opf = files['META-INF/container.xml'].match(/full-path="([^"]+)"/)[1];
  files[opf] = await z(opf);
  const check = E.validateEpubNode(files);
  expect(check.issues.some(i => i.code === 'xhtml-label-target')).toBe(true);
});
it.each([
  ['epub', 'OEBPS/content.xhtml'], ['daisy', 'dtbook.xml'],
  ['odt', 'content.xml'], ['docx', 'word/document.xml'], ['brf', null],
])('omits private fields in the final %s bytes, including fields in hidden containers', async (format, part) => {
  const body = fields + privateFields + '<p><input aria-label="Sample" value="CLOUD"></p>';
  const raw = part ? await (await archive(format, body))(part)
    : Buffer.from((await E.exportAltFormatNode({ html: doc(body), format })).b64, 'base64').toString('ascii');
  const content = raw.replace(/[\r\n]/g, '');
  expect(content).not.toMatch(/SECRET/i);
  expect(content).toMatch(/CLOUD/);
  expect(content).toMatch(/Sample/i);
});
const multi = '<p>Weather <select multiple aria-label="Forecast"><option selected>RAIN</option><option>WIND</option>' +
  '<option selected>SNOW</option></select></p><div hidden><select multiple><option selected>SECRET</option>' +
  '<option selected>HIDDEN</option></select></div>';
it.each([
  ['epub', 'OEBPS/content.xhtml'], ['daisy', 'dtbook.xml'],
  ['odt', 'content.xml'], ['docx', 'word/document.xml'], ['brf', null],
])('retains each visible selection in the final %s and omits hidden choices', async (format, part) => {
  const raw = part ? await (await archive(format, multi))(part)
    : Buffer.from((await E.exportAltFormatNode({ html: doc(multi), format })).b64, 'base64').toString('ascii');
  expect(raw.replace(/[\r\n]/g, '')).toMatch(/RAIN.*SNOW/);
  expect(raw).not.toMatch(/SECRET|HIDDEN|WIND/);
});
it.each(['accessible', 'natural'])('reads each visible selection exactly once in %s mode', mode => {
  const words = segments(multi, mode);
  expect(words.match(/RAIN|SNOW/g)).toEqual(['RAIN', 'SNOW']);
  expect(words).not.toMatch(/SECRET|HIDDEN|WIND/);
});
it('keeps answers in the visible sorting widgets while excluding unrelated hidden selects', async () => {
  const body = '<div class="alloflow-cs-strip">Ice ' +
    '<select class="alloflow-cs-response" hidden><option selected>Solid</option></select></div>' +
    '<div class="alloflow-venn-activity"><div class="alloflow-venn-card">' +
    '<button class="alloflow-venn-card-button">Sun</button>' +
    '<select class="alloflow-venn-response" hidden><option selected>Star</option></select></div></div>' +
    '<select class="alloflow-cs-response" hidden><option selected>SECRET</option></select>' +
    '<div hidden><div class="alloflow-cs-strip"><select class="alloflow-cs-response" hidden>' +
    '<option selected>SECRET</option></select></div></div>';
  const content = await (await archive('epub', body))('OEBPS/content.xhtml');
  expect(content).toContain('Solid');
  expect(content).toContain('Star');
  expect(content).not.toContain('SECRET');
});
it.each(['accessible', 'natural'])('keeps private fields out of %s speech, saved markup and the read-along player', mode => {
  const html = doc(fields + privateFields);
  const { plan } = E.planDocumentNode({ html, mode, language: 'en' });
  const player = E.assembleReadAlongHtmlNode({ html, mode, audio: 'weather.mp3' });
  expect(plan.contentCoverage).toMatchObject({ status: 'matched', missingUnits: 0 });
  for (const output of [plan.bodyHtml, plan.html, player.html, plan.segments.map(s => s.text).join(' ')]) {
    expect(output).toContain('Frost present');
    expect(output).not.toMatch(/SECRET/);
  }
});
it('preserves adjacent read-along values, prompts and blanks without joining words or exposing private prompts', () => {
  const { plan } = E.planDocumentNode({ html: doc('<p>Read the form.</p>'), mode: 'accessible', language: 'en' });
  const prompts = '<p id="fields">Name<input value="Ada"><input placeholder="Date"><input>Next' +
    '<input type="password" placeholder="SECRET"><textarea hidden placeholder="SECRET"></textarea></p>';
  const readAlong = E.assembleReadAlongEpubFilesNode({
    plan: { ...plan, bodyHtml: plan.bodyHtml + prompts }, durations: plan.segments.map(() => 1),
  });
  const page = parse(readAlong.files['OEBPS/content.xhtml']);
  const row = page.getElementById('fields');
  expect(Array.from(row.querySelectorAll('span.allo-static-control'), el => el.textContent)).toEqual(['Ada', 'Date', '_____']);
  expect(row.textContent.replace(/\s+/g, ' ').trim()).toBe('Name Ada Date _____ Next');
  expect(row.outerHTML).not.toContain('SECRET');
});
it('preserves field and label destinations and uses the same conversion in the read-along EPUB', async () => {
  const body = '<p><a href="#obs">See observation</a> <a href="#label">Read label</a></p>' + fields;
  const { plan } = E.planDocumentNode({ html: doc(body), mode: 'accessible', language: 'en' });
  const readAlong = E.assembleReadAlongEpubFilesNode({
    plan: { ...plan, bodyHtml: plan.bodyHtml + privateFields }, durations: plan.segments.map(() => 1),
  });
  const main = await (await archive('epub', body))('OEBPS/content.xhtml');
  for (const xhtml of [main, readAlong.files['OEBPS/content.xhtml']]) {
    const page = parse(xhtml);
    expect(page.getElementById('obs')?.textContent.trim()).toBe('Frost present');
    expect(page.getElementById('label')?.textContent).toBe('Observation');
    expect(page.querySelector('a[href="#obs"]')).toBeTruthy();
    expect(page.querySelector('a[href="#label"]')).toBeTruthy();
    expect(page.querySelector('input,textarea,select,form,label')).toBeNull();
    expect(xhtml).not.toMatch(/SECRET/);
  }
});
it('emits destinations for form links in DAISY and ODT', async () => {
  const body = '<p><a href="#obs">See observation</a></p>' + fields;
  const dtbook = parse(await (await archive('daisy', body))('dtbook.xml'));
  expect(dtbook.querySelector('a[href="#obs"]')).toBeTruthy();
  expect(dtbook.getElementById('obs')?.textContent.trim()).toBe('Frost present');
  const odt = await (await archive('odt', body))('content.xml');
  expect(odt).toContain('xlink:href="#obs"');
  expect(odt).toContain('<text:bookmark text:name="obs"');
});
it('checks internal links in serialized content pages, including cross-chapter escapes, without reading external URLs', async () => {
  const body = '<section role="doc-chapter"><h2>Read</h2><p><a href="#%6Fbs">Read result</a>' +
    '<a href="https://example.invalid/book#unrelated">Elsewhere</a></p></section>' +
    '<section role="doc-chapter"><h2>Record</h2>' + fields + '</section>';
  const result = await E.exportAltFormatNode({ html: doc(body), format: 'epub', builderOptions: { splitChapters: true } });
  const z = await JSZip.loadAsync(Buffer.from(result.b64, 'base64'), { checkCRC32: true });
  const files = {};
  for (const key of Object.keys(z.files)) files[key] = await z.file(key).async('string');
  expect(files['OEBPS/chapter-1.xhtml']).toContain('href="chapter-2.xhtml#%6Fbs"');
  expect(result.valid, JSON.stringify(result.structuralErrors)).toBe(true);
  expect(E.validateEpubNode(files).valid).toBe(true);
  files['OEBPS/chapter-2.xhtml'] = files['OEBPS/chapter-2.xhtml'].replace('id="obs"', 'data-id="obs"');
  expect(E.validateEpubNode(files).issues.map(i => i.code)).toContain('xhtml-id-missing');
  files['OEBPS/chapter-1.xhtml'] = files['OEBPS/chapter-1.xhtml'].replace('href="chapter-2.xhtml#%6Fbs"', 'href="missing.xhtml#obs"');
  expect(E.validateEpubNode(files).issues.map(i => i.code)).toContain('xhtml-target-missing');
});
it('reports an orphan within the same content page independently of label checks', async () => {
  const result = await E.exportAltFormatNode({ html: doc('<p><a href="#gone">Result</a></p>'), format: 'epub' });
  expect(result.valid).toBe(false);
  expect(result.structuralErrors.map(i => i.code)).toContain('xhtml-id-missing');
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
it('marks unrepresentable braille text for review, reports structured non-Latin omissions, and keeps a clean control', async () => {
  const build = text => E.exportAltFormatNode({ format: 'brf', html: doc('<p>' + text + '</p>'), title: 'Weather' });
  const clean = await build('Frost');
  expect(clean).toMatchObject({
    reviewRequired: false,
    droppedCharacters: 0,
    nonLatinOmitted: false,
    fileName: 'Weather.brf',
    recommendedAlternatives: [],
    omissionSummary: { hasOmissions: false, hasNonLatinOmissions: false, droppedCount: 0, nonLatinDroppedCount: 0, scripts: [], nonLatinScripts: [] },
  });

  const arabic = await build('Frost مرحبا بالعالم');
  expect(arabic).toMatchObject({
    reviewRequired: true,
    deliveryStatus: 'review_required',
    droppedCharacters: 12,
    nonLatinOmitted: true,
    fileName: 'Weather-REVIEW.brf',
  });
  expect(arabic.omissionSummary).toMatchObject({
    hasOmissions: true,
    hasNonLatinOmissions: true,
    droppedCount: 12,
    nonLatinDroppedCount: 12,
    nonLatinScripts: ['Arabic'],
  });
  expect(arabic.omissionSummary.scripts).toEqual([{ script: 'Arabic', count: 12, nonLatin: true }]);
  expect(arabic.recommendedAlternatives).toEqual(expect.arrayContaining(['Tagged HTML', 'Accessible Word (DOCX)', 'EPUB 3', 'Audio Narration']));
  expect(arabic.warnings.join(' ')).toMatch(/Arabic \(12\)/);
  expect(arabic.warnings.join(' ')).toMatch(/Tagged HTML/);

  const preflight = E.inspectBrailleExportNode({ html: doc('<p>Frost مرحبا 中</p>') });
  expect(preflight).toMatchObject({
    supported: true,
    reviewRequired: true,
    omissionSummary: {
      hasOmissions: true,
      hasNonLatinOmissions: true,
      droppedCount: 6,
      nonLatinDroppedCount: 6,
    },
  });
  expect(preflight.omissionSummary.nonLatinScripts).toEqual(['Arabic', 'CJK (Chinese/Japanese)']);
});

it('supports repeatTableHeaders in Node fast-path narration planning and text export', () => {
  const tableHtml = doc('<table><thead><tr><th scope="col">Time</th><th scope="col">Temp</th></tr></thead><tbody><tr><th scope="row">Sunrise</th><td>-5 °C</td></tr></tbody></table>');
  const planned = E.planDocumentNode({ html: tableHtml, mode: 'accessible', language: 'en', repeatTableHeaders: true });
  expect(planned.supported).toBe(true);
  expect(planned.plan.contentCoverage).toMatchObject({ status: 'matched', missingUnits: 0 });
  const spoken = planned.plan.segments.map(s => s.text).join(' ');
  expect(spoken).toContain('Sunrise, Temp: -5 °C');

  const textRes = E.buildNarrationTextNode({ html: tableHtml, mode: 'accessible', announceTableHeaders: true });
  expect(textRes.supported).toBe(true);
  expect(textRes.repeatTableHeaders).toBe(true);
  expect(textRes.text).toContain('Sunrise, Temp: -5 °C');

  const natPlan = E.planDocumentNode({ html: tableHtml, mode: 'natural', language: 'en', repeatTableHeaders: true });
  expect(natPlan.supported).toBe(true);
  expect(natPlan.plan.contentCoverage).toMatchObject({ status: 'matched', missingUnits: 0 });
  const natSpoken = natPlan.plan.segments.map(s => s.text).join(' ');
  expect(natSpoken).toContain('Time: Sunrise, Sunrise, Temp: -5 °C.');
  expect(natSpoken).not.toContain('Time: Sunrise, Temp:');

  const natTextRes = E.buildNarrationTextNode({ html: tableHtml, mode: 'natural', repeatTableHeaders: true });
  expect(natTextRes.supported).toBe(true);
  expect(natTextRes.text).toContain('Time: Sunrise, Sunrise, Temp: -5 °C.');
  expect(natTextRes.text).not.toContain('Time: Sunrise, Temp:');
});
