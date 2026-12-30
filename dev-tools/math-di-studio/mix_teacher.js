// Mixed review spans lessons. The active record has one in-progress run at a time.
// A draft selection is disposable until the teacher starts the first turn.
const mixPlan=createMixPlanner(mixBank,MathMix,ev);
const mixTitle=id=>mixBank.skills[id].title;
const mixLesson=id=>data.findIndex(l=>l.id===id);
const mixAction=(name,choice,main=false)=>button(name,'mt-mark',main,choice);
let mixDraft=null,mixFinished=false;
function prepareMix(l){
 if(!mixDraft&&!profile.mixed?.active)mixDraft=mixPlan.suggest(data,progress,profile.mixed,l.id);
}
function mixPicks(){
 const state=profile.mixed;
 return state?.active?.picks||(mixFinished?state.history.at(-1).picks:mixDraft.picks);
}
function mixBoardLink(){
 const run=profile.mixed?.active;
 const position=run?(run.stage==='pause'?'pause':MathMix.state(run).index):0;
 return 'MixBoard.html#'+mixPicks().join(',')+'/'+position;
}
function mixTools(){
 return '<div class="row pair-tools mix-tools">'+
  '<a class="link" href="'+mixBoardLink()+'" target="_blank" rel="noopener">Project review ↗</a>'+
  button('Save student practice','mt-save')+button('Print worksheet','mt-print',false,'0')+button('Print teacher key','mt-print',false,'1')+'</div>';
}
function saveMix(){
 const cards=MathMix.deck(mixBank.skills,mixPicks()).map(t=>t.card);
 const text=JSON.stringify(cards).replace(/</g,'\\u003c');
 const html=mixBlank.replace('<template id="studio-data">null</template>',()=>'<template id="studio-data">'+text+'</template>');
 const url=URL.createObjectURL(new Blob([html],{type:'text/html;charset=utf-8'}));
 const link=document.createElement('a');
 link.href=url;link.download='Mixed-practice.html';
 document.body.append(link);link.click();link.remove();
 setTimeout(()=>URL.revokeObjectURL(url),30000);
 notify('Share Mixed-practice.html with a student. It starts at the first question, offers hints and keeps no record.');
}
function printMix(key){
 const picks=mixPicks(),deck=MathMix.deck(mixBank.skills,picks),base=picks.length*2;
 const heading=key?'Teacher key':'Student copy';
 const extra=deck.slice(0,picks.length).map(t=>deck.find(x=>x.id===t.id&&x.kind===2));
 const content=deck.slice(0,base).concat(key?extra:[]).map(({card:c},i)=>{
  const label=i<base?String(i+1):'Like '+(i-base+1)+' &amp; '+(i-base+1+picks.length);
  return (i===base?'<h2>Optional returns after a different task</h2>':'')+
   '<div class="paper-item"><b>'+label+'. '+c.q+'</b><p>'+(key?c.proof+' · '+c.caption:'My answer ________________________________')+'</p></div>';
 }).join('');
 setSafeDom(el('paper'),'<div class="mix-sheet'+(key?' teacher-key':'')+'"><small>AlloFlow Packets · '+heading+'</small><h1>Mixed review</h1>'+
  '<p>'+(key?'Wait for a first response. Model one difficult step, hide it, then ask for the whole problem again.':
    'Work in order. Write, point, draw or tell a partner. Take the time you need.')+'</p>'+content+
  '<p class="gap">'+(key?'If the second turn needed a model, try the related return after a break. Record help separately.':
    'Choose one problem. How can you check your answer?')+'</p></div>');
 window.print();
}
function mixAdvice(summary){
 const messages={
  access:'Check the response method. Read the problem again, offer a way to point or use AAC and wait for a clear response.',
  support:'Model one difficult step. Hide the model, ask for the whole problem again and use a different context later.',
  return:'The learner came back to the skill without a cue after earlier help. Ask for another explanation on a different day.',
  alone:'The learner solved both practice turns on the first try. Listen for the reasoning again on another day.'
 };
 return messages[summary.reason];
}
function mixOverview(print=false){
 const state=profile.mixed;
 if(!state)return '';
 const run=state.active;
 const last=state.history.at(-1);
 const pending=run?'<p>In progress · '+mixTitle(MathMix.skill(run.picks[0]))+' · '+run.ratings.length+' turns recorded</p>':'';
 const summary=last?'<p>Latest practice · '+last.date+'</p>'+mixPlan.describe(last).map(s=>{
  const label={access:'Check access',support:'Revisit the step',return:'Returned without help',alone:'First try on both'}[s.reason];
  const i=mixLesson(s.id);
  return print?'<p><strong>'+mixTitle(s.id)+'</strong> · '+mixAdvice(s)+'</p>':
   i<0?'<p>'+mixTitle(s.id)+' · '+label+'</p>':
    '<button type="button" class="plan-entry" data-act="t-lesson-tab" data-arg="'+i+'|5">'+mixTitle(s.id)+'<span>'+label+'</span></button>';
 }).join(''):'';
 return '<div class="gap"><h2>Mixed practice</h2>'+pending+summary+'</div>';
}
function mixPlanNote(id){
 const run=profile.mixed?.active,summary=mixPlan.recent(profile.mixed,id);
 const next=run?mixLesson(MathMix.skill(run.picks[0])):mixLesson(id);
 return '<div class="practice-report"><small>Mixed review · Unscored</small>'+
  (summary?'<p>'+summary.date+' · '+mixAdvice(summary)+'</p>':'')+
  (run?'<p>In progress · '+data[next].title+' · '+run.ratings.length+' turns recorded</p>':
    '<p>Alternate this skill with familiar work. Use a fresh problem after teaching help.</p>')+
  button(run?'Resume mixed review':'Choose a mix','t-lesson-tab',false,next+'|8')+'</div>';
}
function chooseMix(j,value){
 const list=mixDraft.picks;
 if(!value)list.splice(j,1);
 else list[j]=mixPlan.rotate(profile.mixed,value);
 render();el('mix-skill-'+j).focus();
}
function rotateMix(j){
 const pick=mixDraft.picks[j];
 mixDraft.picks[j]=MathMix.skill(pick)+(Number(pick.at(-1))+1)%3;
 render();el('mix-form-'+j).focus();
}
function mixSetup(l){
 const {picks,available}=mixDraft;
 const deck=MathMix.deck(mixBank.skills,picks);
 const atLimit=profile.mixed?.history.length>=mixPlan.limit;
 const rows=['Focus','Familiar skill','Another skill (optional)'].map((label,j)=>{
  const pick=picks[j],id=pick?MathMix.skill(pick):'';
  const prior=available.find(item=>item.id===id);
  const options=Object.entries(mixBank.skills)
   .filter(([k])=>!picks.some((p,n)=>n!==j&&MathMix.skill(p)===k))
   .map(([k,s])=>'<option value="'+k+'" '+(id===k?'selected':'')+'>'+s.title+'</option>').join('');
  const control=j===0?'<strong>'+l.title+'</strong>':
   '<select id="mix-skill-'+j+'" aria-label="'+label+'" data-chg="mt-choose" data-arg="'+j+'">'+
    (j===2?'<option value="">Keep two skills</option>':'')+options+'</select>';
  const explanation=j===0?'Use after teaching this skill.':!pick?'':id==='count'?'Use if counting on by one is familiar.':
   prior?'Series '+prior.series+' confirmed · Last reviewed '+prior.when:'Check that the student has practiced this skill before.';
  const set=pick?'<button type="button" id="mix-form-'+j+'" aria-label="Change '+mixTitle(id)+' set, now '+(Number(pick.at(-1))+1)+'" data-act="mt-rotate" data-arg="'+j+'">Set '+(Number(pick.at(-1))+1)+' ↻</button>':'';
  return '<div class="mix-slot"><small>'+label+'</small><div class="mix-choice">'+control+set+'</div>'+
    (explanation?'<span class="muted">'+explanation+'</span>':'')+'</div>';
 }).join('');
 const sequence=deck.slice(0,picks.length*2).map(({card:c,id,kind},i)=>
  '<li><div><small>'+mixTitle(id)+' · '+(kind?'Story':'Quick question')+'</small>'+c.q+'</div></li>').join('');
 const recent=profile.mixed?.history.at(-1);
 return '<div class="tools"><h2 tabindex="-1">Plan a mixed review</h2><span class="muted">Practice only · Both assessment series stay unchanged</span></div>'+
  '<div class="entry-grid mix-setup"><section><p>Choose familiar skills. Start with a warm-up, switch tasks and revisit each skill in a different form.</p>'+rows+
  '<div class="gap">'+(atLimit?'<p>All 60 reviews are in use. Save this record before starting a new one. You can still print and share practice.</p>':
   button('Start '+(picks.length*2)+' turns','mt-start',true))+'</div>'+
  '<details><summary>How the choices work</summary><p>Studio suggests skills with confirmed independent results and an earlier dated review in the selected series. It gives priority to a successful return after help, then to older work. A recent unclear response or an unresolved difficulty keeps that skill out of suggestions. You can choose any familiar skill.</p>'+
  '<p>If no skill qualifies, the warm-up is counting on by one. Three sets rotate after completed practice. Select a set button to change the questions.</p></details></section>'+
  '<aside><small>Practice order</small><ol class="mix-order">'+sequence+'</ol><p class="muted">If a second turn needs help, a different question follows after another task. Each skill can return once.</p></aside></div>'+
  mixTools()+'<p class="muted gap">The board and student file contain practice problems and models. The worksheet has the main questions. Keep the separate key with the teacher.</p>'+
  (recent?'<section class="gap"><h3>Latest mixed review · '+recent.date+'</h3>'+mixReport(recent)+mixHistory()+'</section>':'');
}
function mixReport(run){
 const labels={...pairLabels,unclearAfter:'Unclear after a model'};
 const rows=mixPlan.describe(run).map(s=>{
  const i=mixLesson(s.id);
  const target=s.reason==='access'?0:s.reason==='support'?6:5;
  const link=i>=0?button(target===0?'Check access':target===6?'Reteach':'Next step','t-lesson-tab',false,i+'|'+target):'';
  return '<div class="mix-summary"><div><h3>'+mixTitle(s.id)+'</h3><p>'+mixAdvice(s)+'</p>'+
   '<details><summary>Review the turns</summary>'+s.turns.map(t=>'<p>'+t.position+'. '+t.card.q+' <b>'+labels[t.rating]+'</b></p>').join('')+'</details></div>'+link+'</div>';
 });
 return rows.join('');
}
function mixHistory(){
 const history=profile.mixed.history;
 if(history.length<2)return '';
 return '<details><summary>Earlier mixed reviews ('+(history.length-1)+')</summary>'+history.slice(0,-1).reverse().map(run=>
  '<details><summary>'+run.date+' · '+run.picks.map(p=>mixTitle(MathMix.skill(p))).join(' / ')+'</summary>'+mixReport(run)+'</details>').join('')+'</details>';
}
function startMix(){
 profile.mixed??=mixPlan.blank();
 mixPlan.start(profile.mixed,mixDraft.picks);
 mixDraft=null;
 render();focusTitle();
}
function markMix(choice){
 mixPlan.mark(profile.mixed,choice);
 mixFinished=!profile.mixed.active;
 render();focusTitle();
}
function undoMix(){
 if(mixFinished){mixPlan.reopen(profile.mixed);mixFinished=false}
 else MathMix.undo(profile.mixed.active);
 render();focusTitle();
}
function discardMix(){
 if(!confirm('Discard this unfinished mixed review? Earlier reviews and assessment scores stay in this record.'))return;
 profile.mixed.active=null;
 if(!profile.mixed.history.length)delete profile.mixed;
 selectLesson(current,8);
}
function activeMix(run){
 const {n,index,base}=MathMix.state(run),stage=run.stage;
 const t=MathMix.deck(mixBank.skills,run.picks)[index],c=t.card;
 const label=index>=base?'Return · '+(n-base+1):'Turn '+(n+1)+' of '+base;
 let view='';
 if(stage==='pause'){
  view='<section><h2 tabindex="-1">Switch tasks briefly</h2><blockquote>'+MathMix.spacer+'</blockquote>'+
   '<p>Put away the worked example. Pause before returning to the same skill with a different problem.</p>'+
   mixAction('Give the return problem','continue',true)+'</section>';
 }else{
  const model=stage==='model',retry=stage==='retry',access=stage==='access';
  const heading=model?'Model one step':retry?'Ask again without a cue':access?'Check the response method':index>=base?'Return with different numbers':'Wait for a first response';
  const script=model?c.hint+' Trace the picture. Say the calculation together. Then hide the example.':
   retry?'Ask for the whole problem again. Ask the learner to show the first move and check the answer.':
   access?'Offer speech, pointing, objects, drawing or AAC. Read the question again without a math clue.':
   'Read the question, pause and signal. Listen to one learner privately. Ask how they chose a method.';
  const choices=model?mixAction('Hide and retry','retry',true):
   retry?row(mixAction('Solved after model','after',true),mixAction('Still needs help','help'),mixAction('Unclear','unclear')):
   row(mixAction('Solved independently','alone',true),mixAction('Model this step','model'),
     access?mixAction('Still unclear','unclear'):mixAction('Check access','access'));
  view='<div class="grid pair-grid"><article class="pair-problem"><small>'+label+' · '+(t.kind===1?'Story':'Practice')+'</small>'+
   '<h2 class="pair-text" tabindex="-1">'+c.q.replace('□','<span role="img" aria-label="missing number">□</span>')+'</h2>'+
   (model?pairProof(c):'')+'</article><aside><small>Teacher · '+mixTitle(t.id)+'</small><h3>'+heading+'</h3>'+
   '<p>'+script+'</p>'+(model?'':'<details><summary>Teacher answer and follow-up</summary><p><b>'+c.proof+'</b></p>'+mixBank.skills[t.id].ask+'</details>')+
   choices+'</aside></div>';
 }
 return view+'<div class="row gap">'+(n&&!['model','retry'].includes(stage)?button('Undo last observation','mt-undo'):'')+button('Pause and view plan','t-tab',false,'5')+
  button('Discard unfinished review','mt-discard')+'</div>'+mixTools()+
  '<p class="muted gap">Project only the board tab. Its controls work separately. Select Project review to open the current turn. Save record to resume after closing Studio.</p>';
}
function mixView(l){
 const state=profile.mixed,run=state?.active;
 if(run){
  const focus=MathMix.skill(run.picks[0]);
  if(focus!==l.id)return '<section><h2 tabindex="-1">Mixed review in progress · '+mixTitle(focus)+'</h2>'+
   '<p>Finish the current review before starting another. Save the record to keep your place.</p>'+
   row(button('Resume mixed review','t-lesson-tab',true,mixLesson(focus)+'|8'),button('Discard unfinished review','mt-discard'))+'</section>';
  return activeMix(run);
 }
 if(!mixFinished)return mixSetup(l);
 const last=state.history.at(-1);
 return '<section><small>Practice only · '+last.date+'</small><h2 tabindex="-1">What to revisit</h2><p>Look at the first response and the return together. Check and review scores are unchanged.</p>'+
  mixReport(last)+row(button('Save record','t-download',true),button('Plan another mix','t-tab',false,'8'),button('Undo last observation','mt-undo'))+
  mixHistory()+'</section>'+mixTools();
}
registerActions({
 'mt-mark':(_,arg)=>markMix(arg),
 'mt-save':()=>saveMix(),
 'mt-print':(_,arg)=>printMix(arg==='1'),
 'mt-choose':(node,arg)=>chooseMix(Number(arg),node.value),
 'mt-rotate':(_,arg)=>rotateMix(Number(arg)),
 'mt-start':()=>startMix(),
 'mt-undo':()=>undoMix(),
 'mt-discard':()=>discardMix()
});
