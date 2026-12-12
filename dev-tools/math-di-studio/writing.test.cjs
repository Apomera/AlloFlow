'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const lessons=require('./lessons.cjs'),math=require('./worksheet_math.js'),view=require('./worksheet_view.js');
const sheets=require('./worksheet_engine.js')(lessons,math),digital=require('./digital_sheet.js');
const review=require('./worksheet_return.js')(sheets,view,digital);
const file=plan=>digital.file(plan,view,{css:'',player:'',hash:''});
const batch=require('./worksheet_batch.js')(sheets,math),sample=()=>require('./writing_sample.cjs')(sheets);
const room=(kind,rows)=>view.writing.config(kind,rows);
const base=(extra={})=>sheets.generate({...sheets.base('regroupAdd'),support:'plain',...extra});
const apply=(raw,picks,room)=>batch.build(raw,picks,{action:'room',room}).setup;
const copy=x=>JSON.parse(JSON.stringify(x));
test('Rows, height and paper type travel together without changing a question or solution',()=>{
 for(const kind of ['open','ruled','grid'])for(const rows of [2,4,6,8]){
  const s=base({space:kind,workRows:rows}),plan=sheets.plan(s);
  const html=view.pages(plan),interactive=file(plan),key=view.pages(plan,true);
  assert.equal((html.match(/class="ws-notes"/g)||[]).length,s.count);
  assert.ok(html.includes('ws-pad-'+kind+'" style="--pad-rows:'+rows+'"'));
  assert.equal((interactive.match(new RegExp('<textarea rows="'+rows+'" id="steps-','g'))||[]).length,s.count);
  assert.doesNotMatch(key,/ws-pad-|ws-notes/);
  assert.deepEqual(view.writing.settings(plan.s,plan.cards[0]),{kind,rows});
  const other=apply(s,[0,3],room(kind==='grid'?'ruled':'grid',4));
  assert.equal(sheets.plan(other).code,plan.code);
  assert.equal(digital.supportId(sheets.plan(other),view),digital.supportId(plan,view));
  assert.equal(view.pages(sheets.plan(other),true),key);
  assert.deepEqual(sheets.restore(copy(other)),other);
 }
});
test('An explicit choice can remove notes even when a default changes. Review only accepts work for available fields',()=>{
 const s=base({space:'grid',digital:{single:false,contrast:false,work:'open'}});
 const some=apply(s,[1],room('none'));
 const plan=sheets.plan(some),before=sheets.plan(s);
 const form=file(plan),support=digital.supportId(plan,view);
 assert.equal(plan.code,before.code);assert.notEqual(support,digital.supportId(before,view));
 assert.ok(form.includes('id="steps-1"'));assert.doesNotMatch(form,/id="steps-2"/);
 assert.equal((view.pages(plan).match(/class="ws-notes"/g)||[]).length,3);
 const saved={format:'math-work/1',code:plan.code,support,name:'',date:'',version:1,
  rows:plan.cards.map(()=>({answer:'',steps:'',mat:[],help:false,tools:[],parts:[]}))};
 const read=()=>review.read('<template id="math-work">'+JSON.stringify(saved)+'</template>',[plan]);
 saved.rows[0].steps='  45\n+ 19\n  64';
 assert.equal(read().rows[0].steps,saved.rows[0].steps);
 assert.equal(read().rows[0].blank,true);
 saved.rows[1].steps='phantom';assert.throws(read);
 const reset=apply(some,[1],'default');
 assert.equal(digital.supportId(sheets.plan(reset),view),digital.supportId(before,view));
 const off=sheets.plan({...reset,digital:{...s.digital,work:'off'}});
 assert.doesNotMatch(file(off),/id="steps-/);
 assert.equal((view.pages(off).match(/class="ws-notes"/g)||[]).length,4);
});
test('A writing area stays with its problem through moves, copies, new numbers, parallel practice, paused help and undoable group changes',()=>{
 const s=base({copies:4}),original=copy(s);
 const areas=[room('grid',4),room('ruled',8),room('none'),room('open',2)];
 const setup=areas.reduce((v,r,i)=>apply(v,[i],r),s);
 assert.deepEqual(s,original);assert.equal(apply(setup,[1],areas[1]),null);
 const values=s=>sheets.plan(s).cards.map(c=>c.room);
 for(const v of sheets.versions(setup))assert.deepEqual(v.cards.map(c=>c.room),areas);
 assert.deepEqual(values(batch.build(setup,[0],{action:'move',before:4}).setup),[...areas.slice(1),areas[0]]);
 assert.deepEqual(values(batch.build(setup,[2],{action:'copy'}).setup),[...areas,areas[2]]);
 assert.deepEqual(values(batch.build(setup,[3],{action:'parallel'}).setup),[...areas,areas[3]]);
 assert.deepEqual(values(batch.build(setup,[0,1,2,3],{action:'adjust',help:'hide'}).setup),areas);
 const plan=sheets.plan(setup);
 for(const mode of ['fresh','alone','guided','request','coach']){
  assert.deepEqual(values(review.createPractice(plan,[0,2],mode)),mode==='coach'?[areas[0],areas[2],areas[0],areas[2]]:[areas[0],areas[2]]);
 }
 const layout=sheets.lessons.build(sheets.lessons.defaults('bridge'));
 const arranged=apply(layout,[1],areas[1]);
 assert.deepEqual(values(review.createPractice(sheets.plan(arranged),[1],'coach')),[areas[1],areas[1]]);
});
test('The six problems teach one exchange, then ask for independent work and a correction. No private responses are present',()=>{
 const plan=sheets.plan(sample()),paper=view.pages(plan),student=file(plan),key=view.pages(plan,true);
 assert.deepEqual(plan.cards.map(c=>c.n),[53,64,62,80,83,'44']);
 assert.equal(plan.pages.length,2);
 assert.deepEqual(plan.cards.map(c=>c.room.kind),['open','grid','grid','open','grid','ruled']);
 assert.ok(plan.cards[0].blocks&&plan.cards[1].prompts);
 assert.ok(plan.cards.slice(2).every(c=>!c.tip&&!c.prompts&&!c.blocks));
 for(const html of [student,paper])assert.doesNotMatch(html,/Kai kept|28 \+ 16 = 44/);
 assert.match(key,/Kai kept/);assert.equal((student.match(/class="plain-notes"/g)||[]).length,3);
});
test('New settings have a version boundary. An old grid retains its digital support and remains editable',()=>{
 const s=base({space:'grid'}),old={...s,version:'alloflow-math-worksheet/14'};
 assert.deepEqual(sheets.plan(old),sheets.plan(s));
 for(const props of [{space:'open'},{workRows:4}])assert.throws(()=>sheets.restore({...old,...props}));
 assert.throws(()=>sheets.restore({...apply(s,[1],room('open',4)),version:old.version}));
 for(const height of [0,-1,1,3,9,Infinity,'8',null])assert.throws(()=>sheets.restore({...s,workRows:height}));
 for(const value of [false,[],{},null,{kind:'none',rows:4},room('grid',-2),room('open','8'),room('constructor',2),room('grid" hidden',4)]){
  assert.throws(()=>apply(s,[1],value));
 }
 const pasted={...s,source:'own',space:'ruled',workRows:8,lines:'22 + 8\n16 + 18',example:''};
 assert.equal(sheets.editable(pasted).workRows,8);
 assert.equal(sheets.plan(apply(pasted,[0],room('grid',4))).cards[1].q,'16 + 18 = □');
});
