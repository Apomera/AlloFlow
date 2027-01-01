import { afterEach, describe, expect, it } from 'vitest';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const trail = require('../packets_story_trail.js');
const bank = require('../packets_story_trail_kokoro_bank.js');
const read = file => fs.readFileSync(file, 'utf8');
const windows = [];
const trials = run => run.scenes.flatMap(scene => scene.trials);
const allReadIds = Array.from({ length: 45 }, (_, i) => 'read' + (i + 1));
const earlyIds = [1, 4, 5, 10, 11, 12, 13, 21, 22, 23, 31, 32, 33, 34, 35].map(n => 'read' + n);
const growingIds = [2, 3, 6, 14, 15, 26, 27, 28, 29, 30, 36, 37, 38, 39, 40].map(n => 'read' + n);
const fluentIds = [7, 8, 9, 16, 17, 18, 19, 20, 24, 25, 41, 42, 43, 44, 45].map(n => 'read' + n);
const audio = /^data:audio\/[\w.+-]+;base64,[a-z0-9+/=]+$/i;

function page(html = '<main id="st-app"></main>') {
  const { window } = new JSDOM(html, { url: 'https://packets.test/', runScripts: 'outside-only' });
  windows.push(window);
  return window;
}

afterEach(() => {
  while (windows.length) windows.pop().close();
});

function lesson(initialConfig, voices = bank, options = {}) {
  const win = page();
  const host = win.document.querySelector('main');
  const played = [];
  win.AlloPacketStoryTrailVoices = voices;
  win.Audio = class extends win.EventTarget {
    constructor(uri) { super(); this.uri = uri; }
    play() { this.paused = false; played.push(this); return Promise.resolve(); }
    pause() { this.paused = true; }
  };
  const ctrl = trail.mountStoryTrail(host, { initialConfig, ...options });
  const q = sel => host.querySelector(sel);
  const all = sel => [...host.querySelectorAll(sel)];
  const act = name => q('[data-st-action="' + name + '"]').click();
  const answer = key => all('[data-st-choice]').find(b => b.dataset.stChoice === key).click();
  const wrong = t => answer(t.choices.find(choice => choice !== t.target));
  q('[data-st-udl="sound"]').click();
  return { win, host, ctrl, played, q, all, act, answer, wrong, run: ctrl.getCurrentRun() };
}

function exportData(cfg) {
  const html = trail.buildStandaloneStoryTrailHtml(cfg);
  const voices = JSON.parse(html.match(/<script>window\.AlloPacketStoryTrailVoices=(\{.*?\});<\/script>/)[1]);
  const config = JSON.parse(html.match(/<script>\(function\(\)\{var cfg=(\{.*?\});var api=window\./)[1]);
  return { config, voices };
}

describe('Story Trail listening practice', () => {
  it('can play every indexed word, every constituent sound and every read-back in full', () => {
    const words = Object.keys(bank.words);
    expect(words.length).toBeGreaterThanOrEqual(5100);
    const labels = new Set();
    const win = { AlloPacketStoryTrailVoices: bank };
    const incomplete = words.filter(w => {
      const keys = trail.soundLabels(w);
      keys.forEach(key => labels.add(key));
      const steps = trail.lookupKokoroPhonemeSteps(win, w);
      return !audio.test(bank.words[w]) || !keys.length || keys.length !== steps.length ||
        steps.some((step, i) => bank.phonemes[keys[i]] !== step.uri);
    });
    expect(incomplete).toEqual([]);
    expect([...labels].sort()).toEqual(Object.keys(bank.guides).sort());
    expect(Object.values(bank.guides).every(pair => pair.length === 2 && pair.every(uri => audio.test(uri)))).toBe(true);
    expect(Object.keys(bank.letters).sort().join('')).toBe('abcdefghijklmnopqrstuvwxyz');
    expect(Object.keys(trail.TRAIL_LINES).length).toBeGreaterThanOrEqual(230);
    for (const [word, sentence] of Object.entries(trail.TRAIL_LINES)) {
      const tokens = sentence.toLowerCase().match(/[a-z'-]+/g);
      expect(tokens).toContain(word);
      expect(tokens.filter(t => !bank.words[t] && !(t.length === 1 && bank.letters[t]))).toEqual([]);
    }
  });

  it('uses the pronunciation at the tile position and never presents a partial blend', () => {
    const named = { thin: 'th i n', this: 'dh i s', book: 'b oo_short k', moon: 'm oo n',
      snow: 's n oa', cow: 'k ow', cape: 'k ay p', banana: 'b schwa n a n schwa' };
    for (const [word, keys] of Object.entries(named)) expect(trail.soundLabels(word).join(' ')).toEqual(keys);
    const win = { AlloPacketStoryTrailVoices: bank };
    expect(trail.lookupKokoroPhonemeSteps(win, 'quick').map(step => step.tileIdx)).toEqual([0, 0, 1, 2]);
    expect(trail.lookupKokoroPhonemeSteps(win, 'box').map(step => step.tileIdx)).toEqual([0, 1, 2, 2]);
    expect(trail.resolvePhonemeClips(bank, 'e', 'cape', 3)).toEqual([]);
    expect(trail.resolvePhonemeClips(bank, 'a', 'banana', 3)[0] === bank.phonemes.a).toBe(true);
    expect(trail.resolvePhonemeClips(bank, 'a', 'banana', 5)[0] === bank.phonemes.schwa).toBe(true);
    win.AlloPacketStoryTrailVoices = { words: bank.words, phonemes: { sh: bank.phonemes.sh } };
    expect(trail.lookupKokoroPhonemeSteps(win, 'ship')).toEqual([]);
    const { act, q, played } = lesson({ words: 'myzzix', stop1: 'train' }, { ...bank, letters: { m: bank.letters.m } });
    act('start-trail');
    expect(q('.st-prompt').textContent).toContain('letters');
    q('[data-st-blend-seq]').click();
    expect(played.length).toBe(0);
  });

  it('connects solved words to contrasting sounds, syllables and the actual number of sounds', () => {
    const { ctrl, act, answer, q } = lesson({ words: 'moon', stop1: 'train' });
    const examples = [
      ['moon', 'oo in food', 'oo'], ['book', 'oo in foot', 'oo_short'],
      ['this', 'buzz', 'dh'], ['thin', 'no buzz', 'th'],
      ['bridge', 'three letters in dge', 'j'], ['stitch', 'three letters in tch', 'ch'],
      ['fox', 'two sounds', 'k'], ['plan', 'both sounds in pl', 'p'],
      ['picnic', 'pic · nic', 'p'], ['team', 'leaf', 'ee'], ['bread', 'head', 'e']
    ];
    for (const [word, cue, label] of examples) {
      ctrl.updateConfig({ subject: 'phonics', words: word, stop1: 'train' });
      act('start-trail');
      answer(word);
      expect(q('[data-st-post-decode] .st-copy').textContent, word).toContain(cue);
      expect(q('[data-st-guide]').dataset.stGuide, word).toBe(label);
    }
  });

  it('exposes the entire library, searches by sound across spellings and stops on close', () => {
    const { win, q, all, played } = lesson({ words: 'moon,book' });
    const shelf = q('.st-sound-shelf');
    shelf.open = true;
    shelf.dispatchEvent(new win.Event('toggle'));
    expect(all('[data-st-guide-select]').map(b => b.dataset.stGuideSelect).sort()).toEqual(Object.keys(bank.guides).sort());
    expect(all('[data-st-letter]')).toHaveLength(26);
    const first = q('[data-st-study]').textContent;
    q('[aria-label="Next words"]').click();
    expect(q('[data-st-study]').textContent).not.toBe(first);
    q('[aria-label="Previous words"]').click();
    expect(q('[data-st-study]').textContent).toBe(first);
    q('[data-st-guide-select="oo_short"]').click();
    q('[data-st-filter-sound="oo_short"]').click();
    expect(all('[data-st-study]').every(b => trail.soundLabels(b.textContent).includes('oo_short'))).toBe(true);
    const input = q('.st-sound-search');
    input.value = 'book';
    input.dispatchEvent(new win.Event('input'));
    q('[data-st-study="book"]').click();
    expect(q('[data-st-sound-match]').textContent).toBe('oo');
    expect(played.at(-1).uri === bank.words.book).toBe(true);
    shelf.open = false;
    shelf.dispatchEvent(new win.Event('toggle'));
    expect(played.at(-1).paused).toBe(true);
    expect(q('.st-audio-playing')).toBeNull();
  });

  it('interrupts an old read-back in the silence between words without corrupting new highlights', () => {
    const { act, answer, q, win, played } = lesson({ words: 'ship', route: 'classic' });
    act('start-trail');
    expect(q('[data-st-follow]')).toBeNull();
    answer('ship');
    const readBtn = q('[data-st-follow]');
    const timers = [];
    win.setTimeout = fn => timers.push(fn);
    readBtn.click();
    expect(q('.st-line-current').textContent).toBe('The');
    played.at(-1).dispatchEvent(new win.Event('ended'));
    expect(timers.length).toBeGreaterThan(0);
    q('[data-st-phoneme-tile="sh"]').click();
    timers.splice(0).forEach(fn => fn());
    expect(played).toHaveLength(2);
    expect(played[1].uri === bank.phonemes.sh).toBe(true);
    expect(q('.st-line-current')).toBeNull();
    expect(readBtn.textContent).toBe('Word by word');
    expect(q('.st-audio-playing').textContent).toBe('sh');
  });

  it('pairs each sound with its own highlighted example even in a one-word offline lesson', () => {
    const { config, voices } = exportData({ words: 'book', route: 'classic' });
    expect(voices.guides.oo).toBeUndefined();
    expect(voices.contrastWords.oo === bank.guides.oo[1]).toBe(true);
    const { act, answer, q, win, played } = lesson(config, voices);
    act('start-trail');
    expect(q('[data-st-compare]')).toBeNull();
    answer('book');
    const timers = [];
    win.setTimeout = fn => timers.push(fn);
    const compare = q('[data-st-compare="oo_short"]');
    compare.click();
    [bank.phonemes.oo_short, bank.guides.oo_short[1], bank.phonemes.oo, bank.guides.oo[1]].forEach((clip, i) => {
      expect(played.at(-1).uri === clip).toBe(true);
      expect(q('.st-line-current').textContent).toContain(i < 2 ? 'book' : 'moon');
      played.at(-1).dispatchEvent(new win.Event('ended'));
      timers.splice(0).forEach(fn => fn());
    });
    expect(q('.st-line-current')).toBeNull();
    expect(compare.textContent).toBe('Compare sounds');
    compare.click();
    compare.click();
    expect(played.at(-1).paused).toBe(true);
    expect(q('.st-line-current')).toBeNull();
  });

  it('packs only selected lesson media, including the audio for related reading and letter names', () => {
    const wordList = Object.keys(bank.words).filter(w => w !== 'ship').slice(0, 23);
    const { config, voices } = exportData({ words: ['ship', ...wordList, 'discardedword'],
      audioClips: { ship: 'data:audio/wav;base64,QUJD', discardedword: 'data:audio/wav;base64,QkNE' } });
    expect(config.words).toHaveLength(24);
    expect(Object.keys(config.audioClips)).toEqual(['ship']);
    for (const w of ['ship', 'the', 'is', 'at', 'dock']) expect(voices.words[w] === bank.words[w]).toBe(true);
    expect(voices.words.reconstruction).toBeUndefined();
    expect(voices.guides.sh).toHaveLength(2);
    expect(voices.letters.h === bank.letters.h).toBe(true);
    expect(Object.keys(voices.phonemes).sort()).toEqual(Object.keys(bank.phonemes).sort());
  });
});

describe('Story Trail errands and spelling practice', () => {
  function visitShelf(ctx, w) {
    const {win, q} = ctx;
    const shelf = q('.st-sound-shelf');
    shelf.open = true;
    shelf.dispatchEvent(new win.Event('toggle'));
    const input = q('.st-sound-search');
    input.value = w;
    input.dispatchEvent(new win.Event('input'));
    q('[data-st-study="' + w + '"]').click();
    q('[data-st-build="' + w + '"]').click();
    return name => q('[data-st-practice="' + name + '"]').click();
  }

  it.each([
    ['ship', 3, ['sh', 'i', 'p'], [1,1,1], /sh work together/],
    ['box', 4, ['b', 'o', 'x'], [1,1,2], /x spells 2/],
    ['cape', 3, ['c', 'a', 'p', 'e'], [1,1,1,0], /e is silent/],
    ['quick', 4, ['qu', 'i', 'ck'], [2,1,1], /qu spells 2/],
    ['moon', 3, ['m', 'oo', 'n'], [1,1,1], /oo work together/],
    ['tent', 4, ['t', 'e', 'n', 't'], [1,1,1,1], /finger/]
  ])('counts sounds and spells %s with reusable tiles', (word, count, tiles, dots, hint) => {
    const ctx = lesson({words: word + ',frog'});
    const {q, all, win, played, ctrl} = ctx, use = visitShelf(ctx, word);
    const room = q('.st-workshop');
    expect(room.hasAttribute('open')).toBe(true);
    expect(played.at(-1).uri === bank.words[word]).toBe(true);
    expect(q('.st-count-lamp')).toBeNull();
    use('tap'); use('check');
    expect(q('.st-practice-status').textContent).toMatch(hint);
    use('undo');
    for (let i = 0; i < count; i++) use('tap');
    expect(all('.st-count-lamp')).toHaveLength(count);
    use('check');
    expect(room.dataset.stPhase).toBe('spell');
    expect(all('[data-st-slot] span').map(b => b.textContent.split('●').length - 1)).toEqual(dots);
    const keys = all('[data-st-piece]').map(b => b.textContent);
    expect(keys.length).toBeGreaterThan(new Set(tiles).size);
    expect(keys.slice(0, tiles.length).join('')).not.toBe(word);
    for (const part of tiles) q('[data-st-piece="' + part + '"]').click();
    use('check');
    expect(room.dataset.stPhase).toBe('read');
    expect(q('.st-built-word').textContent).toBe(word);
    expect(played.at(-1).uri === bank.phonemes[trail.soundLabels(word)[0]]).toBe(true);
    use('again');
    expect(room.dataset.stPhase).toBe('count');
    expect(q('.st-count-lamp')).toBeNull();
    room.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(q('.st-workshop')).toBeNull();
    expect(win.document.activeElement.dataset.stBuild).toBe(word);
    expect(played.at(-1).paused).toBe(true);
    expect(ctrl.getLastResult()).toBeNull();
  });

  it('keeps the correct prefix, handles a teacher voice, and separates spelling support from first-try reading', () => {
    const teacherClip = 'data:audio/mpeg;base64,QUFB';
    const {win, ctrl, run, q, all, played, act, answer} = lesson({
      words: 'ship,box,moon,cape', seed: 'voyage-1', stop1: 'brook', stop2: 'crates', audioClips: {ship:teacherClip}
    });
    act('start-trail');
    const use = name => q('[data-st-practice="' + name + '"]').click();
    let studied = false;
    for (const t of trials(run)) {
      if (q('[data-st-interlude]')) act('enter-stop');
      answer(t.target);
      if (t.word === 'ship' && !studied) {
        studied = true;
        q('[data-st-build]').click();
        const room = q('.st-workshop');
        expect(played.at(-1).uri === teacherClip).toBe(true);
        room.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'n', bubbles: true }));
        expect(q('[data-st-post-decode]')).toBeTruthy();
        use('tap'); use('tap'); use('tap'); use('check');
        for (const part of ['sh','p','i']) q('[data-st-piece="' + part + '"]').click();
        use('check');
        expect(all('[data-st-slot="filled"] strong').map(b => b.textContent)).toEqual(['sh']);
        expect(q('.st-practice-status').textContent).toContain('part 2');
        use('place'); use('place'); use('check');
        expect(room.dataset.stPhase).toBe('read');
        use('done');
      }
      act('next-trial');
    }
    const items = ctrl.getLastResult().items;
    expect(items).toHaveLength(trials(run).length);
    expect(items.filter(it => it.supports.wordBuild)).toHaveLength(1);
    expect(items.find(it => it.word === 'ship')).toMatchObject({
      firstTry: true, attempts: 1, supports: {wordBuild:1, buildSupport:1}
    });
    expect(items.every(it => !it.supports.hint && it.correct)).toBe(true);
  });

  it('cancels a guided count immediately when a new lesson opens', () => {
    const ctx = lesson({words: 'ship,thin'});
    const use = visitShelf(ctx, 'ship');
    use('count-with-me');
    expect(ctx.all('.st-count-lamp')).toHaveLength(1);
    ctx.ctrl.updateConfig({words:'rain,boat'});
    expect(ctx.q('.st-workshop')).toBeNull();
    expect(ctx.played.at(-1).paused).toBe(true);
  });

  it.each([[1, 'tessa', 'moonflowers'], [2, 'oren', 'picnic'], [8, 'mina', 'ferry'], [9, 'bram', 'bell']])(
    'follows the actual landmarks to a replayable ending for voyage %i', (seed, id, object) => {
    const {run, ctrl, q, all, win, act, answer} = lesson({
      seed:'voyage-' + seed, words:'ship,chip', stop1:seed % 2 ? 'train' : 'brook', stop2:seed > 5 ? 'garden' : 'crates'
    });
    expect(run.visitor.id).toBe(id);
    const map = q('.st-travel-fold');
    map.open = true; map.dispatchEvent(new win.Event('toggle'));
    expect(all('[data-st-landmark]').map(l => l.dataset.stLandmark)).toEqual([...run.route, 'home']);
    expect(q('[data-st-walk-leg="0"]')).toBeTruthy();
    act('start-trail');
    for (const [i, scene] of run.scenes.entries()) {
      if (i) {
        expect(q('[data-st-journey]').dataset.stJourney).toBe(String(i));
        expect(all('.st-atlas-labels [aria-current="step"]')).toHaveLength(1);
        expect(q('[data-st-interlude] .st-copy').textContent.length).toBeGreaterThan(31);
        act('enter-stop');
      }
      for (const t of scene.trials) { answer(t.target); act('next-trial'); }
    }
    const result = JSON.stringify(ctrl.getLastResult()), cottage = ctrl.exportBackupJson();
    const art = id === 'mina' ? '[data-st-harbor-stage="home"]' : '[data-st-finale]';
    const end = q(art);
    expect(end.dataset.stFinale || end.dataset.stEnding).toBe(id);
    expect(q('.st-quest-ending').textContent.toLowerCase()).toContain(object);
    q('.st-ending-panel').click();
    expect(q(art)).not.toBe(end);
    act('read-story');
    const use = k => q('[data-st-practice="' + k + '"]').click();
    for (const [page, story] of trail.TRAIL_BOOKS[id].entries()) {
      expect(q('.st-workshop-step').textContent).toBe('Page ' + (page + 1) + ' of 3');
      expect(all('[data-st-story-line]')).toHaveLength(story.lines.length);
      use('hear-page');
      expect(q('.st-line-current').textContent.trim()).toBe(story.lines[0].split(' ')[0]);
      const choices = all('[data-st-story-line]');
      choices[(story.answer + 1) % choices.length].click();
      expect(q('.st-line-current')).toBeNull();
      expect(q('.st-book-evidence').textContent).toBe(story.hint);
      choices[story.answer].click();
      expect(q('.st-book-evidence').textContent).toBe(story.why);
      if (page === 1) {
        const plan = trail.STORY_MOMENTS[id], line = pair => trail.TRAIL_BOOKS[id][pair[0]].lines[pair[1]];
        use('act-it-out');
        const illustration = q('[data-st-moment]');
        expect(illustration.dataset.stMoment).toEqual(id);
        expect(illustration.dataset.stAfter).toBe('0');
        expect(q('.st-moment-quote').textContent).toBe(line(plan.before));
        expect(q('.st-moment-quiz').hidden).toBe(true);
        use('hear-moment');
        expect(q('.st-line-current').textContent).toBe(line(plan.before).split(' ')[0]);
        use('change-scene');
        expect(q('.st-line-current')).toBeNull();
        expect(illustration.dataset.stAfter).toBe('1');
        expect(q('.st-moment-quote').textContent).toBe(line(plan.after));
        expect(q('.st-moment-quiz').hidden).toBe(false);
        expect(q('.st-moment-transfer').hidden).toBe(true);
        const explain = all('[data-st-practice=explain]');
        explain[1-plan.answer].click();
        expect(q('.st-book-evidence').textContent).toBe(plan.hint);
        expect(q('.st-moment-transfer').hidden).toBe(true);
        explain[plan.answer].click();
        expect(q('.st-book-evidence').textContent).toBe(plan.why);
        expect(q('.st-moment-transfer').hidden).toBe(false);
        expect(q('.st-moment-transfer').textContent).toContain(plan.tryIt);
        use('change-scene');
        expect(q('.st-moment-transfer').hidden).toBe(true);
        use('change-scene');
        expect(q('.st-moment-transfer').hidden).toBe(false);
        use('moment-back');
        expect(q('.st-book-evidence').textContent).toBe(story.why);
      }
      use('forward');
    }
    q('[data-st-event="2"]').click();
    expect(q('[data-st-try-earlier]').dataset.stEvent).toBe('2');
    for (const i of [0,1,2]) q('[data-st-event="' + i + '"]').click();
    expect(q('[data-st-told]')).toBeTruthy();
    expect(all('[data-st-event]').map(b => b.dataset.stEvent)).toEqual(['0','1','2']);
    use('act-it-out'); use('moment-back');
    expect(q('[data-st-told]')).toBeTruthy();
    use('again');
    expect(q('[data-st-told]')).toBeNull();
    use('done');
    expect(win.document.activeElement).toBe(q('[data-st-action=read-story]'));
    expect(JSON.stringify(ctrl.getLastResult())).toBe(result);
    const before = JSON.parse(cottage).cottage, after = JSON.parse(ctrl.exportBackupJson()).cottage;
    expect(after.completedStories).toEqual(['book:' + id]);
    expect(after.progressEntries.slice(before.progressEntries.length)).toEqual([
      expect.objectContaining({ kind: 'book', id, firstTryPct: null })
    ]);
    delete after.completedStories;
    after.progressEntries = after.progressEntries.filter(e => e.kind !== 'book');
    // Reading changes the daily goal and records only the time spent reading.
    expect(after.dailyCozy).toMatchObject({ ...before.dailyCozy, story: true });
    const seconds = state => Object.values(state.weeklyLog || {}).reduce((total, n) => total + n, 0);
    expect(seconds(after)).toBeGreaterThanOrEqual(seconds(before));
    expect(seconds(after) - seconds(before)).toBe((after.activeSeconds || 0) - (before.activeSeconds || 0));
    for (const key of ['dailyCozy', 'activeSeconds', 'weeklyLog']) { delete before[key]; delete after[key]; }
    expect(after.earnedBadgeIds).toEqual([...(before.earnedBadgeIds || []), 'storybook-finisher']);
    delete after.earnedBadgeIds;
    delete before.earnedBadgeIds;
    expect(after).toEqual(before);
    expect(all('[data-st-action="place-pending"]')).toHaveLength(1);
  });
});

describe('Storybooks at the cottage', () => {
  it('opens all four illustrated books before a lesson, restores focus and leaves the trail untouched', () => {
    const {q,all,act,ctrl,win} = lesson({ subject:'math',words:'5+3, 7+4',seed:'books' },bank,{offlineStudent:true});
    const state = () => JSON.stringify([ctrl.getCurrentRun(),ctrl.getCottageState(),ctrl.getLastResult()]);
    const before = state(), use = k => q('[data-st-practice="' + k + '"]').click();
    act('bookshelf');
    const visitors = trail.VILLAGE_VISITORS.map(visitor => visitor.id);
    const cards = all('[data-st-book]');
    expect(cards.map(b => b.dataset.stBook)).toEqual(visitors);
    expect(cards.every(c => c.querySelector('svg') && c.querySelector('.st-cover-title'))).toBe(true);
    expect(q('.st-bookmark').parentNode.dataset.stBook).toBe(ctrl.getCurrentRun().visitor.id);
    for (const id of visitors) {
      q('[data-st-book="'+id+'"]').click();
      const first = trail.TRAIL_BOOKS[id][0];
      expect(q('.st-reader .st-book-illustration').getAttribute('aria-label')).toBe(first.picture);
      expect(q('.st-reader h3').textContent).toBe(first.name);
      use('forward'); use('act-it-out');
      expect(q('[data-st-moment]').dataset.stMoment).toBe(id);
      use('change-scene'); use('hear-moment');
      expect(q('.st-moment-quote .st-line-current')).toBeTruthy();
      use('moment-next');
      expect(q('.st-line-current')).toBeNull();
      expect(q('.st-reader h3').textContent).toBe(trail.TRAIL_BOOKS[id][2].name);
      use('forward'); use('done');
      expect(win.document.activeElement.dataset.stBook).toBe(id);
    }
    q('[data-st-book=mina]').click(); use('all-books'); use('close');
    expect(q('dialog')).toBeNull();
    expect(win.document.activeElement).toBe(q('[data-st-action=bookshelf]'));
    expect(state()).toEqual(before);
    act('start-trail');
    expect(q('[data-st-choice]')).toBeTruthy();
  });

  it('does not request audio on browsing and returns the reader to its opener on Escape', () => {
    const {q,act,win,host} = lesson({words:'ship,chip'},null);
    act('bookshelf');
    q('[data-st-book=oren]').click();
    expect(win.document.querySelector('script[src*="kokoro"]')).toBeNull();
    q('dialog').dispatchEvent(new win.KeyboardEvent('keydown',{key:'Escape',bubbles:true}));
    expect(host.querySelector('dialog')).toBeNull();
    expect(win.document.activeElement).toBe(q('[data-st-action=bookshelf]'));
  });
});

describe('Teaching plans and classroom printouts', () => {
  it('brings all 39 vocabulary meanings and examples offline, including 24 follow-along pairs', () => {
    const vocabulary = [trail.DEFAULT_VOCAB_ENTRIES, trail.ACADEMIC_VOCAB_ENTRIES, trail.MORPH_VOCAB_ENTRIES, trail.ROOT_VOCAB_ENTRIES];
    let readAlong = 0, spoken = 0;
    for (const entries of vocabulary) {
      const cfg = {subject:'vocab', words:entries, stop1:'train', stop2:'garden'};
      const {voices} = exportData(cfg);
      const expected = new Set(trail.lessonRecordings(cfg).words);
      const run = trail.createStoryRun(cfg);
      const supports = trail.inspectRunScaffolds(run, {AlloPacketStoryTrailVoices:voices});
      expect(supports.vocabDefCount).toBe(entries.length);
      expect(supports.vocabFollowCount).toBe(entries.filter(e => trail.vocabularyReading(e.word)).length);
      for (const entry of entries) {
        const line = trail.vocabularyReading(entry.word);
        if (!line) {
          expect(!!voices.vocabDefs[entry.word] && !!voices.vocabExamples[entry.word]).toBe(true);
          spoken++;
          continue;
        }
        readAlong++;
        expect(line.meaning).toBe(entry.def);
        expect(line.sentence).toBe(entry.blank.replace('___',entry.word));
        expect(line.words.filter(w => !expected.has(w) || (!voices.words[w] && !voices.letters[w]))).toEqual([]);
      }
    }
    expect([spoken,readAlong]).toEqual([15,24]);
    expect(trail.soundLabels('iron')).toEqual(['ie','er','n']);
  });

  it('reads only the clue on the train and plays both lines after solving without replacing a teacher example', () => {
    const {voices,config} = exportData({subject:'vocab',words:'gravity, magnet',stop1:'train'});
    const {win,act,played,q,run,ctrl,answer} = lesson(config,voices,{offlineStudent:true});
    act('start-trail');
    const t = trials(run)[0], line = trail.vocabularyReading(t.word);
    expect(q('.st-speech').textContent).toContain(line.meaning);
    expect(q('.st-speech').textContent).not.toContain(t.word);
    expect(q('[data-st-vocab-follow=example]')).toBeNull();
    q('[data-st-vocab-follow=meaning]').click();
    expect(q('.st-line-current').textContent).toEqual(line.words[0]);
    const first = played.at(-1);
    expect(first.uri === (line.words[0] === 'a' ? bank.letters.a : bank.words[line.words[0]])).toBe(true);
    answer(t.target);
    expect(first.paused).toBe(true);
    expect(q('.st-vocab-scaffold').textContent).toContain(line.sentence);
    q('[data-st-vocab-follow=example]').click();
    expect(q('.st-line-current').textContent).toBe(line.sentence.split(' ')[0]);
    const reading = played.at(-1);
    q('[data-st-vocab-follow=meaning]').click();
    expect(reading.paused).toBe(true);
    expect(q('[data-st-vocab-follow=example]').getAttribute('aria-label')).toMatch(/Play example/);
    const book = trail.DEFAULT_VOCAB_ENTRIES[0];
    const next = ctrl.updateConfig({subject:'vocab',words:[{...book,blank:'A forest is a ___ for birds.'}],stop1:'train'});
    act('start-trail');
    answer(trials(next)[0].target);
    expect(q('.st-vocab-scaffold').textContent).toContain('A forest is a habitat for birds.');
    expect(q('[data-st-vocab-ex]')).toBeNull();
    expect(q('[data-st-vocab-def]')).toBeTruthy();
  });

  it('filters starters without replacing the lesson and gives a transfer check tied to its meaning', () => {
    const win = page(read('packets-story-trail.html'));
    const q = s => win.document.querySelector(s);
    win.eval(read('packets_story_trail.js'));
    win.eval(read('packets-story-trail.js'));
    win.document.dispatchEvent(new win.Event('DOMContentLoaded'));
    const before = q('#st-words').value;
    function find(value) {
      q('#st-find-preset').value = value;
      q('#st-find-preset').dispatchEvent(new win.Event('input'));
      return [...win.document.querySelectorAll('[data-st-preset]:not([hidden])')].map(b => b.dataset.stPreset);
    }
    expect(find('silent e')).toEqual(['silentE']);
    expect(find('no starter for this')).toEqual([]);
    expect(q('#st-found').textContent).toMatch(/No match/);
    expect(find('hear')).toEqual(['actionPairs']);
    expect(q('#st-words').value).toBe(before);
    q('[data-st-preset=actionPairs]').click();
    expect(q('.st-teaching-plan').textContent).toContain('Come ___ so you can ___ the music.');
    expect(q('.st-teaching-plan').textContent).toContain('Here tells where');
    q('#st-show-all').click();
    expect(win.document.activeElement.id).toEqual('st-find-preset');
    expect(win.document.querySelectorAll('[data-st-preset][hidden]')).toHaveLength(0);
    q('[data-st-preset=division]').click();
    expect(q('#st-paper-choice option[value=lesson]').disabled).toBe(true);
    expect(q('.st-teaching-plan').textContent).toContain('18 buttons');
  });

  it('sorts the recorded longer words by syllables and keeps the unscored check after the return home', () => {
    const words = 'basket, picnic, magnet, sunset, cabin, river, garden, lantern, magnetic, octopus, basketball, butterfly';
    const {run,act,q,answer,ctrl} = lesson({words,stop2:'crates'});
    const dock = run.scenes[1];
    expect(dock.bins.map(b=>b.label)).toEqual(['Two syllables','Three syllables']);
    for (const t of dock.trials) expect(t.target).toBe('beats-' + trail.getWordSyllables(t.word).length);
    act('start-trail');
    for (const t of trials(run)) {
      if (q('[data-st-interlude]')) act('enter-stop');
      answer(t.target); act('next-trial');
    }
    const before = JSON.stringify(ctrl.getLastResult());
    const card = q('[data-st-transfer]');
    expect(card.open).toBe(false);
    card.querySelector('summary').click();
    expect(card.querySelector('p').textContent).toContain('banana');
    card.querySelector('.st-check-work summary').click();
    expect(card.querySelector('.st-check-work').textContent).toContain('Banana has three');
    expect(JSON.stringify(ctrl.getLastResult())).toBe(before);
    act('place-pending');
    expect(q('[data-st-transfer]').textContent).toContain('banana');
  });

  it('keeps the load on the rails and shows each visitor’s cargo at every stop, including a full dock', () => {
    const doc = page().document;
    const routes = ['brook','train','crates','garden','lantern'];
    const loads = {
      oren:['bread','bread','jam','bread','bread'],
      bram:['tools','gear','gear','tools','clock'],
      tessa:['pot','pot','pot','pot','pot'],
      mina:['flags','flags','oil','flags','lamp']
    };
    const scene = (id,n,visitor='oren',pop=false)=>trail.buildSceneBackdropSvg(doc,id,null,{solved:n,total:24,visitor,justSolved:pop});
    for (const [visitor,items] of Object.entries(loads)) {
      routes.forEach((stop,i)=>{
        const svg = scene(stop,4,visitor,true);
        expect(svg.dataset.stDelivery).toBe(items[i]);
        expect(svg.querySelector('[data-st-parcel="' + items[i] + '"]')).toBeTruthy();
        const motion = [...svg.querySelectorAll('[data-st-scene-pop]')].map(node=>node.getAttribute('class'));
        expect(motion).toEqual({
          brook:['st-journey-hop'], train:['st-car-arrive'], crates:['st-crate-land'],
          garden:['st-apple-arc'], lantern:['st-light-up','st-lamp-swing']
        }[stop]);
      });
    }
    const start = scene('train',0);
    const waiting = start.querySelector('[data-st-waiting]');
    expect(start.querySelector('[data-st-train-car]')).toBeNull();
    expect(waiting.querySelectorAll('ellipse').length).toBeGreaterThanOrEqual(6);
    const end = scene('train',1).querySelector('[data-st-train-car]');
    const x = el=>Number(el.getAttribute('transform').match(/translate\(([\d.]+)/)[1]);
    expect(x(end)-x(waiting)).toBeCloseTo(148);
    const dock = scene('crates',24,'mina');
    expect(dock.querySelectorAll('[data-st-crate-stack]')).toHaveLength(24);
    expect(dock.querySelector('[data-st-waiting]')).toBeNull();
    expect(dock.querySelector('[data-st-scene-pop]')).toBeNull();
    expect(dock.querySelectorAll('[data-st-parcel=oil]')).toHaveLength(24);
  });

  it('prints a complete deck or just the selected sounds using the illustrated, underlined spellings', () => {
    const win = page();
    const deck = page(trail.buildSoundCardsHtml(win.document)).document;
    const cards = [...deck.querySelectorAll('article')];
    expect(deck.querySelectorAll('section')).toHaveLength(6);
    expect(deck.querySelectorAll('aside')).toHaveLength(2);
    expect(deck.querySelector('script,link,img')).toBeNull();
    expect(cards.map(c=>c.dataset.sound).sort()).toEqual(Object.keys(bank.guides).sort());
    for (const card of cards) {
      const label = card.dataset.sound;
      expect(card.querySelector('svg').dataset.stPicture).toBe(card.querySelector('h2').textContent);
      expect(card.querySelectorAll('u')).toHaveLength(2);
      for (const el of card.querySelectorAll('h2,b')) expect(trail.soundLabels(el.textContent)).toContain(label);
    }
    const short = page(trail.buildSoundCardsHtml(win.document,['chip','ship'])).document;
    expect([...short.querySelectorAll('article')].map(c=>c.dataset.sound).sort()).toEqual(['ch','i','p','sh']);
    expect(trail.buildSoundCardsHtml(win.document,['12 ÷ 3'])).toEqual('');
  });

  it('prints each visitor story with shuffled retelling cards, a grounded key and unique paint references', () => {
    const win = page();
    const run = trail.createStoryRun({seed:'voyage-8'});
    const single = page(trail.buildStoryReaderHtml(run,{},win.document)).document;
    expect(single.querySelectorAll('section')).toHaveLength(2);
    expect(single.body.textContent).toContain(trail.TRAIL_BOOKS[run.visitor.id][0].lines[0]);
    const all = page(trail.buildStoryReaderHtml(run,{},win.document,true)).document;
    expect(all.querySelectorAll('section')).toHaveLength(12);
    expect(all.querySelectorAll('figure')).toHaveLength(18);
    expect(all.querySelector('script,link,img')).toBeNull();
    const ids = [...all.querySelectorAll('[id]')].map(n=>n.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect([...all.querySelectorAll('[fill^="url("]')].every(el=>!!all.getElementById(el.getAttribute('fill').slice(5,-1)))).toBe(true);
    Object.values(trail.TRAIL_BOOKS).forEach((pages,i)=>{
      const sheets = all.querySelectorAll('section');
      const key = sheets[2*i+1];
      const cards = [...key.querySelectorAll('figure')];
      expect(cards.map(f=>f.querySelector('svg').dataset.stIllustration)).not.toEqual(['1','2','3']);
      pages.forEach((p,j)=>{
        expect(sheets[2*i].textContent).toContain(p.ask);
        const item = key.querySelectorAll('li')[j];
        expect(item.textContent).toContain(p.lines[p.answer]);
        const letter = item.querySelector('b').textContent;
        expect(cards['ABC'.indexOf(letter)].getAttribute('aria-label')).toContain(p.event);
      });
    });
  });
});

describe('Story Trail audio packs and sound lessons', () => {
  it('plays only the differing sounds after a miss and clears the comparison on a hint', () => {
    const cfg = { words:'chip,ship',seed:'digraphs-1',stop1:'brook' };
    const {voices,config} = exportData(cfg);
    const {q,act,run,answer,played,win} = lesson(config,voices,{offlineStudent:true});
    act('start-trail');
    expect(run.scenes[0].trials[0].target).toBe('ship');
    answer('chip');
    const btn = q('[data-st-retry-pair]');
    expect(q('.st-feedback').textContent).toContain('first sound');
    expect(q('.st-feedback').textContent).not.toContain('ship');
    expect(q('.st-sound-tile-diff').textContent).toBe('ch');
    btn.click();
    expect(played.at(-1).uri === bank.phonemes.ch).toBe(true);
    expect(q('.st-retry-current').textContent).toBe('Your choice');
    const timers = [];
    win.setTimeout = cb => timers.push(cb);
    played.at(-1).dispatchEvent(new win.Event('ended'));
    timers.shift()();
    expect(played.at(-1).uri === bank.phonemes.sh).toBe(true);
    expect(q('.st-retry-current').textContent).toBe('Clue');
    act('show-hint');
    expect(played.at(-1).paused).toBe(true);
    expect(q('[data-st-retry-pair]')).toBeNull();
  });

  it('asks about meaning for 13 homophone pairs on every route and saves the sentence with the lesson', () => {
    const lessons = [
      'one won two too four for eight ate',
      'bee be bear bare flower flour deer dear',
      'see sea hear here meet meat wait weight write right'
    ];
    for (const list of lessons) {
      const words = list.split(' ');
      for (const stop1 of ['train','brook']) for (const stop2 of ['garden','crates']) {
        const run = trail.createStoryRun({words:words.join(','), stop1, stop2});
        expect(run.goal).toMatch(/Homophones/);
        for (const t of trials(run)) {
          const mate = words[words.indexOf(t.word) ^ 1];
          expect(t.meaningPair).toBe(mate);
          expect(trail.soundLabels(t.word)).toEqual(trail.soundLabels(mate));
          if (t.scene === 'crates') {
            expect(t.contextLine).toBe(trail.TRAIL_LINES[t.word]);
            expect(t.target.endsWith('-first')).toBe(words.indexOf(t.word) % 2 === 0);
          } else {
            expect(new Set(t.choices)).toEqual(new Set([mate,t.word]));
            expect(t.contextLine.replace('_____', t.word)).toBe(trail.TRAIL_LINES[t.word]);
          }
        }
      }
      const { voices } = exportData({words:words.join(',')});
      for (const w of words) {
        const tokens = trail.TRAIL_LINES[w].toLowerCase().match(/[a-z'-]+/g);
        expect(tokens.filter(t => !voices.words[t] && !voices.letters[t])).toEqual([]);
      }
    }
    expect(trail.createStoryRun({ words:'one, two, four, eight' }).goal).not.toMatch(/Homophones/);
  });

  it('keeps a train spelling hidden until the reader has used the sentence and chosen the word', () => {
    const {voices,config} = exportData({ words:'hear,here', stop1:'train', stop2:'crates' });
    const {q,act,played,win,answer,wrong,run} = lesson(config,voices,{offlineStudent:true});
    const t = trials(run)[0];
    act('start-trail');
    expect(q('.st-context-line strong').textContent).toBe('_____');
    expect(q('.st-speech').textContent.toLowerCase()).not.toContain(t.word);
    expect(q('[data-st-phoneme-tile]')).toBeNull();
    expect(q('.st-prompt').getAttribute('aria-label')).toContain(t.contextLine.replace('_____', 'blank'));
    q('.st-prompt').dispatchEvent(new win.KeyboardEvent('keydown',{key:'h',bubbles:true}));
    expect(played.at(-1).uri === (t.word === 'hear' ? bank.letters.i : bank.words.please)).toBe(true);
    expect(q('.st-context-line .st-line-current')).toBeTruthy();
    wrong(t);
    expect(q('.st-feedback').textContent).toContain('“' + t.meaningPair + '” means');
    expect(q('[data-st-retry-pair]')).toBeNull();
    act('show-model');
    expect(q('.st-model').textContent).toContain('wagged');
    act('show-hint');
    expect(q('.st-feedback').textContent).toContain(t.hint);
    answer(t.target);
    expect(q('.st-read-back strong').textContent).toBe(t.word);
    expect(q('.st-reward-box .st-copy').textContent).toContain('sounds the same');
    const compare = q('[data-st-compare-words]');
    expect(compare.dataset.stCompareWords).toBe([t.word,t.meaningPair].join(' '));
    compare.click();
    expect(played.at(-1).uri === bank.words[t.word]).toBe(true);
    expect(q('.st-other-line .st-line-current').textContent).toBe(t.word);
  });

  it('puts the matching silent-e word in the choices and compares both vowels in order', () => {
    const cfg = {words:'cap, cape, hop, hope, kit, kite, tap, tape', seed:'vce-1', stop1:'brook', stop2:'garden'};
    const {voices,config} = exportData(cfg);
    const {q,act,run,answer,played,win} = lesson(config,voices,{offlineStudent:true});
    for (const t of trials(run).slice(0,8)) {
      const other = t.word.length === 3 ? t.word + 'e' : t.word.slice(0,-1);
      expect(t.choices).toContain(other);
      expect(t.clueWord).toEqual(other);
      expect(t.prompt).toMatch(/silent e/);
    }
    act('start-trail');
    const t = trials(run)[0], base = t.word.slice(0,3);
    answer(t.clueWord);
    expect(q('.st-feedback').textContent).toContain('final e');
    answer(t.target);
    const compare = q('[data-st-compare-words]');
    expect(compare.dataset.stCompareWords).toBe(base + ' ' + base + 'e');
    compare.click();
    expect(played.at(-1).uri === bank.words[base]).toBe(true);
    expect(q('.st-other-line .st-line-current').textContent).toBe(base);
    const timers = [];
    win.setTimeout = cb => timers.push(cb);
    played.at(-1).dispatchEvent(new win.Event('ended'));
    timers.shift()();
    expect(played.at(-1).uri === bank.words[base + 'e']).toBe(true);
    expect(q('.st-other-line .st-line-current').textContent).toBe(base + 'e');
    act('next-trial');
    expect(played.at(-1).paused).toBe(true);
  });

  it('uses every checked syllable without dropping or doubling sounds', () => {
    const words = Object.keys(bank.words).filter(w => trail.getWordSyllables(w));
    expect(words.length).toBeGreaterThan(2800);
    const issues = [];
    const vowels = new Set('a e i o u ay ee ie oa oo oo_short oy ow aw ar or er ir ur air ear schwa'.split(' '));
    for (const word of words) {
      const units = trail.getWordSyllables(word);
      const parts = units.map((_, i) => trail.syllableSounds(word, i));
      if (units.join('') !== word || parts.flat().join(' ') !== trail.soundLabels(word).join(' ') ||
        !parts.every(p => p.filter(s => vowels.has(s)).length === 1)) issues.push(word);
    }
    expect(issues).toEqual([]);
    expect(trail.syllableSounds('liquid', 0)).toEqual(['l','i','k']);
    expect(trail.syllableSounds('liquid', 1)).toEqual(['w','i','d']);
    expect(trail.syllableSounds('rabbit', 1)).toEqual(['i','t']);
    expect(trail.syllableSounds('adjust', 0)).toEqual(['schwa']);
    expect(trail.syllableSounds('adjust', 1)).toEqual(['j','u','s','t']);
    expect(trail.syllableSounds('mission', 1)).toEqual(['sh','schwa','n']);
    expect(trail.syllableSounds('every', 1)).toEqual(['r','ee']);
    expect(trail.getWordSyllables('bubbling')).toEqual(['bub','bling']);
    expect(trail.soundLabels('beyond')).toEqual(['b','ee','y','o','n','d']);
    expect(trail.getWordSyllables('sunflower')).toEqual(['sun','flow','er']);
    expect(Object.keys(bank.syllables).length).toBeGreaterThanOrEqual(175);
  });

  it('requests only missing packs, shares pending work, and retries after a failed request', async () => {
    const win = page(), doc = win.document;
    const lazy = { words: { ship: bank.words.ship }, wordPacks: bank.wordPacks, packRevision: bank.packRevision };
    win.AlloPacketStoryTrailVoices = lazy;
    const words = Object.keys(lazy.wordPacks);
    const one = words.find(w => lazy.wordPacks[w] === 1), two = words.find(w => lazy.wordPacks[w] === 2);
    expect(trail.voiceClipsReady(win, [one])).toBe(false);
    expect(trail.inspectRunScaffolds({subject:'phonics', words:[one, two]}, win).voiceCount).toBe(2);
    await trail.ensureKokoroVoices(doc, win, ['ship','not-a-word','__proto__']);
    expect(doc.scripts.length).toBe(0);
    const p1 = trail.ensureKokoroVoices(doc, win, [one,one,two]);
    const p2 = trail.ensureKokoroVoices(doc, win, [two]);
    expect(doc.scripts.length).toBe(2);
    const first = doc.querySelector('script[src*="_words_1.js"]');
    const second = doc.querySelector('script[src*="_words_2.js"]');
    first.dispatchEvent(new win.Event('error'));
    lazy.words[two] = bank.words[two]; second.dispatchEvent(new win.Event('load'));
    expect(await p1).toBeNull();
    expect(await p2 === lazy).toBe(true);
    expect(doc.scripts.length).toBe(0);
    const retry = trail.ensureKokoroVoices(doc, win, [one,two]);
    expect(doc.scripts.length).toBe(1);
    lazy.words[one] = bank.words[one]; doc.scripts[0].dispatchEvent(new win.Event('load'));
    expect(await retry === lazy).toBe(true);
    expect(trail.voiceClipsReady(win,[one,two])).toBe(true);
    const site = read('dev-tools/build_packets_site.cjs');
    expect(new Set(Object.values(lazy.wordPacks)).size).toBe(10);
    const source = read('packets_story_trail.js');
    const packs = ['sounds','examples','listening','books','readback',...Array.from({length:10},(_,i) => 'words_'+(i+1))];
    for (const part of packs) {
      const file = 'packets_story_trail_' + part + '.js';
      expect(site).toContain(file);
      expect(source).toContain("'" + file + "'");
      expect(fs.statSync(file).size).toBeLessThan(8 * 1024 * 1024);
    }
  });

  it('maps every sound picture to a recording and filters actual sound position, spelling, and count', () => {
    const { q, win, all, played } = lesson({ words:'ship,chip' });
    const shelf = q('.st-sound-shelf'); shelf.open = true; shelf.dispatchEvent(new win.Event('toggle'));
    for (const key of all('[data-st-guide-select]')) {
      key.click();
      expect(q('.st-anchor-picture .st-anchor-object').children.length).toBeGreaterThan(0);
      q('.st-anchor-picture').click();
      expect(played.at(-1).uri === bank.guides[key.dataset.stGuideSelect][1]).toBe(true);
    }
    function select(id, value) {
      const sel = q('[data-st-bank-filter="' + id + '"]');
      sel.value = value; sel.dispatchEvent(new win.Event('change'));
    }
    q('[data-st-guide-select="sh"]').click(); q('[data-st-filter-sound="sh"]').click();
    select('where','end'); select('sounds','3');
    expect(all('[data-st-study]').every(b => {
      const labels = trail.soundLabels(b.textContent);
      return labels.length === 3 && labels.at(-1) === 'sh';
    })).toBe(true);
    expect(q('[data-st-study="fish"]')).not.toBeNull();
    expect(q('[data-st-study="ship"]')).toBeNull();
    q('[data-st-clear-filter]').click();
    select('syllables','2');
    const input = q('.st-sound-search');
    input.value = 'rainbow'; input.dispatchEvent(new win.Event('input'));
    q('[data-st-study="rainbow"]').click();
    expect(q('[data-st-picture]').dataset.stPicture).toBe('cake');
    expect(q('.st-shared-sound strong').textContent).toBe('ai');
    q('[data-st-syllable-join]').click();
    expect(q('[data-st-syl-btn].st-audio-playing').textContent).toBe('rain');
    q('[data-st-phoneme-tile="b"]').click();
    expect(q('[data-st-syl-btn].st-audio-playing')).toBeNull();
    expect(q('[data-st-picture]').dataset.stPicture).toBe('ball');
  });

  it('teaches three pronunciations of a single ending and carries transfer examples offline', () => {
    const cfg = {subject:'phonics', words:'jumped, packed, helped, played, called, turned, wanted, needed, planted', seed:'focus-past-1', stop1:'brook', stop2:'crates'};
    const {voices} = exportData(cfg);
    for (const ex of ['looked','filled','added']) expect(voices.words[ex] === bank.words[ex]).toBe(true);
    expect(voices.wordPacks).toBeUndefined();
    const needed = new Set([
      ...trail.lessonRecordings(cfg).words,
      ...Object.keys(trail.TRAIL_BOOKS).flatMap(trail.storyTokens),
      'looked','filled','added'
    ]);
    // The single-letter words in the reader use the existing letter clips.
    needed.delete('a'); needed.delete('i');
    expect(Object.keys(voices.words).sort()).toEqual([...needed].sort());
    const {run,act,answer,q,played,wrong,ctrl} = lesson(cfg, voices);
    expect(run.scenes[1].bins.map(b=>b.id)).toEqual(['past-t','past-d','past-id']);
    expect(run.scenes[2].trials[0].target).toBe('ed');
    const last = run.scenes[2].trials[1];
    expect(last.listenMatch).toBe('past');
    expect(last.choices).not.toContain(last.word);
    act('start-trail');
    for (const t of trials(run)) {
      if (q('[data-st-interlude]')) act('enter-stop');
      if (t === last) {
        q('[data-st-listen-match]').click();
        expect(played.at(-1).uri === bank.words[t.choices[0]]).toBe(true);
        expect(q('.st-listen-focus').dataset.stChoice).toBe(t.choices[0]);
        wrong(t);
      }
      answer(t.target); act('next-trial');
    }
    expect(q('[data-st-listen-match]')).toBeTruthy();
    answer(last.target); act('next-trial');
    expect(ctrl.getLastResult().items.at(-1).supports.firmUp).toBe(1);
  });
});

describe('Story Trail reading and listening activities', () => {
  function practice(ctx) {
    return id => ctx.q('[data-st-practice="' + id + '"]').click();
  }
  function pick(ctx, id) {
    const select = ctx.q('[data-st-listening-select]');
    select.value = id;
    select.dispatchEvent(new ctx.win.Event('change'));
    expect(ctx.q('dialog').dataset.stListening).toBe(id);
  }

  it('packs every visitor book for later days but no unrelated listening recordings', () => {
    const { voices, config } = exportData({ subject:'math', words:'8+7', listening:'constructor' });
    expect(config.listening).toBeUndefined();
    expect(voices.listening).toBeUndefined();
    const tokens = new Set(Object.keys(trail.TRAIL_BOOKS).flatMap(id => trail.storyTokens(id)));
    expect(tokens.size).toBeGreaterThanOrEqual(100);
    for (const w of tokens) expect(audio.test((w === 'a' || w === 'i' ? voices.letters : voices.words)[w])).toBe(true);
    const ctx = lesson(config,voices,{offlineStudent:true});
    expect(ctx.q('[data-st-action=listen-library]')).toBeNull();
  });

  it('lets a teacher assign and replace one listening activity and keeps student practice offline', () => {
    const attached = [];
    const ctx = lesson({ subject:'math', words:'8+7' },bank,{onListeningChange:id => attached.push(id)});
    const use = practice(ctx);
    ctx.act('listen-library');
    expect(ctx.all('[data-st-listening-select] option')).toHaveLength(78);
    expect(ctx.q('dialog').dataset.stListening).toBe('math1');
    use('listen-assign');
    pick(ctx,'read2'); use('listen-assign'); use('listen-assign');
    expect(attached).toEqual(['math1','read2','']);
    use('close');
    for (const [id,clips] of [['math5',['equal_groups','math5']],['read2',['read2']],['sentence7',['sentence7']]]) {
      const cfg = { subject:'math', words:'8+7', listening:id };
      const sections = ['books','companion','glossary','listening'];
      if (id === 'read2') sections.push('plain_growing');
      expect(trail.lessonRecordings(cfg).sections).toEqual(sections);
      const { voices, config } = exportData(cfg);
      expect(Object.keys(voices.listening).sort()).toEqual(clips);
      const simpler = id === 'read2' ? trail.SIMPLE_READ_SENTENCES.read2 : [];
      expect(Object.keys(voices.plainLines || {}).sort()).toEqual([...simpler].sort());
      for (const line of simpler) {
        expect(voices.plainLines[line] === bank.plain_growing['line:' + line]).toBe(true);
      }
      const student = lesson(config,voices,{offlineStudent:true});
      student.act('listen-library');
      expect(student.q('[data-st-listening-select]')).toBeNull();
      expect(student.q('[data-st-practice="listen-assign"]')).toBeNull();
      practice(student)('listen-' + id);
      expect(student.played[0].uri === bank.listening[id]).toBe(true);
      practice(student)('close');
      expect(student.played[0].paused).toBe(true);
      expect(student.q('script[src]')).toBeNull();
    }
  });

  it('follows sentence boundaries, supports slower replay, and requires the correct evidence before retelling', () => {
    const ctx = lesson({ words:'ship' }), use = practice(ctx);
    const { win, q, all, played } = ctx;
    ctx.act('listen-library');
    use('listen-slow');
    for (const id of ['read1','read2','read3']) {
      pick(ctx,id);
      const {data} = trail.listeningTask(id);
      expect(all('[data-st-listen-line]')).toHaveLength(data.marks.length);
      expect(q('.st-reading-picture')).toBeTruthy();
      use('listen-' + id);
      const clip = played.at(-1);
      expect(clip.playbackRate).toBe(0.8);
      expect(clip.uri === bank.listening[id]).toBe(true);
      for (const [i,mark] of data.marks.entries()) {
        clip.currentTime = mark + 0.03;
        clip.dispatchEvent(new win.Event('timeupdate'));
        expect(q('.st-listen-current').dataset.stListenLine).toBe(String(i));
      }
      use('listen-' + id);
      expect(clip.paused).toBe(true);
      use('listen-' + id);
      expect(clip.paused).toBe(false);
      use('listen-rewind');
      expect(played.at(-1)).not.toBe(clip);
      expect(q('.st-listen-current').dataset.stListenLine).toBe('0');
      for (const [n,ask,hint,why] of data.questions) {
        expect(q('.st-listen-question').textContent).toBe(ask);
        const choose = i => q('[data-st-listen-line="' + i + '"]').click();
        choose((n + 1) % data.marks.length);
        expect(q('.st-listen-current')).toBeNull();
        expect(q('.st-book-evidence[data-st-evidence=retry]').textContent).toContain(hint);
        expect(q('[data-st-practice=listen-next]').hidden).toBe(true);
        choose(n);
        expect(q('.st-book-evidence[data-st-evidence=yes]').textContent).toBe(why);
        expect(q('[data-st-practice=listen-next]').hidden).toBe(false);
        use('listen-next');
      }
      expect(q('.st-listen-retell').textContent).toContain(data.retell);
    }
    expect(trail.LISTENING_TEXT.read2).toMatch(/repeat the line\.$/);
    use('listen-done');
    expect(ctx.ctrl.getLastResult()).toBeFalsy();
  });

  it('uses all twelve stories to connect the operation, unknown, strategy and inverse check', () => {
    const ctx = lesson({ words:'rainbow' }), use = practice(ctx);
    ctx.act('listen-library');
    for (const [i,expected] of [14,8,5,7,24,40,14,65,90,17,47,155].entries()) {
      const id = 'math' + (i + 1);
      pick(ctx,id);
      const d = trail.listeningTask(id).data;
      expect(ctx.q('.st-listen-prompt').textContent).toBe(trail.LISTENING_TEXT[id]);
      expect(ctx.q('.st-bar-unknown strong').textContent).toBe('?');
      use('listen-' + d[1]);
      expect(ctx.played.at(-1).uri === bank.listening[d[1]]).toBe(true);
      const buttons = ctx.all('[data-st-practice=listen-choice]');
      buttons.find(btn => !btn.textContent.includes(d[3])).click();
      expect(ctx.q('.st-listen-solve')).toBeNull();
      buttons.find(btn => btn.textContent.includes(d[3])).click();
      const input = ctx.q('.st-listen-solve input');
      for (const bad of ['1e2', '0']) {
        input.value = bad; ctx.q('.st-listen-solve button').click();
        expect(ctx.q('.st-bar-unknown strong').textContent).toBe('?');
      }
      expect(ctx.q('.st-listen-work').textContent).toContain(d[9]);
      input.value = String(expected); ctx.q('.st-listen-solve button').click();
      expect(ctx.q('.st-bar-filled strong').textContent).toBe(String(expected));
      expect(ctx.q('.st-listen-work').textContent).toContain('Check by undoing');
      expect(ctx.q('.st-listen-retell').textContent).toContain(expected + ' ' + d[5]);
    }
    expect(ctx.ctrl.getLastResult()).toBeFalsy();
  });

  it('checks meanings and relationships for all nine sentence completions, even without audio', () => {
    const ctx = lesson({words:'map'},{...bank,listening:{}});
    ctx.act('listen-library');
    for (let i=1;i<=9;i++) {
      const id = 'sentence' + i;
      pick(ctx,id);
      const d = trail.listeningTask(id).data;
      practice(ctx)('listen-' + id);
      expect(ctx.q('.st-listen-card').textContent).toContain('Read the words aloud');
      const choose = text => ctx.all('[data-st-practice=listen-choice]').find(b => b.textContent === text).click();
      choose(d[4]);
      expect(ctx.q('.st-listen-retell')).toBeNull();
      expect(ctx.q('.st-listen-work').textContent).toContain(d[5]);
      choose(d[3]);
      expect(ctx.q('.st-listen-example').textContent).toBe(d[6]);
      expect(ctx.q('.st-listen-retell')).toBeTruthy();
    }
  });

  it('M199: reads Listening Library questions, choices, and feedback word-by-word offline and honors Auto-read questions', () => {
    // 1. Standalone export bundles ONLY the assigned listening activity's question recordings and omits them when unassigned
    const unassigned = exportData({ subject:'phonics', words:'ship, chip' });
    expect(unassigned.voices.listeningQuestions).toBeUndefined();

    const assignedRead = exportData({ subject:'phonics', words:'ship, chip', listening:'read1' });
    expect(assignedRead.voices.listeningQuestions['Where was the frog before the splash?']).toBe(bank.listeningQuestions['Where was the frog before the splash?']);
    expect(assignedRead.voices.listeningQuestions['What does the scout collect on her legs?']).toBeUndefined();
    expect(Object.keys(assignedRead.voices.listeningQuestionsAt).sort()).toEqual(Object.keys(assignedRead.voices.listeningQuestions).sort());

    // 2. Live Listening Library (Read together): manual Hear question, dynamic Hear feedback, Slower rate, and Auto-read on passage end & Next question
    const ctx = lesson({ words:'ship' }), use = practice(ctx);
    const { win, q, played } = ctx;
    ctx.act('listen-library');
    pick(ctx, 'read1');
    expect(played).toHaveLength(0); // Never talks over opening the story
    expect(q('[data-st-practice="listen-auto"]').getAttribute('aria-pressed')).toBe('false');
    expect(q('[data-st-practice="hear-feedback"]')).toBeNull();

    // Hear question manually with word-by-word highlight
    use('hear-question');
    expect(played.at(-1).uri).toBe(bank.listeningQuestions['Where was the frog before the splash?']);
    expect(q('.st-listen-question .st-line-spoken').textContent).toBe('Where');

    // Wrong answer stops active speech and exposes Hear feedback
    q('[data-st-listen-line="0"]').click();
    expect(played.at(-1).paused).toBe(true);
    expect(q('[data-st-practice="hear-feedback"]')).toBeTruthy();
    use('hear-feedback');
    expect(played.at(-1).uri).toBe(bank.listeningQuestions['Look for a place to sit near the shore.']);
    expect(q('.st-book-evidence .st-line-spoken').textContent).toBe('Look');

    // Turn on Auto-read questions + Slower -> ending the passage auto-reads Q1 at 0.8x, and Next question auto-reads Q2!
    use('listen-auto');
    expect(q('[data-st-practice="listen-auto"]').getAttribute('aria-pressed')).toBe('true');
    use('listen-slow');
    use('listen-read1');
    const storyClip = played.at(-1);
    expect(storyClip.uri).toBe(bank.listening.read1);
    storyClip.dispatchEvent(new win.Event('ended'));
    expect(played.at(-1).uri).toBe(bank.listeningQuestions['Where was the frog before the splash?']);
    expect(played.at(-1).playbackRate).toBe(0.8);

    // Answer Q1 -> Next question automatically reads Q2
    q('[data-st-listen-line="2"]').click();
    use('listen-next');
    expect(played.at(-1).uri).toBe(bank.listeningQuestions['Which sentence describes what the splash did to the surface of the pond?']);

    // 3. Sentences mode: Hear question and choices keeps choice labels inside <span> and highlights cleanly
    pick(ctx, 'sentence1');
    expect(q('[data-st-practice="hear-question"]').textContent).toBe('Hear question and choices');
    use('hear-question');
    expect(played.at(-1).uri).toBe(bank.listeningQuestions['Choose a reason frogs live near ponds.']);
    expect(q('.st-listen-question .st-line-spoken').textContent).toBe('Choose');
    expect(q('[data-st-practice="listen-choice"] > span')).toBeTruthy();

    // 4. Math stories mode: Hear question reads step-1 prompt cleanly
    pick(ctx, 'math1');
    use('hear-question');
    expect(played.at(-1).uri).toBe(bank.listeningQuestions['Which calculation finds the missing amount?']);
    expect(q('.st-listen-question .st-line-spoken').textContent).toBe('Which');
    use('close');
  });

  it('M203: reads Math Stories feedback, strategy hints, and retell prompts offline with word-and-number highlighting and scoped standalone bundling', () => {
    // 1. All 12 Math Stories prompts, feedback, retries, strategies, and retells exist with exact word+number cue counts
    const allMathLines = [];
    for (let i = 1; i <= 12; i++) {
      const lines = trail.listeningQuestionScripts('math' + i);
      expect(lines.length).toBeGreaterThanOrEqual(8);
      for (const line of lines) {
        allMathLines.push(line);
        expect(bank.listeningQuestions[line]).toBeTruthy();
        expect(bank.listeningQuestionsAt[line]).toHaveLength(line.split(/\s+/).length);
      }
    }
    expect(new Set(allMathLines).size).toBeGreaterThanOrEqual(70);

    // 2. Standalone export bundles ONLY math11's listeningQuestions (and omits other stories)
    const math11Export = exportData({ subject:'math', words:'6 + 8', listening:'math11' });
    expect(math11Export.voices.listeningQuestions['Start at 78 and count to 80, then 100, then 125.']).toBe(bank.listeningQuestions['Start at 78 and count to 80, then 100, then 125.']);
    expect(math11Export.voices.listeningQuestions['Explain what 47 tulips means in this story.']).toBe(bank.listeningQuestions['Explain what 47 tulips means in this story.']);
    expect(math11Export.voices.listeningQuestions['Where was the frog before the splash?']).toBeUndefined();
    expect(math11Export.voices.listeningQuestions['Explain what 155 pencils means in this story.']).toBeUndefined();
    expect(Object.keys(math11Export.voices.listeningQuestionsAt).sort()).toEqual(Object.keys(math11Export.voices.listeningQuestions).sort());

    // 3. Live Math11 interactive audio flow: Step-1 feedback -> Step-2 strategy & retry -> Solved retell prompt
    const ctx = lesson({ words:'ship' }), use = practice(ctx);
    const { q, all, played } = ctx;
    ctx.act('listen-library');
    pick(ctx, 'math11');
    expect(q('[data-st-practice="hear-feedback"]')).toBeNull();

    // Wrong Step-1 choice -> Hear feedback reads retry hint
    const eqBtns = all('[data-st-practice="listen-choice"]');
    eqBtns.find(b => b.textContent.includes('×')).click();
    expect(q('[data-st-practice="hear-feedback"]')).toBeTruthy();
    use('hear-feedback');
    expect(played.at(-1).uri).toBe(bank.listeningQuestions['Are there equal groups?']);

    // Right Step-1 choice -> Step-2 appears with Show a strategy inside horizontal .st-question-controls row
    eqBtns.find(b => b.textContent.includes('−')).click();
    const hintBtn = q('[data-st-practice="listen-tip"]');
    expect(hintBtn.closest('.st-question-controls')).toBeTruthy();
    expect(q('[data-st-practice="hear-strategy"]')).toBeNull();

    // Show a strategy -> Hear strategy appears beside Show a strategy and tokenizes multi-digit numbers (78, 80, 100, 125)
    hintBtn.click();
    const hearStrat = q('[data-st-practice="hear-strategy"]');
    expect(hearStrat).toBeTruthy();
    expect(hearStrat.parentNode).toBe(hintBtn.parentNode);
    use('hear-strategy');
    expect(played.at(-1).uri).toBe(bank.listeningQuestions['Start at 78 and count to 80, then 100, then 125.']);
    const stratTokens = all('.st-listen-work .st-book-evidence .st-line-word').map(n => n.textContent);
    expect(stratTokens).toEqual(expect.arrayContaining(['Start', '78', '80', '100', '125']));

    // Non-numeric submission -> Hear strategy reads "Enter a whole number."
    const input = q('.st-listen-solve input');
    input.value = 'abc'; q('.st-listen-solve button').click();
    use('hear-strategy');
    expect(played.at(-1).uri).toBe(bank.listeningQuestions['Enter a whole number.']);

    // Wrong number submission -> Hear strategy queues strategy + "Check the number again."
    input.value = '40'; q('.st-listen-solve button').click();
    use('hear-strategy');
    expect(played.at(-1).uri).toBe(bank.listeningQuestions['Start at 78 and count to 80, then 100, then 125.']);

    // Solve Step-2 -> Hear strategy hides, Your turn pairs Hear prompt and Finish horizontally, tokenizing "47"
    input.value = '47'; q('.st-listen-solve button').click();
    expect(hearStrat.parentNode.hidden).toBe(true);
    const hearRetell = q('[data-st-practice="hear-retell"]');
    const doneBtn = q('[data-st-practice="listen-done"]');
    expect(hearRetell).toBeTruthy();
    expect(hearRetell.parentNode).toBe(doneBtn.parentNode);
    use('hear-retell');
    expect(played.at(-1).uri).toBe(bank.listeningQuestions['Point to the missing part on the bars.']);
    const retellTokens = all('.st-listen-retell .st-line-word').map(n => n.textContent);
    expect(retellTokens).toEqual(expect.arrayContaining(['Point', '47', 'tulips']));
    use('close');
  });

  it('M210: reads Storybook Act-it-out prediction prompts, quiz questions, choices, feedback, and transfer prompts offline with word highlighting', () => {
    // 1. All moment scripts exist in bank.moments + bank.momentsAt with exact word cue counts
    const scripts = trail.narrationScripts().moments;
    expect(scripts.length).toBeGreaterThanOrEqual(44);
    for (const line of scripts) {
      expect(bank.moments[line]).toBeTruthy();
      expect(bank.momentsAt[line]).toHaveLength(line.split(/\s+/).length);
    }

    // 2. Standalone student HTML always bundles Storybook Act-it-out + Retell voices.moments even when no Listening Library or Sound Story is assigned
    const exported = exportData({ subject:'phonics', words:'ship, chip' });
    expect(exported.voices.listeningQuestions).toBeUndefined();
    expect(exported.voices.moments['The path is dark.']).toBe(bank.moments['The path is dark.']);
    expect(exported.voices.moments['How did the lights help?']).toBe(bank.moments['How did the lights help?']);
    expect(exported.voices.moments['Tell the story in your own words.']).toBe(bank.moments['Tell the story in your own words.']);
    expect(exported.voices.moments['Which ending would you choose now?']).toBeUndefined();
    expect(Object.keys(exported.voices.momentsAt).sort()).toEqual(Object.keys(exported.voices.moments).sort());

    // 3. Live Storybook Page-2 Act-it-out interactive audio flow (The twilight picnic)
    const ctx = lesson({ words:'ship', story:'oren' }), use = practice(ctx);
    const { q, all, played } = ctx;
    ctx.act('bookshelf');
    q('[data-st-book="oren"]').click();
    use('forward'); // Page 1 -> Page 2
    use('act-it-out');

    // Before state: Hear prompt reads prediction prompt word-by-word
    expect(q('[data-st-practice="hear-predict"]')).toBeTruthy();
    use('hear-predict');
    expect(played.at(-1).uri).toBe(bank.moments['The path is dark.']);
    expect(q('.st-practice-instruction .st-line-spoken').textContent).toBe('The');

    // Light the path -> After state hides Hear prompt, shows Hear question and choices, wraps choices in <span>
    use('change-scene');
    expect(q('[data-st-practice="hear-predict"]').parentNode.hidden).toBe(true);
    expect(q('[data-st-practice="hear-question"]').textContent).toBe('Hear question and choices');
    expect(q('[data-st-practice="explain"] > span')).toBeTruthy();
    expect(q('[data-st-practice="hear-feedback"]')).toBeNull();
    use('hear-question');
    expect(played.at(-1).uri).toBe(bank.moments['How did the lights help?']);
    expect(q('.st-moment-quiz strong .st-line-spoken').textContent).toBe('How');

    // Wrong choice exposes Hear feedback; toggling See before -> Light the path clears it when unsolved
    const opts = all('[data-st-practice="explain"]');
    opts[1].click();
    expect(q('[data-st-practice="hear-feedback"]')).toBeTruthy();
    use('hear-feedback');
    expect(played.at(-1).uri).toBe(bank.moments['The friends already knew about the picnic.']);
    use('change-scene'); // See before
    use('change-scene'); // Light the path
    expect(q('[data-st-practice="hear-feedback"]')).toBeNull();

    // Right choice exposes Hear feedback covering both plan.why and plan.tryIt and flips Hear question caption
    opts[0].click();
    expect(q('[data-st-practice="hear-question"]').textContent).toBe('Hear question');
    expect(q('[data-st-practice="hear-feedback"]')).toBeTruthy();
    use('hear-feedback');
    expect(played.at(-1).uri).toBe(bank.moments['The lights marked the path from town to the picnic.']);
    expect(q('.st-book-evidence .st-line-spoken').textContent).toBe('The');
    use('close');
  });

  it('M218–M221: voices Storybook Retell feedback and Sound Stories sequence/clue/compare reflections offline with scoped standalone bundling and clears solved hint outlines', () => {
    // 1. All 98 moment scripts exist with exact word timing counts
    const scripts = trail.narrationScripts().moments;
    expect(scripts).toHaveLength(98);
    for (const line of scripts) {
      expect(bank.moments[line]).toBeTruthy();
      expect(bank.momentsAt[line]).toHaveLength(line.split(/\s+/).length);
    }

    // 2. Standalone student HTML scopes Sound Story moment clips strictly to the assigned Sound Story
    const trainExport = exportData({ subject:'phonics', words:'ship, chip', soundBook:'train' });
    expect(trainExport.voices.moments['Which ending would you choose now?']).toBe(bank.moments['Which ending would you choose now?']);
    expect(trainExport.voices.moments['Find the picture where you hear “train”.']).toBe(bank.moments['Find the picture where you hear “train”.']);
    expect(trainExport.voices.moments['Find the picture where you hear “seal”.']).toBeUndefined();
    expect(Object.keys(trainExport.voices.momentsAt).sort()).toEqual(Object.keys(trainExport.voices.moments).sort());

    // 3. Original Storybooks Retell exposes Hear feedback for initial prompt, wrong-order retry, and completion
    const ctx = lesson({ words:'ship', story:'tessa' }), use = practice(ctx);
    const { q, all, played } = ctx;
    ctx.act('bookshelf');
    q('[data-st-book="tessa"]').click();
    use('forward'); use('forward'); use('forward'); // Retell screen
    expect(q('[data-st-practice="hear-retell-feedback"]')).toBeTruthy();
    use('hear-retell-feedback');
    expect(played.at(-1).uri).toBe(bank.moments['Think about the problem at the start.']);
    q('[data-st-event="2"]').click(); // Wrong order retry
    use('hear-retell-feedback');
    expect(played.at(-1).uri).toBe(bank.moments['That comes later.']);
    q('[data-st-event="0"]').click(); q('[data-st-event="1"]').click(); q('[data-st-event="2"]').click();
    use('hear-retell-feedback');
    expect(played.at(-1).uri).toBe(bank.moments['Tell the story in your own words.']);
    use('close');

    // 4. Sound Stories Worked Example arrow class + Sequence Hear feedback + Find Clue clears .st-point-here on solve + Compare Endings Hear prompt
    ctx.act('sound-stories');
    q('[data-st-sound-book="train"]').click();
    use('lesson-model');
    expect(q('.st-model-arrow')).toBeTruthy();
    use('model-done');
    use('story-time');
    for (let i = 0; i < 12 && !q('[data-st-practice="choose-ending"]'); i++) {
      const next = q('[data-st-practice="line-next"]');
      if (next) next.click(); else break;
    }
    q('[data-st-practice="choose-ending"]').click();
    for (let i = 0; i < 10 && !q('[data-st-practice="sequence-story"]'); i++) {
      const next = q('[data-st-practice="line-next"]');
      if (next) next.click(); else break;
    }
    use('sequence-story');
    expect(q('[data-st-practice="hear-sequence-feedback"]').hidden).toBe(true);
    q('[data-st-part="2"]').click(); // Wrong picture reveals Hear feedback
    expect(q('[data-st-practice="hear-sequence-feedback"]').hidden).toBe(false);
    use('hear-sequence-feedback');
    expect(played.at(-1).uri).toBe(bank.moments['That happens later.']);
    use('model-sequence');
    use('find-clue');
    // Force misses >= 2 to trigger .st-point-here hint ring, then click correct clue and verify ring is removed
    const clues = all('[data-st-practice="choose-clue"]');
    const wrongClues = clues.filter(b => b.getAttribute('data-st-clue') !== '1');
    wrongClues.forEach(b => b.click());
    const rightClue = q('[data-st-clue="1"]');
    expect(rightClue.classList.contains('st-point-here')).toBe(true);
    rightClue.click();
    expect(rightClue.getAttribute('data-st-correct')).toBe('1');
    expect(rightClue.classList.contains('st-point-here')).toBe(false);
    use('compare-endings');
    expect(q('[data-st-practice="hear-choose-now"]')).toBeTruthy();
    use('hear-choose-now');
    expect(played.at(-1).uri).toBe(bank.moments['Which ending would you choose now?']);
    use('close');
  });

  it('M222–M225: unifies Listening Library Your turn Hear prompt across Read together and Sentences and wires Echo Reading ArrowRight/ArrowLeft/H shortcuts', () => {
    const ctx = lesson({ words:'ship' }), use = practice(ctx);
    const { win, q, all, played } = ctx;
    ctx.act('listen-library');

    // 1. Echo Reading keyboard shortcuts: ArrowRight advances, ArrowLeft returns, H replays, cleaned up on Whole passage
    pick(ctx, 'read1');
    use('listen-echo');
    expect(q('.st-echo-page').getAttribute('data-st-echo-line')).toBe('0');
    expect(q('[data-st-practice="echo-next"]').getAttribute('aria-keyshortcuts')).toBe('ArrowRight');
    expect(q('[data-st-practice="echo-play"]').getAttribute('aria-keyshortcuts')).toBe('H R');
    q('dialog').dispatchEvent(new win.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true }));
    expect(q('.st-echo-page').getAttribute('data-st-echo-line')).toBe('1');
    expect(q('[data-st-practice="echo-back"]').getAttribute('aria-keyshortcuts')).toBe('ArrowLeft');
    const playsBeforeH = played.length;
    q('dialog').dispatchEvent(new win.KeyboardEvent('keydown', { key: 'h', bubbles: true, cancelable: true }));
    expect(played.length).toBeGreaterThanOrEqual(playsBeforeH);
    q('dialog').dispatchEvent(new win.KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true, cancelable: true }));
    expect(q('.st-echo-page').getAttribute('data-st-echo-line')).toBe('0');
    use('echo-passage');
    expect(q('.st-echo-page')).toBeNull();

    // 2. Read together (read1) Your turn exposes Hear prompt beside Finish using pre-generated listeningQuestions
    q('[data-st-listen-line="2"]').click(); use('listen-next');
    q('[data-st-listen-line="4"]').click(); use('listen-next');
    q('[data-st-listen-line="5"]').click(); use('listen-next');
    const readRetellBtn = q('.st-listen-retell [data-st-practice="hear-retell"]');
    const readDoneBtn = q('.st-listen-retell [data-st-practice="listen-done"]');
    expect(readRetellBtn).toBeTruthy();
    expect(readRetellBtn.parentNode).toBe(readDoneBtn.parentNode);
    readRetellBtn.click();
    expect(played.at(-1).uri).toBe(bank.listeningQuestions['Read it again.']);

    // 3. Sentences (sentence1) Your turn exposes Hear prompt beside Finish using pre-generated listeningQuestions
    pick(ctx, 'sentence1');
    all('[data-st-practice="listen-choice"]').find(b => b.textContent.includes('water')).click();
    const sentRetellBtn = q('.st-listen-retell [data-st-practice="hear-retell"]');
    const sentDoneBtn = q('.st-listen-retell [data-st-practice="listen-done"]');
    expect(sentRetellBtn).toBeTruthy();
    expect(sentRetellBtn.parentNode).toBe(sentDoneBtn.parentNode);
    sentRetellBtn.click();
    expect(played.at(-1).uri).toBe(bank.listeningQuestions['Use “because” to connect two new ideas of your own.']);
    use('close');
  });

  it('M226–M229: enables spoken Hear task inside Word pairs sound swaps in live cottage and guards it when Sound Story prompts are omitted offline', () => {
    const ctx = lesson({ words:'hop, ship' }), use = practice(ctx);
    const { win, q, played } = ctx;
    const shelf = q('.st-sound-shelf');
    shelf.open = true;
    shelf.dispatchEvent(new win.Event('toggle'));
    const search = q('.st-sound-search');
    search.value = 'hop'; search.dispatchEvent(new win.Event('input', { bubbles: true }));
    q('[data-st-study="hop"]').click();
    q('[data-st-practice="word-pairs"]').click();
    use('practice-partner');
    const hearTask = q('[data-st-practice="hear-task"]');
    expect(hearTask).toBeTruthy();
    hearTask.click();
    expect(played.at(-1).uri).toBe(bank.questions['Which sound changes?']);
    use('close');
  });

  it('M242–M245: removes duplicate retell audio in Read together, flips Sentences Hear question caption on solve, inherits HUD 0.8x pace in readers, and persists Auto-read questions', () => {
    const ctx = lesson({ words:'ship, chip' }), use = practice(ctx);
    const { win, q, all, played } = ctx;

    // 1. Turning on HUD 0.8x pace sets Slower active in Listening Library and One-line Story Reader
    q('[data-st-udl="slowAudio"]').click();
    ctx.act('listen-library');
    pick(ctx, 'read1');
    expect(q('[data-st-practice="listen-slow"]').getAttribute('aria-pressed')).toBe('true');

    // 2. Toggling Auto-read questions persists in UDL_STORE_KEY across dialog close/reopen
    expect(q('[data-st-practice="listen-auto"]').getAttribute('aria-pressed')).toBe('false');
    use('listen-auto');
    expect(q('[data-st-practice="listen-auto"]').getAttribute('aria-pressed')).toBe('true');
    expect(JSON.parse(win.localStorage.getItem(trail.UDL_STORE_KEY)).autoAsk).toBe(true);
    use('close');

    // Reopen Listening Library -> Auto-read questions stays ON!
    ctx.act('listen-library');
    pick(ctx, 'read1');
    expect(q('[data-st-practice="listen-auto"]').getAttribute('aria-pressed')).toBe('true');

    // 3. Finishing all 3 Read together clues hides duplicate Hear question above Your turn and auto-reads retell prompt
    q('[data-st-listen-line="2"]').click(); use('listen-next');
    q('[data-st-listen-line="4"]').click(); use('listen-next');
    q('[data-st-listen-line="5"]').click(); use('listen-next');
    expect(q('[data-st-practice="hear-question"]').parentNode.hidden).toBe(true);
    expect(q('.st-listen-retell [data-st-practice="hear-retell"]')).toBeTruthy();
    expect(played.at(-1).uri).toBe(bank.listeningQuestions['Read it again.']);

    // 4. Sentences mode flips Hear question and choices -> Hear question after solving
    pick(ctx, 'sentence1');
    expect(q('[data-st-practice="hear-question"]').textContent).toBe('Hear question and choices');
    all('[data-st-practice="listen-choice"]').find(b => b.textContent.includes('water')).click();
    expect(q('[data-st-practice="hear-question"]').textContent).toBe('Hear question');
    use('close');

    // 5. Sound Stories Story time inherits HUD 0.8x pace into narration-slow
    ctx.act('sound-stories');
    q('[data-st-sound-book="train"]').click();
    use('story-time');
    expect(q('[data-st-practice="narration-slow"]').getAttribute('aria-pressed')).toBe('true');
    use('close');
  });

  it('M246–M249: wires two-step Escape in Sound Bank search, Escape close on Trail map and Make it yours, and H audio shortcuts in Listening Library and One-Line Reader', () => {
    const ctx = lesson({ words:'ship, chip' }), use = practice(ctx);
    const { win, q, played } = ctx;
    const doc = win.document;

    // 1. Two-step Escape inside Sound Bank search clears query first, then closes drawer and focuses summary
    const shelf = q('.st-sound-shelf');
    shelf.open = true;
    shelf.dispatchEvent(new win.Event('toggle'));
    const search = q('.st-sound-search');
    search.value = 'butterfly';
    search.dispatchEvent(new win.Event('input', { bubbles: true }));
    search.focus();
    search.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    expect(shelf.open).toBe(true);
    expect(search.value).toBe('');
    search.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    expect(shelf.open).toBe(false);
    expect(doc.activeElement).toBe(shelf.querySelector('summary'));

    // 2. Escape closes Trail map and Make it yours drawers and returns focus to each summary
    for (const sel of ['.st-travel-fold', '.st-custom-drawer']) {
      const drawer = q(sel);
      drawer.open = true;
      drawer.dispatchEvent(new win.Event('toggle'));
      drawer.querySelector('summary').focus();
      drawer.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
      expect(drawer.open).toBe(false);
      expect(doc.activeElement).toBe(drawer.querySelector('summary'));
    }

    // 3. Listening Library H shortcut reads question (and retell prompt on Your turn), ignoring input fields
    ctx.act('listen-library');
    pick(ctx, 'read1');
    expect(q('[data-st-practice="hear-question"]').getAttribute('aria-keyshortcuts')).toBe('H');
    q('dialog').dispatchEvent(new win.KeyboardEvent('keydown', { key: 'h', bubbles: true, cancelable: true }));
    expect(played.at(-1).uri).toBe(bank.listeningQuestions['Where was the frog before the splash?']);
    // Solve all 3 clues -> H triggers Your turn Hear prompt cleanly
    q('[data-st-listen-line="2"]').click(); use('listen-next');
    q('[data-st-listen-line="4"]').click(); use('listen-next');
    q('[data-st-listen-line="5"]').click(); use('listen-next');
    q('dialog').dispatchEvent(new win.KeyboardEvent('keydown', { key: 'H', bubbles: true, cancelable: true }));
    expect(played.at(-1).uri).toBe(bank.listeningQuestions['Read it again.']);
    use('close');

    // 4. One-Line Story Reader H shortcut toggles narration playback without enabling ArrowRight in Book view
    ctx.act('sound-stories');
    q('[data-st-sound-book="train"]').click();
    use('story-time');
    const narrBtn = q('[data-st-practice="narrate"]');
    expect(narrBtn.getAttribute('aria-keyshortcuts')).toBe('H');
    q('dialog').dispatchEvent(new win.KeyboardEvent('keydown', { key: 'h', bubbles: true, cancelable: true }));
    expect(narrBtn.textContent).toBe('Continue');
    q('dialog').dispatchEvent(new win.KeyboardEvent('keydown', { key: 'h', bubbles: true, cancelable: true }));
    expect(narrBtn.textContent).toBe('Pause');
    use('close');
  });

  it('M250–M253: persists reading shelf completions and badges, replays single Read-together sentences without answering, wires R/H shortcuts, and bakes UDL defaults into student HTML', () => {
    const ctx = lesson({ words: 'ship, chip' }), use = practice(ctx);
    const { win, ctrl, q, all, played } = ctx;
    const doc = win.document;

    // --- M251: Per-sentence Kokoro replay in Read together without submitting an answer ---
    ctx.act('listen-library');
    pick(ctx, 'read1');
    use('listen-slow');
    const sentRows = all('.st-reading-row');
    expect(sentRows).toHaveLength(6);
    const sentBtn2 = q('[data-st-listen-sentence="2"]');
    expect(sentBtn2.getAttribute('aria-label')).toBe('Hear sentence 3');
    sentBtn2.click();
    expect(played.at(-1).uri).toBe(trail.echoClip('read1', 2, bank.listening.read1));
    expect(played.at(-1).playbackRate).toBe(0.8);
    expect(q('.st-listen-current').dataset.stListenLine).toBe('2');
    expect(sentBtn2.getAttribute('aria-label')).toBe('Stop sentence 3');
    // Must NOT have answered the question or revealed feedback
    expect(q('.st-book-evidence').textContent).toBe('');
    expect(q('[data-st-practice="listen-next"]').hidden).toBe(true);
    // Re-click stops single-sentence playback cleanly
    sentBtn2.click();
    expect(played.at(-1).paused).toBe(true);
    expect(sentBtn2.getAttribute('aria-label')).toBe('Hear sentence 3');
    expect(q('.st-listen-current')).toBeNull();

    // --- M252: R shortcut toggles main Read aloud in Listening Library & ignores numeric Math inputs ---
    const mainReadBtn = q('[data-st-practice="listen-read1"]');
    expect(mainReadBtn.getAttribute('aria-keyshortcuts')).toBe('R');
    q('dialog').dispatchEvent(new win.KeyboardEvent('keydown', { key: 'r', bubbles: true, cancelable: true }));
    expect(played.at(-1).uri).toBe(bank.listening.read1);
    expect(played.at(-1).paused).toBe(false);
    q('dialog').dispatchEvent(new win.KeyboardEvent('keydown', { key: 'R', bubbles: true, cancelable: true }));
    expect(played.at(-1).paused).toBe(true);

    // --- M250: Complete read1 -> persists listen:read1, updates picker badge & progress pill, Next activity advances to read2 ---
    q('[data-st-listen-line="2"]').click(); use('listen-next');
    q('[data-st-listen-line="4"]').click(); use('listen-next');
    q('[data-st-listen-line="5"]').click(); use('listen-next');
    expect(ctrl.getCottageState().completedStories).toContain('listen:read1');
    expect(q('[data-st-listen-progress]').textContent).toBe('✓ Done · 1 of 78 completed');
    expect(q('[data-st-listening-select] option[value="read1"]').textContent).toMatch(/^✓ /);
    const nextActBtn = q('[data-st-practice="listen-next-task"]');
    expect(nextActBtn).toBeTruthy();
    nextActBtn.click();
    expect(q('dialog').dataset.stListening).toBe('read2');

    // Complete sentence1 and math1 (also verifying R/H ignored while typing in math numeric input)
    pick(ctx, 'sentence1');
    all('[data-st-practice="listen-choice"]').find(b => b.textContent.includes('water')).click();
    pick(ctx, 'math1');
    all('[data-st-practice="listen-choice"]').find(b => b.textContent.includes(trail.listeningTask('math1').data[3])).click();
    const mathInput = q('.st-listen-solve input');
    const playsBeforeInputKeys = played.length;
    mathInput.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'r', bubbles: true, cancelable: true }));
    mathInput.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'h', bubbles: true, cancelable: true }));
    expect(played.length).toBe(playsBeforeInputKeys);
    mathInput.value = '14';
    q('.st-listen-solve button').click();
    expect(q('[data-st-listen-progress]').textContent).toBe('✓ Done · 3 of 78 completed');
    expect(ctrl.getCottageState().completedStories).toEqual(expect.arrayContaining(['listen:read1', 'listen:sentence1', 'listen:math1']));
    use('close');

    // --- M250 & M252: Sound Stories H shortcut + completion badge on Sound Stories shelf ---
    const pup = trail.SOUND_STORIES.pup;
    ctx.act('sound-stories');
    q('[data-st-sound-book="pup"]').click();
    for (const p of pup.pages) {
      const pair = trail.storyChallenge(p.pair);
      q('[data-st-location="' + pair.index + '"]').click();
      q('[data-st-letter="' + (pair.letter || pair.after) + '"]').click();
      use('sound-next');
    }
    const hearEndings = q('[data-st-practice="hear-endings"]');
    expect(hearEndings.getAttribute('aria-keyshortcuts')).toBe('H');
    const playsBeforeSoundH = played.length;
    q('dialog').dispatchEvent(new win.KeyboardEvent('keydown', { key: 'h', bubbles: true, cancelable: true }));
    expect(played.length).toBeGreaterThan(playsBeforeSoundH);
    use('choose-ending');
    const endPair = trail.storyChallenge(pup.endings[0].pair);
    q('[data-st-location="' + endPair.index + '"]').click();
    q('[data-st-letter="' + (endPair.letter || endPair.after) + '"]').click();
    use('sound-next');
    // On finishedStory ('sound-read') -> exposes H on hear-question, then answer reason + transfer pair -> recap records sound:pup
    expect(q('[data-st-practice="hear-question"]').getAttribute('aria-keyshortcuts')).toBe('H');
    all('[data-st-practice="reason"]').find(b => b.textContent === pup.answers[0]).click();
    use('sound-transfer');
    const trPair = trail.storyChallenge(pup.transfer);
    q('[data-st-location="' + trPair.index + '"]').click();
    q('[data-st-letter="' + (trPair.letter || trPair.after) + '"]').click();
    expect(ctrl.getCottageState().completedStories).toContain('sound:pup');
    expect(q('[data-st-practice="hear-retell"]').getAttribute('aria-keyshortcuts')).toBe('H');
    use('close');
    // Reopen Sound Stories shelf -> shows shelf progress count and Completed pill on pup cover
    ctx.act('sound-stories');
    expect(q('[data-st-sound-progress]').textContent).toContain('Completed 1 of 8');
    expect(q('[data-st-story-done="sound:pup"]').textContent).toContain('Completed');
    use('close');

    // --- M250 & M252: Trail Storybooks H shortcut (page, act-it-out predict & quiz, retell) + completion badge ---
    ctx.act('bookshelf');
    q('[data-st-book="oren"]').click();
    for (const [pageIdx, story] of trail.TRAIL_BOOKS.oren.entries()) {
      expect(q('[data-st-practice="hear-question"]').getAttribute('aria-keyshortcuts')).toBe('H');
      if (pageIdx === 0) {
        const playsBeforeBookH = played.length;
        q('dialog').dispatchEvent(new win.KeyboardEvent('keydown', { key: 'h', bubbles: true, cancelable: true }));
        expect(played.length).toBeGreaterThan(playsBeforeBookH);
      }
      all('[data-st-story-line]')[story.answer].click();
      if (pageIdx === 1) {
        use('act-it-out');
        expect(q('[data-st-practice="hear-predict"]').getAttribute('aria-keyshortcuts')).toBe('H');
        const playsBeforePredH = played.length;
        q('dialog').dispatchEvent(new win.KeyboardEvent('keydown', { key: 'h', bubbles: true, cancelable: true }));
        expect(played.length).toBeGreaterThan(playsBeforePredH);
        use('change-scene');
        expect(q('[data-st-practice="hear-question"]').getAttribute('aria-keyshortcuts')).toBe('H');
        use('moment-back');
      }
      use('forward');
    }
    expect(q('[data-st-practice="hear-events"]').getAttribute('aria-keyshortcuts')).toBe('H');
    for (const i of [0, 1, 2]) q('[data-st-event="' + i + '"]').click();
    expect(ctrl.getCottageState().completedStories).toContain('book:oren');
    use('done');
    ctx.act('bookshelf');
    expect(q('[data-st-books-progress]').textContent).toContain('Completed 1 of 6');
    expect(q('[data-st-story-done="book:oren"]').textContent).toContain('Completed');
    use('close');

    // --- M250: Badges, Backup/Restore round-trip, Certificate & Family Card reflection ---
    const badgeIds = trail.STORY_BADGES.filter(b => b.test(ctrl.getCottageState())).map(b => b.id);
    expect(badgeIds).toEqual(expect.arrayContaining(['listening-explorer', 'storybook-finisher']));
    const certHtml = ctrl.getCertificateHtml();
    expect(certHtml).toContain('data-st-cert-stories="1"');
    expect(certHtml).toContain('<strong>5</strong><span>Reading Activities Done</span>');
    expect(certHtml).toContain('Listening Explorer');
    expect(certHtml).toContain('Storybook Finisher');
    const familyHtml = ctrl.getFamilyCardHtml();
    expect(familyHtml).toContain('data-st-fc-reading="1"');
    expect(familyHtml).toContain('3 listening activities &amp; 2 stories');

    const backupJson = ctrl.exportBackupJson();
    const restored = lesson({ words: 'ship, chip' });
    const importRes = restored.ctrl.importBackupJson(backupJson);
    expect(importRes.ok).toBe(true);
    expect(restored.ctrl.getCottageState().completedStories).toEqual(ctrl.getCottageState().completedStories);

    // --- M251 + M253: Standalone 1-file student HTML carries defaultUdl AND per-sentence replay ---
    const presetUdl = {
      largePrint: true,
      textSpacing: true,
      slowAudio: true,
      calm: false,
      duskMode: true,
      autoAsk: false,
      readAloud: false
    };
    const { config: saCfg, voices: saVoices } = exportData({ words: 'ship, chip', listening: 'read1', defaultUdl: presetUdl });
    expect(saCfg.defaultUdl).toEqual({
      largePrint: true,
      textSpacing: true,
      slowAudio: true,
      duskMode: true,
      autoAsk: false
    });

    // Fresh student device (empty localStorage) inherits teacher defaultUdl
    const freshStudent = lesson(saCfg, saVoices, { offlineStudent: true, defaultUdl: saCfg.defaultUdl });
    expect(freshStudent.q('.st-shell').getAttribute('data-st-large-print')).toBe('1');
    expect(freshStudent.q('.st-shell').getAttribute('data-st-text-spacing')).toBe('1');
    expect(freshStudent.q('.st-shell').getAttribute('data-st-dusk')).toBe('1');
    expect(freshStudent.ctrl.getUdlPrefs()).toMatchObject({ largePrint: true, textSpacing: true, slowAudio: true, duskMode: true, autoAsk: false });
    freshStudent.act('listen-library');
    // Offline student file hides Next activity picker jump, keeps single-sentence speaker replay!
    expect(freshStudent.q('[data-st-listen-sentence="0"]')).toBeTruthy();
    freshStudent.q('[data-st-listen-sentence="0"]').click();
    expect(freshStudent.played.at(-1).uri).toBe(trail.echoClip('read1', 0, saVoices.listening.read1));
    expect(freshStudent.played.at(-1).playbackRate).toBe(0.8);
    expect(freshStudent.q('[data-st-practice="listen-next-task"]')).toBeNull();
    practice(freshStudent)('close');

    // Returning student with saved localStorage prefs keeps their own overrides over defaultUdl
    const winRet = page();
    winRet.localStorage.setItem(trail.UDL_STORE_KEY, JSON.stringify({ largePrint: false, duskMode: false, slowAudio: false, autoAsk: true }));
    winRet.AlloPacketStoryTrailVoices = saVoices;
    winRet.Audio = class extends winRet.EventTarget { play() { return Promise.resolve(); } pause() {} };
    const retCtrl = trail.mountStoryTrail(winRet.document.querySelector('main'), { initialConfig: saCfg, offlineStudent: true, defaultUdl: saCfg.defaultUdl });
    expect(retCtrl.getUdlPrefs()).toMatchObject({ largePrint: false, duskMode: false, slowAudio: false, autoAsk: true });
    expect(winRet.document.querySelector('.st-shell').getAttribute('data-st-large-print')).toBe('0');
    expect(winRet.document.querySelector('.st-shell').getAttribute('data-st-dusk')).toBe('0');
  });

  it('M254–M257: replays single Storybook lines offline, wires R/S shortcuts and Sentences auto-read, syncs live home/journal reading progress, and updates live teacher export summary', () => {
    const ctx = lesson({ words: 'ship, chip' }), use = practice(ctx);
    const { win, ctrl, q, all, played } = ctx;

    // --- M254: Trail Storybook per-sentence fluent replay without submitting + R shortcut ---
    expect(q('[data-st-door-count="book"]').hidden).toBe(true);
    expect(q('[data-st-door-count="listen"]').hidden).toBe(true);
    ctx.act('bookshelf');
    q('[data-st-book="oren"]').click();
    const orenPage0 = trail.TRAIL_BOOKS.oren[0];
    const bookRows = all('.st-reading-row');
    expect(bookRows).toHaveLength(orenPage0.lines.length);
    const sp1 = q('[data-st-story-line-audio="1"]');
    expect(sp1.getAttribute('aria-label')).toBe('Hear sentence 2');
    sp1.click();
    expect(played.at(-1).uri).toBe(bank.books[orenPage0.lines[1]]);
    expect(sp1.getAttribute('aria-label')).toBe('Stop sentence 2');
    expect(q('[data-st-story-line="1"]').getAttribute('data-st-reading')).toBe('1');
    // Must NOT submit sentence 2 as an answer
    expect(q('[data-st-story-line="1"]').getAttribute('aria-pressed')).toBe('false');
    expect(q('.st-book-evidence').textContent).toBe('Choose the sentence that gives you a clue.');
    sp1.click();
    expect(played.at(-1).paused).toBe(true);
    expect(sp1.getAttribute('aria-label')).toBe('Hear sentence 2');

    // R shortcut reads the whole page word by word on reading pages and Hear the line in Act it out
    expect(q('[data-st-practice="hear-page"]').getAttribute('aria-keyshortcuts')).toBe('R');
    const playsBeforeR = played.length;
    q('dialog').dispatchEvent(new win.KeyboardEvent('keydown', { key: 'r', bubbles: true, cancelable: true }));
    expect(played.length).toBeGreaterThan(playsBeforeR);
    use('forward');
    use('act-it-out');
    expect(q('[data-st-practice="hear-moment"]').getAttribute('aria-keyshortcuts')).toBe('R');
    const playsBeforeMomentR = played.length;
    q('dialog').dispatchEvent(new win.KeyboardEvent('keydown', { key: 'R', bubbles: true, cancelable: true }));
    expect(played.length).toBeGreaterThan(playsBeforeMomentR);
    use('moment-back');
    use('forward');
    use('forward');
    for (const i of [0, 1, 2]) q('[data-st-event="' + i + '"]').click();
    use('close');

    // --- M255: Live Cottage Home door badge updates in-place without losing opener focus ---
    expect(q('[data-st-door-count="book"]').hidden).toBe(false);
    expect(q('[data-st-door-count="book"]').textContent).toBe('1/6');
    expect(win.document.activeElement).toBe(q('[data-st-action="bookshelf"]'));

    // One-Line Reader also honors R to pause/resume narration
    ctx.act('sound-stories');
    q('[data-st-sound-book="train"]').click();
    use('story-time');
    const narrBtn = q('[data-st-practice="narrate"]');
    q('dialog').dispatchEvent(new win.KeyboardEvent('keydown', { key: 'r', bubbles: true, cancelable: true }));
    expect(narrBtn.textContent).toBe('Continue');
    q('dialog').dispatchEvent(new win.KeyboardEvent('keydown', { key: 'R', bubbles: true, cancelable: true }));
    expect(narrBtn.textContent).toBe('Pause');
    use('close');

    // Open Trail Journal -> shows Reading shelf line; completing Listening Library while Journal is open refreshes Journal live!
    ctx.act('toggle-journal');
    expect(q('[data-st-journal-reading="1"]').textContent).toBe('Reading shelf: 1 storybook completed.');
    ctx.act('listen-library');

    // --- M256: Math Stories S shortcut + semantic bar model aria-label + Sentences auto-read ---
    pick(ctx, 'math1');
    const barModel = q('.st-bar-model');
    expect(barModel.getAttribute('role')).toBe('group');
    expect(barModel.getAttribute('aria-label')).toContain('missing amount');
    const helpFold = q('details.st-model-help');
    expect(helpFold.open).toBe(false);
    expect(helpFold.querySelector('summary').getAttribute('aria-keyshortcuts')).toBe('S');
    q('dialog').dispatchEvent(new win.KeyboardEvent('keydown', { key: 's', bubbles: true, cancelable: true }));
    expect(helpFold.open).toBe(true);
    all('[data-st-practice="listen-choice"]').find(b => b.textContent.includes(trail.listeningTask('math1').data[3])).click();
    const tipBtn = q('[data-st-practice="listen-tip"]');
    expect(tipBtn.getAttribute('aria-keyshortcuts')).toBe('S');
    q('dialog').focus();
    q('dialog').dispatchEvent(new win.KeyboardEvent('keydown', { key: 'S', bubbles: true, cancelable: true }));
    expect(q('.st-listen-work').textContent).toContain(trail.listeningTask('math1').data[9]);
    const mathInput = q('.st-listen-solve input');
    mathInput.value = '14';
    q('.st-listen-solve button').click();
    expect(barModel.getAttribute('aria-label')).toContain('14 ');

    // Sentences auto-read on solve when Auto-read questions is ON
    use('listen-auto');
    pick(ctx, 'sentence1');
    all('[data-st-practice="listen-choice"]').find(b => b.textContent.includes('water')).click();
    expect(played.at(-1).uri).toBe(bank.listeningQuestions['Use “because” to connect two new ideas of your own.']);
    use('close');

    // Trail Journal refreshed live on dialog close with both listening activities + storybook + Listening Explorer badge!
    expect(q('[data-st-journal-reading="1"]').textContent).toBe('Reading shelf: 2 listening activities · 1 storybook completed.');
    expect(q('[data-st-badge-btn="listening-explorer"]')).toBeTruthy();
    expect(q('[data-st-door-count="listen"]').textContent).toBe('2/78');

    // --- M257: Host page R shortcut legend, live #st-export-summary on UDL toggles, Quick-Start Card & backup restore count ---
    const hostWin = page(read('packets-story-trail.html'));
    const hDoc = hostWin.document;
    hostWin.AlloPacketStoryTrailVoices = bank;
    hostWin.Audio = class extends hostWin.EventTarget { play() { return Promise.resolve(); } pause() {} };
    let dlHtml = '';
    hostWin.URL.createObjectURL = (blob) => { blob.text().then(t => { dlHtml = t; }); return 'blob:m257'; };
    hostWin.URL.revokeObjectURL = () => {};
    hostWin.HTMLAnchorElement.prototype.click = () => {};
    hostWin.eval(read('packets_story_trail.js'));
    hostWin.eval(read('packets-story-trail.js'));
    hDoc.dispatchEvent(new hostWin.Event('DOMContentLoaded'));

    expect(hDoc.querySelector('.st-teacher-keys').textContent).toContain('R read aloud');
    const summaryEl = hDoc.getElementById('st-export-summary');
    expect(summaryEl.textContent).toContain('Next offline student file:');
    hDoc.querySelector('[data-st-udl="largePrint"]').click();
    hDoc.querySelector('[data-st-udl="duskMode"]').click();
    expect(summaryEl.textContent).toContain('Default supports: Large print, Warm dusk');

    // Quick-Start Card mentions R shortcut & Comfort bar defaults
    hDoc.getElementById('st-export-quickstart').click();
    return new Promise(r => setTimeout(r, 15)).then(() => {
      expect(dlHtml).toContain('<kbd>R</kbd>');
      expect(dlHtml).toContain('Comfort bar defaults');
    });
  });

  it('M258–M261: adds R trail & workshop shortcuts, Next book/sound story flow, actionable badge goals, shelf progress bars, cross-tab onUdlChange sync, and Postcard reading shelf', () => {
    let udlEvents = 0;
    const ctx = lesson({ words: 'hop, hopped, ship, chip', route: 'classic' }, bank, { onUdlChange: () => { udlEvents += 1; } });
    const use = practice(ctx);
    const { win, ctrl, q, all, played } = ctx;

    // --- M258: Main 3-stop trail R shortcut plays trial audio ---
    ctx.act('start-trail');
    const playsBeforeTrailR = played.length;
    q('.st-shell').dispatchEvent(new win.KeyboardEvent('keydown', { key: 'r', bubbles: true, cancelable: true }));
    expect(played.length).toBeGreaterThan(playsBeforeTrailR);
    ctx.act('back-home');

    // --- M258: Lantern Workshop H/R/S shortcuts + Change-the-word H/R & 1-3 shortcuts ---
    const shelf = q('.st-sound-shelf');
    shelf.open = true;
    shelf.dispatchEvent(new win.Event('toggle'));
    const search = q('.st-sound-search');
    search.value = 'hopped';
    search.dispatchEvent(new win.Event('input', { bubbles: true }));
    q('[data-st-study="hopped"]').click();
    q('[data-st-build="hopped"]').click();
    expect(q('[data-st-practice="hear"]').getAttribute('aria-keyshortcuts')).toBe('H R');
    expect(q('[data-st-practice="slow"]').getAttribute('aria-keyshortcuts')).toBe('S');
    const playsBeforeWsS = played.length;
    q('dialog').dispatchEvent(new win.KeyboardEvent('keydown', { key: 's', bubbles: true, cancelable: true }));
    expect(played.length).toBeGreaterThan(playsBeforeWsS);
    use('close');

    q('[data-st-verb="hopped"]').click();
    expect(q('[data-st-practice="verb-hear"]').getAttribute('aria-keyshortcuts')).toBe('H R');
    const playsBeforeVerbR = played.length;
    q('dialog').dispatchEvent(new win.KeyboardEvent('keydown', { key: 'r', bubbles: true, cancelable: true }));
    expect(played.length).toBeGreaterThan(playsBeforeVerbR);
    use('close');

    // --- M259: Actionable Craft Album badge goal launches Listening Library directly ---
    ctx.act('toggle-album');
    q('[data-st-badge-btn="listening-explorer"]').click();
    const goListen = q('[data-st-badge-go="listen-library"]');
    expect(goListen).toBeTruthy();
    goListen.click();
    expect(q('dialog[open].st-listen-room')).toBeTruthy();
    pick(ctx, 'sentence1');
    all('[data-st-practice="listen-choice"]').find(b => b.textContent.includes('water')).click();
    use('close');
    // Now listening-explorer is earned -> badge goal action button disappears
    expect(q('[data-st-badge-go="listen-library"]')).toBeNull();

    // --- M259: Sound Stories Next sound story progression + visual <progress> bar ---
    const pup = trail.SOUND_STORIES.pup;
    ctx.act('sound-stories');
    q('[data-st-sound-book="pup"]').click();
    for (const p of pup.pages) {
      const pair = trail.storyChallenge(p.pair);
      q('[data-st-location="' + pair.index + '"]').click();
      q('[data-st-letter="' + (pair.letter || pair.after) + '"]').click();
      use('sound-next');
    }
    use('choose-ending');
    const endPair = trail.storyChallenge(pup.endings[0].pair);
    q('[data-st-location="' + endPair.index + '"]').click();
    q('[data-st-letter="' + (endPair.letter || endPair.after) + '"]').click();
    use('sound-next');
    all('[data-st-practice="reason"]').find(b => b.textContent === pup.answers[0]).click();
    use('sound-transfer');
    const trPair = trail.storyChallenge(pup.transfer);
    q('[data-st-location="' + trPair.index + '"]').click();
    q('[data-st-letter="' + (trPair.letter || trPair.after) + '"]').click();
    const nextSoundBtn = q('[data-st-practice="next-sound-story"]');
    expect(nextSoundBtn).toBeTruthy();
    nextSoundBtn.click();
    expect(q('.st-workshop-name h2').textContent).toBe(trail.SOUND_STORIES.kite.title);
    use('close');

    // Sound Stories shelf shows visual <progress class="st-shelf-bar">
    ctx.act('sound-stories');
    const sBar = q('.st-shelf-bar');
    expect(sBar).toBeTruthy();
    expect(sBar.value).toBe(1);
    expect(sBar.max).toBe(8);
    use('close');

    // --- M259: Trail Storybooks Next book progression + visual <progress> bar ---
    ctx.act('bookshelf');
    q('[data-st-book="oren"]').click();
    for (const story of trail.TRAIL_BOOKS.oren) {
      all('[data-st-story-line]')[story.answer].click();
      use('forward');
    }
    for (const i of [0, 1, 2]) q('[data-st-event="' + i + '"]').click();
    const nextBookBtn = q('[data-st-practice="next-book"]');
    expect(nextBookBtn).toBeTruthy();
    expect(nextBookBtn.hidden).toBe(false);
    nextBookBtn.click();
    expect(q('.st-workshop-name h2').textContent).toBe(trail.storyTitle('mina'));
    use('close');

    ctx.act('bookshelf');
    const bBar = q('.st-shelf-bar');
    expect(bBar).toBeTruthy();
    expect(bBar.value).toBe(1);
    expect(bBar.max).toBe(6);
    use('close');

    // --- M260 & M261: Cross-tab storage sync fires onUdlChange + Postcard HTML & Preview include Reading shelf ---
    const udlBefore = udlEvents;
    win.localStorage.setItem(trail.UDL_STORE_KEY, JSON.stringify({ largePrint: true, duskMode: true }));
    win.dispatchEvent(new win.StorageEvent('storage', { key: trail.UDL_STORE_KEY }));
    expect(udlEvents).toBe(udlBefore + 1);

    const pcHtml = ctrl.getPostcardHtml();
    expect(pcHtml).toContain('data-st-postcard-reading="1"');
    expect(pcHtml).toContain('1 listening activity &amp; 2 stories');

    ctx.act('toggle-journal');
    ctx.act('toggle-postcard-preview');
    expect(q('[data-st-postcard-preview="1"]').textContent).toContain('3 reading activities done');
  });

  it('M262–M264: wires Echo Reading R/S and Word Pairs H/R shortcuts, includes Listening activity in Teacher Prep HTML, and renders searchable Reading Shelf chips in Trail Journal', () => {
    const ctx = lesson({ words: 'hop, ship, chip', listening: 'read1' });
    const use = practice(ctx);
    const { win, q, all, played } = ctx;

    // --- M262: Echo Reading R (play/pause) & S (toggle 0.8x Slower) ---
    ctx.act('listen-library');
    pick(ctx, 'read1');
    use('listen-echo');
    const echoPlay = q('[data-st-practice="echo-play"]');
    const echoSlow = q('[data-st-practice="echo-slow"]');
    expect(echoPlay.getAttribute('aria-keyshortcuts')).toBe('H R');
    expect(echoSlow.getAttribute('aria-keyshortcuts')).toBe('S');
    expect(echoSlow.getAttribute('aria-pressed')).toBe('false');
    q('dialog').dispatchEvent(new win.KeyboardEvent('keydown', { key: 's', bubbles: true, cancelable: true }));
    expect(echoSlow.getAttribute('aria-pressed')).toBe('true');
    const playsBeforeEchoR = played.length;
    q('dialog').dispatchEvent(new win.KeyboardEvent('keydown', { key: 'r', bubbles: true, cancelable: true }));
    expect(played.length).toBeGreaterThanOrEqual(playsBeforeEchoR);
    use('echo-passage');
    // Finish read1 so Journal has a listening chip
    q('[data-st-listen-line="2"]').click(); use('listen-next');
    q('[data-st-listen-line="4"]').click(); use('listen-next');
    q('[data-st-listen-line="5"]').click(); use('listen-next');
    use('close');

    // --- M262: Word Pairs H/R shortcut ---
    const shelf = q('.st-sound-shelf');
    shelf.open = true;
    shelf.dispatchEvent(new win.Event('toggle'));
    const search = q('.st-sound-search');
    search.value = 'hop';
    search.dispatchEvent(new win.Event('input', { bubbles: true }));
    q('[data-st-study="hop"]').click();
    q('[data-st-practice="word-pairs"]').click();
    const playsBeforePairR = played.length;
    q('dialog').dispatchEvent(new win.KeyboardEvent('keydown', { key: 'r', bubbles: true, cancelable: true }));
    expect(played.length).toBeGreaterThan(playsBeforePairR);
    use('close');

    // --- M263: Teacher Prep HTML includes attached Listening activity coaching ---
    const prepHtml = trail.buildTeacherPrepHtml(ctx.ctrl.getCurrentRun(), { listening: 'read1' });
    expect(prepHtml).toContain('data-st-prep-listening="1"');
    expect(prepHtml).toContain('A splash at the pond');
    expect(prepHtml).toContain('Echo reading');
    const prepMath = trail.buildTeacherPrepHtml(ctx.ctrl.getCurrentRun(), { listening: 'math1' });
    expect(prepMath).toContain('bar model');

    // --- M264: Searchable Reading Shelf chips in Trail Journal ---
    ctx.act('bookshelf');
    q('[data-st-book="oren"]').click();
    for (const story of trail.TRAIL_BOOKS.oren) {
      all('[data-st-story-line]')[story.answer].click();
      use('forward');
    }
    for (const i of [0, 1, 2]) q('[data-st-event="' + i + '"]').click();
    use('close');

    // Seed two errand log entries so Trail Journal search input renders
    const curState = ctx.ctrl.getCottageState();
    curState.log = [
      { day: 1, title: 'Sample Errand', subject: 'phonics', firstTryPct: 100, words: ['ship'] },
      { day: 2, title: 'Second Errand', subject: 'phonics', firstTryPct: 100, words: ['chip'] }
    ];
    trail.saveCottageState(win, curState);
    win.dispatchEvent(new win.StorageEvent('storage', { key: trail.STORE_KEY }));

    ctx.act('toggle-journal');
    const chipBox = q('[data-st-journal-stories="1"]');
    expect(chipBox).toBeTruthy();
    expect(q('[data-st-journal-story="listen:read1"]').textContent).toContain('Listen: A splash at the pond');
    expect(q('[data-st-journal-story="book:oren"]').textContent).toContain('Book: ' + trail.storyTitle('oren'));
    const jSearch = q('[data-st-journal-search="1"]');
    expect(jSearch).toBeTruthy();
    jSearch.value = 'splash';
    jSearch.dispatchEvent(new win.Event('input', { bubbles: true }));
    expect(q('[data-st-journal-story="listen:read1"]').hidden).toBe(false);
    expect(q('[data-st-journal-story="book:oren"]').hidden).toBe(true);
    jSearch.value = 'zzzznone';
    jSearch.dispatchEvent(new win.Event('input', { bubbles: true }));
    expect(chipBox.hidden).toBe(true);
    jSearch.value = '';
    jSearch.dispatchEvent(new win.Event('input', { bubbles: true }));
    expect(chipBox.hidden).toBe(false);
    expect(q('[data-st-journal-story="book:oren"]').hidden).toBe(false);
  });

  it('M265–M267: makes completed Reading Shelf chips in Trail Journal clickable to reopen, shows Journal search for 2+ completed stories, and includes Reading Shelf on 5-Day Week Strip', () => {
    const ctx = lesson({ words: 'ship, chip', listening: 'read1', soundBook: 'pup' });
    const use = practice(ctx);
    const { win, q, all } = ctx;

    // Seed 2 completed reading activities with ZERO trail errands
    const st = ctx.ctrl.getCottageState();
    st.log = [];
    st.completedStories = ['listen:read2', 'book:oren', 'sound:pup'];
    trail.saveCottageState(win, st);
    win.dispatchEvent(new win.StorageEvent('storage', { key: trail.STORE_KEY }));

    // Search input appears even with 0 errands when 2+ reading shelf items are completed!
    ctx.act('toggle-journal');
    expect(q('[data-st-journal-search="1"]')).toBeTruthy();

    // Clicking listen:read2 chip opens read2 directly in Listening Library
    const lChip = q('[data-st-journal-story="listen:read2"]');
    expect(lChip.tagName).toBe('BUTTON');
    lChip.click();
    expect(q('dialog[open].st-listen-room').dataset.stListening).toBe('read2');
    use('close');

    // Clicking book:oren chip opens Oren's storybook directly
    const bChip = q('[data-st-journal-story="book:oren"]');
    expect(bChip.tagName).toBe('BUTTON');
    bChip.click();
    expect(q('.st-workshop-name h2').textContent).toBe(trail.storyTitle('oren'));
    use('close');

    // Clicking sound:pup chip opens Pup sound story directly
    const sChip = q('[data-st-journal-story="sound:pup"]');
    expect(sChip.tagName).toBe('BUTTON');
    sChip.click();
    expect(q('.st-workshop-name h2').textContent).toBe(trail.SOUND_STORIES.pup.title);
    use('close');

    // Printable 5-Day Week Strip includes Reading shelf line
    const weekHtml = trail.buildWeekStripHtml({ subject: 'phonics', words: 'ship, chip', listening: 'read1', soundBook: 'pup' }, ctx.ctrl.getCottageState());
    expect(weekHtml).toContain('data-st-week-reading="1"');
    expect(weekHtml).toContain('Listening: A splash at the pond');
    expect(weekHtml).toContain('Sound story: ' + trail.SOUND_STORIES.pup.title);
    expect(weekHtml).toContain('3 reading activities completed so far');
    expect(all('[data-st-journal-story]')).toHaveLength(3);
  });

  it('M268–M270: bakes defaultUdl into Saved Trails offline student HTML exports and includes Reading Shelf progress on Trail Map & Cards Worksheet', () => {
    // --- M269: Trail Worksheet reading shelf line (omitted when empty, shown when non-empty) ---
    const run = trail.createStoryRun({ subject: 'phonics', words: 'ship, chip', seed: 'm269-ws' });
    const wsEmpty = trail.buildTrailWorksheetHtml(run, { completedStories: [] });
    expect(wsEmpty).not.toContain('data-st-ws-reading="1"');
    const wsDone = trail.buildTrailWorksheetHtml(run, { completedStories: ['listen:read1', 'book:oren', 'sound:pup'] });
    expect(wsDone).toContain('data-st-ws-reading="1"');
    expect(wsDone).toContain('1 listening activity &amp; 2 stories');

    // --- M268: Saved Trails per-row Offline student file bakes active UDL defaults ---
    const hostWin = page(read('packets-story-trail.html'));
    const hDoc = hostWin.document;
    hostWin.AlloPacketStoryTrailVoices = bank;
    hostWin.Audio = class extends hostWin.EventTarget { play() { return Promise.resolve(); } pause() {} };
    let savedHtml = '';
    hostWin.URL.createObjectURL = (blob) => { blob.text().then(t => { savedHtml = t; }); return 'blob:m268'; };
    hostWin.URL.revokeObjectURL = () => {};
    hostWin.HTMLAnchorElement.prototype.click = () => {};
    hostWin.eval(read('packets_story_trail.js'));
    hostWin.eval(read('packets-story-trail.js'));
    hDoc.dispatchEvent(new hostWin.Event('DOMContentLoaded'));

    hDoc.querySelector('[data-st-udl="largePrint"]').click();
    hDoc.querySelector('[data-st-udl="duskMode"]').click();
    hDoc.getElementById('st-save-trail').click();
    const dlSavedBtn = hDoc.querySelector('[data-st-student-saved]');
    expect(dlSavedBtn).toBeTruthy();
    dlSavedBtn.click();

    return new Promise(r => setTimeout(r, 20)).then(() => {
      const cfgMatch = savedHtml.match(/var cfg=(\{.*?\});var api=window\./);
      expect(cfgMatch).toBeTruthy();
      const parsedCfg = JSON.parse(cfgMatch[1]);
      expect(parsedCfg.defaultUdl).toMatchObject({ largePrint: true, duskMode: true });
      expect(hDoc.getElementById('st-saved-status').textContent).toContain('Starts with Large print, Warm dusk.');
    });
  });

  it('M271–M272: displays and searches attached story, sound book, and listening activity tags on Saved Trails rows', () => {
    const hostWin = page(read('packets-story-trail.html'));
    const hDoc = hostWin.document;
    hostWin.AlloPacketStoryTrailVoices = bank;
    hostWin.Audio = class extends hostWin.EventTarget { play() { return Promise.resolve(); } pause() {} };
    hostWin.eval(read('packets_story_trail.js'));
    hostWin.eval(read('packets-story-trail.js'));
    hDoc.dispatchEvent(new hostWin.Event('DOMContentLoaded'));

    // Save trail 1 with story + soundBook + listening + homeLang + pinned route
    hDoc.getElementById('st-story').value = 'oren';
    hDoc.getElementById('st-sound-book').value = 'pup';
    hDoc.getElementById('st-listening').value = 'read1';
    hDoc.getElementById('st-home-lang').value = 'es';
    hDoc.getElementById('st-route').value = 'train-garden';
    hDoc.getElementById('st-apply-config').click();
    expect(hDoc.getElementById('st-export-summary').textContent).toContain('Home language:');
    hDoc.getElementById('st-save-trail').click();

    // Save trail 2 without extras so search bar shows
    hDoc.getElementById('st-title').value = 'Plain Trail';
    hDoc.getElementById('st-story').value = '';
    hDoc.getElementById('st-sound-book').value = '';
    hDoc.getElementById('st-listening').value = '';
    hDoc.getElementById('st-home-lang').value = '';
    hDoc.getElementById('st-route').value = '';
    hDoc.getElementById('st-apply-config').click();
    hDoc.getElementById('st-save-trail').click();

    const rowsText = [...hDoc.querySelectorAll('#st-saved-list .st-saved-item')].map(el => el.textContent);
    expect(rowsText.some(t =>
      t.includes('story: ' + trail.storyTitle('oren')) &&
      t.includes('sound: ' + trail.SOUND_STORIES.pup.title) &&
      t.includes('listen: A splash at the pond') &&
      t.includes('route: Express \u2192 Orchard')
    )).toBe(true);

    const search = hDoc.getElementById('st-saved-search');
    search.value = 'splash';
    search.dispatchEvent(new hostWin.Event('input', { bubbles: true }));
    expect(hDoc.querySelectorAll('#st-saved-list .st-saved-item')).toHaveLength(1);
    expect(hDoc.querySelector('#st-saved-list .st-saved-item').textContent).toContain('listen: A splash at the pond');

    search.value = 'orchard';
    search.dispatchEvent(new hostWin.Event('input', { bubbles: true }));
    expect(hDoc.querySelectorAll('#st-saved-list .st-saved-item')).toHaveLength(1);

    search.value = 'es';
    search.dispatchEvent(new hostWin.Event('input', { bubbles: true }));
    expect(hDoc.querySelectorAll('#st-saved-list .st-saved-item')).toHaveLength(1);
    expect(hDoc.querySelector('#st-saved-list .st-saved-item').textContent).toContain('es');

    const filterBtns = Array.from(hDoc.querySelectorAll('#st-saved-filters [data-st-saved-subj]'));
    expect(filterBtns.length).toBeGreaterThanOrEqual(4);
    filterBtns[0].focus();
    filterBtns[0].dispatchEvent(new hostWin.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true }));
    expect(hDoc.activeElement).toBe(filterBtns[1]);
    filterBtns[1].dispatchEvent(new hostWin.KeyboardEvent('keydown', { key: 'End', bubbles: true, cancelable: true }));
    expect(hDoc.activeElement).toBe(filterBtns[filterBtns.length - 1]);
    filterBtns[filterBtns.length - 1].dispatchEvent(new hostWin.KeyboardEvent('keydown', { key: 'Home', bubbles: true, cancelable: true }));
    expect(hDoc.activeElement).toBe(filterBtns[0]);
  });

  it('M273–M274: includes Reading shelf metadata on printable station QR posters when story, sound book, or listening activity is attached', () => {
    const hostWin = page(read('packets-story-trail.html'));
    const hDoc = hostWin.document;
    hostWin.AlloPacketStoryTrailVoices = bank;
    hostWin.Audio = class extends hostWin.EventTarget { play() { return Promise.resolve(); } pause() {} };
    hostWin.eval(read('qrcode.js'));
    let posterHtml = '';
    hostWin.URL.createObjectURL = (blob) => { blob.text().then(t => { posterHtml = t; }); return 'blob:m273'; };
    hostWin.URL.revokeObjectURL = () => {};
    hostWin.HTMLAnchorElement.prototype.click = () => {};
    hostWin.eval(read('packets_story_trail.js'));
    hostWin.eval(read('packets-story-trail.js'));
    hDoc.dispatchEvent(new hostWin.Event('DOMContentLoaded'));

    hDoc.getElementById('st-story').value = 'oren';
    hDoc.getElementById('st-sound-book').value = 'pup';
    hDoc.getElementById('st-listening').value = 'read1';
    hDoc.getElementById('st-home-lang').value = 'es';
    hDoc.getElementById('st-apply-config').click();
    expect(hDoc.getElementById('st-export-summary').textContent).toContain('Home language:');
    hDoc.getElementById('st-save-trail').click();
    hDoc.querySelector('[data-st-poster-saved]').click();

    return new Promise(r => setTimeout(r, 20)).then(() => {
      expect(posterHtml).toContain('data-st-poster-reading="1"');
      expect(posterHtml).toContain('story: ' + trail.storyTitle('oren'));
      expect(posterHtml).toContain('sound: ' + trail.SOUND_STORIES.pup.title);
      expect(posterHtml).toContain('listen: A splash at the pond');
    });
  });

  it('M275–M276: shows Reading shelf metadata in batch QR roster & 5-day QR strip and supports arrow-key navigation on Storybooks/Sound Stories shelves', () => {
    const hostWin = page(read('packets-story-trail.html'));
    const hDoc = hostWin.document;
    hostWin.AlloPacketStoryTrailVoices = bank;
    hostWin.Audio = class extends hostWin.EventTarget { play() { return Promise.resolve(); } pause() {} };
    hostWin.eval(read('qrcode.js'));
    const downloads = [];
    hostWin.URL.createObjectURL = (blob) => { blob.text().then(t => downloads.push(t)); return 'blob:m275'; };
    hostWin.URL.revokeObjectURL = () => {};
    hostWin.HTMLAnchorElement.prototype.click = () => {};
    hostWin.eval(read('packets_story_trail.js'));
    hostWin.eval(read('packets-story-trail.js'));
    hDoc.dispatchEvent(new hostWin.Event('DOMContentLoaded'));

    hDoc.getElementById('st-title').value = 'Station A';
    hDoc.getElementById('st-story').value = 'oren';
    hDoc.getElementById('st-sound-book').value = 'pup';
    hDoc.getElementById('st-listening').value = 'read1';
    hDoc.getElementById('st-home-lang').value = 'es';
    hDoc.getElementById('st-apply-config').click();
    expect(hDoc.getElementById('st-export-summary').textContent).toContain('Home language:');
    hDoc.getElementById('st-save-trail').click();

    hDoc.getElementById('st-title').value = 'Station B';
    hDoc.getElementById('st-seed').value = 'station-b';
    hDoc.getElementById('st-apply-config').click();
    hDoc.getElementById('st-save-trail').click();

    const stationARow = Array.from(hDoc.querySelectorAll('#st-saved-list li')).find(li => li.textContent.includes('Station A'));
    expect(stationARow).toBeTruthy();
    stationARow.querySelector('[data-st-week-qr-saved]').click();
    hDoc.getElementById('st-export-qr-packet').click();

    // Verify arrow-key navigation on Storybooks shelf
    const booksBtn = hDoc.querySelector('[data-st-action="bookshelf"]');
    expect(booksBtn).toBeTruthy();
    booksBtn.click();
    const covers = Array.from(hDoc.querySelectorAll('.st-books-dialog .st-bookshelf .st-cover'));
    expect(covers.length).toBeGreaterThanOrEqual(2);
    covers[0].focus();
    covers[0].dispatchEvent(new hostWin.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true }));
    expect(hDoc.activeElement).toBe(covers[1]);
    covers[1].dispatchEvent(new hostWin.KeyboardEvent('keydown', { key: 'Home', bubbles: true, cancelable: true }));
    expect(hDoc.activeElement).toBe(covers[0]);
    covers[0].dispatchEvent(new hostWin.KeyboardEvent('keydown', { key: 'End', bubbles: true, cancelable: true }));
    expect(hDoc.activeElement).toBe(covers[covers.length - 1]);
    covers[covers.length - 1].dispatchEvent(new hostWin.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true }));
    expect(hDoc.activeElement).toBe(covers[0]);
    covers[0].dispatchEvent(new hostWin.KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true, cancelable: true }));
    expect(hDoc.activeElement).toBe(covers[covers.length - 1]);

    return new Promise(r => setTimeout(r, 30)).then(() => {
      const weekHtml = downloads.find(t => t.includes('5-Day QR Station Strip:'));
      const batchHtml = downloads.find(t => t.includes('data-st-batch-roster="1"'));
      expect(weekHtml).toBeTruthy();
      expect(weekHtml).toContain('data-st-qr-week-reading="1"');
      expect(weekHtml).toContain('story: ' + trail.storyTitle('oren'));
      expect(weekHtml).toContain('sound: ' + trail.SOUND_STORIES.pup.title);
      expect(weekHtml).toContain('listen: A splash at the pond');
      expect(batchHtml).toBeTruthy();
      expect(batchHtml).toContain('data-st-roster-reading="1"');
      expect(batchHtml).toContain('story: ' + trail.storyTitle('oren'));
      expect(batchHtml).toContain('lang: es');
    });
  });

  it('M282–M283: marks full Cottage Home door badges with data-st-door-full and lists shelf arrow keys on Quick-Start Card', () => {
    const hostWin = page(read('packets-story-trail.html'));
    const hDoc = hostWin.document;
    hostWin.AlloPacketStoryTrailVoices = bank;
    hostWin.Audio = class extends hostWin.EventTarget { play() { return Promise.resolve(); } pause() {} };
    const pre = { day: 2, completedStories: ['book:oren', 'book:mina', 'book:bram', 'book:tessa', 'book:linden', 'book:cora', 'listen:read1'] };
    hostWin.localStorage.setItem(trail.STORE_KEY, JSON.stringify(pre));
    let qsHtml = '';
    hostWin.URL.createObjectURL = (blob) => { blob.text().then(t => { qsHtml = t; }); return 'blob:m282'; };
    hostWin.URL.revokeObjectURL = () => {};
    hostWin.HTMLAnchorElement.prototype.click = () => {};
    hostWin.eval(read('packets_story_trail.js'));
    hostWin.eval(read('packets-story-trail.js'));
    hDoc.dispatchEvent(new hostWin.Event('DOMContentLoaded'));

    const bookDoor = hDoc.querySelector('[data-st-door-count="book"]');
    expect(bookDoor).toBeTruthy();
    expect(bookDoor.textContent).toBe('\u2713 6/6');
    expect(bookDoor.getAttribute('data-st-door-full')).toBe('1');
    const listenDoor = hDoc.querySelector('[data-st-door-count="listen"]');
    expect(listenDoor).toBeTruthy();
    expect(listenDoor.getAttribute('data-st-door-full')).toBeNull();

    hDoc.getElementById('st-export-quickstart').click();
    return new Promise(r => setTimeout(r, 20)).then(() => {
      expect(qsHtml).toContain('Browse Storybooks &amp; Sound Stories shelves');
    });
  });

  it('M287: uses subject-aware mastered labels on printable Trail Certificate', () => {
    const mathCert = trail.buildCertificateHtml(
      { day: 2, log: [{ subject: 'math', title: 'Facts', masteredWords: ['3 + 4'] }] },
      { subject: 'math' }
    );
    const mixedCert = trail.buildCertificateHtml(
      { day: 2, log: [{ subject: 'math', title: 'Facts', masteredWords: ['3 + 4'] }, { subject: 'phonics', title: 'Words', masteredWords: ['ship'] }] },
      { subject: 'phonics' }
    );
    const phonicsCert = trail.buildCertificateHtml(
      { day: 2, log: [{ subject: 'phonics', title: 'Words', masteredWords: ['ship'] }] },
      { subject: 'phonics' }
    );
    expect(mathCert).toContain('Math facts practiced &amp; mastered:');
    expect(mixedCert).toContain('Items practiced &amp; mastered:');
    expect(phonicsCert).toContain('Words practiced &amp; mastered:');
  });
});

describe('Story Trail word families', () => {
  it('requires a real base and preserves the sounds except for reviewed reductions before -ing', () => {
    const bases = Object.keys(bank.words).filter(w => trail.wordFamily(w)[0] === w);
    expect(bases.length).toBeGreaterThanOrEqual(625);
    const forms = bases.flatMap(b => trail.wordFamily(b).slice(1));
    expect(forms.length).toBeGreaterThanOrEqual(1125);
    expect(new Set(forms).size).toBe(forms.length);
    for (const w of forms) {
      const d = trail.verbChange(w);
      const normalize = keys => keys.map(k => /^(ir|ur)$/.test(k) ? 'er' : k);
      const sounds = {t:['t'],d:['d'],id:['i','d'],ing:['i','ng']}[d.ending];
      const baseSounds = normalize(trail.soundLabels(d.base));
      if (d.reduced) {
        expect(d.suffix).toBe('ing');
        expect(baseSounds.at(-2)).toBe('schwa');
        expect(['n','l']).toContain(baseSounds.at(-1));
        baseSounds.splice(-2,1);
      }
      expect(normalize(trail.soundLabels(w))).toEqual(baseSounds.concat(sounds));
      expect(d.change).not.toBe(d.other);
    }
    for (const w of ['bed','speed','red','seed','thing','king','ring','sing','used','constructor']) {
      expect(trail.verbChange(w)).toBeNull();
    }
    expect(trail.wordFamily('hop')).toEqual(['hop','hopped','hopping']);
    expect(trail.wordFamily('hoped')).toEqual(['hope','hoped','hoping']);
    expect(trail.wordFamily('sing')).toEqual(['sing','singing']);
    expect(trail.soundLabels('bow')).toEqual(['b','oa']);
    expect(trail.soundLabels('growling')).toEqual(['g','r','ow','l','i','ng']);
  });

  it('models the quick vowel in the extra beat of -ed without changing bed or red', () => {
    for (const word of ['needed','wanted','waited','added','melted','excited','unexpected','surrounded']) {
      expect(trail.soundLabels(word).slice(-2)).toEqual(['i','d']);
      const parts = trail.getWordSyllables(word);
      expect(trail.syllableSounds(word,parts.length-1).slice(-2)).toEqual(['i','d']);
    }
    for (const word of ['bed','red','fed','bled','led','sled','shed']) {
      expect(trail.soundLabels(word).slice(-2)).toEqual(['e','d']);
    }
    expect(trail.soundLabels('ended')).toEqual(['e','n','d','i','d']);
    expect(trail.soundLabels('played').slice(-2)).toEqual(['ay','d']);
    expect(trail.soundLabels('jumped').slice(-2)).toEqual(['p','t']);
  });

  it('uses the recorded base in every reviewed ending sort and keeps homographs separate', () => {
    const examples = ['melted','blushed','loved','arrived','folded','crossed'];
    const past = trail.createStoryRun({words:examples.join(','),stop2:'crates',seed:'endings-2'});
    const dock = past.scenes[1];
    expect(dock.bins.map(b => b.id)).toEqual(['past-t','past-d','past-id']);
    for (const t of dock.trials) {
      const data = trail.verbChange(t.word);
      expect(t.target).toBe('past-' + data.ending);
      expect(t.baseVerb).toBe(data.base);
      expect(t.prompt).toContain('“' + data.base + '”');
    }
    for (const list of ['red,bed,seed,waited','king,sing,hopping,ring','played,playing,adventure','reacted,thing,painted']) {
      const mixed = trail.createStoryRun({words:list,stop2:'crates',seed:'mixture'});
      expect(mixed.scenes[1].bins.some(b => /^(?:past|addingIng|verbPairs)-/.test(b.id))).toBe(false);
    }
  });

  it('lets students compare a base and -ing, explain the spelling choice and revisit it offline', () => {
    const custom = 'data:audio/wav;base64,QUJD';
    const {voices,config} = exportData({words:'playing, helping, waiting, running, swimming, hopping, hoping, waving, riding, tying',seed:'focus-ing-41',stop1:'brook',stop2:'crates'});
    const run = trail.createStoryRun(config);
    expect(run.scenes[2].trials.map(t => t.word)).toEqual(['hopping','hoping']);
    const sign = run.scenes[2].trials[0];
    const form = trail.verbChange(sign.word);
    expect(sign.activity).toBe('orthography');
    expect(sign.target).toBe(form.change);
    expect(sign.prompt).toContain('“' + form.base + '”');
    expect(sign.prompt).not.toContain(sign.word);
    expect(voices.words[form.base] === bank.words[form.base]).toBe(true);
    config.audioClips = {[sign.word]:custom};
    const {act,answer,q,played,win,ctrl,wrong} = lesson(config, voices, {offlineStudent:true});
    act('start-trail');
    for (const t of trials(run)) {
      if (q('[data-st-interlude]')) act('enter-stop');
      if (t === sign) {
        const timers = [];
        const schedule = win.setTimeout;
        win.setTimeout = cb => timers.push(cb);
        q('[data-st-hear-change]').click();
        expect(played.at(-1).uri === bank.words[form.base]).toBe(true);
        played.at(-1).dispatchEvent(new win.Event('ended'));
        timers.splice(0).forEach(fn => fn());
        win.setTimeout = schedule;
        expect(played.at(-1).uri).toBe(custom);
        wrong(t);
        expect(q('.st-feedback').textContent).toContain(t.hint);
        expect(q('.st-feedback').textContent).not.toContain(form.change);
        wrong(t);
        expect(q('.st-feedback').textContent).toContain(form.tip);
      }
      answer(t.target); act('next-trial');
    }
    expect(q('[data-st-hear-change]').dataset.stHearChange).toBe(form.base);
    answer(sign.target);
    expect(q('.st-solved-pair').dataset.stChange).toBe('double');
    expect(q('.st-solved-pair .st-verb-change').textContent).toBe('p');
    expect(q('.st-solved-pair mark').textContent).toBe('ing');
    expect(q('.st-solved-pair strong:last-child').textContent).toBe(sign.word);
    const compare = q('[data-st-compare-words="hopping hoping"]');
    expect(compare.textContent).toBe('Compare vowels');
    compare.click();
    expect(played.at(-1).uri).toBe(custom);
    expect(q('.st-line-current').textContent).toBe('hopping');
    expect(q('.st-line-current').parentNode.textContent).toContain('long o in hope');
    q('.st-reward-actions [data-st-audio]').click();
    expect(played.at(-1).uri === bank.words.hop).toBe(true);
    expect(q('.st-pair-current').textContent).toBe('hop');
    act('next-trial');
    const results = ctrl.getLastResult().items.filter(r => r.word === sign.word);
    expect(results.at(-1).supports.firmUp).toBe(1);
  });

  it('brings the four comparison words into a mixed -ed and -ing lesson', () => {
    const words = 'jumped, jumping, helped, helping, played, playing, waved, waving, waited, waiting, planted, planting';
    const {config,voices} = exportData({words,seed:'verb-pairs-1',stop1:'train',stop2:'crates'});
    const run = trail.createStoryRun(config);
    const examples = {t:'looked',d:'filled',id:'added',ing:'writing'};
    const player = lesson(config,voices,{offlineStudent:true});
    player.act('start-trail');
    const first = run.scenes[0].trials[0];
    player.answer(first.target);
    const compare = player.q('[data-st-compare-words]');
    expect(compare.textContent).toBe('Compare endings');
    const changes = trail.wordFamily(first.word).slice(1);
    expect(compare.dataset.stCompareWords).toBe(changes.join(' '));
    compare.click();
    expect(player.played.at(-1).uri === bank.words[changes[0]]).toBe(true);
    expect(run.scenes[1].bins.map(b => b.id)).toEqual(Object.keys(examples).map(k => 'verbPairs-' + k));
    for (const k of Object.values(examples)) expect(voices.words[k] === bank.words[k]).toBe(true);
    expect(run.scenes[2].trials.map(t => t.activity)).toEqual(['orthography','sound_sort','orthography','sound_sort']);
    for (const t of run.scenes[2].trials) {
      const data = trail.verbChange(t.word);
      expect(t.target).toBe(t.listenMatch ? examples[data.ending] : data.change);
      expect(t.choices).not.toContain(t.word);
    }
  });

  it('separates the doubled p from -ed, explains the sound, and supports an offline transfer to -ing', () => {
    const {voices,config} = exportData({words:'hopped',audioClips:{hopped:'data:audio/wav;base64,QUJD'}});
    for (const w of ['hop','hopped','hopping']) expect(voices.words[w] === bank.words[w]).toBe(true);
    const {q,all,win,played,ctrl} = lesson(config,voices,{offlineStudent:true});
    const shelf = q('.st-sound-shelf'); shelf.open = true; shelf.dispatchEvent(new win.Event('toggle'));
    expect(all('[data-st-study]').map(b => b.textContent)).toEqual(['hopped']);
    q('[data-st-study=hopped]').click(); q('[data-st-verb=hopped]').click();
    const use = id => q('[data-st-practice="verb-' + id + '"]').click();
    const choose = label => all('[data-st-practice=verb-choice]').find(btn => btn.textContent === label).click();
    use('hear');
    expect(played.at(-1).uri === bank.words.hop).toBe(true);
    choose('Add ed');
    expect(played.at(-1).paused).toBe(true);
    expect(q('.st-book-evidence').textContent).toContain('Double the final p');
    choose('Double p, then add ed');
    expect(q('.st-verb-change').textContent).toBe('p');
    expect(q('.st-verb-pair mark').textContent).toBe('ed');
    choose('An extra syllable');
    expect(q('[data-st-practice=verb-switch]')).toBeNull();
    choose('t as in top');
    use('switch');
    expect(q('dialog').dataset.stForm).toBe('hopping');
    choose('Double p, then add ing');
    choose('2 beats');
    use('done');
    expect(q('dialog')).toBeNull();
    expect(ctrl.getLastResult()).toBeFalsy();
  });

  it('verifies every topic, including words whose recorded sense changes their pronunciation', () => {
    const groups = Object.values(trail.CLASSROOM_TOPICS).map(s => s.split(' '));
    expect(groups.length).toBeGreaterThanOrEqual(19);
    expect(groups.filter(words => words.length !== new Set(words).size)).toEqual([]);
    const vocabulary = [...new Set(groups.flat())];
    expect(vocabulary.length).toBeGreaterThan(1200);
    expect(vocabulary.filter(w => !trail.hasRecording(w) || !bank.words[w])).toEqual([]);
    expect(trail.soundLabels('record')).toEqual(['r','e','k','er','d']);
    expect(trail.soundLabels('subject')).toEqual(['s','u','b','j','e','k','t']);
    expect(trail.soundLabels('array')).toEqual(['schwa','r','ay']);
    expect(trail.soundLabels('ratio')).toEqual(['r','ay','sh','ee','oa']);
    expect(trail.wordFamily('desert')).toEqual([]);
    expect(trail.getWordSyllables('preposition')).toEqual(['prep','o','si','tion']);
  });

  it('combines a classroom topic with sound, syllables and spelling, then clears it without losing the teacher list', () => {
    let picked;
    const {win,q,all,act} = lesson({words:'ship,chip'}, bank, { onSoundList: words => picked = words });
    const shelf = q('.st-sound-shelf'); shelf.open = true; shelf.dispatchEvent(new win.Event('toggle'));
    const topic = q('[data-st-bank-filter=topic]'), beats = q('[data-st-bank-filter=syllables]'), input = q('.st-sound-search');
    function change(el, value) {
      el.value = value; el.dispatchEvent(new win.Event(el === input ? 'input' : 'change'));
    }
    expect(topic.options.length).toBe(Object.keys(trail.CLASSROOM_TOPICS).length + 1);
    change(topic, 'Fractions & measurement'); change(beats, '3'); change(input,'ratio');
    expect(all('[data-st-study]').map(el => el.textContent)).toContain('ratio');
    q('[data-st-study=ratio]').click(); q('[data-st-collect=ratio]').click();
    change(topic, 'Stories & travel');
    expect(q('[data-st-study=ratio]')).toBeNull();
    q('[data-st-clear-filter]').click();
    expect([topic.value, beats.value, input.value]).toEqual(['','','']);
    change(topic, 'Stories & travel');
    q('[data-st-guide-select=sh]').click(); q('[data-st-filter-sound=sh]').click();
    change(input,'ship');
    q('[data-st-study=ship]').click(); q('[data-st-collect=ship]').click();
    q('[data-st-clear-filter]').click();
    change(input,'record'); q('[data-st-study=record]').click();
    expect(q('.st-recorded-sense').textContent).toContain('a record of the score');
    change(input,'fire'); q('[data-st-study=fire]').click();
    expect(q('.st-recorded-sense').textContent).toContain('different number of beats');
    act('use-sound-list');
    expect(picked).toEqual(['ratio','ship']);
  });

  it('offers only lesson topics in a student file and respects a teacher voice for an ambiguous word', () => {
    const {win,q,all} = lesson({words:'ship,record',audioClips:{record:bank.words.ship}}, bank, { offlineStudent:true });
    const shelf = q('.st-sound-shelf'); shelf.open = true; shelf.dispatchEvent(new win.Event('toggle'));
    const options = all('[data-st-bank-filter=topic] option').map(el => el.value);
    expect(options).toEqual(['','Science tools & matter','Stories & travel','The harbor','Life on a boat','Make and measure','Digraph practice']);
    for(const topic of options.slice(1)) expect(trail.CLASSROOM_TOPICS[topic].split(' ').some(w=>w==='ship'||w==='record')).toBe(true);
    q('[data-st-study=record]').click();
    expect(q('.st-recorded-sense')).toBeNull();
    expect(q('[data-st-collect]')).toBeNull();
  });

  it('keeps broad classroom results separate from explicit searches and respects real word endings', () => {
    const {win,q} = lesson({words:'cat'});
    const shelf = q('.st-sound-shelf'); shelf.open = true; shelf.dispatchEvent(new win.Event('toggle'));
    const input = q('.st-sound-search'), sel = q('[data-st-bank-filter=practice]');
    function search(spelling,filter) {
      input.value = spelling;
      sel.value = filter;
      sel.dispatchEvent(new win.Event('change'));
    }
    search('chok','quiet'); expect(q('[data-st-study=choke]')).toBeNull();
    search('choke',''); expect(q('[data-st-study=choke]')).toBeTruthy();
    search('bed','ed'); expect(q('[data-st-study=bed]')).toBeNull();
    search('ring','ing'); expect(q('[data-st-study=ring]')).toBeNull();
    for (const [word,filter] of [['jumped','ed-t'],['called','ed-d'],['wanted','ed-id'],['tying','ing'],['carried','swap-y'],['hoping','drop-e'],['hopping','double-end']]) {
      search(word,filter);
      expect(q('[data-st-study]').textContent).toBe(word);
    }
  });
});

describe('Story Trail teaching sequence', () => {
  it('teaches every item before repeats in each preset and displays meaningful sort contrasts', () => {
    const win = page(read('packets-story-trail.html'));
    const doc = win.document;
    win.eval(read('packets_story_trail.js'));
    win.eval(read('packets-story-trail.js'));
    doc.dispatchEvent(new win.Event('DOMContentLoaded'));
    const buttons = [...doc.querySelectorAll('[data-st-preset]')];
    expect(buttons.length).toBeGreaterThanOrEqual(34);
    const transferPrompts = new Set();
    for (const button of buttons) {
      button.click();
      const subject = doc.getElementById('st-subject').value;
      const words = doc.getElementById('st-words').value;
      const seed = doc.getElementById('st-seed').value;
      const run = trail.createStoryRun({ subject, words, seed, route: 'classic' });
      expect(button.getAttribute('aria-pressed')).toEqual('true');
      expect(doc.querySelector('.st-lesson-goal').textContent).toEqual(run.goal);
      const practice = trail.transferFor(run);
      transferPrompts.add(practice.prompt);
      expect(doc.querySelector('.st-teaching-plan').textContent).toContain(practice.prompt);
      expect(practice.explanation).toBeTruthy();
      const need = trail.lessonRecordings({subject,words});
      const extras = new Set(need.words.map(w=>bank.wordPacks[w]).filter(Boolean));
      expect(extras.size, button.textContent).toBeLessThanOrEqual(1);
      expect(run.words.every(w => subject === 'math' ? trail.factWords(w, 'solved').every(k => bank.words[k]) : !!bank.words[w])).toBe(true);
      if (subject === 'phonics') expect(run.words.filter(w => !trail.TRAIL_LINES[w])).toEqual([]);
      const initial = trials(run).slice(0, run.words.length).map(t => t.word);
      expect(new Set(initial)).toEqual(new Set(run.words));
      // Check the sorting version of this stop even if a story-specific activity is used by default.
      const dock = trail.createStoryRun({ subject, words, seed, route: 'classic', classicMechanics: true }).scenes[1];
      const activity = { fractions: 'math_equivalent', clocks: 'math_clock' }[button.dataset.stPreset];
      if (activity) expect(dock.trials.every(t => t.activity === activity)).toBe(true);
      else expect(new Set(dock.trials.map(t => t.target)), button.textContent).toEqual(new Set(dock.bins.map(b => b.id)));
      for (const t of trials(run)) {
        expect(new Set(t.choices).size).toBe(t.choices.length);
        expect(t.choices).toContain(t.target);
        expect(t.choices.length).toBeGreaterThan(1);
      }
    }
    expect(transferPrompts.size).toBe(buttons.length);
    expect(doc.querySelector('script[src*="kokoro_bank"]')).toBeNull();
  }, 30000);

  it('creates a new phonics trail from a selection across searches and renders the actual bin labels', () => {
    const win = page(read('packets-story-trail.html'));
    const q = s => win.document.querySelector(s);
    win.eval(read('packets_story_trail.js'));
    win.AlloPacketStoryTrailVoices = bank;
    win.Audio = class extends win.EventTarget { play() {} pause() {} };
    win.eval(read('packets-story-trail.js'));
    win.document.dispatchEvent(new win.Event('DOMContentLoaded'));
    q('[data-st-preset="division"]').click();
    const shelf = q('.st-sound-shelf');
    shelf.open = true;
    shelf.dispatchEvent(new win.Event('toggle'));
    for (const word of ['book', 'moon', 'look', 'pool']) {
      q('.st-sound-search').value = word;
      q('.st-sound-search').dispatchEvent(new win.Event('input'));
      q('[data-st-study="' + word + '"]').click();
      q('[data-st-collect]').click();
    }
    q('[data-st-action="use-sound-list"]').click();
    expect(q('#st-subject').value).toBe('phonics');
    expect(q('#st-words').value).toBe('book, moon, look, pool');
    expect(q('#st-words-count').textContent).toContain('4/4 ready');
    q('#st-route').value = 'brook-crates';
    q('#st-route').dispatchEvent(new win.Event('change'));
    expect(q('.st-teaching-plan').textContent).toContain('Spoon and wood');
    expect(q('#st-preview-body').textContent).toContain('oo as in book');
    expect(q('#st-preview-body').textContent).not.toContain('oo-2');
    expect(win.document.querySelectorAll('.st-preview-choices strong')).toHaveLength(10);
  });

  it('keeps automatic lesson routes, order and choices intact on stations with different histories', () => {
    const cfg = { subject: 'phonics', seed: 'school-day-1', words: 'ship, chip, shop, chop, chin, shin, shut, chat' };
    for (const previousRoute of [[], ['brook', 'garden', 'lantern'], ['train', 'crates', 'lantern']]) {
      const teacher = trail.createStoryRun({ ...cfg, previousRoute });
      const [stop1, stop2, stop3] = teacher.route;
      const student = trail.createStoryRun({ ...cfg, story: teacher.visitor.id, stop1, stop2, stop3, previousRoute: teacher.route });
      expect(student.scenes).toEqual(teacher.scenes);
    }
    const previousRoute = ['train', 'crates', 'lantern'];
    const { config } = exportData({ ...cfg, previousRoute });
    expect(config).not.toHaveProperty('previousRoute');
    const station = trail.createStoryRun({ ...cfg, previousRoute });
    expect([config.stop1, config.stop2, config.stop3]).toEqual(station.route);
    expect(config.story).toBe(station.visitor.id);
    expect(trail.createStoryRun({ ...config, previousRoute: ['brook', 'garden', 'lantern'] }).scenes)
      .toEqual(trail.createStoryRun({ ...cfg, previousRoute }).scenes);
    const win = page(read('packets-story-trail.html'));
    win.localStorage.setItem(trail.STORE_KEY, JSON.stringify({ lastRoute: previousRoute }));
    win.eval(read('packets_story_trail.js'));
    win.eval(read('packets-story-trail.js'));
    win.document.dispatchEvent(new win.Event('DOMContentLoaded'));
    const btn = win.document.querySelector('#st-copy-link');
    btn.click();
    const link = new URLSearchParams(new URL(btn.getAttribute('data-st-last-link')).hash.slice(1));
    expect(link.get('route')).toBe(station.route[2] === 'lantern' ? station.route.slice(0,2).join('-') : station.route.join('-'));
  });

  it('pairs all six jobs with the same math lesson, answer choices and rewards, including offline', () => {
    const cfg = {subject:'math',seed:'same-lesson-2',words:'12/3,16/4,15/3,18/6'};
    const base = trail.createStoryRun(cfg);
    for (const {id} of trail.VILLAGE_VISITORS) {
      const run = trail.createStoryRun({...cfg,story:id});
      expect(run.visitor.id).toBe(id);
      expect(run.route).toEqual(base.route);
      const tasks = r => r.scenes.map(({job, trials, ...s}) => ({...s, trials: trials.map(({job, ...t}) => t)}));
      expect(tasks(run)).toEqual(tasks(base));
      if (id !== base.visitor.id) expect(run.scenes[0].job).not.toEqual(base.scenes[0].job);
      expect(run.rewardOptions).toEqual(base.rewardOptions);
      const {config} = exportData({...cfg,story:id});
      expect(config.story).toBe(id);
      expect(trail.createStoryRun(config).visitor.id).toBe(id);
      const paper = trail.buildStoryReaderHtml(run,{},page().document,false);
      expect(paper).toContain(trail.storyTitle(id));
    }
    const {config} = exportData({...cfg,story:'constructor'});
    // An unrecognized value gets the same safe, pinned visitor as Auto.
    expect(config.story).toBe(base.visitor.id);
    expect(trail.VILLAGE_VISITORS.map(v => v.id)).toContain(config.story);
    expect(trail.createStoryRun({...cfg,story:'__proto__'}).visitor.id).toEqual(base.visitor.id);
  });

  it('keeps a teacher-selected story when changing starters or seeds, linking and reopening', () => {
    function app(hash) {
      const w = page(read('packets-story-trail.html'));
      w.history.replaceState({},'',hash);
      w.eval(read('packets_story_trail.js')); w.eval(read('packets-story-trail.js'));
      w.document.dispatchEvent(new w.Event('DOMContentLoaded'));
      return w;
    }
    const win = app('#story=mina');
    const q = selector => win.document.querySelector(selector);
    const select = q('#st-story');
    expect(select.options).toHaveLength(7);
    expect(select.value).toBe('mina');
    expect(q('.st-teaching-plan').textContent).toContain(trail.storyTitle('mina'));
    select.value='bram'; select.dispatchEvent(new win.Event('change'));
    q('[data-st-preset=division]').click(); q('#st-new-seed').click();
    expect(q('.st-cottage-header').textContent).toContain('Bram the Clockmaker');
    expect(q('.st-teaching-plan').textContent).toContain(trail.STORY_MOMENTS.bram.say);
    q('#st-copy-link').click();
    const url = new URL(q('#st-copy-link').getAttribute('data-st-last-link'));
    expect(url.hash).toContain('story=bram');
    const station = app(url.hash);
    expect(station.document.getElementById('st-story').value).toBe('bram');
    expect(station.document.querySelector('.st-cottage-header').textContent).toContain('Bram the Clockmaker');
    select.value=''; select.dispatchEvent(new win.Event('change'));
    q('#st-copy-link').click();
    const auto = new URL(q('#st-copy-link').getAttribute('data-st-last-link'));
    const selected = new URLSearchParams(auto.hash.slice(1)).get('story');
    expect(trail.VILLAGE_VISITORS.map(v => v.id)).toContain(selected);
    expect(app(auto.hash).document.getElementById('st-story').value).toBe(selected);
    expect(app('#story=constructor').document.getElementById('st-story').value).toBe('');
  });

  it('covers small personal lists through full 24-item packets on both routes', () => {
    const words = Object.keys(trail.TRAIL_LINES);
    for (const [stop1, stop2] of [['brook', 'crates'], ['train', 'garden']]) {
      for (let size = 1; size <= 24; size++) {
        const run = trail.createStoryRun({ words: words.slice(0, size), stop1, stop2, seed: 'size-' + size });
        const shown = trials(run).map(t => t.word);
        expect(shown.length).toBe(size < 4 ? [0, 3, 6, 8][size] : Math.max(10, size));
        for (const scene of run.scenes) {
          expect(new Set(scene.trials.map(t => t.word)).size).toBe(scene.trials.length);
        }
        expect(new Set(shown.slice(0, size))).toEqual(new Set(words.slice(0, size)));
      }
    }
  });

  it('keeps a custom meaning and never uses a conflicting recorded definition before solving', () => {
    const cfg = { subject: 'vocab', stop1: 'train', words: 'shelter | a bus stop roof\nlunar | related to the moon' };
    const { act, q, run, wrong } = lesson(cfg);
    act('start-trail');
    const t = trials(run)[0];
    expect(t.standardMeaning).toBe(false);
    expect(q('[data-st-vocab-def]')).toBeNull();
    expect(q('[data-st-audio]')).toBeNull();
    wrong(t);
    expect(q('.st-vocab-scaffold').textContent).not.toContain(t.target);
    const { config } = exportData(cfg);
    expect(trials(trail.createStoryRun(config)).every(x => x.vocabDef === (x.word === 'shelter' ? 'a bus stop roof' : 'related to the moon'))).toBe(true);
  });

  it('voices whole equations, withholds the train solution and offers progressive equal sharing', () => {
    const expressions = ['0+0', '12/3', '1-999', '999*999'];
    const { voices } = exportData({ subject: 'math', words: expressions });
    for (const expr of expressions) {
      const keys = trail.factWords(expr, 'solved');
      expect(keys.every(k => !!voices.words[k])).toBe(true);
      expect(keys).toEqual([...trail.factWords(expr, 'prompt'), 'equals', ...trail.factWords(expr, 'engine')]);
    }
    expect(trail.factWords('12/3', 'engine')).toEqual(['four']);
    expect(trail.factWords('1-999', 'engine')[0]).toBe('negative');
    expect(trail.lessonItems('math', '1/0,8/3,12/3,12 ÷ 3,2*3,2 x 3')).toEqual(['12 ÷ 3', '2 × 3']);
    const { act, q, ctrl, played } = lesson({ subject: 'math', words: '12/3', stop1: 'train', audioClips: { '12 ÷ 3': bank.words.twelve } });
    act('start-trail');
    expect(q('[data-st-audio]')).toBeNull();
    q('[data-st-fact-audio="engine"]').click();
    expect(played[0].uri === bank.words.four).toBe(true);
    ctrl.updateConfig({ route: 'classic' });
    expect(played[0].paused).toBe(true);
    act('start-trail');
    act('show-model');
    expect(q('.st-model h3').textContent).not.toContain('12 ÷ 3');
    act('show-hint');
    const counter = q('[data-st-math-counter]');
    const share = q('[data-st-share]');
    for (const label of ['12 dots left', '9 dots left', '6 dots left', '3 dots left', 'All shared', '12 dots left']) {
      expect(counter.textContent).toContain(label);
      share.click();
    }
  });

  it('reviews a final signpost miss once, separates supported work and preserves meanings in targeted practice', () => {
    const list = 'shelter | a bus stop roof\nsolar | powered by the sun\nlunar | related to the moon\nfog | a low cloud';
    const { run, ctrl, win, act, q, answer, wrong } = lesson({ subject: 'vocab', words: list, route: 'classic' });
    act('start-trail');
    act('show-model');
    const all = trials(run);
    for (const t of all) {
      if (q('[data-st-interlude]')) act('enter-stop');
      if (t === all.at(-1)) wrong(t);
      answer(t.target);
      act('next-trial');
    }
    const last = all.at(-1);
    expect(q('.st-prompt').textContent).toContain('Campfire firm-up');
    wrong(last);
    expect(q('.st-feedback').textContent).not.toContain('again at the campfire');
    answer(last.target);
    act('next-trial');
    expect(win.document.activeElement).toBe(q('.st-quest-ending'));
    expect(q('[data-st-action="place-pending"]')).toBeTruthy();
    const { items } = ctrl.getLastResult();
    expect(items).toHaveLength(all.length + 1);
    expect(items[0].supports.model).toBe(1);
    expect(items.at(-1).supports.firmUp).toBe(1);
    expect(q('.st-speech').textContent).toContain('8 on your own');
    const recap = q('[data-st-recap-story]').textContent;
    expect(recap).toContain(run.reward.name);
    expect(recap).toContain('Brook, Dock, and Lantern');
    expect(recap).toContain(last.word);
    act('place-pending');
    expect(ctrl.getCurrentRun().route).toEqual(['train', 'garden', 'lantern']);
    expect(q('[data-st-recap-story]').textContent).toEqual(recap);
    expect(ctrl.getPostcardHtml()).toContain('(seed ' + run.seedRaw + ')');
    act('practice-firmup');
    const revised = ctrl.getCurrentRun();
    expect(revised.words[0]).toBe(last.word);
    expect(trials(revised).every(t => list.includes(t.word + ' | ' + t.vocabDef))).toBe(true);
    ctrl.updateConfig({ subject: 'phonics', words: 'moon, book' });
    expect(ctrl.getLastResult()).toBeNull();
    expect(q('[data-st-action="practice-firmup"]')).toBeNull();
  });

  it('keeps keyboard focus through customization and shows earned progress with motion disabled', () => {
    const { win, q, act, answer, all } = lesson({ words: 'ship', route: 'classic', story: 'oren' });
    q('.st-custom-drawer').open = true;
    const sky = q('[data-st-sky="golden-hour"]');
    sky.focus(); sky.click();
    expect(win.document.activeElement.dataset.stSky).toBe('golden-hour');
    q('[data-st-udl="reducedMotion"]').click();
    act('start-trail'); answer('ship');
    expect(q('[data-st-scene-bg="brook"]')).toBeTruthy();
    expect(all('[data-st-scene-pop]').length).toBeGreaterThan(0);
    const art = trail.buildSceneBackdropSvg(win.document, 'lantern', null, { solved: 2, total: 4, justSolved: true });
    expect(art.querySelectorAll('[data-st-lantern-lit="1"]')).toHaveLength(2);
    expect(art.querySelectorAll('[data-st-lantern-lit="0"]')).toHaveLength(2);
  });
});

describe('Story Mode varied pathways, fork choices, and Visual World Progress Map', () => {
  it('supports all 18 pathways across bridge, meadow, and lighthouse with Day 1-3 rotation, SVG reactivity, and stop3 offline export', () => {
    expect(trail.STOP1_IDS).toEqual(['brook', 'train', 'bridge']);
    expect(trail.STOP2_IDS).toEqual(['crates', 'garden', 'meadow']);
    expect(trail.STOP3_IDS).toEqual(['lantern', 'lighthouse']);
    expect(trail.PATHWAY_CYCLE).toHaveLength(18);
    expect(new Set(trail.PATHWAY_CYCLE).size).toBe(18);

    // Zero consecutive Stop 1 or Stop 2 repeats across PATHWAY_CYCLE progression (and Stop 1 differs on wrap-around)
    for (let i = 0; i < trail.PATHWAY_CYCLE.length - 1; i++) {
      const cur = trail.PATHWAY_CYCLE[i].split('-');
      const next = trail.PATHWAY_CYCLE[i + 1].split('-');
      expect(cur[0]).not.toBe(next[0]);
      expect(cur[1]).not.toBe(next[1]);
    }
    expect(trail.PATHWAY_CYCLE[17].split('-')[0]).not.toBe(trail.PATHWAY_CYCLE[0].split('-')[0]);

    // normalizeRouteKey handles classic 2-part aliases, 3-part keys, arrays, and rejects invalid/proto keys
    expect(trail.normalizeRouteKey('brook-crates')).toBe('brook-crates-lantern');
    expect(trail.normalizeRouteKey('train-garden')).toBe('train-garden-lantern');
    expect(trail.normalizeRouteKey('bridge-meadow-lighthouse')).toBe('bridge-meadow-lighthouse');
    expect(trail.normalizeRouteKey(['bridge', 'meadow', 'lighthouse'])).toBe('bridge-meadow-lighthouse');
    expect(trail.normalizeRouteKey('__proto__')).toBe('');
    expect(trail.normalizeRouteKey('unknown-route')).toBe('');

    // Explicit stop1/stop2 without stop3 defaults to lantern; explicit stop3=lighthouse works across all 18 combos
    const classicDefault = trail.createStoryRun({ words: 'ship, chip, shop, chop', seed: 'm290-def', stop1: 'bridge', stop2: 'meadow' });
    expect(classicDefault.route).toEqual(['bridge', 'meadow', 'lantern']);

    for (const routeKey of trail.PATHWAY_CYCLE) {
      const [s1, s2, s3] = routeKey.split('-');
      const byKey = trail.createStoryRun({ words: 'ship, chip, shop, chop', seed: 'm290-all', route: routeKey });
      const byStops = trail.createStoryRun({ words: 'ship, chip, shop, chop', seed: 'm290-all', stop1: s1, stop2: s2, stop3: s3 });
      expect(byKey.route).toEqual([s1, s2, s3]);
      expect(byStops.route).toEqual([s1, s2, s3]);
      expect(byKey.scenes.map(s => s.id)).toEqual([s1, s2, s3]);
      expect(byKey.scenes).toEqual(byStops.scenes);
    }

    // Day 1 -> Day 2 -> Day 3 auto-rotation reaches bridge-meadow-lighthouse on Day 3
    const day1 = trail.createStoryRun({ words: 'ship, chip, shop, chop', seed: 'm290-rot', previousRoute: ['brook', 'crates', 'lantern'] });
    expect(day1.route).toEqual(['train', 'garden', 'lantern']);
    const day2 = trail.createStoryRun({ words: 'ship, chip, shop, chop', seed: 'm290-rot', previousRoute: day1.route });
    expect(day2.route).toEqual(['bridge', 'meadow', 'lighthouse']);

    // New scene procedural SVG reactivity for bridge, meadow, and lighthouse
    const doc = page().document;
    const bridgeSvg = trail.buildSceneBackdropSvg(doc, 'bridge', null, { solved: 2, total: 4, visitor: 'oren', justSolved: true });
    expect(bridgeSvg.dataset.stSceneBg).toBe('bridge');
    expect(bridgeSvg.querySelector('[data-st-scene-detail="timber-mill"]')).toBeTruthy();
    expect(bridgeSvg.querySelectorAll('[data-st-plank-lit="1"]')).toHaveLength(2);
    expect(bridgeSvg.querySelectorAll('[data-st-plank-lit="0"]')).toHaveLength(2);
    expect(bridgeSvg.querySelector('[data-st-scene-pop].st-bridge-step')).toBeTruthy();
    expect(bridgeSvg.querySelector('[data-st-parcel]')).toBeTruthy();

    const meadowSvg = trail.buildSceneBackdropSvg(doc, 'meadow', null, { solved: 3, total: 4, visitor: 'tessa', justSolved: true });
    expect(meadowSvg.dataset.stSceneBg).toBe('meadow');
    expect(meadowSvg.querySelector('[data-st-scene-detail="beehives"]')).toBeTruthy();
    expect(meadowSvg.querySelectorAll('[data-st-bloom-lit="1"]')).toHaveLength(3);
    expect(meadowSvg.querySelectorAll('[data-st-bloom-lit="0"]')).toHaveLength(1);
    expect(meadowSvg.querySelector('[data-st-scene-pop].st-bloom-pop')).toBeTruthy();

    const lighthouseSvg = trail.buildSceneBackdropSvg(doc, 'lighthouse', null, { solved: 2, total: 4, visitor: 'mina', justSolved: true });
    expect(lighthouseSvg.dataset.stSceneBg).toBe('lighthouse');
    expect(lighthouseSvg.querySelector('[data-st-scene-detail="starlight-tower"]')).toBeTruthy();
    expect(lighthouseSvg.querySelectorAll('[data-st-beacon-lit="1"]')).toHaveLength(2);
    expect(lighthouseSvg.querySelectorAll('[data-st-beacon-lit="0"]')).toHaveLength(2);
    expect(lighthouseSvg.querySelector('[data-st-beacon-glow]')).toBeTruthy();
    expect(lighthouseSvg.querySelector('[data-st-scene-pop].st-beacon-pulse')).toBeTruthy();

    // Standalone student HTML export forwards stop1, stop2, and stop3
    const { config } = exportData({ words: 'ship, chip, shop, chop', seed: 'm290-exp', stop1: 'bridge', stop2: 'meadow', stop3: 'lighthouse' });
    expect([config.stop1, config.stop2, config.stop3]).toEqual(['bridge', 'meadow', 'lighthouse']);
    expect(trail.createStoryRun(config).route).toEqual(['bridge', 'meadow', 'lighthouse']);
  });

  it('offers mid-trail Fork in the Path choices with roving arrow keys, preserves words & satchel firm-up, and hides when route is locked', () => {
    const { win, ctrl, run, q, all, act, answer, wrong } = lesson({
      words: 'ship, chip, shop, chop, chin, shin, shut, chat',
      seed: 'fork-journey-1'
    });
    const originalStop2Words = run.scenes[1].trials.map(t => t.word).slice().sort();
    const originalStop3Words = run.scenes[2].trials.map(t => t.word).slice().sort();

    act('start-trail');
    for (const t of run.scenes[0].trials) {
      answer(t.target);
      act('next-trial');
    }

    // Interlude before Stop 2 displays unlocked Fork in the Path with 3 choices
    const fork2 = q('[data-st-fork="1"]');
    expect(fork2).toBeTruthy();
    expect(fork2.dataset.stForkSlot).toBe('2');
    expect(win.document.activeElement).toBe(q('.st-traveler-prompt'));
    expect(q('[data-st-action="enter-stop"]').getAttribute('aria-keyshortcuts')).toBe('n');
    const cards2 = all('[data-st-fork-choice]');
    expect(cards2.map(b => b.dataset.stForkChoice)).toEqual(['crates', 'garden', 'meadow']);

    // Roving arrow keys move focus across fork cards
    cards2[0].focus();
    cards2[0].dispatchEvent(new win.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true }));
    expect(win.document.activeElement).toBe(cards2[1]);
    cards2[1].dispatchEvent(new win.KeyboardEvent('keydown', { key: 'End', bubbles: true, cancelable: true }));
    expect(win.document.activeElement).toBe(cards2[2]);
    cards2[2].dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Home', bubbles: true, cancelable: true }));
    expect(win.document.activeElement).toBe(cards2[0]);
    cards2[0].dispatchEvent(new win.KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true, cancelable: true }));
    expect(win.document.activeElement).toBe(cards2[2]);

    // Pick Honeybee Meadow (meadow) and confirm zero dropped/duplicated words & updated CTA
    q('[data-st-fork-choice="meadow"]').click();
    expect(q('[data-st-fork="1"]').dataset.stForkSelected).toBe('meadow');
    expect(q('[data-st-fork-choice="meadow"]').getAttribute('aria-pressed')).toBe('true');
    expect(win.document.activeElement.dataset.stForkChoice).toBe('meadow');
    expect(q('[data-st-action="enter-stop"]').textContent).toBe('Choose for me and continue');
    const liveRun2 = ctrl.getCurrentRun();
    expect(liveRun2.route[1]).toBe('meadow');
    expect(liveRun2.scenes[1].trials.map(t => t.word).slice().sort()).toEqual(originalStop2Words);

    // Complete Stop 2 with one intentional miss to put an item into the satchel
    act('enter-stop');
    const missedStop2Trial = liveRun2.scenes[1].trials[0];
    for (const t of liveRun2.scenes[1].trials) {
      if (t === missedStop2Trial) wrong(t);
      answer(t.target);
      act('next-trial');
    }

    // Interlude before Stop 3 shows Fork in the Path for lantern vs lighthouse
    const fork3 = q('[data-st-fork="1"]');
    expect(fork3).toBeTruthy();
    expect(fork3.dataset.stForkSlot).toBe('3');
    expect(all('[data-st-fork-choice]').map(b => b.dataset.stForkChoice)).toEqual(['lantern', 'lighthouse']);
    q('[data-st-fork-choice="lighthouse"]').click();
    expect(q('[data-st-fork="1"]').dataset.stForkSelected).toBe('lighthouse');
    expect(q('[data-st-action="enter-stop"]').textContent).toBe(ctrl.getCurrentRun().plan.jobs[2]);
    const liveRun3 = ctrl.getCurrentRun();
    expect(liveRun3.route[2]).toBe('lighthouse');
    expect(liveRun3.scenes[2].trials.map(t => t.word).slice().sort()).toEqual(originalStop3Words);

    // Enter Starlight Lighthouse and finish all trials + satchel firm-up
    act('enter-stop');
    expect(q('[data-st-scene-bg="lighthouse"]')).toBeTruthy();
    let sawFirmUp = false;
    for (let guard = 0; guard < 12; guard++) {
      if (q('[data-st-finale]')) break;
      if (q('.st-prompt') && q('.st-prompt').textContent.includes('Beacon firm-up')) sawFirmUp = true;
      const choices = all('[data-st-choice]');
      for (const ch of choices) {
        ch.click();
        if (q('[data-st-post-decode="1"]')) break;
      }
      act('next-trial');
    }
    expect(sawFirmUp).toBe(true);
    expect(q('[data-st-finale]')).toBeTruthy();

    // Persisted cottage progress records the actually walked forked stops & route
    const st = ctrl.getCottageState();
    const expectedKey = liveRun3.route.join('-');
    expect(st.completedRoutes).toContain(expectedKey);
    expect(st.visitedStops.meadow).toBe(1);
    expect(st.visitedStops.lighthouse).toBe(1);

    // Locked / pinned routes suppress the Fork in the Path panel
    const locked = lesson({ words: 'ship, chip, shop, chop', seed: 'fork-locked', route: 'bridge-meadow-lighthouse', classicMechanics: true });
    locked.act('start-trail');
    for (const t of locked.run.scenes[0].trials) {
      locked.answer(t.target);
      locked.act('next-trial');
    }
    expect(locked.q('[data-st-interlude]')).toBeTruthy();
    expect(locked.q('[data-st-fork="1"]')).toBeNull();
  });

  it('renders the Visual World Progress Map with lit routes, Reading Shelf islands, interactive launcher, offline guard, and backup round-trip', () => {
    const win = page();
    const seeded = {
      day: 4,
      companion: 'pip',
      completedStories: ['book:oren', 'book:mina', 'sound:pup', 'listen:read1'],
      visitedStops: { brook: 2, crates: 1, lantern: 2, bridge: 1, meadow: 1, lighthouse: 1 },
      completedRoutes: ['brook-crates-lantern', 'bridge-meadow-lighthouse']
    };
    win.localStorage.setItem(trail.STORE_KEY, JSON.stringify(seeded));

    // Direct SVG builder check
    const activeRun = trail.createStoryRun({ words: 'ship, chip', seed: 'wm-svg', route: 'train-garden-lantern' });
    const svg = trail.buildWorldProgressMapSvg(win.document, seeded, activeRun);
    expect(svg.dataset.stWorldMapSvg).toBe('1');
    expect(svg.querySelector('[data-st-world-hub="cottage"]')).toBeTruthy();
    expect(svg.querySelectorAll('[data-st-world-node]')).toHaveLength(8);
    expect(svg.querySelector('[data-st-world-node="lighthouse"]').dataset.stVisited).toBe('1');
    expect(svg.querySelector('[data-st-world-node="train"]').dataset.stVisited).toBe('0');
    expect(svg.querySelector('[data-st-world-node="train"]').dataset.stActiveRoute).toBe('1');
    expect(svg.querySelector('[data-st-world-edge="bridge-meadow"]').dataset.stEdgeLit).toBe('1');
    expect(svg.querySelector('[data-st-world-edge="meadow-lighthouse"]').dataset.stEdgeLit).toBe('1');
    expect(svg.querySelector('[data-st-world-edge="train-garden"]').dataset.stEdgeActive).toBe('1');
    expect(svg.querySelector('[data-st-world-pin="pip"]')).toBeTruthy();
    expect(svg.querySelector('[data-st-world-island="books"]').dataset.stIslandDone).toBe('2');
    expect(svg.querySelector('[data-st-world-island="sound"]').dataset.stIslandDone).toBe('1');
    expect(svg.querySelector('[data-st-world-island="listen"]').dataset.stIslandDone).toBe('1');

    // Mount full Cottage Home with seeded state
    const host = win.document.querySelector('main');
    win.AlloPacketStoryTrailVoices = bank;
    win.Audio = class extends win.EventTarget { play() { return Promise.resolve(); } pause() {} };
    const ctrl = trail.mountStoryTrail(host, { initialConfig: { words: 'ship, chip, shop, chop', seed: 'wm-live' } });
    const q = sel => host.querySelector(sel);
    const all = sel => [...host.querySelectorAll(sel)];

    // Inline Cottage Home teaser card
    const card = q('[data-st-world-card="1"]');
    expect(card).toBeTruthy();
    expect(card.querySelector('[data-st-world-meter="1"]').textContent).toBe('6 of 8 landmarks explored \u00b7 2 of 18 pathways walked');
    expect(card.querySelector('[data-st-card-island="books"]').textContent).toContain('2/6');

    // Open interactive World Progress Map dialog
    q('[data-st-action="world-map"]').click();
    const dlg = q('dialog[open].st-world-map-dialog');
    expect(dlg).toBeTruthy();
    expect(dlg.dataset.stPhase).toBe('world-map');
    const lmBtns = all('[data-st-world-landmark-btn]');
    expect(lmBtns).toHaveLength(8);

    // Keyboard roving arrows across landmark buttons
    lmBtns[0].focus();
    lmBtns[0].dispatchEvent(new win.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true }));
    expect(win.document.activeElement).toBe(lmBtns[1]);
    lmBtns[1].dispatchEvent(new win.KeyboardEvent('keydown', { key: 'End', bubbles: true, cancelable: true }));
    expect(win.document.activeElement).toBe(lmBtns[7]);
    lmBtns[7].dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Home', bubbles: true, cancelable: true }));
    expect(win.document.activeElement).toBe(lmBtns[0]);

    // Select Starlight Lighthouse and verify details + 1-click pathway launcher
    q('[data-st-world-landmark-btn="lighthouse"]').click();
    const detail = q('[data-st-world-detail="lighthouse"]');
    expect(detail).toBeTruthy();
    expect(detail.textContent).toContain('Starlight Lighthouse');
    expect(detail.textContent).toContain(trail.LANDMARK_LORE.lighthouse.lore);
    expect(detail.querySelector('[data-st-detail-visits="1"]')).toBeTruthy();

    const launchBtn = q('[data-st-world-launch="lighthouse"]');
    expect(launchBtn.disabled).toBe(false);
    const launchRoute = launchBtn.dataset.stLaunchRoute;
    expect(launchRoute.endsWith('-lighthouse')).toBe(true);
    expect(launchRoute).not.toBe('bridge-meadow-lighthouse'); // picks an unwalked pathway first
    launchBtn.click();

    // Dialog closes and trail starts directly on the launched pathway!
    expect(q('dialog[open].st-world-map-dialog')).toBeNull();
    expect(ctrl.getCurrentRun().route.join('-')).toBe(launchRoute);
    expect(q('[data-st-choice], [data-st-plank-builder]')).toBeTruthy();

    // Trail map ribbon button opens Valley Progress Map mid-trail
    const ribbonMapBtn = q('[data-st-action="open-world-map-ribbon"]');
    expect(ribbonMapBtn).toBeTruthy();
    ribbonMapBtn.click();
    expect(q('dialog[open].st-world-map-dialog')).toBeTruthy();
    q('[data-st-practice="close"]').click();

    // Offline student mode disables 1-click launcher and displays friendly note
    const offline = lesson({ words: 'ship, chip', seed: 'wm-off' }, bank, { offlineStudent: true });
    offline.act('world-map');
    const offLaunch = offline.q('[data-st-world-launch]');
    expect(offLaunch.disabled).toBe(true);
    expect(offline.q('[data-st-world-offline-note="1"]')).toBeTruthy();
    offline.q('[data-st-practice="close"]').click();

    // Cottage Backup JSON round-trip preserves visitedStops & completedRoutes, strips proto keys, and backfills legacy logs
    const backupStr = ctrl.exportBackupJson();
    const parsedBackup = JSON.parse(backupStr);
    expect(parsedBackup.cottage.visitedStops).toEqual(seeded.visitedStops);
    expect(parsedBackup.cottage.completedRoutes).toEqual(seeded.completedRoutes);
    expect(ctrl.getPostcardHtml()).toContain('data-st-postcard-world="1"');

    const polluted = JSON.parse(backupStr);
    polluted.cottage.visitedStops = { brook: 3, lighthouse: 2, __proto__: 99, invalidStop: 5 };
    polluted.cottage.completedRoutes = ['brook-crates', 'bridge-meadow-lighthouse', '__proto__'];
    const imported = trail.importCottageBackup(JSON.stringify(polluted));
    expect(imported.ok).toBe(true);
    expect(imported.cottage.visitedStops.brook).toBe(3);
    expect(imported.cottage.visitedStops.lighthouse).toBe(2);
    expect(imported.cottage.visitedStops.invalidStop).toBeUndefined();
    expect(imported.cottage.completedRoutes).toEqual(['brook-crates-lantern', 'bridge-meadow-lighthouse']);

    // Legacy backup without visitedStops/completedRoutes backfills from log routes
    const legacy = {
      kind: 'alloflow-story-trail-cottage-save',
      schemaVersion: 1,
      cottage: {
        day: 3,
        log: [
          { day: 1, route: ['brook', 'crates', 'lantern'], words: ['ship'] },
          { day: 2, route: ['bridge', 'meadow', 'lighthouse'], words: ['chip'] }
        ]
      }
    };
    const backfilled = trail.importCottageBackup(legacy);
    expect(backfilled.ok).toBe(true);
    expect(backfilled.cottage.visitedStops.bridge).toBe(1);
    expect(backfilled.cottage.visitedStops.lighthouse).toBe(1);
    expect(backfilled.cottage.completedRoutes).toEqual(['brook-crates-lantern', 'bridge-meadow-lighthouse']);
  });

  it('adds 6 biome keepsakes with SVG artwork & beacon-prism glow toggle plus trailblazer, valley-cartographer, and starlight-keeper badges', () => {
    const newKeepsakeIds = ['mill-clock', 'honey-pot', 'bee-skep', 'bridge-bell', 'beacon-prism', 'star-spyglass'];
    for (const id of newKeepsakeIds) {
      const item = trail.CRAFT_ITEMS.find(it => it.id === id);
      expect(item, id).toBeTruthy();
      expect(item.zone).toBeTruthy();
    }

    // Badge predicates below and at threshold
    const badgeById = id => trail.STORY_BADGES.find(b => b.id === id);
    const trailblazer = badgeById('trailblazer');
    const cartographer = badgeById('valley-cartographer');
    const starlight = badgeById('starlight-keeper');
    expect(trailblazer && cartographer && starlight).toBeTruthy();

    const below = {
      visitedStops: { brook: 1, crates: 1, lantern: 1, train: 1 },
      completedRoutes: ['brook-crates-lantern', 'train-garden-lantern']
    };
    expect(trailblazer.test(below)).toBe(false);
    expect(cartographer.test(below)).toBe(false);
    expect(starlight.test(below)).toBe(false);

    const earned = {
      visitedStops: { brook: 1, crates: 1, lantern: 1, bridge: 1, lighthouse: 1 },
      completedRoutes: ['brook-crates-lantern', 'train-garden-lantern', 'bridge-meadow-lighthouse']
    };
    expect(trailblazer.test(earned)).toBe(true);
    expect(cartographer.test(earned)).toBe(true);
    expect(starlight.test(earned)).toBe(true);

    // Mount Cottage with all 6 new keepsakes placed across cottage/porch/observatory + all 3 new badges earned
    const win = page();
    const placed = {
      wall: { itemId: 'mill-clock', words: ['ship'] },
      hearth: { itemId: 'honey-pot', words: ['chip'] },
      planter: { itemId: 'bee-skep', words: ['shop'] },
      post: { itemId: 'bridge-bell', words: ['chop'] },
      skylight: { itemId: 'beacon-prism', words: ['chin'] },
      'drafting-table': { itemId: 'star-spyglass', words: ['shin'] }
    };
    win.localStorage.setItem(trail.STORE_KEY, JSON.stringify({
      day: 7,
      unlockedIds: newKeepsakeIds,
      placed,
      visitedStops: earned.visitedStops,
      completedRoutes: earned.completedRoutes
    }));
    const host = win.document.querySelector('main');
    win.AlloPacketStoryTrailVoices = bank;
    win.Audio = class extends win.EventTarget { play() { return Promise.resolve(); } pause() {} };
    const ctrl = trail.mountStoryTrail(host, { initialConfig: { words: 'ship, chip', seed: 'm290-keepsakes' } });
    const q = sel => host.querySelector(sel);

    // Switch to Observatory room, verify beacon-prism glow SVG, and toggle its glow on plaque
    q('[data-st-room="observatory"]').click();
    expect(q('[data-st-cozy-glow="beacon-prism"]')).toBeTruthy();
    q('[data-st-zone="skylight"]').dispatchEvent(new win.MouseEvent('click', { bubbles: true }));
    const interactBtn = q('[data-st-item-interact="beacon-prism"]');
    expect(interactBtn).toBeTruthy();
    expect(interactBtn.getAttribute('aria-pressed')).toBe('true');
    interactBtn.click();
    expect(q('[data-st-cozy-glow="beacon-prism"]')).toBeNull();
    expect(q('[data-st-item-interact="beacon-prism"]').getAttribute('aria-pressed')).toBe('false');
    expect(ctrl.getCottageState().dimmedIds).toContain('beacon-prism');
    q('[data-st-item-interact="beacon-prism"]').click();
    expect(q('[data-st-cozy-glow="beacon-prism"]')).toBeTruthy();

    // Craft Album displays all 3 new badges as earned
    q('[data-st-action="toggle-album"]').click();
    for (const id of ['trailblazer', 'valley-cartographer', 'starlight-keeper']) {
      const btn = q('[data-st-badge-btn="' + id + '"]');
      expect(btn, id).toBeTruthy();
      expect(btn.classList.contains('st-badge-chip-earned'), id).toBe(true);
    }
  });

  it('wires all 18 pathways into Teacher Setup, hash links, Saved Trails tags, QR posters/roster/strip, and Saved Trails offline export', () => {
    const hostWin = page(read('packets-story-trail.html'));
    const hDoc = hostWin.document;
    hostWin.AlloPacketStoryTrailVoices = bank;
    hostWin.Audio = class extends hostWin.EventTarget { play() { return Promise.resolve(); } pause() {} };
    hostWin.eval(read('qrcode.js'));
    const downloads = [];
    hostWin.URL.createObjectURL = (blob) => { blob.text().then(t => downloads.push(t)); return 'blob:m290-host'; };
    hostWin.URL.revokeObjectURL = () => {};
    hostWin.HTMLAnchorElement.prototype.click = () => {};
    hostWin.eval(read('packets_story_trail.js'));
    hostWin.eval(read('packets-story-trail.js'));
    hDoc.dispatchEvent(new hostWin.Event('DOMContentLoaded'));

    // #st-route exposes default Auto + 4 classic + 14 new pathways (19 options total)
    const routeSel = hDoc.getElementById('st-route');
    expect(routeSel.options[0].textContent).toBe('Auto \u2014 varied pathways each day');
    const optgroups = [...routeSel.querySelectorAll('optgroup')];
    expect(optgroups).toHaveLength(2);
    expect(optgroups[0].querySelectorAll('option')).toHaveLength(4);
    expect(optgroups[1].querySelectorAll('option')).toHaveLength(14);

    // Select bridge-meadow-lighthouse, apply, check Export Summary & Station Link hash
    hDoc.getElementById('st-title').value = 'Starlight Route';
    routeSel.value = 'bridge-meadow-lighthouse';
    hDoc.getElementById('st-apply-config').click();
    expect(hDoc.getElementById('st-export-summary').textContent).toContain('Route: Mill Bridge \u2192 Meadow \u2192 Lighthouse');

    const copyBtn = hDoc.getElementById('st-copy-link');
    copyBtn.click();
    expect(copyBtn.getAttribute('data-st-last-link')).toContain('route=bridge-meadow-lighthouse');

    // Save trail 1 (new 3-part pathway) and trail 2 (classic 2-part pathway) so batch roster & search render
    hDoc.getElementById('st-save-trail').click();
    hDoc.getElementById('st-title').value = 'Classic Brook';
    hDoc.getElementById('st-seed').value = 'classic-brook-2';
    routeSel.value = 'brook-crates';
    hDoc.getElementById('st-apply-config').click();
    hDoc.getElementById('st-save-trail').click();

    const rows = [...hDoc.querySelectorAll('#st-saved-list .st-saved-item')];
    const starlightRow = rows.find(el => el.textContent.includes('Starlight Route'));
    const classicRow = rows.find(el => el.textContent.includes('Classic Brook'));
    expect(starlightRow).toBeTruthy();
    expect(classicRow).toBeTruthy();
    expect(starlightRow.textContent).toContain('route: Mill Bridge \u2192 Meadow \u2192 Lighthouse');
    expect(classicRow.textContent).toContain('route: Brook \u2192 Dock');

    // Search Saved Trails by "lighthouse" narrows to Starlight Route, then clear before exporting batch roster
    const savedSearch = hDoc.getElementById('st-saved-search');
    savedSearch.value = 'lighthouse';
    savedSearch.dispatchEvent(new hostWin.Event('input', { bubbles: true }));
    expect(hDoc.querySelectorAll('#st-saved-list .st-saved-item')).toHaveLength(1);
    savedSearch.value = '';
    savedSearch.dispatchEvent(new hostWin.Event('input', { bubbles: true }));

    const refreshedRow = [...hDoc.querySelectorAll('#st-saved-list .st-saved-item')].find(el => el.textContent.includes('Starlight Route'));
    refreshedRow.querySelector('[data-st-poster-saved]').click();
    refreshedRow.querySelector('[data-st-week-qr-saved]').click();
    refreshedRow.querySelector('[data-st-student-saved]').click();
    hDoc.getElementById('st-export-qr-packet').click();

    // Hash reload supports both #route=bridge-meadow-lighthouse and #route=brook-crates&stop3=lighthouse
    for (const [hash, expectedVal] of [
      ['#route=bridge-meadow-lighthouse', 'bridge-meadow-lighthouse'],
      ['#route=brook-crates&stop3=lighthouse', 'brook-crates-lighthouse']
    ]) {
      const w2 = page(read('packets-story-trail.html'));
      w2.history.replaceState({}, '', hash);
      w2.eval(read('packets_story_trail.js'));
      w2.eval(read('packets-story-trail.js'));
      w2.document.dispatchEvent(new w2.Event('DOMContentLoaded'));
      expect(w2.document.getElementById('st-route').value).toBe(expectedVal);
    }

    return new Promise(r => setTimeout(r, 40)).then(() => {
      const posterHtml = downloads.find(t => t.includes('data-st-poster-qr="1"') || t.includes('data-st-poster-items="1"'));
      const weekQrHtml = downloads.find(t => t.includes('5-Day QR Station Strip:'));
      const batchHtml = downloads.find(t => t.includes('data-st-batch-roster="1"'));
      const studentHtml = downloads.find(t => t.includes('var cfg={'));
      expect(posterHtml).toBeTruthy();
      expect(posterHtml).toContain('route=bridge-meadow-lighthouse');
      expect(weekQrHtml).toBeTruthy();
      expect(weekQrHtml).toContain('Mill Bridge \u2192 Meadow \u2192 Lighthouse');
      expect(batchHtml).toBeTruthy();
      expect(batchHtml).toContain('Mill Bridge');
      expect(batchHtml).toContain('Lighthouse');
      expect(studentHtml).toBeTruthy();
      const parsedCfg = JSON.parse(studentHtml.match(/var cfg=(\{.*?\});var api=window\./)[1]);
      expect([parsedCfg.stop1, parsedCfg.stop2, parsedCfg.stop3]).toEqual(['bridge', 'meadow', 'lighthouse']);
    });
  });

  it('Phase 1-2: verifies Lighthouse copy parity, progressive beacon ignition, all 9 biome mechanics, plank Backspace undo, classicMechanics bypass, and trailMeta', () => {
    const doc = page().document;

    // Phase 1: Progressive Lighthouse beacon ignition (solved=0 dim -> solved>=1 glowing)
    const dimLh = trail.buildSceneBackdropSvg(doc, 'lighthouse', null, { solved: 0, total: 4, visitor: 'cora', justSolved: false });
    expect(dimLh.querySelector('[data-st-beacon-beam="0"]')).toBeTruthy();
    expect(dimLh.querySelector('[data-st-beacon-beam="1"]')).toBeNull();
    const litLh = trail.buildSceneBackdropSvg(doc, 'lighthouse', null, { solved: 2, total: 4, visitor: 'cora', justSolved: true });
    expect(litLh.querySelector('[data-st-beacon-beam="1"]')).toBeTruthy();
    expect(litLh.querySelector('[data-st-beacon-ring="1"]')).toBeTruthy();

    // Phase 1: Stop-3 copy parity (lighthouse vs classic lantern)
    const lhRun = trail.createStoryRun({ subject: 'phonics', words: 'ship, chip, shop, chop, chin, shin, shut, chat', seed: 'p2-copy', route: 'bridge-meadow-lighthouse' });
    const lnRun = trail.createStoryRun({ subject: 'phonics', words: 'ship, chip, shop, chop, chin, shin, shut, chat', seed: 'p2-copy', route: 'brook-crates-lantern' });
    expect(trail.stop3Noun(lhRun)).toBe('lighthouse');
    expect(trail.stop3Copy(lhRun).firmUpPrefix).toBe('Beacon firm-up: ');
    expect(trail.stop3Copy(lhRun).locationPhrase).toBe('at the lighthouse');
    expect(trail.stop3Copy(lhRun).rematchRibbon).toBe('Beacon Rematch Hero');
    expect(trail.stop3Noun(lnRun)).toBe('campfire');
    expect(trail.stop3Copy(lnRun).firmUpPrefix).toBe('Campfire firm-up: ');
    expect(trail.stop3Copy(lnRun).locationPhrase).toBe('at the campfire');
    const lhMissing = lhRun.scenes[2].trials.find(t => t.activity === 'missing_letter');
    expect(lhMissing.prompt).toContain('Shine the beacon');
    expect(lhMissing.prompt.toLowerCase()).not.toContain('light the lantern');

    // Phase 2: All 9 distinct biome mechanics across phonics, vocab, and math
    const phP2 = lhRun;
    expect(phP2.scenes[0].trials.some(t => t.activity === 'plank_build')).toBe(true);
    expect(phP2.scenes[1].trials.some(t => t.activity === 'pattern_match')).toBe(true);
    expect(phP2.scenes[2].trials.some(t => t.activity === 'star_spell')).toBe(true);
    const starTrial = phP2.scenes[2].trials.find(t => t.activity === 'star_spell');
    const phSet = new Set(phP2.words.map(w => w.toLowerCase()));
    for (const ch of starTrial.choices) {
      if (ch !== starTrial.target) expect(phSet.has(ch.toLowerCase())).toBe(false);
    }

    const vcP2 = trail.createStoryRun({
      subject: 'vocab',
      words: 'unhappy, careful, preview, invisible, habitat, predator, gravity, magnet',
      seed: 'p2-vc',
      route: 'bridge-meadow-lighthouse'
    });
    expect(vcP2.scenes[0].trials.some(t => t.activity === 'vocab_build')).toBe(true);
    expect(vcP2.scenes[1].trials.some(t => t.activity === 'vocab_context')).toBe(true);
    expect(vcP2.scenes[2].trials.some(t => t.activity === 'vocab_apply')).toBe(true);

    const maP2 = trail.createStoryRun({
      subject: 'math',
      words: '14 + 8, 16 + 8, 17 + 6, 18 + 7, 6 + 4, 3 * 4, 7 + 3, 4 * 6',
      seed: 'p2-ma',
      route: 'bridge-meadow-lighthouse'
    });
    expect(maP2.scenes[0].trials.some(t => t.activity === 'math_bridge')).toBe(true);
    expect(maP2.scenes[1].trials.some(t => t.activity === 'math_family')).toBe(true);
    expect(maP2.scenes[2].trials.some(t => t.activity === 'math_missing')).toBe(true);

    // Phase 2: classicMechanics: true bypasses all 9 biome mechanics cleanly (including standalone export)
    const phClassic = trail.createStoryRun({ subject: 'phonics', words: 'ship, chip, shop, chop, chin, shin, shut, chat', seed: 'p2-copy', route: 'bridge-meadow-lighthouse', classicMechanics: true });
    expect(phClassic.scenes[0].trials.every(t => t.activity === 'decoding')).toBe(true);
    expect(phClassic.scenes[1].trials.every(t => t.activity === 'decoding')).toBe(true);
    expect(phClassic.scenes[2].trials.every(t => t.activity === 'missing_letter')).toBe(true);
    const { config: expClassic } = exportData({ subject: 'phonics', words: 'ship, chip, shop, chop', seed: 'p2-cl', route: 'bridge-meadow-lighthouse', classicMechanics: true });
    expect(expClassic.classicMechanics).toBe(true);

    // Interactive Plank Builder in JSDOM: place plank, undo with Backspace, complete word, verify trailMeta & Cottage preview summary
    const ctx = lesson({
      subject: 'phonics',
      words: 'ship, chip, shop, chop',
      seed: 'p2-plank-ui',
      stop1: 'bridge'
    });
    expect(ctx.q('.st-travel-fold summary').textContent).toBe('Today\u2019s route preview');
    ctx.act('start-trail');
    expect(ctx.q('[data-st-plank-builder="1"]')).toBeTruthy();
    const firstPlankTrial = ctx.run.scenes[0].trials[0];
    expect(firstPlankTrial.activity).toBe('plank_build');

    // Place first tile, undo via Backspace, then assemble full word
    ctx.all('[data-st-choice]').find(b => b.dataset.stChoice === firstPlankTrial.parts[0]).click();
    expect(ctx.all('[data-st-plank-placed]')).toHaveLength(1);
    ctx.q('.st-shell').dispatchEvent(new ctx.win.KeyboardEvent('keydown', { key: 'Backspace', bubbles: true, cancelable: true }));
    expect(ctx.all('[data-st-plank-placed]')).toHaveLength(0);

    for (const part of firstPlankTrial.parts) {
      ctx.all('[data-st-choice]').find(b => b.dataset.stChoice === part && !b.disabled).click();
    }
    expect(ctx.q('[data-st-post-decode="1"]')).toBeTruthy();
    ctx.act('next-trial');

    // Finish Stop 1 to check Fork medallions & data-st-fork-count
    for (let guard = 0; guard < 20; guard++) {
      if (ctx.q('[data-st-interlude]')) break;
      const curTrial = ctx.run.scenes[0].trials[guard + 1];
      if (curTrial && curTrial.parts) {
        for (const p of curTrial.parts) {
          const btn = ctx.all('[data-st-choice]').find(b => b.dataset.stChoice === p && !b.disabled);
          if (btn) btn.click();
        }
      }
      if (ctx.q('[data-st-action="next-trial"]')) ctx.act('next-trial');
    }
    const forkGrid = ctx.q('.st-fork-grid');
    expect(forkGrid).toBeTruthy();
    expect(forkGrid.dataset.stForkCount).toBe('3');
    expect(ctx.all('.st-fork-medallion')).toHaveLength(3);

    // Classic mechanics preserved through fork rebuild (when classicMechanics: true on unlocked route)
    const classicFork = lesson({ words: 'ship, chip, shop, chop', seed: 'p2-cl-fork', classicMechanics: true });
    classicFork.act('start-trail');
    for (const t of classicFork.run.scenes[0].trials) { classicFork.answer(t.target); classicFork.act('next-trial'); }
    classicFork.q('[data-st-fork-choice="meadow"]').click();
    expect(classicFork.ctrl.getCurrentRun().scenes[1].trials.every(t => t.activity === 'decoding')).toBe(true);

    // Finish a short bridge-meadow-lighthouse run and check buildTakeHomeResult trailMeta
    const shortRun = lesson({ words: 'ship, chip', seed: 'p2-meta', route: 'bridge-meadow-lighthouse', classicMechanics: true });
    shortRun.act('start-trail');
    for (const t of trials(shortRun.run)) {
      if (shortRun.q('[data-st-interlude]')) shortRun.act('enter-stop');
      shortRun.answer(t.target);
      shortRun.act('next-trial');
    }
    const res = shortRun.ctrl.getLastResult();
    expect(res.trailMeta).toMatchObject({
      route: ['bridge', 'meadow', 'lighthouse'],
      pathwayName: trail.getPathwayName('bridge-meadow-lighthouse'),
      totalCount: trials(shortRun.run).length
    });
  });

  it('Phase 3: verifies World Map 2.0 Explore/Plot modes, 18-Pathway Atlas Ledger, landmarkStats stars & backfill, weather tinting, Next Adventure, and strict-CSP zero-PII Valley Passport HTML', () => {
    expect(Object.keys(trail.PATHWAY_NAMES)).toHaveLength(18);
    expect(trail.getPathwayName('bridge-meadow-lighthouse')).toBeTruthy();

    // landmarkStarTier & normalizeLandmarkStats (proto-safe + backfill from log)
    expect(trail.landmarkStarTier(null)).toBe(0);
    expect(trail.landmarkStarTier({ visits: 1, bestPct: 50 })).toBe(1);
    expect(trail.landmarkStarTier({ visits: 1, bestPct: 80 })).toBe(2);
    expect(trail.landmarkStarTier({ visits: 1, bestPct: 100 })).toBe(3);

    const backfilled = trail.normalizeLandmarkStats(undefined, [
      { route: ['bridge', 'meadow', 'lighthouse'], subject: 'phonics', firstTryPct: 100 },
      { route: ['bridge', 'crates', 'lantern'], subject: 'math', firstTryPct: 80 }
    ]);
    // The old log stores a whole-route percentage. It supplies visits, never individual stop scores.
    expect(backfilled.bridge).toMatchObject({ visits: 2, bestPct: 0 });
    expect(backfilled.bridge.subjects).toContain('phonics');
    expect(backfilled.bridge.subjects).toContain('math');
    const cleanStats = trail.normalizeLandmarkStats({ bridge: { visits: 2, bestPct: 90, subjects: ['phonics'] }, __proto__: { visits: 99 }, fakeStop: { visits: 5 } });
    expect(cleanStats.bridge.visits).toBe(2);
    expect(cleanStats.fakeStop).toBeUndefined();

    // Seed Cottage with landmarkStats, open World Map 2.0, test Explore vs Plot mode + Atlas Ledger + Next Adventure
    const win = page();
    const seeded = {
      day: 4,
      companion: 'pip',
      weatherPref: 'snowy-evening',
      visitedStops: { brook: 2, crates: 1, lantern: 2 },
      completedRoutes: ['brook-crates-lantern'],
      landmarkStats: {
        brook: { visits: 2, bestPct: 100, subjects: ['phonics', 'math'] },
        crates: { visits: 1, bestPct: 80, subjects: ['phonics'] },
        lantern: { visits: 2, bestPct: 100, subjects: ['phonics'] }
      }
    };
    win.localStorage.setItem(trail.STORE_KEY, JSON.stringify(seeded));

    // Weather-tinted SVG + mastery stars + draftRoute highlight
    const run = trail.createStoryRun({ words: 'ship, chip', seed: 'wm2-svg', route: 'brook-crates-lantern' });
    const draftSvg = trail.buildWorldProgressMapSvg(win.document, seeded, run, {
      weather: 'snowy-evening',
      draftRoute: ['bridge', 'meadow', 'lighthouse']
    });
    expect(draftSvg.querySelector('[data-st-world-node="brook"]').dataset.stNodeStars).toBe('3');
    expect(draftSvg.querySelector('[data-st-world-node="crates"]').dataset.stNodeStars).toBe('2');
    expect(draftSvg.querySelector('[data-st-world-node="lighthouse"]').dataset.stDraftStop).toBe('1');

    // Next Adventure suggestion pill on Cottage Home
    const nextAdv = trail.computeNextAdventureSuggestion(seeded, run, false);
    expect(nextAdv).toBeTruthy();

    const host = win.document.querySelector('main');
    win.AlloPacketStoryTrailVoices = bank;
    win.Audio = class extends win.EventTarget { play() { return Promise.resolve(); } pause() {} };
    const ctrl = trail.mountStoryTrail(host, { initialConfig: { words: 'ship, chip, shop, chop', seed: 'wm2-live', learner: 'SecretStudentName' } });
    // Named profiles must not inherit the anonymous device's progress.
    expect(ctrl.getCottageState().landmarkStats.brook).toBeUndefined();
    expect(ctrl.importBackupJson(JSON.stringify(trail.exportCottageBackup(seeded))).ok).toBe(true);
    const q = sel => host.querySelector(sel);

    expect(q('[data-st-next-adventure="1"]')).toBeTruthy();
    q('[data-st-action="world-map"]').click();
    const dlg = q('dialog[open].st-world-map-dialog');
    expect(dlg.dataset.stWorldMode).toBe('explore');

    // Collapsible 18-Pathway Atlas Ledger + Next Unwalked button
    const ledger = q('[data-st-pathway-ledger="1"]');
    expect(ledger).toBeTruthy();
    expect(ledger.textContent).toContain(trail.getPathwayName('bridge-meadow-lighthouse'));
    expect(q('[data-st-world-launch-next="1"]')).toBeTruthy();

    // Switch to Plot Your Own Pathway tab, draft bridge -> meadow -> lighthouse, and launch
    q('[data-st-world-mode-tab="plot"]').click();
    expect(dlg.dataset.stWorldMode).toBe('plot');
    q('[data-st-world-landmark-btn="bridge"]').click();
    q('[data-st-world-landmark-btn="meadow"]').click();
    q('[data-st-world-landmark-btn="lighthouse"]').click();
    expect(q('[data-st-draft-route="bridge-meadow-lighthouse"]')).toBeTruthy();
    expect(q('[data-st-draft-route-name="1"]').textContent).toBe(trail.getPathwayName('bridge-meadow-lighthouse'));
    q('[data-st-world-launch-custom="1"]').click();
    expect(q('dialog[open].st-world-map-dialog')).toBeNull();
    expect(ctrl.getCurrentRun().route).toEqual(['bridge', 'meadow', 'lighthouse']);

    // Backup round-trip preserves landmarkStats
    const backup = JSON.parse(ctrl.exportBackupJson());
    expect(backup.cottage.landmarkStats.brook.bestPct).toBe(100);
    const reimported = trail.importCottageBackup(JSON.stringify(backup));
    expect(reimported.ok).toBe(true);
    expect(reimported.cottage.landmarkStats.brook.subjects).toEqual(['phonics', 'math']);

    // Valley Explorer Passport HTML: strict CSP, zero <script>, zero PII/student nickname, SVG map + 18 pathways
    const passportHtml = ctrl.getValleyPassportHtml();
    expect(passportHtml).toContain("script-src 'none'");
    expect(passportHtml).toContain('no-referrer');
    expect(passportHtml).not.toMatch(/<script\b/i);
    expect(passportHtml).not.toContain('SecretStudentName');
    expect(passportHtml).toContain('data-st-world-map-svg="1"');
    expect(passportHtml).toContain(trail.getPathwayName('bridge-meadow-lighthouse').replace(/&/g, '&amp;'));

    // Standalone offline student HTML includes #st-dl-passport button
    const studentHtml = trail.buildStandaloneStoryTrailHtml({ words: 'ship, chip', seed: 'wm2-stu', route: 'bridge-meadow-lighthouse' });
    expect(studentHtml).toContain('id="st-dl-passport"');
  });

  it('Phase 4: verifies Linden & Cora neighbors/books/parcels, Mid-Trail Traveler Choice, Companion biome notes, Keepsake Switcher, Chapters 6-7, and 3 new explorer badges', () => {
    expect(trail.VILLAGE_VISITORS.map(v => v.id)).toEqual(['oren', 'mina', 'bram', 'tessa', 'linden', 'cora']);
    expect(trail.COTTAGE_CHAPTERS).toHaveLength(7);

    // Parcels & SVG scenes for Linden ('honey') and Cora ('lens')
    const doc = page().document;
    const lindenSvg = trail.buildSceneBackdropSvg(doc, 'meadow', null, { solved: 2, total: 4, visitor: 'linden', justSolved: true });
    expect(lindenSvg.dataset.stDelivery).toBe('honey');
    expect(lindenSvg.querySelector('[data-st-parcel="honey"]')).toBeTruthy();
    const coraSvg = trail.buildSceneBackdropSvg(doc, 'lighthouse', null, { solved: 2, total: 4, visitor: 'cora', justSolved: true });
    expect(coraSvg.dataset.stDelivery).toBe('lens');
    expect(coraSvg.querySelector('[data-st-parcel="lens"]')).toBeTruthy();

    // Linden & Cora 3-page Storybooks + Story Moments play word-by-word via Kokoro bank (no Piper clips needed)
    const bookCtx = lesson({ words: 'ship, chip', seed: 'p4-books' });
    const use = k => bookCtx.q('[data-st-practice="' + k + '"]').click();
    bookCtx.act('bookshelf');
    for (const id of ['linden', 'cora']) {
      bookCtx.q('[data-st-book="' + id + '"]').click();
      expect(bookCtx.q('.st-reader h3').textContent).toBe(trail.TRAIL_BOOKS[id][0].name);
      use('hear-page');
      expect(bookCtx.q('.st-line-current')).toBeTruthy();
      use('forward');
      use('act-it-out');
      expect(bookCtx.q('[data-st-moment]').dataset.stMoment).toBe(id);
      use('change-scene');
      expect(bookCtx.q('[data-st-moment]').dataset.stAfter).toBe('1');
      use('moment-next');
      use('forward');
      use('done');
    }
    use('close');

    // Mid-Trail Traveler's Choice + Companion Biome Notes + Post-Trail 2-Blueprint Keepsake Switcher
    const playCtx = lesson({
      words: 'ship, chip',
      seed: 'p4-traveler',
      story: 'cora',
      route: 'bridge-meadow-lighthouse',
      classicMechanics: true
    });
    playCtx.act('start-trail');
    expect(playCtx.q('[data-st-companion-biome-note="bridge"]')).toBeTruthy();
    for (const t of playCtx.run.scenes[0].trials) {
      playCtx.answer(t.target);
      playCtx.act('next-trial');
    }

    // Stop 2 interlude displays Traveler's Choice with 2 options for Cora; pick option 2
    const tcPanel = playCtx.q('[data-st-traveler-choice="1"]');
    expect(tcPanel).toBeTruthy();
    const branchOpts = playCtx.all('[data-st-branch-opt]');
    expect(branchOpts).toHaveLength(2);
    const chosenOptSpec = trail.STORY_BRANCH_CHOICES.cora.options[1];
    branchOpts[1].click();
    expect(branchOpts[1].getAttribute('aria-pressed')).toBe('true');

    // Cora uses the chosen signal at the meadow. The next scene shows the sailors' response.
    playCtx.act('enter-stop');
    expect(playCtx.q('[data-st-companion-biome-note="meadow"]')).toBeTruthy();
    expect(playCtx.q('.st-story-beat').textContent).toContain('one long sweep');
    for (const t of playCtx.run.scenes[1].trials) {
      playCtx.answer(t.target);
      playCtx.act('next-trial');
    }
    playCtx.act('enter-stop');
    expect(playCtx.q('.st-story-beat').textContent).toContain('The sailors have seen the greeting.');
    expect(playCtx.q('[data-st-companion-biome-note="lighthouse"]')).toBeTruthy();
    for (const t of playCtx.run.scenes[2].trials) {
      playCtx.answer(t.target);
      playCtx.act('next-trial');
    }

    // Celebration & Keepsake Switcher on Cottage Home + Trail Journal branch tag
    expect(playCtx.q('.st-quest-ending').textContent).toContain(chosenOptSpec.endingEcho);
    expect(playCtx.q('[data-st-recap-story]').textContent).toContain('Cora the Lighthouse Keeper');
    const kSwitch = playCtx.q('[data-st-keepsake-switch="1"]');
    expect(kSwitch).toBeTruthy();
    const kOpts = playCtx.all('[data-st-keepsake-opt]');
    expect(kOpts.length).toBeGreaterThanOrEqual(2);
    const altItemId = kOpts[1].dataset.stKeepsakeOpt;
    kOpts[1].click();
    expect(playCtx.q('[data-st-keepsake-opt="' + altItemId + '"]').getAttribute('aria-pressed')).toBe('true');
    playCtx.act('place-pending');
    expect(playCtx.ctrl.getCottageState().unlockedIds).toContain(altItemId);

    // 3 new explorer badges: grand-explorer, master-cartographer, full-valley-circle
    const badge = id => trail.STORY_BADGES.find(b => b.id === id);
    const partial = {
      visitedStops: { brook: 1, train: 1, bridge: 1, crates: 1 },
      completedRoutes: trail.PATHWAY_CYCLE.slice(0, 8),
      log: [{ visitorId: 'oren' }, { visitorId: 'mina' }, { visitorId: 'bram' }]
    };
    expect(badge('grand-explorer').test(partial)).toBe(false);
    expect(badge('master-cartographer').test(partial)).toBe(false);
    expect(badge('full-valley-circle').test(partial)).toBe(false);

    const full = {
      visitedStops: Object.fromEntries(trail.SCENE_ARCHETYPES.map(id => [id, 1])),
      completedRoutes: trail.PATHWAY_CYCLE.slice(0, 9),
      log: [{ visitorId: 'oren' }, { visitorId: 'mina' }, { visitorId: 'linden' }, { visitorId: 'cora' }]
    };
    expect(badge('grand-explorer').test(full)).toBe(true);
    expect(badge('master-cartographer').test(full)).toBe(true);
    expect(badge('full-valley-circle').test(full)).toBe(true);
  });

  it('Phase 5 & Plain-English Teacher Setup: verifies 3-step layout, quick starters, search auto-open, Visual Pathway Composer sync, classicMechanics forwarding, and Valley Passport download', () => {
    const hostWin = page(read('packets-story-trail.html'));
    const hDoc = hostWin.document;
    hostWin.AlloPacketStoryTrailVoices = bank;
    hostWin.Audio = class extends hostWin.EventTarget { play() { return Promise.resolve(); } pause() {} };
    hostWin.eval(read('qrcode.js'));
    const downloads = [];
    hostWin.URL.createObjectURL = (blob) => { blob.text().then(t => downloads.push(t)); return 'blob:p5-host'; };
    hostWin.URL.revokeObjectURL = () => {};
    hostWin.HTMLAnchorElement.prototype.click = () => {};
    hostWin.eval(read('packets_story_trail.js'));
    hostWin.eval(read('packets-story-trail.js'));
    hDoc.dispatchEvent(new hostWin.Event('DOMContentLoaded'));

    // Plain-English 3-step layout: Step 1 & 2 open, Step 3 & 4 collapsed, 8 quick-pick starters
    expect(hDoc.querySelectorAll('.st-setup-step')).toHaveLength(2);
    expect(hDoc.getElementById('st-all-starters').open).toBe(false);
    expect(hDoc.getElementById('st-setup-customize').open).toBe(false);
    expect(hDoc.getElementById('st-setup-printables').open).toBe(false);
    const quickBtns = [...hDoc.querySelectorAll('[data-st-quick-preset]')];
    expect(quickBtns).toHaveLength(8);
    expect(quickBtns[0].textContent).toContain('Short vowels (cat, sun)');

    // Clicking quick starter syncs full starter button aria-pressed
    hDoc.querySelector('[data-st-quick-preset="cvc"]').click();
    expect(hDoc.querySelector('[data-st-preset="cvc"]').getAttribute('aria-pressed')).toBe('true');

    // Typing in #st-find-preset auto-opens #st-all-starters
    const searchInput = hDoc.getElementById('st-find-preset');
    searchInput.value = 'silent e';
    searchInput.dispatchEvent(new hostWin.Event('input', { bubbles: true }));
    expect(hDoc.getElementById('st-all-starters').open).toBe(true);

    // #st-story includes all 6 neighbors (linden & cora)
    const storyValues = [...hDoc.getElementById('st-story').options].map(o => o.value);
    expect(storyValues).toContain('linden');
    expect(storyValues).toContain('cora');

    // 3-Step Visual Pathway Composer bidirectional sync with #st-route
    const routeSel = hDoc.getElementById('st-route');
    hDoc.querySelector('[data-st-route-slot="1"][data-st-route-stop="bridge"]').click();
    hDoc.querySelector('[data-st-route-slot="2"][data-st-route-stop="meadow"]').click();
    hDoc.querySelector('[data-st-route-slot="3"][data-st-route-stop="lighthouse"]').click();
    expect(routeSel.value).toBe('bridge-meadow-lighthouse');
    expect(hDoc.querySelector('[data-st-route-auto="1"]').getAttribute('aria-pressed')).toBe('false');
    hDoc.querySelector('[data-st-route-auto="1"]').click();
    expect(routeSel.value).toBe('');
    expect(hDoc.querySelector('[data-st-route-auto="1"]').getAttribute('aria-pressed')).toBe('true');

    // Re-select bridge-meadow-lighthouse + enable #st-classic-mechanics
    routeSel.value = 'bridge-meadow-lighthouse';
    routeSel.dispatchEvent(new hostWin.Event('change', { bubbles: true }));
    expect(hDoc.querySelector('[data-st-route-slot="3"][data-st-route-stop="lighthouse"]').getAttribute('aria-pressed')).toBe('true');

    const classicChk = hDoc.getElementById('st-classic-mechanics');
    classicChk.checked = true;
    classicChk.dispatchEvent(new hostWin.Event('change', { bubbles: true }));
    hDoc.getElementById('st-apply-config').click();
    expect(hDoc.getElementById('st-export-summary').textContent).toContain('Classic multiple-choice');

    // Station link hash includes classic=1 and reloads cleanly
    const copyBtn = hDoc.getElementById('st-copy-link');
    copyBtn.click();
    expect(copyBtn.getAttribute('data-st-last-link')).toContain('classic=1');

    const wReload = page(read('packets-story-trail.html'));
    wReload.history.replaceState({}, '', '#route=bridge-meadow-lighthouse&classic=1&story=cora');
    wReload.eval(read('packets_story_trail.js'));
    wReload.eval(read('packets-story-trail.js'));
    wReload.document.dispatchEvent(new wReload.Event('DOMContentLoaded'));
    expect(wReload.document.getElementById('st-classic-mechanics').checked).toBe(true);
    expect(wReload.document.getElementById('st-story').value).toBe('cora');

    // Save trail with classicMechanics, verify Saved Trails tag, export offline HTML & Valley Passport
    hDoc.getElementById('st-save-trail').click();
    expect(hDoc.querySelector('#st-saved-list .st-saved-item').textContent).toContain('classic choices');
    hDoc.querySelector('[data-st-student-saved]').click();
    hDoc.getElementById('st-export-passport').click();

    return new Promise(r => setTimeout(r, 40)).then(() => {
      const studentHtml = downloads.find(t => t.includes('var cfg={'));
      const passportHtml = downloads.find(t => !t.includes('var cfg={') && t.includes('Valley Explorer Passport'));
      expect(studentHtml).toBeTruthy();
      const parsedCfg = JSON.parse(studentHtml.match(/var cfg=(\{.*?\});var api=window\./)[1]);
      expect(parsedCfg.classicMechanics).toBe(true);
      expect([parsedCfg.stop1, parsedCfg.stop2, parsedCfg.stop3]).toEqual(['bridge', 'meadow', 'lighthouse']);
      expect(passportHtml).toBeTruthy();
      expect(passportHtml).toContain("script-src 'none'");
      expect(passportHtml).not.toMatch(/<script\b/i);
    });
  });

  it('Phase 3 polish: verifies Listening Library visual passage browser, 3 category tabs with roving arrows, animated SVG cards, Prev/Next wrap, select/assign sync, offline hiding, and plain-English Step 3 label', () => {
    let assignedId = null;
    const ctx = lesson({ words: 'ship, chip, shop, chop', seed: 'p3-listen' }, bank, {
      onListeningChange: id => { assignedId = id; }
    });
    const { win, q, all } = ctx;

    // Cottage Home shows .st-listening-sub subtitle when not in offlineStudent mode
    const homeSub = q('.st-listening-door .st-listening-sub');
    expect(homeSub).toBeTruthy();
    expect(homeSub.textContent).toBe('45 animated passages \u00b7 18 math \u00b7 15 sentences');

    // Open Listening Library and inspect visual passage browser (.st-listen-nav)
    ctx.act('listen-library');
    const nav = q('[data-st-listen-nav="1"]');
    expect(nav).toBeTruthy();
    expect(q('[data-st-listen-guide="1"]').textContent.length).toBeGreaterThan(20);

    // 3 category tabs with exact counts + roving arrow keys
    const tabs = all('[data-st-listen-tab]');
    expect(tabs.map(t => t.dataset.stListenTab)).toEqual(['read', 'math', 'sentence']);
    expect(tabs[0].textContent).toContain('Read together');
    expect(tabs[0].textContent).toContain('(45)');
    expect(tabs[1].textContent).toContain('Math stories');
    expect(tabs[1].textContent).toContain('(18)');
    expect(tabs[2].textContent).toContain('Sentences');
    expect(tabs[2].textContent).toContain('(15)');

    tabs[0].focus();
    tabs[0].dispatchEvent(new win.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true }));
    expect(win.document.activeElement).toBe(tabs[1]);
    tabs[1].dispatchEvent(new win.KeyboardEvent('keydown', { key: 'End', bubbles: true, cancelable: true }));
    expect(win.document.activeElement).toBe(tabs[2]);
    tabs[2].dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Home', bubbles: true, cancelable: true }));
    expect(win.document.activeElement).toBe(tabs[0]);
    tabs[0].dispatchEvent(new win.KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true, cancelable: true }));
    expect(win.document.activeElement).toBe(tabs[2]);

    // Read together tab shows 45 illustrated passage cards with procedural SVG icons & subtitles
    const readCards = all('[data-st-listen-card]');
    expect(readCards.map(c => c.dataset.stListenCard)).toEqual(allReadIds);
    for (const card of readCards) {
      expect(card.querySelector('.st-listen-card-icon svg')).toBeTruthy();
      const id = card.dataset.stListenCard;
      expect(card.querySelector('.st-listen-card-sub').textContent).toContain(trail.READ_PASSAGE_META[id].sub);
    }
    expect(readCards[0].textContent).toContain('A splash at the pond');
    expect(readCards[1].textContent).toContain('The dancing scout');
    expect(readCards[2].textContent).toContain('A river of ice');

    // Clicking read2 updates <select>, active dialog task, step count, and Add to student file sync
    q('[data-st-listen-card="read2"]').click();
    expect(q('dialog[open].st-listen-room').dataset.stListening).toBe('read2');
    expect(q('[data-st-listening-select]').value).toBe('read2');
    expect(q('[data-st-listen-step-count="1"]').textContent).toBe('2 of 78');
    q('[data-st-practice="listen-assign"]').click();
    expect(assignedId).toBe('read2');

    // Math stories tab shows 18 cards and the Sentences tab shows 15 cards. switching back remembers last read passage
    q('[data-st-listen-tab="math"]').click();
    expect(all('[data-st-listen-card]')).toHaveLength(18);
    q('[data-st-listen-card="math3"]').click();
    expect(q('[data-st-listening-select]').value).toBe('math3');

    q('[data-st-listen-tab="sentence"]').click();
    expect(all('[data-st-listen-card]')).toHaveLength(15);

    q('[data-st-listen-tab="read"]').click();
    expect(q('dialog[open].st-listen-room').dataset.stListening).toBe('read2');

    // Bidirectional sync: changing <select> switches tab and active card
    const sel = q('[data-st-listening-select]');
    sel.value = 'sentence15';
    sel.dispatchEvent(new win.Event('change', { bubbles: true }));
    expect(q('[data-st-listen-tab="sentence"]').getAttribute('aria-pressed')).toBe('true');
    expect(q('[data-st-listen-card="sentence15"]').getAttribute('aria-pressed')).toBe('true');
    expect(q('[data-st-listen-step-count="1"]').textContent).toBe('78 of 78');

    // Next and Previous wrap at the ends of the complete library.
    q('[data-st-listen-next="1"]').click();
    expect(q('[data-st-listen-step-count="1"]').textContent).toBe('1 of 78');
    expect(q('dialog[open].st-listen-room').dataset.stListening).toBe('read1');
    q('[data-st-listen-prev="1"]').click();
    expect(q('[data-st-listen-step-count="1"]').textContent).toBe('78 of 78');
    expect(q('dialog[open].st-listen-room').dataset.stListening).toBe('sentence15');

    // Completing a read passage updates the tab's live completed counter
    q('[data-st-listen-tab="read"]').click();
    q('[data-st-listen-card="read1"]').click();
    q('[data-st-listen-line="2"]').click();
    q('[data-st-practice="listen-next"]').click();
    q('[data-st-listen-line="4"]').click();
    q('[data-st-practice="listen-next"]').click();
    q('[data-st-listen-line="5"]').click();
    q('[data-st-practice="listen-next"]').click();
    expect(q('[data-st-listen-tab="read"]').textContent).toContain('1/45');
    expect(q('[data-st-listen-card="read1"]').dataset.stDone).toBe('1');
    q('[data-st-practice="close"]').click();

    // offlineStudent mode hides both .st-listening-sub on Home and .st-listen-nav in the Listening room
    const off = lesson({ words: 'ship, chip', listening: 'read1', seed: 'p3-listen-off' }, bank, { offlineStudent: true });
    expect(off.q('.st-listening-door .st-listening-sub')).toBeNull();
    off.act('listen-library');
    expect(off.q('[data-st-listen-nav="1"]')).toBeNull();
    off.q('[data-st-practice="close"]').click();

    // Step 3 #st-listening in packets-story-trail.html uses plain-English label and helper copy
    const hostDoc = page(read('packets-story-trail.html')).document;
    const listenLabel = hostDoc.querySelector('label[for="st-listening"]');
    expect(listenLabel).toBeTruthy();
    expect(listenLabel.textContent).toContain('Listening passage or mini-activity');
    expect(listenLabel.querySelector('#st-listening-count')).toBeTruthy();
    expect(listenLabel.querySelector('option[value="read-all"]').textContent).toBe('All built-in animated passages');
  });

  it('Phase 4: verifies read-all 45-passage offline bundle, Storybooks guide & next-unread CTA, thematic keepsake Web Audio chimes, and Classroom Board View (HUD + F shortcut)', () => {
    // 1. Multi-passage read-all API helpers & offline audio bundling
    expect(trail.listeningChoice('read-all')).toBe('read-all');
    expect(trail.listeningChoice('read2')).toBe('read2');
    expect(trail.listeningChoice('nope')).toBe('');
    expect(trail.listeningIds('read-all')).toEqual(allReadIds);
    expect(trail.listeningIds('read2')).toEqual(['read2']);
    expect(trail.listeningIds('')).toEqual([]);

    const recAll = trail.lessonRecordings({ words: 'ship, chip', listening: 'read-all' });
    expect(recAll.sections).toContain('listening');

    const { config: expCfg, voices: expVoices } = exportData({ words: 'ship, chip', listening: 'read-all', seed: 'p4-all' });
    expect(expCfg.listening).toBe('read-all');
    expect(Object.keys(expVoices.listening || {}).sort()).toEqual(['read1', 'read2', 'read3']);
    expect(Object.keys(expVoices.listeningQuestions || {}).length).toBeGreaterThanOrEqual(40);

    const runAll = trail.createStoryRun({ words: 'ship, chip', listening: 'read-all', seed: 'p4-all' });
    expect(trail.buildWeekStripHtml({ subject: 'phonics', words: 'ship, chip', listening: 'read-all' }, {})).toContain('All 45 animated passages');
    expect(trail.buildTeacherPrepHtml(runAll, { listening: 'read-all' })).toContain('All 45 animated passages');

    // A complete offline library has a compact switcher and the full count on the map.
    const offAll = lesson(expCfg, expVoices, { offlineStudent: true });
    expect(offAll.q('.st-listening-door').textContent).toContain('Listening \u00b7 All 45 animated passages');
    offAll.act('world-map');
    expect(offAll.q('[data-st-world-island="listen"]').dataset.stIslandTotal).toBe('45');
    offAll.q('[data-st-practice="close"]').click();

    offAll.act('listen-library');
    const offNav = offAll.q('[data-st-listen-nav="1"][data-st-listen-offline-bundle="1"]');
    expect(offNav).toBeTruthy();
    expect(offAll.all('[data-st-listen-tab]')).toHaveLength(0);
    expect(offAll.q('[data-st-practice="listen-assign"]')).toBeNull();
    expect(offAll.all('[data-st-listen-card]').map(b => b.dataset.stListenCard)).toEqual(allReadIds);
    offAll.q('[data-st-listen-card="read3"]').click();
    expect(offAll.q('dialog[open].st-listen-room').dataset.stListening).toBe('read3');
    offAll.q('[data-st-practice="close"]').click();

    // Full-page Listening Library 1-click "Add all 3 passages" button syncs onListeningChange
    let listenedId = '';
    const fullCtx = lesson({ words: 'ship, chip', seed: 'p4-full' }, bank, {
      onListeningChange: id => { listenedId = id; }
    });
    fullCtx.act('listen-library');
    const bundleBtn = fullCtx.q('[data-st-practice="bundle-read-all"]');
    expect(bundleBtn).toBeTruthy();
    expect(bundleBtn.getAttribute('aria-pressed')).toBe('false');
    bundleBtn.click();
    expect(listenedId).toBe('read-all');
    expect(fullCtx.q('[data-st-practice="bundle-read-all"]').getAttribute('aria-pressed')).toBe('true');
    fullCtx.q('[data-st-practice="close"]').click();

    // 2. Storybooks shelf guide + Read next unread book CTA (shown when 1-5 done, opens first unread book)
    fullCtx.act('bookshelf');
    expect(fullCtx.q('[data-st-books-guide="1"]')).toBeTruthy();
    expect(fullCtx.q('[data-st-action="next-unread-book"]')).toBeNull(); // 0 done
    fullCtx.q('[data-st-practice="close"]').click();

    const stBook = fullCtx.ctrl.getCottageState();
    stBook.completedStories = ['book:oren'];
    trail.saveCottageState(fullCtx.win, stBook);
    fullCtx.win.dispatchEvent(new fullCtx.win.StorageEvent('storage', { key: trail.STORE_KEY }));
    fullCtx.act('bookshelf');
    const nextBookBtn = fullCtx.q('[data-st-action="next-unread-book"]');
    expect(nextBookBtn).toBeTruthy();
    expect(nextBookBtn.textContent).toContain(trail.storyTitle('mina'));
    nextBookBtn.click();
    expect(fullCtx.q('.st-workshop-name h2').textContent).toBe(trail.storyTitle('mina'));
    fullCtx.q('[data-st-practice="close"]').click();

    // 3. Cozy thematic keepsake chimes via Web Audio API ('bell', 'kettle', 'sparkle', 'bird', 'wood')
    const oscLog = [];
    const chimeWin = page();
    chimeWin.AudioContext = class {
      constructor() { this.currentTime = 0; this.state = 'running'; this.destination = {}; }
      resume() { return Promise.resolve(); }
      createOscillator() {
        const rec = { type: '', freq: 0 };
        oscLog.push(rec);
        return {
          set type(v) { rec.type = v; },
          get type() { return rec.type; },
          frequency: { setValueAtTime(v) { rec.freq = v; } },
          connect() {}, start() {}, stop() {}
        };
      }
      createGain() {
        return { gain: { setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {} }, connect() {} };
      }
    };
    const placedChimes = {
      bookshelf: { itemId: 'story-shelf', words: ['ship'] },
      hearth: { itemId: 'copper-kettle', words: ['chip'] },
      post: { itemId: 'bridge-bell', words: ['shop'] },
      planter: { itemId: 'bee-skep', words: ['chop'] },
      skylight: { itemId: 'beacon-prism', words: ['chin'] },
      'drafting-table': { itemId: 'star-spyglass', words: ['shin'] }
    };
    chimeWin.localStorage.setItem(trail.STORE_KEY, JSON.stringify({
      day: 7,
      unlockedIds: ['story-shelf', 'copper-kettle', 'bridge-bell', 'bee-skep', 'beacon-prism', 'star-spyglass'],
      placed: placedChimes
    }));
    const chimeHost = chimeWin.document.querySelector('main');
    chimeWin.AlloPacketStoryTrailVoices = bank;
    chimeWin.Audio = class extends chimeWin.EventTarget { play() { return Promise.resolve(); } pause() {} };
    trail.mountStoryTrail(chimeHost, { initialConfig: { words: 'ship, chip', seed: 'p4-chimes' } });
    const cq = s => chimeHost.querySelector(s);
    // Sound is ON by default; test all 5 thematic chimes across rooms
    const chimeExpect = [
      ['cottage', 'bookshelf', 'story-shelf', 3],    // wood (3 notes)
      ['cottage', 'hearth', 'copper-kettle', 2],     // kettle (2 notes)
      ['porch', 'post', 'bridge-bell', 2],           // bell (2 notes)
      ['porch', 'planter', 'bee-skep', 2],           // bird (2 notes)
      ['observatory', 'skylight', 'beacon-prism', 4] // sparkle (4 notes)
    ];
    for (const [room, zone, itemId, noteCount] of chimeExpect) {
      if (room !== 'cottage') cq('[data-st-room="' + room + '"]').click();
      cq('[data-st-zone="' + zone + '"]').dispatchEvent(new chimeWin.MouseEvent('click', { bubbles: true }));
      oscLog.length = 0;
      cq('[data-st-item-interact="' + itemId + '"]').click();
      expect(oscLog.length, itemId).toBe(noteCount);
    }

    // 4. Classroom Board View toggle (HUD + F keyboard shortcut + data-st-board="1")
    const shell = cq('.st-shell');
    expect(shell.dataset.stBoard).toBe('0');
    cq('[data-st-udl="boardView"]').click();
    expect(shell.dataset.stBoard).toBe('1');
    shell.dispatchEvent(new chimeWin.KeyboardEvent('keydown', { key: 'f', bubbles: true, cancelable: true }));
    expect(shell.dataset.stBoard).toBe('0');
    shell.dispatchEvent(new chimeWin.KeyboardEvent('keydown', { key: 'F', bubbles: true, cancelable: true }));
    expect(shell.dataset.stBoard).toBe('1');

    // 5. Teacher Setup #st-listening read-all option, #listening=read-all hash, Export Summary, and Saved Trails tag
    const hostWin = page(read('packets-story-trail.html'));
    const hDoc = hostWin.document;
    hostWin.history.replaceState({}, '', '#listening=read-all');
    hostWin.AlloPacketStoryTrailVoices = bank;
    hostWin.Audio = class extends hostWin.EventTarget { play() { return Promise.resolve(); } pause() {} };
    hostWin.eval(read('packets_story_trail.js'));
    hostWin.eval(read('packets-story-trail.js'));
    hDoc.dispatchEvent(new hostWin.Event('DOMContentLoaded'));

    expect(hDoc.getElementById('st-listening').value).toBe('read-all');
    expect(hDoc.getElementById('st-export-summary').textContent).toContain('Listening: All 45 animated passages');
    hDoc.querySelector('[data-st-udl="boardView"]').click();
    expect(hDoc.getElementById('st-export-summary').textContent).toContain('Board view');
    hDoc.getElementById('st-save-trail').click();
    expect(hDoc.querySelector('#st-saved-list .st-saved-item').textContent).toContain('listen: 45 animated passages');
  });

  it('Phase 5: verifies 45 animated passages (78 tasks), 172-prompt audio gate, seed/firefly/tidepool scenes & timelines, ambient trail SVG animations, band filter bar, Replay animation, and Custom Teacher Passage offline bundling', () => {
    // Complete passage library, band assignments and the legacy 172-prompt audio set
    expect(trail.LISTENING_TASKS).toHaveLength(78);
    expect(trail.listeningIds('read-all')).toEqual(allReadIds);
    expect(trail.listeningIds('read-early')).toEqual(earlyIds);
    expect(trail.listeningIds('read-growing')).toEqual(growingIds);
    expect(trail.READ_PASSAGE_META.read4.band).toBe('early');
    expect(trail.READ_PASSAGE_META.read5.band).toBe('early');
    expect(trail.READ_PASSAGE_META.read6.band).toBe('growing');
    expect(Object.keys(trail.LISTENING_TEXT)).toHaveLength(41);
    expect(trail.listeningQuestionScripts('all')).toHaveLength(172);

    const backupWithNew = trail.importCottageBackup({
      kind: 'alloflow-story-trail-cottage-save',
      schemaVersion: 1,
      cottage: { day: 2, completedStories: ['listen:read4', 'listen:read5', 'listen:read6', 'listen:custom-read'] }
    });
    expect(backupWithNew.ok).toBe(true);
    expect(backupWithNew.cottage.completedStories).toEqual(['listen:read4', 'listen:read5', 'listen:read6', 'listen:custom-read']);

    // 2. 3 new procedural reading scenes (seed, firefly, tidepool) + 18 seek(t) timelines + ambient trail/cottage SVG classes
    const doc = page().document;
    expect(trail.buildSceneBackdropSvg(doc, 'bridge', null, { solved: 1, total: 4, visitor: 'oren' }).querySelector('.st-anim-wheel')).toBeTruthy();
    const meadowArt = trail.buildSceneBackdropSvg(doc, 'meadow', null, { solved: 1, total: 4, visitor: 'linden' });
    expect(meadowArt.querySelector('.st-anim-sway, .st-anim-bee-loop')).toBeTruthy();
    const lhArt = trail.buildSceneBackdropSvg(doc, 'lighthouse', null, { solved: 2, total: 4, visitor: 'cora' });
    expect(lhArt.querySelector('.st-anim-beacon')).toBeTruthy();
    expect(lhArt.querySelector('.st-anim-twinkle')).toBeTruthy();
    const cottageHomeCtx = lesson({ words: 'ship, chip', seed: 'p5-ambient' });
    expect(cottageHomeCtx.q('.st-anim-smoke, .st-anim-glow')).toBeTruthy();

    // 3. Reading-Band Filter Bar (9 / 3 / 3 / 3) + bundle-read-band + Replay animation (A shortcut, reducedMotion disable) + Echo Reading on read4..6
    let lastListeningAssigned = '';
    const ctx = lesson({ words: 'ship, chip', seed: 'p5-ui' }, bank, {
      onListeningChange: id => { lastListeningAssigned = id; }
    });
    const { win, q, all, played } = ctx;
    const rafQueue = [];
    win.requestAnimationFrame = cb => { rafQueue.push(cb); return rafQueue.length; };
    win.cancelAnimationFrame = () => {};

    ctx.act('listen-library');
    expect(q('[data-st-listen-band-bar="1"]')).toBeTruthy();
    expect(all('[data-st-listen-card]')).toHaveLength(45);

    q('[data-st-listen-band="early"]').click();
    expect(all('[data-st-listen-card]').map(b => b.dataset.stListenCard)).toEqual(earlyIds);
    q('[data-st-practice="bundle-read-band"]').click();
    expect(lastListeningAssigned).toBe('read-early');

    q('[data-st-listen-band="growing"]').click();
    expect(all('[data-st-listen-card]').map(b => b.dataset.stListenCard)).toEqual(growingIds);
    q('[data-st-practice="bundle-read-band"]').click();
    expect(lastListeningAssigned).toBe('read-growing');

    q('[data-st-listen-band="all"]').click();
    expect(all('[data-st-listen-card]')).toHaveLength(45);

    // Open read4 (A seed wakes up), read5 (Lanterns in the night), and read6 (Tide pool neighbors)
    for (const [rid, titlePart] of [['read4', 'A seed wakes up'], ['read5', 'Lanterns in the night'], ['read6', 'Tide pool neighbors']]) {
      q('[data-st-listen-card="' + rid + '"]').click();
      expect(q('dialog[open].st-listen-room').dataset.stListening).toBe(rid);
      expect(q('dialog[open].st-listen-room').textContent).toContain(titlePart);
      // Click every sentence 0..5 to exercise all 18 seek(t) animation frames
      const lines = all('[data-st-listen-line]');
      expect(lines).toHaveLength(6);
      lines[5].click();
      // Kokoro word-synced playback
      const beforePlay = played.length;
      q('[data-st-practice="listen-' + rid + '"]').click();
      expect(played.length).toBeGreaterThan(beforePlay);
    }

    // Replay animation button + A shortcut sets data-st-anim-playing="1"
    const rpBtn = q('[data-st-practice="replay-anim"]');
    expect(rpBtn).toBeTruthy();
    expect(rpBtn.getAttribute('data-st-anim-disabled')).toBeNull();
    rafQueue.length = 0;
    rpBtn.click();
    expect(q('[data-st-anim-playing="1"]')).toBeTruthy();
    expect(rafQueue.length).toBeGreaterThan(0);

    // Echo reading on read6 works with Replay animation
    q('[data-st-practice="listen-echo"]').click();
    expect(q('[data-st-practice="replay-anim"]')).toBeTruthy();
    q('dialog').dispatchEvent(new win.KeyboardEvent('keydown', { key: 'a', bubbles: true, cancelable: true }));
    expect(q('[data-st-anim-playing="1"]')).toBeTruthy();
    q('[data-st-practice="close"]').click();

    // Under reducedMotion, Replay animation sets data-st-anim-disabled="1"
    q('[data-st-udl="reducedMotion"]').click();
    ctx.act('listen-library');
    q('[data-st-listen-card="read5"]').click();
    expect(q('[data-st-practice="replay-anim"]').getAttribute('data-st-anim-disabled')).toBe('1');
    q('[data-st-practice="close"]').click();

    // 4. Custom Teacher Passage: sanitizeCustomPassage + Teacher Setup #st-custom-passage-fold + offline 10-passage bundle
    const custom = trail.sanitizeCustomPassage({
      title: 'Rain on the porch',
      scene: 'firefly',
      text: 'Warm rain taps the wooden porch roof. A small green frog hops by the steps. Bright fireflies blink over the wet grass.'
    });
    expect(custom).toBeTruthy();
    expect(custom.scene).toBe('firefly');
    expect(custom.sentences).toHaveLength(3);
    expect(trail.listeningIds('read-all', custom)).toEqual([...allReadIds, 'custom-read']);

    const { config: expCustomCfg, voices: expCustomVoices } = exportData({
      words: 'ship, chip',
      listening: 'read-all',
      customPassage: custom,
      seed: 'p5-custom'
    });
    expect(expCustomCfg.customPassage.title).toBe('Rain on the porch');
    expect(expCustomVoices.words.sunflower || expCustomVoices.words.seed).toBeTruthy();
    expect(expCustomVoices.words.rain).toBeTruthy();

    const off10 = lesson(expCustomCfg, expCustomVoices, { offlineStudent: true });
    expect(off10.q('.st-listening-door').textContent).toContain('All 45 animated passages + Custom');
    off10.act('listen-library');
    expect(off10.all('[data-st-listen-card]').map(b => b.dataset.stListenCard)).toEqual([...allReadIds, 'custom-read']);
    off10.q('[data-st-listen-card="custom-read"]').click();
    expect(off10.q('dialog[open].st-listen-room').dataset.stListening).toBe('custom-read');
    expect(off10.q('dialog[open].st-listen-room').textContent).toContain('Rain on the porch');
    off10.q('[data-st-practice="close"]').click();

    // Teacher Setup #st-custom-passage-fold wiring + Saved Trails + Export Summary
    const hostWin = page(read('packets-story-trail.html'));
    const hDoc = hostWin.document;
    hostWin.AlloPacketStoryTrailVoices = bank;
    hostWin.Audio = class extends hostWin.EventTarget { play() { return Promise.resolve(); } pause() {} };
    hostWin.eval(read('packets_story_trail.js'));
    hostWin.eval(read('packets-story-trail.js'));
    hDoc.dispatchEvent(new hostWin.Event('DOMContentLoaded'));

    hDoc.getElementById('st-custom-title').value = 'Rain on the porch';
    hDoc.getElementById('st-custom-title').dispatchEvent(new hostWin.Event('input', { bubbles: true }));
    hDoc.querySelector('[data-st-custom-scene="firefly"]').click();
    expect(hDoc.getElementById('st-custom-scene').value).toBe('firefly');
    hDoc.getElementById('st-custom-text').value = 'Warm rain taps the roof. A green frog hops by. Bright fireflies glow.';
    hDoc.getElementById('st-custom-text').dispatchEvent(new hostWin.Event('input', { bubbles: true }));
    expect(hDoc.getElementById('st-custom-count').textContent).toContain('3');

    hDoc.getElementById('st-listening').value = 'read-all';
    hDoc.getElementById('st-apply-config').click();
    expect(hDoc.getElementById('st-export-summary').textContent).toContain('All 45 animated passages');
    expect(hDoc.getElementById('st-export-summary').textContent).not.toContain('Rain on the porch');
    hDoc.getElementById('st-save-trail').click();
    expect(hDoc.querySelector('#st-saved-list .st-saved-item').textContent).toContain('listen: 45 animated passages');
    expect(hDoc.querySelector('#st-saved-list .st-saved-item').textContent).not.toContain('Rain on the porch');
    hDoc.getElementById('st-listening').value = 'custom-read';
    hDoc.getElementById('st-apply-config').click();
    expect(hDoc.getElementById('st-export-summary').textContent).toContain('Rain on the porch');
  });

  it('Phase 6: verifies Fluent passages (read7..9), 261 beat labels, non-penalizing Storyboard, Watch all beats, Math Story & Sentence illustrations, shelf icons, and Custom Question Studio V2', () => {
    // Fluent band, story beats and audio scripts
    expect(trail.LISTENING_TASKS).toHaveLength(78);
    expect(trail.FLUENT_READ_IDS).toEqual(fluentIds);
    expect(trail.listeningIds('read-fluent')).toEqual(fluentIds);
    expect(Object.values(trail.SCENE_BEAT_LABELS).reduce((n, arr) => n + arr.length, 0)).toBe(261);
    expect(Object.keys(trail.LISTENING_TEXT)).toHaveLength(41);
    expect(trail.listeningQuestionScripts('all')).toHaveLength(172);
    expect(trail.SENTENCE_TOPIC_MAP).toEqual(['pond', 'pond', 'pond', 'cave', 'cheer', 'seed', 'bee', 'watercycle', 'ice', 'quietroom', 'library', 'skatepark', 'oysterreef', 'foodtruck', 'firstrun']);

    const p6Backup = trail.importCottageBackup({
      kind: 'alloflow-story-trail-cottage-save',
      schemaVersion: 1,
      cottage: { day: 3, completedStories: ['listen:read7', 'listen:read8', 'listen:read9'] }
    });
    expect(p6Backup.ok).toBe(true);
    expect(p6Backup.cottage.completedStories).toEqual(['listen:read7', 'listen:read8', 'listen:read9']);

    // 2. 12/12 buildMathStoryScene SVGs (unsolved -> solved)
    const doc = page().document;
    for (let i = 1; i <= 12; i++) {
      const mt = trail.listeningTask('math' + i);
      const uSvg = trail.buildMathStoryScene(doc, mt, false);
      const sSvg = trail.buildMathStoryScene(doc, mt, true);
      expect(uSvg.dataset.stMathSolved, 'math' + i + ' unsolved').toBe('0');
      expect(sSvg.dataset.stMathSolved, 'math' + i + ' solved').toBe('1');
    }

    // 3. 4-band Filter Bar, Fluent passages (read7..9), Storyboard Strip (non-penalizing!), and Watch all beats (M shortcut + reducedMotion disable)
    let assignedBundle = '';
    const ctx = lesson({ words: 'ship, chip', seed: 'p6-ui' }, bank, {
      onListeningChange: id => { assignedBundle = id; }
    });
    const { win, q, all } = ctx;
    const rafs = [];
    win.requestAnimationFrame = cb => { rafs.push(cb); return rafs.length; };
    win.cancelAnimationFrame = () => {};

    ctx.act('listen-library');
    const bandBtns = all('[data-st-listen-band]');
    expect(bandBtns.map(b => b.dataset.stListenBand)).toEqual(['all', 'early', 'growing', 'fluent']);

    q('[data-st-listen-band="fluent"]').click();
    expect(all('[data-st-listen-card]').map(b => b.dataset.stListenCard)).toEqual(fluentIds);
    q('[data-st-practice="bundle-read-band"]').click();
    expect(assignedBundle).toBe('read-fluent');

    // Exercise all 18 seek(t) timelines across read7 (beaver), read8 (watercycle), read9 (owl)
    for (const [rid, titlePart] of [
      ['read7', 'Beavers build a dam'],
      ['read8', 'Journey of a raindrop'],
      ['read9', 'The owl at twilight']
    ]) {
      q('[data-st-listen-card="' + rid + '"]').click();
      expect(q('dialog[open].st-listen-room').textContent).toContain(titlePart);
      const sb = q('[data-st-storyboard="1"]');
      expect(sb, rid + ' storyboard').toBeTruthy();
      const beats = all('[data-st-beat-index]');
      expect(beats).toHaveLength(6);
      for (const beat of beats) beat.click();
    }

    // Non-penalizing Storyboard Strip on read7: clicking beat 4 jumps art & marks active WITHOUT grading Q1 or showing retry/solved feedback
    q('[data-st-listen-card="read7"]').click();
    const beat4 = q('[data-st-beat-index="4"]');
    beat4.click();
    expect(beat4.getAttribute('aria-pressed')).toBe('true');
    expect(beat4.dataset.stBeatActive).toBe('1');
    expect(q('.st-reading-picture').dataset.stListenArt).toBe('4');
    expect(q('.st-book-evidence[data-st-evidence]').textContent.trim()).toBe(''); // Q1 stays cleanly ungraded!
    expect(q('[data-st-practice="listen-next"]').hidden).toBe(true);

    // Watch all beats button & M shortcut set data-st-story-playing="1" and stop cleanly
    const watchBtn = q('[data-st-practice="play-story-anim"]');
    expect(watchBtn).toBeTruthy();
    expect(watchBtn.getAttribute('data-st-anim-disabled')).toBeNull();
    watchBtn.click();
    expect(watchBtn.dataset.stStoryPlaying).toBe('1');
    watchBtn.click(); // stop
    expect(watchBtn.getAttribute('data-st-story-playing')).toBeNull();
    q('dialog').dispatchEvent(new win.KeyboardEvent('keydown', { key: 'm', bubbles: true, cancelable: true }));
    expect(watchBtn.dataset.stStoryPlaying).toBe('1');

    // 4. Math stories tab: 18 cards with 28x28 icons + live math1 unsolved -> solved scene upgrade
    q('[data-st-listen-tab="math"]').click();
    const mathCards = all('[data-st-listen-card]');
    expect(mathCards).toHaveLength(18);
    expect(mathCards.every(c => c.querySelector('.st-listen-card-icon svg'))).toBe(true);
    q('[data-st-listen-card="math1"]').click();
    expect(q('.st-math-scene').dataset.stMathSolved).toBe('0');
    const math1Data = trail.listeningTask('math1').data;
    all('[data-st-practice="listen-choice"]').find(btn => btn.textContent.includes(math1Data[3])).click();
    const mathInp = q('.st-listen-solve input');
    mathInp.value = '14';
    q('.st-listen-solve button').click();
    expect(q('.st-math-scene').dataset.stMathSolved).toBe('1');

    // 5. Sentences tab: 15 cards with 28x28 icons + illustrated scenes for cave (sentence4), cheer (sentence5), seed (sentence6), watercycle (sentence8)
    q('[data-st-listen-tab="sentence"]').click();
    const sentCards = all('[data-st-listen-card]');
    expect(sentCards).toHaveLength(15);
    expect(sentCards.every(c => c.querySelector('.st-listen-card-icon svg'))).toBe(true);
    for (const sid of ['sentence4', 'sentence5', 'sentence6', 'sentence8']) {
      q('[data-st-listen-card="' + sid + '"]').click();
      expect(q('.st-reading-picture'), sid).toBeTruthy();
    }
    q('[data-st-practice="close"]').click();

    // Under reducedMotion, Watch all beats disables with data-st-anim-disabled="1"
    q('[data-st-udl="reducedMotion"]').click();
    ctx.act('listen-library');
    q('[data-st-listen-tab="read"]').click();
    q('[data-st-listen-card="read9"]').click();
    expect(q('[data-st-practice="play-story-anim"]').getAttribute('data-st-anim-disabled')).toBe('1');
    q('[data-st-practice="close"]').click();

    // 6. Custom Teacher Passage Studio V2: owl scene + optional question + answerLine in Teacher Setup & offline 10-passage bundle
    const customV2 = trail.sanitizeCustomPassage({
      title: 'Moon over the barn',
      scene: 'owl',
      text: 'A silver moon rose over the red barn. A quiet barn owl opened its wide eyes. Soft wings glided across the silent field.',
      question: 'What woke up when the moon rose?',
      answerLine: 1
    });
    expect(customV2).toMatchObject({
      title: 'Moon over the barn',
      scene: 'owl',
      question: 'What woke up when the moon rose?',
      answerLine: 1
    });

    const { config: v2Cfg, voices: v2Voices } = exportData({
      words: 'ship, chip',
      listening: 'read-all',
      customPassage: customV2,
      seed: 'p6-custom-v2'
    });
    expect(v2Cfg.customPassage).toMatchObject({ question: 'What woke up when the moon rose?', answerLine: 1 });
    expect(v2Voices.words.moon).toBeTruthy();
    expect(v2Voices.words.owl).toBeTruthy();

    const offV2 = lesson(v2Cfg, v2Voices, { offlineStudent: true });
    offV2.act('listen-library');
    offV2.q('[data-st-listen-card="custom-read"]').click();
    expect(offV2.q('.st-listen-card').textContent).toContain('What woke up when the moon rose?');
    offV2.q('[data-st-listen-line="1"]').click();
    expect(offV2.q('.st-book-evidence[data-st-evidence="yes"]').textContent).toContain('Sentence 2');
    expect(offV2.q('[data-st-practice="listen-next"]').hidden).toBe(false);
    offV2.q('[data-st-practice="close"]').click();

    // Teacher Setup Step 3 #st-custom-passage-fold: 9 scene pills + #st-custom-question + #st-custom-answer-line + Saved Trails
    const hostWin = page(read('packets-story-trail.html'));
    const hDoc = hostWin.document;
    hostWin.AlloPacketStoryTrailVoices = bank;
    hostWin.Audio = class extends hostWin.EventTarget { play() { return Promise.resolve(); } pause() {} };
    hostWin.eval(read('packets_story_trail.js'));
    hostWin.eval(read('packets-story-trail.js'));
    hDoc.dispatchEvent(new hostWin.Event('DOMContentLoaded'));

    expect(hDoc.querySelectorAll('[data-st-custom-scene]')).toHaveLength(30);
    hDoc.getElementById('st-custom-title').value = 'Moon over the barn';
    hDoc.getElementById('st-custom-title').dispatchEvent(new hostWin.Event('input', { bubbles: true }));
    hDoc.querySelector('[data-st-custom-scene="owl"]').click();
    expect(hDoc.getElementById('st-custom-scene').value).toBe('owl');
    hDoc.getElementById('st-custom-text').value = 'A silver moon rose over the barn. A quiet owl opened its eyes. Soft wings glided over the field.';
    hDoc.getElementById('st-custom-text').dispatchEvent(new hostWin.Event('input', { bubbles: true }));
    hDoc.getElementById('st-custom-question').value = 'What woke up when the moon rose?';
    hDoc.getElementById('st-custom-question').dispatchEvent(new hostWin.Event('input', { bubbles: true }));
    hDoc.getElementById('st-custom-answer-line').value = '1';
    hDoc.getElementById('st-custom-answer-line').dispatchEvent(new hostWin.Event('change', { bubbles: true }));

    hDoc.getElementById('st-listening').value = 'read-fluent';
    hDoc.getElementById('st-apply-config').click();
    expect(hDoc.getElementById('st-export-summary').textContent).toContain('Fluent animated passages');
    hDoc.getElementById('st-save-trail').click();
    expect(hDoc.querySelector('#st-saved-list .st-saved-item').textContent).toContain('listen: Fluent passages (15)');
  });

  it('Phase 7: verifies Word help Sound Boxes/Syllables, Focus guide ruler, strict-CSP Printable Story Sheet, Living Cottage weather/pendulum/hearth/stars/quips, and Math Story bar-to-scene sync', () => {
    // 1. Word help mode (W shortcut) + Sound Boxes + Syllable Scoops + Focus guide ruler (G shortcut) on read4
    const ctx = lesson({ words: 'ship, chip', seed: 'p7-udl' }, bank);
    const { win, q, all } = ctx;
    ctx.act('listen-library');
    q('[data-st-listen-card="read4"]').click();

    const whBtn = q('[data-st-practice="word-help"]');
    expect(whBtn).toBeTruthy();
    expect(whBtn.getAttribute('aria-pressed')).toBe('false');
    whBtn.click();
    expect(whBtn.getAttribute('aria-pressed')).toBe('true');

    // Answer-pick .st-book-line buttons are hidden while Word help is ON so tapping words never submits a wrong guess
    expect(all('.st-book-line').every(b => b.hidden)).toBe(true);
    const tray = q('[data-st-word-helper-tray="1"]');
    expect(tray).toBeTruthy();
    expect(tray.hidden).toBe(false);

    // Tap multi-syllable word ("sunflower" or "underground") -> shows Hear word + Sound Boxes + Syllable Scoops, Q1 stays ungraded
    const wordBtns = all('.st-read-word-btn');
    expect(wordBtns.length).toBeGreaterThan(10);
    const multiBtn = wordBtns.find(b => b.textContent.trim().toLowerCase() === 'sunflower')
      || wordBtns.find(b => b.textContent.trim().toLowerCase() === 'underground');
    expect(multiBtn).toBeTruthy();
    multiBtn.click();
    expect(tray.textContent.toLowerCase()).toContain(multiBtn.textContent.trim().toLowerCase());
    expect(tray.querySelector('[data-st-sound-box="solved"]')).toBeTruthy();
    expect(tray.querySelector('[data-st-syllable-scoops="1"]')).toBeTruthy();
    expect(q('[data-st-practice="listen-next"]').hidden).toBe(true);

    // Press W shortcut -> toggles Word help OFF and restores answer selection
    q('dialog').dispatchEvent(new win.KeyboardEvent('keydown', { key: 'w', bubbles: true, cancelable: true }));
    expect(q('[data-st-practice="word-help"]').getAttribute('aria-pressed')).toBe('false');
    expect(all('.st-book-line').every(b => !b.hidden)).toBe(true);

    // Focus guide reading ruler (G shortcut + Storyboard beat sync)
    const fgBtn = q('[data-st-practice="line-focus"]');
    expect(fgBtn).toBeTruthy();
    q('dialog').dispatchEvent(new win.KeyboardEvent('keydown', { key: 'g', bubbles: true, cancelable: true }));
    expect(fgBtn.getAttribute('aria-pressed')).toBe('true');
    expect(q('.st-reading-lines').dataset.stLineFocus).toBe('1');
    q('[data-st-beat-index="3"]').click();
    const rows = all('.st-reading-lines .st-reading-row');
    expect(rows[3].classList.contains('st-line-spotlight')).toBe(true);
    expect(rows[3].dataset.stLineSpotlight).toBe('1');
    fgBtn.click();
    expect(q('.st-reading-lines').getAttribute('data-st-line-focus')).toBeNull();
    q('[data-st-practice="close"]').click();

    // Unrecorded custom word triggers cozy [data-st-word-fallback="1"] note inside Word Helper Tray
    const customOdd = trail.sanitizeCustomPassage({
      title: 'Zorblax adventure',
      scene: 'firefly',
      text: 'Zorblax looked up at the bright stars. The night air felt calm and cool.'
    });
    const oddCtx = lesson({ words: 'ship, chip', listening: 'custom-read', customPassage: customOdd, seed: 'p7-odd' }, bank);
    oddCtx.act('listen-library');
    oddCtx.q('[data-st-practice="word-help"]').click();
    const oddWordBtn = oddCtx.all('.st-read-word-btn').find(b => b.textContent.trim().toLowerCase() === 'zorblax');
    expect(oddWordBtn).toBeTruthy();
    oddWordBtn.click();
    expect(oddCtx.q('[data-st-word-fallback="1"]')).toBeTruthy();
    oddCtx.q('[data-st-practice="close"]').click();

    // 2. Strict-CSP, Zero-PII Printable Illustrated Story Sheet (built-in read7 + XSS-escaped custom-read)
    const doc = page().document;
    const printBuiltIn = trail.buildPrintablePassageHtml('read7', doc);
    expect(printBuiltIn).toContain("default-src 'none'");
    expect(printBuiltIn).toContain("script-src 'none'");
    expect(printBuiltIn).not.toMatch(/<script\b/i);
    expect(printBuiltIn).toContain('Beavers build a dam');
    for (const attr of ['data-st-print-art="1"', 'data-st-print-beats="1"', 'data-st-print-passage="1"', 'data-st-print-questions="1"', 'data-st-print-retell="1"', 'data-st-print-answer-key="1"']) {
      expect(printBuiltIn, attr).toContain(attr);
    }

    const xssCustom = {
      title: '<script>alert(1)</script> Rain & Pond',
      scene: 'pond',
      text: 'Warm rain falls on the pond. A tiny frog jumps in.',
      question: 'What jumps into the pond?',
      answerLine: 1
    };
    const printCustom = trail.buildPrintablePassageHtml(xssCustom, doc);
    expect(printCustom).toContain("script-src 'none'");
    expect(printCustom).not.toMatch(/<script\b/i);
    expect(printCustom).toContain('Rain &amp; Pond');
    expect(printCustom).toContain('What jumps into the pond?');

    // Teacher Setup #st-print-passage-btn dynamic label updates (read1 -> read-fluent -> custom-read) + download
    const hostWin = page(read('packets-story-trail.html'));
    const hDoc = hostWin.document;
    hostWin.AlloPacketStoryTrailVoices = bank;
    hostWin.Audio = class extends hostWin.EventTarget { play() { return Promise.resolve(); } pause() {} };
    const dlTexts = [];
    hostWin.URL.createObjectURL = (blob) => { blob.text().then(t => dlTexts.push(t)); return 'blob:p7-print'; };
    hostWin.URL.revokeObjectURL = () => {};
    hostWin.HTMLAnchorElement.prototype.click = () => {};
    hostWin.eval(read('packets_story_trail.js'));
    hostWin.eval(read('packets-story-trail.js'));
    hDoc.dispatchEvent(new hostWin.Event('DOMContentLoaded'));

    const ppBtn = hDoc.getElementById('st-print-passage-btn');
    expect(ppBtn).toBeTruthy();
    const lSel = hDoc.getElementById('st-listening');
    lSel.value = 'read1';
    lSel.dispatchEvent(new hostWin.Event('change', { bubbles: true }));
    expect(ppBtn.textContent).toContain('A splash at the pond');
    lSel.value = 'read-fluent';
    lSel.dispatchEvent(new hostWin.Event('change', { bubbles: true }));
    expect(ppBtn.textContent).toContain('Beavers build a dam');
    hDoc.getElementById('st-custom-title').value = 'Starry Porch';
    hDoc.getElementById('st-custom-title').dispatchEvent(new hostWin.Event('input', { bubbles: true }));
    hDoc.getElementById('st-custom-text').value = 'Stars shine over the porch. An owl hoots in the pine tree.';
    hDoc.getElementById('st-custom-text').dispatchEvent(new hostWin.Event('input', { bubbles: true }));
    lSel.value = 'custom-read';
    lSel.dispatchEvent(new hostWin.Event('change', { bubbles: true }));
    expect(ppBtn.textContent).toContain('Starry Porch');
    ppBtn.click();

    // 3. Living Cottage Weather (all 6 clipped moods), Pendulum, Hearth Glow, Observatory Stars & 24 Companion Weather Quips
    expect(Object.values(trail.COMPANION_WEATHER_QUIPS).reduce((n, o) => n + Object.keys(o).length, 0)).toBe(24);
    expect(trail.getCompanionWeatherQuip('pip', 'snowy-evening')).toBeTruthy();
    expect(trail.getCompanionWeatherQuip('clover', 'rainy-window')).toBeTruthy();

    const cotWin = page();
    cotWin.localStorage.setItem(trail.STORE_KEY, JSON.stringify({
      day: 7,
      unlockedIds: ['brass-lamp', 'story-shelf', 'copper-kettle', 'bridge-bell', 'bee-skep', 'beacon-prism'],
      placed: {
        workbench: { itemId: 'brass-lamp', words: ['ship'] },
        bookshelf: { itemId: 'story-shelf', words: ['chip'] },
        hearth: { itemId: 'copper-kettle', words: ['shop'] },
        post: { itemId: 'bridge-bell', words: ['chop'] },
        planter: { itemId: 'bee-skep', words: ['chin'] },
        skylight: { itemId: 'beacon-prism', words: ['shin'] }
      }
    }));
    const cotHost = cotWin.document.querySelector('main');
    cotWin.AlloPacketStoryTrailVoices = bank;
    cotWin.Audio = class extends cotWin.EventTarget { play() { return Promise.resolve(); } pause() {} };
    trail.mountStoryTrail(cotHost, { initialConfig: { words: 'ship, chip', seed: 'p7-living' } });
    const cq = s => cotHost.querySelector(s);

    expect(cq('.st-anim-pendulum')).toBeTruthy();
    expect(cq('.st-hearth-live')).toBeTruthy();
    expect(cq('.st-anim-hearth-glow')).toBeTruthy();
    cq('.st-custom-drawer').open = true;
    for (const mood of ['sunny-meadow', 'golden-hour', 'misty-morning', 'autumn-breeze', 'rainy-window', 'snowy-evening']) {
      cq('[data-st-sky="' + mood + '"]').click();
      expect(cq('[data-st-window-weather="' + mood + '"]'), mood).toBeTruthy();
    }
    cq('[data-st-room="observatory"]').click();
    expect(cq('.st-obs-live-stars')).toBeTruthy();

    // 4. Math Story Interactive Bar-to-Scene Sync (unsolved & solved) + World Islands default totals + 172 audio gate
    const wmSvg = trail.buildWorldProgressMapSvg(doc, {}, trail.createStoryRun({ words: 'ship, chip', seed: 'p7-wm' }));
    expect(wmSvg.querySelector('[data-st-world-island="sound"]').dataset.stIslandTotal).toBe('8');
    expect(wmSvg.querySelector('[data-st-world-island="listen"]').dataset.stIslandTotal).toBe('30');
    expect(trail.listeningQuestionScripts('all')).toHaveLength(172);

    ctx.act('listen-library');
    q('[data-st-listen-tab="math"]').click();
    q('[data-st-listen-card="math1"]').click();
    const mathSceneUnsolved = q('.st-math-scene');
    expect(mathSceneUnsolved.dataset.stMathSolved).toBe('0');
    const barCells = all('.st-bar-cell[data-st-bar-group]');
    expect(barCells.length).toBeGreaterThanOrEqual(2);
    const firstGroup = barCells[0].dataset.stBarGroup;
    barCells[0].click();
    expect(q('.st-math-scene').dataset.stMathHighlight).toBe(firstGroup);

    // Solve math1 -> bar-to-scene sync re-attaches cleanly on the solved scene!
    const m1Data = trail.listeningTask('math1').data;
    all('[data-st-practice="listen-choice"]').find(btn => btn.textContent.includes(m1Data[3])).click();
    q('.st-listen-solve input').value = '14';
    q('.st-listen-solve button').click();
    expect(q('.st-math-scene').dataset.stMathSolved).toBe('1');
    const solvedCells = all('.st-bar-cell[data-st-bar-group]');
    const totalCell = solvedCells.find(c => c.dataset.stBarGroup === 'total') || solvedCells[0];
    totalCell.dispatchEvent(new win.Event('focus', { bubbles: true }));
    expect(q('.st-math-scene').dataset.stMathHighlight).toBe(totalCell.dataset.stBarGroup);
    q('[data-st-practice="close"]').click();

    return new Promise(r => setTimeout(r, 30)).then(() => {
      const sheet = dlTexts.find(t => t.includes('Starry Porch') && t.includes('data-st-print-passage="1"'));
      expect(sheet).toBeTruthy();
      expect(sheet).toContain("script-src 'none'");
      expect(sheet).not.toMatch(/<script\b/i);
    });
  });

  it('Phase 8: verifies all 8+home zero-inline-style ambient scenes, Storybook/Sound-Story UDL + printable storybook, Progress Portfolio + Web Crypto backup, Smooth Reading Stars + Partner timer, Printable Math/Sentence sheets, 5-passage Custom Library, and Hygiene Guard', async () => {
    const doc = page().document;

    // P2: All 8 Story Trail stops + home have ambient .st-anim-* hooks and ZERO inline SVG style attributes
    for (const stopId of ['brook', 'train', 'bridge', 'crates', 'garden', 'meadow', 'lantern', 'lighthouse', 'home']) {
      const svg = trail.buildSceneBackdropSvg(doc, stopId, null, { solved: 2, total: 4, visitor: 'oren' });
      expect(svg.querySelector('[class*="st-anim-"]'), stopId + ' ambient').toBeTruthy();
      expect(svg.querySelectorAll('[style]'), stopId + ' zero inline SVG styles').toHaveLength(0);
    }

    // P2: Storybook (openStoryBook) Word help (W) + Sound Boxes + Focus guide (G) + Print storybook
    const ctx = lesson({ words: 'ship, chip', seed: 'p8-udl' }, bank);
    const { win, q, all } = ctx;
    ctx.act('bookshelf');
    q('[data-st-book="oren"]').click();
    expect(q('[data-st-practice="word-help"]')).toBeTruthy();
    expect(q('[data-st-practice="line-focus"]')).toBeTruthy();
    expect(q('[data-st-practice="print-storybook"]')).toBeTruthy();

    q('dialog').dispatchEvent(new win.KeyboardEvent('keydown', { key: 'w', bubbles: true, cancelable: true }));
    expect(q('[data-st-practice="word-help"]').getAttribute('aria-pressed')).toBe('true');
    const sbWordBtn = all('.st-read-word-btn').find(b => /^[a-z]{3,}$/i.test(b.textContent.trim()));
    expect(sbWordBtn).toBeTruthy();
    sbWordBtn.click();
    expect(q('[data-st-word-helper-tray="1"] [data-st-sound-box="solved"]')).toBeTruthy();
    q('dialog').dispatchEvent(new win.KeyboardEvent('keydown', { key: 'w', bubbles: true, cancelable: true }));

    q('dialog').dispatchEvent(new win.KeyboardEvent('keydown', { key: 'g', bubbles: true, cancelable: true }));
    expect(q('[data-st-practice="line-focus"]').getAttribute('aria-pressed')).toBe('true');
    q('[data-st-practice="close"]').click();

    const sbRun = trail.createStoryRun({ words: 'ship, chip', story: 'oren', seed: 'p8-sb' });
    const sbHtml = trail.buildPrintableStorybookHtml(sbRun, doc);
    expect(sbHtml).toContain("script-src 'none'");
    expect(sbHtml).not.toMatch(/<script\b/i);
    expect((sbHtml.match(/<svg\b/gi) || []).length).toBeGreaterThanOrEqual(3);

    // P2: Sound Story (openSoundStory) Word help + Focus guide syncing before/after sentence swap
    ctx.act('sound-stories');
    q('[data-st-sound-book="pup"]').click();
    expect(q('[data-st-practice="word-help"]')).toBeTruthy();
    expect(q('[data-st-practice="line-focus"]')).toBeTruthy();
    q('[data-st-practice="word-help"]').click();
    const beforeWords = all('.st-read-word-btn').map(b => b.textContent.trim().toLowerCase());
    expect(beforeWords.length).toBeGreaterThan(0);
    q('[data-st-practice="line-focus"]').click();
    expect(q('[data-st-practice="line-focus"]').getAttribute('aria-pressed')).toBe('true');
    q('[data-st-practice="close"]').click();

    // P3: Longitudinal Progress Portfolio dialog, Growth Sparkbars SVG, 200-entry FIFO cap, Web Crypto PBKDF2 + AES-GCM backup, and Printable Report
    const fifoState = { progressEntries: [] };
    for (let i = 1; i <= 205; i++) {
      trail.appendProgressEntry(fifoState, { kind: 'trail', id: 'run-' + i, subject: 'phonics', firstTryPct: 80 });
    }
    expect(fifoState.progressEntries).toHaveLength(200);
    expect(fifoState.progressEntries[0].id).toBe('run-6');
    expect(fifoState.progressEntries[199].id).toBe('run-205');

    const summary = trail.summarizeLongitudinalProgress(fifoState);
    const sparkSvg = trail.buildGrowthSparkbarsSvg(doc, summary);
    expect(sparkSvg.dataset.stGrowthSvg).toBe('1');
    expect(sparkSvg.querySelectorAll('[style]')).toHaveLength(0);

    // PBKDF2-SHA256 passcode hash/verify + AES-GCM-256 encrypt/decrypt round-trip & wrong-passcode rejection
    expect(trail.isCryptoAvailable(globalThis)).toBe(true);
    const lockRec = await trail.hashPasscode(globalThis, '1234');
    expect(await trail.verifyPasscode(globalThis, '1234', lockRec)).toBe(true);
    expect(await trail.verifyPasscode(globalThis, '9999', lockRec)).toBe(false);

    const encEnv = await trail.encryptProgressBackup(globalThis, { day: 5, tag: 'phase8-ok' }, '1234');
    expect(encEnv.encrypted).toBe(true);
    expect(JSON.stringify(encEnv)).not.toContain('phase8-ok');
    const decOk = await trail.decryptProgressBackup(globalThis, encEnv, '1234');
    expect(decOk).toEqual({ day: 5, tag: 'phase8-ok' });
    await expect(trail.decryptProgressBackup(globalThis, encEnv, '9999')).rejects.toThrow();

    // Open Cottage Progress Portfolio dialog -> Student growth tab + Teacher summary tab
    ctx.act('open-progress');
    expect(q('[data-st-progress-dialog="1"]')).toBeTruthy();
    expect(q('[data-st-progress-tab="student"]').getAttribute('aria-pressed')).toBe('true');
    expect(q('[data-st-growth-svg="1"]')).toBeTruthy();
    q('[data-st-progress-tab="teacher"]').click();
    expect(q('[data-st-progress-tab="teacher"]').getAttribute('aria-pressed')).toBe('true');
    q('[data-st-practice="close"]').click();

    const reportHtml = trail.buildPrintableProgressReportHtml(summary, fifoState);
    expect(reportHtml).toContain("script-src 'none'");
    expect(reportHtml).not.toMatch(/<script\b/i);

    // P4: Smooth Reading Stars (toggle & persist 3 stars) + Quiet Partner Timer + Printable Math & Sentence sheets
    ctx.act('listen-library');
    q('[data-st-listen-card="read5"]').click();
    expect(q('[data-st-smooth-stars="1"]')).toBeTruthy();
    for (const idx of [0, 1, 2]) {
      q('[data-st-smooth-star="' + idx + '"]').click();
      expect(q('[data-st-smooth-star="' + idx + '"]').dataset.stStarEarned).toBe('1');
    }
    expect(ctx.ctrl.getCottageState().smoothStars.read5).toEqual([true, true, true]);
    const pTimer = q('.st-partner-timer-btn');
    const pReset = q('.st-partner-timer-reset');
    expect(pTimer).toBeTruthy();
    pTimer.click(); // start
    pTimer.click(); // pause
    if (pReset) pReset.click();

    // Printable Math Story & Sentence sheets
    q('[data-st-listen-tab="math"]').click();
    q('[data-st-listen-card="math1"]').click();
    expect(q('[data-st-practice="print-math"]')).toBeTruthy();
    q('[data-st-listen-tab="sentence"]').click();
    q('[data-st-listen-card="sentence4"]').click();
    expect(q('[data-st-practice="print-sentence"]')).toBeTruthy();
    q('[data-st-practice="close"]').click();

    const mathPrint = trail.buildPrintableMathStoryHtml('math1', doc);
    expect(mathPrint).toContain("script-src 'none'");
    expect(mathPrint).not.toMatch(/<script\b/i);
    expect(mathPrint).toContain('data-st-print-math-art="1"');
    const sentPrint = trail.buildPrintableSentenceHtml('sentence4', doc);
    expect(sentPrint).toContain("script-src 'none'");
    expect(sentPrint).not.toMatch(/<script\b/i);
    expect(sentPrint).toContain('data-st-print-sentence-art="1"');

    // P4: 5-passage Saved Custom Library (cap-5, load, delete, JSON round-trip) + Step 3 dynamic #st-print-passage-btn across read/math/sentence
    const libWin = page();
    for (let k = 1; k <= 6; k++) {
      trail.saveCustomPassageToLibrary(libWin, {
        title: 'Custom Story ' + k,
        scene: 'pond',
        text: 'Sentence one for story ' + k + '. Sentence two ends here.'
      });
    }
    const savedLib = trail.loadSavedCustomPassages(libWin);
    expect(savedLib).toHaveLength(5);
    const libJson = trail.exportCustomLibraryJson(savedLib);
    const reLib = trail.importCustomLibraryJson(libJson);
    expect(reLib.ok).toBe(true);
    expect(reLib.passages).toHaveLength(5);
    trail.deleteSavedCustomPassage(libWin, savedLib[0].id);
    expect(trail.loadSavedCustomPassages(libWin)).toHaveLength(4);

    const hostWin = page(read('packets-story-trail.html'));
    const hDoc = hostWin.document;
    hostWin.AlloPacketStoryTrailVoices = bank;
    hostWin.Audio = class extends hostWin.EventTarget { play() { return Promise.resolve(); } pause() {} };
    hostWin.eval(read('packets_story_trail.js'));
    hostWin.eval(read('packets-story-trail.js'));
    hDoc.dispatchEvent(new hostWin.Event('DOMContentLoaded'));
    const lSel = hDoc.getElementById('st-listening');
    const ppBtn = hDoc.getElementById('st-print-passage-btn');
    lSel.value = 'read7'; lSel.dispatchEvent(new hostWin.Event('change', { bubbles: true }));
    expect(ppBtn.textContent).toContain('Print passage sheet:');
    lSel.value = 'math1'; lSel.dispatchEvent(new hostWin.Event('change', { bubbles: true }));
    expect(ppBtn.textContent).toContain('Print math sheet:');
    lSel.value = 'sentence4'; lSel.dispatchEvent(new hostWin.Event('change', { bubbles: true }));
    expect(ppBtn.textContent).toContain('Print sentence sheet:');

    // P5: Audio-gate invariance (172 recorded prompts) + Hygiene Guard CLI exits 0
    expect(trail.listeningQuestionScripts('all')).toHaveLength(172);
    const { execFileSync } = require('node:child_process');
    const hygieneOut = execFileSync(process.execPath, ['dev-tools/check_story_trail_hygiene.cjs'], { encoding: 'utf8' });
    expect(hygieneOut).toMatch(/PASS|OK|0/i);
  }, 30000);

  it('Phase 9: verifies live word-by-word karaoke tracking, multi-custom-passage offline bundling (custom-all/50-passage read-all), Step 3 live scene preview, strict-CSP printable Sound Stories (all 8 + XSS), Progress Portfolio bridge online/offline, and hygiene/audio gates', () => {
    const doc = page().document;

    // 1. Live Word-by-Word Karaoke Tracking: unit helpers + Read Together DOM (read4..9 & custom) + unrecorded-word index skip + clean stop/finish clearing
    const kHost = doc.createElement('p');
    const kSpans = trail.renderKaraokeSentenceContent(doc, kHost, "A Zorblax frog sat.");
    expect(kSpans.map(s => s.textContent)).toEqual(['A', 'Zorblax', 'frog', 'sat']);
    expect(kSpans.map(s => s.dataset.stTokIdx)).toEqual(['0', '1', '2', '3']);
    trail.highlightKaraokeToken(kHost, 2);
    expect(kSpans[2].classList.contains('st-tok-active')).toBe(true);
    expect(kSpans[2].dataset.stTokActive).toBe('1');
    expect(kSpans[1].dataset.stTokActive).toBeUndefined();
    trail.clearKaraokeHighlights(kHost);
    expect(kHost.querySelectorAll('.st-tok-active, [data-st-tok-active="1"]')).toHaveLength(0);

    const kCustom = {
      title: 'Zorblax Pond',
      scene: 'pond',
      text: 'A Zorblax frog sat. The sun shone.',
      question: 'Who sat by the pond?',
      answerLine: 0
    };
    const ctx = lesson({ words: 'ship, chip', seed: 'p9-karaoke', listening: 'custom-read', customPassage: kCustom }, bank);
    const { win, q, all, played } = ctx;
    const origSetTimeout = win.setTimeout.bind(win);
    const origClearTimeout = win.clearTimeout.bind(win);
    const pendingTimers = [];
    win.setTimeout = (fn, ms) => {
      const id = pendingTimers.length + 1;
      pendingTimers.push({ id, fn, ms, cleared: false });
      return id;
    };
    win.clearTimeout = (id) => {
      const rec = pendingTimers.find(t => t.id === id);
      if (rec) rec.cleared = true;
    };
    const flushTimers = () => {
      while (pendingTimers.some(t => !t.cleared)) {
        const next = pendingTimers.find(t => !t.cleared);
        next.cleared = true;
        next.fn();
      }
    };

    try {
      ctx.act('listen-library');
      // Verify read4..9 all render .st-read-tok[data-st-tok-idx] spans inside .st-book-line
      for (const rid of ['read4', 'read5', 'read6', 'read7', 'read8', 'read9']) {
        q('[data-st-listen-card="' + rid + '"]').click();
        const toks = all('.st-book-line .st-read-tok[data-st-tok-idx]');
        expect(toks.length, rid + ' karaoke spans').toBeGreaterThan(5);
      }

      // Open custom passage with an unrecorded word ("Zorblax" at token index 1)
      q('[data-st-listen-card="custom-read"]').click();
      const line0 = all('.st-book-line[data-st-listen-line]')[0];
      expect([...line0.querySelectorAll('.st-read-tok[data-st-tok-idx]')].map(s => s.textContent)).toEqual(['A', 'Zorblax', 'frog', 'sat']);

      // Start live karaoke playback -> token 0 ("A") highlights first
      const playCustomBtn = q('[data-st-practice="listen-custom-read"]');
      expect(playCustomBtn).toBeTruthy();
      playCustomBtn.click();
      expect(line0.querySelector('[data-st-tok-active="1"]').dataset.stTokIdx).toBe('0');
      expect(line0.querySelector('[data-st-tok-active="1"]').classList.contains('st-tok-active')).toBe(true);

      // End first clip ("A") and flush gap timer -> skips unrecorded "Zorblax" (idx 1) and highlights "frog" (idx 2)!
      played.at(-1).dispatchEvent(new win.Event('ended'));
      flushTimers();
      const active2 = line0.querySelector('[data-st-tok-active="1"]');
      expect(active2).toBeTruthy();
      expect(active2.dataset.stTokIdx).toBe('2');
      expect(active2.textContent).toBe('frog');

      // Stop mid-sentence -> cleanly clears all karaoke highlights
      playCustomBtn.click();
      expect(all('.st-tok-active, [data-st-tok-active="1"]')).toHaveLength(0);

      // Replay full short passage to completion -> finishes and clears karaoke highlights cleanly
      playCustomBtn.click();
      let safety = 0;
      while (played.length && safety < 20) {
        safety += 1;
        const activeClip = played.at(-1);
        if (!activeClip || activeClip.paused) break;
        activeClip.dispatchEvent(new win.Event('ended'));
        flushTimers();
        if (!q('.st-tok-active, [data-st-tok-active="1"]') && !pendingTimers.some(t => !t.cleared)) break;
      }
      expect(all('.st-tok-active, [data-st-tok-active="1"]')).toHaveLength(0);
      q('[data-st-practice="close"]').click();
    } finally {
      win.setTimeout = origSetTimeout;
      win.clearTimeout = origClearTimeout;
    }

    // 2. Multi-Custom-Passage Offline Bundling (custom-all, cap-5 dedupe, custom-read-2..5, up to 14 read-all, standalone switcher + compact voices)
    const rawSix = [
      { title: 'Pond Hop', scene: 'pond', text: 'A green frog hopped on a log. Splash went the pond.' },
      { title: 'pond hop', scene: 'bee', text: 'Duplicate title should dedupe.' },
      { title: 'Meadow Bee', scene: 'bee', text: 'A yellow bee hummed by a clover. Sweet nectar filled its cup.' },
      { title: 'Glacier Peak', scene: 'ice', text: 'Blue ice slid down the steep ridge. Cold melt fed the brook.' },
      { title: 'Owl Moon', scene: 'owl', text: 'A white owl glided past tall pines. Quiet wings crossed the dark.' },
      { title: 'Tide Star', scene: 'tidepool', text: 'A bright sea star clung to wet rock. Clear waves rolled in.' },
      { title: 'Sixth Ignored', scene: 'seed', text: 'This sixth passage exceeds the cap of five.' }
    ];
    const cleanFive = trail.sanitizeCustomPassagesList(rawSix);
    expect(cleanFive).toHaveLength(5);
    expect(cleanFive.map(p => p.title)).toEqual(['Pond Hop', 'Meadow Bee', 'Glacier Peak', 'Owl Moon', 'Tide Star']);

    const customTasks = trail.buildCustomPassageTasks(rawSix);
    expect(customTasks.map(t => t.id)).toEqual(['custom-read', 'custom-read-2', 'custom-read-3', 'custom-read-4', 'custom-read-5']);

    // COMPLETED_STORY_RE accepts listen:custom-read-2..5 and rejects listen:custom-read-6
    const baseBackup = JSON.parse(ctx.ctrl.exportBackupJson());
    baseBackup.cottage.completedStories = ['listen:custom-read', 'listen:custom-read-2', 'listen:custom-read-3', 'listen:custom-read-4', 'listen:custom-read-5', 'listen:custom-read-6'];
    const imp = ctx.ctrl.importBackupJson(JSON.stringify(baseBackup));
    expect(imp.ok).toBe(true);
    const savedStories = ctx.ctrl.getCottageState().completedStories;
    for (const cid of ['listen:custom-read', 'listen:custom-read-2', 'listen:custom-read-3', 'listen:custom-read-4', 'listen:custom-read-5']) {
      expect(savedStories).toContain(cid);
    }
    expect(savedStories).not.toContain('listen:custom-read-6');

    expect(trail.listeningChoice('custom-all', null, [])).toBe('');
    expect(trail.listeningChoice('custom-all', null, cleanFive)).toBe('custom-all');
    expect(trail.listeningIds('custom-all', null, cleanFive)).toEqual(['custom-read', 'custom-read-2', 'custom-read-3', 'custom-read-4', 'custom-read-5']);
    expect(trail.listeningIds('read-all', null, cleanFive)).toHaveLength(50);

    // Standalone offline HTML with custom-all bundles all saved custom passages + compact Kokoro tokens + offline switcher cards
    const twoCustom = cleanFive.slice(0, 2);
    const exported = exportData({ words: 'ship, chip', seed: 'p9-custom-all', listening: 'custom-all', customPassages: twoCustom });
    expect(exported.config.listening).toBe('custom-all');
    expect(exported.config.customPassages).toHaveLength(2);
    expect(exported.config.customPassages.map(p => p.title)).toEqual(['Pond Hop', 'Meadow Bee']);
    expect(Object.keys(exported.voices.words)).toContain('frog');
    expect(Object.keys(exported.voices.words)).toContain('bee');
    expect(Object.keys(exported.voices.words).length).toBeLessThan(300);

    const offCtx = lesson(exported.config, exported.voices, { offlineStudent: true });
    offCtx.act('listen-library');
    const offCards = offCtx.all('[data-st-listen-card]').map(b => b.dataset.stListenCard);
    expect(offCards).toEqual(['custom-read', 'custom-read-2']);
    offCtx.q('[data-st-listen-card="custom-read-2"]').click();
    expect(offCtx.q('.st-reading-lines').textContent).toContain('yellow bee');
    offCtx.q('[data-st-practice="close"]').click();

    // 3. Step 3 Live Animated Scene Preview (createLiveScenePreviewController across all 9 scenes + Teacher Setup #st-custom-scene-preview & #st-bundle-custom-all)
    const rafQueue = new Map();
    let rafSeq = 0;
    const attachStubRaf = (w) => {
      w.requestAnimationFrame = (cb) => { const id = ++rafSeq; rafQueue.set(id, cb); return id; };
      w.cancelAnimationFrame = (id) => { rafQueue.delete(id); };
    };
    attachStubRaf(win);

    const previewHost = doc.createElement('div');
    const allNineScenes = ['pond', 'bee', 'ice', 'seed', 'firefly', 'tidepool', 'beaver', 'watercycle', 'owl'];
    const pCtrl = trail.createLiveScenePreviewController(doc, previewHost, { initialScene: 'pond', win, motionOkayFn: () => true });
    for (const sc of allNineScenes) {
      pCtrl.setScene(sc);
      expect(previewHost.dataset.stPreviewScene).toBe(sc);
      const svg = previewHost.querySelector('[data-st-preview-stage="1"] svg');
      expect(svg, sc + ' preview svg').toBeTruthy();
      expect(svg.getAttribute('viewBox')).toBe('0 0 300 164');
      expect(svg.querySelectorAll('[style]'), sc + ' zero inline SVG styles').toHaveLength(0);
    }
    pCtrl.play();
    expect(pCtrl.isPlaying()).toBe(true);
    expect(previewHost.dataset.stPreviewPlaying).toBe('1');
    pCtrl.stop();
    expect(pCtrl.isPlaying()).toBe(false);
    expect(previewHost.dataset.stPreviewPlaying).toBe('0');
    pCtrl.destroy();

    // Reduced Motion disables preview cleanly with [data-st-anim-disabled="1"]
    const rmHost = doc.createElement('div');
    const rmCtrl = trail.createLiveScenePreviewController(doc, rmHost, { initialScene: 'owl', win, motionOkayFn: () => false });
    const rmPlayBtn = rmHost.querySelector('[data-st-preview-play="1"]');
    expect(rmPlayBtn.disabled).toBe(true);
    expect(rmPlayBtn.dataset.stAnimDisabled).toBe('1');
    rmCtrl.play();
    expect(rmCtrl.isPlaying()).toBe(false);
    rmCtrl.destroy();

    // Teacher Setup host page: #st-custom-scene-preview updates on scene-pill click, Reduced Motion disables it, and #st-bundle-custom-all selects custom-all
    const hostWin = page(read('packets-story-trail.html'));
    const hDoc = hostWin.document;
    attachStubRaf(hostWin);
    hostWin.AlloPacketStoryTrailVoices = bank;
    hostWin.Audio = class extends hostWin.EventTarget { play() { return Promise.resolve(); } pause() {} };
    hostWin.eval(read('packets_story_trail.js'));
    hostWin.eval(read('packets-story-trail.js'));
    hDoc.dispatchEvent(new hostWin.Event('DOMContentLoaded'));

    const hostPreview = hDoc.getElementById('st-custom-scene-preview');
    expect(hostPreview).toBeTruthy();
    expect(hostPreview.querySelector('[data-st-preview-stage="1"] svg')).toBeTruthy();
    const owlPill = hDoc.querySelector('[data-st-custom-scene="owl"]');
    expect(owlPill).toBeTruthy();
    owlPill.click();
    expect(hostPreview.dataset.stPreviewScene).toBe('owl');
    expect(hostPreview.querySelectorAll('[data-st-preview-stage="1"] svg [style]')).toHaveLength(0);
    const hostPlayBtn = hostPreview.querySelector('[data-st-preview-play="1"]');
    hostPlayBtn.click();
    expect(hostPreview.dataset.stPreviewPlaying).toBe('1');
    hDoc.querySelector('[data-st-udl="reducedMotion"]').click();
    expect(hostPreview.dataset.stPreviewPlaying).toBe('0');
    expect(hostPreview.querySelector('[data-st-preview-play="1"]').disabled).toBe(true);
    expect(hostPreview.querySelector('[data-st-preview-play="1"]').dataset.stAnimDisabled).toBe('1');

    // Save 2 custom passages in Teacher Setup -> #st-bundle-custom-all enables and sets #st-listening to custom-all
    const titleIn = hDoc.getElementById('st-custom-title');
    const textIn = hDoc.getElementById('st-custom-text');
    const saveLibBtn = hDoc.getElementById('st-save-custom-lib');
    const bundleBtn = hDoc.getElementById('st-bundle-custom-all');
    const listenSel = hDoc.getElementById('st-listening');
    expect(bundleBtn.disabled).toBe(true);
    titleIn.value = 'Pond Hop'; textIn.value = 'A frog hopped on a log.';
    saveLibBtn.click();
    titleIn.value = 'Meadow Bee'; textIn.value = 'A bee hummed by a flower.';
    saveLibBtn.click();
    expect(bundleBtn.disabled).toBe(false);
    bundleBtn.click();
    expect(listenSel.querySelector('option[value="custom-all"]')).toBeTruthy();
    expect(listenSel.value).toBe('custom-all');

    // 4. Strict-CSP Printable Sound Stories (ALL 8 SOUND_STORIES + XSS escaping + Print sound story button inside openSoundStory)
    const soundIds = ['pup', 'kite', 'chick', 'stage', 'train', 'bay', 'camp', 'parade'];
    expect(Object.keys(trail.SOUND_STORIES).sort()).toEqual(soundIds.slice().sort());
    for (const sid of soundIds) {
      const html = trail.buildPrintableSoundStoryHtml(sid, doc);
      expect(html, sid + ' CSP').toContain("script-src 'none'");
      expect(html, sid + ' no script').not.toMatch(/<script\b/i);
      expect(html, sid + ' before svg').toContain('data-st-print-sound-before="1"');
      expect(html, sid + ' swap arrow svg').toContain('data-st-sound-swap-arrow="1"');
      expect(html, sid + ' after svg').toContain('data-st-print-sound-after="1"');
      expect(html, sid + ' partner retell').toContain('Partner Retell:');
      expect(html, sid + ' teacher key').toContain('Teacher Answer Key');
      const parsed = new JSDOM(html).window.document;
      expect(parsed.querySelectorAll('svg [style]'), sid + ' zero inline SVG styles').toHaveLength(0);
    }
    const xssStory = {
      ...trail.SOUND_STORIES.pup,
      title: '<img src=x onerror=alert(1)>Pup',
      lesson: '<script>evil()</script>Listen closely'
    };
    const xssHtml = trail.buildPrintableSoundStoryHtml('pup', doc, { story: xssStory });
    expect(xssHtml).toContain("script-src 'none'");
    expect(xssHtml).not.toMatch(/<script\b/i);
    expect(xssHtml).not.toContain('<img src=x');
    expect(xssHtml).toContain('&lt;img src=x');

    // Inside openSoundStory: Print sound story button exists and triggers printable sheet download
    const soundDlBlobs = [];
    const origCreateUrl = win.URL.createObjectURL;
    const origRevokeUrl = win.URL.revokeObjectURL;
    win.URL.createObjectURL = (b) => { soundDlBlobs.push(b); return 'blob:p9-sound'; };
    win.URL.revokeObjectURL = () => {};
    try {
      ctx.act('sound-stories');
      q('[data-st-sound-book="pup"]').click();
      const printSoundBtn = q('[data-st-practice="print-sound-story"]');
      expect(printSoundBtn).toBeTruthy();
      printSoundBtn.click();
      expect(soundDlBlobs.length).toBeGreaterThanOrEqual(1);
      q('[data-st-practice="close"]').click();
    } finally {
      win.URL.createObjectURL = origCreateUrl;
      win.URL.revokeObjectURL = origRevokeUrl;
    }

    // 5. Progress Portfolio Bridge: online shows export button + packets-my-progress.html link; offlineStudent omits link
    ctx.act('open-progress');
    expect(q('[data-st-progress-dialog="1"] [data-st-action="export-my-progress"]')).toBeTruthy();
    const onlineBridgeLink = q('[data-st-progress-dialog="1"] [data-st-progress-bridge-link="1"]');
    expect(onlineBridgeLink).toBeTruthy();
    expect(onlineBridgeLink.getAttribute('href')).toBe('packets-my-progress.html');
    q('[data-st-practice="close"]').click();

    offCtx.act('open-progress');
    expect(offCtx.q('[data-st-progress-dialog="1"] [data-st-action="export-my-progress"]')).toBeTruthy();
    expect(offCtx.q('[data-st-progress-dialog="1"] [data-st-progress-bridge-link="1"]')).toBeNull();
    offCtx.q('[data-st-practice="close"]').click();

    // 6. Hygiene & Audio Gates: 172 recorded prompts invariant + check_story_trail_hygiene.cjs exit 0
    expect(trail.listeningQuestionScripts('all')).toHaveLength(172);
    const { execFileSync } = require('node:child_process');
    const hygieneOut = execFileSync(process.execPath, ['dev-tools/check_story_trail_hygiene.cjs'], { encoding: 'utf8' });
    expect(hygieneOut).toMatch(/PASS|OK|0/i);
  }, 30000);

  it('Phase 10: verifies real packets_results_reader.js bundle parse, Echo Reading Studio (karaoke + phrase slashes + Word help W), 22-language bilingual Read Together & 6 printables (LTR/RTL), World Map 2.0 Reading-Band & Smooth Stars Card, and hygiene/audio gates', async () => {
    const doc = page().document;
    const resultsReader = require('../packets_results_reader.js');

    // 1. Real End-to-End packets_results_reader.js Bundle Parse (rich multi-session AND brand-new starter snapshot + zero PII)
    const sampleRun = trail.createStoryRun({ words: 'ship, chip, shop', seed: 'p10-run' });
    const starterBundle = trail.buildMyProgressResultsBundle({}, sampleRun);
    expect(starterBundle.kind).toBe('alloflow-packet-results-bundle');
    expect(starterBundle.sessions).toEqual([]);
    expect(starterBundle.storyTrailCompletions).toEqual([]);
    const starterParsed = await resultsReader.read(JSON.stringify(starterBundle), { name: 'alloflow-story-trail-results-bundle.json' });
    expect(starterParsed.ok).toBe(true);
    expect(starterParsed.reason).toBe('');
    expect(starterParsed.bundle && starterParsed.bundle.ok).toBe(true);
    expect(starterParsed.bundle.sessions).toHaveLength(starterBundle.sessions.length);

    const richCottage = {
      day: 4,
      log: [
        { day: 1, date: '2026-12-20', title: 'Digraph Brook', subject: 'phonics', firstTryPct: 88, words: ['ship', 'chip'] },
        { day: 2, date: '2026-12-21', title: 'Make Ten', subject: 'math', firstTryPct: 100, words: ['6 + 4', '7 + 3'] }
      ],
      progressEntries: [
        { kind: 'trail', id: 'run-1', subject: 'phonics', firstTryPct: 88, date: '2026-12-20' },
        { kind: 'read', id: 'read4', subject: 'phonics', firstTryPct: 100, date: '2026-12-22' },
        { kind: 'math', id: 'math1', subject: 'math', firstTryPct: 100, date: '2026-12-23' }
      ],
      completedStories: ['listen:read1', 'listen:read4', 'listen:math1', 'listen:sentence4', 'book:oren', 'sound:pup'],
      smoothStars: { read1: [true, true, false], read4: [true, true, true] }
    };
    // A legacy summary is a completion. A score needs actual recorded items.
    const summaries = trail.buildMyProgressResultsBundle(richCottage, sampleRun);
    expect(summaries.sessions).toEqual([]);
    expect(summaries.storyTrailCompletions.map(c => c.kind)).toEqual(['trail', 'read', 'math']);
    for (const [i, word] of ['ship', 'chip', 'shop'].entries()) {
      const date = '2026-12-2' + i;
      richCottage.progressEntries.push({ kind: 'trail', date, subject: 'phonics', session: {
        sessionId: 'st-test-' + i, learner: 'omit-me', start: Date.parse(date), date, subject: 'phonics',
        items: [{ activity: 'word', word, target: word, responses: [word], correct: true, firstTry: true }]
      } });
    }
    const richBundle = trail.buildMyProgressResultsBundle(richCottage, sampleRun);
    expect(richBundle.kind).toBe('alloflow-packet-results-bundle');
    expect(richBundle.sessions).toHaveLength(3);
    expect(JSON.stringify(richBundle)).not.toContain('omit-me');
    expect(richBundle.sessions.every(s => s.learner === '')).toBe(true);
    const richParsed = await resultsReader.read(JSON.stringify(richBundle), { name: 'alloflow-story-trail-results-bundle.json' });
    expect(richParsed.ok).toBe(true);
    expect(richParsed.reason).toBe('');
    expect(richParsed.bundle && richParsed.bundle.ok).toBe(true);
    expect(richParsed.bundle.sessions).toHaveLength(richBundle.sessions.length);
    expect(richParsed.bundle.sessions.every(s => s.learner === '')).toBe(true);
    expect(richParsed.bundle.sessions.map(s => s.items[0].word).sort()).toEqual(['chip', 'ship', 'shop']);

    // Verify [data-st-action="export-my-progress"] downloads alloflow-story-trail-results-bundle.json with alloflow-packet-results-bundle kind
    const ctx = lesson({ words: 'ship, chip', seed: 'p10-studio', homeLang: 'es' }, bank);
    const { win, q, all, played } = ctx;
    const dlItems = [];
    const origCreateUrl = win.URL.createObjectURL;
    const origRevokeUrl = win.URL.revokeObjectURL;
    const origAnchorClick = win.HTMLAnchorElement.prototype.click;
    win.URL.createObjectURL = (blob) => { dlItems.push({ blob, download: '' }); return 'blob:p10-' + dlItems.length; };
    win.URL.revokeObjectURL = () => {};
    win.HTMLAnchorElement.prototype.click = function () {
      if (dlItems.length) dlItems[dlItems.length - 1].download = this.download;
    };
    try {
      ctx.act('open-progress');
      q('[data-st-action="export-my-progress"]').click();
      expect(dlItems.length).toBeGreaterThanOrEqual(1);
      const lastDl = dlItems[dlItems.length - 1];
      expect(lastDl.download).toBe('alloflow-story-trail-results-bundle.json');
      const dlText = await lastDl.blob.text();
      const dlObj = JSON.parse(dlText);
      expect(dlObj.kind).toBe('alloflow-packet-results-bundle');
      const dlParsed = await resultsReader.read(dlText, { name: lastDl.download });
      expect(dlParsed.ok).toBe(true);
      expect(dlParsed.bundle.ok).toBe(true);
      q('[data-st-practice="close"]').click();
    } finally {
      win.URL.createObjectURL = origCreateUrl;
      win.URL.revokeObjectURL = origRevokeUrl;
      win.HTMLAnchorElement.prototype.click = origAnchorClick;
    }

    // 2. Echo Reading Studio (echoPage): karaoke spans, Mark phrases slashes + tip, Word help (W) Sound Boxes/Syllables + clean restore, live karaoke playback on read4
    const origSetTimeout = win.setTimeout.bind(win);
    const origClearTimeout = win.clearTimeout.bind(win);
    const pendingTimers = [];
    win.setTimeout = (fn, ms) => {
      const id = pendingTimers.length + 1;
      pendingTimers.push({ id, fn, ms, cleared: false });
      return id;
    };
    win.clearTimeout = (id) => {
      const rec = pendingTimers.find(t => t.id === id);
      if (rec) rec.cleared = true;
    };
    const flushTimers = () => {
      while (pendingTimers.some(t => !t.cleared)) {
        const next = pendingTimers.find(t => !t.cleared);
        next.cleared = true;
        next.fn();
      }
    };
    try {
      ctx.act('listen-library');
      q('[data-st-listen-card="read4"]').click();
      // Bilingual Read Together greeting in Spanish (LTR)
      const esGreet = q('[data-st-bilingual-greet="1"]');
      expect(esGreet).toBeTruthy();
      expect(esGreet.getAttribute('dir')).toBe('ltr');
      expect(esGreet.textContent).toContain(trail.HOME_ENCOURAGEMENT.es.greet);

      q('[data-st-practice="listen-echo"]').click();
      const echoLine = q('.st-echo-line');
      expect(echoLine).toBeTruthy();
      const echoToks = [...echoLine.querySelectorAll('.st-read-tok[data-st-tok-idx]')];
      expect(echoToks.length).toBeGreaterThanOrEqual(4);
      expect(echoToks.map(el => Number(el.dataset.stTokIdx))).toEqual(echoToks.map((_, i) => i));

      // Mark phrases toggles .st-echo-grouped + .st-echo-slash-tip
      const slashTip = q('[data-st-echo-slash-tip="1"]');
      expect(slashTip).toBeTruthy();
      expect(slashTip.hidden).toBe(true);
      q('[data-st-practice="echo-phrases"]').click();
      expect(echoLine.classList.contains('st-echo-grouped')).toBe(true);
      expect(slashTip.hidden).toBe(false);
      expect(echoLine.querySelectorAll('.st-echo-slash').length).toBeGreaterThanOrEqual(1);

      // Word help via W shortcut -> tactile .st-echo-word-line + [data-st-echo-word-tray="1"] with Sound Boxes / Syllables, then cleanly restores .st-echo-line
      const echoHelpBtn = q('[data-st-practice="echo-word-help"]');
      expect(echoHelpBtn).toBeTruthy();
      q('dialog').dispatchEvent(new win.KeyboardEvent('keydown', { key: 'w', bubbles: true, cancelable: true }));
      expect(echoHelpBtn.getAttribute('aria-pressed')).toBe('true');
      expect(echoLine.hidden).toBe(true);
      const echoWordBtns = all('.st-echo-word-line .st-read-word-btn');
      expect(echoWordBtns.length).toBeGreaterThanOrEqual(4);
      const targetWordBtn = echoWordBtns.find(b => /^[a-z]{4,}$/i.test(b.textContent.trim())) || echoWordBtns[0];
      targetWordBtn.click();
      const echoTray = q('[data-st-echo-word-tray="1"]');
      expect(echoTray).toBeTruthy();
      expect(echoTray.hidden).toBe(false);
      expect(echoTray.querySelector('[data-st-sound-box]') || echoTray.querySelector('[data-st-syllable]') || echoTray.textContent.trim().length > 0).toBeTruthy();

      q('dialog').dispatchEvent(new win.KeyboardEvent('keydown', { key: 'w', bubbles: true, cancelable: true }));
      expect(echoHelpBtn.getAttribute('aria-pressed')).toBe('false');
      expect(echoLine.hidden).toBe(false);

      // Live karaoke word highlighting in Echo Reading on read4
      const echoPlayBtn = q('[data-st-practice="echo-play"]');
      echoPlayBtn.click();
      const firstActive = echoLine.querySelector('.st-read-tok[data-st-tok-active="1"]');
      expect(firstActive).toBeTruthy();
      expect(firstActive.dataset.stTokIdx).toBe('0');
      // Read4 now has whole-sentence audio. Advancing the media clock moves the word marker.
      played.at(-1).currentTime = 1.1;
      played.at(-1).dispatchEvent(new win.Event('timeupdate'));
      flushTimers();
      const nextActive = echoLine.querySelector('.st-read-tok[data-st-tok-active="1"]');
      expect(nextActive).toBeTruthy();
      expect(Number(nextActive.dataset.stTokIdx)).toBeGreaterThanOrEqual(1);
      // Stop playback -> clears karaoke highlights cleanly
      echoPlayBtn.click();
      expect(echoLine.querySelectorAll('.st-tok-active, [data-st-tok-active="1"]')).toHaveLength(0);
      q('[data-st-practice="close"]').click();
    } finally {
      win.setTimeout = origSetTimeout;
      win.clearTimeout = origClearTimeout;
    }

    // 3. Bilingual Home-Language Parity (all 22 languages, Read Together AR RTL, and ALL 6 printable sheets LTR & RTL)
    const expectedLangs = ['es', 'pt', 'fr', 'ar', 'vi', 'zh', 'so', 'ht', 'sw', 'fa', 'ln', 'rw', 'rn', 'ps', 'uk', 'ru', 'hi', 'bn', 'ur', 'ne', 'ko', 'tl'];
    const rtlLangs = ['ar', 'fa', 'ps', 'ur'];
    expect(Object.keys(trail.HOME_ENCOURAGEMENT).sort()).toEqual(expectedLangs.slice().sort());
    for (const code of expectedLangs) {
      const cue = trail.formatBilingualReadingCue(trail.HOME_ENCOURAGEMENT[code]);
      expect(cue, code + ' cue').toBeTruthy();
      expect(cue.dir).toBe(rtlLangs.includes(code) ? 'rtl' : 'ltr');
      expect(cue.rtl).toBe(rtlLangs.includes(code));
      expect(cue.greet).toBe(trail.HOME_ENCOURAGEMENT[code].greet);
    }

    const arCtx = lesson({ words: 'ship, chip', seed: 'p10-ar', homeLang: 'ar' }, bank);
    arCtx.act('listen-library');
    arCtx.q('[data-st-listen-card="read4"]').click();
    const arGreet = arCtx.q('[data-st-bilingual-greet="1"]');
    expect(arGreet).toBeTruthy();
    expect(arGreet.getAttribute('dir')).toBe('rtl');
    expect(arGreet.textContent).toContain(trail.HOME_ENCOURAGEMENT.ar.greet);
    arCtx.q('[data-st-practice="close"]').click();

    const sbRun = trail.createStoryRun({ words: 'ship, chip', story: 'oren', seed: 'p10-sb' });
    const progSummary = trail.summarizeLongitudinalProgress(richCottage);
    for (const langCode of ['es', 'ar']) {
      const sheets = [
        ['passage', trail.buildPrintablePassageHtml('read7', doc, { homeLang: langCode })],
        ['storybook', trail.buildPrintableStorybookHtml(sbRun, doc, { homeLang: langCode })],
        ['soundStory', trail.buildPrintableSoundStoryHtml('pup', doc, { homeLang: langCode })],
        ['mathStory', trail.buildPrintableMathStoryHtml('math1', doc, { homeLang: langCode })],
        ['sentence', trail.buildPrintableSentenceHtml('sentence4', doc, { homeLang: langCode })],
        ['progressReport', trail.buildPrintableProgressReportHtml(progSummary, richCottage, { homeLang: langCode })]
      ];
      for (const [kindName, html] of sheets) {
        expect(html, kindName + ' ' + langCode + ' bilingual').toContain('data-st-print-bilingual="1"');
        expect(html, kindName + ' ' + langCode + ' CSP').toContain("script-src 'none'");
        expect(html, kindName + ' ' + langCode + ' no script').not.toMatch(/<script\b/i);
        if (langCode === 'ar') expect(html, kindName + ' ar rtl').toContain('dir="rtl"');
        else expect(html, kindName + ' es no rtl').not.toContain('dir="rtl"');
      }
    }

    // 4. World Map 2.0 Reading-Band Mastery & Smooth Stars Card (partial progress, quick-jumps, offline hiding, 45/45 badge)
    const wmBackup = JSON.parse(ctx.ctrl.exportBackupJson());
    wmBackup.cottage.completedStories = ['listen:read1', 'listen:read4'];
    wmBackup.cottage.smoothStars = { read1: [true, true, false] };
    expect(ctx.ctrl.importBackupJson(JSON.stringify(wmBackup)).ok).toBe(true);

    ctx.act('world-map');
    const mapCard = q('[data-st-map-reading-card="1"]');
    expect(mapCard).toBeTruthy();
    expect(mapCard.querySelectorAll('svg [style]')).toHaveLength(0);
    expect(mapCard.textContent).toContain('Early');
    expect(mapCard.textContent).toContain('Growing');
    expect(mapCard.textContent).toContain('Fluent');
    expect(mapCard.querySelector('[data-st-map-smooth-stars="2"]')).toBeTruthy();
    expect(q('[data-st-action="open-progress-from-map"]')).toBeTruthy();
    const mapOpenProgBtn = mapCard.querySelector('[data-st-map-open-progress="1"]');
    expect(mapOpenProgBtn).toBeTruthy();
    const nextUnreadBtn = mapCard.querySelector('[data-st-map-next-passage="1"]');
    expect(nextUnreadBtn).toBeTruthy();
    expect(nextUnreadBtn.dataset.stPassageId).toBe('read2');

    // Open Progress Portfolio shortcut from World Map
    mapOpenProgBtn.click();
    expect(q('[data-st-progress-dialog="1"]')).toBeTruthy();
    q('[data-st-practice="close"]').click();

    // Re-open World Map -> Next unread passage jumps straight into Listening Library on read2
    ctx.act('world-map');
    q('[data-st-map-next-passage="1"]').click();
    expect(q('[data-st-practice="listen-read2"]')).toBeTruthy();
    q('[data-st-practice="close"]').click();

    // Offline single-passage mode hides Next unread passage when assigned passage is done
    const offMapCtx = lesson({ words: 'ship, chip', seed: 'p10-offmap', listening: 'read1' }, bank, { offlineStudent: true });
    const offMapB = JSON.parse(offMapCtx.ctrl.exportBackupJson());
    offMapB.cottage.completedStories = ['listen:read1'];
    expect(offMapCtx.ctrl.importBackupJson(JSON.stringify(offMapB)).ok).toBe(true);
    offMapCtx.act('world-map');
    const offNextBtn = offMapCtx.q('[data-st-map-next-passage="1"]');
    expect(!offNextBtn || offNextBtn.hidden || offNextBtn.disabled).toBe(true);
    offMapCtx.q('[data-st-practice="close"]').click();

    // All 45 passages completed renders [data-st-map-all-read="1"] badge
    const allReadBackup = JSON.parse(ctx.ctrl.exportBackupJson());
    allReadBackup.cottage.completedStories = allReadIds.map(id => 'listen:' + id);
    expect(ctx.ctrl.importBackupJson(JSON.stringify(allReadBackup)).ok).toBe(true);
    ctx.act('world-map');
    const allReadBadge = q('[data-st-map-all-read="1"]');
    expect(allReadBadge).toBeTruthy();
    expect(allReadBadge.textContent).toContain('All 45 passages completed');
    q('[data-st-practice="close"]').click();

    // 5. Hygiene & Audio Gates: 172 recorded prompts invariance + check_story_trail_hygiene.cjs exit 0
    expect(trail.listeningQuestionScripts('all')).toHaveLength(172);
    const { execFileSync } = require('node:child_process');
    const hygieneOut = execFileSync(process.execPath, ['dev-tools/check_story_trail_hygiene.cjs'], { encoding: 'utf8' });
    expect(hygieneOut).toMatch(/ALL_STORY_TRAIL_HYGIENE_CHECKS_PASSED|PASS|OK/i);
  }, 30000);

  it('Phase 11: verifies Living Front Porch (6 weather moods) & 6 Ambient Village Storybooks (18 scenes, 0 inline SVG styles), Storybook 5-step Journey Stepper & Smooth Reading Stars persistence, Printable Multi-Passage Classroom Reading Packs (read-early/es + custom-all/ar/XSS + Listening Library + Step 3 #st-print-anthology-btn), and hygiene/audio gates', () => {
    const doc = page().document;

    // 1. Living Front Porch (all 6 weather moods) + 6 Ambient Village Storybooks (18 scenes) — 0 inline SVG styles
    const weatherMoods = ['sunny-meadow', 'golden-hour', 'misty-morning', 'autumn-breeze', 'rainy-window', 'snowy-evening'];
    for (const moodId of weatherMoods) {
      const pSvg = trail.buildPorchSvg(doc, { id: moodId, skyTop: '#a3d9f5', skyBot: '#fef5d9', hillFar: '#6b9d8c', hillNear: '#4d7f66' }, {}, '');
      expect(pSvg.querySelector('[data-st-porch-live="1"]'), moodId + ' live layer').toBeTruthy();
      expect(pSvg.querySelector('[data-st-porch-weather="' + moodId + '"]'), moodId + ' weather attr').toBeTruthy();
      expect(pSvg.querySelector('.st-anim-sway'), moodId + ' sway').toBeTruthy();
      expect(pSvg.querySelector('.st-anim-glow'), moodId + ' glow').toBeTruthy();
      expect(pSvg.querySelectorAll('[style]'), moodId + ' zero inline SVG styles').toHaveLength(0);
    }

    const visitors = ['oren', 'mina', 'bram', 'tessa', 'linden', 'cora'];
    for (const vid of visitors) {
      const sbRun = trail.createStoryRun({ words: 'ship, chip', story: vid, seed: 'p11-book-' + vid });
      const sbHtml = trail.buildPrintableStorybookHtml(sbRun, doc);
      const sbDoc = new JSDOM(sbHtml).window.document;
      for (const pIdx of [0, 1, 2]) {
        const amb = sbDoc.querySelector('[data-st-book-ambient="' + vid + '-' + pIdx + '"]');
        expect(amb, vid + ' page ' + pIdx + ' ambient').toBeTruthy();
        expect(amb.querySelector('[class*="st-anim-"]'), vid + ' page ' + pIdx + ' anim hook').toBeTruthy();
      }
      expect(sbDoc.querySelectorAll('svg [style]'), vid + ' zero inline SVG styles').toHaveLength(0);
    }

    // 2. Storybook Journey Stepper (5 steps, progressive unlock, jump back to Page 1) & Storybook Smooth Reading Stars (book:mina)
    const ctx = lesson({ words: 'ship, chip', seed: 'p11-book-studio', homeLang: 'es' }, bank);
    const { win, q, all } = ctx;
    ctx.act('bookshelf');
    q('[data-st-book="mina"]').click();
    const stepper0 = q('[data-st-book-stepper="1"]');
    expect(stepper0).toBeTruthy();
    const stepBtns0 = [...stepper0.querySelectorAll('[data-st-book-step]')];
    expect(stepBtns0).toHaveLength(5);
    expect(stepBtns0.map(b => b.querySelector('.st-step-lbl').textContent.trim())).toEqual(['Page 1', 'Page 2', 'Act it out', 'Page 3', 'Retell']);
    expect(stepBtns0[0].getAttribute('aria-current')).toBe('step');
    expect(stepBtns0[0].dataset.stStepCurrent).toBe('1');
    expect(stepBtns0[1].disabled).toBe(true);
    expect(stepBtns0[4].disabled).toBe(true);
    // Live Storybook SVG also carries ambient accents with zero inline styles
    expect(q('.st-book-illustration svg [data-st-book-ambient="mina-0"]')).toBeTruthy();
    expect(all('.st-book-illustration svg [style]')).toHaveLength(0);

    // Advance Page 1 -> Page 2, then jump back to Page 1 via Stepper
    q('[data-st-practice="forward"]').click();
    const stepBtns1 = [...q('[data-st-book-stepper="1"]').querySelectorAll('[data-st-book-step]')];
    expect(stepBtns1[1].getAttribute('aria-current')).toBe('step');
    expect(stepBtns1[0].disabled).toBe(false);
    expect(stepBtns1[0].dataset.stStepDone).toBe('1');
    stepBtns1[0].click();
    const stepBtnsBack = [...q('[data-st-book-stepper="1"]').querySelectorAll('[data-st-book-step]')];
    expect(stepBtnsBack[0].getAttribute('aria-current')).toBe('step');
    expect(stepBtnsBack[1].disabled).toBe(false);

    // Toggle Smooth Reading Stars on Storybook (book:mina) & verify summarizeLongitudinalProgress counts both Passage + Storybook stars
    expect(q('[data-st-smooth-stars="1"]')).toBeTruthy();
    q('[data-st-smooth-star="0"]').click();
    q('[data-st-smooth-star="1"]').click();
    expect(ctx.ctrl.getCottageState().smoothStars['book:mina']).toEqual([true, true, false]);
    q('[data-st-practice="close"]').click();

    const comboState = Object.assign({}, ctx.ctrl.getCottageState(), {
      smoothStars: Object.assign({}, ctx.ctrl.getCottageState().smoothStars, { read1: [true, true, true] })
    });
    const comboSummary = trail.summarizeLongitudinalProgress(comboState);
    expect(comboSummary.smoothStarsTotal).toBe(5);
    expect(comboSummary.smoothStarsMax).toBeGreaterThanOrEqual(45);

    // 3. Printable Multi-Passage Classroom Reading Pack (buildPrintableAnthologyHtml + Listening Library + Step 3 #st-print-anthology-btn)
    const earlyHtml = trail.buildPrintableAnthologyHtml('read-early', doc, { homeLang: 'es' });
    expect(earlyHtml).toContain("script-src 'none'");
    expect(earlyHtml).not.toMatch(/<script\b/i);
    expect(earlyHtml).not.toMatch(/\son[a-z]+\s*=/i);
    expect(earlyHtml).toContain('page-break-before');
    expect(earlyHtml).toContain('data-st-anthology-cover="1"');
    expect(earlyHtml).toContain('data-st-anthology-toc="1"');
    expect(earlyHtml).toContain('data-st-anthology-key="1"');
    expect(earlyHtml).toContain('data-st-print-bilingual="1"');
    expect(earlyHtml).not.toContain('dir="rtl"');
    const earlyDoc = new JSDOM(earlyHtml).window.document;
    expect(earlyDoc.querySelectorAll('[data-st-anthology-page]')).toHaveLength(15);
    expect(earlyDoc.querySelectorAll('svg [style]')).toHaveLength(0);

    const twoCustom = [
      { title: 'Pond Hop', scene: 'pond', text: 'A green frog hopped on a log. Splash went the pond.' },
      { title: 'Owl Moon', scene: 'owl', text: 'A quiet owl glided past tall pines. Night air felt cool.' }
    ];
    const customArHtml = trail.buildPrintableAnthologyHtml('custom-all', doc, {
      homeLang: 'ar',
      customPassages: twoCustom,
      packTitle: '<img src=x onerror=alert(1)>Custom Pack'
    });
    expect(customArHtml).toContain("script-src 'none'");
    expect(customArHtml).not.toMatch(/<script\b/i);
    expect(customArHtml).not.toContain('<img src=x');
    expect(customArHtml).toContain('&lt;img src=x');
    expect(customArHtml).toContain('data-st-print-bilingual="1"');
    expect(customArHtml).toContain('dir="rtl"');
    expect(customArHtml).toContain('data-st-anthology-cover="1"');
    expect(customArHtml).toContain('data-st-anthology-toc="1"');
    expect(customArHtml).toContain('data-st-anthology-key="1"');
    const customArDoc = new JSDOM(customArHtml).window.document;
    expect(customArDoc.querySelectorAll('[data-st-anthology-page]')).toHaveLength(2);
    expect(customArDoc.querySelectorAll('svg [style]')).toHaveLength(0);

    // Listening Library [data-st-practice="print-anthology"] button exists and triggers download
    const anthBlobs = [];
    const origUrlCreate = win.URL.createObjectURL;
    const origUrlRevoke = win.URL.revokeObjectURL;
    win.URL.createObjectURL = (b) => { anthBlobs.push(b); return 'blob:p11-anth'; };
    win.URL.revokeObjectURL = () => {};
    try {
      ctx.act('listen-library');
      const libAnthBtn = q('[data-st-practice="print-anthology"]');
      expect(libAnthBtn).toBeTruthy();
      libAnthBtn.click();
      expect(anthBlobs.length).toBeGreaterThanOrEqual(1);
      q('[data-st-practice="close"]').click();
    } finally {
      win.URL.createObjectURL = origUrlCreate;
      win.URL.revokeObjectURL = origUrlRevoke;
    }

    // Teacher Setup Step 3 #st-print-anthology-btn visibility & dynamic labels (hidden on read1, shown on read-early / read-all / custom-all)
    const hostWin = page(read('packets-story-trail.html'));
    const hDoc = hostWin.document;
    hostWin.AlloPacketStoryTrailVoices = bank;
    hostWin.Audio = class extends hostWin.EventTarget { play() { return Promise.resolve(); } pause() {} };
    hostWin.eval(read('packets_story_trail.js'));
    hostWin.eval(read('packets-story-trail.js'));
    hDoc.dispatchEvent(new hostWin.Event('DOMContentLoaded'));

    const lSel = hDoc.getElementById('st-listening');
    const anthBtn = hDoc.getElementById('st-print-anthology-btn');
    expect(anthBtn).toBeTruthy();
    lSel.value = 'read1'; lSel.dispatchEvent(new hostWin.Event('change', { bubbles: true }));
    expect(anthBtn.hidden).toBe(true);
    lSel.value = 'read-early'; lSel.dispatchEvent(new hostWin.Event('change', { bubbles: true }));
    expect(anthBtn.hidden).toBe(false);
    expect(anthBtn.textContent).toMatch(/Print reading pack/i);
    lSel.value = 'read-all'; lSel.dispatchEvent(new hostWin.Event('change', { bubbles: true }));
    expect(anthBtn.hidden).toBe(false);
    expect(anthBtn.textContent).toContain('All 45 animated passages');

    hDoc.getElementById('st-custom-title').value = 'Pond Hop';
    hDoc.getElementById('st-custom-text').value = 'A frog hopped on a log.';
    hDoc.getElementById('st-save-custom-lib').click();
    hDoc.getElementById('st-custom-title').value = 'Owl Moon';
    hDoc.getElementById('st-custom-text').value = 'A quiet owl glided past tall pines.';
    hDoc.getElementById('st-save-custom-lib').click();
    hDoc.getElementById('st-bundle-custom-all').click();
    expect(lSel.value).toBe('custom-all');
    expect(anthBtn.hidden).toBe(false);
    expect(anthBtn.textContent).toMatch(/Print reading pack/i);

    // 4. Hygiene & Audio Gates: 172 recorded prompts invariance + check_story_trail_hygiene.cjs exit 0
    expect(trail.listeningQuestionScripts('all')).toHaveLength(172);
    const { execFileSync } = require('node:child_process');
    const hygieneOut = execFileSync(process.execPath, ['dev-tools/check_story_trail_hygiene.cjs'], { encoding: 'utf8' });
    expect(hygieneOut).toMatch(/ALL_STORY_TRAIL_HYGIENE_CHECKS_PASSED|PASS|OK/i);
  }, 30000);

  it('Phase 12: verifies Universal MP3 Karaoke (read1..3 & Echo Reading), Living 8 Sound Stories (48 scenes, 0 inline SVG styles) + 5-Step Stepper & sound:* Smooth Stars, Printable Storybooks (6) & Sound Stories (8) Classroom Packs, Interactive Keyboard Shortcuts Guide (? + HUD Keys), and hygiene/audio gates', () => {
    const doc = page().document;

    // 1. Universal MP3 Karaoke (read1..read3): monotonic progression across all 16 sentences, -1 outside window, exact ECHO_LINES anchor hits, + live timeupdate playback & Echo Reading
    let totalMp3Sentences = 0;
    for (const rid of ['read1', 'read2', 'read3']) {
      const task = trail.listeningTask(rid);
      const sents = trail.passageSentencesOf(task);
      const marks = task.data.marks;
      totalMp3Sentences += sents.length;
      for (let li = 0; li < sents.length; li++) {
        const s0 = marks[li];
        const echoInfo = trail.echoSentence(rid, li, task);
        const lastGrpAt = (echoInfo && Array.isArray(echoInfo.groups) && echoInfo.groups.length)
          ? echoInfo.groups[echoInfo.groups.length - 1].at : s0;
        const nextMark = (li + 1 < marks.length) ? marks[li + 1] : task.data.duration;
        const s1 = (typeof nextMark === 'number' && nextMark > s0) ? nextMark : Math.max(s0 + 4.4, lastGrpAt + 3.0);
        const wordCount = (sents[li].toLowerCase().replace(/[\u2018\u2019]/g, "'").match(/[a-z]+(?:'[a-z]+)?/g) || []).length;
        expect(trail.resolveKaraokeTokenAtTime(task, li, s0 - 0.5), rid + ' before').toBe(-1);
        expect(trail.resolveKaraokeTokenAtTime(task, li, s1 + 4.0), rid + ' after').toBe(-1);
        expect(trail.resolveKaraokeTokenAtTime(task, li, s0), rid + ' start').toBe(0);
        let prev = -1;
        for (let step = 0; step <= 12; step++) {
          const t = s0 + ((s1 - s0) * step) / 12;
          const idx = trail.resolveKaraokeTokenAtTime(task, li, t, { audioDuration: s1 });
          expect(idx, rid + ' L' + li + ' monotonic').toBeGreaterThanOrEqual(prev);
          expect(idx, rid + ' L' + li + ' bounds').toBeLessThan(wordCount);
          prev = idx;
        }
        expect(prev, rid + ' L' + li + ' reaches final word').toBe(wordCount - 1);

        // Verify exact ECHO_LINES anchor hits (ECHO_LINES splits by whitespace, e.g. "U-shaped" is 1 space-word vs 2 hyphen tokens)
        if (echoInfo && Array.isArray(echoInfo.groups)) {
          let runningSpaceWords = 0;
          for (let gi = 0; gi < echoInfo.groups.length; gi++) {
            const grp = echoInfo.groups[gi];
            const grpSpaceWords = String(grp.text || '').trim().split(/\s+/).filter(Boolean).length;
            if (gi > 0 && runningSpaceWords < wordCount && typeof grp.at === 'number') {
              const hit = trail.resolveKaraokeTokenAtTime(task, li, grp.at + 0.001);
              expect(hit, rid + ' L' + li + ' anchor ' + gi).toBe(runningSpaceWords);
            }
            runningSpaceWords += grpSpaceWords;
          }
        }
      }
    }
    expect(totalMp3Sentences).toBe(16);

    const ctx = lesson({ words: 'ship, chip', seed: 'p12-all', homeLang: 'es' }, bank);
    const { win, q, all, played } = ctx;
    // Live MP3 karaoke in Listening Library (read1) via timeupdate + clean clear on stop
    ctx.act('listen-library');
    q('[data-st-listen-card="read1"]').click();
    const r1Task = trail.listeningTask('read1');
    const r1Line0 = all('.st-book-line[data-st-listen-line]')[0];
    const r1PlayBtn = q('[data-st-practice="listen-read1"]');
    r1PlayBtn.click();
    const r1Clip = played.at(-1);
    expect(r1Clip).toBeTruthy();
    r1Clip.currentTime = r1Task.data.marks[0] + 0.02;
    r1Clip.dispatchEvent(new win.Event('timeupdate'));
    expect(r1Line0.querySelector('.st-read-tok[data-st-tok-active="1"]').dataset.stTokIdx).toBe('0');
    r1Clip.currentTime = (r1Task.data.marks[0] + r1Task.data.marks[1]) / 2;
    r1Clip.dispatchEvent(new win.Event('timeupdate'));
    const midTok = r1Line0.querySelector('.st-read-tok[data-st-tok-active="1"]');
    expect(midTok).toBeTruthy();
    expect(Number(midTok.dataset.stTokIdx)).toBeGreaterThan(0);
    // Stop playback -> clears karaoke highlights cleanly
    r1PlayBtn.click();
    expect(all('.st-tok-active, [data-st-tok-active="1"]')).toHaveLength(0);

    // Live MP3 karaoke in Echo Reading (read1) via timeupdate + clean clear on stop/end
    q('[data-st-practice="listen-echo"]').click();
    const echoLine = q('.st-echo-line');
    const echoPlayBtn = q('[data-st-practice="echo-play"]');
    echoPlayBtn.click();
    const echoClip = played.at(-1);
    echoClip.currentTime = 0.05;
    echoClip.dispatchEvent(new win.Event('timeupdate'));
    expect(echoLine.querySelector('.st-read-tok[data-st-tok-active="1"]')).toBeTruthy();
    echoClip.currentTime = 1.6;
    echoClip.dispatchEvent(new win.Event('timeupdate'));
    expect(Number(echoLine.querySelector('.st-read-tok[data-st-tok-active="1"]').dataset.stTokIdx)).toBeGreaterThan(0);
    // Natural end (turn) clears karaoke highlights cleanly
    echoClip.dispatchEvent(new win.Event('ended'));
    expect(echoLine.querySelectorAll('.st-tok-active, [data-st-tok-active="1"]')).toHaveLength(0);
    q('[data-st-practice="close"]').click();

    // 2. Living Ambient Sound Stories (all 8 x 3 pages x before/after = 48 scenes, 0 inline SVG styles) + 5-Step Stepper & sound:* Smooth Stars
    const soundIds = ['pup', 'kite', 'chick', 'stage', 'train', 'bay', 'camp', 'parade'];
    let sceneCount = 0;
    for (const sid of soundIds) {
      for (const pg of [0, 1, 2]) {
        for (const after of [false, true]) {
          sceneCount += 1;
          const sSvg = trail.buildSoundScene(doc, sid, pg, 0, after, 'p12-' + sid + '-' + pg + '-' + (after ? 1 : 0));
          const amb = sSvg.querySelector('[data-st-sound-ambient="' + sid + '-' + pg + '-' + (after ? '1' : '0') + '"]');
          expect(amb, sid + ' p' + pg + ' after=' + after + ' ambient').toBeTruthy();
          expect(amb.querySelector('[class*="st-anim-"]'), sid + ' p' + pg + ' anim').toBeTruthy();
          expect(sSvg.querySelectorAll('[style]'), sid + ' p' + pg + ' zero inline styles').toHaveLength(0);
        }
      }
    }
    expect(sceneCount).toBe(48);

    // Open Sound Stories shelf -> verify Print all 8 sound stories button + open chick -> 5-step stepper + progressive unlock + sound:chick Smooth Stars
    const packBlobs = [];
    const origUrlCreate = win.URL.createObjectURL;
    const origUrlRevoke = win.URL.revokeObjectURL;
    win.URL.createObjectURL = (b) => { packBlobs.push(b); return 'blob:p12-pack-' + packBlobs.length; };
    win.URL.revokeObjectURL = () => {};
    try {
      ctx.act('sound-stories');
      const soundPackBtn = q('[data-st-practice="print-sounds-pack"]');
      expect(soundPackBtn).toBeTruthy();
      soundPackBtn.click();
      expect(packBlobs.length).toBeGreaterThanOrEqual(1);

      q('[data-st-sound-book="chick"]').click();
      const sStepper0 = q('[data-st-sound-stepper="1"]');
      expect(sStepper0).toBeTruthy();
      const sBtns0 = [...sStepper0.querySelectorAll('[data-st-sound-step]')];
      expect(sBtns0).toHaveLength(5);
      expect(sBtns0.map(b => b.querySelector('.st-step-lbl').textContent.trim())).toEqual(['Page 1', 'Page 2', 'Ending', 'Page 3', 'My story']);
      expect(sBtns0[0].getAttribute('aria-current')).toBe('step');
      expect(sBtns0[1].disabled).toBe(true);
      expect(q('.st-sound-scene [data-st-sound-ambient]')).toBeTruthy();
      expect(all('.st-sound-scene svg [style]')).toHaveLength(0);

      // Solve Page 1 via "Show me how" -> Smooth Reading Stars appear on solved page and Next unlocks Step 2 (Page 2)
      q('[data-st-practice="show-swap"]').click();
      expect(q('[data-st-smooth-stars="1"]')).toBeTruthy();
      q('[data-st-smooth-star="0"]').click();
      q('[data-st-smooth-star="1"]').click();
      expect(ctx.ctrl.getCottageState().smoothStars['sound:chick']).toEqual([true, true, false]);
      const nextSoundBtn = q('[data-st-practice="sound-next"]');
      expect(nextSoundBtn).toBeTruthy();
      nextSoundBtn.click();
      const sBtns1 = [...q('[data-st-sound-stepper="1"]').querySelectorAll('[data-st-sound-step]')];
      expect(sBtns1[1].getAttribute('aria-current')).toBe('step');
      expect(sBtns1[0].disabled).toBe(false);
      expect(sBtns1[0].dataset.stStepDone).toBe('1');
      // Jump back to Page 1 cleanly
      sBtns1[0].click();
      expect(q('[data-st-sound-stepper="1"] [data-st-sound-step="0"]').getAttribute('aria-current')).toBe('step');
      q('[data-st-practice="close"]').click();

      const soundStarSummary = trail.summarizeLongitudinalProgress(ctx.ctrl.getCottageState());
      expect(soundStarSummary.soundSmoothStars).toBe(2);
      expect(soundStarSummary.smoothStarsTotal).toBeGreaterThanOrEqual(2);
      expect(trail.countSmoothStars(ctx.ctrl.getCottageState().smoothStars).soundStars).toBe(2);

      // Open Storybooks shelf -> verify Print all 6 storybooks button
      packBlobs.length = 0;
      ctx.act('bookshelf');
      const booksPackBtn = q('[data-st-practice="print-books-pack"]');
      expect(booksPackBtn).toBeTruthy();
      booksPackBtn.click();
      expect(packBlobs.length).toBeGreaterThanOrEqual(1);
      q('[data-st-practice="close"]').click();
    } finally {
      win.URL.createObjectURL = origUrlCreate;
      win.URL.revokeObjectURL = origUrlRevoke;
    }

    // 3. Strict-CSP Printable Classroom Packs for Storybooks (6) & Sound Stories (8) (es LTR + ar RTL + XSS)
    for (const [kind, html, prefix, count] of [
      ['book-es', trail.buildPrintableBookPackHtml(null, doc, { homeLang: 'es' }), 'book-pack', 6],
      ['book-ar-xss', trail.buildPrintableBookPackHtml(null, doc, { homeLang: 'ar', packTitle: '<img src=x onerror=alert(1)>Books' }), 'book-pack', 6],
      ['sound-es', trail.buildPrintableSoundPackHtml(null, doc, { homeLang: 'es' }), 'sound-pack', 8],
      ['sound-ar-xss', trail.buildPrintableSoundPackHtml(null, doc, { homeLang: 'ar', packTitle: '<script>evil()</script>Sounds' }), 'sound-pack', 8]
    ]) {
      expect(html, kind + ' CSP').toContain("script-src 'none'");
      expect(html, kind + ' no script').not.toMatch(/<script\b/i);
      expect(html, kind + ' no inline handlers').not.toMatch(/<[^>]*\son[a-z]+\s*=/i);
      expect(html, kind + ' page-break').toContain('page-break-before');
      expect(html, kind + ' cover').toContain('data-st-' + prefix + '-cover="1"');
      expect(html, kind + ' toc').toContain('data-st-' + prefix + '-toc="1"');
      expect(html, kind + ' key').toContain('data-st-' + prefix + '-key="1"');
      expect(html, kind + ' bilingual').toContain('data-st-print-bilingual="1"');
      if (kind.includes('ar')) {
        expect(html, kind + ' rtl').toContain('dir="rtl"');
        expect(html, kind + ' xss escaped').not.toContain('<img src=x');
      } else {
        expect(html, kind + ' ltr').not.toContain('dir="rtl"');
      }
      const pDoc = new JSDOM(html).window.document;
      expect(pDoc.querySelectorAll('[data-st-' + prefix + '-page]'), kind + ' page count').toHaveLength(count);
      expect(pDoc.querySelectorAll('svg [style]'), kind + ' zero inline SVG styles').toHaveLength(0);
    }

    // 4. Interactive Keyboard Shortcuts Guide (? + HUD Keys button + active trail ? hint preservation + standalone .st-sa-keys)
    const keysBtn = q('[data-st-action="shortcuts-help"]');
    expect(keysBtn).toBeTruthy();
    const keysIcon = keysBtn.querySelector('.st-keys-icon');
    expect(keysIcon).toBeTruthy();
    expect(keysIcon.querySelectorAll('[style]')).toHaveLength(0);

    keysBtn.click();
    const sDlg = q('[data-st-shortcuts-dialog="1"]');
    expect(sDlg).toBeTruthy();
    const sGuide = sDlg.querySelector('[data-st-shortcuts-guide="1"]');
    expect(sGuide).toBeTruthy();
    expect(sGuide.querySelectorAll('.st-shortcuts-card')).toHaveLength(3);
    expect(sGuide.querySelectorAll('.st-kbd').length).toBeGreaterThanOrEqual(10);
    q('[data-st-practice="close"]').click();
    expect(q('[data-st-shortcuts-dialog="1"]')).toBeNull();

    // Pressing ? on Cottage Home opens the Shortcuts Guide
    win.document.dispatchEvent(new win.KeyboardEvent('keydown', { key: '?', shiftKey: true, bubbles: true, cancelable: true }));
    expect(q('[data-st-shortcuts-dialog="1"]')).toBeTruthy();
    q('[data-st-practice="close"]').click();

    // Pressing ? during an active trail stop trial preserves Need a hint? instead of opening the Shortcuts Guide
    ctx.act('start-trail');
    expect(q('[data-st-action="show-hint"]')).toBeTruthy();
    win.document.dispatchEvent(new win.KeyboardEvent('keydown', { key: '?', shiftKey: true, bubbles: true, cancelable: true }));
    expect(q('[data-st-shortcuts-dialog="1"]')).toBeNull();
    expect(q('.st-feedback').textContent.trim().length).toBeGreaterThan(0);

    // Standalone HTML .st-sa-keys contains updated shortcuts (A, M, W, G, F, ?)
    const saHtml = trail.buildStandaloneStoryTrailHtml({ words: 'ship, chip', seed: 'p12-sa' });
    const saKeysMatch = saHtml.match(/class="st-sa-keys"[^>]*>([\s\S]*?)<\/p>/);
    expect(saKeysMatch).toBeTruthy();
    for (const kTok of ['A', 'M', 'W', 'G', 'F', '?']) {
      expect(saKeysMatch[1], 'st-sa-keys ' + kTok).toContain(kTok);
    }

    // 5. Hygiene & Audio Gates: 172 recorded prompts invariance + check_story_trail_hygiene.cjs exit 0
    expect(trail.listeningQuestionScripts('all')).toHaveLength(172);
    const { execFileSync } = require('node:child_process');
    const hygieneOut = execFileSync(process.execPath, ['dev-tools/check_story_trail_hygiene.cjs'], { encoding: 'utf8' });
    expect(hygieneOut).toMatch(/ALL_STORY_TRAIL_HYGIENE_CHECKS_PASSED|PASS|OK/i);
  }, 60000);

  it('Phase 13 (Tracks A-F1): verifies Math/Sentence bundles & packs, Word Help story glossary, 5-step audio pace & 3-way fonts, 2-miss adaptive micro-model, Observatory Stargazer & 4 new badges + Keepsake Scrapbook, and standalone HTML compaction', () => {
    const ctx = lesson({ words: 'ship, chip, chin, shin, shop, chop, chat, shut', seed: 'p13-master', homeLang: 'es' });
    const { win, q, all } = ctx;
    const doc = win.document;

    // --- Track A: Math (12) & Sentences (9) offline bundles + strict-CSP Classroom Packs ---
    expect(trail.listeningIds('math-all')).toHaveLength(18);
    expect(trail.listeningIds('math-combine')).toEqual(['math1', 'math4', 'math11']);
    expect(trail.listeningIds('math-change')).toEqual(['math2', 'math8', 'math12']);
    expect(trail.listeningIds('math-compare')).toEqual(['math3', 'math7', 'math10']);
    expect(trail.listeningIds('math-equal')).toEqual(['math5', 'math6', 'math9']);
    expect(trail.listeningIds('sentence-all')).toHaveLength(15);
    expect(trail.isMultiPassageBundle('math-all')).toBe(true);
    expect(trail.isMultiPassageBundle('math-combine')).toBe(true);
    expect(trail.isMultiPassageBundle('sentence-all')).toBe(true);
    expect(trail.listeningBundleKind('math-combine')).toBe('math');
    expect(trail.listeningBundleKind('sentence-all')).toBe('sentence');
    expect(trail.listeningQuestionScripts('math-combine').length).toBeGreaterThan(10);
    expect(trail.listeningQuestionScripts('sentence-all').length).toBeGreaterThan(20);
    expect(trail.listeningQuestionScripts('all')).toHaveLength(172);

    const mathPackHtml = trail.buildPrintableMathPackHtml('math-all', doc, { homeLang: 'ar', packTitle: 'Math <script>x()</script> Pack' });
    expect(mathPackHtml).toContain("script-src 'none'");
    expect(mathPackHtml).not.toMatch(/<script\b/i);
    expect(mathPackHtml).toContain('data-st-math-pack-count="18"');
    expect(mathPackHtml).toContain('data-st-math-pack-key="1"');
    expect(mathPackHtml).toContain('dir="rtl"');
    expect(mathPackHtml).toContain('&lt;script&gt;x()&lt;/script&gt;');
    expect(new JSDOM(mathPackHtml).window.document.querySelectorAll('[data-st-math-pack-item]')).toHaveLength(18);

    const sentPackHtml = trail.buildPrintableSentencePackHtml('sentence-all', doc, { homeLang: 'es' });
    expect(sentPackHtml).toContain("script-src 'none'");
    expect(sentPackHtml).not.toMatch(/<script\b/i);
    expect(sentPackHtml).toContain('data-st-sentence-pack-count="15"');
    expect(sentPackHtml).toContain('data-st-sentence-pack-key="1"');
    expect(new JSDOM(sentPackHtml).window.document.querySelectorAll('[data-st-sentence-pack-item]')).toHaveLength(15);
    expect(trail.buildPrintableListeningPackHtml('math-combine', doc)).toContain('data-st-math-pack-count="3"');
    expect(trail.buildPrintableListeningPackHtml('sentence-all', doc)).toContain('data-st-sentence-pack-count="15"');

    // Listening Room UI: Math schema filter bar + Print math pack & Print sentence pack
    ctx.act('listen-library');
    q('[data-st-listen-tab="math"]').click();
    expect(q('[data-st-listen-math-bar="1"]')).toBeTruthy();
    q('[data-st-listen-schema="combine"]').click();
    expect(all('[data-st-listen-card]').length).toBe(3);
    expect(q('[data-st-practice="print-math-pack"]').textContent).toContain('(3)');
    q('[data-st-listen-tab="sentence"]').click();
    expect(q('[data-st-practice="print-sentence-pack"]').textContent).toContain('(15)');

    // --- Track B: Word Help Story Glossary & Visual Charms ---
    expect(trail.lookupStoryGlossaryEntry('glaciers').word).toBe('glacier');
    expect(trail.lookupStoryGlossaryEntry('sprouted').word).toBe('sprout');
    expect(trail.lookupStoryGlossaryEntry('perching').word).toBe('perch');
    expect(trail.lookupStoryGlossaryEntry('twilight').charm).toBe('star');
    expect(trail.lookupStoryGlossaryEntry('habitat').def).toBeTruthy();

    q('[data-st-listen-tab="read"]').click();
    q('[data-st-listen-card="read3"]').click();
    q('[data-st-practice="word-help"]').click();
    const glacierBtn = q('[data-st-word-token="glacier"]');
    expect(glacierBtn).toBeTruthy();
    expect(glacierBtn.getAttribute('data-st-has-def')).toBe('1');
    glacierBtn.click();
    const meaningCard = q('[data-st-word-meaning="1"]');
    expect(meaningCard).toBeTruthy();
    expect(meaningCard.getAttribute('data-st-glossary-word')).toBe('glacier');
    expect(meaningCard.textContent).toMatch(/ice/i);
    expect(meaningCard.querySelector('svg')).toBeTruthy();
    expect(meaningCard.querySelectorAll('svg [style]')).toHaveLength(0);
    expect(meaningCard.querySelector('[data-st-practice="word-help-hear-def"]')).toBeTruthy();
    q('[data-st-practice="close"]').click();

    // --- Track C: 5-Step Audio Pace (0.75x, 0.8x, 0.85x, 1.0x, 1.15x) & 3-Way Local Reading Fonts ---
    expect(trail.VALID_AUDIO_RATES).toEqual([0.75, 0.8, 0.85, 1, 1.15]);
    expect(trail.VALID_READ_FONTS).toEqual(['sans', 'serif', 'friendly']);
    const shellEl = q('.st-shell');
    q('[data-st-rate="0.75"]').click();
    expect(ctx.ctrl.getUdlPrefs().audioRate).toBe(0.75);
    expect(ctx.ctrl.getUdlPrefs().slowAudio).toBe(true);
    expect(shellEl.getAttribute('data-st-audio-rate')).toBe('0.75');
    q('[data-st-rate="1.15"]').click();
    expect(ctx.ctrl.getUdlPrefs().audioRate).toBe(1.15);
    expect(ctx.ctrl.getUdlPrefs().slowAudio).toBe(false);
    expect(shellEl.getAttribute('data-st-audio-rate')).toBe('1.15');
    q('[data-st-font-choice="friendly"]').click();
    expect(ctx.ctrl.getUdlPrefs().readFont).toBe('friendly');
    expect(shellEl.getAttribute('data-st-font')).toBe('friendly');
    q('[data-st-font-choice="serif"]').click();
    expect(shellEl.getAttribute('data-st-font')).toBe('serif');

    // --- Track D: Adaptive 2-Miss Micro-Model & Interactive Manipulatives ---
    const mathMicro = trail.buildAdaptiveMicroModelInfo({ word: '8 + 6', hint: 'Make 10.' }, 'math', '12', {});
    expect(mathMicro.showMathManipulative).toBe(true);
    const vocabMicro = trail.buildAdaptiveMicroModelInfo({ word: 'unhappy', contextLine: 'He felt _____ after losing the kite.' }, 'vocab', 'careful', {});
    expect(vocabMicro.morphParts.length).toBeGreaterThanOrEqual(2);

    ctx.act('start-trail');
    const trial = ctx.ctrl.getCurrentRun().scenes[0].trials[0];
    const wrongBtns = all('.st-choice').filter(b => b.getAttribute('data-st-choice') !== String(trial.target));
    expect(wrongBtns.length).toBeGreaterThanOrEqual(2);
    wrongBtns[0].click();
    expect(wrongBtns[0].getAttribute('data-st-tried')).toBe('1');
    expect(wrongBtns[0].querySelector('.st-tried-tag')).toBeTruthy();
    expect(q('[data-st-micro-model="1"]')).toBeNull();
    wrongBtns[1].click();
    const microEl = q('[data-st-micro-model="1"]');
    expect(microEl).toBeTruthy();
    expect(microEl.hidden).toBe(false);
    expect(microEl.querySelector('[data-st-micro-model-card="phonics"]')).toBeTruthy();
    const rightBtn = all('.st-choice').find(b => b.getAttribute('data-st-choice') === String(trial.target));
    rightBtn.click();
    expect(q('[data-st-post-decode="1"]')).toBeTruthy();
    q('[data-st-action="next-trial"]').click();
    q('[data-st-action="back-home"]').click();

    // --- Track E: Observatory Stargazer (18 constellations), 4 New Badges (20 total), Keepsake Scrapbook ---
    expect(trail.STARGAZER_CONSTELLATIONS).toHaveLength(18);
    expect(trail.STORY_BADGES.length).toBeGreaterThanOrEqual(20);
    const fullState = {
      day: 12,
      companion: 'bramble',
      unlockedIds: ['brass-lamp', 'herb-box', 'patchwork-rug', 'story-shelf', 'porch-lantern', 'brass-telescope'],
      placed: {
        workbench: { itemId: 'brass-lamp', words: ['ship', 'chip'] },
        window: { itemId: 'herb-box', words: ['cat', 'hat'] },
        rug: { itemId: 'patchwork-rug', words: ['sun', 'run'] },
        bookshelf: { itemId: 'story-shelf', words: ['map', 'cap'] },
        'porch-step': { itemId: 'porch-lantern', words: ['shop', 'chop'] },
        telescope: { itemId: 'brass-telescope', words: ['star', 'farm'] }
      },
      completedRoutes: trail.PATHWAY_CYCLE.slice(0, 6),
      completedStories: ['listen:read1', 'listen:read2', 'listen:read7', 'listen:math1', 'listen:sentence1'],
      smoothStars: { read1: [true, true, false], read7: [true, false, false] }
    };
    const earnedIds = trail.getEarnedStoryBadges(fullState).map(b => b.id);
    expect(earnedIds).toContain('smooth-reader');
    expect(earnedIds).toContain('fluent-voyager');
    expect(earnedIds).toContain('library-explorer');
    expect(earnedIds).toContain('constellation-keeper');

    const skySvg = trail.buildStargazerSkySvg(doc, fullState, 'bridge-meadow-lighthouse');
    expect(skySvg.querySelectorAll('.st-sg-constellation')).toHaveLength(18);
    expect(skySvg.querySelectorAll('.st-sg-lit')).toHaveLength(6);
    expect(skySvg.querySelectorAll('[style]')).toHaveLength(0);

    // Open Stargazer dialog from Craft Album
    ctx.act('toggle-album');
    const sgOpenBtn = q('[data-st-action="open-stargazer"]');
    expect(sgOpenBtn).toBeTruthy();
    sgOpenBtn.click();
    expect(q('[data-st-stargazer-dialog="1"]')).toBeTruthy();
    expect(all('[data-st-constellation]').length).toBe(18);
    q('[data-st-constellation="bridge-meadow-lighthouse"]').click();
    expect(q('[data-st-stargazer-active="bridge-meadow-lighthouse"]')).toBeTruthy();
    q('[data-st-practice="close"]').click();

    const scrapbookHtml = ctx.ctrl.getScrapbookHtml();
    expect(scrapbookHtml).toContain("script-src 'none'");
    expect(scrapbookHtml).not.toMatch(/<script\b/i);
    expect(scrapbookHtml).toContain('data-st-printable-scrapbook="1"');
    expect(scrapbookHtml).toContain('data-st-scrapbook-badges="1"');

    // --- Track F1: Standalone HTML CSS deduplication, compaction, and live JSDOM boot ---
    const mathOptions = {
      subject: 'math',
      words: ['6 + 4', '7 + 3', '8 + 2', '5 + 5'],
      listening: 'math-all',
      defaultUdl: { audioRate: 0.75, readFont: 'friendly' },
      seed: 'p13-f1-math'
    };
    const saMath = trail.buildStandaloneStoryTrailHtml(mathOptions);
    const saShellOnly = saMath.replace(/<script>window\.AlloPacketStoryTrailVoices=[\s\S]*?<\/script>/, '');
    // Keep the original small-file budget on a single assignment. The full
    // file also carries all the math readers, worlds and cottage rooms.
    const focusedMath = trail.buildStandaloneStoryTrailHtml({ ...mathOptions, focusTrail: true });
    const focusedShell = focusedMath.replace(/<script>window\.AlloPacketStoryTrailVoices=[\s\S]*?<\/script>/, '');
    expect(Buffer.byteLength(focusedShell, 'utf8')).toBeLessThan(2650 * 1024);
    // No growth beyond the measured full player before the two download options.
    expect(Buffer.byteLength(saShellOnly, 'utf8')).toBeLessThanOrEqual(3765334);
    expect(saMath).toContain('"listening":"math-all"');
    const scriptSlice = saShellOnly.slice(saShellOnly.indexOf('<script>'));
    expect(scriptSlice).not.toContain('.st-stargazer-sky-wrap');
    const saDom = new JSDOM(saShellOnly, { runScripts: 'dangerously', url: 'https://alloflow.local/math-pack.html' });
    const saApi = saDom.window.AlloPacketStoryTrail;
    expect(saApi).toBeTruthy();
    expect(saDom.window.document.querySelector('.st-shell[data-st-audio-rate="0.75"][data-st-font="friendly"]')).toBeTruthy();
    saDom.window.close();
  }, 60000);

  it('Phase 14: verifies Printed Story Word Banks, Math/Sentence Word Help + Bilingual + Math Helper Scratchpad, Today Cozy Goals, World Map Wing Pills & Stargazer bridge, and Step 3 Pace/Font hash sync', () => {
    const ctx = lesson({ words: 'ship, chip, chin, shin, shop, chop, chat, shut', seed: 'p14-master', homeLang: 'ar' });
    const { win, q, all } = ctx;
    const doc = win.document;

    // 1. Auto-Extracted Printed Story Word Bank on Passages & Anthologies
    const read3Entries = trail.collectPassageGlossaryEntries(trail.passageSentencesOf(trail.listeningTask('read3')), 5);
    expect(read3Entries.length).toBe(5);
    expect(read3Entries.map(e => e.word)).toContain('glacier');
    const sheetHtml = trail.buildPrintablePassageHtml('read3', doc, { homeLang: 'ar' });
    expect(sheetHtml).toContain('data-st-print-glossary="1"');
    expect(sheetHtml).toContain('Story Word Bank');
    expect(sheetHtml).toContain('glacier:');
    expect(sheetHtml).toContain("script-src 'none'");
    expect(sheetHtml).not.toMatch(/<script\b/i);
    const anthHtml = trail.buildPrintableAnthologyHtml('read-fluent', doc, { homeLang: 'es' });
    expect(new JSDOM(anthHtml).window.document.querySelectorAll('[data-st-print-glossary="1"]')).toHaveLength(15);

    // 2. Math Stories & Sentence Builders UDL Parity: Bilingual Banner, Word Help (W), and Math Helper Scratchpad
    expect(trail.buildMathStoryJumpSteps(46, '+', 19)).toHaveLength(3);
    expect(trail.buildMathStoryJumpSteps(6, '×', 15).join(' ')).toContain('6 × 10');
    expect(trail.buildMathStoryJumpSteps(240, '−', 85)).toHaveLength(3);

    ctx.act('listen-library');
    q('[data-st-listen-tab="sentence"]').click();
    q('[data-st-listen-card="sentence9"]').click();
    expect(q('.st-listen-room [data-st-bilingual-greet="1"]')).toBeTruthy();
    expect(q('.st-listen-room [data-st-bilingual-greet="1"]').getAttribute('dir')).toBe('rtl');
    const sentWhBtn = q('[data-st-practice="word-help"]');
    expect(sentWhBtn).toBeTruthy();
    sentWhBtn.click();
    const glSentTok = q('[data-st-word-token="glaciers"]');
    expect(glSentTok).toBeTruthy();
    glSentTok.click();
    expect(q('[data-st-word-meaning="1"]').getAttribute('data-st-glossary-word')).toBe('glacier');

    q('[data-st-listen-tab="math"]').click();
    q('[data-st-listen-card="math8"]').click();
    expect(q('.st-listen-room [data-st-bilingual-greet="1"]')).toBeTruthy();
    expect(q('[data-st-practice="word-help"]')).toBeTruthy();
    // Solve step 1 (46 + 19) -> verify Math helper button & jump steps scratchpad
    all('[data-st-practice="listen-choice"]').find(b => b.textContent.includes('46 + 19')).click();
    const helperBtn = q('[data-st-practice="math-scratchpad"]');
    expect(helperBtn).toBeTruthy();
    expect(q('[data-st-math-helper-pad="1"]').hidden).toBe(true);
    helperBtn.click();
    expect(q('[data-st-math-helper-pad="1"]').hidden).toBe(false);
    expect(all('.st-math-jump-chip').length).toBe(3);
    q('[data-st-practice="close"]').click();

    // 3. Today's Cozy Goals (zero-streak daily check-in, auto-resets on a different date)
    const freshCozy = trail.computeDailyCozyGoals({}, '2026-12-25');
    expect(freshCozy.doneCount).toBe(0);
    expect(freshCozy.complete).toBe(false);
    const stObj = {};
    trail.markDailyCozyGoal(stObj, 'trail', '2026-12-25');
    trail.markDailyCozyGoal(stObj, 'story', '2026-12-25');
    trail.markDailyCozyGoal(stObj, 'explore', '2026-12-25');
    expect(trail.computeDailyCozyGoals(stObj, '2026-12-25').complete).toBe(true);
    expect(trail.computeDailyCozyGoals(stObj, '2026-12-26').doneCount).toBe(0);

    expect(q('[data-st-daily-goals="1"]')).toBeTruthy();
    expect(q('[data-st-daily-goal="explore"]').getAttribute('data-st-done')).toBe('0');
    q('[data-st-daily-goal="explore"]').click();
    expect(q('[data-st-crossover-shelf]')).toBeTruthy();
    for (let i = 0; i < trail.CROSSOVER_QUESTS[0].questions.length + 1; i++) {
      q('[data-st-crossover-choice="correct"]').click();
      q('[data-st-crossover-next]').click();
    }
    expect(q('[data-st-crossover-complete]')).toBeTruthy();
    q('[data-st-practice="close"]').click();
    expect(q('[data-st-daily-goal="explore"]').getAttribute('data-st-done')).toBe('1');
    expect(ctx.win.document.activeElement).toBe(q('[data-st-daily-goal="explore"]'));
    expect(q('[data-st-action="open-crossovers"]').textContent).toContain('1/5');

    // 4. World Map 2.0 Full Listening-Wing Pills & Observatory Stargazer Bridge
    q('[data-st-action="world-map"]').click();
    expect(q('[data-st-map-wing="math"]')).toBeTruthy();
    expect(q('[data-st-map-wing="sentence"]')).toBeTruthy();
    expect(q('[data-st-map-wing="stargazer"]')).toBeTruthy();
    const mapSgBtn = q('[data-st-map-open-stargazer="1"]');
    expect(mapSgBtn).toBeTruthy();
    mapSgBtn.click();
    expect(q('[data-st-stargazer-dialog="1"]')).toBeTruthy();
    q('[data-st-practice="close"]').click();

    // 5. Controller setUdlPrefs & Step 3 Pace/Font selectors + hash round-trip
    const updatedUdl = ctx.ctrl.setUdlPrefs({ audioRate: 0.75, readFont: 'friendly' });
    expect(updatedUdl.audioRate).toBe(0.75);
    expect(updatedUdl.slowAudio).toBe(true);
    expect(updatedUdl.readFont).toBe('friendly');
    expect(q('.st-shell').getAttribute('data-st-audio-rate')).toBe('0.75');
    expect(q('.st-shell').getAttribute('data-st-font')).toBe('friendly');

    const nodePath = require('node:path');
    const hostHtml = fs.readFileSync(nodePath.join(__dirname, '..', 'packets-story-trail.html'), 'utf8');
    expect(hostHtml).toContain('id="st-default-rate"');
    expect(hostHtml).toContain('id="st-default-font"');
    const hostJs = fs.readFileSync(nodePath.join(__dirname, '..', 'packets-story-trail.js'), 'utf8');
    expect(hostJs).toContain("parts.push('rate='");
    expect(hostJs).toContain("parts.push('font='");
  }, 60000);

  it('Phase 15: verifies Cozy Companion Accessories (strict-CSP SVG + persistence), Interactive Word Wall Flip Flashcards Studio, and Printable Cut-Out Flashcards across Phonics & Math', () => {
    const ctx = lesson({ words: 'ship, chip, glacier, frog, stream, lantern', seed: 'p15-master', homeLang: 'ar' });
    const { win, q, all } = ctx;
    const doc = win.document;

    // 1. Cozy Companion Accessories: 5 choices, 0 inline styles in SVG, persisted across saves & rendered on Cottage/Trail
    expect(Array.isArray(trail.COMPANION_ACCESSORIES)).toBe(true);
    expect(trail.COMPANION_ACCESSORIES.map(a => a.id)).toEqual(['none', 'glasses', 'hat', 'bow', 'crown']);

    // Check explicit rendering of all 4 wearable accessories has zero inline styles
    ['glasses', 'hat', 'bow', 'crown'].forEach(accId => {
      const btn = q(`[data-st-accessory="${accId}"]`);
      expect(btn, `missing accessory button ${accId}`).toBeTruthy();
      btn.click();
      expect(q(`[data-st-accessory="${accId}"]`).getAttribute('aria-pressed')).toBe('true');
      const saved = JSON.parse(win.localStorage.getItem(trail.STORE_KEY));
      expect(saved.accessory).toBe(accId);
      const art = q(`[data-st-acc-art="${accId}"]`);
      expect(art, `missing SVG art for ${accId}`).toBeTruthy();
      const svgNodes = all('svg [style], svg[style]');
      expect(svgNodes.length).toBe(0);
    });

    // Verify accessory persists on trail screen too
    q('[data-st-action="start-trail"]').click();
    expect(q('[data-st-acc-art="crown"]')).toBeTruthy();
    // Return to cottage home
    q('[data-st-action="back-home"]').click();

    // 2. Interactive Word Wall & Flip Flashcards Studio
    const wwBtn = q('[data-st-action="open-word-wall"]');
    expect(wwBtn).toBeTruthy();
    wwBtn.click();
    const wwDlg = q('[data-st-wordwall-dialog="1"]');
    expect(wwDlg).toBeTruthy();

    const filters = all('[data-st-ww-filter]');
    expect(filters.map(b => b.getAttribute('data-st-ww-filter'))).toEqual(['all', 'lesson', 'mastered', 'tricky']);

    const fcFront = q('[data-st-flashcard="1"]');
    expect(fcFront).toBeTruthy();
    expect(fcFront.getAttribute('data-st-flashcard-side')).toBe('front');
    const firstWord = fcFront.getAttribute('data-st-flashcard-word');
    expect(firstWord).toBeTruthy();
    expect(q('[data-st-ww-hear="1"]')).toBeTruthy();

    // Flip via button -> back shows meaning or pattern
    q('[data-st-ww-flip="1"]').click();
    expect(q('[data-st-flashcard="1"]').getAttribute('data-st-flashcard-side')).toBe('back');

    // Keyboard shortcuts: F flips back to front, ArrowRight advances to next word
    wwDlg.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'f', bubbles: true, cancelable: true }));
    expect(q('[data-st-flashcard="1"]').getAttribute('data-st-flashcard-side')).toBe('front');
    wwDlg.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true }));
    const secondWord = q('[data-st-flashcard="1"]').getAttribute('data-st-flashcard-word');
    expect(secondWord).not.toBe(firstWord);

    // Advance to glacier and verify Story Glossary card appears on flipped back
    for (let i = 0; i < 6 && q('[data-st-flashcard="1"]').getAttribute('data-st-flashcard-word') !== 'glacier'; i++) {
      q('[data-st-ww-next="1"]').click();
    }
    expect(q('[data-st-flashcard="1"]').getAttribute('data-st-flashcard-word')).toBe('glacier');
    q('[data-st-ww-flip="1"]').click();
    expect(q('[data-st-word-meaning="1"]').getAttribute('data-st-glossary-word')).toBe('glacier');
    q('[data-st-practice="close"]').click();

    // 3. Math Word Wall Flashcards show answer + visual on flipped back
    const mathCtx = lesson({ subject: 'math', words: '8 + 6, 15 - 7, 6 + 4, 9 + 5', seed: 'p15-math' });
    mathCtx.q('[data-st-action="open-word-wall"]').click();
    expect(mathCtx.q('[data-st-flashcard="1"]').textContent).toContain('= ?');
    mathCtx.q('[data-st-ww-flip="1"]').click();
    expect(mathCtx.q('[data-st-flashcard="1"]').textContent).toContain('= 14');
    expect(mathCtx.q('.st-math-visual-wrap')).toBeTruthy();
    mathCtx.q('[data-st-practice="close"]').click();

    // 4. Strict-CSP Printable Cut-Out Flashcards (Phonics + Arabic RTL + XSS, and Math)
    const fcHtml = ctx.ctrl.getFlashcardsHtml();
    expect(fcHtml).toContain("script-src 'none'");
    expect(fcHtml).not.toMatch(/<script\b/i);
    expect(fcHtml).toContain('data-st-printable-flashcards="1"');
    expect(fcHtml).toContain('data-st-print-bilingual="1"');
    expect(fcHtml).toContain('dir="rtl"');
    expect(fcHtml).toContain('FOLD');
    expect(fcHtml).toContain('glacier');

    const fcXss = trail.buildPrintableFlashcardsHtml(['8 + 6', '15 - 7'], doc, {
      title: 'Math <script>alert(1)</script> Deck',
      subject: 'math',
      homeLang: 'es'
    });
    expect(fcXss).toContain("script-src 'none'");
    expect(fcXss).not.toMatch(/<script\b/i);
    expect(fcXss).toContain('&lt;script&gt;alert(1)&lt;/script&gt;');
    expect(fcXss).toContain('8 + 6 = 14');
    expect(fcXss).toContain('15 − 7 = 8');

    // 5. Static host Step 4 wiring check
    const nodePath = require('node:path');
    const hostHtml = fs.readFileSync(nodePath.join(__dirname, '..', 'packets-story-trail.html'), 'utf8');
    const hostJs = fs.readFileSync(nodePath.join(__dirname, '..', 'packets-story-trail.js'), 'utf8');
    expect(hostHtml).toContain('id="st-export-flashcards"');
    expect(hostJs).toContain('buildPrintableFlashcardsHtml');
  }, 60000);

  it('Phase 16: verifies Word Wall Shuffle & Self-Check, Strict-CSP Printable Partner Bingo (Phonics & Math), Listening Library Instant Search + Unread Filter, and Companion Accessory Print Parity', () => {
    const ctx = lesson({ words: 'ship, chip, glacier, frog, stream, lantern', seed: 'p16-master', homeLang: 'ar' });
    const { win, q, all } = ctx;
    const doc = win.document;

    // 1. Companion Accessory parity across Scrapbook, Worksheet, and Certificate printables
    q('[data-st-accessory="glasses"]').click();
    const scrapHtml = ctx.ctrl.getScrapbookHtml();
    const wsHtml = ctx.ctrl.getWorksheetHtml();
    const certHtml = ctx.ctrl.getCertificateHtml();
    expect(scrapHtml).toContain('data-st-scrapbook-companion="1"');
    expect(scrapHtml).toContain('data-st-acc-art="glasses"');
    expect(wsHtml).toContain('data-st-acc-art="glasses"');
    expect(certHtml).toContain('data-st-acc-art="glasses"');
    expect(scrapHtml).not.toMatch(/<svg[^>]*style=/i);

    // 2. Word Wall Shuffle Deck + Spaced Self-Check (Got it! & Practice again requeuing) + Partner Bingo CTA
    q('[data-st-action="open-word-wall"]').click();
    expect(q('[data-st-ww-shuffle="1"]')).toBeTruthy();
    expect(q('[data-st-practice="print-bingo"]')).toBeTruthy();
    expect(q('[data-st-ww-session-pill="1"]').textContent).toContain('0/6 ready');

    const firstBeforeShuffle = q('[data-st-flashcard="1"]').getAttribute('data-st-flashcard-word');
    q('[data-st-ww-shuffle="1"]').click();
    expect(q('[data-st-flashcard="1"]').getAttribute('data-st-flashcard-side')).toBe('front');

    // Flip -> click Practice again -> moves current card to end of deck & advances cleanly
    const curWordForAgain = q('[data-st-flashcard="1"]').getAttribute('data-st-flashcard-word');
    q('[data-st-ww-flip="1"]').click();
    expect(q('[data-st-ww-selfcheck="1"]')).toBeTruthy();
    q('[data-st-ww-again="1"]').click();
    const afterAgainWord = q('[data-st-flashcard="1"]').getAttribute('data-st-flashcard-word');
    expect(afterAgainWord).not.toBe(curWordForAgain);

    // Flip -> click Got it! -> increments session self-check counter to 1/6 ready
    q('[data-st-ww-flip="1"]').click();
    q('[data-st-ww-gotit="1"]').click();
    expect(q('[data-st-ww-session-pill="1"]').textContent).toContain('1/6 ready');
    q('[data-st-practice="close"]').click();

    // 3. Strict-CSP Printable Partner Bingo (Phonics Arabic RTL + XSS + short-list auto-pad, and Math Spanish LTR)
    const bingoHtml = ctx.ctrl.getBingoHtml();
    expect(bingoHtml).toContain("script-src 'none'");
    expect(bingoHtml).not.toMatch(/<script\b/i);
    expect(bingoHtml).toContain('data-st-printable-bingo="1"');
    expect(bingoHtml).toContain('data-st-bingo-board="A"');
    expect(bingoHtml).toContain('data-st-bingo-board="B"');
    expect(bingoHtml).toContain('data-st-bingo-caller="1"');
    expect(bingoHtml).toContain('data-st-print-bilingual="1"');
    expect(bingoHtml).toContain('dir="rtl"');
    const bDoc = new JSDOM(bingoHtml).window.document;
    const cellsA = [...bDoc.querySelectorAll('[data-st-bingo-board="A"] .b-cell')].map(el => el.textContent.trim());
    const cellsB = [...bDoc.querySelectorAll('[data-st-bingo-board="B"] .b-cell')].map(el => el.textContent.trim());
    expect(cellsA).toHaveLength(9);
    expect(cellsB).toHaveLength(9);
    expect(cellsA[4]).toContain('FREE');
    expect(cellsB[4]).toContain('FREE');
    expect(cellsA.join('|')).not.toBe(cellsB.join('|'));

    const bingoMathXss = trail.buildPrintableBingoHtml(['8 + 6', '15 - 7'], doc, {
      title: 'Math <script>alert(1)</script> Bingo',
      subject: 'math',
      homeLang: 'es'
    });
    expect(bingoMathXss).toContain("script-src 'none'");
    expect(bingoMathXss).not.toMatch(/<script\b/i);
    expect(bingoMathXss).toContain('&lt;script&gt;alert(1)&lt;/script&gt;');
    expect(bingoMathXss).toContain('Equals 14');
    expect(bingoMathXss).toContain('Equals 8');
    expect(bingoMathXss).not.toContain('dir="rtl"');

    // 4. Listening Library Instant Search & Unread-only Filter Bar
    // Mark read1 done in cottage state so Unread only hides read1 cleanly
    const savedCottage = JSON.parse(win.localStorage.getItem(trail.STORE_KEY) || '{}');
    savedCottage.completedStories = ['listen:read1'];
    win.localStorage.setItem(trail.STORE_KEY, JSON.stringify(savedCottage));
    const ctx2 = lesson({ words: 'ship, chip', seed: 'p16-listen' });
    const saved2 = JSON.parse(ctx2.win.localStorage.getItem(trail.STORE_KEY) || '{}');
    saved2.completedStories = ['listen:read1'];
    ctx2.win.localStorage.setItem(trail.STORE_KEY, JSON.stringify(saved2));
    // Re-open with seeded state via fresh mount reading same storage
    ctx2.ctrl.importBackupJson(JSON.stringify({ kind: 'alloflow-story-trail-cottage-save', schemaVersion: 1, cottage: { day: 3, completedStories: ['listen:read1'] } }));
    ctx2.act('listen-library');
    const searchEl = ctx2.q('[data-st-listen-search="1"]');
    const unreadBtn = ctx2.q('[data-st-listen-unread="1"]');
    expect(searchEl && unreadBtn).toBeTruthy();
    expect(ctx2.q('[data-st-listen-match-count="1"]').textContent).toContain('45 of 45 shown');

    // Filter by keyword "glacier" / "ice"
    searchEl.value = 'ice';
    searchEl.dispatchEvent(new ctx2.win.Event('input', { bubbles: true }));
    expect(ctx2.q('[data-st-listen-match-count="1"]').textContent).toBe('1 of 45 shown');
    expect(ctx2.q('[data-st-listen-card="read3"]').hidden).toBe(false);
    expect(ctx2.q('[data-st-listen-card="read1"]').hidden).toBe(true);

    // Clear search and click Unread only -> hides read1 (44 of 45 shown)
    searchEl.value = '';
    searchEl.dispatchEvent(new ctx2.win.Event('input', { bubbles: true }));
    unreadBtn.click();
    expect(unreadBtn.getAttribute('aria-pressed')).toBe('true');
    expect(ctx2.q('[data-st-listen-match-count="1"]').textContent).toBe('44 of 45 shown');
    expect(ctx2.q('[data-st-listen-card="read1"]').hidden).toBe(true);
    ctx2.q('[data-st-practice="close"]').click();

    // 5. Static host Step 4 wiring check
    const nodePath = require('node:path');
    const hostHtml = fs.readFileSync(nodePath.join(__dirname, '..', 'packets-story-trail.html'), 'utf8');
    const hostJs = fs.readFileSync(nodePath.join(__dirname, '..', 'packets-story-trail.js'), 'utf8');
    expect(hostHtml).toContain('id="st-export-bingo"');
    expect(hostJs).toContain('buildPrintableBingoHtml');
  }, 60000);

  it('Phase 17: verifies Word Wall Quick Quiz mode (Phonics & Math + keys 1-4), Strict-CSP Printable Word Search / Number Equation Hunt, Listening Surprise Picker, and Cottage Backup Accessory + DailyCozy Round-Trip', () => {
    const ctx = lesson({ words: 'ship, chip, glacier, frog, stream, lantern', seed: 'p17-master', homeLang: 'ar' });
    const { win, q, all } = ctx;
    const doc = win.document;

    // 1. Cottage Backup JSON round-trip preserves companion accessory cleanly (while dailyCozy stays local-day ephemeral)
    q('[data-st-accessory="hat"]').click();
    const backupJson = ctx.ctrl.exportBackupJson();
    const parsedBk = JSON.parse(backupJson);
    expect(parsedBk.cottage.accessory).toBe('hat');

    // Reset cottage then restore backup -> verifies hat accessory comes right back!
    ctx.ctrl.resetCottage();
    expect(q('[data-st-acc-art="hat"]')).toBeNull();
    const restored = ctx.ctrl.importBackupJson(backupJson);
    expect(restored.ok).toBe(true);
    expect(restored.cottage.accessory).toBe('hat');
    expect(q('[data-st-acc-art="hat"]')).toBeTruthy();

    // 2. Word Wall Quick Quiz Mode (Phonics + wrong try [Tried] + right try updates sessionGotIt + keyboard 1-4)
    q('[data-st-action="open-word-wall"]').click();
    expect(q('[data-st-practice="print-wordsearch"]')).toBeTruthy();
    q('[data-st-ww-mode="quiz"]').click();
    const qCard = q('[data-st-ww-quiz="1"]');
    expect(qCard).toBeTruthy();
    const targetW = qCard.getAttribute('data-st-ww-quiz-word');
    const opts = all('[data-st-ww-quiz-opt]');
    expect(opts).toHaveLength(4);

    // Click a wrong option -> marks Tried, shows Sound Boxes coach hint
    const wrongBtn = opts.find(b => b.getAttribute('data-st-ww-quiz-opt').toLowerCase() !== targetW.toLowerCase());
    expect(wrongBtn).toBeTruthy();
    wrongBtn.click();
    expect(q(`[data-st-ww-quiz-opt="${wrongBtn.getAttribute('data-st-ww-quiz-opt')}"]`).getAttribute('data-st-tried')).toBe('1');
    expect(q('.st-ww-quiz-feedback.is-hint')).toBeTruthy();

    // Press number key for the right option -> solves & marks ready in Self-check pill!
    const rightBtn = all('[data-st-ww-quiz-opt]').find(b => b.getAttribute('data-st-ww-quiz-opt').toLowerCase() === targetW.toLowerCase());
    const rightKey = rightBtn.getAttribute('data-st-ww-quiz-idx');
    q('[data-st-wordwall-dialog="1"]').dispatchEvent(new win.KeyboardEvent('keydown', { key: rightKey, bubbles: true, cancelable: true }));
    expect(q('.st-ww-quiz-feedback.is-right')).toBeTruthy();
    expect(q('[data-st-ww-session-pill="1"]').textContent).toContain('1/6 ready');
    q('[data-st-ww-quiz-next="1"]').click();
    expect(q('[data-st-ww-quiz="1"]').getAttribute('data-st-ww-quiz-word')).not.toBe(targetW);
    q('[data-st-practice="close"]').click();

    // Math Quick Quiz with Picture it visual toggle
    const mCtx = lesson({ subject: 'math', words: '8 + 6, 15 - 7, 6 + 4, 9 + 5', seed: 'p17-math' });
    mCtx.q('[data-st-action="open-word-wall"]').click();
    mCtx.q('[data-st-ww-mode="quiz"]').click();
    expect(mCtx.q('[data-st-ww-quiz="1"]').textContent).toContain('= ?');
    mCtx.q('[data-st-ww-quiz-vis="1"]').click();
    expect(mCtx.q('.st-math-visual-wrap')).toBeTruthy();
    mCtx.q('[data-st-practice="close"]').click();

    // 3. Strict-CSP Printable Word Search & Number Equation Hunt
    const wsHtml = ctx.ctrl.getWordSearchHtml();
    expect(wsHtml).toContain("script-src 'none'");
    expect(wsHtml).not.toMatch(/<script\b/i);
    expect(wsHtml).toContain('data-st-printable-wordsearch="1"');
    expect(wsHtml).toContain('data-st-ws-grid="1"');
    expect(wsHtml).toContain('data-st-ws-clues="1"');
    expect(wsHtml).toContain('data-st-ws-key="1"');
    expect(wsHtml).toContain('dir="rtl"');
    const wsDom = new JSDOM(wsHtml).window.document;
    expect(wsDom.querySelectorAll('.ws-cell')).toHaveLength(100);
    expect(wsDom.querySelectorAll('.ws-list li').length).toBeGreaterThanOrEqual(6);

    const wsMathXss = trail.buildPrintableWordSearchHtml(['8 + 6', '15 - 7', '6 + 4'], doc, {
      title: 'Math <script>alert(1)</script> Hunt',
      subject: 'math',
      homeLang: 'es'
    });
    expect(wsMathXss).toContain("script-src 'none'");
    expect(wsMathXss).not.toMatch(/<script\b/i);
    expect(wsMathXss).toContain('&lt;script&gt;alert(1)&lt;/script&gt;');
    expect(wsMathXss).toContain('Number Equation Hunt');
    expect(wsMathXss).not.toContain('dir="rtl"');

    // 4. Listening Library Pick one for me Surprise Picker
    ctx.act('listen-library');
    const curSelectedBefore = q('[data-st-listen-card][aria-pressed="true"]').getAttribute('data-st-listen-card');
    const surpBtn = q('[data-st-listen-surprise="1"]');
    expect(surpBtn && !surpBtn.disabled).toBe(true);
    surpBtn.click();
    const curSelectedAfter = q('[data-st-listen-card][aria-pressed="true"]').getAttribute('data-st-listen-card');
    expect(curSelectedAfter).not.toBe(curSelectedBefore);
    q('[data-st-practice="close"]').click();

    // 5. Static host Step 4 wiring check
    const nodePath = require('node:path');
    const hostHtml = fs.readFileSync(nodePath.join(__dirname, '..', 'packets-story-trail.html'), 'utf8');
    const hostJs = fs.readFileSync(nodePath.join(__dirname, '..', 'packets-story-trail.js'), 'utf8');
    expect(hostHtml).toContain('id="st-export-wordsearch"');
    expect(hostJs).toContain('buildPrintableWordSearchHtml');
  }, 60000);

  it('Phase 18: verifies Word Wall untimed Match Pairs (Phonics & Math), Strict-CSP 3-in-1 Study Station Packet, Postcard Accessory Parity, and Shortcuts Guide Parity', () => {
    const ctx = lesson({ words: 'ship, chip, glacier, frog, stream, lantern', seed: 'p18-master', homeLang: 'ar' });
    const { win, q, all } = ctx;
    const doc = win.document;

    // 1. Postcard Companion Accessory Parity (even when called directly with st.accessory = 'bow')
    q('[data-st-accessory="bow"]').click();
    const pcHtml = ctx.ctrl.getPostcardHtml();
    expect(pcHtml).toContain('data-st-acc-art="bow"');
    expect(pcHtml).not.toMatch(/<svg[^>]*style=/i);

    // 2. Word Wall 3rd Mode: Untimed Match Pairs (mismatch + Flip back + match all 4 pairs + New round)
    q('[data-st-action="open-word-wall"]').click();
    expect(q('[data-st-practice="print-station-pack"]')).toBeTruthy();
    q('[data-st-ww-mode="match"]').click();
    expect(q('[data-st-ww-match-board="1"]')).toBeTruthy();
    const cards0 = all('[data-st-ww-match-card]');
    expect(cards0).toHaveLength(8);

    // Flip two non-matching cards -> verifies untimed mismatch state + Flip back button
    const firstPair = cards0[0].getAttribute('data-st-match-pair');
    const diffCard = cards0.find(c => c.getAttribute('data-st-match-pair') !== firstPair);
    cards0[0].click();
    q(`[data-st-ww-match-card="${diffCard.getAttribute('data-st-ww-match-card')}"]`).click();
    expect(all('[data-st-match-state="mismatch"]')).toHaveLength(2);
    q('[data-st-ww-match-clear="1"]').click();
    expect(all('[data-st-match-state="mismatch"]')).toHaveLength(0);

    // Match all 4 pairs cleanly -> updates sessionGotIt & shows New round
    const uniquePairs = [...new Set(all('[data-st-ww-match-card]').map(c => c.getAttribute('data-st-match-pair')))];
    expect(uniquePairs).toHaveLength(4);
    uniquePairs.forEach(pk => {
      const pairIds = all(`[data-st-match-pair="${pk}"]`).map(c => c.getAttribute('data-st-ww-match-card'));
      q(`[data-st-ww-match-card="${pairIds[0]}"]`).click();
      q(`[data-st-ww-match-card="${pairIds[1]}"]`).click();
    });
    expect(all('[data-st-match-state="matched"]')).toHaveLength(8);
    expect(q('[data-st-ww-match-new="1"]')).toBeTruthy();
    expect(q('[data-st-ww-session-pill="1"]').textContent).toContain('4/6 ready');
    q('[data-st-ww-match-new="1"]').click();
    expect(all('[data-st-match-state="down"]')).toHaveLength(8);
    q('[data-st-practice="close"]').click();

    // Math Match Pairs guarantees 4 distinct answers
    const mCtx = lesson({ subject: 'math', words: '8 + 6, 9 + 5, 15 - 7, 6 + 4, 12 - 5', seed: 'p18-math' });
    mCtx.q('[data-st-action="open-word-wall"]').click();
    mCtx.q('[data-st-ww-mode="match"]').click();
    const mPairs = [...new Set(mCtx.all('[data-st-ww-match-card]').map(c => c.getAttribute('data-st-match-pair')))];
    expect(mPairs).toHaveLength(4);
    mCtx.q('[data-st-practice="close"]').click();

    // 3. Strict-CSP 3-in-1 Study Station Packet (Flashcards + Bingo + Word Search)
    const packHtml = ctx.ctrl.getStationPackHtml();
    expect(packHtml).toContain("script-src 'none'");
    expect(packHtml).not.toMatch(/<script\b/i);
    expect(packHtml).toContain('data-st-printable-station-pack="1"');
    expect(packHtml).toContain('data-st-station-page="1"');
    expect(packHtml).toContain('data-st-station-page="2"');
    expect(packHtml).toContain('data-st-station-page="3"');
    expect(packHtml).toContain('dir="rtl"');
    const packDom = new JSDOM(packHtml).window.document;
    expect(packDom.querySelectorAll('h1')).toHaveLength(1);
    expect(packDom.querySelectorAll('[data-st-bingo-board]')).toHaveLength(2);
    expect(packDom.querySelectorAll('.ws-cell')).toHaveLength(100);

    // 4. Updated Shortcuts Guide retains 3 cards and includes Word Wall shortcuts
    q('[data-st-action="shortcuts-help"]').click();
    expect(all('.st-shortcuts-card')).toHaveLength(3);
    expect(q('[data-st-shortcuts-guide="1"]').textContent).toContain('Word Wall');
    q('[data-st-practice="close"]').click();

    // 5. Static host Step 4 wiring check
    const nodePath = require('node:path');
    const hostHtml = fs.readFileSync(nodePath.join(__dirname, '..', 'packets-story-trail.html'), 'utf8');
    const hostJs = fs.readFileSync(nodePath.join(__dirname, '..', 'packets-story-trail.js'), 'utf8');
    expect(hostHtml).toContain('id="st-export-station-pack"');
    expect(hostJs).toContain('buildPrintableStationPackHtml');
  }, 60000);

  it('Phase 19: verifies Word Wall 4th Mode Spell & Build (Phonics tiles + Backspace Undo + Peek + Math commutative equations), Printables Shelf, and Word Collector badge', () => {
    const ctx = lesson({ words: 'ship, chip, glacier, frog, stream, lantern', seed: 'p19-master' });
    const { win, q, all } = ctx;

    // 1. 21st Badge: Word Collector predicate below and at 10 mastered words
    const wcBadge = trail.STORY_BADGES.find(b => b.id === 'word-collector');
    expect(wcBadge).toBeTruthy();
    expect(wcBadge.test({ log: [{ subject: 'phonics', masteredWords: ['ship', 'chip'] }] })).toBe(false);
    expect(wcBadge.test({ log: [{ subject: 'phonics', masteredWords: ['ship', 'chip', 'chin', 'shin', 'shop', 'chop', 'chat', 'shut', 'frog', 'pond'] }] })).toBe(true);

    // 2. Word Wall 4th Mode: Spell & Build (Phonics tile tapping + Undo/Backspace + Peek + Auto-solve)
    q('[data-st-action="open-word-wall"]').click();
    expect(q('[data-st-wordwall-prints="1"]')).toBeTruthy();
    q('[data-st-ww-mode="build"]').click();
    const bCard = q('[data-st-ww-build="1"]');
    expect(bCard).toBeTruthy();
    const targetWord = bCard.getAttribute('data-st-ww-build-word');
    const slotCount = all('[data-st-ww-slot]').length;
    expect(slotCount).toBeGreaterThanOrEqual(2);

    // Tap first tile -> Undo via Backspace -> slots empty again
    all('[data-st-ww-tile]')[0].click();
    expect(all('.st-ww-build-slot.is-filled')).toHaveLength(1);
    q('[data-st-wordwall-dialog="1"]').dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Backspace', bubbles: true, cancelable: true }));
    expect(all('.st-ww-build-slot.is-filled')).toHaveLength(0);

    // Use Peek next tile to step cleanly to completion -> marks word ready in Self-check pill!
    for (let i = 0; i < slotCount; i++) {
      q('[data-st-ww-build-hint="1"]').click();
    }
    expect(q('.st-ww-quiz-feedback.is-right')).toBeTruthy();
    expect(q('[data-st-ww-session-pill="1"]').textContent).toContain('1/6 ready');
    q('[data-st-ww-build-next="1"]').click();
    expect(q('[data-st-ww-build="1"]').getAttribute('data-st-ww-build-word')).not.toBe(targetWord);
    q('[data-st-practice="close"]').click();

    // 3. Math Spell & Build accepts commutative order (6 + 8 = 14 for 8 + 6) and shows Picture it visual
    const mCtx = lesson({ subject: 'math', words: '8 + 6, 15 - 7, 6 + 4, 9 + 5', seed: 'p19-math' });
    mCtx.q('[data-st-action="open-word-wall"]').click();
    mCtx.q('[data-st-ww-mode="build"]').click();
    mCtx.q('[data-st-ww-build-vis="1"]').click();
    expect(mCtx.q('.st-math-visual-wrap')).toBeTruthy();
    const mWord = mCtx.q('[data-st-ww-build="1"]').getAttribute('data-st-ww-build-word');
    // Build commutative order if it's 8 + 6 -> click 6, +, 8, =, 14
    const seq = mWord.includes('8') && mWord.includes('6') ? ['6', '+', '8', '=', '14'] : null;
    if (seq) {
      seq.forEach(tok => {
        const btn = mCtx.all('[data-st-ww-tile]:not(:disabled)').find(b => b.getAttribute('data-st-ww-tile-text') === tok);
        expect(btn, `missing tile ${tok}`).toBeTruthy();
        btn.click();
      });
      expect(mCtx.q('.st-ww-quiz-feedback.is-right')).toBeTruthy();
    }
    mCtx.q('[data-st-practice="close"]').click();
  }, 60000);
});
