import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

const read = (f) => fs.readFileSync(path.resolve(process.cwd(), f), 'utf8');

describe('Round 43: Wave 6 Socratic fallback labels, dialog Escape/drag-out guards, and WCAG AA contrast fixes', () => {
  it('provides non-empty fallback labels and Reading Settings/select:open Escape guards in SocraticChat', () => {
    const src = read('view_socratic_chat_source.jsx');
    expect(src).toContain('_socraticFallbacks');
    expect(src).toContain("'common.enter_socratic_input': 'Enter message for Socratic Tutor'");
    expect(src).toContain("const _header = chatStyles.header || 'bg-teal-800 text-white';");
    expect(src).toContain('[data-allo-reading-settings]');
    expect(src).toContain("matches('select:open')");
  });

  it('hardens KokoroOfferModal and CanvasRecoveryDialogView Escape and backdrop drag-out guards', () => {
    const ko = read('view_kokoro_offer_modal_source.jsx');
    expect(ko).toContain('dragFromInsideRef');
    expect(ko).toContain("document.querySelector('[data-allo-reading-settings]')");
    expect(ko).toContain("matches('select:open')");

    const cr = read('view_canvas_recovery_dialog_source.jsx');
    expect(cr).toContain("document.querySelector('[data-allo-reading-settings]')");
    expect(cr).toContain("matches('select:open')");
  });

  it('upgrades resting amber/green/emerald/rose contrast badges across Wave 6 views', () => {
    const es = read('view_end_session_preview_source.jsx');
    expect(es).toContain('text-2xl font-black text-amber-900');
    expect(es).toContain('text-xs font-bold text-amber-900');
    expect(es).toContain('text-xs text-amber-900 bg-amber-50');
    expect(es).not.toContain('text-xs text-amber-700 bg-amber-50');

    const pc = read('view_persona_chat_source.jsx');
    expect(pc).toContain('bg-amber-50 border-amber-200 text-amber-900');
    expect(pc).toContain('bg-green-50 text-green-900 border-green-200');
    expect(pc).toContain(':where(h1,h2,h3,h4,summary,legend) { color: #ffff00 !important; }');
    expect(pc).not.toContain('bg-green-50 text-green-700 border-green-200');

    const lm = read('view_lesson_map_source.jsx');
    expect(lm).toContain('lm-soft-btn border-amber-300 bg-amber-50 text-amber-900');
    expect(lm).not.toContain('lm-soft-btn border-amber-300 bg-amber-50 text-amber-800');

    const an = read('view_analysis_source.jsx');
    expect(an).toContain('text-xs font-bold text-amber-900 bg-amber-50');
    expect(an).toContain("t('common.download_audio') || 'Download audio'");
    expect(an).toContain("t('common.edit') || 'Edit'");
    expect(an).not.toContain('text-xs font-bold text-amber-800 bg-amber-50');
  });
});
