// Detailed level check scores compare the passage with the target grade (-5..+5).
// 0 means "fits the target", so the view must say so, and a missing or malformed
// score must remain visibly unassessed, never 0.
import {afterEach,beforeAll,it,expect,vi} from 'vitest';
import {createRequire} from 'node:module';import {resolve} from 'node:path';import {loadAlloModule} from './setup.js';
const require=createRequire(import.meta.url),React=require(resolve('desktop/web-app/node_modules/react'));
const {createRoot}=require(resolve('desktop/web-app/node_modules/react-dom/client')),{act}=require(resolve('desktop/web-app/node_modules/react-dom/test-utils'));
let AnalysisView,root,container,lastProps;
beforeAll(()=>{global.React=window.React=React;global.IS_REACT_ACT_ENVIRONMENT=true;loadAlloModule('instructional_context_module.js');loadAlloModule(resolve(process.env.ANALYSIS_VIEW_CANDIDATE||'.','view_analysis_module.js'));AnalysisView=window.AlloModules.AnalysisView;});
afterEach(()=>{if(root)act(()=>root.unmount());root=null;container?.remove();container=null;});
const TEXT='Photosynthesis lets plants use light energy to make glucose from carbon dioxide and water.';
function render(rubric, review = {}, overrides = {}){
  const api=window.AlloModules.InstructionalContext;
  const levelCheck={contentFingerprint:api.fingerprintText(TEXT),targetGradeLevel:'5th Grade',confirmedLevel:'5th Grade',nuanceSummary:'Summary.',rubric};
  const props={generatedContent:{id:'a1',type:'analysis',levelCheck,data:{analysisSourceVersion:1,originalText:TEXT,rawEnglishText:TEXT,sourceLanguage:'English',reportLanguage:'English',
      analysisTargets:{grade:'5th Grade',dok:'Level 2'},depthOfKnowledge:{level:2,reason:'Use concepts',ideas:[]},readingLevel:{range:'5th Grade',explanation:'Explanation.'},concepts:['Photosynthesis'],accuracy:{rating:'High',reason:'r',discrepancies:[],verifiedFacts:[]},grammar:[]}},
    isTeacherMode:true,isProcessing:false,isEditingAnalysis:false,sourceRefineInstruction:'',downloadingContentId:null,selectedDiscrepancies:new Set(),selectedGrammarErrors:new Set(),analysisEditorRef:{current:null},
    toggleDiscrepancySelection:vi.fn(),toggleGrammarErrorSelection:vi.fn(),setGeneratedContent:vi.fn(),setGenerationStep:vi.fn(),setIsProcessing:vi.fn(),setInputText:vi.fn(),setSelectedGrammarErrors:vi.fn(),setSourceRefineInstruction:vi.fn(),
    handleAiRefineSource:vi.fn(),handleAnalysisTextChange:vi.fn(),handleAutoCorrectSource:vi.fn(),handleDownloadAudio:vi.fn(),handleFormatText:vi.fn(),handleToggleIsEditingAnalysis:vi.fn(),onCorrectAnalysisText:vi.fn(async()=>true),
    addToast:vi.fn(),callGemini:vi.fn(),warnLog:vi.fn(),onUpdateResource:vi.fn(),onCheckSourceLevel:vi.fn(),t:key=>key,formatInlineText:text=>text,renderFormattedText:text=>text,
    splitReferencesFromBody:text=>({body:text,references:''}),BilingualFieldRenderer:p=>React.createElement('span',null,p.text),SourceReferencesPanel:()=>null};
  Object.assign(levelCheck,review);
  Object.assign(props,overrides);
  lastProps=props;
  container=document.createElement('div');document.body.appendChild(container);root=createRoot(container);
  act(()=>root.render(React.createElement(AnalysisView,props)));
  const rows=[...container.querySelectorAll('[data-source-level-rubric] dt')];
  return rows;
}
it('explains a 0 as fitting the target, with the scale stated',()=>{
  const rows=render({vocabulary:{score:0,reason:'Lots of science words, right for grade 5.'},sentenceStructure:{score:3,reason:'Long sentences.'},conceptDensity:{score:-2,reason:'One idea.'}});
  expect(rows.map(r=>r.textContent)).toEqual(['Vocabulary On target · 0','Sentence structure Harder · +3','Concept density Easier · -2']);
  expect(rows.map(r=>r.dataset.rubricFit)).toEqual(['within','above','below']);
  const scale=container.querySelector('[data-rubric-scale]').textContent;
  expect(scale).toContain('0 matches 5th Grade.');
  expect(scale).toContain('−1 to +1 are on target');
  expect([...container.querySelectorAll('[data-rubric-marker]')].map(e=>e.style.left)).toEqual(['50%','80%','30%']);
  expect(container.querySelector('[data-rubric-match]')).toBeNull();
});
it('shows a missing or malformed score as not reported, never as 0',()=>{
  const rows=render({vocabulary:{reason:'No score.'},sentenceStructure:{score:'High',reason:'Word.'},conceptDensity:{score:'+2',reason:'String number.'}});
  expect(rows[0].textContent).toBe('Vocabulary Not assessed');
  expect(rows[1].textContent).toBe('Sentence structure Not assessed');
  expect(rows[2].textContent).toBe('Concept density Harder · +2');
  expect(container.querySelectorAll('[data-rubric-track]')).toHaveLength(1);
  expect(rows.map(r=>r.getAttribute('data-rubric-score'))).toEqual(['none','none','2']);
});

it('retains useful notes without presenting an empty scale as an assessment',()=>{
  const rows=render({vocabulary:{score:null,reason:'The excerpt only includes a title.'}});
  expect(rows.map(row=>row.dataset.rubricFit)).toEqual(['missing','missing','missing']);
  const detail=container.querySelector('[data-analysis-level-details]');
  expect(detail.textContent).toContain('The excerpt only includes a title.');
  expect(detail.querySelector('[data-rubric-axis],[data-rubric-scale],[data-rubric-track],[data-rubric-match]')).toBeNull();
});

it('keeps the complete band inclusive and collapsed with no call on opening',()=>{
  const request=vi.fn();
  const rows=render({vocabulary:{score:'-1',reason:'Example one.'},sentenceStructure:{score:0,reason:'Example two.'},conceptDensity:{score:1,reason:'Example three.'}},
    {origin:'source-analysis'}, {onCheckSourceLevel:request});
  const details=container.querySelector('details[data-analysis-level-details]');
  expect(details.open).toBe(false);
  expect(details.querySelector('summary').textContent).toContain('3 of 3 rubric areas on target');
  expect(rows.map(r=>r.dataset.rubricFit)).toEqual(['within','within','within']);
  act(()=>details.querySelector('summary').click());
  expect(details.open).toBe(true);
  expect(request).not.toHaveBeenCalled();
  expect(details.textContent).toContain('Example three.');
  expect(details.querySelector('button').textContent).toBe('Recheck with AI');
  expect(details.textContent).toContain('two AI requests');
  act(()=>details.querySelector('button').click());
  expect(request).toHaveBeenCalledTimes(1);
});

it('keeps one copy of the overview and each reason, even in saved checks',()=>{
  render({vocabulary:{score:-5,reason:'  EXPLANATION  '},sentenceStructure:{score:'5',reason:'New evidence.'},conceptDensity:{reason:'New evidence.'}},
    {nuanceSummary:'Explanation.',checkedChars:40,totalChars:TEXT.length});
  expect(container.textContent.split('Explanation.')).toHaveLength(2);
  const detail=container.querySelector('[data-analysis-level-details]');
  expect(detail.textContent).not.toMatch(/explanation/i);
  expect(detail.textContent.split('New evidence.')).toHaveLength(2);
  expect(detail.textContent).toContain('first 40 characters');
  expect([...detail.querySelectorAll('[data-rubric-marker]')].map(el=>el.style.left)).toEqual(['0%','100%']);
});

it.each([null,false,'',true,6,-6,'0/5','3 out of 5',NaN])('never plots an invalid score of %j',score=>{
  const rows=render({vocabulary:{score,reason:'Word evidence.'},sentenceStructure:{score:0},conceptDensity:{score:0}});
  expect(rows[0].dataset.rubricScore).toBe('none');
  expect(container.querySelectorAll('[data-rubric-marker]')).toHaveLength(2);
  expect(container.querySelector('[data-rubric-match]')).toBeNull();
});

it.each([{contentFingerprint:'stale'},{targetGradeLevel:'4th Grade'}])('withholds unrelated ratings for %j',review=>{
  expect(render({vocabulary:{score:0,reason:'Other passage.'}},review)).toHaveLength(0);
  expect(container.textContent).not.toContain('Other passage.');
});

it('identifies the prewritten demo without presenting an estimate for a different passage',()=>{
  render({vocabulary:{score:0,reason:'Matched.'}},{origin:'lesson-example'});
  expect(container.querySelector('[data-rubric-example]').textContent).toBe('Example ratings');
  expect(container.querySelector('[data-rubric-match]')).toBeNull();
});

it('displays saved ratings in a read-only teacher view without depending on a model callback',()=>{
  expect(render({vocabulary:{score:0,reason:'Matched.'}},{},{onCheckSourceLevel:undefined})).toHaveLength(3);
  expect(container.querySelector('[data-analysis-level-details] button')).toBeNull();
});

it('keeps separate section judgments instead of averaging away a difficult section',()=>{
  const rows=render(null,{sectionRubrics:[{section:1,rubric:{vocabulary:{score:-4,reason:'Common words.'}}},
    {section:2,rubric:{vocabulary:{score:4,reason:'Several new terms.'}}}]});
  expect(rows.map(r=>r.dataset.rubricScore)).toEqual(['-4','none','none','4','none','none']);
  const detail=container.querySelector('[data-source-level-rubric]');
  expect(detail.textContent).toMatch(/Section 1.*Common words.*Section 2.*Several new terms./);
  expect(container.querySelector('[data-rubric-match]')).toBeNull();
});

it('keeps teacher-only scores out of the student reading',()=>{
  const rows=render({vocabulary:{score:0,reason:'Teacher note.'}},{},{isTeacherMode:false});
  expect(rows).toEqual([]);
  expect(container.textContent).not.toContain('Teacher note.');
});

it('keeps a manually opened review open as results arrive and resets on a new passage',()=>{
  const rubric={vocabulary:{score:0,reason:'Just returned.'}};
  render(rubric,{contentFingerprint:''});
  const details=()=>container.querySelector('details[data-analysis-level-details]');
  act(()=>details().querySelector('summary').click());
  expect(details().open).toBe(true);
  const original=lastProps.generatedContent;
  const result={...original,levelCheck:{...original.levelCheck,contentFingerprint:window.AlloModules.InstructionalContext.fingerprintText(TEXT)}};
  const show=generatedContent=>act(()=>root.render(React.createElement(AnalysisView,{...lastProps,generatedContent})));
  show(result);
  expect(details().textContent).toContain('Just returned.');
  expect(details().open).toBe(true);
  show({...result,data:{...result.data,originalText:'A different source.'}});
  expect(details().open).toBe(false);
  expect(details().textContent).not.toContain('Just returned.');
});
