import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const root = process.cwd();
const source = fs.readFileSync(path.join(root, 'stem_lab/stem_tool_typingpractice.js'), 'utf8');
const mirror = fs.readFileSync(path.join(root, 'desktop/web-app/public/stem_lab/stem_tool_typingpractice.js'), 'utf8');

describe('Typing Practice backup draft transparency', () => {
  it('discloses unfinished resume drafts in backup copy', () => {
    expect(source).toContain('saved passages and any unfinished work. Keep it private.');
    expect(source).toContain("if (restoredState.interruptedDrill) restorePreview += ' ' + __alloT('stem.typingpractice.backup_draft', 'It includes unfinished work.');");
  });

  it('keeps the deployed mirror aligned with backup copy', () => {
    expect(mirror).toBe(source);
  });
});
