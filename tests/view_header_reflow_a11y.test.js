import { describe, expect, it } from 'vitest';
import fs from 'node:fs';

const source = fs.readFileSync('view_header_source.jsx', 'utf8');
const builder = fs.readFileSync('_build_view_header_module.js', 'utf8');

describe('header narrow-viewport reflow', () => {
  it('does not impose a max-content minimum width on the banner', () => {
    expect(source).toContain('w-full min-w-0 overflow-x-clip');
    expect(source).not.toContain('w-full min-w-max');
  });
  it('lets settings and utility groups wrap within the viewport', () => {
    expect(source).toContain('id="tour-header-settings" className={`relative z-[60] w-full sm:w-auto flex flex-wrap');
    expect(source).toContain('id="tour-header-utils" className={`relative z-[100] w-full sm:w-auto flex flex-wrap');
    // af84b4d05d added z-20 to the utility strip (header popover z-index fix); wrap classes unchanged.
    expect(source).toContain('flex-wrap justify-start sm:justify-end relative z-20 min-w-0');
    // Re-anchored 2026-08-17 (X8): the box gained sm:w-auto sm:ml-auto; the wrap
    // behavior (w-full + flex-wrap) is unchanged.
    expect(source).toContain('id="tour-header-actions" className={`w-full sm:w-auto sm:ml-auto flex flex-wrap');
    expect(source).toContain('max-w-full scale-90 origin-left');
  });
  it('keeps teacher utilities together without hiding them in an overflow menu', () => {
    const start = source.indexOf('data-header-utility-cluster="teacher"');
    // Bound the slice on the nav row that follows the cluster (re-anchored
    // 2026-08-17, X8: the row gained justify-end; the old anchor matched
    // nothing and both tests below went red while the BEHAVIOR they guard
    // still shipped — verified against current source before re-anchoring). The old anchor
    // ({!isTeacherMode) sits at the very END of #tour-header-actions, so once
    // the cluster moved above the nav buttons that slice swallowed every button
    // in the box and the assertions below stopped saying anything about it.
    const end = source.indexOf('<div className="flex flex-wrap items-center justify-end gap-2">', start);
    const cluster = source.slice(start, end);

    expect(start).toBeGreaterThan(0);
    expect(end).toBeGreaterThan(start);
    // Hugs its content and sits at the right edge of the column it now shares
    // with the nav buttons; full width (so it wraps) only on narrow screens.
    // Re-anchored 2026-08-17 (X8): self-end became justify-end inside the shared
    // column; still content-hugging (sm:w-auto) and wrapping.
    expect(cluster).toContain('w-full sm:w-auto flex flex-wrap items-center justify-end');
    expect(cluster).toContain('className="relative shrink-0"');
    for (const key of ['header_translate', 'header_export', 'header_analytics']) {
      expect(cluster).toContain(`data-help-key="${key}"`);
    }
    expect(cluster.indexOf('header_translate')).toBeLessThan(cluster.indexOf('header_export'));
    expect(cluster.indexOf('header_export')).toBeLessThan(cluster.indexOf('header_analytics'));
  });
  it('stacks the teacher utilities above the nav row, in DOM order', () => {
    // The cluster reads above the AI/Tools/Learn/Bridge row, so it must also be
    // reached first by Tab — matching visual order is the whole point of moving
    // the markup instead of reaching for a CSS `order` class (WCAG 2.4.3).
    const langBlock = source.indexOf('data-help-key="header_language"');
    const cluster = source.indexOf('data-header-utility-cluster="teacher"');
    const navRow = source.indexOf('<div className="flex flex-wrap items-center justify-end gap-2">', cluster);
    const aiButton = source.indexOf('data-help-key="header_ai_backend"', cluster);
    expect(langBlock).toBeGreaterThan(0);
    expect(cluster).toBeGreaterThan(langBlock);
    expect(navRow).toBeGreaterThan(cluster);
    expect(aiButton).toBeGreaterThan(navRow);
  });
  it('wraps source-panel actions instead of clipping Generate and Books', () => {
    // The input surface is shipped through SidebarPanels after extraction.
    const panel = fs.readFileSync('view_sidebar_panels_source.jsx', 'utf8');
    // Since the 10-30 Source redesign the actions are an auto-fit grid: buttons drop to the next row, none overflow.
    expect(panel).toContain('.allo-source-action-grid{display:grid;min-width:0;');
    expect(panel).toContain('grid-template-columns:repeat(auto-fit,minmax(min(100%,8rem),1fr))');
  });
  it('keeps the deployment mirror synchronized', () => {
    expect(builder).toContain("desktop/web-app', 'public', 'view_header_module.js");
  });
});
