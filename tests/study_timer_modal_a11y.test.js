import { describe, expect, it } from 'vitest';
import fs from 'node:fs';

const source = fs.readFileSync('view_study_timer_modal_source.jsx', 'utf8');

describe('Study Timer modal accessibility', () => {
  it('uses one named modal dialog with a presentation-only backdrop', () => {
    expect(source).toContain('role="presentation"');
    expect(source.match(/role="dialog"/g)).toHaveLength(1);
    expect(source).toContain('aria-labelledby="study-timer-title"');
    expect(source).toContain('id="study-timer-title"');
  });

  it('manages initial focus, containment, Escape, and focus return', () => {
    expect(source).toContain('ref={dialogRef}');
    expect(source).toContain('(getFocusable()[0] || dialog).focus()');
    expect(source).toContain("if (event.key === 'Escape')");
    expect(source).toContain("if (event.key !== 'Tab') return");
    // The focus-return line gained guards (still on top, opener still in the page).
    // Its behaviour is exercised in tests/modal_focus_return_under_host_trap.test.js.
    expect(source).toContain("previousFocus.isConnected && typeof previousFocus.focus === 'function') previousFocus.focus()");
  });

  it('exposes remaining time and completion progress programmatically', () => {
    expect(source).toContain('role="timer"');
    expect(source).toContain('aria-live="off"');
    expect(source).toContain('role="progressbar"');
    expect(source).toContain('aria-valuenow={completionPercent}');
    expect(source).toContain("const completionLabel = `${completionPercent}% · ${t('common.progress')}`");
    expect(source).toContain('aria-valuetext={completionLabel}');
    expect(source).toContain('role="status" aria-live="polite" aria-atomic="true"');
    expect(source).toContain('{timerStatus}');
    expect(source).not.toContain('% complete');
  });

  it('associates the task label and exposes control state accurately', () => {
    expect(source).toContain('htmlFor="study-timer-task"');
    expect(source).toContain('id="study-timer-task"');
    expect(source).toContain('aria-pressed={studyDuration === min * 60 && !customTimerMinutes}');
    expect(source).toContain("const resumeLabel = timerTx('timer.resume', 'Resume')");
    expect(source).toContain("const actionLabel = isStudyTimerRunning ? t('timer.pause') : paused ? resumeLabel : t('timer.start')");
    expect(source).toContain('aria-label={actionLabel}');
    expect(source).toMatch(/\{actionLabel\}\s*<\/button>/);
    expect(source).not.toContain("aria-label={t('common.pause')}");
  });

  it('respects reduced-motion preferences', () => {
    expect(source).toContain('motion-reduce:animate-none');
    expect(source).toContain('motion-reduce:transition-none');
    expect(source).toContain('motion-reduce:transform-none');
    expect(source).toContain('motion-reduce:hidden');
  });

  it('synchronizes the deployable module', () => {
    expect(fs.readFileSync('desktop/web-app/public/view_study_timer_modal_module.js', 'utf8')).toBe(fs.readFileSync('view_study_timer_modal_module.js', 'utf8'));
  });
});
