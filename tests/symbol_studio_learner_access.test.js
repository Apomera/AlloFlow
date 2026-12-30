import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import { resolve } from 'node:path';
import { React, baseProps, setupSymbolStudio } from './helpers/symbol_studio_harness.js';

const require = createRequire(import.meta.url);
const { createRoot } = require(resolve(process.cwd(), 'desktop/web-app/node_modules/react-dom/client'));
const { act } = React;
const put = (k, v) => localStorage.setItem(k, JSON.stringify(v));
const read = k => JSON.parse(localStorage.getItem(k) || 'null');
const cell = label => ({ id: label, label, image: null, category: 'other' });
const choices = (extra = {}) => ({ id: 'daily', title: 'My choices', cols: 2, language: 'en',
  words: ['Help', 'Water', 'Yes', 'No'].map(cell), ...extra });
let Studio, I, root, host, voice, audios, props;
const by = name => host.querySelector('[aria-label="' + name + '"]');
const all = css => Array.from(host.querySelectorAll(css));
const button = (name, panel = host) => [...panel.querySelectorAll('button')].find(b => b.textContent.trim() === name);
const step = fn => act(async () => { fn(); for (let i = 0; i < 35; ++i) await Promise.resolve(); });
const click = el => {
  const target = typeof el === 'string' ? by(el) : el;
  expect(target, String(el)).toBeTruthy();
  expect(target.disabled, target.textContent).not.toBe(true);
  return step(() => target.click());
};
const press = (el, code, key = code) => step(() => el.dispatchEvent(new KeyboardEvent('keydown', {
  bubbles: true, cancelable: true, code, key
})));
const input = (el, value) => step(() => {
  Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), 'value').set.call(el, value);
  el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
});
const tap = i => click(all('[role=gridcell]')[i]);
const words = () => all('.ss-use-words button').map(b => b.textContent.replace('×','').trim());
const say = () => click('Speak constructed sentence');
const latest = () => voice.speak.mock.calls.at(-1)[0];
const mount = async (access = {}, extra = {}) => {
  put('alloSymbolAccess__a', {tap:'compose-only', autoClear:true, ...access});
  props = baseProps({initialTab:'board', onCallTTS:null, onCallGemini:null, onCallImagen:null, ...extra});
  root = createRoot(host);
  await step(() => root.render(React.createElement(Studio, props)));
};
const direct = async (access, extra) => {
  await mount(access,extra);
  await click('Toggle saved boards gallery');
  await click('Use board in AAC mode');
};
beforeAll(() => {
  Studio = setupSymbolStudio().SymbolStudio;
  I = window.AlloModules.SymbolStudioInternals;
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
});
beforeEach(() => {
  localStorage.clear();
  put('alloStudentProfiles',[{id:'a',name:'Avery'},{id:'b',name:'Kai'}]);
  put('alloActiveProfileId','a');
  put('alloSymbolBoards__a',[choices()]);
  host = document.createElement('div'); document.body.append(host);
  voice = { speak:vi.fn(), cancel:vi.fn(), getVoices:vi.fn(() => []) };
  vi.stubGlobal('speechSynthesis',voice);
  vi.stubGlobal('SpeechSynthesisUtterance',class { constructor(text) { this.text=text; } });
  audios = [];
  vi.stubGlobal('Audio',class {
    constructor(src){ this.src=src; this.play=vi.fn(async () => undefined); this.pause=vi.fn(); audios.push(this); }
  });
});
afterEach(async () => {
  if (root) await step(() => root.unmount());
  root = null; host.remove();
  vi.useRealTimers(); vi.restoreAllMocks(); vi.unstubAllGlobals(); localStorage.clear();
});

describe('Messages belong to the learner who selected them', () => {
  it('clears only the completed selections, even for a repeated word', async () => {
    await direct(); await tap(1); await say();
    const first = latest();
    await tap(1); await tap(0);
    expect(voice.speak).toHaveBeenCalledTimes(1);
    await step(() => first.onend());
    expect(words()).toEqual(['Water','Help']);
    await say(); await step(() => latest().onend());
    expect(words()).toEqual([]);
  });
  it('preserves a replacement that has exactly the same label', async () => {
    await direct(); await tap(1); await say();
    const first = latest();
    await click(all('.ss-use-words button')[0]); await tap(1);
    await step(() => first.onend());
    expect(words()).toEqual(['Water']);
  });
  it('keeps a failed message visible and retries without adding another word', async () => {
    await direct(); await tap(1); await say();
    const first = latest(), stale = first.onend;
    await step(() => first.onerror({error:'synthesis-failed'}));
    expect(words()).toEqual(['Water']);
    expect(host.querySelector('.ss-voice-issue [role=status]').textContent).toContain('Water');
    await click(button('Show my message'));
    expect(host.querySelector('.ss-voice-issue strong').textContent).toBe('Water');
    await click(button('Try again'));
    expect(latest().text).toBe('Water');
    await step(stale);
    expect(words()).toEqual(['Water']);
    await step(() => latest().onend());
    expect(words()).toEqual([]);
    expect(host.querySelector('.ss-voice-issue')).toBeNull();
  });
  it('does not replay a deleted message after a delayed error', async () => {
    await direct(); await tap(1); await say();
    await click(all('.ss-use-words button')[0]);
    await step(() => latest().onerror());
    expect(words()).toEqual([]);
    expect(button('Try again')).toBeFalsy();
  });
  it('handles global mute during a message and ignores a late success', async () => {
    await direct(); await tap(1); await say();
    const stale = latest().onend;
    await step(() => window.dispatchEvent(new CustomEvent('alloflow-mute-changed',{detail:{muted:true}})));
    await step(stale);
    expect(words()).toEqual(['Water']);
    expect(by('Speak constructed sentence').disabled).toBe(false);
    expect(button('Try again')).toBeTruthy();
  });
  it('still allows a single failed word to be shown in speak-only mode', async () => {
    await direct({tap:'speak-only'}); await tap(0);
    await step(() => latest().onerror());
    expect(words()).toEqual([]);
    await click(button('Show my message'));
    expect(host.querySelector('.ss-voice-issue strong').textContent).toBe('Help');
    await click(button('Try again')); await step(() => latest().onend());
    expect(words()).toEqual([]);
    expect(voice.speak).toHaveBeenCalledTimes(2);
  });
  it('can replay only the interrupted phrase without clearing the newer choice', async () => {
    await direct({tap:'speak-compose'}); await tap(1); await say();
    const stale = latest().onend;
    await tap(0); await step(stale);
    expect(words()).toEqual(['Water','Help']);
    expect(by('Speak constructed sentence').disabled).toBe(false);
    expect(host.querySelector('.ss-voice-issue [role=status]').textContent).toContain('Water');
    await step(() => latest().onend());
    await go('Try again');expect(latest().text).toBe('Water');
    await step(() => latest().onend());
    expect(words()).toEqual(['Help']);
  });
  it('respects automatic clearing off after a retry and after a normal success', async () => {
    await direct({autoClear:false}); await tap(1); await say();
    await step(() => latest().onerror()); await click(button('Try again'));
    await step(() => latest().onend()); await say(); await step(() => latest().onend());
    expect(words()).toEqual(['Water']);
  });
  it('honors an actual audio end, not the media play promise', async () => {
    await direct({}, {onCallTTS: async () => 'data:audio/wav;base64,UklGRgAAAAE='});
    await tap(1); await say();
    expect(audios).toHaveLength(1); await tap(0);
    expect(words()).toEqual(['Water','Help']);
    await step(() => audios[0].onended());
    expect(words()).toEqual(['Help']);
  });
});

const surface = () => host.querySelector('.ss-scan-player');
const advance = () => press(surface(),'ArrowRight');
const select = () => press(surface(),'Space',' ');
const active = () => surface().querySelector('[aria-current=true]');
const reach = async predicate => {
  for (let k=0;k<20 && !predicate();++k) await advance();
  expect(predicate(),surface().textContent).toBeTruthy();
};
const action = async id => {
  await reach(() => active()?.dataset.scanAction===id);
  await select();
};
const menu = async () => {
  await reach(() => active()?.dataset.scanStop==='actions');
  await select();
};
const scan = async (access = {}) => {
  await mount({mode:'scan',manual:true,compose:true,...access});
  await click('Toggle saved boards gallery');
  await click(host.querySelector('[data-scan-board-id=daily]'));
  surface().focus();
};
describe('Switch access without a pointer or extra keys', () => {
  it('builds, repairs and plays a phrase with Next and Select',async () => {
    await scan();
    await select(); await advance(); await select();
    await menu(); await action('undo');
    await advance(); await advance(); await select();
    await menu(); await action('speak');
    expect(latest().text).toBe('Help Yes');
    expect(document.activeElement).toBe(surface());
    await step(() => latest().onend());
    await menu(); await action('askClear');
    expect(active().dataset.scanAction).toBe('keep');
    await select(); await action('askClear'); await action('clear');
    expect(host.querySelector('[data-scan-sentence-strip]').textContent).not.toContain('Help');
  });
  it('uses the last stop of a row to back out without choosing a word',async () => {
    await scan({scanPattern:'row-col'});
    await select(); await advance(); await advance();
    expect(active().dataset.scanStop).toBe('rows');
    await select();
    expect(voice.speak).not.toHaveBeenCalled();
    expect(all('[data-scan-row-active=true]')).toHaveLength(2);
    await advance(); await select(); await select(); await menu(); await action('speak');
    expect(latest().text).toBe('Yes');
  });
  it('resumes from pause without activating the highlighted choice',async () => {
    await scan();
    await press(surface(),'KeyP','p');
    expect(active().getAttribute('aria-label')).toBe('Resume scanning');
    await advance(); await select();
    expect(voice.speak).not.toHaveBeenCalled();
    await select(); expect(latest().text).toBe('Help');
    await menu(); await action('pause');
    expect(active().getAttribute('aria-label')).toBe('Resume scanning');
    await select(); expect(voice.speak).toHaveBeenCalledTimes(1);
  });
  it('lets a single timed switch reach the phrase, repair and try again',async () => {
    vi.useFakeTimers();
    await scan({manual:false,scanSpeed:1000});
    await select(); await step(() => vi.advanceTimersByTime(4000));
    expect(active()?.dataset.scanStop).toBe('actions');
    await select(); expect(active().dataset.scanAction).toBe('speak');
    await select(); expect(latest().text).toBe('Help');
    await step(() => latest().onerror());
    await step(() => vi.advanceTimersByTime(4000));
    await select(); expect(active().dataset.scanAction).toBe('retry');
    await select(); expect(latest().text).toBe('Help');
    expect(voice.speak).toHaveBeenCalledTimes(3);
  });
  it('filters quick phrases using the same masked choices as the touch board',async () => {
    put('alloSymbolBoards__a',[choices({quickMask:[0,3]})]);
    await scan();
    await menu(); await action('quick');
    const panel=host.querySelector('[data-scan-actions=quick]');
    expect(panel.textContent).not.toMatch(/Help|Yes/);
    expect(panel.textContent).toContain('No');
    await select(); expect(latest().text).toBe('No');
    expect(host.querySelector('[data-scan-sentence-strip]').textContent).not.toContain('No');
  });
  it('keeps the active voice safe from auditory scan cues',async () => {
    await scan({cues:true});
    await select(); const spoken = latest();
    await menu(); await action('speak'); const phrase = latest();
    expect(spoken.text).toBe('Help'); expect(phrase.text).toBe('Help');
    await advance(); await advance();
    expect(latest()).toBe(phrase);
    await step(() => phrase.onend());
    await advance(); expect(latest().text).toBe('No');
  });
});

const startClass = () => click(host.querySelector('.ss-start-class'));
const go = label => click(button(label));
const story = {id:'walk',title:'My walk',pages:[{text:'We go outside.'},{text:'I can swing.'}]};
const usual = 'My communication board';
const offer = 'Offer communication during this activity';
const outdoors = choices({id:'play',title:'Playground',words:['Outside','Swing'].map(cell)});
const library = () => {
  put('alloSymbolBoards__a',[choices(),outdoors]);
  put('alloSavedStories__a',[story]);
  put('alloSymbolRoutines__a',[{id:'full',title:'Day',profileId:'a',
    talk:{kind:'board',id:'daily'},steps:[{kind:'story',id:'walk'},{kind:'board',id:'play'}]}]);
  put('alloSavedStories__b',[story]);
  put('alloSymbolBoards__b',[choices({title:'Kai’s own board',words:['Green','Yellow'].map(cell)})]);
};
const reopen = async (prefs={}) => {
  await step(() => root.unmount());root=null;
  await mount(prefs);await startClass();
};
describe('A familiar communication board and a private unfinished message', () => {
  it('keeps pins and recency separate from an assignment and scopes the assignment by learner',async () => {
    library(); await mount(); await startClass();
    await click('Pin · Playground'); await click('Details for My walk');
    expect(by(offer).value).toBe('board:daily');
    await input(by(usual),'board:play');
    expect(by(offer).value).toBe('board:play');
    await click('Unpin · Playground'); await click('Pin · My choices');
    await click('Start · My choices'); await click('Finish session');
    await click(button('Finish session',document.querySelector('[data-symbol-studio-dialog]')));
    await reopen(); await click('Details for My walk');
    expect(by(usual).value).toBe('board:play');
    expect(by(offer).value).toBe('board:play');
    await click('Details for Day'); expect(by(offer).value).toBe('board:daily');
    await input(by('Learner'),'b'); await click('Details for My walk');
    expect(by(usual).value).toBe('');
    expect(by(offer).selectedOptions[0].textContent).toBe('Kai’s own board');
    expect(read('alloSymbolFavorites__b')).toBeNull();
  });
  it('never falls through to another board for an unavailable assignment, and offers recovery',async () => {
    library(); put('alloSymbolFavorites__a',[{id:'board:gone',profileId:'a',usual:true}]);
    await mount(); await startClass(); await click('Details for My walk');
    expect(host.textContent).toContain('This board is unavailable');
    expect(by(offer).value).toBe('none');
    await click('Preview · My walk');expect(button('Communicate')).toBeFalsy();
    await go('Back to setup'); await input(by(usual),'board:play');
    await click('Preview · My walk');await go('Communicate');
    expect(all('[role=gridcell]')[0].textContent).toContain('Outside');
    expect(read('alloSymbolFavorites__a').filter(v=>v.usual).map(v=>v.id)).toEqual(['board:play']);
  });
  it('persists only requested links, including an explicit opt-out, and can go back to the default',async () => {
    library();await mount();await startClass();await click('Details for My walk');
    await input(by(offer),'board:play');await reopen();await click('Details for My walk');
    expect(by(offer).value).toBe('board:daily');
    await input(by(offer),'board:play');await go('Remember for this activity');
    await reopen();await click('Details for My walk');expect(by(offer).value).toBe('board:play');
    await input(by(offer),'none');await go('Remember for this activity');await reopen();
    await click('Preview · My walk');expect(button('Communicate')).toBeFalsy();
    await go('Back to setup');await click('Details for My walk');await go('Use default board');
    await reopen();await click('Details for My walk');expect(by(offer).value).toBe('board:daily');
  });
  it('restores the same folder and words for a story detour and forgets them after finishing',async () => {
    library();
    put('alloSymbolBoards__a',[choices({pages:[{id:'main',title:'Home',cols:2,words:choices().words},
      {id:'zoo',title:'Animals',cols:2,words:['Cat','Dog'].map(cell)}]})]);
    await mount();await startClass();await click('Preview · My walk');await go('Next');await go('Communicate');
    await click(all('.ss-use-pages [role=tab]')[1]);await tap(1);
    expect(words()).toEqual(['Dog']);await click('Back to My walk');
    expect(host.querySelector('.st-page-text').textContent).toBe('I can swing.');
    await go('Communicate');expect(words()).toEqual(['Dog']);
    expect(host.querySelector('.ss-use-pages [aria-selected=true]').textContent).toContain('Animals');
    await click('Back to My walk');await go('Back to setup');await click('Preview · My walk');await go('Communicate');
    expect(words()).toEqual([]);expect(all('[role=gridcell]')[0].textContent).toContain('Help');
    expect(read('alloAACUsage__a')).toBeNull();
  });
  it('allows a switch user to bring a draft back, then discard it without a pointer',async () => {
    library();await mount({mode:'scan',manual:true,compose:true});await startClass();
    await click('Preview · My walk');await go('Communicate');
    await advance();await select();await menu();await action('return');
    expect(host.querySelector('.st-page-text').textContent).toBe('We go outside.');
    await go('Communicate');expect(host.querySelector('[data-scan-sentence-strip]').textContent).toContain('Water');
    await menu();await action('askClear');await action('clear');await menu();await action('return');
    await go('Communicate');expect(host.querySelector('[data-scan-sentence-strip]').textContent).not.toContain('Water');
    expect(read('alloAACUsage__a')).toBeNull();
  });
  it('restores the draft within the same routine step but never serializes it to a saved place',async () => {
    library();await mount();await startClass();await click('Start · Day');
    await go('Communicate');await tap(1);await click('Back to My walk');
    await go('Pause routine');await go('Resume');await go('Communicate');
    expect(words()).toEqual(['Water']);await click('Back to My walk');
    await go('Pause routine'); await go('Save place and exit');
    const pause = read('alloSymbolClassPlace__a__full');
    expect(pause).toBeTruthy();expect(JSON.stringify(pause)).not.toMatch(/Water|conversation|strip/);
    await reopen();await click('Resume · Day');await go('Communicate');expect(words()).toEqual([]);
  });
});

describe('Confirm speech and choose related pictures locally', () => {
  const validPhoto = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/qS8AAAAASUVORK5CYII=';
  const otherPhoto = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
  const startList = async (language,text) => {
    await click(host.querySelector('.ss-command-list'));
    await input(by('Words or phrases'),text);
    await input(by('Language for this board'),language);
  };
  const add = () => click(host.querySelector('.ss-list-panel .ss-primary'));
  const bank = fn => {const old=window.AlloModules.SymbolBank;window.AlloModules.SymbolBank={pictureForWordAsync:fn};return () => {window.AlloModules.SymbolBank=old;};};
  it.each([['ar','rtl',['ماء','نعم','لا','استراحة']],['es','ltr',['Agua','Sí','No','Descanso']]])(
    'previews %s without translating and applies only the teacher’s local selections',async (language,dir,labels) => {
      const ai=vi.fn(),lookup=vi.fn(async q=>['water','yes','no','rest'].includes(q.toLowerCase())?{word:q,dataUri:validPhoto}:null);
      const restore=bank(lookup);
      try {
        await mount({},{onCallGemini:ai}); await startList(language,labels.join('\n'));
        expect(host.querySelector('.ss-list-preview ol').dir).toBe(dir);
        await go('Hear first choice');expect(latest().lang).toBe(language);expect(latest().text).toBe(labels[0]);
        await add();expect(ai).not.toHaveBeenCalled();
        const cards = all('.ss-related-pictures label');
        expect(cards.length).toBe(language==='ar'?4:3);
        expect(cards.at(-1).textContent).toContain('rest');
        expect(cards.every(n=>!n.querySelector('input').checked)).toBe(true);
        await click(cards[0].querySelector('input'));await go('Use selected pictures (1)');
        expect(all('.ss-review-change').length).toBe(language==='ar'?1:2);
        expect(read('alloSymbolGallery__a') || []).toHaveLength(0);
        expect(all('.ss-review-line strong').map(n=>n.textContent)).toEqual(labels);
        expect(lookup.mock.calls.every(([,opts])=>opts.offlineOnly)).toBe(true);
        await click('Save');const saved=read('alloSymbolBoards__a').find(x=>x.id!=='daily');
        expect(saved.language).toBe(language);
        expect(saved.words.map(c=>c.label)).toEqual(labels);
        expect(saved.words[0].attribution.set).toContain('Mulberry');expect(saved.words.at(-1).image).toBeFalsy();
      } finally {restore();}
    });
  it('preserves an approved choice and excludes flagged pictures',async () => {
    const restore=bank(async q=>({word:q,dataUri:otherPhoto}));
    put('alloSymbolGallery__a',[{id:'mine',label:'ماء',image:validPhoto,reviewStatus:'approved'},
      {id:'wrong',label:'Not for use',image:otherPhoto,reviewStatus:'needs_changes'}]);
    try {
      await mount();await startList('ar','ماء\nنعم');await add();
      expect(all('.ss-related-pictures')).toHaveLength(0);await click('Save');
      const saved=read('alloSymbolBoards__a').find(x=>x.id!=='daily');
      expect(saved.words[0].image).toBe(validPhoto);expect(saved.words[1].image).toBeFalsy();
    } finally {restore();}
  });
  it('cancels a language change and undoes a new page with its language in a single step',async () => {
    await mount();await startList('ar','ماء\nنعم');await go('Cancel');
    await startList('es','Agua\nSí');await add();
    await startList('ar','ماء\nنعم');await input(by('Where to add the choices'),'new');await add();
    expect(by('Board language').value).toBe('ar');
    await click('Undo last board edit');expect(by('Board language').value).toBe('es');
    await click('Undo last board edit');expect(by('Board language').value).toBe('en');
  });
  it('discards a late list suggestion after undo',async () => {
    const responses=[];
    const restore=bank(q=>q==='water'?new Promise(resolve=>responses.push(resolve)):Promise.resolve(null));
    try {
      await mount();await startList('es','Agua');await add();expect(responses.length).toBeGreaterThan(0);
      await click('Undo last board edit');
      await step(()=>responses.forEach(resolve=>resolve({word:'water',dataUri:validPhoto})));
      expect(all('.ss-related-pictures')).toHaveLength(0);expect(all('.ss-review-change')).toHaveLength(0);
    } finally {restore();}
  });
});

describe('Edit from the classroom library', () => {
  const decision = name => click(button(name,document.querySelector('[data-symbol-studio-dialog]')));
  const edit = () => click('Edit board · Playground');
  const prep = async () => {
    library();await mount();await startClass();
    await input(by('Search saved activities'),'play');await input(by('Filter activities'),'board');
    await click('Details for Playground');host.querySelector('.ss-class-main').scrollTop = 125;
    await edit();expect(by('Board title').value).toBe('Playground');
    expect(host.querySelector('.ss-library-edit')).toBeTruthy();
    expect(host.querySelector('.ss-library-edit').textContent).toContain('Avery');
    expect(by('Remove Outside from board')).toBeTruthy();expect(by('Remove Help from board')).toBeNull();
  };
  const expectRestored = (name='Playground') => {
    expect(by('Search saved activities').value).toBe('play');
    expect(by('Filter activities').value).toBe('board');
    expect(host.querySelector('.ss-class-main').scrollTop).toBe(125);
    expect(document.activeElement).toBe(by('Edit board · '+name));
  };
  it('updates just the intended board and returns to the prior query, scroll and edit control',async () => {
    await prep();await input(by('Board title'),'Play outside');
    await go('Save changes');
    expectRestored('Play outside');
    expect(read('alloSymbolBoards__a').map(b=>[b.id,b.title])).toEqual([['daily','My choices'],['play','Play outside']]);
    expect(read('alloSymbolFavorites__a')).toBeNull();
  });
  it('offers an explicit way to see a renamed board outside the current filter',async () => {
    await prep();await input(by('Board title'),'Outside');await go('Save changes');
    expect(by('Search saved activities').value).toBe('play');
    expect(document.activeElement).toBe(button('Show saved board'));
    await go('Show saved board');expect(by('Search saved activities').value).toBe('');
    expect(document.activeElement).toBe(by('Edit board · Outside'));
  });
  it('keeps a copy independent and returns to the original item',async () => {
    await prep();await input(by('Board title'),'Play at home');await go('Save a copy');
    expectRestored();const allBoards=read('alloSymbolBoards__a');
    expect(allBoards).toHaveLength(3);
    expect(allBoards[0].title).toBe('Play at home');expect(allBoards[0].id).not.toBe('play');
    expect(allBoards.find(b=>b.id==='play').title).toBe('Playground');
    await go('Show saved board');expect(document.activeElement).toBe(by('Edit board · Play at home'));
  });
  it('preserves the board and the library after a cancelled edit or declined discard',async () => {
    await prep();await input(by('Board title'),'Do not save');await click(host.querySelector('[data-cancel-class-edit]'));
    await decision('Keep editing');expect(by('Board title').value).toBe('Do not save');
    await click(host.querySelector('[data-cancel-class-edit]'));await decision('Discard changes');
    expectRestored();await go('Back to Studio');expect(by('Board title').value).toBe('Playground');
    expect(read('alloSymbolBoards__a')[1].title).toBe('Playground');
  });
  it('protects another unsaved board and lets a teacher keep it as a copy before editing',async () => {
    library();await mount();await input(by('New board cell word'),'Unfinished');await click('Add cell to board');
    await startClass();await click('Details for Playground');await edit();await decision('Cancel');
    expect(by('Edit board · Playground')).toBeTruthy();await edit();await decision('Save a copy and open');
    expect(read('alloSymbolBoards__a').some(b=>b.words[0]?.label==='Unfinished')).toBe(true);
    expect(by('Board title').value).toBe('Playground');
    await click(host.querySelector('[data-cancel-class-edit]'));expect(by('Edit board · Playground')).toBeTruthy();
  });
  it('gives each Load button a unique visible board name in its accessible label',async () => {
    library();await mount();await click('Toggle saved boards gallery');
    const labels=all('.ss-saved-card button[aria-label=Load]').map(b=>b.getAttribute('aria-labelledby').split(' ').map(id=>document.getElementById(id).textContent).join(' '));
    expect(labels).toEqual(['Load My choices','Load Playground']);
  });
  it('labels an immediate launch and keeps Saved activities available for a preview',async () => {
    put('alloSymbolBoards__a',[]);
    put('alloSymbolQuickBoards__a',[{id:'first',title:'Read then play',mode:'firstthen',language:'en',data:{ftFirstLabel:'Read',ftThenLabel:'Play'}}]);
    await mount();expect(by('Start now · Read then play')).toBeTruthy();
    await click(host.querySelector('.ss-open-saved'));await go('Preview as learner');
    expect(read('alloSymbolFavorites__a')).toBeNull();await click('Back to setup');await go('Back to Studio');
    await startClass();expect(host.querySelector('[data-qb-present-overlay]')).toBeTruthy();
    expect(read('alloSymbolFavorites__a')[0].id).toBe('quick:first');
  });
});

const validPhoto = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/qS8AAAAASUVORK5CYII=';
const savedFind = (method='listen') => {
  const board = choices({words:['Cat','Dog','Bird'].map(k=>({...cell(k),image:validPhoto}))});
  const pictured=I.preparedStudioWords({owner:'a',boards:[board]}).entries;
  const set={id:'pets',title:'Pets',method,profileId:'a',words:pictured.map(c=>I.practiceWord(c))};
  put('alloSymbolBoards__a',[board]);put('alloSymbolPracticeSets__a',[set]);
  return {board,set};
};
const openRecords = async () => {
  await click(host.querySelector('#ss-tab-garden'));
  await click(host.querySelector('[data-count=practice]'));
};
const playSet = async (size, choose) => {
  for (let i=0;i<size;i++) {
    const utterance=latest();
    const pick=await choose(utterance.text,utterance);
    await click(pick);
    await go(i===size-1?'Finish practice':'Next word');
  }
  expect(host.textContent).toContain('Practice complete');
  expect(host.querySelector('[data-practice-evidence]')).toBeNull();
  await go('Done');
};
const eventsKey='alloSymbolPracticeLog__a', usageKey='alloAACUsage__a', familiarityKey='alloSymbolFamiliarity__a';
describe('Practice evidence and a teacher-reviewed follow-up',()=>{
  it('distinguishes sound failures, requested help and no reveal, then rehearses and runs just the two words',async()=>{
    const {set}=savedFind();
    await mount();await startClass();await click('Start · Pets');
    await playSet(3,async (word,utterance)=>{
      if (word==='Dog') {
        await step(()=>utterance.onerror({error:'synthesis-failed'}));
        expect(host.textContent).toContain('Sound is unavailable');
      } else if (word==='Bird') {
        await go('Show word');
        await step(()=>utterance.onerror({error:'late-error'}));
      } else await step(()=>utterance.onend());
      return word==='Cat'?'Dog':word;
    });
    expect(read(eventsKey)).toHaveLength(3);
    expect(read(eventsKey)).toEqual(expect.arrayContaining([
      expect.objectContaining({label:'Cat',picked:'Dog',wordShown:false,promptReason:'none',correct:false,pickedSource:{...set.words[1].source}}),
      expect.objectContaining({label:'Dog',picked:'Dog',wordShown:true,promptReason:'sound',correct:true}),
      expect.objectContaining({label:'Bird',picked:'Bird',wordShown:true,promptReason:'requested',correct:true})
    ]));
    await go('Back to Studio');await openRecords();
    const detail=key=>host.querySelector('[data-practice-evidence="'+key+'"]').closest('li').textContent;
    expect(detail('none')).toMatch(/Target word · Cat.*Chosen word · Dog.*Word was not shown/);
    expect(detail('requested')).toMatch(/Bird.*Show word was selected/);
    expect(detail('sound')).toMatch(/Dog.*sound was unavailable/);
    await go('Practice Cat and Dog');
    expect(all('.st-pr-review strong').map(x=>x.textContent)).toEqual(['Cat','Dog']);
    expect(host.textContent).toContain('two-word round');
    expect(button('Save for Avery')).toBeFalsy();
    await go('Preview as learner');await playSet(2,word=>word);
    expect(read(eventsKey)).toHaveLength(3);
    await go('Start practice');await playSet(2,word=>word);
    expect(read(eventsKey)).toHaveLength(5);
    expect(read(eventsKey).slice(-2).every(r=>!r.activityId && r.correct)).toBe(true);
    expect(read('alloSymbolPracticeSets__a')).toEqual([set]);
    expect(read(usageKey)).toBeNull();
  });
  it('leaves old help unknown and asks for review when one original picture is no longer available',async()=>{
    const {board}=savedFind();
    const record={kind:'practice',id:'older',ts:new Date().toISOString(),label:'Cat',correct:false,picked:'Dog',wordShown:true,activityId:'pets'};
    put(eventsKey,[record,{...record,id:'else',profileId:'b',picked:'Other learner'}]);
    put('alloSymbolBoards__a',[{...board,words:board.words.map(w=>w.label==='Dog'?{...w,hidden:true}:w)}]);
    await mount();await openRecords();
    expect(host.textContent).toContain('Prompt details were not recorded');
    expect(host.textContent).not.toContain('Other learner');
    await go('Practice Cat and Dog');
    expect(host.textContent).toContain('Check both words before starting');
    expect(button('Start practice')).toBeFalsy();
    expect(read(eventsKey)[0]).toEqual(record);
  });
  it('identifies picture matching without inferring an independent response',async()=>{
    savedFind('match');await mount();await startClass();await click('Start · Pets');
    const expected=host.querySelector('.st-sample').alt;
    await click(expected);
    const records=read(eventsKey);
    expect(records).toHaveLength(1);
    expect(records[0]).toMatchObject({label:expected,picked:expected,promptReason:'picture',correct:true});
    expect(records[0].independent).toBeUndefined();
  });
});

const policy=()=>by('Communication selections');
const switchOrTouch=async mode=>{
  if(mode==='scan'){await select();await menu();await action('return');}
  else {await tap(0);await click('Back to My walk');}
};
describe('Communication recording follows the Start Class choice',()=>{
  for(const mode of ['touch','scan']){
    for(const choice of ['save','private']){
      it(mode+' honors '+choice+' across a story detour and leaves Preview unrecorded',async()=>{
        library();await mount({mode,manual:true,compose:true});await startClass();
        expect(policy().value).toBe('auto');
        await input(policy(),choice);
        await click('Preview · My walk');await go('Communicate');await switchOrTouch(mode);
        expect(read(usageKey)).toBeNull();expect(read(familiarityKey)).toBeNull();
        await go('Back to setup');expect(policy().value).toBe(choice);
        await click('Start · My walk');await go('Communicate');await switchOrTouch(mode);
        await go('Communicate');
        if(mode==='scan'){await menu();await action('return');}else await click('Back to My walk');
        if(choice==='save'){
          const rows=read(usageKey).a.sessions;
          expect(rows).toHaveLength(1);
          expect(rows[0].entries).toEqual([expect.objectContaining({label:'Help',displayLabel:'Help'})]);
          expect(read(familiarityKey).help.taps).toBe(1);
        }else{
          expect(read(usageKey)).toBeNull();expect(read(familiarityKey)).toBeNull();
        }
        expect(read(eventsKey)).toBeNull();
      });
    }
  }
  it('does not carry a switch opt-in to another learner or a new launch',async()=>{
    library();await mount({mode:'scan',manual:true});await startClass();
    await input(policy(),'save');await input(by('Learner'),'b');
    expect(policy().value).toBe('auto');
    await input(by('Learner'),'a');expect(policy().value).toBe('auto');
    await input(policy(),'save');await go('Back to Studio');await startClass();
    expect(policy().value).toBe('auto');
  });
  it('saves a request count without copying the message and retries a failed storage write once',async()=>{
    library();await mount();await startClass();await input(policy(),'save');
    await click('Start · My choices');await tap(1);await say();
    await step(()=>latest().onerror());await go('Try again');await step(()=>latest().onend());
    const write=Storage.prototype.setItem;
    const fail=vi.spyOn(Storage.prototype,'setItem').mockImplementation(function(k,v){
      if(k===usageKey)throw new Error('test device full');return write.call(this,k,v);
    });
    await click('Finish session');await click(button('Finish session',document.querySelector('[data-symbol-studio-dialog]')));
    expect(read(usageKey)).toBeNull();expect(read(familiarityKey)).toBeNull();
    expect(host.textContent).toContain('could not save');
    fail.mockRestore();
    await go('Save selections in Word Garden');
    const sessions=read(usageKey).a.sessions;
    expect(sessions).toHaveLength(1);
    expect(sessions[0].entries).toHaveLength(3);
    expect(sessions[0].entries[2]).toEqual({label:'__UTTERANCE__',eventType:'speech_request',length:1,ts:expect.any(String)});
    expect(read(familiarityKey).water.taps).toBe(1);
    expect(button('Save selections in Word Garden')).toBeFalsy();
  });
});

describe('Returning to the activity list',()=>{
  it('ignores a pending Details focus after a quick return to a filtered card',async()=>{
    library();await mount();await startClass();
    await input(by('Search saved activities'),'walk');
    const queued=[];
    vi.spyOn(window,'requestAnimationFrame').mockImplementation(fn=>queued.push(fn));
    await click('Details for My walk');await go('Back to activities');
    await step(()=>queued.splice(0).forEach(fn=>fn(10)));
    expect(document.activeElement).toBe(by('Details for My walk'));
    expect(by('Search saved activities').value).toBe('walk');
  });
});

describe('Keyboard AAC shortcuts, RTL pinned core row, and button semantics',()=>{
  it('supports Backspace to undo and Ctrl+Enter to speak from a gridcell without leaving the grid',async()=>{
    await direct();
    const cell0=all('[role=gridcell]')[0], cell1=all('[role=gridcell]')[1];
    cell0.focus();
    await press(cell0,'Enter');
    await press(cell1,'Enter');
    expect(words()).toEqual(['Help','Water']);
    await press(cell1,'Backspace');
    expect(words()).toEqual(['Help']);
    await step(()=>cell1.dispatchEvent(new KeyboardEvent('keydown',{bubbles:true,cancelable:true,code:'Enter',key:'Enter',ctrlKey:true})));
    expect(voice.speak).toHaveBeenCalledTimes(1);
    expect(latest().text).toBe('Help');
  });
  it('keeps pinned core row right-to-left on multi-page Arabic boards and uses type=button on page tabs',async()=>{
    const arBoard={
      id:'ar-multi', title:'لوحتي', language:'ar', cols:2, pinCoreRow:true,
      pages:[
        {id:'p1',title:'الرئيسية',cols:2,words:[cell('ماء'),cell('مساعدة')]},
        {id:'p2',title:'طعام',cols:2,words:[cell('خبز'),cell('تفاح')]}
      ]
    };
    put('alloSymbolBoards__a',[arBoard]);
    await mount();
    await click('Toggle saved boards gallery');
    await click(all('.ss-saved-card button[aria-label="Load"]')[0]);
    const pageButtons=all('[data-board-page-id]');
    expect(pageButtons.length).toBe(2);
    expect(pageButtons.every(b=>b.getAttribute('type')==='button')).toBe(true);
    await click('Toggle saved boards gallery');
    await click('Use board in AAC mode');
    await click('طعام');
    const coreRow=host.querySelector('[data-pinned-core-row="true"]');
    expect(coreRow).toBeTruthy();
    expect(coreRow.getAttribute('dir')).toBe('rtl');
  });
  it('uses type=button on all top-level Studio tabs and mirrors ArrowLeft/ArrowRight in RTL',async()=>{
    await mount();
    const tabs=all('[role="tab"][id^="ss-tab-"]');
    expect(tabs.length).toBeGreaterThanOrEqual(9);
    expect(tabs.every(t=>t.getAttribute('type')==='button')).toBe(true);
    const prevDir=document.documentElement.dir;
    try {
      document.documentElement.dir='rtl';
      const activeIdx=tabs.findIndex(t=>t.getAttribute('aria-selected')==='true');
      expect(activeIdx).toBeGreaterThanOrEqual(0);
      await press(tabs[activeIdx],'ArrowLeft');
      const nextIdx=(activeIdx+1)%tabs.length;
      expect(tabs[nextIdx].getAttribute('aria-selected')).toBe('true');
      await press(tabs[nextIdx],'ArrowRight');
      expect(tabs[activeIdx].getAttribute('aria-selected')).toBe('true');
    } finally {
      document.documentElement.dir=prevDir;
    }
  });
  it('gives saved sequence Load buttons unique accessible names with type=button',async()=>{
    put('alloSchedules__a',[
      {id:'sc1',title:'Morning Routine',items:[cell('Unpack'),cell('Read')]},
      {id:'sc2',title:'Afternoon Pack',items:[cell('Pack up'),cell('Bus')]}
    ]);
    await mount();
    await click(host.querySelector('#ss-tab-schedule'));
    await click('Toggle saved sequences');
    const loads=all('button[aria-label="Load"]');
    expect(loads).toHaveLength(2);
    const labelText=el=>el.getAttribute('aria-labelledby').split(/\s+/).map(id=>host.querySelector('#'+id)?.textContent).join(' ');
    expect(labelText(loads[0])).toBe('Load Morning Routine');
    expect(labelText(loads[1])).toBe('Load Afternoon Pack');
    expect(loads[0].getAttribute('type')).toBe('button');
    expect(loads[1].getAttribute('type')).toBe('button');
  });
  it('exports RTL offline story/sequence HTML with focus-visible and switch-accessible offline board HTML',async()=>{
    const storyHtml=I.buildStandaloneStoryHTML({title:'قصتي',language:'ar',pages:[{text:'مرحبا',language:'ar'}]});
    expect(storyHtml).toContain('<html lang="ar" dir="rtl">');
    expect(storyHtml).toContain('var rtl=document.documentElement.dir==="rtl"');
    expect(storyHtml).toContain(':focus-visible');
    expect(storyHtml).toContain('prefers-reduced-motion');

    const seqHtml=I.buildStandaloneSequenceHTML({title:'روتيني',language:'ar',items:[{label:'قراءة',language:'ar'}]});
    expect(seqHtml).toContain('<html lang="ar" dir="rtl">');
    expect(seqHtml).toContain('sb.type="button"');
    expect(seqHtml).toContain(':focus-visible');
  });
  it('steps through non-spacer cells with Previous/Next in Cell Inspector and includes prompt reasons in IEP report HTML',async()=>{
    const spacedBoard={
      id:'spaced', title:'Spaced Board', language:'en', cols:3,
      words:[cell('Water'), {id:'sp1',isSpacer:true}, cell('Help')]
    };
    put('alloSymbolBoards__a',[spacedBoard]);
    await mount();
    await click('Toggle saved boards gallery');
    await click(all('.ss-saved-card button[aria-label="Load"]')[0]);
    await click(host.querySelector('[data-ss-edit="Water"]'));
    const inspector=host.querySelector('.ss-cell-inspector');
    expect(inspector.textContent).toContain('1 / 2');
    expect(by('Cell display label').value).toBe('Water');
    await click('Next cell');
    expect(host.querySelector('.ss-cell-inspector').textContent).toContain('2 / 2');
    expect(by('Cell display label').value).toBe('Help');
    await click('Previous cell');
    expect(by('Cell display label').value).toBe('Water');

    const reportHtml=I.buildIEPProgressReportHtml({
      learnerName:'Avery',
      progress:{
        range:'Last 7 days', active:true, selections:0, practice:2, correct:1, observations:0, independent:0, trials:0,
        sessions:[], topWords:[], goals:[],
        events:[
          {kind:'practice',label:'Cat',picked:'Dog',correct:false,promptReason:'sound',source:'Pets',time:Date.now()},
          {kind:'practice',label:'Bird',picked:'Bird',correct:true,promptReason:'requested',source:'Pets',time:Date.now()}
        ]
      }
    });
    expect(reportHtml).toContain('Word shown because sound was unavailable');
    expect(reportHtml).toContain('Show word was selected');
    expect(reportHtml).toContain('Chosen word: Dog');
    expect(reportHtml).toContain('dir="auto"');
    expect(reportHtml).toContain('break-inside:avoid');
  });
  it('clears Start Class search on Escape, announces filtered count, and offers direct Edit for incomplete Quick Boards',async()=>{
    put('alloSymbolQuickBoards__a',[{id:'qb-empty',title:'Draft First-Then',mode:'firstthen',language:'en',data:{ftFirstLabel:'',ftThenLabel:''}}]);
    await mount(); await startClass();
    const search=by('Search saved activities');
    await input(search,'Draft');
    expect(host.querySelector('.st-find [role="status"]').textContent).toBe('1 / 2');
    await press(search,'Escape');
    expect(search.value).toBe('');
    expect(host.querySelector('.st-library')).toBeTruthy();
    const editQuick=by('Edit · Draft First-Then');
    expect(editQuick).toBeTruthy();
    await click(editQuick);
    expect(host.querySelector('#ss-tab-quickboards').getAttribute('aria-selected')).toBe('true');
  });
  it('keeps Word Garden on-screen status tags concise and gives Backup & Restore controls proper button semantics',async()=>{
    put(eventsKey,[{kind:'practice',id:'p1',ts:new Date().toISOString(),label:'Cat',picked:'Dog',correct:false,promptReason:'sound'}]);
    await mount();
    await openRecords();
    const tag=host.querySelector('.st-list .st-tag');
    expect(tag).toBeTruthy();
    expect(tag.textContent).toBe('Tried');
    await click(host.querySelector('#ss-tab-board'));
    const expBtn=by('Export all data as backup file');
    const impBtn=by('Import Backup');
    const anaBtn=by('Toggle AAC usage analytics');
    if (expBtn) expect(expBtn.getAttribute('type')).toBe('button');
    if (impBtn) expect(impBtn.getAttribute('type')).toBe('button');
    if (anaBtn) {
      expect(anaBtn.getAttribute('type')).toBe('button');
      expect(anaBtn.getAttribute('aria-expanded')).toBe('false');
    }
  });
  it('supports undoing a mis-tapped IEP trial and keeps all profile/IEP buttons explicit type="button"',async()=>{
    await mount();
    await click(host.querySelector('#ss-tab-board'));
    const settings=host.querySelector('#ss-profile-settings');
    expect(settings).toBeTruthy();
    const goalInput=host.querySelector('#iep-goal-text');
    const targetInput=host.querySelector('#iep-goal-target');
    goalInput.value='Request break with 2-word phrase';
    targetInput.value='10';
    await click('Add new IEP goal');
    const bar=settings.querySelector('[role="progressbar"]');
    expect(bar).toBeTruthy();
    expect(bar.getAttribute('aria-valuenow')).toBe('0');
    const successBtn=by('Record successful IEP trial: Request break with 2-word phrase');
    expect(successBtn.getAttribute('type')).toBe('button');
    await click(successBtn);
    expect(settings.querySelector('[role="progressbar"]').getAttribute('aria-valuenow')).toBe('10');
    const undoBtn=by('Undo: Request break with 2-word phrase');
    expect(undoBtn).toBeTruthy();
    expect(undoBtn.getAttribute('type')).toBe('button');
    await click(undoBtn);
    expect(settings.querySelector('[role="progressbar"]').getAttribute('aria-valuenow')).toBe('0');
    expect(by('Undo: Request break with 2-word phrase')).toBeFalsy();
    const nonButtonSubmit=Array.from(settings.querySelectorAll('button')).filter(b=>b.getAttribute('type')!=='button');
    expect(nonButtonSubmit.map(b=>b.getAttribute('aria-label')||b.textContent)).toEqual([]);
  });
  it('clears Word Garden search on Escape and sets aria-pressed and type="button" on Search difficulty and Quest memory controls',async()=>{
    put('alloSymbolGallery__a',[
      {id:'g1',label:'Water',category:'noun',image:'data:image/svg+xml,<svg/>',reviewStatus:'approved'},
      {id:'g2',label:'Help',category:'verb',image:'data:image/svg+xml,<svg/>',reviewStatus:'approved'},
      {id:'g3',label:'More',category:'other',image:'data:image/svg+xml,<svg/>',reviewStatus:'approved'},
      {id:'g4',label:'Play',category:'verb',image:'data:image/svg+xml,<svg/>',reviewStatus:'approved'}
    ]);
    await mount();
    await click(host.querySelector('#ss-tab-garden'));
    const gSearch=host.querySelector('.ss-garden-controls input[type="search"]');
    expect(gSearch).toBeTruthy();
    await input(gSearch,'Water');
    expect(gSearch.value).toBe('Water');
    await press(gSearch,'Escape');
    expect(gSearch.value).toBe('');
    await click(host.querySelector('#ss-tab-search'));
    const diffBtn=by('4 choices');
    expect(diffBtn.getAttribute('type')).toBe('button');
    expect(diffBtn.getAttribute('aria-pressed')).toBe('false');
    await click(diffBtn);
    expect(by('4 choices').getAttribute('aria-pressed')).toBe('true');
    await click(host.querySelector('#ss-tab-quest'));
    const memMode=Array.from(host.querySelectorAll('button')).find(b=>/Memory/i.test(b.getAttribute('aria-label')||''));
    expect(memMode.getAttribute('type')).toBe('button');
    await click(memMode);
    const memStatus=host.querySelector('[role="status"][aria-live="polite"]');
    expect(memStatus).toBeTruthy();
    const firstCard=host.querySelector('button[aria-label^="Memory card 1"]');
    expect(firstCard.getAttribute('type')).toBe('button');
    expect(firstCard.getAttribute('aria-pressed')).toBe('false');
  });
  it('sets dir="auto" on multilingual editor inputs and clears Symbol Bank search on Escape',async()=>{
    put('alloSymbolGallery__a',[
      {id:'g1',label:'ماء',category:'noun',image:'data:image/svg+xml,<svg/>',reviewStatus:'approved'}
    ]);
    await mount();
    await click(host.querySelector('#ss-tab-symbols'));
    const bankSearch=by('Search symbols in the Symbol Bank');
    expect(bankSearch.getAttribute('dir')).toBe('auto');
    await input(bankSearch,'ماء');
    expect(bankSearch.value).toBe('ماء');
    await press(bankSearch,'Escape');
    expect(bankSearch.value).toBe('');
    await click(host.querySelector('#ss-tab-schedule'));
    expect(by('Sequence steps, one per line').getAttribute('dir')).toBe('auto');
    await click(host.querySelector('#ss-tab-stories'));
    expect(host.querySelector('#ss-story-situation').getAttribute('dir')).toBe('auto');
  });
  it('supports Undo last step, accessible timer progressbar/clear in Sequence Present Mode, and RTL Arrow stepping in Quick Boards Transition',async()=>{
    put('alloSchedules__a',[{
      id:'seq-1',title:'Morning',orientation:'horizontal',
      items:[{id:'s1',label:'Read',complete:false},{id:'s2',label:'Play',complete:false}]
    }]);
    await mount();
    await click(host.querySelector('#ss-tab-schedule'));
    await click('Toggle saved sequences');
    await click('Load');
    await click('Present sequence full screen for student');
    const overlay=host.querySelector('[data-sched-present-overlay="true"]');
    expect(overlay).toBeTruthy();
    await click('Start 1 minute countdown timer');
    const bar=overlay.querySelector('[role="progressbar"]');
    expect(bar).toBeTruthy();
    expect(bar.getAttribute('aria-valuenow')).toBe('100');
    await click('Cancel timer');
    expect(overlay.querySelector('[data-sched-timer="true"]')).toBeFalsy();
    await click('Mark current step done and advance');
    expect(overlay.textContent).toContain('1/2 done');
    await click('Undo: Read');
    expect(overlay.textContent).toContain('0/2 done');
    await click('Exit visual sequence student display');

    await click(host.querySelector('#ss-tab-quickboards'));
    await click('Transition Quick Board mode');
    await click('Preview Quick Board');
    const qplay=host.querySelector('.ss-qplay');
    expect(qplay).toBeTruthy();
    const stepHeading=qplay.querySelector('h2[aria-live="polite"]');
    expect(stepHeading).toBeTruthy();
    expect(stepHeading.textContent).toContain('1');
    await press(qplay,'ArrowRight');
    expect(stepHeading.textContent).toContain('2');
    await press(qplay,'ArrowLeft');
    expect(stepHeading.textContent).toContain('1');
  });
  it('supports Alt+Arrow stepping and Escape close in Cell Inspector, plus RTL Arrow/Home/End/progressbar in Story Reader',async()=>{
    put('alloSymbolBoards__a',[{
      id:'b-ins',title:'Core',cols:2,language:'en',
      words:[cell('Water'),cell('Help')]
    }]);
    put('alloSavedStories__a',[{
      id:'st-ar',title:'قصتي',situation:'قصتي',
      pages:[
        {id:'p1',text:'الصفحة الأولى',language:'ar'},
        {id:'p2',text:'الصفحة الثانية',language:'ar'},
        {id:'p3',text:'الصفحة الثالثة',language:'ar'}
      ]
    }]);
    await mount();
    await click(host.querySelector('#ss-tab-board'));
    await click('Toggle saved boards gallery');
    await click(all('.ss-saved-card button[aria-label="Load"]')[0]);
    await click(host.querySelector('[data-ss-edit="Water"]'));
    const insp=host.querySelector('.ss-cell-inspector');
    expect(insp).toBeTruthy();
    await press(insp,'PageDown');
    expect(by('Cell display label').value).toBe('Help');
    await press(insp,'PageUp');
    expect(by('Cell display label').value).toBe('Water');
    await press(insp,'Escape');
    expect(host.querySelector('.ss-cell-inspector')).toBeFalsy();

    await click(host.querySelector('#ss-tab-stories'));
    const savedStoriesBtn=all('button').find(b=>/Saved/i.test(b.textContent||'')&&/stories/i.test(b.getAttribute('aria-label')||''));
    if (savedStoriesBtn) await click(savedStoriesBtn);
    const loadStory=all('button').find(b=>/قصتي/.test(b.getAttribute('aria-label')||'')||(/Load/i.test(b.textContent||'')&&b.closest('div')?.textContent?.includes('قصتي')));
    await click(loadStory);
    const presentStory=all('button').find(b=>/Present|Read/i.test(b.getAttribute('aria-label')||'')&&/full-screen|storybook|story/i.test(b.getAttribute('aria-label')||''));
    await click(presentStory);
    const reader=host.querySelector('[data-story-present-overlay="true"]');
    expect(reader).toBeTruthy();
    const bar=reader.querySelector('[role="progressbar"]');
    expect(bar.getAttribute('aria-valuenow')).toBe('1');
    expect(bar.getAttribute('aria-valuemax')).toBe('3');
    // Arabic story: ArrowLeft advances to page 2!
    await press(reader,'ArrowLeft');
    expect(reader.querySelector('[role="progressbar"]').getAttribute('aria-valuenow')).toBe('2');
    await press(reader,'End');
    expect(reader.querySelector('[role="progressbar"]').getAttribute('aria-valuenow')).toBe('3');
    await press(reader,'Home');
    expect(reader.querySelector('[role="progressbar"]').getAttribute('aria-valuenow')).toBe('1');
  });
  it('exports offline story HTML with progressbar, R/Home/End shortcuts, and aria-pressed contrast toggle',()=>{
    const html=I.buildStandaloneStoryHTML({
      title:'قصتي',language:'ar',
      pages:[{text:'أول',language:'ar'},{text:'ثاني',language:'ar'}]
    });
    expect(html).toContain('role="progressbar"');
    expect(html).toContain('aria-keyshortcuts="r"');
    expect(html).toContain('aria-pressed="false"');
    expect(html).toContain('e.key==="Home"');
    expect(html).toContain('e.key==="End"');
    expect(html).toContain('.btn:disabled{opacity:.45;cursor:default}');
    const seqHtml=I.buildStandaloneSequenceHTML({
      title:'الروتين الصباحي',language:'ar',
      items:[{label:'قراءة',language:'ar'},{label:'لعب',language:'ar'}]
    });
    expect(seqHtml).toContain('role="progressbar"');
    expect(seqHtml).toContain('aria-current","step"');
    expect(seqHtml).toContain('aria-pressed="false"');
    expect(seqHtml).toContain('break-inside:avoid');
    expect(seqHtml).toContain('e.key==="r"');
    const printHtml=I.buildBoardPrintHtml({
      title:'لوحة',language:'ar',direction:'rtl',cols:2,
      words:[cell('ماء'),cell('مساعدة')]
    });
    expect(printHtml).toContain('lang="ar" dir="rtl"');
    expect(printHtml).toContain('print-color-adjust:exact');
    expect(printHtml).toContain('break-inside:avoid');
    // Verify offline exports localize all UI controls when non-English strings are supplied
    const arStory=I.buildStandaloneStoryHTML({
      title:'قصتي',language:'ar',
      strings:{readAloud:'اقرأ بصوت عالٍ',playVoice:'تشغيل الصفحة',contrast:'التباين',print:'طباعة',previous:'السابق',next:'التالي',pageOf:'صفحة {current} من {total}',storyTitle:'قصة اجتماعية'},
      pages:[{text:'أول',language:'ar'}]
    });
    expect(arStory).toContain('اقرأ بصوت عالٍ');
    expect(arStory).toContain('التباين');
    expect(arStory).toContain('صفحة {current} من {total}');
    expect(arStory).not.toContain('Read Aloud');
    const arSeq=I.buildStandaloneSequenceHTML({
      title:'روتيني',language:'ar',
      strings:{reset:'إعادة ضبط',contrast:'التباين',print:'طباعة',now:'الآن',listen:'استمع',markDone:'تم التنفيذ',done:'تم',stepsDone:'{done}/{total} منجز',finished:'انتهت جميع الخطوات!',seqTitle:'تسلسل بصري'},
      items:[{label:'قراءة',language:'ar'}]
    });
    expect(arSeq).toContain('إعادة ضبط');
    expect(arSeq).toContain('تم التنفيذ');
    expect(arSeq).toContain('انتهت جميع الخطوات!');
    expect(arSeq).not.toContain('Mark Done');
  });
  it('supports in-session IEP Goal trial logging inside Direct-Use AAC Tools and the ? Keyboard Shortcuts dialog',async()=>{
    put('alloSymbolBoards__a',[choices()]);
    put('alloSymbolIEPGoals__a',[{id:'g-aac',profileId:'a',type:'expressive',text:'Request water independently',targetCount:5,currentCount:0,trials:[]}]);
    await mount();
    // Open & close Keyboard Shortcuts dialog via ? key and Escape
    const modal=host.querySelector('.ss-main-modal');
    await press(modal,'Slash','?');
    const scDlg=host.querySelector('[data-ss-shortcuts-dialog="true"]');
    expect(scDlg).toBeTruthy();
    expect(scDlg.textContent).toContain('PageUp / PageDown');
    await press(scDlg,'Escape');
    expect(host.querySelector('[data-ss-shortcuts-dialog="true"]')).toBeFalsy();
    // Launch Direct-Use AAC and log + undo an IEP trial inside Tools without leaving the board
    await click(host.querySelector('#ss-tab-board'));
    await click('Toggle saved boards gallery');
    await click(host.querySelector('[data-use-board-id="daily"]'));
    await click(host.querySelector('.ss-use-tools-toggle'));
    await click('IEP Communication Goals');
    const panel=host.querySelector('[data-aac-goals-panel="true"]');
    expect(panel).toBeTruthy();
    expect(panel.querySelector('[role="progressbar"]').getAttribute('aria-valuenow')).toBe('0');
    await click('Record successful IEP trial: Request water independently');
    expect(panel.querySelector('[role="progressbar"]').getAttribute('aria-valuenow')).toBe('20');
    await click('Undo: Request water independently');
    expect(panel.querySelector('[role="progressbar"]').getAttribute('aria-valuenow')).toBe('0');
    await press(host.querySelector('.ss-use-player'),'Escape');
    expect(host.querySelector('[data-aac-goals-panel="true"]')).toBeFalsy();
    expect(host.querySelector('#ss-use-tools').hidden).toBe(false);
    // Tap a cell, exit AAC to Session Debrief, log/undo IEP trial there, and jump to Word Garden
    await click(host.querySelector('.ss-use-tools-toggle'));
    await tap(0);
    await click(host.querySelector('.ss-use-exit'));
    const debriefGoals=host.querySelector('[data-debrief-goals="true"]');
    expect(debriefGoals).toBeTruthy();
    await click('Record successful IEP trial: Request water independently');
    expect(debriefGoals.querySelector('[role="progressbar"]').getAttribute('aria-valuenow')).toBe('20');
    await click('Undo: Request water independently');
    expect(debriefGoals.querySelector('[role="progressbar"]').getAttribute('aria-valuenow')).toBe('0');
    await click(host.querySelector('.ss-session-summary button[aria-label="Open garden tab"]'));
    expect(host.querySelector('#ss-tab-garden').getAttribute('aria-selected')).toBe('true');
    // Verify portable offline AAC HTML has type="button" on every button, aria-pressed/expanded, and Ctrl+Enter
    const pkg=I.buildPortableAACPackage(choices());
    const aacHtml=I.buildStandaloneAACHTML(pkg);
    const untypedBtns=aacHtml.match(/<button(?![^>]*\btype=)/g)||[];
    expect(untypedBtns).toEqual([]);
    expect(aacHtml).toContain('id="hc-toggle" aria-pressed="false"');
    expect(aacHtml).toContain('id="help-toggle" aria-expanded="false"');
    expect(aacHtml).toContain('Ctrl+Enter');
  });
  it('focuses Photo Picker fallback control for Escape dismissal, closes Family Note on Escape, and keeps responsive header/sidebar overflow-free',async()=>{
    put('alloSymbolGallery__a',[{id:'g1',label:'Water',category:'noun',image:'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg"/>',reviewStatus:'approved'}]);
    await mount();
    // 1. Photo Picker opens without ClassroomImagePicker loaded, moves focus inside, and closes on Escape
    await click(host.querySelector('#ss-tab-symbols'));
    const findPhotoBtn=Array.from(host.querySelectorAll('button')).find((b)=>/find a photo|find photo/i.test(b.textContent||''));
    expect(findPhotoBtn).toBeTruthy();
    await click(findPhotoBtn);
    const photoDlg=host.querySelector('[role="dialog"][aria-label="Find a photo"]');
    expect(photoDlg).toBeTruthy();
    expect(photoDlg.contains(document.activeElement)).toBe(true);
    await press(document.activeElement,'Escape');
    expect(host.querySelector('[role="dialog"][aria-label="Find a photo"]')).toBeFalsy();
    // 2. Word Garden Family Note editor closes on Escape without closing Symbol Studio
    await click(host.querySelector('#ss-tab-garden'));
    const noteBtn=Array.from(host.querySelectorAll('button')).find((b)=>/family note|home/i.test(b.textContent||''));
    expect(noteBtn).toBeTruthy();
    await click(noteBtn);
    const noteSec=host.querySelector('[data-home-review]');
    expect(noteSec).toBeTruthy();
    await press(noteSec,'Escape');
    expect(host.querySelector('[data-home-review]')).toBeFalsy();
    expect(host.querySelector('.ss-main-modal')).toBeTruthy();
    // 3. Sidebar codename selects enforce minWidth:0 so the randomize button never overflows
    await click(host.querySelector('.ss-learner-toggle'));
    await click(host.querySelector('button[data-current-learner="true"]'));
    const adjSel=host.querySelector('select[aria-label="Codename adjective"]');
    const aniSel=host.querySelector('select[aria-label="Codename animal"]');
    expect(adjSel&&adjSel.style.minWidth).toBe('0px');
    expect(aniSel&&aniSel.style.minWidth).toBe('0px');
    // 4. Responsive header CSS accounts for .ss-shortcuts-btn across all breakpoints and contrast mode
    const cssText=Array.from(host.querySelectorAll('style')).map((s)=>s.textContent).join('\n');
    expect(cssText).toContain('button.ss-shortcuts-btn');
    expect(cssText).toContain('grid-template-columns:auto minmax(140px,1fr) auto auto 44px 44px');
    expect(cssText).toContain('.ss-shortcuts-btn{grid-row:1;grid-column:3}');
    expect(cssText).toContain('.ss-shortcuts-btn{grid-row:1;grid-column:4}');
  });
  it('supports Show Big partner display with Rotate 180°, Alt+Home on multi-page AAC, Shortcuts isolation, Wish Seed board/remove, and Observation removal',async()=>{
    const multiPageBoard={id:'mp',profileId:'a',title:'Multi',language:'en',cols:2,pages:[
      {id:'p1',title:'Home',cols:2,words:[cell('Help'),{id:'c-food',label:'Food',category:'noun',linkToPageId:'p2'}]},
      {id:'p2',title:'Food',cols:2,words:[cell('Apple'),cell('Water')]}
    ],words:[cell('Help'),{id:'c-food',label:'Food',category:'noun',linkToPageId:'p2'}]};
    put('alloSymbolBoards__a',[multiPageBoard]);
    put('alloGardenWishSeeds',[{label:'trampoline',category:'noun',note:'Recess',ts:new Date().toISOString(),profileId:'a'}]);
    put('alloSymbolPracticeLog__a',[{id:'obs-del',profileId:'a',kind:'observation',source:'Teacher',label:'Help',independent:true,note:'Asked clearly',ts:new Date().toISOString()}]);
    await mount();
    // 1. ? Shortcuts dialog isolates background via inert and closes cleanly on Escape
    await click(host.querySelector('.ss-shortcuts-btn'));
    expect(host.querySelector('[data-ss-shortcuts-dialog="true"]')).toBeTruthy();
    expect(host.querySelector('.ss-header').hasAttribute('inert')).toBe(true);
    await press(document.activeElement,'Escape');
    expect(host.querySelector('[data-ss-shortcuts-dialog="true"]')).toBeFalsy();
    expect(host.querySelector('.ss-header').hasAttribute('inert')).toBe(false);
    // 2. Direct-Use AAC: Show Big + Rotate 180° + Escape + Alt+Home back to Home page
    await click(host.querySelector('#ss-tab-board'));
    await click('Toggle saved boards gallery');
    await click(host.querySelector('[data-use-board-id="mp"]'));
    await tap(0);
    await click('Show message full screen for partner');
    const bigDlg=host.querySelector('[data-ss-big-message="true"]');
    expect(bigDlg).toBeTruthy();
    expect(bigDlg.textContent).toContain('Help');
    expect(host.querySelector('.ss-use-player').hasAttribute('inert')).toBe(true);
    await click('Rotate message 180 degrees for partner across the table');
    expect(host.querySelector('[data-big-msg-stage="true"]').getAttribute('data-rotated')).toBe('true');
    await press(bigDlg,'Escape');
    expect(host.querySelector('[data-ss-big-message="true"]')).toBeFalsy();
    await click(host.querySelector('#ss-use-tab-1'));
    expect(host.querySelector('#ss-use-tab-1').getAttribute('aria-selected')).toBe('true');
    await step(()=>host.querySelector('.ss-use-player').dispatchEvent(new KeyboardEvent('keydown',{key:'Home',code:'Home',altKey:true,bubbles:true,cancelable:true})));
    expect(host.querySelector('#ss-use-tab-0').getAttribute('aria-selected')).toBe('true');
    await click(host.querySelector('.ss-use-exit'));
    const closeSum=host.querySelector('button[aria-label="Close session summary"]');
    if(closeSum) await click(closeSum);
    // 3. Word Garden: Remove Teacher Observation & Add/Remove Wish Seed
    await click(host.querySelector('#ss-tab-garden'));
    await click(host.querySelector('button[data-count="observation"]'));
    const remObs=host.querySelector('[data-remove-observation="obs-del"]');
    expect(remObs).toBeTruthy();
    await click(remObs);
    expect(host.querySelector('[data-remove-observation="obs-del"]')).toBeFalsy();
    const planDetails=host.querySelector('details.st-details');
    if(planDetails && !planDetails.open) await click(planDetails.querySelector('summary'));
    expect(host.querySelector('[data-wish-add-board="trampoline"]')).toBeTruthy();
    await click(host.querySelector('[data-wish-remove="trampoline"]'));
    expect(host.querySelector('[data-wish-remove="trampoline"]')).toBeFalsy();
  });
  it('duplicates Social Story pages without copying old audio, includes Show Big/Rotate 180° in portable offline AAC HTML, and localizes RTL IEP report HTML',async()=>{
    put('alloSavedStories__a',[{id:'st-dup',title:'Quiet Line',pages:[{id:'pg1',text:'When we line up, I keep my hands to myself.',audioData:'data:audio/wav;base64,UklGRgAAAAE='}]}]);
    await mount();
    // 1. Social Stories Duplicate Page creates copy right after current page and opens text edit
    await click(host.querySelector('#ss-tab-stories'));
    const storyDet=host.querySelector('.ss-story-library details');
    if(storyDet && !storyDet.open) await click(storyDet.querySelector('summary'));
    await click(host.querySelector('button[aria-label="Open saved story: Quiet Line"]'));
    expect(host.querySelector('.ss-story-viewer').textContent).toContain('Page 1 of 1');
    const dupBtn=host.querySelector('[data-duplicate-story-page="true"]');
    expect(dupBtn).toBeTruthy();
    await click(dupBtn);
    expect(host.querySelector('.ss-story-viewer').textContent).toContain('Page 2 of 2');
    const ta=host.querySelector('#ss-story-page-text');
    expect(ta && ta.value).toBe('When we line up, I keep my hands to myself.');
    await click(host.querySelector('button[aria-label="Save story page text"]'));
    // Copied page should not carry over stale audio clip
    expect(host.querySelector('button[aria-label="Play recorded story page voice"]')).toBeFalsy();
    // 2. Portable offline AAC HTML carries Show Big, Rotate 180°, Alt+Home, print-color-adjust, and 0 untyped buttons
    const multiPkg=I.buildPortableAACPackage({
      id:'mp-off',title:'Offline Multi',language:'ar',cols:2,
      pages:[
        {id:'p1',title:'الرئيسية',cols:2,words:[{id:'w1',label:'مساعدة',category:'verb'},{id:'w2',label:'طعام',category:'noun',linkToPageId:'p2'}]},
        {id:'p2',title:'طعام',cols:2,words:[{id:'w3',label:'ماء',category:'noun'}]}
      ],
      words:[{id:'w1',label:'مساعدة',category:'verb'}]
    });
    const html=I.buildStandaloneAACHTML(multiPkg);
    expect(html.match(/<button(?![^>]*\btype=)/g)||[]).toEqual([]);
    expect(html).toContain('id="show-big-btn"');
    expect(html).toContain('id="big-msg-overlay"');
    expect(html).toContain('toggleBigFlip');
    expect(html).toContain('Alt+Home');
    expect(html).toContain('print-color-adjust:exact');
    // 3. IEP Progress Report HTML honors Arabic RTL, CSP, and print-color-adjust
    const iepAr=I.buildIEPProgressReportHtml({learnerName:'نادية',lang:'ar',bank:[],iepGoals:[{id:'g1',profileId:'a',text:'طلب المساعدة',targetCount:5,currentCount:3,trials:[{success:true,context:'manual'}]}]});
    expect(iepAr).toContain('<html lang="ar" dir="rtl">');
    expect(iepAr).toContain('print-color-adjust:exact');
    expect(iepAr).toContain('Content-Security-Policy');
    expect(iepAr).toContain('<bdi>نادية</bdi>');
  });
  it('supports inline Visual Sequence step rename, Board Builder Duplicate Cell, and WCAG AA contrast in offline Story/Sequence HTML exports',async()=>{
    put('alloSymbolBoards__a',[choices()]);
    put('alloSchedules__a',[{id:'sc-ren',title:'Morning',orientation:'horizontal',items:[{id:'st1',label:'Unpack',image:'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg"/>',complete:false},{id:'st2',label:'Read',complete:false}]}]);
    await mount();
    // 1. Visual Sequence inline step rename preserves image & updates label (and Escape cancels)
    await click(host.querySelector('#ss-tab-schedule'));
    await click('Toggle saved sequences');
    await click(host.querySelector('button[aria-label="Load"]'));
    await click(host.querySelector('[data-edit-schedule-step="st1"]'));
    const stepInput=host.querySelector('[data-schedule-step-input="st1"]');
    expect(stepInput).toBeTruthy();
    await press(stepInput,'Escape');
    expect(host.querySelector('[data-schedule-step-input="st1"]')).toBeFalsy();
    await click(host.querySelector('[data-edit-schedule-step="st1"]'));
    const stepInput2=host.querySelector('[data-schedule-step-input="st1"]');
    await step(()=>{
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(stepInput2,'Put away backpack');
      stepInput2.dispatchEvent(new Event('input',{bubbles:true}));
    });
    await step(()=>stepInput2.closest('form').dispatchEvent(new Event('submit',{bubbles:true,cancelable:true})));
    expect(host.querySelector('#ss-schedule-step-st1').textContent).toBe('Put away backpack');
    expect(host.querySelector('[role="listitem"] img')).toBeTruthy();
    // 2. Board Builder Cell Inspector Duplicate Cell clones cell right after original without stale audio
    await click(host.querySelector('#ss-tab-board'));
    await click('Toggle saved boards gallery');
    await click(host.querySelector('.ss-workspace button[aria-label="Load"]'));
    const beforeCount=host.querySelectorAll('.ss-board-cell').length;
    await click(host.querySelector('[data-ss-edit]'));
    const dupCellBtn=host.querySelector('[data-duplicate-board-cell="true"]');
    expect(dupCellBtn).toBeTruthy();
    await click(dupCellBtn);
    expect(host.querySelectorAll('.ss-board-cell').length).toBe(beforeCount+1);
    // 3. Offline Story & Sequence HTML enforce AA colors, print-color-adjust, and complete HC styles
    const storyHtml=I.buildStandaloneStoryHTML({title:'Test',pages:[{text:'Hello'}]});
    expect(storyHtml).toContain('print-color-adjust:exact');
    expect(storyHtml).toContain('.btn-g{background:#047857;color:#fff}');
    expect(storyHtml).toContain('body.hc footer{color:#f8fafc;border-color:#fff}');
    const seqHtml=I.buildStandaloneSequenceHTML({title:'Test',items:[{label:'Step 1',complete:true}]});
    expect(seqHtml).toContain('print-color-adjust:exact');
    expect(seqHtml).toContain('.done-btn{background:#15803d;color:#fff}');
    expect(seqHtml).toContain('.spk-btn{background:#0369a1;color:#fff}');
    expect(seqHtml).not.toContain('opacity:.65');
    expect(seqHtml).toContain('body.hc footer{color:#f8fafc;border-color:#fff}');
  });
});
