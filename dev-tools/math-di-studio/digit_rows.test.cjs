'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const lessons=require('./lessons.cjs'),math=require('./worksheet_math.js'),view=require('./worksheet_view.js');
const sheets=require('./worksheet_engine.js')(lessons,math),digital=require('./digital_sheet.js');
const review=require('./worksheet_return.js')(sheets,view,digital);
const file=plan=>digital.file(plan,view,{css:'',player:'',hash:''});
const visuals=require('./teaching_visual.js'),teach=require('./worksheet_teaching.js')(math,view,digital,visuals);
const batch=require('./worksheet_batch.js')(sheets,math);
const desk=require('./problem_desk.js');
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
const D=require('./digit_rows.js'),sample=()=>require('./digit_sample.cjs')(sheets);
const from=(lines,changes={})=>({...sheets.base('bridge'),source:'own',lines,example:'',digitMode:'all',...changes});
const fact=(text,options)=>{
 const c=sheets.ownFact(text,'Test');
 return {...c,digits:D.layout(c,options)};
};
test('A public chart discloses only given quantities, even when a sum or start crosses a place',()=>{
 const a=fact('311 + 250'),b=fact('701 + 310');
 assert.equal(a.digits.count,b.digits.count);assert.equal(a.digits.count,4);
 assert.deepEqual(a.digits.given,['311','250',null]);
 assert.equal(fact('? - 12 = 38').digits.count,fact('? - 93 = 46').digits.count);
 assert.deepEqual(fact('809-?=321').digits.given,['809',null,'321']);
 const free=fact('502-176',{mode:'copy'}),parts=D.info(free.digits).parts;
 assert.deepEqual(free.digits.given,[null,null,null]);
 assert.equal(parts.length,12);assert.equal(parts[2],'Regrouping marks, ones');assert.equal(parts[11],'Result, ones');
 const plan=sheets.plan(from('502-176')),page=file(plan);
 assert.equal((page.match(/data-digit="/g)||[]).length,6);
 assert.doesNotMatch(page,/502 − 176 = 326|326 \+ 176|digit-solution|Show solution|data-correct/);
 assert.doesNotMatch(D.chart(free.digits,0,'student'),/502|176|326|value="/);
 assert.throws(()=>fact('999+1',{width:3}),/more columns/);
 assert.throws(()=>fact('502-176',{width:2}),/more columns/);
 assert.throws(()=>fact('7+6',{mode:'carry'}));
 assert.throws(()=>fact('7×6'));
});
test('Regrouping keeps the new value of each place, even through internal zeroes',()=>{
 const solve=t=>D.completed(fact(t));
 assert.deepEqual(solve('502-176').marks,['4','9','12']);
 assert.deepEqual(solve('1000-1').marks,['0','9','9','10']);
 assert.deepEqual(solve('408+596').marks,['1','1','1','']);
 assert.deepEqual(solve('720-65').marks,['6','11','10']);
 assert.deepEqual(solve('701-679').marks,['6','9','11']);
 assert.deepEqual(solve('998-998').marks,['','','']);
 assert.deepEqual(solve('0+0').given.map(v=>v.trim()),['0','0','0']);
 const steps=D.stages(fact('502-176'));
 assert.equal(steps.length,4);
 assert.match(steps[1].words,/hundred for ten tens.*ten for ten ones.*12 − 6 = 6/);
 assert.equal(steps[1].spec.given[2].trim(),'6');assert.equal(steps[2].spec.given[2].trim(),'26');
 assert.equal(steps[3].spec.given[2],'326');assert.equal(steps[0].spec.marks,undefined);
});
test('Every blank position uses a reversible equation and restores the original chart',()=>{
 for(const [expr,move,result] of [
  ['? - 13 = 17',['17','13','+'],['30','13','17']],
  ['205 - ? = 87',['205','87','−'],['205','118','87']],
  ['? + 119 = 701',['701','119','−'],['582','119','701']],
  ['98 + ? = 108',['108','98','−'],['98','10','108']]
 ]){
  const c=fact(expr),slides=D.stages(c);
  assert.deepEqual(slides[0].spec.given,c.digits.given);
  assert.deepEqual(slides[1].spec.given,[...move.slice(0,2),null]);
  assert.equal(slides[1].spec.op,move[2]);assert.equal(slides[1].inverse,true);
  assert.deepEqual(slides.at(-1).spec.given,result);
  assert.match(slides.at(-1).words,/original equation/);
 }
});
test('Column arithmetic and chart orientation cover two-, three- and four-place skills at both levels',()=>{
 let count=0,large=0;
 for(const id of D.skills)for(const level of [0,1]){
  for(const pair of math.pool(id,level)){
   const c=math.make(id,pair,1);
   assert.ok(sheets.digitMatch(c),id+' · '+pair);
   const done=D.completed(c);
   const wide=math.wide.ids.includes(id);
   assert.equal(done.count,wide?3+level:2);
   if(wide)large++;
   const [a,b,n]=done.given.map(Number);
   assert.equal(done.op==='+'?a+b:a-b,n);
   assert.equal(done.given[D.equation(c).values.indexOf(null)].trim(),String(c.n));
   count++;
  }
  const raw=sheets.lessons.build({...sheets.lessons.defaults(id,level),mat:'digits',copies:2});
  assert.equal(sheets.lessons.settings(raw).mat,'digits');
  for(const plan of sheets.versions(raw)){
   assert.ok(plan.cards.some(c=>c.digits));
   assert.ok(plan.cards.every(c=>c.step==='together'?c.digits:!c.digits));
   assert.ok(plan.model.digits);
   assert.match(file(plan),/digit-board/);
  }
 }
 assert.ok(count-large>2000);assert.equal(large,5120);
});
test('Explicit mats, automatic placement, set versions and mixed teacher items agree',()=>{
 const plan=sheets.plan(from('450 + 6\n4 * 7\n8 / 2\n?-7=4\n6-?=2'));
 assert.deepEqual(plan.cards.map(c=>!!c.digits),[true,false,false,true,true]);
 const old=from('502-176',{version:'alloflow-math-worksheet/21'});
 assert.throws(()=>sheets.plan(old));
 delete old.digitMode;assert.ok(!sheets.plan(old).cards[0].digits);
 const raw=sheets.editable(sheets.generate({...sheets.base('bridge'),digitMode:'first',jumpMode:'first',blockMode:'all',copies:3}));
 raw.items[0][4].mat='none';
 for(const r of sheets.versions(raw)){
  assert.ok(!r.cards[0].digits&&r.cards[1].digits&&r.cards[2].jumps);
  assert.ok(!r.cards[1].jumps&&!r.cards[1].blocks);
 }
 const start=sheets.editable(from('64 - 12\n4010 - 387\n7 * 8',{digitMode:'off'}));
 Object.assign(start.items[0][4],{mat:'digits',digits:{mode:'copy',width:2}});
 const result=batch.build(start,[0,1,2],{action:'share',source:0});
 assert.ok(result.setup);
 assert.equal(result.setup.items[1][4].digits.width,0);assert.equal(result.setup.items[2][4].mat,'auto');
 assert.deepEqual(sheets.plan(result.setup).cards[1].digits.given,[null,null,null]);
 const editor=desk(sheets,start);
 assert.deepEqual(editor.similar(editor.start,0).meta.digits,{mode:'copy',width:0});
 assert.equal(start.items[0][4].digits.width,2);
});
test('A return carries marks and the student result separately, and guided practice starts blank',()=>{
 const plan=sheets.plan(sample()),data=packet(plan);
 const row=data.rows[0];
 row.mat=['3','9','13','2','4','5'];row.tools=['mat'];row.answer='241';
 const result=review.read(html(data),[plan]);
 assert.equal(result.rows[0].answer,'241');assert.equal(result.rows[0].usedMat,true);
 assert.deepEqual(result.rows[0].mat,row.mat);
 for(const [id,value] of [[0,'100'],[0,0],[1,'−1'],[2,'<b>'],[4,'12'],[5,' ']]){
  const copy=structuredClone(data);copy.rows[0].mat[id]=value;
  assert.throws(()=>review.read(html(copy),[plan]));
 }
 const changed=sample();changed.items[0][4].digits.mode='copy';
 assert.throws(()=>review.read(html(data),[sheets.plan(changed)]),/does not match/);
 const retry=sheets.plan(review.createPractice(plan,[0,1],'request'));
 assert.deepEqual(retry.cards[1].digits.given,[null,null,null]);
 assert.ok(!file(retry).includes('value="241"'));
 assert.ok(sheets.plan(review.createPractice(plan,[0,1],'alone')).cards.every(c=>!c.digits));
 const block=sheets.editable(from('51-19',{digitMode:'off'}));
 Object.assign(block.items[0][4],{mat:'blocks',blockStart:51});
 const switchTo=sheets.plan(review.createPractice(sheets.plan(block),[0],'guided',[],'keep','keep','keep','digits'));
 assert.ok(switchTo.cards[0].digits&&!switchTo.cards[0].blocks);
});
test('A live class receives a single visible step and the response signal clears it',()=>{
 const plan=sheets.plan(from('502-176')),state=teach.begin(plan),c=plan.cards[0];
 const render=()=>teach.frame(state,plan),move=kind=>teach.event(state,plan,kind);
 assert.ok(!render().art&&!render().proof&&!render().answer);
 const i=teach.moves(c).findIndex(m=>m.kind==='column');
 assert.ok(i>0);for(let j=0;j<i;j++)move('more');
 assert.equal(render().tag,'Ones');assert.ok(!render().proof);
 assert.match(render().art,/Tens 9, Ones 12/);assert.match(render().art,/Result Hundreds blank, Tens blank, Ones 6/);
 assert.doesNotMatch(JSON.stringify(render()),/326|Show solution|<input|data-save/);
 move('signal');assert.equal(render().respond,true);assert.ok(!render().art&&!render().guide);
 move('model');assert.equal(render().proof,'502 − 176 = 326');
 move('retry');assert.ok(!render().proof&&!render().art&&!render().answer);
});
