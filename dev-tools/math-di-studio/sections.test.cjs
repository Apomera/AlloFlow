'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const math=require('./worksheet_math.js'),view=require('./worksheet_view.js'),digital=require('./digital_sheet.js');
const s=require('./worksheet_engine.js')(require('./lessons.cjs'),math),sec=s.sections;
const batch=require('./worksheet_batch.js')(s,math),reader=require('./worksheet_return.js')(s,view,digital);
const teaching=require('./worksheet_teaching.js')(math,view,digital,require('./teaching_visual.js'));
const sample=()=>require('./section_sample.cjs')(s);
const plain=()=>s.editable(s.generate({...s.base('groups'),count:8,support:'plain'}));
const add=(a,indices,section,page='same')=>batch.build(a,indices,{action:'sections',section,page}).setup;
const heading={title:'Try two',directions:'Say how you know.'};
const digitalFile=v=>digital.file(v,view,{css:'',hash:'',player:''});
const all=a=>a.items.map((_,i)=>i);

test('Trays of tiles keeps the same objects as the unknown changes, then mixes both operations',()=>{
 const p=s.plan(sample());
 assert.deepEqual(p.parts.map(x=>[x.start,x.end]),[[0,1],[2,3],[4,7]]);
 assert.deepEqual(p.pages.map(x=>[x.start,x.cards.length]),[[0,2],[2,2],[4,4]]);
 assert.deepEqual(p.cards.map(c=>c.n),[12,20,6,2,3,35,21,7]);
 assert.ok(p.cards.every(c=>/tiles/.test(c.q)&&c.unit==='tiles'&&c.id==='own'));
 assert.deepEqual(p.cards.slice(0,4).map(c=>c.counters.stock),[null,null,18,8]);
 assert.deepEqual(p.cards.slice(0,4).map(c=>c.prompts[1].answer),['8','10','15','4']);
 assert.ok(p.cards.slice(4).every(c=>!c.options&&!c.prompts&&!c.counters&&!c.tip));
 assert.deepEqual(p.cards.slice(4).map(c=>c.math.split(' ')[1]),['÷','×','×','÷']);
 assert.equal(new Set([p.model,...p.cards].map(s.lessons.family)).size,9);
 assert.equal((view.pages(p).match(/data-start=/g)||[]).length,3);
 assert.match(digitalFile(p),/option value="part" selected/);
});
test('Section text, layout breaks and view mode have explicit version and type checks',()=>{
 const a=plain(),v=structuredClone(a);v.version='alloflow-math-worksheet/11';
 assert.deepEqual(s.restore(v),s.restore(a));
 const b=add(a,[1,2],heading,'first');
 assert.equal(b.version,s.base('groups').version);
 for(const section of [null,[],{},'test',{title:' ',directions:''},{...heading,title:'x'.repeat(43)},
  {...heading,directions:'x'.repeat(89)},{...heading,directions:'a\nb'},{...heading,title:'\u202exc'}]){
  const c=structuredClone(b);c.items[1][4].section=section;assert.throws(()=>s.restore(c));
 }
 for(const feature of [{section:heading},{pageBefore:true}]){
  const c=structuredClone(v);Object.assign(c.items[0][4],feature);assert.throws(()=>s.restore(c));
 }
 for(const value of [null,0,{},'yes']){
  const c=structuredClone(b);c.items[0][4].pageBefore=value;assert.throws(()=>s.restore(c));
  assert.throws(()=>s.restore({...b,digital:{single:false,contrast:false,work:'optional',bySection:value}}));
 }
 const digital={single:false,bySection:true,contrast:false,work:'optional'};
 assert.throws(()=>s.restore({...v,digital}));assert.throws(()=>s.restore({...b,digital:{...digital,single:true}}));
 assert.throws(()=>add(a,[0],{title:'',directions:'Heading missing'}));
 assert.throws(()=>add(a,[0],heading,'anywhere'));
});
test('Matching adjacent rows merge. Each separated selection has its own heading and page start',()=>{
 const a=plain(),b=add(a,[6,4,2,3],heading,'first'),p=s.plan(b);
 assert.deepEqual(p.parts.map(x=>[x.start,x.end]),[[0,1],[2,4],[5,5],[6,6],[7,7]]);
 assert.equal(p.parts[0].title,'Practice');
 assert.deepEqual(p.cards.flatMap((c,i)=>c.pageBefore?[i]:[]),[2,6]);
 assert.deepEqual(sec.rows(p.cards,2).map(r=>[r.at,r.n]),[[0,2],[2,2],[4,1],[5,1],[6,1],[7,1]]);
 assert.ok([2,6].every(i=>p.pages.some(q=>q.start===i)));
 const merged=add(b,[5],heading,'clear');
 assert.deepEqual(s.plan(merged).parts.map(x=>x.start),[0,2,7]);
 assert.deepEqual(s.plan(add(merged,all(a),'clear','clear')),s.plan(a));
 assert.equal(add(b,[2,3],heading),null);
});
test('Number changes, reordering, one copy and three versions keep section ownership',()=>{
 const a=add({...plain(),copies:3},[1,2],heading,'first');
 for(const p of s.versions(a)){
  assert.equal(p.parts[1].title,heading.title);
  assert.deepEqual(p.parts.map(x=>x.start),[0,1,3]);
  assert.equal(p.cards[1].pageBefore,true);
 }
 const moved=s.edit(a,'move',1,7);
 assert.equal(moved.items[7][4].pageBefore,true);
 assert.deepEqual(s.plan(moved).parts.map(x=>x.start),[0,1,2,7]);
 const copy=s.edit(a,'duplicate',1);assert.equal(copy.items[2][4].pageBefore,undefined);
 assert.deepEqual(copy.items[2][4].section,heading);
 const multi=batch.build(a,[1,2],{action:'copy'}).setup;
 assert.ok(!multi.items[8][4].pageBefore);assert.equal(multi.items[8][4].section.title,heading.title);
 multi.items[8][4].section.title='Other';assert.equal(multi.items[1][4].section.title,heading.title);
 const revised=s.rebuild(a,s.base('parts'));assert.equal(revised.items[1][4].section.title,heading.title);
});
test('Automatic section labels and paper-only breaks preserve the right matching boundaries',()=>{
 const d=s.lessons.defaults('bridge');d.review='parts';d.reviewCount=1;
 const a=s.lessons.build(d),b=add(a,all(a),'labels','each'),p=s.plan(b);
 assert.deepEqual(p.parts.map(x=>x.title),['Together','Your turn','Review','Exit check']);
 assert.deepEqual(p.pages.map(x=>x.start),p.parts.map(x=>x.start));
 const noBreaks=add(b,all(a),'same','clear'),q=s.plan(noBreaks);
 assert.equal(p.code,q.code);assert.equal(digital.supportId(p,view),digital.supportId(q,view));
 assert.notEqual(s.plan(a).code,p.code);
 const only=add(a,[3],'same','first'),paper=s.plan(only);
 assert.equal(paper.code,s.plan(a).code);assert.equal(paper.parts.length,0);
 assert.ok(paper.pages.some(page=>page.start===3));assert.doesNotMatch(digitalFile(paper),/id="part-view"/);
 assert.equal(s.plan(s.restore(JSON.parse(JSON.stringify(b)))).code,p.code);
});
test('Teach selected requires the same operation and missing quantity for an authored model',()=>{
 const plan=s.plan(sample());
 assert.ok(teaching.begin(plan).example);
 assert.ok(teaching.begin(plan,[0,1]).example);
 assert.ok(!teaching.begin(plan,[2,3]).example);
 assert.equal(teaching.frame(teaching.begin(plan,[2]),plan).section.title,'Find one share');
 const raw=sample();
 raw.items[0][4].line='? × 4 = 12';
 const changed=s.plan(raw);assert.ok(!teaching.begin(changed,[0]).example);
 assert.ok(teaching.begin(changed,[0,1]).example);
});
test('A print break accepts earlier responses. Different directions require their own setup',()=>{
 const original=s.plan(add(plain(),[0,1],heading)),changed=structuredClone(original.s);
 const saved='<template id="math-work">'+JSON.stringify({format:'math-work/1',code:original.code,version:1,
  support:digital.supportId(original,view),name:'',date:'',rows:original.cards.map(()=>({mat:[],help:false,steps:'',answer:'7'}))})+'</template>';
 changed.items[2][4].pageBefore=true;
 assert.equal(reader.read(saved,[s.plan(changed)]).rows.length,8);
 changed.items[0][4].section.directions='What did you count?';
 assert.throws(()=>reader.read(saved,[s.plan(changed)]),/does not match/);
 for(const mode of ['guided','request','alone','fresh','coach']){
  const copy=reader.createPractice(original,[0,1],mode);
  assert.ok(copy.items.every(t=>!t[4].section&&!t[4].pageBefore));
  assert.doesNotMatch(digitalFile(s.plan(copy)),/Try two/);
 }
 const fromSample=reader.createPractice(s.plan(sample()),[0,4],'guided');
 assert.ok(!fromSample.digital?.bySection);
 assert.ok(!s.plan(fromSample).parts);
});
test('Student and classroom headings escape teacher text and exclude solutions and private notes',()=>{
 const part={title:'<em>Groups & shares</em>',directions:'Use 1/2, > and "less than".'};
 const v=s.plan(add(sample(),[0,1],part));
 const state=teaching.begin(v,[0,1]);state.cursor=1;
 const frame=teaching.frame(state,v),html=teaching.board(frame);
 assert.equal(frame.section.title,part.title);
 for(const text of [view.pages(v),digitalFile(v),html]){
  assert.doesNotMatch(text,/<em>Groups/);
  assert.match(text,/&lt;em&gt;Groups &amp; shares&lt;\/em&gt;/);
 }
 assert.doesNotMatch(html,/12 tiles|3 × 4 = 12|PRIVATE/);
 state.paused=true;assert.doesNotMatch(teaching.board(teaching.frame(state,v)),/shares/);
});
test('Break planning checks both heights, respects manual boundaries and avoids splitting short sections',()=>{
 const a=add(plain(),[0,1,2,3],heading),v=s.plan(a),grid=sec.rows(v.cards,2);
 const copy=(rows,base=90)=>({rows,base,gap:10,headings:new Map([[0,50],[4,50]])});
 const paper=copy([135,135,135,135]),key=copy([215,215,215,215]);
 const paginate=(x,y)=>sec.arrange(v,grid,x,y,935).map(p=>p.start);
 assert.deepEqual(paginate(paper,paper),[0]);
 assert.deepEqual(paginate(paper,key),[0,4]);assert.deepEqual(paginate(key,paper),[0,4]);
 grid[1].page=true;
 assert.deepEqual(paginate(paper,paper),[0,2]);
 assert.deepEqual(paginate(key,paper),[0,2]); // 875 px fits with both headings.
 assert.deepEqual(paginate(copy([250,250,250,250]),paper),[0,2,4]);
 const withModel={...v,model:{q:'Example'}};
 const taller={...paper,example:700};
 const pages=sec.arrange(withModel,grid,taller,taller);
 assert.deepEqual(pages[0],{start:0,model:withModel.model,cards:[]});
 assert.deepEqual(pages.flatMap(p=>p.cards),v.cards);
});
test('Every two-column boundary pattern starts headings on whole rows and accounts for all questions',()=>{
 for(let mask=0;mask<128;mask++){
  const cards=Array.from({length:8},(_,i)=>({q:String(i),section:{title:i&&mask&(1<<i-1)?'B':'A',directions:''},pageBefore:i===5}));
  sec.annotate(cards);
  const grid=sec.rows(cards,2);
  assert.deepEqual(grid.flatMap(r=>cards.slice(r.at,r.at+r.n)),cards);
  for(const row of grid){
   if(row.n===2){
    assert.equal(cards[row.at].section,cards[row.at+1].section);
    assert.ok(!cards[row.at+1].pageBefore);
   }
  }
  const pages=sec.initial({},cards,null);
  assert.deepEqual(pages.flatMap(p=>p.cards),cards);assert.ok(pages.some(p=>p.start===5));
 }
});
