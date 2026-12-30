// @vitest-environment node
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createRequire } from 'node:module';
import { webcrypto } from 'node:crypto';

const require = createRequire(import.meta.url);
const { JSDOM } = require('jsdom');
const { html } = require('../dev-tools/build_pae_study.cjs').buildPaeStudy();
const course = JSON.parse(html.match(/id="lesson-data">(.+?)<\/script>/)[1]);
const model = require('../dev-tools/pae-study/bridge/learning.cjs')(course);
const profiles = require('../dev-tools/pae-study/bridge/profiles.cjs');
const prefix = 'alloflow.pae.bridge.v1.';
const date = '2026-12-29';
const windows = [];
afterEach(() => { while (windows.length) windows.pop().close(); });

function profile(goal = 'english', lang = 'en') {
  const p = model.fresh(lang);
  model.chooseGoal(p, goal);
  return p;
}
function task(p) {
  const row = model.lesson(p);
  const stage = model.activities(row, p.short)[row.step];
  return { row, stage, q: model.question(row, stage) };
}
function complete(p, day = date, visit = () => {}) {
  for (let steps = 0; model.lesson(p); steps++) {
    if (steps >= 14) throw Error('Lesson did not finish');
    const { row, stage, q } = task(p);
    visit(row, stage, q);
    if (q.choices && !row.answered) expect(model.answer(p, q.answer, day)).toBe(true);
    model.advance(p, day);
  }
}
function browser(p, url = '') {
  const audio = [], shares = [], files = [];
  const { window: w } = new JSDOM(html, {
    url: 'https://example.test/app/pae-study.html' + url, runScripts:'dangerously', pretendToBeVisual:true,
    beforeParse(win) {
      win.scrollTo = () => {};
      win.Audio = class {
        constructor(src) { this.src = src; }
        play() { audio.push(this); return Promise.resolve(); }
        pause() {}
      };
      Object.defineProperty(win, 'crypto', { value: webcrypto });
      // jsdom does not implement innerText. The browser QA also checks rendered text and print output.
      Object.defineProperty(win.HTMLElement.prototype, 'innerText', { get() { return this.textContent; } });
      win.navigator.share = async data => { shares.push(data); };
      win.URL.createObjectURL = blob => { files.push(blob); return 'blob:local'; };
      win.HTMLAnchorElement.prototype.click = () => {};
      if (p) {
        win.localStorage.setItem(prefix + 'last', 'bus');
        win.localStorage.setItem(prefix + 'bus', JSON.stringify({format:'pae-practice-v1',type:'local',progress:p}));
      }
    }
  });
  windows.push(w);
  const find = sel => w.document.querySelector(sel);
  const saved = () => JSON.parse(w.localStorage.getItem(prefix + 'bus'))?.progress;
  const settle = () => new Promise(resolve => setImmediate(resolve));
  const click = async action => {
    await settle();
    const control = find('[data-do="' + action + '"]');
    expect(control, action).toBeTruthy();
    control.click();
    await settle();
  };
  return { w, audio, shares, files, find, saved, click, settle };
}

describe('Guided learning continuity', () => {
  it('lets a learner repeat just one spoken goal without making a choice or starting a profile', async () => {
    const { w, click, audio, find } = browser(null, '?lang=ar');
    expect(find('.goal-grid.with-audio')).toBeNull();
    await click('listen');
    expect(find('.goal-grid.with-audio')).toBeTruthy();
    for (const key of model.goals) {
      const preview = find('[data-do="hear-goal:' + key + '"]');
      expect(preview.getAttribute('aria-label')).toBe(course.ui.ar.listen + ' · ' + course.ui.ar[key]);
      await click('hear-goal:' + key);
      expect(audio.at(-1).src).toBe('./pae_bridge_audio/' + key + '.mp3');
      expect(find('[data-do="goal:' + key + '"]').classList.contains('playing')).toBe(true);
      const heard = audio.length;
      audio.at(-1).onended();
      expect(audio).toHaveLength(heard);
      expect(find('.playing')).toBeNull();
      expect(w.document.body.dataset.screen).toBe('goal');
      expect(w.localStorage.length).toBe(0);
    }
    await click('quiet');
    expect(find('.goal-preview')).toBeNull();
    await click('goal:english');
    expect(w.document.body.dataset.screen).toBe('learn');
  });

  it('lets a learner hear a real greeting in two languages before starting or saving anything', async () => {
    const { w, click, audio, find, saved } = browser(null, '?lang=ar');
    await click('help');
    expect(find('#help-choose').getAttribute('aria-expanded')).toBe('true');
    expect(find('#help-box').textContent).toContain(course.cards['pol-09'].meaning.ar);
    expect(find('#help-box .keep')).toBeNull();
    expect(audio.at(-1).src).toContain('helptext.mp3');
    audio.at(-1).onended();
    expect(audio.at(-1).src).toContain('/ar/pb-pol-09.mp3');
    audio.at(-1).onended();
    expect(audio.at(-1).src).toContain('/en/pb-pol-09.mp3');
    await click('pair:pol-09');
    const inFlight = audio.at(-1), count = audio.length;
    await click('quiet');
    inFlight.onended();
    expect(audio).toHaveLength(count);
    expect(find('#help-box').hidden).toBe(false);
    expect(find('#help-box [data-do^="play:"]')).toBeNull();
    await click('help');
    expect(find('#help-box').hidden).toBe(true);
    await click('help');
    expect(w.localStorage.length).toBe(0);
    await click('try-english');
    expect(w.document.body.dataset.screen).toBe('learn');
    expect(saved().goal).toBe('english');
    expect(saved().quiet).toBe(true);
    expect(model.lesson(saved()).step).toBe(0);
    expect(model.summary(saved()).time).toBe(0);
    expect(audio).toHaveLength(count);
  });

  it('shows the local words alongside English in a language with no installed voice', async () => {
    const { click, audio, find, w } = browser(null, '?lang=km');
    await click('help');
    expect(find('#help-box').textContent).toContain(course.cards['pol-09'].meaning.km);
    expect(find('#help-box .say-pair')).toBeNull();
    audio.at(-1).onended();
    expect(audio.at(-1).src).toContain('/en/pb-pol-09.mp3');
    await click('goal:job');
    expect(w.document.body.dataset.screen).toBe('learn');
    expect(find('#help-box')).toBeNull();
  });

  it('keeps the same topic through length changes and restores the last length separately for each goal', async () => {
    const { click, saved } = browser(null, '?lang=ar');
    await click('goal:english');
    await click('menu');
    await click('focus');
    await click('unit:visit');
    await click('next');
    await click('reveal');
    await click('length');
    expect(model.lesson(saved())).toMatchObject({id:'visit',step:0});
    await click('next');
    await click('menu');
    await click('goal-edit');
    await click('goal:job');
    await click('length');
    await click('menu');
    await click('goal-edit');
    await click('goal:english');
    expect(saved().short).toBe(true);
    expect(model.lesson(saved())).toMatchObject({id:'visit',step:1});
    await click('length');
    expect(model.lesson(saved())).toMatchObject({id:'visit',step:1,caption:true});
    expect(model.path(saved()).paused.full.hello.step).toBe(0);
    expect(model.summary(saved()).lessons).toBe(0);
  });

  it('changes the recorded example and the correct position while preserving old closing activities', () => {
    const ids = Object.keys(course.sets).filter(id => course.sets[id].apply);
    expect(ids.sort()).toEqual(['contact','hands','leave','meeting','route','stop','visit']);
    for (const id of ids) {
      const goal = model.goals.find(g => course.byGoal[g].includes(id));
      let p = profile(goal);
      const seen = new Set(), positions = new Set();
      for (let n = 0; n < 3; n++) {
        model.select(p, id);
        model.path(p).focus = 'normal';
        model.start(p, date);
        complete(p, date, (row, stage, q) => {
          if (stage !== 'apply') return;
          const again = task(model.restore(p)).q;
          expect(again).toEqual(q);
          expect(again.text).toBe(q.choices[q.answer]);
          expect(q.audio).toBe('pae_bridge_audio/' + course.answerClips[q.text] + '.mp3');
          if (n === 0) expect(q.text).not.toBe(course.sets[id].options[0]);
          seen.add(q.text);
          positions.add(q.answer);
        });
        p = model.restore(p);
        expect(p.evidence.at(-1)).toMatchObject({sampleFirst:true,replyFirst:true});
      }
      expect(seen.size).toBe(3);
      expect(positions.size).toBeGreaterThan(1);
      model.select(p, id);
      const before = model.start(p, date);
      delete before.sample;
      delete model.path(p).rounds;
      expect(model.activities(model.lesson(model.restore(p)),false).at(-1)).toBe('review');
      before.sample = 9;
      expect(() => model.restore(p)).toThrow();
    }
  });

  it('brings back the actual missed recording, independent of the next topic, and retires just that example', () => {
    let p = profile();
    model.select(p, 'route');
    model.start(p, date);
    complete(p, date, (l, stage) => { if (stage === 'apply') l.hint = true; });
    p = model.restore(p);
    const queue = model.path(p).practiceAgain;
    expect(queue).toEqual([expect.objectContaining({id:'route',kind:'apply',sample:1,once:false})]);
    expect(p.evidence[0]).toMatchObject({replyFirst:true,sampleFirst:false});
    for (const [id, day] of [['visit','2026-12-30'],['contact','2027-01-02']]) {
      model.select(p, id);
      const lesson = model.start(p, day);
      expect(model.question(lesson,'revisit').text).toBe('Bus 5');
      complete(p, day);
      p = model.restore(p);
    }
    expect(model.path(p).practiceAgain).toEqual([]);
    expect(model.summary(p).lessons).toBe(3);
  });

  it('plays a home-language example then English in one tap and stops the sequence on quiet or navigation', async () => {
    const { audio, find, click, saved } = browser(null, '?lang=so');
    await click('goal:english');
    await click('pair:pol-09');
    expect(audio.at(-1).src).toBe('./pae_multilingual_audio/so/pb-pol-09.mp3');
    const first = audio.at(-1);
    first.onended();
    expect(audio.at(-1).src).toBe('./pae_multilingual_audio/en/pb-pol-09.mp3');
    await click('menu');
    await click('focus');
    await click('play:topic-visit');
    expect(audio.at(-1).src).toBe('./' + course.cards['hlth-02'].audio);
    expect(model.lesson(saved()).id).toBe('hello');
    await click('unit:visit');
    await click('pair:hlth-02');
    const pending = audio.at(-1);
    await click('quiet');
    expect(find('.say-pair')).toBeNull();
    pending.onended();
    expect(audio.at(-1)).toBe(pending);
  });

  it('keeps picture cues and speech aligned after a missed answer and quiet replay', async () => {
    const p = profile('english','ar');
    model.select(p,'visit');
    model.start(p,date);
    while (task(p).stage !== 'apply') {
      const { q } = task(p);
      if (q.choices) model.answer(p,q.answer,date);
      model.advance(p,date);
    }
    const { audio, click, find, saved } = browser(p);
    await click('continue');
    const { q } = task(p);
    expect(audio.at(-1).src).toBe('./'+q.audio);
    expect(find('#caption').hidden).toBe(true);
    expect(find('.scenes .art').getAttribute('dir')).toBe('ltr');
    await click('answer:' + ((q.answer+1)%3));
    expect(find('.right-answer')).toBeNull();
    audio.at(-1).onended();
    expect(audio.at(-1).src).toBe('./'+q.audio);
    await click('quiet');
    expect(find('#caption').textContent).toBe(q.text);
    expect(find('#caption').hidden).toBe(false);
    await click('answer:'+q.answer);
    await click('next');
    expect(saved().evidence[0].sampleFirst).toBe(false);
    await click('unit:visit');
    expect(model.lesson(saved())).toMatchObject({id:'visit',sample:2,step:0});
  });
});

describe('Everyday phrase cards', () => {
  it('reuses only bilingual phrases and never imports free text, duplicate entries or unwanted card IDs', () => {
    expect(model.phrases).toHaveLength(23);
    const p = profile();
    for (const key of model.phrases) {
      expect(course.cards[key].native).toContain('pae_multilingual_audio/@/');
      for (const lang of course.languages.slice(1)) expect(course.cards[key].meaning[lang.code]).toBeTruthy();
    }
    delete p.phrases;
    expect(model.restore(p).phrases).toEqual([]);
    for (const list of [['name'],['pol-09','pol-09'],['<i>private</i>'],['toString'], 'pol-09', { key:'pol-09' }]) {
      expect(() => model.restore({...p,phrases:list})).toThrow();
    }
  });

  it('lets the learner show one sentence, hear both languages and print only saved cards without adding lessons', async () => {
    const { click, find, audio, saved, w, shares } = browser(null,'?lang=ar');
    await click('goal:english');
    const opening = audio.at(-1);
    await click('keep:pol-09');
    expect(audio.at(-1)).toBe(opening);
    expect(saved().phrases).toEqual(['pol-09']);
    await click('menu');
    await click('phrases');
    expect(w.document.querySelectorAll('.phrase-paper li')).toHaveLength(1);
    await click('keep:hlth-01');
    const card = course.cards['hlth-01'];
    await click('play:native-hlth-01');
    expect(audio.at(-1).src).toContain('/ar/pb-hlth-01.mp3');
    await click('show:hlth-01');
    expect(find('h1').textContent).toBe(card.en);
    expect(find('.display-card .card-language').textContent).toBe('Arabic');
    expect(find('.display-card').dir).toBe('ltr');
    expect(w.document.title).not.toContain(card.en);
    expect(find('#stage').textContent).not.toContain(course.cards['pol-09'].en);
    expect(find('#foot').textContent).toBe('');
    await click('play:card-hlth-01');
    expect(audio.at(-1).src).toContain('/en/pb-hlth-01.mp3');
    await click('back');
    expect(w.document.activeElement.dataset.do).toBe('show:hlth-01');
    await click('keep:pol-09');
    expect(find('.phrase-paper').textContent).toContain(card.meaning.ar);
    expect(find('.phrase-paper .card-language').textContent).toBe('Arabic');
    expect(find('.phrase-paper').textContent).not.toContain(course.cards['pol-09'].en);
    const before = model.summary(saved());
    await click('quiet');
    const plays = audio.length;
    await click('show:hlth-01');
    expect(find('[data-do^="play:"]')).toBeNull();
    await click('back');
    await click('menu');
    await click('record');
    await click('share');
    expect(shares[0].text).not.toContain(card.en);
    expect(audio).toHaveLength(plays);
    const restored = model.restore(saved());
    expect(restored.phrases).toEqual(['hlth-01']);
    expect(model.lesson(restored).step).toBe(0);
    expect(model.summary(restored)).toEqual(before);
  });

  it('erases guest selections at the end of a visit and only reopens personal cards for their owner', async () => {
    const { click, find, w } = browser(null,'?shared=1&lang=so');
    await click('guest');
    await click('goal:english');
    await click('keep:pol-09');
    await click('menu');
    await click('home');
    await click('phrases');
    expect(find('.phrase-paper li')).toBeTruthy();
    await click('people');
    await click('confirmed');
    expect(w.localStorage.length).toBe(1);
    await click('guest');
    await click('goal:english');
    await click('menu');
    await click('phrases');
    expect(find('.phrase-paper li')).toBeNull();
    expect(find('[data-do="print"]')).toBeNull();
  });
});

describe('Showing a record on a borrowed phone', () => {
  it('closes an old open receipt if another tab protects or deletes that profile', async () => {
    const p = profile();
    model.start(p, date);
    complete(p);
    for (const action of ['protect', 'delete', 'restore-tab', 'foreground']) {
      const { w, click, find, settle } = browser(p);
      await click('record');
      await click('review');
      expect(find('#receipt').textContent).toContain('Nice to meet you.');
      const key = prefix + 'bus';
      const previous = w.localStorage.getItem(key);
      const elsewhere = profiles(w, model, reason => { throw Error(reason); });
      const active = await elsewhere.open('bus');
      if (action === 'delete') await elsewhere.erase();
      else await elsewhere.protect(active, '123456');
      const next = w.localStorage.getItem(key);
      if (action === 'restore-tab') w.dispatchEvent(new w.Event('pageshow'));
      else if (action === 'foreground') w.dispatchEvent(new w.Event('focus'));
      else w.dispatchEvent(new w.StorageEvent('storage', { key, oldValue:previous, newValue:next }));
      expect(w.document.body.dataset.screen).toBe('people');
      expect(find('#receipt')).toBeNull();
      expect(find('#stage').textContent).not.toContain('Nice to meet you.');
      expect(find('[data-do=share]')).toBeNull();
      await settle();
      expect(w.localStorage.getItem(key)).toBe(next);
      expect(next || '').not.toContain('evidence');
    }
  }, 40000);

  it('defaults to one completed lesson and shares no other goals, selection controls, hours or private progress', async () => {
    const p = profile('job','ar');
    model.start(p,date);
    complete(p);
    model.chooseGoal(p,'english');
    model.start(p,date);
    complete(p);
    model.start(p,date);
    complete(p);
    const { w, click, find, shares, files, saved, audio } = browser(p);
    await click('record');
    await click('review');
    const receipt = () => find('#receipt').textContent;
    expect(receipt()).toContain('Bus 5');
    expect(receipt()).not.toMatch(/resume|Nice to meet you/);
    const wrapped = () => find('.record-choice [aria-hidden="true"]').textContent;
    expect(wrapped()).toBe(find('#pick-record').selectedOptions[0].textContent);
    expect(wrapped()).toContain('\u2066Does this bus go to Congress Street?\u2069');
    const examples = () => [...w.document.querySelectorAll('.worked-example')].map(el => el.textContent);
    expect(examples()).toHaveLength(2);
    expect(examples()[0]).toContain('Bus 2');
    expect(examples()[0]).not.toContain('Bus 5');
    expect(examples()[1]).toContain(course.ui.ar.picture);
    expect(examples()[1]).toContain('Bus 5');
    const pictures = [...w.document.querySelectorAll('.sample-line img')];
    expect(pictures).toHaveLength(2);
    for (const [i, digit] of ['2', '5'].entries()) {
      expect(pictures[i].alt).toBe('');
      expect(pictures[i].src.startsWith('data:image/svg+xml,')).toBe(true);
      const source = decodeURIComponent(pictures[i].src.split(',')[1]);
      expect(source).toContain('>' + digit + '</text>');
      expect(source).not.toMatch(/<script|href=/i);
    }
    await click('play:example');
    expect(audio.at(-1).src).toContain('trip.mp3');
    for (let i=0; i<3; i++) audio.at(-1).onended();
    expect(audio.at(-1).src).toContain('answer-01.mp3');
    await click('play:sample');
    expect(audio.at(-1).src).toContain('answer-02.mp3');
    await click('record-language');
    expect(w.document.documentElement.lang).toBe('ar');
    expect(find('#receipt').lang).toBe('en');
    expect(receipt()).toContain(course.ui.en.review);
    expect(examples()[1]).toContain('2 · ' + course.ui.en.picture);
    await click('share');
    expect(shares).toEqual([{title:course.ui.en.review,text:receipt()}]);
    expect(shares[0].text).not.toMatch(/image\/svg|<svg|2Bus 2|5Bus 5/);
    const pick = value => { const el = find('#pick-record'); el.value = value; el.dispatchEvent(new w.Event('change',{bubbles:true})); };
    pick('goal-english');
    expect(wrapped()).toBe(find('#pick-record').selectedOptions[0].textContent);
    expect(receipt()).toContain('Nice to meet you.');
    expect(receipt()).not.toContain('resume');
    expect(w.document.querySelectorAll('.evidence li')).toHaveLength(2);
    pick('2');
    await click('share');
    expect(shares.at(-1).text).toContain('Here is my resume.');
    expect(shares.at(-1).text).not.toMatch(/Bus|Learn English|Choose what|Practice time|alloflow\.pae|schema|Nice to meet you/);
    expect(saved()).toEqual(p);
    w.navigator.share = async () => { throw new Error('Share declined'); };
    await click('share');
    expect(files).toEqual([]);
    await click('record');
    await click('review');
    expect(receipt()).toContain('Bus 5');
    expect(find('#receipt').lang).toBe('ar');
  });

  it('never labels a historical response as independent when the old format only stored totals', async () => {
    const p = profile();
    model.start(p,date);
    complete(p);
    delete p.evidence[0].replyFirst;
    const { click, find } = browser(p);
    await click('record');
    await click('review');
    expect(find('.evidence').textContent).toContain('Nice to meet you.');
    expect(find('#pick-record')).toBeNull();
    expect(find('.worked-example')).toBeNull();
    model.chooseGoal(p,'job');
    model.start(p,date);
    const blank = browser(p);
    await blank.click('record');
    await blank.click('review');
    expect(blank.find('#receipt').textContent).toContain(course.ui.en.noLessons);
    expect(blank.find('#pick-record').value).toBe('');
    expect(blank.find('[data-do="share"]')).toBeNull();
  });

  it('protects guest work only after a matching repeated code and keeps profile numbers stable after deletion', async () => {
    const { click, find, w } = browser(null, '?shared=1&lang=km');
    await click('guest');
    await click('goal:english');
    await click('next');
    await click('menu');
    await click('privacy');
    await click('protect');
    const code = async (a,b) => { find('#code').value = a; find('#repeat-code').value = b; await click('submit-code'); };
    await code('០១២៣៤៥','012346');
    expect(find('#code').value).toBe('');
    expect(find('#repeat-code').value).toBe('');
    expect(w.localStorage.getItem(prefix+'bus')).toBeNull();
    await code('០១២៣៤៥','012345');
    await vi.waitFor(() => expect(w.document.body.dataset.screen).toBe('home'),{timeout:15000});
    const vault = profiles(w, model, reason => { throw Error(reason); });
    expect(JSON.parse(w.localStorage.getItem(prefix+'bus')).type).toBe('locked');
    expect(w.localStorage.getItem(prefix+'bus')).not.toContain('english');
    const p = await vault.open('bus','０１２３４５');
    expect(model.lesson(p).step).toBe(1);
    const backup = await vault.backup(p);
    const other = profiles(w, model, reason => { throw Error(reason); });
    await other.recover(backup,'012345');
    expect(await vault.erase()).toBe(true);
    expect(other.list().map(r => r.number)).toEqual([2]);
    const guest = profiles(w,model,vi.fn());
    await expect(guest.recover(await guest.backup(p))).rejects.toThrow();
    expect(other.list()).toHaveLength(1);
  }, 40000);
});
