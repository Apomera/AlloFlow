// Regression check: narrow-viewport TourOverlay header wrapping and scroll reset.
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

describe('TourOverlay narrow-screen layout', () => {
  const source = readFileSync(resolve('view_misc_panels_source.jsx'), 'utf8');
  const built = readFileSync(resolve('view_misc_panels_module.js'), 'utf8');

  it('uses wrapping header and action groups so titles cannot break mid-word on phones', () => {
    for (const [name, text] of [['source', source], ['built', built]]) {
      expect(text, name).toContain('.allo-tour-head{display:flex;flex-wrap:wrap;');
      expect(text, name).toContain('.allo-tour-head>h4{flex:1 1 10rem;min-width:0;overflow-wrap:break-word}');
      expect(text, name).toContain('.allo-tour-head-actions{display:flex;flex-wrap:wrap;');
      expect(text, name).toContain('.allo-tour-head-actions button{min-width:44px;min-height:44px}');
    }
    expect(source.match(/className="allo-tour-head"/g)).toHaveLength(2);
    expect(source.match(/className="allo-tour-head-actions"/g)).toHaveLength(2);
  });

  it('resets dialog scrollTop alongside the copy container when changing tour steps', () => {
    for (const [name, text] of [['source', source], ['built', built]]) {
      expect(text, name).toContain('if (tourDialogRef.current) tourDialogRef.current.scrollTop = 0;');
      expect(text, name).toContain("querySelectorAll('.allo-tour-copy')".replace(/'/g, name === 'built' ? '"' : "'"));
    }
  });

  it('keeps TourOverlay dialog outside a 11050 stacking context and isolates RTL progress and Next arrow', () => {
    expect(source).toContain('<div role="presentation" data-help-ignore="true" className="contents font-sans">');
    expect(source).toContain('<div style={{ zIndex: 11050 }} className="fixed inset-0 pointer-events-none transition-all duration-300">');
    expect(source).toContain('[dir="rtl"] [data-tour-layout] .allo-tour-next-arrow{transform:scaleX(-1)}');
    expect(source).toContain('<bdi dir="ltr">{tourProgress ?');
    expect(built).toContain('allo-tour-next-arrow');
  });

  it('restores focus to the tour opener or visible Help button when closed after unmounting the Help menu', () => {
    const header = readFileSync(resolve('view_header_source.jsx'), 'utf8');
    expect(header).toContain('window.__alloLastTourOpener');
    expect(source).toContain('const validOpener = storedOpener && storedOpener.isConnected ? storedOpener : null;');
    expect(built).toContain('__alloLastTourOpener');
  });
});
