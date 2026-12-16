// Third round of follow-ups to docs/review-backlog-2026-10-27.md, 2026-12-15.
// Slides: answer-key timeline slides carry the Sequence editor's order rules
//   ("Either order with step 3", "Path A: condition"). Shuffled student slides do not.
// Printed Concept Sort: a card the teacher marked "Ask why" gets a writing line on
//   paper copies, an optional typed note box on the interactive exported page, and the
//   teacher answer key marks it.
// Language packs: the strings for both features are translated in every pack that is
//   not on native-review hold.
//
// Mutation check: R3_EXPORT_MODULE and R3_PIPELINE_MODULE set to the pre-change
// export_module.js and doc_pipeline_module.js make the slide and print tests fail.
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { loadAlloModule } from './setup.js';
import langSources from '../dev-tools/i18n/lang_src_lib.cjs';

const require = createRequire(import.meta.url);
let pipeline;

beforeAll(() => {
  global.React = window.React = require(resolve(process.cwd(), 'desktop/web-app/node_modules/react'));
  window.AlloLanguageContext = React.createContext({ t: key => key });
  window.__alloT = key => key;
  window.AlloIcons = window.AlloIcons || {};
  window.AlloModules = window.AlloModules || {};
  loadAlloModule('timeline_revision_module.js');
  loadAlloModule('export_handlers_module.js');
  loadAlloModule(process.env.R3_EXPORT_MODULE || 'export_module.js');
  loadAlloModule(process.env.R3_PIPELINE_MODULE || 'doc_pipeline_module.js');
  const stub = async () => '{}';
  pipeline = window.AlloModules.createDocPipeline({
    callGemini: stub, callGeminiVision: stub, callImagen: async () => null, addToast: () => {},
    t: key => key, isRtlLang: () => false, updateExportPreview: () => {}, getDefaultTitle: () => 'Document', state: {},
  });
}, 120000);

afterEach(() => {
  delete window.PptxGenJS;
  vi.restoreAllMocks();
});

const escapeXml = (value) => String(value == null ? '' : value).replace(/[<>&'"]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' }[c]));
const createExport = (live) => window.AlloModules.createExport({ liveRef: { current: live }, warnLog: vi.fn(), debugLog: vi.fn(), escapeXml, generateUUID: () => '12345678-1234-1234-1234-123456789abc' });

// Steps 2 and 3 may swap; steps 4 and 5 are two named paths.
const sequence = () => ({
  id: 'seq-slides', type: 'timeline', title: 'Bake bread',
  data: { items: [
    { id: 's1', event: 'Mix flour and water', date: '1' },
    { id: 's2', event: 'Add salt', date: '2', parallelWith: ['s3'] },
    { id: 's3', event: 'Add yeast', date: '3', parallelWith: ['s2'] },
    { id: 's4', event: 'Bake in an oven', date: '4', branchGroup: 'A', branchLabel: 'If you have an oven' },
    { id: 's5', event: 'Cook in a pan', date: '5', branchGroup: 'B' },
  ] },
});

async function slideTexts(options, t = key => key) {
  const slides = [];
  window.PptxGenJS = class {
    constructor() { this.ShapeType = { rect: 'rect', ellipse: 'ellipse', line: 'line' }; this.writeFile = vi.fn().mockResolvedValue('ok'); }
    defineSlideMaster() {}
    addSlide() { const slide = { texts: [], notes: [], addText(text, opts) { slide.texts.push({ text, opts }); }, addNotes(n) { slide.notes.push(n); }, addShape() {}, addImage() {}, addTable() {} }; slides.push(slide); return slide; }
  };
  const addToast = vi.fn();
  const api = createExport({ history: [sequence()], sourceTopic: 'Bread', gradeLevel: '5', addToast, t });
  const ok = await api.handleExportSlides(options);
  expect(ok, JSON.stringify(addToast.mock.calls)).not.toBe(false);
  return slides.flatMap(s => s.texts.map(x => (typeof x.text === 'string' ? x.text : '')));
}

describe('timeline slides carry the order rules', () => {
  it('notes either-order steps and named paths on the answer-key order', async () => {
    const texts = await slideTexts({});
    expect(texts).toContain('Either order with step 3');
    expect(texts).toContain('Either order with step 2');
    expect(texts).toContain('Path A: If you have an oven');
    expect(texts).toContain('Path B');
    expect(texts.filter(x => /^Either order|^Path /.test(x))).toHaveLength(4);
  });

  it('uses the translated wording when the pack has it', async () => {
    const es = { 'timeline.order_rules.badge_either': 'En cualquier orden con el paso {steps}', 'timeline.order_rules.path_option': 'Camino {name}' };
    const texts = await slideTexts({}, key => es[key] || key);
    expect(texts).toContain('En cualquier orden con el paso 3');
    expect(texts).toContain('Camino A: If you have an oven');
  });

  it('leaves the notes off shuffled assessment slides', async () => {
    const texts = await slideTexts({ assessmentMode: true });
    expect(texts.some(x => /Either order|^Path /.test(x))).toBe(false);
  });
});

const conceptSort = () => ({
  id: 'cs-print', type: 'concept-sort', title: 'Animals',
  data: {
    categories: [{ id: 'mammal', label: 'Mammals' }, { id: 'fish', label: 'Fish' }],
    items: [
      { id: 'dog', content: 'Dog', categoryId: 'mammal', askReason: true },
      { id: 'whale', content: 'Whale', categoryId: 'mammal' },
      { id: 'salmon', content: 'Salmon', categoryId: 'fish' },
    ],
  },
});
const reasonLines = (html) => [...html.matchAll(/class="alloflow-cs-reason-line"[^>]*>/g)];
const stripWith = (html, text) => {
  const strips = html.split('class="alloflow-cs-strip"').slice(1);
  return strips.find(s => s.includes('alloflow-cs-item-text') && s.split('alloflow-cs-item-text')[1].includes('>' + text + '<')) || '';
};

describe('printed Concept Sort and "Ask why"', () => {
  it('gives only the marked card a writing line on a paper worksheet', () => {
    const html = pipeline.generateResourceHTML(conceptSort(), false, {}, { annotations: [], isWorksheet: true });
    expect(reasonLines(html)).toHaveLength(1);
    expect(stripWith(html, 'Dog')).toContain('Why does this fit here?');
    expect(stripWith(html, 'Dog')).toContain('Teacher asked');
    expect(stripWith(html, 'Whale')).not.toContain('alloflow-cs-reason-line');
    const paper = pipeline.generateResourceHTML(conceptSort(), false, {}, { annotations: [], conceptSortInteractive: false });
    expect(reasonLines(paper)).toHaveLength(1);
  });

  it('adds no writing line to the interactive exported page', () => {
    const html = pipeline.generateResourceHTML(conceptSort(), false, {}, { annotations: [] });
    expect(html).toContain('alloflow-cs-place-btn');
    expect(reasonLines(html)).toHaveLength(0);
  });

  it('marks the card in the teacher answer key and nowhere else', () => {
    const html = pipeline.generateResourceHTML(conceptSort(), true, {}, { annotations: [], isWorksheet: true });
    expect(reasonLines(html)).toHaveLength(0);
    const key = html.split('alloflow-cs-answer-key')[1] || '';
    expect(key).toMatch(/Dog <span class="alloflow-cs-ask-reason-key"[^>]*>\(Ask why\)<\/span>/);
    expect((key.match(/alloflow-cs-ask-reason-key/g) || [])).toHaveLength(1);
  });

  it('escapes the strings it adds', () => {
    const p = window.AlloModules.createDocPipeline({
      callGemini: async () => '{}', callGeminiVision: async () => '{}', callImagen: async () => null, addToast: () => {},
      t: key => (key === 'concept_sort.placement_reason_prompt' ? 'Why <b>here</b>?' : key), isRtlLang: () => false,
      updateExportPreview: () => {}, getDefaultTitle: () => 'Document', state: {},
    });
    const html = p.generateResourceHTML(conceptSort(), false, {}, { annotations: [], isWorksheet: true });
    expect(html).toContain('Why &lt;b&gt;here&lt;/b&gt;?');
  });
});

describe('exported Concept Sort page: typed reason on "Ask why" cards', () => {
  it('adds an optional note box, saved as a response, to the marked card only', () => {
    const html = pipeline.generateResourceHTML(conceptSort(), false, {}, { annotations: [] });
    const boxes = [...html.matchAll(/<textarea[^>]*data-allo-response-key="cs-print:concept-sort:(\d+):reason"[^>]*>/g)];
    expect(boxes.map(m => m[1])).toEqual(['0']);
    expect(boxes[0][0]).toContain('data-allo-response-type="free-response"');
    expect(boxes[0][0]).toContain('data-allo-question="Dog"');
    expect(boxes[0][0]).not.toContain('required');
    expect(stripWith(html, 'Dog')).toMatch(/<label for="alloflow-cs-reason-cs-print-0"[^>]*>Why does this fit here\?/);
    expect(pipeline.generateResourceHTML(conceptSort(), true, {}, { annotations: [] })).not.toContain('alloflow-cs-reason"');
    expect(pipeline.generateResourceHTML(conceptSort(), false, {}, { annotations: [], isWorksheet: true })).not.toContain(':reason"');
  });

  it('lets a student type in the box without selecting or moving the card', async () => {
    const { JSDOM, VirtualConsole } = await import('jsdom');
    const html = pipeline.generateFullPackHTML([conceptSort()], 'Animals', false, {}, { annotations: [] });
    const errors = [];
    const virtualConsole = new VirtualConsole();
    virtualConsole.on('jsdomError', error => { const m = String((error && (error.stack || error.message)) || error || ''); if (/SyntaxError|Uncaught/i.test(m)) errors.push(m); });
    const dom = new JSDOM(html, { runScripts: 'dangerously', pretendToBeVisual: true, url: 'https://example.test/sort.html?nickname=TestLearner', virtualConsole });
    await new Promise(done => {
      if (dom.window.document.readyState === 'complete') dom.window.setTimeout(done, 0);
      else dom.window.addEventListener('DOMContentLoaded', () => dom.window.setTimeout(done, 0), { once: true });
    });
    expect(errors).toEqual([]);
    const doc = dom.window.document;
    const box = doc.querySelector('textarea[data-allo-response-key$=":reason"]');
    const card = box.closest('.alloflow-cs-strip');
    box.click();
    box.dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: ' ', bubbles: true }));
    expect(card.classList.contains('alloflow-cs-selected')).toBe(false);
    card.querySelector('.alloflow-cs-item-text').click();
    expect(card.classList.contains('alloflow-cs-selected')).toBe(true);
    box.value = 'Dogs feed their puppies milk.';
    doc.querySelector('.alloflow-cs-place-btn[data-place-for="mammal"]').click();
    const placed = doc.querySelector('[data-dropzone-for="mammal"] textarea[data-allo-response-key$=":reason"]');
    expect(placed && placed.value).toBe('Dogs feed their puppies milk.');
    dom.window.close();
  }, 120000);
});

describe('language packs carry the new strings', () => {
  const HELD = new Set(['lingala', 'acholi', 'marshallese', 'chin_falam', 'chin_hakha', 'karen']);
  const KEYS = [
    'timeline.order_rules.either_order', 'timeline.order_rules.badge_either', 'timeline.order_rules.path_option',
    'timeline.order_rules.swap_suggestion', 'timeline.game.structure_branching_badge', 'timeline.game.fork_step_badge',
    'timeline.game.step_reason_prompt', 'timeline.game.your_reason_label',
    'concept_sort.placement_reason_requested', 'concept_sort.placement_reason_prompt', 'concept_sort.ask_reason_short',
  ];
  it('translates them, with placeholders intact, in every pack not on hold', () => {
    const source = langSources.loadSourceStrings();
    const slugs = langSources.getLangSlugs().filter(slug => !HELD.has(slug));
    expect(slugs.length).toBeGreaterThan(50);
    const braces = s => (String(s).match(/\{\w+\}/g) || []).sort().join(' ');
    const problems = [];
    for (const slug of slugs) {
      const pack = langSources.loadPack(slug) || {};
      for (const key of KEYS) {
        const value = pack[key];
        if (typeof value !== 'string' || !value.trim()) problems.push(slug + ' / ' + key + ': missing');
        else if (value.trim() === source[key].trim()) problems.push(slug + ' / ' + key + ': still English');
        else if (braces(value) !== braces(source[key])) problems.push(slug + ' / ' + key + ': placeholders differ');
      }
    }
    expect(problems).toEqual([]);
  }, 240000);
});

describe('sequence and Concept Sort strings are not half-translated', () => {
  it('keeps Arabic out of the Persian packs and English fragments out of every pack', () => {
    const HELD = new Set(['lingala', 'acholi', 'marshallese', 'chin_falam', 'chin_hakha', 'karen']);
    const source = langSources.loadSourceStrings();
    const keys = Object.keys(source).filter(k => /^(timeline\.game\.|concept_sort\.)/.test(k) && typeof source[k] === 'string');
    const problems = [];
    for (const slug of langSources.getLangSlugs().filter(s => !HELD.has(s))) {
      const pack = langSources.loadPack(slug) || {};
      for (const key of keys) {
        const value = pack[key];
        if (typeof value !== 'string' || value.trim() === source[key].trim()) continue;
        // Arabic-only letters (Persian writes ی ک and has no ة) and Arabic words seen in these packs.
        if ((slug === 'dari' || slug === 'farsi') && /[ةيكى]|لماذا|أفضل|تحقق/.test(value)) problems.push(slug + ' / ' + key + ': Arabic');
        if (/^Arrange\b|\bSequence\b|\bCheck Order\b|\b(Prüfen|Periksa|Angalia|Controllo|Suriin) Order\b/.test(value)) problems.push(slug + ' / ' + key + ': English left in');
      }
    }
    expect(problems).toEqual([]);
  }, 240000);
});
