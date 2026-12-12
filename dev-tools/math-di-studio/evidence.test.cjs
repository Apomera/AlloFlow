'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const ev=require('./evidence.js');
const probes=require('./probes.cjs');
const lessons=require('./lessons.cjs').map(l=>({...l,...probes(l.id),key:l.id+'-fixture'}));
const profile={series:'b'.repeat(32),match:''};
const checkDate='2026-01-30',reviewDate='2026-02-01';
function attempt(l,k,wrong=0,mask=0,date=k==='check'?checkDate:reviewDate){
 const start=k==='review'?5:0;
 const values=l.items.slice(start,start+5).map((x,i)=>x.n+(i<wrong?1:0));
 return ev.decodeAttempt(l,[k,'paper',date,'',values,mask]);
}
test('Each prerequisite route is finite and every lesson has a self-contained goal',()=>{
 const visit=(l,path=[])=>{
  assert(l&&!path.includes(l.id));
  assert(l.goal&&l.later.question&&Number.isInteger(l.later.answer));
  assert(l.probes.length>=2);
  for(const p of l.probes)if(p.skill)visit(lessons.find(x=>x.id===p.skill),[...path,l.id]);
 };
 for(const l of lessons)visit(l);
});
test('Walk every skill from an unclear response through delayed, independent use',()=>{
 for(const l of lessons){
  const p=ev.fresh(l);
  const kind=(today=reviewDate)=>ev.plan(l,p,lessons,today).kind;
  assert.equal(kind(),'start');
  p.probes[0]=3;assert.equal(kind(),'access');
  p.probes[0]=2;assert.equal(kind(),'support');
  p.probes.fill(1);assert.equal(kind(),'teach');
  p.demo='alone';assert.equal(kind(),'check');
  ev.add(p,attempt(l,'check',1));assert.equal(kind(),'review');
  ev.add(p,attempt(l,'review',1));assert.equal(kind(),'confirm');
  p.confirmed=true;p.demo='unknown';assert.equal(kind(),'demo');
  p.demo='alone';p.transfer='help';assert.equal(kind(),'transfer');
  p.transfer='alone';assert.equal(kind('2026-02-07'),'extend');
  assert.equal(kind('2026-02-08'),'later');
  p.later='help';assert.equal(kind('2026-02-08'),'support');
  p.later='alone';assert.equal(kind('2026-02-08'),'extend');
  ev.add(p,attempt(l,'review',2));assert(!p.confirmed&&!p.later);assert.equal(kind(),'support');
 }
});
test('Prompted, skipped, zero, wrong and same-day answers have distinct outcomes',()=>{
 const l=lessons.find(x=>x.id==='ten');
 const raw=['review','paper',reviewDate,'',l.items.slice(5).map(x=>x.n),0];
 assert(raw[4].includes(0));
 const p=ev.fresh(l);ev.add(p,attempt(l,'check'));
 ev.add(p,ev.decodeAttempt(l,raw));
 assert.equal(p.review.right,5);
 const zero=raw[4].indexOf(0);
 raw[5]=1<<zero;
 ev.add(p,ev.decodeAttempt(l,raw));
 assert.equal(p.review.right,4);assert.equal(p.review.prompts,1);
 assert.equal(ev.canConfirm(p),false);
 assert.equal(ev.plan(l,p,lessons).kind,'support');
 raw[4][zero]=null;
 assert.throws(()=>ev.decodeAttempt(l,raw));
 raw[5]=0;ev.add(p,ev.decodeAttempt(l,raw));
 assert.equal(p.review.skips,1);assert.equal(ev.plan(l,p,lessons).kind,'access');
 ev.add(p,attempt(l,'review',0,0,checkDate));
 assert.equal(ev.canConfirm(p),false);
 assert.match(ev.plan(l,p,lessons).note,/later day/);
 ev.remove(p,'review');assert.equal(p.review.skips,1);
 assert.equal(ev.plusDays('2028-02-28',1),'2028-02-29');
 assert.equal(ev.plusDays('2026-12-29',7),'2027-01-05');
});
test('Teacher records round trip by lesson ID, without trusting imported scores or feedback',()=>{
 const all=lessons.map(l=>{
  const p=ev.fresh(l);
  p.probes.fill(1);p.guided=1;p.demo='alone';p.transfer='alone';
  ev.add(p,attempt(l,'check',2));ev.add(p,attempt(l,'check'));ev.add(p,attempt(l,'review',1));
  p.confirmed=true;p.later='alone';p.laterDate='2026-02-08';
  return p;
 });
 const record=JSON.parse(JSON.stringify(ev.serialize(lessons,all,profile,4)));
 const clean=ev.restore(lessons,record);
 assert.deepEqual(clean.progress,all);assert.equal(clean.current,4);
 record.lessons[0].feedback='<div>forged</div>';record.lessons[0].right=77;
 assert.deepEqual(ev.restore(lessons,record).progress,all);
 for(const change of [
  r=>r.focus='__proto__',r=>r.lessons.push(r.lessons[0]),r=>r.lessons[1]=r.lessons[0],
  r=>r.lessons[2].attempts[0][4][0]='<img>',r=>r.lessons[2].attempts[0][2]='2026-02-30',
  r=>r.lessons[2].probes[0]=12,r=>r.lessons[3].guided=200,r=>r.lessons[4].key='other-key',
  r=>r.lessons[7].laterDate='2026-02-07',r=>r.lessons[8].attempts[1][5]=3,
  r=>r.lessons[9].attempts[0][4].pop(),r=>r.lessons[10].attempts[0][4][3]=-1,
  r=>r.lessons[11].transfer='invalid',r=>r.match='bogus'
 ]){
  const invalid=structuredClone(record);change(invalid);
  assert.throws(()=>ev.restore(lessons,invalid));
 }
});
test('Do not double count an imported session or mix a paper copy into native packet status',()=>{
 const l=lessons[0],p=ev.fresh(l);
 const raw=['check','packet',checkDate,'0'.repeat(64),[0,1,2,3,4],0];
 const entry=ev.decodeAttempt(l,raw);
 ev.add(p,entry);assert.throws(()=>ev.add(p,entry));
 raw[5]=2;assert.throws(()=>ev.decodeAttempt(l,raw));
 raw[1]='paper';assert.throws(()=>ev.decodeAttempt(l,raw));
});
