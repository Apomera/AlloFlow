// Lesson planning uses the worksheet's existing problems, print and HTML
// renderers. A limit travels with its row, so edits and returns do not depend
// on the position of the problem in the original lesson.
function createWorksheetLessons(math,skills,api){
 const {base,restore,editable,readCard,example,order,pool,digitSkills,blockSkills,counterSkills,jumpSkills,stripSkills}=api;
 const check=(ok,message='Choose valid number limits for this skill.')=>{if(!ok)throw Error(message)};
 const number=(v,lo,hi)=>Number.isInteger(v)&&v>=lo&&v<=hi;
 const find=id=>skills.find(skill=>skill.id===id);
 const caption=id=>find(id).title;
 const phases={together:'Together',turn:'Your turn',review:'Review',exit:'Exit check'};
 const stock=new Map();
 // The same addition or product with the factors reversed can give away an
 // independent answer. A missing operand remains distinct from a missing sum.
 function identity(card){
  const m=card.math?.match(/^(\d+|□) ([+×]) (\d+|□) = (\d+|□)$/);
  if(!m)return card.math||card.q;
  return [m[1],m[3]].sort().join(' '+m[2]+' ')+' = '+m[4];
 }
 // Inverse forms may be useful in review, but a related reviewed equation
 // should not supply the answer to an exit problem when another fact fits.
 function family(c){
  if(c.nonWhole||(c.n!==undefined&&(typeof c.n!=='number'||c.n<0)))return c.id+'/'+c.a+'/'+c.b;
  const m=c.math?.match(/^(\d+|□) ([+×−÷]) (\d+|□) = (\d+|□)$/);
  let a,b,op;
  if(m){
   const value=v=>v==='□'?c.n:Number(v);
   op=m[2];a=value(m[1]);b=value(m[3]);
   if(op==='−'||op==='÷'){a=value(m[4]);op=op==='−'?'+':'×'}
  }else if(['half','quarters','fraction'].includes(c.id)){
   op='×';b=c.id==='half'?2:4;a=c.a/b;
  }else if(c.id==='tenths'){
   op='×';a=c.a;b=10;
  }else if(c.stripTask)return math.fractions.family(c.id,[c.a,c.b]);
  else return identity(c);
  return Math.min(a,b)+op+Math.max(a,b);
 }
 const wide=id=>math.wide.ids.includes(id);
 function record(id,pair){
  const c=math.make(id,pair);
  return {pair,values:[...pair,c.rank??c.n],key:identity(c),comparison:!!c.rank,family:family(c),n:c.n,math:c.math};
 }
 function catalog(id,level,bounds){
  check(find(id)&&[0,1].includes(level));
  const range=wide(id)?bounds||math.wide.limits(id,level):null;
  const key=id+'/'+level+(range?'/'+range.flat().join('/'):'');
  if(stock.has(key))return stock.get(key);
  const rows=(range?math.wide.pool(id,level,range):pool(id,level)).map(pair=>record(id,pair));
  // Only keep a small number of edited ranges while the planner is open.
  if(range)while(stock.size>=100)stock.delete(stock.keys().next().value);
  const limits=range||[0,1,2].map(i=>{
   const values=rows.map(r=>r.values[i]);
   return [Math.min(...values),Math.max(...values)];
  });
  stock.set(key,{rows,limits});return stock.get(key);
 }
 const limits=(id,level)=>catalog(id,level).limits.map(x=>x.slice());
 function normalize(id,level,bounds){
  check(Array.isArray(bounds)&&bounds.length===3);
  return catalog(id,level).limits.map(([lo,hi],i)=>{
   const pair=bounds[i];
   check(Array.isArray(pair)&&pair.length===2&&number(pair[0],lo,hi)&&number(pair[1],pair[0],hi));
   return pair.slice();
  });
 }
 const allowed=(values,bounds)=>!bounds||bounds.every(([a,b],i)=>values[i]>=a&&values[i]<=b);
 const inside=(id,pair,bounds)=>{
  const c=math.make(id,pair);
  return allowed([pair[0],pair[1],c.rank??c.n],bounds);
 };
 const list=(id,level,bounds)=>catalog(id,level,bounds).rows.filter(r=>allowed(r.values,bounds));
 const unique=rows=>new Set(rows.map(x=>x.key)).size;
 const same=(a,b)=>a&&b&&a[0]===b[0]&&a[1]===b[1];
 const planned=s=>!!s.modelPair||!!s.items?.some(t=>t[4]?.bounds);
 const reserveFamily=id=>math.groups.ids.includes(id)||wide(id)||math.doubles.ids.includes(id)||math.missing.ids.includes(id);
 const fixedKey=s=>s.support!=='plain'?identity(example(s)):null;
 function options(s,id,level,bounds){
  const key=fixedKey(s),reserved=api.examples.reserved(s);
  if(key){
   const model=example(s);
   if(reserveFamily(model.id)||reserveFamily(id))
    for(const f of api.examples.shown(model))reserved.add(f);
  }
  return list(id,level,bounds).filter(r=>r.key!==key&&!reserved.has(r.family)).map(r=>r.pair.slice());
 }
 function describe(id,level,bounds,names){
  const base=limits(id,level);
  return bounds.flatMap(([lo,hi],i)=>lo===base[i][0]&&hi===base[i][1]?[]:
   [i===2&&id==='compareHalf'?math.fractions.relationNames.slice(lo-1,hi).join(' or ')+' one half':names[i]+' '+(lo===hi?'= '+lo:lo+'–'+hi)]).join(' · ');
 }
 // Find a distinct fact for every movable row. Allocate narrow ranges first,
 // then move an earlier assignment only if it frees a needed number. This
 // matters when a review skill and the main skill can produce the same fact.
 function allocate(s,indices,{history=[],avoid=[],blocked=[],omit=[],excludeOld=false,strict=true}={}){
  const flexible=new Set(indices),used=new Set(),answers=new Set(),families=new Map(),prior=new Set(avoid.map(identity));
  const amounts=s.items.some(t=>t?.[4]&&(math.groups.ids.includes(t[4].id)||wide(t[4].id)||math.missing.ids.includes(t[4].id)));
  const mark=(f,delta)=>families.set(f,(families.get(f)||0)+delta);
  function reserve(c){used.add(identity(c));answers.add(c.n);mark(family(c),1)}
  blocked.forEach(reserve);
  if(s.support!=='plain')reserve(example(s));
  const demos=api.examples.models(s),reserved=new Set(demos.concat(omit).flatMap(c=>[...api.examples.shown(c)]));
  if(s.support!=='plain'&&(reserveFamily(example(s).id)||amounts))
   for(const f of api.examples.shown(example(s)))reserved.add(f);
  demos.forEach(reserve);
  s.items.forEach((_,i)=>{if(!flexible.has(i))reserve(readCard(s,i))});
  const choices=new Map(),answerKeys=new Map(),owners=new Map(),chosen=new Map();
  for(const i of indices){
   const token=s.items[i],{id,level,bounds}=token[4],old=token[0]!=null?readCard(s,i):null;
   const oldKey=old?identity(old):null;
   const lastVersions=new Set(history.map(cfg=>identity(readCard(cfg,i))));
   const previousAnswers=new Set(history.map(cfg=>readCard(cfg,i).n));
   const candidates=list(id,level,bounds).filter(r=>!reserved.has(r.family)&&!used.has(r.key)&&!(excludeOld&&oldKey===r.key));
   const best=new Map();
   for(const f of order(candidates,s.seed*43+i*6151)){
    const cost=256*Number(oldKey===f.key)+128*Number(same(token,f.pair))+64*Number(prior.has(f.key))+
     32*Number(lastVersions.has(f.key))+16*Number(old?.n===f.n)+8*Number(previousAnswers.has(f.n))+2*Number(answers.has(f.n));
    if(!best.has(f.key)||cost<best.get(f.key).cost)best.set(f.key,{f,cost});
   }
   choices.set(i,[...best.values()].sort((a,b)=>a.cost-b.cost));
  }
  function place(i,option){
   const {f}=option,prev=chosen.get(i);
   if(prev){
    owners.delete(prev.key);mark(prev.family,-1);
    answerKeys.set(prev.n,answerKeys.get(prev.n)-1);
   }
   chosen.set(i,f);mark(f.family,1);owners.set(f.key,i);answerKeys.set(f.n,(answerKeys.get(f.n)||0)+1);
  }
  function assign(i,seen){
   const rows=choices.get(i);
   let free=null,score=Infinity;
   for(const option of rows){
    const {f,cost}=option;
    if(seen.has(f.key)||owners.has(f.key))continue;
    const value=cost+(amounts?600*(families.get(f.family)||0):12*Number(families.get(f.family)>0))+4*(f.comparison?(answerKeys.get(f.n)||0):Number(answerKeys.get(f.n)>0));
    if(value<score){free=option;score=value}
    if(!value)break;
   }
   if(free){place(i,free);return true}
   for(const option of rows){
    const key=option.f.key;
    if(seen.has(key))continue;
    seen.add(key);
    if(assign(owners.get(key),seen)){place(i,option);return true}
   }
   return false;
  }
  const sorted=indices.slice().sort((i,j)=>choices.get(i).length-choices.get(j).length);
  for(const i of sorted){
   if(assign(i,new Set()))continue;
   const row=s.items[i],name=caption(row[4].id);
   if(!strict&&row[0]!=null){
    // Teachers can intentionally duplicate a problem after making a lesson.
    // Keep that row intact when its range has no other available fact.
    continue;
   }
   throw Error(excludeOld?'Problem '+(i+1)+' has no unused alternative in '+name+'. Widen the number limits or choose fewer questions.':
    'There are not enough different facts in '+name+'. Widen the number limits or ask for fewer problems.');
  }
  const items=s.items.map((row,i)=>chosen.has(i)?[...chosen.get(i).pair,...row.slice(2)]:row);
  return {...s,items};
 }
 function reroll(raw,index,history=[]){
  const s=editable(raw),swap=index>=0;
  if(!swap)s.seed=s.seed%999999+1;
  const indices=swap?[index]:s.items.flatMap((row,i)=>row[3]?[]:[i]);
  return restore(allocate(s,indices,{history,strict:swap,excludeOld:swap}));
 }

 // A selected fact may be modeled in the guided half. Do not put it, its
 // reverse or the worksheet example into the new independent questions.
 function practice(raw,original,mode,keepBounds){
  const s=editable(raw),guide=mode==='coach',count=s.items.length;
  const indices=s.items.flatMap((row,i)=>find(row[4].id)?[i]:[]);
  check(indices.length,'Select a Studio problem for new numbers. For custom questions only, choose Guided retry.');
  check(!guide||count+indices.length<=24,'This plan needs '+(count+indices.length)+' problems. Select fewer or choose Guided retry to stay within 24.');
  const selected=s.items.map((_,i)=>readCard(s,i)),blocked=selected.slice();
  if(original.model)blocked.push(original.model);
  s.seed=s.seed%999999+1;
  const next=[];
  if(guide){
   s.items=s.items.map(([a,b,style,,m])=>[a,b,style,true,{...m,step:'together'}]);
   for(const i of indices){
    const [,,style,,{id,level,bounds,room}]=s.items[i];
    const meta={id,level,tip:'',mat:'none',prompts:'off',step:'turn',choiceCount:0,authored:true};
    if(room)meta.room=room;
    if(keepBounds&&bounds)meta.bounds=bounds;
    next.push(s.items.length);
    s.items.push([null,null,style,false,meta]);
   }
   if(original.model?.id===s.skill&&s.items.every(t=>t[4].id===s.skill&&t[4].level===s.level)&&
      original.s.level===s.level&&!selected.some(c=>identity(c)===identity(original.model))){
    s.modelPair=[original.model.a,original.model.b];
    s.support='model';
   }
   s.title=s.support==='model'?caption(s.skill):'Guided practice';
   s.directions=(s.support==='model'?'Study the example. ':'')+'Solve the first part together. Try the new numbers on your own.';
  }else{
   for(const i of indices){
    if(!keepBounds)delete s.items[i][4].bounds;
    next.push(i);
   }
  }
  s.count=s.items.length;
  const omit=original.cards.flatMap(c=>c.demo?[c.demo]:[]);
  if(original.model&&reserveFamily(original.model.id))omit.push(original.model);
  return restore(allocate(s,next,{avoid:original.cards,blocked,omit}));
 }
 function defaults(skill,level=1){
  const review=({fiveGroups:'groups',splitTimes:'fiveGroups',shareTens:'share',shareTrade:'shareTens',wideAdd:'columns',carryPlaces:'regroupAdd',wideSubtract:'columnSubtract',tradePlaces:'regroupSubtract',crossZeros:'tradePlaces',startMinus:'parts',missingTake:'box',startDivide:'groups',missingGroups:'share',doubles:'line',nearDoubles:'doubles',makeWhole:'half',equivalent:'makeWhole',compareHalf:'equivalent',parts:'ten',regroupAdd:'trade',columnSubtract:'parts',regroupSubtract:'unbundle'})[skill]||'parts';
  return {skill,level,bounds:limits(skill,level),format:'both',copies:1,seed:1,model:true,modelPair:null,
   together:2,turn:2,exit:1,review,reviewLevel:0,reviewCount:0,shared:true,
   mat:'suggested',digitStart:wide(skill)?'fade':'aligned',hint:true,steps:true,answers:0,optional:false};
 }
 function suggested(skill){
  if(wide(skill))return 'digits';
  if(stripSkills.includes(skill))return 'strips';
  if(['columns','unbundle','trade',...math.columns.ids].includes(skill))return 'blocks';
  if(skill==='line')return 'jumps';
  if(counterSkills.includes(skill))return 'counters';
  return 'skill';
 }
 function summarize(d){
  const {skill,level,bounds}=d;
  const rows=list(skill,level,normalize(skill,level,bounds));
  const exact=d.modelPair;
  // A typed example can be outside the menu's bounded sample.
  if(wide(skill)&&math.wide.valid(skill,exact,level)&&inside(skill,exact,bounds)&&!rows.some(r=>same(r.pair,exact)))
   rows.unshift(record(skill,exact.slice()));
  const count=d.together+d.turn+d.exit;
  const sampled=wide(skill)&&math.wide.count(skill,level,bounds)>math.wide.maximum;
  return {rows,sampled,capacity:unique(rows),count,total:count+d.reviewCount};
 }
 function validate(d,append){
  const {skill,level,format,copies,seed,together,turn,exit,reviewCount,review,reviewLevel,answers,mat,modelPair}=d;
  check(find(skill)&&[0,1].includes(level)&&['both','math','stories','tiles'].includes(format));
  check(number(copies,1,6)&&number(seed,1,999999));
  check([together,turn,exit,reviewCount].every(v=>number(v,0,24)),'Use whole numbers from 0 to 24 for each part of the lesson.');
  check([d.model,d.shared,d.hint,d.optional].every(v=>typeof v==='boolean')&&[true,false,'decision'].includes(d.steps));
  check(['suggested','none','skill'].includes(mat)||mat==='digits'&&digitSkills.includes(skill)||mat==='strips'&&stripSkills.includes(skill)||mat==='jumps'&&jumpSkills.includes(skill)||mat==='blocks'&&blockSkills.includes(skill)||mat==='counters'&&counterSkills.includes(skill));
  check(d.digitStart===undefined||['aligned','copy','fade'].includes(d.digitStart));
  check([0,2,3,4].includes(answers));
  const info=summarize(d),sample=!append&&d.model?1:0;
  check(info.count,'Include at least one Together, Your turn or Exit check problem.');
  check(info.total+(append?.count||0)<=24,append?'This worksheet has room for '+(24-append.count)+' more problems.':'Keep the lesson within 24 problems.');
  check(info.capacity,'No numbers meet those limits. Try a wider range.');
  const demand=info.count+sample;
  check(info.capacity>=demand,'These limits allow '+info.capacity+' distinct '+(info.capacity===1?'fact':'facts')+'. You need '+demand+
   (sample?' including the worked example':'')+'. Widen the limits or reduce the counts.');
  if(sample&&modelPair)check(Array.isArray(modelPair)&&modelPair.length===2&&info.rows.some(r=>same(r.pair,modelPair)),
   'Choose another example within the number limits.');
  if(reviewCount){
   check(find(review)&&[0,1].includes(reviewLevel)&&review!==skill,'Choose a different skill for review.');
   const capacity=unique(list(review,reviewLevel));
   check(reviewCount<=capacity,'This review range has '+capacity+' distinct facts. Choose fewer review problems or widen the range.');
  }
  return info;
 }
 function positions(d){
  const rows=Array(d.together).fill('together');
  const middle=d.turn+d.reviewCount;
  // Space review questions across the middle, keeping all exit items last.
  for(let i=0;i<middle;i++){
   const review=Math.floor((i+1)*d.reviewCount/middle)>Math.floor(i*d.reviewCount/middle);
   rows.push(review?'review':'turn');
  }
  return rows.concat(Array(d.exit).fill('exit'));
 }
 function build(settings,current=null,append=false){
  const before=current?editable(current):null,source=append?before:null;
  check(!append||source,'Open a valid worksheet before adding a lesson.');
  const d=settings,{skill,level,seed,copies,format}=d;
  const info=validate(d,source);
  let s;
  if(source)s={...source,items:source.items.slice(),seed};
  else{
   const layout={};
   if(before)for(const key of ['size','layout','columns','space','workRows','nameLine','font'])layout[key]=before[key];
   const digital={single:true,contrast:false,work:'optional',...before?.digital};
   delete digital.bySection;
   if(d.optional&&d.together)digital.aids='ask';else delete digital.aids;
   s={...base(skill),...layout,digital,level,copies,format,seed,support:d.model?'model':'plain',
    directions:d.together?'Work together first. Try the remaining problems on your own.':'Solve each problem. Show or tell how you know.'};
   if(d.together===info.total)s.directions='Work together. Show or tell how you know.';
   if(d.model)s.modelPair=(d.modelPair||info.rows[Math.floor(info.rows.length*.4)].pair).slice();
  }
  const phases=positions(d),indices=[];
  phases.forEach((step,j)=>{
   const review=step==='review',guided=step==='together',id=review?d.review:skill,range=review?d.reviewLevel:level;
   const story=format==='stories'||format==='both'&&phases.length>1&&(j===phases.length-1||j%3===1&&j<phases.length-2);
   const mat=d.mat==='suggested'?suggested(id):d.mat;
   const m={id,level:range,step,bounds:review?limits(id,range):normalize(id,range,d.bounds),
    tip:guided&&d.hint?(d.steps==='decision'?api.decisions.cue(id):math.make(id,pool(id,range)[0]).cue):'',mat:guided?mat:'none',
    choiceCount:guided?d.answers:0,prompts:guided&&d.steps?(d.steps==='decision'?'decision':'skill'):'off'};
   if(guided&&mat==='digits')m.digits={mode:d.digitStart==='copy'||d.digitStart==='fade'&&j>0?'copy':'aligned',width:0};
   indices.push(s.items.length);
   s.items.push([null,null,format==='tiles'?3:story?1+(j+seed)%2:0,!!(guided&&d.shared&&s.copies>1),m]);
  });
  s.count=s.items.length;
  return restore(allocate(s,indices));
 }
 // Reconstruct editable choices from the current rows, including changes
 // after reopening a setup. Never use a stale parallel copy of the worksheet.
 function settings(raw){
  const current=raw&&raw.source==='studio'?editable(raw):null;
  const first=current?.items.find(t=>t[4].bounds&&t[4].step!=='review')?.[4];
  const skill=first?.id||current?.skill||'bridge',level=first?.level??current?.level??1;
  const d=defaults(skill,level);
  if(!current)return d;
  Object.assign(d,{copies:current.copies,format:current.format,seed:current.seed});
  if(!first){
   if(current.review)d.review=current.review;
   return d;
  }
  d.bounds=normalize(skill,level,first.bounds);
  const rows=current.items.filter(t=>t[4].bounds);
  for(const step of ['together','turn','exit'])d[step]=rows.filter(t=>t[4].step===step&&t[4].id===skill).length;
  if(!d.together&&!d.turn&&!d.exit)d.turn=1;
  const review=rows.find(t=>t[4].step==='review'&&t[4].id!==skill)?.[4];
  if(review){
   d.review=review.id;d.reviewLevel=review.level;
   d.reviewCount=rows.filter(t=>t[4].step==='review'&&t[4].id===review.id).length;
  }
  d.model=!!(current.modelPair&&current.support!=='plain'&&current.skill===skill&&current.level===level);
  if(d.model&&inside(skill,current.modelPair,d.bounds))d.modelPair=current.modelPair.slice();
  const guided=rows.find(t=>t[4].step==='together'&&t[4].id===skill);
  if(guided){
   const m=guided[4];
   if(current.copies>1)d.shared=guided[3];
   d.mat=['digits','strips','jumps','blocks','counters','none','skill'].includes(m.mat)?m.mat:'suggested';
   if(m.mat==='digits')d.digitStart=m.digits?.mode==='copy'?'copy':
    rows.some(t=>t[4].step==='together'&&t[4].id===skill&&t[4].digits?.mode==='copy')?'fade':'aligned';
   d.hint=!!m.tip;d.steps=m.prompts==='decision'?'decision':m.prompts==='skill';d.answers=m.choiceCount||0;
   d.optional=current.digital?.aids==='ask';
  }
  return d;
 }
 return {phases,identity,family,limits,normalize,inside,options,describe,planned,allocate,reroll,
  practice,defaults,suggested,summarize,build,settings};
}
if(typeof module==='object'&&module.exports)module.exports=createWorksheetLessons;
