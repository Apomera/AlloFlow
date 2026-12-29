// Real host helpers, driven with local synthetic work. No mailbox, storage or network.
import { describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const ResourceContentFingerprint = require('../resource_content_fingerprint_module.js');
const host = readFileSync('AlloFlowANTI.txt','utf8');
const section = (a,b) => {
  const i = host.indexOf(a), j = host.indexOf(b,i+a.length);
  if (i < 0 || j < 0) throw new Error('Missing writing contract at ' + a);
  return host.slice(i,j);
};
const mockWindow = { AlloModules:{ResourceContentFingerprint} };
const { progress, counted } = new Function('window',
  section('function _alloWritingProgress(', 'function _alloGoalOptionsForResource(') +
  ';return {progress:_alloWritingProgress,counted:_alloResponseProgress}'
)(mockWindow);
const loadReview = new Function('deps',
  'const {window,React,user,lessonNotes,setLessonNotes,useState,useRef,useEffect,t,studyScope,mbStudent,mbHostedAssignment,isTeacherMode,isParentMode,isIndependentMode,' +
  'showStudentEntry,activeSessionCode,liveShareStudentParams,liveShareFollowTeacher,_alloUseOnDemandModule,' +
  'activeView,showSubmitModal,history,getArtifactResponseId,_alloWritingProgress,studentResponses,handleSubmitAssignment,' +
  'generatedContent,activeResponseId,setStudentResponses,handleSetShowSubmitModalToTrue}=deps;\n' +
  section('  const [writingReceipt, setWritingReceipt]', '  const projectSaveRequestRef') +
  ';return { review:writingReview, summary:lessonWritingSummary, send:submitLessonWork };'
);
const sheet=()=>({ id:'sheet', type:'sentence-frames', title:'Draft', data:{ mode:'list', items:[
  {text:'One'}, {text:'Hidden', selected:false}, {text:'Also hidden', isSelected:false}, {text:'  '}, {text:'Two'}
] } });
function fixture(overrides={}) {
  const item = sheet(), receipt = { current:null };
  const request = { current:null };
  const deps = { window:mockWindow, useState:()=>[receipt.current,x=>{receipt.current=x;}], useEffect:fn=>fn(),
    React:{ useEffect:fn=>fn() }, user:null, lessonNotes:null, setLessonNotes:vi.fn(),
    useRef:()=>request, t:key=>key, showSubmitModal:true,
    _alloUseOnDemandModule:()=>true, _alloWritingProgress:progress, studyScope:'A', activeView:item.type,
    generatedContent:item, history:[item], getArtifactResponseId:row=>row.id, activeResponseId:item.id,
    studentResponses:{ sheet:{ 0:'First idea' } }, setStudentResponses:fn=>{deps.studentResponses=fn(deps.studentResponses);},
    handleSetShowSubmitModalToTrue:vi.fn(),
    handleSubmitAssignment:vi.fn().mockResolvedValue({ ok:true,delivery:'mailbox' }), ...overrides };
  return { deps, render:()=>loadReview(deps), receipt };
}

describe('Writing progress',()=>{
  it('uses the displayed fields and never infers readiness from the count',()=>{
    const work={ 0:'Light', 4:'Water', _lastTab:2, annotations:[{}] };
    expect(counted(sheet(),work)).toEqual({answered:2,total:2});
    expect(progress(sheet(),work)).toMatchObject({ next:null,ready:false });
    expect(progress(sheet(),{...work,0:'idk'})).toMatchObject({answered:1,next:'0'});
    expect(counted(sheet(),{1:'hidden',_writingReview:{version:'x'}})).toEqual({answered:0,total:2});
  });
  it('matches the paragraph editor’s odd slot keys without counting citations or links',()=>{
    const item={type:'sentence-frames',data:{mode:'paragraph',text:'Read [1] and [more](#more). A [part] and [another].'}};
    const work={'paragraph-1':'Uno','paragraph-3':'اثنان'};
    expect(counted(item,work)).toEqual({answered:2,total:2});
    expect(progress(item,{'paragraph-3':'دو'})).toMatchObject({answered:1,next:'paragraph-1'});
    expect(counted({...item,data:{text:'[one] [two]'}},{'paragraph-0':'One'})).toEqual({answered:1,total:2});
  });
  it('marks one version, supports undo, rejects stale actions and reopens after revisions',()=>{
    const {deps,render}=fixture();
    const old=render().review;
    expect(old.ready).toBe(false);
    old.toggle();
    expect(render().summary()[0]).toMatchObject({ready:true,total:2,answered:1});
    render().review.openSubmission();
    expect(deps.handleSetShowSubmitModalToTrue).toHaveBeenCalledOnce();
    expect(deps.handleSubmitAssignment).not.toHaveBeenCalled();
    expect(JSON.stringify(deps.studentResponses.sheet._writingReview)).not.toContain('First idea');
    render().review.toggle();
    expect(deps.studentResponses.sheet).not.toHaveProperty('_writingReview');
    render().review.toggle();
    const marked=render().review;
    deps.studentResponses.sheet[4]='A second idea';
    expect(render().review.ready).toBe(false);
    marked.toggle();
    expect(deps.studentResponses.sheet._writingReview.version).toBe(marked.version);
    delete deps.studentResponses.sheet[4];
    deps.generatedContent.data.items[0].text='New task';
    expect(render().review.ready).toBe(false);
  });
  it.each(['isTeacherMode','isParentMode','isIndependentMode','showStudentEntry','activeSessionCode','liveShareStudentParams','liveShareFollowTeacher'])('disables the workflow for %s',field=>{
    expect(fixture({[field]:true}).render().review).toBeNull();
  });
  it('does not open a route into protected assessment work',()=>{
    const {deps,render}=fixture();
    deps.generatedContent.config={assessmentMode:true};
    expect(render().review).toBeNull();
    expect(render().summary()).toEqual([]);
  });
  it.each(['mailbox','download','backup'])('keeps %s separate and scopes the receipt to the learner and draft',async delivery=>{
    const {deps,render,receipt}=fixture();
    deps.handleSubmitAssignment.mockResolvedValue({ok:true,delivery});
    await render().send('Student',{});
    expect(render().review.delivery).toBe(delivery);
    expect(JSON.stringify(deps.studentResponses)).not.toContain(delivery);
    deps.studentResponses.sheet[4]='An edit';
    expect(render().review).toMatchObject({delivery:null,changed:true});
    deps.studyScope='B';
    expect(render().review).toMatchObject({delivery:null,changed:false});
    expect(receipt.current).toBeNull();
  });
  it('does not claim delivery on failure or for an edit made while sending',async()=>{
    const {deps,render}=fixture();
    deps.handleSubmitAssignment.mockResolvedValueOnce({ok:false});
    await render().send();
    expect(render().review.delivery).toBeNull();
    let finish;
    deps.handleSubmitAssignment.mockImplementationOnce(()=>new Promise(resolve=>{finish=resolve;}));
    const done=render().send();
    deps.studentResponses.sheet[0]='New version';
    finish({ok:true,delivery:'mailbox'});await done;
    expect(render().review).toMatchObject({delivery:null,changed:true});
  });
  it('keeps unsent evidence local to the learner and clears it when the account changes',()=>{
    const {deps,render}=fixture({ user:{uid:'local-1'},isIndependentMode:false,lessonNotes:{
      scope:JSON.stringify([JSON.stringify(['A',null,null]),'local-1',false]), items:[{text:'A short note'}]
    }});
    render();
    expect(deps.setLessonNotes).not.toHaveBeenCalled();
    deps.user={uid:'local-2'};
    render();
    expect(deps.setLessonNotes).toHaveBeenCalledWith(null);
    expect(deps.studentResponses).toEqual({ sheet:{0:'First idea'} });
  });
  it('loads the student discussion view when the directions open, before a hand-in',()=>{
    const promote = vi.fn();
    const {deps,render} = fixture({
      history:[{type:'directions'}, {type:'brainstorm',data:[{kind:'discussion'}]}],
      activeView:'directions', isTeacherMode:true, showSubmitModal:false, _alloUseOnDemandModule:promote
    });
    render();
    expect(promote).toHaveBeenCalledWith('BrainstormView','ViewBrainstormModule',true);
    promote.mockClear();
    deps.isTeacherMode=false;
    deps.activeView='simplified';
    render();
    expect(promote).toHaveBeenCalledWith('BrainstormView','ViewBrainstormModule',true);
    promote.mockClear();
    deps.history=[sheet()];
    render();
    expect(promote).toHaveBeenCalledWith('BrainstormView','ViewBrainstormModule',false);
  });
  it('waits for a previously unopened activity before allowing submission', async()=>{
    const modules = {}, prepare = vi.fn(async (name, start, key)=>{ modules[key] = {}; });
    const {deps,render}=fixture({history:[sheet(),{type:'note-taking'},{type:'brainstorm'}],
      window:{AlloModules:modules,__alloEnsureLazyModule:prepare}});
    const pending = render().send();
    expect(deps.handleSubmitAssignment).not.toHaveBeenCalled();
    expect((await pending).ok).toBe(true);
    expect(prepare.mock.calls.map(([name])=>name)).toEqual(['StudioResponseModule','ViewBrainstormModule']);
    expect(deps.handleSubmitAssignment).toHaveBeenCalledTimes(1);
  });
  it('leaves the file unsent on a loading failure or a change of workspace',async()=>{
    const prepare = vi.fn().mockRejectedValueOnce(new Error('unavailable'));
    const {deps,render}=fixture({history:[sheet(),{type:'applied-challenge'}],
      window:{AlloModules:{},__alloEnsureLazyModule:prepare}});
    expect(await render().send()).toMatchObject({ok:false,retryable:true});
    prepare.mockImplementationOnce(async()=>{ deps.window.AlloModules.StudioResponse = {}; });
    const pending = render().send();
    deps.studyScope = 'another workspace';
    render();
    expect((await pending).ok).toBe(false);
    expect(deps.handleSubmitAssignment).not.toHaveBeenCalled();
  });
  it('exports only version markers for included writing, outside the answer rows', async()=>{
    const {deps,render}=fixture();
    render().review.toggle();
    const local=deps.studentResponses.sheet;
    const content=sheet();
    const submit = new Function('window',readFileSync('host_handlers_source.jsx','utf8') + '\nreturn createHostHandlers;')(mockWindow);
    const downloadSubmissionBackup=vi.fn().mockReturnValue({ok:true});
    const handlers=submit({ history:[content,{id:'map',type:'directions'},{id:'picture',type:'image'}], generatedContent:content,
      studentResponses:{sheet:local,other:{_writingReview:{version:local._writingReview.version}}},
      sanitizeSubmissionData:items=>items, studentNickname:'Fox', t:key=>key, pasteEvents:[], adventureState:{level:1},
      alloStableAssignmentId:()=> 'assignment', _alloCheckpointRecordsRef:{current:[]}, _alloLedgerRef:{current:null},
      downloadSubmissionBackup, addToast:vi.fn(), setIsSaveActionPulsing:vi.fn() });
    const result=await handlers.handleSubmitAssignment('Fox',{});
    expect(result).toMatchObject({ok:true,delivery:'download'});
    const payload=downloadSubmissionBackup.mock.calls[0][0];
    expect(handlers.getSubmissionResources()).toEqual(payload.content);
    expect(payload.content.map(item=>item.id)).toEqual(['sheet','picture']);
    expect(payload.answers).toEqual({sheet:{0:'First idea'}});
    expect(payload.responses).toEqual(payload.answers);
    expect(payload.writingReviews).toEqual([{resourceId:'sheet',version:local._writingReview.version}]);
    expect(payload).not.toHaveProperty('writingReceipt');
  });
});
