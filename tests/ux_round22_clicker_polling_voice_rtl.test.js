import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

describe('Round 22: Teaching Script clicker shortcuts, Live Polling presenter hotkeys & print hygiene, Voice Commands high-contrast/Escape, and 100% RTL symmetry', () => {
  it('supports wireless presenter clicker keys (PageDown/PageUp/Home/End), SR step announcements, and print hygiene in Teaching Script', () => {
    for (const file of ['view_lesson_teaching_script_source.jsx', 'view_lesson_teaching_script_module.js']) {
      const src = read(file);
      expect(src).toContain('ArrowLeft ArrowRight PageDown PageUp Home End Space');
      expect(src).toContain('Alt+ArrowLeft Alt+ArrowRight Alt+PageDown Alt+PageUp Alt+Home Alt+End');
      expect(src).toContain("event.key === 'PageDown'");
      expect(src).toContain("event.key === 'PageUp'");
      expect(src).toContain("event.key === 'Home'");
      expect(src).toContain("event.key === 'End'");
      expect(src).toContain('window.alloAnnounce');
      expect(src).toContain('no-print print:hidden flex flex-wrap gap-2');
    }
  });

  it('adds @media print overlay hiding and Alt+P / Alt+L / Alt+R presenter shortcuts to Live Polling HostPanel', () => {
    const lp = read('live_polling_module.js');
    expect(lp).toContain('@media print{[data-live-polling-root],[data-live-command-center]{display:none !important;}}');
    expect(lp).toContain("'data-live-polling-shortcuts': 'Alt+P Alt+L Alt+R'");
    expect(lp).toContain("'aria-keyshortcuts': 'Alt+P'");
    expect(lp).toContain("'aria-keyshortcuts': 'Alt+L'");
    expect(lp).toContain("'aria-keyshortcuts': 'Alt+R'");
    expect(lp).toContain('hostPresenterShortcutsRef');
  });

  it('hardens Voice Commands modal/dock with High Contrast, forced-colors, print hiding, Escape-to-close, focus restore, and word-sounds pacing hints', () => {
    for (const file of ['view_voice_commands_source.jsx', 'view_voice_commands_module.js']) {
      const src = read(file);
      expect(src).toContain('allo-voice-commands-a11y-css');
      expect(src).toContain('theme-contrast');
      expect(src).toContain('forced-colors: active');
      expect(src).toContain('word-sounds');
      expect(src).toContain('Reveal answer');
      expect(src).toContain('Escape');
    }
  });

  it('achieves 100% logical RTL alignment in Reading Library and final everyday core views, plus Timeline print hygiene', () => {
    const rl = read('reading_library_module.js');
    // Ignore code comment mentioning text-left
    const rlCode = rl.replace(/\/\/[^\n]*/g, '');
    expect(rlCode).not.toMatch(/\btext-(left|right)\b/);
    expect(rlCode).not.toMatch(/\b(pr-0\.5|pr-1|mr-0\.5)\b/);
    expect(rl).toContain("className: 'text-xs font-semibold text-slate-600 me-0.5'");

    for (const file of ['view_timeline_source.jsx', 'view_timeline_module.js']) {
      const tl = read(file);
      expect(tl).toContain('no-print print:hidden bg-indigo-50 p-4 rounded-lg');
      expect(tl).toContain('no-print print:hidden flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-300');
      expect(tl).not.toContain('text-indigo-600 font-bold text-xs hover:bg-indigo-50 hover:text-indigo-600');
    }

    for (const file of ['view_lesson_plan_source.jsx', 'view_lesson_plan_module.js']) {
      const lp = read(file);
      expect(lp).toContain('text-start text-xs font-semibold text-amber-900');
      expect(lp).toContain('pe-0 sm:pe-2 pb-10');
      expect(lp).not.toContain('pr-0 sm:pr-2 pb-10');
    }

    for (const file of ['view_faq_source.jsx', 'view_faq_module.js']) {
      expect(read(file)).not.toMatch(/\bborder-l-4\b/);
      expect(read(file)).toContain('border-s-4 border-cyan-400');
    }

    for (const file of ['view_concept_sort_source.jsx', 'view_concept_sort_module.js']) {
      expect(read(file)).not.toContain('pl-1 pr-1');
    }

    for (const file of ['view_simplified_source.jsx', 'view_simplified_module.js']) {
      expect(read(file)).not.toMatch(/\bborder-l-4\b/);
      expect(read(file)).toContain('border-s-4 border-orange-400 shadow-sm rounded-e-lg');
    }
  });
});
