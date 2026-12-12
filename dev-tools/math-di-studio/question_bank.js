// Insert selected questions into the current version in a single edit.
// All source and destination plans belong to the teacher. No response,
// student file, or executable HTML is accepted here.
function createQuestionBank(sheets,view){
 const check=(ok,m='Choose questions and a position on this worksheet.')=>{if(!ok)throw Error(m)};
 const {examples,lessons}=sheets;
 const sameTask=(a,b)=>a.q===b.q||!!a.math&&a.math===b.math||
  a.id!=='written'&&b.id!=='written'&&lessons.identity(a)===lessons.identity(b);
 const models=plan=>[plan.model,...plan.cards.map(c=>c.demo)].filter(Boolean);
 function parse(text){
  check(typeof text==='string'&&text.length<=262144,'Choose a teacher setup up to 256 KB.');
  let input;
  try{input=JSON.parse(text.replace(/^\uFEFF/,''))}
  catch{throw Error('Choose a teacher setup JSON from Save setup.')}
  if(input?.format==='math-work/1')throw Error('This is student work. Use Review student work for a return. Choose a teacher setup here.');
  try{return sheets.versions(input)}
  catch{throw Error('Choose a valid teacher setup from this edition or an earlier one.')}
 }
 function entries(target,source){
  const demos=models(target);
  return source.cards.map((c,i)=>({
   i,question:c.q,reading:c.reading||'',step:c.step||'',section:c.section?.title||'',
   example:!!c.demo||!i&&!!source.model,
   conflict:demos.some(model=>examples.conflict(c,model)),
   repeated:target.cards.some(card=>sameTask(c,card))
  }));
 }
 function opening(source){
  const c=source.model,s=source.s;
  if(!c)return null;
  const display=s.digital?.aids==='ask'?'ask':'open';
  return c.id==='own'?{id:'own',line:s.source==='own'?s.example:s.starter,picture:true,display}:
   {id:c.id,level:s.level,pair:[c.a,c.b],style:0,picture:true,display};
 }
 // Make settings tied to a position explicit before changing the position.
 function supports(source,index,m){
  const c=source.cards[index];
  if(c.hideHelp)return;
  const {tool,hint}=view.support(c,index,source);
  if(m.mat==='auto'){
   m.mat=tool===c.id?'skill':tool;
   if(c.digits)m.digits={width:0,mode:c.digits.given.every(x=>x===null)?'copy':'aligned'};
   if(c.jumps&&c.id==='own')m.jumps=c.jumps;
   if(c.blocks&&c.id==='own')m.blockStart=c.blocks.start;
  }
  if(hint&&!m.tip)m.tip=c.cue;
  if(m.prompts===undefined)m.prompts=c.prompts?(c.decision?'decision':'skill'):'off';
  if(!c.written&&m.choiceCount===undefined)m.choiceCount=c.options?.length||0;
 }
 function build(target,source,indices,opts={}){
  check(target?.cards&&source?.cards&&(!target.number||target.number===1));
  const first=sheets.editable(target.s),other=sheets.editable(source.s);
  const {at=first.count,mode='keep',examples:include=false,held=true,sections=true,
   page=false,title='',directions='',writing=mode!=='sheet'}=opts;
  check(Array.isArray(indices)&&indices.length,'Choose at least one question to add.');
  check(indices.every((i,j)=>Number.isInteger(i)&&other.items[i]&&(!j||i>indices[j-1])));
  check(Number.isInteger(at)&&at>=0&&at<=first.count);
  check(['keep','review','sheet'].includes(mode)&&[include,held,sections,page,writing].every(v=>typeof v==='boolean'));
  check(typeof title==='string'&&typeof directions==='string'&&(title.trim()||!directions.trim()),
   'Add a heading for the new directions.');
  const capacity=24-first.count;
  check(indices.length<=capacity,capacity?'Choose up to '+capacity+' more '+(capacity===1?'problem.':'problems.'):'This worksheet already has 24 problems.');
  const list=entries(target,source),conflict=indices.find(i=>list[i].conflict);
  check(conflict===undefined,'This worksheet already models the fact in problem '+(conflict+1)+'. Leave that question out or change the existing example.');
  const added=indices.map((i,j)=>{
   const [a,b,style,,metadata]=other.items[i],c=source.cards[i],m={...metadata,authored:true};
   if(mode!=='sheet')supports(source,i,m);
   if(mode==='review'){m.step='review';m.hideHelp=true}
   if(mode==='sheet'){
    for(const k of ['digits','jumps','strips','blockStart','counterGroups','counterStock','hideHelp','prompts'])delete m[k];
    m.mat='auto';m.tip='';
    if(!m.picks)delete m.choiceCount;
   }
   if(!writing)delete m.room;
   else if(!m.room&&other.space!=='blank')m.room=view.writing.settings(other,c);
   if(!include||mode==='review')delete m.demo;
   else if(!i&&source.model)m.demo=opening(source);
   if(!sections||mode==='review')delete m.section;
   if(title.trim())m.section={title:title.trim(),directions:directions.trim()};
   if(!j||!sections||mode==='review')delete m.pageBefore;
   if(!j&&page&&at)m.pageBefore=true;
   const fixed=held||c.id==='own'||c.written||!!m.picks||Array.isArray(m.prompts);
   return [a,b,style,fixed,m];
  });
  check(at!==0||!added[0][4].demo||!target.model,
   'The first problem already has an opening model. Insert later or leave out the incoming example.');
  const items=first.items.slice();items.splice(at,0,...added);
  const setup=sheets.restore({...first,count:items.length,items});
  const versions=sheets.versions(setup);
  // Check collisions on later versions too. A previously unrelated example
  // may reveal an imported question after a change of numbers.
  for(const plan of versions){
   const shown=models(plan);
   for(const card of plan.cards.slice(at,at+added.length))
    check(!shown.some(d=>examples.conflict(card,d)),'An example shows this fact on version '+(plan.number||1)+'. Change the selection or the example.');
  }
  const cards=versions[0].cards.slice(at,at+added.length);
  const counts={examples:cards.filter(c=>c.demo).length,fixed:added.filter(t=>t[3]).length,
   repeats:indices.filter((i,k)=>list[i].repeated||indices.slice(0,k).some(j=>sameTask(source.cards[i],source.cards[j]))).length};
  return {setup,cards,at,counts};
 }
 return {parse,entries,build};
}
if(typeof module==='object'&&module.exports)module.exports=createQuestionBank;
