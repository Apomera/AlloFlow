import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';

// Run the live callbacks and the host bridge, including the cold module boundary.
const view = readFileSync('view_export_preview_source.jsx', 'utf8');
const host = readFileSync('host_handlers_source.jsx', 'utf8');
const handlers = readFileSync('export_handlers_module.js', 'utf8');
const slice = (src, first, end) => {
  const i = src.indexOf(first), j = src.indexOf(end, i + first.length);
  if (i < 0 || j < 0) throw Error('Missing export callback ' + first);
  return src.slice(i, j);
};
const helpers = slice(view, 'const _BUILDER_STYLE_GALLERY', 'function ExportPreviewView');
const project = new Function(helpers + '\nreturn { preflight: _builderExportPreflight, clean: _builderCleanMarkdownRoot, counts: _builderCopyCounts, sync: _builderSyncLiveFormState };')();
const liveCallbacks = helpers + '\n' +
  slice(view, '  const getCleanBuilderDocument = React.useCallback', '  const sanitizeAdvancedReviewSessionHtml') + '\n' +
  slice(view, '  const runExportFromPreview = React.useCallback', '  // One label + one disabled rule') +
  '\nreturn runExportFromPreview;';
const bridge = new Function('__d', slice(host, 'const executeExportFromPreview = async (options', 'const sanitizeSubmissionData =') + '\nreturn executeExportFromPreview;');
const lesson = () => {
  const doc = document.implementation.createHTMLDocument('The saved lesson');
  doc.documentElement.lang = 'en';
  doc.body.innerHTML = '<main><h1>Practice</h1><section class="question"><p>Original prompt</p>' +
    '<textarea data-allo-response-key="A">Saved</textarea><input type="radio" name="answer" value="a">' +
    '<input type="password" value="SENSITIVE"><select multiple data-allo-response-key="B"><option>Red</option><option>Blue</option></select>' +
    '</section></main><div class="page-break"></div><aside class="teacher-view"><h2>Key</h2><p>PRIVATEGUIDE</p></aside>';
  doc.querySelector('textarea').value = 'CLICK_RESPONSE';
  doc.querySelector('input[type=radio]').checked = true;
  for (const row of doc.querySelector('select').options) row.selected = true;
  return doc;
};
let prior, priorLoader;
beforeEach(() => {
  prior = window.AlloModules;
  priorLoader = window.__alloEnsureLazyModule;
  window.AlloModules = {};
  new Function(handlers)();
});
afterEach(() => {
  window.AlloModules = prior;
  window.__alloEnsureLazyModule = priorLoader;
  vi.restoreAllMocks();
});
function setup({ mode = 'print', filter = 'student', config = {}, delay = false } = {}) {
  const doc = lesson(), settings = { includeTeacherKey: true, includeStudentResponses: true, ...config };
  const frame = { contentDocument: doc, isConnected: true, __alloPendingLiveState: { mode, config: settings } };
  const html = [], notices = [], history = [{ id: 'sample', data: { title: 'original' } }];
  const popup = {
    document: { doctype: {}, replaceChild: root => html.push(root.outerHTML) },
    print: vi.fn(), focus() {}, close: vi.fn(function () { this.closed = true; }),
  };
  vi.spyOn(window, 'open').mockReturnValue(popup);
  const success = vi.fn(), close = vi.fn(), slides = vi.fn(async () => true);
  const toast = (message, tone) => notices.push({ message, tone });
  const exportPreviewRef = { current: frame };
  const exec = bridge({
    _docPipeline: {}, _removeBuilderCropUi() {}, t: k => k, addToast: toast,
    exportPreviewRef, exportPreviewMode: mode, exportConfig: settings, getBuilderHistory: () => history,
    getBuilderExportableHistory: () => history, getBuilderSkippedResources: () => [], handleExportSlides: slides,
    setShowExportPreviewWrapped: close, sourceTopic: 'Original',
  });
  const lock = { current: false }, scope = {
    React: { useCallback: fn => fn }, exportPreviewRef, exportConfig: settings, history, exportPreviewMode: mode,
    exportActionLockRef: lock, mountedRef: { current: true }, draftContextRef: { current: 'one' }, exportDialogRef: { current: null },
    builderViewFilter: filter, executeExportFromPreview: exec, setExportActionBusy() {}, addToast: toast,
    runBuilderPreflight: () => ({ errors: 0 }), refreshTrackedChanges() {}, refreshReviewComments() {}, refreshDocumentStats() {},
    builderText: (_, en) => en, onExportSuccess: success,
  };
  let resume;
  if (delay) {
    const saved = window.AlloModules.ExportHandlers;
    delete window.AlloModules.ExportHandlers;
    window.__alloEnsureLazyModule = () => new Promise(resolve => {
      resume = () => { window.AlloModules.ExportHandlers = saved; resolve(saved); };
    });
  }
  const run = new Function(...Object.keys(scope), liveCallbacks)(...Object.values(scope));
  return { doc, frame, settings, popup, success, close, slides, html, run, notices, lock, release: () => resume() };
}
describe('Exporting the selected revision', () => {
  it('reserves one popup before the first await and never closes over later edits', async () => {
    const job = setup({ delay: true });
    const pending = job.run();
    expect(window.open).toHaveBeenCalledTimes(1);
    job.doc.querySelector('p').textContent = 'LATE_EDIT';
    job.doc.querySelector('textarea').value = 'LATE_RESPONSE';
    job.doc.querySelector('textarea').dispatchEvent(new Event('input', { bubbles: true }));
    job.settings.includeStudentResponses = false;
    job.release();
    await pending;
    expect(job.notices.filter(n => n.tone === 'error')).toEqual([]);
    expect(window.open).toHaveBeenCalledTimes(1);
    expect(job.html[0]).toContain('Original prompt');
    expect(job.html[0]).toContain('CLICK_RESPONSE');
    expect(job.html[0]).not.toMatch(/LATE_|PRIVATEGUIDE|SENSITIVE/);
    expect(job.doc.querySelector('textarea').value).toBe('LATE_RESPONSE');
    expect(job.success).toHaveBeenCalledOnce();
    expect(job.close).not.toHaveBeenCalled();
    expect(job.popup.print).toHaveBeenCalledOnce();
    expect(job.lock.current).toBe(false);
  });
  it('uses one static, language-preserving document for the print window and file fallback', async () => {
    const lessonHtml = '<!doctype html><html lang="ar" dir="rtl"><head><title>Water</title>' +
      '<meta http-equiv="refresh" content="1"><style>@media print{p{color:navy}}</style>' +
      '<script type="application/json" id="retired">PRIVATE_TAG</script></head>' +
      '<body><p id="prompt" data-correct="ANSWER_METADATA" data-choice-feedback="EXPLANATION_METADATA" onclick="ignored()">الماء</p><a href="#prompt">Read</a>' +
      '<a href="javascript:void(0)">Invalid</a><img src="figure.png" alt="Water" onerror="ignored()">' +
      '<form action="https://example.invalid/"><textarea>Original response</textarea></form>' +
      '<iframe title="Example"></iframe></body></html>';
    const d = { _docPipeline: {}, history: [], getExportableHistory: () => [{ type: 'reading' }],
      getSkippedResources: () => [], generateFullPackHTML: () => lessonHtml, addToast: vi.fn(), exportConfig: {} };
    const popup = { document: document.implementation.createHTMLDocument(), print: vi.fn(), focus: vi.fn() };
    vi.spyOn(window, 'open').mockReturnValueOnce(popup).mockReturnValueOnce(null);
    const run = window.AlloModules.ExportHandlers.handleExport;
    expect(await run('print', d)).toBe(true);
    expect(popup.print).toHaveBeenCalledOnce();
    let file;
    const download = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    class PrintURL extends URL {}
    PrintURL.createObjectURL = blob => { file = blob; return 'blob:print-example'; };
    PrintURL.revokeObjectURL = () => {};
    vi.stubGlobal('URL', PrintURL);
    try {
      expect(await run('print', d)).toBe(true);
      expect(download).toHaveBeenCalledOnce();
      const saved = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(reader.error);
        reader.readAsText(file);
      });
      const copy = new DOMParser().parseFromString(saved, 'text/html');
      expect(copy.documentElement.outerHTML).toBe(popup.document.documentElement.outerHTML);
      expect(copy.querySelector('script,iframe,[onclick],[onerror],[action],meta[http-equiv="refresh"]')).toBeNull();
      expect(copy.documentElement.outerHTML).not.toMatch(/javascript:|PRIVATE_TAG|ANSWER_METADATA|EXPLANATION_METADATA/i);
      expect(copy.documentElement.lang).toBe('ar');
      expect(copy.documentElement.dir).toBe('rtl');
      expect(copy.title).toBe('Water');
      expect(copy.querySelector('style').textContent).toContain('@media print');
      expect(copy.querySelector('a').getAttribute('href')).toBe('#prompt');
      expect(copy.querySelector('img').getAttribute('src')).toBe('figure.png');
      expect(copy.querySelector('textarea').value).toBe('Original response');
      expect(copy.querySelector('meta[http-equiv="Content-Security-Policy"]').content).toContain("script-src 'none'");
    } finally { vi.unstubAllGlobals(); }
  });
  it('closes an unused popup and never exports a replacement preview', async () => {
    const job = setup({ delay: true });
    const pending = job.run();
    job.frame.contentDocument = lesson();
    job.release();
    await pending;
    expect(job.popup.close).toHaveBeenCalledOnce();
    expect(job.popup.print).not.toHaveBeenCalled();
    expect(job.success).not.toHaveBeenCalled();
  });
  it('keeps the source, form values, and document title stable until slides load', async () => {
    const job = setup({ delay: true, mode: 'slides' });
    const pending = job.run();
    job.doc.title = 'LATE_TITLE';
    job.doc.querySelector('textarea').value = 'LATE_RESPONSE';
    job.release();
    await pending;
    const slide = job.slides.mock.calls[0][0];
    expect(slide.liveTitle).toBe('The saved lesson');
    expect(slide.liveHtml).toContain('CLICK_RESPONSE');
    expect(slide.liveHtml).not.toMatch(/LATE_|PRIVATEGUIDE|SENSITIVE/);
    expect(slide.audience).toBe('student');
  });
  it('counts only eligible saved work in a lesson that also contains a protected quiz', () => {
    const source = lesson();
    source.querySelector('select').insertAdjacentHTML('afterbegin', '<option value="" selected>Choose</option>');
    source.querySelector('main').insertAdjacentHTML('beforeend',
      '<section data-quiz-graded="1"><div data-quiz-question><input value="OLDER"><input type="radio" checked></div></section>');
    expect(project.counts(source)).toEqual({ questions: 2, filled: 3, protectedQuestions: 1 });
    const copy = project.clean(source, { includeTeacherKey: false, includeStudentResponses: true });
    expect(copy.outerHTML).toContain('CLICK_RESPONSE');
    expect(copy.querySelector('[data-quiz-graded]').outerHTML).not.toMatch(/OLDER|checked/);
    expect(source.querySelector('[data-quiz-graded] input').value).toBe('OLDER');
  });
  it('keeps hidden values out of delivered work and counts only visible student activities', () => {
    const source = lesson();
    source.querySelector('main').insertAdjacentHTML('beforeend',
      '<div hidden><select multiple data-allo-response-key="x"><option selected>HIDDENCHOICE</option></select></div>' +
      '<div aria-hidden="true"><textarea>HIDDENNOTE</textarea></div><input type="hidden" value="PRIVATE">' +
      '<div style="display:none"><input value="HIDDENANSWER"></div>' +
      '<div class="alloflow-cs-strip"><select hidden class="alloflow-cs-response"><option selected>Ocean</option></select></div>' +
      '<div class="alloflow-venn-card"><select hidden class="alloflow-venn-response"><option selected>Shore</option></select></div>');
    expect(project.counts(source)).toEqual({ questions: 1, filled: 5, protectedQuestions: 0 });
    const copy = project.clean(source, { includeTeacherKey: false, includeStudentResponses: true });
    expect(copy.outerHTML).not.toMatch(/HIDDENCHOICE|HIDDENNOTE|HIDDENANSWER|PRIVATE/);
    expect(copy.outerHTML).toContain('Ocean');
    expect(copy.outerHTML).toContain('Shore');
    expect(source.querySelector('[aria-hidden] textarea').value).toBe('HIDDENNOTE');
  });
  it('keeps the font preference when reading tools start collapsed without keeping hidden responses', () => {
    const source = lesson();
    source.body.insertAdjacentHTML('beforeend',
      '<aside class="alloflow-reading-tools-shell"><div hidden>' +
      '<select class="alloflow-rt-select" data-rt-font><option>System</option><option selected>Serif</option></select>' +
      '<select class="alloflow-rt-select" data-rt-font data-allo-response-key="A"><option selected>PRIVATEFONT</option></select>' +
      '<textarea>PRIVATEFIELD</textarea></div></aside>');
    const clone = source.body.cloneNode(true);
    project.sync(source.body, clone);
    expect(clone.querySelector('[data-rt-font]').value).toBe('Serif');
    expect(clone.outerHTML).not.toMatch(/PRIVATEFONT|PRIVATEFIELD/);
  });
  it('projects private keys and student activities independently', async () => {
    const teacher = setup({ filter: 'teacher' });
    await teacher.run();
    expect(teacher.html[0]).toContain('PRIVATEGUIDE');
    expect(teacher.html[0]).not.toMatch(/Original prompt|CLICK_RESPONSE|SENSITIVE/);
    expect(teacher.doc.body.textContent).toContain('Original prompt');
    expect(project.counts(teacher.doc)).toEqual({ questions: 1, filled: 3, protectedQuestions: 0 });
    const key = project.clean(teacher.doc, { teacherOnly: true });
    expect(key.textContent).toContain('PRIVATEGUIDE');
    expect(key.textContent).not.toContain('Original prompt');
    const student = project.clean(teacher.doc, { includeTeacherKey: false, includeStudentResponses: false });
    expect(student.outerHTML).not.toMatch(/PRIVATEGUIDE|CLICK_RESPONSE|SENSITIVE/);
    expect(teacher.doc.querySelector('textarea').value).toBe('CLICK_RESPONSE');
  });
  it('blocks a teacher-only document with only navigation, styles, and a credit left for students', () => {
    const doc = lesson();
    doc.querySelector('main').remove();
    doc.body.insertAdjacentHTML('beforeend', '<a href="#main-export-content" class="sr-only">Skip</a><footer class="alloflow-export-footer">AlloFlow</footer><style>body{margin:0}</style>');
    expect(project.preflight(doc, 'print', { studentOnly: true }).issues.some(i => i.code === 'empty-document')).toBe(true);
    expect(() => project.clean(doc, { includeTeacherKey: false })).toThrow(/student copy is empty/);
  });
  it('rejects a generated cover, linked contents and save controls after removing the last student resource', async () => {
    const job = setup();
    job.doc.body.innerHTML = '<main id="main-export-content"><div class="export-header">Worksheet title</div>' +
      '<nav class="alloflow-toc"><a href="#missing">1. Activity</a></nav>' +
      '<div class="teacher-view">Teacher solutions</div><section id="alloflow-print-link-reference">Web links</section>' +
      '<div class="a11y-badge">Accessibility information</div></main>' +
      '<aside class="alloflow-export-save-tools"><button>Save</button><input type="text"></aside>' +
      '<footer class="alloflow-export-footer">AlloFlow</footer>';
    const root = job.doc.documentElement;
    expect(project.preflight(job.doc, 'html', { studentOnly: true }).issues.some(i => i.code === 'empty-document')).toBe(true);
    expect(() => project.clean(job.doc, { includeTeacherKey: false })).toThrow(/student copy is empty/);
    const api = window.AlloModules.ExportHandlers;
    expect(() => api.separateStudentTeacherHtml(root.outerHTML)).toThrow(/would be empty/i);
    expect(() => api.sanitizeAssessmentStudentHtml(root.outerHTML)).toThrow(/would be empty/i);
    await job.run();
    expect(job.success).not.toHaveBeenCalled();
    expect(job.close).not.toHaveBeenCalled();
    expect(job.popup.print).not.toHaveBeenCalled();
    expect(job.doc.body.textContent).toContain('Teacher solutions');
    job.doc.querySelector('main').insertAdjacentHTML('beforeend', '<section><img alt="A real diagram" src="figure.svg"></section>');
    expect(project.preflight(job.doc, 'print', { studentOnly: true }).issues.some(i => i.code === 'empty-document')).toBe(false);
    expect(api.separateStudentTeacherHtml(root.outerHTML).studentHtml).toContain('A real diagram');
  });
  it('retains the authored prompt but removes model answers, rubric notes and answer attributes in graded copies', () => {
    const doc = lesson();
    doc.querySelector('.question').setAttribute('data-answer-key', 'SUPPLIED-KEY');
    for (const key of ['alloflow-teacher-answer-key','alloflow-teacher-notes','alloflow-model-answer','alloflow-sample-response','alloflow-rubric-key','alloflow-scoring-guide']) {
      doc.body.insertAdjacentHTML('beforeend', '<aside class="' + key + '">PRIVATE_HINT</aside>');
    }
    doc.body.insertAdjacentHTML('beforeend', '<aside data-teacher-note>PRIVATE_HINT</aside><div data-answer-key="1">PRIVATE_HINT</div>');
    const api = window.AlloModules.ExportHandlers;
    const html = doc.documentElement.outerHTML;
    for (const copy of [api.sanitizeAssessmentStudentHtml(html), api.separateStudentTeacherHtml(html).studentHtml]) {
      expect(copy).toContain('Original prompt');
      expect(copy).not.toMatch(/PRIVATE_HINT|SUPPLIED-KEY|PRIVATEGUIDE/);
    }
    expect(doc.body.innerHTML).toContain('PRIVATE_HINT');
  });
  it('never exposes an unavailable key as a successful teacher export', () => {
    const doc = lesson();
    doc.querySelector('.teacher-view').remove();
    expect(project.preflight(doc, 'print', { builderViewFilter: 'teacher' }).issues.some(i => i.code === 'empty-document')).toBe(true);
    expect(() => project.clean(doc, { teacherOnly: true })).toThrow(/no teacher key/);
  });
});
