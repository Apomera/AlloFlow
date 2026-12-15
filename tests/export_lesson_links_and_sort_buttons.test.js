// HTML export: lesson plan materials link to their resource instead of printing its id,
// and a concept sort card offers its category buttons inside the card.
import { beforeAll, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const REPO = process.cwd().replace(/\\/g, '/');
const require = createRequire(REPO + '/package.json');
const { JSDOM, VirtualConsole } = require('jsdom');

let pipeline;
beforeAll(() => {
  const host = new JSDOM('<!doctype html><html><head></head><body></body></html>', { runScripts: 'outside-only', pretendToBeVisual: true, url: 'http://localhost/', virtualConsole: new VirtualConsole() }).window;
  host.React = require(REPO + '/desktop/web-app/node_modules/react');
  host.eval(readFileSync('doc_pipeline_module.js', 'utf8'));
  pipeline = host.AlloModules.createDocPipeline({ callGemini: async () => '{}', callGeminiVision: async () => '{}', callImagen: async () => null, addToast: () => {}, t: key => key, isRtlLang: () => false, updateExportPreview: () => {}, getDefaultTitle: () => 'Resource', state: {} });
});
const pack = (items, config = {}) => pipeline.generateFullPackHTML(items, 'Pack', false, {}, { includeTeacherKey: false, annotations: [], ...config });

describe('lesson plan materials in the HTML export', () => {
  const glossary = { id: 'gloss-1', type: 'glossary', title: 'Plant words', data: [{ term: 'Leaf', def: 'A plant part that makes food.' }] };
  const plan = materials => ({ id: 'plan-1', type: 'lesson-plan', title: 'Lesson Plan', data: {
    essentialQuestion: 'How do plants make food from the Glossary (resource:1797292903364pz9cjpl2t)?',
    objectives: ['Name two plant parts.'], materialsNeeded: materials,
  } });

  it('turns "Title (resource:ID)" into a link to that resource and never prints the id', () => {
    const html = pack([glossary, plan(['Plant words (resource:gloss-1)', '[QUIZ] "Quick check" (ID: gone-42)', 'Scissors and glue'])]);
    const section = new JSDOM(html).window.document.getElementById('plan-1');
    expect(section, 'lesson plan section').toBeTruthy();
    const link = Array.from(section.querySelectorAll('a')).find(a => a.textContent.trim() === 'Plant words');
    expect(link && link.getAttribute('href')).toBe('#gloss-1');
    const text = section.textContent;
    expect(text).toContain('Quick check');
    expect(text).toContain('Scissors and glue');
    expect(text).not.toMatch(/resource:|\(ID:|gone-42|1797292903364pz9cjpl2t/);
    expect(section.querySelector('a[href^="resource:"]')).toBeNull();
  }, 60000);
});

describe('concept sort in the HTML export', () => {
  const sort = { id: 'cs-1', type: 'concept-sort', title: 'Water systems', data: {
    categories: [{ id: 'cat-a', label: 'Ancient' }, { id: 'cat-b', label: 'Modern' }],
    items: [{ id: 'i1', content: 'Stone arches', categoryId: 'cat-a' }, { id: 'i2', content: 'Electric pumps', categoryId: 'cat-b' }],
  } };
  const until = async (probe, ms = 6000) => { const end = Date.now() + ms; let got; while (!(got = probe()) && Date.now() < end) await new Promise(r => setTimeout(r, 40)); return got; };

  it('places a picked card with the buttons shown inside it', async () => {
    const win = new JSDOM(pack([sort], { includeConceptSort: true }), { runScripts: 'dangerously', pretendToBeVisual: true, url: 'http://localhost/export.html', virtualConsole: new VirtualConsole() }).window;
    const doc = win.document;
    const click = node => node.dispatchEvent(new win.MouseEvent('click', { bubbles: true }));
    // The page first asks who is working; the sort is wired once that is answered.
    const once = await until(() => Array.from(doc.querySelectorAll('button')).find(b => /Use once without autosave/.test(b.textContent)));
    expect(once, 'learner prompt').toBeTruthy();
    click(once);
    const card = await until(() => { const s = doc.querySelector('.alloflow-cs-strip'); return s && s.getAttribute('tabindex') === '0' ? s : null; });
    expect(card, 'wired sort card').toBeTruthy();
    click(card);
    const bar = card.querySelector('.alloflow-cs-quickplace');
    expect(bar, 'in-card buttons').toBeTruthy();
    const buttons = Array.from(bar.querySelectorAll('button'));
    expect(buttons.map(b => b.getAttribute('data-place-for'))).toEqual(['cat-a', 'cat-b']);
    click(buttons.find(b => b.getAttribute('data-place-for') === card.getAttribute('data-category-id')));
    expect(card.closest('.alloflow-cs-dropzone'), 'card moved into a category').toBeTruthy();
    expect(card.querySelector('.alloflow-cs-quickplace')).toBeNull();
    // Picked again, it offers only the other category.
    click(card);
    expect(Array.from(card.querySelectorAll('.alloflow-cs-quickplace button')).length).toBe(1);
    win.close();
  }, 60000);
});
