'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const lessons=require('./lessons.cjs'),math=require('./worksheet_math.js'),view=require('./worksheet_view.js');
const sheets=require('./worksheet_engine.js')(lessons,math),digital=require('./digital_sheet.js');
const review=require('./worksheet_return.js')(sheets,view,digital);
const records=require('./work_record.js'),samples=require('./build_worksheets.cjs')(new Map(),lessons);
const shape=p=>digital.responseShape(p,view);
const full=spec=>{
 const {code,version,support,example,nameLine}=spec;
 return {format:'math-work/1',code,version,support,name:nameLine?'Practice only':'',date:nameLine?'Nov 6':'',example,
  rows:spec.rows.map(({info,options,parts,tools,notes,write,multiple},i)=>{
   let mat;
   if(info.strips)mat=[JSON.stringify(info.rows.map(()=>0))];
   else if(info.jumps){
    const start=info.start??info.min;
    mat=[JSON.stringify([start,start+(start===info.max?-info.by:info.by)])];
   }else if(info.blocks)mat=['0,11','1,1'];
   else if(info.counters)mat=Array.from({length:info.count},(_,j)=>Number(!j&&info.stock!==0));
   else if(info.digits)mat=info.parts.map((_,j)=>String(j<info.digits.count?10+j:j%10));
   else if(info.parts)mat=info.parts.map((_,j)=>String(j));
   else mat=Array.from({length:info.count},(_,j)=>j%3===0);
   return {answer:options?multiple?'A,B':'A':write?'one\ntwo <i>':'0',steps:notes?'\ncarry one\n✓':'',help:i===0,tools,
    parts:parts.map(x=>x?x.at(-1):'48'),mat};
  })};
};
const embed=text=>'<template id="math-work">'+text+'</template>';
test('All examples use the same answers record for a saved web page, JSON, review and continued work',()=>{
 for(const {setup,id} of samples){
  const p=sheets.plan(setup),spec=shape(p),data=full(spec),json=records.encode(data);
  assert.deepEqual(records.parse('\ufeff \n'+json),data,id);
  assert.deepEqual(records.validate(records.parse(embed(json)),spec),data,id);
  const work=review.read(json,[p]);
  assert.deepEqual(work,review.read(embed(json),[p]));
  assert.deepEqual(work,review.findSetup(json,[],samples).result);
  assert.equal(work.rows.length,data.rows.length);
  assert.equal(work.name,data.name);
  assert.ok(!json.includes('carry one\n'));
 }
});
test('All skills, choices and six versions accept matching entries only on the selected supports',()=>{
 let n=0;
 for(const {id} of math.allSkills(lessons)){
  const versions=sheets.versions(sheets.generate({...sheets.base(id),copies:6,choiceCount:3,
   digital:{single:true,contrast:false,work:'optional',aids:'ask'},support:'tools',promptMode:'all'}));
  for(const p of versions){
   const fields=shape(p),data=full(fields);
   const raw=records.encode(data);
   assert.deepEqual(records.validate(records.parse(raw),fields),data);
   assert.equal(review.read(raw,versions).plan,p);
   assert.throws(()=>records.validate(data,shape(versions[p.number%6])),/does not match/);
   assert.throws(()=>records.validate({...data,support:'other'},fields),/does not match/);
   assert.throws(()=>records.validate({...data,code:'other'},fields),/does not match/);
   const missing=structuredClone(data);missing.rows[0].tools=[];
   assert.throws(()=>records.validate(missing,fields));
   n++;
  }
 }
 assert.equal(n,234);
});
test('Only public control descriptions reach a student file. Imported extras cannot supply a field, a title or a question',()=>{
 const privateValue='SENSITIVE_KEY_77',question='Mark both operations. Explain your choices.';
 let s=sheets.generate({...sheets.base('line'),count:2,support:'plain',nameLine:false});
 s=sheets.edit(s,'replace',0,[0,0,0,true,{id:'written',question,answer:privateValue,reason:privateValue,
  tip:'',options:['Add','Divide','Multiply'],multiple:true,correct:[0,2],mat:'pairs',
  prompts:[{q:'Which?',answer:privateValue},{q:'Next?',options:['Red','Blue'],answer:'Blue'}]}]);
 s=sheets.edit(s,'replace',1,[0,0,0,true,{id:'written',question:'Use two lines.',answer:privateValue,reason:privateValue,tip:'',mat:'none'}]);
 const plan=sheets.plan(s),spec=shape(plan);
 for(const text of [JSON.stringify(spec),digital.file(plan,view,{player:'',hash:'',css:''})]){
  assert.ok(!text.includes(privateValue));assert.doesNotMatch(text,/correct":|teacher-review/);
 }
 const good=full(spec);
 good.rows[1].answer='a <b>c</b>\n</template> <script>ignored</script> & ñ';
 const source=structuredClone(good);
 source.title='UNTRUSTED';source.rows[0].question='<img src=x>';source.rows[0].correct=[1];
 source.rows[0].control='#name';source.code=plan.code;source.shape={rows:[]};
 const raw=records.encode(source);
 assert.doesNotMatch(raw,/[<>&]/);
 const normalized=records.validate(records.parse(embed(raw)),spec);
 assert.deepEqual(normalized,good);
 const work=review.read(raw,[plan]);
 assert.equal(work.rows[0].answer,'A · Add\nB · Divide');assert.equal(work.plan.cards[0].q,question);
 assert.equal(work.rows[1].answer,good.rows[1].answer);
 for(const answer of ['B,A','A,A','D','A,B,C,D',' A','A,','AA']){
  const x=structuredClone(good);x.rows[0].answer=answer;assert.throws(()=>records.validate(x,spec));
 }
});
test('Clip nothing. Reject malformed or wrong work before assigning any control, with no fallback to made-up settings',()=>{
 const p=sheets.plan(samples.find(x=>x.id==='doubles').setup),spec=shape(p),good=full(spec);
 const json=records.encode(good),tag=embed(json),first=good.rows[0];
 for(const input of ['',json+json,tag+tag,embed(''),'<template>text</template>',JSON.stringify({format:'other'}),
  '{"format":"math-work/1","payload":"'+tag+'"}',null,' '.repeat(records.limit+1)])assert.throws(()=>records.parse(input));
 for(const changes of [{name:'a'.repeat(37)},{date:'\n'},{rows:good.rows.slice(1)},{rows:[null,...good.rows.slice(1)]},
  {format:'new'},{version:0},{version:'1'},{example:['solution']}]){
  assert.throws(()=>records.validate({...good,...changes},spec));
 }
 for(const changed of [{answer:'\n'},{steps:'A\u0001'},{steps:'\u202e'},{tools:['mat']},{tools:['demo-start','demo-start']},
  {parts:[]},{parts:['Bogus']},{mat:['no']},{mat:[...first.mat,false]},{help:'yes'}]){
  const x=structuredClone(good);Object.assign(x.rows[0],changed);
  assert.throws(()=>records.validate(x,spec));assert.throws(()=>review.read(records.encode(x),[p]));
 }
 assert.deepEqual(records.validate(good,spec),good);
 assert.equal(records.encode(good),json);
});
