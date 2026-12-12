// A run starts with a worked story. The next three stories each record one
// observation and, when needed, the first step explicitly taught.
function createStoryRecords(bank,ev){
 const limit=60;
 const barriers=['goal','operation','number','check'];
 const requireState=ok=>{if(!ok)throw Error('Invalid story practice')};
 const fresh=()=>({key:bank.key,active:null,history:[]});
 function start(s,id){
  requireState(!s.active&&s.history.length<limit&&Object.hasOwn(bank.packs,id));
  s.active={id,phase:'watch',help:'',responses:[]};
 }
 function phaseAfter(n){return ['ask','ask','pause','done'][n]}
 function act(s,choice,today=ev.day()){
  const r=s.active;
  requireState(r);
  const {phase,help}=r;
  if(phase==='watch'||phase==='pause'){requireState(choice==='continue');r.phase='ask';return}
  if(phase==='model'){requireState(choice==='retry');r.phase='retry';return}
  if(phase==='ask'&&choice==='access'){r.phase='access';return}
  if(['ask','access'].includes(phase)&&barriers.includes(choice)){
   r.help=choice;r.phase='model';return;
  }
  requireState(phase==='retry'?['after','help','unclear'].includes(choice):
   choice==='alone'||(phase==='access'&&choice==='unclear'));
  r.responses.push([help,choice]);
  r.help='';r.phase=phaseAfter(r.responses.length);
  if(r.phase==='done'){
   r.date=today;
   s.history.push(r);s.active=null;
  }
 }
 function undo(s){
  const r=s.active||s.history.at(-1);
  requireState(r&&r.responses.length&&!r.help);
  if(!s.active){s.active=s.history.pop();delete r.date}
  const [help,result]=r.responses.pop();
  r.help=help;r.phase=help?'retry':result==='unclear'?'access':phaseAfter(r.responses.length);
 }
 function restore(saved){
  requireState(saved&&saved.key===bank.key&&Array.isArray(saved.history)&&saved.history.length<=limit);
  function read(r,complete){
   requireState(typeof r?.id==='string'&&Object.hasOwn(bank.packs,r.id)&&Array.isArray(r.responses));
   const n=r.responses.length;
   requireState(complete?n===3:n<=2);
   const item={id:r.id,phase:r.phase,help:r.help,responses:r.responses.map(row=>{
    requireState(Array.isArray(row)&&row.length===2);
    const [help,value]=row;
    requireState(help===''?['alone','unclear'].includes(value):
     barriers.includes(help)&&['after','help','unclear'].includes(value));
    return [help,value];
   })};
   if(complete){
    requireState(r.phase==='done'&&r.help===''&&ev.validDay(r.date));
    item.date=r.date;
   }else if(r.phase==='model'||r.phase==='retry')requireState(barriers.includes(r.help));
   else requireState(r.help===''&&(['ask','access'].includes(r.phase)||r.phase==='watch'&&n===0||r.phase==='pause'&&n===2));
   return item;
  }
  const state=fresh();
  if(saved.active!==null){requireState(saved.history.length<limit);state.active=read(saved.active,false)}
  state.history=saved.history.map(r=>read(r,true));
  return state;
 }
 function latest(s,id){return s?.history.findLast(r=>r.id===id)}
 function focus(r){
  if(r.responses.some(([,v])=>v==='unclear'))return 'access';
  const last=r.responses.at(-1);
  if(last[0])return last[0];
  return r.responses.some(([k])=>k)?'returned':'explain';
 }
 return {limit,barriers,fresh,start,act,undo,latest,focus,restore};
}
if(typeof module==='object'&&module.exports)module.exports=createStoryRecords;
