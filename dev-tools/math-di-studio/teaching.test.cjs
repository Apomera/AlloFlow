'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const lessons=require('./lessons.cjs'),math=require('./worksheet_math.js'),view=require('./worksheet_view.js');
const sheets=require('./worksheet_engine.js')(lessons,math),digital=require('./digital_sheet.js');
const pictures=require('./teaching_visual.js');
const teach=require('./worksheet_teaching.js')(math,view,digital,pictures);
const plan=(extra={})=>sheets.plan(sheets.generate({...sheets.base('unbundle'),...extra}));
const order=s=>teach.sequence(s).map(teach.key);
const moveTo=(s,label)=>assert.equal(teach.jump(s,order(s).indexOf(label)),true);
const own={id:'own',line:'? + 7 = 19',unit:'',tip:'What is missing?',mat:'box'};
const written={id:'written',question:'What is another way to make 15?',answer:'SECRET RESPONSE',reason:'PRIVATE reason',mat:'blocks',blockStart:15,
 tip:'First count the loose ones.',prompts:[{q:'How many groups?',answer:'CONFIDENTIAL step'},{q:'What did you notice?',answer:''}]};
const authored=(...items)=>sheets.plan({...sheets.base('bridge'),title:'TEACHER PLAN',directions:'PRIVATE DIRECTIONS',support:'plain',
 count:items.length,items:items.map(m=>[0,0,0,true,m])});

test('The teaching sequence belongs to one displayed version. No observations or retries change a worksheet',()=>{
 const all=sheets.versions(sheets.generate({...sheets.base('bridge'),review:'share',count:6,copies:3})),original=JSON.stringify(all);
 assert.equal(all.length,3);
 for(const p of all){
  assert.deepEqual(order(teach.begin(p)),['example/-1',...p.cards.map((_,i)=>'first/'+i)]);
  const s=teach.begin(p,[1,4]);
  assert.deepEqual(order(s),['first/1','first/4']);
  assert.equal(teach.frame(s,p).q,p.cards[1].q);
  teach.rate(s,'again');teach.event(s,p,'next');teach.rate(s,'guided');
  assert.equal(teach.frame(s,p).q,p.cards[4].q);
  assert.deepEqual(teach.targets(s),[1,4]);
  assert.deepEqual(order(s),['first/1','first/4','break/-1','later/1','later/4']);
  for(const bad of [[],[6],[-1],[1,1],[2,1],[1.5],['2']])assert.throws(()=>teach.begin(p,bad),/Select one/);
  assert.equal(teach.jump(s,999),false);
 }
 assert.equal(JSON.stringify(all),original);
});
test('Rechecks count original questions, separate later marks, and never schedule a retry loop',()=>{
 const p=plan({count:5}),s=teach.begin(p);
 teach.rate(s,'again');assert.deepEqual(teach.targets(s),[]);
 for(let i=0;i<5;i++){
  moveTo(s,'first/'+i);teach.rate(s,i%2?'again':'guided');
  assert.equal(teach.current(s).index,i);
 }
 const expected=['example/-1','first/0','first/1','first/2','later/0','first/3','later/1','first/4','later/2','break/-1','later/3','later/4'];
 assert.deepEqual(order(s),expected);
 moveTo(s,'later/0');teach.rate(s,'ready');teach.repeat(s,false);
 assert.deepEqual(s.notes[0],{first:'guided',later:'ready',repeat:true,reached:true});
 moveTo(s,'first/0');teach.repeat(s,false);assert.deepEqual(order(s),expected);
 moveTo(s,'later/4');teach.rate(s,'again');teach.event(s,p,'next');
 assert.equal(teach.current(s).kind,'later');assert.deepEqual(order(s),expected);
 moveTo(s,'first/1');teach.rate(s,'');assert.equal(order(s).includes('later/1'),false);
 moveTo(s,'first/3');teach.repeat(s,false);
 assert.deepEqual(teach.targets(s),[0,2,3,4]);
 moveTo(s,'break/-1');assert.match(teach.frame(s,p).q,/break/);
 teach.rate(s,'ready');assert.deepEqual(teach.targets(s),[0,2,3,4]);
});
test('Manual return and automatic response flags work with a one-question sheet',()=>{
 const p=plan({support:'plain',count:1}),s=teach.begin(p);
 teach.rate(s,'ready');assert.deepEqual(teach.targets(s),[]);
 teach.repeat(s,true);assert.deepEqual(order(s),['first/0','break/-1','later/0']);assert.deepEqual(teach.targets(s),[0]);
 teach.repeat(s,false);assert.deepEqual(order(s),['first/0']);
 for(const invalid of ['constructor','all',true,'toString'])teach.rate(s,invalid);
 assert.equal(s.notes[0].first,'ready');
 teach.event(s,p,'model');teach.rate(s,'again');teach.event(s,p,'next');
 assert.equal(teach.current(s).kind,'break');teach.event(s,p,'next');
 assert.equal(teach.current(s).kind,'later');
 assert.equal(s.part,0);assert.equal(teach.frame(s,p).proof,undefined);
});

test('Every generated skill has synchronized steps and picture states without hidden solutions',()=>{
 for(const {id} of lessons)for(const level of [0,1]){
  const pool=math.pool(id,level);
  for(const [style,pair] of [pool[0],pool[Math.floor(pool.length/2)],pool.at(-1)].entries()){
   const card=math.make(id,pair,style),p={cards:[card],s:{support:'tools'}},s=teach.begin(p);
   const step=act=>{teach.event(s,p,act);return teach.frame(s,p)};
   assert.equal(teach.current(s).kind,'first');assert.equal(teach.script(card).steps.length,2);
   assert.ok(teach.script(card).repair);assert.ok(teach.script(card).check);
   const raw=teach.frame(s,p);
   assert.equal(raw.q,card.q);assert.equal(raw.art,undefined);assert.equal(raw.proof,undefined);
   const cue=step('more');assert.equal(cue.guide,card.cue);assert.match(cue.art,/role="img" aria-label="[^"]+"/);
   for(const [i,item] of math.prompts(card).entries()){
    const asked=step('more');assert.equal(asked.guide,item.q);assert.equal(asked.answer,undefined);
    assert.equal(asked.art,pictures.draw(card,i));assert.equal(asked.proof,undefined);
    const shown=step('more');assert.equal(shown.answer,item.answer);
    assert.equal(shown.art,pictures.draw(card,i+1));assert.equal(shown.proof,undefined);
    const signal=step('signal');assert.equal(signal.guide,item.q);assert.equal(signal.respond,true);
    assert.ok(!('answer' in signal));assert.equal(signal.art,asked.art);
    step('more');
   }
   const last=step('more');assert.equal(last.proof,card.proof);assert.equal(last.method,card.method);
   assert.equal(last.art,pictures.draw(card,3));assert.doesNotMatch(teach.board(last),/undefined|NaN|Infinity|<script/i);
   assert.ok(!('proof' in step('signal')));step('model');
   assert.deepEqual(step('pause'),{paused:true});assert.deepEqual(step('next'),{paused:true});
   assert.equal(step('pause').proof,card.proof);assert.equal(step('pictures').art,undefined);
   assert.equal(step('together').guide,card.cue);assert.equal(step('retry').guide,undefined);
   step('clean');assert.deepEqual(teach.frame(s,p),raw);
  }
 }
});
test('Pictures distinguish a given, an exchanged ten, a group and a completed solution',()=>{
 const svg=(id,a,b,k)=>pictures.draw(math.make(id,[a,b]),k);
 assert.match(svg('unbundle',32,5,0),/Start. 3 tens and 2 ones/);
 assert.match(svg('unbundle',32,5,1),/Open one ten. one rod, one rod and 12 ones/);
 assert.match(svg('unbundle',32,5,2),/2 tens and 12 ones/);
 assert.match(svg('unbundle',32,5,3),/2 tens and 7 ones left. 5 crossed out/);
 assert.match(svg('trade',19,2,1),/1 ten and 11 ones/);
 assert.match(svg('trade',19,2,2),/2 tens and 1 one/);
 assert.match(svg('groups',5,4,1),/1 row with 4 in each/);
 assert.match(svg('share',24,6,2),/18 still to share/);
 assert.match(svg('fraction',16,3,3),/4 rows with 4 in each. Count 3 rows/);
 assert.match(svg('tenths',8,2,2),/8 of 10 columns shaded/);
 assert.match(svg('line',3,4,1),/Move right 1 space to 4/);
 assert.match(svg('line',3,4,2),/3 jumps left/);
 assert.match(svg('line',3,4,3),/4 spaces to 7/);
 for(const id of sheets.blockSkills){
  const pair=math.pool(id,1).at(-1),card={...math.make(id,pair),blocks:{start:pair[0]}};
  const result=pictures.draw(card,3).match(/(\d+) tens? and (\d+) ones?/);
  assert.equal(+result[1]*10+ +result[2],card.n,id+' '+pair);
 }
});
test('Authored step answers, free responses, key explanations and teacher labels stay private across every reveal',()=>{
 const p=authored(written,{...written,options:['<img onerror=1>','Orange','Green'],correct:[0,2],multiple:true},
  {...own,prompts:written.prompts});
 const s=teach.begin(p);
 for(let i=0;i<p.cards.length;i++){
  const c=p.cards[i];
  moveTo(s,'first/'+i);teach.rate(s,'guided');
  assert.equal(teach.script(c).steps[0].answer,'CONFIDENTIAL step');
  if(c.written)assert.ok(!teach.moves(c).some(m=>m.kind==='solution'));
  for(const action of ['clean','more','more','more','more','more','model','together','words','signal','retry','large','words']){
   teach.event(s,p,action);
   const f=teach.frame(s,p),html=teach.board(f);
   for(const result of [JSON.stringify(f),html]){
    assert.doesNotMatch(result,/SECRET|TEACHER PLAN|CONFIDENTIAL|PRIVATE|correct|guided|notes/);
   }
   if(c.written)for(const item of ['answer','proof','method'])assert.ok(!(item in f));
   assert.doesNotMatch(html,/<img|<script|<input|<iframe/);
   if(c.multiple&&f.options){assert.equal(f.choice,'Select all that apply');assert.match(html,/&lt;img|less than img/)}
  }
 }
 const w=authored({...written,mat:'counters',blockStart:undefined,counterGroups:3,counterStock:18});
 const x=teach.begin(w);teach.event(x,w,'more');
 assert.match(teach.frame(x,w).art,/18 counters. 3 rows/);
});
test('A custom prompt may be asked but its written key is never part of the public steps',()=>{
 const s=sheets.editable(sheets.generate(sheets.base('trade')));
 const t=s.items[0];t[3]=true;t[4].prompts=written.prompts;
 const p=sheets.plan(s),c=p.cards[0];
 assert.ok(c.customPrompts);assert.deepEqual(teach.moves(c).map(m=>m.kind),['plain','hint','prompt','prompt','solution']);
 const round=teach.begin(p);moveTo(round,'first/0');
 for(let i=0;i<3;i++)teach.event(round,p,'more');
 assert.equal(teach.frame(round,p).art,pictures.draw(c,0));
 assert.doesNotMatch(JSON.stringify(teach.frame(round,p)),/CONFIDENTIAL/);
});
