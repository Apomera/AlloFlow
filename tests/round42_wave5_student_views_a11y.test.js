import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

const read = (f) => fs.readFileSync(path.resolve(process.cwd(), f), 'utf8');

describe('Round 42: Wave 5 student view Escape/inert hardening and WCAG AA contrast sweep', () => {
  it('guards QuizView dialog Escape against Reading Settings, select:open, and open details disclosures', () => {
    const src = read('view_quiz_source.jsx');
    expect(src).toContain('[data-allo-reading-settings]');
    expect(src).toContain("event.target.matches('select:open')");
    expect(src).toContain("closest('details[open]')");
  });

  it('guards HintsModal inert loop and Escape against Reading Settings and select:open', () => {
    const src = read('view_hints_modal_source.jsx');
    expect(src).toContain('[data-toast-region], [data-allo-reading-settings]');
    expect(src).toContain("document.querySelector('[data-allo-reading-settings]')");
    expect(src).toContain("event.target.matches('select:open')");
  });

  it('eliminates resting bg-amber-50/text-amber-800 and bg-emerald-50/text-emerald-700 contrast fails across Wave 5 views', () => {
    const ac = read('view_assignment_center_source.jsx');
    expect(ac).toContain('bg-amber-50 p-2 text-xs font-bold text-amber-900');
    expect(ac).not.toContain('bg-amber-50 p-2 text-xs font-bold text-amber-800');

    const dbq = read('view_dbq_source.jsx');
    expect(dbq).toContain("bg-amber-50 text-amber-900 border-amber-300");
    expect(dbq).not.toContain("bg-amber-50 text-amber-800 border-amber-300");

    const bs = read('view_brainstorm_source.jsx');
    expect(bs).toContain('border-amber-200 bg-amber-50 text-amber-900');
    expect(bs).not.toContain('border-amber-200 bg-amber-50 text-amber-800');

    const faq = read('view_faq_source.jsx');
    expect(faq).toContain('bg-emerald-50 text-emerald-900 border-emerald-200');
    expect(faq).toContain('bg-amber-50 text-amber-900 border-amber-200');
    expect(faq).not.toContain('bg-amber-50 text-amber-800 border-amber-200');
  });
});
