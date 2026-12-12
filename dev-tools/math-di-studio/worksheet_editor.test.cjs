'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const math=require('./worksheet_math.js'),view=require('./worksheet_view.js');
const work=require('./worksheet_engine.js')(require('./lessons.cjs'),math);
const start=(changes={})=>work.generate({...work.base('bridge'),support:'plain',...changes});
const written=(props={})=>[0,0,0,true,{id:'written',question:'Compare 3/4 & 2/3. <Explain>',
 answer:'3/4 is greater',reason:'Private solution · 9/12 > 8/12',tip:'Use equal parts.',mat:'quarters',authored:true,...props}];
const fact=(line='□ + 18 = 41')=>[0,0,0,true,{id:'own',line,unit:'beads',tip:'',mat:'none',authored:true}];
const qs=s=>work.plan(s).cards.map(c=>c.q);
test('An Edition 9 setup keeps the same numbers, holds and codes when upgraded',()=>{
 const s=start({count:8,review:'teen',copies:4});s.items[4][3]=true;
 const {font,space,columns,nameLine,...prior}=s;
 prior.version='alloflow-math-worksheet/1';
 const upgraded=work.restore(prior);
 assert.deepEqual(upgraded,s);
 assert.deepEqual(work.versions(prior),work.versions(s));
 assert.throws(()=>work.restore({...prior,items:work.editable(s).items}));
 assert.throws(()=>work.restore({...prior,space:'grid'}));
 assert.equal(prior.version,'alloflow-math-worksheet/1');
});
test('Moving, copying and resizing mixed review preserves each question and the original sheet',()=>{
 const s=start({count:7,review:'teen'}),original=JSON.stringify(s),first=qs(s);
 const moved=work.edit(s,'move',1,5);
 assert.equal(work.plan(moved).cards[5].id,'teen');
 const copy=work.edit(moved,'duplicate',5);
 assert.deepEqual(qs(copy),[first[0],...first.slice(2,6),first[1],first[1],first[6]]);
 assert.deepEqual(work.edit(copy,'remove',6),moved);
 const bigger=work.resize(moved,24);
 assert.deepEqual(qs(bigger).slice(0,7),qs(moved));
 assert.deepEqual(work.resize(bigger,7),moved);
 assert.equal(JSON.stringify(s),original);
 assert.throws(()=>work.edit(bigger,'duplicate',0));
 assert.throws(()=>work.edit(s,'move',0,7));
 assert.throws(()=>work.edit(work.resize(s,1),'remove',0));
});
test('Across six versions the authored equations and text stay fixed, and flexible problems keep their teaching choices',()=>{
 let s=start({copies:6});
 s=work.edit(s,'replace',0,fact());
 s=work.edit(s,'insert',1,written());
 const token=[...math.pool('groups',0)[0],2,false,{id:'groups',level:0,tip:'Draw each group.',mat:'skill',authored:true}];
 s=work.edit(s,'replace',2,token);
 const sets=work.versions(JSON.parse(JSON.stringify(s)));
 assert.equal(sets.length,6);
 for(const v of sets){
  assert.deepEqual(v.cards.slice(0,2),sets[0].cards.slice(0,2));
  assert.equal(v.cards[0].n,23);assert.equal(v.cards[0].unit,'beads');
  assert.deepEqual(v.s.items[2].slice(2),token.slice(2));
 }
 assert.notEqual(sets[0].cards[2].q,sets[1].cards[2].q);
 const next=work.rebuild(s,{...s,skill:'half',format:'math',level:0});
 assert.deepEqual(next.items.slice(0,3),s.items.slice(0,3));
 assert.equal(work.plan(next).cards[3].id,'half');
 assert.throws(()=>work.generate(s,'swap',1));
});
test('Custom teacher notes and answers stay on the key, hints and work mats stay on the student sheet',()=>{
 const s=work.edit(start({count:1,space:'grid',columns:'single',font:'mono',nameLine:false}),'replace',0,written());
 const plan=work.plan(s),student=view.file(plan,false,''),key=view.file(plan,true,'');
 assert.match(student,/3\/4 &amp; 2\/3\. &lt;Explain&gt;/);
 assert.match(student,/ws-single ws-grid ws-mono/);
 assert.match(student,/Use equal parts\./);assert.match(student,/4 empty equal sections/);
 assert.doesNotMatch(student,/ws-name|3\/4 is greater|Private solution|9\/12|<Explain>|<script|onclick/);
 assert.match(key,/3\/4 is greater/);assert.match(key,/9\/12 &gt; 8\/12/);
 assert.doesNotMatch(key,/Use equal parts|ws-response/);
});
test('Converting a teacher list retains layout, large type, example and exact story wording',()=>{
 const prior={...work.base('bridge'),source:'own',size:'large',layout:'stack',space:'ruled',font:'serif',
  lines:'24 / ? = 4 | Share 24 pens. How many groups of four?\n9 - 9',example:'3 + 7'};
 const s=work.editable(prior);
 assert.equal(s.size,'large');assert.equal(s.layout,'stack');assert.equal(s.space,'ruled');assert.equal(s.font,'serif');
 assert.deepEqual(qs(s),qs(prior));assert.equal(work.plan(s).code,work.plan(prior).code);
 assert.equal(work.plan(s).model.proof,'3 + 7 = 10');
 assert.deepEqual(work.plan(s).cards.map(c=>c.n),[6,0]);
 assert.throws(()=>work.edit(s,'insert',0,fact('3 + 7')),/example/);
});
test('Invalid custom fields cannot enter a setup or reveal a model answer',()=>{
 const s=start(),model=work.plan({...s,support:'guide'}).model;
 for(const bad of [written({answer:'  '}),written({question:'a'.repeat(111)}),written({reason:'a'.repeat(97)}),
  written({mat:'skill'}),written({tip:'a'.repeat(59)}),written({id:'constructor'}),fact('24 / 0')]){
  assert.throws(()=>work.edit(s,'replace',0,bad));
 }
 const conflict=work.edit(s,'replace',0,fact(model.math+' | A different story'));
 assert.throws(()=>work.restore({...conflict,support:'guide'}),/example/);
 const protectedSet=work.rebuild(conflict,{...s,support:'guide'});
 assert.equal(work.plan(protectedSet).model,null);
 assert.equal(work.plan(protectedSet).cards[0].q,'A different story');
});
test('Appending a list is atomic, protects the example and keeps every version in sync',()=>{
 const s=start({support:'guide',count:22,copies:3}),prior=qs(s);
 const list={...work.base('bridge'),source:'own',lines:work.plan(s).model.math+'\n20 / 4',example:'11 + 3'};
 const result=work.appendList(s,list);
 assert.equal(result.count,24);assert.equal(result.support,'plain');
 assert.deepEqual(qs(result),prior.concat(qs(list)));
 for(const v of work.versions(result))assert.deepEqual(v.cards.slice(-2).map(c=>c.q),qs(list));
 assert.throws(()=>work.appendList(result,list),/24/);
 assert.equal(result.count,24);assert.deepEqual(qs(s),prior);
});
