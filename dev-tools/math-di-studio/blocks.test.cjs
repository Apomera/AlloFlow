'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const lessons=require('./lessons.cjs'),math=require('./worksheet_math.js'),view=require('./worksheet_view.js');
const sheets=require('./worksheet_engine.js')(lessons,math),digital=require('./digital_sheet.js');
const review=require('./worksheet_return.js')(sheets,view,digital);
const file=plan=>digital.file(plan,view,{css:'',player:'',hash:''});
const place=require('./place_value.js');
const setup=(extra={})=>sheets.generate({...sheets.base('unbundle'),support:'plain',count:2,blockMode:'all',...extra});
const written=(start=52)=>[0,0,0,true,{id:'written',question:'Draw a set and explain your next move.',answer:'PRIVATE KEY',reason:'',mat:'blocks',blockStart:start,tip:''}];
test('Every permitted position stays legal after each action. Trades conserve the total and reverse exactly',()=>{
 for(let t=0;t<=9;t++)for(let o=0;o<=19;o++){
  const pair=[t,o],n=place.total(pair);
  if(n>99){assert.equal(place.decode(place.encode(pair)),undefined);continue}
  assert.deepEqual(place.decode(place.encode(pair)),pair);
  const actions={
   'add-ten':n<=89?10:0,'take-ten':t?-10:0,'add-one':o<19&&n<99?1:0,'take-one':o?-1:0,open:0,bundle:0
  };
  for(const [action,delta] of Object.entries(actions)){
   const next=place.move(pair,action).pair;
   assert.equal(place.total(next),n+delta);
   assert.deepEqual(place.decode(place.encode(next)),next);
   assert.deepEqual(pair,[t,o]);
  }
  if(o>=10){
   const made=place.move(pair,'bundle').pair;
   assert.deepEqual(made,[t+1,o-10]);assert.deepEqual(place.move(made,'open').pair,pair);
  }
  if(o<10&&t){
   const opened=place.move(pair,'open').pair;
   assert.deepEqual(opened,[t-1,o+10]);assert.deepEqual(place.move(opened,'bundle').pair,pair);
  }
 }
});
test('All facts start from the first given. Worked stages model the correct amount and the last stage is canonical',()=>{
 for(const id of sheets.blockSkills){
  const s=sheets.editable(setup({skill:id,count:1}));
  for(const [a,b] of math.pool(id,1)){
   s.items[0][0]=a;s.items[0][1]=b;
   const card=sheets.plan(s).cards[0],rows=view.blockSteps(card);
   assert.deepEqual(card.blocks,{start:a});
   assert.deepEqual(rows[0].slice(1),place.split(a));
   assert.deepEqual(rows.at(-1).slice(1),place.split(card.n));
   let prior=a;
   for(const [action,t,o] of rows){
    assert(place.decode(place.encode([t,o])));
    const delta=action.startsWith('Add ')?parseInt(action.slice(4),10)*(action.includes('ten')?10:1):
     action.startsWith('Take ')?-Number(action.slice(5)):0;
    assert.equal(place.total([t,o]),prior+delta,card.math+' '+action);
    prior=place.total([t,o]);
   }
  }
  const plan=sheets.plan(review.blockStart(id));
  assert.deepEqual(plan.cards.map(c=>!!c.blocks),[true,true,false,false]);
  assert(plan.model.blocks);
  assert.equal((file(plan).match(/class="place-board js"/g)||[]).length,2);
  assert.equal((file(plan).match(/class="place-slide"/g)||[]).length,view.blockSteps(plan.model).length);
  assert.equal((view.pages(plan).match(/class="ws-place ws-mat"/g)||[]).length,2);
  assert.equal((view.pages(plan,true).match(/class="ws-place ws-place-model"/g)||[]).length,3);
 }
});
test('Sheet settings compose with groups, prompts and versioned numbers. Individual overrides win',()=>{
 const s=sheets.editable(setup({skill:'share',review:'trade',count:6,copies:4,promptMode:'all',counterMode:'all',
  choiceCount:3,digital:{single:true,contrast:false,work:'optional',aids:'fade'}}));
 for(const p of sheets.versions(s)){
  for(const [i,c] of p.cards.entries()){
   assert(c.options&&c.prompts);
   assert.equal(digital.aids(p,i,view).tool,c.id==='trade'?'blocks':'counters');
   if(c.id==='trade')assert.equal(c.blocks.start,c.a);
   else assert(!c.blocks);
  }
 }
 s.items[1][4].mat='none';s.blockMode='first';
 assert.deepEqual(sheets.plan(s).cards.map(c=>!!c.blocks),[false,false,false,false,true,false]);
 s.items[4][4].mat='skill';assert(!sheets.plan(s).cards.some(c=>c.blocks));
 s.items[4][4].mat='blocks';s.blockMode='off';assert(sheets.plan(s).cards[4].blocks);
 s.items[4][4].blockStart=2;assert.throws(()=>sheets.restore(s));
});
test('Pasted and custom problems never infer a missing number or expose a private response',()=>{
 const own={...sheets.base('trade'),source:'own',example:'',blockMode:'all',
  lines:'32 - 5\n? + 9 = 29\n10 + ? = 77\n55 + 5\n4 x 7\n99 + 1\n13 + 5 | Add five apples to thirteen. How many?'};
 const plan=sheets.plan(own);
 assert.deepEqual(plan.cards.map(c=>c.blocks?.start),[32,undefined,undefined,55,undefined,undefined,13]);
 const editable=sheets.editable(own);editable.items[1][4].mat='blocks';
 assert.deepEqual(sheets.plan(editable).cards[1].blocks,{start:0});
 const s=sheets.edit(setup(),'replace',0,written(0));
 assert.equal(sheets.plan(s).cards[0].blocks.start,0);
 for(const n of [-1,1.2,'0',100,null,Infinity])assert.throws(()=>sheets.edit(s,'replace',0,written(n)));
 const custom=sheets.plan(sheets.edit(s,'replace',0,written(99)));
 assert.notEqual(custom.code,sheets.plan(s).code);
 assert(!file(custom).includes('PRIVATE KEY'));assert(!view.pages(custom).includes('PRIVATE KEY'));
 assert(view.pages(custom,true).includes('PRIVATE KEY'));assert.deepEqual(view.blockSteps(custom.cards[0]),[]);
 s.items[0][4].mat='none';assert.throws(()=>sheets.restore(s));
});
test('Saved work distinguishes a kept step from the current mat. Validate shape, ranges, ownership and support state',()=>{
 const p=sheets.plan(setup({count:1,digital:{single:true,contrast:false,work:'off',aids:'ask'}}));
 const read=(mat,tools=['mat'],other=p)=>{
  const data={format:'math-work/1',version:1,support:digital.supportId(p,view),code:p.code,name:'',date:'',
   rows:[{answer:'',steps:'',help:false,mat,tools}]};
  return review.read('<template id="math-work">'+JSON.stringify(data)+'</template>',[other]).rows[0];
 };
 assert(!read(['',''],[]).usedMat);
 const row=read(['2,12','2,7']);assert(row.blank&&row.usedMat&&row.opened);
 assert.match(review.blockQuestion(p.cards[0],read(['3,2','2,12'])),/same/);
 for(const mat of [[],['0,1'],[true,'0,1'],['0,1',''],['0,1',null],['','0,20'],['','9,10'],['0,2','2,-1'],['','2,1.1'],['','1,2 '],['','<b>'],['','1,3','0,2']]){
  assert.throws(()=>read(mat),/unreadable/);
 }
 assert.throws(()=>read(['','3,5'],[]));assert.throws(()=>read(['','0,0'],['mat'],sheets.plan(setup())),/does not match/);
});
test('Guided review can add, preserve or fade the mat and keeps custom starts. No positions leak to the next sheet',()=>{
 const orig=sheets.plan(sheets.edit(review.blockStart('trade'),'insert',4,written(52)));
 const follow=(mode,place)=>sheets.plan(review.createPractice(orig,[0,2,4],mode,[],'keep','keep','keep',place));
 const next=follow('coach','blocks');
 assert.deepEqual(next.cards.map(c=>!!c.blocks),[true,true,true,false,false]);
 assert.equal(next.cards[2].blocks.start,52);
 assert.deepEqual(follow('request','skill').cards.map(c=>!!c.blocks),[false,false,true]);
 assert.deepEqual(follow('guided','keep').cards.map(c=>!!c.blocks),[true,false,true]);
 for(const mode of ['alone','fresh']){
  const plan=follow(mode,'blocks');assert(!plan.cards.some(c=>c.blocks));
  assert(!/blockStart|blockMode/.test(JSON.stringify(plan.s)));
 }
 assert.throws(()=>follow('guided','bad'));
});
test('Older counter setups retain codes and new options require the current schema',()=>{
 const raw=review.counterStart('share'),old={...raw,version:'alloflow-math-worksheet/6'};
 assert.deepEqual(sheets.restore(old),raw);assert.equal(sheets.plan(old).code,sheets.plan(raw).code);
 assert.throws(()=>sheets.restore({...old,blockMode:'all'}));
 const legacy=sheets.editable(setup({blockMode:'off'}));legacy.version=old.version;legacy.items[0][4].mat='blocks';
 assert.throws(()=>sheets.restore(legacy));
});
