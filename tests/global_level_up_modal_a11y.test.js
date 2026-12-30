import { describe, expect, it } from 'vitest';
import fs from 'node:fs';

const source = fs.readFileSync('view_global_level_up_source.jsx', 'utf8');

describe('Global level-up modal accessibility', () => {
  it('uses a named and described modal without simulated buttons', () => {
    expect(source).toContain('role="presentation"');
    expect(source).toContain('role="dialog"');
    expect(source).toContain('aria-modal="true"');
    expect(source).toContain('aria-labelledby="global-level-up-title"');
    expect(source).toContain('aria-describedby="global-level-up-description"');
    expect(source).not.toContain('role="button"');
  });

  it('contains focus, closes with Escape, and restores the launcher', () => {
    expect(source).toContain("if (event.key === 'Escape')");
    expect(source).toContain("if (event.key !== 'Tab') return;");
    expect(source).toContain('window.__alloFocusTrapStack');
    expect(source).toContain('if (!isTopTrap()) return');
    expect(source).toContain("document.addEventListener('keydown', handleKeyDown)");
    expect(source).toContain("document.removeEventListener('keydown', handleKeyDown)");
    expect(source).toContain("element.closest('[hidden], [inert], [aria-hidden=\"true\"]')");
    expect(source).toContain('previousFocus.isConnected');
    expect(source).toContain('(continueButtonRef.current || dialog).focus();');
  });

  it('bounds and exposes milestone progress accurately', () => {
    // cf1747d6d6: reads go through a null-safe copy of adventureState.
    expect(source).toContain("const safeAdventure = adventureState && typeof adventureState === 'object' ? adventureState : {};");
    expect(source).toContain('const xpMax = Math.max(1, Number(safeAdventure.xpToNextLevel) || 1);');
    expect(source).toContain('const xpValue = Math.max(0, Math.min(xpMax, Number(safeAdventure.xp) || 0));');
    expect(source).toContain('const xpPercent = Math.max(0, Math.min(100, Math.round((xpValue / xpMax) * 100)));');
    expect(source).toContain('role="progressbar"');
    expect(source).toContain('aria-valuemax={xpMax}');
    expect(source).toContain('aria-valuenow={xpValue}');
    expect(source).toContain('style={{ width: `${xpPercent}%` }}');
    expect(source).not.toContain('Math.max(5,');
  });

  it('opens the earned workspace level with its own progress while preserving Adventure levels', () => {
    const host = fs.readFileSync('AlloFlowANTI.txt', 'utf8');
    const award = host.match(/if \(globalLevel > prevGlobalLevelRef\.current\) \{\s*(?:\/\/[^\n]*\n\s*)*setShowGlobalLevelUp\(([^;\n]+)\);/);
    const sourceForModal = host.match(/<GlobalLevelUpModal [^>\n]*?adventureState=\{([^}]+)\}/);
    expect(award, 'the workspace award sent to the modal').toBeTruthy();
    expect(sourceForModal, 'the display reads the triggering source').toBeTruthy();
    const reward = new Function('globalLevel', 'currentLevelXP', 'globalXPNext', 'return ' + award[1]);
    const displayed = new Function('showGlobalLevelUp', 'adventureState', 'return ' + sourceForModal[1]);
    const adventure = {level: 5, xp: 61, xpToNextLevel: 150};
    expect(displayed(reward(2, 7, 200), adventure)).toEqual({level: 2, xp: 7, xpToNextLevel: 200});
    expect(displayed(reward(3, 0, 300), adventure)).toEqual({level: 3, xp: 0, xpToNextLevel: 300});
    expect(displayed(true, adventure)).toBe(adventure);
  });

  it('waits through the last spoken prompt and celebrates once with all the earned XP', () => {
    const host = fs.readFileSync('AlloFlowANTI.txt', 'utf8');
    expect(host).toContain('onRecapVisibilityChange: setWordSoundsRecapVisible');
    const start = host.indexOf('const wordSoundsRewardRun = React.useMemo(');
    const end = host.indexOf('const handleAddTeam =', start);
    expect(start).toBeGreaterThan(0);
    expect(end).toBeGreaterThan(start);
    const render = new Function('React', 'useEffect', 'pendingWordSoundsLevel', 'prevGlobalLevelRef', 'setShowGlobalLevelUp',
      'playSound', 'isWordSoundsMode', 'wordSoundsRecapVisible', 'globalLevel', 'currentLevelXP', 'globalXPNext',
      'wordSoundsSessionConfig', 'isProbeMode', 'isTeacherMode', 'generatedContent', 'user', 'studentNickname',
      host.slice(start, end));
    const pending = {current: null}, previous = {current: 1};
    const events = [], sounds = [];
    let deps, run;
    const memo = { useMemo: (create, next) => {
      if (!deps || next.some((value, i) => value !== deps[i])) run = create();
      deps = next;
      return run;
    } };
    const step = (level, xp, recap, learner = 'one', session = 'a', active = true) =>
      render(memo, effect => effect(), pending, previous, value => events.push(value), value => sounds.push(value),
        active, recap, level, xp, level * 100, {learnerId: learner, sessionId: session}, false, false, { id: 'garden' });
    step(1, 84, false);
    step(2, 2, false);
    step(2, 20, false);
    expect([events, sounds]).toEqual([[], []]);
    step(2, 20, true);
    step(2, 20, true);
    expect(events).toEqual([{level: 2, xp: 20, xpToNextLevel: 200}]);
    expect(sounds).toEqual(['correct']);
    step(3, 2, false);
    step(3, 2, true, 'another');
    step(4, 0, false, 'another');
    step(4, 0, true, 'another', 'b');
    step(5, 0, false, 'another', 'b');
    step(5, 0, false, 'another', 'b', false);
    expect(events).toHaveLength(1);
    step(6, 11, false, 'another', 'b', false);
    expect(events[1]).toEqual({level: 6, xp: 11, xpToNextLevel: 600});
    expect(sounds).toEqual(['correct', 'correct']);
  });

  it('provides a correctly named robust action and reduced-motion reflow', () => {
    expect(source).toContain("aria-label={t('feedback.continue_learning')}");
    expect(source).not.toContain("aria-label={t('common.close')}");
    expect(source).toContain('min-h-11 w-full');
    expect(source).toContain('max-h-[calc(100vh-1rem)]');
    expect(source).toContain('motion-reduce:hidden');
    expect(source).toContain('motion-reduce:animate-none');
    expect(source).toContain('motion-reduce:transition-none');
    expect(source).toContain('<div aria-hidden="true" className="motion-reduce:hidden"><ConfettiExplosion /></div>');
    expect(source).not.toContain('motion-reduce:transform-none focus:outline-none');
    expect(source).toContain('role="status" aria-live="polite" aria-atomic="true"');
    // cf1747d6d6: the level comes from the null-safe copy, defaulting to 1.
    expect(source).toContain('const safeLevel = safeAdventure.level ?? 1;');
    expect(source).toContain("{t('feedback.level_reached', { level: safeLevel })}");
  });

  it('keeps generated global level-up modules synchronized', () => {
    const rootModule = fs.readFileSync('view_global_level_up_module.js', 'utf8');
    expect(fs.readFileSync('desktop/web-app/public/view_global_level_up_module.js', 'utf8')).toBe(rootModule);
    expect(rootModule).toContain('role: "dialog"');
    expect(rootModule).toContain('role: "progressbar"');
    expect(rootModule).toContain('"aria-label": t("feedback.continue_learning")');
    expect(rootModule).not.toContain('role: "button"');
  });
});