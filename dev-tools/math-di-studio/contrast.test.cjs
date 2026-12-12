'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const math=require('./worksheet_math.js'),view=require('./worksheet_view.js'),digital=require('./digital_sheet.js');
const s=require('./worksheet_engine.js')(require('./lessons.cjs'),math),sec=s.sections;
const batch=require('./worksheet_batch.js')(s,math),reader=require('./worksheet_return.js')(s,view,digital);
const teaching=require('./worksheet_teaching.js')(math,view,digital,require('./teaching_visual.js'));
const sample=()=>require('./section_sample.cjs')(s);
const paired=require('./contrast_lesson.js')(s,math),notes=require('./contrast_notes.js');
const ids=Object.keys(math.ranges);
const digitalFile=v=>digital.file(v,view,{css:'',hash:'',player:''});
const standard=()=>s.plan(paired.sample()),tiles=()=>s.plan(sample());
const cards=p=>[p.cards[0].demo,...p.cards];
const facts=p=>cards(p).map(s.lessons.family);
const build=(source,target,options)=>s.plan(paired.build(source,target,options).setup);
test('Pause at ten keeps 8, changes the second addend, then separates an independent story with a brief review',()=>{
 const p=standard();
 assert.deepEqual(cards(p).map(c=>c.math),['8 + 5 = □','8 + 6 = □','8 + 7 = □','7 + □ = 10','9 + 2 = □']);
 assert.deepEqual(cards(p).map(c=>c.n),[13,14,15,3,11]);
 assert.deepEqual(p.cards.map(c=>c.step),['together','turn','review','exit']);
 assert.equal(p.model,null);assert.equal(p.cards[0].demo.onRequest,true);assert.match(p.cards[3].q,/beads/);
 assert.deepEqual(p.cards[0].prompts.map(p=>p.answer),['2','4']);
 assert.deepEqual(p.pages.map(p=>p.cards.length),[1,3]);
 assert.ok(p.cards.slice(1).every(c=>c.hideHelp&&!c.tip&&!c.prompts&&c.mat==='none'));
 assert.ok(!p.s.title.includes('ten'));assert.equal(p.s.items[0][3],true);
 const pair=notes.pair(p.cards[0]);
 assert.match(pair.example,/Move 2 .*remaining 3/);assert.match(pair.practice,/Move 2 .*remaining 4/);
 assert.match(pair.compare,/same number/);
});
test('Teacher questions and expected moves stay in the private key, never in students’ work or opening projection',()=>{
 const p=standard(),pair=notes.pair(p.cards[0]),html=digitalFile(p),paper=view.pages(p),key=view.pages(p,true);
 const session=teaching.begin(p),first=teaching.frame(session,p);
 assert.equal(first.q,p.cards[0].demo.q);assert.equal(first.proof,undefined);
 for(const text of [pair.ask,pair.practice,pair.example,pair.compare]){
  assert.ok(key.includes(view.safe(text)),text);
  for(const doc of [paper,html,teaching.board(first)])assert.ok(!doc.includes(view.safe(text)),text);
 }
 for(const c of p.cards){
  assert.ok(!html.includes(c.proof));assert.ok(!paper.includes(c.proof));assert.ok(key.includes(c.proof));
 }
 teaching.event(session,p,'model');assert.equal(teaching.frame(session,p).proof,p.cards[0].demo.proof);
 teaching.event(session,p,'next');assert.ok(!teaching.frame(session,p).proof);
 const a=s.editable(p.s);a.items[0][0]=7;
 const moved=s.plan(a),newGuide=notes.pair(moved.cards[0]);
 assert.match(newGuide.practice,/Move 3 .*remaining 3/);
 assert.doesNotMatch(newGuide.compare,/Begin at the same/);
 assert.ok(!view.pages(moved,true).includes(pair.practice));
});
test('Exact recognition respects unknown placement and can classify the mathematics of an authored story',()=>{
 const source=tiles();
 for(const [i,c] of source.cards.entries()){
  const match=paired.match(source,i);
  assert.equal(match.id,i===0||i===1||i===5||i===6?'groups':'share');
  const p=build(source,match);
  assert.equal(p.cards[0].math,c.math);assert.equal(p.cards[0].q,c.math);
  assert.ok(!JSON.stringify(p).includes('tiles'));assert.ok(!JSON.stringify(p).includes('trays'));
 }
 const lines=['3 + ? = 10','? + 3 = 10','4 * ? = 20','? * 4 = 20','? / 4 = 3','2000 + 341','38 + 7','99 + 1036'];
 const p=s.plan({...s.base('ten'),source:'own',lines:lines.join('\n'),example:''});
 assert.deepEqual(lines.map((_,i)=>paired.match(p,i)?.id||null),['ten','box','factor',null,'startDivide','wideAdd','trade',null]);
 assert.equal(paired.match(p,-1),null);
});
test('Writing, tips, private keys and existing worksheet metadata cannot enter a new sequence',()=>{
 const a=s.editable(standard().s),secret='PRIVATE-ORIGINAL';
 a.items[1]=[0,0,0,true,{id:'written',question:'Which group?',reason:secret,answer:secret,tip:secret,mat:'none'}];
 a.items[0][4].tip=secret;a.items[0][4].demo.explain=secret;a.title=secret;a.directions=secret;
 Object.assign(a,{size:'large',space:'grid',font:'mono',nameLine:false});
 const source=s.plan(a),before=JSON.stringify(source);
 assert.equal(paired.match(source,1),null);
 for(const target of [paired.start('parts'),paired.match(source,0)]){
  const p=build(source,target);assert.doesNotMatch(JSON.stringify(p),/PRIVATE-ORIGINAL/);
  assert.equal(p.s.size,'large');assert.equal(p.s.space,'grid');assert.equal(p.s.font,'mono');assert.equal(p.s.nameLine,false);
  assert.equal(p.s.copies,1);assert.equal(JSON.stringify(source),before);
 }
});
test('Every skill and range has meaningful comparisons, fresh questions, correct matching notes and a transfer story',()=>{
 const source=tiles();
 for(const id of ids)for(const level of [0,1]){
  const pool=math.pool(id,level);
  for(const pair of [pool[0],pool.at(-1),pool[Math.floor(pool.length/2)]]){
   const target={id,level,pair,style:1};
   const list=paired.choices(target);
   assert.ok(list.length,id);
   for(const {key,question} of list){
    const p=build(source,target,{focus:key});
    assert.equal(p.cards[0].math,math.make(id,pair).math);assert.equal(p.cards[0].q,math.make(id,pair,1).q);
    assert.equal(new Set(facts(p)).size,5);
    const [demo,guided,near,prior,last]=cards(p);
    assert.equal(guided.id,id);assert.equal(demo.id,id);assert.equal(last.id,id);assert.equal(near.id,id);
    assert.notEqual(prior.id,id);assert.notEqual(last.q,last.math);
    assert.ok(p.cards.every(c=>!s.examples.conflict(c,demo)));assert.equal(notes.pair(guided).compare,question);
    if(key!=='task')assert.equal(notes.shape(demo,key),notes.shape(guided,key));
    for(const text of Object.values(notes.pair(guided))){
     assert.ok(text&&typeof text==='string');assert.doesNotMatch(text,/undefined|NaN|Infinity/);
    }
    assert.ok(p.cards.slice(1).every(c=>!c.tip&&!c.prompts&&!c.options&&!c.counters&&!c.strips&&!c.jumps&&!c.blocks));
    assert.equal(guided.prompts.length,2);
   }
  }
 }
});
test('Fixed or uncertain ranges never widen silently. When possible offer a shorter plan',()=>{
 const source=tiles(),target={id:'groups',level:1,style:0,pair:[4,3],bounds:[[4,4],[3,4],[12,16]]};
 assert.throws(()=>build(source,target),/too few/);assert.throws(()=>build(source,target,{count:2}),/too few/);
 const one=build(source,target,{count:1});
 assert.equal(one.cards[0].demo.proof,'4 × 4 = 16');assert.equal(one.cards[0].proof,'4 × 3 = 12');
 assert.deepEqual(one.s.items[0][4].bounds,target.bounds);
 const frozen={...target,bounds:[[4,4],[3,3],[12,12]]};
 assert.equal(paired.choices(frozen).length,0);assert.throws(()=>build(source,frozen),/lesson limits/);
 const wide=build(source,frozen,{keep:false});
 assert.ok(wide.s.items.every(row=>!row[4].bounds));assert.equal(wide.cards[0].proof,'4 × 3 = 12');
 const group={...target,bounds:[[4,4],[2,9],[8,36]]};
 const plan=build(source,group);
 assert.ok([plan.cards[0].demo,...plan.cards.filter(c=>c.id==='groups')].every(c=>c.a===4&&c.b>=2&&c.b<=9));
});
test('Teacher choices are repeatable and preserved across saves, editing and moving questions',()=>{
 const source=tiles(),target=paired.match(source,2);
 const a=build(source,target,{focus:'b'}),b=build(source,target,{focus:'a'});
 assert.equal(a.cards[0].demo.b,3);assert.notEqual(a.cards[0].demo.n,3);
 assert.equal(b.cards[0].demo.a,18);assert.notEqual(a.code,b.code);
 const option={focus:'b',variation:1,mat:false,steps:false,display:'open',story:false,review:'half'};
 const p=build(source,target,option);assert.notEqual(p.cards[0].demo.proof,a.cards[0].demo.proof);
 assert.equal(p.cards[0].mat,'none');assert.ok(!p.cards[0].prompts&&!p.cards[0].demo.onRequest);
 assert.equal(p.cards[2].id,'half');assert.equal(p.cards[3].q,p.cards[3].math);
 assert.deepEqual(p,build(source,target,option));
 const loaded=s.restore(JSON.parse(JSON.stringify(p.s)));
 assert.equal(s.plan(loaded).code,p.code);
 assert.deepEqual(notes.pair(s.plan(s.edit(loaded,'move',0,2)).cards[2]),notes.pair(p.cards[0]));
 const few=build(source,target,{count:2});assert.equal(few.cards.length,2);assert.equal(few.cards[1].step,'turn');
 for(const options of [{count:3},{count:0},{review:'share'},{focus:'x'},{focus:'__proto__'},{steps:'yes'},{variation:-1},{display:'key'}]){
  assert.throws(()=>build(source,target,options));
 }
 assert.throws(()=>build(source,{...target,pair:[19,4]}));
 assert.throws(()=>build(source,{...target,id:'__proto__'}));
});
test('Changing the cue or using the return reader never marks a learner or imports a response',()=>{
 const plan=standard(),a=reader.createPractice(plan,[0,1,3],'guided');
 assert.ok(!a.items.some(t=>t[4].demo));
 assert.deepEqual(s.plan(a).cards.map(c=>c.q),[0,1,3].map(i=>plan.cards[i].q));
 const start=teaching.begin(plan);teaching.rate(start,'guided');
 assert.deepEqual(teaching.targets(start),[]);
 teaching.event(start,plan,'next');teaching.rate(start,'guided');
 assert.deepEqual(teaching.targets(start),[0]);
 assert.equal(teaching.sequence(start).filter(e=>e.kind==='later').length,1);
 assert.ok(!JSON.stringify(paired.build(plan,paired.match(plan,0))).includes('guided'));
});
