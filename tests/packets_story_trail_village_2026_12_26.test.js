import { describe, it, expect, afterEach } from 'vitest';
import { createRequire } from 'node:module';
import { statSync } from 'node:fs';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const trail = require('../packets_story_trail.js');
const neighbors = ['oren','bram','tessa','linden','cora'];
const subjects = ['phonics','vocab','math'];
const lessons = neighbors.flatMap(id => subjects.map(subject => [id,subject]));
const cleanups = [];
afterEach(() => { while (cleanups.length) cleanups.pop()(); });

function reader(initial) {
  const { window } = new JSDOM('<main></main>', {url:'https://packets.test/packets-story-trail.html', pretendToBeVisual:true});
  const host = window.document.querySelector('main');
  const get = selector => host.querySelector(selector);
  const all = selector => [...host.querySelectorAll(selector)];
  function click(selector) {
    const b = get(selector);
    if (!b || b.disabled) throw Error('Cannot activate ' + selector + ' in ' + host.textContent.slice(-260));
    b.click();
  }
  const act = id => click('[data-st-action="' + id + '"]');
  const use = id => click('[data-st-practice="' + id + '"]');
  const choice = target => {
    const b = all('[data-st-choice]').find(button => button.dataset.stChoice === String(target));
    if (!b) throw Error('Expected option ' + target);
    b.click();
  };
  let ctrl;
  function reopen(config = initial) {
    if (ctrl) ctrl.destroy();
    ctrl = trail.mountStoryTrail(host, { initialConfig:config });
  }
  reopen();
  cleanups.push(() => { ctrl.destroy(); window.close(); });
  const run = () => ctrl.getCurrentRun();
  const next = () => act('next-trial');
  const enter = () => act('enter-stop');
  const stop = (index,from = 0) => run().scenes[index].trials.slice(from).forEach(t => { choice(t.target); next(); });
  return { get, all, click, act, use, choice, next, enter, stop, reopen, run, window, host,
    state:() => ctrl.getCottageState(), result:() => ctrl.getLastResult(),
    scores:() => trail.buildMyProgressResultsBundle(ctrl.getCottageState(),run()).sessions,
    get ctrl() { return ctrl; } };
}

describe('Five neighbors and their three visits', () => {
  it('offers three distinct jobs per neighbor and rejects unsupported subjects', () => {
    const menu = trail.villageMenu();
    expect(menu.map(v => v.id)).toEqual(neighbors);
    expect(new Set(menu.flatMap(v => v.lessons.map(l => l.goal))).size).toBe(15);
    expect(trail.villageLesson('__proto__','math')).toBeNull();
    expect(trail.villageLesson('bram','constructor')).toBeNull();
  });

  it.each(lessons)('%s %s preserves the assigned material, scoring keys and later transfer across both outcomes', (id,subject) => {
    const cfg = trail.villageLesson(id,subject);
    const run = trail.createStoryRun(cfg);
    expect(run.villageStudy).toBe(id);
    expect(run.adventure.routePolicy).toBe('choice');
    expect(run.scenes.map(sc => sc.trials.length)).toEqual([4,4,2]);
    const trials = run.scenes.flatMap(sc => sc.trials);
    expect(new Set(trials.map(t => t.word))).toEqual(new Set(run.words));
    expect(trail.transferFor(run).explanation).toBeTruthy();
    expect(trail.lessonRecordings(cfg).sections.filter(key => neighbors.includes(key))).toEqual([id]);
    const scripted = trail.adventureTeachingNotes(run).flat().join(' ');
    expect(scripted).toMatch(/other viewpoint.*Review garden/);
    for (const t of trials) {
      expect(t.choices).toContain(t.target);
      expect(new Set(t.choices).size).toBe(t.choices.length);
      expect(t.hint).toBeTruthy();
      expect(trail.modelForTrial(t,subject).text.length).toBeGreaterThan(25);
      if (subject === 'phonics') expect(t.word.slice(t.partIndex,t.partIndex + t.part.length)).toBe(t.part);
      if (subject === 'math') {
        expect(t.board.kind).toBe(id);
        expect(t.target).toBe(id === 'bram' ? t.word : trail.parseMathFact(t.word).answerText);
      }
    }
    for (const episode of [1,2,3]) {
      const plan = trail.resolveStoryPlan(id,episode);
      const preview = trail.getVisitorEpisode(id,{neighbors:{[id]:{visits:episode - 1}}});
      expect(preview).toMatchObject({episode,title:plan.title,invite:plan.setup,ending:plan.finale});
      expect(preview.note).toBeTruthy();
      const [a,b] = plan.options.map(option => trials.map(t => trail.villageTask(t,plan,option)));
      expect(a.slice(0,4)).toEqual(b.slice(0,4));
      expect(a.slice(4).map(t => t.prompt + t.masked)).not.toEqual(b.slice(4).map(t => t.prompt + t.masked));
      for (const line of [a,b]) {
        expect(line.map(t => [t.word,t.target,t.choices])).toEqual(trials.map(t => [t.word,t.target,t.choices]));
        expect(line[4].taskTitle).toBeTruthy();
        if (subject === 'vocab') expect(line[9].masked).toContain('___');
      }
      if (subject === 'vocab') expect(a[9].masked).not.toBe(b[9].masked);
    }
    expect(trials.some(t => t.villageTask)).toBe(false);
    const copied = subject === 'vocab' ? cfg.words.split('\n').map(line => {
      const [word,def,blank] = line.split(' | ');
      return {word,def,blank};
    }) : run.words;
    const offline = trail.createStoryRun({...cfg,words:copied});
    expect(offline.scenes).toEqual(run.scenes);
    if (subject === 'vocab') {
      const custom = trail.createStoryRun({...cfg,words:cfg.words.replace(trials[0].vocabDef,'an example from class')});
      expect(custom.villageStudy).toBeFalsy();
      expect(custom.scenes.flatMap(s => s.trials).some(t => t.vocabDef === 'an example from class')).toBe(true);
    }
  });

  it('draws each viewpoint and two different outcomes with a unique local paint namespace', () => {
    const { window } = new JSDOM('<main></main>');
    const doc = window.document;
    try {
      for (const id of neighbors) for (const episode of [1,2,3]) {
        const plan = trail.resolveStoryPlan(id,episode);
        for (const stage of ['reply','perspective','home']) {
          const images = plan.options.map((o,i) => trail.buildVillageScene(doc,{visitorId:id,episode,stage,branchId:o.id,progress:1,calm:i===1}));
          expect(images[0].getAttribute('aria-label')).not.toBe(images[1].getAttribute('aria-label'));
          images.forEach((svg,i) => {
            expect(svg.getAttribute('role')).toBe('img');
            expect(svg.dataset.stVillageBranch).toBe(String(i + 1));
            expect(svg.querySelectorAll('path').length).toBeGreaterThan(6);
            expect(svg.querySelector('script,animate,foreignObject')).toBeNull();
            expect(svg.outerHTML).not.toMatch(/undefined|NaN/);
            for (const ref of svg.outerHTML.matchAll(/url\(#([^)]+)\)/g)) expect(svg.querySelector('[id="' + ref[1] + '"]')).toBeTruthy();
          });
        }
        const neutral = trail.buildVillageScene(doc,{visitorId:id,stage:'reply',episode,branchId:plan.options[0].id,custom:true});
        expect(neutral.dataset.stVillageBranch).toBe('0');
      }
    } finally { window.close(); }
  },30000);
});

describe('Learner choices and retained practice', () => {
  it.each(neighbors)('%s carries its model and answers through the study shelf without changing trail results', id => {
    const a = reader(trail.villageLesson(id,'math'));
    const previous = a.scores();
    const trial = a.run().scenes[0].trials[0];
    const pic = '[data-st-study-model="' + id + '"]';
    a.act('open-word-wall');
    expect(a.get(pic).getAttribute('aria-label')).toBeTruthy();
    a.click('[data-st-ww-flip]');
    expect(a.get('.st-flashcard-back').textContent).toContain(trial.explain);
    a.click('[data-st-ww-mode=quiz]');
    expect(a.get(pic)).toBeTruthy();
    const wrong = a.all('[data-st-ww-quiz-opt]').find(b => b.dataset.stWwQuizOpt !== trial.target);
    wrong.click();
    expect(a.get('.st-ww-quiz-feedback').textContent).toContain(trial.hint);
    a.click('[data-st-ww-quiz-opt="' + trial.target + '"]');
    expect(a.get('.st-ww-quiz-feedback').textContent).toContain(trial.explain);
    if (id==='bram') {
      a.click('[data-st-ww-mode=build]');
      expect(a.get(pic)).toBeTruthy();
      expect(a.all('[data-st-ww-tile]')).toHaveLength(3);
      for (const v of ['2',':','00']) a.click('[data-st-ww-tile-text="' + v + '"]');
      expect(a.get('[data-st-ww-build-next]')).toBeTruthy();
      a.click('[data-st-ww-mode=match]');
      const cards = a.all('[data-st-ww-match-card]');
      expect(cards).toHaveLength(8);
      for (let i=0;i<4;i++) {
        a.click('[data-st-ww-match-card="a-' + i + '"]');
        expect(a.get('[data-st-ww-match-card="a-' + i + '"]').textContent).toMatch(/:[03]0/);
        a.click('[data-st-ww-match-card="b-' + i + '"]');
      }
      expect(a.get('[data-st-ww-match-new]')).toBeTruthy();
    }
    a.use('close');
    expect(a.scores()).toEqual(previous);
  });

  it.each(neighbors)('%s keeps story-specific meanings in the vocabulary deck', id => {
    const a = reader(trail.villageLesson(id,'vocab'));
    a.act('open-word-wall');
    a.click('[data-st-ww-flip]');
    const t = a.run().scenes[0].trials[0];
    expect(a.get('.st-flashcard-back').textContent).toContain(t.vocabDef);
    a.click('[data-st-ww-mode=quiz]');
    expect(a.get('.st-ww-quiz-clue').textContent).toContain(t.vocabDef);
    a.use('close');
  });

  it.each([
    ['oren','math',7],['bram','math',4],['tessa','math',4],['linden','math',6],['cora','math',2]
  ])('%s keeps an unfinished model through reload, then accepts the model or answer buttons', (id,subject,count) => {
    const a = reader(trail.villageLesson(id,subject));
    a.act('start-trail');
    const board = '[data-st-board-kind="' + id + '"]', step = () => a.click('[data-st-build-step="1"]');
    expect(a.get(board)).toBeTruthy();
    step(); const before = a.get('.st-board-status').textContent;
    a.act('back-home'); a.reopen(); a.act('resume-trail');
    expect(a.get('.st-board-status').textContent).toBe(before);
    for (let i=1;i<count;i++) step();
    a.act('check-board');
    expect(a.get('[data-st-board-mode=solution]')).toBeTruthy();
    a.next(); a.stop(0,1);
    const plan = a.run().plan;
    a.click('[data-st-branch-opt="' + plan.options[1].id + '"]');
    const guess = a.all('[data-st-predict]')[0].textContent;
    a.all('[data-st-predict]')[0].click();
    a.act('back-home'); a.reopen(); a.act('resume-trail');
    expect(a.get('[data-st-predict][aria-pressed=true]').textContent).toBe(guess);
    expect(a.get('[data-st-village-stage=choice]').dataset.stVillageBranch).toBe('2');
    a.enter();
    expect(a.get('[data-st-village-task]').dataset.stVillageTask).toBe(plan.options[1].id);
    a.stop(1);
    a.all('[data-st-evidence]')[0].click();
    expect(a.get('.st-response-check [role=status]').textContent).toMatch(/Look again/);
    a.all('[data-st-evidence]')[1].click();
    expect(a.get('.st-response-check [role=status]').textContent).toMatch(/changed your mind/);
    a.enter(); a.stop(2);
    const evidence = a.scores();
    expect(a.result().trailMeta).toMatchObject({firstTryCount:10,totalCount:10,independentCount:10,
      reviewCount:0,branchId:plan.options[1].id,prediction:guess,skill:a.run().skill});
    expect(a.get('.st-quest-ending').textContent).toContain(plan.options[1].effect);
    expect(a.get('.st-quest-ending').textContent).toContain(plan.finale);
    expect(a.state().neighbors[id].stories[0].branchId).toBe(plan.options[1].id);
    a.act('my-rescue'); a.use('retell-role');
    expect(a.get('.st-retell-activity [data-st-village-stage=perspective]').dataset.stVillageBranch).toBe('2');
    for (let stage=0;stage<3;stage++) {
      const options = a.all('[data-st-role-step="' + stage + '"]');
      expect(options).toHaveLength(2);
      options[0].click();
      if (options[1].isConnected) {
        expect(a.get('.st-retell-activity [role=status]').textContent).toBeTruthy();
        options[1].click();
      }
    }
    a.use('role-other');
    expect(a.get('.st-retell-activity [data-st-village-stage=perspective]').dataset.stVillageBranch).toBe('1');
    a.use('close');
    expect(a.state().neighbors[id].lastBranch).toBe(plan.options[1].id);
    expect(a.scores()).toEqual(evidence);
    a.act('keep-in-album');
    a.act('workbench'); a.use('bench-word');
    expect(a.get('dialog ' + board)).toBeTruthy();
    a.use('close');
    expect(a.scores()).toEqual(evidence);
  },60000);

  it('separates a corrected word, a supported word, and later review from scored responses', () => {
    const a = reader(trail.villageLesson('tessa','phonics'));
    a.act('start-trail');
    a.choice('sand');
    expect(a.get('.st-feedback').textContent).toMatch(/tiny start/);
    a.choice('seed'); a.next();
    a.act('show-model'); a.stop(0,1);
    a.click('[data-st-branch-opt="sketch-tags"]');
    a.click('[data-st-fork-choice="meadow"]');
    a.enter();
    expect(a.run().route[1]).toBe('meadow');
    a.stop(1); a.enter(); a.stop(2);
    a.reopen(); a.act('resume-trail'); a.choice('seed'); a.next();
    const result = a.result();
    expect(result.trailMeta).toMatchObject({totalCount:10,independentCount:8,firstTryCount:9,reviewCount:1,skill:'long-e-teams'});
    expect(result.items[0].responses).toEqual(['sand','seed']);
    expect(result.items.at(-1)).toMatchObject({scored:false,practice:true,originalItemId:result.items[0].itemId});
    a.act('keep-in-album');
    expect(a.state().reviewGarden[0]).toMatchObject({village:'tessa',kind:'village'});
    const scores = a.scores();
    a.act('open-progress'); a.click('[data-st-progress-tab=teacher]'); a.use('schedule-now'); a.use('close');
    a.act('review-garden'); a.use('review-open');
    const choices = a.all('[data-st-practice=review-choice]');
    expect(choices.map(b => b.textContent).sort()).toEqual(['seat','sleep']);
    choices.find(b => b.textContent === 'sleep').click();
    expect(a.state().reviewGarden[0]).toMatchObject({stage:1,checks:1,last:{answer:'sleep'}});
    a.use('close'); a.reopen();
    expect(a.scores()).toEqual(scores);
    expect(a.run().plan.episode).toBe(2);
    expect(a.get('.st-neighbor-memory').textContent).toContain('moon tag');
  },60000);

  it('reopens missed and supported times as a clock lesson without turning them into facts', () => {
    const a = reader(trail.villageLesson('bram','math'));
    a.act('start-trail');
    const first = a.run().scenes[0].trials[0];
    a.choice(first.choices.find(item => item !== first.target));
    a.choice(first.target); a.next();
    a.act('show-model'); a.stop(0,1);
    a.all('[data-st-branch-opt]')[0].click();
    a.enter(); a.stop(1); a.enter(); a.stop(2);
    a.choice(first.target); a.next();
    expect(a.result().trailMeta).toMatchObject({totalCount:10,independentCount:8,firstTryCount:9,reviewCount:1});
    a.act('keep-in-album'); a.reopen();
    a.act('open-tricky-words');
    expect(a.get('[data-st-action=review-tricky-math]')).toBeNull();
    a.act('review-tricky-times');
    expect(a.run().words).toEqual(['2:00','6:00']);
    const replay = a.run().scenes.flatMap(s => s.trials);
    expect(replay.every(t => t.board.kind === 'bram')).toBe(true);
    expect(new Set(replay.map(t => t.target))).toEqual(new Set(a.run().words));
    expect(a.run().plan.episode).toBe(2);
  },60000);

  it('keeps three different visits through the album, a backup and a change of subject', () => {
    const cfg = trail.villageLesson('cora','vocab'), a = reader(cfg);
    for (let i=1;i<=3;i++) {
      const plan = a.run().plan, chosen = plan.options[i % 2];
      expect(plan.episode).toBe(i);
      a.act('start-trail'); a.stop(0); a.click('[data-st-branch-opt="' + chosen.id + '"]');
      a.enter(); a.stop(1); a.enter();
      const [first,last] = a.run().scenes[2].trials;
      a.choice(first.target); a.next();
      expect(a.get('.st-masked-word').textContent).toBe(trail.villageTask(last,plan,chosen).masked);
      a.choice(last.target); a.next();
      expect(a.get('.st-quest-ending').textContent).toContain(chosen.effect);
      const atlas = a.get('.st-travel-fold');
      atlas.open = true;
      atlas.dispatchEvent(new a.window.Event('toggle'));
      expect(atlas.textContent).toContain(plan.title);
      expect(atlas.textContent).toContain(chosen.effect);
      expect(atlas.textContent).toContain(plan.finale);
      const ws = new a.window.DOMParser().parseFromString(a.ctrl.getWorksheetHtml(),'text/html');
      expect(ws.querySelector('[data-st-ws-episode]').textContent).toBe(plan.setup);
      a.act('keep-in-album'); a.reopen();
    }
    const b = reader(trail.villageLesson('oren','math'));
    expect(b.ctrl.importBackupJson(a.ctrl.exportBackupJson()).ok).toBe(true);
    expect(b.state().neighbors.cora.stories.map(v => v.episode)).toEqual([3,2,1]);
    expect(b.scores()).toHaveLength(3);
    expect(b.state().reviewGarden.filter(c => c.village === 'cora')).toHaveLength(1);
    expect(b.run().villageStudy).toBe('oren');
  },90000);

  it('keeps custom wording and does not imply a stock outcome for an edited decision', () => {
    const cfg = trail.villageLesson('linden','vocab');
    const a = reader({...cfg,adventure:{question:'What should we paint?',setup:'Linden is painting the barn.',
      options:[{label:'Paint a moon',effect:'The barn has a silver moon.'},{}],
      finale:'The paint dries.',retell:'Where is the moon?'}});
    a.act('start-trail'); a.stop(0); a.click('[data-st-branch-opt="clover-crowns"]');
    expect(a.get('[data-st-predict]')).toBeNull();
    a.enter(); a.stop(1);
    expect(a.get('[data-st-evidence]')).toBeNull();
    a.enter(); a.stop(2);
    expect(a.get('[data-st-village-stage=home]').dataset.stVillageBranch).toBe('0');
    expect(a.get('.st-quest-ending').textContent).toBe('The barn has a silver moon. The paint dries.');
    a.act('my-rescue');
    expect(a.get('[data-st-practice=retell-role]')).toBeNull();
    expect(a.get('.st-retell-options').textContent).toContain('Where is the moon?');
  },50000);
});

describe('Practice materials and narration contracts', () => {
  it('parses whole and half hours, including rollover and custom short lists', () => {
    expect(trail.clockList('02:30, 2:30, 12:00,\n11:00')).toEqual(['2:30','12:00','11:00']);
    for (const bad of ['0:00','2:35','13:00','4:30,6+2','1/3;12:30']) expect(trail.clockList(bad)).toEqual([]);
    const r = trail.createStoryRun({...trail.villageLesson('bram','math'),words:'12:00'});
    expect(r.words).toEqual(['12:00']);
    expect(r.scenes[2].trials[0].prompt).toMatch(/half past eleven/);
    const plan = trail.resolveStoryPlan('bram',2);
    const assigned = trail.villageTask(r.scenes[1].trials[0], plan, plan.options[0]);
    expect(assigned.prompt).toMatch(/Set the clock for twelve/);
    expect(r.scenes.flatMap(s => s.trials).every(t => t.target === '12:00' && new Set(t.choices).size === 3)).toBe(true);
    const packet = trail.buildPrintableStationPackHtml(r);
    expect(packet).toContain('Clock Time Hunt');
    expect(packet).not.toMatch(/Number Equation Hunt|NaN|undefined|Sound-by-sound/);
  });

  it('prints the same models on study materials', () => {
    const {window} = new JSDOM('');
    try {
      for (const id of neighbors) {
        const r = trail.createStoryRun(trail.villageLesson(id,'math'));
        const packet = trail.buildPrintableStationPackHtml(r,window.document);
        const sheet = trail.buildTrailWorksheetHtml(r,{},window.document);
        for (const text of [packet,sheet]) {
          expect(text).toContain('st-build-picture');
          expect(text).not.toMatch(/undefined|NaN|Sound-by-sound/);
        }
      }
    } finally {window.close();}
  },25000);

  it('bundles each local line once with its timing and only requests the active neighbor and subject', () => {
    const scripts = trail.narrationScripts();
    for (const id of neighbors) {
      const sections = [id, ...subjects.map(subject => id + '_' + subject)];
      const files = sections.map(key => {
        const path = require.resolve('../packets_story_trail_' + key + '.js');
        expect(statSync(path).size).toBeLessThan(8 * 1024 * 1024);
        return require(path);
      });
      const index = trail.villageVoiceMap(id);
      expect(Object.keys(index).sort()).toEqual([...scripts[id]].sort());
      expect(sections.reduce((n, key, i) => n + Object.keys(files[i][key]).length,0)).toBe(scripts[id].length);
      for (const line of scripts[id]) {
        const key = index[line];
        const file = files[sections.indexOf(key)];
        const marks = file[key + 'At'][line];
        if (!file[key][line].startsWith('data:audio/mpeg;base64,') ||
            !marks.length || marks.some((at,i) => !Number.isFinite(at) || at < 0 || i && at < marks[i - 1])) {
          throw Error('Invalid audio for ' + key + ' ' + line);
        }
      }
      for (const subject of subjects) {
        const request = trail.lessonRecordings(trail.villageLesson(id,subject));
        expect(request.sections.filter(key => neighbors.includes(key.split('_')[0]))).toEqual([id, id + '_' + subject]);
      }
    }
  },30000);

  it('follows printed words by audio time without changing the markup and clears them on interruption', () => {
    const lesson = trail.villageLesson('oren','vocab'), a = reader(lesson), w = a.window;
    // Stand in for the browser's highlight registry and media clock.
    const registry = new Map();
    w.CSS = {highlights:registry};
    w.Highlight = class extends Set { constructor(range) { super([range]); } };
    const recording = require('../packets_story_trail_oren.js');
    w.AlloPacketStoryTrailVoices = { words:{}, ...recording };
    const players = [];
    w.Audio = function () {
      const el = new w.EventTarget();
      el.play = () => { el.paused = true; };
      el.pause = () => {};
      players.push(el);
      return el;
    };
    const key = 'st-spoken-story';
    const lit = () => [...(registry.get(key) || [])].map(range => range.toString());
    const note = a.get('.st-visitor-note'), node = note.lastChild, copy = note.textContent;
    const start = a.get('.st-visitor-copy .st-story-voice');
    start.focus();
    start.click();
    const emit = time => { players[0].currentTime = time; players[0].dispatchEvent(new w.Event('timeupdate')); };
    emit(0);
    expect(lit()).toEqual(['Oren']);
    const marks = recording.orenAt['Oren counts the names on a picnic cloth.'];
    emit((marks[1] + 1) / 1000);
    expect(lit()).toEqual(['counts']);
    expect(note.lastChild).toBe(node);
    expect(note.textContent).toBe(copy);
    expect(w.document.activeElement).toBe(start);
    start.click(); emit(0);
    expect(lit()).toEqual([]);
    delete w.Highlight;
    start.click();
    expect(players).toHaveLength(2);
    a.act('start-trail');
    expect(lit()).toEqual([]);
  });

  it('keeps complete local takes for all five scripts and both possible endings', () => {
    const scripts = trail.narrationScripts();
    for (const id of neighbors) {
      const lines = new Set(scripts[id]);
      const spoken = text => (text.replace(/[“”"]/g,'').replace(/’/g,"'").replace(/___/g,'blank').match(/[^.!?]+[.!?]?/g) || []).map(s => s.trim());
      const recorded = text => spoken(text).forEach(line => expect(lines.has(line),id + ' missing ' + line).toBe(true));
      expect(lines.size).toBe(scripts[id].length);
      for (const episode of [1,2,3]) {
        const plan = trail.resolveStoryPlan(id,episode);
        [plan.setup,plan.question,plan.finale,plan.retell].forEach(recorded);
        for (const o of plan.options) {
          recorded(o.label + '. ' + o.detail); recorded(o.effect);
          for (const subject of subjects) {
            const run = trail.createStoryRun(trail.villageLesson(id,subject));
            for (const scene of run.scenes) for (const trial of scene.trials) {
              const t = trail.villageTask(trial,plan,o);
              recorded(t.prompt);
              if (subject === 'vocab' && t.masked) recorded(t.masked);
            }
          }
        }
      }
    }
  },20000);
});
