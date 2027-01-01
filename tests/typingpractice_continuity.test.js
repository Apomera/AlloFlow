import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const read = path => fs.readFileSync(path, 'utf8');
const tool = 'stem_lab/stem_tool_typingpractice.js';
const requireFromHere = createRequire(import.meta.url);

async function until(test, description = 'the next Typing Lab screen') {
  const deadline = Date.now() + 8000;
  while (!test() && Date.now() < deadline) await new Promise(resolve => setTimeout(resolve, 20));
  expect(test(), description).toBeTruthy();
}

// Load the actual public runtime in script order. Wait for React's first commit.
async function withPackets(run, fragment = '', setup = () => {}, engine = 'packets_runtime/' + tool, ready = '[data-tp-primary]') {
  const { window: w } = new JSDOM(read('packets-typing.html'), {
    url: 'https://local.example/packets-typing.html' + fragment,
    runScripts: 'outside-only', pretendToBeVisual: true,
  });
  try {
    w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
    w.ResizeObserver = class { observe() {} disconnect() {} };
    for (const script of w.document.querySelectorAll('script[src]')) {
      const path = script.getAttribute('src');
      if (path === 'packets-typing.js') setup(w);
      w.eval(read(path === 'packets_runtime/' + tool ? engine : path));
    }
    await until(() => w.document.querySelector(ready), ready);
    return await run(w, id => w.document.getElementById(id));
  } finally {
    w.close();
  }
}

describe('Typing Lab progress', () => {
  it('separates profiles, keeps a draft only in this tab and never overwrites an unreadable record', () => {
    const { window: w } = new JSDOM('', { url: 'https://local.example/', runScripts: 'outside-only' });
    try {
      const anchor = 'window.AlloTypingPracticeHubSync = typingPracticeHubSync;';
      w.eval(read(tool).replace(anchor, anchor + ' window.openProgress = typingPracticeOpenProgress;'));
      const open = w.openProgress;
      const local = w.localStorage;
      const tab = w.sessionStorage;
      const profile = open(local, 'north');
      const lesson = { date: '2027-01-01', accuracy: 97, stars: 3 };
      const draft = { drillId: 'custom', target: 'draft-only', typed: 'dr', drillRunId: 5 };
      const state = {
        sessions: Array.from({ length: 201 }, (_, i) => ({ drillId: 'lesson', date: lesson.date, wpm: i, replay: 'private-replay' })),
        lessonsDone: { 'lesson-fj': lesson }, interruptedDrill: draft,
        customDrillLibrary: ['private-library'], clinicianObservations: { notes: 'private-notes' },
      };
      expect(profile.save(state)).toBe('device');
      expect(local.getItem(local.key(0))).not.toMatch(/private-|draft-only/);
      const restored = open(local, 'north').initial;
      expect(restored.sessions).toHaveLength(200);
      expect(restored.sessions[0].wpm).toBe(1);
      expect(restored.interruptedDrill).toMatchObject(draft);
      expect(restored.lessonsDone['lesson-fj']).toEqual(lesson);
      expect(open(local, 'south').initial).toEqual({});
      expect(open(tab, 'north').initial).toEqual({});
      expect(open(tab, 'north').save({ masteryLevel: 2 })).toBe('tab');
      expect(open(local, 'north').initial.masteryLevel).toBeUndefined();
      expect(profile.checkpoint(null)).toBe(true);
      expect(open(local, 'north').initial.interruptedDrill).toBeUndefined();
      local.setItem(local.key(0), '{broken');
      expect(open(local, 'north').save({})).toBe('failed');
      expect(local.getItem(local.key(0))).toBe('{broken');
      local.setItem(local.key(0), '');
      expect(open(local, 'north').save({})).toBe('failed');
      expect(local.getItem(local.key(0))).toBe('');
      const waiting = open(local, 'north');
      local.setItem(local.key(0), JSON.stringify({ sessions: [{ ...lesson, drillId: 'lesson', wpm: 25 }] }));
      waiting.allowConfirmedRestore();
      expect(waiting.save({ sessions: [] })).toBe('failed');
      expect(open(local, 'north').initial.sessions[0].wpm).toBe(25);
      local.setItem(local.key(0), '');
      const repairing = open(local, 'north');
      expect(repairing.save({ sessions: [{ ...lesson, drillId: 'lesson' }] })).toBe('failed');
      expect(local.getItem(local.key(0))).toBe('');
      repairing.allowConfirmedRestore();
      expect(repairing.save({ sessions: [{ ...lesson, drillId: 'lesson' }] })).toBe('device');
      expect(open(local, 'north').initial.sessions[0].accuracy).toBe(97);
      expect(open(null, 'north').save({})).toBe('failed');
    } finally { w.close(); }
  });

  it('protects newer work across two tabs, returning to the tool and resetting a profile', () => {
    const { window: w } = new JSDOM('', { url: 'https://local.example/', runScripts: 'outside-only' });
    try {
      const anchor = 'window.AlloTypingPracticeHubSync = typingPracticeHubSync;';
      w.eval(read(tool).replace(anchor, anchor + ' window.openProgress = typingPracticeOpenProgress;'));
      const open = retained => w.openProgress(w.localStorage, 'north', retained);
      const lesson = { drillId: 'lesson', lessonId: 'lesson-fj', date: '2027-01-01', accuracy: 96 };
      const first = open();
      const second = open();
      const original = { sessions: [] };
      expect(first.save(original)).toBe('device');
      expect(second.save({ sessions: [] })).toBe('device');
      const later = { sessions: [lesson] };
      expect(first.save(later)).toBe('device');
      const changed = { sessions: [], weeklyGoalMinutes: 12 };
      expect(second.save(changed)).toBe('conflict');
      expect(open(changed).save({ ...changed, weeklyGoalMinutes: 20 })).toBe('conflict');
      expect(open().initial.sessions).toEqual([lesson]);
      expect(w.openProgress(w.localStorage, 'south', changed).initial).toEqual({});
      const savedKey = w.localStorage.key(0);
      w.localStorage.removeItem(savedKey);
      expect(first.save(later)).toBe('conflict');
      expect(w.localStorage.getItem(savedKey)).toBeNull();
    } finally {
      w.close();
    }
  });
});

describe('Packets saves', () => {
  const key = 'alloflow-packets-typing-state/1::north';
  const tick = () => new Promise(resolve => setTimeout(resolve, 70));
  it.each([tool, 'packets_runtime/' + tool])('accepts both private backups but never a results file in %s', engine =>
    withPackets(w => {
      const parse = w.AlloTypingPracticeHubSync.readTypingBackup;
      const draft = { drillId: 'custom', drillRunId: 2, target: 'river stone', typed: 'riv' };
      const state = {
        view: 'drill', currentDrill: 'custom', sessions: [{ date: '2027-01-01', wpm: 24 }],
        customDrillLibrary: [{ id: '1', label: 'Reading', text: draft.target }], interruptedDrill: draft,
        pendingAutoStart: 'custom', _typingScope: 'device:profile:south',
        currentLesson: 'unknown', lessonsDone: { 'lesson-fj': { accuracy: 108, stars: 9 }, unknown: {} },
      };
      const ws = { _format: 'alloflow-typing-practice-backup', _version: 1, state };
      const packet = { kind: 'alloflow-typing-backup', schemaVersion: 1, state };
      for (const input of [packet, ws]) {
        const result = parse(input);
        expect(result.summary).toMatchObject({ sessions: 1, customDrills: 1 });
        expect(result.state).toMatchObject({ view: 'menu', currentDrill: null, interruptedDrill: draft });
        expect(result.state._typingScope).toBeUndefined();
        expect(result.state.pendingAutoStart).toBeFalsy();
        expect(result.state.currentLesson).toBeNull();
        expect(result.state.lessonsDone).toEqual({ 'lesson-fj': { date: '', accuracy: 100, stars: 5 } });
        expect(result.state.interruptedDrill).not.toBe(draft);
        expect(result.state.customDrillLibrary).toEqual(state.customDrillLibrary);
      }
      for (const invalid of [
        { kind: 'alloflow-packets-results', state }, { ...ws, ...packet },
        { ...ws, _version: 2 }, { ...packet, schemaVersion: 2 },
        { ...ws, state: { keyboardLayout: 'mystery' } },
        { ...packet, state: { sessions: [null] } },
        { ...packet, state: { customDrillLibrary: Array(6).fill({}) } },
      ]) expect(() => parse(invalid)).toThrow();
    }, '#student=TestKit&zen=1', undefined, engine));

  it.each(['', '{"customDrillLibrary":[null]}', '{"aiPassageLibrary":[{"text":{}}]}', '{"studentName":{}}'])(
    'leaves unreadable learner data unchanged (%s)', data => withPackets(async (w, get) => {
      await until(() => w.document.querySelector('[data-tp-storage-failure]'));
      expect(w.localStorage.getItem(key)).toBe(data);
      expect(get('tp-host-turnin-btn').hidden).toBe(true);
      w.document.querySelector('[data-tp-primary]').click();
      await until(() => get('tp-typing-capture'));
      expect(w.localStorage.getItem(key)).toBe(data);
    }, '#student=North', w => w.localStorage.setItem(key, data)));

  it('protects a damaged record until an explicit backup restore is accepted', () => withPackets(async (w, get) => {
    expect(w.localStorage.getItem(key)).toBe('{damaged');
    await tick();
    expect(w.document.querySelector('[data-tp-storage-failure]')).toBeTruthy();
    const file = get('tp-host-restore-file');
    const backup = JSON.stringify({
      kind: 'alloflow-typing-backup', student: 'North', schemaVersion: 1,
      state: { view: 'summary', sessions: [{ date: '2027-01-01', wpm: 18, accuracy: 96 }] },
    });
    Object.defineProperty(file, 'files', { value: [new w.File([backup], 'practice.json')] });
    let accept = false;
    const prompts = [];
    w.confirm = prompt => { prompts.push(prompt); return accept; };
    file.dispatchEvent(new w.Event('change'));
    for (let i = 0; !prompts.length && i < 30; i++) await tick();
    expect(prompts[0]).toContain('North');
    expect(w.localStorage.getItem(key)).toBe('{damaged');
    accept = true;
    file.dispatchEvent(new w.Event('change'));
    for (let i = 0; get('tp-host-turnin-btn').hidden && i < 30; i++) await tick();
    expect(prompts).toHaveLength(2);
    const saved = JSON.parse(w.localStorage.getItem(key));
    expect(saved.view).toBe('menu');
    expect(saved.sessions.map(s => s.wpm)).toEqual([18]);
    expect(get('tp-host-turnin-btn').hidden).toBe(false);
  }, '#student=North', w => w.localStorage.setItem(key, '{damaged')));

  it('leaves a newer save from another tab untouched and keeps the next learner independent', () => withPackets(async (w, get) => {
    const newer = JSON.stringify({ studentName: 'North', sessions: [{ wpm: 21 }] });
    w.localStorage.setItem(key, newer);
    w.document.querySelector('[data-tp-primary]').click();
    await tick();
    expect(w.localStorage.getItem(key)).toBe(newer);
    get('tp-host-switch-btn').click();
    get('tp-switch-input').value = 'South';
    get('tp-switch-confirm').click();
    await tick();
    expect(w.localStorage.getItem(key)).toBe(newer);
    expect(JSON.parse(w.localStorage.getItem(key.replace('north', 'south'))).studentName).toBe('South');
    expect(get('tp-host-turnin-btn').hidden).toBe(true);
  }, '#student=North'));
});

describe('Localized learner controls', () => {
  it('keeps the instructions, spoken next key and save decision in Spanish through a real drill', () => withPackets(async (w, get) => {
    const find = s => w.document.querySelector(s);
    find('[data-tp-primary]').click();
    await until(() => get('tp-typing-capture'));
    const field = get('tp-typing-capture');
    const target = get('tp-target-transcript').querySelector('span').textContent;
    const press = key => field.dispatchEvent(new w.KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
    expect(get('tp-typing-capture-label').textContent).toContain('Texto listo.');
    expect(get('tp-typing-capture-label').textContent).not.toMatch(/F2|Escape/);
    expect(get('tp-current-key-cue').textContent).toMatch(/Carácter 1 de \d+/);
    expect(get('tp-current-key-cue').textContent).toContain('índice');
    press(target[0]);
    await until(() => get('tp-capture-progress-text').textContent.startsWith('1 / '));
    press('Escape');
    await until(() => find('[role="alertdialog"]'));
    const dialog = find('[role="alertdialog"]');
    expect(dialog.textContent).toContain('La sesión no contará.');
    const action = name => [...dialog.querySelectorAll('button')].find(b => b.textContent === name);
    expect(action('Seguir practicando')).toBeTruthy();
    action('Guardar y salir').click();
    await until(() => find('[data-tp-primary]')?.textContent.includes('Retomar'));
    const saved = JSON.parse(w.localStorage.getItem('alloflow-packets-typing-state/1::north'));
    expect(saved.interruptedDrill.typed).toBe(target[0]);
    // A learner with no completed drills may have no sessions field yet.
    expect(saved.sessions ?? []).toEqual([]);
    expect(get('tp-host-turnin-btn').hidden).toBe(true);
    find('[data-tp-primary]').click();
    await until(() => get('tp-capture-progress-text')?.textContent.startsWith('1 / '));
    expect(get('tp-target-transcript').querySelector('span').textContent).toBe(target);
  }, '#student=North&zen=1&lang=es'), 30000);

  it.each([
    ['es', 'F y J', 'Elegir pr\u00e1ctica', 'Guardar copia'],
    ['fr', 'F et J', 'Choisir un exercice', 'Cr\u00e9er une sauvegarde'],
    ['de', 'F und J', '\u00dcbung w\u00e4hlen', 'Sicherung speichern'],
  ])('keeps the first lesson and learner tools in %s', (lang, lesson, browse, backup) =>
    withPackets(async (w, get) => {
      const home = w.document.querySelector('[data-tp-home]');
      expect(home.querySelector('[data-tp-primary]').textContent).toContain(lesson);
      expect(home.textContent).toContain(browse);
      expect(get('tp-host-backup-btn').textContent).toBe(backup);
      expect(get('tp-host-learner-pill').textContent).toContain('North');
    }, '#student=North&lang=' + lang));
});

describe('Active practice and targeted review', () => {
  it.each([tool, 'packets_runtime/' + tool])('keeps controls in place and drills a corrected letter from %s', engine =>
    withPackets(async (w, get) => {
      const select = selector => w.document.querySelector(selector);
      select('[data-tp-primary]').click();
      await until(() => get('tp-typing-capture'), 'typing surface');
      const field = get('tp-typing-capture');
      const target = get('tp-target-transcript').querySelector('span').textContent;
      const pause = select('.tp-drill-controls button');
      const reset = select('[data-tp-restart-btn]');
      expect(select('.tp-live-metrics').textContent).not.toMatch(/%|WPM/);
      expect(pause.disabled).toBe(true);
      expect(reset.disabled).toBe(true);
      const press = key => {
        for (const name of ['keydown', 'keyup']) {
          field.dispatchEvent(new w.KeyboardEvent(name, { key, bubbles: true, cancelable: true }));
        }
      };
      press('x');
      await until(() => get('tp-mistake-feedback'), 'a visible recovery cue');
      expect(get('tp-capture-progress-text').textContent).toMatch(/^0 \/ /);
      expect(select('.tp-drill-controls button')).toBe(pause);
      expect(select('[data-tp-restart-btn]')).toBe(reset);
      expect(select('.tp-live-metrics').textContent).toContain('0%');
      expect(select('.tp-live-metrics').textContent).not.toContain('WPM');
      expect(field.getAttribute('aria-describedby').split(' ')).toContain('tp-mistake-feedback');
      expect(pause.disabled).toBe(false);
      expect(reset.disabled).toBe(false);
      for (let i = 0; i < target.length; i++) {
        press(target[i]);
        if (i + 1 < target.length) {
          await until(() => get('tp-capture-progress-text')?.textContent.startsWith((i + 1) + ' / '), 'key ' + (i + 1));
        }
      }
      await until(() => select('[data-tp-more-results]'), 'completed drill');
      const more = select('[data-tp-more-results]');
      expect(more.open).toBe(false);
      expect(more.contains(get('tp-mistake-review-title'))).toBe(true);
      expect(more.contains(select('[data-tp-summary-next]'))).toBe(false);
      expect(select('.tp-root').textContent).not.toContain('Coach suggests');
      more.querySelector('summary').click();
      const focus = more.querySelector('[data-tp-review-key]');
      expect(focus.dataset.tpReviewKey).toBe(target[0]);
      expect(focus.textContent).toBe('Practice ' + target[0].toUpperCase());
      focus.click();
      await until(() => get('tp-drill-intro-title'), 'focused practice preview');
      expect(get('tp-drill-intro-title').textContent).toBe('Practice ' + target[0].toUpperCase());
    }, '#student=MockJay&zen=1', undefined, engine), 30000);
});

describe('Custom text editor', () => {
  const key = 'alloflow-packets-typing-state/1::north';
  const library = Array.from({ length: 5 }, (_, i) => ({
    id: 'my-' + i, text: 'Saved text ' + i, label: 'Reading ' + i, savedAt: '2026-12-20',
  }));
  const original = { customDrillLibrary: library, activeCustomDrillId: 'my-2' };
  function openEditor(engine, teacher, run) {
    return withPackets(async (w, get) => {
      const button = name => [...w.document.querySelectorAll('#typing-app-root button')].find(b => name.test(b.textContent));
      const click = async name => {
        await until(() => button(name), String(name));
        button(name).click();
      };
      await click(/Choose practice/);
      await click(/Custom Text/);
      await until(() => get('tp-custom-text'));
      const text = get('tp-custom-text');
      const input = value => {
        Object.getOwnPropertyDescriptor(w.HTMLTextAreaElement.prototype, 'value').set.call(text, value);
        text.dispatchEvent(new w.Event('input', { bubbles: true }));
      };
      const saved = () => JSON.parse(w.localStorage.getItem(key));
      await run({ w, get, text, input, click, saved });
    }, '#student=North&zen=1', w => {
      w.localStorage.setItem(key, JSON.stringify(original));
      // Supply the same context that the workspace passes into the tool.
      // A learner must never see lesson text even when the host has it.
      const render = w.StemLab.renderTool.bind(w.StemLab);
      w.StemLab.renderTool = (id, ctx) => render(id, {
        ...ctx, isTeacherMode: teacher,
        sourceText: 'Private sample.\nCafe\u0301\t red\n' + 'another word '.repeat(51),
      });
    }, engine);
  }

  it.each([tool, 'packets_runtime/' + tool])('practices once without evicting work or saving lesson material in %s', engine =>
    openEditor(engine, engine === tool, async ({ w, get, text, input, click, saved }) => {
      const once = get('tp-custom-once');
      const save = get('tp-custom-save');
      const picker = get('tp-custom-excerpt');
      expect(once.disabled).toBe(true);
      expect(save.disabled).toBe(true);
      if (engine === tool) {
        expect(picker.options.length).toBeGreaterThan(3);
        get('tp-lesson-excerpts').open = true;
        picker.value = '2';
        picker.dispatchEvent(new w.Event('change', { bubbles: true }));
        await until(() => get('tp-excerpt-preview').textContent === 'Café red');
        expect(text.value).toBe('');
        get('tp-use-excerpt').click();
        await until(() => w.document.activeElement === text);
        expect(text.value).toBe('Café red');
        expect(get('tp-custom-excerpt')).toBeNull();
      } else expect(picker).toBeNull();
      input('a    b');
      await until(() => get('tp-custom-text-count').textContent.startsWith('3 /'));
      expect(once.disabled).toBe(true);
      input('z'.repeat(501));
      await until(() => get('tp-custom-text-count').textContent.startsWith('501 /'));
      expect(once.disabled).toBe(true);
      input('  Cafe\u0301   red  ');
      await until(() => !once.disabled);
      expect(save.disabled).toBe(true);
      expect(get('tp-custom-text-status').textContent).toMatch(/still practice once/i);
      get('tp-custom-library').open = true;
      await click(/^Edit$/);
      await until(() => w.document.querySelector('[role="alertdialog"]'));
      const cancel = [...w.document.querySelectorAll('[role="alertdialog"] button')].find(b => b.textContent === 'Cancel');
      cancel.click();
      await until(() => !w.document.querySelector('[role="alertdialog"]'));
      expect(text.value).toBe('  Cafe\u0301   red  ');
      once.click();
      await click(/Start drill/);
      await until(() => get('tp-typing-capture'));
      expect(w.document.activeElement).toBe(get('tp-typing-capture'));
      expect(get('tp-target-transcript').querySelector('span').textContent).toBe('Café red');
      for (const [i, char] of Array.from('Café red').entries()) {
        get('tp-typing-capture').dispatchEvent(new w.KeyboardEvent('keydown', { key: char, bubbles: true, cancelable: true }));
        if (i < 7) await until(() => get('tp-capture-progress-text')?.textContent.startsWith((i + 1) + ' / 8'));
      }
      await until(() => saved().sessions?.length === 1);
      expect(saved()).toMatchObject(original);
      expect(saved().sessions[0]).toMatchObject({ accuracy: 100, drillId: 'custom' });
      expect(saved().sessions[0].customId).toBeUndefined();
      expect(JSON.stringify(saved())).not.toMatch(/Café red|Private sample/);
    }), 25000);

  it('updates just the selected entry even when another label has the same text', () =>
    openEditor('packets_runtime/' + tool, false, async ({ get, text, input, click, saved }) => {
      get('tp-custom-library').open = true;
      await click(/^Edit$/);
      await until(() => text.value === library[0].text);
      expect(get('tp-custom-library').open).toBe(false);
      input(library[1].text);
      await until(() => text.value === library[1].text && !get('tp-custom-save').disabled);
      get('tp-custom-save').click();
      await until(() => get('tp-drill-intro-title'));
      await until(() => saved().customDrillLibrary[0].text === library[1].text);
      expect(saved().customDrillLibrary[0]).toMatchObject({ ...library[0], text: library[1].text });
      expect(saved().customDrillLibrary.slice(1)).toEqual(library.slice(1));
    }), 20000);
});

describe('Packets assignments', () => {
  it.each([tool, 'packets_runtime/' + tool])('uses the linked text without displacing a saved passage in %s', async engine => {
    const key = 'alloflow-packets-typing-state/1::north';
    const passages = Array.from({ length: 5 }, (_, i) => ({
      id: 'saved-' + i, label: 'My drill ' + i, text: 'My old drill ' + i, savedAt: '2026-12-20',
    }));
    const original = { customDrillLibrary: passages, activeCustomDrillId: passages[2].id };
    const link = '&custom=river%20stone&customLabel=River%20words';
    const open = (fragment, initial, run) => withPackets(async (w, get) => {
      const saved = () => JSON.parse(w.localStorage.getItem(key));
      const button = re => [...w.document.querySelectorAll('button')].find(b => re.test(b.textContent));
      const click = async re => {
        await until(() => button(re), String(re));
        button(re).click();
      };
      const press = char => get('tp-typing-capture').dispatchEvent(
        new w.KeyboardEvent('keydown', { key: char, cancelable: true, bubbles: true })
      );
      const progress = n => until(() => get('tp-capture-progress-text')?.textContent.startsWith(n + ' / 11'), n + ' characters');
      const api = w.AlloPacketsTypingHost;
      for (const hash of ['#focusKeys=fj', '#custom=My%20old%20drill%203&customLabel=Changed']) {
        const next = api.applyLaunchOverrides(original, api.parseLaunchHash(hash));
        expect(next).toMatchObject(original);
      }
      await run({ saved, click, press, progress, get });
      expect(saved()).toMatchObject(original);
      return saved();
    }, '#student=North&zen=1' + fragment, w => w.localStorage.setItem(key, JSON.stringify(initial)), engine,
    // A link first commits the home screen. Wait until its assignment has opened.
    fragment ? '#tp-drill-intro-title, #tp-typing-capture' : '[data-tp-primary]');

    const paused = await open(link, original, async ({ get, saved, click, press, progress }) => {
      expect(get('tp-drill-intro-title').textContent).toContain('River words');
      expect(JSON.stringify(saved())).not.toContain('river stone');
      await click(/Start drill/);
      await progress(0);
      press('r');
      await progress(1);
      press('i');
      await progress(2);
      press('Escape');
      await click(/^Save and exit$/);
      await until(() => saved().interruptedDrill?.typed === 'ri');
    });
    expect(paused.interruptedDrill).toMatchObject({ customLabel: 'River words', target: 'river stone' });

    await open('&custom=another%20assignment', paused, async ({ click, saved }) => {
      await click(/Start drill/);
      await click(/Keep saved draft/);
      expect(saved().interruptedDrill).toEqual(paused.interruptedDrill);
    });
    await open('', paused, async ({ get, click, progress }) => {
      await click(/Resume River words/);
      await progress(2);
      expect(get('tp-target-transcript').querySelector('span').textContent).toBe('river stone');
    });
    await open(link, paused, async ({ press, click, saved, progress, get }) => {
      await progress(2);
      for (const [i, char] of [...'ver stone'].entries()) {
        press(char);
        if (i < 8) await progress(i + 3);
      }
      await until(() => saved().sessions?.length === 1);
      await click(/^Drill again$/);
      await progress(0);
      expect(get('tp-target-transcript').querySelector('span').textContent).toBe('river stone');
      expect(saved().sessions).toHaveLength(1);
      expect(saved().interruptedDrill).toBeFalsy();
    });
  }, 30000);

  it('previews the selected task, clears invalid links and never reuses hidden text', () => withPackets((w, get) => {
    const el = id => get('tp-b-' + id);
    const set = (id, value) => {
      el(id).value = value;
      el(id).dispatchEvent(new w.Event('input'));
    };
    set('autostart', 'custom');
    expect(el('copy').disabled).toBe(true);
    set('custom-label', 'River signs');
    set('custom', 'river\nstone');
    expect(el('preview-text').textContent).toContain('river');
    const assigned = w.AlloPacketsTypingHost.parseLaunchHash(new URL(el('url').value).hash);
    expect(assigned.customText).toBe('river stone');
    expect(el('preview-text').textContent).toContain(assigned.customText);
    expect(el('download-packet').disabled).toBe(false);
    set('autostart', 'benchmark');
    expect(el('url').value).not.toMatch(/river|stone/i);
    expect(el('download-packet').disabled).toBe(true);
    set('autostart', 'focus-keys');
    expect(el('url').value).toBe('');
    expect(el('copy').disabled).toBe(true);
    set('focus-keys', 'f j');
    expect(el('url').value).toContain('focusKeys=');
    expect(el('preview-text').textContent).toMatch(/f.*j|j.*f/i);
    expect(el('download-packet').disabled).toBe(false);
    expect(el('preview-included').textContent).toMatch(/Included in this link/i);
    expect(el('preview-included').textContent).toMatch(/selected keys \(F, J\)/i);
    set('autostart', 'custom');
    const longText = 'river stone '.repeat(50).trim();
    set('custom', longText);
    expect(el('preview-included').textContent).toMatch(/shortened from \d+ to 500 characters/i);
  }));

  it('freezes results at completion, omits paused time and resets for retry on all seven layouts', () => withPackets(async w => {
    const api = w.AlloPacketsTypingHost;
    for (const layout of ['qwerty-us', 'dvorak', 'colemak', 'dvorak-left', 'dvorak-right', 'azerty-fr', 'qwertz-de']) {
      const html = api.buildStandaloneTakeHomeTypingHtml({
        layout, text: 'Hi,\nOk', student: 'Learner', title: 'River signs', hideSpeed: true, wpmGoal: 5, accGoal: 70,
      });
      const { window: win } = new JSDOM(html, { runScripts: 'dangerously', pretendToBeVisual: true });
      try {
        const get = id => win.document.getElementById(id);
        const type = key => get('prompt').dispatchEvent(new win.KeyboardEvent('keydown', { key, cancelable: true, bubbles: true }));
        let now = 1600000000000;
        let blob;
        win.Date.now = () => now;
        win.URL.createObjectURL = b => { blob = b; return 'blob:test'; };
        win.HTMLAnchorElement.prototype.click = () => {};
        expect(win.document.querySelectorAll('.k').length, layout).toBeGreaterThan(20);
        expect(get('h-wpm').hidden).toBe(true);
        expect(get('h-acc').hidden).toBe(true);
        expect(get('h-acc').textContent).toBe('');
        type('H');
        now += 1000;
        type('f');
        now += 1000;
        get('pause-btn').click();
        now += 12000;
        type('p');
        get('pause-btn').click();
        for (const key of ['i', ',', 'Enter', 'O', 'k']) { now += 1000; type(key); }
        const qr = JSON.parse(get('qr-code-out').value);
        now += 36000;
        get('save-btn').click();
        const file = new win.FileReader();
        const saved = await new Promise((resolve, reject) => {
          file.onload = () => resolve(JSON.parse(file.result));
          file.onerror = reject;
          file.readAsText(blob);
        });
        expect(qr).toMatchObject({ w: 10, sec: 7, chars: 6, errors: 1, a: 86, err: { i: 1 }, sk: [] });
        expect(saved.sessions[0]).toMatchObject({
          date: qr.d, wpm: qr.w, accuracyPct: qr.a, durationSec: qr.sec, charsTyped: qr.chars, errors: qr.errors, pausedSec: 12,
        });
        expect(get('h-wpm').textContent).toBe(qr.w + ' WPM');
        get('retry-btn').click();
        expect(get('qr-code-out').value).toBe('');
        expect(get('h-acc').hidden).toBe(true);
        expect(get('goal-badge').textContent).not.toContain('reached');
      } finally { win.close(); }
    }
  }), 15000);
});

describe('Finding progress and supports', () => {
  const key = 'alloflow-packets-typing-state/1::north';
  const visit = { date: '2026-11-01', drillId: 'lesson', drillName: 'Lesson Path', wpm: 13, accuracy: 92, durationSec: 30, errors: 2 };

  it.each([tool, 'packets_runtime/' + tool])('keeps sessions with the same date separate and exports the visible selection in %s', engine => {
    const state = { studentName: 'North', sessions: [
      { ...visit, note: 'First note' },
      { ...visit, wpm: 17, accuracy: 94, note: 'Second note' },
      { ...visit, drillId: 'benchmark', drillName: 'Benchmark', wpm: 25, probe: { band: '4-5', formId: 'g45-a' } },
      { ...visit, drillId: 'custom', drillName: 'Custom', wpm: 177, measurementComparable: false, note: 'Other task', date: '2026-11-02' },
    ] };
    return withPackets(async (w, get) => {
      const find = s => w.document.querySelector(s);
      const all = s => [...w.document.querySelectorAll(s)];
      const panel = id => find('[data-tp-progress-panel="' + id + '"]');
      const open = async id => {
        await until(() => panel(id));
        if (!panel(id).open) panel(id).querySelector('summary').click();
        await until(() => panel(id).children.length > 1);
      };
      const setFilter = (name, value) => {
        const field = get('tp-filter-' + name);
        Object.getOwnPropertyDescriptor(Object.getPrototypeOf(field), 'value').set.call(field, value);
        field.dispatchEvent(new w.Event('change', { bubbles: true }));
      };
      const bar = n => find('[data-session-index="' + n + '"]');
      const note = () => get('tp-session-note');
      all('[data-tp-home] button').find(b => b.textContent === 'My progress').click();
      await until(() => panel('history'));
      expect(find('[data-tp-progress-overview]').textContent).toContain('Practice only');
      expect(find('.tp-session-bar')).toBeNull();
      expect(get('tp-generated-progress-report')).toBeNull();
      await open('filter');
      expect(all('#tp-filter-drill option').map(el => el.value).sort()).toEqual(['', 'benchmark', 'custom', 'lesson']);
      setFilter('drill', 'lesson');
      await open('reports');
      await open('history');
      const report = get('tp-generated-progress-report');
      expect(report.value).toContain('Lesson Path');
      expect(report.value).not.toContain('Other task');
      expect(all('.tp-session-bar')).toHaveLength(2);
      expect(all('.tp-history-item')).toHaveLength(2);
      expect(find('.tp-history-item').textContent).toContain(new w.Date(2026, 10, 1).toLocaleDateString());

      bar(0).click();
      await until(note);
      expect(note().value).toBe('First note');
      note().focus();
      note().value = 'Edited first note';
      note().blur();
      await until(() => JSON.parse(w.localStorage.getItem(key)).sessions[0].note === 'Edited first note');
      bar(1).click();
      await until(() => note()?.value === 'Second note');
      all('button').find(el => el.textContent.includes('Compare') && el.hasAttribute('aria-pressed')).click();
      await until(() => !note());
      bar(0).click();
      await until(() => bar(0).getAttribute('aria-pressed') === 'true');
      expect(bar(1).getAttribute('aria-pressed')).toBe('false');
      bar(1).click();
      await until(() => get('tp-session-comparison-title'));
      const cells = all('.tp-progress-comparison td').map(el => el.textContent);
      expect(cells).toEqual(expect.arrayContaining(['13', '17', '+4', '+2 pp']));

      setFilter('drill', 'benchmark');
      await until(() => !get('tp-session-comparison-title') && all('.tp-session-bar').length === 1);
      setFilter('start', '2026-11-03');
      await until(() => get('tp-filter-empty-title'));
      setFilter('end', visit.date);
      await until(() => get('tp-filter-range-error'));
      expect(get('tp-generated-progress-report')).toBeNull();
      setFilter('start', visit.date);
      await open('reports');
      await open('history');
      expect(all('.tp-history-item')).toHaveLength(1);
      expect(get('tp-generated-progress-report').value).not.toContain('Edited first note');
      setFilter('end', '2026-11-02');
      await until(() => get('tp-filter-end').value === '2026-11-02');
      setFilter('drill', 'custom');
      await until(() => find('.tp-history-item')?.textContent.includes('Practice only'));
      expect(find('.tp-history-item').textContent).not.toContain('177');
    }, '#student=North&zen=1', w => w.localStorage.setItem(key, JSON.stringify(state)), engine);
  }, 45000);

  it('returns keyboard focus to each settings group, preserves the link and applies support changes', () =>
    withPackets(async (w, get) => {
      const find = s => w.document.querySelector(s);
      const button = label => [...w.document.querySelectorAll('.tp-root button')].find(el => el.textContent === label);
      const url = w.location.href;
      button('Supports').click();
      await until(() => button('All settings and supports'));
      button('All settings and supports').click();
      await until(() => find('.tp-settings-nav'));
      expect(w.document.querySelectorAll('[data-tp-settings-group]')).toHaveLength(10);
      expect(find('.tp-root input[type="file"]')).toBeNull();
      for (const group of ['toggles', 'reading', 'motor', 'feedback', 'appearance', 'sample-len', 'student', 'presets', 'clinician', 'profile']) {
        const id = 'tp-s-' + group;
        get('return-' + id).click();
        await until(() => get(id) && w.document.activeElement === get(id), group);
        expect(find('.tp-settings-nav')).toBeNull();
        expect(w.location.href).toBe(url);
        const section = get(id).closest('section');
        expect(section.querySelector('button,input,select,textarea')).toBeTruthy();
        if (group === 'toggles') {
          const toggle = section.querySelector('[role="switch"]');
          const before = toggle.getAttribute('aria-checked');
          toggle.focus();
          toggle.click();
          await until(() => toggle.getAttribute('aria-checked') !== before);
          expect(w.document.activeElement === toggle).toBe(true);
        }
        find('[data-tp-all-settings]').click();
        await until(() => get('return-' + id) && w.document.activeElement === get('return-' + id));
      }
      find('.tp-root [aria-label="Back to menu"]').click();
      await until(() => find('[data-tp-primary]'));
      expect(w.location.href).toBe(url);
    }, '#student=North&zen=1'), 45000);
});

describe('Reusable supports and private backups', () => {
  it.each([tool, 'packets_runtime/' + tool])('keeps support changes visible and reverses each preset without changing other supports in %s', engine =>
    withPackets(async (w, get) => {
      const find = q => w.document.querySelector(q);
      const button = name => Array.from(w.document.querySelectorAll('button')).find(el => el.textContent.trim() === name);
      const active = label => Array.from(w.document.querySelectorAll('.tp-toggle-switch'))
        .find(el => get(el.getAttribute('aria-labelledby')).textContent === label);
      const visible = label => active(label)?.getAttribute('aria-checked') === 'true';
      const saved = () => JSON.parse(w.localStorage.getItem('alloflow-packets-typing-state/1::north')).accommodations;
      const open = async id => {
        get('return-tp-s-' + id).click();
        await until(() => get('tp-s-' + id) && get('tp-s-' + id) === w.document.activeElement);
      };
      const goBack = async () => {
        find('[data-tp-all-settings]').click();
        await until(() => find('.tp-settings-nav'));
      };
      const press = async (el, changed) => {
        el.focus();
        el.click();
        await until(changed, el.textContent);
        expect(w.document.activeElement === el).toBe(true);
        expect(get('tp-toast-region')?.textContent || '').toBe('');
      };
      button('Supports').click();
      await until(() => button('All settings and supports'));
      button('All settings and supports').click();
      await until(() => find('.tp-settings-nav'));
      await open('toggles');
      const keyboard = 'On-screen keyboard';
      const large = 'Bigger text and keys';
      const hand = 'Finger guide';
      expect(visible(keyboard) && visible(hand) && !visible(large)).toBe(true);
      await press(active(keyboard), () => !visible(keyboard) && !active(hand));
      await press(active(large), () => visible(keyboard) && visible(large) && visible(hand));
      await press(active(keyboard), () => !visible(keyboard) && !visible(large) && !active(hand));
      await press(active(keyboard), () => visible(hand));
      await press(active(hand), () => !visible(hand));
      await goBack();
      await open('appearance');
      await press(active('Reduce motion'), () => saved().reducedMotion);
      await goBack();
      await open('presets');
      const before = saved();
      const presets = Array.from(w.document.querySelectorAll('[data-tp-preset]'));
      expect(presets).toHaveLength(5);
      for (const preset of presets) {
        expect(get(preset.getAttribute('aria-describedby')).textContent).toBeTruthy();
        await press(preset, () => preset.textContent.includes('Undo'));
        expect(saved().reducedMotion).toBe(true);
        await press(preset, () => preset.textContent.includes('Apply'));
        expect(saved()).toEqual(before);
      }
      await press(presets[2], () => presets[2].textContent.includes('Undo'));
      const first = saved();
      await press(presets[4], () => presets[4].textContent.includes('Undo'));
      await press(presets[4], () => presets[4].textContent.includes('Apply'));
      expect(saved()).toEqual(first);
      await goBack();
      await open('presets');
      expect(find('[data-tp-preset="motor-planning"]').textContent).not.toContain('Undo');
      await goBack();
      await open('profile');
      expect(get('tp-toast-region')?.textContent || '').toBe('');
    }, '#student=North&zen=1', () => {}, engine), 45000);

  it.each([tool, 'packets_runtime/' + tool])('exports only chosen settings, validates imports and ignores a late picker in %s', async engine => {
    const id = 'alloflow-packets-typing-state/1::north';
    const initial = {
      studentName: 'North', iepGoal: { targetWpm: 35, notes: 'private goal text' },
      passagePrefs: { topic: 'my own topic', gradeLevel: '2-3', difficulty: 'stretch', language: 'fr', length: 'long' },
      sessions: [{ date: '2027-01-01T14:00:00', drillId: 'home-row', note: 'student work', measurementComparable: false }],
      accommodations: { unknownPrivate: 'private extra field', highContrast: false },
    };
    await withPackets(async (w, get) => {
      const find = q => w.document.querySelector(q);
      const button = name => Array.from(w.document.querySelectorAll('button')).find(el => el.textContent.includes(name));
      const saved = () => JSON.parse(w.localStorage.getItem(id));
      const select = async name => { await until(() => button(name), name); button(name).click(); };
      const notice = text => until(() => find('[data-tp-file-notice="settings"]')?.textContent.includes(text), text);
      const readBlob = blob => new Promise((resolve, reject) => {
        const reader = new w.FileReader();
        reader.onload = () => resolve(JSON.parse(reader.result));
        reader.onerror = reject;
        reader.readAsText(blob);
      });
      let file, name, input;
      let clipboard = 0;
      w.URL.createObjectURL = blob => { file = blob; return 'blob:example'; };
      w.URL.revokeObjectURL = () => {};
      w.HTMLAnchorElement.prototype.click = function() { name = this.download; };
      w.HTMLInputElement.prototype.click = function() {
        if (this.type === 'file') input = this;
        else w.HTMLElement.prototype.click.call(this);
      };
      Object.defineProperty(w.navigator, 'clipboard', { value: { writeText: async () => { clipboard++; } } });
      const send = data => {
        Object.defineProperty(input, 'files', { value: [new w.File([JSON.stringify(data)], 'profile.json')] });
        input.dispatchEvent(new w.Event('change'));
      };
      await select('Supports');
      await select('All settings and supports');
      await until(() => get('return-tp-s-profile'));
      get('return-tp-s-profile').click();
      await until(() => get('tp-s-profile'));
      const goal = find('[data-tp-profile-goal]');
      expect(goal.checked).toBe(false);
      await select('Export profile');
      const basic = await readBlob(file);
      expect(name + JSON.stringify(basic)).not.toMatch(/north|goal|own topic|student work|private extra|studentName|sessions|topic/i);
      expect(basic.passagePrefs.language).toBe('fr');
      expect(basic.keyboardLayout).toBe('qwerty-us');
      expect(basic.drillLanguage).toBe('auto');
      goal.click();
      await until(() => goal.checked);
      await select('Export profile');
      const withGoal = await readBlob(file);
      expect(withGoal.iepGoal.notes).toBe(initial.iepGoal.notes);
      expect(withGoal.studentName).toBeUndefined();
      await until(() => !goal.checked);
      await select('Export profile');
      expect(await readBlob(file)).toEqual(expect.not.objectContaining({ iepGoal: expect.anything() }));
      await select('Import profile');
      send({ _format: basic._format, _version: 2, accommodations: {} });
      await notice('Choose an exported profile');
      expect(find('[role="alertdialog"]')).toBeNull();
      await select('Import profile');
      send({ ...basic, accommodations: { showKeyboard: [] } });
      await notice('Could not use');
      expect(find('[role="alertdialog"]')).toBeNull();
      const legacy = { ...basic, studentName: 'South', iepGoal: { notes: 'new goal' },
        accommodations: { showKeyboard: true, highContrast: true }, passagePrefs: { topic: 'other topic', length: 'short' } };
      await select('Import profile');
      send(legacy);
      await until(() => find('[role="alertdialog"]'));
      expect(find('[role="alertdialog"]').textContent).toContain('also replaces');
      expect(saved().iepGoal.notes).toBe(initial.iepGoal.notes);
      await select('Apply profile');
      await until(() => saved().iepGoal.notes === 'new goal');
      expect(saved().studentName).toBe('North');
      expect(saved().passagePrefs).toMatchObject({ topic: 'my own topic', length: 'short' });
      expect(saved().sessions[0].note).toBe('student work');
      expect(saved().accommodations.highContrast).toBe(true);
      expect(goal.checked).toBe(false);
      await select('Import profile');
      send(basic);
      await until(() => find('[role="alertdialog"]'));
      expect(find('[role="alertdialog"]').textContent).not.toContain('also replaces');
      await select('Apply profile');
      await until(() => !saved().accommodations.highContrast);
      expect(saved().iepGoal.notes).toBe('new goal');
      w.URL.createObjectURL = () => { throw new Error('blocked'); };
      await select('Export profile');
      await notice('Could not save');
      expect(clipboard).toBe(0);
      await select('Import profile');
      find('[data-tp-all-settings]').click();
      await until(() => find('.tp-settings-nav'));
      send(legacy);
      await new Promise(resolve => setTimeout(resolve, 100));
      expect(find('[role="alertdialog"]')).toBeNull();
      expect(saved().accommodations.highContrast).toBe(false);
    }, '#student=North&zen=1', w => w.localStorage.setItem(id, JSON.stringify(initial)), engine);
  }, 45000);
});

describe('Practice links and the reading controls', () => {
  it.each([
    ['en', 'Teacher tools', 'Reading comfort'],
    ['es', 'Docentes', 'Comodidad de lectura'],
    ['fr', 'Enseignants', 'Confort de lecture'],
    ['de', 'Lehrkräfte', 'Lesekomfort'],
  ])('shows the %s menu without changing the device reading language', (lang, title, reading) =>
    withPackets(async (w, get) => {
      const prefs = w.AlloPacketUdl;
      const key = prefs.STORAGE_KEY;
      const bar = get('udl-comfort-bar');
      const select = get('udl-comfort-lang');
      const toggle = bar.querySelector('[data-udl-toggle="spacing"]');
      expect(get('tp-teacher-title').textContent).toBe(title);
      expect(get('tp-teacher-title').closest('summary').lang).toBe(lang);
      expect(bar.querySelector('.udl-comfort-title').textContent).toBe(reading);
      expect(bar.lang).toBe(lang);
      expect(select.value).toBe(lang);
      expect(w.localStorage.getItem(key)).toBeNull();
      toggle.click();
      expect(select.value).toBe(lang);
      expect(JSON.parse(w.localStorage.getItem(key)).lang).toBe('en');
      select.value = 'ar';
      select.dispatchEvent(new w.Event('change', { bubbles: true }));
      expect(bar.dir).toBe('rtl');
      expect(bar.lang).toBe('ar');
      expect(select.value).toBe('ar');
      expect(bar.querySelector('.udl-comfort-title').textContent).toBe(prefs.getI18n('ar').summary);
      expect(select.querySelector('[data-tp-lesson-language]')).toBeNull();
      toggle.click();
      expect(JSON.parse(w.localStorage.getItem(key)).lang).toBe('ar');
      expect(bar.lang).toBe('ar');
      select.value = 'en';
      select.dispatchEvent(new w.Event('change', { bubbles: true }));
      expect(select.value).toBe('en');
      expect(bar.lang).toBe('en');
    }, '#student=North&lang=' + lang), 30000);

  it('keeps a saved reading language even when the assignment uses a different menu language', () =>
    withPackets(async (w, get) => {
      expect(get('tp-teacher-title').textContent).toBe('Lehrkräfte');
      expect(get('udl-comfort-bar').lang).toBe('fr');
      expect(get('udl-comfort-lang').value).toBe('fr');
    }, '#student=North&lang=de', w => w.AlloPacketUdl.setLang('fr')), 30000);
});

describe('Assistive and physical input in one drill', () => {
  it.each([tool, 'packets_runtime/' + tool])('keeps composition and help separate across resume in %s', engine =>
    withPackets(async (w, get) => {
      const doc = w.document;
      const primary = () => doc.querySelector('[data-tp-primary]');
      const saved = () => JSON.parse(w.localStorage.getItem('alloflow-packets-typing-state/1::north') || '{}');
      const waitForCount = n => until(
        () => get('tp-capture-progress-text')?.textContent.startsWith(n + ' / '), 'character ' + n
      );
      primary().click();
      await until(() => get('tp-typing-capture'));
      let field = get('tp-typing-capture');
      const target = get('tp-target-transcript').querySelector('span').textContent;
      const paste = () => field.dispatchEvent(new w.Event('paste', { bubbles: true, cancelable: true }));
      const press = (key, opts) => field.dispatchEvent(new w.KeyboardEvent('keydown', {
        key, bubbles: true, cancelable: true, ...opts,
      }));
      const edit = (inputType, text, isComposing = false) => {
        const event = { bubbles: true, cancelable: true, data: text, inputType, isComposing };
        field.dispatchEvent(new w.InputEvent('beforeinput', event));
        field.value = text;
        field.dispatchEvent(new w.InputEvent('input', event));
      };

      // An empty paste must not contaminate a later keystroke. A real paste
      // can still arrive as plain insertText, even after a dead key.
      paste();
      await new Promise(resolve => setTimeout(resolve, 30));
      edit('insertText', target[0]);
      await waitForCount(1);
      press('Dead');
      paste();
      edit('insertText', target[1]);
      await waitForCount(2);
      edit('insertReplacementText', target.slice(2, 5));
      await waitForCount(5);

      const composed = target.slice(5, 7);
      field.dispatchEvent(new w.CompositionEvent('compositionstart', { bubbles: true }));
      edit('insertCompositionText', composed, true);
      field.dispatchEvent(new w.CompositionEvent('compositionend', { bubbles: true, data: composed }));
      edit('insertText', composed); // Browser echoes the same composition once.
      await waitForCount(7);
      edit('insertFromDictation', target.slice(7, 9));
      await waitForCount(9);
      press('Escape');
      const save = () => [...doc.querySelectorAll('[role="alertdialog"] button')]
        .find(button => button.textContent.includes('Save and exit'));
      await until(save);
      save().click();
      await until(() => primary() && saved().interruptedDrill);
      const draft = saved().interruptedDrill;
      expect(draft.typed).toBe(target.slice(0, 9));
      expect(saved().sessions || []).toHaveLength(0);
      expect(draft.inputMethods).toEqual({ 'text-input': 1, keyboard: 0, paste: 1, batch: 1, ime: 1, dictation: 1 });
      expect(draft.inputGraphemes).toEqual({ 'text-input': 1, keyboard: 0, paste: 1, batch: 3, ime: 2, dictation: 2 });

      primary().click();
      await waitForCount(9);
      field = get('tp-typing-capture');
      const code = 'Key' + target[9].toUpperCase();
      press(target[9], { code });
      await waitForCount(10);
      press(target[9], { code, repeat: true });
      await new Promise(resolve => setTimeout(resolve, 35));
      expect(get('tp-capture-progress-text').textContent).toMatch(/^10 \/ /);
      for (let i = 10; i < target.length; i += 1) {
        press(target[i]);
        if (i + 1 < target.length) await waitForCount(i + 1);
      }
      await until(() => saved().sessions?.length === 1);
      const result = saved().sessions[0];
      expect(result.measurementComparable).toBe(false);
      expect(result.measurementExclusionReasons).toEqual(['paste', 'dictation', 'batch']);
      expect(result.inputEventCounts).toEqual({ ...draft.inputMethods, keyboard: target.length - 9 });
      expect(result.inputGraphemeCounts).toEqual({ ...draft.inputGraphemes, keyboard: target.length - 9 });
    }, '#student=North&zen=1', () => {}, engine), 60000);
});

describe('Returning to assigned text', () => {
  it.each([tool, 'packets_runtime/' + tool])('keeps the link available through settings until one real finish in %s', engine =>
    withPackets(async (w, get) => {
      const primary = () => w.document.querySelector('[data-tp-primary]');
      const button = text => [...w.document.querySelectorAll('.tp-root button')].find(b => b.textContent.includes(text));
      const saved = () => JSON.parse(w.localStorage.getItem('alloflow-packets-typing-state/1::north'));
      const menu = async () => {
        await until(() => button('Menu'));
        button('Menu').click();
        await until(primary);
      };
      expect(get('tp-drill-intro-title').textContent).toBe('River words');
      await menu();
      expect(primary().textContent).toBe('Open assignment');
      button('Supports').click();
      await until(() => button('All settings and supports'));
      button('All settings and supports').click();
      await until(() => get('return-tp-s-reading'));
      await menu();
      expect(primary().textContent).toBe('Open assignment');
      button('My progress').click();
      await until(() => w.document.querySelector('[data-tp-origin="progress"]'));
      expect(primary().textContent).toBe('Open assignment');
      primary().click();
      await until(() => button('Start drill'));
      button('Start drill').click();
      await until(() => get('tp-typing-capture'));
      const target = get('tp-target-transcript').querySelector('span').textContent;
      expect(target).toBe('river');
      for (let i = 0; i < target.length; i += 1) {
        get('tp-typing-capture').dispatchEvent(new w.KeyboardEvent('keydown', {
          key: target[i], cancelable: true, bubbles: true,
        }));
        if (i + 1 < target.length) await until(() => get('tp-capture-progress-text').textContent.startsWith((i + 1) + ' / '));
      }
      await until(() => saved().sessions?.length === 1);
      await menu();
      expect(primary().textContent).toContain('F and J');
      expect(button('Open assignment')).toBeUndefined();
      expect(saved().sessions).toHaveLength(1);
      expect(JSON.stringify(saved())).not.toContain('river');
    }, '#student=North&custom=river&customLabel=River%20words&zen=1', () => {}, engine, '#tp-drill-intro-title'), 45000);
});

describe('Listen and type', () => {
  // The voice is synthetic. No browser, service or operating system reads the passage.
  const listen = (options, test, engine) => {
    const calls = [];
    return withPackets(async (w, get) => {
      const q = selector => w.document.querySelector(selector);
      const start = [...w.document.querySelectorAll('.tp-root button')].find(b => b.textContent.includes('Start drill'));
      start.click();
      const input = () => get('tp-typing-capture');
      const current = () => q('.tp-current-char')?.textContent;
      const status = () => q('[data-tp-voice-recovery]')?.getAttribute('data-tp-voice-recovery');
      const press = key => input().dispatchEvent(new w.KeyboardEvent('keydown', { key, cancelable: true, bubbles: true }));
      await until(input);
      await test({ w, get, q, calls, current, status, press, voice: get('tp-host-tts-btn') });
    }, '#student=North&custom=space%20cat&dictation=1' + (options.off ? '&tts=0' : ''), w => {
      if (options.quiet) w.AlloPacketUdl.setPref('srQuiet', true);
      if (options.muted) w.__alloGlobalMuted = true;
      if (options.missing) return;
      w.SpeechSynthesisUtterance = class { constructor(text) { this.text = text; } };
      w.speechSynthesis = {
        cancel() {},
        speak(utterance) { calls.push(utterance); },
      };
    }, engine, '#tp-drill-intro-title');
  };

  it.each(['off', 'quiet', 'missing', 'muted'])('reveals the spelling without automatic or shortcut speech when %s', mode =>
    listen({ [mode]: true }, async ({ status, current, press, calls, voice }) => {
      await until(() => status() === (mode === 'missing' ? 'unavailable' : mode));
      expect(current()).toBe('s');
      press('F3');
      if (mode === 'missing' || mode === 'quiet') voice.click();
      press('s');
      await until(() => current() === 'p');
      expect(calls).toHaveLength(0);
      if (mode !== 'muted') expect(voice.getAttribute('aria-pressed')).toBe('false');
    }), 30000);

  it.each([tool, 'packets_runtime/' + tool])('handles a failed voice, a retry, quiet mode and late playback in %s', engine =>
    listen({}, async ({ w, q, calls, current, status, press, voice }) => {
      await until(() => calls.length === 1);
      expect(calls[0].text).toBe('space'); // A real word, distinct from the space between words.
      expect(current()).toBe('•');
      const activeKey = () => q('.tp-visual-keyboard .tp-key-active');
      expect(q('.tp-visual-keyboard')).toBeTruthy();
      expect(activeKey()).toBeNull();
      expect(q('#tp-current-key-cue').textContent).toContain('Listen');
      calls[0].onerror();
      await until(() => status() === 'retry');
      expect(current()).toBe('s');
      q('[data-tp-voice-recovery] button').click();
      await until(() => calls.length === 2);
      calls[1].onend();
      await until(() => current() === '•');
      expect(calls).toHaveLength(2);
      press('F1');
      await until(() => current() === 's');
      expect(activeKey()?.textContent.toLowerCase()).toContain('s');
      expect(q('.tp-capture-shell').textContent).not.toContain('cat');
      press('F1');
      await until(() => current() === '•');
      expect(activeKey()).toBeNull();
      press('F3');
      await until(() => calls.length === 3);
      w.AlloPacketUdl.setPref('srQuiet', true);
      await until(() => status() === 'quiet');
      calls[2].onend();
      press('F3');
      expect(current()).toBe('s');
      w.AlloPacketUdl.setPref('srQuiet', false);
      await until(() => status() === 'off');
      expect(calls).toHaveLength(3);
      expect(voice.getAttribute('aria-pressed')).toBe('false');
      q('[data-tp-voice-recovery] button').click();
      await until(() => calls.length === 4);
      voice.click();
      await until(() => status() === 'off');
      calls[3].onerror();
      press('F3');
      expect(current()).toBe('s');
      expect(calls).toHaveLength(4);
    }, engine), 30000);

  it('lets the learner hide automatic help and keeps the next word a listening task', () =>
    listen({}, async ({ q, current, press, calls }) => {
      await until(() => calls.length === 1);
      calls[0].onend();
      const reveal = () => q('[aria-keyshortcuts="F1"]');
      press('z');
      await until(() => q('#tp-mistake-feedback'));
      press('z');
      await until(() => current() === 's');
      expect(reveal().getAttribute('aria-pressed')).toBe('true');
      expect(reveal().textContent).toContain('Hide letters');
      expect(q('.tp-capture-shell').textContent).not.toContain('cat');
      reveal().click();
      await until(() => current() === '•');
      expect(q('.tp-visual-keyboard .tp-key-active')).toBeNull();
      expect(reveal().getAttribute('aria-pressed')).toBe('false');
      press('F1');
      await until(() => current() === 's');
      for (const [key, next] of [['s','p'], ['p','a'], ['a','c'], ['c','e'], ['e','·']]) {
        press(key);
        await until(() => current() === next);
      }
      expect(reveal().disabled).toBe(true);
      press(' ');
      await until(() => calls.length === 2);
      expect(calls[1].text).toBe('cat');
      expect(current()).toBe('•');
      expect(q('.tp-visual-keyboard .tp-key-active')).toBeNull();
      calls[1].onend();
    }), 30000);

  it('returns to visible letters if the voice never fires a callback', () =>
    listen({}, async ({ status, current, calls }) => {
      await until(() => status() === 'retry', 'voice timeout');
      expect(current()).toBe('s');
      expect(calls).toHaveLength(1);
      calls[0].onend();
      await new Promise(resolve => setTimeout(resolve, 30));
      expect(current()).toBe('s');
    }), 30000);

  it('drops a pending voice and assignment on a shared-device learner switch', () =>
    listen({}, async ({ get, q, calls, voice }) => {
      await until(() => calls.length === 1);
      get('tp-host-switch-btn').click();
      get('tp-switch-input').value = 'South';
      get('tp-switch-confirm').click();
      await until(() => q('[data-tp-primary]'));
      expect(voice.getAttribute('aria-pressed')).toBe('false');
      calls[0].onerror();
      expect(q('[data-tp-primary]').textContent).toContain('F and J');
      expect(q('[data-tp-voice-recovery]')).toBeNull();
      expect(q('.tp-root').textContent).not.toContain('space cat');
    }), 30000);
});

describe('Focused practice from progress', () => {
  it.each([
    [tool, '[data-tp-practice-key="q"]', 'Q'],
    ['packets_runtime/' + tool, '[data-tp-practice-group]', 'Q, A, Z'],
  ])('opens the selected keys without replacing a saved passage in %s', (engine, selector, wanted) => {
    const id = 'alloflow-packets-typing-state/1::north';
    const passages = Array.from({length: 5}, (_, n) => ({
      id: 'cd-' + n, label: 'Text ' + n, text: 'Passage to keep ' + n, savedAt: '2026-11-01T00:00:00Z',
    }));
    const state = {
      studentName: 'North', customDrillLibrary: passages, activeCustomDrillId: passages[2].id,
      keyStats: { keys: { a: { attempts: 10, errors: 4 }, j: { attempts: 20, errors: 0 } } },
      probeBand: '4-5', sessions: [
        { date: '2026-12-28T10:00:00Z', drillId: 'benchmark', netWpm: 26, wpm: 29, accuracy: 94, durationSec: 108, probe: { band: '4-5', formId: 'g45-a' } },
      ],
    };
    return withPackets(async (w, get) => {
      const find = s => w.document.querySelector(s);
      [...find('[data-tp-home]').querySelectorAll('button')].find(b => b.textContent === 'My progress').click();
      await until(() => find('[data-tp-progress-panel="keys"]'));
      find('[data-tp-progress-panel="keys"] > summary').click();
      find('[data-tp-progress-panel="checks"] > summary').click();
      await until(() => find(selector) && find('[data-tp-proficiency-badge]'));
      const label = find('[data-tp-proficiency-badge]');
      expect(label.closest('section').querySelector('h3').id).toBe('tp-probe-title');
      expect(label.textContent).toContain('Proficient · 1 check · 26 net WPM');
      expect(find('[data-tp-finger-mastery]').textContent).not.toContain('Proficient');
      find(selector).click();
      await until(() => get('tp-drill-intro-title'));
      expect(get('tp-drill-intro-title').textContent).toBe('Practice ' + wanted);
      const begin = [...find('.tp-root').querySelectorAll('button')].find(b => b.textContent.includes('Start drill'));
      begin.click();
      await until(() => get('tp-typing-capture'));
      const target = get('tp-target-transcript').querySelector('span').textContent;
      for (const key of wanted.toLowerCase().split(', ')) {
        expect(target.slice(0, 12)).toContain(key);
      }
      await until(() => JSON.parse(w.localStorage.getItem(id)).currentDrill === 'focus-errors');
      const saved = JSON.parse(w.localStorage.getItem(id));
      expect(saved.activeCustomDrillId).toBe(passages[2].id);
      expect(saved.customDrillLibrary.map(x => x.text)).toEqual(passages.map(x => x.text));
    }, '#student=North&zen=1', w => w.localStorage.setItem(id, JSON.stringify(state)), engine);
  }, 30000);
});

describe('Translated learner prompts', () => {
  it('keeps packets_runtime/stem_lab/stem_tool_typingpractice.js byte-identical to stem_lab/stem_tool_typingpractice.js', () => {
    expect(read('packets_runtime/' + tool)).toBe(read(tool));
  });

  it('ships each directly translated engine label offline in all three Packets languages', () => {
    const { derive, languageInputs } = requireFromHere('../dev-tools/build_packets_typing_labels.cjs');
    const source = read('packets-typing.js');
    const inputs = languageInputs();
    expect(derive(source, inputs).content === source, 'Run build_packets_typing_labels.cjs --write').toBe(true);
    const start = source.indexOf('  var TYPING_ES_DICTIONARY =');
    const end = source.indexOf('  // Hard-lock AI policy', start);
    expect(start).toBeGreaterThan(-1);
    expect(end).toBeGreaterThan(start);
    const translate = vm.runInNewContext(source.slice(start, end) + '\ntranslateTypingChrome;', {});
    const ids = [...new Set([...inputs.engine.matchAll(/__alloT(?:PT)?\(\s*['"]stem\.typingpractice\.(\w+)['"]/g)].map(m => m[1]))];
    expect(ids.length).toBeGreaterThan(900);
    const missing = [];
    for (const id of ids) {
      for (const lang of ['es', 'fr', 'de']) {
        const text = translate('stem.typingpractice.' + id, '', lang);
        if (typeof text !== 'string' || !text.trim()) missing.push(lang + ' ' + id);
      }
    }
    expect(missing).toEqual([]);
  });

  it('uses registered strings and the same placeholders for the core learner actions', () => {
    const en = JSON.parse(read('i18n_src/en/stem/typingpractice.json')).typingpractice;
    const keys = ['home_start', 'home_resume', 'home_supports', 'review_more', 'review_one', 'active_draft',
      'custom_title', 'custom_excerpt', 'custom_try', 'custom_once', 'custom_limit', 'custom_local', 'custom_update',
      'a11y_edit_custom_drill', 'a11y_delete_custom_drill', 'a11y_copy_student_link_for',
      'draft_tab', 'cue_retry', 'cue_space', 'check_recent', 'capture_paused', 'spoken_position',
      'spoken_finger', 'finger_T', 'finger_RI', 'lesson_report', 'layout_accuracy', 'support_context',
      'save_conflict', 'backup_action', 'backup_created', 'backup_failed', 'backup_pick', 'backup_size'];
    const params = value => (value.match(/\{\w+\}/g) || []).sort();
    for (const slug of ['spanish_latin_america', 'spanish_castilian', 'french', 'french_canadian', 'german']) {
      const strings = requireFromHere('../dev-tools/i18n/lang_pack_io.cjs').readLangStemSubtree(slug, 'typingpractice');
      for (const key of keys) {
        expect(en[key]).toBeTruthy();
        expect(strings[key], slug + ' ' + key).toBeTruthy();
        expect(params(strings[key])).toEqual(params(en[key]));
      }
    }
  });
});

describe('The evidence behind a benchmark rating', () => {
  const check = (day, netWpm, accuracy, extra = {}) => ({
    date: new Date(Date.UTC(2026, 10, day, 10)).toISOString(), drillId: 'benchmark',
    probe: { band: '4-5', formId: 'g45-a', durationSec: 60 },
    durationSec: 60, wpm: netWpm + 5, netWpm, accuracy, ...extra,
  });
  const custom = { date: '2026-12-23T13:00:00Z', durationSec: 3, drillId: 'custom', wpm: 98, accuracy: 99 };
  const sessions = [check(9, 99, 100), check(10, 11, 88), check(13, 32, 98), check(11, 26, 94)];
  const ignored = [
    check(14, 120, 100, { probe: { band: '6-8', formId: 'g68-a' } }),
    check(15, 120, 100, { measurementComparable: false }),
    check(16, 120, 100, { probe: { band: '4-5', counted: false } }),
    check(17, 120, 100, { metricUnit: 'CPM' }),
    check(18, 120, null), check(19, 120, 100, { netWpm: '' }),
    check(20, 120, 100, { metricComparable: false }), check(21, 120, 100, { isWarmup: true }),
    check(22, 120, 100, { date: 'no date' }), check(23, 120, 100, { drillId: 'custom' }),
    check(24, 120, 100, { probe: null, isProbe: true }), custom,
  ];
  it.each([tool, 'packets_runtime/' + tool])('uses only the latest eligible checks for this band and export range in %s', engine => {
    const { window: w } = new JSDOM('', { runScripts: 'outside-only', url: 'https://local.example/' });
    try {
      w.eval(read(engine));
      const api = w.AlloTypingPracticeHubSync;
      const state = {
        studentName: 'Oak', probeBand: '4-5', sessions: [...sessions, ...ignored],
        keyStats: { keys: { a: { attempts: 10, errors: 4, ewmaMs: 320 } } },
      };
      const original = JSON.stringify(state);
      const full = api.buildPacketsResultsPayload(state);
      expect(full.gradeProficiency).toMatchObject({
        tier: 'Proficient', band: '4-5', checkCount: 3, netWpm: 26, accuracyPct: 94,
        measure: 'benchmark', latestCheck: sessions[2].date,
      });
      expect(full.sessions[2]).toMatchObject({ netWpm: 32, probeBand: '4-5', wpm: 37 });
      expect(full.fingerMastery.weakestFinger.code).toBe('LP');
      expect(full.sessions[6].metricComparable).toBe(false);
      expect(full.sessions[7].metricComparable).toBe(false);
      expect(api.buildCertificateHtml(state)).toContain('26 net WPM at 94%');
      expect(api.buildAtTrialReportHtml(state)).toContain('26 net WPM at 94%');
      const selected = api.buildPacketsResultsPayload(state, { drillId: 'custom' });
      expect(selected.gradeProficiency).toBeNull();
      expect(selected.fingerMastery).toBeNull();
      expect(selected.slowestKeys).toEqual([]);
      const early = api.buildPacketsResultsPayload(state, { startDate: '2026-11-10', endDate: '2026-11-11' });
      expect(early.gradeProficiency).toMatchObject({ checkCount: 2, netWpm: 19, accuracyPct: 91 });
      expect(api.buildPacketsResultsPayload({ sessions }).gradeProficiency.band).toBe('4-5');
      expect(api.buildPacketsResultsPayload({ sessions: [check(3, 0, 0)] }).gradeProficiency)
        .toMatchObject({ checkCount: 1, netWpm: 0, accuracyPct: 0 });
      expect(JSON.stringify(state)).toBe(original);
      const practice = { ...state, sessions: ignored, accommodations: { readingRuler: true } };
      expect(api.buildPacketsResultsPayload(practice).gradeProficiency).toBeNull();
      expect(api.buildCertificateHtml(practice)).not.toContain('Benchmark');
      const report = api.buildAtTrialReportHtml(practice);
      expect(report).toContain('No scored benchmark check in this band yet');
      expect(report).toContain('3-line reading ruler');
      expect(report).not.toMatch(/benefits from keyboarding|Provide untimed|needs extra support|Weakest finger/i);
      expect(report).toContain('No comparison yet');
      expect(api.fingerMastery({ a: { attempts: 50, errors: 0, ewmaMs: 200 } }, 'qwerty-us').weakestFinger).toBeNull();
    } finally {
      w.close();
    }
  });
});

describe('Teacher returns', () => {
  it.each([2, 200])('limits each new hand-in to the latest drill after sharing %i sessions', async total => {
    const key = 'alloflow-packets-typing-state/1::north';
    const files = [];
    await withPackets(async (w, get) => {
      const select = get('tp-return-scope');
      select.value = 'all';
      select.dispatchEvent(new w.Event('change'));
      const save = get('tp-host-turnin-btn');
      save.click();
      expect(files[0].sessions).toHaveLength(total);
      const start = [...w.document.querySelectorAll('button')].find(b => /Start drill/.test(b.textContent));
      start.click();
      await until(() => get('tp-typing-capture'));
      const target = get('tp-target-transcript').querySelector('span').textContent;
      expect(target).toBe('river');
      for (const [i, char] of [...target].entries()) {
        get('tp-typing-capture').dispatchEvent(new w.KeyboardEvent('keydown', { key: char, bubbles: true, cancelable: true }));
        if (i < target.length - 1) await until(() => get('tp-capture-progress-text').textContent.startsWith((i + 1) + ' / '));
      }
      await until(() => w.document.querySelector('[data-tp-view="summary"]'));
      expect(JSON.parse(w.localStorage.getItem(key)).sessions).toHaveLength(Math.min(200, total + 1));
      expect(select.value).toBe('latest');
      save.click();
      expect(files[1].sessions).toHaveLength(1);
      expect(files[1].sessions[0]).toMatchObject({ drillId: 'custom', charsTyped: 5 });
      expect(files[1].slowestKeys).toEqual([]);
    }, '#student=North&zen=1&custom=river', w => {
      const sessions = Array.from({ length: total }, (_, i) => ({
        date: new Date(Date.UTC(2025, 0, i + 1)).toISOString(), drillId: 'lesson', wpm: 16, accuracy: 98, charCount: 75, durationSec: 42,
      }));
      w.localStorage.setItem(key, JSON.stringify({ sessions }));
      const api = w.AlloTypingPracticeHubSync;
      api.downloadPacketsResultsJSON = state => { files.push(api.buildPacketsResultsPayload(state)); return true; };
    }, undefined, '#tp-drill-intro-title');
  }, 15000);

  it('shares only the requested attempts and drops a delayed receipt after a learner switch', async () => {
    let nextId = 0;
    let confirm;
    const sent = [];
    const files = [];
    const codes = [];
    const tick = () => new Promise(resolve => setTimeout(resolve, 40));
    await withPackets(async (w, get) => {
      await tick();
      const scope = get('tp-return-scope');
      const save = get('tp-host-turnin-btn');
      const qr = get('tp-host-turnin-qr-btn');
      const send = get('tp-host-lite-turnin-btn');
      expect(scope.hidden).toBe(false);
      expect(scope.value).toBe('latest');
      expect(send.hidden).toBe(false);
      save.click();
      qr.click();
      expect(w.document.activeElement).toBe(get('tp-turnin-qr-close'));
      expect(codes[0]).toMatchObject({ s: 'North', n: 1, w: 21, b: 21 });
      get('tp-turnin-qr-close').click();
      expect(get('tp-turnin-qr-student-code').textContent).toBe('');
      expect(get('tp-turnin-qr-host').children).toHaveLength(0);
      expect(w.document.activeElement).toBe(qr);
      expect(files[0].sessions.map(s => s.wpm)).toEqual([21]);
      send.click();
      expect(sent[0].sessions).toEqual(files[0].sessions);
      confirm({ ok: true });
      await tick();
      expect(get('tp-host-lite-status').dataset.state).toBe('sent');
      scope.value = 'all';
      scope.dispatchEvent(new w.Event('change'));
      save.click();
      qr.click();
      expect(codes[1]).toMatchObject({ n: 2, w: 21, b: 32 });
      get('tp-turnin-qr-close').click();
      send.click();
      expect(files[1].sessions.map(s => s.wpm)).toEqual([32, 21]);
      expect(sent[1].sessions).toEqual(files[1].sessions);
      get('tp-host-switch-btn').click();
      get('tp-switch-input').value = 'South';
      get('tp-switch-confirm').click();
      await tick();
      confirm({ ok: true });
      await tick();
      expect(send.hidden).toBe(true);
      expect(save.hidden).toBe(true);
      expect(qr.hidden).toBe(true);
      expect(scope.value).toBe('latest');
      expect(get('tp-host-lite-status').textContent).toBe('');
      expect(get('tp-host-learner-pill').textContent).toContain('South');
    }, '#student=North&lite-turnin=TestRoom', w => {
      const sessions = [32, 21].map((wpm, i) => ({
        date: new Date(Date.UTC(2027, 0, i + 1)).toISOString(), drillId: 'lesson', wpm, accuracy: 92, charCount: 72, durationSec: 42,
      }));
      w.localStorage.setItem('alloflow-packets-typing-state/1::north', JSON.stringify({ sessions }));
      const api = w.AlloTypingPracticeHubSync;
      api.downloadPacketsResultsJSON = state => files.push(api.buildPacketsResultsPayload(state));
      w.AlloPacketQrCrypto = { qrPngDataUrl: text => { codes.push(JSON.parse(text)); return 'data:image/png;base64,AQ=='; } };
      w.AlloPacketMailboxLiteTurnIn = {
        parseStudentTurnInHash: () => ({ code: 'TestRoom' }),
        generateSubmissionId: () => 'test-' + (++nextId),
        sendStudentResult: data => {
          sent.push(JSON.parse(data.file.text));
          return new Promise(resolve => { confirm = resolve; });
        },
      };
    });
  });

  it('keeps sample work temporary and returns to the original learner', () => withPackets(async (w, get) => {
    const tick = () => new Promise(resolve => setTimeout(resolve, 55));
    await tick();
    const key = 'alloflow-packets-typing-state/1::north';
    const before = w.localStorage.getItem(key);
    get('tp-host-demo-btn').click();
    await tick();
    expect(get('tp-host-exit-sample-btn').hidden).toBe(false);
    expect(get('tp-host-turnin-btn').hidden).toBe(true);
    expect(get('tp-host-turnin-qr-btn').hidden).toBe(true);
    expect(w.localStorage.getItem(key)).toBe(before);
    expect(w.localStorage.getItem('alloflow-packets-typing-state/1::demoriverjay')).toBeNull();
    get('tp-host-exit-sample-btn').click();
    await tick();
    expect(get('tp-host-learner-pill').textContent).toContain('North');
    expect(get('tp-host-exit-sample-btn').hidden).toBe(true);
    expect(get('tp-host-turnin-btn').hidden).toBe(true);
  }, '#student=North'));

  it('keeps practice-only results out of scores in both readers and after a scanner CSV round trip', () => {
    const src = read('packets-qr.js');
    const start = src.indexOf('    function ingestTypingTurnInQrObj');
    const ctx = { collected: [], resultsExported: true };
    vm.runInNewContext(src.slice(start, src.indexOf('    function ingestText', start)), ctx);
    const input = {
      k: 'tp-qr/1', s: 'BlueTest', d: '2027-01-01T00:00:00.000Z', a: 91, la: 96, n: 2, mc: false,
      w: 32, b: 50, sec: 42, chars: 68, errors: 2, err: { s: 2 }, sk: ['j:713'], ac: ['Focus'],
    };
    const stats = { added: 0, duplicates: 0 };
    ctx.ingestTypingTurnInQrObj(input, stats);
    ctx.ingestTypingTurnInQrObj(input, stats);
    ctx.ingestTypingTurnInQrObj({ ...input, d: '2027-01-01T02:00:00.000Z', mc: true }, stats);
    expect(stats).toMatchObject({ added: 2, duplicates: 1 });
    for (const path of ['../packets_results_reader.js', '../packets_runtime/packets_results_reader.js']) {
      const reader = requireFromHere(path);
      for (const returned of [reader.readJson(input), reader.readCsv(ctx.collected[0].csvText)]) {
        expect(returned.ok).toBe(true);
        const session = returned.sessions[0];
        expect(session.items[0].practice).toBe(true);
        expect(session.durationS).toBe(42);
        expect(session.typingMetrics).toMatchObject({
          wpm: 0, accuracyPct: 96, errors: 2, charsTyped: 68, metricComparable: false,
          accommodationsUsed: ['Focus'], topErrorChars: { s: 2 }, slowestKeys: [{ key: 'j', medianMs: 713 }],
        });
      }
      expect(reader.readCsv(ctx.collected[1].csvText).sessions[0].typingMetrics).toMatchObject({ metricComparable: true, wpm: 32 });
    }
  });
});
