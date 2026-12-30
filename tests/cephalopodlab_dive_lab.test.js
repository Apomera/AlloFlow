import {describe,it} from 'vitest';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url),T=require('../vendor/three-r128/three.min.js');
const source=readFileSync(process.env.CEPHALOPOD_MODEL_SOURCE||'stem_lab/stem_tool_cephalopodlab.js','utf8').replace(/\r\n/g,'\n');
const start=source.indexOf('  var CephalopodDive = (function () {'),end=source.indexOf("  if (typeof window !== 'undefined' && window.StemLab",start);assert.ok(start>=0&&end>start);
const names=['CephalopodDive','CephalopodChecker','CephalopodGlide','CephalopodBench','CL_WILDLIFE','CL_WILD_MARKS','CL_GUIDE_ROCKS','CL_GUIDE_EVERYWHERE','CL_ROCK_TINT','CL_ROCK_LIFE','CL_WILD_RANGE','CL_PORTRAIT_VIEW','clWildText','clBenchText','clCreaturePixels','clEelHideDistance','createCLHuntCreatureGeometry','createCLHuntHabitatGeometry','createCLHuntRockGarden','createCLHuntSparks','shadeCLHuntCreature','shadeCLHuntRockLife','shadeCLHuntBrain','clWildMarkUniforms','CL_DEEP_LIFE','createCLHuntDeepLife','createCLHuntMarineSnow','createCLHuntDiveExtras','shadeCLHuntDeepCreature','CephalopodDeepSkin','CephalopodTrail','createCLHuntCirrateWeb'];
const L=new Function('T',source.slice(start,end)+';return {'+names.join(',')+'};')(T);
const say=(key,english)=>english,B=L.CephalopodBench,G=L.CephalopodGlide,C=L.CephalopodChecker,D=L.CephalopodDive;
const sites=[...D.SITE_ORDER],finite=a=>a.every(Number.isFinite);

describe('Dive experiments',()=>{
  it('removes red first and blue last, at the measured rates for clear sea water',()=>{
    const at=B.lightLeft(5);assert.ok(at.red<0.2&&at.green>0.7&&at.blue>0.9);
    assert.deepEqual(B.lightLeft(0),{red:1,green:1,blue:1});assert.deepEqual(B.lightLeft(-3),{red:1,green:1,blue:1});
    assert.ok(B.ABSORB.red/B.ABSORB.blue>20);
  });
  it('offers only experiments the chosen animal can do',()=>{
    const octopus={camoQualityMul:1},nautilus={camoQualityMul:0};
    for(const id of B.ORDER)assert.equal(B.allowed(id,octopus,false),true,id);
    assert.equal(B.allowed('pattern',nautilus,false),false);assert.equal(B.allowed('travel',nautilus,false),true);
    assert.equal(B.allowed('travel',octopus,true),false,'no reef experiment from the deep start');
    for(const bad of ['constructor','__proto__',null,undefined,'x']){assert.equal(B.get(bad),null);assert.equal(B.start(bad),null);}
  });
  it('records a held trial once, and again only after something else happens',()=>{
    const bench=B.start('moveHide'),still={jetting:false,steering:false,creeping:false,speed:0,camo:0.9,contact:1},moving={...still,steering:true,speed:2,camo:0};
    const run=(s,seconds)=>{for(let t=0;t<seconds;t+=1/60)B.step(bench,s,1/60);};
    run(still,20);assert.equal(B.count(bench,'still'),1);run(moving,20);assert.equal(B.count(bench,'crawl'),1);run(still,20);assert.equal(B.count(bench,'still'),2);
    assert.equal(bench.trials[0].v,90);
  });
  it('takes no camouflage reading in open water',()=>{
    const bench=B.start('moveHide');for(let t=0;t<20;t+=1/60)B.step(bench,{jetting:false,steering:false,creeping:false,speed:0,camo:0.9,contact:0.2},1/60);assert.equal(bench.trials.length,0);
  });
  it('counts a glide out of a jet as a jet when the eels hide',()=>{
    const bench=B.start('eels'),s={jetting:true,steering:true,creeping:false,speed:7,contact:1};B.step(bench,s,0.1);
    const got=B.step(bench,{...s,jetting:false,speed:5,fled:{distance:4.3}},0.1);assert.equal(got.c,'jet');assert.equal(got.v,4.3);
    for(let i=0;i<30;i++)B.step(bench,{...s,jetting:false,speed:2.4},0.1);assert.equal(B.step(bench,{...s,jetting:false,speed:2.4,fled:{distance:2}},0.1).c,'crawl');
  });
  it('lets faster divers get less close to the eels, whatever their skin does',()=>{
    let last=0;for(const speed of [0.4,1,2.4,5,8]){const d=L.clEelHideDistance(speed,0.5);assert.ok(d>last,'speed '+speed);last=d;}
  });
  it('shares the answer between near ties, and gives none before every condition is tried',()=>{
    const t=(c,v)=>({c,v}),even=[t('still',99),t('creep',55),t('crawl',0),t('jet',0)];
    assert.deepEqual(B.answers('moveHide',even.slice(0,3)),[]);
    const hidden=B.answers('moveHide',even);assert.ok(hidden.length>=1);
    for(const c of hidden)assert.ok(B.EXPERIMENTS.moveHide.guesses.includes(c));
  });
  it('judges a claim from the student’s own numbers and stays silent without them',()=>{
    const data=[{c:'creep',v:1.3},{c:'crawl',v:2.1},{c:'jet',v:3.6}],flat=[{c:'creep',v:2},{c:'crawl',v:2.1},{c:'jet',v:2.2}];
    assert.equal(B.judge('eels','faster',data),true);assert.equal(B.judge('eels','same',data),false);assert.equal(B.judge('eels','same',flat),true);assert.equal(B.judge('eels','faster',flat),false);
    assert.equal(B.judge('eels','faster',data.slice(0,1)),null);
  });
  it('writes a table with one row for each trial',()=>{
    const csv=B.csv({id:'eels',trials:[{c:'creep',v:1.3},{c:'jet',v:3.6}]}).split('\n');assert.equal(csv[0],'trial,movement,hiding_distance_m');assert.deepEqual(csv.slice(1),['1,creep,1.3','2,jet,3.6']);
  });
  it('has wording for every experiment, condition and claim',()=>{
    const words=L.clBenchText(say);for(const id of B.ORDER){assert.ok(words[id].title,id);for(const c of B.get(id).order||[])assert.ok(words.names[c],id+' '+c);for(const c of B.claimIds(id))assert.ok(words[id].claims[c],id+' claim '+c);}
  });
});

describe('Checkerboard and jet labs',()=>{
  it('answers fine checks with mottle and large checks with disruptive',()=>{
    assert.equal(C.respond(6,100).shown,'mottle');assert.equal(C.respond(100,100).shown,'disruptive');assert.equal(C.respond(0,100).shown,'uniform');
    for(const size of C.SIZES)assert.equal(C.respond(size,0).shown,'uniform','no contrast, size '+size);
  });
  const animals={humboldt:[400,80,22,6,6.9],giantPac:[800,45,28,25,1.5],commonOcto:[200,50,15,3,1],cuttle:[300,35,18,2,2],nautilus:[250,0.4,14,1.5,0.25]};
  const squeeze=([ml,kpa,mm,massKg,topSpeed])=>{const vJet=Math.sqrt(2*kpa*1000/1025),area=Math.PI*(mm/2000)**2,pulseMass=1025*ml/1e6;return {pulseMass,vJet,pushTime:ml/1e6/(area*vJet),pulseEnergy:0.5*pulseMass*vJet*vJet,massKg,topSpeed};};
  it('sets drag so each animal peaks at its quoted top speed',()=>{
    for(const [id,row] of Object.entries(animals)){const a=squeeze(row),k=G.drag(a);assert.ok(Math.abs(G.settled(a,k)-a.topSpeed)<0.01*a.topSpeed,id);}
  });
  it('makes students trade time against energy for every animal',()=>{
    for(const [id,row] of Object.entries(animals)){
      const a=squeeze(row),k=G.drag(a),r=G.gapRange(a),goal=G.targets(a),quick=G.cross(a,r.min,k),slow=G.cross(a,r.max,k);
      assert.ok(quick.finished&&slow.finished,id);assert.ok(quick.time<slow.time&&quick.energy>slow.energy,id);
      assert.ok(quick.time<=goal.time&&quick.energy>goal.energy,id+' quick run meets only the time goal');assert.ok(slow.energy<=goal.energy&&slow.time>goal.time,id+' slow run meets only the energy goal');
      assert.ok(slow.coast>quick.coast,id);assert.equal(quick.energy,quick.pulses*a.pulseEnergy);
    }
  });
  it('gives up on a squeeze too weak to cross, instead of running for ever',()=>{
    const a=squeeze([50,0.2,5,25,1.5]),out=G.cross(a,G.gapRange(a).max,G.drag(squeeze(animals.giantPac)));assert.equal(out.finished,false);assert.ok(out.time<=241);
  });
  it('does not claim that every cephalopod heart stops while jetting',()=>{
    for(const line of source.split('\n').filter(l=>/STOPS BEATING/i.test(l)))assert.match(line,/octopus/i);assert.match(source,/Octopus: the heart stops/);assert.match(source,/Squid: the heart speeds up/);
  });
});

describe('Field guide and life on the rocks',()=>{
  const words=L.clWildText(say),listed=id=>[...L.CL_WILDLIFE[id].map(e=>e[0]),...L.CL_GUIDE_ROCKS[id]||[],...id==='deep'?[]:L.CL_GUIDE_EVERYWHERE];
  it('describes and draws every animal it lists',()=>{
    const kinds=new Set([...sites,'deep'].flatMap(listed));assert.ok(kinds.size>=32);
    for(const kind of kinds){
      const text=words[kind];assert.ok(text,kind);for(const part of ['name','latin','fact','watch','link'])assert.ok(text[part]&&text[part].length>2,kind+' '+part);
      assert.ok(L.CL_PORTRAIT_VIEW[kind],kind+' pose');
      const pixels=L.clCreaturePixels(kind,88,52,false),shadow=L.clCreaturePixels(kind,88,52,true);let inked=0,colours=new Set();
      for(let i=0;i<pixels.length;i+=4){assert.equal(pixels[i+3],shadow[i+3]);if(pixels[i+3]){inked++;colours.add(pixels[i]>>4<<8|pixels[i+1]>>4<<4|pixels[i+2]>>4);}}
      assert.ok(inked>60,kind+' covers '+inked);assert.ok(colours.size>=4,kind+' shades '+colours.size);
      if(L.CL_WILD_MARKS[kind]&&!L.CL_GUIDE_EVERYWHERE.includes(kind))assert.ok(L.CL_WILD_RANGE[kind]>0,kind+' range');
    }
  });
  it('builds finite models with unit normals for every swimmer',()=>{
    for(const kind of Object.keys(L.CL_WILD_MARKS)){
      const g=L.createCLHuntCreatureGeometry(T,kind),p=Array.from(g.attributes.position.array),n=g.attributes.normal.array;assert.ok(finite(p),kind);assert.ok(p.length/9<9000,kind+' triangles');
      for(let i=0;i<n.length;i+=3)assert.ok(Math.abs(Math.hypot(n[i],n[i+1],n[i+2])-1)<0.02,kind+' normal '+i/3);
    }
  });
  it('finds every shader anchor it replaces in the shipped three.js',()=>{
    const fresh=()=>({uniforms:{},vertexShader:T.ShaderLib.standard.vertexShader,fragmentShader:T.ShaderLib.standard.fragmentShader});
    const life=fresh();L.shadeCLHuntRockLife(life,{value:[]},{value:1});assert.match(life.vertexShader,/clLifePos=\(modelMatrix/);assert.match(life.fragmentShader,/clLifeTurf\*clLifeCover/);
    const brain=fresh();L.shadeCLHuntBrain(brain);assert.match(brain.vertexShader,/clFold=position/);assert.match(brain.fragmentShader,/clValley=abs/);
  });
  const rocks=()=>[[-9,4,1.4],[12,-7,0.8],[60,3,1.9],[2,14,1.2]].map(([x,z,r],i)=>{const rock=new T.Mesh(new T.SphereGeometry(r,24,16),new T.MeshStandardMaterial({color:0x55483a}));rock.position.set(x,r*0.35,z);rock.rotation.set(i,i*0.7,0);rock.userData.substrateRadius=r*1.2;return rock;});
  const garden=(id,stones,per=7)=>L.createCLHuntRockGarden(T,stones,D.siteFor(id),{uniforms:{clHabitatRing:{value:new T.Vector4(0,0,25,0)}},radius:25,per});
  it('grows the same colonies every time, on upper faces, and leaves refuge rocks bare',()=>{
    for(const id of sites){
      const a=rocks(),b=rocks();a[1].userData.clRefuge=b[1].userData.clRefuge=true;const one=garden(id,a),two=garden(id,b);
      assert.deepEqual(one.plots.map(p=>p.map(q=>[q.kind,q.size,...q.at.toArray()])),two.plots.map(p=>p.map(q=>[q.kind,q.size,...q.at.toArray()])));
      assert.equal(one.plots[1].length,0);assert.ok(one.plots[0].length>=3,id);
      const share=L.CL_ROCK_LIFE[id].kinds.reduce((sum,k)=>sum+k.share,0);assert.ok(Math.abs(share-1)<1e-9,id+' shares '+share);
    }
  });
  it('draws only nearby colonies, follows a moved rock and hides with it',()=>{
    const stones=rocks(),g=garden('reef',stones),drawn=()=>g.layers.reduce((n,l)=>n+l.mesh.count,0);
    assert.equal(g.update(0,0),true);const near=drawn();assert.equal(near,g.plots[0].length+g.plots[1].length+g.plots[3].length);assert.equal(g.update(0.5,0.5),false,'no work while nothing changes');
    stones[2].position.x=8;assert.equal(g.update(0.5,0.5),true);assert.equal(drawn(),near+g.plots[2].length);
    stones[0].visible=false;g.update(0.5,0.5);assert.equal(drawn(),near+g.plots[2].length-g.plots[0].length);
  });
  it('tells a hiding animal the colour of the stone beside it',()=>{
    const stones=rocks();garden('kelp',stones);for(const rock of stones){const c=rock.userData.clTone;assert.ok([c.r,c.g,c.b].every(v=>v>0.05&&v<0.95));}
    assert.match(source,/found\.substrate==='rock'\)\{var stone=stoneColor\(pos\)/);
  });
  it('keeps a chosen pattern visible on plain ground',()=>{
    const bold=D.skinTone('sand','disruptive'),plain=D.skinTone('sand','uniform'),kelp=D.skinTone('kelp','disruptive');
    assert.ok(bold.light-bold.dark>0.8);assert.ok(plain.light-plain.dark<0.25);assert.ok(kelp.light>=bold.light&&kelp.dark<=bold.dark);
  });
  it('makes night sparks without a hidden canvas',()=>{const sparks=L.createCLHuntSparks(T,12);assert.equal(sparks.points.material.map.image.width,32);assert.equal(sparks.points.material.map.isDataTexture,true);});
});

describe('Clear or red',()=>{
  const S=L.CephalopodDeepSkin;
  it('lets each skin win in one kind of light, so no single skin is best',()=>{
    assert.equal(S.best('soft'),'clear');assert.equal(S.best('blue'),'red');assert.equal(S.test('soft','red').level,'easy');assert.equal(S.test('blue','red').level,'hidden');assert.equal(S.plan,'switch');
  });
  it('keeps the measured result: clear skin returns twice the beam that red skin does',()=>assert.equal(S.test('blue','clear').spot/S.test('blue','red').spot,2));
  it('gives red skin away only to a hunter with a red beam',()=>{assert.equal(S.test('red','red').level,'easy');assert.ok(S.test('red','red').spot>S.test('red','clear').spot);});
  it('asks for a plan only after both skins were tried in both lights',()=>{
    const all=[['soft','clear'],['soft','red'],['blue','clear'],['blue','red']].map(([light,skin])=>({light,skin}));
    for(let i=0;i<4;i++)assert.equal(S.goals(all.filter((_,n)=>n!==i)).ready,false);assert.equal(S.goals(all).ready,true);assert.equal(S.goals(undefined).ready,false);
  });
});

describe('The deep sea',()=>{
  const words=L.clWildText(say),ground=x=>x<24?-1:Math.max(-55,-1-(x-24)*2.4),you=(o={})=>({x:42,y:-12,z:0,speed:0,facing:0,night:0,still:false,lamp:1,scale:600,...o});
  const life=(o={})=>L.createCLHuntDeepLife(T,{seed:7,low:false,terrainHeight:ground,...o});
  const run=(deep,at,seconds)=>{for(let t=0;t<seconds;t+=1/30)deep.update(1/30,t,at);};
  it('builds nothing until somebody swims past the edge',()=>{
    const deep=life();run(deep,you({x:0,y:0}),1);assert.equal(deep.cast.length,0);assert.equal(deep.group.visible,false);assert.deepEqual(deep.nearest(new T.Vector3()),{});
    run(deep,you(),2);assert.ok(deep.cast.length>=8);assert.equal(deep.group.visible,true);
  });
  it('shows each animal only near its own depth, and off the canyon wall',()=>{
    for(const [y,here,away] of [[-6,'lanternfish','snailfish'],[-13,'anglerfish','snailfish'],[-42,'snailfish','anglerfish']]){
      const deep=life();run(deep,you({y}),6);const found=deep.nearest(new T.Vector3(42,y,0));assert.ok(found[here],here+' at '+y);assert.ok(!found[away],away+' at '+y);
      for(const a of deep.cast)if(a.here){assert.ok(a.p.y>=a.spec.lo-0.01-(a.kind==='lanternfish'?0:0)&&a.p.y<=a.spec.hi+5.1,a.kind+' depth '+a.p.y);assert.ok(ground(a.p.x)<a.p.y,a.kind+' is inside the wall');assert.ok(a.p.distanceTo(new T.Vector3(42,y,0))<20,a.kind+' is lost');}
    }
  });
  it('brings lanternfish up at night',()=>{
    const height=night=>{const deep=life();run(deep,you({y:-3.2,night}),8);const a=deep.cast.find(c=>c.kind==='lanternfish');return a.p.y;};
    assert.ok(height(1)>height(0));
  });
  it('follows a diver all the way down to the trench',()=>{
    const deep=life(),at=you();let t=0;for(;at.y>-43;at.y-=0.09){deep.update(1/30,t,at);t+=1/30;}run(deep,at,3);
    const fish=deep.nearest(new T.Vector3(at.x,at.y,at.z)).snailfish;assert.ok(fish&&fish.distance<13);
  });
  it('keeps life in view for a diver who travels and for one who stops to look',()=>{
    let seen=0,looks=0,still=0,stops=0;
    for(const seed of [3,7,11,19,42]){
      const deep=life({seed}),at=you({z:-20,speed:2.2});let t=0;
      const ahead=()=>deep.cast.some(a=>{const dx=a.p.x-at.x,dz=a.p.z-at.z,d=Math.hypot(dx,dz);return a.here&&a.u.clFade.value>0.4&&d<14&&dz>0&&Math.abs(Math.atan2(dx,dz))<0.75;});
      for(let i=0;i<1200;i++){at.z+=2.2/30;deep.update(1/30,t,at);t+=1/30;if(i>120&&i%15===0){looks++;if(ahead())seen++;}for(const a of deep.cast)if(a.here)assert.ok(ground(a.p.x)<a.p.y,a.kind+' is inside the wall');}
      at.speed=0;for(let i=0;i<1200;i++){deep.update(1/30,t,at);t+=1/30;if(i>150&&i%15===0){stops++;if(ahead())still++;}}
    }
    assert.ok(seen/looks>0.6,'travelling '+seen/looks);assert.ok(still/stops>0.7,'still '+still/stops);
  });
  it('rings the light alarm when a diver rushes past, and stays calm for a still one',()=>{
    const alarm=speed=>{const deep=life();run(deep,you(),3);const a=deep.cast.find(c=>c.kind==='atolla');deep.update(1/30,3,you({x:a.p.x+1.7,y:a.p.y,z:a.p.z,speed}));return a.alarm;};
    assert.ok(alarm(4)>4);assert.equal(alarm(0),0);
  });
  it('holds the racing lights still for reduced motion',()=>{
    const deep=life();run(deep,you({still:true}),3);for(const a of deep.cast)assert.equal(a.u.clGlow.value.w,0,a.kind);
  });
  it('finds every shader anchor and gives every animal a depth range',()=>{
    const shader={uniforms:{},vertexShader:T.ShaderLib.standard.vertexShader,fragmentShader:T.ShaderLib.standard.fragmentShader},u={clBeat:{},clFade:{}};L.shadeCLHuntDeepCreature(shader,u);
    assert.match(shader.vertexShader,/clMarkAt=clMark/);assert.match(shader.fragmentShader,/clWaveGlow/);assert.match(shader.fragmentShader,/clMarkAt\.z<0\.99/);assert.equal(shader.uniforms.clBeat,u.clBeat);
    for(const kind of Object.keys(L.CL_DEEP_LIFE)){assert.match(words[kind].range,/m/);assert.ok(L.CL_DEEP_LIFE[kind].lo<L.CL_DEEP_LIFE[kind].hi);}
  });
  it('keeps the dumbo octopus umbrella on its arms in every pose',()=>{
    const arms=Array.from({length:8},()=>({points:Array.from({length:21},()=>new T.Vector3())})),pose=wide=>arms.forEach((arm,a)=>arm.points.forEach((p,j)=>{const t=j/20,q=a/8*Math.PI*2;p.set(Math.cos(q)*(0.1+wide*t),Math.sin(q)*(0.1+wide*t),0.4+t);}));
    pose(0.2);const root=new T.Group(),web=L.createCLHuntCirrateWeb(T,{root,arms,mantleMat:new T.MeshStandardMaterial({color:0xddaacc})}),g=web.mesh.geometry,p=g.attributes.position,n=g.attributes.normal,at=new T.Vector3();assert.equal(web.mesh.parent,root);
    for(const wide of [0.2,0.5,0]){
      pose(wide);web.update();
      for(let a=0;a<8;a++)for(let r=0;r<=12;r++){at.fromBufferAttribute(p,a*6*13+r);const gap=Math.min(...arms[a].points.slice(1).map((q,j)=>new T.Line3(arms[a].points[j],q).closestPointToPoint(at,true,new T.Vector3()).distanceTo(at)));assert.ok(gap<1e-6,'arm '+a+' row '+r+' gap '+gap);}
      assert.ok(finite(Array.from(p.array)));for(let i=0;i<n.count;i++)assert.ok(Math.abs(at.fromBufferAttribute(n,i).length()-1)<1e-3);
    }
  });
  const extras=()=>{
    const scene=new T.Scene(),stage=document.createElement('div'),hud=document.createElement('div'),missionHud=document.createElement('div'),lightButton=document.createElement('button'),octopus=new T.Group(),camera=new T.PerspectiveCamera();
    stage.append(hud,missionHud,lightButton);octopus.position.set(42,-12,0);camera.position.set(42,-10,-5);camera.lookAt(octopus.position);camera.updateMatrixWorld();
    const sun=new T.DirectionalLight(0x88aacc,0.4),ambient=new T.AmbientLight(0x224466,0.3),fill=new T.HemisphereLight(0x336688,0x112233,0.2);sun.position.set(5,30,9);scene.add(sun,sun.target,ambient,fill);
    const kit=L.createCLHuntDiveExtras({T,t:say,scene,stage,hud,missionHud,camera,species:{id:'dumboOcto',camoQualityMul:0},site:D.siteFor('reef'),deep:true,low:true,shadows:false,reducedMotion:false,terrainHeight:ground,blocked:()=>false,rocks:[],seed:3,octopus,startedAt:1,known:{},lights:{sun,ambient,fill},lightButton,announce(){},record(){},focus(){},live:()=>true,others:()=>[],saveSeen(){},saveRun(){},finishBench(){}});
    const state=()=>JSON.stringify([sun,ambient,fill].map(l=>[l.color.toArray(),l.intensity]).concat([sun.position.toArray(),sun.target.position.toArray()]));
    return {kit,sun,ambient,octopus,state,stage};
  };
  it('borrows the sun as a lamp for one frame and puts it back exactly',()=>{
    const {kit,sun,state,octopus}=extras(),before=state();
    kit.afterLight(2000);assert.ok(sun.intensity>0.9);assert.ok(sun.color.r>0.95&&sun.color.r>=sun.color.b);assert.ok(sun.target.position.distanceTo(octopus.position)<4);kit.beforeLight();assert.equal(state(),before);
    kit.afterLight(20);assert.equal(state(),before,'no lamp in sunlit water');kit.beforeLight();assert.equal(state(),before);
  });
  it('leaves only living light when the lamp is off',()=>{
    const {kit,sun,ambient,state}=extras(),before=state(),lit=kit.ownLight();kit.toggleLight();kit.afterLight(2000);
    assert.ok(sun.intensity<0.15&&ambient.intensity<0.1);assert.ok(ambient.color.r<1e-3);assert.ok(kit.ownLight()<lit);kit.beforeLight();assert.equal(state(),before);kit.toggleLight();
  });
});

describe('Six questions on the start page',()=>{
  const Q=L.CephalopodTrail,done=(id,d)=>Q.done(id,d);
  it('counts nothing as answered without evidence, even with damaged saves',()=>{
    for(const item of Q.ITEMS)for(const d of [undefined,null,{},{checkerLab:null,deepSkinLab:[],jetGlides:null,wildSeen:null,benchRuns:'x'},{benchRuns:[null,{id:'light'}],checkerLab:{trials:{}}}])assert.equal(done(item.id,d),false,item.id);
  });
  it('accepts evidence the student collected',()=>{
    assert.equal(done('pattern',{checkerLab:{trials:['uniform','mottle','disruptive'].map(shown=>({shown,size:6,contrast:100,palette:'grey'}))}}),true);
    assert.equal(done('deepskin',{deepSkinLab:{plan:'switch'}}),true);assert.equal(done('deepskin',{deepSkinLab:{plan:'red'}}),false);
    assert.equal(done('squeeze',{jetGlides:{cuttle:[1,2,3]}}),true);assert.equal(done('squeeze',{jetGlides:{cuttle:[1,2]}}),false);
    assert.equal(done('deep',{wildSeen:{atolla:{},gulperEel:{},turtle:{}}}),false);assert.equal(done('deep',{wildSeen:{atolla:{},gulperEel:{},snailfish:{}}}),true);
    const trials=['still','creep','crawl','jet'].flatMap(c=>[1,2].map(()=>({c,v:{still:98,creep:55,crawl:5,jet:0}[c]}))),claim=B.claimIds('moveHide').find(c=>B.judge('moveHide',c,trials)===true);assert.ok(claim);
    assert.equal(done('hide',{benchRuns:[{id:'moveHide',claim,trials}]}),true);assert.equal(done('hide',{benchRuns:[{id:'moveHide',claim:'nope',trials}]}),false);
  });
  it('lists the same deep animals as the field guide and points at real places',()=>{
    assert.deepEqual([...Q.DEEP].sort(),L.CL_WILDLIFE.deep.map(e=>e[0]).sort());assert.deepEqual(Q.DEEP.filter(k=>k!=='pearlOctopus'&&k!=='tubeWorm').sort(),Object.keys(L.CL_DEEP_LIFE).sort());
    for(const item of Q.ITEMS){const mark=item.find.replace(/[[\]#]/g,'');assert.ok(source.split(mark).length>2,item.id+' target '+mark);if(item.set&&item.set.benchPick)assert.ok(B.get(item.set.benchPick));}
  });
  it('asks one quiz question about each experiment and links back to it',()=>{
    const open='var QUIZ_QUESTIONS = ',a=source.indexOf(open),b=source.indexOf('\n      ];',a),bank=new Function('__alloT','return '+source.slice(a+open.length,b)+'\n]')((key,english)=>english),fresh=bank.filter(q=>q.trail);
    assert.deepEqual(fresh.map(q=>q.trail),L.CephalopodTrail.ITEMS.map(i=>i.id));assert.equal(new Set(bank.map(q=>q.id)).size,bank.length);
    for(const q of fresh){assert.equal(q.options.length,4);assert.equal(q.options.filter(o=>o.correct).length,1,q.id);assert.equal(new Set(q.options.map(o=>o.text)).size,4);for(const o of q.options){assert.ok(o.explanation.length>30,q.id);assert.equal(/^Correct\./.test(o.explanation),o.correct,q.id);}assert.ok(source.includes('      '+q.id+': Object.freeze({ tag:'),'study coach knows '+q.id);}
    const calls=[];assert.equal(L.CephalopodTrail.visit('light',s=>calls.push(s),s=>calls.push(s)),true);assert.deepEqual(calls,[{benchPick:'light'},'hunt']);assert.equal(L.CephalopodTrail.visit('nope',()=>assert.fail(),()=>assert.fail()),false);
  });
  it('gives teachers four complete lessons and a source for every new experiment',()=>{
    const slice=(open,close)=>{const a=source.indexOf(open),b=source.indexOf(close,a);assert.ok(a>=0&&b>a,open);return new Function('__alloT','return '+source.slice(a+open.length,b)+close.trim().replace(/;$/,''))((key,english)=>{assert.match(key,/^stem\.cephalopodlab\./);return english;});};
    const plans=slice('      var LESSON_PLANS = ','\n      };'),fields=Object.keys(plans.ngss_camouflage_adaptations);
    assert.equal(Object.keys(plans).length,16);
    for(const id of ['dive_light_color','dive_fair_test','octopus_garden_data','octopus_push_sum']){const plan=plans[id];assert.equal(plan.id,id);for(const field of fields){const value=plan[field];assert.ok(value&&(typeof value!=='string'||value.length>8)&&(!Array.isArray(value)||value.length>=2),id+' '+field);}}
    const refs=slice('BIBLIOGRAPHY = ','\n      ];'),keys=refs.map(r=>r.key);
    assert.equal(new Set(keys).size,keys.length,'no source listed twice');
    for(const key of ['allen2010night','barbosa2007','hanlon1999','barry2023','cuthill2005','shea2018','bedore2015','klug2016','kroger2011','langridge2007','langridge2009','tanner2017','ghoshal2013','denton1961light','ward1984','sherrard2000','levy2015','levy2017','huffard2006','sumbre2001'])assert.ok(keys.includes(key),key);
    assert.ok(refs.some(r=>/Zylinski/.test(r.authors)&&r.year===2011));
    for(const r of refs)assert.ok(r.authors&&r.title&&r.year>1700&&r.year<2027,r.key);
  });
  it('paints one water color whether or not the high quality glow is on',()=>{
    const draw=/var _ac=renderer\._alloComposer; (if\(_ac\)\{.*?\} else \{ renderer\.render\(scene, camera\); \})/.exec(source)[1],run=new Function('_ac','renderer','scene','camera','backdropMat',draw);
    for(const fail of [false,true]){const color=new T.Color(0.01,0.2,0.3),before=color.clone(),topColor={value:new T.Color(0.1,0.4,0.5)},bottomColor={value:color.clone()},water={uniforms:{topColor,bottomColor}};let seen=null,plain=0;const glow={render(){seen=color.clone();assert.ok(bottomColor.value.equals(color),'water meets the fog');assert.ok(topColor.value.g<0.2);if(fail)throw Error('lost');}},renderer={_alloComposer:glow,setRenderTarget(){},render(){plain++;assert.ok(color.equals(before));}};run(glow,renderer,{fog:{color}},{},water);assert.ok(bottomColor.value.equals(before)&&Math.abs(topColor.value.g-0.4)<1e-9);assert.ok(seen.g<before.g*0.4,'fog is linear inside the glow buffer');assert.ok(color.equals(before),'and restored after it');assert.equal(plain,fail?1:0);assert.equal(renderer._alloComposer,fail?null:glow);}
  });
});
