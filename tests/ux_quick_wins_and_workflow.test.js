import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { sliceBetween } from './helpers/anchored_slice.js';

const ANTI = readFileSync('AlloFlowANTI.txt', 'utf8');
const SIDEBAR = readFileSync('view_sidebar_panels_source.jsx', 'utf8');
const HEADER = readFileSync('view_header_source.jsx', 'utf8');
const FAB = readFileSync('view_fab_stack_source.jsx', 'utf8');

describe('Phase 1: loading cancel, flex hint, error recovery, and try-example', () => {
  it('supports Cancel in GenerationProgressView and keeps helpfulHint in flex flow', () => {
    const fn = sliceBetween(SIDEBAR, 'function GenerationProgressView({', 'function EmptyWorkspaceView({', {
      file: 'view_sidebar_panels_source.jsx',
    });
    expect(fn).toContain('onCancelGeneration');
    expect(fn).toContain('data-gen-cancel="true"');
    expect(fn).not.toContain('absolute bottom-10');
    expect(ANTI).toContain('onCancelGeneration: handleCancelGeneration');
  });

  it('provides Retry and AI setup recovery actions on the workspace error panel', () => {
    const errPanel = sliceBetween(ANTI, 'data-workspace-error-panel="true"', 'sourceCheckText', {
      file: 'AlloFlowANTI.txt',
    });
    expect(errPanel).toContain('data-workspace-error-retry="true"');
    expect(errPanel).toContain('data-workspace-error-ai-setup="true"');
    expect(errPanel).toContain('handleSetErrorToNull');
  });

  it('adds a 1-click Try this example action inside the wide EmptyWorkspaceView sample card', () => {
    const sample = sliceBetween(SIDEBAR, 'data-empty-lesson-sample', '</section>', {
      file: 'view_sidebar_panels_source.jsx',
    });
    expect(sample).toContain('data-empty-try-example="true"');
    expect(sample).toContain('onLoadExample');
    expect(ANTI).toContain('onLoadExample: handleLoadEmptyExample');
  });
});

describe('Phase 2: Full Workspace recent resource strip and teacher Quick Jump', () => {
  it('renders a Recent Resource Strip in Full Workspace for teachers with history', () => {
    expect(ANTI).toContain('data-workspace-resource-strip="true"');
    expect(ANTI).toContain('handleRestoreView(item)');
  });

  it('exposes a Quick Jump button in the compact teacher header', () => {
    expect(HEADER).toContain('data-help-key="header_quick_jump"');
    expect(HEADER).toContain("alloflow:open-command-palette");
  });
});

describe('Phase 3: 1-click reading presets and floating overlay coordination', () => {
  it('provides coordinated reading presets inside the Student Tools panel', () => {
    expect(FAB).toContain('data-reading-presets="true"');
    for (const id of ['default', 'dyslexia', 'low-vision', 'focus']) {
      expect(FAB).toContain(`id: '${id}'`);
    }
    expect(FAB).toContain('applyReadingPreset');
  });

  it('clears the bottom save chip with the floating audio playback pill on narrow viewports', () => {
    expect(ANTI).toContain('absolute bottom-16 sm:bottom-8 z-[220]');
  });
});

describe('Immersive Reader skip link and Adapted Text Edit Audio UX', () => {
  it('centers the focused Skip to reading link so it never blocks the top-left Back arrow', () => {
    const IMM = readFileSync('immersive_reader_source.jsx', 'utf8');
    expect(IMM).not.toContain('focus:top-2 focus:left-2');
    expect(IMM.match(/focus:top-2 focus:left-1\/2 focus:-translate-x-1\/2/g)).toHaveLength(3);
  });

  it('surfaces a direct Edit audio button and an all-audio-saved quick guide in Adapted Text', () => {
    const SIMP = readFileSync('view_simplified_source.jsx', 'utf8');
    expect(SIMP).toContain('data-toolbar-edit-audio="true"');
    expect(SIMP).toContain('data-audio-saved-guide="true"');
    expect(SIMP).toContain('data-audio-saved-open-edit="true"');
    expect(SIMP).toContain('data-audio-saved-dismiss="true"');
  });
});
