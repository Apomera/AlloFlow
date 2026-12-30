import {describe,it} from 'vitest';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url),T=require('../vendor/three-r128/three.min.js');
const source=readFileSync(process.env.CEPHALOPOD_MODEL_SOURCE||'stem_lab/stem_tool_cephalopodlab.js','utf8').replace(/\r\n/g,'\n');
const start=source.indexOf('  var CephalopodDive = (function () {'),end=source.indexOf("  if (typeof window !== 'undefined' && window.StemLab",start);assert.ok(start>=0&&end>start);
const names=['CephalopodDive','CephalopodGarden','CephalopodVent','CephalopodSpotter','CephalopodCamo','CephalopodOcean','CephalopodTrail','createCLHuntOctopusGarden','createCLHuntVent','createCLHuntCreatureGeometry','clCamoScene','clGroundPicture','clWildText'];
const L=new Function('T',source.slice(start,end)+';return {'+names.join(',')+'};')(T),G=L.CephalopodGarden,V=L.CephalopodVent,S=L.CephalopodSpotter,C=L.CephalopodCamo,O=L.CephalopodOcean;
const terrain=x=>{let t=Math.max(0,Math.min(1,(x-24)/23));t=t*t*(3-2*t);return -55*t;};
const near=(a,b,by,why)=>assert.ok(Math.abs(a-b)<=by,(why||'')+' '+a+' vs '+b);
const finite=mesh=>{const p=mesh.geometry.attributes.position.array;for(let i=0;i<p.length;i++)if(!Number.isFinite(p[i]))return false;return true;};

describe('Octopus Garden',()=>{
  it('hatches eggs at the rates measured in real octopuses',()=>{
    for(const r of G.REAL){const mid=(r.days[0]+r.days[1])/2,model=G.broodYears(r.t)*365.25;assert.ok(model/mid>0.6&&model/mid<1.6,r.id+' '+model+' vs '+mid);}
    near(G.broodYears(5.1),1.8,0.2,'garden brood');near(G.broodYears(3)*12,53,4,'canyon brood');
    for(let i=1;i<G.TEMPS.length;i++)assert.ok(G.broodYears(G.TEMPS[i])<G.broodYears(G.TEMPS[i-1]));
  });
  it('gives a range, not a number, where nobody has timed a brood',()=>{
    assert.deepEqual(G.result(1.6),{t:1.6,low:5,high:8,open:true});assert.equal(G.result(3).open,undefined);assert.ok(G.result(3).years>4);
  });
  it('saves the most time per degree in the coldest water',()=>{
    const s=[3,5,10,15,20].map(G.saved);for(let i=1;i<s.length;i++)assert.ok(s[i]<s[i-1]);assert.ok(s[0]>500&&s[4]<6);
  });
  it('is warm only in and just above a crack',()=>{
    for(const n of G.nests(40)){const x=G.SITE.x+n.u,z=G.SITE.z+n.w,y=G.height(x,z);assert.ok(G.warmth(x,y,z)>5,'nest');assert.ok(G.warmth(x,y+4,z)<2.2,'open water above');}
    assert.equal(G.warmth(0,0,0),G.AMBIENT);let top=0;for(let u=-6;u<=6;u+=0.1)for(let w=-6;w<=6;w+=0.1)top=Math.max(top,G.warmth(G.SITE.x+u,G.SITE.top,G.SITE.z+w));assert.ok(top<=G.HOTTEST+1e-9);
  });
  it('lies at its real depth, on the slope and not inside it',()=>{
    near(1000+(-8-(G.SITE.top+0.5))/12*3000,3200,60);assert.ok(G.height(G.SITE.x,G.SITE.z)>terrain(G.SITE.x)+2);assert.equal(G.height(0,0),-1e4);
  });
  it('builds a solid hill, with every mother on the rock and the diver kept out of it',()=>{
    for(const low of [true,false]){const g=L.createCLHuntOctopusGarden(T,{low});g.group.traverse(m=>{if(m.geometry)assert.ok(finite(m),m.name);});
      assert.equal(g.spots.length,G.nests(low?16:40).length);for(const s of g.spots)near(s.at.y,G.height(s.at.x,s.at.z),0.6,'mother');
      for(let i=0;i<400;i++){const a=i*2.4,r=Math.sqrt(i/400)*9,p=new T.Vector3(G.SITE.x+Math.cos(a)*r,G.SITE.top-6+(i%13),G.SITE.z+Math.sin(a)*r);g.hold(p,0.6);assert.ok(p.y>=G.height(p.x,p.z)+0.6-1e-6,'clear of the rock');assert.ok(Number.isFinite(p.x+p.y+p.z));}
      g.update(0.05,0,{x:G.SITE.x,y:G.SITE.top+2,z:G.SITE.z,lamp:1});assert.equal(g.group.visible,true);assert.equal(g.nearest(new T.Vector3(G.SITE.x,G.SITE.top+1,G.SITE.z)).id,'pearlOctopus');
      g.update(0.05,0,{x:0,y:0,z:0,lamp:1});assert.equal(g.group.visible,false,'costs nothing in shallow water');}
  });
});

describe('Hydrothermal vent',()=>{
  it('stands at 2,500 meters where a diver can reach it, above the sea floor',()=>{
    near(1000+(-8-V.SITE.top)/12*3000,2500,80);for(const c of V.CHIMNEYS)assert.ok(V.foot(c)>terrain(V.SITE.x+c[0])+1,'chimney is not buried');
    assert.ok(!source.includes('hydrothermalVent.position.set(-70'),'the buried one is gone');
  });
  it('is warm beside the chimneys and cold a few steps away',()=>{
    const c=V.CHIMNEYS[0],x=V.SITE.x+c[0],z=V.SITE.z+c[1],y=V.foot(c)+0.5;assert.ok(V.warmth(x+c[3],y,z)>10);near(V.warmth(V.SITE.x+9,y,z),V.AMBIENT,0.1);assert.ok(V.SMOKE>=350&&V.SMOKE<=400);
  });
  it('keeps the diver out of the chimneys and the rock',()=>{
    for(const low of [true,false]){const v=L.createCLHuntVent(T,{low});v.group.traverse(m=>{if(m.geometry)assert.ok(finite(m),m.name);});assert.ok(v.spots.length>=20);
      for(const c of V.CHIMNEYS)for(let i=0;i<40;i++){const a=i*0.7,p=new T.Vector3(V.SITE.x+c[0]+Math.cos(a)*0.2*(i%3),V.foot(c)+c[2]*0.5,V.SITE.z+c[1]+Math.sin(a)*0.2*(i%3));assert.equal(v.hold(p,0.6),true);assert.ok(Math.hypot(p.x-V.SITE.x-c[0],p.z-V.SITE.z-c[1])>=c[3]*0.9+0.6-0.35,'outside the chimney');}
      const free=new T.Vector3(V.SITE.x,V.SITE.top+9,V.SITE.z);assert.equal(v.hold(free,0.6),false);
      v.update(0.05,{x:V.SITE.x,y:V.SITE.top+3,z:V.SITE.z,lamp:1});assert.equal(v.nearest(new T.Vector3(V.SITE.x,V.SITE.top+1,V.SITE.z)).id,'tubeWorm');v.update(0.05,{x:0,y:0,z:0,lamp:1});assert.equal(v.group.visible,false);}
  });
  it('describes the new animals',()=>{const w=L.clWildText((k,e)=>e);for(const id of ['pearlOctopus','tubeWorm']){assert.ok(w[id].name&&w[id].latin&&w[id].fact.length>40&&/ m/.test(w[id].range),id);assert.ok(finite({geometry:L.createCLHuntCreatureGeometry(T,id)}),id);}});
});

describe('Be the predator',()=>{
  it('shows each disguise three times in an order that changes',()=>{
    const seen=new Set();for(let s=1;s<60;s++){const o=S.order(s*7919);assert.equal(o.length,S.ROUNDS);for(const d of S.DISGUISES)assert.equal(o.filter(x=>x===d).length,3);seen.add(o.join());}assert.ok(seen.size>30);
  });
  it('hides the octopus anywhere in the picture, always fully inside it',()=>{
    const xs=[],ys=[];for(let s=1;s<400;s++){const seed=s*104729,at=S.place(seed);xs.push(at.x);ys.push(at.y);assert.ok(at.x>=90&&at.x<=S.W-90&&at.y>=80&&at.y<=S.H-80);assert.equal(S.hit(at,seed,at.x,at.y),true);assert.equal(S.hit(at,seed,at.x<S.W/2?S.W-5:5,5),false);}
    const spread=a=>Math.max(...a)-Math.min(...a);assert.ok(spread(xs)>420&&spread(ys)>200);
  });
  it('reports the student’s own times and never a result decided in advance',()=>{
    const t=(g,d,s)=>({g,d,s}),fast=S.DISGUISES.flatMap((d,i)=>[1,2,3].map(n=>t('reef',d,[9,2,1][i]+n/10)));
    assert.equal(S.complete(fast,'reef'),true);assert.equal(S.complete(fast,'pebbles'),false);assert.deepEqual(S.slowest(fast,'reef'),['color'],'an unexpected result is shown as it is');
    const tie=S.DISGUISES.flatMap(d=>[1,2,3].map(()=>t('reef',d,2)));assert.equal(S.slowest(tie,'reef').length,3);
    assert.equal(S.median([5,1,3]),3);assert.equal(S.median([4,2]),3);assert.equal(S.median([]),null);
    for(const bad of [null,undefined,'x',{},[null,{g:'reef'}]])assert.equal(S.complete(bad,'reef'),false);assert.equal(S.own(S.GROUNDS,'constructor'),false);
  });
  it('counts as an answered question only after every disguise was tried',()=>{
    const all=S.DISGUISES.flatMap(d=>[1,2,3].map(()=>({g:'reef',d,s:2})));assert.equal(L.CephalopodTrail.done('spot',{spotLab:{trials:all}}),true);assert.equal(L.CephalopodTrail.done('spot',{spotLab:{trials:all.slice(1)}}),false);
    assert.equal(L.CephalopodTrail.done('brood',{broodLab:{tests:[1.6,3,5.1,21],claim:'cold'}}),true);assert.equal(L.CephalopodTrail.done('brood',{broodLab:{tests:[1.6,3,5.1,21],claim:'warm'}}),false);assert.equal(L.CephalopodTrail.done('brood',{broodLab:{tests:'xxxxx',claim:'cold'}}),false);
  });
});

describe('Camo Discovery picture',()=>{
  const start=source.indexOf('sand:    { label:'),table=source.slice(start,source.indexOf('var sub = SUBSTRATES',start)),grounds=[...table.matchAll(/(\w+): +\{ label:.*?tBright: (\d+), tHue: (\d+), tCoarse: (\d+), +color: CephalopodCamo\.tone\((\d+), (\d+)\)/g)];
  it('paints ground and skin from one scale, so a match looks like a match',()=>{
    assert.equal(grounds.length,5);for(const g of grounds)assert.deepEqual([g[2],g[3]],[g[5],g[6]],g[1]);
    const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));for(const g of grounds){const here=rgb(C.tone(+g[2],+g[3])),off=rgb(C.tone(+g[2]-30,+g[3]));assert.ok(Math.hypot(...here.map((v,i)=>v-off[i]))>60,g[1]+' brightness shows');}
    const water=rgb(C.tone(45,12)),coral=rgb(C.tone(60,80));assert.ok(water[2]>water[0]+40,'cool is blue');assert.ok(coral[0]>coral[2]+40,'warm is red');for(const bad of [NaN,-5,500,undefined,'x'])assert.match(C.tone(bad,bad),/^#[0-9a-f]{6}$/);
  });
  it('makes blotches larger and bolder as the pattern gets coarser, and repeats them exactly',()=>{
    const mean=(c,i)=>{const b=C.blotches(c,9,0,0,320,140);return b.reduce((s,x)=>s+Math.abs(x[i]),0)/b.length;};assert.ok(mean(80,2)>mean(10,2)*2.5);assert.ok(mean(80,3)>mean(10,3)*2.5);assert.deepEqual(C.blotches(40,9,0,0,320,140),C.blotches(40,9,0,0,320,140));assert.ok(C.blotches(0,9,0,0,320,140).length<=210);
  });
  it('starts spotted, so there is something to discover',()=>{
    const below=Number(/var CH_HIDDEN_BELOW = (\d+);/.exec(source)[1]),score=(g,b,h,c)=>100*(((b-g[2])/100)**2+((h-g[3])/100)**2+(+g[4]>50?2.2:1)*((c-g[4])/100)**2);
    for(const g of grounds){assert.ok(score(g,+g[2],+g[3],+g[4])<below);assert.ok(score(g,+g[2]-30,+g[3],+g[4])>=below,g[1]+' 30 points off is visible');}assert.ok(score(grounds[0],50,50,50)>=below);
  });
});

describe('Ocean map',()=>{
  it('puts every place at a depth inside its range, in the right zone',()=>{
    assert.equal(O.PLACES.length,12);for(const p of O.PLACES){assert.ok(p.at>=p.from&&p.at<=p.to&&p.x>0&&p.x<1,p.id);assert.ok(O.at(p.at).some(q=>q.id===p.id),p.id);}
    assert.equal(O.zone(150),'sun');assert.equal(O.zone(650),'twilight');assert.equal(O.zone(3200),'midnight');assert.equal(O.zone(5200),'abyss');
  });
  it('turns slider positions into depths and back',()=>{let last=-1;for(let i=0;i<=200;i++){const m=O.meters(i/200);assert.ok(m>=last);last=m;near(O.share(m),i/200,0.012);}assert.equal(O.meters(0),0);assert.equal(O.meters(1),O.DEEPEST);});
  it('gives sound values for pressure, light and temperature',()=>{
    assert.equal(O.pressure(0),1);assert.equal(O.pressure(2500),251);near(O.light(200),0.01,0.003);assert.ok(O.light(0)===1&&O.light(1000)<1e-9);let t=99;for(let m=0;m<=6000;m+=50){const v=O.temperature(m);assert.ok(v<=t&&v>=1);t=v;}near(O.temperature(3200),2,0.4);
  });
  it('only offers dives that exist',()=>{
    const sites=[...L.CephalopodDive.SITE_ORDER];for(const p of O.PLACES)if(p.dive)assert.ok(sites.includes(p.dive)||['vampireSquid','dumboOcto','vent','garden'].includes(p.dive),p.dive);
    const table=/var CL_GROUND_DIVES = \{([^}]*)\}/.exec(source)[1];for(const [,to] of table.matchAll(/: '(\w+)'/g))assert.ok(sites.includes(to)||to==='vent',to);
  });
  it('draws a picture for every kind of ground',()=>{
    const el=(type,props,...kids)=>({type,props,kids}),ids=['sand','rock','coral_branch','coral_brain','grass','kelp','rubble','muck','sandycoral','deepsea_floor','hydrothermal'];for(const id of ids){const svg=L.clGroundPicture(el,id);assert.equal(svg.type,'svg');assert.equal(svg.props['aria-hidden'],'true');assert.ok(svg.kids[0].length>8,id);assert.ok(!JSON.stringify(svg).includes('NaN'),id);assert.equal(new Set(svg.kids[0].map(k=>k.props.key)).size,svg.kids[0].length,id+' keys');}
  });
});
