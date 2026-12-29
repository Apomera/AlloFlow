import { afterEach, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';

const read = file => readFileSync(file, 'utf8');
const windows = [];
afterEach(() => {
  while (windows.length) windows.pop().close();
});

async function teacher(url = 'https://packets.test/packets-story-trail.html#story=mina', beforeLoad) {
  const { window } = new JSDOM(read('packets-story-trail.html'), { url, runScripts: 'outside-only' });
  windows.push(window);
  const doc = window.document;
  // Let jsdom finish parsing so the real controller initializes exactly once.
  if (doc.readyState === 'loading') {
    await new Promise(resolve => doc.addEventListener('DOMContentLoaded', resolve, { once: true }));
  }
  window.eval(read('packets_story_trail.js'));
  if (beforeLoad) beforeLoad(window);
  window.eval(read('packets-story-trail.js'));
  const q = selector => doc.querySelector(selector);
  const host = q('#st-adventure-editor');
  const field = key => host.querySelector('[data-st-adventure-field="' + key + '"]');
  const preview = key => host.querySelector('[data-st-adventure-preview="' + key + '"]');
  const edit = (key, value) => {
    const control = field(key);
    if (control.type === 'checkbox') {
      if (control.checked !== value) control.click();
    } else {
      control.value = value;
      control.dispatchEvent(new window.Event(control.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
    }
  };
  const link = () => {
    const copy = q('#st-copy-link');
    copy.click();
    return copy.getAttribute('data-st-last-link');
  };
  return { window, q, host, field, preview, edit, link };
}

describe('Story Trail teacher adventure planner', () => {
  it('uses the current episode, keeps the two outcomes independent and leaves untouched fields blank', async () => {
    const { window, q, host, preview, field, edit, link } = await teacher();
    const plan = window.AlloPacketStoryTrail.resolveStoryPlan('mina', 1, {});
    expect(host.querySelectorAll('ol > li')).toHaveLength(3);
    for (const input of host.querySelectorAll('input, textarea, select')) {
      expect(input.labels[0]?.textContent.trim(), input.id).toBeTruthy();
    }
    for (const button of host.querySelectorAll('button')) expect(button.type).toBe('button');
    expect(field('setup').value).toBe('');
    expect(preview('setup').textContent).toBe(plan.setup);
    expect(preview('effect').textContent).toBe(plan.options[0].effect);

    q('#st-teacher-setup').open = true;
    for (const fold of host.querySelectorAll('details')) fold.open = true;
    field('effect1').focus();
    edit('effect1', 'The crew answers with two short toots. ');
    expect(window.document.activeElement).toBe(field('effect1'));
    expect(preview('option1').getAttribute('aria-pressed')).toBe('true');
    expect(preview('effect').textContent).toBe('The crew answers with two short toots.');
    const before = link();
    expect(before).toBeTruthy();
    preview('option0').click();
    expect(preview('effect').textContent).toBe(plan.options[0].effect);
    expect(link()).toBe(before);
    preview('option1').click();
    expect(field('effect1').value).toBe('The crew answers with two short toots. ');
    edit('effect1', '   ');
    expect(preview('effect').textContent).toBe(plan.options[1].effect);
    expect(field('effect0').value).toBe('');
    edit('setup', 'Find the <img src=x> clue.');
    expect(preview('setup').querySelector('img')).toBeNull();
    expect(preview('setup').textContent).toContain('clue');
  });

  it('keeps an authored branch, supports and route policy when saving, loading and reopening a station link', async () => {
    const editor = await teacher();
    const draft = {
      goal: 'Explain how the signal helps.', question: 'How will we signal?',
      label1: 'Blow the whistle', effect1: 'Two toots answer from the fog.',
      finale: 'The ferry ties up safely.', retell: 'Which clue helped the captain?',
      style: 'field', routePolicy: 'choice', largePrint: true, wideSpacing: true,
      reducedMotion: true, calm: true, readAloud: true
    };
    for (const [key, value] of Object.entries(draft)) editor.edit(key, value);
    editor.q('#st-save-trail').click();
    const link = editor.link();
    expect(link).toBeTruthy();
    editor.edit('effect1', 'An unsaved change');
    editor.edit('style', 'classic');
    editor.edit('routePolicy', 'fixed');
    editor.edit('largePrint', false);
    editor.q('[data-st-load-trail]').click();
    for (const page of [editor, await teacher(link)]) {
      for (const [key, value] of Object.entries(draft)) {
        const input = page.field(key);
        expect(typeof value === 'boolean' ? input.checked : input.value, key).toBe(value);
      }
      expect(page.field('effect0').value).toBe('');
      page.preview('option1').click();
      expect(page.preview('effect').textContent).toBe(draft.effect1);
      expect(page.preview('retell').textContent).toBe(draft.retell);
    }
  });

  it('switches ferry starters and refreshes the preview without losing a teacher’s wording', async () => {
    const { q, field, edit, preview } = await teacher('https://packets.test/packets-story-trail.html#story=oren');
    edit('retell', 'What helped the crew get home?');
    q('#st-adventure-editor details').open = true;
    q('[data-st-adventure-preset="mina-pilot"]').click();
    expect(q('#st-story').value).toBe('mina');
    const words = q('#st-words').value;
    expect(words).toBeTruthy();
    preview('option0').click();
    expect(q('.st-adv-picture [data-st-harbor-stage=answer]').getAttribute('aria-label')).toMatch(/white flag/);
    preview('option1').click();
    expect(q('.st-adv-picture [data-st-harbor-stage=answer]').getAttribute('aria-label')).toMatch(/two toots/);
    edit('label1', 'Write a message on the sand');
    expect(q('.st-adv-picture [data-st-harbor-stage=answer]').getAttribute('aria-label')).not.toMatch(/toots|whistle/);
    q('[data-st-adventure-preset="mina-fractions"]').click();
    expect(q('#st-story').value).toBe('mina');
    expect(q('#st-subject').value).toBe('math');
    expect(q('#st-words').value).not.toBe(words);
    expect(field('retell').value).toBe('What helped the crew get home?');
    expect(preview('retell').textContent).toBe(field('retell').value);
  });
});

describe('Five neighborhood planners', () => {
  it('previews both endings, selects the matching lesson, and reopens each subject without losing its content', async () => {
    const {window,q,host,preview,link} = await teacher('https://packets.test/packets-story-trail.html');
    const api = window.AlloPacketStoryTrail;
    const chooser = q('#st-adv-location');
    expect(chooser.options.length).toBe(6);
    host.querySelector('details').open = true;
    for (const {id,lessons} of api.villageMenu()) {
      chooser.value = id;
      chooser.dispatchEvent(new window.Event('change',{bubbles:true}));
      const group = q('[data-st-starters="' + id + '"]');
      expect(group.hidden).toBe(false);
      expect(host.querySelectorAll('[data-st-starters]:not([hidden])')).toHaveLength(1);
      for (const {subject} of lessons) {
        const cfg = api.villageLesson(id,subject);
        group.querySelector('[data-st-adventure-preset="' + id + '-' + subject + '"]').click();
        expect(q('#st-story').value).toBe(id);
        expect(q('#st-words').value).toBe(cfg.words);
        expect(q('#st-subject').value).toBe(subject);
        expect(host.querySelector('[data-st-adventure-preset][aria-pressed=true]').dataset.stAdventurePreset).toBe(id + '-' + subject);
        expect(preview('practice').textContent).toContain(api.lessonItems(subject,cfg.words).slice(0,3).join(' · '));
        const params = new URLSearchParams(new URL(link()).hash.slice(1));
        expect(params.get('story')).toBe(id);
        const run = api.createStoryRun({story:id,subject,words:params.get('words')});
        expect(run.villageStudy).toBe(id);
        expect(run.words).toEqual(api.createStoryRun(cfg).words);
        if (subject === 'vocab') {
          expect(q('#st-words-count').textContent).toMatch(/9\/9 ready/);
          expect(q('#st-clip-word').textContent).not.toContain('no recording');
        }
        for (const branch of [0,1]) {
          preview('option' + branch).click();
          const pic = host.querySelector('[data-st-village-stage=reply]');
          expect(pic.dataset.stVillageScene).toBe(id);
          expect(pic.dataset.stVillageBranch).toBe(String(branch + 1));
        }
      }
    }
    const reopened = await teacher(link());
    expect(reopened.q('#st-story').value).toBe('cora');
    expect(reopened.q('#st-words').value).toBe(api.villageLesson('cora','math').words);
    expect(reopened.q('[data-st-action=village-lessons]')).toBeNull();
  },45000);

  it('previews all three visits and both endings without changing the station, the plan or the cottage', async () => {
    const { window, q, host, preview, link } = await teacher();
    host.querySelector('details').open = true;
    const select = q('#st-adv-visit');
    const api = window.AlloPacketStoryTrail;
    const choose = value => {
      select.value = String(value);
      select.dispatchEvent(new window.Event('change', { bubbles:true }));
    };
    for (const id of ['oren','bram','tessa','linden','cora','mina']) {
      const starter = id === 'mina' ? 'mina-pilot' : id + '-phonics';
      q('[data-st-adventure-preset="' + starter + '"]').click();
      expect(select.value).toBe('');
      const initial = link(), learner = q('.st-visitor-note').textContent;
      const saved = JSON.stringify(window.localStorage);
      for (const episode of [1,2,3]) {
        choose(episode);
        const plan = api.resolveStoryPlan(id,episode);
        expect(select.options[episode].textContent).toContain(plan.title);
        expect(preview('setup').textContent).toBe(plan.setup);
        expect(preview('question').textContent).toBe(plan.question);
        expect(preview('finale').textContent).toBe(plan.finale);
        for (const n of [0,1]) {
          preview('option' + n).click();
          expect(preview('effect').textContent).toBe(plan.options[n].effect);
          const image = host.querySelector('[data-st-village-stage=reply], [data-st-harbor-stage=answer]');
          expect(image.dataset.stVillageEpisode || image.dataset.stHarborEpisode).toBe(String(episode));
        }
      }
      expect(JSON.stringify(window.localStorage)).toBe(saved);
      expect(q('.st-visitor-note').textContent).toBe(learner);
      expect(link()).toBe(initial);
      choose('');
      expect(preview('setup').textContent).toBe(api.resolveStoryPlan(id,1).setup);
    }
  }, 45000);

  it('declines invalid and mixed times without substituting a facts lesson', async () => {
    const {window,q,link} = await teacher();
    q('[data-st-adventure-preset="bram-math"]').click();
    const valid = link();
    expect(valid).toContain('2%3A00');
    for (const raw of ['9:15','4:00, 2+3','12:00, 13:00','1/2, 8:30']) {
      q('#st-words').value = raw;
      q('#st-words').dispatchEvent(new window.Event('input',{bubbles:true}));
      expect(link()).toBe(valid);
      expect(q('#st-teacher-status').textContent).toContain('only clock times');
    }
    q('#st-words').value = '12:30, 1:00';
    expect(new URLSearchParams(new URL(link()).hash.slice(1)).get('words')).toBe('12:30, 1:00');
  },15000);
});

describe('Classroom return links', () => {
  it.each(['full', 'practice', 'lite'])('removes the %s link, requires a receipt and keeps the retry ID for just this result', async mode => {
    const seen = [], attempts = [];
    const full = mode !== 'lite';
    let current = { learner: 'TestExample', sessionId: 'st-lesson-one' };
    const fragment = mode === 'practice' ? 'practice=samplecode' : mode === 'lite' ? 'lite-turnin=samplecode' :
      'mailbox=full&packId=PK-Example&secret=samplecode&expiresAt=2030-01-01&url=https%3A%2F%2Fexample.test';
    const page = await teacher('https://packets.test/packets-story-trail.html#student=TestExample&' + fragment, win => {
      const engine = win.AlloPacketStoryTrail;
      win.AlloPacketStoryTrail = { ...engine, mountStoryTrail(...args) {
        const t = engine.mountStoryTrail(...args);
        return { ...t, getLastResult: () => current };
      } };
      const send = opt => {
        attempts.push(opt);
        if (attempts.length === 1) throw Error('test interruption');
        return Promise.resolve({ ok: attempts.length > 2 });
      };
      win.AlloPacketMailboxLiteTurnIn = {
        parseFullMailboxHash(frag) {
          seen.push(frag);
          return { mode: 'full', endpoint: 'https://example.test', packId: 'PK-Example', secret: 'samplecode' };
        },
        parseStudentTurnInHash(frag) {
          seen.push(frag);
          return { code: 'SAMPLE', endpoint: 'https://example.test', roomKey: 'samplecode' };
        },
        generateSubmissionId: () => 'sample-' + attempts.length,
        sendStudentResult: send, sendFullClassMailbox: send
      };
    });
    expect(page.window.location.hash).toBe('');
    expect(JSON.stringify(page.window.history.state)).not.toMatch(/samplecode|TestExample/);
    if (mode === 'full') {
      expect(seen[0]).toContain('packId=PK-Example');
      expect(seen[0]).toContain('expiresAt=2030-01-01');
    } else expect(seen[0]).toBe('#' + fragment);
    async function submit() {
      const btn = page.q('#st-lite-turnin-btn');
      btn.click(); btn.click();
      expect(page.q('#st-mailbox-disconnect').disabled).toBe(true);
      await new Promise(resolve => setTimeout(resolve, 0));
      expect(btn.disabled).toBe(false);
      return page.q('#st-mailbox-status').textContent;
    }
    expect(await submit()).toMatch(/could not confirm/i);
    expect(await submit()).toMatch(/could not confirm/i);
    expect(await submit()).toMatch(/Turned in.*TestExample/);
    const key = full ? 'sid' : 'submissionId';
    expect(attempts.length).toBe(3);
    expect(attempts[0][key]).toMatch(full ? /^SUB-[0-9a-f-]{36}$/i : /^sample-/);
    expect(new Set(attempts.map(opt => opt[key])).size).toBe(1);
    if (!full) expect(JSON.parse(attempts[0].file.text)).toEqual(current);
    current = { ...current, sessionId: 'st-lesson-two' };
    await submit();
    expect(attempts[3][key]).not.toBe(attempts[0][key]);
  });
});

describe('Discovering the ferry', () => {
  it('keeps the village map on a free-play reload without adding it to a lesson link', async () => {
    const url = 'https://packets.test/packets-story-trail.html';
    const map = '[data-st-action="village-lessons"]';
    const visit = (page, id, subject) => {
      page.q(map).click();
      page.q('[data-st-practice="visit-' + id + '"]').click();
      page.q('[data-st-practice="' + id + '-' + subject + '"]').click();
    };
    const fresh = await teacher(url);
    visit(fresh, 'oren', 'vocab');
    const state = fresh.window.history.state;
    expect(state.trailBrowse).toBe(true);
    expect(state.trailLesson).not.toHaveProperty('learner');
    const reload = await teacher(url, win => win.history.replaceState(state, '', win.location.href));
    expect(reload.q(map)).toBeTruthy();
    visit(reload, 'bram', 'math');
    expect(reload.window.history.state.trailLesson).toMatchObject({ story: 'bram', subject: 'math', skill: 'clock-half-hours' });
    expect(reload.q(map)).toBeTruthy();
    const assigned = await teacher(reload.link());
    expect(assigned.q(map)).toBeNull();
    expect(assigned.window.history.state.trailBrowse).toBeUndefined();
    const restored = await teacher(url, win => win.history.replaceState(assigned.window.history.state, '', win.location.href));
    expect(restored.q(map)).toBeNull();
  }, 20000);

  it('offers the three harbor jobs only on a fresh cottage and keeps the selected lesson on refresh', async () => {
    const fresh = await teacher('https://packets.test/packets-story-trail.html');
    const button = '[data-st-action="ferry-lessons"]';
    fresh.q(button).click();
    const jobs = fresh.q('.st-ferry-lessons');
    expect(jobs.querySelectorAll('button')).toHaveLength(3);
    jobs.querySelector('[data-st-practice="mina-fractions"]').click();
    expect(fresh.q('.st-lesson-goal').textContent).toMatch(/fraction/);
    expect(fresh.window.document.activeElement.dataset.stAction).toBe('start-trail');
    const { trailLesson } = fresh.window.history.state;
    expect(trailLesson).toMatchObject({ story: 'mina', subject: 'math', skill: 'equivalent-fractions' });
    expect(trailLesson).not.toHaveProperty('learner');
    const reload = await teacher('https://packets.test/packets-story-trail.html', win => win.history.replaceState({ trailLesson }, '', win.location.href));
    expect(reload.q(button)).toBeNull();
    expect(reload.q('.st-lesson-goal').textContent).toBe(fresh.q('.st-lesson-goal').textContent);
    const assigned = await teacher('https://packets.test/packets-story-trail.html#subject=phonics&words=shop,chip,shut,ship');
    expect(assigned.q(button)).toBeNull();
  }, 20000);
});
