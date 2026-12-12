'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const math=require('./worksheet_math.js'),view=require('./worksheet_view.js'),digital=require('./digital_sheet.js');
const s=require('./worksheet_engine.js')(require('./lessons.cjs'),math),sec=s.sections;
const batch=require('./worksheet_batch.js')(s,math),reader=require('./worksheet_return.js')(s,view,digital);
const teaching=require('./worksheet_teaching.js')(math,view,digital,require('./teaching_visual.js'));
const sample=()=>require('./section_sample.cjs')(s);
const plain=()=>s.editable(s.generate({...s.base('groups'),count:8,support:'plain'}));
const x=s.examples;
const digitalFile=v=>digital.file(v,view,{css:'',hash:'',player:''});
const own=(line,opts={})=>({id:'own',line,...opts});
const skills=Object.keys(math.ranges);
const guide=(id,pair,style=0)=>({id,pair,level:1,style,display:'ask'});
const distinct=(p,demos=x.models(p.s))=>{
 for(const d of demos)assert.ok(p.cards.every(c=>!x.conflict(c,d)),d.proof+' already on '+p.title);
};
test('The tiles example changes the unknown and introduces the sharing section only once',()=>{
 const a=sample(),v=s.plan(a),d=v.cards[2].demo;
 assert.equal(d.proof,'24 ÷ 3 = 8');assert.equal(d.pictureId,'share');
 assert.equal(v.model.proof,'2 × 5 = 10');assert.ok(d.onRequest);assert.equal(v.cards.length,8);
 assert.equal(x.models(a).length,1);assert.equal(x.models(a,2).length,0);
 for(const copy of [view.pages(v),view.pages(v,true),digitalFile(v)]){
  assert.equal(copy.split('24 ÷ 3 = 8').length,2);
  assert.ok(copy.includes('3 rows of 8. Count 1 row.'));
  assert.ok(copy.indexOf('Find one share')<copy.indexOf(d.q)&&copy.indexOf(d.q)<copy.indexOf(v.cards[2].q));
 }
 assert.doesNotMatch(digitalFile(v),/18 ÷ 3 = 6|35 tiles|data-edit-demo/);
 distinct(v);
});
test('Reject inverse forms, missing inputs, duplicate stories and solved intermediate facts',()=>{
 const raw=sample(),before=JSON.stringify(raw);
 for(const line of ['12 / 3','12 / ? = 4','? * 3 = 12','4 x 3','28 / 7','9 + 8 | '+s.plan(raw).cards[1].q])
  assert.throws(()=>x.apply(raw,0,own(line)),/gives away/);
 assert.equal(JSON.stringify(raw),before);
 const pasted={...s.base('bridge'),source:'own',lines:'2 x 3\n15 - 8',example:''};
 for(const spec of [guide('fraction',[12,2]),guide('bridge',[7,8]),own('7 + ? = 15'),own('18 - 4',{explain:'Check 6 ÷ 3 = 2'}),own('18 - 4',{explain:'Check 3x2=6'})])
  assert.throws(()=>x.apply(pasted,0,spec),/gives away/);
 assert.ok(!x.options(pasted,1,'fraction',1).some(([a,b])=>a===12&&b===2));
 const made=x.apply(pasted,1,own('16 ÷ 4'));
 assert.equal(made.source,'studio');assert.equal(s.plan(made).cards[1].demo.n,4);
 assert.deepEqual(s.plan(made).cards.map(c=>c.q),s.plan(pasted).cards.map(c=>c.q));
});
test('A demo is validated when loading, editing or moving. A previous setup can still open',()=>{
 const a=sample(),base=x.apply(a,2,null),old={...base,version:'alloflow-math-worksheet/12'};
 assert.throws(()=>s.restore({...a,version:old.version}));
 assert.deepEqual(s.restore(old),base);assert.equal(s.plan(old).code,s.plan(base).code);
 const raw=guide('groups',[4,4]);
 for(const spec of [undefined,[],{},false,{...raw,id:'written'},own('1/0'),own('5+?=2'),own('2+2',{level:1}),
  {...raw,line:'5+6'},{...raw,pair:[1,1]},{...raw,pair:[4,4,4]},{...raw,picture:'false'},
  {...raw,display:'show key'},{...raw,cue:'x'.repeat(73)},{...raw,cue:'\u202e'},{...raw,style:4},{...raw,style:'3'},
  {...raw,explain:'a'.repeat(101)},{...raw,level:false},{...raw,pair:null}])assert.throws(()=>x.apply(a,0,spec));
 for(const at of [-1,a.count,1.5,'0'])assert.throws(()=>x.apply(a,at,own('8+8')));
 const other=x.apply(base,1,raw);raw.pair.fill(7);assert.deepEqual(other.items[1][4].demo.pair,[4,4]);
 const changed=structuredClone(other);changed.items[0][4].line='16 ÷ 4';
 assert.throws(()=>s.restore(changed),/gives away/);
});
test('Setup, keys and selected answers never cross into the digital demonstration',()=>{
 const a=sample(),unsafe='<em>" & \\',raw=x.apply(a,2,own('4 × ? = 16 | '+unsafe,{cue:unsafe,explain:unsafe,picture:true}));
 raw.items[2][4].prompts[0].answer='PRIVATE';
 const v=s.plan(raw),d=v.cards[2].demo;
 assert.equal(d.pictureId,'');assert.equal(view.demoArt(d),'');
 for(const markup of [view.pages(v),digitalFile(v)]){
  assert.ok(markup.includes('&lt;em&gt;'));assert.ok(!markup.includes(unsafe));
  assert.doesNotMatch(markup,/PRIVATE|alloflow-math-worksheet|18 ÷ 3 = 6/);
 }
 assert.ok(view.pages(v,true).includes('PRIVATE'));
});
test('Every Studio skill can model a safe fact in all six versions and on the board',()=>{
 for(const id of skills){
  const a=s.editable(s.generate({...s.base(id),count:3,copies:6}));
  const pairs=x.options(a,1,id,1);
  assert.ok(pairs.length,id);
  const b=x.apply(a,1,guide(id,pairs.at(-1),2));
  const versions=s.versions(b);assert.equal(versions.length,6);
  for(const v of versions){
   distinct(v);
   const d=v.cards[1].demo;assert.ok(d.cue&&d.proof&&d.method);
   assert.equal(d.q,versions[0].cards[1].demo.q);
   assert.ok(view.demoArt(d).includes('<svg'),id);
   const board=teaching.begin(v,[1]),steps=teaching.sequence(board);
   assert.ok(teaching.jump(board,steps.findIndex(item=>item.kind==='example'&&item.index===1)));
   const first=teaching.frame(board,v);assert.equal(first.q,d.q);assert.ok(!first.art&&!first.proof);
   teaching.event(board,v,'model');const frame=teaching.frame(board,v);
   assert.ok(frame.art?.includes('<svg'),id);assert.equal(frame.proof,d.proof);
   assert.doesNotMatch(teaching.board(frame),/undefined|NaN/);
  }
 }
});
test('Pause, return and observing a first attempt are independent of examples',()=>{
 const v=s.plan(sample()),state=teaching.begin(v);
 const order=st=>teaching.sequence(st).map(teaching.key);
 assert.deepEqual(order(state),['example/-1','first/0','first/1','example/2','first/2','first/3','first/4','first/5','first/6','first/7']);
 teaching.jump(state,1);teaching.rate(state,'guided');
 assert.equal(order(state)[5],'later/0');
 const some=teaching.begin(v,[3,4]);
 assert.deepEqual(order(some),['example/2','first/3','first/4']);
 assert.deepEqual(order(teaching.begin(v,[4])),['first/4']);
 assert.equal(teaching.frame(some,v).section.title,'Find one share');
 teaching.rate(some,'again');teaching.event(some,v,'signal');assert.ok(!some.signal);
 assert.deepEqual(teaching.targets(some),[]);
 const board=()=>teaching.board(teaching.frame(some,v));
 assert.doesNotMatch(board(),/Eight rounds|24 ÷ 3 = 8|18 ÷ 3/);
 teaching.event(some,v,'more');assert.match(board(),/Set out 3 trays/);
 assert.doesNotMatch(board(),/Eight rounds|24 ÷ 3 = 8/);
 teaching.event(some,v,'model');assert.match(board(),/Eight rounds/);assert.match(board(),/24 ÷ 3 = 8/);
 teaching.event(some,v,'pause');assert.doesNotMatch(board(),/trays|tiles|24 ÷/);
 teaching.event(some,v,'pause');teaching.event(some,v,'next');assert.equal(teaching.current(some).index,3);
 assert.doesNotMatch(board(),/Eight rounds|24 ÷ 3 = 8/);
 const without=x.apply(sample(),2,own('16 ÷ 4',{picture:false}));
 const other=s.plan(without),start=teaching.begin(other,[2]);
 teaching.event(start,other,'model');assert.equal(teaching.frame(start,other).art,undefined);
});
test('A first-row example replaces the opening model until removed. Other anchors move with their rows',()=>{
 const a=sample(),v=s.plan(a),withFirst=x.apply(a,0,own('11 + 2'));
 assert.equal(s.plan(withFirst).model,null);
 assert.equal(s.plan(x.apply(withFirst,0,null)).model.proof,v.model.proof);
 const moved=s.edit(withFirst,'move',2,7);
 assert.deepEqual(moved.items[7][4].demo,a.items[2][4].demo);
 assert.equal(s.edit(a,'duplicate',2).items[3][4].demo,undefined);
 assert.equal(s.edit(a,'remove',2).items.some(t=>t[4].demo),false);
 const tucked=batch.build(a,[2],{action:'adjust',help:'hide'}).setup;
 assert.equal(s.plan(tucked).cards[2].demo.proof,v.cards[2].demo.proof);
 for(const mode of ['guided','request','alone']){
  const retry=reader.createPractice(v,[2,3],mode);
  assert.ok(retry.items.every(t=>!t[4].demo));
 }
});
test('Narrow bounds, swapping and reallocation retain example facts without recycling them',()=>{
 const id='groups',build=s.lessons.defaults(id);
 build.bounds[0]=[4,4];build.bounds[2]=[8,36];
 const raw=s.lessons.build(build),pairs=x.options(raw,1,id,1,true);
 assert.ok(pairs.length&&pairs.every(([a,b])=>a===4&&b<=9));
 const b=x.apply(raw,1,guide(id,pairs[0]));
 for(const w of [s.generate(b,'fresh'),s.generate(b,'swap',1),s.resize(b,12),s.rebuild(b,{...s.base('share'),count:15})]){
  assert.deepEqual(w.items[1][4].demo,b.items[1][4].demo);distinct(s.plan(w));
 }
 for(const mode of ['fresh','coach']){
  const fresh=reader.createPractice(s.plan(b),[1],mode);
  distinct(s.plan(fresh),x.models(b));assert.ok(!x.has(fresh));
 }
 assert.throws(()=>s.appendList(b,{...s.base('bridge'),source:'own',example:'',lines:pairs[0].join('*')}),/gives away/);
});
test('Openings are voluntary evidence. The reader accepts only tools actually offered',()=>{
 const raw=s.editable(s.generate({...s.base('groups'),count:2,support:'plain'}));
 const spec=own('15 + 12',{cue:'Count the tens.',display:'ask'}),v=s.plan(x.apply(raw,1,spec));
 const record=p=>({format:'math-work/1',code:p.code,support:digital.supportId(p,view),version:1,name:'',date:'',example:[],
  rows:p.cards.map(()=>({answer:'',help:false,mat:[],parts:[],steps:'',tools:[]}))});
 const response=record(v);
 const read=(data,plan=v)=>reader.read('<template id="math-work">'+JSON.stringify(data)+'</template>',[plan]);
 assert.equal(read(response).rows[1].optional,true);
 response.rows[1].tools=['demo-start','demo-solution'];
 assert.equal(read(response).rows[1].opened,true);assert.equal(read(response).rows[1].help,false);
 response.rows[0].tools=['demo-start'];assert.throws(()=>read(response));response.rows[0].tools=[];
 for(const tools of [['hint'],['demo-solution','demo-solution'],['solution']]){
  response.rows[1].tools=tools;assert.throws(()=>read(response));
 }
 for(const patch of [{cue:''},{display:'open'},{picture:false},{explain:'Check the tens again.'}]){
  const changed=s.plan(x.apply(raw,1,{...spec,...patch}));
  assert.notEqual(changed.code,v.code);assert.throws(()=>read(response,changed),/does not match/);
  const data=record(changed);
  if(patch.cue===''||patch.display==='open'){
   data.rows[1].tools=['demo-start'];assert.throws(()=>read(data,changed),/unreadable/);
  }
 }
});
