'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const lessons=require('./lessons.cjs'),math=require('./worksheet_math.js'),view=require('./worksheet_view.js');
const sheets=require('./worksheet_engine.js')(lessons,math),digital=require('./digital_sheet.js');
const review=require('./worksheet_return.js')(sheets,view,digital);
const file=plan=>digital.file(plan,view,{css:'',player:'',hash:''});
const setup=(extra={})=>sheets.generate({...sheets.base('bridge'),count:2,support:'plain',...extra});
const custom=[{q:'What is the first <part>?',answer:'PRIVATE-STEP'},{q:'Explain how you know.',answer:''}];
const written=[0,0,0,true,{id:'written',question:'Compare the fractions.',answer:'PRIVATE-ANSWER',reason:'',mat:'none',tip:'',prompts:custom}];
test('The two intermediate answers are correct on every fact, including boundary values',()=>{
 for(const {id} of lessons)for(const [a,b] of math.pool(id,1)){
  const c=math.make(id,[a,b]),parts=math.prompts(c);
  const expected={
   parts:[a,b],ten:[10,b],teen:[1,b],bridge:[10-a,c.n-10],back:[a-10,10-c.n],
   trade:[a%10+b,c.n%10],groups:[b,2*b],share:[b,a-b],half:[a,2],tenths:[a,10],
   story:[b,a],box:[a,b],line:[a+1,b-1],columns:[c.n%10,Math.floor(c.n/10)],
   unbundle:[10+a%10,Math.floor(c.n/10)],quarters:[a,4],fraction:[a/4,b],factor:[a,b]
  }[id];
  assert.deepEqual(parts.map(p=>Number(p.answer)),expected,c.math);
  assert(parts.every(p=>p.q.length<=56&&p.q.trim()&&/^\d+$/.test(p.answer)));
 }
});
test('Steps are derived for each version and worked example, then fade on independent items',()=>{
 for(const {id} of lessons){
  const s=review.stepStart(id);
  const plan=sheets.plan(s);
  assert.deepEqual(plan.cards.map(c=>!!c.prompts),[true,true,false,false]);
  assert.deepEqual(plan.model.prompts,math.prompts(plan.model));
  assert(!plan.cards.some(c=>c.options));
  assert.equal((file(plan).match(/class="step-fields"/g)||[]).length,2);
  const all=sheets.generate({...sheets.base(id),copies:3,promptMode:'all'});
  for(const v of sheets.versions(all)){
   for(const c of v.cards)assert.deepEqual(c.prompts,math.prompts(c));
  }
 }
 const s=sheets.edit(setup({promptMode:'first'}),'insert',0,written);
 const plan=sheets.plan(s);
 assert.deepEqual(plan.cards.map(c=>!!c.prompts),[true,true,false]);
 s.items[1][4].prompts='off';s.items[2][4].prompts='skill';
 assert.deepEqual(sheets.plan(s).cards.map(c=>!!c.prompts),[true,false,true]);
});
test('Teacher step keys stay private. Custom steps lock the fact, survive moving and are validated',()=>{
 const s=sheets.editable(setup({copies:3}));
 s.items[0][3]=true;s.items[0][4].prompts=custom;
 const versions=sheets.versions(s);
 for(const plan of versions){
  assert.equal(plan.cards[0].q,versions[0].cards[0].q);
  for(const html of [file(plan),view.pages(plan)]){
   assert.doesNotMatch(html,/PRIVATE-STEP|<part>/);
   assert.match(html,/&lt;part&gt;/);
  }
  assert.match(view.pages(plan,true),/PRIVATE-STEP/);
  assert.match(view.pages(plan,true),/Teacher review/);
 }
 const moved=sheets.edit(s,'move',0,1);
 assert.deepEqual(sheets.plan(moved).cards[1].prompts,custom);
 const code=versions[0].code;
 for(const prompts of [null,'bad',[],[...custom,...custom],[{q:' ',answer:'x'}],[{q:'a',answer:'b'.repeat(33)}],
   [{q:'x'.repeat(57),answer:''}],[{q:'q',answer:'\u202e'}]]){
  const invalid=structuredClone(s);invalid.items[0][4].prompts=prompts;assert.throws(()=>sheets.restore(invalid));
 }
 assert.throws(()=>sheets.restore({...s,promptMode:'wrong'}));
 s.items[0][4].prompts=[{...custom[0],answer:'New answer'}];
 assert.notEqual(sheets.plan(s).code,code);
 s.items[0][3]=false;assert.throws(()=>sheets.restore(s),/Keep the numbers/);
});
test('Saved intermediate work is distinct from a final answer. Validate shape, length, cue opening and setup',()=>{
 const raw=sheets.edit(setup({digital:{single:true,contrast:false,work:'off',aids:'ask'}}),'replace',0,written);
 const plan=sheets.plan(raw);
 const read=(parts,tools=['prompts'],selected=plan)=>{
  const row={answer:'',steps:'',help:false,mat:[]};
  const data={format:'math-work/1',version:1,support:digital.supportId(plan,view),code:plan.code,name:'',date:'',
   rows:[{...row,parts,tools},row]};
  return review.read('<template id="math-work">'+JSON.stringify(data)+'</template>',[selected]);
 };
 const result=read(['0','A note <test>']);
 assert(result.rows[0].partial&&result.rows[0].blank&&result.rows[0].opened);
 assert.equal(result.rows[0].parts[1],'A note <test>');
 assert(!read(['',''],[]).rows[0].partial);
 for(const parts of [undefined,null,{},[],['a'],['','',0],['b',1],['x'.repeat(49),''],['','line\nbreak']]){
  assert.throws(()=>read(parts),/unreadable/);
 }
 assert.throws(()=>read(['1',''],[]));
 assert.throws(()=>read(['1',''],['prompts'],sheets.plan(setup())),/does not match/);
});
test('Paper and digital follow-ups can add, preserve or remove supports. Student entries never seed steps',()=>{
 const s=sheets.editable(setup({promptMode:'first'}));
 s.items[0][3]=true;s.items[0][4].prompts=custom;
 const plan=sheets.plan(s),next=(mode,parts)=>sheets.plan(review.createPractice(plan,[0,1],mode,[],'keep',parts));
 for(const mode of ['guided','request','coach']){
  const preserved=next(mode,'keep');
  assert.deepEqual(preserved.cards[0].prompts,custom);assert(!preserved.cards[1].prompts);
  const added=next(mode,'add');
  assert.deepEqual(added.cards[0].prompts,custom);assert(added.cards[1].prompts);
  assert(added.cards.slice(2).every(c=>!c.prompts));
  assert(!next(mode,'off').cards.some(c=>c.prompts));
 }
 for(const mode of ['fresh','alone'])assert(!next(mode,'add').cards.some(c=>c.prompts));
 assert.throws(()=>next('guided','bad'));
 const earlier=review.coachStart('bridge');
 const prev={...earlier,version:'alloflow-math-worksheet/4'};
 assert.equal(sheets.plan(earlier).code,sheets.plan(prev).code);
 assert.throws(()=>sheets.restore({...prev,promptMode:'all'}));
});
