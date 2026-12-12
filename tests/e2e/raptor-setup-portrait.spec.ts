import { readFileSync } from 'node:fs';
import { test, expect, type Page } from '@playwright/test';
import { GlHarness } from './helpers/stem_gl_harness';

test.use({ video: 'off', trace: 'off', hasTouch: true });
test.describe.configure({ retries: 0, timeout: 180000 });
const probes = `
  window.AlloPostFXEnabled=false;
  window.previews=[];
  window.launchEvents=[];
  (() => {
    const Renderer=THREE.WebGLRenderer;
    THREE.WebGLRenderer=function(options){
      const r=new Renderer(options);
      if(!r.domElement.hasAttribute('data-raptor-preview')){
        window.launchEvents.push('flight');
        return r;
      }
      const draw=r.render.bind(r), dispose=r.dispose.bind(r);
      const view={renders:0,disposed:0,canvas:r.domElement};
      window.previews.push(view);
      window.launchEvents.push('preview');
      r.render=function(scene,camera){
        const result=draw(scene,camera);
        view.renders++;
        view.scene=scene;view.camera=camera;
        view.memory={...r.info.memory};
        if(view.renders===1){
          const gl=r.getContext(),w=gl.drawingBufferWidth,h=gl.drawingBufferHeight;
          const pixels=new Uint8Array(w*h*4);
          gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,pixels);
          let solid=0;
          for(let i=3;i<pixels.length;i+=4)if(pixels[i]>200)solid++;
          view.coverage=solid/(w*h);
        }
        return result;
      };
      r.dispose=()=>{view.disposed++;window.launchEvents.push('dispose');dispose();};
      return r;
    };
  })();`;
const lab = new GlHarness({ toolId:'raptorHunt', toolFile:'stem_lab/stem_tool_raptorhunt.js',
  width:1220,height:850,layout:'document',appStyles:true,probes,extraScripts:['node_modules/axe-core/axe.min.js'] });

test.beforeAll(async () => lab.start());
test.afterAll(async () => lab.stop());
test.afterEach(async ({page}) => lab.destroy(page));

async function mount(page: Page) {
  await page.setViewportSize({width:1280,height:900});
  await lab.mount(page,{raptorHunt:{activeSection:'hunt',selectedSpecies:'peregrine',
    huntTutorialDismissed:true,graphicsQuality:'balanced'}},undefined,{expectCanvas:false});
  await page.addStyleTag({content:'#wrap{width:100%;height:100vh;overflow:auto}'});
}
async function ready(page:Page, species:string) {
  await expect(page.locator('.rh-launch-art')).toHaveAttribute('data-preview-species',species,{timeout:30000});
}
const count = (page:Page) => page.evaluate(()=>(window as any).previews[0].renders);

test('all species names follow the language while preserving the selected model and angle', async ({page}) => {
  const index = JSON.parse(readFileSync('lang/stem/shard_index.json','utf8'));
  const shard = index.shards[index.tools.raptorhunt-1];
  const labels = (slug:string) => JSON.parse(readFileSync('lang/stem/'+slug+'.'+shard+'.js','utf8')).stem.raptorhunt;
  await mount(page);
  await ready(page,'peregrine');
  const select = page.locator('[data-raptor-species-select]');
  const english = await select.locator('option').allTextContents();
  expect(english).toHaveLength(23);
  await select.selectOption('swainsons');
  await ready(page,'swainsons');
  const spin = page.locator('[data-raptor-preview]');
  await spin.press('Home');
  await spin.press('ArrowRight');
  await expect(spin).toHaveAttribute('aria-valuenow','-170');
  const rig = () => page.evaluate(()=>(window as any).previews[0].scene.getObjectByName('raptor-head-rig').uuid);
  const original = await rig();
  for (const lang of ['french','french_canadian','spanish_latin_america','spanish_castilian']) {
    const terms = labels(lang);
    await page.evaluate(words => {
      const w=window as any;
      w.__ctx.t = (key:string, fallback:string) => words[key.replace(/^stem\.raptorhunt\./,'')] ?? fallback;
      w.__rerender();
    },terms);
    await expect(spin).toHaveAccessibleName(terms.preview_rotate.replace('{name}',terms.swainsons)+' · '+terms.study_region_head);
    await expect(spin).toHaveAttribute('aria-valuenow','-170');
    await expect(select).toHaveValue('swainsons');
    const names = await select.locator('option').allTextContents();
    expect(names.filter((q,i)=>q===english[i]||!q.trim()),lang).toEqual([]);
    expect(new Set(names).size).toBe(english.length);
  }
  expect(await rig()).toBe(original);
  expect(await page.evaluate(()=>(window as any).previews.length)).toBe(1);
  await page.evaluate(()=>{
    const w=window as any;
    w.__ctx.t = (key:string, fallback:string) => fallback || key;
    w.__rerender();
  });
  await expect(spin).toHaveAccessibleName(/Swainson's Hawk.*Head and beak/);
  await expect(spin).toHaveAttribute('aria-valuenow','-170');
  expect(await page.evaluate(()=>(window as any).__events.errors)).toEqual([]);
});

test('the chooser renders a single 3D specimen on demand, rotates it and releases it before a flight', async ({page}) => {
  const errors:string[]=[];
  page.on('pageerror',e=>errors.push(e.message));
  await mount(page);
  await ready(page,'peregrine');
  const spin=page.locator('[data-raptor-preview]'), button=page.locator('[data-preview-toggle]');
  const card=page.locator('.rh-launch-art');
  await expect(page.locator('[data-raptor-canvas]')).toHaveCount(0);
  await expect(spin).toHaveRole('slider');
  await expect(spin).toHaveAccessibleName(/Peregrine Falcon.*Head and beak/);
  await expect(spin).toHaveAccessibleDescription(/arrow keys/);
  await expect(button).toHaveAccessibleName('Whole bird');
  const start=await page.evaluate(()=>{
    const w=window as any, v=w.previews[0], scene=v.scene;
    return {events:w.launchEvents,coverage:v.coverage,camera:v.camera.isOrthographicCamera,
      name:scene.getObjectByName('raptor-head-rig').parent.getObjectByName('raptor-contour-body').name,
      mission:w.__toolData.raptorHunt.flightSession};
  });
  expect(start.events).toEqual(['preview']);
  expect(start.name).toBe('raptor-contour-body');
  expect(start.camera).toBe(true);
  expect(start.coverage).toBeGreaterThan(.08);
  expect(start.coverage).toBeLessThan(.8);
  expect(start.mission).toBeFalsy();
  await spin.press('Home');
  await expect(spin).toHaveAttribute('aria-valuenow','-180');
  await spin.press('ArrowRight');
  await expect(spin).toHaveAttribute('aria-valuetext','-170 degrees');
  await spin.press('End');
  await expect(spin).toHaveAttribute('aria-valuenow','180');
  const box=(await spin.boundingBox())!;
  await page.mouse.move(box.x+box.width*.69,box.y+box.height*.52);
  await page.mouse.down();
  await page.mouse.move(box.x+box.width*.24,box.y+box.height*.52,{steps:5});
  await page.mouse.up();
  await expect.poll(async()=>Number(await spin.getAttribute('aria-valuenow'))).toBeLessThan(100);
  await button.press('Enter');
  await expect(card).toHaveAttribute('data-preview-mode','whole');
  await expect(button).toHaveAccessibleName('Head and beak');
  await expect(spin).toHaveAccessibleName(/Peregrine Falcon.*Whole bird/);
  const idle=await count(page);
  await page.waitForTimeout(330);
  expect(await count(page)).toBe(idle);
  await page.locator('[data-raptor-start-flight]').click();
  await page.waitForFunction(()=>!!(document.querySelector('[data-raptor-canvas]') as any)?._rhSnapshot,null,{timeout:60000});
  await expect(spin).toHaveCount(0);
  const result=await page.evaluate(()=>{
    const w=window as any,v=w.previews[0];
    return {events:w.launchEvents,renders:v.renders,removed:!v.scene.getObjectByName('raptor-head-rig'),
      active:w.__toolData.raptorHunt.flightSession.speciesId,errors:w.__events.errors};
  });
  expect(result.events).toEqual(['preview','dispose','flight']);
  expect(result.removed).toBe(true);
  expect(result.renders).toBe(idle);
  expect(result.active).toBe('peregrine');
  expect(result.errors).toEqual([]);
  expect(errors).toEqual([]);
});

test('species and habitat follow the last selection through touch, rapid changes and resize', async ({page}) => {
  await mount(page);
  await ready(page,'peregrine');
  const spin=page.locator('[data-raptor-preview]'),button=page.locator('[data-preview-toggle]');
  const select=page.locator('[data-raptor-species-select]'),horizon=page.locator('.rh-portrait-horizon');
  await expect(horizon).toHaveAttribute('data-habitat','cliff');
  await select.evaluate((el:HTMLSelectElement)=>{
    for(const id of ['greatHorned','osprey','peregrine','barred','greatHorned']){
      el.value=id;el.dispatchEvent(new Event('change',{bubbles:true}));
    }
  });
  await page.setViewportSize({width:390,height:800});
  await ready(page,'greatHorned');
  await expect(spin).toHaveAccessibleName(/Great Horned Owl.*Head and beak/);
  await expect(horizon).toHaveAttribute('data-habitat','forest-night');
  await expect(page.locator('[data-raptor-start-flight]')).toBeInViewport({ratio:.99});
  await button.tap();
  await expect(button).toHaveAccessibleName('Head and beak');
  const b=(await spin.boundingBox())!, ctl=(await button.boundingBox())!;
  expect(b.y+b.height).toBeLessThanOrEqual(ctl.y+1);
  expect(ctl.height).toBeGreaterThanOrEqual(44);
  const cdp=await page.context().newCDPSession(page);
  for(const [type,f] of [['touchStart',.22],['touchMove',.65],['touchEnd',0]] as const){
    await cdp.send('Input.dispatchTouchEvent',{type,touchPoints:f?[{id:2,x:b.x+b.width*f,y:b.y+b.height/2}]:[]});
  }
  await cdp.detach();
  await expect.poll(async()=>Number(await spin.getAttribute('aria-valuenow'))).toBeGreaterThan(80);
  const violations=await page.evaluate(async()=>{
    const result=await (window as any).axe.run('.rh-launch-art',{runOnly:{type:'rule',
      values:['aria-required-attr','aria-valid-attr-value','aria-input-field-name','aria-allowed-attr','aria-roles','nested-interactive','button-name','color-contrast']}});
    return result.violations.map((v:any)=>v.id);
  });
  expect(violations).toEqual([]);
  await page.locator('[data-browse-flights]').tap();
  await page.locator('[data-raptor-mode-card=fishDive]').tap();
  await expect(select).toHaveValue('osprey');
  await page.getByRole('button',{name:/Review flight/}).tap();
  await ready(page,'osprey');
  await select.selectOption('greatHorned');
  await ready(page,'greatHorned');
  await expect(horizon).toHaveAttribute('data-habitat','lake');
  await page.locator('[data-quick-flight=open]').tap();
  await expect(page.locator('[data-quick-flight=open]')).toHaveAttribute('aria-pressed','true');
  await expect(horizon).toHaveAttribute('data-habitat','forest-night');
  await expect(spin).toHaveAccessibleName(/Great Horned Owl.*Whole bird/);
  await page.setViewportSize({width:320,height:780});
  await select.selectOption('peregrine');
  await ready(page,'peregrine');
  const result=await page.evaluate(()=>{
    const w=window as any;
    return {events:w.launchEvents, width:document.documentElement.scrollWidth,
      active:w.__toolData.raptorHunt.flightSession, errors:w.__events.errors};
  });
  expect(result.width).toBeLessThanOrEqual(320);
  expect(result.events).toEqual(['preview']);
  expect(result.active).toBeFalsy();
  expect(result.errors).toEqual([]);
});

test('a lost preview context falls back to the field plate and restores the selected bird', async ({page}) => {
  await mount(page);
  await ready(page,'peregrine');
  const spin=page.locator('[data-raptor-preview]'),button=page.locator('[data-preview-toggle]');
  await spin.evaluate((el:HTMLCanvasElement)=>{
    const gl=el.getContext('webgl2')||el.getContext('webgl')!;
    const ext=gl.getExtension('WEBGL_lose_context')!;
    (window as any).lostPortrait=ext;
    ext.loseContext();
  });
  await expect(spin).toBeHidden();
  await expect(button).toBeHidden();
  await expect(page.locator('.rh-launch-art .rh-field-bird')).toBeVisible();
  await expect(page.locator('[data-raptor-start-flight]')).toBeEnabled();
  await page.locator('[data-raptor-species-select]').selectOption('kestrel');
  await page.evaluate(()=>(window as any).lostPortrait.restoreContext());
  await ready(page,'kestrel');
  await expect(spin).toHaveAccessibleName(/Kestrel/);
  await spin.press('End');
  await expect(spin).toHaveAttribute('aria-valuenow','180');
  expect(await page.evaluate(()=>(window as any).launchEvents)).toEqual(['preview']);
  expect(await page.evaluate(()=>(window as any).__events.errors)).toEqual([]);
});

test('the setup remains usable when no preview context is available', async ({page}) => {
  await page.addInitScript(()=>{
    const original=HTMLCanvasElement.prototype.getContext;
    (HTMLCanvasElement.prototype as any).getContext=function(kind:string,...args:any[]){
      if(this.hasAttribute('data-raptor-preview') && kind.startsWith('webgl')){
        (window as any).contextAttempted=true;
        return null;
      }
      return (original as any).call(this,kind,...args);
    };
  });
  await mount(page);
  await page.waitForFunction(()=>(window as any).contextAttempted);
  await expect(page.locator('[data-raptor-preview]')).toBeHidden();
  await expect(page.locator('[data-preview-toggle]')).toBeHidden();
  await expect(page.locator('.rh-launch-art .rh-field-bird')).toBeVisible();
  await page.locator('[data-raptor-species-select]').selectOption('barred');
  await expect(page.locator('[data-raptor-species-select]')).toHaveValue('barred');
  await expect(page.locator('[data-raptor-start-flight]')).toBeEnabled();
  expect(await page.evaluate(()=>(window as any).__events.errors)).toEqual([]);
});

test('Edit setup cancels preparation without beginning a mission or leaving a render loop', async ({page}) => {
  await mount(page);
  await ready(page,'peregrine');
  const start=page.locator('[data-raptor-start-flight]');
  await start.click();
  const preparing=page.locator('[data-raptor-preparation]');
  await expect(preparing).toBeVisible();
  await expect(preparing).toContainText('Peregrine Falcon');
  await expect(preparing.getByRole('progressbar')).toHaveAccessibleName('Preparing flight');
  await expect(page.locator('[data-raptor-controls]')).toHaveAttribute('inert','');
  await page.waitForFunction(()=>{
    const p=document.querySelector('[data-raptor-preparation] progress') as HTMLProgressElement;
    return p && p.max>1 && p.value>0 && p.value<p.max;
  });
  const state=await page.locator('[data-raptor-canvas]').evaluate((el:any)=>{
    (window as any).abandoned=el;
    return {hasReadings:!!el._rhSnapshot,ready:el.dataset.raptorRendererReady};
  });
  expect(state.hasReadings).toBe(false);
  expect(state.ready).toBeFalsy();
  await preparing.getByRole('button',{name:'Edit setup'}).click();
  await expect(page.locator('[data-raptor-canvas]')).toHaveCount(0);
  await expect(page.locator('.rh-launch')).toBeFocused();
  await ready(page,'peregrine');
  await page.waitForTimeout(200);
  const after=await page.evaluate(()=>{
    const w=window as any,c=w.abandoned;
    return {flight:w.__toolData.raptorHunt.flightSession,connected:c.isConnected,readings:!!c._rhSnapshot,controls:!!c._rhCommand,
      ready:c.dataset.raptorRendererReady,history:w.launchEvents,errors:w.__events.errors};
  });
  expect(after.history).toEqual(['preview','dispose','flight','preview']);
  expect(after.flight).toBeFalsy();
  expect(after.connected||after.readings||after.controls||after.ready).toBeFalsy();
  expect(after.errors).toEqual([]);
});
