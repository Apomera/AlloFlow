
import {beforeEach,afterEach,describe,it,expect,vi} from 'vitest';
import {React,ReactDOMClient,loadTool,makeCtx,resetStemLab} from './helpers/stem_widgets_smoke_harness.js';
let root;globalThis.IS_REACT_ACT_ENVIRONMENT=true;
beforeEach(()=>{resetStemLab();document.body.innerHTML='<div id="root"></div>';});
afterEach(async()=>{if(root)await React.act(()=>root.unmount());root=null;vi.restoreAllMocks();});
const bim=()=>{loadTool('stem_lab/stem_tool_openbim.js','openBim');return window.OpenBIMBridge;};
const tax=()=>loadTool('stem_lab/stem_tool_organismid.js','organismId').testHooks;
async function mount(id,file,initial,overrides={}){
 let latest;
 loadTool('stem_lab/stem_tool_'+file+'.js',id);
 function App(){
  const [state,setState]=React.useState({[id]:initial});latest=state;
  const updateMulti=(tool,patch)=>setState(prev=>({...prev,[tool]:{...prev[tool],...patch}}));
  return window.StemLab._registry[id].render(makeCtx({toolData:state,setToolData:setState,updateMulti,callGemini:null,...overrides}));
 }
 root=ReactDOMClient.createRoot(document.getElementById('root'));
 await React.act(()=>root.render(React.createElement(App)));
 return ()=>latest[id];
}
async function click(name){const b=[...document.querySelectorAll('button')].find(n=>n.textContent.trim()===name);expect(b,name).toBeTruthy();await React.act(()=>b.click());}
async function input(selector,value){
 const el=document.querySelector(selector);expect(el,selector).toBeTruthy();
 const proto=el.tagName==='TEXTAREA'?HTMLTextAreaElement.prototype:el.tagName==='SELECT'?HTMLSelectElement.prototype:HTMLInputElement.prototype;
 await React.act(()=>{Object.getOwnPropertyDescriptor(proto,'value').set.call(el,value);el.dispatchEvent(new Event(el.tagName==='SELECT'?'change':'input',{bubbles:true}));});
}

beforeEach(()=>{vi.spyOn(HTMLCanvasElement.prototype,'getContext').mockReturnValue(new Proxy({measureText:()=>({width:20})},{get:(target,key)=>key==='then'?undefined:target[key]||(()=>{})}));});
const analysis=()=>{loadTool('stem_lab/stem_tool_graphcalc.js','graphCalc');return window.__alloGraphAnalysis;};
afterEach(()=>vi.unstubAllGlobals());
function mathEngine(){
 const expressions={'x^2-1':scope=>scope.x*scope.x-1,'0':()=>0,'a*x':scope=>scope.a*scope.x,'1':()=>1,'sqrt(x)':scope=>Math.sqrt(scope.x)};
 vi.stubGlobal('math',{compile:expression=>{if(!expressions[expression])throw new Error('Unknown fixture expression');return {evaluate:expressions[expression]};}});
}
describe('nearby numerical evidence',()=>{
 it('samples both sides at two distances and preserves signed values',()=>{
  const r=analysis().inspect(x=>x,0,.1,-1,1);
  expect(r.rows.map(row=>row.x)).toEqual([-.1,-.010000000000000002,0,.010000000000000002,.1]);
  expect(r.rows[0].difference).toBeLessThan(0);expect(r.rows[4].difference).toBeGreaterThan(0);
  expect(r.complete).toBe(true);expect(r.finite).toBe(true);
 });
 it('keeps same-sign evidence around a touching root without inferring a crossing',()=>{
  const r=analysis().inspect(x=>(x-.12345)**2,.12345,.01,-1,1);
  expect(r.rows[2].first).toBe(0);
  expect(r.rows.filter((row,i)=>i!==2).every(row=>row.first>0)).toBe(true);
 });
 it('evaluates both functions and their signed difference for an intersection',()=>{
  const r=analysis().inspect(x=>x*x,1,.01,0,2,()=>1);
  expect(r.rows[2]).toMatchObject({first:1,second:1,difference:0});
  expect(r.rows[0].difference).toBeLessThan(0);expect(r.rows[4].difference).toBeGreaterThan(0);
 });
 it('clips endpoint probes and reports coincident positions',()=>{
  const r=analysis().inspect(Math.sqrt,0,.1,0,4);
  expect(r.rows).toHaveLength(3);expect(r.rows[0].x).toBe(0);expect(r.complete).toBe(false);
  expect(r.rows.every(row=>row.x>=0&&row.x<=4)).toBe(true);
 });
 it('does not turn exceptions, complex values or infinities into zero',()=>{
  const api=analysis();
  for(const fn of [()=>{throw new Error('domain');},()=>({re:1,im:2}),()=>Infinity]){
   const r=api.inspect(fn,0,.1,-1,1);expect(r.rows.every(row=>row.first===null&&row.difference===null)).toBe(true);expect(r.finite).toBe(false);
  }
 });
 it('reports overflow in a difference even when each function value is finite',()=>{
  const r=analysis().inspect(()=>1e308,0,.1,-1,1,()=>-1e308);
  expect(r.rows[2]).toMatchObject({first:1e308,second:-1e308,difference:null});expect(r.finite).toBe(false);
 });
 it('deduplicates probes below machine precision',()=>{
  const r=analysis().inspect(x=>x,1e16,.1,1e16-4,1e16+4);
  expect(r.rows).toHaveLength(1);expect(r.complete).toBe(false);
 });
 it('rejects invalid or out-of-window candidate positions',()=>{
  const api=analysis();
  expect(api.inspect(x=>x,3,.1,-1,1).error).toBeTruthy();
  expect(api.inspect(x=>x,0,0,-1,1).error).toBeTruthy();
  expect(api.inspect(x=>x,NaN,.1,-1,1).rows).toEqual([]);
 });
 it('takes an independent snapshot of expressions, interval, and slider parameters',()=>{
  const api=analysis(),funcs=[{expr:'a*x'},{expr:'1'}],win={xmin:-2,xmax:2},state={sliderA:2,sliderB:0};
  const context=api.context(funcs,win,state);funcs[0].expr='x';win.xmin=-10;state.sliderA=3;
  expect(context).toMatchObject({expressions:['a*x','1'],interval:[-2,2],parameters:{a:2,b:0}});
 });
 it('exports reproducible inputs, methods, domain gaps, and selected probes',()=>{
  const api=analysis(),context=api.context([{expr:'sqrt(x)'}],{xmin:-1,xmax:1},{sliderA:0});
  const evidence={...api.inspect(Math.sqrt,0,.1,-1,1),label:'Zero 1'};
  const text=api.markdown(context,[{x:0,residual:0,method:'sample zero'}],[],{invalidEvaluations:250},evidence);
  expect(text).toContain('sqrt(x)');expect(text).toContain('a = 0');expect(text).toContain('[-1, 1]');
  expect(text).toContain('250');expect(text).toContain('Unavailable');expect(text).toContain('Nearby-value inspection');expect(text).toContain('not proof');
 });
 it('exports sampled overlap as a limitation rather than a finite intersection list',()=>{
  const text=analysis().markdown({expressions:['x','x'],interval:[-1,1]},[],[],{overlapComparisons:[2],zeroThroughoutSamples:true});
  expect(text).toContain('not proof of identical functions');expect(text).toContain('no isolated-root list is inferred');
 });
});
describe('graph analysis when the optional math library is unavailable', () => {
 beforeEach(() => vi.stubGlobal('math', undefined));
 const row = (expr) => ({ expr, color: '#2563eb' });
 async function analyze(initial, overrides = {}) {
  const state = await mount('graphCalc', 'graphcalc', initial, overrides);
  const button = [...document.querySelectorAll('button')].find(el => el.textContent.includes('Analyze'));
  await React.act(() => button.click());
  return state;
 }
 it('finds both zeros and intersections and traces the selected intersection from the saved inputs', async () => {
  const state = await analyze({ funcs: [row('x^2 - 4'), row('a')], sliderA: 5 });
  expect(state()._analysis.error).toBeFalsy();
  expect(state()._zeros.map(z => z.x)).toEqual([-2, 2]);
  expect(state()._intersections.map(z => z.x)).toEqual([-3, 3]);
  expect(state()._analysisContext.expressions).toEqual(['x^2 - 4', 'a']);
  await input('[data-candidate-inspector] select', 'intersection-0');
  const rows = document.querySelectorAll('[data-candidate-values] li');
  expect(rows).toHaveLength(5);
  expect(rows[2].textContent).toContain('f2(x) = 5');
  await click('Trace selected candidate');
  expect(state().traceX).toBeCloseTo(-3);
  expect(state()._analyzed).toBe(true);
 });
 it('keeps the challenge locked until the correct curves are actually analyzed', async () => {
  const awardXP = vi.fn();
  const state = await mount('graphCalc', 'graphcalc', {
   funcs: [row('-x + 5'), row('x - 1')], _sideTab: 'challenge', activeChallenge: 1, _challengePred: { 1: 'a' }
  }, { awardXP });
  const requirements = () => [...document.querySelectorAll('[data-graphcalc-challenge="1"] li')].map(el => el.dataset.reqMet);
  const check = async () => React.act(() => document.querySelector('button[aria-label="Check my graph"]').click());
  expect(requirements()).toEqual(['true', 'true', 'false']);
  await check();
  const challengeAwards = () => awardXP.mock.calls.filter(call => call[2] === 'Graphing challenge');
  expect(challengeAwards()).toHaveLength(0);
  expect(state()._challengesDone || []).toEqual([]);
  await React.act(() => [...document.querySelectorAll('button')].find(el => el.textContent.includes('Analyze')).click());
  expect(requirements()).toEqual(['true', 'true', 'true']);
  await check();
  expect(state()._challengesDone).toEqual([1]);
  expect(challengeAwards()).toHaveLength(1);
 });
 it('uses the same offline rules for tangents, piecewise curves and log or exponential notation', async () => {
  const state = await analyze({
   funcs: [row('2x - 2e-1'), row('log(x)'), row('x - (2e - 1)')], pw: { on: true }, showDeriv: true, derivX: 2
  });
  expect(state()._zeros[0].x).toBeCloseTo(0.1, 6);
  expect(document.querySelector('[data-graphcalc-tangent]').textContent).toContain('≈ 2.');
  expect(document.querySelectorAll('[data-graphcalc-pw-desc] li')).toHaveLength(2);
  expect(state()._intersections.find(z => z.f2 === 2).x).toBeCloseTo(0.2 - (2 * Math.E - 1), 6);
 });
 it('distinguishes a wholly out-of-domain window from a malformed function', async () => {
  const state = await analyze({ funcs: [row('sqrt(x)')], window: { xmin: -6, xmax: -1, ymin: -2, ymax: 2 } });
  expect(state()._analysis.error).toBeFalsy();
  expect(state()._analysis.invalidEvaluations).toBe(501);
  expect(state()._zeros).toEqual([]);
  expect(document.body.textContent).toContain('outside the real domain');
 });
 it('skips the pole at zero and reports an unsupported comparison independently', async () => {
  const state = await analyze({ funcs: [row('1/x'), row('unavailable(x)'), row('-1')] });
  expect(state()._analysis.intersectionWarningCode).toBe('compare_parse');
  expect(state()._zeros).toHaveLength(0);
  expect(state()._intersections).toHaveLength(1);
  expect(state()._intersections[0].x).toBeCloseTo(-1);
  expect(state()._intersections[0].f2).toBe(2);
 });
 it.each([['', 'empty'], ['x+', 'parse'], ['unknown(x)^0', 'parse']])('rejects %j without credit or false success', async (expr, code) => {
  const announceToSR = vi.fn();
  const state = await analyze({ funcs: [row(expr)], _zeros: [{ x: 4 }] }, { announceToSR });
  expect(state()._analysis.errorCode).toBe(code);
  expect(state()._analyzed).toBeFalsy();
  expect(state()._zeros).toEqual([]);
  expect(document.querySelector('[data-candidate-inspector]')).toBeNull();
  expect(announceToSR).toHaveBeenCalledWith(document.querySelector('[data-analysis-provenance]').textContent);
  expect(announceToSR.mock.calls.flat().join(' ')).not.toMatch(/analysis complete/i);
 });
 it('preserves prior earned credit if a later expression cannot be parsed by the loaded library', async () => {
  mathEngine();
  const announceToSR = vi.fn();
  const state = await analyze({ funcs: [row('bad(')], _analyzed: true, _foundZero: true }, { announceToSR });
  expect(state()._analyzed).toBe(true);
  expect(state()._foundZero).toBe(true);
  expect(announceToSR).toHaveBeenCalledWith(expect.stringMatching(/could not be parsed/i));
 });
});
describe('candidate inspection controls',()=>{
 it('inspects a candidate and moves the trace without changing the evidence inputs',async()=>{
  mathEngine();const state=await mount('graphCalc','graphcalc',{funcs:[{expr:'x^2-1',color:'#2563eb'},{expr:'0',color:'#b91c1c'}]});
  const analyzeButton=[...document.querySelectorAll('button')].find(el=>el.textContent.includes('Analyze'));
  await React.act(()=>analyzeButton.click());
  await input('[data-candidate-inspector] select','zero-0');
  expect(document.querySelectorAll('[data-candidate-values] li')).toHaveLength(5);
  await click('Trace selected candidate');expect(state().traceMode).toBe(true);expect(state().traceX).toBeCloseTo(-1);
  expect(state()._analysisContext.expressions).toEqual(['x^2-1','0']);
 });
 it('hides inspection and export when parameters change and refreshes their provenance on Analyze',async()=>{
  mathEngine();let update;const tool=loadTool('stem_lab/stem_tool_graphcalc.js','graphCalc');
  function App(){const [state,setState]=React.useState({graphCalc:{funcs:[{expr:'a*x',color:'#2563eb'},{expr:'1',color:'#b91c1c'}],sliderA:2}});update=setState;return tool.render(makeCtx({toolData:state,setToolData:setState}));}
  root=ReactDOMClient.createRoot(document.getElementById('root'));await React.act(()=>root.render(React.createElement(App)));
  const run=async()=>{await React.act(()=>[...document.querySelectorAll('button')].find(el=>el.textContent.includes('Analyze')).click());};
  await run();await input('[data-candidate-inspector] select','intersection-0');
  expect(document.querySelector('[data-candidate-values]').textContent).toContain('f2(x)');
  await React.act(()=>update(prev=>({graphCalc:{...prev.graphCalc,sliderA:3}})));
  expect(document.querySelector('[data-candidate-inspector]')).toBeNull();
  await run();expect(document.querySelector('[data-candidate-inspector] select').value).toBe('');
 });
});
