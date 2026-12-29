import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

const read = (f) => fs.readFileSync(path.resolve(process.cwd(), f), 'utf8');

describe('Round 45: Wave 8 game Dark Mode contrast, XPModal progressbar name, and dialog Escape guards', () => {
  it('provides Dark Mode fallback surfaces and header rules for CrosswordGame, FillTheGapGame, and shared game headers', () => {
    const src = read('games_source.jsx');
    expect(src).toContain('[data-game-header="true"][class]{background-color:var(--allo-rt-surface-muted,#1e1b4b) !important;');
    expect(src).toContain(':is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-help-key="crossword_game_container"]{color-scheme:dark;background-color:#0f172a !important;color:#f8fafc !important;}');
    expect(src).toContain(':is(.theme-dark,html.dark,[data-reading-theme="dark"]) [data-fill-gap-game] > div{color-scheme:dark;background-color:#0f172a !important;border-color:#475569 !important;color:#f8fafc !important;}');
  });

  it('guarantees non-empty progressbar and label fallbacks plus Reading Settings/select:open Escape guards in XPModal', () => {
    const src = read('view_xp_modal_source.jsx');
    expect(src).toContain('_xpFallbacks');
    expect(src).toContain("'common.progress': 'Progress'");
    expect(src).toContain("document.querySelector('[data-allo-reading-settings]')");
    expect(src).toContain("event.target.matches('select:open')");
  });

  it('guards VisualSupportsModal, EducatorHubModal, and SessionModal Escape against Reading Settings and open select menus', () => {
    const vs = read('view_visual_supports_modal_source.jsx');
    expect(vs).toContain("document.querySelector('[data-allo-reading-settings]')");
    expect(vs).toContain("event.target.matches('select:open')");

    const eh = read('view_educator_hub_modal_source.jsx');
    expect(eh).toContain("document.querySelector('[data-allo-reading-settings]')");
    expect(eh).toContain("event.target.matches('select:open')");

    const sm = read('view_session_modal_source.jsx');
    expect(sm).toContain("document.querySelector('[data-allo-reading-settings]')");
    expect(sm).toContain("activeEl.matches(':open')");
  });
});
