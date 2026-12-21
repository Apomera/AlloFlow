import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const source = readFileSync(resolve(process.cwd(), 'view_misc_panels_source.jsx'), 'utf8');
const built = readFileSync(resolve(process.cwd(), 'view_misc_panels_module.js'), 'utf8');
const deployed = readFileSync(resolve(process.cwd(), 'desktop/web-app/public/view_misc_panels_module.js'), 'utf8');

describe('Misc Panels dialog accessibility', () => {
  it('keeps generated and deployed artifacts synchronized', () => {
    expect(deployed).toBe(built);
    expect(built).toContain('requestDiffConfirmation');
  });

  it('focus-manages the named diff dialog', () => {
    expect(source).toContain('ref={diffDialogRef}');
    expect(source).toContain('aria-labelledby="allo-diff-title"');
    expect(source).toContain('containDiffFocus(event, diffDialogRef.current, _closeDiff)');
    expect(source).toContain('ref={diffCloseRef}');
    expect(source).toContain('diffCloseRef.current?.focus()');
  });

  it('uses an accessible nested decision dialog instead of browser confirms', () => {
    expect(source).not.toMatch(/\b(?:window\.)?confirm\s*\(/);
    expect(source).toContain('role="alertdialog"');
    expect(source).toContain('aria-labelledby="allo-diff-confirm-title"');
    expect(source).toContain('aria-describedby="allo-diff-confirm-message"');
    expect(source).toContain('diffConfirmCancelRef.current?.focus()');
  });

  it('awaits both potentially destructive granularity decisions', () => {
    expect(source.match(/await requestDiffConfirmation\(/g)).toHaveLength(2);
    // Localised, but each destructive confirm must still offer a non-destructive
    // way out — assert the key and its English fallback.
    expect(source).toContain("cancelLabel: dvText('confirm_chars_cancel', 'Keep current view')");
    expect(source).toContain("cancelLabel: dvText('confirm_reset_cancel', 'Keep rejections')");
  });

  it('focus-manages the Group Session dialog', () => {
    expect(source).toContain('ref={groupDialogRef} tabIndex={-1} onKeyDown={containGroupFocus}');
    expect(source).toContain('aria-labelledby="group-session-title" aria-describedby="group-session-description"');
    expect(source).toContain('groupCloseRef.current?.focus()');
    expect(source).toContain("if (event.key === 'Escape') { event.preventDefault(); handleSetShowGroupModalToFalse();");
  });

  it('provides button alternatives for drag-based resource reordering', () => {
    expect(source).toContain('const moveResourceBy = async (resId, delta)');
    expect(source).toContain('onClick={() => moveResourceBy(res.id, -1)}');
    expect(source).toContain('onClick={() => moveResourceBy(res.id, 1)}');
    // Localised, but the accessible name must still name the resource being
    // moved — assert the key, its English fallback, and the {title} slot.
    expect(source).toContain("gsText('move_earlier_aria', 'Move {title} earlier'");
    expect(source).toContain("gsText('move_later_aria', 'Move {title} later'");
    expect(source).toContain("res.title || gsText('untitled_resource', 'resource')");
  });
  it('provides button alternatives for 3D rotation and zoom gestures', () => {
    // These labels are localised. Assert the key AND its English fallback:
    // the accessible name must survive when no language pack is loaded, which
    // is exactly what the `|| '…'` arm guarantees.
    for (const [key, label] of [
      ['rotate_left_aria', 'Rotate volume left'],
      ['rotate_right_aria', 'Rotate volume right'],
      ['tilt_up_aria', 'Tilt volume up'],
      ['tilt_down_aria', 'Tilt volume down'],
    ]) {
      expect(source).toContain(`t('volume_builder.${key}') || '${label}'`);
    }
    expect(source).toContain("t('volume_builder.zoom_in_aria') || 'Zoom in'");
    expect(source).toContain("t('volume_builder.zoom_out_aria') || 'Zoom out'");
    expect(source).toContain(`role="group" aria-label={t('volume_builder.rotate_group_aria') || 'Rotate 3D volume'}`);
    expect(source).toContain('role="img"');
    // The orientation read-out stays aria-live and still reports all three
    // axes — as ONE interpolated sentence rather than three concatenated
    // fragments, which is what makes it translatable.
    expect(source).toContain(`aria-live="polite">{vbText('orientation_status'`);
    expect(source).toContain('Tilt {tilt} degrees, turn {turn} degrees, zoom {zoom} percent');
  });
  it('focus-manages and announces Tour Overlay steps', () => {
    expect(source).toContain('ref={tourDialogRef}');
    expect(source).toContain('role="dialog"');
    expect(source).toContain('aria-label={tourAccessibleTitle}');
    expect(source).toContain('onKeyDown={containTourFocus}');
    // 6f07776b4d: Escape now closes the open step index first, then the tour itself.
    expect(source).toMatch(/if \(event\.key === 'Escape'\) \{\s*event\.preventDefault\(\);\s*event\.stopPropagation\(\);\s*if \(showTourIndex\) \{[\s\S]{0,300}?setShowTourIndex\(false\);[\s\S]{0,80}?return;\s*\}\s*closeTourOverlay\(\);/);
    expect(source).toContain('role="status" aria-live="polite" aria-atomic="true">{tourAccessibleTitle}. {tourAccessibleText}');
    expect(source).toContain('motion-reduce:animate-none motion-reduce:transition-none');
  });

  it('themes nested diff/duplicate dialogs, preserves dark/contrast diff & disabled contrast, and enforces 44px controls', () => {
    expect(source).toContain('ref={diffConfirmRef} data-misc-panel="true" role="alertdialog"');
    expect(source).toContain('ref={dialogRef} data-misc-panel="true" role="dialog"');
    expect(source).toContain('ins.bg-emerald-100{background-color:#064e3b!important;color:#ecfdf5!important}');
    expect(source).toContain('del.bg-rose-200{background-color:#881337!important;color:#fff1f2!important}');
    expect(source).toContain('del.bg-amber-100{background-color:#78350f!important;color:#fef3c7!important}');
    expect(source).toContain('button:disabled{background-color:#000000!important;border:2px dashed #94a3b8!important;color:#cbd5e1!important;opacity:1!important}');
    expect(source).toContain('button:hover:not(:disabled){background-color:#ffff00!important;color:#000000!important;border-color:#ffff00!important}');
    expect(source).toContain('<sup aria-hidden="true" className="text-xs ms-0.5 text-rose-700">✓✓</sup>');
    expect(source).toContain('onClick={_undoAllRejections} className="ms-1 min-h-11 inline-flex items-center');
    expect(source).toContain('className="w-full min-h-11 bg-violet-700');
    expect(source).toContain('<bdi dir="ltr"><span className="font-mono">{_src.length.toLocaleString()}</span>');
    expect(source).toContain('top-4 end-4 min-w-11 min-h-11');
    expect(source).toContain('[data-group-modal-header]{padding-inline-end:4rem}');
    expect(source).toContain('[data-group-modal-close]{inset-inline-end:1rem}');
    expect(source).toContain('[data-group-modal-title]{flex-basis:16rem}');
    expect(source).toContain('[data-diff-swatch="add"]{background-color:#064e3b!important;border-color:#34d399!important}');
    expect(source).toContain('[data-diff-swatch="del"]{background-color:#881337!important;border-color:#fb7185!important}');
    expect(source).toContain('[data-diff-swatch="same"]{background-color:#334155!important;border-color:#94a3b8!important}');
    expect(source).toContain('data-diff-swatch="add"');
  });
});