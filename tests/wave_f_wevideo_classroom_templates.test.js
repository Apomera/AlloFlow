import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { loadAlloModule } from './setup.js';

const require = createRequire(import.meta.url);
const ROOT = resolve(process.cwd());
const moduleDir = resolve(ROOT, 'desktop/web-app/node_modules');

const EXPECTED_TEMPLATE_IDS = [
  'book-trailer',
  'science-lab-report',
  'student-newscast',
  'historical-mini-doc',
  'bilingual-family-story',
];

const EXPECTED_PPS_LANGS = ['en', 'es', 'fr', 'pt', 'ar', 'so', 'ln', 'rw', 'vi', 'zh', 'km', 'uk'];

const EXPECTED_BACKDROPS = [
  'transparent',
  'classroom-board',
  'newsroom-studio',
  'maine-coast-gradient',
  'science-lab-grid',
];

let React;
let ReactDOMClient;
let act;
let axe;
let VS;
let root;
let host;

beforeAll(() => {
  React = require(resolve(moduleDir, 'react'));
  ReactDOMClient = require(resolve(moduleDir, 'react-dom/client'));
  ({ act } = require(resolve(moduleDir, 'react-dom/test-utils')));
  try { axe = require(resolve(moduleDir, 'axe-core')); } catch (_) { axe = require('axe-core'); }
  global.React = window.React = React;
  global.IS_REACT_ACT_ENVIRONMENT = true;
  Object.defineProperty(window, 'indexedDB', { configurable: true, value: undefined });
  Object.defineProperty(globalThis, 'indexedDB', { configurable: true, value: undefined });
  window.AlloModules = window.AlloModules || {};
  delete window.AlloModules.VideoStudio;
  loadAlloModule('video_studio_module.js');
  VS = window.AlloModules.VideoStudio;
  if (!VS) throw new Error('VideoStudio failed to register');
});

afterEach(() => {
  if (root) {
    act(() => root.unmount());
    root = null;
  }
  if (host) {
    host.remove();
    host = null;
  }
  window.__alloFocusTrapStack = [];
  vi.restoreAllMocks();
});

function makeImageData(pixels) {
  const data = new Uint8ClampedArray(pixels.length * 4);
  pixels.forEach(([r, g, b, a = 255], idx) => {
    data[idx * 4] = r;
    data[idx * 4 + 1] = g;
    data[idx * 4 + 2] = b;
    data[idx * 4 + 3] = a;
  });
  return { width: pixels.length, height: 1, data };
}

function makeMockCanvasContext() {
  const ops = [];
  return {
    ops,
    fillStyle: '',
    strokeStyle: '',
    lineWidth: 1,
    save: () => ops.push('save'),
    restore: () => ops.push('restore'),
    clearRect: (...args) => ops.push(['clearRect', ...args]),
    fillRect: (...args) => ops.push(['fillRect', ...args]),
    beginPath: () => ops.push('beginPath'),
    moveTo: (...args) => ops.push(['moveTo', ...args]),
    lineTo: (...args) => ops.push(['lineTo', ...args]),
    stroke: () => ops.push('stroke'),
    createLinearGradient: (...args) => {
      const stops = [];
      ops.push(['createLinearGradient', ...args, stops]);
      return { addColorStop: (offset, color) => stops.push([offset, color]) };
    },
  };
}

function click(element) {
  act(() => element.dispatchEvent(new MouseEvent('click', { bubbles: true })));
}

function setSelectValue(select, value) {
  const setter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, 'value').set;
  act(() => {
    setter.call(select, value);
    select.dispatchEvent(new Event('change', { bubbles: true }));
  });
}

describe('Wave F — 5 K–12 Classroom Project Starter Templates (100% Offline)', () => {
  it('exports all 5 required classroom starter templates with structured scenes and zero external URLs', () => {
    const list = VS.vsListClassroomTemplates();
    expect(list.map((t) => t.id)).toEqual(EXPECTED_TEMPLATE_IDS);

    const serializedAll = JSON.stringify({
      templates: list,
      languages: VS.VS_PPS_VITAL_LANGUAGES,
      backdrops: VS.VS_CHROMA_BACKDROPS,
    });
    expect(serializedAll).not.toMatch(/https?:\/\//i);
    expect(serializedAll).not.toMatch(/data:image\/|cdn\./i);

    for (const tpl of list) {
      expect(tpl.offlineOnly).toBe(true);
      expect(tpl.scenes).toHaveLength(4);
      expect(tpl.durationSec).toBeGreaterThanOrEqual(60);
      const built = VS.vsBuildClassroomStarterProject(tpl.id);
      expect(built.offlineOnly).toBe(true);
      expect(built.templateId).toBe(tpl.id);
      expect(built.scenes).toHaveLength(4);
      expect(built.scenePlan.items).toHaveLength(4);
      expect(built.captions).toHaveLength(4);
      expect(built.chapters).toHaveLength(4);
      expect(built.inserts).toHaveLength(4);
      expect(built.vtt).toMatch(/^WEBVTT/);
      expect(VS.vsParseVtt(built.vtt)).toHaveLength(4);
      expect(JSON.stringify(built)).not.toMatch(/https?:\/\//i);
    }
  });

  it('defines exact storyboard structures for book-trailer, science-lab-report, student-newscast, and historical-mini-doc', () => {
    const book = VS.vsBuildClassroomStarterProject('book-trailer');
    expect(book.durationSec).toBe(60);
    expect(book.scenes.map((s) => s.title)).toEqual([
      'Hook Title Card',
      'Conflict & Character Beat',
      'Visual Teaser',
      '"Read This Book" Closing Card',
    ]);

    const lab = VS.vsBuildClassroomStarterProject('science-lab-report');
    expect(lab.durationSec).toBe(90);
    expect(lab.scenes.map((s) => s.title)).toEqual([
      'Testable Question & Hypothesis',
      'Materials & Setup',
      'Data / Observation Clip',
      'Claim-Evidence-Reasoning Conclusion',
    ]);

    const news = VS.vsBuildClassroomStarterProject('student-newscast');
    expect(news.durationSec).toBe(60);
    expect(news.chromaKey.backdrop).toBe('newsroom-studio');
    expect(news.scenes.map((s) => s.title)).toEqual([
      'Anchor Desk Intro',
      'Lower-Third Headline Banner',
      'Field Report Beat',
      'Sign-Off',
    ]);

    const doc = VS.vsBuildClassroomStarterProject('historical-mini-doc');
    expect(doc.durationSec).toBe(120);
    expect(doc.scenes.map((s) => s.title)).toEqual([
      'Title & Era Context',
      'Primary Source Callout',
      'Turning Point / Voiceover Prompt',
      'Sources & Credits',
    ]);
  });

  it('supports all 12 PPS vital-document languages in bilingual-family-story including RTL Arabic', () => {
    expect(VS.VS_PPS_VITAL_LANGUAGES.map((l) => l.code)).toEqual(EXPECTED_PPS_LANGS);

    for (const code of EXPECTED_PPS_LANGS) {
      const proj = VS.vsBuildClassroomStarterProject('bilingual-family-story', { language: code });
      expect(proj.templateId).toBe('bilingual-family-story');
      expect(proj.language.code).toBe(code);
      expect(proj.bilingualTrack).toBeTruthy();
      expect(proj.bilingualTrack.secondaryLang).toBe(code);
      expect(proj.bilingualTrack.supportedLanguages).toHaveLength(12);
      expect(proj.localizations).toHaveLength(1);
      expect(proj.localizations[0].code).toBe(code);
      expect(proj.localizations[0].captions).toHaveLength(4);

      if (code === 'ar') {
        expect(proj.dir).toBe('rtl');
        expect(proj.language.isRtl).toBe(true);
        expect(proj.language.nativeName).toBe('العربية');
        expect(proj.bilingualTrack.secondaryDir).toBe('rtl');
        expect(proj.localizations[0].dir).toBe('rtl');
        expect(proj.bilingualTrack.dualTitle.secondary).toMatch(/[\u0600-\u06FF]/);
        expect(proj.captions[0].dir).toBe('rtl');
        expect(proj.captions[0].secondaryText).toMatch(/[\u0600-\u06FF]/);
      } else {
        expect(proj.dir).toBe('ltr');
        expect(proj.language.isRtl).toBe(false);
        expect(proj.bilingualTrack.secondaryDir).toBe('ltr');
        expect(proj.localizations[0].dir).toBe('ltr');
      }
    }
  });
});

describe('Wave F — Client-Side Green-Screen Chroma Key (applyChromaKeyToImageData)', () => {
  it('keys Studio Green pixels to alpha 0 while preserving non-green subject pixels at alpha 255', () => {
    const img = makeImageData([
      [0, 177, 64, 255],    // 0: exact Studio Green #00b140 -> alpha 0
      [0, 255, 0, 255],     // 1: pure green #00ff00 -> alpha 0
      [220, 175, 145, 255], // 2: skin tone -> alpha 255
      [200, 40, 40, 255],   // 3: red shirt -> alpha 255
      [40, 80, 180, 255],   // 4: blue denim -> alpha 255
      [250, 250, 250, 255], // 5: white paper -> alpha 255
      [20, 20, 20, 255],    // 6: dark hair -> alpha 255
    ]);
    const out = VS.applyChromaKeyToImageData(img, {
      enabled: true,
      keyColor: '#00b140',
      similarity: 40,
      smoothness: 10,
      spillSuppression: 60,
    });
    expect(out).toBe(img);
    expect(out.data[0 * 4 + 3]).toBe(0);
    expect(out.data[1 * 4 + 3]).toBe(0);
    expect(out.data[2 * 4 + 3]).toBe(255);
    expect(out.data[3 * 4 + 3]).toBe(255);
    expect(out.data[4 * 4 + 3]).toBe(255);
    expect(out.data[5 * 4 + 3]).toBe(255);
    expect(out.data[6 * 4 + 3]).toBe(255);
    // Skin tone RGB stays untouched (g <= (r+b)/2)
    expect([out.data[2 * 4], out.data[2 * 4 + 1], out.data[2 * 4 + 2]]).toEqual([220, 175, 145]);
  });

  it('keys Studio Blue (#0047bb) and custom hex colors accurately', () => {
    const blueImg = makeImageData([
      [0, 71, 187, 255],    // Studio Blue -> 0
      [30, 180, 50, 255],   // green plant -> 255
      [220, 175, 145, 255], // skin tone -> 255
    ]);
    VS.applyChromaKeyToImageData(blueImg, {
      enabled: true,
      keyColor: '#0047bb',
      similarity: 38,
      smoothness: 8,
      spillSuppression: 50,
    });
    expect(blueImg.data[0 * 4 + 3]).toBe(0);
    expect(blueImg.data[1 * 4 + 3]).toBe(255);
    expect(blueImg.data[2 * 4 + 3]).toBe(255);

    const customImg = makeImageData([
      [255, 0, 255, 255],   // magenta custom key -> 0
      [40, 160, 80, 255],   // green subject -> 255
    ]);
    VS.applyChromaKeyToImageData(customImg, {
      keyColor: '#f0f',
      similarity: 30,
      smoothness: 5,
    });
    expect(customImg.data[0 * 4 + 3]).toBe(0);
    expect(customImg.data[1 * 4 + 3]).toBe(255);
  });

  it('feathers edge pixels smoothly and reduces green spill on edge pixels when spillSuppression is enabled', () => {
    // Edge pixel with green spill: reddish-neutral subject tinted green
    const edgePixel = [110, 165, 105, 255];
    const withoutSpill = makeImageData([edgePixel]);
    const withSpill = makeImageData([edgePixel]);

    VS.applyChromaKeyToImageData(withoutSpill, {
      enabled: true,
      keyColor: '#00b140',
      similarity: 28,
      smoothness: 25,
      spillSuppression: 0,
    });
    VS.applyChromaKeyToImageData(withSpill, {
      enabled: true,
      keyColor: '#00b140',
      similarity: 28,
      smoothness: 25,
      spillSuppression: 85,
    });

    // Edge pixel falls in feather band -> partial alpha
    expect(withoutSpill.data[3]).toBeGreaterThan(0);
    expect(withoutSpill.data[3]).toBeLessThan(255);
    expect(withSpill.data[3]).toBe(withoutSpill.data[3]);
    // Spill suppression reduces the green channel cleanly
    expect(withoutSpill.data[1]).toBe(165);
    expect(withSpill.data[1]).toBeLessThan(withoutSpill.data[1]);
    expect(withSpill.data[1]).toBeGreaterThanOrEqual(105);
  });

  it('acts as a no-op when enabled is explicitly false and clamps sanitizer bounds', () => {
    const img = makeImageData([[0, 177, 64, 255]]);
    VS.applyChromaKeyToImageData(img, { enabled: false, keyColor: '#00b140', similarity: 80 });
    expect(Array.from(img.data)).toEqual([0, 177, 64, 255]);

    expect(VS.vsSanitizeChromaKey({
      enabled: true,
      keyColor: 'not-a-color',
      similarity: 500,
      smoothness: -9,
      spillSuppression: 140,
      backdrop: 'https://evil.example/bg.png',
    })).toEqual({
      enabled: true,
      keyColor: '#00b140',
      similarity: 100,
      smoothness: 0,
      spillSuppression: 100,
      backdrop: 'transparent',
    });
  });

  it('renders all 5 pure-canvas backdrop presets with zero external image assets', () => {
    expect(VS.VS_CHROMA_BACKDROPS.map((b) => b.id)).toEqual(EXPECTED_BACKDROPS);
    for (const preset of VS.VS_CHROMA_BACKDROPS) {
      expect(preset.cssBackground).not.toMatch(/url\(|https?:/i);
      const ctx = makeMockCanvasContext();
      VS.vsDrawChromaBackdrop(ctx, 640, 360, preset.id);
      if (preset.id === 'transparent') {
        expect(ctx.ops.some((op) => Array.isArray(op) && op[0] === 'clearRect')).toBe(true);
      } else {
        expect(ctx.ops.some((op) => Array.isArray(op) && op[0] === 'createLinearGradient')).toBe(true);
        expect(ctx.ops.some((op) => Array.isArray(op) && op[0] === 'fillRect')).toBe(true);
      }
      if (preset.id === 'science-lab-grid') {
        expect(ctx.ops.filter((op) => op === 'stroke').length).toBeGreaterThan(10);
      }
    }
  });
});

describe('Wave F — Project Round-Trip & Video Studio UI / A11y Wiring', () => {
  it('round-trips chromaKey through cleanProjectEditorState without mutating input', () => {
    const html = readFileSync(resolve(ROOT, 'video_studio/video_studio.html'), 'utf-8');
    const start = html.indexOf('  function cleanProjectEditorState(');
    const end = html.indexOf('\n  function ', start + 5);
    expect(start).toBeGreaterThan(-1);
    expect(end).toBeGreaterThan(start);
    const clean = new Function(
      'cleanTakeExportSettings',
      'return (' + html.slice(start, end) + ')'
    )((v) => (v && typeof v === 'object' ? { titleInput: String(v.titleInput || '') } : null));

    const input = {
      version: 1,
      applyToSource: true,
      name: 'Newsroom take',
      trim: { start: 0.5, end: 0.5 },
      zooms: [],
      chromaKey: {
        enabled: true,
        keyColor: '#0047BB',
        similarity: 44,
        smoothness: 18,
        spillSuppression: 75,
        backdrop: 'newsroom-studio',
      },
    };
    const before = JSON.stringify(input);
    const out = clean(input, 30);
    expect(JSON.stringify(input)).toBe(before);
    expect(out.chromaKey).toEqual({
      enabled: true,
      keyColor: '#0047bb',
      similarity: 44,
      smoothness: 18,
      spillSuppression: 75,
      backdrop: 'newsroom-studio',
    });

    // Clamps out-of-range chroma key values safely on import
    const bad = clean({
      version: 1,
      applyToSource: true,
      chromaKey: { enabled: true, keyColor: 'javascript:bad', similarity: 999, smoothness: 999, spillSuppression: -5, backdrop: 'invalid' },
    }, 10);
    expect(bad.chromaKey).toEqual({
      enabled: true,
      keyColor: '#00b140',
      similarity: 100,
      smoothness: 50,
      spillSuppression: 0,
      backdrop: 'transparent',
    });
  });

  it('wires Classroom Templates and Green-Screen Chroma Key cleanly into the popup editor and export pipeline', () => {
    const html = readFileSync(resolve(ROOT, 'video_studio/video_studio.html'), 'utf-8');
    expect(html).toContain('id="classroomTemplatesCard"');
    expect(html).toContain('id="classroomTemplateLang"');
    expect(html).toContain('data-classroom-template="book-trailer"');
    expect(html).toContain('data-classroom-template="science-lab-report"');
    expect(html).toContain('data-classroom-template="student-newscast"');
    expect(html).toContain('data-classroom-template="historical-mini-doc"');
    expect(html).toContain('data-classroom-template="bilingual-family-story"');
    expect(html).toContain('function applyClassroomTemplate(');
    expect(html).toContain("isOpenerMessage(ev, 'allostudio-load-template')");
    expect(html).toContain('id="chromaKeyCard"');
    expect(html).toContain('id="editChromaCanvas"');
    expect(html).toContain('id="chromaEnabled"');
    expect(html).toContain('id="chromaKeyColor"');
    expect(html).toContain('id="chromaSimilarity"');
    expect(html).toContain('id="chromaSmoothness"');
    expect(html).toContain('id="chromaSpill"');
    expect(html).toContain('id="chromaBackdrop"');
    expect(html).toContain('applyChromaKeyToImageData(frameData, ck)');
    expect(html).toContain('vsDrawChromaBackdrop(ctx, w, hgt, ck.backdrop)');
    expect(html).toContain('function renderEditChromaPreview()');
  });

  it('renders the Classroom Templates picker in VideoStudio React dialog with RTL Arabic preview and passes axe-core', async () => {
    const openSpy = vi.spyOn(window, 'open').mockReturnValue({ closed: false, focus: vi.fn(), postMessage: vi.fn() });
    host = document.createElement('div');
    document.body.appendChild(host);
    root = ReactDOMClient.createRoot(host);

    await act(async () => {
      root.render(React.createElement(VS, { onClose: () => {}, addToast: () => {} }));
      await Promise.resolve();
    });

    const dialog = host.querySelector('[role="dialog"]');
    expect(dialog.textContent).toContain('Classroom Templates');
    for (const id of EXPECTED_TEMPLATE_IDS) {
      expect(dialog.querySelector('[data-classroom-template="' + id + '"]')).toBeTruthy();
    }

    const langSelect = dialog.querySelector('#vs-classroom-lang');
    expect(langSelect).toBeTruthy();
    expect(langSelect.querySelectorAll('option')).toHaveLength(12);

    // Switch to Bilingual Family & Community Story + Arabic -> verify dir="rtl"
    setSelectValue(langSelect, 'ar');
    click(dialog.querySelector('[data-classroom-template="bilingual-family-story"]'));
    const rtlPreview = dialog.querySelector('[dir="rtl"][lang="ar"]');
    expect(rtlPreview).toBeTruthy();
    expect(rtlPreview.textContent).toContain('قصة عائلتنا ومجتمعنا');

    // Launch into Studio window carries template & language query params (no secrets in query)
    const loadBtn = Array.from(dialog.querySelectorAll('button')).find((b) =>
      b.textContent.includes('Load starter in Studio window')
    );
    expect(loadBtn).toBeTruthy();
    click(loadBtn);
    expect(openSpy).toHaveBeenCalledTimes(1);
    const launchedUrl = String(openSpy.mock.calls[0][0]);
    expect(launchedUrl).toContain('classroom_template=bilingual-family-story');
    expect(launchedUrl).toContain('classroom_lang=ar');

    const results = await axe.run(dialog, {
      rules: {
        'color-contrast': { enabled: false },
        region: { enabled: false },
      },
    });
    expect(results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')).toEqual([]);
  });
});
