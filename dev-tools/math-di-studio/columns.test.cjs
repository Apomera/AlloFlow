'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const lessons=require('./lessons.cjs'),math=require('./worksheet_math.js'),view=require('./worksheet_view.js');
const sheets=require('./worksheet_engine.js')(lessons,math),digital=require('./digital_sheet.js');
const review=require('./worksheet_return.js')(sheets,view,digital);
const file=plan=>digital.file(plan,view,{css:'',player:'',hash:''});
const place=require('./place_value.js');
const visuals=require('./teaching_visual.js'),teach=require('./worksheet_teaching.js')(math,view,digital,visuals);
const sample=()=>require('./column_sample.cjs')(sheets);
const ids=['regroupAdd','columnSubtract','regroupSubtract'];
const twoDigits=n=>[Math.floor(n/10),n%10];
test('Two-digit sets cover exactly the requested operations and ranges. Check the story, equation and intermediate ones',()=>{
 assert.deepEqual(math.columns.ids,ids);
 assert.equal(math.allSkills(lessons).length,39);
 const totals=[];
 for(const id of ids)for(const level of [0,1]){
  const plus=id==='regroupAdd',open=id==='regroupSubtract';
  const expected=[],max=level?100:50;
  for(let a=10;a<100;a++)for(let b=10;b<100;b++){
   const result=plus?a+b:a-b;
   const fit=plus?result<max&&a%10+b%10>=10:a<max&&result>0&&(a%10<b%10)===open;
   assert.equal(math.columns.valid(id,a,b,level),fit);
   if(fit)expected.push([a,b]);
  }
  const pairs=math.pool(id,level);assert.deepEqual(pairs,expected);
  if(level)totals.push(pairs.length);
  for(const [a,b] of pairs){
   const result=plus?a+b:a-b,c=math.make(id,[a,b]),sign=plus?'+':'−';
   const [t,o]=twoDigits(result);
   assert.equal(c.n,result);assert.equal(c.math,a+' '+sign+' '+b+' = □');assert.equal(c.proof,c.math.replace('□',result));
   const prompts=math.prompts(c);
   assert.deepEqual(prompts.map(p=>+p.answer),plus?[a%10+b%10,o]:open?[a%10+10,o]:[o,t]);
   for(const style of [1,2]){
    const story=math.make(id,[a,b],style);
    assert.deepEqual(story.q.match(/\d+/g),[String(a),String(b)]);
    assert.equal(story.proof,c.proof);assert.equal(story.unit,'tiles');assert.equal(story.op,'');
   }
  }
 }
 assert.deepEqual(totals,[1260,2385,1620]);
 for(const row of [['regroupAdd',95,19],['regroupAdd',25,14],['columnSubtract',40,25],
  ['columnSubtract',11,11],['regroupSubtract',20,5],['regroupSubtract',32,22],['regroupSubtract',40.5,16]])
  assert.throws(()=>math.make(row[0],row.slice(1)),/two-digit/);
});

test('A saved set keeps its original versions and codes even if another order would fit',()=>{
 const d=sheets.lessons.defaults('parts');d.copies=6;d.bounds[0]=[8,8];
 const setup=sheets.lessons.build(d),old={...setup,version:'alloflow-math-worksheet/13'};
 const original=['14Q90IW','1DM4B6O','03CKKAM','1VI5DP6','1DM4B6O','14Q90IW'];
 const codes=x=>sheets.versions(x).map(v=>v.code);
 assert.deepEqual(codes(old),original);
 const reopened=sheets.restore(JSON.parse(JSON.stringify(sheets.restore(old))));
 assert.deepEqual(codes(reopened),original);
 assert.equal(new Set(codes(setup)).size,6);
 assert.deepEqual(codes(setup),codes(sheets.restore(setup)));
 assert.throws(()=>sheets.restore({...setup,preserveVersions:'yes'}));
 const fixed=sheets.editable(setup);fixed.items.forEach(row=>row[3]=true);
 assert.equal(new Set(codes(fixed)).size,1);
});
test('Every printed step is physically possible on the digital mat and expressed by the stage picture',()=>{
 for(const id of ids)for(const [a,b] of math.pool(id,1)){
  const c=math.make(id,[a,b]),steps=math.columns.steps(c);
  const [x,y]=twoDigits(b);
  let pair=twoDigits(a);
  const run=(action,n=1)=>{for(let j=0;j<n;j++)pair=place.move(pair,action).pair};
  const moves=id==='regroupAdd'?[['add-one',y],['bundle'],['add-ten',x]]:
   [...(id==='regroupSubtract'?[['open']]:[]),['take-one',y],['take-ten',x]];
  const expected=[pair];
  for(const move of moves){run(...move);expected.push(pair)}
  assert.deepEqual(steps.map(r=>r.slice(1)),expected);
  assert.deepEqual(pair,twoDigits(c.n));
  if(a%10!==0&&b%10!==9)continue;
  const table=view.visual(c);
  for(const [k,[label,t,o]] of steps.entries()){
   const words=t+(t===1?' ten':' tens')+' and '+o+(o===1?' one':' ones');
   assert.ok(table.includes(label+' · '+words));
   assert.ok(visuals.draw(c,k).includes('aria-label="'+label+'. '+words));
  }
  assert.ok(visuals.draw(c,3).includes('aria-label="'+steps.at(-1)[0]+'. '));
 }
});

test('Six parallel plans respect the selected first number. Guidance is removed after the shared start',()=>{
 for(const skill of ids){
  const d=sheets.lessons.defaults(skill,1);
  d.bounds[0]=[52,52];d.copies=6;d.optional=true;
  const sets=sheets.versions(sheets.lessons.build(d));
  assert.equal(sets.length,6);
  assert.equal(new Set(sets.map(p=>p.code)).size,6);
  for(const {cards,model,s} of sets){
   assert.equal(model.a,52);assert.deepEqual(model.blocks,{start:52});
   assert.ok(cards.every(c=>c.a===52&&!sheets.examples.conflict(c,model)));
   for(const c of cards.slice(0,2)){
    assert.deepEqual(c.blocks,{start:52});assert.equal(c.prompts.length,2);assert.ok(c.tip);
    assert.deepEqual(view.blockSteps(c),math.columns.steps(c));
   }
   assert.equal(s.digital.aids,'ask');
   assert.ok(cards.slice(2).every(c=>!c.blocks&&!c.tip&&!c.prompts));
  }
  assert.deepEqual(sets.map(p=>p.cards[0].math),Array(6).fill(sets[0].cards[0].math));
 }
});
test('A place value demonstration discloses only the values selected for projection. Review questions refer to actual movement',()=>{
 const plan=sheets.plan(sample()),[first,second]=plan.cards;
 const state=teach.begin(plan,[1]);
 assert.deepEqual(teach.current(state),{kind:'example',index:1});
 const model=second.demo,parts=teach.moves(model);
 assert.equal(model.proof,'52 − 27 = 25');
 assert.equal(second.n,26);
 for(const [i,move] of parts.entries()){
  state.part=i;
  const stage=teach.frame(state,plan);
  if(move.kind==='solution'){
   assert.equal(stage.proof,model.proof);
   assert.match(stage.art,/2 tens and 5 ones/);
  }else{
   assert.equal(stage.proof,undefined);assert.equal(stage.method,undefined);
   assert.doesNotMatch(stage.art||'',/2 tens and 5 ones/);
  }
  if(move.kind==='shown'&&move.number===1){
   assert.equal(stage.answer,'12');assert.match(stage.art,/4 tens and 12 ones/);
  }
  if(move.kind==='prompt'&&move.number===1)assert.doesNotMatch(stage.art,/4 tens and 12 ones/);
  assert.doesNotMatch(JSON.stringify(stage),/64 − 38/);
 }
 const row=(a,b='')=>({info:{blocks:true,start:64},usedMat:true,mat:[b,a]});
 assert.match(review.blockQuestion(first,row('5,14')),/enough/);
 assert.match(review.blockQuestion(second,row('5,14')),/ten you opened/);
 assert.match(review.blockQuestion(second,row('2,6','5,14')),/Which ones and tens/);
 assert.match(review.blockQuestion(second,row('5,14','6,4')),/amount the same/);
 assert.ok(plan.cards.slice(2).every(c=>c.hideHelp&&!c.demo&&!c.blocks&&!c.tip&&!c.prompts));
});
test('Current authored equations infer steps only for a known result position. Older illustrations and codes remain stable',()=>{
 const old='alloflow-math-worksheet/13';
 assert.throws(()=>sheets.restore({...sample(),version:old}));
 const setup=sheets.generate({...sheets.base('parts'),support:'plain'});
 for(const [line,picture] of [['52 - 27','regroupSubtract'],['52 - 21','columnSubtract'],['18 + 17','regroupAdd']]){
  const current=sheets.examples.apply(setup,0,{id:'own',line});
  const was=JSON.parse(JSON.stringify(current));was.version=old;
  const legacy=sheets.restore(was);
  assert.equal(sheets.plan(current).cards[0].demo.pictureId,picture);
  assert.equal(sheets.plan(legacy).cards[0].demo.pictureId,'');
  assert.equal(sheets.plan(legacy).code,sheets.plan(sheets.restore(legacy)).code);
  assert.notEqual(sheets.plan(legacy).code,sheets.plan(current).code);
  assert.equal(was.items[0][4].demo.picture,true);
 }
 const missing=sheets.examples.apply(setup,0,{id:'own',line:'? - 27 = 25'});
 assert.equal(sheets.plan(missing).cards[0].demo.pictureId,'');
 assert.throws(()=>sheets.examples.apply(sample(),0,{id:'own',line:'26 + 38'}),/gives away/);
});
