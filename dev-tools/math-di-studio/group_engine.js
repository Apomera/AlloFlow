// Private group sessions never write to an individual record. The first
// response and any teaching that follows it occupy separate fields.
function createGroupEngine(lessons,bank,ev){
 const version='alloflow-math-group/1',turns=[2,4,5],first=['alone','teach','access','missed'];
 const outcomes=['after','help','unclearAfter'];
 const check=ok=>{if(!ok)throw Error('Invalid group session')};
 function suggest(l,p,target=4){
  const ready=ev.cleanReadyTarget?ev.cleanReadyTarget(target):4;
  if(p.probes.includes(3)||p.check?.skips||p.review?.skips)return 'access';
  if(p.probes.includes(2))return 'prior';
  if(p.round)return 'resume';
  if(p.assisted||p.check?.prompts||p.review?.prompts)return 'observe';
  if(!p.check||p.review&&!ev.canConfirm(p))return 'observe';
  if(p.review&&(!p.check.date||!p.review.date))return 'observe';
  // When a later review is strong, do not group by older misses.
  if((p.review||p.check).right>=ready)return 'none';
  const counts=ev.patterns(l,p).hits.map(list=>list.filter(h=>p[h.form].right<ready).length);
  const path=counts.findIndex(n=>n>=2);
  return path>=0&&!counts[1-path]?path:'observe';
 }
 function summarize(record,others){
  const {series,match,readyTarget}=record.profile;
  check(!others.some(o=>o&&(o.series===series||match&&match===o.match)));
  return {series,match,signals:lessons.map((l,i)=>suggest(l,record.progress[i],readyTarget))};
 }
 function shared(records){
  return lessons.flatMap((l,i)=>l.paths.flatMap((_,path)=>{
   const seats=records.flatMap((record,j)=>record?.signals[i]===path?[j]:[]);
   return seats.length>=2?[{id:l.id,path,seats}]:[];
  })).sort((a,b)=>b.seats.length-a.seats.length);
 }
 function start(id,path,seats,offset=0,demo=false,date=ev.day()){
  check(typeof id==='string'&&Object.hasOwn(bank,id)&&[0,1].includes(path)&&[2,3,4,5,6].includes(seats));
  check([0,1,2,3,4,5].includes(offset)&&typeof demo==='boolean'&&ev.validDay(date));
  return {version,key:bank[id].key,id,path,seats,offset,date,demo,step:0,phase:'teach',
   rows:turns.map(()=>Array.from({length:seats},()=>['','']))};
 }
 const slip=(s,i)=>(s.offset+i)%6;
 const rowAt=s=>s.rows[turns.indexOf(s.step)];
 const pending=([f,v])=>!v&&(f==='access'||f==='teach');
 const seat=s=>rowAt(s).findIndex(pending);
 function rate(s,i,value){
  check(s.phase==='gather'&&Number.isInteger(i)&&rowAt(s)[i]&&first.includes(value));
  rowAt(s)[i]=[value,''];
 }
 function next(s){
  s.step++;
  s.phase=s.step===6?'done':turns.includes(s.step)?'gather':'teach';
 }
 function route(s){
  const i=seat(s);
  if(i<0)next(s);
  else s.phase=rowAt(s)[i][0]==='access'?'access':'model';
 }
 function act(s,choice){
  if(s.phase==='teach'){check(choice==='next');next(s);return}
  if(s.phase==='gather'){
   check(choice==='lock'&&rowAt(s).every(([v])=>v));
   route(s);return;
  }
  if(s.phase==='model'){check(choice==='retry');s.phase='retry';return}
  if(s.phase==='access'&&choice==='model'){s.phase='model';return}
  check(s.phase==='access'?['clear','unclear'].includes(choice):s.phase==='retry'&&outcomes.includes(choice));
  rowAt(s)[seat(s)][1]=choice;
  route(s);
 }
 // Replay legal transitions so a truncated session cannot silently change a
 // prompted retry to an independent response or jump over an unobserved seat.
 function restore(raw){
  check(raw?.version===version&&Number.isInteger(raw.step)&&raw.step>=0&&raw.step<=6);
  check(typeof raw.demo==='boolean'&&Number.isInteger(raw.offset)&&ev.validDay(raw.date));
  const s=start(raw.id,raw.path,raw.seats,raw.offset,raw.demo,raw.date);
  check(raw.key===s.key&&Array.isArray(raw.rows)&&raw.rows.length===turns.length);
  raw.rows.forEach(r=>check(Array.isArray(r)&&r.length===s.seats&&r.every(x=>Array.isArray(x)&&x.length===2&&x.every(y=>typeof y==='string'))));
  while(s.step<=raw.step&&s.step<6){
   const same=s.step===raw.step;
   if(s.phase==='teach'){
    if(same)break;
    act(s,'next');continue;
   }
   const rows=raw.rows[turns.indexOf(s.step)];
   if(s.phase==='gather'){
    rows.forEach(([f],i)=>{if(f)rate(s,i,f)});
    if(same&&raw.phase==='gather')break;
    act(s,'lock');continue;
   }
   const v=rows[seat(s)][1];
   if(!v&&same&&s.phase===raw.phase)break;
   if(s.phase==='access')act(s,outcomes.includes(v)||!v?'model':v);
   else if(s.phase==='model')act(s,'retry');
   else act(s,v);
  }
  check(s.step===raw.step&&s.phase===raw.phase&&JSON.stringify(s.rows)===JSON.stringify(raw.rows));
  return s;
 }
 // Correct a recording slip within the support already given. Once a model
 // was shown, an unprompted result is no longer available for that turn.
 function revisions(s,i,j){
  check(s.phase==='done'&&Number.isInteger(i)&&Number.isInteger(j)&&s.rows[j]?.[i]);
  const value=s.rows[j][i][1];
  return value?outcomes.includes(value)?outcomes.slice():['clear','unclear']:[];
 }
 function revise(s,i,j,value){
  check(revisions(s,i,j).includes(value));
  s.rows[j][i][1]=value;
 }
 function advice(s,i){
  check(s.phase==='done'&&Number.isInteger(i)&&s.rows[0][i]);
  const results=s.rows.map(r=>r[i][1]||r[i][0]);
  if(results.some(v=>v==='unclear'||v==='unclearAfter'))return 'access';
  if(results[2]==='missed')return 'observe';
  if(outcomes.includes(results[2]))return 'reteach';
  if(outcomes.includes(results[1]))return 'story';
  if(results.includes('missed'))return 'observe';
  if(outcomes.includes(results[0]))return 'return';
  return results.includes('clear')?'keep':'extend';
 }
 return {turns,suggest,summarize,shared,start,rate,act,restore,slip,rowAt,seat,advice,revisions,revise};
}
if(typeof module==='object'&&module.exports)module.exports=createGroupEngine;
