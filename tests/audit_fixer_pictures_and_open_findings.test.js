// Lesson Audit fixes (2026-12-14): the fixer describes the pictures the audit found with no
// description, says what only the teacher can do about the reading level, and lists what the
// new audit still finds instead of a plain "Fixes applied".
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { presentCopies } from './helpers/build_mirrors.js';
import { indexOfOrThrow } from './helpers/anchored_slice.js';

const read = (file) => readFileSync(resolve(process.cwd(), file), 'utf8');
const require = createRequire(resolve(process.cwd(), 'desktop/web-app/package.json'));
const React = require('react');
const { act } = require('react-dom/test-utils');
const { createRoot } = require('react-dom/client');
const SOURCE = read('audit_remediator_module.js');
const dispatcher = read('generate_dispatcher_source.jsx');
const audit = new Function(dispatcher.slice(0, indexOfOrThrow(dispatcher, 'const handleGenerate', { file: 'generate_dispatcher_source.jsx' }))
  + '\nreturn { computeContentAccessibility };')();

const pic = (n) => 'data:image/png;base64,QUFB' + n;
let AR;
let api;
let calls;
// A describer that reads every picture except the one it is told it cannot.
function fakeDescriber(unreadable = []) {
  calls = [];
  window.AlloModules.AltText = {
    hashImage: (src) => 'hash-' + String(src).slice(-1),
    draftAlts: async (images, options) => {
      calls.push({ images, options });
      return images.map((image) => (unreadable.includes(image.dataUrl)
        ? { id: image.id, alt: 'Words from the drawing plan', kind: 'illustration', decorative: false, matchesBrief: null, source: 'planning' }
        : image.context === 'border'
          ? { id: image.id, alt: '', kind: 'decorative', decorative: true, matchesBrief: true, source: 'vision' }
          : { id: image.id, alt: 'Seen: ' + image.context, kind: 'illustration', decorative: false, matchesBrief: true, source: 'vision' }));
    },
  };
}

beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  delete window.AlloModules;
  window.React = React;
  new Function(SOURCE)();
  AR = window.AlloModules.AuditRemediator;
  api = AR._internals;
  window.callGeminiVision = async () => '[]';
  fakeDescriber();
  vi.spyOn(console, 'warn').mockImplementation(() => {});
});
afterEach(() => {
  vi.restoreAllMocks();
  delete window.AlloModules;
  delete window.React;
  delete window.callGeminiVision;
  document.body.innerHTML = '';
});

const lesson = () => [
  { id: 'g', type: 'glossary', title: 'Plant words', config: { language: 'Spanish' }, data: [{ term: 'hoja', def: 'parte verde', imageUrl: pic(1) }, { term: 'raíz', def: 'parte de abajo', imageUrl: pic(2), imageAlt: 'Una raíz.' }] },
  { id: 'q', type: 'quiz', title: 'Quiz', data: { questions: [{ question: 'Which is a leaf?', options: ['This', 'That'], optionImageUrls: [pic(3), pic(4)] }] } },
  { id: 'n', type: 'analysis', title: 'Notes', data: { originalText: 'Look <img src="chart.png"> here.' } },
];
const missing = [{ id: 'g', type: 'glossary', item: 0 }, { id: 'q', type: 'quiz', question: 0, option: 0 }, { id: 'q', type: 'quiz', question: 0, option: 1 }, { id: 'n', type: 'analysis', inline: true }];
const report = () => ({ accessibility: { status: 'Not Aligned', missingAlt: missing, llmReview: { fixes: ['Add alt text to every image.', 'Use larger headings for each section.'] } } });

describe('the audit names each picture with no description', () => {
  it('records where it sits, for every kind of resource it counts', () => {
    const result = audit.computeContentAccessibility([
      { id: 'g', type: 'glossary', data: [{ term: 'leaf', imageUrl: pic(1) }, { term: 'root', imageUrl: pic(2), imageAlt: 'A root.' }] },
      { id: 'im', type: 'image', data: { imageUrl: pic(3), visualPlan: { panels: [{ imageUrl: pic(3), alt: 'One.' }, null, { imageUrl: pic(4) }] } } },
      { id: 'q', type: 'quiz', data: { questions: [{ question: 'Which?', imageUrl: pic(5), optionImageUrls: [pic(6), '', pic(7)], optionImageAltTexts: ['A cell.'] }] } },
      { id: 'm', type: 'memory-aid', data: { cards: [{ visualImage: pic(8) }] } },
      { id: 't', type: 'timeline', data: { items: [{ image: pic(9), decorative: true }, { image: pic(1) }] } },
      { id: 'a', type: 'analysis', data: { originalText: 'See <img src="chart.png"> and <img src="ok.png" alt="A chart.">' } },
    ], {}, '5');
    expect(result.missingAlt).toEqual([
      { id: 'g', type: 'glossary', item: 0 },
      { id: 'im', type: 'image', panel: 2 },
      { id: 'q', type: 'quiz', question: 0 },
      { id: 'q', type: 'quiz', question: 0, option: 2 },
      { id: 'm', type: 'memory-aid', card: 0 },
      { id: 't', type: 'timeline', item: 1 },
      { id: 'a', type: 'analysis', inline: true },
    ]);
    expect(result.totalImages - result.imagesWithAlt).toBe(result.missingAlt.length);
  });

  it('finds the same pictures the fixer does', () => {
    const items = lesson();
    const counted = audit.computeContentAccessibility(items.slice(0, 2), {}, '5').missingAlt.length;
    expect(items.slice(0, 2).reduce((sum, item) => sum + api.altSpotsOf(item).length, 0)).toBe(counted);
  });

  it('no longer suggests supports that cannot change the reading-level result', () => {
    expect(dispatcher).toContain('Use a simpler text, or make an adapted text the main reading. A glossary and read-aloud help students, but they do not change this result.');
    expect(dispatcher).not.toContain('Add supports such as a glossary and read-aloud, or use a simpler text.');
  });
});

describe('what the fixer offers', () => {
  it('describes the pictures it can read, and leaves the rest to the teacher', () => {
    const actions = api.parseRecommendations(report(), lesson());
    const describe = actions.find((a) => a.target === 'alt-text');
    expect(describe).toMatchObject({ label: 'Describe 3 pictures that have no description', altIds: ['g', 'q'], dimension: 'Accessibility' });
    expect(describe.detail).toContain('In "Plant words", "Quiz".');
    const inline = actions.find((a) => a.target === 'manual' && /inside the text/.test(a.detail));
    expect(inline).toMatchObject({ status: 'teacher', detail: 'Pictures inside the text of "Notes" have no description.' });
    // The reviewer's own request for alt text is the same finding; it no longer rewrites the pictures.
    expect(actions.some((a) => /alt text/i.test(a.detail || ''))).toBe(false);
    expect(actions.some((a) => a.target === 'image')).toBe(false);
    expect(actions.some((a) => a.detail === 'Use larger headings for each section.')).toBe(true);
    expect(api.mergeActionsByTarget([{ id: 'p', target: 'lesson-plan', dimension: 'x' }, describe, { id: 'z', target: 'quiz', dimension: 'x' }]).map((a) => a.target)).toEqual(['quiz', 'alt-text', 'lesson-plan']);
  });

  it('says what to do when AI is off', () => {
    delete window.callGeminiVision;
    const actions = api.parseRecommendations(report(), lesson());
    expect(actions.some((a) => a.target === 'alt-text')).toBe(false);
    const rows = actions.filter((a) => a.status === 'teacher').map((a) => a.detail);
    expect(rows).toEqual(expect.arrayContaining(['1 picture in "Plant words" has no description.', '2 pictures in "Quiz" have no description.']));
    expect(actions.find((a) => a.detail === '1 picture in "Plant words" has no description.').why).toContain('With AI turned on, the fixer can write these for you.');
  });

  it('works for an audit saved before audits named the pictures', () => {
    const actions = api.parseRecommendations({ accessibility: { status: 'Not Aligned', totalImages: 5, imagesWithAlt: 2 } }, lesson());
    expect(actions.find((a) => a.target === 'alt-text')).toMatchObject({ altIds: ['g', 'q'] });
  });

  it('explains how the teacher can clear a reading that is too hard, naming the adapted text', () => {
    const history = [
      { id: 'r', type: 'simplified', title: 'The Water Cycle', data: 'Words.', instructionalText: { role: 'primary', form: 'original' } },
      { id: 'a', type: 'simplified', title: 'The Water Cycle, grade 5', data: 'Words.', inputArtifactId: 'r', instructionalText: { role: 'supplemental', form: 'adapted' } },
    ];
    const checks = [{ id: 'r', measured: 9.1, grade: '5th Grade', fit: 'above' }, { id: 'a', measured: 5, grade: '5th Grade', fit: 'fits' }];
    for (const audit of [{ textAccess: { readingLevelChecks: checks } }, { differentiation: { status: 'Partially Aligned', flags: {}, textAccess: { readingLevelChecks: checks } } }]) {
      const rows = api.parseRecommendations(audit, history).filter((a) => a.status === 'teacher');
      expect(rows).toHaveLength(1);
      expect(rows[0].detail).toBe('"The Water Cycle" measures at about grade 9.1, which looks too hard for 5th Grade.');
      expect(rows[0].why).toContain('open "The Water Cycle, grade 5" and set Use in this lesson to Main reading');
      expect(rows[0].why).toContain('then set the original reading to Supporting reading.');
      expect(rows[0].why).not.toMatch(/glossary|read-aloud/i);
    }
    const easy = api.parseRecommendations({ textAccess: { readingLevelChecks: [{ id: 'r', measured: 1, grade: '5th Grade', fit: 'below' }] } }, history);
    expect(easy[0].why).toBe('The fixer never rewrites your main reading. If students need more challenge, choose a harder text.');
  });
});

describe('describing the pictures', () => {
  const setup = (extra = []) => {
    const box = { list: [...lesson(), ...extra, { id: 'audit', type: 'alignment-report', title: 'Curriculum Audit', data: {} }] };
    box.setHistory = (fn) => { box.list = fn(box.list); };
    return box;
  };

  it('keeps only descriptions read from the picture, in the resource language, in each kind\'s own fields', async () => {
    fakeDescriber([pic(4)]);
    const box = setup();
    const action = api.parseRecommendations(report(), box.list).find((a) => a.target === 'alt-text');
    const result = await api.applyAltTextAction(action, { history: box.list, setHistory: box.setHistory, auditId: 'audit', runId: 'run1' });
    expect(result).toMatchObject({ ok: true, described: 2, total: 3 });
    const glossary = box.list.find((h) => h.id === 'g').data;
    expect(glossary[0]).toMatchObject({ imageAlt: 'Seen: hoja: parte verde', imageAltSource: 'vision', imageDecorative: false, imageAltHash: 'hash-1' });
    expect(glossary[1].imageAlt).toBe('Una raíz.');
    expect(box.list.find((h) => h.id === 'q').data.questions[0].optionImageAltTexts).toEqual(['Seen: This']);
    expect(calls.map((c) => c.options.language)).toEqual(['Spanish', 'English']);
    expect(calls[0].options.callGeminiVision).toBe(window.callGeminiVision);
    // The re-audit sees what was written, and the unread picture is still open.
    expect(api.altSpotsOf(box.list.find((h) => h.id === 'g'))).toEqual([]);
    expect(api.altSpotsOf(box.list.find((h) => h.id === 'q')).map((s) => s.key)).toEqual(['option:0:1']);
    expect(result.nextHistory.map((h) => h.data)).toEqual(box.list.map((h) => h.data));
  });

  it('records each resource as one change that Undo takes back', async () => {
    const box = setup();
    const action = api.parseRecommendations(report(), box.list).find((a) => a.target === 'alt-text');
    await api.applyAltTextAction(action, { history: box.list, setHistory: box.setHistory, auditId: 'audit', runId: 'run1' });
    const log = box.list.find((h) => h.id === 'audit').auditChanges;
    expect(log.changes.map((c) => [c.itemId, c.summary])).toEqual([['g', '1 picture description added'], ['q', '2 picture descriptions added']]);
    expect(log.changes[0].alts).toEqual([{ key: 'item:0', where: 'Word: hoja', text: 'Seen: hoja: parte verde', decorative: false }]);
    expect(box.list.some((h) => h.previousVersions)).toBe(false);
    box.list = api.flipChange(box.list, 'audit', log.changes[0].id);
    expect(box.list.find((h) => h.id === 'g').data[0].imageAlt).toBeUndefined();
    box.list = api.flipChange(box.list, 'audit', log.changes[0].id);
    expect(box.list.find((h) => h.id === 'g').data[0].imageAlt).toBe('Seen: hoja: parte verde');
  });

  it('describes an animation from its first and last frame, and can mark a border decorative', async () => {
    const panels = { id: 'im', type: 'image', title: 'Pictures', data: { imageUrl: pic(5), visualPlan: { panels: [{ imageUrl: pic(5), frames: [pic(6), pic(7), pic(8)], caption: 'Ice melts' }, { imageUrl: pic(9), caption: 'border' }] } } };
    const box = setup([panels]);
    await api.applyAltTextAction({ target: 'alt-text', altIds: ['im'], label: 'Describe' }, { history: box.list, setHistory: box.setHistory, auditId: 'audit', runId: 'run1' });
    expect(calls[0].images[0]).toMatchObject({ dataUrl: pic(6), motion: true, frames: [pic(6), pic(8)] });
    const [moving, border] = box.list.find((h) => h.id === 'im').data.visualPlan.panels;
    expect(moving).toMatchObject({ alt: 'Seen: Ice melts', altSource: 'vision', decorative: false, altHash: 'hash-6' });
    expect(border).toMatchObject({ alt: '', decorative: true, altSource: 'vision' });
    expect(box.list.find((h) => h.id === 'audit').auditChanges.changes[0].summary).toBe('1 picture description added, 1 picture marked decorative');
  });

  it('adds to a rewrite of the same resource in the same run, so Undo goes back to before both', async () => {
    const box = setup();
    box.list = box.list.map((h) => (h.id === 'audit' ? { ...h, auditChanges: { runId: 'run1', at: 1, changes: [{ id: 'run1:g', itemId: 'g', type: 'glossary', kind: 'changed', before: { data: [{ term: 'old' }] }, hash: 'x', undone: false }] } } : h));
    await api.applyAltTextAction({ target: 'alt-text', altIds: ['g'], label: 'Describe' }, { history: box.list, setHistory: box.setHistory, auditId: 'audit', runId: 'run1' });
    const [change] = box.list.find((h) => h.id === 'audit').auditChanges.changes;
    expect(change).toMatchObject({ id: 'run1:g', before: { data: [{ term: 'old' }] } });
    expect(change.summary).toBeUndefined();
    expect(change.hash).not.toBe('x');
  });

  it('writes nothing when the picture changed or was described meanwhile', () => {
    const box = setup();
    const draft = { key: 'item:0', src: pic(1), result: { alt: 'Late', source: 'vision' }, hash: 'h' };
    const changed = box.list.map((h) => (h.id === 'g' ? { ...h, data: [{ term: 'hoja', imageUrl: pic(7) }] } : h));
    expect(api.writeAlts(changed, 'g', [draft], {}).count).toBe(0);
    const described = box.list.map((h) => (h.id === 'g' ? { ...h, data: [{ term: 'hoja', imageUrl: pic(1), imageAlt: 'Mine.' }] } : h));
    expect(api.writeAlts(described, 'g', [draft], {}).count).toBe(0);
  });

  it('does nothing when vision AI is off', async () => {
    delete window.callGeminiVision;
    const box = setup();
    expect(await api.applyAltTextAction({ target: 'alt-text', altIds: ['g'] }, { history: box.list, setHistory: box.setHistory })).toMatchObject({ ok: false, reason: 'ai-unavailable' });
    expect(calls).toEqual([]);
  });
});

describe('what is still open after the fixes', () => {
  it('lists the new audit\'s findings, worst first, with how to clear the ones no fix can', () => {
    const history = lesson();
    const open = api.openFindings({
      accessibility: { status: 'Partially Aligned', missingAlt: [{ id: 'q', type: 'quiz', question: 0, option: 1 }], recommendations: ['Alt text is present for 80% of images. Add a text alternative to every remaining informational image, or explicitly mark decorative images.'] },
      differentiation: { status: 'Not Aligned', recommendations: ['The main reading measures at about grade 9, which looks too hard for 5th Grade. Use a simpler text, or make an adapted text the main reading.'] },
      engagement: { status: 'Aligned', recommendations: ['Not shown.'] },
      cognitiveLoad: { status: 'Partially Aligned', computeFailed: true, recommendations: ['Not shown either.'] },
    }, history);
    expect(open.map((f) => f.area)).toEqual(['Support for different learners', 'Accessibility']);
    expect(open[0].how).toContain('set Use in this lesson to Main reading');
    expect(open[1].how).toBe('Pictures with no description are in "Quiz". Open each one and add a description, or mark a picture decorative if it only decorates.');
  });
});

// A small host like the app's: new resources go to the end of the list.
function mountHost({ history, after }) {
  const host = document.createElement('div');
  document.body.appendChild(host);
  const state = { history: null };
  function Host() {
    const [list, setList] = React.useState(history);
    const [shown, setShown] = React.useState(history.find((h) => h.id === 'audit'));
    state.history = list;
    const handleGenerate = async (type) => {
      const item = { id: 'audit2', type, data: { comprehensive: after }, title: 'Curriculum Audit' };
      setList((prev) => [...prev, item]);
      setShown(item);
      return item;
    };
    return React.createElement(AR, { isOpen: true, onClose() {}, generatedContent: shown, history: list, setHistory: setList, handleGenerate,
      callGemini: async () => '{"items":[]}', cleanJson: (text) => text, addToast() {} });
  }
  const root = createRoot(host);
  act(() => root.render(React.createElement(Host)));
  const wait = (ms = 0) => act(async () => { await new Promise((r) => setTimeout(r, ms)); });
  const press = async (name) => {
    const b = [...host.querySelectorAll('button')].find((x) => (x.getAttribute('aria-label') || x.textContent).trim() === name);
    expect(b, `${name} in: ${[...host.querySelectorAll('button')].map((x) => x.getAttribute('aria-label') || x.textContent).join(' | ')}`).toBeTruthy();
    await act(async () => { b.click(); });
    await wait(120);
  };
  return { host, state, press, wait, unmount: () => act(() => root.unmount()) };
}

describe('the fixer dialog', () => {
  it('describes the picture, shows it for checking, lists what is still open, and undoes it', async () => {
    const reading = { id: 'r', type: 'simplified', title: 'The Water Cycle', data: 'Words.', instructionalText: { role: 'primary', form: 'original' } };
    const before = { overall: { score: 70, label: 'Revise' }, accessibility: { status: 'Not Aligned', missingAlt: [{ id: 'g', type: 'glossary', item: 0 }] },
      textAccess: { readingLevelChecks: [{ id: 'r', measured: 9, grade: '5th Grade', fit: 'above' }] } };
    const after = { overall: { score: 80, label: 'Pass with notes' },
      accessibility: { status: 'Partially Aligned', missingAlt: [{ id: 'q', type: 'quiz', question: 0, option: 0 }], recommendations: ['Alt text is present for 75% of images. Add a text alternative to every remaining informational image, or explicitly mark decorative images.'] },
      differentiation: { status: 'Partially Aligned', recommendations: ['The main reading measures at about grade 9, which looks too hard for 5th Grade. Use a simpler text, or make an adapted text the main reading.'] } };
    const m = mountHost({ history: [lesson()[0], lesson()[1], reading, { id: 'audit', type: 'alignment-report', title: 'Curriculum Audit', data: { comprehensive: before } }], after });
    await m.wait(20);
    expect(m.host.textContent).toContain('Describe 1 picture that has no description');
    expect(m.host.textContent).toContain('1 for you to decide');
    expect(m.host.textContent).toContain('"The Water Cycle" measures at about grade 9');

    await m.press('Apply 1 fix');
    expect(m.state.history.find((h) => h.id === 'g').data[0].imageAlt).toBe('Seen: hoja: parte verde');
    expect(m.host.textContent).toContain('Fixes applied and audit re-run · 2 still open');
    expect(m.host.textContent).toContain('Still open in the new audit (2)');
    expect(m.host.textContent).toContain('Pictures with no description are in "Quiz".');
    expect(m.host.textContent).toContain('The fixer never rewrites your main reading.');
    expect(m.host.textContent).toContain('1 picture description added');

    await m.press('See changes to Plant words');
    expect(m.host.textContent).toContain('Word: hoja');
    expect([...m.host.querySelectorAll('ins')].map((n) => n.textContent)).toContain('Seen: hoja: parte verde');
    expect([...m.host.querySelectorAll('img')].some((img) => img.getAttribute('src') === pic(1) && img.getAttribute('alt') === '')).toBe(true);

    await m.press('Undo the fix to Plant words');
    expect(m.state.history.find((h) => h.id === 'g').data[0].imageAlt).toBeUndefined();
    expect(m.host.textContent).not.toContain('Still open in the new audit');
    m.unmount();
  });
});

describe('copies', () => {
  it('every copy of the fixer and the audit is the same', () => {
    for (const file of ['audit_remediator_module.js', 'generate_dispatcher_module.js']) {
      const root = read(file);
      for (const dir of presentCopies(['desktop/web-app/public', 'desktop/web-app/build', 'desktop/app-build'])) {
        expect(read(dir + '/' + file) === root, dir + '/' + file).toBe(true);
      }
    }
  });
});
