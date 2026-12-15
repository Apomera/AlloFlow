import { describe, it, expect, vi } from 'vitest';
import fs from 'node:fs';
import { loadHostHandlersFactory, readFileSync as readHostFile } from './helpers/host_source.js';
const host=readHostFile('AlloFlowANTI.txt','utf8').replace(/\r\n/g,'\n');
const createHostHandlers=loadHostHandlersFactory();
const compile=d=>createHostHandlers(d).handleSubmitOrganizerReflection;
const reflection={resourceId:'kwl-1',activityId:'organizer:kwl-1:reflection:1',revision:1,fields:[{id:'know',label:'Know',text:'My prior knowledge'},{id:'want',label:'Want',text:''},{id:'learned',label:'Learned',text:''}]};
function harness(extra={}){const d={isTeacherMode:false,generatedContent:{id:'kwl-1',title:'Water',data:{structureType:'KWL Chart',main:'Water',branches:[{title:'Know',items:['Generated answer']}]}},sessionData:{interactiveOrganizer:{activityId:reflection.activityId,type:'reflection'}},activeSessionCode:'CLASS1',activeSessionAppId:'app',appId:'app',db:{},user:{uid:'s1'},studentNickname:'Learner',setStudentResponses:vi.fn(),lastOrganizerProgressWriteRef:{scope:'session-1'},mbStudent:null,_alloSplitPackChunks:s=>[s],_alloMailboxCallWithRetry:vi.fn().mockResolvedValue({ok:true}),generateUUID:()=> 'id',downloadSubmissionBackup:vi.fn(),normalizeLiveOrganizerProgress:x=>x,normalizeLiveActivityProgress:x=>x,canWriteLiveActivityProgress:()=>true,doc:(...args)=>args,writeToSession:vi.fn().mockResolvedValue(),persistOrganizerProgress:async(s,sig,write,isCurrent)=>{if(!isCurrent())return false;await write();return true;},...extra};return {d,submit:compile(d)};}
describe('reflection submission routes',()=>{
 it('uses a file for Lite and keeps progress incomplete if the download fails',async()=>{
   const failure={ok:false,message:'Download failed'};
   const h=harness({mbStudent:{liveOnly:true},downloadSubmissionBackup:vi.fn().mockReturnValue(failure)});
   expect(await h.submit(reflection)).toEqual(failure);
   expect(h.d._alloMailboxCallWithRetry).not.toHaveBeenCalled();
   expect(h.d.downloadSubmissionBackup).toHaveBeenCalledOnce();
   expect(h.d.writeToSession).not.toHaveBeenCalled();
 });
 it('downloads only learner writing and shares content-free progress',async()=>{const h=harness();const result=await h.submit(reflection);expect(result.ok).toBe(true);expect(result.message).toContain('send it to your teacher');const pack=h.d.downloadSubmissionBackup.mock.calls[0][0];expect(pack.kind).toBe('alloflow-student-submission');expect(pack.answers['kwl-1'].organizerReflection.fields[0].text).toBe('My prior knowledge');expect(JSON.stringify(pack)).not.toContain('Generated answer');const updates=h.d.writeToSession.mock.calls[0][1];expect(updates['roster.s1.organizerProgress']).toMatchObject({type:'reflection',status:'complete',score:0,correct:0});expect(JSON.stringify(updates)).not.toContain('My prior knowledge');});
 it('uploads through the authenticated mailbox route',async()=>{const h=harness({mbStudent:{url:'https://mailbox.invalid',code:'CLASS1',uid:'s1',participant:'token'}});const result=await h.submit(reflection);expect(result.message).toContain('Class Mailbox');expect(h.d.downloadSubmissionBackup).not.toHaveBeenCalled();expect(h.d._alloMailboxCallWithRetry.mock.calls[0][1]).toMatchObject({a:'putsubmission',uid:'s1',pt:'token'});});
 it('backs up a failed mailbox submission and does not claim completion',async()=>{const h=harness({mbStudent:{},_alloMailboxCallWithRetry:vi.fn().mockRejectedValue(Error('offline'))});expect((await h.submit(reflection)).ok).toBe(false);expect(h.d.downloadSubmissionBackup).toHaveBeenCalledTimes(1);expect(h.d.writeToSession).not.toHaveBeenCalled();});
 it('rejects a changed diagram, ended activity, and teacher submissions',async()=>{for(const extra of [{generatedContent:{id:'other'}},{sessionData:{interactiveOrganizer:null}},{isTeacherMode:true}]){const h=harness(extra);expect((await h.submit(reflection)).ok).toBe(false);expect(h.d.downloadSubmissionBackup).not.toHaveBeenCalled();}});
 it('does not write stale completion after the session changes during upload',async()=>{let finish;const h=harness({mbStudent:{},_alloMailboxCallWithRetry:()=>new Promise(r=>finish=r)});const pending=h.submit(reflection);h.d.lastOrganizerProgressWriteRef.scope='new-session';finish();expect((await pending).ok).toBe(false);expect(h.d.writeToSession).not.toHaveBeenCalled();});
 it('keeps local practice local',async()=>{const h=harness({activeSessionCode:null});expect((await h.submit({...reflection,activityId:null})).ok).toBe(true);expect(h.d.setStudentResponses).toHaveBeenCalled();expect(h.d.writeToSession).not.toHaveBeenCalled();expect(h.d.downloadSubmissionBackup).not.toHaveBeenCalled();});
});
describe('stalled organizer delivery recovery',()=>{
 const c=host.indexOf('const LIVE_ORGANIZER_TYPES ='),e=host.indexOf('const normalizeLiveActivityProgress',c);
 const helpers=host.slice(c,e);
 const x=host.indexOf('const summarizeLiveOrganizerProgress ='),y=host.indexOf('const mergeLiveQuizEvidenceResponse =',x);
 const api=new Function(helpers+'\n'+host.slice(x,y)+';return {summary:summarizeLiveOrganizerProgress,retry:getRetryableLiveOrganizerUids};')();
 it('makes an abandoned loading receipt visible as failed and retryable',()=>{const input={interactiveOrganizer:{activityId:reflection.activityId},roster:{stale:{organizerProgress:{activityId:reflection.activityId,type:'reflection',gameType:null,status:'loading',score:0,correct:0,total:0,attempts:0,at:Date.now()-31000}},recent:{organizerProgress:{activityId:reflection.activityId,type:'reflection',gameType:null,status:'loading',score:0,correct:0,total:0,attempts:0,at:Date.now()}}}};expect(api.summary(input)).toMatchObject({failed:1,loading:1});expect(api.retry(input)).toEqual(['stale']);});
});

describe('resource-delivery launch deadline',()=>{
 const start=host.indexOf('  useEffect(() => {\n    if (isTeacherMode) return;\n    const remote = sessionData?.interactiveOrganizer;',host.indexOf('const handleInteractiveOrganizerReady'));
 const end=host.indexOf('\n  }, [sessionData?.interactiveOrganizer?.type',start);
 const body=host.slice(start+'  useEffect(() => {'.length,end);
 const effect=d=>new Function('deps','with(deps){'+body+'}')(d);
 // Since 1d424a800 (2026-09-20) the deadline watches an arm for the resource that is OPEN; an arm
 // for another resource turns the watch off (the student may simply be reading something else).
 // 2026-12-14: 4f44d6326a makes a launching activity close the interactive map first
 // (setIsInteractiveMap(false) before setter(true)), so the effect needs that setter too.
 const launchDeps=(openId)=>{const timer={current:null};return {setIsInteractiveMap:vi.fn(),isTeacherMode:false,sessionData:{interactiveOrganizer:{type:'reflection',activityId:reflection.activityId,armedAt:1,resourceId:'kwl-1',retryUids:[]}},user:{uid:'s1'},generatedContent:{id:openId},lastSeenInteractiveArmRef:{current:null},lastSeenInteractiveRetryRef:{current:null},lastOrganizerProgressWriteRef:{},organizerLaunchTimerRef:timer,_clearOrganizerLaunchTimer:()=>{if(timer.current)clearTimeout(timer.current.timeout);timer.current=null;},writeInteractiveOrganizerLaunchStatus:vi.fn(),handleInteractiveOrganizerFailed:vi.fn(),getLiveOrganizerReadiness:()=>({ok:true}),_interactiveOrganizerSetters:{reflection:vi.fn()}};};
 it('keeps one timeout while resource delivery is stalled and permits a targeted retry',()=>{vi.useFakeTimers();const d=launchDeps('kwl-1');effect(d);expect(d._interactiveOrganizerSetters.reflection).toHaveBeenCalledWith(true);expect(d.setIsInteractiveMap).toHaveBeenCalledWith(false);vi.advanceTimersByTime(10000);effect(d);vi.advanceTimersByTime(6000);expect(d.handleInteractiveOrganizerFailed).toHaveBeenCalledTimes(1);expect(d.writeInteractiveOrganizerLaunchStatus).toHaveBeenCalledTimes(1);effect(d);expect(d.writeInteractiveOrganizerLaunchStatus).toHaveBeenCalledTimes(1);d.sessionData.interactiveOrganizer.retryUids=['s1'];d.sessionData.interactiveOrganizer.retryAt=200;effect(d);expect(d.writeInteractiveOrganizerLaunchStatus).toHaveBeenCalledTimes(2);vi.useRealTimers();});
 it('does not report a failed launch for a student reading another resource',()=>{vi.useFakeTimers();const d=launchDeps('other');effect(d);vi.advanceTimersByTime(20000);effect(d);vi.advanceTimersByTime(20000);expect(d.handleInteractiveOrganizerFailed).not.toHaveBeenCalled();expect(d._interactiveOrganizerSetters.reflection).not.toHaveBeenCalledWith(true);expect(d.setIsInteractiveMap).not.toHaveBeenCalled();d.generatedContent={id:'kwl-1'};effect(d);vi.advanceTimersByTime(16000);expect(d.handleInteractiveOrganizerFailed).toHaveBeenCalledTimes(1);vi.useRealTimers();});
});

describe('teacher organizer progress wording',()=>{
 // The dock now derives the progress state in the roster enrichment pass and builds the label later in the row
 // render, so run the two shipped pieces back to back.
 const dock=fs.readFileSync('view_live_session_dock_source.jsx','utf8');const begin=dock.indexOf('const rawOrganizerProgress ='),end=dock.indexOf('const needsAttention',begin);const lb=dock.indexOf('const organizerProgressLabel =',end),le=dock.indexOf('                          return (',lb);
 if(begin<0||end<0||lb<0||le<0)throw new Error('organizer progress code moved');
 const label=(progress)=>new Function('entry','activeOrganizer','normalizeLiveOrganizerProgress',dock.slice(begin,end)+dock.slice(lb,le)+';return organizerProgressLabel;')({organizerProgress:progress},{activityId:'organizer:active:1'},p=>p);
 const base={activityId:'organizer:active:1',type:'reflection',status:'complete',total:3,correct:0,attempts:2,at:Date.now()};
 it('shows reflection submission and revision without a correctness score',()=>{expect(label(base)).toBe('Reflection submitted · revision 2');});
 it('retains correctness counts for scored sorting activities',()=>{expect(label({...base,type:'outline',correct:3})).toBe('Organizer complete 3/3');});
 it('shows failed delivery consistently with the retry summary',()=>{expect(label({...base,status:'loading',at:Date.now()-31000})).toBe('Organizer failed to open');});
});

describe('private LAN reflection submission routing',()=>{
 it('uses the private API and adopts server revision without downloading',async()=>{const request=vi.fn().mockResolvedValue({reflection:{revision:4}}),h=harness({_alloLanConfig:()=>({}),_alloLanOrganizerRequest:request});const r=await h.submit(reflection);expect(r.ok).toBe(true);expect(r.revision).toBe(4);expect(request.mock.calls[0][1]).toBe('POST');expect(h.d.downloadSubmissionBackup).not.toHaveBeenCalled();expect(JSON.stringify(h.d.writeToSession.mock.calls)).not.toContain('My prior knowledge');});
 it('retains failed delivery for retry without claiming progress',async()=>{const h=harness({_alloLanConfig:()=>({}),_alloLanOrganizerRequest:vi.fn().mockRejectedValue(Error('Connection interrupted'))});expect(await h.submit(reflection)).toMatchObject({ok:false,message:'Connection interrupted'});expect(h.d.writeToSession).not.toHaveBeenCalled();expect(h.d.downloadSubmissionBackup).not.toHaveBeenCalled();});
 it('does not publish completion into a replacement class after a delayed LAN response',async()=>{let finish;const h=harness({_alloLanConfig:()=>({}),_alloLanOrganizerRequest:()=>new Promise(r=>finish=r)});const pending=h.submit(reflection);h.d.lastOrganizerProgressWriteRef.scope='new-session';finish({reflection:{revision:1}});expect((await pending).ok).toBe(false);expect(h.d.writeToSession).not.toHaveBeenCalled();});
});
