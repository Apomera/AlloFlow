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
    const crateEl = apiMount.querySelector('.st-crate-card');
    const allTrials = run.scenes.flatMap((s) => s.trials);
    const matchTrial = allTrials.find((t) => (maskedEl ? t.masked === maskedEl.textContent : !t.masked)
      && (crateEl ? (t.scene === 'crates' && t.word === crateEl.textContent) : t.scene !== 'crates')
      && promptText.includes(t.prompt))
      || allTrials.find((t) => maskedEl && t.masked === maskedEl.textContent && promptText.includes(t.prompt))
      || (maskedEl && allTrials.find((t) => t.masked === maskedEl.textContent))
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
    expect(trailEngine.speakOfflineText(window, 'hello')).toBe(false); // graceful no-op without speechSynthesis

    // Journal collection summary
    mount.querySelector('[data-st-action="toggle-journal"]').click();
    expect(mount.querySelector('[data-st-collection-summary="1"]').textContent).toContain('0 / 20 pieces crafted');
    expect(mount.querySelector('[data-st-collection-summary="1"]').textContent).toContain('0 / 18 cottage spots furnished');

    // Presets load cleanly
    window.document.querySelector('[data-st-preset="blends"]').click();
    expect(window.document.getElementById('st-teacher-status').textContent).toContain('Consonant Blends');

    // Read Aloud speaks trial.prompt (never target word verbatim)
    const spoken = [];
    window.SpeechSynthesisUtterance = function (txt) { this.text = txt; this.rate = 1; };
    window.speechSynthesis = { cancel: () => {}, speak: (u) => { spoken.push(u.text); } };
    mount.querySelector('[data-st-action="start-trail"]').click();
    mount.querySelector('[data-st-udl="readAloud"]').click();
    expect(mount.querySelector('[data-st-udl="readAloud"]').getAttribute('aria-pressed')).toBe('true');
    const promptTxt = mount.querySelector('.st-prompt').textContent;
    mount.querySelector('[data-st-read-clue="1"]').click();
    expect(spoken).toEqual([promptTxt]);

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

    // 2. Plaque Read Aloud & reversible Move to Storage / Restore
    const spoken = [];
    window.SpeechSynthesisUtterance = function (txt) { this.text = txt; this.rate = 1; };
    window.speechSynthesis = { cancel: () => {}, speak: (u) => { spoken.push(u.text); } };
    host.querySelector('[data-st-udl="readAloud"]').click();
    host.querySelector('[data-st-zone="workbench"]').dispatchEvent(new window.Event('click'));
    host.querySelector('[data-st-read-plaque="1"]').click();
    expect(spoken[0]).toContain('Brass Reading Lamp');
    expect(spoken[0]).toContain('ship, chip');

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
    const spoken = [];
    window.SpeechSynthesisUtterance = function (txt) { this.text = txt; this.rate = 1; };
    window.speechSynthesis = { cancel: () => {}, speak: (u) => { spoken.push(u.text); } };
    mount.querySelector('[data-st-udl="readAloud"]').click();
    mount.querySelector('[data-st-companion-greet="1"]').click();
    const q1 = mount.querySelector('[data-st-companion-quip="1"]').textContent;
    mount.querySelector('[data-st-companion-greet="1"]').click();
    const q2 = mount.querySelector('[data-st-companion-quip="1"]').textContent;
    expect(q1).not.toBe(q2);
    expect(spoken.length).toBe(2);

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
});
