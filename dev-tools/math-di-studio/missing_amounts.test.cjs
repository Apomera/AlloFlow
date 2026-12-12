'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const lessons=require('./lessons.cjs'),math=require('./worksheet_math.js'),view=require('./worksheet_view.js');
const sheets=require('./worksheet_engine.js')(lessons,math),digital=require('./digital_sheet.js');
const review=require('./worksheet_return.js')(sheets,view,digital);
const file=plan=>digital.file(plan,view,{css:'',player:'',hash:''});
const visuals=require('./teaching_visual.js'),teach=require('./worksheet_teaching.js')(math,view,digital,visuals);
const pairs=require('./comparison_lesson.js')(sheets,math);
const book=require('./step_observations.js'),tasks=math.missing;
const guide=require('./skill_guide.js')(sheets,math,math.allSkills(lessons),require('./contrast_notes.js'));
const sample=id=>sheets.plan(pairs.build({...pairs.defaults(id),level:0,format:tasks.division(id)?'tiles':'finish'}));
const family=sheets.lessons.family;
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
test('Every missing amount, its unit and the inverse check agree across both ranges and all four formats',()=>{
 let count=0;
 for(const [id,division,start] of [['startMinus',false,true],['missingTake',false,false],['startDivide',true,true],['missingGroups',true,false]]){
  const labels=division?['Total','Groups','In each']:['Start','Taken','Left'];
  assert.deepEqual(tasks.labels(id),labels);
  for(const level of [0,1]){
   const all=math.pool(id,level);
   assert.equal(all.length,division?(level?81:25):(level?377:44));
   const seen=new Set();
   for(const [a,b] of all){
    const total=start?(division?a*b:a+b):a,part=start?a:division?a/b:a-b,op=division?'÷':'−';
    assert.ok(Number.isInteger(part)&&part>=2&&b>=2);
    assert.ok(division?Math.max(b,part)<=(level?10:6):total<=(level?30:12));
    const eq=(start?'□':total)+' '+op+' '+(start?part:'□')+' = '+b;
    assert.ok(!seen.has(eq));seen.add(eq);count++;
    for(const style of [0,1,2,3]){
     const c=math.make(id,[a,b],style);
     assert.equal(c.math,eq);assert.equal(c.n,start?total:part);
     assert.equal(c.proof,eq.replace('□',String(c.n)));
     assert.equal(family(c),Math.min(part,b)+(division?'×':'+')+Math.max(part,b));
     assert.ok(c.q.length<=90&&c.method.length<=90);
     assert.deepEqual(c.q.match(/\d+/g).map(Number),[a,b]);
     assert.equal(c.unit,!style?'':(!division?['shells','birds','tiles']:start?['cards','beads','tiles']:['players','bags','trays'])[style-1]);
     assert.deepEqual(math.prompts(c).map(step=>step.answer),[String(a),String(b)]);
     assert.equal(sheets.decisions.make(c)[0].answer,division?(start?'The total':'Number of groups'):start?'The start':'Amount taken');
    }
   }
  }
 }
 assert.equal(count,1054);
});
test('The finder and equation editor preserve which side of the operation holds the blank',()=>{
 for(const [text,id,pair,n] of [['? - 5 = 7','startMinus',[5,7],12],['12 - ? = 7','missingTake',[12,7],5],
  ['? / 3 = 4','startDivide',[3,4],12],['12 / ? = 4','missingGroups',[12,4],3]]){
  const row=guide.search(text).rows[0];assert.equal(row.id,id);assert.deepEqual(row.pair,pair);
  const target=guide.lesson(row).model;
  assert.equal(target.n,n);
  const own=sheets.plan({...sheets.base(id),source:'own',lines:text,example:''}).cards[0];
  assert.equal(own.proof,target.proof);assert.equal(own.math,target.math);
  assert.ok(sheets.examples.conflict(own,target));
  assert.match(digital.words(own.math),/missing number/);
 }
});
test('Diagram stages add only the known values until the solution and put the product or sum above the parts',()=>{
 for(const id of tasks.ids)for(const [a,b] of math.pool(id,1)){
  const c=math.make(id,[a,b]);
  for(const step of [0,1,2,3]){
   const art=tasks.diagram(c,step),visible=[...art.matchAll(/>(\d+)<\/text>/g)].map(x=>+x[1]);
   const expected=step===3?(tasks.initial(id)?[c.n,a,b]:[a,c.n,b]):[a,b].slice(0,step);
   assert.deepEqual(visible,expected);
   assert.equal((art.match(/blank/g)||[]).length,3-step);
   assert.equal(art.includes('#ffe6af'),step===3);
   assert.equal(art.includes('>'+ (tasks.division(id)?'×':'+')+'<'),step===3);
   assert.equal(art,visuals.draw(c,step));
   if(!step)assert.equal(art,tasks.diagram(math.make(id,math.pool(id,0)[0])));
  }
 }
});
test('Six versions avoid inverse repeats when there is space and keep worked families out of fresh practice',()=>{
 let versions=0;
 for(const id of tasks.ids)for(const level of [0,1])for(const seed of [1,16]){
  const raw=sheets.generate({...sheets.base(id),level,seed,copies:6,count:12,support:'guide'});
  const lesson=sheets.lessons.build({...sheets.lessons.defaults(id,level),copies:6,seed});
  for(const s of [raw,lesson]){
   const plans=sheets.versions(s);
   assert.equal(new Set(plans.map(p=>p.code)).size,6);
   for(const p of plans){
    versions++;assert.equal(new Set(p.cards.concat(p.model).map(family)).size,p.cards.length+1);
   }
   const p=plans[0];
   for(const mode of ['fresh','coach']){
    const follow=sheets.plan(review.createPractice(p,[0,1,2],mode)).cards.slice(-3);
    const facts=[p.model,...p.cards.slice(0,3),...follow];
    assert.equal(new Set(facts.map(family)).size,facts.length);
   }
  }
  if(tasks.initial(id)){
   const set=pairs.build({...pairs.defaults(id),seed,level,turn:8,copies:6,reverse:!!(seed%2)});
   for(const p of sheets.versions(set)){
    versions++;
    const a=p.cards[0],b=p.cards[1];
    assert.equal(a.proof,b.proof);assert.equal(a.demo.proof,b.demo.proof);
    assert.notEqual(a.math,b.math);assert.notEqual(a.demo.math,b.demo.math);
    assert.equal(new Set([a.demo,...p.cards.slice(1)].map(family)).size,p.cards.length);
   }
  }
 }
 assert.equal(versions,240);
});
test('The class display, worked examples and records agree on the two different first decisions',()=>{
 for(const id of ['startMinus','startDivide']){
  const plan=sample(id),first=plan.cards[0],second=plan.cards[1];
  const link=second.demo.comparison;
  assert.deepEqual([link.first,link.second],[first.demo.math,second.demo.math]);
  assert.ok(link.ask.includes(tasks.division(id)?'number of groups':'part taken'));
  const session=teach.begin(plan);
  for(const [i,{demo:c}] of [first,second].entries()){
   teach.jump(session,i*2);
   for(const [j,move] of teach.moves(c).entries()){
    session.part=j;
    const stage=teach.frame(session,plan);
    if(move.kind==='solution'){
     assert.equal(stage.proof,c.proof);assert.ok(stage.art.includes('#ffe6af'));
    }else{
     assert.ok(!stage.proof&&!stage.method&&!stage.art?.includes('#ffe6af'));
     if(move.kind==='plain'||move.kind==='compare')assert.ok(!stage.art);
     if(move.kind==='shown')assert.equal((stage.art.match(/blank/g)||[]).length,3-move.number);
    }
   }
  }
  const sheet=file(plan),paper=view.pages(plan,false),key=view.pages(plan,true);
  for(const c of plan.cards){
   assert.ok(key.includes(c.proof));assert.ok(!sheet.includes(c.proof)&&!paper.includes(c.proof));
  }
  assert.equal((sheet.match(/class="place-example amount-example"/g)||[]).length,2);
  assert.equal((sheet.match(/class="place-slide"/g)||[]).length,6);
  assert.equal((paper.match(/class="ws-mat ws-unknown"/g)||[]).length,2);
  const records=book.create(plan,sheets.decisions,view,digital);
  assert.deepEqual(records.items.slice(0,2).map(item=>item.fields[0].target),
   tasks.division(id)?['The total','Number of groups']:['The start','Amount taken']);
  assert.ok(plan.cards.slice(-2).every(c=>!c.prompts&&!c.demo&&!c.tip&&c.mat==='none'));
 }
});
test('Work mats are optional, keep the learner’s entries in order and reject a mismatched row',()=>{
 for(const id of ['startMinus','startDivide']){
  const plan=sample(id),data=packet(plan),read=()=>review.read(html(data),[plan]).rows;
  for(const i of [0,1]){
   const c=plan.cards[i];assert.equal(review.amountQuestion(c,read()[i]),'');
   data.rows[i].mat=['13','2',''];
   const result=read()[i];assert.deepEqual(result.mat,data.rows[i].mat);
   assert.deepEqual(result.info.parts,tasks.labels(id));
   assert.ok(result.blank&&result.usedMat);
   assert.match(review.amountQuestion(c,result),tasks.division(id)?/groups/:/parts/);
   for(const bad of [[1,2,3],['1','2'],['1','2','',''],['1','',false]]){
    data.rows[i].mat=bad;assert.throws(read);
   }
   data.rows[i].mat=['','',''];
  }
  data.rows[6].mat=['','',''];assert.throws(read);
 }
});
test('New inputs have a format boundary. Wrong factors, totals and inverse model disclosures cannot be restored',()=>{
 const earlier=raw=>({...raw,version:'alloflow-math-worksheet/19'});
 for(const id of tasks.ids){
  const raw=sample(id).s;
  assert.throws(()=>sheets.restore(earlier(raw)));
  const base=sheets.editable(sheets.generate({...sheets.base('line'),support:'plain'}));
  assert.deepEqual(sheets.restore(earlier(base)),base);
  const alt=structuredClone(base);
  alt.items[0][4].demo={id,pair:math.pool(id,1)[0],style:0,picture:true,level:1};
  assert.throws(()=>sheets.restore(earlier(alt)));assert.ok(sheets.restore(alt));
  for(const pair of [[0,1],[15,18],[9,0],[4.5,2]]){
   const bad=structuredClone(raw);
   bad.items[0].splice(0,2,...pair);assert.throws(()=>sheets.restore(bad));
  }
  const bad=structuredClone(raw);
  bad.items[0].splice(0,2,...bad.items[0][4].demo.pair);
  assert.throws(()=>sheets.restore(bad));
 }
});
