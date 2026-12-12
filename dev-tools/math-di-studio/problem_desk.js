// One edit session owns a private working copy. The worksheet and undo
// history change only after the teacher accepts the entire set of edits.
function createProblemDesk(sheets,setup,blank=false){
 // Normalize descriptors on both sides of comparisons. A generated row has
 // no authored settings until the teacher actually changes a field.
 const start=sheets.restore(sheets.editable(setup));
 // Origins stay in memory. After insertion, Reset still belongs to the
 // correct original problem and neighboring rows stay marked as untouched.
 const origins=new WeakMap([[start,blank?[null]:start.items]]);
 const added=(sheet,index)=>!origins.get(sheet)[index];
 const changes=s=>s.items.flatMap((t,i)=>JSON.stringify(t)===JSON.stringify(origins.get(s)[i])?[]:[i]);
 function modify(base,action,index,token){
  const sheet=sheets.edit(base,action,index,token);
  const before=origins.get(base).slice();
  if(action==='insert')before.splice(index,0,null);
  if(action==='remove')before.splice(index,1);
  origins.set(sheet,before);
  return sheet;
 }
 function preview(base,index,token,initial,at=base.count){
  if(index===-1)return modify(base,'insert',at,token);
  if(!Number.isInteger(index)||index<0||index>=base.count)throw Error('Choose a problem to edit.');
  return initial&&JSON.stringify(token)===initial?base:modify(base,'replace',index,token);
 }
 function reset(base,index,back){
  // An incomplete added row was never inserted. Jump to the row that
  // opened it, keeping the teacher’s earlier edits in this session.
  if(index===-1)return {sheet:base,index:Number.isInteger(back)&&back>=0&&back<base.count?back:base.count-1};
  const prior=origins.get(base)[index];
  if(prior)return {sheet:modify(base,'replace',index,prior),index};
  if(index<0||index>=base.count||base.count===1)throw Error('Keep one problem on the worksheet.');
  const sheet=modify(base,'remove',index);
  return {sheet,index:Math.min(index,sheet.count-1)};
 }
 // Copy structure only. A number in a hint, a marked alternative, a
 // diagram's starting marks or a custom step may disclose the prior key.
 function similar(sheet,index){
  const [,,style,hold,m]=sheet.items[index];
  const meta={id:m.id,mat:m.mat};
  for(const name of ['level','section','choiceCount','room','step','hideHelp','bounds','counterGroups']){
   if(m[name]!==undefined)meta[name]=m[name];
  }
  if(typeof m.prompts==='string')meta.prompts=m.prompts;
  if(m.options){meta.options=m.options.map(()=>'');meta.multiple=m.multiple}
  if(m.strips)meta.strips=m.strips.map(({parts})=>({parts,given:0,locked:false}));
  if(m.digits)meta.digits={...m.digits,width:0};
  if(m.jumps)meta.jumps={...m.jumps,start:null};
  const template={meta,style,hold};
  if(m.id==='own'){
   const {proof,math}=sheets.ownFact(m.line,'Equation');
   template.op=proof.split(' ')[1];
   template.find=math.split(' ').indexOf('□')/2;
  }
  return template;
 }
 function nextPair(sheet,index,id,pairs,math,source){
  if(!pairs.length)return;
  const occupied=new Set(sheets.plan(sheet).cards.flatMap((c,j)=>j===index?[]:[sheets.lessons.identity(c)]));
  let best,score=Infinity;
  for(const pair of pairs){
   const distance=source?Math.abs(source[0]-pair[0])+Math.abs(source[1]-pair[1]):0;
   if(distance>=score||occupied.has(sheets.lessons.identity(math.make(id,pair))))continue;
   best=pair;score=distance;
   if(!source||score<=1)break;
  }
  return best||pairs[0];
 }
 function repeats(plan,i){
  const key=sheets.lessons.identity(plan.cards[i]);
  return plan.cards.flatMap((c,j)=>i!==j&&sheets.lessons.identity(c)===key?[j+1]:[]);
 }
 function summary(plan,index,view,digital){
  const c=plan.cards[index],aid=digital.aids(plan,index,view),info=digital.matInfo(c,aid.tool);
  const support=[aid.tip?'hint':'',c.prompts?'steps':'',info.title].filter(Boolean);
  const room=view.writing.settings(plan.s,c);
  const notes=view.writing.notes(plan.s,c);
  return {
   reading:c.reading||digital.words(c.q),
   access:support.length?(aid.optional?'On request':'Shown from the start')+' · '+support.join(', '):
    c.hideHelp?'Help hidden for this problem':'No extra help',
   area:(room.rows||c.room?view.writing.label(room)+' · ':'')+(notes?'Digital notes available':'Digital notes off')
  };
 }
 function finish(sheet){
  // Explicit descriptors fix the story template for later versions. When
  // positions still follow the generated layout, keep their original tuples.
  // An insertion can change which positions require stories in a mixed set.
  if(blank||setup.source!=='studio'||sheet.count!==setup.count)return sheet;
  const updated=new Set(changes(sheet));
  return sheets.restore({...sheet,items:sheet.items.map((t,i)=>updated.has(i)?t:setup.items[i])});
 }
 return {start,blank,added,changes,similar,nextPair,repeats,preview,reset,summary,finish};
}
if(typeof module==='object'&&module.exports)module.exports=createProblemDesk;
