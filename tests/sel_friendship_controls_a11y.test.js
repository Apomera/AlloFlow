import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const sourcePath = resolve(process.cwd(), 'sel_hub/sel_tool_friendship.js');
const publicPath = resolve(process.cwd(), 'desktop/web-app/public/sel_hub/sel_tool_friendship.js');
const source = () => readFileSync(sourcePath, 'utf8');

describe('Friendship Builder control names', () => {
  it('keeps the deployed copy identical to the audited source', () => {
    expect(readFileSync(publicPath, 'utf8')).toBe(source());
  });

  it('names journal and coach text inputs at their control definitions', () => {
    const text = source();
    expect(text).toContain(`h('input', { 'aria-label': __alloT('sel.friendship.a11y_friendship_journal_entry', "Friendship journal entry")`);
    expect(text).toContain(`h('input', { 'aria-label': __alloT('sel.friendship.a11y_friendship_practice_message', "Friendship practice message")`);
  });

  it('names icon-only actions and the role-play response field', () => {
    const text = source();
    expect(text).toContain(`'aria-label': __alloT('sel.friendship.a11y_add_friendship_journal_entry', "Add friendship journal entry")`);
    expect(text).toContain("'aria-label': coachLoading ? 'Friendship coach is responding' : 'Send message to friendship coach'");
    expect(text).toContain(`'aria-label': __alloT('sel.friendship.a11y_your_friendship_role_play_response', "Your friendship role-play response")`);
  });

  it('wires tab controls, panel relationships, and practice-region semantics', () => {
    const text = source();
    expect(text).toContain("id: 'friendship-tab-' + t.id");
    expect(text).toContain("'aria-controls': 'friendship-panel-' + t.id");
    expect(text).toContain(`'aria-label': __alloT('sel.friendship.a11y_ways_to_care_practice', "Ways to care practice")`);
    expect(text).toContain(`'aria-label': __alloT('sel.friendship.a11y_friendship_repair_choices', "Friendship repair choices")`);
    expect(text).toContain("role: 'tabpanel', 'aria-labelledby': 'friendship-tab-' + activeTab");
  });

  it('announces role-play loading and reflection states', () => {
    const text = source();
    expect(text).toContain("'aria-label': cfg.label + ': ' + cfg.blurb");
    expect(text).toContain("role: 'status', 'aria-live': 'polite', 'aria-atomic': 'true'");
    expect(text).toContain(`role: 'log', 'aria-label': __alloT('sel.friendship.a11y_friendship_role_play_conversation', "Friendship role-play conversation")`);
    expect(text).toContain("'aria-label': fRpLoading ? 'Friendship role-play is responding' : 'Send role-play response'");
    expect(text).toContain(`role: 'region', 'aria-live': 'polite', 'aria-label': __alloT('sel.friendship.a11y_role_play_reflection', "Role-play reflection")`);
  });

});
