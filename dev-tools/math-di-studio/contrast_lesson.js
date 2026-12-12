// Teacher chooses a point of comparison. No return file, typed response,
// private answer, rating or student identifier is an input to the generator.
function createContrastLesson(sheets,math){
 const {lessons:L,examples:X}=sheets;
 const check=(v,message='Choose a valid starting problem.')=>{if(!v)throw Error(message)};
 const {guide,known,shape,axes}=typeof module==='object'&&module.exports?require('./contrast_notes.js'):ContrastNotes;
 const cache=new Map();
 const both=(p,t)=>p&&t&&p[0]===t[0]&&p[1]===t[1];
 function catalog(id,level){
  check(known(id)&&[0,1].includes(level));
  const key=id+level;
  if(!cache.has(key))cache.set(key,math.pool(id,level).map(pair=>{
   const c=math.make(id,pair);
   return {pair,c,family:L.family(c),facts:X.shown(c)};
  }));
  return cache.get(key);
 }
 function shown(row){
  const facts=new Set(row.facts);
  const c=row.c;
  if(c.id==='makeWhole'){
   facts.add(math.fractions.family(c.id,[c.b-c.a,c.b]));
   facts.add(L.family({math:c.b+' − '+c.a+' = '+(c.b-c.a)}));
  }
  if(c.id==='equivalent'){
   for(const x of [c.a,c.b])facts.add(L.family({math:x+' × 2 = '+(2*x)}));
  }
  return facts;
 }
 function separated(a,b){
  return a.family!==b.family&&!(a.c.id==='makeWhole'&&b.c.id==='makeWhole'&&a.c.b===b.c.b&&a.c.a+b.c.a===a.c.b);
 }
 // A teacher equation needs an exact operation, location of the unknown and
 // result. Treat a free-text prompt as unclassified regardless of its key.
 function match(plan,i){
  const c=plan.cards[i],token=plan.s.items?.[i],m=token?.[4];
  if(!c||c.written)return null;
  if(known(c.id)){
   const id=c.id,level=m?.level??plan.s.level,pair=[c.a,c.b];
   return {id,level,pair,style:token[2],...(m?.bounds?{bounds:m.bounds.map(r=>r.slice())}:{})};
  }
  if(c.id!=='own')return null;
  const hit=math.wide.match(c);
  if(hit)return {...hit,style:0,equation:true};
  const op=c.math.split(' ')[1];
  let list=op==='×'?['groups','factor','fiveGroups','splitTimes']:op==='÷'?['share','startDivide','missingGroups','shareTens','shareTrade']:
   op==='+'?['ten','teen','bridge','trade','line','columns','regroupAdd','story','box','doubles','nearDoubles']:['startMinus','missingTake','parts','back','unbundle','columnSubtract','regroupSubtract'];
  for(const id of list){
   const hit=catalog(id,1).find(row=>row.c.math===c.math&&row.c.n===c.n);
   if(hit)return {id,level:1,pair:hit.pair.slice(),style:0,equation:true};
  }
  return null;
 }
 function start(id,level=1){
  const rows=catalog(id,level);
  return {id,level,pair:rows[Math.floor(rows.length*.45)].pair.slice(),style:0};
 }
 // Start at the exact requested fact, even if it was typed. Include
 // alternatives with the same first and second numbers for comparisons.
 function neighbors(id,level,pair,bounds){
  if(!math.wide.ids.includes(id))return catalog(id,level);
  check(math.wide.valid(id,pair,level));
  const limits=bounds||math.wide.limits(id,level);
  check(L.inside(id,pair,limits));
  const facts=new Map(),add=p=>facts.set(p.join('/'),p);
  add(pair);
  for(let k=0;k<2;k++){
   const fixed=limits.map((r,i)=>i===k?[pair[i],pair[i]]:r);
   math.wide.pool(id,level,fixed).forEach(add);
  }
  math.wide.pool(id,level,limits).forEach(add);
  return [...facts.values()].map(row=>{
   const c=math.make(id,row);
   return {pair:row,c,family:L.family(c),facts:X.shown(c)};
  });
 }
 function prepare(target,keep=true){
  const {id,level,pair,style}=target||{};
  check(known(id)&&[0,1].includes(level)&&[0,1,2,3].includes(style)&&Array.isArray(pair)&&pair.length===2);
  const bounds=keep&&target.bounds?L.normalize(id,level,target.bounds):null;
  const rows=neighbors(id,level,pair,bounds),anchor=rows.find(t=>both(t.pair,pair));check(anchor);
  check(!bounds||L.inside(id,pair,bounds));
  const valid=rows.filter(t=>(!bounds||L.inside(id,t.pair,bounds))&&separated(anchor,t));
  const models=valid.filter(t=>!shown(t).has(anchor.family));
  const choices=axes(anchor.c).map(([key,label,question])=>{
   const group=models.filter(t=>shape(anchor.c,key)===shape(t.c,key));
   return {key,label,question,group};
  }).filter(g=>g.group.length);
  if(!choices.length&&models.length)choices.push({key:'task',label:'Compare two problems',question:guide(anchor.c).compare,group:models});
  return {id,level,style,bounds,anchor,valid,choices};
 }
 function choices(target,keep=true){
  const ctx=prepare(target,keep);
  return ctx.choices.map(({key,label,question,group})=>({key,label,question,count:group.length}));
 }

 function distance(p,t){
  return Math.abs(p.c.a-t.c.a)+Math.abs(p.c.b-t.c.b);
 }
 const first=(rows,cost)=>{
  let best,score=Infinity;
  for(const row of rows){
   const n=cost(row);
   if(n<score){best=row;score=n}
  }
  return best;
 };
 function choose(ctx,focus,count,variation,review,avoid){
  const {anchor,valid}=ctx;
  const same=t=>focus.key!=='task'&&shape(anchor.c,focus.key)===shape(t.c,focus.key);
  const recent=t=>avoid.has(t.family)?1:0;
  // Distinct numbers help learners name each role, for example three
  // groups with five in each. Prefer those to three groups of three.
  const equalRoles=({c})=>{
   if(['groups','bridge','line'].includes(c.id))return c.a===c.b?45:0;
   if(['share','factor','parts','ten','half','quarters','story','box','makeWhole'].includes(c.id))return c.b===c.n||c.a===c.n?45:0;
   return 0;
  };
  const cost=t=>distance(anchor,t)+equalRoles(t)+300*recent(t)+20*Number(anchor.c.n===t.c.n);
  const models=focus.group.slice().sort((p,q)=>cost(p)-cost(q));
  const offset=variation%models.length;
  for(const model of models.slice(offset).concat(models.slice(0,offset))){
   const reserved=shown(model);
   if(count===1)return {model};
   const pool=valid.filter(t=>!reserved.has(t.family)&&separated(t,model));
   // A small guided change first. Prefer an independent new context with
   // a different answer and another skill between the two attempts.
   const near=first(pool,t=>cost(t)+Number(!same(t))*100+15*Number(model.c.n===t.c.n));
   if(!near)continue;
   if(count===2)return {model,near};
   const set=[model,anchor,near];
   const last=first(pool.filter(t=>separated(near,t)),t=>
    500*recent(t)+equalRoles(t)+100*Number(set.some(u=>u.c.n===t.c.n))+40*Number(same(t))+
    15*Number(t.c.a===near.c.a||t.c.b===near.c.b)+Math.abs(distance(anchor,t)-5));
   if(!last)continue;
   set.push(last);
   const earlier=catalog(review,0).filter(t=>!reserved.has(t.family)&&set.every(u=>separated(u,t)));
   const practice=first(earlier,t=>15*recent(t)+equalRoles(t)+25*Number(set.some(u=>u.c.n===t.c.n))+
    Math.abs((t.c.a+t.c.b)%7-((variation+3)%7)));
   if(practice)return {model,near,last,practice};
  }
  throw Error('There are too few different facts for this sequence. Try a shorter set or a different comparison.');
 }

 function build(plan,target,options={}){
  const {count=4,keep=true,variation=0,display='ask',mat=true,steps=true,story=true}=options;
  check([1,2,4].includes(count)&&[keep,mat,steps,story].every(x=>typeof x==='boolean')&&
   Number.isInteger(variation)&&variation>=0&&variation<10000&&['open','ask'].includes(display));
  const ctx=prepare(target,keep),{id,level,style,anchor,bounds}=ctx;
  const coaching=guide(anchor.c),review=options.review||coaching.review;
  check(known(review)&&review!==id,'Choose a different review skill.');
  const focus=options.focus?ctx.choices.find(v=>v.key===options.focus):ctx.choices[0];
  check(focus,'No other example fits. Widen the range or clear the lesson limits here.');
  const source=plan.s,avoid=new Set(plan.cards.map(L.family));
  if(plan.model)avoid.add(L.family(plan.model));
  for(const c of plan.cards)if(c.demo)avoid.add(L.family(c.demo));
  const {model,near,last,practice}=choose(ctx,focus,count,variation,review,avoid);
  const section={title:'Work together',directions:'Compare the example and the problem. Show what changes and what stays the same.'};
  const alone={title:'Try on your own',directions:'Start each problem without the example. Explain how you checked.'};
  const first={id,level,mat:mat?L.suggested(id):'none',step:'together',authored:true,section,
   tip:anchor.c.cue,prompts:steps?'skill':'off',choiceCount:0,
   demo:{id,level,pair:model.pair.slice(),style:0,picture:true,display,explain:coaching.model}};
  if(bounds)first.bounds=bounds;
  const items=[[...anchor.pair,style,true,first]];
  function add(row,step,format=0){
   const prior=step==='review';
   const m={id:row.c.id,level:prior?0:level,mat:'none',tip:'',prompts:'off',step,section:alone,
    hideHelp:true,choiceCount:0,authored:true};
   if(!prior&&bounds)m.bounds=bounds;
   items.push([...row.pair,format,false,m]);
  }
  if(near)add(near,'turn');
  if(practice)add(practice,'review');
  if(last)add(last,'exit',story?(style===1?2:1):0);
  // Only the layout choices and generated math travel to this new copy.
  const {size,layout,columns,space,workRows,nameLine,font}=source;
  const digital={contrast:false,work:'optional',...source.digital,single:true};
  delete digital.bySection;delete digital.aids;
  const setup=sheets.restore({...sheets.base(id),items,count,level,support:'plain',
   title:count===1?'Compare two problems':'Compare, then solve',size,layout,columns,space,workRows,nameLine,font,
   directions:'Show your thinking with numbers, a drawing or words.',
   digital});
  const v=sheets.plan(setup);
  return {setup,focus:focus.key,label:focus.label,question:focus.question,ask:coaching.ask,model:coaching.model,
   options:focus.group.length,review,seen:v.cards.slice(1).filter(c=>avoid.has(L.family(c))).length,
   knownModel:avoid.has(model.family)};
 }
 function sample(){
  const seed=sheets.plan({...sheets.base('bridge'),count:1,items:[[8,6,0,true,{id:'bridge',level:1,tip:'',mat:'none'}]],support:'plain'});
  return build(seed,match(seed,0)).setup;
 }
 return {known,match,start,guide,choices,build,sample};
}
if(typeof module==='object'&&module.exports)module.exports=createContrastLesson;
