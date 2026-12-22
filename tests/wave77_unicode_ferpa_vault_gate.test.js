// @vitest-environment jsdom
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { indexOfOrThrow } from './helpers/anchored_slice.js';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const React = require('../desktop/web-app/node_modules/react');
const ReactDOMClient = require('../desktop/web-app/node_modules/react-dom/client');
const { act } = React;

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const readBuilt = (name) => fs.readFileSync(path.join(ROOT, name), 'utf8');

function evalModule(name) {
  window.eval(readBuilt(name));
}

function resetGlobals() {
  localStorage.clear();
  sessionStorage.clear();
  delete window.__alloQrStudentMode;
  delete window.__alloStudentView;
  delete window.__alloSharedDevice;
  delete window.__alloStudentAiDisabled;
  delete window.__alloflowStudentArtifacts;
  if (window.AlloModules) {
    delete window.AlloModules.SensitiveWorkspace;
    delete window.AlloModules.EducatorEvaluation;
    delete window.AlloModules.GlossaryFillGap;
    delete window.AlloModules.NoteTakingHelpers;
    delete window.AlloModules.StudentArtifactStore;
    delete window.AlloModules.AlloStudio;
  }
}

describe('Wave 77 — Non-Latin Submission Unblocking, Shared-Device FERPA Isolation & Educator Evaluation Vault Gate', () => {
  let container;
  let root;

  beforeEach(() => {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true;
    window.React = React;
    window.ReactDOM = ReactDOMClient;
    window.AlloModules = window.AlloModules || {};
    window.AlloIcons = new Proxy({}, {
      get: (_t, prop) => (props) => React.createElement('span', { 'data-icon': String(prop), ...(props || {}) })
    });
    resetGlobals();
    container = document.createElement('div');
    document.body.appendChild(container);
    root = ReactDOMClient.createRoot(container);
  });

  afterEach(() => {
    if (root) {
      act(() => { root.unmount(); });
      root = null;
    }
    if (container && container.parentNode) container.parentNode.removeChild(container);
    resetGlobals();
    vi.restoreAllMocks();
  });

  // ── 77A: Non-Latin Hard Blocks Eliminated & Unicode Segmentation ──

  it('77A.1: view_renderers Graphic Organizer reflection audit unblocks Arabic, Chinese, Japanese, Russian, Hebrew, Hindi, and Thai while still blocking filler', () => {
    const src = readBuilt('view_renderers_module.js');
    expect(src).toMatch(/Intl\.Segmenter/);
    expect(src).not.toMatch(/replace\(\/\[\^a-z0-9\\s'\]\/g/);

    // Extract & run the exact built _vrReflectTokens / _vrAuditOrganizerDraft logic
    const rawSource = readBuilt('view_renderers_source.jsx');
    const start = rawSource.indexOf('const _vrReflectTokens =');
    const end = rawSource.indexOf('const submit = async () => {', start);
    expect(start).toBeGreaterThan(-1);
    expect(end).toBeGreaterThan(start);
    const auditFn = new Function('resource', rawSource.slice(start, end) + '\nreturn _vrAuditOrganizerDraft;')({ data: { branches: [] } });

    const validNonLatin = [
      'التمثيل الضوئي يحول ضوء الشمس إلى طاقة كيميائية في النباتات.',
      '光合作用把阳光转化为化学能量，帮助植物生长。',
      '光合成は太陽の光をエネルギーに変える働きです。',
      'Фотосинтез превращает солнечный свет в химическую энергию.',
      'פוטוסינתזה הופכת אור שמש לאנרגיה כימית בצמחים.',
      'प्रकाश संश्लेषण सूर्य के प्रकाश को रासायनिक ऊर्जा में बदलता है।',
      'การสังเคราะห์ด้วยแสงเปลี่ยนแสงอาทิตย์เป็นพลังงานเคมีในพืช',
    ];
    for (const sample of validNonLatin) {
      const res = auditFn([{ id: 'k', text: sample }]);
      expect(res.isNonEffort, `Must allow non-Latin reflection: ${sample}`).toBe(false);
      expect(res.wordCount).toBeGreaterThan(0);
    }

    // Still blocks real English filler / spam
    expect(auditFn([{ id: 'k', text: 'idk' }]).isNonEffort).toBe(true);
    expect(auditFn([{ id: 'k', text: 'aaaaaaa' }]).isNonEffort).toBe(true);
    expect(auditFn([{ id: 'k', text: '...' }]).isNonEffort).toBe(true);
  });

  it('77A.2: Research Hub Exemplar Pair reasoning accepts Arabic, Chinese, Japanese, and Thai reasoning & recognizes Arabic/CJK question marks', () => {
    const src = readBuilt('research_hub_module.js');
    expect(src).toMatch(/_rhUnicodeWordTokens/);
    expect(src).toMatch(/Intl\.Segmenter/);
    expect(src).toMatch(/\[\?؟？\]\$/);

    const rawSource = readBuilt('research_hub_source.jsx');
    const tokStart = rawSource.indexOf('function _rhUnicodeWordTokens(s)');
    const tokEnd = rawSource.indexOf('function enforceQuestionFormat(', tokStart);
    const reasonStart = rawSource.indexOf('var trimmedReasoning = reasoning.trim();');
    const reasonEnd = rawSource.indexOf('var canSubmit =', reasonStart);
    expect(tokStart).toBeGreaterThan(-1);
    expect(reasonStart).toBeGreaterThan(-1);

    const checkReasoning = new Function(
      'reasoning',
      rawSource.slice(tokStart, tokEnd) + '\n' + rawSource.slice(reasonStart, reasonEnd) + '\nreturn { isNonEffortReasoning, reasoningTokens, meaningfulCount };'
    );

    expect(checkReasoning('التمثيل الضوئي مدعوم بدليل واضح من التجربة').isNonEffortReasoning).toBe(false);
    expect(checkReasoning('这个例子用实验数据清楚地支持了结论。').isNonEffortReasoning).toBe(false);
    expect(checkReasoning('この例は実験の証拠を使って理由を説明しています。').isNonEffortReasoning).toBe(false);
    expect(checkReasoning('ตัวอย่างนี้อธิบายเหตุผลด้วยหลักฐานจากการทดลองชัดเจน').isNonEffortReasoning).toBe(false);
    expect(checkReasoning('idk').isNonEffortReasoning).toBe(true);
    expect(checkReasoning('example a is better').isNonEffortReasoning).toBe(true);
  });

  it('77A.3: view_glossary glossaryFillGapSentences extracts CJK & Thai sentences via Intl.Segmenter instead of discarding them', () => {
    evalModule('view_glossary_module.js');
    const GFG = window.AlloModules.GlossaryFillGap;
    expect(GFG && typeof GFG.sentences === 'function').toBe(true);

    const zhPassage = '植物通过光合作用把阳光转化为化学能量。叶绿体在细胞里面吸收太阳光并制造葡萄糖。';
    const zhSentences = GFG.sentences(zhPassage, 4, 'zh');
    expect(zhSentences.length).toBeGreaterThanOrEqual(2);

    const thPassage = 'การสังเคราะห์ด้วยแสงเปลี่ยนแสงอาทิตย์เป็นพลังงานเคมีในพืชสีเขียว.';
    const thSentences = GFG.sentences(thPassage, 4, 'th');
    expect(thSentences.length).toBeGreaterThanOrEqual(1);
  });

  it('77A.4: note_taking_templates _notesAnalyzeSourceGrounding matches Arabic and Chinese lesson terms', () => {
    evalModule('note_taking_templates_module.js');
    const analyze = window.AlloModules.NoteTakingHelpers && window.AlloModules.NoteTakingHelpers.analyzeSourceGrounding;
    expect(typeof analyze).toBe('function');

    const arSource = 'التمثيل الضوئي عملية حيوية تحول فيها النباتات ضوء الشمس إلى طاقة كيميائية داخل البلاستيدات الخضراء لإنتاج الجلوكوز والأكسجين.';
    const arRes = analyze('cornell-notes', {
      rows: [{ cue: 'الطاقة', notes: 'النباتات تحول ضوء الشمس داخل البلاستيدات لإنتاج الجلوكوز.' }],
      summary: 'التمثيل الضوئي ينتج الجلوكوز والأكسجين للنباتات.',
    }, arSource);
    expect(arRes.matchedLessonTerms.length).toBeGreaterThanOrEqual(2);
    expect(arRes.hasGroundedEvidence).toBe(true);

    const zhSource = '光合作用是绿色植物利用叶绿体吸收太阳光能量，将二氧化碳和水转化为有机物并释放氧气的重要生理过程。';
    const zhRes = analyze('cornell-notes', {
      rows: [{ cue: '叶绿体', notes: '绿色植物通过叶绿体吸收太阳光并释放氧气。' }],
      summary: '光合作用将二氧化碳转化为有机物。',
    }, zhSource);
    expect(zhRes.matchedLessonTerms.length).toBeGreaterThanOrEqual(2);
    expect(zhRes.hasGroundedEvidence).toBe(true);
  });

  it('77A.5: Lesson Map, Adapted Reading, and Applied Challenge use Unicode Intl.Segmenter word tokenization', () => {
    const lm = readBuilt('view_lesson_map_module.js');
    expect(lm).toMatch(/Intl\.Segmenter/);
    // Behavioral test of _lmExtractKeyTerms from source
    const lmSrc = readBuilt('view_lesson_map_source.jsx');
    const s = lmSrc.indexOf('const _LM_STOPWORDS =');
    const e = lmSrc.indexOf('function _lmReadRecentToolIds', s);
    // _lmExtractKeyTerms now strips reference sections first (_lmStripRefsForMetrics); the real helper comes with it.
    const refsAt = lmSrc.indexOf('function _lmStripRefsForMetrics(text) {');
    expect(refsAt, '_lmStripRefsForMetrics').toBeGreaterThan(-1);
    const stripRefs = lmSrc.slice(refsAt, indexOfOrThrow(lmSrc, '\n}', { from: refsAt }) + 2);
    const extractTerms = new Function(stripRefs + '\n' + lmSrc.slice(s, e) + '\nreturn _lmExtractKeyTerms;')();
    const arTerms = extractTerms('التمثيل الضوئي عملية مهمة في النباتات الخضراء والنباتات تنتج الأكسجين');
    expect(arTerms.length).toBeGreaterThanOrEqual(3);
    const zhTerms = extractTerms('光合作用是绿色植物利用叶绿体将阳光转化为化学能量的重要过程');
    expect(zhTerms.length).toBeGreaterThanOrEqual(3);

    const vs = readBuilt('view_simplified_module.js');
    expect(vs).toMatch(/Intl\.Segmenter/);

    const ac = readBuilt('applied_challenge_module.js');
    expect(ac).toMatch(/_apsWordTokens/);
    expect(ac).toMatch(/_apsCountWords/);
  });

  // ── 77B: Shared-Device FERPA localStorage Isolation ──

  it('77B.1: AlloStudio routes recents, autosave, and student artifacts to sessionStorage (zero localStorage writes) in shared/QR student sessions', () => {
    evalModule('studio_module.js');
    const Studio = window.AlloModules.AlloStudio;
    expect(Studio).toBeTruthy();

    window.__alloQrStudentMode = { active: true, type: 'qr' };
    const doc = Studio.stCreateDoc ? Studio.stCreateDoc('letter-portrait', 'Student Private Poster', Date.now()) : { version: 1, id: 'doc1', title: 'Student Private Poster', canvas: { w: 816, h: 1056 }, objects: [], pages: [{ id: 'p1', objects: [] }] };
    if (typeof Studio.stWriteAutosave === 'function') {
      Studio.stWriteAutosave(doc, Date.now());
    }
    if (typeof Studio.stSaveRecentProject === 'function') {
      Studio.stSaveRecentProject(doc, { now: Date.now() });
    }
    // Verify student artifact store isolation
    const artStore = window.AlloModules.StudentArtifactStore;
    if (artStore && typeof artStore.save === 'function') {
      artStore.save({ id: 'art-1', title: 'Private Poster', summary: 'Student work' });
    }

    // ZERO persistent localStorage writes on shared QR student device
    expect(localStorage.getItem('alloStudioAutosave_v1')).toBeNull();
    expect(localStorage.getItem('alloStudioRecentProjects_v1')).toBeNull();
    expect(localStorage.getItem('alloflow_student_artifacts')).toBeNull();
  });

  it('77B.2: All 9 shared-device modules route student persistence to sessionStorage and view_renderers removes unscoped baseKwlNotesKey fallback', () => {
    expect(readBuilt('stem_lab/stem_lab_module.js')).toMatch(/function _stemStudentStorage\(/);
    expect(readBuilt('research_hub_module.js')).toMatch(/window\.sessionStorage/);
    expect(readBuilt('view_glossary_module.js')).toMatch(/function _glStudentStorage\(/);
    expect(readBuilt('studio_module.js')).toMatch(/function _stStudentStorage\(/);
    expect(readBuilt('symbol_studio_module.js')).toMatch(/function _symStorage\(/);
    expect(readBuilt('misc_handlers_module.js')).toMatch(/_miscStudentStorage/);
    expect(readBuilt('udl_chat_module.js')).toMatch(/window\.sessionStorage/);
    expect(readBuilt('allobot_module.js')).toMatch(/window\.sessionStorage\.setItem\(["']allo_bot_pos_v2["']/);

    const vr = readBuilt('view_renderers_module.js');
    expect(vr).toMatch(/_vrDraftStorage/);
    // Unscoped cross-learner baseKwlNotesKey fallback MUST be gone
    expect(vr).not.toMatch(/baseKwlNotesKey\s*&&\s*baseKwlNotesKey\s*!==\s*kwlNotesKey\s*\?\s*window\.localStorage\.getItem\(baseKwlNotesKey\)/);
  });

  // ── 77C: Educator Evaluation SensitiveWorkspace Vault Gate & Locked-Vault UX ──

  it('77C.1: EducatorEvaluationPanel blocks plaintext localStorage when SensitiveWorkspace phase is "new" or "locked" and never shows destructive reset', () => {
    evalModule('educator_evaluation_module.js');
    const Panel = window.AlloModules.EducatorEvaluation.EducatorEvaluationPanel;
    expect(typeof Panel).toBe('function');

    // Case 1: phase === 'new' -> vault setup required, zero plaintext writes, no destructive reset
    window.AlloModules.SensitiveWorkspace = {
      getStatus: () => ({ phase: 'new' }),
      getSession: () => null,
    };
    act(() => {
      root.render(React.createElement(Panel, { onClose: vi.fn(), addToast: vi.fn() }));
    });
    const setupGate = container.querySelector('[data-ae-vault-gate="true"]');
    expect(setupGate).toBeTruthy();
    expect(setupGate.getAttribute('data-ae-vault-mode')).toBe('vault-setup-required');
    expect(container.textContent).not.toContain('Start a new blank workspace');
    expect(localStorage.getItem('allo_educator_evaluation_workspace_v1')).toBeNull();

    // Case 2: phase === 'locked' -> locked vault gate, zero destructive reset
    act(() => { root.unmount(); });
    root = ReactDOMClient.createRoot(container);
    window.AlloModules.SensitiveWorkspace = {
      getStatus: () => ({ phase: 'locked' }),
      getSession: () => null,
    };
    act(() => {
      root.render(React.createElement(Panel, { onClose: vi.fn(), addToast: vi.fn() }));
    });
    const lockGate = container.querySelector('[data-ae-vault-gate="true"]');
    expect(lockGate).toBeTruthy();
    expect(lockGate.getAttribute('data-ae-vault-mode')).toBe('locked');
    expect(container.textContent).not.toContain('Start a new blank workspace');
  });

  it('77C.2: EducatorEvaluationPanel migrates legacy plaintext localStorage into unlocked vault and immediately scrubs plaintext', () => {
    evalModule('educator_evaluation_module.js');
    const Panel = window.AlloModules.EducatorEvaluation.EducatorEvaluationPanel;
    const legacyWorkspace = {
      version: 1,
      config: { organization: 'Oak Ridge District', academicYear: '2026-2027', sampleMode: false },
      teachers: [{ id: 't1', name: 'Jordan Lee', code: 'JL-1', active: true }],
      walkthroughs: [],
      observations: [],
      goals: [],
      auditLog: [],
    };
    localStorage.setItem('allo_educator_evaluation_workspace_v1', JSON.stringify(legacyWorkspace));

    const vaultMap = new Map();
    const vaultStorage = {
      getItem: (k) => (vaultMap.has(k) ? vaultMap.get(k) : null),
      setItem: (k, v) => { vaultMap.set(k, String(v)); },
      removeItem: (k) => { vaultMap.delete(k); },
    };
    window.AlloModules.SensitiveWorkspace = {
      getStatus: () => ({ phase: 'ready' }),
      getSession: (feature) => (feature === 'educator-evaluation' ? { storage: vaultStorage, assertCanTransmit: vi.fn() } : null),
    };

    act(() => {
      root.render(React.createElement(Panel, { onClose: vi.fn(), addToast: vi.fn() }));
    });

    // Must render the migrated workspace, persist it into the encrypted vault, and IMMEDIATELY scrub plaintext localStorage
    expect(container.querySelector('[data-ae-vault-gate="true"]')).toBeNull();
    expect(container.textContent).toContain('Oak Ridge District');
    expect(vaultMap.get('allo_educator_evaluation_workspace_v1')).toContain('Oak Ridge District');
    expect(localStorage.getItem('allo_educator_evaluation_workspace_v1')).toBeNull();
  });

  it('77C.3: AlloFlowANTI.txt preloads SensitiveWorkspace when opening EducatorEvaluationPanel', () => {
    const anti = readBuilt('AlloFlowANTI.txt');
    const idx = anti.indexOf('moduleKey="EducatorEvaluation.EducatorEvaluationPanel"');
    expect(idx).toBeGreaterThan(-1);
    expect(anti.slice(idx, idx + 450)).toContain('__alloLazySensitiveWorkspace');
  });
});
