// @vitest-environment jsdom
import {afterEach,beforeEach,describe,expect,it,vi} from 'vitest';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {resolve} from 'node:path';
import {transformSync} from '@babel/core';
const require=createRequire(import.meta.url);
const React=require(resolve('desktop/web-app/node_modules/react'));
const {createRoot}=require(resolve('desktop/web-app/node_modules/react-dom/client'));
const {act,Simulate}=require(resolve('desktop/web-app/node_modules/react-dom/test-utils'));
const read=file=>readFileSync(file,'utf8').replace(/\r\n/g,'\n');
const source=read('word_sounds_setup_source.jsx'),host=read('AlloFlowANTI.txt');
const between=(text,start,end)=>{const a=text.indexOf(start),b=text.indexOf(end,a+start.length);if(a<0||b<a)throw Error('Missing production boundary '+start);return text.slice(a,b);};
const icons=[...new Set([...source.matchAll(/<([A-Z]\w*)\b|icon:\s*([A-Z]\w*)/g)].map(match=>match[1]||match[2]))]
 .filter(name=>!new RegExp('(?:function|const) '+name+'\\b').test(source));
const compiled=transformSync(source,{configFile:false,babelrc:false,plugins:['@babel/plugin-transform-react-jsx']}).code;
const Generator=new Function('React','warnLog','debugLog','getWordSoundsString','loadProbeBanks',...icons,
 compiled+'\nreturn WordSoundsGenerator;')(React,()=>{},()=>{},(_t,key)=>key,()=>{},...icons.map(()=>()=>null));
const generatorHost=between(host,'<WordSoundsGenerator key=','onShowReview={(reviewedWords)');
const callback=(name,text=generatorHost)=>between(text,name+'={','\n').replace(name+'={','').replace(/\}\s*$/,'');
const closeDashboard=host.match(/const handleCloseDashboard = useCallback\(\(\) => setActiveView\('input'\), \[\]\);/)[0];
const mountCondition=host.match(/\{([^\n]*activeView === 'word-sounds-generator' \|\| wsGeneratorMinimized\)) && \(/)[1];
// Full production generator and exact host lifecycle callbacks/retained mount.
const Host=new Function('React','Generator',`
 const {useCallback}=React;
 return function Host({props,capture}){
  const {isTeacherMode}=props, isWordSoundsMode=!!props.playerOpen;
  const [activeView,setActiveView]=React.useState('word-sounds-generator');
  const [wsGeneratorMinimized,setWsGeneratorMinimized]=React.useState(false);
  ${closeDashboard}
  const onMinimize=${callback('onMinimize')},onExpand=${callback('onExpand')},onClose=${callback('onClose')};
  capture({activeView,wsGeneratorMinimized,reopen:()=>setActiveView('word-sounds-generator')});
  return (${mountCondition})?React.createElement(Generator,{...props,onMinimize,onExpand,onClose}):null;
 };
`)(React,Generator);
const clip=()=>{const bytes=Buffer.alloc(68);bytes.write('RIFF');bytes.write('WAVE',8);return 'data:audio/wav;base64,'+bytes.toString('base64');};
let root,container,props,state;
const mount=async()=>act(async()=>root.render(React.createElement(Host,{props,capture:value=>{state=value;}})));
const input=()=>container.querySelector('#ws-probe-student');
const click=async selector=>{const button=typeof selector==='string'?container.querySelector(selector):selector;expect(button).toBeTruthy();await act(async()=>button.click());};
const start=()=>[...container.querySelectorAll('button')].find(button=>button.textContent.trim()==='Start Activity');
const changeLearner=async name=>act(async()=>Simulate.change(input(),{target:{value:name}}));
const deferTts=()=>{
 let release;const pending=new Promise(resolve=>{release=resolve;});const signals=[];
 props.callTTS=vi.fn(async(text,_voice,_speed,options)=>{
  options?.onResolvedProfile?.({provider:'kokoro',resolvedVoice:'af_heart',language:'English'});
  if(text==='cat'){signals.push(options.signal);return pending;}return clip();
 });
 return {signals,release:()=>release(clip())};
};
beforeEach(()=>{
 vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT',true);window.AlloModules={};window.WORD_FAMILY_PRESETS={};window.SIGHT_WORD_PRESETS={};
 container=document.createElement('div');document.body.appendChild(container);root=createRoot(container);
 props={glossaryTerms:[],preloadedWords:[{word:'cat',targetWord:'cat',phonemes:['k','a','t']}],
  isTeacherMode:true,isProbeMode:false,probeActivity:'counting',selectedVoice:'af_heart',wordSoundsLanguage:'English',gradeLevel:'K',t:key=>key,ttsSpeed:0.5,
  syllableReviewSession:{key:1,setupDraft:{sessionType:'assessment',probeStudent:'Learner A',probeActivitySel:'counting',includeGlossary:false}},onStartGame:vi.fn()};
});
afterEach(()=>{act(()=>root.unmount());container.remove();vi.unstubAllGlobals();});

describe('prepared word sources',()=>{
 it('keeps the prepared words until the teacher explicitly adds glossary terms',async()=>{
  props.glossaryTerms=[{term:'cat'},{term:'sun'}];
  props.syllableReviewSession={key:1};
  await mount();
  const check=()=>container.querySelector('[data-help-key="ws_gen_src_glossary"] input');
  const selected=()=>[...props.syllableReviewSession.selection].sort();
  expect(selected()).toEqual(['cat']);
  expect(check().checked).toBe(false);
  await click(check());
  expect(selected()).toEqual(['cat','sun']);
  await click(check());
  expect(selected()).toEqual(['cat']);
 });

 it.each([true,false])('still uses the glossary for a new list or explicit draft (new=%s)',async fresh=>{
  props.glossaryTerms=[{term:'sun'}];
  props.syllableReviewSession=fresh?{key:1}:{key:1,setupDraft:{includeGlossary:true}};
  if(fresh) props.preloadedWords=[];
  await mount();
  expect(props.syllableReviewSession.selection.has('sun')).toBe(true);
  expect(props.syllableReviewSession.selection.has('cat')).toBe(!fresh);
 });
});

describe('setup learner contract during preparation',()=>{
 it.each([
  [false,{},0.85],
  [false,{wordSoundsTtsSpeed:1.25},0.85],
  [true,{wordSoundsTtsSpeed:1},1],
  [true,{ttsSpeed:0.65},0.65],
 ])('uses the practice default only for new lessons (reopened=%s, config=%j)',async(reopened,config,rate)=>{
  props.syllableReviewSession.setupDraft.sessionType='practice';
  if(!reopened) props.preloadedWords=[];
  props.preparedSessionConfig=config;
  props.ttsSpeed=1;
  await mount();
  expect(Number(container.querySelector('[data-ws-lesson-speed]').value)).toBe(rate);
 });
 it('starts practice at the teacher speed and keeps the choice in the lesson draft',async()=>{
  props.syllableReviewSession.setupDraft.sessionType='practice';
  props.preparedSessionConfig={wordSoundsTtsSpeed:0.85};
  window.AlloModules.WordSoundsPhonemes={lookup:()=>[]};
  props.syllableReviewSession.setupDraft.imageVisibilityMode='off';
  await mount();
  const slider=container.querySelector('[data-ws-lesson-speed]');
  expect(slider.value).toBe('0.85');
  await act(async()=>Simulate.change(slider,{target:{value:'0.7'}}));
  expect(props.syllableReviewSession.setupDraft.lessonSpeed).toBe(0.7);
  const prepare=container.querySelector('[data-ws-setup-start-btn]');
  expect(prepare.disabled,container.querySelector('#ws-start-blocked-bar').textContent).toBe(false);
  await click(prepare);
  await act(async()=>vi.waitFor(()=>expect(props.onStartGame).toHaveBeenCalledOnce(),{timeout:3000}));
  expect(props.onStartGame.mock.calls[0]?.[5]).toMatchObject({wordSoundsTtsSpeed:0.7,ttsSpeed:0.7});
 });
 it.each(['Learner A',''])('locks the confirmed learner %j until the pending run completes',async learner=>{
  props.syllableReviewSession.setupDraft.probeStudent=learner;const pending=deferTts();await mount();
  await click(start());expect(pending.signals).toHaveLength(1);expect(input().disabled).toBe(true);
  // A synthetic event also exercises the callback guard, independently of
  // the browser's native disabled-input protection.
  await changeLearner('Learner B');expect(input().value).toBe(learner);
  expect(props.syllableReviewSession.setupDraft.probeStudent).toBe(learner);
  expect(container.textContent).not.toContain('record for Learner B');
  await act(async()=>pending.release());
  expect(props.onStartGame).toHaveBeenCalledTimes(1);
  const [, , , ,probe,config]=props.onStartGame.mock.calls[0];
  expect(probe.student).toBe(learner||null);expect(config.learnerId).toBe(learner||null);
  expect(config).toMatchObject({wordSoundsTtsSpeed:0.5,ttsSpeed:0.5});
 });

 it('accepts a learner change before preparing and emits that same learner',async()=>{
  const pending=deferTts();await mount();expect(input().disabled).toBe(false);
  await changeLearner('Learner B');await click(start());await act(async()=>pending.release());
  expect(props.onStartGame.mock.calls[0][4].student).toBe('Learner B');
  expect(props.onStartGame.mock.calls[0][5].learnerId).toBe('Learner B');
 });

 it('cancels the pending run when closed and unlocks the retained draft on reopen',async()=>{
  const pending=deferTts();await mount();await click(start());
  await click('[data-help-key="ws_gen_close"]');expect(pending.signals[0].aborted).toBe(true);
  expect(container.querySelector('[role="dialog"]')).toBeNull();
  await act(async()=>pending.release());expect(props.onStartGame).not.toHaveBeenCalled();
  await act(async()=>state.reopen());expect(input().disabled).toBe(false);
  await changeLearner('Learner B');expect(input().value).toBe('Learner B');
 });
});

describe('minimized setup ownership',()=>{
 it.each(['student','player'])('removes the tile and cancels pending preparation before %s access',async target=>{
  const pending=deferTts();await mount();await click(start());await click('[data-help-key="ws_gen_minimize"]');
  expect(pending.signals[0].aborted).toBe(false);
  if(target==='student') props.isTeacherMode=false;
  else props.playerOpen=true;
  await mount();
  expect(container.children).toHaveLength(0);
  expect(pending.signals[0].aborted).toBe(true);
  await act(async()=>pending.release());expect(props.onStartGame).not.toHaveBeenCalled();
 });
 it('removes the floating tile when its close control is used',async()=>{
  await mount();await click('[data-help-key="ws_gen_minimize"]');
  expect(state.wsGeneratorMinimized).toBe(true);expect(state.activeView).toBe('output');
  await click('button[aria-label="Close Word Sounds setup"]');
  expect(state.wsGeneratorMinimized).toBe(false);expect(state.activeView).toBe('input');
  expect(container.children).toHaveLength(0);
 });

 it('closes a minimized pending run without allowing its late preparation to launch',async()=>{
  const pending=deferTts();await mount();await click(start());await click('[data-help-key="ws_gen_minimize"]');
  await click('button[aria-label="Close Word Sounds setup"]');
  expect(pending.signals[0].aborted).toBe(true);expect(state.wsGeneratorMinimized).toBe(false);
  await act(async()=>pending.release());expect(props.onStartGame).not.toHaveBeenCalled();expect(container.children).toHaveLength(0);
 });
});

describe('Word Sounds voice choice', () => {
  it('keeps the app voice if an earlier Kokoro download finishes after a reset', async () => {
    props.isCanvasEnv = true;
    props.selectedVoice = 'Puck';
    const pending = [];
    const previousLoader = window.__loadKokoroTTS;
    window.__loadKokoroTTS = () => new Promise(resolve => pending.push(resolve));
    try {
      await mount();
      const byName = name => [...container.querySelectorAll('button')].find(button => button.textContent.trim() === name);
      await click(byName('Use Kokoro Voice'));
      await click(byName('Use Kokoro Voice'));
      await act(async () => pending[1](true));
      await click(byName('Use app voice'));
      await act(async () => pending[0](true));
      expect(container.querySelector('[data-word-sounds-recording-voice]').textContent).toContain('Puck (app voice)');
      expect(props.syllableReviewSession.setupDraft.packVoice).toBe('');
    } finally { window.__loadKokoroTTS = previousLoader; }
  });
  it('clears only the pack override and prepares new clips with the latest app voice', async () => {
    props.selectedVoice = 'Kore';
    props.syllableReviewSession.setupDraft.packVoice = 'af_heart';
    props.callTTS = vi.fn(async () => clip());
    await mount();
    const voiceRow = () => container.querySelector('[data-word-sounds-recording-voice]');
    expect(voiceRow().textContent).toContain('af_heart (Word Sounds only)');
    props.selectedVoice = 'Puck';
    await mount();
    expect(voiceRow().textContent).toContain('af_heart');
    await click(voiceRow().querySelector('button'));
    expect(props.syllableReviewSession.setupDraft.packVoice).toBe('');
    expect(voiceRow().textContent).toContain('Puck (app voice)');
    props.selectedVoice = 'Aoede';
    await mount();
    expect(voiceRow().textContent).toContain('Aoede (app voice)');
    await click(start());
    expect(props.callTTS.mock.calls.length).toBeGreaterThan(0);
    expect(props.callTTS.mock.calls.every(([, voice]) => voice === 'Aoede')).toBe(true);
  });
});
