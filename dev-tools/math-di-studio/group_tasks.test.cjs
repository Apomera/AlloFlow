'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const native=require('./lessons.cjs'),math=require('./worksheet_math.js'),g=math.groups;
const art=require('./group_art.js'),view=require('./worksheet_view.js'),digital=require('./digital_sheet.js');
const s=require('./worksheet_engine.js')(native,math),L=s.lessons;
const review=require('./worksheet_return.js')(s,view,digital);
const records=require('./work_record.js');
const pair=require('./comparison_lesson.js')(s,math);
const guide=require('./skill_guide.js')(s,math,math.allSkills(native),require('./contrast_notes.js'));
const teach=require('./worksheet_teaching.js')(math,view,digital,require('./teaching_visual.js'));
const page=p=>digital.file(p,view,{css:'',player:'',hash:''});
const copy=v=>JSON.parse(JSON.stringify(v));

test('Every split, exchange and story conserves the total and agrees with its first decision',()=>{
 let checked=0;
 for(const id of g.ids)for(const level of [0,1]){
  const all=math.pool(id,level);
  assert.equal(new Set(all.map(String)).size,all.length);
  for(const [a,b] of all){
   const share=id==='shareTens'||id==='shareTrade',total=share?a/b:a*b;
   const card=math.make(id,[a,b]),x=g.split(card);
   assert.equal(card.n,total);assert.equal(x.rows*x.columns,share?a:total);
   const prompts=math.prompts(card),[first]=g.decision(card);
   const answers=prompts.map(p=>Number(p.answer));
   assert.equal(prompts.length,2);
   assert.ok(first.options.includes(first.answer));
   assert.equal(first.options.length,new Set(first.options).size);
   if(share){
    assert.ok(Number.isInteger(total)&&total>=10);
    assert.equal(x.tens,x.left*b+x.trade);
    assert.equal(x.trade>0,id==='shareTrade');
    assert.equal(x.available,a-10*b*Math.floor(total/10));
    assert.equal(x.available,x.right*b);
    assert.equal(x.left*10+x.right,total);
    assert.ok(x.right>=0&&x.right<=9&&x.left>=1&&x.left<=4);
    if(!level)assert.ok(x.trade<=1);
    assert.deepEqual(answers,[Math.floor(a/10)%b,a%10+x.trade*10]);
    assert.equal(first.answer,id==='shareTrade'?'Yes':'No');
   }else{
    const five=id==='fiveGroups',whole=five?a:Math.max(a,b),times=five?b:Math.min(a,b);
    const left=five?5:10*Math.floor(whole/10);
    assert.equal(x.left,times*left);assert.equal(x.right,times*(whole-left));
    assert.equal(x.left+x.right,total);
    assert.deepEqual(answers,[five?a-5:left,times]);
    assert.equal(first.answer,String(answers[0]));
   }
   for(const [style,unit] of ['','shells','seats','tiles'].entries()){
    const item=math.make(id,[a,b],style);
    assert.equal(item.proof,card.proof);assert.equal(item.n,total);assert.equal(item.unit,unit);
    assert.ok(item.q.includes(String(a))&&item.q.includes(String(b))&&item.q.includes(unit));
    assert.doesNotMatch(item.q+item.method,/undefined|NaN/);
   }
   const firstArt=art.draw(card,0),stages=art.stages(card);
   assert.equal(stages.length,4);
   assert.doesNotMatch(firstArt,/undefined|NaN|data-answer|All groups filled| in each group\.| in all\./);
   assert.equal((firstArt.match(/data-piece=/g)||[]).length,2);
   if(share)assert.equal((firstArt.match(/data-try-x=/g)||[]).length,b*2);
   assert.ok(stages.at(-1)[1].includes('= '+total));
   checked++;
  }
 }
 assert.equal(checked,1820);
});
test('Both multiplication orders, trading more than one ten and zero ones have meaningful representations',()=>{
 const samples=[
  ['fiveGroups',[6,2],'1 row of 2','5 × 2 = 10'],
  ['splitTimes',[23,4],'4 rows of 23','20 × 4 = 80'],
  ['splitTimes',[4,23],'4 rows of 23','4 × 20 = 80'],
  ['splitTimes',[50,9],'0 ones','0 × 9 = 0'],
  ['shareTens',[90,9],'0 ones','0 ÷ 9 = 0'],
  ['shareTrade',[95,5],'45 ones','45 ÷ 5 = 9']
 ];
 for(const [id,values,visible,step] of samples){
  const c=g.make(id,values);
  assert.ok(art.draw(c,2,'group-art',true).includes(visible));
  assert.ok(c.method.includes(step));
  const candidates=guide.search(c.math.replace(' = □','')).rows;
  const found=candidates.find(row=>row.id===id);
  assert.ok(found);assert.deepEqual(found.pair,values);
  assert.equal(guide.lesson(found).model.math,c.math);
 }
 assert.match(art.stages(g.make('splitTimes',[23,4]))[0][1],/turn the array/);
 assert.match(art.stages(g.make('shareTrade',[95,5]))[2][1],/trade 4 tens for 40 ones/);
 assert.match(art.draw(g.make('shareTrade',[95,5]),3),/19 in each group/);
});
test('Generated models, choices and mat entries travel between paper, HTML, teacher review and a new attempt',()=>{
 for(const id of g.ids)for(const level of [0,1]){
  const setup=L.build({...L.defaults(id,level),copies:3,optional:true,steps:'decision',answers:4});
  assert.equal(setup.version,'alloflow-math-worksheet/25');
  assert.deepEqual(s.restore(copy(setup)),setup);
  assert.throws(()=>s.restore({...setup,version:'alloflow-math-worksheet/24'}));
  const variants=s.versions(setup);
  assert.equal(new Set(variants.map(p=>p.code)).size,3);
  for(const p of variants){
   const first=p.cards[0],shape=digital.responseShape(p,view),html=page(p);
   const reserved=s.examples.shown(p.model);
   for(const c of p.cards){
    assert.ok(!reserved.has(L.family(c)));
    assert.ok(!html.includes(c.proof));
   }
   assert.equal(first.options[first.correct[0]],String(first.n));
   assert.deepEqual(first.prompts,g.decision(first));
   assert.match(html,/class="group-board"/);assert.match(html,/class="place-example group-example"/);
   assert.doesNotMatch(html,/GroupTasks|GroupArt|groupQuestion|ws-group-key|data-answer|undefined|NaN/);
   assert.deepEqual(shape.rows[0].info.parts,g.labels(id));
   assert.ok(shape.rows[0].info.groupTask);
   assert.ok(!shape.rows.at(-1).info.groupTask);
   assert.match(view.pages(p,false),/ws-group-split/);
   assert.ok(view.pages(p,true).includes(first.proof));
   const {left,right}=g.split(first);
   const empty={format:'math-work/1',name:'',date:'',version:shape.version,support:shape.support,code:shape.code,example:[],
    rows:shape.rows.map(({parts,info})=>({answer:'',parts:parts.map(()=>''),steps:'',help:false,tools:[],mat:(info.parts||[]).map(()=>'')}))};
   const values=[String(left),String(right)];
   empty.rows[0].mat=values;empty.rows[0].tools=['mat'];
   assert.deepEqual(records.validate(empty,shape).rows[0].mat,values);
   const bad=copy(empty);bad.rows[0].mat.pop();assert.throws(()=>records.validate(bad,shape));
   const same=s.plan(review.createPractice(p,[0,1],'alone'));
   assert.ok(same.cards.every((c,i)=>c.math===p.cards[i].math&&!c.prompts&&!c.tip));
   const fresh=s.plan(review.createPractice(p,[0,1],'fresh'));
   const before=new Set(p.cards.slice(0,2).map(L.identity));
   assert.ok(fresh.cards.every(c=>c.id===id&&!before.has(L.identity(c))));
  }
 }
 const prior=L.build(L.defaults('wideAdd',0));
 assert.deepEqual(s.restore({...prior,version:'alloflow-math-worksheet/24'}),prior);
});
test('A solution reaches the projector only at the last move. The exchange contrast changes one share',()=>{
 let count=0;
 for(const level of [0,1]){
  for(const values of pair.anchors('exchange',level)){
   const [a,b]=pair.pair('exchange',values);
   assert.equal(a.id,'shareTens');assert.equal(b.id,'shareTrade');
   assert.equal(a.b,b.b);assert.equal(a.n+1,b.n);
   assert.equal(g.split(a).trade,0);assert.equal(g.split(b).trade,1);
   count++;
  }
  for(const reverse of [true,false]){
   const config=pair.build({...pair.defaults(),kind:'exchange',level,reverse,copies:6});
   assert.deepEqual(pair.build(pair.settings(config),config),config);
   const variants=s.versions(config);assert.equal(new Set(variants.map(p=>p.code)).size,6);
   const plan=variants[0];
   assert.ok(plan.cards[1].demo.comparison.ask);
   assert.ok(plan.cards.slice(4).every(c=>!c.prompts&&!c.tip));
  }
 }
 assert.equal(count,20);
 for(const id of g.ids){
  const plan=s.plan(L.build(L.defaults(id,0))),state=teach.begin(plan);
  const example=plan.model;
  const steps=teach.moves(example);
  steps.forEach((m,i)=>{
   state.part=i;
   const frame=teach.frame(state,plan);
   if(i===steps.length-1)assert.equal(frame.proof,example.proof);
   else{
    assert.ok(!frame.proof);assert.ok(!teach.board(frame).includes(example.proof));
    if(i)assert.match(frame.art,/group-art/);
   }
  });
 }
});
test('Follow-up questions distinguish a blank, a zero, a trial and a recorded place error',()=>{
 const cue=(c,mat,usedMat=true)=>review.groupQuestion(c,{usedMat,mat,info:{groupTask:true}});
 const share=g.make('shareTens',[80,4]),trade=g.make('shareTrade',[72,3]);
 assert.equal(cue(share,['',''],false),'');
 assert.match(cue(share,['2','']),/Include a zero/);
 assert.match(cue(share,['2','0']),/multiplication/);
 assert.match(cue(share,['?','0']),/Deal out/);
 assert.match(cue(share,['0','0']),/Point to the tens/);
 assert.match(cue(trade,['2','1']),/Open the tens/);
 assert.match(cue(g.make('splitTimes',[23,4]),['8','12']),/bars or the units/);
 assert.match(cue(g.make('fiveGroups',[7,4]),['20','12']),/remaining 2 rows/);
});
test('Trading diagrams use the entered step only and keep all starting units',()=>{
 const tray=require('./trade_tray.js');
 for(let total=10;total<=99;total++){
  assert.ok(tray.position(total,'').blank);
  for(let n=0;n<=Math.floor(total/10);n++){
   const at=tray.position(total,String(n));assert.ok(!at.blank);
   assert.equal(at.bars*10+at.split*10+at.loose,total);
   assert.equal(at.split,n);assert.equal(at.loose,total%10);
  }
  assert.equal(tray.position(total,String(Math.floor(total/10)+1)),null);
 }
 assert.equal(tray.describe(tray.position(75,'1')),'After trading. 6 tens, 1 row of ten ones and 5 loose ones.');
 assert.equal(tray.describe(tray.position(30,'0')),'No tens traded. 3 tens, 0 loose ones.');
 for(const bad of [-1,'-1','<script>',null,'001.0','2 x','08'])assert.equal(tray.position(75,bad),null);
 const sample={...L.defaults('shareTrade',0),modelPair:[72,3]};
 assert.match(page(s.plan(L.build(sample))),/trade-step js/);
 for(const change of [{mat:'none'},{steps:false},{steps:'decision'}]){
  const plan=s.plan(L.build({...sample,...change}));
  assert.doesNotMatch(page(plan),/trade-step js/);
 }
 const trial=(parts,mat=['',''])=>review.groupQuestion(g.make('shareTrade',[75,3]),{usedMat:mat.some(Boolean),mat,parts,info:{groupTask:true}});
 assert.match(trial(['0','']),/Set aside/);
 assert.match(trial(['9','']),/started with/);
 assert.match(trial(['1','10']),/before you began/);
 assert.match(trial(['1','15']),/What stayed the same/);
 assert.match(trial(['1','15'],['2','5']),/multiplication/);
});
test('Reteaching a typed problem keeps the target, leaves omitted values unknown and chooses an independent check',()=>{
 const correct=require('./contrast_lesson.js')(s,math);
 const own=lines=>s.plan({...s.base('parts'),source:'own',example:'',lines});
 for(const [q,id] of [['23 x 4','splitTimes'],['4 x 23','splitTimes'],['95/5','shareTrade'],['28/2','shareTens'],
  ['7 x 4','groups'],['40/4','share']]){
  const original=own(q),target=correct.match(original,0);assert.equal(target.id,id);
  const next=s.plan(correct.build(original,target).setup);
  assert.equal(next.cards[0].math,original.cards[0].math);
  assert.ok(next.cards[0].demo.explain.length<=100);
  assert.equal(next.cards.at(-1).step,'exit');
  assert.ok(!next.cards.at(-1).prompts&&!next.cards.at(-1).tip);
 }
 for(const q of ['23 x ? = 92','? ÷ 3 = 24','72 ÷ ? = 24']){
  const plan=own(q),target=correct.match(plan,0);
  assert.ok(!target||!g.ids.includes(target.id));
 }
 for(const id of g.ids)for(const level of [0,1]){
  const first=s.plan(L.build(L.defaults(id,level)));
  const target=correct.match(first,0);
  for(const focus of correct.choices(target)){
   const next=s.plan(correct.build(first,target,{focus:focus.key}).setup);
   const anchor=next.cards[0];
   assert.equal(anchor.id,id);assert.equal(anchor.math,first.cards[0].math);
   for(const card of next.cards)assert.ok(!s.examples.shown(anchor.demo).has(L.family(card)));
  }
 }
});
test('Step-by-step examples protect the equations actually shown, including splits written backwards',()=>{
 const cases=[
  ['fiveGroups',[7,4],'7 − 5','4 × 5'],
  ['splitTimes',[4,23],'23 − 20','3 × 4'],
  ['shareTrade',[75,3],'15 − 10','15 ÷ 3']
 ];
 for(const [id,pair,...facts] of cases){
  const model=g.make(id,pair);
  for(const fact of facts)assert.ok(s.examples.conflict(s.ownFact(fact,'Review'),model));
  const p=s.plan(s.generate({...s.base(id),modelPair:pair,level:1,count:10,support:'guide'}));
  assert.ok(p.cards.every(c=>!s.examples.conflict(c,model)));
 }
});
