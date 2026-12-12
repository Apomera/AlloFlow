'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const ev=require('./evidence.js'),lessons=require('./lessons.cjs');
const data=lessons.map(l=>({...l,...require('./probes.cjs')(l.id),paths:require('./paths.cjs')(l,lessons),follow:require('./followup.cjs')(l,lessons)}));
const bank=require('./group_bank.cjs')(data),g=require('./group_engine.js')(data,bank,ev);
const pos=data.findIndex(l=>l.id==='bridge'),skill=data[pos];
const keys={
 parts:[4,5,7,2,6,3],ten:[3,8,4,1,6,5],teen:[14,18,13,17,12,16],bridge:[15,11,13,16,12,14],
 back:[6,9,3,7,4,8],trade:[33,43,26,54,37,63],groups:[15,8,12,20,18,16],share:[5,3,8,6,2,4],
 half:[7,3,6,4,8,5],tenths:[60,20,90,40,70,30],story:[6,8,9,3,7,5],box:[7,5,8,9,4,6],
 line:[7,5,10,4,6,8],columns:[68,53,49,86,64,77],unbundle:[26,36,16,54,48,33],quarters:[6,3,7,2,5,4],
 fraction:[9,8,6,12,15,10],factor:[4,6,2,5,3,7]
};
test('108 unique prompts with worked pictures, unique answers per skill and six slip rotations',()=>{
 const prompts=new Set();
 for(const l of data){
  const cards=bank[l.id].cards;
  assert.deepEqual(cards.map(c=>c.n),keys[l.id]);
  for(const c of cards){
   assert(!prompts.has(c.q)&&!/\[|undefined/.test(c.q));prompts.add(c.q);
   assert(c.visual&&c.caption&&c.proof&&c.hint);
  }
  for(let offset=0;offset<6;offset++){
   const s=g.start(l.id,offset%2,6,offset);
   const order=cards.map((_,i)=>g.slip(s,i));
   assert.equal(order[0],offset);
   assert.deepEqual(order.sort(),[0,1,2,3,4,5]);
  }
 }
 assert.equal(prompts.size,108);
});
function attempt(p,answers,mask=0,form='check'){
 ev.add(p,ev.decodeAttempt(ev.lessonFor(skill,p),[form,'paper',form==='check'?'2026-09-01':'2026-09-02','',answers,mask]));
}
function record(series,formSet='A',answers=[10,10,10,10,11],mask=0){
 const progress=data.map(ev.fresh),p=progress[pos];ev.changeSeries(p,formSet);attempt(p,answers,mask);
 return {profile:{series,match:''},progress};
}
test('Patterns across distinct records respect series, blanks, help, readiness and competing evidence',()=>{
 const a=record('a'),b=record('b','B',[10,10,14,16,11]);
 const one=g.summarize(a,[]),two=g.summarize(b,[one]);
 assert.throws(()=>g.summarize(a,[one]));
 assert.throws(()=>g.summarize({...b,profile:{series:'b',match:'x'}},[{...one,match:'x'}]));
 assert.deepEqual(g.shared([one,null,two]),[{id:'bridge',path:0,seats:[0,2]}]);
 ev.changeSeries(b.progress[pos],'A');
 assert.deepEqual(g.shared([one,g.summarize(b,[one])]),[]);
 const signal=r=>g.suggest(skill,r.progress[pos]);
 assert.equal(signal(record('c','A',[5,4,12,12,11])),1);
 assert.equal(signal(record('c','A',[10,10,2,12,11])),'observe');
 assert.equal(signal(record('c','A',[10,10,null,12,11])),'access');
 assert.equal(signal(record('c','A',[10,10,10,12,11],8)),'observe');
 const p=a.progress[pos];p.probes[0]=2;assert.equal(signal(a),'prior');
 p.probes[0]=3;assert.equal(signal(a),'access');p.probes[0]=1;
 p.assisted=true;assert.equal(signal(a),'observe');p.assisted=false;
 ev.startRound(skill,p,0);assert.equal(signal(a),'resume');p.round=null;
 attempt(p,[16,14,13,12,11],0,'review');assert.equal(signal(a),'none');
 p.review.date=p.check.date;assert.equal(signal(a),'observe');
 p.review.date='';assert.equal(signal(a),'observe');
});
function step(s,choice){
 g.act(s,choice);
 assert.deepEqual(g.restore(JSON.parse(JSON.stringify(s))),s);
}
function gather(s,ratings){
 ratings.forEach((f,i)=>{g.rate(s,i,f);assert.deepEqual(g.restore(s),s)});
 step(s,'lock');
}
function begin(seats=3){
 const s=g.start('bridge',0,seats);
 step(s,'next');step(s,'next');return s;
}
test('Wait for every seat before modeling. Keep access, retry and first observation separate on resume',()=>{
 const s=begin();
 g.rate(s,0,'alone');assert.throws(()=>g.act(s,'lock'));assert.throws(()=>g.rate(s,1,'after'));
 gather(s,['access','teach','access']);
 assert.equal(g.seat(s),0);step(s,'clear');assert.equal(g.seat(s),1);
 assert.throws(()=>g.act(s,'after'));step(s,'retry');assert.throws(()=>g.act(s,'alone'));step(s,'after');
 step(s,'model');step(s,'retry');step(s,'unclearAfter');
 assert.deepEqual(s.rows[0],[['access','clear'],['teach','after'],['access','unclearAfter']]);
 assert.throws(()=>g.rate(s,0,'alone'));step(s,'next');
 gather(s,['alone','alone','alone']);gather(s,['alone','alone','alone']);
 assert.deepEqual([0,1,2].map(i=>g.advice(s,i)),['keep','return','access']);
});
test('Route by the private return and exit, never by a group answer',()=>{
 const s=begin(6),all=Array(6).fill('alone');
 gather(s,all);step(s,'next');
 gather(s,['alone','teach','alone','access','alone','alone']);step(s,'retry');step(s,'after');step(s,'unclear');
 gather(s,['alone','alone','missed','missed','teach','access']);step(s,'retry');step(s,'after');step(s,'model');step(s,'retry');step(s,'help');
 assert.equal(s.phase,'done');
 assert.deepEqual(all.map((_,i)=>g.advice(s,i)),['extend','story','observe','access','reteach','reteach']);
});
test('A correction preserves the original response and the level of support provided',()=>{
 const s=begin(2);assert.throws(()=>g.revise(s,0,0,'after'));
 gather(s,['access','alone']);step(s,'unclear');step(s,'next');
 gather(s,['alone','alone']);gather(s,['alone','access']);
 step(s,'model');step(s,'retry');step(s,'after');
 assert.throws(()=>g.revise(s,0,0,'after'));
 assert.throws(()=>g.revise(s,1,0,'help'));
 for(const v of ['clear','alone','unclear',''])assert.throws(()=>g.revise(s,1,2,v));
 g.revise(s,0,0,'clear');g.revise(s,1,2,'unclearAfter');
 assert.deepEqual(g.restore(s),s);assert.deepEqual(s.rows[2][1],['access','unclearAfter']);
 assert.deepEqual([g.advice(s,0),g.advice(s,1)],['keep','access']);
});
test('Reject stale keys, impossible histories and unrelated payloads. Strip unrecognized fields',()=>{
 const s=begin(2);
 gather(s,['teach','access']);step(s,'retry');
 for(const bad of [{key:'old'},{id:'constructor'},{step:6,phase:'done'},{seats:7},{date:'2026-02-30'},{step:-1},{offset:null},{demo:1},{phase:'access'},{phase:'other'},{rows:[[],[],[]]}]){
  assert.throws(()=>g.restore({...s,...bad}));
 }
 for(const [row,seat,value] of [[0,0,['alone','after']],[0,1,['access','clear']],[2,0,['alone','']],[0,0,['teach','clear']],[0,0,['','']]]){
  const copy=structuredClone(s);copy.rows[row][seat]=value;assert.throws(()=>g.restore(copy));
 }
 assert.deepEqual(g.restore({...s,profile:{name:'sample'}}),s);
 assert.throws(()=>g.restore(record('a')));
});
