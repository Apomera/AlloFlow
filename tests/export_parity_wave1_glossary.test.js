import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';

const require = createRequire(import.meta.url);
const ROOT = process.cwd();

let pipeline;
let exportFactory;
let glossaryBuildStudySheetHtml;

const TINY_WAV = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=';
const TINY_SVG = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12"/>');

const richEntry = {
  entryId: 'e-photo',
  term: 'Photosynthesis',
  term_en: 'Photosynthesis',
  def: 'Process by which plants use sunlight to make food.',
  pos: 'noun',
  tier: 'Tier 3',
  syllables: ['pho', 'to', 'syn', 'the', 'sis'],
  stressedSyllable: 2,
  phoneticSpelling: 'foh-toh-SIN-thuh-sis',
  ipa: '/ˌfoʊtoʊˈsɪnθəsɪs/',
  example: 'Leaves carry out photosynthesis during the day.',
  contextSentence: 'Sunlight drives photosynthesis inside every green leaf.',
  etymology: 'From Greek photos (light) + synthesis (putting together).',
  roots: [
    { root: 'photo-', lang: 'Greek', meaning: 'light', related: ['photograph', 'photon'] },
    { root: 'syn-', lang: 'Greek', meaning: 'together', related: ['synchronize'] },
  ],
  defSource: 'dictionary',
  image: TINY_SVG,
  imageAlt: 'Leaf diagram',
  translations: {
    Spanish: 'Fotosíntesis: Las plantas usan luz solar.',
    Arabic: 'التمثيل الضوئي: عملية إنتاج الغذاء في النباتات.',
  },
};

const richResource = () => ({
  id: 'g-rich',
  type: 'glossary',
  title: 'Plant Science Glossary',
  data: [richEntry],
  karaokeAudio: {
    version: 4,
    entries: {
      k1: {
        identity: {
          adapterId: 'alloflow.glossary.read-aloud',
          scopeId: 'main',
          segmentId: 'entry/e-photo/term',
          spokenText: 'Photosynthesis',
        },
        mime: 'audio/wav',
        audio: TINY_WAV,
      },
    },
  },
});

beforeAll(() => {
  window.React ||= require(resolve(ROOT, 'desktop/web-app/node_modules/react'));
  new Function(readFileSync(resolve(ROOT, 'doc_pipeline_module.js'), 'utf8'))();
  pipeline = window.AlloModules.createDocPipeline({
    callGemini: async () => '{}',
    callGeminiVision: async () => '{}',
    callImagen: async () => null,
    addToast: () => {},
    t: (k) => k,
    isRtlLang: (lang) => lang === 'Arabic',
    updateExportPreview: () => {},
    getDefaultTitle: () => 'Vocabulary',
    state: {},
  });
  delete window.AlloModules.Export;
  new Function(readFileSync(resolve(ROOT, 'export_module.js'), 'utf8'))();
  exportFactory = window.AlloModules.createExport;

  new Function(readFileSync(resolve(ROOT, 'view_glossary_module.js'), 'utf8'))();
  glossaryBuildStudySheetHtml = window.AlloModules.GlossaryView.helpers.glossaryBuildStudySheetHtml;
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

function renderDoc(config = {}, worksheet = false) {
  const html = pipeline.generateFullPackHTML([richResource()], 'Pack', worksheet, {}, {
    includeGlossary: true,
    includeTeacherKey: false,
    annotations: [],
    ...config,
  });
  return new DOMParser().parseFromString(html, 'text/html');
}

describe('Wave 1: Glossary parity across Document Builder modes', () => {
  it('renders pronunciation, syllables, IPA, POS, examples, context, roots, related words, dict credit, and audio by default in table mode', () => {
    const doc = renderDoc({ glossaryDisplayMode: 'table' });
    const text = doc.body.textContent;
    expect(text).toContain('pho·to·syn·the·sis');
    expect(doc.querySelector('.alloflow-gloss-stress')?.textContent).toBe('syn');
    expect(text).toContain('/foh-toh-SIN-thuh-sis/');
    expect(text).toContain('/ˌfoʊtoʊˈsɪnθəsɪs/');
    expect(text).toContain('noun');
    expect(text).toContain('Leaves carry out photosynthesis during the day.');
    expect(text).toContain('Sunlight drives photosynthesis inside every green leaf.');
    expect(text).toContain('From Greek photos (light) + synthesis (putting together).');
    expect(text).toContain('photo-');
    expect(text).toContain('photograph, photon, synchronize');
    expect(doc.querySelector('[data-dictionary-credits]')).toBeTruthy();
    expect(doc.querySelector('[data-gloss-audio]')).toBeTruthy();
  });

  it('leaves the teacher-facing tier badge out of every glossary layout unless it is turned on', () => {
    for (const mode of ['table', 'bilingual', 'flash-cards', 'language-cards']) {
      const off = renderDoc({ glossaryDisplayMode: mode });
      expect(off.querySelector('[data-gloss-tier]')).toBeNull();
      expect(off.body.textContent).not.toContain('Tier 3');
      const on = renderDoc({ glossaryDisplayMode: mode, glossaryIncludeTier: true });
      expect(on.querySelector('[data-gloss-tier]')?.textContent).toBe('Tier 3');
    }
  });

  it('honors Document Builder opt-out checkboxes for each rich detail group', () => {
    const doc = renderDoc({
      glossaryDisplayMode: 'table',
      glossaryIncludePronunciation: false,
      glossaryIncludeTier: false,
      glossaryIncludeExamples: false,
      glossaryIncludeEtymology: false,
    });
    expect(doc.querySelector('[data-gloss-pronunciation]')).toBeNull();
    expect(doc.querySelector('[data-gloss-tier]')).toBeNull();
    expect(doc.querySelector('[data-gloss-example]')).toBeNull();
    expect(doc.querySelector('[data-gloss-context]')).toBeNull();
    expect(doc.querySelector('[data-gloss-etymology]')).toBeNull();
  });

  it('keeps bilingual <th scope="row"> term-only while placing rich details in Definition cell', () => {
    const doc = renderDoc({ glossaryDisplayMode: 'bilingual', glossaryIncludeTier: true });
    const row = doc.querySelector('table[data-gloss-bilingual] tbody tr');
    expect(row.querySelector('th[scope="row"]').textContent).toBe('Photosynthesis');
    const defCell = row.children[1].textContent;
    expect(defCell).toContain('Tier 3');
    expect(defCell).toContain('/ˌfoʊtoʊˈsɪnθəsɪs/');
    expect(defCell).toContain('Leaves carry out photosynthesis');
    expect(defCell).toContain('photo-');
  });

  it('includes rich fields in flash-cards and language-cards while keeping worksheet and word-wall clean', () => {
    for (const mode of ['flash-cards', 'language-cards']) {
      const doc = renderDoc({ glossaryDisplayMode: mode, glossaryIncludeTier: true });
      expect(doc.querySelector('.alloflow-glossary-card-front')?.textContent).toContain('Tier 3');
      expect(doc.querySelector('.alloflow-glossary-card-front')?.textContent).toContain('noun');
      expect(doc.querySelector('.alloflow-glossary-card-back')?.textContent).toContain('Leaves carry out photosynthesis');
      expect(doc.querySelector('.alloflow-glossary-card-back')?.textContent).toContain('photo-');
    }
    const ws = renderDoc({ glossaryDisplayMode: 'worksheet' }, true);
    expect(ws.querySelector('[data-gloss-etymology]')).toBeNull();
    expect(ws.querySelector('[data-gloss-example]')).toBeNull();
    const wall = renderDoc({ glossaryDisplayMode: 'word-wall' }, true);
    expect(wall.querySelector('[data-gloss-etymology]')).toBeNull();
    expect(wall.querySelector('[data-gloss-pronunciation]')).toBeNull();
  });

  it('hides examples and etymology inside self-test <details> cells so definitions are not spoiled', () => {
    const doc = renderDoc({ glossaryDisplayMode: 'table', glossarySelfTest: true });
    const detail = doc.querySelector('details.alloflow-glossary-cell');
    expect(detail).toBeTruthy();
    expect(detail.querySelector('[data-gloss-example]')).toBeTruthy();
    expect(detail.querySelector('[data-gloss-etymology]')).toBeTruthy();
  });
});

describe('Wave 1: Glossary parity in Standalone Flashcards, CSV/Anki, Study Sheet, and H5P', () => {
  it('exports exampleSentence and language-mode rich backs in Standalone Flashcards HTML, without the teacher-facing tier', () => {
    const files = [];
    vi.stubGlobal('Blob', class { constructor(parts) { this.text = parts.join(''); files.push(this); } });
    vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:fc');
    vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    const res = richResource();
    res.data = [{ ...richEntry, example: '', exampleSentence: 'Example via exampleSentence.' }];
    const api = exportFactory({ liveRef: { current: { generatedContent: res, t: k => k, addToast: vi.fn() } }, escapeXml: String });
    api.handleExportFlashcards('language', { includeAudio: false, useReadingSettings: false });
    const html = files.at(-1).text;
    expect(html).not.toContain('Tier 3');
    expect(html).toContain('Example via exampleSentence.');
    expect(html).toContain('photo-');
  });

  it('appends dynamic rich columns to CSV and Notes column to Anki only when populated', () => {
    const files = [];
    vi.stubGlobal('Blob', class { constructor(parts) { this.text = parts.join(''); files.push(this); } });
    vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:wl');
    vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    const api = exportFactory({ liveRef: { current: { generatedContent: richResource(), t: k => k, addToast: vi.fn() } }, escapeXml: String });
    api.handleExportGlossaryFile('csv');
    const csv = files.at(-1).text;
    expect(csv).toContain('Part of Speech,Pronunciation,Example,In the text,Word Roots');
    expect(csv).toContain('noun');
    expect(csv).toContain('/ˌfoʊtoʊˈsɪnθəsɪs/');
    api.handleExportGlossaryFile('anki', { back: 'definition' });
    const anki = files.at(-1).text;
    expect(anki).toContain('#columns:Front\tBack\tTags\tNotes');
    expect(anki).toContain('Example: Leaves carry out photosynthesis');
  });

  it('renders rich pronunciation, examples, context, roots, images, and RTL dir in Study Sheet HTML', () => {
    const html = glossaryBuildStudySheetHtml({
      title: 'Plant Science',
      items: [richEntry],
      selfCheck: false, options: { roots: true },
      language: 'Arabic',
      dictionaryCredit: 'Some definitions are adapted from Wiktionary.',
    });
    expect(html).toContain('<html lang="ar" dir="rtl">');
    expect(html).toContain('/ˌfoʊtoʊˈsɪnθəsɪs/');
    expect(html).toContain('Sunlight drives photosynthesis');
    expect(html).toContain('photo-');
    expect(html).toContain('<img src="data:image/svg+xml');
    expect(html).toContain('adapted from Wiktionary');
  });

  it('picks up prepared karaokeAudio and rich tips in H5P Dialogcards export', async () => {
    const zipFiles = {};
    const FakeJSZip = function () {
      this.file = (name, content) => { zipFiles[name] = content; };
      this.generateAsync = async () => new Blob(['zip']);
    };
    vi.stubGlobal('JSZip', FakeJSZip);
    vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:h5p');
    vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    const api = exportFactory({
      liveRef: { current: { generatedContent: richResource(), t: k => k, addToast: vi.fn(), isTeacherMode: true } },
      escapeXml: String,
    });
    const ok = await api.handleExportH5P({ generatedContent: richResource() });
    expect(ok).toBe(true);
    const content = JSON.parse(zipFiles['content/content.json']);
    const d = content.dialogs[0];
    expect(d.tips.front).toContain('(noun)');
    expect(d.tips.front).not.toContain('Tier 3');
    expect(d.tips.front).toContain('/ˌfoʊtoʊˈsɪnθəsɪs/');
    expect(d.tips.back).toContain('Sunlight drives photosynthesis');
    expect(d.tips.back).toContain('photo-');
    expect(Array.isArray(d.audio) && d.audio.length).toBe(1);
    expect(Object.keys(zipFiles).some(k => k.startsWith('content/audios/'))).toBe(true);
  });
});
