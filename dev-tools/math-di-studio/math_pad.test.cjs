'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const lessons=require('./lessons.cjs'),math=require('./worksheet_math.js'),view=require('./worksheet_view.js');
const sheets=require('./worksheet_engine.js')(lessons,math),digital=require('./digital_sheet.js');
const review=require('./worksheet_return.js')(sheets,view,digital);
const {keys,rows,edit}=require('./math_pad.js');
const insert=(value,start=value.length,end=start)=>({value,start,end});
const type=(s,chars,limit)=>Array.from(chars).reduce((current,c)=>edit(current,c,limit),s);
const output=p=>digital.file(p,view,{player:'',css:'',hash:''});
test('The pad only writes text. It respects selections, cursor position and the native size limit',()=>{
 assert.equal(new Set(keys).size,keys.length);assert.equal(rows.length,5);
 const text='12.5% × 3/4\n= 5 + 8 − 3 ÷ 1 < 4 > 0';
 assert.deepEqual(type(insert(''),text),insert(text));
 assert.deepEqual(edit(insert('185',1,2),'2'),insert('125',2));
 assert.deepEqual(edit(insert('12',1),'3',2),{...insert('12',1),full:true});
 assert.deepEqual(edit(insert('12',1,2),'4',2),insert('14',2));
 assert.deepEqual(edit(insert('12345',1,4),'back'),insert('15',1));
 assert.deepEqual(edit(insert('4',0),'back'),insert('4',0));
 assert.deepEqual(edit(insert('4',1),'8+2'),insert('4',1));
 for(const item of ['3/4','\n5\n8','3 < 4','10 − 8 = 2']){
  for(let pos=0;pos<=item.length;pos++){
   const before=insert(item,pos);
   for(const key of keys){
    const after=edit(before,key);
    assert.deepEqual(edit(after,'back'),before);
    assert.deepEqual(edit(edit(after,'left'),'right'),after);
   }
  }
 }
});
test('Moving and erasing keeps pasted symbols and combined characters together',()=>{
 for(const cluster of ['🍊','a\u0308','🧑‍🏫','🇨🇦','½']){
  const value='1'+cluster+'2',a=1,b=1+cluster.length;
  assert.deepEqual(edit(insert(value,a),'right'),insert(value,b));
  assert.deepEqual(edit(insert(value,b),'left'),insert(value,a));
  assert.deepEqual(edit(insert(value,b),'back'),insert('12',1));
  assert.deepEqual(edit(insert(value,a,b),'3'),insert('132',2));
  if(cluster.length>1){
   assert.deepEqual(edit(insert(value,a+1),'3'),insert('1'+cluster+'32',b+1));
   assert.deepEqual(edit(insert(value,b-1),'back'),insert('12',1));
  }
 }
});
test('Starting with pad buttons is optional. Older setups reopen. Inconsistent versions and invalid display settings fail validation',()=>{
 const generated=sheets.generate({...sheets.base('bridge'),count:3}),plain={single:false,contrast:false,work:'optional'};
 const prior={...generated,version:'alloflow-math-worksheet/17',digital:plain};
 assert.deepEqual(sheets.restore(prior),sheets.restore(generated));
 const pad={...plain,pad:true};
 assert.throws(()=>sheets.restore({...prior,digital:pad}));
 for(const value of [null,'on',1,0,{},[]])assert.throws(()=>sheets.restore({...generated,digital:{...plain,pad:value}}));
 assert.ok(!sheets.restore({...generated,digital:{...plain,pad:false}}).digital);
 const saved=sheets.restore({...generated,digital:pad});
 assert.deepEqual(saved.digital,pad);assert.deepEqual(saved,sheets.restore(JSON.parse(JSON.stringify(saved))));
 const practice=review.createPractice(sheets.plan(saved),[0,1],'request');
 assert.ok(practice.digital.pad);
});
test('The same plans and student return identifiers work with either display preference, across every skill, versions and mixed tasks',()=>{
 const base={single:false,contrast:true,work:'open',aids:'ask'};
 for(const {id} of math.allSkills(lessons)){
  const s=sheets.generate({...sheets.base(id),level:1,copies:2,digital:base});
  const original=sheets.versions(s),sets=sheets.versions({...s,digital:{...base,pad:true}});
  for(const [i,p] of sets.entries()){
   assert.equal(original[i].code,p.code);
   assert.equal(digital.supportId(original[i],view),digital.supportId(p,view));
   assert.equal(view.pages(p,false),view.pages(original[i],false));
   assert.equal(view.pages(p,true),view.pages(original[i],true));
   assert.match(output(p),/id="pad-mode" checked/);
   assert.match(output(original[i]),/id="pad-mode">/);
  }
 }
 const mixed=require('./writing_sample.cjs')(sheets);
 const list=sheets.versions({...mixed,digital:{...mixed.digital,pad:true}});
 assert.ok(list[0].cards.some(c=>c.written));
 assert.deepEqual(list[0].cards,sheets.plan(mixed).cards);
});
