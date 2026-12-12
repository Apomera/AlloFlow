'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const ev=require('./evidence.js'),lessons=require('./lessons.cjs'),mix=require('./mixed.js');
const data=lessons.map(l=>({...l,...require('./probes.cjs')(l.id),key:l.id,paths:require('./paths.cjs')(l,lessons),pathKey:'p-'+l.id,
 follow:require('./followup.cjs')(l,lessons),followKey:'b-'+l.id}));
const bank=require('./story_bank.cjs')(data),stories=require('./story_record.js')(bank,ev);
const mixed=require('./mix_plan.js')(require('./mix_bank.cjs')(data),mix,ev);
// Answers read from the stories independently, including the two changes of unit.
const keys={
 parts:[8,4,5,3],ten:[10,4,3,2],teen:[14,6,17,13],bridge:[13,3,14,16],
 back:[9,13,6,7],trade:[33,21,43,54],groups:[12,5,30,21],share:[6,6,7,4],
 half:[6,14,9,11],tenths:[60,40,30,20],story:[12,6,8,5],box:[11,3,8,6],
 line:[7,6,8,10],columns:[46,22,67,57],unbundle:[49,35,48,25],
 quarters:[5,24,7,9],fraction:[10,15,18,16],factor:[7,7,6,8]
};
function calculate(s){
 const nested=s.match(/\(([^()]+)\)/);
 if(nested)return calculate(s.replace(nested[0],String(calculate(nested[1]))));
 const [x,op,y]=s.split(' '),a=Number(x),b=Number(y);
 return {'+':a+b,'−':a-b,'×':a*b,'÷':a/b}[op];
}
test('All 72 story models agree with the answer keys and have exactly one valid choice',()=>{
 const prompts=new Set();
 for(const [id,pack] of Object.entries(bank.packs)){
  assert.deepEqual(pack.cards.map(c=>c.n),keys[id]);
  for(const c of pack.cards){
   assert(!prompts.has(c.q));prompts.add(c.q);
   assert.deepEqual([...c.order].sort(),[0,1,2]);
   assert.equal(new Set(c.labels).size,3);
   const numbers=c.expressions.map(calculate);
   assert(numbers.every(Number.isSafeInteger));
   assert.equal(new Set(numbers).size,3);
   assert.deepEqual(c.expressions.filter((s,i)=>numbers[i]===c.n),[c.expr]);
   const [a,b,total]=c.values;
   if(c.type==='percent'){
    assert.equal(total,10);assert.equal(a+b,total);assert.equal(c.n,c.values[c.target]*10);
    assert(c.q.includes('0.'+a));
   }else{
    assert.equal(c.n,c.values[c.target]);
    assert.equal(total,c.type==='groups'?a*b:c.type==='quarters'?a/4*b:a+b);
   }
   assert(c.why&&c.work&&c.hint&&c.result&&!/undefined|NaN/.test(JSON.stringify(c)));
  }
 }
 assert.equal(prompts.size,72);
});
test('Every learner sequence requires detecting both a wrong quantity and a wrong number',()=>{
 for(const p of Object.values(bank.packs)){
  assert.deepEqual(p.cards.slice(1).map(c=>c.proposal.issue).sort(),[0,1,2]);
  for(const {labels,target,n,proposal} of p.cards){
   assert.equal(proposal.label===labels[target],proposal.issue!==1);
   assert.equal(proposal.value===n,proposal.issue!==2);
  }
 }
 for(const id of ['share','factor']){
  const [a,b]=bank.packs[id].cards;
  assert.equal(a.expr,b.expr);assert.equal(a.n,b.n);assert.notEqual(a.unit,b.unit);
  assert.equal(b.proposal.label,a.labels[a.target]);
 }
 const [long,short]=bank.packs.bridge.cards;
 assert.deepEqual([long.expr,short.expr],['8 + 5','8 − 5']);
 assert(long.q.includes('more')&&short.q.includes('more'));
});
function pack(story,progress=data.map(ev.fresh),other){
 const meta={series:'5'.repeat(32),match:'',stories:story,mixed:other};
 return JSON.parse(JSON.stringify(ev.serialize(data,progress,meta,3)));
}
const read=record=>ev.restore(data,record,mixed.restore,stories.restore);
test('Story records support every teaching step, retry and undo across all 18 lessons',()=>{
 for(const {id} of data)for(const barrier of stories.barriers){
  const s=stories.fresh();stories.start(s,id);
  assert.deepEqual(read(pack(s)).profile.stories,s);
  for(const action of ['continue','access','alone',barrier,'retry','after','continue',barrier,'retry','help']){
   stories.act(s,action);
   assert.deepEqual(read(pack(s)).profile.stories,s);
   if(s.active?.help)assert.throws(()=>stories.act(s,'alone'));
  }
  assert.equal(stories.focus(stories.latest(s,id)),barrier);
  stories.undo(s);assert.equal(s.active.phase,'retry');
  assert.throws(()=>stories.act(s,'alone'));stories.act(s,'unclear');
  assert.equal(stories.focus(stories.latest(s,id)),'access');
  stories.undo(s);assert.equal(s.active.phase,'retry');stories.act(s,'after');
  assert.deepEqual(read(pack(s)).profile.stories,s);
 }
});
test('A story-only record and joint record both preserve the original assessment and mixed evidence',()=>{
 const progress=data.map(ev.fresh),p=progress[3],s=stories.fresh(),m=mixed.blank();
 for(const set of ['A','B']){
  ev.changeSeries(p,set);const l=ev.lessonFor(data[3],p);
  ev.add(p,ev.decodeAttempt(l,['check','paper','2026-01-11','',l.items.slice(0,5).map(x=>x.n),0]));
 }
 mixed.start(m,['bridge1','ten2']);mixed.mark(m,'model');
 const old=pack(undefined,progress,m);
 assert.equal(old.version,'alloflow-math-studio/4');
 stories.start(s,'bridge');
 for(const a of ['continue','operation','retry','help','alone','continue','alone'])stories.act(s,a);
 assert.equal(stories.focus(s.history[0]),'returned');
 const solo=pack(s);
 assert.equal(solo.lessons.length,0);assert.deepEqual(read(solo).profile.stories,s);
 const joint=pack(s,progress,m),resumed=read(joint);
 assert.deepEqual(joint.lessons,old.lessons);assert.deepEqual(joint.mixed,old.mixed);
 assert.deepEqual(resumed.progress,read(old).progress);
 assert.deepEqual(resumed.profile.stories,s);assert.deepEqual(resumed.profile.mixed,m);
});
test('Reject invalid story records including a prompted observation marked as a first try',()=>{
 const s=stories.fresh();stories.start(s,'groups');
 for(const a of ['continue','goal','retry','after','alone','continue','alone'])stories.act(s,a);
 stories.start(s,'share');stories.act(s,'continue');stories.act(s,'number');
 for(const change of [
  r=>r.key='wrong',r=>r.active.id='constructor',r=>r.active.phase='watch',r=>r.active.phase='pause',
  r=>r.active.help='',r=>r.history[0].responses[0][1]='alone',r=>r.history[0].responses[2][1]='after',
  r=>r.history[0].responses[0][0]='<img>',r=>r.history[0].date='2026-09-31',
  r=>r.history[0].responses.pop(),r=>r.history=Array(60).fill(r.history[0])
 ]){
  const saved=pack(s);change(saved.stories);assert.throws(()=>read(saved));
 }
 const downgrade=pack(s);downgrade.version='alloflow-math-studio/3';
 assert.throws(()=>read(downgrade));
});
