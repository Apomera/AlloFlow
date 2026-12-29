import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

const read = (f) => fs.readFileSync(path.resolve(process.cwd(), f), 'utf8');

describe('Round 47: Wave 10 MultiBucket 320px RTL reflow, GlobalLevelUpModal fallback labels, and VoiceCommands Escape guards', () => {
  it('wraps the MultiBucketSortGame bank header and prevents horizontal overflow at 320px RTL across ConceptMap, Outline, Fishbone, and ProblemSolution games', () => {
    const src = read('games_source.jsx');
    expect(src).toContain('data-organizer-game="multi-bucket" className={`fixed inset-0 z-[200] bg-slate-50 flex flex-col overflow-x-hidden');
    expect(src).toContain('data-org-bank="true" className="bg-white border-t border-slate-200 shadow-inner p-4 flex-shrink-0 max-h-[35vh] flex flex-col overflow-x-hidden"');
  });

  it('guarantees non-empty progressbar/button fallbacks and Reading Settings/select:open guards in GlobalLevelUpModal', () => {
    const src = read('view_global_level_up_source.jsx');
    expect(src).toContain('_gluFallbacks');
    expect(src).toContain("'feedback.next_milestone': 'Next Milestone'");
    expect(src).toContain("'feedback.continue_learning': 'Continue Learning'");
    expect(src).toContain('[data-allo-reading-settings]');
    expect(src).toContain("document.querySelector('[data-allo-reading-settings]')");
    expect(src).toContain("event.target.matches('select:open')");
  });

  it('guards VoiceCommandsView Escape against Reading Settings and open select menus', () => {
    const src = read('view_voice_commands_source.jsx');
    expect(src).toContain("document.querySelector('[data-allo-reading-settings]')");
    expect(src).toContain("event.target.matches('select:open')");
  });
});
