import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

describe('Round 19: public promo reduced-motion/print, FAQ & Outline print chrome, and educator specialist dialogs', () => {
  it('adds prefers-reduced-motion and strengthened print rules to promo-guides.css (12 public pages)', () => {
    const css = read('promo-guides.css');
    expect(css).toContain('@media (prefers-reduced-motion: reduce)');
    expect(css).toContain('animation-duration:0.01ms !important');
    expect(css).toContain('scroll-behavior:auto !important');
    expect(css).toMatch(/@media print\s*\{[\s\S]*\.jump,\s*\.no-print,\s*button\s*\{\s*display:none !important\s*\}/);
    expect(css).toMatch(/\.kit li\s*\{[^}]*break-inside:avoid/);
  });

  it('adds clean @media print stylesheets to allopack-library.css, download.html, and launch.html (plus Manuals nav link)', () => {
    const libCss = read('allopack-library.css');
    expect(libCss).toMatch(/@media print\s*\{[\s\S]*\.pack-filters,\s*\.pack-actions,\s*\.pack-show-more/);
    expect(libCss).toMatch(/\.pack-topic\s*\{[^}]*break-inside:avoid/);

    const downloadHtml = read('download.html');
    expect(downloadHtml).toMatch(/@media print\{[\s\S]*\.skip-link,\.no-print\{display:none!important\}/);
    expect(downloadHtml).toContain('break-inside:avoid');

    const launchHtml = read('launch.html');
    expect(launchHtml).toMatch(/@media print\s*\{[\s\S]*\.skip-link,\s*\.top-link,\s*\.secondary-nav,\s*\.secondary-btn/);
    expect(launchHtml).toContain('<a class="secondary-link" href="manuals.html">Manuals</a>');
  });

  it('marks interactive FAQ toolbars, sticky audio bar, and card action chrome no-print print:hidden with logical RTL spacing', () => {
    for (const file of ['view_faq_source.jsx', 'view_faq_module.js']) {
      const src = read(file);
      expect(src).toMatch(/no-print print:hidden sticky top-0 z-20/);
      expect(src).toMatch(/no-print print:hidden bg-cyan-50 p-4 rounded-lg/);
      expect(src).toMatch(/no-print print:hidden space-y-2 mb-2/);
      expect(src).toMatch(/no-print print:hidden mt-2 flex flex-wrap items-center justify-between gap-2/);
      expect(src).toMatch(/no-print print:hidden shrink-0 mt-2 min-w-11 min-h-11/);
    }
    const source = read('view_faq_source.jsx');
    expect(source).toContain('text-xs text-slate-600 italic ms-1');
    expect(source).toContain('text-xs font-bold text-indigo-900 me-1');
  });

  it('marks Outline interactive toolbar and UDL rationale banner no-print print:hidden while preserving organizer content', () => {
    for (const file of ['view_outline_source.jsx', 'view_outline_module.js']) {
      const src = read(file);
      expect(src).toMatch(/no-print print:hidden bg-orange-50 p-4 rounded-lg/);
      expect(src).toMatch(/no-print print:hidden flex flex-wrap gap-2/);
    }
  });

  it('hardens Report Writer confirmation/loader overlays and upgrades close button (44px, RTL end-3, focus-visible, no-print) while preserving practice watermark', () => {
    const rw = read('report_writer_module.js');
    expect(rw).toContain("className: 'no-print print:hidden fixed inset-0 z-[10000] bg-black/60 flex items-center justify-center p-4'");
    expect(rw).toContain("className: 'no-print print:hidden fixed z-[10001] w-full max-w-md rounded-xl bg-white p-5 shadow-2xl border border-slate-300'");
    expect(rw).toContain("className: 'no-print print:hidden fixed inset-0 z-[9999] bg-black/50 flex items-center justify-center p-4'");
    expect(rw).toContain('no-print print:hidden absolute top-3 end-3 min-w-11 min-h-11 inline-flex items-center justify-center');
    expect(rw).toContain(':where(#rw-dialog-surface button, #rw-dialog-surface input:not([type="hidden"]), #rw-dialog-surface select) { min-height: 24px; }');
    expect(rw).toContain(':where(#rw-dialog-surface button, #rw-dialog-surface input[type="checkbox"], #rw-dialog-surface input[type="radio"]) { min-width: 24px; }');
    expect(rw).not.toContain('hover:text-slate-600 text-xl');
    // Practice watermark MUST NOT be hidden in print
    const watermarkLine = rw.split('\n').find((l) => l.includes('data-rw-practice-watermark'));
    expect(watermarkLine).toBeTruthy();
    expect(watermarkLine).not.toContain('no-print');
    expect(watermarkLine).not.toContain('print:hidden');
  });

  it('adds no-print print:hidden to Seating Chart confirm sub-dialog, Video Studio dialogs, and Brand Profile Editor overlays (keeping main Seating Chart printable)', () => {
    for (const file of ['seating_chart_source.jsx', 'seating_chart_module.js']) {
      const sc = read(file);
      expect(sc).toContain('no-print print:hidden fixed inset-0 z-[220] bg-black/40');
      // Main seating chart overlay (z-[210]) remains printable
      expect(sc).toContain('fixed inset-0 z-[210] bg-black/60');
      expect(sc).not.toContain('no-print print:hidden fixed inset-0 z-[210]');
    }

    const vs = read('video_studio_module.js');
    expect(vs).toContain("className: 'no-print print:hidden vs-root fixed inset-0 z-[200] flex items-center justify-center p-4'");
    expect(vs).toContain("className: 'no-print print:hidden fixed inset-0 z-[210] flex items-center justify-center p-4'");

    for (const file of ['brand_profile_editor_source.jsx', 'brand_profile_editor_module.js']) {
      const bp = read(file);
      expect(bp).toContain('no-print print:hidden fixed inset-0 z-[260] bg-black/50');
      expect(bp).toContain('no-print print:hidden fixed inset-0 z-[270] bg-black/60');
    }
  });
});
