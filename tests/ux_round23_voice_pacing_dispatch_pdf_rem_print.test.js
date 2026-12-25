// Round 23 regression & runtime verification tests:
// 1. Hands-free Voice Access & Command Palette dispatch for Word Sounds live pacing / Present Mode
//    and Live Polling presenter controls (bilingual aliases, teacher-only gating, direct-act intent,
//    DOM button dispatch, boundary/disabled narration).
// 2. Word Sounds Present Mode Home/End clicker keys, deterministic data-present-prev/next hooks,
//    and print-hidden presenter chrome bars.
// 3. PDF Remediation Audit workspace rem-scaled typography (zero px-locked font-size rules)
//    and @media print overlay hiding in CSS + modular source + compiled bundle.
import { describe, it, expect, beforeAll, afterAll, afterEach, vi } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { loadAlloModule } from './setup.js';

const ROOT = process.cwd();
const readRoot = (rel) => fs.readFileSync(path.resolve(ROOT, rel), 'utf8');

let AC;
beforeAll(() => {
  const noop = () => {};
  vi.stubGlobal('React', {
    createElement: noop,
    useState: () => [undefined, noop],
    useEffect: noop,
    useRef: () => ({ current: null }),
    useMemo: noop,
    useCallback: (f) => f,
  });
  loadAlloModule('allo_commands_module.js');
  AC = window.AlloModules.AlloCommands;
  if (!AC) throw new Error('AlloCommands failed to register');
});

afterEach(() => {
  document.body.innerHTML = '';
});

afterAll(() => {
  vi.unstubAllGlobals();
});

const ROUND23_CMD_IDS = [
  'ws_pace_next',
  'ws_pace_prev',
  'ws_pace_reveal',
  'ws_pace_toggle',
  'ws_pace_release',
  'live_poll_toggle_projector',
  'live_poll_toggle_lock',
  'live_poll_share_results',
];

describe('Round 23: Hands-free Voice Access classroom pacing & presenter commands', () => {
  it('hides all 8 classroom commands when presenter/polling controls are not mounted', () => {
    const teacherIds = AC.buildAlloCommands({ isTeacherMode: true }).map((c) => c.id);
    for (const id of ROUND23_CMD_IDS) {
      expect(teacherIds).not.toContain(id);
    }
  });

  it('strictly restricts all 8 classroom commands to teacher role even when DOM controls exist', () => {
    document.body.innerHTML = `
      <div data-ws-presenter="true">
        <button data-present-prev="true">Prev</button>
        <button data-present-next="true">Next</button>
        <button data-present-reveal="true">Reveal</button>
        <button data-present-live-pace-toggle="true" aria-pressed="true">Pacing</button>
      </div>
      <div data-live-command-center="">
        <input type="checkbox" aria-keyshortcuts="Alt+P" />
        <button aria-keyshortcuts="Alt+L" aria-pressed="false">Pause</button>
        <button aria-keyshortcuts="Alt+R">Share</button>
      </div>
    `;
    const teacherCmds = AC.buildAlloCommands({ isTeacherMode: true });
    const teacherIds = teacherCmds.map((c) => c.id);
    for (const id of ROUND23_CMD_IDS) {
      expect(teacherIds).toContain(id);
      const cmd = teacherCmds.find((c) => c.id === id);
      expect(AC.classifyCommandIntent(cmd, { parseConfidence: 0.85 })).toBe('act');
    }

    for (const studentCtx of [{ isTeacherMode: false }, { isStudentLinkMode: true, isTeacherMode: false }]) {
      const studentIds = AC.buildAlloCommands(studentCtx).map((c) => c.id);
      for (const id of ROUND23_CMD_IDS) {
        expect(studentIds).not.toContain(id);
      }
    }
  });

  it('dispatches spoken English and Spanish phrases to Word Sounds Present Mode buttons', async () => {
    const clicks = { prev: 0, next: 0, reveal: 0, pace: 0 };
    document.body.innerHTML = `
      <div data-ws-presenter="true">
        <button id="prev" data-present-prev="true">Prev</button>
        <button id="next" data-present-next="true">Next</button>
        <button id="reveal" data-present-reveal="true">Reveal</button>
        <button id="pace" data-present-live-pace-toggle="true" aria-pressed="false">Pace</button>
      </div>
    `;
    document.getElementById('prev').addEventListener('click', () => { clicks.prev++; });
    document.getElementById('next').addEventListener('click', () => { clicks.next++; });
    document.getElementById('reveal').addEventListener('click', () => { clicks.reveal++; });
    const paceBtn = document.getElementById('pace');
    paceBtn.addEventListener('click', () => {
      clicks.pace++;
      const pressed = paceBtn.getAttribute('aria-pressed') === 'true';
      paceBtn.setAttribute('aria-pressed', pressed ? 'false' : 'true');
    });

    const ctx = { isTeacherMode: true };
    const rNext = await AC.routeUtterance(ctx, 'next word', { allowAi: false });
    expect(rNext).toMatchObject({ handled: true, commandId: 'ws_pace_next' });
    expect(clicks.next).toBe(1);

    const rNextEs = await AC.routeUtterance(ctx, 'siguiente palabra', { allowAi: false });
    expect(rNextEs).toMatchObject({ handled: true, commandId: 'ws_pace_next' });
    expect(clicks.next).toBe(2);

    const rPrev = await AC.routeUtterance(ctx, 'previous word', { allowAi: false });
    expect(rPrev).toMatchObject({ handled: true, commandId: 'ws_pace_prev' });
    expect(clicks.prev).toBe(1);

    const rRev = await AC.routeUtterance(ctx, 'reveal answer', { allowAi: false });
    expect(rRev).toMatchObject({ handled: true, commandId: 'ws_pace_reveal' });
    expect(clicks.reveal).toBe(1);

    const rRevEs = await AC.routeUtterance(ctx, 'mostrar respuesta', { allowAi: false });
    expect(rRevEs).toMatchObject({ handled: true, commandId: 'ws_pace_reveal' });
    expect(clicks.reveal).toBe(2);

    // Release pacing is hidden while live pacing is off
    expect(AC.buildAlloCommands(ctx).map((c) => c.id)).not.toContain('ws_pace_release');

    // Toggle live pacing ON
    const rPaceOn = await AC.routeUtterance(ctx, 'pace class', { allowAi: false });
    expect(rPaceOn).toMatchObject({ handled: true, commandId: 'ws_pace_toggle' });
    expect(paceBtn.getAttribute('aria-pressed')).toBe('true');
    expect(rPaceOn.narration).toMatch(/on/i);

    // Now release pacing is available and turns live pacing OFF
    const rRelease = await AC.routeUtterance(ctx, 'release pacing', { allowAi: false });
    expect(rRelease).toMatchObject({ handled: true, commandId: 'ws_pace_release' });
    expect(paceBtn.getAttribute('aria-pressed')).toBe('false');
    expect(clicks.pace).toBe(2);

    // Boundary check: aria-disabled next button narrates without firing click
    document.getElementById('next').setAttribute('aria-disabled', 'true');
    const rEnd = await AC.routeUtterance(ctx, 'next word', { allowAi: false });
    expect(rEnd).toMatchObject({ handled: true, commandId: 'ws_pace_next' });
    expect(rEnd.narration).toMatch(/last word/i);
    expect(clicks.next).toBe(2);
  });

  it('dispatches spoken commands to Word Sounds Live Pacing Bar and Live Polling controls', async () => {
    const clicks = { wsStop: 0, wsNext: 0, lpProj: 0, lpLock: 0, lpShare: 0 };
    document.body.innerHTML = `
      <div data-ws-live-pace-bar="true">
        <button id="ws-next" data-ws-live-pace-next="true">Next</button>
        <button id="ws-stop" data-ws-live-pace-stop="true">Release</button>
      </div>
      <div data-live-command-center="">
        <input id="lp-proj" type="checkbox" aria-keyshortcuts="Alt+P" />
        <button id="lp-lock" aria-keyshortcuts="Alt+L" aria-pressed="false">Pause</button>
        <button id="lp-share" aria-keyshortcuts="Alt+R" disabled>Share</button>
      </div>
    `;
    document.getElementById('ws-next').addEventListener('click', () => { clicks.wsNext++; });
    document.getElementById('ws-stop').addEventListener('click', () => { clicks.wsStop++; });
    const proj = document.getElementById('lp-proj');
    proj.addEventListener('click', () => { clicks.lpProj++; });
    const lock = document.getElementById('lp-lock');
    lock.addEventListener('click', () => {
      clicks.lpLock++;
      lock.setAttribute('aria-pressed', lock.getAttribute('aria-pressed') === 'true' ? 'false' : 'true');
    });
    const share = document.getElementById('lp-share');
    share.addEventListener('click', () => { clicks.lpShare++; });

    const ctx = { isTeacherMode: true };
    expect((await AC.routeUtterance(ctx, 'advance word', { allowAi: false })).commandId).toBe('ws_pace_next');
    expect(clicks.wsNext).toBe(1);

    expect((await AC.routeUtterance(ctx, 'stop pacing', { allowAi: false })).commandId).toBe('ws_pace_release');
    expect(clicks.wsStop).toBe(1);

    const rProj = await AC.routeUtterance(ctx, 'project anonymous view', { allowAi: false });
    expect(rProj).toMatchObject({ handled: true, commandId: 'live_poll_toggle_projector' });
    expect(rProj.narration).toMatch(/on/i);
    expect(clicks.lpProj).toBe(1);

    const rLock = await AC.routeUtterance(ctx, 'pause poll', { allowAi: false });
    expect(rLock).toMatchObject({ handled: true, commandId: 'live_poll_toggle_lock' });
    expect(rLock.narration).toMatch(/paused/i);
    expect(clicks.lpLock).toBe(1);

    const rLockEs = await AC.routeUtterance(ctx, 'pausar encuesta', { allowAi: false });
    expect(rLockEs).toMatchObject({ handled: true, commandId: 'live_poll_toggle_lock' });
    expect(rLockEs.narration).toMatch(/resumed/i);
    expect(clicks.lpLock).toBe(2);

    // Disabled share button speaks friendly message instead of failing
    const rShareDisabled = await AC.routeUtterance(ctx, 'share poll results', { allowAi: false });
    expect(rShareDisabled).toMatchObject({ handled: true, commandId: 'live_poll_share_results' });
    expect(rShareDisabled.narration).toMatch(/ready to share/i);
    expect(clicks.lpShare).toBe(0);

    // Enabled share button triggers click
    share.disabled = false;
    const rShareEnabled = await AC.routeUtterance(ctx, 'compartir resultados', { allowAi: false });
    expect(rShareEnabled).toMatchObject({ handled: true, commandId: 'live_poll_share_results' });
    expect(rShareEnabled.narration).toMatch(/shared/i);
    expect(clicks.lpShare).toBe(1);
  });
});

describe('Round 23: Word Sounds Present Mode Home/End clicker parity & deterministic hooks', () => {
  const wsSrc = readRoot('word_sounds_module.js');

  it('maps Home and End keys in wsPresentKeyAction and wires first/last jump handlers', () => {
    const start = wsSrc.indexOf('const wsPresentKeyAction = (event) => {');
    const end = wsSrc.indexOf('const wsPresentReshuffle =', start);
    expect(start).toBeGreaterThan(0);
    expect(end).toBeGreaterThan(start);
    const fn = new Function(wsSrc.slice(start, end) + '\nreturn wsPresentKeyAction;')();

    expect(fn({ key: 'Home' })).toBe('first');
    expect(fn({ key: 'End' })).toBe('last');
    expect(fn({ key: 'Home', altKey: true })).toBeNull();
    expect(fn({ key: 'End', ctrlKey: true })).toBeNull();
    expect(fn({ key: 'PageDown' })).toBe('next');
    expect(fn({ key: 'PageUp' })).toBe('prev');

    expect(wsSrc).toContain('first: () => jumpTo(0), last: () => jumpTo(items.length - 1)');
  });

  it('exposes data-present-prev/next hooks and hides presenter chrome bars on print', () => {
    expect(wsSrc).toContain('"data-present-prev": "true"');
    expect(wsSrc).toContain('"data-present-next": "true"');
    expect(wsSrc).toContain('ws-p-bar no-print print:hidden flex flex-wrap items-center justify-between');
    expect(wsSrc).toContain('ws-p-bar no-print print:hidden flex flex-wrap items-center justify-center');
  });
});

describe('Round 23: PDF Remediation Audit rem-scaling & print hygiene', () => {
  const css = readRoot('remediation_workspace.css');
  const coreSrc = readRoot('remediation_modules/view/05_pdf_audit_view_core.jsx');
  const compiled = readRoot('view_pdf_audit_module.js');

  it('eliminates all pixel-locked font-size rules from remediation_workspace.css', () => {
    const pxFontMatches = css.match(/font-size\s*:\s*\d+(?:\.\d+)?px\b/gi) || [];
    expect(pxFontMatches).toEqual([]);
    expect(css).toContain('font-size:0.75rem');
    expect(css).toContain('font-size:0.8125rem');
    expect(css).toContain('font-size:0.875rem');
    expect(css).toContain('font-size:1.25rem');
  });

  it('hides the PDF Audit workspace overlay and diagnostics drawer on @media print', () => {
    expect(css).toMatch(/@media\s+print\s*\{[\s\S]*?\.allo-docsuite\.pdf-workspace,\s*\[data-pdf-diag-drawer\]\s*\{\s*display\s*:\s*none\s*!important;/);
    expect(coreSrc).toContain('className="allo-docsuite pdf-workspace no-print print:hidden fixed inset-0 z-[200]');
    expect(compiled).toContain('allo-docsuite pdf-workspace no-print print:hidden fixed inset-0 z-[200]');
  });
});
