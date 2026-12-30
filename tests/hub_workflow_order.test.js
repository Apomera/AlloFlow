import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = process.cwd();

function source(name) {
  return readFileSync(resolve(root, name), 'utf8');
}

function idsInOrder(text) {
  return Array.from(text.matchAll(/data-hub-id="([^"]+)"/g), (match) => match[1]);
}

describe('hub workflow ordering', () => {
  it('keeps educator tools in workflow and DOM order', () => {
    expect(idsInOrder(source('view_educator_hub_modal_source.jsx'))).toEqual([
      'lesson', 'lumen', 'document', 'whiteboard', 'throughline', 'text-adaptation', 'rubrics',
      'page-designer', 'video-studio', 'symbol-studio', 'allosheet', 'directions',
      'teaching-workspace', 'polls-signups', 'teacher-dashboard', 'gradebook',
      // Assessment Center joined the assess band (2026-08).
      'assessment-center', 'dynamic-assessment', 'behavior-lens', 'iep-planning', 'report-writer',
      'reading-supports', 'pdf-accessibility', 'accessibility-lab',
      'community-catalog',
      // Research Suite standalone tool (2026-08-25 sweep).
      'research-suite', 'professional-development', 'leadership-hub',
      // School Rewards & Store gained a staff-facing door (2026-09-02).
      'school-rewards',
      // Communications Studio: family/staff drafts from teacher notes (2026-09-13).
      'communications-studio', 'family-bridge'
    ]);
  });

  it('keeps learning tools in workflow and DOM order', () => {
    expect(idsInOrder(source('view_learning_hub_modal_source.jsx'))).toEqual([
      'lumen-study', 'reading-library', 'stem-lab', 'text-inquiry',
      'lingua-practice', 'test-prep', 'sel-hub', 'screen-coach',
      'research-hub', 'learning-web-explorer', 'timeline-studio',
      'storyforge', 'litlab', 'poettree', 'open-groove', 'allohaven'
    ]);
  });

  it('does not rely on visual-only CSS ordering', () => {
    expect(source('view_educator_hub_modal_source.jsx')).not.toContain('style={{ order:');
    expect(source('view_learning_hub_modal_source.jsx')).not.toContain('style={{ order:');
  });
});
