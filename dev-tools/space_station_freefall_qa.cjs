const fs = require('node:fs');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const { createPreview } = require('./space_station_enhancement_qa.cjs');
const source = fs.readFileSync(require.resolve('../stem_lab/stem_tool_spacestation.js'), 'utf8');
const { issRailTrial, issFreefall } = require('node:vm').runInNewContext(
  source.slice(source.indexOf('  var ISS_GM'), source.indexOf('  function issMapLighting')) +
  source.slice(source.indexOf('  function issFreefall'), source.indexOf('  function issMomentumTrial')) +
  '({issRailTrial,issFreefall})');
for (const altitude of [200,420,2000]) {
  for (const t of [0,60,120,600]) {
    const f = issFreefall(altitude,t);
    assert.ok(Math.abs(Math.hypot(f.x,f.radius-f.drop) - (6371+altitude)) < 1e-8);
    assert.ok(Math.abs(f.tangent - Math.sqrt(398600.4418/(6371+altitude))*t)<1e-8);
  }
  const ratio = issFreefall(altitude,120).drop / issFreefall(altitude,60).drop;
  assert.ok(ratio > 3.99 && ratio < 4);
}
for (let mass=50;mass<=110;mass+=5) for (let push=2;push<=22;push++) {
  const end=issRailTrial(push,mass,999), contact=issRailTrial(push,mass,end.coast);
  assert.ok(Math.abs(contact.position-2.5)<1e-9);
  assert.ok(Math.abs(mass*end.velocity**2/2 + 8*(end.position-2.5) - push**2/(2*mass))<1e-8);
  assert.ok(end.position<=2.75+1e-9);
  assert.equal(end.status,push*push>4*mass?'OVERSPEED':push*10<mass?'TOO SLOW':'CONTROLLED');
}
async function run() {
  const browser = await chromium.launch({headless:true,args:['--enable-unsafe-swiftshader']});
  const {server,base}=await createPreview();
  try {
    const page=await browser.newPage();
    page.setDefaultTimeout(30000);
    // The same rail lab is available in diagram mode without a GPU.
    await page.route('**/?tab=interior*', async route => {
      const response = await route.fetch();
      await route.fulfill({response, body:(await response.text()).replace('window.__mount(seed);', "seed.interiorView='diagram';window.__mount(seed);")});
    });
    const errors=[];
    page.on('pageerror', e=>{console.error(e); errors.push(e.message);});
    for (const width of [1200,390]) {
      await page.setViewportSize({width,height:850});
      await page.goto(base+'/?tab=orbit');
      const lab=page.locator('[data-iss-freefall]');
      await lab.getByText('Doubles',{exact:true}).click();
      assert.match(await lab.innerText(),/3\.99|4\.00/);
      if(process.env.ISS_SHOTS) await lab.screenshot({path:'reports/iss-fall-'+width+'.png'});
      await lab.getByText('Rewind',{exact:true}).click();
      await lab.locator('[data-iss-playback-toggle]').click();
      await page.waitForFunction(()=>window.__toolData.spaceStation.fallSeconds>0);
      await lab.getByText('60 s',{exact:true}).click();
      await lab.locator('[data-iss-playback-toggle][aria-pressed="false"]').waitFor();
      assert.equal(await page.evaluate(()=>window.__toolData.spaceStation.fallSeconds),60);
      await page.goto(base+'/?tab=interior&room=unity');
      const rail=page.locator('[data-iss-lowg-sim]');
      await rail.getByText('Inspect rail contact').click();
      assert.match(await rail.innerText(),/Braking.*2.50 m/);
      if(width===390) assert.ok(await rail.locator('[data-iss-lowg-trajectory]').evaluate(el=>el.scrollLeft>0));
      if(process.env.ISS_SHOTS) await rail.screenshot({path:'reports/iss-rail-'+width+'.png'});
      for (const [key,status] of [['Home','too-slow'],['End','overspeed']]) {
        await rail.locator('#iss-lowg-impulse').press(key);
        await rail.getByText('Push off and test').click();
        assert.equal(await rail.locator('[data-iss-lowg-trajectory]').getAttribute('data-iss-lowg-trajectory'),status);
        assert.equal(await page.evaluate(()=>!!window.__toolData.spaceStation.interiorDone.unity),false);
      }
      await rail.locator('#iss-lowg-impulse').press('Home');
      for(let i=0;i<8;i++) await rail.locator('#iss-lowg-impulse').press('ArrowRight');
      await rail.getByText('Push off and test').click();
      assert.equal(await page.evaluate(()=>window.__toolData.spaceStation.interiorDone.unity),true);
      await rail.locator('#iss-lowg-mass').press('End');
      assert.match(await rail.innerText(),/27.5 s to rail/);
      console.log('Passed at '+width+' px');
    }
    assert.deepEqual(errors,[]);
  } finally { await browser.close();server.close(); }
}
run().catch(e=>{console.error(e);process.exitCode=1;});
