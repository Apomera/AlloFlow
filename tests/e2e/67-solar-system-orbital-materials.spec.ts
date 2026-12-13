import { test, expect } from '@playwright/test';
import { GlHarness } from './helpers/stem_gl_harness';
const probes = `const add = THREE.Scene.prototype.add;
THREE.Scene.prototype.add = function(...objects) {
  if(objects.some(o => /^solar-world-/.test(o.name))) {
    window.__solarScene = this;
    this.onBeforeRender = function(renderer, scene, camera) { window.__solarRenderer=renderer; window.__solarCamera=camera; };
  }
  return add.apply(this, objects);
};`;
const harness = new GlHarness({toolFile:'stem_lab/stem_tool_solarsystem.js',toolId:'solarSystem',width:1180,height:900,appStyles:true,layout:'document',probes});
const phone = new GlHarness({toolFile:'stem_lab/stem_tool_solarsystem.js',toolId:'solarSystem',width:360,height:820,appStyles:true,layout:'document',probes});
test.beforeAll(async()=>{await harness.start();await phone.start();});
test.afterAll(async()=>{await harness.stop();await phone.stop();});
test.beforeEach(async({page})=>{
  await page.addInitScript(()=>{(window as any).AlloPostFXEnabled=false;});
});
test.afterEach(async({page})=>harness.destroy(page));
test.describe.configure({timeout:300000});
test.use({video:'off',trace:'off'});

test('directional planet materials render and release their GPU textures', async({page},info)=>{
  await page.emulateMedia({reducedMotion:'reduce'});
  await harness.mount(page,{solarSystem:{tutorialDismissed:true,paused:true,orreryMode:false,solarMissionDashboardOpen:false}});
  const canvas=page.locator('canvas.solar3d-canvas'); await canvas.scrollIntoViewIfNeeded();
  await page.waitForFunction(()=>!!(window as any).__solarRenderer);
  const state=await page.evaluate(()=>{
    const scene=(window as any).__solarScene;
    const earth=scene.getObjectByName('solar-world-Earth');
    const textures:any[]=[];
    const moons:any[]=[];
    scene.traverse((o:any)=>{const m=o.material;if(!m)return;
      if(o.userData.isMoon) moons.push(o);
      for(const texture of [m.map,m.bumpMap,m.roughnessMap]) if(texture)textures.push(texture);
      Object.values(m.uniforms||{}).forEach((u:any)=>{if(u.value?.isTexture)textures.push(u.value);});
    });
    const unique=[...new Set(textures)];
    (window as any).__disposedTextures=0;
    unique.forEach(t=>t.addEventListener('dispose',()=>{(window as any).__disposedTextures++;}));
    return {moonCount:moons.length,baked:moons.filter(m=>m.material.map||m.material.bumpMap).length,airless:!!scene.getObjectByName('solar-atmosphere-Mercury'), atmosphere:earth._atmosGlow.material.name,metalness:earth.material.metalness,relief:!!earth.material.bumpMap,mask:!!earth.material.roughnessMap,textures:unique.length};
  });
  expect(state.moonCount).toBe(19);
  expect(state.baked).toBe(0);
  expect(state.airless).toBe(false);expect(state.atmosphere).toBe('solar-directional-atmosphere');expect(state.metalness).toBe(0);expect(state.mask).toBe(true);expect(state.relief).toBe(true);
  for(const key of ['Earth','Saturn','Mercury']) {
    await page.getByRole('button',{name:'Select planet: '+key,exact:true}).click();
    await page.getByRole('button',{name:'Sunlit view',exact:true}).click();
    await page.waitForFunction((key)=>{const scene=(window as any).__solarScene;const world=scene.getObjectByName('solar-world-'+key);return (window as any).__solarCamera.position.distanceTo(world.position)<Number(document.querySelector('canvas.solar3d-canvas')?.getAttribute('data-focus-distance'))+0.15;},key,{timeout:60000});
    await canvas.screenshot({path:info.outputPath(key.toLowerCase()+'-orbital-closeup.png'),timeout:60000});
  }
  await page.getByRole('button',{name:'Select planet: Earth',exact:true}).click();
  const position=await page.evaluate(()=>(window as any).__solarScene.getObjectByName('solar-world-Earth').position.toArray());
  await page.getByRole('button',{name:'Crescent view',exact:true}).click();
  await expect(canvas).toHaveAttribute('data-observation-view','crescent');
  await canvas.screenshot({path:info.outputPath('earth-crescent.png'),timeout:60000});
  await page.getByRole('button',{name:'Above orbit',exact:true}).click();
  await expect(canvas).toHaveAttribute('data-observation-view','polar');
  expect(await page.evaluate(()=>(window as any).__solarScene.getObjectByName('solar-world-Earth').position.toArray())).toEqual(position);
  const light=await page.evaluate(()=>{
    const scene=(window as any).__solarScene;const world=scene.getObjectByName('solar-world-Saturn');
    let band:any;world.traverse((o:any)=>{if(o.name==='solar-ring-band')band=o;});
    const expected=new (window as any).THREE.Vector3(0,0,0);band.worldToLocal(expected);
    return expected.distanceTo(band.material.uniforms.localSun.value);
  });
  expect(light).toBeLessThan(0.00001);
  expect((await page.evaluate(()=>(window as any).__events.errors)).filter((e:string)=>!/ResizeObserver loop/.test(e))).toEqual([]);
  const late = await page.evaluate(() => {
    const w = window as any, scene = w.__solarScene, textures = new Set<any>();
    const painted: string[] = [];
    scene.traverse((body: any) => {
      if (body.userData.isMoon && body.material.map) {
        painted.push(body.userData.id);
        textures.add(body.material.map);
        if (body.material.bumpMap) textures.add(body.material.bumpMap);
      }
      if (body._atlas?.color) textures.add(body._atlas.color);
      if (body._atlas?.extra) textures.add(body._atlas.extra);
    });
    w.__lateDisposed = 0;
    textures.forEach(t => t.addEventListener('dispose', () => { w.__lateDisposed++; }));
    return { count: textures.size, painted: painted.sort() };
  });
  expect(late.painted).toEqual(['enceladus', 'iapetus', 'luna', 'mimas', 'rhea', 'titan']);
  expect(late.count).toBeGreaterThan(6);
  await harness.destroy(page);
  expect(await page.evaluate(()=>(window as any).__lateDisposed)).toBe(late.count);
  expect(await page.evaluate(()=>(window as any).__disposedTextures)).toBe(state.textures);
});

test('phone orbital closeup retains keyboard camera and live materials',async({page},info)=>{
  await page.setViewportSize({width:360,height:820});
  await page.emulateMedia({reducedMotion:'reduce'});
  await phone.mount(page,{solarSystem:{tutorialDismissed:true,paused:true,orreryMode:false,solarMissionDashboardOpen:false}});
  const canvas=page.locator('canvas.solar3d-canvas');await canvas.scrollIntoViewIfNeeded();
  await page.getByRole('button',{name:'Select planet: Saturn',exact:true}).click();
  await page.getByRole('button',{name:'Sunlit view',exact:true}).click();
  await page.waitForFunction(()=>{const scene=(window as any).__solarScene;return (window as any).__solarCamera.position.distanceTo(scene.getObjectByName('solar-world-Saturn').position)<Number(document.querySelector('canvas.solar3d-canvas')?.getAttribute('data-focus-distance'))+0.15;},null,{timeout:60000});
  const ringDistance=Number(await canvas.getAttribute('data-focus-distance'));
  await page.getByRole('button',{name:'Globe close-up',exact:true}).click();
  await expect(canvas).toHaveAttribute('data-observation-view','globe');
  expect(Number(await canvas.getAttribute('data-focus-distance'))).toBeLessThan(ringDistance);
  await page.getByRole('button',{name:'Sunlit view',exact:true}).click();
  await expect(canvas).toHaveAttribute('data-observation-view','sunlit');
  const before=await canvas.getAttribute('data-camera');await canvas.press('ArrowRight');
  await expect(canvas).not.toHaveAttribute('data-camera',before!);
  const box=await canvas.boundingBox();expect(box!.x).toBeGreaterThanOrEqual(0);expect(box!.x+box!.width).toBeLessThanOrEqual(361);
  const note=await page.locator('#solar3d-model-note').boundingBox();
  expect(note!.y).toBeGreaterThanOrEqual(box!.y+box!.height);
  const viewpoints=page.getByRole('group',{name:'Orbital observation viewpoints'});
  for(const button of await viewpoints.getByRole('button').all()) expect((await button.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await canvas.screenshot({path:info.outputPath('saturn-orbital-phone.png'),timeout:60000});
  await page.locator('[data-solar-target]').selectOption('Uranus');
  await page.locator('[data-solar-viewpoint="system"]').click();
  await expect(canvas).toHaveAttribute('data-moon-system','Uranus');
  await expect(page.locator('[data-solar-moon]')).toHaveCount(5);
  const menu = page.locator('.solar-observe');
  expect(await menu.evaluate(node=>node.scrollWidth <= node.clientWidth + 1)).toBe(true);
  // Labels are projected over the canvas. Exercise the same hit testing
  // as a finger on the label, even when the moon itself is just two pixels.
  await canvas.scrollIntoViewIfNeeded();
  const named = page.locator('.solar-labels .solar-orbit-label:visible');
  await expect(named).toHaveCount(6);
  const rects = await named.evaluateAll(nodes => nodes.map(n => n.getBoundingClientRect().toJSON()));
  for (const [i, a] of rects.entries()) {
    expect(a.left).toBeGreaterThanOrEqual(0);
    expect(a.right).toBeLessThanOrEqual(360);
    for (const b of rects.slice(i + 1)) {
      expect(a.left >= b.right || b.left >= a.right || a.top >= b.bottom || b.top >= a.bottom).toBe(true);
    }
  }
  const label = await named.filter({ hasText: 'Miranda' }).boundingBox();
  await page.mouse.click(label!.x + label!.width / 2, label!.y + label!.height / 2);
  await expect(canvas).toHaveAttribute('data-moon','miranda');
  expect(await page.evaluate(()=>{
    const w=window as any;
    const moon=w.__solarScene.getObjectByName('solar-moon-miranda'), camera=w.__solarCamera;
    const center=moon.getWorldPosition(moon.position.clone());
    const d=center.distanceTo(camera.position);
    const radius=moon.geometry.parameters.radius;
    // Fraction of the narrower viewport dimension occupied by the projected globe.
    return {clipped:d-radius<=camera.near,diameter:camera.projectionMatrix.elements[0]*radius/Math.sqrt(d*d-radius*radius)};
  })).toMatchObject({clipped:false,diameter:expect.closeTo(0.72,1)});
  await canvas.press('+');
  await expect(canvas).toHaveAttribute('data-focus-distance','');
  await canvas.screenshot({path:info.outputPath('miranda-phone.png'),timeout:60000});
  expect(await page.evaluate(()=>(window as any).__toolData.solarSystem.paused)).toBe(true);
  expect((await page.evaluate(()=>(window as any).__events.errors)).filter((e:string)=>!/ResizeObserver loop/.test(e))).toEqual([]);
});

test('bundled image maps, moon tracks and phase changes share one paused observation', async ({ page }, info) => {
  const errors: string[] = [];
  page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()); });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await harness.mount(page, { solarSystem: { tutorialDismissed: true, paused: true, orreryMode: false, solarMissionDashboardOpen: false } });
  const canvas = page.locator('canvas.solar3d-canvas');
  const target = page.locator('[data-solar-target]');
  const credit = page.locator('[data-solar-credit]');
  const phase = page.locator('[data-solar-phase] strong');
  const view = (id: string) => page.locator('[data-solar-viewpoint="' + id + '"]');
  const moon = (id: string) => page.locator('[data-solar-moon="' + id + '"]');
  const earth = () => page.evaluate(() => {
    const body = (window as any).__solarScene.getObjectByName('solar-world-Earth');
    return {
      position: body.position.toArray(), clouds: body._cloudMesh.visible, shadow: body._earthLight.cloudOn.value,
      emitting: body._earthLight.nightOn.value, color: body.material.map === body._atlas.color
    };
  });
  await target.selectOption('Earth');
  await expect(credit).toContainText('Black Marble');
  await expect(canvas).toHaveAttribute('data-observation-view', 'sunlit');
  const day = await earth();
  expect(day.color).toBe(true);
  expect(day.emitting).toBe(1);
  await expect(phase).toBeVisible();
  const daylightAngle = parseInt(await phase.innerText(), 10);
  expect(daylightAngle).toBeLessThan(90);
  await view('night').click();
  await expect(canvas).toHaveAttribute('data-observation-view', 'night');
  await expect.poll(async () => parseInt(await phase.innerText(), 10)).toBeGreaterThan(130);
  await page.locator('[data-solar-layer="clouds"]').click();
  expect(await earth()).toMatchObject({ clouds: false, shadow: 0, position: day.position });
  await canvas.screenshot({ path: info.outputPath('night-side.png') });
  await page.locator('[data-solar-layer="atlas"]').click();
  expect(await earth()).toMatchObject({ color: false, emitting: 0 });
  await page.locator('[data-solar-layer="atlas"]').click();
  expect(await earth()).toMatchObject({ color: true, emitting: 1 });

  await view('system').click();
  await expect(canvas).toHaveAttribute('data-moon-system', 'Earth');
  await expect(page.locator('.solar-labels .solar-orbit-label', { hasText: 'Moon (Luna)' })).toBeVisible();
  await moon('luna').focus();
  await page.keyboard.press('Enter');
  await expect(canvas).toHaveAttribute('data-moon', 'luna');
  await expect(credit).toContainText('LOLA');
  await expect(canvas).toHaveAccessibleName(/Moon \(Luna\)/);
  const lunar = await page.evaluate(() => {
    const scene = (window as any).__solarScene, c = (window as any).__solarCamera;
    const body = scene.getObjectByName('solar-moon-luna');
    const center = body.getWorldPosition(body.position.clone());
    const nearest = c.position.distanceTo(center) - body.geometry.parameters.radius;
    const p = center.project(c);
    return { onScreen: Math.hypot(p.x, p.y) < 0.0001 && Math.abs(p.z) < 1, near: c.near, nearest, detail: body.material.bumpMap === body._atlas.extra,
      isolated: !scene.getObjectByName('solar-world-Earth').visible && body.visible && body.parent.visible };
  });
  expect(lunar.onScreen && lunar.detail && lunar.isolated).toBe(true);
  expect(lunar.nearest).toBeGreaterThan(lunar.near);
  await canvas.screenshot({ path: info.outputPath('lunar-relief.png') });
  await view('crescent').click();
  await expect(canvas).toHaveAttribute('data-observation-view', 'crescent');
  await expect(canvas).toHaveAttribute('data-moon', 'luna');
  expect((await earth()).position).toEqual(day.position);

  await target.selectOption('Jupiter');
  await expect(credit).toContainText('Hubble');
  await view('system').click();
  await expect(canvas).toHaveAttribute('data-moon-system', 'Jupiter');
  await expect(page.locator('[data-solar-moon]')).toHaveCount(4);
  const system = await page.evaluate(() => {
    const scene = (window as any).__solarScene, c = (window as any).__solarCamera;
    const planet = scene.getObjectByName('solar-world-Jupiter');
    return planet._moons.map((m: any) => {
      const center = m.getWorldPosition(m.position.clone());
      const localX = m.position.clone().set(1, 0, 0).transformDirection(m.matrixWorld);
      const toPlanet = planet.position.clone().sub(center).normalize();
      const p = center.project(c);
      return { independent: m.parent !== planet, facing: localX.dot(toPlanet), inside: Math.abs(p.x) < 1 && Math.abs(p.y) < 1 && Math.abs(p.z) < 1,
        track: m._track.parent.visible && Math.abs(m._track.rotation.y + m._orbitAngle) < 0.00001 };
    });
  });
  expect(system).toHaveLength(4);
  for (const m of system) {
    expect(m.independent && m.inside && m.track).toBe(true);
    expect(m.facing).toBeCloseTo(1, 5);
  }
  await canvas.screenshot({ path: info.outputPath('galilean-orbits.png') });
  await moon('europa').click();
  await expect(canvas).toHaveAttribute('data-moon', 'europa');
  await expect(credit).toHaveCount(0);
  await page.locator('[data-solar-parent="Jupiter"]').click();
  await expect(canvas).toHaveAttribute('data-moon', '');
  await expect(credit).toContainText('Hubble');
  await canvas.press('Home');
  await expect(canvas).toHaveAttribute('data-selected', '');
  await expect(canvas).toHaveAttribute('data-inspection', 'false');
  expect(await page.evaluate(() => (window as any).__toolData.solarSystem.paused)).toBe(true);
  // A stable paused sky should consume no additional WebGL draws, yet
  // changes and a return from offscreen must still repaint it.
  const frames = (ticks: number) => page.evaluate(async ticks => {
    for (let i = 0; i < ticks; ++i) await new Promise<void>(done => requestAnimationFrame(() => done()));
    return (window as any).__solarRenderer.info.render.frame;
  }, ticks);
  const settled = await frames(5);
  expect(await frames(5)).toBe(settled);
  await canvas.press('ArrowRight');
  await expect.poll(() => frames(2)).toBeGreaterThan(settled);
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await expect.poll(() => canvas.evaluate(c => c.getBoundingClientRect().bottom)).toBeLessThan(-200);
  const hidden = await frames(5);
  expect(await frames(5)).toBe(hidden);
  await canvas.scrollIntoViewIfNeeded();
  await expect.poll(() => frames(2)).toBeGreaterThan(hidden);
  expect(errors).toEqual([]);
});

test('missing astronomy images preserve generated surfaces and moving close-ups', async ({page})=>{
  await page.route('**/assets/astronomy/*',route=>route.abort());
  await harness.mount(page,{solarSystem:{tutorialDismissed:true,paused:true,orreryMode:false,solarMissionDashboardOpen:false}});
  const canvas=page.locator('canvas.solar3d-canvas');
  await page.locator('[data-solar-target]').selectOption('Earth');
  await expect(page.locator('[data-solar-credit]')).toHaveAttribute('data-solar-credit','unavailable');
  await page.locator('[data-solar-moon="luna"]').click();
  await expect(canvas).toHaveAttribute('data-moon','luna');
  await expect(page.locator('[data-solar-credit]')).toHaveAttribute('data-solar-credit','unavailable');
  await expect(page.locator('[data-solar-layer="atlas"]')).toHaveCount(0);
  await expect(page.locator('[data-solar-phase]')).toBeVisible();
  const start=await page.evaluate(()=>{
    const w=window as any, moon=w.__solarScene.getObjectByName('solar-moon-luna');
    return {a:moon._orbitAngle,map:moon.material.map.isCanvasTexture,relief:moon.material.bumpMap.isCanvasTexture};
  });
  expect(start.map && start.relief).toBe(true);
  await page.locator('[data-solarsystem-playback-toggle]').click();
  await page.waitForFunction(a=>Math.abs((window as any).__solarScene.getObjectByName('solar-moon-luna')._orbitAngle-a)>0.09,start.a);
  const error=await page.evaluate(()=>{
    const w=window as any, moon=w.__solarScene.getObjectByName('solar-moon-luna');
    const projected=moon.getWorldPosition(moon.position.clone()).project(w.__solarCamera);
    return Math.hypot(projected.x,projected.y);
  });
  expect(error).toBeLessThan(0.0001);
  await page.locator('[data-solarsystem-playback-toggle]').click();
  await expect(canvas).toHaveAttribute('data-paused','true');
  await page.locator('[data-solar-target]').selectOption('Neptune');
  await page.locator('[data-solar-viewpoint="system"]').click();
  await expect(canvas).toHaveAttribute('data-moon-system','Neptune');
  const before = await page.evaluate(()=>(window as any).__solarScene.getObjectByName('solar-moon-triton')._orbitAngle);
  await page.locator('[data-solarsystem-playback-toggle]').click();
  await page.waitForFunction(a=>(window as any).__solarScene.getObjectByName('solar-moon-triton')._orbitAngle>a+0.03,before);
  expect((await page.evaluate(()=>(window as any).__events.errors)).filter((e:string)=>!/ResizeObserver loop/.test(e))).toEqual([]);
});

test('crossing a shadow changes the alignment without advancing or rewriting the orbit', async ({page}, info) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await harness.mount(page, { solarSystem: { tutorialDismissed: true, paused: true, orreryMode: false, solarMissionDashboardOpen: false } });
  const canvas = page.locator('canvas.solar3d-canvas');
  const slider = page.locator('[data-solar-shadow-angle]');
  const result = page.locator('[data-solar-shadow-result]');
  const crossing = page.locator('[data-solar-viewpoint="shadow"]');
  const state = (key: string) => page.evaluate(key => {
    const w = window as any;
    const world = w.__solarScene.getObjectByName('solar-world-' + key);
    const moon = world._moons[0];
    const p = moon.getWorldPosition(moon.position.clone());
    const guide = w.__solarScene.getObjectByName('solar-shadow-light-path');
    const projected = p.clone().project(w.__solarCamera);
    return {
      planet: world.position.toArray(), moon: p.toArray(), clock: moon._orbitAngle,
      offset: world.position.clone().cross(p).length() / (p.length() * world.geometry.parameters.radius),
      x: projected.x, y: projected.y, guide: !!guide?.visible,
      parallel: guide?.getWorldDirection(p.clone()).dot(p.normalize())
    };
  }, key);
  for (const key of ['Earth', 'Jupiter']) {
    await page.locator('[data-solar-target]').selectOption(key);
    await expect(canvas).toHaveAttribute('data-observation-view', 'sunlit');
    const start = await state(key);
    await crossing.click();
    await expect(result).toBeVisible();
    await expect(result).toHaveAttribute('data-contact', 'hit');
    await expect(result).toContainText('Hits ' + key);
    await expect(slider).toHaveValue('0');
    await expect(page.locator('[data-solar-phase]')).toBeHidden();
    const middle = await state(key);
    expect(middle.clock).toBe(start.clock);
    expect(middle.offset).toBeLessThan(0.9);
    expect(middle.guide).toBe(true);
    expect(middle.parallel).toBeCloseTo(1, 6);
    await canvas.screenshot({ path: info.outputPath(key.toLowerCase() + '-shadow.png') });
    for (const edge of ['Home', 'End']) {
      await slider.press(edge);
      await expect(result).toHaveAttribute('data-contact', 'miss');
      await expect.poll(async () => (await state(key)).x * (edge === 'Home' ? -1 : 1)).toBeGreaterThan(0.2);
      const outside = await state(key);
      expect(outside.offset).toBeGreaterThan(1.2);
      expect(outside.parallel).toBeCloseTo(1, 6);
      expect(Math.max(Math.abs(outside.x), Math.abs(outside.y))).toBeLessThan(1);
    }
    await page.locator('[data-solar-align]').click();
    await expect(result).toHaveAttribute('data-contact', 'hit');
    await page.locator('[data-solar-layer="ray"]').click();
    await expect.poll(async () => (await state(key)).guide).toBe(false);
    expect((await state(key)).moon).toEqual(middle.moon);
    await crossing.click();
    await expect(result).toBeHidden();
    await expect(slider).toHaveCount(0);
    expect(await state(key)).toMatchObject({ moon: start.moon, planet: start.planet, clock: start.clock, guide: false });
  }
  await crossing.click();
  await expect(result).toBeVisible();
  await page.locator('[data-solarsystem-playback-toggle]').click();
  await expect(result).toBeHidden();
  await expect(canvas).toHaveAttribute('data-paused', 'false');
  await crossing.click();
  await expect(result).toBeVisible();
  await expect(canvas).toHaveAttribute('data-paused', 'true');
  await canvas.press('Home');
  await expect(result).toBeHidden();
  await expect(canvas).toHaveAttribute('data-inspection', 'false');
  expect((await page.evaluate(() => (window as any).__events.errors)).filter((e: string) => !/ResizeObserver loop/.test(e))).toEqual([]);
});

test('Orrery Lab releases the old scene and returns to the selected moon and layers', async ({page}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await harness.mount(page, { solarSystem: {
    tutorialDismissed: true, paused: true, orreryMode: false, selectedPlanet: 'Earth', solarMissionDashboardOpen: false
  } });
  const canvas = page.locator('canvas.solar3d-canvas');
  const route = (name: string) => page.locator('[data-solarsystem-route-switcher] button').filter({ hasText: name }).first();
  const atlas = page.locator('[data-solar-layer="atlas"]');
  await canvas.scrollIntoViewIfNeeded();
  await expect(canvas).toHaveAttribute('data-inspection', 'true');
  await expect(canvas).toHaveAttribute('data-selected', 'Earth');
  await page.locator('[data-solar-moon="luna"]').click();
  await expect(page.locator('[data-solar-credit]')).toContainText('LOLA');
  await page.locator('[data-solar-viewpoint="crescent"]').click();
  await atlas.click();
  await expect(atlas).toHaveAttribute('aria-pressed', 'false');
  await canvas.evaluate(el => { (window as any).__previousSky = el; });
  await route('Orrery Lab').click();
  await expect(canvas).toHaveCount(0);
  await expect.poll(() => page.evaluate(() => {
    const old = (window as any).__previousSky;
    return !old.isConnected && !old._solarInit && !old._solarSetLayer && !old._solarMoveShadow;
  })).toBe(true);
  await route('3D Explorer').click();
  await canvas.scrollIntoViewIfNeeded();
  await expect(canvas).toHaveAttribute('data-moon', 'luna');
  await expect(canvas).toHaveAttribute('data-observation-view', 'crescent');
  await expect(canvas).toHaveAttribute('data-inspection', 'true');
  await expect(atlas).toHaveAttribute('aria-pressed', 'false');
  await expect(page.locator('[data-solar-credit]')).toHaveCount(0);
  expect(await page.evaluate(() => {
    const w = window as any;
    const moon = w.__solarScene.getObjectByName('solar-moon-luna');
    const p = moon.getWorldPosition(moon.position.clone()).project(w.__solarCamera);
    return moon.material.map === moon._atlas.original && Math.hypot(p.x, p.y) < 0.0001 && Math.abs(p.z) < 1;
  })).toBe(true);
  await atlas.click();
  await expect(page.locator('[data-solar-credit]')).toContainText('LOLA');
  expect((await page.evaluate(() => (window as any).__events.errors)).filter((e: string) => !/ResizeObserver loop/.test(e))).toEqual([]);
});
