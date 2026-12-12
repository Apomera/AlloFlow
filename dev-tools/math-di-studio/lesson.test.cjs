'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const skills=require('./lessons.cjs'),math=require('./worksheet_math.js'),view=require('./worksheet_view.js');
const sheets=require('./worksheet_engine.js')(skills,math),L=sheets.lessons,digital=require('./digital_sheet.js');
const review=require('./worksheet_return.js')(sheets,view,digital);
const teach=require('./worksheet_teaching.js')(math,view,digital,require('./teaching_visual.js'));
const setup=(skill,extra={})=>({...L.defaults(skill),...extra});
const keys=plan=>[...(plan.model?[plan.model]:[]),...plan.cards].map(L.identity);
const distinct=plan=>assert.equal(new Set(keys(plan)).size,keys(plan).length);
const student=p=>digital.file(p,view,{css:'',player:'',hash:''});
const apply=(plan,picks,mode,limits=true)=>review.createPractice(plan,picks,mode,[],'keep','keep','keep','keep',limits);

test('Every skill and range offers a distinct example, two guided questions, two independent and a final check',()=>{
 for(const {id} of skills)for(const level of [0,1]){
  const d=L.defaults(id,level);d.copies=3;
  const s=L.build(d),before=JSON.stringify(s),versions=sheets.versions(s);
  assert.equal(s.version,sheets.base(id).version);
  assert.equal(new Set(versions.map(p=>p.code)).size,3,id+' '+level);
  for(const p of versions){
   distinct(p);assert.equal(p.model.id,id);
   assert.deepEqual(p.cards.map(c=>c.step),['together','together','turn','turn','exit']);
   assert.deepEqual(p.cards.slice(0,2),versions[0].cards.slice(0,2));
   for(const [i,c] of p.cards.entries()){
    assert.equal(c.id,id);assert.equal(c.n,math.make(id,[c.a,c.b]).n);
    assert.equal(!!c.prompts,i<2);
    assert.equal(!!c.tip,i<2);
    assert.equal(view.support(c,i,p).tool!=='none',i<2);
   }
   assert.match(view.pages(p),/Exit check/);assert.match(view.pages(p,true),/Exit check/);
   assert.match(student(p),/Exit check/);
   const t=teach.begin(p,[4]);teach.event(t,p,'next');assert.equal(teach.frame(t,p).message,'Exit check');
   teach.event(t,p,'model');assert.equal(teach.frame(t,p).proof,p.cards[4].proof);assert.match(teach.frame(t,p).art,/role="img"/);
  }
  const replay=L.build(L.settings(s),s);
  assert.equal(sheets.plan(replay).code,versions[0].code);
  assert.equal(JSON.stringify(s),before);
 }
});
test('A teacher can specify four groups, set maximum product, choose the example, clear and change supports',()=>{
 const d=setup('groups',{copies:6,modelPair:[4,4],format:'stories',answers:3,optional:true});
 d.bounds[0]=[4,4];d.bounds[2]=[8,32];
 assert.equal(L.summarize(d).capacity,7);
 assert.match(L.describe('groups',1,d.bounds,['Groups','Size','Product']),/Groups = 4 · Product 8–32/);
 const s=L.build(d),p=sheets.plan(s);assert.equal(p.model.math,math.make('groups',[4,4]).math);
 assert.equal(p.s.digital.aids,'ask');
 for(const copy of sheets.versions(s)){
  distinct(copy);
  for(const [i,c] of copy.cards.entries()){
   assert.equal(c.a,4);assert.ok(c.n>=8&&c.n<=32);assert.notEqual(c.math,c.q);
   assert.equal(!!c.counters,i<2);assert.equal(!!c.options,i<2);
   if(i<2)assert.equal(c.options.length,3);
   const aid=digital.aids(copy,i,view);assert.equal(aid.optional,i<2);
  }
 }
 const bare=sheets.plan(L.build({...d,mat:'none',hint:false,steps:false,answers:0,optional:false,model:false}));
 assert.equal(bare.model,null);assert.ok(bare.cards.every(c=>!c.options&&!c.tip&&!c.prompts&&!c.counters&&!c.blocks));
 assert.equal(sheets.plan(sheets.restore(JSON.parse(JSON.stringify(s)))).code,p.code);
});
test('Number limits move with an item, survive new versions, keep and swap, and hold across an independent retry',()=>{
 const d=setup('unbundle',{copies:4,shared:false});d.bounds[0]=[31,53];d.bounds[1]=[5,8];d.bounds[2]=[26,45];
 let s=L.build(d);s=sheets.edit(s,'move',0,3);
 const original=sheets.plan(s);s.items[1][3]=true;
 for(let i=0;i<5;i++){
  s=sheets.generate(s,'fresh');const p=sheets.plan(s);distinct(p);
  assert.deepEqual(p.cards[1],original.cards[1]);
  assert.ok(p.cards.every(c=>L.inside(c.id,[c.a,c.b],d.bounds)));
 }
 for(const p of sheets.versions(s)){
  assert.ok(p.cards.every(c=>L.inside(c.id,[c.a,c.b],d.bounds)));distinct(p);
 }
 const swap=sheets.generate(s,'swap',2);assert.notDeepEqual(swap.items[2].slice(0,2),s.items[2].slice(0,2));
 assert.deepEqual(swap.items.slice(0,2),s.items.slice(0,2));
 const p=sheets.plan(s);
 for(const mode of ['fresh','coach']){
  const next=sheets.plan(apply(p,[0,1],mode)),fresh=next.cards.slice(-2);
  assert.ok(fresh.every(c=>L.inside(c.id,[c.a,c.b],d.bounds)));
  assert.ok(fresh.every(c=>![p.model,...p.cards.slice(0,2)].map(L.identity).includes(L.identity(c))));
  assert.ok(fresh.every(c=>!c.tip&&!c.blocks&&!c.counters&&!c.prompts));
  distinct(next);
 }
});
test('A mixed lesson interleaves review and ends with checks, with one set of supports for digital HTML and paper',()=>{
 const d=setup('bridge',{review:'share',reviewCount:2,reviewLevel:0,turn:3,exit:2,mat:'blocks',answers:4});
 const p=sheets.plan(L.build(d));
 assert.deepEqual(p.cards.map(c=>c.step),['together','together','turn','turn','review','turn','review','exit','exit']);
 assert.deepEqual(p.cards.map(c=>c.id),['bridge','bridge','bridge','bridge','share','bridge','share','bridge','bridge']);
 assert.ok(p.cards.slice(0,2).every(c=>c.blocks&&c.options.length===4));
 assert.ok(p.cards.slice(2).every(c=>!c.options&&!c.blocks&&!c.counters&&!c.prompts&&!c.tip));
 assert.equal(L.settings(p.s).reviewCount,2);
 const reviewed=sheets.plan(apply(p,[0,4],'coach'));
 assert.equal(reviewed.model,null);assert.deepEqual(reviewed.cards.map(c=>c.id),['bridge','share','bridge','share']);
 assert.deepEqual(reviewed.cards.map(c=>c.step),['together','together','turn','turn']);
});

test('When there is one fact, respect it. Offer a wider follow-up only after the teacher chooses it',()=>{
 const d=setup('groups',{model:false,together:0,exit:1,turn:0});
 d.bounds[0]=[4,4];d.bounds[1]=[7,7];const s=L.build(d),p=sheets.plan(s);
 assert.equal(p.cards[0].n,28);
 assert.throws(()=>L.build({...d,turn:2}),/allow 1 distinct fact/);
 assert.throws(()=>sheets.generate(s,'swap',0),/no unused alternative/);
 assert.deepEqual(sheets.generate(s,'fresh').items,s.items);
 for(const mode of ['coach','fresh']){
  assert.throws(()=>apply(p,[0],mode),/not enough/);
  const open=sheets.plan(apply(p,[0],mode,false));
  assert.notEqual(L.identity(open.cards.at(-1)),L.identity(p.cards[0]));
  assert.equal(open.s.items.at(-1)[4].bounds,undefined);
 }
 assert.equal(p.cards[0].n,28);assert.deepEqual(s.items[0][4].bounds,d.bounds);
});
test('Adding to an edited sheet preserves its original questions, private key, order, layout, version count and example',()=>{
 const original=sheets.editable(sheets.generate({...sheets.base('trade'),size:'large',space:'grid',copies:3,count:2,title:'Keep this title'}));
 original.items.push([0,0,0,true,{id:'written',question:'Explain this exchange.',answer:'Private key value',reason:'Teacher details',tip:'',mat:'none'}]);
 original.count++;
 const before=sheets.plan(original),added=L.build(setup('share'),original,true),p=sheets.plan(added);
 assert.equal(p.title,'Keep this title');assert.equal(p.s.space,'grid');assert.equal(p.s.size,'large');
 assert.deepEqual(p.model,before.model);assert.deepEqual(p.cards.slice(0,3),before.cards);
 assert.equal(p.cards.length,8);assert.equal(p.s.copies,3);
 assert.match(view.pages(p,true),/Private key value/);assert.doesNotMatch(student(p),/Private key value|Teacher details/);
 assert.throws(()=>L.build(setup('trade',{turn:20}),original,true),/room for 21/);
 assert.equal(original.items.length,3);assert.deepEqual(sheets.plan(original),before);
 const more=L.build(setup('groups',{copies:2}),original);
 assert.equal(sheets.plan(more).title,skills.find(s=>s.id==='groups').title);
 assert.equal(more.space,'grid');assert.equal(more.size,'large');
});
test('A narrow set of legitimate equations cannot be padded by reversing examples or reusing an already requested fact',()=>{
 const d=setup('bridge',{modelPair:[6,7],turn:1,together:0,exit:0});
 d.bounds[0]=[6,7];d.bounds[1]=[6,7];d.bounds[2]=[13,13];
 assert.equal(L.summarize(d).rows.length,2);assert.equal(L.summarize(d).capacity,1);
 assert.throws(()=>L.build(d),/distinct fact/);
 const s=L.build({...d,model:false});
 assert.throws(()=>L.build({...d,model:false},s,true),/not enough/);
 // All three ranges overlap. Ensure the allocator can reassign a previous
 // pick instead of declaring an impossible lesson on a greedy first choice.
 const boundsA=[[4,4],[2,3],[8,12]],boundsB=[[4,4],[3,4],[12,16]];
 for(let seed=1;seed<=24;seed++){
  const cfg=setup('groups',{model:false,together:0,exit:0,turn:3,seed});
  const raw=L.build(cfg);
  for(const [i,bounds] of [boundsA,boundsB,boundsA].entries())raw.items[i][4].bounds=bounds;
  const allocated=L.allocate(raw,[0,1,2]);
  const solved=sheets.plan(allocated);distinct(solved);
  assert.equal(solved.cards[1].b,4);
 }
});
test('Validation rejects untrusted or inconsistent constraints, forged phases and malformed custom examples',()=>{
 const d=setup('bridge'),s=L.build(d);
 const bad=change=>{const copy=structuredClone(s);change(copy);assert.throws(()=>sheets.restore(copy))};
 bad(s=>s.version='alloflow-math-worksheet/7');bad(s=>s.modelPair=[100,2]);bad(s=>s.starter='4+8');
 bad(s=>s.items[0][4].step='solution');bad(s=>s.items[0][4].bounds=[]);
 bad(s=>s.items[1][4].bounds[0]=[2,10000]);bad(s=>s.items[1][4].bounds[1]=[1,0]);
 bad(s=>s.items[0][4].bounds[0]=[2,'9']);
 bad(s=>s.items[0][4].bounds[0]=[s.items[0][0]===9?2:9,s.items[0][0]===9?2:9]);
 bad(s=>s.modelPair=[s.items[0][1],s.items[0][0]]);
 assert.throws(()=>L.build({...d,turn:-1}));assert.throws(()=>L.build({...d,exit:0.25}));
 assert.throws(()=>L.build({...d,modelPair:[5,2]}));assert.throws(()=>L.build({...d,mat:'counters'}));
 assert.throws(()=>L.build({...d,reviewCount:1,review:d.skill}));
});
test('Inverse operations are recognized across skill types. Use a different fact for review when possible',()=>{
 const same=(a,b)=>assert.equal(L.family(a),L.family(b));
 same(math.make('share',[8,2]),math.make('groups',[4,2]));
 same(math.make('parts',[7,4]),math.make('box',[7,3]));
 same(math.make('factor',[48,6]),math.make('groups',[6,8]));
 same(math.make('half',[16,2]),math.make('groups',[2,8]));
 same(sheets.ownFact('?+4=11','Item'),math.make('back',[11,7]));
 for(let seed=1;seed<=24;seed++){
  const d=setup('groups',{seed,review:'share',reviewCount:1,answers:3,optional:true});
  d.bounds[0]=[4,4];d.bounds[2]=[8,32];
  const p=sheets.plan(L.build(d)),all=[p.model,...p.cards].map(L.family);
  assert.equal(new Set(all).size,all.length,'Seed '+seed);
 }
});
test('Edition 19 and earlier worksheets retain the same question and support codes after upgrading',()=>{
 const s=sheets.generate({...sheets.base('trade'),blockMode:'all',choiceCount:3,promptMode:'all',copies:3});
 const old={...s,version:'alloflow-math-worksheet/7'};
 assert.deepEqual(sheets.versions(old),sheets.versions(s));
 assert.equal(sheets.restore(old).version,sheets.base('bridge').version);
 const prior=sheets.plan(old);assert.equal(digital.supportId(prior,view),digital.supportId(sheets.plan(s),view));
});
