'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const lessons=require('./lessons.cjs'),math=require('./worksheet_math.js');
const sheets=require('./worksheet_engine.js')(lessons,math),view=require('./worksheet_view.js'),digital=require('./digital_sheet.js');
const createDesk=require('./problem_desk.js'),samples=require('./build_worksheets.cjs')(new Map(),lessons);
const setup=id=>samples.find(x=>x.id===id).setup;
const generated=(count=5)=>sheets.generate({...sheets.base('bridge'),count,review:count>1?'parts':'',copies:3});
const note=(s,i,tip)=>[...s.items[i].slice(0,4),{...s.items[i][4],tip,authored:true}];
const custom=(question='How many?',answer='8')=>[0,0,0,true,{id:'written',mat:'auto',tip:'',question,answer,reason:''}];
test('visiting generated or authored questions does not pin, renumber or reroll them',()=>{
 for(const raw of [generated(),...samples.map(e=>e.setup)]){
  const before=JSON.stringify(raw),desk=createDesk(sheets,raw);
  let work=desk.start;
  for(let i=0;i<work.count;i++){
   const token=note(work,i,work.items[i][4].tip);
   const view=desk.preview(work,i,token,JSON.stringify(token));
   assert.strictEqual(view,work);
   assert.deepEqual(desk.changes(view),[]);
   work=view;
  }
  assert.deepEqual(sheets.versions(desk.finish(work)).map(p=>p.code),sheets.versions(raw).map(p=>p.code));
  assert.equal(JSON.stringify(raw),before);
 }
});
test('reset is local, edits survive other rows, setup stays untouched until save',()=>{
 const source=generated(),was=JSON.stringify(source),desk=createDesk(sheets,source);
 const one=desk.preview(desk.start,0,note(desk.start,0,'Make ten first.'));
 const two=desk.preview(one,2,custom());
 const three=desk.preview(two,0,note(two,0,'Try a frame.'));
 assert.deepEqual(desk.changes(three),[0,2]);
 const fixed=desk.reset(three,0);
 assert.equal(fixed.index,0);
 assert.deepEqual(fixed.sheet.items[0],desk.start.items[0]);
 assert.deepEqual(desk.changes(fixed.sheet),[2]);
 assert.equal(sheets.plan(fixed.sheet).cards[2].q,'How many?');
 assert.deepEqual(desk.changes(desk.reset(fixed.sheet,2).sheet),[]);
 assert.equal(JSON.stringify(source),was);
});
test('an invalid edit or an unfinished addition never replaces earlier changes',()=>{
 const desk=createDesk(sheets,generated());
 const work=desk.preview(desk.start,1,custom());
 assert.throws(()=>desk.preview(work,2,custom('')),/Write a question/);
 assert.throws(()=>desk.preview(work,-1,custom('')),/Write a question/);
 assert.throws(()=>desk.preview(work,work.count,custom()),/Choose a problem/);
 assert.deepEqual(desk.reset(work,-1,1),{sheet:work,index:1});
 assert.deepEqual(desk.changes(work),[1]);
 const withMore=desk.preview(desk.preview(work,-1,custom('What next?')),-1,custom('And now?'));
 const removed=desk.reset(withMore,work.count);
 assert.deepEqual(desk.changes(removed.sheet),[1,work.count]);
 assert.equal(sheets.plan(removed.sheet).cards.at(-1).q,'And now?');
 assert.deepEqual(desk.reset(removed.sheet,work.count),{sheet:work,index:work.count-1});
});
test('blank worksheets cannot lose the only row or exceed the problem limit',()=>{
 const desk=createDesk(sheets,generated(1),true);
 let work=desk.preview(desk.start,0,custom('First?'));
 assert.throws(()=>desk.reset(work,0),/one problem/);
 for(let i=1;i<24;i++)work=desk.preview(work,-1,custom('Question '+(i+1)+'?'));
 assert.equal(desk.changes(work).length,24);
 assert.throws(()=>desk.preview(work,-1,custom()),/24 problems/);
 assert.equal(sheets.plan(desk.reset(work,0).sheet).cards[0].q,'Question 2?');
});
test('student preview follows the print renderer without edit buttons or private explanations',()=>{
 const desk=createDesk(sheets,generated()),token=custom('Describe 3/4.','MY EXPECTED');
 Object.assign(token[4],{reading:'Describe three fourths.',room:{kind:'grid',rows:4},reason:'PRIVATE NOTE',
  mat:'pairs',prompts:[{q:'Which row?',answer:'SECRET STEP'}]});
 const work=desk.preview(desk.start,0,token),p=sheets.plan({...work,digital:{single:false,contrast:false,work:'optional',...work.digital,aids:'ask'}});
 const html=view.card(p.cards[0],0,p,false,true,false,{preview:true});
 assert.match(html,/ws-pad-grid/);assert.match(html,/Which row/);
 assert.doesNotMatch(html,/editRow|keepItem|PRIVATE NOTE|MY EXPECTED|SECRET STEP/);
 const info=desk.summary(p,0,view,digital);
 assert.equal(info.reading,'Describe three fourths.');
 assert.match(info.access,/On request.*steps.*Pair the rows/);
 assert.match(info.area,/Square grid · 4 rows.*Digital notes/);
 token[4].hideHelp=true;
 const bare=sheets.plan(desk.preview(work,0,token));
 assert.match(desk.summary(bare,0,view,digital).access,/Help hidden/);
 assert.doesNotMatch(view.card(bare.cards[0],0,bare,false,true,false,{preview:true}),/Which row/);
});
test('all stock examples keep spoken math, prompt order, hint timing and teacher-only answers separate',()=>{
 for(const {setup} of samples){
  const desk=createDesk(sheets,setup),p=sheets.plan(desk.start);
  p.cards.forEach((c,i)=>{
   const summary=desk.summary(p,i,view,digital);
   const card=view.card(c,i,p,false,true,false,{preview:true});
   assert.equal(summary.reading,c.reading||digital.words(c.q));
   assert.equal(summary.access.startsWith('On request'),digital.aids(p,i,view).optional);
   assert.ok(!/undefined|NaN/.test(summary.access));
   assert.equal(card.includes('class="ws-prompts'),!!c.prompts);
   if(c.decision&&card.includes('class="ws-mat'))assert.ok(card.indexOf('ws-prompts')<card.indexOf('class="ws-mat'));
   assert.doesNotMatch(card,/ws-solution|edit-row|ws-edit|ws-solved/);
  });
 }
});
test('similar questions keep structure, never the prior answer, marks, prompt text, key or cue',()=>{
 const desk=createDesk(sheets,generated());
 const t=custom('Old question','Old key');
 Object.assign(t[4],{
  mat:'strips',strips:[{parts:4,given:2,locked:true},{parts:8,given:3,locked:false}],
  tip:'Old hint',reason:'Old method',reading:'Old reading',multiple:true,options:['Old','Facts','Here'],correct:[0,2],
  prompts:[{q:'Old step',answer:'Old answer'}],room:{kind:'ruled',rows:2},pageBefore:true
 });
 const added=desk.preview(desk.start,-1,t);
 const {meta}=desk.similar(added,added.count-1);
 assert.deepEqual(meta,{id:'written',mat:'strips',multiple:true,options:['','',''],room:{kind:'ruled',rows:2},
  strips:[{parts:4,given:0,locked:false},{parts:8,given:0,locked:false}]});
 const eq=[0,0,0,true,{id:'own',line:'24 ÷ □ = 6 | Old story',unit:'Old unit',mat:'jumps',tip:'',
  jumps:{min:-10,max:10,by:2,start:4},choiceCount:3}];
 const fresh=desk.similar(desk.preview(added,0,eq),0);
 assert.equal(fresh.find,1);assert.equal(fresh.op,'÷');assert.equal(fresh.meta.jumps.start,null);
 assert.equal(fresh.meta.choiceCount,3);assert.doesNotMatch(JSON.stringify(fresh),/Old/);
});
test('add similar skips commuted facts when it can, and indicates intentional repeats',()=>{
 const desk=createDesk(sheets,generated(1));
 const [a,b]=desk.start.items[0];
 const other=sheets.available(desk.start,'bridge',1).find(([x,y])=>x!==a&&x!==b);
 assert.deepEqual(desk.nextPair(desk.start,-1,'bridge',[[b,a],[a,b],other],math),other);
 const added=desk.preview(desk.start,-1,[b,a,0,true,desk.start.items[0][4]]);
 assert.deepEqual(desk.repeats(sheets.plan(added),1),[1]);
 assert.deepEqual(desk.nextPair(added,-1,'bridge',[[b,a]],math),[b,a]);
});
