'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const grid=require('./digit_rows.js'),review=require('./place_review.js'),math=require('./worksheet_math.js');
const s=require('./worksheet_engine.js')(require('./lessons.cjs'),math);
function task(eq,mode='aligned',width=0){
 const c=s.ownFact(eq,'Practice');
 c.digits=grid.layout(c,{mode,width});return c;
}
function work(mat,answer='',extra={}){
 const entries=typeof mat==='string'?mat.split(' ').map(v=>v==='.'?'':v):mat;
 return {mat:entries,usedMat:entries.some(Boolean),answer,...extra};
}
const check=(c,row)=>{
 const before=JSON.stringify([c,row]),info=review.inspect(c,row);
 assert.equal(before,JSON.stringify([c,row]));
 assert.deepEqual(info.model,grid.completed(c));
 assert.ok(info.hint.length<=58);
 assert.doesNotMatch(info.hint,/\d|□|<|>/);
 return info;
};
test('Count only complete rows and clear numeric answers as comparable',()=>{
 const c=task('403-158'),raw='3 9 13 2 4 5';
 const r=check(c,work(raw,'241'));assert.equal(r.kind,'compare');assert.ok(r.split);
 assert.equal(r.place,'ones');assert.match(r.note,/245.+241/);
 assert.match(r.question,/ones column/);
 assert.equal(check(c,work(raw,'255')).place,'tens');
 assert.equal(check(c,work(raw,'345')).place,'hundreds');
 for(const v of ['0245','245','245 books','2 41','<h1>241</h1>','3.45','two hundred','',undefined]){
  const info=check(c,work(raw,v));assert.ok(!info.split);
  assert.doesNotMatch(info.note+info.question,/books|<|>|h1/);
 }
 for(const fragment of ['. . . . 4 5','3 . 13 2 . 5','3 . . 2 4 .','. . . . . .']){
  const info=check(c,work(fragment,'241'));
  assert.ok(!info.split);assert.equal(info.entered,'');
 }
 const choice=check({...c,options:['245','235']},work(raw,'B · 235',{choiceIndex:1}));
 assert.ok(choice.split);assert.equal(choice.place,'tens');assert.match(choice.note,/chosen answer/);
 const wide=task('5002-1267');
 const complete='4 9 9 12 3 7 3 5';
 assert.ok(!check(wide,work(complete,'3,735')).split);
 assert.equal(check(wide,work(complete,'2,735')).place,'thousands');
 assert.ok(!check(wide,work(complete,'2,735 books')).split);
});
test('A copied digit, a changed mark, and a missing part need different questions',()=>{
 const copy=task('324+123','copy',3);
 const r=check(copy,work('. . . 3 2 5 1 2 3 4 4 8','448'));
 assert.equal(r.kind,'copy');assert.equal(r.place,'ones');assert.match(r.question,/lined it up/);
 const across=task('403-158');
 const m=check(across,work('3 10 13 2 4 5','245'));
 assert.equal(m.kind,'mark');assert.equal(m.place,'tens');assert.match(m.question,/pass one/);
 const b=check(across,work('. . . 2 4 5','245'));assert.equal(b.kind,'explain');
 assert.match(check(across,work('4 9 13 3 4 5','345')).question,/how many stay/);
 assert.match(check(task('638+375'),work('1 1 1 . 1 0 0 3','1003')).question,/new group/);
 for(const expr of ['?+5=12','5+?=12','?−5=12','12−?=5']){
  const card=task(expr,'aligned',2),mat=['','',...String(card.n).padStart(2,'0')];
  const a=check(card,work(mat,String(card.n)));
  assert.equal(a.kind,'missing');assert.match(a.question,/both sides|two sides/);
  const x=check(card,work(mat,String(card.n+1)));
  assert.equal(x.kind,'compare');assert.match(x.note,expr[0]==='?'?/first number/:/second number/);
 }
 const {digits,...unassisted}=across;
 const digital=review.inspect(unassisted,work('3 9 13 2 4 5','241',{info:{digits}}));
 assert.equal(digital.place,'ones');assert.ok(digital.split);assert.ok(!unassisted.digits);
 assert.equal(review.inspect({id:'written'},{}),null);
 assert.equal(check(across,{}).kind,'model');
 assert.equal(check(across,{}).question,'');
});
test('Place prompts follow actual exchanges, including zero, in both chart layouts',()=>{
 let trials=0;
 for(const id of math.wide.ids)for(const level of [0,1])for(const mode of ['aligned','copy']){
  for(const pair of math.wide.pool(id,level).slice(0,24)){
   const c=math.make(id,pair);
   c.digits=grid.layout(c,{mode});
   const model=grid.rows(grid.completed(c));
   const entries=grid.rows(c.digits).flatMap((r,j)=>r.cells.flatMap((cell,k)=>cell.id===null?[]:[model[j].cells[k].value]));
   assert.equal(check(c,work(entries,String(c.n))).kind,'explain');
   for(let k=0;k<String(c.n).length;k++){
    const changed=entries.slice();
    changed[changed.length-1-k]=String((+changed.at(-1-k)+1)%10);
    const x=check(c,work(changed));
    assert.equal(x.kind,'digit');assert.equal(x.place,['ones','tens','hundreds','thousands'][k]);
    trials++;
   }
  }
 }
 assert.ok(trials>1200);
 const z=task('705−705');
 const empty=check(z,work('. . . . . 0','1'));assert.equal(empty.entered,'0');assert.ok(empty.split);
});
