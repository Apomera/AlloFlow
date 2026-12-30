import { describe, expect, it } from 'vitest';
import { indexOfOrThrow } from './helpers/anchored_slice.js';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { presentCopies } from './helpers/build_mirrors.js';

// 2026-12-14 (owner-approved): the export menu keeps one Document Builder entry,
// so the Builder has to make the format choice obvious. The choice now sits
// beside the export button it changes; on narrow headers, where that button is
// hidden, the same switch sits at the top of the Export menu.

const read = (file) => readFileSync(resolve(process.cwd(), file), 'utf8');
const source = read('view_export_preview_source.jsx');
const builds = presentCopies([
  'view_export_preview_module.js',
  'desktop/web-app/public/view_export_preview_module.js',
  'desktop/app-build/view_export_preview_module.js',
  'desktop/web-app/build/view_export_preview_module.js',
]).map((file) => ({ file, text: read(file) }));

const actionsStart = source.indexOf('<div className="builder-workspace-actions">');
const menuStart = source.indexOf('<details id="builder-export-menu"');
const header = source.slice(actionsStart, menuStart);
const menu = source.slice(menuStart, indexOfOrThrow(source, '</details>', { from: menuStart }));
const choicesStart = source.indexOf('const exportFormatChoices = [');
const switchCode = source.slice(choicesStart, indexOfOrThrow(source, 'const brandProfiles', { from: choicesStart }));

describe('Document Builder header format switch', () => {
  it('offers the four formats as one radio group, without Worksheet for a remediated document', () => {
    expect(choicesStart).toBeGreaterThan(-1);
    for (const mode of ['print', 'worksheet', 'html', 'slides']) expect(switchCode).toContain(`['${mode}', builderText(`);
    expect(switchCode).toContain(".filter(([mode]) => !isRemediationDocument || mode !== 'worksheet')");
    expect(switchCode).toContain('role="radiogroup"');
    expect(switchCode).toContain('onKeyDown={handleRadioGroupKeyDown}');
    expect(switchCode).toContain('role="radio" data-builder-format={mode} aria-checked={exportPreviewMode === mode}');
    expect(switchCode).toContain('tabIndex={exportPreviewMode === mode ? 0 : -1}');
  });

  it('changes the format the same way the settings panel does', () => {
    expect(switchCode).toContain('setExportPreviewMode(mode);');
    // A cloze worksheet is interactive only as HTML.
    expect(switchCode).toContain("clozeInteractive: mode === 'html'");
  });

  it('sits directly before the header export button, and again at the top of the Export menu', () => {
    const inHeader = header.indexOf("{renderFormatSwitch('header')}");
    expect(inHeader).toBeGreaterThan(-1);
    expect(header.indexOf('data-builder-export-primary')).toBeGreaterThan(inHeader);
    const inMenu = menu.indexOf("{renderFormatSwitch('menu')}");
    expect(inMenu).toBeGreaterThan(-1);
    expect(menu.indexOf('onClick={runExportFromPreview}')).toBeGreaterThan(inMenu);
  });

  it('shows the header copy when wide and the menu copy when narrow', () => {
    expect(source).toContain('.allo-docsuite .builder-format-switch-header { display:none; }');
    expect(source).toContain('.allo-docsuite .builder-format-switch-menu { display:flex; flex-wrap:wrap; }');
    const wide = source.slice(indexOfOrThrow(source, '.allo-docsuite .builder-format-switch-menu { display:flex'));
    expect(wide).toContain('.allo-docsuite .builder-format-switch-header { display:inline-flex; }');
    expect(wide).toContain('.allo-docsuite .builder-format-switch-menu { display:none; }');
  });

  it('is in every built copy', () => {
    expect(builds.length).toBeGreaterThan(0);
    for (const build of builds) {
      expect(build.text, build.file).toContain('data-builder-format-switch');
      expect(build.text, build.file).toContain('builder-format-switch-header');
    }
  });
});
