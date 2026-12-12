'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const lessons=require('./lessons.cjs'),math=require('./worksheet_math.js'),view=require('./worksheet_view.js');
const sheets=require('./worksheet_engine.js')(lessons,math),digital=require('./digital_sheet.js');
const review=require('./worksheet_return.js')(sheets,view,digital);
const file=plan=>digital.file(plan,view,{css:'',player:'',hash:''});
const visuals=require('./teaching_visual.js'),teach=require('./worksheet_teaching.js')(math,view,digital,visuals);
const pairs=require('./comparison_lesson.js')(sheets,math);
const mat=require('./paired_rows.js'),book=require('./step_observations.js');
const sample=()=>sheets.plan(pairs.build({...pairs.defaults('doubles'),model:[5,5]}));
const names=['doubles','nearDoubles'];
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
test('All doubles and near doubles include zero, both orders, exact wording, units, pairs and first decisions',()=>{
 let rows=0;
 for(const id of names)for(const level of [0,1]){
  const near=id==='nearDoubles',list=math.pool(id,level);
  assert.equal(list.length,near?level?20:14:level?11:7);
  assert.ok(list.some(t=>t[0]===0));
  for(const [a,b] of list){
   assert.equal(Math.abs(a-b),Number(near));
   assert.ok(list.some(([x,y])=>x===b&&y===a));
   for(const style of [0,1,2,3]){
    const c=math.make(id,[a,b],style);
    assert.equal(c.n,a+b);assert.equal(c.proof,a+' + '+b+' = '+(a+b));
    assert.ok(c.q.length<=86&&c.method.length<=100);assert.doesNotMatch(c.q,/\b1 (shells|dots|blue tiles|green tiles)\b/);
    assert.equal(c.unit,style?['','shell','dot','tile'][style]+(c.n===1?'':'s'):'');
    const small=Math.min(a,b);
    assert.deepEqual(math.prompts(c).map(p=>p.answer),[String(small),String(near?2*small:0)]);
    assert.equal(sheets.decisions.make(c)[0].answer,a===b?'None':'One');
    if(near)assert.ok(sheets.examples.shown(c).has(small+'+'+small));
    assert.ok(view.visual(c).includes(mat.describe(mat.aligned(a,b))));
    rows++;
   }
  }
 }
 assert.equal(rows,208);
});
test('Pairs use the exact spaces chosen, including gaps, the join between fives and empty rows',()=>{
 for(let i=0;i<20;i++){
  const y=mat.row(i),x=mat.col(i);
  assert.equal(mat.index(y,x),i);
  assert.equal(mat.move(i,'ArrowUp'),mat.index(0,x));assert.equal(mat.move(i,'ArrowDown'),mat.index(1,x));
  assert.equal(mat.move(i,'ArrowRight'),mat.index(y,Math.min(9,x+1)));
  assert.equal(mat.move(i,'ArrowLeft'),mat.index(y,Math.max(0,x-1)));
  assert.equal(mat.move(i,'Tab'),null);
 }
 for(let a=0;a<=10;a++)for(let b=0;b<=10;b++){
  const positions=mat.aligned(a,b),pairs=Math.min(a,b),loose=Math.abs(a-b);
  assert.deepEqual(mat.counts(positions),{top:a,bottom:b,pairs,loose});
  assert.equal((mat.graphic(positions).match(/stroke-dasharray/g)||[]).length,loose);
  assert.equal((mat.graphic(positions).match(/rx="13"/g)||[]).length,pairs);
  assert.doesNotMatch(mat.graphic(positions,0),/stroke-dasharray|rx="13"|without a partner/);
 }
 const data=mat.aligned(5,5);
 data[6]=false;data[16]=true;
 assert.deepEqual(mat.counts(data),{top:5,bottom:5,pairs:4,loose:2});
 assert.equal(mat.describe(data),'Top row 5. Bottom row 5. 4 pairs. 2 without a partner.');
});
test('A turned-around question counts as the same fact in full ranges, versions and fresh practice',()=>{
 for(const skill of names)for(const support of ['guide','plain'])for(const level of [0,1]){
  const count=(level?skill==='nearDoubles'?10:11:7)-Number(support!=='plain');
  for(const seed of [1,9,23]){
   const setup=sheets.generate({...sheets.base(skill),support,count,level,seed,copies:6});
   const versions=sheets.versions(setup);
   assert.equal(new Set(versions.map(p=>p.code)).size,6);
   for(const p of versions){
    assert.equal(p.repeated,0);assert.equal(new Set(p.cards.map(c=>c.n)).size,count);
    if(p.model)for(const c of p.cards)assert.ok(!sheets.examples.conflict(c,p.model));
   }
  }
  const raw=sheets.generate({...sheets.base(skill),support,level,count:3});
  const p=sheets.plan(raw);
  for(const mode of ['fresh','coach']){
   const next=sheets.plan(review.createPractice(p,[0,1,2],mode)).cards.slice(-3);
   for(const c of next)assert.ok(!p.cards.some(t=>t.n===c.n)&&(!p.model||c.n!==p.model.n));
  }
  const dense=sheets.plan(sheets.generate({...sheets.base(skill),support,level,count:24}));
  assert.equal(dense.repeated,24-count);
 }
});
test('New paths reject invented older setups, invalid pairs and an answer that a model already supplied',()=>{
 const raw=sample().s;
 const older=setup=>({...setup,version:'alloflow-math-worksheet/18'});
 assert.throws(()=>sheets.restore(older(raw)));
 const before=sheets.editable(sheets.generate({...sheets.base('line'),support:'plain'}));
 assert.deepEqual(sheets.restore(older(before)),before);
 for(const id of names){
  const copy=structuredClone(before);
  copy.items[0][4].demo={id,pair:id==='doubles'?[6,6]:[6,7],picture:true,style:0,level:1};
  assert.throws(()=>sheets.restore(older(copy)));
  assert.ok(sheets.restore(copy));
 }
 const withModel=sheets.lessons.build({...sheets.lessons.defaults('nearDoubles'),modelPair:[5,6],reviewCount:2,reviewLevel:1});
 assert.ok(sheets.plan(withModel).cards.every(c=>!['5+5','5+6'].includes(sheets.lessons.family(c))));
 const index=withModel.items.findIndex(t=>t[4].id==='doubles');
 for(const [i,pair] of [[index,[5,5]],[0,[6,5]],[0,[5,7]],[index,[3,4]]]){
  const bad=structuredClone(withModel);bad.items[i].splice(0,2,...pair);assert.throws(()=>sheets.restore(bad));
 }
 const reversed=sheets.editable(sheets.generate({...sheets.base('nearDoubles'),support:'plain'}));
 reversed.starter='6 + 5';reversed.support='model';reversed.items[0].splice(0,2,5,6);
 assert.throws(()=>sheets.restore(reversed));
});
test('Comparing examples keeps the independent solution off the page and reveals the change only at the selected stage',()=>{
 const plan=sample(),[first,second]=plan.cards;
 assert.equal(second.demo.comparison.first,'5 + 5 = □');assert.equal(second.demo.comparison.second,'5 + 6 = □');
 assert.match(second.demo.comparison.ask,/extra one/);
 assert.equal(first.math,'6 + 6 = □');assert.equal(second.math,'6 + 7 = □');
 const session=teach.begin(plan);
 teach.jump(session,2);
 const c=second.demo,moves=teach.moves(c);
 for(const [j,move] of moves.entries()){
  session.part=j;
  const stage=teach.frame(session,plan);
  if(move.kind==='plain'||move.kind==='compare')assert.ok(!stage.art);
  if(move.kind==='compare')assert.deepEqual(stage.options,['5 + 5 = □','5 + 6 = □']);
  if(move.kind==='solution'){
   assert.equal(stage.proof,c.proof);assert.match(stage.art,/stroke-dasharray/);
  }else assert.ok(!stage.proof);
  if(move.kind==='shown'&&move.number===1)assert.match(stage.art,/5 pairs/);
  if(move.kind==='prompt'&&move.number===1)assert.doesNotMatch(stage.art,/5 pairs/);
 }
 const sheet=file(plan),paper=view.pages(plan,false),key=view.pages(plan,true);
 for(const c of plan.cards){
  assert.ok(key.includes(c.proof));
  assert.ok(!paper.includes(c.proof));assert.ok(!sheet.includes(c.proof));
 }
 assert.equal((sheet.match(/class="pair-board"/g)||[]).length,2);
 assert.equal((paper.match(/class="paired-picture ws-mat"/g)||[]).length,2);
 assert.equal((sheet.match(/class="place-slide"/g)||[]).length,6);
 const records=book.create(plan,sheets.decisions,view,digital);
 assert.deepEqual(records.items.slice(0,2).map(item=>item.fields[0].target),['None','One']);
 assert.ok(records.items.at(-1).fields[0].interview);
});
test('The review reader preserves misalignment, rejects invalid positions and offers questions without assigning a score',()=>{
 const plan=sample(),data=packet(plan),[a,b]=plan.cards;
 const read=()=>review.read(html(data),[plan]).rows;
 data.rows[0].mat=mat.aligned(6,6);data.rows[1].mat=mat.aligned(6,7);
 assert.match(review.pairQuestion(a,read()[0]),/without counting by ones/);
 assert.match(review.pairQuestion(b,read()[1]),/Cover/);
 data.rows[1].mat=mat.aligned(7,6);
 assert.match(review.pairQuestion(b,read()[1]),/changed places/);
 data.rows[0].mat[0]=false;data.rows[0].mat[14]=true;
 assert.match(review.pairQuestion(a,read()[0]),/slide/);assert.deepEqual(read()[0].mat,data.rows[0].mat);
 data.rows[0].mat[19]=true;
 assert.match(review.pairQuestion(a,read()[0]),/each number/);
 for(const invalid of [Array(19).fill(true),Array(21).fill(false),Array(20).fill(1),[...Array(19).fill(true),'false']]){
  data.rows[0].mat=invalid;assert.throws(read);
 }
});
