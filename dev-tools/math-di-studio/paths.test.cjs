'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const ev=require('./evidence.js'),paths=require('./paths.cjs'),probes=require('./probes.cjs');
const base=require('./lessons.cjs');
const lessons=base.map(l=>({...l,...probes(l.id),key:l.id+'-core',pathKey:l.id+'-pairs',paths:paths(l,base)}));
const profile={series:'8'.repeat(32),match:''};
function collect(l,p,form,nums,prompts=0){
 const date=form==='check'?'2026-01-02':'2026-01-04';
 ev.add(p,ev.decodeAttempt(l,[form,'paper',date,'',nums,prompts]));
}
function pack(progress,i=0){
 return JSON.parse(JSON.stringify(ev.serialize(lessons,progress,profile,i)));
}
test('Each focus has a contrasting pair, a new problem, an earlier skill and a distinct application',()=>{
 for(const l of lessons){
  assert.equal(l.paths.length,2);
  const prompts=new Set(l.items.map(x=>x.q.replace('__','□')));
  for(const path of l.paths){
   assert(path.ask.endsWith('?')&&path.title&&path.model);
   assert.equal(path.cards.length,5);
   assert.notEqual(path.cards[0].n,path.cards[1].n);
   assert.notEqual(path.cards[2].n,path.cards[4].n);
   for(const [i,c] of path.cards.entries()){
    assert(!prompts.has(c.q),l.id+' '+c.q);
    prompts.add(c.q);
    assert(Number.isInteger(c.n)&&c.n>=0&&c.hint&&c.proof);
    if(i===3)continue;
    const [a,op,b,,n]=c.proof.split(' ');
    assert.equal(Number(n),c.n);
    const x=Number(a),y=Number(b);
    assert.equal({'+':x+y,'−':x-y,'×':x*y,'÷':x/y}[op],c.n);
    assert(c.visual.slice(1).every(v=>Number.isInteger(v)&&v>=0));
   }
  }
 }
});
test('Compare each predicted response on both forms, with ambiguous and prompted responses removed',()=>{
 for(const l of lessons){
  for(const [i,path] of l.paths.entries()){
   const p=ev.fresh(l);
   for(const [j,k] of ['check','review'].entries()){
    const answers=path.values.slice(5*j,5*j+5).map(n=>n??999);
    collect(l,p,k,answers);
   }
   const a=ev.patterns(l,p),valid=path.values.filter(n=>n!==null);
   assert.equal(a.observed,10);assert.equal(a.other,10-valid.length);
   assert.equal(a.hits[i].length,valid.length);
   assert.equal(a.hits[1-i].length,0);
   assert(valid.length>0);
   p.assisted=true;
   assert.deepEqual(ev.patterns(l,p),{observed:0,hits:[[],[]],other:0});
  }
 }
 const bridge=lessons.find(l=>l.id==='bridge'),p=ev.fresh(bridge);
 collect(bridge,p,'check',[10,null,2,12,11],1);
 assert.deepEqual(ev.patterns(bridge,p).hits.map(list=>list.length),[0,1]);
 assert.equal(ev.patterns(bridge,p).observed,3);
 collect(bridge,p,'check',[15,14,12,12,11]);
 assert.deepEqual(ev.patterns(bridge,p).hits.map(list=>list.length),[0,0]);
 const ten=lessons.find(l=>l.id==='ten'),z=ev.fresh(ten);
 collect(ten,z,'review',[8,10,10,2,4]);
 assert.equal(ev.patterns(ten,z).other,1);
 assert.deepEqual(ev.patterns(ten,z).hits,[[],[]]);
});
test('Save during each correction phase, with no change to scores or strategy confirmation',()=>{
 for(const [i,l] of lessons.entries()){
  let progress=lessons.map(ev.fresh),p=progress[i];
  for(const k of ['check','review']){
   const offset=k==='check'?0:5;
   collect(l,p,k,l.items.slice(offset,offset+5).map(it=>it.n));
  }
  p.confirmed=true;p.demo='alone';p.transfer='alone';
  const baseline=structuredClone(p);
  for(const j of [0,1]){
   ev.startRound(l,p,j);
   assert.throws(()=>ev.startRound(l,p,1-j));
   for(const choice of ['begin','model','retry','after','access','alone','unclear','model','retry','help']){
    assert.equal(ev.plan(l,p,lessons).kind,'practice');
    const restored=ev.restore(lessons,pack(progress,i));
    assert.deepEqual(restored.progress[i],p);
    progress=restored.progress;p=progress[i];
    if(choice==='retry')assert.throws(()=>ev.advance(p,'alone'));
    ev.advance(p,choice);
   }
   assert(!p.round);
   assert.deepEqual(p.rounds.at(-1).ratings,['after','alone','unclear','help']);
   assert.deepEqual({...p,rounds:[]},baseline);
  }
  assert.deepEqual(ev.restore(lessons,pack(progress,i)).progress,progress);
 }
});
test('Accept original teacher files and reject inconsistent or malformed practice records',()=>{
 const progress=lessons.map(ev.fresh),p=progress[0];
 p.probes[0]=1;
 const old=pack(progress);old.version='alloflow-math-studio/1';
 for(const key of ['round','rounds','pathKey','follow','formSet'])delete old.lessons[0][key];
 assert.deepEqual(ev.restore(lessons,old).progress,progress);
 ev.startRound(lessons[0],p,1);
 for(const choice of ['begin','alone','alone','alone','alone'])ev.advance(p,choice);
 ev.startRound(lessons[0],p,0);
 for(const change of [
  e=>e.pathKey='wrong',e=>e.round.path=-1,e=>e.round.step=4,
  e=>e.round.support='model',e=>e.round.ratings=['alone'],e=>e.rounds[0].date='2026-04-31',
  e=>e.rounds[0].ratings[1]='<script>',e=>e.rounds[0].ratings.pop(),e=>e.rounds[0].path='0',
  e=>e.rounds=Array(41).fill(e.rounds[0])
 ]){
  const data=pack(progress);change(data.lessons[0]);assert.throws(()=>ev.restore(lessons,data));
 }
});
