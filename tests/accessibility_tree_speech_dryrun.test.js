// Tests for Automated Accessibility-Tree & Math/Form Speech Dry Run
// (`desktop/mcp/accessibility_tree_speech_dryrun.cjs`) and context-aware
// `describeAndClassifyImages` prompt enrichment.

import { describe, it, expect } from 'vitest';
import { createRequire } from 'module';
import { loadAlloModule } from './setup.js';

const require = createRequire(import.meta.url);
const {
  auditSpokenMathLabel,
  analyzeAccessibilityTree,
} = require('../desktop/mcp/accessibility_tree_speech_dryrun.cjs');

describe('Automated Accessibility-Tree & Math/Form Speech Dry Run', () => {
  it('flags missing math speech, raw LaTeX leaks, unit artifacts, and particle-charge superscript bugs', () => {
    expect(auditSpokenMathLabel('')).toEqual(
      expect.arrayContaining([expect.objectContaining({ code: 'math-missing-speech', severity: 'fail' })])
    );
    expect(auditSpokenMathLabel('\\frac{a}{b}')).toEqual(
      expect.arrayContaining([expect.objectContaining({ code: 'math-raw-latex-leak', severity: 'fail' })])
    );
    expect(auditSpokenMathLabel('is less than 0.1 normal V')).toEqual(
      expect.arrayContaining([expect.objectContaining({ code: 'math-sre-normal-unit', severity: 'warn' })])
    );
    expect(auditSpokenMathLabel('e raised to the plus power e raised to the minus power arrow the plus power of pi')).toEqual(
      expect.arrayContaining([expect.objectContaining({ code: 'math-sre-charge-superscript', severity: 'warn' })])
    );
    expect(auditSpokenMathLabel('triangle x equals 5', '\\Delta x = 5')).toEqual(
      expect.arrayContaining([expect.objectContaining({ code: 'math-sre-delta-triangle', severity: 'warn' })])
    );
    expect(auditSpokenMathLabel('e plus e minus goes to pi plus pi minus gamma')).toEqual([]);
  });

  it('catches unlabeled controls, ungrouped radios, missing table headers, raw URLs, and placeholder alt text in AXTree', () => {
    const axNodes = [
      { nodeId: '1', role: { value: 'RootWebArea' }, name: { value: 'Form' }, childIds: ['2', '3', '4', '5', '6', '7', '8'] },
      { nodeId: '2', role: { value: 'heading' }, name: { value: 'Application' }, properties: [{ name: 'level', value: { value: 1 } }] },
      { nodeId: '3', role: { value: 'heading' }, name: { value: 'Skipped' }, properties: [{ name: 'level', value: { value: 3 } }] },
      { nodeId: '4', role: { value: 'textbox' }, name: { value: '' } },
      { nodeId: '5', role: { value: 'radio' }, name: { value: 'Yes' } },
      { nodeId: '6', role: { value: 'link' }, name: { value: 'https://www.portlandschools.org/apply' } },
      { nodeId: '7', role: { value: 'image' }, name: { value: 'IMG_2041.jpg' } },
      {
        nodeId: '8', role: { value: 'table' }, name: { value: '' }, childIds: ['8a', '8b'],
      },
      { nodeId: '8a', role: { value: 'row' }, childIds: ['8a1'] },
      { nodeId: '8a1', role: { value: 'cell' }, name: { value: 'A' } },
      { nodeId: '8b', role: { value: 'row' }, childIds: ['8b1'] },
      { nodeId: '8b1', role: { value: 'cell' }, name: { value: 'B' } },
    ];
    const rep = analyzeAccessibilityTree(axNodes, {
      mathItems: [{ ariaLabel: 'e raised to the plus power', latex: 'e^+' }],
    });
    expect(rep.status).toBe('failed');
    const codes = rep.findings.map((f) => f.code);
    expect(codes).toContain('heading-level-skip');
    expect(codes).toContain('unlabeled-form-control');
    expect(codes).toContain('ungrouped-radio-buttons');
    expect(codes).toContain('table-missing-headers');
    expect(codes).toContain('raw-url-link-name');
    expect(codes).toContain('suspicious-alt-text');
    expect(codes).toContain('math-speech-artifacts');
    expect(rep.scope).toContain('does not certify');
  });

  it('passes cleanly on well-structured accessible AXTree with named fieldset radios, table headers, and clean spoken math', () => {
    const axNodes = [
      { nodeId: '1', role: { value: 'RootWebArea' }, name: { value: 'Notice' }, childIds: ['2', '3', '4', '5'] },
      { nodeId: '2', role: { value: 'main' }, name: { value: '' }, childIds: ['2a', '2b'] },
      { nodeId: '2a', role: { value: 'heading' }, name: { value: 'Annual Notice' }, properties: [{ name: 'level', value: { value: 1 } }] },
      { nodeId: '2b', role: { value: 'heading' }, name: { value: 'Details' }, properties: [{ name: 'level', value: { value: 2 } }] },
      { nodeId: '3', role: { value: 'group' }, name: { value: 'Permission' }, childIds: ['3a', '3b'] },
      { nodeId: '3a', role: { value: 'radio' }, name: { value: 'Yes' } },
      { nodeId: '3b', role: { value: 'radio' }, name: { value: 'No' } },
      { nodeId: '4', role: { value: 'table' }, name: { value: 'Budget Summary' }, childIds: ['4a', '4b'] },
      { nodeId: '4a', role: { value: 'row' }, childIds: ['4a1'] },
      { nodeId: '4a1', role: { value: 'columnheader' }, name: { value: 'Line' } },
      { nodeId: '4b', role: { value: 'row' }, childIds: ['4b1'] },
      { nodeId: '4b1', role: { value: 'cell' }, name: { value: '$100' } },
      { nodeId: '5', role: { value: 'link' }, name: { value: 'Portland Public Schools website' } },
    ];
    const rep = analyzeAccessibilityTree(axNodes, {
      mathItems: [{ ariaLabel: 'x equals negative b over 2 a', latex: 'x = -\\frac{b}{2a}' }],
    });
    expect(rep.status).toBe('passed');
    expect(rep.failCount).toBe(0);
    expect(rep.warnCount).toBe(0);
    expect(rep.sampleTranscript.length).toBeGreaterThan(0);
  });

  it('passes surrounding document context (title, heading, caption, paragraph) into describeAndClassifyImages vision prompt', async () => {
    loadAlloModule('doc_pipeline_module.js');
    const capturedPrompts = [];
    const pipeline = window.AlloModules.createDocPipeline({
      callGemini: async () => '{}',
      callGeminiVision: async (prompt) => {
        capturedPrompts.push(String(prompt || ''));
        return JSON.stringify({ kind: 'photo', alt: 'Casco Bay High School students testing water quality.' });
      },
      callImagen: async () => null,
      addToast: () => {},
      t: (k) => k,
      isRtlLang: () => false,
      updateExportPreview: () => {},
      getDefaultTitle: () => 'Document',
      state: {},
    });
    const samplePng = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
    const html = [
      '<!DOCTYPE html><html lang="en"><head><title>FPPS 2026 Annual Report</title></head><body><main>',
      '<h1>FPPS 2026 Annual Report</h1>',
      '<h2>Casco Bay High School Water Expedition</h2>',
      '<p>Tenth-grade students sampled water clarity in Back Cove with science teachers.</p>',
      '<figure><img src="' + samplePng + '" alt=""><figcaption>Field science session at Back Cove.</figcaption></figure>',
      '</main></body></html>',
    ].join('\n');
    const res = await pipeline.describeAndClassifyImages(html, { cap: 2 });
    expect(res.visionCalls).toBe(1);
    expect(capturedPrompts.length).toBe(1);
    expect(capturedPrompts[0]).toContain('DOCUMENT CONTEXT');
    expect(capturedPrompts[0]).toContain('FPPS 2026 Annual Report');
    expect(capturedPrompts[0]).toContain('Casco Bay High School Water Expedition');
    expect(capturedPrompts[0]).toContain('Field science session at Back Cove.');
    expect(capturedPrompts[0]).toContain('Tenth-grade students sampled water clarity');
    expect(capturedPrompts[0]).toContain('NEVER invent details not shown in the pixels');
  });
});
