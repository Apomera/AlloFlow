'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const skills=require('./lessons.cjs'),math=require('./worksheet_math.js'),view=require('./worksheet_view.js');
const sheets=require('./worksheet_engine.js')(skills,math),digital=require('./digital_sheet.js');
const html=plan=>digital.file(plan,view,{player:'',css:'',hash:''});
const setup=(options={})=>sheets.generate({...sheets.base('bridge'),support:'plain',...options});
test('Spoken math preserves the unknown, decimal precision, arithmetic signs, inequalities and fractions',()=>{
 for(const [symbol,phrase] of [
  ['□ + 18 = 41','missing number plus 18 equals 41'],['3 × □ = 21','3 times missing number equals 21'],
  ['12 ÷ 4 = □','12 divided by 4 equals missing number'],['9 − 4 = □','9 minus 4 equals missing number'],
  ['1/2 of 18 = □','1 half of 18 equals missing number'],['3/4 > 2/3','3 fourths greater than 2 thirds'],
  ['0.04 = □%','0 point 0 4 equals missing number percent'],['7/10 full.','7 tenths full.'],['x² ≤ 4','x squared less than or equal to 4']
 ])assert.equal(digital.words(symbol),phrase);
 for(const {id} of skills){
  const m=math.make(id,math.pool(id,1)[0]);
  assert.match(digital.words(m.math),/missing number/);
  assert.doesNotMatch(digital.words(m.math),/[□=÷×+%−]/);
 }
});
test('The selected digital, printed and teacher versions share item order, hints, mats and codes for all skills',()=>{
 for(const {id} of skills)for(const support of ['guide','tools','plain','model']){
  const s=setup({skill:id,support,copies:2,count:6,layout:'stack'});
  for(const plan of sheets.versions(s)){
   const page=html(plan),print=view.pages(plan);
   assert(page.includes(plan.code)&&print.includes(plan.code)&&view.pages(plan,true).includes(plan.code));
   assert(page.includes('Version '+plan.number));
   assert.equal((page.match(/class="response"/g)||[]).length,plan.cards.length);
   assert.equal((page.match(/class="mat"/g)||[]).length,(print.match(/class="ws-mat"/g)||[]).length);
   assert.equal((page.match(/class="hint"/g)||[]).length,(print.match(/class="ws-hint"/g)||[]).length);
   assert.equal(page.includes('Worked example'),Boolean(plan.model));
   let cursor=0;
   plan.cards.forEach((c,i)=>{
    const start=page.indexOf('id="prompt-'+(i+1)+'"'),end=page.indexOf('id="answer-'+(i+1)+'"');
    assert(start>cursor&&end>start);cursor=end;
    assert(page.slice(start,end).includes(view.safe(digital.words(c.q))));
   });
   assert.doesNotMatch(page,/NaN|undefined|ws-solution|onclick=|<form|<iframe/);
  }
 }
});
test('Only public text crosses into digital files, including for custom questions and readings',()=>{
 const item=[0,0,0,true,{id:'written',question:'Find <x> & explain.',answer:'SECRET1',reason:'SECRET2',reading:'What is <x>?',tip:'Draw it.',mat:'quarters'}];
 const s=sheets.edit(setup({count:1,nameLine:false}),'replace',0,item);
 const next=sheets.edit(s,'insert',1,[0,0,0,true,{id:'own',unit:'SECRET3',line:'187 + 272 | Tell a story.',mat:'none',tip:''}]);
 const plan=sheets.plan(next),page=html(plan);
 assert.match(page,/Find &lt;x&gt; &amp; explain/);assert.match(page,/What is &lt;x&gt;\?/);
 assert.doesNotMatch(page,/<x>|SECRET|187|272|459|id="name"|id="date"/);
 assert.match(view.pages(plan,true),/SECRET2/);
 assert.doesNotMatch(view.pages(plan),/What is/);
 assert.throws(()=>sheets.edit(s,'replace',0,[...item.slice(0,4),{...item[4],reading:'a'.repeat(181)}]));
});
test('Digital defaults travel through edits, saved setups and pasted lists without altering the print copy',()=>{
 const s=setup(),options={single:true,contrast:true,work:'off'};
 const input={...s,digital:{...options,extra:'ignored'}};
 const v=sheets.plan(JSON.parse(JSON.stringify(input)));
 assert.deepEqual(v.s.digital,options);
 assert.equal(view.pages(v),view.pages(sheets.plan(s)));
 assert.equal(v.code,sheets.plan(s).code);
 const page=html(v);
 assert.match(page,/id="single" checked/);assert.match(page,/value="contrast" selected/);
 assert.doesNotMatch(page,/class="working"/);
 const moved=sheets.edit(v.s,'move',0,3);
 assert.deepEqual(sheets.resize(moved,8).digital,options);
 assert.deepEqual(sheets.editable({...v.s,source:'own',lines:'7 + 6',example:''}).digital,options);
 for(const bad of [null,{},'true',{...options,work:'<div>'},{...options,single:1}])assert.throws(()=>sheets.restore({...s,digital:bad}));
});
