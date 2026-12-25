const returnPath=[];
function openPrerequisite(i){
 const next=data.findIndex(x=>x.id===data[current].probes[i].skill);
 if(next<0)return;
 returnPath.push(current);
 selectLesson(next);
}
function goBack(){
 const target=returnPath.pop();
 if(target!==undefined)selectLesson(target);
}
function chooseProbe(i,value){
 const p=progress[current];
 p.probes[i]=p.probes[i]===value?0:value;
 render();
 el('probe-'+i+'-'+value).focus();
}
function skillChecks(l,p){
 const checks=l.probes.map((x,i)=>{
  const target=data.find(t=>t.id===x.skill),v=p.probes[i];
  const controls=['Independent','Needs support','Unclear'].map((s,j)=>
   '<button type="button" id="probe-'+i+'-'+(j+1)+'" aria-pressed="'+(v===j+1)+'" data-act="pl-probe" data-arg="'+i+'|'+(j+1)+'">'+s+'</button>').join('');
  let repair='';
  if(v===2)repair='<div class="note"><p>'+x.repair+'</p>'+(target?button('Try '+target.title,'pl-prereq',false,i):'Use new objects and check again.')+'</div>';
  if(v===3)repair='<div class="note">Offer pointing, a drawing, speech or AAC. Repeat without a math hint. Leave this unclear if the learner cannot show a response yet.</div>';
  return '<div class="probe" role="group" aria-labelledby="ask-'+i+'"><h3 id="ask-'+i+'">'+(i+1)+'. '+x.ask+'</h3>'+
   '<p class="muted">Listen or look for · '+x.expected+'</p><div class="row">'+controls+'</div>'+repair+'</div>';
 }).join('');
 const ready=p.probes.every(x=>x===1),support=p.probes.includes(2),unclear=p.probes.includes(3);
 const intro=unclear?'Try another response method':support?'Teach the missing step':ready?'Ready to teach':'Check each skill';
 const note=unclear?'Check access first. An unclear response cannot tell you what needs teaching.':
  support?'Follow the prompt under the question. Return here and ask again with different numbers.':
  ready?'Model the idea. Signal for a group response, then listen to one learner privately.':
  'Ask one question at a time. Pause before giving a signal. Keep answers off the shared screen. Select the same rating again to clear it.';
 return '<div class="entry-grid"><section><small>Starting skills</small><h2 tabindex="-1">Ask before modeling</h2>'+checks+
  '</section><aside><small>Teacher decision</small><h2>'+intro+'</h2><p>'+note+'</p>'+
  '<div class="meter" aria-hidden="true">'+p.probes.map(v=>'<i class="state-'+v+'"></i>').join('')+'</div>'+
  '<p class="muted">'+p.probes.filter(Boolean).length+' of '+p.probes.length+' observations recorded</p>'+
  button('Teach '+l.title,'t-tab',true,'1')+
  '<div class="focusBox"><b>Goal</b><p>'+l.goal+'</p></div>'+
  button('View lesson library','pl-library')+'</aside></div>';
}
function recordLater(v){
 const p=progress[current],l=data[current];
 const outcome=ev.plan(l,{...p,later:''},data);
 if(outcome.kind!=='later')return;
 p.later=v;p.laterDate=ev.day();
 render();focusTitle();
}
function retryLater(){
 const p=progress[current];
 if(!confirm('Clear the later observation and reopen the question? The two scored forms will stay unchanged.'))return;
 p.later='';p.laterDate='';render();focusTitle();
}
function changeTransfer(v){progress[current].transfer=v;stage(4)}
function guidedRepair(){
 progress[current].guided|=1<<promptIndex;
 stage(1,promptIndex,true);
}
function guideNote(l,p){
 if(!p.guided)return '';
 return '<details><summary>Guided steps that needed another model</summary><ol>'+
  l.guide.steps.map((s,i)=>p.guided&(1<<i)?'<li value="'+(i+1)+'">'+s.question+' '+s.repair+'</li>':'').join('')+
  '</ol><p class="muted">These prompts are part of teaching. They do not reduce the independent score.</p></details>';
}
function planDetail(l,p,i){
 const task=ev.plan(l,p,data);
 const display=day=>day?' · '+day:'';
 let action;
 if(task.kind==='later'){
  action='<blockquote>'+l.later.question+'</blockquote><details><summary>Teacher answer</summary>'+l.later.answer+
   '. '+(l.later.prompt||'Ask how the student knows.')+'</details>'+
   row(...['alone','help','unclear'].map((v,n)=>button(['Independent','Needed help','Unclear'][n],'pl-later',n===0,v)));
 }else{
  const destination={demo:2,transfer:3};
  const dest=destination[task.kind];
  action=button('Open '+names[task.tab],'t-lesson-tab',true,i+'|'+task.tab+(dest!==undefined?'|'+dest:''));
  if(task.kind==='extend'){
   const next=data.flatMap((s,j)=>s.probes.some(t=>t.skill===l.id)?[button(s.title,'t-lesson-tab',false,j+'|0')]:[]);
   if(next.length)action=row(...next);
  }
 }
 return '<section class="plan-focus"><small>'+l.title+' · Series '+p.formSet+'</small><h2 tabindex="-1">'+task.title+'</h2><p>'+task.note+'</p>'+
  (task.due?'<p class="when">'+(task.kind==='extend'?'Suggested later conversation':'Suggested day')+' · '+task.due+'</p>':'')+
  action+'<div class="snapshots">'+['check','review'].map(k=>'<div><strong>'+formName(k)+'</strong>'+display(p[k]?.date)+'<br>'+score(p[k])+'</div>').join('')+'</div>'+
  '<p class="muted gap">Strategy · '+outcomeLabel(p.demo)+' &nbsp; Story · '+outcomeLabel(p.transfer)+'</p>'+
  (p.later?'<p>Later conversation · '+p.laterDate+' · '+outcomeLabel(p.later)+'</p>'+button('Reopen later question','pl-retry-later'):'')+
  (p.round&&task.tab!==6?button('Resume reteaching','t-tab',false,'6'):'')+
  (p.rounds.length?'<div class="practice-report"><small>Latest practice · '+p.rounds.at(-1).date+'</small><p>'+roundAdvice(p.rounds.at(-1))+'</p>'+followAction(p)+'</div>':'')+
  storyPlan(l.id,task.kind==='transfer'||p.later==='help'||p.later==='unclear')+mixPlanNote(l.id)+guideNote(l,p)+historyList(p)+pathHistory(l,p)+'</section>';
}
function planRows(){
 const state=data.flatMap((l,i)=>{
  const p=progress[i];
  if(!ev.started(p))return [];
  const task=ev.plan(l,p,data);
  const waiting=task.due&&task.due>ev.day();
  return [{i,l:activeLesson(i),p,task,rank:waiting?3:task.kind==='extend'?2:task.due?0:1}];
 });
 return state.sort((a,b)=>a.rank-b.rank||(a.task.due||'').localeCompare(b.task.due||'')||a.i-b.i);
}
function planner(l,p){
 const rows=planRows();
 const entries=rows.map(({l,i,task})=>'<button type="button" class="plan-entry" '+(current===i?'aria-current="true"':'')+' data-act="t-lesson-tab" data-arg="'+i+'|5">'+
  '<b>'+l.title+'</b><span>Series '+progress[i].formSet+' · '+task.title+(task.due?' · '+task.due:'')+'</span></button>').join('');
 return '<div class="entry-grid">'+planDetail(l,p,current)+'<aside><small>Record '+profile.series.slice(0,6)+'</small><h2>Lessons in progress</h2>'+
  (entries||'<p>Start with a readiness observation or enter results. This list will show what needs attention.</p>')+storyOverview()+mixOverview()+
  '<p class="muted gap">Check on a later day. After a successful review, a new story becomes available seven days later. These are planning prompts only.</p>'+
  row(button('Save record','t-download',true),button('Print plan','pl-print'))+
  '<details><summary>How to resume</summary><p>Save the JSON file in an approved location and reopen it with Resume record. It contains response data, dates and a learner matching value. The record is unencrypted. It excludes the original learner code.</p><p>Use one record per learner. Keep the same code in student files. The latest attempt on each form drives the plan. No reminders are sent.</p></details></aside></div>';
}
function printPlan(){
 const rows=planRows();
 el('paper').innerHTML='<small>Teacher copy · Record '+profile.series.slice(0,6)+'</small><h1>Teaching plan · '+ev.day()+'</h1>'+
  (rows.length?rows:[{l:data[current],p:progress[current],task:ev.plan(data[current],progress[current],data)}]).map(({l,p,task})=>
   '<section class="paper-item"><h2>'+l.title+' · Series '+p.formSet+' · '+task.title+'</h2><p>'+task.note+(task.due?' Suggested day · '+task.due:'')+'</p>'+
   '<p>Check · '+score(p.check)+' &nbsp; Review · '+score(p.review)+'</p>'+
   '<p>Strategy · '+outcomeLabel(p.demo)+' &nbsp; Story · '+outcomeLabel(p.transfer)+' &nbsp; Later · '+outcomeLabel(p.later)+'</p>'+
   (p.rounds.length?'<p>Latest practice · '+l.paths[p.rounds.at(-1).path].title+' · '+roundAdvice(p.rounds.at(-1))+'</p>':'')+
   (task.kind==='later'?'<p>'+l.later.question+' ('+l.later.answer+')</p>':'')+'</section>').join('')+storyOverview(true)+mixOverview(true);
 window.print();
}
registerActions({
 'pl-probe':(_,arg)=>{const [i,v]=String(arg||'').split('|');chooseProbe(Number(i),Number(v))},
 'pl-prereq':(_,arg)=>openPrerequisite(Number(arg)),
 'pl-library':()=>el('library')?.focus(),
 'pl-later':(_,arg)=>recordLater(arg),
 'pl-retry-later':()=>retryLater(),
 'pl-print':()=>printPlan()
});
