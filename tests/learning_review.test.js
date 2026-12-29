import { describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const read = name => readFileSync(name, 'utf8');
const source = read('teacher_source.jsx');
const host = read('AlloFlowANTI.txt');
function extract(text, a, b) {
  const start = text.indexOf(a), end = text.indexOf(b,start);
  if (start < 0 || end <= start) throw Error(a);
  return text.slice(start,end);
}
const scope = { React:require('../desktop/web-app/node_modules/react'),
  AlloModules:{ ResourceContentFingerprint:require('../resource_content_fingerprint_module.js') } };
new Function('window',read('quiz_live_aggregators.js'))(scope);
new Function('window',read('alt_text_module.js'))(scope);
const { assessmentItemSignature:signature } = scope.AlloModules.QuizLiveAggregators;
const {review,family,progress} = new Function('window', [
  extract(host,'function _alloWritingProgress(','// How many response fields'),
  extract(source,'const _tdDirectionOwner =','const _tdDirectionSelfChecks'),
  extract(source,'function _tdEscapeHtml(','function _tdDocLangAttrs('),
  extract(source,'function _tdLearningReview(','function TeacherLearningItem('),
  'return {review:s=>_tdLearningReview(s,_alloWritingProgress),family:_tdFamilyUpdate,progress:_alloWritingProgress}'
].join('\n'))(scope);
const fixture = () => {
  const point = { id:'vapor',label:'Vapor',description:'Water enters the air.',
    check:{resourceRef:'rain',itemKey:'before-rain'},explain:{resourceRef:'journal',itemKey:'weather'} };
  const url = 'data:image/webp;base64,Y2xvdWQ=';
  const imageHash = scope.AlloModules.AltText.hashImage(url);
  const panel = {id:'cloud',type:'image',explore:{imageHash,points:[point]}};
  const image = {id:'sky',type:'image',data:{visualPlan:{panels:[panel]}}};
  const q = {type:'mcq',question:'What can form a cloud?',options:['Droplets','Stars'],correctAnswer:'Droplets',
    optionFeedback:['Think of fog.','What happens to water vapor?'],studyKey:'before-rain',transferPrompt:'Why can you see your breath on a cold day?'};
  const quiz = {id:'rain',type:'quiz',data:{questions:[q]}};
  const writing = {id:'journal',type:'sentence-frames',data:{items:[{studyKey:'weather',text:'The cloud formed when ____.'}]}};
  const answers = {0:'Water condensed.'};
  const version = signature(q);
  const entry = {number:1,answered:true,hasResponse:true,questionSignature:version,answer:{optionIdx:0,optionText:'Droplets'},
    practice:[{response:'Stars',feedbackOffered:true,note:{version,choice:1,authorship:'help',reason:'Stars are bright.',
      picture:signature({question:'Vapor',options:['sky','cloud','vapor',imageHash,point.description]}),
      feedback:signature({question:q.optionFeedback[1],options:['Stars']})}},
    {response:'Droplets',note:{version,choice:0,authorship:'own',reason:'Vapor cooled.'}}],
    transferPrompt:q.transferPrompt,transferScored:false,transferResponse:'My breath condenses.'};
  const snapshot = {items:[entry],assessmentIdentity:{resourceId:'rain',workspaceScope:'demo'},attemptId:'try1'};
  const record = {kind:'alloflow-student-submission',history:[image,quiz,writing],studentNickname:'Sample learner',id:'upload',
    responses:{rain:{assessmentDraft:snapshot},journal:answers},writingReviews:[{resourceId:'journal',version:progress(writing,answers).version}]};
  return {record,entry,snapshot,q,quiz,panel,point,answers,writing};
};

describe('Learning review of one imported learner file',()=>{
  it('recovers the initial choice, what actually helped, the revision and unscored example even after stripping image bytes',()=>{
    const {record}=fixture();
    const before=JSON.stringify(record), {ready,reviews}=review(record);
    expect(ready).toMatchObject([{id:'journal',answered:1,total:1}]);
    expect(reviews).toMatchObject([{
      attempts:[
        {response:'Stars',status:'incorrect',feedback:'What happens to water vapor?',picture:{label:'Vapor'},authorship:'help'},
        {response:'Droplets',status:'correct',reason:'Vapor cooled.',authorship:'own'}],
      writing:{response:'Water condensed.',ready:true},transfer:{response:'My breath condenses.'},corrected:true
    }]);
    expect(JSON.stringify(record)).toBe(before);
    expect(reviews[0].key).toMatch(/^af1:[a-f0-9]{16}$/);
    expect(review({...record,id:'another-import',history:record.history.slice().reverse()}).reviews[0].key).toBe(reviews[0].key);
  });
  it('does not interpret navigation, a displayed hint, or a correct response as reported support or independence',()=>{
    const {record,entry}=fixture();
    delete entry.practice[0].note;
    delete entry.practice[1].note;
    const [row]=review(record).reviews;
    expect(row.attempts.every(a=>!a.feedback&&!a.picture&&!a.authorship)).toBe(true);
    expect(row.corrected).toBe(true);
    expect(family(row,'','',(_,fallback)=>fallback)).toBeNull();
  });
  it.each([
    ['withheld answers',({quiz})=>{ quiz.data.answerKeysWithheld=true; }],
    ['a disputed key',({q})=>{ q.keyCheck={status:'disputed'}; }],
    ['a timed check',({quiz})=>{ quiz.data.deliverySettings={timeLimitMinutes:5}; }],
    ['teacher-paced feedback',({quiz})=>{ quiz.data.deliverySettings={feedbackTiming:'after-submit'}; }],
    ['a live response',({snapshot})=>{ snapshot.assessmentIdentity.sessionCode='1234'; }],
    ['an answer to a different quiz',({snapshot})=>{ snapshot.assessmentIdentity.resourceId='other'; }],
    ['changed question text',({q})=>{ q.question='A different question'; }],
    ['ambiguous ownership',({record,quiz})=>{ record.history.push({...quiz}); }],
    ['repeated question',({quiz,snapshot,q,entry})=>{ quiz.data.questions.push({...q}); snapshot.items.push({...entry,number:2}); }],
    ['missing choice',({entry})=>{ entry.answer.optionText=null; }],
    ['mismatched final choice',({entry})=>{ entry.practice[1].response='Stars'; }],
    ['corrupt item',({quiz})=>{ quiz.data.questions[0]=null; }],
    ['excess attempts',({entry})=>{ entry.practice=Array(11).fill(entry.practice[1]); }]
  ])('does not report a revision from %s',(_,edit)=>{
    const input=fixture();edit(input);
    expect(review(input.record).reviews).toEqual([]);
    expect(review(input.record).ready).toHaveLength(1);
  });
  it('leaves out changed explanations, visuals and tasks and keeps the two original choices',()=>{
    const {record,q,entry,point}=fixture();
    q.optionFeedback[1]='Changed hint';q.transferPrompt='Changed situation';
    point.description='Different illustration';entry.practice[1].note.choice=1;
    const [row]=review(record).reviews;
    expect(row.attempts[0]).toMatchObject({feedback:'',picture:null,response:'Stars'});
    expect(row.attempts[1].reason).toBe('');
    expect(row.transfer).toBeNull();
  });
  it('never links writing on topic alone, or an ambiguous or excluded resource',()=>{
    for(const edit of [
      ({point})=>{delete point.explain;},
      ({point})=>{point.explain.resourceRef='other';},
      ({writing})=>{writing.data.items[0].selected=false;},
      ({writing})=>{writing.data.items.push({...writing.data.items[0]});},
      ({record,writing})=>{record.history.push({...writing});}
    ]){
      const input=fixture();edit(input);
      expect(review(input.record).reviews[0].writing).toBeNull();
    }
  });
  it('distinguishes a draft from a learner-marked version and changes the decision key on edits',()=>{
    const {record,answers,snapshot}=fixture();
    const version=()=>review(record).reviews[0].key;
    const first=version();
    answers[0]='A new explanation.';
    const second=version();
    expect(first).not.toBe(second);
    expect(review(record).ready).toHaveLength(0);
    expect(review(record).reviews[0].writing.ready).toBe(false);
    snapshot.assessmentIdentity.workspaceScope='new lesson';
    expect(version()).not.toBe(second);
    snapshot.assessmentIdentity.workspaceScope='demo';
    snapshot.items[0].practice[1].note.reason='A different thought.';
    expect(version()).not.toBe(second);
  });
  it('handles a saved project and ignores a second marker for the same submitted resource',()=>{
    const {record,answers}=fixture();
    record.writingReviews.push(record.writingReviews[0]);
    expect(review(record).ready).toEqual([]);
    delete record.kind;
    answers._writingReview=record.writingReviews[0];
    expect(review(record).ready).toHaveLength(1);
  });
  it('derives the family copy from a decision and fixed observations alone, with an escaped, typed topic',()=>{
    const {record,q}=fixture();
    const [row]=review(record).reviews;
    const label=(_,fallback)=>fallback;
    const report=family({...row,student:record,staffNotes:'Private note'},'practice','  Snow <b>& fog</b>  ',label);
    expect(report.name).toBe('learning-update');
    expect(report.option).toBeUndefined();
    expect(report.build(true)).toBe(report.build(false));
    const html=report.build(false);
    expect(html).toContain('Snow &lt;b&gt;&amp; fog&lt;/b&gt;');
    expect(html).toContain('on their own');
    expect(html).toContain('More practice');
    for(const value of [record.studentNickname,q.question,q.transferPrompt,row.key,'Stars','Droplets','Private note','My breath','Water condensed','<b>']){
      expect(html).not.toContain(value);
    }
    expect(family(row,'ad-hoc','',label)).toBeNull();
    expect(family(row,'demonstrated','',label).build()).toContain('showed understanding');
    expect(family(row,'example','',label).build()).toContain('one more example');
  });
  it('keeps the existing teacher safety review and includes the optional, deeply nested reasoning',()=>{
    const inspect=vi.fn(s=>({flagged:s==='Vapor cooled.',categories:['placeholder']}));
    const scanner=new Function('_tdScreenTextForCrisis',
      extract(source,'function _tdScanStudentSubmissionForCrisis(','function _tdSafeReportHtml(')+';return _tdScanStudentSubmissionForCrisis;')(inspect);
    const {record}=fixture();
    expect(scanner(record)).toMatchObject({flagged:true,categories:['placeholder']});
    expect(inspect).toHaveBeenCalledWith('Water condensed.');
  });
});
