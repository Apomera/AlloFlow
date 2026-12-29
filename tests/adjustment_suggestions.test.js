import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { loadAlloModule } from './setup.js';

const require = createRequire(import.meta.url);
const React = require(resolve('desktop/web-app/node_modules/react'));
const { createRoot } = require(resolve('desktop/web-app/node_modules/react-dom/client'));
const { act } = React;
let api, Panel, root, container;
beforeAll(() => {
  global.React = window.React = React;
  global.IS_REACT_ACT_ENVIRONMENT = true;
  loadAlloModule('view_resource_context_module.js');
  loadAlloModule('allo_commands_module.js');
  loadAlloModule('view_quiz_module.js');
  api = window.AlloModules.ResourceContext.adjustments;
  Panel = window.AlloModules.ResourceContext.ResourceAdjustment;
});
afterEach(() => {
  if (root) act(() => root.unmount());
  container?.remove();
  root = null;
  vi.restoreAllMocks();
});
const basics = { isCurrent: () => true, disabledAI: true };
const directions = () => ({
  type: 'directions', id: 'guide', title: 'Start here', unitId: 'rivers', config: { grade: '8th Grade' },
  data: {
    body: '## Water\r\n\r\n1. Read **River map** at station 4.\r\n2. Choose a [route](https://example.org/map).\r\n3. Explain your choice.',
    softGate: true,
    objectives: [{ id: 'quiz', kind: 'completed', resourceRef: 'quiz-1', label: 'Finish the quiz' }],
    choiceBoard: { enabled: true, rule: 'count', requiredCount: 2, choices: [
      { label: 'Map', resourceRef: 'map' }, { label: 'Field notes', resourceRef: 'notes' }, { label: 'Table', resourceRef: 'table' }
    ] },
    resourceOrder: [{ resourceRef: 'map', instruction: 1 },
      { resourceRef: 'notes', instruction: 3, revisitBefore: 'map', revisitFocus: 'legend' }],
    progress: { draft: 'Private learner response' }
  }
});
const find = key => container.querySelector('[data-adjust-' + key + ']');
const click = async key => { await act(async () => find(key).click()); };
async function input(key, value) {
  const el = find(key);
  await act(async () => {
    Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), 'value').set.call(el, String(value));
    el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
  });
}
function mount(source, overrides = {}) {
  const live = { isTeacherMode: true, generatedContent: source, history: [source], revisionContext: { workspaceGeneration: 1 } };
  const setHistory = vi.fn(update => { live.history = update(live.history); render(); });
  const render = () => root.render(React.createElement(Panel, {
    resource: live.generatedContent, history: live.history, teacher: live.isTeacherMode, t: key => key,
    getCurrent: () => live, gradeLevel: '8th Grade', setHistory, ...overrides
  }));
  container = document.body.appendChild(document.createElement('div'));
  root = createRoot(container);
  act(render);
  return { live, render, setHistory };
}
const faq = () => ({
  type: 'faq', id: 'questions', title: 'Water', config: { grade: '7th Grade', deliverySettings: { hideTranslations: true } },
  sourceText: 'At the bend, water slows down.',
  data: [
    { id: 'q', question: 'What happens at bend 2?', answer: 'Water slows down. Sand settles. The channel changes.',
      question_en: '¿Qué sucede en la curva 2?', answer_en: 'El agua pierde velocidad. La arena se deposita. El cauce cambia.',
      supportingText: 'At the bend, water slows down.', evidence: 'Field note',
      studentAnswer: 'My private note', recording: 'private-audio', studyMarks: ['review'] },
    { question: 'Why?', answer: 'The water loses energy.', selected: false },
    { question: 'Where is the data?', answer: 'Look at table 4.' }
  ]
});
const material = (type,data) => ({ type, id:type, title:'Water', unitId:'rivers', data, config:{grade:'7th Grade'} });
const set = () => [
  directions(), {...faq(),unitId:'rivers'},
  material('analysis',{originalText:'A bend slows the river. Sand settles.'}),
  material('simplified','A river moves sand. It slows down.'),
  material('math',{problems:[{question:'12 + 8 = ?',answer:'20'}]}),
  material('glossary',[{term:'sandbar',def:'A ridge of sand.'}]),
  material('sentence-frames',{items:[{text:'The water slows down because ___.'}]}),
  material('quiz',{questions:[{question:'What settles?',options:['Fog','Fish','Trees','Sand'],correctAnswer:'Sand'}]}),
  material('outline',{main:'Water',branches:[{title:'Sand',items:['Sand sinks.','Fish swim.','Water moves.']}]}),
  material('note-taking',{templateType:'guided-notes',blanks:['sand','fish','soil'].map(answer=>({answer,before:'The water carries ',after:'.',studentAnswer:'private'}))}),
  material('anchor-chart',{sections:[{label:'Sediment',bullets:['Water carries sand.','Sand settles.']}]}),
  material('concept-sort',{categories:[{id:'a',label:'Rivers'},{id:'b',label:'Lakes'}],
    items:['Nile','Amazon','Erie','Superior'].map((content,i)=>({id:'card-'+i,content,categoryId:i<2?'a':'b'}))})
];
const teacher = type => ({ commandAudience:'teacher', isTeacherMode:true, typedAdjustments:true,
  adjustmentType:type, contentLoaded:true, hasSourceOrAnalysis:true, canSuggestLesson:true, startAdjustmentPlan:vi.fn(()=>true),
  openResourceAdjustments:vi.fn(()=>true), setGradeLevel:vi.fn(), callGemini:vi.fn() });

describe('Explainable teacher suggestions',()=>{
  it.each(set().map(item=>[item.type,item]))('grounds each goal in %s content and can preview its local suggestions without a provider',async(type,source)=>{
    const before=JSON.stringify(source);
    for(const goal of ['access','guide','independence','extend']){
      const rec=api.recommend(source,goal);
      expect(rec.goal).toBe(goal);
      expect(rec.why.length).toBeGreaterThan(40);
      expect(rec.facts).toBeTruthy();
      expect(JSON.stringify(rec)).not.toMatch(/private|studentAnswer|studentId/i);
      expect(Object.keys(rec.values).length).toBeGreaterThan(0);
      if(!rec.needsAI){
        const result=await api.prepare(source,rec.settings,api.available(source).map(e=>e.index),basics);
        const copy=api.makeCopy(source,result,'New','fresh-'+type,rec.settings);
        expect(copy.type).toBeTruthy();
        expect(JSON.stringify(copy)).not.toMatch(/private/i);
      }
    }
    expect(JSON.stringify(source)).toBe(before);
    expect(api.recommend({...source,studentId:'1234'},'guide')).toBeNull();
  });
  it('preserves quiz demand for reading access and calls out the cost of simplifying choices',()=>{
    const quiz=set().find(item=>item.type==='quiz');
    expect(api.recommend(quiz,'access').settings).toMatchObject({level:3,thinking:0,maxChoices:0});
    expect(api.recommend(quiz,'guide')).toMatchObject({values:{choices:3,thinking:'keep'},why:expect.stringContaining('easier')});
    expect(api.recommend(quiz,'extend').settings).toMatchObject({thinking:3,maxChoices:0});
  });
  it('avoids a generated example when a sort has just one playable card per group',()=>{
    const sort=set().find(i=>i.type==='concept-sort');
    sort.data.items=sort.data.items.filter((_,i)=>i%2===0);
    sort.data.requireReasons=true;
    expect(api.recommend(sort,'guide')).toMatchObject({needsAI:false,settings:{sortSupport:'supported',reasons:true}});
  });
  it('considers the actual length and existing support of the passage and FAQ',()=>{
    const resource=material('analysis',{originalText:'The sandbar formed because slow water could no longer carry all the sand that it had picked up.'});
    expect(api.recommend(resource,'access').values).toEqual({sentences:'shorter',vocabulary:'preserve'});
    expect(api.recommend(faq(),'access').values.depth).toBe('quick answer');
    expect(api.recommend(material('faq',[{question:'Why?',answer:'The river slows.'}]),'access').values.depth).toBeUndefined();
  });
  it('keeps the current preview on exploration, dismissal or requesting a lesson plan',async()=>{
    const adjustmentRef={current:null},ask=vi.fn(),startAdjustmentPlan=vi.fn();
    const {setHistory}=mount(directions(),{adjustmentRef,ask,startAdjustmentPlan});
    await click('toggle');
    await input('pace',1);
    await click('preview');
    const preview=find('review');
    expect(preview).toBeTruthy();
    await act(async()=>adjustmentRef.current.open({suggest:'guide'}));
    expect(find('why').textContent).toContain('self-check');
    expect(find('proposal')).toBeNull();
    await input('goal','independence');
    expect(find('pace').value).toBe('1');
    await act(async()=>container.querySelector('[data-suggest-lesson]').click());
    expect(startAdjustmentPlan).toHaveBeenCalledWith('independence');
    await act(async()=>container.querySelector('[data-suggestion-dismiss]').click());
    expect(find('review')).toBe(preview);
    await click('suggest');
    await act(async()=>container.querySelector('[data-suggestion-use]').click());
    expect(find('review')).toBeNull();
    expect(find('pace').value).toBe('0');
    expect(setHistory).not.toHaveBeenCalled();
    expect(ask).not.toHaveBeenCalled();
  });
  it.each([
    ['How could I make this lesson more accessible to struggling readers without lowering academic expectations?', 'access'],
    ['Suggest adjustments across resources and explain why','access'],
    ['Give me suggestions across my lesson','access'],
    ['Suggest more guidance across this lesson','guide'],
    ['Recommend adjustments for independent practice across the lesson', 'independence'],
    ['Suggest adjustments for a more challenging lesson', 'extend'],
    ['Sugiere ajustes para esta lección', 'access'],['اقترح تعديلات لهذا الدرس','access']
  ])('opens a local recommendation review for “%s”',async(text,goal)=>{
    const bot=window.AlloModules.AlloCommands, ctx=teacher('quiz');
    const match=await bot.routeUtterance(ctx,text,{preview:true,allowAi:true});
    expect(match).toMatchObject({commandId:'suggest_lesson_adjustments',params:{goal}});
    expect(bot.getCommandSuggestions(ctx,text,match).map(c=>c.commandId)).toEqual([match.commandId]);
    expect(ctx.startAdjustmentPlan).not.toHaveBeenCalled();
    expect(await bot.planUtterance(ctx,text)).toBeNull();
    await bot.executeCommand(ctx,match.commandId,match.params);
    expect(ctx.startAdjustmentPlan).toHaveBeenCalledWith(goal,[],[]);
    expect(ctx.callGemini).not.toHaveBeenCalled();
    expect(ctx.setGradeLevel).not.toHaveBeenCalled();
  });
  it.each([
    ['Sugiere ajustes para el cartel de referencia y la clasificación de conceptos para dar más orientación','guide','anchor-chart,concept-sort'],
    ['اقترح تعديلات لدعم الكتابة والملاحظات الموجّهة لتعميق التفكير','extend','sentence-frames,note-taking'],
    ['Sugiere ajustes para el texto adaptado y el glosario para fomentar la autonomía','independence','glossary,simplified'],
    ['اقترح تعديلات على الاختبار القصير ومسرد المصطلحات لتيسير القراءة','access','quiz,glossary']
  ])('limits a localized request to the named resources in “%s”',async(text,goal,resources)=>{
    const ctx=teacher('directions'),bot=window.AlloModules.AlloCommands;
    const match=await bot.routeUtterance(ctx,text,{preview:true,allowAi:false});
    expect(match).toMatchObject({commandId:'suggest_lesson_adjustments',params:{goal,resources}});
    expect(ctx.callGemini).not.toHaveBeenCalled();
    expect(ctx.startAdjustmentPlan).not.toHaveBeenCalled();
  });
  it.each([
    'Suggest adjustments for this timeline',
    'Suggest adjustments for my flashcards',
    'Suggest adjustments for this memory aid',
    'Suggest adjustments for this applied challenge',
    'Sugiere ajustes para esta ayuda de memoria',
    'اقترح تعديلات لوسائل التذكر',
  ])('does not substitute another resource for “%s”',async text=>{
    const ctx=teacher('quiz'),bot=window.AlloModules.AlloCommands;
    const match=await bot.routeUtterance(ctx,text,{preview:true,allowAi:false});
    expect(match?.commandId || '').not.toMatch(/^suggest_.*adjustments$/);
  });
  it('keeps explicit subsets and single-resource recommendations separate',async()=>{
    const bot=window.AlloModules.AlloCommands, ctx=teacher('quiz');
    const adjust=async text=>{
      const match=await bot.routeUtterance(ctx,text,{preview:true,allowAi:false});
      await bot.executeCommand(ctx,match.commandId,match.params);
    };
    await adjust('Suggest adjustments for this quiz and explain why');
    expect(ctx.openResourceAdjustments).toHaveBeenCalledWith('quiz',{suggest:'access'});
    await adjust('Suggest adjustments for the quiz and glossary');
    expect(ctx.startAdjustmentPlan).toHaveBeenCalledWith('access',[],['quiz','glossary']);
    expect(await bot.executeCommand(ctx,'suggest_lesson_adjustments',{resources:'learner-answers'})).toMatchObject({needsInput:true});
    expect(ctx.startAdjustmentPlan).toHaveBeenCalledTimes(1);
    for(const commandAudience of ['student','independent','parent']){
      const commands=bot.buildAlloCommands({...ctx,commandAudience});
      expect(commands.some(c=>c.id.endsWith('_adjustments'))).toBe(false);
    }
  });
});

const node = selector => container.querySelector(selector);
const push = async selector => { await act(async()=>node(selector).click()); };
const rowFor = type => '[data-lesson-row="' + type + '"] ';
function mountReview(sources, settings = {}, props = {}) {
  const owner={},request={goal:'access',currentId:sources[0]?.id,owner,activeUnitId:'all',workspace:4,...settings};
  const state={isTeacherMode:true,history:sources,generatedContent:sources[0],revisionContext:{activeUnitId:'all',workspaceGeneration:4,ownershipToken:owner}};
  const onClose=vi.fn(), onOpen=vi.fn(), ask=vi.fn();
  const setHistory=vi.fn(fn=>{state.history=fn(state.history);render();});
  const render=()=>root.render(React.createElement(window.AlloModules.ResourceContext.LessonAdjustmentReview,{
    request, getCurrent:()=>state, setHistory,history:state.history, t:key=>key, getLanguage:()=> 'English',
    getCompanion:()=> 'English', disabledAI:true,ask,onClose,onOpen, ...props
  }));
  container=document.body.appendChild(document.createElement('div'));
  root=createRoot(container);
  act(render);
  return {state,setHistory,ask,onClose,onOpen,render};
}
describe('Coordinated lesson review',()=>{
  it('limits named requests to matching, unambiguous saved sources in one unit',()=>{
    const group=set(),current=group[0], quiz=group.find(i=>i.type==='quiz');
    const other={...quiz,id:'2',unitId:'other'};
    const rows=[...group,other,{...quiz,id:'3',studentId:'s'},{...quiz,id:'4',isStudentWork:true}];
    expect(api.lessonChoices(rows,{currentId:current.id,unit:current.unitId,types:['quiz']}).map(r=>r.source)).toEqual([quiz]);
    expect(api.lessonChoices(rows,{ids:['removed']})).toEqual([]);
    expect(api.lessonChoices([...rows,{...quiz}],{ids:[quiz.id]})).toEqual([]);
    expect(api.lessonChoices(rows,{visible:new Set([current.id])}).map(r=>r.source)).toEqual([current]);
    expect(api.lessonChoices(rows,{currentId:other.id}).map(r=>r.source)).toEqual([other]);
  });
  it('keeps withheld content and student records out of suggestions and editors',()=>{
    for (const flag of ['isStudentWork','studentId','isSubmission','submissionId','answerKeysWithheld','answerWithheld']) {
      const quiz = set().find(row=>row.type==='quiz');
      for (const row of [{...quiz,[flag]:true},{...quiz,config:{[flag]:true}},{...quiz,data:{...quiz.data,[flag]:true}}]) {
        expect(api.available(row)).toEqual([]);
        expect(api.recommend(row,'guide')).toBeNull();
        expect(api.lessonChoices([row])).toEqual([]);
      }
    }
  });
  it('falls back to an eligible outline for guided notes only when that unit lacks guided notes',()=>{
    const group=set(), notes=group.find(row=>row.type==='note-taking'), outline=group.find(row=>row.type==='outline');
    const pick = rows=>api.lessonChoices(rows,{unit:'rivers',types:['note-taking']}).map(row=>row.id);
    expect(pick(group)).toEqual([notes.id]);
    expect(pick([outline,{...notes,unitId:'elsewhere'}])).toEqual([outline.id]);
    expect(pick([{...outline,unitId:'elsewhere'}])).toEqual([]);
  });
  it.each([true,false])('saves once with all originals intact, respecting guide links (%s)',async link=>{
    const src=set().filter(i=>['directions','faq','math','note-taking','anchor-chart','concept-sort'].includes(i.type));
    const d=src[0].data;
    d.objectives[0].resourceRef='math';
    d.objectives.push({id:'board',kind:'choice-board',refs:['questions','math','other'],required:2});
    d.resourceOrder=[{resourceRef:'questions',instruction:1},{resourceRef:'math',instruction:2,revisitBefore:'questions',revisitFocus:'legend'}];
    d.choiceBoard.choices[1].resourceRef='questions';
    const original=JSON.stringify(src);
    const {state,setHistory,ask,onOpen}=mountReview(src);
    expect(node('[data-lesson-adjustments]')).toBeTruthy();
    expect(node('[data-lesson-save]')).toBeNull();
    expect(container.querySelectorAll('[data-lesson-select]:checked')).toHaveLength(src.length);
    await push(rowFor('anchor-chart')+'[data-lesson-select]');
    await push(rowFor('directions')+'[data-batch-edit]');
    await input('pace',1);
    if (!link) await push('[data-lesson-link]');
    await push('[data-lesson-preview]');
    expect(ask).not.toHaveBeenCalled();
    expect(setHistory).not.toHaveBeenCalled();
    expect(node('[data-lesson-save]')).toBeTruthy();
    expect(node(rowFor('directions')+'[data-adjust-review]')).toBeTruthy();
    await push(rowFor('faq')+'[data-lesson-compare]');
    expect(node(rowFor('faq')+'[data-adjust-review]').textContent).toContain('Water slows down.');
    await push('[data-lesson-save]');
    expect(setHistory).toHaveBeenCalledTimes(1);
    expect(JSON.stringify(state.history.slice(0,src.length))).toBe(original);
    const extra=state.history.slice(src.length);
    expect(extra).toHaveLength(src.length-1);
    expect(extra.find(i=>i.type==='anchor-chart')).toBeUndefined();
    expect(new Set(state.history.map(h=>h.id)).size).toBe(state.history.length);
    expect(state.generatedContent).toBe(src[0]);
    const guide=extra.find(i=>i.type==='directions').data;
    const math=link?extra.find(i=>i.type==='math').id:'math',faq=link?extra.find(i=>i.type==='faq').id:'questions';
    expect(guide.directionGuide).toMatchObject({pace:2});
    expect(guide.objectives[0].resourceRef).toBe(math);
    expect(guide.objectives[1]).toMatchObject({required:2,refs:[faq,math,'other']});
    expect(guide.choiceBoard.choices[1].resourceRef).toBe(faq);
    expect(guide.resourceOrder[1]).toMatchObject({resourceRef:math,revisitBefore:faq,revisitFocus:'legend',instruction:2});
    expect(JSON.stringify(extra)).not.toMatch(/private/i);
    expect(node('[data-lesson-saved]')).toBeTruthy();
    await push('[data-open-copy="math"]');
    expect(onOpen).toHaveBeenCalledWith(extra.find(i=>i.type==='math'));
  });
  it('allows retry or removal of a failed row and never saves an unreviewed partial batch',async()=>{
    const source=set().filter(i=>['directions','quiz','faq'].includes(i.type));
    const ask=vi.fn().mockResolvedValue({items:[{index:0,question:'What settles in 20 days?'}]});
    const {state,setHistory}=mountReview(source,{}, {disabledAI:false,ask});
    expect(ask).not.toHaveBeenCalled();
    await push('[data-lesson-preview]');
    expect(ask).toHaveBeenCalledTimes(1);
    expect(node('[data-lesson-status]').textContent).toContain('attention');
    expect(node('[data-lesson-save]')).toBeNull();
    expect(setHistory).not.toHaveBeenCalled();
    await push('[data-lesson-local]');
    await push('[data-lesson-save]');
    expect(state.history.slice(source.length).map(item=>item.type)).toEqual(['directions','faq']);
  });
  it('rechecks every included original when saving, even before React sees a new history',async()=>{
    const sources=[directions(),{...faq(),unitId:'rivers'}];
    const {state,setHistory}=mountReview(sources);
    await push('[data-lesson-preview]');
    state.history=[sources[0],{...sources[1],title:'Edited meanwhile'}];
    await push('[data-lesson-save]');
    expect(setHistory).not.toHaveBeenCalled();
    expect(node('[data-lesson-saved]')).toBeNull();
    expect(state.history[1].title).toBe('Edited meanwhile');
  });
  it('refreshes automatic picks with an offline goal change and respects manual selection',async()=>{
    const sources=set().filter(row=>['directions','quiz','faq'].includes(row.type));
    const {ask,setHistory}=mountReview(sources);
    const selected=()=>Array.from(container.querySelectorAll('[data-lesson-select]:checked'))
      .map(box=>box.closest('[data-lesson-row]').dataset.lessonRow);
    expect(selected()).toEqual(['directions','faq']);
    expect(node('[data-lesson-all]')).toBeNull();
    expect(node('[data-lesson-local]')).toBeTruthy();
    await input('goal','guide');
    expect(selected()).toEqual(['directions','quiz']);
    expect(node('[data-lesson-rationale]').textContent).toMatch(/examples/);
    await push(rowFor('quiz')+'[data-lesson-select]');
    await input('goal','access');
    expect(selected()).toEqual(['directions']);
    await push('[data-lesson-preview]');
    expect(node('[data-lesson-save]').textContent).toBe('Save as new resource');
    expect(ask).not.toHaveBeenCalled();
    expect(setHistory).not.toHaveBeenCalled();
  });
  it('preserves a comparison if the teacher decides against changing the common goal',async()=>{
    const {setHistory}=mountReview([directions()]);
    await push('[data-lesson-preview]');
    const comparison=find('review');
    await input('goal','guide');
    await push('[data-goal-keep]');
    expect(find('review')).toBe(comparison);
    await input('goal','guide');
    await push('[data-goal-accept]');
    expect(find('review')).toBeNull();
    expect(node('[data-lesson-save]')).toBeNull();
    expect(setHistory).not.toHaveBeenCalled();
  });
  it('routes polite and natural Spanish and Arabic whole-lesson accessibility requests locally',async()=>{
    const ctx=teacher('directions'),bot=window.AlloModules.AlloCommands;
    for(const phrase of [
      'Por favor, sugiere ajustes para esta lección',
      '¿Cómo puedo hacer esta lección más accesible?',
      'من فضلك اقترح تعديلات لهذا الدرس',
      'كيف يمكنني جعل هذا الدرس أسهل للقراءة؟',
    ]){
      const match=await bot.routeUtterance(ctx,phrase,{preview:true,allowAi:false});
      expect(match).toMatchObject({commandId:'suggest_lesson_adjustments',params:{goal:'access'}});
    }
    expect(ctx.callGemini).not.toHaveBeenCalled();
  });
  it('dismisses only the goal-change confirmation on Escape without closing the review or losing previews',async()=>{
    const {onClose}=mountReview([directions()]);
    await push('[data-lesson-preview]');
    const comparison=find('review');
    await input('goal','guide');
    expect(node('[data-goal-accept]')).toBeTruthy();
    const dlg=node('[data-lesson-adjustments]');
    await act(async()=>{ dlg.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true,cancelable:true})); });
    expect(node('[data-goal-accept]')).toBeNull();
    expect(find('review')).toBe(comparison);
    expect(onClose).not.toHaveBeenCalled();
  });
  it('can stop between resources and ignores late results after cancellation',async()=>{
    let finish;
    const ask=vi.fn(()=>new Promise(resolve=>{finish=resolve;}));
    const sources=set().filter(i=>['quiz','glossary'].includes(i.type));
    const {setHistory}=mountReview(sources,{}, {disabledAI:false,ask});
    await push('[data-lesson-preview]');
    expect(ask).toHaveBeenCalledTimes(1);
    await push('[data-lesson-cancel]');
    await act(async()=>{finish({items:[{index:0,example:'I stood on a sandbar.'}]});});
    expect(ask).toHaveBeenCalledTimes(1);
    expect(node('[data-lesson-saved]')).toBeNull();
    expect(node('[data-lesson-save]')).toBeNull();
    expect(setHistory).not.toHaveBeenCalled();
  });
  it('has no usable save action after a role or workspace change',async()=>{
    const {state,render,setHistory}=mountReview([directions()]);
    await push('[data-lesson-preview]');
    expect(node('[data-lesson-save]')).toBeTruthy();
    state.revisionContext.ownershipToken={};
    act(render);
    expect(node('[data-lesson-save]')).toBeNull();
    expect(setHistory).not.toHaveBeenCalled();
  });
  it('returns focus to the open AlloBot chat input on close when the trigger button was retired',()=>{
    const panel=document.createElement('div');
    panel.id='udl-guide-panel';
    const chatInput=document.createElement('textarea');
    chatInput.value='Keep my exit ticket draft';
    const trigger=document.createElement('button');
    trigger.type='button';
    panel.append(trigger,chatInput);
    document.body.appendChild(panel);
    trigger.focus();
    mountReview([directions()]);
    trigger.remove();
    act(()=>{root.unmount();});
    expect(document.activeElement).toBe(chatInput);
    expect(chatInput.value).toBe('Keep my exit ticket draft');
    panel.remove();
  });
  it('avoids no-op recommendations for already-adjusted note-taking, anchor-chart, and concept-sort resources',()=>{
    const notesHalf={type:'note-taking',id:'n-half',unitId:'rivers',title:'Half notes',data:{
      templateType:'guided-notes',showWordBank:true,
      blanks:[{before:'Water ',answer:'slows',after:'.'},{before:'Sand ',answer:'settles',after:'.'}],
      guidedExamples:[{at:1,text:'Rivers curve.'},{at:3,text:'Banks erode.'}]
    }};
    expect(api.recommend(notesHalf,'access').values.blanks).toBe(1);
    const chartHighlighted={type:'anchor-chart',id:'c-hi',unitId:'rivers',title:'Chart',data:{
      sections:[{label:'Flow',bullets:['Water slows down.','Sand settles.'],keyTerms:['Water','Sand']}]
    }};
    expect(api.recommend(chartHighlighted,'access').values.detail).toBe('key points');
    const sortSolo={type:'concept-sort',id:'s-solo',unitId:'rivers',title:'Sort',data:{
      hidePictures:true,requireReasons:true,
      categories:[{label:'Fast',id:'a'},{label:'Slow',id:'b'}],
      items:[{id:'1',content:'Rapids',categoryId:'a'},{id:'2',content:'Pool',categoryId:'b'}]
    }};
    expect(api.recommend(sortSolo,'independence').values.support).toBe('advanced');
    const glossaryAnnotated={type:'glossary',id:'g-full',unitId:'rivers',title:'Full Glossary',data:[
      {term:'sandbar',def:'A ridge of sand.',example:'A boat reached the sandbar.',phoneticSpelling:'SAND-bar'}
    ]};
    expect(api.recommend(glossaryAnnotated,'guide').values.reading).toBe('simpler');
  });
  it('lists exact relink targets under the directions link checkbox and supports one-click Retry failed',async()=>{
    const sources=set().filter(i=>['directions','glossary'].includes(i.type));
    const g={...sources.find(i=>i.type==='glossary'),title:'River Glossary'};
    const dir={...sources.find(i=>i.type==='directions'),data:{...sources.find(i=>i.type==='directions').data,resourceOrder:[{resourceRef:g.id}]}};
    const unlinked={...g,id:'unlinked-g',title:'Extra Glossary'};
    expect(api.relinkPreview(dir,[g,unlinked]).map(s=>s.id)).toEqual([g.id]);
    let failOnce=true;
    const ask=vi.fn(async()=>{
      if(failOnce){ failOnce=false; throw new Error('transient'); }
      return {items:[{index:0,example:'I walked across the sandbar.'}]};
    });
    const {setHistory}=mountReview([dir,g],{},{disabledAI:false,ask});
    expect(node('[data-relink-preview]').textContent).toContain('River Glossary');
    expect(node(rowFor('directions')+'[data-lesson-one]').getAttribute('aria-label')).toContain(':');
    await push('[data-lesson-preview]');
    expect(node('[data-lesson-retry-failed]')).toBeTruthy();
    await push('[data-lesson-retry-failed]');
    await act(async()=>{});
    expect(node('[data-lesson-retry-failed]')).toBeNull();
    expect(node('[data-lesson-save]')).toBeTruthy();
    expect(node('[data-adjust-summary]')).toBeTruthy();
    expect(node(rowFor('directions')+'[data-lesson-compare]').getAttribute('aria-label')).toContain(':');
    expect(setHistory).not.toHaveBeenCalled();
  });
  it('maintains 100% localization and placeholder parity across all 63 lang/*.js packs for resource_nav.adjust keys',()=>{
    const fs=require('node:fs');
    const path=require('node:path');
    const en=JSON.parse(fs.readFileSync('i18n_src/en/core/_shared.json','utf8')).resource_nav.adjust;
    const enKeys=Object.keys(en);
    const phRe=/\{[a-zA-Z0-9_]+\}/g;
    expect(enKeys.length).toBeGreaterThanOrEqual(416);
    const files=fs.readdirSync('lang').filter(f=>f.endsWith('.js')).sort().map(f=>path.join('lang',f));
    expect(files.length).toBe(63);
    for(const file of files){
      const src=fs.readFileSync(file,'utf8');
      const body=src.slice(src.indexOf('{'),src.lastIndexOf('}')+1);
      let pack;
      try{ pack=JSON.parse(body); }catch(_){ pack=new Function('return ('+body+')')(); }
      const adj=pack.resource_nav && pack.resource_nav.adjust;
      expect(adj,file+' missing resource_nav.adjust').toBeTruthy();
      const missing=enKeys.filter(k=>typeof adj[k]!=='string'||!adj[k].trim());
      expect(missing,file+' missing/empty keys').toEqual([]);
      const badPh=enKeys.filter(k=>((en[k].match(phRe)||[]).sort().join(','))!==((adj[k].match(phRe)||[]).sort().join(',')));
      expect(badPh,file+' placeholder mismatch').toEqual([]);
      const badInterp=enKeys.filter(k=>/[{}]|resource_nav\.adjust\./.test(adj[k].replace(phRe,'VAL')));
      expect(badInterp,file+' stray braces or raw key leak').toEqual([]);
    }
  },60000);
  it('supports per-row Reset to suggested, unique edit aria-labels, and bulk Select all / Clear selection in comparison review',async()=>{
    mountReview([directions()]);
    const editBtn=node(rowFor('directions')+'[data-batch-edit]');
    expect(editBtn.getAttribute('aria-label')).toContain(':');
    await push(rowFor('directions')+'[data-batch-edit]');
    expect(node(rowFor('directions')+'[data-batch-reset]')).toBeNull();
    await input('pace',1);
    expect(node(rowFor('directions')+'[data-batch-reset]')).toBeTruthy();
    await push(rowFor('directions')+'[data-batch-reset]');
    expect(node(rowFor('directions')+'[data-batch-reset]')).toBeNull();
    await push('[data-lesson-preview]');
    expect(node('[data-adjust-include-none]')).toBeTruthy();
    await push('[data-adjust-include-none]');
    expect(container.querySelectorAll('[data-adjust-include]:checked')).toHaveLength(0);
    await push('[data-adjust-include-all]');
    expect(container.querySelectorAll('[data-adjust-include]:checked').length).toBeGreaterThan(1);
  });
  it('enforces Arabic word boundaries in noteParts and extracts Spanish/Arabic definition leads in Guided Notes',async()=>{
    expect(api.noteParts({text:'السماء صافية اليوم.'},'ماء')).toBeNull();
    expect(api.noteParts({text:'يتدفق الماء في النهر.'},'الماء')).toMatchObject({answer:'الماء'});
    const outlineEs={type:'outline',id:'o-es',unitId:'rivers',title:'Ríos',data:{
      structureType:'Structured Outline',
      branches:[{title:'A',items:['Los ríos significan agua dulce.', 'البناء الضوئي هو عملية إنتاج الغذاء.']}]
    }};
    const changes=await api.prepare(outlineEs,{blanks:2,bank:true},[0,1],{isCurrent:()=>true,history:[outlineEs]});
    expect(changes[0].term).toBe('ríos');
    expect(changes[1].term).toBe('البناء الضوئي');
  });
  it('guards against closing with unsaved previews, shows offline AI hint, and supports reading Reset to suggested',async()=>{
    const {onClose}=mountReview([directions()]);
    await push('[data-lesson-preview]');
    await push('[data-lesson-close]');
    expect(node('[data-close-confirm]')).toBeTruthy();
    expect(onClose).not.toHaveBeenCalled();
    await push('[data-close-keep]');
    expect(node('[data-close-confirm]')).toBeNull();
    await push('[data-lesson-close]');
    await push('[data-close-accept]');
    expect(onClose).toHaveBeenCalledTimes(1);

    // Offline AI-required footer hint + LessonReadingEditor Reset to suggested
    const reading=set().find(i=>i.type==='simplified');
    mountReview([reading],{},{disabledAI:true,ask:null});
    await push(rowFor('simplified')+'[data-lesson-select]');
    expect(node('[data-offline-ai-hint]')).toBeTruthy();
    await push(rowFor('simplified')+'[data-batch-edit]');
    expect(node(rowFor('simplified')+'[data-batch-reset]')).toBeNull();
    await push(rowFor('simplified')+'[data-adjust-option="keepLength"]');
    expect(node(rowFor('simplified')+'[data-batch-reset]')).toBeTruthy();
    await push(rowFor('simplified')+'[data-batch-reset]');
    expect(node(rowFor('simplified')+'[data-batch-reset]')).toBeNull();
  });
  it('blocks diacritic-stripped Arabic and multi-answer quiz clue leaks, and excludes outline format changes from relinkPreview',async()=>{
    const dir={...directions(),data:{...directions().data,resourceOrder:[{resourceRef:'outline'},{resourceRef:'glossary'}]}};
    const out=set().find(i=>i.type==='outline'), gl=set().find(i=>i.type==='glossary');
    expect(api.relinkPreview(dir,[out,gl]).map(s=>s.id)).toEqual(['glossary']);

    const arQuiz={type:'quiz',id:'q-ar',unitId:'rivers',title:'AR Quiz',data:{questions:[
      {type:'short-answer',question:'ما العملية التي يصنع بها النبات غذاءه؟',expectedAnswer:'الْبِنَاءُ الضَّوْئِيُّ'}
    ]}};
    await expect(api.prepare(arQuiz,{clue:true,level:5},[0],{
      isCurrent:()=>true,
      ask:async()=>({items:[{index:0,question:'ما العملية التي يصنع بها النبات غذاءه؟',clue:'تذكر عملية البناء الضوئي في الأوراق.'}]})
    })).rejects.toMatchObject({code:'clue'});

    const multiQuiz={type:'quiz',id:'q-multi',unitId:'rivers',title:'Multi Quiz',data:{questions:[
      {type:'short-answer',question:'Name one input of photosynthesis.',expectedAnswer:'sunlight',correctAnswers:['sunlight','carbon dioxide']}
    ]}};
    await expect(api.prepare(multiQuiz,{clue:true,level:5},[0],{
      isCurrent:()=>true,
      ask:async()=>({items:[{index:0,question:'Name one input of photosynthesis.',clue:'Think about carbon dioxide entering the leaf.'}]})
    })).rejects.toMatchObject({code:'clue'});
  });
  it('normalizes Arabic-Indic numerals in numeric checks, recovers prose-wrapped JSON, and routes ES/AR direct edits',async()=>{
    const arFaq={type:'faq',id:'faq-ar-num',unitId:'rivers',title:'AR FAQ',data:[
      {question:'كم درجة الحرارة؟',answer:'تصل الحرارة إلى ٢٥ درجة في الصيف.'}
    ]};
    const okChanges=await api.prepare(arFaq,{level:3,questions:false},[0],{
      isCurrent:()=>true,
      ask:async()=>'Here is the JSON:\n{"items":[{"index":0,"answer":"تبلغ الحرارة 25 درجة صيفاً."}]}'
    });
    expect(okChanges).toHaveLength(1);
    await expect(api.prepare(arFaq,{level:3,questions:false},[0],{
      isCurrent:()=>true,
      ask:async()=>'{"items":[{"index":0,"answer":"تبلغ الحرارة 26 درجة صيفاً."}]}'
    })).rejects.toMatchObject({code:'facts'});

    const bot=window.AlloModules.AlloCommands;
    const quizMatch=await bot.routeUtterance(teacher('quiz'),'Simplifica este cuestionario',{preview:true,allowAi:false});
    expect(quizMatch).toMatchObject({commandId:'adjust_quiz',params:{reading:'simpler'}});
    const arQuizMatch=await bot.routeUtterance(teacher('quiz'),'بسّط هذا الاختبار',{preview:true,allowAi:false});
    expect(arQuizMatch).toMatchObject({commandId:'adjust_quiz',params:{reading:'simpler'}});
    const esDirMatch=await bot.routeUtterance(teacher('directions'),'Haz estas instrucciones paso a paso',{preview:true,allowAi:false});
    expect(esDirMatch).toMatchObject({commandId:'adjust_directions',params:{pace:'one step'}});
    const arDirMatch=await bot.routeUtterance(teacher('directions'),'اجعل هذه التعليمات خطوة بخطوة',{preview:true,allowAi:false});
    expect(arDirMatch).toMatchObject({commandId:'adjust_directions',params:{pace:'one step'}});
    expect(await bot.routeUtterance(teacher('faq'),'Haz estas preguntas frecuentes más breves',{preview:true,allowAi:false}))
      .toMatchObject({commandId:'adjust_faq',params:{depth:'brief'}});
    expect(await bot.routeUtterance(teacher('faq'),'اختصر هذه الأسئلة الشائعة',{preview:true,allowAi:false}))
      .toMatchObject({commandId:'adjust_faq',params:{depth:'brief'}});
    expect(await bot.routeUtterance(teacher('quiz'),'Agrega pistas y menos opciones a este cuestionario',{preview:true,allowAi:false}))
      .toMatchObject({commandId:'adjust_quiz',params:{choices:3,clue:'add'}});
    expect(await bot.routeUtterance(teacher('quiz'),'أضف تلميحات وخيارات أقل لهذا الاختبار',{preview:true,allowAi:false}))
      .toMatchObject({commandId:'adjust_quiz',params:{choices:3,clue:'add'}});
    expect(await bot.routeUtterance(teacher('note-taking'),'Ajusta estos apuntes guiados sin banco de palabras',{preview:true,allowAi:false}))
      .toMatchObject({commandId:'adjust_guided_notes',params:{bank:'hide'}});
    expect(await bot.routeUtterance(teacher('simplified'),'Adapta este texto adaptado con oraciones más cortas',{preview:true,allowAi:false}))
      .toMatchObject({commandId:'adjust_simplified',params:{sentences:'shorter'}});
    expect(await bot.routeUtterance(teacher('glossary'),'Agrega ejemplos y pronunciación a este glosario',{preview:true,allowAi:false}))
      .toMatchObject({commandId:'adjust_glossary',params:{examples:'add',pronunciation:'add'}});
    expect(await bot.routeUtterance(teacher('glossary'),'أضف أمثلة والنطق لهذا المسرد',{preview:true,allowAi:false}))
      .toMatchObject({commandId:'adjust_glossary',params:{examples:'add',pronunciation:'add'}});
    expect(await bot.routeUtterance(teacher('sentence-frames'),'Usa menos apoyo en estos apoyos para la escritura',{preview:true,allowAi:false}))
      .toMatchObject({commandId:'adjust_sentence_frames',params:{support:'starters'}});
    expect(await bot.routeUtterance(teacher('math'),'Agrega otro método a estas matemáticas',{preview:true,allowAi:false}))
      .toMatchObject({commandId:'adjust_math',params:{task:'another method'}});
    expect(await bot.routeUtterance(teacher('math'),'أضف طريقة أخرى لهذه الرياضيات',{preview:true,allowAi:false}))
      .toMatchObject({commandId:'adjust_math',params:{task:'another method'}});
    expect(await bot.routeUtterance(teacher('anchor-chart'),'Resalta el vocabulario de este cartel de referencia',{preview:true,allowAi:false}))
      .toMatchObject({commandId:'adjust_anchor_chart',params:{vocabulary:'highlight'}});
    expect(await bot.routeUtterance(teacher('anchor-chart'),'أبرز المصطلحات في هذه اللوحة المرجعية',{preview:true,allowAi:false}))
      .toMatchObject({commandId:'adjust_anchor_chart',params:{vocabulary:'highlight'}});
    expect(await bot.routeUtterance(teacher('concept-sort'),'Agrega pistas a esta clasificación de conceptos',{preview:true,allowAi:false}))
      .toMatchObject({commandId:'adjust_concept_sort',params:{hints:'show'}});
    expect(await bot.routeUtterance(teacher('concept-sort'),'أضف تلميحات لتصنيف المفاهيم هذا',{preview:true,allowAi:false}))
      .toMatchObject({commandId:'adjust_concept_sort',params:{hints:'show'}});
  });
  it('toggles Expand/Collapse all previews for multi-row batches and shows per-item Changed badges',async()=>{
    const sources=set().filter(i=>['directions','faq'].includes(i.type));
    mountReview(sources);
    expect(node('[data-lesson-toggle-previews]')).toBeNull();
    await push('[data-lesson-preview]');
    expect(node('[data-lesson-toggle-previews]')).toBeTruthy();
    expect(container.querySelectorAll('[data-adjust-review]')).toHaveLength(1);
    await push('[data-lesson-toggle-previews]');
    expect(container.querySelectorAll('[data-adjust-review]')).toHaveLength(2);
    expect(container.querySelectorAll('[data-adjust-item-diff]').length).toBeGreaterThan(0);
    await push('[data-lesson-toggle-previews]');
    expect(container.querySelectorAll('[data-adjust-review]')).toHaveLength(0);
    await push('[data-lesson-save]');
    expect(node('[data-lesson-saved]')).toBeTruthy();
  });
  it('catches Arabic diacritic-stripped sort clue leaks and duplicate examples, and accepts diacritized Arabic glossary syllables',async()=>{
    const arSort={type:'concept-sort',id:'sort-ar',unitId:'rivers',title:'تصنيف',data:{
      categories:[{id:'a',label:'المنتجات'},{id:'b',label:'المستهلكات'}],
      items:[{id:'c1',content:'البِنَاءُ',categoryId:'a'},{id:'c2',content:'الأرانب',categoryId:'b'}]
    }};
    await expect(api.prepare(arSort,{sortSupport:'supported',hints:true,describe:true,level:5},[0,1],{
      isCurrent:()=>true,
      ask:async()=>({items:[{index:0,description:'فكر في عملية البناء في النبات.'},{index:1,description:'كائنات تأكل غيرها.'}]})
    })).rejects.toMatchObject({code:'sortClue'});
    await expect(api.prepare(arSort,{sortSupport:'guided',sortExamples:true,level:5},[0,1],{
      isCurrent:()=>true,
      ask:async()=>({items:[{index:0,example:'البناء'},{index:1,example:'الغزلان'}]})
    })).rejects.toMatchObject({code:'duplicate'});

    const arGlossary={type:'glossary',id:'gl-ar',unitId:'rivers',title:'مسرد',data:[
      {term:'البناء',def:'عملية صنع الغذاء.'}
    ]};
    const glChanges=await api.prepare(arGlossary,{pronunciation:true,level:5},[0],{
      isCurrent:()=>true,
      ask:async()=>({items:[{index:0,phoneticSpelling:'al-bi-naa',syllables:['ال','بِ','ناء']}]})
    });
    expect(glChanges[0].after.syllables).toEqual(['ال','بِ','ناء']);
  });
  it('supports French AlloBot adjustment routing, French action verbs, and French definition leads',async()=>{
    const bot=window.AlloModules.AlloCommands;
    expect(await bot.routeUtterance(teacher(),'Suggère des ajustements pour cette leçon',{preview:true,allowAi:false}))
      .toMatchObject({commandId:'suggest_lesson_adjustments',params:{goal:'access'}});
    expect(await bot.routeUtterance(teacher('faq'),"S'il vous plaît, suggère des ajustements pour les consignes afin de favoriser l'autonomie",{preview:true,allowAi:false}))
      .toMatchObject({commandId:'suggest_lesson_adjustments',params:{goal:'independence',resources:'directions'}});
    const unsupported=await bot.routeUtterance(teacher('directions'),'Suggère des ajustements pour les cartes mémoire',{preview:true,allowAi:false});
    expect(unsupported?.commandId).not.toBe('suggest_resource_adjustments');
    expect(await bot.routeUtterance(teacher('quiz'),'Simplifie ce quiz et ajoute des indices',{preview:true,allowAi:false}))
      .toMatchObject({commandId:'adjust_quiz',params:{reading:'simpler',clue:'add'}});
    expect(await bot.routeUtterance(teacher('note-taking'),'Ajoute une banque de mots à ces notes guidées',{preview:true,allowAi:false}))
      .toMatchObject({commandId:'adjust_guided_notes',params:{bank:'show'}});
    expect(await bot.routeUtterance(teacher('anchor-chart'),'Surligne les termes dans cette affiche de référence',{preview:true,allowAi:false}))
      .toMatchObject({commandId:'adjust_anchor_chart',params:{vocabulary:'highlight'}});
    expect(await bot.routeUtterance(teacher('concept-sort'),'Ajoute des indices à ce tri de concepts',{preview:true,allowAi:false}))
      .toMatchObject({commandId:'adjust_concept_sort',params:{hints:'show'}});
    expect(await bot.routeUtterance(teacher('directions'),'Rends ces consignes étape par étape avec des points de contrôle',{preview:true,allowAi:false}))
      .toMatchObject({commandId:'adjust_directions',params:{pace:'one step',checkpoints:'show'}});

    const frDir={type:'directions',id:'dir-fr',unitId:'rivers',title:'Consignes',data:{
      body:'1. Lisez le texte attentivement.\n2. Soulignez les idées principales.'
    }};
    const dirChanges=await api.prepare(frDir,{directionMode:'guided',actions:true,checkpoints:true},[0,1],{isCurrent:()=>true});
    expect(dirChanges[0].after.text).toMatch(/^\*\*Lisez\*\*/);
    expect(dirChanges[1].after.text).toMatch(/^\*\*Soulignez\*\*/);

    const frOutline={type:'outline',id:'o-fr',unitId:'rivers',title:'Plan',data:{
      structureType:'Structured Outline',
      branches:[{title:'A',items:['La photosynthèse est le processus de fabrication de nourriture.']}]
    }};
    const noteChanges=await api.prepare(frOutline,{blanks:1,bank:true},[0],{isCurrent:()=>true,history:[frOutline]});
    expect(noteChanges[0].term).toBe('photosynthèse');
  });
  it('supports Wave 1 multilingual AlloBot adjustment routing, action verbs, and definition leads',async()=>{
    const bot=window.AlloModules.AlloCommands;
    const cases=[
      ['Sugira ajustes para esta aula','suggest_lesson_adjustments','access'],
      ['Schlage Anpassungen für diesen Unterricht vor','suggest_lesson_adjustments','access'],
      ['Suggerisci adattamenti per questa lezione','suggest_lesson_adjustments','access'],
      ['Zaproponuj dostosowania dla tej lekcji','suggest_lesson_adjustments','access'],
      ['Предложи изменения для этого урока','suggest_lesson_adjustments','access'],
      ['Запропонуй зміни для цього уроку','suggest_lesson_adjustments','access'],
      ['Đề xuất điều chỉnh cho bài học này','suggest_lesson_adjustments','access'],
      ['Magmungkahi ng mga pag-aayos para sa aralin na ito','suggest_lesson_adjustments','access'],
      ['Sijere ajisteman pou leson sa a','suggest_lesson_adjustments','access'],
      ['请建议如何调整这节课程','suggest_lesson_adjustments','access'],
      ['この授業の調整を提案してください','suggest_lesson_adjustments','access'],
      ['이 수업의 조정을 제안해 주세요','suggest_lesson_adjustments','access'],
    ];
    for(const [prompt,commandId,goal] of cases){
      const res=await bot.routeUtterance(teacher(),prompt,{preview:true,allowAi:false});
      expect(res,prompt).toMatchObject({commandId,params:{goal}});
    }
    expect((await bot.routeUtterance(teacher('directions'),'请建议如何调整闪卡',{preview:true,allowAi:false}))?.commandId).not.toBe('suggest_resource_adjustments');
    expect((await bot.routeUtterance(teacher('directions'),'Schlage Anpassungen für Lernkarten vor',{preview:true,allowAi:false}))?.commandId).not.toBe('suggest_resource_adjustments');

    const multiDir={type:'directions',id:'dir-w1',unitId:'rivers',title:'Directions',data:{
      body:'1. Leia o texto com atenção.\n2. Lies den Text.\n3. Прочитай текст.\n4. Đọc kỹ bài viết.'
    }};
    const dirChanges=await api.prepare(multiDir,{directionMode:'guided',actions:true,checkpoints:true},[0,1,2,3],{isCurrent:()=>true});
    expect(dirChanges[0].after.text).toMatch(/^\*\*Leia\*\*/);
    expect(dirChanges[1].after.text).toMatch(/^\*\*Lies\*\*/);
    expect(dirChanges[2].after.text).toMatch(/^\*\*Прочитай\*\*/);
    expect(dirChanges[3].after.text).toMatch(/^\*\*Đọc\*\*/);

    const multiOutline={type:'outline',id:'o-w1',unitId:'rivers',title:'Outline',data:{
      structureType:'Structured Outline',
      branches:[{title:'A',items:[
        'A fotossíntese é o processo de produzir energia.',
        'Die Fotosynthese ist ein wichtiger Prozess.',
        'Фотосинтез это процесс создания пищи.'
      ]}]
    }};
    const noteChanges=await api.prepare(multiOutline,{blanks:3,bank:true},[0,1,2],{isCurrent:()=>true,history:[multiOutline]});
    expect(noteChanges[0].term).toBe('fotossíntese');
    expect(noteChanges[1].term).toBe('Fotosynthese');
    expect(noteChanges[2].term).toBe('Фотосинтез');
  });
  it('supports Waves 2-4 AlloBot adjustment routing, action verbs, and definition leads across all remaining languages',async()=>{
    const bot=window.AlloModules.AlloCommands;
    const prompts=[
      // Wave 2
      'इस पाठ के लिए समायोजन सुझाएँ','اس سبق کے لیے تبدیلیاں تجویز کریں','এই পাঠের জন্য সমন্বয়ের পরামর্শ দিন',
      'ਇਸ ਪਾਠ ਲਈ ਸਮਾਯੋਜਨ ਸੁਝਾਓ','આ પાઠ માટે ગોઠવણો સૂચવો','या धड्यासाठी समायोजने सुचवा',
      'இந்தப் பாடத்திற்கு மாற்றங்களைப் பரிந்துரைக்கவும்','ఈ పాఠానికి మార్పులను సూచించండి','ಈ ಪಾಠಕ್ಕೆ ಹೊಂದಾಣಿಕೆಗಳನ್ನು సూಚಿಸಿ'.replace('సూಚಿಸಿ','ಸೂಚಿಸಿ'),
      'ഈ പാഠത്തിനായി മാറ്റങ്ങൾ നിർദ്ദേശിക്കുക','यो पाठका लागि समायोजनहरू सुझाउनुहोस्','تغییرات پیشنهاد دهید برای این درس',
      'د دې لوست لپاره سمونې وړاندیز کړئ','הצע התאמות לשיעור הזה','แนะนำการปรับสำหรับบทเรียนนี้',
      // Wave 3
      'Stel aanpassingen voor deze les voor','Πρότεινε προσαρμογές για αυτό το μάθημα','Sugerează ajustări pentru această lecție',
      'Bu ders için düzenleme öner','Sarankan penyesuaian untuk pelajaran ini','ណែនាំការកែសម្រួលសម្រាប់មេរៀននេះ',
      'ແນະນຳການປັບປ່ຽນສຳລັບບົດຮຽນນີ້','ဤသင်ခန်းစာအတွက် ပြင်ဆင်မှုများ အကြံပြုပါ','Tawm tswv yim kho zaj lus no',
      'ဟ့ၣ်ကူၣ်တၢ်ဘှီဘၣ် လၢတၢ်မၤလိအံၤ','Kōm̧m̧an elōñ kōm̧m̧an katak','Accommodationes suggere lectio','Sugestu alĝustigojn por ĉi tiu leciono',
      // Wave 4
      'Soo jeedi isbeddelo casharkan','Pendekeza marekebisho kwa somo hili','ለዚህ ትምህርት ማስተካከያዎችን ይጠቁሙ',
      'ነዚ ትምህርቲ ምትዕርራያት ሓብር','Ba da shawarar gyara don wannan darasi','Tụọ aro mgbanwe maka nkuzi a',
      'Dábàá àtúnṣe fún ẹ̀kọ́ yìí','Saba impinduka kuri iri somo','Saba amahinduka kuri iki cigwa',
      'Pesa makanisi ya kobongisa liteya oyo','Mi tam me yubo pwony man','So jeedi wax ka bedel bayaar',
      'Cawnpiaknak hrang remhnak ruahnak pe','Cawnnak caah remhnak ruahnak cheu'
    ];
    for(const prompt of prompts){
      const res=await bot.routeUtterance(teacher(),prompt,{preview:true,allowAi:false});
      expect(res,prompt).toMatchObject({commandId:'suggest_lesson_adjustments',params:{goal:'access'}});
    }
    const dir={type:'directions',id:'dir-w24',unitId:'rivers',title:'Directions',data:{
      body:'1. पढ़ें पाठ.\n2. Lees de tekst.\n3. Akhri qoraalka.\n4. Soma somo.'
    }};
    const dc=await api.prepare(dir,{directionMode:'guided',actions:true,checkpoints:true},[0,1,2,3],{isCurrent:()=>true});
    expect(dc[0].after.text).toMatch(/^\*\*पढ़ें\*\*/);
    expect(dc[1].after.text).toMatch(/^\*\*Lees\*\*/);
    expect(dc[2].after.text).toMatch(/^\*\*Akhri\*\*/);
    expect(dc[3].after.text).toMatch(/^\*\*Soma\*\*/);
    const out={type:'outline',id:'o-w24',unitId:'rivers',title:'Outline',data:{
      structureType:'Structured Outline',
      branches:[{title:'A',items:['Photosynthesis adalah proses membuat makanan.','Fotosintesi waa habka dhirta.']}]
    }};
    const nc=await api.prepare(out,{blanks:2,bank:true},[0,1],{isCurrent:()=>true,history:[out]});
    expect(nc[0].term).toBe('Photosynthesis');
    expect(nc[1].term).toBe('Fotosintesi');
  });
  it('routes Wave 1 multilingual direct single-resource edit commands cleanly',async()=>{
    const bot=window.AlloModules.AlloCommands;
    expect(await bot.routeUtterance(teacher('quiz'),'Simplifique este questionário e adicione dicas',{preview:true,allowAi:false}))
      .toMatchObject({commandId:'adjust_quiz',params:{reading:'simpler',clue:'add'}});
    expect(await bot.routeUtterance(teacher('quiz'),'Vereinfache dieses Quiz und ergänze Hinweise',{preview:true,allowAi:false}))
      .toMatchObject({commandId:'adjust_quiz',params:{reading:'simpler',clue:'add'}});
    expect(await bot.routeUtterance(teacher('quiz'),'Упрости этот тест и добавь подсказки',{preview:true,allowAi:false}))
      .toMatchObject({commandId:'adjust_quiz',params:{reading:'simpler',clue:'add'}});
    expect(await bot.routeUtterance(teacher('quiz'),'简化这个测验并添加提示',{preview:true,allowAi:false}))
      .toMatchObject({commandId:'adjust_quiz',params:{reading:'simpler',clue:'add'}});
    expect(await bot.routeUtterance(teacher('faq'),'Aggiungi esempi a queste domande frequenti',{preview:true,allowAi:false}))
      .toMatchObject({commandId:'adjust_faq',params:{examples:'add'}});
    expect(await bot.routeUtterance(teacher('directions'),'Rends ces consignes étape par étape',{preview:true,allowAi:false}))
      .toMatchObject({commandId:'adjust_directions',params:{pace:'one step'}});
    expect(await bot.routeUtterance(teacher('anchor-chart'),'Destaque os termos neste cartaz de referência',{preview:true,allowAi:false}))
      .toMatchObject({commandId:'adjust_anchor_chart',params:{vocabulary:'highlight'}});
    expect(await bot.routeUtterance(teacher('concept-sort'),'Dodaj podpowiedzi do tego sortowania pojęć',{preview:true,allowAi:false}))
      .toMatchObject({commandId:'adjust_concept_sort',params:{hints:'show'}});
    expect(await bot.routeUtterance(teacher('glossary'),'Thêm ví dụ và phát âm cho bảng thuật ngữ này',{preview:true,allowAi:false}))
      .toMatchObject({commandId:'adjust_glossary',params:{examples:'add',pronunciation:'add'}});
  });
  it('avoids ASCII word boundaries next to non-ASCII chars, detects non-access Wave 1 goals, and normalizes South/SE Asian digits',async()=>{
    const fs=require('node:fs');
    const lines=fs.readFileSync('allo_commands_source.jsx','utf8').split('\n');
    const start=lines.findIndex(l=>l.startsWith('const _suggestTypes ='));
    const end=lines.findIndex((l,i)=>i>start&&l.startsWith('function _statedResourceOptions'));
    const bad=lines.slice(start,end).filter(l=>/(?:[^\x00-\x7F])\\b|\\b(?:[^\x00-\x7F])/.test(l));
    expect(bad).toEqual([]);

    const bot=window.AlloModules.AlloCommands;
    expect(await bot.routeUtterance(teacher(),'Sugira ajustes para esta aula com autonomia',{preview:true,allowAi:false}))
      .toMatchObject({commandId:'suggest_lesson_adjustments',params:{goal:'independence'}});
    expect(await bot.routeUtterance(teacher(),'Schlage Anpassungen für diesen Unterricht anspruchsvoller vor',{preview:true,allowAi:false}))
      .toMatchObject({commandId:'suggest_lesson_adjustments',params:{goal:'extend'}});
    expect(await bot.routeUtterance(teacher(),'Предложи изменения для этого урока больше поддержки',{preview:true,allowAi:false}))
      .toMatchObject({commandId:'suggest_lesson_adjustments',params:{goal:'guide'}});

    const hiFaq={type:'faq',id:'faq-hi',unitId:'rivers',title:'FAQ',data:[{question:'कितने दिन?',answer:'१२ दिन লাগते हैं।'}]};
    const ok=await api.prepare(hiFaq,{level:3,questions:false},[0],{
      isCurrent:()=>true,
      ask:async()=>({items:[{index:0,answer:'12 दिन लगते हैं।'}]})
    });
    expect(ok).toHaveLength(1);
    const thFaq={type:'faq',id:'faq-th',unitId:'rivers',title:'FAQ',data:[{question:'กี่วัน?',answer:'ใช้เวลา ๒๕ วัน'}]};
    await expect(api.prepare(thFaq,{level:3,questions:false},[0],{
      isCurrent:()=>true,
      ask:async()=>({items:[{index:0,answer:'ใช้เวลา 26 วัน'}]})
    })).rejects.toMatchObject({code:'facts'});
    const bnFaq={type:'faq',id:'faq-bn',unitId:'rivers',title:'FAQ',data:[{question:'কত দিন?',answer:'সময় লাগে ১৫ দিন।'}]};
    expect(await api.prepare(bnFaq,{level:3,questions:false},[0],{
      isCurrent:()=>true,
      ask:async()=>({items:[{index:0,answer:'সময় লাগে 15 দিন।'}]})
    })).toHaveLength(1);
  });
  it('prevents English false-positive collisions from multilingual plan/test/support/to tokens',async()=>{
    const bot=window.AlloModules.AlloCommands;
    for(const prompt of ['help me plan a lesson','create a lesson plan about rivers','suggest a study plan','test this feature','help me support this reading']){
      const res=await bot.routeUtterance(teacher('directions'),prompt,{preview:true,allowAi:false});
      expect(res?.commandId,prompt).not.toBe('suggest_lesson_adjustments');
      expect(res?.commandId,prompt).not.toBe('suggest_resource_adjustments');
    }
    const outline={type:'outline',id:'o-en-to',unitId:'rivers',title:'Water',data:{
      structureType:'Structured Outline',
      branches:[{title:'A',items:['Ways to conserve evaporation.']}]
    }};
    const nc=await api.prepare(outline,{blanks:1,bank:true},[0],{isCurrent:()=>true,history:[outline]});
    expect(nc[0].term).not.toBe('Ways');
    expect(nc[0].term).toBe('evaporation');
    const chemDir={type:'directions',id:'dir-chem',unitId:'rivers',title:'Chem',data:{
      body:'1. Li is a chemical element.\n2. Ka is the acid constant.\n3. Je suis content.\n4. Li tèks la.'
    }};
    const cc=await api.prepare(chemDir,{directionMode:'guided',actions:true,checkpoints:true},[0,1,2,3],{isCurrent:()=>true});
    expect(cc[0].after.text).toBe('Li is a chemical element.');
    expect(cc[1].after.text).toBe('Ka is the acid constant.');
    expect(cc[2].after.text).toBe('Je suis content.');
    expect(cc[3].after.text).toMatch(/^\*\*Li\*\*/);
  });
});
