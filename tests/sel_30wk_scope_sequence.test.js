// @vitest-environment jsdom
import { describe, it, expect } from 'vitest';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';

const require = createRequire(import.meta.url);
const ROOT = process.cwd();
const scope = require(path.join(ROOT, 'packets_sel_scope_sequence.js'));
const packetSelBuilder = require(path.join(ROOT, 'packet_sel_builder.js'));

describe('Character Strong Parity — 30-Week Scripted Advisory Scope & Sequence + 12-Language Family Letters', () => {
  it('provides 30 balanced weekly lessons across K-5, 6-8, and 9-12 (90 sessions) mapped to real SEL Hub tools & packet starters', () => {
    const selSrc = fs.readFileSync(path.join(ROOT, 'sel_hub/sel_hub_module.js'), 'utf8');
    const validHubIds = new Set([...selSrc.matchAll(/\{\s*id:\s*'([^']+)'/g)].map((m) => m[1]));
    const validPacketStarters = new Set(packetSelBuilder.STARTER_SETS.map((s) => s.id));

    expect(scope.GRADE_BANDS.map((g) => g.id)).toEqual(['K-5', '6-8', '9-12']);
    expect(scope.COMPETENCIES).toHaveLength(5);

    for (const band of ['K-5', '6-8', '9-12']) {
      const weeks = scope.listWeeks(band);
      expect(weeks).toHaveLength(30);
      const byComp = {};
      for (const w of weeks) {
        byComp[w.competencyId] = (byComp[w.competencyId] || 0) + 1;
        expect(validHubIds.has(w.linkedToolId), `W${w.week} tool ${w.linkedToolId}`).toBe(true);
        expect(validPacketStarters.has(w.linkedPacketStarterId), `W${w.week} starter ${w.linkedPacketStarterId}`).toBe(true);
        expect(w.warmUp.length).toBeGreaterThan(20);
        expect(w.scriptedPrompt.length).toBeGreaterThan(30);
        expect(w.practiceActivity.length).toBeGreaterThan(20);
        expect(w.closingReflection.length).toBeGreaterThan(15);
        expect(w.udlOptions).toHaveLength(3);
        expect(w.ppraGuardrail).toContain('Non-scored');
        expect(w.familyAtHomePrompt.length).toBeGreaterThan(15);
      }
      // Exactly 6 weeks per each of the 5 CASEL competencies
      for (const c of scope.COMPETENCIES) {
        expect(byComp[c.id], `${band} ${c.id}`).toBe(6);
      }
    }

    // Verify grade bands are genuinely differentiated rather than identical boilerplate
    const k5w1 = scope.getLesson(1, 'K-5');
    const msW1 = scope.getLesson(1, '6-8');
    const hsW1 = scope.getLesson(1, '9-12');
    expect(k5w1.warmUp).not.toBe(msW1.warmUp);
    expect(msW1.warmUp).not.toBe(hsW1.warmUp);
    expect(k5w1.durationMin).toBe(15);
    expect(hsW1.durationMin).toBe(20);
  });

  it('ships 12 multilingual family connection letter templates including RTL Arabic with zero-script printable exports', () => {
    const langs = scope.listLanguages();
    expect(langs).toHaveLength(12);
    expect(langs.map((l) => l.code)).toEqual(['en', 'es', 'fr', 'pt', 'ar', 'so', 'sw', 'ht', 'vi', 'zh', 'ln', 'rw']);

    const arHtml = scope.buildFamilyLetterHtml(7, '6-8', 'ar', { schoolName: 'Lincoln Middle <Test>' });
    expect(arHtml).toContain("script-src 'none'");
    expect(arHtml).toContain("connect-src 'none'");
    expect(arHtml).not.toMatch(/<script\b/i);
    expect(arHtml).toContain('dir="rtl"');
    expect(arHtml).toContain('lang="ar"');
    expect(arHtml).toContain('lang="en"');
    expect(arHtml).toContain('bilingual-grid');
    expect(arHtml).toContain('Lincoln Middle &lt;Test&gt;');
    expect(arHtml).not.toContain('Lincoln Middle <Test>');

    const soHtml = scope.buildFamilyLetterHtml(14, 'K-5', 'so');
    expect(soHtml).toContain('Warqadda Todobaadlaha ee Xiriirka Qoyska');
    expect(soHtml).toContain("script-src 'none'");

    const enHtml = scope.buildFamilyLetterHtml(21, '9-12', 'en');
    expect(enHtml).not.toContain('<div class="bilingual-grid">');
    expect(enHtml).toContain('Weekly Family Connection Letter');

    const scriptHtml = scope.buildScriptedLessonGuideHtml(28, '6-8', { schoolName: 'King Middle' });
    expect(scriptHtml).toContain("script-src 'none'");
    expect(scriptHtml).toContain("connect-src 'none'");
    expect(scriptHtml).not.toMatch(/<script\b/i);
    expect(scriptHtml).toContain('Week 28 of 30');
    expect(scriptHtml).toContain('Privacy &amp; Non-Scored Practice Guardrail');

    const pacingHtml = scope.buildFullYearScopeTableHtml('9-12');
    expect(pacingHtml).toContain("script-src 'none'");
    expect(pacingHtml).toContain('W30');
    expect(pacingHtml).toContain('Grades 9-12');
  });

  it('mounts the 30-Week Advisory fold inside Teacher tools in SEL Hub and hides it in Student view', async () => {
    const modulesDir = path.resolve(ROOT, 'desktop/web-app/node_modules');
    const React = require(path.join(modulesDir, 'react'));
    const ReactDOMClient = require(path.join(modulesDir, 'react-dom/client'));
    const { act } = React;
    global.IS_REACT_ACT_ENVIRONMENT = true;
    window.React = global.React = React;
    const Icon = () => React.createElement('span', { 'aria-hidden': 'true' });
    window.AlloIcons = new Proxy({}, { get: () => Icon });
    window.matchMedia = window.matchMedia || (() => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }));
    window.AlloToggleTheme = () => {};
    window.__alloflowSelSnapshots = [];
    window.__alloflowStudentArtifacts = [];
    window.AlloSelScopeSequence30Wk = scope;
    delete window.AlloModules;
    window.AlloModules = {};
    new Function(fs.readFileSync(path.join(ROOT, 'sel_hub/sel_hub_module.js'), 'utf8'))(); // eslint-disable-line no-new-func
    const Hub = window.AlloModules.SelHub;

    const mountHub = async (isTeacherMode) => {
      const host = document.createElement('div');
      document.body.appendChild(host);
      const root = ReactDOMClient.createRoot(host);
      await act(async () => {
        root.render(React.createElement(Hub, {
          showSelHub: true, setShowSelHub() {}, selHubTab: 'explore', setSelHubTab() {},
          selHubTool: null, setSelHubTool() {}, addToast() {}, gradeLevel: '7th Grade',
          callGemini: null, callTTS: null, callImagen: null, callGeminiVision: null, onSafetyFlag() {},
          studentCodename: 'test', selectedVoice: null, activeSessionCode: null, t: () => undefined,
          ArrowLeft: Icon, X: Icon, Sparkles: Icon, Heart: Icon, GripVertical: Icon, onExportRequested() {},
          isTeacherMode,
        }));
      });
      return { host, root };
    };

    const teacher = await mountHub(true);
    expect(teacher.host.querySelector('[data-sel-scope-30wk="true"]')).not.toBeNull();
    const toggleBtn = teacher.host.querySelector('[data-sel-scope-toggle="true"]');
    expect(toggleBtn.getAttribute('aria-expanded')).toBe('false');
    await act(async () => { toggleBtn.click(); });
    expect(toggleBtn.getAttribute('aria-expanded')).toBe('true');
    expect(teacher.host.querySelector('#sel-hub-scope-band')).not.toBeNull();
    expect(teacher.host.querySelector('#sel-hub-scope-lang').querySelectorAll('option')).toHaveLength(12);
    expect(teacher.host.querySelector('#sel-hub-scope-week').querySelectorAll('option')).toHaveLength(30);
    await act(async () => { toggleBtn.click(); });
    expect(teacher.host.querySelector('#sel-hub-scope-week')).toBeNull();
    delete window.AlloSelScopeSequence30Wk;
    let requests = 0;
    window.__alloLazyAdvisory = () => { requests++; };
    await act(async () => { toggleBtn.click(); });
    expect(requests).toBe(1);
    expect(teacher.host.querySelector('#sel-hub-scope-week')).toBeNull();
    window.AlloSelScopeSequence30Wk = scope;
    window.dispatchEvent(new window.Event('alloflow:advisory-ready'));
    expect(teacher.host.querySelectorAll('#sel-hub-scope-week option')).toHaveLength(30);
    delete window.__alloLazyAdvisory;
    await act(async () => { teacher.root.unmount(); });
    teacher.host.remove();

    const student = await mountHub(false);
    expect(student.host.querySelector('[data-sel-scope-30wk="true"]')).toBeNull();
    await act(async () => { student.root.unmount(); });
    student.host.remove();
  });

  it('keeps root and desktop/web-app/public mirrors synchronized for all SEL scope deliverables', () => {
    for (const file of ['packets_sel_scope_sequence.js', 'packets-sel.html', 'packets-sel.js', 'sel_hub/sel_hub_module.js']) {
      const a = fs.readFileSync(path.join(ROOT, file), 'utf8');
      const b = fs.readFileSync(path.join(ROOT, 'desktop/web-app/public', file), 'utf8');
      expect(b, file).toBe(a);
    }
  });
});
