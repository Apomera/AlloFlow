import { test, expect, Page } from '@playwright/test';
import * as fs from 'node:fs';
import * as path from 'node:path';
const { parse } = require('@babel/parser');
const { transformSync } = require('esbuild');

const root = path.resolve(__dirname, '../..');
const reports = process.env.ALLOFLOW_BUILDER_TEST_REPORT_DIR || path.join(root, 'reports');
const builderSource = fs.readFileSync(path.join(root, 'view_export_preview_source.jsx'), 'utf8');
const declaration = parse(builderSource, { sourceType: 'script', plugins: ['jsx'] }).program.body
  .find((node: any) => node.type === 'FunctionDeclaration' && node.id.name === 'ExportPreviewView');
const propNames = declaration.body.body[0].declarations[0].id.properties.map((property: any) => property.key.name);
const compiled = transformSync(builderSource, { loader: 'jsx', target: 'es2020', jsx: 'transform' }).code;
const browserModule = process.env.ALLOFLOW_BUILDER_TEST_USE_BUILT === '1' ? fs.readFileSync(path.join(root, 'view_export_preview_module.js'), 'utf8') : '(function(){const React=window.React;const {useState,useEffect,useRef,useMemo,useCallback,useContext,Fragment}=React;const warnLog=console.warn.bind(console),debugLog=()=>{};const Download=()=>null,ImageIcon=()=>null,RefreshCw=()=>null,X=()=>null;' + compiled +
  ';window.AlloModules=window.AlloModules||{};window.AlloModules.ExportPreviewView=ExportPreviewView;window.AlloModules.ExportPreviewHelpers={updateExportPreview};})();';

async function mount(page: Page, sourceMode: 'history' | 'remediation' = 'history', withNotice = false) {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.route('**/*', route => route.request().url() === 'https://builder-responsive.test/'
    ? route.fulfill({ contentType: 'text/html', body: '<!doctype html><html lang="en"><head><title>Builder tests</title></head><body><button id="opener">Open document</button><div id="root"></div></body></html>' })
    : route.abort());
  await page.goto('https://builder-responsive.test/');
  const css = fs.readdirSync(path.join(root, 'app/static/css')).find(name => /^main\..*\.css$/.test(name));
  await page.addStyleTag({ path: path.join(root, 'app/static/css', css!) });
  for (const file of [
    'desktop/web-app/node_modules/react/umd/react.development.js',
    'desktop/web-app/node_modules/react-dom/umd/react-dom.development.js',
    'export_handlers_module.js',
  ]) await page.addScriptTag({ path: path.join(root, file) });
  // Compile the actual current source in memory. This test never generates or syncs production bundles.
  await page.addScriptTag({ content: browserModule });
  await page.evaluate(({ names, sourceMode, withNotice }) => {
    const w = window as any, noop = () => {};
    const props: any = Object.fromEntries(names.map((name: string) => [name,
      /^(set|handle|apply|delete|save|run|toggle|update|process|propose|generate|audit|open|on|_ensure)/.test(name) ? noop : undefined]));
    const html = '<!doctype html><html lang="en"><head><title>Classroom handout</title></head><body><main><h1>Classroom handout</h1><p id="editable">Original lesson text.</p><button id="lesson-action" aria-label="Run lesson action">Run</button></main></body></html>';
    Object.assign(props, {
      BUILT_IN_PRESETS: [], FONT_OPTIONS: [{ value: 'Arial', label: 'Arial' }], STYLE_SEEDS: {},
      customExportCSS: '', exportStylePrompt: '', expertCommandInput: '', exportPresets: [], history: [],
      agentActivityLog: [], exportConfig: { title: 'Classroom handout' }, exportPreviewMode: 'print',
      exportTheme: 'clean', selectedFont: 'Arial', exportPreviewSource: sourceMode, theme: 'light',
      pdfFixResult: sourceMode === 'remediation' ? { fileName: 'Original lesson.pdf', sourceName: 'Original lesson.pdf', accessibleHtml: html } : null,
      showExportPreview: true, pptxLoaded: true,
      t: (key: string) => ({ 'a11y.close_doc_builder': 'Close Document Builder', 'a11y.toggle_theme': 'Toggle color theme' } as any)[key] || '',
      getSkippedResources: () => [], getExportPreviewHTML: () => html, exportPreviewRef: { current: null },
      setShowExportPreview: (value: boolean) => { if (!value) w.__builderCloseRequests++; },
      executeExportFromPreview: async () => { w.__builderExports = (w.__builderExports || 0) + 1; return false; }, addToast: noop,
    });
    if (withNotice) {
      props.history = [{ id: 'analysis', type: 'analysis' }];
      props.exportConfig.includeAnalysis = false;
    }
    props.updateExportPreview = () => w.AlloModules.ExportPreviewHelpers.updateExportPreview({
      exportPreviewRef: props.exportPreviewRef, _exportPreviewErrorRef: { current: null },
      _builderRecoverySaveTimerRef: { current: null }, getExportPreviewHTML: () => html, t: props.t,
      addToast: noop, warnLog: console.warn, setCanvasRecoveryRevision: noop, isCanvas: false, a11yInspectMode: false,
    });
    w.__builderCloseRequests = 0; w.builderProps = props;
    document.getElementById('opener')?.focus();
    w.ReactDOM.createRoot(document.getElementById('root')).render(w.React.createElement(w.AlloModules.ExportPreviewView, props));
  }, { names: propNames, sourceMode, withNotice });
  await expect(page.locator('#document-builder-title')).toBeAttached();
  await page.evaluate(() => (window as any).builderProps.updateExportPreview());
  await page.waitForFunction(() => (window as any).builderProps.exportPreviewRef.current?.contentDocument?.designMode === 'on');
  expect(errors).toEqual([]);
  return errors;
}

async function geometry(page: Page) {
  return page.locator('#document-builder-preview').evaluate(frame => {
    const box = frame.getBoundingClientRect();
    const pane = frame.closest('.builder-editor-pane')!.getBoundingClientRect();
    return { viewport: { width: innerWidth, height: innerHeight },
      frame: { x: box.x, y: box.y, width: box.width, height: box.height, right: box.right, bottom: box.bottom },
      visibleHeight: Math.max(0, Math.min(box.bottom, pane.bottom, innerHeight) - Math.max(box.top, pane.top, 0)),
      documentWidth: document.documentElement.scrollWidth };
  });
}

for (const [width, height] of [[1440, 900], [1024, 768], [768, 1024], [390, 844]]) {
  test('Builder has a usable initial editing surface at ' + width + 'x' + height, async ({ page }, testInfo) => {
    await page.setViewportSize({ width, height });
    const errors = await mount(page);
    const facts = await geometry(page);
    fs.writeFileSync(testInfo.outputPath('geometry.json'), JSON.stringify(facts, null, 2));
    await testInfo.attach('layout.json', { body: JSON.stringify(facts, null, 2), contentType: 'application/json' });
    await page.screenshot({ path: testInfo.outputPath('initial.png') });
    expect(facts.frame.height).toBeGreaterThanOrEqual(height * 0.58);
    expect(facts.frame.width).toBeGreaterThanOrEqual(width * 0.9);
    await expect(page.getByRole('region', { name: 'Document settings', exact: true })).not.toBeVisible();
    await expect(page.getByRole('combobox', { name: 'Preview zoom mode', exact: true })).toHaveValue('fit-width');
    expect(facts.visibleHeight).toBeGreaterThanOrEqual(width < 1024 ? 220 : 180);
    expect(facts.frame.x).toBeGreaterThanOrEqual(0);
    expect(facts.frame.right).toBeLessThanOrEqual(width);
    expect(facts.documentWidth).toBeLessThanOrEqual(width);
    if (width < 1024) {
      await expect(page.getByRole('button', { name: 'Document settings', exact: true })).toHaveAttribute('aria-expanded', 'false');
      await expect(page.getByRole('region', { name: 'Document settings', exact: true })).not.toBeVisible();
      await expect(page.getByRole('tab', { name: 'Home', exact: true })).toHaveAttribute('aria-expanded', 'false');
    }
    expect(errors).toEqual([]);
  });
}

test('labels the editable page estimate across zoom and reflow and identifies the final print count separately', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const errors = await mount(page);
  const zoom = page.locator('#builder-zoom-buttons input[type=range]');
  const summary = page.locator('.builder-page-summary');
  await zoom.press('Home');
  await expect(zoom).toHaveValue('50');
  await expect(summary).toHaveText('Preview estimate Page 1 of 1');
  await zoom.press('End');
  await expect(zoom).toHaveValue('200');
  await expect(summary).toHaveText('Preview estimate Page 1 of 1');

  // The same block spans two pages on desktop and reflows to three on a phone.
  await page.frameLocator('#document-builder-preview').locator('main').evaluate(node => {
    const style = node.ownerDocument.createElement('style');
    style.textContent = 'main { height: 14in; } @media(max-width: 500px) { main { height: 25in; } }';
    node.ownerDocument.head.appendChild(style);
  });
  // Late content must refresh the count without scrolling, typing or zooming.
  await expect(summary).toHaveText('Preview estimate Page 1 of 2');
  await zoom.press('Home');
  await expect(zoom).toHaveValue('50');
  await expect(summary).toHaveText('Preview estimate Page 1 of 2');
  await zoom.press('End');
  await expect(zoom).toHaveValue('200');
  await expect(summary).toHaveText('Preview estimate Page 1 of 2');
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.locator('[data-builder-status-toggle]')).toContainText('Preview estimate Page 1 of 3');
  await page.locator('#builder-export-menu > summary').click();
  const hint = page.locator('[data-builder-print-hint]');
  await expect(hint).toBeVisible();
  await expect(hint).toHaveText('Preview pages are estimates. Check the final page count in the print window.');
  await expect(page.getByRole('button', { name: 'Print / Save as PDF', exact: true })).toHaveAccessibleDescription(/final page count in the print window/);
  await page.keyboard.press('Escape');
  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(summary).toHaveText('Preview estimate Page 1 of 2');
  await page.frameLocator('#document-builder-preview').locator('main').evaluate(node => { node.style.height = '2400in'; });
  await expect(summary).toHaveText('Preview estimate Page 1 of 200+');
  expect(errors).toEqual([]);
});

test.describe('Compact document controls', () => {
  test.use({ hasTouch: true });
  for (const [width, height] of [[320, 640], [390, 844]]) {
    test('keeps resource review, audience and selected export in reach at ' + width, async ({ page }) => {
      await page.setViewportSize({ width, height });
      const errors = await mount(page, 'history', true);
      const paragraph = page.frameLocator('#document-builder-preview').locator('#editable');
      await paragraph.click();
      await page.keyboard.press('End');
      await page.keyboard.type(' Still here.');
      const trigger = page.locator('#builder-export-menu > summary');
      await expect(trigger).toContainText('PDF / Print');
      await trigger.tap();
      const panel = page.locator('.builder-export-panel');
      const resources = panel.locator('[data-builder-review-resources]');
      await expect(resources).toHaveText('Review resources (0 of 1)');
      for (const control of [panel.locator('[data-builder-recipient]'), panel.locator('[data-builder-purpose]'),
        resources, panel.locator('[data-builder-format-switch="menu"]'), panel.locator('[data-help-key="doc_builder_export_action"]')]) {
        await expect(control).toBeInViewport({ ratio: 0.95 });
      }
      await resources.tap();
      await expect(panel).not.toBeVisible();
      await expect(page.locator('#builder-included-resources')).toBeFocused();
      await expect(page.locator('#builder-included-resources')).toBeInViewport();
      await page.keyboard.press('Escape');
      await expect(trigger).toBeFocused();
      await expect(paragraph).toContainText('Still here.');
      expect(await page.evaluate(() => (window as any).__builderCloseRequests)).toBe(0);
      expect(errors).toEqual([]);
    });

    test('opens all compact ribbon tabs, restores focus and keeps edits at ' + width, async ({ page }) => {
      await page.setViewportSize({ width, height });
      const errors = await mount(page);
      const paragraph = page.frameLocator('#document-builder-preview').locator('#editable');
      await paragraph.click(); await page.keyboard.press('End'); await page.keyboard.type(' Keep this.');
      const overflow = page.locator('#builder-ribbon-overflow > summary');
      await expect(overflow).toBeInViewport({ ratio: 0.95 });
      await overflow.press('Enter');
      await page.keyboard.press('Tab');
      await expect(page.locator('[data-builder-show-tab="insert"]')).toBeFocused();
      await page.keyboard.press('Escape');
      await expect(overflow).toBeFocused();
      for (const id of ['view', 'review', 'insert', 'expert', 'layout', 'home']) {
        await overflow.tap();
        const command = page.locator('[data-builder-show-tab="' + id + '"]');
        await expect(command).toBeInViewport({ ratio: 0.95 });
        await command.tap();
        const tab = page.locator('#builder-ribbon-tab-' + id);
        await expect(tab).toBeFocused();
        await expect(tab).toBeInViewport({ ratio: 0.95 });
        await expect(tab).toHaveAttribute('aria-expanded', 'true');
        await expect(page.locator('#builder-ribbon-panel-' + id)).toBeVisible();
        await page.keyboard.press('Escape');
        await expect(tab).toBeFocused();
        await expect(page.locator('#builder-tool-tray')).not.toBeVisible();
      }
      await expect(paragraph).toContainText('Keep this.');
      expect(await page.evaluate(() => (window as any).__builderCloseRequests)).toBe(0);
      expect(errors).toEqual([]);
    });
  }
  for (const [width, height] of [[320, 568], [390, 844], [480, 320], [568, 320], [667, 375], [844, 390]]) {
    test('keeps a page visible with excluded resources at ' + width + 'x' + height, async ({ page }) => {
      await page.setViewportSize({ width, height });
      const errors = await mount(page, 'history', true);
      await expect(page.locator('[data-builder-left-out-include]')).toBeInViewport();
      await expect(page.locator('[data-builder-left-out-dismiss]')).toBeInViewport();
      const initial = await geometry(page);
      expect(initial.visibleHeight).toBeGreaterThanOrEqual(height * (height > 700 ? 0.58 : height < 350 ? 0.38 : 0.4));
      expect(initial.frame.width).toBeGreaterThanOrEqual(width * 0.9);
      expect(initial.documentWidth).toBeLessThanOrEqual(width);
      for (const action of ['Document settings', 'Help', 'Close Document Builder', 'Find a tool', 'Undo', 'Redo']) {
        await expect(page.getByRole('button', { name: action, exact: true })).toBeInViewport();
      }
      await expect(page.getByRole('tab', { name: 'Home', exact: true })).toBeInViewport({ ratio: 0.95 });

      const status = page.locator('[data-builder-status-toggle]');
      await expect(status).toHaveAttribute('aria-expanded', 'false');
      await expect(page.locator('[data-builder-save-status]')).toBeInViewport();
      await expect(page.getByRole('combobox', { name: 'Preview zoom mode' })).toBeInViewport({ ratio: 0.95 });
      await status.tap();
      await expect(page.locator('[aria-controls="builder-word-count-panel"]')).toBeVisible();
      await expect(page.getByRole('button', { name: 'Zoom in', exact: true })).toBeInViewport({ ratio: 0.95 });
      await status.tap();
      const zoom = page.getByRole('combobox', { name: 'Preview zoom mode' });
      await zoom.selectOption('custom');
      await expect(status).toHaveAttribute('aria-expanded', 'true');
      await page.getByRole('button', { name: 'Zoom in', exact: true }).press('Escape');
      await expect(status).toBeFocused();
      await expect(status).toHaveAttribute('aria-expanded', 'false');
      await expect(page.locator('#builder-zoom-buttons')).not.toBeVisible();
      expect(await page.evaluate(() => (window as any).__builderCloseRequests)).toBe(0);
      expect(errors).toEqual([]);
    });
  }

  test('keeps controls outlined and the page visible in high contrast and large text', async ({ page }) => {
    await page.setViewportSize({ width: 480, height: 320 });
    const errors = await mount(page, 'history', true);
    await page.evaluate(() => {
      document.documentElement.classList.add('theme-contrast');
      document.documentElement.style.fontSize = '18px';
    });
    // The shell can finish loading the shared dialog styles after the editor opens.
    await page.addStyleTag({
      content: '[class*="fixed"][class*="inset-0"] > div { max-width:calc(100vw - 16px) !important; }'
    });
    await expect(page.locator('.builder-dialog')).toHaveCSS('width', '480px');
    const find = page.getByRole('button', { name: 'Find a tool', exact: true });
    await expect(find).toHaveCSS('border-top-width', '2px');
    await expect(find).toBeInViewport({ ratio: 0.95 });
    expect((await find.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    expect((await geometry(page)).visibleHeight).toBeGreaterThanOrEqual(320 * 0.38);
    await page.setViewportSize({ width: 320, height: 568 });
    await expect(page.locator('.builder-dialog')).toHaveCSS('width', '320px');
    await expect(page.locator('[data-builder-left-out-dismiss]')).toBeInViewport();
    await expect(page.locator('[data-builder-status-toggle]')).toBeInViewport();
    expect((await geometry(page)).visibleHeight).toBeGreaterThanOrEqual(568 * 0.45);
    expect(errors).toEqual([]);
  });

  test('follows the visible ribbon direction when navigating right to left', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    const errors = await mount(page);
    await page.evaluate(() => { document.documentElement.dir = 'rtl'; });
    const home = page.getByRole('tab', { name: 'Home', exact: true });
    await home.press('ArrowLeft');
    const insert = page.getByRole('tab', { name: 'Insert', exact: true });
    await expect(insert).toBeFocused();
    await insert.press('ArrowRight');
    await expect(home).toBeFocused();
    await home.press('ArrowRight');
    const last = page.getByRole('tab', { name: /Expert Workbench/ });
    await expect(last).toBeFocused();
    await expect(last).toBeInViewport();
    expect(errors).toEqual([]);
  });

  for (const dir of ['ltr', 'rtl']) {
    test(`reveals the selected tab in a narrow ${dir} ribbon`, async ({ page }) => {
      await page.setViewportSize({ width: 480, height: 320 });
      const errors = await mount(page);
      await page.evaluate(dir => { document.documentElement.dir = dir; }, dir);
      // A short landscape screen with large text can leave just 63px for the tab list.
      await page.addStyleTag({ content: '.builder-ribbon-tabs [role="tablist"] { max-width:63px; }' });
      const list = page.locator('.builder-ribbon-tabs [role="tablist"]');
      const step = dir === 'rtl' ? 'ArrowLeft' : 'ArrowRight';
      await page.locator('#builder-ribbon-tab-home').focus();
      for (const [key, id] of [[step, 'insert'], [step, 'layout'], [step, 'review'], [step, 'view'], ['End', 'expert'], ['Home', 'home']]) {
        await page.keyboard.press(key);
        const tab = page.locator('#builder-ribbon-tab-' + id);
        await expect(tab).toBeFocused();
        await expect(tab).toHaveAttribute('aria-selected', 'true');
        const available = (await list.boundingBox())!.width;
        const width = (await tab.boundingBox())!.width;
        await expect(tab).toBeInViewport({ ratio: 0.95 * Math.min(1, available / width) });
      }
      expect(errors).toEqual([]);
    });
  }

  for (const [scenario, description] of [
    ['ready', 'honors one early export click when tools finish loading'],
    ['replace', 'cancels a waiting export if the preview is replaced'],
    ['retry', 'lets the user retry after export tools fail to load'],
    ['escape', 'Escape during a pending export closes just the menu'],
    ['primary', 'keeps keyboard focus on Export while the header action is busy'],
  ]) {
    test(description, async ({ page }) => {
      await page.setViewportSize({ width: scenario === 'primary' ? 1366 : 390, height: 844 });
      const errors = await mount(page);
      await page.evaluate(() => {
        const w = window as any;
        delete w.AlloModules.ExportHandlers;
        w.__alloPromoteModule = (name: string) => { w.__requestedModule = name; };
        w.__alloEnsureLazyModule = (name: string, start: () => void, key: string) => new Promise<void>((resolve, reject) => {
          start();
          w.__failLoading = () => reject(new Error('Test loading failure'));
          w.__finishLoading = () => { w.AlloModules[name] = true; w.AlloModules[key] = {}; resolve(); };
        });
      });
      const trigger = page.locator('#builder-export-menu > summary');
      if (scenario !== 'primary') await trigger.click();
      const action = page.locator(scenario === 'primary' ? '[data-builder-export-primary]' : '.builder-export-panel [data-help-key="doc_builder_export_action"]');
      if (scenario === 'escape' || scenario === 'primary') await action.press('Enter');
      else await action.click();
      await expect(action).toBeDisabled();
      await expect(action).toHaveAttribute('aria-busy', 'true');
      await expect(trigger).toBeFocused();
      if (scenario === 'escape') {
        await page.keyboard.press('Escape');
        await expect(page.locator('.builder-export-panel')).toBeHidden();
        await expect(trigger).toBeFocused();
        expect(await page.evaluate(() => (window as any).__builderCloseRequests)).toBe(0);
      }
      expect(await page.evaluate(() => (window as any).__requestedModule)).toBe('ExportHandlersModule');
      expect(await page.evaluate(() => (window as any).__builderExports || 0)).toBe(0);
      if (scenario === 'replace') await page.evaluate(() => (window as any).builderProps.updateExportPreview());
      if (scenario === 'retry') {
        await page.evaluate(() => (window as any).__failLoading());
        await expect(action).toBeEnabled();
        expect(await page.evaluate(() => (window as any).__builderExports || 0)).toBe(0);
        await action.click();
        await expect(action).toBeDisabled();
      }
      await page.evaluate(() => (window as any).__finishLoading());
      await expect(action).toBeEnabled();
      expect(await page.evaluate(() => (window as any).__builderExports || 0)).toBe(scenario === 'replace' ? 0 : 1);
      expect(errors).toEqual([]);
    });
  }

  test('reinitializes editing after the preview replaces its loading document', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    const errors = await mount(page);
    const heading = page.frameLocator('#document-builder-preview').getByRole('heading', { level: 1 });
    await expect(heading).toHaveText('Classroom handout');
    await page.evaluate(() => (window as any).builderProps.updateExportPreview());
    await heading.click();
    await page.keyboard.press('End');
    await page.keyboard.type(' revised');
    await expect(page.locator('#builder-current-document-title')).toHaveText('Classroom handout revised');
    await expect(page.locator('[data-builder-save-status]')).not.toHaveText('No local changes yet');
    await page.locator('[data-builder-status-toggle]').tap();
    await page.locator('[aria-controls="builder-word-count-panel"]').tap();
    await expect(page.locator('#builder-word-count-panel')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('[aria-controls="builder-word-count-panel"]')).toBeFocused();
    await expect(heading).toHaveText('Classroom handout revised');
    expect(errors).toEqual([]);
  });
});

test('mobile settings are reachable, Escape restores focus, and toggling preserves live edits', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const errors = await mount(page);
  const paragraph = page.frameLocator('#document-builder-preview').locator('#editable');
  await paragraph.click();
  await page.keyboard.press('End');
  await page.keyboard.type(' Teacher note.');
  await expect(paragraph).toContainText('Teacher note.');
  await page.evaluate(() => { (window as any).__originalFrameDocument = (window as any).builderProps.exportPreviewRef.current.contentDocument; });
  await page.getByRole('button', { name: 'Document settings', exact: true }).focus();
  await page.keyboard.press('Enter');
  const settings = page.getByRole('region', { name: 'Document settings', exact: true });
  await expect(settings).toBeVisible();
  await expect(page.locator('#document-builder-preview')).not.toBeVisible();
  await settings.getByRole('button').first().focus();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button', { name: 'Document settings', exact: true })).toBeFocused();
  await expect(paragraph).toContainText('Teacher note.');
  expect(await page.evaluate(() => (window as any).__originalFrameDocument === (window as any).builderProps.exportPreviewRef.current.contentDocument)).toBe(true);
  // Escape from the still-focused switch also closes only the settings surface.
  await page.keyboard.press('Enter');
  await expect(page.getByRole('button', { name: 'Back to document', exact: true })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button', { name: 'Document settings', exact: true })).toBeFocused();
  expect(await page.evaluate(() => (window as any).__builderCloseRequests)).toBe(0);
  expect(errors).toEqual([]);
});

test('phone Focus mode preserves a usable preview and returns to standard view', async ({ page }, testInfo) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const errors = await mount(page);
  await page.getByRole('button', { name: 'Focus mode', exact: true }).focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('button', { name: 'Exit focus', exact: true })).toBeVisible();
  const facts = await geometry(page);
  fs.writeFileSync(testInfo.outputPath('geometry.json'), JSON.stringify(facts, null, 2));
  await testInfo.attach('focus-layout.json', { body: JSON.stringify(facts, null, 2), contentType: 'application/json' });
  await page.screenshot({ path: testInfo.outputPath('focus.png') });
  expect(facts.frame.height).toBeGreaterThanOrEqual(280);
  expect(facts.visibleHeight).toBeGreaterThanOrEqual(220);
  await page.getByRole('button', { name: 'Exit focus', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Focus mode', exact: true })).toBeVisible();
  expect((await geometry(page)).frame.height).toBeGreaterThanOrEqual(280);
  expect(errors).toEqual([]);
});

test('Quick Access Escape closes its own menu and restores focus before Builder close', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const errors = await mount(page);
  const summary = page.getByLabel('Customize Quick Access toolbar', { exact: true });
  await summary.focus(); await page.keyboard.press('Enter');
  await page.locator('#builder-quick-access-customize input[type="checkbox"]').first().focus();
  await page.keyboard.press('Escape');
  expect(await page.locator('#builder-quick-access-customize').evaluate((details: HTMLDetailsElement) => details.open)).toBe(false);
  await expect(summary).toBeFocused();
  expect(await page.evaluate(() => (window as any).__builderCloseRequests)).toBe(0);
  await page.keyboard.press('Escape');
  expect(await page.evaluate(() => (window as any).__builderCloseRequests)).toBe(1);
  expect(errors).toEqual([]);
});

test('Tab from editor entry reaches its native control and editable inspector badge', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const errors = await mount(page);
  await page.evaluate(() => {
    const w = window as any;
    w.AlloModules.ExportHandlers.applyA11yInspector({ exportPreviewRef: w.builderProps.exportPreviewRef, enabled: true });
  });
  const frame = page.frameLocator('#document-builder-preview');
  const nativeControl = frame.getByRole('button', { name: 'Run lesson action', exact: true });
  const badge = frame.getByRole('button', { name: 'Edit aria-label: Run lesson action', exact: true });
  await page.getByRole('button', { name: 'Skip to editable preview', exact: true }).focus();
  await page.keyboard.press('Enter'); await page.keyboard.press('Tab');
  await expect(nativeControl).toBeFocused();
  await page.keyboard.press('Tab'); await expect(badge).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(frame.locator('#a11y-inspect-editor-value')).toHaveValue('Run lesson action');
  await page.keyboard.press('Escape'); await expect(badge).toBeFocused();
  await page.keyboard.press('Shift+Tab'); await expect(nativeControl).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  expect(await page.evaluate(() => document.activeElement?.tagName)).not.toBe('IFRAME');
  expect(await page.evaluate(() => (window as any).__builderCloseRequests)).toBe(0);
  expect(errors).toEqual([]);
});


test('a focused table control reaches its inspector badge without inserting a table row', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const errors = await mount(page);
  await page.evaluate(() => {
    const w = window as any, doc = w.builderProps.exportPreviewRef.current.contentDocument;
    doc.body.innerHTML = '<main><h1>Classroom handout</h1><table><tr><td id="active-cell"><button aria-label="Run lesson action">Run</button></td></tr></table></main>';
    w.AlloModules.ExportHandlers.applyA11yInspector({ exportPreviewRef: w.builderProps.exportPreviewRef, enabled: true });
    const range = doc.createRange();
    range.selectNodeContents(doc.getElementById('active-cell')); range.collapse(true);
    doc.getSelection().removeAllRanges(); doc.getSelection().addRange(range);
  });
  const frame = page.frameLocator('#document-builder-preview');
  const nativeControl = frame.getByRole('button', { name: 'Run lesson action', exact: true });
  const badge = frame.getByRole('button', { name: 'Edit aria-label: Run lesson action', exact: true });
  await nativeControl.focus();
  await page.keyboard.press('Tab');
  await expect(badge).toBeFocused();
  await expect(frame.locator('table tr')).toHaveCount(1);
  await page.keyboard.press('Shift+Tab');
  await expect(nativeControl).toBeFocused();
  expect(errors).toEqual([]);
});


test('current document heading and timestamped save context follow real edits', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const errors = await mount(page);
  await expect(page.locator('#builder-current-document-title')).toHaveText('Classroom handout');
  await expect(page.locator('[data-builder-save-status]')).toHaveText('No local changes yet');
  const heading = page.frameLocator('#document-builder-preview').getByRole('heading', { name: 'Classroom handout', exact: true });
  await heading.click();
  await page.keyboard.press('Home'); await page.keyboard.press('Shift+End');
  await page.keyboard.type('Revised classroom handout');
  await expect(heading).toHaveCount(0);
  await expect(page.locator('#builder-current-document-title')).toHaveText('Revised classroom handout');
  await expect(page.locator('[data-builder-document-context]')).toContainText('History selection');
  await expect(page.locator('[data-builder-save-status]')).toHaveText(/^Saved (?:for this session|on this device) · .+/);
  expect(errors).toEqual([]);
});

test('remediation settings omit History assembly options while retaining the editable document', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const errors = await mount(page, 'remediation');
  await page.getByRole('button', { name: 'Document settings', exact: true }).click();
  const settings = page.getByRole('region', { name: 'Document settings', exact: true });
  await expect(settings).toBeVisible();
  await expect(settings.getByRole('radiogroup', { name: 'Export format' })).toBeVisible();
  await expect(page.locator('[data-builder-format-switch="header"]')).toBeVisible();
  await expect(settings.getByText('Include Resources', { exact: true })).toHaveCount(0);
  await expect(settings.getByText('Presets', { exact: true })).toHaveCount(0);
  await expect(settings.getByRole('radio', { name: /Worksheet/ })).toHaveCount(0);
  await expect(page.locator('[data-builder-document-context]')).toContainText('Remediated');
  await expect(page.frameLocator('#document-builder-preview').getByRole('heading', { name: 'Classroom handout', exact: true })).toBeVisible();
  expect(await page.evaluate(() => (window as any).builderProps.exportPreviewRef.current.contentDocument.designMode)).toBe('on');
  expect(errors).toEqual([]);
});

test('desktop settings, ribbon, and Focus mode preserve the live document and undo history', async ({ page }, testInfo) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const errors = await mount(page);
  const original = await geometry(page);
  const paragraph = page.frameLocator('#document-builder-preview').locator('#editable');
  await paragraph.click(); await page.keyboard.press('End'); await page.keyboard.type(' Preserved edit.');
  await page.evaluate(() => { (window as any).__layoutDocument = (window as any).builderProps.exportPreviewRef.current.contentDocument; });
  const settingsButton = page.getByRole('button', { name: 'Document settings', exact: true });
  await settingsButton.click();
  await expect(page.getByRole('region', { name: 'Document settings', exact: true })).toBeVisible();
  await expect(paragraph).toBeVisible();
  expect((await geometry(page)).frame.width).toBeLessThan(original.frame.width);
  await page.getByRole('button', { name: 'Back to document', exact: true }).click();
  await expect(settingsButton).toBeFocused();
  expect((await geometry(page)).frame.width).toBe(original.frame.width);
  for (const name of ['Home', 'Insert', 'Layout', 'Review', 'View', '🤖 Expert Workbench']) {
    await page.getByRole('tab', { name, exact: true }).click();
    await expect(page.locator('#builder-tool-tray')).toBeVisible();
    expect((await geometry(page)).frame.height).toBe(original.frame.height);
    await page.getByRole('button', { name: 'Close ribbon tools', exact: true }).click();
  }
  await page.getByRole('button', { name: 'Focus mode', exact: true }).click();
  await expect(page.locator('.builder-controls')).not.toBeVisible();
  expect((await geometry(page)).frame.height).toBeGreaterThan(original.frame.height);
  await page.getByRole('button', { name: 'Exit focus', exact: true }).click();
  await expect(paragraph).toContainText('Preserved edit.');
  expect(await page.evaluate(() => (window as any).__layoutDocument === (window as any).builderProps.exportPreviewRef.current.contentDocument)).toBe(true);
  await page.getByRole('button', { name: 'Undo', exact: true }).click();
  await expect(paragraph).toHaveText('Original lesson text.');
  await page.screenshot({ path: testInfo.outputPath('roomier-desktop.png') });
  expect(errors).toEqual([]);
});

test('compact formatting restores the selection after visiting settings', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  const errors = await mount(page);
  await page.evaluate(() => {
    const doc = (window as any).builderProps.exportPreviewRef.current.contentDocument;
    const range = doc.createRange(); range.selectNodeContents(doc.getElementById('editable'));
    doc.getSelection().removeAllRanges(); doc.getSelection().addRange(range);
    doc.dispatchEvent(new Event('selectionchange'));
  });
  await page.getByRole('button', { name: 'Document settings', exact: true }).click();
  await page.getByRole('button', { name: 'Back to document', exact: true }).click();
  await page.getByRole('group', { name: 'Quick formatting' }).getByRole('button', { name: 'Bold', exact: true }).click();
  const paragraph = page.frameLocator('#document-builder-preview').locator('#editable');
  await expect(paragraph.locator('b,strong')).toHaveText('Original lesson text.');
  await page.getByRole('tab', { name: 'Home', exact: true }).click();
  await page.getByRole('tab', { name: 'Insert', exact: true }).click();
  await Promise.all([page.waitForEvent('filechooser'), page.getByRole('tabpanel').getByRole('button', { name: 'Insert image with alternative text', exact: true }).click()]);
  expect(errors).toEqual([]);
});

for (const width of [1440, 1024, 390]) {
  test('Export shows all formats directly and one Escape returns to the menu button at ' + width, async ({ page }, testInfo) => {
    await page.setViewportSize({ width, height: 900 });
    const errors = await mount(page);
    await page.locator('#builder-export-menu > summary').click();
    const panel = page.getByRole('region', { name: 'Export document', exact: true });
    await expect(panel.getByRole('button', { name: 'Print / Save as PDF', exact: true })).toBeVisible();
    await expect(panel.locator('summary', { hasText: 'More export formats' })).toHaveCount(0);
    const placement = width < 1024 ? 'menu' : 'header';
    await expect(page.locator(`[data-builder-format-switch="${placement}"]`)).toBeVisible();
    const formats = panel.getByRole('group', { name: 'Additional export formats' });
    await expect(formats.getByRole('button', { name: 'Accessible Word (.docx)', exact: true })).toBeVisible();
    expect(await formats.getByRole('button').count()).toBeGreaterThan(5);
    const box = await panel.boundingBox();
    expect(box!.x).toBeGreaterThanOrEqual(0); expect(box!.x + box!.width).toBeLessThanOrEqual(width);
    expect(box!.y + box!.height).toBeLessThanOrEqual(900);
    await page.screenshot({ path: testInfo.outputPath('export-menu.png') });
    const lastFormat = formats.getByRole('button').last();
    await lastFormat.scrollIntoViewIfNeeded();
    await expect(lastFormat).toBeInViewport();
    await formats.getByRole('button').first().focus();
    await page.keyboard.press('Escape');
    await expect(formats).not.toBeVisible();
    await expect(panel).not.toBeVisible();
    await expect(page.locator('#builder-export-menu > summary')).toBeFocused();
    expect(await page.evaluate(() => (window as any).__builderCloseRequests)).toBe(0);
    expect(errors).toEqual([]);
  });
}

test('settings and zoom preferences survive reopening and compact defaults can be restored', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await mount(page);
  await page.getByRole('button', { name: 'Document settings', exact: true }).click();
  await page.getByRole('combobox', { name: 'Preview zoom mode', exact: true }).selectOption('fit-page');
  await page.getByRole('tab', { name: 'Insert', exact: true }).click();
  await mount(page);
  await expect(page.getByRole('region', { name: 'Document settings', exact: true })).toBeVisible();
  await expect(page.getByRole('combobox', { name: 'Preview zoom mode', exact: true })).toHaveValue('fit-page');
  await expect(page.getByRole('tab', { name: 'Insert', exact: true })).toHaveAttribute('aria-expanded', 'true');
  await page.getByRole('button', { name: 'Close ribbon tools', exact: true }).click();
  await page.locator('.builder-status-details > summary').click();
  await page.getByRole('button', { name: 'Reset Builder view preferences', exact: true }).click();
  await expect(page.getByRole('region', { name: 'Document settings', exact: true })).not.toBeVisible();
  await expect(page.getByRole('combobox', { name: 'Preview zoom mode', exact: true })).toHaveValue('fit-width');
  await expect(page.locator('#builder-tool-tray')).not.toBeVisible();
});

for (const theme of ['light', 'dark', 'contrast']) {
  test('roomier workspace and tool panels render with application ' + theme + ' theme', async ({ page }, testInfo) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    const errors = await mount(page);
    await page.addScriptTag({ path: path.join(root, 'app_styles_module.js') });
    await page.evaluate((theme) => {
      const w = window as any;
      document.documentElement.classList.add('theme-' + theme);
      const styles = document.createElement('div'); document.body.appendChild(styles);
      w.ReactDOM.createRoot(styles).render(w.React.createElement(w.AlloModules.AppStyles.AppStyles));
    }, theme);
    await page.getByRole('tab', { name: 'Review', exact: true }).click();
    await expect(page.getByRole('button', { name: 'Run export preflight checks', exact: true })).toBeVisible();
    await page.screenshot({ path: testInfo.outputPath('review-' + theme + '.png') });
    const tray = await page.locator('#builder-tool-tray').boundingBox();
    expect(tray!.x).toBeGreaterThanOrEqual(0); expect(tray!.x + tray!.width).toBeLessThanOrEqual(1280);
    expect(tray!.y + tray!.height).toBeLessThanOrEqual(900);
    await page.getByRole('button', { name: 'Close ribbon tools', exact: true }).click();
    await page.getByRole('button', { name: 'Document settings', exact: true }).click();
    await page.screenshot({ path: testInfo.outputPath('settings-' + theme + '.png') });
    expect(errors).toEqual([]);
  });
}

test('Escape inside the document dismisses tools and in-app Focus mode without closing the builder', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const errors = await mount(page);
  await page.evaluate(() => { (document.documentElement as any).requestFullscreen = undefined; });
  const focusDocument = () => page.evaluate(() => (window as any).builderProps.exportPreviewRef.current.contentDocument.body.focus());
  await page.getByRole('button', { name: 'Focus mode', exact: true }).click();
  await focusDocument(); await page.keyboard.press('Escape');
  await expect(page.getByRole('button', { name: 'Focus mode', exact: true })).toBeVisible();
  const review = page.getByRole('tab', { name: 'Review', exact: true });
  await review.click(); await focusDocument(); await page.keyboard.press('Escape');
  await expect(page.locator('#builder-tool-tray')).not.toBeVisible(); await expect(review).toBeFocused();
  const exportMenu = page.locator('#builder-export-menu > summary');
  await exportMenu.click(); await focusDocument(); await page.keyboard.press('Escape');
  await expect(page.getByRole('region', { name: 'Export document', exact: true })).not.toBeVisible();
  await expect(exportMenu).toBeFocused();
  await exportMenu.click();
  await page.frameLocator('#document-builder-preview').locator('#editable').click();
  await expect(page.getByRole('region', { name: 'Export document', exact: true })).not.toBeVisible();
  expect(await page.evaluate(() => (window as any).__builderCloseRequests)).toBe(0);
  expect(errors).toEqual([]);
});

const enhancementEvidence = path.join(reports, 'document-builder-enhancements-2026-09-19');
fs.mkdirSync(enhancementEvidence, { recursive: true });
for (const width of [1440, 390]) {
  test('Enhancements: find tools without shrinking the preview at ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    const errors = await mount(page);
    const frame = page.frameLocator('#document-builder-preview');
    await frame.locator('#editable').click();
    const before = await geometry(page);
    await page.keyboard.press('Alt+q');
    await expect(page.getByRole('searchbox', { name: 'Find a document tool' })).toBeFocused();
    await page.getByRole('searchbox').fill('Table body rows');
    await expect(page.locator('[data-builder-tool-result]')).toHaveCount(1);
    const during = await geometry(page);
    expect(during.frame.height).toBe(before.frame.height);
    expect(during.frame.width).toBe(before.frame.width);
    await page.screenshot({ path: path.join(enhancementEvidence, 'tool-search-' + width + '.png') });
    await page.keyboard.press('ArrowDown');
    await expect(page.locator('[data-builder-tool-result]')).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page.getByRole('spinbutton', { name: 'Table body rows' })).toBeFocused();
    await expect(page.getByRole('tabpanel', { name: 'Insert', exact: true })).toBeVisible();
    await expect(frame.locator('#editable')).toHaveText('Original lesson text.');
    expect((await geometry(page)).frame.height).toBe(before.frame.height);
    await page.getByRole('button', { name: 'Find a tool', exact: true }).click();
    await page.getByRole('searchbox').fill('no-such-command');
    await expect(page.getByText('No matching tools.', { exact: false })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.getByRole('button', { name: 'Find a tool', exact: true })).toBeFocused();
    expect(await page.evaluate(() => (window as any).__builderCloseRequests)).toBe(0);
    expect((await geometry(page)).documentWidth).toBeLessThanOrEqual(width);
    expect(errors).toEqual([]);
  });

  test('Enhancements: table and image controls follow selection at ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    const errors = await mount(page);
    const frame = page.frameLocator('#document-builder-preview');
    await page.evaluate(() => {
      const doc = (window as any).builderProps.exportPreviewRef.current.contentDocument;
      const canvas = document.createElement('canvas'); canvas.width = 160; canvas.height = 100;
      const context = canvas.getContext('2d')!; context.fillStyle = '#4338ca'; context.fillRect(0, 0, 160, 100);
      doc.querySelector('main').insertAdjacentHTML('beforeend', '<table id="context-table"><tbody><tr><td>First cell</td><td>Second cell</td></tr></tbody></table><img id="context-image" width="160" height="100" alt="Lesson diagram" src="' + canvas.toDataURL() + '">');
    });
    await frame.locator('#context-table td').first().click();
    await expect(page.getByRole('group', { name: 'Selected table tools' })).toBeVisible();
    await page.getByRole('button', { name: 'Add table row', exact: true }).click();
    await expect(frame.locator('#context-table tr')).toHaveCount(2);
    await page.getByRole('button', { name: 'Add table column', exact: true }).click();
    await expect(frame.locator('#context-table tr').first().locator('td')).toHaveCount(3);
    await page.getByRole('button', { name: 'More table tools' }).click();
    await expect(page.locator('#builder-table-context-tools')).toBeVisible();
    await page.getByRole('button', { name: 'Close ribbon tools' }).click();
    await frame.locator('#context-image').click();
    await expect(page.getByRole('group', { name: 'Selected image tools' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Alt text', exact: true })).toBeVisible();
    await page.screenshot({ path: path.join(enhancementEvidence, 'image-tools-' + width + '.png') });
    await page.getByRole('button', { name: 'Crop selected image' }).click();
    await expect(frame.getByRole('dialog', { name: 'Crop image', exact: true })).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(frame.getByRole('dialog', { name: 'Crop image', exact: true })).not.toBeVisible();
    await frame.locator('#editable').click();
    await expect(page.getByRole('group', { name: 'Quick formatting' })).toBeVisible();
    expect((await geometry(page)).documentWidth).toBeLessThanOrEqual(width);
    expect(errors).toEqual([]);
  });
}

test('Enhancements: storage failure exposes a current HTML backup', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.addInitScript(() => { Storage.prototype.setItem = () => { throw new DOMException('Full', 'QuotaExceededError'); }; });
  const errors = await mount(page);
  const frame = page.frameLocator('#document-builder-preview');
  await frame.locator('#editable').click();
  await page.keyboard.press('End');
  await page.keyboard.type(' Backup-current-text.');
  await expect(page.locator('[data-builder-save-status]')).toContainText('Session only');
  await expect(page.getByRole('button', { name: 'Download backup', exact: true })).toBeVisible();
  const downloaded = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download backup', exact: true }).click();
  const download = await downloaded;
  expect(download.suggestedFilename()).toMatch(/-backup\.html$/);
  const backupPath = path.join(enhancementEvidence, 'verified-backup.html');
  await download.saveAs(backupPath);
  const backup = fs.readFileSync(backupPath, 'utf8');
  expect(backup).toContain('Backup-current-text.');
  expect(backup).not.toContain('allo-builder-edit-css');
  expect(backup).not.toContain('allo-block-controls');
  await expect(page.locator('[data-builder-save-status]')).toContainText('Session only');
  await page.screenshot({ path: path.join(enhancementEvidence, 'save-warning.png') });
  expect(errors).toEqual([]);
});

const backupSearchEvidence = path.join(reports, 'document-builder-backup-search-2026-09-19');
fs.mkdirSync(backupSearchEvidence, { recursive: true });
const importedLesson = '<!doctype html><html lang="en"><head><title>Recovered lesson</title><style>h1{color:#4338ca}p{font-size:18px}</style></head><body><main><h1>Recovered lesson</h1><p id="restored-editable">Backup lesson text.</p><a href="https://example.org/reference">Lesson reference</a><img alt="Recovered diagram" width="40" height="40" src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jf1sAAAAASUVORK5CYII="><script>parent.__backupScriptRan=true</script><p onclick="parent.__backupScriptRan=true">Safe text</p></main></body></html>';
async function openBackupFile(page: Page, content = importedLesson, name = 'lesson-backup.html') {
  await page.addScriptTag({ path: path.join(root, 'dompurify/3.4.17/purify.min.js') });
  await page.locator('#builder-backup-file').setInputFiles({ name, mimeType: 'text/html', buffer: Buffer.from(content) });
}
for (const width of [1440, 390]) {
  test('Backup search: everyday terms and disabled explanations at ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    const errors = await mount(page);
    const before = await geometry(page);
    await page.getByRole('button', { name: 'Find a tool', exact: true }).click();
    const query = page.getByRole('searchbox');
    await query.fill('picture');
    await expect(page.locator('[data-builder-tool-result]').filter({ hasText: 'Add an image' })).toBeVisible();
    await query.fill('bibliography');
    const unavailable = page.locator('[data-builder-tool-result]').filter({ hasText: 'Bibliography' }).first();
    await expect(unavailable).toHaveAttribute('aria-disabled', 'true');
    await expect(unavailable).toContainText('Add and select a source');
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');
    await expect(query).toBeVisible();
    expect((await geometry(page)).frame).toEqual(before.frame);
    await page.screenshot({ path: path.join(backupSearchEvidence, 'unavailable-tool-' + width + '.png') });
    await page.keyboard.press('Escape');
    await expect(page.getByRole('button', { name: 'Find a tool', exact: true })).toBeFocused();
    expect(errors).toEqual([]);
  });

  test('Backup search: preview, cancel, restore and undo at ' + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    const errors = await mount(page);
    const frame = page.frameLocator('#document-builder-preview');
    await frame.locator('#editable').click(); await page.keyboard.press('End'); await page.keyboard.type(' Latest live edit.');
    await page.getByRole('button', { name: 'Find a tool', exact: true }).click();
    await page.getByRole('searchbox').fill('Open HTML backup');
    await page.locator('[data-builder-tool-result]').click();
    await expect(page.getByRole('button', { name: 'Open HTML backup', exact: true })).toBeFocused();
    await openBackupFile(page);
    const modal = page.getByRole('dialog', { name: 'Restore an HTML backup', exact: true });
    await expect(modal.getByRole('button', { name: 'Restore backup', exact: true })).toBeVisible();
    await expect(frame.locator('#editable')).toContainText('Latest live edit.');
    await expect(modal.getByRole('button', { name: 'Cancel', exact: true })).toBeFocused();
    await page.keyboard.press('Shift+Tab');
    await expect(modal.getByRole('button', { name: 'Restore backup', exact: true })).toBeFocused();
    await page.screenshot({ path: path.join(backupSearchEvidence, 'restore-preview-' + width + '.png') });
    await modal.frameLocator('iframe').getByRole('link', { name: 'Lesson reference' }).click();
    await expect(modal.frameLocator('iframe').locator('h1')).toHaveText('Recovered lesson');
    await modal.frameLocator('iframe').locator('h1').click();
    await page.keyboard.press('Escape');
    await expect(modal).not.toBeVisible();
    await expect(page.getByRole('button', { name: 'Open HTML backup', exact: true })).toBeFocused();
    expect(await page.evaluate(() => (window as any).__builderCloseRequests)).toBe(0);
    await openBackupFile(page);
    await modal.getByRole('button', { name: 'Restore backup', exact: true }).click();
    await expect(modal).not.toBeVisible();
    await expect(frame.locator('#restored-editable')).toHaveText('Backup lesson text.');
    await expect(page.getByRole('button', { name: 'Undo backup restore', exact: true })).toBeVisible();
    expect(await page.evaluate(() => (window as any).__backupScriptRan)).toBeUndefined();
    expect(await frame.locator('[onclick]').count()).toBe(0);
    await page.getByRole('button', { name: 'Close ribbon tools', exact: true }).click();
    await frame.locator('#restored-editable').click(); await page.keyboard.press('End'); await page.keyboard.type(' Still editable.');
    await expect(frame.locator('#restored-editable')).toContainText('Still editable.');
    await page.keyboard.press('Alt+q'); await expect(page.getByRole('searchbox')).toBeFocused(); await page.keyboard.press('Escape');
    if (width < 1024 && !await page.locator('#builder-ribbon-tab-review').isVisible()) {
      await page.locator('#builder-ribbon-overflow > summary').click();
      await page.locator('[data-builder-show-tab="review"]').click();
    } else await page.getByRole('tab', { name: 'Review', exact: true }).click();
    const history = page.locator('#builder-version-history');
    if ((await history.getAttribute('open')) === null) await history.locator('summary').click();
    await page.getByRole('button', { name: 'Undo backup restore', exact: true }).click();
    await expect(frame.locator('#editable')).toContainText('Latest live edit.');
    expect((await geometry(page)).documentWidth).toBeLessThanOrEqual(width);
    expect(errors).toEqual([]);
  });
}

test('Backup search: storage failure retains downloadable previous document', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.addInitScript(() => { Storage.prototype.setItem = () => { throw new DOMException('Full', 'QuotaExceededError'); }; });
  const errors = await mount(page);
  await openBackupFile(page);
  await page.getByRole('button', { name: 'Restore backup', exact: true }).click();
  await expect(page.getByText('Your previous document is kept for this session only.', { exact: false })).toBeVisible();
  await expect(page.locator('[data-builder-save-status]')).toContainText('Session only');
  const downloaded = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download previous document', exact: true }).click();
  const download = await downloaded;
  const output = path.join(backupSearchEvidence, 'previous-document.html'); await download.saveAs(output);
  expect(fs.readFileSync(output, 'utf8')).toContain('Original lesson text.');
  expect(fs.readFileSync(output, 'utf8')).not.toContain('Backup lesson text.');
  await page.screenshot({ path: path.join(backupSearchEvidence, 'session-recovery.png') });
  await page.getByRole('button', { name: 'Undo backup restore', exact: true }).click();
  await expect(page.frameLocator('#document-builder-preview').locator('#editable')).toContainText('Original lesson text.');
  await expect(page.locator('[data-builder-save-status]')).toContainText('Session only');
  expect(errors).toEqual([]);
});

test('Backup search: invalid file leaves current document untouched', async ({ page }) => {
  const errors = await mount(page);
  await openBackupFile(page, 'not an HTML document', 'bad-backup.html');
  await expect(page.getByRole('alert')).toContainText('HTML document backup');
  await expect(page.getByRole('button', { name: 'Restore backup', exact: true })).not.toBeVisible();
  await expect(page.frameLocator('#document-builder-preview').locator('#editable')).toHaveText('Original lesson text.');
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog', { name: 'Restore an HTML backup', exact: true })).not.toBeVisible();
  expect(errors).toEqual([]);
});
