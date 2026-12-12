'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const lessons=require('./lessons.cjs'),math=require('./worksheet_math.js'),view=require('./worksheet_view.js');
const sheets=require('./worksheet_engine.js')(lessons,math),digital=require('./digital_sheet.js');
const review=require('./worksheet_return.js')(sheets,view,digital);
const digitalOptions=aids=>({single:false,contrast:false,work:'optional',aids});
const file=plan=>digital.file(plan,view,{css:'',player:'',hash:''});
const setup=(id='bridge',extra={})=>sheets.generate({...sheets.base(id),...extra});
test('Digital support timing changes no print content or questions across every skill',()=>{
 for(const {id} of lessons)for(const support of ['guide','plain','tools','model']){
  const raw=setup(id,{support,count:5,format:'both'});
  const plain=sheets.plan(raw),printed=view.pages(plain);
  assert.doesNotMatch(file(plain),/class="aid"/);
  for(const mode of ['ask','fade']){
   const plan=sheets.plan({...raw,digital:digitalOptions(mode)});
   assert.equal(plan.code,plain.code);
   assert.equal(view.pages(plan),printed);
   assert.notEqual(digital.supportId(plain,view),digital.supportId(plan,view));
   const body=file(plan);
   if(mode==='ask'&&plan.model)assert.match(body,/aid-solution-0/);
   else assert.doesNotMatch(body,/aid-solution-0/);
   for(let i=0;i<5;i++){
    const settings=digital.aids(plan,i,view);
    const tool=mode==='fade'||support==='tools'||support==='guide'&&i===0;
    const hasHint=mode==='fade'||i===0&&['guide','tools'].includes(support);
    assert.equal(settings.tool,tool?id:'none');
    assert.equal(settings.tip,hasHint?plan.cards[i].cue:'');
    assert.equal(settings.optional,mode==='ask'?tool:i>0);
    for(const [part,exists] of [['hint',hasHint],['mat',tool]]){
     assert.equal(body.includes('id="aid-'+part+'-'+(i+1)+'"'),settings.optional&&exists);
    }
   }
  }
 }
});
test('Personal choices remain intact. No worked practice answer appears inside optional controls',()=>{
 let s=sheets.editable(setup('bridge',{support:'plain',digital:digitalOptions('fade')}));
 s.items[1][4].mat='none';
 s=sheets.edit(s,'replace',2,[0,0,0,true,{id:'written',question:'Compare two quantities.',answer:'PRIVATE',reason:'HIDDEN',tip:'Compare equal units.',mat:'quarters'}]);
 s=sheets.edit(s,'replace',3,[0,0,0,true,{id:'own',line:'99 / 9 | Share these fairly.',unit:'PRIVATE',tip:'',mat:'none'}]);
 const plan=sheets.plan(s),html=file(plan);
 assert.doesNotMatch(html,/PRIVATE|HIDDEN|99 ÷ 9|aid-hint-2|aid-mat-2|aid-mat-4|aid-hint-4/);
 assert.match(html,/aid-hint-3/);assert.match(html,/aid-mat-3/);
 assert.match(digital.describe(plan,view),/1 problem\./);
 assert.throws(()=>sheets.restore({...s,digital:digitalOptions('all')}));
});
test('Record validation keeps explicit requests distinct from tools opened. Older default copies still match',()=>{
 const s=setup(),plain=sheets.plan(s),plan=sheets.plan({...s,digital:digitalOptions('ask')});
 const read=(data,which=plan)=>review.read('<template id="math-work">'+JSON.stringify(data)+'</template>',[which]);
 const rows=plan.cards.map((c,i)=>({answer:'13',steps:'',help:i===1,mat:i?[]:Array(20).fill(false)}));
 const old={format:'math-work/1',version:1,name:'',date:'',rows,code:plain.code,support:digital.supportId(plain,view)};
 assert.equal(read(old,plain).rows[0].opened,false);assert.throws(()=>read(old));
 const record={...old,support:digital.supportId(plan,view),example:['strategy'],rows:rows.map((r,i)=>({...r,tools:i?[]:['hint']}))};
 const result=read(record);
 assert.deepEqual(result.rows.map(r=>[r.opened,r.help]),[[true,false],[false,true],[false,false],[false,false]]);
 assert.deepEqual(result.example,['strategy']);
 for(const example of [false,['unknown'],['solution','solution']])assert.throws(()=>read({...record,example}));
 for(const tools of [true,['mat','mat'],['solution'],['hint','unknown']]){
  assert.throws(()=>read({...record,rows:record.rows.map((r,i)=>i?r:{...r,tools})}));
 }
 record.rows[0].mat[0]=true;assert.throws(()=>read(record));
 record.rows[0].tools.push('mat');assert(read(record).rows[0].opened);
});
test('A retry controls its own help, including after a guided sheet. Display preferences persist',()=>{
 const plan=sheets.plan(setup('bridge',{digital:{...digitalOptions('fade'),single:true,contrast:true}}));
 for(const mode of ['alone','fresh','guided','request']){
  const next=sheets.plan(review.createPractice(plan,[1,2],mode));
  assert(next.s.digital.single&&next.s.digital.contrast);
  const html=file(next);
  if(mode==='request')assert.match(html,/aid-hint-1/);
  else assert.doesNotMatch(html,/class="aid"/);
  if(['alone','fresh'].includes(mode))assert.doesNotMatch(html,/class="hint"|class="mat"|Worked example/);
  else assert.match(html,/class="mat"/);
 }
});
