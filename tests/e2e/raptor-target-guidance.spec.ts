import { test, expect } from '@playwright/test';
import { GlHarness } from './helpers/stem_gl_harness';
test.use({video:'off'});
for(const width of [1100,420])test.describe('Raptor target guidance '+width,()=>{
  test.describe.configure({mode:'serial',timeout:300000});
  const harness=new GlHarness({toolFile:'stem_lab/stem_tool_raptorhunt.js',toolId:'raptorHunt',width,height:700,appStyles:true,probes:'window.AlloPostFXEnabled = false;'});
  test.beforeAll(async()=>{await harness.start();});test.afterAll(async()=>{await harness.stop();});
  test.afterEach(async({page})=>{await harness.destroy(page);});
  test('keeps edge bearings and captions readable and respects flight display modes',async({page})=>{
    await page.setViewportSize({width:Math.max(width,420),height:900});
    await page.addInitScript(()=>{
      let clock=1000,nextId=1,seed=731;const callbacks=new Map<number,FrameRequestCallback>();
      Math.random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
      performance.now=()=>clock;
      window.requestAnimationFrame=cb=>{const id=nextId++;callbacks.set(id,cb);return id;};
      window.cancelAnimationFrame=id=>{callbacks.delete(id);};
      (window as any).advanceFlight=(ms=16.667)=>{clock+=ms;const pending=Array.from(callbacks.values());callbacks.clear();pending.forEach(cb=>cb(clock));};
    });
    await harness.mount(page,{raptorHunt:{activeSection:'hunt',selectedSpecies:'peregrine',activeMission:'open',flightSession:{speciesId:'peregrine',missionId:'open'},huntTutorialDismissed:true,graphicsQuality:'low'}},"document.querySelector('[data-raptor-canvas]')?._rhSnapshot");
    const command=async(action:string,value?:any)=>page.locator('[data-raptor-canvas]').evaluate((c:any,{action,value})=>{c._rhCommand(action,value);(window as any).advanceFlight();return c._rhSnapshot();},{action,value});
    const tracker=page.locator('.rh-target-tracker');
    for(const [x,y,edge] of [[-1.6,1.4,'left-top'],[1.6,1.4,'right-top'],[-1.6,-1.4,'left-bottom'],[1.6,-1.4,'right-bottom'],
      [0,-1.6,'bottom'],[0,1.6,'top'],[-1.6,0,'left'],[1.6,0,'right'],
      [-.75,.7,''],[0,.8,''],[.72,.67,''],[.8,.14,''],[-.48,-.81,''],[0,0,'']] as const){
      const frame=await command('targetProbe',{ndcX:x,ndcY:y,ndcZ:0});
      const bounds=await tracker.evaluate(el=>{
        const marker=el.getBoundingClientRect(),label=el.querySelector('.rh-target-label')!.getBoundingClientRect(),host=el.parentElement!.getBoundingClientRect();
        const rect=(r:DOMRect)=>({left:r.left-host.left,top:r.top-host.top,right:r.right-host.left,bottom:r.bottom-host.top});
        const obstacles=Array.from(el.parentElement!.querySelectorAll('.rh-flight-mission-hud,.rh-flight-telemetry-strip,.rh-flight-key-guide,.rh-flight-altitude-gauge,.rh-scenic-toggle,.rh-practice-toggle,.rh-flight-wind,.rh-flight-heading,.rh-flight-attitude,.rh-flight-state,.rh-flight-lock-meters,.rh-flight-target-cue,.rh-flight-reticle')).map(node=>({...rect(node.getBoundingClientRect()),name:node.className}));
        return {obstacles,marker:rect(marker),label:rect(label),width:host.width,height:host.height,edge:(el as HTMLElement).dataset.targetEdge,arrow:getComputedStyle(el,'::after').content};
      });
      const birdX=(1+frame.raptorNdcX)*bounds.width/2,birdY=(1-frame.raptorNdcY)*bounds.height/2;
      const caption=bounds.label;
      expect(birdX<caption.left||birdX>caption.right||birdY<caption.top||birdY>caption.bottom).toBe(true);
      expect(bounds.edge).toBe(edge);
      for(const rect of [bounds.marker,bounds.label]){expect(rect.left).toBeGreaterThanOrEqual(0);expect(rect.top).toBeGreaterThanOrEqual(0);expect(rect.right).toBeLessThanOrEqual(bounds.width);expect(rect.bottom).toBeLessThanOrEqual(bounds.height);}
      expect(bounds.arrow).toBe(edge?'""':'none');
      if(edge){
        const m=bounds.marker;
        expect(birdX+6<=m.left||birdX-6>=m.right||birdY+6<=m.top||birdY-6>=m.bottom).toBe(true);
        expect(caption.left>=m.right||caption.right<=m.left||caption.top>=m.bottom||caption.bottom<=m.top).toBe(true);
      }
      if(!edge){
        // Only the caption can dodge an instrument. The animal stays at its projected pixel.
        expect(Math.abs(bounds.marker.left+24-(x*.5+.5)*bounds.width)).toBeLessThan(1);
        expect(Math.abs(bounds.marker.top+24-(-y*.5+.5)*bounds.height)).toBeLessThan(1);
        const m=bounds.marker,l=bounds.label;
        expect(l.left>=m.right||l.right<=m.left||l.top>=m.bottom||l.bottom<=m.top).toBe(true);
      }
      for(const r of edge?[bounds.marker,bounds.label]:[bounds.label])for(const obstacle of bounds.obstacles){
        const overlap=Math.max(0,Math.min(r.right,obstacle.right)-Math.max(r.left,obstacle.left))*Math.max(0,Math.min(r.bottom,obstacle.bottom)-Math.max(r.top,obstacle.top));
        expect(overlap,JSON.stringify({edge,r,obstacle})).toBe(0);
      }
    }
    if(width===1100){
      const guide=page.locator('.rh-flight-key-guide');
      expect(await guide.locator('.rh-flight-key').count()).toBeGreaterThanOrEqual(3);
      expect(await guide.evaluate(el=>el.clientHeight)).toBeLessThan(34);
    }
    await command('targetProbe',{ndcX:1.6,ndcY:-1.4,ndcZ:0});
    await page.screenshot({fullPage:true,clip:(await page.locator('[data-raptor-flight-stage]').boundingBox())!,path:'scratch/raptor-flight-review/target-guidance-'+width+'.png',timeout:90000});
    let snap=await command('assist');expect(snap.assistEnabled).toBe(false);expect(snap.targetGuideVisible).toBe(false);expect(snap.targetHaloVisible).toBe(false);await expect(tracker).toBeHidden();
    snap=await command('assist');expect(snap.assistEnabled).toBe(true);await expect(tracker).toBeVisible();
    await page.getByRole('button',{name:'Scenic view',exact:true}).click();
    snap=await command('targetProbe',{ndcX:1.6,ndcY:-1.4,ndcZ:0});expect(snap.targetGuideVisible).toBe(false);expect(snap.targetHaloVisible).toBe(false);await expect(tracker).toBeHidden();
    await page.getByRole('button',{name:'Scenic view',exact:true}).click();await command('targetProbe',{ndcX:0,ndcY:0,ndcZ:0});await expect(tracker).toBeVisible();
    snap=await command('trail');expect(snap.targetGuideVisible).toBe(false);expect(snap.targetHaloVisible).toBe(false);await expect(tracker).toBeHidden();
    await command('trail');await expect(tracker).toBeVisible();
    await page.emulateMedia({reducedMotion:'reduce'});
    // The browser delivers the media-query change asynchronously after emulation.
    await expect.poll(()=>page.locator('[data-raptor-canvas]').evaluate((c:any)=>c._rhSnapshot().reducedMotion)).toBe(true);
    snap=await command('targetProbe',{ndcX:1.6,ndcY:0,ndcZ:0});expect(snap.reducedMotion).toBe(true);expect(snap.targetGuideVisible).toBe(false);await expect(tracker).toBeVisible();
    await command('targetProbe',{ndcX:0,ndcY:0,ndcZ:2});await expect(tracker).toBeHidden();
    expect(await page.evaluate(()=>(window as any).__events.errors)).toEqual([]);
  });
});
