'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const native=require('./lessons.cjs'),math=require('./worksheet_math.js'),skills=math.allSkills(native);
const sheets=require('./worksheet_engine.js')(native,math),notes=require('./contrast_notes.js');
const guide=require('./skill_guide.js')(sheets,math,skills,notes);
const ids=(query,topic)=>guide.search(query,topic).rows.map(r=>r.id);
const first=query=>guide.search(query).rows[0];

test('each skill offers one reproducible model and a guided sequence with an independent check',()=>{
 assert.deepEqual(ids('').sort(),skills.map(s=>s.id).sort());
 for(const row of guide.records){
  assert.ok(ids(row.notice).includes(row.id),row.id+' observation');
  assert.ok(ids(row.label).includes(row.id),row.id+' title');
  assert.ok(ids('',row.topic).includes(row.id));
  const d=guide.lesson(row),p=d.plan;
  assert.equal(d.model.id,row.id);
  assert.deepEqual([d.model.a,d.model.b],row.pair);
  assert.equal(d.show,notes.detail(d.model));
  assert.equal(d.expected,notes.detail(p.cards[0]));
  assert.ok(d.review&&d.review.id!==row.id&&d.next&&d.next.id!==row.id);
  assert.deepEqual(p.cards.map(c=>c.step),['together','together','turn','turn','exit']);
  assert.ok(p.cards.slice(0,2).every(c=>c.prompts?.length===2&&c.tip));
  assert.ok(p.cards.slice(2).every(c=>!c.prompts&&!c.tip&&c.mat==='none'&&!c.options));
  assert.equal(new Set([p.model,...p.cards].map(sheets.lessons.identity)).size,6);
  assert.equal(sheets.plan(sheets.lessons.build(d.settings)).code,p.code);
 }
});
test('every indexed equation resolves to the correct skill, number order and location of the unknown',()=>{
 let count=0;
 for(const skill of skills){
  const id=skill.id;
  for(const pair of math.pool(id,1)){
   const card=math.make(id,pair),result=guide.search(card.math);
   const row=result.rows.find(r=>r.id===id);
   assert.ok(result.exact&&row,card.math);
   assert.deepEqual(row.pair,pair);count++;
   if(process.env.STUDIO_GUIDE_ALL){
    const lesson=guide.lesson(row);
    assert.equal(lesson.model.math,card.math);
    assert.equal(lesson.model.n,card.n);
    assert.ok(lesson.plan.cards.slice(2).every(c=>!c.prompts&&!c.tip&&c.mat==='none'));
   }
  }
 }
 assert.ok(count>9000);
});
test('wording, operation aliases, observations, multiple possible skills and topic filters',()=>{
 assert.equal(first('counts the starting point as a jump').id,'line');
 assert.equal(first('takes smaller digit from larger').id,'regroupSubtract');
 assert.deepEqual(ids('does not borrow'),['unbundle','regroupSubtract','tradePlaces','crossZeros']);
 assert.deepEqual(ids('without borrowing'),['columnSubtract','wideSubtract']);
 assert.deepEqual(ids('carries'),['trade','regroupAdd','carryPlaces']);
 assert.ok(ids('missing number').includes('box'));
 assert.deepEqual(ids('8+8'),['doubles','bridge']);
 assert.equal(first('42 – 17').id,'regroupSubtract');
 assert.equal(first(' 42 - 17 = 25 ').id,'regroupSubtract');
 assert.equal(first('5 x __ = 20').id,'factor');
 assert.equal(first('15 / 3').id,'share');
 assert.equal(first('4*5').id,'groups');
 assert.equal(first('0.4').id,'tenths');
 assert.equal(first('□+5=10').id,'box');
 assert.deepEqual(ids('5 + ? = 10'),['ten','story']);
 assert.deepEqual(ids('5 + ? = 10','0'),['ten']);
 assert.equal(guide.search('42-17',1).total,1);
 assert.equal(ids('42-17',1).length,0);
 assert.equal(ids('<img src=x onerror=alert(1)>').length,0);
});
test('a fraction can suggest several representations, while a completed skill form stays exact',()=>{
 assert.deepEqual(ids('¾'),['fraction','makeWhole','equivalent','compareHalf']);
 assert.deepEqual(ids('4/8'),['makeWhole','compareHalf']);
 assert.deepEqual(ids('3/4 = ?/8'),['equivalent']);
 assert.deepEqual(ids('3/4 of 20'),['fraction']);
 assert.deepEqual(ids('1/2 □ 1/2'),['compareHalf']);
 assert.deepEqual(ids('3/4 + ?/4 = 1'),['makeWhole']);
 for(const q of ['1/2','2/4','3/4','4/8','1/6','1/12']){
  for(const row of guide.search(q).rows)assert.ok(guide.lesson(row).model.math.includes(q));
 }
});
test('unsupported but valid arithmetic stays editable, invalid arithmetic never becomes a model',()=>{
 assert.equal(first('225 + 245').id,'carryPlaces');
 const outside=guide.search('25 + 445');
 assert.equal(outside.fact.n,470);assert.equal(outside.rows.length,0);
 assert.equal(guide.search('22 + ? = 180').fact.n,158);
 for(const query of ['42-17=24','3/0','8 ÷ 0','7 - 8','6+?=?','? + 10 = 3']){
  const item=guide.search(query);assert.ok(item.issue,query);
  assert.equal(item.rows.length,0);assert.ok(!item.fact);
 }
});
test('model, reversed sum and inverse equation are protected without altering the searched lesson',()=>{
 const sheet=sheets.plan(sheets.generate(sheets.base('bridge'))),before=JSON.stringify(sheet);
 for(const q of ['6+9','9+6','15-9','15-6']){
  const row=first(q),d=guide.lesson(row),proposal=guide.placement(sheet,d.model,row);
  assert.match(proposal.message,/already shows/);
  assert.ok(!sheets.examples.conflict(guide.lesson(proposal.row).model,sheet.model));
  assert.equal(guide.lesson(row).plan.code,d.plan.code);
 }
 assert.equal(JSON.stringify(sheet),before);
 const ok=first('42-17');
 assert.deepEqual(guide.placement(sheet,guide.lesson(ok).model,ok),{row:ok});
});
