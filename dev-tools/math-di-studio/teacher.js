document.body.className='teacher';
(function mountWave7Style(){
 if(document.getElementById('studio-w7-css'))return;
 const st=document.createElement('style');
 st.id='studio-w7-css';
 st.textContent=
  '.mastery-heatmap{margin-top:20px}'+
  '.heatmap-summary{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0 14px}'+
  '.heatmap-pill{display:inline-flex;align-items:center;gap:6px;padding:4px 12px;border-radius:999px;font-size:14px;font-weight:700;border:1px solid #8ea69c;background:#f4f7f5;color:#143832}'+
  '.heatmap-pill[data-state="mastered"]{background:#d4efe0;border-color:#0e6452;color:#0b4236}'+
  '.heatmap-pill[data-state="check1"]{background:#e4edfb;border-color:#2a5899;color:#173766}'+
  '.heatmap-pill[data-state="practicing"]{background:#fff0d4;border-color:#a85814;color:#683307}'+
  '.heatmap-strand{margin-top:14px}'+
  '.heatmap-strand h4{margin:0 0 8px;font-size:15px;color:#174c42;text-transform:uppercase;letter-spacing:.05em}'+
  '.heatmap-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,215px),1fr));gap:8px}'+
  '.heatmap-tile{display:flex;flex-direction:column;align-items:flex-start;justify-content:space-between;gap:6px;width:100%;min-height:66px;padding:10px 12px;text-align:left;border-radius:10px;border:1.5px solid #9bb0a7;background:#ffffff;color:#143832;font-size:15px;font-weight:650;cursor:pointer}'+
  '.heatmap-tile:hover{border-color:#0c6053;background:#eef6f1}'+
  '.heatmap-tile[data-mastery-state="mastered"]{background:#daf2e4;border-color:#0e6452;border-left-width:5px;color:#0b3f34}'+
  '.heatmap-tile[data-mastery-state="check1"]{background:#e7f0fc;border-color:#2a5899;border-left-width:5px;color:#173766}'+
  '.heatmap-tile[data-mastery-state="practicing"]{background:#fff3dc;border-color:#b25d15;border-left-width:5px;color:#643106}'+
  '.heatmap-tile[aria-current="true"]{outline:3px solid #0c6053;outline-offset:1px}'+
  '.heatmap-badge{font-size:12px;font-weight:750;text-transform:uppercase;letter-spacing:.05em;opacity:.92}'+
  '.three-session-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,230px),1fr));gap:12px;margin:12px 0}'+
  '.three-session-card{background:#ffffff;border:1px solid #b5c7be;border-radius:12px;padding:14px}'+
  '.three-session-card h4{margin:0 0 6px;font-size:16px;color:#124e45}'+
  '.three-session-card p{margin:0;font-size:15px;line-height:1.45}'+
  '@media(forced-colors:active){.heatmap-tile{border:2px solid ButtonText}.heatmap-tile[data-mastery-state="mastered"]{border-left-width:6px}}';
 (document.head||document.documentElement).appendChild(st);
})();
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
  button('Save record','t-download'),
  '<button type="button" class="more-tools" aria-expanded="false" aria-controls="more-actions" data-act="t-more">More ▾</button>',
  '<div id="more-actions">'+button('Export Results CSV','t-export-csv')+
  button('Print guide','t-print')+
  button('Resume record','t-resume-click')+
  button('Clear session','t-reset')+'</div>',
  '<input id="resume" hidden type="file" accept=".json" data-chg="t-resume">'));
 setSafeDom(el('top'),'<div class="tools"><div><small>Teacher guide · '+l.strand+' · Series '+p.formSet+'</small><h1>'+l.title+'</h1></div><div class="lesson-tools"><div><label for="pick">Choose a lesson</label><select id="pick" data-chg="t-pick">'+choices(data.map((s,i)=>(i+1)+' · '+s.title),current)+'</select></div>'+seriesPicker(p)+'</div></div><nav aria-label="Studio">'+[0,1,9,2,3,6,4,8,7,5].map(i=>'<button type="button" '+(tab===i?'aria-current="page"':'')+' data-act="t-tab" data-arg="'+i+'">'+names[i]+'</button>').join('')+'</nav>');
 el('live').textContent='';
 setSafeDom(el('view'),[placement,teach,files,results,conference,planner,reteach,progressView,mixView,storyLab][tab](l,p)+(tab===2?printTools():''));
 if(tab===7)mountMasteryHeatmap(el('view'));
 if((tab===5||tab===4)&&typeof mountThreeSessionPlan==='function')mountThreeSessionPlan(el('view'),l,p);
 if(returnPath.length){const routeDiv=document.createElement('div');routeDiv.className='route';setSafeDom(routeDiv,button('← Return to '+data[returnPath.at(-1)].title,'t-back'));el('view').prepend(routeDiv);}
 setSafeDom(el('foot'),'Teacher copy · One student per tab · English · Offline · Save a record before closing. This tab clears on reload. Records contain private, unencrypted learning data.'+
 '<details><summary>Instructional approach and limits</summary>Use a short model, precise math language, guided responses, concrete representations and a new example. Accept other valid methods. These choices draw on the <a href="https://ies.ed.gov/ncee/WWC/PracticeGuide/26/Published" target="_blank" rel="noopener noreferrer">What Works Clearinghouse elementary math guide</a> (online). This pilot has not been evaluated by the Clearinghouse. The lessons sample selected skills. They do not provide grade placement or a diagnosis.</details>');
 setSafeDom(el('paper'),paper(l,p));
}
function skillMasteryState(l,p){
 const task=ev.plan(l,p,data,undefined,profile);
 if(task.kind==='extend'||task.kind==='later')return 'mastered';
 if(p.check||p.review||p.other?.check||p.other?.review)return 'check1';
 if(ev.started(p))return 'practicing';
 return 'not-started';
}
const MASTERY_LABELS={
 'not-started':'Not started',
 practicing:'Practicing',
 check1:'Check 1',
 mastered:'Mastered'
};
function mountMasteryHeatmap(host){
 if(!host||typeof document==='undefined')return;
 const old=host.querySelector('#studio-mastery-heatmap');
 if(old)old.remove();
 const section=document.createElement('section');
 section.id='studio-mastery-heatmap';
 section.className='gap mastery-heatmap';
 section.setAttribute('aria-labelledby','heatmap-title');

 const h3=document.createElement('h3');
 h3.id='heatmap-title';
 h3.textContent='50-skill strand mastery heatmap';
 section.appendChild(h3);

 const intro=document.createElement('p');
 intro.className='muted';
 intro.textContent='Track this student across all '+data.length+' skills by strand. Select any skill tile to jump directly to that lesson.';
 section.appendChild(intro);

 const counts={mastered:0,check1:0,practicing:0,'not-started':0};
 const byStrand=new Map();
 data.forEach((lesson,idx)=>{
  const p=progress[idx];
  const st=skillMasteryState(lesson,p);
  counts[st]=(counts[st]||0)+1;
  const key=lesson.strand||'Other';
  if(!byStrand.has(key))byStrand.set(key,[]);
  byStrand.get(key).push({lesson,idx,state:st});
 });

 const summary=document.createElement('div');
 summary.className='heatmap-summary';
 summary.setAttribute('role','status');
 ['mastered','check1','practicing','not-started'].forEach(st=>{
  const pill=document.createElement('span');
  pill.className='heatmap-pill';
  pill.setAttribute('data-state',st);
  pill.textContent=MASTERY_LABELS[st]+': '+counts[st];
  summary.appendChild(pill);
 });
 section.appendChild(summary);

 byStrand.forEach((items,strand)=>{
  const group=document.createElement('div');
  group.className='heatmap-strand';
  const heading=document.createElement('h4');
  heading.textContent=strand+' ('+items.length+')';
  group.appendChild(heading);

  const grid=document.createElement('div');
  grid.className='heatmap-grid';
  items.forEach(({lesson,idx,state})=>{
   const btn=document.createElement('button');
   btn.type='button';
   btn.className='heatmap-tile';
   btn.setAttribute('data-act','t-card');
   btn.setAttribute('data-arg',String(idx));
   btn.setAttribute('data-skill-id',lesson.id);
   btn.setAttribute('data-mastery-state',state);
   if(idx===current)btn.setAttribute('aria-current','true');
   btn.setAttribute('aria-label',lesson.title+' — '+strand+' — '+MASTERY_LABELS[state]);

   const titleSpan=document.createElement('span');
   titleSpan.textContent=lesson.title;
   const badge=document.createElement('span');
   badge.className='heatmap-badge';
   badge.textContent=MASTERY_LABELS[state];
   btn.append(titleSpan,badge);
   grid.appendChild(btn);
  });
  group.appendChild(grid);
  section.appendChild(group);
 });

 host.appendChild(section);
}
function placement(l,p){
 const byStrand=new Map();
 data.forEach((x,i)=>{
  const key=x.strand||'Other';
  if(!byStrand.has(key))byStrand.set(key,[]);
  byStrand.get(key).push({x,i});
 });
 const sections=[...byStrand.entries()].map(([strand,list])=>
  '<div class="strand-group"><h3>'+strand+' ('+list.length+')</h3><div class="cards">'+
  list.map(({x,i})=>'<button type="button" data-act="t-card" data-arg="'+i+'"><small>'+x.strand+'</small>'+x.title+
   (ev.started(progress[i])?'<span class="next-label">'+ev.plan(x,progress[i],data,undefined,profile).title+'</span>':'')+'</button>').join('')+
  '</div></div>'
 ).join('');
 return skillChecks(l,p)+'<section class="gap"><div class="tools"><h2 id="library" tabindex="-1">Lesson library ('+data.length+' skills)</h2>'+worksheetLink(l)+'</div>'+sections+'</section>';
}
function observe(v){progress[current].demo=v;stage(3)}
function teach(l,p){
 const c=[l.model,l.guide,l.solo][step];
 const s=c?.steps[promptIndex];
 let title,words,note,actions,visual='';
 const prev=prior(l);
 if(step===0){
  title='Model the thinking';words=c.model;note='Point to each part as you say it. Rebuild the example with counters or a drawing. Have students repeat the final relationship.';
  actions=button('Guide the next example','t-stage',true,'1');
 }else if(step===1){
  title=repair?'Repair this step':'Signal together · '+(promptIndex+1)+' of '+c.steps.length;
  words=repair?s.repair+' This step gives '+s.answer+'.':s.question;
  note=repair?'Model the action. Have everyone answer together. Then return to the start and ask one student privately. Keep this attempt separate from independent work.':'Pause, signal, then listen. Expect '+s.answer+'. Check one person after the group responds.';
  actions=repair?button('Retry the whole example','t-stage',true,'1'):row(button(promptIndex+1<c.steps.length?'Correct · Next step':'Correct · Fresh try','t-stage',true,promptIndex+1<c.steps.length?'1|'+(promptIndex+1):'2'),button('Model this step','t-repair'));
 }else if(step===2){
  title='Remove the prompt';words='Solve this. Show me how you know.';note='First interleave an easy skill such as counting three objects. Then give the new problem without advice. Expect '+c.n+'. Accept another valid method. Record the target strategy separately.';
  actions=row(button('Showed strategy alone','t-obs',true,'alone'),button('Needed help','t-obs',false,'help'),button('Not observed','t-obs',false,'unknown'));
 }else if(step===3){
  title='Apply the idea';visual='<h2>'+l.story+'</h2>';words='What do the numbers mean? Show your reasoning.';note='Look for '+l.answer+'. '+(l.ask?l.ask+' ':'')+'If the story is hard to access, read it aloud or act it out. Keep language support separate from math prompting.';actions=row(button('Applied alone','t-transfer',true,'alone'),button('Needed help','t-transfer',false,'help'),button('Unclear','t-transfer',false,'unclear'),button('Skip observation','t-stage',false,'4'),button('Practice with stories','t-tab',false,'9'));
 }else{
  title='Space the practice';words='Show me something you learned earlier. How did you decide what to do?';note='Use this earlier skill as a warm-up before the delayed review. Keep it outside the five-item score. '+(prev>=0?'Expect '+data[prev].solo.n+'.':'Look for a count of 5.');
  visual=equation(prev>=0?data[prev].solo.q:'Count 5 objects');actions=button('Choose student files','t-tab',true,'2');
 }
 if(c)visual=equation(c.q)+(step===0?workedPicture(c):step===1?workbench(l.id,c):'');
 return '<div class="row step">'+steps.map((a,i)=>'<button type="button" '+(step===i?'aria-current="step"':'')+' data-act="t-stage" data-arg="'+i+'">'+a+'</button>').join('')+'</div><div class="grid"><article>'+visual+'</article><aside><small>Teacher script</small><h2 tabindex="-1">'+title+'</h2><blockquote>'+words+'</blockquote><p>'+note+'</p>'+actions+'</aside></div>';
}
const SECONDARY_BRIDGES={
 signedOps:{strand:'rational',unit:'ms_rat_u1',title:'Signed Integer Sums & Differences on an Open Number Line'},
 shareRemainders:{strand:'rational',unit:'ms_rat_u2',title:'Integer Multiplication & Division Sign Rules'},
 shareThreeDigit:{strand:'rational',unit:'ms_rat_u2',title:'Integer Multiplication & Division Sign Rules'},
 tenths:{strand:'rational',unit:'ms_rat_u3',title:'Fraction, Decimal & Percent Equivalence Table'},
 equivalentScale:{strand:'rational',unit:'ms_rat_u3',title:'Fraction, Decimal & Percent Equivalence Table'},
 mixedImproper:{strand:'rational',unit:'ms_rat_u4',title:'Adding & Subtracting Unlike & Mixed Rational Numbers'},
 decimalAdd:{strand:'rational',unit:'ms_rat_u4',title:'Adding & Subtracting Unlike & Mixed Rational Numbers'},
 decimalSubtract:{strand:'rational',unit:'ms_rat_u4',title:'Adding & Subtracting Unlike & Mixed Rational Numbers'},
 fractionOps:{strand:'rational',unit:'ms_rat_u5',title:'Multiplying & Dividing Signed Fractions & Decimals'},
 ratioRate:{strand:'algebra',unit:'ms_alg_u1',title:'Unit Rates & Interactive Ratio Table / Double Number Line'},
 areaTwoDigit:{strand:'algebra',unit:'ms_alg_u4',title:'Distributive Property with Interactive Area-Model Box'},
 linearEq:{strand:'algebra',unit:'ms_alg_u5',title:'Line-by-Line 1- & 2-Step Equation Solver'},
 box:{strand:'algebra',unit:'ms_alg_u5',title:'Line-by-Line 1- & 2-Step Equation Solver'},
 factor:{strand:'algebra',unit:'ms_alg_u5',title:'Line-by-Line 1- & 2-Step Equation Solver'}
};
function secondaryBridge(l){return l&&SECONDARY_BRIDGES[l.id]||null}
function secondaryBridgeHref(l){
 const b=secondaryBridge(l);
 return b?'../packets-math-secondary.html#strand='+b.strand+'&unit='+b.unit:'';
}
function secondaryBridgeCard(l){
 const b=secondaryBridge(l);
 if(!b)return '';
 return '<div class="focusBox secondary-bridge" data-secondary-bridge="'+l.id+'">'+
  '<small>Continue in Secondary Math (Grades 6–12)</small>'+
  '<p>Ready to extend <b>'+l.title+'</b> with this student? Open the interactive Secondary Math maker pre-selected to <b>'+b.title+'</b>.</p>'+
  '<div class="row"><a class="link main" href="'+secondaryBridgeHref(l)+'" target="_blank" rel="noopener">Continue in Secondary Math ↗</a></div></div>';
}
function worksheetLink(l){
 const secHref=secondaryBridgeHref(l);
 return '<div class="row"><a class="link main" href="Worksheets.html#'+l.id+'/plan" target="_blank" rel="noopener">Plan a lesson ↗</a>'+
  '<a class="link" href="Worksheets.html#'+l.id+'" target="_blank" rel="noopener">Build a worksheet ↗</a>'+
  (secHref?'<a class="link" href="'+secHref+'" target="_blank" rel="noopener">Secondary Math ↗</a>':'')+'</div>';
}
function files(l,p){
 const suffix=p.formSet==='B'?'-b':'';
 const options=[['learn','Learn together','Worked example, guided prompts and a fresh try. Feedback is immediate. No saved score.']];
 options.push(['pairs','Paired practice','Choose one of two sets. Compare examples, try a new problem, switch skills and solve a story. Practice only.']);
 options.push(['stories','Story lab','Compare two stories, choose a calculation, solve and check the unit. Includes models and another try. Practice only.']);
 if(l.recall)options.push(['recall','Practice recall','Optional cover, copy, compare with taught facts. Practice results only.']);
 options.push(['check'+suffix,'Independent check · '+p.formSet,'Five untimed items. Offer access supports without teaching the answer.'],['review'+suffix,'Delayed review · '+p.formSet,'Five different items on a later day. Start with an older skill orally.']);
 return '<div class="tools"><h2 tabindex="-1">Share one student file at a time</h2>'+worksheetLink(l)+'</div><p>Keep Start.html with the teacher. Practice is shared across series. Give both Series '+p.formSet+' forms under one student code. Switch to Series '+p.other.formSet+' above for different questions.</p><div class="cards">'+options.map(([k,t,d],i)=>'<section style="margin:0"><small>File 0'+(i+1)+'</small><h3>'+t+'</h3><p>'+d+'</p><a class="link main" href="Students/'+l.id+'-'+k+'.html" download>Save file</a> &nbsp; <a href="Students/'+l.id+'-'+k+'.html" target="_blank" rel="noopener">Preview</a><p class="muted gap">'+l.id+'-'+k+'.html</p></section>').join('')+'</div><div class="gap">'+button('Enter or import answers','t-tab',false,'3')+'</div>';
}
function score(r){
 return !r?'Awaiting results':r.right+' / 5 correct · '+r.skips+' unanswered'+(r.prompts?' · '+r.prompts+' prompted':'');
}
function results(l,p){
 const children=button('See next steps','t-tab',false,'5');
 return '<h2 tabindex="-1">Review one student</h2><p>Choose a Series '+p.formSet+' CSV or JSON from this lesson. Importing is local. You can also enter paper, spoken or AAC responses. The latest attempt for each form guides the plan.</p><div class="grid">'+['check','review'].map(k=>resultCard(l,p,k)).join('')+'</div><section class="gap"><label for="demo">Target strategy in a fresh example</label><select id="demo" data-chg="t-demo">'+['unknown','alone','help'].map((a,i)=>'<option value="'+a+'" '+(p.demo===a?'selected':'')+'>'+['Not observed','Demonstrated independently','Needed teaching help'][i]+'</option>').join('')+'</select>'+
 '<label><input type="checkbox" '+(p.assisted?'checked':'')+' data-chg="t-flag" data-arg="0"> Teaching help was given during a check</label>'+
 '<label><input type="checkbox" '+(!ev.canConfirm(p)?'disabled ':'')+(p.confirmed?'checked':'')+' data-chg="t-flag" data-arg="1"> Same student, both completed independently, review on a later day</label>'+
 '<label for="ready-target">Ready-to-move-on check threshold (you can change this)</label><select id="ready-target" data-chg="t-ready">'+[3,4,5].map(n=>'<option value="'+n+'" '+(readyTarget()===n?'selected':'')+'>'+n+' of 5'+(n===4?' (default)':'')+'</option>').join('')+'</select>'+
 '<label for="student-code">Student code for Results CSV (optional, no full names)</label><input id="student-code" type="text" maxlength="40" autocomplete="off" value="'+escAttr(profile.studentCode||'')+'" placeholder="For example, Studio-'+profile.series.slice(0,6)+'" data-chg="t-student-code">'+
 '<div class="note" id="advice" role="status">'+recommend(l,p)+'</div><p class="muted">Ready to move on · Default is '+readyTarget()+' of 5 on two independent checks on different days plus an independent strategy explanation (you can adjust this above). A number alone is not enough — inspect the actual errors and decide. These short forms are informal checks, not a standardized test.</p>'+row(button('Choose a step to reteach','t-tab',true,'6'),button('Plan small-group practice','t-tab',false,'4'),button('Revisit lesson','t-tab',false,'1'),button('Compare both series','t-tab',false,'7'),button('Export Results CSV','t-export-csv'),children)+guideNote(l,p)+historyList(p)+'</section>';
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
registerActions({
 't-download':()=>downloadRecord(),
 't-export-csv':()=>exportResultsCsv(),
 't-student-code':node=>{profile.studentCode=String(node.value||'').trim().slice(0,40)},
 't-more':btn=>toggleTools(btn),
 't-print':()=>printLesson(),
 't-resume-click':()=>el('resume')?.click(),
 't-resume':node=>resumeRecord(node),
 't-reset':()=>resetAll(),
 't-pick':node=>{returnPath.length=0;selectLesson(+node.value,tab===9?9:0)},
 't-tab':(_,arg)=>selectLesson(current,Number(arg)),
 't-lesson-tab':(_,arg)=>{const [i,t,st]=String(arg||'').split('|');selectLesson(Number(i),Number(t||0));if(st!==undefined&&st!=='')stage(Number(st))},
 't-back':()=>goBack(),
 't-card':(_,arg)=>{returnPath.length=0;selectLesson(Number(arg))},
 't-stage':(_,arg)=>{const [i,k]=String(arg||'').split('|');stage(Number(i),k?Number(k):0)},
 't-repair':()=>guidedRepair(),
 't-obs':(_,arg)=>observe(arg),
 't-transfer':(_,arg)=>changeTransfer(arg),
 't-demo':node=>recordDemo(node.value),
 't-flag':(node,arg)=>updateFlag(node,Number(arg)),
 't-ready':node=>changeReadyTarget(node.value)
});
// Optional entry from worked example or Packets Studio hub (#<lessonId>).
const hashRaw=location.hash.slice(1);
if(hashRaw==='stories'){
 current=storyLesson('bridge');tab=9;
}else if(hashRaw==='mixed'){
 current=mixLesson('bridge');tab=8;
 mixDraft={picks:MathMix.sample(),available:[]};
}else if(hashRaw){
 const [hid,htab]=hashRaw.split('/');
 const idx=data.findIndex(x=>x.id===hid);
 if(idx>=0){current=idx;if(htab&&/^[0-9]$/.test(htab))tab=Number(htab)}
}
render();
