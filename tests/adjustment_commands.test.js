import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { loadAlloModule } from './setup.js';

const require = createRequire(import.meta.url);
const React = require(resolve('desktop/web-app/node_modules/react'));
const { createRoot } = require(resolve('desktop/web-app/node_modules/react-dom/client'));
const { act } = React;

let api, root, container, pipeline;
beforeAll(() => {
  global.React = window.React = React;
  global.IS_REACT_ACT_ENVIRONMENT = true;
  for (const file of ['view_resource_context','doc_pipeline','allo_commands','allo_command_context','instructional_context','text_pipeline_helpers','generate_dispatcher','host_handlers','generation_helpers']) loadAlloModule(file + '_module.js');
  commands = window.AlloModules.AlloCommands;
  pipeline = window.AlloModules.TextPipelineHelpers;
  api = window.AlloModules.ResourceContext.adjustments;
});
afterEach(() => {
  if (root) act(() => root.unmount());
  container?.remove();
  root = container = null;
  vi.unstubAllGlobals();
});
let commands;

const teacher = (overrides = {}) => ({
  typedAdjustments: true, commandAudience: 'teacher', isTeacherMode: true, hasSourceOrAnalysis: true, contentLoaded: true,
  adjustmentType: 'anchor-chart', openResourceAdjustments: vi.fn(() => true),
  generateAnchorChart: vi.fn(), generateConceptSort: vi.fn(), setGradeLevel: vi.fn(), ...overrides
});
const askCommand = (ctx, request) => commands.routeUtterance(ctx, request, { preview: true, allowAi: false });
const teacherDeps = (source, extras = {}) => ({
  __live: {}, _alloVoiceInputAvailable: () => false, _alloIsStudentSafeResource: () => true, _alloStudentSafeResources: () => [], _contextualSuggestionRef: {},
  _alloCmdCtxRef: { current: null }, history: [source], inputText: 'A river moves water.', generatedContent: source, activeView: source.type,
  isTeacherMode: true, isStudentLinkMode: false, isIndependentMode: false, isParentMode: false, activeSessionCode: null,
  isProcessing: false, gradeLevel: '7th Grade', targetStandards: [], hasSourceOrAnalysis: true,
  handleGenerate: vi.fn(), setGradeLevel: vi.fn(), setShowUDLGuide: vi.fn(), t: key => key,
  ...extras
});
describe('Teacher-requested settings in AlloBot', () => {
  it.each([
    ['directions', 'Adjust these directions to one step at a time with checkpoints', { pace:'one step', checkpoints:'show' }],
    ['directions', 'Break the directions into short groups and add sentence starters', { pace:'short groups', starters:'add' }],
    ['directions', 'Simplify these directions for grade 3 and highlight action words', { reading: '3rd Grade', actions:'show' }],
    ['faq', 'Make this FAQ shorter and add everyday examples', { depth:'brief', examples:'add' }],
    ['faq', 'Expand this FAQ with follow-up questions and misconceptions', { depth:'detailed', followUp:'add', misconceptions:'add' }],
    ['quiz', 'Simplify the wording without reducing the thinking skills', { reading:'simpler', thinking:'keep' }],
    ['quiz', 'Give this quiz three answer choices and a hint', { choices:3, clue:'add' }],
    ['glossary', 'Add familiar examples and easier definitions', { reading:'simpler', examples:'add' }],
    ['glossary', 'Adjust this glossary for 4th graders with pronunciation', { reading:'4th Grade', pronunciation:'add' }],
    ['sentence-frames', 'Give students less support so they write more independently', { support:'starters' }],
    ['sentence-frames', 'Use full sentence frames', { support:'full frames' }],
    ['math', 'Keep the calculations the same but simplify the word problems', { reading:'simpler' }],
    ['math', 'Adjust math practice with a starting cue and a second method', { task:'another method', guidance:'starting cue' }],
    ['outline', 'Fill in half the blanks and provide a word bank', { amount:'half', bank:'show' }],
    ['note-taking', 'Make these guided notes with 3 blanks and no word bank', { blanks:3, bank:'hide' }],
    ['analysis', 'Create a fourth-grade reading version while preserving the scientific vocabulary', { reading:'4th Grade', vocabulary:'preserve' }],
    ['analysis', 'Use shorter sentences for this source text', { sentences:'shorter' }],
    ['simplified', 'Make this slightly more challenging but keep the current length', { reading:'slightly harder', length:'keep' }]
  ])('%s opens its own panel for “%s”', async (type, text, params) => {
    const ctx = teacher({ adjustmentType: type });
    const match = await askCommand(ctx, text);
    const id = 'adjust_' + (['note-taking','outline'].includes(type) ? 'guided_notes' : type.replace('-', '_'));
    expect(match).toMatchObject({ commandId:id, preview:true });
    expect(match.params).toEqual(params);
    expect(commands.getCommandSuggestions(ctx, text, match).map(c => c.commandId)).toEqual([id]);
    expect(ctx.openResourceAdjustments).not.toHaveBeenCalled();
    expect(commands.getCommandContract(id)).toMatchObject({ terminal:true, demoSafe:false, interaction:'interactive' });
    await commands.executeCommand(ctx,id,{...params, answerKey:'not a field', autoSave:true, unitId:'other', isTeacherMode:false });
    expect(ctx.openResourceAdjustments).toHaveBeenCalledWith(type,params);
    expect(ctx.setGradeLevel).not.toHaveBeenCalled();
  });
  it.each(['student','parent','independent'])('keeps the extended editor out of %s commands', async commandAudience => {
    const ctx = teacher({ commandAudience, isTeacherMode: commandAudience !== 'student', adjustmentType:'quiz' });
    expect(commands.buildAlloCommands(ctx).some(c => c.id.startsWith('adjust_'))).toBe(false);
    expect(await askCommand(ctx,'Adjust this quiz to three choices')).toBeNull();
    expect(ctx.openResourceAdjustments).not.toHaveBeenCalled();
  });
  it('does not redirect a mismatched editing request to another tool', async () => {
    const ctx = teacher({ adjustmentType:'faq',generateQuiz:vi.fn(),callGemini:vi.fn() });
    const prompt = 'Adjust my quiz to two choices';
    expect(await askCommand(ctx,prompt)).toBeNull();
    expect(commands.getCommandSuggestions(ctx,prompt,null)).toEqual([]);
    expect(await commands.planUtterance(ctx,prompt)).toBeNull();
    expect(ctx.generateQuiz).not.toHaveBeenCalled();
    expect(ctx.callGemini).not.toHaveBeenCalled();
  });
  it.each([
    ['quiz', 'Create a quiz from this text with two choices', { choices:2 }],
    ['note-taking', 'Create guided notes', { amount:'every point' }],
    ['quiz', 'Create a quiz with 3 answer choices and no hints', { choices:3 }],
    ['glossary', 'Make a glossary for grade 5 with examples', { grade:'5th Grade', examples:'add' }],
    ['faq', 'Make a FAQ with quick answers and evidence', { depth:'quick answer', evidence:'show' }],
    ['math', 'Generate math practice with step by step guidance', { guidance:'step by step' }],
    ['note-taking', 'Create guided notes with 4 blanks and a word bank', { blanks:4,bank:'show' }],
    ['sentence-frames', 'Create writing supports with full frames', { support:'full frames' }],
    ['simplified', 'Generate adapted text for grade 3 with shorter sentences', { grade:'3rd Grade', sentences:'shorter' }]
  ])('confirms one generation only for %s',async(type,text,params)=>{
    const deps = teacherDeps({type:'analysis', id:'a'}, { ensureResourceAdjustments: vi.fn() });
    const ctx = window.AlloModules.AlloCommandContext(deps);
    const match = await askCommand(ctx,text);
    const id = 'generate_' + type.replace('-', '_');
    expect(match).toMatchObject({ commandId:id, preview:true });
    expect(match.params).toEqual(params);
    expect(deps.handleGenerate).not.toHaveBeenCalled();
    await commands.executeCommand(ctx,id,{...params,answerKey:'not a choice',isTeacherMode:false, instructions:'secret'},{awaitCompletion:true});
    const { grade, ...profile } = params;
    const req = deps.handleGenerate.mock.calls[0];
    expect(req[0]).toBe(type);
    expect(req[4]).toMatchObject({resourcePreferences:profile, ...(grade ? {grade} : {})});
    expect(req[4].resourcePreferences).toEqual(profile);
    if (type === 'note-taking') expect(req[4].templateType).toBe('guided-notes');
    await commands.executeCommand(ctx,id,{},{awaitCompletion:true});
    expect(deps.handleGenerate.mock.calls[1][4]).toEqual({rethrowErrors:true});
    expect(deps.setGradeLevel).not.toHaveBeenCalled();
  });
  it('filters unknown profile options even for direct agent calls',async()=>{
    const deps = teacherDeps({type:'analysis',id:'a'});
    const ctx = window.AlloModules.AlloCommandContext(deps);
    await ctx.generateSimplified({length:'keep',secret:'private',setGradeLevel:true});
    expect(deps.handleGenerate.mock.calls[0][4]).toEqual({rethrowErrors:true,resourcePreferences:{length:'keep'},leveledTextLength:'Same as Source'});
    await expect(ctx.generateQuiz({choices:99})).rejects.toThrow();
    expect(deps.handleGenerate).toHaveBeenCalledTimes(1);
  });
  it('ignores protected reading records even if only the saved version carries a restriction',()=>{
    const source={id:'saved',type:'analysis',data:{originalText:'The river slows.'}};
    const adjustmentRef={current:null},apply=vi.fn();
    const live={history:[source],generatedContent:source,isTeacherMode:true};
    const Offer=window.AlloModules.ResourceContext.ReadingAdjustmentOffer;
    container=document.body.appendChild(document.createElement('div'));
    root=createRoot(container);
    const render=()=>act(()=>root.render(React.createElement(Offer,{resource:live.generatedContent,adjustmentRef,getCurrent:()=>live,apply})));
    render();
    expect(adjustmentRef.current).toBeTruthy();
    for(const restricted of [{isSubmission:true},{config:{studentId:'s'}},{answerWithheld:true},{data:{...source.data,answerKeysWithheld:true}}]) {
      live.history=[{...source,...restricted}];
      expect(adjustmentRef.current.open({reading:'simpler'})).toBe(false);
      render();
      expect(adjustmentRef.current).toBeNull();
      expect(container.querySelector('[data-reading-suggestions]')).toBeNull();
      live.history=[source]; render();
    }
    expect(apply).not.toHaveBeenCalled();
  });
  it('only offers a reading change for the exact active passage and waits for confirmation',async()=>{
    const source = {type:'analysis', id:'a', data:{originalText:'Water flows through a river.'}};
    const adjustmentRef = { current:null }, apply=vi.fn();
    const live={history:[source],generatedContent:source,isTeacherMode:true};
    const Offer=window.AlloModules.ResourceContext.ReadingAdjustmentOffer;
    container=document.createElement('div');
    document.body.appendChild(container);
    root=createRoot(container);
    act(()=>root.render(React.createElement(Offer,{resource:source,adjustmentRef,getCurrent:()=>live,apply})));
    const deps=teacherDeps(source,{_resourceAdjustmentRef:adjustmentRef});
    const ctx=window.AlloModules.AlloCommandContext(deps);
    await act(async()=>{await commands.executeCommand(ctx,'adjust_analysis',{reading:'3rd Grade',vocabulary:'preserve'});});
    expect(container.textContent).toContain('3rd Grade');
    expect(apply).not.toHaveBeenCalled();
    act(()=>container.querySelector('[data-adjust-use]').click());
    expect(apply).toHaveBeenCalledWith({grade:'3rd Grade',level:5,keepVocabulary:true});
    live.generatedContent={...source,id:'b'};
    expect(ctx.openResourceAdjustments('analysis',{reading:'simpler'})).toBe(false);
    expect(deps.handleGenerate).not.toHaveBeenCalled();
    expect(deps.setGradeLevel).not.toHaveBeenCalled();
  });
});

const passage = 'As the river slows, the sand it carries settles on the riverbed and gradually forms a sandbar.';
const rewrite = 'The river slows down. Sand settles on the riverbed. Over time, the sand forms a sandbar.';
const analysis = () => ({
  id: 'report', _artifactInstanceId: 'artifact-source-abc123', _learnerResponseId: 'unrelated-response',
  type: 'analysis', unitId: 'rivers', title: 'Rivers', config: { grade: '8th Grade', language: 'English' },
  instructionalText: { role: 'primary', form: 'original', designationSource: 'educator' },
  data: { originalText: passage, sourceLanguage: 'English', reportLanguage: 'English',
    sourceTranslations: { Spanish: 'La arena se asienta en el río.' }, analysisTargets: { grade: '6th Grade' },
    grammar: [], concepts: ['Sandbar'], accuracy: { verifiedFacts: [], discrepancies: [] }, readingLevel: { range: '6th Grade' } }
});
function adaptFixture(source = analysis()) {
  const live = { isTeacherMode: true, generatedContent: source, inputText: 'An unrelated draft.', history: [source] };
  const deps = {
    ...live, getCurrent: () => live, setHistory: vi.fn(update => { live.history = update(live.history); }),
    setGeneratedContent: vi.fn(), setInputText: vi.fn(), setGradeLevel: vi.fn(), setIsProcessing: vi.fn(),
    setWordSoundsCustomTerms: vi.fn(), setComplexityLevel: vi.fn(), saveOriginalOnAdjust: false,
    gradeLevel: '1st Grade', leveledTextLanguage: 'French', translationMode: 'auto',
    t: key => key, callGemini: vi.fn(async () => rewrite), warnLog: vi.fn(), addToast: vi.fn(),
    calculateReadability: vi.fn(() => ({ score: 3.8 })), generateBilingualText: pipeline.generateBilingualText,
    extractSourceTextForProcessing: pipeline.extractSourceTextForProcessing
  };
  const run = settings => window.AlloModules.GenerationHelpers.previewAnalysisAdaptation({ level: 4, label: 'Slightly simpler', isCurrent: () => true, ...settings }, deps);
  return { live, deps, run };
}
describe('Reading adjustment comparison', () => {
  it('appends fixed preferences without modifying terms or the original analysis',async()=>{
    const { live, deps, run }=adaptFixture();
    const original = JSON.stringify(live.history);
    const result=await run({level:5,keepVocabulary:true,keepLength:true,keepTerms:'sandbar',instructions:'Keep the cause and effect clear.'});
    expect(result).toMatchObject({status:'preview', data:rewrite});
    const prompt=deps.callGemini.mock.calls[0][0];
    expect(prompt).toContain('subject-specific terms');
    expect(prompt).toContain('same word count');
    expect(prompt).toContain('Keep the cause and effect clear.');
    expect(JSON.stringify(live.history)).toBe(original);
    expect(result.save()).toBe(true);
    expect(JSON.stringify([live.history[0]])).toBe(original);
    expect(live.history[1].config.readingAdjustment).toMatchObject({keepTerms:['sandbar'],keepVocabulary:true,keepLength:true});
  });
  it('ties the requested grade, vocabulary and length to exactly one preview',async()=>{
    const src={...analysis(),type:'simplified',instructionalText:{role:'supplemental',form:'adapted'},data:passage};
    const {deps,live}=adaptFixture(src);
    const opts={targetGrade:'4th Grade',keepVocabulary:true,keepLength:true};
    const run=plan=>window.AlloModules.GenerationHelpers.handleComplexityAdjustment({...deps,complexityLevel:5,
      resolveTranslationPolicy:()=>({enabled:false,target:'',mode:'off'}),adaptationPlan:{...plan,isCurrent:()=>true}});
    const result=await run({preview:true,options:opts});
    expect(deps.callGemini.mock.calls[0][0]).toContain('Rewrite for 4th Grade students');
    expect(result).toMatchObject({status:'preview',config:{grade:'4th Grade'},data:rewrite});
    for(const change of [{targetGrade:'8th Grade'},{keepLength:false},{keepVocabulary:false}])
      expect(await run({apply:result,options:{...opts,...change}})).toMatchObject({status:'stale'});
    expect(deps.setHistory).not.toHaveBeenCalled();
    expect(deps.setGradeLevel).not.toHaveBeenCalled();
    expect(live.history[0].data).toBe(passage);
    const commit=vi.fn(()=>true);
    await run({apply:result,options:opts,commit});
    expect(commit.mock.calls[0][0].item).toMatchObject({targetGradeLevel:'4th Grade',config:{grade:'4th Grade'},instructionalText:{complexity:{requestedGrade:'4th Grade'}}});
  });
});


describe('One-time reading and generation preferences', () => {
  it.each(['analysis','simplified'])('previews %s from the lesson without taking over the open resource', async type => {
    const source = type === 'analysis' ? analysis() :
      {...analysis(), type, data:passage, instructionalText:{role:'supplemental',form:'adapted',primaryArtifactId:'reading'}};
    const {live,deps} = adaptFixture(source);
    const other = {id:'guide',type:'directions',data:{body:'Read the text.'}};
    live.history.push(other);
    live.generatedContent = other;
    const original = JSON.stringify(live);
    const preview = await window.AlloModules.GenerationHelpers.previewLessonReading({
      grade:'4th Grade', keepVocabulary:true, keepTerms:'sandbar', isCurrent:()=>true
    }, deps);
    expect(preview.status).toBe('preview');
    expect(preview.save).toBeUndefined();
    expect(preview.draft).toMatchObject({type:'simplified', data:rewrite, unitId:'rivers',
      inputArtifactId:source.id,config:{adjustmentSourceId:source.id, grade:'4th Grade'},
      instructionalText:{role:'supplemental',form:'adapted'}});
    expect(preview.draft.id).not.toBe(source.id);
    expect(preview.draft._artifactInstanceId).toBeUndefined();
    expect(preview.draft._learnerResponseId).toBeUndefined();
    expect(JSON.stringify(live)).toBe(original);
    expect(deps.setHistory).not.toHaveBeenCalled();
    expect(deps.setGradeLevel).not.toHaveBeenCalled();
    expect(deps.setInputText).not.toHaveBeenCalled();
    expect(deps.setGeneratedContent).not.toHaveBeenCalled();
    expect(deps.setWordSoundsCustomTerms).not.toHaveBeenCalled();
  });
  it('does not use a late reading reply in a live session or after switching workspaces',async()=>{
    const {live,deps} = adaptFixture();
    let current = true;
    const run=()=>window.AlloModules.GenerationHelpers.previewLessonReading({
      level:3, isCurrent:()=>current
    },deps);
    live.revisionContext={activeSession:true};
    expect(await run()).toEqual({status:'stale'});
    live.revisionContext={isParentMode:true};
    expect(await run()).toEqual({status:'stale'});
    expect(deps.callGemini).not.toHaveBeenCalled();
    live.revisionContext={};
    deps.callGemini.mockImplementation(async()=>{current=false;return rewrite;});
    expect(await run()).toEqual({status:'stale'});
    expect(deps.setHistory).not.toHaveBeenCalled();
  });
  it('keeps the original on an accepted reading proposal even with a manual overwrite default',async()=>{
    const source={...analysis(),type:'simplified',instructionalText:{role:'supplemental',form:'adapted'},data:passage};
    const {deps}=adaptFixture(source);
    const run=plan=>window.AlloModules.GenerationHelpers.handleComplexityAdjustment({...deps,complexityLevel:4,
      resolveTranslationPolicy:()=>({enabled:false,target:'',mode:'off'}),adaptationPlan:{options:{},...plan,isCurrent:()=>true}});
    const preview=await run({preview:true,copyLevel:4});
    expect(preview.status).toBe('preview');
    const commit=vi.fn(()=>true);
    expect(await run({apply:preview,commit})).toMatchObject({status:'stale'});
    expect(commit).not.toHaveBeenCalled();
    await run({apply:preview,commit,copyLevel:4});
    expect(commit).toHaveBeenCalledWith(expect.objectContaining({keepOriginal:true,baseId:source.id}));
    expect(commit.mock.calls[0][0].item.id).not.toBe(source.id);
    expect(deps.saveOriginalOnAdjust).toBe(false);
  });
  it('rechecks the workspace after a delayed generation helper load',async()=>{
    const deps = teacherDeps({type:'analysis',id:'a'}, {ensureResourceAdjustments:vi.fn(async()=>{
      window.AlloModules.AlloCommandContext({...deps,inputText:'Different project.'});
    })});
    const ctx = window.AlloModules.AlloCommandContext(deps);
    await expect(ctx.generateQuiz({choices:3})).rejects.toThrow();
    expect(deps.handleGenerate).not.toHaveBeenCalled();
  });
});

describe('Generated resources use the confirmed preferences', () => {
  function fixture(type, response, extra = {}) {
    const made = [], api = window.AlloModules.GenDispatcher;
    const noop = () => {};
    const deps = new Proxy({
      gradeLevel: '8th Grade', history: [], inputText: 'Water moves through rivers and lakes. Rivers carry sediment.',
      activeUnitId: 'water', selectedReadingSourceId: '', differentiationRange: 'None', leveledTextLanguage: 'English',
      quizMcqCount:1,quizReflectionCount:0, quizCustomInstructions:'Keep the river context.',faqCustomInstructions:'Keep the river context.', faqCount:3, includeExampleSentence:false,selectedLanguages: [], studentInterests: [], guidedMode: false, guidedStep: 0, standardsInput: '',
      targetStandards: [], standardsPromptString: '', sourceTopic: '', currentUiLanguage: 'English', generatedContent: null,
      audioRef: { current: null }, alloBotRef: { current: null }, GUIDED_STEPS: [], checkAccuracyWithSearch: false,
      callGemini: vi.fn(async () => JSON.stringify(response)), callImagen: vi.fn(async () => ''), addToast: vi.fn(),
      setGeneratedContent: vi.fn(item => { if (item?.type === type) made.push(item); }),
      extractSourceTextForProcessing: text => ({ text, englishBlock: '', isBilingual: false }),
      cleanJson: String, getGroupDifferentiationContext: () => '', getDefaultTitle: kind => kind,
      t: key => key, resolveTranslationPolicy: () => ({ enabled: false, target: 'English' }),
      universalImageStyle: '', conceptSortImageStyle: '', glossaryImageStyle: '', imageGenerationStyle: '',
      glossaryTier2Count: 1, glossaryTier3Count: 0, textFormat: 'Standard Text', leveledTextLength: 'Same as Source',
      keepCitations: false, conceptImageMode: 'auto', conceptItemCount: '', selectedConcepts: [],
      conceptSortCustomInstructions: 'Include local geography.', anchorChartCustomInstructions: 'Focus on river speed.',
      anchorChartType: 'reference', chunkText: text => [text], countWords: text => text.trim().split(/\s+/).length,
      warnLog: noop, debugLog: noop, ...extra
    }, { get: (target, key) => (key in target ? target[key] : noop) });
    const run = options => api.handleGenerate(type, null, false, null, { rethrowErrors: true, ...options }, true, deps);
    return { deps, run, made };
  }
  it('opens the first answer sentence while keeping the full FAQ and the teacher’s instructions',async()=>{
    const answers=['Water moves. It flows downhill.','The river is moving. It carries sand.','It moves sand. It can also move stones.'].map((answer,i)=>({question:'Question '+i+'?',answer}));
    const {deps,run,made}=fixture('faq',answers);
    await run({resourcePreferences:{depth:'quick answer',examples:'add',evidence:'show'}});
    const prompt=deps.callGemini.mock.calls[0][0];
    expect(prompt).toContain('concrete everyday example');
    expect(made.at(-1).data[0]).toMatchObject({...answers[0],answerLead:1,openEvidence:true});
    expect(deps.gradeLevel).toBe('8th Grade');
    await run({});
    expect(deps.callGemini.mock.calls.at(-1)[0]).not.toContain('concrete everyday example');
    expect(made.at(-1).data[0]).not.toHaveProperty('answerLead');
  });
  it('uses guided notes and preserves the key for each new blank',async()=>{
    const blanks=['sand','sediment','trees','rocks'].map(answer=>({before:'Water can carry ',answer,after:'.'}));
    const {run,made}=fixture('note-taking',{title:'Moving water',blanks},{noteTakingTemplateType:'cornell-notes'});
    await run({templateType:'guided-notes',resourcePreferences:{bank:'show',amount:'half'}});
    const data=made.at(-1).data;
    expect(data).toMatchObject({templateType:'guided-notes',showWordBank:true});
    expect(data.blanks.filter(b=>b.answer).map(b=>b.answer)).toEqual(['sediment','rocks']);
    expect(data.blanks).toHaveLength(2);
    expect(data.guidedExamples.map(e=>e.term)).toEqual(['sand','trees']);
  });

  it('adds a math cue to this generation only and keeps the active math controls',async()=>{
    const problem={question:'A stream carries 4 stones past 3 stones. How many in all?',answer:'7',steps:['Add 4 and 3.']};
    const {run,made,deps}=fixture('math',{title:'Streams',problems:[problem]},{
      mathMode:'Problem Set Generator', mathInput:'One addition problem.', mathQuantity:1, mathSubject:'General Math',
      studentInterests:[], autoAttachManipulatives:false, isMathGraphEnabled:false, useMathSourceContext:true
    });
    await run({resourcePreferences:{guidance:'starting cue',task:'reasoning'}});
    expect(made.at(-1).data.problems[0]).toMatchObject({answer:'7',practiceTask:expect.stringContaining('why')});
    expect(made.at(-1).data.problems[0].practiceCues).toHaveLength(1);
    await run({});
    expect(made.at(-1).data.problems[0]).not.toHaveProperty('practiceTask');
    expect(made.at(-1).data.problems[0]).not.toHaveProperty('practiceCues');
    expect(deps.mathQuantity).toBe(1);
  });
  it('reduces choices once, keeping keys, translation order and feedback',()=>{
    const row={type:'mcq',options:['Roca','Lago','Agua','Arena'], options_en:['Rock','Lake','Water','Sand'],correctAnswer:'Arena',correctIndex:3,optionFeedback:['A','B','C','D']};
    const data={questions:[row]};
    const next=api.finishGeneration('quiz',data,{choices:2});
    expect(next.questions[0]).toMatchObject({correctIndex:1,correctAnswer:'Arena',options:['Roca','Arena'],options_en:['Rock','Sand'], optionFeedback:['A','D']});
    expect(data.questions[0].options).toHaveLength(4);
    expect(api.finishGeneration('quiz',data,{})).toBe(data);
  });
  it('can add an optional prompt to math without changing the problem or answer',()=>{
    const problem={question:'3 + 4 = ?', answer:'7'};
    const result=api.finishGeneration('math',{problems:[problem]},{task:'reasoning',guidance:'starting cue'});
    expect(result.problems[0]).toMatchObject({...problem,practiceTask:expect.stringContaining('why')});
    expect(result.problems[0].practiceCues).toHaveLength(1);
    expect(problem.practiceTask).toBeUndefined();
  });
  it('only assembles defined, one-request generation instructions',()=>{
    expect(api.generationAdvice('glossary',{examples:'add',instructions:'unexpected'})).not.toContain('unexpected');
    expect(api.generationAdvice('sentence-frames',{support:'starters'})).toMatch(/short opening/i);
    expect(api.generationAdvice('quiz',{thinking:'reason'})).toContain('evidence');
    expect(api.generationAdvice('simplified',{length:'keep',vocabulary:'preserve'})).toContain('word count');
  });
  it('preserves an unsent AlloBot chat draft when clicking a confirmation chip, while clearing typed confirmations',async()=>{
    loadAlloModule('udl_chat_module.js');
    const udlChat=window.AlloModules.UdlChat;
    const AC=window.AlloModules.AlloCommands;
    const origRun=AC.runCommandById;
    AC.runCommandById=vi.fn(async()=>({handled:true,ok:true,narration:'Opened review.'}));
    try{
      let messages=[];
      const pendingRef={current:{id:'op-1',commandId:'suggest_lesson_adjustments',label:'Review suggestions',params:{},suggestions:[{commandId:'suggest_lesson_adjustments',label:'Review suggestions',params:{}}],originalText:'Suggest adjustments'}};
      const setUdlInput=vi.fn();
      const baseDeps={
        isTeacherMode:true, history:[], activeView:'create', generatedContent:null, inputText:'',
        udlInput:'Keep my exit ticket draft', setUdlInput, udlMessages:messages,
        setUdlMessages:vi.fn(u=>{messages=typeof u==='function'?u(messages):u;}),
        setIsChatProcessing:vi.fn(), _sendUdlToChat:vi.fn(), t:k=>k,
        _pendingBotCmdRef:pendingRef, _botCommandPlanningRef:{current:{serial:0}}, _pendingBotPlanRef:{current:null}, _planRunRef:{current:{running:false}},
        _planUndoRef:{current:null}, _botOperationStateRef:{current:{run:null,completion:null}},
        _alloCmdCtx:()=>({isTeacherMode:true,history:[]}),
      };
      // Clicking a confirmation chip passes manualText -> must NOT clear udlInput
      await udlChat.planAndSendUdlMessage({action:'command-choice',value:'__allo_do'},baseDeps);
      expect(setUdlInput).not.toHaveBeenCalled();
      // Typing "yes" (manualText == null) -> SHOULD clear udlInput
      pendingRef.current={id:'op-2',commandId:'suggest_lesson_adjustments',label:'Review suggestions',params:{},suggestions:[{commandId:'suggest_lesson_adjustments',label:'Review suggestions',params:{}}],originalText:'Suggest adjustments'};
      await udlChat.planAndSendUdlMessage(null,{...baseDeps,udlInput:'yes',udlMessages:[]});
      expect(setUdlInput).toHaveBeenCalledWith('');
    }finally{
      AC.runCommandById=origRun;
    }
  });
});
