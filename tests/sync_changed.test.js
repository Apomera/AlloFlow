import { describe, expect, it } from 'vitest';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { planSync } = require('../dev-tools/sync_changed.cjs');

describe('dev-tools/sync_changed.cjs', () => {
  it('plans builds, mirrors, and checks for standard view sources, first-wave sources, pipeline parts, and direct modules', () => {
    const plan = planSync([
      'view_faq_source.jsx',
      'host_handlers_source.jsx',
      'remediation_modules/pipeline/05_resource_and_pack_generators.js',
      'firestore_sync_module.js',
      'export_source.jsx',
    ]);

    expect(plan.builds.map((b) => b.cmd.join(' '))).toEqual([
      '_build_view_faq_module.js',
      '_build_first_wave_view_modules.js HostHandlers',
      '_build_doc_pipeline_module.js',
      '_build_export_module.js',
    ]);
    expect(plan.mirrors).toEqual(
      expect.arrayContaining([
        'firestore_sync_module.js',
        'view_faq_module.js',
        'host_handlers_module.js',
        'doc_pipeline_module.js',
        'export_module.js',
      ])
    );
    expect(plan.checks.map((c) => c.id)).toEqual(
      expect.arrayContaining(['doc_pipeline_check', 'view_props', 'free_vars'])
    );
    expect(plan.warnings).toEqual([]);
  });

  it('resolves secondary first-wave helper sources to their owning build', () => {
    const plan = planSync(['word_sounds_readiness_contract.js']);
    expect(plan.builds.map((b) => b.cmd.join(' '))).toEqual([
      '_build_first_wave_view_modules.js HostHandlers',
    ]);
    expect(plan.mirrors).toEqual(['host_handlers_module.js']);
  });

  it('warns without overwriting if generated doc_pipeline_source.jsx is edited directly', () => {
    const plan = planSync(['doc_pipeline_source.jsx']);
    expect(plan.builds).toEqual([]);
    expect(plan.warnings.some((w) => w.includes('doc_pipeline_source.jsx is generated'))).toBe(true);
  });

  it('warns on one-sided App.jsx <-> AlloFlowANTI.txt edits and queues anti-canvas compile check', () => {
    const oneSided = planSync(['desktop/web-app/src/App.jsx']);
    expect(oneSided.warnings.some((w) => w.includes('AlloFlowANTI.txt'))).toBe(true);
    expect(oneSided.checks.map((c) => c.id)).toContain('anti_canvas_compile');

    const both = planSync(['desktop/web-app/src/App.jsx', 'AlloFlowANTI.txt']);
    expect(both.warnings).toEqual([]);
    expect(both.checks.map((c) => c.id)).toContain('anti_canvas_compile');
  });

  it('flags source-pair drift check and never includes blocked shell files in mirrors', () => {
    const plan = planSync(['games_source.jsx', 'index.html', 'package.json']);
    expect(plan.checks.map((c) => c.id)).toContain('source_pair_drift');
    expect(plan.mirrors).toContain('games_module.js');
    expect(plan.mirrors).not.toContain('index.html');
    expect(plan.mirrors).not.toContain('package.json');
  });
});
