import {test,expect,type Page} from '@playwright/test';
import {GlHarness} from './helpers/stem_gl_harness';
test.use({video:'off'});
const probes=`window.AlloPostFXEnabled=false;(()=>{const Original=THREE.WebGLRenderer;THREE.WebGLRenderer=function(options){const renderer=new Original({...options,preserveDrawingBuffer:true}),render=renderer.render.bind(renderer);window.huntRenderCount=0;renderer.render=function(scene,camera){window.huntScene=scene;window.huntRenderCount++;if(!window.skipStoopRender)return render(scene,camera);};return renderer;};})();`;
test.describe('Raptor High Stoop readiness',()=>{
  test.describe.configure({mode:'serial',timeout:240000});
  const harness=new GlHarness({toolFile:'stem_lab/stem_tool_raptorhunt.js',toolId:'raptorHunt',width:880,height:620,appStyles:true,probes});
  test.beforeAll(async()=>{await harness.start();});test.afterAll(async()=>{await harness.stop();});test.afterEach(async({page})=>{await harness.destroy(page);});
  async function mount(page:Page,speciesId='peregrine',viewport={width:960,height:1100}){
    await page.setViewportSize(viewport);
    await page.addInitScript(()=>{
      let time=1000,id=1,seed=731;const frames=new Map<number,FrameRequestCallback>();
      Math.random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};performance.now=()=>time;
      window.requestAnimationFrame=cb=>{const next=id++;frames.set(next,cb);return next;};window.cancelAnimationFrame=key=>{frames.delete(key);};
      (window as any).stepHunt=(ms:number)=>{time+=ms;const pending=[...frames.values()];frames.clear();pending.forEach(cb=>cb(time));};
      (window as any).advanceHunt=(ms:number)=>{while(ms>0){const dt=Math.min(ms,50);(window as any).stepHunt(dt);ms-=dt;}};
    });
    await harness.mount(page,{raptorHunt:{activeSection:'hunt',selectedSpecies:speciesId,activeMission:'highStoop',flightSession:{speciesId,missionId:'highStoop'},huntTutorialDismissed:true,graphicsQuality:'low'}},"document.querySelector('[data-raptor-canvas]')?._rhSnapshot");
    await page.locator('[data-raptor-canvas]').evaluate((c:any)=>{
      const w=window as any;c._rhCommand('environment',{windSpeed:0});
      w.placeHuntPrey=(distance:number,yawOffset=0,pitchOffset=0)=>{
        const scene=w.huntScene,s=c._rhSnapshot(),p=s.raptorPosition,yaw=s.headingRadians+yawOffset,pitch=s.pitchRadians+pitchOffset;
        const prey=scene.children.filter((o:any)=>o.children.some((child:any)=>child.name.startsWith('prey-')));
        // Reposition real scene prey to exercise production acquisition and catch code.
        prey.forEach((o:any,i:number)=>o.position.set(i===0?p.x+Math.sin(yaw)*Math.cos(pitch)*distance:2000+i*20,i===0?p.y+Math.sin(pitch)*distance:2000,i===0?p.z-Math.cos(yaw)*Math.cos(pitch)*distance:2000));
      };
    });
  }

  test('a peregrine draws the hands alongside the tail as speed builds and opens them on pullout',async({page})=>{
    await mount(page,'peregrine');
    const samples=await page.locator('[data-raptor-canvas]').evaluate((c:any)=>{
      const w=window as any,T=w.THREE,mesh=w.huntScene.getObjectByName('right-tapered-wing');
      const g=mesh.geometry,p=g.attributes.position,base=new T.Vector3(),point=base.clone(),delta=base.clone();
      const sample=(ms:number)=>{
        // Step the actual flight, drawing the measured pose and updating its matrices.
        w.skipStoopRender=true;w.advanceHunt(ms-25);w.skipStoopRender=false;w.stepHunt(25);
        const weights=mesh.morphTargetInfluences;
        let span=0,open=0;
        for(let i=0;i<p.count;i++){
          base.fromBufferAttribute(p,i);point.copy(base);
          g.morphAttributes.position.forEach((target:any,j:number)=>{
            point.addScaledVector(delta.fromBufferAttribute(target,i).sub(base),weights[j]);
          });
          point.applyMatrix4(mesh.matrix).applyMatrix4(mesh.parent.matrix);
          span=Math.max(span,point.x);open=Math.max(open,base.x);
        }
        return {span:span/open,tip:point.toArray(),tuck:weights[3],speed:c._rhSnapshot().speedMps};
      };
      c._rhCommand('hold',{key:'shift',pressed:true});
      const early=sample(500),middle=sample(3300),fast=sample(4100);
      c._rhCommand('hold',{key:'shift',pressed:false});
      c._rhCommand('hold',{key:' ',pressed:true});
      return {early,middle,fast,open:sample(550)};
    });
    const {early,middle,fast,open}=samples;
    expect(early.speed).toBeLessThan(middle.speed);
    expect(middle.speed).toBeLessThan(fast.speed);
    expect(early.span).toBeGreaterThan(.20);
    expect(early.tuck).toBeLessThan(middle.tuck);
    expect(middle.tuck).toBeLessThan(fast.tuck);
    expect(fast.tuck).toBeGreaterThan(.99);
    expect(fast.span).toBeGreaterThan(.115);
    expect(fast.span).toBeLessThan(.165);
    expect(fast.tip[0]).toBeGreaterThan(.04);
    expect(fast.tip[0]).toBeLessThan(.15);
    expect(fast.tip[2]).toBeGreaterThan(-1.09);
    expect(fast.tip[2]).toBeLessThan(-.90);
    expect(open.span).toBeGreaterThan(.76);
    expect(open.tuck).toBeLessThan(.01);
    expect(await page.evaluate(()=>(window as any).__events.errors)).toEqual([]);
  });

  for(const flight of [
    {species:'peregrine',label:'straight dive in still air',step:50,delay:0,wind:0,dir:0},
    {species:'peregrine',label:'late dive in a crosswind',step:25,delay:6500,wind:8,dir:1.4},
    {species:'goldenEagle',label:'golden eagle in a crosswind',step:25,delay:1600,wind:6,dir:1.53},
    {species:'gyrfalcon',label:'gyrfalcon in a crosswind',step:40,delay:4200,wind:8,dir:-1.2},
  ]){
    test('can catch a flying pigeon from launch with a '+flight.label,async({page})=>{
      await mount(page,flight.species);
      // No repositioning, trajectory override or instant hit. The player looks
      // at the steering prompt every ~175 ms, then reacts to the strike cue.
      const canvas=page.locator('[data-raptor-canvas]');
      await canvas.evaluate((c:any,f)=>{
        const w=window as any;w.skipStoopRender=true;
        c._rhCommand('environment',{windSpeed:f.wind,windDir:f.dir,dayPhase:.43,cloudCover:.18});
        for(let elapsed=0;elapsed<f.delay;elapsed+=f.step)w.stepHunt(f.step);
      },flight);
      await canvas.focus();
      await page.keyboard.down('Shift');
      await page.evaluate(()=>{(window as any).advanceHunt(950);});
      await expect(page.locator('[data-raptor-target-guidance]')).toContainText('s to flock');
      const run=await canvas.evaluate((c:any,f)=>{
        const w=window as any,actions:Record<string,string>={turnLeft:'a',turnRight:'d',pitchUp:'w',pitchDown:'s'};
        let key='',s=c._rhSnapshot(),changes=0,maxEdge=0;
        const press=(key:string,pressed:boolean)=>c._rhCommand('hold',{key,pressed});
        for(let i=0;i<17000/f.step;i++){
          w.stepHunt(f.step);s=c._rhSnapshot();maxEdge=Math.max(maxEdge,s.worldEdgeStrength);
          if(s.speedMph>=180 && s.strikeWindowOpen)break;
          if(i%Math.round(175/f.step)===0){
            const next=actions[s.targetCorrection]||'';
            if(key!==next){
              if(key)press(key,false);
              if(next)press(next,true);
              key=next;changes++;
            }
          }
        }
        if(key)press(key,false);
        w.skipStoopRender=false;w.stepHunt(f.step);s=c._rhSnapshot();
        return {s,maxEdge,changes,flock:s.preyVisualPoses.filter((p:any)=>p.id==='pigeon'&&p.height>240)};
      },flight);
      expect(run.flock.length).toBeGreaterThan(1);
      expect(run.flock.every((pose:any)=>pose.spread>.95)).toBe(true);
      expect(run.maxEdge).toBe(0);
      expect(run.s.strikeWindowOpen).toBe(true);
      expect(run.s.targetCanStrike).toBe(false);
      // The target used to sit within 5 px of the falcon on a 500 px view.
      expect(run.s.targetNdcY-run.s.raptorNdcY).toBeGreaterThan(.30);
      expect(Math.abs(run.s.targetNdcY)).toBeLessThan(.7);
      expect(Math.abs(run.s.raptorNdcY)).toBeLessThan(.8);
      expect(run.s.speedMph).toBeGreaterThanOrEqual(180);
      expect(run.s.preyVisualPoses[run.s.activeTargetIndex].id).toBe('pigeon');
      expect(run.s.missionOutcome).toBe('active');
      if(flight.delay)expect(run.changes).toBeGreaterThan(0);
      await expect(page.locator('[data-raptor-mission-progress]')).toHaveAttribute('data-stoop-readiness','ready');
      await expect(page.locator('[data-raptor-mission-route]')).toHaveAttribute('data-route-phase','3');
      await expect(page.locator('[data-raptor-mission-focus]')).toContainText('Strike now');
      await expect(page.locator('[data-raptor-target-guidance]')).toContainText('STRIKE WINDOW');
      if(!flight.delay)await page.locator('[data-raptor-flight-stage]').screenshot({path:'scratch/raptor-flight-review/stoop-airborne-window.png'});
      await page.evaluate(()=>{(window as any).advanceHunt(225);});
      await page.keyboard.press('f');
      await page.evaluate(()=>{(window as any).stepHunt(25);});
      await expect(page.locator('[data-raptor-mission-progress]')).toHaveAttribute('data-stoop-readiness','throw');
      await expect(page.locator('[data-raptor-mission-focus]')).toContainText('Talons out');
      await expect(page.locator('[data-raptor-mission-route]')).toHaveAttribute('data-route-phase','3');
      const end=await canvas.evaluate((c:any)=>{
        const w=window as any;w.skipStoopRender=true;
        for(let i=0;i<30&&c._rhSnapshot().missionOutcome==='active';i++)w.stepHunt(25);
        return c._rhSnapshot();
      });
      await page.keyboard.up('Shift');
      expect(end.missionOutcome).toBe('success');
      expect(end.missionCatches).toBe(1);
      expect(end.raptorPosition.y).toBeGreaterThan(flight.species==='peregrine'?400:300);
      expect(await page.evaluate(()=>(window as any).__events.errors)).toEqual([]);
    });
  }

  test.describe('touch and sequential controls',()=>{
    test.use({hasTouch:true});
    for(const input of ['one finger','keyboard navigation']){
      test('keeps the selected dive through the catch using '+input,async({page})=>{
        await mount(page,'peregrine',{width:375,height:805});
        await page.addStyleTag({content:'#wrap{width:100%!important;max-width:100%}'});
        const canvas=page.locator('[data-raptor-canvas]'),settings=page.locator('.rh-flight-settings summary');
        const toggle=page.getByRole('checkbox',{name:'One-tap flight buttons'});
        await settings.tap();await expect(toggle).not.toBeChecked();
        await toggle.check();await settings.tap();
        const controls=page.locator('.rh-flight-controls-flight'),strike=controls.locator('.rh-flight-btn-strike');
        const dive=controls.getByRole('button',{name:'Dive',exact:true});
        await canvas.evaluate((c:any)=>{
          c._rhCommand('environment',{windSpeed:0,dayPhase:.43,cloudCover:.18});
          (window as any).advanceHunt(100);
          c.scrollIntoView({block:'start',behavior:'instant'});
        });
        await expect(page.locator('[data-raptor-mission-focus]')).toContainText('Tap Dive');
        await expect(page.locator('[data-raptor-metric=speed] .rh-flight-metric-value')).toHaveText('30 mph');
        await expect(page.locator('.rh-flight-mission-progress')).toContainText('30 / 180 mph');
        if(input==='one finger'){
          await dive.tap();
        } else {
          await dive.focus();await page.keyboard.press('Enter');
          await page.keyboard.press('Tab');await page.keyboard.press('Tab');
          await expect(strike).toBeFocused();
        }
        await expect(dive).toHaveAttribute('aria-pressed','true');
        await expect(dive).toContainText('Tap to stop');
        await canvas.evaluate((c:any)=>{
          const w=window as any;w.skipStoopRender=true;
          for(let i=0;i<290&&!c._rhSnapshot().strikeWindowOpen;i++)w.stepHunt(50);
          w.skipStoopRender=false;w.stepHunt(40);
        });
        await expect(strike).toHaveAttribute('data-strike-window','true');
        if(input==='one finger')await strike.tap();
        else await page.keyboard.press('Space');
        // Disabling the activated button may fire blur. The selected dive must
        // survive the handoff to the canvas until the talons actually reach prey.
        await expect(canvas).toBeFocused();
        await expect(strike).toBeDisabled();
        await expect(dive).toHaveAttribute('aria-pressed','true');
        const result=await canvas.evaluate((c:any)=>{
          const w=window as any;w.skipStoopRender=true;
          for(let i=0;i<80&&c._rhSnapshot().missionOutcome==='active';i++)w.stepHunt(25);
          return c._rhSnapshot();
        });
        expect(result.missionOutcome).toBe('success');
        expect(result.missionCatches).toBe(1);
        await expect(dive).toHaveAttribute('aria-pressed','false');
        expect(await page.evaluate(()=>(window as any).__events.errors)).toEqual([]);
      });
    }

    test('keeps touch controls reachable through rotation, fullscreen and a return to portrait', async ({page}) => {
      await mount(page, 'peregrine', {width: 375, height: 667});
      await page.addStyleTag({content:'#wrap{width:100%!important;max-width:100%}'});
      const canvas = page.locator('[data-raptor-canvas]');
      const shell = page.locator('[data-raptor-sim-shell]');
      const full = page.getByRole('button', {name:'Toggle fullscreen flight view',exact:true});
      await canvas.evaluate((c:any) => {
        c._rhCommand('environment',{windSpeed:0,dayPhase:.43,cloudCover:.18});
        (window as any).advanceHunt(100);
      });
      async function check(width:number, height:number) {
        await page.setViewportSize({width,height});
        await expect(shell).toHaveAttribute('data-raptor-short-window',String(width > height));
        await canvas.evaluate(c => c.scrollIntoView({block:'start',behavior:'instant'}));
        await expect.poll(async () => shell.evaluate(el => {
          const stage = el.querySelector('[data-raptor-flight-stage]')!.getBoundingClientRect();
          const issues = [];
          if (stage.top < -1 || stage.bottom > innerHeight + 1) issues.push('stage');
          for (const b of el.querySelectorAll<HTMLElement>('.rh-flight-primary-controls>button,.rh-flight-controls-flight>button')) {
            const r = b.getBoundingClientRect();
            if (r.width < 44 || r.height < 44 || r.bottom > innerHeight + 1 || r.left < 0 || r.right > innerWidth + 1 ||
                b.scrollWidth > b.clientWidth + 1 || b.scrollHeight > b.clientHeight + 1 ||
                !b.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2))) {
              issues.push(b.getAttribute('aria-label') || b.textContent);
            }
          }
          const regions = ['.rh-flight-telemetry-strip','.rh-flight-mission-hud','.rh-flight-state',
            '.rh-flight-touch-hint','.rh-scenic-toggle','.rh-flight-lock-meters','.rh-flight-reticle','.rh-flight-target-cue',
            '.rh-flight-wind','.rh-flight-attitude','.rh-flight-heading'];
          const boxes = regions.map(q => el.querySelector('[data-raptor-flight-stage] '+q)?.getBoundingClientRect());
          boxes.forEach((r, i) => {
            if (!r?.width || !r.height) return;
            for (let j = 0; j < i; j++) {
              const b = boxes[j];
              if (b?.width && b.height && Math.min(r.right,b.right)-Math.max(r.left,b.left)>1 &&
                  Math.min(r.bottom,b.bottom)-Math.max(r.top,b.top)>1) issues.push(regions[i]+' / '+regions[j]);
            }
          });
          return issues;
        }),{message:'Controls and guide positions at '+width+' × '+height}).toEqual([]);
        await expect(page.locator('.rh-flight-controls-flight>button')).toHaveCount(5);
        await expect(full).toBeInViewport({ratio:.99});
        await expect(page.locator('[data-raptor-lock-meters]')).toBeVisible();
      }
      await check(375,667);
      await check(844,390);
      await full.tap();
      await expect.poll(() => page.evaluate(() => !!document.fullscreenElement)).toBe(true);
      await check(844,390);
      await check(568,320);
      await page.evaluate(() => document.exitFullscreen());
      await check(568,320);
      await check(320,568);
      await check(390,844);
      await expect(shell.locator('[data-raptor-flight-stage]>.rh-flight-attitude')).toHaveCount(1);
      await expect(shell.locator('.rh-flight-aux-controls>*')).toHaveCount(0);
      await expect(shell.locator('.rh-flight-telemetry-strip')).toHaveCount(1);
      expect(await page.evaluate(()=>(window as any).__events.errors)).toEqual([]);
    });

    for(const viewport of [{width:320,height:568},{width:390,height:844},{width:568,height:320},{width:844,height:390}]){
      test('holds Dive through a second-finger strike at '+viewport.width+'px',async({page,browserName})=>{
        test.skip(browserName!=='chromium','Real simultaneous touch contacts use the Chromium input protocol');
        await mount(page,'peregrine',viewport);
        await page.addStyleTag({content:'#wrap{width:100%!important;max-width:100%}'});
        const canvas=page.locator('[data-raptor-canvas]');
        const dive=page.getByRole('button',{name:/^Hold to dive/}),strike=page.locator('.rh-flight-btn-strike');
        await canvas.evaluate((c:any)=>{
          const w=window as any;
          c._rhCommand('environment',{windSpeed:0,dayPhase:.43,cloudCover:.18});
          w.advanceHunt(100);
          c.scrollIntoView({block:'start',behavior:'instant'});
        });
        await expect(canvas).toBeInViewport({ratio:.99});
        for(const button of [dive,strike]){
          await expect(button).toBeInViewport({ratio:.99});
          expect((await button.boundingBox())!.height).toBeGreaterThanOrEqual(44);
        }
        const meters=page.locator('[data-raptor-lock-meters]');
        await expect(meters).toBeVisible();
        expect(await meters.evaluate(el=>{
          const r=el.getBoundingClientRect(),sight=document.querySelector('.rh-flight-reticle')!.getBoundingClientRect();
          return sight.top-r.bottom;
        })).toBeGreaterThan(0);
        const point=async(button:typeof dive,id:number)=>{
          const r=(await button.boundingBox())!;
          return {x:r.x+r.width/2,y:r.y+r.height/2,id};
        };
        const primary=await point(dive,11),secondary=await point(strike,15);
        const session=await page.context().newCDPSession(page);
        try {
          const press=(touchPoints:typeof primary[])=>session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints});
          await press([primary]);
          await expect(dive).toHaveAttribute('aria-pressed','true');
          await session.send('Input.dispatchTouchEvent',{type:'touchCancel',touchPoints:[]});
          await expect(dive).toHaveAttribute('aria-pressed','false');
          await press([primary]);
          const run=await canvas.evaluate((c:any)=>{
            const w=window as any;w.skipStoopRender=true;
            for(let i=0;i<290&&!c._rhSnapshot().strikeWindowOpen;i++)w.stepHunt(50);
            w.skipStoopRender=false;w.stepHunt(40);
            return c._rhSnapshot();
          });
          expect(run.diveActive).toBe(true);
          expect(run.strikeWindowOpen).toBe(true);
          await expect(strike).toHaveAttribute('data-strike-window','true');
          await expect(strike.locator('.rh-flight-touch-verb')).toHaveText('Tap now');
          await expect(meters).toBeHidden();
          await expect(page.locator('[data-readout-kind=strike] .rh-flight-readout-value')).toHaveText('Ready');
          expect(Math.abs((await point(strike,15)).y-secondary.y)).toBeLessThan(1);
          await press([primary,secondary]);
          await expect(dive).toHaveAttribute('aria-pressed','true');
          await expect(strike).toBeDisabled();
          expect(await canvas.evaluate((c:any)=>c._rhSnapshot().talonThrowActive)).toBe(true);
          const end=await canvas.evaluate((c:any)=>{
            const w=window as any;w.skipStoopRender=true;
            for(let i=0;i<80&&c._rhSnapshot().missionOutcome==='active';i++)w.stepHunt(25);
            return c._rhSnapshot();
          });
          expect(end.missionOutcome).toBe('success');
          expect(end.missionCatches).toBe(1);
          await session.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
          await expect(dive).toHaveAttribute('aria-pressed','false');
          expect(await page.evaluate(()=>(window as any).__events.errors)).toEqual([]);
        } finally { await session.detach(); }
      });
    }
  });

  test('requires a qualifying catch and preserves clear readiness through pause and restart',async({page})=>{
    await mount(page);
    const canvas=page.locator('[data-raptor-canvas]'),panel=page.locator('[data-raptor-mission-progress]'),meter=page.getByRole('progressbar',{name:'Dive speed requirement',exact:true}),route=page.locator('[data-raptor-mission-route]');
    await canvas.evaluate((c:any)=>{const w=window as any;w.placeHuntPrey(3);c._rhCommand('strike');w.stepHunt(1);});
    await expect(route).toHaveAttribute('data-route-outcome','active');
    await expect(page.locator('[data-raptor-strike-review]')).toContainText('High Stoop needs a catch while diving at 180 mph or faster');
    expect(await canvas.evaluate((c:any)=>c._rhSnapshot().missionCatches)).toBe(1);
    const dive=await canvas.evaluate((c:any)=>{const w=window as any;w.skipStoopRender=true;c._rhCommand('hold',{key:'shift',pressed:true});let reached=false;for(let i=0;i<500;i++){w.stepHunt(50);const s=c._rhSnapshot();if(s.speedMph>=182&&s.diveActive){reached=true;break;}if(s.crashed)break;}w.skipStoopRender=false;w.stepHunt(25);return {reached,snapshot:c._rhSnapshot()};});
    expect(dive.reached).toBe(true);expect(dive.snapshot.diveActive).toBe(true);await expect(route).toHaveAttribute('data-route-outcome','active');await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(meter).toHaveAttribute('aria-valuemax','180');await expect(meter).toHaveAttribute('aria-valuenow','180');await expect(meter).toHaveAttribute('aria-valuetext',/successful catch is still required/);await expect(meter).not.toHaveAttribute('aria-valuetext',/100% complete/);await expect(panel).toContainText('left');
    // Reacquire the target immediately, before its next terrain update.
    await canvas.evaluate((c:any)=>{const w=window as any;w.placeHuntPrey(3);c._rhCommand('scenic',false);});
    await expect(route).toHaveAttribute('data-route-phase','3');await expect(page.locator('[data-raptor-mission-focus]')).toContainText('Strike now');
    await page.locator('[data-raptor-flight-stage]').screenshot({path:'scratch/raptor-flight-review/stoop-strike-readiness.png',timeout:90000});
    const frozen=await canvas.evaluate((c:any)=>{c._rhCommand('pause');return c._rhSnapshot();});const textBefore=await panel.textContent();
    await page.evaluate(()=>{(window as any).stepHunt(60000);});expect(await canvas.evaluate((c:any)=>c._rhSnapshot().motionTimeMs)).toBe(frozen.motionTimeMs);await expect(panel).toHaveText(textBefore!);
    await canvas.evaluate((c:any)=>{const w=window as any;c._rhCommand('pause');c._rhCommand('hold',{key:'shift',pressed:true});w.stepHunt(1);w.placeHuntPrey(3);c._rhCommand('strike');w.stepHunt(1);});
    await expect(page.getByRole('dialog',{name:'Mission complete',exact:true})).toBeVisible();await expect(route).toHaveAttribute('data-route-phase','4');await expect(route).toHaveAttribute('data-route-outcome','success');await expect(page.getByRole('progressbar',{name:'Mission completion',exact:true})).toHaveAttribute('aria-valuenow','100');
    await page.setViewportSize({width:440,height:1000});await page.addStyleTag({content:'#wrap{width:420px}'});await page.waitForFunction(()=>document.querySelector<HTMLCanvasElement>('[data-raptor-canvas]')!.width<420);await page.evaluate(()=>{(window as any).stepHunt(25);});
    await page.getByRole('button',{name:'Fly again',exact:true}).click();await expect(page.getByRole('dialog')).toHaveCount(0);await expect(route).toHaveAttribute('data-route-outcome','active');await expect(meter).toHaveAttribute('aria-valuemax','180');expect(await canvas.evaluate((c:any)=>c._rhSnapshot().missionCatches)).toBe(0);
    await page.evaluate(()=>{(window as any).advanceHunt(150);});await expect(panel).toContainText('180 mph');
    const bounds=await panel.evaluate(el=>{const r=el.getBoundingClientRect(),host=el.parentElement!.getBoundingClientRect();return {left:r.left-host.left,right:host.right-r.right,overflow:el.scrollWidth-el.clientWidth};});expect(bounds.left).toBeGreaterThanOrEqual(0);expect(bounds.right).toBeGreaterThanOrEqual(0);expect(bounds.overflow).toBeLessThanOrEqual(1);
    await page.locator('[data-raptor-flight-stage]').screenshot({path:'scratch/raptor-flight-review/stoop-guidance-420.png',timeout:90000});
    expect(await page.evaluate(()=>(window as any).__events.errors)).toEqual([]);
  });
});
