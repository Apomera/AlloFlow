import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
// Host files (ANTI, its mirror, App.jsx) come back with the code moved out of them (host_handlers_source.jsx,
// allo_command_context_source.js, CDN view sources) put back; every other file reads unchanged.
import { readFileSync, hostHandlerBody } from './helpers/host_source.js';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { loadAlloModule } from './setup.js';
const require = createRequire(import.meta.url);
let React, createRoot, act, root, host, Frames, ImageView;
const noop = () => {};
beforeAll(() => {
  React = require(resolve('desktop/web-app/node_modules/react'));
  ({ createRoot } = require(resolve('desktop/web-app/node_modules/react-dom/client')));
  ({ act } = require(resolve('desktop/web-app/node_modules/react-dom/test-utils')));
  global.React = window.React = React;
  global.IS_REACT_ACT_ENVIRONMENT = true;
  window.AlloIcons = new Proxy({}, { get: () => () => null });
  loadAlloModule('view_sentence_frames_module.js');
  loadAlloModule('view_image_module.js');
  loadAlloModule('export_handlers_module.js');
  Frames = window.AlloModules.SentenceFramesView;
  ImageView = window.AlloModules.ImageView;
});
afterEach(() => { if (root) act(() => root.unmount()); host?.remove(); root = null; host = null; vi.restoreAllMocks(); vi.unstubAllGlobals(); });
function mount(Component, props) {
  host = document.createElement('div'); document.body.appendChild(host); root = createRoot(host);
  const render = next => act(() => root.render(React.createElement(Component, next)));
  render(props); return render;
}
const paragraph = { id: 'frame-1', type: 'sentence-frames', data: { mode: 'paragraph', text: 'The cause is [cause] and the effect is [effect].' } };
const answers = { 'paragraph-1': 'rain', 'paragraph-3': 'flooding' };
const frameProps = overrides => ({ t: key => ({'status.saved':'Saved','status.saving':'Saving','common.retry':'Try again'})[key] || '', generatedContent: paragraph, studentResponses: { 'frame-1': answers }, gradingSession: {isOpen:false}, isTeacherMode:false, studentWorkStatus:'idle', handleStudentInput:noop, renderFormattedText:text=>text, ...overrides });

describe('paragraph scaffold handoffs use persisted blank identities', () => {
  it('displays existing answers and assembles both in the right position', () => {
    mount(Frames, frameProps());
    expect([...host.querySelectorAll('input[type=text]')].map(input=>input.value)).toEqual(['rain','flooding']);
    expect(Frames.serializeParagraph(paragraph.data.text, answers)).toBe('The cause is rain and the effect is flooding.');
    expect(Frames.isParagraphComplete(paragraph.data.text, answers)).toBe(true);
    expect(Frames.isParagraphComplete(paragraph.data.text, {'paragraph-1':'rain'})).toBe(false);
  });
  it('handles leading/adjacent/trailing blanks and whitespace-only answers', () => {
    expect(Frames.serializeParagraph('[first][second]', {'paragraph-1':'One','paragraph-3':'Two'})).toBe('OneTwo');
    expect(Frames.serializeParagraph('Because [reason]', {'paragraph-1':'  '})).toBe('Because _____');
    expect(Frames.isParagraphComplete('No blanks', {})).toBe(false);
  });
  it('runs the actual host feedback handoff with two previously saved answers', () => {
    const source = readFileSync('AlloFlowANTI.txt','utf8');
    const start = source.indexOf('  const launchGradingSession = () => {');
    const end = source.indexOf('  const submitGradingSession',start);
    let session;
    // The handler (host_handlers_source.jsx) now also reads gradingSession so a relaunch keeps an open draft; none is open here.
    // 2026-11-17: the launcher first asks _canUseScaffoldAi (a teacher always may) and words its notice with _scaffoldTr;
    // both are module-private helpers of host_handlers_source.jsx, read here in host spelling.
    const helpers = hostHandlerBody('_canUseScaffoldAi') + '\n' + hostHandlerBody('_scaffoldTr') + '\n';
    const run = new Function('window','generatedContent','studentResponses','setGradingSession','gradingSession','isTeacherMode','callGemini','t','addToast','getArtifactResponseId',helpers+source.slice(start,end)+'\nreturn launchGradingSession;')(window,paragraph,{'frame-1':answers},value=>session=value,null,true,null,k=>k,()=>{},item=>item?.id);
    run(); expect(session.draftText).toBe('The cause is rain and the effect is flooding.');
  });
  it('reports failed saving truthfully and makes retry available', () => {
    const retry = vi.fn(); mount(Frames, frameProps({studentWorkStatus:'error',onRetrySave:retry}));
    const status = [...host.querySelectorAll('[role=status]')].find(el => !el.hasAttribute('data-scaffolds-progress') && !el.classList.contains('sr-only'));
    expect(status.textContent).toContain('could not be saved');
    expect(status.textContent).not.toContain('Saved');
    act(()=>status.querySelector('button').click()); expect(retry).toHaveBeenCalledOnce();
  });
});

describe('single-image replacement is owned by the resource', () => {
  const original = {id:'image-a',type:'image',data:{imageUrl:'data:image/png;base64,b2xk',altText:'Old diagram',altSource:'author',altHash:'old-hash',decorative:false,prompt:'Diagram'}};
  function props(resource,onUpdateResource) {return {t:()=>'',generatedContent:resource,isTeacherMode:true,leveledTextLanguage:'English',singleImageFileRef:React.createRef(),onUpdateResource,imageRefinementInput:'',addToast:noop};}
  it('round-trips original image metadata and clears stale alt text on upload', () => {
    const uploaded = ImageView.replaceSingleImage(original,'data:image/png;base64,bmV3');
    expect(uploaded.data.imageUrl).toContain('bmV3'); expect(uploaded.data.altText).toBe('');
    const restored = ImageView.restoreSingleImage(JSON.parse(JSON.stringify(uploaded)));
    expect(restored.data.imageUrl).toBe(original.data.imageUrl); expect(restored.data.altText).toBe('Old diagram');
    expect(restored.data.originalImage).toBeUndefined();
    expect(ImageView.replaceSingleImage(uploaded,'data:image/png;base64,dHdv').data.originalImage.imageUrl).toBe(original.data.imageUrl);
  });
  it('persists an asynchronous upload to its originating image even after navigation', () => {
    let reader;
    vi.stubGlobal('FileReader',class {constructor(){reader=this;} readAsDataURL() {}});
    const other = {id:'image-b',type:'image',data:{imageUrl:'data:image/png;base64,b3RoZXI=',prompt:'Other'}};
    let history = [original,other], current = original;
    const update = vi.fn((id,updater)=>{history=history.map(item=>item.id===id?updater(item):item);if(current.id===id)current=updater(current);return true;});
    const render = mount(ImageView,props(current,update));
    const input = host.querySelector('input[type=file]');
    Object.defineProperty(input,'files',{value:[new File(['new'],'new.png',{type:'image/png'})],configurable:true});
    act(()=>input.dispatchEvent(new Event('change',{bubbles:true})));
    current=other; render(props(current,update));
    act(()=>reader.onload({target:{result:'data:image/png;base64,bmV3'}}));
    expect(update.mock.calls[0][0]).toBe('image-a');
    expect(history[0].data.imageUrl).toBe('data:image/png;base64,bmV3'); expect(current.data.imageUrl).toBe(other.data.imageUrl);
    render(props(history[0],update));
    expect(host.querySelector('img').src).toBe(history[0].data.imageUrl);
    expect(JSON.parse(JSON.stringify(history))[0].data.imageUrl).toBe('data:image/png;base64,bmV3');
    act(()=>host.querySelector('button[aria-label="Restore AI image"]').click());
    expect(history[0].data.imageUrl).toBe(original.data.imageUrl);
  });
});

describe('Read This Page accepts current and legacy scaffold shapes',()=>{
  it.each([
    [[{frame:'Legacy starter'}],'Legacy starter'],
    [{mode:'list',items:[{text:'Current starter'}],rubric:'Check your evidence.'},'Current starter'],
    [{mode:'paragraph',text:'I know [idea] because [reason].'},'I know [idea] because [reason].']
  ])('narrates the scaffold text instead of a zero-frame heading', (data,expected)=>{
    const items=window.AlloModules.ExportHandlers.getReadableContent({activeView:'sentence-frames',generatedContent:{type:'sentence-frames',data}});
    expect(items.some(item=>item.type==='text' && item.text.includes(expected))).toBe(true);
  });
});


describe('scaffold response fields expose their question context', () => {
  it('names paragraph blanks with their position and prompt even after completion', () => {
    mount(Frames, frameProps({ t: key => key }));
    expect([...host.querySelectorAll('input[type=text]')].map(input => input.getAttribute('aria-label')))
      .toEqual(['Student response 1: cause', 'Student response 2: effect']);
  });
  it('associates each list response with its visible scaffold and distinct number', () => {
    mount(Frames, frameProps({
      generatedContent: { id: 'list-1', type: 'sentence-frames', data: { mode: 'list', items: [{text:'My claim is...'}, {text:'The evidence shows...'}] } },
      t: key => key === 'scaffolds.student_response' ? 'Your response' : ''
    }));
    const inputs = [...host.querySelectorAll('textarea')];
    expect(inputs.map(input => input.getAttribute('aria-label'))).toEqual(['Your response 1', 'Your response 2']);
    expect(inputs.map(input => document.getElementById(input.getAttribute('aria-describedby'))?.textContent))
      .toEqual(['My claim is...', 'The evidence shows...']);
  });
});

describe('image descriptions protect author edits while AI is pending', () => {
  const original = { id:'alt-a', type:'image', data:{ imageUrl:'data:image/png;base64,b2xk', altText:'Initial description', altSource:'author', altHash:'initial-hash', decorative:false, prompt:'A plant diagram' } };
  let field;
  function deferred() { let resolve, reject; const promise = new Promise((yes,no) => { resolve=yes; reject=no; }); return { promise, resolve, reject }; }
  function setupDraft(draft) {
    field = null;
    let current = structuredClone(original);
    let history = [current];
    const addToast = vi.fn();
    window.AlloModules.AltText = { hashImage: url => 'hash:' + url, draftAlts: vi.fn(() => draft.promise) };
    window.AlloModules.ImageAltField = props => { field=props; return null; };
    window.callGeminiVision = vi.fn();
    const update = vi.fn((id, updater) => {
      history=history.map(item=>item.id===id?updater(item):item);
      if(current.id===id) current=updater(current);
      return true;
    });
    const props = () => ({t:key=>key,generatedContent:current,isTeacherMode:true,leveledTextLanguage:'English',singleImageFileRef:React.createRef(),onUpdateResource:update,imageRefinementInput:'',addToast});
    const render=mount(ImageView,props());
    return { addToast, update, current:()=>current, history:()=>history,
      render:()=>render(props()),
      edit:patch=>{current={...current,data:{...current.data,...patch}};history=history.map(item=>item.id===current.id?current:item);render(props());},
      navigate:resource=>{current=resource;history.push(resource);render(props());}
    };
  }
  afterEach(() => {
    delete window.AlloModules.AltText;
    delete window.AlloModules.ImageAltField;
    delete window.callGeminiVision;
  });
  const result = [{alt:'AI plant description',source:'vision',decorative:false}];
  it('saves an uncontested generated description and releases busy state', async () => {
    const draft=deferred(), state=setupDraft(draft);
    let pending; act(()=>{pending=field.onRegenerate();});
    expect(field.busy).toBe(true);
    await act(async()=>{draft.resolve(result);await pending;});
    state.render();
    expect(state.current().data.altText).toBe('AI plant description');
    expect(state.history()[0].data.altText).toBe('AI plant description');
    expect(field.busy).toBe(false);
  });
  it.each([
    ['description',{altText:'Teacher revision',altSource:'author'}],
    ['decorative choice',{decorative:true}],
    ['image',{imageUrl:'data:image/png;base64,bmV3'}],
    ['prompt',{prompt:'The roots, not the leaves'}]
  ])('preserves a newer %s', async (_name,patch) => {
    const draft=deferred(), state=setupDraft(draft);
    let pending;act(()=>{pending=field.onRegenerate();});
    state.edit(patch);
    await act(async()=>{draft.resolve(result);await pending;});
    expect(state.current().data).toEqual({...original.data,...patch});
    expect(state.history()[0].data).toEqual({...original.data,...patch});
  });
  it('lets another image generate while an old draft is pending without clearing its busy state', async () => {
    const first=deferred(), second=deferred(), state=setupDraft(first);
    let pendingFirst,pendingSecond;act(()=>{pendingFirst=field.onRegenerate();});
    state.navigate({id:'alt-b',type:'image',data:{imageUrl:'data:image/png;base64,dHdv',altText:'Second description',prompt:'A rock'}});
    expect(field.busy).toBe(false);
    window.AlloModules.AltText.draftAlts.mockImplementationOnce(()=>second.promise);
    act(()=>{pendingSecond=field.onRegenerate();});
    await act(async()=>{first.resolve(result);await pendingFirst;});
    expect(field.busy).toBe(true);
    expect(state.history()[0].data.altText).toBe('Initial description');
    await act(async()=>{second.resolve([{alt:'Rock description',source:'vision',decorative:false}]);await pendingSecond;});
    expect(state.current().data.altText).toBe('Rock description');
    expect(field.busy).toBe(false);
  });
  it('reports generation failure and allows a new attempt', async () => {
    const draft=deferred(), state=setupDraft(draft);
    let pending;act(()=>{pending=field.onRegenerate();});
    await act(async()=>{draft.reject(new Error('Provider unavailable'));await pending;});
    expect(field.busy).toBe(false);
    expect(state.addToast).toHaveBeenCalledWith('The image description could not be generated. Try again or write a description.','error');
    expect(state.current().data.altText).toBe('Initial description');
    window.AlloModules.AltText.draftAlts.mockResolvedValueOnce(result);
    await act(async()=>{await field.onRegenerate();});
    expect(state.current().data.altText).toBe('AI plant description');
  });
  it('discards a draft if the view unmounts', async () => {
    const draft=deferred(), state=setupDraft(draft);
    let pending;act(()=>{pending=field.onRegenerate();});
    act(()=>root.unmount());root=null;
    await act(async()=>{draft.resolve(result);await pending;});
    expect(state.update).not.toHaveBeenCalled();
  });
});
