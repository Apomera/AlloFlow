import {test,expect} from '@playwright/test';
import {mkdirSync} from 'node:fs';
import {resolve} from 'node:path';
import {GlHarness} from './helpers/stem_gl_harness';

test.use({video:'off'});
const output=process.env.RAPTOR_LANDSCAPE_SCREENSHOTS||resolve('scratch/raptor-landscape-review');
const probes=`window.AlloPostFXEnabled=false;(()=>{const Original=THREE.WebGLRenderer;THREE.WebGLRenderer=function(options){const r=new Original({...options,preserveDrawingBuffer:true}),render=r.render.bind(r);window.landscapeRenderer=r;r.render=function(scene,camera){
      if(!window.fullGround&&scene.getObjectByName('raptor-ground-rocks')){
        window.fullGround=['raptor-ground-scrub','raptor-ground-rocks','raptor-meadow-grass'].map(name=>scene.getObjectByName(name)).filter(o=>o&&o.count).map(o=>({
          o,count:o.count,poses:o.instanceMatrix.array.slice(),tints:o.instanceColor.array.slice()
        }));
      }
      window.landscapeScene=scene;window.landscapeCamera=camera;return render(scene,camera);
    };return r;};})();`;

test.describe('Raptor landscape atmosphere',()=>{
  test.describe.configure({timeout:240000});
  const harness=new GlHarness({toolFile:'stem_lab/stem_tool_raptorhunt.js',toolId:'raptorHunt',width:880,height:620,appStyles:true,probes});
  test.beforeAll(async()=>{mkdirSync(output,{recursive:true});await harness.start();});
  test.afterAll(async()=>{await harness.stop();});
  test.afterEach(async({page})=>{await harness.destroy(page);});
  test.beforeEach(async({page})=>{
    await page.addInitScript(()=>{
      let time=1000,id=1,seed=731;const frames=new Map<number,FrameRequestCallback>();
      Math.random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};performance.now=()=>time;
      window.requestAnimationFrame=cb=>{const next=id++;frames.set(next,cb);return next;};window.cancelAnimationFrame=key=>{frames.delete(key);};
      (window as any).stepLandscape=(ms:number)=>{time+=ms;const pending=[...frames.values()];frames.clear();pending.forEach(cb=>cb(time));};
    });
  });
  test('follows sunlight across a real hillside without a shadow map or extra ground pass',async({page})=>{
    const errors:string[]=[];
    page.on('pageerror',error=>errors.push(error.message));
    page.on('console',m=>{if(m.type()==='error'&&/shader|WebGL|GL_INVALID|INVALID_OPERATION/i.test(m.text()))errors.push(m.text());});
    await harness.mount(page,{raptorHunt:{activeSection:'hunt',selectedSpecies:'peregrine',activeMission:'open',
      flightSession:{speciesId:'peregrine',missionId:'open'},graphicsQuality:'low',focusSlowmo:false,huntTutorialDismissed:true}},
      "document.querySelector('[data-raptor-canvas]')?._rhSnapshot");
    const samples=await page.locator('[data-raptor-canvas]').evaluate((c:any)=>{
      const w=window as any,T=w.THREE,r=w.landscapeRenderer,scene=w.landscapeScene;
      const land=scene.children.find((o:any)=>o.material?.aoMap?.name==='raptor-canopy-occlusion');
      const map=land.material.aoMap,ctx=map.image.getContext('2d'),width=map.image.width;
      const trunks=scene.getObjectByName('instanced-forest-trunks'),matrix=new T.Matrix4();
      const original=ctx.getImageData(0,0,width,width);
      const roots=Array.from({length:trunks.count},(_,i)=>{
        trunks.getMatrixAt(i,matrix);const {x,y,z}=new T.Vector3().setFromMatrixPosition(matrix);
        const pix=4*(Math.floor((z/800+.5)*width)*width+Math.floor((x/800+.5)*width));
        return {x,y,z,height:48*(1-original.data[pix+1]/255),red:original.data[pix]};
      });
      const isolated=roots.filter(t=>t.height>=9&&Math.abs(t.x)<325&&Math.abs(t.z)<325).map(t=>({
        ...t,space:Math.min(...roots.filter(u=>u!==t).map(u=>Math.hypot(t.x-u.x,t.z-u.z)))
      })).sort((a,b)=>Math.min(b.space,45)*b.height-Math.min(a.space,45)*a.height)[0];
      // Render the same piece of real ground with and without the green
      // channel. This isolates the shadow from the day/night light changes.
      const clear=ctx.getImageData(0,0,width,width);
      for(let i=1;i<clear.data.length;i+=4)clear.data[i]=255;
      const camera=new T.OrthographicCamera(-30,30,30,-30,.2,500);
      camera.position.set(isolated.x,isolated.y+115,isolated.z);
      camera.up.set(0,0,-1);camera.lookAt(isolated.x,isolated.y,isolated.z);
      const pixels=document.createElement('canvas');pixels.width=pixels.height=196;
      const grid=pixels.getContext('2d',{willReadFrequently:true})!;
      function sample(){
        r.render(scene,camera);grid.drawImage(c,0,0,196,196);
        return grid.getImageData(0,0,196,196).data;
      }
      const shifts=[];
      for(const phase of [.35,.5,.65,.98]){
        c._rhCommand('environment',{windSpeed:0,cloudCover:.06,dayPhase:phase});w.stepLandscape(50);
        const hidden=scene.children.filter((o:any)=>o.visible&&o!==land&&!o.isLight);
        hidden.forEach((o:any)=>o.visible=false);
        const withShade=sample(),calls=r.info.render.calls;
        ctx.putImageData(clear,0,0);map.needsUpdate=true;
        const bare=sample();ctx.putImageData(original,0,0);map.needsUpdate=true;
        hidden.forEach((o:any)=>o.visible=true);
        let mass=0,x=0,z=0;
        for(let i=0;i<bare.length;i+=4){
          const dx=((i/4)%196+.5-98)*60/196,dz=(Math.floor(i/784)+.5-98)*60/196;
          if(dx*dx+dz*dz>Math.min(isolated.space*.58,25)**2)continue;
          const d=Math.max(0,bare[i+1]-withShade[i+1]-1);
          mass+=d;x+=d*dx;z+=d*dz;
        }
        shifts.push({mass,x:x/Math.max(1,mass),z:z/Math.max(1,mass),calls});
      }
      return {shadowMap:r.shadowMap.enabled,isolated,shifts};
    });
    expect(samples.shadowMap).toBe(false);
    expect(samples.isolated.red).toBeLessThan(180);
    expect(samples.isolated.height).toBeGreaterThan(9);
    const [morning,noon,evening,night]=samples.shifts;
    for(const sun of [morning,noon,evening]){
      expect(sun.calls).toBe(1);expect(sun.mass).toBeGreaterThan(500);
      expect(sun.z).toBeLessThan(-.5);
    }
    expect(morning.x).toBeLessThan(-1);expect(evening.x).toBeGreaterThan(1);
    expect(Math.abs(noon.x)).toBeLessThan(1);
    expect(night.mass).toBe(0);
    expect(errors).toEqual([]);
  });
  test('keeps every distant bird in one draw and leaves the approach flock intact',async({page})=>{
    const errors:string[]=[];
    page.on('pageerror',error=>errors.push(error.message));
    page.on('console',m=>{if(m.type()==='error'&&/shader|WebGL|GL_INVALID|INVALID_OPERATION/i.test(m.text()))errors.push(m.text());});
    await harness.mount(page,{raptorHunt:{activeSection:'hunt',selectedSpecies:'peregrine',activeMission:'highStoop',
      flightSession:{speciesId:'peregrine',missionId:'highStoop'},graphicsQuality:'low',focusSlowmo:false,huntTutorialDismissed:true}},
      "document.querySelector('[data-raptor-canvas]')?._rhSnapshot");
    const report=await page.locator('[data-raptor-canvas]').evaluate((c:any)=>{
      const w=window as any,r=w.landscapeRenderer,scene=w.landscapeScene,T=w.THREE,render=r.render;
      const groups=scene.children.filter((m:any)=>m.name==='raptor-valley-flock');
      if(groups.length!==1)throw Error('Expected a single background flock, got '+groups.length);
      const pool=groups[0],birds=scene.children.flatMap((o:any)=>o.children.filter((m:any)=>m.name.startsWith('prey-bird-')));
      c._rhCommand('environment',{windSpeed:0,dayPhase:.43,cloudCover:.18});
      c._rhCommand('hold',{key:'shift',pressed:true});
      // Advance to the dive without drawing the intermediate frames.
      r.render=()=>{};
      for(let i=0;i<80;i++)w.stepLandscape(40);
      let passes=0,instances=0,hidden=0,high=0,peak=0,calls=0,unbatched=0;
      const pose=new T.Matrix4(),point=new T.Vector3(),center=new T.Vector3();
      pool.onBeforeRender=()=>{passes++;};
      r.render=(target:any,camera:any)=>{
        render.call(r,target,camera);
        calls=r.info.render.calls;
        instances=pool.count;
        const saved=birds.filter((m:any)=>!m.visible);
        hidden=saved.length;
        high=birds.filter((m:any)=>m.parent.position.y>300&&m.visible).length;
        for(const bird of saved){
          bird.getWorldPosition(center);
          let best=Infinity;
          for(let j=0;j<pool.count;j++){
            pool.getMatrixAt(j,pose);
            best=Math.min(best,point.setFromMatrixPosition(pose).distanceTo(center));
          }
          peak=Math.max(peak,best);
        }
        // Draw the identical pose once with every full model for comparison.
        saved.forEach((m:any)=>{m.visible=true;});pool.visible=false;
        render.call(r,target,camera);unbatched=r.info.render.calls;
        saved.forEach((m:any)=>{m.visible=false;});pool.visible=true;
      };
      try{w.stepLandscape(40);}finally{r.render=render;pool.onBeforeRender=()=>{};}
      const restored=birds.every((m:any)=>m.visible)&&!pool.visible;
      c._rhCommand('pause');
      const clock=c._rhSnapshot().motionTimeMs;
      c._rhCommand('scenic',true);c._rhCommand('scenicAngle','front');w.stepLandscape(400);
      return {passes,instances,hidden,high,peak,calls,unbatched,restored,
        paused:c._rhSnapshot().motionTimeMs===clock,clean:birds.every((m:any)=>m.visible)&&!pool.visible};
    });
    expect(errors).toEqual([]);
    expect(report).toMatchObject({passes:1,high:6,paused:true,restored:true,clean:true});
    expect(report.instances).toBeGreaterThan(0);
    expect(report.instances).toBe(report.hidden);
    expect(report.peak).toBeLessThan(.0001);
    expect(report.unbatched-report.calls).toBeGreaterThan(report.instances);
  });
  for(const model of [
    {label:'day-cliffs',species:'peregrine',width:880,quality:'high',phase:.44,cloud:.18},
    {label:'night-forest-mobile',species:'greatHorned',width:320,quality:'low',phase:.93,cloud:.18},
    {label:'snowy-tundra',species:'snowyOwl',width:880,quality:'balanced',phase:.44,cloud:.4},
    {label:'dusk-lake',species:'osprey',width:880,quality:'high',phase:.735,cloud:.6}
  ])test(`renders depth and restrained foliage light in ${model.label}`,async({page},testInfo)=>{
    const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
    page.on('console',m=>{if(m.type()==='error'&&/shader|WebGL|GL_INVALID|INVALID_OPERATION/i.test(m.text()))errors.push(m.text());});
    await page.setViewportSize({width:model.width===320?360:960,height:1100});
    await harness.mount(page,{raptorHunt:{activeSection:'hunt',selectedSpecies:model.species,activeMission:'open',flightSession:{speciesId:model.species,missionId:'open'},huntTutorialDismissed:true,graphicsQuality:model.quality,focusSlowmo:false}},"document.querySelector('[data-raptor-canvas]')?._rhSnapshot");
    if(model.width===320)await page.addStyleTag({content:'#wrap{width:320px}'});
    const canvas=page.locator('[data-raptor-canvas]'),stage=page.locator('[data-raptor-flight-stage]');
    // The frozen animation clock needs the asynchronous resize to finish before
    // the manual render; otherwise a later resize clears the captured canvas.
    await expect.poll(()=>canvas.evaluate((c:any)=>{
      const w=window as any,size=w.landscapeRenderer.getSize(new w.THREE.Vector2());
      return Math.abs(size.x-c.clientWidth)<2&&Math.abs(size.y-c.clientHeight)<2;
    })).toBe(true);
    const state=await canvas.evaluate((c:any,model)=>{
      const w=window as any;c._rhCommand('environment',{windSpeed:0,dayPhase:model.phase,cloudCover:model.cloud});
      for(let i=0;i<8;i++)w.stepLandscape(25);
      const scene=w.landscapeScene,r=w.landscapeRenderer,materials=new Set<any>();
      scene.traverse((o:any)=>{if(o.material)(Array.isArray(o.material)?o.material:[o.material]).forEach((m:any)=>materials.add(m));});
      w.aerialMaterials=[...materials].filter(m=>m.userData.aerialStrength);
      w.leafMaterials=[...materials].filter(m=>m.userData.foliageTransmission);
      w.paintLandscape=()=>r.render(scene,w.landscapeCamera);
      w.setLandscape=(aerial:number,foliage:number)=>{w.aerialMaterials[0].userData.aerialStrength.value=aerial;w.leafMaterials[0].userData.foliageTransmission.value=foliage;w.paintLandscape();};
      const copy=document.createElement('canvas');copy.width=c.width;copy.height=c.height;const ctx=copy.getContext('2d')!;
      w.captureLandscape=()=>{ctx.drawImage(c,0,0);return ctx.getImageData(0,0,c.width,c.height).data;};
      w.diffLandscape=(a:Uint8Array,b:Uint8Array)=>{let changed=0,max=0;for(let i=0;i<a.length;i+=4){const delta=Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2]);if(delta>3)changed++;max=Math.max(max,delta);}return {changed,max};};
      w.resourcesLandscape=()=>({calls:r.info.render.calls,textures:r.info.memory.textures,geometries:r.info.memory.geometries,programs:r.info.programs.length});
      w.paintLandscape();
      return {aerial:w.aerialMaterials.filter((m:any)=>m.userData.aerialCompiled).length,foliage:w.leafMaterials.filter((m:any)=>m.userData.transmissionCompiled).length,snapshot:c._rhSnapshot()};
    },model);
    expect(errors).toEqual([]);expect(state.aerial).toBeGreaterThan(5);expect(state.foliage).toBeGreaterThan(0);
    const seam=await canvas.evaluate(()=>{
      const w=window as any,T=w.THREE,scene=w.landscapeScene;
      const land=scene.children.find((o:any)=>o.material?.aoMap?.name==='raptor-canopy-occlusion');
      const apron=scene.getObjectByName('raptor-distant-ground');
      const a=land.geometry.attributes,b=apron.geometry.attributes,n=land.geometry.parameters.widthSegments;
      const p=new T.Vector3(),q=new T.Vector3();
      let gap=0,normal=0,color=0;
      for(let i=0;i<n*4;i++){
        q.fromBufferAttribute(b.position,i);
        const j=Math.round((q.x+400)*n/800)+(n+1)*Math.round((q.z+400)*n/800);
        gap=Math.max(gap,p.fromBufferAttribute(a.position,j).applyMatrix4(land.matrixWorld).distanceTo(q));
        normal=Math.max(normal,p.fromBufferAttribute(a.normal,j).transformDirection(land.matrixWorld).distanceTo(q.fromBufferAttribute(b.normal,i)));
        color=Math.max(color,p.fromBufferAttribute(a.color,j).distanceTo(q.fromBufferAttribute(b.color,i)));
      }
      let nearest=Infinity,bluffHeight=0;
      for(let i=n*4;i<b.position.count;i++){
        q.fromBufferAttribute(b.position,i);
        nearest=Math.min(nearest,Math.max(Math.abs(q.x),Math.abs(q.z)));
        if(q.x>-600&&q.x<-400&&Math.abs(q.z)<275)bluffHeight=Math.max(bluffHeight,q.y);
      }
      const grain=land.material.map;
      const shaders=[land,apron].map(mesh=>{
        const shader={...T.ShaderLib.standard,uniforms:{}};
        mesh.material.onBeforeCompile(shader,w.landscapeRenderer);
        return shader;
      });
      const sharedGrain=shaders.every(s=>s.uniforms.rhGrain?.value===grain&&s.fragmentShader.includes('texture2D(rhGrain,'));
      const pixels=grain.image.getContext('2d').getImageData(0,0,grain.image.width,grain.image.height).data;
      let darkest=255,lightest=0,opaque=true;
      for(let i=0;i<pixels.length;i+=4){
        darkest=Math.min(darkest,pixels[i]);lightest=Math.max(lightest,pixels[i]);
        if(pixels[i+3]!==255)opaque=false;
      }
      return {gap,normal,color,nearest,bluffHeight,sharedGrain,opaque,grainRange:lightest-darkest};
    });
    expect(seam.sharedGrain).toBe(true);expect(seam.opaque).toBe(true);expect(seam.grainRange).toBeGreaterThan(120);
    expect(seam.gap).toBeLessThan(.00001);
    expect(seam.normal).toBeLessThan(.00001);
    expect(seam.color).toBe(0);
    expect(seam.nearest).toBeGreaterThan(400);
    if(model.label==='day-cliffs')expect(seam.bluffHeight).toBeGreaterThan(70);
    await stage.screenshot({path:resolve(output,model.label+'-play.png'),timeout:90000});
    const coverage=await canvas.evaluate(()=>{
      const pixels=(window as any).captureLandscape();let visible=0;
      for(let i=0;i<pixels.length;i+=4)if(pixels[i]+pixels[i+1]+pixels[i+2]>3)visible++;
      return visible/(pixels.length/4);
    });
    expect(coverage).toBeGreaterThan(.2);
    await canvas.evaluate((c:any)=>{c._rhCommand('scenic',true);(window as any).paintLandscape();});
    await stage.screenshot({path:resolve(output,model.label+'-after.png'),timeout:90000});
    const rendered=await canvas.evaluate((c:any)=>{
      const w=window as any,before=c._rhSnapshot(),on=w.captureLandscape(),resources=w.resourcesLandscape();
      w.setLandscape(0,1);const haze=w.diffLandscape(on,w.captureLandscape());
      w.setLandscape(1,0);const foliage=w.diffLandscape(on,w.captureLandscape());
      w.setLandscape(0,0);const combined=w.diffLandscape(on,w.captureLandscape());
      const bird=w.landscapeScene.getObjectByName('raptor-head-rig').parent;let birdAffected=false;
      bird.traverse((o:any)=>{if(o.material?.userData.aerialStrength||o.material?.userData.foliageTransmission)birdAffected=true;});
      return {haze,foliage,combined,resources,afterResources:w.resourcesLandscape(),birdAffected,before,after:c._rhSnapshot()};
    });
    await stage.screenshot({path:resolve(output,model.label+'-before.png'),timeout:90000});
    await canvas.evaluate(()=>{(window as any).setLandscape(1,1);});
    await testInfo.attach('landscape-render-comparison',{body:JSON.stringify(rendered),contentType:'application/json'});
    expect(rendered.haze.changed).toBeGreaterThan(100);
    if(model.phase>.8)expect(rendered.foliage.changed).toBe(0);
    else expect(rendered.foliage.changed).toBeGreaterThan(5);
    expect(rendered.resources).toEqual(rendered.afterResources);expect(rendered.birdAffected).toBe(false);
    expect(rendered.before.raptorPosition).toEqual(rendered.after.raptorPosition);
    expect(rendered.before.missionCatches).toBe(rendered.after.missionCatches);
    const paused=await canvas.evaluate((c:any)=>{
      const w=window as any;c._rhCommand('scenic',false);c._rhCommand('pause');w.stepLandscape(25);
      const before=c._rhSnapshot(),pixels=w.captureLandscape(),resources=w.resourcesLandscape();
      w.stepLandscape(60000);return {before,after:c._rhSnapshot(),pixels:w.diffLandscape(pixels,w.captureLandscape()),resources,afterResources:w.resourcesLandscape()};
    });
    expect(paused.before.motionTimeMs).toBe(paused.after.motionTimeMs);
    expect(paused.pixels.changed).toBe(0);expect(paused.resources).toEqual(paused.afterResources);
    await page.emulateMedia({reducedMotion:'reduce'});
    await expect.poll(()=>canvas.evaluate((c:any)=>c._rhSnapshot().reducedMotion)).toBe(true);
    const weather=await canvas.evaluate((c:any)=>{
      const w=window as any,before=c._rhSnapshot(),color=w.aerialMaterials[0].userData.aerialZenith.value.toArray();
      c._rhCommand('environment',{dayPhase:.5,cloudCover:1});w.stepLandscape(25);
      const after=c._rhSnapshot();return {color,afterColor:w.aerialMaterials[0].userData.aerialZenith.value.toArray(),before,after};
    });
    expect(weather.afterColor).not.toEqual(weather.color);expect(weather.after.raptorPosition).toEqual(weather.before.raptorPosition);
    if(model.label==='day-cliffs'){
      const frames=await canvas.evaluate((c:any)=>{
        const w=window as any,scene=w.landscapeScene,r=w.landscapeRenderer,main=w.landscapeCamera;
        const full=w.fullGround,compact=scene.onBeforeRender;
        const restore=(state:any[])=>{
          for(const {o,count,poses,tints} of state){
            o.count=count;o.instanceMatrix.array.set(poses);o.instanceColor.array.set(tints);
            o.instanceMatrix.updateRange.count=o.instanceColor.updateRange.count=-1;
            o.instanceMatrix.needsUpdate=o.instanceColor.needsUpdate=true;
          }
        };
        function compare(view:any){
          r.render(scene,view);
          const image=w.captureLandscape(),triangles=r.info.render.triangles;
          const packed=full.map(({o}:any)=>({o,count:o.count,poses:o.instanceMatrix.array.slice(),tints:o.instanceColor.array.slice()}));
          try{
            // Draw every tuft, rock and shrub from the same camera and pose.
            scene.onBeforeRender=()=>{};restore(full);r.render(scene,view);
            const all=w.captureLandscape();let changes=0;
            for(let i=0;i<image.length;i++)if(image[i]!==all[i])changes++;
            return {changes,triangles,unculled:r.info.render.triangles};
          }finally{
            scene.onBeforeRender=compact;restore(packed);
          }
        }
        c._rhCommand('environment',{windSpeed:15,windDir:.56});w.stepLandscape(50);
        const side=main.clone();
        side.position.set(3,14,23);side.rotation.set(-.18,.25,.21,'YXZ');
        const results=[compare(main),compare(side)];
        // Travel and rotate just inside the cached view's guard band.
        side.position.x+=18;side.rotation.y+=.058;results.push(compare(side));
        side.position.set(87,330,135);side.rotation.set(-1.31,0,0,'YXZ');
        side.fov=58;side.updateProjectionMatrix();
        results.push(compare(side),compare(main));
        return results;
      });
      for(const frame of frames){
        expect(frame.changes).toBe(0);
        expect(frame.triangles).toBeLessThan(frame.unculled);
      }
    }
    if(model.label==='day-cliffs'){
      const result=await canvas.evaluate((c:any)=>{
        const w=window as any,T=w.THREE,scene=w.landscapeScene,r=w.landscapeRenderer;
        const terrain=scene.children.find((o:any)=>o.material?.aoMap?.name==='raptor-canopy-occlusion');
        const grass=scene.getObjectByName('raptor-meadow-grass');
        // Probe both sides of 4096 cell edges with the actual ground shader.
        const shader={...T.ShaderLib.standard,uniforms:{}};
        terrain.material.onBeforeCompile(shader,r);
        const f=shader.fragmentShader;
        const noise=f.slice(f.indexOf('varying vec3 vRhWorld;'),f.indexOf('float rhFbm('));
        const material=new T.ShaderMaterial({
          vertexShader:'varying vec3 vRhWorld; void main(){vRhWorld=position;gl_Position=vec4(position,1.0);}',
          fragmentShader:noise+`
            void main(){
              vec2 p=floor(gl_FragCoord.xy)-vec2(32.0);
              vec2 a=vec2(0.00025,0.0), b=vec2(0.0,0.00025);
              float dx=abs(rhNoise(p-a)-rhNoise(p+a));
              float dy=abs(rhNoise(p-b)-rhNoise(p+b));
              gl_FragColor=vec4(dx,dy,rhNoise(p),1.0);
            }`
        });
        const tile=new T.Mesh(new T.PlaneGeometry(2,2),material),probe=new T.Scene();
        tile.frustumCulled=false;probe.add(tile);
        const target=new T.WebGLRenderTarget(64,64),previous=r.getRenderTarget();
        const pixels=new Uint8Array(64*64*4);
        try{
          r.setRenderTarget(target);r.render(probe,new T.Camera());
          r.readRenderTargetPixels(target,0,0,64,64,pixels);
        }finally{
          r.setRenderTarget(previous);target.dispose();tile.geometry.dispose();material.dispose();
        }
        let jump=0,low=255,high=0;
        for(let i=0;i<pixels.length;i+=4){
          jump=Math.max(jump,pixels[i],pixels[i+1]);
          low=Math.min(low,pixels[i+2]);high=Math.max(high,pixels[i+2]);
        }
        return {jump,range:high-low,active:grass.count,total:c._rhSnapshot().meadowClumpCount};
      });
      expect(result.jump).toBeLessThanOrEqual(1);
      expect(result.range).toBeGreaterThan(200);
      expect(result.active).toBeGreaterThan(0);
      expect(result.active).toBeLessThan(result.total);
    }
    expect(errors).toEqual([]);expect(await page.evaluate(()=>(window as any).__events.errors)).toEqual([]);
  });
});
