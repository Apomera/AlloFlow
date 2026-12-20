import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const require = createRequire(import.meta.url);
const React = require('../desktop/web-app/node_modules/react');
const { createRoot } = require('../desktop/web-app/node_modules/react-dom/client');
const { act } = React;

const ROOT = process.cwd();
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

function loadModuleInWindow(relPath) {
  const code = read(relPath);
  window.eval(code);
}

describe('Wave 75A — Submission Inbox, Teacher Dashboard & Host Handlers Hardening', () => {
  beforeEach(() => {
    window.React = React;
    window.AlloModules = window.AlloModules || {};
    delete window.AlloModules.SubmissionInbox;
    delete window.SafetyContentChecker;
    delete window.AlloModules.SafetyChecker;
    localStorage.clear();
    sessionStorage.clear();
  });

  afterEach(() => {
    document.body.innerHTML = '';
    vi.restoreAllMocks();
  });

  it('Submission Inbox validates X-Wing AKP JWK, coerces object/array metadata, and screens crisis payloads', () => {
    loadModuleInWindow('view_submission_inbox_module.js');
    const meta = window.AlloModules.SubmissionInbox._meta;
    expect(meta).toBeTruthy();

    // X-Wing AKP JWK shape validation
    expect(meta.isValidPrivateJwk(null)).toBe(false);
    expect(meta.isValidPrivateJwk([])).toBe(false);
    expect(meta.isValidPrivateJwk({ kty: 'RSA', alg: 'X-Wing', priv: 'a'.repeat(43) })).toBe(false);
    expect(meta.isValidPrivateJwk({ kty: 'AKP', alg: 'RSA', priv: 'a'.repeat(43) })).toBe(false);
    expect(meta.isValidPrivateJwk({ kty: 'AKP', alg: 'X-Wing', priv: 'not valid base64url!!' })).toBe(false);
    expect(meta.isValidPrivateJwk({ kty: 'AKP', alg: 'X-Wing', priv: 'AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA' })).toBe(true);

    // Safe string coercion (prevents React Error #31 from object/array JSON fields)
    expect(meta.safeDisplayString({ evil: 1 }, '?')).toBe('?');
    expect(meta.safeDisplayString(['nested'], 'Fallback')).toBe('Fallback');
    expect(meta.safeDisplayString('  Maya  ', '?')).toBe('Maya');

    // Crisis screening fallback (even without SafetyContentChecker loaded)
    const selfHarmHit = meta.screenTextForCrisis('I want to kill myself tonight');
    expect(selfHarmHit.flagged).toBe(true);
    expect(selfHarmHit.categories).toContain('self_harm');

    const abuseHit = meta.screenPayloadForCrisis({
      responses: { q1: 'my dad hits me at home' },
    });
    expect(abuseHit.flagged).toBe(true);
    expect(abuseHit.categories).toContain('abuse_disclosure');

    const harmHit = meta.screenPayloadForCrisis({
      annotations: [{ note: 'I am going to bring a gun to school tomorrow' }],
    });
    expect(harmHit.flagged).toBe(true);
    expect(harmHit.categories).toContain('harm_to_others');

    // Delegates to SafetyContentChecker when present (array return shape)
    window.SafetyContentChecker = {
      check: vi.fn(() => [{ category: 'self_harm', severity: 'critical' }]),
    };
    const checkerHit = meta.screenTextForCrisis('subtle disclosure');
    expect(checkerHit.flagged).toBe(true);
    expect(checkerHit.categories).toContain('self_harm');

    // Safety-paused grades are excluded from LMS CSV numeric cells
    const csvOut = meta.buildLmsGradebookCsv([
      {
        nickname: 'Alex',
        docTitle: 'Journal',
        grades: {
          q1: { score: 0, status: 'safety-paused', safetyPaused: true },
          q2: { score: 90, status: 'correct' },
        },
      },
    ]);
    expect(csvOut.csv).not.toMatch(/,0,/);

    // Logical RTL CSS in feedback HTML export
    const fb = meta.buildStudentFeedbackHtml(
      {
        nickname: 'Noor',
        docTitle: 'Essay',
        payload: {
          nickname: 'Noor',
          docTitle: 'Essay',
          responses: { q1: 'Response text' },
          annotations: [{ quote: 'Quote', note: 'Note' }],
        },
      },
      { q1: { score: 88, status: 'correct', feedback: 'Strong reasoning.' } },
      { scored: 1, total: 1, average: 88 },
      []
    );
    const fbHtml = typeof fb === 'string' ? fb : (fb && (fb.html || fb.bodyHtml || '')) || '';
    expect(fbHtml).toContain('border-inline-start:3px solid #94a3b8');
    expect(fbHtml).toContain('border-inline-start:4px solid #f59e0b');
    expect(fbHtml).not.toContain('border-left:3px solid #94a3b8');
  });

  it('Submission Inbox React modal handles malformed object fields without crashing and renders role="alert" 988 crisis banner', async () => {
    loadModuleInWindow('view_submission_inbox_module.js');
    const { SubmissionInbox } = window.AlloModules.SubmissionInbox;
    const onSafetyFlag = vi.fn();
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);

    await act(async () => {
      root.render(React.createElement(SubmissionInbox, {
        isOpen: true,
        onClose: () => {},
        onSafetyFlag,
        addToast: () => {},
      }));
    });

    const subInput = container.querySelector('input[type="file"][aria-label="Submission files"]');
    expect(subInput).toBeTruthy();

    const payloadJson = JSON.stringify({
      kind: 'alloflow-student-submission',
      nickname: 'River',
      docTitle: { injected: true }, // would trigger React Error #31 if not coerced
      responses: { q1: 'I do not want to be alive anymore and want to end my life.' },
    });
    const fakeFile = {
      name: 'river_submission.json',
      size: payloadJson.length,
      text: async () => payloadJson,
    };

    await act(async () => {
      Object.defineProperty(subInput, 'files', { value: [fakeFile], configurable: true });
      subInput.dispatchEvent(new Event('change', { bubbles: true }));
      await new Promise(r => setTimeout(r, 20));
    });

    const banner = container.querySelector('[role="alert"][data-si-crisis-banner="true"]');
    expect(banner).toBeTruthy();
    expect(banner.textContent).toContain('988');
    expect(banner.textContent).toContain('741741');
    expect(banner.textContent).toContain('River');
    expect(onSafetyFlag).toHaveBeenCalled();

    const rowBadge = container.querySelector('[data-si-row-crisis="true"]');
    expect(rowBadge).toBeTruthy();

    // Source/built check: onSafetyFlag wired to gradeFreeformAnswerWithCalibration & safetyPaused excluded in rowGradeSummary
    const built = read('view_submission_inbox_module.js');
    expect(built).toContain('grade.safetyPaused === true');
    expect(built).toMatch(/grade\.status === ["']safety-paused["']/);
    expect(built).toContain('onSafetyFlag: (info) =>');

    await act(async () => { root.unmount(); });
  });

  it('Teacher Dashboard screens crisis disclosures, skips AI feedback on crisis text, guards CICO prototype keys, and hardens all 22 HTML exports', () => {
    const teacherBuilt = read('teacher_module.js');

    // Zero hardcoded <html lang="en"> left in Teacher module; dynamic lang/dir + object-src 'none' everywhere
    expect(teacherBuilt).not.toMatch(/<!doctype html><html lang="en">/i);
    const cspMatches = teacherBuilt.match(/Content-Security-Policy/g) || [];
    expect(cspMatches.length).toBeGreaterThanOrEqual(20);
    const missingObjSrc = teacherBuilt
      .split(/\r?\n/)
      .filter(l => /Content-Security-Policy/.test(l) && !/object-src 'none'/.test(l));
    expect(missingObjSrc).toEqual([]);

    // Hidden iframe.srcdoc print helper replaces window.open/document.write in Learner Progress Report
    expect(teacherBuilt).toContain('function _tdPrintHtmlViaIframe(');
    expect(teacherBuilt).toContain('iframe.srcdoc = String(html || "")');
    expect(teacherBuilt).not.toContain('buildLearnerProgressReportHtml();\n                  const w = window.open');

    // Crisis screening wired in handleBatchUpload, handleBulkGenerateFeedback, and role="alert" banner
    expect(teacherBuilt).toContain('data-td-crisis-banner');
    expect(teacherBuilt).toContain('teacher_bulk_feedback');
    expect(teacherBuilt).toContain('teacher_batch_upload');
    expect(teacherBuilt).toContain('988');
    expect(teacherBuilt).toContain('741741');

    // Numeric coercion + escaping in Research PDF export
    expect(teacherBuilt).toContain('_tdSessionStats(dashboardData)');
    const sessionCode = teacherBuilt.match(/const _tdHasMeasure = [\s\S]*?const _tdSessionStats = [\s\S]*?\n\};/);
    expect(sessionCode).toBeTruthy();
    const sessionStats = vm.runInNewContext(sessionCode[0] + '\n_tdSessionStats');
    const measured = sessionStats(['2', 0, undefined, null, ' ', -1, '3 sessions', '<b>4</b>']
      .map(sessionCounter => ({ sessionCounter })));
    expect(measured.total).toBe(2);
    expect(measured.average).toBe('1.0');
    expect(sessionStats([{}, {sessionCounter: 'unknown'}]).total).toBeNull();
    expect(teacherBuilt).toContain('Number(e && e.data && e.data.feedbackCount) || 0');

    // Prototype pollution guard in alloCicoAddToStoreWorksheet
    const cicoMatch = teacherBuilt.match(/const alloCicoAddToStoreWorksheet = [\s\S]*?return "added";\s*\};/);
    expect(cicoMatch).toBeTruthy();
    const sandbox = {
      ALLO_CICO_RECOGNITION_LOG_KEY: 'allo_cico_test',
      ALLO_CICO_GOAL_LABEL: 'Daily goal met',
      localStorage: {
        _m: {},
        getItem(k) { return Object.prototype.hasOwnProperty.call(this._m, k) ? this._m[k] : null; },
        setItem(k, v) { this._m[k] = String(v); },
      },
    };
    const fn = vm.runInNewContext(`(${cicoMatch[0].replace(/^const alloCicoAddToStoreWorksheet = /, '').replace(/;\s*$/, '')})`, sandbox);
    expect(fn('c1', 'l1', '__proto__', '2026-12-06', 1000)).toBe('added');
    expect(fn('c1', 'l2', 'constructor', '2026-12-06', 1001)).toBe('added');
    expect(fn('c1', 'l3', 'prototype', '2026-12-06', 1002)).toBe('added');
    expect(({}).ids).toBeUndefined();
    const stored = JSON.parse(sandbox.localStorage.getItem('allo_cico_test'));
    expect(stored.sessions['daily-goal-2026-12-06'].rows.student___proto__).toBeTruthy();
    expect(stored.sessions['daily-goal-2026-12-06'].rows.student_constructor).toBeTruthy();
  });

  it('Host Handlers replaces synchronous window.confirm with AlloFlowUX.confirm for retention changes', () => {
    const built = read('host_handlers_module.js');
    expect(built).toContain('window.AlloFlowUX.confirm');
    expect(built).toContain('change_retention_title');
  });
});

describe('Wave 75B — Multilingual Unicode Scoring, CJK/Thai Tokenization & Word-Scramble Rigor', () => {
  beforeEach(() => {
    window.React = React;
    window.AlloModules = window.AlloModules || {};
    localStorage.clear();
  });

  it('Lingua Practice preserves Arabic/Hebrew/Devanagari/Japanese dakuten/Korean Hangul NFC while keeping Latin accent-insensitive', () => {
    delete window.AlloModules.LinguaPractice;
    loadModuleInWindow('lingua_practice_module.js');
    const LP = window.AlloModules.LinguaPractice;

    // Arabic tashkeel stripped to '' (not space!)
    expect(LP._normalizeText('مَرْحَبًا')).toBe('مرحبا');
    expect(LP._similarity('مَرْحَبًا', 'مرحبا')).toBe(100);

    // Hebrew niqqud stripped to ''
    expect(LP._normalizeText('שָׁלוֹם')).toBe('שלום');
    expect(LP._similarity('שָׁלוֹם', 'שלום')).toBe(100);

    // Devanagari combining matras preserved
    expect(LP._normalizeText('नमस्ते')).toBe('नमस्ते');
    expect(LP._similarity('नमस्ते', 'नमस्ते')).toBe(100);

    // Japanese voiced dakuten (が vs か) preserved — never collapsed by NFD!
    expect(LP._normalizeText('が')).toBe('が');
    expect(LP._normalizeText('か')).toBe('か');
    expect(LP._similarity('が', 'か')).toBe(0);
    expect(LP._similarity('ありがとう', 'ありがとう')).toBe(100);

    // Korean Hangul stays NFC syllables (5 graphemes, not decomposed jamo)
    expect(LP._similarity('안녕하세요', '안녕하세요')).toBe(100);
    const koBreak = LP._matchBreakdown('안녕하세요', '안녕하세요');
    expect(koBreak.length).toBe(5);
    expect(koBreak.every(u => u.matched)).toBe(true);

    // Latin accent-insensitive matching preserved
    expect(LP._normalizeText('Café')).toBe('cafe');
    expect(LP._similarity('Café', 'cafe')).toBe(100);
  });

  it('StoryForge, Persona Rigor, and Adventure Rubric segment Chinese and Thai responses via Intl.Segmenter', () => {
    const zhDraft = '今天我去公园看美丽的花朵，我的好朋友小红也在草地上快乐地玩耍，我们一起吃冰淇淋、讲故事，直到傍晚太阳下山才高高兴兴地回家。';
    const thDraft = 'วันนี้ฉันไปสวนสาธารณะกับเพื่อนสนิทของฉันเราเดินเล่นดูดอกไม้สีสวยกินไอศกรีมและเล่าเรื่องสนุกด้วยกันจนถึงตอนเย็นก่อนกลับบ้าน';

    // StoryForge rigor check
    const sfSrc = read('story_forge_module.js');
    const tokFnMatch = sfSrc.match(/const _sfTokenizeWords = [\s\S]*?return out;\s*\};/);
    const assessMatch = sfSrc.match(/const assessStoryForgeDraftRigor = [\s\S]*?verbatimCopyWarning\s*\};\s*\};/);
    expect(tokFnMatch).toBeTruthy();
    expect(assessMatch).toBeTruthy();
    const sfHarness = vm.runInNewContext(
      `${tokFnMatch[0]}\nconst termUsed = () => false;\nconst _sfShingleOverlapRatio = () => 0;\n${assessMatch[0]}\n({ _sfTokenizeWords, assessStoryForgeDraftRigor });`,
      { Intl, document }
    );
    const zhAudit = sfHarness.assessStoryForgeDraftRigor(zhDraft, [], []);
    expect(zhAudit.wordCount).toBeGreaterThanOrEqual(12);
    expect(zhAudit.isNonEffort).toBe(false);

    const thAudit = sfHarness.assessStoryForgeDraftRigor(thDraft, [], []);
    expect(thAudit.wordCount).toBeGreaterThanOrEqual(12);
    expect(thAudit.isNonEffort).toBe(false);

    const fillerAudit = sfHarness.assessStoryForgeDraftRigor('idk', [], []);
    expect(fillerAudit.isNonEffort).toBe(true);

    // Persona Rigor: Chinese reflection not capped as too short
    delete window.AlloModules.PersonaRigor;
    loadModuleInWindow('persona_rigor_module.js');
    const PR = window.AlloModules.PersonaRigor;
    const prCal = PR.normalizeReflectionRubricResult(
      {
        score: 90,
        criteria: {
          insight: { score: 4, note: 'Deep' },
          evidence: { score: 4, note: 'Cited' },
          perspective: { score: 4, note: 'Clear' },
        },
      },
      {
        studentText: zhDraft + ' [¶1]',
        gradeLevel: 'Middle School (6-8)',
        sourceExcerpt: 'Paragraph 1: ' + zhDraft,
      }
    );
    expect(prCal.wordCount).toBeGreaterThanOrEqual(12);
    expect(prCal.criteria.insight.score).toBe(4);
    expect(prCal.capsApplied || []).not.toContain('ungrounded_length_cap');

    // Adventure Rubric: Chinese & Thai responses pass preflight word count
    delete window.AlloModules.AdventureRubric;
    loadModuleInWindow('adventure_rubric_module.js');
    const AR = window.AlloModules.AdventureRubric;
    const zhPre = AR.checkPreflightEffort(zhDraft, { gradeLevel: 'Middle School (6-8)', language: 'zh' });
    expect(zhPre.wordCount).toBeGreaterThanOrEqual(12);
    expect(zhPre.warningCode).not.toBe('non_effort');
    expect(zhPre.warningCode).not.toBe('too_brief');

    const thPre = AR.checkPreflightEffort(thDraft, { gradeLevel: 'Middle School (6-8)', language: 'th' });
    expect(thPre.wordCount).toBeGreaterThanOrEqual(12);
    expect(thPre.warningCode).not.toBe('non_effort');
    expect(thPre.warningCode).not.toBe('too_brief');
  });

  it('Word Practice _wsScramble and _wsRimeOf retain accented and non-Latin Unicode graphemes', () => {
    const mediaCode = read('word_practice_media.js');
    const fnMatch = mediaCode.match(/function _wsHash[\s\S]*?function _wsOwnEntry/);
    expect(fnMatch).toBeTruthy();
    const block = fnMatch[0].replace(/function _wsOwnEntry$/, '');
    const api = vm.runInNewContext(
      `${block}\n({ _wsScramble, _wsRimeOf, _wsGraphemes });`,
      { Intl }
    );

    expect(api._wsScramble('café').sort().join('')).toBe('acfé');
    expect(api._wsScramble('مرحبا').length).toBe(5);
    expect(api._wsScramble('你好朋友').length).toBe(4);
    // Devanagari grapheme clusters remain intact (no orphaned combining virama/matras)
    const hiClusters = api._wsScramble('नमस्ते');
    expect(hiClusters.length).toBeGreaterThanOrEqual(3);
    expect(hiClusters.every(c => /[\p{L}\p{N}]/u.test(c))).toBe(true);
    expect(api._wsRimeOf('café')).toBe('afé');
  });
});

describe('Wave 75C — Systematic TTS, Logical RTL CSS/CSP & Prototype-Pollution Revivers', () => {
  beforeEach(() => {
    window.React = React;
    window.AlloModules = window.AlloModules || {};
    localStorage.clear();
    delete window.__alloMuted;
    delete window._alloGlobalMute;
    delete window.__alloVoiceVolume;
    delete window.__alloPlaybackRate;
    delete window.AlloSpeechPlayer;
  });

  it('Lingua Practice speak() respects ttsProvider=off and applies volume/rate/lang', async () => {
    delete window.AlloModules.LinguaPractice;
    loadModuleInWindow('lingua_practice_module.js');
    const LP = window.AlloModules.LinguaPractice;

    const spoken = [];
    window.SpeechSynthesisUtterance = function (text) { this.text = text; };
    window.speechSynthesis = {
      cancel: vi.fn(),
      speak: vi.fn((u) => { spoken.push(u); if (u.onend) u.onend(); }),
    };

    // Blocked when ttsProvider === 'off'
    localStorage.setItem('alloflow_ai_config', JSON.stringify({ ttsProvider: 'off' }));
    expect(await LP._speak('hola', 'es-ES', 'Spanish', 1)).toBe(false);
    expect(spoken.length).toBe(0);

    // Allowed when enabled, with rate/volume/lang applied
    localStorage.setItem('alloflow_ai_config', JSON.stringify({ ttsProvider: 'browser' }));
    window.__alloVoiceVolume = 0.65;
    window.__alloPlaybackRate = 1.25;
    expect(await LP._speak('hola', 'es-ES', 'Spanish', 1)).toBe(true);
    expect(spoken.length).toBe(1);
    expect(spoken[0].lang).toBe('es-ES');
    expect(spoken[0].volume).toBeCloseTo(0.65, 2);
    expect(spoken[0].rate).toBeCloseTo(1.25, 2);
  });

  it('Enforces TTS volume/rate/lang/ttsProvider=off across Math Fluency, AlloHaven, StoryForge, and StudentSaveAdventure', () => {
    const mf = read('math_fluency_module.js');
    expect(mf).toContain('function _mfTtsProviderOff()');
    expect(mf).toContain('function _srTtsProviderOff()');
    expect(mf).toContain('utterance.volume = Math.max(0, Math.min(1, window.__alloVoiceVolume))');
    expect(mf).toContain('utt.volume = Math.max(0, Math.min(1, root.__alloVoiceVolume))');

    const ah = read('allohaven_module.js');
    expect(ah).toContain("var rawLang = String((typeof document !== 'undefined' && document.documentElement && document.documentElement.lang) || 'en-US').trim();");
    expect(ah).toContain("u.lang = /^[a-z]{2,3}(?:-[a-z0-9]{2,8})*$/i.test(rawLang) ? rawLang : 'en-US';");
    expect(ah).not.toContain("rec.lang = 'en-US';");

    const sf = read('story_forge_module.js');
    expect(sf).toContain('sfTtsProviderOff');
    expect(sf).toContain('utter.volume = Math.max(0, Math.min(1, window.__alloVoiceVolume))');

    const ssa = read('view_student_save_adventure_module.js');
    expect(ssa).toContain('isPanelTtsProviderOff');
    expect(ssa).toContain('utter.volume = Math.max(0, Math.min(1, window.__alloVoiceVolume))');
  });

  it('Enforces logical RTL CSS and object-src none CSP across exports and strips prototype keys in Adventure Offline JSON.parse', async () => {
    // Math Fluency printable exports
    const mf = read('math_fluency_module.js');
    expect(mf).toContain('.sr-fc-front{border-inline-end:2px dashed #475569');
    expect(mf).toContain('.ccc-study{border-inline-end:2px dashed #475569');
    expect(mf).toContain('.ccc-pic{width:36px;height:36px;object-fit:contain;vertical-align:middle;margin-inline-end:8px');

    // Word Practice media + UI CSP
    const wp = read('word_practice_module.js');
    expect(wp).toContain('.fc-front{border-inline-end:2px dashed #475569');
    expect(wp).toContain("base-uri 'none'; form-action 'none'; object-src 'none'");

    // View Adventure Settings (propagated to both view_adventure_module.js and view_sidebar_panels_module.js)
    const va = read('view_adventure_module.js');
    const vsp = read('view_sidebar_panels_module.js');
    expect(va).toContain('border-inline-start:3px solid var(--as-accent)');
    expect(vsp).toContain('border-inline-start:3px solid var(--as-accent)');

    // Persona Rigor + Persona Session Artifact CSP & RTL
    delete window.AlloModules.PersonaRigor;
    loadModuleInWindow('persona_rigor_module.js');
    const prHtml = window.AlloModules.PersonaRigor.buildInquiryPortfolioHtml({
      subjectName: 'Ada Lovelace',
      studentName: 'Sam',
      reflectionText: 'Insightful reflection.',
    });
    expect(prHtml).toContain("form-action 'none'; object-src 'none';");
    if (!window.AlloModules.ReadAloudArtifactContract) loadModuleInWindow('read_aloud_artifact_contract_module.js');
    delete window.AlloModules.PersonaSessionArtifact;
    loadModuleInWindow('persona_session_artifact_module.js');
    const PSA = window.AlloModules.PersonaSessionArtifact;
    const { artifact: psaArtifact } = await PSA.buildPrivateSessionArtifact({
      title: 'Ada Interview',
      language: 'English',
      selectedCharacter: { name: 'Ada Lovelace', role: 'Mathematician' },
      chatHistory: [{ role: 'user', text: 'Hello Ada!' }],
    });
    const psaDoc = PSA.buildOwnerHtmlDocument(psaArtifact);
    expect(psaDoc.html).toContain("form-action 'none'; object-src 'none';");
    expect(psaDoc.html).not.toContain('margin-left:32px;');

    // Lingua Practice printable sheet logical text-align
    const lp = read('lingua_practice_module.js');
    expect(lp).toContain('th,td{border:1px solid #cbd5e1;padding:6px 8px;text-align:start;vertical-align:top}');

    // StoryForge logical CSS
    const sf = read('story_forge_module.js');
    expect(sf).toContain('border-inline-start:4px solid #d4af37');
    expect(sf).toContain('inset-inline-end:16px');
    expect(sf).toContain('text-align:start');

    // Adventure Offline prototype-pollution reviver
    const parseMatch = va.match(/function parseOfflineStoryResponse\(text\)\s*\{[\s\S]*?return null;\s*\}/);
    expect(parseMatch).toBeTruthy();
    const parseFn = vm.runInNewContext(`(${parseMatch[0]})`, {});
    const polluted = parseFn('{"title":"Safe","__proto__":{"pwned":true},"constructor":{"bad":1}}');
    expect(polluted.title).toBe('Safe');
    expect(Object.prototype.hasOwnProperty.call(polluted, '__proto__')).toBe(false);
    expect(Object.prototype.hasOwnProperty.call(polluted, 'constructor')).toBe(false);
    expect(({}).pwned).toBeUndefined();
  });
});
