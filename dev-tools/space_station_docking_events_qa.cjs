#!/usr/bin/env node
'use strict';

// Narrow native-control smoke for docking contact timing and fuel depletion.
// Fixture setup uses the existing canvas diagnostics; pulses, coasts, and resets
// use the visible controls. No synthetic physics ticks are issued by this script.
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const { chromium } = require('playwright');
const { createPreview } = require('./space_station_enhancement_qa.cjs');
const ROOT = path.resolve(__dirname, '..');
const arg = (name, fallback) => process.argv.slice(2).find(value => value.startsWith(name + '='))?.slice(name.length + 1) || fallback;
const output = path.resolve(ROOT, arg('--out', 'reports/space-station-docking-events'));
const widths = arg('--widths', '1440,390').split(',').map(Number);
assert(widths.length && widths.every(width => Number.isInteger(width) && width >= 320));
const near = (actual, expected, tolerance = 1e-7) => {
  assert(Number.isFinite(actual) && Number.isFinite(expected));
  assert(Math.abs(actual - expected) <= tolerance, `${actual} should equal ${expected} within ${tolerance}`);
};

async function run(base, browser, width) {
  const page = await browser.newPage({ viewport: { width, height: 1000 }, isMobile: width < 500, hasTouch: width < 500, reducedMotion: 'reduce' });
  page.setDefaultTimeout(30000);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  const canvas = () => page.locator('[data-dock-canvas]');
  const hud = () => page.locator('[data-dock-hud]');
  const activate = async locator => { await locator.focus(); await page.keyboard.press('Enter'); };
  const state = () => canvas().evaluate(element => {
    const current = element._dockState, result = {};
    for (const key of ['x', 'y', 'vx', 'vy', 't', 'propellant', 'fuel', 'deltaV', 'over', 'overResult', 'paused', 'msg', 'lastManeuver']) result[key] = current[key];
    return JSON.parse(JSON.stringify(result));
  });
  const toolState = () => page.evaluate(() => {
    const current = window.__toolData.spaceStation;
    return { result: current.dockResult || null, debrief: current.dockDebrief || null, runs: current.dockRuns || 0 };
  });
  const seed = async values => {
    await canvas().evaluate((element, values) => {
      element._dockSetScenario('rendezvous');
      Object.assign(element._dockState, values, { paused: true, over: false, overResult: null, msg: '', lastManeuver: null });
      element._dockResetMilestones();
      element._dockSetTimeScale(1);
    }, values);
  };
  const restart = async () => {
    await activate(page.getByRole('button', { name: /New approach/ }));
    await page.waitForFunction(() => !window.__toolData.spaceStation.dockDebrief && !window.__toolData.spaceStation.dockResult);
    if (!(await state()).paused) await activate(page.locator('[data-dock-pause]'));
    const reset = await state();
    assert.equal(reset.over, false);
    assert.equal(reset.overResult, null);
    assert.equal(reset.propellant, 80);
    assert.equal(reset.fuel, 100);
    assert.equal(reset.msg, '');
    assert.equal(reset.lastManeuver, null);
    assert.doesNotMatch(await hud().innerText(), /Propellant depleted|run over/);
    assert.equal(await page.locator('[data-iss-dock-debrief]').count(), 0);
    return reset;
  };
  try {
    await page.goto(base + '/?tab=missions');
    await page.waitForFunction(() => document.querySelector('[data-dock-canvas]')?._dockState);
    assert.equal(await canvas().evaluate(element => element._dockRealMode), true);

    // Spend the last fuel during a native pulse, then keep coasting.
    await seed({ x: 0, y: -190, vx: 0, vy: 0, propellant: .001, fuel: .001 / 80 * 100, t: 0 });
    await page.locator('[data-dock-pulse-seconds]').selectOption('0.25');
    await activate(page.locator('[data-dock-maneuver="fwd"]'));
    const depleted = await state();
    near(depleted.t, .25, 1e-10);
    assert.equal(depleted.propellant, 0);
    assert.equal(depleted.over, false);
    near(depleted.lastManeuver.usedFuel, .001, 1e-12);
    assert.match(await hud().innerText(), /Propellant depleted: unpowered flight continues/);
    assert(await page.locator('[data-dock-maneuver="fwd"]').isDisabled());
    assert(await page.locator('[data-dock-maneuver="coast"]').isEnabled());
    await activate(page.locator('[data-dock-maneuver="coast"]'));
    const depletedCoast = await state();
    near(depletedCoast.t, 5.25);
    assert.equal(depletedCoast.over, false);
    assert(depletedCoast.y !== depleted.y || depletedCoast.x !== depleted.x);
    assert.equal((await toolState()).result, null);
    await hud().screenshot({ path: path.join(output, 'fuel-depletion-hud-' + width + '.png'), animations: 'disabled' });
    await canvas().screenshot({ path: path.join(output, 'fuel-depletion-canvas-' + width + '.png'), animations: 'disabled' });
    await restart();

    // Slow, fuel-free orbital motion remains an active approach inside the zone.
    await seed({ x: 26, y: -190, vx: 0, vy: .01, propellant: 0, fuel: 0, t: 0 });
    const forecast = await canvas().evaluate(element => element._dockForecastSample(10));
    const runsBeforeSlowCoast = (await toolState()).runs;
    await activate(page.locator('[data-dock-maneuver="coast"]'));
    await activate(page.locator('[data-dock-maneuver="coast"]'));
    const slowCoast = await state();
    near(slowCoast.t, 10);
    for (const key of ['x', 'y', 'vx', 'vy']) near(slowCoast[key], forecast[key], 1e-6);
    assert.equal(slowCoast.over, false);
    assert.equal(slowCoast.propellant, 0);
    assert.equal((await toolState()).runs, runsBeforeSlowCoast);
    assert.equal((await toolState()).debrief, null);
    assert.match(await hud().innerText(), /MET 10\.0 s/);
    assert.match(await hud().innerText(), /Propellant depleted: unpowered flight continues/);
    await hud().screenshot({ path: path.join(output, 'empty-tank-coast-' + width + '.png'), animations: 'disabled' });
    await restart();

    // The next contact occurs about 10 ms into a requested 5-second coast.
    await seed({ x: .6, y: -5.003, vx: -.015, vy: .3, propellant: 80, fuel: 100, t: 12.3 });
    const contactForecast = await canvas().evaluate(element => element._dockForecast());
    assert.equal(contactForecast.terminal, 'contact');
    assert(contactForecast.endpoint.time > 0 && contactForecast.endpoint.time < 1 / 60);
    const contactStart = await state();
    const priorRuns = (await toolState()).runs;
    await activate(page.locator('[data-dock-maneuver="coast"]'));
    await page.waitForFunction(() => !!window.__toolData.spaceStation.dockDebrief);
    const contact = await state(), report = await toolState();
    assert.equal(contact.over, true);
    assert.equal(contact.overResult, 'docked');
    assert.equal(report.result, 'docked');
    assert.equal(report.runs, priorRuns + 1);
    const eventDuration = contact.t - contactStart.t;
    assert(eventDuration > 0 && eventDuration < 1 / 60, 'Native coast ends before the rest of its first physics tick');
    near(eventDuration, contactForecast.endpoint.time, 1e-6);
    near(contact.lastManeuver.seconds, eventDuration, 1e-12);
    assert.equal(report.debrief.elapsed, contact.t, 'Persisted debrief uses the terminal mission time');
    near(report.debrief.range, Math.hypot(contact.x, contact.y), 1e-10);
    near(report.debrief.speed, Math.hypot(contact.vx, contact.vy), 1e-10);
    assert.match(await hud().innerText(), new RegExp('MET ' + contact.t.toFixed(1).replace('.', '\\.') + ' s'));
    assert.match(await hud().innerText(), /run over/);
    assert.equal(await page.locator('[data-dock-maneuver-reading="elapsed"]').innerText(), eventDuration.toFixed(2) + ' s');
    const debrief = page.locator('[data-iss-dock-debrief="docked"]');
    assert.match(await debrief.locator('svg').getAttribute('aria-label'), new RegExp('Elapsed time ' + contact.t.toFixed(0) + ' seconds'));
    assert(await page.locator('[data-dock-maneuver="coast"]').isDisabled());
    assert(await page.locator('[data-dock-maneuver="fwd"]').isDisabled());
    await hud().screenshot({ path: path.join(output, 'contact-hud-' + width + '.png'), animations: 'disabled' });
    await page.locator('[data-dock-maneuver-panel]').screenshot({ path: path.join(output, 'contact-step-' + width + '.png'), animations: 'disabled' });
    await debrief.screenshot({ path: path.join(output, 'contact-debrief-' + width + '.png'), animations: 'disabled' });
    near((await state()).t, contact.t, 1e-12);
    const restarted = await restart();
    await hud().screenshot({ path: path.join(output, 'restarted-hud-' + width + '.png'), animations: 'disabled' });
    const rehearsal = page.locator('[data-dock-rehearsal]');
    const compare = rehearsal.locator('[data-dock-rehearse]');
    const fly = rehearsal.locator('[data-dock-fly-rehearsal]');
    await activate(page.locator('[data-dock-scenario="braking"]'));
    await page.locator('[data-dock-scenario="braking"][aria-pressed="true"]').waitFor();
    if (await canvas().evaluate(el=>el._dockState.precision)) await activate(page.locator('[data-dock-precision]'));
    const outcomes = await canvas().evaluate(el=>[.25,.5,1,2].map(seconds=>el._dockRehearse(seconds).brake.terminal));
    assert.deepEqual(outcomes,['miss','miss','capture','capture']);
    const start = await state(), runs = await toolState();
    await rehearsal.locator('select').selectOption('2');
    await activate(compare);
    await fly.waitFor();
    assert.deepEqual(await state(), start);
    assert.deepEqual(await toolState(), runs);
    assert.match(await rehearsal.innerText(), /Too fast/);
    assert.match(await rehearsal.innerText(), /Soft capture/);
    assert.ok(await rehearsal.evaluate(el => el.scrollWidth <= el.clientWidth + 1));
    await rehearsal.screenshot({ path: path.join(output, 'rehearsal-' + width + '.png'), animations: 'disabled' });
    await activate(page.locator('[data-dock-precision]'));
    await activate(fly);
    await rehearsal.getByText(/Flight conditions changed/).waitFor();
    assert.deepEqual(await state(), start);
    await activate(page.locator('[data-dock-precision]'));
    await activate(compare);
    const prediction = await canvas().evaluate(el => el._dockRehearse(2).brake);
    await activate(fly);
    const flown = await state();
    near(flown.t, 2);
    near(flown.vy, prediction.pulseEnd.along);
    near(flown.propellant, 80 - prediction.pulseEnd.fuel);
    assert.ok(flown.paused);
    for (let n = 0; n < 6 && !(await state()).over; n++) {
      await activate(page.locator('[data-dock-maneuver="coast"]'));
    }
    const captured = await state();
    assert.equal(captured.overResult, 'docked');
    near(captured.t, prediction.end.seconds);
    near(captured.x, prediction.end.offset);
    near(Math.hypot(captured.vx, captured.vy), prediction.end.speed);
    await seed({ x: 0, y: -5.002, vx: 0, vy: .5, propellant: .0001 });
    const partial = await canvas().evaluate(el => el._dockRehearse(1).brake);
    assert.ok(partial.end.seconds < 1/60);
    near(partial.end.fuel, .0001);
    await activate(compare);
    await activate(fly);
    near((await state()).t, partial.end.seconds);
    // A side projection can look centered even though sideways velocity
    // alone prevents docking. Check the plotted limit and the textual HUD.
    await restart();
    await seed({ x: .3, y: -18, z: 3.15, vx: -.015, vy: .34, vz: .032, t: 0 });
    const chart = page.locator('[data-dock-velocity-map]');
    const slice = chart.locator('[data-dock-velocity-budget]');
    const drift = await canvas().evaluate(c => c._dockForecastSample(60));
    near(+await page.locator('[data-dock-forecast-reading="side"]').getAttribute('data-value'), drift.z);
    near(+await page.locator('[data-dock-forecast-reading="cross"]').getAttribute('data-value'), drift.vz);
    assert.ok((await hud().innerText()).includes('sideways 3.150 m at 0.032 m/s · total offset 3.164 m'));
    await canvas().screenshot({path:path.join(output,'side-projection-'+width+'.png'),animations:'disabled'});
    await seed({ x: 0, y: -6, z: 0, vx: .3, vy: .4, vz: .4 });
    const vector = await canvas().evaluate(c=>c._dockVelocityMap(c.closest('[data-iss-dock-panel]').querySelector('[data-dock-velocity-map]').getBoundingClientRect().width));
    near(+await slice.getAttribute('r'),vector.selected.planarLimit*vector.scale);
    assert.equal(await slice.getAttribute('visibility'),'visible');
    assert.ok(vector.selected.planarLimit < vector.selected.planarSpeed);
    await page.locator('[data-dock-velocity-panel]').screenshot({path:path.join(output,'side-speed-'+width+'.png'),animations:'disabled'});
    await seed({ x: 0, y: -6, z: 0, vx: 0, vy: .4, vz: .7 });
    assert.equal(await slice.getAttribute('visibility'),'hidden');
    assert.match(await page.locator('[data-dock-velocity-budget-label]').innerText(),/alone exceeds/);
    assert.equal(await page.locator('[data-dock-hold]').count(),6);
    assert.ok(await page.locator('[data-dock-thrusters]').evaluate(c=>c.scrollWidth<=c.clientWidth+1));

    // Select a known point on the real side chart, including a native
    // touch on phones. The control must change only the inspection time.
    await activate(page.locator('[data-dock-scenario="final"]'));
    await activate(page.locator('[data-dock-camera="forecast"]'));
    await canvas().evaluate(c=>c.scrollIntoView({block:'center'}));
    const beforePick=await state();
    const tap=await canvas().evaluate(async c=>{
      await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
      const box=c.getBoundingClientRect(),view=c._dockViewSnapshot(),point=c._dockForecastSample(20);
      return {x:box.left+c.clientLeft+(view.ox+point.y*view.scale)*c.clientWidth/640,
        y:box.top+c.clientTop+(view.oy-point.x*view.scale)*c.clientHeight/360};
    });
    if(width<500)await page.touchscreen.tap(tap.x,tap.y);
    else await page.mouse.click(tap.x,tap.y);
    const picked=await canvas().evaluate(c=>c._dockForecastInspection().time);
    near(picked,20,1.2);
    assert.deepEqual(await state(),beforePick);
    await canvas().screenshot({path:path.join(output,'path-pick-'+width+'.png'),animations:'disabled'});
    const idle=await canvas().evaluate(async c=>{
      const ctx=c.getContext('2d'),fill=ctx.fillText;
      let paints=0;
      ctx.fillText=function(...args){paints++;return fill.apply(this,args);};
      try{
        await new Promise(r=>setTimeout(r,430));
        const idlePaints=paints;
        c._dockSetForecastTime(10);
        return {idlePaints,activePaints:paints-idlePaints};
      }finally{ctx.fillText=fill;}
    });
    assert.equal(idle.idlePaints,0);
    assert.ok(idle.activePaints>0);
    assert.deepEqual(await state(),beforePick);
    console.log('Path inspection at '+picked.toFixed(2)+' s. Idle chart stayed still and inspection repainted.');
    assert.deepEqual(errors, []);
    return { width, depleted, depletedCoast, slowCoast, eventDuration, contact, debrief: report.debrief, restarted, errors };
  } finally {
    await page.evaluate(() => window.__destroy?.()).catch(() => {});
    await page.close();
  }
}

async function main() {
  await fs.mkdir(output, { recursive: true });
  const suppliedBase = arg('--base', '');
  const preview = suppliedBase ? null : await createPreview();
  const base = (suppliedBase || preview.base).replace(/\/$/, '');
  let browser;
  try {
    const channel = arg('--channel', '');
    browser = await chromium.launch({ headless: true, ...(channel ? { channel } : {}) });
    const results = [];
    for (const width of widths) {
      results.push(await run(base, browser, width));
      await fs.writeFile(path.join(output, 'results.json'), JSON.stringify({ ok: results.length === widths.length, results }, null, 2));
      console.log('Native docking fuel depletion, continued empty-tank coast, sub-tick contact, debrief, and restart passed at ' + width + 'px');
    }
    console.log(JSON.stringify({ ok: true, output, widths }));
  } finally {
    if (browser) await browser.close();
    if (preview) await new Promise(resolve => preview.server.close(resolve));
  }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
