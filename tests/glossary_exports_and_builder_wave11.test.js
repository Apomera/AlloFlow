import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright';
import { React, ReactDOMClient, act } from './helpers/games_live_harness.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

let browser;
const cleanups = [];

beforeAll(() => {
  window.React = React;
  new Function(readFileSync('export_module.js', 'utf8'))();
  new Function(readFileSync('view_export_preview_module.js', 'utf8'))();
}, 60_000);

afterEach(() => {
  cleanups.splice(0).reverse().forEach(fn => fn());
  document.querySelectorAll('.agx-overlay').forEach(node => node.remove());
  delete window.JSZip;
  delete window.PptxGenJS;
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

afterAll(async () => { await browser?.close(); }, 60_000);

const escapeXml = value => String(value == null ? '' : value).replace(/[<>&'"]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' }[c]));

describe('Wave 11: H5P Dialogcards glossary tips and plain-text fidelity', () => {
  it('populates front tips from POS/example and back tips from usable translations while stripping markdown', async () => {
    let zip;
    window.JSZip = class MockZip {
      constructor() { zip = this; this.files = new Map(); this.generateAsync = vi.fn().mockResolvedValue(new Blob()); }
      file(name, value) { this.files.set(name, value); return this; }
    };
    vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:h5p-w11');
    vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    const addToast = vi.fn();
    const api = window.AlloModules.createExport({
      liveRef: { current: { sourceTopic: 'Science', addToast, t: k => k } },
      escapeXml,
    });

    const ok = await api.handleExportH5P({
      generatedContent: {
        type: 'glossary',
        title: 'Plant Science',
        data: [
          {
            term: '**Photosynthesis**',
            def: 'Plants make food using `2 ** 3` units of light.',
            partOfSpeech: 'noun',
            example: 'Leaves perform **photosynthesis** in sunlight.',
            translations: {
              Spanish: { term: 'Fotosíntesis', def: 'Proceso con luz solar.' },
              French: { text: {} },
            },
          },
          {
            term: 'Root',
            def: 'Anchors the plant.',
          },
        ],
      },
    });
    expect(ok).toBe(true);
    const content = JSON.parse(zip.files.get('content/content.json'));
    expect(content.dialogs).toHaveLength(2);
    expect(content.dialogs[0].text).toBe('<p>Photosynthesis</p>');
    expect(content.dialogs[0].answer).toBe('<p>Plants make food using 2 ** 3 units of light.</p>');
    expect(content.dialogs[0].tips.front).toContain('(noun)');
    expect(content.dialogs[0].tips.front).toContain('Leaves perform photosynthesis in sunlight.');
    expect(content.dialogs[0].tips.back).toContain('Fotosíntesis: Proceso con luz solar.');
    expect(content.dialogs[0].tips.back).not.toContain('[object Object]');
    expect(content.dialogs[1].tips).toEqual({ front: '', back: '' });
  });
});

describe('Wave 11: PPTX glossary slide formatting, markdown hygiene, and examples', () => {
  it('renders bold emerald terms, alternating fills, example sentences, and clean speaker notes', async () => {
    const slides = [];
    window.PptxGenJS = class MockPptx {
      constructor() {
        this.ShapeType = { rect: 'rect', ellipse: 'ellipse', line: 'line' };
        this.writeFile = vi.fn().mockResolvedValue('ok');
      }
      defineSlideMaster() {}
      addSlide() {
        const slide = { texts: [], notes: [], tables: [] };
        slide.addText = (text) => { slide.texts.push(text); };
        slide.addNotes = (text) => { slide.notes.push(String(text)); };
        slide.addShape = vi.fn();
        slide.addImage = vi.fn();
        slide.addTable = (rows, options) => { slide.tables.push({ rows, options }); };
        slides.push(slide);
        return slide;
      }
    };
    const api = window.AlloModules.createExport({
      liveRef: {
        current: {
          history: [{
            id: 'g-ppt',
            type: 'glossary',
            title: 'Plant Vocab',
            data: [
              { term: '**Photosynthesis**', def: 'Makes food; `2 ** 3` steps.', example: 'Green leaves run photosynthesis.', translations: { Spanish: { term: 'Fotosíntesis', def: 'Luz solar.' } } },
              { term: 'Chlorophyll', def: 'Green pigment in leaves.' },
            ],
          }],
          sourceTopic: 'Plants',
          gradeLevel: '5',
          addToast: vi.fn(),
          t: k => k,
        },
      },
      warnLog: vi.fn(),
      debugLog: vi.fn(),
      escapeXml,
      generateUUID: () => 'uuid-w11',
    });

    const ok = await api.handleExportSlides();
    expect(ok).toBe(true);
    const glossSlide = slides.find(s => s.tables.length > 0);
    expect(glossSlide).toBeTruthy();
    const rows = glossSlide.tables[0].rows;
    expect(rows[0][0].options.fill).toBe('ECFDF5');
    expect(rows[0][0].options.color).toBe('065F46');
    expect(rows[1][0]).toBe('Photosynthesis');
    expect(rows[1][1]).toContain('Makes food; 2 ** 3 steps.');
    expect(rows[1][1]).toContain('Example: Green leaves run photosynthesis.');
    expect(rows[1][2]).toContain('Fotosíntesis: Luz solar.');
    expect(rows[2][0]).toBe('Chlorophyll');
    expect(glossSlide.notes.join('\n')).toContain('Glossary terms: Photosynthesis, Chlorophyll');
    expect(glossSlide.notes.join('\n')).not.toContain('[object Object]');
  });
});

describe('Wave 11: Document Builder glossary translation detection & a11y controls', () => {
  const FUNCTION_PROPS = ['_ensureDiffLib', 'addToast', 'applyExportPreset', 'auditOutputAccessibility', 'deleteExportPreset', 'executeExportFromPreview', 'generateCustomExportStyle', 'getExportPreviewHTML', 'handleExportH5P', 'handleExportIMS', 'handleExportQTI', 'openInAlloStudio', 'processExpertCommand', 'proposeRestyles', 'runAxeAudit', 'saveExportPreset', 'setAgentActivityLog', 'setAgentLogFullView', 'setCustomExportCSS', 'setDiffViewOpen', 'setExpertCommandInput', 'setExportAuditLoading', 'setExportAuditResult', 'setExportPreviewMode', 'setExportStylePrompt', 'setExportTheme', 'setIsAgentRunning', 'setShowBrandProfileEditor', 'setShowExportPreview', 'toggleA11yInspect', 'updateExportPreview', 'onBuilderDraftCapture', 'onExportSuccess', 'setBuilderWorkspaceMode', 'onAdvancedReviewSessionChange'];

  function mountBuilder(initial, history) {
    let latest = null;
    const View = window.AlloModules.ExportPreviewView;
    const base = {
      showExportPreview: true,
      history,
      t: k => k,
      exportPreviewMode: 'html',
      exportPreviewRef: { current: null },
      STYLE_SEEDS: {},
      FONT_OPTIONS: [],
      BUILT_IN_PRESETS: [],
      exportPresets: [],
      agentActivityLog: [],
      exportTheme: 'professional',
      theme: 'light',
      exportStylePrompt: '',
      expertCommandInput: '',
      customExportCSS: '',
      selectedFont: 'default',
      exportPreviewSource: 'history',
      getSkippedResources: () => [],
    };
    FUNCTION_PROPS.forEach(name => { base[name] = () => undefined; });
    function Host() {
      const [config, setConfig] = React.useState({ includeGlossary: true, ...initial });
      latest = config;
      return React.createElement(View, {
        ...base,
        exportConfig: config,
        setExportConfigAndRefresh: update => setConfig(prev => (typeof update === 'function' ? update(prev) : update)),
      });
    }
    const container = document.createElement('div');
    document.body.append(container);
    const root = ReactDOMClient.createRoot(container);
    const quiet = vi.spyOn(console, 'error').mockImplementation(() => {});
    act(() => root.render(React.createElement(Host)));
    cleanups.push(() => { act(() => root.unmount()); container.remove(); quiet.mockRestore(); });
    return { container, getLatest: () => latest };
  }

  it('rejects empty translation wrappers and detects structured translations inside object-wrapped glossaries', () => {
    const emptyWrap = mountBuilder({}, [{ id: 'g1', type: 'glossary', data: [{ term: 'Leaf', def: 'Plant part.', translations: { Spanish: {}, French: { text: {} } } }] }]);
    const emptyGroup = emptyWrap.container.querySelector('[role="radiogroup"][aria-labelledby="export-glossary-display-label"]');
    const emptyRadios = [...emptyGroup.querySelectorAll('label')];
    expect(emptyRadios.every(l => l.className.includes('min-h-11'))).toBe(true);
    const bilingualDisabled = emptyRadios.find(l => l.textContent.includes('Bilingual')).querySelector('input').disabled;
    expect(bilingualDisabled).toBe(true);
    expect(emptyWrap.container.querySelector('[aria-label="Glossary display mode"]').textContent).not.toContain('Bilingual');

    // Structured object translation inside { terms: [...] }, ignoring deselected entries
    const structured = mountBuilder({ glossaryDisplayMode: 'bilingual' }, [{
      id: 'g2',
      type: 'glossary',
      data: {
        terms: [
          { term: 'Leaf', def: 'Plant part.', translations: { Spanish: { term: 'Hoja', def: 'Parte de una planta.' } } },
          { term: 'Ignored', def: 'Unchecked', isSelected: false, translations: { German: 'Blatt' } },
        ],
      },
    }]);
    const langLabels = [...structured.container.querySelectorAll('[data-export-glossary-languages] label')].map(l => l.textContent.trim());
    expect(langLabels).toEqual(['Spanish']);
    expect(structured.container.querySelector('[aria-label="Glossary display mode"]').textContent).toContain('Bilingual');

    // Unchecking the only language shows empty notice + working Select all recovery button
    const checkbox = structured.container.querySelector('[data-export-glossary-languages] input[type="checkbox"]');
    act(() => checkbox.click());
    expect(structured.getLatest().glossaryBilingualLanguages).toEqual([]);
    const emptyNotice = structured.container.querySelector('[data-export-glossary-languages-empty]');
    expect(emptyNotice).not.toBeNull();
    act(() => emptyNotice.querySelector('button').click());
    expect(structured.getLatest().glossaryBilingualLanguages).toBeUndefined();
    expect(structured.container.querySelector('[data-export-glossary-languages-empty]')).toBeNull();
  }, 60_000);
});

describe('Wave 11: Word List Export dialog Reading-Theme WCAG AA contrast in Chromium', () => {
  const ratios = async (page, selector) => page.locator(selector).evaluateAll(elements => {
    const rgb = s => s.match(/[\d.]+/g).slice(0, 3).map(Number);
    const lum = c => c.map(v => v / 255).map(v => v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4).reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0);
    return elements
      .filter(el => el.getBoundingClientRect().width > 0 && el.getBoundingClientRect().height > 0 && getComputedStyle(el).visibility !== 'hidden')
      .map(el => {
        let node = el;
        let bg = 'rgb(255,255,255)';
        while (node) {
          const c = getComputedStyle(node).backgroundColor;
          if (c !== 'transparent' && c !== 'rgba(0, 0, 0, 0)') { bg = c; break; }
          node = node.parentElement;
        }
        const fg = getComputedStyle(el).color;
        const a = lum(rgb(fg));
        const b = lum(rgb(bg));
        return {
          cls: el.className || el.tagName,
          text: (el.value || el.textContent || '').trim().slice(0, 40),
          fg,
          bg,
          ratio: Number(((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)).toFixed(2)),
        };
      });
  });

  it('maintains >= 4.5:1 contrast across Light, Warm, Dark, and High Contrast reading themes', async () => {
    browser ||= await chromium.launch({ headless: true });
    const page = await browser.newPage({ viewport: { width: 1024, height: 860 }, reducedMotion: 'reduce' });
    try {
      await page.setContent(`<!doctype html><html><head><style>
        html[data-reading-theme="warm"] {
          --allo-rt-surface-raised: #fdf6e3;
          --allo-rt-surface-muted: #f5ecd9;
          --allo-rt-fg: #4a3728;
          --allo-rt-fg-muted: #5b4636;
          --allo-rt-border: #c9b791;
          --allo-rt-link: #6e5636;
          --allo-rt-focus: #6e5636;
        }
      </style></head><body><button id="open">Open</button></body></html>`);
      await page.addScriptTag({ content: readFileSync('export_module.js', 'utf8') });
      await page.evaluate(() => {
        window.__gxApi = window.AlloModules.createExport({
          liveRef: {
            current: {
              generatedContent: {
                type: 'glossary',
                title: 'Plant Science',
                data: [
                  { term: 'Photosynthesis', def: 'Plants use sunlight to make food.', tier: 'Academic', translations: { Spanish: 'Fotosíntesis: Luz solar.' } },
                  { term: 'Chlorophyll', def: 'Green pigment in leaves.', tier: 'Domain-Specific' },
                ],
              },
              t: k => k,
              addToast: () => {},
            },
          },
          escapeXml: String,
        });
        window.__gxApi.handleExportGlossaryFile('chooser', { opener: document.getElementById('open') });
      });

      const themes = [
        { name: 'default', attr: '', cls: '' },
        { name: 'warm', attr: 'warm', cls: '' },
        { name: 'dark', attr: 'dark', cls: '' },
        { name: 'html-dark', attr: '', cls: 'dark' },
        { name: 'highContrast', attr: 'highContrast', cls: '' },
      ];

      for (const th of themes) {
        await page.evaluate(({ attr, cls }) => {
          document.documentElement.className = cls;
          if (attr) document.documentElement.setAttribute('data-reading-theme', attr);
          else document.documentElement.removeAttribute('data-reading-theme');
        }, th);
        const samples = await ratios(
          page,
          '.agx-dialog h2, .agx-format, .agx-label, .agx-dialog select, .agx-note, .agx-preview, .agx-btn'
        );
        expect(samples.length).toBeGreaterThan(0);
        expect(samples.filter(s => s.ratio < 4.5), `chooser ${th.name}`).toEqual([]);
      }

      // Open Quizlet dialog and verify contrast in Dark & High Contrast
      await page.locator('.agx-dialog input[value="quizlet"]').check();
      await page.locator('.agx-btn-primary').click();
      for (const attr of ['dark', 'highContrast']) {
        await page.evaluate(a => document.documentElement.setAttribute('data-reading-theme', a), attr);
        const qSamples = await ratios(page, '.agx-dialog h2, .agx-note, .agx-status, .agx-sample dt, .agx-sample dd, .agx-btn');
        expect(qSamples.length).toBeGreaterThan(0);
        expect(qSamples.filter(s => s.ratio < 4.5), `quizlet ${attr}`).toEqual([]);
      }
    } finally {
      await page.close();
    }
  }, 60_000);
});
