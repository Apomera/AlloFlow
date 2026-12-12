'use strict';
const assert = require('node:assert/strict');
const { chromium } = require('playwright');
const { createPreview } = require('./space_station_enhancement_qa.cjs');
function checkTransferAlignment(){
  const source=require('node:fs').readFileSync(require.resolve('../stem_lab/stem_tool_spacestation.js'),'utf8');
  const {issTransferPlan,issTransferState,issTransferComparison,issTransferLeadCurve,issSecondBurnTrial,ISS_GM}=require('node:vm').runInNewContext(
    source.slice(source.indexOf('  var ISS_GM'),source.indexOf('  function issMapLighting'))+
    source.slice(source.indexOf('  function issTransferPlan'),source.indexOf('  function issTransferTelemetry'))+
    source.slice(source.indexOf('  function issTransferComparison'),source.indexOf('  function issTransferGlobe'))+
    '({issTransferPlan,issTransferState,issTransferComparison,issTransferLeadCurve,issSecondBurnTrial,ISS_GM})');
  for(const start of [200,420,800,2000]) for(const end of [200,410,420,430,800,2000]){
    const plan=issTransferPlan(start,end);
    const compare=t=>issTransferComparison(plan,issTransferState(plan,t));
    assert.ok(compare(0).separation<1e-8);
    if(start===end)continue;
    assert.ok(issSecondBurnTrial(plan,0).separation<1e-8);
    let priorError=Infinity;
    for(let percent=0;percent<=100;percent+=5){
      const first=issSecondBurnTrial(plan,0,percent);
      const last=issSecondBurnTrial(plan,1,percent);
      const speed=plan.arrivalSpeed+percent/100*plan.burn2/1000;
      assert.ok(Math.abs(first.flight.speed-speed)<1e-9);
      assert.ok(Math.abs(first.flight.altitude-end)<1e-8);
      assert.ok(Math.abs(last.flight.altitude-last.orbit.opposite)<1e-8);
      const error=Math.abs(last.flight.altitude-end);
      assert.ok(error<priorError);
      priorError=error;
      const energy=speed**2/2-ISS_GM/plan.r2;
      for(const t of [.25,.5,.75,1]){
        const {flight:f,seconds,separation}=issSecondBurnTrial(plan,t,percent);
        assert.ok(Math.abs(f.speed**2/2-ISS_GM/f.radius-energy)<1e-9);
        assert.ok(Math.abs(f.x*f.vy-f.y*f.vx-plan.r2*speed)<1e-7);
        assert.ok(Math.abs(energy+ISS_GM/(2*Math.cbrt(ISS_GM*(seconds/(t*Math.PI))**2)))<1e-9);
        if(percent===100)assert.ok(separation<1e-8);
      }
    }
    const finish=issSecondBurnTrial(plan,1).flight;
    assert.ok(Math.abs(finish.altitude-start)<1e-8 && Math.abs(finish.vy-plan.departureSpeed)<1e-9);
    for(let i=0;i<=40;i++){
      const f=issSecondBurnTrial(plan,i/40).flight;
      const energy=(f.vx*f.vx+f.vy*f.vy)/2-ISS_GM/Math.hypot(f.x,f.y);
      assert.ok(Math.abs(energy+ISS_GM/(2*plan.a))<1e-9);
      assert.ok(Math.abs(f.x*f.vy-f.y*f.vx-plan.r2*plan.arrivalSpeed)<1e-7);
      if(i>0 && i<40)assert.equal(Math.sign(f.x*f.vx+f.y*f.vy),Math.sign(start-end));
    }
    const {alignment}=issTransferLeadCurve(plan);
    assert.ok(alignment>.2 && alignment<.5);
    assert.ok(Math.abs(compare(alignment).degrees)<1e-8);
    assert.ok(Math.abs(compare(alignment).separation-Math.abs(issTransferState(plan,alignment).altitude-start))<1e-8);
    assert.equal(Math.sign(compare(.2).degrees),Math.sign(end-start));
    assert.equal(Math.sign(compare(1).degrees),Math.sign(start-end));
  }
}
function checkPassGeometry(){
  const src=require('node:fs').readFileSync(require.resolve('../stem_lab/stem_tool_spacestation.js'),'utf8');
  const {issPassStudy,issGroundSample,issSkyPoint,issSkyMotion}=require('node:vm').runInNewContext(
    src.slice(src.indexOf('  var ISS_GM'),src.indexOf('  function issMapLighting'))+
    src.match(/var ISS_SIDEREAL_DAY_S = [0-9]+;/)[0]+
    src.slice(src.indexOf('  function issGroundSample'),src.indexOf('  function issPassScene'))+
    '({issPassStudy,issGroundSample,issSkyPoint,issSkyMotion})');
  const eq=issPassStudy(420,0,{lat:0,lon:-60},true,0);
  const polar=issPassStudy(420,90,{lat:0,lon:-60},true,0);
  assert.equal(eq.at(0).azimuth,null);
  assert.ok(Math.abs(issSkyPoint(eq.at(0)).y-180)<1e-8);
  for(const [s,t,az] of [[eq,.01,90],[eq,-.01,270],[polar,.01,0],[polar,-.01,180]]){
    assert.ok(Math.abs((s.at(t).azimuth-az+540)%360-180)<1e-7);
    const q=issSkyPoint(s.at(t));
    assert.ok(Math.abs(Math.hypot(q.x-180,q.y-180)-(90-s.at(t).elevation)*1.6)<1e-8);
  }
  assert.ok(Math.abs(issSkyMotion(eq,0).degrees-eq.speed/420*180/Math.PI)<.0001);
  for(const altitude of [200,420,2000])for(const inc of [0,28.5,51.6,89.9,90]){
    const s=issPassStudy(altitude,inc,{lat:0,lon:-60},false,0);
    assert.ok(Math.abs(s.at(0).elevation-90)<1e-4);
    assert.ok(Math.abs(s.at(0).distance-altitude)<1e-6);
    assert.ok(Math.abs(s.at(1).lon+60+360*s.period/86164)<1e-8);
    assert.ok(Math.abs(s.at(.25).lat-inc)<1e-8 && Math.abs(s.at(.75).lat+inc)<1e-8);
    for(const p of s.samples)assert.ok(Math.abs(Math.hypot(p.x,p.y,p.z)-1)<1e-9 && Number.isFinite(p.elevation));
    for(const limit of [0,10,30,60]){
      const h=issPassStudy(altitude,inc,{lat:0,lon:-60},true,limit);
      const atEdge=issPassStudy(altitude,inc,{lat:0,lon:-60+h.cap*180/Math.PI},true,limit);
      assert.ok(Math.abs(atEdge.at(0).elevation-limit)<1e-7);
      assert.ok(Math.abs(issGroundSample(inc,h.period,2,true).lon+60)<1e-8);
    }
  }
  const cape={lat:28.5,lon:-80.6};
  const study=issPassStudy(420,51.6,cape,false,10),peaks=study.peaks;
  const high=peaks[2];
  assert.ok(issSkyMotion(study,high.start).rangeRate<0 && issSkyMotion(study,high.end).rangeRate>0);
  assert.ok(issSkyMotion(study,high.t).degrees>issSkyMotion(study,high.start).degrees);
  console.log('Sky bearing and angular rate',[high.start,high.t,high.end].map(t=>[study.at(t).azimuth,issSkyMotion(study,t).degrees]));
  assert.equal(peaks[1].start,undefined);
  assert.ok(high.start<high.t && high.end>high.t);
  for(const edge of [high.start,high.end])assert.ok(Math.abs(study.at(edge).elevation-10)<1e-7);
  assert.ok(study.at(high.start-1/study.period).elevation<10 && study.at(high.end+1/study.period).elevation<10);
  const horizon=issPassStudy(420,51.6,cape,false,0).peaks[2];
  assert.ok(horizon.start<high.start && horizon.end>high.end);
  console.log('Cape peak #3',high.elevation,'duration s',(high.end-high.start)*study.period);
  assert.ok(peaks[0].elevation<0 && peaks[1].elevation>0 && peaks[1].elevation<10 && peaks[2].elevation>60);
  const fixed=issPassStudy(420,51.6,cape,true,10).peaks;
  assert.ok(fixed.every(p=>Math.abs(p.elevation-fixed[0].elevation)<1e-7));
}
function checkEvaPhysics(){
  const source=require('node:fs').readFileSync(require.resolve('../stem_lab/stem_tool_spacestation.js'),'utf8');
  const travel=require('node:vm').runInNewContext(source.slice(source.indexOf('  var ISS_EVA_ANCHORS'),source.indexOf('  function issEvaScene'))+'issEvaTransit');
  assert.equal(travel(6,36,0,0),null);
  for(let n=0;n<6;n++)for(const payload of [0,30,60])for(const push of [12,36,44,60]){
    const at=t=>travel(n,push,payload,t),start=at(-1),end=at(1e5);
    assert.equal(start.fraction,0);assert.equal(start.speed,0);
    assert.equal(end.fraction,1);assert.equal(end.speed,0);
    assert.ok(Math.abs(start.peak*start.mass-push)<1e-9);
    if(push===44)assert.ok(end.duration<=20 && end.force<=88);
    for(const t of [.1,.49,.5,.51,1,end.duration/2,end.duration-.5,end.duration-.25]){
      assert.ok(Math.abs(at(t).fraction+at(end.duration-t).fraction-1)<1e-9);
      assert.ok(Math.abs((at(t-.0001).remaining-at(t+.0001).remaining)/.0002-at(t).speed)<.0001);
    }
  }
}
async function walkMission(page){
  await page.locator('[data-iss-jump-eva]').click();
  assert.equal(await page.locator('[data-dock-canvas]').evaluate(c=>c._dockState.paused),true);
  const lab=page.locator('[data-iss-walk]'),stage=lab.locator('[data-iss-walk-stage]');
  const shot=async name=>stage.screenshot({path:'reports/iss-eva-'+name+'.png'});
  const read=()=>page.evaluate(()=>window.__toolData.spaceStation.eva);
  const press=async text=>lab.getByRole('button',{name:text}).first().click();
  const cv=lab.locator('canvas[data-iss-eva-gl="ready"]');
  await cv.waitFor({timeout:25000});
  await press(/Open the hatch/);
  await shot('crew');
  await cv.press('ArrowRight');await cv.press('Home');
  await lab.locator('[data-eva-save]').click();
  await lab.locator('#iss-walk-cargo').press('End');
  assert.match(await lab.locator('[data-eva-compare]').innerText(),/0 N .* -0.050 m\/s/);
  await press(/^Restore$/);
  assert.equal(await lab.locator('#iss-walk-cargo').inputValue(),'0');
  await lab.locator('#iss-walk-cargo').press('End');
  assert.equal(await lab.locator('[data-eva-goal]').getAttribute('data-eva-goal'),'adjust');
  await lab.locator('[data-walk-answer="Slower"]').click();
  assert.match(await lab.innerText(),/Correct/);
  await press(/^Coast$/);
  assert.match(await lab.locator('[data-eva-motion]').innerText(),/Coast/);
  assert.equal((await read()).o2,100);
  await press(/^Route$/);await shot('route');
  await press(/^Catch$/);
  assert.match(await lab.locator('[data-eva-motion]').innerText(),/Catch/);
  await lab.locator('#iss-walk-time').press('End');
  assert.match(await lab.locator('[data-eva-motion]').innerText(),/Stopped/);
  await press(/^Rewind$/);
  await press(/^Crew$/);
  await page.emulateMedia({reducedMotion:'no-preference'});
  await cv.evaluate(c=>{
    const observer=new MutationObserver(()=>{
      if(c.dataset.issEvaMotion==='replay'&&c.parentElement.querySelector('.iss-walk-replay').getClientRects().length){
        c.dataset.observedReplay='yes';observer.disconnect();
      }
    });
    observer.observe(c,{attributes:true,attributeFilter:['data-iss-eva-motion']});
  });
  for(let i=1;i<=6;i++){
    assert.ok(await lab.locator('[data-eva-target]').isVisible(),'projected target for leg '+i);
    if(i===1)await lab.locator('[data-eva-target]').click({timeout:9000});
    else await press(/Clip tether/);
    assert.ok(await lab.getByRole('button',{name:/Clip tether/}).isDisabled());
    assert.match(await page.locator('.iss-eva-visual').textContent(),/PLAN 44%/);
    if(i===1)await shot('clipped');
    if(i===1){
      await lab.locator('[data-eva-target]').press('Enter');
      await lab.locator('canvas[data-observed-replay="yes"][data-iss-eva-motion="idle"]').waitFor({timeout:25000});
      await page.emulateMedia({reducedMotion:'reduce'});
    }else await press(/Translate forward/);
    const state=await read();assert.equal(state.pos,i);assert.equal(state.o2,100-i*6);
    if(i===2||i===4)await shot('leg'+i);
  }
  await shot('work');
  await lab.locator('[data-walk-boots]').click();await press(/^After drift$/);
  assert.match(await lab.locator('[data-eva-motion]').innerText(),/-36.3°/);
  assert.equal((await read()).o2,64);
  await shot('reaction');
  await lab.locator('[data-walk-boots]').click();
  await press(/^Pump$/);
  for(let i=1;i<=4;i++){
    if(i===1)await lab.locator('[data-eva-target]').click({timeout:9000});
    else await press(/Torque bolt/);
    assert.equal((await read()).bolts,i);
    assert.match(await page.locator('.iss-eva-visual').textContent(),/PLAN 44%/);
  }
  assert.equal((await read()).o2,44);assert.equal((await read()).done,true);
  await shot('pump');
  await press(/Restart EVA/);await press(/^Crew$/);
  await page.setViewportSize({width:390,height:844});
  await lab.screenshot({path:'reports/iss-eva-mobile.png'});
  assert.ok(await lab.locator('[data-eva-target]').isVisible());
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  await cv.evaluate(c=>c.dispatchEvent(new Event('webglcontextlost')));
  await lab.getByText(/3D unavailable/).waitFor();
  await press(/Clip tether/);await press(/Translate forward/);
  assert.equal((await read()).o2,94);
  console.log('EVA mission, rehearsal, budget, mobile and fallback passed');
}
async function twoBurnMission(page) {
  const deck=page.locator('[data-iss-flight]'),canvas=page.locator('[data-dock-canvas]');
  const press=selector=>deck.locator(selector).press('Enter');
  const shot=name=>deck.screenshot({path:'reports/iss-flight-'+name+'.png',animations:'disabled'});
  const state=()=>canvas.evaluate(c=>{
    const s=c._dockSceneFrame();return {t:s.time,propellant:s.propellant,paused:s.paused,offset:s.offset,speed:s.speed,outcome:s.outcome,key:s.key};
  });
  await page.locator('[data-dock-scenario="double"]').press('Enter');
  await deck.locator('[data-iss-flight-gl=ready]').waitFor({timeout:35000});
  const untouched=await state();
  await press('[data-order-guess="back"]');
  assert.match(await deck.locator('[data-flight-result]').innerText(),/Off axis/);
  await press('[data-flight-swap]');
  assert.match(await deck.locator('[data-flight-result]').innerText(),/Soft capture/);
  assert.match(await deck.locator('[data-flight-compare]').innerText(),/2\.485 m/);
  const comparison=deck.locator('[data-flight-match]');
  assert.equal(await comparison.getAttribute('data-flight-match'),'paired');
  assert.match(await comparison.innerText(),/4\.25 s/);
  assert.match(await comparison.locator('[data-trial-column="z"]').innerText(),/3\.062 m[\s\S]*3\.247 m/);
  await shot('order');
  const viewport=deck.locator('[data-iss-flight-gl=ready]'),reading=deck.locator('[data-dock-reading]');
  assert.equal(await reading.getAttribute('aria-live'),'polite');
  assert.equal(await page.locator('[data-dock-reading]').count(),1);
  assert.match(await viewport.getAttribute('aria-keyshortcuts'),/\bR\b/);
  await viewport.press('r');
  assert.ok(await viewport.evaluate(c=>c===document.activeElement));
  const both=await reading.innerText();
  assert.match(both,/Left first, 4\.25 seconds ahead[\s\S]*Offset 3\.072 meters[\s\S]*Sideways 3\.062 meters/);
  assert.match(both,/Brake first at the same time[\s\S]*Offset 3\.257 meters/);
  await press('[data-flight-end]');
  assert.equal(await comparison.getAttribute('data-flight-match'),'single');
  assert.equal(await reading.innerText(),both);
  await press('[data-dock-read]');
  assert.match(await reading.innerText(),/Offset 2\.485 meters, inside[\s\S]*Brake first has no reading/);
  await press('[data-dock-dismiss]');
  assert.ok(await deck.locator('[data-dock-read]').evaluate(b=>b===document.activeElement));
  assert.equal(await reading.textContent(),'');
  await press('[data-flight-share]');
  assert.match(await comparison.innerText(),/24\.00 s/);
  await press('[data-flight-cutoff]');
  await page.setViewportSize({width:320,height:820});
  await shot('order-small');
  await press('[data-dock-read]');
  assert.equal(await reading.innerText(),both);
  await shot('instruments-small');
  assert.ok(await deck.evaluate(n=>n.scrollWidth<=n.clientWidth+1));
  assert.deepEqual(await state(),untouched);
  await page.setViewportSize({width:1060,height:850});
  await press('[data-flight-reset]');
  assert.equal(await reading.textContent(),'');
  const initial=await state();
  const axis=deck.locator('[data-flight-axis]');
  const pulse=deck.locator('#iss-flight-pulse');
  assert.equal(await axis.inputValue(),'along');
  for(let i=0;i<4;i++)await pulse.press('ArrowRight');
  await press('[data-flight-test]');
  assert.match(await deck.locator('[data-flight-compare]').innerText(),/Speed is within/);
  await press('[data-flight-compare-all]');
  assert.match(await deck.locator('[data-flight-survey]').innerText(),/0 of 33/);
  await press('[data-flight-add]');
  assert.equal(await axis.inputValue(),'side');
  assert.ok(await axis.evaluate(el=>document.activeElement===el));
  await press('[data-flight-first-edit]');
  assert.equal(await axis.inputValue(),'along');
  assert.equal(await pulse.inputValue(),'2');
  await press('[data-flight-add]');
  await press('[data-flight-test]');
  assert.match(await deck.locator('[data-flight-compare]').innerText(),/First only/);
  await press('[data-flight-compare-all]');
  await press('[data-survey-best="Least fuel"]');
  assert.match(await deck.locator('[data-survey-value]').innerText(),/Left 1.50 s/);
  await deck.locator('[data-flight-survey]').screenshot({path:'reports/iss-flight-second-fuel.png'});
  await press('[data-survey-load]');
  await pulse.press('ArrowRight');await pulse.press('ArrowRight');
  await press('[data-flight-test]');
  await press('[data-flight-first-end]');
  assert.match(await deck.locator('.iss-flight-seek').innerText(),/2\.00 s/);
  await press('[data-flight-cutoff]');
  assert.match(await deck.locator('.iss-flight-seek').innerText(),/4\.00 s/);
  assert.match(await deck.locator('[data-flight-compare]').innerText(),/Soft capture/);
  await shot('two-burn');
  await page.setViewportSize({width:390,height:844});
  await shot('two-mobile');
  assert.ok(await deck.evaluate(n=>n.scrollWidth<=n.clientWidth+1));
  assert.deepEqual(await state(),initial);
  await press('[data-flight-apply]');
  const correction=await state();
  assert.ok(correction.paused&&Math.abs(correction.t-4)<1e-8&&Math.abs(correction.propellant-79.2584)<.0001);
  await press('[data-flight-finish]');
  const outcome=await state();
  assert.equal(outcome.outcome,'docked');
  assert.ok(Math.abs(outcome.offset-1.955)<.001);
  await press('[data-flight-replay]');
  await press('[data-review-cutoff]');
  assert.match(await deck.locator('[data-review-time]').innerText(),/^2\.00/);
  await press('[data-review-last-cutoff]');
  assert.match(await deck.locator('[data-review-time]').innerText(),/^4\.00/);
  assert.match(await deck.locator('[data-review-position]').innerText(),/Fuel 79\.258 kg/);
  await shot('review-mobile');
  await viewport.press('r');
  assert.match(await reading.innerText(),/Replay snapshot at 4\.00 seconds[\s\S]*Propellant 79\.258 kilograms/);
  await press('[data-dock-dismiss]');
  assert.deepEqual(await state(),outcome);
  await press('[data-review-close]');
  await page.setViewportSize({width:1060,height:850});
  await page.locator('[data-dock-scenario="rendezvous"]').press('Enter');
  await shot('far');
  await page.locator('[data-dock-scenario="slip"]').press('Enter');
  await deck.locator('[data-flight-light]').selectOption('night');
  await shot('city-night');
  await deck.locator('[data-flight-light]').selectOption('day');
  await shot('city-day');
  console.log('Two-burn rehearsal, pulse edits, fuel survey, mobile flight and recorder passed.');
}

async function liveFlight(page) {
  const deck=page.locator('[data-iss-flight]'),canvas=page.locator('[data-dock-canvas]');
  const shot=async name=>deck.screenshot({path:'reports/iss-flight-'+name+'.png',animations:'disabled'});
  const status=()=>canvas.evaluate(c=>{
    const s=c._dockState;
    return {time:s.t,x:s.x,y:s.y,z:s.z,fuel:s.propellant,paused:s.paused,held:s.thrust};
  });
  const select=async name=>deck.locator('[data-flight-light]').selectOption(name);
  const sun=()=>deck.locator('[data-flight-sun]').getAttribute('data-flight-sun');
  const press=async selector=>deck.locator(selector).press('Enter');
  await page.locator('[data-dock-scenario="slip"]').press('Enter');
  const gl=deck.locator('[data-iss-flight-gl=ready]');
  await gl.waitFor({timeout:35000});
  const initial=await status();
  await shot('day');
  await select('night');
  assert.equal(await sun(),'shadow');
  await shot('night');
  await press('[data-flight-camera="Pilot"]');
  await shot('night-pilot');
  await select('high');
  assert.match(await deck.locator('[data-flight-sun]').innerText(),/No eclipse/);
  await select('sunset');
  assert.equal(await sun(),'sunlit');
  await press('[data-flight-camera="Chase"]');
  await press('[data-flight-test]');
  assert.equal(await sun(),'shadow');
  await press('[data-flight-rewind]');
  assert.equal(await sun(),'sunlit');
  assert.deepEqual(await status(),initial);
  await press('[data-flight-clear]');
  await press('[data-flight-finish]');
  const over=await status();
  await press('[data-flight-replay]');
  await press('[data-review-light="14"]');
  assert.equal(await sun(),'sunlit');
  await press('[data-review-light="16"]');
  assert.equal(await sun(),'shadow');
  await select('sunrise');
  assert.equal(await sun(),'sunlit');
  await press('[data-review-light="14"]');
  assert.equal(await sun(),'shadow');
  assert.deepEqual(await status(),over);
  await shot('dawn');
  await press('[data-review-close]');
  await select('day');
  await page.locator('[data-dock-scenario="rendezvous"]').press('Enter');
  await shot('far');
  await page.locator('[data-dock-scenario="slip"]').press('Enter');
  await page.setViewportSize({width:390,height:844});
  await press('[data-flight-test]');
  await press('[data-flight-clock]');
  assert.equal(await deck.locator('[data-flight-apply]').count(),0);
  const left=deck.locator('[data-dock-hold="left"]');
  await left.scrollIntoViewIfNeeded();
  await left.focus();
  await page.keyboard.down('Space');
  await page.waitForFunction(()=>document.querySelector('[data-dock-canvas]')._dockState.propellant<80);
  await page.keyboard.up('Space');
  const spent=await status();
  assert(!spent.held.left && spent.fuel<80);
  await shot('live');
  assert.ok(await deck.evaluate(n=>n.scrollWidth<=n.clientWidth+1));
  const right=deck.locator('[data-dock-hold="right"]');
  await right.scrollIntoViewIfNeeded();
  const box=await right.boundingBox();
  const session=await page.context().newCDPSession(page);
  await session.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:box.x+box.width/2,y:box.y+box.height/2}]});
  await page.waitForFunction(fuel=>document.querySelector('[data-dock-canvas]')._dockState.propellant<fuel,spent.fuel);
  await session.send('Input.dispatchTouchEvent',{type:'touchCancel',touchPoints:[]});
  await page.waitForFunction(()=>!document.querySelector('[data-dock-canvas]')._dockState.thrust.right);
  await session.detach();
  await press('[data-flight-clock]');
  assert.ok((await status()).paused);
  assert.equal(await deck.locator('[data-flight-apply]').count(),0);
  await press('[data-flight-reset]');
  assert.deepEqual(await status(),initial);
  await select('night');
  await shot('night-mobile');
  console.log('Daylight, eclipse, both shadow edges, rehearsal and replay clock, touch cancel and live steering passed.');
}

async function checkOvershoot(page){
  const area=page.locator('[data-dock-range-panel]'),plot=area.locator('[data-dock-range-timeline]');
  const cv=page.locator('[data-dock-canvas]'),panel=page.locator('[data-iss-dock-panel]');
  const state=()=>cv.evaluate(c=>{
    const {t,x,y,z,vx,vy,vz,paused,propellant}=c._dockState;
    return {t,x,y,z,vx,vy,vz,paused,propellant};
  });
  const start=page.locator('[data-dock-scenario="overshoot"]');
  await start.waitFor();
  assert.equal((await state()).t,0);
  const inspect=area.locator('[data-dock-axis-inspector]');
  const read=()=>inspect.locator('[data-dock-axis-selected]').innerText();
  for(const width of [1060,390,320]){
    await page.setViewportSize({width,height:844});
    const use=locator=>width===1060?locator.press('Enter'):locator.tap();
    await use(start);
    await page.locator('[data-dock-range-panel]:focus').waitFor({timeout:10000});
    assert.ok(await inspect.isVisible());
    assert.equal(await plot.getAttribute('data-metric'),'offset');
    assert.match(await read(),/Offset 2\.895 m/);
    const untouched=await state();
    const geometry=await plot.evaluate(el=>{
      const band=el.querySelector('[data-dock-axis-limit]');
      const p=el.querySelector('[data-dock-axis-minimum]');
      const box=el.getBoundingClientRect();
      return {w:box.width,v:el.viewBox.baseVal.width,y:Number(band.getAttribute('y1')),x:Number(p.getAttribute('x'))+7};
    });
    assert.ok(Math.abs(Math.max(240,geometry.w)-geometry.v)<1);
    assert.ok(geometry.y>22&&geometry.y<142);
    assert.ok(geometry.x>50&&geometry.x<geometry.v-18);
    await use(inspect.locator('[data-dock-inspect-min="offset"]'));
    assert.match(await read(),/Offset 0\.045 m/);
    assert.match(await plot.getAttribute('aria-valuetext'),/12\.79 seconds ahead/);
    await area.screenshot({path:'reports/iss-overshoot-'+width+'.png'});
    await use(area.locator('[data-dock-timeline-metric="range"]'));
    assert.equal(await inspect.isVisible(),false);
    assert.equal(await plot.locator('[data-dock-axis-markers]').getAttribute('visibility'),'hidden');
    await use(area.locator('[data-dock-timeline-metric="offset"]'));
    assert.match(await read(),/Offset 0\.045 m/);
    await use(inspect.locator('[data-dock-inspect-min="range"]'));
    await use(area.locator('[data-dock-reference-save]'));
    assert.deepEqual(await state(),untouched);
    await use(panel.locator('[data-dock-jump="step"]'));
    await use(panel.locator('[data-dock-maneuver="up"]'));
    assert.ok(Math.abs((await state()).t-.5)<1e-8);
    await use(panel.locator('[data-dock-jump="range"]'));
    await use(area.locator('[data-dock-reference-shared]'));
    assert.match(await area.locator('[data-dock-reference-reading="range"]').innerText(),/2\.895 m/);
    assert.ok(Number(await area.locator('[data-dock-reference-reading="delta"]').getAttribute('data-value'))<0);
    await area.screenshot({path:'reports/iss-overshoot-compare-'+width+'.png'});
    await use(inspect.locator('[data-dock-inspect-min="range"]'));
    assert.match(await read(),/Offset 2\.424 m/);
    assert.equal(await area.locator('[data-dock-reference-reading="range"]').innerText(),'—');
    assert.ok(await area.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
    await use(area.locator('[data-dock-return]'));
    assert.ok(await cv.evaluate(el=>document.activeElement===el));
    console.log('Overshoot and saved comparison passed at',width);
  }
  await page.setViewportSize({width:1060,height:850});
  await start.press('Enter');
  await page.locator('[data-dock-range-panel]:focus').waitFor({timeout:10000});
  await inspect.locator('[data-dock-inspect-min="offset"]').press('Enter');
  const base=await state();
  await inspect.locator('[data-dock-watch]').press('Enter');
  const gl=panel.locator('[data-iss-flight-gl="ready"]');
  await gl.waitFor();
  const deck=panel.locator('[data-iss-flight]'),watch=deck.locator('[data-flight-coast]');
  const shot=name=>deck.screenshot({path:'reports/iss-coast-'+name+'.png',animations:'disabled'});
  assert.match(await watch.locator('[data-coast-stamp]').innerText(),/^\+12\.79 s/);
  assert.ok(await gl.evaluate(c=>document.activeElement===c));
  const look=name=>deck.locator('[data-flight-camera="'+name+'"]').press('Enter');
  const moment=name=>watch.locator('[data-coast-point="'+name+'"]').press('Enter');
  await deck.locator('[data-flight-light]').selectOption('sunset');
  assert.equal(await deck.locator('[data-flight-sun]').getAttribute('data-flight-sun'),'sunlit');
  await shot('alignment');
  await gl.press('r');
  assert.match(await deck.locator('[data-dock-reading]').innerText(),/Coast preview, 12\.79 seconds ahead[\s\S]*0\.045 meters/);
  await gl.press('ArrowRight');
  assert.match(await watch.locator('[data-coast-stamp]').innerText(),/^\+13\.29 s/);
  await gl.press('p');await gl.press('d');await gl.press('q');
  await deck.locator('[data-dock-dismiss]').press('Enter');
  await moment('offset');
  await look('Above');await shot('overhead');
  await moment('range');
  await shot('overhead-end');
  await look('Pilot');
  assert.equal(await deck.locator('[data-flight-sun]').getAttribute('data-flight-sun'),'shadow');
  assert.match(await deck.locator('[data-flight-metrics]').innerText(),/2\.895/);
  assert.equal(await deck.locator('[data-flight-clock],[data-flight-finish]').count(),0);
  await shot('pilot-end');
  await deck.locator('[data-coast-graph]').press('Enter');
  await page.locator('[data-dock-range-panel]:focus').waitFor({timeout:10000});
  assert.match(await read(),/Offset 2\.895 m/);
  assert.deepEqual(await state(),base);
  await inspect.locator('[data-dock-watch]').press('Enter');
  await moment('start');
  await look('Chase');
  const toggle=watch.locator('[data-iss-playback-toggle]');
  await watch.locator('[data-iss-playback-speed]').selectOption('4');
  await toggle.press('Enter');
  await page.waitForFunction(()=>document.querySelector('[data-coast-seek]').valueAsNumber>.12);
  await moment('offset');
  await page.waitForFunction(()=>document.querySelector('[data-iss-playback-toggle="dock-coast"]').getAttribute('aria-pressed')==='false');
  await page.setViewportSize({width:320,height:780});
  await shot('mobile');
  assert.ok(await deck.evaluate(n=>n.scrollWidth<=n.clientWidth+1));
  await gl.press('Escape');
  assert.ok(await deck.locator('[data-flight-watch]').evaluate(b=>document.activeElement===b));
  assert.deepEqual(await state(),base);
  await page.setViewportSize({width:1060,height:850});
  await start.press('Enter');
  await page.locator('[data-dock-range-panel]:focus').waitFor({timeout:10000});
  await area.locator('[data-dock-return]').press('Enter');
  assert.ok(await gl.evaluate(el=>document.activeElement===el));
  assert.equal(await area.isVisible(),false);
  assert.equal(await panel.locator('[data-flight-axis]').inputValue(),'radial');
  const pulse=panel.locator('#iss-flight-pulse');
  await pulse.press('ArrowLeft');await pulse.press('ArrowLeft');
  await panel.locator('[data-flight-test]').press('Enter');
  assert.match(await panel.locator('[data-flight-result]').innerText(),/2\.424 m/);
  await panel.locator('[data-flight-apply]').press('Enter');
  await panel.locator('[data-flight-finish]').press('Enter');
  assert.equal(await cv.evaluate(c=>c._dockState.overResult),'docked');
  assert.ok(Math.abs((await state()).propellant-79.90730)<.00001);
  await start.press('Enter');
  await page.locator('[data-dock-range-panel]:focus').waitFor({timeout:10000});
  await inspect.locator('[data-dock-watch]').press('Enter');
  await gl.evaluate(c=>c.dispatchEvent(new Event('webglcontextlost')));
  await deck.locator('.iss-flight-diagram').waitFor();
  await moment('offset');
  assert.match(await deck.locator('[data-flight-metrics]').innerText(),/0\.045/);
  await deck.locator('[data-coast-close]').press('Enter');
  assert.deepEqual(await state(),base);
  console.log('Graph to coast preview, camera switches, playback, sunset, keyboard, mobile, correction, flight and WebGL loss passed.');
}

async function flyMission(page){
  const deck=page.locator('[data-iss-flight]'),canvas=page.locator('[data-dock-canvas]');
  const shot=async name=>deck.screenshot({path:'reports/iss-flight-'+name+'.png'});
  const read=()=>canvas.evaluate(c=>{
    const f=c._dockSceneFrame();
    return {x:f.x,y:f.y,z:f.z,vz:f.vz,time:f.time,gap:f.gap,paused:f.paused,offset:f.offset,capture:f.forecast.capture,fuel:f.propellant,over:f.outcome};
  });
  const initial=await read();
  await page.locator('[data-dock-deck]').click();
  const cv=deck.locator('[data-iss-flight-gl="ready"]');
  await cv.waitFor({timeout:35000});
  assert.deepEqual(await read(),initial);
  await shot('approach');
  const graph=page.locator('[data-dock-range-panel]'),timeline=page.locator('[data-dock-range-timeline]');
  const jump=async (name,selector)=>{
    await page.locator('[data-dock-jump="'+name+'"]').press('Enter');
    await page.locator(selector+':focus').waitFor({timeout:9000});
    const box=await page.locator(selector).boundingBox();
    assert.ok(box.y>=0&&box.y<140&&box.x>=0&&box.x+box.width<=page.viewportSize().width+1,name+' should be in view after the jump');
  };
  const back=async (selector,view)=>{
    await page.locator(selector+' [data-dock-return]').first().press('Enter');
    await view.waitFor({state:'visible'});
    assert.ok(await view.evaluate(el=>el===document.activeElement));
  };
  assert.equal(await graph.isVisible(),false);
  const compact=await page.locator('[data-iss-dock-panel]').evaluate(n=>n.clientHeight);
  await jump('range','[data-dock-range-panel]');
  const expanded=await page.locator('[data-iss-dock-panel]').evaluate(n=>n.clientHeight);
  assert.ok(expanded>compact+400);
  await timeline.press('Home');await timeline.press('PageUp');
  await page.locator('[data-dock-reference-save]').press('Enter');
  const saved=()=>canvas.evaluate(c=>[c._dockForecastInspection().time,c._dockCoastReference()?.epoch]);
  const inspection=await saved();
  assert.deepEqual(inspection,[5,0]);
  await back('[data-dock-range-panel]',cv);
  assert.equal(await graph.isVisible(),false);
  for(const [name,selector] of [['velocity','[data-dock-velocity-panel]'],['step','[data-dock-maneuver-panel]'],['coast','[data-dock-forecast-panel]'],['brake','[data-dock-rehearsal]']]){
    await jump(name,selector);
    assert.equal(Number(await timeline.getAttribute('aria-valuenow')),5);
    assert.equal(Number(await page.locator('[data-dock-velocity-map]').getAttribute('aria-valuenow')),5);
    assert.deepEqual(await saved(),inspection);
    await back(selector,cv);
    assert.deepEqual(await read(),initial);
  }
  console.log('Docking tool links, focus and saved reading passed. Panel height',expanded,'to',compact);
  await page.locator('[data-dock-scenario="slip"]').click();
  const slip=await read();assert.equal(slip.capture,false);assert.equal(slip.gap,13);
  const slipEpoch=await canvas.evaluate(c=>c._dockSceneFrame().key);
  await shot('slip');
  await deck.locator('[data-flight-camera="Pilot"]').click();
  await shot('pilot');
  await deck.locator('[data-flight-camera="Above"]').click();
  assert.deepEqual(await read(),slip);
  await deck.locator('[data-flight-direction="right"]').click();
  await deck.locator('[data-flight-test]').click();
  assert.match(await deck.locator('[data-flight-compare]').innerText(),/increases the miss/);
  await deck.locator('[data-flight-direction="left"]').click();
  const pulse=deck.locator('#iss-flight-pulse');
  for(let n=0;n<4;n++)await pulse.press('ArrowRight');
  await deck.locator('[data-flight-test]').click();
  assert.match(await deck.locator('[data-flight-compare]').innerText(),/Soft capture/);
  await shot('plan');
  const survey=deck.locator('[data-flight-survey]');
  await deck.locator('[data-flight-compare-all]').press('Enter');
  await survey.locator('[data-survey-best="Least fuel"]').press('Enter');
  assert.match(await survey.locator('[data-survey-value]').innerText(),/Left 1.25 s/);
  await survey.screenshot({path:'reports/iss-flight-survey.png'});
  await survey.locator('[data-survey-best="Most centered"]').press('Enter');
  assert.match(await survey.locator('[data-survey-value]').innerText(),/Left 2.50 s/);
  await survey.locator('[data-survey-metric="Speed"]').press('Enter');
  await survey.locator('#iss-side-survey').press('ArrowRight');
  await survey.locator('#iss-side-survey').press('ArrowRight');
  assert.equal(await survey.locator('#iss-side-survey').inputValue(),'-8');
  await survey.locator('[data-survey-load]').press('Enter');
  assert.deepEqual(await read(),slip);
  assert.equal(await survey.count(),0);
  await deck.locator('[data-flight-cutoff]').click();
  await deck.locator('[data-flight-camera="Chase"]').click();
  await deck.locator('#iss-flight-look').press('PageUp');
  await shot('rehearse');
  assert.deepEqual(await read(),slip);
  await deck.locator('[data-flight-apply]').click();
  const corrected=await read();
  assert.ok(corrected.capture&&corrected.fuel<80&&Math.abs(corrected.time-2)<1e-6);
  await deck.locator('[data-flight-finish]').click();
  assert.equal((await read()).over,'docked');
  assert.equal((await read()).fuel,corrected.fuel);
  assert.match(await deck.innerText(),/Predicted offset.*measured/);
  await shot('contact');
  const outcome=await read();
  await deck.locator('[data-flight-replay]').press('Enter');
  const replay=deck.locator('[data-flight-review]');
  await replay.locator('[data-review-cutoff]').press('Enter');
  assert.match(await replay.locator('[data-review-time]').innerText(),/^2\.00/);
  await replay.locator('[data-review-answer="0"]').press('Enter');
  assert.match(await replay.locator('[data-review-feedback]').innerText(),/try again/);
  await replay.locator('[data-review-answer="1"]').press('Enter');
  assert.match(await replay.locator('[data-review-feedback]').innerText(),/fits the measurements/);
  await shot('replay');
  await replay.locator('[data-review-metric="speed"]').press('Enter');
  await replay.locator('#iss-review-time').press('End');
  assert.match(await replay.locator('[data-review-reading]').innerText(),/0\.74\d m offset/);
  const [download]=await Promise.all([page.waitForEvent('download'),replay.locator('[data-review-csv]').press('Enter')]);
  const csv=require('node:fs').readFileSync(await download.path(),'utf8').trim().split(/\r?\n/).map(r=>r.split(','));
  assert.equal(csv[0].length,14);
  assert.equal(csv[1][0],'flown');
  assert.equal(csv.at(-1)[0],'unpowered');
  assert.ok(Math.abs(+csv.at(-1)[10]-4.38)<.01);
  const actual=csv.filter(r=>r[0]==='flown').at(-1);
  assert.ok(Math.abs(+actual[12]-outcome.fuel)<1e-7);
  await deck.locator('[data-flight-camera="Above"]').press('Enter');
  await replay.locator('[data-review-start]').press('Enter');
  await replay.locator('[data-iss-playback-speed]').selectOption('10');
  await replay.locator('[data-iss-playback-toggle]').press('Enter');
  await page.waitForFunction(()=>document.querySelector('#iss-review-time').valueAsNumber>0);
  await replay.locator('[data-review-cutoff]').press('Enter');
  await page.waitForFunction(()=>document.querySelector('[data-iss-playback-toggle="dock-replay"]').getAttribute('aria-pressed')==='false');
  await shot('record');
  assert.deepEqual(await read(),outcome);
  await replay.locator('[data-review-close]').press('Enter');
  assert.ok(await deck.locator('[data-flight-replay]').evaluate(b=>b===document.activeElement));
  await deck.locator('[data-flight-camera="Chase"]').press('Enter');
  await deck.locator('[data-flight-reset]').click();
  assert.deepEqual(await read(),slip);
  assert.notEqual(await canvas.evaluate(c=>c._dockSceneFrame().key),slipEpoch);
  await page.setViewportSize({width:390,height:844});
  await shot('mobile');
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  await cv.evaluate(c=>c.dispatchEvent(new Event('webglcontextlost')));
  await deck.locator('.iss-flight-diagram').waitFor({timeout:6000});
  await deck.locator('[data-flight-test]').click();
  assert.deepEqual(await read(),slip);
  await deck.locator('[data-flight-compare-all]').press('Enter');
  await survey.locator('[data-survey-metric="Speed"]').press('Enter');
  assert.ok(await deck.evaluate(n=>n.scrollWidth<=n.clientWidth+1));
  await shot('fallback');
  await deck.locator('[data-dock-read]').click();
  assert.match(await deck.locator('[data-dock-reading]').innerText(),/Preview snapshot/);
  await page.locator('[data-dock-deck]').click();
  assert.ok(await canvas.isVisible());assert.deepEqual(await read(),slip);
  await jump('velocity','[data-dock-velocity-panel]');
  await back('[data-dock-velocity-panel]',canvas);
  assert.ok(await graph.isVisible());
  await canvas.press('r');
  assert.match(await page.locator('[data-dock-reading]').innerText(),/Flight snapshot at 0\.00 seconds\.\s+Gap 13\.00 meters/);
  assert.equal(await page.locator('[data-dock-hud]').getAttribute('aria-live'),'off');
  await page.locator('[data-dock-dismiss]').press('Enter');
  assert.ok(await page.locator('[data-dock-read]').evaluate(b=>b===document.activeElement));
  assert.deepEqual(await read(),slip);
  console.log('3D docking cameras, forecast, side pulse, contact, phone and fallback passed');
}
// Load the shipped copy through the existing local test host, using the
// three app manifests as the source of the browser's integrity attribute.
async function useDeliveredStation(page,base) {
  const fs=require('node:fs'),path=require('node:path'),delivery=require('./build_browser_delivery_manifest.cjs');
  const file='stem_lab/stem_tool_spacestation.js',root=path.resolve(__dirname,'..');
  const read=p=>fs.readFileSync(path.resolve(root,p));
  const body=read('desktop/web-app/public/'+file);
  for(const dir of ['','desktop/web-app/build/','desktop/app-build/'])assert.ok(body.equals(read(dir+file)));
  const hash=(value,algo='sha256',format='hex')=>require('node:crypto').createHash(algo).update(value).digest(format);
  const pin=hash(body).slice(0,8);
  const hub='hub_plugin_loader_module.js',engine=read('desktop/web-app/public/'+hub);
  const hosts=delivery.HOST_FILES.map(f=>{
    const text=read(f).toString('utf8').replace(/\r\n?/g,'\n');
    const pins=text.match(/var pluginContentPins = \{[^}]*\};/)?.[0];
    const tools=text.match(/var stemToolModules\s*=\s*\[[\s\S]*?\];/)?.[0];
    assert.ok(tools?.includes("'"+file+"'"),'Space Station must be reachable from the STEM catalog in '+f);
    assert.ok(pins?.includes("'"+file+"': '"+pin+"'"),'Stale Space Station content pin in '+f);
    const manifest=delivery.readEmbeddedManifest(text);
    for(const [name,bytes] of [[file,body],[hub,engine]]){
      assert.deepEqual(manifest.assets[name],{bytes:bytes.length,integrity:'sha384-'+hash(bytes,'sha384','base64')});
    }
    return {text,pins,tools,manifest};
  });
  const {text,pins,tools,manifest}=hosts[0];
  // Use the per-tile loader and the approved bytes from the checkout.
  // Only the React host and the local origin come from the preview.
  const start=text.indexOf('function makeEnsureLoader(');
  const end=text.indexOf('// STEM tool strings',start);
  assert.ok(start>0&&end>start&&text.slice(start,end).includes("'Stem', stemToolModules"));
  const policy=read('browser_delivery_policy.js').toString('utf8').replace(/\r\n?/g,'\n').trim();
  assert.ok(text.includes(policy));
  const bootstrap=[
    '(function(){',policy,engine.toString('utf8'),
    'var __alloBrowserDelivery=_alloCreateBrowserDeliveryPolicy('+JSON.stringify(manifest)+',{baseUrl:location.href,usesLocalModuleAssets:true});',
    "var t=key=>key,pluginCdnBase='./';",
    text.match(/var pluginCdnVersion = '[^']+';/)[0],pins,tools,text.slice(start,end),
    'const mount=window.__mount;',
    'window.__mount=seed=>{',
    '  function ready(){',
    "    const state=window.__alloGetStemPluginState('spaceStation');",
    "    if(state?.status==='error')throw Error(state.error);",
    "    if(state?.status!=='loaded')return;",
    "    window.removeEventListener('allo-plugins-changed',ready);",
    "    if(!window.StemLab.isRegistered('spaceStation'))throw Error('Space Station did not register');",
    '    mount(seed);',
    '  }',
    "  window.addEventListener('allo-plugins-changed',ready);",
    '  window.__alloEnsureStemPluginsLoaded();',
    "  if(!window.__alloEnsureStemPluginLoaded('spaceStation'))throw Error('STEM tile did not resolve');",
    '};})();'
  ].join('\n');
  let loaded=0;
  await page.route(base+'/**',async route=>{
    const url=new URL(route.request().url());
    if(url.pathname==='/station-test-loader.js')return route.fulfill({contentType:'application/javascript; charset=utf-8',body:bootstrap});
    if(url.pathname==='/'+file){
      assert.equal(url.search,'?v='+pin);
      loaded++;
      return route.fulfill({status:200,contentType:'application/javascript; charset=utf-8',body});
    }
    if(url.pathname!=='/')return route.continue();
    const response=await route.fetch(),html=await response.text();
    const tag='<script src="/'+file+'"';
    assert.ok(html.includes(tag));
    await route.fulfill({response,body:html.replace(tag,'<script src="/station-test-loader.js"')});
  });
  return async()=>{
    assert.ok(loaded>0);
    const script=page.locator('script[data-allo-plugin-module="'+file+'"]');
    assert.equal(await script.count(),1);
    assert.equal(await script.getAttribute('integrity'),manifest.assets[file].integrity);
    assert.equal(await page.evaluate(()=>window.__alloGetStemPluginState('spaceStation').status),'loaded');
    console.log('STEM tile loaded the mirrored station through the host loader with pin '+pin+' and SHA-384 integrity ('+body.length+' bytes).');
  };
}

async function inspectParts(page) {
  const cv=page.locator('.iss-station-stage canvas'), inspector=page.locator('[data-iss-map-find]');
  await page.waitForFunction(()=>!!document.querySelector('.iss-station-stage canvas')?._issCameraState);
  await page.setViewportSize({width:1280,height:805});
  const explorer=page.locator('[data-map-explored]'),select=inspector.locator('[data-map-part]');
  const act=key=>inspector.locator('[data-map-'+key+']').press('Enter');
  const found=()=>page.evaluate(()=>Object.keys(window.__toolData.spaceStation.seenModules||{}).sort());
  const shot=async name=>{await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
    await page.screenshot({path:'reports/iss-investigation-'+name+'.png',animations:'disabled'});};
  await shot('home');
  assert.equal(await explorer.textContent(),'0/13');
  // Native picks on the visible aft service module, central stack and a forward lab.
  const rect=await cv.boundingBox();
  const seen=new Set();
  for(const [u,v] of [[.282,.674],[.366,.636],[.47,.56],[.515,.50],[.61,.456]]){
    await cv.click({position:{x:Math.round(rect.width*u),y:Math.round(rect.height*v)}});
    const current=await found();
    current.forEach(key=>seen.add(key));
    assert.deepEqual(current,[...seen].sort(),'Earlier picks were lost');
    if(seen.size>=3)break;
  }
  assert.ok(seen.size>=3,'At least three body picks should be reachable');
  assert.equal(await explorer.textContent(),seen.size+'/13');
  await act('investigate');
  await act('job="walk"');
  await select.selectOption('unity');
  await act('check');
  assert.match(await inspector.innerText(),/another part/);
  await act('hint');
  assert.match(await inspector.innerText(),/two chambers/);
  await select.selectOption('quest');
  await act('center');
  await page.waitForFunction(()=>document.querySelector('.iss-station-stage canvas')._issCameraState().focusId==='quest');
  await act('check');
  await cv.evaluate(c=>c.scrollIntoView({block:'start'}));
  await shot('quest');
  assert.match(await inspector.locator('[data-map-prompt]').innerText(),/Quest/);
  await act('next');
  await select.selectOption('truss');
  await act('center');
  assert.equal(await cv.evaluate(c=>c._issCameraState().focusId),'truss');
  await act('check');
  await act('next');
  await page.setViewportSize({width:390,height:844});
  await select.selectOption('cupola');
  await act('check');
  await act('read');
  const guide=page.locator('#iss-component-topic');
  assert.ok(await guide.evaluate(el=>el===document.activeElement));
  assert.equal(await guide.inputValue(),'cupola');
  await page.locator('.iss-guide-frame').press('Enter');
  await cv.evaluate(c=>c.scrollIntoView({block:'start'}));
  await shot('cupola');
  await act('next');
  await act('reason="0"');
  assert.match(await inspector.innerText(),/Try again/);
  await act('reason="1"');
  assert.equal(await inspector.locator('.iss-part-challenge small').textContent(),'Investigation complete');
  await inspector.screenshot({path:'reports/iss-investigation-reason.png'});
  await page.setViewportSize({width:320,height:780});
  const previousParts=await found();
  await act('practice="walk"');
  const evidence=page.locator('[data-map-evidence="walk"]');
  await evidence.waitFor();
  assert.equal(await guide.inputValue(),'quest');
  assert.ok(await evidence.locator('h5').evaluate(el=>el===document.activeElement));
  await evidence.locator('[data-map-verify]').press('Enter');
  const response=evidence.locator('[data-map-result]');
  assert.equal(await response.getAttribute('data-map-result'),'retry');
  await evidence.locator('[data-iss-quest-chamber="bulkhead"]').press('Enter');
  assert.equal(await response.getAttribute('data-map-result'),'');
  await evidence.locator('[data-map-verify]').press('Enter');
  assert.equal(await response.getAttribute('data-map-result'),'correct');
  assert.deepEqual(await found(),previousParts);
  assert.ok(await evidence.evaluate(e=>e.scrollWidth<=e.clientWidth+1));
  assert.ok(await evidence.locator('[role="group"] button').evaluateAll(items=>
    items.length===3 && items.every(item=>item.clientWidth>=108 && item.clientHeight>=42)));
  await evidence.screenshot({path:'reports/iss-investigation-evidence.png'});
  await evidence.locator('[data-map-return]').press('Enter');
  assert.ok(await inspector.locator('[data-map-practice]').evaluate(el=>el===document.activeElement));
  await act('job="science"');
  await act('hint');
  assert.ok(await inspector.evaluate(n=>n.scrollWidth<=n.clientWidth+1));
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  await inspector.screenshot({path:'reports/iss-investigation-small.png'});
  if(process.argv.includes('--gallery')){
    await act('investigate');
    await page.setViewportSize({width:760,height:800});
    const options=await select.locator('option').evaluateAll(rows=>rows.map(x=>x.value));
    const blocked=[];
    for(const key of options){
      await select.selectOption(key);
      await act('center');
      await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
      await cv.screenshot({path:'reports/iss-inspect-'+key+'.png',animations:'disabled'});
      const box=await cv.boundingBox();
      await cv.click({position:{x:box.width/2,y:box.height/2}});
      const selected=await select.inputValue();
      if(selected!==key)blocked.push([key,selected]);
      console.log('Centered',key,'picked',selected);
    }
    assert.equal(await explorer.textContent(),'13/13');
    assert.deepEqual(blocked,[]);
  }
  console.log('Retained native part picks, camera framing, field guide, clue feedback, reasoning and mobile checks passed.');
}

async function checkRotation(page,section) {
  const q=s=>page.locator(s),spin=q('#iss-spin-lab'),dock=q('[data-dock-canvas]');
  const click=selector=>q(selector).click();
  const key=(selector,key='Enter')=>q(selector).press(key);
  const mode=id=>click('[data-spin-mode-pick="'+id+'"]');
  const camera=id=>click('[data-spin-camera="'+id+'"]');
  const jump=id=>click('[data-spin-jump="'+id+'"]');
  const stat=id=>q('[data-spin-stat="'+id+'"] b').textContent();
  const pause=q('[data-dock-pause]');
  const time=q('[data-spin-seek]');
  const almost=(a,b,tol=.0001)=>assert.ok(Math.abs(a-b)<=tol,a+' differs from '+b);
  const state=()=>dock.evaluate(c=>{const {x,y,z,t,vx,vy,vz,propellant,paused}=c._dockState;return {x,y,z,t,vx,vy,vz,propellant,paused};});
  const seek=(value,input=time)=>input.evaluate((el,n)=>{
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(el,String(n));
    el.dispatchEvent(new Event('input',{bubbles:true}));
  },value);
  const duration=(id,n)=>seek(n,q('[data-spin-duration="'+id+'"]'));
  async function capture(id,selector='[data-spin-scene]'){
    await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
    await q(selector).screenshot({path:'reports/iss-spin-'+id+'.png',animations:'disabled'});
  }
  async function checkBounds(width,height){
    await page.setViewportSize({width,height});
    const out=await spin.evaluate(async lab=>{
      await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
      const violations=[];
      for(const el of [lab,...lab.querySelectorAll('button,input,select,.iss-spin-scene,.iss-spin-readings,.iss-spin-plot,.iss-spin-layout')]){
        if(!el.getClientRects().length)continue;
        const b=el.getBoundingClientRect();
        if(b.x<-.75||b.right>innerWidth+.75||el.scrollWidth>el.clientWidth+1)violations.push(el.outerHTML.slice(0,90));
      }
      if(document.documentElement.scrollWidth>innerWidth+1)violations.push('horizontal scrolling');
      return violations;
    });
    assert.deepEqual(out,[],width+'px '+JSON.stringify(out));
  }
  async function accessibility(){
    if(!(await page.evaluate(()=>!!window.axe)))await page.addScriptTag({path:require.resolve('../desktop/web-app/node_modules/axe-core/axe.min.js')});
    const violations=await spin.evaluate(async lab=>{
      const result=await window.axe.run(lab,{rules:{region:{enabled:false}},resultTypes:['violations']});
      return result.violations.map(v=>[v.id,v.nodes.map(n=>n.target.join(' ')).slice(0,5),v.nodes[0].failureSummary]);
    });
    assert.deepEqual(violations,[]);
  }
  await page.setViewportSize({width:1280,height:920});
  await page.waitForFunction(()=>document.querySelector('[data-dock-canvas]')?._dockState);
  await click('[data-dock-scenario="final"]');
  await pause.press('Enter');
  await page.waitForFunction(()=>document.querySelector('[data-dock-canvas]')._dockState.t>0);
  await key('[data-mission-pick="spin"]');
  await q('[data-iss-spin-gl=ready]').waitFor();
  assert.ok(await spin.evaluate(el=>document.activeElement===el));
  const parked=await state();
  assert.equal(parked.paused,true);
  assert.ok(parked.t>0);
  const track=q('[data-spin-track]');
  const seekTrack=async (part,touch=false)=>{
    await track.scrollIntoViewIfNeeded();
    const rect=await track.boundingBox(),x=rect.x+rect.width*part,y=rect.y+rect.height*.5;
    if(touch)await page.touchscreen.tap(x,y);
    else{
      await page.mouse.move(rect.x+9,y);
      await page.mouse.down();
      await page.mouse.move(x,y-rect.height*.58);
      await page.mouse.up();
    }
    almost(Number(await time.inputValue()),part*Number(await time.getAttribute('max')),touch? .12:.045);
    assert.equal(await q('[data-spin-play]').getAttribute('aria-pressed'),'false');
  };
  if(section==='basics'){
    await checkBounds(1280,920);
    await capture('deck','.iss-spin');
    assert.equal(await stat('angle'),'30.00°');
    await capture('outside');
    await accessibility();
    await key('[data-spin-scene]','r');
    assert.match(await q('[data-spin-speech]').innerText(),/Angle error 30\.00/);
    await key('[data-spin-scene]','p');
    await page.waitForFunction(()=>Number(document.querySelector('[data-spin-seek]').value)>.15);
    await key('[data-spin-scene]','p');
    await seekTrack(.45);
    await key('[data-spin-track]','Home');
    await key('[data-spin-track]','ArrowRight');
    almost(Number(await time.inputValue()),.05);
    await camera('forces');
    await seek(.25);
    assert.equal(await q('[data-spin-canvas]').getAttribute('data-spin-pair'),'2');
    await capture('force-pair');
    await jump('push');
    assert.equal(await q('[data-spin-canvas]').getAttribute('data-spin-pair'),'0');
    assert.equal(await stat('rate'),'-5.73°/s');
    await jump('coast');
    assert.equal(await q('[data-spin-jets]').getAttribute('data-spin-jets'),'3');
    await capture('force-reverse');
    await camera('pilot');await capture('pilot');
    await camera('tail');await capture('tail');
    await camera('outside');await click('[data-spin-dark]');await capture('night');
    await click('[data-spin-dark]');
    await click('[data-spin-save]');
    await click('[data-spin-check]');
    assert.match(await q('[data-spin-proof]').innerText(),/12\.81°/);
    await duration('coast',4.2);
    await q('[data-spin-result="held"]').waitFor();
    assert.match(await q('[data-spin-saved-reading]').innerText(),/Trial ended/);
    await jump('push');await q('[data-spin-notch]').waitFor();
    await duration('push',.45);await duration('brake',.45);await duration('coast',11.2);
    await click('[data-spin-check]');
    await q('[data-spin-optimal]').waitFor();
    assert.equal(await q('[data-spin-impulse]').getAttribute('data-spin-impulse'),'360');
    await click('[data-spin-answer="1"]');
    await q('[data-spin-feedback="correct"]').waitFor();
    await capture('economy','.iss-spin');
    await click('[data-spin-close]');
    assert.ok(await q('[data-mission-pick="spin"]').evaluate(el=>el===document.activeElement));
    await key('[data-mission-pick="spin"]');
    await q('[data-iss-spin-gl=ready]').waitFor();
    almost(Number(await q('[data-spin-duration=coast]').inputValue()),11.2);
    await click('[data-spin-restore]');
    almost(Number(await q('[data-spin-duration=coast]').inputValue()),2);
    await click('[data-spin-clear]');
    assert.equal(await q('[data-spin-saved-reading]').count(),0);
    console.log('Rotation views, keyboard, drag, pulse settings, impulse goal, comparison, accessibility and focus passed.');
  }
  if(section==='timing'){
    await click('[data-spin-live]');
    assert.ok(await q('[data-spin-play]').evaluate(b=>b===document.activeElement));
    await click('[data-spin-assist]');
    await click('[data-spin-step=forward]');
    almost(Number(await time.inputValue()),1.1);
    await key('[data-spin-scene]','ArrowRight');
    almost(Number(await time.inputValue()),1.2);
    await seek(5.235987755982988);
    assert.match(await q('[data-spin-if]').innerText(),/0\.00°/);
    await key('[data-spin-scene]','Space');
    await q('[data-spin-finish]').waitFor();
    await click('[data-spin-finish]');
    await q('[data-spin-result=held]').waitFor();
    assert.equal(await stat('speed'),'0.00°/s');
    await click('[data-spin-retry]');
    await seek(5.75);await click('[data-spin-fire]');await click('[data-spin-finish]');
    await q('[data-spin-result=adjust]').waitFor();
    assert.match(await q('[data-spin-result]').innerText(),/earlier/);
    await click('[data-spin-leave]');
    await mode('follow');
    await click('[data-spin-check]');
    await q('[data-spin-result=adjust]').waitFor();
    await click('[data-spin-live]');
    await seek(7.269);
    assert.match(await q('[data-spin-if]').innerText(),/0\.02°/);
    await capture('chase-mark','.iss-spin-layout');
    await click('[data-spin-fire]');await click('[data-spin-finish]');
    await q('[data-spin-result=held]').waitFor();
    assert.equal(await stat('rate'),'-1.43°/s');
    assert.equal(await stat('angle'),'0.02°');
    await capture('follow-held','.iss-spin-layout');
    await click('[data-spin-compare]');
    assert.match(await q('.iss-spin-saved').innerText(),/6\.269 s/);
    await click('[data-spin-restore]');
    almost(Number(await q('[data-spin-duration=coast]').inputValue()),6.25);
    await click('[data-spin-check]');
    await q('[data-spin-result=held]').waitFor();
    await click('[data-spin-clear]');
    await duration('coast',10);await duration('brake',0);
    await click('[data-spin-mark]');
    assert.equal(await stat('angle'),'0.00°');
    assert.equal(await stat('speed'),'4.30°/s');
    await q('.iss-spin-state').filter({hasText:'Passing fast'}).waitFor();
    await click('[data-spin-live]');
    await seek(11);await q('[data-spin-step=forward]:disabled').waitFor();
    await click('[data-spin-play]');
    await page.waitForFunction(()=>{const t=+document.querySelector('[data-spin-seek]').value;return t>1.1&&t<8;});
    await click('[data-spin-fire]');
    await page.waitForFunction(()=>document.querySelector('[data-spin-play]').getAttribute('aria-pressed')==='false');
    const end=await time.getAttribute('max');
    almost(Number(await time.inputValue()),Number(end));
    await click('[data-spin-retry]');
    await checkBounds(390,844);
    await seek(7.3);
    await q('[data-spin-fire]').tap();
    await q('[data-spin-finish]').tap();
    await q('[data-spin-result=held]').waitFor();
    await checkBounds(320,750);
    await capture('held-320','.iss-spin-layout');
    await accessibility();
    console.log('Catch the mark passed at rest, in live motion, on the keyboard and by touch. Forecast, time bounds and replay passed.');
  }
  if(section==='turns'){
    await mode('order');
    await camera('forces');await seek(8.45);await capture('pitch-pair');
    await camera('outside');
    await click('[data-spin-check]');
    assert.equal(await stat('angle'),'29.74°');
    await click('[data-spin-reverse]');
    await click('[data-spin-check]');
    assert.equal(await stat('angle'),'0.00°');
    assert.match(await q('[data-spin-saved-reading]').innerText(),/29\.74/);
    await capture('sequence','.iss-spin');
    await click('[data-spin-tilt="2"]');
    assert.equal(await q('[data-spin-saved-reading]').count(),0);
    await mode('free');
    await jump('release');await capture('inertia');
    const readVector=()=>q('.iss-spin-facts b').allTextContents();
    const before=await readVector();
    await jump('end');
    const after=await readVector();
    assert.deepEqual(before.slice(-3,-1),after.slice(-3,-1));
    assert.notEqual(before.at(-1),after.at(-1));
    await click('[data-spin-frames]');
    assert.equal(await time.inputValue(),'5');
    assert.equal(await stat('magnitude'),'2034.77');
    assert.equal(await stat('bodyH'),'0.00°');
    await q('[data-spin-scene=labH] [data-iss-spin-gl=ready]').waitFor();
    const labKeys=await q('.iss-spin-legend').innerText();
    await jump('end');
    assert.equal(await q('.iss-spin-legend').innerText(),labKeys);
    await capture('lab-frame','.iss-spin-view');
    const scale=await q('.iss-spin-scale').innerText();
    await camera('bodyH');
    assert.equal(await stat('magnitude'),'2034.77');
    assert.equal(await stat('labH'),'0.00°');
    assert.equal(await stat('bodyH'),'57.58°');
    assert.equal(await track.getAttribute('data-spin-track'),'bodyH');
    assert.equal(await q('.iss-spin-scale').innerText(),scale);
    assert.notEqual(await q('.iss-spin-legend').innerText(),labKeys);
    await capture('body-frame','.iss-spin');
    await capture('body-vector');
    await key('[data-spin-scene]','ArrowLeft');
    await key('[data-spin-scene]','Home');
    await key('[data-spin-scene]','r');
    assert.match(await q('[data-spin-speech]').innerText(),/Lab 0\.00 degrees\. Body 57\.58 degrees/);
    await click('[data-spin-metric=labH]');
    assert.equal(await time.inputValue(),'20');
    assert.equal(await q('[data-spin-scene]').getAttribute('data-spin-scene'),'labH');
    await checkBounds(1060,850);
    await checkBounds(830,820);
    await checkBounds(390,844);
    await q('[data-spin-camera=bodyH]').tap();
    await checkBounds(320,750);
    await capture('body-frame-320','.iss-spin-view');
    await accessibility();
    await seekTrack(.7,true);
    await checkBounds(1280,920);
    await camera('outside');
    assert.equal(await track.getAttribute('data-spin-track'),'components');
    await q('[data-spin-axis=first]').selectOption('2');
    await q('[data-spin-axis=second]').selectOption('-3');
    await seek(3.4);
    await capture('free-axis','.iss-spin');
    await checkBounds(1060,850);
    await checkBounds(830,820);
    await checkBounds(390,844);
    await seekTrack(.7,true);
    await checkBounds(320,750);
    await capture('free-320','.iss-spin');
    await mode('stop');
    await duration('coast',4.2);
    await capture('controls-320','.iss-spin');
    await mode('free');
    await click('[data-spin-frames]');
    await camera('bodyH');await jump('end');
    await q('[data-spin-canvas]').evaluate(c=>c.dispatchEvent(new Event('webglcontextlost')));
    await q('.iss-spin-projection').waitFor();
    assert.equal(await q('.iss-spin-projection > g').count(),2);
    assert.equal(await q('.iss-spin-projection path[stroke="#ffabe7"]').count(),2);
    await capture('momentum-fallback-320','.iss-spin-view');
    await q('[data-spin-axis=second]').selectOption('-2');
    assert.equal(await stat('magnitude'),'0.00');
    assert.equal(await stat('bodyH'),'—');
    assert.equal(await q('.iss-spin-projection path[stroke="#ffabe7"]').count(),0);
    await mode('stop');
    await q('.iss-spin-dial.is-large').waitFor();
    await click('[data-spin-live]');await seek(5.2);await q('[data-spin-fire]').tap();await q('[data-spin-finish]').tap();
    await q('[data-spin-result=held]').waitFor();
    await capture('fallback-320');
    await checkBounds(320,750);
    console.log('Axis order and mixed-axis momentum, new control values, elapsed-time touch inspection, phone sizes and lost-WebGL fallback passed.');
  }
  await click('[data-spin-close]');
  assert.deepEqual(await state(),parked);
  await click('[data-mission-pick="spin"]');
  await click('[data-dock-scenario="slip"]');
  await q('[data-iss-flight-gl=ready]').waitFor();
  assert.equal(await spin.count(),0);
}


async function checkEntry(page,tab,mode) {
  const map=tab==='map', view=map?'#wrap canvas':'[data-dock-canvas]';
  if(map)await page.waitForFunction(()=>document.querySelector('#wrap canvas')?._issLightingState);
  else await page.locator('[data-dock-scenario="final"]').waitFor();
  for(const [width,height] of [[1280,800],[1060,850],[390,844],[320,750]]){
    await page.setViewportSize({width,height});
    await page.evaluate(()=>{window.scrollTo(0,0);return new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r())));});
    const data=await page.evaluate(view=>{
      const out={width:innerWidth,scroll:document.documentElement.scrollWidth,height:document.documentElement.scrollHeight};
      for(const q of ['.iss-hero','.iss-tablist','#iss-panel',view,'[data-dock-scenario="slip"]']){
        const r=document.querySelector(q)?.getBoundingClientRect();
        if(r)out[q]=[Math.round(r.top),Math.round(r.width),Math.round(r.height)];
      }
      return out;
    },view);
    console.log(tab,JSON.stringify(data));
    await page.screenshot({path:`reports/iss-${mode}-entry-${tab}-${width}.png`,animations:'disabled'});
    if(mode!=='before'){
      assert.ok(data.scroll<=width+1,'Page has horizontal overflow at '+width);
      assert.ok(data[view][0]>=0 && data[view][0]+data[view][2]<=height+1,
        (map?'Station map':'Docking chart')+' should fit on the first screen at '+width);
      if(!map){
        assert.ok(data['[data-dock-scenario="slip"]'][0]<height*.6,'3D launch is hard to reach');
        const help=page.locator('.iss-dock-help summary'), instructions=page.locator('#iss-dock-instructions');
        assert.ok(!await instructions.isVisible());
        await help.click();
        assert.ok(await instructions.isVisible());
        await help.press('Enter');
        assert.ok(!await instructions.isVisible());
        for(const camera of ['wide','forecast','approach']){
          const control=page.locator('[data-dock-camera="'+camera+'"]');
          await control.click();
          assert.equal(await control.getAttribute('aria-pressed'),'true');
          assert.equal(await page.locator('[data-dock-camera][aria-pressed=true]').count(),1);
          assert.match(await page.locator('[data-dock-view-label]').innerText(),/\d+(?:\.\d+)? m\b/);
        }
      }
      assert.equal(await page.locator('[role=tab]').count(),9);
      assert.equal(await page.locator('[role=tab][aria-selected=true]').count(),1);
      assert.equal(await page.locator('[role=tab][tabindex="0"]').count(),1);
    }
  }
}

async function run() {
  const live=process.argv.includes('--flight-live'),double=process.argv.includes('--flight-two');
  const rotation=process.argv.includes('--rotation')?'basics':process.argv.includes('--rotation-live')?'timing':
    process.argv.includes('--rotation-turns')?'turns':'';
  const offset=process.argv.includes('--offset');
  const flight=!!rotation||live||double||offset||process.argv.includes('--flight');
  const eva=process.argv.includes('--eva');
  if(eva||process.argv.includes('--geometry-only'))checkEvaPhysics();
  if(process.argv.includes('--passes')||process.argv.includes('--geometry-only'))checkPassGeometry();
  if(process.argv.includes('--geometry-only'))return;
  if(process.argv.includes('--globe')||process.argv.includes('--alignment-only'))checkTransferAlignment();
  if(process.argv.includes('--alignment-only'))return;
  const mode = process.argv[2] === 'before' ? 'before' : 'after';
  const { server, base } = await createPreview();
  let browser;
  try {
    browser = await chromium.launch({headless:true,args:['--enable-webgl','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
    const travel=process.argv.includes('--travel');
    const page = await browser.newPage({reducedMotion:travel?'no-preference':'reduce',hasTouch:live||offset||!!rotation});
    const checkDelivered=process.argv.includes('--shipped')?await useDeliveredStation(page,base):null;
    page.setDefaultTimeout(90000);
    const errors = [];
    page.on('pageerror',e=>{errors.push(e.message);console.error(e.message);});
    page.on('console',m=>{if(/shader error|invalid_operation|initialization failed/i.test(m.text())){errors.push(m.text());console.error(m.text());}});
    const cupola = process.argv.includes('--cupola');
    const destiny = process.argv.includes('--destiny');
    const torque = process.argv.includes('--torque');
    const globe = process.argv.includes('--globe');
    const passes=process.argv.includes('--passes');
    const entry=process.argv.includes('--entry');
    const glass=process.argv.includes('--glass'),parts=glass||travel||process.argv.includes('--parts');
    for (const tab of parts ? ['map'] : entry ? ['map','missions'] : eva || flight ? ['missions'] : globe || passes ? ['orbit'] : cupola || destiny || torque ? ['interior'] : ['map','interior']) {
      await page.setViewportSize({width:1060,height:850});
      await page.goto(base+'/?tab='+tab+(cupola?'&room=cupola':destiny?'&room=destiny':torque?'&room=tranquility':''));
      if(travel){
        await page.setViewportSize({width:760,height:805});
        const cv=page.locator('.iss-station-stage canvas');
        await page.waitForFunction(()=>!!document.querySelector('.iss-station-stage canvas')?._issCameraState);
        const bounds=await cv.boundingBox();
        assert.ok(bounds.width>300);
        let transitions=0;
        for(const key of ['destiny','tranquility','quest','cupola','leonardo']){
          const path=await cv.evaluate(async (c,id)=>{
            c._issFocusModule(id);
            const states=[c._issCameraState()];
            while(states.at(-1).tweening && states.length<300){
              await new Promise(r=>requestAnimationFrame(r));
              states.push(c._issCameraState());
            }
            return states;
          },key);
          const last=path.at(-1);
          assert.equal(last.focusId,key);
          assert.equal(last.tweening,false);
          assert.ok(path.every(p=>p.position.every(Number.isFinite)&&p.position[1]>=-3.800001&&p.distance>=.35));
          assert.ok(Math.hypot(...last.projectedTarget.slice(0,2))<1e-5);
          if(path.length>1)transitions++;
          console.log(key,path.length>1?'arc, '+path.length+' frames':'direct view');
        }
        assert.ok(transitions>0);
        continue;
      }
      if(glass){
        const cv=page.locator('.iss-station-stage canvas');
        await page.waitForFunction(()=>!!document.querySelector('.iss-station-stage canvas')?._issCameraState);
        const panes={};
        const frame=async key=>{
          await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
          const png=await cv.screenshot({path:'reports/iss-glass-'+key+'.png',animations:'disabled'});
          // Sample the circular pane below the yellow callout, excluding the
          // rim and frame. A missing shader can silently fall back to flat blue.
          if(['noon','midnight','contrast'].includes(key)){
            panes[key]=await page.evaluate(async src=>{
              const image=new Image();
              image.src=src;
              await image.decode();
              const g=document.createElement('canvas').getContext('2d');
              g.drawImage(image,Math.floor(image.width/2)-22,Math.floor(image.height/2)+5,44,28,0,0,44,28);
              const pixels=g.getImageData(0,0,44,28).data;
              return [0,1,2].map(k=>{
                let total=0;
                for(let i=k;i<pixels.length;i+=4) total+=pixels[i];
                return Math.round(total/(pixels.length/4));
              });
            },'data:image/png;base64,'+png.toString('base64'));
          }
          console.log('Framed',key,panes[key]||'');
        };
        const select=page.locator('[data-map-part]');
        for(const key of ['truss','cupola']){
          await select.selectOption(key);
          await page.locator('[data-map-center]').press('Enter');
          await frame(key);
          const box=await cv.boundingBox();
          await cv.click({position:{x:box.width/2,y:box.height/2}});
          assert.equal(await select.inputValue(),key);
        }
        await page.locator('[data-iss-camera-fit="cupola"]').press('Enter');
        for(const phase of ['noon','midnight']){
          await page.locator('[data-iss-lighting-preset="'+phase+'"]').press('Enter');
          await frame(phase);
          const state=await cv.evaluate(c=>[c._issCameraState().focusId,c._issLightingState().sunIntensity>0]);
          assert.deepEqual(state,['cupola',phase==='noon']);
        }
        await page.locator('[data-iss-lighting-preset="noon"]').press('Enter');
        await page.emulateMedia({contrast:'more'});
        await frame('contrast');
        for(const key of ['contrast','midnight']){
          const diff=panes.noon.reduce((n,x,i)=>n+Math.abs(x-panes[key][i]),0);
          assert.ok(diff>20,'The noon reflection should differ from '+key+' on the same glass');
        }
        await page.emulateMedia({contrast:'no-preference'});
        await page.locator('[data-map-center]').press('Enter');
        await page.locator('[data-iss-cutaway]').press('Enter');
        await frame('cutaway');
        assert.equal(await cv.evaluate(c=>c._issCutaway),true);
        continue;
      }
      if(parts){await inspectParts(page);continue;}
      if(entry){await checkEntry(page,tab,mode);continue;}
      if(eva){await walkMission(page);continue;}
      if(flight){
        if(rotation){await checkRotation(page,rotation);continue;}
        if(offset){await checkOvershoot(page);continue;}
        await page.locator('[data-dock-scenario="final"]').click();
        const dock=page.locator('[data-iss-dock-panel]');
        if(mode==='before'){
          await dock.evaluate(p=>p.scrollIntoView({block:'start'}));
          await page.screenshot({path:'reports/iss-before-flight.png'});
        }else if(live)await liveFlight(page);
        else if(double)await twoBurnMission(page);
        else await flyMission(page);
        continue;
      }
      if(passes){
        const launch=page.locator('[data-iss-open-passes]');
        await launch.click();
        const lab=page.locator('[data-iss-pass-lab]');
        await lab.locator('[data-iss-pass-scene="ready"]').waitFor();
        const read=async()=>Number(await lab.locator('[data-iss-elevation]').getAttribute('data-iss-elevation'));
        const peak=async i=>{await lab.locator('[data-iss-peak="'+i+'"]').press('Enter');return read();};
        assert.ok(await peak(0)<0);
        const second=await peak(1);
        assert.ok(second>0 && second<10);
        await lab.locator('[data-iss-minimum]').selectOption('0');
        assert.equal(await lab.locator('[data-iss-elevation]').getAttribute('data-iss-clear'),'true');
        await lab.locator('[data-iss-minimum]').selectOption('10');
        assert.ok(await peak(2)>60);
        await lab.locator('[data-iss-pass-zoom]').click();
        for(const i of [0,2]){
          await lab.locator('[data-iss-pass-event="'+i+'"]').click();
          assert.ok(Math.abs(await read()-10)<1e-6);
        }
        await lab.locator('[data-iss-pass-event="1"]').click();
        assert.ok(await read()>60);
        await lab.screenshot({path:'reports/iss-passes.png'});
        const sky=lab.locator('[data-iss-sky-compass]');
        await lab.locator('[data-iss-pass-sky]').click();
        await sky.locator('[data-iss-sky-marker]').waitFor();
        const bearing=async()=>Number(await sky.locator('[data-iss-bearing]').getAttribute('data-iss-bearing'));
        assert.ok(Math.abs(await read()-62.401)<.01);
        await lab.screenshot({path:'reports/iss-sky.png'});
        const sweep=async()=>Number(await sky.locator('[data-iss-sweep]').getAttribute('data-iss-sweep'));
        const peakSweep=await sweep();
        await sky.locator('[data-iss-sky-forward]').press('Enter');
        assert.ok(await read()<62);
        await sky.locator('[data-iss-sky-back]').press('Enter');
        assert.ok(Math.abs(await read()-62.401)<.01);
        await lab.locator('[data-iss-pass-event="0"]').click();
        assert.ok(peakSweep>await sweep());
        const firstAz=await bearing();
        await lab.locator('[data-iss-pass-event="2"]').click();
        assert.ok(Math.abs(await bearing()-firstAz)>60);
        const dot=sky.locator('svg circle[r="2.6"]').nth(5);
        await dot.click({force:true});
        assert.ok(await read()>10);
        await lab.locator('[data-iss-pass-globe]').click();
        await lab.locator('[data-iss-freeze-earth]').click();
        const first=await peak(0);
        assert.ok(Math.abs(await peak(2)-first)<1e-7);
        await lab.locator('[data-iss-freeze-earth]').click();
        await page.setViewportSize({width:390,height:844});
        await lab.locator('[data-iss-observer]').selectOption('0');
        assert.ok(await peak(0)>50);
        await lab.locator('[data-iss-follow-pass]').click();
        await lab.screenshot({path:'reports/iss-passes-mobile.png'});
        await lab.locator('[data-iss-pass-sky]').click();
        await sky.screenshot({path:'reports/iss-sky-mobile.png'});
        await sky.locator('svg circle[r="2.6"]').nth(1).click({force:true});
        assert.ok(await read()<50);
        assert.ok(await lab.evaluate(el=>el.scrollWidth<=el.clientWidth+1 && el.getBoundingClientRect().right<=innerWidth+1));
        await lab.locator('[data-iss-playback-toggle="passes"]').click();
        await page.waitForFunction(()=>Number(document.querySelector('[data-iss-pass-time]').value)>40);
        await lab.locator('[data-iss-pass-time]').press('Home');
        await lab.locator('[data-iss-playback-toggle="passes"][aria-pressed="false"]').waitFor({timeout:10000});
        assert.equal(await lab.locator('[data-iss-pass-time]').inputValue(),'0');
        await lab.locator('[data-iss-pass-globe]').click();
        await lab.locator('canvas').dispatchEvent('webglcontextlost');
        await lab.getByText(/3-D unavailable/).waitFor();
        await sky.waitFor();
        assert.ok(await peak(0)>50);
        await launch.click();
        assert.equal(await lab.count(),0);
        continue;
      }
      if(globe){
        const toggle=page.locator('[data-iss-globe-toggle]');
        await toggle.click();
        const panel=page.locator('[data-iss-transfer-globe]');
        await panel.locator('[data-iss-globe="ready"]').waitFor();
        const phase=panel.locator('[data-iss-phase-gap]');
        const read=async()=>Number(await phase.getAttribute('data-iss-phase-gap'));
        const step=async n=>panel.locator('[data-iss-globe-step="'+n+'"]').click();
        async function preview(target,mobile){
          await panel.locator('[data-iss-try-skip]').click();
          const alt=async()=>Number(await panel.locator('[data-iss-skip-alt]').getAttribute('data-iss-skip-alt'));
          assert.ok(Math.abs(await alt()-target)<1e-8);
          if(!mobile){
            await panel.locator('[data-iss-playback-toggle="second-burn"]').click();
            await page.waitForFunction(()=>Number(document.querySelector('[data-iss-skip-alt]').dataset.issSkipAlt)<799.99);
          }
          await panel.locator('[data-iss-return-step="1"]').click();
          assert.ok(Math.abs(await alt()-target)>10);
          assert.equal(await panel.locator('[data-iss-playback-toggle="second-burn"]').getAttribute('aria-pressed'),'false');
          await panel.locator('[data-iss-return-step="2"]').click();
          assert.ok(Math.abs(await alt()-420)<1e-8);
          assert.ok(await panel.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
          await panel.screenshot({path:'reports/iss-return'+(mobile?'-mobile':'')+'.png'});
          const burn=panel.locator('[data-iss-burn-percent]');
          const result=()=>panel.locator('[data-iss-burn-result]').getAttribute('data-iss-burn-result');
          assert.equal(await result(),'outside');
          await burn.press('End');
          assert.equal(await result(),'inside');
          assert.ok(Math.abs(await alt()-target)<1e-7);
          for(let i=0;i<8 && await result()==='inside';i++)await burn.press('ArrowLeft');
          assert.equal(await result(),'minimum');
          console.log('Minimum',target,await burn.inputValue(),await alt());
          assert.ok(Math.abs(await alt()-target)<=Math.abs(target-420)/4);
          await panel.screenshot({path:'reports/iss-partial'+(mobile?'-mobile':'')+'.png'});
          await burn.press('ArrowLeft');
          assert.equal(await result(),'outside');
          assert.ok(Math.abs(await alt()-target)>Math.abs(target-420)/4);
          assert.ok(await panel.evaluate(el=>el.scrollWidth<=el.clientWidth+1));
          await panel.locator('[data-iss-return-close]').click();
        }
        assert.equal(await read(),0);
        await step(2);
        assert.ok(await read()>0);
        await step(3);
        assert.ok(Math.abs(await read())<1e-8);
        assert.ok((await phase.innerText()).includes('Same angle'));
        await panel.locator('input').first().press('Home');
        await step(4);
        await panel.screenshot({path:'reports/iss-after-globe.png'});
        const arrival=await phase.innerText();
        console.log('Raising',arrival);
        assert.ok(await read()<0);
        const speed=page.locator('[data-iss-transfer-reading="speed"]');
        const before=await speed.innerText();
        await step(5);
        assert.equal(await phase.innerText(),arrival);
        assert.notEqual(await speed.innerText(),before);
        await preview(800,false);
        assert.equal(await phase.innerText(),arrival);
        await page.setViewportSize({width:390,height:844});
        await page.getByRole('button',{name:'Lower 100 km',exact:true}).click();
        await step(2);
        assert.ok(await read()<0);
        await step(4);
        console.log('Lowering',await phase.innerText());
        assert.ok(await read()>0);
        await step(3);
        assert.ok(Math.abs(await read())<1e-8);
        await panel.locator('input').last().press('End');
        assert.ok(await read()>0);
        await panel.locator('input').first().press('End');
        await panel.screenshot({path:'reports/iss-after-globe-mobile.png'});
        await preview(320,true);
        assert.ok(await panel.evaluate(el=>el.scrollWidth<=el.clientWidth+1 && el.getBoundingClientRect().right<=innerWidth+1));
        await toggle.click();
        await page.locator('.iss-transfer-visual svg').first().waitFor();
        assert.equal(await page.locator('[data-iss-transfer-stage]').getAttribute('data-iss-transfer-stage'),'1');
        continue;
      }
      const cv=page.locator('#wrap canvas').first();
      await page.waitForFunction(tab=>{const c=document.querySelector('#wrap canvas');return c && (tab==='map'?!!c._issLightingState:['ready','unavailable'].includes(c.getAttribute('data-iss-webgl')));},tab);
      if(tab==='interior')assert.equal(await cv.getAttribute('data-iss-webgl'),'ready');
      async function shot(name) {
        await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
        await cv.screenshot({path:'reports/iss-'+mode+'-'+name+'.png'});
        console.log(name);
      }
      if(torque){
        const lab=page.locator('[data-iss-torque-lab]');
        const turn=lab.locator('[data-iss-turn]');
        const read=()=>cv.evaluate(c=>{
          const s=c._issInteriorState;
          return [s.angularVelocity,s.worksiteReactions,s.railHeld,s.worksiteComplete,s.worksiteDistance,s.worksiteAlignment];
        });
        for(const [pose,rate,count] of [['Tucked',.14,1],['Extended',.07,2]]){
          await lab.locator('[data-iss-posture="'+pose+'"]').press('Enter');
          await page.waitForFunction(()=>!document.querySelector('[data-iss-turn]').disabled);
          if(count===1)await shot('filter');
          await turn.press('Enter');
          const data=await read();
          console.log(pose,data);
          assert.deepEqual(data.slice(0,4),[rate,count,false,false]);
          assert.ok(data[4]<.72 && data[5]>.99);
        }
        await lab.locator('[data-iss-brace]').click();
        assert.deepEqual((await read()).slice(0,4),[0,2,true,false]);
        await page.setViewportSize({width:390,height:844});
        await turn.dispatchEvent('pointerdown');
        await page.waitForFunction(()=>document.querySelector('#wrap canvas')._issInteriorState.worksiteComplete);
        await turn.dispatchEvent('pointerup');
        assert.deepEqual((await read()).slice(0,4),[0,2,true,true]);
        await shot('filter-serviced');
        assert.ok(await page.evaluate(()=>document.querySelector('.iss-interior-orientation').getBoundingClientRect().right <
          document.querySelector('.iss-interior-braking').getBoundingClientRect().left));
        await lab.screenshot({path:'reports/iss-after-torque-meter.png'});
        assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
        continue;
      }
      if(destiny){
        await shot('destiny-entry');
        if(mode==='before'){
          await cv.evaluate(c=>{
            const s=c._issInteriorState;
            const dir=s.capillaryPoint.clone().sub(s.position).normalize();
            s.yaw=Math.atan2(-dir.x,-dir.z);
            s.pitch=Math.asin(dir.y);
          });
          await shot('destiny');
          continue;
        }
        const lab=page.locator('[data-iss-wick-lab]');
        const timer=lab.locator('[data-iss-valve-time]');
        const start=lab.locator('[data-iss-valve-run]');
        assert.equal(await start.isDisabled(),true);
        await lab.locator('[data-iss-face-glovebox]').press('Enter');
        await lab.locator('[data-iss-secure-sample]').click();
        await shot('destiny');
        const trial=async (time,outcome,dose)=>{
          await timer.selectOption(time);
          await start.click();
          await page.waitForFunction(outcome=>document.querySelector('#wrap canvas')._issInteriorState.capillaryOutcome===outcome,outcome);
          const data=await cv.evaluate(c=>{
            const s=c._issInteriorState;
            return [s.capillaryDuration,s.capillaryDose,s.capillaryWetFraction,s.capillaryActive,s.capillaryPressLatched];
          });
          assert.ok(Math.abs(data[0]-dose/1.3)<1e-8 && Math.abs(data[1]-dose)<1e-8,JSON.stringify(data));
          assert.deepEqual(data.slice(3),[false,false]);
          if(outcome==='underfill') assert.ok(Math.abs(data[2]-Math.sqrt(+time/2.3))<1e-8);
          await lab.getByText(new RegExp(dose.toFixed(2)+' mL delivered')).waitFor();
          await shot('destiny-'+outcome);
        };
        await trial('1.5','underfill',1.95);
        await trial('2.7','overflow',3.3);
        await page.setViewportSize({width:390,height:844});
        await trial('2.3','complete',2.99);
        await lab.screenshot({path:'reports/iss-after-destiny-meter.png'});
        assert.equal(await page.evaluate(()=>window.__toolData.spaceStation.researchStep),2);
        assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
        continue;
      }
      if(cupola){
        await shot('cupola-day');
        for(const target of ['aurora','night']){
          if(mode==='after') await page.locator('[data-iss-lens-target]').selectOption(target);
          else await page.evaluate(target=>window.__setToolData(prev=>({...prev,spaceStation:{...prev.spaceStation,cupolaTarget:target}})),target);
          await page.waitForFunction(target=>document.querySelector('#wrap canvas')._issInteriorState.observationTarget===target,target);
          await shot('cupola-'+target);
        }
        await page.setViewportSize({width:390,height:844});
        await shot('cupola-mobile');
        if(mode==='after'){
          const pose = ()=>cv.evaluate(c=>{
            const s=c._issInteriorState;
            return [s.position.toArray(),s.velocity.toArray(),s.roll,s.railHeld,s.observationCaptured,s.observationAttempts];
          });
          const before=await pose();
          await page.locator('[data-iss-lens-aim]').press('Enter');
          await page.locator('[data-iss-lens-zoom]').selectOption('2.5');
          await shot('cupola-lens');
          assert.deepEqual(await pose(),before);
          assert.ok(await cv.evaluate(c=>c._issInteriorState.observationAlignment>.999));
          assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
        }
        await page.evaluate(()=>window.__setToolData(prev=>({...prev,spaceStation:{...prev.spaceStation,cupolaCaptured:true,cupolaShutters:true}})));
        await shot('cupola-closed');
        if(mode==='after') assert.equal(await page.locator('[data-iss-lens]').count(),0);
        continue;
      }
      await shot(tab);
      if(tab==='map'){
        await cv.evaluate(c=>c._issSetLighting({phase:180,beta:20}));
        await shot('eclipse');
        const night=await cv.evaluate(c=>c._issLightingState());
        assert.equal(night.sunIntensity,0);
        assert.equal(night.generation,0);
        await cv.evaluate(c=>c._issSetLighting({phase:35,beta:20}));
        if(mode==='after'){
          for(const id of ['progress','cygnus']){
            await cv.evaluate((c,id)=>c._issFitCamera(id,true),id);
            await shot(id);
          }
          await cv.evaluate(c=>c._issSetView('overview',true));
        }
      }
      if(mode==='after'){
        await page.setViewportSize({width:390,height:844});
        await shot(tab+'-mobile');
        assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
      }
    }
    if(checkDelivered)await checkDelivered();
    assert.deepEqual(errors,[]);
  } finally {if(browser)await browser.close();server.close();}
}
run().catch(e=>{console.error(e);process.exitCode=1;});
