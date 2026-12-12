// Reopen the actual teacher setup. Authoring a support change must not
// silently draw a second set of numbers or discard an unrelated added row.
// A revision is still one ordinary setup. No history or answer data is saved.
function createLessonRevision(sheets){
 const L=sheets.lessons;
 const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 const matches=(a,b)=>a&&b&&a[0]===b[0]&&a[1]===b[1];
 const hasSteps=s=>s.items.some(t=>t[4]?.step&&t[4]?.bounds);
 const planned=s=>!!s&&(hasSteps(s)||!!s.modelPair&&s.items.some(t=>t[4]?.step&&t[4].id===s.skill));
 // Some teacher-made plans use a chosen opening example and named phases
 // without imposing limits on each question. Read them without adding
 // limits to the real setup, or treating a written reflection as arithmetic.
 function settings(s){
  if(!planned(s)||hasSteps(s))return L.settings(s);
  const items=s.items.map(row=>{
   const m=row[4];
   if(!m||m.id!==s.skill||m.level!==s.level||!m.step||m.step==='review')return row;
   return [...row.slice(0,4),{...m,bounds:L.limits(m.id,m.level)}];
  });
  try{return L.settings({...s,items})}
  catch{return L.settings(s)}
 }
 function extras(s,a){
  const needBounds=hasSteps(s);
  return s.items.flatMap((row,i)=>{
   const m=row[4];
   if(!m?.step||needBounds&&!m.bounds)return [i];
   if(m.step==='review')return a.reviewCount&&m.id===a.review?[]:[i];
   return m.id===a.skill?[]:[i];
  });
 }
 const same=(a,b,fields)=>fields.every(k=>eq(a[k],b[k]));
 const shape=['skill','level','together','turn','reviewCount','exit'];
 function sameShape(a,b){
  return same(a,b,shape)&&(!a.reviewCount||same(a,b,['review','reviewLevel']));
 }
 function sameModel(a,b){
  return a.model===b.model&&(!a.model||eq(a.modelPair,b.modelPair));
 }
 function changed(m,k,from,to){
  if(from[k]!==to[k]){
   if(to[k]===undefined)delete m[k];else m[k]=to[k];
  }
 }
 // Keep overrides when that control has not changed. A prompt or a set
 // of choices written by the teacher must stay tied to its own numbers.
 function reuse(old,row,a,b){
  const prior=old[4],next=row[4],samePhase=prior.step===next.step;
  const story=a.format===b.format?old[2]:row[2];
  const m=samePhase?{...prior}:{...next};
  if(samePhase){
   if(next.step!=='review'&&!eq(a.bounds,b.bounds))m.bounds=next.bounds;
   if(next.step==='together'){
    const strategy=a.steps!==b.steps&&(a.steps==='decision'||b.steps==='decision');
    if(a.hint!==b.hint||strategy&&b.hint&&!prior.authored)m.tip=next.tip;
    if(a.steps!==b.steps)m.prompts=next.prompts;
    if(a.answers!==b.answers){m.choiceCount=next.choiceCount;delete m.picks}
    if(a.mat!==b.mat||b.mat==='digits'&&a.digitStart!==b.digitStart){
     m.mat=next.mat;changed(m,'digits',prior,next);
    }
    if(!same(a,b,['hint','steps','answers','mat','digitStart']))delete m.hideHelp;
   }
  }else{
   if(prior.room)m.room=prior.room;
   if(prior.authored)m.authored=true;
  }
  const shared=next.step==='together'&&(a.shared!==b.shared||a.copies===1&&b.copies>1);
  const hold=!!(m.picks||Array.isArray(m.prompts)||(shared||!samePhase?row[3]:old[3]));
  return [old[0],old[1],story,hold,m];
 }
 function withText(next,before,keep){
  return keep?{...next,title:before.title,directions:before.directions}:next;
 }
 // When the plan still describes the same lessons, update in place.
 // Leave manual questions, extra skills, and the teacher's order alone.
 function inPlace(before,fresh,a,b){
  const remaining=fresh.items.slice(),other=new Set(extras(before,a));
  const items=before.items.map((old,j)=>{
   const m=old[4];
   if(other.has(j))return old;
   const i=remaining.findIndex(t=>t[4].id===m.id&&t[4].step===m.step&&t[4].level===m.level);
   if(i<0)return old;
   return reuse(old,remaining.splice(i,1)[0],a,b);
  });
  if(remaining.length)return null;
  const updated={...before,format:b.format,copies:b.copies,items};
  if(b.together&&a.optional!==b.optional){
   const digital={single:true,contrast:false,work:'optional',...before.digital};
   if(b.optional)digital.aids='ask';else delete digital.aids;
   updated.digital=digital;
  }
  return updated;
 }
 // For a different number of questions, retain eligible questions in
 // their old phases first. A change of phase uses that phase's supports.
 function remap(before,fresh,a,b,numbers,other){
  if(fresh.count+other.length>24)throw Error('There is room for '+(24-other.length)+' planned problems. Reduce the counts or clear Keep extra questions.');
  const plan=sheets.plan(fresh),model=plan.model,old=sheets.plan(before).cards;
  const sameExample=a.skill===b.skill&&a.level===b.level&&sameModel(a,b);
  const selected=new Map(),taken=new Set(extras(before,a)),fixed=new Set(other.map(i=>L.identity(old[i])));
  function suitable(row,i){
   const prev=before.items[i],m=row[4],p=prev[4],c=old[i];
   if(taken.has(i)||!p||p.id!==m.id||p.level!==m.level||
      !L.inside(m.id,prev,m.bounds)||fixed.has(L.identity(c)))return false;
   if(model&&(L.identity(c)===L.identity(model)||!sameExample&&sheets.examples.conflict(c,model)))return false;
   return true;
  }
  const pool=before.items.map((_,i)=>i).sort((i,j)=>Number(before.items[j][3])-Number(before.items[i][3]));
  if(numbers)for(const samePhase of [true,false])fresh.items.forEach((row,j)=>{
   if(selected.has(j))return;
   const index=pool.find(i=>(before.items[i][4].step===row[4].step)===samePhase&&suitable(row,i));
   if(index===undefined)return;
   selected.set(j,index);taken.add(index);fixed.add(L.identity(old[index]));
  });
  if(!selected.size&&!other.length)return fresh;
  const items=fresh.items.map((row,i)=>{
   if(!selected.has(i))return [null,null,...row.slice(2)];
   const from=before.items[selected.get(i)],copy=reuse(from,row,a,b);
   // A reordered lesson has new limits and a new sequence of charts.
   copy[4].bounds=row[4].bounds;
   if(row[4].mat==='digits'&&copy[4].mat==='digits'&&b.digitStart==='fade')copy[4].digits=row[4].digits;
   if(!i)delete copy[4].pageBefore;
   return copy;
  });
  // Attach an extra question to the next retained problem when possible.
  // Keep extra questions in their original order, including at the end.
  let offset=0;
  for(const i of other){
   let slot=0;
   while(slot<fresh.count&&!(selected.get(slot)>i))slot++;
   if(!selected.size)slot=Math.min(fresh.count,i-offset);
   items.splice(offset+slot,0,before.items[i]);offset++;
  }
  const fill=items.flatMap((t,i)=>t[0]===null?[i]:[]);
  return L.allocate({...fresh,count:items.length,items},fill);
 }
 function revise(before,fresh,a,b,{numbers=true,heading=true,extra=true}={}){
  if(!before||!planned(before))return fresh;
  const other=extra?extras(before,a):[];
  const stable=numbers&&extra&&sameShape(a,b)&&sameModel(a,b)&&eq(a.bounds,b.bounds);
  const next=stable&&inPlace(before,fresh,a,b)||remap(before,fresh,a,b,numbers,other);
  return sheets.restore({...next,title:heading?before.title:fresh.title,directions:heading?before.directions:fresh.directions});
 }
 // Count a repeated fact one time per matching source row. Do not call
 // a row with the same answer a match if its operands or task changed.
 function compare(older,newer){
  const before=older.cards,after=newer.cards;
  const used=new Set();
  const identical=(i,j)=>{
   const left=before[i],right=after[j];
   return left&&left.id===right.id&&(left.written||left.id==='own'?
    left.q===right.q&&left.math===right.math&&eq(left.n,right.n):
    matches(older.s.items[i],newer.s.items[j]));
  };
  const origins=after.map((_,j)=>{if(identical(j,j)){used.add(j);return j}return -1});
  origins.forEach((n,j)=>{
   if(n!==-1)return;
   const i=before.findIndex((_,i)=>!used.has(i)&&identical(i,j));
   if(i!==-1){used.add(i);origins[j]=i}
  });
  const removed=before.flatMap((_,i)=>used.has(i)?[]:[i]);
  const edited=removed.filter(i=>{
   const row=older.s.items[i],m=row[4]||{};
   return row[3]||m.authored||m.demo||m.picks||Array.isArray(m.prompts);
  });
  const changed=origins.flatMap((i,j)=>i>=0&&(before[i].q!==after[j].q||
   !eq(older.s.items[i].slice(2),newer.s.items[j].slice(2)))?[j]:[]);
  return {origins,removed,edited,changed,added:after.length-used.size,kept:used.size};
 }
 return {planned,settings,extras,revise,compare,withText};
}
if(typeof module==='object'&&module.exports)module.exports=createLessonRevision;
