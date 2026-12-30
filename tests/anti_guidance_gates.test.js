// B1 (partial): evaluates the REAL host expressions from AlloFlowANTI.txt
// (base or lane) instead of grepping for them.
import { sidebarView } from './helpers/workspace_sidebar.js';
import { beforeAll, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { indexOfOrThrow, sliceBetween } from './helpers/anchored_slice.js';
const REPO = process.cwd().replace(/\\/g, '/');

let anti;
beforeAll(() => { anti = readFileSync(REPO + '/AlloFlowANTI.txt', 'utf8').replace(/\r\n/g, '\n'); });

function lineWith(marker) {
  const lines = (marker.startsWith('<UDLGuideButton') ? sidebarView(anti, 'WorkspaceSidebarHeader') : anti).split('\n').filter((l) => l.includes(marker));
  if (lines.length !== 1) throw new Error(marker + ' matched ' + lines.length + ' lines');
  return lines[0];
}
function evalExpr(expr, scope) {
  const names = Object.keys(scope);
  return new Function(...names, 'return (' + expr + ');')(...names.map((n) => scope[n]));
}

// Host state the two gates also read, at the values the host starts with on a plain launch:
// isCommunityCatalogOpen is useState(false); lessonFileHandoffActive is false without an
// opener + #allo_lesson_handoff hash; catalogDeepLinkTab is null without ?catalog= and
// catalogDeepLinkDismissed is useState(false). catalogDeepLinkActive is derived by the
// host's own line from those and from the scope's other deep-link flags.
const launchState = (scope) => {
  const line = lineWith('const catalogDeepLinkActive =');
  const catalogDeepLinkActive = evalExpr(sliceBetween(line, '=', null, { file: 'AlloFlowANTI.txt', label: 'catalogDeepLinkActive' }).slice(1).replace(/;\s*$/, ''),
    { catalogDeepLinkTab: null, catalogDeepLinkDismissed: false, shellDeepLinkTool: scope.shellDeepLinkTool, lessonDeepLinkActive: scope.lessonDeepLinkActive });
  return { isCommunityCatalogOpen: false, ppsLaunchTarget: null, lessonFileHandoffActive: false, catalogDeepLinkActive, ...scope };
};
const lpScope = (over) => launchState({
  isAppReady: true, canvasRecoveryDecisionMade: true, hasSelectedMode: false, runTour: false,
  shellDeepLinkTool: null, lessonDeepLinkActive: false, window: { AlloModules: { LaunchPadView: {} } }, ...over,
});

describe('Launch Pad and the coach tour', () => {
  const lpExpr = () => {
    const line = lineWith('React.createElement(window.AlloModules.LaunchPadView, {');
    return sliceBetween(line, '{', ' && React.createElement(window.AlloModules.LaunchPadView', { file: 'AlloFlowANTI.txt', label: 'LaunchPadView gate' }).slice(1);
  };
  it('still shows the Launch Pad before a choice', () => {
    expect(!!evalExpr(lpExpr(), lpScope({}))).toBe(true);
    expect(!!evalExpr(lpExpr(), lpScope({ isCommunityCatalogOpen: true }))).toBe(false);
    expect(!!evalExpr(lpExpr(), lpScope({ ppsLaunchTarget: {} }))).toBe(false);
  });
  it('steps the Launch Pad aside while the coach-started tour runs, so the tour is visible', () => {
    expect(!!evalExpr(lpExpr(), lpScope({ runTour: true }))).toBe(false);
  });
  it('reveals the concealed workspace while that tour runs, and re-conceals after', () => {
    const line = lineWith('const concealWorkspace =');
    const expr = sliceBetween(line, '=', null, { file: 'AlloFlowANTI.txt', label: 'concealWorkspace' }).slice(1).replace(/;\s*$/, '');
    const scope = launchState({ isAppReady: true, hasSelectedMode: false, shellDeepLinkTool: null, lessonDeepLinkActive: false });
    expect(evalExpr(expr, { ...scope, runTour: false })).toBe(true);
    expect(evalExpr(expr, { ...scope, runTour: true })).toBe(false);
    const at = indexOfOrThrow(anti, line, { file: 'AlloFlowANTI.txt', label: 'concealWorkspace line' });
    const deps = anti.slice(at, indexOfOrThrow(anti, '\n  }, [', { from: at, file: 'AlloFlowANTI.txt', label: 'concealWorkspace deps' }) + 200).match(/\n  \}, \[([^\]]*)\]\);/);
    expect(deps && deps[1].split(',').map((s) => s.trim()).includes('runTour')).toBe(true);
  });
});

describe('Guided Mode is not competed with', () => {
  it('hides the sidebar AI Guide button while Guided Mode runs, and only then', () => {
    const line = lineWith('<UDLGuideButton handleToggleShowUDLGuide=');
    const expr = sliceBetween(line, '{', '<UDLGuideButton', { file: 'AlloFlowANTI.txt', label: 'UDLGuideButton gate' }).slice(1).trim().replace(/&&$/, '').trim();
    expect(!!evalExpr(expr, { isTeacherMode: true, guidedMode: false })).toBe(true);
    expect(!!evalExpr(expr, { isTeacherMode: true, guidedMode: true })).toBe(false);
    expect(!!evalExpr(expr, { isTeacherMode: false, guidedMode: false })).toBe(false);
  });
  it('defers (does not spend) the AlloBot intro while Guided Mode runs', () => {
    const line = lineWith('canPlayIntro={');
    const start = indexOfOrThrow(line, 'canPlayIntro={', { file: 'AlloFlowANTI.txt', label: 'canPlayIntro' }) + 'canPlayIntro={'.length;
    const expr = line.slice(start, line.lastIndexOf('}'));
    // 2026-11-17: also waits for a clear screen and for the first-run Help tip to have had its turn.
    // 2026-12-07: and for the Lesson Map to be closed (lessonMapMode is useState(false)).
    const on = { canPlayBotIntro: true, isBotVisible: true, hasSelectedRole: true, isGateOpen: false, _alloGuideOnScreen: null, _alloHelpTipSettled: true, lessonMapMode: false, showLearningHub: false, showStemLab: false, studentLessonActivity: false };
    expect(!!evalExpr(expr, { ...on, guidedMode: false })).toBe(true);
    expect(!!evalExpr(expr, { ...on, guidedMode: true })).toBe(false);
    for (const active of ['showLearningHub', 'showStemLab', 'studentLessonActivity']) {
      expect(!!evalExpr(expr, { ...on, guidedMode: false, [active]: true })).toBe(false);
    }
  });
  it('lets an AI coach chip open the Learn independently door', () => {
    const line = lineWith("const choices = { full: 'teacher_full'");
    const obj = evalExpr(line.slice(indexOfOrThrow(line, '{', { file: 'AlloFlowANTI.txt', label: 'choices obj' }), line.lastIndexOf('}') + 1), {});
    expect(obj.adult).toBe('adult');
    for (const k of ['teacher', 'full', 'student', 'family', 'specialist', 'guided', 'learning_tools', 'educator']) expect(typeof obj[k], k).toBe('string');
  });
});
