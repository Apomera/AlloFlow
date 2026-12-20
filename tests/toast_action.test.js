// Toasts can carry one action (2026-10-29). First use: the "?" Help Mode notice
// offers "Turn off this shortcut". An action toast stays up 5 s longer so a
// keyboard or switch user can reach the button, and the button must work while
// Help Mode is on, which otherwise turns every click into a help lookup.
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { sliceBetween } from './helpers/anchored_slice.js';

const app = readFileSync(process.env.ANTI_CANDIDATE || 'AlloFlowANTI.txt', 'utf8');
const addToastSrc = sliceBetween(app, "  const addToast = (message, type = 'info', options = null) => {", '  // BEGIN LEARNING_WEB_HOST_BRIDGE', { file: 'AlloFlowANTI.txt' });

// addToast also offers "Open AI settings" on a toast that talks about the AI connection
// (teacher, independent and family roles). It reads the role state, the settings-modal
// setter and the host translator, all declared outside the region. Roles are given at
// their useState defaults (teacher: true, the other two: false); the translator is the
// host's own, run with no language pack and no registered strings (a key then resolves
// to its fallback argument, or undefined).
const hostT = new Function('languagePack', 'UI_STRINGS', 'WORD_SOUNDS_STRINGS', 'const useCallback = fn => fn; '
  + sliceBetween(app, '  const t = useCallback((keyString, paramsOrFallback = {}, maybeParams) => {',
    '  return { t, isTranslating,', { file: 'AlloFlowANTI.txt' })
  + '\nreturn t;')(null, {}, {});

function host() {
  let toasts = [];
  let history = [];
  const scheduled = [];
  const addToast = new Function('setToasts', 'clearToastTimer', 'setToastHistory', 'scheduleToastDismiss',
    'isTeacherMode', 'isIndependentMode', 'isParentMode', 'setShowAIBackendModal', 't',
    addToastSrc + '\nreturn addToast;')(
    (fn) => { toasts = fn(toasts); }, () => {}, (fn) => { history = fn(history); }, (id, ms) => scheduled.push(ms),
    true, false, false, () => {}, hostT);
  return { addToast, get toasts() { return toasts; }, get history() { return history; }, scheduled };
}

describe('toast actions', () => {
  it('announces a role quietly on the map and keeps its timed confirmation in history', () => {
    const h = host();
    const select = new Function('shouldStartInLessonMap', 'options',
      sliceBetween(app, 'const roleFeedback = ', 'setIsSpecialistMode(role ===', { file: 'AlloFlowANTI.txt' })
        + '\nreturn roleFeedback;');
    const feedback = select(true, { fromLaunch: true });
    h.addToast('Family mode', 'success', feedback);
    expect(h.toasts[0].announceOnly).toBe(true);
    expect(h.history[0].message).toBe('Family mode');
    expect(h.scheduled[0]).toBeGreaterThan(0);
    for (const other of [select(false, { fromLaunch: true }), select(true, { fromLaunch: true, resume: true }), select(true, {})]) {
      h.addToast('Mode changed', 'success', other);
      expect(h.toasts.at(-1).announceOnly).toBeFalsy();
    }
  });
  it('always displays actions, warnings and errors even if a caller asks for an announcement only', () => {
    const h = host();
    h.addToast('Undo available', 'success', { announceOnly: true, action: { label: 'Undo', onClick: () => {} } });
    h.addToast('Check the material', 'warning', { announceOnly: true });
    h.addToast('Save failed', 'error', { announceOnly: true });
    expect(h.toasts).toHaveLength(3);
    expect(h.toasts.every(toast => !toast.announceOnly)).toBe(true);
  });
  it('keeps a valid action and gives the toast 5 s more', () => {
    const h = host();
    const onClick = () => {};
    h.addToast('Plain note.', 'info');
    h.addToast('Plain note.', 'info', { action: { label: 'Undo', onClick } });
    expect(h.toasts[0].action).toBe(null);
    expect(h.toasts[1].action).toEqual({ label: 'Undo', onClick });
    expect(h.scheduled[1] - h.scheduled[0]).toBe(5000);
  });
  it('drops an action without a label or a handler, and old two-argument calls still work', () => {
    const h = host();
    h.addToast('A', 'info', { action: { label: '', onClick: () => {} } });
    h.addToast('B', 'info', { action: { label: 'Go' } });
    h.addToast('C');
    expect(h.toasts.map((t) => t.action)).toEqual([null, null, null]);
    expect(h.toasts[2].type).toBe('info');
  });
  it('renders the action as a 44 px button that works in Help Mode and dismisses its toast', () => {
    const button = sliceBetween(app, '{toast.action && (', '{toast.action.label}', { file: 'AlloFlowANTI.txt' });
    expect(button).toContain('data-help-ignore="true"');
    expect(button).toContain('onClick={() => { dismissToast(toast.id); toast.action.onClick(); }}');
    expect(button).toContain('min-h-[44px]');
  });
});
