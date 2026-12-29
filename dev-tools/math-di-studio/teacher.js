document.body.className='teacher';
let current=0,tab=0,step=0,promptIndex=0,repair=false,revision=0;
const progress=data.map(ev.fresh);
const names=['Find a start','Teach','Student files','Review results','Small group','Next steps','Reteach','Progress','Mixed review','Story lab'];
const steps=['I do','We do','Fresh try','Apply','Review'];
const prior=l=>data.findIndex(x=>x.id===l.prior);
const choices=(list,i)=>list.map((s,j)=>'<option value="'+j+'" '+(j===i?'selected':'')+'>'+s+'</option>').join('');
function selectLesson(i,t=0){workspace=null;mixDraft=null;mixFinished=false;current=i;tab=t;step=0;promptIndex=0;repair=false;render();focusTitle()}
function stage(i,k=0,r=false){if(i!==1||(!k&&!r))workspace=null;step=i;promptIndex=k;repair=r;render();focusTitle()}
function recommend(l,p){return ev.plan(l,p,data,undefined,profile).note}
function readyTarget(){return ev.cleanReadyTarget(profile.readyTarget)}
function changeReadyTarget(v){profile.readyTarget=ev.cleanReadyTarget(Number(v));updateAdvice()}
function toggleTools(elm){
 const open=elm.getAttribute('aria-expanded')!=='true';
 elm.setAttribute('aria-expanded',String(open));
}
function render(){
 revision++;
 const l=activeLesson(),p=progress[current];
 if(tab===8)prepareMix(l);
 setSafeDom(el('actions'),row(
  '<a class="link" href="'+(tab===9?storyLink(l.id):tab===8?mixBoardLink():tab===6&&p.round?projectPair(l,p.round.path):'Board.html#'+l.id+(p.formSet==='B'?'/b':''))+'" target="_blank" rel="noopener">Class board ↗</a>',
  button('Save record','downloadRecord()'),
  '<button class="more-tools" aria-expanded="false" aria-controls="more-actions" onclick="toggleTools(this)">More ▾</button>',
  '<div id="more-actions">'+button('Print guide','printLesson()')+
  button('Resume record',"el('resume').click()")+
  button('Clear session','resetAll()')+'</div>',
  '<input id="resume" hidden type="file" accept=".json" onchange="resumeRecord(this)">'));
 setSafeDom(el('top'),'<div class="tools"><div><small>Teacher guide · '+l.strand+' · Series '+p.formSet+'</small><h1>'+l.title+'</h1></div><div class="lesson-tools"><div><label for="pick">Choose a lesson</label><select id="pick" onchange="returnPath.length=0;selectLesson(+this.value,tab===9?9:0)">'+choices(data.map((s,i)=>(i+1)+' · '+s.title),current)+'</select></div>'+seriesPicker(p)+'</div></div><nav aria-label="Studio">'+[0,1,9,2,3,6,4,8,7,5].map(i=>'<button '+(tab===i?'aria-current="page"':'')+' onclick="selectLesson(current,'+i+')">'+names[i]+'</button>').join('')+'</nav>');
 el('live').textContent='';
 setSafeDom(el('view'),[placement,teach,files,results,conference,planner,reteach,progressView,mixView,storyLab][tab](l,p)+(tab===2?printTools():''));
 if(returnPath.length){const r=document.createElement('div');r.className='route';const b=document.createElement('button');b.textContent='← Return to '+data[returnPath.at(-1)].title;b.onclick=goBack;r.appendChild(b);el('view').prepend(r);}
 setSafeDom(el('foot'),'Teacher copy · One learner per tab · English · Offline · Save a record before closing. This tab clears on reload. Records contain private, unencrypted learning data.'+
 '<details><summary>Instructional approach and limits</summary>Use a short model, precise math language, guided responses, concrete representations and a new example. Accept other valid methods. These choices draw on the <a href="https://ies.ed.gov/ncee/WWC/PracticeGuide/26/Published" target="_blank" rel="noopener noreferrer">What Works Clearinghouse elementary math guide</a> (online). This pilot has not been evaluated by the Clearinghouse. The lessons sample selected skills. They do not provide grade placement or a diagnosis.</details>');
 setSafeDom(el('paper'),paper(l,p));
}
function placement(l,p){
 return skillChecks(l,p)+'<section class="gap"><div class="tools"><h2 id="library" tabindex="-1">Lesson library</h2>'+worksheetLink(l)+'</div><div class="cards gap">'+
  data.map((x,i)=>'<button onclick="returnPath.length=0;selectLesson('+i+')"><small>'+x.strand+'</small>'+x.title+
   (ev.started(progress[i])?'<span class="next-label">'+ev.plan(x,progress[i],data,undefined,profile).title+'</span>':'')+'</button>').join('')+'</div></section>';
}
function observe(v){progress[current].demo=v;stage(3)}
function teach(l,p){
 const c=[l.model,l.guide,l.solo][step];
 const s=c?.steps[promptIndex];
 let title,words,note,actions,visual='';
 const prev=prior(l);
 if(step===0){
  title='Model the thinking';words=c.model;note='Point to each part as you say it. Rebuild the example with counters or a drawing. Have learners repeat the final relationship.';
  actions=button('Guide the next example','stage(1)',true);
 }else if(step===1){
  title=repair?'Repair this step':'Signal together · '+(promptIndex+1)+' of '+c.steps.length;
  words=repair?s.repair+' This step gives '+s.answer+'.':s.question;
  note=repair?'Model the action. Have everyone answer together. Then return to the start and ask one learner privately. Keep this attempt separate from independent work.':'Pause, signal, then listen. Expect '+s.answer+'. Check one person after the group responds.';
  actions=repair?button('Retry the whole example','stage(1)',true):row(button(promptIndex+1<c.steps.length?'Correct · Next step':'Correct · Fresh try',promptIndex+1<c.steps.length?'stage(1,'+(promptIndex+1)+')':'stage(2)',true),button('Model this step','guidedRepair()'));
 }else if(step===2){
  title='Remove the prompt';words='Solve this. Show me how you know.';note='First interleave an easy skill such as counting three objects. Then give the new problem without advice. Expect '+c.n+'. Accept another valid method. Record the target strategy separately.';
  actions=row(button('Showed strategy alone',"observe('alone')",true),button('Needed help',"observe('help')"),button('Not observed',"observe('unknown')"));
 }else if(step===3){
  title='Apply the idea';visual='<h2>'+l.story+'</h2>';words='What do the numbers mean? Show your reasoning.';note='Look for '+l.answer+'. '+(l.ask?l.ask+' ':'')+'If the story is hard to access, read it aloud or act it out. Keep language support separate from math prompting.';actions=row(button('Applied alone',"changeTransfer('alone')",true),button('Needed help',"changeTransfer('help')"),button('Unclear',"changeTransfer('unclear')"),button('Skip observation','stage(4)'),button('Practice with stories','selectLesson(current,9)'));
 }else{
  title='Space the practice';words='Show me something you learned earlier. How did you decide what to do?';note='Use this earlier skill as a warm-up before the delayed review. Keep it outside the five-item score. '+(prev>=0?'Expect '+data[prev].solo.n+'.':'Look for a count of 5.');
  visual=equation(prev>=0?data[prev].solo.q:'Count 5 objects');actions=button('Choose student files','selectLesson(current,2)',true);
 }
 if(c)visual=equation(c.q)+(step===0?workedPicture(c):step===1?workbench(l.id,c):'');
 return '<div class="row step">'+steps.map((a,i)=>'<button '+(step===i?'aria-current="step"':'')+' onclick="stage('+i+')">'+a+'</button>').join('')+'</div><div class="grid"><article>'+visual+'</article><aside><small>Teacher script</small><h2 tabindex="-1">'+title+'</h2><blockquote>'+words+'</blockquote><p>'+note+'</p>'+actions+'</aside></div>';
}
function worksheetLink(l){
 return '<div class="row"><a class="link main" href="Worksheets.html#'+l.id+'/plan" target="_blank" rel="noopener">Plan a lesson ↗</a>'+
  '<a class="link" href="Worksheets.html#'+l.id+'" target="_blank" rel="noopener">Build a worksheet ↗</a></div>';
}
function files(l,p){
 const suffix=p.formSet==='B'?'-b':'';
 const options=[['learn','Learn together','Worked example, guided prompts and a fresh try. Feedback is immediate. No saved score.']];
 options.push(['pairs','Paired practice','Choose one of two sets. Compare examples, try a new problem, switch skills and solve a story. Practice only.']);
 options.push(['stories','Story lab','Compare two stories, choose a calculation, solve and check the unit. Includes models and another try. Practice only.']);
 if(l.recall)options.push(['recall','Practice recall','Optional cover, copy, compare with taught facts. Practice results only.']);
 options.push(['check'+suffix,'Independent check · '+p.formSet,'Five untimed items. Offer access supports without teaching the answer.'],['review'+suffix,'Delayed review · '+p.formSet,'Five different items on a later day. Start with an older skill orally.']);
 return '<div class="tools"><h2 tabindex="-1">Share one student file at a time</h2>'+worksheetLink(l)+'</div><p>Keep Start.html with the teacher. Practice is shared across series. Give both Series '+p.formSet+' forms under one learner code. Switch to Series '+p.other.formSet+' above for different questions.</p><div class="cards">'+options.map(([k,t,d],i)=>'<section style="margin:0"><small>File 0'+(i+1)+'</small><h3>'+t+'</h3><p>'+d+'</p><a class="link main" href="Students/'+l.id+'-'+k+'.html" download>Save file</a> &nbsp; <a href="Students/'+l.id+'-'+k+'.html" target="_blank" rel="noopener">Preview</a><p class="muted gap">'+l.id+'-'+k+'.html</p></section>').join('')+'</div><div class="gap">'+button('Enter or import answers','selectLesson(current,3)')+'</div>';
}
function score(r){
 return !r?'Awaiting results':r.right+' / 5 correct · '+r.skips+' unanswered'+(r.prompts?' · '+r.prompts+' prompted':'');
}
function results(l,p){
 const children=button('See next steps','selectLesson(current,5)');
 return '<h2 tabindex="-1">Review one learner</h2><p>Choose a Series '+p.formSet+' CSV or JSON from this lesson. Importing is local. You can also enter paper, spoken or AAC responses. The latest attempt for each form guides the plan.</p><div class="grid">'+['check','review'].map(k=>resultCard(l,p,k)).join('')+'</div><section class="gap"><label for="demo">Target strategy in a fresh example</label><select id="demo" onchange="recordDemo(this.value)">'+['unknown','alone','help'].map((a,i)=>'<option value="'+a+'" '+(p.demo===a?'selected':'')+'>'+['Not observed','Demonstrated independently','Needed teaching help'][i]+'</option>').join('')+'</select>'+
 '<label><input type="checkbox" '+(p.assisted?'checked':'')+' onchange="updateFlag(this,0)"> Teaching help was given during a check</label>'+
 '<label><input type="checkbox" '+(!ev.canConfirm(p)?'disabled ':'')+(p.confirmed?'checked':'')+' onchange="updateFlag(this,1)"> Same learner, both completed independently, review on a later day</label>'+
 '<label for="ready-target">Ready-to-move-on check threshold (you can change this)</label><select id="ready-target" onchange="changeReadyTarget(this.value)">'+[3,4,5].map(n=>'<option value="'+n+'" '+(readyTarget()===n?'selected':'')+'>'+n+' of 5'+(n===4?' (default)':'')+'</option>').join('')+'</select>'+
 '<div class="note" id="advice" role="status">'+recommend(l,p)+'</div><p class="muted">Ready to move on · Default is '+readyTarget()+' of 5 on two independent checks on different days plus an independent strategy explanation (you can adjust this above). A number alone is not enough — inspect the actual errors and decide. These short forms are informal checks, not a standardized test.</p>'+row(button('Choose a step to reteach','selectLesson(current,6)',true),button('Plan small-group practice','selectLesson(current,4)'),button('Revisit lesson','selectLesson(current,1)'),button('Compare both series','selectLesson(current,7)'),children)+guideNote(l,p)+historyList(p)+'</section>';
}
function updateAdvice(){
 const l=activeLesson(),p=progress[current];
 for(const panel of document.querySelectorAll('[data-pattern]'))setSafeDom(panel,patternLink(l,p,panel.dataset.pattern,Number(panel.dataset.index)));
 el('advice').textContent=recommend(l,p);setSafeDom(el('paper'),paper(l,p));
}
function recordDemo(v){progress[current].demo=v;updateAdvice()}
function updateFlag(box,i){
 const p=progress[current];p[i?'confirmed':'assisted']=box.checked;
 if(box.checked){p[i?'assisted':'confirmed']=false;document.querySelectorAll('#view input[type=checkbox]')[i?0:1].checked=false}
 if(!p.confirmed){p.later='';p.laterDate=''}
 updateAdvice();
}
function paper(l,p){
 return '<small>AlloFlow Packets · Teacher copy · Series '+p.formSet+'</small><h1>'+l.title+'</h1><p>Allow wait time, pointing, speech, writing or AAC. Count prompted work separately.</p><h2>Readiness</h2>'+l.probes.map(x=>x.ask+' ('+x.expected+')').join(' ')+'<h2>Model · '+l.model.q+'</h2>'+l.model.model+picture(l.model)+'<h2>Guide · '+l.guide.q+'</h2><ol>'+l.guide.steps.map(s=>'<li>'+s.question+' <b>'+s.answer+'</b>. '+s.repair+'</li>').join('')+'</ol><p>After help, repeat together, test the whole example, then insert an easier item.</p><h2>Independent try · '+l.solo.q+'</h2>Expect '+l.solo.n+'. Ask how they know. '+l.story+' ('+l.answer+')<h2>Follow-up</h2>Check · '+score(p.check)+'<br>Review · '+score(p.review)+'<p>'+recommend(l,p)+'</p><p>Notes __________________________________________</p>';
}
function printLesson(){setSafeDom(el('paper'),paper(activeLesson(),progress[current]));window.print()}
// Optional entry from the worked example. Load a practice selection only.
if(location.hash==='#stories'){
 current=storyLesson('bridge');tab=9;
}else if(location.hash==='#mixed'){
 current=mixLesson('bridge');tab=8;
 mixDraft={picks:MathMix.sample(),available:[]};
}
render();
