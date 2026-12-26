import { describe, it, expect, afterEach } from 'vitest';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const trail = require('../packets_story_trail.js');
const reader = require('../packets_results_reader.js');
const start = {
  subject: 'phonics', story: 'mina', title: 'Fog on the bay', seed: 'ferry-rescue-1',
  words: 'ship,chip,chin,shin,shop,chop,chat,shut', stop1: 'brook', stop2: 'crates', stop3: 'lantern',
  adventure: { routePolicy: 'choice' }
};
const flags = { ...start, subject: 'math', words: '1/2, 1/3, 1/4, 2/3, 3/4, 2/4, 3/6, 4/6, 6/8' };
const words = { ...start, subject: 'vocab', words: trail.harborVocabulary() };
const cleanups = [];
afterEach(() => { while (cleanups.length) cleanups.pop()(); });

function mount(initial = start, extras = {}) {
  const { window } = new JSDOM('<main></main>', { url: 'https://packets.test/packets-story-trail.html', pretendToBeVisual: true });
  const host = window.document.querySelector('main');
  const get = selector => host.querySelector(selector);
  const all = selector => [...host.querySelectorAll(selector)];
  function click(selector) {
    const btn = get(selector);
    if (!btn || btn.disabled) throw Error('Cannot activate ' + selector + ' in ' + host.textContent.slice(-220));
    btn.click();
  }
  const act = id => click('[data-st-action="' + id + '"]');
  const use = id => click('[data-st-practice="' + id + '"]');
  let ctrl;
  function reopen(config = initial) {
    if (ctrl) ctrl.destroy();
    ctrl = trail.mountStoryTrail(host, { initialConfig: config, ...extras });
  }
  reopen();
  cleanups.push(() => { ctrl.destroy(); window.close(); });
  const choice = value => {
    const btn = all('[data-st-choice]').find(b => b.dataset.stChoice === value);
    if (!btn) throw Error('Missing choice ' + value + ' in ' + host.textContent.slice(-200));
    btn.click();
  };
  function finishItem(t) { choice(t.target); act('next-trial'); }
  function stop(i, from = 0) { ctrl.getCurrentRun().scenes[i].trials.slice(from).forEach(finishItem); }
  function enter(id) { if (id) click('[data-st-branch-opt="' + id + '"]'); act('enter-stop'); }
  function play(id = 'brass-whistle') {
    act('start-trail'); stop(0); enter(id); stop(1); enter(); stop(2);
  }
  function schedule(when) {
    act('open-progress'); click('[data-st-progress-tab=teacher]');
    use('schedule-' + when); use('close');
  }
  return { get, all, click, act, use, window, host, reopen, choice, stop, finishItem, enter, play, schedule,
    get ctrl() { return ctrl; }, run: () => ctrl.getCurrentRun(), state: () => ctrl.getCottageState(),
    result: () => ctrl.getLastResult(), bundle: () => trail.buildMyProgressResultsBundle(ctrl.getCottageState(), ctrl.getCurrentRun()) };
}

describe('One trail, one account of the work', () => {
  it('does not invent scored sessions for an empty cottage, a book or legacy totals', () => {
    const empty = trail.buildMyProgressResultsBundle({}, trail.createStoryRun(start));
    expect(empty.sessions).toEqual([]);
    const cottage = { log: [{ subject: 'math', firstTryPct: 95 }], progressEntries: [] };
    trail.appendProgressEntry(cottage, { kind: 'book', id: 'mina' });
    trail.appendProgressEntry(cottage, { kind: 'trail', id: 'old', subject: 'math', firstTryPct: 90 });
    const result = trail.buildMyProgressResultsBundle(cottage);
    expect(result.sessions).toEqual([]);
    expect(result.storyTrailCompletions.map(c => c.kind)).toEqual(['book', 'trail']);
    expect(reader.readBundle(result).sessions).toEqual([]);
  });

  it('preserves actual responses and the same recorded session through a fork, every stop, help, review and an unplaced reward', async () => {
    const app = mount({ ...start, learner: 'Blue-Bird' });
    const { act, get, all, click, choice, reopen, run, stop, state } = app;
    act('start-trail');
    const first = run().scenes[0].trials[0];
    expect(new Set(first.choices)).toEqual(new Set(['ship', 'chip']));
    choice('chip');
    expect(get('.st-feedback').textContent).toMatch(/small piece/);
    act('back-home');
    expect(app.window.document.activeElement.dataset.stAction).toBe('resume-trail');
    app.ctrl.updateConfig({ learner: 'Pebble' });
    expect(get('[data-st-action=resume-trail]')).toBeNull();
    expect(state().log).toEqual([]);
    reopen(); act('resume-trail'); choice('ship');
    reopen(); act('resume-trail'); act('next-trial');
    act('show-hint'); stop(0, 1);
    expect(get('[data-st-branch-opt][aria-pressed=true]')).toBeNull();
    expect(app.window.document.activeElement.classList.contains('st-traveler-prompt')).toBe(true);
    click('[data-st-branch-opt="brass-whistle"]'); click('[data-st-predict="two-toots"]');
    click('[data-st-fork-choice="garden"]');
    act('back-home'); reopen(); act('resume-trail');
    expect(get('[data-st-predict][aria-pressed=true]').dataset.stPredict).toBe('two-toots');
    expect(run().route[1]).toBe('garden');
    act('enter-stop');
    app.finishItem(run().scenes[1].trials[0]);
    reopen(); act('resume-trail'); stop(1, 1);
    click('[data-st-evidence="two-toots"]');
    click('[data-st-fork-choice="lighthouse"]'); act('enter-stop');
    app.finishItem(run().scenes[2].trials[0]); act('back-home'); act('resume-trail');
    expect(get('.st-masked-word').textContent).toBe('__ip');
    app.finishItem(run().scenes[2].trials[1]);
    reopen(); act('resume-trail'); app.finishItem(first);
    const direct = app.result();
    expect(direct.trailMeta).toMatchObject({
      firstTryCount: 9, totalCount: 10, independentCount: 8, supportedCount: 1, reviewCount: 1,
      branchId: 'brass-whistle', evidence: 'two-toots', prediction: 'two-toots', skill: 'initial-sh-ch'
    });
    expect(direct.trailMeta.teacherNote).toMatch(/chip.*ship.*corrected.*review/);
    expect(direct.items[0].responses).toEqual(['chip','ship']);
    expect(direct.items.at(-1)).toMatchObject({ scored: false, practice: true });
    expect(direct.items.at(-1).originalItemId).toBe(direct.items[0].itemId);
    expect(state().landmarkStats.brook.bestPct).toBe(75);
    expect(state().landmarkStats.garden.bestPct).toBe(100);
    expect(state().landmarkStats.lighthouse.bestPct).toBe(100);
    const session = (await reader.read(JSON.stringify(direct), { name: 'trail.json' })).sessions[0];
    const imported = reader.readBundle(app.bundle()).sessions[0];
    for (const s of [session, imported]) {
      expect(s.items).toHaveLength(11);
      expect(s.items.filter(x => !x.practice)).toHaveLength(10);
      expect(s.items.filter(x => x.firstTry && !x.practice)).toHaveLength(9);
      expect(s.items[0].responses).toEqual(['chip','ship']);
    }
    expect(session.sessionId).toBe(imported.sessionId);
    expect(JSON.stringify(app.bundle())).not.toContain('Blue-Bird');
    expect(app.ctrl.exportBackupJson()).not.toContain('Blue-Bird');
    expect(state().log).toHaveLength(1);
    expect(state().earned.itemId).toBeTruthy();
    reopen();
    expect((await reader.read(JSON.stringify(app.result()))).sessions[0].sessionId).toBe(session.sessionId);
    expect(all('[data-st-action=place-pending]')).toHaveLength(1);
    expect(get('[data-st-action=resume-trail]')).toBeNull();
    act('keep-in-album'); reopen();
    expect(state().day).toBe(2);
    expect(state().log).toHaveLength(1);
    expect(state().neighbors.mina.visits).toBe(1);
    expect(state().unlockedIds).toHaveLength(1);
    expect(state().placed).toEqual({});
    expect(app.bundle().sessions).toHaveLength(1);
    app.ctrl.updateConfig({ learner: 'Pebble' });
    expect(app.bundle().sessions).toHaveLength(0);
    expect(state().day).toBe(1);
    expect(state().reviewGarden).toEqual([]);
    expect(app.result()).toBeFalsy();
  }, 45000);

  it('keeps a guest visit in memory and separates a changed definition, route or learner', () => {
    const g = mount({ ...start, learner: 'Guest' });
    g.act('start-trail'); g.act('back-home'); g.act('resume-trail');
    expect(g.window.localStorage.length).toBe(0);
    g.reopen(); expect(g.get('[data-st-action=resume-trail]')).toBeNull();
    const a = mount(words);
    a.act('start-trail'); a.act('back-home');
    a.reopen({ ...words, words: words.words.replace('a sign or sound that sends a message', 'a device used for signaling') });
    expect(a.get('.st-journey-actions [data-st-action=resume-trail]')).toBeNull();
    a.reopen({ ...words, stop3: 'lighthouse' });
    expect(a.get('.st-journey-actions [data-st-action=resume-trail]')).toBeNull();
    a.reopen(); a.act('resume-trail');
    expect(a.run().harborVocab).toBe(true);
  }, 20000);
});

describe('Mina remembers what the learner did', () => {
  it.each([
    ['brass-whistle', 'two-toots', /two short toots/i, /two reply toots/i],
    ['gold-pennant', 'white-flag', /white flag/i, /white flag waving back/i]
  ])('carries %s through the reply, dock, book, retell and second visit', (branch, reply, echo, memory) => {
    const a = mount();
    const { act, get, click, use, stop, state } = a;
    act('start-trail'); stop(0);
    click('[data-st-branch-opt="' + branch + '"]');
    expect(get('[data-st-predict]')).toBeTruthy();
    act('enter-stop');
    expect(get('[data-st-harbor-cue="' + branch + '"]')).toBeTruthy();
    stop(1);
    click('[data-st-evidence="' + reply + '"]');
    expect(get('.st-response-check').textContent).toMatch(/Yes\./);
    act('enter-stop');
    expect(get('[data-st-harbor-reply="' + reply + '"]')).toBeTruthy();
    stop(2);
    const end = get('.st-quest-ending');
    expect(end.textContent).toMatch(echo);
    expect(end.textContent.match(new RegExp(echo.source, 'gi'))).toHaveLength(1);
    expect(a.result().trailMeta).toMatchObject({ totalCount: 10, independentCount: 10, branchId: branch, evidence: reply });
    expect(state().neighbors.mina.stories[0]).toMatchObject({ episode: 1, branchId: branch });
    act('my-rescue');
    expect(get('.st-own-story .st-story-line').textContent).toMatch(echo);
    expect(get('.st-own-story [data-st-harbor-reply="' + reply + '"]')).toBeTruthy();
    use('story-beat-2'); expect(get('.st-own-story .st-story-line').textContent).toMatch(/ferry glides/i);
    use('retell-picture'); click('[data-st-order-picture="1"]');
    expect(get('.st-retell-activity').textContent).toContain('Start where');
    for (let i = 0; i < 3; i++) click('[data-st-order-picture="' + i + '"]');
    expect(get('.st-retell-activity').textContent).toContain('You told the whole story');
    use('retell-write');
    const note = get('textarea.st-retell-text');
    note.value = 'private partner sentence';
    note.dispatchEvent(new a.window.Event('input'));
    use('retell-partner');
    expect(get('.st-retell-activity').textContent).toMatch(/No microphone/);
    use('retell-write'); expect(get('.st-retell-text').value).toBe(note.value);
    use('close');
    expect(a.ctrl.exportBackupJson()).not.toContain(note.value);
    expect(JSON.stringify(a.bundle())).not.toContain(note.value);
    act('keep-in-album'); a.reopen();
    expect(a.host.textContent).toMatch(memory);
    expect(a.run().plan.episode).toBe(2);
    expect(a.run().plan.setup).toMatch(/buoy/);
    expect(a.bundle().sessions).toHaveLength(1);
  }, 35000);

  it('has a different problem, choice and outcome in each episode and remembers beyond a full journal', () => {
    const a = mount();
    a.play(); a.act('keep-in-album'); a.reopen();
    expect(a.run().plan.question).toMatch(/buoy/);
    a.play('gold-pennant');
    expect(a.get('.st-quest-ending').textContent).toMatch(/buoy/i);
    a.act('keep-in-album'); a.reopen();
    expect(a.run().plan.setup).toMatch(/Lanterns/);
    a.play();
    expect(a.get('.st-quest-ending').textContent).toMatch(/lantern/i);
    a.act('keep-in-album'); a.reopen();
    const c = a.state();
    expect(c.neighbors.mina.stories.map(m => m.episode)).toEqual([3, 2, 1]);
    expect(c.neighbors.mina.visits).toBe(3);
    c.log = Array.from({ length: 20 }, () => ({ visitorId: 'oren' }));
    const back = trail.importCottageBackup(trail.exportCottageBackup(c));
    expect(trail.getVisitorEpisode('mina', c)).toMatchObject({ episode: 3, count: 3 });
    expect(back.cottage.neighbors.mina.stories[1].branchId).toBe('gold-pennant');
  }, 60000);

  it('honors a teacher’s two custom effects, goal, ending and retell without competing signal clues', () => {
    const custom = { ...start, adventure: {
      routePolicy: 'fixed', goal: 'Match the first sound to a label.',
      setup: 'Mina lost her lunch.', question: 'Where could we look?',
      options: [{ label: 'Check the bench', effect: 'The bag is under the bench.' },
        { label: 'Look for crumbs', effect: 'A trail of crumbs leads to the bag.' }],
      finale: 'Mina unwraps two sandwiches.', retell: 'What clue led to lunch?'
    } };
    const a = mount(custom);
    a.act('start-trail'); a.stop(0);
    expect(a.get('[data-st-fork-choice]')).toBeNull();
    a.click('[data-st-branch-opt="brass-whistle"]');
    expect(a.get('[data-st-predict]')).toBeNull();
    a.act('enter-stop'); a.stop(1);
    expect(a.get('[data-st-evidence]')).toBeNull();
    a.enter(); a.stop(2);
    const end = a.get('.st-quest-ending').textContent;
    expect(end).toMatch(/crumbs/);
    expect(end).toMatch(/sandwiches/);
    expect(end).not.toMatch(/white flag|whistle|toots|ferry glides|bench/i);
    a.act('my-rescue');
    expect(a.get('.st-own-story [data-st-harbor-reply]')).toBeNull();
    expect(a.get('.st-retell-options').textContent).toContain(custom.adventure.retell);
    expect(a.get('.st-own-story').textContent).toContain(custom.adventure.options[1].effect);
  }, 30000);
});


function pickText(a, key, value) {
  const b = a.all('[data-st-practice="' + key + '"]').find(b => b.textContent === value && !b.disabled);
  if (!b) throw Error('Missing ' + value + ' in ' + a.host.textContent.slice(-220));
  b.click();
}
const tile = (a, idx) => a.click('[data-st-fraction-tile="' + idx + '"]');

describe('New situations in the cottage', () => {
  it('uses quarters at the dock and eighths in the garden, restoring a partial build and separating practice', () => {
    const a = mount(flags);
    const { act, use, get, all, state } = a;
    act('start-trail'); a.stop(0); a.enter('gold-pennant');
    expect(a.run().scenes[1].trials[0]).toMatchObject({ word: '1/2', target: '2/4' });
    expect(all('[data-st-fraction-tile]')).toHaveLength(4);
    tile(a, 0); act('show-hint'); act('back-home'); a.reopen(); act('resume-trail');
    expect(get('[data-st-fraction-tile="0"]').getAttribute('aria-pressed')).toBe('true');
    expect(get('[data-st-action="show-hint"]').disabled).toBe(true);
    tile(a, 1); act('submit-fraction'); act('next-trial');
    a.stop(1, 1); a.enter(); a.stop(2);
    expect(a.result().trailMeta).toMatchObject({ firstTryCount: 10, independentCount: 9, totalCount: 10 });
    expect(a.result().items[4].responses).toEqual(['2/4']);
    expect(state().reviewGarden[0]).toMatchObject({ kind: 'fractions', word: '1/2' });
    act('keep-in-album');
    const scored = a.bundle().sessions;
    a.schedule('now'); act('review-garden'); use('review-open');
    expect(all('[data-st-fraction-tile]')).toHaveLength(8);
    tile(a, 0); tile(a, 1); act('submit-fraction');
    expect(get('.st-practice-status').textContent).toMatch(/too small/i);
    tile(a, 2); tile(a, 3); act('submit-fraction');
    expect(state().reviewGarden[0]).toMatchObject({
      stage: 0, checks: 1, last: { attempts: 2, first: '2/8', answer: '4/8' }
    });
    expect(a.host.textContent).toMatch(/same length of the same whole/);
    use('close'); a.reopen();
    expect(a.bundle().sessions).toEqual(scored);
    expect(state().reviewGarden[0].checks).toBe(1);
    act('workbench'); pickText(a, 'bench-word', '1/2');
    expect(all('[data-st-fraction-tile]')).toHaveLength(4);
  }, 40000);

  it('moves beyond the practiced pair, spaces independent checks and keeps workbench play ungraded', () => {
    const a = mount();
    const { act, use, state, get } = a;
    a.play(); act('keep-in-album');
    const scored = a.bundle().sessions;
    act('review-garden'); expect(get('[data-st-practice="review-open"]')).toBeNull(); use('close');
    a.schedule('week'); a.reopen();
    expect(state().reviewGarden[0].stage).toBe(0);
    for (const [idx, answer] of ['shell', 'chair', 'shield'].entries()) {
      a.schedule('now'); act('review-garden'); use('review-open');
      if (idx === 0) expect(get('.st-review-choices').textContent).toMatch(/chest/);
      pickText(a, 'review-choice', answer);
      expect(state().reviewGarden[0]).toMatchObject({ stage: idx + 1, checks: idx + 1, last: { attempts: 1, answer, hint: false } });
      use('close'); a.reopen();
    }
    expect(get('[data-st-action="review-garden"]').textContent).not.toMatch(/[1-9] ready/);
    act('discovery-stars');
    expect(get('.st-discoveries').textContent).toMatch(/sh|sound/i);
    use('star-workbench'); use('bench-again'); use('bench-phrase');
    for (const token of 'The ship is at the dock.'.split(' ')) pickText(a, 'bench-part', token);
    expect(get('.st-bench-built').textContent).toBe('The ship is at the dock.');
    expect(a.bundle().sessions).toEqual(scored);
  }, 40000);

  it('checks a new meaning of signal with a conductor, and remembers hints across a closed dialog', () => {
    const a = mount(words);
    expect(a.run().scenes[0].trials[0].word).toBe('signal');
    expect(a.run().scenes[2].trials.at(-1).word).toBe('signal');
    a.play('gold-pennant'); a.act('keep-in-album');
    a.schedule('next'); a.reopen();
    expect(a.state().reviewGarden[0].afterTrail).toBe(true);
    a.play(); a.act('keep-in-album');
    a.act('review-garden'); a.use('review-open'); a.use('review-hint'); a.use('close');
    a.reopen(); a.act('review-garden'); a.use('review-open');
    pickText(a, 'review-choice', 'The conductor lifts her hand. The singers start together.');
    expect(a.host.textContent).toContain('The raised hand tells the singers to start.');
    expect(a.state().reviewGarden[0]).toMatchObject({ word: 'signal', stage: 0, checks: 1, last: { hint: true } });
    expect(a.bundle().sessions).toHaveLength(2);
  }, 45000);
});

describe('The same lesson on paper and on screen', () => {
  it('prints fractions, definitions and short lists without unrelated filler', () => {
    const render = c => trail.buildPrintableStationPackHtml(trail.createStoryRun(c)).replace(/<[^>]+>/g, ' ');
    const packet = render(flags);
    expect(packet).toContain('1/2 = 2/4');
    expect(packet).toContain('Equal Fraction Hunt');
    expect(packet).toContain('A flag has 4 equal parts.');
    expect(packet).not.toMatch(/Sound-by-sound|6 \+ 4|12 - 5|8 \+ 6|undefined|NaN/);
    const single = render({ ...flags, words: '1/2' });
    expect(single).toContain('1/2 = 2/4');
    expect(single).not.toMatch(/6 \+ 4|7 \+ 3|12 - 5|2\/3/);
    expect(render(words)).toContain('a sign or sound that sends a message');
    expect(render({ ...words, words: words.words.replace('a sign or sound that sends a message', 'a warning light at a crossing') })).toContain('a warning light at a crossing');
  });
});

describe('Longer campaigns and earned objects', () => {
  it('gives each neighbor a new decision and a specific outcome in all three episodes', () => {
    for (const { id } of trail.VILLAGE_VISITORS) {
      const arc = [1, 2, 3].map(ep => trail.resolveStoryPlan(id, ep));
      expect(new Set(arc.map(plan => plan.question)).size).toBe(3);
      expect(new Set(arc.flatMap(plan => plan.options.map(o => o.effect))).size).toBe(6);
      for (const plan of arc) {
        expect(plan.setup.length).toBeGreaterThan(20);
        expect(plan.retell).toContain('?');
        expect(plan.finale.length).toBeGreaterThan(20);
        expect(plan.jobs).toHaveLength(3);
        expect(plan.options.map(o => o.id)).toEqual(trail.STORY_BRANCH_CHOICES[id].options.map(o => o.id));
      }
    }
  });

  it('keeps a saved object tied to its story and material after backup and subject changes', () => {
    const a = mount();
    a.act('start-trail'); a.choice('chip'); a.stop(0);
    a.enter('brass-whistle'); a.stop(1); a.enter(); a.stop(2);
    a.finishItem(a.run().scenes[0].trials[0]);
    const id = a.state().earned.itemId;
    a.reopen(); a.act('keep-in-album'); a.act('toggle-journal');
    expect(a.get('.st-journal-strategy').textContent).toMatch(/chip.*ship.*revisited/);
    const backup = a.ctrl.exportBackupJson();
    const b = mount(flags);
    expect(b.ctrl.importBackupJson(backup).ok).toBe(true);
    expect(b.state().memories[id].page.branchId).toBe('brass-whistle');
    b.act('toggle-album'); b.click('[data-st-album-jump="' + id + '"]');
    b.use('keepsake-story'); expect(b.get('.st-own-story').textContent).toMatch(/two short toots/i);
    b.use('close'); b.use('keepsake-build');
    expect(b.get('dialog').textContent).toMatch(/Build a word.*ship/);
    b.use('close'); b.click('[data-st-restore-item="' + id + '"]');
    b.reopen(); b.act('toggle-album'); b.click('[data-st-album-jump="' + id + '"]');
    expect(b.get('[data-st-plaque] [data-st-practice="keepsake-story"]')).toBeTruthy();
    expect(b.run().skill).toBe('equivalent-fractions');
    expect(b.bundle().sessions).toHaveLength(1);
  }, 35000);

  it('keeps familiar prompts out of the first delayed reading check, with a complete teacher plan for all three starters', () => {
    for (const cfg of [start, words, flags]) {
      const r = trail.createStoryRun(cfg), plan = trail.adventureTeachingNotes(r);
      expect(plan.flat().join(' ')).toMatch(/Retell this visit.*Review garden/);
      expect(plan.flat().join(' ')).not.toMatch(/undefined/);
      const transfer = trail.transferFor(r);
      expect(transfer.guided).toBeTruthy();
      expect(transfer.prompt).toBeTruthy();
      expect(transfer.explanation).toBeTruthy();
      if (cfg === start) {
        for (const scene of r.scenes) for (const t of scene.trials) {
          expect(t.hint + JSON.stringify(trail.modelForTrial(t, r.subject))).not.toMatch(/\bshell\b|\bchest\b/i);
        }
      }
    }
  });
});

describe('Navigation, evidence and accessibility', () => {
  it.each([
    ['gold-pennant', 'white-flag', 'A gold pennant above the rail.', 'Wave the white flag.'],
    ['brass-whistle', 'two-toots', 'One long whistle.', 'Give two short toots.']
  ])('takes the crew’s viewpoint for %s without changing the real visit', (signal, reply, request, response) => {
    const a = mount(), flag = signal === 'gold-pennant';
    a.act('start-trail'); a.stop(0);
    a.click('[data-st-branch-opt="' + signal + '"]');
    a.click('[data-st-predict="' + (flag ? 'two-toots' : 'white-flag') + '"]');
    a.enter(); a.stop(1);
    expect(a.get('.st-first-idea').textContent).toContain(flag ? 'two toots' : 'white flag');
    a.click('[data-st-evidence="' + reply + '"]');
    expect(a.get('.st-response-check').textContent).toContain('new clue');
    a.enter(); a.stop(2);
    const evidence = a.bundle().sessions;
    a.act('my-rescue'); a.use('retell-helm');
    expect(a.get('[data-st-wheelhouse]').dataset.stWheelhouse).toBe(signal);
    expect(a.get('[data-st-wheelhouse]').getAttribute('aria-label')).toContain(flag ? 'gold pennant' : 'long note');
    const b = a.all('[data-st-practice="helm-choice"]').find(btn => btn.textContent !== request);
    b.click();
    expect(a.get('.st-retell-activity [role="status"]').textContent).toMatch(/Mina/);
    pickText(a, 'helm-choice', request); pickText(a, 'helm-choice', response);
    expect(a.get('.st-retell-activity [data-st-harbor-reply]').dataset.stHarborReply).toBe(reply);
    pickText(a, 'helm-choice', 'Look for the lamp at the berth.');
    expect(a.get('.st-retell-activity').textContent).toContain('lamp marks the place to land');
    a.use('helm-other');
    expect(a.get('[data-st-wheelhouse]').dataset.stWheelhouse).not.toBe(signal);
    expect(a.state().neighbors.mina.lastBranch).toBe(signal);
    expect(a.bundle().sessions).toEqual(evidence);
  }, 30000);

  it('retains the original voice scripts for the branch activities and all three episodes', () => {
    const lines = trail.narrationScripts().harbor;
    expect(lines).toContain('What message came from the pier?');
    expect(lines).toContain('Which label belongs on the big boat in Mina’s chart?'.replace('’', "'"));
    expect(lines).toContain('The crew knew where to turn because they noticed our blank.');
    expect(lines).toContain('Match one half using 4 equal parts.');
    expect(lines).toContain('The tug eases the buoy back to its mark.');
    expect(lines).toContain('The lead boat answers the whistle with two toots.');
    expect(new Set(lines).size).toBe(lines.length);
  });
});

describe('Continuity across assignments', () => {
  it('resumes a later voyage in the original student file without adopting another assignment', () => {
    const a = mount(start, { offlineStudent: true });
    a.play(); a.act('keep-in-album');
    const next = a.run().seedRaw;
    expect(next).not.toBe(start.seed);
    a.act('start-trail'); a.finishItem(a.run().scenes[0].trials[0]); a.act('back-home');
    a.reopen({ ...start, seed: 'different-week' });
    expect(a.get('[data-st-action=resume-trail]')).toBeNull();
    a.reopen(); a.act('resume-trail');
    expect(a.run().seedRaw).toBe(next);
    expect(a.run().scenes[0].job).toMatch(/bell/);
    a.stop(0, 1); a.enter('gold-pennant'); a.stop(1); a.enter(); a.stop(2);
    a.reopen(); expect(a.get('.st-quest-ending').textContent).toMatch(/tug/i);
    const item = a.state().earned.itemId;
    a.reopen({ ...start, seed: 'different-week' });
    expect(a.result()).toBeFalsy();
    expect(a.get('.st-quest-ending')).toBeNull();
    a.act('previous-ending');
    expect(a.get('.st-quest-ending').textContent).toMatch(/buoy/);
    expect(a.result()).toBeFalsy();
    a.act('keep-in-album');
    expect(a.run().seedRaw).toBe('different-week');
    expect(a.state().memories[item].page.episode).toBe(2);
    expect(a.bundle().sessions).toHaveLength(2);
  }, 40000);

  it('allows auto routes to advance after completion but separates changed story plans', () => {
    const auto = { ...start, story: '', stop1: '', stop2: '', stop3: '' };
    const a = mount(auto);
    a.act('start-trail'); a.stop(0); a.enter(); a.stop(1); a.enter(); a.stop(2);
    const id = a.result().sessionId;
    a.reopen({ ...auto, adventure: { goal: 'Use a character clue.' } });
    expect(a.result()).toBeFalsy();
    a.reopen();
    expect(a.result().sessionId).toBe(id);
    expect(a.get('[data-st-action=keep-in-album]')).toBeTruthy();
  }, 30000);

  it('never tells a learner they used the built-in signal when a teacher supplies only a new action', () => {
    const plan = trail.resolveStoryPlan('mina', 1, { options: [{ label: 'Look by the bench' }] });
    expect(plan.options[0].effect).toMatch(/bench/);
    expect(plan.options[0].effect).not.toMatch(/pennant|flag/);
    expect(plan.options[1].effect).toMatch(/whistle/);
  });
});

it('round-trips a full multilingual cottage and rejects backups above its UTF-8 byte limit', () => {
  const names = Array.from({ length: 24 }, (_, n) => 'harborword' + String.fromCharCode(97 + n));
  const vocabNotes = Object.fromEntries(names.map(w => [w, { def: '水'.repeat(160), blank: '字'.repeat(150) + ' ___.' }]));
  const sample = { words: names, subject: 'vocab', title: 'Harbor', seed: 'tide', day: 4, vocabNotes };
  const cottage = { placed: {}, unlockedIds: [], memories: {} };
  for (const { id, zone } of trail.CRAFT_ITEMS) {
    cottage.unlockedIds.push(id);
    cottage.memories[id] = sample;
    cottage.placed[zone] = { ...sample, zone, itemId: id };
  }
  const json = JSON.stringify(trail.exportCottageBackup(cottage));
  expect(Buffer.byteLength(json)).toBeGreaterThan(512 * 1024);
  const restored = trail.importCottageBackup(json);
  expect(restored.ok).toBe(true);
  expect(restored.cottage.memories[cottage.unlockedIds[0]].vocabNotes[names[0]].def).toBe('水'.repeat(160));
  expect(trail.importCottageBackup('字'.repeat(710000)).reason).toBe('too_large');
});

describe('The chosen signal changes the work', () => {
  it.each(['brass-whistle', 'gold-pennant'])('uses %s for the sound sort, word meanings, log entry and matching fraction', id => {
    const flag = id === 'gold-pennant';
    const a = mount(start);
    a.act('start-trail'); a.stop(0);
    a.click('[data-st-branch-opt="' + id + '"]');
    expect(a.get('[data-st-harbor-stage=signal]').dataset.stHarborSignal).toBe(id);
    a.enter();
    expect(a.get('.st-prompt').textContent).toMatch(flag ? /pennant/ : /Listen/);
    expect(a.get('.st-signal-word').textContent).toBe(a.run().scenes[1].trials[0].word);
    const b = mount(words);
    b.act('start-trail'); b.stop(0); b.enter(id);
    expect(b.get('.st-masked-word').textContent).toMatch(flag ? /watch for our flag/ : /listen for our whistle/);
    b.stop(1); b.enter(); b.finishItem(b.run().scenes[2].trials[0]);
    expect(b.get('.st-masked-word').textContent).toMatch(flag ? /white flag/ : /Two short toots/);
    b.finishItem(b.run().scenes[2].trials[1]);
    expect(b.result().trailMeta.totalCount).toBe(10);
    const c = mount({ ...flags, words: '3/8', adventure: { style: 'field', routePolicy: 'choice' } });
    c.click('.st-companion-greet-btn');
    expect(c.get('.st-field-observation').hidden).toBe(false);
    c.act('start-trail'); c.stop(0); c.enter(id);
    expect(c.get('.st-prompt').textContent).toMatch(flag ? /Mend the flag/ : /whistle note/);
    expect(!!c.get('[data-st-note-lengths]')).toBe(!flag);
    c.click('[data-st-adjust="1"]'); c.act('back-home'); c.reopen(); c.act('resume-trail');
    expect(c.get('.st-fraction-count').textContent).toContain('1/16');
    for (let j = 1; j < 6; j++) c.click('[data-st-adjust="1"]');
    c.act('submit-fraction'); c.act('next-trial');
    c.enter(); c.stop(2);
    expect(c.result().trailMeta).toMatchObject({ firstTryCount: 3, independentCount: 3 });
  }, 40000);
});
