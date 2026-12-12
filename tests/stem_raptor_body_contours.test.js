import {describe,it,expect} from 'vitest';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
const THREE=createRequire(import.meta.url)('../vendor/three-r128/three.min.js');
const source=readFileSync('stem_lab/stem_tool_raptorhunt.js','utf8');
function extract(name,smooth){const start=source.indexOf('function '+name+'('),open=source.indexOf('{',start);if(start<0||open<0)throw Error(name);let depth=1,end=open+1;for(;depth&&end<source.length;end++){if(source[end]==='{')depth++;else if(source[end]==='}')depth--;}return Function('THREE','smoothRaptorSphereNormals','return ('+source.slice(start,end)+')')(THREE,smooth);}
const smooth=extract('smoothRaptorSphereNormals');
const body=extract('createRaptorBodyGeometry',smooth),tufts=extract('createRaptorEarTufts'),disc=extract('createRaptorFacialDiscGeometry'),sculpt=extract('sculptRaptorHeadGeometry',smooth);
describe('Raptor body and species contours',()=>{
  it('keeps a continuous body within the folded-wing envelope with a blended breast',()=>{
    const counts=[];
    for(const quality of ['low','high']){const g=body(quality,0x6b4423,0xfef3c7),p=g.attributes.position,c=g.attributes.color,n=g.attributes.normal;counts.push(p.count);
      for(const attribute of [p,c,n])expect(Array.from(attribute.array).every(Number.isFinite)).toBe(true);
      let upper=0,lower=0,upperCount=0,lowerCount=0,blended=0;
      const back=new THREE.Color(0x6b4423).convertSRGBToLinear(),chest=new THREE.Color(0xfef3c7).convertSRGBToLinear();
      for(let i=0;i<p.count;i++){
        expect(Math.abs(p.getX(i))).toBeLessThanOrEqual(0.245001);expect(Math.abs(p.getZ(i))).toBeLessThanOrEqual(0.630001);
        if(p.getY(i)>0.15){upper+=c.getX(i);upperCount++;}if(p.getY(i)<-0.15&&p.getZ(i)>-0.2){lower+=c.getX(i);lowerCount++;}
        if(c.getX(i)>back.r+0.01&&c.getX(i)<chest.r-0.01)blended++;
      }
      expect(lower/lowerCount).toBeGreaterThan(upper/upperCount*2);expect(blended).toBeGreaterThan(20);g.dispose();
    }
    expect(counts[1]).toBeGreaterThan(counts[0]);
  });
  it('tapers from full shoulders to a slim tail base, keeping owls stockier than falcons',()=>{
    // Widest cross-section within a band of the body's length.
    const girth=(g,from,to)=>{const p=g.attributes.position;let r=0;for(let i=0;i<p.count;i++)if(p.getZ(i)>=from&&p.getZ(i)<=to)r=Math.max(r,Math.hypot(p.getX(i),p.getY(i)));return r;};
    const hawk=body('high',0x6b4423,0xfef3c7),falcon=body('high',0x6b4423,0xfef3c7,0.46),owl=body('high',0x6b4423,0xfef3c7,0.22);
    const ratio=g=>girth(g,-0.52,-0.40)/girth(g,0.10,0.35);
    expect(ratio(hawk)).toBeLessThan(0.75);expect(ratio(falcon)).toBeLessThan(ratio(hawk));expect(ratio(owl)).toBeGreaterThan(ratio(hawk)+0.08);
    // The back sits lower than the breast hangs at the shoulder.
    const p=hawk.attributes.position;let top=0,bottom=0;for(let i=0;i<p.count;i++)if(Math.abs(p.getZ(i)-0.2)<0.06){top=Math.max(top,p.getY(i));bottom=Math.min(bottom,p.getY(i));}
    expect(top).toBeLessThan(-bottom);[hawk,falcon,owl].forEach(g=>g.dispose());
  });
  it.each(['low','high'])('bridges the shoulder to the nape and leaves the smallest crown exposed at %s detail',quality=>{
    // Inspect the surfaces along the centre line of flight. At smaller head
    // sizes the neck can hide the top of the skull even with correct bounds.
    const material=new THREE.MeshBasicMaterial({side:THREE.DoubleSide});
    const ray=new THREE.Raycaster(new THREE.Vector3(),new THREE.Vector3(0,-1,0));
    const top=(mesh,z)=>{
      ray.ray.origin.set(0,1,z);
      return ray.intersectObject(mesh,false)[0]?.point.y ?? -1;
    };
    for(const [taper,scale,bare] of [[.46,.92,false],[.40,.78,true],[.40,1.05,false]]){
      const head=new THREE.Mesh(sculpt(new THREE.SphereGeometry(.22,quality==='low'?14:24,quality==='low'?10:16),false,bare),material);
      head.position.set(0,.095,.56);
      const torso=new THREE.Mesh(body(quality,0x815334,0xfef3c7,taper,bare),material);
      head.scale.set(bare ? .72 : .80,bare ? .82 : .88,.92).multiplyScalar(scale);
      head.updateMatrixWorld();
      const back=top(torso,.18);
      for(let k=0;k<=16;k++){
        const z=.18+k*.02;
        expect(Math.max(top(torso,z),top(head,z))).toBeGreaterThan(back-(bare ? .056 : .022));
      }
      expect(top(head,.56)).toBeGreaterThan(top(torso,.56)+(bare ? .028 : .006));
      torso.geometry.dispose();
      head.geometry.dispose();
    }
    material.dispose();
  });
  it.each(['low','high'])('anchors the cheek and neck feathers without reversing faces at %s detail',quality=>{
    const add=extract('addRaptorNeckFeathers');
    const a=new THREE.Vector3(),b=a.clone(),c=a.clone(),tmp=a.clone(),normal=a.clone(),ray=new THREE.Raycaster();
    const mat=new THREE.MeshBasicMaterial({side:THREE.DoubleSide});
    const low=quality==='low';
    for(const [taper,bare,owl,cheek] of [[.46,false,false],[.40,false,false],[.40,true,false],[.22,false,true],[0,false,false,true]]){
      const g=cheek ? sculpt(new THREE.SphereGeometry(.22,low?14:24,low?10:16),false,false) :
        body(quality,0x654321,0xffffef,taper,bare);
      const original=new THREE.Mesh(g.clone(),mat),start=g.attributes.position.count,offset=g.index.count;
      add(g,quality,bare,owl,cheek);
      const {position,normal:n}=g.attributes,rest=cheek?position:g.morphAttributes.position[0],restN=cheek?n:g.morphAttributes.normal[0];
      const count=cheek ? (low?24:38) : (low?26:76);
      expect(cheek?g.userData.cheekPlumes:g.userData.neckPlumes).toBe(count);
      expect(position.count).toBe(start+count*15);
      expect(g.index.count).toBe(offset+count*48);
      const attributes=geo=>[...Object.values(geo.attributes),...Object.values(geo.morphAttributes).flat()];
      const before=attributes(original.geometry);
      for(const [j,attr] of attributes(g).entries()){
        expect(attr.count).toBe(position.count);
        expect(attr.array.every(Number.isFinite)).toBe(true);
        expect(before[j].array.every((x,i)=>attr.array[i]===x)).toBe(true);
      }
      // Trace a line from inside the unmodified surface, through each root,
      // tip and centre. A detached feather can still pass a bounds test.
      let buried=1,clearance=1;
      for(let i=start;i<position.count;i++){
        const row=Math.floor((i-start)/3)%5;
        if(row%2)continue;
        a.fromBufferAttribute(position,i);
        ray.ray.direction.copy(a).normalize();
        const distance=ray.intersectObject(original,false)[0].distance;
        if(row===2)clearance=Math.min(clearance,a.length()-distance);
        else buried=Math.min(buried,distance-a.length());
      }
      expect(buried).toBeGreaterThan(0);
      expect(clearance).toBeGreaterThan(0);
      let minArea=1,alignment=1;
      for(const t of cheek ? [0] : [0,.25,.5,.75,1]){
        const point=(out,i)=>out.fromBufferAttribute(position,i).lerp(tmp.fromBufferAttribute(rest,i),t);
        const ids=g.index.array;
        for(let i=offset;i<ids.length;i+=3){
          point(a,ids[i]);point(b,ids[i+1]);point(c,ids[i+2]);
          const face=b.sub(a).cross(c.sub(a));
          normal.set(0,0,0);
          for(let j=i;j<i+3;j++){
            normal.addScaledVector(tmp.fromBufferAttribute(n,ids[j]),1-t);
            normal.addScaledVector(tmp.fromBufferAttribute(restN,ids[j]),t);
          }
          minArea=Math.min(minArea,face.length());
          alignment=Math.min(alignment,face.normalize().dot(normal.normalize()));
        }
      }
      expect(minArea).toBeGreaterThan(1e-7);
      expect(alignment).toBeGreaterThan(0);
      original.geometry.dispose();g.dispose();
    }
    mat.dispose();
  });
  it('keeps the folded thighs facing out as the bird settles and stands',()=>{
    const a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3(),tmp=new THREE.Vector3();
    for(const taper of [.22,.40,.46])for(const quality of ['low','high']){
      const g=body(quality,0x815334,0xfef3c7,taper),open=g.attributes.position,rest=g.morphAttributes.position[0];
      let least=Infinity;
      for(const t of [0,.25,.5,.75,1]){
        const point=(v,i)=>v.fromBufferAttribute(open,i).lerp(tmp.fromBufferAttribute(rest,i),t);
        for(let i=0;i<g.index.count;i+=3){
          point(a,g.index.getX(i));
          point(b,g.index.getX(i+1));
          point(c,g.index.getX(i+2));
          least=Math.min(least,b.sub(a).cross(c.sub(a)).dot(a));
        }
      }
      expect(least).toBeGreaterThan(0);
      g.dispose();
    }
  });
  it('builds mirrored feathered tufts with nondegenerate surfaces and roots inside the head',()=>{
    const g=tufts(),p=g.attributes.position,n=g.attributes.normal,ids=g.index.array,a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3();expect(p.count).toBe(150);
    for(const attr of [p,n,g.attributes.color])expect(Array.from(attr.array).every(Number.isFinite)).toBe(true);
    for(let i=0;i<75;i++){expect(p.getX(i)).toBe(-p.getX(i+75));expect(p.getY(i)).toBe(p.getY(i+75));expect(p.getZ(i)).toBe(p.getZ(i+75));}
    for(let i=0;i<ids.length;i+=3){a.fromBufferAttribute(p,ids[i]);b.fromBufferAttribute(p,ids[i+1]);c.fromBufferAttribute(p,ids[i+2]);expect(b.sub(a).cross(c.sub(a)).length()).toBeGreaterThan(1e-8);}
    for(let f=0;f<10;f++){a.fromBufferAttribute(p,f*15+1);expect(a.length()).toBeLessThan(0.22);expect(p.getY(f*15+13)).toBeGreaterThan(0.26);}g.dispose();
  });
  it('gives the great horned owl a warmer disc with a darker feather rim without changing its attachment',()=>{
    const plain=disc(),horned=disc('greatHorned');expect(Array.from(horned.attributes.position.array)).toEqual(Array.from(plain.attributes.position.array));
    const color=horned.attributes.color,uv=horned.attributes.uv,center=color.getX(0);let rim=1;
    for(let i=0;i<uv.count;i++)if(uv.getY(i)<0.02)rim=Math.min(rim,color.getX(i));
    expect(center).toBeGreaterThan(rim*1.5);expect(center).toBeLessThan(plain.attributes.color.getX(0));expect(color.getX(0)).toBeGreaterThan(color.getZ(0));
    expect(Array.from(color.array).every(v=>Number.isFinite(v)&&v>=0&&v<=1)).toBe(true);plain.dispose();horned.dispose();
  });
  for(const quality of ['low','high'])it('keeps entire facial triangles outside the head and snowy facial feathers white: '+quality,()=>{
    const g=disc('snowyOwl',quality),p=g.attributes.position,n=g.attributes.normal,color=g.attributes.color,uv=g.attributes.uv,ids=g.index.array;
    const tri=new THREE.Triangle(),origin=new THREE.Vector3(),nearest=new THREE.Vector3(),normal=new THREE.Vector3();
    for(const attr of [p,n,color,uv])expect(Array.from(attr.array).every(Number.isFinite)).toBe(true);
    for(let i=0;i<ids.length;i+=3){
      tri.a.fromBufferAttribute(p,ids[i]);tri.b.fromBufferAttribute(p,ids[i+1]);tri.c.fromBufferAttribute(p,ids[i+2]);
      expect(tri.getArea()).toBeGreaterThan(1e-8);
      expect(tri.closestPointToPoint(origin,nearest).length()).toBeGreaterThan(0.2205);
      expect(tri.getNormal(normal).dot(tri.a)).toBeGreaterThan(0);
    }
    for(let i=0;i<p.count;i++){
      expect(Math.hypot(n.getX(i),n.getY(i),n.getZ(i))).toBeCloseTo(1,5);
      expect(Math.min(color.getX(i),color.getY(i),color.getZ(i))).toBeGreaterThan(0.75);
      expect(Math.max(color.getX(i),color.getY(i),color.getZ(i))-Math.min(color.getX(i),color.getY(i),color.getZ(i))).toBeLessThan(0.06);
    }
    expect(p.count).toBeLessThanOrEqual(1800);g.dispose();
  });
});

describe('Raptor head contours',()=>{
  for(const quality of ['low','high'])it('wraps the cheek, breast and resting body with continuous lighting in '+quality,()=>{
    const w=quality==='low'?14:24,h=quality==='low'?10:16;
    const skull=sculpt(new THREE.SphereGeometry(0.22,w,h),false);
    const torso=body(quality,0x5a4332,0xdcb99a);
    for(const mesh of [skull,torso]){
      const step=mesh.parameters.widthSegments;
      const uv=mesh.attributes.uv;
      for(const normals of [mesh.attributes.normal,...(mesh.morphAttributes.normal||[])]){
        const a=new THREE.Vector3(),b=new THREE.Vector3();
        for(let row=0;row<normals.count;row+=step+1){
          const pole=row===0||row+step+1===normals.count;
          a.fromBufferAttribute(normals,row);
          expect(a.length()).toBeCloseTo(1,5);
          for(let i=pole?1:step;i<=step;i++){
            b.fromBufferAttribute(normals,row+i);
            expect(a.distanceTo(b)).toBeLessThan(1e-6);
          }
          if(!pole)expect(Math.abs(uv.getX(row)-uv.getX(row+step))).toBeCloseTo(1,5);
        }
      }
      mesh.dispose();
    }
  });
  it('rounds the nape behind the eyes and preserves the face anchors, outward triangles and owl head',()=>{
    const original=new THREE.SphereGeometry(0.22,24,16),g=sculpt(original.clone(),false),p=g.attributes.position,q=original.attributes.position;
    let rear=0;
    for(let i=0;i<p.count;i++){
      const x=q.getX(i),y=q.getY(i),z=q.getZ(i);
      if(z>=0){
        expect(p.getZ(i)).toBe(z);
        if(y>=-0.02&&y<=0.06){
          expect(p.getX(i)).toBe(x);
          expect(p.getY(i)).toBe(y);
        }
      }else{
        expect(z-p.getZ(i)).toBeGreaterThanOrEqual(0);
        expect(z-p.getZ(i)).toBeLessThan(0.071);
        if(z< -0.19&&Math.abs(y)<0.02){
          expect(z-p.getZ(i)).toBeGreaterThan(0.061);
          expect(y-p.getY(i)).toBeGreaterThan(0.014);
          rear++;
        }
      }
      if(y>0.15)expect(p.getY(i)).toBeLessThan(y);
      if(y< -0.10)expect(Math.abs(p.getX(i))).toBeLessThanOrEqual(Math.abs(x));
    }
    expect(rear).toBeGreaterThan(1);
    const a=new THREE.Vector3(),b=new THREE.Vector3(),c=new THREE.Vector3();
    for(let i=0;i<g.index.count;i+=3){
      a.fromBufferAttribute(p,g.index.getX(i));
      b.fromBufferAttribute(p,g.index.getX(i+1));
      c.fromBufferAttribute(p,g.index.getX(i+2));
      expect(b.sub(a).cross(c.sub(a)).dot(a)).toBeGreaterThan(1e-8);
    }
    expect(Array.from(g.attributes.normal.array).every(Number.isFinite)).toBe(true);expect(Array.from(sculpt(original.clone(),true).attributes.position.array)).toEqual(Array.from(q.array));original.dispose();g.dispose();
  });
});


describe('Longitudinal body feather mapping',()=>{
  for(const quality of ['low','high'])it('keeps texture poles away from the breast and UVs finite: '+quality,()=>{
    const g=body(quality,0x6b4423,0xfef3c7),p=g.attributes.position,uv=g.attributes.uv,n=g.attributes.normal,used=new Set(g.index.array);let breastVertices=0;
    for(let i=0;i<p.count;i++){
      const u=uv.getX(i),v=uv.getY(i);expect(Number.isFinite(u)&&Number.isFinite(v)).toBe(true);
      expect(v).toBeGreaterThanOrEqual(0);expect(v).toBeLessThanOrEqual(1);
      if(v===0||v===1)expect(Math.abs(p.getZ(i))).toBeCloseTo(0.63,6);
      if(p.getY(i)<-0.20){breastVertices++;expect(v).toBeGreaterThan(0.20);expect(v).toBeLessThan(0.80);}
      if(used.has(i))expect(Math.hypot(n.getX(i),n.getY(i),n.getZ(i))).toBeCloseTo(1,5);
    }
    expect(breastVertices).toBeGreaterThan(10);g.dispose();
  });
});
