'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const lessons=require('./lessons.cjs'),math=require('./worksheet_math.js'),view=require('./worksheet_view.js');
const sheets=require('./worksheet_engine.js')(lessons,math),digital=require('./digital_sheet.js');
const review=require('./worksheet_return.js')(sheets,view,digital);
const file=plan=>digital.file(plan,view,{css:'',player:'',hash:''});
const visuals=require('./teaching_visual.js'),teach=require('./worksheet_teaching.js')(math,view,digital,visuals);
const batch=require('./worksheet_batch.js')(sheets,math);
const desk=require('./problem_desk.js');
const A=sheets.choices;
const restore=sheets.restore;
function example(){
 const raw=sheets.editable(sheets.generate({...sheets.base('regroupSubtract'),count:5,support:'plain',format:'math'}));
 const m={...raw.items[0][4],choiceCount:3,picks:[35,null,24]};
 raw.items[0]=[42,17,0,true,m];
 return restore(raw);
}
const packet=plan=>({
 format:'math-work/1',code:plan.code,support:digital.supportId(plan,view),version:1,name:'',date:'',example:[],
 rows:plan.cards.map((c,i)=>{
  const info=digital.matInfo(c,digital.aids(plan,i,view).tool);
  const mat=info.jumps||info.strips?['']:info.blocks?['','']:info.parts?info.parts.map(()=>''):
   Array(info.count).fill(info.counters?0:false);
  return {answer:'',steps:'',mat,help:false,tools:[],parts:(c.prompts||[]).map(()=>'')};
 })
});
const html=data=>'<template id="math-work">'+JSON.stringify(data)+'</template>';
test('All built-in questions, automatic and suggested alternatives preserve the key and have distinct labels',()=>{
 let checked=0;
 for(const {id} of math.allSkills(lessons))for(const level of [0,1]){
  for(const pair of math.pool(id,level))for(const size of [2,3,4]){
   const c=math.make(id,pair,3);
   const automatic=A.automatic(c,size),suggestion=A.suggested(c,size,automatic.indexOf(null));
   assert.equal(automatic.length,c.rank?Math.min(size,3):size);
   assert.equal(suggestion.length,automatic.length);
   for(const set of [automatic,suggestion]){
    const q=A.apply(c,set,set.length);
    assert.equal(q.options[q.correct[0]],A.text(c,c.n));
    assert.equal(new Set(q.options).size,set.length);
    assert.equal(q.correct.length,1);
    for(const [i,n] of set.entries()){
     const value=n??c.n;
     assert.equal(A.parse(c,q.options[i]),value);
     const prompt=A.question(c,value);assert.ok(prompt.length>20&&prompt.length<=140);
     assert.doesNotMatch(prompt,/NaN|undefined|score|wrong|incorrect/);
    }
    checked++;
   }
  }
 }
 assert.equal(checked,113634);
});
test('Position changes never change the option set. An edited alternative survives resizing and a changed equation',()=>{
 const c=math.make('regroupSubtract',[42,17]),picks=[35,null,24,9876];
 assert.deepEqual(A.suggested(c,3,1),[35,null,24]);
 assert.match(A.question(c,35),/tens are still bundled/);
 assert.match(A.question(math.make('bridge',[7,6]),10),/Make ten/);
 for(const i of [0,1,2,3]){
  const moved=A.move(picks,i),applied=A.apply(c,moved,4);
  assert.deepEqual(applied.correct,[i]);
  assert.deepEqual(applied.options.slice().sort(),['24','25','35','9876']);
  for(const size of [2,3,4]){
   const resized=A.resize(c,moved,size);
   assert.equal(resized.length,size);assert.ok(resized.includes(null));
   assert.doesNotThrow(()=>A.validate(c,resized,size));
   assert.ok(A.resize(c,resized,4).length===4);
  }
 }
 assert.deepEqual(picks,[35,null,24,9876]);
 assert.deepEqual(A.apply(math.make('regroupSubtract',[43,17]),picks,4).options,['35','26','24','9876']);
 assert.throws(()=>A.apply(math.make('regroupSubtract',[41,17]),picks,4),/calculated answer/);
 const rank=math.make('compareHalf',[3,4]),pct=math.make('tenths',[4,10]);
 assert.equal(A.parse(pct,'040%'),40);
 assert.deepEqual(A.apply(pct,[4,60,null],3).options,['4%','60%','40%']);
 assert.deepEqual(A.apply(rank,['<',null,'='],3).options,['<','>','=']);
 assert.throws(()=>A.apply(rank,['<',null,'=','>'],4));
 assert.throws(()=>A.apply(pct,[4,null,104],3));
});
test('Setups reject copied keys, duplicate alternatives, broken holds and formats that cannot represent custom choices',()=>{
 const raw=example(),bad=structuredClone(raw);bad.items[0][3]=false;
 assert.throws(()=>restore(bad),/fixed/);
 const old={...raw,version:'alloflow-math-worksheet/20'};
 assert.throws(()=>restore(old));
 delete old.items[0][4].picks;
 assert.equal(sheets.plan(old).code,sheets.plan({...old,version:raw.version}).code);
 for(const picks of [[1,2,3],[null,null,3],[2,null,2],[null,2],[null,0,-1],[5,null,10000],
  [3,null,25],[null,3,4.2],[null,'2',4],[false,2,null],['<img>',null,3],{},null]){
  const s=example();s.items[0][4].picks=picks;assert.throws(()=>restore(s));
 }
 const s=example();delete s.items[0][4].choiceCount;assert.throws(()=>restore(s));
 s.items[0]=[0,0,0,true,{id:'written',tip:'',mat:'none',question:'Test',answer:'3',reason:'',picks:[null,5]}];
 assert.throws(()=>restore(s));
});
test('Changes, extra versions and follow-ups distinguish these exact numbers from a new question',()=>{
 const initial=example(),raw={...initial,copies:6};
 const plans=sheets.versions(raw),p=plans[0],opts=['35','25','24'];
 assert.equal(new Set(plans.map(v=>v.code)).size,6);
 for(const plan of plans){
  assert.deepEqual(plan.cards[0].options,opts);
  assert.deepEqual(plan.cards[0].correct,[1]);
  assert.equal(plan.cards[0].n,25);assert.equal(plan.cards[0].math,'42 − 17 = □');
 }
 assert.deepEqual(sheets.plan(sheets.edit(raw,'move',0,2)).cards[2].options,opts);
 assert.deepEqual(sheets.plan(sheets.edit(raw,'duplicate',0)).cards[1].options,opts);
 assert.deepEqual(sheets.plan(sheets.generate(raw,'fresh')).cards[0].options,opts);
 const tool=desk(sheets,raw);assert.equal(tool.similar(tool.start,0).meta.picks,undefined);
 const group=opts=>batch.build(raw,[0],opts);
 assert.match(group({action:'release'}).skipped[0].why,/choices/);
 assert.match(group({action:'adjust',choices:2}).skipped[0].why,/choices/);
 assert.equal(group({action:'parallel'}).setup.items.at(-1)[4].picks,undefined);
 const hide=group({action:'adjust',help:'hide'}).setup;
 assert.ok(sheets.plan(hide).cards[0].hideHelp);
 assert.deepEqual(sheets.plan(hide).cards[0].options,opts);
 for(const mode of ['alone','guided','request','coach']){
  const again=sheets.plan(review.createPractice(p,[0],mode));
  assert.deepEqual(again.cards[0].options,opts);assert.ok(again.s.items[0][3]);
  if(mode==='coach')assert.ok(!again.cards[1].options);
  const redo=sheets.plan(review.createPractice(p,[0],mode,[],'0'));
  assert.ok(!redo.cards[0].options&&!redo.s.items[0][4].picks);
 }
 const fresh=sheets.plan(review.createPractice(p,[0],'fresh'));
 assert.notEqual(fresh.cards[0].math,p.cards[0].math);
 assert.ok(!fresh.s.items[0][4].picks&&!fresh.cards[0].customChoices);assert.equal(fresh.cards[0].options.length,3);
});
test('Teacher equations compute a missing operand, retain the written story and reject duplicate options after an edit',()=>{
 const raw=example();
 raw.items[0]=[0,0,0,true,{id:'own',mat:'none',tip:'',line:'18 ÷ ? = 6 | Pack 18 tiles in bags of 6. How many bags?',unit:'bags',picks:[2,6,null],choiceCount:3}];
 const p=sheets.plan(raw),c=p.cards[0];
 assert.equal(c.n,3);assert.deepEqual(c.options,['2','6','3']);
 assert.match(c.q,/bags/);assert.match(view.keyAnswer(c),/C.*3.*bags/);
 assert.deepEqual(sheets.restore(p.s),p.s);
 raw.items[0][4].line='12 ÷ ? = 6';assert.throws(()=>restore(raw),/calculated answer/);
 raw.items[0][4].line='24 ÷ ? = 6';assert.deepEqual(sheets.plan(raw).cards[0].options,['2','6','4']);
});
test('Only displayed choices go to class and the student. Review uses the matching order and the teacher’s question',()=>{
 const raw=example(),plan=sheets.plan(raw),c=plan.cards[0];
 const htmlPage=file(plan),paper=view.pages(plan,false),prompt=A.question(c,35);
 assert.ok(view.pages(plan,true).includes(prompt));
 assert.ok(!paper.includes(prompt)&&!htmlPage.includes(prompt));
 assert.doesNotMatch(htmlPage,/42 − 17 = 25|"picks"|choiceIndex|customChoices|answer-position/);
 const session=teach.begin(plan),projection=teach.frame(session,plan);
 assert.deepEqual(projection.options,c.options);assert.ok(!projection.answer&&!projection.proof&&!projection.correct);
 assert.ok(!JSON.stringify(projection).includes(prompt));
 const data=packet(plan);data.rows[0].answer='A';
 const result=review.read(html(data),[plan]);
 assert.equal(result.rows[0].choiceIndex,0);
 assert.equal(result.rows[0].answer,'A · 35');
 assert.equal(result.rows[0].score,undefined);
 assert.equal(result.rows[1].choiceIndex,undefined);
 raw.items[0][4].picks=[24,null,35];
 const other=sheets.plan(raw);assert.notEqual(plan.code,other.code);
 assert.throws(()=>review.read(html(data),[other]));
 assert.equal(review.read(html(data),[plan]).rows[0].choiceIndex,0);
});
