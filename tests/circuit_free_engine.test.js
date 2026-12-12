import {beforeAll,describe,expect,it} from 'vitest';
import {loadTool,resetStemLab} from './helpers/stem_widgets_smoke_harness.js';

let solve;
beforeAll(()=>{
  resetStemLab();
  loadTool('stem_lab/stem_tool_circuit.js','circuit');
  solve=window.StemLab.circuitFreeSolve;
},60000);
const battery={id:'cell',type:'battery',value:9};
const bulb={id:'lamp',type:'bulb',value:50};
const other={...bulb,id:'lamp2'};
const lid={id:'sw',type:'switch',closed:false};
function board(parts,...paths){
  return {parts,wires:paths.map((path,id)=>{const [from,to]=path.split(' ');return {id,from,to,bends:[]};})};
}
const supply='cell:a lamp:a', back='lamp:b cell:b';

describe('Breadboard copper and controls',()=>{
  const tile={id:'bb',type:'breadboard',rotation:90,x:300,y:300};
  it('keeps the two rails, the center gap and adjacent columns distinct',()=>{
    const parts=[tile,battery,bulb];
    const b=board(parts,'cell:a bb:+1','bb:+14 bb:A3','bb:E3 lamp:a','lamp:b bb:-5','bb:-1 cell:b');
    const r=solve(b);
    expect(r.rows.lamp.current).toBeCloseTo(.18,9);
    expect(r.difference('bb:D3','bb:-10')).toBeCloseTo(9);
    expect(r.difference('bb:C3','bb:D3')).toBe(0);
    expect(r.difference('bb:F3','bb:D3')).toBeNull();
    expect(r.difference('bb:C4','bb:D3')).toBeNull();
    b.wires[2].from='bb:J3';
    expect(solve(b).flow).toBe(false);
    b.wires.push({id:5,from:'bb:E3',to:'bb:F3'});
    expect(solve(b).flow).toBe(true);
    b.wires.push({id:6,from:'bb:C3',to:'bb:-8'});
    expect(solve(b).short).toBe(true);
  });
  it('supports a momentary contact and a continuously variable series resistance',()=>{
    const b=board([battery,bulb,{id:'pb',type:'button',closed:false},{id:'dial',type:'rheostat',value:100}],
      supply,'lamp:b pb:a','pb:b dial:a','dial:b cell:b');
    expect(solve(b).flow).toBe(false);
    b.parts[2].closed=true;
    expect(solve(b).rows.lamp.current).toBeCloseTo(.06,9);
    b.parts[3].value=250;
    expect(solve(b).rows.lamp.current).toBeCloseTo(.03,9);
    b.parts[2].closed=false;
    expect(solve(b).flow).toBe(false);
  });
});

describe('freeform DC connections',()=>{
  it('leaves individually placed parts disconnected until both leads form a path',()=>{
    expect(solve(board([])).flow).toBe(false);
    const b=board([bulb,battery]);
    const floating=solve(b);
    expect(floating.volts['lamp:a']).toBeNull();
    expect(floating.rows.lamp.current).toBe(0);
    expect(floating.difference('lamp:a','cell:a')).toBeNull();
    expect(solve(board(b.parts,supply)).flow).toBe(false);
    const live=board(b.parts,supply,back);
    const s=solve(live);
    expect(s.rows.lamp.current).toBeCloseTo(.18,9);
    expect(s.wireCurrents[0]).toBeCloseTo(.18,9);
    expect(s.rows.cell.power+s.rows.lamp.power).toBeCloseTo(0,9);
    live.parts=[battery,{...bulb,x:800,y:500,rotation:180}];
    live.wires[0].bends=[{x:70,y:22}];
    expect(solve(live).rows.lamp.current).toBeCloseTo(.18,9);
  });
  it('preserves branch independence through shared junctions and switch changes',()=>{
    const b=board([battery,bulb,other,lid,{id:'dot',type:'junction'}],
      'cell:a dot:a','dot:a lamp:a','dot:a sw:a','sw:b lamp2:a',back,'lamp2:b cell:b');
    const open=solve(b);
    expect(open.rows.sw.voltage).toBeCloseTo(9);
    expect(open.rows.lamp2.current).toBe(0);
    expect(open.wireCurrents[2]).toBe(0);
    expect(open.rows.lamp.current).toBeCloseTo(.18,9);
    b.parts[3]={...lid,closed:true};
    const both=solve(b);
    expect(both.topology).toBe('Parallel');
    expect(both.wireCurrents[0]).toBeCloseTo(.36,9);
    expect(both.rows.sw.current).toBeCloseTo(.18,9);
    expect(both.rows.lamp.current).toBeCloseTo(.18,9);
  });
  it('distinguishes series, mixed and bypassed loads',()=>{
    const b=board([battery,bulb,other],supply,'lamp:b lamp2:a','lamp2:b cell:b');
    expect(solve(b).topology).toBe('Series');
    expect(solve(b).rows.lamp.voltage).toBeCloseTo(4.5);
    b.parts.push({id:'r',type:'resistor',value:50});
    b.wires.push({id:3,from:'r:a',to:'lamp:a'},{id:4,from:'r:b',to:'lamp:b'});
    expect(solve(b).topology).toBe('Mixed');
    expect(solve(b).rows.lamp2.voltage).toBeCloseTo(6);
    b.wires.push({id:5,from:'lamp:a',to:'lamp:b'});
    expect(solve(b).rows.lamp.current).toBe(0);
    expect(solve(b).issues.join(' ')).toContain('bypasses');
  });
  it('detects conflicting ideal supplies and shorts without leaving false measurements',()=>{
    for(const b of [board([battery,bulb],supply,back,'cell:a cell:b'),
      board([battery,{id:'b',type:'battery',value:6}],'cell:a b:a','cell:b b:b'),
      board([battery,{id:'m',type:'ammeter'}],'cell:a m:a','m:b cell:b')]){
      const s=solve(b);
      expect(s.short).toBe(true);
      expect(s.flow).toBe(false);
      expect(s.rows.cell.current).toBeNull();
      expect(s.difference('cell:a','cell:b')).toBeNull();
    }
  });
  it('resolves series LEDs, reverse bias and overcurrent',()=>{
    const parts=[battery,{id:'lamp',type:'led'},{id:'lamp2',type:'led'},{id:'r',type:'resistor',value:480}];
    const b=board(parts,supply,'lamp:b lamp2:a','lamp2:b r:a','r:b cell:b');
    expect(solve(b).rows.lamp.current).toBeCloseTo(.01,9);
    const reverse=solve(board(parts,'cell:b lamp:a','lamp:b cell:a'));
    expect(reverse.rows.lamp.current).toBe(0);
    expect(reverse.issues.join(' ')).toContain('reverse');
    expect(solve(board(parts,supply,back)).issues.join(' ')).toContain('20 mA');
  });
  it('measures without loading and leaves duplicate-path currents undetermined',()=>{
    const s=solve(board([battery,bulb,{id:'m',type:'voltmeter'}],supply,back,'m:a lamp:b','m:b lamp:a',supply));
    expect(s.rows.m.voltage).toBeCloseTo(-9);
    expect(s.rows.m.current).toBe(0);
    expect(s.wireCurrents[0]).toBeNull();
    expect(s.wireCurrents[1]).toBeCloseTo(.18,9);
  });
});

describe('free build islands, structural paths and LED operating points',()=>{
  const spare={id:'spare',type:'battery',value:9};
  const led={id:'d',type:'led'};
  const diode={id:'e',type:'led'};
  const meter={id:'m',type:'voltmeter'};

  it('isolates a faulty supply even with an open switch and voltmeter between boards',()=>{
    const b=board([spare,battery,bulb,lid,meter],supply,back,'spare:a spare:b',
      'cell:a sw:a','sw:b spare:a','cell:b m:a','m:b spare:b');
    const s=solve(b);
    expect(s.short).toBe(true);
    expect(s.flow).toBe(true);
    expect(s.rows.lamp.current).toBeCloseTo(.18,10);
    expect(s.wireCurrents[0]).toBeCloseTo(.18,10);
    expect(s.wireCurrents[2]).toBeNull();
    expect(s.rows.spare.voltage).toBeNull();
    expect(s.rows.m.voltage).toBeNull();
    expect(s.rows.sw.current).toBe(0);
    expect(s.volts['cell:a']).toBeNull(); // the first battery is in the other island
    expect(s.difference('cell:a','cell:b')).toBeCloseTo(9,10);
    expect(s.difference('cell:a','spare:a')).toBeNull();
    expect(s.faults.parts.spare).toBe('short');
    expect(s.faults.parts.lamp).toBeUndefined();
    expect(s.faults.wires[2]).toBe('short');
    expect(s.faults.nets[s.nets['spare:a']]).toBe('short');
    expect(s.islands[s.islandByNet[s.nets['cell:a']]].flow).toBe(true);
  });
  it('distinguishes incompatible supplies from a zero-resistance bypass',()=>{
    const s=solve(board([battery,{...spare,value:6}],'cell:a spare:a','cell:b spare:b'));
    expect(s.short).toBe(true);
    expect(s.faults.parts.cell).toBe('conflict');
    expect(s.faults.parts.spare).toBe('conflict');
    expect(s.issues.join(' ')).toContain('incompatible');
  });
  it('keeps the combined current of equal sources even if neither share is known',()=>{
    for(const forward of [true,false]){
      const s=solve(board([battery,bulb,spare],'cell:a spare:a','cell:b spare:b',
        forward?supply:'lamp:a cell:a',forward?back:'cell:b lamp:b'));
      expect(s.rows.spare.current).toBeNull();
      expect(s.rows.cell.current).toBeNull();
      expect(s.wireCurrents[2]).toBeCloseTo(forward ? .18 : -.18,10);
      expect(s.wireCurrents[3]).toBeCloseTo(forward ? .18 : -.18,10);
    }
  });
  it('identifies the same wired parallel paths with either switch position',()=>{
    for(const closed of [false,true]){
      const s=solve(board([battery,bulb,other,{...lid,closed}],supply,back,
        'cell:a sw:a','sw:b lamp2:a','lamp2:b cell:b'));
      expect(s.topology).toBe('Parallel');
      expect(s.rows.lamp2.current).toBeCloseTo(closed ? .18 : 0,10);
    }
    const dangling=solve(board([battery,bulb,spare,other],supply,back,'cell:a lamp2:a'));
    expect(dangling.topology).toBe('Series');
    expect(dangling.rows.lamp2.current).toBe(0);
  });
  it('only calls attention to an open switch when a voltage is measured across it',()=>{
    const unrelated=solve(board([battery,bulb,lid],supply));
    expect(unrelated.issues.join(' ')).not.toContain('switch');
    const relevant=solve(board([battery,bulb,lid],supply,'lamp:b sw:a','sw:b cell:b'));
    expect(relevant.issues.join(' ')).toContain('open switch');
    expect(relevant.flow).toBe(false);
  });
  it('distinguishes a dark LED below threshold from a missing connection',()=>{
    const s=solve(board([{...battery,value:1.5},led],'cell:a d:a','d:b cell:b'));
    expect(s.flow).toBe(false);
    expect(s.topology).toBe('Series');
    expect(s.rows.d.voltage).toBeCloseTo(1.5);
    expect(s.issues.join(' ')).toContain('turn-on');
  });
  it('leaves the common cathode of two back-to-back LEDs floating',()=>{
    const s=solve(board([battery,led,diode],'cell:a d:a','d:b e:b','e:a cell:b'));
    expect(s.flow).toBe(false);
    expect(s.rows.d.current).toBe(0);
    expect(s.rows.d.voltage).toBeNull();
    expect(s.rows.e.voltage).toBeNull();
    expect(s.volts['d:b']).toBeNull();
    expect(s.difference('d:a','e:a')).toBeCloseTo(9);
  });
  it('resolves a tiny forward current without artificial leakage',()=>{
    const s=solve(board([{...battery,value:2.001},led,{id:'r',type:'resistor',value:1e6}],
      'cell:a d:a','d:b r:a','r:b cell:b'));
    expect(s.rows.d.current).toBeCloseTo(.001/1000010,14);
    expect(s.rows.d.current).toBeCloseTo(s.rows.r.current,14);
  });
  it('recovers the conducting LED string despite an opposing parallel lead',()=>{
    const s=solve(board([{...battery,value:5},led,diode,{id:'r',type:'resistor',value:1000},
      {id:'opposite',type:'led'},{id:'reverse',type:'led'},{id:'back',type:'led'},{id:'aux',type:'resistor',value:300}],
      'cell:a r:a','r:b d:a','d:b e:a','e:b cell:b',
      'd:b opposite:a','opposite:b d:a','cell:b reverse:a','reverse:b d:a',
      'd:b aux:a','aux:b back:a','back:b cell:a'));
    expect(s.rows.d.current).toBeCloseTo(1/1020,10);
    expect(s.rows.e.current).toBeCloseTo(1/1020,10);
    expect(s.rows.opposite.current).toBe(0);
    expect(s.rows.cell.power+Object.values(s.rows).filter(x=>x.power>0).reduce((v,r)=>v+r.power,0)).toBeCloseTo(0,9);
  });
});

describe('free build capacitor trials',()=>{
  const c={id:'c',type:'capacitor',value:1000};
  const r={id:'r',type:'resistor',value:100};
  const charge=['cell:a r:a','r:b c:a','c:b cell:b'];
  const loop=()=>board([battery,r,c],...charge);
  const run=(b,opts)=>window.StemLab.circuitFreeTrial(b,opts);
  const atTau=9*(1-Math.exp(-1));

  it('keeps the steady capacitor open, including when only one pin is connected',()=>{
    const steady=solve(loop());
    expect(steady.flow).toBe(false);
    expect(steady.rows.c.current).toBe(0);
    expect(steady.rows.c.voltage).toBeCloseTo(9,10);
    expect(steady.rows.c.energy).toBeCloseTo(.0405,10);
    const loose=solve(board([battery,c],'cell:a c:a'));
    expect(loose.rows.c.current).toBe(0);
    expect(loose.rows.c.voltage).toBeNull();
    expect(loose.rows.c.energy).toBeNull();
  });
  it('starts empty, charges exponentially and reports signed current, charge and stored energy',()=>{
    const b=loop(), original=JSON.stringify(b);
    const trial=run(b,{duration:.5,steps:5});
    expect(trial.ok).toBe(true);
    expect(trial.frames.length).toBe(6);
    const [initial,first]=trial.frames;
    expect(initial.rows.c.voltage).toBe(0);
    expect(initial.rows.c.current).toBeCloseTo(.09,10);
    expect(first.rows.c.voltage).toBeCloseTo(atTau,10);
    expect(first.difference('c:a','c:b')).toBeCloseTo(atTau,10);
    expect(first.rows.c.charge).toBeCloseTo(.001*atTau,10);
    expect(first.rows.c.energy).toBeCloseTo(.0005*atTau*atTau,10);
    expect(first.wireCurrents[1]).toBeCloseTo(.09/Math.E,10);
    expect(first.rows.c.power+first.rows.r.power+first.rows.cell.power).toBeCloseTo(0,10);
    expect(trial.frames[5].rows.c.voltage).toBeCloseTo(9*(1-Math.exp(-5)),10);
    expect(JSON.stringify(b)).toBe(original);
  });
  it('allows a negative starting voltage and discharge without a battery',()=>{
    const b=board([r,{id:'c',type:'capacitor'}],'r:a c:a','r:b c:b');
    const trial=run(b,{duration:.1,initial:{c:-9},steps:1});
    expect(trial.ok).toBe(true);
    expect(trial.frames[0].topology).toBe('Discharge');
    expect(trial.frames[0].rows.c.power).toBeCloseTo(-.81,10);
    expect(trial.frames[1].rows.c.voltage).toBeCloseTo(-9/Math.E,10);
    expect(trial.frames[1].rows.c.current).toBeCloseTo(.09/Math.E,10);
  });
  it('stores both sides of simultaneous changes, with no intervening short, and replays deterministically',()=>{
    const b=board([battery,r,c,{...lid,closed:true},{id:'pb',type:'button',closed:false}],
      'cell:a sw:a','sw:b r:a','r:b c:a','c:b cell:b','r:a pb:a','pb:b cell:b');
    const config={duration:.2,steps:5,events:[
      {time:.1,id:'pb',closed:true},{time:.1,id:'sw',closed:false}
    ]};
    const before=JSON.stringify([b,config]);
    const first=run(b,config),again=run(b,config);
    expect(first.ok).toBe(true);
    expect(first.frames.length).toBe(8);
    const [left,right]=first.frames.filter(f=>f.time===.1);
    expect(left.side).toBe('before');
    expect(right.side).toBe('after');
    expect(left.switchStates.sw).toBe(true);
    expect(right.switchStates.sw).toBe(false);
    expect(right.switchStates.pb).toBe(true);
    expect(right.rows.c.voltage).toBeCloseTo(left.rows.c.voltage,10);
    expect(left.rows.c.current).toBeCloseTo(.09/Math.E,10);
    expect(right.rows.c.current).toBeCloseTo(-atTau/100,10);
    expect(first.frames[7].rows.c.voltage).toBeCloseTo(atTau/Math.E,10);
    expect(first.frames[7].rows.c.voltage).toBe(again.frames[7].rows.c.voltage);
    expect(JSON.stringify([b,config])).toBe(before);
  });
  it('holds an isolated charge and resolves probes on alternate breadboard sockets',()=>{
    const b=board([battery,r,c,{type:'breadboard',id:'tile'},{...lid,closed:true}],
      'cell:a r:a','r:b sw:a','sw:b tile:A3','tile:B3 c:a','c:b tile:-1','tile:-7 cell:b');
    const trial=run(b,{duration:.2,steps:2,events:[{id:'sw',closed:false,time:.1}]});
    expect(trial.ok).toBe(true);
    expect(trial.frames.length).toBe(4);
    const end=trial.frames[3];
    expect(end.status).toBe('Holding charge');
    expect(end.rows.c.current).toBe(0);
    expect(end.difference('tile:E3','tile:-5')).toBeCloseTo(atTau,10);
    expect(end.difference('tile:F3','tile:-5')).toBeNull();
  });
  it('uses both capacitances and conserves charge in series',()=>{
    const z={...c,id:'z',value:500};
    const series=run(board([battery,r,c,z],'cell:a r:a','r:b c:a','c:b z:a','z:b cell:b'),
      {duration:1/30,steps:20});
    expect(series.ok).toBe(true);
    const end=series.frames[20];
    expect(end.rows.c.charge).toBeCloseTo(end.rows.z.charge,10);
    expect(end.rows.c.voltage).toBeCloseTo(atTau/3,3);
    expect(end.rows.z.voltage).toBeCloseTo(2*atTau/3,3);
    const parallel=run(board([battery,r,c,z],...charge,'c:a z:a','c:b z:b'),{duration:.15,steps:20});
    expect(parallel.ok).toBe(true);
    const final=parallel.frames[20];
    expect(final.rows.c.voltage).toBeCloseTo(atTau,3);
    expect(final.rows.c.current).toBeCloseTo(2*final.rows.z.current,9);
  });
  it('uses the LED threshold and slope resistance, including near the final turn-off point',()=>{
    const b=board([battery,r,c,{type:'led',id:'led'}],'cell:a r:a','r:b led:a','led:b c:a','c:b cell:b');
    const trial=run(b,{duration:.11,steps:12});
    expect(trial.ok).toBe(true);
    expect(trial.frames[0].rows.c.current).toBeCloseTo(7/110,10);
    expect(trial.frames[12].rows.c.voltage).toBeCloseTo(7*(1-1/Math.E),3);
    const long=run(b,{duration:30,steps:20});
    expect(long.ok).toBe(true);
    expect(long.frames[20].rows.c.voltage).toBeCloseTo(7,6);
  });
  it('rejects impossible voltage jumps without erasing earlier valid samples',()=>{
    const direct=board([battery,c],'cell:a c:a','c:b cell:b');
    const failed=run(direct);
    expect(failed.ok).toBe(false);
    expect(failed.frames.length).toBe(0);
    expect(failed.message).toContain('cannot jump');
    const b=board([battery,r,c,lid],...charge,'sw:a c:a','sw:b c:b');
    const trial=run(b,{duration:.2,steps:2,events:[{id:'sw',time:.1,closed:true}]});
    expect(trial.ok).toBe(false);
    expect(trial.time).toBe(.1);
    expect(trial.frames.length).toBe(2);
    expect(trial.frames[1].side).toBe('before');
    expect(trial.frames[1].rows.c.voltage).toBeCloseTo(atTau,10);
  });
  it('preserves a valid RC loop in the presence of an independent failed island',()=>{
    const b=board([battery,r,c,{...battery,id:'fault'}],...charge,'fault:a fault:b');
    const trial=run(b,{duration:.1,steps:1});
    expect(trial.ok).toBe(true);
    expect(trial.message).toContain('separate');
    expect(trial.frames[1].rows.fault.current).toBeNull();
    expect(trial.frames[1].rows.c.voltage).toBeCloseTo(atTau,10);
  });
  it('bounds recordings and rejects invalid timing, input values and contacts',()=>{
    const b=loop();
    for(const opts of [{duration:NaN},{steps:161},{steps:-1},{initial:{c:Infinity}},
      {events:[{time:.1,id:'r',closed:true}]}]){
      expect(run(b,opts).ok).toBe(false);
    }
    expect(run(board([r,c], 'r:a c:a','r:b c:b'),{steps:160}).frames.length).toBe(161);
    expect(run(board([battery,r],'cell:a r:a')).ok).toBe(false);
  });
});

describe('free circuit project exchange',()=>{
  const component=(id,type,value,x)=>({id,type,value,x,y:300,rotation:90,closed:false});
  const store=component('cap','capacitor',1000,780);
  const source=component('source','battery',9,120);
  const control=component('button','switch',0,340);
  const part={...component('load','resistor',100,580),label:'Student label'};
  const design={parts:[store,source,control,part],wires:[
    {id:'one',from:'source:a',to:'button:a',bends:[{x:120,y:90},{x:340,y:90}]},
    {id:'two',from:'button:b',to:'load:a',bends:[],color:'#ff869e'},
    {id:'three',from:'load:b',to:'cap:a',bends:[]},
    {id:'four',from:'cap:b',to:'source:b',bends:[]}
  ]};
  const timing={duration:.5,initial:{cap:0},events:[{id:'button',time:0,closed:true}]};
  const record={board:design,probes:['cap:a','cap:b'],title:'Student title',note:'What I saw',timing,
    compare:{board:design,probes:['source:a','source:b'],prediction:'Double the resistance'},compareFindings:'It takes longer'};
  const save=include=>window.StemLab.circuitFreeProjectDocument(record,include);
  const open=doc=>window.StemLab.parseCircuitFreeProject(JSON.stringify(doc));
  it('omits writing by default and reproduces the timed probe value from the design alone',()=>{
    const doc=save(false);
    expect(JSON.stringify(doc)).not.toMatch(/Student|What I saw|Double|longer/);
    expect(doc.evidence).toBeUndefined();
    const copy=open(doc);
    expect(copy.timing).toEqual(timing);
    expect(copy.board.wires[0].bends).toEqual(design.wires[0].bends);
    expect(copy.probes).toEqual(record.probes);
    const trial=window.StemLab.circuitFreeTrial(copy.board,copy.timing);
    expect(trial.ok).toBe(true);
    expect(trial.frames[20].difference(...copy.probes)).toBeCloseTo(5.68908503,6);
  });
  it('includes the written comparison and labels only on request',()=>{
    const saved=open(save(true));
    expect(saved.board.parts[3].label).toBe(part.label);
    expect(saved.study.title).toBe(record.title);
    expect(saved.study.compare.probes).toEqual(record.compare.probes);
    expect(saved.study.compare.prediction).toBe(record.compare.prediction);
    expect(saved.study.compareFindings).toBe(record.compareFindings);
    expect(saved.study.note).toBe(record.note);
  });
  it('rejects incorrect or overlarge input before the board is changed',()=>{
    const invalid=[
      d=>d.design.parts[0].type='toString', d=>d.design.parts[1].id='__proto__',
      d=>d.design.parts[0].value=1e8,d=>d.design.parts[0].rotation=14,d=>d.design.parts[0].y=9999,
      d=>d.design.parts[1].id='cap', d=>d.design.parts[2].label='X'.repeat(29),
      d=>d.design.wires[0].to='missing:a',d=>d.design.wires[1].color='url(external)',
      d=>d.design.wires[1].bends=Array(66).fill({x:50,y:40}),d=>d.design.wires[2].bends.push({x:null,y:true}),
      d=>d.probes[0]='cap:a:extra',d=>d.probes.push('cap:a'),d=>d.evidence.note='X'.repeat(1201),
      d=>d.evidence.baseline.probes=['not_here:a'],d=>d.timing.initial.bad=15,
      d=>d.timing.events[0].id='load',d=>d.timing.events[0].time=2,d=>d.timing.events[0].closed='yes',
      d=>d.timing.duration=0,d=>d.design.wires[0].result={voltage:15},d=>d.completed=true
    ];
    for(const corrupt of invalid){const d=save(true);corrupt(d);expect(()=>open(d),String(corrupt)).toThrow();}
    expect(()=>window.StemLab.parseCircuitFreeProject(' '.repeat(524289))).toThrow();
    expect(solve(design).flow).toBe(false);
  });
  it('copies both series and parallel Simple designs without losing LED direction or loose leads',()=>{
    const parts=[{type:'bulb',value:50,unscrewed:true},{type:'led',ledColor:'#22c55e',reversed:true}];
    for(const mode of ['series','parallel']){
      const doc={format:'circuit-design-v1',circuit:{components:parts,mode,voltage:9}};
      const copy=open(doc);
      const r=solve(copy.board),led=copy.board.parts.find(p=>p.type==='led');
      expect(led.ledColor).toBe('#22c55e');
      expect(r.rows[led.id].current).toBe(0);
      expect(r.flow).toBe(false);
    }
  });
});

describe('Trace voltage, current and power using the drawn connections',()=>{
  const trace=b=>window.StemLab.circuitFreeTrace(b);
  const total=route=>route.values.reduce((s,v)=>s+v.value,0);
  it('finds both parallel paths in conventional current order regardless of wire direction',()=>{
    const b=board([battery,bulb,other],supply,back,'lamp2:b cell:a','lamp2:a cell:b');
    const r=trace(b);
    expect(r.loop).toHaveLength(2);
    for(const path of r.loop){
      expect(path.values[0]).toMatchObject({id:'cell',enter:'cell:b',exit:'cell:a',value:-9});
      expect(path.values[1].value).toBe(9);
      expect(path.wires).toHaveLength(2);
      expect(total(path)).toBeCloseTo(0,10);
    }
    expect(r.node).toHaveLength(2);
    expect(r.node[0].values).toHaveLength(3);
    r.node.forEach(n=>expect(total(n)).toBeCloseTo(0,10));
    expect(r.power).toHaveLength(1);
    expect(total(r.power[0])).toBeCloseTo(0,10);
    expect(r.power[0].values.find(v=>v.id==='cell').value).toBeCloseTo(-3.24,9);
  });
  it('follows concealed copper and exposes ambiguous parallel shares without guessing them',()=>{
    const tile={id:'grid',type:'breadboard'};
    const b=board([battery,bulb,tile],'cell:a grid:A2','grid:E2 lamp:a',back);
    const first=trace(b);
    expect(first.loop[0].wires).toEqual([0,1,2]);
    expect(first.loop[0].ambiguous).toBe(false);
    const extra=trace(board([battery,bulb],supply,back,supply));
    expect(extra.loop[0].ambiguous).toBe(true);
    expect(trace(board([battery,bulb,lid],supply,'lamp:b sw:a','sw:b cell:b')).loop).toHaveLength(0);
  });
  it('separates healthy sections, short circuits and an opposing battery that absorbs power',()=>{
    const cell2={id:'b',type:'battery',value:3},cell3={...battery,id:'bad'};
    const r=trace(board([cell2,battery,bulb,cell3],supply,'lamp:b b:a','b:b cell:b','bad:a bad:b'));
    expect(r.loop).toHaveLength(1);
    expect(r.loop[0].values.map(s=>s.value)).toEqual([-9,6,3]);
    expect(r.node.some(n=>!!n.fault)).toBe(true);
    expect(r.power).toHaveLength(1);
    expect(r.power[0].values.find(v=>v.id==='b').value).toBeCloseTo(.36,8);
    expect(total(r.power[0])).toBeCloseTo(0,10);
  });
});

describe('Free Build outcomes and student-set design limits',()=>{
  const grade=(b,goal,t,probes)=>window.StemLab.circuitFreeGoal(b,solve(b),{goal,target:t},undefined,probes);
  it('checks all switch combinations from the actual wiring even if neither bulb is on',()=>{
    const second={...lid,id:'s2'};
    const parts=[battery,bulb,other,lid,second];
    const b=board(parts,'cell:a sw:a','sw:b lamp:a',back,'cell:a s2:a','s2:b lamp2:a','lamp2:b cell:b');
    const solution=grade(b,'house');
    expect(solution.done).toBe(true);
    expect(solution.cases.map(r=>r.bits)).toEqual([0,1,2,3]);
    b.wires[4].from='sw:b';
    expect(grade(b,'house').done).toBe(false);
    expect(grade(board([battery,bulb,lid,second],'cell:a sw:a','sw:b s2:b','s2:a lamp:a',back),'both').done).toBe(true);
    expect(grade(board([battery,bulb,lid,second],'cell:a sw:a','sw:b lamp:a','cell:a s2:b','s2:a lamp:a',back),'either').done).toBe(true);
  });
  it('rejects equivalent probes as a bridge solution and accepts independent midpoints',()=>{
    const parts=[battery,...[1,2,3,4].map(i=>({id:'r'+i,type:'resistor',value:100}))];
    const b=board(parts,'cell:a r1:a','r1:b r2:a','r2:b cell:b','cell:a r3:a','r3:b r4:a','r4:b cell:b');
    expect(grade(b,'balance',null,['r1:b','r2:a']).done).toBe(false);
    expect(grade(b,'balance',null,['r1:b','r3:b']).done).toBe(true);
    b.wires.push({id:6,from:'r1:b',to:'r3:b',bends:[]});
    expect(grade(b,'balance',null,['r1:b','r3:b']).done).toBe(false);
  });
  it('accepts a student challenge with a blank board and no solution or evidence',()=>{
    const target={type:'bulb',metric:'current',value:180,tolerance:1,budget:2};
    const doc=window.StemLab.circuitFreeProjectDocument({board:board([]),goal:'target',target,note:'Private'});
    const open=v=>window.StemLab.parseCircuitFreeProject(JSON.stringify(v));
    expect(doc.evidence).toBeUndefined();
    expect(open(doc)).toMatchObject({board:board([]),goal:'target',target});
    const b=board([battery,bulb],supply,back);
    expect(grade(b,'target',target).done).toBe(true);
    expect(grade(b,'target',{...target,value:175}).done).toBe(false);
    const corrupt=fn=>{const clone=JSON.parse(JSON.stringify(doc));fn(clone.challenge);expect(()=>open(clone)).toThrow();};
    corrupt(c=>c.id='rogue');
    corrupt(c=>c.target.budget=1);
    corrupt(c=>c.target.value=-20);
    corrupt(c=>c.target.metric='price');
    corrupt(c=>c.target.tolerance=c.target.value);
    corrupt(c=>c.solved=true);
  });
});

describe('Additional project and trial constraints',()=>{
  it('refuses contradictory contact instructions before importing a project',()=>{
    const parts=[{...lid,x:200},{id:'c',type:'capacitor',value:500,x:650}].map(p=>({...p,y:200,rotation:0}));
    const doc=window.StemLab.circuitFreeProjectDocument({board:board(parts)});
    doc.timing={duration:1,initial:{c:0},events:[{id:'sw',time:.25,closed:true},{id:'sw',time:.25,closed:false}]};
    expect(()=>window.StemLab.parseCircuitFreeProject(JSON.stringify(doc))).toThrow(/twice/);
  });
  it('keeps timed measurements independent of an unused LED and checks the time constant',()=>{
    const cap={id:'c',type:'capacitor',value:1000};
    const b=board([battery,{...bulb,type:'resistor',value:500},cap,{id:'led',type:'led'}],supply,'lamp:b c:a','c:b cell:b');
    const run=window.StemLab.circuitFreeTrial(b,{duration:1,steps:20});
    const result=window.StemLab.circuitFreeGoal(b,solve(b),{goal:'timing'},undefined,[],run);
    expect(result.done).toBe(true);
    expect(run.frames[10].rows.c.voltage).toBeCloseTo(9*(1-Math.exp(-1)),8);
  });
});

describe('Measurements across a range of values',()=>{
  const load={type:'resistor',id:'r',value:50};
  const b=board([battery,bulb,load],'cell:a r:a','r:b lamp:a',back);
  const options={driver:'r',channel:'r',metric:'power',from:10,to:90,count:21,probes:['cell:a','lamp:a']};
  const run=(extra={},design=b)=>window.StemLab.circuitFreeSweep(design,{...options,...extra});
  it('finds a peak between settings without mutating the original resistor',()=>{
    const initial=JSON.stringify(b),r=run();
    expect(r.ok).toBe(true);
    expect(r.samples).toHaveLength(21);
    expect(r.peak.x).toBe(50);
    expect(r.peak.y).toBeCloseTo(.405,10);
    expect(r.trend).toBe('higher');
    expect(JSON.stringify(b)).toBe(initial);
    expect(run({from:90,to:10}).trend).toBe('lower');
  });
  it('keeps signed readings for a source, probes and physical wires',()=>{
    const c=run({metric:'current',channel:'lamp'});
    expect(c.trend).toBe('lower');
    expect(c.samples[0].y).toBeCloseTo(.15,10);
    expect(run({metric:'current',channel:'cell'}).samples[0].y).toBeCloseTo(-.15,10);
    expect(run({metric:'current',channel:'~wire/0'}).samples[0].y).toBeCloseTo(.15,10);
    expect(run({metric:'voltage',channel:'~probes'}).samples[0].y).toBeCloseTo(1.5,10);
    expect(run({metric:'voltage',channel:'~probes',probes:['lamp:a','cell:a']}).samples[0].y).toBeCloseTo(-1.5,10);
    expect(run({metric:'current',channel:'~probes'}).ok).toBe(false);
  });
  it('leaves gaps for unknown current instead of drawing zeros, and rejects unsupported ranges',()=>{
    const ambiguous=board([battery,bulb,load],'cell:a r:a','r:b lamp:a',back,'cell:a r:a');
    const r=run({channel:'~wire/0',metric:'current'},ambiguous);
    expect(r.missing).toBe(21);
    expect(r.trend).toBe('unknown');
    expect(r.peak).toBeNull();
    for(const extra of [{from:0},{from:90},{to:Infinity},{driver:'missing'},{count:2},{count:52},{count:3.5}]){
      expect(run(extra).ok).toBe(false);
    }
  });
});

describe('Aiming light and measuring a photocell',()=>{
  const sensor={id:'s',type:'photocell',x:500,y:200,value:0,rotation:0};
  const light={id:'torch',type:'flashlight',x:500,y:450,rotation:270,value:100};
  const work=(changes={},ambient=0)=>board([battery,bulb,{...sensor,value:ambient},{...light,...changes}],
    'cell:a s:a','s:b lamp:a',back);
  const meets=b=>window.StemLab.circuitFreeGoal(b,solve(b),{goal:'beam'}).done;
  it('responds to distance, aim, direction and ambient light without wiring the light source',()=>{
    const a=solve(work()),b=solve(work({y:340})),side=solve(work({x:555}));
    expect(a.rows.s.level).toBeCloseTo(1/(1+(210/310)**2),10);
    expect(a.rows.lamp.current).toBeCloseTo(9/(50+a.rows.s.resistance),10);
    expect(b.rows.lamp.current).toBeGreaterThan(a.rows.lamp.current);
    expect(side.rows.s.level).toBeLessThan(a.rows.s.level);
    expect(side.rows.s.level).toBeGreaterThan(0);
    expect(solve(work({value:50})).rows.s.level).toBeCloseTo(a.rows.s.level/2,10);
    expect(solve(work({rotation:90})).rows.s.resistance).toBeCloseTo(100000,6);
    expect(solve(work({rotation:90},100)).rows.s.resistance).toBe(50);
    expect(solve(work({},90)).rows.s.level).toBe(1);
    expect(a.rows.torch).toBeUndefined();expect(a.nets['torch:a']).toBeUndefined();
    expect(solve(board([light])).status).toBe('Aim the light');
    expect(solve(board([light,sensor])).flow).toBe(false);
  });
  it('requires the beam to control the load, even on a different layout',()=>{
    expect(meets(work())).toBe(true);
    expect(meets(work({x:390,y:385,rotation:301}))).toBe(true);
    expect(meets(work({rotation:0}))).toBe(false);
    expect(meets(work({value:0}))).toBe(false);
    expect(meets(work({},100))).toBe(false);
    const separate=board([battery,bulb,sensor,light],supply,back,'cell:a s:a','s:b cell:b');
    expect(meets(separate)).toBe(false);
  });
  it('graphs sensor resistance and uses the same reading in a capacitor transient',()=>{
    const b=work(),expected=solve(b).rows.s.resistance;
    const sweep=window.StemLab.circuitFreeSweep(b,{driver:'torch',channel:'s',metric:'resistance',from:0,to:100,count:9});
    expect(sweep.trend).toBe('lower');
    expect(sweep.samples[0].y).toBeCloseTo(100000,7);
    expect(sweep.samples.at(-1).y).toBeCloseTo(expected,9);
    b.parts[1]={...bulb,type:'capacitor',value:1000};
    const trial=window.StemLab.circuitFreeTrial(b,{duration:.1,steps:20});
    expect(trial.frames.at(-1).rows.lamp.voltage).toBeCloseTo(9*(1-Math.exp(-.1/(expected*.001))),7);
    expect(trial.frames.at(-1).rows.s.resistance).toBeCloseTo(expected,9);
  });
  it('round-trips any whole degree aim, while keeping two-lead components in quarter turns',()=>{
    const parts=[sensor,{...light,rotation:301}];
    const api=window.StemLab;
    const doc=api.circuitFreeProjectDocument({board:board(parts),goal:'beam'});
    const parse=()=>api.parseCircuitFreeProject(JSON.stringify(doc));
    expect(parse().board.parts[1].rotation).toBe(301);
    expect(parse().goal).toBe('beam');
    doc.design.wires.push({id:'x',from:'torch:a',to:'s:b',bends:[]});expect(parse).toThrow(/terminals/);
    doc.design.wires=[];
    doc.design.parts[1].rotation=366;expect(parse).toThrow();
    doc.design.parts[1].rotation=301;
    doc.design.parts[0].rotation=65;expect(parse).toThrow(/quarter/);
  });
});

describe('wire-mounted probes',()=>{
  const parts=[{...battery,x:120,y:300,rotation:90},{...bulb,x:840,y:300,rotation:90}];
  const b={parts,wires:[
    {id:'top',from:'cell:a',to:'lamp:a',bends:[{x:120,y:100},{x:840,y:100}]},
    {id:'low',from:'lamp:b',to:'cell:b',bends:[{x:840,y:500},{x:120,y:500}]}
  ]};
  const pair=['~wire/top/300000','~wire/low/750000'];
  it('keeps the same voltage anywhere on a wire and applies the chosen sign in sweeps',()=>{
    const r=solve(b);
    expect(r.difference(...pair)).toBeCloseTo(9,9);
    expect(r.difference(...pair.slice().reverse())).toBeCloseTo(-9,9);
    expect(r.difference(...[pair[0],'~wire/top/900000'])).toBe(0);
    expect(r.difference('cell:b',pair[1])).toBe(0);
    expect(r.difference('~wire/missing/500000',pair[1])).toBeNull();
    expect(window.StemLab.circuitFreeSweep(b,{driver:'cell',channel:'~probes',metric:'voltage',
      from:2,to:9,count:3,probes:pair}).samples.map(s=>s.y)).toEqual([2,5.5,9]);
    expect(b.parts).toHaveLength(2);expect(b.wires).toHaveLength(2);
  });
  it('supports saved positions and refuses a missing wire or a malformed offset',()=>{
    const api=window.StemLab;
    const doc=api.circuitFreeProjectDocument({board:b,probes:pair,compare:{board:b,probes:pair}},true);
    const read=()=>api.parseCircuitFreeProject(JSON.stringify(doc));
    const copy=read();
    expect(copy.probes).toEqual(pair);expect(copy.study.compare.probeNames).toEqual(['Wire 1 · 30%','Wire 2 · 75%']);
    for(const key of ['~wire/x/0','~wire/top/1.2','~wire/top/1000001','~wire/top/-20','~wire/top/3/9']){
      doc.probes[0]=key;expect(read).toThrow(/missing terminal/);
    }
  });
});

describe('measurements saved with an investigation',()=>{
  const b={parts:[{...battery,x:120,y:300,rotation:90},{...bulb,x:840,y:300,rotation:90}],wires:[
    {id:'top',from:'cell:a',to:'lamp:a',bends:[]},{id:'low',from:'lamp:b',to:'cell:b',bends:[]}
  ]};
  const readouts=[
    {key:'g1',x:240,y:20,kind:'part',part:'lamp',metric:'current',label:'My lamp'},
    {key:'g2',x:600,y:120,kind:'wire',wire:'~wire/low/200000',metric:'current',label:''},
    {key:'g3',x:1000,y:599,kind:'pair',pair:['cell:a','~wire/low/0'],metric:'voltage',label:'Both leads'}
  ];
  const log={entries:[
    {condition:'Lamp on',values:[{key:'g1',label:'My lamp',metric:'current',value:0.18},{key:'g3',label:'Both leads',metric:'voltage',value:9}]},
    {condition:'Reading unavailable',values:[{key:'g1',label:'My lamp',metric:'current',value:0},{key:'g3',label:'Both leads',metric:'voltage',value:null}]}
  ],x:'g3/voltage',y:'g1/current'};
  const write=(share=true)=>window.StemLab.circuitFreeProjectDocument({board:b,readouts,log},share);
  const read=doc=>window.StemLab.parseCircuitFreeProject(JSON.stringify(doc));
  it('includes labels, instruments and past trials only on request',()=>{
    const blank=write(false);
    expect(blank.evidence).toBeUndefined();
    expect(JSON.stringify(blank)).not.toContain('My lamp');
    expect(read(blank).study).toBeUndefined();
    const doc=write();
    expect(read(doc).study).toMatchObject({log,readouts});
    expect(read(doc).board.parts).toHaveLength(2);
    doc.evidence.readouts=[];
    expect(read(doc).study.log).toEqual(log);
  });
  it('validates references, pin identities, quantities, finite readings and table size before opening',()=>{
    for(const edit of [
      e=>{e.readouts[0].x=-1;},e=>{e.readouts[0].part='absent';},e=>{e.readouts[1].wire='~wire/gone/900';},
      e=>{e.readouts[2].metric='current';},e=>{e.readouts[2].pair[1]='lamp:unknown';},e=>{e.readouts[2].key='g1';},
      e=>{e.readouts[1].key='constructor';},e=>{e.log.entries[1].values[1].value='1';},e=>{e.log.entries[1].values[1].value=1e88;},
      e=>{e.log.entries[1].values[1].metric='toString';},e=>{e.log.entries[0].values[0].key='__proto__';},
      e=>{e.log.entries[0].values[0].key='g3';},e=>{e.log.entries=Array(41).fill(e.log.entries[0]);}
    ]){
      const doc=JSON.parse(JSON.stringify(write())); edit(doc.evidence);
      expect(()=>read(doc)).toThrow();
    }
  });
});

describe('free build investigation prompts',()=>{
  it('preserves optional questions and plans on a private file round trip and validates their lengths',()=>{
    const api=window.StemLab;
    const record={question:'Which light turns on first?',plan:'Control one switch at a time.',board:{parts:[],wires:[]}};
    const read=doc=>api.parseCircuitFreeProject(JSON.stringify(doc));
    expect(read(api.circuitFreeProjectDocument(record)).study).toBeUndefined();
    const doc=api.circuitFreeProjectDocument(record,true);
    expect(read(doc).study).toMatchObject({question:record.question,plan:record.plan});
    const earlier=api.circuitFreeProjectDocument({board:record.board},true);
    expect(read(earlier).study).toMatchObject({question:'',plan:''});
    for(const [key,length] of [['question',220],['plan',500]]){
      const next={...doc,evidence:{...doc.evidence,[key]:'x'.repeat(length+1)}};
      expect(()=>read(next)).toThrow(/characters/);
    }
  });
});

describe('Point-to-point meter explanation',()=>{
  const route=(b,a,z)=>window.StemLab.circuitFreeProbePath(b,[a,z]);
  it('separates identical potential, closed contacts, missing references and a fault',()=>{
    const series=board([battery,lid,bulb],'cell:a sw:a','sw:b lamp:a',back);
    expect(route(series,'sw:a','sw:b')).toMatchObject({kind:'device',meter:9});
    expect(route(series,'lamp:a','lamp:b')).toMatchObject({kind:'device',meter:0});
    expect(route(series,'sw:b','lamp:a')).toMatchObject({kind:'copper',meter:0});
    series.parts[1]={...lid,closed:true};
    expect(route(series,'sw:a','sw:b')).toMatchObject({kind:'contact',meter:0});
    expect(route(board([lid]),'sw:a','sw:b')).toMatchObject({kind:'gap',meter:null});
    expect(route(board([battery,lid]),'cell:a','sw:b')).toMatchObject({kind:'apart',paths:[],meter:null});
    const bad=board([battery],'cell:a cell:b');
    expect(route(bad,'cell:a','cell:b')).toMatchObject({kind:'fault',meter:null,fault:'short'});
    expect(route(series,'cell:a','bad:a')).toBeNull();
  });
  it('follows hidden copper and clipped wire positions in either order without altering the board',()=>{
    const tile={id:'bb',type:'breadboard',rotation:90,x:250,y:310};
    const b=board([tile,battery,bulb],'cell:a bb:+1','bb:+14 bb:A3','bb:E3 lamp:a','lamp:b bb:-5','bb:-1 cell:b');
    const original=JSON.stringify(b);
    const first='~wire/1/820000',second='~wire/1/200000',a=route(b,first,second);
    expect(a).toMatchObject({kind:'copper',meter:0});
    expect(a.paths[0].steps).toEqual([{kind:'wire',id:1,from:first,to:second,value:0}]);
    const span=route(b,first,'bb:D3');
    expect(span.kind).toBe('copper');expect(span.paths[0].steps.map(s=>s.id)).toEqual([1,'bb:upper3']);
    expect(route(b,'bb:H8','bb:J8').meter).toBe(0);expect(route(b,'bb:A8','bb:J8').meter).toBeNull();
    expect(route(b,'~wire/3/200000',first).meter).toBeCloseTo(-9);
    expect(JSON.stringify(b)).toBe(original);
  });
  it('lets the same probes trace both arms of a bridge and the source with signed sums',()=>{
    const arm=id=>({id,type:'resistor',value:100});
    const b=board([battery,arm('a'),arm('b'),arm('c'),arm('d')],'cell:a a:a','a:b b:a','b:b cell:b','cell:a c:a','c:b d:a','d:b cell:b');
    const check=(a,z,n)=>{
      const row=route(b,a,z);
      expect(row.meter).toBeCloseTo(n);
      for(const path of row.paths){
        expect(path.steps.reduce((sum,s)=>sum+s.value,0)).toBeCloseTo(n,9);
        expect(path.steps[0].from).toBe(a);expect(path.steps.at(-1).to).toBe(z);
      }
      return row;
    };
    expect(check('cell:b','cell:a',-9).paths).toHaveLength(3);
    expect(check('a:b','c:b',0).kind).toBe('device');
    b.parts[4].value=300;
    expect(check('a:b','c:b',-2.25).paths.length).toBeGreaterThanOrEqual(2);
  });
});

describe('Three-terminal selector and switch missions',()=>{
  const lever={id:'lever',type:'selector',closed:false};
  const alternate=closed=>board([battery,{...lever,closed},bulb,{...other,value:100}],
    'cell:a lever:a','lever:b lamp:a','lever:c lamp2:a','lamp:b cell:b','lamp2:b cell:b');
  const goal=(b,goal='stairs')=>window.StemLab.circuitFreeGoal(b,solve(b),{goal});
  it('routes the common terminal in either direction and keeps the unused contact visible to probes and traces',()=>{
    for(const closed of [false,true])for(const reverse of [false,true]){
      const b=alternate(closed);
      if(reverse)b.parts[0]={...battery,value:6};
      if(reverse)for(const w of b.wires)for(const end of ['from','to']){
        if(w[end].startsWith('cell:'))w[end]=w[end]==='cell:a'?'cell:b':'cell:a';
      }
      const initial=JSON.stringify(b),r=solve(b),selected=closed?'lever:c':'lever:b',unused=closed?'lever:b':'lever:c';
      const drop=reverse?-6:9;
      expect(r.rows.lever.output).toBe(closed?2:1);
      expect(r.rows.lever.current).toBeCloseTo(drop/(closed?100:50));
      expect(r.rows.lever[closed?'current1':'current2']).toBe(0);
      expect(r.difference('lever:a',selected)).toBeCloseTo(0);
      expect(r.difference('lever:a',unused)).toBeCloseTo(drop);
      expect(r.rows.lever[closed?'voltage1':'voltage2']).toBeCloseTo(drop);
      expect(window.StemLab.circuitFreeProbePath(b,['lever:a',selected]).kind).toBe('contact');
      for(const net of Object.values(r.nets)){
        expect(r.nets[net]).toBe(net);
        expect(r.islands[r.islandByNet[net]].nets).toContain(net);
      }
      const trace=window.StemLab.circuitFreeTrace(b);
      const contact=trace.loop[0].values.find(v=>v.id==='lever');
      expect([contact.enter,contact.exit]).toContain(selected);
      expect([contact.enter,contact.exit]).not.toContain(unused);
      expect(trace.node.flatMap(n=>n.values).find(v=>v.pin===unused).value).toBe(0);
      expect(goal(b,'alternate').done).toBe(true);
      expect(JSON.stringify(b)).toBe(initial);
    }
  });
  it('keeps a floating output independent and reports a short only when it is connected',()=>{
    const b=board([battery,lever,bulb],'cell:a lever:a','lever:b lamp:a','lamp:b cell:b');
    expect(solve(b).difference('lever:c','lever:a')).toBeNull();
    b.wires.push({id:'tap',from:'lever:c',to:'cell:b',bends:[]});
    expect(solve(b).short).toBe(false);
    b.parts[1]={...lever,closed:true};
    const result=solve(b);
    expect(result.short).toBe(true);
    expect(result.faults.nets[result.nets['lever:c']]).toBe('short');
    expect(result.rows.lever.current).toBeNull();
    expect(JSON.stringify(result)).not.toContain('~idle');
  });
  it('accepts both traveler orders and requires both selectors to work in every position',()=>{
    for(const crossed of [true,false]){
      const b=board([battery,lever,{...lever,id:'end',flipOutputs:true},bulb],
        'cell:a lever:a','end:a lamp:a','lamp:b cell:b',crossed?'lever:b end:c':'lever:b end:b');
      expect(goal(b).done).toBe(false);
      b.wires.push({id:'other',from:'lever:c',to:crossed?'end:b':'end:c',bends:[]});
      for(const order of [b.parts,b.parts.slice().reverse()]){
        const g=goal({...b,parts:order});
        expect(g.done).toBe(true);
        expect(g.cases.map(c=>c.bits)).toEqual(crossed?[0,1,1,0]:[1,0,0,1]);
      }
      b.wires.push({id:'bypass',from:'lever:a',to:'end:a',bends:[]});
      expect(goal(b).done).toBe(false);
    }
  });
  it('retains capacitor voltage through a timed changeover, including a mirrored selector after file import',()=>{
    const api=window.StemLab;
    const parts=[battery,{...lever,closed:true,flipOutputs:true,value:0},{type:'resistor',id:'r',value:100},
      {id:'cap',type:'capacitor',value:1000},bulb].map((p,i)=>({...p,x:100+i*180,y:240,rotation:90}));
    const b=board(parts,'cell:a r:a','r:b lever:c','lever:a cap:a','cap:b cell:b','lever:b lamp:a','lamp:b cell:b');
    b.wires.forEach((w,i)=>{w.id='wire'+i;});
    const timing={duration:.6,initial:{cap:0},events:[{time:.5,id:'lever',closed:false}]};
    const doc=api.circuitFreeProjectDocument({board:b,timing,probes:['lever:a','lever:c']});
    const parsed=api.parseCircuitFreeProject(JSON.stringify(doc));
    expect(parsed.board.parts[1]).toMatchObject({type:'selector',closed:true,flipOutputs:true});
    expect(parsed.probes).toEqual(['lever:a','lever:c']);
    const result=api.circuitFreeTrial(parsed.board,{...parsed.timing,steps:24});
    expect(result.ok).toBe(true);
    const [left,right]=result.frames.filter(f=>f.time===.5);
    expect(left.rows.lever.output).toBe(2);expect(right.rows.lever.output).toBe(1);
    expect(left.rows.lamp.current).toBeCloseTo(0);
    expect(right.rows.lamp.current).toBeCloseTo(9*(1-Math.exp(-5))/50,8);
    expect(right.rows.cap.voltage).toBeCloseTo(left.rows.cap.voltage,10);
    expect(result.frames.at(-1).rows.cap.voltage).toBeCloseTo(right.rows.cap.voltage*Math.exp(-2),7);
    doc.design.parts[1].flipOutputs='true';
    expect(()=>api.parseCircuitFreeProject(JSON.stringify(doc))).toThrow(/selector/);
  });
});

describe('Learner-designed switch tests',()=>{
  const A={...lid,closed:false},B={id:'sw2',type:'button',closed:false},C={id:'sel',type:'selector',closed:false};
  const rule=(want='00010000')=>({inputs:[A,B,C].map(({id,type})=>({id,type})),output:{type:'bulb',id:'lamp'},want});
  const series=()=>board([A,B,C,battery,bulb],'cell:a sw:a','sw:b sw2:a','sw2:b sel:a','sel:b lamp:a','lamp:b cell:b');
  const grade=(b,target=rule())=>window.StemLab.circuitFreeGoal(b,solve(b),{goal:'logic',target});
  it('evaluates every assignment independently without holding a button down on the learner’s board',()=>{
    const b=series(),source=JSON.stringify(b),all=grade(b);
    expect(all.done).toBe(true);expect(all.matched).toBe(8);
    expect(all.rows.map(r=>r.bit)).toEqual([0,0,0,1,0,0,0,0]);
    expect(all.rows[3].setting).toBe('On / Press / 1');
    expect(all.rows[3].power).toBeCloseTo(1.62);
    expect(grade(b,rule('0--1--0-'))).toMatchObject({count:3,matched:3,done:true});
    expect(grade(b,rule('0--0--0-')).done).toBe(false);
    expect(JSON.stringify(b)).toBe(source);
    const allOrders={...b,parts:b.parts.slice().reverse(),wires:b.wires.slice().reverse()};
    expect(grade(allOrders).done).toBe(true);
    b.wires.push({id:'fault',from:'sel:c',to:'cell:b',bends:[]});
    const faulty=grade(b,rule('---1----'));
    expect(faulty.rows[7]).toMatchObject({actual:'Fault',ok:false});
    expect(faulty.done).toBe(false);
  });
  it('takes a blank challenge to a working circuit in any build order and reserves assigned devices before filling gaps',()=>{
    const api=window.StemLab;
    const doc=api.circuitFreeProjectDocument({board:board([]),goal:'logic',target:rule()});
    expect(doc.challenge.target.inputs).toEqual([{type:'switch'},{type:'button'},{type:'selector'}]);
    expect(doc.challenge.target.output).toEqual({type:'bulb'});
    const parsed=api.parseCircuitFreeProject(JSON.stringify(doc));
    expect(grade(parsed.board,parsed.target).ready).toBe(false);
    const b=series();
    expect(grade(b,parsed.target).done).toBe(true);
    const extra={...lid,id:'third'};
    b.parts.push(extra);
    const bind=grade(b,{...rule(),inputs:[{type:'switch'},{type:'switch',id:'sw'}],want:'1000'});
    expect(bind.rule.inputs.map(p=>p.id)).toEqual(['third','sw']);
  });
  it('validates input references and the exact pattern length when importing designs',()=>{
    const api=window.StemLab,b=series();
    b.parts=b.parts.map((p,i)=>({...p,x:100+i*180,y:150,value:p.value||0,rotation:0}));
    b.wires.forEach((w,i)=>{w.id='w'+i;});
    const doc=api.circuitFreeProjectDocument({board:b,goal:'logic',target:rule()},true);
    const read=()=>api.parseCircuitFreeProject(JSON.stringify(doc));
    expect(read().study.target).toEqual(rule());
    for(const want of ['0001','------2-','--------',123,null,'000100000']){
      doc.challenge.target=rule();doc.challenge.target.want=want;
      expect(read).toThrow();
    }
    for(const replacement of [{type:'switch',id:'sw'},{type:'button',id:'missing'},{type:'button',id:'lamp'},{type:'resistor'},{type:'button',label:'x'}]){
      doc.challenge.target=rule();doc.challenge.target.inputs[1]=replacement;
      expect(read).toThrow();
    }
    doc.challenge.target=rule();doc.challenge.target.inputs.push({type:'switch'});
    expect(read).toThrow();
    doc.challenge.target=rule();doc.challenge.target.output={type:'battery',id:'cell'};
    expect(read).toThrow();
  });
});

describe('Physical routes and meter placement',()=>{
  const routes=b=>window.StemLab.circuitFreeBypasses(b);
  it('isolates the actual route through a closed selector and hidden strip, without marking the rest of a faulty island',()=>{
    const tile={id:'bb',type:'breadboard'},lever={id:'pick',type:'selector',closed:true};
    const b=board([tile,lever,battery,bulb],supply,back,'cell:a pick:a','pick:c bb:A5','bb:E5 cell:b');
    const snapshot=JSON.stringify(b);
    const route=routes(b)[0];
    expect(route).toMatchObject({kind:'short',id:'cell',target:9,drop:0});
    expect(route.steps.map(s=>s.kind)).toEqual(['wire','contact','wire','strip','wire']);
    expect(route.steps.map(s=>s.id)).toEqual([2,'pick',3,'bb:upper5',4]);
    expect(route.steps[3]).toMatchObject({from:'bb:A5',to:'bb:E5'});
    expect(JSON.stringify(b)).toBe(snapshot);
    lever.closed=false;expect(routes(b)).toEqual([]);
    lever.closed=true;b.wires[4].from='bb:F5';expect(routes(b)).toEqual([]);
  });
  it('distinguishes conflicting sources, matching sources, alternate switch paths and equal potentials',()=>{
    const second={...battery,id:'two',value:6};
    const b=board([battery,second,bulb],supply,back,'cell:a two:a','two:b cell:b');
    expect(routes(b)).toMatchObject([{kind:'conflict',id:'two',target:6,drop:9}]);
    second.value=9;expect(routes(b)).toEqual([]);
    b.wires[2].to='two:b';b.wires[3].from='two:a';
    expect(routes(b)[0]).toMatchObject({kind:'conflict',drop:-9,target:9});
    const alt=board([battery,lid,bulb],supply,back,'cell:a sw:a','sw:b lamp:a');
    expect(routes(alt)).toMatchObject([{id:'sw',kind:'bypass',control:true}]);
    const eq=board([battery,bulb,other],supply,back,'lamp2:a cell:a','lamp2:b cell:b');
    expect(routes(eq)).toEqual([]);
  });
  it('accepts either meter sign on either side of the bulb and requires an essential current path',()=>{
    const am={id:'a',type:'ammeter'},vm={id:'v',type:'voltmeter'};
    const check=b=>window.StemLab.circuitFreeGoal(b,solve(b),{goal:'meters'}).done;
    for(const before of [true,false])for(const sign of [true,false])for(const plus of [true,false]){
      const a=sign?'a:a':'a:b',c=sign?'a:b':'a:a',v=plus?'v:a':'v:b',w=plus?'v:b':'v:a';
      const ends=before?['cell:a '+a,c+' lamp:a',back]:[supply,'lamp:b '+a,c+' cell:b'];
      const b=board([battery,am,bulb,vm],...ends,v+' lamp:a',w+' lamp:b');
      expect(check(b)).toBe(true);
      b.wires[4].to='lamp:a';expect(check(b)).toBe(false);
    }
    const resistor={id:'r',type:'resistor',value:50};
    const parallel=board([bulb,battery,vm,am,resistor],supply,back,'v:a lamp:a','v:b lamp:b','cell:a a:a','a:b r:a','r:b cell:b');
    expect(solve(parallel).rows.a.current).toBeCloseTo(.18,8);
    expect(check(parallel)).toBe(false);
  });
});

describe('Whole-degree design files',()=>{
  it('keeps v1 strict and round-trips an oblique baseline plus a whole-degree part or junction',()=>{
    const setup=angle=>({parts:[{id:'s',type:'selector',x:360,y:145,rotation:angle,closed:true,flipOutputs:true}],wires:[]});
    const {circuitFreeProjectDocument:save,parseCircuitFreeProject:read}=window.StemLab;
    const record={board:setup(90),compare:{board:setup(317),probes:['s:a','s:c']}};
    expect(save(record).version).toBe(1);
    const full=save(record,true);
    expect(full.version).toBe(2);
    expect(read(JSON.stringify(full)).study.compare.board.parts[0]).toMatchObject({rotation:317,flipOutputs:true});
    const doc=save({board:setup(317)}),parse=()=>read(JSON.stringify(doc));
    expect(doc.version).toBe(2);
    expect(parse().board.parts[0].rotation).toBe(317);
    doc.version=1;expect(parse).toThrow(/quarter/);
    doc.version=2;
    for(const angle of [-1,360,19.5,'41',null]){doc.design.parts[0].rotation=angle;expect(parse).toThrow();}
    doc.design.parts=[{id:'b',type:'breadboard',rotation:43,x:500,y:300}];
    expect(parse).toThrow(/quarter/);
    doc.version=3;expect(parse).toThrow(/Free Build/);
  });
});

describe('Connected circuits in Free build',()=>{
  const model=()=>({analysis:'time',probeRed:'A',probeBlack:'0',components:[
    {type:'voltage',id:1,a:'A',b:'0',value:-12},
    {type:'switch',id:2,a:'A',b:'B',closed:false,switching:{enabled:true,events:[{id:1,time:.1,closed:true}]}},
    {type:'resistor',id:3,a:'B',b:'C',value:100},
    {type:'capacitor',id:4,a:'C',b:'0',value:300,initial:3}
  ]});
  it('keeps signed readings, initial charge and scheduled contacts after importing and saving',()=>{
    const {circuitNetworkDesignDocument:network,circuitFreeProjectDocument:save,parseCircuitFreeProject:read}=window.StemLab;
    const doc=network(model()),copy=read(JSON.stringify(doc));
    expect(copy.board.parts.find(p=>p.type==='battery').value).toBe(12);
    expect(solve(copy.board).difference(...copy.probes)).toBeCloseTo(-12,9);
    expect(copy.timing).toEqual({initial:{part4:3},events:[{id:'part2',closed:true,time:.1}],duration:.5});
    const next=read(JSON.stringify(save(copy,true)));
    expect(next.timing).toEqual(copy.timing);expect(next.probes).toEqual(copy.probes);
    expect(next.board.parts.filter(p=>p.type==='junction').map(p=>p.label).sort()).toEqual(['0','A','B','C']);
  });
  it('imports signed coil current and keeps it through a Free build file and a trial',()=>{
    const {circuitNetworkDesignDocument:network,circuitFreeProjectDocument:save,
      parseCircuitFreeProject:read,circuitFreeTrial:trial}=window.StemLab;
    const state=model();
    state.components[1]={...state.components[1],closed:true,switching:{enabled:false,events:[]}};
    state.components[3]={...state.components[3],type:'inductor',value:500,initial:-.02};
    const copy=read(JSON.stringify(network(state)));
    expect(copy.timing.initial.part4).toBeCloseTo(-.02,10);
    const next=read(JSON.stringify(save(copy,true)));
    expect(next.timing.initial.part4).toBeCloseTo(-.02,10);
    const session=trial(next.board,next.timing);
    expect(session.ok).toBe(true);
    expect(session.frames[0].rows.part4.current).toBeCloseTo(-.02,10);
    expect(session.frames.at(-1).rows.part4.current).toBeCloseTo(-.12,7);
  });
  it('validates the original file and refuses unsupported devices without a silent substitution',()=>{
    const {circuitNetworkDesignDocument:network,parseCircuitFreeProject:read}=window.StemLab;
    const doc=network(model());doc.design.components[2].a='outside';
    expect(()=>read(JSON.stringify(doc))).toThrow();
    const state=model();state.components[3]={id:4,type:'current',a:'C',b:'0',value:.01};
    expect(()=>read(JSON.stringify(network(state)))).toThrow(/available in Connected circuits/);
    state.components[3]={...model().components[3],value:.001};
    expect(()=>read(JSON.stringify(network(state)))).toThrow(/0.01/);
  });
});

describe('Free build magnetic and electric energy',()=>{
  const coil={id:'l',type:'inductor',value:2500};
  const source={...battery,value:5};
  const r={id:'r',type:'resistor',value:50};
  const cap={id:'c',type:'capacitor',value:10000};
  const trial=(b,options)=>window.StemLab.circuitFreeTrial(b,options);
  it('keeps an ideal DC winding distinct from a coil at startup, including negative signed current',()=>{
    const b=board([source,r,coil],'cell:a r:a','r:b l:a','l:b cell:b');
    const dc=solve(b).rows.l;
    expect(dc.current).toBeCloseTo(.1,10);expect(dc.voltage).toBe(0);
    expect(dc.energy).toBeCloseTo(.0125,10);
    const session=trial(b,{duration:.23,steps:12,initial:{l:-.05},markTau:true});
    expect(session.ok).toBe(true);
    expect(session.frames.some(f=>Math.abs(f.time-.05)<1e-12)).toBe(true);
    for(const f of session.frames){
      const {current,voltage,energy}=f.rows.l;
      expect(current).toBeCloseTo(.1-.15*Math.exp(-f.time/.05),10);
      expect(voltage).toBeCloseTo(5-current*50,10);
      expect(energy).toBeCloseTo(1.25*current**2,11);
    }
    const direct=board([source,coil],'cell:a l:a','l:b cell:b');
    expect(solve(direct).short).toBe(true);
    const ramp=trial(direct,{duration:2,steps:4});
    expect(ramp.ok).toBe(true);
    expect(ramp.frames.at(-1).rows.l.current).toBeCloseTo(4,9);
  });
  it('preserves current and reverses voltage when a lamp becomes the only return path',()=>{
    const b=board([source,r,coil,{...lid,closed:true},bulb],
      'cell:a sw:a','sw:b r:a','r:b l:a','l:b cell:b','l:a lamp:a','lamp:b l:b');
    const opts={duration:.6,steps:24,events:[{time:.3,id:'sw',closed:false}]};
    const session=trial(b,opts);
    expect(session.ok).toBe(true);
    const [before,after]=session.frames.filter(f=>Math.abs(f.time-.3)<1e-11);
    const peak=.1*(1-Math.exp(-3));
    expect([before.side,after.side]).toEqual(['before','after']);
    expect(before.rows.l.current).toBeCloseTo(peak,10);
    expect(after.rows.l.current).toBeCloseTo(peak,10);
    expect(before.rows.l.voltage).toBeGreaterThan(0);
    expect(after.rows.l.voltage).toBeCloseTo(-50*peak,9);
    expect(after.rows.cell.current).toBe(0);
    expect(after.rows.lamp.power).toBeCloseTo(50*peak**2,9);
    expect(after.rows.l.power+after.rows.lamp.power).toBeCloseTo(0,10);
    expect(session.frames.at(-1).rows.l.current).toBeCloseTo(peak*Math.exp(-6),10);
    b.wires.pop();
    const interrupted=trial(b,opts);
    expect(interrupted.ok).toBe(false);expect(interrupted.message).toMatch(/current/i);
    expect(interrupted.time).toBeCloseTo(.3);
    expect(interrupted.frames.at(-1).side).toBe('before');
  });
  it('keeps energy in a lossless loop and samples the phase accurately in either direction',()=>{
    const b=board([cap,{...coil,value:1000}],'c:a l:a','c:b l:b');
    for(const sign of [-1,1]){
      const session=trial(b,{initial:{c:sign*5},duration:1.9,steps:40,markTau:true});
      expect(session.ok).toBe(true);expect(session.period).toBeCloseTo(Math.PI/5,10);
      expect(session.decay).toBeNull();expect(session.coarse).toBe(false);
      const crest=session.frames.find(f=>Math.abs(f.time-Math.PI/20)<1e-10);
      expect(crest.rows.l.energy).toBeCloseTo(.125,10);
      for(const {time,rows:{l,c}} of session.frames){
        expect(c.voltage).toBeCloseTo(sign*5*Math.cos(10*time),10);
        expect(l.current).toBeCloseTo(sign*.5*Math.sin(10*time),10);
        expect(l.energy+c.energy).toBeCloseTo(.125,10);
      }
    }
    const aliased=trial(b,{initial:{c:1},duration:20,steps:15});
    expect(aliased.coarse).toBe(true);expect(aliased.message).toMatch(/samples per cycle/);
  });
  it('uses the actual series resistor for damping and accounts for tied coil currents',()=>{
    const damped=board([cap,{...r,value:4},{...coil,value:1000}],'c:a r:a','r:b l:a','c:b l:b');
    const result=trial(damped,{duration:.8,steps:25,initial:{c:5}});
    expect(result.period).toBeCloseTo(2*Math.PI/Math.sqrt(96),10);
    expect(result.decay).toBeCloseTo(.5,10);
    let sum=.125;
    for(const {rows:{l,c}} of result.frames){
      expect(l.energy+c.energy).toBeLessThanOrEqual(sum+1e-10);
      sum=l.energy+c.energy;
    }
    expect(sum).toBeLessThan(.01);
    const pair=board([source,r,{...coil,value:100},{...coil,id:'aux',value:300}],
      'cell:a r:a','r:b l:a','l:b aux:a','aux:b cell:b');
    const joint=trial(pair,{duration:.02,steps:12});
    expect(joint.ok).toBe(true);
    for(const f of joint.frames){
      expect(f.rows.l.current).toBeCloseTo(f.rows.aux.current,10);
      expect(f.rows.l.current).toBeCloseTo(.1*(1-Math.exp(-f.time/.008)),5);
    }
    for(const opts of [{initial:{l:1,aux:-1}},{initial:{l:1e4}},{initial:{l:NaN}}])expect(trial(pair,opts).ok).toBe(false);
  });
});
