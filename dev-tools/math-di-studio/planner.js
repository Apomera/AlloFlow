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
   const secHref=typeof secondaryBridgeHref==='function'?secondaryBridgeHref(l):'';
   if(secHref)next.push('<a class="link main" href="'+secHref+'" target="_blank" rel="noopener">Continue in Secondary Math ↗</a>');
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
  (typeof secondaryBridgeCard==='function'?secondaryBridgeCard(l):'')+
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
function buildThreeSessionPlan(l,p){
 const prevIdx=typeof prior==='function'?prior(l):-1;
 const prevTitle=prevIdx>=0&&data[prevIdx]?data[prevIdx].title:'a familiar prior skill';
 const nextLessons=data.filter(s=>s.probes&&s.probes.some(t=>t.skill===l.id));
 const sec=typeof secondaryBridge==='function'?secondaryBridge(l):null;
 const nextTarget=nextLessons.length?nextLessons.map(s=>s.title).join(' or '):(sec?('Secondary Math: '+sec.title):'a fresh mixed-review story');
 const target=typeof readyTarget==='function'?readyTarget():4;
 return {
  title:'3-session small-group intervention plan · '+l.title,
  strand:l.strand||'Math',
  series:p.formSet||'A',
  sessions:[
   {
    num:1,
    heading:'Session 1 · Concrete model & guided routine (15 min)',
    detail:'Warm up on '+prevTitle+' (2 min). Model '+l.model.q+' with concrete objects or drawings (I do), run choral steps on '+l.guide.q+' (We do), then check 1 fresh try ('+l.solo.q+') without cues.'
   },
   {
    num:2,
    heading:'Session 2 · Representational practice & Series '+p.formSet+' check (15 min)',
    detail:'Run paired practice ('+l.id+'-pairs.html) or Small-Group Mode (Groups.html#'+l.id+') targeting error repair, apply to the story problem, then give the untimed 5-item Independent Check ('+l.id+'-check'+(p.formSet==='B'?'-b':'')+'.html).'
   },
   {
    num:3,
    heading:'Session 3 · Cumulative review, delayed check & next step (15 min)',
    detail:'Begin with 2 cumulative warm-up items from '+prevTitle+', give the Delayed Review on a separate day ('+l.id+'-review'+(p.formSet==='B'?'-b':'')+'.html), and if students reach '+target+' of 5 independently with a strategy explanation, move to '+nextTarget+'.'
   }
  ]
 };
}
function mountThreeSessionPlan(host,l,p){
 if(!host||typeof document==='undefined')return;
 const old=host.querySelector('#three-session-plan');
 if(old)old.remove();
 const plan3=buildThreeSessionPlan(l,p);
 const sec=document.createElement('section');
 sec.id='three-session-plan';
 sec.className='focusBox three-session-plan gap';
 sec.setAttribute('aria-labelledby','plan3-title');

 const kicker=document.createElement('small');
 kicker.textContent='Small-group intervention roadmap · Series '+plan3.series;
 sec.appendChild(kicker);

 const h3=document.createElement('h3');
 h3.id='plan3-title';
 h3.textContent=plan3.title;
 sec.appendChild(h3);

 const note=document.createElement('p');
 note.className='muted';
 note.textContent='Use with 2 to 6 students working on the same skill. Keep practice separate from independent check scores.';
 sec.appendChild(note);

 const grid=document.createElement('div');
 grid.className='three-session-grid';
 plan3.sessions.forEach(s=>{
  const card=document.createElement('article');
  card.className='three-session-card';
  const ch=document.createElement('h4');
  ch.textContent=s.heading;
  const cp=document.createElement('p');
  cp.textContent=s.detail;
  card.append(ch,cp);
  grid.appendChild(card);
 });
 sec.appendChild(grid);

 const actions=document.createElement('div');
 actions.className='row';

 const printBtn=document.createElement('button');
 printBtn.type='button';
 printBtn.className='main';
 printBtn.setAttribute('data-act','pl-print-3session');
 printBtn.textContent='Print 3-session plan';
 actions.appendChild(printBtn);

 const grpLink=document.createElement('a');
 grpLink.className='link';
 grpLink.href='Groups.html#'+l.id;
 grpLink.target='_blank';
 grpLink.rel='noopener';
 grpLink.textContent='Open small-group mode ↗';
 actions.appendChild(grpLink);

 const wsLink=document.createElement('a');
 wsLink.className='link';
 wsLink.href='Worksheets.html#'+l.id+'/plan';
 wsLink.target='_blank';
 wsLink.rel='noopener';
 wsLink.textContent='Plan printable worksheet ↗';
 actions.appendChild(wsLink);

 sec.appendChild(actions);
 host.appendChild(sec);
}
function printThreeSessionPlan(l,p){
 const paperEl=el('paper');
 if(!paperEl)return;
 const plan3=buildThreeSessionPlan(l,p);
 paperEl.replaceChildren();

 const kicker=document.createElement('small');
 kicker.textContent='AlloFlow Packets · Teacher copy · Record '+profile.series.slice(0,6)+' · '+ev.day();
 const h1=document.createElement('h1');
 h1.textContent=plan3.title;
 const meta=document.createElement('p');
 meta.textContent='Strand: '+plan3.strand+' · Series '+plan3.series+' · Goal: '+(l.goal||'');
 paperEl.append(kicker,h1,meta);

 plan3.sessions.forEach(s=>{
  const item=document.createElement('section');
  item.className='paper-item';
  const h2=document.createElement('h2');
  h2.textContent=s.heading;
  const desc=document.createElement('p');
  desc.textContent=s.detail;
  const notes=document.createElement('p');
  notes.textContent='Students / notes: ______________________________________________________';
  item.append(h2,desc,notes);
  paperEl.appendChild(item);
 });
 window.print();
}
function printPlan(){
 const rows=planRows();
 setSafeDom(el('paper'),'<small>Teacher copy · Record '+profile.series.slice(0,6)+'</small><h1>Teaching plan · '+ev.day()+'</h1>'+
  (rows.length?rows:[{l:data[current],p:progress[current],task:ev.plan(data[current],progress[current],data)}]).map(({l,p,task})=>
   '<section class="paper-item"><h2>'+l.title+' · Series '+p.formSet+' · '+task.title+'</h2><p>'+task.note+(task.due?' Suggested day · '+task.due:'')+'</p>'+
   '<p>Check · '+score(p.check)+' &nbsp; Review · '+score(p.review)+'</p>'+
   '<p>Strategy · '+outcomeLabel(p.demo)+' &nbsp; Story · '+outcomeLabel(p.transfer)+' &nbsp; Later · '+outcomeLabel(p.later)+'</p>'+
   (p.rounds.length?'<p>Latest practice · '+l.paths[p.rounds.at(-1).path].title+' · '+roundAdvice(p.rounds.at(-1))+'</p>':'')+
   (task.kind==='later'?'<p>'+l.later.question+' ('+l.later.answer+')</p>':'')+'</section>').join('')+storyOverview(true)+mixOverview(true));
 window.print();
}
registerActions({
 'pl-probe':(_,arg)=>{const [i,v]=String(arg||'').split('|');chooseProbe(Number(i),Number(v))},
 'pl-prereq':(_,arg)=>openPrerequisite(Number(arg)),
 'pl-library':()=>el('library')?.focus(),
 'pl-later':(_,arg)=>recordLater(arg),
 'pl-retry-later':()=>retryLater(),
 'pl-print':()=>printPlan(),
 'pl-print-3session':()=>printThreeSessionPlan(activeLesson(),progress[current])
});
