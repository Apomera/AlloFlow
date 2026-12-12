import {test,expect} from '@playwright/test';
import {GlHarness} from './helpers/stem_gl_harness';
test.use({video:'off'});
// Lakes have a surface in every hunt. Birds used to fly through it to fish 2 to 4.5 m down.
const probes=`window.AlloPostFXEnabled=false;(()=>{const Original=THREE.WebGLRenderer;THREE.WebGLRenderer=function(options){const renderer=new Original({...options,preserveDrawingBuffer:true}),render=renderer.render.bind(renderer);window.huntRenderer=renderer;renderer.render=function(scene,camera){window.huntScene=scene;window.huntCamera=camera;if(window.skipGroundRender)return;return render(scene,camera);};return renderer;};})();`;
const SIM="document.querySelector('[data-raptor-canvas]')?._rhSnapshot";
const session=(mission:string,species:string)=>({raptorHunt:{activeSection:'hunt',selectedSpecies:species,activeMission:mission,flightSession:{speciesId:species,missionId:mission},huntTutorialDismissed:true,graphicsQuality:'low'}});
const stepped=()=>{
  let time=1000,id=1,seed=731;const frames=new Map<number,FrameRequestCallback>();
  Math.random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};performance.now=()=>time;
  window.requestAnimationFrame=cb=>{const next=id++;frames.set(next,cb);return next;};window.cancelAnimationFrame=key=>{frames.delete(key);};
  (window as any).stepHunt=(ms:number)=>{time+=ms;const pending=[...frames.values()];frames.clear();pending.forEach(cb=>cb(time));};
  (window as any).advanceHunt=(ms:number)=>{while(ms>0){const dt=Math.min(ms,50);(window as any).stepHunt(dt);ms-=dt;}};
  const w=window as any;
  w.botHold=(c:any,key:string,on:boolean)=>{w.botKeys=w.botKeys||{};if(!!w.botKeys[key]!==on){w.botKeys[key]=on;c._rhCommand('hold',{key,pressed:on});}};
  w.botPrey=()=>w.huntScene.children.filter((o:any)=>o.children.some((ch:any)=>String(ch.name).startsWith('prey-')));
  w.clearFish=()=>w.botPrey().forEach((f:any,i:number)=>f.position.set(600+i*10,-2,600));
};

test.describe('Raptor lake water surface',()=>{
  test.describe.configure({mode:'serial',timeout:240000});
  const harness=new GlHarness({toolFile:process.env.RAPTOR_SOURCE_E2E||'stem_lab/stem_tool_raptorhunt.js',toolId:'raptorHunt',width:1100,height:900,appStyles:true,probes});
  test.beforeAll(async()=>{await harness.start();});test.afterAll(async()=>{await harness.stop();});test.afterEach(async({page})=>{await harness.destroy(page);});

  test('Free Hunt fish swim in the top metre, where an eagle can reach them',async({page})=>{
    await page.setViewportSize({width:1200,height:900});await page.addInitScript(stepped);
    await harness.mount(page,session('open','baldEagle'),SIM);
    const depths=await page.locator('[data-raptor-canvas]').evaluate((c:any)=>{const w=window as any;w.skipGroundRender=true;w.advanceHunt(400);const d=w.botPrey().filter((f:any)=>f.children.some((ch:any)=>String(ch.name).startsWith('prey-fish'))).map((f:any)=>-1.5-f.position.y);w.skipGroundRender=false;w.stepHunt(25);return d;});
    expect(depths.length).toBeGreaterThan(0);
    for(const d of depths){expect(d).toBeGreaterThan(0.2);expect(d).toBeLessThan(1.1);}
  });

  test('a steep Bald Eagle dive splashes and hauls out instead of flying through the lake',async({page})=>{
    await page.setViewportSize({width:1200,height:900});await page.addInitScript(stepped);
    await harness.mount(page,session('open','baldEagle'),SIM);
    const seen=await page.locator('[data-raptor-canvas]').evaluate((c:any)=>{
      const w=window as any;w.skipGroundRender=true;w.advanceHunt(300);c._rhCommand('environment',{windSpeed:0});w.clearFish();
      // Face the middle of the lake first, so the dive comes down over deep water.
      for(let i=0;i<200;i++){const s=c._rhSnapshot(),b0=Math.atan2(-s.raptorPosition.x,s.raptorPosition.z)-s.headingRadians,b=Math.atan2(Math.sin(b0),Math.cos(b0));if(Math.abs(b)<0.05)break;w.botHold(c,b<0?'a':'d',true);w.stepHunt(50);w.botHold(c,'a',false);w.botHold(c,'d',false);}
      w.botHold(c,'shift',true);let lowest=99,splash=null;
      for(let i=0;i<400;i++){w.stepHunt(50);w.clearFish();const s=c._rhSnapshot();lowest=Math.min(lowest,s.raptorPosition.y);if(s.plunging){splash={speed:s.speedMps,y:s.raptorPosition.y};break;}}
      w.botHold(c,'shift',false);
      for(let i=0;i<90;i++){w.stepHunt(50);w.clearFish();const s=c._rhSnapshot();lowest=Math.min(lowest,s.raptorPosition.y);}
      const after=c._rhSnapshot();w.skipGroundRender=false;w.stepHunt(25);
      return {splash,lowest,after:{y:after.raptorPosition.y,crashed:after.crashed,landed:after.landed,plunging:after.plunging,catches:after.missionCatches}};
    });
    expect(seen.splash).not.toBeNull();expect(seen.splash.speed).toBe(0);
    expect(seen.lowest).toBeGreaterThan(-1.4);
    expect(seen.after.crashed).toBe(false);expect(seen.after.landed).toBe(false);expect(seen.after.plunging).toBe(false);expect(seen.after.y).toBeGreaterThan(1);expect(seen.after.catches).toBe(0);
    expect(await page.evaluate(()=>(window as any).__events.errors)).toEqual([]);
  });

  test('a shallow pass skims the surface, loses speed, and can snatch a fish with Strike',async({page})=>{
    await page.setViewportSize({width:1200,height:900});await page.addInitScript(stepped);
    await harness.mount(page,session('open','baldEagle'),SIM);
    const seen=await page.locator('[data-raptor-canvas]').evaluate((c:any)=>{
      const w=window as any;w.skipGroundRender=true;w.advanceHunt(300);c._rhCommand('environment',{windSpeed:0});w.clearFish();
      // Trim straight down to the water while flying level, so contact is a shallow pass.
      for(let i=0;i<200;i++){const s=c._rhSnapshot(),b0=Math.atan2(-s.raptorPosition.x,s.raptorPosition.z)-s.headingRadians,b=Math.atan2(Math.sin(b0),Math.cos(b0));if(Math.abs(b)<0.05)break;w.botHold(c,b<0?'a':'d',true);w.stepHunt(50);w.botHold(c,'a',false);w.botHold(c,'d',false);}
      w.botHold(c,'q',true);let skim=null;
      for(let i=0;i<500;i++){w.stepHunt(50);w.clearFish();const s=c._rhSnapshot();if(s.raptorPosition.y<0.2){skim=s;break;}}
      w.advanceHunt(600);w.clearFish();const a=c._rhSnapshot();w.advanceHunt(1000);w.clearFish();const b=c._rhSnapshot();
      w.botHold(c,'q',false);
      // A fish half a metre down, three metres ahead.
      const fish=w.botPrey()[0],p=b.raptorPosition,y=b.headingRadians;fish.position.set(p.x+Math.sin(y)*3,-2,p.z-Math.cos(y)*3);
      c._rhCommand('strike');for(let i=0;i<12;i++){fish.position.set(fish.position.x,-2,fish.position.z);w.stepHunt(50);}
      const caught=c._rhSnapshot();w.skipGroundRender=false;w.stepHunt(25);
      return {reached:!!skim,ya:a.raptorPosition.y,yb:b.raptorPosition.y,speedA:a.speedMps,speedB:b.speedMps,plunging:a.plunging||b.plunging,crashed:b.crashed,landed:b.landed,catches:caught.missionCatches};
    });
    expect(seen.reached).toBe(true);expect(seen.plunging).toBe(false);expect(seen.crashed).toBe(false);expect(seen.landed).toBe(false);
    expect(seen.ya).toBeGreaterThan(-0.7);expect(seen.yb).toBeGreaterThan(-0.7);expect(seen.yb).toBeLessThan(0.2);
    expect(seen.speedB).toBeLessThan(seen.speedA);
    expect(seen.catches).toBe(1);
    expect(await page.evaluate(()=>(window as any).__events.errors)).toEqual([]);
  });

  test('keeps water contact in frame and renders the moving bird and ripples in one pass',async({page})=>{
    await page.setViewportSize({width:1200,height:900});await page.addInitScript(stepped);
    await harness.mount(page,session('open','osprey'),SIM);
    const canvas=page.locator('[data-raptor-canvas]');
    const result=await canvas.evaluate((c:any)=>{
      const w=window as any,r=w.huntRenderer,scene=w.huntScene,camera=w.huntCamera;
      const lake=scene.children.find((o:any)=>o.material?.map?.name==='raptor-shore-reflection');
      const bird=scene.getObjectByName('raptor-contour-body').parent;
      const previous=camera.quaternion.clone();
      let peak=0,extension=0,begin=-1,stop=-1,dy=0;
      w.skipGroundRender=true;w.clearFish();c._rhCommand('environment',{windSpeed:0,dayPhase:.43,cloudCover:.18});
      w.advanceHunt(200);w.botHold(c,'s',true);
      for(let i=0;i<145;i++){
        if(i===18)w.botHold(c,'s',false);
        if(i===29)w.botHold(c,'shift',true);
        w.stepHunt(40);
        const s=c._rhSnapshot();
        if(i>50)peak=Math.max(peak,previous.angleTo(camera.quaternion)*180/Math.PI);
        previous.copy(camera.quaternion);
        if(s.plunging&&begin<0){begin=i;extension=s.talonExtension;}
        if(begin>=0&&!s.plunging&&stop<0)stop=i;
        if(begin>=0)dy=Math.max(dy,Math.abs(bird.position.clone().project(camera).y));
        if(stop>=0&&i>=stop+4)break;
      }
      w.skipGroundRender=false;c._rhCommand('pause');
      const uniform=r.properties.get(lake.material).uniforms;
      const entry=uniform.rhWaterEntry.value,lift=uniform.rhWaterLift.value;
      const saved=lake.onBeforeRender,oldEntry=entry.w,oldLift=lift.w;
      const gl=r.getContext(),calls:number[]=[];
      function pixels(){
        r.render(scene,camera);
        const a=new Uint8Array(c.width*c.height*4);
        gl.readPixels(0,0,c.width,c.height,gl.RGBA,gl.UNSIGNED_BYTE,a);
        calls.push(r.info.render.calls);return a;
      }
      function changes(a:Uint8Array,b:Uint8Array){
        let count=0;for(let i=1;i<a.length;i+=4)if(Math.abs(a[i]-b[i])>2)count++;
        return count;
      }
      try{
        const all=pixels(),time=uniform.rhWaterTime.value;
        w.stepHunt(4000);
        const held=pixels(),frozen=uniform.rhWaterTime.value;
        entry.w=lift.w=0;const noFoam=pixels();
        lake.onBeforeRender=()=>{uniform.rhLakeBird.value[0].y=1000;};
        const noBird=pixels();
        return {peak,extension,begin,stop,dy,calls,oldEntry,oldLift,time,frozen,
          stable:changes(all,held),ripples:changes(all,noFoam),shadow:changes(noFoam,noBird),
          anchorDelta:Math.hypot(entry.x-lift.x,entry.y-lift.y)};
      }finally{
        entry.w=oldEntry;lift.w=oldLift;lake.onBeforeRender=saved;r.render(scene,camera);
      }
    });
    expect(result.begin).toBeGreaterThan(0);expect(result.stop).toBeGreaterThan(result.begin);
    expect(result.extension).toBeGreaterThan(.95);expect(result.peak).toBeLessThan(7);
    expect(result.dy).toBeLessThan(.4);expect(result.anchorDelta).toBeLessThan(.001);
    expect(result.oldEntry).toBeGreaterThan(0);expect(result.oldLift).toBeGreaterThan(0);
    expect(result.ripples).toBeGreaterThan(200);expect(result.shadow).toBeGreaterThan(40);
    expect(result.frozen).toBe(result.time);expect(result.stable).toBe(0);
    expect(new Set(result.calls).size).toBe(1);
    await page.emulateMedia({reducedMotion:'reduce'});
    await expect.poll(()=>canvas.evaluate(()=>{
      const w=window as any,lake=w.huntScene.children.find((o:any)=>o.material?.map?.name==='raptor-shore-reflection');
      const u=w.huntRenderer.properties.get(lake.material).uniforms;
      return [u.rhWaterEntry.value.w,u.rhWaterLift.value.w];
    })).toEqual([0,0]);
    expect(await page.evaluate(()=>(window as any).__events.errors)).toEqual([]);
  });

  test('a Free Hunt Osprey plunges feet first and takes a fish it lands on',async({page})=>{
    await page.setViewportSize({width:1200,height:900});await page.addInitScript(stepped);
    await harness.mount(page,session('open','osprey'),SIM);
    const seen=await page.locator('[data-raptor-canvas]').evaluate((c:any)=>{
      const w=window as any;w.skipGroundRender=true;w.advanceHunt(300);c._rhCommand('environment',{windSpeed:0});
      const fish=w.botPrey();
      // Keep one fish 0.5 m down directly under the bird's path, so the plunge lands on it.
      const keep=()=>{const s=c._rhSnapshot(),p=s.raptorPosition,y=s.headingRadians,ahead=Math.max(0,(p.y+1.5)*0.6);fish.forEach((f:any,i:number)=>{if(i===0)f.position.set(p.x+Math.sin(y)*ahead,-2,p.z-Math.cos(y)*ahead);else f.position.set(600+i*10,-2,600);});};
      for(let i=0;i<200;i++){const s=c._rhSnapshot(),b0=Math.atan2(-s.raptorPosition.x,s.raptorPosition.z)-s.headingRadians,b=Math.atan2(Math.sin(b0),Math.cos(b0));if(Math.abs(b)<0.05)break;w.botHold(c,b<0?'a':'d',true);w.stepHunt(50);w.botHold(c,'a',false);w.botHold(c,'d',false);}
      w.botHold(c,'shift',true);let plunged=null;
      for(let i=0;i<400;i++){keep();w.stepHunt(50);const s=c._rhSnapshot();if(s.plunging){plunged=s;break;}}
      w.botHold(c,'shift',false);const end=c._rhSnapshot();w.skipGroundRender=false;w.stepHunt(25);
      return {plunged:!!plunged,catches:end.missionCatches,dives:end.fishDives,crashed:end.crashed};
    });
    expect(seen.plunged).toBe(true);expect(seen.dives).toBe(1);expect(seen.catches).toBe(1);expect(seen.crashed).toBe(false);
    expect(await page.evaluate(()=>(window as any).__events.errors)).toEqual([]);
  });
});
