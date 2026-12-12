'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const lessons=require('./lessons.cjs'),math=require('./worksheet_math.js');
const sheets=require('./worksheet_engine.js')(lessons,math);
const view=require('./worksheet_view.js'),digital=require('./digital_sheet.js');
const index=require('./worksheet_index.js'),rows=plan=>index.rows(plan,view,digital);
const list=rows(sheets.plan(require('./digit_sample.cjs')(sheets)));
const found=query=>index.find(list,query).map(r=>r.number);
test('Go to accepts classroom symbols, short equations, problem numbers and search words',()=>{
 for(const entry of ['403 - 158','403 − 158 = □','403-158= ?','403 – 158 = _','problem 1','#1'])assert.deepEqual(found(entry),[1]);
 assert.equal(index.fold('6 × 7 = □'),index.fold('6x7=?'));
 assert.equal(index.fold('6 * 7'),index.fold('6×7'));
 assert.equal(index.fold('12÷3'),index.fold('12 / 3'));
 assert.deepEqual(found('tICkets'),[5]);assert.deepEqual(found('grid'),[3,4,5]);
 assert.deepEqual(found('school SOLD'),[5]);assert.deepEqual(found('Togethér'),[1,2]);
 assert.deepEqual(found('page 2'),[3,4,5]);assert.deepEqual(found('245'),[]);
 assert.deepEqual(found(''),[1,2,3,4,5]);assert.deepEqual(found('#9'),[]);
});
test('Worked examples, two-part responses and key pages use the measured print ranges',()=>{
 const p=sheets.plan(require('./digit_sample.cjs')(sheets));
 p.pages=[{start:0,cards:[],model:p.model},{start:0,cards:p.cards.slice(0,2)},
  {start:2,cards:[],demoPage:true},{start:2,cards:[p.cards[2]],splitStep:'steps'},
  {start:2,cards:[p.cards[2]],splitStep:'answer'},{start:3,cards:p.cards.slice(3)}];
 assert.deepEqual(index.pages(p).map(r=>r.range),['Worked example','Problems 1–2','Example before 3','Problem 3 · Steps','Problem 3 · Answer','Problems 4–5']);
 const questions=rows(p);
 assert.equal(questions[2].where,'Pages 4–5');assert.deepEqual(questions[0].on,[2]);
 for(const n of [4,5])assert.equal(index.find(questions,'page '+n)[0].number,3);
 assert.deepEqual(index.pages(null),[]);assert.deepEqual(rows(null),[]);
});
test('A teacher search uses the current questions without accessing a key or a saved response',()=>{
 const p=sheets.plan(require('./writing_sample.cjs')(sheets));
 const c=p.cards.at(-1);
 assert.ok(c.written);
 c.method='private reasoning';c.n='hidden answer';c.proof='private proof';c.tip='private tip';
 const serialized=JSON.stringify(rows(p));
 assert.doesNotMatch(serialized,/private reasoning|hidden answer|private proof|private tip/);
 assert.equal(index.find(rows(p),'Kai')[0].number,p.s.count);
 assert.ok(!index.find(rows(p),'private').length);
});
test('Navigation follows all worksheet topics and versions without modifying a plan',()=>{
 let n=0;
 for(const {id} of math.allSkills(lessons)){
  const plans=sheets.versions(sheets.generate({...sheets.base(id),copies:3,count:8,support:'tools',choiceCount:3}));
  for(const p of plans){
   const before=JSON.stringify(p),q=rows(p);assert.equal(q.length,8);
   for(const [i,r] of q.entries()){
    assert.equal(index.find(q,'#'+(i+1))[0].title,p.cards[i].q);
    assert.equal(r.on.length,1);assert.equal(p.pages[r.on[0]-1].cards.includes(p.cards[i]),true);
    n++;
   }
   assert.equal(JSON.stringify(p),before);
  }
 }
 assert.equal(n,math.allSkills(lessons).length*24);
});
