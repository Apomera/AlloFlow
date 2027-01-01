import { createRequire } from 'node:module';
import { JSDOM, VirtualConsole } from 'jsdom';
import { describe, expect, it } from 'vitest';

const api = createRequire(import.meta.url)('../packets_story_trail.js');
const config = {
  subject: 'phonics', words: ['shop', 'chip', 'thin', 'math', 'ship', 'fish'],
  route: 'classic', seed: 'digraphs-1', story: 'bram', title: 'Sound explorers',
  defaultUdl: { autoWord: false, audioRate: 0.75 }
};

function embedded(html, start, end) {
  const index = html.lastIndexOf(start);
  expect(index).toBeGreaterThan(0);
  return JSON.parse(html.slice(index + start.length, html.indexOf(end, index)));
}

function boot(html) {
  const errors = [], files = [];
  const virtualConsole = new VirtualConsole().on('jsdomError', error => {
    if (!error.message.startsWith('Could not parse CSS')) errors.push(error.message);
  });
  const { window: w } = new JSDOM(html, {
    runScripts: 'outside-only', virtualConsole, pretendToBeVisual: true,
    url: 'https://alloflow.test/small.html#setting=space'
  });
  const doc = w.document;
  w.HTMLElement.prototype.scrollIntoView = () => {};
  w.HTMLMediaElement.prototype.pause = () => {};
  w.HTMLMediaElement.prototype.play = () => Promise.resolve();
  w.URL.createObjectURL = () => 'blob:local';
  w.URL.revokeObjectURL = () => {};
  w.HTMLAnchorElement.prototype.click = function () { files.push(this.download); };
  // Keep a pre-existing learner on the same device separate from the guest.
  w.localStorage.setItem('alloflow-story-trail-cottage/1', '{"version":1,"day":7}');
  let app;
  for (const script of doc.scripts) {
    w.eval(script.textContent);
    const trail = w.AlloPacketStoryTrail;
    if (!trail || app) continue;
    const mount = trail.mountStoryTrail;
    trail.mountStoryTrail = (...args) => { app = mount(...args); return app; };
  }
  const find = selector => doc.querySelector(selector);
  function click(selector) {
    const el = typeof selector === 'string' ? find(selector) : selector;
    expect(el, String(selector)).toBeTruthy();
    expect(el.disabled).toBe(false);
    el.click();
    expect(errors).toEqual([]);
  }
  const action = id => click('[data-st-action="' + id + '"]');
  return { app, doc, w, find, click, action, files };
}

describe('Just this trail offline lesson', () => {
  it('keeps the assigned setting and its audio separate from the full book and listening export', () => {
    const example = 'data:audio/mpeg;base64,QUJD';
    const here = 'Plink, plonk, plink!', elsewhere = 'Luma is ready to land on the moon.';
    const source = { ...config, adventure: { world: 'cave' }, learner: 'Private example',
      listening: 'read1', customPassage: { title: 'Unrelated draft', text: 'Keep this draft out.' } };
    const previous = globalThis.AlloPacketStoryTrailVoices;
    const bank = {
      version: 2, words: { shop: example }, phonemes: { sh: example, t: example }, cues: {},
      worlds: { [here]: example, [elsewhere]: example },
      companion: { 'breath:in': example, 'weather:pip:sunny-meadow': example }
    };
    try {
      globalThis.AlloPacketStoryTrailVoices = bank;
      const small = api.buildStandaloneStoryTrailHtml({ ...source, focusTrail: true });
      const full = api.buildStandaloneStoryTrailHtml(source);
      const settings = html => embedded(html, '(function(){var cfg=', ';var api=window.AlloPacketStoryTrail');
      const voices = html => embedded(html, '<script>window.AlloPacketStoryTrailVoices=', ';</script>');
      const only = settings(small), audio = voices(small);
      expect(only).toMatchObject({ focusTrail: true, learner: 'Explorer', adventure: { world: 'cave' },
        defaultUdl: { autoWord: false, audioRate: 0.75 } });
      expect(only.listening).toBeUndefined();
      expect(small).not.toMatch(/Private example|Unrelated draft|Keep this draft out/);
      expect(small).toContain("connect-src 'none'");
      expect(small).not.toMatch(/<script\b[^>]*\bsrc=|<link\b[^>]*\bhref=/i);
      expect(audio.worlds).toEqual({ [here]: example });
      expect(audio.companion).toEqual({ 'breath:in': example });
      expect(audio.phonemes).toEqual(bank.phonemes);
      expect(audio.words.shop).toEqual(example);
      expect(audio.books).toBeUndefined();
      expect(audio.moments).toBeUndefined();
      expect(settings(full).listening).toBe('read1');
      expect(settings(full).focusTrail).toBeUndefined();
      expect(voices(full).worlds).toEqual(bank.worlds);
      expect(voices(full).companion).toEqual(bank.companion);
      expect(Buffer.byteLength(full) - Buffer.byteLength(small)).toBeGreaterThan(1024 * 1024);
    } finally {
      if (previous === undefined) delete globalThis.AlloPacketStoryTrailVoices;
      else globalThis.AlloPacketStoryTrailVoices = previous;
    }
  });

  it.each(['cave', 'village'])('supports a full %s run, pause, map, result and replay without persistent progress', world => {
    const html = api.buildStandaloneStoryTrailHtml({ ...config, focusTrail: true,
      adventure: { world: world === 'village' ? '' : world } });
    const { app, doc, w, find, click, action, files } = boot(html);
    try {
      expect(app.getCurrentRun().adventure.world || 'village').toBe(world);
      expect(find('[data-st-action="switch-player"]')).toBeNull();
      click('[data-st-quiet-toggle]');
      action('start-trail');
      action('back-home');
      expect(doc.activeElement.dataset.stAction).toBe('resume-trail');
      expect(find('[data-st-story-voice]')).toBeTruthy();
      action('resume-trail');
      for (let i = 0; i < 3; i++) {
        action('open-world-map-ribbon');
        expect(find('[data-st-practice="map-valley"]')).toBeNull();
        click('[data-st-practice="map-return"]');
        for (const { target } of app.getCurrentRun().scenes[i].trials) {
          const choices = [...doc.querySelectorAll('[data-st-choice]')];
          click(choices.find(b => b.dataset.stChoice === String(target)));
          action('next-trial');
        }
        if (i === 0 && find('[data-st-branch-opt]')) click('[data-st-branch-opt]');
        if (i < 2) action('enter-stop');
      }
      expect(doc.activeElement.textContent).toBe('Trail complete');
      expect(app.getLastResult()).toBeTruthy();
      action('export-result');
      expect(files).toEqual(['Packets-story-trail-result.json']);
      expect(find('.st-focus-card [role="status"]').textContent).toContain('Check your downloads');
      action('start-trail');
      expect(find('.st-stage').dataset.stView).toBe('trail');
      expect(w.localStorage.length).toBe(1);
      expect(w.localStorage.getItem('alloflow-story-trail-cottage/1')).toBe('{"version":1,"day":7}');
    } finally {
      app?.destroy();
      w.close();
    }
  }, 30000);
});
