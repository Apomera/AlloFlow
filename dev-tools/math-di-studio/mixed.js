// Shared by teacher-led and individual practice. Only public practice cards belong
// in a deck. The reserve cards have stable positions even when a route changes.
const MathMix=(()=>{
 const valid=ok=>{if(!ok)throw Error('Invalid mixed review')};
 const spacer='Count from one to four, then back to one. You can point, sign or tap the counts.';
 const skill=pick=>pick.slice(0,-1);
 const slots=k=>k===2?[1,0]:[1,0,2];
 function deck(skills,picks){
  valid(Array.isArray(picks)&&[2,3].includes(picks.length));
  const selected=picks.map(pick=>{
   valid(typeof pick==='string'&&/^[a-z]+[0-2]$/.test(pick)&&Object.hasOwn(skills,skill(pick)));
   return skill(pick);
  });
  valid(selected[0]!=='count'&&new Set(selected).size===picks.length);
  // Start with a familiar task. Change the skill before each return.
  const order=slots(picks.length);
  const turn=(slot,kind)=>{
   const id=selected[slot],card=skills[id].sets[Number(picks[slot].at(-1))][kind];
   return {id,kind,card};
  };
  return [...order.map(i=>turn(i,i===2?1:0)),...order.map(i=>turn(i,i===2?0:1)),...picks.map((_,i)=>turn(i,2))];
 }
 const fresh=picks=>({picks:picks.slice(),ratings:[],stage:'ask'});
 const aided=x=>['hint','after','help'].includes(x);
 function route(run){
  const k=run.picks.length;
  const order=slots(k);
  const list=Array.from({length:k*2},(_,i)=>i);
  // The second turn already revisits any first-turn difficulty. Revisit a
  // supported second turn once. An unclear or missing response needs an access check.
  for(const [j,i] of order.entries())if(aided(run.ratings[k+j]))list.push(k*2+i);
  return list;
 }
 function state(run){
  const list=route(run),n=run.ratings.length,k=run.picks.length;
  const index=list[n],done=n===list.length;
  const pause=!done&&n===2*k&&index===2*k+slots(k).at(-1);
  return {n,index,list,done,pause,base:2*k};
 }
 function nextStage(run){
  const {done,pause}=state(run);
  return done?'done':pause?'pause':'ask';
 }
 function advance(run,choice,solo=false){
  const stage=run.stage;
  const actions={
   ask:solo?['alone','hint','skip']:['alone','model','access'],
   access:['alone','model','unclear'],model:solo?['retry','skip']:['retry'],
   retry:solo?['after','model','skip']:['after','help','unclear'],
   hint:['withHint','model','skip'],pause:['continue']
  };
  valid(actions[stage]?.includes(choice));
  if(['access','model','retry','hint'].includes(choice)){run.stage=choice;return}
  if(choice==='continue'){run.stage='ask';return}
  const value=choice==='unclear'&&stage==='retry'?'unclearAfter':choice;
  run.ratings.push(value==='withHint'?'hint':value);
  run.stage=nextStage(run);
 }
 function undo(run){
  valid(run.ratings.length>0&&!['model','retry'].includes(run.stage));
  const last=run.ratings.pop();
  run.stage=['after','help','unclearAfter'].includes(last)?'retry':last==='unclear'?'access':nextStage(run);
 }
 const sample=()=>['bridge0','ten0','teen0'];
 return {skill,deck,fresh,route,state,nextStage,advance,undo,spacer,aided,sample};
})();
if(typeof module==='object'&&module.exports)module.exports=MathMix;
