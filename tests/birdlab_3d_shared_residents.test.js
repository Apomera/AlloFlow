import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import { describe, it, expect, vi } from 'vitest';
// Whole-course bird simulations; 5 s is too tight when the suite runs in parallel.
vi.setConfig({ testTimeout: 20_000 });
const THREE=createRequire(import.meta.url)('../vendor/three-r128/three.min.js');
function fixture(quality='high') {
  const local={},scene=new THREE.Scene();
  for(const file of ['avian_woodland_birds.js','birdlab_3d_wildlife.js'])new Function('window',readFileSync('stem_lab/'+file,'utf8'))(local);
  const calls=[],create=local.AvianWoodlandBirds.create;
  local.AvianWoodlandBirds.create=(three,id,options)=>{calls.push([id,options.quality]);return create(three,id,options);};
  return {scene,calls,wildlife:local.BirdLab3DWildlife.create(THREE,scene,{quality,groundHeight:(x,z)=>x*.018-z*.012})};
}
function transforms(root){const out=[];root.traverse(o=>out.push(...o.position.toArray(),...o.quaternion.toArray()));return out;}
describe('BirdLab shared woodland residents',()=>{
  it.each(['high','low'])('instantiates all shared species, exposes focus targets and preserves original neighbors (%s)',quality=>{
    const {wildlife,calls}=fixture(quality);
    try{
      // New residents are appended, so earlier species keep their seeds.
      const shared=['mourningDove','grouse','blueJay','northernCardinal','darkEyedJunco','tuftedTitmouse','easternTowhee','americanGoldfinch','easternBluebird','whiteThroatedSparrow','chippingSparrow','americanTreeSparrow','hermitThrush','purpleFinch'];
      // The American tree sparrow is built with the rest but is away until winter.
      const present=shared.filter(id=>id!=='americanTreeSparrow');
      // The robin and chickadee lead, built from their factory species. Second robin
      // and cardinal models, the spring rival males, come last and are never subjects.
      expect(calls).toEqual(['americanRobin','blackCappedChickadee',...shared,'americanRobin','northernCardinal'].map(id=>[id,quality]));
      expect(wildlife.isShared('robin')).toBe(true);expect(wildlife.isShared('chickadee')).toBe(true);
      expect(wildlife.snapshot().map(b=>b.id)).toEqual(['robin','chickadee',...present]);
      expect(wildlife.getFocus('americanTreeSparrow',new THREE.Vector3())).toBeNull();
      for(const id of present){
        const focus=new THREE.Vector3();expect(wildlife.getFocus(id,focus)).toBe(focus);expect(focus.toArray().every(Number.isFinite)).toBe(true);
        const bird=wildlife.snapshot().find(b=>b.id===id);expect(bird.scientificName).toBe({grouse:'Bonasa umbellus',mourningDove:'Zenaida macroura',blueJay:'Cyanocitta cristata',northernCardinal:'Cardinalis cardinalis',
          darkEyedJunco:'Junco hyemalis',tuftedTitmouse:'Baeolophus bicolor',easternTowhee:'Pipilo erythrophthalmus',
          americanGoldfinch:'Spinus tristis',easternBluebird:'Sialia sialis',whiteThroatedSparrow:'Zonotrichia albicollis',
          chippingSparrow:'Spizella passerina',hermitThrush:'Catharus guttatus',purpleFinch:'Haemorhous purpureus'}[id]);
      }
    }finally{wildlife.dispose();}
  });
  it('supports reversible observation seeks and continuous repeated courses for both species',()=>{
    const {wildlife}=fixture('low'),epsilon=1e-5;
    try{
      for(const time of [0,4.9,8.53,10.53,12.7,18.55,31.1,35.2,43.999]){
        wildlife.update(time);const expected=transforms(wildlife.root),observed=wildlife.snapshot();
        wildlife.update(time+19);wildlife.update(time);expect(transforms(wildlife.root)).toEqual(expected);expect(wildlife.snapshot()).toEqual(observed);
        wildlife.update(time+44);expect(Math.max(...transforms(wildlife.root).map((v,i)=>Math.abs(v-expected[i])))).toBeLessThan(1e-10);
      }
      for(const t of [0,3.8,6.2,5,8.2,11.92,12,12.16,13.26,13.4,13.52,17.92,18,18.16,18.96,19.1,19.22,21,23.5,25,28,29.5,31.1,34,35.2,44]){
        wildlife.update(t-epsilon);const a=transforms(wildlife.root);
        wildlife.update(t);const b=transforms(wildlife.root);
        wildlife.update(t+epsilon);const c=transforms(wildlife.root);
        expect(Math.max(...b.map((v,i)=>Math.abs(v-a[i]))),`position at ${t}`).toBeLessThan(.002);
        expect(Math.max(...b.map((v,i)=>Math.abs(c[i]-2*v+a[i])/epsilon)),`velocity at ${t}`).toBeLessThan(.08);
      }
    }finally{wildlife.dispose();}
  });
  it('shows species-specific foraging and short flights within the woodland clearing',()=>{
    const {wildlife}=fixture('low');
    try{
      for(const [id,feed,flight] of [['mourningDove',8.53,12.7],['grouse',10.53,18.55],['blueJay',10.8,15.9]]){
        wildlife.update(feed);expect(wildlife.snapshot().find(b=>b.id===id).behavior).toBe('Foraging');
        wildlife.update(flight);const b=wildlife.snapshot().find(b=>b.id===id);expect(b.altitude).toBeGreaterThan(.4);expect(b.altitude).toBeLessThan(.8);
      }
      for(let t=0;t<44;t+=.1){wildlife.update(t);for(const b of wildlife.snapshot().slice(2)){
        expect(b.position.every(Number.isFinite)).toBe(true);expect(Math.hypot(b.position[0],b.position[2])).toBeLessThan(3);
        expect(b.altitude).toBeGreaterThanOrEqual(0);
      }}
    }finally{wildlife.dispose();}
  });
  it('gives the hopping songbirds smooth paired hops, feeding pulses and low flights inside the clearing',()=>{
    const {wildlife}=fixture('low'),epsilon=1e-5;
    const courses={darkEyedJunco:{feed:11.03,flight:17.05,bounds:[3.2,4.5,16.5,17.6,26,27.3,37,38.1]},
      tuftedTitmouse:{feed:9.63,flight:20.8,bounds:[6,7.2,20.2,21.4,28.6,29.8,34.5,35.7]},
      easternTowhee:{feed:6.83,flight:15.1,bounds:[2.6,3.9,14.6,15.6,24.5,25.8,33.5,34.5]},
      americanGoldfinch:{feed:8.63,flight:18.0,bounds:[4.8,6.1,17.4,18.65,27.2,28.5,36,37.25]},
      easternBluebird:{feed:10.93,flight:22.3,bounds:[6.6,7.8,21.6,23,29.6,30.8,38.2,39.6]},
      whiteThroatedSparrow:{feed:6.03,flight:12.97,bounds:[2,3.4,12.4,13.55,23.6,25,32.4,33.6]},
      chippingSparrow:{feed:8.2,flight:16.4,bounds:[3.6,4.9,15.8,16.95,25.2,26.5,35.2,36.35]},
      hermitThrush:{feed:10.5,flight:19.45,bounds:[5.4,6.7,18.8,20.1,27.8,29.1,36.6,37.9]},
      purpleFinch:{feed:6.9,flight:14.0,bounds:[2.2,3.5,13.4,14.6,22.6,23.9,30.8,32.0]}};
    try{
      for(const [id,course] of Object.entries(courses)){
        wildlife.update(course.feed);expect(wildlife.snapshot().find(b=>b.id===id).behavior,id).toBe('Foraging');
        wildlife.update(course.flight);const flying=wildlife.snapshot().find(b=>b.id===id);
        expect(flying.altitude,id).toBeGreaterThan(.25);expect(flying.altitude,id).toBeLessThan(.6);
        // The first ground move is a pair of two-footed hops, not a walk.
        let hopping=0;for(let t=course.bounds[0];t<course.bounds[1];t+=.02){wildlife.update(t);if(/Hopping/.test(wildlife.snapshot().find(b=>b.id===id).behavior))hopping++;}
        expect(hopping,id).toBeGreaterThan(10);
        for(const t of course.bounds){
          wildlife.update(t-epsilon);const a=transforms(wildlife.root);
          wildlife.update(t);const b=transforms(wildlife.root);
          wildlife.update(t+epsilon);const c=transforms(wildlife.root);
          expect(Math.max(...b.map((v,i)=>Math.abs(v-a[i]))),id+' position at '+t).toBeLessThan(.002);
          expect(Math.max(...b.map((v,i)=>Math.abs(c[i]-2*v+a[i])/epsilon)),id+' velocity at '+t).toBeLessThan(.08);
        }
      }
      // Residents never share a spot on the guided loop.
      for(let t=0;t<44;t+=.25){wildlife.update(t);const birds=wildlife.snapshot();
        for(let i=0;i<birds.length;i++)for(let j=i+1;j<birds.length;j++){
          const d=Math.hypot(birds[i].position[0]-birds[j].position[0],birds[i].position[1]-birds[j].position[1],birds[i].position[2]-birds[j].position[2]);
          expect(d,birds[i].id+' and '+birds[j].id+' at '+t).toBeGreaterThan(.25);
        }}
    }finally{wildlife.dispose();}
  });
  it('keeps the support foot planted through alternating walking steps, including reverse seeks',()=>{
    const {wildlife,scene}=fixture('low'),position=new THREE.Vector3();
    try{
      for(const [id,start,end,steps] of [['mourningDove',3.8,6.2,6],['grouse',5,8.2,6],['blueJay',7,9.4,6]]){
        const bird=scene.getObjectByName('woodland-'+id),feet=[bird.getObjectByName('woodland-left-foot'),bird.getObjectByName('woodland-right-foot')];
        for(let step=0;step<steps;step++){
          const support=feet[1-step%2];let planted;
          for(const fraction of [.18,.42,.77,.42]){
            wildlife.update(start+(end-start)*(step+fraction)/steps);scene.updateMatrixWorld(true);support.getWorldPosition(position);
            if(!planted)planted=position.clone();else expect(position.distanceTo(planted),id+' support foot').toBeLessThan(1e-10);
          }
        }
      }
    }finally{wildlife.dispose();}
  });
  it('joins launch and landing with bounded acceleration instead of a vertical jolt',()=>{
    const {wildlife}=fixture('low'),epsilon=.001;
    try{
      for(const [id,boundaries] of [['mourningDove',[12,13.4,29.5,31.1]],['grouse',[18,19.1,34,35.2]],['blueJay',[15,16.8,32,34]]]){
        for(const boundary of boundaries){
          const values=[];
          for(const step of [-2,-1,0,1,2]){wildlife.update(boundary+step*epsilon);values.push(wildlife.snapshot().find(b=>b.id===id).altitude);}
          const left=(values[2]-2*values[1]+values[0])/(epsilon*epsilon),right=(values[4]-2*values[3]+values[2])/(epsilon*epsilon);
          expect(Math.abs(left-right),id+' vertical acceleration at '+boundary).toBeLessThan(.8);
        }
      }
    }finally{wildlife.dispose();}
  });
  it('releases both shared models once when leaving the observatory',()=>{
    const {wildlife,scene}=fixture('low'),counts=new Map();
    wildlife.root.traverse(o=>{if(o.isMesh)for(const resource of [o.geometry,o.material])if(!counts.has(resource)){counts.set(resource,0);resource.addEventListener('dispose',()=>counts.set(resource,counts.get(resource)+1));}});
    wildlife.dispose();wildlife.dispose();expect(scene.children).not.toContain(wildlife.root);expect([...counts.values()].every(n=>n===1)).toBe(true);
  });
});
