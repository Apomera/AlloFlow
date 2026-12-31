// Empty Create screen (2026-11-18): side by side, the main pane repeated the sidebar's ways in (Reading catalog,
// Find online, Write with AI) right next to the same buttons. They now show only when the sidebar is a separate
// pane (narrow screens, isWide false), where they are the only way in from this pane. Paste stays in both.
import { describe, it, expect } from 'vitest';
import { indexOfOrThrow, sliceBetween } from './helpers/anchored_slice.js';
import { readFileSync } from 'node:fs';

// 2026-12-14: cf737513fd moved this screen out of AlloFlowANTI.txt into EmptyWorkspaceView
// (view_sidebar_panels_source.jsx). The host still decides the width and hands isWide to the view.
const HOST = readFileSync('AlloFlowANTI.txt', 'utf8');
const SRC = readFileSync('view_sidebar_panels_source.jsx', 'utf8');
const at = indexOfOrThrow(SRC, "{t('input.quickstart_heading') || 'Or choose a starting point'}", { file: 'view_sidebar_panels_source.jsx' });

describe('the empty Create screen shows each way in once', () => {
  it('the starting-point cards sit inside an isWide-false branch', () => {
    expect(at).toBeGreaterThan(0);
    const view = SRC.lastIndexOf('\nfunction ', at);
    expect(SRC.slice(view, view + 40)).toContain('function EmptyWorkspaceView({');
    expect(sliceBetween(SRC, 'function EmptyWorkspaceView({', '}) {', { file: 'view_sidebar_panels_source.jsx' })).toMatch(/[\s,]isWide,/);
    const gate = indexOfOrThrow(HOST, '<CDNModuleGate moduleKey="SidebarPanels.EmptyWorkspaceView"');
    expect(gate).toBeGreaterThan(0);
    expect(sliceBetween(HOST, '<CDNModuleGate moduleKey="SidebarPanels.EmptyWorkspaceView"', '</CDNModuleGate>')).toMatch(/[,{]\s*isWide,/);
    const before = SRC.slice(Math.max(0, at - 400), at);
    expect(before).toContain('{!isWide && <>');
    const after = SRC.slice(at, at + 6000);
    expect(after.indexOf('</>}')).toBeGreaterThan(after.indexOf("key: 'find'"));
    expect(after.indexOf('</>}')).toBeLessThan(after.indexOf('{history.length > 0 && !guidedMode && ('));
  });
  it('the paste button stays whenever the sidebar does not already show it', () => {
    const paste = SRC.lastIndexOf("{t('sidebar.source_paste_or_type') || 'Paste or type your own text'}", at);
    expect(paste).toBeGreaterThan(0);
    // The expanded sidebar may have scrolled away. Keep a small route to the
    // editor in an empty workspace without showing a sample as loaded work.
    expect(SRC.lastIndexOf('{!isWide && <>', at)).toBeGreaterThan(paste);
    const gate = SRC.slice(SRC.lastIndexOf('{isTeacherMode && !guidedMode && (', paste), paste);
    expect(gate).toContain('{isWide && sidebarHasPaste ? (');
    expect(gate).toContain('sidebar.needs_source_add');
    expect(gate).not.toContain('data-empty-lesson-sample');
  });
});
