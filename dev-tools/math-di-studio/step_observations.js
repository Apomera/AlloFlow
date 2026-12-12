// A teacher describes what they saw at each point. Responses, tool openings,
// classroom ratings and help requests are deliberately absent from this API.
const StepObservations=(()=>{
 const format='math-step-observations/1',tag='<template id="step-observations">';
 const ratings={'':'Not observed',independent:'Independent',cue:'With a math cue',again:'Not yet',access:'Check access'};
 const routes={
  access:['Check access first','Offer a different way to read, point, speak or show the work. Watch the same move again before deciding what to teach.'],
  start:['Model the first move','Show how to begin on a similar problem. Pause. Ask the learner to make that move before finishing the calculation.'],
  step:['Practice one step','Return to the first step marked Not yet. Keep the earlier steps visible. Model that step, guide one try, then cover the model.'],
  finish:['Check the final answer','Ask the learner to explain how the last step answers the question. Check the calculation, the missing quantity and any units.'],
  fade:['Fade the math cue','Ask the same kind of question. Wait before offering the cue. After a supported response, try a similar problem without a cue.'],
  try:['Try another example','Change the numbers or context. Ask the learner to show the approach again without a math cue.'],
  partial:['Observe the missing step','Ask for the part you did not see. A final answer alone cannot show how the learner got started.'],
  unseen:['Not yet observed','Choose one problem. Invite the learner to show or explain the first move.']
 };
 function fields(card,decisions,view){
  const given=card.prompts;
  let prompts=given;
  if(!prompts?.length){
   prompts=card.written||card.id==='own'?
    [{q:'What do you know? Show how you would start.',answer:'Listen for an approach that fits the question.'}]:
    decisions.make(card);
  }
  const labels=prompts.map((step,i)=>({
   name:!given||card.decision?'First move':'Step '+(i+1),
   question:step.q,choices:step.options||[],target:step.answer||'Use teacher judgment.',interview:!given
  }));
  return [...labels,{name:'Final answer',question:'',choices:[],target:String(view.keyAnswer(card)),interview:false}];
 }
 function create(plan,decisions,view,digital){
  const items=plan.cards.map(card=>({
   id:card.id,question:card.q,reading:card.reading||digital.words(card.q),
   choices:(card.options||[]).map(text=>({text,reading:digital.words(String(text))})),multiple:!!card.multiple,
   fields:fields(card,decisions,view)
  }));
  return {code:plan.code,version:plan.number||1,title:plan.title,support:digital.supportId(plan,view),
   items,marks:items.map(item=>item.fields.map(()=>''))};
 }
 // A location for the next conversation, never a grade. Access takes
 // precedence, then a move to practice, then the earliest math cue.
 function focus(row){
  const access=row.indexOf('access'),again=row.indexOf('again'),cue=row.indexOf('cue'),blank=row.indexOf('');
  if(access>=0)return {route:'access',at:access};
  if(again>=0)return {route:again===0?'start':again===row.length-1?'finish':'step',at:again};
  if(cue>=0)return {route:'fade',at:cue};
  if(blank<0)return {route:'try',at:0};
  return {route:row.some(Boolean)?'partial':'unseen',at:blank};
 }
 function groups(book){
  const grouped=Object.fromEntries(Object.keys(routes).map(key=>[key,[]]));
  book.marks.forEach((row,i)=>{
   const {route,at}=focus(row);
   grouped[route].push({i,at});
  });
  return Object.entries(grouped).filter(([,items])=>items.length).map(([id,items])=>({id,items,title:routes[id][0],tip:routes[id][1]}));
 }
 function count(book){
  const n=book.marks.filter(row=>row.some(Boolean)).length,m=book.marks.filter(row=>row.every(Boolean)).length;
  return {n,m,total:book.marks.length};
 }
 function suggestion(book,group){
  const id=group.id;
  if(['access','partial','unseen'].includes(id))return null;
  const studio=group.items.some(({i})=>!['written','own'].includes(book.items[i].id));
  const mode=id==='try'?(studio?'fresh':'alone'):id==='fade'?'request':'guided';
  const prompts=!studio?'keep':id==='start'?'first':id==='step'?'add':'keep';
  return {mode,prompts,indices:group.items.map(entry=>entry.i)};
 }
 function signature(book){
  return book.items.map(item=>[item.question,item.fields.map(f=>[f.name,f.question,f.choices,f.target])]);
 }
 function data(book){
  const {version,code,support,marks}=book;
  return JSON.stringify({format,code,version,support,points:signature(book),marks})
   .replaceAll('&','\\u0026').replaceAll('<','\\u003c').replaceAll('>','\\u003e');
 }
 function read(html,book){
  const endTag='</template>',start=html.indexOf(tag),end=html.indexOf(endTag,start+tag.length);
  const invalid='Choose a private Step observations HTML file saved from a worksheet review.';
  if(start<0||start!==html.lastIndexOf(tag)||end<=start+tag.length)throw Error(invalid);
  let record;
  try{record=JSON.parse(html.slice(start+tag.length,end))}catch{throw Error(invalid)}
  if(record?.format!==format)throw Error(invalid);
  if(record.code!==book.code||record.version!==book.version||record.support!==book.support||
    JSON.stringify(record.points)!==JSON.stringify(signature(book)))throw Error('These marks belong to another setup or version. Check the original worksheet.');
  const rows=record.marks;
  if(!Array.isArray(rows)||rows.length!==book.items.length||rows.some((row,i)=>!Array.isArray(row)||
   row.length!==book.items[i].fields.length||row.some(value=>typeof value!=='string'||!Object.hasOwn(ratings,value))))throw Error(invalid);
  return rows;
 }
 return {ratings,routes,create,count,focus,groups,suggestion,data,read,tag};
})();
if(typeof module==='object'&&module.exports)module.exports=StepObservations;
