'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const lessons=require('./lessons.cjs'),math=require('./worksheet_math.js'),view=require('./worksheet_view.js');
const sheets=require('./worksheet_engine.js')(lessons,math),digital=require('./digital_sheet.js');
const review=require('./worksheet_return.js')(sheets,view,digital);
const file=plan=>digital.file(plan,view,{css:'',player:'',hash:''});
const setup=(extra={})=>sheets.generate({...sheets.base('share'),count:2,support:'plain',counterMode:'all',...extra});
const question=(count=3,stock=11)=>[0,0,0,true,{id:'written',question:'Make three groups. What is left?',answer:'PRIVATE',
 reason:'',mat:'counters',counterGroups:count,counterStock:stock,tip:''}];
test('Every supported fact uses only given groups and quantities, including open multiplication',()=>{
 for(const {id} of lessons){
  if(!['groups','share','factor','half','quarters','fraction'].includes(id)){
   assert(sheets.plan(setup({skill:id})).cards.every(c=>!c.counters));
   continue;
  }
  const s=sheets.editable(setup({skill:id,count:1}));
  for(const [a,b] of math.pool(id,1)){
   s.items[0][0]=a;s.items[0][1]=b;
   const p=sheets.plan(s),c=p.cards[0],{count,stock}=c.counters;
   assert.equal(count,({groups:a,share:b,factor:b,half:2,quarters:4,fraction:4})[id]);
   assert.equal(stock,id==='groups'?null:a);
   const each=stock===null?b:stock/count;
   assert(Number.isInteger(each)&&each>=1&&each<=20);
   assert.equal(c.n,id==='groups'?each*count:id==='fraction'?each*b:each);
   assert(view.counterKey(c).includes(count+' groups of '+each+'.'));
   if(id==='fraction')assert(view.counterKey(c).includes('Count '+b+' groups.'));
   const {tool}=digital.aids(p,0,view);
   assert.equal(tool,'counters');
   assert.equal(digital.matInfo(c,tool).stock,stock);
  }
 }
});
test('The starter fades after two guided problems. Automatic mats follow version changes and manual choices win',()=>{
 for(const id of sheets.counterSkills){
  const p=sheets.plan(review.counterStart(id));
  assert(p.model);
  assert.deepEqual(p.cards.map(c=>!!c.counters),[true,true,false,false]);
  assert.deepEqual(p.cards.map(c=>c.step),['together','together','turn','turn']);
  assert.equal((file(p).match(/class="counter-board"/g)||[]).length,2);
  assert.equal((view.pages(p).match(/class="ws-group-boxes"/g)||[]).length,2);
  assert(!file(p).includes(view.counterKey(p.cards[0])));
  for(const v of sheets.versions(setup({skill:id,copies:4,promptMode:'all',choiceCount:3,digital:{single:false,contrast:false,work:'off',aids:'fade'}}))){
   v.cards.forEach((c,i)=>{
    assert.equal(c.counters.stock,id==='groups'?null:c.a);
    assert.equal(digital.aids(v,i,view).tool,'counters');
    assert(c.options&&c.prompts);
   });
  }
 }
 assert.equal(review.counterStart('bridge').skill,'share');
 const s=sheets.editable(setup({count:5,skill:'bridge',review:'share',counterMode:'first'}));
 s.items[1][4].mat='none';
 assert.deepEqual(sheets.plan(s).cards.map(c=>!!c.counters),[false,false,false,false,true]);
 s.items[4][4].mat='skill';
 assert(!sheets.plan(s).cards.some(c=>c.counters));
 s.items[4][4].mat='counters';s.counterMode='off';
 assert(sheets.plan(s).cards[4].counters);
 s.items[0][4].mat='counters';assert.throws(()=>sheets.restore(s));
});
test('Custom equations and written questions have explicit groups, an optional bank, and no inferred private key',()=>{
 const s=sheets.edit(setup(),'replace',0,question());
 const p=sheets.plan(s),c=p.cards[0];
 assert.deepEqual(c.counters,{count:3,stock:11});assert.equal(view.counterKey(c),'');
 assert(!file(p).includes('PRIVATE'));assert(!view.pages(p).includes('PRIVATE'));assert(view.pages(p,true).includes('PRIVATE'));
 for(const [n,b] of [[0,1],[2,0],[11,20],[3,61],[3,-1],[3,1.5],['2',1],[2,null],[2,NaN],[2.5,4]]){
  assert.throws(()=>sheets.edit(s,'replace',0,question(n,b)));
 }
 const eq=[0,0,0,true,{id:'own',mat:'counters',tip:'',line:'3 × 4 = □',unit:'',counterGroups:3}];
 const free=sheets.plan(sheets.edit(s,'replace',0,eq));
 assert.deepEqual(free.cards[0].counters,{count:3,stock:null});
 assert(file(free).includes('data-stock=""'));assert(!view.counterKey(free.cards[0]));
 const swapped=sheets.edit(s,'move',0,1);assert.deepEqual(sheets.plan(swapped).cards[1].counters,c.counters);
 s.items[0][4].counterStock=10;assert.notEqual(sheets.plan(s).code,p.code);
 s.items[0][4].mat='none';assert.throws(()=>sheets.restore(s));
});
test('Student returns allow partial and uneven work, and reject inconsistent counts or optional tool state',()=>{
 const raw=sheets.edit(setup({count:1,digital:{single:false,contrast:false,work:'off',aids:'ask'}}),'replace',0,question());
 const p=sheets.plan(raw);
 const read=(mat,tools=['mat'],v=p)=>{
  const data={format:'math-work/1',version:1,support:digital.supportId(p,view),code:p.code,name:'',date:'',
   rows:[{answer:'',steps:'',help:false,mat,tools}]};
  return review.read('<template id="math-work">'+JSON.stringify(data)+'</template>',[v]).rows[0];
 };
 const row=read([0,2,7]);
 assert(row.blank&&row.usedMat&&row.opened);assert.deepEqual(row.mat,[0,2,7]);
 assert(!read([0,0,0],[]).usedMat);assert.equal(read([4,3,4]).info.stock,11);
 for(const invalid of [[],[0],[1,2],[1,2,3,4],[4,4,4],[-1,0,0],[1.5,1,1],[0,'2',1],[0,false,1],[{},0,0]]){
  assert.throws(()=>read(invalid),/unreadable/);
 }
 assert.throws(()=>read([0,0,1],[]));
 raw.items[0][4].counterStock=12;assert.throws(()=>read([0,0,1],['mat'],sheets.plan(raw)),/does not match/);
 delete raw.items[0][4].counterStock;Object.assign(p,sheets.plan(raw));
 assert.equal(read([20,20,20]).mat[0],20);assert.throws(()=>read([21,0,0]));
});
test('Guided retries keep counter choices. Independent work has no residual grouping data',()=>{
 const s=sheets.edit(setup({counterMode:'first',count:3}),'replace',2,question()),p=sheets.plan(s);
 for(const mode of ['guided','request','coach','alone','fresh']){
  const next=sheets.plan(review.createPractice(p,[0,1,2],mode));
  if(['alone','fresh'].includes(mode)){
   assert(!next.cards.some(c=>c.counters));assert(!/counterGroups|counterStock|counterMode/.test(JSON.stringify(next.s)));
  }else{
   assert.deepEqual(next.cards.map(c=>!!c.counters).slice(0,3),[true,false,true]);
   assert.deepEqual(next.cards[2].counters,p.cards[2].counters);
   assert(!next.cards.slice(3).some(c=>c.counters));
  }
 }
});
test('Teacher can reintroduce counters for an independent problem and fade again, without replacing custom groups',()=>{
 const s=sheets.edit(review.counterStart('share'),'insert',4,question());
 const p=sheets.plan(s);
 const next=(mode,mats)=>sheets.plan(review.createPractice(p,[0,2,4],mode,[],'keep','keep',mats));
 const coached=next('coach','counters');
 assert.deepEqual(coached.cards.map(c=>!!c.counters),[true,true,true,false,false]);
 assert.deepEqual(coached.cards[1].counters,{count:p.cards[2].b,stock:p.cards[2].a});
 const sections=next('request','skill');
 assert.deepEqual(sections.cards.map(c=>!!c.counters),[false,false,true]);
 assert.equal(digital.aids(sections,1,view).tool,'share');
 assert.deepEqual(sections.cards[2].counters,p.cards[4].counters);
 assert(!next('alone','counters').cards.some(c=>c.counters));
 assert.throws(()=>next('coach','other'));
});
test('Discussion prompts respond to the arrangement and stay on the teacher side',()=>{
 const questionFor=(id,a,b,mat)=>{
  const c=math.make(id,[a,b]);
  const row={info:{counters:true,stock:id==='groups'?null:a},mat,usedMat:mat.some(Boolean)};
  return review.counterQuestion(c,row);
 };
 assert.equal(questionFor('share',12,3,[0,0,0]),'');
 assert.match(questionFor('share',12,3,[3,3,3]),/one more/);
 assert.match(questionFor('share',12,3,[4,3,3]),/next counter/);
 assert.match(questionFor('share',12,3,[2,4,6]),/from group 3 to group 1/);
 assert.match(questionFor('share',12,3,[4,4,4]),/one group/);
 assert.match(questionFor('factor',12,3,[4,4,4]),/empty box/);
 assert.match(questionFor('fraction',12,3,[3,3,3,3]),/3 groups/);
 assert.match(questionFor('groups',2,3,[4,4]),/each group/);
 assert.match(questionFor('groups',2,3,[3,3]),/by ones/);
 assert(!file(sheets.plan(review.counterStart('share'))).includes('Move one counter'));
});
test('Version 5 steps retain matching codes. Older formats cannot inject counter options',()=>{
 const s=review.stepStart('share'),old={...s,version:'alloflow-math-worksheet/5'};
 const before=sheets.plan(old),now=sheets.plan(s);
 assert.equal(now.code,before.code);assert.equal(digital.supportId(now,view),digital.supportId(before,view));
 assert.deepEqual(sheets.restore(old),s);
 assert.throws(()=>sheets.restore({...old,counterMode:'all'}));old.items[0][4].mat='counters';
 assert.throws(()=>sheets.restore(old));
});
