// Shared by the offline teacher page and the regression tests. All scoring uses the
// lesson's answer key, including when reopening a teacher record.
const MathEvidence=(()=>{
 const formats=['check','review'];
 const legacy='alloflow-math-studio/1',paired='alloflow-math-studio/2',version='alloflow-math-studio/3';
 const mixedVersion='alloflow-math-studio/4';
 const storyVersion='alloflow-math-studio/5';
 const maxAttempts=40;
 const defaultReadyTarget=4;
 function cleanReadyTarget(value){
  return Number.isInteger(value)&&value>=3&&value<=5?value:defaultReadyTarget;
 }
 function requireValue(ok,message='This teacher record is invalid or from another edition.'){
  if(!ok)throw new Error(message);
 }
 function day(date=new Date()){
  return [date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-');
 }
 function validDay(value){
  if(typeof value!=='string'||!/^20\d\d-\d\d-\d\d$/.test(value))return false;
  const d=new Date(value+'T00:00:00Z');
  return Number.isFinite(d.getTime())&&d.toISOString().slice(0,10)===value;
 }
 function plusDays(value,n){
  const d=new Date(value+'T00:00:00Z');
  d.setUTCDate(d.getUTCDate()+n);
  return d.toISOString().slice(0,10);
 }
 // A and B share the teaching history. Each has its own answers, observations and follow-up dates.
 function assessment(formSet){
  return {formSet,demo:'',transfer:'',later:'',laterDate:'',check:null,review:null,attempts:[],assisted:false,confirmed:false};
 }
 function fresh(l){
  return {...assessment('A'),other:assessment('B'),probes:l.probes.map(()=>0),guided:0,round:null,rounds:[]};
 }
 function series(p,set){return p.formSet===set?p:p.other}
 function changeSeries(p,set){
  requireValue(['A','B'].includes(set));
  if(p.formSet===set)return;
  const saved=assessment(p.formSet);
  for(const key of Object.keys(saved))saved[key]=p[key];
  Object.assign(p,p.other);p.other=saved;
 }
 function lessonFor(l,p){
  if(p.formSet!=='B'||l.formSet==='B')return l;
  requireValue(l.follow);
  return {...l,...l.follow,formSet:'B',paths:l.paths.map((path,i)=>({...path,values:l.follow.predictions[i]}))};
 }
 function hasEvidence(s){return Boolean(s.demo||s.transfer||s.assisted||s.attempts.length)}
 function started(p){
  return Boolean(p.probes.some(Boolean)||p.guided||p.formSet==='B'||hasEvidence(p)||hasEvidence(p.other)||p.round||p.rounds.length);
 }
 // Only compare independently attempted responses on the two current forms.
 // The predictions are prompts for an interview, never evidence of a particular strategy.
 function patterns(l,p){
  l=lessonFor(l,p);
  const hits=l.paths.map(()=>[]);
  let observed=0,other=0;
  if(!p.assisted)for(const form of formats){
   p[form]?.rows.forEach((r,i)=>{
    if(r.blank||r.helped)return;
    observed++;
    if(r.correct)return;
    const index=i+(form==='review'?5:0);
    const matches=l.paths.flatMap((path,j)=>path.values[index]===r.number?[j]:[]);
    if(matches.length===1)hits[matches[0]].push({form,i,index,number:r.number});
    else other++;
   });
  }
  return {hits,observed,other};
 }
 function startRound(l,p,path){
  requireValue(!p.round&&p.rounds.length<maxAttempts&&Number.isInteger(path)&&l.paths[path]);
  p.round={path,step:0,support:'',ratings:[]};
 }
 function advance(p,choice){
  const r=p.round;
  requireValue(r);
  if(r.step===0){requireValue(choice==='begin');r.step=1;return}
  if(choice==='model'){r.support='model';return}
  if(choice==='retry'){requireValue(r.support==='model');r.support='retry';return}
  if(choice==='access'){requireValue(!r.support);r.support='access';return}
  const prompted=r.support==='retry';
  requireValue(r.support!=='model'&&(
   choice==='unclear'||(prompted?choice==='after'||choice==='help':choice==='alone')));
  r.ratings.push(choice);r.support='';r.step++;
  if(r.step===5){
   p.rounds.push({date:day(),path:r.path,ratings:r.ratings});
   p.round=null;
  }
 }
 function restorePractice(l,p,entry){
  const {round,rounds}=entry;
  requireValue(Array.isArray(rounds)&&rounds.length<=maxAttempts);
  if(round!==null||rounds.length)requireValue(Boolean(l.pathKey)&&l.pathKey===entry.pathKey);
  function validate(r,count){
   requireValue([0,1].includes(r?.path)&&l.paths?.[r.path]&&Array.isArray(r.ratings)&&r.ratings.length===count);
   requireValue(r.ratings.every(v=>['alone','after','help','unclear'].includes(v)));
   return {path:r.path,ratings:r.ratings.slice()};
  }
  if(round!==null){
   requireValue(rounds.length<maxAttempts&&[0,1,2,3,4].includes(round?.step));
   requireValue(['','model','retry','access'].includes(round.support)&&(!round.support||round.step>0));
   p.round={...validate(round,Math.max(round.step-1,0)),step:round.step,support:round.support};
  }
  p.rounds=rounds.map(r=>{
   requireValue(validDay(r?.date));
   return {...validate(r,4),date:r.date};
  });
 }
 function parseResp(raw){
  if(typeof raw==='number')return Number.isFinite(raw)?{k:'num',v:raw}:null;
  const s=String(raw??'').trim().replace(/,/g,'').replace(/−/g,'-');
  if(!s||s.length>20)return null;
  if(/^[<=>]$/.test(s))return {k:'rel',v:s};
  const rem=s.match(/^(-?\d+)\s*[rR]\s*(\d+)$/);
  if(rem)return {k:'rem',q:Number(rem[1]),r:Number(rem[2])};
  const mix=s.match(/^(-?\d+)\s+(\d+)\s*\/\s*(\d+)$/);
  if(mix){const d=Number(mix[3]);if(!d)return null;const w=Number(mix[1]);return {k:'num',v:w+(w<0?-1:1)*(Number(mix[2])/d)}}
  const frac=s.match(/^(-?\d+)\s*\/\s*(\d+)$/);
  if(frac){const d=Number(frac[2]);if(!d)return null;return {k:'num',v:Number(frac[1])/d}}
  if(/^-?(?:\d+\.?\d*|\.\d+)$/.test(s))return {k:'num',v:Number(s)};
  return null;
 }
 function answersEqual(given,expected){
  if(typeof expected==='number'&&typeof given==='number')return given===expected;
  const g=parseResp(given),e=parseResp(expected);
  if(!g||!e||g.k!==e.k)return false;
  if(g.k==='rel')return g.v===e.v;
  if(g.k==='rem')return g.q===e.q&&g.r===e.r;
  return Math.abs(g.v-e.v)<1e-9;
 }
 function decodeAttempt(l,raw){
  requireValue(Array.isArray(raw)&&raw.length===6);
  const [form,kind,date,sid,answers,mask]=raw;
  requireValue(formats.includes(form)&&['paper','packet'].includes(kind));
  requireValue(validDay(date)||(kind==='packet'&&date===''));
  requireValue(typeof sid==='string'&&(kind==='paper'?sid==='':/^[0-9a-f]{64}$/.test(sid)));
  requireValue(Number.isInteger(mask)&&mask>=0&&mask<=31&&(!mask||kind==='paper'));
  requireValue(Array.isArray(answers)&&answers.length===5);
  const allowSigned=Boolean(l.nonWhole||l.items.some(it=>typeof it.n==='number'&&it.n<0));
  const allowText=Boolean(l.nonWhole||l.items.some(it=>typeof it.n==='string'));
  const rows=answers.map((number,i)=>{
   const expected=l.items[i+(form==='review'?5:0)].n;
   if(number!==null){
    if(typeof number==='string'){
     requireValue(allowText&&number.trim().length>0&&number.length<=20&&parseResp(number)!==null);
    }else{
     requireValue(Number.isSafeInteger(number)&&number<=99999999&&(allowSigned?number>=-99999999:number>=0));
    }
   }
   const helped=Boolean(mask&(1<<i));
   requireValue(!helped||number!==null);
   const correct=number!==null&&answersEqual(number,expected);
   return {number,blank:number===null,correct,helped};
  });
  const skips=rows.filter(x=>x.blank).length;
  const prompts=rows.filter(x=>x.helped).length;
  const right=rows.filter(x=>x.correct&&!x.helped).length;
  const missed=rows.flatMap((x,i)=>x.blank||x.correct?[]:[i+1]);
  const feedback=[
   missed.length?'Revisit '+(missed.length>1?'items ':'item ')+missed.join(', ')+'.':'',
   skips?'Check access for unanswered items.':'',
   prompts?'Prompted responses are listed separately.':'',
   right===5?'All five answered correctly.':''
  ].filter(Boolean).join(' ');
  return {formSet:l.formSet||'A',form,kind,date,sid,rows,skips,prompts,right,feedback};
 }
 function encodeAttempt(a){
  return [a.form,a.kind,a.date,a.sid,a.rows.map(r=>r.number),a.rows.reduce((m,r,i)=>m|(r.helped?1<<i:0),0)];
 }
 function setCurrent(p){
  for(const form of formats)p[form]=p.attempts.filter(a=>a.form===form).at(-1)||null;
  p.confirmed=false;p.assisted=false;p.later='';p.laterDate='';
 }
 function add(p,a){
  requireValue(a.formSet===p.formSet,'Choose the matching assessment series.');
  requireValue(p.attempts.length<maxAttempts,'This lesson has 40 entries. Save a record before starting a new series.');
  requireValue(!a.sid||![...p.attempts,...(p.other?.attempts||[])].some(x=>x.sid===a.sid),'This result has already been recorded.');
  // Preserve a teacher's caution about help on the other form until they explicitly change it.
  const assisted=p.assisted;
  p.attempts.push(a);setCurrent(p);p.assisted=assisted;
 }
 function remove(p,form){
  const pos=p.attempts.lastIndexOf(p[form]);
  if(pos>=0){
   const assisted=p.assisted;
   p.attempts.splice(pos,1);setCurrent(p);p.assisted=assisted&&p.attempts.length>0;
  }
 }
 function canConfirm(p){
  return Boolean(p.check&&p.review&&!p.check.prompts&&!p.review.prompts&&!p.check.skips&&!p.review.skips&&
   !(p.check.date&&p.review.date&&p.review.date<=p.check.date));
 }
 function plan(l,p,lessons,today=day(),options=null){
  const target=cleanReadyTarget(options&&options.readyTarget!=null?options.readyTarget:p.readyTarget);
  const action=(kind,title,note,tab,due='')=>({kind,title,note,tab,due});
  const access=()=>action('access','Check access','Some items are unanswered. Offer a different way to respond before drawing a conclusion.',3);
  const unclear=p.probes.indexOf(3),needs=p.probes.indexOf(2);
  if(unclear>=0)return action('access','Clarify the response','Try the starting question again in a familiar response mode. '+l.probes[unclear].ask,0);
  if(needs>=0)return action('support','Revisit a prerequisite',l.probes[needs].repair,0);
  if(p.check?.skips||p.review?.skips)return access();
  if(p.round)return action('practice','Continue reteaching',l.paths[p.round.path].title+' · Resume the saved practice step. This does not change check scores.',6);
  if(p.assisted||p.check?.prompts||p.review?.prompts)return action('support','Fade the prompt','The check included teaching help. Observe a new independent example before deciding.',6);
  if(p.demo==='help')return action('support','Repeat without help','Guide the difficult step, interleave an easier problem and ask for a new demonstration.',1);
  if(!p.check){
   if(p.formSet==='B'&&!p.demo&&!p.review)return action('demo','Observe a fresh strategy','Use the Series B demonstration before collecting the new check. Keep earlier scores in Series A.',1);
   if(!p.demo&&!p.review){
    if(!p.probes.every(x=>x===1))return action('start','Check readiness','Ask the starting questions one at a time. Keep unclear responses separate.',0);
    return action('teach','Teach the lesson','Model a worked example, guide each move and fade the picture. Ask the learner to explain another example.',1);
   }
   return action('check','Collect a check','Give the independent check after teaching. Practice does not contribute to this score.',2);
  }
  if(p.check.right<target)return action('support','Reteach a step','Ask the learner to explain a missed problem. Model the first step that was difficult.',6);
  if(!p.review){
   const due=p.check.date?plusDays(p.check.date,1):'';
   return action('review',due&&due>today?'Review later':'Give the review','Give the review on a later day. Include an older skill orally before starting.',2,due);
  }
  if(!canConfirm(p))return action('review','Check the dates','The review date must follow the check date. Give another review on a later day.',3,plusDays(p.check.date,1));
  if(p.review.right<target)return action('support','Rebuild recall','Return to the guided example. Mix in a previously learned problem and check again later.',6);
  if(!p.confirmed)return action('confirm','Verify conditions','Confirm that both checks were independent, from the same learner and on different days.',3);
  if(p.demo!=='alone')return action('demo','Observe the strategy','Ask for a fresh demonstration. A correct total alone cannot show the strategy used.',1);
  if(p.transfer==='help'||p.transfer==='unclear')return action('transfer','Revisit the story','Read the story aloud or act it out. Ask what each quantity means. Record what the learner can show.',1);
  if(p.later==='help'||p.later==='unclear')return action('support','Review the later example','Check access, rebuild the representation and try a different context before moving on.',4);
  const next=lessons.filter(x=>x.probes.some(t=>t.skill===l.id));
  const note=(next.length?'Consider a readiness check for '+next.map(x=>x.title).join(' or ')+'.':'Try a different story or representation.')+' Keep an older example in the next warm-up.';
  const due=p.review.date?plusDays(p.review.date,7):'';
  if(!p.later&&due&&due<=today)return action('later','Try a later example','Ask a question in a new context before showing the solution. This unscored conversation checks retention.',5,due);
  return action('extend','Consider the next skill',note,0,p.later?'':due);
 }
 function storeAssessment(p){
  return {demo:p.demo,transfer:p.transfer,attempts:p.attempts.map(encodeAttempt),
   assisted:p.assisted,confirmed:p.confirmed,later:p.later,laterDate:p.laterDate};
 }
 function serialize(lessons,progress,profile,current){
  return {
   version:profile.stories?storyVersion:profile.mixed?mixedVersion:version,
   ...(profile.mixed?{mixed:profile.mixed}:{}),
   ...(profile.stories?{stories:profile.stories}:{}),
   ...(profile.readyTarget!==undefined?{readyTarget:cleanReadyTarget(profile.readyTarget)}:{}),
   series:profile.series,match:profile.match,focus:lessons[current].id,
   lessons:lessons.flatMap((l,i)=>{
    const p=progress[i],b=series(p,'B');
    return started(p)?[{
     id:l.id,key:l.key,probes:p.probes,guided:p.guided,formSet:p.formSet,...storeAssessment(series(p,'A')),
     follow:p.formSet==='B'||hasEvidence(b)?{key:l.followKey,...storeAssessment(b)}:null,
     round:p.round,rounds:p.rounds,pathKey:l.pathKey
    }]:[];
   })
  };
 }
 function restoreAssessment(l,p,entry,match,seen){
  requireValue(['','unknown','alone','help'].includes(entry.demo));
  requireValue([entry.transfer,entry.later].every(v=>['','alone','help','unclear'].includes(v)));
  p.demo=entry.demo;p.transfer=entry.transfer;
  requireValue(Array.isArray(entry.attempts)&&entry.attempts.length<=maxAttempts);
  for(const raw of entry.attempts){
   const result=decodeAttempt(l,raw);
   if(result.kind==='packet'){
    requireValue(match&&!seen.has(result.sid));seen.add(result.sid);
   }
   add(p,result);
  }
  requireValue(typeof entry.assisted==='boolean'&&typeof entry.confirmed==='boolean');
  requireValue(!entry.confirmed||(canConfirm(p)&&!entry.assisted));
  p.assisted=entry.assisted;p.confirmed=entry.confirmed;
  requireValue(entry.later?validDay(entry.laterDate)&&p.review&&p.confirmed&&(!p.review.date||entry.laterDate>=plusDays(p.review.date,7)):entry.laterDate==='');
  p.later=entry.later;p.laterDate=entry.laterDate;
 }
 function restore(lessons,record,readMixed,readStories){
  requireValue([legacy,paired,version,mixedVersion,storyVersion].includes(record?.version)&&typeof record.series==='string'&&/^[a-f0-9]{32}$/.test(record.series));
  const stories=record.version===storyVersion;
  const mixed=record.version===mixedVersion||(stories&&'mixed' in record);
  requireValue(stories?typeof readStories==='function':!('stories' in record));
  requireValue(mixed?typeof readMixed==='function':!('mixed' in record));
  requireValue(typeof record.match==='string'&&(record.match===''||/^[a-f0-9]{64}$/.test(record.match)));
  const current=lessons.findIndex(l=>l.id===record.focus);
  requireValue(current>=0&&Array.isArray(record.lessons)&&record.lessons.length<=lessons.length);
  const ids=new Set(),seen=new Set(),progress=lessons.map(fresh);
  for(const entry of record.lessons){
   const i=lessons.findIndex(l=>l.id===entry?.id),l=lessons[i],p=progress[i];
   requireValue(l&&!ids.has(i)&&entry.key===l.key);ids.add(i);
   requireValue(Array.isArray(entry.probes)&&entry.probes.length===l.probes.length&&entry.probes.every(n=>[0,1,2,3].includes(n)));
   requireValue(Number.isInteger(entry.guided)&&entry.guided>=0&&entry.guided<2**l.guide.steps.length);
   p.probes=entry.probes.slice();p.guided=entry.guided;
   restoreAssessment(l,p,entry,record.match,seen);
   if(record.version===version||mixed||stories){
    if(entry.follow!==null){
     requireValue(l.followKey&&entry.follow?.key===l.followKey);
     restoreAssessment(lessonFor(l,p.other),p.other,entry.follow,record.match,seen);
    }else requireValue(entry.formSet==='A');
    changeSeries(p,entry.formSet);
   }else requireValue(!('formSet' in entry||'follow' in entry));
   if(record.version!==legacy)restorePractice(l,p,entry);
   else requireValue(!('round' in entry||'rounds' in entry));
  }
  const profile={series:record.series,match:record.match};
  if('readyTarget' in record){
   requireValue(Number.isInteger(record.readyTarget)&&record.readyTarget>=3&&record.readyTarget<=5);
   profile.readyTarget=record.readyTarget;
  }
  if(mixed)profile.mixed=readMixed(record.mixed);
  if(stories)profile.stories=readStories(record.stories);
  return {current,progress,profile};
 }
 const RESULT_COLUMNS=['format','session_id','packet_id','packet_version','form','mode','learner','started_local','finished_local','duration_s',
  'item_n','item_id','activity','activity_title','scored','word','target','responses','correct','first_try','tries','time_ms','supports','flag'];
 const SKILL_DIAG={
  signedOps:'diag_sign_error',
  fractionOps:'diag_frac_add_den',makeWhole:'diag_frac_add_den',equivalent:'diag_frac_add_den',equivalentScale:'diag_frac_add_den',
  mixedImproper:'diag_frac_add_den',compareHalf:'diag_frac_add_den',half:'diag_frac_add_den',quarters:'diag_frac_add_den',fraction:'diag_frac_add_den',
  decimalAdd:'diag_decimal_place',decimalSubtract:'diag_decimal_place',tenths:'diag_decimal_place',
  linearEq:'diag_eq_inverse',box:'diag_eq_inverse',factor:'diag_eq_inverse',
  trade:'diag_regroup_carry',regroupAdd:'diag_regroup_carry',carryPlaces:'diag_regroup_carry',bridge:'diag_regroup_carry',columns:'diag_regroup_carry',wideAdd:'diag_regroup_carry',
  unbundle:'diag_regroup_borrow',regroupSubtract:'diag_regroup_borrow',tradePlaces:'diag_regroup_borrow',crossZeros:'diag_regroup_borrow',back:'diag_regroup_borrow',columnSubtract:'diag_regroup_borrow',wideSubtract:'diag_regroup_borrow',
  ratioRate:'diag_ratio_scale',
  shareRemainders:'diag_remainder_drop',shareThreeDigit:'diag_remainder_drop',shareTens:'diag_remainder_drop',shareTrade:'diag_remainder_drop',share:'diag_remainder_drop',startDivide:'diag_remainder_drop',missingGroups:'diag_remainder_drop',
  areaTwoDigit:'diag_area_partial',splitTimes:'diag_area_partial',fiveGroups:'diag_area_partial',groups:'diag_area_partial'
 };
 function csvCell(value){
  let cell=value==null?'':String(value);
  if(typeof value==='string'&&/^(?:[\t\r\n\v\f\u00A0\uFEFF ]*[=+\-@|]|[\t\r\n])/.test(cell))cell="'"+cell;
  return '"'+cell.replace(/"/g,'""')+'"';
 }
 function masteryTier(l,p,lessons,today=day(),options=null){
  const task=plan(l,p,lessons,today,options);
  if(task.kind==='access')return 'access';
  if(task.kind==='extend'||task.kind==='later')return 'ready';
  if(task.kind==='support'||task.kind==='practice')return 'reteach';
  return 'developing';
 }
 function itemDiagnostics(l,p,attempt,itemIdx){
  const row=attempt.rows[itemIdx];
  if(!row||row.blank||row.correct)return [];
  const tokens=[];
  const baseDiag=SKILL_DIAG[l.id];
  if(baseDiag)tokens.push(baseDiag);
  try{
   const pat=patterns(l,p);
   pat.hits.forEach((list,pathIdx)=>{
    if(list.some(h=>h.form===attempt.form&&h.i===itemIdx)){
     const tok='diag_studio_path_'+pathIdx;
     if(!tokens.includes(tok))tokens.push(tok);
    }
   });
  }catch{}
  return tokens;
 }
 function resultsCsvPayload(lessons,progress,profile,opts={}){
  const today=opts.today||day();
  const seriesHex=String(profile?.series||'00000000').replace(/[^a-f0-9]/gi,'').slice(0,8)||'00000000';
  const learner=String(opts.learner||profile?.studentCode||'').trim().replace(/[\r\n\t]+/g,' ').slice(0,40)||('Studio-'+seriesHex.slice(0,6));
  const indices=Number.isInteger(opts.lessonIndex)&&!opts.allLessons?[opts.lessonIndex]:lessons.map((_,i)=>i);
  const dataLines=[],summaries=[],sessions=[];
  for(const idx of indices){
   const baseLesson=lessons[idx],p=progress[idx];
   if(!baseLesson||!p)continue;
   const seriesList=[series(p,'A'),series(p,'B')];
   for(const sp of seriesList){
    if(!sp.check&&!sp.review)continue;
    const l=sp.formSet==='B'?lessonFor(baseLesson,sp):baseLesson;
    const tier=masteryTier(l,sp,lessons,today,profile);
    for(const form of formats){
     const attempt=sp[form];
     if(!attempt)continue;
     const attemptPos=sp.attempts.filter(a=>a.form===form).indexOf(attempt)+1;
     const sid=('studio-'+seriesHex+'-'+l.id+'-'+attempt.formSet.toLowerCase()+'-'+form+'-'+Math.max(1,attemptPos)).slice(0,64);
     const packetId='math-studio-'+l.id;
     const formCode=attempt.formSet+'-'+form;
     const stamp=(attempt.date||today)+'T00:00:00';
     const offset=form==='review'?5:0;
     const sessionRows=[];
     for(let i=0;i<5;i++){
      const item=l.items[offset+i],r=attempt.rows[i];
      const ok=Boolean(r&&r.correct&&!r.helped);
      const blank=Boolean(!r||r.blank);
      const diags=itemDiagnostics(l,sp,attempt,i);
      const supParts=['skill:'+l.id,'tier:'+tier,'series:'+attempt.formSet,'form:'+form];
      if(r?.helped)supParts.push('prompted');
      for(const d of diags)supParts.push(d);
      const flag=blank?'skipped':r?.helped?'prompted':'';
      const cells=[
       'alloflow-packet-result/1',sid,packetId,'1',formCode,'check',learner,stamp,stamp,'0',
       String(i+1),l.id+'_'+attempt.formSet.toLowerCase()+'_'+form+'_'+(i+1),
       'math_studio_check',l.title,'1',String(item.q||''),String(item.n??''),
       blank?'':String(r.number??''),ok?'1':'0',ok?'1':'0',blank?'0':'1','0',
       supParts.join(';').slice(0,200),flag
      ];
      const line=cells.map(csvCell).join(',');
      sessionRows.push(line);
      dataLines.push(line);
     }
     summaries.push([
      '#summary',sid,'title='+l.title,'skill_id='+l.id,'mastery_tier='+tier,'score='+attempt.right+'/5','strand='+(l.strand||'')
     ].map(csvCell).join(','));
     sessions.push({
      sessionId:sid,packetId,form:formCode,skillId:l.id,skillTitle:l.title,masteryTier:tier,
      score:attempt.right,possible:5,prefix:[packetId,'1',formCode,sid].join('|'),rows:sessionRows
     });
    }
   }
  }
  const header=RESULT_COLUMNS.map(csvCell).join(',');
  const lines=[header,...dataLines,...summaries];
  const integrityBase=sessions.length===1?(sessions[0].prefix+'\n'+sessions[0].rows.join('\n')):'';
  return {csv:lines.join('\n')+'\n',sessions,integrityBase};
 }
 async function defaultSha256(text){
  if(typeof globalThis!=='undefined'&&globalThis.crypto&&globalThis.crypto.subtle&&typeof TextEncoder!=='undefined'){
   const digest=await globalThis.crypto.subtle.digest('SHA-256',new TextEncoder().encode(text));
   return Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,'0')).join('');
  }
  if(typeof require==='function'){
   try{return require('node:crypto').createHash('sha256').update(text).digest('hex')}catch{}
  }
  return '';
 }
 async function resultsCsv(lessons,progress,profile,opts={}){
  const payload=resultsCsvPayload(lessons,progress,profile,opts);
  if(payload.integrityBase){
   const hashFn=typeof opts.sha256==='function'?opts.sha256:defaultSha256;
   const hex=await hashFn(payload.integrityBase);
   if(hex)payload.csv+=['#integrity','sha256',hex].map(csvCell).join(',')+'\n';
  }
  return payload;
 }
 return {day,validDay,plusDays,defaultReadyTarget,cleanReadyTarget,fresh,started,hasEvidence,changeSeries,series,lessonFor,patterns,startRound,advance,decodeAttempt,add,remove,canConfirm,plan,serialize,restore,RESULT_COLUMNS,SKILL_DIAG,csvCell,masteryTier,itemDiagnostics,resultsCsvPayload,resultsCsv};
})();
if(typeof module==='object'&&module.exports)module.exports=MathEvidence;
