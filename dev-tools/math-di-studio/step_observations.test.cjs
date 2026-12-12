'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const lessons=require('./lessons.cjs'),math=require('./worksheet_math.js'),view=require('./worksheet_view.js');
const sheets=require('./worksheet_engine.js')(lessons,math),digital=require('./digital_sheet.js');
const review=require('./worksheet_return.js')(sheets,view,digital);
const observe=require('./step_observations.js'),report=require('./step_report.js');
const bookFor=plan=>observe.create(plan,sheets.decisions,view,digital);
const all=math.allSkills(lessons);
const modes=['','independent','cue','again','access'];
const routes=['access','start','step','finish','fade','try','partial','unseen'];
const basic=(id='bridge',options={})=>sheets.generate({...sheets.base(id),support:'plain',...options});
const planOf=(...args)=>sheets.plan(basic(...args));
test('Every marking pattern gives one place to look, with access first and no credit inferred for a missing step',()=>{
 const seen=new Set();
 for(const length of [2,3]){
  for(let i=0;i<5**length;i++){
   const row=Array.from({length},(_,n)=>modes[Math.floor(i/(5**n))%5]);
   const {route,at}=observe.focus(row);seen.add(route);
   assert.ok(at>=0&&at<length);
   if(row.includes('access')){assert.equal(route,'access');assert.equal(row[at],'access')}
   else if(row.includes('again')){
    assert.equal(at,row.indexOf('again'));assert.equal(route,!at?'start':at===length-1?'finish':'step');
   }else if(row.includes('cue')){assert.equal(route,'fade');assert.equal(row[at],'cue')}
   else if(row.every(Boolean)){assert.equal(route,'try');assert.ok(row.every(s=>s==='independent'))}
   else{
    assert.equal(route,row.some(Boolean)?'partial':'unseen');assert.equal(row[at],'');
   }
  }
 }
 assert.deepEqual(seen,new Set(routes));
 assert.equal(observe.focus(['','independent']).route,'partial');
});
test('Teachers get a first-move question only where the sheet has no steps. Every skill, both ranges and all four formats work',()=>{
 for(const {id} of all)for(const level of [0,1])for(const format of ['math','stories','tiles','both']){
  const plan=planOf(id,{level,format,count:4});
  const book=bookFor(plan);
  assert.deepEqual(observe.count(book),{n:0,m:0,total:plan.cards.length});
  book.items.forEach((item,i)=>{
   const [ask,finish]=item.fields;
   const card=plan.cards[i],wanted=sheets.decisions.make(card)[0];
   assert.ok(ask.interview);assert.equal(ask.target,wanted.answer);
   assert.deepEqual(ask.choices,wanted.options);assert.equal(ask.question,wanted.q);
   assert.equal(finish.target,view.keyAnswer(card));assert.ok(!finish.interview);
  });
  const step=sheets.plan({...plan.s,promptMode:'all'});
  assert.ok(bookFor(step).items.every((item,i)=>item.fields.length===step.cards[i].prompts.length+1&&
   !item.fields[0].interview&&item.fields[0].question===step.cards[i].prompts[0].q));
 }
});
test('A chosen start gets missing first moves. Preserve authored steps and avoid giving the decision away in the generated cue',()=>{
 for(const {id} of all){
  const plan=planOf(id,{count:4,promptMode:'first',digital:{pad:true,single:true,contrast:false,work:'open'}});
  const original=JSON.stringify(plan);
  for(const mode of ['guided','request','coach','alone','fresh']){
   const next=sheets.plan(review.createPractice(plan,[0,1],mode,[],'keep','first'));
   assert.ok(next.s.digital.pad);
   if(mode==='alone'||mode==='fresh'){assert.ok(next.cards.every(c=>!c.prompts));continue}
   const [first,second]=next.cards;
   assert.deepEqual(first.prompts,plan.cards[0].prompts);
   assert.equal(second.decision,true);assert.deepEqual(second.prompts,sheets.decisions.make(second));
   assert.equal(second.tip,sheets.decisions.cue(id));
   if(mode==='coach')assert.ok(next.cards.slice(2).every(c=>!c.prompts));
  }
  assert.equal(JSON.stringify(plan),original);
 }
 const s=sheets.editable(basic());
 s.items[0][4].prompts=[{q:'How will you start?',answer:'Show ten.'}];s.items[0][3]=true;
 const plan=sheets.plan(s);
 const next=sheets.plan(review.createPractice(plan,[0,1],'guided',['Use your words.','Stop and look.'],'keep','first'));
 assert.deepEqual(next.cards[0].prompts,plan.cards[0].prompts);assert.equal(next.cards[1].tip,'Stop and look.');
});
test('Plan categories stay separate. Access, a partial observation and an unmarked problem never suggest practice',()=>{
 const plan=planOf('bridge',{count:8,promptMode:'all'}),book=bookFor(plan);
 book.marks=[['access','again',''],['again','',''],['independent','again','cue'],['','','again'],
  ['cue','',''],['independent','independent','independent'],['','','independent'],['','','']];
 const groups=observe.groups(book);assert.deepEqual(groups.map(g=>g.id),routes);
 assert.deepEqual(observe.count(book),{n:7,m:2,total:8});
 for(const [i,group] of groups.entries()){
  const choice=observe.suggestion(book,group);assert.deepEqual(group.items.map(x=>x.i),[i]);
  if(['access','partial','unseen'].includes(group.id))assert.equal(choice,null);
  else{
   assert.deepEqual(choice.indices,[i]);
   assert.equal(choice.mode,['','','','', 'request','fresh'][i]||'guided');
   assert.equal(choice.prompts,i===1?'first':i===2?'add':'keep');
  }
 }
 const own=sheets.plan({...sheets.base('bridge'),source:'own',lines:'6 + 8',example:''}),fixed=bookFor(own);
 fixed.marks[0].fill('independent');
 assert.equal(observe.suggestion(fixed,observe.groups(fixed)[0]).mode,'alone');
});
test('Only teacher marks, keys and questions enter the script-free file. Saved records cannot supply new questions or ratings',()=>{
 const original=sheets.editable(basic('columns',{copies:2}));original.title='3 & 5 </title><script>oops</script>';
 original.items[0][4].prompts=[{q:'A </template> or & B?',answer:'<img onerror=bad>'}];original.items[0][3]=true;
 const [plan,other]=sheets.versions(original);const book=bookFor(plan);
 book.marks[0][0]='cue';
 // Even extra application-level properties must not be included.
 book.rows=[{answer:'PRIVATE_RESPONSE'}];book.name='PRIVATE_LEARNER';book.items[0].notes='PRIVATE_NOTES';
 const html=report(book,view);
 assert.doesNotMatch(html,/<script|<img|PRIVATE_|href=|http:|https:/i);
 assert.equal(html.split(observe.tag).length,2);
 assert.deepEqual(observe.read(html,bookFor(plan)),book.marks);
 assert.throws(()=>observe.read(html,bookFor(other)));
 assert.throws(()=>observe.read(html,bookFor(sheets.plan({...plan.s,digital:{single:false,contrast:false,work:'off'}}))));
 assert.throws(()=>observe.read(html+html,book));
 assert.throws(()=>observe.read('<p>private</p>',book));
 const data=JSON.parse(observe.data(book));
 for(const change of [{format:'other'},{code:'FAKE'},{version:2},{support:'FAKE'},{points:[]},{marks:[]},
  {marks:book.marks.slice(1)},{marks:book.marks.map(()=>[1,1])},
  ...['toString','constructor','__proto__','unseen',null,{},[]].map(v=>({marks:book.marks.map(r=>r.map(()=>v))}))]){
  const result=html.replace(observe.data(book),JSON.stringify({...data,...change}).replaceAll('<','\\u003c').replaceAll('>','\\u003e'));
  assert.throws(()=>observe.read(result,book));
  assert.equal(book.marks[0][0],'cue');
 }
});
test('All samples support printing an empty checklist or reopening the exact same marks safely',()=>{
 const sets=require('./build_worksheets.cjs')(new Map(),lessons);
 for(const set of sets){
  const p=sheets.plan(set.setup),book=bookFor(p),empty=report(book,view);
  assert.equal((empty.match(/class="options"/g)||[]).length,p.cards.filter(c=>c.options).length);
  assert.equal((empty.match(/class="entry"/g)||[]).length,book.items.reduce((n,x)=>n+x.fields.length,0));
  assert.deepEqual(observe.read(empty,book),book.marks);
  book.marks.forEach((row,i)=>row.forEach((v,k)=>row[k]=modes[(i+k)%modes.length]));
  assert.deepEqual(observe.read(report(book,view),bookFor(p)),book.marks);
 }
});
