// Document Builder picture labels (2026-12-10). The export tags every Visual Panel label,
// anchor and leader line. The builder's "Adjust labels" dialog moves them and saves the result
// through the app's own resource updater, so the app, the preview and later exports agree.
import { beforeAll, describe, expect, it } from 'vitest';
import { sliceBetween } from './helpers/anchored_slice.js';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { loadAlloModule } from './setup.js';

const require = createRequire(import.meta.url);
const PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
const GIF = 'data:image/gif;base64,R0lGODlhAQABAAAAACw=';
const read = (file) => readFileSync(resolve(process.cwd(), file), 'utf8');
const parse = (html) => new DOMParser().parseFromString(html, 'text/html');

let pipeline;
let helpers;

beforeAll(() => {
  global.React = window.React = require(resolve(process.cwd(), 'desktop/web-app/node_modules/react'));
  loadAlloModule('doc_pipeline_module.js');
  loadAlloModule('view_export_preview_module.js');
  pipeline = window.AlloModules.createDocPipeline({
    callGemini: async () => '{}', callGeminiVision: async () => '{}', callImagen: async () => null,
    addToast: () => {}, t: (k) => k, isRtlLang: () => false, updateExportPreview: () => {},
    getDefaultTitle: (t) => t, state: { currentUiLanguage: 'English', leveledTextLanguage: 'English' },
  });
  helpers = window.AlloModules.ExportPreviewHelpers;
});

const makeItem = () => ({
  id: 'vp-7', type: 'image', title: 'Plant cell',
  data: {
    visualPlan: {
      title: 'Plant cell',
      panels: [
        { imageUrl: PNG, caption: 'Cell', labels: [{ text: 'Nucleus', position: 'top-left', anchorX: 40, anchorY: 45 }, { text: 'Wall', position: 'bottom-right' }] },
        { imageUrl: GIF, caption: 'Leaf', labels: [{ text: 'Stoma', position: 'center', anchorX: 20, anchorY: 80 }] },
      ],
    },
    annotations: { userLabels: { 0: [{ id: 1765000000000, text: 'Membrane', x: 70, y: 20, anchorX: 55, anchorY: 50 }] } },
  },
});
// The resource body is the non-key copy; a key copy of a picture holds only the Label Challenge answers.
const render = (item) => parse(pipeline.generateResourceHTML(item, false, {}, { isWorksheet: false }));

describe('export tags picture labels so the builder can move them', () => {
  it('names the resource and panel on each figure, and the kind, key and anchor on each label', () => {
    const panels = [...render(makeItem()).querySelectorAll('figure.vp-panel')];
    expect(panels.map((p) => [p.getAttribute('data-vp-item'), p.getAttribute('data-vp-panel')])).toEqual([['vp-7', '0'], ['vp-7', '1']]);
    const nucleus = panels[0].querySelector('.vp-label[data-vp-label="ai"][data-vp-key="0"]');
    expect(nucleus.textContent).toBe('Nucleus');
    expect([nucleus.getAttribute('data-vp-ax'), nucleus.getAttribute('data-vp-ay')]).toEqual(['40', '45']);
    const wall = panels[0].querySelector('.vp-label[data-vp-label="ai"][data-vp-key="1"]');
    expect(wall.textContent).toBe('Wall');
    expect(wall.hasAttribute('data-vp-ax')).toBe(false);
    const membrane = panels[0].querySelector('.vp-label-user[data-vp-label="user"][data-vp-key="1765000000000"]');
    expect(membrane.textContent).toBe('Membrane');
    expect([membrane.getAttribute('data-vp-ax'), membrane.getAttribute('data-vp-ay')]).toEqual(['55', '50']);
  });

  it('gives each leader line and dot the identity of its label', () => {
    const panel = render(makeItem()).querySelector('figure.vp-panel');
    const aiLine = panel.querySelector('svg.vp-leader line[data-vp-label="ai"][data-vp-key="0"]');
    expect([aiLine.getAttribute('x2'), aiLine.getAttribute('y2')]).toEqual(['40', '45']);
    expect(panel.querySelector('svg.vp-leader circle[data-vp-label="ai"][data-vp-key="0"]')).not.toBeNull();
    const userLine = panel.querySelector('svg.vp-leader line[data-vp-label="user"][data-vp-key="1765000000000"]');
    expect([userLine.getAttribute('x1'), userLine.getAttribute('y1'), userLine.getAttribute('x2'), userLine.getAttribute('y2')]).toEqual(['70', '20', '55', '50']);
  });

  it('still shows a repeated picture once and records every panel it stands for', () => {
    const item = makeItem();
    item.data.annotations = {};
    item.data.visualPlan.panels = [
      { imageUrl: PNG, alt: 'Plant cell diagram', caption: 'First idea', labels: [{ text: 'Nucleus', position: 'top-left' }] },
      { imageUrl: PNG, alt: 'Plant cell diagram', caption: 'Second idea', labels: [{ text: 'Nucleus', position: 'top-left' }] },
      { imageUrl: PNG, alt: 'Plant cell diagram', caption: 'Third idea', labels: [{ text: 'Nucleus', position: 'top-left' }] },
    ];
    const figures = [...render(item).querySelectorAll('figure.vp-panel')];
    expect(figures.length).toBe(1);
    expect([figures[0].getAttribute('data-vp-panel'), figures[0].getAttribute('data-vp-also')]).toEqual(['0', '1,2']);
    expect(figures[0].textContent).toContain('Second idea');
    expect(figures[0].textContent).toContain('Third idea');
  });

  it('does not make Label Challenge pins adjustable in a student copy', () => {
    const item = makeItem();
    item.data.annotations.challengeActive = true;
    const doc = render(item);
    expect(doc.querySelectorAll('.vp-label-blank').length).toBeGreaterThan(0);
    expect(doc.querySelectorAll('.vp-label[data-vp-label]').length).toBe(0);
  });
});

describe('moved labels are saved in the fields the Visual Panel uses', () => {
  const change = (labels, panels = [0]) => ({ panels, labels });

  it('writes an AI label position and anchor, and leaves other labels alone', () => {
    const item = makeItem();
    const next = helpers.applyVisualLabelChange(item, change([{ kind: 'ai', key: '0', x: 31.26, y: 12, anchorX: 44, anchorY: 48.04 }]));
    expect(next).not.toBe(item);
    expect(next.data.annotations.aiLabelPositions).toEqual({ '0-0': { left: '31.3%', top: '12%' } });
    expect(next.data.annotations.aiLabelAnchors).toEqual({ '0-0': { x: 44, y: 48 } });
    expect(next.data.annotations.userLabels).toEqual(item.data.annotations.userLabels);
    expect(typeof next.data.annotations.labelSyncRev).toBe('number');
    expect(item.data.annotations.aiLabelPositions).toBeUndefined();
  });

  it('updates a teacher label by id and keeps its text', () => {
    const next = helpers.applyVisualLabelChange(makeItem(), change([{ kind: 'user', key: '1765000000000', x: 64, y: 30, anchorX: 50, anchorY: 52 }]));
    expect(next.data.annotations.userLabels[0]).toEqual([{ id: 1765000000000, text: 'Membrane', x: 64, y: 30, anchorX: 50, anchorY: 52 }]);
  });

  it('saves an anchor on its own, leaving the label where the app placed it', () => {
    const next = helpers.applyVisualLabelChange(makeItem(), change([
      { kind: 'ai', key: '1', x: null, y: null, anchorX: 88, anchorY: 70 },
      { kind: 'user', key: '1765000000000', x: null, y: null, anchorX: 51, anchorY: 49 },
    ]));
    expect(next.data.annotations.aiLabelPositions).toEqual({});
    expect(next.data.annotations.aiLabelAnchors).toEqual({ '0-1': { x: 88, y: 70 } });
    expect(next.data.annotations.userLabels[0]).toEqual([{ id: 1765000000000, text: 'Membrane', x: 70, y: 20, anchorX: 51, anchorY: 49 }]);
  });

  it('applies one move to every panel a merged picture stands for', () => {
    const item = makeItem();
    item.data.visualPlan.panels = [0, 1, 2].map(() => ({ imageUrl: PNG, caption: 'Idea', labels: [{ text: 'Nucleus', position: 'top-left' }] }));
    const next = helpers.applyVisualLabelChange(item, change([{ kind: 'ai', key: '0', x: 20, y: 25, anchorX: null, anchorY: null }], [0, 1, 2]));
    expect(Object.keys(next.data.annotations.aiLabelPositions)).toEqual(['0-0', '1-0', '2-0']);
    expect(next.data.annotations.aiLabelAnchors).toEqual({});
  });

  it('ignores labels it cannot place and resources that are not pictures', () => {
    const item = makeItem();
    expect(helpers.applyVisualLabelChange(item, change([{ kind: 'ai', key: '9', x: 10, y: 10 }]))).toBe(item);
    expect(helpers.applyVisualLabelChange(item, change([{ kind: 'ai', key: '0-1', x: 10, y: 10 }]))).toBe(item);
    expect(helpers.applyVisualLabelChange(item, change([{ kind: 'user', key: 'nope', x: 10, y: 10 }]))).toBe(item);
    expect(helpers.applyVisualLabelChange(item, change([{ kind: 'ai', key: '0', x: 'left', y: 10 }]))).toBe(item);
    const quiz = { id: 'q', type: 'quiz', data: {} };
    expect(helpers.applyVisualLabelChange(quiz, change([{ kind: 'ai', key: '0', x: 10, y: 10 }]))).toBe(quiz);
  });

  it('round trip: the next export draws the saved positions', () => {
    const next = helpers.applyVisualLabelChange(makeItem(), change([
      { kind: 'ai', key: '0', x: 30, y: 12, anchorX: 62, anchorY: 58 },
      { kind: 'user', key: '1765000000000', x: 80, y: 40, anchorX: 50, anchorY: 52 },
    ]));
    const panel = render(next).querySelector('figure.vp-panel');
    const nucleus = panel.querySelector('.vp-label[data-vp-label="ai"][data-vp-key="0"]');
    expect([nucleus.style.left, nucleus.style.top]).toEqual(['30%', '12%']);
    const line = panel.querySelector('svg.vp-leader line[data-vp-label="ai"][data-vp-key="0"]');
    expect([line.getAttribute('x1'), line.getAttribute('y1'), line.getAttribute('x2'), line.getAttribute('y2')]).toEqual(['30', '12', '62', '58']);
    const membrane = panel.querySelector('.vp-label[data-vp-label="user"]');
    expect([membrane.style.left, membrane.style.top]).toEqual(['80%', '40%']);
  });
});

describe('builder wiring', () => {
  const preview = read('view_export_preview_source.jsx');

  it('tags the dialog and its floating button as editor chrome, so every export strips them', () => {
    const start = preview.indexOf('const _openVisualLabelAdjust = (panel) => {');
    const dialog = sliceBetween(preview, 'const _openVisualLabelAdjust = (panel) => {', "doc.addEventListener('alloflow-builder-adjust-labels'", { file: 'view_export_preview_source.jsx' });
    expect(start).toBeGreaterThan(-1);
    expect(dialog).toContain("overlay.setAttribute('data-allo-crop-ui', '1')");
    expect(dialog).toContain("overlay.setAttribute('aria-modal', 'true')");
    expect(preview).toContain("adjust.setAttribute('data-allo-crop-ui', '1')");
  });

  it('saves through the host resource updater and skips the refresh that save triggers', () => {
    expect(preview).toContain('save(itemId, (resource) => _applyVisualLabelChange(resource, change)) === true');
    expect(preview).toContain("iframe.__alloOnUpdateResource = typeof props.onUpdateResource === 'function' ? props.onUpdateResource : null;");
    expect(preview).toContain('const _vs = iframe.__alloVpSyncState;');
    expect(read('AlloFlowANTI.txt')).toContain('exportPreviewSource, builderWorkspaceMode, setBuilderWorkspaceMode, onUpdateResource,');
  });

  it('treats an unsaved move as a manual edit of the document', () => {
    expect(preview).toContain('if (!saved || wasEdited) _builderDispatchSuggestionInput(doc);');
  });

  it('lets a mounted Visual Panel adopt positions saved from the builder', () => {
    const panel = read('visual_panel_source.jsx');
    expect(panel).toContain('const labelSyncRev = initialAnnotations?.labelSyncRev;');
    expect(panel).toContain("setAiLabelAnchors(prev => ({ ...prev, ...(initialAnnotations?.aiLabelAnchors || {}) }));");
  });

  it('registers every dialog string, word for word', () => {
    const strings = JSON.parse(read('ui_strings.js')).export_preview;
    const pairs = [...preview.matchAll(/_vpT\('export_preview\.(vp_adjust_[a-z_]+)',\s*'((?:[^'\\]|\\.)*)'/g)];
    expect(pairs.length).toBeGreaterThanOrEqual(18);
    pairs.forEach(([, key, english]) => expect(strings[key], key).toBe(english.replace(/\\'/g, "'")));
  });
});
