import {test,expect} from '@playwright/test';
import {GlHarness} from './helpers/stem_gl_harness';
test.use({video:'off'});
const probes=`window.AlloPostFXEnabled=false;(()=>{const Original=THREE.WebGLRenderer;THREE.WebGLRenderer=function(options){const renderer=new Original({...options,preserveDrawingBuffer:true}),render=renderer.render.bind(renderer);window.pauseRenderCount=0;renderer.render=function(scene,camera){window.pauseRenderer=renderer;window.pauseScene=scene;window.pauseCamera=camera;window.pauseRenderCount++;return render(scene,camera);};return renderer;};})();`;
test.describe('Raptor paused Scenic view',()=>{
  test.describe.configure({mode:'serial',timeout:180000});
  const harness=new GlHarness({toolFile:'stem_lab/stem_tool_raptorhunt.js',toolId:'raptorHunt',width:880,height:620,appStyles:true,probes});
  test.beforeAll(async()=>{await harness.start();});test.afterAll(async()=>{await harness.stop();});test.afterEach(async({page})=>{await harness.destroy(page);});
  test.beforeEach(async({page})=>{
    await page.addInitScript(()=>{let time=1000,id=1,seed=731;const callbacks=new Map<number,FrameRequestCallback>();Math.random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};performance.now=()=>time;window.requestAnimationFrame=cb=>{const next=id++;callbacks.set(next,cb);return next;};window.cancelAnimationFrame=key=>{callbacks.delete(key);};(window as any).stepControls=(ms:number)=>{time+=ms;const pending=Array.from(callbacks.values());callbacks.clear();pending.forEach(cb=>cb(time));};});
    await harness.mount(page,{raptorHunt:{activeSection:'hunt',selectedSpecies:'redTail',activeMission:'open',flightSession:{speciesId:'redTail',missionId:'open'},huntTutorialDismissed:true,graphicsQuality:'low'}},"document.querySelector('[data-raptor-canvas]')?._rhSnapshot");
  });

  async function prepareTarget(page:any){
    await page.locator('[data-raptor-canvas]').evaluate((c:any)=>{
      const w=window as any;c._rhCommand('environment',{windSpeed:0});const s=c._rhSnapshot(),p=s.raptorPosition,yaw=s.headingRadians;
      const prey=w.pauseScene.children.filter((o:any)=>o.children.some((child:any)=>child.name.startsWith('prey-')));
      prey.forEach((o:any,i:number)=>o.position.set(i===0?p.x+Math.sin(yaw)*35+Math.cos(yaw)*6:2000+i*20,i===0?p.y:2000,i===0?p.z-Math.cos(yaw)*35+Math.sin(yaw)*6:2000));
      w.markerPrey=prey[0];w.stepControls(25);c._rhCommand('pause');
      w.captureMarker=()=>{w.pauseCamera.updateMatrixWorld(true);const visual=w.markerPrey.children.find((o:any)=>o.name.startsWith('prey-')),v=visual.getWorldPosition(new w.THREE.Vector3()).project(w.pauseCamera);return {snapshot:c._rhSnapshot(),expected:[v.x,v.y],renders:w.pauseRenderCount,prey:prey.map((o:any)=>o.position.toArray())};};
    });
  }
  function expectAligned(state:any){expect(state.snapshot.targetNdcX).toBeCloseTo(state.expected[0],7);expect(state.snapshot.targetNdcY).toBeCloseTo(state.expected[1],7);}
  function expectFrozen(before:any,after:any){for(const field of ['motionTimeMs','calories','stamina','missionCatches','strikeRecoveryMs','wingAngle'])expect(after.snapshot[field]).toEqual(before.snapshot[field]);expect(after.snapshot.raptorPosition).toEqual(before.snapshot.raptorPosition);expect(after.prey).toEqual(before.prey);}


  async function capture(page:any){return page.evaluate(()=>{const w=window as any,trail=w.pauseScene.getObjectByName('raptor-flight-trail'),flow=w.pauseScene.getObjectByName('raptor-airflow-lines');return {...w.captureMarker(),trailVisible:trail.visible,trailVersion:trail.geometry.attributes.position.version,flowVersion:flow.geometry.attributes.position.version};});}
  test('changes angles while paused and restores the same chase frame after close inspection',async({page})=>{
    await prepareTarget(page);
    const canvas=page.locator('[data-raptor-canvas]');
    const scenic=page.getByRole('button',{name:'Scenic view',exact:true});
    const lens=page.getByRole('combobox',{name:'Scenic camera angle'});
    const before=await capture(page);
    const frame=()=>page.evaluate(()=>{
      const camera=(window as any).pauseCamera;
      return [...camera.position.toArray(),...camera.quaternion.toArray(),...camera.up.toArray(),camera.fov];
    });
    const chase=await frame();
    expectAligned(before);
    await expect(lens).toHaveCount(0);
    await scenic.click();await expect(lens).toHaveValue('chase');
    let previous=await capture(page);
    const poses=[];
    for(const id of ['follow','wing','front','above']){
      await lens.selectOption(id);await expect(lens).toHaveValue(id);
      const shot=await capture(page);
      expectFrozen(before,shot);
      expect(shot.renders-previous.renders).toBe(1);
      expect(shot.snapshot.scenicAngle).toBe(id);
      expect(shot.snapshot.cameraFov).toBeLessThan(chase.at(-1));
      expect(shot.snapshot.cameraFloorClearance).toBeGreaterThan(.44);
      const {x,y,z}=shot.snapshot.raptorPosition;
      const eye=shot.snapshot.cameraPosition;
      if(id==='front')expect(eye[2]).toBeGreaterThan(z+1);
      if(id==='follow')expect(eye[2]).toBeLessThan(z-1);
      if(id==='above')expect(eye[1]).toBeGreaterThan(y+2);
      if(id==='wing')expect(Math.abs(eye[0]-x)).toBeGreaterThan(2);
      poses.push(await frame());
      previous=shot;
    }
    expect(new Set(poses.map(p=>JSON.stringify(p))).size).toBe(4);
    await canvas.evaluate((c:any)=>c._rhCommand('study'));
    await expect(lens).toHaveCount(0);
    await page.locator('.rh-study-close').click();
    await expect(lens).toHaveValue('above');
    expect(await frame()).toEqual(poses[3]);
    await canvas.evaluate((c:any)=>c._rhCommand('flightPath'));
    await expect(lens).toHaveCount(0);
    await canvas.evaluate((c:any)=>c._rhCommand('pathClose'));
    await expect(lens).toHaveValue('above');
    expect(await frame()).toEqual(poses[3]);
    const zoom=page.getByRole('button',{name:'Toggle paused zoom'});
    await zoom.click();const tight=await capture(page);expectFrozen(before,tight);
    expect(tight.snapshot.cameraFov).toBeLessThan(41);
    await zoom.click();
    expect(await frame()).toEqual(poses[3]);
    await scenic.click();await expect(lens).toHaveCount(0);
    const after=await capture(page);
    expectFrozen(before,after);expectAligned(after);
    expect(await frame()).toEqual(chase);
    expect(after.snapshot.scenicAngle).toBe('chase');
    expect(await page.evaluate(()=>(window as any).__events.errors)).toEqual([]);
  });
  test('refreshes localized camera and movement names without restarting the paused scene',async({page})=>{
    await page.setViewportSize({width:320,height:740});
    await page.addStyleTag({content:'#wrap{width:100%!important;max-width:100%!important}'});
    await prepareTarget(page);
    await page.locator('.rh-scenic-toggle').click();
    const lens=page.locator('[data-raptor-scenic-angle]');
    await lens.selectOption('front');
    const before=await capture(page);
    const camera=()=>page.evaluate(()=>{
      const w=window as any;
      return [...w.pauseCamera.position.toArray(),...w.pauseCamera.quaternion.toArray(),w.pauseCamera.fov];
    });
    const eye=await camera();
    const pause=page.locator('.rh-flight-pause-card');
    for(const terms of [
      {scenic_angle:'Angle de la caméra',scenic_front:'Face',view_front:'Vue de face',flight_dive:'Piquer',
        fly_paused:'Vol en pause',a11y_resume_flight:'Reprendre le vol',study_moment:'Étudier ce moment'},
      {scenic_angle:'Ángulo de cámara',scenic_front:'Frente',view_front:'Vista de frente',flight_dive:'Picar',
        fly_paused:'Vuelo en pausa',a11y_resume_flight:'Reanudar el vuelo',study_moment:'Estudiar este momento'}
    ]){
      await page.evaluate(labels=>{
        const w=window as any;
        w.__ctx.t=(id:string,fallback:string)=>(labels as Record<string,string>)[id.replace('stem.raptorhunt.','')]||fallback;
        w.__ctx.update('raptorHunt','oneTapButtons',true);
      },terms);
      await expect(lens).toHaveAccessibleName(terms.scenic_angle);
      await expect(lens).toHaveValue('front');
      await expect(lens.locator('option:checked')).toHaveText(terms.scenic_front);
      await expect(pause.locator('.rh-pause-title')).toHaveText(terms.fly_paused);
      await expect(pause.locator('.rh-pause-resume')).toHaveText(terms.a11y_resume_flight);
      await expect(pause.locator('.rh-pause-views button').first()).toHaveText(terms.view_front);
      await expect(pause.locator('.rh-pause-views button').last()).toHaveText(terms.study_moment);
      await expect(page.getByRole('button',{name:terms.flight_dive,exact:true})).toBeDisabled();
      expect(await pause.evaluate(el=>el.scrollWidth-el.clientWidth)).toBeLessThanOrEqual(1);
      expectFrozen(before,await capture(page));
      expect(await camera()).toEqual(eye);
    }
    expect(await page.evaluate(()=>(window as any).__events.errors)).toEqual([]);
  });

  test('keeps moving in a scenic angle and clears it in first person on a phone',async({page})=>{
    await page.setViewportSize({width:320,height:680});
    await page.addStyleTag({content:'#wrap{width:100%;max-width:100%}'});
    const canvas=page.locator('[data-raptor-canvas]'),scenic=page.getByRole('button',{name:'Scenic view',exact:true});
    const lens=page.getByRole('combobox',{name:'Scenic camera angle'});
    await canvas.evaluate((c:any)=>{c._rhCommand('environment',{windSpeed:0});(window as any).stepControls(40);});
    await scenic.click();
    await lens.focus();
    await lens.press('ArrowDown');
    await expect(lens).toHaveValue('follow');
    await expect(lens).toBeFocused();
    await lens.dispatchEvent('pointerdown',{pointerType:'touch'});
    await lens.selectOption('wing');
    await expect(canvas).toBeFocused();
    const b=(await lens.boundingBox())!,a=(await scenic.boundingBox())!;
    expect(b.height).toBeGreaterThanOrEqual(44);
    expect(b.x>=a.x+a.width+3||b.y+b.height+3<a.y).toBe(true);
    const flight=await canvas.evaluate((c:any)=>{
      const w=window as any,before=c._rhSnapshot(),render=w.pauseRenderer.render;
      const aim=()=>w.pauseScene.getObjectByName('raptor-contour-body').parent.position.clone().project(w.pauseCamera).toArray();
      w.pauseRenderer.render=()=>{};
      c._rhCommand('hold',{key:'d',pressed:true});
      for(let i=0;i<22;i++)w.stepControls(25);
      c._rhCommand('hold',{key:'d',pressed:false});
      w.pauseRenderer.render=render;w.stepControls(25);
      return {before,after:c._rhSnapshot(),aim:aim()};
    });
    expect(flight.after.scenicAngle).toBe('wing');
    expect(flight.after.motionTimeMs).toBeGreaterThan(flight.before.motionTimeMs+450);
    expect(flight.after.headingRadians).toBeGreaterThan(flight.before.headingRadians+.3);
    expect(Math.abs(flight.aim[0])).toBeLessThan(.12);
    expect(Math.abs(flight.aim[1])).toBeLessThan(.2);
    expect(flight.aim[2]).toBeGreaterThan(-1);expect(flight.aim[2]).toBeLessThan(1);
    await canvas.evaluate((c:any)=>c._rhCommand('pause'));
    const bar=page.getByRole('group',{name:'Paused flight controls'});
    await expect(bar).toBeVisible();
    const card=(await bar.boundingBox())!,sky=(await canvas.boundingBox())!;
    expect(card.y+card.height).toBeLessThan(sky.y+sky.height*.22);
    expect(card.x).toBeGreaterThanOrEqual(sky.x);
    expect(card.x+card.width).toBeLessThanOrEqual(sky.x+sky.width);
    await expect(bar.getByRole('button',{name:'Change paused camera'})).toHaveText('Wing view');
    await expect(bar.getByRole('button')).toHaveCount(4);
    await bar.getByRole('button',{name:'Resume paused flight'}).click();
    await expect(canvas).toBeFocused();
    await canvas.evaluate((c:any)=>{c._rhCommand('view');(window as any).stepControls(25);});
    await expect(lens).toHaveCount(0);
    await canvas.evaluate((c:any)=>{c._rhCommand('view');(window as any).stepControls(25);});
    await expect(lens).toHaveValue('chase');
    expect(await page.evaluate(()=>(window as any).__events.errors)).toEqual([]);
  });
  test('clears a trunk in front of a perched bird while keeping the surrounding wood visible',async({page})=>{
    await page.getByRole('button',{name:'Scenic view',exact:true}).click();
    const visibility=await page.locator('[data-raptor-canvas]').evaluate((c:any)=>{
      const w=window as any,T=w.THREE,scene=w.pauseScene,renderer=w.pauseRenderer,camera=w.pauseCamera;
      const bird=scene.getObjectByName('raptor-contour-body').parent;
      c._rhCommand('environment',{windSpeed:0,dayPhase:.43});
      const render=renderer.render;renderer.render=()=>{};
      c._rhCommand('perchPractice');
      for(let i=0;i<26;i++)w.stepControls(50);
      renderer.render=render;
      c._rhCommand('scenicAngle','front');w.stepControls(25);c._rhCommand('pause');
      const start=c._rhSnapshot(),lookout=scene.getObjectByName('raptor-practice-lookout').children[0];
      const trees=scene.getObjectByName('instanced-forest-trunks'),index=trees.count-1;
      const original=new T.Matrix4();trees.getMatrixAt(index,original);
      const state=trees.material.userData.cameraFoliage;
      const gl=renderer.getContext();
      const sample=()=>{
        renderer.render(scene,camera);
        const out=new Uint8Array(96*128*4);
        gl.readPixels(Math.floor(c.width/2)-48,Math.floor(c.height/2)-64,96,128,gl.RGBA,gl.UNSIGNED_BYTE,out);
        return out;
      };
      const at=bird.position.clone().lerp(camera.position,.60);at.y-=.74;
      trees.setMatrixAt(index,new T.Matrix4().makeScale(.56,7.2,.56).setPosition(at));trees.instanceMatrix.needsUpdate=true;
      const cleared=sample();state.enabled.value=0;const obscured=sample();state.enabled.value=1;
      trees.setMatrixAt(index,original);trees.instanceMatrix.needsUpdate=true;const normal=sample();
      const delta=(a:Uint8Array,b:Uint8Array)=>{let affected=0;for(let i=0;i<a.length;i+=4)if(Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2])>30)affected++;return affected;};
      // A second view gives the bark room on the edge of the frame.
      const offset=new T.Vector3(1,0,0).applyQuaternion(camera.quaternion);
      const point=bird.position.clone().addScaledVector(offset,3.8);
      point.y-=.7;
      trees.setMatrixAt(index,new T.Matrix4().makeScale(.43,7.2,.43).setPosition(point));trees.instanceMatrix.needsUpdate=true;
      const wide=camera.clone();wide.fov=96;wide.updateProjectionMatrix();
      function edge(){
        renderer.render(scene,wide);const image=new Uint8Array(c.width*c.height*4);
        gl.readPixels(0,0,c.width,c.height,gl.RGBA,gl.UNSIGNED_BYTE,image);return image;
      }
      const aside=edge();state.enabled.value=0;const fullyVisible=edge();
      state.enabled.value=1;trees.setMatrixAt(index,original);trees.instanceMatrix.needsUpdate=true;const distant=edge();
      const end=c._rhSnapshot();
      return {clear:delta(normal,cleared),blocked:delta(normal,obscured),side:delta(distant,aside),removed:delta(fullyVisible,aside),
        maps:lookout.material.slice(0,2).map((m:any)=>[m.map.name,m.map===m.bumpMap,m.map.image.width]),
        contact:lookout.material[1].userData.footContactCompiled,perched:start.perched,elapsed:end.motionTimeMs-start.motionTimeMs};
    });
    expect(visibility.perched).toBe(true);expect(visibility.elapsed).toBe(0);
    expect(visibility.blocked).toBeGreaterThan(6000);expect(visibility.clear).toBeLessThan(50);
    expect(visibility.side).toBeGreaterThan(200);expect(visibility.removed).toBeLessThan(visibility.side*.01);
    expect(visibility.contact).toBe(true);
    expect(visibility.maps).toEqual([['raptor-lookout-bark',true,256],['raptor-lookout-end-grain',true,256]]);
    expect(await page.evaluate(()=>(window as any).__events.errors)).toEqual([]);
  });
  test('hides and restores paused flight effects without changing their geometry or advancing the hunt',async({page})=>{
    await prepareTarget(page);
    await page.locator('[data-raptor-canvas]').evaluate((c:any)=>{c._rhCommand('pause');c._rhCommand('strike');(window as any).stepControls(25);c._rhCommand('pause');});
    const before=await capture(page);expect(before.trailVisible).toBe(true);expect(before.snapshot.targetHaloVisible).toBe(true);
    const scenic=page.getByRole('button',{name:'Scenic view',exact:true});
    let previous=before;
    for(let i=0;i<2;i++){
      await scenic.click();await expect(scenic).toHaveAttribute('aria-pressed','true');const hidden=await capture(page);expectFrozen(before,hidden);expect(hidden.renders-previous.renders).toBe(1);expect(hidden.trailVisible).toBe(false);
      for(const key of ['targetGuideVisible','targetHaloVisible','airflowOverlayVisible','speedOverlayVisible'])expect(hidden.snapshot[key]).toBe(false);expect(hidden.snapshot.visibleBeaconCount).toBe(0);await expect(page.locator('.rh-target-tracker')).toBeHidden();
      await scenic.click();await expect(scenic).toHaveAttribute('aria-pressed','false');const shown=await capture(page);expectFrozen(before,shown);expect(shown.renders-hidden.renders).toBe(1);expect(shown.trailVisible).toBe(before.trailVisible);
      for(const key of ['targetGuideVisible','targetHaloVisible','airflowOverlayVisible','speedOverlayVisible','visibleBeaconCount'])expect(shown.snapshot[key]).toBe(before.snapshot[key]);
      expect(shown.trailVersion).toBe(before.trailVersion);expect(shown.flowVersion).toBe(before.flowVersion);previous=shown;
    }
    await scenic.click();await page.locator('[data-raptor-flight-stage]').screenshot({path:'scratch/raptor-flight-review/paused-scenic-clean.png',timeout:90000});
    const final=await capture(page);await page.evaluate(()=>(window as any).stepControls(60000));const idle=await capture(page);expectFrozen(before,idle);expect(idle.renders).toBe(final.renders);
    expect(await page.evaluate(()=>(window as any).__events.errors)).toEqual([]);
  });
  test('keeps assist-off and reduced-motion effects hidden when restoring the paused HUD',async({page})=>{
    await prepareTarget(page);await page.locator('[data-raptor-canvas]').evaluate((c:any)=>c._rhCommand('assist'));
    await page.emulateMedia({reducedMotion:'reduce'});await expect.poll(()=>page.locator('[data-raptor-canvas]').evaluate((c:any)=>c._rhSnapshot().reducedMotion)).toBe(true);
    const before=await capture(page),scenic=page.getByRole('button',{name:'Scenic view',exact:true});
    await scenic.click();await scenic.click();const after=await capture(page);expectFrozen(before,after);expect(after.trailVisible).toBe(false);for(const key of ['targetGuideVisible','targetHaloVisible','airflowOverlayVisible','speedOverlayVisible'])expect(after.snapshot[key]).toBe(false);expect(after.snapshot.visibleBeaconCount).toBe(0);expect(after.renders-before.renders).toBe(2);
    expect(await page.evaluate(()=>(window as any).__events.errors)).toEqual([]);
  });
});
