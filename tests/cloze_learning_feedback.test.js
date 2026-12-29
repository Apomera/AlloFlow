import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { loadAlloModule } from './setup.js';

const require = createRequire(import.meta.url);
const React = require(resolve('desktop/web-app/node_modules/react'));
const { createRoot } = require(resolve('desktop/web-app/node_modules/react-dom/client'));
const { act } = React;
const misc = process.env.ALLO_MISC_CANDIDATE || 'misc_components_module.js';
const text = process.env.ALLO_TEXTUTIL_CANDIDATE || 'text_utility_helpers_module.js';
const bank = process.env.ALLO_PANEL_CANDIDATE || 'view_cloze_interaction_panel_module.js';
let container, root, Blank, Panel, highlight;
beforeAll(() => {
  global.React = window.React = React;
  global.IS_REACT_ACT_ENVIRONMENT = true;
  window.AlloLanguageContext = React.createContext({ t:key => key });
  window.AlloIcons = new Proxy({}, { get:() => () => null });
  window.CheckCircle2 = () => null;
  ['Globe','X','RefreshCw'].forEach(name => { window[name] = () => null; });
  loadAlloModule('instructional_context_module.js');
  loadAlloModule('pure_helpers_module.js');
  loadAlloModule(misc);
  loadAlloModule(text);
  loadAlloModule(bank);
  Blank = window.AlloModules.ClozeInput;
  Panel = window.AlloModules.ClozeInteractionPanel.ClozeInteractionPanel;
  highlight = window.AlloModules.TextUtilityHelpers.highlightGlossaryTerms;
});
afterEach(() => {
  if (root) act(() => root.unmount());
  container?.remove(); root = null;
  window.__alloClozeBankPick = null;
  vi.useRealTimers();
});
const q = sel => container.querySelector(sel);
const qa = sel => [...container.querySelectorAll(sel)];
const inputs = () => qa('[data-cloze-blank] input');
const click = node => { expect(node).toBeTruthy(); act(() => node.click()); };
const key = (node, code) => act(() => node.dispatchEvent(new KeyboardEvent('keydown',{key:code,bubbles:true,cancelable:true})));
const enter = (node, value, isComposing = false) => act(() => {
  Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set.call(node, value);
  node.dispatchEvent(new InputEvent('input',{bubbles:true,isComposing}));
});
function render(node) {
  if (!root) {
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
  }
  act(() => root.render(node));
}
const sample = [
  {term:'root', def:'A root takes up water.', translations:{ Spanish:'raíz: toma agua del suelo' }},
  {term:'leaf', definition:'A green plant part', translations:{ Spanish:{term:'hoja',definition:'Parte verde'} }},
  {term:'absent', definition:'Removed', isSelected:false}
];
function passage(value = 'The root feeds a leaf. A leaf opens.', language = 'English', items = sample) {
  const score = vi.fn();
  function Lesson() {
    const [solved, setSolved] = React.useState(() => new Set());
    const words = highlight(value, items, true, false, {
      ClozeInput:Blank, generatedContent:{id:'practice'}, clozeInstanceSet:solved, setClozeInstanceSet:setSolved,
      leveledTextLanguage:language, handleScoreUpdate:score
    }, 'sentence');
    return React.createElement('main',null,
      React.createElement('div',{'data-simplified-reading-body':'true'},words),
      React.createElement(Panel,{interactionMode:'cloze',activityScope:'garden',activeView:'simplified',
        latestGlossary:items, leveledTextLanguage:language, completedBlankCount:solved.size,
        setClozeInstanceSet:setSolved, wordBankRef:React.useRef(null), t:key=>key}));
  }
  render(React.createElement(Lesson));
  return score;
}
describe('Cloze recognizes the answer a learner actually gave', () => {
  // Use the actual shipped comparator, including the esbuild output.
  const src = readFileSync(misc,'utf8');
  const matches = new Function(src.slice(src.indexOf('const normalize'),src.indexOf('const acceptedList'))+';return answerMatches;')();
  it.each([
    ['35','3.5'],['6','−6'],['-7','7'],['12','1/2'],['1 2','12'],['3.5%','3.5'],
    ['C++','C'],['A/B','AB'],['किताब','कतब'],['का','कि'],['が','か'],['ป่า','ป้า'],['й','и']
  ])('keeps %s distinct from %s', (answer,target) => expect(matches(answer,target)).toBe(false));
  it.each([
    ['ELEVE','élève'],['celula!','célula'],['CÉLULA','célula'],['raiz','rai\u0301z'],['−6','-6'],
    ['1 / 2','1/2'],['か\u3099','が'],['カバン','カハ\u3099ン'],['   日光  ', '日光']
  ])('accepts %s for %s',(answer,target) => expect(matches(answer,target)).toBe(true));
  it('does not grade partial input method composition or double-count the committed value', () => {
    const done = vi.fn();
    render(React.createElement(Blank,{targetWord:'か',isSolved:false,onCorrect:done}));
    const input=inputs()[0];
    act(() => input.dispatchEvent(new CompositionEvent('compositionstart',{bubbles:true})));
    enter(input,'か',true);
    expect(done).not.toHaveBeenCalled();
    enter(input,'が',true);
    act(() => input.dispatchEvent(new CompositionEvent('compositionend',{bubbles:true,data:'が'})));
    expect(done).not.toHaveBeenCalled();
    act(() => input.dispatchEvent(new CompositionEvent('compositionstart',{bubbles:true})));
    enter(input,'か',true);
    act(() => input.dispatchEvent(new CompositionEvent('compositionend',{bubbles:true,data:'か'})));
    expect(done).toHaveBeenCalledExactlyOnceWith('か');
    expect(inputs()[0].readOnly).toBe(true);
  });
});

describe('Cloze feedback in a passage and its word bank', () => {
  it('lets the learner submit a guess, reveal a masked clue, revise, then move on by keyboard', () => {
    const score = passage();
    const [word, next] = inputs();
    expect(word.getAttribute('aria-description')).toMatch(/The .*blank.* feeds/i);
    expect(word.getAttribute('aria-description')).not.toMatch(/root|leaf/i);
    const help = document.getElementById(word.getAttribute('aria-describedby'));
    expect(help.hidden).toBe(true);
    expect(help.textContent).toMatch(/The .*blank.* feeds/i);
    enter(word,'stem');
    expect(word.getAttribute('aria-invalid')).toBe('false');
    key(word,'Enter');
    expect(word.value).toBe('stem');
    expect(word.getAttribute('aria-invalid')).toBe('true');
    expect(q('[data-cloze-feedback]').textContent).toMatch(/try|sentence/i);
    expect(q('[data-cloze-feedback]').textContent).not.toContain('takes up water');
    click(q('[data-cloze-hint]'));
    expect(q('[data-cloze-feedback]').textContent).toContain('takes up water');
    expect(q('[data-cloze-feedback]').textContent).not.toMatch(/root/i);
    expect(document.activeElement).toBe(word);
    expect(score).not.toHaveBeenCalled();
    enter(word,'root');
    expect(word.readOnly).toBe(true);
    expect(q('[data-cloze-hint]')).toBeNull();
    expect(q('[data-cloze-feedback]')).toBeNull();
    expect(score).toHaveBeenCalledExactlyOnceWith(20,'Cloze Activity','practice');
    key(word,'Enter'); expect(document.activeElement).toBe(next);
    enter(next,'leaf');
    expect(inputs()[2].readOnly).toBe(false);
    expect(score.mock.calls.map(c=>c[0])).toEqual([20,40]);
  });
  it('offers the passage language clue, accepts either language and keeps the spelling the student used', () => {
    const score = passage('La raíz trae agua a la hoja.', 'Spanish');
    const [word] = inputs();
    enter(word,'alga'); click(q('[data-cloze-check]')); click(q('[data-cloze-hint]'));
    expect(q('[data-cloze-feedback]').textContent).toContain('agua del suelo');
    expect(score).not.toHaveBeenCalled();
    enter(word,'root');
    expect(word.value).toBe('root');
    expect(q('[data-cloze-passage-form]').textContent).toContain('raíz');
    expect(score).toHaveBeenCalledTimes(1);
  });
  it('ignores deselected and blank terms and can navigate to an open blank without revealing it', () => {
    const score=passage(undefined,undefined,[...sample,{term:'   '},null,{}]);
    expect(qa('[data-cloze-bank-chip]').map(e=>e.textContent)).toEqual(['root','leaf']);
    const [first,second,third]=inputs();
    enter(first,'root');
    click(q('[data-cloze-next-blank]'));
    expect(document.activeElement).toBe(second); expect(second.value).toBe('');
    expect(score).toHaveBeenCalledTimes(1);
    click(q('[data-cloze-next-blank]')); expect(document.activeElement).toBe(third);
    click(q('[data-cloze-next-blank]')); expect(document.activeElement).toBe(second);
  });
  it('keeps an incorrect pick armed until the student types or cancels, and supports retry past the transient error', () => {
    vi.useFakeTimers();
    const score=passage();
    const [word, next]=inputs();
    click(qa('[data-cloze-bank-chip]')[1]); click(word);
    expect(window.__alloClozeBankPick).toBe('leaf');
    act(() => vi.advanceTimersByTime(1300));
    expect(q('[data-cloze-feedback]')).toBeTruthy();
    enter(word,'r');
    expect(window.__alloClozeBankPick).toBeNull();
    expect(q('[data-cloze-feedback]')).toBeNull();
    key(word,'Enter'); expect(word.value).toBe('r');
    click(qa('[data-cloze-bank-chip]')[1]); key(next,'Escape');
    expect(window.__alloClozeBankPick).toBeNull();
    expect(score).not.toHaveBeenCalled();
  });
  it('clears an old chip after a correct drop and rejects a duplicate reward', () => {
    const score=passage();
    const first=inputs()[0];
    click(qa('[data-cloze-bank-chip]')[1]);
    const drop = () => {
      const event = new Event('drop',{bubbles:true,cancelable:true});
      Object.defineProperty(event,'dataTransfer',{value:{getData:()=> 'root'}});
      first.dispatchEvent(event);
    };
    act(() => { drop();drop(); });
    expect(score).toHaveBeenCalledTimes(1);
    expect(window.__alloClozeBankPick).toBeNull();
  });
  it('can reopen a new round after finishing and reports a passage with no missing terms', () => {
    const score = passage('A leaf opens.');
    enter(inputs()[0], 'leaf');
    click(q('[data-cloze-next-blank]'));
    expect(q('[data-cloze-reset-status]').textContent).toMatch(/all blanks completed/i);
    click(q('[data-cloze-reset]')); click(q('[data-cloze-reset-confirm]'));
    click(q('[data-cloze-next-blank]'));
    expect(document.activeElement).toBe(inputs()[0]);
    expect(inputs()[0].value).toBe('');
    expect(score).toHaveBeenCalledTimes(1);
    passage('This text has no selected terms.');
    click(q('[data-cloze-next-blank]'));
    expect(q('[data-cloze-reset-status]').textContent).toMatch(/has no blanks/i);
  });
  it('masks a headword with metacharacters and keeps a one-letter clue private', () => {
    render(React.createElement(Blank,{targetWord:'C++ (modern)',isSolved:false,meaning:'Use C++ (modern) to write a program.'}));
    enter(inputs()[0],'C'); key(inputs()[0],'Enter'); click(q('[data-cloze-hint]'));
    expect(q('[data-cloze-feedback]').textContent).toMatch(/program/);
    expect(q('[data-cloze-feedback]').textContent).not.toContain('C++');
    render(React.createElement(Blank,{targetWord:'क',isSolved:false}));
    enter(inputs()[0],'x'); key(inputs()[0],'Enter'); click(q('[data-cloze-hint]'));
    expect(q('[data-cloze-feedback]').textContent).not.toContain('क');
  });
  it('moves the floating bank away from a newly wrapped hint without answering or losing focus', () => {
    const score = passage();
    const input = inputs()[0];
    const bank = q('[data-cloze-interaction-panel]');
    const original = window.HTMLElement.prototype.getBoundingClientRect;
    const geometry = vi.spyOn(window.HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function () {
      if (this === bank) return { top:110, bottom:400, height:290, left:15, right:310 };
      if (this.hasAttribute('data-cloze-feedback')) return { top:90, bottom:180, left:25, right:300 };
      if (this === input) return { top:20, bottom:64, left:30, right:110 };
      return original.call(this);
    });
    try {
      act(() => input.focus());
      expect(q('[data-cloze-minimize-toggle]').getAttribute('aria-expanded')).toBe('true');
      enter(input,'leaf'); key(input,'Enter');
      expect(q('[data-cloze-minimize-toggle]').getAttribute('aria-expanded')).toBe('false');
      expect(document.activeElement).toBe(input);
      expect(input.value).toBe('leaf');
      expect(score).not.toHaveBeenCalled();
      click(q('[data-cloze-minimize-toggle]'));
      expect(q('[data-cloze-bank-chip]')).toBeTruthy();
    } finally { geometry.mockRestore(); }
  });
  it('handles unavailable speech, supports a retry, and ignores a previous selection dying late', async () => {
    const old = window.AlloSpeechPlayer;
    let fail;
    const speak = vi.fn().mockResolvedValueOnce(false).mockImplementationOnce(() => new Promise((_,reject) => { fail = reject; })).mockResolvedValueOnce(77);
    window.AlloSpeechPlayer = { speak, stop:vi.fn() };
    try {
      const score=passage();
      const listen = () => q('[data-cloze-speak-picked]');
      click(qa('[data-cloze-bank-chip]')[0]);
      await act(async () => listen().click());
      expect(q('[data-cloze-audio-error]').textContent).toMatch(/could not play/i);
      expect(listen().getAttribute('aria-pressed')).toBe('false');
      click(listen());
      expect(q('[data-cloze-audio-error]')).toBeNull();
      click(qa('[data-cloze-bank-chip]')[1]);
      await act(async () => listen().click());
      await act(async () => fail(new Error('unavailable')));
      expect(listen().getAttribute('aria-pressed')).toBe('true');
      expect(q('[data-cloze-audio-error]')).toBeNull();
      expect(window.__alloClozeBankPick).toBe('leaf');
      expect(score).not.toHaveBeenCalled();
      act(() => window.dispatchEvent(new CustomEvent('allo-speech-state',{detail:{isPlaying:false,status:'idle'}})));
      expect(listen().getAttribute('aria-pressed')).toBe('false');
    } finally { window.AlloSpeechPlayer = old; }
  });
  it('does not turn a word fragment ending before a vowel mark into a separate blank', () => {
    passage('किताब का अर्थ पढ़ो।','Hindi',[{term:'क'},{term:'अर्थ'}]);
    expect(inputs()).toHaveLength(1);
    expect(q('[data-simplified-reading-body]').textContent).toContain('किताब का');
  });
});
