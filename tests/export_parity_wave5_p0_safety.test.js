import { describe, it, expect } from 'vitest';
import { sliceBetween } from './helpers/anchored_slice.js';
import fs from 'fs';
import path from 'path';
import vm from 'vm';
import { JSDOM } from 'jsdom';

const ROOT = path.resolve(__dirname, '..');

function runModule(relPath, extraGlobals = {}) {
  const code = fs.readFileSync(path.join(ROOT, relPath), 'utf8');
  const dom = new JSDOM('<!DOCTYPE html><html lang="en"><body></body></html>', { url: 'http://localhost/' });
  const win = dom.window;
  win.AlloModules = {};
  win.AlloIcons = {};
  win.React = {
    Fragment: Symbol.for('react.fragment'),
    createElement: () => null,
    useState: (v) => [typeof v === 'function' ? v() : v, () => {}],
    useEffect: () => {},
    useRef: (v) => ({ current: v }),
    useMemo: (fn) => fn(),
    useCallback: (fn) => fn,
  };
  Object.assign(win, extraGlobals);
  const ctx = vm.createContext({
    window: win,
    self: win,
    globalThis: win,
    document: win.document,
    DOMParser: win.DOMParser,
    Node: win.Node,
    Element: win.Element,
    HTMLElement: win.HTMLElement,
    NodeFilter: win.NodeFilter,
    Blob: win.Blob,
    URL: win.URL,
    atob: win.atob.bind(win),
    btoa: win.btoa.bind(win),
    Buffer,
    console,
    setTimeout,
    clearTimeout,
    Promise,
    Math,
    Date,
    JSON,
    Array,
    Object,
    String,
    Number,
    Boolean,
    RegExp,
    Error,
    Map,
    Set,
    WeakMap,
    WeakSet,
    Symbol,
    Intl,
    encodeURIComponent,
    decodeURIComponent,
    parseInt,
    parseFloat,
    isNaN,
    isFinite,
  });
  vm.runInContext(code, ctx, { filename: relPath });
  return { win, dom, ctx };
}

describe('Wave 5: P0 Safety, Privacy, Crash & Security Fixes', () => {
  it('destructures exportConfig in handleExportStorybook, decodes base64 SVG in Flashcards, and gates Slides/IMS keys', () => {
    const src = fs.readFileSync(path.join(ROOT, 'export_source.jsx'), 'utf8');

    // handleExportStorybook destructures exportConfig so line 5076 never throws ReferenceError
    const sbMatch = src.match(/const handleExportStorybook = async[\s\S]{0,1200}/);
    expect(sbMatch).toBeTruthy();
    expect(sbMatch[0]).toMatch(/adventureState,\s*sourceTopic,\s*generatedContent,\s*exportConfig,/);

    // handleExportFlashcards decodes base64 SVG data URLs before checking script/event vectors
    expect(src).toContain('_isSafeSvgDataUrl');
    expect(src).toMatch(/atob\(body\.replace/);
    expect(src).toMatch(/<foreignObject\\b/);

    // handleExportSlides masks glossary definitions in assessment/armed mode, blanks simplified cloze, and validates hyperlink scheme
    expect(src).toContain('hideSlideGlossDefs');
    expect(src).toContain('safeSlideUrl');
    expect(src).toMatch(/replace\(\/\\\[\\\[\(\[\^\\\]\]\+\)\\\]\\\]\/g,\s*'________'\)/);

    // handleExportIMS respects includeGuidedNotes === false
    expect(src).toMatch(/it\.type === 'guided-notes' && _imsCfg\.includeGuidedNotes === false/);
  });

  it('allows StoryForge Storybook embedded audio via media-src CSP and fixes dark-mode Slideshow print contrast', () => {
    const sfSrc = fs.readFileSync(path.join(ROOT, 'story_forge_source.jsx'), 'utf8');
    expect(sfSrc).toContain("img-src data: blob: https:; media-src data: blob:; base-uri 'none'; form-action 'none';");
    expect(sfSrc).toContain('margin:10mm');
    expect(sfSrc).toContain('.fb-glow{background:#f0fdf4 !important');
    expect(sfSrc).toContain('.v-chip{background:#f1f5f9 !important');
    expect(sfSrc).toContain('.comic-sfx{color:#9a3412 !important}');
  });

  it('scrubs FERPA student audio, offline reflections, and in-item drafts in LessonFileEnvelope & phase_k_helpers', () => {
    const { win } = runModule('lesson_file_envelope_module.js');
    const env = win.AlloModules.LessonFileEnvelope;
    expect(typeof env.sanitizeHistoryForLessonFile).toBe('function');

    const cleaned = env.sanitizeHistoryForLessonFile([
      {
        id: 's1',
        type: 'simplified',
        title: 'Reading',
        data: 'Photosynthesis converts light to chemical energy.',
        karaokeStudentAudio: { dataUrl: 'data:audio/webm;base64,AAA' },
        audio: { source: 'human-student', url: 'data:audio/webm;base64,BBB' },
      },
      {
        id: 'adv-refl',
        type: 'adventure',
        title: 'Reflection',
        data: { kind: 'offline-reflection', text: 'My private reflection' },
      },
      {
        id: 'ma1',
        type: 'memory-aid',
        title: 'Mitosis',
        data: {
          instructions: 'Recall PMAT',
          cards: [{ target: 'Prophase', studentDraft: 'My draft', studentReasoning: 'My reason', feedback: 'Good', attempts: [1] }],
        },
      },
      {
        id: 'gn1',
        type: 'guided-notes',
        title: 'Notes',
        data: { blanks: [{ before: 'A', answer: 'cell', studentAnswer: 'Student typed' }], notesExtra: 'Private note', studentNotes: 'More private' },
      },
      {
        id: 'ac1',
        type: 'applied-challenge',
        title: 'Water Filter',
        data: {
          brief: { seedDirection: 'Build filter' },
          workspace: { workingQuestion: 'Student question' },
          evidenceLedger: [{ quote: 'Student entry' }],
          selfCheck: [{ rating: 3 }],
          feedback: { summary: 'Student grade' },
          teacherComment: 'Private comment',
        },
      },
    ]);

    // offline-reflection removed completely
    expect(cleaned.find((i) => i.id === 'adv-refl')).toBeUndefined();

    // simplified student audio stripped
    const simp = cleaned.find((i) => i.id === 's1');
    expect(simp.karaokeStudentAudio).toBeUndefined();
    expect(simp.audio).toBeUndefined();

    // memory-aid student drafts/feedback stripped, teacher target kept
    const ma = cleaned.find((i) => i.id === 'ma1');
    expect(ma.data.cards[0].target).toBe('Prophase');
    expect(ma.data.cards[0].studentDraft).toBeUndefined();
    expect(ma.data.cards[0].studentReasoning).toBeUndefined();
    expect(ma.data.cards[0].feedback).toBeUndefined();
    expect(ma.data.cards[0].attempts).toBeUndefined();

    // guided-notes studentAnswer/notesExtra stripped, teacher answer kept
    const gn = cleaned.find((i) => i.id === 'gn1');
    expect(gn.data.blanks[0].answer).toBe('cell');
    expect(gn.data.blanks[0].studentAnswer).toBeUndefined();
    expect(gn.data.notesExtra).toBeUndefined();
    expect(gn.data.studentNotes).toBeUndefined();

    // applied-challenge student workspace/ledger/selfCheck/feedback stripped, brief kept
    const ac = cleaned.find((i) => i.id === 'ac1');
    expect(ac.data.brief.seedDirection).toBe('Build filter');
    expect(ac.data.workspace).toBeUndefined();
    expect(ac.data.evidenceLedger).toBeUndefined();
    expect(ac.data.selfCheck).toBeUndefined();
    expect(ac.data.feedback).toBeUndefined();
    expect(ac.data.teacherComment).toBeUndefined();

    // Verify phase_k_helpers fallback matches
    const pkSrc = fs.readFileSync(path.join(ROOT, 'phase_k_helpers_source.jsx'), 'utf8');
    expect(pkSrc).toContain("data.kind === 'offline-reflection'");
    expect(pkSrc).toContain('karaokeStudentAudio');
    expect(pkSrc).toContain('stickersByResource');
  });

  it('wires multi-resource stickersByResource persistence and cross-student isolation across save/load', () => {
    const antiSrc = fs.readFileSync(path.join(ROOT, 'AlloFlowANTI.txt'), 'utf8');
    const hostSrc = fs.readFileSync(path.join(ROOT, 'host_handlers_source.jsx'), 'utf8');
    const miscSrc = fs.readFileSync(path.join(ROOT, 'misc_handlers_source.jsx'), 'utf8');

    expect(antiSrc).toContain('get stickersMapRef() { return stickersMapRef; }');
    expect(antiSrc).toContain('get prevResourceIdRef() { return prevResourceIdRef; }');
    expect(hostSrc).toContain('stickersMapRef: __d.stickersMapRef');
    expect(hostSrc).toContain('prevResourceIdRef: __d.prevResourceIdRef');
    expect(miscSrc).toContain('rawData.stickersByResource');
    expect(miscSrc).toContain('deps.stickersMapRef.current = Object.assign({}, _loadedStickersMap)');
    expect(miscSrc).toContain('deps.prevResourceIdRef.current = _activeLoadedId');
  });

  it('strips data-expected-letter, completed Venn reference, and answer reveals in Assessment/Split/DOCX sanitization and prevents Dark Mode white-on-white print', () => {
    const { win: ehWin } = runModule('export_handlers_module.js');
    const eh = ehWin.AlloModules.ExportHandlers;

    const sampleHtml = `<!DOCTYPE html><html lang="en"><body>
      <div class="section">
        <input class="gm-input" data-expected-letter="B" />
        <div class="alloflow-venn-completed-reference answer-key" data-allo-teacher-only="true">Secret Venn Key</div>
        <details class="alloflow-quiz-explanation-reveal">Secret Quiz Explanation</details>
        <details class="alloflow-qa-reveal">Secret QA Answer</details>
        <div class="memory-aid-coach-hint">Secret Coach Hint</div>
        <div class="alloflow-dbq-thesis-starter">Secret Thesis Starter</div>
        <p>Visible student prompt</p>
      </div>
    </body></html>`;

    const sanitized = eh.sanitizeAssessmentStudentHtml(sampleHtml);
    expect(sanitized).toContain('Visible student prompt');
    expect(sanitized).not.toContain('data-expected-letter');
    expect(sanitized).not.toContain('Secret Venn Key');
    expect(sanitized).not.toContain('Secret Quiz Explanation');
    expect(sanitized).not.toContain('Secret QA Answer');
    expect(sanitized).not.toContain('Secret Coach Hint');
    expect(sanitized).not.toContain('Secret Thesis Starter');

    // Separate student/teacher split finds .alloflow-venn-completed-reference and strips it from student copy
    const separated = eh.separateStudentTeacherHtml(sampleHtml);
    expect(separated.studentHtml).toContain('Visible student prompt');
    expect(separated.studentHtml).not.toContain('Secret Venn Key');
    expect(separated.studentHtml).not.toContain('Secret Quiz Explanation');
    expect(separated.teacherHtml).toContain('Secret Venn Key');

    // DOCX spec strips teacher-only / answer-key nodes when includeTeacherOnly === false
    const docxSrc = fs.readFileSync(path.join(ROOT, 'remediation_modules/view/02_docx_odt_pptx_exporters.js'), 'utf8');
    const docxFnStart = docxSrc.indexOf('function _htmlToDocxSpec');
    const docxFnEnd = docxSrc.indexOf('\nfunction _dataImageInfo', docxFnStart);
    const { win: dWin, ctx: dCtx } = runModule('remediation_modules/view/03_epub_daisy_braille_narration.js');
    void dWin;
    const specCtx = vm.createContext({
      DOMParser: new JSDOM().window.DOMParser,
      Node: new JSDOM().window.Node,
      Array, Object, String, Number, Boolean, RegExp, Math, Map, Set, parseInt, parseFloat, isNaN, isFinite,
    });
    vm.runInContext(docxSrc.slice(docxFnStart, docxFnEnd), specCtx);
    const studentSpec = specCtx._htmlToDocxSpec(sampleHtml, { includeTeacherOnly: false });
    const studentSpecText = JSON.stringify(studentSpec);
    expect(studentSpecText).toContain('Visible student prompt');
    expect(studentSpecText).not.toContain('Secret Venn Key');
    expect(studentSpecText).not.toContain('Secret Quiz Explanation');
    expect(studentSpecText).not.toContain('Secret Coach Hint');
    void dCtx;

    // Interactive HTML Dark Mode high-specificity print neutralization comes AFTER /*__ALLO_VERIFIED_CSS_END__*/
    const pipeSrc = fs.readFileSync(path.join(ROOT, 'remediation_modules/pipeline/05_resource_and_pack_generators.js'), 'utf8');
    const verifiedEnd = pipeSrc.indexOf('/*__ALLO_VERIFIED_CSS_END__*/');
    const printAfterDark = pipeSrc.indexOf('html[data-alloflow-theme="dark"]:not([data-alloflow-base-theme="dark"]) .section :is(', verifiedEnd);
    expect(verifiedEnd).toBeGreaterThan(-1);
    expect(printAfterDark).toBeGreaterThan(verifiedEnd);

    // Self-catch fix: flashcards & word-wall delegation uses glossaryDisplayMode
    expect(pipeSrc).toContain("glossaryDisplayMode: item.type === 'word-wall' ? 'word-wall' : 'flash-cards'");

    // PDF Audit Reader dark/hc CSS scoped inside @media screen + @media print reset
    const modeSrc = fs.readFileSync(path.join(ROOT, 'remediation_modules/view/04_doc_modes_and_diagnostics.jsx'), 'utf8');
    expect(modeSrc).toMatch(/@media screen\{[\s\S]*?html\[data-allo-theme="dark"\] body/);
    expect(modeSrc).toContain('html[data-allo-theme] body{background:#fff!important;color:#111827!important');

    // Plain Text catch fallback no longer dumps raw doc.body.innerText
    const previewSrc = fs.readFileSync(path.join(ROOT, 'view_export_preview_source.jsx'), 'utf8');
    expect(previewSrc).not.toContain('catch (_) { text = (doc.body.innerText || doc.body.textContent || \'\').trim(); }');
  });

  it('hardens CSP in AppLab & Word Sounds exports and removes raw HTML tags from Educator Evaluation t() strings', () => {
    const appLabSrc = fs.readFileSync(path.join(ROOT, 'stem_lab/stem_tool_applab.js'), 'utf8');
    expect(appLabSrc).toMatch(/connect-src \\?'none\\?'; form-action \\?'none\\?'; base-uri \\?'none\\?'; object-src \\?'none\\?'; frame-src \\?'none\\?';/);
    expect(appLabSrc).toMatch(/replace\(\/<meta\\b\[\^>\]\*http-equiv/);

    const wsSrc = fs.readFileSync(path.join(ROOT, 'word_sounds_module.js'), 'utf8');
    // All 4 HTML builders include CSP & no-referrer, and no inline onclick="window.print()" remains on ws-key-doc / DI script
    expect(wsSrc).not.toContain('<button type="button" onclick="window.print()">');
    const cspMatches = wsSrc.match(/Content-Security-Policy/g) || [];
    expect(cspMatches.length).toBeGreaterThanOrEqual(3);

    const evalSrc = fs.readFileSync(path.join(ROOT, 'educator_evaluation_source.jsx'), 'utf8');
    const exportBlock = sliceBetween(evalSrc, 'const _aeDocLang =', 'const exportResponsePacket =');
    expect(exportBlock).not.toMatch(/t\("educator_evaluation\.[^"]+",\s*'<\/?(?:!doctype|html|head|body|h[1-4]|tr|td|th|table|tbody|thead|section|div|p|ul|li|label|textarea|button|style)/i);
    expect(exportBlock).toContain('dir="\' + _aePktDir');
  });
});
