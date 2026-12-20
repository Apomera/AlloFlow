import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const trailEngine = require('../packets_story_trail.js');
const resultsReader = require('../packets_results_reader.js');

const ROOT = process.cwd();
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');

function playCompleteRun(apiMount, ctrl) {
  const run = ctrl.getCurrentRun();
  const t0 = run.scenes[0].trials[0];
  let result = null;
  let guard = 0;
  while (guard < 60) {
    guard += 1;
    if (apiMount.querySelector('[data-st-action="place-pending"]')) {
      result = ctrl.getLastResult();
      break;
    }
    const choiceBtns = [...apiMount.querySelectorAll('[data-st-choice]')];
    if (!choiceBtns.length) {
      const enterStop = apiMount.querySelector('[data-st-action="enter-stop"]');
      if (enterStop) { enterStop.click(); continue; }
      const cont = apiMount.querySelector('[data-st-action="next-trial"]');
      if (cont) cont.click();
      continue;
    }
    const promptText = apiMount.querySelector('.st-prompt').textContent;
    const maskedEl = apiMount.querySelector('.st-masked-word');
    const trainBoxEl = apiMount.querySelector('[data-st-sound-box="train"]');
    const maskedText = maskedEl
      ? maskedEl.textContent
      : (trainBoxEl ? [...trainBoxEl.querySelectorAll('[data-st-phoneme-tile]')].map((b) => b.textContent).join(' \u00b7 ') : '');
    const crateEl = apiMount.querySelector('.st-crate-card');
    const allTrials = run.scenes.flatMap((s) => s.trials);
    const matchTrial = allTrials.find((t) => (maskedText ? t.masked === maskedText : !t.masked)
      && (crateEl ? (t.scene === 'crates' && t.word === crateEl.textContent) : t.scene !== 'crates')
      && promptText.includes(t.prompt))
      || allTrials.find((t) => maskedText && t.masked === maskedText && promptText.includes(t.prompt))
      || (maskedText && allTrials.find((t) => t.masked === maskedText))
      || (crateEl && allTrials.find((t) => t.scene === 'crates' && t.word === crateEl.textContent))
      || allTrials.find((t) => promptText.includes(t.prompt))
      || t0;
    const rightBtn = choiceBtns.find((b) => b.getAttribute('data-st-choice') === matchTrial.target);
    expect(rightBtn, promptText).toBeTruthy();
    rightBtn.click();
    expect(apiMount.querySelector('[data-st-post-decode="1"]')).toBeTruthy();
    apiMount.querySelector('[data-st-action="next-trial"]').click();
  }
  return result;
}

describe("Wordwright's Cottage & Story Trail (Milestones 1–6)", () => {
  it('supports all 5 seeded scene archetypes (brook, train, crates, garden, lantern) and visitors', () => {
    expect(trailEngine.SCENE_ARCHETYPES).toEqual(['brook', 'train', 'crates', 'garden', 'lantern']);
    expect(trailEngine.COTTAGE_ZONES).toHaveLength(6);
    expect(trailEngine.PORCH_ZONES).toHaveLength(6);
    expect(trailEngine.OBSERVATORY_ZONES).toHaveLength(6);
    expect(trailEngine.CRAFT_ITEMS).toHaveLength(20);
    expect(trailEngine.VILLAGE_VISITORS).toHaveLength(4);

    // Forced route verifies train (blending) + garden (decoding) + lantern scenes
    const tg = trailEngine.createStoryRun({ subject: 'phonics', words: ['ship', 'chip', 'chin', 'shin', 'shop', 'chop'], seed: 'tg-1', stop1: 'train', stop2: 'garden' });
    expect(tg.route).toEqual(['train', 'garden', 'lantern']);
    expect(tg.scenes.map((s) => s.trials[0].activity)).toEqual(['blending', 'decoding', 'missing_letter']);

    // Verify natural seed rotation hits both brook and train across seeds
    const stop1s = new Set();
    const stop2s = new Set();
    for (let i = 1; i <= 20; i++) {
      const r = trailEngine.createStoryRun({ subject: 'phonics', seed: 'seed-' + i });
      stop1s.add(r.route[0]);
      stop2s.add(r.route[1]);
    }
    expect(stop1s.has('brook') && stop1s.has('train')).toBe(true);
    expect(stop2s.has('crates') && stop2s.has('garden')).toBe(true);

    // Verify SVG live progress elements for train & garden
    const dom = new JSDOM('<!doctype html><html><body></body></html>');
    const trainSvg = trailEngine.buildSceneBackdropSvg(dom.window.document, 'train', null, { solved: 2, total: 4 });
    expect(trainSvg.querySelectorAll('[data-st-train-car]')).toHaveLength(2);
    const gardenSvg = trailEngine.buildSceneBackdropSvg(dom.window.document, 'garden', null, { solved: 3, total: 4 });
    expect(gardenSvg.querySelectorAll('[data-st-basket-fruit]')).toHaveLength(3);
  });

  it('plays through phonics with zero pre-decode images, satchel firm-up, sound toggle, journal, and memory plaque', () => {
    const dom = new JSDOM(read('packets-story-trail.html'), { runScripts: 'outside-only', url: 'https://packets.test/packets-story-trail.html' });
    const { window } = dom;
    window.eval(read('packets_di_example_builder.js'));
    window.eval(read('packets_story_trail.js'));
    window.eval(read('packets-story-trail.js'));
    window.document.dispatchEvent(new window.Event('DOMContentLoaded'));

    const mount = window.document.getElementById('st-app');
    expect(mount.querySelector('.st-cottage-svg')).toBeTruthy();
    expect(mount.querySelector('[data-st-udl="sound"]').getAttribute('aria-pressed')).toBe('true');
    expect(trailEngine.playChime(window, 'step')).toBe(false); // graceful no-op without AudioContext

    const apiMount = window.document.createElement('div');
    window.document.body.appendChild(apiMount);
    const ctrl = window.AlloPacketStoryTrail.mountStoryTrail(apiMount, {
      initialConfig: { subject: 'phonics', route: 'classic', words: ['ship', 'chip', 'chin', 'shin', 'shop', 'chop'], seed: 'play-1', learner: 'BlueFox1', audioClips: { ship: 'data:audio/wav;base64,AAAA', chip: 'https://evil.example/a.wav' } }
    });
    const run = ctrl.getCurrentRun();
    ctrl.startTrail();
    expect(apiMount.querySelectorAll('img')).toHaveLength(0);
    expect(apiMount.querySelector('.st-backdrop-svg').getAttribute('data-st-progress')).toBe('0/4');

    const t0 = run.scenes[0].trials[0];
    const miss0 = [...apiMount.querySelectorAll('[data-st-choice]')].find((b) => b.getAttribute('data-st-choice') !== t0.target);
    miss0.click();
    expect(miss0.classList.contains('st-wobble')).toBe(true);
    expect(apiMount.textContent).toContain('Satchel: 1');
    expect(run.scenes.flatMap((s) => s.trials).every((t) => !t.audioUri || t.audioUri.startsWith('data:audio/'))).toBe(true);

    const capturedResult = playCompleteRun(apiMount, ctrl);
    expect(capturedResult.items.some((it) => it.supports && it.supports.firmUp === 1)).toBe(true);
    apiMount.querySelector('[data-st-action="place-pending"]').click();
    expect(apiMount.querySelector('[data-st-plaque]').textContent).toContain('Crafted with: ship, chip, chin, shin, shop, chop');

    // Trail Journal recorded the completed errand
    apiMount.querySelector('[data-st-action="toggle-journal"]').click();
    expect(apiMount.querySelector('[data-st-journal="1"]').textContent).toContain('Day 1');

    const parsed = resultsReader.readJson(capturedResult);
    expect(parsed.ok).toBe(true);
    expect(parsed.sessions[0].mode).toBe('practice');
  });

  it('plays through train+garden route and vocab mode cleanly in packets_results_reader.js', () => {
    const dom = new JSDOM('<!doctype html><html><body><div id="t"></div><div id="v"></div></body></html>', { runScripts: 'outside-only', url: 'https://packets.test/' });
    dom.window.eval(read('packets_story_trail.js'));

    const tHost = dom.window.document.getElementById('t');
    const tCtrl = dom.window.AlloPacketStoryTrail.mountStoryTrail(tHost, {
      initialConfig: { subject: 'phonics', stop1: 'train', stop2: 'garden', words: ['ship', 'chip', 'chin', 'shin'], seed: 'tg-play' }
    });
    tCtrl.startTrail();
    const tRes = playCompleteRun(tHost, tCtrl);
    expect(tRes.activityTitles.blending).toBe('Blend Sounds');
    expect(resultsReader.readJson(tRes).ok).toBe(true);

    const vHost = dom.window.document.getElementById('v');
    const vCtrl = dom.window.AlloPacketStoryTrail.mountStoryTrail(vHost, {
      initialConfig: { subject: 'vocab', route: 'classic', words: trailEngine.DEFAULT_VOCAB_ENTRIES, seed: 'vocab-play-1', learner: 'OakOwl2' }
    });
    vCtrl.startTrail();
    const vRes = playCompleteRun(vHost, vCtrl);
    expect(vRes.activityTitles).toEqual({ vocab_meaning: 'Word to meaning', vocab_word: 'Meaning to word', vocab_blank: 'Fill the blank' });
    expect(resultsReader.readJson(vRes).ok).toBe(true);
  });

  it('consumes #import-draft with local pictures and audioClips (zero pre-decode images, reward img post-decode)', async () => {
    const dom = new JSDOM(read('packets-story-trail.html'), { runScripts: 'outside-only', url: 'https://packets.test/packets-story-trail.html#import-draft' });
    const { window } = dom;
    window.AlloPacketHandoff = {
      takeDraft: async () => ({
        kind: 'story_trail',
        subject: 'phonics',
        title: 'Media Bridge Test',
        words: ['ship', 'chip', 'chin', 'shin'],
        seed: 'media-1',
        pictures: { ship: 'data:image/png;base64,AAAA', chip: 'data:image/png;base64,AAAA', chin: 'data:image/png;base64,AAAA', shin: 'data:image/png;base64,AAAA' },
        audioClips: { ship: 'data:audio/wav;base64,AAAA', chip: 'data:audio/wav;base64,AAAA', chin: 'data:audio/wav;base64,AAAA', shin: 'data:audio/wav;base64,AAAA' }
      })
    };
    window.eval(read('packets_di_example_builder.js'));
    window.eval(read('packets_story_trail.js'));
    window.eval(read('packets-story-trail.js'));
    window.document.dispatchEvent(new window.Event('DOMContentLoaded'));
    await new Promise((r) => setTimeout(r, 20));

    expect(window.location.hash).toBe('');
    expect(window.document.getElementById('st-teacher-status').textContent).toContain('4 local picture(s), 4 local audio clip(s)');
    window.document.querySelector('[data-st-action="start-trail"]').click();
    expect(window.document.querySelectorAll('#st-app img')).toHaveLength(0);
    expect(window.document.querySelector('#st-app [data-st-audio="1"]')).toBeTruthy();
  });

  it('unlocks Front Porch (3), Observatory (6), swaps shared zone pieces, and imports souvenirs safely', () => {
    const dom = new JSDOM('<!doctype html><html><body><div id="p"></div></body></html>', { runScripts: 'outside-only', url: 'https://packets.test/' });
    const { window } = dom;
    window.eval(read('packets_story_trail.js'));
    const host = window.document.getElementById('p');
    const starter = {
      day: 7,
      unlockedIds: ['brass-lamp', 'tea-set', 'herb-box', 'patchwork-rug', 'porch-lantern', 'sunflower-box', 'bluebird-house'],
      placed: {
        workbench: { itemId: 'brass-lamp', zone: 'workbench', words: ['cat'], title: 'A', seed: '1', day: 1 },
        window: { itemId: 'herb-box', zone: 'window', words: ['hat'], title: 'B', seed: '2', day: 2 },
        rug: { itemId: 'patchwork-rug', zone: 'rug', words: ['map'], title: 'C', seed: '3', day: 3 },
        'porch-step': { itemId: 'porch-lantern', zone: 'porch-step', words: ['sun'], title: 'D', seed: '4', day: 4 },
        planter: { itemId: 'sunflower-box', zone: 'planter', words: ['bug'], title: 'E', seed: '5', day: 5 },
        birdhouse: { itemId: 'bluebird-house', zone: 'birdhouse', words: ['dog'], title: 'F', seed: '6', day: 6 }
      }
    };
    window.localStorage.setItem(trailEngine.STORE_KEY, JSON.stringify(starter));
    const ctrl = window.AlloPacketStoryTrail.mountStoryTrail(host, {});
    expect(host.querySelector('[data-st-room="observatory"]').disabled).toBe(false);
    host.querySelector('[data-st-room="observatory"]').click();
    expect(host.querySelector('.st-observatory-svg')).toBeTruthy();

    host.querySelector('[data-st-room="cottage"]').click();
    host.querySelector('[data-st-zone="workbench"]').dispatchEvent(new window.Event('click'));
    host.querySelector('[data-st-swap="tea-set"]').click();
    expect(host.querySelector('[data-st-plaque]').textContent).toContain('Painted Tea Set');

    expect(trailEngine.importPacketResultToCottage('{bad', starter).ok).toBe(false);
    expect(trailEngine.importPacketResultToCottage('x'.repeat(2 * 1024 * 1024 + 5), starter).reason).toBe('too_large');
    expect(ctrl.importResultJson('{"__proto__":{"polluted":true},"kind":"alloflow-take-home-result","sessionId":"s1","lessonTitle":"Digraphs","items":[{"word":"ship"},{"word":"chip"}]}').ok).toBe(true);
    expect(({}).polluted).toBeUndefined();
    host.querySelector('[data-st-action="place-pending"]').click();
    expect(host.querySelector('[data-st-plaque]').textContent).toContain('ship, chip');
  });

  it('exports standalone 1-file HTML and enforces strict CSP/menu/hygiene checks', () => {
    const html = trailEngine.buildStandaloneStoryTrailHtml({ subject: 'phonics', title: '<b>Ship & Chip</b>', words: ['ship', 'chip', 'chin', 'shin'], seed: 'solo-7' });
    expect(html).toContain("connect-src 'none'");
    expect(html).toContain('&lt;b&gt;Ship &amp; Chip&lt;/b&gt;');
    const dom = new JSDOM(html, { runScripts: 'dangerously', url: 'https://offline.local/story.html' });
    expect(dom.window.document.querySelector('.st-cottage-svg')).toBeTruthy();
    expect(dom.window.document.querySelector('[data-st-udl="sound"]')).toBeTruthy();

    const pageHtml = read('packets-story-trail.html');
    expect(pageHtml).toContain("connect-src 'none'");
    expect(pageHtml).toContain('packets_handoff.js');
    expect(pageHtml).toContain('id="st-home-lang"');
    expect(pageHtml).toContain('id="st-export-backup"');
    expect(pageHtml).toContain('id="st-export-worksheet"');
    expect(pageHtml).toContain('id="st-copy-link"');
    expect(pageHtml).toContain('id="st-preview-stops"');
    expect(pageHtml).toContain('id="st-import-backup"');
    expect(pageHtml).toContain('data-st-preset="multisyllabic"');
    expect(pageHtml).toContain('data-st-preset="timesTables"');
    expect(pageHtml).toContain('data-st-preset="blends"');
    expect(pageHtml).toContain('data-st-preset="sub20"');
    expect(pageHtml).not.toMatch(/style\s*=\s*["']/i);
    expect(pageHtml).toContain('class="top-menu"');
    expect(read('packets.html')).toContain('packets-story-trail.html');
    expect(read('packets-make.js')).toContain('redirectDraft(');
    for (const [name, src] of [['engine', read('packets_story_trail.js')], ['ctrl', read('packets-story-trail.js')], ['css', read('packets-story-trail.css')]]) {
      const codeOnly = src.replace(/^\s*\/\/.*$/gm, '');
      expect(codeOnly, name).not.toMatch(/\binnerHTML\b|\bouterHTML\b|\beval\s*\(|\bfetch\s*\(|window\.(?:prompt|confirm|alert)\s*\(/);
      expect(src, name).not.toMatch(/\bnorms?\b|\bbenchmark\b|at[- ]risk|below grade level|\bdeficit\b/i);
    }
  });

  it('prevents invalid digraph distractors, verbatim prompt giveaways, route repeats, and 3+1 wrapping', () => {
    const badOnsetRe = /^(?:mh|nh|dh|bh|fh|lh|rh|vh|zh|jh|kh)/i;
    const digraphs = ['ship', 'chip', 'chin', 'shin', 'shop', 'chop', 'chat', 'shut'];
    for (let i = 1; i <= 20; i++) {
      const r = trailEngine.createStoryRun({ subject: 'phonics', words: digraphs, seed: 'dg-' + i, stop1: 'brook', stop2: 'garden' });
      for (const scene of r.scenes) {
        if (scene.id === 'brook' || scene.id === 'garden') {
          for (const tr of scene.trials) {
            expect(tr.choices.join(' ')).not.toMatch(/\bmhin\b/i);
            for (const c of tr.choices) expect(c).not.toMatch(badOnsetRe);
            expect(tr.prompt).not.toContain('"' + tr.target + '"');
          }
        }
      }
    }

    const audRun = trailEngine.createStoryRun({
      subject: 'phonics',
      words: ['chin', 'shin', 'chip', 'ship'],
      seed: 'aud-1',
      stop1: 'brook',
      audioClips: { chin: 'data:audio/wav;base64,AAAA', shin: 'data:audio/wav;base64,AAAA', chip: 'data:audio/wav;base64,AAAA', ship: 'data:audio/wav;base64,AAAA' }
    });
    expect(audRun.scenes[0].trials[0].prompt).toMatch(/^Listen and tap/);

    const nextFromClassic = trailEngine.createStoryRun({ subject: 'phonics', words: digraphs, seed: 'digraphs-2', previousRoute: ['brook', 'crates', 'lantern'] });
    expect(nextFromClassic.route).toEqual(['train', 'garden', 'lantern']);
    const nextFromAlt = trailEngine.createStoryRun({ subject: 'phonics', words: digraphs, seed: 'digraphs-3', previousRoute: ['train', 'garden', 'lantern'] });
    expect(nextFromAlt.route).toEqual(['brook', 'crates', 'lantern']);

    const dom = new JSDOM('<!doctype html><html><body><div id="g"></div></body></html>', { runScripts: 'outside-only', url: 'https://packets.test/' });
    dom.window.eval(read('packets_story_trail.js'));
    const host = dom.window.document.getElementById('g');
    const ctrl = dom.window.AlloPacketStoryTrail.mountStoryTrail(host, {
      initialConfig: { subject: 'phonics', route: 'classic', words: digraphs, seed: 'digraphs-1' }
    });
    expect(host.querySelectorAll('[data-st-label-halo="1"]').length).toBeGreaterThan(0);
    ctrl.startTrail();
    expect(host.querySelector('.st-choices-4')).toBeTruthy();
    const run = ctrl.getCurrentRun();
    const wrong = [...host.querySelectorAll('[data-st-choice]')].find((b) => b.getAttribute('data-st-choice') !== run.scenes[0].trials[0].target);
    wrong.click();
    expect(host.querySelector('.st-feedback').textContent).toContain('Gentle try again');
    const right = [...host.querySelectorAll('[data-st-choice]')].find((b) => b.getAttribute('data-st-choice') === run.scenes[0].trials[0].target);
    right.click();
    host.querySelector('[data-st-action="next-trial"]').click();
    expect(host.querySelector('.st-feedback').textContent).toBe('');
    playCompleteRun(host, ctrl);
    expect(host.textContent).toContain('Satchel: 0');
    host.querySelector('[data-st-action="place-pending"]').click();
    expect(ctrl.getCottageState().lastRoute).toEqual(['brook', 'crates', 'lantern']);
    expect(ctrl.getCurrentRun().route).toEqual(['train', 'garden', 'lantern']);
  });

  it('supports companions, wall palettes, bilingual encouragement, presets, and cottage backups', () => {
    expect(trailEngine.COMPANIONS.map((c) => c.id)).toEqual(['pip', 'bramble', 'clover', 'barnaby']);
    expect(trailEngine.WALL_PALETTES.map((w) => w.id)).toEqual(['parchment', 'sage', 'harbor', 'cedar']);

    const dom = new JSDOM(read('packets-story-trail.html'), { runScripts: 'outside-only', url: 'https://packets.test/packets-story-trail.html' });
    const { window } = dom;
    window.eval(read('packets_di_example_builder.js'));
    window.eval(read('packets_story_trail.js'));
    window.eval(read('packets-story-trail.js'));
    window.document.dispatchEvent(new window.Event('DOMContentLoaded'));

    const mount = window.document.getElementById('st-app');
    mount.querySelector('[data-st-companion="bramble"]').click();
    mount.querySelector('[data-st-wall="sage"]').click();
    expect(mount.querySelector('.st-cottage-svg').getAttribute('data-st-wall-active')).toBe('sage');
    expect(mount.querySelector('.st-comp-bramble')).toBeTruthy();

    const saved = JSON.parse(window.localStorage.getItem(trailEngine.STORE_KEY));
    expect(saved.companion).toBe('bramble');
    expect(saved.wallPalette).toBe('sage');

    const langSelect = window.document.getElementById('st-home-lang');
    langSelect.value = 'ar';
    langSelect.dispatchEvent(new window.Event('change'));
    const biLine = mount.querySelector('[data-st-bilingual="ar"]');
    expect(biLine).toBeTruthy();
    expect(biLine.getAttribute('dir')).toBe('rtl');

    langSelect.value = 'es';
    langSelect.dispatchEvent(new window.Event('change'));
    expect(mount.querySelector('[data-st-bilingual="es"]')).toBeTruthy();

    // Verify multisyllabic & timesTables presets produce deterministic 3-stop runs
    window.document.querySelector('[data-st-preset="multisyllabic"]').click();
    expect(window.document.getElementById('st-teacher-status').textContent).toContain('Gr 3-5 Multisyllabic');
    window.document.querySelector('[data-st-preset="timesTables"]').click();
    expect(window.document.getElementById('st-teacher-status').textContent).toContain('Times Tables');
    const multRun = trailEngine.createStoryRun({ subject: 'math', words: '3 × 4, 4 × 6, 6 × 3, 4 × 4, 6 × 5, 3 × 7, 4 × 8, 6 × 6', seed: 'times-1' });
    expect(multRun.scenes).toHaveLength(3);
    expect(multRun.words).toContain('3 × 4');

    // Backup round-trip and security rejections
    const backup = trailEngine.exportCottageBackup({
      day: 4,
      companion: 'clover',
      wallPalette: 'harbor',
      lastRoute: ['train', 'garden', 'lantern'],
      unlockedIds: ['brass-lamp'],
      placed: { workbench: { itemId: 'brass-lamp', zone: 'workbench', words: ['ship'], title: 'T', seed: 's-1', day: 1 } },
      log: [{ day: 1, date: '2026-12-18', title: 'T', subject: 'phonics', firstTryPct: 100, itemName: 'Brass Reading Lamp', seed: 's-1' }]
    });
    const restored = trailEngine.importCottageBackup(JSON.stringify(backup));
    expect(restored.ok).toBe(true);
    expect(restored.cottage.companion).toBe('clover');
    expect(restored.cottage.wallPalette).toBe('harbor');
    expect(restored.cottage.lastRoute).toEqual(['train', 'garden', 'lantern']);
    expect(restored.cottage.log).toHaveLength(1);
    expect(trailEngine.importCottageBackup('{bad').ok).toBe(false);
    expect(trailEngine.importCottageBackup('x'.repeat(512 * 1024 + 10)).reason).toBe('too_large');
    const poisoned = trailEngine.importCottageBackup('{"__proto__":{"polluted":true},"kind":"alloflow-story-trail-cottage-save","cottage":{"__proto__":{"x":1},"day":2,"companion":"barnaby","wallPalette":"cedar"}}');
    expect(poisoned.ok).toBe(true);
    expect(({}).polluted).toBeUndefined();
    expect(poisoned.cottage.companion).toBe('barnaby');
    expect(poisoned.cottage.wallPalette).toBe('cedar');
  });

  it('adds 5 chapters, non-giveaway lantern clues, trail map, sound boxes, room companion, zone highlight, and key badges', () => {
    expect(trailEngine.COTTAGE_CHAPTERS).toHaveLength(5);
    const makePlaced = (n) => {
      const placed = {};
      const items = trailEngine.CRAFT_ITEMS;
      const seenZones = new Set();
      for (const it of items) {
        if (Object.keys(placed).length >= n) break;
        if (seenZones.has(it.zone)) continue;
        seenZones.add(it.zone);
        placed[it.zone] = { itemId: it.id, zone: it.zone, words: ['ship'], title: 'T', seed: '1', day: 1 };
      }
      return { placed };
    };
    expect(trailEngine.getCottageChapter(makePlaced(0)).num).toBe(1);
    expect(trailEngine.getCottageChapter(makePlaced(1)).num).toBe(2);
    expect(trailEngine.getCottageChapter(makePlaced(3)).num).toBe(3);
    expect(trailEngine.getCottageChapter(makePlaced(6)).num).toBe(4);
    expect(trailEngine.getCottageChapter(makePlaced(10)).num).toBe(5);
    expect(trailEngine.buildCottagePostcardHtml(makePlaced(3), null)).toContain('Chapter 3: Opening the Front Porch');

    // Lantern signpost never prints target word verbatim across presets or custom unbanked words
    const presets = [
      ['ship', 'chip', 'chin', 'shin', 'shop', 'chop', 'chat', 'shut'],
      ['cat', 'hat', 'map', 'sun', 'cup', 'bug', 'dog', 'log'],
      ['cap', 'cape', 'hop', 'hope', 'kit', 'kite', 'tap', 'tape'],
      ['basket', 'picnic', 'magnet', 'sunset', 'cabin', 'river', 'garden', 'lantern'],
      ['blimp', 'crisp', 'plump', 'stomp']
    ];
    for (const list of presets) {
      for (let i = 1; i <= 20; i++) {
        const r = trailEngine.createStoryRun({ subject: 'phonics', words: list, seed: 'lan-' + i });
        const lantern = r.scenes.find((s) => s.id === 'lantern');
        for (const tr of lantern.trials) {
          expect(tr.prompt).not.toContain('"' + tr.word + '"');
          expect(tr.hint).not.toContain('"' + tr.word + '"');
        }
      }
    }
    const audLantern = trailEngine.createStoryRun({
      subject: 'phonics',
      words: ['chin', 'shin', 'chip', 'ship'],
      seed: 'aud-lan',
      audioClips: { chin: 'data:audio/wav;base64,AAAA', shin: 'data:audio/wav;base64,AAAA', chip: 'data:audio/wav;base64,AAAA', ship: 'data:audio/wav;base64,AAAA' }
    }).scenes.find((s) => s.id === 'lantern');
    expect(audLantern.trials[0].prompt).toMatch(/^Listen and choose the missing letters/);

    // Room companion SVGs in Cottage, Porch, and Observatory
    const svgDom = new JSDOM('<!doctype html><html><body></body></html>');
    const doc = svgDom.window.document;
    expect(trailEngine.buildCottageSvg(doc, null, {}, '', { companionId: 'bramble' }, 'parchment').querySelector('[data-st-room-companion="bramble"]')).toBeTruthy();
    expect(trailEngine.buildPorchSvg(doc, null, {}, '', { companionId: 'clover' }).querySelector('[data-st-room-companion="clover"]')).toBeTruthy();
    expect(trailEngine.buildObservatorySvg(doc, null, {}, '', { companionId: 'barnaby' }, 'sage').querySelector('[data-st-room-companion="barnaby"]')).toBeTruthy();

    // Mounted flow: chapter badge, zone selection highlight, trail map ribbon, visitor story beat, sound boxes, key badges
    const dom = new JSDOM('<!doctype html><html><body><div id="m8"></div></body></html>', { runScripts: 'outside-only', url: 'https://packets.test/' });
    dom.window.eval(read('packets_story_trail.js'));
    const host = dom.window.document.getElementById('m8');
    const starter = Object.assign({ day: 2, unlockedIds: ['brass-lamp'], companion: 'bramble', wallPalette: 'sage', log: [] }, makePlaced(1));
    dom.window.localStorage.setItem(trailEngine.STORE_KEY, JSON.stringify(starter));
    const ctrl = dom.window.AlloPacketStoryTrail.mountStoryTrail(host, {
      initialConfig: { subject: 'phonics', route: 'classic', words: ['ship', 'chip', 'chin', 'shin'], seed: 'm8-play' }
    });
    expect(host.querySelector('[data-st-chapter="2"]').textContent).toContain('Chapter 2: Warming the Hearth');
    const placedZoneId = Object.keys(starter.placed)[0];
    host.querySelector('[data-st-zone="' + placedZoneId + '"]').dispatchEvent(new dom.window.Event('click'));
    expect(host.querySelector('[data-st-zone="' + placedZoneId + '"]').getAttribute('data-st-selected')).toBe('1');

    ctrl.startTrail();
    const map = host.querySelector('[data-st-trail-map="1"]');
    expect(map.querySelectorAll('[role="listitem"]')).toHaveLength(4);
    expect(map.querySelector('[aria-current="step"]').textContent).toContain('Brook');
    expect(host.querySelector('.st-story-beat').textContent).toContain(ctrl.getCurrentRun().visitor.name);

    const keyBadges = [...host.querySelectorAll('.st-choice-key')];
    expect(keyBadges).toHaveLength(4);
    expect(keyBadges.every((el) => el.getAttribute('aria-hidden') === 'true')).toBe(true);

    const t0 = ctrl.getCurrentRun().scenes[0].trials[0];
    const wrongBtn = [...host.querySelectorAll('[data-st-choice]')].find((b) => b.getAttribute('data-st-choice') !== t0.target);
    const wrongWord = wrongBtn.getAttribute('data-st-choice');
    const wrongIdxKey = wrongBtn.getAttribute('data-st-key');
    host.querySelector('.st-shell').dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: wrongIdxKey, bubbles: true }));
    expect(host.querySelector('.st-feedback').textContent).not.toMatch(new RegExp('\\b' + t0.target + '\\b', 'i'));
    const retryBox = host.querySelector('[data-st-sound-box="retry"]');
    expect(retryBox).toBeTruthy();
    expect([...retryBox.querySelectorAll('.st-sound-tile')].map((el) => el.textContent).join('')).toBe(wrongWord);

    const rightBtn = [...host.querySelectorAll('[data-st-choice]')].find((b) => b.getAttribute('data-st-choice') === t0.target);
    rightBtn.click();
    const solvedBox = host.querySelector('[data-st-sound-box="solved"]');
    expect(solvedBox).toBeTruthy();
    expect([...solvedBox.querySelectorAll('.st-sound-tile')].map((el) => el.textContent).join('')).toBe(t0.target);
  });

  it('adds between-stop interludes, Read Aloud toggle, math visuals, printable worksheet, journal summary, and presets', () => {
    const svgDom = new JSDOM('<!doctype html><html><body></body></html>');
    const doc = svgDom.window.document;

    // 1. Visual math scaffolds for +, -, *, / with zero quotient leakage on division retry
    expect(trailEngine.buildMathVisualSvg(doc, '6 + 4', 'retry').getAttribute('aria-label')).toBe('Ten-frames showing 6 and 4');
    expect(trailEngine.buildMathVisualSvg(doc, '12 - 5', 'retry').getAttribute('aria-label')).toBe('Ten-frames showing 12 with 5 crossed out');
    expect(trailEngine.buildMathVisualSvg(doc, '3 × 4', 'retry').getAttribute('aria-label')).toBe('Dot array with 3 rows of 4');
    const divRetry = trailEngine.buildMathVisualSvg(doc, '12 / 3', 'retry');
    expect(divRetry.getAttribute('aria-label')).not.toMatch(/\b4\b/);
    expect(divRetry.textContent).not.toMatch(/\b4\b/);
    expect(trailEngine.buildMathVisualSvg(doc, '12 / 3', 'solved').getAttribute('aria-label')).toContain('groups of 4');

    // 2. Printable worksheet enforces strict CSP and escapes HTML
    const phRun = trailEngine.createStoryRun({ subject: 'phonics', title: '<script>x</script> Blends', words: ['plan', 'clap', 'flip', 'slip', 'stop', 'step'], seed: 'blends-1' });
    const phSheet = trailEngine.buildTrailWorksheetHtml(phRun, { day: 2, placed: {}, unlockedIds: [] });
    expect(phSheet).toContain("script-src 'none'");
    expect(phSheet).toContain("connect-src 'none'");
    expect(phSheet).toContain('&lt;script&gt;x&lt;/script&gt; Blends');
    expect(phSheet).toContain('Chapter 1: Moving In');
    expect(phSheet).toContain('class="box"');
    const mathRun = trailEngine.createStoryRun({ subject: 'math', title: 'Subtract Within 20', words: ['12 - 5', '14 - 6'], seed: 'sub-1' });
    const mathSheet = trailEngine.buildTrailWorksheetHtml(mathRun, { day: 1, placed: {}, unlockedIds: [] });
    expect(mathSheet).toContain('12 \u2212 5 = ___');

    // 3. Blends lantern clues never leak target word verbatim
    for (let i = 1; i <= 10; i++) {
      const r = trailEngine.createStoryRun({ subject: 'phonics', words: ['plan', 'clap', 'flip', 'slip', 'stop', 'step', 'frog', 'drum'], seed: 'bl-' + i });
      const lantern = r.scenes.find((s) => s.id === 'lantern');
      for (const tr of lantern.trials) expect(tr.prompt).not.toContain('"' + tr.word + '"');
    }

    // 4. Mounted presets, journal collection summary, Read Aloud toggle, interludes, and math retry/solved visuals
    const dom = new JSDOM(read('packets-story-trail.html'), { runScripts: 'outside-only', url: 'https://packets.test/packets-story-trail.html' });
    const { window } = dom;
    window.eval(read('packets_di_example_builder.js'));
    window.eval(read('packets_story_trail.js'));
    window.eval(read('packets-story-trail.js'));
    window.document.dispatchEvent(new window.Event('DOMContentLoaded'));

    const mount = window.document.getElementById('st-app');
    expect(mount.querySelector('[data-st-udl="readAloud"]').getAttribute('aria-pressed')).toBe('false');
    expect(mount.querySelector('[data-st-udl="readAloud"]').textContent).toBe('Kokoro voice');
    expect(trailEngine.speakOfflineText(window, 'hello')).toBe(false); // graceful no-op without voice bank

    // Journal collection summary
    mount.querySelector('[data-st-action="toggle-journal"]').click();
    expect(mount.querySelector('[data-st-collection-summary="1"]').textContent).toContain('0 / 20 pieces crafted');
    expect(mount.querySelector('[data-st-collection-summary="1"]').textContent).toContain('0 / 18 cottage spots furnished');

    // Presets load cleanly
    window.document.querySelector('[data-st-preset="blends"]').click();
    expect(window.document.getElementById('st-teacher-status').textContent).toContain('Consonant Blends');

    // Pre-recorded Kokoro voice plays clue word (never target word verbatim)
    const played = [];
    const makeUri = (tag) => 'data:audio/webm;base64,' + Buffer.from(tag).toString('base64');
    const mockWords = {};
    trailEngine.DEFAULT_PHONICS_WORDS.concat(['plan', 'clap', 'flip', 'slip', 'stop', 'step', 'frog', 'drum', 'cat', 'hat', 'map', 'chip', 'chat', 'shin', 'chin', 'ship', 'shop', 'chop', 'shut']).forEach((w) => { mockWords[w] = makeUri('word:' + w); });
    const mockCues = {};
    ['fb_amazing', 'fb_great_job', 'fb_nice', 'fb_way_to_go', 'fb_you_got_it', 'fb_keep_going', 'fb_try_again', 'fb_listen_again', 'di_model_intro', 'di_spelling_listen', 'di_vocab_context', 'di_math_model'].forEach((k) => { mockCues[k] = makeUri('cue:' + k); });
    window.AlloPacketStoryTrailVoices = { version: 1, engine: 'Kokoro-82M', voice: 'af_heart', words: mockWords, phonemes: { sh: makeUri('ph:sh'), ch: makeUri('ph:ch'), i: makeUri('ph:i'), p: makeUri('ph:p'), n: makeUri('ph:n') }, cues: mockCues };
    window.Audio = function (src) { this.src = src; this.pause = () => {}; this.addEventListener = () => {}; this.play = () => { played.push(src); return Promise.resolve(); }; };
    mount.querySelector('[data-st-action="start-trail"]').click();
    mount.querySelector('[data-st-udl="readAloud"]').click();
    expect(mount.querySelector('[data-st-udl="readAloud"]').getAttribute('aria-pressed')).toBe('true');
    expect(played).toContain(mockCues.fb_keep_going);
    const clueBtn = mount.querySelector('[data-st-read-clue="1"], [data-st-blend-seq="1"]');
    expect(clueBtn).toBeTruthy();
    clueBtn.click();
    expect(played.length).toBeGreaterThanOrEqual(2);

    // Walk through Stop 1 -> Interlude -> Stop 2 -> Interlude -> Stop 3
    let interludesSeen = 0;
    const mHost = window.document.createElement('div');
    window.document.body.appendChild(mHost);
    const mCtrl = window.AlloPacketStoryTrail.mountStoryTrail(mHost, {
      initialConfig: { subject: 'math', route: 'classic', words: ['12 - 5', '14 - 6', '11 - 4', '15 - 7'], seed: 'sub-play' }
    });
    mCtrl.startTrail();
    const firstTrial = mCtrl.getCurrentRun().scenes[0].trials[0];
    const wrongMath = [...mHost.querySelectorAll('[data-st-choice]')].find((b) => b.getAttribute('data-st-choice') !== firstTrial.target);
    wrongMath.click();
    expect(mHost.querySelector('[data-st-math-visual="retry"]')).toBeTruthy();
    const rightMath = [...mHost.querySelectorAll('[data-st-choice]')].find((b) => b.getAttribute('data-st-choice') === firstTrial.target);
    rightMath.click();
    expect(mHost.querySelector('[data-st-math-visual="solved"]')).toBeTruthy();
    mHost.querySelector('[data-st-action="next-trial"]').click();

    let guard = 0;
    while (guard < 60 && !mHost.querySelector('[data-st-action="place-pending"]')) {
      guard += 1;
      const interlude = mHost.querySelector('[data-st-interlude="1"]');
      if (interlude) {
        interludesSeen += 1;
        mHost.querySelector('[data-st-action="enter-stop"]').click();
        continue;
      }
      const choices = [...mHost.querySelectorAll('[data-st-choice]')];
      if (!choices.length) {
        const cont = mHost.querySelector('[data-st-action="next-trial"]');
        if (cont) cont.click();
        continue;
      }
      const pTxt = mHost.querySelector('.st-prompt').textContent;
      const maskedEl = mHost.querySelector('.st-masked-word');
      const crateEl = mHost.querySelector('.st-crate-card');
      const allT = mCtrl.getCurrentRun().scenes.flatMap((s) => s.trials);
      const match = allT.find((t) => (maskedEl ? t.masked === maskedEl.textContent : !t.masked)
        && (crateEl ? (t.scene === 'crates' && t.word === crateEl.textContent) : t.scene !== 'crates')
        && pTxt.includes(t.prompt))
        || (crateEl && allT.find((t) => t.scene === 'crates' && t.word === crateEl.textContent))
        || allT.find((t) => pTxt.includes(t.prompt));
      expect(match, pTxt).toBeTruthy();
      choices.find((b) => b.getAttribute('data-st-choice') === match.target).click();
      mHost.querySelector('[data-st-action="next-trial"]').click();
    }
    expect(interludesSeen).toBe(2);
    expect(mHost.querySelector('[data-st-action="place-pending"]')).toBeTruthy();
  });

  it('adds 2-option blueprint wishes, vocab scaffolds, reversible storage, and plaque Read Aloud', () => {
    const dom = new JSDOM('<!doctype html><html><body><div id="m10"></div><div id="v10"></div></body></html>', { runScripts: 'outside-only', url: 'https://packets.test/' });
    const { window } = dom;
    window.eval(read('packets_story_trail.js'));

    // 1. Blueprint wish picker switches reward deterministically & updates worksheet
    const r = trailEngine.createStoryRun({ subject: 'phonics', words: ['ship', 'chip', 'chin', 'shin'], seed: 'wish-1' });
    expect(r.rewardOptions).toHaveLength(2);
    expect(r.rewardOptions[0].id).not.toBe(r.rewardOptions[1].id);

    const host = window.document.getElementById('m10');
    const starter = {
      day: 2,
      unlockedIds: ['brass-lamp'],
      placed: { workbench: { itemId: 'brass-lamp', zone: 'workbench', words: ['ship', 'chip'], title: 'T', seed: 's1', day: 1 } },
      companion: 'pip',
      wallPalette: 'parchment',
      log: []
    };
    window.localStorage.setItem(trailEngine.STORE_KEY, JSON.stringify(starter));
    const ctrl = window.AlloPacketStoryTrail.mountStoryTrail(host, {
      initialConfig: { subject: 'phonics', words: ['ship', 'chip', 'chin', 'shin'], seed: 'wish-1' }
    });
    const wishes = [...host.querySelectorAll('[data-st-wish]')];
    expect(wishes).toHaveLength(2);
    const secondWishId = wishes[1].getAttribute('data-st-wish');
    wishes[1].click();
    expect(ctrl.getCurrentRun().reward.id).toBe(secondWishId);
    expect(ctrl.getWorksheetHtml()).toContain(ctrl.getCurrentRun().reward.name);

    // 2. Plaque Kokoro word playback & reversible Move to Storage / Restore
    const played = [];
    const makeUri = (tag) => 'data:audio/webm;base64,' + Buffer.from(tag).toString('base64');
    window.AlloPacketStoryTrailVoices = {
      version: 1, engine: 'Kokoro-82M', voice: 'af_heart',
      words: { ship: makeUri('word:ship'), chip: makeUri('word:chip') },
      phonemes: { sh: makeUri('ph:sh') },
      cues: { fb_keep_going: makeUri('cue:fb_keep_going') }
    };
    window.Audio = function (src) {
      this.src = src;
      this.pause = () => {};
      this.addEventListener = (ev, fn) => { if (ev === 'ended') this._end = fn; };
      this.play = () => { played.push(src); return Promise.resolve(); };
    };
    host.querySelector('[data-st-zone="workbench"]').dispatchEvent(new window.Event('click'));
    const plaqueBtn = host.querySelector('[data-st-read-plaque="1"]');
    expect(plaqueBtn).toBeTruthy();
    plaqueBtn.click();
    expect(played[0]).toBe(makeUri('word:ship'));

    host.querySelector('[data-st-remove-zone="workbench"]').click();
    const afterRemove = ctrl.getCottageState();
    expect(afterRemove.placed.workbench).toBeUndefined();
    expect(afterRemove.unlockedIds).toContain('brass-lamp');

    host.querySelector('[data-st-zone="workbench"]').dispatchEvent(new window.Event('click'));
    expect(host.querySelector('[data-st-storage-plaque="workbench"]')).toBeTruthy();
    host.querySelector('[data-st-restore-item="brass-lamp"]').click();
    expect(ctrl.getCottageState().placed.workbench.itemId).toBe('brass-lamp');

    // 3. Vocabulary retry & solved scaffolds (zero target leakage on retry)
    const vHost = window.document.getElementById('v10');
    const vCtrl = window.AlloPacketStoryTrail.mountStoryTrail(vHost, {
      initialConfig: { subject: 'vocab', route: 'classic', words: trailEngine.DEFAULT_VOCAB_ENTRIES, seed: 'v-scaf-1' }
    });
    vCtrl.startTrail();
    const vt0 = vCtrl.getCurrentRun().scenes[0].trials[0];
    const vWrong = [...vHost.querySelectorAll('[data-st-choice]')].find((b) => b.getAttribute('data-st-choice') !== vt0.target);
    vWrong.click();
    const retryScaf = vHost.querySelector('[data-st-vocab-scaffold="retry"]');
    expect(retryScaf).toBeTruthy();
    expect(retryScaf.textContent).toContain('Sentence clue:');
    expect(retryScaf.textContent).not.toContain(vt0.target);
    const vRight = [...vHost.querySelectorAll('[data-st-choice]')].find((b) => b.getAttribute('data-st-choice') === vt0.target);
    vRight.click();
    const solvedScaf = vHost.querySelector('[data-st-vocab-scaffold="solved"]');
    expect(solvedScaf).toBeTruthy();
    expect(solvedScaf.textContent).toContain(vt0.vocabDef);
    expect(solvedScaf.textContent).toContain(vt0.word);

    // 4. Vocab Lantern retry shows meaning clue without leaking target word
    const vLantern = vCtrl.getCurrentRun().scenes.find((s) => s.id === 'lantern');
    expect(vLantern.trials[0].vocabDef).toBeTruthy();
    expect(vLantern.trials[0].vocabBlank).toBeTruthy();
  });

  it('adds visitor portraits, interactive companion greetings, errand summary + firm-up loop, 3-stop preview, and privacy-safe station link', () => {
    const svgDom = new JSDOM('<!doctype html><html><body></body></html>');
    for (const vid of ['oren', 'mina', 'bram', 'tessa']) {
      const svg = trailEngine.buildVisitorSvg(svgDom.window.document, vid);
      expect(svg.getAttribute('data-st-visitor-svg')).toBe(vid);
    }

    const dom = new JSDOM(read('packets-story-trail.html'), { runScripts: 'outside-only', url: 'https://packets.test/packets-story-trail.html' });
    const { window } = dom;
    window.eval(read('packets_di_example_builder.js'));
    window.eval(read('packets_story_trail.js'));
    window.eval(read('packets-story-trail.js'));
    window.document.dispatchEvent(new window.Event('DOMContentLoaded'));

    // Teacher 3-stop preview renders all 3 stops via DOM text
    const preview = window.document.getElementById('st-preview-body');
    expect(preview.querySelectorAll('.st-preview-stop')).toHaveLength(3);
    expect(preview.textContent).toContain('Blueprint wish options:');

    // Privacy-safe station link omits learner code name
    window.document.getElementById('st-learner').value = 'SecretStudent';
    let copied = '';
    Object.defineProperty(window.navigator, 'clipboard', {
      configurable: true,
      value: { writeText: (txt) => { copied = txt; return Promise.resolve(); } }
    });
    const copyBtn = window.document.getElementById('st-copy-link');
    copyBtn.click();
    const link = copyBtn.getAttribute('data-st-last-link') || copied;
    expect(link).toContain('#subject=phonics');
    expect(link).toContain('words=');
    expect(link).not.toContain('learner=');
    expect(link).not.toContain('SecretStudent');

    // Interactive companion greeting & visitor portrait
    const mount = window.document.getElementById('st-app');
    expect(mount.querySelector('.st-visitor-row [data-st-visitor-svg]')).toBeTruthy();
    const played = [];
    const makeUri = (tag) => 'data:audio/webm;base64,' + Buffer.from(tag).toString('base64');
    window.AlloPacketStoryTrailVoices = {
      version: 1, engine: 'Kokoro-82M', voice: 'af_heart',
      words: { ship: makeUri('word:ship') },
      phonemes: { sh: makeUri('ph:sh') },
      cues: {
        fb_keep_going: makeUri('cue:fb_keep_going'),
        di_model_intro: makeUri('cue:di_model_intro'),
        fb_nice: makeUri('cue:fb_nice'),
        fb_way_to_go: makeUri('cue:fb_way_to_go')
      }
    };
    window.Audio = function (src) { this.src = src; this.pause = () => {}; this.addEventListener = () => {}; this.play = () => { played.push(src); return Promise.resolve(); }; };
    mount.querySelector('[data-st-udl="readAloud"]').click();
    mount.querySelector('[data-st-companion-greet="1"]').click();
    const q1 = mount.querySelector('[data-st-companion-quip="1"]').textContent;
    mount.querySelector('[data-st-companion-greet="1"]').click();
    const q2 = mount.querySelector('[data-st-companion-quip="1"]').textContent;
    expect(q1).not.toBe(q2);
    expect(played.length).toBe(3);

    // End-of-errand summary + 1-click campfire firm-up next run
    const sHost = window.document.createElement('div');
    window.document.body.appendChild(sHost);
    const sCtrl = window.AlloPacketStoryTrail.mountStoryTrail(sHost, {
      initialConfig: { subject: 'phonics', route: 'classic', words: ['ship', 'chip', 'chin', 'shin'], seed: 'sum-1' }
    });
    sCtrl.startTrail();
    const first = sCtrl.getCurrentRun().scenes[0].trials[0];
    [...sHost.querySelectorAll('[data-st-choice]')].find((b) => b.getAttribute('data-st-choice') !== first.target).click();
    [...sHost.querySelectorAll('[data-st-choice]')].find((b) => b.getAttribute('data-st-choice') === first.target).click();
    sHost.querySelector('[data-st-action="next-trial"]').click();
    playCompleteRun(sHost, sCtrl);

    const summary = sHost.querySelector('[data-st-errand-summary="1"]');
    expect(summary).toBeTruthy();
    expect(summary.textContent).toContain('solved on the first try');
    expect(summary.textContent).toContain(first.word);
    sHost.querySelector('[data-st-action="place-pending"]').click();
    sHost.querySelector('[data-st-action="practice-firmup"]').click();
    expect(sCtrl.getCurrentRun().words).toContain(first.word);
    expect(sCtrl.getCurrentRun().seedRaw).toMatch(/^firmup-/);
  });

  it('adds cozy room glow, Craft Album drawer, Need a hint? button with supports.hint, and live item counter', () => {
    const svgDom = new JSDOM('<!doctype html><html><body></body></html>');
    const doc = svgDom.window.document;
    const golden = trailEngine.WEATHER_MOODS.find((m) => m.id === 'golden-hour');
    const cotGlow = trailEngine.buildCottageSvg(doc, golden, { workbench: { itemId: 'brass-lamp' } }, '', {}, 'parchment');
    expect(cotGlow.querySelector('[data-st-window-beam="1"]')).toBeTruthy();
    expect(cotGlow.querySelector('[data-st-cozy-glow="brass-lamp"]')).toBeTruthy();
    const obsGlow = trailEngine.buildObservatorySvg(doc, golden, { skylight: { itemId: 'stained-skylight' } }, '', {}, 'parchment');
    expect(obsGlow.querySelector('[data-st-cozy-glow="stained-skylight"]')).toBeTruthy();

    const dom = new JSDOM(read('packets-story-trail.html'), { runScripts: 'outside-only', url: 'https://packets.test/packets-story-trail.html' });
    const { window } = dom;
    window.eval(read('packets_di_example_builder.js'));
    window.eval(read('packets_story_trail.js'));
    window.eval(read('packets-story-trail.js'));
    window.document.dispatchEvent(new window.Event('DOMContentLoaded'));

    // Live item counter updates on input and preset click
    const cnt = window.document.getElementById('st-words-count');
    expect(cnt.textContent).toBe('(8 phonics words ready)');
    const wordsEl = window.document.getElementById('st-words');
    wordsEl.value = 'ship, chip, chin';
    wordsEl.dispatchEvent(new window.Event('input'));
    expect(cnt.textContent).toBe('(3 phonics words ready)');
    window.document.querySelector('[data-st-preset="make10"]').click();
    expect(cnt.textContent).toBe('(8 math facts ready)');

    // Craft Album opens with all 20 items & mutually excludes Trail Journal
    const mount = window.document.getElementById('st-app');
    const aHost = window.document.createElement('div');
    window.document.body.appendChild(aHost);
    window.localStorage.setItem(trailEngine.STORE_KEY, JSON.stringify({
      day: 3,
      unlockedIds: ['brass-lamp', 'herb-box'],
      placed: { workbench: { itemId: 'brass-lamp', zone: 'workbench', words: ['ship'], title: 'T', seed: '1', day: 1 } },
      companion: 'pip',
      wallPalette: 'parchment',
      log: []
    }));
    const aCtrl = window.AlloPacketStoryTrail.mountStoryTrail(aHost, {
      initialConfig: { subject: 'math', route: 'classic', words: ['6 + 4', '7 + 3', '8 + 2', '5 + 5'], seed: 'hint-1' }
    });
    aHost.querySelector('[data-st-action="toggle-album"]').click();
    const album = aHost.querySelector('[data-st-album="1"]');
    expect(album).toBeTruthy();
    expect(album.querySelectorAll('.st-album-card')).toHaveLength(20);
    expect(album.querySelectorAll('[data-st-album-locked="1"]')).toHaveLength(18);
    expect(album.textContent).toContain('Placed');
    expect(album.textContent).toContain('In storage');

    aHost.querySelector('[data-st-action="toggle-journal"]').click();
    expect(aHost.querySelector('[data-st-journal="1"]')).toBeTruthy();
    expect(aHost.querySelector('[data-st-album="1"]')).toBeNull();

    // Need a hint? shows hint & math visual WITHOUT adding to satchel, and records supports.hint
    aCtrl.startTrail();
    aHost.querySelector('[data-st-action="show-hint"]').click();
    expect(aHost.querySelector('.st-feedback').getAttribute('data-st-hint-shown')).toBe('1');
    expect(aHost.querySelector('.st-feedback').textContent).toMatch(/^Hint: /);
    expect(aHost.textContent).toContain('Satchel: 0');
    expect(aHost.querySelector('[data-st-math-visual="retry"]')).toBeTruthy();

    const t0 = aCtrl.getCurrentRun().scenes[0].trials[0];
    [...aHost.querySelectorAll('[data-st-choice]')].find((b) => b.getAttribute('data-st-choice') === t0.target).click();
    aHost.querySelector('[data-st-action="next-trial"]').click();
    const res = playCompleteRun(aHost, aCtrl);
    expect(res.items[0].supports.hint).toBe(1);
    expect(resultsReader.readJson(res).ok).toBe(true);
    expect(mount.querySelector('[data-st-action="toggle-album"]')).toBeTruthy();
  });

  it('adds teacher-list-first contrasts, sky mood picker, richer 5-stop art, cottage word-wall review, and Lesson Block entry', () => {
    const lessonBlock = require('../packets_lesson_block.js');
    expect(lessonBlock.STUDIO_CATALOG.story_trail).toEqual({
      label: "Wordwright's Cottage (Story Trail)",
      href: 'packets-story-trail.html',
      supportsWords: true,
      supportsLearners: false
    });

    // 1. Teacher-list-first minimal-pair distractors keep target-list neighbors
    const dg = ['ship', 'chip', 'chin', 'shin', 'shop', 'chop', 'chat', 'shut'];
    let checkedChip = 0;
    for (let i = 1; i <= 20; i++) {
      const r = trailEngine.createStoryRun({ subject: 'phonics', words: dg, seed: 'pool-' + i, stop1: 'brook' });
      const chipTrial = r.scenes[0].trials.find((t) => t.target === 'chip');
      if (chipTrial) {
        checkedChip += 1;
        const fromPool = chipTrial.choices.filter((c) => c !== 'chip' && dg.includes(c));
        expect(fromPool.length).toBeGreaterThanOrEqual(2);
      }
    }
    expect(checkedChip).toBeGreaterThan(0);

    // 2. Richer static 5-stop storybook SVG details
    const svgDom = new JSDOM('<!doctype html><html><body></body></html>');
    const doc = svgDom.window.document;
    expect(trailEngine.buildSceneBackdropSvg(doc, 'brook', null, { solved: 1, total: 4 }).querySelector('[data-st-scene-detail="reeds"]')).toBeTruthy();
    expect(trailEngine.buildSceneBackdropSvg(doc, 'train', null, { solved: 2, total: 4 }).querySelector('[data-st-scene-detail="couplings"]')).toBeTruthy();
    expect(trailEngine.buildSceneBackdropSvg(doc, 'crates', null, { solved: 0, total: 4 }).querySelector('[data-st-scene-detail="lighthouse"]')).toBeTruthy();
    expect(trailEngine.buildSceneBackdropSvg(doc, 'garden', null, { solved: 0, total: 4 }).querySelector('[data-st-scene-detail="tree-fruit"]')).toBeTruthy();
    expect(trailEngine.buildSceneBackdropSvg(doc, 'lantern', null, { solved: 1, total: 2 }).querySelector('[data-st-scene-detail="stars"]')).toBeTruthy();

    // 3. Sky mood picker persists & round-trips in backup; Word-Wall review launches focused trail
    const dom = new JSDOM('<!doctype html><html><body><div id="m13"></div></body></html>', { runScripts: 'outside-only', url: 'https://packets.test/' });
    const { window } = dom;
    window.eval(read('packets_story_trail.js'));
    const starter = {
      day: 3,
      unlockedIds: ['brass-lamp', 'herb-box'],
      placed: {
        workbench: { itemId: 'brass-lamp', zone: 'workbench', words: ['ship', 'chip', 'chin'], title: 'A', seed: '1', day: 1 },
        window: { itemId: 'herb-box', zone: 'window', words: ['shin', 'shop', 'ship'], title: 'B', seed: '2', day: 2 }
      },
      companion: 'pip',
      wallPalette: 'parchment',
      weatherPref: 'auto',
      log: []
    };
    expect(trailEngine.collectCottageWords(starter)).toEqual(['ship', 'chip', 'chin', 'shin', 'shop']);
    window.localStorage.setItem(trailEngine.STORE_KEY, JSON.stringify(starter));

    const host = window.document.getElementById('m13');
    const ctrl = window.AlloPacketStoryTrail.mountStoryTrail(host, {
      initialConfig: { subject: 'phonics', words: dg, seed: 'digraphs-1' }
    });
    const seedWeatherLabel = ctrl.getCurrentRun().weather.label;
    host.querySelector('[data-st-sky="misty-morning"]').click();
    expect(host.querySelector('.st-hud-meta').textContent).toContain('Misty Morning');
    expect(ctrl.getCottageState().weatherPref).toBe('misty-morning');
    const bk = trailEngine.importCottageBackup(ctrl.exportBackupJson());
    expect(bk.ok && bk.cottage.weatherPref).toBe('misty-morning');
    host.querySelector('[data-st-sky="auto"]').click();
    expect(host.querySelector('.st-hud-meta').textContent).toContain(seedWeatherLabel);

    host.querySelector('[data-st-action="toggle-journal"]').click();
    const wall = host.querySelector('[data-st-word-wall="1"]');
    expect(wall).toBeTruthy();
    expect(wall.querySelectorAll('.st-word-chip')).toHaveLength(5);
    host.querySelector('[data-st-action="review-cottage-words"]').click();
    expect(ctrl.getCurrentRun().title).toBe('Cottage Cumulative Review');
    expect(ctrl.getCurrentRun().seedRaw).toMatch(/^review-/);
  });

  it('prevents giveaway hints across all stops/subjects and upgrades SVG gradients & UDL-safe animations', () => {
    const wordSets = [
      ['ship', 'chip', 'chin', 'shin', 'shop', 'chop', 'chat', 'shut'],
      ['cat', 'hat', 'map', 'sun', 'cup', 'bug', 'dog', 'log'],
      ['cap', 'cape', 'hop', 'hope', 'kit', 'kite', 'tap', 'tape'],
      ['plan', 'clap', 'flip', 'slip', 'stop', 'step', 'frog', 'drum']
    ];
    for (const words of wordSets) {
      for (let i = 1; i <= 10; i++) {
        const r = trailEngine.createStoryRun({ subject: 'phonics', words, seed: 'nh-' + i });
        for (const s of r.scenes) {
          for (const tr of s.trials) {
            if (s.id === 'brook' || s.id === 'garden') {
              expect(tr.hint).not.toContain(' \u00b7 ');
              expect(tr.hint).not.toContain('"' + tr.target + '"');
            }
            if (s.id === 'crates' && s.bins) {
              const winBin = s.bins.find((b) => b.id === tr.target);
              expect(tr.hint).not.toContain(winBin.label);
            }
          }
        }
      }
    }
    const mathSets = [
      ['6 + 4', '7 + 3', '8 + 2', '5 + 5', '9 + 3', '4 + 3', '8 + 4', '6 + 2'],
      ['12 - 5', '14 - 6', '11 - 4', '15 - 7', '13 - 8', '16 - 9', '10 - 3', '18 - 9']
    ];
    for (const facts of mathSets) {
      for (let i = 1; i <= 10; i++) {
        const r = trailEngine.createStoryRun({ subject: 'math', words: facts, seed: 'mh-' + i, stop2: 'crates' });
        const crates = r.scenes.find((s) => s.id === 'crates');
        for (const tr of crates.trials) {
          expect(tr.hint).not.toMatch(/\(\d+\)/);
        }
      }
    }

    // Hint button disables itself & says 'Hint shown' once clicked
    const dom = new JSDOM('<!doctype html><html><body><div id="h14"></div></body></html>', { runScripts: 'outside-only', url: 'https://packets.test/' });
    dom.window.eval(read('packets_story_trail.js'));
    const host = dom.window.document.getElementById('h14');
    const ctrl = dom.window.AlloPacketStoryTrail.mountStoryTrail(host, {
      initialConfig: { subject: 'phonics', route: 'classic', words: ['ship', 'chip', 'chin', 'shin'], seed: 'hint-btn-1' }
    });
    ctrl.startTrail();
    const hb = host.querySelector('[data-st-action="show-hint"]');
    hb.click();
    expect(hb.disabled).toBe(true);
    expect(hb.textContent).toBe('Hint shown');

    // Upgraded SVG gradients, architectural art, and gentle animation classes
    const doc = dom.window.document;
    const cot = trailEngine.buildCottageSvg(doc, null, {}, '', {}, 'parchment');
    expect(cot.querySelector('linearGradient')).toBeTruthy();
    expect(cot.querySelector('[data-st-art="curtains"]')).toBeTruthy();
    expect(cot.querySelector('[data-st-art="mantle"]')).toBeTruthy();
    expect(cot.querySelector('.st-anim-flame')).toBeTruthy();

    const porch = trailEngine.buildPorchSvg(doc, null, {}, '', {});
    expect(porch.querySelector('linearGradient')).toBeTruthy();
    expect(porch.querySelector('[data-st-art="walkway"]')).toBeTruthy();

    const obs = trailEngine.buildObservatorySvg(doc, null, {}, '', {}, 'sage');
    expect(obs.querySelector('linearGradient')).toBeTruthy();
    expect(obs.querySelector('[data-st-art="rafters"]')).toBeTruthy();

    expect(trailEngine.buildSceneBackdropSvg(doc, 'brook', null, { solved: 1, total: 4 }).querySelector('.st-anim-sway')).toBeTruthy();
    expect(trailEngine.buildSceneBackdropSvg(doc, 'train', null, { solved: 1, total: 4 }).querySelector('.st-anim-puff')).toBeTruthy();
    expect(trailEngine.buildSceneBackdropSvg(doc, 'crates', null, { solved: 1, total: 4 }).querySelector('.st-anim-bob')).toBeTruthy();
    expect(trailEngine.buildSceneBackdropSvg(doc, 'lantern', null, { solved: 1, total: 2 }).querySelector('.st-anim-twinkle')).toBeTruthy();

    const css = read('packets-story-trail.css');
    expect(css).toContain('data-st-reduced-motion="1"');
    expect(css).toContain('data-st-calm="1"');
    expect(css).toContain('prefers-reduced-motion: reduce');
  });

  it('M15: replaces browser TTS with pre-recorded Kokoro-82M voices, adds media-src CSP, and keeps clues leak-free', () => {
    const html = read('packets-story-trail.html');
    expect(html).toContain('media-src data: blob:;');
    expect(html).toContain("connect-src 'none'");
    expect(html).not.toContain('src="packets_story_trail_kokoro_bank.js"');
    expect(html).toContain('packets_story_trail_kokoro_bank.js'); // disclosed accurately in proof panel
    expect(html).toContain('Keyboard:');

    const engineSrc = read('packets_story_trail.js');
    expect(engineSrc).not.toMatch(/speechSynthesis|SpeechSynthesisUtterance/);

    const siteBuild = read('dev-tools/build_packets_site.cjs');
    expect(siteBuild).toContain('packets_story_trail_kokoro_bank.js');

    const kokoroBank = require(path.join(ROOT, 'packets_story_trail_kokoro_bank.js'));
    expect(kokoroBank.engine).toBe('Kokoro-82M');
    expect(kokoroBank.voice).toBe('af_heart');
    const audioRe = /^data:audio\/(?:wav|x-wav|wave|mpeg|mp3|ogg|webm)(?:;[a-z0-9.=+-]+)?;base64,[A-Za-z0-9+/=]+$/i;
    expect(Object.keys(kokoroBank.words).length).toBeGreaterThanOrEqual(136);
    ['ship', 'chip', 'chin', 'shin', 'basket', 'magnet', 'habitat', 'evaporate'].forEach((w) => {
      expect(kokoroBank.words[w], 'missing word ' + w).toMatch(audioRe);
    });
    ['sh', 'ch', 'th', 'a', 'e', 'i', 'o', 'u'].forEach((p) => {
      expect(kokoroBank.phonemes[p], 'missing phoneme ' + p).toMatch(audioRe);
    });
    ['fb_amazing', 'fb_keep_going', 'fb_try_again', 'fb_listen_again', 'di_spelling_listen', 'di_vocab_context', 'di_math_model'].forEach((c) => {
      expect(kokoroBank.cues[c], 'missing cue ' + c).toMatch(audioRe);
    });

    const dom = new JSDOM('<!doctype html><html><body><div id="m15"></div></body></html>', { runScripts: 'outside-only' });
    const { window } = dom;
    window.AlloPacketStoryTrailVoices = kokoroBank;
    const played = [];
    window.Audio = function (src) {
      this.src = src;
      this.pause = () => {};
      this.addEventListener = () => {};
      this.play = () => { played.push(src); return Promise.resolve(); };
    };
    window.eval(engineSrc);

    const host = window.document.getElementById('m15');
    const ctrl = window.AlloPacketStoryTrail.mountStoryTrail(host, {
      initialConfig: { subject: 'phonics', route: 'classic', words: ['ship', 'chip', 'chin', 'shin'], seed: 'kokoro-m15' }
    });
    ctrl.startTrail();

    // Brook clue audio plays clueWord (never target word!)
    const firstTrial = ctrl.getCurrentRun().scenes[0].trials[0];
    expect(firstTrial.clueWord).toBeTruthy();
    expect(firstTrial.clueWord).not.toBe(firstTrial.target);
    const clueBtn = host.querySelector('[data-st-read-clue="1"]');
    expect(clueBtn.textContent).toContain(firstTrial.clueWord);
    clueBtn.click();
    expect(played[0]).toBe(kokoroBank.words[firstTrial.clueWord]);
    expect(played[0]).not.toBe(kokoroBank.words[firstTrial.target]);

    // Solving reveals clickable Elkonin phoneme tiles + Hear word button
    const rightBtn = [...host.querySelectorAll('[data-st-choice]')].find((b) => b.getAttribute('data-st-choice') === firstTrial.target);
    rightBtn.click();
    const hearSolved = host.querySelector('[data-st-post-decode="1"] [data-st-audio="1"]');
    expect(hearSolved).toBeTruthy();
    hearSolved.click();
    expect(played[played.length - 1]).toBe(kokoroBank.words[firstTrial.target]);

    const tile = host.querySelector('[data-st-phoneme-tile]');
    expect(tile).toBeTruthy();
    const g = tile.getAttribute('data-st-phoneme-tile');
    tile.click();
    expect(played[played.length - 1]).toBe(kokoroBank.phonemes[g]);

    // Standalone HTML embeds subset of Kokoro voice bank when loaded on window
    const standalone = window.AlloPacketStoryTrail.buildStandaloneStoryTrailHtml({ subject: 'phonics', words: ['ship', 'chip'], seed: 'st-standalone' });
    expect(standalone).toContain('window.AlloPacketStoryTrailVoices=');
    expect(standalone).toContain('media-src data:;');
  });

  it('M16: covers 100% of phonemes across 136 words, adds blend wave, fixes solved-card layout, enriches SVGs, and adds audio hotkeys + teacher coverage note', () => {
    const kokoroBank = require(path.join(ROOT, 'packets_story_trail_kokoro_bank.js'));
    expect(Object.keys(kokoroBank.cues).length).toBe(27);
    ['fb_excellent', 'fb_perfect', 'fb_super', 'fb_terrific', 'fb_wow', 'fb_almost', 'fb_try_again_listen', 'inst_blending'].forEach((ck) => {
      expect(kokoroBank.cues[ck], 'missing cue ' + ck).toBeTruthy();
    });

    const engineSrc = read('packets_story_trail.js');
    const diSrc = read('packets_di_example_builder.js');
    const dom = new JSDOM(read('packets-story-trail.html'), { runScripts: 'outside-only' });
    const { window } = dom;
    window.AlloPacketStoryTrailVoices = kokoroBank;
    const played = [];
    const audioInstances = [];
    window.Audio = function (src) {
      this.src = src;
      this.pause = () => {};
      this.addEventListener = (ev, fn) => { if (ev === 'ended') this._end = fn; };
      this.play = () => { played.push(src); return Promise.resolve(); };
      audioInstances.push(this);
    };
    window.eval(diSrc);
    window.eval(engineSrc);
    window.eval(read('packets-story-trail.js'));
    window.document.dispatchEvent(new window.Event('DOMContentLoaded'));

    // 100% phoneme clip resolution across ALL 136 bank words (including liquid/qu and weather/ea)
    const api = window.AlloPacketStoryTrail;
    const liquidSteps = api.lookupKokoroPhonemeSteps(window, 'liquid');
    expect(liquidSteps.some((s) => s.grapheme === 'qu')).toBe(true);
    expect(liquidSteps.filter((s) => s.grapheme === 'qu').length).toBe(2); // k + w
    expect(api.resolvePhonemeClips(kokoroBank, 'ea', 'weather')).toEqual([kokoroBank.phonemes.e]);
    expect(api.resolvePhonemeClips(kokoroBank, 'ea', 'leaf')).toEqual([kokoroBank.phonemes.ee]);
    Object.keys(kokoroBank.words).forEach((w) => {
      expect(api.lookupKokoroPhonemes(window, w).length, 'zero phonemes for ' + w).toBeGreaterThan(0);
    });

    // Teacher coverage indicator updates cleanly when bank is loaded
    window.dispatchEvent(new window.Event('st:voices-loaded'));
    expect(window.document.getElementById('st-words-count').textContent).toContain('Kokoro audio: 8/8 ready');

    // Train stop uses interactive clickable sound tiles + synchronized Blend wave + keyboard hotkeys
    const tHost = window.document.createElement('div');
    window.document.body.appendChild(tHost);
    const tCtrl = api.mountStoryTrail(tHost, {
      initialConfig: { subject: 'phonics', stop1: 'train', stop2: 'crates', words: ['ship', 'chip', 'chin', 'shin'], seed: 'm16-train' }
    });
    tCtrl.startTrail();
    expect(tHost.querySelector('[data-st-sound-box="train"]')).toBeTruthy();
    expect(tHost.querySelectorAll('.st-map-sep').length).toBe(3);

    // Hotkey 'h' triggers Hear each sound
    const countBeforeH = played.length;
    tHost.querySelector('.st-shell').dispatchEvent(new window.KeyboardEvent('keydown', { key: 'h', bubbles: true }));
    expect(played.length).toBeGreaterThan(countBeforeH);

    // Clicking Blend sounds highlights first tile synchronously
    const blendBtn = tHost.querySelector('[data-st-blend-seq="1"]');
    expect(blendBtn).toBeTruthy();
    blendBtn.click();
    const tiles = [...tHost.querySelectorAll('[data-st-phoneme-tile]')];
    expect(tiles[0].classList.contains('st-audio-playing')).toBe(true);

    // Solved card places title+charm in .st-reward-head and buttons in .st-reward-actions
    const tr0 = tCtrl.getCurrentRun().scenes[0].trials[0];
    [...tHost.querySelectorAll('[data-st-choice]')].find((b) => b.getAttribute('data-st-choice') === tr0.target).click();
    const rCard = tHost.querySelector('[data-st-post-decode="1"]');
    expect(rCard.querySelector('.st-reward-head .st-charm-svg')).toBeTruthy();
    expect(rCard.querySelector('.st-reward-actions [data-st-audio="1"]')).toBeTruthy();
    expect(rCard.querySelector('.st-reward-actions [data-st-action="next-trial"]')).toBeTruthy();

    // Richer SVG scene details (lantern campfire, crates harbor water, train car windows, cottage charms)
    const doc = window.document;
    expect(api.buildSceneBackdropSvg(doc, 'lantern', null, { solved: 1, total: 2 }).querySelector('[data-st-scene-detail="campfire"]')).toBeTruthy();
    expect(api.buildSceneBackdropSvg(doc, 'crates', null, { solved: 1, total: 4 }).querySelector('[data-st-scene-detail="water"]')).toBeTruthy();
    expect(api.buildCharmSvg(doc, 'home', 32).querySelector('polygon')).toBeTruthy();
    expect(api.buildCharmSvg(doc, 'tile', 32).querySelector('path')).toBeTruthy();
  });

  it('M17: prevents vocab train audio spoiler, enables phonics lantern dictation, makes Word Wall & Craft Album interactive, and enriches room art', () => {
    const kokoroBank = require(path.join(ROOT, 'packets_story_trail_kokoro_bank.js'));
    const dom = new JSDOM('<!doctype html><html><body><div id="v17"></div><div id="p17"></div><div id="c17"></div></body></html>', { url: 'http://127.0.0.1/', runScripts: 'outside-only' });
    const { window } = dom;
    window.AlloPacketStoryTrailVoices = kokoroBank;
    const played = [];
    window.Audio = function (src) {
      this.src = src;
      this.pause = () => {};
      this.addEventListener = () => {};
      this.play = () => { played.push(src); return Promise.resolve(); };
    };
    window.eval(read('packets_di_example_builder.js'));
    window.eval(read('packets_story_trail.js'));
    const api = window.AlloPacketStoryTrail;

    // 1. Vocab train must NEVER render Hear word (target spoiler!) — only Hear direction (di_vocab_context)
    const vHost = window.document.getElementById('v17');
    const vCtrl = api.mountStoryTrail(vHost, {
      initialConfig: { subject: 'vocab', stop1: 'train', stop2: 'garden', words: api.DEFAULT_VOCAB_ENTRIES, seed: 'm17-vocab' }
    });
    vCtrl.startTrail();
    expect(vHost.querySelector('[data-st-audio="1"]')).toBeNull();
    const dirBtn = vHost.querySelector('[data-st-read-clue="1"]');
    expect(dirBtn).toBeTruthy();
    dirBtn.click();
    expect(played[0]).toBe(kokoroBank.cues.di_vocab_context);

    // 2. Phonics lantern enables Hear word (orthographic dictation while ___ hides missing letters) + Hear direction
    const pHost = window.document.getElementById('p17');
    const pCtrl = api.mountStoryTrail(pHost, {
      initialConfig: { subject: 'phonics', stop1: 'brook', stop2: 'crates', words: ['ship', 'chip', 'chin', 'shin'], seed: 'm17-lantern' }
    });
    pCtrl.startTrail();
    let guard = 0;
    while (guard < 40 && !(pHost.querySelector('.st-scene-head h2') && pHost.querySelector('.st-scene-head h2').textContent.includes('Lantern Signpost'))) {
      guard += 1;
      const enterStop = pHost.querySelector('[data-st-action="enter-stop"]');
      if (enterStop) { enterStop.click(); continue; }
      const nextBtn = pHost.querySelector('[data-st-action="next-trial"]');
      if (nextBtn) { nextBtn.click(); continue; }
      const choices = [...pHost.querySelectorAll('[data-st-choice]')];
      const run = pCtrl.getCurrentRun();
      const idxScene = pHost.querySelector('.st-scene-head h2').textContent.includes('Brook') ? 0 : 1;
      const crateEl = pHost.querySelector('.st-crate-card');
      const promptTxt = pHost.querySelector('.st-prompt').textContent;
      const tr = run.scenes[idxScene].trials.find((t) => (crateEl ? t.word === crateEl.textContent : promptTxt.includes(t.prompt)));
      choices.find((b) => b.getAttribute('data-st-choice') === tr.target).click();
    }
    const lanternTrial = pCtrl.getCurrentRun().scenes[2].trials[0];
    const lWordBtn = pHost.querySelector('[data-st-audio="1"]');
    const lDirBtn = pHost.querySelector('[data-st-read-clue="1"]');
    expect(lWordBtn).toBeTruthy();
    expect(lDirBtn).toBeTruthy();
    lWordBtn.click();
    expect(played[played.length - 1]).toBe(kokoroBank.words[lanternTrial.word]);
    lDirBtn.click();
    expect(played[played.length - 1]).toBe(kokoroBank.cues.di_spelling_listen);

    // 3. Interactive talking Cottage Word Wall & Craft Album jump-to-room
    api.saveCottageState(window, {
      placed: { workbench: { itemId: 'brass-lamp', zone: 'workbench', words: ['ship', 'chip', 'chin', 'shin'], title: 'Digraphs', seed: 's1', day: 1 } },
      unlockedIds: ['brass-lamp'],
      day: 2,
      log: [{ day: 1, date: '2026-12-18', title: 'Digraphs', subject: 'phonics', firstTryPct: 100, itemName: 'Brass Reading Lamp', seed: 's1' }]
    });
    const cHost = window.document.getElementById('c17');
    api.mountStoryTrail(cHost, { initialConfig: { subject: 'phonics', words: ['ship', 'chip', 'chin', 'shin'], seed: 'm17-cot' } });

    cHost.querySelector('[data-st-action="toggle-journal"]').click();
    const wallBtn = cHost.querySelector('[data-st-wall-word="ship"]');
    expect(wallBtn).toBeTruthy();
    wallBtn.click();
    expect(played[played.length - 1]).toBe(kokoroBank.words.ship);

    cHost.querySelector('[data-st-action="toggle-album"]').click();
    expect(cHost.querySelector('.st-album-charm-locked')).toBeTruthy();
    const jumpBtn = cHost.querySelector('[data-st-album-jump="brass-lamp"]');
    expect(jumpBtn).toBeTruthy();
    jumpBtn.click();
    expect(cHost.querySelector('[data-st-album="1"]')).toBeNull();
    expect(cHost.querySelector('[data-st-plaque="workbench"]')).toBeTruthy();

    // 4. Enriched Cottage & Porch SVG details
    const doc = window.document;
    const cot = api.buildCottageSvg(doc, null, {}, '', {}, 'parchment');
    expect(cot.querySelector('[data-st-art="wall-clock"]')).toBeTruthy();
    expect(cot.querySelector('[data-st-art="welcome-mat"]')).toBeTruthy();
    const porch = api.buildPorchSvg(doc, null, {}, '', {});
    expect(porch.querySelector('[data-st-art="gable-window"]')).toBeTruthy();
    expect(porch.querySelector('[data-st-art="welcome-mat"]')).toBeTruthy();
  });

  it('M18: auto-loads Kokoro voices on standalone export, stops audio on transitions, and enriches Observatory art', async () => {
    const kokoroBank = require(path.join(ROOT, 'packets_story_trail_kokoro_bank.js'));
    const dom = new JSDOM(read('packets-story-trail.html'), { url: 'http://127.0.0.1/', runScripts: 'outside-only' });
    const { window } = dom;
    let paused = 0;
    window.Audio = function (src) {
      this.src = src;
      this.pause = () => { paused += 1; };
      this.addEventListener = () => {};
      this.play = () => Promise.resolve();
    };
    let capturedHtml = '';
    let ensureCalled = 0;
    window.Blob = class { constructor(parts) { capturedHtml = parts.join(''); } };
    window.URL.createObjectURL = () => 'blob:mock';
    window.URL.revokeObjectURL = () => {};
    window.HTMLAnchorElement.prototype.click = () => {};

    window.eval(read('packets_di_example_builder.js'));
    window.eval(read('packets_story_trail.js'));
    const api = window.AlloPacketStoryTrail;
    const origEnsure = api.ensureKokoroVoices;
    api.ensureKokoroVoices = () => {
      ensureCalled += 1;
      window.AlloPacketStoryTrailVoices = kokoroBank;
      return Promise.resolve(kokoroBank);
    };
    window.eval(read('packets-story-trail.js'));
    window.document.dispatchEvent(new window.Event('DOMContentLoaded'));

    // Standalone export auto-loads Kokoro bank even before user toggles Kokoro voice
    window.document.getElementById('st-export-student-html').click();
    await new Promise((r) => setTimeout(r, 20));
    expect(ensureCalled).toBe(1);
    expect(capturedHtml).toContain('window.AlloPacketStoryTrailVoices=');
    expect(window.document.getElementById('st-teacher-status').textContent).toContain('with embedded Kokoro voices');

    // Stopping audio on navigation transitions (Back to Cottage)
    api.ensureKokoroVoices = origEnsure;
    const mount = window.document.getElementById('st-app');
    mount.querySelector('[data-st-action="start-trail"]').click();
    const audioBtn = mount.querySelector('[data-st-read-clue="1"], [data-st-audio="1"]');
    audioBtn.click();
    const pausedBefore = paused;
    [...mount.querySelectorAll('button')].find((b) => b.textContent === 'Back to Cottage').click();
    expect(paused).toBeGreaterThan(pausedBefore);

    // Enriched Observatory SVG art (crescent/stars + attic hatch) clear of zones
    const obs = api.buildObservatorySvg(window.document, null, {}, '', {}, 'parchment');
    expect(obs.querySelector('[data-st-art="attic-stars"]')).toBeTruthy();
    expect(obs.querySelector('[data-st-art="attic-hatch"]')).toBeTruthy();
  });

  it('M19: expands Kokoro bank to 359 words, adds storybook recap, badges, native progress bar, and tap-to-count math dots', () => {
    const kokoroBank = require(path.join(ROOT, 'packets_story_trail_kokoro_bank.js'));
    expect(Object.keys(kokoroBank.words).length).toBeGreaterThanOrEqual(350);
    ['rain', 'boat', 'moon', 'star', 'cloud', 'storm', 'adapt', 'shelter', 'observe', 'survive', 'predict', 'compare', 'evidence', 'evaluate'].forEach((w) => {
      expect(kokoroBank.words[w], 'missing expanded word ' + w).toBeTruthy();
    });

    const dom = new JSDOM('<!doctype html><html><body><div id="m19"></div><div id="c19"></div></body></html>', { url: 'http://127.0.0.1/', runScripts: 'outside-only' });
    const { window } = dom;
    window.eval(read('packets_di_example_builder.js'));
    window.eval(read('packets_story_trail.js'));
    const api = window.AlloPacketStoryTrail;

    // 1. Tap-to-count concrete dots on math retry (+ ten-frames & * arrays); division retry stays empty trays
    const mHost = window.document.getElementById('m19');
    const mCtrl = api.mountStoryTrail(mHost, {
      initialConfig: { subject: 'math', stop1: 'brook', stop2: 'garden', words: ['6 + 4', '7 + 3', '8 + 2', '5 + 5'], seed: 'm19-math' }
    });
    mCtrl.startTrail();
    const first = mCtrl.getCurrentRun().scenes[0].trials[0];
    [...mHost.querySelectorAll('[data-st-choice]')].find((b) => b.getAttribute('data-st-choice') !== first.target).click();
    const dots = [...mHost.querySelectorAll('[data-st-math-dot="1"]')];
    expect(dots.length).toBeGreaterThan(0);
    dots[0].dispatchEvent(new window.Event('click'));
    dots[1].dispatchEvent(new window.Event('click'));
    expect(mHost.querySelector('[data-st-math-counter="1"]').textContent).toBe('Counted: 2');

    // Division retry keeps trays empty (zero quotient leakage)
    const divSvg = api.buildMathVisualSvg(window.document, '12 / 3', 'retry', { onDotClick: () => {} });
    expect(divSvg.querySelectorAll('[data-st-math-dot="1"]').length).toBe(0);

    // 2. Native <progress> room bar + badges shelf + earned badges + deterministic storybook recap
    const sampleState = {
      placed: {
        workbench: { itemId: 'brass-lamp', zone: 'workbench', words: ['ship'], title: 'T1', seed: 's1', day: 1 },
        bookshelf: { itemId: 'story-shelf', zone: 'bookshelf', words: ['chip'], title: 'T2', seed: 's2', day: 2 },
        rug: { itemId: 'patchwork-rug', zone: 'rug', words: ['chin'], title: 'T3', seed: 's3', day: 3 }
      },
      unlockedIds: ['brass-lamp', 'story-shelf', 'patchwork-rug'],
      day: 4,
      log: [
        { day: 1, date: '2026-12-16', title: 'T1', subject: 'phonics', firstTryPct: 100, itemName: 'Brass Reading Lamp', seed: 's1' },
        { day: 2, date: '2026-12-17', title: 'T2', subject: 'phonics', firstTryPct: 100, itemName: 'Storybook Shelf', seed: 's2' },
        { day: 3, date: '2026-12-18', title: 'T3', subject: 'phonics', firstTryPct: 100, itemName: 'Patchwork Hearth Rug', seed: 's3' }
      ]
    };
    const earned = api.getEarnedStoryBadges(sampleState).map((b) => b.id);
    expect(earned).toContain('first-hearth');
    expect(earned).toContain('porch-builder');
    expect(earned).toContain('story-keeper');

    api.saveCottageState(window, sampleState);
    const cHost = window.document.getElementById('c19');
    const cCtrl = api.mountStoryTrail(cHost, { initialConfig: { subject: 'phonics', words: ['ship', 'chip', 'chin', 'shin'], seed: 'm19-cot' } });
    const prog = cHost.querySelector('[data-st-room-progress="1"] progress');
    expect(prog).toBeTruthy();
    expect(prog.value).toBe(3);
    expect(cHost.querySelector('[data-st-room-progress="1"]').textContent).toContain('3 more total to unlock Observatory');
    cHost.querySelector('[data-st-action="toggle-album"]').click();
    expect(cHost.querySelector('[data-st-badge-earned="porch-builder"]')).toBeTruthy();

    const recap = api.buildErrandStoryRecap({ firstTryCount: 7, totalCount: 8, missedWords: ['chin'] }, cCtrl.getCurrentRun(), sampleState);
    expect(recap).toContain('7 of 8 on the first try');
    expect(recap).toContain('chin');
    expect(recap).toContain(cCtrl.getCurrentRun().reward.name);
  });

  it('M20: detects vowel-team and r-controlled sort bins, removes fallback spelling giveaway, adds presets & postcard badges', () => {
    const kokoroBank = require(path.join(ROOT, 'packets_story_trail_kokoro_bank.js'));
    const dom = new JSDOM(read('packets-story-trail.html'), { url: 'http://127.0.0.1/', runScripts: 'outside-only' });
    const { window } = dom;
    window.AlloPacketStoryTrailVoices = kokoroBank;
    const played = [];
    window.Audio = function (src) {
      this.src = src;
      this.pause = () => {};
      this.addEventListener = () => {};
      this.play = () => { played.push(src); return Promise.resolve(); };
    };
    window.eval(read('packets_di_example_builder.js'));
    window.eval(read('packets_story_trail.js'));
    window.eval(read('packets-story-trail.js'));
    window.document.dispatchEvent(new window.Event('DOMContentLoaded'));
    const api = window.AlloPacketStoryTrail;

    // Vowel-team preset & Science-of-Reading crate bins + non-giveaway fallback clue
    window.document.querySelector('[data-st-preset="vowelTeams"]').click();
    expect(window.document.getElementById('st-words-count').textContent).toContain('Kokoro audio: 8/8 ready');
    const vtRun = api.createStoryRun({ subject: 'phonics', route: 'classic', words: ['rain', 'boat', 'team', 'seed', 'snow', 'moon', 'play', 'float'], seed: 'vt-1' });
    expect(vtRun.scenes[1].bins.some((b) => /^vt-/.test(b.id))).toBe(true);
    vtRun.scenes[0].trials.forEach((tr) => {
      expect(tr.prompt).not.toContain(' · ');
      if (tr.soundBlendFallback) expect(tr.prompt).toMatch(/Riddle:|Listen to each sound/);
    });

    // R-controlled preset & Science-of-Reading crate bins + bossy-r lantern targets
    window.document.querySelector('[data-st-preset="rControlled"]').click();
    expect(window.document.getElementById('st-words-count').textContent).toContain('Kokoro audio: 8/8 ready');
    const rcRun = api.createStoryRun({ subject: 'phonics', route: 'classic', words: ['star', 'farm', 'bird', 'fern', 'horn', 'turn', 'storm', 'park'], seed: 'rc-1' });
    expect(rcRun.scenes[1].bins.some((b) => /^rc-/.test(b.id))).toBe(true);
    rcRun.scenes[2].trials.forEach((tr) => {
      expect(['ar', 'er', 'ir', 'or', 'ur']).toContain(tr.target);
    });

    // Fallback brook trial renders Hear each sound playing phoneme clips
    const fbHost = window.document.createElement('div');
    window.document.body.appendChild(fbHost);
    const fbCtrl = api.mountStoryTrail(fbHost, {
      initialConfig: { subject: 'phonics', route: 'classic', words: ['float', 'play', 'seed', 'storm'], seed: 'fb-m20' }
    });
    fbCtrl.startTrail();
    const audioBtn = fbHost.querySelector('[data-st-read-clue="1"]');
    expect(audioBtn).toBeTruthy();
    audioBtn.click();
    expect(played.length).toBeGreaterThan(0);

    // Postcard includes earned badges
    const postcard = api.buildCottagePostcardHtml({
      placed: { workbench: { itemId: 'brass-lamp', zone: 'workbench', words: ['rain'], title: 'VT', seed: 'vt-1', day: 1 } },
      unlockedIds: ['brass-lamp'],
      day: 2,
      log: []
    }, vtRun);
    expect(postcard).toContain('Badges: First Hearth');
  });

  it('M21: detects diphthong bins, masks ou/oi graphemes properly, adds rich WORD_CLUES & Diphthongs/Division presets', () => {
    const kokoroBank = require(path.join(ROOT, 'packets_story_trail_kokoro_bank.js'));
    const dom = new JSDOM(read('packets-story-trail.html'), { url: 'http://127.0.0.1/', runScripts: 'outside-only' });
    const { window } = dom;
    window.AlloPacketStoryTrailVoices = kokoroBank;
    window.eval(read('packets_di_example_builder.js'));
    window.eval(read('packets_story_trail.js'));
    window.eval(read('packets-story-trail.js'));
    window.document.dispatchEvent(new window.Event('DOMContentLoaded'));
    const api = window.AlloPacketStoryTrail;

    window.document.querySelector('[data-st-preset="diphthongs"]').click();
    expect(window.document.getElementById('st-words-count').textContent).toContain('Kokoro audio: 8/8 ready');
    const dpRun = api.createStoryRun({ subject: 'phonics', route: 'classic', words: ['coin', 'soil', 'cloud', 'house', 'owl', 'town', 'boy', 'toy'], seed: 'dp-1' });
    expect(dpRun.scenes[1].bins.some((b) => /^dp-/.test(b.id))).toBe(true);
    dpRun.scenes[2].trials.forEach((tr) => {
      expect(['oi', 'oy', 'ou', 'ow']).toContain(tr.target);
      expect(tr.prompt).not.toContain('Say each sound carefully');
    });

    window.document.querySelector('[data-st-preset="division"]').click();
    expect(window.document.getElementById('st-teacher-status').textContent).toContain('Division Equal Shares');
    expect(window.document.getElementById('st-words-count').textContent).toContain('8 math facts ready');
  });

  it('M22: adds blend/r-vowel crate bins and non-giveaway WORD_CLUES riddles on fallback brook/garden stones', () => {
    const dom = new JSDOM('<!doctype html><html><body><div id="m22"></div></body></html>', { runScripts: 'outside-only' });
    const { window } = dom;
    window.eval(read('packets_di_example_builder.js'));
    window.eval(read('packets_story_trail.js'));
    const api = window.AlloPacketStoryTrail;

    // Blends sort into l-blend / r-blend / s-blend bins instead of single vowels
    const blRun = api.createStoryRun({ subject: 'phonics', route: 'classic', words: ['plan', 'clap', 'flip', 'slip', 'stop', 'step', 'frog', 'drum'], seed: 'm22-bl' });
    expect(blRun.scenes[1].bins.some((b) => /^bl-/.test(b.id))).toBe(true);

    // Multisyllabic sorts into r-vowel bins (rc-ar/rc-er/rc-other or rc-yes/rc-no) instead of single vowels
    const msRun = api.createStoryRun({ subject: 'phonics', route: 'classic', words: ['basket', 'picnic', 'magnet', 'sunset', 'cabin', 'river', 'garden', 'lantern'], seed: 'm22-ms' });
    expect(msRun.scenes[1].bins.some((b) => /^rc-/.test(b.id))).toBe(true);

    // Fallback brook stones use non-giveaway Riddle clues (never containing the target word verbatim!)
    const vtRun = api.createStoryRun({ subject: 'phonics', route: 'classic', words: ['float', 'snow', 'play', 'team'], seed: 'm22-vt' });
    vtRun.scenes[0].trials.forEach((tr) => {
      expect(tr.soundBlendFallback).toBe(true);
      expect(tr.prompt).toContain('Riddle:');
      expect(new RegExp('\\b' + tr.word + '\\b', 'i').test(tr.prompt)).toBe(false);
    });
  });

  it('M23: uses exact math vocabulary (product/difference/quotient) in crate bins and printable worksheet hints', () => {
    const dom = new JSDOM('<!doctype html><html><body></body></html>', { runScripts: 'outside-only' });
    const { window } = dom;
    window.eval(read('packets_di_example_builder.js'));
    window.eval(read('packets_story_trail.js'));
    const api = window.AlloPacketStoryTrail;

    const timesRun = api.createStoryRun({ subject: 'math', route: 'classic', words: ['3 × 4', '4 × 6', '6 × 3', '4 × 4', '3 × 7'], seed: 'm23-t' });
    expect(timesRun.scenes[1].bins.map((b) => b.label)).toEqual(['Even product', 'Odd product']);
    const divRun = api.createStoryRun({ subject: 'math', route: 'classic', words: ['12 ÷ 3', '16 ÷ 4', '18 ÷ 3', '20 ÷ 4'], seed: 'm23-d' });
    expect(divRun.scenes[1].bins.map((b) => b.label)).toEqual(['Even quotient', 'Odd quotient']);
    const subRun = api.createStoryRun({ subject: 'math', route: 'classic', words: ['12 - 5', '14 - 6', '11 - 4', '15 - 7'], seed: 'm23-s' });
    expect(subRun.scenes[1].bins.map((b) => b.label)).toEqual(['Even difference', 'Odd difference']);

    expect(api.buildTrailWorksheetHtml(timesRun, {})).toContain('equal rows or a dot array');
    expect(api.buildTrailWorksheetHtml(divRun, {})).toContain('equal-group trays');
    expect(api.buildTrailWorksheetHtml(subRun, {})).toContain('ten-frame');
  });

  it('M24: indexes 14 DI academic vocab words into VOCAB_BY_WORD and adds 8/8 Kokoro-voiced Academic Vocab preset', () => {
    const kokoroBank = require(path.join(ROOT, 'packets_story_trail_kokoro_bank.js'));
    const dom = new JSDOM(read('packets-story-trail.html'), { url: 'http://127.0.0.1/', runScripts: 'outside-only' });
    const { window } = dom;
    window.AlloPacketStoryTrailVoices = kokoroBank;
    window.eval(read('packets_di_example_builder.js'));
    window.eval(read('packets_story_trail.js'));
    window.eval(read('packets-story-trail.js'));
    window.document.dispatchEvent(new window.Event('DOMContentLoaded'));
    const api = window.AlloPacketStoryTrail;

    expect(api.ACADEMIC_VOCAB_ENTRIES).toHaveLength(14);
    api.ACADEMIC_VOCAB_ENTRIES.forEach((e) => {
      expect(kokoroBank.words[e.word], 'missing Kokoro audio for ' + e.word).toBeTruthy();
    });

    // Clicking Academic Vocab preset populates 8 entries with 8/8 Kokoro audio ready
    window.document.querySelector('[data-st-preset="academicVocab"]').click();
    expect(window.document.getElementById('st-words-count').textContent).toContain('Kokoro audio: 8/8 ready');

    // Bare comma-separated academic words auto-fill full DI definitions, blanks & Action/Thing crate bins
    const autoRun = api.createStoryRun({ subject: 'vocab', route: 'classic', words: 'adapt, shelter, observe, evidence', seed: 'm24-acad' });
    expect(autoRun.scenes[1].bins.map((b) => b.id)).toEqual(['v-proc', 'v-thing']);
    expect(autoRun.scenes[0].trials[0].vocabDef.length).toBeGreaterThan(15);
    expect(autoRun.scenes[2].trials[0].masked).toContain('___');
  });

  it('M26: adds 30 Gemini vocab definition/example clips, interactive room companion, interlude scene preview, and reactive pop animations', () => {
    const kokoroBank = require(path.join(ROOT, 'packets_story_trail_kokoro_bank.js'));
    const audioRe = /^data:audio\/(?:wav|x-wav|wave|mpeg|mp3|ogg|webm)(?:;[a-z0-9.=+-]+)?;base64,[A-Za-z0-9+/=]+$/i;
    expect(Object.keys(kokoroBank.vocabDefs || {})).toHaveLength(15);
    expect(Object.keys(kokoroBank.vocabExamples || {})).toHaveLength(15);
    Object.values(kokoroBank.vocabDefs).forEach((u) => expect(u).toMatch(audioRe));
    Object.values(kokoroBank.vocabExamples).forEach((u) => expect(u).toMatch(audioRe));

    const dom = new JSDOM('<!doctype html><html><body><div id="m26a"></div><div id="m26b"></div></body></html>', { url: 'http://127.0.0.1/', runScripts: 'outside-only' });
    const { window } = dom;
    window.AlloPacketStoryTrailVoices = kokoroBank;
    const played = [];
    window.Audio = function (src) {
      this.src = src;
      this.pause = () => {};
      this.addEventListener = () => {};
      this.play = () => { played.push(src); return Promise.resolve(); };
    };
    window.eval(read('packets_di_example_builder.js'));
    window.eval(read('packets_story_trail.js'));
    const api = window.AlloPacketStoryTrail;

    // 1. Clicking interactive companion inside Cottage SVG triggers quip
    const hostA = window.document.getElementById('m26a');
    const ctrlA = api.mountStoryTrail(hostA, {
      initialConfig: { subject: 'vocab', stop1: 'train', stop2: 'garden', words: 'adapt, shelter, observe, evidence', seed: 'm26-acad' }
    });
    const roomComp = hostA.querySelector('[data-st-room-companion]');
    expect(roomComp).toBeTruthy();
    expect(roomComp.getAttribute('role')).toBe('button');
    roomComp.dispatchEvent(new window.Event('click'));
    expect(hostA.querySelector('[data-st-companion-quip="1"]')).toBeTruthy();

    // 2. Vocab train stop: Hear meaning plays vocabDefs[word] (never words[word]) with no spoiler Hear word button
    ctrlA.startTrail();
    const tr0 = ctrlA.getCurrentRun().scenes[0].trials[0];
    expect(hostA.querySelector('[data-st-audio="1"]')).toBeNull();
    const defPreBtn = hostA.querySelector('[data-st-vocab-def="1"]');
    expect(defPreBtn).toBeTruthy();
    expect(defPreBtn.textContent).toBe('Hear meaning');
    defPreBtn.click();
    expect(played[played.length - 1]).toBe(kokoroBank.vocabDefs[tr0.word]);
    expect(played[played.length - 1]).not.toBe(kokoroBank.words[tr0.word]);

    // 3. Solving renders reactive pop animation + post-decode Hear meaning & Hear example
    [...hostA.querySelectorAll('[data-st-choice]')].find((b) => b.getAttribute('data-st-choice') === tr0.target).click();
    expect(hostA.querySelector('[data-st-scene-pop="1"]')).toBeTruthy();
    const defSolvedBtn = hostA.querySelector('[data-st-vocab-def="1"]');
    const exSolvedBtn = hostA.querySelector('[data-st-vocab-ex="1"]');
    expect(defSolvedBtn).toBeTruthy();
    expect(exSolvedBtn).toBeTruthy();
    defSolvedBtn.click();
    expect(played[played.length - 1]).toBe(kokoroBank.vocabDefs[tr0.word]);
    exSolvedBtn.click();
    expect(played[played.length - 1]).toBe(kokoroBank.vocabExamples[tr0.word]);

    // 4. Advance through stop 1 to reach between-stop interlude with scene backdrop preview & visitor SVG
    let guard = 0;
    while (guard < 20 && !hostA.querySelector('[data-st-interlude="1"]')) {
      guard += 1;
      const nextBtn = hostA.querySelector('[data-st-action="next-trial"]');
      if (nextBtn) { nextBtn.click(); continue; }
      const choices = [...hostA.querySelectorAll('[data-st-choice]')];
      const promptTxt = hostA.querySelector('.st-prompt').textContent;
      const maskedEl = hostA.querySelector('.st-masked-word');
      const tr = ctrlA.getCurrentRun().scenes[0].trials.find((t) => (maskedEl ? t.masked === maskedEl.textContent : promptTxt.includes(t.prompt)));
      choices.find((b) => b.getAttribute('data-st-choice') === tr.target).click();
    }
    const interlude = hostA.querySelector('[data-st-interlude="1"]');
    expect(interlude).toBeTruthy();
    expect(hostA.querySelector('[data-st-scene-bg="garden"]')).toBeTruthy();
    expect(interlude.querySelector('[data-st-visitor-svg]')).toBeTruthy();

    // 5. Words without recorded def/ex clips (e.g. predator) do NOT show Hear meaning / Hear example
    const noAudioEntries = api.DEFAULT_VOCAB_ENTRIES.filter((e) => e.word !== 'habitat');
    const hostB = window.document.getElementById('m26b');
    const ctrlB = api.mountStoryTrail(hostB, {
      initialConfig: { subject: 'vocab', stop1: 'train', stop2: 'garden', words: noAudioEntries, seed: 'm26-noclip' }
    });
    ctrlB.startTrail();
    const trB = ctrlB.getCurrentRun().scenes[0].trials[0];
    expect(hostB.querySelector('[data-st-vocab-def="1"]')).toBeNull();
    [...hostB.querySelectorAll('[data-st-choice]')].find((b) => b.getAttribute('data-st-choice') === trB.target).click();
    expect(hostB.querySelector('[data-st-vocab-def="1"]')).toBeNull();
    expect(hostB.querySelector('[data-st-vocab-ex="1"]')).toBeNull();

    // 6. Standalone HTML embeds vocabDefs & vocabExamples for the run's words only
    const standalone = api.buildStandaloneStoryTrailHtml({ subject: 'vocab', words: 'adapt, shelter', seed: 'm26-exp' });
    const m = standalone.match(/window\.AlloPacketStoryTrailVoices=(\{.*?\});/);
    expect(m).toBeTruthy();
    const embedded = JSON.parse(m[1]);
    expect(Object.keys(embedded.vocabDefs).sort()).toEqual(['adapt', 'shelter']);
    expect(Object.keys(embedded.vocabExamples).sort()).toEqual(['adapt', 'shelter']);
  });

  it('M27: adds 24 Gemini phonics sentence clips, smart non-giveaway retry coaching, room unlock celebration, and placed-item pop', () => {
    const kokoroBank = require(path.join(ROOT, 'packets_story_trail_kokoro_bank.js'));
    const audioRe = /^data:audio\/(?:wav|x-wav|wave|mpeg|mp3|ogg|webm)(?:;[a-z0-9.=+-]+)?;base64,[A-Za-z0-9+/=]+$/i;
    expect(Object.keys(kokoroBank.wordSentences || {})).toHaveLength(24);
    Object.values(kokoroBank.wordSentences).forEach((u) => expect(u).toMatch(audioRe));

    const dom = new JSDOM('<!doctype html><html><body><div id="m27a"></div><div id="m27b"></div><div id="m27c"></div></body></html>', { url: 'http://127.0.0.1/', runScripts: 'outside-only' });
    const { window } = dom;
    window.AlloPacketStoryTrailVoices = kokoroBank;
    const played = [];
    window.Audio = function (src) {
      this.src = src;
      this.pause = () => {};
      this.addEventListener = () => {};
      this.play = () => { played.push(src); return Promise.resolve(); };
    };
    window.eval(read('packets_di_example_builder.js'));
    window.eval(read('packets_story_trail.js'));
    const api = window.AlloPacketStoryTrail;

    // 1. Canonical lookup & aliases
    expect(api.lookupWordSentence(window, 'ship')).toBe(kokoroBank.wordSentences.ship);
    expect(api.lookupWordSentence(window, 'log')).toBe(kokoroBank.wordSentences.frog);
    expect(api.lookupWordSentence(window, 'star')).toBe(kokoroBank.wordSentences.shine);

    // 2. Phonics sentence button on solved card (ship/chat/shop yes, chin no) + crates wrong-bin retry coaching
    const hostA = window.document.getElementById('m27a');
    const ctrlA = api.mountStoryTrail(hostA, {
      initialConfig: { subject: 'phonics', route: 'classic', words: ['ship', 'chat', 'shop', 'chin'], seed: 'm27-ph' }
    });
    ctrlA.startTrail();
    let seenWithSent = 0;
    let seenWithoutSent = 0;
    let guard = 0;
    while (guard < 40 && !hostA.querySelector('[data-st-interlude="1"]')) {
      guard += 1;
      const nextBtn = hostA.querySelector('[data-st-action="next-trial"]');
      if (nextBtn) { nextBtn.click(); continue; }
      const promptTxt = hostA.querySelector('.st-prompt').textContent;
      const tr = ctrlA.getCurrentRun().scenes[0].trials.find((t) => promptTxt.includes(t.prompt));
      [...hostA.querySelectorAll('[data-st-choice]')].find((b) => b.getAttribute('data-st-choice') === tr.target).click();
      const sBtn = hostA.querySelector('[data-st-post-decode="1"] [data-st-word-sent="1"]');
      if (['ship', 'chat', 'shop'].includes(tr.word)) {
        expect(sBtn, 'missing sentence btn for ' + tr.word).toBeTruthy();
        sBtn.click();
        expect(played[played.length - 1]).toBe(kokoroBank.wordSentences[tr.word]);
        seenWithSent += 1;
      } else if (tr.word === 'chin') {
        expect(sBtn).toBeNull();
        seenWithoutSent += 1;
      }
    }
    expect(seenWithSent).toBe(3);
    expect(seenWithoutSent).toBe(1);

    // Enter crates (stop 2) and click a wrong bin
    hostA.querySelector('[data-st-action="enter-stop"]').click();
    const cratesScene = ctrlA.getCurrentRun().scenes[1];
    const crateWord = hostA.querySelector('.st-crate-card').textContent;
    const cTrial = cratesScene.trials.find((t) => t.word === crateWord);
    const winBin = cratesScene.bins.find((b) => b.id === cTrial.target);
    const badBin = cratesScene.bins.find((b) => b.id !== cTrial.target);
    [...hostA.querySelectorAll('[data-st-choice]')].find((b) => b.getAttribute('data-st-choice') === badBin.id).click();
    const crateFb = hostA.querySelector('.st-feedback').textContent;
    expect(crateFb).toContain(badBin.label);
    expect(crateFb).not.toContain(winBin.label);

    // 3. Phonics lantern dictation: Hear sentence pre-solve + non-giveaway missing-letter preview on wrong choice
    const hostB = window.document.getElementById('m27b');
    const ctrlB = api.mountStoryTrail(hostB, {
      initialConfig: { subject: 'phonics', route: 'classic', words: ['ship', 'chat'], seed: 'm27-lan' }
    });
    ctrlB.startTrail();
    guard = 0;
    while (guard < 40 && !(hostB.querySelector('.st-scene-head h2') && hostB.querySelector('.st-scene-head h2').textContent.includes('Lantern Signpost'))) {
      guard += 1;
      const enterStop = hostB.querySelector('[data-st-action="enter-stop"]');
      if (enterStop) { enterStop.click(); continue; }
      const nextBtn = hostB.querySelector('[data-st-action="next-trial"]');
      if (nextBtn) { nextBtn.click(); continue; }
      const h2 = hostB.querySelector('.st-scene-head h2').textContent;
      const sIdx = h2.includes('Brook') ? 0 : 1;
      const crEl = hostB.querySelector('.st-crate-card');
      const pTxt = hostB.querySelector('.st-prompt').textContent;
      const tr = ctrlB.getCurrentRun().scenes[sIdx].trials.find((t) => (crEl ? t.word === crEl.textContent : pTxt.includes(t.prompt)));
      [...hostB.querySelectorAll('[data-st-choice]')].find((b) => b.getAttribute('data-st-choice') === tr.target).click();
    }
    const lMasked = hostB.querySelector('.st-masked-word').textContent;
    const lTrial = ctrlB.getCurrentRun().scenes[2].trials.find((t) => t.masked === lMasked);
    const lSentBtn = hostB.querySelector('[data-st-word-sent="1"]');
    expect(lSentBtn).toBeTruthy();
    lSentBtn.click();
    expect(played[played.length - 1]).toBe(kokoroBank.wordSentences[lTrial.word]);
    const wrongG = lTrial.choices.find((c) => c !== lTrial.target);
    [...hostB.querySelectorAll('[data-st-choice]')].find((b) => b.getAttribute('data-st-choice') === wrongG).click();
    const lFb = hostB.querySelector('.st-feedback').textContent;
    expect(lFb).toContain('Putting "' + wrongG + '" makes "' + lTrial.masked.replace('___', wrongG) + '"');
    expect(lFb).not.toContain('"' + lTrial.target + '"');

    // 4. Smart non-giveaway math retry coaching (+, -, *, /, train)
    const addHigh = api.buildMathRetryCoach({ word: '9 + 3', scene: 'brook', hint: 'h' }, '14');
    const addLow = api.buildMathRetryCoach({ word: '9 + 3', scene: 'brook', hint: 'h' }, '11');
    expect(addHigh).toContain('a bit high');
    expect(addHigh).toContain('ten-frame');
    expect(addHigh).not.toMatch(/\b12\b/);
    expect(addLow).toContain('a bit low');
    expect(addLow).not.toMatch(/\b12\b/);

    const subCoach = api.buildMathRetryCoach({ word: '14 - 6', scene: 'garden', hint: 'h' }, '9');
    expect(subCoach).toContain('a bit high');
    expect(subCoach).toContain('taking away 6');
    expect(subCoach).not.toMatch(/\b8\b/);

    const mulCoach = api.buildMathRetryCoach({ word: '4 × 6', scene: 'brook', hint: 'h' }, '20');
    expect(mulCoach).toContain('a bit low');
    expect(mulCoach).toContain('4 rows of 6');
    expect(mulCoach).not.toMatch(/\b24\b/);

    const divCoach = api.buildMathRetryCoach({ word: '18 ÷ 3', scene: 'lantern', hint: 'h' }, '7');
    expect(divCoach).toContain('a bit high');
    expect(divCoach).toContain('3 times what number makes 18');
    expect(divCoach).not.toMatch(/\b6\b/);

    const trainCoach = api.buildMathRetryCoach({ word: '9 + 3', scene: 'train', hint: 'h' }, '7 + 4');
    expect(trainCoach).toContain('7 + 4');
    expect(trainCoach).toContain('Engine #12');
    expect(trainCoach).not.toMatch(/\b11\b/);

    // 5. Room unlock celebration banner + newly placed item pop
    api.saveCottageState(window, {
      day: 3,
      unlockedIds: ['brass-lamp', 'story-shelf'],
      placed: {
        workbench: { itemId: 'brass-lamp', zone: 'workbench', words: ['ship'], title: 'A', seed: 's1', day: 1 },
        bookshelf: { itemId: 'story-shelf', zone: 'bookshelf', words: ['chip'], title: 'B', seed: 's2', day: 2 }
      },
      companion: 'pip',
      wallPalette: 'parchment',
      log: []
    });
    const hostC = window.document.getElementById('m27c');
    const ctrlC = api.mountStoryTrail(hostC, {
      initialConfig: { subject: 'phonics', route: 'classic', words: ['ship', 'chat'], seed: 'm27-unlock' }
    });
    ctrlC.startTrail();
    playCompleteRun(hostC, ctrlC);
    hostC.querySelector('[data-st-action="place-pending"]').click();
    expect(hostC.querySelector('[data-st-placed-pop="1"]')).toBeTruthy();
    const banner = hostC.querySelector('[data-st-unlock-banner="porch"]');
    expect(banner).toBeTruthy();
    expect(banner.textContent).toContain('New Room Unlocked: Front Porch!');
    banner.querySelector('[data-st-action="visit-unlock"]').click();
    expect(hostC.querySelector('.st-porch-svg')).toBeTruthy();
    expect(hostC.querySelector('[data-st-unlock-banner]')).toBeNull();

    // 6. Standalone HTML embeds wordSentences for run words only (including alias resolution log -> frog)
    const standalone = api.buildStandaloneStoryTrailHtml({ subject: 'phonics', words: ['ship', 'log'], seed: 'm27-exp' });
    const match = standalone.match(/window\.AlloPacketStoryTrailVoices=(\{.*?\});/);
    expect(match).toBeTruthy();
    const embedded = JSON.parse(match[1]);
    expect(embedded.wordSentences.ship).toBeTruthy();
    expect(embedded.wordSentences.frog).toBeTruthy();
    expect(embedded.wordSentences.cloud).toBeUndefined();
  });

  it('M28: fixes Make-10 coaching leak, adds Teacher Route Picker, interactive visitor tip, weather clock, and richer furniture art', () => {
    const dom = new JSDOM(read('packets-story-trail.html'), { url: 'http://127.0.0.1/', runScripts: 'outside-only' });
    const { window } = dom;
    window.eval(read('packets_di_example_builder.js'));
    window.eval(read('packets_story_trail.js'));
    window.eval(read('packets-story-trail.js'));
    window.document.dispatchEvent(new window.Event('DOMContentLoaded'));
    const api = window.AlloPacketStoryTrail;

    // 1. Strict zero-spoiler '+' math coaching for Make-10 facts (6 + 4 = 10)
    const addCoach = api.buildMathRetryCoach({ word: '6 + 4', scene: 'brook', hint: 'h' }, '13');
    expect(addCoach).toContain('ten-frame');
    expect(addCoach).not.toMatch(/\b10\b/);

    // 2. Teacher Route Picker updates preview, privacy-safe station link, and standalone export
    const routeEl = window.document.getElementById('st-route');
    expect(routeEl).toBeTruthy();
    routeEl.value = 'train-garden';
    routeEl.dispatchEvent(new window.Event('change'));
    const previewTxt = window.document.getElementById('st-preview-body').textContent;
    expect(previewTxt).toContain('Stop 1: Meadow Word Express');
    expect(previewTxt).toContain('Stop 2: Orchard Basket Harvest');

    const copyBtn = window.document.getElementById('st-copy-link');
    copyBtn.click();
    const link = copyBtn.getAttribute('data-st-last-link');
    expect(link).toContain('route=train-garden');
    expect(link).not.toContain('learner=');

    const standalone = api.buildStandaloneStoryTrailHtml({ subject: 'phonics', words: ['ship', 'chip'], seed: 'r-1', stop1: 'train', stop2: 'garden' });
    expect(standalone).toContain('"stop1":"train"');
    expect(standalone).toContain('"stop2":"garden"');

    // 3. Interactive visitor portrait toggles subject-aware tip on Cottage screen
    const mount = window.document.getElementById('st-app');
    const vBtn = mount.querySelector('[data-st-visitor-greet="1"]');
    expect(vBtn).toBeTruthy();
    vBtn.click();
    const vTip = mount.querySelector('[data-st-visitor-tip="1"]');
    expect(vTip).toBeTruthy();
    expect(vTip.textContent).toContain("'s tip:");
    mount.querySelector('[data-st-visitor-greet="1"]').click();
    expect(mount.querySelector('[data-st-visitor-tip="1"]')).toBeNull();

    // 4. Weather-synced Cottage wall clock shows distinct hand coordinates per mood
    const doc = window.document;
    const golden = api.WEATHER_MOODS.find((m) => m.id === 'golden-hour');
    const misty = api.WEATHER_MOODS.find((m) => m.id === 'misty-morning');
    const cGold = api.buildCottageSvg(doc, golden, {}, '', {}, 'parchment').querySelector('[data-st-art="wall-clock"]');
    const cMist = api.buildCottageSvg(doc, misty, {}, '', {}, 'parchment').querySelector('[data-st-art="wall-clock"]');
    expect(cGold.getAttribute('data-st-clock-mood')).toBe('golden-hour');
    expect(cMist.getAttribute('data-st-clock-mood')).toBe('misty-morning');
    expect(cGold.querySelectorAll('line')[0].getAttribute('x2')).not.toBe(cMist.querySelectorAll('line')[0].getAttribute('x2'));

    // 5. Upgraded furniture SVG details across porch, observatory & cottage
    const porch = api.buildPorchSvg(doc, golden, {
      'porch-step': { itemId: 'porch-lantern', zone: 'porch-step' },
      planter: { itemId: 'sunflower-box', zone: 'planter' }
    }, '', {});
    expect(porch.querySelector('.st-item-porch-lantern .st-anim-glow')).toBeTruthy();
    expect(porch.querySelector('.st-item-sunflower-box circle[fill="#5D3E26"]')).toBeTruthy();

    const obs = api.buildObservatorySvg(doc, golden, {
      telescope: { itemId: 'brass-telescope', zone: 'telescope' },
      'drafting-table': { itemId: 'drafting-compass', zone: 'drafting-table' }
    }, '', {}, 'parchment');
    expect(obs.querySelector('.st-item-brass-telescope .st-anim-twinkle')).toBeTruthy();
    expect(obs.querySelector('[data-st-item-detail="compass-rose"]')).toBeTruthy();
  });

  it('M29: adds 8 morphology words + Gemini word-parts clips, prefix sort bins, Express audio dedup, and interactive Cottage clock', () => {
    const kokoroBank = require(path.join(ROOT, 'packets_story_trail_kokoro_bank.js'));
    const audioRe = /^data:audio\/(?:wav|x-wav|wave|mpeg|mp3|ogg|webm)(?:;[a-z0-9.=+-]+)?;base64,[A-Za-z0-9+/=]+$/i;
    expect(Object.keys(kokoroBank.words).length).toBeGreaterThanOrEqual(367);
    expect(Object.keys(kokoroBank.morphExplains || {})).toHaveLength(8);
    ['unhappy', 'careful', 'hopeless', 'preview', 'disagree', 'invisible', 'renewable', 'microscope'].forEach((w) => {
      expect(kokoroBank.words[w], 'missing Kokoro word for ' + w).toMatch(audioRe);
      expect(kokoroBank.morphExplains[w], 'missing morphExplain for ' + w).toMatch(audioRe);
    });

    const dom = new JSDOM(read('packets-story-trail.html'), { url: 'http://127.0.0.1/', runScripts: 'outside-only' });
    const { window } = dom;
    window.AlloPacketStoryTrailVoices = kokoroBank;
    const played = [];
    window.Audio = function (src) {
      this.src = src;
      this.pause = () => {};
      this.addEventListener = () => {};
      this.play = () => { played.push(src); return Promise.resolve(); };
    };
    window.eval(read('packets_di_example_builder.js'));
    window.eval(read('packets_story_trail.js'));
    window.eval(read('packets-story-trail.js'));
    window.document.dispatchEvent(new window.Event('DOMContentLoaded'));
    const api = window.AlloPacketStoryTrail;

    // 1. Word Parts preset loads 8/8 Kokoro audio ready
    window.document.querySelector('[data-st-preset="morphology"]').click();
    expect(window.document.getElementById('st-words-count').textContent).toContain('Kokoro audio: 8/8 ready');

    // 2. Morphology crate sorting detects prefix vs root/suffix bins
    const mRun = api.createStoryRun({ subject: 'vocab', route: 'classic', words: api.MORPH_VOCAB_ENTRIES, seed: 'm29-crates' });
    expect(mRun.scenes[1].bins.map((b) => b.id)).toEqual(['m-pre', 'm-root']);

    // 3. Zero pre-solve morph spoiler; post-decode Word parts tiles + Hear word parts button play morphExplains
    const mHost = window.document.createElement('div');
    window.document.body.appendChild(mHost);
    const mCtrl = api.mountStoryTrail(mHost, {
      initialConfig: { subject: 'vocab', stop1: 'train', stop2: 'crates', words: api.MORPH_VOCAB_ENTRIES, seed: 'm29-play' }
    });
    mCtrl.startTrail();
    const tr0 = mCtrl.getCurrentRun().scenes[0].trials[0];
    expect(mHost.querySelector('[data-st-morph-ex="1"]')).toBeNull();
    [...mHost.querySelectorAll('[data-st-choice]')].find((b) => b.getAttribute('data-st-choice') === tr0.target).click();
    expect(mHost.querySelector('[data-st-post-decode="1"] [data-st-morph-parts="1"]')).toBeTruthy();
    const morphBtn = mHost.querySelector('[data-st-post-decode="1"] [data-st-morph-ex="1"]');
    expect(morphBtn).toBeTruthy();
    expect(morphBtn.textContent).toBe('Hear word parts');
    morphBtn.click();
    expect(played[played.length - 1]).toBe(kokoroBank.morphExplains[tr0.word]);

    // 4. Standalone HTML embeds morphExplains only for the run's words
    const standalone = api.buildStandaloneStoryTrailHtml({ subject: 'vocab', words: 'unhappy, careful', seed: 'm29-exp' });
    const m = standalone.match(/window\.AlloPacketStoryTrailVoices=(\{.*?\});/);
    expect(m).toBeTruthy();
    const embedded = JSON.parse(m[1]);
    expect(Object.keys(embedded.morphExplains).sort()).toEqual(['careful', 'unhappy']);

    // 5. Meadow Word Express deduplicates redundant 'Hear each sound' button while 'h' still plays blend wave
    const tHost = window.document.createElement('div');
    window.document.body.appendChild(tHost);
    const tCtrl = api.mountStoryTrail(tHost, {
      initialConfig: { subject: 'phonics', stop1: 'train', stop2: 'garden', words: ['ship', 'chip', 'chin', 'shin'], seed: 'm29-train' }
    });
    tCtrl.startTrail();
    expect(tHost.querySelector('[data-st-blend-seq="1"]')).toBeTruthy();
    expect(tHost.querySelector('[data-st-read-clue="1"]')).toBeNull();
    const beforeH = played.length;
    tHost.querySelector('.st-shell').dispatchEvent(new window.KeyboardEvent('keydown', { key: 'h', bubbles: true }));
    expect(played.length).toBeGreaterThan(beforeH);

    // 6. Interactive Cottage wall clock hotspot reveals weather-synced time note
    const mount = window.document.getElementById('st-app');
    const clockBtn = mount.querySelector('[data-st-room-hotspot="clock"]');
    expect(clockBtn).toBeTruthy();
    const mood = clockBtn.getAttribute('data-st-clock-mood');
    expect(mood).toBeTruthy();
    clockBtn.dispatchEvent(new window.Event('click'));
    const clkNote = mount.querySelector('[data-st-clock-note="1"]');
    expect(clkNote).toBeTruthy();
    expect(clkNote.textContent).toContain('Cottage clock:');
  });

  it('M30: adds multisyllabic syllable scoops, worksheet scoop/morph prompts, 3-room cozy hotspots, and errand completion ribbon', () => {
    const dom = new JSDOM('<!doctype html><html><body><div id="m30a"></div><div id="m30b"></div></body></html>', { url: 'http://127.0.0.1/', runScripts: 'outside-only' });
    const { window } = dom;
    window.eval(read('packets_di_example_builder.js'));
    window.eval(read('packets_story_trail.js'));
    const api = window.AlloPacketStoryTrail;

    // 1. Structured-literacy syllable lookup
    expect(api.getWordSyllables('basket')).toEqual(['bas', 'ket']);
    expect(api.getWordSyllables('garden')).toEqual(['gar', 'den']);
    expect(api.getWordSyllables('ship')).toBeNull();

    // 2. Multisyllabic solved card displays curved syllable scoop pills above sound boxes
    const hostA = window.document.getElementById('m30a');
    const ctrlA = api.mountStoryTrail(hostA, {
      initialConfig: { subject: 'phonics', route: 'classic', words: ['basket', 'picnic', 'garden', 'lantern'], seed: 'm30-syl' }
    });
    ctrlA.startTrail();
    const promptTxt = hostA.querySelector('.st-prompt').textContent;
    const tr0 = ctrlA.getCurrentRun().scenes[0].trials.find((t) => promptTxt.includes(t.prompt));
    [...hostA.querySelectorAll('[data-st-choice]')].find((b) => b.getAttribute('data-st-choice') === tr0.target).click();
    const scoops = hostA.querySelector('[data-st-post-decode="1"] [data-st-syllable-scoops="1"]');
    expect(scoops).toBeTruthy();
    expect([...scoops.querySelectorAll('.st-syl-scoop')].map((el) => el.textContent)).toEqual(api.getWordSyllables(tr0.word));

    // 3. Printable worksheet adds blank syllable scoop lines for phonics and morpheme parts for vocab
    const phSheet = api.buildTrailWorksheetHtml(ctrlA.getCurrentRun(), {});
    expect(phSheet).toContain('Scoop 2 syllables: ____ &middot; ____');
    const mRun = api.createStoryRun({ subject: 'vocab', words: api.MORPH_VOCAB_ENTRIES, seed: 'm30-v' });
    const vSheet = api.buildTrailWorksheetHtml(mRun, {});
    expect(vSheet).toContain('Parts: un- + happy');

    // 4. Interactive cozy hotspots across all 3 rooms
    const doc = window.document;
    const noop = { onHotspotClick: () => {} };
    expect(api.buildCottageSvg(doc, null, {}, '', noop, 'parchment').querySelector('[data-st-room-hotspot="hearth"]')).toBeTruthy();
    expect(api.buildPorchSvg(doc, null, {}, '', noop).querySelector('[data-st-room-hotspot="porch-light"]')).toBeTruthy();
    expect(api.buildObservatorySvg(doc, null, {}, '', noop, 'parchment').querySelector('[data-st-room-hotspot="attic-stars"]')).toBeTruthy();

    const hostB = window.document.getElementById('m30b');
    const ctrlB = api.mountStoryTrail(hostB, {
      initialConfig: { subject: 'phonics', route: 'classic', words: ['ship', 'chat'], seed: 'm30-done' }
    });
    const hBtn = hostB.querySelector('[data-st-room-hotspot="hearth"]');
    expect(hBtn).toBeTruthy();
    hBtn.dispatchEvent(new window.Event('click'));
    const hNote = hostB.querySelector('[data-st-hotspot-id="hearth"]');
    expect(hNote).toBeTruthy();
    expect(hNote.textContent).toContain('Cottage hearth:');

    // 5. Errand completion summary renders reward charm + 100% First-Try Star ribbon
    ctrlB.startTrail();
    playCompleteRun(hostB, ctrlB);
    const sum = hostB.querySelector('[data-st-errand-summary="1"]');
    expect(sum).toBeTruthy();
    expect(sum.querySelector('.st-charm-svg')).toBeTruthy();
    expect(sum.querySelector('[data-st-summary-ribbon="1"]').textContent).toBe('100% First-Try Star');
  });

  it('M31: makes syllable scoops interactive audio buttons, illustrates keepsake postcards & worksheets with inline SVG, and adds N/Esc shortcuts', () => {
    const kokoroBank = require(path.join(ROOT, 'packets_story_trail_kokoro_bank.js'));
    const engineSrc = read('packets_story_trail.js');
    expect(engineSrc).not.toMatch(/\binnerHTML\b|\bouterHTML\b/);

    const dom = new JSDOM('<!doctype html><html><body><div id="m31"></div></body></html>', { url: 'http://127.0.0.1/', runScripts: 'outside-only' });
    const { window } = dom;
    window.AlloPacketStoryTrailVoices = kokoroBank;
    const played = [];
    window.Audio = function (src) {
      this.src = src;
      this.pause = () => {};
      this.addEventListener = () => {};
      this.play = () => { played.push(src); return Promise.resolve(); };
    };
    window.eval(read('packets_di_example_builder.js'));
    window.eval(engineSrc);
    const api = window.AlloPacketStoryTrail;

    // 1. Expanded syllable dictionary covers morphology & academic vocab words
    expect(api.getWordSyllables('unhappy')).toEqual(['un', 'hap', 'py']);
    expect(api.getWordSyllables('habitat')).toEqual(['hab', 'i', 'tat']);

    // 2. Escape closes cottage drawers
    api.saveCottageState(window, {
      day: 4,
      unlockedIds: ['brass-lamp', 'porch-lantern'],
      placed: {
        workbench: { itemId: 'brass-lamp', zone: 'workbench', words: ['ship'], title: 'A', seed: 's1', day: 1 },
        'porch-step': { itemId: 'porch-lantern', zone: 'porch-step', words: ['chip'], title: 'B', seed: 's2', day: 2 }
      },
      companion: 'pip',
      wallPalette: 'parchment',
      log: []
    });
    const host = window.document.getElementById('m31');
    const ctrl = api.mountStoryTrail(host, {
      initialConfig: { subject: 'phonics', route: 'classic', words: ['basket', 'lantern', 'garden', 'picnic'], seed: 'm31-syl' }
    });
    host.querySelector('[data-st-action="toggle-journal"]').click();
    expect(host.querySelector('[data-st-journal="1"]')).toBeTruthy();
    host.querySelector('.st-shell').dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(host.querySelector('[data-st-journal="1"]')).toBeNull();

    // 3. Keepsake postcard & worksheet embed inline SVGs under strict script-src 'none' CSP
    const postcard = ctrl.getPostcardHtml();
    expect(postcard).toContain('data-st-postcard-art="1"');
    expect(postcard).toContain('st-cottage-svg');
    expect(postcard).toContain('st-porch-svg');
    expect(postcard).toContain("script-src 'none'; img-src 'none'");

    const worksheet = ctrl.getWorksheetHtml();
    expect(worksheet).toContain('data-st-ws-companion="1"');
    expect(worksheet).toContain('<svg');

    // 4. Interactive syllable scoop audio button + 'n' hotkey advances to trial 2
    ctrl.startTrail();
    const promptTxt = host.querySelector('.st-prompt').textContent;
    const tr0 = ctrl.getCurrentRun().scenes[0].trials.find((t) => promptTxt.includes(t.prompt));
    [...host.querySelectorAll('[data-st-choice]')].find((b) => b.getAttribute('data-st-choice') === tr0.target).click();
    const sylBtn = host.querySelector('[data-st-syl-btn]');
    expect(sylBtn).toBeTruthy();
    const before = played.length;
    sylBtn.click();
    expect(played.length).toBeGreaterThan(before);

    host.querySelector('.st-shell').dispatchEvent(new window.KeyboardEvent('keydown', { key: 'n', bubbles: true }));
    expect(host.querySelector('.st-scene-head h2').textContent).toContain('(2 of 4)');
  });

  it('M32: preserves bin labels & spoiler-free audio on satchel campfire rematches, adds in-app postcard preview, and shows teacher scaffold diagnostics', () => {
    const kokoroBank = require(path.join(ROOT, 'packets_story_trail_kokoro_bank.js'));
    const dom = new JSDOM(read('packets-story-trail.html'), { url: 'http://127.0.0.1/', runScripts: 'outside-only' });
    const { window } = dom;
    window.AlloPacketStoryTrailVoices = kokoroBank;
    window.Audio = function (src) {
      this.src = src;
      this.pause = () => {};
      this.addEventListener = () => {};
      this.play = () => Promise.resolve();
    };
    window.eval(read('packets_di_example_builder.js'));
    window.eval(read('packets_story_trail.js'));
    window.eval(read('packets-story-trail.js'));
    window.document.dispatchEvent(new window.Event('DOMContentLoaded'));
    const api = window.AlloPacketStoryTrail;

    // 1. Satchel campfire rematches keep spoiler-free brook clue & human crates bin labels
    const sHost = window.document.createElement('div');
    window.document.body.appendChild(sHost);
    const sCtrl = api.mountStoryTrail(sHost, {
      initialConfig: { subject: 'phonics', route: 'classic', words: ['ship', 'chip', 'chin', 'shin'], seed: 'm32-satchel' }
    });
    sCtrl.startTrail();
    const run = sCtrl.getCurrentRun();

    // Miss trial 1 on brook (record its word so crates misses a DIFFERENT word)
    const bPrompt0 = sHost.querySelector('.st-prompt').textContent;
    const bTr0 = run.scenes[0].trials.find((t) => bPrompt0.includes(t.prompt));
    const missedBrookWord = bTr0.word;
    [...sHost.querySelectorAll('[data-st-choice]')].find((b) => b.getAttribute('data-st-choice') !== bTr0.target).click();
    // Solve Stop 1
    let guard = 0;
    while (guard < 25 && !sHost.querySelector('[data-st-interlude="1"]')) {
      guard += 1;
      const nb = sHost.querySelector('[data-st-action="next-trial"]');
      if (nb) { nb.click(); continue; }
      const pTxt = sHost.querySelector('.st-prompt').textContent;
      const tr = run.scenes[0].trials.find((t) => pTxt.includes(t.prompt));
      [...sHost.querySelectorAll('[data-st-choice]')].find((b) => b.getAttribute('data-st-choice') === tr.target).click();
    }
    sHost.querySelector('[data-st-action="enter-stop"]').click();

    // Miss a DIFFERENT word on crates, then solve Stop 2
    let missedCratesWord = '';
    guard = 0;
    while (guard < 30 && !sHost.querySelector('[data-st-interlude="1"]')) {
      guard += 1;
      const nb = sHost.querySelector('[data-st-action="next-trial"]');
      if (nb) { nb.click(); continue; }
      const cw = sHost.querySelector('.st-crate-card').textContent;
      const tr = run.scenes[1].trials.find((t) => t.word === cw);
      if (!missedCratesWord && cw !== missedBrookWord) {
        missedCratesWord = cw;
        [...sHost.querySelectorAll('[data-st-choice]')].find((b) => b.getAttribute('data-st-choice') !== tr.target).click();
      } else {
        [...sHost.querySelectorAll('[data-st-choice]')].find((b) => b.getAttribute('data-st-choice') === tr.target).click();
      }
    }
    expect(missedCratesWord).toBeTruthy();
    sHost.querySelector('[data-st-action="enter-stop"]').click();

    // Complete normal lantern trials and inspect both satchel firm-ups
    let sawBrookFirmUp = false;
    let sawCratesFirmUp = false;
    guard = 0;
    while (guard < 40 && !sHost.querySelector('[data-st-errand-summary="1"]')) {
      guard += 1;
      const nb = sHost.querySelector('[data-st-action="next-trial"]');
      if (nb) { nb.click(); continue; }
      const badge = sHost.querySelector('.st-badge');
      const isFirm = !!(badge && badge.textContent === 'Satchel firm-up');
      const crateEl = sHost.querySelector('.st-crate-card');
      const maskedEl = sHost.querySelector('.st-masked-word');
      const pTxt = sHost.querySelector('.st-prompt').textContent;
      if (isFirm) {
        if (crateEl && crateEl.textContent === missedCratesWord) {
          sawCratesFirmUp = true;
          const labels = [...sHost.querySelectorAll('.st-choice-label')].map((el) => el.textContent);
          expect(labels.every((lbl) => !/^dg-/.test(lbl))).toBe(true);
          expect(labels.some((lbl) => /^Has "/.test(lbl))).toBe(true);
          const tr = run.scenes[1].trials.find((t) => t.word === missedCratesWord);
          [...sHost.querySelectorAll('[data-st-choice]')].find((b) => b.getAttribute('data-st-choice') === tr.target).click();
          continue;
        }
        sawBrookFirmUp = true;
        expect(sHost.querySelector('[data-st-audio="1"]')).toBeNull();
        expect(sHost.querySelector('[data-st-read-clue="1"]')).toBeTruthy();
        [...sHost.querySelectorAll('[data-st-choice]')].find((b) => b.getAttribute('data-st-choice') === bTr0.target).click();
        continue;
      }
      const tr = run.scenes[2].trials.find((t) => (maskedEl ? t.masked === maskedEl.textContent : pTxt.includes(t.prompt)));
      [...sHost.querySelectorAll('[data-st-choice]')].find((b) => b.getAttribute('data-st-choice') === tr.target).click();
    }
    expect(sawBrookFirmUp).toBe(true);
    expect(sawCratesFirmUp).toBe(true);

    // 2. In-app Keepsake Postcard preview inside Trail Journal (closes cleanly with Escape)
    const mount = window.document.getElementById('st-app');
    mount.querySelector('[data-st-action="toggle-journal"]').click();
    mount.querySelector('[data-st-action="toggle-postcard-preview"]').click();
    const pcPrev = mount.querySelector('[data-st-postcard-preview="1"]');
    expect(pcPrev).toBeTruthy();
    expect(pcPrev.querySelector('.st-cottage-svg')).toBeTruthy();
    mount.querySelector('.st-shell').dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(mount.querySelector('[data-st-journal="1"]')).toBeNull();
    expect(mount.querySelector('[data-st-postcard-preview="1"]')).toBeNull();

    // 3. Teacher scaffold diagnostics & accurate non-whole math validation
    expect(window.document.querySelector('[data-st-diag="1"]').textContent).toContain('syllable scoop');
    window.document.querySelector('[data-st-preset="morphology"]').click();
    expect(window.document.querySelector('[data-st-diag="1"]').textContent).toContain('word-parts audio clip');
    window.document.querySelector('[data-st-preset="make10"]').click();
    expect(window.document.querySelector('[data-st-diag="1"]').textContent).toContain('ten-frames');

    const wordsEl = window.document.getElementById('st-words');
    wordsEl.value = '6 + 4, 10 ÷ 3, 12 ÷ 3';
    wordsEl.dispatchEvent(new window.Event('input'));
    const cntTxt = window.document.getElementById('st-words-count').textContent;
    expect(cntTxt).toContain('2 math facts ready');
    expect(cntTxt).toContain('skipped: 10 ÷ 3');
  });

  it('M33: fixes H shortcut priority, standalone phoneme fallback & CSS parity, degenerate Make-10 train/crates, and plaque/firm-up subject & custom vocab preservation', () => {
    const kokoroBank = require(path.join(ROOT, 'packets_story_trail_kokoro_bank.js'));
    const dom = new JSDOM(read('packets-story-trail.html'), { url: 'http://127.0.0.1/', runScripts: 'outside-only' });
    const { window } = dom;
    window.AlloPacketStoryTrailVoices = kokoroBank;
    const played = [];
    window.Audio = function (src) {
      this.src = src;
      this.pause = () => {};
      this.addEventListener = () => {};
      this.play = () => { played.push(src); return Promise.resolve(); };
    };
    window.eval(read('packets_di_example_builder.js'));
    window.eval(read('packets_story_trail.js'));
    window.eval(read('packets-story-trail.js'));
    window.document.dispatchEvent(new window.Event('DOMContentLoaded'));
    const api = window.AlloPacketStoryTrail;

    // 1. Standalone HTML embeds fallback phoneme clips (ea -> e/ee, oi -> oy, ou -> ow) and full CSS parity without duplicate blocks
    const standalone = api.buildStandaloneStoryTrailHtml({ subject: 'phonics', words: ['weather', 'coin', 'cloud'], seed: 'm33-exp', title: 'M33 Export' });
    const match = /window\.AlloPacketStoryTrailVoices=(\{[\s\S]*?\});<\/script>/.exec(standalone);
    expect(match).toBeTruthy();
    const embedded = JSON.parse(match[1]);
    expect(embedded.phonemes.e || embedded.phonemes.ee).toBeTruthy();
    expect(embedded.phonemes.oy).toBeTruthy();
    expect(embedded.phonemes.ow).toBeTruthy();
    expect(standalone).toContain('@keyframes st-wobble');
    expect(standalone).toContain('@media(forced-colors:active)');
    expect(standalone).toContain('.st-choice[data-st-tried="1"]');
    expect(standalone).toContain('.st-btn:disabled');
    expect(standalone).toContain('.st-badge{');
    expect(standalone).toContain('.st-post-pic{');
    const styleMatch = /<style>([\s\S]*?)<\/style>/.exec(standalone);
    expect(styleMatch).toBeTruthy();
    expect(styleMatch[1].split('.st-postcard-mini svg{').length - 1).toBe(1);

    // 2. Degenerate Make-10 list gives 4 plausible train rail cars (no "+ 0" giveaway) and non-trivial crate bins
    const sameSumRun = api.createStoryRun({ subject: 'math', words: ['6 + 4', '7 + 3', '8 + 2', '5 + 5'], seed: 'm33-same10', stop1: 'train', stop2: 'crates' });
    sameSumRun.scenes[0].trials.forEach((tr) => {
      expect(tr.choices).toHaveLength(4);
      expect(tr.choices.every((c) => !/\+\s*0$/.test(c))).toBe(true);
    });
    const crateTargets = new Set(sameSumRun.scenes[1].trials.map((t) => t.target));
    expect(crateTargets.size).toBe(2);
    expect(sameSumRun.scenes[1].bins.map((b) => b.id)).toEqual(['a-le5', 'a-gt5']);

    // 3. Phonics lantern H shortcut plays the dictation word (not generic direction)
    const lHost = window.document.createElement('div');
    window.document.body.appendChild(lHost);
    const lCtrl = api.mountStoryTrail(lHost, { initialConfig: { subject: 'phonics', route: 'classic', words: ['ship', 'chip', 'chin', 'shin'], seed: 'm33-lantern' } });
    lCtrl.startTrail();
    const lRun = lCtrl.getCurrentRun();
    let guard = 0;
    while (guard < 40 && !lHost.querySelector('[data-st-map-state="active"]').textContent.includes('Lantern')) {
      guard += 1;
      const enterBtn = lHost.querySelector('[data-st-action="enter-stop"]');
      if (enterBtn) { enterBtn.click(); continue; }
      const nb = lHost.querySelector('[data-st-action="next-trial"]');
      if (nb) { nb.click(); continue; }
      const pTxt = lHost.querySelector('.st-prompt').textContent;
      const crateEl = lHost.querySelector('.st-crate-card');
      const tr = crateEl
        ? lRun.scenes[1].trials.find((t) => t.word === crateEl.textContent)
        : lRun.scenes[0].trials.find((t) => pTxt.includes(t.prompt));
      [...lHost.querySelectorAll('[data-st-choice]')].find((b) => b.getAttribute('data-st-choice') === tr.target).click();
    }
    const enterLantern = lHost.querySelector('[data-st-action="enter-stop"]');
    if (enterLantern) enterLantern.click();
    const maskedNow = lHost.querySelector('.st-masked-word').textContent;
    const activeLantern = lRun.scenes[2].trials.find((t) => t.masked === maskedNow);
    played.length = 0;
    lHost.querySelector('.st-shell').dispatchEvent(new window.KeyboardEvent('keydown', { key: 'h', bubbles: true }));
    expect(played[0]).toBe(kokoroBank.words[activeLantern.word]);

    // 4. Memory plaque replay restores saved subject (math plaque replayed after switching config to phonics)
    const mHost = window.document.createElement('div');
    window.document.body.appendChild(mHost);
    const mCtrl = api.mountStoryTrail(mHost, { initialConfig: { subject: 'math', route: 'classic', words: ['6 + 4', '7 + 3', '8 + 2', '5 + 5'], seed: 'm33-plaque' } });
    mCtrl.startTrail();
    const mRun = mCtrl.getCurrentRun();
    guard = 0;
    while (guard < 60 && !mHost.querySelector('[data-st-action="place-pending"]')) {
      guard += 1;
      const enterBtn = mHost.querySelector('[data-st-action="enter-stop"]');
      if (enterBtn) { enterBtn.click(); continue; }
      const nb = mHost.querySelector('[data-st-action="next-trial"]');
      if (nb) { nb.click(); continue; }
      const crateEl = mHost.querySelector('.st-crate-card');
      const maskedEl = mHost.querySelector('.st-masked-word');
      const pTxt = mHost.querySelector('.st-prompt').textContent;
      const allT = mRun.scenes.flatMap((s) => s.trials);
      const tr = allT.find((t) => (crateEl ? (t.scene === 'crates' && t.word === crateEl.textContent) : (maskedEl ? t.masked === maskedEl.textContent : pTxt.includes(t.prompt))));
      [...mHost.querySelectorAll('[data-st-choice]')].find((b) => b.getAttribute('data-st-choice') === tr.target).click();
    }
    mHost.querySelector('[data-st-action="place-pending"]').click();
    const placedRec = Object.values(mCtrl.getCottageState().placed)[0];
    expect(placedRec.subject).toBe('math');
    mCtrl.updateConfig({ subject: 'phonics', words: ['cat', 'hat', 'map', 'sun'], seed: 'm33-ph' });
    // Open the placed math plaque and click Replay this set
    mHost.querySelector(`[data-st-zone="${placedRec.zone}"]`).dispatchEvent(new window.Event('click'));
    [...mHost.querySelectorAll('button')].find((b) => b.textContent === 'Replay this set').click();
    expect(mCtrl.getCurrentRun().subject).toBe('math');

    // 5. Custom vocab definitions are preserved in firm-up loop & non-destructive baseConfig restore works
    const vHost = window.document.createElement('div');
    window.document.body.appendChild(vHost);
    const vCtrl = api.mountStoryTrail(vHost, {
      initialConfig: {
        subject: 'vocab',
        route: 'classic',
        words: 'quartz | a hard clear crystal rock | We found shiny ___ by the brook.\ngranite | a speckled strong stone | The steps are carved from ___.',
        seed: 'm33-vocab'
      }
    });
    vCtrl.startTrail();
    const vRun = vCtrl.getCurrentRun();
    expect(vRun.vocabEntries[0].def).toContain('hard clear crystal');
    // Miss first item, then solve run
    const firstP = vHost.querySelector('.st-prompt').textContent;
    const firstVt = vRun.scenes[0].trials.find((t) => firstP.includes(t.prompt));
    [...vHost.querySelectorAll('[data-st-choice]')].find((b) => b.getAttribute('data-st-choice') !== firstVt.target).click();
    expect(vHost.querySelector('[data-st-tried="1"]')).toBeTruthy();
    guard = 0;
    while (guard < 60 && !vHost.querySelector('[data-st-action="place-pending"]')) {
      guard += 1;
      const enterBtn = vHost.querySelector('[data-st-action="enter-stop"]');
      if (enterBtn) { enterBtn.click(); continue; }
      const nb = vHost.querySelector('[data-st-action="next-trial"]');
      if (nb) { nb.click(); continue; }
      const badge = vHost.querySelector('.st-badge');
      const isFirm = !!(badge && badge.textContent === 'Satchel firm-up');
      const crateEl = vHost.querySelector('.st-crate-card');
      const maskedEl = vHost.querySelector('.st-masked-word');
      const pTxt = vHost.querySelector('.st-prompt').textContent;
      if (isFirm) {
        [...vHost.querySelectorAll('[data-st-choice]')].find((b) => b.getAttribute('data-st-choice') === firstVt.target).click();
        continue;
      }
      const allV = vRun.scenes.flatMap((s) => s.trials);
      const tr = allV.find((t) => (crateEl ? (t.scene === 'crates' && t.word === crateEl.textContent) : (maskedEl ? t.masked === maskedEl.textContent : pTxt.includes(t.prompt))));
      [...vHost.querySelectorAll('[data-st-choice]')].find((b) => b.getAttribute('data-st-choice') === tr.target).click();
    }
    vHost.querySelector('[data-st-action="place-pending"]').click();
    vHost.querySelector('[data-st-action="practice-firmup"]').click();
    const firmRun = vCtrl.getCurrentRun();
    expect(firmRun.subject).toBe('vocab');
    const matchedEntry = firmRun.vocabEntries.find((e) => e.word === firstVt.word);
    expect(matchedEntry.def).toContain(firstVt.word === 'quartz' ? 'crystal' : 'speckled');
    // Stepping back preserves suspendedTrail ("Resume errand") and exposes Return to lesson set
    [...vHost.querySelectorAll('button')].find((b) => b.textContent === 'Back to Cottage').click();
    expect(vHost.querySelector('[data-st-action="resume-trail"]')).toBeTruthy();
    expect(vHost.querySelector('[data-st-action="restore-base-config"]')).toBeTruthy();
    vHost.querySelector('[data-st-action="restore-base-config"]').click();
    expect(vCtrl.getCurrentRun().seedRaw).not.toMatch(/^firmup-/);
  });

  it('M34/M35: adds non-giveaway swap map & blank Elkonin hint boxes, open number line for 11-30, resume errand, multi-room journal/postcard chronicle, and focus management', () => {
    const kokoroBank = require(path.join(ROOT, 'packets_story_trail_kokoro_bank.js'));
    const dom = new JSDOM(read('packets-story-trail.html'), { url: 'http://127.0.0.1/', runScripts: 'outside-only' });
    const { window } = dom;
    window.AlloPacketStoryTrailVoices = kokoroBank;
    window.Audio = function () { this.pause = () => {}; this.addEventListener = () => {}; this.play = () => Promise.resolve(); };
    window.eval(read('packets_di_example_builder.js'));
    window.eval(read('packets_story_trail.js'));
    window.eval(read('packets-story-trail.js'));
    window.document.dispatchEvent(new window.Event('DOMContentLoaded'));
    const api = window.AlloPacketStoryTrail;

    // 1. Open number line SVG for larger +/- (12 + 7, 25 - 8) never leaks answer on retry
    const retryLine = api.buildMathVisualSvg(window.document, '12 + 7', 'retry');
    expect(retryLine).toBeTruthy();
    expect(retryLine.getAttribute('data-st-math-kind')).toBe('number-line');
    expect(retryLine.textContent).toContain('?');
    expect(retryLine.textContent).not.toContain('19');
    const solvedLine = api.buildMathVisualSvg(window.document, '12 + 7', 'solved');
    expect(solvedLine.textContent).toContain('19');
    const subLine = api.buildMathVisualSvg(window.document, '25 - 8', 'retry');
    expect(subLine.getAttribute('data-st-math-kind')).toBe('number-line');
    expect(subLine.textContent).not.toContain('17');

    // 2. Non-giveaway swap map + blank Elkonin hint boxes + overall progress bar + Resume errand + focus management
    const host = window.document.createElement('div');
    window.document.body.appendChild(host);
    const ctrl = api.mountStoryTrail(host, { initialConfig: { subject: 'phonics', route: 'classic', words: ['ship', 'chip', 'chin', 'shin'], seed: 'm34-swap' } });
    ctrl.startTrail();
    const run = ctrl.getCurrentRun();
    const t0 = run.scenes[0].trials[0];
    expect(t0.swapFrom && t0.swapTo).toBeTruthy();
    const swapMap = host.querySelector('[data-st-swap-map="1"]');
    expect(swapMap).toBeTruthy();
    expect(swapMap.textContent).not.toContain(t0.target);
    expect(host.querySelector('[data-st-trail-progress]')).toBeTruthy();

    host.querySelector('[data-st-action="show-hint"]').click();
    const blankBoxes = host.querySelector('[data-st-blank-boxes]');
    expect(blankBoxes).toBeTruthy();
    expect(blankBoxes.textContent).not.toContain(t0.target);

    // Suspend & resume preserves progress and focus lands on heading
    [...host.querySelectorAll('button')].find((b) => b.textContent === 'Back to Cottage').click();
    expect(host.querySelector('[data-st-action="resume-trail"]')).toBeTruthy();
    host.querySelector('[data-st-action="resume-trail"]').click();
    expect(window.document.activeElement.tagName).toBe('H2');

    // 3. Weather atmosphere accents exist inside cottage window for all moods
    ['sunny-meadow', 'golden-hour', 'misty-morning', 'autumn-breeze'].forEach((moodId) => {
      const mood = api.WEATHER_MOODS.find((m) => m.id === moodId);
      const svg = api.buildCottageSvg(window.document, mood, {}, '', { companionId: 'pip' }, 'parchment');
      expect(svg.querySelector('[data-st-window-beam], [data-st-window-mist], [data-st-window-leaf]')).toBeTruthy();
    });

    // 4. Escape restores focus to Journal button; multi-room postcard preview & chronicle metadata render
    [...host.querySelectorAll('button')].find((b) => b.textContent === 'Back to Cottage').click();
    const seedState = {
      day: 5,
      unlockedIds: ['brass-lamp', 'herb-box', 'patchwork-rug', 'porch-lantern'],
      placed: {
        workbench: { itemId: 'brass-lamp', zone: 'workbench', words: ['ship'], title: 'T1', seed: 's1', day: 1, subject: 'phonics' },
        window: { itemId: 'herb-box', zone: 'window', words: ['chip'], title: 'T2', seed: 's2', day: 2, subject: 'phonics' },
        rug: { itemId: 'patchwork-rug', zone: 'rug', words: ['chin'], title: 'T3', seed: 's3', day: 3, subject: 'phonics' },
        'porch-step': { itemId: 'porch-lantern', zone: 'porch-step', words: ['shin'], title: 'T4', seed: 's4', day: 4, subject: 'phonics' }
      },
      log: [{ day: 4, date: '2026-12-20', title: 'Lantern Trip', subject: 'phonics', firstTryPct: 100, itemName: 'Harbor Porch Lantern', seed: 's4', visitorId: 'mina', route: ['brook', 'crates', 'lantern'], weatherId: 'golden-hour' }]
    };
    const res = ctrl.importBackupJson(JSON.stringify({ kind: 'alloflow-story-trail-cottage-save', schemaVersion: 1, cottage: seedState }));
    expect(res.ok).toBe(true);
    host.querySelector('[data-st-action="toggle-journal"]').click();
    expect(host.querySelector('[data-st-journal="1"]').textContent).toContain('Mina the Harbor Master');
    expect(host.querySelector('[data-st-journal="1"]').textContent).toContain('Golden Hour');
    host.querySelector('[data-st-action="toggle-postcard-preview"]').click();
    expect(host.querySelector('[data-st-postcard-preview="1"] .st-porch-svg')).toBeTruthy();
    host.querySelector('.st-shell').dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(window.document.activeElement.getAttribute('data-st-action')).toBe('toggle-journal');
  });

  it('M36: adds phonics pattern pills & post-decode meanings, math strategy tips & product-25 crates, clean vocab crate hints, wide definition choices, cleared-stop badge, and standalone backup/restore', () => {
    const kokoroBank = require(path.join(ROOT, 'packets_story_trail_kokoro_bank.js'));
    const dom = new JSDOM(read('packets-story-trail.html'), { url: 'http://127.0.0.1/', runScripts: 'outside-only' });
    const { window } = dom;
    window.AlloPacketStoryTrailVoices = kokoroBank;
    window.Audio = function () { this.pause = () => {}; this.addEventListener = () => {}; this.play = () => Promise.resolve(); };
    window.eval(read('packets_di_example_builder.js'));
    window.eval(read('packets_story_trail.js'));
    window.eval(read('packets-story-trail.js'));
    window.document.dispatchEvent(new window.Event('DOMContentLoaded'));
    const api = window.AlloPacketStoryTrail;

    // 1. Pattern detector & non-giveaway math strategy coaching
    expect(api.detectPhonicsPattern('ship')).toBe('Digraph sh');
    expect(api.detectPhonicsPattern('cape')).toBe('Silent-e (VCe)');
    expect(api.detectPhonicsPattern('boat')).toBe('Vowel team oa');
    expect(api.detectPhonicsPattern('star')).toBe('R-controlled ar');
    expect(api.detectPhonicsPattern('coin')).toBe('Diphthong oi');
    expect(api.detectPhonicsPattern('frog')).toBe('Consonant blend');
    expect(api.detectPhonicsPattern('cat')).toBe('Short vowel CVC');
    expect(api.detectPhonicsPattern('lantern')).toBe('Multisyllabic');

    expect(api.buildMathStrategyTip('6 + 4', 'retry')).not.toContain('10');
    expect(api.buildMathStrategyTip('6 + 4', 'solved')).toContain('Make-10 pair');
    expect(api.buildMathStrategyTip('9 + 3', 'retry')).not.toContain('12');
    expect(api.buildMathStrategyTip('9 + 3', 'solved')).toContain('Bridge to 10');
    expect(api.buildMathStrategyTip('4 × 8', 'solved')).toContain('Double-double');
    expect(api.buildMathStrategyTip('21 ÷ 7', 'solved')).toContain('Inverse check');

    // 2. Clean vocab crate hints + wide definition cards
    const sciRun = api.createStoryRun({ subject: 'vocab', words: api.DEFAULT_VOCAB_ENTRIES, seed: 'vocab-1', stop1: 'brook', stop2: 'crates' });
    sciRun.scenes[1].trials.forEach((tr) => {
      expect(tr.hint).not.toMatch(/names a (?:7 letters|root or suffix)/i);
    });
    const mRun = api.createStoryRun({ subject: 'math', words: ['3 × 4', '4 × 6', '6 × 3', '4 × 4', '6 × 5', '3 × 7', '4 × 8', '6 × 6'], seed: 'times-1', stop1: 'brook', stop2: 'crates' });
    expect(mRun.scenes[1].bins.map((b) => b.id)).toEqual(['le25', 'gt25']);
    expect(mRun.scenes[1].trials[0].hint).toContain('25');

    // 3. Phonics post-decode shows pattern pill & meaning; interlude shows cleared-stop badge
    const host = window.document.createElement('div');
    window.document.body.appendChild(host);
    const ctrl = api.mountStoryTrail(host, { initialConfig: { subject: 'phonics', route: 'classic', words: ['ship', 'chip', 'chin', 'shin'], seed: 'm36-ph' } });
    ctrl.startTrail();
    const run = ctrl.getCurrentRun();
    const p0 = host.querySelector('.st-prompt').textContent;
    const tr0 = run.scenes[0].trials.find((t) => p0.includes(t.prompt));
    [...host.querySelectorAll('[data-st-choice]')].find((b) => b.getAttribute('data-st-choice') === tr0.target).click();
    expect(host.querySelector('[data-st-pattern-pill]')).toBeTruthy();
    expect(host.querySelector('[data-st-word-meaning="1"]')).toBeTruthy();
    let guard = 0;
    while (guard < 25 && !host.querySelector('[data-st-interlude="1"]')) {
      guard += 1;
      const nb = host.querySelector('[data-st-action="next-trial"]');
      if (nb) { nb.click(); continue; }
      const pTxt = host.querySelector('.st-prompt').textContent;
      const tr = run.scenes[0].trials.find((t) => pTxt.includes(t.prompt));
      [...host.querySelectorAll('[data-st-choice]')].find((b) => b.getAttribute('data-st-choice') === tr.target).click();
    }
    expect(host.querySelector('[data-st-cleared-stop="1"]')).toBeTruthy();

    // 4. Vocab brook renders .st-choices-wide for full-sentence definition cards
    const vHost = window.document.createElement('div');
    window.document.body.appendChild(vHost);
    api.mountStoryTrail(vHost, { initialConfig: { subject: 'vocab', words: api.DEFAULT_VOCAB_ENTRIES, seed: 'm36-vw', stop1: 'brook', stop2: 'garden' } }).startTrail();
    expect(vHost.querySelector('.st-choices-wide')).toBeTruthy();

    // 5. Math solved card renders strategy tip
    const mathHost = window.document.createElement('div');
    window.document.body.appendChild(mathHost);
    const mathCtrl = api.mountStoryTrail(mathHost, { initialConfig: { subject: 'math', words: ['6 + 4', '9 + 3', '4 × 8', '21 ÷ 7'], seed: 'm36-math', stop1: 'brook', stop2: 'garden' } });
    mathCtrl.startTrail();
    const mTr = mathCtrl.getCurrentRun().scenes[0].trials[0];
    [...mathHost.querySelectorAll('[data-st-choice]')].find((b) => b.getAttribute('data-st-choice') === mTr.target).click();
    expect(mathHost.querySelector('[data-st-strategy-tip="1"]')).toBeTruthy();

    // 6. Standalone HTML includes offline backup save & restore controls
    const standalone = api.buildStandaloneStoryTrailHtml({ subject: 'phonics', words: ['ship', 'chip'], seed: 'm36-sa', title: 'M36 SA' });
    expect(standalone).toContain('id="st-dl-backup"');
    expect(standalone).toContain('id="st-restore-backup"');
    expect(standalone).toContain('.st-choices-wide{');
  });

  it('M37: fixes long-ow classification, species-accurate brook companions, Roof Peak label, transparent filled zones, single-pop placement CSS, math scaffold diagnostics, worksheet number-line hint, postcard grid, and live hashchange', () => {
    const dom = new JSDOM(read('packets-story-trail.html'), { url: 'http://127.0.0.1/', runScripts: 'outside-only' });
    const { window } = dom;
    window.eval(read('packets_di_example_builder.js'));
    window.eval(read('packets_story_trail.js'));
    window.eval(read('packets-story-trail.js'));
    window.document.dispatchEvent(new window.Event('DOMContentLoaded'));
    const api = window.AlloPacketStoryTrail;

    // 1. Long-o ow vs diphthong ow classification
    expect(api.detectPhonicsPattern('snow')).toBe('Vowel team ow (long o)');
    expect(api.detectPhonicsPattern('glow')).toBe('Vowel team ow (long o)');
    expect(api.detectPhonicsPattern('owl')).toBe('Diphthong ow');
    expect(api.detectPhonicsPattern('town')).toBe('Diphthong ow');

    // 2. Porch roof peak label matches gable position (preserving save id "post")
    expect(api.PORCH_ZONES.find((z) => z.id === 'post').label).toBe('Roof Peak');

    // 3. Brook backdrop draws species-accurate companion heads
    ['pip', 'bramble', 'clover', 'barnaby'].forEach((cid) => {
      const svg = api.buildSceneBackdropSvg(window.document, 'brook', api.WEATHER_MOODS[0], { solved: 1, total: 4 }, cid);
      expect(svg.querySelector('[data-st-brook-comp="' + cid + '"]')).toBeTruthy();
      if (cid === 'clover') expect(svg.querySelectorAll('ellipse[ry="7.5"]')).toHaveLength(2);
      if (cid === 'bramble') expect(svg.querySelector('polygon[fill="#E4A53C"]')).toBeTruthy();
      if (cid === 'barnaby') expect(svg.querySelectorAll('circle[r="3.2"]')).toHaveLength(2);
    });

    // 4. Filled cottage zones use transparent backdrop & hearth pill lifts above flame
    const emptySvg = api.buildCottageSvg(window.document, api.WEATHER_MOODS[0], {}, '', { companionId: 'pip' }, 'parchment');
    const hearthHalo = emptySvg.querySelector('[data-st-zone="hearth"] [data-st-label-halo="1"]');
    expect(Number(hearthHalo.getAttribute('y'))).toBeLessThan(230);
    const filledSvg = api.buildCottageSvg(window.document, api.WEATHER_MOODS[0], { workbench: { itemId: 'brass-lamp', zone: 'workbench', words: ['ship'], title: 'T', seed: 's', day: 1 } }, '', { companionId: 'pip' }, 'parchment');
    expect(filledSvg.querySelector('[data-st-zone="workbench"] rect').getAttribute('fill')).toBe('transparent');

    // 5. Postcard HTML uses responsive grid & worksheet shows open number line hint for 11-30
    const pcHtml = api.buildCottagePostcardHtml({ day: 2, unlockedIds: ['brass-lamp'], placed: { workbench: { itemId: 'brass-lamp', zone: 'workbench', words: ['ship'], title: 'T', seed: 's', day: 1 } } }, null, window.document);
    expect(pcHtml).toContain('.postcard-art{display:grid;');
    const olRun = api.createStoryRun({ subject: 'math', words: ['12 + 7', '24 - 6', '6 + 4', '4 × 8'], seed: 'm37-ol' });
    const wsHtml = api.buildTrailWorksheetHtml(olRun, { day: 1 }, window.document);
    expect(wsHtml).toContain('Draw an open number line jump');

    // 6. Math scaffold diagnostics report ten-frame vs open number line vs strategy-only counts
    const mixedMath = api.createStoryRun({ subject: 'math', words: ['6 + 4', '12 + 7', '12 × 11'], seed: 'm37-diag' });
    const diag = api.inspectRunScaffolds(mixedMath, window);
    expect(diag.mathFrameCount).toBe(1);
    expect(diag.mathLineCount).toBe(1);
    expect(diag.mathStrategyOnlyCount).toBe(1);

    // 7. Standalone CSS scopes placement settle animation only to newly placed items & bumps word-chip targets
    const cssText = read('packets-story-trail.css');
    expect(cssText).toContain('.st-placed-item[data-st-placed-pop="1"]');
    expect(cssText).toContain('grid-template-columns: repeat(auto-fit, minmax(220px, 1fr))');
    expect(cssText).toContain('min-height: 2rem;');

    // 8. Live hashchange updates the active trail form & scrubs sensitive hash params
    window.location.hash = '#subject=math&title=Live%20Math&words=12%20%2B%207,24%20-%206';
    window.dispatchEvent(new window.Event('hashchange'));
    expect(window.document.getElementById('st-subject').value).toBe('math');
    expect(window.document.getElementById('st-title').value).toBe('Live Math');
    expect(window.document.querySelector('[data-st-diag="1"]').textContent).toContain('open number line');
    expect(window.location.hash).toBe('');
  });
});
