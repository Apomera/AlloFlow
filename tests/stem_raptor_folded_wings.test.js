import {describe,it,expect} from 'vitest';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
const THREE=createRequire(import.meta.url)('../vendor/three-r128/three.min.js');
const source=readFileSync('stem_lab/stem_tool_raptorhunt.js','utf8');
function body(name){const start=source.indexOf('function '+name+'(');let end=source.indexOf('{',start),depth=1;while(depth){end++;if(source[end]==='{')depth++;if(source[end]==='}')depth--;}return source.slice(start,end+1);}
// 66296cfd0: the wing sampler and mesh read the initHuntSim closure's isFalconWing and species.
function fixture(primaryFingers){const profile={primaryFingers,sweep:-0.18,tipWidth:0.68};return Function('THREE','silhouetteProfile',`var wingSpan=2.8,wingDepth=0.72,graphicsQuality='low',isOspreyWing=false,isFalconWing=false,species={family:'Accipitridae',isOwl:false},wingMorphMeshes=[],wingColor=0x75533b;
${['sampleRaptorWingSurface','createTaperedWing','createTaperedPrimaryGeometry','createLayeredWingFeathers','foldedRaptorWingPoint','addRaptorWingRestPose'].map(body).join('\n')}
return {point:foldedRaptorWingPoint,wing:createTaperedWing,primary:createTaperedPrimaryGeometry,vanes:createLayeredWingFeathers,add:addRaptorWingRestPose};`)(THREE,profile);}
describe('Coordinated resting wing surfaces',()=>{
  it.each([1.15,1.63,1.77,2.12,2.31])('keeps the falcon wing surface facing up through the tuck at half span %s', span=>{
    const build=Function('THREE','wingSpan','graphicsQuality',`
      var wingDepth=0.415,isFalconWing=true,isOspreyWing=false,species={isOwl:false},
          silhouetteProfile={primaryFingers:0,sweep:-0.82,tipWidth:0.22},wingMorphMeshes=[];
      ${['sampleRaptorWingSurface','createTaperedWing','foldedRaptorWingPoint','addRaptorWingRestPose','flightWingPoint','addFlightWingPoses'].map(body).join('\n')}
      return function(side){
        const mesh=new THREE.Mesh(createTaperedWing(side),new THREE.MeshStandardMaterial());
        addRaptorWingRestPose(mesh,side);
        addFlightWingPoses(mesh,side);
        return mesh;
      };
    `);
    for(const quality of ['low','balanced','high'])for(const side of [-1,1]){
      const mesh=build(THREE,span,quality)(side),g=mesh.geometry;
      expect(g.morphAttributes.position.map(attr=>attr.name)).toEqual(['folded-wing','recovery','power','dive']);
      for(const attr of g.morphAttributes.normal)expect(Array.from(attr.array).every(Number.isFinite)).toBe(true);
      const open=g.attributes.position, triangles=g.index.array, a=new THREE.Vector3(), b=new THREE.Vector3();
      for(const from of [open,...g.morphAttributes.position.slice(1,3)])for(const t of [0,.25,.5,.75,1]){
        const points=Array.from({length:open.count},(_,i)=>new THREE.Vector3().fromBufferAttribute(from,i)
          .lerp(new THREE.Vector3().fromBufferAttribute(g.morphAttributes.position[3],i),t));
        let minArea=Infinity;
        for(let i=0;i<triangles.length;i+=3){
          const origin=points[triangles[i]];
          a.subVectors(points[triangles[i+1]],origin);
          b.subVectors(points[triangles[i+2]],origin);
          minArea=Math.min(minArea,a.cross(b).y);
        }
        expect(minArea,quality+' '+side+' tuck '+t).toBeGreaterThan(0);
      }
      mesh.geometry.dispose();mesh.material.dispose();
    }
  });
  for(const fingers of [0,4])it('keeps folded surfaces mirrored, finite, and outside the body for '+fingers+' primaries',()=>{
    const f=fixture(fingers);
    for(let u=0;u<=10;u++)for(let v=0;v<=8;v++){
      const x=u/10*2.8,z=(v/8-0.5)*0.5,left=f.point(-x,0.10,z,-1),right=f.point(x,0.10,z,1);
      expect(left.x).toBe(-right.x);expect(left.y).toBe(right.y);expect(left.z).toBe(right.z);expect(Object.values(right).every(Number.isFinite)).toBe(true);
      expect(Math.abs(right.x)).toBeLessThan(0.42);
      if(Math.abs(right.z)<0.55)expect((right.x**2+right.y**2)/0.245**2+right.z**2/0.63**2).toBeGreaterThan(1);
    }
  });
  it('preserves open vertices and makes aligned morphs for wing surfaces, vanes, and offset quill pivots',()=>{
    const f=fixture(4);
    for(const side of [-1,1])for(const kind of ['wing','primary','vanes']){
      const geometry=kind==='vanes'?f.vanes(side,10):kind==='wing'?f.wing(side):f.primary(side,2,4);
      const mesh=new THREE.Mesh(geometry,new THREE.MeshStandardMaterial());
      if(kind==='primary'){const p=geometry.attributes.position,root=new THREE.Vector3((p.getX(0)+p.getX(1))/2,(p.getY(0)+p.getY(1))/2,(p.getZ(0)+p.getZ(1))/2);geometry.translate(-root.x,-root.y,-root.z);mesh.position.copy(root);}
      const before=Array.from(geometry.attributes.position.array);f.add(mesh,side);expect(Array.from(geometry.attributes.position.array)).toEqual(before);
      const open=geometry.attributes.position,closed=geometry.morphAttributes.position[0],normal=geometry.morphAttributes.normal[0];
      expect(closed.count).toBe(open.count);expect(normal.count).toBe(open.count);expect(mesh.morphTargetInfluences).toEqual([0]);
      for(let i=0;i<open.count;i++){
        const expected=f.point(open.getX(i)+mesh.position.x,open.getY(i)+mesh.position.y,open.getZ(i)+mesh.position.z,side);
        expect(closed.getX(i)+mesh.position.x).toBeCloseTo(expected.x,6);expect(closed.getY(i)+mesh.position.y).toBeCloseTo(expected.y,6);expect(closed.getZ(i)+mesh.position.z).toBeCloseTo(expected.z,6);
        expect(Math.hypot(normal.getX(i),normal.getY(i),normal.getZ(i))).toBeCloseTo(1,5);
      }
      const ids=geometry.index.array,a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3();
      for(const blend of [0,0.25,0.5,0.75,1])for(let i=0;i<ids.length;i+=3){
        for(const [j,p] of [a,b,c].entries()){const k=ids[i+j];p.set(open.getX(k)*(1-blend)+closed.getX(k)*blend,open.getY(k)*(1-blend)+closed.getY(k)*blend,open.getZ(k)*(1-blend)+closed.getZ(k)*blend);}
        expect(b.sub(a).cross(c.sub(a)).length()).toBeGreaterThan(1e-8);
      }
      geometry.dispose();mesh.material.dispose();
    }
  });
});

function makePose(owl,taper,quality) {
 const build=Function("THREE","species","taper","quality",`
   ${body('smoothRaptorSphereNormals')}
   ${body('createRaptorBodyGeometry')}
   var body=new THREE.Mesh(createRaptorBodyGeometry(quality,0x7a5e45,0xfaf1e8,taper),
     new THREE.MeshBasicMaterial({morphTargets:true,side:THREE.DoubleSide}));
   var leftWingGroup=new THREE.Group(),rightWingGroup=new THREE.Group(),headGroup=new THREE.Group(),tail=new THREE.Group();
   headGroup.position.set(0,species.isOwl?0.08:0.095,species.isOwl?0.55:0.56);
   headGroup.rotation.y=0.3;
   tail.position.z=-0.42;
   var flightHeadAnchor=headGroup.position.clone(),flightTailAnchor=tail.position.z,lastPostureBlend=0;
   ${body('settleRaptorPosture')}
   return {settle:settleRaptorPosture,body,head:headGroup,tail,left:leftWingGroup,right:rightWingGroup};
 `);
 return build(THREE,{isOwl:owl},taper,quality);
}
describe('Landing and takeoff posture',()=>{
  it.each([[true,.22],[false,.40],[false,.46]])('keeps leg joints inside the torso through the fold (owl %s, taper %s)',(owl,taper)=>{
    for(const quality of ['low','high']){
      const {settle,body,head,left,right,tail}=makePose(owl,taper,quality);
      const home=head.position.clone(),rest=body.geometry.morphAttributes.position[0];
      expect(rest.name).toBe('perched-body');
      expect(rest.count).toBe(body.geometry.attributes.position.count);
      expect(Array.from(body.geometry.morphAttributes.normal[0].array).every(Number.isFinite)).toBe(true);
      let lastHeight=home.y;
      for(let k=0;k<=20;k++){
        const fold=k/20;
        settle(fold);
        body.updateMatrixWorld();
        // Interpolate the same upper leg centers as the tucked and extended feet.
        for(const side of [-1,1]){
          const origin=new THREE.Vector3(.135*side,-.5,-.109+.189*fold);
          const ray=new THREE.Raycaster(origin,new THREE.Vector3(0,1,0));
          const hits=ray.intersectObject(body,false),jointY=-.1252-.0448*fold;
          expect(hits.length).toBeGreaterThanOrEqual(2);
          expect(hits[0].point.y).toBeLessThan(jointY-.004);
          expect(hits[hits.length-1].point.y).toBeGreaterThan(jointY);
        }
        expect(head.position.y).toBeGreaterThanOrEqual(lastHeight);
        lastHeight=head.position.y;
        expect(head.rotation.y).toBe(.3);
        expect(head.rotation.x).toBe(0);
        expect(left.rotation.x).toBe(body.rotation.x);
        expect(left.scale.equals(right.scale)).toBe(true);
        expect(left.position.equals(right.position)).toBe(true);
      }
      expect(head.position.y-body.position.y).toBeGreaterThan(.35);
      expect(tail.position.y).toBeLessThan(body.position.y-.23);
      const standing=head.position.clone();
      for(const f of [.8,.2,.7,.9,.1,1])settle(f);
      expect(head.position.equals(standing)).toBe(true);
      settle(0);
      expect(body.morphTargetInfluences[0]).toBe(0);
      expect(body.position.length()+left.position.length()+right.position.length()).toBe(0);
      expect(body.scale.toArray()).toEqual([1,1,1]);
      expect(left.scale.toArray()).toEqual([1,1,1]);
      expect(tail.position.toArray()).toEqual([0,0,-.42]);
      expect(head.position.equals(home)).toBe(true);
      body.geometry.dispose();body.material.dispose();
    }
  });
});

describe('Curved layered wing feathers',()=>{
  for(const fingers of [0,4])it('keeps curved vanes mirrored with finite upward normals and tapered tips: '+fingers,()=>{
    const f=fixture(fingers);for(const count of [10,16,20]){const left=f.vanes(-1,count),right=f.vanes(1,count),a=left.attributes.position,b=right.attributes.position,n=right.attributes.normal;
      // 66296cfd0 adds two staggered rows of shorter coverts (1.2x and 1.6x as many) after the flight feathers.
      const coverts=Math.round(count*1.2)+Math.round(count*1.6);
      expect(right.userData.covertFeatherCount).toBe(coverts);expect(right.userData.flightFeatherIndexCount).toBe(count*72);
      expect(a.count).toBe((count+coverts)*21);expect(right.index.count).toBe((count+coverts)*72);
      for(let i=0;i<a.count;i++){expect(a.getX(i)).toBeCloseTo(-b.getX(i),6);expect(a.getY(i)).toBe(b.getY(i));expect(a.getZ(i)).toBe(b.getZ(i));expect(n.getY(i)).toBeGreaterThan(0.7);expect(Math.hypot(n.getX(i),n.getY(i),n.getZ(i))).toBeCloseTo(1,5);}
      for(let feather=0;feather<count;feather++){const base=feather*21,width=row=>Math.abs(b.getX(base+row*3+2)-b.getX(base+row*3));expect(width(6)).toBeLessThan(width(3)*0.1);expect(width(2)).toBeGreaterThan(width(0));}
      for(const attribute of Object.values(right.attributes))expect(Array.from(attribute.array).every(Number.isFinite)).toBe(true);left.dispose();right.dispose();
    }
  });
});
