import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const THREE = require('../vendor/three-r128/three.min.js');
const source = readFileSync('stem_lab/stem_tool_raptorhunt.js', 'utf8');
const start = source.indexOf('function sculptMountainGeometry(');
const end = source.indexOf('function detailSnowMaterial(', start);
function sculpt(quality) { return Function('THREE', 'graphicsQuality', 'return (' + source.slice(start, end).trim() + ')')(THREE, quality); }

describe('Raptor cinematic ridge geometry', () => {
  it('keeps snow exactly on its parent surface at every vertex', () => {
    const make = sculpt('balanced');
    const rock = make(new THREE.ConeGeometry(80, 100, 36, 16), 1.7);
    const cap = make(new THREE.ConeGeometry(80 * 0.4 * 1.02, 40, 36, 12), 1.7, 100);
    const a = rock.attributes.position, b = cap.attributes.position;
    expect(a.count).toBe(b.count);
    for (let i = 0; i < a.count; i++) {
      expect(Math.abs(a.getX(i) - b.getX(i))).toBeLessThan(0.00003);
      expect(Math.abs(a.getZ(i) - b.getZ(i))).toBeLessThan(0.00003);
      expect(Math.abs(a.getY(i) - (b.getY(i) + 30))).toBeLessThan(0.00003);
    }
    expect(Array.from(cap.attributes.rhSnow.array).some(v => v < 0)).toBe(true);
    expect(Array.from(cap.attributes.rhSnow.array).some(v => v > 0)).toBe(true);
    rock.dispose(); cap.dispose();
  });

  it('scales detail by quality while keeping finite normals and grounded skirts', () => {
    const counts = [];
    for (const quality of ['low', 'balanced', 'high']) {
      const geometry = sculpt(quality)(new THREE.ConeGeometry(80, 100, 20, 5), 3.2);
      counts.push(geometry.attributes.position.count);
      expect(Array.from(geometry.attributes.normal.array).every(Number.isFinite)).toBe(true);
      const p = geometry.attributes.position;
      for (let i = 0; i < p.count; i++) {
        if (Math.abs(p.getX(i)) > 79.9 || Math.abs(p.getZ(i)) > 79.9) expect(p.getY(i)).toBeCloseTo(-50, 4);
      }
      geometry.dispose();
    }
    expect(counts[0]).toBeLessThan(counts[1]);
    expect(counts[1]).toBeLessThan(counts[2]);
  });
});

function extractGeometry(name, end, names = [], values = []) {
  const a = source.indexOf('function ' + name + '(');
  const b = source.indexOf(end, a);
  return Function('THREE', ...names, 'return (' + source.slice(a, b).trim() + ')')(THREE, ...values);
}

describe('Raptor refined flight surfaces', () => {
  it('fills the lake interior with grounded, consistently wound rings', () => {
    const make = extractGeometry('createLakeSurfaceGeometry', "        if (species.biome === 'lake')");
    const geometry = make(118, 64, 20);
    const p = geometry.attributes.position;
    expect(p.count).toBe(1281);
    expect(Array.from(geometry.attributes.normal.array).every(Number.isFinite)).toBe(true);
    for (let i = 0; i < p.count; i++) {
      expect(Math.hypot(p.getX(i), p.getY(i))).toBeLessThan(118.00001);
      expect(p.getZ(i)).toBe(0);
      expect(geometry.attributes.normal.getZ(i)).toBeCloseTo(1, 4);
    }
    expect(geometry.index.count).toBe(64 * 3 + 19 * 64 * 6);
    geometry.dispose();
  });

  it.each([
    ['hawk', 5, -0.26, 0.58], ['osprey', 4, 0.34, 0.46],
    ['kite', 2, -0.48, 0.30], ['vulture', 6, -0.22, 0.54]
  ])('anchors the quills of the %s to the wing and keeps the tips both exposed and symmetric', (kind, count, sweep, tipWidth) => {
    const profile = { primaryFingers:count, sweep, tipWidth };
    const sample = extractGeometry('sampleRaptorWingSurface', '        function createTaperedWing',
      ['wingSpan','wingDepth','silhouetteProfile','isOspreyWing','isFalconWing','species'],
      [3,.64,profile,kind==='osprey',false,{isOwl:false}]);
    const make = extractGeometry('createTaperedPrimaryGeometry', '        if (silhouetteProfile.primaryFingers',
      ['wingSpan', 'wingDepth', 'silhouetteProfile','sampleRaptorWingSurface'], [3, 0.64, profile, sample]);
    for (let index = 0; index < count; index++) {
      const left = make(-1, index, count), right = make(1, index, count);
      const a = left.attributes.position, b = right.attributes.position;
      const root = new THREE.Vector3().fromBufferAttribute(b,0).lerp(new THREE.Vector3().fromBufferAttribute(b,1),.5);
      const span = root.x / (3*.84), rear = sample(span,0,1), front = sample(span,1,1);
      const chord = (root.z-rear.z)/(front.z-rear.z);
      expect(span).toBeLessThan(1);
      expect(chord).toBeGreaterThan(.1);
      expect(chord).toBeLessThan(.9);
      expect(root.y).toBeCloseTo(sample(span,chord,1).y,5);
      expect(a.count).toBe(b.count);
      expect(a.count).toBe(18);
      expect(Math.abs((a.getX(a.count-2) + a.getX(a.count-1)) / 2)).toBeGreaterThan(3 * 0.84);
      for (let i = 0; i < a.count; i++) {
        const mirrored = i % 2 ? i - 1 : i + 1;
        expect(a.getX(i)).toBeCloseTo(-b.getX(mirrored), 5);
        expect(a.getY(i)).toBeCloseTo(b.getY(mirrored), 5);
        expect(a.getZ(i)).toBeCloseTo(b.getZ(mirrored), 5);
      }
      expect(Array.from(a.array).every(Number.isFinite)).toBe(true);
      expect(Array.from(left.attributes.normal.array).every(Number.isFinite)).toBe(true);
      left.dispose(); right.dispose();
    }
  });
});


describe('Raptor curved meadow tufts', () => {
  it('keeps roots on the planting plane and gives every blade a curved taper', () => {
    const make=extractGeometry('createMeadowClumpGeometry','        var grassInstanceCount');
    const geometry=make(10),p=geometry.attributes.position,c=geometry.attributes.color;
    expect(p.count).toBe(70);expect(geometry.index.count).toBe(150);
    for(let blade=0;blade<10;blade++){
      const i=blade*7;expect(p.getY(i)).toBe(0);expect(p.getY(i+1)).toBe(0);
      expect(p.getY(i+6)).toBeGreaterThan(0.6);expect(p.getY(i+6)).toBeLessThanOrEqual(1.5);
      const rootX=(p.getX(i)+p.getX(i+1))/2,rootZ=(p.getZ(i)+p.getZ(i+1))/2;
      expect(Math.hypot(p.getX(i+6)-rootX,p.getZ(i+6)-rootZ)).toBeGreaterThan(0.15);
      expect(c.getY(i+6)).toBeGreaterThan(c.getY(i));
    }
    for(const index of geometry.index.array){expect(index).toBeLessThan(p.count);expect(geometry.attributes.normal.getX(index)).toBeTypeOf('number');}
    expect(Array.from(geometry.attributes.normal.array).every(Number.isFinite)).toBe(true);geometry.dispose();
  });
  it('scales tuft geometry by quality without zero-area rendered triangles', () => {
    const make=extractGeometry('createMeadowClumpGeometry','        var grassInstanceCount'),counts=[];
    for(const blades of [7,10,13]){
      const g=make(blades),p=g.attributes.position,ids=g.index.array;counts.push(p.count);
      expect(new Set(ids).size).toBe(p.count);
      for(let blade=0;blade<blades;blade++){
        const i=blade*7,mid=i+4;
        const x=(p.getX(i)+p.getX(i+1))/2,z=(p.getZ(i)+p.getZ(i+1))/2;
        const t=p.getY(mid)/p.getY(i+6);
        const u=(p.getX(mid)+p.getX(mid+1))/2-x,v=(p.getZ(mid)+p.getZ(mid+1))/2-z;
        // The tip leans away from the shoot, even on short outer blades.
        expect(Math.hypot(u,v)).toBeLessThan(t*Math.hypot(p.getX(i+6)-x,p.getZ(i+6)-z));
      }
      const a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3();
      for(let i=0;i<ids.length;i+=3){a.fromBufferAttribute(p,ids[i]);b.fromBufferAttribute(p,ids[i+1]);c.fromBufferAttribute(p,ids[i+2]);expect(b.sub(a).cross(c.sub(a)).length()).toBeGreaterThan(0.00001);}
      g.dispose();
    }
    expect(counts).toEqual([49,70,91]);
  });
});


describe('Raptor terrain grain',()=>{
  for(const particles of [0.4,1])it('preserves the seeded scenery and flight sequence at detail '+particles,()=>{
    function sequence(){
      let seed=731;
      return ()=>(seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
    }
    const original=sequence(),random=sequence();
    // Reproduce the random consumption of the old scatter and soil patches.
    const calls=4200*6+(particles>0.5?180:90)*7;
    for(let i=0;i<calls;i++)original();
    const paint=extractGeometry('paintRaptorGroundGrain','        var tCv =',['qualityProfile','Math'],
      [{particles},Object.assign(Object.create(Math),{random})]);
    let wrappedX=false,wrappedY=false;
    const noop=()=>{},ctx={
      beginPath:noop,moveTo(x,y){if(x<0||x>512)wrappedX=true;if(y<0||y>512)wrappedY=true;},
      lineTo:noop,closePath:noop,fill:noop,save:noop,fillRect:noop,translate:noop,rotate:noop,
      restore:noop,scale:noop,createRadialGradient:()=>({addColorStop:noop})
    };
    paint({width:512,getContext:()=>ctx});
    expect(random()).toBe(original());
    expect(wrappedX&&wrappedY).toBe(true);
  });
});

describe('Raptor curved forest boughs',()=>{
  for(const taper of [undefined,0.22,0.57])it('keeps forks and flares in the original 24-triangle budget with outward faces at taper '+(taper||'default'),()=>{
    const g=extractGeometry('makeForestTrunk','        var trunkInstances')(taper),p=g.attributes.position,n=g.attributes.normal;
    expect(g.index.count).toEqual(72);
    const base=new THREE.Box3().setFromBufferAttribute(p);
    expect(base.min.x).toBeLessThan(-3);expect(base.max.x).toBeGreaterThan(2.5);
    expect(base.min.y).toBe(-.5);expect(base.max.y).toBeLessThan(.56);
    const roots=[];
    for(let i=0;i<p.count;i++)if(p.getY(i)===-.5&&Math.hypot(p.getX(i),p.getZ(i))>1.5){
      roots.push(new THREE.Vector3().fromBufferAttribute(p,i).normalize());
    }
    expect(roots.length).toBe(3);
    for(let i=0;i<roots.length;i++)expect(roots[i].dot(roots[(i+1)%3])).toBeLessThan(0);
    // Instance scale includes trunk taper and the inset at the root.
    g.scale(.032,.59,.032);
    const point=i=>new THREE.Vector3().fromBufferAttribute(p,g.index.array[i]);
    for(let i=0;i<g.index.count;i+=3){
      const a=point(i),normal=point(i+1).sub(a).cross(point(i+2).sub(a)).normalize();
      const expected=[0,1,2].reduce((v,j)=>v.add(new THREE.Vector3().fromBufferAttribute(n,g.index.array[i+j])),new THREE.Vector3());
      expect(normal.dot(expected)).toBeGreaterThan(0);
    }
    g.dispose();
  });
  it('includes all sprays in the culling sphere of each large evergreen or broadleaf tree',()=>{
    const cards=extractGeometry('canopyCards','        var needleCanopy'),material=new THREE.MeshStandardMaterial();
    for(const quality of ['high','low']){
      const make=extractGeometry('buildLandmarkCrown','        var landmarkCount',
        ['graphicsQuality','canopyCards','landmarkFoliageMaterial'],[quality,cards,material]);
      for(const broad of [false,true]){
        const crown=make(38,broad,1.37),p=crown.geometry.attributes.position;
        const m=new THREE.Matrix4(),v=new THREE.Vector3(),bounds=crown.geometry.boundingSphere;
        expect(crown.frustumCulled).toBe(true);expect(crown.count).toBeGreaterThanOrEqual(5);
        let farthest=0;
        for(let i=0;i<crown.count;i++){
          crown.getMatrixAt(i,m);
          for(let j=0;j<p.count;j++)farthest=Math.max(farthest,v.fromBufferAttribute(p,j).applyMatrix4(m).distanceTo(bounds.center));
        }
        expect(farthest).toBeGreaterThan(13);
        expect(farthest).toBeLessThan(bounds.radius-.4);
        crown.geometry.dispose();
      }
    }
    material.dispose();
  });
  it('keeps the crown full from the air and the ground within the original triangle budget',()=>{
    const make=extractGeometry('canopyCards','        var needleCanopy');
    const needles=make(false),leaves=make(true),p=needles.attributes.position,uv=needles.attributes.uv;
    expect(p.count).toBe(52);expect(needles.index.count).toBe(78);
    expect(leaves.attributes.position.count).toBe(40);
    // A view parallel to the ground and a view down the trunk should
    // both see leaves above and around the branch junctions.
    const faceNormal=new THREE.Vector3(),sweep=new THREE.Vector3(),rise=new THREE.Vector3();
    const tilts=[];
    for(let i=0;i<leaves.attributes.position.count;i+=4){
      const p=leaves.attributes.position,origin=new THREE.Vector3().fromBufferAttribute(p,i);
      sweep.fromBufferAttribute(p,i+1).sub(origin);
      rise.fromBufferAttribute(p,i+3).sub(origin);
      tilts.push(Math.abs(faceNormal.crossVectors(sweep,rise).normalize().y));
    }
    expect(tilts.slice(0,5).every(t=>t>.25&&t<.72)).toBe(true);
    expect(tilts.slice(5).every(t=>t>.82&&t<.99)).toBe(true);
    // An evergreen has overlapping sprays all the way round the stem,
    // plus two upright panels that hold the silhouette from the side.
    const colors=needles.attributes.color;
    expect(colors.count).toBe(p.count);
    const angles=[];
    for(let i=0;i<p.count;i+=4){
      const base=new THREE.Vector3().fromBufferAttribute(p,i);
      sweep.fromBufferAttribute(p,i+1).sub(base);
      rise.fromBufferAttribute(p,i+3).sub(base);
      const tilt=Math.abs(faceNormal.crossVectors(sweep,rise).normalize().y);
      const outer=new THREE.Vector3().fromBufferAttribute(p,i+2).lerp(new THREE.Vector3().fromBufferAttribute(p,i+3),.5);
      if(i<p.count-8){
        expect(tilt).toBeGreaterThan(.60);
        expect(outer.y).toBeLessThan(base.y);
        expect(Math.hypot(outer.x,outer.z)).toBeGreaterThan(.55);
        angles.push(Math.atan2(outer.z,outer.x));
      }else expect(tilt).toBeLessThan(.05);
      expect(colors.getY(i+2)).toBeGreaterThan(colors.getY(i));
      expect([0,1,2,3].map(v=>[uv.getX(i+v),uv.getY(i+v)])).toEqual([[0,0],[1,0],[1,1],[0,1]]);
    }
    angles.sort((a,b)=>a-b);
    angles.push(angles[0]+Math.PI*2);
    expect(Math.max(...angles.slice(1).map((a,i)=>a-angles[i]))).toBeLessThan(1);
    for(const g of [needles,leaves]){
      expect(Array.from(g.attributes.position.array).every(v=>Number.isFinite(v)&&Math.abs(v)<=1.01)).toBe(true);
      const n=g.attributes.normal;for(let i=0;i<n.count;i++)expect(Math.hypot(n.getX(i),n.getY(i),n.getZ(i))).toBeCloseTo(1,5);
      const ids=g.index.array,a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3();
      for(let i=0;i<ids.length;i+=3){a.fromBufferAttribute(g.attributes.position,ids[i]);b.fromBufferAttribute(g.attributes.position,ids[i+1]);c.fromBufferAttribute(g.attributes.position,ids[i+2]);expect(b.sub(a).cross(c.sub(a)).length()).toBeGreaterThan(0.01);}
      g.dispose();
    }
  });
});


describe('Raptor connected ridge silhouettes',()=>{
  it('joins the full valley at both edges and separates the snowy peaks from the nearer ridge',()=>{
    const hills=extractGeometry('foothillHeight','        var apronRelief=');
    const range=extractGeometry('distantRangeHeight','        if(farGroundMissions){');
    let gap=0,abrupt=0,minPeak=Infinity,maxPeak=0,distinct=0;
    for(let k=0;k<180;k++){
      const a=k*Math.PI/90,s=Math.sin(a),c=Math.cos(a),m=Math.max(Math.abs(s),Math.abs(c));
      const edge=Math.sin(a*7)*31;
      for(const bluff of [true,false]){
        const y=off=>hills(s/m*(400+off),c/m*(400+off),edge,off,64,bluff,true);
        gap=Math.max(gap,Math.abs(y(0)-edge),Math.abs(y(1200)-range(1600*s/m,1600*c/m)));
        for(const off of [.00001,94,160,235,460,520,720,830,1199.99])abrupt=Math.max(abrupt,Math.abs(y(off)-y(off-.00001)));
      }
      let near=0,far=0;
      for(let r=2300;r<6400;r+=34){
        const y=range(s*r,c*r);
        if(r<4160)near=Math.max(near,y);
        else far=Math.max(far,y);
      }
      minPeak=Math.min(minPeak,far);
      maxPeak=Math.max(maxPeak,near,far);
      if(far>near+150)distinct++;
    }
    expect(gap).toBeLessThan(.00001);
    expect(abrupt).toBeLessThan(.001);
    expect(minPeak).toBeGreaterThan(650);
    expect(maxPeak).toBeLessThan(2000);
    expect(distinct).toBeGreaterThan(120);
  });

  it('keeps the launch ridge continuous across corners and the angular wrap',()=>{
    const hills=extractGeometry('foothillHeight','        var apronRelief=');
    const range=extractGeometry('distantRangeHeight','        if(farGroundMissions){');
    let heightGap=0,wrapGap=0,peak=0;
    for(let sample=-1600;sample<=1600;sample+=16){
      for(const [x,z] of [[sample,1600],[sample,-1600],[1600,sample],[-1600,sample]]){
        heightGap=Math.max(heightGap,Math.abs(hills(x,z,31,1200,64,true)-range(x,z)));
      }
    }
    for(let z=-8600;z<=-1600;z+=10){
      wrapGap=Math.max(wrapGap,Math.abs(range(-.00001,z)-range(.00001,z)));
      peak=Math.max(peak,range(0,-z));
    }
    expect(heightGap).toBeLessThan(.00001);
    expect(wrapGap).toBeLessThan(.001);
    expect(peak).toBeGreaterThan(900);
    expect(peak).toBeLessThan(2000);
  });

  it.each(['low','balanced','high'])('keeps rotated ridges outside the flight square with matching snow at %s quality',quality=>{
    const make=sculpt(quality);
    const hills=extractGeometry('foothillHeight','        var apronRelief=');
    const place=extractGeometry('placeOuterRidge','        var horizonGroup =',
      ['terrainHalfSize','terrainHeightAt','foothillHeight','apronRelief','plainRGB','hillRGB','westernBluff'],
      [400,(x,z)=>32*Math.sin(x/30)*Math.cos(z/40),hills,80,[.3,.4,.2],[.2,.3,.3],false]);
    for(const [x,z,nested] of [[301,302,true],[-420,35,false],[51,-450,true]]){
      const rock=new THREE.Mesh(make(new THREE.ConeGeometry(70,85,24,12),1.7));
      const snow=new THREE.Mesh(make(new THREE.ConeGeometry(70*.4*1.02,34,24,12),1.7,85));
      const anchor=nested?new THREE.Group():rock;
      if(nested){anchor.add(rock,snow);anchor.rotation.y=.83;}
      anchor.position.set(x,0,z);rock.position.y=39;
      snow.position.copy(rock.position);snow.position.y+=25.5;
      rock.rotation.y=snow.rotation.y=.79;
      place(rock,snow,anchor);
      anchor.updateMatrixWorld(true);snow.updateMatrixWorld(true);
      const p=rock.geometry.attributes.position,q=snow.geometry.attributes.position;
      const a=new THREE.Vector3(),b=new THREE.Vector3();
      const diagonal=2*Math.SQRT2*70*rock.scale.x/(Math.sqrt(p.count)-1);
      let peak=-Infinity,buried=0,error=0,highestEdge=-Infinity;
      for(let i=0;i<p.count;i++){
        a.fromBufferAttribute(p,i).applyMatrix4(rock.matrixWorld);
        b.fromBufferAttribute(q,i).applyMatrix4(snow.matrixWorld);
        error=Math.max(error,a.distanceTo(b));
        peak=Math.max(peak,a.y);
        if(Math.max(Math.abs(a.x),Math.abs(a.z))<=400+diagonal){
          highestEdge=Math.max(highestEdge,a.y);
          buried++;
        }
      }
      expect(buried).toBeGreaterThan(0);
      expect(highestEdge).toBeLessThan(-48);
      expect(peak).toBeGreaterThan(40);
      expect(error).toBeLessThan(.00003);
      expect(rock.geometry.attributes.color.array.every(Number.isFinite)).toBe(true);
      expect(rock.geometry.attributes.normal.array).toEqual(snow.geometry.attributes.normal.array);
      expect(snow.geometry.attributes.rhSnow.array.some(v=>v>0)).toBe(true);
      for(const o of [rock,snow]){o.geometry.dispose();o.material.dispose();}
    }
  });

  it('varies the seeded skyline while keeping grounded skirts and bounded heights',()=>{
    const make=sculpt('balanced'),profiles=[];
    for(const seed of [0,1.7,3.4,5.1]){
      const g=make(new THREE.ConeGeometry(100,80,36,16),seed),p=g.attributes.position;
      let max=-Infinity,min=Infinity;const heights=[];
      for(let i=0;i<p.count;i++){max=Math.max(max,p.getY(i));min=Math.min(min,p.getY(i));heights.push(p.getY(i));expect(Number.isFinite(p.getY(i))).toBe(true);if(Math.hypot(p.getX(i),p.getZ(i))>=100)expect(p.getY(i)).toBeCloseTo(-40,4);}
      expect(min).toBeGreaterThanOrEqual(-40.00001);expect(max).toBeGreaterThan(8);expect(max).toBeLessThan(52);profiles.push(heights);g.dispose();
    }
    for(let i=1;i<profiles.length;i++){const meanDifference=profiles[i].reduce((sum,h,j)=>sum+Math.abs(h-profiles[0][j]),0)/profiles[i].length;expect(meanDifference).toBeGreaterThan(1);}
  });
  it('keeps the snow and rock geometry coincident across seeds and quality levels',()=>{
    for(const quality of ['low','balanced','high'])for(const seed of [0,3.4]){
      const make=sculpt(quality),rock=make(new THREE.ConeGeometry(100,80,24,16),seed),snow=make(new THREE.ConeGeometry(100*0.35*1.02,80*0.35,24,12),seed,80);
      const a=rock.attributes.position,b=snow.attributes.position;expect(a.count).toBe(b.count);
      for(let i=0;i<a.count;i++){expect(a.getX(i)).toBeCloseTo(b.getX(i),4);expect(a.getY(i)).toBeCloseTo(b.getY(i)+26,4);expect(a.getZ(i)).toBeCloseTo(b.getZ(i),4);}
      expect(Array.from(snow.attributes.rhSnow.array).every(Number.isFinite)).toBe(true);rock.dispose();snow.dispose();
    }
  });
});
