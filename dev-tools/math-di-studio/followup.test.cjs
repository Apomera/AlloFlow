'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const ev=require('./evidence.js'),lessons=require('./lessons.cjs'),probes=require('./probes.cjs');
const followup=require('./followup.cjs'),paths=require('./paths.cjs');
const data=lessons.map(l=>({...l,...probes(l.id),key:'core-'+l.id,paths:paths(l,lessons),pathKey:'path-'+l.id,
 follow:followup(l,lessons),followKey:'follow-'+l.id}));
const profile={series:'8'.repeat(32),match:''};
function save(progress,i=0){
 return JSON.parse(JSON.stringify(ev.serialize(data,progress,profile,i)));
}
function paper(l,form,date,change=answers=>answers){
 const start=form==='review'?5:0;
 const values=l.items.slice(start,start+5).map(x=>x.n);
 return ev.decodeAttempt(l,[form,'paper',date,'',change(values),0]);
}
// Independently parse the text that students see. This also checks swapped operands and word prompts.
function solve(q){
 let m;
 if((m=q.match(/^(\d+) ([+−×÷]) (\d+)$/))){
  const a=Number(m[1]),b=Number(m[3]);
  return {'+':a+b,'−':a-b,'×':a*b,'÷':a/b}[m[2]];
 }
 if((m=q.match(/^__ \+ (\d+) = 10$/)))return 10-Number(m[1]);
 if((m=q.match(/^(\d+) \+ __ = (\d+)$/)))return Number(m[2])-Number(m[1]);
 if((m=q.match(/^(\d+) × __ = (\d+)$/)))return Number(m[2])/Number(m[1]);
 if((m=q.match(/^What is (half|a quarter) of (\d+)\?$/)))return Number(m[2])/(m[1]==='half'?2:4);
 if((m=q.match(/^What percent is (\d\.\d)\?$/)))return Math.round(Number(m[1])*100);
 if((m=q.match(/^(\d+) fish\. Now (\d+)\. How many joined\?$/)))return Number(m[2])-Number(m[1]);
 if((m=q.match(/^(Two|Three) quarters of (\d+)$/)))return Number(m[2])/4*(m[1]==='Two'?2:3);
 throw Error(q);
}
test('All follow-up prompts solve to the answer key and keep the intended numerical structure',()=>{
 let total=0;
 for(const l of data){
  const prompts=new Set([...l.items,l.solo,l.model,l.guide,l.retest].map(x=>x.q));
  for(const c of l.follow.items){
   assert(!prompts.has(c.q));prompts.add(c.q);
   assert.equal(solve(c.q),c.n,c.q);
   assert(c.n>=0&&Number.isInteger(c.n));
   const [,a,b]=c.visual;
   if(l.id==='line')assert(c.n<=10);
   if(l.id==='bridge')assert(a<10&&b<10&&c.n>10);
   if(l.id==='back')assert(c.n<10&&c.n>0);
   if(l.id==='trade')assert(b>=10&&b<20);
   if(l.id==='columns')assert(a%10+b%10<10&&c.n<100);
   if(l.id==='unbundle')assert.equal(Math.floor(c.n/10),a-1);
   total++;
  }
  assert(l.follow.ask&&l.follow.later.prompt&&l.follow.story!==l.story);
  assert(!prompts.has(l.follow.solo.q));
 }
 assert.equal(total,180);
});
test('Series A never supplies missing evidence to B and changing series is reversible for every lesson',()=>{
 for(const [i,l] of data.entries()){
  const progress=data.map(ev.fresh),p=progress[i];
  p.probes.fill(1);p.guided=1;p.demo='alone';p.transfer='alone';
  ev.add(p,paper(l,'check','2026-01-02'));
  ev.add(p,paper(l,'review','2026-01-03'));p.confirmed=true;p.later='alone';p.laterDate='2026-01-10';
  const original=structuredClone(p);
  ev.changeSeries(p,'B');
  assert.deepEqual(p.other.attempts,original.attempts);
  assert(!p.confirmed&&!p.later&&!p.check&&!p.review&&!p.assisted&&!p.demo&&!p.transfer);
  assert.deepEqual(p.probes,original.probes);assert.equal(p.guided,1);
  assert.equal(ev.plan(l,p,data).kind,'demo');
  const b=ev.lessonFor(l,p);
  assert.throws(()=>ev.add(p,paper(l,'review','2026-02-09')));
  ev.add(p,paper(b,'check','2026-02-01'));
  assert.equal(ev.plan(l,p,data).kind,'review');
  assert(!ev.canConfirm(p));
  ev.add(p,paper(b,'review','2026-02-05'));p.confirmed=true;
  assert.equal(ev.plan(l,p,data).kind,'demo');
  p.demo='alone';p.transfer='alone';
  assert.equal(ev.plan(l,p,data,'2026-02-11').kind,'extend');
  assert.equal(ev.plan(l,p,data,'2026-02-12').kind,'later');
  const restored=ev.restore(data,save(progress,i)).progress[i];
  assert.deepEqual(restored,p);
  ev.remove(restored,'review');assert(!restored.confirmed);
  ev.changeSeries(restored,'A');
  assert.deepEqual({...restored,other:original.other},original);
  assert.equal(restored.other.check.date,'2026-02-01');
  assert(!restored.other.review);
  ev.changeSeries(p,'A');assert.deepEqual(ev.restore(data,save(progress,i)).progress,progress);
 }
});
test('Reteaching matches the actual current prompts in each series and ignores help on only the affected series',()=>{
 for(const l of data){
  const p=ev.fresh(l);
  ev.add(p,paper(l,'check','2026-02-03'));
  ev.changeSeries(p,'B');const b=ev.lessonFor(l,p);
  const nums=b.predictions[1].slice(0,5).map(n=>n??999);
  ev.add(p,paper(b,'check','2026-02-06',()=>nums));
  assert.equal(ev.patterns(l,p).hits[1].length,nums.filter(n=>n!==999).length);
  p.assisted=true;assert.equal(ev.patterns(l,p).observed,0);
  ev.changeSeries(p,'A');assert.equal(ev.patterns(l,p).observed,5);
  assert.equal(ev.patterns(l,p).hits[1].length,0);
 }
});
test('Reject unknown assessments, mismatched banks, forged confirmation and duplicated digital results',()=>{
 const progress=data.map(ev.fresh),p=progress[3],l=data[3];
 ev.add(p,paper(l,'check','2026-01-01'));
 ev.changeSeries(p,'B');
 ev.add(p,paper(ev.lessonFor(l,p),'check','2026-01-08'));
 for(const change of [
  e=>e.formSet='C',e=>e.follow=null,e=>e.follow.key='stale',e=>e.follow.confirmed=true,
  e=>e.follow.attempts[0][4][0]='7',e=>e.follow.later='alone',e=>e.follow.attempts[0][5]=90
 ]){
  const r=save(progress,3);change(r.lessons[0]);assert.throws(()=>ev.restore(data,r));
 }
 const session='8'.repeat(64),record=save(progress,3);record.match='a'.repeat(64);
 const entry=record.lessons[0];
 for(const e of [entry,entry.follow]){
  e.attempts[0][1]='packet';e.attempts[0][3]=session;
 }
 assert.throws(()=>ev.restore(data,record));
});
