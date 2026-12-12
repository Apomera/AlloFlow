'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const lessons=require('./lessons.cjs'),math=require('./worksheet_math.js'),view=require('./worksheet_view.js');
const sheets=require('./worksheet_engine.js')(lessons,math),digital=require('./digital_sheet.js');
const review=require('./worksheet_return.js')(sheets,view,digital);
const file=plan=>digital.file(plan,view,{css:'',player:'',hash:''});
const written=(extra={})=>[0,0,0,true,{id:'written',question:'Which fractions equal one half?',tip:'',mat:'none',
 reason:'PRIVATE explanation',options:['2/4','1/4','3/6'],multiple:true,correct:[0,2],...extra}];
const basic=()=>sheets.generate({...sheets.base('bridge'),count:2,support:'plain',choiceCount:3});
function check(c,count){
 assert.equal(c.options.length,count);
 assert.equal(new Set(c.options).size,count);
 assert.equal(c.multiple,false);
 assert.equal(c.correct.length,1);
 const label=String(c.n)+(c.unit==='%'?'%':'');
 assert.equal(c.options[c.correct[0]],label);
 assert.equal(view.keyAnswer(c),'ABCD'[c.correct[0]]+' · '+label+(c.unit&&c.unit!=='%'?' '+c.unit:''));
 for(const option of c.options){
  const n=Number(option.replace('%',''));
  assert(Number.isInteger(n)&&n>=0&&n<=9999);
  if(['ten','back','line','parts'].includes(c.id))assert(n<=10);
  if(['bridge','teen'].includes(c.id))assert(n<=19&&Math.abs(n-c.n)<=3);
  if(c.id==='tenths')assert(n<=100&&n%10===0&&option.endsWith('%'));
 }
}
test('All skill ranges, equations, stories and alternate versions have distinct choices and a matching key',()=>{
 for(const {id} of lessons)for(const level of [0,1])for(const choiceCount of [2,3,4]){
  const s=sheets.generate({...sheets.base(id),level,count:6,choiceCount,copies:3});
  const positions=new Set();
  for(const plan of sheets.versions(s))for(const c of plan.cards){
   check(c,choiceCount);positions.add(c.correct[0]);
  }
  assert(positions.size>1,id);
 }
 const s={...sheets.base('ten'),source:'own',lines:'? + 1 = 1'+'\n9998 + ? = 9999\n9999 / 1\n0 * 1',example:'',choiceCount:4};
 for(const c of sheets.plan(s).cards)check(c,4);
 assert.deepEqual(sheets.plan(sheets.editable(s)).cards.map(c=>c.options),sheets.plan(s).cards.map(c=>c.options));
});
test('Per-question overrides and option order survive moving, resizing, saving and changing instruction',()=>{
 const s=sheets.choiceStart('bridge');
 const original=sheets.plan(s);
 assert.deepEqual(original.cards.map(c=>c.options?.length),[2,3,4,undefined]);
 const moved=sheets.resize(sheets.edit(s,'move',2,0),5);
 const plan=sheets.plan(JSON.parse(JSON.stringify({...moved,choiceCount:2,support:'plain',size:'large'})));
 assert.deepEqual(plan.cards.map(c=>c.options?.length),[4,2,2,undefined,2]);
 assert.deepEqual(plan.cards[0].options,original.cards[2].options);
 const fresh=sheets.plan(sheets.generate(plan.s,'fresh'));
 assert.notEqual(plan.cards[0].math,fresh.cards[0].math);check(fresh.cards[0],4);
 const old=sheets.generate(sheets.base('ten')),legacy={...old,version:'alloflow-math-worksheet/2'};
 assert.equal(sheets.plan(legacy).code,sheets.plan(old).code);
 assert.throws(()=>sheets.restore({...legacy,choiceCount:2}));
 for(const choiceCount of [1,5,'3',true,null])assert.throws(()=>sheets.restore({...s,choiceCount}));
});
test('Custom choices require distinct text and an explicit valid key',()=>{
 const put=meta=>sheets.edit(basic(),'replace',0,written(meta));
 for(const options of [[],['a'],['a',''],['a',' A '],['x','x '],['a','b','c','d','e'],['a','A'.repeat(37)]]){
  assert.throws(()=>put({options,correct:[0]}));
 }
 for(const correct of [[],null,[1,1],[1,-1],[0,3],[2,0],['1']])assert.throws(()=>put({correct}));
 assert.throws(()=>put({multiple:false}));
 const one=sheets.plan(put({multiple:false,correct:[1]}));
 assert.equal(view.keyAnswer(one.cards[0]),'B · 1/4');
 assert.notEqual(one.code,sheets.plan(put({correct:[1]})).code);
 assert.notEqual(one.code,sheets.plan(put({multiple:false,correct:[2]})).code);
});
test('Print, no-script and digital sheets use the same public options. Only the teacher key gives the solution',()=>{
 const plan=sheets.plan(sheets.edit(basic(),'replace',0,written({options:['2/4','<img>','3/6']})));
 for(const html of [file(plan),view.pages(plan)]){
  assert.match(html,/Select all that apply/);assert.match(html,/2\/4/);assert.match(html,/&lt;img&gt;/);
  assert.doesNotMatch(html,/PRIVATE|<img>|A · 2\/4 \/ C · 3\/6|correct| checked/);
 }
 assert.match(view.pages(plan,true),/A · 2\/4 \/ C · 3\/6/);
 assert.match(view.pages(plan,true),/PRIVATE/);
 assert.match(file(plan),/2 fourths/);
});
test('Returns validate letters against the matching setup. Follow-ups retain choices without responses',()=>{
 const s=sheets.edit(basic(),'replace',0,written()),plan=sheets.plan(s);
 const record={format:'math-work/1',name:'',date:'',version:1,code:plan.code,support:digital.supportId(plan,view)};
 const read=(multi,single='B',p=plan)=>{
  const rows=[multi,single].map(answer=>({answer,steps:'',help:false,mat:[]}));
  return review.read('<template id="math-work">'+JSON.stringify({...record,rows})+'</template>',[p]);
 };
 assert.equal(read('B,C').rows[0].answer,'B · 1/4\nC · 3/6');
 assert.equal(read('A').rows[1].answer,'B · '+plan.cards[1].options[1]);
 assert(read('','').rows.every(r=>r.blank));
 for(const bad of ['C,A','D','B,B','A,','1',' ','a',',B'])assert.throws(()=>read(bad));
 assert.throws(()=>read('A','A,B'));
 const changed=sheets.plan(sheets.edit(s,'replace',0,written({correct:[0]})));
 assert.throws(()=>read('A','B',changed),/does not match/);
 for(const mode of ['guided','alone','request','fresh']){
  const retry=sheets.plan(review.createPractice(plan,[0,1],mode));
  assert.deepEqual(retry.cards[0].options,plan.cards[0].options);
  assert.deepEqual(retry.cards[0].correct,[0,2]);check(retry.cards[1],3);
  assert.doesNotMatch(file(retry),/PRIVATE| checked/);
 }
});
