import { describe, it, expect, vi, afterEach } from 'vitest';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const trail = require('../packets_story_trail.js');
const ids = ['beach','ocean','space','cave','dino','forest','arctic','castle'];
const lesson = {subject:'phonics', route:'classic', seed:'digraphs-1', story:'bram',
  words:['shop','chip','thin','math','ship','fish']};
const cleanups = [];
afterEach(() => { while (cleanups.length) cleanups.pop()(); });

function player(config = lesson, options = {}) {
  const {window} = new JSDOM('<main></main>', { url:'https://packets.test/packets-story-trail.html', pretendToBeVisual:true });
  const host = window.document.querySelector('main');
  const get = selector => host.querySelector(selector);
  const all = selector => [...host.querySelectorAll(selector)];
  let app;
  function open() {
    if (app) app.destroy();
    app = trail.mountStoryTrail(host, {initialConfig:config,...options});
  }
  open();
  cleanups.push(() => { app.destroy(); window.close(); });
  const run = () => app.getCurrentRun();
  const click = selector => {
    const button = get(selector);
    if (!button || button.disabled) throw Error('Missing ' + selector + ' near ' + host.textContent.slice(-240));
    button.click();
  };
  const act = action => click('[data-st-action="' + action + '"]');
  function answer(stop) {
    for (const trial of run().scenes[stop].trials) {
      const button = all('[data-st-choice]').find(b => b.dataset.stChoice === String(trial.target));
      if (!button) throw Error('No choice for ' + trial.target);
      button.click();
      act('next-trial');
    }
  }
  return {window,get,all,click,act,run,open,answer,get app() {return app;}};
}

describe('Pick a place without changing the lesson', () => {
  it('admits only the eight destinations, and retains the existing village by default', () => {
    for (const world of ['village','constructor','__proto__',{},false,'beach&x']) {
      expect(trail.trailWorld(world)).toBeNull();
      expect(trail.resolveStoryPlan('bram',1,{world})).toEqual(trail.resolveStoryPlan('bram',1,{}));
    }
    const a = player();
    expect(a.all('[data-st-setting]').map(b => b.dataset.stSetting)).toEqual(['village',...ids]);
    expect(a.get('[data-st-setting][aria-pressed=true]').dataset.stSetting).toBe('village');
    const button = a.get('[data-st-setting="beach"]');
    button.focus();
    button.click();
    expect(a.window.document.activeElement.dataset.stSetting).toBe('beach');
    expect(a.all('[data-st-setting][aria-pressed=true]')).toHaveLength(1);
    a.click('[data-st-setting="village"]');
    expect(a.run().adventure.world).toBeUndefined();
  });

  it('lets a learner compare all nine places with a stable keyboard target and commits only the final choice', () => {
    const changes=[];
    const a=player(lesson,{onSettingChange:r=>changes.push(r.adventure.world)});
    const key=k=>a.window.document.activeElement.dispatchEvent(new a.window.KeyboardEvent('keydown',{key:k,bubbles:true}));
    const open=a.get('[data-st-practice=browse-places]');
    open.focus(); open.click();
    const next=a.get('[data-st-practice=place-next]');
    next.focus();
    const lines=trail.narrationScripts().worlds;
    const settings=trail.storySettings();
    expect(settings.map(p=>p.id)).toEqual(['village',...ids]);
    for (const item of settings) {
      expect(a.get('.st-browse-intro h3').textContent).toBe(item.label);
      expect(a.get('.st-browse-intro p').textContent).toBe(item.invitation);
      expect(a.get('.st-browse-art svg').dataset.stLandscape).toBe(item.id);
      expect(lines).toContain(item.label+'.');
      expect(a.window.document.activeElement).toBe(next);
      next.click();
    }
    expect(a.get('.st-browse-intro h3').textContent).toBe('Village');
    key('End');
    expect(a.get('.st-browse-intro h3').textContent).toBe('Castle');
    key('Escape');
    expect(a.get('.st-browse-room')).toBeNull();
    expect(a.window.document.activeElement).toBe(open);
    expect(changes).toEqual([]);
    open.click(); key('ArrowLeft'); key('ArrowLeft');
    a.click('[data-st-practice=place-use]');
    expect(a.run().adventure.world).toBe('arctic');
    expect(changes).toEqual(['arctic']);
    expect(a.window.document.activeElement.dataset.stAction).toBe('start-trail');
    expect(a.app.getLastResult()).toBeFalsy();
  });

  it('retains the teacher mission as plain text while browsing and choosing', () => {
    const setup='Try <b>both</b> paths & pick a favorite.';
    const a=player({...lesson,adventure:{world:'dino',setup}});
    a.click('[data-st-practice=browse-places]');
    a.click('[data-st-practice=place-next]');
    expect(a.get('.st-browse-intro p').textContent).toBe(setup);
    expect(a.get('.st-browse-intro p b')).toBeNull();
    a.click('[data-st-practice=place-use]');
    expect(a.run().plan.setup).toBe(setup);
    expect(a.run().adventure.world).toBe('forest');
  });

  it('preserves skill, route, words, scoring and order for phonics, math, vocabulary and an assigned clock lesson', () => {
    const signature = run => [run.subject,run.skill,run.words,run.route,
      run.scenes.flatMap(scene => scene.trials.map(t => [t.word,t.target,t.choices]))];
    for (const cfg of [lesson, {subject:'math',words:['6+4','2+4','8-3','7-1'],seed:'math'},
      {subject:'vocab',words:trail.MORPH_VOCAB_ENTRIES,seed:'vocab'},trail.villageLesson('bram','math')]) {
      const original = signature(trail.createStoryRun(cfg));
      for (const world of ids) {
        expect(signature(trail.createStoryRun({...cfg,adventure:{...cfg.adventure,world}}))).toEqual(original);
      }
    }
  });

  it('describes the action without asking for a missing prop or changing a quoted word', () => {
    const trial = {activity:'decoding',prompt:'Start with "apple". Swap "a" for "i" — which stone do you get?'};
    expect(trail.trailPrompt(trial,'ocean')).toBe(trial.prompt.replace('stone','word'));
    expect(trail.trailPrompt(trial,'')).toBe(trial.prompt);
    expect(trail.trailPrompt({activity:'math_rehearsal',prompt:'Light the lantern: 6 + 4 = ?'},'space')).toBe('6 + 4 = ?');
    expect(trail.trailPrompt({activity:'vocab_word',prompt:'Which rail car matches this meaning?'},'beach')).toBe('Which word matches this meaning?');
  });

  it('keeps optional practice in the story and describes what each set actually does', () => {
    const a = player({subject:'math',seed:'groups',words:['6+2','8+2','4+8','4+6','5+5','2+2','3+7','1+9'],
      stop2:'crates',stop3:'lighthouse',adventure:{world:'forest',routePolicy:'choice'}});
    a.act('start-trail'); a.answer(0);
    a.click('[data-st-branch-opt="forest-leaves"]');
    const current = a.run().scenes[1];
    const open = () => {
      const picker=a.get('.st-switch-route');
      picker.open=true;
      picker.dispatchEvent(new a.window.Event('toggle'));
      expect(picker.textContent).not.toMatch(/valley|Orchard|Dock|Campfire|Lighthouse|Honeybee|Meadow/);
      return picker;
    };
    const picker=open();
    expect(picker.querySelector('summary').textContent).toContain('Sort numbers');
    expect(picker.querySelector('[data-st-fork-choice="garden"]').textContent).toContain('Solve equations');
    expect(picker.querySelector('h3').textContent).toContain(trail.trailWorld('forest').jobs[1]);
    expect(a.run().scenes[1]).toBe(current);
    a.click('[data-st-fork-choice="garden"]');
    expect(a.get('[data-st-branch-opt="forest-leaves"]').getAttribute('aria-pressed')).toBe('true');
    expect(a.run().scenes[1].trials.map(t=>t.word)).toEqual(current.trials.map(t=>t.word));
    expect(open().querySelector('summary').textContent).toContain('Solve equations');
    a.act('enter-stop'); a.answer(1); open(); a.act('enter-stop'); a.answer(2);
    expect(a.app.getLastResult().trailMeta).toMatchObject({firstTryCount:10,totalCount:10,branchId:'forest-leaves'});
  },15000);

  it('uses the displayed question for assistive technology and avoids invisible objects in alternate practice', () => {
    const a=player({subject:'vocab',seed:'words',words:'evaporate | turn into gas\ngravity | pull\nhabitat | where a plant lives\nmagnet | attracts iron',
      stop1:'train',adventure:{world:'arctic'}});
    a.act('start-trail');
    const q=a.get('.st-prompt');
    expect(q.textContent).not.toContain('rail car');
    if (q.hasAttribute('aria-label')) expect(q.getAttribute('aria-label')).toContain(q.textContent);
    for (const [activity,prompt,expected] of [
      ['math_missing','Shine the beacon: what number fits ___ + 2 = 6?','What number fits ___ + 2 = 6?'],
      ['math_rehearsal','Light the beacon: 4 + 6 = ?','4 + 6 = ?'],
      ['math_rehearsal','Sort crate "5 + 6" into the matching bin.','Which group does the answer to 5 + 6 belong in?'],
      ['vocab_meaning','Gather the meaning blossom for "beacon".','Choose the meaning of "beacon".'],
      ['missing_letter','Listen and choose the missing letters to shine the beacon (___ip).','Listen and choose the missing letters (___ip).'],
      ['star_spell','Spot the true star spelling to shine the beacon.','Choose the correct spelling.']
    ]) {
      expect(trail.trailPrompt({activity,prompt},'dino')).toBe(expected);
      expect(trail.trailPrompt({activity,prompt},'')).toBe(prompt);
    }
  });

  it.each(ids)('keeps vocabulary feedback in the chosen %s setting', world => {
    const a = player({subject:'vocab', seed:'science', adventure:{world},
      words:'evaporate | turn into gas\ngravity | pull\nhabitat | where a plant lives\nmagnet | attracts iron'});
    a.act('start-trail');
    const trial = a.run().scenes[0].trials[0];
    a.all('[data-st-choice]').find(b => b.dataset.stChoice === String(trial.target)).click();
    const message = a.get('.st-reward-box .st-copy').textContent;
    expect(message).toContain('about ' + trail.trailWorld(world).place);
    expect(message).not.toContain('village');
  });

  it('reveals the example below the fold and separates extra sound work from the next question', () => {
    const a = player();
    a.act('start-trail');
    const btn = a.get('[data-st-action="show-model"]');
    const panel = a.get('#' + btn.getAttribute('aria-controls'));
    btn.getBoundingClientRect = () => ({top:690, bottom:734, height:44});
    panel.getBoundingClientRect = () => ({top:810, bottom:982, height:172});
    btn.scrollIntoView = vi.fn();
    panel.scrollIntoView = vi.fn();
    btn.click();
    expect(panel.hidden).toBe(false);
    expect(panel.scrollIntoView).toHaveBeenCalledWith({block:'end',behavior:'instant'});
    const trial = a.run().scenes[0].trials[0];
    a.all('[data-st-choice]').find(b => b.dataset.stChoice === String(trial.target)).click();
    expect(a.get('.st-more-sounds').open).toBe(false);
    expect(a.get('.st-more-sounds [data-st-build]')).toBeTruthy();
    expect(a.get('[data-st-action="next-trial"]').closest('details')).toBeNull();
    expect(a.get('.st-reward-actions > [data-st-audio]')).toBeTruthy();
  });

  it('offers print and cottage files on request in the offline student lesson', () => {
    const {window} = new JSDOM(trail.buildStandaloneStoryTrailHtml(lesson));
    cleanups.push(() => window.close());
    const d = window.document, tools = d.querySelector('details.st-save-print');
    expect(tools.open).toBe(false);
    expect(tools.querySelector('summary').textContent).toMatch(/print, save or restore/i);
    expect(tools.querySelectorAll('[id^="st-dl-"]')).toHaveLength(7);
    expect(d.getElementById(tools.querySelector('#st-restore-backup').getAttribute('aria-describedby')).textContent).toContain('replaces');
    expect(d.getElementById('st-sa-status').closest('details')).toBeNull();
  });

  it('uses a single, recognized setting in an offline link and leaves the subject fixed', () => {
    const html=trail.buildStandaloneStoryTrailHtml({...lesson,adventure:{world:'beach'}});
    const {window}=new JSDOM(html,{runScripts:'dangerously',url:'https://packets.test/lesson.html#setting=dino'});
    cleanups.push(()=>window.close());
    const doc=window.document;
    const selected=()=>doc.querySelector('[data-st-setting][aria-pressed=true]').dataset.stSetting;
    expect(selected()).toBe('dino');
    function visit(hash) {
      window.history.replaceState(null,'',hash);
      window.dispatchEvent(new window.HashChangeEvent('hashchange'));
    }
    visit('#setting=castle&subject=math');
    expect(selected()).toBe('dino');
    visit('#setting=constructor');
    expect(selected()).toBe('dino');
    visit('#setting=village');
    expect(selected()).toBe('village');
    visit('#setting=arctic');
    expect(selected()).toBe('arctic');
    expect(doc.querySelector('.st-start-card').textContent).toContain(trail.trailWorld('arctic').setup);
    visit('#read=castle&subject=math');
    visit('#read=constructor');
    expect(doc.querySelector('[data-st-phase=read-together]')).toBeNull();
    visit('#read=castle');
    expect(doc.querySelector('[data-st-phase=read-together]').textContent).toContain(trail.trailWorld('castle').setup);
    doc.querySelector('[data-st-practice=close]').click();
    expect(selected()).toBe('castle');
  });

  it('keeps the default frog and restored pictures in a student file with no listening passages', () => {
    const html=trail.buildStandaloneStoryTrailHtml({...lesson,listening:''});
    const {window}=new JSDOM(html,{runScripts:'dangerously',url:'https://packets.test/lesson.html#make=space'});
    cleanups.push(()=>window.close());
    const d=window.document, student=window.AlloPacketStoryTrail;
    expect(d.querySelector('.st-design-art svg').dataset.stLandscape).toBe('space');
    d.querySelector('[data-st-practice=close]').click();
    expect(d.activeElement.dataset.stAction).toBe('make-start');
    d.querySelector('[data-st-action=open-postcard-studio]').click();
    expect(d.querySelector('.st-postcard-studio-art svg').getAttribute('aria-label')).toMatch(/frog/i);
    expect(d.querySelectorAll('.st-postcard-studio-art path').length).toBeGreaterThan(5);
    const cards=[{id:'pond-one',scene:'pond',caption:'A frog!'},{id:'owl-two',scene:'owl',caption:'A visitor!'}];
    const parse=s=>new window.DOMParser().parseFromString(s,'text/html');
    const book=parse(student.buildPrintableMyTrailBookHtml({postcards:cards},d));
    const single=parse(student.buildPrintableTrailPostcardHtml(cards[0],d));
    expect(single.querySelector('.art svg').getAttribute('aria-label')).toMatch(/frog/i);
    expect(book.querySelectorAll('.book-page svg[data-st-drawing=pond]')).toHaveLength(1);
    expect(book.querySelector('.book-page svg[data-st-listen-icon=owl]')).toBeTruthy();
    expect(book.body.textContent).toContain('A visitor!');
    expect(typeof trail.buildSceneBackdropSvg).toBe('function');
    expect(student.buildTeacherPrepHtml).toBeUndefined();
  });

  it('shows what has happened so far, with no future answers, and returns focus to the original question', () => {
    const a = player({...lesson,adventure:{world:'ocean'}}), world = trail.trailWorld('ocean');
    a.act('start-trail');
    const question = a.get('.st-prompt');
    a.act('open-world-map-ribbon');
    const map = a.get('[data-st-phase="story-map"]');
    expect(map.textContent).toContain(world.setup);
    expect(map.querySelector('[aria-current=step]').textContent).toContain(world.jobs[0]);
    expect(map.textContent).not.toContain(world.finale);
    expect(map.textContent).not.toContain(world.clue[0]);
    a.click('[data-st-practice="map-return"]');
    expect(a.window.document.activeElement.dataset.stAction).toBe('open-world-map-ribbon');
    expect(a.get('.st-prompt')).toBe(question);
  });

  it.each(ids.flatMap(id => [[id,0],[id,1]]))('%s path %i can be predicted, paused, resumed and retold without grading guesses', (id,slot) => {
    const a = player(), world = trail.trailWorld(id);
    a.click('[data-st-setting="' + id + '"]');
    const plan = a.run().plan, choice = plan.options[slot];
    expect(plan.setup).toBe(world.setup);
    expect(a.get('[data-st-world-phase="opening"]').getAttribute('aria-label')).toContain(world.scenes[0]);
    a.act('start-trail');
    a.answer(0);
    const thumbnails=a.all('.st-traveler-opt .st-path-pic');
    expect(thumbnails).toHaveLength(2);
    expect(thumbnails.every(n=>n.getAttribute('aria-hidden')==='true'&&!n.hasAttribute('aria-label')&&!n.hasAttribute('data-st-world-phase'))).toBe(true);
    a.click('[data-st-branch-opt="' + choice.id + '"]');
    a.all('[data-st-predict]')[1-slot].click();
    if (slot === 1) {
      a.act('back-home');
      a.open();
      expect(a.get('[data-st-action="resume-trail"]').textContent).toContain(world.label);
      a.act('resume-trail');
      expect(a.get('[data-st-predict][aria-pressed=true]').textContent).toBe(world.evidence[1]);
    }
    expect(a.get('[data-st-world-phase="choice"]').dataset.stWorldPath).toBe(slot ? 'b' : 'a');
    a.act('enter-stop'); a.answer(1);
    a.all('[data-st-evidence]')[slot].click();
    expect(a.get('.st-response-check [role=status]').textContent).toContain(world.clue[slot]);
    a.act('enter-stop'); a.answer(2);
    expect(a.app.getLastResult().trailMeta).toMatchObject({firstTryCount:10,totalCount:10,branchId:choice.id});
    expect(a.get('.st-quest-ending').textContent).toContain(choice.effect);
    expect(a.get('.st-quest-ending').textContent).toContain(world.finale);
    expect(a.get('[data-st-world-phase=home]').getAttribute('aria-label')).toContain(world.scenes[3]);
    expect(a.app.getCottageState().neighbors.bram.stories[0]).toMatchObject({world:id,branchId:choice.id});
    const result=a.app.getLastResult();
    expect(a.get('.st-story-finish h2').textContent).toBe(world.title);
    expect(a.get('.st-finish-practice summary').textContent).toBe('Review practice');
    expect(a.get('[data-st-recap-story]').textContent).toContain('10 of 10 on the first try, all on your own.');
    a.act('read-story');
    expect(a.get('.st-story-line').textContent).toBe(world.setup);
    a.click('[data-st-practice=retell-compare]');
    expect(a.get('.st-compare-path').textContent).toContain(choice.label);
    expect(a.get('.st-compare-paths').textContent).toContain(world.effects[1-slot]);
    a.click('[data-st-practice=back-to-story]');
    expect(a.window.document.activeElement.dataset.stAction).toBe('read-story');
    a.act('make-ending');
    expect(a.get('.st-design-art svg').dataset.stLandscape).toBe(id);
    a.click('[data-st-practice=close]');
    expect(a.app.getLastResult()).toEqual(result);
  },15000);

  it.each(ids)('reads both %s paths, hears picture descriptions and retells without recording practice', id => {
    const a=player({...lesson,adventure:{world:id}});
    const book=trail.trailWorld(id), original=JSON.stringify(a.app.getCottageState());
    const score=a.app.getLastResult(), key=a.run().assignmentKey;
    const page=()=>a.get('[data-st-phase=read-together]');
    const push=key=>a.click('[data-st-practice="'+key+'"]');
    function check(index,line) {
      const frame=page();
      expect(frame.textContent).toContain('No score');
      expect(frame.textContent).toContain(line);
      expect(frame.querySelector('details .st-copy').textContent).toBe(book.scenes[index]);
      expect(frame.querySelectorAll('.st-story-voice')).toHaveLength(2);
      expect(a.window.document.activeElement===frame.querySelector('h3')).toBe(true);
    }
    push('browse-places');
    expect(a.get('[data-st-practice=place-read]').hidden).toBe(false);
    push('place-read');check(0,book.setup);
    push('read-next');check(1,book.question);
    expect(page().querySelectorAll('.st-read-actions .st-path-pic[aria-hidden=true]')).toHaveLength(2);
    expect(page().textContent).not.toContain(book.finale);
    push('read-choice-0');check(2,book.clue[0]);
    expect(page().textContent).toContain(book.effects[0]);
    push('read-back');check(1,book.question);
    push('read-choice-1');check(2,book.clue[1]);
    push('read-next');check(3,book.finale);
    push('read-other');check(2,book.effects[0]);
    push('read-next');push('read-order');
    expect(a.all('[data-st-order-picture]')).toHaveLength(3);
    for (let i=0;i<3;i++) push('order-model');
    expect(a.get('.st-retell-pictures').textContent).toContain(book.effects[0]);
    expect(a.get('.st-retell-pictures').textContent).not.toContain(book.effects[1]);
    push('back-to-story');check(3,book.finale);
    push('close');
    expect(a.window.document.activeElement.dataset.stPractice).toBe('browse-places');
    expect(a.run().assignmentKey).toBe(key);
    expect(a.app.getLastResult()).toEqual(score);
    expect(JSON.stringify(a.app.getCottageState())).toBe(original);
  },15000);

  it('allows assisted listening, picture sequencing and replay without changing a saved trail', () => {
    const a=player({...lesson,adventure:{world:'castle'}});
    a.act('start-trail'); a.answer(0);
    a.click('[data-st-branch-opt=castle-bow]'); a.act('enter-stop');
    a.answer(1); a.act('enter-stop'); a.answer(2);
    const score=JSON.stringify(a.app.getLastResult());
    const saved=JSON.stringify(a.app.getCottageState().neighbors.bram.stories);
    a.act('read-story');
    a.click('[data-st-practice=story-beat-1]');
    const position=a.get('.st-own-story .st-story-line').textContent;
    a.click('[data-st-practice=retell-write]');
    const draft=a.get('.st-retell-text');
    draft.value='I followed the ribbon.';
    draft.dispatchEvent(new a.window.Event('input'));
    a.click('[data-st-practice=retell-picture]');
    expect(a.get('.st-own-story').hidden).toBe(true);
    expect(a.get('.st-retell-intro').hidden).toBe(true);
    expect(a.get('.st-ordering h3').textContent).toBe('Order the pictures');
    const order=()=>a.all('[data-st-order-picture]').map(b=>b.dataset.stOrderPicture);
    const mixed=order();
    expect(mixed.slice().sort()).toEqual(['0','1','2']);
    expect(mixed).not.toEqual(['0','1','2']);
    expect(a.all('.st-order-piece .st-story-voice')).toHaveLength(3);
    a.click('[data-st-order-picture="2"]');
    expect(a.get('.st-retell-activity [role=status]').textContent).toMatch(/Start where/);
    a.click('[data-st-practice=order-model]');
    expect(a.get('[data-st-order-picture="0"]').disabled).toBe(true);
    expect(a.get('.st-order-question').textContent).toBe('What happened next?');
    a.click('[data-st-order-picture="1"]');
    a.click('[data-st-order-picture="2"]');
    expect(order()).toEqual(['0','1','2']);
    expect(a.get('.st-order-help .st-story-voice').textContent).toContain('Hear my whole story');
    expect(a.get('.st-retell-pictures').textContent).toContain(trail.trailWorld('castle').effects[1]);
    expect(a.get('.st-retell-pictures').textContent).not.toContain(trail.trailWorld('castle').effects[0]);
    a.click('[data-st-practice=order-replay]');
    expect(order()).not.toEqual(mixed);
    expect(a.all('[data-st-order-picture]:disabled')).toHaveLength(0);
    expect(a.window.document.activeElement).toBe(a.get('.st-order-question'));
    a.click('[data-st-practice=read-pages]');
    expect(a.get('.st-own-story').hidden).toBe(false);
    expect(a.get('.st-own-story .st-story-line').textContent).toBe(position);
    expect(a.window.document.activeElement).toBe(a.get('.st-workshop-body h3'));
    a.click('[data-st-practice=retell-write]');
    expect(a.get('.st-retell-text').value).toBe(draft.value);
    a.click('[data-st-practice=close]');
    expect(JSON.stringify(a.app.getLastResult())).toBe(score);
    expect(JSON.stringify(a.app.getCottageState().neighbors.bram.stories)).toBe(saved);
  },15000);

  it('keeps teacher edits as text, and carries the chosen path into accessible print materials', () => {
    const a = player({...lesson,adventure:{world:'cave',setup:'Echo finds <script> & a bell.',options:[{effect:'Two notes!'},{label:'Look closer'}]}});
    const run = a.run(), doc = a.window.document;
    expect(run.plan.options[1].label).toBe('Look closer');
    const read = all => new a.window.DOMParser().parseFromString(trail.buildStoryReaderHtml(run,{},doc,all),'text/html');
    const book = read(false);
    const board = new a.window.DOMParser().parseFromString(trail.buildSettingBoardHtml(doc),'text/html');
    expect(board.querySelectorAll('section')).toHaveLength(1);
    expect([...board.querySelectorAll('h2')].map(h => h.textContent)).toEqual(['Village','Beach','Ocean','Space','Cave','Dinosaurs','Rainforest','Arctic','Castle']);
    expect(board.querySelectorAll('svg')).toHaveLength(9);
    expect(book.querySelectorAll('section')).toHaveLength(2);
    expect(book.querySelectorAll('script,svg:not([role=img]),[style]')).toHaveLength(0);
    expect(book.body.textContent).toContain(run.plan.setup);
    expect(book.body.textContent).toContain('Two notes!');
    const collection = read('worlds'), refs = [...collection.querySelectorAll('[id]')].map(n => n.id);
    expect(collection.querySelectorAll('section')).toHaveLength(16);
    expect(new Set(refs).size).toBe(refs.length);
    expect(collection.body.textContent).not.toContain(run.plan.setup);
    for (const id of ids) expect(collection.body.textContent).toContain(trail.trailWorld(id).title);
    const sheet = trail.buildTrailWorksheetHtml(run,{},doc);
    expect(sheet).toContain('Echo the bat');
    expect(sheet).toContain('Crystal hall');
    expect(trail.buildTeacherPrepHtml(run,{})).toContain('Music pool');
  });

  it('offers eight print activities with reusable, named choices and no learner data or scripts', () => {
    const a=player({...lesson,learner:'Test learner'});
    const html=trail.buildStudioSheetsHtml(a.window.document);
    const doc=new a.window.DOMParser().parseFromString(html,'text/html');
    const pages=[...doc.querySelectorAll('section')];
    expect(pages).toHaveLength(8);
    const one=new a.window.DOMParser().parseFromString(trail.buildStudioSheetsHtml(a.window.document,'arctic'),'text/html');
    expect(one.querySelectorAll('section')).toHaveLength(1);
    expect(one.querySelector('header').textContent).toContain('1 of 1');
    expect(one.querySelector('figure svg').dataset.stLandscape).toBe('arctic');
    expect(trail.buildStudioSheetsHtml(a.window.document,'__proto__')).toBe('');
    expect(doc.querySelector('script, [style], svg:not([role=img]):not([aria-hidden=true])')).toBeNull();
    expect(html).not.toContain('Test learner');
    const paints=[...doc.querySelectorAll('[id]')].map(el=>el.id);
    expect(new Set(paints).size).toBe(paints.length);
    pages.forEach((page,i)=>{
      const studio=trail.studioActivity(ids[i]);
      expect(page.querySelector('figure svg').dataset.stLandscape).toBe(ids[i]);
      expect(page.textContent).toContain(studio.task);
      expect(page.textContent).toContain(studio.example);
      expect(page.querySelectorAll('.spaces b')).toHaveLength(4);
      const names=[...page.querySelectorAll('.tile:not([aria-hidden])')].map(el=>el.textContent);
      expect(new Set(names).size).toBe(3);
      const tiles=[...page.querySelectorAll('.tile')];
      for (const label of names) expect(tiles.filter(tile=>tile.textContent===label)).toHaveLength(4);
    });
  });

  it.each(ids)('magnifies and describes three %s details without starting practice', world => {
    const a=player({...lesson,adventure:{world}});
    const opener=a.get('.st-start-card [data-st-companion-greet]');
    opener.focus(); opener.click();
    const view=a.get('[data-st-phase="look-closer"]');
    expect(view).toBeTruthy();
    const picture=view.querySelector('.st-look-art svg');
    const crops=new Set();
    const lines=trail.narrationScripts().worlds;
    for (const [i,el] of [...view.querySelectorAll('[data-st-detail]')].entries()) {
      el.click();
      expect(el.getAttribute('aria-pressed')).toBe('true');
      expect(picture.dataset.stZoom).toBe(String(i+1));
      crops.add(picture.getAttribute('viewBox'));
      expect(picture.getAttribute('aria-label')).toBe(view.querySelector('.st-look-description p').textContent);
      // Each sentence is a separate recording with its own word timings.
      const spoken=picture.getAttribute('aria-label').split(/(?<=[.!?])\s+/);
      expect(spoken.join(' ')).toBe(view.querySelector('.st-look-description p').textContent);
      for (const sentence of spoken) expect(lines).toContain(sentence);
      expect(view.querySelector('.st-look-caption').textContent).not.toContain(trail.trailWorld(world).finale);
      expect(view.querySelectorAll('[data-st-detail][aria-pressed=true]')).toHaveLength(1);
    }
    expect(crops.size).toBe(3);
    a.click('[data-st-practice=whole]');
    expect(picture.getAttribute('viewBox')).toBe('0 0 800 254');
    expect(view.querySelector('.st-look-caption').textContent).toBe(trail.trailWorld(world).notice);
    a.click('[data-st-practice=return]');
    expect(a.window.document.activeElement).toBe(opener);
    expect(a.app.getLastResult()).toBeFalsy();
    expect(a.run().adventure.world).toBe(world);
  });

  it.each(ids)('lets a learner compose, change, play and keep a %s design independently of practice', world => {
    const a=player();
    const start=a.get('[data-st-action=start-trail]');
    const use=id=>a.click('[data-st-practice="design-'+id+'"]');
    const hit=i=>a.click('[data-st-mark="'+i+'"]');
    expect(a.app.openPostcardActivity(world)).toBe(true);
    const win=a.window, d=win.document;
    expect(a.get('[data-st-practice=design-play]').disabled).toBe(true);
    hit(0); hit(2); use('undo'); hit(1); hit(2); hit(0);
    expect(a.get('.st-design-art svg').getAttribute('aria-label')).not.toContain('empty');
    a.click('[data-st-slot-index="1"]'); hit(0); use('undo');
    expect(a.get('[data-st-slot-index="1"]').getAttribute('aria-pressed')).toBe('true');
    hit(1);
    for (const n of [0,1,2,3,0]) {
      use('step');
      expect(a.get('.st-design-spot.is-playing').dataset.stSlotIndex).toBe(String(n));
      expect(a.get('.st-design-art .is-playing').dataset.stArtSpot).toBe(String(n));
    }
    use('play');
    expect(a.get('[data-st-practice=design-play]').textContent).toBe('Stop');
    win.AlloPacketUdl={isScreenReaderQuiet:()=>true};
    win.dispatchEvent(new win.CustomEvent('alloflow:udl-change'));
    expect(a.get('.st-design-spot.is-playing')).toBeNull();
    expect(a.get('.st-design-message').textContent).toMatch(/silent/i);
    a.get('.st-design-caption textarea').value='Some <b>nice</b> & safe text!';
    const keep=a.get('[data-st-practice=design-save]');
    keep.focus(); use('save');
    expect(d.activeElement).toBe(keep);
    expect(keep.getAttribute('aria-disabled')).toBe('true');
    use('save');
    const cards=a.app.getCottageState().postcards;
    expect(cards).toHaveLength(1);
    expect(cards[0].design).toEqual({world,marks:[0,1,2,0]});
    const parse=t=>new win.DOMParser().parseFromString(t,'text/html');
    for (const doc of [parse(trail.buildPrintableTrailPostcardHtml(cards[0],d)),parse(trail.buildPrintableMyTrailBookHtml(a.app.getCottageState(),d))]) {
      expect(doc.querySelector('script, [style], .note b, .pg-cap b')).toBeNull();
      expect(doc.querySelector('.pattern').textContent).not.toContain('empty');
      expect(doc.querySelector('svg[role="img"]').dataset.stLandscape).toBe(world);
      expect(doc.querySelectorAll('[data-st-art-spot]')).toHaveLength(4);
      expect(doc.body.textContent).toContain('Some <b>nice</b> & safe text!');
    }
    a.click('[data-st-practice=close]');
    expect(a.get('[data-st-action=start-trail]')).toBe(start);
    a.open(); a.act('open-postcard-studio');
    expect(a.get('.st-postcard-gallery svg').dataset.stLandscape).toBe(world);
    use('reopen');
    expect(a.get('.st-design-caption textarea').value).toContain('nice');
    a.click('[data-st-slot-index="1"]'); hit(2);
    expect(a.app.getCottageState().postcards[0].design.marks).toEqual([0,1,2,0]);
    a.click('[data-st-practice=close]');
    expect(a.app.getLastResult()).toBeFalsy();
    expect(a.run().adventure.world).toBeUndefined();
  });

  it('matches the activity shortcut to a fresh preview and leaves a saved question alone', () => {
    const a=player({...lesson,adventure:{world:'beach'}},{offlineStudent:true});
    const close=()=>a.click('[data-st-practice=close]');
    const original=a.run().assignmentKey;
    expect(a.app.openPostcardActivity('cave',true)).toBe(true);
    close();
    expect(a.run().adventure.world).toBe('cave');
    expect(a.window.document.activeElement).toBe(a.get('[data-st-action=make-start]'));
    expect(a.run().assignmentKey).toBe(original);
    a.act('make-start');
    expect(a.get('.st-design-art svg').dataset.stLandscape).toBe('cave');
    close();
    a.act('start-trail');
    expect(a.app.openStorySetting('castle')).toBe(false);
    expect(a.app.openPostcardActivity('space',true)).toBe(false);
    const question=a.get('[data-st-choice]').textContent;
    a.act('back-home'); a.open();
    expect(a.app.openStorySetting('forest')).toBe(false);
    expect(a.app.openReadTogether('castle')).toBe(true);
    a.click('[data-st-practice=read-next]');
    close();
    expect(a.window.document.activeElement.dataset.stAction).toBe('resume-trail');
    expect(a.app.openPostcardActivity('ocean',true)).toBe(true);
    close();
    expect(a.window.document.activeElement).toBe(a.get('[data-st-action=resume-trail]'));
    expect(a.get('[data-st-action=make-start]')).toBeNull();
    a.act('resume-trail');
    expect(a.run().adventure.world).toBe('cave');
    expect(a.get('[data-st-choice]').textContent).toBe(question);
    const custom=player({...lesson,adventure:{world:'space',setup:'On a red moon.'}});
    expect(custom.app.openStorySetting('forest')).toBe(false);
    expect(custom.app.openReadTogether('forest')).toBe(false);
    custom.click('[data-st-practice=browse-places]');
    expect(custom.get('[data-st-practice=place-read]').hidden).toBe(true);
    custom.click('[data-st-practice=close]');
    expect(custom.app.openPostcardActivity('beach',true)).toBe(true);
    expect(custom.run().adventure.world).toBe('space');
  });

  it('rejects malformed art, does not trust markup, and leaves a full gallery alone', () => {
    const a=player(), doc=a.window.document;
    for (const design of [{world:'constructor',marks:[0,1,2,1]},{world:'ocean',marks:[2,1,3,0]},
      {world:'space',marks:[0,null,1,0]},{world:'beach',marks:[0,1,'2',0]},{world:'cave',marks:[1,2]}]) {
      expect(trail.buildPrintableTrailPostcardHtml({scene:'pond',caption:'a',design},doc)).not.toContain('data-st-art-spot');
    }
    expect(a.app.openPostcardActivity('constructor')).toBe(false);
    expect(a.app.openPostcardActivity('village')).toBe(false);
    const raw=JSON.parse(a.window.localStorage.getItem(trail.STORE_KEY)||'{}');
    raw.postcards=Array.from({length:12},(_,i)=>({id:'pc-'+i,scene:'pond',caption:'Card '+i}));
    a.window.localStorage.setItem(trail.STORE_KEY,JSON.stringify(raw)); a.open();
    a.app.openPostcardActivity('space');
    for (let i=0;i<4;i++) a.click('[data-st-mark="1"]');
    a.click('[data-st-practice=design-save]');
    expect(a.get('.st-design-file-note').textContent).toContain('12 cards');
    expect(a.app.getCottageState().postcards[11].caption).toBe('Card 11');
  });

  it.each(ids)('keeps a retry in %s and separates extra tries from the original question count', id => {
    const cfg={subject:'math',seed:'math-review',route:'classic',words:['6+4','2+4','8-3','7-1'],adventure:{world:id}};
    const a=player(cfg), place=trail.trailWorld(id).jobs[2];
    const miss=t=>a.all('[data-st-choice]').find(btn=>btn.dataset.stChoice!==String(t.target)).click();
    const correct=t=>{a.all('[data-st-choice]').find(btn=>btn.dataset.stChoice===String(t.target)).click();a.act('next-trial');};
    a.act('start-trail');
    const first=a.run().scenes[0].trials[0], q=a.get('.st-prompt').textContent;
    miss(first);
    expect(a.get('.st-feedback').textContent).toContain('another try at '+place);
    a.answer(0);
    expect(a.get('[data-st-interlude]').textContent).toContain('At '+place+', you can try saved questions again.');
    a.click('[data-st-branch-opt]'); a.act('enter-stop'); a.answer(1); a.act('enter-stop');
    expect(a.get('[data-st-stop-heading]').textContent).toBe(place+' (1 of 2)');
    a.answer(2);
    a.act('back-home'); a.open(); a.act('resume-trail');
    expect(a.get('[data-st-stop-heading]').textContent).toBe(place+' · Review 1 of 1');
    expect(a.get('.st-prompt').textContent).toBe(q);
    expect(a.get('.st-stage').textContent).toContain('Your score stays the same.');
    correct(first);
    expect(a.get('[data-st-summary-ribbon]').textContent).toBe(place+' explorer');
    expect(a.app.getLastResult().trailMeta).toMatchObject({totalCount:10,firstTryCount:9,reviewCount:1});
    a.act('keep-in-album');
    expect(a.get('[data-st-action=practice-firmup]').textContent).toBe('Practice these problems again');
  },15000);

  it('keeps the practice file with the review before and after placing a keepsake', () => {
    const saves=[];
    const a=player({...lesson,adventure:{world:'cave'}},{onExportResult(result,run,report) {
      saves.push(JSON.stringify(result)); report('Check your downloads.');
    }});
    const save='[data-st-action=save-result]';
    expect(a.get(save)).toBeNull();
    a.act('start-trail'); a.act('show-model'); a.answer(0); a.click('[data-st-branch-opt=cave-stream]');
    a.act('enter-stop'); a.answer(1); a.act('enter-stop'); a.answer(2);
    expect(a.get('.st-finish-practice summary').textContent).toBe('Review practice and save results');
    expect(a.get('[data-st-recap-story]').textContent).toContain('9 on your own and 1 with a hint or example');
    expect(a.get('[data-st-recap-story]').textContent).toContain('10 of 10 on the first try.');
    expect(a.all(save)).toHaveLength(1);
    expect(a.get('.st-explore '+save)).toBeNull();
    a.click('.st-finish-practice summary');
    const btn=a.get('.st-finish-practice '+save);
    expect(a.window.document.getElementById(btn.getAttribute('aria-describedby')).textContent).toContain('answers');
    btn.focus(); btn.click();
    expect(a.window.document.activeElement).toBe(btn);
    expect(a.get('.st-result-file [role=status]').textContent).toBe('Check your downloads.');
    a.act('read-story'); a.click('[data-st-practice=retell-compare]'); a.click('[data-st-practice=close]');
    a.act('make-ending');
    for (const n of [1,2,1,0]) a.click('[data-st-mark="'+n+'"]');
    a.click('[data-st-practice=design-save]'); a.click('[data-st-practice=close]');
    a.act('keep-in-album');
    expect(a.get('.st-errand-summary '+save)).toBeTruthy();
    a.act('save-result');
    expect(saves).toHaveLength(2);
    expect(saves[1]).toBe(saves[0]);
    expect(JSON.parse(saves[0]).trailMeta).toMatchObject({firstTryCount:10,totalCount:10,branchId:'cave-stream'});
    expect(saves[1]).not.toContain('postcards');
  },15000);

  it('keeps rests visible and silent when stepping through a rainforest beat', () => {
    const a=player();
    const audio=vi.fn(function(){throw Error('No device');});
    a.window.AudioContext=audio;
    a.app.openPostcardActivity('forest',true);
    for(const n of [2,0,2,1]) a.click('[data-st-mark="'+n+'"]');
    audio.mockClear();
    for(const [i,attempts] of [0,1,1,2].entries()) {
      a.click('[data-st-practice=design-step]');
      expect(a.get('.st-design-spot.is-playing').dataset.stSlotIndex).toBe(String(i));
      expect(audio).toHaveBeenCalledTimes(attempts);
    }
  });

  it('can silence notes on entry without changing lesson audio or overriding quiet mode', () => {
    const a=player(), win=a.window;
    win.AudioContext=vi.fn(function () { throw Error('No audio device'); });
    const toggle=()=>a.get('[data-st-practice=design-sound]');
    const before=a.app.getUdlPrefs();
    a.app.openPostcardActivity('cave',true);
    expect(toggle().textContent).toBe('Mute notes');
    toggle().click();
    expect(toggle().textContent).toBe('Turn on notes');
    for (const n of [1,2,1,0]) a.click('[data-st-mark="'+n+'"]');
    a.click('[data-st-practice=design-play]');
    expect(a.get('.st-design-message').textContent).toContain('Silent');
    expect(win.AudioContext).not.toHaveBeenCalled();
    a.click('[data-st-practice=close]');
    a.app.openPostcardActivity('space',true);
    expect(toggle().textContent).toBe('Turn on notes');
    toggle().click();
    win.AlloPacketUdl={isScreenReaderQuiet:()=>true};
    win.dispatchEvent(new win.CustomEvent('alloflow:udl-change'));
    expect(toggle().disabled).toBe(true);
    a.click('[data-st-mark="2"]');
    expect(win.AudioContext).not.toHaveBeenCalled();
    expect(a.app.getUdlPrefs()).toEqual(before);
    win.AlloPacketUdl.isScreenReaderQuiet=()=>false;
    win.dispatchEvent(new win.CustomEvent('alloflow:udl-change'));
    expect(toggle().textContent).toBe('Mute notes');
    a.click('[data-st-mark="0"]');
    expect(win.AudioContext).toHaveBeenCalledOnce();
  });

  it('keeps an authored adventure out of the built-in alternate path', () => {
    const a=player({...lesson,adventure:{world:'ocean',options:[{label:'Use a map',effect:'I used a map.'},{label:'Wait'}]}});
    a.act('start-trail'); a.answer(0); a.click('[data-st-branch-opt="ocean-bubbles"]');
    a.act('enter-stop'); a.answer(1); a.act('enter-stop'); a.answer(2);
    a.act('read-story');
    expect(a.get('[data-st-phase="my-story"]')).toBeTruthy();
    expect(a.get('[data-st-practice="retell-compare"]')).toBeNull();
    a.click('[data-st-practice="story-beat-1"]');
    expect(a.get('.st-story-line').textContent).toBe('I used a map.');
  });

  it('includes a word-timed local take for every line and requests it for an offline lesson', () => {
    const {worlds,worldsAt} = require('../packets_story_trail_worlds.js');
    const lines = trail.narrationScripts().worlds;
    expect(Object.keys(worlds)).toEqual(lines);
    for (const line of lines) {
      expect(worlds[line].slice(0,23)).toBe('data:audio/mpeg;base64,');
      expect(worldsAt[line]).toHaveLength(line.split(/\s+/).length);
    }
    expect(trail.lessonRecordings(lesson).sections).toContain('worlds');
  });

  it('keeps both Story Trail voice files available in the hosted and offline site plans', () => {
    const site=require('../dev-tools/build_packets_site.cjs');
    const engine='packets_story_trail.js';
    const group=site.RUNTIME.find(row=>row.from===engine);
    expect(site.OFFLINE_OMITTED_RUNTIME_GRAPHS.has(engine)).toBe(false);
    for (const file of ['packets_story_trail_worlds.js','packets_story_trail_companion.js']) {
      expect(group.files).toContain(file);
      expect(site.OFFLINE_OMITTED_RUNTIME_FILES.has(file)).toBe(false);
    }
  });

  it('matches every companion greeting and visitor tip to a recording and exports only the current tip', () => {
    const {companion} = require('../packets_story_trail_companion.js');
    const {meta} = require('../dev-tools/story_trail_companion_en.json');
    const lines = Object.entries(trail.COMPANION_LINE_KEYS);
    expect(lines).toHaveLength(74);
    // Other companion recordings (biomes, badges, breathing) share this file.
    const greetingKeys = bank => Object.keys(bank).filter(key => /^(quip|weather|tip):/.test(key));
    expect(greetingKeys(companion).sort()).toEqual(lines.map(([,key])=>key).sort());
    expect(Object.keys(meta).sort()).toEqual(greetingKeys(companion).sort());
    for (const [line,key] of lines) {
      expect(meta[key].text).toBe(line);
      expect(companion[key].slice(0,23)).toBe('data:audio/mpeg;base64,');
      expect(Buffer.from(companion[key].split(',')[1],'base64').length).toBe(meta[key].bytes);
    }
    expect(trail.lessonRecordings(lesson).sections).toContain('companion');
    const before=globalThis.AlloPacketStoryTrailVoices;
    try {
      globalThis.AlloPacketStoryTrailVoices={words:{shop:companion['quip:pip:0']},phonemes:{},cues:{},companion};
      const html=trail.buildStandaloneStoryTrailHtml(lesson);
      const marker='window.AlloPacketStoryTrailVoices=';
      const start=html.indexOf(marker)+marker.length;
      const included=JSON.parse(html.slice(start,html.indexOf(';</script>',start))).companion;
      expect(greetingKeys(included)).toHaveLength(57);
      expect(included['retell:first']).toBe(companion['retell:first']);
      expect(Object.keys(included).filter(k=>k.startsWith('tip:'))).toEqual(['tip:bram:phonics']);
      for (const key of Object.keys(included)) expect(included[key]===companion[key]).toBe(true);
    } finally {
      if (before===undefined) delete globalThis.AlloPacketStoryTrailVoices;
      else globalThis.AlloPacketStoryTrailVoices=before;
    }
  });

  it('plays the printed greeting and tip without a chime, allows replay in quiet mode and stops on dismissal', () => {
    const a=player({...lesson,story:'linden'},{offlineStudent:true,defaultUdl:{readAloud:true,sound:true}});
    const w=a.window, plays=[], stops=[];
    const lines=Object.entries(trail.COMPANION_LINE_KEYS);
    const companion=Object.fromEntries(lines.map(([,key])=>[key,'data:audio/mpeg;base64,'+Buffer.from(key).toString('base64')]));
    w.AlloPacketStoryTrailVoices={words:{},phonemes:{},cues:{},companion};
    w.AudioContext=vi.fn(function () { throw Error('Unexpected chime'); });
    w.Audio=class extends w.EventTarget {
      constructor(uri) { super(); this.key=Buffer.from(uri.split(',')[1],'base64').toString(); }
      play() { plays.push(this.key); return Promise.resolve(); }
      pause() { stops.push(this.key); }
    };
    const greet='[data-st-companion-greet]', tip='[data-st-visitor-greet]';
    const replay='[data-st-cottage-line="greeting"]', hearTip='[data-st-cottage-line="tip"]';
    expect(plays).toEqual([]);
    a.get(greet).focus();
    a.click(greet);
    expect(plays[0]).toMatch(/^weather:pip:/);
    expect(a.get('[data-st-companion-quip]').textContent).toContain(lines.find(([,key])=>key===plays[0])[0]);
    expect(w.document.activeElement).toBe(a.get(greet));
    expect(a.get(replay).textContent).toContain('Stop reading');
    a.click(replay);
    expect(stops).toEqual([plays[0]]);
    expect(a.get(replay).textContent).toContain('Hear greeting');
    a.click(replay);
    expect(plays[1]).toBe(plays[0]);
    a.click(greet);
    expect(plays[2]).toBe('quip:pip:0');
    a.click(tip);
    expect(plays[3]).toBe('tip:linden:phonics');
    expect(a.get('[data-st-visitor-tip]').textContent).toContain(lines.find(([,key])=>key===plays[3])[0]);
    a.click(tip);
    expect(stops.at(-1)).toBe('tip:linden:phonics');
    expect(a.get(hearTip)).toBeNull();
    a.click('[data-st-quiet-toggle]');
    a.click(greet);
    a.click(tip);
    expect(plays).toHaveLength(4);
    a.click(hearTip);
    expect(plays[4]).toBe('tip:linden:phonics');
    w.__stActiveVoice.dispatchEvent(new w.Event('ended'));
    expect(a.get(hearTip).textContent).toContain('Hear tip');
    expect(w.AudioContext).not.toHaveBeenCalled();
  });

  it('requests the companion file once by its own revision and cancels a late response', async () => {
    const a=player({...lesson,story:'linden'},{defaultUdl:{readAloud:true}});
    const w=a.window, scripts=[];
    const bank=w.AlloPacketStoryTrailVoices={words:{},phonemes:{},cues:{},wordPacks:{},packRevision:'base',companionRevision:'voices'};
    w.Audio=vi.fn();
    const append=w.document.head.appendChild.bind(w.document.head);
    w.document.head.appendChild=el=>{ if(el.tagName==='SCRIPT') scripts.push(el); return append(el); };
    a.click('[data-st-visitor-greet]');
    const pending=trail.ensureKokoroVoices(w.document,w,[],['companion']);
    expect(scripts.map(el=>el.getAttribute('src'))).toEqual(['packets_story_trail_companion.js?v=voices']);
    a.click('[data-st-visitor-greet]');
    bank.companion=require('../packets_story_trail_companion.js').companion;
    scripts[0].dispatchEvent(new w.Event('load'));
    await pending;
    expect(trail.voiceClipsReady(w,[],['companion'])).toBe(true);
    expect(w.Audio).not.toHaveBeenCalled();
    expect(a.get('[data-st-cottage-line="tip"]')).toBeNull();
  });

  it('keeps spoken answers, retries and ending replays clear of feedback chimes', () => {
    const open=()=>player({...lesson,adventure:{world:'cave'}},{offlineStudent:true,defaultUdl:{readAloud:true,sound:true}});
    const a=open();
    const w=a.window, plays=[], tones=[];
    const clip=k=>'data:audio/mpeg;base64,'+Buffer.from(k).toString('base64');
    const words=Object.fromEntries(lesson.words.map(k=>[k,clip(k)]));
    const cues=Object.fromEntries(['fb_try_again','fb_listen_again','fb_almost','fb_try_again_listen'].map(k=>[k,clip(k)]));
    w.AlloPacketStoryTrailVoices={words,phonemes:{},cues,worlds:require('../packets_story_trail_worlds.js').worlds};
    w.Audio=class extends w.EventTarget {
      constructor(uri){super();this.uri=uri;}
      play(){plays.push(this.uri);return Promise.resolve();}
      pause(){}
    };
    w.AudioContext=class {
      createOscillator(){
        const tone={frequency:{setValueAtTime(){}},connect(){},start(){tones.push(tone);},stop(at){if(at===undefined)tone.stopped=true;}};
        return tone;
      }
      createGain(){return {gain:{setValueAtTime(){},exponentialRampToValueAtTime(){}},connect(){}};}
    };
    a.act('start-trail');
    const first=a.run().scenes[0].trials[0];
    a.all('[data-st-choice]').find(b=>b.dataset.stChoice===first.target).click();
    expect(plays.at(-1)).toBe(words[first.word]);
    expect(tones).toHaveLength(0);
    a.act('next-trial');
    const second=a.run().scenes[0].trials[1];
    a.all('[data-st-choice]').find(b=>b.dataset.stChoice!==second.target).click();
    expect(Object.values(cues)).toContain(plays.at(-1));
    expect(tones).toHaveLength(0);
    const b=open();
    b.window.Audio=w.Audio;
    b.window.AudioContext=w.AudioContext;
    b.window.AlloPacketStoryTrailVoices=w.AlloPacketStoryTrailVoices;
    b.act('start-trail');
    b.answer(0); b.click('[data-st-branch-opt="cave-stream"]');
    b.act('enter-stop'); b.answer(1); b.act('enter-stop'); b.answer(2);
    const ending='[data-st-cottage-line="ending"]', image='.st-ending-panel';
    const count=tones.length;
    expect(count).toBeGreaterThan(0);
    b.click(image);
    expect(b.get(ending).textContent).toContain('Stop reading');
    expect(tones).toHaveLength(count);
    expect(tones.every(t=>t.stopped)).toBe(true);
    const take=plays.at(-1);
    expect(Object.values(w.AlloPacketStoryTrailVoices.worlds).includes(take)).toBe(true);
    b.click(image);
    expect(plays.at(-1)===take).toBe(true);
    b.click(ending);
    expect(b.get(ending).textContent).toContain('Hear the ending');
    expect(b.window.__stActiveVoice).toBeNull();
    b.click('[data-st-udl="readAloud"]');
    const silent=plays.length;
    b.click(image);
    expect(plays).toHaveLength(silent);
    expect(tones.length).toBeGreaterThan(count);
    b.click(ending);
    expect(tones.every(t=>t.stopped)).toBe(true);
    expect(plays.at(-1)===take).toBe(true);
  },15000);

  it('marks only the requested slot in the offline bridge in light and dusk themes',()=>{
    const a=honeyBoard({calm:true,sound:false});
    const html=trail.buildStandaloneStoryTrailHtml(lesson);
    const css=new a.window.DOMParser().parseFromString(html,'text/html').querySelector('style');
    a.window.document.head.append(css);
    const shell=a.get('.st-shell');
    const style=el=>a.window.getComputedStyle(el);
    a.tap('u');
    const placed=a.get('.st-plank-placed');
    const light=style(placed).color;
    shell.setAttribute('data-st-dusk','1');
    expect(style(placed).color).not.toBe(light);
    shell.removeAttribute('data-st-dusk');
    ['sh','t'].forEach(a.tap);
    for(const theme of ['0','1']){
      shell.setAttribute('data-st-dusk',theme);
      const slots=a.all('.st-plank-empty');
      expect(slots.map(s=>style(s).borderTopStyle)).toEqual(['double','dashed','dashed']);
      expect(style(slots[0]).textDecoration).toContain('underline');
      expect(slots.every(s=>s.getAttribute('aria-hidden')==='true')).toBe(true);
      expect(a.all('.st-plank-slot-item .st-sr-only').map(s=>s.textContent)).toEqual(['Check spot 1','Empty spot 2','Empty spot 3']);
    }
  });

  function honeyBoard(defaultUdl) {
    const a=player({subject:'phonics',story:'linden',stop1:'bridge',stop2:'garden',stop3:'lantern',
      seed:'honey-1',words:['shut','ship','chip','chin']},{offlineStudent:true,defaultUdl});
    const w=a.window, clips=[], stops=[];
    const sound=key=>'data:audio/mpeg;base64,'+Buffer.from(key).toString('base64');
    w.AlloPacketStoryTrailVoices={words:{shut:sound('shut')},phonemes:{sh:sound('sh'),u:sound('u'),t:sound('t'),g:sound('g')},
      letters:{t:sound('letter name')},cues:{}};
    w.AudioContext=vi.fn(function () { throw Error('No chime device'); });
    w.Audio=class extends w.EventTarget {
      constructor(uri) { super(); this.name=Buffer.from(uri.split(',')[1],'base64').toString(); }
      play() { clips.push(this.name); return Promise.resolve(); }
      pause() { stops.push(this.name); }
    };
    expect(clips).toEqual([]);
    a.act('start-trail');
    expect(a.run().scenes[0].trials[0].word).toBe('shut');
    const end=()=>w.__stActiveVoice.dispatchEvent(new w.Event('ended'));
    const tap=part=>a.click('[data-st-choice="'+part+'"]');
    const hear=async name=>vi.waitFor(()=>expect(w.__stActiveVoice?.name).toBe(name),{timeout:3000,interval:15});
    return Object.assign(a,{clips,stops,end,tap,hear});
  }

  it('keeps focus in the plank tray through selection, retry and correction',()=>{
    const a=honeyBoard({calm:true});
    const tray=a.all('[data-st-plank-idx]');
    expect(a.get('.st-plank-slots').dir).toBe('ltr');
    const active=()=>a.window.document.activeElement;
    const place=part=>{
      const btn=a.get('[data-st-choice="'+part+'"]');
      btn.focus();
      btn.click();
    };
    place('u');
    expect(tray).toContain(active());
    expect(active().disabled).toBe(false);
    place('sh');
    const last=a.get('[data-st-plank-placed="1"]');
    last.focus();
    last.dispatchEvent(new a.window.KeyboardEvent('keydown',{key:'Backspace',cancelable:true,bubbles:true}));
    expect(a.all('[data-st-plank-placed]')).toHaveLength(1);
    expect(active().dataset.stChoice).toBe('sh');
    place('sh');
    place('t');
    expect(active()).toBe(tray[0]);
    expect(a.all('[data-st-plank-placed]')).toHaveLength(0);
    place('sh');
    const undo=a.get('[data-st-plank-undo]');
    undo.focus();
    undo.click();
    expect(active().dataset.stChoice).toBe('sh');
    place('sh');
    place('u');
    const clear=a.get('[data-st-plank-clear]');
    clear.focus();
    clear.click();
    expect(active()).toBe(tray[0]);
    ['sh','u','t'].forEach(place);
    expect(active()).toBe(a.get('[data-st-action=next-trial]'));
  });

  it('keeps vocabulary parts separate when coaching a bridge retry',()=>{
    const a=player({subject:'vocab',story:'linden',stop1:'bridge',stop2:'garden',stop3:'lantern',
      seed:'honey-1',words:['preview','disagree','invisible','renewable']},
      {offlineStudent:true,defaultUdl:{calm:true,sound:false}});
    a.act('start-trail');
    const trial=a.run().scenes[0].trials[0];
    expect(trial.activity).toBe('vocab_build');
    const choose=part=>a.click('[data-st-choice="'+part+'"]');
    const attempt=trial.parts.slice();
    attempt[1]=trial.foilTile;
    attempt.forEach(choose);
    expect(a.get('.st-feedback').textContent).toContain(attempt.join(' · '));
    expect(a.get('[data-st-check-spot]').textContent).toBe('2');
    expect(a.get('[data-st-tried]')).toBeNull();
    trial.parts.forEach(choose);
    expect(a.get('[data-st-action=next-trial]')).toBeTruthy();
  });

  it('keeps the word control focused when a number shortcut places a plank',()=>{
    const a=honeyBoard({calm:true});
    const word=a.get('.st-plank-cue [data-st-audio]');
    word.focus();
    const key=a.get('[data-st-choice="sh"]').getAttribute('data-st-key');
    word.dispatchEvent(new a.window.KeyboardEvent('keydown',{key,cancelable:true,bubbles:true}));
    expect(a.all('[data-st-plank-placed]')).toHaveLength(1);
    expect(a.window.document.activeElement).toBe(word);
  });

  it('plays the whole word and every plank in order through a rapid final answer',async()=>{
    const a=honeyBoard({readAloud:true,audioRate:0.75});
    expect(a.clips).toEqual(['shut']);
    expect(a.get('.st-plank-dialog .st-plank-listen [data-st-audio]')).toBeTruthy();
    expect(a.get('.st-plank-dialog').textContent).not.toContain('waterwheel');
    expect(a.get('[data-st-auto-word]').getAttribute('aria-pressed')).toBe('true');
    a.end();
    ['sh','u','t'].forEach(a.tap);
    expect(a.get('[data-st-action=next-trial]')).toBeTruthy();
    expect(a.clips).toEqual(['shut','sh']);
    const lit=()=>a.all('[data-st-phoneme-tile].st-audio-playing').map(n=>n.textContent);
    expect(lit()).toEqual(['sh']);
    a.end();
    await a.hear('u');
    expect(lit()).toEqual(['u']);
    a.end();
    await a.hear('t');
    // Hold the end event back. Neither a new prompt nor the success chime may cut in.
    await new Promise(resolve=>a.window.setTimeout(resolve,250));
    expect(a.clips).toEqual(['shut','sh','u','t']);
    expect(lit()).toEqual(['t']);
    expect(a.stops).toEqual([]);
    expect(a.window.AudioContext).not.toHaveBeenCalled();
    a.end();
    await a.hear('shut');
    expect(a.clips).toEqual(['shut','sh','u','t','shut']);
    expect(lit()).toEqual([]);
    expect(a.get('[data-st-sound-box="solved"] [data-st-solved-word].st-audio-playing')).toBeTruthy();
    a.end();
    expect(a.get('[data-st-solved-word].st-audio-playing')).toBeNull();
  });

  it('finishes a misordered word before the retry cue and starts the new attempt on a clean queue',async()=>{
    const a=honeyBoard();
    a.end();
    ['u','sh','t'].forEach(a.tap);
    expect(a.get('[data-st-action=next-trial]')).toBeNull();
    expect(a.get('[data-st-plank-placed]')).toBeNull();
    expect(a.get('.st-tried-tag,[data-st-tried]')).toBeNull();
    expect(a.get('[data-st-check-spot]').textContent).toBe('1');
    expect(a.get('.st-feedback').textContent).toContain('You chose u · sh · t. Check spot 1.');
    expect(a.clips).toEqual(['shut','u']);
    a.end();
    await a.hear('sh');
    a.end();
    await a.hear('t');
    expect(a.window.AudioContext).not.toHaveBeenCalled();
    expect(a.stops).toEqual([]);
    a.end();
    await vi.waitFor(()=>expect(a.window.AudioContext).toHaveBeenCalledOnce(),{timeout:3000});
    expect(a.clips).toEqual(['shut','u','sh','t']);
    a.tap('sh');
    a.tap('u');
    a.click('[data-st-plank-clear]');
    expect(a.stops).toEqual(['sh']);
    ['sh','u','t'].forEach(a.tap);
    expect(a.get('[data-st-action=next-trial]')).toBeTruthy();
    expect(a.clips.slice(-2)).toEqual(['sh','sh']);
  });

  it('keeps the next action beside the bridge as learners retry, undo and clear',()=>{
    const a=honeyBoard({calm:true,sound:false});
    const caption=()=>a.get('.st-plank-deck-label').textContent;
    expect(caption()).toBe('Choose 3 planks in order.');
    a.tap('sh');
    expect(caption()).toBe('1 of 3 planks placed.');
    a.tap('t'); a.tap('u');
    expect(caption()).toBe('Try again. Check spot 2.');
    expect(a.all('.st-plank-placed')).toHaveLength(0);
    a.tap('sh');
    expect(caption()).toBe('Try again. Check spot 2.');
    a.tap('u');
    expect(caption()).toBe('2 of 3 planks placed.');
    expect(a.get('[data-st-check-spot]')).toBeNull();
    a.click('[data-st-plank-undo]');
    expect(caption()).toBe('Try again. Check spot 2.');
    a.click('[data-st-plank-clear]');
    expect(caption()).toBe('Try again. Check spot 2.');
    expect(a.get('[data-st-check-spot]').textContent).toBe('2');
  });

  it('coaches the first misplaced plank without blaming the last selection',()=>{
    const a=honeyBoard({calm:true,sound:false});
    ['sh','t','u'].forEach(a.tap);
    const spot=()=>a.get('[data-st-check-spot]');
    expect(spot().textContent).toBe('2');
    expect(a.get('.st-feedback').textContent).toContain('Your first plank fits. Check spot 2.');
    const extra=a.all('[data-st-plank-idx]').find(b=>!['sh','u','t'].includes(b.dataset.stChoice));
    ['sh','u',extra.dataset.stChoice].forEach(a.tap);
    expect(a.get('.st-feedback').textContent).toContain('Your first 2 planks fit. Check spot 3.');
    expect(spot().textContent).toBe('3');
    expect(a.get('[data-st-tried],.st-tried-tag')).toBeNull();
    expect(a.get('[data-st-micro-model]')).toBeTruthy();
    ['sh','u','t'].forEach(a.tap);
    expect(spot()).toBeNull();
    expect(a.get('[data-st-action=next-trial]')).toBeTruthy();
    const blend=a.get('[data-st-blend-seq]');
    expect(blend.nextElementSibling).toBe(a.get('[data-st-solved-word]'));
  });

  it('keeps a deliberate auto-play opt-out and recovers after one plank recording fails',async()=>{
    const a=honeyBoard();
    a.end();
    a.click('[data-st-auto-word]');
    ['sh','u','t'].forEach(a.tap);
    a.window.__stActiveVoice.dispatchEvent(new a.window.Event('error'));
    await a.hear('u');
    a.end();
    await a.hear('t');
    expect(a.window.AudioContext).not.toHaveBeenCalled();
    a.end();
    await vi.waitFor(()=>expect(a.window.AudioContext).toHaveBeenCalledOnce(),{timeout:3000});
    expect(a.clips).toEqual(['shut','sh','u','t']);
    expect(a.get('[data-st-action=next-trial]')).toBeTruthy();
    a.click('[data-st-solved-word]');
    await a.hear('shut');
  });

  it('remembers the plank auto-play choice and keeps manual playback and quiet mode separate',()=>{
    const a=honeyBoard();
    a.click('[data-st-auto-word]');
    expect(a.stops).toEqual(['shut']);
    a.open();
    expect(a.app.getUdlPrefs().autoWord).toBe(false);
    a.act(a.get('[data-st-action=resume-trail]')?'resume-trail':'start-trail');
    expect(a.get('[data-st-auto-word]').getAttribute('aria-pressed')).toBe('false');
    expect(a.clips).toEqual(['shut']);
    a.click('[data-st-audio]');
    expect(a.clips).toEqual(['shut','shut']);
    a.end();
    a.tap('sh');
    a.tap('u');
    a.window.AlloPacketUdl={isScreenReaderQuiet:()=>true};
    a.window.dispatchEvent(new a.window.CustomEvent('alloflow:udl-change'));
    expect(a.stops).toEqual(['shut','sh']);
    expect(a.get('[data-st-auto-word]').disabled).toBe(true);
    a.tap('t');
    expect(a.clips).toEqual(['shut','shut','sh']);
    expect(a.get('[data-st-action=next-trial]')).toBeTruthy();
  });

  it('discards queued plank sounds on undo or leaving and does not auto-play in calm mode',async()=>{
    const a=honeyBoard({calm:true});
    expect(a.clips).toEqual([]);
    a.tap('sh'); a.tap('u');
    a.click('[data-st-plank-undo]');
    a.tap('u');
    expect(a.clips).toEqual(['sh','u']);
    a.end();
    a.tap('t');
    a.act('back-home');
    await new Promise(resolve=>a.window.setTimeout(resolve,250));
    expect(a.clips).toEqual(['sh','u']);
    expect(a.stops).toEqual(['sh']);
  });

  it('quiet mode cancels playback, reveals text and disables automatic audio without mutating lesson preferences', () => {
    const a = player(lesson,{defaultUdl:{readAloud:true}});
    const win = a.window, pause = vi.fn();
    a.act('start-trail');
    win.__stActiveVoice = {pause};
    win.AlloPacketUdl = {isScreenReaderQuiet:() => true};
    win.dispatchEvent(new win.CustomEvent('alloflow:udl-change'));
    expect(pause).toHaveBeenCalledOnce();
    expect(a.get('[data-st-udl="readAloud"]').disabled).toBe(true);
    expect(a.app.getUdlPrefs().readAloud).toBe(true);
    expect(a.get('[data-st-hidden-prompt][hidden]')).toBeNull();
    const b = a.get('[data-st-choice]');
    b.dispatchEvent(new win.KeyboardEvent('keydown',{key:'1',bubbles:true}));
    expect(a.get('[data-st-action="next-trial"]')).toBeNull();
    win.AlloPacketUdl.isScreenReaderQuiet = () => false;
    win.dispatchEvent(new win.CustomEvent('alloflow:udl-change'));
    expect(a.get('[data-st-udl="readAloud"]').disabled).toBe(false);
  });

  it('keeps English story punctuation attached via unicode-bidi:plaintext in standalone CSS', () => {
    const html = trail.buildStandaloneStoryTrailHtml(lesson);
    const css = (html.match(/<style>([\s\S]*?)<\/style>/) || [])[1] || '';
    expect(css).toContain('.st-practice-instruction,.st-read-prompt');
    expect(css).toContain('unicode-bidi:plaintext');
    expect(css).toMatch(/\.st-hud-more:not\(\[open\]\)\s*>\s*\.st-hud-more-panel\s*\{\s*display:\s*none\b/);
    expect(css).toMatch(/\.st-mini-pill\s*\{[^}]*min-height:\s*2\.35rem/);
  });

  it('ships Safari/iPad-safe MP3/WAV audio with zero WebM clips in the base Story Trail bank and syllables pack', () => {
    const fs = require('node:fs');
    const path = require('node:path');
    const rawBase = fs.readFileSync(path.join(process.cwd(), 'packets_story_trail_kokoro_bank.js'), 'utf8');
    expect(rawBase).not.toContain('data:audio/webm');
    const rawSounds = fs.readFileSync(path.join(process.cwd(), 'packets_story_trail_sounds.js'), 'utf8');
    expect(rawSounds).not.toContain('data:audio/webm');
  });

  it('hardens Story Trail teacher and student MediaRecorder paths for Safari/iPad MIME selection, WAV fallback, and error cleanup', () => {
    const fs = require('node:fs');
    const path = require('node:path');
    const ctrl = fs.readFileSync(path.join(process.cwd(), 'packets-story-trail.js'), 'utf8');
    expect(ctrl).toContain('pickPortableRecMime');
    expect(ctrl).toContain('toPortableAudioBlob');
    expect(ctrl).toContain('encodeMonoWav16k');
    expect(ctrl).toContain('rec.onerror');
    expect(ctrl).toContain('(chunks[0] && chunks[0].type) || rec.mimeType');

    const rt = fs.readFileSync(path.join(process.cwd(), 'packets_story_trail.js'), 'utf8');
    expect(rt).toContain("var prefs = ['audio/mp4;codecs=mp4a.40.2', 'audio/mp4', 'audio/webm;codecs=opus', 'audio/webm']");
    expect(rt).toContain('rec.onerror = failEchoRec;');
    expect(rt).toContain('(chunks[0] && chunks[0].type) || rec.mimeType');
  });

  it('keeps Story Trail room SVG hotspots, teacher accordions, and file pickers comfortably tappable on 320px phones', () => {
    const fs = require('node:fs');
    const path = require('node:path');
    const css = fs.readFileSync(path.join(process.cwd(), 'packets-story-trail.css'), 'utf8');
    expect(css).toMatch(/\.st-teacher-fold\s*>\s*summary\s*\{[^}]*min-height:\s*2\.75rem/);
    expect(css).toMatch(/\.st-preview-fold\s*>\s*summary\s*\{[^}]*min-height:\s*2\.75rem/);
    expect(css).toMatch(/\.st-import-row\s+input\[type="file"\]\s*\{[^}]*min-height:\s*2\.75rem/);

    const rt = fs.readFileSync(path.join(process.cwd(), 'packets_story_trail.js'), 'utf8');
    expect((rt.match(/data-st-hitpad/g) || []).length).toBeGreaterThanOrEqual(5);
    expect(css).toMatch(/\.st-udl-seg-btn\[data-st-rate\]\s*\{[^}]*direction:\s*ltr/);
  });

  it('closes Story Trail Display & pace menu on Escape with focus return and isolates voice speed buttons LTR', () => {
    const a = player(lesson);
    const win = a.window, doc = win.document;
    const details = a.get('.st-hud-more');
    const summary = a.get('.st-hud-more > summary');
    expect(details).toBeTruthy();
    details.open = true;
    const rateBtn = a.get('.st-udl-seg-btn[data-st-rate="0.75"]');
    expect(rateBtn.getAttribute('dir')).toBe('ltr');
    rateBtn.focus();
    rateBtn.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(details.open).toBe(false);
    expect(doc.activeElement).toBe(summary);
  });
});
