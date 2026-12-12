'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const lessons=require('./lessons.cjs'),math=require('./worksheet_math.js'),view=require('./worksheet_view.js');
const sheets=require('./worksheet_engine.js')(lessons,math),digital=require('./digital_sheet.js');
const review=require('./worksheet_return.js')(sheets,view,digital);
const set=(id='bridge',extra={})=>sheets.generate({...sheets.base(id),support:'tools',...extra});
const pack=record=>'<template id="math-work">'+JSON.stringify(record)+'</template>';
function saved(plan){
 return {format:'math-work/1',code:plan.code,version:plan.number||1,support:digital.supportId(plan,view),
  name:plan.s.nameLine?'Fictional A':'',date:'',rows:plan.cards.map((c,i)=>{
   const info=digital.matInfo(c,view.support(c,i,plan).tool);
   return {answer:i?'':'0',steps:plan.s.digital?.work==='off'?'':'A private note',help:i===0,
    mat:info.parts?info.parts.map((_,j)=>String(j)):Array.from({length:info.count},(_,j)=>j===0)};
  })};
}
test('All skills and six versions match by code and support. Student values never become follow-up content',()=>{
 for(const {id} of lessons){
  const all=sheets.versions(set(id,{copies:6,count:5}));
  for(const plan of all){
   const data=saved(plan),before=JSON.stringify(plan);
   const work=review.read(pack(data),all);
   assert.equal(work.plan,plan);assert.equal(work.rows[0].blank,false);assert(work.rows[0].help);
   assert.deepEqual(work.rows[1].mat,data.rows[1].mat);
   const guided=review.createPractice(plan,[0,2,4],'guided');
   const next=sheets.plan(guided);
   assert.equal(next.s.copies,1);
   assert.deepEqual(next.cards.map(c=>c.q),[0,2,4].map(i=>plan.cards[i].q));
   assert(next.cards.every(c=>c.tip&&c.mat==='skill'));
   const alone=sheets.plan(review.createPractice(plan,[0,2,4],'alone'));
   assert(alone.cards.every(c=>c.tip===''&&c.mat==='auto'));
   assert.doesNotMatch(view.pages(alone),/ws-example|ws-hint|ws-mat/);
   assert.equal(next.code,alone.code);
   const fresh=sheets.plan(review.createPractice(plan,[0,2,4],'fresh'));
   assert(fresh.cards.every((c,i)=>c.id===plan.cards[2*i].id&&c.math!==plan.cards[2*i].math));
   assert.doesNotMatch(JSON.stringify([guided,alone,fresh]),/Fictional A|private note/);
   assert.equal(JSON.stringify(plan),before);
  }
 }
});
test('A teacher cue goes only to the selected guided problem. Equations, writing and manual lists stay exact',()=>{
 let s=set('bridge',{support:'plain'});
 s=sheets.edit(s,'replace',1,[0,0,0,true,{id:'written',question:'Which is larger?',answer:'Sample',reason:'Secret',tip:'Draw it.',mat:'quarters',reading:'Which is larger?'}]);
 s=sheets.edit(s,'replace',2,[0,0,0,true,{id:'own',line:'17 + □ = 20',unit:'',mat:'none',tip:''}]);
 const plan=sheets.plan(s),hints=['Try this','Compare fourths.','Count on.'];
 const guided=sheets.plan(review.createPractice(plan,[1,2],'guided',hints));
 assert.deepEqual(guided.cards.map(c=>c.tip),hints.slice(1));assert.equal(guided.cards[0].mat,'quarters');
 const fresh=sheets.plan(review.createPractice(plan,[0,1,2],'fresh',hints));
 assert.deepEqual(fresh.cards.slice(1).map(c=>c.q),plan.cards.slice(1,3).map(c=>c.q));
 assert.doesNotMatch(JSON.stringify(fresh),/Compare fourths|Count on\.|Draw it\./);
 assert.throws(()=>review.createPractice(plan,[1,2],'fresh'));
 const list=sheets.plan({...sheets.base('bridge'),source:'own',lines:'8 + 2\n14 - 5',example:'3 + 2'});
 const retry=sheets.plan(review.createPractice(list,[1],'alone'));
 assert.equal(retry.cards[0].q,list.cards[1].q);assert.equal(retry.model,null);
 for(const a of [[],[-1],[1,1],[3,2],[9]])assert.throws(()=>review.createPractice(plan,a,'alone'));
});
test('Reject mismatched versions, malformed rows, duplicate blocks and unexpected private fields',()=>{
 const plan=sheets.plan(set('bridge',{nameLine:false,digital:{single:true,contrast:false,work:'off'}}));
 const data=saved(plan),read=s=>review.read(s,[plan]);
 assert.equal(read(pack(data)).rows.length,4);
 for(const bad of ['','<html>','<template id="math-work"></template>',pack(data)+pack(data),pack(null)])assert.throws(()=>read(bad));
 for(const props of [{code:'wrong'},{support:'other'},{format:'invented'},{version:2},{name:'Not expected'},{date:'Today'},{rows:[]}]){
  assert.throws(()=>read(pack({...data,...props})));
 }
 for(const row of [{steps:'Hidden note'},{answer:42},{help:'no'},{mat:[]},{mat:Array(20).fill(1)}]){
  assert.throws(()=>read(pack({...data,rows:[{...data.rows[0],...row},...data.rows.slice(1)]})));
 }
 const changed=sheets.plan({...plan.s,support:'plain'});
 assert.equal(changed.code,plan.code);
 assert.throws(()=>review.read(pack(data),[changed]),/does not match/);
 assert.equal(read(pack({...data,title:'Untrusted title'})).plan.title,plan.title);
});
