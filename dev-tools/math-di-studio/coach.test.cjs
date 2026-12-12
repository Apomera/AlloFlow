'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const lessons=require('./lessons.cjs'),math=require('./worksheet_math.js'),view=require('./worksheet_view.js');
const sheets=require('./worksheet_engine.js')(lessons,math),digital=require('./digital_sheet.js');
const review=require('./worksheet_return.js')(sheets,view,digital);
const file=plan=>digital.file(plan,view,{css:'',player:'',hash:''});
const source=(opts={},id='bridge')=>sheets.plan(sheets.generate({...sheets.base(id),...opts}));
const custom=[0,0,0,true,{id:'written',mat:'none',tip:'',question:'Choose all the equal fractions.',options:['2/4','1/4','1/2'],correct:[0,2],multiple:true,reason:'PRIVATE NOTE'}];
test('Guide, then try combines a distinct worked model, two guided problems and two new write-ins for every skill',()=>{
 for(const {id} of lessons){
  const s=review.coachStart(id),plan=sheets.plan(s);
  assert(plan.model,id);assert.equal(s.count,4);assert.equal(s.copies,1);
  assert.equal(new Set([plan.model,...plan.cards].map(c=>c.math)).size,5,id);
  assert.deepEqual(plan.cards.map(c=>c.step),['together','together','turn','turn']);
  assert.deepEqual(plan.cards.map(c=>c.options?.length),[3,3,undefined,undefined]);
  assert.deepEqual(s.items.map(t=>t[3]),[true,true,false,false]);
  for(const [i,c] of plan.cards.entries()){
   assert.equal(c.id,id);
   const info=digital.aids(plan,i,view);
   assert.equal(info.tool,i<2?id:'none');assert.equal(info.tip,i<2?c.cue:'');
   assert.equal(info.optional,false);
  }
  assert.deepEqual(sheets.restore(JSON.parse(JSON.stringify(s))),s);
  const digitalFile=file(plan),paper=view.pages(plan),key=view.pages(plan,true);
  for(const html of [digitalFile,paper,key]){assert.match(html,/Together/);assert.match(html,/Your turn/)}
  assert.match(key,/If stuck/);
  assert.doesNotMatch(digitalFile+paper,/If stuck|class="ws-teach"/);
 }
});
test('Selection follows the actual version, range, skill and story form. New problems have no inherited coaching',()=>{
 for(const {id} of lessons)for(const level of [0,1]){
  const s=sheets.generate({...sheets.base(id),count:4,copies:3,level,choiceCount:4,
   digital:{single:true,contrast:true,work:'open',aids:'fade'}});
  for(const v of sheets.versions(s)){
   const before=JSON.stringify(v),next=review.createPractice(v,[0,3],'coach',['Point to the first part.'],'2');
   const plan=sheets.plan(next);
   assert.equal(JSON.stringify(v),before);assert.equal(next.copies,1);
   assert.deepEqual(next.digital,{single:true,contrast:true,work:'open'});
   assert.equal(plan.cards[0].tip,'Point to the first part.');
   assert.equal(plan.cards[0].options.length,2);
   for(const [j,i] of [0,3].entries()){
    assert.equal(plan.cards[j].q,v.cards[i].q);
    assert.equal(next.items[j+2][2],v.s.items[i][2]);
    assert.equal(next.items[j+2][4].level,level);
    assert(!plan.cards.slice(0,2).some(c=>c.math===plan.cards[j+2].math));
    assert.equal(plan.cards[j+2].options,undefined);
    assert.equal(digital.aids(plan,j+2,view).tool,'none');
   }
   assert.deepEqual(review.createPractice(v,[0,3],'coach',['Point to the first part.'],'2'),next);
  }
 }
});
test('Mixed skills and custom items appear in source order, with new questions only for Studio skills',()=>{
 const raw=source({review:'half',choiceCount:3}).s;
 const a=sheets.edit(raw,'insert',1,custom);
 const b=sheets.edit(a,'insert',2,[0,0,0,true,{id:'own',line:'32 / 8',mat:'none',tip:'',unit:''}]);
 const p=sheets.plan(b),next=review.createPractice(p,[0,1,2,3],'coach',[],'4');
 const plan=sheets.plan(next);
 assert.equal(plan.model,null);
 assert.deepEqual(plan.cards.map(c=>c.id),['bridge','written','own','half','bridge','half']);
 assert.deepEqual(plan.cards.map(c=>c.options?.length||0),[4,3,4,4,0,0]);
 assert.equal(plan.cards[1].n,p.cards[1].n);assert.doesNotMatch(file(plan),/PRIVATE NOTE/);
 assert.equal(next.items[2][4].line,'32 / 8');
 assert.throws(()=>review.createPractice(p,[1,2],'coach'),/Select a Studio/);
 assert.throws(()=>review.createPractice(p,[0],'coach',[],'5'));
 const guided=sheets.plan(review.createPractice(p,[1,2],'guided',[],'0'));
 assert.equal(guided.cards[1].options,undefined);
 assert.deepEqual(guided.cards[0].correct,[0,2]);
});
test('Capacity and exhausted ranges have actionable errors and leave the original unchanged',()=>{
 const long=source({count:13}),before=JSON.stringify(long);
 assert.throws(()=>review.createPractice(long,long.cards.map((_,i)=>i),'coach'),/26 problems/);
 assert.equal(JSON.stringify(long),before);
 const small=source({count:5,level:0},'ten');
 assert.throws(()=>review.createPractice(small,[0,1,2,3,4],'coach'),/Select fewer/);
 assert.equal(review.createPractice(small,[0,1],'coach').items.length,4);
 const max=source({count:12});
 assert.equal(review.createPractice(max,max.cards.map((_,i)=>i),'coach').count,24);
});
test('Labels follow edits and change the return match. Older setups upgrade without changing codes',()=>{
 const plan=sheets.plan(review.coachStart('bridge'));
 const moved=sheets.edit(plan.s,'move',2,0);
 assert.equal(sheets.plan(moved).cards[0].step,'turn');
 const plain=sheets.plan(review.createPractice(plan,[0,2],'alone'));
 assert(plain.cards.every(c=>!c.step));
 const old=JSON.parse(JSON.stringify(sheets.choiceStart('bridge')));
 const prior={...old,version:'alloflow-math-worksheet/3'};
 assert.equal(sheets.plan(old).code,sheets.plan(prior).code);
 const copy=structuredClone(plan.s);copy.items[0][4].step='turn';
 assert.notEqual(digital.supportId(plan,view),digital.supportId(sheets.plan(copy),view));
 assert.throws(()=>sheets.restore({...copy,version:prior.version}));
 copy.items[0][4].step='<bad>';assert.throws(()=>sheets.restore(copy));
});
