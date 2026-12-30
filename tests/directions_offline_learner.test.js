// The student HTML keeps the same two goals even when the pack is reopened
// from raw authoring data. Only writing included by the learner can leave it.
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { resolve } from 'node:path';
import { createRequire } from 'node:module';
import { JSDOM, VirtualConsole } from 'jsdom';
import { loadAlloModule } from './setup.js';

const require = createRequire(import.meta.url);
let pipe;
const openDoms = [];
beforeAll(() => {
  const modules = resolve('desktop/web-app/node_modules');
  globalThis.React = window.React = require(resolve(modules, 'react'));
  globalThis.ReactDOM = window.ReactDOM = require(resolve(modules, 'react-dom'));
  loadAlloModule('module_scope_extras_module.js');
  loadAlloModule('doc_pipeline_module.js');
  pipe = window.AlloModules.createDocPipeline({
    addToast: () => {}, t: key => key, isRtlLang: () => false, updateExportPreview() {},
    getDefaultTitle: type => type,
    state: { history: [], generatedContent: null, sourceTopic:'Fractions', gradeLevel:'Grade 5',
      targetStandards:[], leveledTextLanguage:'English',outputLanguage:'English',
      exportConfig:{audience:'student',includeTeacherKey:false,annotations:[]} }
  });
});
afterEach(() => { while (openDoms.length) openDoms.pop().window.close(); });

const cards = ['picture','example','reading'].map(resourceRef => ({ resourceRef, label: resourceRef, description:'Use equal wholes.' }));
const item = (id, options = {}) => ({
  type:'directions', id, title:'Fractions',
  data:{body:'Use an example to explain.',objectives:cards.map(({resourceRef})=>({
    label:'Open '+resourceRef,kind:'visited',resourceRef,id:'v-'+resourceRef
  })),choiceBoard:{enabled:true,title:'Choose activities',rule:'count',requiredCount:2,choices:cards,
    explanation:'Why do the wholes have to match?',...options}}
});
async function render(history, isWorksheet=false) {
  const html = pipe.generateFullPackHTML(history,'Fractions',isWorksheet,{},{
    includeDirections:true,audience:'student',isWorksheet,includeTeacherKey:false,annotations:[]
  });
  const dom = new JSDOM(html, { runScripts:'dangerously',url:'https://example.test/fractions.html?nickname=Test04',virtualConsole:new VirtualConsole() });
  openDoms.push(dom);
  const w = dom.window;
  await new Promise(resolve => w.document.readyState==='complete'?resolve():w.addEventListener('load',resolve,{once:true}));
  await new Promise(resolve => setTimeout(resolve,30));
  return {w,doc:w.document,contract:w.__alloflowSubmissionResponseContract};
}

describe('student Directions in a standalone pack', () => {
  it('restores one access goal, one explanation and separate choices for each lesson', async () => {
    const {doc,contract}=await render([item('first'),item('second',{rule:'one'})]);
    const panels = doc.querySelectorAll('[data-directions-section]');
    expect(panels).toHaveLength(2);
    const boxes = panels[0].querySelectorAll('.alloflow-dir-goal-cb');
    expect(boxes).toHaveLength(2);
    expect(boxes[0].disabled).toBe(true);
    const choices=panels[0].querySelectorAll('.alloflow-dir-choice-rb');
    const tally=()=>panels[0].querySelector('.alloflow-dir-used b').textContent;
    choices[0].click();
    expect(boxes[0].checked).toBe(false);
    expect(tally()).toBe('1');
    choices[1].click();
    expect(tally()).toBe('2');
    expect(boxes[0].checked).toBe(true);
    expect(boxes[1].checked).toBe(false);
    expect(panels[1].querySelector('.alloflow-dir-used b').textContent).toBe('0');
    expect(JSON.parse(contract.collectNamedResponses()['allo-response:first:directions:choice'])).toEqual(['0','1']);
    boxes[1].click();
    expect(panels[0].querySelector('.alloflow-dir-progress').textContent).toContain('2 / 2');
    choices[1].click();
    expect(panels[0].querySelector('.alloflow-dir-progress').textContent).toContain('1 / 2');
    expect(panels[1].querySelector('.alloflow-dir-progress').textContent).toContain('0 / 2');
  });

  it('keeps writing out of submissions and print until included, invalidates it on edit and resets cleanly', async () => {
    const {w,doc,contract}=await render([item('first')]);
    const text=doc.querySelector('[data-allo-dir-private]'),toggle=doc.querySelector('[data-dir-include]');
    const paper=doc.querySelector('.alloflow-dir-paper-answer');
    const write = value => {text.value=value;text.dispatchEvent(new w.Event('input',{bubbles:true}));};
    const submitted = () => JSON.stringify(contract.collectAllResponses());
    expect(toggle.disabled).toBe(true);
    expect(text.hasAttribute('data-allo-response-optional')).toBe(true);
    write('Private draft.');
    doc.querySelectorAll('.alloflow-dir-goal-cb')[1].click();
    expect(submitted()).not.toContain('Private draft.');
    expect(paper.textContent).toBe('');
    toggle.click();
    expect(paper.textContent).toBe('Private draft.');
    expect(submitted()).toContain('Private draft.');
    write('New version.');
    expect(toggle.checked).toBe(false);
    expect(paper.textContent).toBe('');
    expect(submitted()).not.toMatch(/Private draft|New version/);
    toggle.click();
    text.value='Unreviewed replacement';
    expect(submitted()).not.toMatch(/New version|Unreviewed/);
    w.dispatchEvent(new w.Event('beforeprint'));
    expect(paper.textContent).toBe('');
    write('Only these words.');
    toggle.click();
    w.dispatchEvent(new w.Event('alloflow-responses-restored'));
    expect(text.value).toBe('Only these words.');
    expect(submitted()).not.toContain('Only these words.');
    toggle.click();
    doc.querySelector('.alloflow-dir-reset').click();
    expect(text.value).toBe('');
    expect(toggle.disabled).toBe(true);
    expect(paper.textContent).toBe('');
    expect(submitted()).not.toContain('Only these words.');
  });

  it.each([3,0,1.5,9])('a repeated or missing card cannot satisfy an unavailable requirement of %s',async requiredCount=>{
    const {doc}=await render([item('dup',{choices:[cards[0],cards[0],cards[2]],requiredCount})]);
    const choices=doc.querySelectorAll('.alloflow-dir-choice-rb');
    expect(choices).toHaveLength(2);
    choices.forEach(choice=>choice.click());
    expect(doc.querySelector('.alloflow-dir-goal-cb').checked).toBe(false);
    expect(doc.querySelector('.alloflow-dir-board-rule').textContent).toContain('too few available');
  });

  it('keeps a classroom worksheet usable on paper, including the teacher question and room for review', async () => {
    const {doc}=await render([item('paper')],true);
    const box=doc.querySelector('[data-directions-section]');
    expect(box.querySelectorAll('.alloflow-dir-choice-ref, .alloflow-dir-explanation, [data-dir-include]')).toHaveLength(0);
    expect(box.querySelector('.alloflow-dir-answer').textContent).toContain('Why do the wholes have to match?');
    expect(box.querySelectorAll('.alloflow-dir-lines hr')).toHaveLength(3);
    expect(box.textContent).toContain('What to try next');
  });
});
