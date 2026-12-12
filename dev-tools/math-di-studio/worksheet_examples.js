// A teaching example belongs to a problem position, separate from its
// response. Only explicit public content goes into this demonstration.
function createWorksheetExamples(math,api){
 const {valid,text,lesson,pool,ownFact,readCard,restore,editable,example}=api;
 const family=c=>api.lessons().family(c),same=(a,b)=>a[0]===b[0]&&a[1]===b[1];
 const has=s=>!!s.items?.some(row=>row?.[4]?.demo);
 function normalize(input){
  valid(input&&typeof input==='object'&&!Array.isArray(input),'Choose a worked example.');
  const {id,cue='',explain='',picture=true,display='open'}=input;
  valid(text(cue,72)&&text(explain,100),'Keep the starter within 72 characters and the explanation within 100.');
  valid(typeof picture==='boolean'&&['open','ask'].includes(display));
  const base={id,cue:cue.trim(),explain:explain.trim(),picture,display};
  if(input.compare!==undefined){
   valid(typeof input.compare==='boolean','Choose whether to compare the two examples.');
   if(input.compare)base.compare=true;
  }
  if(id==='own'){
   valid(text(input.line,150)&&!['level','pair','style'].some(k=>Object.hasOwn(input,k)),
    'Enter the example equation with an optional short story.');
   const line=input.line.trim();ownFact(line,'Worked example');
   return {...base,line};
  }
  const {pair,level,style}=input;
  valid(lesson(id)&&[0,1].includes(level)&&[0,1,2,3].includes(style)&&!Object.hasOwn(input,'line')&&
   Array.isArray(pair)&&pair.length===2&&(math.wide.ids.includes(id)?math.wide.valid(id,pair,level):pool(id,level).some(t=>same(t,pair))),'Choose example numbers in the skill range.');
  return {...base,level,style,pair:pair.slice()};
 }
 function pictureId(c){
  if(c.id!=='own')return c.id;
  if(!c.math.endsWith('= □'))return '';
  const op=c.math.split(' ')[1];
  const candidates=op==='×'?['groups']:op==='÷'?['share']:op==='+'?['bridge','teen','trade','columns','regroupAdd','line']:
   op==='−'?['back','parts','unbundle','columnSubtract','regroupSubtract']:[];
  return candidates.find(id=>pool(id,1).some(t=>same(t,[c.a,c.b])))||'';
 }
 function materialize(spec){
  const c=spec.id==='own'?ownFact(spec.line,'Worked example'):math.make(spec.id,spec.pair,spec.style);
  // For an authored story only the public story and its equation are used.
  // No practice prompts, hints, answers or saved work are copied.
  return {...c,demonstration:true,...(spec.style===3?{tile:true}:{}),explain:spec.explain,cue:spec.cue||c.cue,
   pictureId:spec.picture?pictureId(c):'',onRequest:spec.display==='ask'};
 }
 // Recompute from the current order every time. Link public equations
 // only, never an answer, an explanation or a previous practice response.
 function link(previous,current){
  if(!previous||previous.math===current.math)return;
  const a=previous,b=current;
  const has=(id,other)=>a.id===id&&b.id===other||a.id===other&&b.id===id;
  let ask='What stays the same? What changes? How will you start each problem?';
  if(has('doubles','nearDoubles')&&Math.min(a.a,a.b)===Math.min(b.a,b.b))
   ask='Which double can you use both times? Where is the extra one?';
  if(a.a===b.a&&has('columns','regroupAdd'))
   ask='The first number stays the same. Which sum needs a new ten? How do you know?';
  if(a.a===b.a&&has('columnSubtract','regroupSubtract'))
   ask='The starting number stays the same. Which subtraction needs an open ten? Why?';
  if(a.a===b.a&&has('wideAdd','carryPlaces'))
   ask='Which sum makes a new group? In which place will you write it?';
  if(a.a===b.a&&has('wideSubtract','crossZeros'))
   ask='What makes a trade necessary in just one of these problems? Which places change?';
  if(a.b===b.b&&has('tradePlaces','crossZeros'))
   ask='The amount taken is the same. Which place can supply the first trade in each problem?';
  if(a.b===b.b&&has('shareTens','shareTrade'))
   ask='Use the same groups. Which total leaves a ten to trade after sharing whole tens?';
  if(a.a===b.a&&has('half','quarters'))
   ask='Both wholes are the same size. Which equal group is smaller? Why?';
  if(has('startMinus','missingTake')&&a.b===b.b&&family(a)===family(b))
   ask='Both leave the same amount. Which box is the start? Which is the part taken away?';
  if(has('startDivide','missingGroups')&&a.b===b.b&&family(a)===family(b))
   ask='Both use groups of the same size. Which box is the total? Which is the number of groups?';
  if(has('groups','factor')){
   const product=a.id==='groups'?a:b,factor=a.id==='factor'?a:b;
   if(product.a===factor.b&&product.n===factor.a)
    ask='Which box stands for all the groups? Which box stands for one group?';
  }
  return {first:previous.math,second:current.math,ask};
 }
 function models(s,omit=-1){
  if(!has(s))return [];
  return s.items.flatMap((t,i)=>i!==omit&&t?.[4]?.demo?[materialize(t[4].demo)]:[]);
 }
 // Some solutions explicitly solve another fact on the way, for example
 // 12 ÷ 4 = 3 followed by 3 × 2 = 6. Reserve both families.
 function shown(c){
  const facts=new Set([family(c)]);
  // The displayed slides also name the two parts before multiplying
  // and show the ones made by the exchange. A different orientation
  // of that equation is still a worked fact.
  if(math.groups.ids.includes(c.id)){
   const x=math.groups.split(c);
   const parts=math.groups.divide(c.id)?x.trade&&[10*x.trade,x.ones]:[x.start,x.rest];
   if(parts)facts.add(family({math:parts.join(' + ')+' = '+(parts[0]+parts[1])}));
  }
  if(!c.stripTask){
   const text=[c.proof,c.method,c.explain,c.cue].join(' ');
   for(const m of text.matchAll(/(\d+)\s*([+×−÷xX*\/-])\s*(\d+)\s*=\s*(\d+)(?![\d/])/g)){
    if(m.index&&/[\d./]/.test(text[m.index-1]))continue;
    const a=Number(m[1]),b=Number(m[3]),n=Number(m[4]);
    const op=({'-':'−','/':'÷','*':'×',x:'×',X:'×'})[m[2]]||m[2];
    if(({'+':a+b,'×':a*b,'−':a-b,'÷':a/b})[op]===n)facts.add(family({math:a+' '+op+' '+b+' = '+n}));
   }
  }
  return facts;
 }
 function reserved(s){
  return new Set(models(s).flatMap(c=>[...shown(c)]));
 }
 function conflict(c,demo){
  return shown(demo).has(family(c))||c.q===demo.q||!!c.proof&&c.proof===demo.proof;
 }
 function ensure(s){
  if(!has(s))return;
  const practice=s.items.map((_,i)=>readCard(s,i));
  s.items.forEach((row,index)=>{
   if(!row[4]?.demo)return;
   const demo=materialize(row[4].demo);
   const other=practice.findIndex(c=>conflict(c,demo));
   valid(other<0,'The example before problem '+(index+1)+' gives away a fact in problem '+(other+1)+'. Choose different numbers or wording.');
  });
 }
 function apply(raw,index,demo){
  const s=editable(raw);
  valid(Number.isInteger(index)&&index>=0&&index<s.count,'Choose a problem for this example.');
  if(demo===null)delete s.items[index][4].demo;
  else s.items[index][4].demo=normalize(demo);
  return restore(s);
 }
 // Show valid alternatives even when a lesson has exhausted a narrow range.
 // Keep the range itself unchanged on practice problems.
 function options(raw,index,id,level,within=false){
  const s=editable(raw),m=s.items[index][4];
  const blocked=s.items.map((_,i)=>readCard(s,i)).concat(models(s,index));
  if(s.support!=='plain'&&index!==0&&!s.items[0][4].demo)blocked.push(example(s));
  const used=new Set(blocked.map(family));
  const constrained=within&&m.id===id&&m.level===level&&m.bounds;
  const bank=constrained&&math.wide.ids.includes(id)?math.wide.pool(id,level,m.bounds):pool(id,level);
  return bank.filter(pair=>(!constrained||api.lessons().inside(id,pair,m.bounds))&&
   ![...shown(math.make(id,pair))].some(f=>used.has(f)));
 }
 return {link,normalize,has,materialize,pictureId,models,shown,reserved,conflict,ensure,apply,options};
}
if(typeof module==='object'&&module.exports)module.exports=createWorksheetExamples;
