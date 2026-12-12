// A single active review can span several lessons. Keep it out of both assessment
// series. A saved run contains only references into the verified practice bank.
function createMixPlanner(bank,mix,ev){
 const limit=60;
 function blank(){return {key:bank.key,active:null,history:[]}}
 function validate(ok){if(!ok)throw Error('Invalid mixed practice record')}
 function restore(raw){
  validate(raw&&raw.key===bank.key&&Array.isArray(raw.history)&&raw.history.length<=limit);
  function read(entry,complete){
   validate(entry&&Array.isArray(entry.ratings)&&entry.ratings.length<=9);
   mix.deck(bank.skills,entry.picks);
   const run=mix.fresh(entry.picks);
   for(const value of entry.ratings){
    validate(['alone','unclear','unclearAfter','after','help'].includes(value)&&!mix.state(run).done);
    run.ratings.push(value);
   }
   const {done,pause}=mix.state(run);
   validate(done===complete);
   if(complete){
    validate(ev.validDay(entry.date)&&entry.stage==='done');
    run.date=entry.date;
   }else validate((pause?['pause']:[]).concat(['ask','model','retry','access']).includes(entry.stage));
   run.stage=entry.stage;
   return run;
  }
  const state=blank();
  if(raw.active!==null){
   validate(raw.history.length<limit);
   state.active=read(raw.active,false);
  }
  state.history=raw.history.map(r=>read(r,true));
  return state;
 }
 function start(state,picks){
  validate(!state.active&&state.history.length<limit);
  mix.deck(bank.skills,picks);
  state.active=mix.fresh(picks);
 }
 function mark(state,choice,today=ev.day()){
  const run=state.active;
  mix.advance(run,choice);
  if(run.stage==='done'){
   run.date=today;
   state.history.push(run);
   state.active=null;
  }
 }
 function reopen(state){
  validate(!state.active&&state.history.length);
  const run=state.history.pop();
  delete run.date;
  mix.undo(run);
  state.active=run;
 }
 function describe(run){
  const deck=mix.deck(bank.skills,run.picks);
  const list=mix.route(run);
  return run.picks.map(pick=>{
   const id=mix.skill(pick);
   const turns=run.ratings.flatMap((rating,j)=>{
    const t=deck[list[j]];
    return t.id===id?[{...t,rating,position:j+1}]:[];
   });
   const last=turns.at(-1)?.rating;
   const reason=turns.some(t=>['unclear','unclearAfter'].includes(t.rating))?'access':
    last==='help'||last==='after'?'support':
    turns.some(t=>mix.aided(t.rating))?'return':'alone';
   return {id,pick,turns,reason};
  });
 }
 function recent(state,id){
  const run=state?.history.findLast(r=>r.picks.some(p=>mix.skill(p)===id));
  return run?{date:run.date,...describe(run).find(x=>x.id===id)}:null;
 }
 function rotate(state,id){
  const last=recent(state,id);
  return id+(last?(Number(last.pick.at(-1))+1)%3:0);
 }
 function suggest(lessons,progress,state,focus,today=ev.day()){
  // Suggestions draw only on the selected series for a skill, with a dated,
  // confirmed review on an earlier day. Outstanding teaching needs take precedence.
  const available=lessons.flatMap((l,i)=>{
   const p=progress[i];
   if(l.id===focus||!p.confirmed||!p.review?.date||p.review.date>=today)return [];
   const plan=ev.plan(l,p,lessons,today);
   if(!['extend','later'].includes(plan.kind))return [];
   const prior=recent(state,l.id);
   const independent=p.later==='alone'&&p.laterDate>p.review.date?p.laterDate:p.review.date;
   if(prior&&['support','access'].includes(prior.reason)&&prior.date>=independent)return [];
   const when=prior&&prior.date>=independent?prior.date:independent;
   const priority=when>=today?2:prior?.reason==='return'&&when===prior.date?0:1;
   return [{id:l.id,when,priority,series:p.formSet}];
  });
  available.sort((a,b)=>a.priority-b.priority||a.when.localeCompare(b.when));
  const ids=[focus,...(available.length?available.slice(0,2).map(o=>o.id):['count'])];
  return {picks:ids.map(id=>rotate(state,id)),available};
 }
 return {limit,blank,restore,start,mark,reopen,describe,recent,rotate,suggest};
}
if(typeof module==='object'&&module.exports)module.exports=createMixPlanner;
