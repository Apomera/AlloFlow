// Each edit has one anchor and one undo entry. Only a normalized proposal can be applied.
(()=>{
 const f=name=>el('demo-'+name),dialog=f('dialog'),position=f('position'),skill=f('skill'),level=f('level');
 const examples=sheets.examples,custom=()=>f('source').value==='own',limited=()=>!f('limits-label').hidden&&f('limits').checked;
 const wide=()=>SheetMath.wide.ids.includes(skill.value);
 const pair=()=>wide()?WideEntry.read('demo-a','demo-b'):[+f('a').value,+f('b').value];
 const same=(p,t)=>p&&t&&t[0]===p[0]&&t[1]===p[1];
 let source,base,stamp,index,pairs,dirty,proposal,timer;
 const saved=()=>base.items[index][4].demo;
 function setWide(p){
  f('a').value=Number.isInteger(p?.[0])?p[0]:'';
  f('b').value=Number.isInteger(p?.[1])?p[1]:'';
 }
 function editWide(){
  dirty=true;
  clearTimeout(timer);proposal=null;f('apply').disabled=true;
  if(base.copies>1)timer=setTimeout(previewExample,140);else previewExample();
 }
 function numberMenu(name,values,preferred){
  const box=f(name);box.replaceChildren();
  for(const n of [...new Set(values)].sort((a,b)=>a-b))option(box,n,n);
  if(values.includes(preferred))box.value=String(preferred);
  box.disabled=box.length<2;
 }
 function second(n=+f('b').value){
  numberMenu('b',pairs.filter(t=>t[0]===+f('a').value).map(t=>t[1]),n);
 }
 function numbers(preferred){
  const id=skill.value,mode=+level.value,m=base.items[index][4];
  WideEntry.fields('demo-a','demo-b',wide(),editWide);
  f('wide').hidden=!wide();
  f('limits-label').hidden=!(m.bounds&&id===m.id&&mode===m.level);
  f('left').textContent=operandNames[id][0];f('right').textContent=operandNames[id][1];
  pairs=examples.options(base,index,id,mode,limited());
  // An opening example may have been typed outside the suggestion list.
  const opening=!index&&source.model;
  const previous=saved()||opening&&{id:opening.id,level:base.level,pair:[opening.a,opening.b]};
  if(previous?.id===id&&mode===previous.level&&!pairs.some(t=>same(t,previous.pair))&&
   (!limited()||sheets.lessons.inside(id,previous.pair,m.bounds)))pairs.unshift(previous.pair);
  // Prefer the same group count, start or denominator with a new fact.
  const anchor=base.items[index],keepRight=['share','factor',...sheets.stripSkills].includes(id);
  const k=keepRight?1:0;
  const chosen=pairs.find(t=>same(t,preferred))||pairs.find(t=>t[k]===anchor[k])||pairs[Math.floor(pairs.length/3)];
  if(wide()){
   setWide(document.activeElement===f('limits')&&preferred?preferred:chosen);
   f('wide').disabled=!pairs.length;
   return;
  }
  numberMenu('a',pairs.map(t=>t[0]),chosen?.[0]);second(chosen?.[1]);
 }
 function ranges(mode,preferred){
  level.replaceChildren();
  SheetMath.ranges[skill.value].forEach((label,j)=>option(level,label,j));
  level.value=String(mode);numbers(preferred);
 }
 function spec(){
  const common={cue:f('cue').value.trim(),explain:f('explain').value.trim().replace(/\s*\n\s*/g,' '),
   ...(f('compare').checked?{compare:true}:{}),picture:f('picture').checked,display:f('display').value};
  if(custom()){
   const expression=f('equation').value.trim(),story=f('story').value.trim().replace(/\s*\n\s*/g,' ');
   if(!expression)throw Error('Enter the example equation to see a preview.');
   if((expression+story).includes('|'))throw Error('Use the story box for text and leave out the | symbol.');
   return {id:'own',line:expression+(story?' | '+story:''),...common};
  }
  if(wide()){
   const message=WideEntry.message(skill.value,pair(),+level.value);
   if(message)throw Error(message);
   if(limited()&&!sheets.lessons.inside(skill.value,pair(),base.items[index][4].bounds))
    throw Error('Choose an example within the number limits or clear Use this problem’s number limits.');
  }else if(!pairs.length)throw Error(limited()?'No other facts fit. Clear the number limits here or change the range.':
   'No unused facts in this range. Choose another range, skill or your own equation.');
  return {id:skill.value,level:+level.value,style:+f('style').value,pair:pair(),...common};
 }
 function status(message,error=false){
  f('info').classList.toggle('error',error);f('info').textContent=message;
 }
 function previewExample(){
  clearTimeout(timer);
  proposal=null;
  f('skill-area').hidden=custom();f('equation-area').hidden=!custom();
  f('apply').disabled=true;f('preview').replaceChildren();f('note').textContent='';
  f('compare-note').hidden=true;
  f('cue').placeholder=custom()?'Give a short starting cue.':'Use the Studio cue';
  try{
   const content=spec(),next=examples.apply(base,index,content),plans=sheets.versions(next);
   const c=plans[0].cards[index].demo;
   if(content.compare){
    f('compare-note').hidden=false;
    f('compare-note').textContent=c.comparison?
     'The two equations appear with the first move. If you rearrange problems, the comparison follows the nearest earlier example.':
     'The comparison is saved. It appears only after a different worked example.';
   }
   setSafeDom(f('preview'),SheetView.teachingExample(c,index));
   f('note').textContent=[content.picture&&!c.pictureId?'No picture for these numbers.':'',
    c.onRequest?(c.cue?'Students can open the first move and solution separately.':'Students can open the solution.'):
     'The whole example is visible in digital HTML.',
    'Print always shows the complete example.'].filter(Boolean).join(' ');
   const label=plans.length===1?'Shown before problem '+(index+1)+'.':'Shown before problem '+(index+1)+' on all '+plans.length+' versions.';
   status(label+(!index&&base.support!=='plain'?' Replaces the opening model here. Remove it to restore the original.':''));
   proposal=next;f('apply').disabled=false;
  }catch(e){status(e.message,true)}
 }
 function loadAnchor(at){
  index=at;position.value=String(at);dirty=false;
  const c=source.cards[at],t=base.items[at],m=t[4],prior=saved(),opening=!at&&source.model;
  f('practice').textContent='Practice · '+(c.reading||DigitalSheet.words(c.q));
  const id=prior?.id||opening?.id||(c.id==='written'?'own':examples.pictureId(c)||'own');
  const [expr='',story='']=(prior?.line||opening&&base.starter||'').split('|').map(x=>x.trim());
  f('source').value=id==='own'?'own':'skill';
  f('equation').value=expr;f('story').value=story;
  f('cue').value=prior?.cue||'';f('explain').value=prior?.explain||'';
  f('picture').checked=prior?.picture??true;
  f('compare').checked=!!prior?.compare;
  f('compare-row').hidden=!prior?.compare&&(!at||!source.model&&!source.cards.slice(0,at).some(item=>item.demo));
  f('display').value=prior?.display||'ask';
  f('remove').hidden=!prior;
  f('apply').textContent=prior?'Update example':'Add example';
  f('style').value=String(prior?.style??(opening?0:t[2]));
  skill.value=id==='own'?examples.pictureId(c)||base.skill:id;
  const mode=prior?.level??(opening?base.level:m.level??1);
  const initial=prior?.pair||opening&&[opening.a,opening.b];
  f('limits').checked=!initial||!m.bounds||id!==m.id||sheets.lessons.inside(m.id,initial,m.bounds);
  ranges(mode,initial);
  previewExample();
 }
 function begin(at){
  if(!current||current.number>1)return;
  source=current;stamp=revision;base=sheets.editable(source.s);
  position.replaceChildren();
  source.cards.forEach((c,i)=>{
   const group=c.section?.title||SheetView.stepLabel(c);
   const name=[(i+1)+(c.demo?' · Example':!i&&source.model?' · Opening model':''),group,c.q].filter(Boolean).join(' · ');
   option(position,name,i);
  });
  const existing=source.cards.findIndex(c=>c.demo),next=source.parts?.[1]?.start;
  loadAnchor(at??(existing>=0?existing:next??0));
  dialog.showModal();f('body').scrollTop=0;
 }
 function apply(remove=false){
  if(!current||current!==source||stamp!==revision||current.number>1){
   status('The worksheet changed. Close and reopen Worked examples.',true);return;
  }
  let result=proposal;
  if(remove){
   try{result=examples.apply(base,index,null);sheets.versions(result)}
   catch(e){status(e.message,true);return}
  }
  if(!result)return;
  dialog.close();commitSheet(result,index);
  el('status').textContent+=' · Example '+(remove?'removed':saved()?'updated':'added')+' before problem '+(index+1);
 }
 for(const s of skills)option(skill,s.title,s.id);
 position.onchange=()=>{
  if(dirty&&!confirm('Leave this draft and switch problems? Only examples you have applied are kept.')){
   position.value=String(index);return;
  }
  loadAnchor(+position.value);
 };
 for(const input of f('body').querySelectorAll('input,select,textarea')){
  if(input===position)continue;
  input.addEventListener('input',()=>{
   dirty=true;
   if(input===skill)ranges(1);
   if(input===level||input===f('limits'))numbers(pair());
   if(input===f('a'))second();
   // Recomputing six different versions should not interrupt typing.
   if(input.type==='text'||input.tagName==='TEXTAREA'){
    if(base.copies>1){
     clearTimeout(timer);proposal=null;f('apply').disabled=true;
     timer=setTimeout(previewExample,140);return;
    }
   }
   previewExample();
  });
 }
 f('wide').onclick=()=>{
  const current=pair(),idx=pairs.findIndex(p=>same(p,current));
  if(!pairs.length)return;
  setWide(pairs[(idx+1)%pairs.length]);dirty=true;previewExample();
 };
 el('worked-examples').onclick=()=>begin();
 el('preview').addEventListener('click',e=>{
  const button=e.target.closest('[data-edit-demo]');
  if(button)begin(+button.dataset.editDemo);
 });
 f('apply').onclick=()=>apply();f('remove').onclick=()=>apply(true);
 for(const id of ['cancel','close'])f(id).onclick=()=>dialog.close();
 dialog.onclose=()=>{
  if(dialog.open)return;
  clearTimeout(timer);base=source=proposal=pairs=null;position.replaceChildren();f('preview').replaceChildren();
 };
})();
