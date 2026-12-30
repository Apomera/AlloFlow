import {describe,it} from 'vitest';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url),T=require('../vendor/three-r128/three.min.js');
const source=readFileSync(process.env.CEPHALOPOD_MODEL_SOURCE||'stem_lab/stem_tool_cephalopodlab.js','utf8').replace(/\r\n/g,'\n');
const start=source.indexOf('  var CephalopodDive = (function () {'),end=source.indexOf("  if (typeof window !== 'undefined' && window.StemLab",start);assert.ok(start>=0&&end>start);
const names=['CephalopodSenses','CephalopodSensesLab','CephalopodTree','CephalopodTreeLab','CephalopodTrail','CephalopodPatience','CephalopodPatienceLab','CephalopodBlue','CephalopodBlueLab','clTreeIcon','clCuttleAbove','clHunterAbove'];
const L=new Function('T',source.slice(start,end)+';return {'+names.join(',')+'};')(T),S=L.CephalopodSenses,E=L.CephalopodTree,P=L.CephalopodPatience,B=L.CephalopodBlue;
const el=(type,props,...kids)=>({type,props:props||{},kids:kids.flat(9).filter(k=>k!==null&&k!==undefined&&k!==false)});
const walk=(n,f)=>{if(!n||typeof n!=='object')return;f(n);n.kids.forEach(k=>walk(k,f));};
const text=n=>typeof n==='object'?n.kids.map(text).join(' '):String(n);
// Renders a page with fixed state: enough to read what a student sees at each step.
const React={createElement:el,useState:v=>[v,()=>{}],useEffect(){},useRef:v=>({current:v})};
const page=(lab,saved)=>L[lab]({React,saved,onSave(){},cardStyle:{}});
const find=(n,test)=>{const out=[];walk(n,k=>{if(test(k))out.push(k);});return out;};
const saves=(lab,saved,label)=>{const got=[],n=L[lab]({React,saved,onSave:s=>got.push(s),cardStyle:{}}),b=find(n,k=>k.type==='button'&&text(k).includes(label));assert.ok(b.length,label);b[0].props.onClick();return got[0];};

describe('Fool the hunter',()=>{
  const all={smallbass:'eyes',bigbass:'eyes',dogfish:'leave',crab:'leave'};
  it('reports what real cuttlefish did: eyespots only for a small hunter that uses sight',()=>{
    for(const h of Object.values(S.HUNTERS))assert.equal(h.did==='eyes',h.sight&&!h.big);
    assert.equal(S.right({smallbass:'eyes',bigbass:'leave',dogfish:'leave',crab:'leave'}),4);assert.equal(S.right(all),3);assert.equal(S.right({}),0);
  });
  it('uses the measured signals: weaker when frozen, about four times stronger when jetting',()=>{
    const q=S.SIGNAL;assert.ok(q.rest.low===10&&q.rest.high===30&&q.freeze.at===6);assert.equal(q.jet.at,q.rest.at*4);for(const s of Object.values(q))assert.ok(s.low<=s.at&&s.at<=s.high);
  });
  it('lets the shark feel a resting and a jetting cuttlefish, but not a frozen one',()=>{
    assert.equal(S.feels('rest'),true);assert.equal(S.feels('jet'),true);assert.equal(S.feels('freeze'),false);assert.equal(S.reach('rest'),1);assert.ok(Math.abs(S.reach('jet')**3-4)<1e-9);assert.equal(S.reach('constructor'),1);
  });
  it('keeps the results hidden until all four predictions are made',()=>{
    const shows=n=>find(n,k=>k.props['data-cl-senses-show'])[0];assert.equal(shows(page('CephalopodSensesLab',{})).props.disabled,true);assert.equal(shows(page('CephalopodSensesLab',{guess:{smallbass:'eyes'}})).props.disabled,true);
    const ready=page('CephalopodSensesLab',{guess:all});assert.equal(shows(ready).props.disabled,false);assert.ok(!text(ready).includes('Flashed its eyespots'));
    const open=page('CephalopodSensesLab',{guess:all,seen:true});assert.ok(text(open).includes('Flashed its eyespots'));assert.ok(!text(open).includes('Hide from an electric sense'),'the rule comes first');
  });
  it('is answered only with the rule, three measurements and the right plan',()=>{
    const full={guess:all,seen:true,rule:'sight',read:['rest','jet','freeze'],plan:'freeze'};assert.equal(S.done(full),true);
    for(const change of [{rule:'fish'},{read:['rest','jet']},{plan:'jet'},{seen:false},{guess:{}}])assert.equal(S.done({...full,...change}),false);assert.equal(L.CephalopodTrail.done('senses',{sensesLab:full}),true);
  });
  it('survives damaged saves and never stores a repeated reading',()=>{
    for(const bad of [null,undefined,7,'x',[],{guess:7,read:'rest'},{guess:{constructor:'eyes'},read:['toString',null,'rest','rest']}]){const c=S.clean(bad);assert.equal(S.done(bad),false);assert.ok(c.read.length<=1);assert.equal(Object.keys(c.guess).length,0);assert.ok(page('CephalopodSensesLab',bad));}
    const before={guess:all,seen:true,rule:'sight',read:['rest'],plan:''};assert.deepEqual(saves('CephalopodSensesLab',before,'Jet away').read,['rest','jet']);
  });
});

describe('Family tree',()=>{
  const living=['vampire',...E.LIVING];
  it('makes the octopus the vampire squid’s closest living relative in body and on the tree',()=>{
    const score=Object.fromEntries(E.LIVING.map(x=>[x,E.shared('vampire',x).length]));for(const x of E.LIVING)if(x!=='octopus')assert.ok(score.octopus>score[x],x);
    assert.equal(E.meet('vampire','octopus'),'vampire');assert.equal(E.meet('squid','vampire'),'arms');assert.equal(E.meet('nautilus','cuttlefish'),'nautilus');
    assert.deepEqual(E.shared('vampire','nautilus'),['ink'],'a shared loss, used as the warning');
  });
  it('places ammonites nearer to octopuses than to the nautilus',()=>{
    const age=(a,b)=>E.JOINS[E.meet(a,b)].mya;assert.ok(age('ammonite','octopus')<age('ammonite','nautilus'));assert.equal(E.done({guess:'squid',seen:['squid','octopus','nautilus'],read:'octopus'}),true);assert.equal(E.done({guess:'squid',seen:['squid','octopus','nautilus'],read:'nautilus'}),false);assert.equal(E.done({guess:'squid',seen:['squid','octopus'],read:'octopus'}),false);
  });
  it('orders every join sensibly and keeps each date inside its range',()=>{
    for(const [id,j] of Object.entries(E.JOINS))assert.ok(j.low<=j.mya&&j.mya<=j.high,id);
    const m=k=>E.JOINS[k].mya;assert.ok(m('start')>m('nautilus')&&m('nautilus')>m('ammonite')&&m('ammonite')>m('arms')&&m('arms')>m('belemnite')&&m('belemnite')>m('ten')&&m('arms')>m('vampire'));
    for(const [id,l] of Object.entries(E.LINES)){const j=Object.values(E.JOINS).filter(k=>k.a&&(k.a.length===1&&k.a[0]===id||k.b.length===1&&k.b[0]===id));assert.ok(j.some(k=>k.mya===l.from),id+' starts at a join');}
  });
  it('agrees with the dates given elsewhere in the lab',()=>{
    const [,old,young]=/split occurred in the Permian or Triassic, roughly (\d+)-(\d+) MYA/.exec(source).map(Number);assert.equal(E.JOINS.arms.mya,old);assert.equal(E.JOINS.arms.low,young);
    assert.ok(!source.includes('radiations (~50 MYA)'));assert.ok(!source.includes('~500 MYA (Nautilus split)'));assert.ok(!source.includes('detect heartbeat through ink'));
  });
  it('ends ammonites and belemnites at the asteroid and keeps five living lines',()=>{
    assert.deepEqual(E.alive(0).sort(),living.slice().sort());assert.ok(E.alive(67).includes('ammonite')&&E.alive(67).includes('belemnite'));assert.ok(!E.alive(65).includes('ammonite')&&!E.alive(65).includes('belemnite'));assert.deepEqual(E.alive(480),[]);
    assert.deepEqual(E.CRISES.map(c=>c.mya),[444,372,252,201,66]);assert.equal(E.crisis(251).id,'permian');assert.equal(E.crisis(100),null);
  });
  it('shows the tree only after a prediction and three comparisons',()=>{
    const tree=n=>find(n,k=>k.props.id==='cl-tree-time').length;assert.equal(tree(page('CephalopodTreeLab',{})),0);assert.equal(tree(page('CephalopodTreeLab',{guess:'squid',seen:['squid','octopus']})),0);const n=page('CephalopodTreeLab',{guess:'squid',seen:['squid','octopus','nautilus']});assert.equal(tree(n),1);
    const drawn=find(n,k=>k.type==='svg'&&k.props.role==='img')[0];assert.ok(!JSON.stringify(drawn).includes('NaN'));for(const label of ['Nautilus','Ammonites','Vampire squid','Octopuses','Belemnites','Squid','Cuttlefish'])assert.ok(text(drawn).includes(label),label);
    for(const bad of [null,5,'x',{guess:'constructor',seen:'squid',read:{}}])assert.equal(E.done(bad),false);
  });
  it('draws every animal without broken numbers or repeated keys',()=>{
    const ok=(kids,why)=>{const keys=kids.map(k=>k.props.key);assert.equal(new Set(keys).size,keys.length,why);assert.ok(!/NaN|undefined/.test(JSON.stringify(kids)),why);assert.ok(kids.length>4,why);};
    for(const id of Object.keys(E.LINES))ok(L.clTreeIcon(el,id),id);for(const m of ['rest','freeze','jet','eyes','leave'])ok(L.clCuttleAbove(el,m),m);for(const h of Object.keys(S.HUNTERS))ok(L.clHunterAbove(el,h),h);
  });
});

describe('Can a cuttlefish wait?',()=>{
  const full={guess:60,seen:true,luck:[2,9,23,31,24,10,1],test:'never',claim:'wait'};
  const seeded=n=>()=>{n=(n*16807)%2147483647;return n/2147483647;};
  it('uses the published numbers and nothing more precise',()=>{
    assert.deepEqual(P.STUDY,{animals:6,first:10,step:10,low:50,high:130});assert.equal(P.chance(),1/64);
  });
  it('flips six fair coins: all six land on the shrimp about once in 64 tries',()=>{
    assert.equal(P.flip(()=>0),6);assert.equal(P.flip(()=>0.99),0);
    let luck=[];const random=seeded(20210303);for(let i=0;i<50;i++)luck=P.run(luck,100,random);
    assert.equal(P.total(luck),5000);assert.ok(Math.abs(luck[6]/5000-1/64)<0.006,String(luck[6]));assert.ok(Math.abs(luck[3]/5000-20/64)<0.03,String(luck[3]));
    assert.equal(P.total(P.run(luck,100,random)),5000,'stops at the limit');
  });
  it('accepts only the test where the two ideas disagree',()=>{
    assert.deepEqual(Object.keys(P.TESTS).filter(P.splits),['never']);for(const bad of ['constructor','toString','',null,undefined,7])assert.equal(P.splits(bad),false);
  });
  it('is answered only with a prediction, 100 coin tries, the right test and a careful claim',()=>{
    assert.equal(P.done(full),true);for(const change of [{guess:null},{seen:false},{luck:[0,0,0,99,0,0,0]},{test:'more'},{claim:'chimp'},{claim:'every'}])assert.equal(P.done({...full,...change}),false,JSON.stringify(change));
    assert.equal(L.CephalopodTrail.done('wait',{waitLab:full}),true);assert.equal(L.CephalopodTrail.done('wait',{}),false);
  });
  it('opens one step at a time, so no answer is given away early',()=>{
    const shows=(saved,words)=>text(page('CephalopodPatienceLab',saved)).includes(words);
    assert.ok(!shows({},'50–130 s'));assert.ok(!shows({},'Could it be luck?'));assert.ok(shows({guess:30,seen:true},'50–130 s'));assert.ok(!shows({guess:30,seen:true},'Choose the test that settles it'));
    assert.ok(shows({guess:30,seen:true,luck:full.luck},'Choose the test that settles it'));assert.ok(!shows({...full,test:'more',claim:''},'Decide what you can say'));assert.ok(shows({...full,claim:''},'Decide what you can say'));
  });
  it('stores the prediction, the coin tries and the choices',()=>{
    assert.deepEqual(saves('CephalopodPatienceLab',{},'Show what they did'),{guess:30,seen:true,luck:[0,0,0,0,0,0,0],test:'',claim:''});
    assert.equal(P.total(saves('CephalopodPatienceLab',{guess:30,seen:true},'Try 100 times').luck),100);assert.equal(saves('CephalopodPatienceLab',{...full,test:''},'out of reach').test,'never');
  });
  it('survives damaged saves',()=>{
    for(const bad of [null,undefined,5,'x',[],{guess:'x',luck:'y'},{guess:-5,seen:true,luck:[NaN,-3,1e99,'4',null]},{guess:999,seen:true,test:'constructor',claim:'toString'},{seen:true}]){
      const c=P.clean(bad);assert.equal(P.done(bad),false);assert.equal(c.luck.length,7);assert.ok(c.luck.every(n=>Number.isInteger(n)&&n>=0));assert.ok(!/NaN|undefined/.test(JSON.stringify(page('CephalopodPatienceLab',bad))),JSON.stringify(bad));}
  });
  it('does not claim what the readable sources leave out',()=>{
    const all=text(page('CephalopodPatienceLab',full));assert.ok(all.includes('behaved differently'));assert.ok(all.includes('not the study’s own statistics'));
  });
});

describe('Blue without blue pigment',()=>{
  const full={guess:'out',water:22,read:[0,35,70,100],matched:true,crush:'gone'};
  it('moves from the measured red to the measured blue as water leaves',()=>{
    assert.ok(Math.abs(B.peak(100)-675)<2,String(B.peak(100)));assert.ok(Math.abs(B.peak(0)-425)<2,String(B.peak(0)));
    for(let w=1;w<=100;w++)assert.ok(B.peak(w)>B.peak(w-1));assert.equal(B.name(B.peak(100)),'red');assert.equal(B.name(B.peak(0)),'blue');
  });
  it('keeps every layer, gap and index inside the sizes measured in living cells',()=>{
    for(let w=0;w<=100;w++){assert.ok(B.layer(w)>=80&&B.layer(w)<=150);assert.ok(B.gap(w)>=50&&B.gap(w)<=120);assert.ok(B.index(w)>1.38&&B.index(w)<=1.44);}assert.equal(B.PAIRS,8);
  });
  it('sends back one color strongly and the others weakly',()=>{
    for(const w of [0,22,50,100]){const p=B.peak(w);assert.ok(Math.abs(B.strength(w,p)-1)<1e-9);let best=0,at=0;for(let nm=400;nm<=700;nm+=1){const v=B.strength(w,nm);assert.ok(v>=0&&v<=1+1e-9);if(v>best){best=v;at=nm;}}assert.ok(Math.abs(at-p)<=1);assert.ok(B.strength(w,p>550?p-120:p+150)<0.1);}
  });
  it('can match the sea, and only near 480 nm',()=>{
    const ok=[];for(let w=0;w<=100;w++)if(B.match(w))ok.push(w);assert.ok(ok.length>=5&&ok.length<=10,String(ok));for(const w of ok)assert.ok(Math.abs(B.peak(w)-480)<=10);assert.equal(B.match(100),false);
  });
  it('is answered only with a prediction, spread-out readings, a match and the right idea',()=>{
    assert.equal(B.done(full),true);for(const change of [{guess:''},{read:[0,50,100]},{read:[10,12,14,16]},{matched:false},{crush:'stays'}])assert.equal(B.done({...full,...change}),false,JSON.stringify(change));
    assert.equal(L.CephalopodTrail.done('blue',{blueLab:full}),true);assert.equal(L.CephalopodTrail.done('blue',{}),false);
  });
  it('explains the color only after the readings show it',()=>{
    const has=(saved,words)=>text(page('CephalopodBlueLab',saved)).includes(words);assert.ok(!has({},'Record this reading'));assert.ok(has({guess:'in'},'Record this reading'));
    assert.ok(!has({guess:'in',read:[0,50]},'Water leaves'));assert.ok(has({...full,read:[10,12,14,16],matched:false},'close together'));assert.ok(has({...full,matched:false},'Water leaves'));assert.ok(!has({...full,matched:false},'messy heap'));assert.ok(has(full,'messy heap'));
  });
  it('stores readings once and survives damaged saves',()=>{
    assert.deepEqual(saves('CephalopodBlueLab',{guess:'out',water:60},'Record this reading').read,[60]);
    for(const bad of [null,7,'x',[],{guess:'constructor',read:'y'},{guess:'out',water:'9',read:[NaN,-4,300,null,50,50]},{read:Array.from({length:40},(_,i)=>i)}]){const c=B.clean(bad);assert.equal(B.done(bad),false);assert.ok(c.read.length<=B.MOST);assert.equal(new Set(c.read).size,c.read.length);assert.ok(!/NaN|undefined/.test(JSON.stringify(page('CephalopodBlueLab',bad))));}
  });
  it('credits the right papers for the skin protein',()=>{
    assert.ok(!source.includes('Soft Matter'));assert.ok(!source.includes('Crookes et al., 2007'));assert.ok(source.includes("Reflectin protein identified in 2004 (Crookes et al., Science)"));assert.ok(source.includes("key: 'ghoshal2013'"));
  });
});
