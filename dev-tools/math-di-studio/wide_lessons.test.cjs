'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const lessons=require('./lessons.cjs'),math=require('./worksheet_math.js'),W=math.wide;
const s=require('./worksheet_engine.js')(lessons,math),view=require('./worksheet_view.js'),digital=require('./digital_sheet.js');
const review=require('./worksheet_return.js')(s,view,digital),records=require('./work_record.js');
const notes=require('./contrast_notes.js'),skills=math.allSkills(lessons);
const paired=require('./comparison_lesson.js')(s,math),reteach=require('./contrast_lesson.js')(s,math);
const guide=require('./skill_guide.js')(s,math,skills,notes);
const teach=require('./worksheet_teaching.js')(math,view,digital,require('./teaching_visual.js'));
const student=p=>digital.file(p,view,{css:'',player:'',hash:''});
const L=s.lessons,clone=v=>JSON.parse(JSON.stringify(v));
const scope={single:true,contrast:false,work:'optional',aids:'ask',dark:true,textSize:'xl',spaced:true,pad:true,words:true};
test('The teacher can use a particular number or an exact sum, even if neither is in the example menu',()=>{
 const d={...L.defaults('crossZeros',0),modelPair:[502,176],bounds:[[502,502],[150,200],[1,998]],copies:6};
 assert.equal(L.summarize(d).capacity,35);
 const setup=L.build(d),plans=s.versions(setup);
 assert.equal(L.settings(setup).digitStart,'fade');
 assert.equal(new Set(plans.map(p=>p.code)).size,6);
 for(const p of plans){
  assert.deepEqual(p.model.digits.given,['502','176',null]);
  assert.equal(new Set([p.model,...p.cards].map(L.family)).size,p.cards.length+1);
  for(const [i,c] of p.cards.entries()){
   assert.equal(c.a,502);assert.ok(c.b>=150&&c.b<=200);
   assert.equal(c.n,502-c.b);assert.equal(c.id,'crossZeros');
   if(i===0)assert.deepEqual(c.digits.given,['502',String(c.b),null]);
   if(i===1)assert.deepEqual(c.digits.given,[null,null,null]);
   if(i>1)assert.ok(!c.digits&&!c.prompts&&!c.tip);
  }
  assert.deepEqual(p.cards.slice(0,2),plans[0].cards.slice(0,2));
 }
 const changed=L.reroll(setup,2);
 assert.notEqual(changed.items[2][1],setup.items[2][1]);
 assert.ok(changed.items.every(([a,b])=>a===502&&b>=150&&b<=200));
 for(const [id,n] of [['wideAdd',845],['carryPlaces',510],['wideSubtract',146],['tradePlaces',518],['crossZeros',367]]){
  const plan=L.defaults(id,0);
  plan.bounds[2]=[n,n];plan.copies=2;
  for(const p of s.versions(L.build(plan)))assert.ok([p.model,...p.cards].every(c=>c.n===n));
 }
 assert.throws(()=>L.build({...d,modelPair:[501,176]}),/within the number limits/);
 assert.throws(()=>L.build({...d,bounds:[[502,502],[176,176],[326,326]]}),/1 distinct fact/);
 assert.throws(()=>L.build({...d,bounds:[[502,502],[172,172],[330,330]]}),/No numbers/);
});
test('Exact search, pasted number separators and new skill setup boundaries are unambiguous',()=>{
 const eq=['324+153','2,542 + 1,363','764 − 231','632 - 257','1,000 − 1'];
 for(const [i,id] of W.ids.entries()){
  const found=guide.search(eq[i]);assert.equal(found.rows.length,1);assert.equal(found.rows[0].id,id);
  const model=s.ownFact(eq[i],'Example');
  assert.equal(guide.lesson(found.rows[0]).model.math,model.math);
  const draft=guide.lesson(found.rows[0]).plan.s;
  assert.equal(draft.version,'alloflow-math-worksheet/25');
  assert.throws(()=>s.restore({...draft,version:'alloflow-math-worksheet/23'}));
  assert.deepEqual(s.restore(clone(draft)),draft);
  assert.equal(reteach.match(s.plan({...s.base('parts'),source:'own',example:'',lines:eq[i]}),0).id,id);
 }
 for(const raw of ['10,00 - 1','1,00,3-8','1,000-1=998','1,000-1,001','10,000-9'])
  assert.throws(()=>s.ownFact(raw,'Example'));
 assert.equal(guide.search('4 digit addition').rows.length,2);
 assert.ok(guide.search('4 digit addition').rows.every(row=>row.pair[0]>=1000));
 assert.equal(guide.search('subtract across zeros').rows[0].id,'crossZeros');
 const prior=s.generate(s.base('bridge'));
 assert.deepEqual(s.restore({...prior,version:'alloflow-math-worksheet/23'}),prior);
 const invalid=clone(L.build(L.defaults('tradePlaces',1)));
 invalid.items[0][0]=4003;invalid.items[0][1]=178;assert.throws(()=>s.restore(invalid));
});
test('Every larger skill supports guided decisions, public fields, hidden help, class steps and retried work',()=>{
 let checked=0;
 for(const id of W.ids)for(const level of [0,1])for(const start of ['aligned','copy','fade']){
  const d={...L.defaults(id,level),copies:3,optional:true,digitStart:start,steps:'decision',answers:4};
  const setup=L.build(d);
  setup.digital=scope;
  for(const p of s.versions(setup)){
   const page=student(p),shape=digital.responseShape(p,view);
   const first=p.cards[0];
   assert.equal(shape.rows[0].info.parts.length,(start==='copy'?4:2)*(3+level));
   assert.equal(shape.rows[1].info.parts.length,(start==='aligned'?2:4)*(3+level));
   assert.equal(shape.rows[2].info.count,0);
   assert.equal(first.prompts[0].answer,W.decision(first)[0].answer);
   assert.ok(teach.moves(first).some(m=>m.kind==='column'));
   assert.ok(teach.moves(p.cards.at(-1)).some(m=>m.kind==='column'));
   assert.ok(teach.script(first).check&&teach.script(first).repair);
   assert.equal(first.options[first.correct[0]],String(first.n));
   assert.doesNotMatch(page,/WideNumbers|WideTasks|choiceQuestions|wide-fresh|ws-solution|undefined|NaN/);
   for(const c of p.cards)assert.ok(!page.includes(c.proof));
   assert.ok(view.pages(p,true).includes(first.proof));
   const empty={format:'math-work/1',name:'',date:'',version:shape.version,support:shape.support,code:shape.code,example:[],
    rows:shape.rows.map(({parts,info})=>({answer:'',parts:parts.map(()=>''),steps:'',help:false,tools:[],mat:(info.parts||[]).map(()=>'')}))};
   empty.rows[0].mat[0]='10';empty.rows[0].tools=['mat'];
   const decoded=records.validate(empty,shape);
   assert.equal(decoded.rows[0].mat[0],'10');
   const invalid=clone(empty);invalid.rows[0].mat.push('');assert.throws(()=>records.validate(invalid,shape));
   const alone=s.plan(review.createPractice(p,[0,1],'alone'));
   assert.ok(alone.cards.every(c=>!c.digits&&!c.tip&&!c.prompts));
   const fresh=s.plan(review.createPractice(p,[0,1],'fresh'));
   assert.ok(fresh.cards.every(c=>c.id===id&&!c.digits&&!c.prompts));
   const before=new Set(p.cards.slice(0,2).map(L.identity));
   assert.ok(fresh.cards.every(c=>!before.has(L.identity(c))));
   checked++;
  }
 }
 assert.equal(checked,90);
});
test('Automatic charts can be suppressed. An explicit chart and display preferences travel into a second lesson',()=>{
 const raw=s.generate({...s.base('wideAdd'),support:'tools',level:0,digital:{...scope,aids:'fade'}});
 const p=s.plan(raw);
 assert.ok(p.cards.every(c=>c.digits&&c.digits.count===3));
 const a=s.editable({...raw,digitMode:'never'});
 a.items[1][4].mat='digits';
 const q=s.plan(a);
 assert.equal(q.cards.filter(c=>c.digits).length,1);
 assert.equal(digital.aids(q,0,view).tool,'none');assert.equal(digital.aids(q,1,view).tool,'digits');
 const task=reteach.match(q,0),f=s.plan(reteach.build(q,task).setup);
 for(const key of ['dark','textSize','pad','spaced','words'])assert.equal(f.s.digital[key],scope[key]);
 assert.ok(f.cards[0].digits&&f.cards[0].demo.digits);
 const first=W.make('crossZeros',[4003,1578]);
 assert.match(s.choices.question(first,3425),/thousands/);
 assert.match(s.choices.question(first,2525),/hundreds/);
 assert.match(s.choices.question(first,2435),/tens/);
 const hidden=s.plan({...raw,support:'plain',digital:{...scope,aids:'fade'}});
 assert.ok(hidden.cards.every(c=>!c.digits));
 assert.ok(digital.responseShape(hidden,view).rows.every(r=>r.info.digits.count===3));
});
test('Three comparison sequences separate every first decision, rebuild after saving and fade the prompts',()=>{
 let count=0;
 for(const kind of ['hundred','through','path'])for(const level of [0,1]){
  for(const pair of paired.anchors(kind,level)){
   const [a,b]=paired.pair(kind,pair);
   assert.notEqual(W.decision(a)[0].answer,W.decision(b)[0].answer);
   assert.equal([...String(a.a)+'/'+a.b].filter((v,i)=>v!==(String(b.a)+'/'+b.b)[i]).length,1);
   count++;
  }
  for(const reverse of [false,true]){
   const d={...paired.defaults(),kind,level,reverse,turn:4,copies:6};
   const s0=paired.build(d),p=s.plan(s0);
   assert.equal(paired.settings(s0).kind,kind);
   assert.deepEqual(paired.build(paired.settings(s0),s0),s0);
   assert.ok(p.cards[1].demo.comparison.ask);
   assert.ok(p.cards.slice(0,2).every(c=>c.demo.digits&&c.digits));
   assert.ok(p.cards.slice(2,4).every(c=>c.prompts&&!c.digits));
   assert.ok(p.cards.slice(4).every(c=>!c.prompts&&!c.digits&&!c.tip));
   assert.equal(new Set(s.versions(s0).map(p=>p.code)).size,6);
  }
 }
 assert.equal(count,2406);
});
