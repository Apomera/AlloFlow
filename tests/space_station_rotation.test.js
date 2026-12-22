import { describe, it, expect } from 'vitest';
import { sliceBetween } from './helpers/anchored_slice.js';
import { readFileSync } from 'node:fs';

// Run the same pure functions as the flight deck, including the non-WebGL path.
const source = readFileSync('stem_lab/stem_tool_spacestation.js', 'utf8');
const physics = sliceBetween(source, '  function issSpinProduct(', '  function issExteriorScene(');
const trackSource = sliceBetween(source, '  function issSpinTrack(', '  function issSpinPlot(');
const { run, jets, advance, torque, rotate, product, turn, crossings, live, track, camera, span, minimum, direction } =
  new Function(physics + trackSource + `
    return { run: issSpinRun, jets: issSpinJets, advance: issSpinAdvance, torque: issSpinTorque,
      rotate: issSpinRotate, product: issSpinProduct, turn: issSpinTurn,
      crossings: issSpinCrossings, live: issSpinCatch, track: issSpinTrack,
      camera: issSpinForceAxis, span: issSpinWindow, minimum: issSpinMinimum, direction: issSpinDirection };`)();

const degree = 180 / Math.PI;
const distance = (a,b) => Math.hypot(...a.map((x,i) => x - b[i]));
const cross = (a,b) => [a[1]*b[2] - a[2]*b[1], a[2]*b[0] - a[0]*b[2], a[0]*b[1] - a[1]*b[0]];
const dot = (a,b) => a.reduce((sum,x,i) => sum + x*b[i], 0);
const triple = (n, v) => [1,2,3].map(i => Math.abs(n) === i ? Math.sign(n)*v : 0);
const zero = [0,0,0];

describe('Rotation lab body dynamics', () => {
  it.each([1,-1,2,-2,3,-3])('derives a pure couple from nozzle positions and forces for control %i', control => {
    const [a,b] = jets(control);
    expect(Math.hypot(...a.force)).toBe(200);
    expect(distance(a.force, b.force.map(f => -f))).toBe(0);
    for (const jet of [a,b]) {
      const forceMoment = cross(jet.arm, jet.force);
      expect(distance(forceMoment, triple(control, 360))).toBeLessThan(1e-12);
      expect(Math.hypot(...forceMoment) / Math.hypot(...jet.force)).toBeCloseTo(1.8, 12);
    }
    expect(distance(torque(control), triple(control, 720))).toBeLessThan(1e-12);
    const rate = Math.abs(control) === 3 ? .1 : .05;
    const trial = run({mode:'free', first:control, second:-control, push:1, coast:2, brake:1});
    const cutoff = trial.sample(1);
    expect(distance(cutoff.w,triple(control,rate))).toBeLessThan(1e-12);
    expect(cutoff.energy).toBeCloseTo(.5 * 720 * rate, 11);
    expect(trial.end.angle).toBeCloseTo(3 * rate * degree, 10);
    expect(trial.end.speed).toBeCloseTo(0, 12);
    expect(trial.impulse).toBe(800);
  });

  it('uses body-to-lab, right-handed signs in the tail and pilot views', () => {
    const x=[1,0,0],y=[0,1,0],z=[0,0,1],nose=[0,0,-1],q=Math.PI / 2;
    expect(distance(rotate(turn(z,-q),y),x)).toBeLessThan(1e-13);
    expect(distance(rotate(turn(x,q),nose),y)).toBeLessThan(1e-13);
    expect(distance(rotate(turn(y,q),nose),[-1,0,0])).toBeLessThan(1e-13);
    expect(distance(rotate(product(turn(x,q),turn(z,-q)),y),x)).toBeLessThan(1e-13);
    expect(distance(rotate(product(turn(z,-q),turn(x,q)),y),z)).toBeLessThan(1e-13);
  });

  it('has a continuous unit quaternion through each pulse transition and reverses a resting spin exactly', () => {
    for (const mode of ['stop','follow','order','free']) {
      const lab=run({mode});
      for(const {time} of lab.events){
        const a=lab.sample(time-1e-8),b=lab.sample(time),c=lab.sample(time+1e-8);
        expect(distance(a.q,c.q)).toBeLessThan(3e-9);
        expect(distance(a.w,c.w)).toBeLessThan(3e-9);
        expect(Math.hypot(...b.q)).toBeCloseTo(1,12);
        expect(distance(rotate(b.q,[0,0,-1]),b.nose)).toBeLessThan(1e-12);
        expect(dot(b.top,b.nose)).toBeCloseTo(0,11);
        expect(b.impulse).toBeLessThanOrEqual(lab.impulse+1e-8);
      }
    }
    const trial=run({brake:2,coast:0});
    expect(trial.sample(2).speed).toBeCloseTo(0,12);
    expect(trial.sample(2.25).rate).toBeGreaterThan(0);
    expect(trial.sample(1).control).toBe(3);
    expect(trial.sample(3).control).toBe(0);
  });

  it('turns one momentum vector into a lab reading and a body reading without moving the clock', () => {
    const r=run({mode:'free'});
    const lab=track(r,null,'labH'),body=track(r,null,'bodyH');
    expect(body.paths).toHaveLength(3);
    expect(lab.max).toEqual(body.max);
    expect(lab.min).toEqual(body.min);
    expect(lab.y(0)).toBe(50);
    expect(direction(r,r.sample(r.release-.001),true)).toBeNull();
    expect(direction(r,r.atRelease,false)).toBeCloseTo(0,11);
    for(let j=0;j<=60;j++){
      const s=r.sample(r.release+j/4);
      expect(distance(rotate(s.q,body.read(s)),lab.read(s))).toBeLessThan(1e-9);
      expect(distance(lab.read(s),lab.read(r.atRelease))).toBeLessThan(1e-9);
      expect(direction(r,s,false)).toBeCloseTo(0,10);
      // The Z component stays constant while the transverse pair rotates
      // at (1 - Iz/Ix) * wz in the body during this symmetric-top coast.
      const [x,y,z]=body.read(r.atRelease);
      const sweep=.5*r.atRelease.w[2]*j/4;
      const cosine=((x*x+y*y)*Math.cos(sweep)+z*z)/(x*x+y*y+z*z);
      expect(direction(r,s,true)).toBeCloseTo(Math.acos(cosine)*degree,9);
    }
    expect(direction(r,r.end,true)).toBeCloseTo(57.57852333,7);
    expect(Math.hypot(...lab.read(r.end))).toBeCloseTo(2034.772,3);
  });

  it('distinguishes a stationary direction from a zero vector and compares on a shared scale', () => {
    const rest=run({mode:'free',first:3,second:-3});
    const fixed=run({mode:'free',first:-2,second:-2,push:1.25,brake:0});
    const other=run({mode:'free',first:1,second:3,push:.45});
    for(const frame of [false,true]){
      expect(direction(rest,rest.end,frame)).toBeNull();
      expect(direction(fixed,fixed.end,frame)).toBeCloseTo(0,11);
    }
    const a=track(fixed,other,'labH'),b=track(fixed,other,'bodyH');
    expect(a.max).toEqual(b.max);
    expect(a.min).toEqual(-b.max);
    for(const metric of ['labH','bodyH']){
      const zeroRun=run({mode:'free',push:0,brake:0,coast:0});
      const p=track(zeroRun,null,metric);
      expect(p.paths.join(' ')).not.toMatch(/NaN|Infinity/);
      expect(p.read(zeroRun.end)).toEqual([0,0,0]);
      expect(track(fixed,other,metric).saved).toHaveLength(3);
    }
  });

  it('matches the analytic symmetric-top solution for combined free rotation', () => {
    const lab=run({mode:'free'}),a=lab.atRelease;
    expect(a.speed).toBeGreaterThan(12);
    expect(distance(a.worldW.map(x=>x*7200),a.momentum)).toBeGreaterThan(500);
    const k=a.w[2]/2;
    for(let i=1;i<=120;i++){
      const s=i/8,now=lab.sample(lab.release+s);
      const expected=[a.w[0]*Math.cos(k*s)+a.w[1]*Math.sin(k*s),a.w[1]*Math.cos(k*s)-a.w[0]*Math.sin(k*s),a.w[2]];
      expect(distance(now.w,expected)).toBeLessThan(1e-12);
      expect(now.energy).toBeCloseTo(a.energy,10);
      expect(distance(now.momentum,a.momentum)).toBeLessThan(2e-9);
      expect(now.impulse).toBe(lab.impulse);
      expect(Math.hypot(...now.q)).toBeCloseTo(1,12);
    }
    expect(distance(lab.end.nose,a.nose)).toBeGreaterThan(.8);
  });

  it('conserves momentum and energy over a 24-hour coast, including the zero-spin case', () => {
    const original={q:turn([1,2,3],1.7),I:[14400,14400,7200],w:[.13,.06,-.12]};
    const h=b=>rotate(b.q,b.w.map((w,i)=>w*b.I[i]));
    const energy=b=>b.w.reduce((sum,w,i)=>sum+.5*b.I[i]*w*w,0);
    const end=advance(original,zero,86400);
    expect(distance(h(end),h(original))).toBeLessThan(1e-8);
    expect(energy(end)).toBeCloseTo(energy(original),10);
    expect(distance(advance({...original,w:zero},zero,86400).q,original.q)).toBeLessThan(1e-12);
    const cut=advance(advance(original,zero,4689),zero,86400-4689);
    expect(distance(cut.q,end.q)).toBeLessThan(3e-11);
  });

  it('matches lab torque and power in the middle of a mixed-axis burn', () => {
    for(const [first,second] of [[3,1],[-1,3],[2,-3],[-3,-2],[1,2]]){
      const lab=run({mode:'free',first,second}),t=4.25,h=1e-4;
      const a=lab.sample(t-h),b=lab.sample(t),c=lab.sample(t+h);
      const derivative=(left,right)=>right.map((v,i)=>(v-left[i])/(2*h));
      expect(distance(derivative(a.momentum,c.momentum),rotate(b.q,torque(second)))).toBeLessThan(2e-6);
      expect((c.energy-a.energy)/(2*h)).toBeCloseTo(dot(b.w,b.torque),6);
      expect(distance(derivative(a.nose,c.nose),cross(b.worldW,b.nose))).toBeLessThan(1e-8);
      const state={q:b.q,w:b.w,I:lab.inertia};
      const continued=advance(state,torque(second),lab.release-t);
      expect(distance(continued.q,lab.atRelease.q)).toBeLessThan(1e-10);
      expect(distance(continued.w,lab.atRelease.w)).toBeLessThan(1e-10);
    }
  });
});

describe('Rotation lab investigations', () => {
  it('keeps the force camera fixed for a reversal and switches only when the active axis changes', () => {
    for(const mode of ['stop','follow','order','free']){
      const trial=run({mode});
      for(const p of trial.sections){
        const view=camera(trial,p.start);
        if(p.control)expect(view.axis).toBe(Math.abs(p.control));
        if(!p.start)continue;
        const before=camera(trial,p.start-1e-6);
        if(!p.control||before.axis===Math.abs(p.control))expect(view).toEqual(before);
        else expect(view.q).toEqual(p.body.q);
      }
    }
    const roll=run({mode:'stop'});
    expect(camera(roll,roll.duration)).toEqual({axis:3,q:[0,0,0,1]});
  });

  it.each([['stop',360,.45,.45,10.8,11.55],['follow',460,.70,.45,10.9,11.6]])(
    'finds the lowest impulse and checks every setting beside the coast window in %s',
    (mode,cost,push,brake,min,max)=>{
      const best=minimum(mode);
      expect(best).toMatchObject({impulse:cost,push,brake,span:{min,max}});
      expect(best.shorter.angle).toBeGreaterThan(1);
      for(let n=0;n<=240;n++){
        const trial=run({mode,push,brake,coast:n/20});
        expect(trial.success).toBe(n/20>=min&&n/20<=max);
        expect(span(trial)).toEqual({min,max});
      }
      // The rate error does not depend on the coast. For all smaller
      // pairs, even the longest coast cannot reach the mark at a legal rate.
      for(let a=0;20*a<cost;a++)for(let b=0;20*(a+b)<cost;b++){
        const trial=run({mode,push:a/20,brake:b/20,coast:12});
        if(trial.atRelease.steady)expect(trial.atRelease.error).toBeGreaterThan(1);
        expect(span(trial)).toBeNull();
        expect(trial.success).toBe(false);
      }
    });

  it('requires a full stable interval, even if cutoff is already on target', () => {
    const slow=run({mode:'stop',push:1,brake:1.03,coast:4.1});
    expect(slow.atRelease.aligned&&slow.atRelease.steady).toBe(true);
    expect(slow.end.aligned).toBe(false);
    expect(slow.success).toBe(false);
    expect(span(slow).min).toBeGreaterThan(4.1);
    expect(minimum('order')).toBeNull();
  });

  it.each([1,2])('isolates the effect of changing the order for tilt %i', tilt => {
    const rollFirst=run({mode:'order',tilt});
    const tiltFirst=run({mode:'order',tilt,reverse:true});
    expect(tiltFirst.impulse).toBeCloseTo(3200,9);
    expect(rollFirst.impulse).toBeCloseTo(tiltFirst.impulse,9);
    expect(rollFirst.duration).toBe(tiltFirst.duration);
    for(const plan of [rollFirst,tiltFirst]){
      expect(distance(plan.sample(0).q,tiltFirst.sample(0).q)).toBeLessThan(1e-13);
      expect(plan.sample(plan.events.find(e=>e.key==='turn').time).speed).toBeCloseTo(0,10);
      expect(plan.end.speed).toBeCloseTo(0,10);
      expect(plan.end.impulse).toBeCloseTo(plan.impulse,9);
    }
    expect(rollFirst.end.angle).toBeCloseTo(29.7418889,6);
    expect(rollFirst.end.noseError).toBeCloseTo(28.95502437,6);
    expect(rollFirst.success).toBe(false);
    expect(tiltFirst.end.angle).toBeCloseTo(0,10);
    expect(tiltFirst.success).toBe(true);
  });

  it('distinguishes a transient crossing, a full stop and a sustained lock', () => {
    const coast=run({push:1,coast:10,brake:0});
    const [cross]=crossings(coast);
    expect(cross).toBeCloseTo(Math.PI/.6+.5,11);
    expect(coast.sample(cross).angle).toBeCloseTo(0,10);
    expect(coast.sample(cross).speed).toBeCloseTo(.1*degree,10);
    expect(coast.success).toBe(false);
    const stop=run({coast:4.2}),moving=run({mode:'follow',coast:4.2});
    expect(stop.success).toBe(true);
    expect(moving.success).toBe(false);
    expect(moving.end.angle-moving.atRelease.angle).toBeCloseTo(3*.025*degree,10);
    expect(moving.end.speed).toBeCloseTo(.025*degree,10);
    const matched=run({mode:'follow',coast:6.3,brake:.75});
    expect(matched.end.rate).toBeCloseTo(matched.targetRate,11);
    expect(matched.atRelease.angle).toBeCloseTo(matched.end.angle,10);
    expect(matched.success).toBe(true);
    expect(matched.impulse).toBe(700);
  });

  it.each(['stop','follow'])('uses the exact firing instant and leaves the full hold inside both limits for %s',mode=>{
    const intended=mode==='stop'?Math.PI/.6:(Math.PI/6-.053125)/.075+1;
    const base=live(mode,1);
    expect(base.time+base.adjust).toBeCloseTo(intended,10);
    for(const side of [-1,1]) {
      const edge=intended+side*base.tolerance;
      expect(live(mode,edge).run.success).toBe(true);
      expect(live(mode,edge+side*1e-6).run.success).toBe(false);
      expect(live(mode,edge-side*1e-6).run.success).toBe(true);
    }
    for(const brakeTime of [1,1.683812,4.999,5.2015,intended,7.276912,9.871,11]){
      const result=live(mode,brakeTime);
      const r=result.run;
      expect(result.time+result.adjust).toBeCloseTo(intended,10);
      expect(result.time).toBe(brakeTime);
      expect(distance(r.sample(brakeTime).q,run({mode,coast:12,brake:0}).sample(brakeTime).q)).toBeLessThan(1e-11);
      expect(r.sample(brakeTime).control).toBe(3);
      expect(r.sample(r.release).control).toBe(0);
      const hold=Array.from({length:301},(_,i)=>r.sample(r.release+i/100));
      expect(hold.every(s=>s.aligned&&s.steady)).toBe(r.success);
      expect(r.end.angle).toBeCloseTo(Math.abs(intended-brakeTime)/result.tolerance,9);
    }
  });

  it('finds two crossings during a reversal and keeps the tangent hit at cutoff once',()=>{
    const twice=run({coast:4.4,brake:1.6}),roots=crossings(twice);
    expect(roots).toHaveLength(2);
    expect(twice.sample(roots[0]).rate).toBeLessThan(0);
    expect(twice.sample(roots[1]).rate).toBeGreaterThan(0);
    for(const t of roots)expect(twice.sample(t).angle).toBeCloseTo(0,10);
    for(const mode of ['stop','follow']){
      const exact=live(mode,1+live(mode,1).adjust).run;
      const times=crossings(exact);
      expect(times).toHaveLength(1);
      expect(times[0]).toBeCloseTo(exact.release,6);
    }
    expect(crossings(run({mode:'free'}))).toEqual([]);
  });

  it('handles empty sequences and bounds malformed values without producing a nonfinite reading',()=>{
    const empty=run({push:0,brake:0,coast:0});
    expect(empty.duration).toBe(3);
    expect(empty.sample(0).control).toBe(0);
    expect(empty.end.angle).toBeCloseTo(30,11);
    const bad=run({mode:'xx',brake:Infinity,push:-1,coast:900});
    expect(bad.mode).toBe('stop');
    expect(bad.release).toBe(13);
    expect(bad.sample(1e5).time).toBe(bad.duration);
    expect(bad.sample(-1).time).toBe(0);
    expect(live('follow',NaN).time).toBe(1);
    expect(live('stop',100).time).toBe(11);
    for(const mode of ['stop','follow','order','free']) {
      const lab=run({mode,brake:0,coast:0,push:0});
      expect(Number.isFinite(lab.end.angle)).toBe(true);
    }
  });

  it('plots comparisons on the same time scale and clips the old prediction to its last sample',()=>{
    const a=run({coast:1}),b=run({coast:8});
    for(const metric of ['angle','spin']){
      const plot=track(b,a,metric);
      expect(plot.x(a.duration)).toBeCloseTo(600*a.duration/b.duration,12);
      expect(plot.saved[0].split('L').at(-1)).toMatch(new RegExp('^'+plot.x(a.duration).toFixed(3)+' '));
      expect(plot.paths[0].split('L').at(-1)).toMatch(/^600\.000 /);
      expect(plot.read(a.end)[0]).toBeCloseTo(metric==='spin'?0:a.end.error,12);
      expect(plot.y(plot.band)).toBeLessThan(plot.y(-plot.band));
    }
    const r=run({mode:'free'}),components=track(r,null,'components');
    expect(components.paths).toHaveLength(3);
    expect(components.paths.join(' ')).not.toMatch(/NaN|Infinity/);
  });
});
