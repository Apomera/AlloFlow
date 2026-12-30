import { describe, expect, it, vi } from 'vitest';
import fs from 'node:fs';
import { act, mountGame } from './helpers/games_live_harness.js';

const paths = ['games_source.jsx', 'games_module.js', 'desktop/web-app/public/games_module.js'];
const files = paths.map(path => [path, fs.readFileSync(path, 'utf8')]);

describe('Shared game controls and review accessibility', () => {
  it.each(files)('%s provides 44 CSS-pixel theme and speech controls', (_path, source) => {
    expect(source).toContain('min-w-11 min-h-11');
    expect(source).toContain('w-11 h-11');
    expect(source).toContain('GameThemeToggle');
    expect(source).toContain('SpeakButton');
  });

  it('gives both shared controls visible keyboard focus', () => {
    const source = files[0][1];
    expect(source).toContain('focus:ring-2 focus:ring-white focus:ring-offset-2');
    expect(source).toContain('focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2');
  });

  it('hides visual-only theme and speech glyphs', () => {
    const source = files[0][1];
    expect(source).toContain('<span aria-hidden="true">{isContrast');
    expect(source).toContain('<StopCircle size={size} aria-hidden="true" />');
    expect(source).toContain('<Volume2 size={size} aria-hidden="true" />');
  });

  it('preserves speech toggle state and honors reduced motion', () => {
    const source = files[0][1];
    expect(source).toContain('aria-pressed={isThisPlaying}');
    expect(source).toContain('motion-safe:animate-pulse');
    expect(source).not.toContain("text-rose-600 animate-pulse' : 'bg-indigo-100");
  });

  it.each(files)('%s exposes review content as a named region', (_path, source) => {
    expect(source).toContain('reviewTitleId');
    expect(source).toContain('aria-labelledby');
    expect(source).toContain('GameReviewScreen');
  });

  it.each(['correct', 'example'])('reads the %s organizer row on request with accessible feedback', kind => {
    // A result has a decorative mark and a spoken status. A worked example
    // has a meaningful step number and must not announce a grade.
    const speak = vi.fn();
    vi.stubGlobal('__alloLearnerRoleActive', true);
    vi.stubGlobal('AlloSpeechPlayer', { speak, isPlaying: () => false, stop: vi.fn() });
    let game;
    try {
      game = mountGame('TimelineGame', {
        data: { items: [{ date: '1', event: 'Plant a seed' }, { date: '2', event: 'Roots grow' }] },
        onClose: vi.fn(), playSound: vi.fn(), onGameComplete: vi.fn(), onScoreUpdate: vi.fn(),
      });
      const press = name => act(() => game.container.querySelector(`button[aria-label="${name}"]`).click());
      const example = kind === 'example';
      if (example) {
        press('timeline.game.reveal_aria');
        press('timeline.game.confirm_reveal_aria');
      } else {
        press('move_down');
        press('common.check_order');
      }
      const rows = game.container.querySelectorAll(`[data-review-row="${kind}"]`);
      expect(rows).toHaveLength(2);
      const badge = rows[0].querySelector('[data-review-badge]');
      expect(badge.getAttribute('aria-hidden')).toBe(String(!example));
      expect(badge.textContent).toBe(example ? '1' : '✓');
      expect(rows[0].querySelector('.sr-only').textContent).toBe(example ? '' : 'Correct');
      expect(files[0][1]).toContain("'common.incorrect'");
      expect(speak).not.toHaveBeenCalled();
      act(() => rows[0].querySelector('[data-speak-btn]').click());
      expect(speak).toHaveBeenCalledExactlyOnceWith(example ? 'Plant a seed' : '1. Plant a seed', { userInitiated: true });
    } finally {
      game?.unmount();
      vi.unstubAllGlobals();
    }
  });

  it('provides 44 CSS-pixel review actions with visible focus and decorative replay icon hiding', () => {
    const source = files[0][1];
    const review = source.slice(source.indexOf('const GameReviewScreen ='), source.indexOf('const MemoryGame ='));
    expect(review.match(/min-h-11/g)?.length).toBeGreaterThanOrEqual(2);
    expect(review.match(/focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2/g)?.length).toBeGreaterThanOrEqual(2);
    expect(review).toContain('<RefreshCw size={14} aria-hidden="true" />');
  });
});
