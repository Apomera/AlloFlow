// Curriculum Audit fixes: a fact check that really searches, suggestions sorted by what the lesson
// has, and a list of what the fixes changed that can be undone (2026-12-10).
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { sliceBetween } from './helpers/anchored_slice.js';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';

const read = (file) => readFileSync(resolve(process.cwd(), file), 'utf8');
const require = createRequire(resolve(process.cwd(), 'desktop/web-app/package.json'));
const React = require('react');
const { act } = require('react-dom/test-utils');
const { createRoot } = require('react-dom/client');
const SOURCE = read('audit_remediator_module.js');

let AR;
let api;
beforeEach(() => {
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  delete window.AlloModules;
  window.React = React;
  new Function(SOURCE)();
  AR = window.AlloModules.AuditRemediator;
  api = AR._internals;
  vi.spyOn(console, 'warn').mockImplementation(() => {});
});
afterEach(() => {
  vi.restoreAllMocks();
  delete window.AlloModules;
  delete window.React;
  document.body.innerHTML = '';
});

const json = (text) => text;
const page = { groundingChunks: [{ web: { uri: 'https://example.org/solar', title: 'Solar' } }] };

describe('checking facts', () => {
  it('searches for each fact on its own', async () => {
    const calls = [];
    const verdicts = await api.verifyClaimsBatch(['Panels pay back in "11 years".', 'Becquerel found it in 1839.'], async (...args) => {
      calls.push(args);
      return { text: 'Here: {"status":"verified","evidence":"Yes."}', groundingMetadata: page };
    }, json);
    expect(calls.map((c) => c[4])).toEqual(['Panels pay back in 11 years.', 'Becquerel found it in 1839.']);
    expect(calls.every((c) => c[1] === false && c[2] === true)).toBe(true);
    expect(verdicts.map((v) => v.status)).toEqual(['verified', 'verified']);
    expect(verdicts[0].sources).toEqual(['https://example.org/solar']);
  });

  it('does not call a fact supported when no web page backs it', async () => {
    const [plain] = await api.verifyClaimsBatch(['x fact'], async () => '{"status":"verified","evidence":"Trust me."}', json);
    expect(plain.status).toBe('unclear');
    const [bare] = await api.verifyClaimsBatch(['x fact'], async () => ({ text: '{"status":"verified"}', groundingMetadata: null }), json);
    expect(bare.status).toBe('unclear');
  });

  it('keeps going when one search fails, and says so when they all do', async () => {
    const down = () => { throw Object.assign(new Error('no results'), { code: 'allo/search-unavailable' }); };
    let n = 0;
    const some = await api.verifyClaimsBatch(['a fact', 'b fact'], async () => (n++ ? { text: '{"status":"discrepancy","evidence":"No."}', groundingMetadata: page } : down()), json);
    expect(some.map((v) => v.status)).toEqual(['unclear', 'discrepancy']);
    await expect(api.verifyClaimsBatch(['a fact', 'b fact'], async () => down(), json)).rejects.toMatchObject({ code: 'allo/search-unavailable' });
  });

  it('keeps long queries inside the search limit', async () => {
    let query;
    await api.verifyClaimsBatch(['word '.repeat(90)], async (...a) => { query = a[4]; return { text: '{"status":"unclear"}', groundingMetadata: page }; }, json);
    expect(query.length).toBeLessThanOrEqual(200);
  });

  it('is no longer excused from sending its own search', () => {
    expect(read('dev-tools/check_search_queries.cjs')).not.toContain("'audit_remediator_module.js'");
  });
});

const lesson = () => [
  { id: 'r', type: 'simplified', title: 'Reading', data: 'Panels turn light into power.', instructionalText: { role: 'primary', form: 'original' } },
  { id: 'g', type: 'glossary', title: 'Glossary', data: [{ term: 'volt', def: 'a unit' }, { term: 'cell', def: 'a small part' }] },
  { id: 'q', type: 'quiz', title: 'Quiz', data: { questions: [{ question: 'What do panels make from light?', options: ['Power', 'Rain'] }, { question: 'Where do panels go?', options: ['Roof'] }] } },
  { id: 'lp', type: 'lesson-plan', title: 'Plan', data: { hook: 'Ask about the sun.' } },
  { id: 'adv', type: 'adventure', title: 'Adventure Mode', data: { text: 'You are on a roof.' } },
];
const gaps = ['Case Study: real-world scenarios at DOK 3.', 'Debate Protocol: collaborative reasoning.', 'Project Rubric: goal-setting.'];
const fixes = ["Include a glossary for technical terms like 'photovoltaic effect'.", 'Add a brief introductory sentence to the French adaptation.', "Consider a simple diagram or flowchart showing the 11-year 'break-even' timeline."];
const report = { engagement: { status: 'Aligned', llmReview: { formatGaps: gaps } }, accessibility: { status: 'Aligned', llmReview: { fixes } },
  differentiation: { status: 'Partially Aligned', flags: {}, llmReview: { priorityAdditions: ['Embed guided reading questions within the primary text.'] } } };

describe('sorting the suggestions', () => {
  it('without AI, stops sending them to the wrong resource', () => {
    const byText = Object.fromEntries(api.parseRecommendations(report, lesson()).map((a) => [a.detail.slice(0, 8), a]));
    expect(byText['Case Stu']).toMatchObject({ target: 'applied-challenge', existingItemId: null });
    expect(byText['Debate P']).toMatchObject({ target: 'lesson-plan', existingItemId: 'lp' });
    expect(byText['Project ']).toMatchObject({ target: 'lesson-plan' });
    expect(byText['Include ']).toMatchObject({ target: 'manual', status: 'covered' });
    expect(byText['Consider']).toMatchObject({ target: 'image', existingItemId: null });
    expect(byText['Embed gu']).toMatchObject({ target: 'note-taking', existingItemId: null });
    expect(byText['Add a br']).toMatchObject({ target: 'manual', status: 'teacher' });
  });

  it('follows the plan the AI made, and tells it what the lesson holds', async () => {
    const texts = [];
    api.parseRecommendations(report, lesson(), { collect: texts });
    expect(texts).toHaveLength(7);
    let asked;
    const reply = { items: [
      { n: 1, decision: 'add', kind: 'applied-challenge', why: 'New.' }, { n: 2, decision: 'add', kind: 'lesson-plan' }, { n: 3, decision: 'teacher', why: 'You know your class.' },
      { n: 4, decision: 'covered', why: 'It has one.' }, { n: 5, decision: 'covered', why: 'Labeled already.' }, { n: 6, decision: 'change', resourceId: 'R99' }, { n: 7, decision: 'change', resourceId: 'R3' },
      { n: 99, decision: 'covered' }, { n: 1, decision: 'nonsense' },
    ] };
    const plan = await api.planFixes(texts, lesson(), report, async (p) => { asked = p; return JSON.stringify(reply); }, json);
    expect(asked).toMatch(/R2 \| glossary \| Glossary \| volt/);
    const made = api.parseRecommendations(report, lesson(), { plan });
    const at = (start) => made.find((a) => a.detail.startsWith(start));
    expect(at('Case')).toMatchObject({ target: 'applied-challenge', existingItemId: null });
    expect(at('Debate')).toMatchObject({ target: 'lesson-plan', existingItemId: 'lp' });
    expect(at('Project')).toMatchObject({ target: 'manual', status: 'teacher' });
    expect(at('Include')).toMatchObject({ target: 'manual', status: 'covered', why: 'It has one.' });
    expect(at('Consider')).toMatchObject({ target: 'image' }); // an unknown resource falls back to keywords
    expect(at('Embed')).toMatchObject({ target: 'quiz', existingItemId: 'q' });
  });

  it('cannot be steered into making something the app does not make', async () => {
    const plan = await api.planFixes([{ text: 'x' }], lesson(), {}, async () => '{"items":[{"n":1,"decision":"add","kind":"constructor"}]}', json);
    expect(Object.keys(plan)).toEqual([]);
    expect(await api.planFixes([{ text: 'x' }], lesson(), {}, async () => 'sorry', json)).toBeNull();
  });

  it('never replaces the wording of the main reading', () => {
    const made = api.parseRecommendations({ accessibility: { llmReview: { fixes: ['Break up the long paragraph.'] } } }, lesson());
    expect(made[0]).toMatchObject({ target: 'simplified', existingItemId: null });
  });

  it('every reviewer that suggests additions is told what the lesson has', () => {
    const dispatcher = read('generate_dispatcher_source.jsx');
    for (const [from, to] of [['const accessTask', 'const udlTask'], ['const udlTask', 'const accuracyTask'], ['const differentiationTask', 'const cognitiveLoadTask']]) {
      expect(sliceBetween(dispatcher, from, to), from).toMatch(/const ask = prompt \+ auditRosterNote|\$\{auditRosterNote\}/);
    }
  });
});

describe('what changed', () => {
  it('counts changes in the words of the resource', () => {
    const q = (list) => ({ data: { questions: list.map((question) => ({ question })) } });
    const before = q(['What do plants need to grow?', 'Where is sugar stored in plants?', 'Name a gas.']);
    const after = q(['What do plants need to grow?', 'Where is extra sugar stored in plants?', 'Why do leaves look green in summer?', 'Explain how light changes growth over time.']);
    const cmp = api.compareVersions('quiz', before, after);
    expect(cmp.count).toEqual({ same: 1, changed: 1, added: 2, removed: 1 });
    expect(cmp.summary).toBe('2 questions added, 1 removed, 1 reworded');
    expect(api.compareVersions('quiz', before, before).summary).toBe('No visible change');
  });

  it('leaves out ids, file data and drawing prompts', () => {
    expect(api.unitsOf({ data: { id: 'abc', imageUrl: 'https://x.org/a.png', panels: [{ imagePrompt: 'draw a cat', caption: 'A cat', src: 'data:image/png;base64,AA' }] } })).toEqual(['A cat']);
  });

  it('shows a quiz as its questions and answers, without the review notes', () => {
    const data = { questions: [{ question: 'Why?', options: ['A', 'B'], correctAnswer: 'B', factCheck: 'note' }], reflections: ['What surprised you?'], reviewNotes: [{ text: 'Check the source.' }] };
    expect(api.unitsOf({ type: 'quiz', data })).toEqual(['Why? · A · B · Answer: B', 'What surprised you?']);
    expect(api.changePair([{ id: 'q', type: 'quiz', data }], { itemId: 'q', type: 'quiz', kind: 'changed', before: { data } }).before.type).toBe('quiz');
  });

  it('marks the words that changed', () => {
    expect(api.diffWordsOf('the red fox', 'the brown fox').map((w) => w.op)).toEqual(['same', 'removed', 'added', 'same']);
  });
});

// A small host that behaves like the app: new resources go to the end of the list.
function mountHost({ history, regenerate, after, openResource, view, callGemini }) {
  const host = document.createElement('div');
  document.body.appendChild(host);
  const state = { history: null, opened: [], audits: 0 };
  function Host() {
    const [list, setList] = React.useState(history);
    const [shown, setShown] = React.useState(history.find((h) => h.id === 'audit'));
    state.history = list;
    state.setHistory = setList;
    const handleGenerate = async (type) => {
      const item = type === 'alignment-report'
        ? { id: 'audit' + (++state.audits), type, data: { comprehensive: after }, title: 'Curriculum Audit' }
        : { id: 'new-' + type, type, title: 'New ' + type, data: regenerate[type] };
      setList((prev) => [...prev, item]);
      if (type === 'alignment-report') setShown(item);
      return item;
    };
    return React.createElement(AR, { isOpen: true, onClose() {}, view, generatedContent: shown, history: list, setHistory: setList, handleGenerate,
      callGemini, cleanJson: json, addToast() {}, openResource: openResource && ((item) => { state.opened.push(item.id); setShown(item); }) });
  }
  const root = createRoot(host);
  act(() => root.render(React.createElement(Host)));
  const button = (name) => [...host.querySelectorAll('button')].find((b) => (b.getAttribute('aria-label') || b.textContent).trim() === name);
  const wait = (ms = 0) => act(async () => { await new Promise((r) => setTimeout(r, ms)); });
  const press = async (name) => {
    const b = button(name);
    expect(b, `${name} in: ${[...host.querySelectorAll('button')].map((x) => x.getAttribute('aria-label') || x.textContent).join(' | ')}`).toBeTruthy();
    await act(async () => { b.click(); });
    await wait(120);
  };
  return { host, state, press, button, wait, unmount: () => act(() => root.unmount()) };
}
const overall = (score) => ({ score, label: 'Pass with notes' });
const beforeAudit = { overall: overall(89), engagement: { status: 'Aligned', llmReview: { formatGaps: ['Add an exit ticket', 'Add a diagram'] } } };
const afterAudit = { overall: overall(83), engagement: { status: 'Partially Aligned', loweredByReview: true, llmReview: { narrative: 'The new quiz only asks for recall.', formatGaps: [] } } };
const newQuiz = { questions: [{ question: 'What do panels make from bright light?', options: ['Power', 'Rain'] }] };
const start = (extra) => mountHost({ history: [...lesson(), { id: 'audit', type: 'alignment-report', title: 'Curriculum Audit', data: { comprehensive: beforeAudit } }],
  regenerate: { quiz: newQuiz, image: { caption: 'A panel' } }, after: afterAudit, callGemini: async () => '{"items":[]}', openResource: true, ...extra });
const quizOf = (m) => m.state.history.find((h) => h.id === 'q').data;

describe('undoing fixes in the dialog', () => {
  it('lists the changes, explains a lower score, and undoes everything', async () => {
    const m = start();
    await m.wait(20);
    expect(m.host.textContent).toContain('Rewrite the quiz');
    await m.press('Apply 2 fixes');
    expect(m.host.textContent).toContain('The score went down by 6.');
    expect(m.host.textContent).toContain('Variety of activities: Good to Could be better. The new quiz only asks for recall.');
    expect(m.host.textContent).toContain('1 question removed, 1 reworded');
    expect(m.host.textContent).toContain('New resource');
    expect(quizOf(m)).toEqual(newQuiz);
    expect(m.state.history.some((h) => h.previousVersions)).toBe(false); // old versions stay on the teacher-only audit

    await m.press('Undo all fixes');
    expect(quizOf(m)).toEqual(lesson()[2].data);
    expect(m.state.history.some((h) => h.id === 'new-image')).toBe(false);
    expect(m.state.history.some((h) => h.id === 'audit1')).toBe(false);
    expect(m.state.opened).toEqual(['audit']);
    expect(m.host.textContent).toContain('back to its earlier score of 89');
    expect(m.host.textContent).not.toContain('Fixes applied');

    await m.press('Put all back');
    expect(quizOf(m)).toEqual(newQuiz);
    expect(m.state.history.filter((h) => h.id === 'new-image' || h.id === 'audit1')).toHaveLength(2);
    expect(m.state.history.at(-1).id).toBe('audit1');
    expect(m.state.opened).toEqual(['audit', 'audit1']);
    m.unmount();
  });

  it('undoes one fix, shows the words, and can check the score again', async () => {
    const m = start();
    await m.wait(20);
    await m.press('Apply 2 fixes');
    await m.press('See changes to Quiz');
    expect([...m.host.querySelectorAll('ins')].map((n) => n.textContent).join('')).toContain('bright');
    await m.press('Undo the fix to Quiz');
    expect(quizOf(m)).toEqual(lesson()[2].data);
    expect(m.state.history.some((h) => h.id === 'new-image')).toBe(true);
    expect(m.host.textContent).toContain('the score is out of date');
    await m.press('Check again');
    expect(m.state.audits).toBe(2);
    expect(m.host.textContent).not.toContain('the score is out of date');
    await m.press('Put back the fix to Quiz');
    expect(quizOf(m)).toEqual(newQuiz);
    m.unmount();
  });

  it('asks first when the resource was edited after the fix', async () => {
    const m = start();
    await m.wait(20);
    await m.press('Apply 2 fixes');
    const mine = { questions: [{ question: 'My own question' }] };
    await act(async () => m.state.setHistory((prev) => prev.map((h) => (h.id === 'q' ? { ...h, data: mine } : h))));
    await m.press('Undo the fix to Quiz');
    expect(quizOf(m)).toEqual(mine);
    expect(m.host.textContent).toContain('You have edited this resource since then.');
    await m.press('Undo anyway');
    expect(quizOf(m)).toEqual(lesson()[2].data);
    await m.press('Put back the fix to Quiz');
    expect(quizOf(m)).toEqual(mine);
    m.unmount();
  });

  it('also undoes fixes made before this list existed', async () => {
    const old = lesson();
    old[4] = { ...old[4], data: { text: 'A replaced story.' }, previousVersions: [{ data: { text: 'You are on a roof.' }, title: 'Adventure Mode', remediationSource: 'Engagement' }] };
    const m = start({ history: [...old, { id: 'audit', type: 'alignment-report', data: { comprehensive: beforeAudit } }], view: 'changes' });
    const story = () => m.state.history.find((h) => h.id === 'adv').data.text;
    expect(m.host.textContent).toContain('Earlier fixes');
    await m.press('Undo the fix to Adventure Mode');
    expect(story()).toBe('You are on a roof.');
    await m.press('Put back the fix to Adventure Mode');
    expect(story()).toBe('A replaced story.');
    m.unmount();
  });

  it('works in an older copy of the app that cannot open the earlier audit', async () => {
    const m = start({ openResource: false });
    await m.wait(20);
    await m.press('Apply 2 fixes');
    await m.press('Undo all fixes');
    expect(quizOf(m)).toEqual(lesson()[2].data);
    m.unmount();
  });

  it('takes fixes to one resource off in order', () => {
    let list = [{ id: 'q', type: 'quiz', data: 'v2' },
      { id: 'a1', type: 'alignment-report', auditChanges: { runId: 'one', at: 1, changes: [{ id: 'one:q', itemId: 'q', type: 'quiz', kind: 'changed', before: { data: 'v0' } }] } },
      { id: 'a2', type: 'alignment-report', auditChanges: { runId: 'two', at: 2, changes: [{ id: 'two:q', itemId: 'q', type: 'quiz', kind: 'changed', before: { data: 'v1' } }] } }];
    const flip = (audit, id) => { list = api.flipChange(list, audit, id); return list[0].data; };
    expect(flip('a1', 'one:q')).toBe('v2');
    expect(flip('a2', 'two:q')).toBe('v1');
    expect(flip('a1', 'one:q')).toBe('v0');
    expect(flip('a2', 'two:q')).toBe('v0');
    expect(flip('a1', 'one:q')).toBe('v1');
    expect(flip('a2', 'two:q')).toBe('v2');
  });

  it('says why when the facts could not be checked', async () => {
    const claims = { ...beforeAudit, accuracy: { status: 'Aligned', llmReview: { claimsToVerify: ['Panels last 25 years.'] } } };
    const m = start({ history: [...lesson(), { id: 'audit', type: 'alignment-report', data: { comprehensive: claims } }],
      callGemini: async (p, j, search) => { if (search) throw Object.assign(new Error('x'), { code: 'allo/search-unavailable' }); return '{"items":[]}'; } });
    await m.wait(20);
    await m.press('Apply 2 fixes');
    expect(m.host.textContent).toContain('web search is not available right now');
    m.unmount();
  });
});

describe('getting back to the list', () => {
  it('the audit report has a button for it, and the app passes it on', () => {
    expect(read('view_alignment_report_source.jsx')).toContain("onApplyFixes('changes')");
    for (const shell of ['AlloFlowANTI.txt', 'desktop/web-app/src/App.jsx']) {
      const text = read(shell);
      expect(text.includes("setIsAuditRemediatorOpen(view === 'changes' ? 'changes' : true)"), shell).toBe(true);
      expect(text.includes('view: isAuditRemediatorOpen,\n                openResource: handleOpenHistoryResource,'), shell).toBe(true);
    }
  });
});
