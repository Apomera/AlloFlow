import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { readFileSync } from 'node:fs';
import { React, baseProps, setupSymbolStudio } from './helpers/symbol_studio_harness.js';

const require = createRequire(import.meta.url);
const { createRoot } = require(resolve(process.cwd(), 'desktop/web-app/node_modules/react-dom/client'));
const { act } = React;
let Studio, I, host, root, props, saved, notify;
const put = (key, data) => localStorage.setItem(key, JSON.stringify(data));
const stored = (key) => JSON.parse(localStorage.getItem(key) || '[]');
const by = (name) => host.querySelector('[aria-label="' + name + '"]');
const all = (selector) => Array.from(host.querySelectorAll(selector));
const cells = () => all('[data-board-cell-id]');
const step = async (fn) => act(async () => { fn(); for (let i = 0; i < 36; i++) await Promise.resolve(); });
async function click(name) {
  const el = typeof name === 'string' ? by(name) : name;
  expect(el, String(name)).toBeTruthy(); expect(el.disabled, String(name)).not.toBe(true);
  await step(() => el.click());
}
async function input(name, value) {
  const el = by(name); expect(el, name).toBeTruthy();
  await step(() => {
    Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), 'value').set.call(el, value);
    el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
  });
}
const word = (label, extra = {}) => ({ id: label || 'gap', label, image: null, category: 'other', ...extra });
function board() {
  const words = [word('Help', { spokenText: 'Please help me' }), word('Stop'), word('Pineapple', { hidden: true }),
    word('', { isSpacer: true }), word('Animals', { linkToPageId: 'animals' })];
  return { id: 'daily', title: 'Familiar', cols: 2, pinCoreRow: true, words, pages: [
    { id: 'home', title: 'Home', cols: 2, words },
    { id: 'animals', title: 'Animals', cols: 2, words: [word('Dog'), word('Cat')] }
  ] };
}
async function mount(extra = {}) {
  const draftStorage = {
    read: async (id) => saved.get(id) || null,
    write: async (id, data) => {
      const record = { version: 1, profileId: id, updatedAt: Date.now(), payload: I.normalizeSymbolStudioDraftPayload(data) };
      saved.set(id, record); return record;
    },
    remove: async (id) => saved.delete(id)
  };
  props = baseProps({ initialTab: 'board', onCallGemini: null, onCallImagen: null, onCallGeminiImageEdit: null, onCallTTS: null, addToast: notify, draftStorage, ...extra });
  root = createRoot(host); await step(() => root.render(React.createElement(Studio, props)));
}
beforeAll(() => {
  Studio = setupSymbolStudio().SymbolStudio; I = window.AlloModules.SymbolStudioInternals;
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
});
beforeEach(() => {
  localStorage.clear(); saved = new Map(); notify = vi.fn();
  put('alloStudentProfiles', [{ id: 'a', name: 'Alpha' }, { id: 'b', name: 'Beta' }]); put('alloActiveProfileId', 'a');
  host = document.createElement('div'); document.body.append(host);
});
afterEach(async () => {
  if (root) await step(() => root.unmount()); root = null; host.remove();
  I.clearCustomSymbolPacksMemory(); vi.restoreAllMocks(); localStorage.clear();
});

const byText = (label, parent = host) => [...parent.querySelectorAll('button')].find(node => node.textContent.trim() === label);
const decision = label => click(byText(label, document.querySelector('[data-symbol-studio-dialog]')));
const keyEvent = (element, key, shiftKey = false) => step(() => element.dispatchEvent(
  new KeyboardEvent('keydown', { bubbles: true, key, code: key, cancelable: true, shiftKey })));
const validPhoto = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/qS8AAAAASUVORK5CYII=';
function quickBoard(mode) {
  const edited = [word(mode + ' & first', { image: validPhoto }), word(mode + ' last')];
  const data = {
    choice: { cbItems: edited, cbCount: 2, cbSelected: edited[1].id },
    firstthen: {ftFirstLabel:edited[0].label, ftFirstImage: validPhoto, ftThenLabel:edited[1].label},
    token: {tokenLabel:edited[0].label,tokenRewardLabel:edited[1].label,tokenTotal:5,tokenEarned:2},
    calming: {cmItems:edited}, sensory:{snItems:edited}, askme:{amItems:edited},
    bodycheck:{bcItems:edited,bcPainLevel:4},transition:{twItems:edited,twStep:1}
  }[mode];
  return { id: 'q-'+mode, mode, language: 'fr', title: 'Ready '+mode, data };
}
describe('One Quick Board for the learner, print, export and live class', () => {
  it.each(['firstthen','choice','token','calming','sensory','askme','bodycheck','transition'])('keeps edited content, focus and behavior for %s', async mode => {
    put('alloSymbolQuickBoards__a',[quickBoard(mode)]);
    const push = vi.fn(async () => {});
    await mount({initialTab:'quickboards',liveSession:{ active:true,push }});
    await click('Toggle saved Quick Boards'); await click('Load saved Quick Board Ready '+mode);
    const opener=by('Present Quick Board full screen for student'); opener.focus(); await click(opener);
    const player=host.querySelector('[data-qb-present-overlay]');
    expect(player).toBeTruthy(); expect(player.lang).toBe('fr');
    expect(player.contains(document.activeElement)).toBe(true);
    expect(opener.closest('[inert]')).toBeTruthy();
    const visible = () => [...player.querySelectorAll('.sq-card:not([hidden])')];
    if(mode==='transition') {
      expect(visible().map(n=>n.textContent)).toEqual(['transition last']);
      await click(byText('Back',player)); expect(visible()[0].textContent).toContain(mode+' & first');
    } else {
      expect(visible()[0].textContent).toContain(mode+' & first');
      expect(visible()[1].textContent).toContain(mode+' last');
    }
    if (mode==='choice') expect(visible()[1].getAttribute('aria-pressed')).toBe('true');
    if (mode==='token') {
      expect(all('.sq-star[aria-pressed=true]')).toHaveLength(2);
      await click(all('.sq-star')[3]); expect(all('.sq-star[aria-pressed=true]')).toHaveLength(4);
    }
    if(mode==='bodycheck') {
      expect(all('.sq-level')).toHaveLength(10); expect(all('.sq-level')[3].getAttribute('aria-pressed')).toBe('true');
      await click(all('.sq-level')[7]); expect(all('.sq-level')[7].getAttribute('aria-pressed')).toBe('true');
    }
    await click(visible()[0]);
    if(mode!=='token' && mode!=='transition') expect(visible()[0].getAttribute('aria-pressed')).toBe('true');
    const buttons=[...player.querySelectorAll('button:not([hidden]):not([disabled])')];
    buttons.at(-1).focus(); await keyEvent(document.activeElement,'Tab'); expect(document.activeElement===buttons[0]).toBe(true);
    await keyEvent(document.activeElement,'Tab',true);expect(document.activeElement===buttons.at(-1)).toBe(true);
    await keyEvent(document.activeElement,'Escape'); expect(!!host.querySelector('[data-qb-present-overlay]')).toBe(false);
    expect(document.activeElement===opener).toBe(true);expect(!!opener.closest('[inert]')).toBe(false);
    await click('Push Quick Board to student screens');await decision('Send to student screens');
    const payload=push.mock.calls[0][0];
    expect(payload.board.quick.mode).toBe(mode);expect(payload.board.locale).toBe('fr');
    expect(payload.pages[0].cells.map(c=>c.displayLabel)).toEqual([mode+' & first', mode+' last']);
    if(mode==='bodycheck')expect(payload.board.quick.state.level).toBe(8);
    if(mode==='transition')expect(payload.board.quick.state.step).toBe(0);
    await click('Save Quick Board'); const entry=stored('alloSymbolQuickBoards__a')[0];
    const model=I.quickBoardModel(entry);
    expect(model.items.map(x=>x.label)).toEqual([mode+' & first',mode+' last']);
    expect(model.items.map(x=>x.voice)).toEqual(payload.pages[0].cells.map(x=>x.vocalLabel));
    const html=I.quickPaper(model,I.quickPlayerStrings((k,f)=>f),'');
    expect(html).toContain(mode+' &amp; first');expect(html).toContain(mode+' last');expect(html).not.toMatch(/tap|placeholder/i);
    if(mode==='bodycheck') expect(html).toContain('No pain');
    if(mode!=='token') expect(html).toContain(validPhoto);
  });
  it('rejects unknown types, empty boards and unnamed choices and reviews partial First-Then boards', async () => {
    expect(I.quickBoardModel({mode:'aboutme',data:{twItems:[word('wrong')]}})).toBeNull();
    const row=quickBoard('choice');row.data.cbItems[0].label=' ';
    expect(I.quickBoardModel(row).incomplete).toBe(true);
    await mount({initialTab:'quickboards'});await click('Present Quick Board full screen for student');
    expect(!!host.querySelector('[data-qb-present-overlay]')).toBe(false);expect(notify.mock.calls.flat().join(' ')).toMatch(/label/i);
  });
  it('uses manual single-switch movement, pause and selection without touching covered controls',async()=>{
    put('alloSymbolAccess__a',{mode:'scan',manual:true,scanPattern:'linear'});
    await mount({initialTab:'quickboards'});await click('Calming Corner Quick Board mode');
    await click('Present Quick Board full screen for student');
    const player=host.querySelector('[data-qb-present-overlay]');
    expect(player.querySelector('[data-scanning]').textContent).toContain('Take deep breaths');
    await keyEvent(player,'ArrowRight');await keyEvent(player,'Enter');
    expect(player.querySelector('[aria-pressed=true]').textContent).toContain('Count to 10');
    await keyEvent(player,'p');expect(player.querySelector('[data-scanning]')).toBeNull();
    await keyEvent(player,'p');expect(!!player.querySelector('[data-scanning]')).toBe(true);
  });
});

describe('Evidence that can be traced to a learner and date', () => {
  it('keeps suggestions, draft defaults and wishes out of a new learner’s activity', async () => {
    put('alloGardenWishSeeds', [{ id: 'wish', label: 'Birthday', profileId: 'a' }]);
    await mount({ initialTab: 'garden' });
    expect(host.textContent).toContain('44 suggested words');
    expect(all('[data-count]').map(el => el.textContent.trim()[0])).toEqual(['0', '0', '0', '0', '0']);
    expect(all('.st-words button')).toHaveLength(0);
    expect(host.textContent).toContain('No activity recorded yet');
    expect(window.AlloModules.GardenBridge.getVocabulary()).toEqual([]);
  });
  it('excludes masked words, spacers, navigation and wrong owners and still allows a visible copy', () => {
    const a = board();
    a.pages[1].words.push(word('Dog'), word('Cat', {spokenText:'I want my cat',image:validPhoto}));
    const source = { owner:'a', boards:[a,{id:'b1',profileId:'b',words:[word('Secret')]}] };
    const out = I.preparedStudioWords(source);
    expect(out.words.map(item=>item.displayLabel)).toEqual(['Help','Stop','Dog','Cat']);
    expect(out.omitted).toMatchObject({ hidden:1,navigation:1,empty:1,duplicate:1,picture:1 });
    expect(out.words.at(-1).choices).toHaveLength(2);
    expect(out.words.at(-1).choices.at(-1)).toMatchObject({ image:null,review:true,spokenText:'I want my cat' });
    put('alloSymbolBoards__a',source.boards);
    expect(window.AlloModules.GardenBridge.getVocabulary().map(w=>w.label)).toEqual(['Help','Stop','Dog','Cat']);
    const copy = { id:'open',words:[word('Pineapple',{image:validPhoto,reviewStatus:'approved'})] };
    expect(I.preparedStudioWords({ ...source,boards:[a,copy] }).words.at(-1)).toMatchObject({displayLabel:'Pineapple',image:validPhoto});
  });
  it('filters event dates inside sessions, ignores previews, counts retries once and keeps goals manual', () => {
    const now=Date.now(), ts=new Date(now-1000).toISOString(), old=new Date(now-86400000*9).toISOString();
    const play = {kind:'practice',correct:true,id:'try',ts,label:'Dog'};
    const report = I.studioProgress({owner:'a',days:7,now,
      sessions:[{id:'s1', boardId:'daily',boardTitle:'Animals',date:old,entries:[{label:'Water'},{label:'I like dogs',displayLabel:'Dog',ts},{label:'__UTTERANCE__',length:1,ts}]},
        {date:ts,preview:true,entries:[{label:'Cat'}]}],
      log:[play,play,{...play,profileId:'b',id:'bad'}, {...play,preview:true,id:'demo'}, {...play,ts:old,id:'past'},
        {kind:'observation',label:'Dog',ts,id:'note',independent:true,note:'confidential'}],
      goals:[{id:'g',profileId:'a',trials:[{context:'manual',ts,success:true},{context:'manual',ts:old,success:false},{context:'auto',ts,success:true}]}]});
    expect(report).toMatchObject({selections:1,practice:1,correct:1,observations:1,independent:1,trials:1});
    expect(report.byWord.dog).toHaveLength(3);
    expect(report.byWord.dog[0]).toMatchObject({kind:'communication',session:'s1',source:'Animals',spoken:'I like dogs'});
    expect(report.metrics).toMatchObject({wordCounts:{dog:1},speechRequests:1});
    expect(report.goals[0].currentCount).toBe(1);
  });
  it('uses just one search result for a board and records a teacher observation in its own category', async () => {
    put('alloSymbolBoards__a',[board()]);
    await mount({ initialTab:'garden' });
    expect(all('.st-words button')).toHaveLength(4);
    expect(all('[data-count]').map(el => el.textContent.trim()[0])).toEqual(['4','0','0','0','0']);
    await input('Search','Dog');
    expect(all('.st-words button')).toHaveLength(1);
    await click('Build practice communication board from developing garden words');
    const message = document.querySelector('[data-symbol-studio-dialog]').textContent;
    expect(message).toContain('Dog'); expect(message).not.toMatch(/Animals|Pineapple|Cat/);
    await decision('Cancel');
    await click(all('.st-words button')[0]);
    await click(byText('Record an observation'));
    const level=host.querySelector('form select');
    await step(()=>{ level.value='independent';level.dispatchEvent(new Event('change',{bubbles:true})); });
    await click(byText('Save observation'));
    await click('Back');
    expect(all('[data-count]').map(el => el.textContent.trim()[0])).toEqual(['4','0','0','1','0']);
    expect(stored('alloSymbolPracticeLog__a')).toMatchObject([{kind:'observation',label:'Dog',independent:true}]);
    expect(localStorage.getItem('alloSymbolPracticeLog__b')).toBeNull();
  });
});

describe('Start Class library', () => {
  const open = async () => click(host.querySelector('.ss-start-class'));
  const action = name => click(byText(name));
  function setupItems() {
    put('alloSymbolQuickBoards__a',[quickBoard('firstthen')]);
    put('alloSymbolBoards__a',[board()]);
    put('alloSchedules__a',[{id:'sequence',title:'After school',items:[word('Meet'),word('Go home')]}]);
    put('alloSavedStories__a',[{id:'book',title:'My walk',pages:[{text:'We go outside.'},{text:'I can swing.'}]}]);
    put('alloActivitySets__a',[{id:'group',title:'Morning pack',boardIds:['daily'],scheduleIds:['sequence'],assetIds:[]}]);
  }
  it('opens the only saved Quick Board from Start Class and leaves the library accessible', async () => {
    put('alloSymbolQuickBoards__a',[quickBoard('firstthen')]);
    await mount(); await open();
    expect(host.querySelector('[data-qb-present-overlay]').textContent).toContain('firstthen & first');
    expect(stored('alloSymbolFavorites__a')[0].ref).toEqual({kind:'quick',id:'q-firstthen'});
    await click('Back to setup'); await action('Back to Studio'); await click(host.querySelector('.ss-open-saved'));
    expect(host.querySelector('[data-support]').textContent).toContain('Last used');
    await action('Back to Studio');
    expect(document.activeElement).toBe(host.querySelector('.ss-open-saved'));
  });
  it('orders pins ahead of recent work, scopes filters and pins, never indexes masked words', async () => {
    setupItems(); await mount(); await open();
    expect(all('[data-support]')).toHaveLength(5);
    await click('Pin · Ready firstthen'); await action('Back to Studio'); await open();
    expect(all('[data-support]')[0].dataset.support).toBe('quick:q-firstthen');
    await input('Search saved activities','pineapple'); expect(all('[data-support]')).toHaveLength(0);
    await input('Search saved activities','swing'); expect(all('[data-support]')[0].dataset.support).toBe('story:book');
    await input('Learner','b'); expect(all('[data-support]')).toHaveLength(0);
    expect(host.textContent).not.toContain('Ready firstthen');
    await action('Preview example'); await click('Back to setup');
    expect(localStorage.getItem('alloSymbolFavorites__b')).toBeNull();
    await input('Learner','a'); expect(all('[data-support]')).toHaveLength(5);
    await input('Filter activities','pinned'); expect(all('[data-support]')).toHaveLength(1);
  });
  it('returns to the story page, exact Quick Board and launch button after a private AAC preview', async () => {
    setupItems(); await mount(); await open();
    await click('Preview · My walk'); await action('Next'); await action('Communicate');
    await click(host.querySelector('[data-use-slot="0"]'));
    await click('Back to My walk');
    expect(host.querySelector('.st-page-text').textContent).toBe('I can swing.');
    await action('Back to setup');
    expect(document.activeElement).toBe(by('Preview · My walk'));
    await click('Preview · Ready firstthen');
    const tile = () => host.querySelector('.sq-body [data-ss-pick]');
    await click(tile()); const changed = tile().getAttribute('aria-pressed');
    await action('Communicate'); await click('Back to Ready firstthen');
    expect(tile().getAttribute('aria-pressed')).toBe(changed);
    await click('Back to setup');
    expect(document.activeElement).toBe(by('Preview · Ready firstthen'));
    for(const k of ['alloAACUsage','alloSymbolFavorites','alloSymbolPracticeLog','alloSymbolFamiliarity']) expect(localStorage.getItem(k+'__a')).toBeNull();
  });
  it('links a pack to a real sequence and board, leaves editor state alone and saves an actual selection once', async () => {
    setupItems(); await mount(); await input('New board cell word','Lunch'); await click('Add cell to board');
    await open(); await click('Start · Morning pack'); await action('After school');
    await action('Next'); await action('Communicate');
    await click(host.querySelector('[data-use-slot="0"]')); await click('Back to After school');
    expect(host.querySelector('.st-page-text').textContent).toBe('Go home');
    await action('Done'); expect(byText('Familiar')).toBeTruthy(); await action('Back to setup');
    expect(stored('alloAACUsage__a').a.sessions).toHaveLength(1);
    expect(stored('alloAACUsage__a').a.sessions[0]).toMatchObject({boardId:'daily',entries:[{label:'Please help me'}]});
    expect(stored('alloSymbolFavorites__a')[0].ref).toMatchObject({kind:'pack'});
    await action('Back to Studio'); expect(by('Remove Lunch from board')).toBeTruthy();
  });
  it('lets a teacher explicitly keep switch selections, without adding a practice answer', async () => {
    put('alloSymbolBoards__a',[board()]);put('alloSymbolAccess__a',{mode:'scan',manual:true});
    await mount(); await open(); await action('Start communication');
    await click(host.querySelector('[data-scan-page-row] button')); await action('Finish session'); await decision('Finish session');
    expect(localStorage.getItem('alloAACUsage__a')).toBeNull();
    await action('Save selections in Word Garden');
    expect(stored('alloAACUsage__a').a.sessions[0].entries).toHaveLength(1);
    expect(localStorage.getItem('alloSymbolPracticeLog__a')).toBeNull();
    expect(byText('Save selections in Word Garden')).toBeFalsy();
  });
});

const actOn = async label => click(byText(label));
const pictures = () => {
  const book=board();
  book.pages[1].words=['Cat','Dog','Bird'].map((label,i)=>word(label,{image:validPhoto,reviewStatus:'approved',spokenText:'See the '+label.toLowerCase(),language:i===1?'en-GB':'en'}));
  return book;
};
const savedSet = (book=pictures()) => {
  const entries=I.preparedStudioWords({owner:'a',boards:[book]}).entries.filter(c=>c.image);
  return {id:'pets',title:'Pets',profileId:'a',method:'match',words:entries.map(c=>I.practiceWord(c))};
};
describe('Practice with the same words, even with an empty bank',()=>{
  it('rechecks the chosen meaning, picture, page, language and approval before use',()=>{
    const b = pictures(), set = savedSet(b), twin = {...b,id:'another'};
    const ready = () => I.practiceResolved(set,I.practiceCatalog(I.preparedStudioWords({owner:'a',boards:[b,twin]})));
    expect(ready().issue).toBe('');
    expect(ready().list[1]).toMatchObject({label:'Dog',spokenText:'See the dog',image:validPhoto,language:'en-GB'});
    const dog = b.pages[1].words[1];
    for (const change of [{hidden:true},{linkToPageId:'home'},{isSpacer:true},{reviewStatus:'unreviewed'},{language:'fr'},{image:validPhoto+'a'},{spokenText:'Unrelated'},{translatedLabel:'Changed'}]) {
      b.pages[1].words[1] = {...dog,...change};
      expect(ready().issue,JSON.stringify(change)).toMatch(/review/i);
      expect(ready().list.map(w=>w.label)).toEqual(['Cat','Bird']);
    }
    b.pages[1].words[1] = dog;
    set.words[2]=set.words[1];
    expect(ready().list.map(w=>w.label)).toEqual(['Cat','Dog']);
    expect(ready().issue).not.toBe('');
  });
  it.each(['quest','search'])('can check a board page, preview and return via communication from %s without evidence',async tab=>{
    put('alloSymbolBoards__a',[pictures()]);
    await mount({initialTab:tab});await actOn('Practice these words');
    const field=by('Choose a board page or word list');
    await input(field.getAttribute('aria-label'),Array.from(field.options).find(o=>o.textContent.includes('/ Animals')).value);
    expect(all('[data-practice-option]').map(el=>el.dataset.practiceOption)).toEqual(['cat','dog','bird']);
    expect(host.querySelector('.st-pick-grid').textContent).not.toContain('Pineapple');
    await actOn('Add approved pictures (3)');await actOn('Review set');
    expect(byText(tab==='quest'?'Match pictures':'Listen and find').getAttribute('aria-pressed')).toBe('true');
    expect(host.querySelector('.st-pr-review [lang="en-GB"]').textContent).toBe('See the dog');
    await input('Practice set name','Find a pet');await actOn('Preview as learner');
    expect(all('.st-challenge button').map(el=>el.textContent)).toEqual(['Cat','Dog','Bird']);
    await click('Cat');await actOn('Next word');
    await actOn('Communicate');await click(host.querySelector('[data-use-slot="0"]')); await click('Back to Find a pet');
    expect(host.querySelector('[data-practice-round]').dataset.practiceRound).toBe('1');
    await actOn('Back to review');
    expect(by('Practice set name').value).toBe('Find a pet');
    for (const k of ['alloSymbolPracticeLog','alloSymbolFamiliarity','alloAACUsage','alloSymbolFavorites','alloSymbolPracticeSets'])
      expect(localStorage.getItem(k+'__a'),k).toBeNull();
  });
  it('keeps one answer per turn, positions and original speech, with separate communication',async()=>{
    put('alloSymbolBoards__a',[pictures()]);put('alloSymbolPracticeSets__a',[savedSet()]);
    await mount();await click(host.querySelector('.ss-start-class'));await click('Start · Pets');
    for(let i=0;i<3;i++){
      const expected = host.querySelector('.st-sample').alt;
      const button = by(expected);
      await step(()=>{button.click();button.click();});
      expect(stored('alloSymbolPracticeLog__a')).toHaveLength(i+1);
      expect(stored('alloSymbolPracticeLog__a').at(-1)).toMatchObject({kind:'practice',activityId:'pets',label:expected,correct:true,sourceWord:{id:'daily',pageId:'animals'}});
      if(i===1){
        await actOn('Communicate');await click(host.querySelector('[data-use-slot="0"]'));await click('Back to Pets');
        expect(host.textContent).toContain('That matches');
        expect(stored('alloSymbolPracticeLog__a')).toHaveLength(2);
        expect(stored('alloAACUsage__a').a.sessions).toHaveLength(1);
      }
      await actOn(i<2?'Next word':'Finish practice');
    }
    expect(host.textContent).toContain('Practice complete');
    expect(new Set(stored('alloSymbolPracticeLog__a').map(ev=>ev.label)).size).toBe(3);
    await actOn('Done'); await input('Learner','b');
    expect(host.textContent).not.toContain('Pets');expect(stored('alloSymbolPracticeLog__b')).toEqual([]);
  });
  it('requires review for unapproved pictures, uses only the chosen sense and protects saved sets',async()=>{
    const b=pictures();delete b.pages[1].words[1].reviewStatus;
    b.pages[0].words.push(word('Dog',{id:'option2',image:validPhoto,spokenText:'Hot dog',reviewStatus:'approved'}));
    put('alloSymbolBoards__a',[b]);
    await mount({initialTab:'quest'});await actOn('Practice these words');
    expect(byText('Review set').disabled).toBe(true);
    expect(host.textContent).toContain('Needs a picture');
    await actOn('Add approved pictures (2)');expect(byText('Review set').disabled).toBe(true);
    await click(all('[data-practice-option="dog"]').at(-1));
    await actOn('Review set'); expect(host.querySelector('.st-pr-review').textContent).not.toContain('Hot dog');
    await input('Practice set name','On the farm');await actOn('Save for Alpha');
    const row=stored('alloSymbolPracticeSets__a')[0];expect(row.words).toHaveLength(3);
    expect(row.words[2]).toMatchObject({reviewed:true,label:'Dog',spokenText:'See the dog'});
    expect(row.words[2].image).toBeUndefined();
    expect(stored('alloSymbolBoards__a')).toEqual([b]);
    await input('Practice set name','Reading together');await actOn('Update activity');await decision('Cancel');
    expect(stored('alloSymbolPracticeSets__a')).toEqual([row]);
    await actOn('Save a copy');expect(stored('alloSymbolPracticeSets__a')).toHaveLength(2);
    await actOn('New Sequence'); await actOn('New Story');
    expect(stored('alloSchedules__a')[0].items[2]).toMatchObject({label:'Dog',image:validPhoto,spokenText:'See the dog'});
    expect(stored('alloSavedStories__a')[0].pages[2]).toMatchObject({text:'See the dog',image:validPhoto});
  });
});
function readyLesson(steps,access) {
  put('alloSymbolBoards__a',[pictures()]);
  put('alloSymbolQuickBoards__a',[quickBoard('firstthen')]);
  put('alloSavedStories__a',[{id:'book',title:'My walk',pages:[{id:'a',text:'We go outside.'},{id:'b',text:'I can swing.'}]}]);
  put('alloSymbolPracticeSets__a',[savedSet()]);
  put('alloSymbolRoutines__a',[{id:'everyday',title:'After lunch',profileId:'a',talk:{kind:'board',id:'daily'},steps:steps ||
    [{kind:'quick',id:'q-firstthen'},{kind:'board',id:'daily'},{kind:'story',id:'book'},{kind:'practice',id:'pets'}]}]);
  if (access) put('alloSymbolAccess__a',access);
}
const startClass = () => click(host.querySelector('.ss-start-class'));
const remountClass = async () => { await step(()=>root.unmount());root=null;await mount();await startClass(); };
describe('One routine from first activity to teacher review',()=>{
  it('orders, pins and previews activities without creating learner activity or a resume place',async()=>{
    readyLesson();await mount();await startClass();await actOn('Make a routine');
    await input('Routine name','Morning class');
    for (const part of ['My walk','Pets','Familiar']) await click('Add '+part+' to routine');
    await click('Move earlier · Familiar · 3');
    await actOn('Save for Alpha');await actOn('Back to library');await click('Pin · Morning class');
    expect(all('[data-support]')[0].textContent).toContain('Morning class');
    const [entry] = stored('alloSymbolRoutines__a');
    expect(entry.steps.map(ref=>ref.id)).toEqual(['book','daily','pets']);
    await click('Preview · Morning class');await actOn('Next');
    await actOn('Communicate');await click(host.querySelector('[data-use-slot="0"]'));
    await click('Back to My walk');expect(host.querySelector('.st-page-text').textContent).toBe('I can swing.');
    await actOn('Next activity');await click(host.querySelector('[data-use-slot="0"]'));
    await actOn('Pause routine');await actOn('Skip activity');
    await click('Dog');await actOn('Finish routine');
    expect(host.textContent).toContain('Skipped');expect(host.textContent).toContain('Preview complete');
    await actOn('Done');expect(by('Resume · Morning class')).toBeNull();
    for(const k of ['alloAACUsage','alloSymbolPracticeLog','alloSymbolFamiliarity']) expect(localStorage.getItem(k+'__a')).toBeNull();
    expect(stored('alloSymbolFavorites__a')[0].last).toBeFalsy();
  });
  it('returns to the exact page and unanswered question across a reload and counts communication separately',async()=>{
    readyLesson();await mount();await startClass();await click('Start · After lunch');
    const tile = () => host.querySelector('.sq-body [data-ss-pick]');
    await click(tile());await actOn('Next activity');await click(host.querySelector('[data-use-slot="0"]'));
    await actOn('Pause routine');await actOn('Previous activity');
    expect(tile().getAttribute('aria-pressed')).toBe('true');
    await actOn('Next activity');await actOn('Next activity');await actOn('Next');await actOn('Pause routine');await actOn('Save place and exit');
    expect(by('Resume · After lunch')).toBeTruthy();
    const place = Object.keys(localStorage).find(k=>k.startsWith('alloSymbolClassPlace'));
    for (const value of ['Please help me','Help','I can swing.','image','data:']) expect(localStorage.getItem(place)).not.toContain(value);
    await input('Learner','b');expect(host.textContent).not.toContain('After lunch');
    await input('Learner','a');await remountClass();await click('Resume · After lunch');
    expect(host.querySelector('.st-page-text').textContent).toBe('I can swing.');
    await actOn('Done');await click(host.querySelector('.st-sample').alt);
    await actOn('Pause routine');await actOn('Save place and exit');await remountClass();await click('Resume · After lunch');
    expect(host.textContent).toContain('That matches');
    await actOn('Next word');const target=host.querySelector('.st-sample').alt;
    await actOn('Pause routine');await actOn('Save place and exit');await remountClass();await click('Resume · After lunch');
    expect(host.querySelector('.st-sample').alt).toBe(target);
    await click(target);await actOn('Next word');await click(host.querySelector('.st-sample').alt);await actOn('Finish practice');await actOn('Done');
    expect(host.textContent).not.toContain('Matches · 3');await actOn('Teacher review');
    expect(host.textContent).toContain('Matches · 3');expect(host.textContent).toContain('Communication selections · 1');
    expect(stored('alloSymbolPracticeLog__a')).toHaveLength(3);expect(localStorage.getItem(place)).toBeNull();
    await actOn('Review a home activity');await input('Activity for home','Try the three animals at playtime.');
    expect(all('[data-review-home] img')).toHaveLength(3);expect(by('Activity for home').value).toContain('playtime');
    await actOn('Done');expect(by('Start · After lunch')).toBeTruthy();
  });
  it('uses the selected switch board without logging its taps as scored practice',async()=>{
    readyLesson([{kind:'board',id:'daily'},{kind:'story',id:'book'}],{mode:'scan',manual:true});
    await mount();await startClass();await click('Start · After lunch');
    expect(host.querySelector('.ss-scan-player')).toBeTruthy();
    await click(host.querySelector('[data-scan-page-row] button'));await actOn('Next activity');
    await actOn('Pause routine');await actOn('Resume');await actOn('Finish routine');await actOn('Teacher review');
    expect(host.textContent).toContain('Communication selections · 1');
    expect(localStorage.getItem('alloAACUsage__a')).toBeNull();
    expect(localStorage.getItem('alloSymbolPracticeLog__a')).toBeNull();
  });
  it('requires repair when a source disappears and will not substitute another learner’s matching title',async()=>{
    readyLesson();put('alloSavedStories__a',[{id:'book',title:'Should never appear',profileId:'b',pages:[{text:'Other learner'}]}]);
    await mount();await startClass();expect(by('Start · After lunch').disabled).toBe(true);
    await click('Edit routine · After lunch');
    expect(host.textContent).toContain('Unavailable activity');
    expect(host.textContent).not.toContain('Should never appear');
    await click('Remove step · Unavailable activity · 3');
    await actOn('Update activity');await decision('Update activity');
    expect(stored('alloSymbolRoutines__a')[0].steps.map(s=>s.kind)).toEqual(['quick','board','practice']);
  });
});
describe('Classroom board choices and saved places', () => {
  const offer = 'Offer communication during this activity';
  const placeKey = 'alloSymbolClassPlace__a__everyday';
  const steps = [{kind:'story',id:'book'},{kind:'practice',id:'pets'}];
  function prepare() {
    readyLesson(steps);
    put('alloSymbolBoards__a',[pictures(),{id:'outside',title:'Outdoors',words:[word('Go outside')],cols:2}]);
  }
  async function pause() { await actOn('Pause routine'); await actOn('Save place and exit'); }
  it('returns to the same activity control after reviewing details in a filtered list', async () => {
    prepare(); await mount(); await startClass();
    await input('Search saved activities','after'); await input('Filter activities','routine');
    await click('Details for After lunch'); await actOn('Back to activities');
    expect(document.activeElement).toBe(by('Details for After lunch'));
    expect(by('Search saved activities').value).toBe('after');expect(by('Filter activities').value).toBe('routine');
    expect(all('[data-support]')).toHaveLength(1);
  });
  it('respects a temporary board and an explicit opt-out in a routine, isolated from other activities', async () => {
    prepare(); const original = stored('alloSymbolRoutines__a');
    await mount(); await startClass(); await click('Details for After lunch');
    await input(offer,'board:outside'); expect(by(offer).value).toBe('board:outside');
    await click('Details for My walk'); expect(by(offer).value).toBe('board:daily');
    await input(offer,'none'); await click('Preview · My walk');
    expect(byText('Communicate')).toBeFalsy(); await actOn('Back to setup');
    await click('Preview · After lunch'); await actOn('Communicate');
    expect(host.querySelector('[data-use-slot="0"]').textContent).toContain('Go outside');
    await click('Back to My walk'); await actOn('Pause routine'); await actOn('End preview');
    expect(localStorage.getItem(placeKey)).toBeNull();
    await click('Details for After lunch'); await input(offer,'none'); await actOn('Start activity');
    expect(byText('Communicate')).toBeFalsy(); await pause(); await remountClass();
    await click('Details for After lunch'); expect(by(offer).value).toBe('none');
    await actOn('Resume routine'); expect(byText('Communicate')).toBeFalsy(); await pause();
    await click('Details for After lunch'); await actOn('Use default board');
    expect(by(offer).value).toBe('board:daily');
    expect(stored('alloSymbolRoutines__a')).toEqual(original);
  });
  it('resumes through the editor, never loses a pause to preview, and stores only a board reference', async () => {
    prepare(); await mount(); await startClass(); await click('Details for After lunch');
    await input(offer,'board:outside'); await click('Start · After lunch'); await actOn('Next'); await pause();
    const place = localStorage.getItem(placeKey);
    expect(place).toContain('board:outside'); expect(place).not.toMatch(/Outdoors|Go outside|I can swing/);
    await remountClass(); await click('Edit routine · After lunch');
    await actOn('Preview routine'); expect(host.querySelector('.st-page-text').textContent).toBe('We go outside.');
    await actOn('Pause routine'); await actOn('End preview'); expect(localStorage.getItem(placeKey)).toBe(place);
    await actOn('Resume routine'); expect(host.querySelector('.st-page-text').textContent).toBe('I can swing.');
    await actOn('Communicate'); expect(host.querySelector('[data-use-slot="0"]').textContent).toContain('Go outside');
    await click('Back to My walk'); await pause(); await remountClass();
    await click('Resume · After lunch'); expect(host.querySelector('.st-page-text').textContent).toBe('I can swing.');
  });
  it('retains the version of an unchanged routine started from the editor when saving a place', async () => {
    prepare(); await mount(); await startClass(); await click('Edit routine · After lunch');
    await actOn('Start routine'); await actOn('Next'); await pause(); await remountClass();
    expect(by('Resume · After lunch')).toBeTruthy();
    await click('Edit routine · After lunch'); await input('Routine name','New version');
    await actOn('Start routine'); expect(host.querySelector('.st-page-text').textContent).toBe('We go outside.');
    await actOn('Pause routine'); expect(byText('Save place and exit')).toBeFalsy(); await actOn('Back to review');
    await remountClass(); await click('Resume · After lunch');
    expect(host.querySelector('.st-page-text').textContent).toBe('I can swing.');
  });
});
describe('Finding and navigating the right routine', () => {
  const story = {kind:'story',id:'book'};
  const quick = {kind:'quick',id:'q-firstthen'};
  const practice = {kind:'practice',id:'pets'};
  const placeKey = 'alloSymbolClassPlace__a__everyday';
  const pause = async () => {await actOn('Pause routine');await actOn('Save place and exit');};
  it('offers a paused filter, describes the next step, and never counts a jump as an answer or an open', async () => {
    readyLesson([story,practice,quick,story]); await mount(); await startClass();
    expect(by('Filter activities').querySelector('[value="paused"]')).toBeNull();
    await click('Start · After lunch'); await actOn('Next'); await actOn('Pause routine');
    await click('Go to step 4 · My walk'); expect(host.querySelector('.st-page-text').textContent).toBe('We go outside.');
    await pause(); await remountClass();
    await input('Filter activities','paused'); expect(all('[data-support]')).toHaveLength(1);
    expect(all('[data-support]')[0].textContent).toContain('Paused · 4 of 4 · My walk');
    await click('Resume · After lunch'); await actOn('Pause routine'); await click('Go to step 1 · My walk');
    expect(host.querySelector('.st-page-text').textContent).toBe('I can swing.');
    await actOn('Pause routine'); await actOn('End and review'); await actOn('Teacher review');
    expect(all('.st-step-count li').map(el=>el.textContent)).toEqual(['1My walkOpened','2PetsNot opened','3Ready firstthenNot opened','4My walkOpened']);
    expect(localStorage.getItem('alloSymbolPracticeLog__a')).toBeNull();
    expect(byText('Review a home activity')).toBeFalsy(); await actOn('Done');
    expect(localStorage.getItem(placeKey)).toBeNull(); expect(by('Filter activities').value).toBe('');
  });
  it('can cancel a fresh start and restart deliberately from Details without disturbing practice history', async () => {
    readyLesson([practice,story]); await mount(); await startClass(); await click('Start · After lunch');
    await click(host.querySelector('.st-sample').alt); await actOn('Next activity'); await pause();
    const previous = localStorage.getItem(placeKey), evidence = stored('alloSymbolPracticeLog__a');
    expect(evidence).toHaveLength(1); await click('Details for After lunch');
    await actOn('Start over'); await decision('Cancel'); expect(localStorage.getItem(placeKey)).toBe(previous);
    await actOn('Start over'); await decision('Start over'); expect(host.querySelector('.st-sample')).toBeTruthy();
    expect(localStorage.getItem(placeKey)).toBeNull(); expect(stored('alloSymbolPracticeLog__a')).toEqual(evidence);
  });
  it('does not erase or replace a pause saved by another window while a routine is running',async()=>{
    readyLesson([story,quick]);await mount();await startClass();await click('Start · After lunch');await pause();
    await click('Resume · After lunch');
    const other = {...stored(placeKey),index:1,records:[{position:1},{position:0}]};
    put(placeKey,other);
    await actOn('Pause routine');await actOn('Save place and exit');
    expect(host.querySelector('.st-break [role=alert]').textContent).toContain('another window');
    expect(stored(placeKey)).toEqual(other);await actOn('Start over');await decision('Start over');
    expect(stored(placeKey)).toEqual(other);await actOn('End and review');await actOn('Teacher review');await actOn('Done');
    expect(stored(placeKey)).toEqual(other);await click('Resume · After lunch');expect(host.querySelector('.sq-body')).toBeTruthy();
  });
  it('shows when it is no longer safe to resume and limits the attention list to unavailable items',async()=>{
    readyLesson([story,practice]); await mount(); await startClass(); await click('Start · After lunch'); await pause();
    put('alloSavedStories__a',[{id:'book',title:'La canción',pages:[{text:'¡Buenos días!'}]}]);
    put('alloSymbolBoards__a',[pictures(),{id:'empty',title:'Needs a word',words:[word('Hidden',{hidden:true})]}]);
    await remountClass(); expect(by('Resume · After lunch')).toBeNull();
    expect(all('[data-support="routine:everyday"]')[0].textContent).toContain('first step');
    await input('Filter activities','attention');expect(all('[data-support]').map(el=>el.dataset.support)).toEqual(['board:empty']);
    await actOn('Clear filters'); await input('Search saved activities','cancion');
    expect(all('[data-support]').map(el=>el.dataset.support).sort()).toEqual(['routine:everyday','story:book']);
  });
});
describe('Repair a routine without rebuilding it', () => {
  it('lets a teacher cancel or replace a missing step in place, keeping the two neighboring activities',async()=>{
    readyLesson([{kind:'story',id:'book'},{kind:'story',id:'lost'},{kind:'practice',id:'pets'}]);
    const original=stored('alloSymbolRoutines__a');
    put('alloSavedStories__b',[{id:'lost',title:'A different student',pages:[{text:'Private story'}]}]);
    put('alloSchedules__a',[{id:'school',title:'Transición',items:[word('Meet'),word('Go home')]}]);
    await mount();await startClass();await input('Filter activities','attention');
    expect(all('[data-support]')).toHaveLength(1);await click('Edit routine · After lunch');
    await click('Replace step 2 · Unavailable activity');expect(host.textContent).not.toContain('A different student');
    await actOn('Cancel replacement'); expect(by('Replace step 2 · Unavailable activity')).toBeTruthy();
    await click('Replace step 2 · Unavailable activity'); await input('Find an activity to add','transicion');
    await click('Use Transición for step 2');
    expect(all('[data-course-index] strong').map(n=>n.textContent)).toEqual(['My walk','Transición','Pets']);
    expect(stored('alloSymbolRoutines__a')).toEqual(original);
    await actOn('Update activity'); await decision('Update activity');
    expect(stored('alloSymbolRoutines__a')[0].steps.map(s=>s.id)).toEqual(['book','school','pets']);
    await actOn('Back to library'); expect(by('Start · After lunch').disabled).toBe(false);
  });
  it('identifies a missing linked board and can disconnect it without substituting an available board',async()=>{
    readyLesson([{kind:'story',id:'book'},{kind:'quick',id:'q-firstthen'}]);
    put('alloSymbolBoards__a',[{id:'alternate',title:'Another board',cols:2,words:[word('Go')]}]);
    await mount();await startClass();expect(by('Start · After lunch').disabled).toBe(true);
    await click('Edit routine · After lunch');
    expect(by('Communication throughout').selectedOptions[0].textContent).toContain('Unavailable board');
    await input('Communication throughout','none');await actOn('Update activity');await decision('Update activity');
    await remountClass();await click('Preview · After lunch');expect(byText('Communicate')).toBeFalsy();
    await actOn('Pause routine');await actOn('End preview');await click('Edit routine · After lunch');
    expect(by('Communication throughout').value).toBe('none');
    await input('Communication throughout','board:alternate'); await actOn('Update activity'); await decision('Update activity');
    await remountClass();await click('Start · After lunch');await actOn('Communicate');
    expect(host.querySelector('[data-use-slot="0"]').textContent).toContain('Go');
  });
  it('supports replacing a step in a full routine and editing an interrupted or malformed draft safely',async()=>{
    readyLesson(Array(12).fill({kind:'story',id:'book'}));await mount();await startClass();
    await click('Edit routine · After lunch');expect(by('Add Pets to routine').disabled).toBe(true);
    await click('Replace step 8 · My walk');await click('Use Pets for step 8');
    expect(all('[data-course-index]')).toHaveLength(12);expect(all('[data-course-index]')[7].textContent).toContain('Pets');
    put('alloSymbolRoutines__a',[{id:'bad',title:'Missing list',steps:null}]);
    await remountClass();await click('Edit routine · Missing list');await click('Add My walk to routine');await click('Add Pets to routine');
    await actOn('Update activity');await decision('Update activity');
    expect(stored('alloSymbolRoutines__a')[0].steps.map(ref=>ref.id)).toEqual(['book','pets']);
  });
});
describe('Classroom words in the learner’s Forms menu', () => {
  it('offers familiar irregular verbs and keeps the original capitalization without duplicate buttons', () => {
    const past = {
      hear:'heard', wake:'woke', tell:'told', find:'found', know:'knew', wear:'wore', ride:'rode', drive:'drove',
      leave:'left', bring:'brought', buy:'bought', throw:'threw', catch:'caught'
    };
    for (const [base, form] of Object.entries(past)) {
      expect(I.getWordMorphologyForms(base).at(-1), base).toBe(form);
    }
    expect(I.getWordMorphologyForms('Stop')).toEqual(['Stop','stops','stopping','stopped']);
    expect(I.getWordMorphologyForms('drop')).toEqual(['drop','drops','dropping','dropped']);
    expect(I.getWordMorphologyForms('hug')).toEqual(['hug','hugs','hugging','hugged']);
    expect(I.getWordMorphologyForms('Read')).toEqual(['Read','reads','reading']);
    expect(I.getWordMorphologyForms('I')).toEqual(['I','me','my','mine']);
    expect(I.getWordMorphologyForms('Wait')).toEqual(['Wait','waits','waiting','waited']);
  });
  it('does not add endings to sequence words, existing comparisons or ongoing actions', () => {
    for (const label of ['First','Next','Last','Same','Done','Finished','All','Some','Most','walking','running','playing']) {
      expect(I.getWordMorphologyForms(label), label).toEqual([label]);
    }
    expect(I.getWordMorphologyForms('More')).toEqual(['More','most']);
    expect(I.getWordMorphologyForms('Many')).toEqual(['Many','more','most']);
    expect(I.getWordMorphologyForms('Wet')).toEqual(['Wet','wetter','wettest']);
    expect(I.getWordMorphologyForms('mad')).toEqual(['mad','madder','maddest']);
    expect(I.getWordMorphologyForms('red')).toEqual(['red','redder','reddest']);
    for (const word of ['tired','bored','scared','hurt']) {
      expect(I.getWordMorphologyForms(word)).toEqual([word,'more '+word,'most '+word]);
    }
    expect(I.getWordMorphologyForms('bring')).toContain('bringing');
  });
  it('uses the same choices in preview, honoring hidden vocabulary and teacher overrides first', async () => {
    const words = [
      word('More', {category:'adjective'}), word('First', {category:'adjective'}),
      word('Stop', {category:'verb'}), word('Go', {category:'verb',formLanguage:'en',formLabel:'Go',formText:'Let’s go, I went'}),
      word('Find', {category:'verb',manualFormsOnly:true}), word('stops', {hidden:true})
    ];
    put('alloSymbolBoards__a',[board(), {id:'language',title:'Our words',language:'en',cols:3,words}]);
    await mount();await startClass();await click('Preview · Our words');
    const alternatives=()=>all('[data-morphology-bar] button').slice(0,-1).map(b=>b.textContent);
    const control=label=>by(label).querySelector('.ss-use-forms');
    expect(control('First')).toBeNull();expect(control('Find')).toBeNull();
    await click(control('More'));expect(alternatives()).toEqual(['More','most']);
    await click(control('Go'));expect(alternatives()).toEqual(['Go','Let’s go','I went']);
    await keyEvent(by('Stop'),'Enter',true);
    expect(alternatives()).toEqual(['Stop','stopping','stopped']);
    const row=host.querySelector('[data-morphology-bar]');
    expect(row.querySelectorAll('.ss-form-options button')).toHaveLength(3);
    expect(row.querySelector(':scope > button').getAttribute('aria-label')).toMatch(/close/i);
    await keyEvent(row.querySelector('.ss-form-options button'),'Escape');
    expect(host.querySelector('[data-morphology-bar]')).toBeNull();
    expect(document.activeElement).toBe(control('Stop'));
    await click(control('Stop'));
    await click(byText('stopped',host.querySelector('[data-morphology-bar]')));
    expect(document.activeElement).toBe(control('Stop'));
    expect(stored('alloSymbolPracticeLog__a')).toEqual([]);
  });
});

describe('Board Builder list entry', () => {
  const preview = () => all('.ss-list-preview li bdi').map(el=>el.textContent);
  const list = () => click(host.querySelector('.ss-command-list'));
  const apply = () => click(host.querySelector('.ss-list-panel .ss-primary'));
  const listText = 'Words or phrases';
  const paste = async text => {
    const ev = new Event('paste',{bubbles:true,cancelable:true});
    Object.defineProperty(ev,'clipboardData',{value:{getData:k=>k==='text/plain' ? text : ''}});
    await step(()=>host.querySelector('.ss-board-compose input').dispatchEvent(ev));
    return ev.defaultPrevented;
  };
  it('previews multiline and spreadsheet input literally, with repeated choices optional, then undoes the batch as one change',async()=>{
    const ai=vi.fn(); await mount({onCallGemini:ai,activeLessonText:'A source lesson should not add words here.'});
    expect(await paste('One phrase, please')).toBe(false);expect(host.querySelector('.ss-list-panel')).toBeNull();
    expect(await paste('  Yes, please\tNo, thanks\r\nI need a break\r\n\r\nنعم\nYES, PLEASE\nsí\nsi')).toBe(true);
    expect(preview()).toEqual(['Yes, please','No, thanks','I need a break','نعم','sí','si']);
    expect(host.querySelector('.ss-list-repeats').textContent).toContain('YES, PLEASE');
    expect(cells()).toHaveLength(0);await click(host.querySelector('.ss-list-repeats input'));
    const words = preview();expect(words[4]).toBe('YES, PLEASE');await apply();
    expect(all('.ss-review-line strong').map(n=>n.textContent)).toEqual(words);
    expect(stored('alloSymbolBoards__a')).toEqual([]); await click('Undo last board edit');
    expect(cells()).toHaveLength(0); await click('Redo board edit');expect(cells()).toHaveLength(words.length);
    expect(ai).not.toHaveBeenCalled();
  });
  it('adds to a saved page without moving, unhiding or re-recording existing choices and never publishes changes automatically',async()=>{
    const b=board();b.words[0].audioData='data:audio/webm;base64,YWJj';put('alloSymbolBoards__a',[b]);
    await mount();await click('Toggle saved boards gallery');await click('Load');await list();
    await input(listText,'Help\nStop\nStop!\nmore\nGo again'); expect(preview()).toEqual(['Stop!','more','Go again']);
    expect(host.querySelector('.ss-list-panel').textContent).not.toContain('Pineapple');
    await apply(); expect(cells()).toHaveLength(8); expect(stored('alloSymbolBoards__a')[0].pages[0].words).toHaveLength(5);
    expect(all('.ss-review-line strong').map(el=>el.textContent)).toEqual(['Stop!','more','Go again']);
    await actOn('Show all choices');expect(all('.ss-review-line strong').map(el=>el.textContent)).toEqual(['Help','Stop','Stop!','more','Go again']);
    await click('Undo last board edit'); expect(cells()).toHaveLength(5);await click('Redo board edit');await click('Save');
    const saved=stored('alloSymbolBoards__a');expect(saved).toHaveLength(1);expect(saved[0].id).toBe('daily');
    const [home,animals]=saved[0].pages;
    expect(home.words.slice(0,5).map(w=>w.id)).toEqual(b.words.map(w=>w.id));
    expect(home.words[0].audioData).toBe(b.words[0].audioData);expect(home.words[2].hidden).toBe(true);
    expect(home.words[3].isSpacer).toBe(true);expect(home.words[4].linkToPageId).toBe(animals.id);
    expect(home.words.slice(5).map(w=>w.label)).toEqual(['Stop!','more','Go again']);
  });
  it('shows the available space and blocks partial additions, then can use a new page with pinned choices left out',async()=>{
    put('alloSymbolBoards__a',[board()]);await mount();await click('Toggle saved boards gallery');await click('Load');await list();
    const error=()=>host.querySelector('.ss-list-preview [role=alert]')?.textContent;
    const rows=Array.from({length:65},(_,i)=>'Option '+(i+1));await input(listText,rows.join('\n'));
    expect(error()).toContain('64');await input(listText,rows.slice(0,60).join('\n'));
    expect(error()).toContain('59');expect(host.querySelector('.ss-list-panel .ss-primary').disabled).toBe(true);
    await input(listText,'Okay\n'+ 'a'.repeat(241));expect(error()).toContain('line 2');
    await input('Where to add the choices','new');await input(listText,'Help\nI can choose\nStop\nMore');
    expect(preview()).toEqual(['I can choose','More']);await apply();
    expect(all('[data-board-page-id]')).toHaveLength(3);expect(host.querySelector('.ss-pinned-context').textContent).toContain('Help');
    expect(cells()).toHaveLength(2);await click('Undo last board edit'); expect(cells()).toHaveLength(5);
    expect(all('[data-board-page-id]')).toHaveLength(2);
  });
  it('can cancel a paste or change learners without carrying the list into another board',async()=>{
    await mount(); await input('New board cell word','Base');
    await paste('First\nSecond');await click(byText('Cancel',host.querySelector('.ss-list-panel')));
    expect(by('New board cell word').value).toBe('Base');expect(cells()).toHaveLength(0);
    await list();await input(listText,'Alpha only\nTwo');await startClass();await input('Learner','b');await actOn('Back to Studio');
    expect(host.querySelector('.ss-list-panel')).toBeNull();await list();expect(by(listText).value).toBe('');
    expect(stored('alloSymbolBoards__b')).toEqual([]);
  });
});
describe('Finish missing pictures during board review', () => {
  const pending = () => host.querySelector('.ss-review-find');
  const panel = () => host.querySelector('.ss-picture-dialog');
  const check = () => host.querySelector('.ss-review-batch input');
  const choose = text => click(byText(text, panel()));
  const result = () => host.querySelector('.ss-picture-results button');
  const load = async words => {
    put('alloSymbolBoards__a', [{id:'daily', title:'My board', words, cols:2}]);
    await mount(); await click('Toggle saved boards gallery'); await click('Load');
    await click(host.querySelector('.ss-command-review'));
  };
  const advanceFrame = () => step(() => {}).then(() => new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))));
  it('keeps the checked pictures when an unrelated word is edited and returns to that review row',async()=>{
    await load([word('Help',{image:validPhoto}),word('Wait',{image:validPhoto}),word('Play')]);
    await click(check()); await click(all('.ss-review-open')[2]); await input('Cell display label','Play now'); await click('Close cell editor');
    await advanceFrame();
    expect(check().checked).toBe(true); expect(document.activeElement).toBe(all('.ss-review-open')[2]);
    await click(all('.ss-review-open')[0]); await input('Cell display label','Help me'); await click('Close cell editor');
    expect(check().checked).toBe(false); expect(by('Select picture Help me').checked).toBe(false);
    expect(by('Select picture Wait').checked).toBe(true);
    await actOn('Approve (1)'); expect(stored('alloSymbolGallery__a').map(x=>x.label)).toEqual(['Wait']);
  });
  const otherPhoto = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
  it('replaces an unclear match in place, without changing the phrase, recording, approvals or other choices',async()=>{
    const old=window.AlloModules.SymbolBank;
    const lookup=vi.fn(async q=>q==='correct'?{word:q,dataUri:otherPhoto,credit:{set:'Classroom shapes',license:'Example'}}:null);
    const search=vi.fn(async q=>[{id:'old-yes',label:q,dataUri:validPhoto}]);
    window.AlloModules.SymbolBank={pictureForWordAsync:lookup,searchAsync:search};
    try{
      const phrase=word('Yes',{image:validPhoto,spokenText:'Yes, please',audioData:'data:audio/webm;base64,YWJj',
        attribution:{set:'First picture',license:'Example'},assetId:'old',conceptId:'first'});
      await load([phrase,word('Next',{image:validPhoto}),word('Waiting')]);
      await click(check());await click('Change picture for Yes');
      expect(panel().getAttribute('aria-label')).toContain('Replace picture');
      expect(panel().querySelector('.ss-picture-current').getAttribute('src')).toBe(validPhoto);
      expect(panel().textContent).not.toContain('Search online');
      expect(all('.ss-picture-results button')).toHaveLength(1);
      expect(result().querySelector('img').getAttribute('src')).toBe(otherPhoto);
      await click(result());await advanceFrame();
      expect(panel()).toBeNull();
      expect(document.activeElement).toBe(by('Change picture for Yes'));
      const draftImage=()=>all('.ss-review-line img')[0].getAttribute('src');
      expect(draftImage()).toBe(otherPhoto);
      expect(by('Select picture Yes').checked).toBe(false);expect(by('Select picture Next').checked).toBe(true);
      expect(stored('alloSymbolGallery__a')).toEqual([]);
      expect(stored('alloSymbolBoards__a')[0].words[0].image).toBe(validPhoto);
      await click('Undo last board edit');expect(draftImage()).toBe(validPhoto);
      expect(by('Select picture Yes').checked).toBe(false);
      await click('Redo board edit');expect(draftImage()).toBe(otherPhoto);
      expect(by('Select picture Next').checked).toBe(true);
      await click('Save');
      const saved=stored('alloSymbolBoards__a')[0].words[0];
      expect(saved).toMatchObject({label:'Yes',spokenText:'Yes, please',audioData:phrase.audioData,image:otherPhoto,attribution:{set:'Classroom shapes'}});
      expect(saved.assetId).toBeFalsy();expect(saved.conceptId).toBeFalsy();
      expect(stored('alloSymbolGallery__a')).toEqual([]);
      expect([...lookup.mock.calls,...search.mock.calls].every(([,opts])=>opts.offlineOnly)).toBe(true);
    }finally{window.AlloModules.SymbolBank=old;}
  });
  it('avoids incidental spelling matches for Yes and Sí while retaining meaningful phrases',async()=>{
    const old=window.AlloModules.SymbolBank;
    window.AlloModules.SymbolBank={pictureForWordAsync:async()=>null,searchAsync:async q=>[
      {id:'yesterday',label:q==='Yes'?'yesterday':'sick',dataUri:otherPhoto},
      {id:'yes-please',label:q+' please',dataUri:otherPhoto}
    ]};
    try{
      await load([word('Yes',{image:validPhoto}),word('Sí',{image:validPhoto})]);
      for(const label of ['Yes','Sí']){
        await click('Change picture for '+label);
        expect(all('.ss-picture-results button')).toHaveLength(1);
        expect(result().textContent).toContain(label+' please');
        await choose('Cancel');
      }
    }finally{window.AlloModules.SymbolBank=old;}
  });
  it('keeps an approved picture on cancel, hides flagged alternatives and protects locked and hidden choices',async()=>{
    const old=window.AlloModules.SymbolBank;
    const lookup=vi.fn(async q=>({word:q,dataUri: q==='hourglass'? otherPhoto:validPhoto}));
    window.AlloModules.SymbolBank={pictureForWordAsync:lookup};
    const gallery=[word('Wait',{image:validPhoto,reviewStatus:'approved'}),word('Old',{image:otherPhoto,reviewStatus:'needs_changes'})];
    put('alloSymbolGallery__a',gallery);
    try {
      await load([word('Wait',{image:validPhoto}),word('Locked',{image:validPhoto,locked:true}),word('Hidden',{image:validPhoto,hidden:true}),
        word('Folder',{linkToPageId:'elsewhere',image:validPhoto}),word('Just text',{textOnly:true})]);
      const before=stored('alloSymbolGallery__a');
      expect(before).toMatchObject(gallery);
      expect(all('.ss-review-change')).toHaveLength(1);
      await click('Change picture for Wait');
      expect(lookup.mock.calls.map(v=>v[0])).toContain('hourglass');
      expect(result()).toBeNull();
      expect(panel().textContent).toContain('No other pictures');
      await choose('Cancel');expect(document.activeElement).toBe(by('Change picture for Wait'));
      expect(all('.ss-review-line img')[0].getAttribute('src')).toBe(validPhoto);
      expect(stored('alloSymbolGallery__a')).toEqual(before);
    }finally{window.AlloModules.SymbolBank=old;}
  });
  it('offers different offline pictures for a translated phrase and ignores a late search after cancelling',async()=>{
    const old=window.AlloModules.SymbolBank;
    const pending=[];const search=vi.fn(q=>new Promise(resolve=>pending.push(resolve)));
    const lookup=vi.fn(async q=>q==='plus'?{word:q,dataUri:otherPhoto}:null);
    window.AlloModules.SymbolBank={pictureForWordAsync:lookup,searchAsync:search};
    try {
      await load([word('More',{translatedLabel:'Quiero más',image:validPhoto}),word('More time',{image:validPhoto})]);
      await click('Change picture for Quiero más');await choose('más');await step(()=>pending[1]([]));
      expect(result().querySelector('img').getAttribute('src')).toBe(otherPhoto);
      await keyEvent(panel(),'Escape');await click('Change picture for More time');
      await step(()=>pending[0]([{id:'stale',label:'stale',dataUri:otherPhoto}]));
      expect(result()).toBeNull();expect(panel().textContent).toContain('More time');
      await step(()=>pending[2]([]));await choose('Cancel');
      expect(stored('alloSymbolGallery__a')).toEqual([]);
    } finally {window.AlloModules.SymbolBank=old;}
  });
  it('lets a teacher choose just one word as a search term while preserving the entire phrase, recording and approval boundary',async()=>{
    const old = window.AlloModules.SymbolBank;
    const fetch = vi.spyOn(globalThis,'fetch').mockRejectedValue(new Error('Unexpected external request'));
    const search = vi.fn(async q => q.toLowerCase()==='water' ? [{id:'local-water', label:'Water',dataUri:validPhoto,set:'mulberry',credit:{set:'Mulberry Symbols',license:'CC BY-SA 4.0'}}] : []);
    window.AlloModules.SymbolBank = {searchAsync:search};
    try {
      const phrase=word('Water, please!',{spokenText:'Can I have some water?',audioData:'data:audio/webm;base64,YWJj'});
      await load([word('Help',{image:validPhoto}),phrase,word('Later'),word('Yes'),word('Hidden',{hidden:true}),
        word('Locked',{locked:true}),word('Text',{textOnly:true}),word('',{isSpacer:true})]);
      await click(check()); expect(pending().textContent).toContain('(3)');await click(pending());
      expect(panel().textContent).toContain('Water, please!'); expect(panel().textContent).not.toContain('Search online');
      await choose('Water');expect(result().textContent).toContain('Water');await click(result());
      expect(panel().textContent).toContain('Later');await choose('Skip');await choose('Keep text only');await advanceFrame();
      expect(panel()).toBeNull();expect(pending().textContent).toContain('(1)');
      expect(by('Select picture Help').checked).toBe(true);expect(by('Select picture Water, please!').checked).toBe(false);
      expect(stored('alloSymbolGallery__a')).toEqual([]);
      expect(fetch).not.toHaveBeenCalled();expect(search.mock.calls.every(([,opts])=>opts.offlineOnly===true)).toBe(true);
      await click('Save'); const words=stored('alloSymbolBoards__a')[0].words;
      expect(words[1]).toMatchObject({label:phrase.label,spokenText:phrase.spokenText,audioData:phrase.audioData,image:validPhoto,attribution:{set:'Mulberry Symbols'}});
      expect(words[2].image).toBeFalsy();expect(words[2].textOnly).toBeFalsy();expect(words[3].textOnly).toBe(true);
    } finally { window.AlloModules.SymbolBank=old; }
  });
  it('shows matches already on this learner’s device, excludes rejected pictures and keeps additions scoped to this list',async()=>{
    put('alloSymbolGallery__a',[word('Stop',{id:'stop',image:validPhoto,reviewStatus:'approved'}),word('Bad',{image:validPhoto,reviewStatus:'needs_changes'})]);
    put('alloSymbolGallery__b',[word('Private',{image:validPhoto,reviewStatus:'approved'})]);
    await load([word('Earlier')]);await click(host.querySelector('.ss-command-list'));
    await input('Words or phrases','Please Stop\nDifferent'); await click(host.querySelector('.ss-list-panel .ss-primary'));
    expect(pending().textContent).toContain('(2)');await click(pending());
    for (const query of ['Bad','Private','Stop']) {
      await input('Search pictures on this device',query);await keyEvent(by('Search pictures on this device'),'Enter');
      if(query!=='Stop')expect(result()).toBeNull();
    }
    expect(result().textContent).toContain('Symbol Bank');await click(result());
    await keyEvent(panel(),'Escape');expect(panel()).toBeNull();expect(pending().textContent).toContain('(1)');
    expect(stored('alloSymbolGallery__a')).toHaveLength(2);
    await actOn('Show all choices'); expect(pending().textContent).toContain('(2)');
    await click('Save');expect(stored('alloSymbolBoards__a')[0].words[1]).toMatchObject({label:'Please Stop',assetId:'stop',image:validPhoto});
    await click('Undo last board edit');expect(all('[data-board-cell-id] img')).toHaveLength(0);
  });
  it('suggests familiar phrases across languages only during review and keeps multilingual labels intact', async()=>{
    const old=window.AlloModules.SymbolBank;
    const lookup=vi.fn(async q => ['water','rest','help'].includes(q) ?
      {word:q,dataUri:validPhoto,credit:{set:'Example pictures',license:'Example'}} : null);
    window.AlloModules.SymbolBank={pictureForWordAsync:lookup};
    try{
      await load([word('Más agua, por favor'),word('أحتاج إلى استراحة'),word('Aide-moi'),word('Otro')]);
      expect(all('.ss-review-line img')).toHaveLength(0);await click(pending());
      expect(result()).toBeNull();await choose('agua');expect(result().textContent).toContain('water');await click(result());
      expect(result().textContent).toContain('rest');await click(result());
      expect(result().textContent).toContain('help');await click(result());
      expect(result()).toBeNull();await choose('Skip');await click('Save');
      const words=stored('alloSymbolBoards__a')[0].words;
      expect(words.map(w=>w.label)).toEqual(['Más agua, por favor','أحتاج إلى استراحة','Aide-moi','Otro']);
      expect(words.slice(0,3).every(w=>w.image===validPhoto&&w.attribution.set==='Example pictures')).toBe(true);
      expect(lookup.mock.calls.every(([,opts])=>opts.offlineOnly)).toBe(true);
      expect(stored('alloSymbolGallery__a')).toEqual([]);
    }finally{window.AlloModules.SymbolBank=old;}
  });
  it('undoes a picture inside the picker, restores the last search and keeps the board outside the dialog intact', async()=>{
    const old=window.AlloModules.SymbolBank;
    window.AlloModules.SymbolBank={searchAsync:async q=>q.toLowerCase()==='water'?[{id:'drink',label:'Water',dataUri:validPhoto,set:'mulberry'}]:[]};
    const historyKey=(key,shiftKey=false)=>step(()=>panel().dispatchEvent(new KeyboardEvent('keydown',{bubbles:true,cancelable:true,ctrlKey:true,shiftKey,key})));
    try{
      await load([word('Help',{image:validPhoto}),word('Water, please!'),word('All done'),word('Rest')]);
      await click(check());await click(pending());await choose('Water');await click(result());
      expect(panel().textContent).toContain('All done');await choose('Undo');
      expect(panel().textContent).toContain('Water, please!');expect(by('Search pictures on this device').value).toBe('Water');
      expect(all('.ss-review-line img')).toHaveLength(1);expect(check().checked).toBe(true);
      await historyKey('z',true);expect(panel().textContent).toContain('All done');
      await choose('Keep text only');expect(panel().textContent).toContain('Rest');
      await historyKey('z');expect(panel().textContent).toContain('All done');
      await historyKey('z');expect(panel().textContent).toContain('Water, please!');
      await historyKey('z');expect(panel()).not.toBeNull();await choose('Skip');
      await choose('Done');expect(pending().textContent).toContain('(3)');expect(check().checked).toBe(true);
      expect(stored('alloSymbolGallery__a')).toEqual([]);
    }finally{window.AlloModules.SymbolBank=old;}
  });
  it('keeps the teacher in the review of added choices when undoing a decision and never undoes the list behind a dialog', async()=>{
    await load([word('Existing')]);await click(host.querySelector('.ss-command-list'));
    await input('Words or phrases','Keep\nMaybe');await click(host.querySelector('.ss-list-panel .ss-primary'));await click(pending());
    await step(()=>panel().dispatchEvent(new KeyboardEvent('keydown',{bubbles:true,cancelable:true,ctrlKey:true,key:'z'})));
    expect(panel()).not.toBeNull();expect(cells()).toHaveLength(3);
    await choose('Skip');await choose('Keep text only');await click('Undo last board edit');await advanceFrame();
    expect(all('.ss-review-line')).toHaveLength(2);expect(pending().textContent).toContain('(2)');
    expect(document.activeElement).toBe(all('.ss-review-open')[1]);
    await click('Redo board edit');expect(pending().textContent).toContain('(1)');
    await click('Undo last board edit');await click('Undo last board edit');
    expect(cells()).toHaveLength(1);expect(all('.ss-review-aside')).toHaveLength(0);
  });
  it('keeps search focus and a later match for a different word through undo and redo',async()=>{
    const old=window.AlloModules.SymbolBank;let finish;
    // Both exact matches arrive while the teacher has already started a
    // different search for the second choice. Only Dog should fill automatically.
    window.AlloModules.SymbolBank={pictureForWordAsync:q=>q==='Dog'?new Promise(resolve=>{finish=resolve;}):
      q==='Another word'?{word:q,dataUri:validPhoto}:null,searchAsync:async()=>[]};
    try{
      await mount();await click(host.querySelector('.ss-command-list'));
      await input('Words or phrases','My choice\nAnother word\nDog');await click(host.querySelector('.ss-list-panel .ss-primary'));
      await click(pending());await choose('Keep text only');
      const search=by('Search pictures on this device');search.focus();await input('Search pictures on this device','typing');
      await step(()=>finish({word:'Dog',dataUri:validPhoto}));
      expect(document.activeElement).toBe(search);expect(search.value).toBe('typing');
      expect(panel().textContent).toContain('Another word');
      await choose('Done');expect(all('.ss-review-line img')).toHaveLength(1);
      await click(check());await click('Undo last board edit');
      expect(check().checked).toBe(true);expect(pending().textContent).toContain('(2)');
      await click('Redo board edit');expect(check().checked).toBe(true);expect(all('.ss-review-line img')).toHaveLength(1);
      expect(pending().textContent).toContain('(1)');await click('Save');
      expect(stored('alloSymbolBoards__a')[0].words[2]).toMatchObject({label:'Dog',image:validPhoto});
      expect(stored('alloSymbolBoards__a')[0].words[1].image).toBeFalsy();
    }finally{window.AlloModules.SymbolBank=old;}
  });
  it('does not put a picture flagged for changes back onto a board from the offline library',async()=>{
    const old=window.AlloModules.SymbolBank;
    window.AlloModules.SymbolBank={pictureForWordAsync:async q=>({word:q,dataUri:validPhoto})};
    put('alloSymbolGallery__a',[word('Water',{image:validPhoto,reviewStatus:'needs_changes'}),word('Milk',{id:'milk',image:validPhoto,reviewStatus:'approved'})]);
    try{
      await mount();await click(host.querySelector('.ss-command-list'));await input('Words or phrases','Water\nMilk');
      await click(host.querySelector('.ss-list-panel .ss-primary'));await click('Save');
      const words=stored('alloSymbolBoards__a')[0].words;
      expect(words[0].image).toBeFalsy();expect(words[1]).toMatchObject({image:validPhoto,assetId:'milk'});
    }finally{window.AlloModules.SymbolBank=old;}
  });
  it('ignores late lookups after skipping, cancelling or leaving the learner and focuses the last reviewed row when finished', async()=>{
    const old = window.AlloModules.SymbolBank;
    const pendingSearch=[];window.AlloModules.SymbolBank={searchAsync:q=>new Promise(resolve=>pendingSearch.push({q,resolve}))};
    try{
      await load([word('First'),word('Second')]);await click(pending());await choose('Skip');
      const late=[{label:'Wrong picture',dataUri:validPhoto,set:'mulberry'}];
      await step(()=>pendingSearch[0].resolve(late));expect(result()).toBeNull();
      await keyEvent(panel(),'Escape');await step(()=>pendingSearch[1].resolve(late));
      expect(panel()).toBeNull();expect(all('.ss-review-line img')).toHaveLength(0);
      await click(pending());await choose('Keep text only');await choose('Keep text only');await advanceFrame();
      expect(panel()).toBeNull();expect(pending()).toBeNull();expect(document.activeElement).toBe(all('.ss-review-open')[1]);
      await step(()=>pendingSearch.slice(2).forEach(q=>q.resolve(late)));expect(all('.ss-review-line img')).toHaveLength(0);
      await click('Undo last board edit');expect(pending().textContent).toContain('(1)');
      await click(pending());await keyEvent(panel(),'Escape');await startClass();await input('Learner','b');await actOn('Back to Studio');
      await step(()=>pendingSearch.at(-1).resolve(late));expect(cells()).toHaveLength(0);expect(panel()).toBeNull();
    }finally{window.AlloModules.SymbolBank=old;}
  });
});
describe('Editable board files follow the receiving learner',()=>{
  async function receiveBoard(source) {
    const file = new File([JSON.stringify({version:1,type:'alloBoard',board:source})],'choices.json',{type:'application/json'});
    const picker = host.querySelector('input[accept*=".obf"]');
    Object.defineProperty(picker,'files',{value:[file],configurable:true});
    const before=stored('alloSymbolBoards__a').length;
    await act(async()=>{
      picker.dispatchEvent(new Event('change',{bubbles:true}));
      await vi.waitFor(()=>expect(stored('alloSymbolBoards__a')).toHaveLength(before+1),{timeout:3000,interval:20});
    });
    return stored('alloSymbolBoards__a')[0];
  }
  it('opens an older file in Start Class for the selected learner without transferring practice approval',async()=>{
    const other=Object.assign(board(),{profileId:'b',title:'Morning words',speechAudioRef:'device-b'});
    other.pages[1].words[0]=word('Dog',{image:validPhoto,reviewStatus:'approved',reviewedAt:123,profileId:'b'});
    other.pages[1].words[1]=word('Cat',{image:validPhoto,pictureStatus:'approved'});
    put('alloSymbolBoards__b',[other]);await mount();
    const imported=await receiveBoard(other);
    expect(imported.id).not.toBe(other.id);expect(imported.profileId).toBe('a');expect(imported.speechAudioRef).toBeUndefined();
    expect(imported.words[4].linkToPageId).toBe(imported.pages[1].id);
    expect(imported.pages[1].words[0]).toMatchObject({label:'Dog',image:validPhoto});
    expect(imported.pages[1].words[0].reviewStatus).toBeUndefined();expect(imported.pages[1].words[0].profileId).toBeUndefined();
    expect(imported.pages[1].words[1].pictureStatus).toBeUndefined();expect(stored('alloSymbolBoards__b')).toEqual([other]);
    await startClass();
    expect(by('Details for Morning words')).toBeTruthy();
    expect(host.querySelector('.ss-class-controls .ss-primary').disabled).toBe(false);
    await click(host.querySelector('[data-ss-preview-class]'));
    expect(host.querySelector('[data-use-slot="0"]')).toBeTruthy();
  });
  it('shows the imported board even after a previous library search or a visit to Recently deleted', async () => {
    const originals = ['Outside','Lunch','Field trip','Morning'].map((title,i) => ({...board(),id:'before-'+i,title}));
    put('alloSymbolBoards__a',originals);
    await mount();
    await click('Toggle saved boards gallery');
    await input('Filter saved boards','Lunch');
    expect(all('.ss-saved-card')).toHaveLength(1);
    await click(all('.ss-library-choices button').at(-1));
    await click(host.querySelector('[data-ss-board-popup="boards"] .ss-panel-head button'));
    await click(host.querySelector('.ss-command-tools'));
    await receiveBoard(board());
    const gallery = host.querySelector('[data-ss-board-popup="boards"]');
    expect(gallery.querySelector('article[aria-label="Familiar"]')).toBeTruthy();
    expect(by('Filter saved boards').value).toBe('');
    expect(gallery.querySelector('[role="status"]').textContent).toContain('Familiar');
    expect(gallery.contains(document.activeElement)).toBe(true);
    expect(host.querySelector('#ss-board-tools').hidden).toBe(true);
    expect(stored('alloSymbolBoards__a').slice(1)).toMatchObject(originals);
  });
  it('keeps an open list in place when the previous board import finishes late', async () => {
    const fileReader = vi.spyOn(FileReader.prototype,'readAsText').mockImplementation(function(){});
    await mount();
    await click(host.querySelector('.ss-command-tools'));
    const picker = host.querySelector('input[accept*=".obf"]');
    Object.defineProperty(picker,'files',{value:[new File(['{}'],'choices.json')],configurable:true});
    await step(() => picker.dispatchEvent(new Event('change',{bubbles:true})));
    await click(host.querySelector('.ss-command-list'));
    await input('Words or phrases','Keep\nTyping');
    const field = by('Words or phrases');
    field.focus();
    await step(() => fileReader.mock.instances[0].onload({target:{result:JSON.stringify(board())}}));
    expect(stored('alloSymbolBoards__a')[0].title).toBe('Familiar');
    expect(host.querySelector('[data-ss-board-popup="boards"]')).toBeNull();
    expect(document.activeElement).toBe(field);
    expect(field.value).toBe('Keep\nTyping');
  });
  it('preserves the full editor limits for board titles, page names and pasted phrases', async()=>{
    const title='A'.repeat(159)+'Z',page='ب'.repeat(159)+'ت',label='é'.repeat(238)+'🌿';
    const original=board();original.title=title;original.pages[0].title=page;
    original.words[0]=word(label,{id:'long',spokenText:'Read this aloud',audioData:'data:audio/webm;base64,YWJj',image:validPhoto});
    await mount();const imported=await receiveBoard(original);
    expect(imported.title).toBe(title);expect(imported.pages[0].title).toBe(page);
    expect(imported.words[0].label).toBe(label);expect(imported.pages[0].words[0]).toMatchObject(original.words[0]);
  });
  const dialog = () => document.querySelector('[data-symbol-studio-dialog]');
  const recording='data:audio/webm;base64,YWJj';
  function recordedBoard() {
    const source=board();
    source.words[0].audioData=recording;
    source.words[2]=word('Pineapple',{hidden:true,image:validPhoto,description:'Private photo',audioData:recording});
    source.pages[1].words[0].audioData=recording;
    source.pages[1].words[1]=word('Private pet',{hidden:true,image:validPhoto});
    return source;
  }
  async function editableFile(source,callback) {
    put('alloSymbolBoards__a',[source]);await mount();await click('Toggle saved boards gallery');
    const create=URL.createObjectURL;let blobs=[];
    URL.createObjectURL=blob=>{blobs.push(blob);return 'blob:demo';};
    const download=vi.spyOn(HTMLAnchorElement.prototype,'click').mockImplementation(()=>{});
    const button=by('Editable copy (.json) · Familiar');
    try{
      button.focus();await click(button);
      await callback(button,download);
      if(!blobs.length)return null;
      expect(blobs).toHaveLength(1);
      return JSON.parse(await new Promise((resolve,reject)=>{
        const reader=new FileReader();reader.onerror=reject;reader.onload=()=>resolve(reader.result);reader.readAsText(blobs[0]);
      })).board;
    }finally{
      URL.createObjectURL=create;
      if(dialog()) await decision('Cancel');
    }
  }
  it('defaults to a copy with blank spaces and no recordings, without changing the original or moving folders',async()=>{
    const source=recordedBoard();
    const file=await editableFile(source,async(button,download)=>{
      expect(download).not.toHaveBeenCalled();expect(dialog().querySelectorAll('input:checked')).toHaveLength(0);
      expect(dialog().querySelectorAll('input')).toHaveLength(2);
      await decision('Download copy');expect(document.activeElement).toBe(button);
    });
    expect(JSON.stringify(file)).not.toMatch(/Pineapple|Private|audioData|base64/);
    for(const row of [file.words,file.pages[0].words]) {
      expect(row).toHaveLength(5);expect(row[2]).toMatchObject({label:'',isSpacer:true,image:null});
      expect(row[0].spokenText).toBe('Please help me');expect(row[4].linkToPageId).toBe('animals');
    }
    expect(file.pages[1].words[1].isSpacer).toBe(true);
    expect(stored('alloSymbolBoards__a')).toEqual([source]);
    const received=await receiveBoard(file);
    expect(received.pages[0].words[2].isSpacer).toBe(true);
    expect(received.pages[0].words[4].linkToPageId).toBe(received.pages[1].id);
  });
  it.each([[true,false],[false,true],[true,true]])('keeps chosen content in every copy of a page, hidden %s and recordings %s',async(hidden,audio)=>{
    const source=recordedBoard();
    const file=await editableFile(source,async()=>{
      if(hidden) await click(dialog().querySelector('[name=hidden]'));
      if(audio) await click(dialog().querySelector('[name=recordings]'));
      await decision('Download copy');
    });
    for(const row of [file.words,file.pages[0].words]){
      expect(row[0].audioData).toBe(audio?recording:undefined);
      expect(row[2].label).toBe(hidden?'Pineapple':'');
      expect(row[2].audioData).toBe(hidden&&audio?recording:undefined);
    }
    expect(file.pages[1].words[0].audioData).toBe(audio?recording:undefined);
    expect(file.pages[1].words[1].image).toBe(hidden?validPhoto:null);
    expect(stored('alloSymbolBoards__a')).toEqual([source]);
  });
  it('only asks for applicable choices and never downloads on Cancel or Escape',async()=>{
    const file=await editableFile(board(),async(button,download)=>{
      expect(dialog().querySelector('[name=recordings]')).toBeNull();await decision('Cancel');
      expect(document.activeElement).toBe(button);
      await click(button);await keyEvent(dialog(),'Escape');expect(dialog()).toBeNull();
      expect(download).not.toHaveBeenCalled();
    });expect(file).toBeNull();
  });
  it('leaves ordinary editable copies one click away',async()=>{
    const file=await editableFile({id:'simple',title:'Familiar',cols:1,words:[word('Hello')]},async(button,download)=>{
      expect(dialog()).toBeNull();expect(download).toHaveBeenCalledOnce();
    });
    expect(file.words[0].label).toBe('Hello');
  });
  it('does not download a prior learner’s file when the active learner changes before confirmation',async()=>{
    const file=await editableFile(recordedBoard(),async(button,download)=>{
      await startClass();await input('Learner','b');await actOn('Back to Studio');
      if(dialog())await decision('Download copy');
      expect(download).not.toHaveBeenCalled();
    });expect(file).toBeNull();
  });
  it('asks just about audio when the only recording is on a later page',async()=>{
    const source=recordedBoard();
    source.words[2]=word('Read');delete source.words[0].audioData;
    source.pages[1].words[1]=word('Jump');
    const file=await editableFile(source,async()=>{
      expect(dialog().querySelector('[name=hidden]')).toBeNull();
      expect(dialog().querySelector('[name=recordings]').checked).toBe(false);
      await decision('Download copy');
    });
    expect(file.pages[1].words[0].audioData).toBeUndefined();
    expect(stored('alloSymbolBoards__a')[0].pages[1].words[0].audioData).toBe(recording);
  });
  it('cancels a pending download if this learner’s saved board changed during the dialog',async()=>{
    const file=await editableFile(recordedBoard(),async(button,download)=>{
      put('alloSymbolBoards__a',[]);await decision('Download copy');expect(download).not.toHaveBeenCalled();
    });expect(file).toBeNull();
  });
  it.each([true,false])('copies teaching notes only when requested and omits usage records even then, notes %s',async(notes)=>{
    const source={id:'old',title:'Familiar',cols:2,words:[word('Help',{aliases:['assist'],language:'en',manualFormsOnly:true,
      reviewStatus:'needs_changes',observations:['Private record'],communicationLog:['Private record']})],
      teacherNote:'Keep the order',fctGoal:'Ask for help',fctPhase:2,fctFunction:'Attention',communicationLog:['Private record']};
    const file=await editableFile(source,async()=>{
      expect(dialog().querySelectorAll('input')).toHaveLength(1);
      const field=dialog().querySelector('[name=notes]');
      expect(field.checked).toBe(false);
      if(notes)await click(field);
      await decision('Download copy');
    });
    expect(JSON.stringify(file)).not.toContain('Private record');
    expect(file.words[0]).toMatchObject({aliases:['assist'],language:'en',manualFormsOnly:true,reviewStatus:'needs_changes'});
    for(const key of ['teacherNote','fctGoal','fctPhase','fctFunction'])expect(file[key]).toBe(notes?source[key]:undefined);
  });
  function boardWithHiddenForms() {
    const source=board();source.language='en';
    source.words[0]=word('Go',{category:'verb',formText:'Went, Going',formLanguage:'en',formLabel:'Go'});
    source.words[1]=word('Stop',{category:'verb'});
    source.words[2]=word('Went',{hidden:true});
    source.pages[1].words[0]=word('Past',{hidden:true,spokenText:'Stopped!'});
    return source;
  }
  it('keeps an omitted word out of alternative forms on every page of an editable copy',async()=>{
    const source=boardWithHiddenForms();
    const file=await editableFile(source,async()=>{await decision('Download copy');});
    expect(JSON.stringify(file)).not.toMatch(/went|stopped/i);
    expect(file.words[0].formText).toBe('Going');
    expect(file.words[1].manualFormsOnly).toBe(true);
    expect(stored('alloSymbolBoards__a')).toEqual([source]);
    const received=await receiveBoard(file);
    expect(received.words[0].formText).toBe('Going');
    expect(received.words[1].manualFormsOnly).toBe(true);
  });
  it('keeps the author’s original alternatives when the hidden cells travel with the editable file',async()=>{
    const file=await editableFile(boardWithHiddenForms(),async()=>{
      await click(dialog().querySelector('[name=hidden]'));await decision('Download copy');
    });
    expect(file.words[0].formText).toBe('Went, Going');
    expect(file.words[1].manualFormsOnly).toBeUndefined();
    expect(file.words[2].hidden).toBe(true);
  });
  it('omits masked alternatives in the portable file without promoting automatic choices to approved ones',()=>{
    const source=boardWithHiddenForms(),pack=I.buildPortableAACPackage(source);
    expect(JSON.stringify(pack)).not.toMatch(/went|stopped/i);
    expect(pack.pages[0].cells[0].approvedForms).toEqual(['Going']);
    expect(pack.pages[0].cells[1].approvedForms).toBeUndefined();
    expect(pack.pages[0].cells[1].manualFormsOnly).toBe(true);
    source.words[0].formText='Went';
    const copy=I.buildPortableAACPackage(source);
    expect(copy.pages[0].cells[0].approvedForms).toBeUndefined();
    expect(copy.pages[0].cells[0].manualFormsOnly).toBe(true);
  });
  it('prevents a stale home copy and the quick strip from bringing back an omitted hidden choice',async()=>{
    const source=board();
    source.pages[0].words[2]=word('No',{hidden:true,translatedLabel:'No'});
    source.words=[word('Outdated',{audioData:recording})];
    const file=await editableFile(source,async()=>{await decision('Download copy');});
    expect(JSON.stringify(file)).not.toMatch(/Outdated|audioData|"No"/);
    expect(file.words).toEqual(file.pages[0].words);
    expect(file.quickMask).toContain(1);
    const received=await receiveBoard(file);expect(received.quickMask).toContain(1);
  });
  it('opens a board with its only choices on a later page',async()=>{
    const source=board();source.words=[];source.pages[0].words=[];
    await mount();const copy=await receiveBoard(source);
    expect(copy.words).toEqual([]);expect(copy.pages[0].words).toEqual([]);
    expect(copy.pages[1].words.map(item=>item.label)).toEqual(['Dog','Cat']);
  });
  it('warns about the actual import size limit before offering an oversized file',async()=>{
    const size=vi.spyOn(Blob.prototype,'size','get').mockReturnValue(15*1024*1024+1);
    try{
      const file=await editableFile({id:'simple',title:'Familiar',cols:1,words:[word('Hello')]},async(button,download)=>{
        expect(download).not.toHaveBeenCalled();expect(dialog().textContent).toContain('15 MB');
        await decision('Cancel');expect(download).not.toHaveBeenCalled();await click(button);
        await decision('Download anyway');expect(download).toHaveBeenCalledOnce();size.mockRestore();
      });
      expect(file.words[0].label).toBe('Hello');
    }finally{size.mockRestore();}
  });
  it('reports a blocked download and removes its temporary link',async()=>{
    const source={id:'simple',title:'Familiar',cols:1,words:[word('Hello')]};
    put('alloSymbolBoards__a',[source]);await mount();await click('Toggle saved boards gallery');
    const create=URL.createObjectURL;
    URL.createObjectURL=()=> 'blob:sample';
    vi.spyOn(HTMLAnchorElement.prototype,'click').mockImplementation(()=>{throw new Error('blocked');});
    try{
      await click('Editable copy (.json) · Familiar');
      expect(document.querySelector('a[download]')).toBeNull();
      expect(host.textContent).toContain('The download could not start');
      expect(stored('alloSymbolBoards__a')).toEqual([source]);
    }finally{URL.createObjectURL=create;}
  });
  it('exports an independent editable board with its picture credits and leaves the source untouched',async()=>{
    const source=Object.assign(board(),{profileId:'a',speechAudioRef:'voice-key'});
    source.words[0]=word('Help',{image:validPhoto,reviewStatus:'approved',assetId:'mine',conceptId:'my-word'});
    put('alloSymbolGallery__a',[word('Help',{id:'mine',image:validPhoto,attribution:{set:'Class set',author:'Artist',license:'Example'}})]);
    put('alloSymbolBoards__a',[source]);await mount();await click('Toggle saved boards gallery');
    const create=URL.createObjectURL;let exported;
    URL.createObjectURL=blob=>{exported=blob;return 'blob:demo';};
    vi.spyOn(HTMLAnchorElement.prototype,'click').mockImplementation(()=>{});
    try{
      await click('Editable copy (.json) · Familiar');await decision('Download copy');
      const data=JSON.parse(await new Promise((resolve,reject)=>{
        const reader=new FileReader();reader.onerror=reject;reader.onload=()=>resolve(reader.result);reader.readAsText(exported);
      }));
      expect(data).toMatchObject({version:1,type:'alloBoard'});expect(data.board.profileId).toBeUndefined();expect(data.board.speechAudioRef).toBeUndefined();
      for(const copy of [data.board.words[0],data.board.pages[0].words[0]]){
        expect(copy.image).toBe(validPhoto);expect(copy.attribution).toMatchObject({set:'Class set',author:'Artist',license:'Example'});
        expect(copy.assetId).toBeUndefined();expect(copy.conceptId).toBeUndefined();expect(copy.reviewStatus).toBeUndefined();
      }
      expect(stored('alloSymbolBoards__a')).toEqual([source]);
      const roundTrip=await receiveBoard(data.board);
      expect(roundTrip.title).not.toBe(source.title);expect(roundTrip.id).not.toBe(source.id);
      expect(roundTrip.pages[0].words[0].attribution.license).toBe('Example');
    }finally{URL.createObjectURL=create;}
  });
  it('keeps the language and spoken phrase in a single Open Board file',async()=>{
    await mount();
    const picker=host.querySelector('input[accept*=".obf"]');
    const data={format:'open-board-0.1',name:'Elecciones',locale:'es_MX',buttons:[{id:'one',label:'Agua',vocalization:'Más agua, por favor'}]};
    Object.defineProperty(picker,'files',{value:[new File([JSON.stringify(data)],'words.obf')],configurable:true});
    await act(async()=>{
      picker.dispatchEvent(new Event('change',{bubbles:true}));
      await vi.waitFor(()=>expect(stored('alloSymbolBoards__a')).toHaveLength(1),{timeout:3000,interval:20});
    });
    const imported=stored('alloSymbolBoards__a')[0];
    expect(imported).toMatchObject({language:'es-MX',profileId:'a',words:[{label:'Agua',spokenText:'Más agua, por favor'}]});
  });
  it('leaves the other learner’s library alone if the selected learner changes while the file is being read',async()=>{
    const fileReader=vi.spyOn(FileReader.prototype,'readAsText').mockImplementation(function(){});
    await mount();const picker=host.querySelector('input[accept*=".obf"]');
    Object.defineProperty(picker,'files',{value:[new File(['{}'],'choices.json')],configurable:true});
    await step(()=>picker.dispatchEvent(new Event('change',{bubbles:true})));
    const reader=fileReader.mock.instances[0];expect(reader).toBeTruthy();
    await startClass();await input('Learner','b');await actOn('Back to Studio');
    await step(()=>reader.onload({target:{result:JSON.stringify(board())}}));
    expect(stored('alloSymbolBoards__a')).toEqual([]);expect(stored('alloSymbolBoards__b')).toEqual([]);
  });
});
describe('Library safety during handoffs',()=>{
  it('can resume older stories without persistent page ids and invalidates a place when the content changes',async()=>{
    readyLesson([{kind:'story',id:'book'},{kind:'practice',id:'pets'}]);
    const story={id:'book',title:'My walk',pages:[{text:'We go outside.'},{text:'I can swing.'}]};
    put('alloSavedStories__a',[story]);
    await mount();await startClass();await click('Start · After lunch');
    await actOn('Next');await actOn('Pause routine');await actOn('Save place and exit');await remountClass();
    await click('Resume · After lunch');
    expect(host.querySelector('.st-page-text').textContent).toBe('I can swing.');
    await actOn('Pause routine');await actOn('Save place and exit');
    story.pages[1].text='I have a different plan.';put('alloSavedStories__a',[story]);
    await remountClass();expect(by('Resume · After lunch')).toBeNull();expect(by('Start · After lunch')).toBeTruthy();
  });
  it('appends to the latest story and sequence libraries and refuses to replace an unreadable list',async()=>{
    put('alloSymbolBoards__a',[pictures()]);
    await mount({initialTab:'quest'});await actOn('Practice these words');
    const field=by('Choose a board page or word list');
    await input(field.getAttribute('aria-label'),Array.from(field.options).find(o=>o.textContent.includes('/ Animals')).value);
    await actOn('Add approved pictures (3)');await actOn('Review set');
    await click(all('summary').find(el=>el.textContent.includes('Make a sequence or story')));
    localStorage.setItem('alloSavedStories__a','{bad');await actOn('New Story');
    expect(localStorage.getItem('alloSavedStories__a')).toBe('{bad');
    const existing={id:'newer',title:'Changed in another window',pages:[{text:'New story'}],custom:true};
    const sequence={id:'second',title:'Other sequence',items:[word('A walk')]};
    put('alloSavedStories__a',[existing]);put('alloSchedules__a',[sequence]);
    await actOn('New Story');await actOn('New Sequence');
    const [story,other]=stored('alloSavedStories__a'),[created,prior]=stored('alloSchedules__a');
    expect(other).toEqual(existing);expect(prior).toEqual(sequence);
    expect(story.pages[1]).toMatchObject({label:'Dog',text:'See the dog',language:'en-GB',image:validPhoto});
    expect(created.items[1]).toMatchObject({label:'Dog',spokenText:'See the dog',language:'en-GB',image:validPhoto});
  });
});

describe('Direct story and sequence presentation',()=>{
  it('displays the saved name, leaves out staff prompts and contains keyboard movement',async()=>{
    put('alloSavedStories__a',[{id:'walk',title:'My walk',situation:'Private planning brief',pages:[{text:'Go outside.'},{text:'I see birds.'}]}]);
    await mount({initialTab:'stories'});await click('Open saved story: My walk');
    const open=by('Present story full screen');open.focus();await click(open);
    const reader=host.querySelector('[data-story-present-overlay]');
    expect(document.activeElement).toBe(reader);
    expect(reader.querySelector('h2').textContent).toContain('My walk');
    expect(reader.textContent).not.toContain('Private planning brief');
    expect(open.closest('[inert]')).toBeTruthy();
    await keyEvent(reader,'ArrowRight');
    expect(reader.querySelector('.ss-book-frame p').textContent).toBe('I see birds.');
    const first=by('Read storybook page aloud');
    first.focus();await keyEvent(first,'Tab',true);expect(reader.contains(document.activeElement)).toBe(true);
    await keyEvent(document.activeElement,'Escape');
    expect(host.querySelector('[data-story-present-overlay]')).toBeNull();
    expect(document.activeElement).toBe(open);expect(open.closest('[inert]')).toBeNull();
  });
  it('includes the sequence reader in switch scanning and restores its launch control on exit',async()=>{
    put('alloSymbolAccess__a',{mode:'scan',manual:true});
    await mount({initialTab:'schedule'});await input('Sequence steps, one per line','Math work\nRecess');
    await click('Generate visual sequence');const open=by('Present sequence full screen for student');await click(open);
    const reader=host.querySelector('[data-sched-present-overlay]');
    expect(document.activeElement).toBe(reader);expect(open.closest('[inert]')).toBeTruthy();
    expect(reader.querySelector('[data-scanning]')).toBeTruthy();
    await keyEvent(reader,'p');expect(reader.querySelector('[data-scanning]')).toBeNull();
    await keyEvent(reader,'p');expect(reader.querySelector('[data-scanning]')).toBeTruthy();
    await keyEvent(reader,'Escape');expect(document.activeElement).toBe(open);
  });
});

it('leaves newer edits from another window in place during story delete and save',async()=>{
  const original={id:'walk',title:'My walk',pages:[{text:'We go outside.'}]};
  put('alloSavedStories__a',[original]);
  await mount({initialTab:'stories'});await click('Open saved story: My walk');
  await click('Delete saved story: My walk');
  const external={...original,pages:[{text:'Edited elsewhere.'}]};
  put('alloSavedStories__a',[external]);await decision('Delete story');
  expect(stored('alloSavedStories__a')).toEqual([external]);
  expect(host.querySelector('.ss-story-library [role=alert]').textContent).toContain('changed');
  const other={id:'new',title:'Newer',pages:[{text:'Keep me.'}]};
  put('alloSavedStories__a',[other,external]);
  await input('Name for saved story','Another copy');await click('Save new story to library');
  const saved=stored('alloSavedStories__a');
  expect(saved).toHaveLength(3);expect(saved.slice(1)).toEqual([other,external]);
  expect(saved[0].pages[0].text).toBe('We go outside.');
});

describe('Overlay layering, host theme mirroring, and AR/ES completeness', () => {
  it('layers the modal above the host floating bot, detects body theme-contrast even with #main-content, and uses RTL-safe Garden badge positioning', async () => {
    const main = document.createElement('div');
    main.id = 'main-content';
    document.body.appendChild(main);
    document.body.classList.add('theme-contrast');
    put('alloSymbolBoards__a', [board()]);
    try {
      await mount({ initialTab: 'symbols' });
      const modal = host.querySelector('.ss-modal-root');
      expect(modal).toBeTruthy();
      expect(modal.className).toContain('ss-theme-contrast');
      const z = Number(modal.style.zIndex);
      expect(z).toBeGreaterThan(10000);
      expect(z).toBeLessThan(10030);
      const gardenTab = host.querySelector('#ss-tab-garden');
      const badge = gardenTab && Array.from(gardenTab.querySelectorAll('span')).find(el => el.style && el.style.position === 'absolute');
      expect(badge).toBeTruthy();
      expect(badge.style.insetInlineEnd || badge.getAttribute('style')).toContain('-14px');
      const colorInputs = all('#ss-profile-settings input[type="color"]');
      expect(colorInputs).toHaveLength(4);
      expect(colorInputs.every(inp => (inp.getAttribute('aria-label') || '').trim().length > 0)).toBe(true);
      const layoutCss = document.getElementById('ss-layout-css')?.textContent || '';
      expect(layoutCss).toContain('(pointer:coarse)');
      expect(layoutCss).toContain('border-inline-end:0!important');
      const themeCss = document.getElementById('ss-theme-css')?.textContent || '';
      expect(themeCss).toContain('button:disabled');
      expect(layoutCss).toContain('.ss-theme-contrast.ss-modal-root .ss-board-editor :is(.ss-primary,.ss-board-compose button[type=submit]):disabled');
      const teachCss = Array.from(document.querySelectorAll('style')).map(s => s.textContent || '').join('\n');
      expect(teachCss).toContain('.ss-theme-contrast.ss-modal-root .ss-main-modal .ss-header :is(button.ss-learner-toggle,button.ss-close-studio,button.ss-open-saved,button.ss-start-class)');
      expect(teachCss).toContain('button.ss-learner-toggle[aria-expanded=true]');
    } finally {
      document.body.classList.remove('theme-contrast');
      main.remove();
    }
  });

  it('localizes art styles, board templates, Quest/Search, Backup, Stories, and Session Complete debrief keys across EN/AR/ES', () => {
    const en = JSON.parse(readFileSync('i18n_src/en/core/_shared.json', 'utf8')).symbol_studio || {};
    const required = [
      'style_flat_vector', 'style_high_contrast', 'cat_opt_pronoun', 'cat_opt_verb',
      'tpl_core', 'tpl_mp_core16', 'qset_emotions', 'bank_topic_emotions', 'bank_batch_placeholder',
      'sequence_steps_placeholder', 'cell_display_label', 'cell_masked_label',
      'backup_export_btn', 'analytics_title', 'story_tpl_waiting_turn', 'story_save_template',
      'quest_title', 'quest_mode_img_label', 'srch_title', 'srch_mode_listen_label',
      'debrief_title', 'debrief_disclaimer', 'debrief_back_studio',
      'iep_goals_heading', 'iep_add_goal', 'iep_team_details', 'iep_target_placeholder',
      'analytics_7day', 'analytics_clear_btn', 'garden_teacher_view', 'garden_wish_placeholder',
      'story_add_page', 'story_export_html', 'story_print_btn',
      'pack_export_shareable', 'pack_comm_boards', 'pack_prepare_speech', 'pack_privacy_notice',
      'dialog_enter_name', 'dialog_please_confirm', 'dialog_continue',
      'pack_summary_counts', 'pack_summary_missing',
      'bank_status_approved', 'bank_organize_btn', 'bank_heading_count', 'bank_clear_filters',
      'sequence_load_btn', 'sequence_first_then_btn', 'sequence_now_badge', 'sequence_symbol_btn', 'sequence_photo_btn',
      'dlg_delete_pack_title', 'dlg_export_pack_title', 'dlg_clear_bank_title', 'dlg_save_story_tpl_title',
      'cb_guided_fct', 'cb_free_text_goal', 'cb_build_board_btn', 'q_tokens_earned_status', 'q_current_step_of',
      'profile_codename_label'
    ];
    for (const k of required) expect(typeof en[k], `missing EN symbol_studio.${k}`).toBe('string');
  });

  it('uses dark-mode tinted button palettes, story picture styling, themed decision dialogs, and wrapping sidebar backup controls under theme-dark', async () => {
    document.body.classList.add('theme-dark');
    put('alloSymbolBoards__a', [board()]);
    try {
      await mount({ initialTab: 'board' });
      const modal = host.querySelector('.ss-modal-root');
      expect(modal && modal.className).toContain('ss-theme-dark');
      const allCss = Array.from(document.querySelectorAll('style')).map(s => s.textContent || '').join('\n');
      expect(allCss).toContain('.ss-theme-dark .ss-stories-workspace button.ss-story-picture');
      expect(allCss).toContain('.ss-theme-dark .ss-symbols-workspace .ss-bank-filters button[aria-pressed=false]');
      const importPackBtn = Array.from(host.querySelectorAll('#ss-profile-settings button')).find(b => (b.textContent || '').includes('Import Offline Pack'));
      expect(importPackBtn).toBeTruthy();
      expect(importPackBtn.style.whiteSpace).toBe('normal');
      expect(importPackBtn.style.background).not.toContain('238, 242, 255');
      const targetInput = host.querySelector('#iep-goal-target');
      expect(targetInput).toBeTruthy();
      expect(parseInt(targetInput.style.width, 10)).toBeGreaterThanOrEqual(80);
      const exportBackupBtn = Array.from(host.querySelectorAll('#ss-profile-settings button')).find(b => (b.textContent || '').includes('Export Backup'));
      expect(exportBackupBtn).toBeTruthy();
      await click(exportBackupBtn);
      const dlg = document.querySelector('[data-symbol-studio-dialog]');
      expect(dlg).toBeTruthy();
      expect(dlg.className).toContain('ss-modal-root');
      expect(dlg.className).toContain('ss-theme-dark');
      await decision('Cancel');
    } finally {
      document.body.classList.remove('theme-dark');
    }
  });

  it('covers every canonical symbol_studio and live_aac key in Arabic and Latin American Spanish with matching placeholders', () => {
    const en = JSON.parse(readFileSync('i18n_src/en/core/_shared.json', 'utf8'));
    const placeholders = value => Array.from(String(value || '').matchAll(/\{\w+\}/g), m => m[0]).sort();
    for (const slug of ['arabic', 'spanish_latin_america']) {
      const pack = JSON.parse(readFileSync('lang/' + slug + '.js', 'utf8'));
      for (const ns of ['symbol_studio', 'live_aac']) {
        for (const [key, enVal] of Object.entries(en[ns] || {})) {
          expect(pack[ns] && Object.prototype.hasOwnProperty.call(pack[ns], key), `${slug}: missing ${ns}.${key}`).toBe(true);
          expect(String(pack[ns][key] || '').trim().length, `${slug}: empty ${ns}.${key}`).toBeGreaterThan(0);
          expect(placeholders(pack[ns][key]), `${slug}: placeholders for ${ns}.${key}`).toEqual(placeholders(enVal));
        }
      }
    }
  });
});
