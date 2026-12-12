'use strict';
const fs = require('node:fs');
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const { createPreview } = require('./space_station_enhancement_qa.cjs');
const source = fs.readFileSync(require.resolve('../stem_lab/stem_tool_spacestation.js'), 'utf8');
const { issShiftEnergy, issMapDriveForecast, issSunriseShift } = require('node:vm').runInNewContext(
  source.slice(source.indexOf('  var ISS_GM'),source.indexOf('  // Inspection coordinates')) +
  '({issShiftEnergy,issMapDriveForecast,issSunriseShift})');
function near(a,b) { assert.ok(Math.abs(a-b)<1e-7,a+' vs '+b); }
const sunrise=issMapDriveForecast(issSunriseShift(),600);
const early=issShiftEnergy(sunrise,3,false), late=issShiftEnergy(sunrise,3,true);
near(early.minimum,(24-15/.95)*2.5);
near(late.minimum,(24-11.25/.95)*2.5);
near(early.generated,8);
assert.ok(!early.pass && early.final>25 && late.pass);
for(const options of [issSunriseShift(),{phase:180},{phase:0},{phase:94},{phase:238},{phase:0,beta:80},
  {phase:30,tracking:false,arrayAlpha:-10,arrayFeather:5},{phase:120,motorEnabled:true,actualAlpha:55,actualFeather:10}]) {
  const forecast=issMapDriveForecast(options,600);
  for(const n of [0,1,2,3]) for(const last of [true,false]) {
    const result=issShiftEnergy(forecast,n,last);
    near(result.demand,12.5+25*n/12);
    near(result.final/2.5,24+result.generated-result.demand-result.losses-result.spilled);
    assert.ok(result.minimum>=0 && result.minimum<=60 && result.final<=100 && result.losses>=0);
  }
}
console.log('Power balance and reserve checks passed');
async function run(){
  const browser=await chromium.launch({headless:true,args:['--enable-webgl','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
  const {server,base}=await createPreview();
  try {
    const page=await browser.newPage({viewport:{width:1200,height:900},reducedMotion:'reduce'});
    page.setDefaultTimeout(45000);
    const errors=[];
    page.on('pageerror',e=>{console.error(e); errors.push(e.message);});
    await page.goto(base+'/?tab=map');
    const stage=page.locator('.iss-station-stage canvas');
    await page.waitForFunction(()=>!!document.querySelector('.iss-station-stage canvas')?._issLightingState);
    const panel=page.locator('[data-iss-power-shift]');
    const button=name=>panel.getByRole('button',{name,exact:true});
    const result=panel.locator('[data-iss-shift-result]');
    await panel.locator('summary').first().press('Enter');
    await button('Test plan').click();
    await panel.locator('[data-iss-shift-result=retry]').waitFor();
    assert.match(await result.innerText(),/20.5%/);
    await panel.getByText(/Explain it/).click();
    assert.match(await panel.innerText(),/final reading hides/);
    if(process.env.ISS_SHOTS) await panel.screenshot({path:'reports/iss-power-1200.png'});
    await page.setViewportSize({width:390,height:844});
    await button('Last 5 min').click();
    await button('Test plan').press('Enter');
    await panel.locator('[data-iss-shift-result=pass]').waitFor();
    assert.match(await result.innerText(),/30.4%/);
    assert.ok(await panel.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
    if(process.env.ISS_SHOTS) await panel.screenshot({path:'reports/iss-power-390.png'});
    await stage.evaluate(c=>c._issSetLighting({tracking:false,arrayAlpha:30,arrayFeather:25,phase:180}));
    const state=()=>stage.evaluate(c=>{
      const {renderCount,...physics}=c._issLightingState();
      return physics;
    });
    const before=await state();
    await button('Capture 3-D conditions').click();
    await button('Test plan').click();
    await panel.locator('[data-iss-shift-result=retry]').waitFor();
    assert.deepEqual(await state(),before);
    assert.match(await panel.innerText(),/Generated 0.00 kWh/);
    await stage.evaluate(c=>c._issSetLighting({phase:0,tracking:true}));
    assert.match(await panel.innerText(),/Generated 0.00 kWh/);
    await button('Capture 3-D conditions').click();
    await button('Test plan').click();
    await panel.locator('[data-iss-shift-result=pass]').waitFor();
    assert.match(await panel.innerText(),/Generated 26.67 kWh/);
    assert.deepEqual(errors,[]);
    console.log('3-D snapshot, desktop and mobile checks passed');
  } finally { await browser.close();server.close(); }
}
if(!process.argv.includes('--math')) run().catch(e=>{console.error(e);process.exitCode=1;});
