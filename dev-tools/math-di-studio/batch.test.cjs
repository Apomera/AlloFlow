'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const math=require('./worksheet_math.js'),view=require('./worksheet_view.js'),digital=require('./digital_sheet.js');
const skills=require('./lessons.cjs'),s=require('./worksheet_engine.js')(skills,math),L=s.lessons;
const batch=require('./worksheet_batch.js')(s,math),reader=require('./worksheet_return.js')(s,view,digital);
const question=()=>[0,0,0,true,{id:'written',question:'Which expressions match?',reading:'Which expressions match the shaded length?',
 options:['Two fourths','Two eighths','One half'],correct:[0,2],multiple:true,reason:'PRIVATE explanation',
 tip:'SECRET guidance',mat:'strips',strips:[{parts:4,given:2,locked:true},{parts:8,given:0,locked:false}],
 prompts:[{q:'SECRET step',answer:'SECRET key'}]}];
const equation=()=>[0,0,0,true,{id:'own',line:'7 + 4 | How many birds now?',unit:'birds',tip:'Fill a ten.',
 mat:'jumps',jumps:{min:0,max:20,by:1,start:7}}];
const sheet=(...items)=>s.restore({...s.base('bridge'),items,count:items.length,support:'plain',choiceCount:3,
 digital:{single:true,work:'optional',contrast:false,aids:'fade'}});
const adjust=(source,ids,patch)=>batch.build(source,ids,{action:'adjust',...patch}).setup;
const build=(raw,ids,action,options)=>batch.build(raw,ids,{action,...options});
const student=p=>digital.file(p,view,{css:'',hash:'',player:''});
const all=s=>s.items.map((_,i)=>i);
test('Selection is atomic, ordered by original position and independent of input objects',()=>{
 const old=s.generate({...s.base('groups'),review:'share',count:8}),saved=structuredClone(old);
 const {changes,setup}=batch.build(old,[4,1,4],{action:'adjust',phase:'exit',help:'hide'});
 assert.deepEqual(changes,[{from:1,to:1},{from:4,to:4}]);
 assert.deepEqual(s.plan(setup).cards.map(c=>c.q),s.plan(old).cards.map(c=>c.q));
 assert.deepEqual(s.plan(setup).cards.flatMap((c,i)=>c.hideHelp?[i]:[]),[1,4]);
 assert.equal(setup.items[4][4].id,'share');assert.equal(setup.items[4][4].step,'exit');
 assert.equal(adjust(setup,[4],{phase:'exit',help:'hide'}),null);
 for(const ids of [null,[],[-1],[0,8],[0.5],['0']])assert.throws(()=>build(old,ids,'copy'));
 for(const bad of [{action:'other'},{action:'copy',before:9},{action:'adjust',phase:'xyz'},
  {action:'adjust',choices:1},{action:'adjust',style:4},{action:'adjust',style:'3'},{action:'adjust',steps:'written'}])
  assert.throws(()=>batch.build(old,[1],bad));
 assert.deepEqual(old,saved);
});
test('Pause respects written choices, protects the answer key and restores the exact private configuration',()=>{
 const a=sheet(question(),equation()),b=adjust(a,[0,1],{help:'hide'}),p=s.plan(b);
 assert.deepEqual(p.cards[0].options,a.items[0][4].options);
 assert.deepEqual(p.cards[0].correct,[0,2]);assert.ok(p.cards[0].multiple);
 assert.ok(!p.cards[1].options&&p.cards[0].customPrompts);
 for(const [i,c] of p.cards.entries()){
  assert.ok(!c.prompts&&!c.jumps&&!c.strips&&!c.tip);
  assert.equal(view.support(c,i,p).tool,'none');
  assert.equal(digital.aids(p,i,view).tool,'none');assert.equal(digital.aids(p,i,view).tip,'');
 }
 for(const file of [view.file(p,false,''),student(p)]){
  assert.doesNotMatch(file,/SECRET|PRIVATE|Fill a ten/);
  assert.match(file,/Two fourths/);assert.match(file,/Two eighths/);
 }
 assert.match(view.file(p,true,''),/PRIVATE explanation/);
 const reloaded=s.restore(JSON.parse(JSON.stringify(b)));
 assert.deepEqual(adjust(reloaded,[0,1],{help:'show'}),a);
 assert.equal(student(s.plan(adjust(b,[0,1],{help:'show'}))),student(s.plan(a)));
});
test('Guided retries recover saved prompts and custom mats, other retries do not leak them',()=>{
 const p=s.plan(adjust(sheet(question(),equation()),[0,1],{help:'hide'}));
 for(const mode of ['guided','request']){
  const next=s.plan(reader.createPractice(p,[0,1],mode));
  assert.equal(next.cards[0].tip,'SECRET guidance');
  assert.deepEqual(next.cards[0].prompts,question()[4].prompts);
  assert.deepEqual(next.cards[0].strips,question()[4].strips);
  assert.deepEqual(next.cards[1].jumps,equation()[4].jumps);
  assert.equal(next.cards[1].options.length,3);
  assert.equal(digital.aids(next,0,view).optional,mode==='request');
 }
 const bare=s.plan(reader.createPractice(p,[0,1],'alone'));
 assert.doesNotMatch(student(bare),/SECRET|PRIVATE|Fill a ten/);
 assert.ok(!bare.cards[1].options&&!bare.cards[1].jumps);
 assert.equal(bare.cards[0].options.length,3);
 const explicit=s.plan(reader.createPractice(p,[1],'alone',[],'2'));
 assert.equal(explicit.cards[0].options.length,2);
});
test('Pausing help survives worksheet defaults, revisions, later versions and the lock on authored steps',()=>{
 const a=s.editable(s.generate({...s.base('bridge'),copies:3,promptMode:'all',jumpMode:'all',choiceCount:3,
  digital:{single:false,contrast:false,work:'optional',aids:'fade'}}));
 a.items[0][3]=true;a.items[0][4].prompts=[{q:'Try grouping.',answer:'10'}];
 const b=adjust(a,[0,1],{help:'hide'});
 for(const [i,p] of s.versions(b).entries()){
  const before=s.versions(a)[i];
  assert.deepEqual(p.model,before.model);
  assert.deepEqual(p.cards.map(c=>c.math),before.cards.map(c=>c.math));
  assert.deepEqual(p.cards.slice(2),before.cards.slice(2));
  assert.ok(p.cards[0].customPrompts&&!p.cards[0].prompts&&!p.cards[0].options);
  assert.doesNotMatch(view.pages(p,false,true),/Keep problem 1"/);
  assert.equal(digital.aids(p,1,view).tool,'none');
  assert.equal(digital.aids(p,2,view).tool,'jumps');
 }
 assert.deepEqual(adjust(b,[0,1],{help:'show'}),s.restore(a));
 assert.ok(s.rebuild(b,{...s.base('groups')}).items[1][4].hideHelp);
 const old={...b,version:'alloflow-math-worksheet/10'};
 assert.throws(()=>s.restore(old));assert.deepEqual(s.restore({...s.restore(a),version:old.version}),s.restore(a));
 for(const value of ['false',0,{},null]){const bad=structuredClone(b);bad.items[0][4].hideHelp=value;assert.throws(()=>s.restore(bad))}
});
test('Customize combines labels, story type, choices and steps without overwriting teacher text or numbers',()=>{
 const a=s.editable(s.generate({...s.base('compareHalf'),count:2,support:'plain'}));a.count+=2;
 a.items.push(question(),equation());
 const b=adjust(a,all(a),{choices:4,style:2,help:'guide',phase:'together',steps:'skill'});
 const p=s.plan(b);
 assert.ok(p.cards.every(c=>c.step==='together'));
 for(const [i,c] of p.cards.slice(0,2).entries()){
  assert.equal(c.options.length,3);assert.equal(b.items[i][2],2);
  assert.equal(c.options[c.correct[0]],c.n);assert.ok(c.prompts&&c.strips&&c.tip);
 }
 assert.deepEqual(p.cards[2].prompts,question()[4].prompts);assert.deepEqual(p.cards[2].correct,[0,2]);
 assert.equal(p.cards[3].q,'How many birds now?');assert.equal(p.cards[3].options.length,4);
 const after=s.plan(adjust(b,all(b),{phase:'none',choices:'default',steps:'off'}));
 assert.equal(after.cards[2].tip,'SECRET guidance');assert.equal(after.cards[2].prompts[0].q,'SECRET step');
 assert.ok(!after.cards[0].step&&!after.cards[0].options&&!after.cards[0].prompts);
});
test('New numbers respect kept problems, bounds, reverse facts and written steps',()=>{
 const d=L.defaults('groups');d.bounds[0]=[4,4];d.bounds[2]=[8,40];d.turn=1;d.copies=3;
 const a=L.build(d);a.items[0][4].prompts=[{q:'How many groups?',answer:'4'}];
 const count=a.items.push(question());a.count=count;
 const {setup,changes,skipped}=build(a,all(a),'fresh');
 assert.deepEqual(skipped.map(r=>r.i),[0,1,4]);assert.deepEqual(changes.map(r=>r.from),[2,3]);
 const p=s.plan(a),q=s.plan(setup),reserved=new Set([...p.cards,p.model].map(L.identity));
 for(const {from} of changes){
  const c=q.cards[from];assert.ok(!reserved.has(L.identity(c)));reserved.add(L.identity(c));
  assert.equal(c.a,4);assert.ok(c.n>=8&&c.n<=40);
 }
 assert.deepEqual(setup,build(a,all(a),'fresh').setup);
 const locked=build(setup,all(a),'keep').setup;
 assert.ok(locked.items.every(t=>t[3]));
 const released=build(locked,all(a),'release').setup;
 assert.deepEqual(released.items.map(t=>t[3]),[true,false,false,false,true]);
 assert.ok(s.versions(released).every(x=>x.cards[0].q===q.cards[0].q));
});
test('Parallel practice reuses only mathematics and style and leaves every original in place',()=>{
 const a=s.editable(s.generate({...s.base('bridge'),count:3,choiceCount:4,format:'stories',promptMode:'all'}));
 a.items[0][3]=true;a.items[0][4].tip='SECRET number';a.items[0][4].prompts=[{q:'SECRET step',answer:'SECRET key'}];
 a.count=a.items.push(equation());
 const {changes,setup,skipped}=build(a,[3,2,0],'parallel',{before:1});
 assert.deepEqual(changes,[{from:0,to:1},{from:2,to:2}]);assert.deepEqual(skipped.map(x=>x.i),[3]);
 const p=s.plan(setup),old=s.plan(a);
 assert.deepEqual(p.cards.filter((_,i)=>i<1||i>2).map(c=>c.q),old.cards.map(c=>c.q));
 assert.equal(new Set([...p.cards,p.model].map(L.identity)).size,7);
 for(const {from,to} of changes){
  const c=p.cards[to];
  assert.ok(c.q!==c.math&&!c.tip&&!c.prompts&&!c.options&&c.mat==='none');
  assert.equal(c.step,'turn');assert.equal(setup.items[to][2],a.items[from][2]);
  assert.doesNotMatch(JSON.stringify(setup.items[to]),/SECRET/);
 }
});
test('A one-fact range, capacity and deleting everything fail before anything changes',()=>{
 const d=L.defaults('groups');Object.assign(d,{model:false,together:0,turn:1,exit:0});
 d.bounds[0]=[3,3];d.bounds[1]=[4,4];const a=L.build(d),saved=structuredClone(a);
 assert.throws(()=>build(a,[0],'fresh'),/unused alternative/);
 assert.throws(()=>build(a,[0],'parallel'),/enough different/);
 assert.throws(()=>build(a,[0],'remove'),/at least one/);
 const full=s.generate({...s.base('bridge'),count:24});
 for(const action of ['copy','parallel'])assert.throws(()=>build(full,[0,1],action),/26 problems/);
 assert.deepEqual(a,saved);
});
test('Group moves, copies, removals and pasted lists preserve row identity and stay independently editable',()=>{
 const a={...s.base('bridge'),source:'own',lines:'4 + 2\n6 * 3\n? + 1 = 9\n8 - 4',example:'3 + 2'};
 const original=s.plan(a).cards.map(c=>c.math),{setup}=build(a,[3,1],'move',{before:0});
 assert.equal(setup.source,'studio');
 assert.deepEqual(s.plan(setup).cards.map(c=>c.math),[1,3,0,2].map(i=>original[i]));
 const b=build(setup,[0,2],'copy',{before:3}).setup;
 assert.deepEqual(s.plan(b).cards.map(c=>c.math),[1,3,0,1,0,2].map(i=>original[i]));
 b.items[3][4].tip='Changed';assert.equal(b.items[0][4].tip,'');
 assert.deepEqual(build(b,[3,4],'remove').setup,setup);
 assert.throws(()=>build(a,[0,1],'move',{before:2}),/already there/);
});
test('Reusing a mat replaces only compatible teacher configurations and keeps them independent',()=>{
 const studio=s.editable(s.generate(s.base('parts'))).items[0];
 for(const source of [question(),equation(),[0,0,0,true,{...question()[4],strips:undefined,mat:'blocks',blockStart:42}],
  [0,0,0,true,{...question()[4],strips:undefined,mat:'counters',counterGroups:3,counterStock:12}]]){
  const target=source[4].mat==='jumps'?question():equation();target[4].hideHelp=true;
  const a=sheet(source,target,studio),{setup,skipped}=build(a,[0,1,2],'share',{source:0});
  assert.deepEqual(skipped.map(x=>x.i),[0,2]);
  const m=setup.items[1][4];assert.ok(m.hideHelp);assert.equal(m.tip,target[4].tip);
  assert.equal(m.mat,source[4].mat);assert.equal(m.id,target[4].id);assert.deepEqual(m.correct,target[4].correct);
  for(const k of ['jumps','strips','blockStart','counterGroups','counterStock'])assert.deepEqual(m[k],source[4][k]);
  if(m.jumps)assert.notEqual(m.jumps,setup.items[0][4].jumps);
  if(m.strips)assert.notEqual(m.strips,setup.items[0][4].strips);
  assert.throws(()=>build(a,[0],'share',{source:2}));
 }
});
test('Every Studio skill can be guided, paused and restored with matching choices, printable copy and HTML',()=>{
 for(const {id} of math.allSkills(skills)){
  const a=s.generate({...s.base(id),count:3,support:'plain'});
  const guided=adjust(a,all(a),{help:'guide',phase:'together',choices:3});
  const paused=adjust(guided,all(a),{help:'hide'});
  const restored=adjust(paused,all(a),{help:'show'});
  const before=s.plan(guided),after=s.plan(restored);
  for(const c of before.cards){
   assert.equal(c.options[c.correct[0]],String(c.n)+(c.unit==='%'?'%':''),id);
   assert.ok(c.prompts&&c.tip,id);
  }
  assert.deepEqual(after,before);assert.equal(student(after),student(before));
  assert.equal(view.file(after,false,''),view.file(before,false,''));
 }
});
