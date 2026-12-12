'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const S=require('./strip_model.js'),F=require('./fraction_tasks.js'),math=require('./worksheet_math.js');
const view=require('./worksheet_view.js'),digital=require('./digital_sheet.js'),skills=require('./lessons.cjs');
const sheets=require('./worksheet_engine.js')(skills,math),L=sheets.lessons,reader=require('./worksheet_return.js')(sheets,view,digital);
const teaching=require('./worksheet_teaching.js')(math,view,digital,require('./teaching_visual.js'));
const row=(parts,given=0,locked=false)=>({parts,given,locked});
const rows=[row(3,1,true),row(6)];
const item=(strips=rows)=>[0,0,0,true,{id:'written',mat:'strips',strips,question:'Match the length on strip A.',
 tip:'Start at the same end.',answer:'PRIVATE ANSWER',reason:'PRIVATE STEPS'}];
const setup=(strips=rows)=>sheets.restore({...sheets.base('bridge'),support:'plain',count:1,items:[item(strips)],
 digital:{single:true,work:'optional',contrast:false,aids:'ask'}});
const saved=(plan,mat,tools=['mat'])=>'<template id="math-work">'+JSON.stringify({format:'math-work/1',name:'Synthetic',date:'',version:1,
 code:plan.code,support:digital.supportId(plan,view),rows:[{answer:'',steps:'',parts:[],help:false,mat,tools}]})+'</template>';
const student=plan=>digital.file(plan,view,{css:'',hash:'',player:''});

test('A strip mat leaves space for work, keeps the given portion fixed and represents deliberate zero separately',()=>{
 for(const bad of [null,{},[null],[],[row(2),row(2),row(2)],[row(1)],[row(3.5)],[row(13)],[row(4,-1)],
  [row(4,'2')],[row(4,5)],[row(3,3)],[row(3,1,true)],[row(3,0,true),row(5,5)],[row(3,2,'yes')]])assert.throws(()=>setup(bad));
 assert.equal(S.capacity(rows[0]),0);assert.equal(S.capacity(row(10,4)),6);
 assert.deepEqual(S.config([row(4,4),row(3)]),[row(4,4,true),row(3)]);
 const plan=sheets.plan(setup()),read=(value,tools)=>reader.read(saved(plan,value,tools),[plan]).rows[0];
 const untouched=read([''],[]),zero=read(['[0,0]']);
 assert.equal(untouched.shading,null);assert.equal(untouched.usedMat,false);assert.equal(untouched.opened,false);
 assert(zero.usedMat&&zero.blank&&zero.opened);assert.deepEqual(zero.shading,[0,0]);
 assert.throws(()=>read(['[0,0]'],[]),/unreadable/);
 assert.deepEqual(read(['[0,6]']).shading,[0,6]);
 for(const mat of [[],['',''],[[]],[null],['[0]'],['[0,0,0]'],['[1,0]'],['[-1,2]'],['[0,7]'],['[0,0.9]'],
  ['[0,-0]'],['[0, 2]'],['[0,null]'],['[0,"2"]'],['<svg>'],['{"a":0}']])assert.throws(()=>read(mat),/unreadable/);
 assert.equal(S.decode([row(4,2)],'[3]'),undefined);
 assert.equal(S.encode(null),'');assert.deepEqual(S.decode([row(12),row(12)],'[12,12]'),[12,12]);
});
test('Equal-length wholes and exact endpoint comparisons across all allowed pairs of partitions',()=>{
 let checked=0;
 for(let p=2;p<=12;p++)for(let q=2;q<=12;q++){
  const bars=[row(p),row(q)];
  for(let a=0;a<=p;a++)for(let b=0;b<=q;b++){
   const description=S.align(bars,[a,b]);
   assert.match(description,a/p===b/q?a===0?/empty/:/same point/:a/p>b/q?/strip A reaches/:/strip B reaches/);
   const state=S.decode(bars,S.encode([a,b]));assert.deepEqual(state,[a,b]);
   assert.equal(S.ratio(bars[0],a),a+'/'+p);checked++;
  }
 }
 assert.equal(checked,7744);
 const diagram=S.graphic(rows,[0,2],true);
 assert.match(diagram,/1 of 3 equal parts/);assert.match(diagram,/2 of 6 equal parts/);
 assert.equal((diagram.match(/width="504" height="46" fill="none"/g)||[]).length,2);
 assert.equal((diagram.match(/stroke-dasharray/g)||[]).length,1);
 assert.equal((S.graphic(rows,[0,1],true).match(/stroke-dasharray/g)||[]).length,2);
});

test('All worksheet-only fraction problems keep the same mathematics across notation, both stories, steps and model',()=>{
 assert.equal(skills.length,18);assert.equal(math.allSkills(skills).length,39);
 const all=math.allSkills(skills);assert.deepEqual(math.allSkills(all),all);
 const seen=new Set();
 for(const id of sheets.stripSkills)for(const level of [0,1])for(const [a,b] of math.pool(id,level)){
  const c=math.make(id,[a,b]);seen.add(c.math);
  const relation=2*a<b?'<':2*a===b?'=':'>';
  assert.equal(c.n,id==='makeWhole'?b-a:id==='equivalent'?a*2:relation);
  if(c.rank)assert.equal(c.rank,2+Math.sign(2*a-b));
  assert.equal(math.prompts(c).length,2);
  assert.doesNotMatch(c.reading,/□|undefined|NaN/);
  if(c.rank)assert.match(c.reading,/less than, equal to, or greater than/);
  for(const style of [1,2]){
   const story=math.make(id,[a,b],style);
   assert.equal(story.proof,c.proof);assert.equal(story.n,c.n);
   assert.notEqual(story.q,c.math);assert(story.q.includes(a+'/'+b));
   assert.deepEqual(F.layout(story),F.layout(c));
  }
  const layout=F.layout(c),steps=F.steps(c),last=steps.at(-1);
  assert.deepEqual(S.config(layout),layout);
  assert.equal(steps.length,4);assert.equal(c.stripTask,id);
  assert.deepEqual(S.decode(layout,S.encode(last.values)),last.values);
  if(id==='makeWhole')assert.equal(layout[0].given+last.values[0],b);
  else{
   const [u,v]=layout,da=(last.values[0]+u.given)*v.parts,db=(last.values[1]+v.given)*u.parts;
   assert.equal(Math.sign(da-db),id==='equivalent'?0:Math.sign(2*a-b));
  }
  for(let stage=0;stage<4;stage++){
   const html=F.picture(c,stage);
   assert.match(html,/role="img" aria-label=/);assert.doesNotMatch(html,/undefined|NaN|Infinity/);
  }
 }
 assert.equal(seen.size,157);
});
test('Shared planner and six versions keep exact denominator limits, varied answers, and independent rows free of the mat',()=>{
 for(const id of sheets.stripSkills)for(const level of [0,1]){
  const d={...L.defaults(id,level),copies:6,shared:false,steps:true,answers:3,optional:true};
  const s=L.build(d);
  assert.equal(L.suggested(id),'strips');assert.equal(L.settings(s).mat,'strips');
  for(const p of sheets.versions(s)){
   const [first]=p.cards;assert(first.strips);assert.equal(p.model.stripTask,id);
   assert.equal(new Set([p.model,...p.cards].map(c=>c.math)).size,6);
   assert.equal(digital.aids(p,0,view).tool,'strips');
   assert.equal(view.support(first,0,p).tool,'strips');
   assert.deepEqual(first.strips,F.layout(first));
   for(const c of p.cards.slice(0,2))assert(c.strips&&c.prompts.length===2&&c.options[c.correct[0]]===String(c.n));
   assert(p.cards.slice(2).every(c=>!c.strips&&!c.prompts&&!c.options));
   assert.equal(sheets.plan(sheets.restore(p.s)).code,p.code);
  }
 }
 const d=L.defaults('compareHalf');d.bounds[1]=[12,12];d.bounds[2]=[3,3];d.exit=0;
 const p=sheets.plan(L.build(d));assert.equal(L.summarize(d).capacity,5);
 assert([p.model,...p.cards].every(c=>c.b===12&&c.n==='>'));
 assert.match(L.describe(d.skill,d.level,d.bounds,['Numerator','Denominator','Relation']),/greater than one half/);
 assert.throws(()=>L.build({...d,exit:1}),/distinct/);
 const r=reader.createPractice(p,[0,1],'fresh');
 assert(sheets.plan(r).cards.every(c=>c.b===12&&c.n==='>'&&!c.strips));
});
test('Two or three comparison signs or a word response, with no fourth invented sign or numeric keypad',()=>{
 for(const count of [0,2,3,4]){
  const s=sheets.generate({...sheets.base('compareHalf'),choiceCount:count,count:12,format:'math',support:'plain'});
  const p=sheets.plan(s),html=student(p);
  assert.doesNotMatch(html,/inputmode="numeric"|missing number|undefined|NaN/);
  assert.match(html,/Compare .*? with one half/);
  for(const c of p.cards){
   if(!count){assert(!c.options);continue}
   assert.equal(new Set(c.options).size,Math.min(3,count));
   assert.equal(c.options[c.correct[0]],c.n);assert(c.options.every(x=>['<','=','>'].includes(x)));
   assert(view.keyAnswer(c).includes(c.signName));
  }
  if(count)assert.match(view.pages(p),/aria-label="A · (?:less than|greater than|equal to)"/);
  else assert.match(html,/Use &lt;, =, &gt; or words/);
 }
});

test('Different fraction names for the same length stay out of the next prompt when other lengths are available',()=>{
 assert.equal(F.family('equivalent',[1,2]),F.family('equivalent',[2,4]));
 for(let seed=1;seed<=50;seed++){
  const d=L.defaults('equivalent',0);d.seed=seed;
  const simple=sheets.generate({...sheets.base('equivalent'),level:0,count:5,seed});
  for(const setup of [simple,L.build(d)]){
   const p=sheets.plan(setup),cards=[p.model,...p.cards];
   assert.equal(new Set(cards.map(L.family)).size,cards.length);
   for(const c of cards)assert(!cards.some(other=>other.a===c.n&&other.b===2*c.b));
  }
 }
 const d=L.defaults('compareHalf');
 d.bounds[2]=[2,2];
 assert(sheets.plan(L.build(d)).cards.every(c=>c.n==='='));
});
test('Generated answer sets always offer a distinct alternative and honor the selected count for each equation and story',()=>{
 for(const id of sheets.stripSkills)for(const level of [0,1])for(const pair of math.pool(id,level))for(const style of [0,1,2]){
  const base={...sheets.base(id),support:'plain',count:1,level,items:[[...pair,style,true,{id,level,mat:'auto',tip:''}]]};
  for(const count of [2,3,4]){
   const c=sheets.plan({...base,choiceCount:count}).cards[0];
   assert.equal(new Set(c.options).size,c.rank?Math.min(3,count):count);
   assert.equal(c.options[c.correct[0]],String(c.n));
   assert(c.options.every(value=>c.rank||Number(value)>=0));
  }
 }
});
test('Classroom reveals stop at the requested stage and omit teacher-only keys for custom strips',()=>{
 for(const id of sheets.stripSkills){
  const p=sheets.plan(reader.stripStart(id));
  const current=teaching.begin(p),steps=teaching.moves(p.model);
  assert.equal(teaching.frame(current,p).art,undefined);
  const guide=teaching.script(p.model);assert(guide.cue&&guide.repair&&guide.check);
  steps.forEach((step,i)=>{
   current.part=i;
   const f=teaching.frame(current,p);
   assert.equal(!!f.proof,step.kind==='solution');
   if(step.kind==='hint')assert.equal(f.art,F.picture(p.model,0));
   if(step.kind==='shown')assert.equal(f.art,F.picture(p.model,step.number));
   if(step.kind==='solution')assert.equal(f.art,F.picture(p.model));
   assert.match(teaching.board(f),/fraction-notation/);
  });
  teaching.event(current,p,'words');
  assert.doesNotMatch(teaching.board(teaching.frame(current,p)),/fraction-notation/);
 }
 const plan=sheets.plan(setup()),c=plan.cards[0],s=teaching.begin(plan);
 for(const [i] of teaching.moves(c).entries()){
  s.part=i;const f=teaching.frame(s,plan);
  assert.doesNotMatch(teaching.board(f),/PRIVATE/);
 }
});
test('Teacher-defined shading and partitions travel together, with no student work or private key in the next practice file',()=>{
 const plan=sheets.plan(setup()),html=student(plan),c=plan.cards[0];
 assert.match(html,/strip-board/);assert.match(html,/My shaded parts/);
 assert.doesNotMatch(html,/PRIVATE|Synthetic|teacher key|stripQuestion|worksheet\/10/i);
 assert.doesNotMatch(view.pages(plan),/PRIVATE/);assert.match(view.pages(plan,true),/PRIVATE ANSWER/);
 const work=saved(plan,['[0,2]']),response=reader.read(work,[plan]).rows[0];
 assert.match(reader.stripQuestion(c,response),/shaded lengths/);
 for(const other of [[row(3),row(6)],[row(3,1),row(6)],[row(4,1,true),row(8)]]){
  const changed=sheets.plan(setup(other));
  assert.notEqual(plan.code,changed.code);assert.notEqual(digital.supportId(plan,view),digital.supportId(changed,view));
  assert.throws(()=>reader.read(work,[changed]),/match/);
 }
 for(const mode of ['request','guided','alone']){
  const again=sheets.plan(reader.createPractice(plan,[0],mode));
  assert.deepEqual(again.cards[0].strips,mode==='alone'?undefined:rows);
  assert.doesNotMatch(student(again),/PRIVATE|Synthetic|value="\[0,2\]"/);
 }
 const other=sheets.edit(plan.s,'duplicate',0);other.items[0][4].strips[0].parts=5;
 assert.equal(other.items[1][4].strips[0].parts,3);
});
test('Mat choices, on-demand help, paper defaults and setup upgrades agree on which strips to show',()=>{
 const original=sheets.generate({...sheets.base('equivalent'),support:'tools'});
 for(const [stripMode,count] of [['off',4],['first',1],['all',4],['never',0],['together',0]]){
  const p=sheets.plan({...original,stripMode});
  assert.equal(p.cards.filter(c=>c.strips).length,count);
  assert.equal(p.cards.filter((c,i)=>view.support(c,i,p).tool==='strips').length,count);
  assert.equal(p.cards.filter((c,i)=>digital.aids(p,i,view).tool==='strips').length,count);
 }
 const old={...reader.jumpStart('bridge'),version:'alloflow-math-worksheet/9'};
 assert.equal(sheets.plan(old).code,sheets.plan(reader.jumpStart('bridge')).code);
 assert.throws(()=>sheets.restore({...old,stripMode:'first'}));
 assert.throws(()=>sheets.restore({...original,version:old.version}));
 assert.throws(()=>sheets.restore({...setup(),version:old.version}));
 assert.throws(()=>sheets.restore({...old,jumpMode:'never'}));
 const fade=sheets.plan({...original,support:'plain',digital:{single:true,work:'optional',contrast:false,aids:'fade'}});
 assert.equal(digital.aids(fade,1,view).tool,'strips');assert.equal(digital.aids(fade,1,view).optional,true);
 assert.equal((student(fade).match(/class="strip-board/g)||[]).length,4);
});
