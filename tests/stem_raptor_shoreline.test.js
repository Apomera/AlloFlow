import {describe,expect,it} from 'vitest';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import { indexOfOrThrow } from './helpers/anchored_slice.js';
const THREE=createRequire(import.meta.url)('../vendor/three-r128/three.min.js');
const source=readFileSync('stem_lab/stem_tool_raptorhunt.js','utf8');
function extract(name,end,scope={}){const a=indexOfOrThrow(source, 'function '+name+'('),b=indexOfOrThrow(source, end, { from: a });return Function(...Object.keys(scope),'return ('+source.slice(a,b).trim()+')')(...Object.values(scope));}
const build=extract('createShoreReedGeometry','        function planShoreReeds',{THREE});
const plan=extract('planShoreReeds','        var shoreReedMesh');
function seeded(){let seed=73917;return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};}

function surfaceModel(quality,segments,biome='lake'){
  function region(start,end){
    const i=indexOfOrThrow(source, start),j=indexOfOrThrow(source, end, { from: i });
    if(i<0||j<=i)throw Error(start);
    return source.slice(i,j);
  }
  return Function('THREE','species','graphicsQuality','qualityProfile',[
    region('var terrainSize = 800;', 'terrainGeo.computeVertexNormals();'),
    region('function terrainHeightAt(', 'function distantRangeHeight('),
    region('var FISH_WATER_Y=', 'var lake = null;'),
    region('function steerFromShore(', '// flockOf:'),
    region('function chaseSightFloor(', 'function updateFlightCamera('),
    'terrainGeo.dispose();return {insideLake,terrainHeightAt,flightSurfaceAt,steerFromShore,chaseSightFloor,lakeCameraPitch,clearChaseAim,terrainCellSize};'
  ].join('\n'))(THREE,{biome},quality,{waterSegments:segments});
}

describe('Raptor low chase camera',()=>{
  it('keeps the chase reticle above the visible bird without pulling on the close carry camera',()=>{
    const {clearChaseAim}=surfaceModel('low',32);
    const bird=new THREE.Vector3(0,0,0),eye=new THREE.Vector3(0,2,7);
    for(const fov of [32,70,86])for(const height of [360,460,840]){
      const y=clearChaseAim(eye,bird,0,-1,-3.5,fov,height,2);
      const camera=new THREE.PerspectiveCamera(fov,1.5,.05,900);
      camera.position.copy(eye);camera.lookAt(0,y,-3.5);camera.updateMatrixWorld();
      const ndc=bird.clone().project(camera);
      expect(-ndc.y*height/2).toBeGreaterThanOrEqual(Math.min(44,height*.12));
      expect(ndc.y).toBeGreaterThan(-.48);
      expect(clearChaseAim(eye,bird,0,2,-3.5,fov,height,2)).toBe(2);
      expect(clearChaseAim(eye,bird,0,-1,-3.5,fov,height,.1)).toBe(-1);
      expect(clearChaseAim(eye,bird,0,-10,-3.5,fov,height,2)).toBe(-7.5);
    }
  });

  it('settles from dive to float at the same rate under steady and uneven frame timing',()=>{
    const {lakeCameraPitch}=surfaceModel('low',32,'lake');
    const results=[[.04],[1/60],[.011,.039,.02]].map(steps=>{
      const s={pitch:null,speed:0};
      expect(lakeCameraPitch(s,-.85,0,0)).toBe(-.85);
      let pitch=-.85,time=0,i=0;
      while(time<.6-1e-9){
        const dt=Math.min(.6-time,steps[i++%steps.length]),next=lakeCameraPitch(s,0,1,dt);
        expect(next).toBeGreaterThanOrEqual(pitch);expect(next).toBeLessThanOrEqual(0);
        expect(next-pitch).toBeLessThan(2.3*dt);
        time+=dt;pitch=next;
      }
      expect(lakeCameraPitch(s,0,1,0)).toBeCloseTo(pitch,12);
      expect(lakeCameraPitch(s,.5,0,.016)).toBe(.5);expect(s.speed).toBe(0);
      return pitch;
    });
    expect(results[0]).toBeGreaterThan(-.07);
    expect(results[1]).toBeCloseTo(results[0],12);expect(results[2]).toBeCloseTo(results[0],12);
  });
  it.each([['low',32],['balanced',48],['high',64]])('keeps the whole sightline clear across terrain on %s',(quality,segments)=>{
    let oldObstructions=0,minimum=Infinity;
    for(const biome of ['cliff','mountain','lake']){
      const {flightSurfaceAt:surface,chaseSightFloor,terrainCellSize}=surfaceModel(quality,segments,biome);
      for(let i=0;i<4200;i++){
        const x=biome==='cliff'?-63+Math.sin(i*.637)*27:Math.sin(i*.313)*132,z=Math.cos(i*.476)*160;
        const distance=5.8+(Math.sin(i*.111)+1)*1.8,dx=distance*Math.sin(i*1.844),dz=distance*Math.cos(i*1.844);
        const base=surface(x,z),subject={x,y:base+(i%2?.45:1.5),z};
        const eye={x:x+dx,z:z+dz,y:Math.max(surface(x+dx,z+dz)+.46,base+3.9)};
        const height=Math.max(eye.y,chaseSightFloor(subject,eye,surface,terrainCellSize,400));
        let previous=Infinity;
        for(let j=0;j<=24;j++){
          const t=j/24,bed=surface(x+dx*t,z+dz*t);
          previous=Math.min(previous,subject.y+(eye.y-subject.y)*t-bed);
          minimum=Math.min(minimum,subject.y+(height-subject.y)*t-bed);
        }
        if(previous<0)oldObstructions++;
      }
    }
    expect(oldObstructions).toBeGreaterThan(0);
    expect(minimum).toBeGreaterThan(.35);
  });
});

describe('Raptor lake surface and wildlife',()=>{
  it.each([['low',32],['balanced',48],['high',64]])('measures the actual polygon and clears the sampled banks on %s',(quality,n)=>{
    const {insideLake,flightSurfaceAt,terrainHeightAt,steerFromShore}=surfaceModel(quality,n);
    const edge=118*Math.cos(Math.PI/n);
    for(let side=0;side<n;side++){
      const a=2*Math.PI*(side+.5)/n,dx=Math.cos(a),dz=Math.sin(a);
      expect(insideLake(dx*(edge-.01),dz*(edge-.01))).toBe(true);
      expect(insideLake(dx*(edge+.01),dz*(edge+.01))).toBe(false);
    }
    expect(flightSurfaceAt(0,0)).toBe(-1.5);
    expect(terrainHeightAt(0,0)).toBeLessThan(-30);
    expect(flightSurfaceAt(0,100,3)).toBe(3);
    expect(flightSurfaceAt(145,0,-8)).toBe(-8);
    let shallowest=Infinity,deepest=-Infinity,shortest=Infinity,longest=0,speedError=0;
    for(let i=0;i<64;i++){
      const angle=i*Math.PI/32,dx=Math.cos(angle),dz=Math.sin(angle);
      let r=75;
      while(r<119&&terrainHeightAt(dx*r,dz*r)<-1.5)r+=.25;
      shortest=Math.min(shortest,r);longest=Math.max(longest,r);
      const p={x:dx*76,y:-2.3,z:dz*76};
      const fish={surfaceMode:'subsurface',mesh:{position:p},calm:{heading:angle}};
      for(let step=0;step<220;step++){
        // A fleeing fish continually tries to swim straight towards land.
        fish.vx=dx*4.5;fish.vz=dz*4.5;
        steerFromShore(fish,.05);
        speedError=Math.max(speedError,Math.abs(Math.hypot(fish.vx,fish.vz)-4.5));
        p.x+=fish.vx*.05;p.z+=fish.vz*.05;
        const depth=flightSurfaceAt(p.x,p.z)-terrainHeightAt(p.x,p.z);
        shallowest=Math.min(shallowest,depth);deepest=Math.max(deepest,depth);
      }
    }
    expect(longest).toBeLessThan(118);
    expect(longest-shortest).toBeGreaterThan(12);
    expect(speedError).toBeLessThan(.00001);
    expect(shallowest).toBeGreaterThan(1.3);
    expect(deepest).toBeGreaterThan(8);
  });
});

describe('Raptor shoreline planting',()=>{
  it('builds finite, rooted reed surfaces with valid triangles and quality-scaled detail',()=>{
    for(const count of [4,6]){const geometry=build(count),p=geometry.attributes.position,n=geometry.attributes.normal,ids=geometry.index.array;
      expect(p.count).toBe(count*32+Math.ceil(count/3)*16);
      for(let i=0;i<p.count;i++){expect(p.getY(i)).toBeGreaterThanOrEqual(0);expect(p.getY(i)).toBeLessThan(1.9);expect([p.getX(i),p.getZ(i),n.getX(i),n.getY(i),n.getZ(i)].every(Number.isFinite)).toBe(true);}
      const a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3();for(let i=0;i<ids.length;i+=3){a.fromBufferAttribute(p,ids[i]);b.fromBufferAttribute(p,ids[i+1]);c.fromBufferAttribute(p,ids[i+2]);expect(b.sub(a).cross(c.sub(a)).length()).toBeGreaterThan(1e-7);}
    }
  });
  it('anchors patches to sampled banks rather than a fixed circular radius',()=>{
    const ground=(x,z)=>(Math.hypot(x,z)-105)*0.25+Math.sin(Math.atan2(z,x)*3)*0.4;
    const plants=plan(160,ground,seeded());expect(plants.length).toBe(160);
    for(const p of plants){expect(p.y).toBe(ground(p.x,p.z));expect(p.y).toBeGreaterThanOrEqual(-1.8);expect(p.y).toBeLessThanOrEqual(0.2);expect(Math.hypot(p.x,p.z)).toBeLessThanOrEqual(119);expect(Math.hypot(p.slopeX,p.slopeZ)).toBeLessThanOrEqual(0.7);}
    const radii=plants.map(p=>Math.hypot(p.x,p.z));expect(Math.max(...radii)-Math.min(...radii)).toBeGreaterThan(3);
    expect(plan(160,ground,seeded())).toEqual(plants);
  });
  it('leaves deep water, dry plateaus, and steep banks unplanted',()=>{
    expect(plan(72,()=>-5,seeded())).toEqual([]);expect(plan(72,()=>4,seeded())).toEqual([]);
    expect(plan(72,(x,z)=>(Math.hypot(x,z)-105)*1.2,seeded())).toEqual([]);
  });
});
