import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { loadAlloModule } from './setup.js';

let executeExportFromPreview;

beforeAll(() => {
  loadAlloModule('export_handlers_module.js');
  executeExportFromPreview = window.AlloModules.ExportHandlers.executeExportFromPreview;
});

beforeEach(() => {
  window.AlloFlowUX = { toast: vi.fn() };
});

function previewDoc() {
  const doc = document.implementation.createHTMLDocument('Builder handoff');
  doc.body.innerHTML = '<main><h1>Short valid document</h1><p>Ready.</p></main>';
  return doc;
}

function deps(overrides = {}) {
  return {
    _docPipeline: {},
    addToast: vi.fn(),
    t: (key) => key,
    exportPreviewMode: 'print',
    exportPreviewRef: { current: { contentDocument: previewDoc() } },
    generateFullPackHTML: () => '<!doctype html><html><body><main>Fallback</main></body></html>',
    getExportableHistory: () => [],
    getSkippedResources: () => [],
    sourceTopic: 'Topic',
    studentResponses: {},
    exportConfig: {},
    history: [],
    setShowExportPreview: vi.fn(),
    handleExportSlides: vi.fn(),
    ...overrides,
  };
}

describe('Document Builder export handoff', () => {
  it('keeps the Builder open when the print popup is blocked', async () => {
    const d = deps();
    const open = vi.spyOn(window, 'open').mockReturnValue(null);
    // fec534c0da: a blocked pop-up first tries a printable-HTML download; take that away so the handoff truly fails.
    const createObjectURL = URL.createObjectURL;
    URL.createObjectURL = undefined;
    try {
      const ok = await executeExportFromPreview(d);
      expect(ok).toBe(false);
      expect(d.setShowExportPreview).not.toHaveBeenCalled();
      expect(window.AlloFlowUX.toast).toHaveBeenCalled();
    } finally { URL.createObjectURL = createObjectURL; }
    open.mockRestore();
  });

  it('closes through the supplied canonical setter after print handoff succeeds', async () => {
    const popup = { document: { doctype: {}, replaceChild: vi.fn() }, print: vi.fn() };
    const open = vi.spyOn(window, 'open').mockReturnValue(popup);
    const d = deps();
    const ok = await executeExportFromPreview(d);
    expect(ok).toBe(true);
    expect(popup.document.replaceChild).toHaveBeenCalled();
    expect(d.setShowExportPreview).toHaveBeenCalledWith(false);
    open.mockRestore();
  });

  it('waits for popup fonts and image decoding before opening print', async () => {
    let resolveFonts;
    let imageLoad;
    const decode = vi.fn().mockResolvedValue(undefined);
    const image = {
      complete: false,
      decode,
      addEventListener: vi.fn((type, handler) => { if (type === 'load') imageLoad = handler; }),
    };
    const popup = {
      document: {
        doctype: {}, replaceChild: vi.fn(),
        close: vi.fn(),
        readyState: 'complete',
        fonts: { ready: new Promise((resolve) => { resolveFonts = resolve; }) },
        images: [image],
      },
      requestAnimationFrame: vi.fn((callback) => callback()),
      focus: vi.fn(),
      print: vi.fn(),
    };
    const open = vi.spyOn(window, 'open').mockReturnValue(popup);

    const pending = executeExportFromPreview(deps());
    await Promise.resolve();
    expect(popup.print).not.toHaveBeenCalled();

    resolveFonts();
    imageLoad();
    await expect(pending).resolves.toBe(true);
    expect(decode).toHaveBeenCalledOnce();
    expect(image.loading).toBe('eager');
    expect(popup.focus).toHaveBeenCalledBefore(popup.print);
    open.mockRestore();
  });

  it('still opens print but clearly warns when an image fails to load', async () => {
    let imageError;
    const popup = {
      document: {
        doctype: {}, replaceChild: vi.fn(),
        close: vi.fn(),
        readyState: 'complete',
        fonts: { ready: Promise.resolve() },
        images: [{
          complete: false,
          addEventListener: vi.fn((type, handler) => { if (type === 'error') imageError = handler; }),
        }],
      },
      requestAnimationFrame: vi.fn((callback) => callback()),
      focus: vi.fn(),
      print: vi.fn(),
    };
    const open = vi.spyOn(window, 'open').mockReturnValue(popup);
    const pending = executeExportFromPreview(deps());
    await Promise.resolve();
    imageError();
    await expect(pending).resolves.toBe(true);
    expect(popup.print).toHaveBeenCalledOnce();
    expect(window.AlloFlowUX.toast).toHaveBeenCalledWith(expect.stringContaining('fonts or images were still loading'), 'info');
    open.mockRestore();
  });

  it('does not close when an asynchronous slide export fails', async () => {
    const d = deps({ exportPreviewMode: 'slides', handleExportSlides: vi.fn().mockRejectedValue(new Error('slide failure')) });
    await expect(executeExportFromPreview(d)).rejects.toThrow('slide failure');
    expect(d.setShowExportPreview).not.toHaveBeenCalled();
  });
});
