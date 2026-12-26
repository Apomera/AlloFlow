import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { parse } = require('@babel/parser');
const { toGrade1BRF } = require('../liblouis_braille_loader.js');
const view = readFileSync('view_export_preview_source.jsx', 'utf8');
const helpers = new Function(view.slice(view.indexOf('const _BUILDER_STYLE_GALLERY'), view.indexOf('function ExportPreviewView')) + '\nreturn { _builderPruneMissingDescriptions, _builderClearResponseState, _builderSyncLiveFormState, _builderSanitizeAssessmentRoot, clean: _builderCleanMarkdownRoot, markdown: _builderMarkdownFromRoot, image: _builderFetchExportImage, finalize: _builderFinalizeDocumentForExport };')();
const ast = parse(view, { sourceType: 'script', plugins: ['jsx'] });
const callbacks = [];
function visit(node) {
  if (!node || typeof node !== 'object') return;
  if (node.type === 'JSXElement' && node.openingElement.name.name === 'button') {
    const attribute = node.openingElement.attributes.find(item => item.name?.name === 'onClick');
    if (attribute?.value?.expression) callbacks.push({ text: view.slice(node.start, node.end), code: view.slice(attribute.value.expression.start, attribute.value.expression.end) });
  }
  for (const [key, value] of Object.entries(node)) {
    if (['start', 'end', 'loc'].includes(key)) continue;
    if (Array.isArray(value)) value.forEach(visit); else if (value && typeof value === 'object') visit(value);
  }
}
visit(ast);
function callback(marker, environment) {
  const matches = callbacks.filter(item => item.text.includes(marker));
  expect(matches).toHaveLength(1);
  return new Function(...Object.keys(environment), 'return (' + matches[0].code + ');')(...Object.values(environment));
}
function doc(body, title = 'Live lesson') { const value = document.implementation.createHTMLDocument(title); value.documentElement.lang = 'en'; value.body.innerHTML = body; return value; }
class CaptureBlob { constructor(parts) { this.text = parts.join(''); } }
function environment(document, extra = {}) {
  return { exportPreviewRef: { current: { contentDocument: document } }, exportConfig: {}, altExportBusy: '',
    builderText: (key, fallback, vars) => {
      let text = String(fallback || key || '');
      if (vars && typeof vars === 'object') {
        Object.entries(vars).forEach(([k, v]) => { text = text.replace(new RegExp('\\{' + k + '\\}', 'g'), String(v)); });
      }
      return text;
    },
    beginAlternativeExport: vi.fn(() => true), finishAlternativeExport: vi.fn(), runBuilderPreflight: () => ({ errors: 0 }),
    _builderPruneMissingDescriptions: helpers._builderPruneMissingDescriptions, _builderClearResponseState: helpers._builderClearResponseState,
    _builderSyncLiveFormState: helpers._builderSyncLiveFormState, _builderSanitizeAssessmentRoot: helpers._builderSanitizeAssessmentRoot,
    _builderCleanMarkdownRoot: helpers.clean, _builderMarkdownFromRoot: helpers.markdown,
    _builderFinalizeDocumentForExport: helpers.finalize, _builderStripEditorBreakMetadata() {},
    _builderFetchExportImage: helpers.image, window, Blob: CaptureBlob,
    downloadBuilderBlob: vi.fn(), addToast: vi.fn(), ...extra };
}
beforeAll(() => { new Function(readFileSync('export_source.jsx', 'utf8'))(); new Function(readFileSync('export_handlers_module.js', 'utf8'))(); });
afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals(); vi.useRealTimers(); delete window.AlloModules.AccessibleOfficeExport; delete window.__alloEnsurePdfAuditView; delete window.AlloBraille; delete window.__alloLoadPlugin; delete window.AlloMathSpeech; });

describe('Delivery from an edited quiz preview', () => {
  function quizPreview() {
    const preview = doc(`<h1>Plant detective</h1>
      <div class="quiz-box" data-allo-runtime-bound="1" data-allo-dir-bound="1"><div class="question" data-gm-bound="1" data-venn-ready="1" data-correct="1">
        <p id="prompt">What provides the carbon?</p>
        <div class="options" role="radiogroup" aria-describedby="prompt clue">
          <input type="radio" value="A" checked data-choice-feedback="PRIVATECLUE">
          <input type="radio" value="B">
        </div>
        <p id="clue" class="alloflow-quiz-feedback" data-quiz-spoken="choice">PRIVATECLUE</p>
        <input type="hidden" data-quiz-practice-history data-allo-response-key="x:practice" value="PRIVATEHISTORY">
        <details data-quiz-new-example><summary>New example</summary><p>EXTRAPROMPT</p></details>
        <textarea data-allo-response-key="x">OLDVALUE</textarea>
        <input type="text" value="TYPEDINPUT">
        <select><option value="">Choose</option><option selected value="B">Air</option></select>
      </div></div>
      <div class="teacher-view"><h2>TEACHERKEY</h2></div>`);
    preview.querySelector('textarea').value = 'REHEARSALRESPONSE';
    preview.body.setAttribute('data-allo-user-edited', '1');
    return preview;
  }
  it.each([{ assessmentMode: true }, { includeStudentResponses: false }])('clears form properties as well as markup in text copies with %j', async exportConfig => {
    const source = quizPreview();
    const root = helpers.clean(source, { ...exportConfig, includeTeacherKey: false });
    expect(root.outerHTML).not.toMatch(/TEACHERKEY|REHEARSALRESPONSE|OLDVALUE|TYPEDINPUT|PRIVATEHISTORY/);
    expect(root.textContent).toContain('What provides the carbon?');
    if (exportConfig.assessmentMode) expect(root.outerHTML).not.toMatch(/PRIVATECLUE|EXTRAPROMPT/);
    const env = environment(source, { exportConfig, history: [] });
    await callback('Building NotebookLM source', env)();
    const text = env.downloadBuilderBlob.mock.calls[0][0].text;
    expect(text).not.toMatch(/REHEARSALRESPONSE|OLDVALUE|TYPEDINPUT|PRIVATEHISTORY/);
    expect(text).toContain('What provides the carbon?');
    expect(source.querySelector('textarea').value).toBe('REHEARSALRESPONSE');
  });
  it.each(['Builder', 'graded HTML'])('reopens unfilled selects without choosing the first answer or shifting keys in %s', mode => {
    const source = doc('<div class="question"><select><option>Red</option><option selected>Blue</option></select>' +
      '<select><option value="0">Yes</option><option selected value="1">No</option><option value="">Choose</option></select>' +
      '<select multiple><option selected>Lake</option><option selected>Pond</option></select></div>');
    const clone = source.body.cloneNode(true);
    if (mode === 'Builder') helpers._builderClearResponseState(clone);
    const html = mode === 'Builder' ? clone.innerHTML
      : window.AlloModules.ExportHandlers.sanitizeAssessmentStudentHtml(clone.innerHTML);
    const reopened = new DOMParser().parseFromString(html, 'text/html');
    const [noBlank, existing, multiple] = reopened.querySelectorAll('select');
    expect(noBlank.value).toBe('');
    expect([...noBlank.options].map(o => o.value)).toEqual(['Red', 'Blue', '']);
    expect(existing.value).toBe('');
    expect(existing.options.length).toBe(3);
    expect([...multiple.options].filter(o => o.selected)).toHaveLength(0);
    expect(multiple.options.length).toBe(2);
    expect(source.querySelector('select').value).toBe('Blue');
    helpers._builderClearResponseState(reopened);
    expect(noBlank.options.length).toBe(3);
  });
  it('retains an explicitly unanswered select across a completed-work round trip', () => {
    const source = doc('<select><option>East</option><option>West</option></select>');
    source.querySelector('select').selectedIndex = -1;
    const copy = source.body.cloneNode(true);
    helpers._builderSyncLiveFormState(source.body, copy);
    expect(doc(copy.innerHTML).querySelector('select').value).toBe('');
    expect(source.querySelectorAll('option')).toHaveLength(2);
  });
  it('strips stale practice hints, attempts and prompts from an assessment, retaining valid descriptions', () => {
    const source = quizPreview();
    const clean = window.AlloModules.ExportHandlers.sanitizeAssessmentStudentHtml(source.documentElement.outerHTML);
    expect(clean).not.toMatch(/TEACHERKEY|PRIVATECLUE|PRIVATEHISTORY|EXTRAPROMPT|OLDVALUE|TYPEDINPUT/);
    const copy = new DOMParser().parseFromString(clean, 'text/html');
    expect(copy.querySelector('[role="radiogroup"]').getAttribute('aria-describedby')).toBe('prompt');
    expect(copy.querySelector('input[type=radio]').value).toBe('A');
    expect(copy.querySelector('input[type=radio]').checked).toBe(false);
    expect(copy.querySelector('select').value).toBe('');
  });
  it('keeps an empty feedback region in the practice file after removing teacher content', () => {
    const { studentHtml, teacherHtml } = window.AlloModules.ExportHandlers.separateStudentTeacherHtml(quizPreview().documentElement.outerHTML);
    expect(teacherHtml).toContain('TEACHERKEY');
    expect(studentHtml).not.toContain('TEACHERKEY');
    const student = new DOMParser().parseFromString(studentHtml, 'text/html');
    expect(student.getElementById('clue').textContent).toBe('');
    expect(student.querySelector('[data-choice-feedback]').getAttribute('data-choice-feedback')).toBe('PRIVATECLUE');
  });
  it.each(['print', 'worksheet'])('honors Student Copy even with a teacher key enabled in %s', async mode => {
    const preview = quizPreview();
    let html = '';
    const popup = { document: { doctype: {}, replaceChild(root) { html += root.outerHTML; } }, print() {}, focus() {}, close() {} };
    vi.spyOn(window, 'open').mockReturnValue(popup);
    const done = await window.AlloModules.ExportHandlers.executeExportFromPreview({
      _docPipeline: {}, addToast: vi.fn(), t: key => key, builderViewFilter: 'student',
      exportPreviewMode: mode, exportPreviewRef: { current: { contentDocument: preview } },
      exportConfig: { includeTeacherKey: true, includeStudentResponses: false }, history: [],
      generateFullPackHTML: () => '', getExportableHistory: () => [], getSkippedResources: () => [],
    });
    expect(done).toBe(true);
    expect(html).toContain('What provides the carbon?');
    expect(html).not.toMatch(/TEACHERKEY|REHEARSALRESPONSE|TYPEDINPUT|OLDVALUE|PRIVATEHISTORY/);
    expect(html).not.toMatch(/data-allo-(?:runtime|dir)-bound|data-gm-bound|data-venn-ready/);
    expect(preview.querySelector('.quiz-box').getAttribute('data-allo-runtime-bound')).toBe('1');
    expect(preview.body.textContent).toContain('TEACHERKEY');
  });
});

describe('live Builder Slides fidelity', () => {
  function api() { return window.AlloModules.createExport({ liveRef: { current: { history: [{ type: 'simplified', data: 'OLD_VALUE_10' }], sourceTopic: 'Lesson', gradeLevel: '5', addToast: vi.fn(), t: key => key } }, warnLog() {}, debugLog() {}, escapeXml: text => text, generateUUID: () => 'id' }); }
  it.each(['ready', 'standalone', 'legacy'])('hands the live preview to the real slide handler with the %s exporter', async mode => {
    const build = vi.fn(async args => ({ blob: new Blob([args.html]), fileName: 'live.pptx', message: 'Review the slides.' }));
    const register = async () => {
      await Promise.resolve();
      window.AlloModules.AccessibleOfficeExport = { build };
    };
    const standalone = vi.fn(register), legacy = vi.fn(register);
    if (mode === 'ready') await register();
    vi.stubGlobal('__alloEnsureDocumentExporters', mode === 'legacy' ? undefined : standalone);
    vi.stubGlobal('__alloEnsurePdfAuditView', legacy);
    vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:slides'); vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {}); vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    const handler = api(), close = vi.fn(), preview = doc('<h1>LIVE_EDITED_TITLE</h1><p>LIVE_VALUE_42</p>');
    const result = await window.AlloModules.ExportHandlers.executeExportFromPreview({ _docPipeline: {}, addToast: vi.fn(), t: key => key,
      exportPreviewMode: 'slides', exportPreviewRef: { current: { contentDocument: preview } }, generateFullPackHTML: () => '', getExportableHistory: () => [], getSkippedResources: () => [],
      sourceTopic: 'Lesson', studentResponses: {}, exportConfig: {}, history: [], setShowExportPreview: close, handleExportSlides: options => handler.handleExportSlides({ ...options, history: [{ type: 'simplified', data: 'OLD_VALUE_10' }] }) });
    expect(result).toBe(true); expect(close).toHaveBeenCalledWith(false);
    expect(standalone).toHaveBeenCalledTimes(mode === 'standalone' ? 1 : 0);
    expect(legacy).toHaveBeenCalledTimes(mode === 'legacy' ? 1 : 0);
    expect(build).toHaveBeenCalledWith(expect.objectContaining({ format: 'pptx', html: expect.stringContaining('LIVE_VALUE_42') }));
    expect(build.mock.calls[0][0].html).not.toContain('OLD_VALUE_10'); expect(build.mock.calls[0][0].html).toContain('LIVE_EDITED_TITLE');
  });
  it.each(['missing exporter', 'failed build', 'empty snapshot'])('never falls back to History on %s', async reason => {
    const writeFile = vi.fn(); window.PptxGenJS = class { writeFile = writeFile; };
    if (reason === 'failed build') window.AlloModules.AccessibleOfficeExport = { build: async () => { throw new Error('build failed'); } };
    expect(await api().handleExportSlides({ liveHtml: reason === 'empty snapshot' ? '' : '<h1>Current</h1>' })).toBe(false);
    expect(writeFile).not.toHaveBeenCalled();
  });
  it('maps live HTML through the existing semantic deck converter and reports review limits', async () => {
    const source = readFileSync('view_pdf_audit_source.jsx', 'utf8');
    const spec = new Function(source.slice(source.indexOf('function _htmlToDocxSpec(html) {'), source.indexOf('\n// _buildDocxBlobFromSpec:')) + '\nreturn _htmlToDocxSpec;')();
    const deck = new Function(source.slice(source.indexOf('function _docxSpecToSlides(spec) {'), source.indexOf('// end _docxSpecToSlides', source.indexOf('function _docxSpecToSlides(spec) {'))) + '\nreturn _docxSpecToSlides;')();
    const start = source.indexOf('async function _buildAccessibleOfficeExport('), end = source.indexOf('// Footnote renumber engine', start);
    let captured;
    const build = new Function('_ensurePptxLib', '_htmlToDocxSpec', '_docxSpecToSlides', '_buildPptxBlobFromSlides', source.slice(start, end) + '\nreturn _buildAccessibleOfficeExport;')(
      async () => class {}, spec, deck, async value => { captured = value; return new Blob(['pptx']); });
    const result = await build({ html: '<html lang="en"><head><title>Live</title></head><body><h1>Corrected heading</h1><p>VALUE_42</p><table><tr><th>Value</th></tr><tr><td>42</td></tr></table></body></html>', title: 'Edited', format: 'pptx' });
    expect(JSON.stringify(captured)).toContain('VALUE_42'); expect(JSON.stringify(captured)).toContain('Corrected heading'); expect(captured.counts.tables).toBe(1);
    expect(result).toMatchObject({ fileName: 'Edited.pptx', message: expect.stringContaining('Review slide layout') });
  });
});

describe('Builder Markdown preservation', () => {
  it('keeps image sources and full MathML while excluding document head and deleted revisions', async () => {
    const source = doc('<h1>Lesson</h1><p>Equation: <math><mi>x</mi><mo>=</mo><mn>42</mn></math></p><img alt="Diagram" src="data:image/png;base64,aGVsbG8="/><del data-allo-change-id="deleted">OLD_SECRET</del><ins data-allo-change-id="inserted">CURRENT</ins>');
    const env = environment(source); await callback('📝 Markdown (.md)', env)();
    const text = env.downloadBuilderBlob.mock.calls[0][0].text;
    expect(text).toContain('![Diagram](<data:image/png;base64,aGVsbG8=>)'); expect(text).toContain('```mathml\n<math'); expect(text).toContain('<mn>42</mn>');
    expect(text).not.toContain('OLD_SECRET'); expect(text).toContain('CURRENT'); expect(text).not.toContain('Live lesson'); expect(env.finishAlternativeExport).toHaveBeenCalledOnce();
  });
  it('preserves merged table geometry and emits a reader-support notice', () => {
    const source = doc('<table><tr><th colspan="2">Combined</th></tr><tr><td>A</td><td>42</td></tr></table>');
    const result = helpers.markdown(helpers.clean(source));
    expect(result.markdown).toContain('<th colspan="2">Combined</th>'); expect(result.markdown).toContain('<td>42</td>'); expect(result.warnings.join(' ')).toContain('retained as HTML');
  });
  it('retains blank lines inside code and MathML and keeps internal references', () => {
    const source = doc('<h1 id="destination">Target</h1><a href="#destination">Jump</a><pre>first\n\n\nlast</pre><math><annotation>first\n\n\nlast</annotation></math>');
    const result = helpers.markdown(helpers.clean(source));
    expect(result.markdown).toContain('first\n\n\nlast'); expect(result.markdown).toContain('[Jump](<#destination>)');
    expect(result.markdown).toContain('<a id="destination"></a>');
    expect(result.markdown.indexOf('<a id="destination"></a>')).toBeLessThan(result.markdown.indexOf('# Target'));
  });
  it('retains only real, unique local destinations, drops skip controls and preserves every selected response', () => {
    const html = '<a class="sr-only" href="#main-export-content">Skip to content</a>' +
      '<a href="#read-1">Reading</a><div id="read-1">Lesson</div>' +
      '<a href="#removed">Missing</a><a href="#double">Repeated</a><div id="double">A</div><div id="double">B</div>' +
      '<a href="#bad%ZZ">Malformed</a><a href="https://name:secret@example.org/">Protected</a>' +
      '<p>&lt;img src=x onerror=alert(1)&gt;</p><select multiple><option selected>April</option><option selected>May</option></select>';
    const { markdown } = helpers.markdown(helpers.clean(doc(html)));
    expect(markdown).toContain('[Reading](<#read-1>)');
    expect(markdown.match(/<a id="read-1"><\/a>/g)).toHaveLength(1);
    for (const label of ['Missing','Repeated','Malformed','Protected']) expect(markdown).toContain(label);
    expect(markdown).not.toMatch(/Skip to content|#removed|#double|#bad|secret|<img/);
    expect(markdown).toContain('&lt;img');
    expect(markdown).toContain('April, May');
  });
  it('does not carry editor attributes or active handlers into retained HTML tables', () => {
    const source = doc('<table onclick="alert(1)" contenteditable="true"><tr><th colspan="2" onclick="alert(2)">Combined</th></tr><tr><td contenteditable="true">A</td><td>42</td></tr></table>');
    const result = helpers.markdown(helpers.clean(source));
    expect(result.markdown).toContain('colspan="2"'); expect(result.markdown).not.toContain('onclick'); expect(result.markdown).not.toContain('contenteditable');
  });
  it('keeps an image description and reports unsupported transient or unsafe sources', () => {
    const result = helpers.markdown(helpers.clean(doc('<img alt="Original diagram" src="javascript:alert(1)">')));
    expect(result.markdown).toContain('Original diagram'); expect(result.markdown).not.toContain('javascript:'); expect(result.warnings).toHaveLength(1);
  });
  it('uses the same live converter for edited NotebookLM sources', async () => {
    const source = doc('<h1>Current</h1><img alt="Diagram" src="https://example.test/image.png"><math><mi>x</mi></math>'); source.body.setAttribute('data-allo-user-edited', '1');
    const env = environment(source, { history: [{ data: 'OLD_NOTEBOOK_VALUE' }] });
    await callback('Building NotebookLM source', env)();
    const text = env.downloadBuilderBlob.mock.calls[0][0].text;
    expect(text).toContain('https://example.test/image.png'); expect(text).toContain('<math'); expect(text).not.toContain('OLD_NOTEBOOK_VALUE');
  });
});

describe('Builder Braille accepted view and fallback', () => {
  it('keeps private inputs out of snapshots, including values created by the browser', () => {
    const source = doc('<input type="password" value="secret"><input type="file" value="local"><select multiple><option>A</option><option>B</option><option>C</option></select>');
    source.querySelector('input').value='sensitive';
    const options=source.querySelector('select').options;
    options[0].selected=options[2].selected=true;
    const clone=source.body.cloneNode(true);
    helpers._builderSyncLiveFormState(source.body,clone);
    expect(clone.outerHTML).not.toMatch(/secret|sensitive|local/);
    expect(clone.querySelector('input').value).toBe('');
    expect([...clone.querySelector('select').selectedOptions].map(o=>o.text)).toEqual(['A','C']);
    expect(source.querySelector('input').value).toBe('sensitive');
  });

  it.each([null, '\\x0628/', '_*x0628_/'])('blocks character loss before downloading an unsupported Braille copy, UEB result %s', async result => {
    window.AlloBraille = {toUEB: async()=>result};
    const env=environment(doc('<p>الماء في الطبيعة.</p><p>Water</p>'));
    await callback('const _toBRF',env)();
    expect(env.downloadBuilderBlob).not.toHaveBeenCalled();
    expect(env.addToast).toHaveBeenCalledWith(expect.stringMatching(/characters.*EPUB.*HTML/),'error');
    expect(env.addToast).not.toHaveBeenCalledWith(expect.anything(),'success');
    expect(env.finishAlternativeExport).toHaveBeenCalledTimes(1);
  });

  it('keeps all visible selections and separates adjacent response labels from the page credit', async () => {
    const convert = vi.fn((text, opts) => toGrade1BRF(text, opts));
    window.AlloBraille = { toGrade1BRF: convert };
    const env = environment(doc('<div class="a11y-badge"><details><summary><strong>♿ Accessibility features</strong></summary></details></div>' +
      '<label>First <select multiple><option selected>RAIN</option><option>WIND</option><option selected>SNOW</option></select></label>' +
      '<label>Second <textarea>Ice</textarea></label><div hidden><select multiple><option selected>SECRET</option></select></div>' +
      '<footer class="alloflow-export-footer" data-af-credit><p>Made with AlloFlow · Free for teachers</p></footer>'));
    await callback('const _toBRF', env)();
    const extracted = convert.mock.calls[0][0];
    expect(extracted).toMatch(/Accessibility features/);
    expect(extracted).toMatch(/RAIN, SNOW\s+Second/);
    expect(extracted).toContain('Made with AlloFlow. Free for teachers');
    expect(extracted).not.toMatch(/♿|·|WIND|SECRET/);
    expect(env.downloadBuilderBlob).toHaveBeenCalledTimes(1);
  });
  it('preserves multiplication in the shared Braille translator and blocks an unsupported offline fallback', async () => {
    const expression = 'Calculate 3 · 4';
    const convert = vi.fn((text, opts) => toGrade1BRF(text, opts));
    window.AlloBraille = { toGrade1BRF: convert };
    const env = environment(doc('<p>' + expression + '</p>'));
    await callback('const _toBRF', env)();
    expect(convert.mock.calls[0][0]).toBe(expression);
    expect(env.downloadBuilderBlob.mock.calls[0][0].text).toBe(toGrade1BRF(expression));
    expect(toGrade1BRF(expression)).toContain('"9');
    delete window.AlloBraille;
    window.__alloLoadPlugin = vi.fn().mockRejectedValue(new Error('offline'));
    const fallback = environment(doc('<p>' + expression + '</p>'));
    await callback('const _toBRF', fallback)();
    expect(fallback.downloadBuilderBlob).not.toHaveBeenCalled();
    expect(fallback.addToast).toHaveBeenCalledWith(expect.stringMatching(/characters.*EPUB.*HTML/), 'error');
  });
  it('does not retry a failed download with a different translation', async () => {
    window.AlloBraille={toUEB:async()=>',WAT]', toGrade1BRF:vi.fn()};
    const env=environment(doc('<p>Water</p>'),{downloadBuilderBlob:vi.fn(()=>{throw Error('blocked');})});
    await callback('const _toBRF',env)();
    expect(env.downloadBuilderBlob).toHaveBeenCalledTimes(1);
    expect(window.AlloBraille.toGrade1BRF).not.toHaveBeenCalled();
    expect(env.addToast).toHaveBeenCalledWith(expect.stringContaining('blocked'),'error');
  });

  it('flags an uncontracted fallback that simplified diacritics for review', async () => {
    const env=environment(doc('<p>Café</p>'));
    await callback('const _toBRF',env)();
    expect(env.downloadBuilderBlob).toHaveBeenCalledWith(expect.anything(),expect.objectContaining({suffix:'-REVIEW'}));
    expect(env.addToast).toHaveBeenCalledWith(expect.stringContaining('1 accented'), 'info');
    expect(env.addToast).not.toHaveBeenCalledWith(expect.anything(),'success');
  });

  it('removes tracked deletions before calling the shared converter', async () => {
    const convert = vi.fn(text => ({ brf: text, dropped: 0 })); window.AlloBraille = { toGrade1BRF: convert };
    const env = environment(doc('<p>Keep <del data-allo-change-id="old">DELETED_SECRET</del><ins data-allo-change-id="new">current</ins>.</p>'));
    await callback('const _toBRF', env)();
    expect(convert.mock.calls[0][0]).not.toContain('DELETED_SECRET'); expect(convert.mock.calls[0][0]).toContain('current');
    expect(env.downloadBuilderBlob.mock.calls[0][0].text).not.toContain('DELETED_SECRET');
  });
  it.each(['Cab 12ab', 'ABC\n12.5 m', 'First\r\nSecond'])('matches canonical Grade-1 word/number grouping when the loader fails: %s', async text => {
    window.__alloLoadPlugin = vi.fn().mockRejectedValue(new Error('offline'));
    const source = doc('<p></p>'); source.querySelector('p').textContent = text;
    const env = environment(source); await callback('const _toBRF', env)();
    const result = env.downloadBuilderBlob.mock.calls[0][0].text.replace(/\r\n/g, '\n');
    expect(result).toBe(toGrade1BRF(text.trim()).replace(/\r\n/g, '\n'));
  });
});

function response(chunks, extra = {}) {
  const reader = { read: vi.fn(async () => chunks.length ? { done: false, value: chunks.shift() } : { done: true }), cancel: vi.fn(async () => {}), releaseLock: vi.fn() };
  return { value: { ok: true, status: 200, headers: { get: key => key === 'content-type' ? 'image/png' : null }, body: { getReader: () => reader }, ...extra }, reader };
}
describe('ePub bounded image transfer', () => {
  it('reads a complete image incrementally and releases the stream', async () => {
    const { value, reader } = response([new Uint8Array([1, 2]), new Uint8Array([3])]);
    const result = await helpers.image('https://example.test/image', { fetchImpl: async () => value, maxBytes: 3 });
    expect([...result.bytes]).toEqual([1, 2, 3]); expect(result.mediaType).toBe('image/png'); expect(reader.releaseLock).toHaveBeenCalledOnce();
  });
  it('stops at the byte limit before buffering an oversized response', async () => {
    const { value, reader } = response([new Uint8Array(3), new Uint8Array(3), new Uint8Array(3)]);
    await expect(helpers.image('https://example.test/image', { fetchImpl: async () => value, maxBytes: 4 })).rejects.toThrow(/size limit/);
    expect(reader.read).toHaveBeenCalledTimes(2); expect(reader.cancel).toHaveBeenCalled();
  });
  it('rejects a declared oversize body before reading it', async () => {
    const { value, reader } = response([], { headers: { get: key => key === 'content-type' ? 'image/png' : '99' } });
    await expect(helpers.image('https://example.test/image', { fetchImpl: async () => value, maxBytes: 4 })).rejects.toThrow(/size limit/);
    expect(reader.read).not.toHaveBeenCalled();
  });
  it('does not read a late response after the transfer deadline', async () => {
    vi.useFakeTimers(); let deliver;
    const { value, reader } = response([new Uint8Array([1])]);
    const pending = helpers.image('https://example.test/image', { timeoutMs: 20, fetchImpl: () => new Promise(resolve => { deliver = resolve; }) });
    const rejected = expect(pending).rejects.toThrow(/timed out/);
    await vi.advanceTimersByTimeAsync(21); await rejected;
    deliver(value); await Promise.resolve(); await Promise.resolve();
    expect(reader.read).not.toHaveBeenCalled(); expect(vi.getTimerCount()).toBe(0);
  });
  it('keeps the deadline active while a body stalls and releases the Builder lock', async () => {
    vi.useFakeTimers(); const { value, reader } = response([]); reader.read.mockImplementation(() => new Promise(() => {}));
    let zip;
    window.JSZip = class { constructor() { zip = this; this.files = {}; } file(name, bytes) { this.files[name] = bytes; return this; } async generateAsync() { return new Blob(['epub']); } };
    const env = environment(doc('<h1>Unit</h1><img src="https://example.test/stalled.png" alt="Diagram">'), {
      _builderFetchExportImage: url => helpers.image(url, { timeoutMs: 40, fetchImpl: async () => value }) });
    const pending = callback('const _imageManifest', env)();
    await vi.advanceTimersByTimeAsync(41); await pending;
    expect(reader.cancel).toHaveBeenCalled(); expect(env.finishAlternativeExport).toHaveBeenCalledOnce(); expect(env.downloadBuilderBlob).toHaveBeenCalledOnce();
    expect(zip.files['OEBPS/content.xhtml']).toContain('[Image: Diagram]'); expect(env.addToast).toHaveBeenCalledWith(expect.stringContaining('could not be packaged'), 'warning'); expect(vi.getTimerCount()).toBe(0);
  });
});
