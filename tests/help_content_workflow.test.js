import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { indexOfOrThrow, sliceBetween } from './helpers/anchored_slice.js';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { parseExpression } from '@babel/parser';
import { loadAlloModule } from './setup.js';
const require=createRequire(import.meta.url);
const helpSource=readFileSync('help_strings.js','utf8');
const help=new Function('return ('+helpSource+')')();
const ui=JSON.parse(readFileSync('ui_strings.js','utf8'));
const shell=readFileSync('AlloFlowANTI.txt','utf8');
const t=(key,options)=>key.split('.').reduce((value,part)=>value?.[part],ui)||options?.defaultValue||'';
let React,createRoot,act,Guided,Directions,root,host,helpHandler;
beforeAll(()=>{
 React=require(resolve('desktop/web-app/node_modules/react'));
 ({createRoot}=require(resolve('desktop/web-app/node_modules/react-dom/client')));
 ({act}=require(resolve('desktop/web-app/node_modules/react-dom/test-utils')));
 global.React=window.React=React;global.IS_REACT_ACT_ENVIRONMENT=true;
 loadAlloModule('view_spotlight_tour_module.js');
 loadAlloModule('view_guided_mode_banner_module.js');loadAlloModule('view_directions_composer_module.js');
 Guided=window.AlloModules.GuidedModeBanner.GuidedModeBanner;Directions=window.AlloModules.DirectionsComposer.DirectionsComposerView;
});
afterEach(()=>{if(helpHandler)document.removeEventListener('click',helpHandler,true);helpHandler=null;if(root)act(()=>root.unmount());host?.remove();root=host=null;localStorage.clear();});
function mount(View,props){host=document.createElement('div');document.body.appendChild(host);root=createRoot(host);act(()=>root.render(React.createElement(View,props)));}
function helpMode(){
 const show=vi.fn();helpHandler=new Function('t','_helpLookup','showSpotlight','schedule',`const _tourRuntime=window.AlloModules.TourRuntime,isTeacherMode=true,DOM_TO_TOOL_ID_MAP={},currentUiLanguage='English',tourSteps=[];const warnLog=()=>{},setExpandedTools=()=>{};${sliceBetween(shell,'    const describe = target => {',"    document.addEventListener('click', handleHelpClick, true);")}return handleHelpClick;`)(t,key=>help[key],show,fn=>{fn();return 1;});
 document.addEventListener('click',helpHandler,true);return show;
}
function guided(extra={}){
 const next=vi.fn(),input=vi.fn();const steps=[{id:'source-input',label:'Source',action:'Add source text'},{id:'analysis',label:'Analysis',action:'Analyze the text'},{id:'faq',label:'Questions'}];
 mount(Guided,{GUIDED_STEPS:steps,allGuidedSteps:steps,GUIDED_TOUR_MAP:{},guidedStep:1,guidedCompletedIds:['analysis'],guidedSkippedIds:[],guidedCreatedHistoryIds:[],history:[],tourSteps:[],inputText:'A source passage.',t,handleExitGuidedMode:vi.fn(),handleGuidedSkip:next,setGuidedStep:vi.fn(),setShowGuidedTip:vi.fn(),toggleGuidedStepId:vi.fn(),getDefaultTitle:x=>x,markGuidedStepDone:vi.fn(),setInputText:input,...extra});return {next,input};
}
function directions(){
 const draft=vi.fn(),add=vi.fn(),Icon=()=>React.createElement('span');
 mount(Directions,{ArrowRight:Icon,ClipboardList:Icon,Sparkles:Icon,X:Icon,_alloDirectionsGoalResources:[],_alloGoalOptionsForResource:()=>[],_alloStationStyle:()=>({}),_mbDirectionsChoiceDraftChoices:[],_mbDirectionsChoicePreviewItems:[],_mbDirectionsChoiceReady:false,_mbDirectionsChoiceStaleCount:0,addDirectionsToPack:add,deriveDirectionsDraft:draft,directionsDeriving:false,generateUUID:()=> 'goal',mbDirectionsDraft:{title:'Reading assignment',body:'Read and explain.',objectives:[],choiceBoard:{enabled:false,choices:[]}},setMbDirectionsDraft:vi.fn(),setShowDirectionsChoicePreview:vi.fn(),setShowDirectionsComposer:vi.fn(),showDirectionsChoicePreview:false,t});return {draft,add};
}
describe('Help catalog integrity and classroom workflow coverage',()=>{
 it('has no shadowed duplicate definitions or empty help text',()=>{
  const keys=parseExpression(helpSource).properties.map(p=>p.key.name||p.key.value);
  expect(new Set(keys).size).toBe(keys.length);
  expect(Object.values(help).every(text=>typeof text==='string'&&text.trim())).toBe(true);
 });
 it.each(['view_guided_mode_banner_source.jsx','view_directions_composer_source.jsx','view_export_preview_source.jsx'])('defines the literal help anchors in %s',file=>{
  const keys=[...readFileSync(file,'utf8').matchAll(/data-help-key="([^"]+)"/g)].map(m=>m[1]);expect(keys.length).toBeGreaterThan(0);
  for(const key of keys)expect(typeof (ui.help_mode?.[key]||help[key]),key).toBe('string');
 });
 it('describes directions drafting and saving instead of claiming this is tool documentation',()=>{
  expect(help.tool_directions).toContain('Assignment Directions');expect(help.tool_directions).toContain('Draft for me');expect(help.tool_directions).toContain('Add to pack');expect(help.tool_directions).not.toContain('short directions for the tool');
 });
 it('distinguishes print output and learner preview from completed delivery',()=>{
  expect(help.doc_builder_export_action).toContain('browser');expect(help.export_pdf).toContain('print window');expect(help.guided_learner_preview).toContain('does not create an export');expect(help.export_ims).not.toContain('most reliable');
 });
});
describe('Help Mode on real classroom controls',()=>{
 it('shows specific Customize help rather than its enclosing banner and does not open the picker',()=>{
  guided();const show=helpMode(),button=host.querySelector('[data-help-key="guided_customize"]');
  act(()=>button.querySelector('span').click());
  expect(show).toHaveBeenCalledWith(button,'Customize included steps',help.guided_customize);
  expect(button.getAttribute('aria-expanded')).toBe('false');expect(host.querySelector('#guided-step-picker')).toBeNull();
 });
 it('explains Next without advancing, then permits normal navigation after Help Mode ends',()=>{
  // Analysis counts as done only with a check of this exact passage, not a saved completion flag.
  const check={id:'check-1',type:'analysis',data:{originalText:'A source passage.',readingLevel:{range:'Grade 4-5'},concepts:['a']}};
  const h=guided({history:[check]}),show=helpMode(),button=host.querySelector('[data-help-key="guided_next_step"]');
  act(()=>button.click());expect(show).toHaveBeenCalledWith(button,'Continue to the next step',help.guided_next_step);expect(h.next).not.toHaveBeenCalled();
  document.removeEventListener('click',helpHandler,true);helpHandler=null;act(()=>button.click());expect(h.next).toHaveBeenCalledWith(false);
 });
 it('explains the sample without replacing source text',()=>{
  const h=guided({guidedStep:0,guidedCompletedIds:[],inputText:''}),show=helpMode(),button=host.querySelector('[data-help-key="guided_example_source"]');
  act(()=>button.click());expect(show).toHaveBeenCalledWith(button,'Try a sample passage',help.guided_example_source);expect(h.input).not.toHaveBeenCalled();
 });
 it.each([['directions_draft','Draft directions from the lesson','draft'],['directions_add_pack','Add reviewed directions to the pack','add']])('explains %s without triggering the action', (key,title,action)=>{
  const h=directions(),show=helpMode(),button=host.querySelector('[data-help-key="'+key+'"]');act(()=>button.click());expect(show).toHaveBeenCalledWith(button,title,help[key]);expect(h[action]).not.toHaveBeenCalled();
  document.removeEventListener('click',helpHandler,true);helpHandler=null;act(()=>button.click());expect(h[action]).toHaveBeenCalledTimes(1);
 });
 it('gives field-specific due-label help inside the composer',()=>{
  directions();const show=helpMode(),input=host.querySelector('[data-help-key="directions_due"]');act(()=>input.click());expect(show).toHaveBeenCalledWith(input,'Due label',help.directions_due);
 });
});

// Exercise the actual host effects with a deferred first request.
describe('Help Mode before Spotlight is ready', () => {
  const start = indexOfOrThrow(shell, '  const _tourRuntime =');
  const end = indexOfOrThrow(shell, '  // Announce help mode', { from: start });
  const styles = shell.match(/useEffect\(\(\) => \{\n    if \(isHelpMode && _tourRuntime\)[^\n]*\n  \}, .*;/)[0];
  function fixture() {
    const show = vi.fn(), action = vi.fn(), toast = vi.fn();
    let resolve, reject;
    const pending = new Promise((ok, fail) => { resolve = ok; reject = fail; });
    const scope = { AlloModules: {}, __alloEnsureLazyModule: () => pending };
    const View = new Function('window', 'React', 'showSpotlight', 'addToast', 't', `
      return function Help({active}) {
        const {useEffect,useRef,useState}=React;
        const [,setTourOverlayTick]=useState(0), [enabled,setIsHelpMode]=useState(true);
        const runTour=false, isSpotlightMode=false, isHelpMode=active && enabled, theme='contrast';
        const noop=()=>{}, setRunTour=noop, setCustomTourSteps=noop, setIsSpotlightMode=noop, setSpotlightMessage=noop;
        const DOM_TO_TOOL_ID_MAP={}, setExpandedTools=noop, tourSteps=[], isTeacherMode=true;
        const currentUiLanguage='English', warnLog=noop, _helpLookup=()=>'Hint';
        ${shell.slice(start,end)}
        ${styles}
        return null;
      }`)(scope, React, show, toast, t);
    mount(View, {active:true});
    host.innerHTML='<button>First</button><button>Last</button><button disabled>Disabled</button>';
    const [first,last,disabled] = host.querySelectorAll('button');
    first.onclick=last.onclick=action;
    return { first,last,disabled,show,action,toast,
      ready: () => act(async () => { scope.AlloModules.TourRuntime=window.AlloModules.TourRuntime; resolve(); }),
      fail: () => act(async () => { reject(new Error('offline')); }),
      close: () => act(() => root.render(React.createElement(View,{active:false}))) };
  }
  it('captures clicks immediately and describes only the last target once', async () => {
    const h=fixture();
    h.first.click(); h.last.click();
    expect(h.action).not.toHaveBeenCalled();
    await h.ready();
    expect(h.show).toHaveBeenCalledOnce();
    expect(h.show.mock.calls[0][0]).toBe(h.last);
    // 2026-12-14: Help Mode no longer enables disabled controls (cf737513fd, "Inspect pointer releases without
    // enabling them"). They stay disabled; a primary-button pointer release on one is what gets described.
    const release = () => h.disabled.dispatchEvent(new MouseEvent('pointerup', { bubbles: true, cancelable: true, button: 0 }));
    expect(h.disabled.disabled).toBe(true);
    release();
    expect(h.show).toHaveBeenCalledTimes(2);
    expect(h.show.mock.calls[1][0]).toBe(h.disabled);
    h.close();
    expect(h.disabled.disabled).toBe(true);
    release();
    expect(h.show).toHaveBeenCalledTimes(2);
    expect(document.getElementById('help-mode-styles')).toBeNull();
    h.first.click();
    expect(h.action).toHaveBeenCalledOnce();
  });
  it('discards pending help on exit', async () => {
    const h=fixture();
    h.first.click(); h.close(); await h.ready();
    expect(h.show).not.toHaveBeenCalled();
    expect(h.disabled.disabled).toBe(true);
  });
  it('releases click capture after failure', async () => {
    const h=fixture();
    h.first.click(); await h.fail(); h.first.click();
    expect(h.toast).toHaveBeenCalledOnce();
    expect(h.action).toHaveBeenCalledOnce();
    expect(h.show).not.toHaveBeenCalled();
  });
});
