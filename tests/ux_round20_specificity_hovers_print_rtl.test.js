import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

describe('Round 20: studio CSS specificity traps (:where), no-op hover & close-button fixes, Sentence Frames print chrome & RTL', () => {
  it('wraps base button min-size floors in :where(...) across all 5 studios so Tailwind 44px utilities are never overridden', () => {
    const da = read('dynamic_assessment_module.js');
    expect(da).toContain(':where(.da-root button) { min-height: 24px; min-width: 24px; }');
    expect(da).not.toContain('".da-root button { min-height: 24px; min-width: 24px; }"');

    for (const file of ['story_forge_source.jsx', 'story_forge_module.js']) {
      const sf = read(file);
      expect(sf).toContain(':where(.sf-modal-root button){min-width:24px;min-height:24px}');
    }

    const ssStage = read('story_stage_module.js');
    expect(ssStage).toContain(':where(.litlab-dialog button,.litlab-dialog input,.litlab-dialog select,.litlab-dialog textarea){min-height:24px}');
    expect(ssStage).toContain(':where(.litlab-dialog button){min-width:24px}');
    expect(ssStage).toContain(':where(.litlab-dialog button,.litlab-dialog select,.litlab-dialog input){min-height:40px}');

    const sym = read('symbol_studio_module.js');
    expect(sym).toContain(':where(.ss-modal-root button,.ss-modal-root select,.ss-modal-root input:not([type=checkbox]):not([type=radio])){min-height:32px}');
    expect(sym).toContain(':where(.ss-modal-root button){min-width:32px}');

    const vs = read('video_studio_module.js');
    expect(vs).toContain(':where(.vs-root button) { min-width: 24px; min-height: 24px; }');
  });

  it('eliminates broken no-op hover:text-slate-600 states and upgrades close/skip buttons across 6 core modules', () => {
    for (const file of [
      'behavior_lens_module.js',
      'reading_library_module.js',
      'story_forge_source.jsx',
      'student_analytics_module.js',
      'word_sounds_module.js',
    ]) {
      const src = read(file);
      expect(src, `${file} should have zero text-slate-600 hover:text-slate-600`).not.toMatch(/\btext-slate-600\b[^"'`]*\bhover:text-slate-600\b/);
    }

    const bl = read('behavior_lens_module.js');
    expect(bl).toContain("className: 'no-print print:hidden flex items-center justify-between'");
    expect(bl).toContain('absolute end-1 top-1/2 -translate-y-1/2 min-w-11 min-h-11 inline-flex items-center justify-center');

    const rl = read('reading_library_module.js');
    expect(rl).toContain("className: 'no-print print:hidden absolute inset-0 z-30 bg-black/30 flex items-center justify-center p-4 rounded-2xl'");
    expect(rl).toContain("className: 'min-w-11 min-h-11 inline-flex items-center justify-center rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600'");

    const sa = read('student_analytics_module.js');
    expect(sa).toContain('min-h-11 text-sm text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 font-bold px-4 py-2');
  });

  it('adds no-print print:hidden and logical RTL spacing to Sentence Frames goal panel and remaining core views', () => {
    for (const file of ['view_sentence_frames_source.jsx', 'view_sentence_frames_module.js']) {
      const sfv = read(file);
      expect(sfv).toContain('no-print print:hidden bg-rose-50 p-4 rounded-lg border border-rose-100 mb-6');
      expect(sfv).toContain('flex flex-wrap items-center gap-3 ms-auto');
    }

    for (const file of ['view_global_level_up_source.jsx', 'view_global_level_up_module.js']) {
      expect(read(file)).toContain('absolute -top-2 -end-2 bg-indigo-900');
    }

    for (const file of ['view_quiz_source.jsx', 'view_quiz_module.js']) {
      expect(read(file)).toContain('absolute -top-2 -end-2 min-w-6 min-h-6');
    }

    for (const file of ['view_renderers_source.jsx', 'view_renderers_module.js']) {
      const vr = read(file);
      expect(vr).toContain('no-print print:hidden absolute -top-1 -end-1 min-w-6 min-h-6');
      expect(vr).toContain('no-print print:hidden absolute bottom-4 start-4 bg-white/80');
    }
  });
});
