import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { sliceBetween } from './helpers/anchored_slice.js';

const source = readFileSync('doc_pipeline_source.jsx', 'utf8');
const FILE = { file: 'doc_pipeline_source.jsx' };
// The slices parse data-crop with the module's own JSON reviver (top of the file, 2026-12-07): the real line,
// or the free name throws inside the helper's try and every control survives.
const reviverLine = sliceBetween(source, 'const _dpSafeJsonReviver = ', '\n', { ...FILE, includeEnd: true });
const helperCode = reviverLine + sliceBetween(source, 'function _stripGeneratedImageEditorControls(html, stripFileHandlers) {', 'function _alloSanitizeRemediationHtml', FILE);
const stripCode = sliceBetween(source, 'function _stripExecutableScripts(html, opts) {', '\n}', { ...FILE, includeEnd: true });
const cleanup = new Function(helperCode + '\nreturn _stripGeneratedImageEditorControls;')();
const strip = new Function(helperCode + stripCode + '\nreturn _stripExecutableScripts;')();
const sanitizerCode = 'var _ALLO_MAX_IMPORTED_HTML_CHARS = 128 * 1024 * 1024;\n' + reviverLine + sliceBetween(source, 'function _alloDecodeImportedCss', 'function _alloSanitizeRemediationProject', FILE);
const sanitize = new Function(sanitizerCode + '\nreturn _alloSanitizeRemediationHtml;')();
const legacy = readFileSync('tests/fixtures/mcp_crop_legacy.html', 'utf8');
const parse = html => new DOMParser().parseFromString(html, 'text/html');
const cropButton = legacy.match(/<button\b[^>]*onclick="window\.__pdfCropImage[\s\S]*?<\/button>/)[0];
const replaceLabel = legacy.match(/<label\b[\s\S]*?<\/label>/)[0];
const generatedTemplate = source.match(/\$\{hasCropData \? (`<button[^\n]+`) : ''\}/)[1];
const generatedButton = new Function('imgId', 'return ' + generatedTemplate)('pdf-img-1');
const current = legacy.replace(cropButton, generatedButton).replace('<label ', '<label data-alloflow-image-replace="pdf-img-1" ');
const markuplessButton = generatedButton.replace(/ onclick="[^"]*"/, '');
const ld = '<script type="application/ld+json">{"name":"data", "example":"<button>Adjust Crop</button>"}</script>';

describe('static image control cleanup preserves document source', () => {
  it('removes the actual legacy crop button even when scripts are already absent', () => {
    expect(strip(legacy)).toBe(legacy.replace(cropButton, ''));
  });
  it('marks the current generated crop button and removes it with handlers present', () => {
    expect(generatedButton).toContain('data-alloflow-crop-control="pdf-img-1"');
    expect(strip(current)).toBe(current.replace(generatedButton, ''));
  });
  it('recognizes owned crop and Replace controls after handlers were already removed', () => {
    const html = current.replace(generatedButton, markuplessButton).replace(/ onchange="[^"]*"/, '');
    const result = cleanup(html, true);
    expect(parse(result).querySelector('[data-alloflow-crop-control],[data-alloflow-image-replace]')).toBeNull();
    expect(result).toContain('<figcaption');
  });
  it('preserves raw MCP Replace label and handler byte for byte', () => {
    expect(strip(legacy)).toContain(replaceLabel);
    expect(strip(legacy)).toContain('r.readAsDataURL(f)');
  });
  it('a delivered file (stripImageReplace) also drops the generated Replace control, nothing else', () => {
    // 2026-10-19: the MCP lane delivers a static document, so fixAndVerifyPdf passes staticDelivery.
    const delivered = strip(current, { stripImageReplace: true });
    expect(parse(delivered).querySelector('[data-alloflow-crop-control],[data-alloflow-image-replace],input[type="file"]')).toBeNull();
    // (2026-10-27) ...and the crop editor's own data-crop coordinates. (2026-11-03) Where the figure was cut from
    // stays as page fractions (canvas 918x1188, x 108 y 123 w 702 h 124): the tagged PDF links each crop to its part.
    expect(delivered).toBe(current.replace(generatedButton, '').replace(current.match(/<label\b[\s\S]*?<\/label>/)[0], '').replace(/ data-crop="[^"<>]*"/g, ' data-allo-source-crop="1 0.1176 0.1035 0.8824 0.2079"'));
    expect(strip(current)).toContain('data-alloflow-image-replace="pdf-img-1"');
  });
  it('fixAndVerifyPdf strips Replace only when the caller asks for a static delivery', () => {
    // includes(), not toContain: a failing toContain diffs the whole multi-MB source
    expect(source.includes('_stripExecutableScripts(accessibleHtml, { stripImageReplace: !!(batchOverrides && batchOverrides.staticDelivery === true) })'), 'fixAndVerifyPdf passes staticDelivery to the script strip').toBe(true);
    expect(/\n\s+staticDelivery: true,\n/.test(readFileSync('desktop/mcp/remediation_headless_driver.cjs', 'utf8')), 'the MCP driver asks for a static delivery').toBe(true);
  });
  it('removes only the exact legacy controls at the handler-stripping boundary', () => {
    expect(cleanup(legacy, true)).toBe(legacy.replace(cropButton, '').replace(replaceLabel, ''));
  });
  it('preserves image bytes, transcript, captions, entities, and unknown toolbar children', () => {
    const content = '<p id="source-note">A &amp; B &lt; C</p><button id="source-button" onclick="this.textContent=\'Clicked\'">Source control</button><label id="source-label">Answer<input type="text"></label>';
    const html = legacy.replace(cropButton, cropButton + content);
    expect(cleanup(html, true)).toBe(html.replace(cropButton, '').replace(replaceLabel, ''));
    expect(cleanup(html, true)).toContain(content);
  });
  it('is idempotent with executable scripts removed and JSON-LD kept', () => {
    const html = ld + legacy + '<script>window.__pdfCropImage=function(){};</script>';
    const once = strip(html);
    expect(once).toBe(ld + legacy.replace(cropButton, ''));
    expect(strip(once)).toBe(once);
    expect(cleanup(cleanup(html, true), true)).toBe(cleanup(html, true));
  });
  it.each([
    ['unowned handler', html => html.replace(/onclick="window\.__pdfCropImage[^"]*"/, 'onclick="sourceCrop()"')],
    ['different handler target', html => html.replace("__pdfCropImage('pdf-img-1')", "__pdfCropImage('pdf-img-2')")],
    ['extra handler action', html => html.replace("__pdfCropImage('pdf-img-1')", "__pdfCropImage('pdf-img-1');sourceAction()")],
    ['wrong figure id', html => html.replace('id="pdf-img-1-figure"', 'id="source-figure"')],
    ['wrong index', html => html.replace('data-img-idx="1"', 'data-img-idx="2"')],
    ['missing crop', html => html.replace(/ data-crop="[^"]*"/, '')],
    ['invalid crop', html => html.replace(/ data-crop="[^"]*"/, ' data-crop="{}"')],
    ['wrong container', html => html.replace('id="pdf-img-1-container"', 'id="source-container"')],
    ['text and aria label alone', html => html.replace(/ onclick="window\.__pdfCropImage[^"]*"/, '')],
  ])('preserves a source-like crop near miss: %s', (_name, change) => {
    const html = change(legacy);
    expect(cleanup(html, false)).toBe(html);
  });
  it.each([
    ['unknown prose in crop', html => html.replace('Adjust Crop</button>', 'Adjust Crop<p>Source prose</p></button>')],
    ['unknown prose in Replace', html => html.replace('</label>', '<span>Source prose</span></label>')],
    ['unrelated input in Replace', html => html.replace('</label>', '<input type="text" value="Source"></label>')],
    ['source-authored Replace handler', html => html.replace(/ onchange="[^"]*"/, ' onchange="sourceUpload(this)"')],
  ])('keeps source content inside a control: %s', (_name, change) => {
    const html = change(legacy);
    const result = cleanup(html, true);
    if (_name.includes('crop')) expect(result).toContain('Source prose</p></button>');
    else expect(result).toContain(change(replaceLabel));
  });
  it('does not treat buttons in raw text, comments, or quoted attributes as controls', () => {
    const examples = '<!--' + legacy + '--><textarea>' + legacy + '</textarea><style>.example{content:"<button>Adjust Crop</button>"}</style>'
      + '<div title="<button data-alloflow-crop-control=\'pdf-img-1\'>Adjust Crop</button>">Source</div>' + ld;
    expect(cleanup(examples, true)).toBe(examples);
    const html = legacy.replace(cropButton, cropButton.replace('<button ', '<button title="A > B and C < D" '));
    expect(cleanup(html, false)).toBe(legacy.replace(cropButton, ''));
  });
  it('preserves malformed nested or unclosed buttons instead of deleting source ranges', () => {
    const nested = legacy.replace('Adjust Crop</button>', 'Adjust Crop<button>Source</button></button>');
    expect(cleanup(nested, false)).toBe(nested);
    const unclosed = legacy.replace('</button>', '');
    expect(cleanup(unclosed, false)).toBe(unclosed);
  });
  it('preserves following source prose when browser repair closes a malformed control early', () => {
    const crop = parse(legacy).querySelector('figure').getAttribute('data-crop').replace(/"/g, '&quot;');
    const html = '<figure id="pdf-img-1-figure" data-img-idx="1" data-crop="' + crop + '"><div id="pdf-img-1-container">'
      + '<button onclick="window.__pdfCropImage &amp;&amp; window.__pdfCropImage(\'pdf-img-1\')">Adjust Crop</div>'
      + '<p id="source-instruction">Submit the worksheet tomorrow.</p></button></figure>';
    expect(cleanup(html, false)).toBe(html);
    expect(parse(cleanup(html, true)).querySelector('#source-instruction').textContent).toBe('Submit the worksheet tomorrow.');
  });
  it.each([undefined, class { parseFromString() { throw new Error('unavailable'); } }])('preserves crop content when DOM parsing is unavailable (%#)', parser => {
    const noParserCleanup = new Function('DOMParser', helperCode + '\nreturn _stripGeneratedImageEditorControls;')(parser);
    const noParserStrip = new Function('DOMParser', helperCode + stripCode + '\nreturn _stripExecutableScripts;')(parser);
    expect(noParserCleanup(legacy, true)).toBe(legacy);
    expect(noParserStrip(legacy + ld + '<script>execute()</script>')).toBe(legacy + ld);
  });
  it('canonical sanitization removes legacy picker before stripping its signature', () => {
    const out = parse(sanitize(legacy));
    expect(out.querySelector('input[type="file"]')).toBeNull();
    expect(out.querySelector('button')).toBeNull();
    expect(out.querySelector('img').getAttribute('src')).toBe(parse(legacy).querySelector('img').getAttribute('src'));
    expect(out.querySelector('figcaption').textContent).toBe(parse(legacy).querySelector('figcaption').textContent);
  });
});
