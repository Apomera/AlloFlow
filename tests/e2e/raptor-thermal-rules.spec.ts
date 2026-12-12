import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
import {GlHarness} from './helpers/stem_gl_harness';
test.use({video:'off'});
const probes=`window.AlloPostFXEnabled=false;(()=>{const Original=THREE.WebGLRenderer;THREE.WebGLRenderer=function(options){const renderer=new Original({...options,preserveDrawingBuffer:true}),render=renderer.render.bind(renderer);window.huntRenderCount=0;renderer.render=function(scene,camera){window.huntScene=scene;window.huntRenderCount++;if(!window.skipThermalRender)return render(scene,camera);};return renderer;};})();`;
test.describe('Raptor thermal mission rules',()=>{
  test.describe.configure({mode:'serial',timeout:240000});
  const harness=new GlHarness({toolFile:'stem_lab/stem_tool_raptorhunt.js',toolId:'raptorHunt',width:880,height:620,appStyles:true,probes});
  test.beforeAll(async()=>{await harness.start();});test.afterAll(async()=>{await harness.stop();});test.afterEach(async({page})=>{await harness.destroy(page);});
  test.beforeEach(async({page})=>{
    await page.setViewportSize({width:960,height:1100});
    await page.addInitScript(()=>{
      let time=1000,id=1,seed=731;const frames=new Map<number,FrameRequestCallback>();
      Math.random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};performance.now=()=>time;
      window.requestAnimationFrame=cb=>{const next=id++;frames.set(next,cb);return next;};window.cancelAnimationFrame=key=>{frames.delete(key);};
      (window as any).stepHunt=(ms:number)=>{time+=ms;const pending=[...frames.values()];frames.clear();pending.forEach(cb=>cb(time));};
      (window as any).advanceHunt=(ms:number)=>{while(ms>0){const dt=Math.min(ms,50);(window as any).stepHunt(dt);ms-=dt;}};
    });
    await harness.mount(page,{raptorHunt:{activeSection:'hunt',selectedSpecies:'redTail',activeMission:'thermalKettle',flightSession:{speciesId:'redTail',missionId:'thermalKettle'},huntTutorialDismissed:true,graphicsQuality:'low'}},"document.querySelector('[data-raptor-canvas]')?._rhSnapshot");
    await page.locator('[data-raptor-canvas]').evaluate((c:any)=>{
      const w=window as any;c._rhCommand('environment',{windSpeed:0});
      w.placeHuntPrey=(distance:number,yawOffset=0,pitchOffset=0)=>{
        const scene=w.huntScene,s=c._rhSnapshot(),p=s.raptorPosition,yaw=s.headingRadians+yawOffset,pitch=s.pitchRadians+pitchOffset;
        const prey=scene.children.filter((o:any)=>o.children.some((child:any)=>child.name.startsWith('prey-')));
        // Reposition real scene prey to exercise production acquisition and catch code.
        prey.forEach((o:any,i:number)=>o.position.set(i===0?p.x+Math.sin(yaw)*Math.cos(pitch)*distance:2000+i*20,i===0?p.y+Math.sin(pitch)*distance:2000,i===0?p.z-Math.cos(yaw)*Math.cos(pitch)*distance:2000));
      };
    });
  });


  test('keeps live and paused thermal guidance in sync when changing languages',async({page})=>{
    const stage=page.locator('[data-raptor-flight-stage]'),canvas=stage.locator('[data-raptor-canvas]');
    const pause=()=>canvas.evaluate((c:any)=>{c._rhCommand('pause');return c._rhSnapshot().motionTimeMs;});
    const language=async(slug:string)=>{
      const terms:Record<string,string>=JSON.parse(readFileSync('lang/stem/'+slug+'.p12.js','utf8')).stem.raptorhunt;
      await page.evaluate(dict=>{const w=window as any;w.__ctx.t=(key:string,fallback:string)=>dict[key.replace('stem.raptorhunt.','')]||fallback;w.__rerender();},terms);
      return terms;
    };
    const cue=page.locator('[data-raptor-target-guidance]'),clock=page.locator('[data-raptor-mission-clock]');
    const card=page.locator('[data-raptor-mission-progress]'),metric=page.locator('[data-raptor-mission-metric]');
    await canvas.evaluate((c:any)=>{
      c._rhCommand('environment',{windSpeed:5,windDir:Math.PI/2});
      (window as any).advanceHunt(125);
    });
    const fr=await language('french_canadian');
    await expect(cue).toContainText(fr.lift_seek);
    await expect(metric).toContainText(fr.lift_seek);
    await expect(card).toContainText('Étape 1 / 4');
    await expect(clock).toContainText('Temps restant');
    const highlighted=stage.locator('[data-raptor-lift-turns] [data-raptor-cue=primary]');
    const guide=stage.locator('.rh-flight-key-guide');
    await expect(highlighted).toHaveCount(1);
    await expect(stage.locator('[data-raptor-lift-turns] button').last()).toHaveAttribute('data-raptor-cue','primary');
    await expect(guide.locator('[data-primary=true] kbd')).toHaveText('D');
    await canvas.evaluate((c:any)=>c._rhCommand('keyGuide',{enabled:false}));
    await expect(guide).toBeHidden();
    await expect(highlighted).toHaveCount(0);
    await canvas.evaluate((c:any)=>c._rhCommand('keyGuide',{enabled:true}));
    await expect(highlighted).toHaveCount(1);
    await expect(guide.locator('[data-primary=true] kbd')).toHaveText('D');
    const frozen=await pause(),remaining=await clock.locator('strong').textContent();
    const es=await language('spanish_castilian');
    await expect(cue).toContainText(es.lift_seek);
    await expect(metric).toContainText(es.lift_seek);
    await expect(clock).toContainText(es.fly_pause_state);
    await expect(clock.locator('strong')).toHaveText(remaining!);
    await expect(card).toContainText('Fase 1 / 4');
    await expect(card).toContainText(es.lift_locate);
    await expect(card).not.toContainText(fr.lift_locate);
    expect(await canvas.evaluate((c:any)=>c._rhSnapshot().motionTimeMs)).toBe(frozen);
    await pause();
    await page.setViewportSize({width:320,height:620});
    await page.addStyleTag({content:'#wrap{width:320px;max-width:320px}'});
    await page.evaluate(()=>{(window as any).advanceHunt(50);});
    for(const slug of ['spanish_latin_america','french']){
      const words=await language(slug);
      await expect(clock).toContainText(words.clock_left);
      await expect(cue).toContainText(words.lift_seek);
      await expect(cue).toContainText(words.trail_turn_right);
      const scenic=(await stage.locator('.rh-scenic-toggle').boundingBox())!;
      const left=(await stage.locator('[data-raptor-lift-turns] button').first().boundingBox())!;
      expect(scenic.x+scenic.width+5).toBeLessThan(left.x);
      expect(left.width).toBeGreaterThanOrEqual(44);
    }
    expect(await page.evaluate(()=>(window as any).__events.errors)).toEqual([]);
  });

  for(const input of ['keyboard','button'])test('enforces thermal-only flight for '+input+' input while allowing glide and turns',async({page})=>{
    const panel=page.locator('[data-raptor-mission-progress]'),route=panel.locator('[data-raptor-mission-route]');
    await page.locator('[data-raptor-canvas]').evaluate((c:any)=>{const w=window as any;c._rhCommand('hold',{key:'d',pressed:true});w.advanceHunt(250);c._rhCommand('hold',{key:'d',pressed:false});w.advanceHunt(250);});
    await expect(route).toHaveAttribute('data-route-outcome','active');
    const before=await page.locator('[data-raptor-canvas]').evaluate((c:any)=>c._rhSnapshot());
    const climbDisabled=await page.getByRole('button',{name:'Hold to climb',exact:true}).isDisabled();
    const guide=await page.locator('.rh-flight-key-guide').textContent();
    if(input==='keyboard')await page.locator('[data-raptor-flight-stage]').screenshot({path:'scratch/raptor-flight-review/thermal-mission-guidance.png',timeout:90000});
    await page.locator('[data-raptor-canvas]').evaluate((c:any,input)=>{if(input==='keyboard')c.dispatchEvent(new KeyboardEvent('keydown',{key:' ',code:'Space',bubbles:true,cancelable:true}));else c._rhCommand('hold',{key:' ',pressed:true});(window as any).stepHunt(25);},input);
    await expect(page.getByRole('dialog',{name:'Mission ended',exact:true})).toBeVisible();await expect(route).toHaveAttribute('data-route-outcome','failed');await expect(page.getByRole('dialog')).toContainText('Pull-up flapping is not allowed');
    const after=await page.locator('[data-raptor-canvas]').evaluate((c:any)=>c._rhSnapshot());expect(after.raptorPosition.y).toBe(before.raptorPosition.y);
    expect(climbDisabled).toBe(true);expect(guide).toContain('Turn toward lift');expect(guide).not.toContain('Strike');
    const frozen=after.motionTimeMs;await page.evaluate(()=>{(window as any).advanceHunt(1000);});expect(await page.locator('[data-raptor-canvas]').evaluate((c:any)=>c._rhSnapshot().motionTimeMs)).toBe(frozen);
    expect(await page.evaluate(()=>(window as any).__events.errors)).toEqual([]);
  });
  test('allows a legal glide into lift and updates the circling prompt',async({page})=>{
    const result=await page.locator('[data-raptor-canvas]').evaluate((c:any)=>{
      const w=window as any,origin=w.huntScene.getObjectByName('mission-thermal-column').position;w.skipThermalRender=true;
      let entered=false,entryHeight=0;
      for(let i=0;i<350;i++){
        const s=c._rhSnapshot(),p=s.raptorPosition,wanted=Math.atan2(origin.x-p.x,-(origin.z-p.z)),error=Math.atan2(Math.sin(wanted-s.headingRadians),Math.cos(wanted-s.headingRadians));
        c._rhCommand('hold',{key:'d',pressed:error>.04});c._rhCommand('hold',{key:'a',pressed:error<-.04});w.stepHunt(50);
        if(c._rhSnapshot().thermalActive){entered=true;entryHeight=c._rhSnapshot().raptorPosition.y;break;}
      }
      c._rhCommand('hold',{key:'d',pressed:false});c._rhCommand('hold',{key:'a',pressed:false});w.advanceHunt(500);w.skipThermalRender=false;w.stepHunt(25);
      return {entered,entryHeight,after:c._rhSnapshot()};
    });expect(result.entered).toBe(true);expect(result.after.raptorPosition.y).toBeGreaterThan(result.entryHeight);expect(result.after.thermalActive).toBe(true);
    await expect(page.locator('[data-raptor-mission-route]')).toHaveAttribute('data-route-outcome','active');await expect(page.locator('.rh-flight-key-guide')).toContainText('Circle in lift');
    await expect(page.locator('[data-raptor-target-guidance]')).toContainText('IN LIFT');
    expect(result.after.targetState).toBe('lift');expect(result.after.activeTargetIndex).toBe(-1);expect(result.after.cameraTargetBlend).toBe(0);
    await expect(page.locator('.rh-flight-readout-lock')).toHaveCount(0);await expect(page.locator('[data-raptor-lock-meters]')).toHaveCount(0);
    await page.locator('[data-raptor-flight-stage]').screenshot({path:'scratch/raptor-flight-review/thermal-legal-glide.png',timeout:90000});
    expect(await page.evaluate(()=>(window as any).__events.errors)).toEqual([]);
  });

  test.describe('Bank buttons on a small touchscreen',()=>{
    test.use({hasTouch:true});
    test('holds, cancels and transfers a turn without trapping input',async({page,browserName})=>{
      await page.setViewportSize({width:320,height:650});
      await page.addStyleTag({content:'#wrap{width:320px;max-width:320px}'});
      const stage=page.locator('[data-raptor-flight-stage]'),controls=stage.locator('[data-raptor-lift-turns]');
      const canvas=stage.locator('[data-raptor-canvas]'),scenic=stage.getByRole('button',{name:'Scenic view',exact:true});
      const left=controls.locator('button').first(),right=controls.locator('button').last();
      const active=controls.locator('[aria-pressed=true]');
      const advance=(ms:number)=>canvas.evaluate((c:any,ms)=>{(window as any).advanceHunt(ms);return c._rhSnapshot().headingRadians;},ms);
      await advance(50);
      await expect(left).toHaveAccessibleName('Hold to turn left');
      await expect(right).toHaveAccessibleName('Hold to turn right');
      await controls.scrollIntoViewIfNeeded();
      const box=(await left.boundingBox())!,edge=(await scenic.boundingBox())!,bounds=(await stage.boundingBox())!;
      expect(box.x).toBeGreaterThan(edge.x+edge.width+2);
      expect(box.width).toBeGreaterThanOrEqual(44);expect(box.height).toBeGreaterThanOrEqual(44);
      const far=(await right.boundingBox())!;expect(far.x+far.width).toBeLessThan(bounds.x+bounds.width);
      const before=await advance(25);
      if(browserName==='chromium'){
        const touch=await page.context().newCDPSession(page);
        try {
          await touch.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{id:7,x:box.x+box.width/2,y:box.y+box.height/2}]});
          await expect(left).toHaveAttribute('aria-pressed','true');
          expect(await advance(420)).toBeLessThan(before-0.46);
          await touch.send('Input.dispatchTouchEvent',{type:'touchCancel',touchPoints:[]});
          await expect(active).toHaveCount(0);
        } finally {await touch.detach();}
      }
      await right.focus();await page.keyboard.down('Enter');await expect(right).toHaveAttribute('aria-pressed','true');
      await page.keyboard.up('Enter');await expect(active).toHaveCount(0);
      const settings=page.locator('.rh-flight-settings summary');
      await settings.tap();await page.getByRole('checkbox',{name:'One-tap flight buttons'}).check();await settings.tap();
      await expect(left).toHaveAccessibleName('Turn left');
      await right.tap();await expect(active).toHaveAccessibleName('Turn right');
      await left.tap();await expect(active).toHaveAccessibleName('Turn left');
      await left.tap();await expect(active).toHaveCount(0);
      await right.tap();await page.keyboard.down('a');await expect(active).toHaveAccessibleName('Turn left');
      await page.keyboard.up('a');await expect(active).toHaveCount(0);
      await right.tap();await expect(active).toHaveCount(1);
      await scenic.tap();await expect(controls).toHaveCount(0);
      await scenic.tap();await expect(controls).toBeVisible();await expect(active).toHaveCount(0);
      await left.tap();await expect(active).toHaveCount(1);
      await canvas.evaluate((c:any)=>c._rhCommand('pause'));await expect(controls).toHaveCount(0);
      await canvas.evaluate((c:any)=>c._rhCommand('pause'));await expect(controls).toBeVisible();await expect(active).toHaveCount(0);
      await left.focus();await page.keyboard.press('Space');await expect(active).toHaveCount(1);
      await settings.focus();await expect(active).toHaveCount(0);
      expect(await page.evaluate(()=>(window as any).__events.errors)).toEqual([]);
    });
  });

  test('matches the rings to the lift radius and keeps the air still on paused redraws',async({page})=>{
    const canvas=page.locator('[data-raptor-canvas]'),errors:string[]=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('console',m=>{if(m.type()==='error'&&/shader|WebGL|GL_INVALID|INVALID_OPERATION/i.test(m.text()))errors.push(m.text());});
    const flight=await canvas.evaluate((c:any)=>{
      const w=window as any,scene=w.huntScene,column=scene.getObjectByName('mission-thermal-column');
      const rings=column.getObjectByName('mission-thermal-bands'),lift=column.getObjectByName('mission-thermal-lift-particles');
      const vortex=column.getObjectByName('mission-thermal-vortex-ribbon-0'),dust=scene.getObjectByName('raptor-valley-dust-motes');
      const p=rings.geometry.attributes.position,heights=new Set<number>();
      let error=0,draws=0,rateError=0;
      for(let i=0;i<p.count;i++){
        error=Math.max(error,Math.abs(38-Math.hypot(p.getX(i),p.getZ(i))));
        heights.add(p.getY(i));
      }
      const trace=lift.geometry.attributes.position;
      const version=trace.version;
      w.skipThermalRender=true;
      try{
        for(let i=0;i<360&&!c._rhSnapshot().thermalActive;i++)w.stepHunt(50);
        for(let i=0;i<10;i++){
          const previous=lift.material.uniforms.rise.value;
          w.stepHunt(50);
          const quality=c._rhSnapshot().thermalQuality;
          rateError=Math.max(rateError,Math.abs(lift.material.uniforms.rise.value-previous-(5+5*quality)*.05));
        }
      }finally{w.skipThermalRender=false;}
      rings.onBeforeRender=()=>{draws++;};
      w.stepHunt(30);
      const bandsDrawn=draws;
      w.airPose=()=>[lift.material.uniforms.rise.value,vortex.material.uniforms.uTime.value,
        dust.material.uniforms.uTime.value,vortex.rotation.y,c._rhSnapshot().motionTimeMs];
      const live=w.airPose();
      c._rhCommand('pause');c._rhCommand('view');w.stepHunt(60000);
      const frozen=w.airPose();
      c._rhCommand('scenic',true);
      const clear=!column.visible&&scene.getObjectByName('mission-kettle-hawks').visible;
      c._rhCommand('scenic',false);
      return {error,rateError,heights:[...heights],bandsDrawn,clear,shown:column.visible&&lift.visible,
        inLift:c._rhSnapshot().thermalActive,live,frozen,unchanged:trace.version===version};
    });
    expect(flight).toMatchObject({heights:[45,110,175,240,305,370,435,500],inLift:true,bandsDrawn:1,clear:true,shown:true,unchanged:true});
    expect(flight.error).toBeLessThan(.00001);expect(flight.rateError).toBeLessThan(.00001);
    expect(flight.frozen).toEqual(flight.live);
    await page.emulateMedia({reducedMotion:'reduce'});
    await expect.poll(()=>page.evaluate(()=>{
      const scene=(window as any).huntScene;
      return [scene.getObjectByName('mission-thermal-lift-particles').visible,scene.getObjectByName('mission-thermal-bands').visible];
    })).toEqual([false,true]);
    const stable=await canvas.evaluate((c:any)=>{
      const w=window as any,before=w.airPose();c._rhCommand('pause');w.advanceHunt(250);
      return {before,after:w.airPose(),inside:c._rhSnapshot().thermalActive};
    });
    expect(stable.inside).toBe(true);
    expect(stable.after.slice(0,4)).toEqual(stable.before.slice(0,4));
    expect(stable.after[4]).toBeGreaterThan(stable.before[4]);expect(errors).toEqual([]);
    expect(await page.evaluate(()=>(window as any).__events.errors)).toEqual([]);
  });

  test('follows the wind-aware turn prompts to 500 m with delayed input',async({page})=>{
    const result=await page.locator('[data-raptor-canvas]').evaluate((c:any)=>{
      const w=window as any,origin=w.huntScene.getObjectByName('mission-thermal-column').position;
      c._rhCommand('environment',{windSpeed:5,windDir:Math.PI/2,dayPhase:.5,cloudCover:.33});
      const queue:number[]=[],start=c._rhSnapshot();
      let minAngle=Infinity,maxAngle=-Infinity;
      let held=0,entry=-1,outside=0,disagreement=0,banked=0,straight=0,changes=0;
      w.skipThermalRender=true;
      try {
        for(let frame=0;frame<3600;frame++){
          const s=c._rhSnapshot(),bird=s.raptorPosition;
          if(s.missionOutcome!=='active')break;
          minAngle=Math.min(minAngle,s.wingAngle);maxAngle=Math.max(maxAngle,s.wingAngle);
          if(s.thermalActive){
            if(entry<0)entry=frame;
            if(s.thermalCircling)banked++;
            if(!s.targetCorrection)straight++;
          }else if(entry>=0)outside++;
          const inside=Math.hypot(bird.x-origin.x,bird.z-origin.z)<=38;
          if(inside!==s.thermalActive)disagreement++;
          queue.push(s.targetCorrection==='turnLeft'?-1:s.targetCorrection==='turnRight'?1:0);
          // Look at a cue 250 ms old, updating the held button at most every 100 ms.
          if(frame%2===0){
            const next=queue[Math.max(0,frame-5)];
            if(held!==next){
              c._rhCommand('hold',{key:'a',pressed:next<0});c._rhCommand('hold',{key:'d',pressed:next>0});
              held=next;changes++;
            }
          }
          w.stepHunt(50);
        }
      } finally {w.skipThermalRender=false;}
      const last=c._rhSnapshot();
      const seconds=(last.motionTimeMs-start.motionTimeMs)/1000;
      return {entry,outside,disagreement,banked,straight,changes,outcome:last.missionOutcome,elapsed:last.motionTimeMs,
        movement:maxAngle-minAngle,energyUsed:start.calories-last.calories,expected:seconds*start.metabolicMass*.067};
    });
    expect(result.outcome).toBe('success');
    expect(result.elapsed).toBeLessThan(180000);
    expect(result.movement).toBeLessThan(.055);
    expect(result.energyUsed).toBeCloseTo(result.expected,2);
    expect(result.entry).toBeGreaterThan(100);expect(result.banked).toBeGreaterThan(100);expect(result.straight).toBeGreaterThan(50);
    expect(result.disagreement).toBe(0);expect(result.changes).toBeLessThan(90);expect(result.outside).toBeLessThan(200);
    expect(await page.evaluate(()=>(window as any).__events.errors)).toEqual([]);
  });

  test('keeps lift guidance free of prey cues through paused view changes and narrow layouts',async({page})=>{
    const canvas=page.locator('[data-raptor-canvas]'),cue=page.locator('[data-raptor-target-guidance]');
    const snap=await canvas.evaluate((c:any)=>{const w=window as any;w.placeHuntPrey(4);w.advanceHunt(150);c._rhCommand('targetProbe',{ndcX:0,ndcY:0,ndcZ:0});c._rhCommand('pause');return c._rhSnapshot();});
    expect(snap.targetState).toBe('soar');expect(snap.activeTargetIndex).toBe(-1);expect(snap.cameraTargetBlend).toBe(0);
    expect(snap.targetGuideVisible).toBe(false);expect(snap.targetHaloVisible).toBe(false);
    await expect(cue).toContainText('FIND LIFT');await expect(page.locator('.rh-flight-heading')).toContainText('LIFT');
    await expect(page.locator('[data-raptor-metric=target]')).toContainText('Lift');
    await expect(page.locator('.rh-target-tracker')).toBeHidden();await expect(page.locator('.rh-flight-reticle')).toBeHidden();await expect(page.locator('.rh-flight-marker')).toBeHidden();
    await expect(page.locator('.rh-flight-readout-lock')).toHaveCount(0);await expect(page.locator('[data-readout-kind=strike]')).toHaveCount(0);
    await expect(page.getByRole('button',{name:'Toggle target assist',exact:true})).toHaveCount(0);
    await expect(page.locator('.rh-flight-btn-strike')).toHaveCount(0);
    const beforeText=await cue.textContent();
    for(const action of ['assist','view','zoom']){
      const after=await canvas.evaluate((c:any,action)=>{c._rhCommand(action);(window as any).stepHunt(60000);return c._rhSnapshot();},action);
      expect(after.motionTimeMs).toBe(snap.motionTimeMs);expect(after.targetState).toBe('soar');expect(after.activeTargetIndex).toBe(-1);expect(after.targetGuideVisible).toBe(false);expect(after.targetHaloVisible).toBe(false);
      await expect(cue).toHaveText(beforeText!);await expect(page.locator('.rh-target-tracker')).toBeHidden();
    }
    await page.getByRole('button',{name:'Scenic view',exact:true}).click();await expect(cue).toBeHidden();
    await page.getByRole('button',{name:'Scenic view',exact:true}).click();await expect(cue).toBeVisible();
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.setViewportSize({width:440,height:900});await page.addStyleTag({content:'#wrap{width:420px}'});await page.waitForFunction(()=>document.querySelector<HTMLCanvasElement>('[data-raptor-canvas]')!.width<420,null,{polling:50});
    await canvas.evaluate((c:any)=>{c._rhCommand('view');(window as any).stepHunt(25);});
    const bounds=await cue.evaluate(el=>{const r=el.getBoundingClientRect(),host=el.parentElement!.getBoundingClientRect();return {left:r.left-host.left,right:r.right-host.left,width:host.width,height:r.height};});
    expect(bounds.left).toBeGreaterThanOrEqual(0);expect(bounds.right).toBeLessThanOrEqual(bounds.width);expect(bounds.height).toBeGreaterThan(0);
    await page.locator('[data-raptor-flight-stage]').screenshot({path:'scratch/raptor-flight-review/thermal-guidance-paused-420.png',timeout:90000});
    await page.getByRole('button',{name:'Restart this flight',exact:true}).click();await page.waitForFunction(()=>!!(document.querySelector('[data-raptor-canvas]') as any)?._rhSnapshot,null,{polling:50});
    await page.evaluate(()=>{(window as any).advanceHunt(150);});await expect(cue).toContainText('FIND LIFT');await expect(page.locator('.rh-target-tracker')).toBeHidden();
    expect(await page.evaluate(()=>(window as any).__events.errors)).toEqual([]);
  });

});
