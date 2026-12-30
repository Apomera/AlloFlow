import {describe,it} from 'vitest';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url),T=require('../vendor/three-r128/three.min.js');
const source=readFileSync(process.env.CEPHALOPOD_MODEL_SOURCE||'stem_lab/stem_tool_cephalopodlab.js','utf8').replace(/\r\n/g,'\n');
const start=source.indexOf('  var CephalopodDive = (function () {'),end=source.indexOf("  if (typeof window !== 'undefined' && window.StemLab",start);assert.ok(start>=0&&end>start);
const L=new Function('T',source.slice(start,end)+';return {CephalopodFloat,CephalopodFloatLab,CephalopodTrail,clCuttleSide};')(T),F=L.CephalopodFloat;
const el=(type,props,...kids)=>({type,props:props||{},kids:kids.flat(9).filter(k=>k!==null&&k!==undefined&&k!==false)});
const walk=(n,f)=>{if(!n||typeof n!=='object')return;f(n);n.kids.forEach(k=>walk(k,f));};
const text=n=>typeof n==='object'?n.kids.map(text).join(' '):String(n);
const React={createElement:el,useState:v=>[v,()=>{}],useEffect(){},useRef:v=>({current:v})};
const page=(saved,onSave=()=>{})=>L.CephalopodFloatLab({React,saved,onSave,cardStyle:{}});
const find=(n,test)=>{const out=[];walk(n,k=>{if(test(k))out.push(k);});return out;};
const press=(saved,label)=>{const got=[],b=find(page(saved,s=>got.push(s)),k=>k.type==='button'&&text(k).includes(label));assert.ok(b.length,label);b[0].props.onClick();return got[0];};
const full={guess:'gas',liquid:20,read:[10,20,25,30],test:'dark',deep:600,trade:'lift'};

describe('Floating with a cuttlebone',()=>{
  it('uses the measured bone: density 0.5 at 10% liquid, 0.7 at 30%, hovering at 0.6',()=>{
    assert.ok(Math.abs(F.bone(10)-0.5)<1e-9);assert.ok(Math.abs(F.bone(30)-0.7)<1e-9);assert.ok(Math.abs(F.push(20))<1e-6);
    for(let l=11;l<=30;l++)assert.ok(F.push(l)<F.push(l-1),'more liquid always means less lift');
  });
  it('agrees with the separate light experiment: the animal’s density changes by about 2% at most',()=>{
    const change=(F.density(30)-F.density(10))/F.density(20)*100;assert.ok(change>1.5&&change<=2,String(change));
  });
  it('rises, sinks or hovers in the right direction',()=>{
    assert.equal(F.way(10),'rise');assert.equal(F.way(30),'sink');assert.deepEqual([18,19,20,21,22].map(F.way),['rise','hover','hover','hover','sink']);
  });
  it('gives each shell the depth range measured in the pressure tests',()=>{
    assert.deepEqual(F.SHELLS,[{id:'hatch',low:50,high:100},{id:'adult',low:150,high:200},{id:'pink',low:550,high:600}]);
    assert.deepEqual([0,50,99,100].map(m=>F.shell('hatch',m)),['whole','edge','edge','crushed']);assert.equal(F.shell('adult',149),'whole');assert.equal(F.shell('pink',600),'crushed');assert.equal(F.shell('constructor',700),'whole');
    assert.deepEqual([0,100,200,590,600,700].map(F.broken),[0,1,2,2,3,3]);assert.equal(F.pressure(0),1);assert.equal(F.pressure(200),21);
  });
  it('is answered only with all three kinds of reading, the fair test, every shell and the trade-off',()=>{
    assert.equal(F.done(full),true);for(const change of [{guess:''},{read:[10,20,30]},{read:[10,11,12,20]},{read:[10,12,28,30]},{test:'watch'},{deep:200},{trade:'none'}])assert.equal(F.done({...full,...change}),false,JSON.stringify(change));
    assert.equal(L.CephalopodTrail.done('float',{floatLab:full}),true);assert.equal(L.CephalopodTrail.done('float',{}),false);
  });
  it('opens one step at a time and gives no answer away early',()=>{
    const has=(saved,words)=>text(page(saved)).includes(words);
    assert.ok(!has({},'Record this reading'));assert.ok(has({guess:'gas'},'Still needed'));assert.ok(!has({guess:'gas',read:[10,20]},'draws salt out'));
    assert.ok(has({...full,test:'',deep:0,trade:''},'draws salt out'));assert.ok(!has({...full,test:'watch',deep:0,trade:''},'Lower three cuttlebones'));assert.ok(has({...full,deep:0,trade:''},'Lower three cuttlebones'));
    assert.ok(!has({...full,deep:0,trade:''},'150–200 m'));assert.ok(has({...full,deep:200,trade:''},'150–200 m'));assert.ok(!has({...full,deep:200,trade:''},'550–600 m'));assert.ok(!has({...full,deep:200,trade:''},'thicker walls'));assert.ok(has({...full,trade:''},'thicker walls'));
  });
  it('stores readings once and records each shell as it breaks',()=>{
    assert.deepEqual(press({guess:'out',liquid:12},'Record this reading').read,[12]);assert.equal(press({...full,test:''},'in the dark for two days').test,'dark');
    const got=[],n=page({...full,deep:0,trade:''},s=>got.push(s)),depth=find(n,k=>k.props.id==='cl-float-depth')[0];depth.props.onChange({target:{value:'90'}});assert.equal(got.length,0,'nothing broke yet');depth.props.onChange({target:{value:'210'}});assert.equal(got[0].deep,210);
  });
  it('survives damaged saves',()=>{
    for(const bad of [null,undefined,7,'x',[],{guess:'constructor',read:'y'},{guess:'out',liquid:'9',read:[NaN,-4,300,null,15,15]},{guess:'gas',read:Array.from({length:40},(_,i)=>i)},{...full,deep:1e9},{...full,deep:'600'}]){const c=F.clean(bad);assert.equal(F.done(bad),false);assert.ok(c.read.length<=F.MOST);assert.equal(new Set(c.read).size,c.read.length);assert.ok(!/NaN|undefined/.test(JSON.stringify(page(bad))),JSON.stringify(bad));}
  });
  it('draws the liquid in the bone to the amount on the slider',()=>{
    const amount=l=>{let gas=0,wet=0;for(const k of L.clCuttleSide(el,{liquid:l}).kids){const id=String(k.props.key),n=(k.props.d||'').match(/-?[\d.]+(?:e-?\d+)?/g);if(!/^[gq]\d+$/.test(id))continue;const [x1,a,x2,b,,c,,d]=n.map(Number),size=(x2-x1)*((d-a)+(c-b))/2;if(id[0]==='g')gas+=size;else wet+=size;}return wet/gas*100;};
    for(const l of [10,20,30])assert.ok(Math.abs(amount(l)-l)<4,l+' drawn as '+amount(l).toFixed(1));
    const drawn=L.clCuttleSide(el,{liquid:20}).kids,keys=drawn.map(k=>k.props.key);assert.equal(new Set(keys).size,keys.length);assert.ok(!/NaN|undefined/.test(JSON.stringify(drawn)));
  });
  it('no longer says that the nautilus pumps gas, floats on ammonium or works like a submarine',()=>{
    for(const wrong of ['pumping gas in/out','Nautilus uses ammonium chloride','the same principle as a submarine','controls buoyancy at any depth'])assert.ok(!source.includes(wrong),wrong);
    assert.match(source,/key: 'denton1961'[^\n]*J\. Mar\. Biol\. Assoc\. U\.K\.[^\n]*319-342/);for(const key of ['ward1984','sherrard2000'])assert.equal(source.split("key: '"+key+"'").length,2,key);
  });
  it('keeps the animal in the clear water between the panels and the buttons on a phone',()=>{
    const cutOut=(a,b)=>{const i=source.indexOf(a),j=source.indexOf(b,i);assert.ok(i>=0&&j>i,a);return source.slice(i,j);};
    const slideFor=new Function(cutOut('function clClearWaterSlide(','function createCLHuntDiveExtras(')+';return clClearWaterSlide;')();
    assert.ok(Math.abs(slideFor(300,445,641)-(372.5/641-.525))<1e-9);assert.ok(slideFor(0,200,641)<0,'panels off, buttons on: the view slides up');assert.equal(slideFor(600,640,641),.2,'never more than a fifth of the picture');
    for(const bad of [[300,320,641],[400,300,641],[0,0,0],[NaN,445,641]])assert.equal(slideFor(...bad),null,'no clear water: '+bad);
    const run=new Function('o','stage','touch','still','clClearWaterSlide',cutOut('  var slide=0,slideTo=0','  function afterLight(')+'var clock=0;return function(dt){clock+=dt;aimAtClearWater();return slide;};');
    const on=new Set(['cl-hunt-small']),box=(top,bottom)=>({getBoundingClientRect:()=>({top,bottom,height:bottom-top})}),panels={end:300};
    const stage={...box(50,691),classList:{contains:c=>on.has(c)},querySelector:()=>box(495,691)},camera=new T.PerspectiveCamera(70,319/641,.1,100);
    const o={camera,hud:box(58,190),missionHud:{getBoundingClientRect:()=>({top:200,bottom:50+panels.end,height:100})}},middle=()=>(1-new T.Vector3(0,0,-5).project(camera).y)/2*641;
    const fov=camera.projectionMatrix.elements[0];assert.ok(Math.abs(middle()-320.5)<1e-3);const frame=run(o,stage,()=>true,false,slideFor);
    frame(0);assert.ok(Math.abs(middle()-(320.5+641*slideFor(300,445,641)))<1e-3,'the first frame is already in place');assert.equal(camera.projectionMatrix.elements[0],fov,'nothing is stretched');
    panels.end=230;const before=middle();frame(.2);const soon=middle();assert.ok(soon<before&&soon>320.5+641*slideFor(230,445,641)+1,'the view glides when a panel closes');for(let i=0;i<40;i++)frame(.1);assert.ok(Math.abs(middle()-(320.5+641*slideFor(230,445,641)))<.5);
    on.add('cl-inspecting');frame(0);assert.ok(Math.abs(middle()-320.5)<1e-3,'the close-up view stays centered');on.delete('cl-inspecting');frame(0);assert.ok(Math.abs(middle()-(320.5+641*slideFor(230,445,641)))<1e-3);
    on.delete('cl-hunt-small');frame(.1);assert.ok(Math.abs(middle()-320.5)<1e-3,'wide screens keep the usual view');
    on.add('cl-hunt-small');panels.end=300;const calm=run(o,stage,()=>true,true,slideFor);calm(0);panels.end=230;calm(.2);assert.ok(Math.abs(middle()-(320.5+641*slideFor(230,445,641)))<1e-3,'with reduced motion there is no glide');
  });
  it('turns shelled animals back at their limit in the 3D dive, without hurting them',()=>{
    const cutOut=(a,b)=>{const i=source.indexOf(a),j=source.indexOf(b,i);assert.ok(i>=0&&j>i,a);return source.slice(i,j);};
    const depth=new Function('__alloT',cutOut('var DEPTH_ZONES = {','function isDeepSpecies')+';return {realDepthFor,sceneYFor};')((k,f)=>f);
    for(const m of [0,30,200,800,1000,3200,6900])assert.ok(Math.abs(depth.realDepthFor(depth.sceneYFor(m))-m)<1e-6,String(m));
    const block=cutOut('            // A gas-filled shell sets a floor','            if (realM > crushM) {');
    const dive=(id,y,now,gameState={})=>{const said=[];Object.assign(gameState,{verticalY:y,runStats:{deepestY:y}});const octopus={position:{y:y+.05}};const realM=new Function('octopus','CephalopodFloat','species','gameState','sceneYFor','realM','now','__alloT','pushCaption','clAnnounce',block+';return realM;')(octopus,F,{id},gameState,depth.sceneYFor,depth.realDepthFor(y),now,(k,f)=>f,t=>said.push(t),()=>{});return {realM,said,gameState,octopus};};
    const first=dive('cuttlefish',-6,1000);assert.equal(first.realM,200);assert.ok(Math.abs(depth.realDepthFor(first.gameState.verticalY)-200)<1e-6);assert.match(first.said[0],/200 m.*cuttlebone/);assert.equal(first.gameState.runStats.deepestY,first.gameState.verticalY,'the record stops at the limit too');assert.ok(Math.abs(first.octopus.position.y-first.gameState.verticalY-.05)<1e-9,'the animal is drawn at the limit');assert.equal(dive('cuttlefish',-6,3000,first.gameState).said.length,0,'no repeated captions');
    const deep=dive('nautilus',-9,1000);assert.equal(deep.realM,800);assert.match(deep.said[0],/800 m/);assert.equal(deep.gameState.shellText,deep.said[0],'the reason is kept for the dive panel, captions on or off');
    for(const id of ['commonOcto','humboldtSquid','dumboOcto','constructor']){const free=dive(id,-9,1000);assert.equal(free.gameState.verticalY,-9,id);assert.equal(free.said.length,0);}
    assert.equal(F.limit('cuttlefish'),F.SHELLS[1].high);assert.ok(dive('cuttlefish',-1.5,1000).said.length===0);assert.ok(!source.includes('Mantle crushing under pressure'));assert.ok(!source.includes('near crush depth'));
  });
});
