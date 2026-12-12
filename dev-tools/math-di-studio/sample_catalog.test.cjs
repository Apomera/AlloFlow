'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const lessons=require('./lessons.cjs'),math=require('./worksheet_math.js'),view=require('./worksheet_view.js');
const sheets=require('./worksheet_engine.js')(lessons,math),digital=require('./digital_sheet.js');
const review=require('./worksheet_return.js')(sheets,view,digital);
const catalog=require('./sample_catalog.js');
const registry=require('./build_worksheets.cjs')(new Map(),lessons);
const entries=registry.map(set=>{
 const plan=sheets.plan(set.setup);
 const record=catalog.describe(set,plan,math.allSkills(lessons),view,digital);
 return {set,plan,record};
});
const find=(text='',filter='')=>entries.filter(x=>catalog.matches(x.record,text,filter)).map(x=>x.set.id);
const packet=plan=>({
 format:'math-work/1',code:plan.code,support:digital.supportId(plan,view),version:1,name:'',date:'',example:[],
 rows:plan.cards.map((c,i)=>{
  const info=digital.matInfo(c,digital.aids(plan,i,view).tool);
  const mat=info.jumps||info.strips?['']:info.blocks?['','']:info.parts?info.parts.map(()=>''):
   Array(info.count).fill(info.counters?0:false);
  return {answer:'',steps:'',mat,help:false,tools:[],parts:(c.prompts||[]).map(()=>'')};
 })
});
const html=data=>'<template id="math-work">'+JSON.stringify(data)+'</template>';
test('Find and preview every public sample without indexing its key',()=>{
 assert.ok(registry.length>=20);
 assert.equal(new Set(registry.map(s=>s.id)).size,registry.length);
 for(const {set,record,plan} of entries){
  assert.ok(find(set.name).includes(set.id));assert.ok(find(set.code.toLowerCase()).includes(set.id));
  assert.ok(find(plan.title).includes(set.id));assert.ok(record.tags.length);
  assert.deepEqual(record.questions,plan.cards.map(c=>({q:c.q,stage:view.stepLabel(c)})));
  const clone=structuredClone(plan);
  for(const c of clone.cards){
   c.proof=c.method=c.n=c.tip='HIDDEN_ANSWER';
   if(c.prompts)for(const item of c.prompts)item.answer='HIDDEN_ANSWER';
  }
  const item=catalog.describe(set,clone,math.allSkills(lessons),view,digital);
  assert.doesNotMatch(JSON.stringify(item),/hidden.?answer/i);
 }
});
test('Topics combine with questions, codes and supported teaching features',()=>{
 assert.deepEqual(find('1dycfjf'),['try','teach']);
 assert.deepEqual(find('1DYCFJF','request'),['try']);
 assert.deepEqual(find('1dycfjf hint shown'),['teach']);
 assert.deepEqual(find('36 + 17','pad'),['writing']);
 assert.ok(find('2 digit','decision').includes('decision'));
 assert.deepEqual(find('custom alternatives','chosen'),['explain']);
 assert.deepEqual(find('inverse','subtract'),['difference']);
 assert.deepEqual(find('unknown','divide'),['quotient']);
 assert.deepEqual(find('missing number','amounts').sort(),['difference','quotient']);
 assert.deepEqual(find('near double','paired'),['doubles']);
 assert.ok(find('fractions','strips').includes('strips'));
 assert.ok(find('equal','divide').includes('counters'));
 assert.ok(find('','compare').includes('compare'));
 assert.ok(find('grid','blocks').includes('writing'));
 assert.ok(find('number lines','add').includes('jumps'));
 assert.deepEqual(find('unlikely phrase'),[]);
 assert.deepEqual(find('','not-a-filter'),[]);
});
test('Only a single verified sample can be offered. The open setup takes priority, even if other matches exist',()=>{
 const different=sheets.versions(sheets.generate({...sheets.base('box'),count:2}));
 for(const {set,plan} of entries){
  const file=html(packet(plan));
  const direct=review.read(file,[plan]),match=review.findSetup(file,different,registry);
  assert.equal(match.set,set);
  assert.deepEqual(match.result,direct);
  const chosen=review.findSetup(file,[plan],registry);
  assert.equal(chosen.set,undefined);assert.equal(chosen.result.plan,plan);
  assert.throws(()=>review.findSetup(file,different,[...registry,set]));
 }
});
test('Same questions with different supports resolve independently. Corrupt and partial lookalikes fail',()=>{
 const ask=entries.find(x=>x.set.id==='try'),upfront=entries.find(x=>x.set.id==='teach');
 const data=packet(ask.plan),read=d=>review.findSetup(html(d),[upfront.plan],registry);
 assert.equal(ask.plan.code,upfront.plan.code);
 assert.notEqual(data.support,packet(upfront.plan).support);
 assert.equal(read(data).set,ask.set);
 for(const change of [{rows:[]},{code:'XXXXXXX'},{support:null},{version:2},{version:0},{format:'other'},
  {name:'a'.repeat(40)},{rows:[{...data.rows[0],tools:['bogus']},...data.rows.slice(1)]}]){
  assert.throws(()=>read({...data,...change}));
 }
 assert.throws(()=>review.findSetup(html(data)+html(data),[upfront.plan],registry));
});
