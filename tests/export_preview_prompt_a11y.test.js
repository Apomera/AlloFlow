import { describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { sliceBetween } from './helpers/anchored_slice.js';
import { loadAlloModule } from './setup.js';

const require = createRequire(import.meta.url);
const source = readFileSync('view_export_preview_source.jsx', 'utf8');
const built = readFileSync('view_export_preview_module.js', 'utf8');
const deployed = readFileSync('desktop/web-app/public/view_export_preview_module.js', 'utf8');

describe('Document Builder text-entry dialogs', () => {
  it('uses the shared hardened prompt for preset names and links', () => {
    expect(source).toContain('const promptForBuilderText = React.useCallback(async');
    expect(source).toContain('Save export preset');
    expect(source).toContain('Insert link');
    expect(source).not.toContain("const name = prompt('Preset name:')");
    expect(source).not.toContain("const url = prompt('Link URL:')");
  });

  it('keeps unsafe URL feedback inside the dialog validation flow', () => {
    expect(source).toContain('validate: (value) => {');
    expect(source).toContain('Only web (http/https), mailto:, tel:, and internal links are allowed.');
    expect(source).not.toContain("alert('Only web (http/https)");
  });

  it('restores the editable iframe selection after the asynchronous prompt', () => {
    expect(source).toContain('selection.getRangeAt(0).cloneRange()');
    expect(source).toContain('selection.removeAllRanges(); selection.addRange(savedRange);');
    expect(source).toContain('contentWindow?.focus()');
  });

  it('keeps generated and deployed export-preview modules synchronized', () => {
    expect(built).toBe(deployed);
    expect(built).toContain('promptForBuilderText');
    expect(built).not.toContain("const name = prompt('Preset name:')");
  });

  it('rejects control-character scheme smuggling and protocol-relative URLs in _isSafeBuilderLinkUrl', () => {
    const fnSrc = sliceBetween(source, 'function _isSafeBuilderLinkUrl(raw) {', '\n}\n', { file: 'view_export_preview_source.jsx', label: '_isSafeBuilderLinkUrl', includeEnd: true });
    const isSafe = new Function(fnSrc + '; return _isSafeBuilderLinkUrl;')();
    expect(isSafe('https://example.org/docs')).toBe(true);
    expect(isSafe('http://example.org')).toBe(true);
    expect(isSafe('mailto:teacher@school.edu')).toBe(true);
    expect(isSafe('tel:+15551234567')).toBe(true);
    expect(isSafe('#section-2')).toBe(true);
    expect(isSafe('/local/path')).toBe(true);
    expect(isSafe('javascript:alert(1)')).toBe(false);
    expect(isSafe('java\tscript:alert(1)')).toBe(false);
    expect(isSafe('java\nscript:alert(1)')).toBe(false);
    expect(isSafe('vbscript:msgbox(1)')).toBe(false);
    expect(isSafe('data:text/html,<script>alert(1)</script>')).toBe(false);
    expect(isSafe('//evil.example/phish')).toBe(false);
    expect(isSafe('   ')).toBe(false);
  });

  it('scrubs dangerous inline CSS declarations while preserving safe formatting in _scrubBuilderInlineStyle', () => {
    const fnSrc = sliceBetween(source, 'function _scrubBuilderInlineStyle(cssText) {', '\n}\n', { file: 'view_export_preview_source.jsx', label: '_scrubBuilderInlineStyle', includeEnd: true });
    const scrub = new Function(fnSrc + '; return _scrubBuilderInlineStyle;')();
    const cleaned = scrub('color: #1e293b; font-weight: 700; background-image: url(https://tracker.evil/px.gif); position: fixed; z-index: 9999; width: expression(alert(1)); border: 1px solid #ccc');
    expect(cleaned).toContain('color: #1e293b');
    expect(cleaned).toContain('font-weight: 700');
    expect(cleaned).toContain('border: 1px solid #ccc');
    expect(cleaned).not.toMatch(/url\s*\(|position|z-index|expression/i);
  });

  it('lets keyboard-only users start and adjust an Image Crop selection, rejects Ctrl+K scheme smuggling, and keeps iframe init idempotent', async () => {
    const React = require(resolve(process.cwd(), 'desktop/web-app/node_modules/react'));
    global.React = window.React = React;
    delete window.AlloModules?.ExportPreviewView;
    loadAlloModule('view_export_preview_module.js');
    const updateExportPreview = window.AlloModules?.ExportPreviewHelpers?.updateExportPreview;
    expect(typeof updateExportPreview).toBe('function');

    const iframe = document.createElement('iframe');
    document.body.appendChild(iframe);
    const toasts = [];
    const prevUX = window.AlloFlowUX;
    window.AlloFlowUX = { prompt: vi.fn(async () => 'java\tscript:alert(1)') };
    try {
      await updateExportPreview({
        exportPreviewRef: { current: iframe },
        _exportPreviewErrorRef: { current: null },
        _builderRecoverySaveTimerRef: { current: null },
        getExportPreviewHTML: () => '<!DOCTYPE html><html><head></head><body><main><p>Hello world</p><img id="pic" src="data:image/png;base64,iVBORw0KGgo=" alt="Sample"></main></body></html>',
        t: (k) => k,
        addToast: (msg, kind) => toasts.push({ msg, kind }),
        warnLog: () => {},
        setCanvasRecoveryRevision: () => {},
        isCanvas: false,
        a11yInspectMode: false,
      });

      const doc = iframe.contentDocument;
      expect(doc.querySelectorAll('#allo-builder-edit-css').length).toBe(1);
      // Re-invoking initializer on same document must be idempotent (no duplicate style/listeners)
      iframe.__alloInitializeBuilderDocument(doc);
      expect(doc.querySelectorAll('#allo-builder-edit-css').length).toBe(1);

      // Ctrl+K with tab-obfuscated javascript: URL must be blocked
      doc.dispatchEvent(new doc.defaultView.KeyboardEvent('keydown', { key: 'k', ctrlKey: true, bubbles: true, cancelable: true }));
      await new Promise((r) => setTimeout(r, 0));
      expect(toasts.some((entry) => entry.kind === 'error')).toBe(true);

      // Open image crop modal via Enter on <img>, then press ArrowRight without prior mouse drag
      const img = doc.getElementById('pic');
      img.dispatchEvent(new doc.defaultView.KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
      const overlay = doc.getElementById('allo-crop-overlay');
      expect(overlay).toBeTruthy();
      const modalPic = overlay.querySelector('img');
      Object.defineProperty(modalPic, 'clientWidth', { value: 200, configurable: true });
      Object.defineProperty(modalPic, 'clientHeight', { value: 100, configurable: true });
      const selBox = overlay.querySelector('div[style*="dashed"]');
      expect(selBox.style.display).toBe('none');
      overlay.dispatchEvent(new doc.defaultView.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true }));
      expect(selBox.style.display).toBe('block');
      expect(parseFloat(selBox.style.width)).toBeGreaterThan(0);
      expect(parseFloat(selBox.style.height)).toBeGreaterThan(0);
      expect(overlay.querySelector('[role="status"]').textContent).toMatch(/Selection started/i);
      overlay.__alloClose(false);
    } finally {
      window.AlloFlowUX = prevUX;
      iframe.remove();
    }
  });

  it('guards paste/drop sanitization, WordArt React state, Equation caret restore, Find ordinal, splitter Home/End, and readable i18n fallbacks', () => {
    // Paste sanitizer covers style, background, file:, and crop markers
    expect(source).toContain('poster|data|background');
    expect(source).toContain('_scrubBuilderInlineStyle(a.value)');
    expect(source).toContain('javascript|vbscript|file');
    // WordArt uses React state instead of hardcoded i===0 DOM mutation
    expect(source).toContain('const [wordArtPreset, setWordArtPreset] = React.useState(\'goldFoil\');');
    expect(source).toContain('onClick={() => setWordArtPreset(key)}');
    // Equation insertion saves and restores selection + marks user-edited
    expect(source).toContain('const eqSavedRange = eqSel?.rangeCount ? eqSel.getRangeAt(0).cloneRange() : null;');
    expect(source).toContain('s2.addRange(eqSavedRange);');
    // Find & Replace computes exact ordinal and resets cursor on Replace All
    // 2026-12-14: cf737513fd rebuilt Find on a list of DOM Ranges (findRanges). The ordinal is
    // the index of the selected Range in that list, the cursor is the Range itself, and
    // Replace All clears it and recounts with no current match.
    expect(source).toContain('const countFindMatches = React.useCallback((doc, needle) => findRanges(doc, needle).length, [findRanges]);');
    expect(source).toContain('findCursorRef.current = range.cloneRange();\n    setFindMatchState({ count: ranges.length, current: index + 1 });');
    expect(source).toMatch(/findCursorRef\.current = null;\s*\n\s*setFindDocumentRevision\(\(value\) => value \+ 1\);\s*\n\s*setFindMatchState\(\{ count: countFindMatches\(doc, needle\), current: 0 \}\);/);
    // Navigation pane splitter supports Home/End and registers drag cleanup
    expect(source).toContain("else if (event.key === 'Home') { event.preventDefault(); setNavigationPaneWidth(180); }");
    expect(source).toContain("else if (event.key === 'End') { event.preventDefault(); setNavigationPaneWidth(420); }");
    // No bare raw t() leaks on WordArt / formatting / error toast
    expect(source).not.toContain('aria-label={t("a11y.bullet_list")}');
    expect(source).not.toContain('aria-label={t("a11y.text_formatting")}');
    expect(source).not.toContain("addToast(t('toasts.preview_failed_render_document_pipeline')");
  });
});
