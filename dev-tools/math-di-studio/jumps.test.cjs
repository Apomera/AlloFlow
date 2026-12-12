'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const jump=require('./jump_line.js'),math=require('./worksheet_math.js'),view=require('./worksheet_view.js'),digital=require('./digital_sheet.js');
const sheets=require('./worksheet_engine.js')(require('./lessons.cjs'),math);
const reader=require('./worksheet_return.js')(sheets,view,digital);
const teaching=require('./worksheet_teaching.js')(math,view,digital,require('./teaching_visual.js'));
const signed={min:-10,max:10,by:2,start:null};
const written=(jumps=signed)=>[0,0,0,true,{id:'written',question:'Show a way to move past zero.',answer:'PRIVATE KEY',
 reason:'PRIVATE METHOD',tip:'Move right.',mat:'jumps',jumps}];
const setup=(jumps=signed)=>sheets.restore({...sheets.base('bridge'),count:1,support:'plain',items:[written(jumps)],
 digital:{aids:'ask',single:false,contrast:false,work:'optional'}});
const data=(plan,mat,tools=['mat'])=>'<template id="math-work">'+JSON.stringify({format:'math-work/1',version:1,code:plan.code,
 support:digital.supportId(plan,view),name:'Example learner',date:'',rows:[{answer:'',steps:'',help:false,mat,tools}]})+'</template>';
const student=plan=>digital.file(plan,view,{player:'',hash:'',css:''});
test('A custom line uses exact equal intervals and legal marked points, including negative starts and zero',()=>{
 assert.deepEqual(jump.points(jump.config(signed)),[-10,-8,-6,-4,-2,0,2,4,6,8,10]);
 for(const change of [{min:-1001},{min:12},{max:1001},{max:10.5},{min:-40},{by:0},{by:3},{by:100},{by:20},
   {by:-2},{by:'2'},{start:5},{start:-12},{start:undefined},{start:'<img>'}]){
  assert.throws(()=>setup({...signed,...change}));
 }
 const span=jump.config({min:-1000,max:1000,by:1000,start:0});
 assert.deepEqual(jump.home(span),[0]);
 assert.deepEqual(jump.points(span),[-1000,0,1000]);
 assert.equal(jump.words(-3),'negative 3');assert.equal(jump.equation(-3,2),'−3 + 5 = 2');
});
test('Movement stays inside the line, keeps all landing points, and reports distance from start in either direction',()=>{
 assert.deepEqual(jump.home(signed),[]);
 assert.match(jump.hop(signed,[],2).message,/starting/);
 const original=[-4],first=jump.hop(signed,original,10).trail;
 assert.deepEqual(original,[-4]);assert.deepEqual(first,[-4,6]);
 assert.match(jump.summary(first),/10 right/);
 assert.match(jump.summary(jump.hop(signed,first,-12).trail),/2 left/);
 assert.match(jump.summary(jump.hop(signed,first,-10).trail),/Back/);
 for(const bad of [0,5,-20,8.1,12,Infinity,NaN,'4']){
  const result=jump.hop(signed,first,bad);assert.equal(result.trail,first);assert(result.message);
 }
 let path=[0];
 for(let n=0;n<jump.maxMoves;n++)path=jump.hop(signed,path,n%2?-2:2).trail;
 assert.equal(jump.total(path),24);assert.equal(jump.tally(path),'24 jumps');
 assert.equal(jump.hop(signed,path,2).trail,path);
 assert.deepEqual(jump.decode(signed,jump.encode(signed,path)),path);
 assert.equal(jump.decode(signed,JSON.stringify([...path,2])),undefined);
});
test('Only canonical paths can return, and a preset start alone is never evidence of student work',()=>{
 const fixed={...signed,start:0},plan=sheets.plan(setup(fixed));
 assert.equal(jump.encode(fixed,[0]),'');
 assert.deepEqual(jump.decode(fixed,''),[0]);
 assert.equal(reader.read(data(plan,[''],[]),[plan]).rows[0].usedMat,false);
 for(const bad of [[],['',''],[null],[false],[[]],['[0]'],['[]'],['[0,"2"]'],['[0,0]'],['[0,4,3]'],['[0,12]'],
   ['[0,2.5]'],['[0, 2]'],['[-2,0]'],['[0,-0]'],['[0e0,2]'],['[]'.repeat(100)],['<b>0</b>'],['{"a":2}']]){
  assert.throws(()=>reader.read(data(plan,bad),[plan]),/unreadable/);
 }
 assert.throws(()=>reader.read(data(plan,['[0,4]'],[]),[plan]),/unreadable/);
 const other=sheets.plan(setup({...signed,start:2}));
 assert.notEqual(plan.code,other.code);assert.notEqual(digital.supportId(plan,view),digital.supportId(other,view));
 assert.throws(()=>reader.read(data(plan,['[0,4]']),[other]),/match/);
});
test('Each built-in number-line fact has a legal path, a true model and a separate prompt before disclosure',()=>{
 let checked=0;
 for(const id of sheets.jumpSkills)for(const level of [0,1])for(const pair of math.pool(id,level)){
  const s=sheets.restore({...sheets.base(id),level,format:'math',support:'plain',jumpMode:'all',promptMode:'all',count:1,items:[[...pair,0,true,{id,level,mat:'auto',tip:''}]]});
  const plan=sheets.plan(s),c=plan.cards[0];
  assert.equal(c.prompts.length,2);
  assert.deepEqual(teaching.script(c).steps,c.prompts);
  assert.doesNotMatch(JSON.stringify([c.tip,c.cue,c.method,c.prompts,teaching.script(c)]),/frame|counter|rods/i);
  const path=view.jumpPath(c);
  assert.equal(path[0],id==='ten'?c.b:c.a);
  assert.equal(path.at(-1),id==='ten'?10:c.n);
  assert.deepEqual(jump.decode(c.jumps,jump.encode(c.jumps,path)),path);
  assert.deepEqual(view.jumpPath(c,0),[path[0]]);
  assert.deepEqual(view.jumpPath(c,1),id==='line'?[c.a,c.a+1]:['bridge','back'].includes(id)?[c.a,10]:[path[0]]);
  if(id==='line')assert.equal(jump.total(path),c.b);
  if(id==='ten')assert.equal(path.at(-1)-c.b,c.n);
  assert.doesNotMatch(view.jumpBoard(c),/Now at |undefined|NaN/);
  assert.doesNotMatch(view.jumpBoard(c,true),/undefined|NaN/);
  checked++;
 }
 assert.equal(checked,269);
});
test('Pasted facts infer a given start only for small addition or subtraction equations with a missing result',()=>{
 const s={...sheets.base('bridge'),source:'own',lines:'8 + 4\n? + 4 = 12\n20 - 3\n7 + ? = 13\n2 * 4\n12+10\n6 + 4 | A story',
  example:'3 + 5',jumpMode:'all'};
 const p=sheets.plan(s);
 assert.deepEqual(p.cards.map(c=>c.jumps?.start),[8,undefined,20,undefined,undefined,undefined,undefined]);
 assert.deepEqual(view.jumpPath(p.model),[3,8]);
 assert.equal(sheets.plan(sheets.editable(s)).code,p.code);
 assert.deepEqual(sheets.plan({...s,jumpMode:'first'}).cards.filter(c=>c.jumps).map(c=>c.a),[8]);
});
test('Custom lines have a written alternative, private solution and validated return, and follow only guided practice',()=>{
 const plan=sheets.plan(setup()),c=plan.cards[0],html=student(plan);
 assert.match(html,/jump-start/);assert.match(html,/My starting number and jumps/);assert.match(html,/data-aid="mat"/);
 assert.doesNotMatch(html,/PRIVATE|Example learner/);
 assert.match(view.file(plan,false,''),/jump-line/);assert.doesNotMatch(view.file(plan,false,''),/PRIVATE/);
 assert.match(view.file(plan,true,''),/PRIVATE KEY/);assert.deepEqual(view.jumpPath(c),[]);
 const row=reader.read(data(plan,['[-4,0,6,4]']),[plan]).rows[0];
 assert(row.blank&&row.usedMat&&!row.help);assert.deepEqual(row.trail,[-4,0,6,4]);
 assert.match(reader.jumpQuestion(c,row),/stand for/);
 assert.equal(reader.jumpQuestion(c,reader.read(data(plan,[''],[]),[plan]).rows[0]),'');
 for(const mode of ['request','guided','alone']){
  const follow=reader.createPractice(plan,[0],mode);
  assert.deepEqual(sheets.plan(follow).cards[0].jumps,mode==='alone'?undefined:signed);
  assert.doesNotMatch(student(sheets.plan(follow)),/Example learner|PRIVATE|\[-4,0,6,4\]/);
 }
});
test('Switching representations updates only the built-in cue and preserves an individual teacher hint',()=>{
 const start=sheets.plan(reader.jumpStart('ten'));
 const change=hint=>sheets.plan(reader.createPractice(start,[0],'guided',[hint],'keep','keep','keep','skill')).cards[0];
 assert.match(change(start.cards[0].cue).tip,/frame/);
 assert.equal(change('Use your finger to show where to start.').tip,'Use your finger to show where to start.');
});
test('Guidance can switch between jumps and blocks without duplicating mats or changing independent problem supports',()=>{
 const p=sheets.plan(reader.jumpStart('bridge'));
 assert.deepEqual(p.cards.map(c=>!!c.jumps),[true,true,false,false]);
 assert(p.model.jumps);
 assert.match(reader.jumpQuestion(p.cards[0],{info:{jumps:true},usedMat:true,trail:[6,10,9]}),/direction/);
 assert.match(reader.jumpQuestion(p.cards[0],{info:{jumps:true},usedMat:true,trail:[6,10,12]}),/stopped at ten/);
 const both=sheets.plan({...p.s,blockMode:'together',jumpMode:'first'});
 assert(both.cards[0].jumps&&!both.cards[0].blocks);
 assert(both.cards[1].blocks&&!both.cards[1].jumps);
 const follow=place=>sheets.plan(reader.createPractice(p,[0],'coach',[],'keep','keep','keep',place));
 for(const place of ['blocks','jumps','skill']){
  const f=follow(place);
  assert.equal(!!f.cards[0].blocks,place==='blocks');assert.equal(!!f.cards[0].jumps,place==='jumps');
  assert(!f.cards[1].blocks&&!f.cards[1].jumps);assert.equal(f.cards[1].step,'turn');
  assert.equal(f.cards[0].math,p.cards[0].math);assert.notEqual(f.cards[1].math,p.cards[0].math);
 }
});
test('The planner, six versions and classroom reveal use the same line and only show moves at the intended step',()=>{
 const L=sheets.lessons;
 for(const id of sheets.jumpSkills){
  const s=L.build({...L.defaults(id),mat:'jumps',copies:6,shared:false,steps:true,optional:true});
  for(const plan of sheets.versions(s)){
   const state=teaching.begin(plan);
   assert.equal(teaching.frame(state,plan).art,undefined);
   const c=plan.model;assert(c.jumps);assert.equal(digital.aids(plan,0,view).tool,'jumps');
   assert.equal(view.support(plan.cards[0],0,plan).tool,'jumps');
   assert(plan.cards.filter(c=>c.step!=='together').every(c=>!c.jumps));
   teaching.moves(c).forEach((m,i)=>{
    state.part=i;const frame=teaching.frame(state,plan);
    if(m.kind==='hint'||m.kind==='prompt'&&m.number===1)assert.equal(frame.art,view.jumpPicture(c,0));
    if(m.kind==='shown'||m.kind==='prompt'&&m.number===2)assert.equal(frame.art,view.jumpPicture(c,1));
    if(m.kind==='solution')assert.equal(frame.art,view.jumpPicture(c,3));else assert(!frame.proof);
   });
  }
 }
 assert.throws(()=>L.build({...L.defaults('groups'),mat:'jumps'}));
});
test('Edition 20 setups retain their matches and cannot silently opt in to new rows or line settings',()=>{
 const s=sheets.lessons.build(sheets.lessons.defaults('groups'));
 const old={...s,version:'alloflow-math-worksheet/8'};
 assert.deepEqual(sheets.versions(old),sheets.versions(s));
 assert.throws(()=>sheets.restore({...old,jumpMode:'first'}));
 assert.throws(()=>sheets.restore({...setup(),version:old.version}));
 assert.throws(()=>sheets.restore({...s,jumpMode:'unknown'}));
 assert.throws(()=>sheets.restore({...s,version:'alloflow-math-worksheet/999'}));
});
