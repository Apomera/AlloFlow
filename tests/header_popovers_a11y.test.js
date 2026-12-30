import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { indexOfOrThrow, sliceBetween } from './helpers/anchored_slice.js';

const source = readFileSync('view_header_source.jsx', 'utf8');

describe('Header popover semantics and dismissal', () => {
  it('exposes disclosure state for Text, Voice, Join, and Documents triggers', () => {
    expect(source).toContain('aria-expanded={showTextSettings}');
    expect(source).toContain('aria-expanded={showVoiceSettings}');
    expect(source).toContain('aria-expanded={isJoinPopoverOpen}');
    expect(source).toContain('aria-expanded={showExportMenu}');
    expect(source.match(/aria-haspopup="dialog"/g)?.length).toBeGreaterThanOrEqual(4);
  });

  it('makes all five header dialogs modal, named, trapped, and dismissible', () => {
    expect(source).toContain('_headerUseFocusTrap(_setupMenuRef, showSetupPathMenu');
    expect(source).toContain('_headerUseFocusTrap(_textSettingsRef, showTextSettings');
    expect(source).toContain('_headerUseFocusTrap(_voiceSettingsRef, showVoiceSettings');
    expect(source).toContain('_headerUseFocusTrap(_joinPopoverRef, isJoinPopoverOpen');
    expect(source).toContain('_headerUseFocusTrap(_exportDialogRef, showExportMenu');
    expect(source).toContain('aria-labelledby="header-text-settings-title"');
    expect(source).toContain('aria-labelledby="header-voice-settings-title"');
    expect(source).toContain('aria-labelledby="header-join-session-title"');
    expect(source).toContain('aria-labelledby="header-documents-dialog-title"');
    expect(source.match(/aria-modal="true"/g)?.length).toBeGreaterThanOrEqual(5);
    expect(source.match(/min-w-(?:6|11) min-h-(?:6|11)/g)?.length).toBeGreaterThanOrEqual(3);
    expect(source).not.toContain(`document.querySelector('[data-help-key="header_settings_text"]')`);
    expect(source).not.toContain(`document.querySelector('[data-help-key="header_settings_voice"]')`);
    expect(source).not.toContain(`document.querySelector('[data-help-key="header_session_join"]')`);
  });

  it('uses dialog semantics and viewport-bounded scrolling for Documents export controls', () => {
    const start = indexOfOrThrow(source, 'role="dialog" aria-modal="true" aria-labelledby="header-documents-dialog-title"', { file: 'view_header_source.jsx' });
    const end = indexOfOrThrow(source, '<div aria-hidden="true" className="fixed inset-0 z-[10000]" onClick={handleSetShowExportMenuToFalse}>', { from: start, file: 'view_header_source.jsx' });
    expect(end).toBeGreaterThan(start);
    const documents = source.slice(start, end);
    expect(documents).toContain('fixed top-4 right-4 max-h-[calc(100vh-2rem)]');
    expect(documents).toContain('overflow-y-auto overscroll-contain');
    // Link length lives in the separate "Share with students" dialog, not the Documents list.
    expect(documents).not.toContain('id="homework-qr-expiry"');
    const shareAt = indexOfOrThrow(source, 'role="dialog" aria-modal="true" aria-labelledby="header-share-students-title"', { file: 'view_header_source.jsx' });
    expect(shareAt, 'Share with students dialog stays separate from Documents').toBeGreaterThan(end);
    expect(sliceBetween(source, 'role="dialog" aria-modal="true" aria-labelledby="header-share-students-title"', 'onClick={closeShareStudents}></div>', { file: 'view_header_source.jsx' })).toContain('id="homework-qr-expiry"');
    expect(documents).not.toContain('role="menuitem"');
    expect(source).not.toContain('aria-haspopup="menu"');
    expect(source).not.toContain('role="menu"');
    // 2026-11-23: rendered outside the expanded-only surface so the compact header and the resource bar open it too.
    expect(source).toContain('{isTeacherMode && showExportMenu && _headerPortal(');
  });

  it('keeps click-catcher backdrops out of keyboard and accessibility APIs', () => {
    expect(source.match(/<div aria-hidden="true" className="fixed inset-0 z-\[(?:90|10000)\]"/g)?.length).toBeGreaterThanOrEqual(4);
    expect(source).not.toContain('<div role="button" tabIndex={0} onKeyDown={(e) => { if (e.key === \'Escape\') e.currentTarget.click(); }} className="fixed inset-0');
  });

  it('hands compact Join focus to the connected expanded trigger for restoration', () => {
    expect(source).toContain('const _joinTriggerRef = React.useRef(null)');
    expect(source).toContain('const _joinOpenAfterExpandRef = React.useRef(false)');
    expect(source.match(/ref=\{_joinTriggerRef\}/g)?.length).toBe(2);
    expect(source).toContain('_joinOpenAfterExpandRef.current = true');
    expect(source).toContain('if (!_joinOpenAfterExpandRef.current || headerCollapsed) return');
    expect(source).toContain('_joinTriggerRef.current.focus()');
    expect(source).not.toContain('window.requestAnimationFrame(openExpandedJoin)');
    expect(source).toContain('id="header-join-code"\n                                                                    data-autofocus');
    expect(source).not.toContain('id="header-join-code"\n                                                                    autoFocus');
  });

  it('uses the visible Join labels as the input accessible names', () => {
    expect(source).toContain('htmlFor="header-join-host-id"');
    expect(source).toContain('id="header-join-host-id"');
    expect(source).toContain('htmlFor="header-join-code"');
    expect(source).toContain('id="header-join-code"');
    expect(source).not.toContain("input aria-label={t('common.session_default_placeholder')}");
    expect(source).not.toContain("input aria-label={t('common.enter_join_code_input')}");
  });

  it('escapes the header stacking context so the settings panels stay on top', () => {
    // Both panels are position:fixed at z-[10001], but they live inside
    // #tour-header-settings (relative z-[60]) inside <header> (relative z-50).
    // Nested stacking contexts meant that z-index was only ever compared with
    // siblings INSIDE the z-60 box — so #tour-header-utils at z-[100] painted
    // over them. On a phone that pill is w-full and wraps to its own row right
    // on top of the panel's `top-28`, eating every tap aimed at the controls.
    expect(source).toContain('{showTextSettings && _headerPortal(');
    expect(source).toContain('{showVoiceSettings && _headerPortal(');
    expect(source).toContain('{isTeacherMode && showExportMenu && _headerPortal(');
    expect(source).toContain('window.ReactDOM.createPortal(node, document.body)');
    // The trap is real and still present, so the portal is load-bearing: if
    // either of these z-index values changes, revisit the escape above.
    expect(source).toContain('id="tour-header-utils" className={`relative z-[100]');
    expect(source).toContain('id="tour-header-settings" className={`relative z-[60]');
    // The click-outside backdrop has to travel with its panel, or it lands
    // behind the pill and the panel can no longer be dismissed by tapping away.
    const voice = sliceBetween(source, '{showVoiceSettings && _headerPortal(', null, { file: 'view_header_source.jsx' });
    expect(voice.slice(0, 400)).toContain('className="fixed inset-0 z-[10000]"');
  });

  it('keeps generated Header modules synchronized', () => {
    expect(readFileSync('desktop/web-app/public/view_header_module.js', 'utf8'))
      .toBe(readFileSync('view_header_module.js', 'utf8'));
  });

  it('anchors portalled and floating header dropdowns to their trigger buttons with viewport clamping', () => {
    expect(source).toContain('const _computePopoverAnchor =');
    expect(source).toContain('ref={_voiceTriggerRef}');
    expect(source).toContain('ref={_textTriggerRef}');
    expect(source).toContain('ref={_liveStatusTriggerRef}');
    expect(source).toContain('_docsAnchorElRef');
    expect(source).toContain('style={popoverPos.text}');
    expect(source).toContain('style={popoverPos.voice}');
    expect(source).toContain('style={popoverPos.docs}');
    expect(source).toContain('style={popoverPos.join}');
    expect(source).toContain('style={popoverPos.live}');
    expect(source).toContain('engineMenuShift');
  });
});
