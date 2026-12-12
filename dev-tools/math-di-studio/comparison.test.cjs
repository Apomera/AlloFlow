'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const lessons=require('./lessons.cjs'),math=require('./worksheet_math.js'),view=require('./worksheet_view.js');
const sheets=require('./worksheet_engine.js')(lessons,math),digital=require('./digital_sheet.js');
const review=require('./worksheet_return.js')(sheets,view,digital);
const file=plan=>digital.file(plan,view,{css:'',player:'',hash:''});
const visuals=require('./teaching_visual.js'),teach=require('./worksheet_teaching.js')(math,view,digital,visuals);
const pairs=require('./comparison_lesson.js')(sheets,math),batch=require('./worksheet_batch.js')(sheets,math);
const {topics,defaults,build,anchors}=pairs;
const sample=()=>build({...defaults('groups'),model:[3,4],level:0,format:'tiles',seed:6});
const clone=s=>JSON.parse(JSON.stringify(s));
const old=s=>({...s,version:'alloflow-math-worksheet/16'});

test('All 39 skills tell a tile story with the same givens, solution and correct unit',()=>{
 let n=0;
 for(const {id} of math.allSkills(lessons)){
  for(const level of [0,1])for(const [a,b] of math.pool(id,level)){
   const card=math.make(id,[a,b],3),fact=math.make(id,[a,b]);
   assert.match(card.q,/tile/i);assert.ok(card.q.length<=90);
   assert.equal(card.math,fact.math);assert.equal(card.proof,fact.proof);
   assert.equal(card.method,fact.method);assert.equal(card.n,fact.n);assert.equal(card.op,'');
   assert.doesNotMatch(card.q,/undefined|NaN/);
   const numeric=card.q.match(/\d+/g).map(Number);
   assert.ok(numeric.includes(a));
   if(!['half','quarters','tenths'].includes(id))assert.ok(numeric.includes(b));
   if(!card.stripTask)assert.equal(card.unit,id==='missingGroups'?'trays':id==='line'?'':id==='tenths'?'%':card.n===1?'tile':'tiles');
   n++;
  }
  const raw=sheets.generate({...sheets.base(id),format:'tiles',copies:3});
  assert.ok(sheets.versions(raw).every(p=>p.cards.every(c=>/tile/i.test(c.q))));
  assert.throws(()=>sheets.restore(old(raw)));
 }
 assert.equal(n,18939);
});
test('Story style is editable, portable and gated independently on a question, an example and the complete worksheet',()=>{
 const original=sample(),s=sheets.editable(original);
 const p=sheets.plan(s);
 assert.deepEqual(p.cards.map(c=>c.n),[20,5,2,8,15,3,6,4]);
 for(const c of p.cards)assert.match(c.q,/tray/);
 assert.equal(p.cards[1].demo.comparison.first,'3 × 4 = □');
 assert.equal(p.cards[1].demo.comparison.second,'3 × □ = 12');
 assert.equal(p.pages.length,4);assert.deepEqual(sheets.restore(clone(s)),s);
 const setup=sheets.lessons.build({...sheets.lessons.defaults('groups'),format:'tiles'});
 assert.ok(setup.items.every(t=>t[2]===3));
 const row=batch.build(setup,[0,1],{action:'adjust',style:0}).setup;
 const reverted=batch.build(row,[0,1],{action:'adjust',style:3}).setup;
 assert.equal(sheets.plan(reverted).code,sheets.plan(setup).code);
 for(const i of [0,1,2]){
  const raw=build({...defaults('groups'),format:'math'});
  delete raw.items[1][4].demo.compare;
  assert.deepEqual(sheets.plan(old(raw)),sheets.plan(raw));
  if(i===0)raw.items[0][2]=3;
  if(i===1)raw.items[0][4].demo.style=3;
  if(i===2)raw.items[1][4].demo.compare=true;
  assert.throws(()=>sheets.restore(old(raw)));
 }
 const bad=clone(s);bad.items[1][4].demo.compare='true';assert.throws(()=>sheets.restore(bad));
 assert.deepEqual(original,sample());
});
test('Every selectable pair changes just the intended feature and leaves a new pair to try',()=>{
 let checks=0;
 for(const kind of Object.keys(topics))for(const level of [0,1]){
  const available=anchors(kind,level);
  for(const [a,b] of available){
   const [x,y]=pairs.pair(kind,[a,b]);
   if(math.wide.ids.includes(y.id)){
    assert.ok(math.wide.valid(y.id,[y.a,y.b],level));assert.ok(math.wide.valid(x.id,[x.a,x.b],level));
   }else assert.ok(math.pool(y.id,level).some(([a,b])=>a===y.a&&b===y.b));
   const [u,v]=[x,y].map(c=>sheets.decisions.make(c)[0]);
   assert.equal(u.q,v.q);assert.deepEqual(u.options,v.options);assert.notEqual(u.answer,v.answer);
   if(kind==='doubles'){
    assert.equal(a,b);assert.equal(a,y.a);assert.equal(b+1,y.b);assert.equal(x.n+1,y.n);
   }else if(kind==='hundred'){
    assert.equal(x.a,y.a);assert.equal(x.b+10,y.b);assert.equal(x.n+10,y.n);
    assert.equal(Math.floor(x.n/10)%10,9);assert.equal(Math.floor(y.n/10)%10,0);
   }else if(kind==='through'){
    assert.equal(x.a,y.a);assert.equal(x.b+1,y.b);assert.equal(x.n-1,y.n);
   }else if(kind==='path'){
    assert.equal(x.a-10,y.a);assert.equal(x.b,y.b);assert.equal(x.n-10,y.n);
   }else if(kind==='add'){
    assert.equal(a%10+b%10,9);assert.equal(a,y.a);assert.equal(b+1,y.b);
    assert.equal(x.n+1,y.n);
   }else if(kind==='subtract'){
    assert.equal(a%10,b%10);assert.equal(a,y.a);assert.equal(b+1,y.b);assert.equal(x.n-1,y.n);
   }else if(kind==='difference'||kind==='quotient'){
    assert.equal(x.a,y.n);assert.equal(x.n,y.a);assert.equal(x.b,y.b);assert.equal(x.proof,y.proof);
   }else if(kind==='exchange'){
     assert.equal(x.b,y.b);assert.equal(a+b,y.a);assert.equal(x.n+1,y.n);
     assert.equal(Math.floor(a/10)%b,0);assert.equal(Math.floor(y.a/10)%b,1);
    }else if(kind==='groups'){
    assert.equal(x.a,y.b);assert.equal(x.n,y.a);assert.equal(x.b,y.n);
   }else{assert.equal(x.a,y.a);assert.equal(x.n,2*y.n)}
   checks++;
  }
  for(const model of [available[0],available.at(-1)]){
   const d={...defaults(),kind,level,model,turn:8,copies:6};
   const raw=build(d),plans=sheets.versions(raw),demos=sheets.examples.models(raw);
   assert.deepEqual(build(pairs.settings(raw),raw),raw);
   assert.equal(new Set(plans.map(p=>p.code)).size,6);
   for(const {cards} of plans){
    assert.deepEqual(cards.slice(0,2),plans[0].cards.slice(0,2));
    assert.ok(cards.every(c=>!demos.some(m=>sheets.examples.conflict(c,m))));
    assert.ok(cards.slice(0,6).every(c=>c.decision));
    assert.ok(cards.slice(6).every(c=>!c.prompts&&!c.tip&&!c.blocks&&!c.counters));
    assert.ok(cards.slice(-2).every(c=>/tile/i.test(c.q)));
    for(const id of topics[kind].ids)assert.equal(cards.filter(c=>c.id===id).length,6);
   }
  }
 }
 assert.equal(checks,3727);
});
test('Order, level of support, display and practice counts can vary without supplying the final stories',()=>{
 for(const kind of Object.keys(topics))for(const steps of ['all','together','off','fade'])for(const turn of [2,4,6,8]){
  const d={...defaults(),kind,steps,turn,reverse:true,mat:false,display:'open',format:'math'};
  const raw=build(d),plan=sheets.plan(raw),{cards}=plan;
  assert.equal(cards.length,2+turn);assert.equal(cards[0].id,topics[kind].ids[1]);
  assert.ok(cards.every(c=>!c.blocks&&!c.counters&&c.mat==='none'));
  assert.ok(cards.slice(0,2).every(c=>!c.demo.onRequest));
  if(turn===4&&steps==='fade')for(let seed=1;seed<=4;seed++){
   const mixed=build({...d,seed}).items.slice(2);
   assert.notEqual(mixed[0][4].id,mixed[1][4].id);
   assert.notEqual(mixed[2][4].id,mixed[3][4].id);
  }
  assert.equal(cards.filter(c=>c.prompts).length,steps==='all'?2+turn:steps==='off'?0:steps==='together'?2:2+turn/2);
  assert.deepEqual(build(pairs.settings(raw),raw),raw);
  const changed=clone(raw);changed.items[1][4].demo.explain='My own words.';
  assert.equal(pairs.settings(changed),null);
  assert.notEqual(plan.code,sheets.plan(build({...d,seed:37})).code);
 }
 for(const changes of [{kind:'__proto__'},{turn:-1},{turn:3},{mat:'off'},{display:'html'},{level:22},
  {steps:'check'},{format:'varied'},{reverse:1},{seed:0},{copies:7},{model:'1'},{model:[11,17]},{model:[25,14,2]}]){
  assert.throws(()=>build({...defaults(),...changes}));
 }
});
test('Appending preserves prior setup details, blocks conflicts and rejects unusable space',()=>{
 const original=sheets.generate({...sheets.base('bridge'),size:'large',font:'mono',copies:3,space:'grid',workRows:6,
  digital:{single:false,contrast:true,work:'optional'}});
 const d=defaults('columns'),before=clone(original),combined=build(d,original,true);
 assert.deepEqual(original,before);
 assert.deepEqual(combined.items.slice(0,4),sheets.editable(before).items);
 assert.equal(combined.count,12);assert.equal(combined.copies,3);assert.equal(combined.items[4][4].pageBefore,true);
 for(const key of ['size','font','space','workRows','digital'])assert.deepEqual(combined[key],original[key]);
 const next=build(d,combined,true);
 assert.equal(next.count,20);assert.deepEqual(next.items.slice(0,12),combined.items);
 assert.throws(()=>build(d,next,true),/room/);
 assert.equal(build({...d,turn:2,format:'math'},next,true).count,24);
 const fixed={...d,model:[25,14]};
 const written={...original,source:'own',lines:'39 - 14',example:''};
 assert.throws(()=>build(fixed,written,true),/another example/);
 assert.doesNotThrow(()=>build(d,written,true));
});
test('Comparisons use only the nearest worked equation. No private keys, practice or hidden solution enter a comparison frame',()=>{
 const raw=sample(),plan=sheets.plan(raw),before=plan.cards[1].demo;
 assert.equal(before.comparison.first,'3 × 4 = □');
 const t=teach.begin(plan,[1]),moves=teach.moves(teach.getCard(plan,teach.current(t)));
 const plain=teach.frame(t,plan);assert.equal(plain.options,undefined);
 t.part=moves.findIndex(m=>m.kind==='compare');assert.ok(t.part>0);
 const stage=teach.frame(t,plan);
 assert.deepEqual(stage.options,['3 × 4 = □','3 × □ = 12']);
 assert.match(stage.q,/Which box/);
 for(const key of ['answer','proof','method','art'])assert.ok(!Object.hasOwn(stage,key));
 assert.doesNotMatch(teach.board(stage),/12 ÷ 3|equals 4|4 × 5|in one group is/);
 teach.event(t,plan,'words');assert.deepEqual(teach.frame(t,plan).options,['3 times 4 equals missing number','3 times missing number equals 12']);
 teach.event(t,plan,'pause');assert.deepEqual(teach.frame(t,plan),{paused:true});
 for(const mode of ['guided','alone','fresh']){
  const retry=sheets.plan(review.createPractice(plan,[1,3],mode));
  assert.ok(retry.cards.every(c=>!c.demo));assert.doesNotMatch(file(retry),/Which box stands for/);
 }
 const shortened=sheets.edit(raw,'move',1,0);
 assert.equal(sheets.plan(shortened).cards[0].demo.comparison,undefined);
 const without=sheets.examples.apply(raw,0,null);
 assert.equal(sheets.plan(without).cards[1].demo.comparison,undefined);
 const s=sheets.examples.apply(raw,0,{id:'own',line:'19 + 7 | A private-looking story',explain:'Earlier wording.'});
 const generic=sheets.plan(s).cards[1].demo.comparison;
 assert.equal(generic.first,'19 + 7 = □');assert.doesNotMatch(JSON.stringify(generic),/Earlier|private-looking|26/);
 assert.match(generic.ask,/What changes/);
 const off=sheets.examples.apply(s,1,{...s.items[1][4].demo,compare:false});
 assert.notEqual(sheets.plan(off).code,sheets.plan(s).code);assert.doesNotMatch(file(sheets.plan(off)),/demo-compare/);
});
