import { describe, expect, it } from 'vitest';
import fs from 'node:fs';

const source = fs.readFileSync('visual_panel_source.jsx', 'utf8');
const moduleSource = fs.readFileSync('visual_panel_module.js', 'utf8');
const publicModule = fs.readFileSync('desktop/web-app/public/visual_panel_module.js', 'utf8');

describe('Visual Panel WCAG controls', () => {
  it('preserves native focus indicators on every editable field', () => {
    expect(source).not.toMatch(/outline\s*:\s*['"]none['"]/);
    // 0a7ad5f051 wrapped these labels in _alloW2T (same English text, panel number as {v1}).
    expect(source).toContain('aria-label={_alloW2T("visual_panel.ui.edit_caption_for_panel", "Edit caption for panel {v1}", { v1: panelIdx + 1 })}');
    expect(source).toContain('aria-label={_alloW2T("visual_panel.ui.describe_changes_for_panel_2", "Describe changes for Panel {v1}", { v1: panelIdx + 1 })}');
  });

  it('uses explicit non-submit types for every native button', () => {
    const buttons = source.match(/<button\b/g);
    expect(buttons.length).toBeGreaterThanOrEqual(59);
    expect(source.match(/\btype="button"/g)).toHaveLength(buttons.length);
  });

  it('uses persistent native removal controls for every editable label type', () => {
    expect(source).not.toContain('hoveredLabelKey');
    expect(source.match(/className="label-delete-btn"/g)).toHaveLength(3);
    // 0a7ad5f051 wrapped these labels in _alloW2T (same English text and per-label values).
    expect(source).toContain('aria-label={_alloW2T("visual_panel.ui.remove_label_from_panel", "Remove label {v1} from panel {v2}", { v1: label.text || label, v2: panelIdx + 1 })}');
    expect(source).toContain('aria-label={_alloW2T("visual_panel.ui.remove_label_from_panel", "Remove label {v1} from panel {v2}", { v1: uLabel.text, v2: panelIdx + 1 })}');
    expect(source).toContain('aria-label={_alloW2T("visual_panel.ui.remove_student_label_from_panel", "Remove student label from panel {v1}", { v1: panelIdx + 1 })}');
    expect(source).not.toMatch(/<span[^>]*onClick=\{\(e\) => \{ e\.stopPropagation\(\); (?:onUpdateLabel|handleDeleteUserLabel)/);
  });

  it('keeps label groups and removal controls keyboard-safe and visibly focused', () => {
    expect(source.match(/role="group"/g).length).toBeGreaterThanOrEqual(2);
    expect(source.match(/className="label-move-btn"/g)).toHaveLength(2);
    expect(source).toContain('aria-keyshortcuts="Enter ArrowUp ArrowDown ArrowLeft ArrowRight"');
    expect(source).not.toMatch(/role="group"[^>]*tabIndex/);
    expect(source).not.toContain('<div role="button" tabIndex={0}');
    expect(source).toContain('className="visual-panel-add-label-target"');
    expect(source).toContain('Keyboard activation places it in the center');
    expect(source.match(/control\.closest\?\.\('\.visual-label'\) \|\| control/g)).toHaveLength(2);
    expect(moduleSource).toContain('.visual-label button:focus-visible');
    expect(moduleSource).toContain('.label-delete-btn { min-width: 32px; min-height: 32px;');
    expect(moduleSource).toContain('@media (forced-colors: active)');
  });

  it('defensively names the export-only scratch canvas', () => {
    expect(source).toContain("const canvas = document.createElement('canvas');");
    expect(source).toContain("canvas.setAttribute('role', 'img');");
    expect(source).toContain("canvas.setAttribute('aria-label', 'Exported visual panel with annotations');");
  });
});

describe('Visual Panel reduced motion and generated copies', () => {
  it('stops the loading spinner for reduced-motion users', () => {
    expect(source).toContain('className="animate-spin motion-reduce:animate-none"');
    expect(source).not.toMatch(/animate-spin(?!\s+motion-reduce:animate-none)/);
  });

  it('keeps the generated root and public modules synchronized', () => {
    expect(moduleSource).toContain('Exported visual panel with annotations');
    expect(moduleSource).toContain('motion-reduce:animate-none');
    expect(publicModule).toBe(moduleSource);
  });
});
