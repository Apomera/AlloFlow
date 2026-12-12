'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const lessons=require('./lessons.cjs'),math=require('./worksheet_math.js'),view=require('./worksheet_view.js');
const s=require('./worksheet_engine.js')(lessons,math),digital=require('./digital_sheet.js');
const bank=require('./question_bank.js')(s,view);
const own=(lines='8357-198',example='')=>s.plan({...s.base('bridge'),source:'own',lines,example});
const configured=(id,changes={})=>s.plan(s.generate({...s.base(id),...changes}));
const content=p=>digital.file(p,view,{hash:'',player:'',css:''});
const visible=(p,c,i)=>{
 const {tool,hint}=view.support(c,i,p);
 return [c.q,c.n,c.options,c.correct,c.reading,c.unit,c.step,tool,c.tip||(hint?c.cue:''),
  c.digits,c.blocks,c.jumps,c.counters,c.strips,c.prompts,c.demo?.proof||(!i&&p.model?.proof)||''];
};
test('A copy keeps the math, spoken question, explicit steps, printed supports and multiple forms of response',()=>{
 const target=own();
 let n=0;
 for(const skill of math.allSkills(lessons))for(const level of [0,1]){
  const source=configured(skill.id,{level,support:'guide',count:3,choiceCount:3,promptMode:'first'});
  const before=JSON.stringify([source,target]);
  const draft=bank.build(target,source,[0,1,2]);
  const next=s.plan(draft.setup);
  assert.equal(next.cards.length,4);
  source.cards.forEach((c,i)=>{
   assert.deepEqual(visible(next,next.cards[1+i],1+i).slice(0,-1),visible(source,c,i).slice(0,-1),skill.id);
   n++;
  });
  assert.equal(before,JSON.stringify([source,target]));
 }
 assert.equal(n,234);
});
test('Attach examples and add a section before a chosen problem without sending private keys to students',()=>{
 const target=configured('groups',{copies:2,support:'plain',count:3,digital:{single:true,contrast:true,work:'open'}});
 const p=s.plan(require('./section_sample.cjs')(s));
 const draft=bank.build(target,p,[0,2],{at:1,examples:true,title:'Read the story',directions:'Point to the group.',page:true});
 const next=s.plan(draft.setup);assert.equal(draft.at,1);
 assert.deepEqual(next.cards.map(c=>c.q),[target.cards[0].q,p.cards[0].q,p.cards[2].q,...target.cards.slice(1).map(c=>c.q)]);
 assert.equal(next.cards[1].section.title,'Read the story');
 assert.equal(next.cards[1].section.end,2);assert.ok(next.cards[1].pageBefore);
 assert.equal(next.cards[2].demo.proof,p.cards[2].demo.proof);
 assert.equal(draft.counts.fixed,2);assert.equal(draft.counts.examples,2);
 assert.equal(next.cards[1].demo.proof,p.model.proof);
 assert.deepEqual(next.s.digital,target.s.digital);
 const raw=s.editable(p.s);
 raw.title='UNRELATED-SHEET-HEADER';raw.directions='UNRELATED-SHEET-NOTE';
 raw.items[1]=[0,0,0,true,{id:'written',mat:'none',question:'How many?',reading:'Say the total.',
  tip:'Say it.',answer:'PRIVATE-KEY',reason:'PRIVATE-REASON'}];
 raw.items[4][4].tip='UNSELECTED-PROMPT';
 const input=s.plan(raw);
 const moved=bank.build(target,input,[1]);
 const student=content(s.plan(moved.setup));
 assert.doesNotMatch(JSON.stringify(moved.setup),/UNRELATED-SHEET|UNSELECTED-PROMPT/);
 assert.doesNotMatch(student,/PRIVATE-KEY|PRIVATE-REASON|UNSELECTED-PROMPT/);
 assert.match(student,/Say the total/);assert.match(view.pages(s.plan(moved.setup),true),/PRIVATE-KEY/);
});
test('Independent review suppresses examples and help. Authored alternatives stay fixed and reversible.',()=>{
 const src=s.plan(require('./decision_sample.cjs')(s)),target=own();
 const r=bank.build(target,src,[0,1,2],{mode:'review',examples:true});
 assert.ok(r.cards.every(c=>!c.demo&&!c.prompts&&!c.blocks&&!c.tip&&c.hideHelp&&c.step==='review'));
 assert.ok(r.setup.items[1][4].prompts);
 const written=s.editable(target.s);
 written.items[0]=[0,0,0,true,{id:'written',mat:'none',question:'Choose both even numbers.',reason:'Count by twos.',
  tip:'Use pairs.',options:['8','7','12'],multiple:true,correct:[0,2]}];
 for(const mode of ['review','sheet','keep']){
  const d=bank.build(target,s.plan(written),[0],{mode,held:false});
  assert.deepEqual(d.cards[0].options,['8','7','12']);assert.deepEqual(d.cards[0].correct,[0,2]);
  assert.equal(d.counts.fixed,1);
 }
});
test('Chosen source version, number limits and held questions survive in subsequent versions',()=>{
 const plan={...s.lessons.defaults('crossZeros',0),copies:3,modelPair:[502,176],format:'math',shared:false};
 plan.bounds[0]=[502,502];plan.bounds[1]=[150,200];
 const versions=bank.parse(JSON.stringify(s.lessons.build(plan)));
 const target=configured('groups',{copies:3,support:'plain'});
 const selected=versions[2],exact=selected.cards.slice(0,2).map(c=>c.proof);
 for(const held of [true,false]){
  const draft=bank.build(target,selected,[0,1],{held,examples:true});
  const out=s.versions(draft.setup);assert.equal(out.length,3);
  assert.deepEqual(out[0].cards.slice(-2).map(c=>c.proof),exact);
  assert.equal(out[0].cards.at(-2).demo.proof,selected.model.proof);
  for(const v of out)for(const c of v.cards.slice(-2))assert.ok(c.a===502&&c.b>=150&&c.b<=200&&c.b!==176);
  assert.equal(new Set(out.map(v=>v.cards.slice(-2).map(c=>c.proof).join())).size,held?1:3);
 }
});
test('Handle repeats deliberately, protect examples, require a teacher setup and leave capacity intact',()=>{
 const target=own('51+3','41+25'),source=own('3+51\n25+41\n16+5');
 const rows=bank.entries(target,source);
 assert.ok(rows[0].repeated&&rows[1].conflict&&!rows[2].repeated);
 assert.throws(()=>bank.build(target,source,[1]),/models/);
 assert.equal(bank.build(target,source,[0]).counts.repeats,1);
 assert.throws(()=>bank.build(target,own('12-4','51+3'),[0],{examples:true}),/gives away/);
 assert.throws(()=>bank.build(target,own('12-4','18+2'),[0],{examples:true,at:0}),/opening model/);
 for(const list of [[],[-1],[0,0],[1,0],[3],[0.5]])assert.throws(()=>bank.build(target,source,list));
 assert.throws(()=>bank.build(configured('bridge',{count:24}),source,[2]),/24/);
 for(const raw of ['{}','<html>','null','[]','x'.repeat(262145)])assert.throws(()=>bank.parse(raw));
 assert.throws(()=>bank.parse('{"format":"math-work/1"}'),/student work/);
 assert.equal(bank.parse('\uFEFF'+JSON.stringify(target.s))[0].code,target.code);
});
test('Bring a grid or a writing override and leave the worksheet defaults alone',()=>{
 const target=configured('groups',{space:'ruled',workRows:4,support:'plain'});
 const original=s.editable(configured('parts',{space:'grid',workRows:6}).s);
 original.items[1][4].room={kind:'none'};
 const p=s.plan(original);
 for(const writing of [true,false]){
  const d=bank.build(target,p,[0,1],{mode:'review',writing});
  const snapshot=d.cards.map(c=>view.writing.settings(d.setup,c));
  assert.deepEqual(snapshot,writing?[{kind:'grid',rows:6},{kind:'none'}]:Array(2).fill({kind:'ruled',rows:4}));
  assert.equal(d.setup.space,'ruled');assert.equal(d.setup.workRows,4);
 }
});
