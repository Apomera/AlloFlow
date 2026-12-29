// A single card's mathematics starts a plan. No responses enter this dialog.
const contrastPlanner=(()=>{
 const f=id=>el('contrast-'+id),dialog=f('dialog'),skill=f('skill'),pick=f('pick'),focus=f('focus');
 const lessons=createContrastLesson(sheets,SheetMath);
 let original,stamp,matched,target,variation,proposal,reviewing;
 const keep=()=>!!target?.bounds&&f('keep').checked;
 const say=card=>card.reading||DigitalSheet.words(card.q);
 function status(message,error=false){
  f('status').classList.toggle('error',error);
  f('status').textContent=message;
 }
 function render(){
  const count=+f('count').value;
  proposal=null;f('apply').disabled=true;f('next').disabled=true;
  f('full').hidden=count!==4;
  f('model').replaceChildren();f('list').replaceChildren();
  f('question').textContent=f('repeat').textContent='';
  if(!target){status('Choose a Studio skill to model.');return}
  try{
   const info=lessons.build(original,target,{count,variation,focus:focus.value,review:f('review').value,
    keep:keep(),story:f('story').checked,steps:f('steps').checked,mat:f('mat').checked,display:f('display').value});
   const plan=sheets.plan(info.setup),cards=plan.cards;
   setSafeDom(f('model'),SheetView.teachingExample(cards[0].demo,0));
   f('question').textContent=info.question;
   for(const [i,c] of cards.entries()){
    const item=document.createElement('li'),step=document.createElement('strong'),text=document.createElement('span');
    step.textContent=(i+1)+' · '+SheetView.stepLabel(c);
    text.textContent=c.q;
    const spoken=say(c);
    if(spoken!==c.q){
     text.setAttribute('aria-hidden','true');
     const words=document.createElement('span');words.className='return-sr';words.textContent=spoken;
     item.append(words);
    }
    item.append(step,text);f('list').append(item);
   }
   const repeated=info.seen?(info.seen===1?'One later problem uses':'Some later problems use')+' a fact from the original sheet.':'';
   f('repeat').textContent=[info.knownModel?'The example revisits a fact from the original sheet.':'',repeated].filter(Boolean).join(' ');
   f('next').disabled=info.options<2;
   status('Model '+DigitalSheet.words(cards[0].demo.proof)+' · '+count+(count===1?' practice problem.':' practice problems.'));
   proposal=plan.s;f('apply').disabled=false;
  }catch(e){status(e.message,true)}
 }
 function comparisons(){
  const old=focus.value;
  focus.replaceChildren();variation=0;
  const choices=target?lessons.choices(target,keep()):[];
  for(const c of choices)option(focus,c.label,c.key);
  if(choices.some(c=>c.key===old))focus.value=old;
  if(!choices.length)option(focus,target?'No alternative in range':'Choose a skill first','');
  focus.disabled=choices.length<2;render();
 }
 function loadSkill(){
  const id=skill.value;
  target=!id?null:id===matched?.id?matched:lessons.start(id);
  f('coach').hidden=!id;f('limited').hidden=!target?.bounds;
  f('mapping').textContent=!id?'This question needs your choice of a related skill.':
   target!==matched?'Start with a Studio example. The original question stays on the previous worksheet.':
   target.equation?'Use the same equation and unknown. The original wording stays on the previous worksheet.':
   'Keep this problem and its numbers. The remaining questions use Studio practice.';
  f('review').replaceChildren();focus.replaceChildren();
  if(id){
   const g=lessons.guide({id});
   f('ask').textContent=g.ask;
   for(const s of skills)if(s.id!==id)option(f('review'),s.title,s.id);
   f('review').value=g.review;
  }
  comparisons();
 }
 function loadSource(){
  const index=+pick.value,c=original.cards[index];
  f('original').textContent='Problem '+(index+1)+' · '+say(c);
  matched=lessons.match(original,index);skill.value=matched?.id||'';
  f('keep').checked=true;loadSkill();
 }
 function open(plan,index=0,fromReview=false){
  if(!plan||!versions.includes(plan)||!plan.cards[index])return;
  original=plan;stamp=revision;reviewing=fromReview;
  pick.replaceChildren();
  plan.cards.forEach((c,i)=>option(pick,(i+1)+' · '+(c.section?c.section.title+' · ':'')+c.q,i));
  pick.value=String(index);f('count').value='4';f('display').value='ask';
  f('adjust').open=false;
  for(const id of ['mat','steps','story'])f(id).checked=true;
  loadSource();
  dialog.showModal();f('body').scrollTop=0;
 }
 option(skill,'Choose a related skill','');
 for(const s of skills)option(skill,s.title,s.id);
 pick.onchange=loadSource;skill.onchange=loadSkill;f('keep').onchange=comparisons;
 focus.onchange=()=>{variation=0;render()};
 f('next').onclick=()=>{variation=(variation+1)%10000;render()};
 for(const id of ['steps','count','display','mat','review','story'])f(id).onchange=render;
 f('apply').onclick=()=>{
  if(!proposal)return;
  if(stamp!==revision||!versions.includes(original)||reviewing&&!el('return-dialog').open){
   status('The worksheet changed. Close and reopen the plan.',true);return;
  }
  const result=proposal;
  dialog.close();if(reviewing)el('return-dialog').close();
  keyShown=false;commitSheet(result,0);
  el('status').textContent+=' · Use Teach this sheet to model the comparison. Undo restores your previous sheet.';
 };
 for(const name of ['close','cancel'])f(name).onclick=()=>dialog.close();
 dialog.onclose=()=>{
  if(dialog.open)return;
  target=original=proposal=matched=null;pick.replaceChildren();
  f('original').textContent='';f('model').replaceChildren();f('list').replaceChildren();
 };
 el('open-contrast').onclick=()=>open(current);
 return {open};
})();
