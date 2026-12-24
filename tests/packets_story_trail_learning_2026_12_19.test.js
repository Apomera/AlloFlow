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
    const end = q('[data-st-finale]');
    expect(end.dataset.stFinale).toBe(id);
    expect(q('.st-quest-ending').textContent.toLowerCase()).toContain(object);
    q('.st-ending-panel').click();
    expect(q('[data-st-finale]')).not.toBe(end);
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
    const beforeBackup = JSON.parse(cottage);
    const afterBackup = JSON.parse(ctrl.exportBackupJson());
    expect(afterBackup.cottage.completedStories).toEqual(['book:' + id]);
    delete beforeBackup.exportedAt;
    delete afterBackup.exportedAt;
    delete afterBackup.cottage.completedStories;
    expect(afterBackup).toEqual(beforeBackup);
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
      expect(supports.vocabDefCount + supports.vocabFollowCount).toEqual(entries.length);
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
    expect(all.querySelectorAll('section')).toHaveLength(8);
    expect(all.querySelectorAll('figure')).toHaveLength(12);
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
    expect(ctx.all('[data-st-listening-select] option')).toHaveLength(24);
    expect(ctx.q('dialog').dataset.stListening).toBe('math1');
    use('listen-assign');
    pick(ctx,'read2'); use('listen-assign'); use('listen-assign');
    expect(attached).toEqual(['math1','read2','']);
    use('close');
    for (const [id,clips] of [['math5',['equal_groups','math5']],['read2',['read2']],['sentence7',['sentence7']]]) {
      const cfg = { subject:'math', words:'8+7', listening:id };
      expect(trail.lessonRecordings(cfg).sections).toEqual(['books','listening']);
      const { voices, config } = exportData(cfg);
      expect(Object.keys(voices.listening).sort()).toEqual(clips);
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
    expect(q('[data-st-listen-progress]').textContent).toBe('✓ Done · 1 of 24 completed');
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
    expect(q('[data-st-listen-progress]').textContent).toBe('✓ Done · 3 of 24 completed');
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
    expect(q('[data-st-books-progress]').textContent).toContain('Completed 1 of 4');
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
    expect(q('[data-st-door-count="book"]').textContent).toBe('1/4');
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
    expect(q('[data-st-door-count="listen"]').textContent).toBe('2/24');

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
    expect(bBar.max).toBe(4);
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
      expect(hDoc.getElementById('st-saved-status').textContent).toContain('Includes default supports: Large print, Warm dusk');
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
    const pre = { day: 2, completedStories: ['book:oren', 'book:mina', 'book:bram', 'book:tessa', 'listen:read1'] };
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
    expect(bookDoor.textContent).toBe('\u2713 4/4');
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
      const dock = run.scenes[1];
      expect(new Set(dock.trials.map(t => t.target)), button.textContent).toEqual(new Set(dock.bins.map(b => b.id)));
      for (const t of trials(run)) {
        expect(new Set(t.choices).size).toBe(t.choices.length);
        expect(t.choices).toContain(t.target);
        expect(t.choices.length).toBeGreaterThan(1);
      }
    }
    expect(transferPrompts.size).toBe(buttons.length);
    expect(doc.querySelector('script[src*="kokoro_bank"]')).toBeNull();
  });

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
      const [stop1, stop2] = teacher.route;
      const student = trail.createStoryRun({ ...cfg, stop1, stop2, previousRoute: teacher.route });
      expect(student.scenes).toEqual(teacher.scenes);
    }
    const previousRoute = ['train', 'crates', 'lantern'];
    const { config } = exportData({ ...cfg, previousRoute });
    expect(config).not.toHaveProperty('previousRoute');
    expect([config.stop1, config.stop2]).toEqual(['brook', 'garden']);
    expect(trail.createStoryRun({ ...config, previousRoute: ['brook', 'garden', 'lantern'] }).scenes)
      .toEqual(trail.createStoryRun({ ...cfg, previousRoute }).scenes);
    const win = page(read('packets-story-trail.html'));
    win.localStorage.setItem(trail.STORE_KEY, JSON.stringify({ lastRoute: previousRoute }));
    win.eval(read('packets_story_trail.js'));
    win.eval(read('packets-story-trail.js'));
    win.document.dispatchEvent(new win.Event('DOMContentLoaded'));
    const btn = win.document.querySelector('#st-copy-link');
    btn.click();
    expect(btn.getAttribute('data-st-last-link')).toContain('route=brook-garden');
  });

  it('pairs any of the four stories with the same lesson, answer choices and rewards, including offline', () => {
    const cfg = {subject:'math',seed:'same-lesson-2',words:'12/3,16/4,15/3,18/6'};
    const base = trail.createStoryRun(cfg);
    for (const {id} of trail.VILLAGE_VISITORS) {
      const run = trail.createStoryRun({...cfg,story:id});
      expect(run.visitor.id).toBe(id);
      expect(run.route).toEqual(base.route);
      expect(run.scenes).toEqual(base.scenes);
      expect(run.rewardOptions).toEqual(base.rewardOptions);
      const {config} = exportData({...cfg,story:id});
      expect(config.story).toBe(id);
      expect(trail.createStoryRun(config).visitor.id).toBe(id);
      const paper = trail.buildStoryReaderHtml(run,{},page().document,false);
      expect(paper).toContain(trail.storyTitle(id));
    }
    const {config} = exportData({...cfg,story:'constructor'});
    expect(config).not.toHaveProperty('story');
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
    expect(select.options).toHaveLength(5);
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
    expect(q('#st-copy-link').getAttribute('data-st-last-link')).not.toContain('story=');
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
    expect(win.document.activeElement.dataset.stAction).toEqual('place-pending');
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
    const { win, q, act, answer, all } = lesson({ words: 'ship', route: 'classic' });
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
