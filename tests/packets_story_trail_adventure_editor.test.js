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
  it('takes an interest search to its matching practice, including from the offline home page', async () => {
    const { window } = new JSDOM(read('packets.html'), {url:'https://packets.test/packets.html', runScripts:'outside-only'});
    windows.push(window);
    const doc = window.document;
    const offline = doc.createElement('meta');
    offline.name = 'alloflow-offline-only'; offline.content = '1';
    doc.head.appendChild(offline);
    window.eval(read('packets-page.js'));
    const box = doc.querySelector('#home-quick-find-input');
    const find = text => {
      box.value = text;
      box.dispatchEvent(new window.Event('input'));
      return doc.querySelector('.home-quick-find-link[href^="packets-story-trail.html"]');
    };
    for (const [query, destination] of [
      ['spelunking','cave'], ['sea','ocean'], ['outer space','space'], ['beach vocab','beach&subject=vocab'], ['ocean math','ocean&subject=math'],
      ['dinosaur tracks','dino'], ['rain forest vocab','forest&subject=vocab'], ['northern lights','arctic'],
      ['arctic math','arctic&subject=math'], ['dragon','castle'], ['medieval castle','castle']
    ]) {
      const result = find(query);
      expect(result.hash).toBe('#setting=' + destination);
      expect(result.textContent.toLowerCase()).toContain(destination.split('&')[0]);
      if (query === 'ocean math') expect(result.querySelector('span').textContent).toBe('Math & STEM');
      if (query === 'beach vocab') expect(result.querySelector('span').textContent).toBe('Vocabulary & writing');
    }
    for (const [typed,id] of [
      ['Going to the beach!','beach'], ['Going into outer space','space'], ['Can I go spelunking?','cave'],
      ['Take me under the sea','ocean'], ['I want to do math with dinosaurs.','dino&subject=math'],
      ['Science vocabulary under the sea','ocean&subject=vocab'], ['Let’s go visit the castle','castle'],
      ['The wobbly kite','beach'], ['The reef reunion','ocean'], ['A light for Luma','space'],
      ['The crystal song','cave'], ['The shrinking tracks','dino'], ['The hidden drummer','forest'],
      ['The lights below','arctic'], ['A giant at the party','castle']
    ]) expect(find(typed)?.hash,typed).toBe('#setting='+id);
    expect(find('ocean and/or beach').hash).toBe('');
    expect(find('I like the ocean and the moon').hash).toBe('');
    expect(find('a totally unrelated request about space xyzzy')).toBeNull();
    expect(find('?!')).toBeNull();
    expect(find('read together at the beach').hash).toBe('#read=beach');
    expect(find('read the crystal song together').hash).toBe('#read=cave');
    expect(find('read together about dinosaurs')?.hash).toBe('#read=dino');
    expect(find('read together with a dragon').textContent).toContain('No score');
    expect(find('read together at the beach math').hash).toBe('#setting=beach&subject=math');
    const opening = find('ocean math');
    box.dispatchEvent(new window.KeyboardEvent('keydown',{key:'ArrowDown',bubbles:true}));
    expect(opening.getAttribute('aria-current')).toBe('true');
    expect(doc.querySelector('.home-quick-find [role=status]').textContent).toContain('Ocean');
    const {q} = await teacher(opening.href);
    expect(q('[data-st-setting=ocean]').getAttribute('aria-pressed')).toBe('true');
    expect(q('#st-adv-world').value).toBe('ocean');
    expect(q('#st-words').value).toContain('6 + 4');
    expect(find('ocean cave').hash).toBe('');
    expect(find('dinosaur castle').hash).toBe('');
    expect(find('story trail').hash).toBe('');
    for (const [term, id] of [
      ['decorate a kite','beach'], ['reef parade','ocean'], ['Nori’s parade','ocean'],
      ['secret signal','space'], ['send a signal','space'], ["Echo's crystal song",'cave'], ['make a crystal song','cave'],
      ['stamp a track trail','dino'], ['forest beat','forest'], ['paint the northern lights','arctic'], ['royal banner','castle']
    ]) {
      const link=find(term);
      expect(link.hash,term).toBe('#make='+id);
      expect(link.textContent).toContain('No score');
    }
    expect(find('crystal song math').hash).toBe('#setting=cave&subject=math');
    expect(find('cave space activity').hash).toBe('');
    expect(find('kite').hash).toBe('#setting=beach');
    const direct=await teacher(find('crystal song').href);
    expect(direct.q('.st-design-art svg').dataset.stLandscape).toBe('cave');
    direct.q('[data-st-practice=close]').click();
    expect(direct.q('[data-st-setting=cave]').getAttribute('aria-pressed')).toBe('true');
    expect(direct.window.document.activeElement.dataset.stAction).toBe('make-start');
    const assignment=await teacher('https://packets.test/packets-story-trail.html#make=cave&subject=math&words=1%2B2,3%2B4');
    expect(assignment.q('.st-design-room')).toBeNull();
    expect(assignment.q('#st-words').value).toBe('1+2,3+4');
  });

  it('opens a shared reading from a standalone link or teacher preview only', async () => {
    const {q,window,field,edit}=await teacher('https://packets.test/packets-story-trail.html#read=dino');
    expect(q('[data-st-phase=read-together]').textContent).toContain('Moss');
    q('[data-st-practice=close]').click();
    expect(field('world').value).toBe('dino');
    edit('world','castle');
    expect(q('#st-preview-reading').hidden).toBe(false);
    q('#st-preview-reading').click();
    expect(q('[data-st-phase=read-together]').textContent).toContain('Ruby');
    q('[data-st-practice=close]').click();
    expect(window.document.activeElement.id).toBe('st-preview-reading');
    expect(q('[data-st-setting=dino]').getAttribute('aria-pressed')).toBe('true');
    edit('setup','My class wrote an opening');
    expect(q('#st-preview-reading').hidden).toBe(true);
    const assigned=await teacher('https://packets.test/packets-story-trail.html#read=beach&subject=math&words=1%2B2,3%2B4');
    expect(assigned.q('[data-st-phase=read-together]')).toBeNull();
    expect(assigned.q('#st-words').value).toBe('1+2,3+4');
  });

  it('offers every place in setup and keeps a browsed setting separate from the next assignment', async () => {
    const {q,field,window}=await teacher('https://packets.test/packets-story-trail.html#setting=forest&subject=math');
    const engine=window.AlloPacketStoryTrail;
    const places=engine.storySettings();
    const options=[...field('world').options];
    expect(options.map(o=>o.value)).toEqual(places.map(p=>p.id==='village'?'':p.id));
    expect(options.map(o=>o.textContent)).toEqual(places.map(p=>p.label));
    expect(field('world').selectedOptions[0].textContent).toBe('Rainforest');
    expect(q('#st-words').value).toContain('6 + 4');
    expect(field('world').value).toBe('forest');
    q('[data-st-practice=browse-places]').click();
    q('[data-st-practice=place-next]').click();
    q('[data-st-practice=place-use]').click();
    expect(q('[data-st-setting=arctic]').getAttribute('aria-pressed')).toBe('true');
    expect(field('world').value).toBe('forest');
    q('#st-use-preview').click();
    expect(field('world').value).toBe('arctic');
    expect(field('world').selectedOptions[0].textContent).toBe('Arctic');
    expect(q('[data-st-sample]').dataset.stSample).toBe('arctic');
    expect(q('.st-setting-copy strong').textContent).toBe(engine.trailWorld('arctic').title);
    expect(q('#st-preview-activity').textContent).toContain('Paint the northern lights');
    const actions=q('.st-setting-actions[role=group]');
    expect(actions.parentElement).toBe(q('.st-setting-sampler'));
    expect([...actions.querySelectorAll('button')].map(b=>b.id)).toEqual([
      'st-preview-activity','st-preview-reading','st-save-activity'
    ]);
    expect(actions.nextElementSibling.getAttribute('role')).toBe('status');
  });

  it('previews a creative activity without changing the lesson, gallery or student setting', async () => {
    const a=await teacher('https://packets.test/packets-story-trail.html#setting=cave');
    const {q,edit,field,window}=a;
    q('#st-teacher-setup').open=true;
    expect(q('#st-use-preview').hidden).toBe(true);
    expect(q('[data-st-sample]').dataset.stSample).toBe('cave');
    const assigned=q('#st-words').value;
    q('[data-st-setting=ocean]').click();
    expect(field('world').value).toBe('cave');
    expect(q('#st-use-preview').textContent).toContain('Ocean');
    q('#st-use-preview').click();
    expect(field('world').value).toBe('ocean');
    expect(window.document.activeElement).toBe(field('world'));
    edit('world','space');
    const prev=q('#st-preview-activity');
    prev.click();
    expect(q('.st-design-art svg').dataset.stLandscape).toBe('space');
    for(const n of [1,2,0,1]) q('[data-st-mark="'+n+'"]').click();
    expect(q('[data-st-practice=design-save]').hidden).toBe(true);
    expect(q('[data-st-practice=design-download]').hidden).toBe(false);
    q('[data-st-practice=close]').click();
    expect(window.document.activeElement).toBe(prev);
    expect(q('#st-words').value).toBe(assigned);
    expect(field('world').value).toBe('space');
    expect(q('[data-st-setting=ocean]').getAttribute('aria-pressed')).toBe('true');
    expect(q('[data-st-action=open-postcard-studio]').textContent).toContain('0/12');
    edit('world','');
    expect(q('.st-setting-sampler').hidden).toBe(true);
  });

  it('accepts only a known setting shortcut and keeps an assigned adventure intact', async () => {
    const open = hash => teacher('https://packets.test/packets-story-trail.html#' + hash);
    const active = a => a.q('[data-st-setting][aria-pressed=true]').dataset.stSetting;
    expect(active(await open('setting=cave'))).toBe('cave');
    expect(active(await open('setting=constructor'))).toBe('village');
    const assigned = encodeURIComponent(JSON.stringify({world:'space'}));
    expect(active(await open('setting=cave&adventure=' + assigned))).toBe('space');
  });

  it('keeps the chosen setting and current question when comfort or home-language controls change', async () => {
    const { window, q } = await teacher('https://packets.test/packets-story-trail.html');
    const prefs = { lang: 'en', slow: false, srQuiet: true };
    const sync = lang => {
      prefs.lang = lang;
      window.localStorage.setItem('alloflow-packets-udl/1', JSON.stringify(prefs));
      window.dispatchEvent(new window.CustomEvent('alloflow-udl-change', { detail: { prefs } }));
    };
    q('[data-st-setting="ocean"]').click();
    sync('en');
    expect(q('[data-st-setting="ocean"]').getAttribute('aria-pressed')).toBe('true');
    q('[data-st-action="start-trail"]').click();
    const before = q('.st-prompt').textContent;
    sync('ar');
    expect(q('#st-home-lang').value).toBe('ar');
    expect(q('.st-stage').dataset.stWorld).toBe('ocean');
    expect(q('.st-prompt').textContent).toBe(before);
    q('[data-st-action="back-home"]').click();
    q('[data-st-action="resume-trail"]').click();
    expect(q('.st-stage').dataset.stWorld).toBe('ocean');
    expect(q('.st-prompt').textContent).toBe(before);
    q('#st-home-lang').value = 'es';
    q('#st-home-lang').dispatchEvent(new window.Event('change', { bubbles: true }));
    expect(q('.st-prompt').textContent).toBe(before);
    expect(JSON.parse(window.localStorage.getItem('alloflow-packets-udl/1')).srQuiet).toBe(true);
    sync('en');
    expect(q('#st-home-lang').value).toBe('');
    expect(q('.st-stage').dataset.stWorld).toBe('ocean');
  });

  it('changes subject shortcuts in place without mixing lists or losing teacher edits', async () => {
    const { window, q } = await teacher('https://packets.test/packets-story-trail.html#subject=math');
    const go = hash => {
      window.history.replaceState(null, '', hash);
      window.dispatchEvent(new window.Event('hashchange'));
    };
    const start = () => ['subject', 'title', 'seed', 'words'].map(k => q('#st-' + k).value);
    const math = start();
    expect(math[3]).toContain('6 + 4');
    go('#subject=vocab');
    expect(start()[3]).toMatch(/^habitat \|/);
    expect(q('[data-st-quick-preset="scienceVocab"]').getAttribute('aria-pressed')).toBe('true');
    go('#subject=math');
    expect(start()).toEqual(math);
    expect(q('.st-lesson-goal').textContent).toContain('Join two amounts');
    const change = subject => {
      q('#st-subject').value = subject;
      q('#st-subject').dispatchEvent(new window.Event('change', { bubbles: true }));
    };
    change('phonics');
    expect(start()[3]).toMatch(/^ship, chip/);
    q('#st-words').value = 'hike, cave, map';
    change('vocab');
    expect(start()[3]).toBe('hike, cave, map');
    go('#subject=math&words=1%20%2B%202,2%20%2B%202&title=My%20numbers&seed=123');
    expect(start()).toEqual(['math', 'My numbers', '123', '1 + 2,2 + 2']);
  });

  it('carries the chosen starting setting through teacher preview and a station link', async () => {
    const a = await teacher();
    a.q('#st-teacher-setup').open = true;
    a.host.querySelector('.st-adv-editor').open = true;
    a.edit('world','space');
    const world = a.window.AlloPacketStoryTrail.trailWorld('space');
    expect(a.preview('setup').textContent).toBe(world.setup);
    expect(a.host.querySelectorAll('.st-adv-stops [data-st-landscape=space]')).toHaveLength(3);
    expect(a.host.querySelectorAll('.st-setting-sampler [data-st-landscape=space]')).toHaveLength(1);
    a.preview('option1').click();
    expect(a.preview('effect').textContent).toBe(world.effects[1]);
    const station = a.link();
    const b = await teacher(station);
    expect(b.field('world').value).toBe('space');
    expect(b.q('[data-st-setting=space]').getAttribute('aria-pressed')).toBe('true');
    b.q('[data-st-setting=beach]').click();
    expect(b.q('[data-st-setting=beach]').getAttribute('aria-pressed')).toBe('true');
    expect(b.field('world').value).toBe('space');
    expect(b.link()).toBe(station);
  });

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
      expect(q('#st-list-error').textContent).toBe(q('#st-teacher-status').textContent);
      expect(q('#st-words').getAttribute('aria-errormessage')).toBe('st-list-error');
      expect(q('#st-words').getAttribute('aria-invalid')).toBe('true');
    }
    q('#st-words').value = '12:30, 1:00';
    q('#st-words').dispatchEvent(new window.Event('input',{bubbles:true}));
    expect(q('#st-list-error').hidden).toBe(true);
    expect(q('#st-words').hasAttribute('aria-invalid')).toBe(false);
    expect(new URLSearchParams(new URL(link()).hash.slice(1)).get('words')).toBe('12:30, 1:00');
  },15000);
});

describe('Classroom return links', () => {
  it('does not turn on submission for a non-mailbox endpoint', async () => {
    const page = await teacher('https://packets.test/packets-story-trail.html#lite-turnin=test', win => {
      win.AlloPacketMailboxLiteTurnIn = {
        parseStudentTurnInHash: () => ({code:'test',endpoint:'https://example.test',roomKey:'test'})
      };
    });
    expect(page.q('#st-mailbox-status').textContent).toMatch(/Only https:.*script\.google\.com/);
    expect(page.q('#st-lite-bar').hidden).toBe(true);
  });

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
          return { mode: 'full', endpoint: 'https://script.google.com/macros/s/mock-only/exec', packId: 'PK-Example', secret: 'samplecode' };
        },
        parseStudentTurnInHash(frag) {
          seen.push(frag);
          return { code: 'SAMPLE', endpoint: 'https://script.google.com/macros/s/mock-only/exec', roomKey: 'samplecode' };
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
