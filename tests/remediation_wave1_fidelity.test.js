import { afterAll, describe, expect, it } from 'vitest';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ROOT = process.cwd();
const { snapshotInputs, compareIdentity, isTransientTempFile } = require('../dev-tools/remediation_validation_identity.cjs');
const NodeExporters = require('../desktop/mcp/remediation_node_exporters.cjs');

afterAll(() => NodeExporters.resetNodeExporterCache());

describe('Wave 1 validation identity & build hygiene', () => {
  it('ignores transient dotfiles/temp files such as .hermes-tmp.* without dropping real project dotfiles', () => {
    const scratch = fs.mkdtempSync(path.join(os.tmpdir(), 'remediation-identity-tmp-'));
    try {
      fs.mkdirSync(path.join(scratch, 'remediation_modules', 'view'), { recursive: true });
      fs.mkdirSync(path.join(scratch, 'plugins', '.claude-plugin'), { recursive: true });
      fs.writeFileSync(path.join(scratch, 'remediation_modules', 'view', '03_part.js'), 'const x = 1;');
      fs.writeFileSync(path.join(scratch, 'plugins', '.claude-plugin', 'plugin.json'), '{"name":"ok"}');
      fs.writeFileSync(path.join(scratch, 'plugins', '.gitattributes'), '* text=auto');

      const baseline = {
        inputSha256: snapshotInputs(scratch, ['remediation_modules', 'plugins']),
        tools: { node: 'test' },
        gitHead: 'abc',
      };
      expect(Object.keys(baseline.inputSha256)).toEqual([
        'plugins/.claude-plugin/plugin.json',
        'plugins/.gitattributes',
        'remediation_modules/view/03_part.js',
      ]);

      // Adding, editing, or deleting transient temp files must leave snapshot identity unchanged.
      const tempFiles = [
        path.join(scratch, 'remediation_modules', 'view', '.hermes-tmp.MLh1lu'),
        path.join(scratch, 'remediation_modules', 'view', '.tmp.scratch'),
        path.join(scratch, 'remediation_modules', 'view', '.03_part.js.swp'),
        path.join(scratch, 'remediation_modules', 'view', '03_part.js.build-999.tmp'),
        path.join(scratch, 'remediation_modules', 'view', '03_part.js.mirror-12-abcdef012345'),
        path.join(scratch, 'remediation_modules', 'view', '.DS_Store'),
      ];
      for (const file of tempFiles) fs.writeFileSync(file, 'ephemeral');
      const withTemps = {
        ...baseline,
        inputSha256: snapshotInputs(scratch, ['remediation_modules', 'plugins']),
      };
      expect(compareIdentity(baseline, withTemps)).toEqual({
        changedInputs: [],
        toolsChanged: false,
        gitHeadChanged: false,
        gitHeadVerified: true,
      });

      // Editing a real project dotfile inside a watched tree MUST still be detected.
      fs.writeFileSync(path.join(scratch, 'plugins', '.claude-plugin', 'plugin.json'), '{"name":"edited"}');
      const afterDotfileEdit = {
        ...baseline,
        inputSha256: snapshotInputs(scratch, ['remediation_modules', 'plugins']),
      };
      expect(compareIdentity(baseline, afterDotfileEdit).changedInputs).toEqual(['plugins/.claude-plugin/plugin.json']);
      expect(isTransientTempFile('.hermes-tmp.MLh1lu')).toBe(true);
      expect(isTransientTempFile('.claude-plugin')).toBe(false);
    } finally {
      fs.rmSync(scratch, { recursive: true, force: true });
    }
  });

  it('excludes any orphan .hermes-tmp.* files from live remediation_modules identity snapshots', () => {
    const snap = snapshotInputs(ROOT, ['remediation_modules']);
    const keys = Object.keys(snap);
    expect(keys.length).toBeGreaterThan(5);
    expect(keys.some((k) => /\.hermes-tmp/i.test(k))).toBe(false);
  });

  it('passes view and split-pipeline build --check including optional desktop build mirrors', () => {
    expect(() => execFileSync(process.execPath, [path.join(ROOT, '_build_view_pdf_audit_module.js'), '--check'], { stdio: 'pipe' })).not.toThrow();
    expect(() => execFileSync(process.execPath, [path.join(ROOT, 'dev-tools/build_doc_pipeline_browser.cjs'), '--check'], { stdio: 'pipe' })).not.toThrow();
  }, 60000);
});

describe('Wave 1 recovery harness and alt-format fidelity contracts', () => {
  it('remediation_batch_recovery.spec.ts loads built doc_pipeline_browser_module.js instead of slicing source with new Function', () => {
    const spec = fs.readFileSync(path.join(ROOT, 'tests/e2e/remediation_batch_recovery.spec.ts'), 'utf8');
    expect(spec).toContain('doc_pipeline_browser_module.js');
    expect(spec).not.toContain('doc_pipeline_source.jsx');
    expect(spec).not.toContain('AlloFlowANTI.txt');
    expect(spec).not.toMatch(/\bnew Function\b/);
  });

  it('publishes brailleOmissionSummary on both document_exporters_module.js and view_pdf_audit_module.js', () => {
    const expCode = fs.readFileSync(path.join(ROOT, 'document_exporters_module.js'), 'utf8');
    const win = { AlloModules: {}, DOMParser, XMLSerializer, console: { log() {}, warn() {}, error() {} } };
    const ctx = vm.createContext({ window: win, self: win, DOMParser, XMLSerializer, console: win.console });
    vm.runInContext(expCode, ctx, { filename: 'document_exporters_module.js' });

    const alt = win.AlloModules.AltFormatExports;
    expect(typeof alt.brailleOmissionSummary).toBe('function');

    const arabicSummary = alt.brailleOmissionSummary('<!doctype html><html lang="ar"><body><p>مرحبا بالعالم</p></body></html>');
    expect(arabicSummary).toMatchObject({
      hasOmissions: true,
      hasNonLatinOmissions: true,
      droppedCount: 12,
      nonLatinDroppedCount: 12,
      nonLatinScripts: ['Arabic'],
    });
    expect(arabicSummary.recommendedAlternatives).toEqual(expect.arrayContaining(['Tagged HTML', 'Accessible Word (DOCX)', 'EPUB 3', 'Audio Narration']));
    expect(arabicSummary.warningText).toContain('Arabic (12)');
    expect(arabicSummary.warningText).toContain('-REVIEW.brf');

    const cleanSummary = alt.brailleOmissionSummary('<!doctype html><html lang="en"><body><p>Café 2026</p></body></html>');
    expect(cleanSummary).toMatchObject({
      hasOmissions: false,
      hasNonLatinOmissions: false,
      droppedCount: 0,
      nonLatinDroppedCount: 0,
      scripts: [],
      recommendedAlternatives: [],
      warningText: '',
    });

    const entityArabicSummary = alt.brailleOmissionSummary('<!doctype html><html lang="en"><body><p>Frost &#x0628;&#1605;</p></body></html>');
    expect(entityArabicSummary).toMatchObject({
      hasOmissions: true,
      hasNonLatinOmissions: true,
      droppedCount: 2,
      nonLatinDroppedCount: 2,
      nonLatinScripts: ['Arabic'],
    });

    const viewSrc = fs.readFileSync(path.join(ROOT, 'view_pdf_audit_source.jsx'), 'utf8');
    expect(viewSrc).toContain('!/[^\\x00-\\x7F]|&#/.test(html)');
    expect(viewSrc).toContain('id="allo-braille-omission-warning"');
    expect(viewSrc).toContain('aria-describedby={brailleOmissionSummary ? \'allo-braille-omission-warning\' : undefined}');
    expect(viewSrc).toContain('Download -REVIEW.brf anyway');
    expect(viewSrc).toContain('Repeat table row &amp; column headers');
  });
});
