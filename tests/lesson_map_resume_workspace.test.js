import { describe, expect, it, vi } from 'vitest';
import fs from 'node:fs';

// A teacher who worked in the Lesson Map was stamped as workspace "full" (the stamp
// looked at guidedMode only). The next visit then offered "Continue last workspace:
// Teacher - Full Platform", described the Teacher door as the full workspace, and
// Continue opened the full workspace. Seen in the deployed app on 2026-12-07.

const host = fs.readFileSync('AlloFlowANTI.txt', 'utf8').replace(/\r\n/g, '\n');
const launchPad = fs.readFileSync('view_launch_pad_source.jsx', 'utf8').replace(/\r\n/g, '\n');

function slice(source, start, end) {
  const from = source.indexOf(start);
  const to = source.indexOf(end, from + start.length);
  if (from < 0 || to <= from) throw new Error(`Missing anchors: ${start} -> ${end}`);
  return source.slice(from, to);
}

const STAMP_START = '  useEffect(() => {\n      if (!hasSelectedMode || !hasSelectedRole || isGateOpen || !isTeacherMode) return undefined;';
const stampEffect = slice(host, STAMP_START, '  const handleStudentEntryConfirm =');

function runStamp(flags) {
  const storage = new Map();
  const ctx = {
    hasSelectedMode: true, hasSelectedRole: true, isGateOpen: false, isTeacherMode: true,
    isParentMode: false, isIndependentMode: false, isSpecialistMode: false,
    guidedMode: false, lessonMapMode: false,
    ...flags,
    localStorage: { setItem: (key, value) => storage.set(key, String(value)) },
    useEffect: effect => { effect(); },
    setInterval: vi.fn(() => 1), clearInterval: vi.fn(),
    Date: { now: () => 1000 }, JSON,
  };
  new Function(...Object.keys(ctx), stampEffect)(...Object.values(ctx));
  const resume = storage.has('alloflow_session_resume') ? JSON.parse(storage.get('alloflow_session_resume')) : null;
  return { resume, preference: storage.get('alloflow_teacher_workspace') };
}

describe('resume stamp records where the teacher actually worked', () => {
  it.each([
    ['the Lesson Map', { lessonMapMode: true }, 'guided'],
    ['Guided Mode', { guidedMode: true }, 'guided'],
    ['the full workspace', {}, 'full'],
  ])('stamps a teacher in %s', (_, flags, workspace) => {
    const { resume, preference } = runStamp(flags);
    expect(resume).toMatchObject({ role: 'teacher', workspace });
    expect(preference).toBe(workspace);
  });
  it.each([
    ['Family', { isParentMode: true }, 'parent'],
    ['self-study', { isIndependentMode: true }, 'independent'],
    ['Specialist', { isSpecialistMode: true }, 'specialist'],
  ])('keeps %s without a teacher workspace even inside the Lesson Map', (_, flags, role) => {
    const { resume, preference } = runStamp({ ...flags, lessonMapMode: true });
    expect(resume).toEqual({ role, workspace: null, at: 1000 });
    expect(preference).toBeUndefined();
  });
  it('re-stamps when the Lesson Map is switched on or off', () => {
    expect(stampEffect).toMatch(/\}, \[[^\]]*\bguidedMode\b[^\]]*\blessonMapMode\b[^\]]*\]\);/);
  });
  it('declares the Lesson Map state before the effect that lists it as a dependency', () => {
    // A dependency array is read during render, so a later `const` would throw on every render.
    const declared = host.indexOf('const [lessonMapMode, setLessonMapMode] = useState(false);');
    expect(declared).toBeGreaterThan(-1);
    expect(host.indexOf('const [lessonMapMode, setLessonMapMode]', declared + 1)).toBe(-1);
    expect(declared).toBeLessThan(host.indexOf(STAMP_START));
  });
});

const labelSource = slice(launchPad, '  var resumeOpensLessonMap = true;', '  var switchHint =');

function resumeLabel(workspace, lessonMapPref, { storageThrows = false } = {}) {
  const ctx = {
    resumeRoleLabel: 'Teacher', resumeWorkspace: { role: 'teacher', workspace },
    guidedTitle: 'Guided Mode', fullTitle: 'Full Platform',
    copy: (key, fallback) => (key === 'lesson_map.title' ? 'Lesson Map' : fallback),
    localStorage: { getItem: key => {
      if (storageThrows) throw new Error('storage blocked');
      return key === 'alloflow_lesson_map_mode' ? lessonMapPref : null;
    } },
  };
  return new Function(...Object.keys(ctx), labelSource + '\nreturn resumeLabel;')(...Object.values(ctx));
}

describe('a first visit to the teacher guide', () => {
  const init = slice(host, '  const [newMapTeacher]', '  const [lessonMapMode');
  const visit = new Function('useState', 'launchResume', '_guidedSaved', 'localStorage', init + '\nreturn newMapTeacher;');
  const useState = load => [load()];
  it.each([
    [null, null, false, true],
    ['full', null, false, false],
    ['guided', null, false, false],
    [null, 'teacher', false, false],
    [null, 'parent', false, true],
    [null, null, true, false],
  ])('checks the prior workspace %s, resume role %s and saved plan %s before stamping', (workspace, role, plan, expected) => {
    const storage = { getItem: key => key === 'alloflow_teacher_workspace' ? workspace : null };
    expect(visit(useState, role ? { role } : null, plan, storage)).toBe(expected);
    expect(host.indexOf(init)).toBeLessThan(host.indexOf(STAMP_START));
  });
  it('can offer the guide in an embedded tab where storage is unavailable', () => {
    expect(visit(useState, null, null, { getItem() { throw new Error('blocked'); } })).toBe(true);
  });
});

describe('Launch Pad names the workspace that Continue will open', () => {
  // Same rule as the host's executeRoleSelect: the guided door opens the Lesson Map unless it was switched off.
  it.each([
    ['guided', 'on', 'Teacher - Lesson Map'],
    ['guided', null, 'Teacher - Lesson Map'],
    ['guided', 'off', 'Teacher - Guided Mode'],
    ['full', 'on', 'Teacher - Full Platform'],
    ['full', 'off', 'Teacher - Full Platform'],
  ])('workspace %s with Lesson Map preference %s reads "%s"', (workspace, pref, expected) => {
    expect(resumeLabel(workspace, pref)).toBe(expected);
  });
  it('matches the host rule it mirrors', () => {
    expect(host).toContain("const shouldStartInLessonMap = (role === 'teacher' && workspace !== 'full' && storedLessonMapPref !== 'off')");
  });
  it('still builds a label when storage is blocked', () => {
    expect(resumeLabel('guided', null, { storageThrows: true })).toBe('Teacher - Lesson Map');
  });
});
