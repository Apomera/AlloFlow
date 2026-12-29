// @vitest-environment jsdom
import { describe, it, expect, beforeAll, beforeEach, afterEach, vi } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { createHash } from 'node:crypto';
import { loadAlloModule } from './setup.js';

const require = createRequire(import.meta.url);
const modules = path.resolve('desktop/web-app/node_modules');
const api = require(path.resolve('allopedia_k3_articles.js'));
const read = name => fs.readFileSync(path.resolve(name), 'utf8').replace(/\r\n?/g, '\n');
const hash = source => "'sha256-" + createHash('sha256').update(source).digest('base64') + "'";
const React = require(path.join(modules, 'react'));
const { createRoot } = require(path.join(modules, 'react-dom/client'));
const act = React.act || require(path.join(modules, 'react-dom/test-utils')).act;
let root, host, cleanup, synth, played, voices;
const find = selector => host.querySelector(selector);
const click = selector => find(selector).click();
const select = (setting, value) => {
  const input = find('[data-setting=' + setting + ']');
  input.value = value;
  input.dispatchEvent(new Event('change', {bubbles:true}));
};
const start = () => {
  cleanup = api.mount(host);
  click('[data-allopedia-category="maine"]');
  click('[data-allopedia-article="american-lobster"]');
};

beforeAll(() => {
  global.IS_REACT_ACT_ENVIRONMENT = true;
  global.React = window.React = React;
  loadAlloModule('reading_library_module.js');
});

beforeEach(() => {
  host = document.createElement('div');
  document.body.appendChild(host);
  played = [];
  voices = [
    { lang: 'es-MX', localService: false, default: true },
    { lang: 'en-US', localService: true },
    { lang: 'es-ES', localService: true },
    { lang: 'ar-SA', localService: true }
  ];
  synth = Object.assign(new EventTarget(), {
    speak: utterance => played.push(utterance),
    cancel: vi.fn(),
    getVoices: () => voices
  });
  window.SpeechSynthesisUtterance = class { constructor(text) { this.text=text; } };
  window.speechSynthesis = synth;
  window.AlloSpeechPlayer = { speak: vi.fn(), stop: vi.fn() };
  window.fetch = vi.fn().mockResolvedValue({ok:true, json: async () => ({books:[]})});
});

afterEach(async () => {
  if (root) { await act(async () => root.unmount()); root = null; }
  if (cleanup) { cleanup(); cleanup = null; }
  host.remove();
  delete window.AlloSpeechPlayer;
  delete window.SpeechSynthesisUtterance;
  delete window.speechSynthesis;
  delete window.__alloEnsureLazyModule;
  delete window.AlloPediaK3;
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe('AlloPedia K–3', () => {
  it('ships every localized tab, picture key, activity and definition, with distinct original diagrams', () => {
    expect(api.languages).toEqual(['en','es','fr','pt','ar','so']);
    const art = new Set();
    for (const lang of api.languages) {
      expect(api.listCategories(lang)).toHaveLength(7);
      expect(api.listArticles('all',lang)).toHaveLength(104);
      for (const cat of api.listCategories(lang)) {
        const articles = api.listArticles(cat.id,lang);
        expect(articles.length).toBeGreaterThanOrEqual(12);
        for (const a of articles) {
          expect(a.lang).toBe(lang);
          expect(a.dir).toBe(lang==='ar'?'rtl':'ltr');
          expect(a.parts).toHaveLength(2);
          expect(a.tabs).toHaveLength(5);
          expect(a.glossary).toHaveLength(3);
          expect(a.glossary.every(g=>g.word && g.definition.length>8)).toBe(true);
          const en = api.getArticleById(a.id);
          expect(a.handsOnActivity.length).toBeGreaterThan(15);
          expect(a.tabs.every((t,i)=>t.label && t.text.length>24 && (lang==='en'||t.text!==en.tabs[i].text))).toBe(true);
          if (lang!=='en') {
            expect(a.handsOnActivity).not.toEqual(en.handsOnActivity);
            expect(a.parts.every(p=>typeof p==='string' && p.trim().length>0)).toBe(true);
            expect(a.glossary.every((word,i)=>word.definition!==en.glossary[i].definition)).toBe(true);
          }
          const drawing = api.diagram(a);
          expect(drawing).toContain('role="img"');
          expect(drawing).not.toMatch(/<image|<script|<foreignObject|href=|url\(/i);
          art.add(api.diagram(a,true));
          const html = api.buildMiniFactSheetHtml(a,{year:2026});
          expect(html).toContain('lang="'+lang+'" dir="'+a.dir+'"');
          expect(html).toContain(drawing);
          expect(html).toContain("script-src 'none'");
          expect(html).toContain("connect-src 'none'");
          expect(html).not.toMatch(/<script\b|<iframe|<img\b|<link\b/i);
        }
      }
    }
    expect(art.size).toBe(104);
    expect(api.getArticleById('__proto__')).toBeNull();
    expect(api.getArticleById('sea-otter','constructor').lang).toBe('en');
    expect(()=>api.buildMiniFactSheetHtml('unknown')).toThrow();
  });

  it('keeps the direct Chromebook page self-contained with the identical CSP-pinned script and style', () => {
    const html = read('allopedia-k3.html');
    const script = read('allopedia_k3_articles.js');
    expect(html).toContain('<script>'+script+'</script>');
    expect(html).toContain('script-src '+hash(script));
    expect(html).toContain('style-src '+hash(read('allopedia/reader.css')));
    expect(html).toContain("connect-src 'none'");
    expect(script).not.toMatch(/\bfetch\s*\(|XMLHttpRequest|sendBeacon|AlloSpeechPlayer\.speak/);
  });

  it('opens from Reading Library using its lazy module contract, including with a blank book catalog', async () => {
    delete window.AlloPediaK3;
    window.__alloEnsureLazyModule = vi.fn(async()=>api);
    root = createRoot(host);
    await act(async()=>{
      root.render(React.createElement(window.AlloModules.ReadingLibrary,{isOpen:true,onClose:vi.fn()}));
    });
    expect(find('[data-testid=allopedia-k3-btn]')).toBeTruthy();
    await act(async()=>click('[data-testid=allopedia-k3-chooser-card]'));
    expect(window.__alloEnsureLazyModule).toHaveBeenCalledWith('AlloPediaK3','__alloLazyAlloPediaK3','AlloPediaK3');
    expect(host.querySelectorAll('[data-allopedia-category]')).toHaveLength(7);
    click('[data-allopedia-category="maine"]');
    expect(host.querySelectorAll('[data-allopedia-article]')).toHaveLength(16);
    click('[data-allopedia-article="american-lobster"]');
    find('[role=tab]').dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true}));
    expect(find('[data-tab="1"]').getAttribute('aria-selected')).toBe('true');
    expect(find('#allopedia-tabpanel').textContent).toContain('Casco Bay');
    click('[data-term="0"]');
    expect(find('[data-testid=allopedia-glossary-card]').textContent).toContain('hard shell');
    click('[data-do=read]');
    expect(played).toHaveLength(1);
    await act(async()=>window.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'})));
    expect(find('[data-testid=allopedia-k3-article]')).toBeNull();
    expect(synth.cancel).toHaveBeenCalledOnce();
    expect(document.activeElement).toBe(find('[data-testid=allopedia-k3-btn]'));
  });

  it('keeps the current topic in bilingual RTL, reverses tab keys and pairs translated print sheets', () => {
    start();
    click('[data-tab="1"]');
    select('lang','ar');
    click('[data-setting=compare]');
    expect(find('.ap-reader').dir).toBe('rtl');
    expect(find('[data-edition=ar]').dir).toBe('rtl');
    expect(find('[data-edition=en]').dir).toBe('ltr');
    expect(find('[data-edition=en] .ap-passage').textContent).toContain('Casco Bay');
    find('[data-tab="1"]').dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowLeft',bubbles:true}));
    expect(document.activeElement).toBe(find('[data-tab="2"]'));
    click('[data-term="0"]');
    expect(find('#allopedia-glossary [lang=ar]').textContent).toContain('قشرة');
    expect(find('#allopedia-glossary [lang=en]').textContent).toContain('hard shell');
    const html = api.buildMiniFactSheetHtml('american-lobster',{lang:'ar',compare:true,year:2026});
    const print = new DOMParser().parseFromString(html,'text/html');
    expect([...print.querySelectorAll('article')].map(n=>[n.lang,n.dir])).toEqual([['ar','rtl'],['en','ltr']]);
    expect(print.querySelectorAll('svg')).toHaveLength(2);
    expect(print.body.textContent).toContain('Words to Know');
    expect(print.body.textContent).toContain('Accessed 2026.');
    expect(window.fetch).not.toHaveBeenCalled();
  });

  it('uses local matching voices, tracks true word boundaries and cancels stale utterances', () => {
    start();
    select('lang','es');
    click('[data-do=read]');
    const first=played[0], text=api.getArticleById('american-lobster','es').tabs[0].text;
    expect(first.voice).toBe(voices[2]);
    expect(first.lang).toBe('es-ES');
    expect(first.text.trim()).toBe(text.split('.')[0]+'.');
    first.onboundary({name:'word',charIndex:first.text.indexOf('caparazón')});
    expect(find('.ap-word').textContent).toBe('caparazón');
    first.onend();
    expect(played).toHaveLength(2);
    expect(find('.ap-current').dataset.sentence).toBe('1');
    const stale = played[1].onend;
    click('[data-tab="1"]');
    stale();
    expect(synth.cancel).toHaveBeenCalledOnce();
    expect(played).toHaveLength(2);
    expect(find('.ap-word')).toBeNull();
    expect(window.AlloSpeechPlayer.speak).not.toHaveBeenCalled();
    expect(window.fetch).not.toHaveBeenCalled();
  });

  it('allows silent pacing and manual sentence replay when voices arrive late, honoring global mute', () => {
    vi.useFakeTimers();
    start();
    select('lang','so');
    voices.push({lang:'so-SO',localService:false});
    synth.dispatchEvent(new Event('voiceschanged'));
    expect(find('[data-do=read]').disabled).toBe(true);
    click('[data-do=pace]');
    const word=find('.ap-word').textContent;
    vi.advanceTimersByTime(600);
    expect(find('.ap-word').textContent).not.toEqual(word);
    click('[data-do=pace]');
    expect(find('.ap-word')).toBeNull();
    click('[data-do=next]');
    const phrase=find('.ap-current').textContent;
    voices.push({lang:'so-SO',localService:true});
    synth.dispatchEvent(new Event('voiceschanged'));
    click('[data-do=replay]');
    expect(played).toHaveLength(1);
    expect(played[0].text).toEqual(phrase);
    expect(played[0].voice.localService).toBe(true);
    window.dispatchEvent(new CustomEvent('alloflow-mute-changed',{detail:{muted:true}}));
    expect(synth.cancel).toHaveBeenCalledOnce();
    expect(played[0].onend).toBeNull();
    expect(window.AlloSpeechPlayer.speak).not.toHaveBeenCalled();
  });

  it('offers title audio before reading, handles errors locally, and respects the host mute setting', () => {
    let muted = true;
    cleanup = api.mount(host,{ muted:()=>muted });
    click('[data-do=title]');
    expect(played).toHaveLength(0);
    expect(find('[role=status]').textContent).toContain('Sound is off');
    muted=false;
    click('[data-do=title]');
    expect(played[0].text).toBe('Animals');
    played[0].onend();
    click('[data-allopedia-category="animals"]');
    select('lang','es');
    click('[data-do=title]');
    expect(played[1].text).toBe('Nutria marina');
    expect(played[1].voice).toBe(voices[2]);
    played[1].onerror();
    expect(find('[role=status]').textContent).toContain('La voz se detuvo');
    expect(find('[data-do=title]').hasAttribute('aria-pressed')).toBe(false);
    expect(window.AlloSpeechPlayer.speak).not.toHaveBeenCalled();
  });

  it('lets a reader stop pacing and copy a citation manually when clipboard writes fail', async () => {
    start();
    click('[data-do=pace]');
    const old = Object.getOwnPropertyDescriptor(window.navigator,'clipboard');
    try {
      const writeText = vi.fn().mockRejectedValue(new Error('blocked'));
      Object.defineProperty(window.navigator,'clipboard',{value:{writeText},configurable:true});
      click('[data-do=copy]');
      await Promise.resolve();
      await Promise.resolve();
      expect(writeText).toHaveBeenCalledWith(api.formatCitation('american-lobster'));
      expect(find('.ap-copy-status').textContent).toContain('Select and copy');
      expect(window.getSelection().toString()).toContain('American Lobster');
      click('[data-do=pace]');
      expect(find('.ap-word')).toBeNull();
    } finally {
      if (old) Object.defineProperty(window.navigator,'clipboard',old);
      else delete window.navigator.clipboard;
    }
  });

  it('supports Audio-First Picture Browse mode with tap-to-hear/tap-again-to-open and silent visual pacer fallback', () => {
    vi.useFakeTimers();
    let muted = false;
    cleanup = api.mount(host, { muted: () => muted });
    click('[data-testid="allopedia-audio-first-toggle"]');
    expect(find('.ap-reader').classList.contains('ap-audio-first')).toBe(true);
    expect(find('[data-testid="allopedia-listen-choices"]')).toBeTruthy();

    // First tap on a category tile speaks locally and arms it without navigating yet
    click('[data-allopedia-category="health"]');
    expect(find('[data-testid="allopedia-k3-root"]')).toBeTruthy();
    expect(find('[data-allopedia-category="health"]').getAttribute('data-spoken-ready')).toBe('true');
    expect(played).toHaveLength(1);
    expect(played[0].text).toBe('Health & body');
    expect(played[0].voice.localService).toBe(true);

    // Second tap on the armed tile opens the category
    click('[data-allopedia-category="health"]');
    expect(find('[data-testid="allopedia-k3-category"]')).toBeTruthy();
    expect(host.querySelectorAll('[data-allopedia-article]')).toHaveLength(12);

    // When muted (or no local voice), tapping a tile runs silent visual word pacing fallback
    muted = true;
    click('[data-allopedia-article="amazing-heart"]');
    expect(played).toHaveLength(1);
    expect(find('.ap-tile-armed .ap-word')).toBeTruthy();
    const firstWord = find('.ap-tile-armed .ap-word').textContent;
    vi.advanceTimersByTime(500);
    expect(find('.ap-tile-armed .ap-word')?.textContent).not.toBe(firstWord);

    // "Hear all choices" steps visually across picture tiles silently when muted
    click('[data-testid="allopedia-listen-choices"]');
    expect(find('.ap-tile-active')).toBeTruthy();
    click('[data-testid="allopedia-listen-choices"]');
    expect(find('.ap-tile-active')).toBeNull();

    // Second tap opens the armed article cleanly
    click('[data-allopedia-article="amazing-heart"]');
    expect(find('[data-testid="allopedia-k3-article"]')).toBeTruthy();
    expect(window.AlloSpeechPlayer.speak).not.toHaveBeenCalled();
    expect(window.fetch).not.toHaveBeenCalled();
  });
});
