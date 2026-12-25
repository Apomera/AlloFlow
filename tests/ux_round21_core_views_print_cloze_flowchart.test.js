import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

describe('Round 21: Everyday core learning views print hygiene, Cloze static print reflow, Flowchart focus/print, PDF Audit rem-scaling & final unguarded animation zero-out', () => {
  it('hides Teacher Setup in Adapted Text (view_simplified) during print', () => {
    for (const file of ['view_simplified_source.jsx', 'view_simplified_module.js']) {
      expect(read(file)).toMatch(/data-teacher-setup[\s\S]{0,160}no-print print:hidden/);
    }
  });

  it('reflows Cloze Word Bank cleanly in-flow during print while hiding interactive chrome and fixing no-op blue hovers', () => {
    for (const file of ['view_cloze_interaction_panel_source.jsx', 'view_cloze_interaction_panel_module.js']) {
      const src = read(file);
      expect(src).toContain('@media print { [data-cloze-interaction-panel="true"] { position: static !important; transform: none !important;');
      expect(src).toContain('no-print print:hidden flex items-center gap-2');
      expect(src).toContain('no-print print:hidden mb-3 rounded-lg border border-blue-300 bg-white p-3');
      expect(src).not.toContain('text-blue-800 hover:text-blue-800');
      expect(src).not.toContain('text-blue-700 hover:text-blue-700');
    }
  });

  it('marks Concept Sort, Brainstorm, Visuals, Directions, and Persona Editor teacher/filter/modal chrome no-print print:hidden', () => {
    for (const file of ['view_concept_sort_source.jsx', 'view_concept_sort_module.js']) {
      const src = read(file);
      expect(src).toContain('no-print print:hidden bg-indigo-50 p-4 rounded-lg border border-indigo-100 mb-6');
      expect(src).toContain('no-print print:hidden flex items-center justify-between flex-wrap gap-2 bg-amber-50');
    }
    for (const file of ['view_brainstorm_source.jsx', 'view_brainstorm_module.js']) {
      expect(read(file)).toContain('no-print print:hidden bg-yellow-50 p-4 rounded-lg border border-yellow-100 mb-6');
    }
    for (const file of ['view_image_source.jsx', 'view_image_module.js']) {
      expect(read(file)).toContain('no-print print:hidden bg-purple-50 p-3 rounded-lg border border-purple-100 mb-3');
    }
    for (const file of ['view_directions_result_source.jsx', 'view_directions_result_module.js']) {
      expect(read(file)).toContain('no-print print:hidden flex items-center gap-1');
    }
    for (const file of ['view_persona_workspace_source.jsx', 'view_persona_workspace_module.js']) {
      expect(read(file)).toContain('no-print print:hidden fixed inset-0 z-[10050]');
    }
  });

  it('hides Flowchart toolbar during print and adds focus-visible rings to all toolbar controls', () => {
    for (const file of ['view_renderers_source.jsx', 'view_renderers_module.js']) {
      const src = read(file);
      expect(src).toContain('no-print print:hidden flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-3 py-3');
      expect(src).toContain('focus-visible:ring-indigo-600 disabled:opacity-40');
      expect(src).toContain('focus-visible:ring-violet-600 disabled:opacity-50');
    }
  });

  it('upgrades PDF Audit block controls from pixel micro-fonts to rem and extends reduced-motion transitions', () => {
    for (const file of ['view_pdf_audit_source.jsx', 'view_pdf_audit_module.js']) {
      const src = read(file);
      expect(src).toContain('.allo-block-controls button { font-size: 0.75rem;');
      expect(src).toContain('.allo-block-controls .allo-control-label { font-size: 0.75rem;');
      expect(src).toContain('.allo-block-controls select { font-size: 0.75rem;');
      expect(src).toContain('.allo-block-remove, .allo-block-move-up, .allo-block-move-down { transition: none; }');
    }
  });

  it('zeroes out the final unguarded animate-pulse in Reading Library PracticePanel and upgrades its close & record targets to 44px', () => {
    const rl = read('reading_library_module.js');
    expect(rl).toContain('animate-pulse motion-reduce:animate-none');
    expect(rl).not.toMatch(/bg-red-600 text-white font-semibold hover:bg-red-700 animate-pulse['"]/);
    expect(rl).toContain('mt-2 min-h-11 px-4 py-2 rounded-lg bg-indigo-600 text-white font-semibold hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-2');
  });
});
