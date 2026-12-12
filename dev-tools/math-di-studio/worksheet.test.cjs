'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const math=require('./worksheet_math.js'),view=require('./worksheet_view.js');
const skills=require('./lessons.cjs').map(({id,title})=>({id,title}));
const work=require('./worksheet_engine.js')(skills,math);
const own=(lines,example='')=>({...work.base('bridge'),source:'own',lines,example});
const setup=(changes={})=>work.generate({...work.base('bridge'),...changes});
const body=html=>html.slice(html.indexOf('<body>'));
test('Every skill and number range preserves the intended operation in equations, stories and worked models',()=>{
 const calculation=(id,a,b)=>{
  switch(id){
   case 'ten':case 'parts':case 'back':case 'box':case 'story':case 'unbundle':return a-b;
   case 'groups':return a*b;
   case 'share':case 'factor':return a/b;
   case 'quarters':return a/4;
   case 'fraction':return b*a/4;
   case 'half':return a/2;
   case 'tenths':return (a/10)*100;
   default:return a+b;
  }
 };
 let checked=0;
 for(const l of skills)for(const level of [0,1]){
  const id=l.id,pool=math.pool(id,level);
  assert(pool.length>=6&&math.ranges[id][level]);
  assert.equal(new Set(pool.map(p=>p.join('/'))).size,pool.length);
  for(const [a,b] of pool){
   const n=calculation(id,a,b);
   assert(Number.isInteger(n)&&n>=0);
   if(id==='trade')assert(a%10+b>=10&&a>=10&&n<100);
   if(id==='columns')assert(a%10+b%10<10&&n<100&&Math.min(a,b)>9);
   if(id==='unbundle')assert(a%10<b&&a>=20&&b<10);
   if(id==='line')assert(n<=10&&b>0);
   if(id==='back')assert(a>10&&n<10);
   if(id==='bridge')assert(a<10&&b<10&&n>10);
   if(id==='fraction')assert(a%4===0&&[2,3].includes(b));
   if(id==='tenths')assert(n%10===0&&n<=100);
   const example=math.make(id,[a,b]);
   assert.equal(example.n,n);
   assert(example.math.includes('□')&&example.proof.includes(String(n)));
   assert.match(view.visual(example),/aria-label=/);
   for(const style of [0,1,2]){
    const card=math.make(id,[a,b],style);
    assert.equal(card.n,n);assert(card.q&&card.method&&card.cue);
    assert.doesNotMatch(card.q+card.proof+card.method,/undefined|NaN|Infinity/);
    checked++;
   }
  }
 }
 assert(checked>10000);
});
test('Mixed sets, item holds, swaps and all six versions restore exactly without importing solutions',()=>{
 let s=setup({count:12,review:'teen',copies:6});
 const initial=work.plan(s);
 assert.deepEqual(initial.cards.filter(c=>c.id==='teen').length,4);
 const after=work.generate(s,'swap',3);
 assert.notDeepEqual(after.items[3],s.items[3]);
 for(let i=0;i<s.count;i++)if(i!==3)assert.deepEqual(after.items[i],s.items[i]);
 s.items[0][3]=true;s.items[3][3]=true;assert.throws(()=>work.generate(s,'swap',3));
 const versions=work.versions(s);
 assert.equal(new Set(versions.map(v=>v.code)).size,6);
 for(const [i,v] of versions.entries()){
  assert.equal(v.number,i+1);
  assert.deepEqual(v.cards[0],initial.cards[0]);assert.deepEqual(v.cards[3],initial.cards[3]);
  if(i>0)assert.notEqual(v.cards[2].math,versions[i-1].cards[2].math);
 }
 assert.deepEqual(work.versions(JSON.parse(JSON.stringify({...s,answer:322,records:['fake']}))),versions);
 assert.equal(versions[0].s.records,undefined);
 for(const bad of [{version:'earlier'},{skill:'constructor'},{review:s.skill},{count:25},{seed:-1},{copies:7},{items:[]},{items:s.items.map(()=>[9,1,0,false])}]){
  assert.throws(()=>work.restore({...s,...bad}));
 }
});
test('Fading support, print size and stacking preserve the set and keep answers out of the student document',()=>{
 for(const {id} of skills){
  const s=setup({skill:id,count:13,format:'both'}),ref=work.plan(s);
  for(const support of ['guide','plain','model','tools']){
   const plan=work.plan({...s,support,layout:'stack',size:'large'});
   assert.equal(plan.code,ref.code);
   assert.deepEqual(plan.pages.flatMap(p=>p.cards),ref.cards);
   const student=body(view.file(plan,false,'')),key=body(view.file(plan,true,''));
   assert.equal((student.match(/class="ws-response"/g)||[]).length,s.count);
   assert.equal((student.match(/class="ws-mat"/g)||[]).length,support==='tools'?13:support==='guide'?1:0);
   assert.equal((student.match(/class="ws-example"/g)||[]).length,support==='plain'?0:1);
   assert.doesNotMatch(student,/ws-solution|<script|teacher key|\.json|onclick|ws-edit|ws-key/i);
   assert.equal((key.match(/class="ws-solution"/g)||[]).length,s.count);
   assert.equal(plan.pages.length,(key.match(/class="ws-page"/g)||[]).length);
   assert(!key.includes('<input'));
   for(const c of ref.cards)assert(key.includes(c.proof));
  }
 }
});
test('Hand-entered whole-number facts and missing numbers solve exactly, including zero',()=>{
 for(const [expr,n] of [['9-9',0],['? + 8 = 13',5],['19 − □ = 7',12],['__ - 8 = 10',18],['5x?=25',5],['? × 4 = 0',0],
  ['24 ÷ ? = 4',6],['? / 4 = 0',0],['4 * 7 = 28',28],['0/7',0],['3 + 9 | Count the beads.',12],['6 + 2 = ?',8]]){
  assert.equal(work.ownFact(expr,'Test').n,n,expr);
 }
 for(const expr of ['?/0=1','3*?=7','0 × ? = 0','0 / ? = 0','2 - 3','12 ÷ 5','1+1=3','3.5 + 2','?+?=5','3 + ?','9999 + 1','2 + 2 |','1 - 1 | x | y']){
  assert.throws(()=>work.ownFact(expr,'Line 2'),/Line 2/,expr);
 }
 assert.throws(()=>work.plan(own('3 + 2\n4 / 3')),/Line 2/);
 assert.throws(()=>work.plan(own('10 - 4','10 - 4')),/different/);
 assert.throws(()=>work.plan(own('7 × 2\n'.repeat(25))));
});
test('Author text stays text. Private calculations, plans and draft fields do not travel inside custom questions',()=>{
 const s=own('71 + 27 | Find the sum <em>here</em>.');
 const plan=work.plan({...s,title:'<Sample> & "title"',directions:'Try a <diagram>.'});
 const student=body(view.file(plan,false,'')),key=body(view.file(plan,true,''));
 assert.match(student,/&lt;em&gt;/);assert.match(student,/&lt;Sample&gt;/);
 assert.doesNotMatch(student,/71 \+ 27|98|<em>|<diagram>|<Sample>/);
 assert.match(key,/71 \+ 27 = 98/);
 assert.throws(()=>work.restore({...s,lines:'7 x 3 | '+'a'.repeat(87)}));
});
