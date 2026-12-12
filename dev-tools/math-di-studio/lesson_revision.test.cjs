'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const lessons=require('./lessons.cjs'),math=require('./worksheet_math.js');
const sheets=require('./worksheet_engine.js')(lessons,math),L=sheets.lessons;
const R=require('./lesson_revision.js')(sheets);
function revise(start,patch={},options={}){
 const a=R.settings(start),b={...a,...patch},fresh=L.build(b,start);
 return R.revise(start,fresh,a,b,options);
}
function places(){
 const plan={...L.defaults('crossZeros',1),modelPair:[4003,1578],turn:2,reviewCount:1,format:'math',optional:true};
 plan.reviewLevel=1;
 const s=L.build(plan);
 [[5002,1267],[6035,178]].forEach((pair,i)=>s.items[i].splice(0,2,...pair));
 s.title='Trade through zeros';s.directions='Read back each row.';
 return sheets.restore(s);
}
test('At every skill and level, preserve the exact setup on open. Change only the controls that were touched.',()=>{
 let count=0;
 for(const {id} of math.allSkills(lessons))for(const level of [0,1]){
  const original=L.build({...L.defaults(id,level),answers:3,turn:1,exit:1,copies:2});
  const before=JSON.stringify(original);
  const key=sheets.plan(original);
  assert.deepEqual(revise(original),original);
  const result=revise(original,{optional:true});
  assert.deepEqual(result.items,original.items);
  assert.equal(result.digital.aids,'ask');
  assert.equal(R.compare(key,sheets.plan(result)).kept,4);
  const move=revise(original,{together:1,turn:2});
  assert.equal(R.compare(key,sheets.plan(move)).kept,4,id);
  for(const v of sheets.versions(move)){
   assert.ok(v.cards[0].prompts&&v.cards[0].options);
   assert.ok(v.cards.slice(1).every(c=>!c.prompts&&!c.options));
  }
  assert.equal(before,JSON.stringify(original));count++;
 }
 assert.equal(count,78);
});
test('A typed four-place pair outside the sample, selected words, grid, locks and a custom cue survive a revision',()=>{
 const s=places(),m=s.items[0][4];
 m.tip='Tell how many stay.';m.room={kind:'grid',rows:4};m.authored=true;s.items[0][3]=true;
 m.section={title:'Start here',directions:'Read the marks.'};
 const old=JSON.stringify(s);
 const next=revise(s,{answers:3,steps:'decision',digitStart:'copy'});
 const plan=sheets.plan(next);
 assert.equal(next.title,s.title);assert.equal(next.directions,s.directions);
 assert.equal(plan.cards[0].proof,'5002 − 1267 = 3735');
 assert.deepEqual(plan.cards[0].room,m.room);assert.equal(plan.cards[0].section.title,m.section.title);
 assert.equal(next.items[0][3],true);assert.equal(plan.cards[0].tip,m.tip);
 assert.ok(plan.cards[0].digits.given.every(x=>x===null));assert.equal(plan.cards[0].options.length,3);
 assert.ok(plan.cards[0].decision);
 assert.deepEqual(next.items.slice(2),s.items.slice(2));
 const plus=revise(s,{turn:4,copies:3});
 assert.equal(plus.count,s.count+2);assert.equal(R.compare(sheets.plan(s),sheets.plan(plus)).kept,6);
 assert.equal(sheets.versions(plus).length,3);
 const shuffled=revise(s,{seed:2},{numbers:false});
 assert.notEqual(shuffled.items[0][0],5002);assert.equal(shuffled.title,s.title);
 assert.ok(!revise(s,{},{heading:false}).title);
 assert.equal(old,JSON.stringify(s));
});
test('Limit changes replace only out-of-range questions. A new model cannot reveal a practice answer.',()=>{
 const s=places(),start=sheets.plan(s);
 const bounds=L.limits('crossZeros',1);
 bounds[0]=[4000,6000];
 const trimmed=revise(s,{bounds});
 assert.ok(trimmed.items.every(([a,b,k,h,m])=>m.step==='review'||a>=4000&&a<=6000));
 assert.ok(trimmed.items.some(([a,b])=>a===5002&&b===1267));
 assert.ok(!trimmed.items.some(([a])=>a===6035));
 assert.ok(R.compare(start,sheets.plan(trimmed)).removed.includes(1));
 const newDemo=revise(s,{modelPair:[5002,1267]});
 const next=sheets.plan(newDemo);
 assert.ok(!next.cards.some(c=>sheets.examples.conflict(c,next.model)));
 assert.ok(next.cards.some(c=>c.a===6035&&c.b===178));
 assert.equal(new Set(next.cards.map(L.identity)).size,next.cards.length);
});
test('Editing supports leaves extra written questions and their order intact. Count repeated problems once each.',()=>{
 const s=places();
 const custom=[0,0,0,true,{id:'written',mat:'none',tip:'',question:'Why trade?',answer:'Explain the place.',reason:''}];
 s.items.splice(1,0,custom,custom);s.count+=2;
 const before=sheets.plan(s);
 const changed=revise(s,{hint:false});
 assert.equal(changed.count,s.count);
 const result=R.compare(before,sheets.plan(changed));
 assert.equal(result.kept,8);assert.deepEqual(result.removed,[]);
 const kept=revise(s,{turn:1});
 assert.equal(kept.count,7);assert.equal(kept.items.filter(t=>t[4].id==='written').length,2);
 assert.ok(kept.items[1][4].id==='written'&&kept.items[2][4].id==='written');
 const shorter=revise(s,{turn:1},{extra:false});
 const delta=R.compare(before,sheets.plan(shorter));
 assert.deepEqual(delta.edited,[1,2]);assert.equal(delta.kept,5);
 assert.equal(delta.added,0);assert.equal(delta.removed.length,3);
});
