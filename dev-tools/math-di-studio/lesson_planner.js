// Stage a lesson in a local dialog. The editor receives one normal worksheet
// transaction only after Apply. A preview never changes a live worksheet.
const WorksheetPlanner=(()=>{
 const L=sheets.lessons,$=id=>el('lesson-'+id),dialog=$('planner'),launch=el('open-lesson');
 const number=n=>$(n).valueAsNumber,append=()=>$('destination').value==='append';
 const counts=['together','turn','total-review','exit'];
 const patterns={teach:[2,2,1,1],mix:[2,2,2,1],check:[0,0,0,3]};
 const names=id=>operandNames[id].concat(id==='compareHalf'?'Comparison':id==='tenths'?'Answer in percent':'Answer');
 const newNode=(tag,text,className)=>{
  const node=document.createElement(tag);
  if(text!==undefined)node.textContent=text;
  if(className)node.className=className;
  return node;
 };
 const quantity=(n,word)=>n+' '+word+(n===1?'':'s');
 const selected=(s,value)=>{if([...s.options].some(opt=>opt.value===String(value)))s.value=String(value)};
 const skill=()=>$('skill').value,level=()=>+$('level').value;
 const revision=createLessonRevision(sheets);
 let prior=null,priorPair=null,other=[];
 const retaining=()=>!!prior&&!append();
 const reuse=()=>retaining()&&!comparing&&!priorPair&&$('reuse').checked;
 const heading=()=>retaining()&&$('heading').checked&&
  (comparing?priorPair?.kind===$('topic').value:!priorPair&&prior.skill===skill());
 let typed=false,starting=null,next=null,plans=[],seed=1,sample=null,offset=0,resizeTo=null;
 // The standard plan and the comparison plan share one preview and one
 // Apply transaction. Keep drafts separate when switching between them.
 const pairs=createComparisonLessons(sheets,SheetMath);
 let comparing=false,pairedDraft=false,pairSeed=1,anchor=null;
 const topic=()=>pairs.topics[$('topic').value];
 const orderNames=()=>+$('sequence').value?[1,0]:[0,1];
 const band=()=>+$('band').value;
 const showPair=(p)=>{
  const cards=pairs.pair($('topic').value,p);
  return orderNames().map(i=>cards[i].math).join('   /   ');
 };
 function setTopic(rank=1,reverse=false){
  const t=topic();
  $('focus').textContent=t.focus;
  $('tools-name').textContent=({digits:'Place-value columns',counters:'Counters',blocks:'Tens and ones blocks',skill:({exchange:'Share tens and ones',doubles:'Paired rows',difference:'Start, taken and left',quotient:'Total, groups and group size'})[$('topic').value]||'Equal parts mat'})[t.mat]+' for Together';
  $('anchor-label').textContent=({exchange:'Total before adding one per group',hundred:'First addend',through:'Starting number',path:'Start with one ten',difference:'Amount taken',quotient:'Number of groups',doubles:'Number to double',groups:'Number of groups',parts:'Whole set',add:'First addend',subtract:'Starting number'})[$('topic').value];
  for(const [name,labels,value] of [['band',t.ranges,rank],['sequence',t.order,Number(reverse)]]){
   $(name).replaceChildren();
   labels.forEach((label,i)=>option($(name),label,i));$(name).value=String(value);
  }
 }
 function setPair(p){
  const available=pairs.anchors($('topic').value,band());
  const a=$('anchor'),b=$('match');
  a.replaceChildren();b.replaceChildren();
  option(a,'Choose automatically','');
  for(const n of new Set(available.map(r=>r[0])))option(a,String(n),n);
  a.value=p?String(p[0]):'';
  const first=a.value?+a.value:null;
  if(first!==null)for(const row of available){
   if(row[0]===first)option(b,showPair(row),row[1]);
  }
  if(!b.options.length)option(b,'Automatic pair','');
  if(p)selected(b,p[1]);
  b.disabled=first===null;
  anchor=first===null?null:[first,+b.value];
  $('pair-note').textContent=anchor?'Selected pair':'Automatic';
  $('free').hidden=!anchor;
 }
 function setComparing(active){
  comparing=active;
  if(active)pairedDraft=true;
  $('single').hidden=comparing;
  $('pair').hidden=!comparing;
  $('compare').setAttribute('aria-pressed',String(comparing));
 }
 function populatePairs(settings,active){
  const d=settings;
  $('topic').value=d.kind;setTopic(d.level,d.reverse);
  $('mixed').value=String(d.turn);$('stories').value=d.format;
  $('fade').value=d.steps;$('reveal').value=d.display;
  $('pair-mat').checked=d.mat;$('twin').open=false;
  setPair(d.model);setComparing(active);
 }
 function paired(){
  const format=$('stories').value;
  const d={kind:$('topic').value,level:band(),model:anchor,turn:+$('mixed').value,format,seed:pairSeed,
   reverse:!!+$('sequence').value,display:$('reveal').value,steps:$('fade').value,mat:$('pair-mat').checked,
   copies:append()?starting.copies:+$('copies').value};
  $('ending').textContent=format==='math'?'Finish with the mixed problems.':
   'Stories use tiles throughout. The last two questions have no prompts.';
  const room=24-offset,extra=format==='math'?0:2;
  if(room>=4&&d.turn+2+extra>room){
   const keep=room>=4+extra,stories=keep?extra:0;
   const turn=2*Math.floor((room-2-stories)/2);
   resizeTo={paired:true,turn,stories,format:keep?format:'math'};
  }
  next=pairs.build(d,starting,append());
  if(heading())next=revision.withText(next,starting,true);
  return next.count-offset;
 }
 function comparePreview(plan,box){
  const t=topic();
  box.hidden=false;box.append(newNode('small','Worked examples · teacher preview'));
  for(const [k,c] of plan.cards.slice(offset,offset+2).entries()){
   const demo=c.demo,block=newNode('div',undefined,'lesson-model-pair');
   block.append(newNode('small','Before problem '+(offset+k+1)));
   if(demo.q!==demo.math)block.append(newNode('div',demo.q));
   const math=newNode('strong',demo.math);
   math.setAttribute('role','img');math.setAttribute('aria-label',DigitalSheet.words(demo.math));
   block.append(math,newNode('div',demo.explain),newNode('b',demo.proof));
   if(demo.comparison)block.append(newNode('div',demo.comparison.ask));
   box.append(block);
  }
  box.append(newNode('p',t.listen,'lesson-listen'));
 }
 const ranges=(control,id,which)=>{
  control.replaceChildren();
  SheetMath.ranges[id].forEach((title,i)=>option(control,title,i));
  selected(control,which);
 };
 function chooseSkills(review,reviewLevel){
  $('review').replaceChildren();
  for(const s of skills)if(s.id!==skill())option($('review'),s.title,s.id);
  selected($('review'),review);ranges($('review-level'),$('review').value,reviewLevel);
 }
 function mats(mode){
  const select=$('mat'),id=skill(),recommended=L.suggested(id);
  const choices={digits:'Place-value columns',strips:'Fraction strips',jumps:'Jump number line',blocks:'Tens and ones blocks',counters:'Counter groups',skill:SheetMath.groups.ids.includes(id)?SheetMath.groups.label(id):'Skill work mat',none:'No mat'};
  select.replaceChildren();
  option(select,'Suggested · '+choices[recommended],'suggested');
  for(const [key,name] of Object.entries(choices)){
   if(key==='digits'&&!sheets.digitSkills.includes(id)||key==='strips'&&!sheets.stripSkills.includes(id)||key==='jumps'&&!sheets.jumpSkills.includes(id)||key==='blocks'&&!sheets.blockSkills.includes(id)||key==='counters'&&!sheets.counterSkills.includes(id))continue;
   option(select,name,key);
  }
  selected(select,mode);
 }
 // A fixed dimension (for instance, the ten in a ten-frame) is not editable.
 function renderLimits(prior){
  const labels=names(skill());
  const box=$('limits');box.replaceChildren();
  L.limits(skill(),level()).forEach(([lo,hi],i)=>{
   if(lo===hi)return;
   const group=newNode('fieldset'),legend=newNode('legend',labels[i]+' ');
   legend.append(newNode('span','('+lo+'–'+hi+')'));
   const controls=newNode('div'),how=newNode('select');
   how.id='lesson-pattern-'+i;how.setAttribute('aria-label',labels[i]+' limit');
   if(skill()==='compareHalf'&&i===2){
    legend.textContent='Compared with one half';
    const [a,b]=prior?.[i]||[lo,hi];
    for(const [value,name] of [['any','Any result'],['1','Less than'],['2','Equal to'],['3','Greater than'],['1-2','Less than or equal to'],['2-3','Greater than or equal to']])
     option(how,name,value);
    how.value=a===lo&&b===hi?'any':a===b?String(a):a+'-'+b;
    controls.append(how);group.append(legend,controls);box.append(group);return;
   }
   for(const [mode,text] of [['any','Any'],['one','Exactly'],['range','Between']])option(how,text,mode);
   const [a,b]=prior?.[i]||[lo,hi];
   how.value=a===lo&&b===hi?'any':a===b?'one':'range';
   controls.append(how);
   for(const key of ['min','max']){
    const input=newNode('input'),label=newNode('label'),caption=newNode('span');
    input.type='number';input.inputMode='numeric';input.min=lo;input.max=hi;input.step=1;
    input.id='lesson-'+key+'-'+i;
    input.value=key==='min'?a:b;
    label.htmlFor=input.id;label.append(caption,input);controls.append(label);
   }
   group.append(legend,controls);box.append(group);
   fieldState(i);
  });
 }
 function fieldState(i){
  if(i===2&&skill()==='compareHalf')return;
  const how=$('pattern-'+i).value;
  const low=$('min-'+i),high=$('max-'+i),label=names(skill())[i];
  low.parentElement.hidden=how==='any';high.parentElement.hidden=how!=='range';
  const term=how==='one'?'Value':'From';
  low.previousElementSibling.textContent=term;high.previousElementSibling.textContent='To';
  low.setAttribute('aria-label',label+' · '+term);high.setAttribute('aria-label',label+' · To');
 }
 function readBounds(){
  return L.limits(skill(),level()).map(([lo,hi],i)=>{
   const mode=$('pattern-'+i)?.value;
   if(!mode||mode==='any')return [lo,hi];
   if(i===2&&skill()==='compareHalf'){
    const [a,b=a]=mode.split('-').map(Number);return [a,b];
   }
   const lower=number('min-'+i),upper=mode==='one'?lower:number('max-'+i);
   if(![lower,upper].every(x=>Number.isInteger(x)&&x>=lo&&x<=hi)||lower>upper)
    throw Error(names(skill())[i]+' needs whole numbers from '+lo+' to '+hi+' in increasing order.');
   return [lower,upper];
  });
 }
 function getSettings(){
  return {skill:skill(),level:level(),bounds:readBounds(),format:$('format').value,seed,
   model:$('model').checked&&!append(),modelPair:sample,
   together:number('together'),turn:number('turn'),reviewCount:number('total-review'),exit:number('exit'),
   review:$('review').value,reviewLevel:+$('review-level').value,
   copies:append()?starting.copies:+$('copies').value,shared:$('shared').checked,
   digitStart:$('digit-start').value,mat:$('mat').value,hint:$('hint').checked,steps:$('prompts').value==='decision'?'decision':$('prompts').value==='skill',answers:+$('answers').value,optional:$('optional').checked};
 }
 function refreshExample(rows){
  const wide=SheetMath.wide.ids.includes(skill());
  WideEntry.fields('lesson-first','lesson-second',wide,()=>{
   sample=WideEntry.read('lesson-first','lesson-second');
   typed=true;refresh();
  });
  const first=$('first'),second=$('second');
  $('pick').hidden=!rows.length||!$('model').checked||append();
  if($('pick').hidden){$('auto').textContent='';return}
  const available=rows.find(r=>r.pair[0]===sample?.[0]&&r.pair[1]===sample?.[1]);
  // Keep an explicit model in the draft when a temporary limit excludes
  // it. Only a compatible model may be used in the active preview.
  const chosen=available||rows[Math.floor(rows.length*.4)];
  if(sample&&!available&&!typed){
   const label=SheetMath.make(skill(),sample).math;
   $('sample-note').textContent='Your example '+label+' is outside these limits. The preview uses '+chosen.math+'. Widen the limits to bring your example back.';
   $('sample-note').hidden=false;
  }
  $('auto').textContent=chosen.math;
  $('first-label').textContent=names(skill())[0];$('second-label').textContent=names(skill())[1];
  if(wide){
   if(!typed){first.value=chosen.pair[0];second.value=chosen.pair[1]}
   $('auto-pick').disabled=!sample;
   if(typed&&!available){
    $('auto').textContent='Check numbers';
    throw Error(WideEntry.message(skill(),sample,level())||'Choose an example within the lesson limits or use Choose automatically.');
   }
   return available?sample:null;
  }
  const fill=(control,values,selected)=>{
   control.replaceChildren();
   for(const n of [...new Set(values)].sort((a,b)=>a-b))option(control,n,n);
   control.value=String(selected);control.disabled=control.length===1;
  };
  fill(first,rows.map(r=>r.pair[0]),chosen.pair[0]);
  fill(second,rows.filter(r=>r.pair[0]===chosen.pair[0]).map(r=>r.pair[1]),chosen.pair[1]);
  $('auto-pick').disabled=!sample;
  return available?sample:null;
 }
 function chooseExample(){
  const a=+$('first').value,b=+$('second').value;
  const rows=L.summarize(getSettings()).rows.filter(r=>r.pair[0]===a);
  sample=(rows.find(r=>r.pair[1]===b)||rows[0]).pair.slice();
 }
 const aidText=c=>{
  const parts=[];
  if(c.tip)parts.push('Hint');
  if(c.strips)parts.push('Strips');
  else if(c.digits)parts.push('Columns');
   else if(c.jumps)parts.push('Jumps');
  else if(c.blocks)parts.push('Blocks');
  else if(c.counters)parts.push('Counters');
  else if(c.mat==='skill')parts.push('Work mat');
  if(c.decision)parts.push('First move');else if(c.prompts)parts.push(quantity(c.prompts.length,'step'));
  if(c.options)parts.push(quantity(c.options.length,'choice'));
  return parts.join(' · ');
 };
 function showChanges(plan){
  $('removed').hidden=true;
  $('changes').hidden=!plan;
  if(!plan||!retaining())return null;
  const from=versions[+$('version').value];
  const changes=from?revision.compare(from,plan):null;
  const word=plan.title+(plan.s.directions?'\n'+plan.s.directions:'');
  $('wording').textContent=word;
  if(!changes){
   $('delta').textContent='New version · Review the heading';
   $('effect').textContent='Check these numbers before sharing the new version.';
   return null;
  }
  const {removed,edited,kept,added,changed,origins}=changes;
  const display=list=>list.map(i=>i+1).join(', ');
  const moved=origins.flatMap((i,j)=>i!==-1&&i!==j?[j]:[]);
  const messages=[];
  $('delta').textContent=kept+' of '+from.cards.length+' keep the same math'+(added?' · '+added+' new':'');
  if(removed.length)messages.push('Left out from the original worksheet · '+display(removed)+'.');
  if(moved.length)messages.push('Changed position · '+display(moved)+'. Check the new order.');
  if(changed.length)messages.push('Wording, support or settings changed · '+display(changed)+'.');
  if(!messages.length)messages.push('The existing problems stay in order.');
  if(edited.length){
   $('removed').hidden=false;
   $('removed').textContent='This replaces or removes kept or edited problems · '+display(edited)+'. Undo can restore them.';
  }
  if(plan.s.copies>1)messages.push('Review each version above. Numbers may differ across versions.');
  if(retaining()&&!comparing&&!priorPair)messages.push('New numbers turns off reuse. Check the box again to return to your original numbers where possible.');
  $('effect').textContent=messages.join(' ');
  return changes;
 }
 function renderPreview(){
  const plan=plans[+$('version').value],list=$('cards'),model=$('model-card');
  list.replaceChildren();model.replaceChildren();model.hidden=!plan?.model;
  const changes=showChanges(plan);
  if(!plan)return;
  if(comparing)comparePreview(plan,model);
  else if(plan.model){
   const c=plan.model;
   model.append(newNode('small',append()?'Current example':'Worked example'),newNode('strong',c.proof),newNode('div',c.method));
   if(c.stripTask){const visual=newNode('div',undefined,'return-plot');setSafeDom(visual,FractionTasks.picture(c));model.append(visual)}
  }
  list.start=offset+1;
  plan.cards.slice(offset).forEach((card,i)=>{
   const item=newNode('li'),badges=newNode('div',undefined,'lesson-role');
   badges.append(newNode('b','Problem '+(offset+i+1)),newNode('strong',SheetView.stepLabel(card),'lesson-'+card.step));
   if(changes&&changes.origins[i]!==i){
    const from=changes.origins[i];
    badges.append(newNode('span',from<0?'New':'From problem '+(from+1),'lesson-origin'));
   }
   item.append(badges,newNode('div',card.q,'lesson-question'));
   if(card.decision){
    const p=card.prompts[0];item.append(newNode('div',p.q+' · '+p.options.join(' / '),'lesson-decision'));
   }
   const tools=aidText(card);
   if(tools)item.append(newNode('div',tools,'lesson-tools'));
   list.append(item);
  });
  $('preview').scrollTop=0;
 }

 function adjustCounts(d,info){
  const left=24-offset-(retaining()&&!priorPair&&$('extra').checked?other.length:0);
  if(!info.capacity||left<1||![d.together,d.turn,d.exit,d.reviewCount].every(x=>Number.isInteger(x)&&x>=0))return null;
  let model=d.model;
  if(info.capacity===1)model=false;
  let room=Math.min(left,info.capacity-Number(model));
  const desired=info.count||1;
  if(info.count&&room>=desired&&left>=info.total&&model===d.model)return null;
  const n=Math.min(desired,room);
  // Preserve a final independent check and a guided question where possible.
  const exit=d.exit?1:0;
  room=n-exit;
  const together=Math.min(d.together,room);
  room-=together;
  const turn=Math.min(d.turn,room);
  const review=Math.min(d.reviewCount,left-n);
  return {model,counts:[together,turn,review,n-turn-together]};
 }
 function summarizeGuidance(){
  const id=skill(),mode=$('mat').value;
  const mat=mode==='suggested'?L.suggested(id):mode;
  $('digit-start-box').hidden=mat!=='digits';
  const answers=$('answers');
  answers.querySelector('[value="4"]').disabled=id==='compareHalf';
  if(answers.selectedOptions[0]?.disabled)answers.value='3';
  const text=aidText({digits:mat==='digits',strips:mat==='strips',tip:$('hint').checked,jumps:mat==='jumps',blocks:mat==='blocks',counters:mat==='counters',mat,
   decision:$('prompts').value==='decision',prompts:$('prompts').value==='skill'?{length:2}:null,options:+$('answers').value?{length:+$('answers').value}:null});
  const fade=mat==='digits'&&$('digit-start').value==='fade'&&number('together')>1;
  $('guided-label').textContent=(text||'No added supports')+(fade?' · Align first only':'');
 }
 function state(){
  const add=append(),guided=number('together')>0;
  for(const b of dialog.querySelectorAll('[data-pattern]')){
   const matches=!comparing&&patterns[b.dataset.pattern].every((n,i)=>n===number(counts[i]))&&
    (add||$('model').checked===(b.dataset.pattern!=='check'));
   b.setAttribute('aria-pressed',String(matches));
  }
  $('example').hidden=add;$('version-box').hidden=add;
  $('shared-label').hidden=comparing||!guided||(add?starting.copies:+$('copies').value)<2;
  $('review-box').hidden=!(number('total-review')>0);
  $('guided').hidden=!guided;$('optional-label').hidden=add;
  $('retain').hidden=!retaining();
  $('reuse-label').hidden=comparing||!!priorPair;
  $('extra-label').hidden=comparing||!!priorPair||!other.length;
  $('heading-label').hidden=!retaining()||!starting.title&&!starting.directions||
   (comparing?priorPair?.kind!==$('topic').value:!!priorPair||prior.skill!==skill());
  $('destination-note').textContent=add?'Keeps the current questions on version 1, your example and your layout. Other versions are regenerated. Kept questions stay fixed.':
   retaining()?'Check the changes and heading in Lesson preview. Applying the plan replaces the current sheet. Undo brings it back.':
   'Use the same questions for print and digital HTML. This replaces the current questions, title and directions. Undo brings them back.';
  $('apply').textContent=add?'Add problems':'Replace worksheet';
  $('fixed').hidden=!comparing;
  if(!comparing)summarizeGuidance();
 }
 function refresh(){
  const old=+$('version').value;
  next=null;plans=[];resizeTo=null;offset=append()?starting.count:0;
  state();
  $('fix').hidden=true;$('variation').hidden=true;$('status').classList.remove('issue');
  $('issue').textContent=$('available').textContent=$('size').textContent='';
  $('sample-note').hidden=true;$('sample-note').textContent='';
  $('limit-state').textContent='';if(!typed)$('pick').hidden=true;
  try{
   let count;
   if(comparing)count=paired();
   else{
    const d=getSettings(),info=L.summarize(d);
    const limits=L.describe(d.skill,d.level,d.bounds,names(d.skill));
    $('available').textContent=(info.sampled?'At least ':'')+quantity(info.capacity,'distinct fact')+' available';
    $('limit-state').textContent=limits||quantity(info.capacity,'fact')+(info.sampled?' or more':'');
    d.modelPair=refreshExample(info.rows)||null;
    resizeTo=adjustCounts(d,info);
    next=L.build(d,starting,append());
    if(retaining()&&!priorPair)next=revision.revise(starting,next,prior,d,{numbers:reuse(),heading:heading(),extra:$('extra').checked});
    count=next.count-offset;
   }
   plans=sheets.versions(next);
   $('size').textContent=quantity(count,'question')+(append()?' added · '+next.count+' total':comparing?' and two examples':next.modelPair?' and one example':'');
   $('status').textContent=quantity(count,'problem')+' · '+quantity(next.copies,'version');
   const different=new Set(plans.map(p=>p.code)).size;
   if(different<plans.length){
    $('variation').hidden=false;
    $('variation').textContent='Some versions match. Allow more numbers or release shared questions to increase variety.';
   }
  }catch(error){
   next=null;plans=[];
   $('fix').hidden=false;$('issue').textContent=error.message;
   $('shorten').hidden=!resizeTo;
   if(resizeTo?.paired){
    $('shorten').textContent='Use '+quantity(resizeTo.turn+2+resizeTo.stories,'problem')+
     (resizeTo.stories?' including stories':' without stories');
   }else if(resizeTo){
    const n=resizeTo.counts.reduce((a,b)=>a+b,0);
    $('shorten').textContent='Use '+quantity(n,'problem')+(resizeTo.model||!$('model').checked||append()?'':' without the example');
   }
   $('status').classList.add('issue');$('status').textContent='Check the preview';
  }
  $('version').replaceChildren();$('version').hidden=plans.length<2;
  plans.forEach((p,i)=>option($('version'),'Version '+(i+1),i));
  selected($('version'),old);
  $('apply').disabled=$('deal').disabled=!next;
  renderPreview();
 }
 function setCounts(values){
  counts.forEach((key,i)=>$(key).value=values[i]);
 }
 function open(fromGuide=null){
  if(dialog.open)return;
  starting=versions.length?sheets.editable(versions[0].s):null;
  const d=fromGuide||revision.settings(starting);
  const recipe=fromGuide?null:pairs.settings(starting);
  prior=!fromGuide&&revision.planned(starting)?d:null;priorPair=recipe;
  other=prior&&!recipe?revision.extras(starting,prior):[];
  $('extra-text').textContent='Keep extra questions · '+other.map(i=>i+1).join(', ');
  $('reuse').checked=$('extra').checked=$('heading').checked=true;
  $('changes').open=false;
  pairedDraft=false;pairSeed=d.seed;
  populatePairs(recipe||{...pairs.defaults(d.skill),level:d.level},!!recipe);
  typed=false;sample=d.modelPair;$('digit-start').value=d.digitStart||'aligned';seed=d.seed;
  $('skill').value=d.skill;ranges($('level'),d.skill,d.level);
  chooseSkills(d.review,d.reviewLevel);
  $('destination').value='replace';$('destination').options[1].disabled=!starting||starting.count>=24||current?.number>1;
  $('format').value=d.format;$('copies').value=String(d.copies);
  setCounts([d.together,d.turn,d.reviewCount,d.exit]);
  mats(d.mat);$('answers').value=String(d.answers);
  for(const [name,value] of Object.entries({model:d.model,hint:d.hint,optional:d.optional,shared:d.shared}))
   $(name).checked=value;
  $('prompts').value=d.steps==='decision'?'decision':d.steps?'skill':'off';
  $('limit-panel').open=!!L.describe(d.skill,d.level,d.bounds,names(d.skill));
  $('pick').open=$('guided').open=false;
  renderLimits(d.bounds);$('version').replaceChildren();refresh();
  dialog.showModal();$('scroll').scrollTop=dialog.scrollTop=0;
  $('title').focus({preventScroll:true});
 }
 for(const [id,t] of Object.entries(pairs.topics))option($('topic'),t.name,id);
 $('compare').onclick=()=>{setComparing(!comparing);refresh()};
 $('free').onclick=()=>{setPair(null);refresh();$('anchor').focus()};
 for(const s of skills)option($('skill'),s.title,s.id);
 for(let i=1;i<=6;i++)option($('copies'),quantity(i,'version'),i);
 launch.onclick=$('revise').onclick=()=>open();
 $('append').onclick=()=>{
  open();
  if(!$('destination').options[1].disabled){
   setComparing(false);$('destination').value='append';typed=false;sample=null;
   setCounts([0,Math.min(3,24-starting.count),0,0]);refresh();
  }
 };
 $('cancel').onclick=()=>dialog.close();
 dialog.addEventListener('close',()=>{if(!dialog.open){starting=next=sample=resizeTo=prior=priorPair=null;plans=[];$('cards').replaceChildren();$('model-card').replaceChildren()}});
 for(const button of dialog.querySelectorAll('[data-pattern]')){
  button.onclick=()=>{
   setComparing(false);setCounts(patterns[button.dataset.pattern]);
   $('model').checked=button.dataset.pattern!=='check';refresh();
  };
 }
 $('deal').onclick=()=>{
  const code=plans[0]?.code;
  if(reuse())$('reuse').checked=false;
  if(comparing)pairSeed=pairSeed%999999+1;else seed=seed%999999+1;
  refresh();
  if(code&&plans[0]?.code===code){
   $('variation').hidden=false;
   $('variation').textContent='The same facts came up. Widen the limits for more variety.';
   $('status').textContent='Same questions';
  }
 };
 $('reset').onclick=()=>{renderLimits();typed=false;sample=null;refresh()};
 $('shorten').onclick=()=>{
  if(!resizeTo)return;
  if(resizeTo.paired){$('mixed').value=String(resizeTo.turn);$('stories').value=resizeTo.format}
  else{$('model').checked=resizeTo.model;setCounts(resizeTo.counts)}
  refresh();
  $('preview-heading').focus();
 };
 $('auto-pick').onclick=()=>{typed=false;sample=null;refresh();$('first').focus()};
 $('show').onclick=()=>{$('preview-heading').focus();$('preview').scrollIntoView({block:'start'})};
 $('settings').onclick=()=>{$(comparing?'topic':'skill').focus();$('inputs').scrollIntoView({block:'start'})};
 dialog.addEventListener('change',e=>{
  const t=e.target;
  if(t.type==='number')return;
  if(t===$('reuse')&&retaining())seed=t.checked?prior.seed:seed%999999+1;
  if(t===$('version')){renderPreview();return}
  if(comparing){
   if(t===$('topic')){setTopic(band());setPair(null)}
   if(t===$('band'))setPair(null);
   if(t===$('sequence'))setPair(anchor);
   if(t===$('anchor'))setPair(t.value?[+t.value]:null);
   if(t===$('match'))anchor=[+$('anchor').value,+t.value];
   refresh();return;
  }
  if(t===$('skill')){
   if(!pairedDraft)populatePairs({...pairs.defaults(t.value),level:level()},false);
   ranges($('level'),skill(),level());chooseSkills($('review').value,+$('review-level').value);
   mats('suggested');$('digit-start').value=SheetMath.wide.ids.includes(skill())?'fade':'aligned';
  }
  if(t===$('skill')||t===$('level')){if(!pairedDraft){setTopic(level());setPair(null)}renderLimits();typed=false;sample=null}
  if(t===$('review'))ranges($('review-level'),t.value,+$('review-level').value);
  if(t.id.startsWith('lesson-pattern-')){
   const i=+t.id.split('-').at(-1),min=$('min-'+i);
   if(t.value==='one'&&min?.parentElement.hidden&&sample&&!typed&&!min.dataset.edited&&min.value===min.min){
    const c=SheetMath.make(skill(),sample);
    min.value=String([sample[0],sample[1],c.rank??c.n][i]);
   }
   fieldState(i);
  }
  if(t===$('first')||t===$('second')){
   if(t.tagName==='INPUT')return;
   chooseExample();
  }
  refresh();
 });
 dialog.addEventListener('input',e=>{
  if(e.target.type!=='number')return;
  if(e.target.id.startsWith('lesson-min-'))e.target.dataset.edited='true';
  refresh();
 });
 $('apply').onclick=()=>{
  if(!next)return;
  const setup=next,start=offset,number=+$('version').value;
  dialog.close();keyShown=false;
  commitSheet(setup);
  if(number&&versions[number]){el('version').value=String(number);preview()}
  el('status').textContent+=' · '+(start?'Added '+quantity(setup.count-start,'problem'):'Lesson ready')+'. Undo restores the previous sheet.';
  const anchor=el('teach-sheet');anchor.focus({preventScroll:true});el('work').scrollIntoView({block:'start'});
 };
 if(help==='plan'&&target===start)open();
 return {open};
})();
