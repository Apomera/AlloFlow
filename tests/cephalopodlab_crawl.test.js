import {describe,it} from 'vitest';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url),T=require('../vendor/three-r128/three.min.js');
const source=readFileSync(process.env.CEPHALOPOD_MODEL_SOURCE||'stem_lab/stem_tool_cephalopodlab.js','utf8').replace(/\r\n/g,'\n');
const start=source.indexOf('  var CephalopodDive = (function () {'),end=source.indexOf("  if (typeof window !== 'undefined' && window.StemLab",start);assert.ok(start>=0&&end>start);
const L=new Function('T',source.slice(start,end)+';return {CephalopodCrawl,CephalopodCrawlLab,CephalopodTrail,clOctoAbove};')(T),C=L.CephalopodCrawl;
const el=(type,props,...kids)=>({type,props:props||{},kids:kids.flat(9).filter(k=>k!==null&&k!==undefined&&k!==false)});
const walk=(n,f)=>{if(!n||typeof n!=='object')return;f(n);n.kids.forEach(k=>walk(k,f));};
const text=n=>typeof n==='object'?n.kids.map(text).join(' '):String(n);
const find=(n,test)=>{const out=[];walk(n,k=>{if(test(k))out.push(k);});return out;};
// A small stand-in for React that remembers state between drawings, so a whole visit can be played.
const visit=(saved={},props={})=>{let at=0;const cells=[],heard=[],box={saved,heard};const React={createElement:el,useState(v){const i=at++;if(!(i in cells))cells[i]=typeof v==='function'?v():v;return [cells[i],n=>{cells[i]=typeof n==='function'?n(cells[i]):n;}];},useEffect(){},useRef(v){const i=at++;if(!(i in cells))cells[i]={current:v};return cells[i];}};
  box.draw=()=>{at=0;return L.CephalopodCrawlLab({React,saved:box.saved,onSave:s=>{box.saved=JSON.parse(JSON.stringify(s));},announce:t=>heard.push(t),cardStyle:{},reduceMotion:true,...props});};
  box.button=label=>find(box.draw(),k=>k.type==='button'&&text(k).includes(label));box.press=label=>{const b=box.button(label)[0];assert.ok(b,'button '+label);assert.ok(!b.props.disabled,label+' is switched off');b.props.onClick();};
  box.arms=list=>{for(const id of list.split(' ')){const b=find(box.draw(),k=>k.props['data-cl-crawl-arm']===id)[0];assert.ok(b&&!b.props.disabled,id);b.props.onClick();}};
  box.push=(list,times=1)=>{box.press('Push');for(let i=1;i<times;i++)box.press('Push');};box.has=words=>text(box.draw()).includes(words);return box;};
const crabs=['side','slant','eel'],full={guess:'turn',read:['R2 R3','L1'],caught:crabs,sum:'L3',beat:'b',leave:'walk'};

describe('Crawling by adding up pushes',()=>{
  it('pushes the body straight away from each arm, equally hard',()=>{
    assert.equal(C.ARMS.length,8);assert.deepEqual(C.ARMS.map(a=>a[1]),[22.5,67.5,112.5,157.5,202.5,247.5,292.5,337.5]);
    for(const [id,angle] of C.ARMS){const p=C.push([id]);assert.ok(Math.abs(p.size-1)<1e-9);assert.ok(Math.abs(p.at-(angle+180)%360)<1e-6,id);}
    for(const [id,angle] of C.ARMS){const twin=(id[0]==='L'?'R':'L')+id[1],mirror=C.ARMS.find(a=>a[0]===twin)[1];assert.equal((angle+mirror)%360,0,id+' mirrors '+twin);}
  });
  it('adds pushes as arrows: neighbors team up, opposite arms cancel, a full ring goes nowhere',()=>{
    assert.ok(Math.abs(C.push(['R2','R3']).at-270)<1e-6);assert.ok(Math.abs(C.push(['R2','R3']).size-2*Math.cos(Math.PI/8))<1e-9);
    for(const [a,b] of [['R1','L4'],['R2','L3'],['R3','L2'],['R4','L1']]){assert.equal(C.push([a,b]).size,0);assert.equal(C.heading([a,b]),-1);}
    assert.equal(C.push(C.ARMS.map(a=>a[0])).at,null);assert.equal(C.push([]).size,0);
    assert.equal(C.heading(['L4','R4']),0);assert.equal(C.heading(['L1','R1']),8);assert.equal(C.heading(['L2','L3']),4);assert.equal(C.heading(['R2','R3']),12);
    // The three arms in step 3: only the push away from R2 is left.
    const sum=C.push(['R2','R3','L2']),alone=C.push(['R2']);assert.ok(Math.abs(sum.at-alone.at)<1e-6&&Math.abs(sum.size-1)<1e-9);assert.equal(C.angle('L3'),Math.round(sum.at*10)/10);
    // The exit ticket in the teacher lesson.
    assert.ok(Math.abs(C.push(['L1','L4','R4']).at-C.angle('R1'))<1e-6);
  });
  it('gives every set of arms one direction and never a broken number',()=>{
    for(let m=0;m<256;m++){const set=C.ARMS.map(a=>a[0]).filter((_,i)=>m>>i&1),p=C.push(set),h=C.heading(set);assert.ok(Number.isFinite(p.size));assert.ok(h>=-1&&h<16&&Number.isInteger(h));assert.equal(h===-1,p.size===0);
      for(let round=0;round<3;round++){const r=C.move(C.HOME,set,round);assert.ok(r.to.every(Number.isFinite));assert.ok(r.to[0]>=84&&r.to[0]<=356&&r.to[1]>=84&&r.to[1]<=316);assert.equal(r.still,p.size===0);}}
  });
  it('lets each crab be caught, with the rule fixed to the body and not to the page',()=>{
    const reach=(round,set)=>{let at=C.HOME;for(let i=1;i<=6;i++){const r=C.move(at,set,round);if(r.caught)return i;at=r.to;}return 0;};
    assert.ok(reach(0,['R2','R3'])>1);assert.ok(reach(1,['L1'])>1);assert.ok(reach(2,['R2','R3'])>1,'facing right, the crab at the top is on its left again');
    assert.equal(reach(0,['L2','L3']),0);assert.equal(reach(1,['R4']),0);assert.equal(reach(2,['R4','L4']),0,'arms at the back only push it toward the eel');
    for(const round of [0,1,2])assert.ok(C.ARMS.filter(a=>reach(round,[a[0]])).length<=3,'most single arms miss');
    assert.equal(C.move([84,200],['R2','R3'],1).edge,true);
  });
  it('can be answered only with all crabs, the right sum, the strip without a beat and the hidden escape',()=>{
    assert.equal(C.done(full),true);for(const change of [{guess:''},{caught:['side','eel']},{sum:'R2'},{beat:'a'},{leave:'jet'},{leave:'crawl'}])assert.equal(C.done({...full,...change}),false,JSON.stringify(change));
    assert.equal(L.CephalopodTrail.done('crawl',{crawlLab:full}),true);assert.equal(L.CephalopodTrail.done('crawl',{}),false);
  });
  it('plays from an empty start to the end, one step at a time',()=>{
    const v=visit();assert.ok(!v.has('Catch three crabs'));v.press('It turns left');assert.ok(v.has('Crab 1 is straight to the left.'));assert.ok(find(v.draw(),k=>k.props['data-cl-crawl-push'])[0].props.disabled,'nothing to push with yet');
    v.arms('L2 L3');v.press('Push');assert.match(v.heard.at(-1),/^L3, L2: right\./);assert.ok(!v.has('gets longer'));v.press('Back to the start');v.press('Clear arms');
    v.arms('R2 R3');v.press('Push');v.press('Push');assert.deepEqual(v.saved.caught,['side']);assert.match(v.heard.at(-1),/caught the crab/);assert.equal(v.button('Push').length,0);v.press('Next crab');
    assert.ok(v.has('Crab 2 is behind'));v.arms('L1');for(let i=0;i<4&&v.saved.caught.length<2;i++)v.press('Push');assert.deepEqual(v.saved.caught,['side','slant']);v.press('Next crab');
    assert.ok(v.has('moray eel'));v.arms('R2 R3');for(let i=0;i<4&&v.saved.caught.length<3;i++)v.press('Push');assert.deepEqual(v.saved.caught,crabs);
    assert.ok(v.has('Not what you predicted.'));assert.ok(v.has('gets longer'));assert.ok(!v.has('Look for a beat'));v.press('Nowhere');assert.ok(v.has('there are three arms at work'));assert.ok(!v.has('Look for a beat'));v.press('Toward arm L3');
    assert.ok(v.has('Look for a beat'));v.press('Animal A');assert.ok(!v.has('Choose how to leave'));v.press('Animal B');assert.ok(v.has('They are not recordings.'));
    assert.ok(v.has('Choose how to leave'));v.press('Jet');assert.equal(C.done(v.saved),false);v.press('Walk on two arms');assert.equal(C.done(v.saved),true);assert.deepEqual(v.saved.read,['L3 L2','R2 R3','L1']);
    v.press('Start over');assert.deepEqual(v.saved,{});assert.ok(!v.has('Catch three crabs'));
  });
  it('offers a hint only after several misses',()=>{
    const v=visit({guess:'push'});v.arms('R1');for(let i=0;i<3;i++)v.press('Push');assert.ok(!v.has('Compare the yellow dots'));v.press('Push');assert.ok(v.has('Compare the yellow dots'));
  });
  it('moves smoothly when motion is on, and saves the result before the movement ends',()=>{
    const had=globalThis.requestAnimationFrame,queue=[];globalThis.requestAnimationFrame=f=>{queue.push(f);return queue.length;};
    try{const v=visit({guess:'push'},{reduceMotion:false}),body=()=>find(v.draw(),k=>k.props.key==='body'||/^translate\(/.test(k.props.transform||'')&&k.kids.some(c=>/^rotate/.test((c.props||{}).transform||'')&&c.kids.length>12))[0].props.transform;
      v.arms('R2 R3');const before=body();v.press('Push');assert.deepEqual(v.saved.read,['R2 R3']);assert.ok(v.button('Push')[0].props.disabled,'one push at a time');let x=[];for(let t=0;t<=1200&&queue.length;t+=100){queue.shift()(t);x.push(Number(/translate\(([-\d.]+)/.exec(body())[1]));}
      assert.equal(queue.length,0);assert.notEqual(body(),before);for(let i=1;i<x.length;i++)assert.ok(x[i]<=x[i-1]+1e-6,'slides left without jumping back');assert.ok(Math.max(...x.slice(1).map((v,i)=>x[i]-v))<16,'no sudden jump');assert.ok(!v.button('Push')[0].props.disabled);
    }finally{if(had)globalThis.requestAnimationFrame=had;else delete globalThis.requestAnimationFrame;}
  });
  it('keeps the gripping arm tips in place while the body moves away',()=>{
    const tip=(slip,lit)=>{const g=L.clOctoAbove(el,{id:'t',lit,slip}),arm=find(g,k=>k.type==='g'&&k.kids.some(c=>c.type==='circle'&&c.props.opacity===1))[0],d=find(arm,k=>k.type==='path'&&/^url/.test(k.props.fill))[0].props.d.slice(1,-1).split(' L').map(p=>p.split(' ').map(Number));return [(d[12][0]+d[13][0])/2,(d[12][1]+d[13][1])/2];};
    const rest=tip([0,0],['R2']),pulled=tip([31,-13],['R2']);assert.ok(Math.abs(pulled[0]-rest[0]-31)<0.6&&Math.abs(pulled[1]-rest[1]+13)<0.6,'the body moved by the slip, the tip did not');
  });
  it('shows the measured speeds and says which moves keep the disguise',()=>{
    assert.deepEqual(C.MOVES,[{id:'jet',speed:45.3,hidden:false},{id:'walk',speed:13.1,hidden:true},{id:'swim',speed:10.8,hidden:false},{id:'crawl',speed:7.3,hidden:true}]);
    const best=C.MOVES.filter(m=>m.hidden).sort((a,b)=>b.speed-a.speed)[0];assert.equal(best.id,'walk');const ratio=best.speed/C.MOVES.find(m=>m.id==='crawl').speed;assert.ok(ratio>1.7&&ratio<2,'nearly twice as fast');
  });
  it('survives damaged saves',()=>{
    for(const bad of [null,undefined,'x',7,[],{read:'L1',caught:'side',guess:{},sum:1},{read:[null,{},'Q9','L1 L1','toString',['L1']],caught:[null,'__proto__','side','side']},{guess:'constructor',leave:'toString',beat:[]}]){const s=C.clean(bad);assert.equal(C.done(bad),false);assert.ok(Array.isArray(s.read)&&s.read.every(r=>C.arms(r.split(' ')).join(' ')===r&&r));assert.ok(s.caught.every(c=>crabs.includes(c)));assert.ok(L.CephalopodCrawlLab({React:{createElement:el,useState:v=>[v,()=>{}],useEffect(){},useRef:v=>({current:v})},saved:bad,onSave(){},cardStyle:{}}));}
    assert.deepEqual(C.clean({read:['L1','L1','R3 R2']}).read,['L1','R2 R3']);assert.ok(C.clean({read:Array.from({length:200},(_,m)=>C.ARMS.map(a=>a[0]).filter((_,i)=>(m+1)>>i&1).join(' '))}).read.length<=C.MOST);
  });
  it('names every control and hides decorative pictures from screen readers',()=>{
    const page=visit(full).draw();for(const b of find(page,k=>k.type==='button'))assert.ok(text(b).trim().length>1);for(const s of find(page,k=>k.type==='svg'))assert.ok(s.props['aria-hidden']==='true'||(s.props.role==='img'&&s.props['aria-label'].length>20));
    for(const b of find(page,k=>k.type==='button'))assert.ok(b.props.style.minHeight>=44,text(b));for(const t of find(page,k=>k.type==='table'))assert.ok(find(t,k=>k.type==='caption').length===1&&find(t,k=>k.type==='th').length>2);
  });
  it('no longer cites the study that could not be found, or says that a walking octopus carries coconuts',()=>{
    assert.ok(!/levy2011|Levy, Flash & Hochner, 2011|Levy et al\., 2011|Levy 2011/.test(source));assert.match(source,/key: 'levy2015'/);assert.match(source,/key: 'levy2017'/);assert.match(source,/key: 'huffard2006'/);
    assert.ok(!/BIPEDAL/.test(source));assert.ok(!/only known case of bipedal|Humphard/.test(source));assert.ok(!/back arms while carrying/.test(source));
  });
});
