import {describe,it} from 'vitest';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url),T=require('../vendor/three-r128/three.min.js');
const source=readFileSync(process.env.CEPHALOPOD_MODEL_SOURCE||'stem_lab/stem_tool_cephalopodlab.js','utf8').replace(/\r\n/g,'\n');
function region(a,b){const start=source.indexOf(a),end=source.indexOf(b,start+a.length);assert.ok(start>=0&&end>start,a);return source.slice(start,end);}
// The world layout is seeded by draw order, so nothing here may touch Math.random.
const quietMath=Object.assign(Object.create(null),Object.fromEntries(Object.getOwnPropertyNames(Math).map(k=>[k,Math[k]])),{random(){throw Error('dive sites consumed world randomness');}});
const D=new Function('Math',region('  var CephalopodDive = (function () {','function createCLHuntHabitatGeometry(')+';return CephalopodDive;')(quietMath);
const S=new Function('T','CephalopodDive','Math',region('function createCLHuntHabitatGeometry(',"  if (typeof window !== 'undefined' && window.StemLab")+';return {createCLHuntHabitatGeometry,shadeCLHuntHabitat,createCLHuntHabitat,shadeCLHuntCamouflage,dressCLHuntCamouflage};')(T,D,quietMath);
const buildAnimal=new Function('T','species','Math',region('function createCLHuntAnimal(','// Compact, individually owned prey rig.')+';return createCLHuntAnimal(T,species);');
const flat={radius:25,terrainHeight:()=>-1,blocked:()=>false};
const run=(swim,input,seconds,dt=1/60)=>{let x=0,z=0,y=0,peak=0;for(let t=0;t<seconds-1e-9;t+=dt){D.stepSwim(swim,input,dt);x+=swim.vx*dt;z+=swim.vz*dt;y+=swim.vy*dt;peak=Math.max(peak,swim.speed);}return {x,z,y,peak};};
const base={facing:0,forward:0,turn:0,vertical:0,topSpeed:2.6,topVertical:2.5,jetting:false,grounded:true,onFloor:true,swimming:false,sinks:true,reducedMotion:false};
const closed=(sites,step)=>{const shares={};for(const id of sites){const site=D.siteFor(id);let hit=0,all=0;for(let x=-36;x<20;x+=step)for(let z=-36;z<36;z+=step){all++;if(D.bedAt(site,x,z))hit++;}shares[id]=hit/all;}return shares;};

describe('Cephalopod dive sites',()=>{
  it('falls back to the reef for missing, unknown and inherited names',()=>{
    for(const bad of [undefined,null,'','desert','constructor','__proto__',7])assert.equal(D.siteFor(bad).id,'reef');
    assert.deepEqual([...D.SITE_ORDER],['reef','kelp','seagrass','blackSand']);
  });
  it('grows the same plants every time and never spends world randomness',()=>{
    for(const id of D.SITE_ORDER){const site=D.siteFor(id);site.layers.forEach((layer,i)=>{for(let c=-6;c<6;c++)assert.deepEqual(D.scatterCell(site,i,c,c*2),D.scatterCell(site,i,c,c*2));});}
  });
  it('leaves both hiding places and open ground at every site',()=>{
    const shares=closed(D.SITE_ORDER,1);
    for(const id of D.SITE_ORDER)assert.ok(shares[id]>0.08&&shares[id]<0.65,id+' cover '+shares[id]);
  });
  it('does not call one stray tuft cover',()=>{
    const site=D.siteFor('seagrass');let checked=0;
    for(let x=-30;x<18;x+=0.7)for(let z=-30;z<30;z+=0.7){const bed=D.bedAt(site,x,z);if(!bed)continue;checked++;
      let near=0;site.layers.forEach((layer,i)=>{if(layer.substrate!==bed.substrate)return;for(let cx=-1;cx<=1;cx++)for(let cz=-1;cz<=1;cz++)D.scatterCell(site,i,Math.floor(x/D.CELL)+cx,Math.floor(z/D.CELL)+cz).forEach(p=>{if(Math.hypot(p.x-x,p.z-z)<layer.reach)near++;});});
      assert.ok(near>=3,'cover with only '+near+' tufts');}
    assert.ok(checked>50);
  });
  it('ignores plants that a rock or den removed from the picture',()=>{
    const site=D.siteFor('seagrass');let found=null;for(let x=-20;x<10&&!found;x++)for(let z=-20;z<20&&!found;z++)if(D.bedAt(site,x,z))found=[x,z];
    assert.ok(found);assert.equal(D.bedAt(site,...found,()=>true),null);
  });
  it('rocks the water back and forth, and stops the rocking for reduced motion',()=>{
    const kelp=D.siteFor('kelp'),along=t=>{const w=D.waterMotion(kelp,t,0,0,1,false);return w.x*Math.sin(kelp.surge.heading)+w.z*Math.cos(kelp.surge.heading);};
    const samples=Array.from({length:40},(_,i)=>along(i/40*kelp.surge.period));assert.ok(Math.max(...samples)>0.5&&Math.min(...samples)<-0.5);
    const still=[0,2,4,6].map(t=>D.waterMotion(kelp,t,0,0,1,true).speed);assert.ok(still.every(v=>Math.abs(v-still[0])<1e-9));
  });
});

describe('Cephalopod site scenery',()=>{
  it('builds finite geometry for every kind that a site asks for',()=>{
    const kinds=new Set(D.SITE_ORDER.flatMap(id=>D.siteFor(id).layers.map(l=>l.kind)));
    for(const kind of kinds){const g=S.createCLHuntHabitatGeometry(T,kind);assert.ok(g,kind);for(const name of ['position','normal','color','clSway'])assert.ok(Array.from(g.attributes[name].array).every(Number.isFinite),kind+' '+name);g.dispose();}
    assert.equal(S.createCLHuntHabitatGeometry(T,'unknown'),null);
  });
  it('gives every drawn plant its own stored colour',()=>{
    // r128 sizes the colour buffer from mesh.count; an empty buffer draws every plant black.
    for(const id of D.SITE_ORDER){const habitat=S.createCLHuntHabitat(T,D.siteFor(id),flat);habitat.update(0,0);let drawn=0;
      habitat.group.children.forEach(mesh=>{assert.ok(mesh.instanceColor.array.length>=mesh.count*3,mesh.name);for(let i=0;i<mesh.count*3;i+=3)assert.ok(mesh.instanceColor.array[i]+mesh.instanceColor.array[i+1]+mesh.instanceColor.array[i+2]>0.01,mesh.name);drawn+=mesh.count;});
      assert.ok(drawn>40,id+' '+drawn);}
  });
  it('rebuilds only when the player reaches a new cell, and identically on return',()=>{
    const habitat=S.createCLHuntHabitat(T,D.siteFor('kelp'),flat),snap=()=>habitat.group.children.map(m=>[m.count,...Array.from(m.instanceMatrix.array.slice(0,m.count*16))]);
    assert.equal(habitat.update(1,1),true);const first=snap();assert.equal(habitat.update(2,2),false);assert.equal(habitat.update(30,-18),true);assert.equal(habitat.update(1,1),true);assert.deepEqual(snap(),first);
  });
  it('plants nothing where the world says a rock or den stands',()=>{
    const habitat=S.createCLHuntHabitat(T,D.siteFor('seagrass'),{...flat,blocked:(x)=>x<0});habitat.update(0,0);let seen=0;
    habitat.group.children.forEach(m=>{for(let i=0;i<m.count;i++){seen++;assert.ok(m.instanceMatrix.array[i*16+12]>=0);}});assert.ok(seen>10);
  });
  it('finds every shader anchor it replaces in the shipped three.js',()=>{
    const std=T.ShaderLib.standard,fresh=()=>({uniforms:{},vertexShader:std.vertexShader,fragmentShader:std.fragmentShader});
    const plant=fresh();S.shadeCLHuntHabitat(plant,{clHabitatSurge:{value:1}});for(const text of ['clReach=clSway','transformed*=clRingFade','clSight=-mvPosition.z'])assert.ok(plant.vertexShader.includes(text),text);for(const text of ['discard;','geometryNormal=normal;'])assert.ok(plant.fragmentShader.includes(text),text);
    const skin=fresh();S.shadeCLHuntCamouflage(skin,{},{value:1});assert.ok(skin.vertexShader.includes('clCamoBumps(clCamoPos)*clCamoMix.z'));for(const text of ['clCamoBreak=','clCamoMix.w'])assert.ok(skin.fragmentShader.includes(text),text);
  });
});

describe('Cephalopod body patterns',()=>{
  const settle=(substrate,choice,extra={})=>{const skin=D.newSkin();for(let i=0;i<600;i++)D.stepSkin(skin,{substrate,choice,offBottom:false,jetting:false,...extra},1/60);return skin;};
  const score=(substrate,choice,papillae=1)=>D.scoreSkin(settle(substrate,choice),{substrate,colour:1,stillness:1,contact:1,papillae});
  it('lets auto reach a full match on every ground',()=>{for(const ground of ['sand','rock','grass','kelp','rubble','coral','coral_red']){const s=score(ground,'auto');assert.ok(s.fit>0.99,ground+' '+s.fit);assert.equal(s.limit,'none');}});
  it('charges for the wrong pattern and names it',()=>{
    for(const [ground,right,wrong] of [['sand','uniform','disruptive'],['grass','mottle','uniform'],['rubble','disruptive','uniform']]){const good=score(ground,right),bad=score(ground,wrong);assert.ok(good.fit>0.99&&bad.fit<0.6,ground);assert.equal(bad.limit,'pattern');assert.equal(bad.wanted,right);}
  });
  it('gives squid and nautilus no texture score, so they are not marked down for lacking papillae',()=>{const s=score('rock','auto',0);assert.equal(s.parts.texture,null);assert.ok(s.fit>0.99);assert.equal(D.papillaeFor('humboldtSquid'),0);assert.equal(D.papillaeFor('nautilus'),0);});
  it('smooths the skin and drops the pattern while jetting',()=>{const skin=settle('kelp','auto');assert.ok(skin.relief>0.8&&skin.disruptive>0.9);for(let i=0;i<300;i++)D.stepSkin(skin,{substrate:'kelp',choice:'auto',jetting:true},1/60);assert.ok(skin.relief<0.05&&skin.uniform>0.95);});
  it('cycles auto, plain, mottled, bold and back',()=>{let c='auto';const seen=[];for(let i=0;i<4;i++){c=D.nextPattern(c);seen.push(c);}assert.deepEqual(seen,['uniform','mottle','disruptive','auto']);});
  it('dresses only chromatophore skin and keeps each species shader underneath',()=>{
    for(const id of ['commonOcto','cuttlefish','humboldtSquid']){const animal=buildAnimal(T,{id,name:id,bodyColor:0x9a6a4a,camoQualityMul:1,sizeMul:1},Math),before=[];animal.root.traverse(o=>{if(o.isMesh)before.push(o.material);});
      const layer=S.dressCLHuntCamouflage(T,animal,1,D.papillaeFor(id));assert.ok(layer.materials.length>0&&layer.materials.length<new Set(before).size,id);
      const std=T.ShaderLib.standard,shader={uniforms:{},vertexShader:std.vertexShader,fragmentShader:std.fragmentShader};layer.materials[0].onBeforeCompile(shader,null);assert.ok(shader.uniforms.clPattern&&shader.uniforms.clCamoMix);assert.match(layer.materials[0].customProgramCacheKey(),/cl-camouflage-v1$/);
      layer.update(D.newSkin(),D.backdropFor('sand'),1,0,1/60);assert.ok(layer.uniforms.clCamoFrame.value.elements.every(Number.isFinite));}
  });
});

describe('Cephalopod swimming momentum',()=>{
  it('pulses a jet, keeps its range and glides afterwards',()=>{
    const swim=D.newSwim(),jet=run(swim,{...base,forward:1,topSpeed:8.5,jetting:true,grounded:false,onFloor:false},3);assert.ok(jet.z>8.5*3*0.85&&jet.z<8.5*3*1.05,'range '+jet.z);assert.ok(jet.peak>8.5);
    const glide=run(swim,{...base,grounded:false,onFloor:false,swimming:true,sinks:false},3);assert.ok(glide.z>2&&swim.speed<0.3,'glide '+glide.z);
  });
  it('stops a crawling octopus quickly because its arms hold the seabed',()=>{const swim=D.newSwim();run(swim,{...base,forward:1},1);const stop=run(swim,base,0.5);assert.ok(stop.z<0.4);assert.ok(swim.speed<0.05);});
  it('keeps a jet steady for reduced motion',()=>{const swim=D.newSwim(),input={...base,forward:1,topSpeed:8.5,jetting:true,grounded:false,onFloor:false,reducedMotion:true};run(swim,input,2);const speeds=[];for(let i=0;i<60;i++){D.stepSwim(swim,input,1/60);speeds.push(swim.speed);}assert.ok(Math.max(...speeds)-Math.min(...speeds)<0.05);});
  it('covers the same ground at 30 and 60 frames a second',()=>{for(const input of [{...base,forward:1},{...base,forward:1,topSpeed:8.5,jetting:true,grounded:false,onFloor:false}]){const slow=run(D.newSwim(),input,3,1/30).z,fast=run(D.newSwim(),input,3,1/60).z;assert.ok(Math.abs(slow-fast)/fast<0.05,slow+' vs '+fast);}});
  it('sinks an octopus slowly off the bottom but lets a cuttlefish hover',()=>{const octo=run(D.newSwim(),{...base,grounded:false,onFloor:false},3),cuttle=run(D.newSwim(),{...base,grounded:false,onFloor:false,swimming:true,sinks:false},3);assert.ok(octo.y<-0.7&&octo.y>-D.SINK_SPEED*3);assert.equal(cuttle.y,0);});
  it('loses only the speed a rock took away',()=>{const swim=Object.assign(D.newSwim(),{vx:3,vz:4,speed:5}),dt=1/60;assert.equal(D.bumpSwim(swim,1,1,1,1,dt),false);assert.equal(D.bumpSwim(swim,3*dt,4*dt,0,4*dt,dt),true);assert.ok(Math.abs(swim.vx)<1e-9&&Math.abs(swim.vz-4)<1e-9);});
  it('lets surge carry a swimmer but not an octopus holding on',()=>{assert.equal(D.driftShare({onFloor:true,swimming:false,moving:false}),0);assert.ok(D.driftShare({onFloor:false,swimming:true,moving:false})>0.3);});
});

describe('Cephalopod dive-site controls and wording',()=>{
  const keys=JSON.parse(readFileSync('i18n_src/en/stem/cephalopodlab.json','utf8')).cephalopodlab;
  it('registers all new wording with the same English',()=>{
    const found=[...source.matchAll(/__alloT\('stem\.cephalopodlab\.((?:site_|dive_site|mission_dusk|skin_|tip_(?:stillness|pattern|colour|texture)|btn_(?:creep|skin|predator)|eye_|sr_(?:creep|skin|eye)_)[a-z_]*)',\s*'((?:[^'\\]|\\.)*)'\)/g)];
    assert.ok(found.length>=71);for(const [,key,text] of found)assert.equal(keys[key],text.replace(/\\(.)/g,'$1'),key);
  });
  it('gives each new action a key, a visible button and a guide row',()=>{
    for(const code of ["e.code==='KeyC'","e.code==='KeyX'","e.code==='KeyP'"])assert.ok(source.includes(code),code);
    const guide=region('      function clHuntControlGuide(','      function initHuntSim3D(');for(const row of ["row('C','Creep'","row('X','Skin'","row('P','Tools → Predator view'"])assert.ok(guide.includes(row),row);
  });
  it('replays a recorded site and treats older dives as reef dives',()=>{
    const start=new Function('__alloT',region('      var SIM_SPECIES = [','      // ─── Accessibility settings')+region('      function isDeepSpecies(','      // ─── Achievement system')+region('      // A single resolved setup','      function renderHuntSim()')+';return {start:clHuntStartState,setup:clHuntDiveSetup,text:clHuntSiteText,order:CL_HUNT_SITE_ORDER};')((_k,f)=>f);
    const last={speciesId:'cuttlefish',mode:'free',seed:9,site:'seagrass'};assert.equal(start.start({huntSite:'kelp',huntLastRun:last},true).huntSite,'seagrass');assert.equal(start.start({huntSite:'kelp',huntLastRun:{...last,site:undefined}},true).huntSite,'reef');assert.equal(start.start({huntSite:'kelp'},false).huntSite,'kelp');
    assert.equal(start.setup({huntSite:'nowhere'}).site,'reef');assert.equal(start.setup({huntSite:'kelp'}).label,'Dusk mission');assert.equal(start.setup({}).label,'Reef mission');
    assert.deepEqual(start.order,[...D.SITE_ORDER]);const ids=['commonOcto','caribReef','giantPacific','humboldtSquid','cuttlefish','bobtailSquid','blueRinged','mimicOcto','coconutOcto','nautilus'];for(const id of start.order)for(const home of start.text(id).home)assert.ok(ids.includes(home),home);
  });
});
