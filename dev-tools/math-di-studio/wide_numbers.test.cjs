'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const W=require('./wide_tasks.js');
const chart=require('./digit_rows.js');
// Independent classification by signed suffixes rather than tracing a trade.
// A borrow across the suffix is necessary exactly when a mod p < b mod p.
// The donor is beyond the next place only if that next digit was zero.
function classify(a,b,add){
 let kind=0;
 for(let p=10;p<=1000;p*=10){
  if(add){if(a%p+b%p>=p)return 'carryPlaces'}
  else if(a%p<b%p){
   if(Math.floor(a/p)%10===0)return 'crossZeros';
   kind=1;
  }
 }
 return add?'wideAdd':kind?'tradePlaces':'wideSubtract';
}
test('Every three-digit sum and positive difference is in exactly the right regrouping class',()=>{
 const total=Object.fromEntries(W.ids.map(id=>[id,0]));
 for(let a=100;a<=999;a++){
  for(let b=1;a+b<=999;b++)total[classify(a,b,true)]++;
  for(let b=1;b<a;b++)total[classify(a,b,false)]++;
 }
 for(const id of W.ids)assert.equal(W.count(id,0),total[id]);
 assert.equal(W.count('wideAdd',1)+W.count('carryPlaces',1),8999*9000/2);
 assert.equal(['wideSubtract','tradePlaces','crossZeros'].reduce((v,id)=>v+W.count(id,1),0),9000*(999+9998)/2);
});
test('Hundreds of narrow number and answer ranges return every distinct valid pair',()=>{
 let seed=6724;
 const pick=n=>((seed=(1664525*seed+1013904223)>>>0)%n);
 for(const id of W.ids)for(const level of [0,1]){
  const max=W.limits(id,level),add=W.plus(id),base=W.pool(id,level);
  for(let i=0;i<45;i++){
   const [a,b]=base[pick(base.length)],n=add?a+b:a-b;
   const bounds=[a,b,n].map((x,j)=>[Math.max(max[j][0],x-pick(8)),Math.min(max[j][1],x+pick(9))]);
   const expected=[];
   for(let x=bounds[0][0];x<=bounds[0][1];x++)for(let y=bounds[1][0];y<=bounds[1][1];y++){
    const z=add?x+y:x-y;
    if(z>=bounds[2][0]&&z<=bounds[2][1]&&classify(x,y,add)===id)expected.push(x+'/'+y);
   }
   assert.equal(W.count(id,level,bounds),expected.length);
   assert.deepEqual(W.pool(id,level,bounds).map(p=>p.join('/')).sort(),expected.sort());
  }
 }
 const single=[[502,502],[176,176],[326,326]];
 assert.equal(W.count('crossZeros',0,[[502,502],[150,200],[1,998]]),35);
 assert.deepEqual(W.pool('crossZeros',0,single),[[502,176]]);
 assert.deepEqual(W.pool('tradePlaces',0,single),[]);
 assert.deepEqual(W.pool('crossZeros',1,[[1000,1000],[1,1],[999,999]]),[[1000,1]]);
 assert.throws(()=>W.pool('crossZeros',1,single));
});
test('Reproducible examples by place, private prompts and public grids agree on both ranges',()=>{
 for(const id of W.ids)for(const level of [0,1]){
  const bank=W.pool(id,level);
  assert.equal(new Set(bank.map(String)).size,W.maximum);
  const second=W.pool(id,level);assert.deepEqual(bank,second);second[0][0]=0;
  assert.notEqual(W.pool(id,level)[0][0],0);
  for(const [a,b] of bank){
   const add=W.plus(id),m=W.make(id,[a,b]),result=add?a+b:a-b;
   assert.equal(classify(a,b,add),id);assert.equal(m.n,result);
   assert.deepEqual(W.match(m),{id,level,pair:[a,b]});
   const steps=W.trace(m),decision=W.decision(m)[0];
   assert.equal(steps.length,level+3);
   assert.equal(steps.reduce((n,s)=>n+s.digit*10**s.i,0),result);
   assert.equal(steps.some(s=>s.across),id==='crossZeros');
   assert.ok(decision.options.includes(decision.answer));assert.equal(W.prompts(m).length,2);
   for(const item of W.prompts(m))assert.ok(item.q.length<=56&&/^\d+$/.test(item.answer));
   const layout=chart.layout({...m,id:'own'},{width:level+3});
   const stages=chart.stages({...m,digits:layout});
   const completed=stages.at(-1).spec;
   assert.deepEqual(completed.given.map(Number),[a,b,result]);
   for(const step of steps){
    const mark=stages[step.i+1].spec.marks;
    if(step.changed&&add)assert.equal(mark[level+2-step.to],'1');
    if(step.changed&&!add){
     assert.equal(mark[level+2-step.from],String(step.left));
     assert.equal(mark[level+2-step.i],String(step.x));
    }
   }
  }
 }
});
test('The zero itself is insufficient, and signs and first decisions follow the actual numbers',()=>{
 for(const [a,b,add,id,first] of [
  [703,101,false,'wideSubtract','No trade'],[530,12,false,'tradePlaces','Tens'],
  [503,214,false,'crossZeros','Hundreds'],[1000,1,false,'crossZeros','Thousands'],
  [4008,190,false,'crossZeros','Thousands'],[2025,78,false,'crossZeros','Tens'],
  [327,166,true,'carryPlaces','Tens'],[252,130,true,'wideAdd','No trade'],
  [254,153,true,'carryPlaces','Hundreds'],[1480,560,true,'carryPlaces','Hundreds']
 ]){
  const m=W.make(id,[a,b]);
  assert.equal(classify(a,b,add),id);assert.equal(W.decision(m)[0].answer,first);
  assert.equal(m.math,a+(add?' + ':' − ')+b+' = □');
 }
 assert.deepEqual(W.prompts(W.make('crossZeros',[502,176])).map(x=>x.answer),['4','12']);
 for(const pair of [[0,0],[10,3],[100,100],[20.1,1],[-3,1],[10000,1],['502',5],[381,-8],[501,null]]){
  assert.equal(W.valid('crossZeros',pair),false);assert.throws(()=>W.make('crossZeros',pair));
 }
 assert.equal(W.match({math:'301 − □ = 213',n:88}),null);
 assert.equal(W.match({math:'500 − 1 = □',n:400}),null);
});
