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
  it('protects checkboxes, radios, RTL popovers/switches, and Live session Leave button', () => {
    expect(source).toContain('.allo-header-sheet input:is([type="checkbox"], [type="radio"]) { flex: 0 0 auto; width: 16px; height: 16px; min-width: 16px; min-height: 16px; }');
    expect(source).toContain('[dir="rtl"] .allo-header-sheet.right-4 { right: auto; left: 1rem; }');
    expect(source).toContain('[dir="rtl"] [data-switch-track="true"] > [data-switch-thumb="true"].left-6 { left: auto; right: 1.5rem; }');
    expect(source).toContain('.allo-header-sheet button)');
    expect(source).toContain("ms-auto min-h-11 rounded-lg border px-2.5 py-1.5 text-xs font-bold");
    const misc = fs.readFileSync('view_misc_panels_source.jsx', 'utf8').replace(/\r\n/g, '\n');
    const hdrNorm = source.replace(/\r\n/g, '\n');
    const readTagFrom = (txt, start) => {
      let i = start, depth = 0, quote = '';
      while (i < txt.length) {
        const ch = txt[i];
        if (quote) { if (ch === '\\') i++; else if (ch === quote) quote = ''; }
        else if (ch === '"' || ch === "'") quote = ch;
        else if (ch === '{') depth++;
        else if (ch === '}') depth = Math.max(0, depth - 1);
        else if (ch === '>' && depth === 0 && txt[i - 1] !== '=') return txt.slice(start, i + 1);
        i++;
      }
      return txt.slice(start, start + 240);
    };
    const modalTags = [];
    for (const txt of [hdrNorm, misc]) {
      for (const m of txt.matchAll(/(?<!\[)aria-modal="true"/g)) {
        const start = Math.max(
          txt.lastIndexOf('<div ', m.index),
          txt.lastIndexOf('<div\n', m.index),
          txt.lastIndexOf('<section ', m.index),
          txt.lastIndexOf('<section\n', m.index)
        );
        if (start >= 0 && m.index - start < 900) modalTags.push(readTagFrom(txt, start));
      }
    }
    expect(modalTags.length).toBe(14);
    for (const tag of modalTags) {
      expect(tag, tag.slice(0, 120)).toMatch(/role="(?:dialog|alertdialog)"/);
      expect(tag, tag.slice(0, 120)).toMatch(/aria-(?:labelledby|label)=/);
    }
    const miscInputs = [...misc.matchAll(/<input\b/g)]
      .map((m) => readTagFrom(misc, m.index))
      .filter((tag) => /type="(?:checkbox|radio)"/.test(tag));
    expect(miscInputs.length).toBe(10);
    for (const inp of miscInputs) {
      expect(inp, inp.slice(0, 120)).toContain('shrink-0');
    }
  });
  it('keeps custom-language reflow, retry hover contrast, contrast active states, and Piper aria-labels aligned', () => {
    expect(source).toContain('.allo-expanded-lang [data-ui-language-selector] > div:has(select) { flex-wrap: wrap; min-width: 0; max-width: 100%; }');
    expect(source).toContain('.allo-expanded-lang [data-ui-language-selector] div:has(> select) { flex: 1 1 100%; min-width: 0; max-width: 100%; }');
    expect(source).toContain('.allo-header-sheet [data-help-key="header_settings_text_size"] > button { min-width: 44px; min-height: 44px; display: inline-flex; align-items: center; justify-content: center; }');
    expect(source).toContain('.allo-expanded-lang [data-ui-language-selector] div:has(> [data-help-key="ui_lang_manual_input"]) { flex: 1 1 11rem; min-width: 0; max-width: 100%; }');
    expect(source).toContain('html:not(.dark):not(.theme-dark):not(.theme-contrast) .allo-premium-header[data-header-theme="light"] .allo-expanded-lang [data-ui-lang-status-notice] button:hover:not(:disabled) { background: #fcd34d !important; color: #451a03 !important; }');
    expect(source).toContain('.allo-expanded-lang [data-ui-lang-status-notice] button:hover:not(:disabled) { background: #334155 !important; color: #ffffff !important; border-color: #94a3b8 !important; }');
    expect(source).not.toContain('.allo-expanded-shell .allo-expanded-lang [data-ui-lang-status-notice] button { color: #78350f !important; }');
    expect(source).toContain('.allo-premium-header[data-header-theme="contrast"] .allo-expanded-lang [data-ui-lang-status-notice] { background: #000000 !important; border: 2px solid #facc15 !important; color: #facc15 !important; }');
    expect(source).toContain('.allo-expanded-actions-right { flex: 1 1 28rem; min-width: min(100%, 28rem); max-width: 100%;');
    expect(source).toContain('[aria-labelledby="header-documents-dialog-title"],[aria-labelledby="header-share-students-title"],[data-live-status-dialog],[aria-labelledby="header-join-session-title"],[aria-labelledby="header-setup-options-title"]) :focus-visible { outline: 3px solid #ffff00 !important;');
    expect(source).toContain('[aria-current="page"],[aria-haspopup][aria-expanded="true"]');
    expect(source).toContain(':not([aria-current="page"]):not([aria-haspopup][aria-expanded="true"]):not(:disabled)');
    expect(source).toContain("voiceText('piper_downloading_aria', 'Downloading offline ' + localizedLabel + ' voice', { lang: localizedLabel })");
    expect(source).toContain("voiceText('voice_piper_remove', 'Remove offline ' + localizedLabel + ' voice', { lang: localizedLabel })");
    expect(source).toContain("voiceText('piper_download_btn', 'Download offline ' + localizedLabel + ' voice', { lang: localizedLabel })");
    expect(source).toContain('<pre dir="ltr" data-voice-diagnostics-output="" className={`text-left text-xs leading-snug whitespace-pre-wrap break-all max-h-40 overflow-y-auto p-1.5 rounded border ${_skin.field}`}>{diagText}</pre>');
    expect(source).toContain('id="header-join-host-id"');
    expect(source).toContain('min-h-11 text-xs border rounded-xl p-2');
    expect(source).toContain('.allo-header-sheet [data-header-join-submit]:disabled { background: #000 !important; color: #cbd5e1 !important; border: 2px dashed #94a3b8 !important; opacity: 1 !important; }');
  });
});
