'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const ev=require('./evidence.js'),mix=require('./mixed.js');
const lessons=require('./lessons.cjs'),paths=require('./paths.cjs');
const data=lessons.map(l=>({...l,...require('./probes.cjs')(l.id),key:l.id,paths:paths(l,lessons),pathKey:'path-'+l.id,
 follow:require('./followup.cjs')(l,lessons),followKey:'follow-'+l.id}));
const bank=require('./mix_bank.cjs')(data),plan=require('./mix_plan.js')(bank,mix,ev);
const now='2026-09-24';
function known(progress,i,date='2026-09-20',series='A'){
 const p=progress[i];ev.changeSeries(p,series);
 const l=ev.lessonFor(data[i],p);
 for(const [k,form] of ['check','review'].entries()){
  ev.add(p,ev.decodeAttempt(l,[form,'paper',k?date:ev.plusDays(date,-1),'',l.items.slice(5*k,5*k+5).map(x=>x.n),0]));
 }
 p.confirmed=true;p.demo='alone';p.transfer='alone';
}
function pack(mixed,progress=data.map(ev.fresh)){
 const profile={series:'a'.repeat(32),match:'',mixed};
 return JSON.parse(JSON.stringify(ev.serialize(data,progress,profile,3)));
}
const restore=r=>ev.restore(data,r,plan.restore);
// Read numbers from the actual question, independently of the visual builder.
function solve(id,q){
 const nums=q.match(/\d+(?:\.\d+)?/g).map(Number);
 const [a,b]=nums,largest=Math.max(...nums),smallest=Math.min(...nums);
 switch(id){
  case 'count':return a+1;
  case 'parts':return a-b;
  case 'ten':return 10-(nums.find(n=>n!==10)??10);
  case 'teen':return q.includes('1 ten')?10+b:a+b;
  case 'line':case 'columns':case 'bridge':case 'trade':return a+b;
  case 'back':case 'box':case 'story':case 'unbundle':return largest-smallest;
  case 'groups':return a*b;
  case 'share':case 'factor':return largest/smallest;
  case 'half':return largest/2;
  case 'quarters':return largest/4;
  case 'fraction':assert(nums.includes(4));return largest*smallest/4;
  case 'tenths':return Math.round(a*(a<1?100:10));
  default:throw Error(q);
 }
}
test('All 171 prompts solve to the displayed answers, with a visual, hint and method question',()=>{
 const prompts=new Set();
 for(const [id,s] of Object.entries(bank.skills)){
  assert(s.ask.endsWith('?'));
  for(const set of s.sets)for(const c of set){
   assert(!prompts.has(c.q));prompts.add(c.q);
   assert.equal(c.n,solve(id,c.q),c.q);
   assert(c.proof.endsWith(String(c.n)+(id==='tenths'?'%':'')),c.proof);
   assert(c.caption&&c.hint&&c.visual.length>=3);
   if(id==='line'||id==='count')assert(c.n<=10);
   if(id==='trade')assert.match(c.caption,/new ten/);
   if(id==='columns')assert(!c.caption.includes('new ten'));
   if(id==='unbundle')assert.match(c.caption,/Open one ten/);
  }
 }
 assert.equal(prompts.size,171);
 const division=bank.skills.share.sets.flat().map(c=>c.proof);
 assert(bank.skills.factor.sets.flat().every(c=>!division.includes(c.proof)));
});
test('Every support pattern spaces the return, changes the numbers and stops after at most one extra turn per skill',()=>{
 for(const picks of [['ten0','count1'],['bridge2','teen0','ten1']]){
  const k=picks.length,deck=mix.deck(bank.skills,picks);
  for(let mask=0;mask<2**(2*k);mask++){
   const run=mix.fresh(picks);
   let last='',pause=0;
   const occurrences={};
   while(!mix.state(run).done){
    if(run.stage==='pause'){mix.advance(run,'continue');last='';pause++}
    const {n,index}=mix.state(run),{id,kind,card}=deck[index];
    assert(n<k*3&&pause<2);assert.notEqual(last,id);last=id;
    const attempts=occurrences[id]??=[];
    assert(!attempts.includes(card.n));attempts.push(card.n);
    if(kind===2||mask&(1<<n)){
     mix.advance(run,'model');mix.advance(run,'retry');mix.advance(run,'after');
    }else mix.advance(run,'alone');
   }
   for(let i=0;i<k;i++)assert.equal(occurrences[deck[i].id].length,mask&(1<<(i+k))?3:2);
  }
 }
});
test('A model, a hint and an unclear response cannot be scored as an independent first attempt',()=>{
 const r=mix.fresh(['trade1','line0']);
 mix.advance(r,'model');assert.throws(()=>mix.advance(r,'alone'));
 mix.advance(r,'retry');assert.throws(()=>mix.advance(r,'alone'));
 mix.advance(r,'after');mix.undo(r);assert.equal(r.stage,'retry');
 mix.advance(r,'unclear');assert.equal(r.ratings[0],'unclearAfter');
 mix.undo(r);assert.equal(r.stage,'retry');assert.throws(()=>mix.advance(r,'alone'));
 mix.advance(r,'help');mix.advance(r,'alone');mix.advance(r,'access');mix.advance(r,'unclear');
 mix.advance(r,'alone');
 assert.equal(r.stage,'done');assert.deepEqual(r.ratings,['help','alone','unclear','alone']);
 assert.equal(plan.describe(r)[1].reason,'access');
 const solo=mix.fresh(['ten1','count0']);
 for(const v of ['skip','alone','alone','hint'])mix.advance(solo,v,true);
 assert.throws(()=>mix.advance(solo,'alone',true));
 mix.advance(solo,'withHint',true);assert.equal(solo.stage,'pause');
 mix.advance(solo,'continue',true);mix.advance(solo,'alone',true);
 assert.deepEqual(solo.ratings,['skip','alone','alone','hint','alone']);
});
test('A mixed record resumes every stage without changing either series or the classroom plan',()=>{
 const work=plan.blank(),progress=data.map(ev.fresh);
 known(progress,3);known(progress,3,'2026-09-18','B');
 const before=structuredClone(progress);
 plan.start(work,['bridge2','ten0']);
 for(const step of ['access','alone','model','retry','help','alone','model','retry','after','continue','alone']){
  plan.mark(work,step,now);
  const saved=restore(pack(work,progress));
  assert.deepEqual(saved.profile.mixed,work);
  assert.deepEqual(saved.progress,before);
 }
 assert.equal(plan.recent(work,'bridge').reason,'return');
 plan.reopen(work);assert.equal(work.active.stage,'pause');assert.equal(work.history.length,0);
 assert.deepEqual(restore(pack(work,progress)).profile.mixed,work);
});
test('Suggestions require earlier confirmed evidence and exclude unresolved access and teaching needs',()=>{
 const work=plan.blank(),progress=data.map(ev.fresh);
 const suggest=()=>plan.suggest(data,progress,work,'bridge',now).picks;
 assert.deepEqual(suggest(),['bridge0','count0']);
 known(progress,0,'2026-09-10');known(progress,1,'2026-09-12');known(progress,2,'2026-09-14','B');
 known(progress,3);known(progress,4,now);known(progress,5,'2026-09-01');progress[5].confirmed=false;
 assert.deepEqual(suggest(),['bridge0','parts0','ten0']);
 plan.start(work,['teen0','parts0','ten0']);
 for(const choice of ['alone','alone','alone','access','unclear','model','retry','help','model','retry','after','alone','model','retry','help'])plan.mark(work,choice,'2026-09-23');
 assert.deepEqual(suggest(),['bridge0','teen1']);
 ev.changeSeries(progress[2],'A');
 assert.deepEqual(suggest(),['bridge0','count0']);
 progress[0].later='alone';progress[0].laterDate=now;
 assert.deepEqual(suggest(),['bridge0','parts1']);
 assert.equal(plan.rotate(work,'parts'),'parts1');
});
test('Reject a malformed selection, engine state, date, bank, oversized history or version downgrade',()=>{
 const s=plan.blank();plan.start(s,['parts0','ten0']);
 for(let i=0;i<4;i++)plan.mark(s,'alone',now);
 plan.start(s,['bridge2','count0','share1']);
 for(const mutate of [
  r=>r.mixed.active.picks[1]='bad0',r=>r.mixed.active.picks[1]='bridge0',r=>r.mixed.active.picks[1]='line8',
  r=>r.mixed.active.picks[0]='<b>',r=>r.mixed.active.picks.length=1,
  r=>r.mixed.active.stage='pause',r=>r.mixed.active.stage='hint',r=>r.mixed.active.ratings=['hint'],
  r=>r.mixed.history[0].ratings.pop(),r=>r.mixed.history[0].ratings.push('after'),
  r=>r.mixed.history[0].date='2026-09-31',r=>r.mixed.key='stale',r=>r.version='alloflow-math-studio/3',
  r=>r.mixed.history=Array(60).fill(r.mixed.history[0]),r=>delete r.mixed
 ]){
  const record=pack(s);mutate(record);assert.throws(()=>restore(record));
 }
});
