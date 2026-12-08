import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { webcrypto } from 'node:crypto';
import { JSDOM } from 'jsdom';
import { loadAlloModule } from './setup.js';

const require = createRequire(import.meta.url);
const MODULES_DIR = resolve(process.cwd(), 'desktop/web-app/node_modules');
const RA = require('../packet_read_along_builder.js');
const LOADER_SRC = readFileSync(resolve(process.cwd(), 'word_sounds_take_home_loader.js'), 'utf8');

function loadPacketsLoader() {
  const g = { crypto: webcrypto };
  g.window = g;
  new Function('window', LOADER_SRC).call(g, g);
  return g.AlloWordSoundsTakeHome;
}

describe('Main App: Focus Mode multi-word spacing & Cinematic Crawl text size', () => {
  let React, createRoot, act, Focus, Crawl, Karaoke, root, host;

  beforeAll(() => {
    React = require(resolve(MODULES_DIR, 'react'));
    ({ createRoot } = require(resolve(MODULES_DIR, 'react-dom/client')));
    act = React.act;
    global.React = window.React = React;
    global.IS_REACT_ACT_ENVIRONMENT = true;
    window.AlloLanguageContext = React.createContext({ t: (k) => k });
    loadAlloModule('immersive_reader_module.js');
    Focus = window.AlloModules.FocusReaderOverlay;
    Crawl = window.AlloModules.PerspectiveCrawlOverlay;
    Karaoke = window.AlloModules.KaraokeReaderOverlay;
  });

  beforeEach(() => {
    localStorage.clear();
    vi.stubGlobal('matchMedia', vi.fn(() => ({ matches: true, addListener() {}, removeListener() {} })));
    vi.stubGlobal('requestAnimationFrame', vi.fn(() => 1));
    vi.stubGlobal('cancelAnimationFrame', vi.fn());
  });

  afterEach(() => {
    if (root) act(() => root.unmount());
    root = null;
    host?.remove();
    host = null;
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  function mount(Comp, props) {
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);
    act(() => root.render(React.createElement(Comp, props)));
  }

  function setRange(el, val) {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, String(val));
    act(() => el.dispatchEvent(new Event('input', { bubbles: true })));
  }

  it('FocusReaderOverlay preserves explicit spaces, word-spacing, and user text sizing', () => {
    mount(Focus, { text: 'Do swarm upon the bright meadow.', isOpen: true, onClose() {} });
    const wordsRange = host.querySelector('input[aria-label*="Words"], input[min="1"][max="6"]');
    expect(wordsRange).toBeTruthy();
    setRange(wordsRange, 3);
    const chunk = host.querySelector('[data-focus-chunk]');
    expect(chunk).toBeTruthy();
    expect(chunk.textContent).toBe('Do swarm upon');
    expect(chunk.querySelectorAll('[data-focus-chunk-word]').length).toBe(3);
    expect(chunk.style.wordSpacing).toBe('0.16em');

    const focusSize = host.querySelector('[data-focus-size-control]');
    const focusSizeOut = host.querySelector('[data-focus-size-out]');
    expect(focusSize).toBeTruthy();
    expect(focusSizeOut.textContent).toBe('100%');
    setRange(focusSize, 140);
    expect(focusSizeOut.textContent).toBe('140%');
    expect(chunk.style.getPropertyValue('--allo-focus-scale')).toBe('1.4');
    expect(localStorage.getItem('allo_focus_size')).toBe('140');
  });

  it('PerspectiveCrawlOverlay lets users resize text via slider and +/- keys, toggle 3D/Flat, and persists preferences', () => {
    const compiledSrc = readFileSync(resolve(process.cwd(), 'immersive_reader_module.js'), 'utf8');
    expect(compiledSrc).toContain('2.1 * crawlSize / 100');
    mount(Crawl, { text: 'First paragraph of the crawl.\n\nSecond paragraph.', isOpen: true, onClose() {} });
    const sizeSlider = host.querySelector('[data-crawl-size-control]');
    const sizeOut = host.querySelector('[data-crawl-size-out]');
    const slab = host.querySelector('[data-crawl-slab]');
    const flatBtn = host.querySelector('[data-crawl-flat-toggle]');
    expect(sizeSlider).toBeTruthy();
    expect(sizeSlider.value).toBe('100');
    expect(sizeOut.textContent).toBe('100%');
    expect(slab.style.getPropertyValue('--allo-crawl-scale')).toBe('1');
    expect(flatBtn.getAttribute('aria-pressed')).toBe('false');

    setRange(sizeSlider, 150);
    expect(sizeOut.textContent).toBe('150%');
    expect(slab.style.getPropertyValue('--allo-crawl-scale')).toBe('1.5');
    expect(localStorage.getItem('allo_crawl_size')).toBe('150');

    act(() => window.dispatchEvent(new KeyboardEvent('keydown', { key: '+', bubbles: true })));
    expect(sizeSlider.value).toBe('160');
    expect(sizeOut.textContent).toBe('160%');
    expect(slab.style.getPropertyValue('--allo-crawl-scale')).toBe('1.6');
    expect(localStorage.getItem('allo_crawl_size')).toBe('160');

    act(() => window.dispatchEvent(new KeyboardEvent('keydown', { key: '-', bubbles: true })));
    expect(sizeSlider.value).toBe('150');
    expect(localStorage.getItem('allo_crawl_size')).toBe('150');

    act(() => flatBtn.click());
    expect(flatBtn.getAttribute('aria-pressed')).toBe('true');
    expect(localStorage.getItem('allo_crawl_flat')).toBe('1');
  });

  it('KaraokeReaderOverlay lets users resize text via slider and +/- keys and persists speed/theme', () => {
    mount(Karaoke, { text: 'First sentence. Second sentence.', isOpen: true, onClose() {}, getAudioUrl: null, isTeacher: false });
    const sizeSlider = host.querySelector('[data-karaoke-size-control]');
    const sizeOut = host.querySelector('[data-karaoke-size-out]');
    const stage = host.querySelector('[data-karaoke-stage]');
    expect(sizeSlider).toBeTruthy();
    expect(sizeOut.textContent).toBe('100%');
    setRange(sizeSlider, 130);
    expect(sizeOut.textContent).toBe('130%');
    expect(stage.style.getPropertyValue('--allo-karaoke-scale')).toBe('1.3');
    expect(localStorage.getItem('allo_karaoke_size')).toBe('130');

    const themeSel = host.querySelector('select[aria-label="Theme"]');
    Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set.call(themeSel, 'dark');
    act(() => themeSel.dispatchEvent(new Event('change', { bubbles: true })));
    expect(localStorage.getItem('allo_karaoke_theme')).toBe('dark');

    const speedBtn = Array.from(host.querySelectorAll('button')).find((b) => b.textContent.trim() === '1.25×');
    expect(speedBtn).toBeTruthy();
    act(() => speedBtn.click());
    expect(localStorage.getItem('allo_karaoke_speed')).toBe('1.25');
    expect(host.querySelector('[data-karaoke-reader-status]')?.textContent).toBe('Playback speed 1.25x');
    expect(host.querySelector('[data-karaoke-time-left]')?.textContent).toMatch(/~\d+s left/);
    act(() => window.dispatchEvent(new KeyboardEvent('keydown', { key: ']', bubbles: true })));
    expect(localStorage.getItem('allo_karaoke_speed')).toBe('1.5');
    act(() => window.dispatchEvent(new KeyboardEvent('keydown', { key: '[', bubbles: true })));
    expect(localStorage.getItem('allo_karaoke_speed')).toBe('1.25');
    act(() => window.dispatchEvent(new KeyboardEvent('keydown', { code: 'ArrowRight', key: 'ArrowRight', bubbles: true })));
    expect(host.querySelector('[role="progressbar"]').getAttribute('aria-valuetext')).toContain('Sentence 2 of 2');
    act(() => window.dispatchEvent(new KeyboardEvent('keydown', { key: 'r', bubbles: true })));
    expect(host.querySelector('[role="progressbar"]').getAttribute('aria-valuetext')).toContain('Sentence 1 of 2');
    expect(host.querySelector('[data-karaoke-reader-status]')?.textContent).toBe('Returned to start');
  });

  it('ImmersiveToolbar renders readable font labels (no raw i18n keys) and passes dyslexia font into overlays; Focus skips countdown under reduced motion; Crawl scrubs with arrows', () => {
    const Toolbar = window.AlloModules.ImmersiveToolbar;
    mount(Toolbar, {
      settings: { textSize: 18, fontFamily: '', bgColor: '#fdfbf7', fontColor: '#1e293b' },
      setSettings() {},
      onClose() {},
    });
    const fontSel = host.querySelector('select[aria-label="Font family"]');
    expect(fontSel).toBeTruthy();
    const optTexts = Array.from(fontSel.options).map((o) => o.textContent);
    expect(optTexts).toContain('Lexend (readable)');
    expect(optTexts).toContain('Atkinson Hyperlegible');
    expect(optTexts.join(' ')).not.toContain('immersive.font_');

    Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set.call(fontSel, "'OpenDyslexic', 'Atkinson Hyperlegible', sans-serif");
    act(() => fontSel.dispatchEvent(new Event('change', { bubbles: true })));
    expect(localStorage.getItem('allo_immersive_font_family')).toContain('OpenDyslexic');

    // Crawl inherits saved OpenDyslexic font, Wide Text spacing, scrubs with arrows, and supports [ / ] speed + F flat toggle
    act(() => root.unmount()); root = null; host.remove(); host = null;
    localStorage.setItem('allo_immersive_wide_text', '1');
    mount(Crawl, { text: 'Paragraph one.\n\nParagraph two.', isOpen: true, onClose() {} });
    const slab = host.querySelector('[data-crawl-slab]');
    expect(slab.style.fontFamily).toContain('OpenDyslexic');
    expect(slab.getAttribute('data-wide-text')).toBe('1');
    const speedSlider = host.querySelector('[data-help-key="perspective_crawl_speed_control"]');
    const beforeSpeed = Number(speedSlider.value);
    act(() => window.dispatchEvent(new KeyboardEvent('keydown', { key: ']', bubbles: true })));
    expect(Number(speedSlider.value)).toBe(beforeSpeed + 10);
    act(() => window.dispatchEvent(new KeyboardEvent('keydown', { key: '[', bubbles: true })));
    expect(Number(speedSlider.value)).toBe(beforeSpeed);
    const flatToggle = host.querySelector('[data-crawl-flat-toggle]');
    expect(flatToggle.getAttribute('aria-pressed')).toBe('false');
    act(() => window.dispatchEvent(new KeyboardEvent('keydown', { key: 'f', bubbles: true })));
    expect(flatToggle.getAttribute('aria-pressed')).toBe('true');
    expect(host.querySelector('[data-crawl-reader-status]')?.textContent).toBe('Flat teleprompter view');
    act(() => window.dispatchEvent(new KeyboardEvent('keydown', { key: '+', bubbles: true })));
    expect(host.querySelector('[data-crawl-size-out]')?.textContent).toBe('110%');
    act(() => window.dispatchEvent(new KeyboardEvent('keydown', { key: '0', bubbles: true })));
    expect(host.querySelector('[data-crawl-size-out]')?.textContent).toBe('100%');
    act(() => window.dispatchEvent(new KeyboardEvent('keydown', { code: 'ArrowDown', key: 'ArrowDown', bubbles: true })));
    expect(slab.style.transform).toContain('translateY(-90px)');
    act(() => window.dispatchEvent(new KeyboardEvent('keydown', { code: 'ArrowUp', key: 'ArrowUp', bubbles: true })));
    expect(slab.style.transform).toBe('none');
    expect(host.querySelector('[data-crawl-time-left]')?.textContent).toMatch(/~\d+s left/);
    act(() => window.dispatchEvent(new KeyboardEvent('keydown', { code: 'End', key: 'End', bubbles: true })));
    expect(host.querySelector('[role="progressbar"]').getAttribute('aria-valuenow')).toBe('100');
    act(() => window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Home', key: 'Home', bubbles: true })));
    expect(host.querySelector('[role="progressbar"]').getAttribute('aria-valuenow')).toBe('0');

    // Focus skips 3-2-1 countdown when prefers-reduced-motion: reduce is active, shows time remaining, supports Home/End, & click-to-seek progress bar
    act(() => root.unmount()); root = null; host.remove(); host = null;
    mount(Focus, { text: 'One two three four five six.', isOpen: true, onClose() {} });
    expect(host.querySelector('[data-focus-time-left]')?.textContent).toMatch(/~\d+s left/);
    const stageBtn = host.querySelector('#focus-reader-stage');
    act(() => stageBtn.click());
    expect(stageBtn.getAttribute('aria-pressed')).toBe('true');
    // Under reduced motion, no countdown overlay (3/2/1) should be rendered
    expect(host.querySelector('[data-focus-word]')).toBeTruthy();

    act(() => window.dispatchEvent(new KeyboardEvent('keydown', { code: 'End', key: 'End', bubbles: true })));
    expect(host.querySelector('[role="progressbar"]').getAttribute('aria-valuenow')).toBe('100');
    act(() => window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Home', key: 'Home', bubbles: true })));
    expect(host.querySelector('[role="progressbar"]').getAttribute('aria-valuenow')).toBe('17');
    const progBar = host.querySelector('[role="progressbar"]');
    expect(progBar.getAttribute('tabindex')).toBe('0');
    progBar.getBoundingClientRect = () => ({ left: 0, width: 100, top: 0, height: 12, right: 100, bottom: 12 });
    act(() => progBar.dispatchEvent(new MouseEvent('click', { clientX: 50, bubbles: true })));
    expect(Number(progBar.getAttribute('aria-valuenow'))).toBeGreaterThanOrEqual(50);
    act(() => progBar.dispatchEvent(new KeyboardEvent('keydown', { key: 'Home', bubbles: true })));
    expect(progBar.getAttribute('aria-valuenow')).toBe('17');
    act(() => progBar.dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true })));
    expect(progBar.getAttribute('aria-valuenow')).toBe('100');
    act(() => window.dispatchEvent(new KeyboardEvent('keydown', { key: 'r', bubbles: true })));
    expect(progBar.getAttribute('aria-valuenow')).toBe('17');
  });

  it('supports RTL direction & keyboard navigation, MathML linearization, readable POS labels, dark focus rings, and bundled @font-face rules', () => {
    // 1. RTL Karaoke: dir="rtl", ArrowLeft advances, ArrowRight goes back, dark theme focus tone, aria-pressed on Record
    mount(Karaoke, { text: 'الطقس جميل اليوم. الشمس مشرقة جدا.', language: 'Arabic', isOpen: true, onClose() {}, getAudioUrl: null, isTeacher: false });
    const stage = host.querySelector('[data-karaoke-stage]');
    expect(stage.getAttribute('dir')).toBe('rtl');
    const recBtn = Array.from(host.querySelectorAll('button')).find((b) => /Practice this sentence/i.test(b.textContent));
    expect(recBtn).toBeTruthy();
    expect(recBtn.getAttribute('aria-pressed')).toBe('false');
    act(() => window.dispatchEvent(new KeyboardEvent('keydown', { code: 'ArrowLeft', key: 'ArrowLeft', bubbles: true })));
    expect(host.querySelector('[role="progressbar"]').getAttribute('aria-valuetext')).toContain('Sentence 2 of 2');
    act(() => window.dispatchEvent(new KeyboardEvent('keydown', { code: 'ArrowRight', key: 'ArrowRight', bubbles: true })));
    expect(host.querySelector('[role="progressbar"]').getAttribute('aria-valuetext')).toContain('Sentence 1 of 2');
    const themeSel = host.querySelector('select[aria-label="Theme"]');
    Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set.call(themeSel, 'dark');
    act(() => themeSel.dispatchEvent(new Event('change', { bubbles: true })));
    expect(host.querySelector('[data-immersive-reader="true"]').getAttribute('data-immersive-theme-tone')).toBe('dark');
    const a11yCss = document.getElementById('allo-immersive-reader-a11y-css')?.textContent || '';
    expect(a11yCss).toMatch(/\[data-immersive-theme-tone="dark"\] :focus-visible[^{]*\{outline:2px solid #facc15/);

    // 2. RTL Focus: dir="rtl" and ArrowLeft advances to chunk 2
    act(() => root.unmount()); root = null; host.remove(); host = null;
    mount(Focus, { text: 'مرحبا بكم في الفصل', language: 'Arabic', isOpen: true, onClose() {} });
    expect(host.querySelector('#focus-reader-stage').getAttribute('dir')).toBe('rtl');
    act(() => window.dispatchEvent(new KeyboardEvent('keydown', { code: 'ArrowLeft', key: 'ArrowLeft', bubbles: true })));
    expect(host.textContent).toContain('2 / 4');
    act(() => window.dispatchEvent(new KeyboardEvent('keydown', { code: 'ArrowRight', key: 'ArrowRight', bubbles: true })));
    expect(host.textContent).toContain('1 / 4');

    // 3. MathML linearization & teacher-only filtering in Focus + multi-paragraph Crawl
    act(() => root.unmount()); root = null; host.remove(); host = null;
    mount(Focus, { text: '<p>Solve <math><mfrac><mn>3</mn><mn>4</mn></mfrac></math> today.</p><div class="teacher-only">Secret</div>', isOpen: true, onClose() {} });
    expect(host.querySelector('[data-focus-word]').textContent).toBe('Solve');
    act(() => window.dispatchEvent(new KeyboardEvent('keydown', { code: 'ArrowRight', key: 'ArrowRight', bubbles: true })));
    expect(host.querySelector('[data-focus-word]').textContent).toBe('(3)/(4)');
    expect(host.textContent).not.toContain('Secret');

    act(() => root.unmount()); root = null; host.remove(); host = null;
    mount(Crawl, { text: '<p>First paragraph.</p><p>Second paragraph.</p>', isOpen: true, onClose() {} });
    const crawlParas = host.querySelectorAll('[data-crawl-slab] p');
    expect(crawlParas.length).toBe(2);
    expect(crawlParas[0].textContent).toBe('First paragraph.');
    expect(crawlParas[1].textContent).toBe('Second paragraph.');
    expect(host.querySelector('[data-immersive-reader="true"]').getAttribute('data-immersive-theme-tone')).toBe('dark');

    // 4. ImmersiveWord POS tooltip fallback (never raw i18n key) & Toolbar color inputs wrapped in <label>
    act(() => root.unmount()); root = null; host.remove(); host = null;
    const Word = window.AlloModules.ImmersiveWord;
    mount(Word, {
      wordData: { text: 'plant', pos: 'noun' },
      settings: { showNouns: true, textSize: 18, lineHeight: 1.5, bgColor: '#fdfbf7' },
      onClick() {},
      isActive: false,
    });
    expect(host.querySelector('span[title]').getAttribute('title')).toBe('Noun');

    act(() => root.unmount()); root = null; host.remove(); host = null;
    const Toolbar = window.AlloModules.ImmersiveToolbar;
    mount(Toolbar, {
      settings: { textSize: 18, fontFamily: '', bgColor: '#fdfbf7', fontColor: '#1e293b' },
      setSettings() {},
      onClose() {},
    });
    const colorInputs = Array.from(host.querySelectorAll('input[type="color"]'));
    expect(colorInputs.length).toBe(0);
    const themeSelect = host.querySelector('select[aria-label="Reading theme"]');
    expect(themeSelect).toBeTruthy();
    expect(themeSelect.options.length).toBe(10);

    // 5. Font-face rules for Lexend, Atkinson Hyperlegible, and OpenDyslexic in compiled app_styles_module.js
    const stylesMod = readFileSync(resolve(process.cwd(), 'app_styles_module.js'), 'utf8');
    expect(stylesMod).toContain("font-family: 'Lexend'");
    expect(stylesMod).toContain("font-family: 'Atkinson Hyperlegible'");
    expect(stylesMod).toContain("font-family: 'OpenDyslexic'");
    expect(stylesMod).toContain('font-display: swap');
  });

  it('PerspectiveCrawlOverlay tilts a viewport-sized plane (not the long slab), KaraokeReaderOverlay renders structured sentenceBlocks, ImmersiveToolbar syncs Dark/HC themes without dialog CSS clobbering, and Sentence Stepper shares clean TTS', () => {
    // 1. Teleprompter 3D Tilt keeps text visible on long passages by tilting [data-crawl-plane] (viewport-sized) instead of [data-crawl-slab]
    vi.stubGlobal('matchMedia', vi.fn(() => ({ matches: false, addListener() {}, removeListener() {} })));
    const longPassage = Array.from({ length: 40 }, (_, i) => `Paragraph ${i + 1}: Career clusters organize related jobs across logistics, aviation, and information technology.`).join('\n\n');
    mount(Crawl, { text: longPassage, isOpen: true, onClose() {} });
    const plane = host.querySelector('[data-crawl-plane]');
    const slab = host.querySelector('[data-crawl-slab]');
    expect(plane).toBeTruthy();
    expect(slab).toBeTruthy();
    expect(plane.style.transform).toContain('rotateX(16deg)');
    expect(slab.style.top).toBe('68%');
    expect(slab.style.transform).toContain('translateY(');
    expect(slab.style.transform).not.toContain('rotateX');
    const flatBtn = host.querySelector('[data-crawl-flat-toggle]');
    act(() => flatBtn.click());
    expect(plane.style.transform).toBe('none');
    expect(slab.style.transform).not.toContain('rotateX');

    // 2. Audio Read-Along (KaraokeReaderOverlay) preserves headings, paragraphs, bullet/numbered lists, and blockquotes via sentenceBlocks
    act(() => root.unmount()); root = null; host.remove(); host = null;
    mount(Karaoke, {
      text: 'Main Title. Career Clusters. Explore how jobs fit together. Organize deliveries. Coordinate flights. First step. Second step. Teamwork matters.',
      sentenceList: [
        'Main Title',
        'Career Clusters',
        'Explore how jobs fit together.',
        'Organize deliveries.',
        'Coordinate flights.',
        'First step.',
        'Second step.',
        'Teamwork matters.',
      ],
      sentenceBlocks: [
        { id: 0, type: 'heading', level: 1 },
        { id: 1, type: 'heading', level: 2 },
        { id: 2, type: 'p' },
        { id: 3, type: 'li', ordered: false },
        { id: 4, type: 'li', ordered: false },
        { id: 5, type: 'li', ordered: true },
        { id: 6, type: 'li', ordered: true },
        { id: 7, type: 'quote' },
      ],
      isOpen: true,
      onClose() {},
      getAudioUrl: null,
      isTeacher: false,
    });
    const headings = host.querySelectorAll('[data-karaoke-block="heading"]');
    expect(headings.length).toBe(2);
    expect(headings[0].tagName).toBe('H2');
    expect(headings[0].textContent).toContain('Main Title');
    expect(headings[1].tagName).toBe('H3');
    expect(headings[1].textContent).toContain('Career Clusters');
    expect(host.querySelector('[data-karaoke-block="p"]')?.textContent).toContain('Explore how jobs fit together.');
    const lists = host.querySelectorAll('[data-karaoke-block="list"]');
    expect(lists.length).toBe(2);
    expect(lists[0].tagName).toBe('UL');
    expect(lists[0].querySelectorAll('li').length).toBe(2);
    expect(lists[1].tagName).toBe('OL');
    expect(lists[1].querySelectorAll('li').length).toBe(2);
    expect(host.querySelector('[data-karaoke-block="quote"]')?.tagName).toBe('BLOCKQUOTE');
    expect(host.querySelectorAll('[data-karaoke-sentence]').length).toBe(8);

    // 3. ImmersiveToolbar Reading Theme updates themeKey + bgColor/fontColor and syncs window.__alloReadingSettings; app_styles_module.js does not clobber [data-immersive-reader="true"] or reading stages/words
    act(() => root.unmount()); root = null; host.remove(); host = null;
    const synced = [];
    window.__alloReadingSettings = { set: (patch) => synced.push(patch) };
    let latestSettings = { textSize: 18, fontFamily: '', bgColor: '#ffffff', fontColor: '#1e293b', themeKey: 'default' };
    const Toolbar = window.AlloModules.ImmersiveToolbar;
    mount(Toolbar, {
      settings: latestSettings,
      setSettings: (updater) => {
        latestSettings = typeof updater === 'function' ? updater(latestSettings) : updater;
      },
      onClose() {},
    });
    const themeSel = host.querySelector('select[aria-label="Reading theme"]');
    Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set.call(themeSel, 'dark');
    act(() => themeSel.dispatchEvent(new Event('change', { bubbles: true })));
    expect(latestSettings.themeKey).toBe('dark');
    expect(latestSettings.bgColor).toBe('#1a1a2e');
    expect(latestSettings.fontColor).toBe('#e2e8f0');
    expect(synced[synced.length - 1]).toEqual({ readingTheme: 'dark' });

    Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set.call(themeSel, 'highContrast');
    act(() => themeSel.dispatchEvent(new Event('change', { bubbles: true })));
    expect(latestSettings.themeKey).toBe('highContrast');
    expect(latestSettings.bgColor).toBe('#000000');
    expect(latestSettings.fontColor).toBe('#ffff00');
    expect(synced[synced.length - 1]).toEqual({ readingTheme: 'highContrast' });
    delete window.__alloReadingSettings;

    const stylesMod = readFileSync(resolve(process.cwd(), 'app_styles_module.js'), 'utf8');
    expect(stylesMod).toContain('[role="dialog"]:not([data-immersive-reader="true"])');
    expect(stylesMod).toContain('[role="dialog"][aria-modal="true"]:not([data-immersive-reader="true"])');
    expect(stylesMod).toContain(':where(button, [role="button"]):not([data-immersive-word]):not([data-karaoke-sentence]):not(#focus-reader-stage):not(#perspective-crawl-stage)');

    // 4. Sentence Stepper strips markdown symbols, syncs highlighted sentences, resolves shared Read-Aloud audio, and captures generated TTS for reuse
    for (const hostRel of ['AlloFlowANTI.txt', 'desktop/web-app/src/AlloFlowANTI.txt', 'desktop/web-app/src/App.jsx']) {
      const hostSrc = readFileSync(resolve(process.cwd(), hostRel), 'utf8');
      expect(hostSrc).toContain('_cleanStepperSpoken');
      expect(hostSrc).toContain('window.__alloImmersiveStepperSentences');
      expect(hostSrc).toContain('window.__alloResolveReadAloudAudio(sentenceText, resolveOpts)');
      expect(hostSrc).toContain('window.__alloCaptureKaraokeAudio');
    }
    const simplifiedSrc = readFileSync(resolve(process.cwd(), 'view_simplified_source.jsx'), 'utf8');
    expect(simplifiedSrc).toContain('window.__alloImmersiveStepperSentences = {');
    expect(simplifiedSrc).toContain("generatedContent.immersiveData.filter(w => w.pos !== 'markdown')");

    // 5. ImmersiveToolbar shows a 1-click active "Picture on tap" pill when picturesOnTap is enabled and menu is closed
    act(() => root.unmount()); root = null; host.remove(); host = null;
    const onTogglePictures = vi.fn();
    mount(Toolbar, {
      settings: latestSettings,
      setSettings() {},
      onClose() {},
      picturesOnTap: true,
      onTogglePicturesOnTap: onTogglePictures,
    });
    const picPill = host.querySelector('[data-immersive-active-pictures-pill="true"]');
    expect(picPill).toBeTruthy();
    expect(picPill.textContent).toContain('Picture on tap');
    act(() => picPill.click());
    expect(onTogglePictures).toHaveBeenCalledTimes(1);
  });
});

describe('Packets Read-Along: Focus Mode multi-word spacing & Crawl text size', () => {
  it('wraps multi-word Focus chunks in a non-flex .ra-rsvp-chunk with real spaces and provides Crawl text sizing', async () => {
    const loader = loadPacketsLoader();
    const sentences = RA.splitPassage('Do swarm upon the bright meadow. Bees hum softly in warm light.');
    const made = RA.lessonFromReadAlong({ loader, title: 'Meadow', sentences, clips: {} });
    const built = RA.buildReadAlongPacket({ made, loader });

    // CSS guard: .ra-rsvp-chunk is block (not flex), .ra-crawl-view uses generous perspective (960px, not 360px), and [data-lt-spacing] covers overlays.
    expect(built.html).toContain('.ra-rsvp-chunk{display:block;');
    expect(built.html).toContain('perspective:960px');
    expect(built.html).not.toContain('perspective:360px');
    expect(built.html).toContain('[data-lt-spacing] .ra-rsvp-chunk,[data-lt-spacing] .ra-crawl-text');

    const dom = new JSDOM(built.html, {
      runScripts: 'dangerously',
      pretendToBeVisual: true,
      url: 'https://packet.test/read-along.html',
    });
    const w = dom.window, d = w.document;
    const until = async (test, what) => {
      for (let i = 0; i < 200; i++) {
        if (test()) return;
        await new Promise((r) => setTimeout(r, 10));
      }
      throw new Error('Timed out: ' + what);
    };
    try {
      d.getElementById('learner-name').value = 'Sam';
      d.querySelector('#app button.primary').click();
      await until(() => d.querySelector('[data-read-along-rsvp]'), 'rsvp button');

      // 1. Focus mode multi-word spacing (3 words: "Do swarm upon" must NOT bunch into "Doswarmupon")
      d.querySelector('[data-read-along-rsvp]').click();
      const rsvpDlg = d.querySelector('[data-rsvp-dialog]');
      expect(rsvpDlg).toBeTruthy();
      const wordsIn = rsvpDlg.querySelector('[data-rsvp-chunk-size]');
      wordsIn.value = '3';
      wordsIn.dispatchEvent(new w.Event('input', { bubbles: true }));

      const stage = rsvpDlg.querySelector('[data-rsvp-stage]');
      const chunkWrap = stage.querySelector('[data-rsvp-chunk]');
      expect(chunkWrap).toBeTruthy();
      expect(chunkWrap.className).toContain('ra-rsvp-chunk');
      // Only the non-flex chunk wrapper is a direct child of the flex stage (never raw space text nodes).
      expect(stage.childNodes.length).toBe(1);
      expect(stage.firstChild).toBe(chunkWrap);
      expect(chunkWrap.querySelectorAll('[data-rsvp-word]').length).toBe(3);
      expect(chunkWrap.textContent).toBe('Do swarm upon');
      const spaceTextNodes = Array.from(chunkWrap.childNodes).filter((n) => n.nodeType === 3 && n.nodeValue === ' ');
      expect(spaceTextNodes.length).toBe(2);
      const rsvpTextSz = rsvpDlg.querySelector('[data-rsvp-text-size]');
      const rsvpTextSzOut = rsvpDlg.querySelector('[data-rsvp-text-size-out]');
      expect(rsvpTextSz).toBeTruthy();
      expect(rsvpTextSzOut.textContent).toBe('100%');
      rsvpTextSz.value = '140';
      rsvpTextSz.dispatchEvent(new w.Event('input', { bubbles: true }));
      expect(rsvpTextSzOut.textContent).toBe('140%');
      expect(stage.style.getPropertyValue('--ra-rsvp-scale')).toBe('1.4');
      expect(rsvpDlg.querySelector('[data-rsvp-hint]')).toBeTruthy();
      expect(rsvpDlg.querySelector('[data-rsvp-time-left]')?.textContent).toMatch(/~\d+s left/);

      // [ / ] keeps reading position (word index) instead of skipping ahead, and clicking stage toggles play/pause
      wordsIn.value = '1';
      wordsIn.dispatchEvent(new w.Event('input', { bubbles: true }));
      rsvpDlg.querySelector('[data-rsvp-next]').click(); // word index 1 ("swarm")
      rsvpDlg.querySelector('[data-rsvp-next]').click(); // word index 2 ("upon")
      rsvpDlg.querySelector('[data-rsvp-next]').click(); // word index 3 ("the")
      expect(stage.textContent).toBe('the');
      d.dispatchEvent(new w.KeyboardEvent('keydown', { key: ']', bubbles: true })); // chunkSize -> 2, wordPos 3 -> chunkIdx 1 ("upon the")
      expect(stage.textContent).toBe('upon the');
      const playBtn = rsvpDlg.querySelector('[data-rsvp-play]');
      expect(playBtn.textContent).toBe('Play');
      stage.click();
      expect(playBtn.textContent).toBe('Pause');
      stage.click();
      expect(playBtn.textContent).toBe('Play');
      // Home / End and click-to-seek progress bar in Packets Focus Mode
      d.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'End', bubbles: true }));
      expect(rsvpDlg.querySelector('[data-rsvp-next]').disabled).toBe(true);
      expect(rsvpDlg.querySelector('[data-rsvp-status]')?.textContent).toBe('Jumped to end');
      d.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Home', bubbles: true }));
      expect(rsvpDlg.querySelector('[data-rsvp-prev]').disabled).toBe(true);
      d.dispatchEvent(new w.KeyboardEvent('keydown', { key: '0', bubbles: true }));
      expect(rsvpDlg.querySelector('[data-rsvp-text-size-out]')?.textContent).toBe('100%');
      const rsvpBar = rsvpDlg.querySelector('[data-rsvp-progress]');
      expect(rsvpBar.getAttribute('role')).toBe('progressbar');
      expect(rsvpBar.getAttribute('tabindex')).toBe('0');
      expect(rsvpBar.getAttribute('aria-hidden')).toBeNull();
      rsvpBar.getBoundingClientRect = () => ({ left: 0, width: 100, top: 0, height: 10, right: 100, bottom: 10 });
      rsvpBar.dispatchEvent(new w.MouseEvent('click', { clientX: 60, bubbles: true }));
      expect(rsvpDlg.querySelector('[data-rsvp-prev]').disabled).toBe(false);
      expect(Number(rsvpBar.getAttribute('aria-valuenow'))).toBeGreaterThan(20);
      rsvpBar.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Home', bubbles: true }));
      expect(rsvpDlg.querySelector('[data-rsvp-prev]').disabled).toBe(true);
      rsvpBar.dispatchEvent(new w.MouseEvent('click', { clientX: 80, bubbles: true }));
      expect(rsvpDlg.querySelector('[data-rsvp-prev]').disabled).toBe(false);
      d.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'r', bubbles: true }));
      expect(rsvpDlg.querySelector('[data-rsvp-prev]').disabled).toBe(true);
      rsvpDlg.querySelector('[data-rsvp-close]').click();

      // 2. Crawl text size slider, +/- shortcuts, 3D/Flat toggle, and session persistence
      expect(built.html).toContain("(1.75 * scale).toFixed(2) + 'rem, ' + (3.6 * scale).toFixed(2) + 'vw, ' + (2.8 * scale).toFixed(2) + 'rem)'");
      d.querySelector('[data-read-along-crawl]').click();
      const crawlDlg = d.querySelector('[data-crawl-dialog]');
      expect(crawlDlg).toBeTruthy();
      const sizeIn = crawlDlg.querySelector('[data-crawl-size]');
      const sizeOut = crawlDlg.querySelector('[data-crawl-size-out]');
      const crawlText = crawlDlg.querySelector('[data-crawl-text]');
      const flatBtn = crawlDlg.querySelector('[data-crawl-flat]');
      expect(sizeIn).toBeTruthy();
      expect(sizeIn.value).toBe('100');
      expect(sizeOut.textContent).toBe('100%');
      expect(crawlText.style.getPropertyValue('--ra-crawl-scale')).toBe('1');
      expect(flatBtn).toBeTruthy();
      expect(flatBtn.getAttribute('aria-pressed')).toBe('false');
      expect(crawlDlg.querySelector('[data-crawl-hint]')).toBeTruthy();

      sizeIn.value = '150';
      sizeIn.dispatchEvent(new w.Event('input', { bubbles: true }));
      expect(sizeOut.textContent).toBe('150%');
      expect(crawlText.style.getPropertyValue('--ra-crawl-scale')).toBe('1.5');

      d.dispatchEvent(new w.KeyboardEvent('keydown', { key: '+', bubbles: true }));
      expect(sizeIn.value).toBe('160');
      expect(sizeOut.textContent).toBe('160%');
      expect(crawlText.style.getPropertyValue('--ra-crawl-scale')).toBe('1.6');

      flatBtn.click();
      expect(flatBtn.getAttribute('aria-pressed')).toBe('true');
      expect(crawlText.style.transform).not.toContain('rotateX');
      expect(crawlDlg.querySelector('[data-crawl-status]')?.textContent).toBe('Flat view');
      d.dispatchEvent(new w.KeyboardEvent('keydown', { key: '0', bubbles: true }));
      expect(sizeOut.textContent).toBe('100%');
      sizeIn.value = '160';
      sizeIn.dispatchEvent(new w.Event('input', { bubbles: true }));

      // ArrowDown / ArrowUp scrub the crawl position cleanly, and crawl progress bar is keyboard-seekable
      const crawlBar = crawlDlg.querySelector('[data-crawl-progress]');
      expect(crawlBar.getAttribute('role')).toBe('progressbar');
      expect(crawlBar.getAttribute('tabindex')).toBe('0');
      expect(crawlBar.getAttribute('aria-hidden')).toBeNull();
      d.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
      expect(crawlText.style.transform).toContain('translateY(-90px)');
      expect(Number(crawlBar.getAttribute('aria-valuenow'))).toBeGreaterThan(0);
      d.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true }));
      expect(crawlText.style.transform).toContain('translateY(0px)');
      crawlBar.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
      expect(Number(crawlBar.getAttribute('aria-valuenow'))).toBe(5);
      crawlBar.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Home', bubbles: true }));
      expect(Number(crawlBar.getAttribute('aria-valuenow'))).toBe(0);
      expect(crawlDlg.querySelector('[data-crawl-time-left]')?.textContent).toMatch(/~\d+s left/);
      d.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'End', bubbles: true }));
      expect(Number(crawlBar.getAttribute('aria-valuenow'))).toBe(100);
      d.dispatchEvent(new w.KeyboardEvent('keydown', { key: 'Home', bubbles: true }));
      expect(Number(crawlBar.getAttribute('aria-valuenow'))).toBe(0);

      crawlDlg.querySelector('[data-crawl-close]').click();

      // Reopen Crawl -> saved size and flat preference persist in session cache
      d.querySelector('[data-read-along-crawl]').click();
      const crawlDlg2 = d.querySelector('[data-crawl-dialog]');
      expect(crawlDlg2.querySelector('[data-crawl-size]').value).toBe('160');
      expect(crawlDlg2.querySelector('[data-crawl-size-out]').textContent).toBe('160%');
      expect(crawlDlg2.querySelector('[data-crawl-flat]').getAttribute('aria-pressed')).toBe('true');
      crawlDlg2.querySelector('[data-crawl-close]').click();
    } finally {
      w.close();
    }
  }, 60000);
});
