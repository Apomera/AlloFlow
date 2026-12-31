// @vitest-environment jsdom
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const require = createRequire(import.meta.url);
const dependencies = resolve(process.cwd(), 'desktop/web-app/node_modules');
const React = require(resolve(dependencies, 'react'));
const { createRoot } = require(resolve(dependencies, 'react-dom/client'));
const { act } = React;
let root, host, props, reader, image;

beforeAll(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  window.React = React;
  window.AlloModules = {};
  new Function(readFileSync('ui_font_library_module.js', 'utf8'))();
  new Function(readFileSync(require.resolve('../view_export_preview_module.js'), 'utf8'))();
});

afterEach(() => {
  if (root) act(() => root.unmount());
  host?.remove();
  root = host = reader = image = null;
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

async function open({ strict = false } = {}) {
  props = {
    showExportPreview: true, exportPreviewMode: 'html', exportPreviewSource: 'history',
    exportPreviewRef: { current: null }, addToast: vi.fn(), t: key => key,
    history: [{ id: 'plants', type: 'glossary', data: [{ term: 'Leaf', def: 'A plant part.' }] }],
    STYLE_SEEDS: {}, FONT_OPTIONS: window.FONT_OPTIONS, BUILT_IN_PRESETS: [], exportPresets: [],
    agentActivityLog: [], exportTheme: 'professional', theme: 'light', exportStylePrompt: '',
    expertCommandInput: '', customExportCSS: '', selectedFont: 'default', getSkippedResources: () => [],
    exportConfig: { includeGlossary: true, fontSize: 16, lineHeight: 1.5, letterSpacing: 0 },
  };
  for (const name of [
    '_ensureDiffLib', 'applyExportPreset', 'auditOutputAccessibility', 'deleteExportPreset',
    'executeExportFromPreview', 'generateCustomExportStyle', 'getExportPreviewHTML', 'handleExportH5P',
    'handleExportIMS', 'handleExportQTI', 'openInAlloStudio', 'processExpertCommand', 'proposeRestyles',
    'runAxeAudit', 'saveExportPreset', 'setAgentActivityLog', 'setAgentLogFullView', 'setCustomExportCSS',
    'setDiffViewOpen', 'setExpertCommandInput', 'setExportAuditLoading', 'setExportAuditResult',
    'setExportPreviewMode', 'setExportStylePrompt', 'setExportTheme', 'setIsAgentRunning',
    'setShowBrandProfileEditor', 'setShowExportPreview', 'toggleA11yInspect', 'updateExportPreview',
    'onBuilderDraftCapture', 'onExportSuccess', 'setBuilderWorkspaceMode', 'onAdvancedReviewSessionChange',
    'setExportConfigAndRefresh',
  ]) props[name] = () => {};
  host = document.body.appendChild(document.createElement('div'));
  root = createRoot(host);
  const view = React.createElement(window.AlloModules.ExportPreviewView, props);
  await act(async () => { root.render(strict ? React.createElement(React.StrictMode, null, view) : view); });
  const doc = props.exportPreviewRef.current.contentDocument;
  doc.body.innerHTML = '<main>Lesson one</main>';
  vi.stubGlobal('FileReader', class {
    readAsDataURL() { reader = this; }
  });
  const create = doc.createElement.bind(doc);
  vi.spyOn(doc, 'createElement').mockImplementation((tag, ...args) => {
    const el = create(tag, ...args);
    if (tag === 'img') {
      image = el;
      Object.defineProperties(el, { naturalWidth: { value: 100 }, naturalHeight: { value: 80 } });
    }
    return el;
  });
  return doc;
}

const dialog = () => host.querySelector('[aria-labelledby="image-description-title"]');
const insert = () => dialog()?.querySelector('button[aria-busy]');
async function chooseFile() {
  const input = host.querySelector('input[type=file][accept^="image/png"]');
  const file = new File(['test'], 'leaf.png', { type: 'image/png' });
  Object.defineProperty(input, 'files', { configurable: true, value: [file] });
  await act(async () => { input.dispatchEvent(new Event('change', { bubbles: true })); });
}
async function selectPicture() {
  await chooseFile();
  await act(async () => { dialog().querySelector('input[type=checkbox]').click(); });
  await act(async () => { insert().click(); });
  expect(reader).toBeTruthy();
}
const finishRead = () => act(async () => { reader.onload({ target: { result: 'data:image/png;base64,dGVzdA==' } }); });
const decode = () => act(async () => { image?.onload?.(); });

describe('Document Builder image insertion', { timeout: 60000 }, () => {
  it('inserts in the live preview and closes the prompt after a StrictMode remount', async () => {
    const doc = await open({ strict: true });
    await selectPicture();
    await finishRead();
    await decode();
    expect(doc.querySelector('main img')?.getAttribute('alt')).toBe('');
    expect(doc.body.getAttribute('data-allo-user-edited')).toBe('1');
    expect(dialog()).toBeNull();
  });

  it('never inserts into a replacement document while the file is being read', async () => {
    const doc = await open();
    await selectPicture();
    doc.__alloBuilderCaptureToken = {};
    doc.body.innerHTML = '<main>Lesson two</main>';
    await finishRead();
    await decode();
    expect(doc.querySelector('img')).toBeNull();
    expect(doc.body.hasAttribute('data-allo-user-edited')).toBe(false);
    expect(dialog()).toBeNull();
  });

  it('checks ownership again after the browser decodes the picture', async () => {
    const doc = await open();
    await selectPicture();
    await finishRead();
    expect(image).toBeTruthy();
    doc.__alloBuilderCaptureToken = {};
    await decode();
    expect(doc.querySelector('img')).toBeNull();
    expect(dialog()).toBeNull();
    expect(props.addToast).not.toHaveBeenCalledWith(expect.any(String), 'success');
  });

  it('allows another attempt after an aborted read', async () => {
    const doc = await open();
    await selectPicture();
    await act(async () => { reader.onabort?.(); });
    expect(insert().disabled).toBe(false);
    await act(async () => { insert().click(); });
    await finishRead();
    await decode();
    expect(doc.querySelectorAll('main img')).toHaveLength(1);
  });

  it('keeps the learner description through a synchronous file error and retry', async () => {
    const doc = await open({ strict: true });
    await chooseFile();
    const field = dialog().querySelector('#builder-image-alt');
    const description = 'Green leaf with three visible veins';
    await act(async () => {
      Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set.call(field, description);
      field.dispatchEvent(new Event('input', { bubbles: true }));
    });
    vi.spyOn(FileReader.prototype, 'readAsDataURL').mockImplementationOnce(() => { throw new Error('Read failed'); });
    await act(async () => { insert().click(); });
    expect(field.value).toBe(description);
    expect(insert().disabled).toBe(false);
    expect(doc.querySelector('img')).toBeNull();
    await act(async () => { insert().click(); });
    await finishRead();
    await decode();
    expect(doc.querySelector('main img')?.alt).toBe(description);
    expect(dialog()).toBeNull();
  });

  it('declines an image if the preview changes before Insert is pressed', async () => {
    const doc = await open();
    await chooseFile();
    doc.body = doc.createElement('body');
    doc.body.innerHTML = '<main>Another activity</main>';
    await act(async () => { dialog().querySelector('input[type=checkbox]').click(); });
    await act(async () => { insert().click(); });
    expect(reader).toBeFalsy();
    expect(dialog()).toBeNull();
    expect(doc.querySelector('img')).toBeNull();
    expect(props.addToast).toHaveBeenCalledWith(expect.any(String), 'info');
  });

  it('keeps an explicit cancellation final even if an image finishes loading', async () => {
    const doc = await open();
    await selectPicture();
    await finishRead();
    await act(async () => { dialog().querySelector('button').click(); });
    await decode();
    expect(doc.querySelector('img')).toBeNull();
    expect(dialog()).toBeNull();
  });
});
