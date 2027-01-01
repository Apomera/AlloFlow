import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const trailEngine = require('../packets_story_trail.js');
const ROOT = process.cwd();

describe('Story Trail Wave 10 — Leg 1 (Interactive Ten-Frame, Analog Clock Skip-Count Helper & STORY_GLOSSARY Audio Keys)', () => {
  it('wraps ten-frame cells as keyboard/click tap-to-count buttons with zero inline SVG style and M19/M68 parity', () => {
    const dom = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>', {
      url: 'http://localhost/packets-story-trail.html',
    });
    const doc = dom.window.document;
    const events = [];
    const svg = trailEngine.buildMathVisualSvg(doc, '6 + 4', 'retry', {
      onTfCellActivate: (idx, note, count) => events.push({ idx, note, count }),
    });
    expect(svg).toBeTruthy();
    expect(svg.getAttribute('aria-label')).toBe('Ten-frames showing 6 and 4');
    expect(svg.outerHTML).not.toContain('style=');

    const cells = [...svg.querySelectorAll('g.st-tf-cell[data-st-tf-cell]')];
    expect(cells.length).toBe(20);
    expect(cells[0].getAttribute('role')).toBe('button');
    expect(cells[0].getAttribute('tabindex')).toBe('0');
    expect(cells[0].getAttribute('data-st-tf-counted')).toBe('0');

    // Click cell 0 -> 1 dot counted
    cells[0].dispatchEvent(new dom.window.MouseEvent('click', { bubbles: true }));
    expect(cells[0].getAttribute('data-st-tf-counted')).toBe('1');
    expect(cells[1].getAttribute('data-st-tf-counted')).toBe('0');
    expect(events[0]).toEqual({ idx: 0, note: '1 dot counted', count: 1 });

    // Keyboard Enter on cell 4 -> 5 dots — top row full!
    cells[4].dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    expect(cells.slice(0, 5).every((c) => c.getAttribute('data-st-tf-counted') === '1')).toBe(true);
    expect(cells.slice(5).every((c) => c.getAttribute('data-st-tf-counted') === '0')).toBe(true);
    expect(events[1]).toEqual({ idx: 4, note: '5 dots \u2014 top row full!', count: 5 });

    // Keyboard Space on cell 9 -> 10 dots — full ten-frame!
    cells[9].dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: ' ', bubbles: true }));
    expect(cells.slice(0, 10).every((c) => c.getAttribute('data-st-tf-counted') === '1')).toBe(true);
    expect(cells.slice(10).every((c) => c.getAttribute('data-st-tf-counted') === '0')).toBe(true);
    expect(events[2]).toEqual({ idx: 9, note: '10 dots \u2014 full ten-frame!', count: 10 });

    // Single ten-frame subtraction preserves M68 aria-label & zero inline style
    const subSvg = trailEngine.buildMathVisualSvg(doc, '10 - 3', 'retry');
    expect(subSvg.getAttribute('aria-label')).toBe('Ten-frame showing 10 with 3 crossed out');
    expect(subSvg.querySelectorAll('g.st-tf-cell').length).toBe(10);
    expect(subSvg.outerHTML).not.toContain('style=');

    // Live trail Hint updates counter on ten-frame cell tap while preserving M19 individual dot counting
    const host = doc.getElementById('host');
    trailEngine.mountStoryTrail(host, {
      initialConfig: {
        subject: 'math',
        words: '6 + 4, 7 + 3, 8 + 2, 5 + 5',
        stop1: 'brook',
        stop2: 'garden',
        stop3: 'lantern',
        seed: 'w10-tf-live',
      },
    });
    host.querySelector('[data-st-action="start-trail"]').click();
    host.querySelector('[data-st-action="show-hint"]').click();
    const liveCell4 = host.querySelector('.st-feedback-boxes [data-st-tf-cell="4"]');
    expect(liveCell4).toBeTruthy();
    liveCell4.dispatchEvent(new dom.window.MouseEvent('click', { bubbles: true }));
    expect(host.querySelector('.st-feedback-boxes [data-st-math-counter="1"]').textContent).toBe('5 dots \u2014 top row full!');

    const liveDot0 = host.querySelector('.st-feedback-boxes [data-st-math-dot="1"]');
    expect(liveDot0).toBeTruthy();
    liveDot0.dispatchEvent(new dom.window.MouseEvent('click', { bubbles: true }));
    expect(host.querySelector('.st-feedback-boxes [data-st-math-counter="1"]').textContent).toBe('Counted: 1');
  });

  it('makes analog clock hour numbers interactive minute skip-count buttons with zero inline SVG style and zero answer leak', () => {
    const dom = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>', {
      url: 'http://localhost/packets-story-trail.html',
    });
    const host = dom.window.document.getElementById('host');
    trailEngine.mountStoryTrail(host, {
      initialConfig: {
        subject: 'math',
        story: 'bram',
        words: '3:00, 3:30, 6:00, 6:30',
        stop1: 'bridge',
        stop2: 'garden',
        stop3: 'lantern',
        seed: 'w10-clock-live',
      },
    });
    host.querySelector('[data-st-action="start-trail"]').click();

    const board = host.querySelector('[data-st-board-kind="bram"]');
    expect(board).toBeTruthy();
    const clockSvg = board.querySelector('svg.st-build-picture');
    expect(clockSvg).toBeTruthy();
    expect(clockSvg.getAttribute('aria-label')).toContain('My clock.');
    expect(clockSvg.outerHTML).not.toContain('style=');

    const counter = board.querySelector('.st-clock-counter[data-st-clock-counter="1"]');
    expect(counter).toBeTruthy();
    expect(counter.textContent).toContain('skip-count');

    const tick3 = clockSvg.querySelector('g.st-clock-tick[data-st-clock-num="3"]');
    const tick6 = clockSvg.querySelector('g.st-clock-tick[data-st-clock-num="6"]');
    const tick9 = clockSvg.querySelector('g.st-clock-tick[data-st-clock-num="9"]');
    const tick12 = clockSvg.querySelector('g.st-clock-tick[data-st-clock-num="12"]');
    expect(tick3 && tick6 && tick9 && tick12).toBeTruthy();
    expect(tick3.getAttribute('role')).toBe('button');
    expect(tick3.getAttribute('tabindex')).toBe('0');
    expect(tick3.getAttribute('data-st-clock-active')).toBe('0');

    tick3.dispatchEvent(new dom.window.MouseEvent('click', { bubbles: true }));
    expect(tick3.getAttribute('data-st-clock-active')).toBe('1');
    expect(counter.textContent).toBe('3 means 15 minutes');

    tick6.dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    expect(tick6.getAttribute('data-st-clock-active')).toBe('1');
    expect(tick3.getAttribute('data-st-clock-active')).toBe('0');
    expect(counter.textContent).toBe('6 means 30 minutes (half past)');

    tick9.dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: ' ', bubbles: true }));
    expect(tick9.getAttribute('data-st-clock-active')).toBe('1');
    expect(tick6.getAttribute('data-st-clock-active')).toBe('0');
    expect(counter.textContent).toBe('9 means 45 minutes');

    tick12.dispatchEvent(new dom.window.MouseEvent('click', { bubbles: true }));
    expect(tick12.getAttribute('data-st-clock-active')).toBe('1');
    expect(counter.textContent).toBe("12 means o'clock (00 minutes)");
  });

  it('exports deterministic glossary lines for all 45 readings and stable audio keys with zero speechSynthesis tokens', () => {
    const map = trailEngine.STORY_GLOSSARY_AUDIO_LINES;
    const glossary = trailEngine.STORY_GLOSSARY;
    expect(map && typeof map === 'object').toBe(true);
    const keys = Object.keys(map);
    expect(keys.length).toBe(Object.keys(glossary).length);
    expect(keys.length).toBe(234);

    keys.forEach((k) => {
      expect(k.startsWith('gl:')).toBe(true);
      const word = k.slice(3);
      expect(map[k].startsWith(`${word}. `)).toBe(true);
      expect(map[k]).not.toContain('..');
      expect(/[.!?]$/.test(map[k])).toBe(true);
      expect(trailEngine.getStoryGlossaryAudioKey(word)).toBe(k);
    });

    expect(trailEngine.getStoryGlossaryAudioKey('MARSH')).toBe('gl:marsh');
    expect(trailEngine.getStoryGlossaryAudioKey('ripples')).toBe('gl:ripple');
    expect(trailEngine.getStoryGlossaryAudioKey('sprouts')).toBe('gl:sprout');
    expect(trailEngine.getStoryGlossaryAudioKey('not_in_glossary_xyz')).toBe('');
    expect(trailEngine.getStoryGlossaryAudioKey('__proto__')).toBe('');

    const src = fs.readFileSync(path.join(ROOT, 'packets_story_trail.js'), 'utf8');
    expect(src).not.toMatch(/speechSynthesis/);
  });
});

describe('Story Trail Wave 10 — Leg 2 (Page Bookmarks, Direct Resume & Read-Along Story Glossary Strip)', () => {
  it('sanitizes, persists, exports/imports cottage.bookBookmarks and prioritizes bookmarked in-progress stories in getNextShelfStory', () => {
    const dom = new JSDOM('<!doctype html><html><body></body></html>', {
      url: 'http://localhost/packets-story-trail.html',
    });

    // Empty bookmarks omitted from saved & exported JSON payloads
    expect(trailEngine.saveCottageState(dom.window, { day: 2 })).toBe(true);
    const rawEmpty = JSON.parse(dom.window.localStorage.getItem(trailEngine.STORE_KEY));
    expect('bookBookmarks' in rawEmpty).toBe(false);
    const emptyBackup = trailEngine.exportCottageBackup({ day: 2 });
    expect('bookBookmarks' in emptyBackup.cottage).toBe(false);

    // Dirty payload strips prototype keys, unknown story IDs, and out-of-range/non-integer pages
    const dirty = {
      day: 3,
      bookBookmarks: {
        'book:cora': 1,
        'sound:chick': 2,
        'book:unknown_npc': 1,
        'sound:not_real': 0,
        'book:oren': 5,
        'sound:pup': -1,
        'book:mina': 1.5,
        __proto__: 1,
        constructor: 0,
      },
    };
    expect(trailEngine.saveCottageState(dom.window, dirty)).toBe(true);
    const loaded = trailEngine.loadCottageState(dom.window);
    expect(loaded.bookBookmarks['book:cora']).toBe(1);
    expect(loaded.bookBookmarks['sound:chick']).toBe(2);
    expect(Object.keys(loaded.bookBookmarks).sort()).toEqual(['book:cora', 'sound:chick']);

    // Backup export + import round-trip preserves valid bookmarks
    const exported = trailEngine.exportCottageBackup(loaded);
    expect(exported.cottage.bookBookmarks).toEqual({ 'book:cora': 1, 'sound:chick': 2 });
    const imported = trailEngine.importCottageBackup(JSON.stringify(exported));
    expect(imported.ok).toBe(true);
    expect(imported.cottage.bookBookmarks['book:cora']).toBe(1);
    expect(imported.cottage.bookBookmarks['sound:chick']).toBe(2);

    // getNextShelfStory prioritizes in-progress bookmarked story with bookmarkedPage
    const nextWithSoundBm = trailEngine.getNextShelfStory({
      bookBookmarks: { 'book:cora': 1, 'sound:chick': 2 },
    });
    expect(nextWithSoundBm.kind).toBe('sound');
    expect(nextWithSoundBm.id).toBe('chick');
    expect(nextWithSoundBm.bookmarkedPage).toBe(2);

    // Once sound:chick is completed, prioritizes remaining in-progress bookmarked story (book:cora)
    const nextWithBookBm = trailEngine.getNextShelfStory({
      completedStories: ['sound:chick'],
      bookBookmarks: { 'book:cora': 1, 'sound:chick': 2 },
    });
    expect(nextWithBookBm.kind).toBe('book');
    expect(nextWithBookBm.id).toBe('cora');
    expect(nextWithBookBm.bookmarkedPage).toBe(1);

    // Without bookmarks, bookmarkedPage is null
    const nextPlain = trailEngine.getNextShelfStory({});
    expect(nextPlain.kind).toBe('sound');
    expect(nextPlain.id).toBe('pup');
    expect(nextPlain.bookmarkedPage).toBeNull();
  });

  it('pins/clears Storybook bookmarks, shows "Resume page N" on Cottage Home, resumes directly to page N, and opens Word Help via Read-Along Glossary Strip', () => {
    const dom = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>', {
      url: 'http://localhost/packets-story-trail.html',
    });
    const doc = dom.window.document;
    const host = doc.getElementById('host');
    trailEngine.mountStoryTrail(host, {
      initialConfig: { subject: 'phonics', words: ['ship', 'chip', 'chin', 'shin'], seed: 'w10-book-bm' },
    });

    // Open Bookshelf and launch Cora's storybook (has glossary words: bay, lens, beam, harbor, shore)
    host.querySelector('[data-st-action="bookshelf"]').click();
    const shelfDlg = doc.querySelector('dialog[open]');
    expect(shelfDlg).toBeTruthy();
    const coraOpenBtn = shelfDlg.querySelector('[data-st-practice="open-book"][data-st-book="cora"]');
    expect(coraOpenBtn).toBeTruthy();
    coraOpenBtn.click();

    const bookDlg = doc.querySelector('dialog[open]');
    expect(bookDlg).toBeTruthy();
    expect(bookDlg.textContent).toContain('Page 1 of 3');

    // Read-Along Story Glossary Word Bank Strip renders on page 1 and opens Word Help on click
    const strip1 = bookDlg.querySelector('.st-story-glossary-strip[data-st-story-glossary-strip="1"]');
    expect(strip1).toBeTruthy();
    const lensChip = strip1.querySelector('.st-story-glossary-chip[data-st-glossary-word="lens"]');
    expect(lensChip).toBeTruthy();
    lensChip.click();
    const wordTray = bookDlg.querySelector('.st-word-helper-tray');
    expect(wordTray).toBeTruthy();
    expect(wordTray.hidden).toBe(false);
    expect(wordTray.querySelector('[data-st-word-helper-word="lens"]')).toBeTruthy();
    expect(wordTray.textContent.toLowerCase()).toContain('curved clear glass that focuses light');

    // Advance to Page 2 and pin bookmark
    bookDlg.querySelector('[data-st-practice="forward"]').click();
    expect(bookDlg.textContent).toContain('Page 2 of 3');
    const bmBtn = bookDlg.querySelector('.st-bookmark-btn[data-st-bookmark-page="1"]');
    expect(bmBtn).toBeTruthy();
    expect(bmBtn.getAttribute('data-st-bookmarked')).toBe('0');
    expect(bmBtn.getAttribute('aria-pressed')).toBe('false');
    bmBtn.click();
    expect(bmBtn.getAttribute('data-st-bookmarked')).toBe('1');
    expect(bmBtn.getAttribute('aria-pressed')).toBe('true');

    // Persisted in localStorage
    const saved = trailEngine.loadCottageState(dom.window);
    expect(saved.bookBookmarks['book:cora']).toBe(1);

    // Close dialog -> Cottage Home .st-next-story-card immediately refreshes to Resume page 2
    bookDlg.querySelector('[data-st-practice="close"]').click();
    const nextCard = host.querySelector('.st-next-story-card[data-st-next-story="1"]');
    expect(nextCard).toBeTruthy();
    expect(nextCard.getAttribute('data-st-next-story-kind')).toBe('book');
    expect(nextCard.getAttribute('data-st-next-story-id')).toBe('cora');
    expect(nextCard.getAttribute('data-st-next-story-page')).toBe('1');
    const resumeBtn = nextCard.querySelector('[data-st-open-next-story="1"]');
    expect(resumeBtn.textContent).toBe('Resume page 2');

    // Click Resume page 2 -> opens Cora's Storybook directly on Page 2 with bookmark active
    resumeBtn.click();
    const resumedDlg = doc.querySelector('dialog[open]');
    expect(resumedDlg).toBeTruthy();
    expect(resumedDlg.textContent).toContain('Page 2 of 3');
    const resumedBm = resumedDlg.querySelector('.st-bookmark-btn[data-st-bookmark-page="1"]');
    expect(resumedBm.getAttribute('data-st-bookmarked')).toBe('1');

    // Toggle bookmark off -> clears persistence and restores default Next Story card on close
    resumedBm.click();
    expect(resumedBm.getAttribute('data-st-bookmarked')).toBe('0');
    expect(trailEngine.loadCottageState(dom.window).bookBookmarks['book:cora']).toBeUndefined();
    resumedDlg.querySelector('[data-st-practice="close"]').click();
    const afterClearCard = host.querySelector('.st-next-story-card[data-st-next-story="1"]');
    expect(afterClearCard.getAttribute('data-st-next-story-kind')).toBe('sound');
    expect(afterClearCard.querySelector('[data-st-open-next-story="1"]').textContent).toBe('Open next story');
  });

  it('pins/resumes Sound Story bookmarks directly to page N and opens Word Help Deep Panel from Sound Story Glossary Strip', () => {
    const dom = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>', {
      url: 'http://localhost/packets-story-trail.html',
    });
    const doc = dom.window.document;
    // Seed a bookmark on Sound Story "chick" Page 2 (index 1: "The chick sees a rock on the dock." -> dock)
    dom.window.localStorage.setItem(trailEngine.STORE_KEY, JSON.stringify({
      day: 2,
      bookBookmarks: { 'sound:chick': 1 },
    }));

    const host = doc.getElementById('host');
    trailEngine.mountStoryTrail(host, {
      initialConfig: { subject: 'phonics', words: ['ship', 'chip', 'chin', 'shin'], seed: 'w10-sound-bm' },
    });

    const card = host.querySelector('.st-next-story-card[data-st-next-story="1"]');
    expect(card).toBeTruthy();
    expect(card.getAttribute('data-st-next-story-kind')).toBe('sound');
    expect(card.getAttribute('data-st-next-story-id')).toBe('chick');
    expect(card.getAttribute('data-st-next-story-page')).toBe('1');
    const resumeBtn = card.querySelector('[data-st-open-next-story="1"]');
    expect(resumeBtn.textContent).toBe('Resume page 2');

    // Launch directly to Page 2 of "chick"
    resumeBtn.click();
    const dlg = doc.querySelector('dialog[open]');
    expect(dlg).toBeTruthy();
    expect(dlg.classList.contains('st-sound-reader')).toBe(true);
    expect(dlg.textContent).toContain('Page 2 of 3');

    const bmBtn = dlg.querySelector('.st-bookmark-btn[data-st-bookmark-page="1"]');
    expect(bmBtn).toBeTruthy();
    expect(bmBtn.getAttribute('data-st-bookmarked')).toBe('1');
    expect(bmBtn.getAttribute('aria-pressed')).toBe('true');

    // Read-Along Story Glossary Word Bank Strip renders "dock" and "shell" from start line ("Fog hid the dock. I drew a shell.")
    const strip = dlg.querySelector('.st-story-glossary-strip[data-st-story-glossary-strip="1"]');
    expect(strip).toBeTruthy();
    const dockChip = strip.querySelector('.st-story-glossary-chip[data-st-glossary-word="dock"]');
    const shellChip = strip.querySelector('.st-story-glossary-chip[data-st-glossary-word="shell"]');
    expect(dockChip).toBeTruthy();
    expect(shellChip).toBeTruthy();

    // Clicking "shell" opens Word Help tray with Deep Panel (sh mouth cue) + STORY_GLOSSARY definition
    shellChip.click();
    const tray = dlg.querySelector('.st-word-helper-tray');
    expect(tray).toBeTruthy();
    expect(tray.hidden).toBe(false);
    expect(tray.querySelector('[data-st-word-helper-word="shell"]')).toBeTruthy();
    expect(tray.querySelector('.st-word-deep-panel[data-st-word-deep="1"]')).toBeTruthy();
    expect(tray.textContent.toLowerCase()).toContain('hard outer covering');

    // M15 & M98 invariants
    const src = fs.readFileSync(path.join(ROOT, 'packets_story_trail.js'), 'utf8');
    expect(src).not.toMatch(/speechSynthesis/);
    expect((src.match(/__stDefaultAudioRate\)\s*\|\|\s*1\);/g) || []).length).toBeGreaterThanOrEqual(3);
  });
});

describe('Story Trail Wave 10 — Phase 2 (195 Gemini Aoede Story Glossary Pack, Hear meaning Button & Standalone Subsetting)', () => {
  it('keeps the 195 base glossary clips below 8 MiB and loads the 39 additions with the new readings', () => {
    const audioRe = /^data:audio\/(?:mpeg|mp3);base64,[A-Za-z0-9+/=]+$/i;
    const packPath = path.join(ROOT, 'packets_story_trail_glossary.js');
    expect(fs.existsSync(packPath)).toBe(true);
    expect(fs.statSync(packPath).size).toBeLessThan(8 * 1024 * 1024);

    const glossaryPack = require(packPath);
    const kokoroBank = require(path.join(ROOT, 'packets_story_trail_kokoro_bank.js'));
    const expectedKeys = Object.keys(trailEngine.STORY_GLOSSARY_AUDIO_LINES || {});
    const extended = require(path.join(ROOT, 'packets_story_trail_passages_ext.js')).glossaryExt;
    expect(expectedKeys).toHaveLength(234);
    expect(Object.keys(glossaryPack.glossary).filter(k => k.startsWith('gl:'))).toHaveLength(195);
    expect(Object.keys(extended)).toHaveLength(39);
    expect(Object.keys(glossaryPack.glossary || {})).toHaveLength(299);
    expect(Object.keys(kokoroBank.glossary || {})).toHaveLength(299);

    expectedKeys.forEach((k) => {
      const clip = glossaryPack.glossary[k] || extended[k];
      expect(clip, 'missing glossary clip ' + k).toMatch(audioRe);
      expect(kokoroBank.glossary[k] || kokoroBank.glossaryExt[k], k).toBe(clip);
    });

    const recs = trailEngine.lessonRecordings({ subject: 'phonics', words: 'ship, chip', seed: 'w10-rec-gl' });
    expect(recs.sections).toContain('glossary');
  });

  it('plays pre-recorded Aoede glossary clips on Word Help Hear meaning button and subsets ONLY active glossary clips in standalone HTML with synced Wave 10 CSS', () => {
    const kokoroBank = require(path.join(ROOT, 'packets_story_trail_kokoro_bank.js'));
    const dom = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>', {
      url: 'http://localhost/packets-story-trail.html',
    });
    const { window } = dom;
    const doc = window.document;
    const played = [];
    window.Audio = class FakeAudio {
      constructor(src) {
        this.src = src;
        this.playbackRate = 1;
        this.currentTime = 0;
      }
      play() {
        played.push(this.src);
        return Promise.resolve();
      }
      pause() {}
    };
    window.AlloPacketStoryTrailVoices = kokoroBank;

    const host = doc.getElementById('host');
    const ctrl = trailEngine.mountStoryTrail(host, {
      initialConfig: {
        subject: 'phonics',
        story: 'cora',
        words: ['ship', 'chip', 'chin', 'shin'],
        seed: 'w10-gl-live',
      },
    });

    // Open Cora's Storybook -> click "lens" in Read-Along Story Glossary Strip -> click Hear meaning
    host.querySelector('[data-st-action="bookshelf"]').click();
    let dlg = doc.querySelector('dialog[open]');
    const coraOpen = dlg.querySelector('[data-st-book="cora"]');
    expect(coraOpen).toBeTruthy();
    coraOpen.click();
    dlg = doc.querySelector('dialog[open]');
    const lensChip = dlg.querySelector('.st-story-glossary-chip[data-st-glossary-word="lens"]');
    expect(lensChip).toBeTruthy();
    lensChip.click();

    const hearMeaningBtn = dlg.querySelector('.st-glossary-hear-btn[data-st-read-glossary="1"]');
    expect(hearMeaningBtn).toBeTruthy();
    expect(hearMeaningBtn.getAttribute('data-st-glossary-key')).toBe('gl:lens');
    played.length = 0;
    hearMeaningBtn.click();
    expect(played[played.length - 1]).toBe(kokoroBank.glossary['gl:lens']);
    dlg.querySelector('[data-st-practice="close"]').click();

    // Standalone offline HTML subsets ONLY active glossary words (not all 195), has zero speechSynthesis, and syncs Wave 10 CSS
    const standalone = trailEngine.buildStandaloneStoryTrailHtml({
      subject: 'phonics',
      story: 'cora',
      words: 'ship, chip, chin, shin',
      seed: 'w10-sa-gl',
    });
    expect(/speechSynthesis|SpeechSynthesisUtterance/.test(standalone)).toBe(false);
    expect(standalone).toContain('.st-tf-cell');
    expect(standalone).toContain('.st-clock-tick');
    expect(standalone).toContain('.st-bookmark-btn');
    expect(standalone).toContain('.st-story-glossary-strip');
    expect(standalone).toContain('.st-glossary-hear-btn');

    const m = standalone.match(/window\.AlloPacketStoryTrailVoices=(\{.*?\});/);
    expect(m).toBeTruthy();
    const emb = JSON.parse(m[1]);
    expect(emb.glossary).toBeTruthy();
    expect(emb.glossary['gl:lens']).toBe(kokoroBank.glossary['gl:lens']);
    const embCount = Object.keys(emb.glossary).length;
    expect(embCount).toBeGreaterThanOrEqual(5);
    expect(embCount).toBeLessThan(120);

    ctrl.destroy();
  });
});
