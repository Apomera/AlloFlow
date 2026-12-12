'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const lessons=require('./lessons.cjs'),math=require('./worksheet_math.js'),view=require('./worksheet_view.js');
const sheets=require('./worksheet_engine.js')(lessons,math),digital=require('./digital_sheet.js');
const review=require('./worksheet_return.js')(sheets,view,digital);
const file=plan=>digital.file(plan,view,{css:'',player:'',hash:''});
const visuals=require('./teaching_visual.js'),teach=require('./worksheet_teaching.js')(math,view,digital,visuals);
const sample=()=>require('./decision_sample.cjs')(sheets),batch=require('./worksheet_batch.js')(sheets,math);
const {make,cue}=sheets.decisions;
const copy=x=>JSON.parse(JSON.stringify(x));
test('Each Studio problem has a first choice that follows its math across stories, ranges and variants',()=>{
 const ids=math.allSkills(lessons).map(l=>l.id);
 assert.equal(ids.length,39);
 const key={
  startMinus:'The start',missingTake:'Amount taken',startDivide:'The total',missingGroups:'Number of groups',
  doubles:'None',nearDoubles:'One',parts:'Left over',ten:'A part',teen:'The total',story:'A part',box:'A part',
  groups:'The total',share:'One group',factor:'One group',line:'After one move',half:'2',quarters:'4',fraction:'4',
  tenths:'10',makeWhole:'Parts still needed',equivalent:'Shaded length',compareHalf:'Left ends'
 };
 let pairs=0;
 for(const id of ids){
  assert.ok(cue(id).length<=58);
  for(const level of [0,1])for(const [a,b] of math.pool(id,level)){
   const first=make(math.make(id,[a,b]));pairs++;assert.equal(first.length,1);
   const {q,options,answer}=first[0];
   assert.ok(q.length<=56&&options.length>=2&&options.length<=4&&options.every(v=>v.length<=20));
   const yes=['columns','trade','bridge','regroupAdd'].includes(id)?a%10+b%10>=10:a%10<b%10;
   if(math.wide.ids.includes(id)){
    const add=math.wide.plus(id);
    let expected='No trade';
    for(let power=10;power<=a;power*=10){
     if(add?a%power+b%power<power:a%power>=b%power)continue;
     while(!add&&Math.floor(a/power)%10===0)power*=10;
     expected=({10:'Tens',100:'Hundreds',1000:'Thousands'})[power];break;
    }
    assert.equal(answer,expected);
   }else if(id==='fiveGroups')assert.equal(answer,String(a-5));
   else if(id==='splitTimes')assert.equal(answer,String(10*Math.floor(Math.max(a,b)/10)));
   else if(['shareTens','shareTrade'].includes(id))assert.equal(answer,Math.floor(a/10)%b?'Yes':'No');
   else assert.equal(answer,key[id]||(yes?'Yes':'No'));
   assert.equal(new Set(options).size,options.length);
   assert.ok(options.includes(answer));
   for(const style of [1,2])assert.deepEqual(make(math.make(id,[a,b],style)),first);
  }
 }
 assert.ok(pairs>10000);
 const opts=make(math.make('regroupSubtract',[52,27]))[0].options;
 opts.pop();assert.deepEqual(make(math.make('columns',[25,14]))[0].options,['Yes','No']);
 assert.throws(()=>make({id:'own'}));
});
test('Plan a lesson and Edit several keep decision options tied to the problem and do not replace teacher hints',()=>{
 const d={...sheets.lessons.defaults('regroupSubtract'),copies:6,steps:'decision',optional:true};
 const raw=sheets.lessons.build(d),before=copy(raw);
 assert.equal(sheets.lessons.settings(raw).steps,'decision');
 for(const {cards,model} of sheets.versions(raw)){
  assert.deepEqual(model.prompts,make(model));assert.equal(model.cue,'Compare the ones first.');
  for(const c of cards.slice(0,2)){
   assert.deepEqual(c.prompts,make(c));assert.equal(c.tip,c.cue);assert.equal(c.cue,'Compare the ones first.');
  }
  assert.ok(cards.slice(2).every(c=>!c.prompts&&!c.tip));
 }
 assert.deepEqual(raw,before);
 const ordinary=sheets.lessons.build({...d,steps:true});
 ordinary.items[0][4].tip='Use the blue rods.';ordinary.items[0][4].authored=true;
 const changed=batch.build(ordinary,[0,1],{action:'adjust',steps:'decision'}).setup;
 assert.deepEqual(sheets.plan(changed).cards.slice(0,2).map(c=>c.tip),['Use the blue rods.','Compare the ones first.']);
 const hidden=batch.build(changed,[1],{action:'adjust',help:'hide'}).setup;
 const plan=sheets.plan(hidden);
 assert.ok(!plan.cards[1].prompts);
 for(const mode of ['alone','fresh','guided','request']){
  const {cards}=sheets.plan(review.createPractice(plan,[0,1],mode));
  for(const c of cards)assert.deepEqual(c.prompts,['alone','fresh'].includes(mode)?undefined:make(c));
 }
});
test('Compare nine and ten ones with the same accessible model. Prompt before using blocks, then remove guidance',()=>{
 const p=sheets.plan(sample()),paper=view.pages(p),student=file(p),key=view.pages(p,true);
 assert.deepEqual(p.cards.map(c=>c.n),[79,80,65,77,59,63,69,83]);
 assert.equal(p.pages.length,4);
 assert.deepEqual(p.cards.map(c=>c.prompts?.[0].answer),['No','Yes','Yes','No','No','Yes',undefined,undefined]);
 for(const [i,c] of p.cards.slice(0,2).entries()){
  const demo=c.demo,words=i?'Make 1 ten':'Add 1 ten';
  const pic=view.demoArt(demo);
  assert.match(pic,/ws-column-example/);assert.ok(pic.includes(words));
  assert.ok(key.includes(pic)&&paper.includes(pic));
  const section=student.split('id="problem-'+(i+1)+'"')[1].split('</section>')[0];
  assert.match(section,/class="place-slide"/);
  assert.ok(section.includes(words));assert.match(section,/class="step-picks"[\s\S]+class="place-board js"/);
  assert.doesNotMatch(section,/class="skip to-steps"/);
  assert.ok(!paper.includes(c.proof)&&!student.includes(c.proof)&&key.includes(c.proof));
 }
 assert.doesNotMatch(student,/type="radio"[^>]*checked/);
 assert.equal((paper.match(/ws-step-picks/g)||[]).length,6);
 assert.equal((student.match(/class="step-picks"/g)||[]).length,6);
 for(const id of ['columns','trade','unbundle'])for(const pair of math.pool(id,1)){
  const c=math.make(id,pair),rows=view.blockSteps({...c,blocks:{start:c.a}});
  assert.deepEqual(rows.at(-1).slice(1),[Math.floor(c.n/10),c.n%10]);
  assert.ok(view.visual(c).includes('Start · '));
 }
});
function author(prompts,lock=true,options={}){
 const m={id:'regroupAdd',level:1,tip:'',mat:'none',prompts,...options};
 return sheets.restore({...sheets.base('regroupAdd'),count:1,items:[[25,15,0,lock,m]],support:'plain',
  digital:{single:false,contrast:false,work:'optional',aids:'ask'}});
}
const ask={q:'Which group changes?',options:['Tens','Ones','Both'],answer:'Both'};
test('A choice followed by a typed step keeps the key private, rejects ambiguous labels and cannot drift to new numbers',()=>{
 const a=author([ask,{q:'What changes?',answer:'PRIVATE_ANSWER'}]);
 assert.deepEqual(sheets.restore(copy(a)),a);
 const p=sheets.plan(a),html=file(p),paper=view.pages(p);
 const t=teach.begin(p),card=p.cards[0],moves=teach.moves(card);
 assert.equal(moves.filter(m=>m.kind==='shown').length,0);
 t.part=moves.findIndex(m=>m.kind==='prompt');
 const stage=teach.frame(t,p);
 assert.deepEqual(stage.options,ask.options);assert.equal(stage.answer,undefined);
 for(const output of [paper,html,teach.board(stage)])assert.doesNotMatch(output,/PRIVATE_ANSWER/);
 assert.match(view.pages(p,true),/PRIVATE_ANSWER/);
 const rev='alloflow-math-worksheet/15';
 assert.throws(()=>sheets.restore({...a,version:rev}));
 assert.throws(()=>sheets.restore({...sample(),version:rev}));
 const typed=author([{q:'Try it',answer:''}]);
 assert.deepEqual(sheets.plan({...typed,version:rev}),sheets.plan(typed));
 for(const options of [[],['Tens'],['A','B','C','D','E'],['a',' A '],['é','e\u0301'],['B C',' B  C '],
  [1,'2'],['a',''],['a','\x00'],['New','a'.repeat(21)],['\u202e','a'],['Ａ','a'],true,null]){
  assert.throws(()=>author([{...ask,answer:'',options}]));
 }
 assert.throws(()=>author([{...ask,answer:'A'}]));
 assert.throws(()=>author([ask],false));
 assert.throws(()=>author([ask,ask,ask]));
 const open=author([{...ask,answer:''}]);
 assert.match(view.pages(sheets.plan(open),true),/Teacher review/);
 assert.notEqual(sheets.plan(open).code,sheets.plan(author([ask])).code);
 const weird=sheets.plan(author([{...ask,options:['a < b','x & y','</script>'],answer:''}]));
 for(const text of [file(weird),view.pages(weird)])assert.match(text,/&lt;\/script&gt;/);
});
test('Only offered choices from an opened step are accepted. Partial steps are distinct from the final response',()=>{
 const p=sheets.plan(author([ask,{q:'Describe the change.',answer:''}]));
 const row={answer:'',steps:'',help:false,mat:[],tools:[],parts:['','']};
 const record={format:'math-work/1',version:1,code:p.code,support:digital.supportId(p,view),rows:[row],name:'',date:''};
 const read=()=>review.read('<template id="math-work">'+JSON.stringify(record)+'</template>',[p]).rows[0];
 assert.ok(!read().partial);row.parts[0]='Tens';assert.throws(read);
 row.tools=['prompts'];
 for(const option of ask.options){
  row.parts[0]=option;const out=read();assert.ok(out.blank&&out.partial);
  assert.equal(out.parts[0],option);
 }
 for(const invalid of ['A','ones','Tens ','\t','Tens\n','Tens,Ones','</script>',7,undefined,[],{}]){
  row.parts[0]=invalid;assert.throws(read);
 }
 row.parts=['','Two tens'];assert.ok(read().partial);
 row.parts=['Both'];assert.throws(read);
 row.parts=['Both','Two tens',''];assert.throws(read);
});
test('On the board, the step and choices appear on request. A model answer needs a separate reveal',()=>{
 const p=sheets.plan(author('decision',false)),t=teach.begin(p);
 const moves=teach.moves(p.cards[0]);
 const at=kind=>{t.part=moves.findIndex(m=>m.kind===kind);return teach.frame(t,p)};
 assert.equal(at('plain').options,undefined);
 const ask=at('prompt');
 assert.deepEqual(ask.options,['Yes','No']);assert.equal(ask.answer,undefined);
 assert.equal(ask.proof,undefined);assert.equal(at('shown').answer,'Yes');
 assert.equal(at('solution').proof,p.cards[0].proof);
});
