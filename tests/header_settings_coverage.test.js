import { describe, it, expect, beforeAll, afterAll, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import vm from 'node:vm';
import { parse } from '@babel/parser';
const require=createRequire(import.meta.url);
const React=require('../desktop/web-app/node_modules/react');
const { createRoot }=require('../desktop/web-app/node_modules/react-dom/client');
const { act }=React;
const app=readFileSync('AlloFlowANTI.txt','utf8');
const header=readFileSync('view_header_source.jsx','utf8');
const previousActEnvironment=globalThis.IS_REACT_ACT_ENVIRONMENT;
beforeAll(()=>{globalThis.IS_REACT_ACT_ENVIRONMENT=true;});
afterAll(()=>{globalThis.IS_REACT_ACT_ENVIRONMENT=previousActEnvironment;});
const roots=[];
afterEach(async()=>{for(const {root,node}of roots.splice(0)){await act(async()=>root.unmount());node.remove();}});
function block(source,start,end){const a=source.indexOf(start),b=source.indexOf(end,a);if(a<0||b<0)throw Error('Missing source block '+start);return source.slice(a,b);}
function line(needle){const value=app.split('\n').find(l=>l.includes(needle));if(!value)throw Error('Missing host line '+needle);return value;}
function preferenceHarness(storage){
  const code=block(app,'const SETTINGS_INITIAL_STATE =','const ADV_INITIAL_STATE =');
  const bindings=[line('const [settingsState, settingsDispatch]'),line('const { isProjectSettingsOpen, theme,'),line('const setTheme ='),line("safeSetItem('allo_theme', theme)"),line('const [focusMode, setFocusMode]'),line("safeSetItem('allo_bionic_reading'")].join('\n');
  const toggle=block(app,'  const toggleTheme = () => {','  window.AlloToggleTheme');
  return new Function('React','safeGetItem','safeSetItem',`${code}\nconst {useReducer,useState,useEffect}=React; return function Preferences(){${bindings}\n${toggle}\nreturn React.createElement('div',null,React.createElement('output',{id:'theme'},theme),React.createElement('button',{id:'cycle',onClick:toggleTheme},'Cycle'),React.createElement('button',{id:'twice',onClick:()=>{toggleTheme();toggleTheme();}},'Cycle twice'),React.createElement('button',{id:'literal',onClick:()=>setTheme('contrast')},'Contrast'),React.createElement('button',{id:'bionic','aria-pressed':focusMode,onClick:()=>setFocusMode(previous=>!previous)},'Bionic'));}`)(React,k=>storage.get(k)??null,(k,v)=>storage.set(k,String(v)));
}
async function mount(Component){const node=document.createElement('div');document.body.appendChild(node);const root=createRoot(node);roots.push({root,node});await act(async()=>root.render(React.createElement(Component)));return {root,node};}
async function unmount(mounted){await act(async()=>mounted.root.unmount());mounted.node.remove();roots.splice(roots.findIndex(value=>value.root===mounted.root),1);}
async function click(node,selector){await act(async()=>node.querySelector(selector).click());}
const elements=[];
function walk(node){if(!node||typeof node!=='object')return;if(node.type==='JSXElement')elements.push(node);for(const value of Object.values(node)){if(Array.isArray(value))value.forEach(walk);else if(value&&typeof value==='object')walk(value);}}
walk(parse(header,{sourceType:'script',plugins:['jsx']}));
function element(attribute,value){const result=elements.find(node=>node.openingElement.attributes.some(a=>a.name?.name===attribute&&a.value?.value===value));if(!result)throw Error('Missing header control '+value);return result;}
function attributeValue(node,name,scope){const attr=node.openingElement.attributes.find(a=>a.name?.name===name);if(!attr)throw Error('Missing attribute '+name);if(attr.value?.type==='StringLiteral')return attr.value.value;return vm.runInNewContext('('+header.slice(attr.value.expression.start,attr.value.expression.end)+')',scope);}
const settle=()=>new Promise(resolve=>setTimeout(resolve,0));
// 2026-12-14: 47369aed58 sends the header's voice and audio-setting toasts through its own tr(key, fallback, params).
// The sliced handlers get the real one, bound to the same stub t.
const headerTr=t=>vm.runInNewContext(block(header,'  const tr = (key, fallback, params) => {','  const chooseVoiceInputEngine = ')+';tr',{t});

describe('header settings resolved state and coverage',()=>{
  it('persists the actual cycled theme and restores it after reload',async()=>{
    const storage=new Map();const first=await mount(preferenceHarness(storage));
    await click(first.node,'#cycle');expect(first.node.querySelector('#theme').textContent).toBe('dark');expect(storage.get('allo_theme')).toBe('dark');
    await unmount(first);const second=await mount(preferenceHarness(storage));expect(second.node.querySelector('#theme').textContent).toBe('dark');
    await click(second.node,'#cycle');expect(storage.get('allo_theme')).toBe('contrast');
    await click(second.node,'#cycle');expect(storage.get('allo_theme')).toBe('light');
  });
  it('restores the latest theme when the same component remounts without a script reload',async()=>{
    const storage=new Map();const Component=preferenceHarness(storage);const first=await mount(Component);
    await click(first.node,'#cycle');await unmount(first);
    const second=await mount(Component);expect(second.node.querySelector('#theme').textContent).toBe('dark');expect(storage.get('allo_theme')).toBe('dark');
  });
  it('preserves reducer batching and literal selections without serializing callbacks',async()=>{
    const storage=new Map();const {node}=await mount(preferenceHarness(storage));
    await click(node,'#twice');expect(node.querySelector('#theme').textContent).toBe('contrast');expect(storage.get('allo_theme')).toBe('contrast');
    await click(node,'#cycle');await click(node,'#literal');expect(storage.get('allo_theme')).toBe('contrast');
  });
  it('restores Bionic choice and persists both toggle directions',async()=>{
    const storage=new Map();const first=await mount(preferenceHarness(storage));
    expect(first.node.querySelector('#bionic').getAttribute('aria-pressed')).toBe('false');
    await click(first.node,'#bionic');expect(storage.get('allo_bionic_reading')).toBe('1');
    await unmount(first);const second=await mount(preferenceHarness(storage));expect(second.node.querySelector('#bionic').getAttribute('aria-pressed')).toBe('true');
    await click(second.node,'#bionic');expect(storage.get('allo_bionic_reading')).toBe('0');
  });
  it('rejects invalid stored themes and Bionic values',async()=>{
    const storage=new Map([['allo_theme','previous => next'],['allo_bionic_reading','garbage']]);const {node}=await mount(preferenceHarness(storage));
    expect(node.querySelector('#theme').textContent).toBe('light');expect(node.querySelector('#bionic').getAttribute('aria-pressed')).toBe('false');
  });
  it('exposes the actual Bionic and motion toggle states rather than icon-only cues',()=>{
    for(const [key,variable]of [['header_settings_text_bionic','focusMode'],['header_settings_anim','disableAnimations'],['header_bot_toggle','isBotVisible']]){
      const control=element('data-help-key',key);for(const value of [true,false])expect(attributeValue(control,'aria-pressed',{[variable]:value})).toBe(value);
    }
    expect(attributeValue(element('data-help-key','header_settings_anim'),'aria-describedby',{})).toBe('header-motion-scope');
  });
  it('includes the selected app theme in its accessible name',()=>{
    const t=key=>key==='a11y.theme_toggle'?'Theme':'Overlay';
    expect(attributeValue(element('data-help-key','header_settings_theme'),'aria-label',{t,selectedAppThemeLabel:'High Contrast'})).toContain('High Contrast');
  });
  // 2026-11-29: the expanded header's Palette button cycled the same overlay the Text
  // settings radios set. One control remains: the radios (pick a tint, both layouts).
  it('has ONE colour overlay control: the Text settings radios, not a cycling header button',()=>{
    expect(header).not.toContain('data-help-key="header_settings_overlay"');
    expect(header).not.toContain('onClick={toggleOverlay}');
    expect(header).toContain('header-color-overlay-desc');
  });
  it('describes the existing reset scope and preserves font family/Bionic choices',()=>{
    const writes=[];const reset=block(app,'  const resetFontSize = () => {','  const getRows =');
    const run=vm.runInNewContext(`(()=>{${reset};return resetFontSize;})()`,Object.fromEntries(['setBaseFontSize','setSliderFontSize','setLineHeight','setLetterSpacing','setSelectedFont','setFocusMode'].map(key=>[key,value=>writes.push([key,value])])));
    run();expect(writes).toEqual([['setBaseFontSize',16],['setSliderFontSize',16],['setLineHeight',1.6],['setLetterSpacing',0]]);
    const resetControl=element('data-help-key','header_settings_text_reset');expect(header.slice(resetControl.start,resetControl.end)).toContain('Reset size & spacing');
  });
});

describe('header on-device voice setup recovery',()=>{
  // The picker and "Get the voice" share startKokoroVoiceDownload; run the real one in the same scope.
  const download=block(header,'const startKokoroVoiceDownload = () => {','  // With no engine loaded');
  // The picker's onChange now goes through the component's chooseOutputVoice, which reads the Piper choices derived just above it.
  // Run those real definitions too, with the real hasEnglishVoiceLanguage / spokenPreviewLanguage derivations the download gate reads.
  // Host state is stubbed in setup: an English lesson (voiceLanguages), no Piper pick, the request counter ref and the picker setter.
  const voiceLanguage=block(header,'  const hasEnglishVoiceLanguage = ','  let speechProvider = ');
  const voiceChoice=block(header,'  const piperVoiceOptions = ','  const readingPiperLabel = ')+block(header,'  const chooseOutputVoice = async (voice) => {','  const kokoroChoice = ');
  function setup(loader){const selected=[],toasts=[];const fakeWindow={__loadKokoroTTS:loader};const scope={window:fakeWindow,setSelectedVoice:v=>selected.push(v),setKokoroDownloading:()=>{},setKokoroSavedOnDevice:()=>{},canUseKokoroVoicePicker:true,KOKORO_VOICES:[{id:'af_heart'}],kokoroCapability:{isIOS:false},addToast:(text,type)=>toasts.push({text,type}),t:()=>null,tr:headerTr(()=>null),voiceText:(_k,fallback)=>fallback||'',studentDeviceVoiceOnly:false,activePiper:null,voiceLanguages:[{code:'en',label:'English',locale:'en-US'}],piperSelectionRef:{current:0},piperPicker:null,setPiperPicker:()=>{}};scope.startKokoroVoiceDownload=vm.runInNewContext(voiceLanguage+download+';startKokoroVoiceDownload',scope);scope.chooseOutputVoice=vm.runInNewContext(voiceChoice+';chooseOutputVoice',scope);const callback=attributeValue(element('id','header-spoken-output-voice'),'onChange',scope);return {fakeWindow,selected,toasts,choose:()=>callback({target:{value:'af_heart'}})};}
  it.each(['reject','throw','false'])('clears setup flags and permits retry after %s',async(mode)=>{
    let count=0;const s=setup(()=>{count++;if(mode==='throw')throw Error('unavailable');return mode==='reject'?Promise.reject(Error('unavailable')):Promise.resolve(false);});
    s.choose();await settle();expect(s.fakeWindow.__kokoroTTSDownloading).toBe(false);expect(s.fakeWindow.__kokoroLoadUserInitiated).toBe(false);expect(s.toasts.at(-1).type).toBe('error');
    s.choose();await settle();expect(count).toBe(2);
  });
  it('shares a pending download and reports successful completion',async()=>{
    let finish,count=0;const s=setup(()=>{count++;return new Promise(resolve=>finish=resolve);});s.choose();s.choose();await settle();expect(count).toBe(1);expect(s.selected).toEqual(['af_heart','af_heart']);expect(s.fakeWindow.__kokoroTTSDownloading).toBe(true);
    finish(true);await settle();expect(s.fakeWindow.__kokoroTTSDownloading).toBe(false);expect(s.toasts.at(-1).type).toBe('success');
  });
});


describe('header browser fallback persistence',()=>{
  function setup(config,fail=false){const toasts=[];let saved=config;const _hdrSafeJsonObject=raw=>{try{const parsed=JSON.parse(raw||'{}');return parsed&&typeof parsed==='object'&&!Array.isArray(parsed)?parsed:{};}catch{return {};}};const callback=attributeValue(element('id','header-browser-voice-fallback'),'onChange',{_hdrSafeJsonObject,localStorage:{getItem:()=>JSON.stringify(saved),setItem:(key,value)=>{if(fail)throw Error('storage unavailable');expect(key).toBe('alloflow_ai_config');saved=JSON.parse(value);}},addToast:(text,type)=>toasts.push({text,type}),t:()=>null,tr:headerTr(()=>null)});return {callback,toasts,read:()=>saved};}
  it.each([true,false])('saves fallback=%s without dropping the selected provider',requested=>{const state=setup({ttsProvider:'kokoro',browserTtsFallback:!requested});const input={checked:requested};state.callback({currentTarget:input});expect(state.read()).toEqual({ttsProvider:'kokoro',browserTtsFallback:requested});expect(input.checked).toBe(requested);expect(state.toasts).toHaveLength(0);});
  it.each([true,false])('restores the visible choice if fallback=%s cannot be saved',requested=>{const state=setup({ttsProvider:'gemini',browserTtsFallback:!requested},true);const input={checked:requested};state.callback({currentTarget:input});expect(input.checked).toBe(!requested);expect(state.read().browserTtsFallback).toBe(!requested);expect(state.toasts.at(-1).type).toBe('error');});
});

// With no Kokoro engine loaded, the panel used to say nothing while another voice read
// aloud. It now says whether the model is saved here (it wakes on first use) or missing,
// and offers the download (10-29).
describe('header Kokoro model status when no engine is loaded', () => {
  const withAttr = (name) => { const node = elements.find(n => n.openingElement.attributes.some(a => a.name?.name === name)); if (!node) throw Error('Missing header control ' + name); return node; };
  const status = (fakeWindow, kokoroSavedOnDevice, kokoroDownloading = false) => attributeValue(withAttr('data-kokoro-model-status'), 'data-kokoro-model-status', { window: fakeWindow, kokoroSavedOnDevice, kokoroDownloading });
  it('names each state', () => {
    expect(status({ _kokoroTTS: { ready: true } }, null)).toBe('ready');
    expect(status({ _kokoroTTS: { ready: false } }, null), 'an idle loader still allows a retry').toBe('missing');
    expect(status({ __kokoroTTSDownloading: true }, false)).toBe('preparing');
    expect(status({}, true)).toBe('saved');
    expect(status({}, false)).toBe('missing');
    expect(status({}, null), 'unknown reads as missing, never as ready').toBe('missing');
  });
  it('"Get the voice" starts the same consented download as choosing the voice', () => {
    let started = 0, reset = null;
    const onClick = attributeValue(withAttr('data-kokoro-get-voice'), 'onClick', { startKokoroVoiceDownload: () => { started++; }, setKokoroSavedOnDevice: (v) => { reset = v; } });
    onClick();
    expect(started).toBe(1);
    expect(reset, 're-renders into the preparing state').toBe(null);
  });
  it('checks the device copy only while the voice panel is open', () => {
    const effect = block(header, 'const [kokoroSavedOnDevice, setKokoroSavedOnDevice] = React.useState(null);', '  // Called, never mounted');
    expect(effect).toContain('if (!showVoiceSettings || window._kokoroTTS?.ready) return undefined;');
    expect(effect).toContain('}, [showVoiceSettings, selectedVoice]);');
  });
});

describe('header color overlay beside Reading Theme', () => {
  it('each option writes through the shared reading settings', () => {
    const calls = [];
    for (const id of ['none', 'blue', 'peach', 'yellow']) {
      const onChange = attributeValue(element('name', 'header-color-overlay'), 'onChange', { id, window: { __alloReadingSettings: { set: (p) => calls.push(p) } } });
      onChange();
    }
    expect(calls).toEqual([{ colorOverlay: 'none' }, { colorOverlay: 'blue' }, { colorOverlay: 'peach' }, { colorOverlay: 'yellow' }]);
  });
  it('says what the overlay does, next to the theme', () => {
    const panel = block(header, "{t('settings.reading_theme') || '🎨 Reading Theme'}", 'onClick={toggleSingleKeyShortcuts}');
    expect(panel).toContain("t('reading_settings.overlay_desc')");
    expect(panel).toContain('aria-describedby="header-color-overlay-desc"');
  });
});
