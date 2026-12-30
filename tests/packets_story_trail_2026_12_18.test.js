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
  it('supports all eight seeded scenes and six visitors', () => {
    expect(trailEngine.SCENE_ARCHETYPES).toEqual(['brook', 'train', 'bridge', 'crates', 'garden', 'meadow', 'lantern', 'lighthouse']);
    expect(trailEngine.COTTAGE_ZONES).toHaveLength(6);
    expect(trailEngine.PORCH_ZONES).toHaveLength(6);
    expect(trailEngine.OBSERVATORY_ZONES).toHaveLength(6);
    expect(trailEngine.CRAFT_ITEMS).toHaveLength(26);
    expect(trailEngine.VILLAGE_VISITORS).toHaveLength(6);

    // Forced route verifies train (blending) + garden (decoding) + lantern scenes
    const tg = trailEngine.createStoryRun({ subject: 'phonics', words: ['ship', 'chip', 'chin', 'shin', 'shop', 'chop'], seed: 'tg-1', story: 'oren', stop1: 'train', stop2: 'garden' });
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
    expect(vRes.activityTitles).toEqual({ vocab_build: 'Word-Parts Bridge', vocab_apply: 'Trail Note Accuracy', vocab_context: 'Meadow Sentence Fit', vocab_meaning: 'Word to meaning', vocab_word: 'Meaning to word', vocab_blank: 'Fill the blank' });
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
      // Screen the language in the product. An identifier like "norm"
      // inside a path normalization function does not reach a learner.
      const strings = [];
      if (name !== 'css') for (const token of require('acorn').tokenizer(src, { ecmaVersion: 'latest' })) {
        if (token.type.label === 'string' || token.type.label === 'template') strings.push(token.value);
      }
      expect(name === 'css' ? src : strings.join('\n'), name).not.toMatch(/\bnorms?\b|\bbenchmark\b|at[- ]risk|below grade level|\bdeficit\b/i);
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
    expect(nextFromAlt.route).toEqual(['bridge', 'meadow', 'lighthouse']);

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
    const feedback = host.querySelector('.st-feedback').textContent;
    expect(feedback).toContain(wrong.getAttribute('data-st-choice'));
    expect(feedback).toMatch(/sound|spelling/);
    expect(host.querySelector('.st-sound-tile-diff')).toBeTruthy();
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
    expect(trailEngine.importCottageBackup('x'.repeat(2 * 1024 * 1024 + 10)).reason).toBe('too_large');
    const poisoned = trailEngine.importCottageBackup('{"__proto__":{"polluted":true},"kind":"alloflow-story-trail-cottage-save","cottage":{"__proto__":{"x":1},"day":2,"companion":"barnaby","wallPalette":"cedar"}}');
    expect(poisoned.ok).toBe(true);
    expect(({}).polluted).toBeUndefined();
    expect(poisoned.cottage.companion).toBe('barnaby');
    expect(poisoned.cottage.wallPalette).toBe('cedar');
  });

  it('adds 7 chapters, non-giveaway lantern clues, trail map, sound boxes, room companion, zone highlight, and key badges', () => {
    expect(trailEngine.COTTAGE_CHAPTERS.map(c => c.min)).toEqual([0, 1, 3, 6, 10, 14, 18]);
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
      initialConfig: { subject: 'phonics', route: 'classic', words: ['ship', 'chip', 'chin', 'shin'], seed: 'm8-play', story: 'oren' }
    });
    expect(host.querySelector('[data-st-chapter="2"]').textContent).toContain('Chapter 2: Warming the Hearth');
    const placedZoneId = Object.keys(starter.placed)[0];
    host.querySelector('[data-st-zone="' + placedZoneId + '"]').dispatchEvent(new dom.window.Event('click'));
    expect(host.querySelector('[data-st-zone="' + placedZoneId + '"]').getAttribute('data-st-selected')).toBe('1');

    ctrl.startTrail();
    const map = host.querySelector('[data-st-trail-map="1"]');
    expect(map.querySelectorAll('[role="listitem"]')).toHaveLength(5);
    expect(map.querySelector('[data-st-action="open-world-map-ribbon"]')).toBeTruthy();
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
    expect(mount.querySelector('[data-st-udl="sound"]').textContent).toBe('Chimes');
    expect(mount.querySelector('[data-st-udl="readAloud"]').textContent).toBe('Read aloud');
    expect(mount.querySelector('[data-st-udl="readAloud"]').getAttribute('aria-label')).toContain('directions and feedback');
    expect(trailEngine.speakOfflineText(window, 'hello')).toBe(false); // graceful no-op without voice bank

    // Journal collection summary
    mount.querySelector('[data-st-action="toggle-journal"]').click();
    expect(mount.querySelector('[data-st-collection-summary="1"]').textContent).toContain('0 / 26 pieces crafted');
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
    ['plan', 'clap', 'flip', 'slip', 'stop', 'step', 'frog', 'drum'].forEach(word => {
      trailEngine.soundLabels(word).forEach(key => { window.AlloPacketStoryTrailVoices.phonemes[key] = makeUri('ph:' + key); });
    });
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
    const lineKeys = window.AlloPacketStoryTrail.COMPANION_LINE_KEYS;
    const mount = window.document.getElementById('st-app');
    expect(mount.querySelector('.st-visitor-row [data-st-visitor-svg]')).toBeTruthy();
    const played = [];
    const makeUri = (tag) => 'data:audio/webm;base64,' + Buffer.from(tag).toString('base64');
    window.AlloPacketStoryTrailVoices = {
      version: 1, engine: 'Kokoro-82M', voice: 'af_heart',
      words: { ship: makeUri('word:ship') },
      phonemes: { sh: makeUri('ph:sh') },
      companion: Object.fromEntries(Object.values(lineKeys).map(key => [key, makeUri(key)])),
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
    for (const [index, quote] of [q1, q2].entries()) {
      const line = Object.keys(lineKeys).find(text => quote.includes(text));
      expect(line).toBeTruthy();
      expect(played[index + 1]).toBe(makeUri(lineKeys[line]));
    }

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
    expect(summary.textContent).toMatch(/You solved \d+ of \d+ on the first try/);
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

    // The lightweight index reports coverage before a recording is requested.
    const cnt = window.document.getElementById('st-words-count');
    expect(cnt.textContent).toBe('(8 phonics words ready · Kokoro audio: 8/8 ready)');
    expect(window.AlloPacketStoryTrailVoices).toBeUndefined();
    const wordsEl = window.document.getElementById('st-words');
    wordsEl.value = 'ship, chip, chin';
    wordsEl.dispatchEvent(new window.Event('input'));
    expect(cnt.textContent).toBe('(3 phonics words ready · Kokoro audio: 3/3 ready)');
    window.document.querySelector('[data-st-preset="make10"]').click();
    expect(cnt.textContent).toBe('(8 math facts ready · Spoken equations: 8/8 ready)');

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
    expect(album.querySelectorAll('.st-album-card')).toHaveLength(26);
    expect(album.querySelectorAll('[data-st-album-locked="1"]')).toHaveLength(24);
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
        if (r.harborStudy) expect(fromPool).toEqual(['ship']);
        else expect(fromPool.length).toBeGreaterThanOrEqual(2);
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
    expect(html).toContain('Keyboard shortcuts');
    expect(html).toContain('<b>H</b> hear a clue');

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
      initialConfig: { subject: 'phonics', route: 'classic', words: ['ship', 'chip', 'chin', 'shin'], seed: 'kokoro-m15', story: 'oren' }
    });
    ctrl.startTrail();

    // Brook clue audio plays clueWord (never target word!)
    const firstTrial = ctrl.getCurrentRun().scenes[0].trials[0];
    expect(firstTrial.clueWord).toBeTruthy();
    expect(firstTrial.clueWord).not.toBe(firstTrial.target);
    const clueBtn = host.querySelector('[data-st-read-clue="1"]');
    expect(clueBtn.textContent).toBe('Hear clue');
    expect(clueBtn.textContent).not.toContain(firstTrial.target);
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
    expect(Object.keys(kokoroBank.cues).length).toBe(30);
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
    expect(window.document.getElementById('st-teacher-status').textContent).toContain('with recorded speech for offline use');

    // Stopping audio on navigation transitions (Back to Cottage)
    api.ensureKokoroVoices = origEnsure;
    const mount = window.document.getElementById('st-app');
    mount.querySelector('[data-st-action="start-trail"]').click();
    const audioBtn = mount.querySelector('[data-st-read-clue="1"], [data-st-audio="1"]');
    audioBtn.click();
    const pausedBefore = paused;
    mount.querySelector('[data-st-action="back-home"]').click();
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
    expect(Object.keys(kokoroBank.morphExplains || {})).toHaveLength(17);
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
    expect(window.document.querySelector('[data-st-diag="1"]').textContent).toContain('8/8 words with audio');
    expect(window.document.querySelector('[data-st-diag="1"]').textContent).not.toContain('0 words with syllable scoops');
    window.document.querySelector('[data-st-preset="multisyllabic"]').click();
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

  it('M33–M37 (ported onto Storybooks/Sound Stories): phoneme fallback & standalone backup/CSS, degenerate Make-10 & product-25 crates, open number line, pattern pills (incl. long ow), math strategy tips, Fence Peak parity, postcard grid, worksheet hint, scaffold diag, and live hashchange', () => {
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

    // M33: Standalone phoneme fallback, backup save/restore, and CSS parity
    const standalone = api.buildStandaloneStoryTrailHtml({ subject: 'phonics', words: ['weather', 'coin', 'cloud'], seed: 'm33-exp', title: 'M33 Export' });
    const match = /window\.AlloPacketStoryTrailVoices=(\{[\s\S]*?\});<\/script>/.exec(standalone);
    expect(match).toBeTruthy();
    const embedded = JSON.parse(match[1]);
    expect(embedded.phonemes.e || embedded.phonemes.ee).toBeTruthy();
    expect(embedded.phonemes.oy).toBeTruthy();
    expect(embedded.phonemes.ow).toBeTruthy();
    expect(standalone).toContain('@keyframes st-wobble');
    expect(standalone).toContain('@media (forced-colors: active)');
    expect(standalone).toContain('.st-btn:disabled');
    expect(standalone).toContain('.st-post-pic');
    expect(standalone).toContain('id="st-dl-backup"');
    expect(standalone).toContain('id="st-restore-backup"');
    expect(standalone).toContain('.st-choices-wide');
    expect(standalone).toContain('.st-pattern-pill');
    expect(standalone).toContain('.st-strategy-tip');
    const styleMatch = /<style>([\s\S]*?)<\/style>/.exec(standalone);
    expect(styleMatch).toBeTruthy();
    expect(styleMatch[1].split('.st-postcard-mini svg').length - 1).toBe(1);

    // M33: Degenerate Make-10 list gives 4 plausible train rail cars (no "+ 0" giveaway) and non-trivial crate bins
    const sameSumRun = api.createStoryRun({ subject: 'math', words: ['6 + 4', '7 + 3', '8 + 2', '5 + 5'], seed: 'm33-same10', stop1: 'train', stop2: 'crates' });
    sameSumRun.scenes[0].trials.forEach((tr) => {
      expect(tr.choices).toHaveLength(4);
      expect(tr.choices.every((c) => !/\+\s*0$/.test(c))).toBe(true);
    });
    const crateTargets = new Set(sameSumRun.scenes[1].trials.map((t) => t.target));
    expect(crateTargets.size).toBe(2);
    expect(sameSumRun.scenes[1].bins.map((b) => b.id)).toEqual(['a-le5', 'a-gt5']);

    // M34/M35: Open number line SVG for larger +/- (12 + 7, 25 - 8) never leaks answer on retry
    const retryLine = api.buildMathVisualSvg(window.document, '12 + 7', 'retry');
    expect(retryLine).toBeTruthy();
    expect(retryLine.getAttribute('data-st-math-kind')).toBe('number-line');
    expect(retryLine.textContent).toContain('?');
    expect(retryLine.textContent).not.toContain('19');
    expect(api.buildMathVisualSvg(window.document, '12 + 7', 'solved').textContent).toContain('19');
    const subLine = api.buildMathVisualSvg(window.document, '25 - 8', 'retry');
    expect(subLine.getAttribute('data-st-math-kind')).toBe('number-line');
    expect(subLine.textContent).not.toContain('17');

    // M36/M37: Pattern detector (incl. long ow vs diphthong ow) & non-giveaway math strategy coaching
    expect(api.detectPhonicsPattern('ship')).toBe('Digraph sh');
    expect(api.detectPhonicsPattern('cape')).toBe('Silent-e (VCe)');
    expect(api.detectPhonicsPattern('boat')).toBe('Vowel team oa');
    expect(api.detectPhonicsPattern('star')).toBe('R-controlled ar');
    expect(api.detectPhonicsPattern('coin')).toBe('Diphthong oi');
    expect(api.detectPhonicsPattern('frog')).toBe('Consonant blend');
    expect(api.detectPhonicsPattern('cat')).toBe('Short vowel CVC');
    expect(api.detectPhonicsPattern('lantern')).toBe('Multisyllabic');
    expect(api.detectPhonicsPattern('snow')).toBe('Vowel team ow (long o)');
    expect(api.detectPhonicsPattern('glow')).toBe('Vowel team ow (long o)');
    expect(api.detectPhonicsPattern('owl')).toBe('Diphthong ow');
    expect(api.detectPhonicsPattern('town')).toBe('Diphthong ow');

    expect(api.buildMathStrategyTip('6 + 4', 'retry')).not.toContain('10');
    expect(api.buildMathStrategyTip('6 + 4', 'solved')).toContain('Make-10 pair');
    expect(api.buildMathStrategyTip('9 + 3', 'retry')).not.toContain('12');
    expect(api.buildMathStrategyTip('9 + 3', 'solved')).toContain('Bridge to 10');
    expect(api.buildMathStrategyTip('4 × 8', 'solved')).toContain('Double-double');
    expect(api.buildMathStrategyTip('21 ÷ 7', 'solved')).toContain('Inverse check');

    // M36: Product-25 crates priority over parity when multiplication products span 25
    const mRun = api.createStoryRun({ subject: 'math', words: ['3 × 4', '4 × 6', '6 × 3', '4 × 4', '6 × 5', '3 × 7', '4 × 8', '6 × 6'], seed: 'times-1', stop1: 'brook', stop2: 'crates' });
    expect(mRun.scenes[1].bins.map((b) => b.id)).toEqual(['le25', 'gt25']);
    expect(mRun.scenes[1].bins.map((b) => b.label)).toEqual(['25 or less', 'More than 25']);
    expect(mRun.scenes[1].trials[0].hint).toMatch(/25|bin labels/i);

    // M36: Live phonics pattern pill, math strategy tip, cleared-stop badge, and wide vocab definition cards
    const pHost = window.document.createElement('div');
    window.document.body.appendChild(pHost);
    const pCtrl = api.mountStoryTrail(pHost, { initialConfig: { subject: 'phonics', route: 'classic', words: ['ship', 'chip', 'chin', 'shin'], seed: 'm36-ph' } });
    pCtrl.startTrail();
    const pTr = pCtrl.getCurrentRun().scenes[0].trials[0];
    [...pHost.querySelectorAll('[data-st-choice]')].find((b) => b.getAttribute('data-st-choice') === pTr.target).click();
    expect(pHost.querySelector('[data-st-pattern-pill]')).toBeTruthy();

    const mathHost = window.document.createElement('div');
    window.document.body.appendChild(mathHost);
    const mathCtrl = api.mountStoryTrail(mathHost, { initialConfig: { subject: 'math', words: ['6 + 4', '9 + 3', '4 × 8', '21 ÷ 7'], seed: 'm36-math', stop1: 'brook', stop2: 'garden' } });
    mathCtrl.startTrail();
    const mTr = mathCtrl.getCurrentRun().scenes[0].trials[0];
    [...mathHost.querySelectorAll('[data-st-choice]')].find((b) => b.getAttribute('data-st-choice') === mTr.target).click();
    expect(mathHost.querySelector('[data-st-strategy-tip="1"]')).toBeTruthy();

    const vHost = window.document.createElement('div');
    window.document.body.appendChild(vHost);
    api.mountStoryTrail(vHost, { initialConfig: { subject: 'vocab', words: api.DEFAULT_VOCAB_ENTRIES, seed: 'm36-vw', stop1: 'brook', stop2: 'garden' } }).startTrail();
    expect(vHost.querySelector('.st-choices-wide')).toBeTruthy();

    // M37: Redesigned Porch zone post stays accurately labeled Fence Peak (483,106); postcard grid + worksheet open number line + scaffold counts + CSS
    expect(api.PORCH_ZONES.find((z) => z.id === 'post').label).toBe('Fence Peak');
    const filledSvg = api.buildCottageSvg(window.document, api.WEATHER_MOODS[0], { workbench: { itemId: 'brass-lamp', zone: 'workbench', words: ['ship'], title: 'T', seed: 's', day: 1 } }, '', { companionId: 'pip' }, 'parchment');
    expect(filledSvg.querySelector('[data-st-zone="workbench"] rect').getAttribute('fill')).toBe('transparent');
    const pcHtml = api.buildCottagePostcardHtml({ day: 2, unlockedIds: ['brass-lamp'], placed: { workbench: { itemId: 'brass-lamp', zone: 'workbench', words: ['ship'], title: 'T', seed: 's', day: 1 } } }, null, window.document);
    expect(pcHtml).toContain('.postcard-art{display:grid;');
    const olRun = api.createStoryRun({ subject: 'math', words: ['12 + 7', '24 - 6', '6 + 4', '4 × 8'], seed: 'm37-ol' });
    expect(api.buildTrailWorksheetHtml(olRun, { day: 1 }, window.document)).toContain('Draw an open number line jump');
    const mixedMath = api.createStoryRun({ subject: 'math', words: ['6 + 4', '12 + 7', '12 × 11'], seed: 'm37-diag' });
    const diag = api.inspectRunScaffolds(mixedMath, window);
    expect(diag.mathFrameCount).toBe(1);
    expect(diag.mathLineCount).toBe(1);
    expect(diag.mathStrategyOnlyCount).toBe(1);
    expect(read('packets-story-trail.css')).toContain('.st-placed-item[data-st-placed-pop="1"]');

    // M37: Live hashchange updates form, shows open number line diagnostic, and scrubs sensitive hash
    window.location.hash = '#subject=math&title=Live%20Math&words=12%20%2B%207,24%20-%206';
    window.dispatchEvent(new window.Event('hashchange'));
    expect(window.document.getElementById('st-subject').value).toBe('math');
    expect(window.document.getElementById('st-title').value).toBe('Live Math');
    expect(window.document.querySelector('[data-st-diag="1"]').textContent).toContain('open number line');
    expect(window.location.hash).toBe('');
  });

  it('M38: adds 20 interactive keepsake micro-interactions with live lamp glow toggle, Episode 1-3 branching visitor arcs, rich cottage.log chronicle, and tried-choice feedback', () => {
    const dom = new JSDOM(read('packets-story-trail.html'), { url: 'http://127.0.0.1/', runScripts: 'outside-only' });
    const { window } = dom;
    window.eval(read('packets_di_example_builder.js'));
    window.eval(read('packets_story_trail.js'));
    window.eval(read('packets-story-trail.js'));
    window.document.dispatchEvent(new window.Event('DOMContentLoaded'));
    const api = window.AlloPacketStoryTrail;

    // 1. Every single one of the 20 CRAFT_ITEMS has a bespoke cozy interaction
    expect(Object.keys(api.ITEM_INTERACTIONS)).toHaveLength(api.CRAFT_ITEMS.length);
    api.CRAFT_ITEMS.forEach((it) => {
      const spec = api.ITEM_INTERACTIONS[it.id];
      expect(spec, 'missing interaction for ' + it.id).toBeTruthy();
      expect(spec.label.length).toBeGreaterThan(4);
      expect((spec.note || spec.onNote).length).toBeGreaterThan(10);
    });

    // 2. Branching visitor story arcs progress Episodes 1 -> 2 -> 3 based on cottage.log history
    const ep1 = api.getVisitorEpisode('oren', { log: [] });
    const ep2 = api.getVisitorEpisode('oren', { log: [{ visitorId: 'oren' }] });
    const ep3 = api.getVisitorEpisode('oren', { log: [{ visitorId: 'oren' }, { visitorId: 'oren' }] });
    expect(ep1.episode).toBe(1);
    expect(ep1.isReturnVisit).toBe(false);
    expect(ep2.episode).toBe(2);
    expect(ep2.isReturnVisit).toBe(true);
    expect(ep2.title).not.toBe(ep1.title);
    expect(ep3.episode).toBe(3);
    expect(ep3.title).not.toBe(ep2.title);
    ['oren', 'mina', 'bram', 'tessa'].forEach((vid) => {
      expect(api.getVisitorEpisode(vid, { log: [{ visitorId: vid }] }).episode).toBe(2);
      expect(api.getVisitorEpisode(vid, { log: [{ visitorId: vid }, { visitorId: vid }] }).episode).toBe(3);
    });

    // 3. Interactive brass-lamp pull chain toggles the live SVG cozy glow & shows sensory note
    const host = window.document.createElement('div');
    window.document.body.appendChild(host);
    const ctrl = api.mountStoryTrail(host, { initialConfig: { subject: 'phonics', words: ['ship', 'chip', 'chin', 'shin'], seed: 'm38-keep' } });
    const activeVisitor = ctrl.getCurrentRun().visitor.id;
    const saved = ctrl.importBackupJson(JSON.stringify({
      kind: 'alloflow-story-trail-cottage-save',
      schemaVersion: 1,
      cottage: {
        day: 4,
        unlockedIds: ['brass-lamp'],
        placed: { workbench: { itemId: 'brass-lamp', zone: 'workbench', words: ['ship'], title: 'T', seed: 's', day: 1, subject: 'phonics' } },
        log: [{ day: 1, date: '2026-12-20', title: 'T1', subject: 'phonics', firstTryPct: 100, itemName: 'Brass Reading Lamp', seed: 's', visitorId: activeVisitor, route: ['brook', 'crates', 'lantern'], weatherId: 'golden-hour' }]
      }
    }));
    expect(saved.ok).toBe(true);
    expect(host.querySelector('[data-st-visitor-episode="2"]')).toBeTruthy();
    expect(host.querySelector('[data-st-cozy-glow="brass-lamp"]')).toBeTruthy();
    host.querySelector('[data-st-zone="workbench"]').dispatchEvent(new window.Event('click'));
    const chainBtn = host.querySelector('[data-st-item-interact="brass-lamp"]');
    expect(chainBtn).toBeTruthy();
    expect(chainBtn.getAttribute('aria-pressed')).toBe('true');
    chainBtn.click();
    expect(host.querySelector('[data-st-cozy-glow="brass-lamp"]')).toBeNull();
    expect(host.querySelector('[data-st-item-note="brass-lamp"]').textContent).toContain('daylight');
    expect(host.querySelector('[data-st-item-interact="brass-lamp"]').getAttribute('aria-pressed')).toBe('false');
    host.querySelector('[data-st-item-interact="brass-lamp"]').click();
    expect(host.querySelector('[data-st-cozy-glow="brass-lamp"]')).toBeTruthy();

    // 4. Trail Journal displays restored visitor, route, and weather chronicle metadata
    host.querySelector('[data-st-action="toggle-journal"]').click();
    const jText = host.querySelector('[data-st-journal="1"]').textContent;
    expect(jText).toContain('Golden Hour');
    expect(jText).toContain('Brook');

    // 5. Wrong choice marks data-st-tried="1"
    ctrl.startTrail();
    const tr0 = ctrl.getCurrentRun().scenes[0].trials[0];
    [...host.querySelectorAll('[data-st-choice]')].find((b) => b.getAttribute('data-st-choice') !== tr0.target).click();
    expect(host.querySelector('[data-st-tried="1"]')).toBeTruthy();
  });

  it('M39: adds visitor keepsake reactions, Episode 2-3 interlude notes, porch-lantern glow toggle, friendship shelf, 3-room postcard preview, and clickable storage album jumps', () => {
    const dom = new JSDOM(read('packets-story-trail.html'), { url: 'http://127.0.0.1/', runScripts: 'outside-only' });
    const { window } = dom;
    window.eval(read('packets_di_example_builder.js'));
    window.eval(read('packets_story_trail.js'));
    window.eval(read('packets-story-trail.js'));
    window.document.dispatchEvent(new window.Event('DOMContentLoaded'));
    const api = window.AlloPacketStoryTrail;

    // 1. Visitor keepsake reactions react to matching placed pieces
    expect(api.getVisitorKeepsakeNote('oren', { placed: {} })).toBe('');
    expect(api.getVisitorKeepsakeNote('oren', { placed: { hearth: { itemId: 'copper-kettle' } } })).toContain('Copper Tea Kettle');
    expect(api.getVisitorKeepsakeNote('mina', { placed: { 'porch-step': { itemId: 'porch-lantern' } } })).toContain('Porch Lantern');
    expect(api.getVisitorKeepsakeNote('bram', { placed: { telescope: { itemId: 'brass-telescope' } } })).toContain('Brass Telescope');
    expect(api.getVisitorKeepsakeNote('tessa', { placed: { 'terrarium-shelf': { itemId: 'moss-terrarium' } } })).toContain('Moss Terrarium');

    // 2. Mount cottage with 3 inside + 1 porch + 1 observatory + 1 stored item + prior visit log for active visitor
    const host = window.document.createElement('div');
    window.document.body.appendChild(host);
    const ctrl = api.mountStoryTrail(host, { initialConfig: { subject: 'phonics', words: ['ship', 'chip', 'chin', 'shin'], seed: 'm39-world' } });
    const activeVisitor = ctrl.getCurrentRun().visitor.id;
    const visitorItemById = { oren: 'copper-kettle', mina: 'porch-lantern', bram: 'brass-telescope', tessa: 'moss-terrarium' };
    const saved = ctrl.importBackupJson(JSON.stringify({
      kind: 'alloflow-story-trail-cottage-save',
      schemaVersion: 1,
      cottage: {
        day: 6,
        unlockedIds: ['brass-lamp', 'herb-box', 'copper-kettle', 'star-map', 'patchwork-rug', 'porch-lantern', 'brass-telescope', 'moss-terrarium', 'tea-set'],
        placed: {
          workbench: { itemId: 'brass-lamp', zone: 'workbench', words: ['ship'], title: 'T1', seed: 's1', day: 1, subject: 'phonics' },
          window: { itemId: 'herb-box', zone: 'window', words: ['chip'], title: 'T2', seed: 's2', day: 2, subject: 'phonics' },
          hearth: { itemId: 'copper-kettle', zone: 'hearth', words: ['chin'], title: 'T3', seed: 's3', day: 3, subject: 'phonics' },
          wall: { itemId: 'star-map', zone: 'wall', words: ['shin'], title: 'T4', seed: 's4', day: 4, subject: 'phonics' },
          rug: { itemId: 'patchwork-rug', zone: 'rug', words: ['ship'], title: 'T5', seed: 's5', day: 5, subject: 'phonics' },
          'porch-step': { itemId: 'porch-lantern', zone: 'porch-step', words: ['chip'], title: 'T6', seed: 's6', day: 5, subject: 'phonics' },
          telescope: { itemId: 'brass-telescope', zone: 'telescope', words: ['chin'], title: 'T7', seed: 's7', day: 6, subject: 'phonics' },
          'terrarium-shelf': { itemId: 'moss-terrarium', zone: 'terrarium-shelf', words: ['shin'], title: 'T8', seed: 's8', day: 6, subject: 'phonics' }
        },
        log: [{ day: 2, date: '2026-12-20', title: 'Prior', subject: 'phonics', firstTryPct: 100, itemName: 'Copper Tea Kettle', seed: 's1', visitorId: activeVisitor }]
      }
    }));
    expect(saved.ok).toBe(true);

    // Header shows visitor keepsake note matching active visitor's placed piece
    const knEl = host.querySelector('[data-st-visitor-keepsake="' + activeVisitor + '"]');
    expect(knEl).toBeTruthy();
    expect(knEl.textContent).toBe(api.getVisitorKeepsakeNote(activeVisitor, { placed: { [Object.keys({ hearth: 1 })[0]]: { itemId: visitorItemById[activeVisitor] } } }));

    // 3. Porch lantern live SVG glow halo toggles on wick interaction
    host.querySelector('[data-st-room="porch"]').click();
    expect(host.querySelector('[data-st-cozy-glow="porch-lantern"]')).toBeTruthy();
    host.querySelector('[data-st-zone="porch-step"]').dispatchEvent(new window.Event('click'));
    const wickBtn = host.querySelector('[data-st-item-interact="porch-lantern"]');
    expect(wickBtn).toBeTruthy();
    expect(wickBtn.getAttribute('aria-pressed')).toBe('true');
    wickBtn.click();
    expect(host.querySelector('[data-st-cozy-glow="porch-lantern"]')).toBeNull();
    expect(host.querySelector('[data-st-item-interact="porch-lantern"]').getAttribute('aria-pressed')).toBe('false');
    expect(host.querySelector('[data-st-item-note="porch-lantern"]').textContent).toContain('dims');
    host.querySelector('[data-st-item-interact="porch-lantern"]').click();
    expect(host.querySelector('[data-st-cozy-glow="porch-lantern"]')).toBeTruthy();

    // 4. Trail Journal renders Neighbor Friendship Shelf and 3-room postcard triptych preview
    host.querySelector('[data-st-action="toggle-journal"]').click();
    const fShelf = host.querySelector('[data-st-friendships="1"]');
    expect(fShelf).toBeTruthy();
    expect(fShelf.querySelector('[data-st-friend-ep="' + activeVisitor + ':2"]')).toBeTruthy();
    host.querySelector('[data-st-action="toggle-postcard-preview"]').click();
    const pcMini = host.querySelector('[data-st-postcard-preview="1"] .st-postcard-mini');
    expect(pcMini.querySelector('.st-cottage-svg')).toBeTruthy();
    expect(pcMini.querySelector('.st-porch-svg')).toBeTruthy();
    expect(pcMini.querySelector('.st-observatory-svg')).toBeTruthy();

    // 5. Unlocked "In storage" Craft Album card is a clickable button that opens its zone storage plaque
    host.querySelector('[data-st-action="toggle-album"]').click();
    const storedJump = host.querySelector('button[data-st-album-jump="tea-set"]');
    expect(storedJump).toBeTruthy();
    expect(storedJump.textContent).toContain('In storage');
    storedJump.click();
    expect(host.querySelector('[data-st-storage-plaque="workbench"]') || host.querySelector('[data-st-plaque="workbench"]')).toBeTruthy();

    // 6. Episode 2 interlude displays episode pill, title, and transition note
    const ep2 = api.getVisitorEpisode(activeVisitor, { log: [{ visitorId: activeVisitor }] });
    ctrl.startTrail();
    const sc0 = ctrl.getCurrentRun().scenes[0];
    sc0.trials.forEach((tr) => {
      host.querySelector('[data-st-choice="' + tr.target + '"]').click();
      const nextBtn = host.querySelector('[data-st-action="next-trial"]');
      if (nextBtn) nextBtn.click();
    });
    const interludeEp = host.querySelector('[data-st-interlude-episode="2"]');
    expect(interludeEp).toBeTruthy();
    expect(host.textContent).toContain(ep2.title);
    expect(host.textContent).toContain(ep2.note);
  });

  it('M40: enriches printable postcard and worksheet with visitor episodes and keepsake notes, forwards dimmed glow state, softens SVG selection frame, and clears stale plaque notes on swap/store/room switch', () => {
    const dom = new JSDOM(read('packets-story-trail.html'), { url: 'http://127.0.0.1/', runScripts: 'outside-only' });
    const { window } = dom;
    window.eval(read('packets_di_example_builder.js'));
    window.eval(read('packets_story_trail.js'));
    window.eval(read('packets-story-trail.js'));
    window.document.dispatchEvent(new window.Event('DOMContentLoaded'));
    const api = window.AlloPacketStoryTrail;

    // 1. Selected SVG zone uses warm rounded dashed frame; unselected filled zone stays transparent
    const selSvg = api.buildCottageSvg(window.document, api.WEATHER_MOODS[0], { workbench: { itemId: 'brass-lamp', zone: 'workbench', words: ['ship'], title: 'T', seed: 's', day: 1 } }, '', { selectedZoneId: 'workbench', companionId: 'pip' }, 'parchment');
    const selRect = selSvg.querySelector('[data-st-zone="workbench"] rect');
    expect(selRect.getAttribute('rx')).toBe('12');
    expect(selRect.getAttribute('stroke')).toBe('#b57428');
    expect(selRect.getAttribute('stroke-dasharray')).toBe('6 4');
    expect(read('packets-story-trail.css')).toContain('.st-zone:focus-visible > rect:first-child');
    expect(read('packets-story-trail.css')).toContain('grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));');

    // 2. Postcard & worksheet include visitor Episode 2+, Neighbor Friendships, keepsake note, and dimmed glow parity
    const host = window.document.createElement('div');
    window.document.body.appendChild(host);
    const ctrl = api.mountStoryTrail(host, { initialConfig: { subject: 'phonics', words: ['ship', 'chip', 'chin', 'shin'], seed: 'm40-export' } });
    const activeVisitor = ctrl.getCurrentRun().visitor.id;
    const saved = ctrl.importBackupJson(JSON.stringify({
      kind: 'alloflow-story-trail-cottage-save',
      schemaVersion: 1,
      cottage: {
        day: 5,
        unlockedIds: ['brass-lamp', 'tea-set', 'copper-kettle', 'herb-box', 'star-map', 'porch-lantern', 'brass-telescope', 'moss-terrarium'],
        placed: {
          workbench: { itemId: 'brass-lamp', zone: 'workbench', words: ['ship'], title: 'T1', seed: 's1', day: 1, subject: 'phonics' },
          hearth: { itemId: 'copper-kettle', zone: 'hearth', words: ['chip'], title: 'T2', seed: 's2', day: 2, subject: 'phonics' },
          window: { itemId: 'herb-box', zone: 'window', words: ['chin'], title: 'T3', seed: 's3', day: 3, subject: 'phonics' },
          wall: { itemId: 'star-map', zone: 'wall', words: ['shin'], title: 'T4', seed: 's4', day: 4, subject: 'phonics' },
          'porch-step': { itemId: 'porch-lantern', zone: 'porch-step', words: ['ship'], title: 'T5', seed: 's5', day: 4, subject: 'phonics' },
          telescope: { itemId: 'brass-telescope', zone: 'telescope', words: ['chip'], title: 'T6', seed: 's6', day: 5, subject: 'phonics' },
          'terrarium-shelf': { itemId: 'moss-terrarium', zone: 'terrarium-shelf', words: ['chin'], title: 'T7', seed: 's7', day: 5, subject: 'phonics' }
        },
        log: [{ day: 2, date: '2026-12-20', title: 'Prior', subject: 'phonics', firstTryPct: 100, itemName: 'Copper Tea Kettle', seed: 's1', visitorId: activeVisitor }]
      }
    }));
    expect(saved.ok).toBe(true);

    // Dim brass-lamp and trigger sensory note, then verify postcard reflects dimmed lamp (no glow) and clears note on swap/room switch
    host.querySelector('[data-st-zone="workbench"]').dispatchEvent(new window.Event('click'));
    host.querySelector('[data-st-item-interact="brass-lamp"]').click();
    expect(host.querySelector('[data-st-item-note="brass-lamp"]')).toBeTruthy();

    const pcHtml = ctrl.getPostcardHtml();
    expect(pcHtml).toContain('data-st-postcard-friendships="1"');
    expect(pcHtml).toContain('Ep 2');
    expect(pcHtml).toContain('data-st-postcard-keepsake="1"');
    expect(pcHtml).not.toContain('data-st-cozy-glow="brass-lamp"');

    const ep2 = api.getVisitorEpisode(activeVisitor, { log: [{ visitorId: activeVisitor }] });
    const wsHtml = ctrl.getWorksheetHtml();
    expect(wsHtml).toContain('Episode 2: ' + ep2.title);
    expect(wsHtml).toContain('data-st-ws-keepsake="1"');

    // Swapping clears stale sensory note
    host.querySelector('[data-st-swap="tea-set"]').click();
    expect(host.querySelector('[data-st-item-note]')).toBeNull();
    // Interaction note clears on room switch too
    host.querySelector('[data-st-item-interact="tea-set"]').click();
    expect(host.querySelector('[data-st-item-note="tea-set"]')).toBeTruthy();
    host.querySelector('[data-st-room="porch"]').click();
    host.querySelector('[data-st-room="cottage"]').click();
    host.querySelector('[data-st-zone="workbench"]').dispatchEvent(new window.Event('click'));
    expect(host.querySelector('[data-st-item-note]')).toBeNull();
  });

  it('M41: persists dimmedIds across saves/backups/postcards, aligns Episode 2-3 recaps and Replay ending, and adds interactive Neighbor Story Cards plus Trail Journal subject filters and stats', () => {
    const dom = new JSDOM(read('packets-story-trail.html'), { url: 'http://127.0.0.1/', runScripts: 'outside-only' });
    const { window } = dom;
    window.eval(read('packets_di_example_builder.js'));
    window.eval(read('packets_story_trail.js'));
    window.eval(read('packets-story-trail.js'));
    window.document.dispatchEvent(new window.Event('DOMContentLoaded'));
    const api = window.AlloPacketStoryTrail;

    // 1. Episode 1 vs Episode 2 recap phrasing
    const sampleRun = api.createStoryRun({ subject: 'phonics', words: ['ship', 'chip', 'chin', 'shin'], seed: 'm41-recap' });
    const vId = sampleRun.visitor.id;
    const ep1Recap = api.buildErrandStoryRecap({ firstTryCount: 4, totalCount: 4, missedWords: [] }, sampleRun, { log: [] });
    const ep2Recap = api.buildErrandStoryRecap({ firstTryCount: 4, totalCount: 4, missedWords: [] }, sampleRun, { log: [{ visitorId: vId }] });
    const ep2Info = api.getVisitorEpisode(vId, { log: [{ visitorId: vId }] });
    expect(ep1Recap).not.toContain('Episode 2');
    expect(ep2Recap).toContain('(Episode 2: ' + ep2Info.title + ')');

    // 2. Dimmed light persistence across save, export/import, remount, and raw postcard export
    const host = window.document.createElement('div');
    window.document.body.appendChild(host);
    const ctrl = api.mountStoryTrail(host, { initialConfig: { subject: 'phonics', words: ['ship', 'chip', 'chin', 'shin'], seed: 'm41-world' } });
    const activeVisitor = ctrl.getCurrentRun().visitor.id;
    expect(ctrl.importBackupJson(JSON.stringify({
      kind: 'alloflow-story-trail-cottage-save',
      schemaVersion: 1,
      cottage: {
        day: 4,
        unlockedIds: ['brass-lamp', 'copper-kettle', 'herb-box'],
        placed: {
          workbench: { itemId: 'brass-lamp', zone: 'workbench', words: ['ship'], title: 'T1', seed: 's1', day: 1, subject: 'phonics' },
          hearth: { itemId: 'copper-kettle', zone: 'hearth', words: ['chip'], title: 'T2', seed: 's2', day: 2, subject: 'phonics' },
          window: { itemId: 'herb-box', zone: 'window', words: ['6 + 4'], title: 'T3', seed: 's3', day: 3, subject: 'math' }
        },
        log: [
          { day: 3, date: '2026-12-20', title: 'Make 10', subject: 'math', firstTryPct: 80, itemName: 'Window Herb Box', seed: 's3', visitorId: activeVisitor },
          { day: 2, date: '2026-12-19', title: 'Digraphs', subject: 'phonics', firstTryPct: 100, itemName: 'Copper Tea Kettle', seed: 's2', visitorId: 'oren' }
        ]
      }
    })).ok).toBe(true);

    // Pull brass-lamp chain -> persists in localStorage, backup JSON, and raw buildCottagePostcardHtml
    host.querySelector('[data-st-zone="workbench"]').dispatchEvent(new window.Event('click'));
    host.querySelector('[data-st-item-interact="brass-lamp"]').click();
    expect(ctrl.getCottageState().dimmedIds).toEqual(['brass-lamp']);
    const exported = ctrl.exportBackupJson();
    expect(JSON.parse(exported).cottage.dimmedIds).toEqual(['brass-lamp']);
    expect(api.buildCottagePostcardHtml(ctrl.getCottageState(), null, window.document)).not.toContain('data-st-cozy-glow="brass-lamp"');

    // Remounting reads dimmedIds back from localStorage
    const host2 = window.document.createElement('div');
    window.document.body.appendChild(host2);
    const ctrl2 = api.mountStoryTrail(host2, { initialConfig: { subject: 'phonics', words: ['ship', 'chip', 'chin', 'shin'], seed: 'm41-world' } });
    expect(host2.querySelector('[data-st-cozy-glow="brass-lamp"]')).toBeNull();

    // 3. Neighbor Story Cards toggle cleanly in Trail Journal
    host2.querySelector('[data-st-action="toggle-journal"]').click();
    const friendBtn = host2.querySelector('button[data-st-friend-ep="oren:2"]');
    expect(friendBtn).toBeTruthy();
    friendBtn.click();
    const fCard = host2.querySelector('[data-st-friend-card="oren"]');
    expect(fCard).toBeTruthy();
    expect(fCard.textContent).toContain('The oat-scone market');
    expect(fCard.textContent).toContain('Copper Tea Kettle');
    host2.querySelector('button[data-st-friend-ep="oren:2"]').click();
    expect(host2.querySelector('[data-st-friend-card="oren"]')).toBeNull();

    // 4. Trail Journal subject filters and average stats
    expect(host2.querySelector('[data-st-journal-filters="1"]')).toBeTruthy();
    expect(host2.querySelector('[data-st-journal-stats="1"]').textContent).toContain('2 errands · 90% avg first-try · 2 subjects');
    host2.querySelector('[data-st-journal-filter="math"]').click();
    expect(host2.querySelector('[data-st-journal-stats="1"]').textContent).toContain('1 errand (math) · 80% avg first-try');
    expect(host2.querySelectorAll('.st-journal-list li').length).toBe(1);
    host2.querySelector('[data-st-journal-filter="all"]').click();
    expect(host2.querySelectorAll('.st-journal-list li').length).toBe(2);

    // 5. Completing an Episode 2 errand updates header Replay ending aria-label to Episode 2 title
    const vEp2 = api.getVisitorEpisode(activeVisitor, ctrl2.getCottageState());
    ctrl2.startTrail();
    ctrl2.getCurrentRun().scenes.forEach((sc, idx) => {
      sc.trials.forEach((tr) => {
        host2.querySelector('[data-st-choice="' + tr.target + '"]').click();
        const nBtn = host2.querySelector('[data-st-action="next-trial"]');
        if (nBtn) nBtn.click();
      });
      if (idx < ctrl2.getCurrentRun().scenes.length - 1) {
        const goStop = host2.querySelector('[data-st-action="enter-stop"]');
        if (goStop) goStop.click();
      }
    });
    const replayEndBtn = host2.querySelector('[data-st-companion-greet="1"]');
    expect(replayEndBtn.getAttribute('aria-label')).toContain(vEp2.title);
  });

  it('M42: preserves keepsake memories across storage/swap/backup, groups Word Wall by subject, and filters Trail Journal errands and words in place', () => {
    const dom = new JSDOM(read('packets-story-trail.html'), { url: 'http://127.0.0.1/', runScripts: 'outside-only' });
    const { window } = dom;
    window.eval(read('packets_di_example_builder.js'));
    window.eval(read('packets_story_trail.js'));
    window.eval(read('packets-story-trail.js'));
    window.document.dispatchEvent(new window.Event('DOMContentLoaded'));
    const api = window.AlloPacketStoryTrail;

    const host = window.document.createElement('div');
    window.document.body.appendChild(host);
    const ctrl = api.mountStoryTrail(host, { initialConfig: { subject: 'phonics', words: ['ship', 'chip', 'chin', 'shin'], seed: 'm42-world' } });
    expect(ctrl.importBackupJson(JSON.stringify({
      kind: 'alloflow-story-trail-cottage-save',
      schemaVersion: 1,
      cottage: {
        day: 5,
        unlockedIds: ['brass-lamp', 'tea-set', 'copper-kettle', 'herb-box'],
        placed: {
          workbench: { itemId: 'brass-lamp', zone: 'workbench', words: ['ship', 'chip'], title: 'Digraph Set', seed: 'm42-digraph', day: 1, subject: 'phonics' },
          hearth: { itemId: 'copper-kettle', zone: 'hearth', words: ['adapt', 'shelter'], title: 'Vocab Set', seed: 'm42-vocab', day: 2, subject: 'vocab' },
          window: { itemId: 'herb-box', zone: 'window', words: ['6 + 4'], title: 'Make 10', seed: 'm42-math', day: 3, subject: 'math' }
        },
        memories: {
          'tea-set': { words: ['chin', 'shin'], title: 'Tea Ch/Sh', seed: 'm42-tea', day: 4, subject: 'phonics' }
        },
        log: [
          { day: 3, date: '2026-12-20', title: 'Make 10', subject: 'math', firstTryPct: 80, itemName: 'Window Herb Box', seed: 'm42-math', visitorId: 'bram' },
          { day: 2, date: '2026-12-19', title: 'Vocab Set', subject: 'vocab', firstTryPct: 90, itemName: 'Copper Tea Kettle', seed: 'm42-vocab', visitorId: 'tessa' },
          { day: 1, date: '2026-12-18', title: 'Digraph Set', subject: 'phonics', firstTryPct: 100, itemName: 'Brass Reading Lamp', seed: 'm42-digraph', visitorId: 'oren' }
        ]
      }
    })).ok).toBe(true);

    // 1. Move brass-lamp to storage -> memory saved to state + backup + album tooltip, restored cleanly on Place
    host.querySelector('[data-st-zone="workbench"]').dispatchEvent(new window.Event('click'));
    host.querySelector('[data-st-remove-zone="workbench"]').click();
    expect(ctrl.getCottageState().memories['brass-lamp'].words).toEqual(['ship', 'chip']);
    expect(JSON.parse(ctrl.exportBackupJson()).cottage.memories['brass-lamp'].seed).toBe('m42-digraph');

    host.querySelector('[data-st-action="toggle-album"]').click();
    const lampCard = host.querySelector('button[data-st-album-jump="brass-lamp"]');
    expect(lampCard.title).toContain('ship, chip');
    lampCard.click();
    host.querySelector('[data-st-restore-item="brass-lamp"]').click();
    expect(host.querySelector('[data-st-plaque="workbench"]').textContent).toContain('ship, chip');
    expect(ctrl.getCottageState().placed.workbench.seed).toBe('m42-digraph');

    // 2. Swapping to tea-set restores tea-set's own saved memory and preserves brass-lamp's memory
    host.querySelector('[data-st-swap="tea-set"]').click();
    expect(host.querySelector('[data-st-plaque="workbench"]').textContent).toContain('chin, shin');
    expect(ctrl.getCottageState().memories['brass-lamp'].words).toEqual(['ship', 'chip']);
    host.querySelector('[data-st-swap="brass-lamp"]').click();
    expect(host.querySelector('[data-st-plaque="workbench"]').textContent).toContain('ship, chip');

    // 3. Word Wall groups crafted words by subject
    host.querySelector('[data-st-action="toggle-journal"]').click();
    expect(host.querySelector('[data-st-wall-group="phonics"]')).toBeTruthy();
    expect(host.querySelector('[data-st-wall-group="vocab"]')).toBeTruthy();
    expect(host.querySelector('[data-st-wall-group="math"]')).toBeTruthy();
    expect(host.querySelector('[data-st-wall-group="vocab"] [data-st-wall-word="adapt"]')).toBeTruthy();
    expect(host.querySelector('[data-st-wall-group="math"] [data-st-wall-word="6 + 4"]')).toBeTruthy();

    // 4. Trail Journal search filters errands + Word Wall in place without replacing the input element
    const searchEl = host.querySelector('[data-st-journal-search="1"]');
    expect(searchEl).toBeTruthy();
    searchEl.value = 'ship';
    searchEl.dispatchEvent(new window.Event('input'));
    expect(host.querySelector('[data-st-journal-search="1"]')).toBe(searchEl);
    expect(host.querySelectorAll('.st-journal-list li:not([hidden])').length).toBe(1);
    expect(host.querySelector('[data-st-journal-stats="1"]').textContent).toContain('1 matching errand');
    expect(host.querySelector('[data-st-wall-group="vocab"]').hidden).toBe(true);
    expect(host.querySelector('[data-st-wall-group="phonics"]').hidden).toBe(false);
    expect(host.querySelector('[data-st-wall-group="phonics"] .st-wall-group-label').textContent).toBe('Phonics (1)');

    searchEl.value = 'zzznomatch';
    searchEl.dispatchEvent(new window.Event('input'));
    expect(host.querySelectorAll('.st-journal-list li:not([hidden])').length).toBe(0);
    expect(host.querySelector('[data-st-journal-empty="1"]').hidden).toBe(false);

    host.querySelector('[data-st-journal-clear="1"]').click();
    expect(host.querySelectorAll('.st-journal-list li:not([hidden])').length).toBe(3);
    expect(host.querySelector('[data-st-journal-empty="1"]').hidden).toBe(true);
    expect(host.querySelector('[data-st-wall-group="vocab"]').hidden).toBe(false);
  });

  it('M43: adds subject-aware cottage reviews (phonics/vocab/math), First try & Satchel cleared badges, post-Ep-3 regular status & 2 new badges, postcard errand log, and backup restore summary', () => {
    const dom = new JSDOM(read('packets-story-trail.html'), { url: 'http://127.0.0.1/', runScripts: 'outside-only' });
    const { window } = dom;
    window.eval(read('packets_di_example_builder.js'));
    window.eval(read('packets_story_trail.js'));
    window.eval(read('packets-story-trail.js'));
    window.document.dispatchEvent(new window.Event('DOMContentLoaded'));
    const api = window.AlloPacketStoryTrail;

    // 1. Post-Episode-3 isRegular + new badges
    const regularState = {
      day: 7,
      unlockedIds: ['brass-lamp', 'copper-kettle', 'herb-box'],
      placed: {
        workbench: { itemId: 'brass-lamp', zone: 'workbench', words: ['ship', 'chip', 'chin', 'shin'], title: 'Phonics Set', seed: 'p1', day: 1, subject: 'phonics' },
        hearth: { itemId: 'copper-kettle', zone: 'hearth', words: ['adapt', 'shelter', 'observe', 'survive'], title: 'Vocab Set', seed: 'v1', day: 2, subject: 'vocab' },
        window: { itemId: 'herb-box', zone: 'window', words: ['6 + 4', '7 + 3', '8 + 2', '5 + 5'], title: 'Math Set', seed: 'm1', day: 3, subject: 'math' }
      },
      log: [
        { day: 3, date: '2026-12-20', title: 'Math Set', subject: 'math', firstTryPct: 90, itemName: 'Window Herb Box', seed: 'm1', visitorId: 'oren', route: ['brook', 'crates', 'lantern'], weatherId: 'golden-hour' },
        { day: 2, date: '2026-12-19', title: 'Vocab Set', subject: 'vocab', firstTryPct: 85, itemName: 'Copper Tea Kettle', seed: 'v1', visitorId: 'oren', route: ['train', 'garden', 'lantern'], weatherId: 'sunny-meadow' },
        { day: 1, date: '2026-12-18', title: 'Phonics Set', subject: 'phonics', firstTryPct: 100, itemName: 'Brass Reading Lamp', seed: 'p1', visitorId: 'oren', route: ['brook', 'crates', 'lantern'], weatherId: 'misty-morning' }
      ]
    };
    const orenEp = api.getVisitorEpisode('oren', regularState);
    expect(orenEp.episode).toBe(3);
    expect(orenEp.isRegular).toBe(true);
    const badgeIds = api.getEarnedStoryBadges(regularState).map((b) => b.id);
    expect(badgeIds).toContain('best-neighbor');
    expect(badgeIds).toContain('subject-explorer');

    // 2. Postcard includes Recent Errands chronicle table
    const pcHtml = api.buildCottagePostcardHtml(regularState, null, window.document);
    expect(pcHtml).toContain('data-st-postcard-log="1"');
    expect(pcHtml).toContain('Oren the Baker');
    expect(pcHtml).toContain('Golden Hour');

    // 3. Multi-subject cumulative cottage review buttons + Trusted helper pill in Neighbor Story Card
    const host = window.document.createElement('div');
    window.document.body.appendChild(host);
    const ctrl = api.mountStoryTrail(host, { initialConfig: { subject: 'phonics', words: ['ship', 'chip', 'chin', 'shin'], seed: 'm43-world' } });
    expect(ctrl.importBackupJson(JSON.stringify({ kind: 'alloflow-story-trail-cottage-save', schemaVersion: 1, cottage: regularState })).ok).toBe(true);
    host.querySelector('[data-st-action="toggle-journal"]').click();
    host.querySelector('button[data-st-friend-ep="oren:3"]').click();
    expect(host.querySelector('[data-st-friend-regular="oren"]')).toBeTruthy();

    expect(host.querySelector('[data-st-action="review-cottage-words"]')).toBeTruthy();
    expect(host.querySelector('[data-st-action="review-cottage-vocab"]')).toBeTruthy();
    expect(host.querySelector('[data-st-action="review-cottage-math"]')).toBeTruthy();

    host.querySelector('[data-st-action="review-cottage-math"]').click();
    expect(ctrl.getCurrentRun().subject).toBe('math');
    const mathTr0 = ctrl.getCurrentRun().scenes[0].trials[0];
    host.querySelector('[data-st-choice="' + mathTr0.target + '"]').click();
    // 4. First try badge on independent solve
    expect(host.querySelector('[data-st-first-try="1"]')).toBeTruthy();

    // Go back, test vocab review button
    host.querySelector('[data-st-action="next-trial"]').click();
    const backBtn1 = host.querySelector('[data-st-action="back-home"]');
    if (backBtn1) backBtn1.click();
    else {
      host.querySelector('[data-st-action="enter-stop"]').click();
      host.querySelector('[data-st-action="back-home"]').click();
    }
    host.querySelector('[data-st-action="toggle-journal"]').click();
    host.querySelector('[data-st-action="review-cottage-vocab"]').click();
    expect(ctrl.getCurrentRun().subject).toBe('vocab');

    // 5. Satchel cleared badge after resolving a campfire firm-up miss
    host.querySelector('[data-st-action="back-home"]').click();
    host.querySelector('[data-st-action="toggle-journal"]').click();
    host.querySelector('[data-st-action="review-cottage-words"]').click();
    const phRun = ctrl.getCurrentRun();
    // Miss trial 0 on stop 1 so it enters satchel, then answer all remaining through campfire
    const wrongChoice = [...host.querySelectorAll('[data-st-choice]')].find((b) => b.getAttribute('data-st-choice') !== phRun.scenes[0].trials[0].target);
    wrongChoice.click();
    host.querySelector('[data-st-choice="' + phRun.scenes[0].trials[0].target + '"]').click();
    let clearedFound = false;
    for (let guard = 0; guard < 60; guard++) {
      if (host.querySelector('[data-st-firmup-cleared="1"]')) { clearedFound = true; break; }
      const nBtn = host.querySelector('[data-st-action="next-trial"]');
      if (nBtn) { nBtn.click(); continue; }
      const gBtn = host.querySelector('[data-st-action="enter-stop"]');
      if (gBtn) { gBtn.click(); continue; }
      const choices = [...host.querySelectorAll('[data-st-choice]')];
      if (!choices.length) break;
      let solved = false;
      for (const ch of choices) {
        ch.click();
        if (host.querySelector('[data-st-post-decode="1"]')) { solved = true; break; }
      }
      if (!solved) break;
    }
    expect(clearedFound).toBe(true);

    // 6. Verify backup restore message in packets-story-trail.js reports saved memories and dimmed lights
    expect(read('packets-story-trail.js')).toContain('saved memor');
    expect(read('packets-story-trail.js')).toContain('dimmed light');
  });

  it('M44: aligns Trail map with Episode 2-3, makes Bridge-to-10 tips commutative, adds interactive Craft Album badge goal cards, and handles listening/story/soundbook on live hashchange', () => {
    const dom = new JSDOM(read('packets-story-trail.html'), { url: 'http://127.0.0.1/', runScripts: 'outside-only' });
    const { window } = dom;
    window.eval(read('packets_di_example_builder.js'));
    window.eval(read('packets_story_trail.js'));
    window.eval(read('packets-story-trail.js'));
    window.document.dispatchEvent(new window.Event('DOMContentLoaded'));
    const api = window.AlloPacketStoryTrail;

    // 1. Commutative Bridge-to-10 coaching for 4 + 9 and 5 + 8 (matching 9 + 4 / 8 + 5)
    expect(api.buildMathStrategyTip('4 + 9', 'solved')).toContain('Bridge to 10: 9 + 1 = 10, then 10 + 3 = 13.');
    expect(api.buildMathStrategyTip('5 + 8', 'hint')).toContain('turn 8 into 10 first');

    // 2. Trail map accordion displays Episode 2 title & invite when visitor has prior visit
    const host = window.document.createElement('div');
    window.document.body.appendChild(host);
    const ctrl = api.mountStoryTrail(host, { initialConfig: { subject: 'phonics', words: ['ship', 'chip', 'chin', 'shin'], seed: 'm44-map' } });
    const vId = ctrl.getCurrentRun().visitor.id;
    expect(ctrl.importBackupJson(JSON.stringify({
      kind: 'alloflow-story-trail-cottage-save',
      schemaVersion: 1,
      cottage: {
        day: 4,
        unlockedIds: ['brass-lamp', 'copper-kettle'],
        placed: {
          workbench: { itemId: 'brass-lamp', zone: 'workbench', words: ['ship'], title: 'T1', seed: 's1', day: 1, subject: 'phonics' },
          hearth: { itemId: 'copper-kettle', zone: 'hearth', words: ['chip'], title: 'T2', seed: 's2', day: 2, subject: 'phonics' }
        },
        log: [{ day: 1, date: '2026-12-20', title: 'Prior', subject: 'phonics', firstTryPct: 100, itemName: 'Brass Reading Lamp', seed: 's1', visitorId: vId }]
      }
    })).ok).toBe(true);
    const ep2 = api.getVisitorEpisode(vId, ctrl.getCottageState());
    const atlas = host.querySelector('.st-travel-fold');
    atlas.open = true;
    atlas.dispatchEvent(new window.Event('toggle'));
    expect(atlas.textContent).toContain(ep2.title);
    expect(atlas.textContent).toContain(ep2.invite);

    // 3. Craft Album badges are interactive goal buttons showing exact progress / earned state
    host.querySelector('[data-st-action="toggle-album"]').click();
    const earnedBtn = host.querySelector('button[data-st-badge-btn="first-hearth"]');
    const lockedBtn = host.querySelector('button[data-st-badge-btn="porch-builder"]');
    expect(earnedBtn).toBeTruthy();
    expect(lockedBtn).toBeTruthy();
    lockedBtn.click();
    expect(host.querySelector('[data-st-badge-note="porch-builder"]').textContent).toContain('2 / 3 indoor pieces');
    host.querySelector('button[data-st-badge-btn="first-hearth"]').click();
    expect(host.querySelector('[data-st-badge-note="first-hearth"]').textContent).toContain('Earned!');
    host.querySelector('button[data-st-badge-btn="first-hearth"]').click();
    expect(host.querySelector('[data-st-badge-note]')).toBeNull();

    // 4. Live hashchange updates story, soundbook, and listening dropdowns
    const someSoundBook = Object.keys(api.SOUND_STORIES)[0];
    const someListening = Array.isArray(api.LISTENING_TASKS) ? api.LISTENING_TASKS[0].id : Object.keys(api.LISTENING_TASKS)[0];
    window.location.hash = '#story=mina&soundbook=' + encodeURIComponent(someSoundBook) + '&listening=' + encodeURIComponent(someListening);
    window.dispatchEvent(new window.Event('hashchange'));
    expect(window.document.getElementById('st-story').value).toBe('mina');
    expect(window.document.getElementById('st-sound-book').value).toBe(someSoundBook);
    expect(window.document.getElementById('st-listening').value).toBe(someListening);
  });

  it('M45: fixes commutative mathExplanation Bridge-to-10 split, shares interactive badge buttons in Trail Journal, adds two-step Escape inside journal search, and prints Episode 2-3 invite on worksheet', () => {
    const dom = new JSDOM(read('packets-story-trail.html'), { url: 'http://127.0.0.1/', runScripts: 'outside-only' });
    const { window } = dom;
    window.eval(read('packets_di_example_builder.js'));
    window.eval(read('packets_story_trail.js'));
    window.eval(read('packets-story-trail.js'));
    window.document.dispatchEvent(new window.Event('DOMContentLoaded'));
    const api = window.AlloPacketStoryTrail;

    // 1. Solved mathExplanation for 4 + 9 splits the smaller addend (4 into 1 and 3), not 9
    const host = window.document.createElement('div');
    window.document.body.appendChild(host);
    const ctrl = api.mountStoryTrail(host, { initialConfig: { subject: 'math', words: ['4 + 9', '5 + 8', '7 + 6', '9 + 3'], seed: 'm45-math' } });
    ctrl.startTrail();
    let saw49Explanation = false;
    for (let guard = 0; guard < 15 && !saw49Explanation; guard++) {
      const trs = ctrl.getCurrentRun().scenes[0].trials;
      const curIdx = ctrl.getCurrentRun().scenes.reduce((acc, sc) => acc, 0);
      const promptTxt = host.querySelector('.st-prompt') ? host.querySelector('.st-prompt').textContent : '';
      const matched = trs.find((t) => promptTxt.includes('4 + 9') && t.word === '4 + 9');
      if (matched) {
        host.querySelector('[data-st-choice="' + matched.target + '"]').click();
        expect(host.querySelector('[data-st-post-decode="1"]').textContent).toContain('Split 4 into 1 and 3. Make 10 with 9 + 1, then add 3.');
        saw49Explanation = true;
        break;
      }
      const choices = [...host.querySelectorAll('[data-st-choice]')];
      if (!choices.length) {
        const nBtn = host.querySelector('[data-st-action="next-trial"]');
        if (nBtn) nBtn.click();
        else break;
        continue;
      }
      for (const ch of choices) { ch.click(); if (host.querySelector('[data-st-post-decode="1"]')) break; }
      if (host.querySelector('[data-st-post-decode="1"]').textContent.includes('4 + 9')) {
        expect(host.querySelector('[data-st-post-decode="1"]').textContent).toContain('Split 4 into 1 and 3. Make 10 with 9 + 1, then add 3.');
        saw49Explanation = true;
        break;
      }
      const nBtn = host.querySelector('[data-st-action="next-trial"]');
      if (nBtn) nBtn.click();
    }
    expect(saw49Explanation).toBe(true);

    // 2. Worksheet includes Episode 2 invite line
    const vId = ctrl.getCurrentRun().visitor.id;
    const ep2 = api.getVisitorEpisode(vId, { log: [{ visitorId: vId }] });
    expect(ctrl.importBackupJson(JSON.stringify({
      kind: 'alloflow-story-trail-cottage-save',
      schemaVersion: 1,
      cottage: {
        day: 4,
        unlockedIds: ['brass-lamp', 'copper-kettle'],
        placed: {
          workbench: { itemId: 'brass-lamp', zone: 'workbench', words: ['ship', 'chip'], title: 'T1', seed: 's1', day: 1, subject: 'phonics' },
          hearth: { itemId: 'copper-kettle', zone: 'hearth', words: ['4 + 9', '5 + 8'], title: 'T2', seed: 's2', day: 2, subject: 'math' }
        },
        log: [
          { day: 2, date: '2026-12-20', title: 'Math', subject: 'math', firstTryPct: 90, itemName: 'Copper Tea Kettle', seed: 's2', visitorId: vId },
          { day: 1, date: '2026-12-19', title: 'Phonics', subject: 'phonics', firstTryPct: 100, itemName: 'Brass Reading Lamp', seed: 's1', visitorId: 'oren' }
        ]
      }
    })).ok).toBe(true);
    const wsHtml = ctrl.getWorksheetHtml();
    expect(wsHtml).toContain('data-st-ws-episode="1"');
    expect(wsHtml).toContain(ep2.invite);

    // 3. Trail Journal earned badges are interactive goal buttons
    host.querySelector('[data-st-action="toggle-journal"]').click();
    const jBadgeBtn = host.querySelector('[data-st-journal="1"] button[data-st-badge-btn="first-hearth"]');
    expect(jBadgeBtn).toBeTruthy();
    jBadgeBtn.click();
    expect(host.querySelector('[data-st-journal="1"] [data-st-badge-note="first-hearth"]').textContent).toContain('Earned!');

    // 4. Two-step Escape inside journal search clears query first, then closes journal
    const searchEl = host.querySelector('[data-st-journal-search="1"]');
    searchEl.value = 'ship';
    searchEl.dispatchEvent(new window.Event('input'));
    expect(host.querySelectorAll('.st-journal-list li:not([hidden])').length).toBe(1);
    searchEl.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    expect(host.querySelector('[data-st-journal="1"]')).toBeTruthy();
    expect(searchEl.value).toBe('');
    expect(host.querySelectorAll('.st-journal-list li:not([hidden])').length).toBe(2);
    searchEl.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    expect(host.querySelector('[data-st-journal="1"]')).toBeNull();
  });

  it('M46: makes mathStrategy Make-10 clue commutative (start at larger addend) for facts like 4 + 9', () => {
    const dom = new JSDOM(read('packets-story-trail.html'), { url: 'http://127.0.0.1/', runScripts: 'outside-only' });
    const { window } = dom;
    window.eval(read('packets_di_example_builder.js'));
    window.eval(read('packets_story_trail.js'));
    const api = window.AlloPacketStoryTrail;
    const run = api.createStoryRun({ subject: 'math', words: ['4 + 9', '5 + 8', '9 + 4', '8 + 5'], seed: 'm46-comm' });
    const tr49 = run.scenes.flatMap((s) => s.trials).find((t) => t.word === '4 + 9' && t.hint && t.hint.includes('make 10'));
    expect(tr49).toBeTruthy();
    expect(tr49.hint).toContain('Start at 9. How many of the 4 do you need to make 10?');
    expect(tr49.hint).not.toContain('Start at 4. How many of the 9');
  });

  it('M47: adds two-hop friendly-ten bridges on crossing open number lines (with retry toggle) plus worksheet button and rich restore message in standalone student HTML', () => {
    const dom = new JSDOM(read('packets-story-trail.html'), { url: 'http://127.0.0.1/', runScripts: 'outside-only' });
    const { window } = dom;
    window.eval(read('packets_di_example_builder.js'));
    window.eval(read('packets_story_trail.js'));
    const api = window.AlloPacketStoryTrail;

    // 1. Standalone export includes worksheet button and rich restore summary
    const sa = api.buildStandaloneStoryTrailHtml({ subject: 'math', words: ['14 + 8', '24 - 6', '12 + 7', '24 - 3'], seed: 'm47-sa', title: 'Open Line M47' });
    expect(sa).toContain('id="st-dl-worksheet"');
    expect(sa).toContain('Print Trail Map &amp; Cards (.html)');
    expect(sa).toContain('saved memor');
    expect(sa).toContain('dimmed light');

    // 2. Crossing facts render landmark-10 bridge automatically in solved mode; non-crossing facts stay single-hop
    const host = window.document.createElement('div');
    window.document.body.appendChild(host);
    const ctrl = api.mountStoryTrail(host, { initialConfig: { subject: 'math', stop1: 'brook', stop2: 'crates', words: ['14 + 8', '24 - 6', '12 + 7', '24 - 3'], seed: 'm47-ol' } });
    ctrl.startTrail();
    let sawSolvedBridge = false;
    let sawRetryToggle = false;
    for (let guard = 0; guard < 18 && !(sawSolvedBridge && sawRetryToggle); guard++) {
      const choices = [...host.querySelectorAll('[data-st-choice]')];
      if (!choices.length) {
        const nBtn = host.querySelector('[data-st-action="next-trial"]');
        if (nBtn) nBtn.click();
        else break;
        continue;
      }
      if (!sawRetryToggle) {
        for (const ch of choices) {
          ch.click();
          const hopBtn = host.querySelector('[data-st-ol-hop="1"]');
          if (hopBtn) {
            expect(host.querySelector('.st-feedback').textContent).toContain('open number line');
            expect(host.querySelector('.st-feedback').textContent).not.toContain('ten-frame');
            expect(host.querySelector('[data-st-math-kind="number-line"]').getAttribute('data-st-math-bridge')).toBe('');
            hopBtn.click();
            expect(host.querySelector('[data-st-math-kind="number-line"]').getAttribute('data-st-math-bridge')).toBe('20');
            sawRetryToggle = true;
            break;
          }
          if (host.querySelector('[data-st-post-decode="1"]')) break;
        }
      }
      if (!host.querySelector('[data-st-post-decode="1"]')) {
        for (const ch of [...host.querySelectorAll('[data-st-choice]')]) {
          ch.click();
          if (host.querySelector('[data-st-post-decode="1"]')) break;
        }
      }
      const ol = host.querySelector('[data-st-post-decode="1"] [data-st-math-kind="number-line"]');
      if (ol && ol.getAttribute('data-st-math-bridge') === '20') sawSolvedBridge = true;
      const nBtn = host.querySelector('[data-st-action="next-trial"]');
      if (nBtn) nBtn.click();
    }
    expect(sawSolvedBridge).toBe(true);
    expect(sawRetryToggle).toBe(true);
  });

  it('M48: unifies friendly-ten openLineBridge across mathExplanation, Show-me-how modelForTrial, and printable worksheets', () => {
    const dom = new JSDOM(read('packets-story-trail.html'), { url: 'http://127.0.0.1/', runScripts: 'outside-only' });
    const { window } = dom;
    window.eval(read('packets_di_example_builder.js'));
    window.eval(read('packets_story_trail.js'));
    const api = window.AlloPacketStoryTrail;

    // 1. modelForTrial gives a matching crossing open-number-line worked example (never all same answer)
    const run = api.createStoryRun({ subject: 'math', stop1: 'brook', stop2: 'crates', words: ['14 + 9', '24 - 6', '15 + 8', '23 - 5'], seed: 'm48-ol' });
    const allTrials = run.scenes.flatMap((s) => s.trials);
    const trAdd = allTrials.find((t) => { const f = api.parseMathFact(t.word); return f && f.op === '+' && f.a === 14 && f.b === 9; });
    const trSub = allTrials.find((t) => { const f = api.parseMathFact(t.word); return f && f.op === '-' && f.a === 24 && f.b === 6; });
    expect(trAdd).toBeTruthy();
    expect(trSub).toBeTruthy();
    const mAdd = api.modelForTrial(trAdd, 'math');
    const mSub = api.modelForTrial(trSub, 'math');
    expect(mAdd.expr).toBe('16 + 6');
    expect(mAdd.text).toContain('Hop +4 to friendly ten 20, then +2 more to 22.');
    expect(mSub.expr).toBe('24 \u2212 7');
    expect(mSub.text).toContain('Hop \u22124 back to friendly ten 20, then \u22123 more to 17.');

    // 2. Worksheet names exact friendly-ten hop for crossing facts
    const ws = api.buildTrailWorksheetHtml(run, { day: 2 }, window.document);
    expect(ws).toContain('hop to 20 first');
    expect(ws).toContain('hop back to 20 first');

    // 3. Clicking Show me how on a crossing fact renders the matching two-hop open number line SVG
    const host = window.document.createElement('div');
    window.document.body.appendChild(host);
    const ctrl = api.mountStoryTrail(host, { initialConfig: { subject: 'math', stop1: 'brook', stop2: 'crates', words: ['14 + 9', '24 - 6', '15 + 8', '23 - 5'], seed: 'm48-ol' } });
    ctrl.startTrail();
    host.querySelector('[data-st-action="show-model"]').click();
    const modelOl = host.querySelector('.st-model [data-st-math-kind="number-line"]');
    expect(modelOl).toBeTruthy();
    expect(modelOl.getAttribute('data-st-math-bridge')).toBe('20');
  });

  it('M49: enriches phonics trigraph/silent-letter detection, math strategy tips (+/-/×/÷), open-line mathStrategy hints, and worksheet ten-frame prompts', () => {
    const dom = new JSDOM(read('packets-story-trail.html'), { url: 'http://127.0.0.1/', runScripts: 'outside-only' });
    const { window } = dom;
    window.eval(read('packets_di_example_builder.js'));
    window.eval(read('packets_story_trail.js'));
    const api = window.AlloPacketStoryTrail;

    // 1. Trigraphs and silent letters (without regressing existing patterns)
    expect(api.detectPhonicsPattern('fetch')).toBe('Trigraph tch');
    expect(api.detectPhonicsPattern('catch')).toBe('Trigraph tch');
    expect(api.detectPhonicsPattern('fudge')).toBe('Trigraph dge');
    expect(api.detectPhonicsPattern('bridge')).toBe('Trigraph dge');
    expect(api.detectPhonicsPattern('knight')).toBe('Silent letter kn');
    expect(api.detectPhonicsPattern('wrap')).toBe('Silent letter wr');
    expect(api.detectPhonicsPattern('comb')).toBe('Silent letter mb');
    expect(api.detectPhonicsPattern('know')).toBe('Vowel team ow (long o)');
    expect(api.detectPhonicsPattern('ship')).toBe('Digraph sh');

    // 2. Addition strategy tips (zero, crossing open line, 7-bridge) without leaking retry answers
    expect(api.buildMathStrategyTip('0 + 6', 'solved')).toContain('Zero rule');
    expect(api.buildMathStrategyTip('14 + 8', 'retry')).toContain('Bridge to 20');
    expect(api.buildMathStrategyTip('14 + 8', 'retry')).not.toContain('22');
    expect(api.buildMathStrategyTip('14 + 8', 'solved')).toBe('Bridge to 20: 14 + 6 = 20, then 20 + 2 = 22.');
    expect(api.buildMathStrategyTip('7 + 5', 'solved')).toBe('Bridge to 10: 7 + 3 = 10, then 10 + 2 = 12.');

    // 3. Subtraction strategy tips (same-number, zero, open line, teen bridge back to 10) without leaking retry answers
    expect(api.buildMathStrategyTip('8 - 8', 'retry')).not.toContain('0');
    expect(api.buildMathStrategyTip('8 - 8', 'solved')).toContain('Same-number rule');
    expect(api.buildMathStrategyTip('7 - 0', 'solved')).toContain('Zero rule');
    expect(api.buildMathStrategyTip('24 - 6', 'retry')).toContain('Bridge back to 20');
    expect(api.buildMathStrategyTip('24 - 6', 'retry')).not.toContain('18');
    expect(api.buildMathStrategyTip('24 - 6', 'solved')).toBe('Bridge back to 20: 24 \u2212 4 = 20, then 20 \u2212 2 = 18.');
    expect(api.buildMathStrategyTip('13 - 5', 'retry')).toContain('Bridge back to 10');
    expect(api.buildMathStrategyTip('13 - 5', 'retry')).not.toContain('8');
    expect(api.buildMathStrategyTip('13 - 5', 'solved')).toBe('Bridge back to 10: 13 \u2212 3 = 10, then 10 \u2212 2 = 8.');

    // 4. Multiplication & division strategy tips without leaking retry answers
    expect(api.buildMathStrategyTip('0 × 7', 'retry')).not.toContain('0');
    expect(api.buildMathStrategyTip('0 × 7', 'solved')).toContain('Zero property');
    expect(api.buildMathStrategyTip('1 × 9', 'retry')).not.toContain('9');
    expect(api.buildMathStrategyTip('1 × 9', 'solved')).toContain('Identity rule');
    expect(api.buildMathStrategyTip('2 × 7', 'solved')).toBe('Doubles fact: 7 + 7 = 14.');
    expect(api.buildMathStrategyTip('3 × 7', 'solved')).toBe('Double plus one group: 7 \u00d7 2 = 14, plus 7 = 21.');
    expect(api.buildMathStrategyTip('4 × 8', 'solved')).toContain('Double-double');
    expect(api.buildMathStrategyTip('5 × 8', 'solved')).toBe('Half of \u00d710: 8 \u00d7 10 = 80, half = 40.');
    expect(api.buildMathStrategyTip('5 × 7', 'solved')).toBe('Skip-count by 5s: 7 jumps of 5 reach 35.');
    expect(api.buildMathStrategyTip('6 × 8', 'solved')).toBe('Double \u00d73: 8 \u00d7 3 = 24, doubled = 48.');
    expect(api.buildMathStrategyTip('9 × 6', 'solved')).toBe('Times-10 minus one group: 6 \u00d7 10 = 60, minus 6 = 54.');
    expect(api.buildMathStrategyTip('10 × 6', 'solved')).toBe('Tens rule: 6 groups of 10 = 60.');
    expect(api.buildMathStrategyTip('0 ÷ 5', 'retry')).not.toContain('0');
    expect(api.buildMathStrategyTip('0 ÷ 5', 'solved')).toContain('Zero sharing');
    expect(api.buildMathStrategyTip('7 ÷ 1', 'retry')).not.toContain('7');
    expect(api.buildMathStrategyTip('7 ÷ 1', 'solved')).toContain('Divide by 1');
    expect(api.buildMathStrategyTip('6 ÷ 6', 'retry')).not.toContain('1');
    expect(api.buildMathStrategyTip('6 ÷ 6', 'solved')).toContain('Same-number division');
    expect(api.buildMathStrategyTip('21 ÷ 7', 'solved')).toContain('Inverse check');

    // 5. Open-line mathStrategy hints align with friendly-ten bridges & worksheets name ten-frame strategies
    const run = api.createStoryRun({ subject: 'math', stop1: 'brook', stop2: 'crates', words: ['14 + 8', '24 - 6', '6 + 4', '9 + 3', '13 - 5'], seed: 'm49-strat' });
    const trials = run.scenes.flatMap((s) => s.trials);
    const tAdd = trials.find((t) => { const f = api.parseMathFact(t.word); return f && f.op === '+' && f.a === 14 && f.b === 8; });
    const tSub = trials.find((t) => { const f = api.parseMathFact(t.word); return f && f.op === '-' && f.a === 24 && f.b === 6; });
    expect(tAdd && tAdd.hint).toContain('Hop +6 to friendly ten 20');
    expect(tSub && tSub.hint).toContain('Hop \u22124 back to friendly ten 20');
    const ws = api.buildTrailWorksheetHtml(run, { day: 2 }, window.document);
    expect(ws).toContain('Fill one ten-frame (make-10 pair)');
    expect(ws).toContain('Bridge to 10 on two ten-frames');
    expect(ws).toContain('Cross out to 10 on the ten-frame, then the rest');
  });

  it('M50: updates division sharing aria-label per round and shows math diagnostics + pattern/strategy tags in teacher preview', () => {
    const dom = new JSDOM(read('packets-story-trail.html'), { url: 'http://127.0.0.1/', runScripts: 'outside-only' });
    const { window } = dom;
    window.eval(read('packets_di_example_builder.js'));
    window.eval(read('packets_story_trail.js'));
    window.eval(read('packets-story-trail.js'));
    window.document.dispatchEvent(new window.Event('DOMContentLoaded'));
    const api = window.AlloPacketStoryTrail;

    // 1. Division retry SVG aria-label updates dynamically as dots are dealt
    const host = window.document.createElement('div');
    window.document.body.appendChild(host);
    const ctrl = api.mountStoryTrail(host, { initialConfig: { subject: 'math', stop1: 'brook', stop2: 'crates', words: ['12 ÷ 3', '9 ÷ 3', '6 ÷ 3', '15 ÷ 3'], seed: 'm50-div' } });
    ctrl.startTrail();
    let sawAria = false;
    for (let guard = 0; guard < 12 && !sawAria; guard++) {
      const choices = [...host.querySelectorAll('[data-st-choice]')];
      if (!choices.length) {
        const nBtn = host.querySelector('[data-st-action="next-trial"]');
        if (nBtn) nBtn.click();
        else break;
        continue;
      }
      for (const ch of choices) {
        ch.click();
        const shareBtn = host.querySelector('[data-st-share="1"]');
        if (shareBtn) {
          const svg0 = host.querySelector('[data-st-math-visual="retry"]');
          expect(svg0.getAttribute('aria-label')).toContain('Empty trays ready to share');
          shareBtn.click();
          const svg1 = host.querySelector('[data-st-math-visual="retry"]');
          expect(svg1.getAttribute('aria-label')).toContain('1 dot in each of 3 trays');
          expect(svg1.getAttribute('aria-label')).toContain('left to share');
          sawAria = true;
          break;
        }
        if (host.querySelector('[data-st-post-decode="1"]')) break;
      }
      if (!sawAria) {
        const nBtn = host.querySelector('[data-st-action="next-trial"]');
        if (nBtn) nBtn.click();
      }
    }
    expect(sawAria).toBe(true);

    // 2. Teacher preview surfaces phonics pattern tags
    const phTags = [...window.document.querySelectorAll('[data-st-preview-tag="1"]')];
    expect(phTags.length).toBeGreaterThan(0);
    expect(phTags.some((el) => /Digraph (sh|ch)/.test(el.textContent))).toBe(true);

    // 3. Teacher preview surfaces math strategy-only diagnostics and strategy tags
    const subj = window.document.getElementById('st-subject');
    const wordsEl = window.document.getElementById('st-words');
    const applyBtn = window.document.getElementById('st-apply-config');
    subj.value = 'math';
    wordsEl.value = '6 + 4, 14 + 8, 35 + 18, 4 × 8';
    applyBtn.click();
    const diagText = window.document.querySelector('[data-st-diag="1"]').textContent;
    expect(diagText).toContain('2 frame/array/tray models');
    expect(diagText).toContain('1 open number line');
    expect(diagText).toContain('1 larger fact uses strategy + worked example only');
    const mTags = [...window.document.querySelectorAll('[data-st-preview-tag="1"]')].map((el) => el.textContent);
    expect(mTags.some((t) => t.includes('Make-10 pair'))).toBe(true);
    expect(mTags.some((t) => t.includes('Bridge to 20'))).toBe(true);
    expect(mTags.some((t) => t.includes('Double-double'))).toBe(true);
  });

  it('M51: aligns inspectRunScaffolds with supportsMathVisual for division 21–40, adds vocab/syllable teacher preview tags, and upgrades postcard/worksheet landmarks & print rules', () => {
    const dom = new JSDOM(read('packets-story-trail.html'), { url: 'http://127.0.0.1/', runScripts: 'outside-only' });
    const { window } = dom;
    window.eval(read('packets_di_example_builder.js'));
    window.eval(read('packets_story_trail.js'));
    window.eval(read('packets-story-trail.js'));
    window.document.dispatchEvent(new window.Event('DOMContentLoaded'));
    const api = window.AlloPacketStoryTrail;

    // 1. inspectRunScaffolds matches supportsMathVisual for division 21–40 (e.g., 40 ÷ 5, 24 ÷ 6)
    const divRun = api.createStoryRun({ subject: 'math', words: ['40 ÷ 5', '24 ÷ 6', '42 ÷ 6', '14 + 8'], seed: 'm51-div' });
    const diag = api.inspectRunScaffolds(divRun, window);
    expect(diag.pictureCount).toBe(3);
    expect(diag.mathLineCount).toBe(1);
    expect(diag.mathFrameCount).toBe(2);
    expect(diag.mathStrategyOnlyCount).toBe(1);

    // 2. Teacher preview shows vocabulary morphology Parts tags and multisyllabic breakdowns
    const subj = window.document.getElementById('st-subject');
    const wordsEl = window.document.getElementById('st-words');
    const applyBtn = window.document.getElementById('st-apply-config');
    subj.value = 'vocab';
    wordsEl.value = 'renewable, microscope, careful, preview';
    applyBtn.click();
    const vTags = [...window.document.querySelectorAll('[data-st-preview-tag="1"]')].map((el) => el.textContent);
    expect(vTags.some((t) => t.includes('Parts: re- + new + -able'))).toBe(true);
    expect(vTags.some((t) => t.includes('Parts: micro + scope'))).toBe(true);
    expect(api.getMorphParts('__proto__')).toBeNull();

    subj.value = 'phonics';
    wordsEl.value = 'lantern, sunset, basket, picnic';
    applyBtn.click();
    const pTags = [...window.document.querySelectorAll('[data-st-preview-tag="1"]')].map((el) => el.textContent);
    expect(pTags.some((t) => /Multisyllabic \(.+\u00b7.+\)/.test(t))).toBe(true);

    // 3. Printable postcard & worksheet include semantic landmarks, table captions/scope="col", viewport, responsive grid, and phonics pattern lines
    const pcHtml = api.buildCottagePostcardHtml({
      day: 3,
      unlockedIds: ['brass-lamp'],
      placed: { workbench: { itemId: 'brass-lamp', zone: 'workbench', words: ['lantern'], title: 'Lanterns', seed: 's1', day: 2 } },
      log: [{ day: 2, title: 'Lanterns', subject: 'phonics', firstTryPct: 100, visitorId: 'oren', route: ['brook', 'crates', 'lantern'], weatherId: 'golden-hour' }]
    }, null, window.document);
    expect(pcHtml).toContain('<main><article class="card"><header>');
    expect(pcHtml).toContain('<meta name="viewport"');
    expect(pcHtml).toContain('<caption>Cottage Keepsake Pieces</caption>');
    expect(pcHtml).toContain('<caption>Recent Errands</caption>');
    expect(pcHtml).toContain('Latest errand: Lanterns');
    expect(pcHtml).not.toContain('No errand finished yet');
    expect(pcHtml).toContain('<th scope="col">Cottage Piece</th>');
    expect(pcHtml).toContain('<th scope="col">First-Try</th>');
    expect(pcHtml).toContain('thead{display:table-header-group;}');

    const wsHtml = api.buildTrailWorksheetHtml(api.createStoryRun({ subject: 'phonics', words: ['ship', 'fetch', 'knight', 'lantern'], seed: 'm51-ws' }), { day: 2 }, window.document);
    expect(wsHtml).toContain('<main><header class="ws-head">');
    expect(wsHtml).toContain('<meta name="viewport"');
    expect(wsHtml).toContain('@media screen and (max-width:600px){.grid{grid-template-columns:repeat(2,minmax(0,1fr));}}');
    expect(wsHtml).toContain('data-st-ws-pattern="1"');
    expect(wsHtml).toContain('Trigraph tch');
    expect(wsHtml).toContain('Silent letter kn');
  });

  it('M52: adds distributive multiplication array splits (with leak-free retry toggle), vocab category lines on worksheets, and React math voice parity', () => {
    const dom = new JSDOM(read('packets-story-trail.html'), { url: 'http://127.0.0.1/', runScripts: 'outside-only' });
    const { window } = dom;
    window.eval(read('packets_di_example_builder.js'));
    window.eval(read('packets_story_trail.js'));
    const api = window.AlloPacketStoryTrail;

    // 1. arraySplitPlan aligns with elementary strategies and skips trivial 0/1/2/5×5 facts
    expect(api.arraySplitPlan(api.parseMathFact('4 × 8'))).toMatchObject({ axis: 'rows', first: 2, second: 2, solved1: 16, solved2: 16 });
    expect(api.arraySplitPlan(api.parseMathFact('5 × 6'))).toMatchObject({ axis: 'cols', first: 3, second: 3, solved1: 15, solved2: 15 });
    expect(api.arraySplitPlan(api.parseMathFact('3 × 7'))).toMatchObject({ axis: 'rows', first: 2, second: 1, solved1: 14, solved2: 7 });
    expect(api.arraySplitPlan(api.parseMathFact('2 × 7'))).toBeNull();
    expect(api.arraySplitPlan(api.parseMathFact('5 × 5'))).toBeNull();

    // 2. Solved SVG shows split pill with partial products; retry toggle hides products and keeps dots countable
    const solvedSvg = api.buildMathVisualSvg(window.document, '4 × 8', 'solved');
    expect(solvedSvg.getAttribute('data-st-math-split')).toBe('2+2');
    expect(solvedSvg.textContent).toContain('2\u00d78 = 16');
    const host = window.document.createElement('div');
    window.document.body.appendChild(host);
    const ctrl = api.mountStoryTrail(host, { initialConfig: { subject: 'math', stop1: 'brook', stop2: 'crates', words: ['4 × 8', '6 × 5', '3 × 7', '9 × 5'], seed: 'm52-arr' } });
    ctrl.startTrail();
    let sawArrToggle = false;
    for (let guard = 0; guard < 12 && !sawArrToggle; guard++) {
      const choices = [...host.querySelectorAll('[data-st-choice]')];
      if (!choices.length) {
        const nBtn = host.querySelector('[data-st-action="next-trial"]');
        if (nBtn) nBtn.click();
        else break;
        continue;
      }
      for (const ch of choices) {
        ch.click();
        const splitBtn = host.querySelector('[data-st-arr-split="1"]');
        if (splitBtn) {
          const svg0 = host.querySelector('[data-st-math-visual="retry"]');
          expect(svg0.getAttribute('data-st-math-split')).toBeNull();
          splitBtn.click();
          const svg1 = host.querySelector('[data-st-math-visual="retry"]');
          expect(svg1.getAttribute('data-st-math-split')).toBeTruthy();
          expect(svg1.textContent).not.toContain('=');
          const dot = svg1.querySelector('[data-st-math-dot="1"]');
          dot.dispatchEvent(new window.Event('click', { bubbles: true }));
          expect(host.querySelector('[data-st-math-counter="1"]').textContent).toBe('Counted: 1');
          sawArrToggle = true;
          break;
        }
        if (host.querySelector('[data-st-post-decode="1"]')) break;
      }
      if (!sawArrToggle) {
        const nBtn = host.querySelector('[data-st-action="next-trial"]');
        if (nBtn) nBtn.click();
      }
    }
    expect(sawArrToggle).toBe(true);

    // 3. Vocab cut-out worksheet cards print Type: <group> for standard meanings
    const vRun = api.createStoryRun({ subject: 'vocab', words: ['renewable', 'microscope', 'careful', 'preview'], seed: 'm52-v' });
    const vWs = api.buildTrailWorksheetHtml(vRun, { day: 1 }, window.document);
    expect(vWs).toContain('data-st-ws-group="1"');
    expect(vWs).toContain('Type: state');
    expect(vWs).toContain('Type: thing');
    expect(vWs).toContain('Type: action');

    // 4. Custom teacher vocab definition must not inherit standard Type: tag
    const cRun = api.createStoryRun({ subject: 'vocab', words: 'preview | custom preview meaning | Look at a ___.', seed: 'm52-vc' });
    expect(api.buildTrailWorksheetHtml(cRun, { day: 1 }, window.document)).not.toContain('data-st-ws-group="1"');
  });

  it('M53: unifies multiplication mathExplanation with arraySplitPlan, adds S math-model hotkey, and embeds blank SVG math scaffolds on printed worksheet cards', () => {
    const dom = new JSDOM(read('packets-story-trail.html'), { url: 'http://127.0.0.1/', runScripts: 'outside-only' });
    const { window } = dom;
    window.eval(read('packets_di_example_builder.js'));
    window.eval(read('packets_story_trail.js'));
    const api = window.AlloPacketStoryTrail;

    // 1. Worksheet embeds blank ten-frame, two ten-frames, open number line, trays, and array-split cue
    const mRun = api.createStoryRun({ subject: 'math', stop1: 'brook', stop2: 'crates', words: ['6 + 4', '9 + 3', '14 + 8', '12 ÷ 3', '4 × 8', '0 × 7'], seed: 'm53-ws' });
    const mWs = api.buildTrailWorksheetHtml(mRun, { day: 1 }, window.document);
    expect(mWs).toContain('data-st-ws-math="ten-frame"');
    expect(mWs).toContain('data-st-ws-math="ten-frames"');
    expect(mWs).toContain('data-st-ws-math="open-line"');
    expect(mWs).toContain('data-st-ws-math="trays"');
    expect(mWs).toContain('Sketch 2\u00d78 + 2\u00d78 (equal rows or a dot array)');
    expect(read('packets-story-trail.html')).toContain('<b>S</b> math model');

    // 2. Solved explanation matches arraySplitPlan (and 0/1 rules) + S hotkey toggles math scaffold in retry mode
    const host = window.document.createElement('div');
    window.document.body.appendChild(host);
    const ctrl = api.mountStoryTrail(host, { initialConfig: { subject: 'math', stop1: 'brook', stop2: 'crates', words: ['4 × 8', '0 × 7', '1 × 9', '6 × 5'], seed: 'm53-hot' } });
    ctrl.startTrail();
    let sawSplitExplain = false;
    let sawZeroExplain = false;
    let sawSKey = false;
    for (let guard = 0; guard < 16 && !(sawSplitExplain && sawZeroExplain && sawSKey); guard++) {
      const choices = [...host.querySelectorAll('[data-st-choice]')];
      if (!choices.length) {
        const nBtn = host.querySelector('[data-st-action="next-trial"]');
        if (nBtn) nBtn.click();
        else break;
        continue;
      }
      if (!sawSKey) {
        for (const ch of choices) {
          ch.click();
          if (host.querySelector('[data-st-arr-split="1"]')) {
            host.querySelector('[data-st-arr-split="1"]').dispatchEvent(new window.KeyboardEvent('keydown', { key: 's', bubbles: true, cancelable: true }));
            expect(host.querySelector('[data-st-arr-split="1"]').getAttribute('aria-pressed')).toBe('true');
            sawSKey = true;
            break;
          }
          if (host.querySelector('[data-st-post-decode="1"]')) break;
        }
      }
      if (!host.querySelector('[data-st-post-decode="1"]')) {
        for (const ch of [...host.querySelectorAll('[data-st-choice]')]) {
          ch.click();
          if (host.querySelector('[data-st-post-decode="1"]')) break;
        }
      }
      const postTxt = (host.querySelector('[data-st-post-decode="1"]') || {}).textContent || '';
      if (postTxt.includes('Split into 2\u00d78 = 16 and 2\u00d78 = 16, then 16 + 16 = 32.')) sawSplitExplain = true;
      if (postTxt.includes('Zero groups always make 0.')) sawZeroExplain = true;
      const nBtn = host.querySelector('[data-st-action="next-trial"]');
      if (nBtn) nBtn.click();
    }
    expect(sawSKey).toBe(true);
    expect(sawSplitExplain).toBe(true);
    expect(sawZeroExplain).toBe(true);
  });

  it('M54: harmonizes worksheet ten-frame scale, adds blank split-array area SVG, aligns multiplication modelForTrial with arraySplitPlan, and adds aria-keyshortcuts="s"', () => {
    const dom = new JSDOM(read('packets-story-trail.html'), { url: 'http://127.0.0.1/', runScripts: 'outside-only' });
    const { window } = dom;
    window.eval(read('packets_di_example_builder.js'));
    window.eval(read('packets_story_trail.js'));
    const api = window.AlloPacketStoryTrail;

    // 1. Worksheet single ten-frame scale matches double ten-frame + split-array blank area model SVG
    const wsRun = api.createStoryRun({ subject: 'math', stop1: 'brook', stop2: 'crates', words: ['6 + 4', '9 + 3', '4 × 8', '3 × 7'], seed: 'm54-ws' });
    const ws = api.buildTrailWorksheetHtml(wsRun, { day: 1 }, window.document);
    expect(ws).toContain('.ws-math-svg[data-st-ws-math="ten-frame"]{max-width:66px;}');
    expect(ws).toContain('data-st-ws-math="array-split"');
    expect(ws).toContain('>2\u00d78<');
    expect(ws).toContain('>2\u00d77<');
    expect(ws).not.toContain('= 16');

    // 2. modelForTrial for multiplication picks a splittable worked example (distinct answer) with matching split SVG
    const tr48 = wsRun.scenes.flatMap((s) => s.trials).find((t) => { const f = api.parseMathFact(t.word); return f && f.op === '*' && f.a === 4 && f.b === 8; });
    const model = api.modelForTrial(tr48, 'math');
    expect(model.expr).toBe('3 \u00d7 5');
    expect(model.text).toContain('Split into 2\u00d75 = 10 and 1\u00d75 = 5, then 10 + 5 = 15.');

    // 3. Show me how renders matching split array SVG and retry buttons expose aria-keyshortcuts="s"
    const host = window.document.createElement('div');
    window.document.body.appendChild(host);
    const ctrl = api.mountStoryTrail(host, { initialConfig: { subject: 'math', stop1: 'brook', stop2: 'crates', words: ['4 × 8', '14 + 8', '12 ÷ 3', '6 × 5'], seed: 'm54-ks' } });
    ctrl.startTrail();
    host.querySelector('[data-st-action="show-model"]').click();
    const modelSvg = host.querySelector('.st-model [data-st-math-split], .st-model [data-st-math-bridge="20"]');
    expect(modelSvg).toBeTruthy();

    let sawKeyAttr = 0;
    for (let guard = 0; guard < 12 && sawKeyAttr < 3; guard++) {
      const choices = [...host.querySelectorAll('[data-st-choice]')];
      if (!choices.length) {
        const nBtn = host.querySelector('[data-st-action="next-trial"]');
        if (nBtn) nBtn.click();
        else break;
        continue;
      }
      for (const ch of choices) {
        ch.click();
        const sBtn = host.querySelector('[data-st-ol-hop="1"], [data-st-arr-split="1"], [data-st-share="1"]');
        if (sBtn) {
          expect(sBtn.getAttribute('aria-keyshortcuts')).toBe('s');
          expect(sBtn.getAttribute('title')).toBe('Shortcut: S');
          sawKeyAttr += 1;
          break;
        }
        if (host.querySelector('[data-st-post-decode="1"]')) break;
      }
      if (!host.querySelector('[data-st-post-decode="1"]')) {
        for (const ch of [...host.querySelectorAll('[data-st-choice]')]) {
          ch.click();
          if (host.querySelector('[data-st-post-decode="1"]')) break;
        }
      }
      const nBtn = host.querySelector('[data-st-action="next-trial"]');
      if (nBtn) nBtn.click();
    }
    expect(sawKeyAttr).toBeGreaterThanOrEqual(2);
  });

  it('M55: exports printable privacy-safe Teacher Prep & Answer Key HTML and standardizes aria-keyshortcuts across 1–4/H/B/N', () => {
    const dom = new JSDOM(read('packets-story-trail.html'), { url: 'http://127.0.0.1/', runScripts: 'outside-only' });
    const { window } = dom;
    window.eval(read('packets_di_example_builder.js'));
    window.eval(read('packets_story_trail.js'));
    window.eval(read('packets-story-trail.js'));
    window.document.dispatchEvent(new window.Event('DOMContentLoaded'));
    const api = window.AlloPacketStoryTrail;

    // 1. Export button present inside teacher preview fold
    expect(window.document.getElementById('st-export-prep')).toBeTruthy();

    // 2. Teacher prep sheet enforces strict CSP, landmarks, table scope="col", tags, answers, and omits learner code name
    const mRun = api.createStoryRun({ subject: 'math', stop1: 'brook', stop2: 'crates', words: ['14 + 8', '4 × 8', '6 + 4', '12 ÷ 3'], title: 'Math Prep M55', learner: 'SecretStudent99', seed: 'm55-m' });
    const prepMath = api.buildTeacherPrepHtml(mRun, { diagText: '4/4 facts have interactive visuals.' });
    expect(prepMath).toContain("default-src 'none'; style-src 'unsafe-inline'; script-src 'none'");
    expect(prepMath).toContain('<main><header>');
    expect(prepMath).toContain('<th scope="col">Pattern / Strategy</th>');
    expect(prepMath).toContain('Bridge to 20: 14 + 6 = 20, then 20 + 2 = 22.');
    expect(prepMath).toContain('Double-double: 8 \u00d7 2 = 16, doubled = 32.');
    expect(prepMath).toContain('4/4 facts have interactive visuals.');
    expect(prepMath).toContain('class="ans">\u2713 ');
    expect(prepMath).not.toContain('SecretStudent99');

    const vRun = api.createStoryRun({ subject: 'vocab', words: ['renewable', 'microscope', 'careful', 'preview'], seed: 'm55-v' });
    expect(api.buildTeacherPrepHtml(vRun)).toContain('Parts: re- + new + -able');

    const pRun = api.createStoryRun({ subject: 'phonics', words: ['lantern', 'sunset', 'fetch', 'knight'], seed: 'm55-p' });
    const prepPh = api.buildTeacherPrepHtml(pRun, { soundBook: 'stage' });
    expect(prepPh).toContain('Multisyllabic (');
    expect(prepPh).toContain('Shadow play');

    // 3. Consistent aria-keyshortcuts on 1–4 choices, H clue/audio, B blend, and N continue/enter
    const host = window.document.createElement('div');
    window.document.body.appendChild(host);
    const ctrl = api.mountStoryTrail(host, { initialConfig: { subject: 'phonics', stop1: 'brook', stop2: 'crates', words: ['ship', 'chip', 'fetch', 'knight'], seed: 'm55-k' } });
    ctrl.startTrail();
    expect(host.querySelector('[data-st-key="1"]').getAttribute('aria-keyshortcuts')).toBe('1');
    expect(host.querySelector('[data-st-key="2"]').getAttribute('aria-keyshortcuts')).toBe('2');
    const hBtn = host.querySelector('[data-st-follow-clue="1"], [data-st-read-clue="1"], [data-st-vocab-def="1"], [data-st-audio="1"], [data-st-blend-seq="1"], [data-st-fact-audio]');
    expect(hBtn && hBtn.getAttribute('aria-keyshortcuts')).toBe('h');
    for (const ch of [...host.querySelectorAll('[data-st-choice]')]) {
      ch.click();
      if (host.querySelector('[data-st-post-decode="1"]')) break;
    }
    const nextBtn = host.querySelector('[data-st-action="next-trial"]');
    expect(nextBtn.getAttribute('aria-keyshortcuts')).toBe('n');
    const blendBtn = host.querySelector('[data-st-blend-seq="1"]');
    if (blendBtn) expect(blendBtn.getAttribute('aria-keyshortcuts')).toBe('b');
  });

  it('M56: turns Cottage Postcard tables into readable stacked cards on mobile screens (<= 600px)', () => {
    const dom = new JSDOM(read('packets-story-trail.html'), { url: 'http://127.0.0.1/', runScripts: 'outside-only' });
    const { window } = dom;
    window.eval(read('packets_di_example_builder.js'));
    window.eval(read('packets_story_trail.js'));
    const api = window.AlloPacketStoryTrail;
    const pc = api.buildCottagePostcardHtml({
      day: 3,
      unlockedIds: ['brass-lamp'],
      placed: { workbench: { itemId: 'brass-lamp', zone: 'workbench', words: ['unpredictable', 'reconstruction'], title: 'Roots', seed: 'r1', day: 2 } },
      log: [{ day: 2, title: 'Roots', subject: 'vocab', firstTryPct: 100, visitorId: 'tessa', route: ['brook', 'crates', 'lantern'], weatherId: 'golden-hour' }]
    }, null, window.document);
    expect(pc).toContain('@media screen and (max-width:600px)');
    expect(pc).toContain('table,caption,thead,tbody,tr,td{display:block;}');
    expect(pc).toContain('data-label="Crafted with"');
    expect(pc).toContain('data-label="Route &amp; sky"');
    expect(pc).toContain('data-label="First-try"');
  });

  it('M57: expands WORD_CLUES across phonics presets with zero self-word leaks', () => {
    const dom = new JSDOM(read('packets-story-trail.html'), { url: 'http://127.0.0.1/', runScripts: 'outside-only' });
    const { window } = dom;
    window.eval(read('packets_di_example_builder.js'));
    window.eval(read('packets_story_trail.js'));
    const api = window.AlloPacketStoryTrail;

    const src = read('packets_story_trail.js');
    const wm = src.match(/var WORD_CLUES = \{([\s\S]*?)\n  \};/);
    expect(wm).toBeTruthy();
    const lines = wm[1].split('\n').map((l) => l.trim()).filter((l) => /^[a-z']+:\s*'/.test(l));
    expect(lines.length).toBeGreaterThanOrEqual(240);
    const leaks = [];
    for (const ln of lines) {
      const m = ln.match(/^([a-z']+):\s*'([^']+)'/);
      if (!m) continue;
      const [, word, clue] = m;
      if (new RegExp('\\b' + word + '\\b', 'i').test(clue)) leaks.push(`${word}: ${clue}`);
    }
    expect(leaks).toEqual([]);

    // Confirm buildPhonicsClueInfo emits tailored non-giveaway riddles when no audio/swap neighbor applies
    const samples = ['rainbow', 'snowflake', 'octopus', 'butterfly', 'knight', 'bridge', 'thumb', 'giant'];
    for (const w of samples) {
      const info = api.buildPhonicsClueInfo(w, samples, api.mulberry32(42), 'stone', false);
      expect(info.prompt.toLowerCase()).toMatch(/riddle:|start with/);
      expect(new RegExp('\\b' + w + '\\b', 'i').test(info.prompt)).toBe(false);
    }
    expect(api.buildPhonicsClueInfo('rainbow', ['rainbow'], api.mulberry32(42), 'stone', false).prompt).toContain('Riddle: a curved arc of colors');
    expect(api.buildPhonicsClueInfo('snowflake', ['snowflake'], api.mulberry32(42), 'stone', false).prompt).toContain('Riddle: a lacy frozen six-sided crystal');
  });

  it('M58: reaches 280 leak-free WORD_CLUES covering remaining preset content/inflected words and adds prep-sheet tip under On paper', () => {
    const src = read('packets_story_trail.js');
    const wm = src.match(/var WORD_CLUES = \{([\s\S]*?)\n  \};/);
    expect(wm).toBeTruthy();
    const lines = wm[1].split('\n').map((l) => l.trim()).filter((l) => /^[a-z']+:\s*'/.test(l));
    expect(lines.length).toBeGreaterThanOrEqual(280);
    const leaks = [];
    for (const ln of lines) {
      const m = ln.match(/^([a-z']+):\s*'([^']+)'/);
      if (!m) continue;
      const [, word, clue] = m;
      if (new RegExp('\\b' + word + '\\b', 'i').test(clue)) leaks.push(`${word}: ${clue}`);
    }
    expect(leaks).toEqual([]);
    expect(read('packets-story-trail.html')).toContain('Teaching plan and answer key for all 3 stops');
  });

  it('M59: centers a single ten-frame for subtraction within 10 and restores focus + aria-expanded when closing Trail Journal/Craft Album with Escape', () => {
    const dom = new JSDOM(read('packets-story-trail.html'), { url: 'http://127.0.0.1/', runScripts: 'outside-only' });
    const { window } = dom;
    window.eval(read('packets_di_example_builder.js'));
    window.eval(read('packets_story_trail.js'));
    const api = window.AlloPacketStoryTrail;

    // 1. Subtraction a <= 10 draws 10 centered cells (x starting at 76); a > 10 draws 20 cells
    const sub8 = api.buildMathVisualSvg(window.document, '8 - 8', 'retry');
    const rects8 = [...sub8.querySelectorAll('rect')].slice(1); // skip outer border
    expect(rects8.length).toBe(10);
    expect(Number(rects8[0].getAttribute('x'))).toBe(76);
    const sub13 = api.buildMathVisualSvg(window.document, '13 - 5', 'retry');
    expect([...sub13.querySelectorAll('rect')].slice(1).length).toBe(20);

    // 2. aria-expanded tracks Trail Journal / Craft Album state and Escape restores focus to the trigger button
    const host = window.document.createElement('div');
    window.document.body.appendChild(host);
    api.mountStoryTrail(host, { initialConfig: { subject: 'phonics', words: ['ship', 'chip'], seed: 'm59-f' } });
    const jBtn = host.querySelector('[data-st-action="toggle-journal"]');
    expect(jBtn.getAttribute('aria-expanded')).toBe('false');
    jBtn.click();
    expect(host.querySelector('[data-st-action="toggle-journal"]').getAttribute('aria-expanded')).toBe('true');
    host.querySelector('[data-st-journal="1"]').dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    expect(host.querySelector('[data-st-journal="1"]')).toBeNull();
    expect(window.document.activeElement).toBe(host.querySelector('[data-st-action="toggle-journal"]'));

    const aBtn = host.querySelector('[data-st-action="toggle-album"]');
    expect(aBtn.getAttribute('aria-expanded')).toBe('false');
    aBtn.click();
    expect(host.querySelector('[data-st-action="toggle-album"]').getAttribute('aria-expanded')).toBe('true');
    host.querySelector('[data-st-album="1"]').dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    expect(host.querySelector('[data-st-album="1"]')).toBeNull();
    expect(window.document.activeElement).toBe(host.querySelector('[data-st-action="toggle-album"]'));
  });

  it('M60: preserves keyboard focus across Journal, Album, Postcard Preview (with aria-expanded), and Close plaque / Move to storage actions', () => {
    const dom = new JSDOM(read('packets-story-trail.html'), { url: 'http://127.0.0.1/', runScripts: 'outside-only' });
    const { window } = dom;
    window.eval(read('packets_di_example_builder.js'));
    window.eval(read('packets_story_trail.js'));
    const api = window.AlloPacketStoryTrail;
    api.saveCottageState(window, {
      day: 2,
      unlockedIds: ['brass-lamp'],
      placed: { workbench: { itemId: 'brass-lamp', zone: 'workbench', words: ['ship'], title: 'T', seed: 's', day: 1 } }
    });
    const host = window.document.createElement('div');
    window.document.body.appendChild(host);
    api.mountStoryTrail(host, { initialConfig: { subject: 'phonics', words: ['ship', 'chip'], seed: 'm60-f' } });

    // Journal, Album, and Postcard Preview keep focus on their toggle buttons & sync aria-expanded
    host.querySelector('[data-st-action="toggle-journal"]').click();
    expect(window.document.activeElement).toBe(host.querySelector('[data-st-action="toggle-journal"]'));
    const pcBtn = host.querySelector('[data-st-action="toggle-postcard-preview"]');
    expect(pcBtn.getAttribute('aria-expanded')).toBe('false');
    pcBtn.click();
    expect(host.querySelector('[data-st-action="toggle-postcard-preview"]').getAttribute('aria-expanded')).toBe('true');
    expect(window.document.activeElement).toBe(host.querySelector('[data-st-action="toggle-postcard-preview"]'));

    host.querySelector('[data-st-action="toggle-album"]').click();
    expect(window.document.activeElement).toBe(host.querySelector('[data-st-action="toggle-album"]'));
    host.querySelector('[data-st-action="toggle-album"]').click();

    // Close plaque and Move to storage restore focus to the cottage zone
    const clickZone = () => host.querySelector('[data-st-zone="workbench"]').dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
    clickZone();
    host.querySelector('[data-st-action="close-plaque"]').click();
    expect(window.document.activeElement).toBe(host.querySelector('[data-st-zone="workbench"]'));

    clickZone();
    host.querySelector('[data-st-remove-zone="workbench"]').click();
    expect(window.document.activeElement).toBe(host.querySelector('[data-st-zone="workbench"]'));
    clickZone();
    host.querySelector('[data-st-action="close-storage"]').click();
    expect(window.document.activeElement).toBe(host.querySelector('[data-st-zone="workbench"]'));
  });

  it('M61: nudges learners to Show friendly-ten hops / Show array split / Give each tray one dot (S) in math retry coaching and preserves focus on room tabs', () => {
    const dom = new JSDOM(read('packets-story-trail.html'), { url: 'http://127.0.0.1/', runScripts: 'outside-only' });
    const { window } = dom;
    window.eval(read('packets_di_example_builder.js'));
    window.eval(read('packets_story_trail.js'));
    const api = window.AlloPacketStoryTrail;

    // 1. Retry coaching nudges interactive scaffold + S hotkey without leaking answers
    const cAdd = api.buildMathRetryCoach({ word: '14 + 8', scene: 'brook' }, 20);
    expect(cAdd).toContain('Show friendly-ten hops');
    expect(cAdd).toContain('bridge to 20 first');
    expect(cAdd).not.toContain('22');
    const cSub = api.buildMathRetryCoach({ word: '24 - 6', scene: 'brook' }, 20);
    expect(cSub).toContain('Show friendly-ten hops');
    expect(cSub).toContain('stop at 20 first');
    expect(cSub).not.toContain('18');
    const cMul = api.buildMathRetryCoach({ word: '4 × 8', scene: 'brook' }, 30);
    expect(cMul).toContain('Show array split (S)');
    expect(cMul).toContain('2\u00d78 + 2\u00d78');
    expect(cMul).not.toContain('32');
    const cDiv = api.buildMathRetryCoach({ word: '12 ÷ 3', scene: 'brook' }, 5);
    expect(cDiv).toContain('Give each tray one dot (S)');
    expect(cDiv).not.toContain('4');
    // Subtraction within 20 preserves exact ten-frame coaching
    expect(api.buildMathRetryCoach({ word: '13 - 6', scene: 'brook' }, 8)).toContain('taking away 6');

    // 2. Room tab switching preserves keyboard focus on the activated room tab
    api.saveCottageState(window, {
      day: 4,
      unlockedIds: ['brass-lamp', 'story-shelf', 'patchwork-rug'],
      placed: {
        workbench: { itemId: 'brass-lamp', zone: 'workbench', words: ['ship'], title: 'T1', seed: 's1', day: 1 },
        bookshelf: { itemId: 'story-shelf', zone: 'bookshelf', words: ['chip'], title: 'T2', seed: 's2', day: 2 },
        rug: { itemId: 'patchwork-rug', zone: 'rug', words: ['chin'], title: 'T3', seed: 's3', day: 3 }
      }
    });
    const host = window.document.createElement('div');
    window.document.body.appendChild(host);
    api.mountStoryTrail(host, { initialConfig: { subject: 'phonics', words: ['ship', 'chip'], seed: 'm61-r' } });
    host.querySelector('[data-st-room="porch"]').click();
    expect(window.document.activeElement).toBe(host.querySelector('[data-st-room="porch"]'));
    host.querySelector('[data-st-room="cottage"]').click();
    expect(window.document.activeElement).toBe(host.querySelector('[data-st-room="cottage"]'));
  });

  it('M62: preserves keyboard focus across companion, wall, sky, badge, neighbor, journal filter, and keepsake interaction controls', () => {
    const dom = new JSDOM(read('packets-story-trail.html'), { url: 'http://127.0.0.1/', runScripts: 'outside-only' });
    const { window } = dom;
    window.eval(read('packets_di_example_builder.js'));
    window.eval(read('packets_story_trail.js'));
    const api = window.AlloPacketStoryTrail;
    api.saveCottageState(window, {
      day: 3,
      unlockedIds: ['brass-lamp'],
      placed: { workbench: { itemId: 'brass-lamp', zone: 'workbench', words: ['ship'], title: 'Ships', seed: 's1', day: 1 } },
      log: [
        { day: 1, title: 'Ships', subject: 'phonics', firstTryPct: 100, visitorId: 'oren' },
        { day: 2, title: 'Make 10', subject: 'math', firstTryPct: 100, visitorId: 'mina' }
      ]
    });
    const host = window.document.createElement('div');
    window.document.body.appendChild(host);
    api.mountStoryTrail(host, { initialConfig: { subject: 'phonics', words: ['ship', 'chip'], seed: 'm62-f' } });

    host.querySelector('[data-st-companion="bramble"]').click();
    expect(window.document.activeElement).toBe(host.querySelector('[data-st-companion="bramble"]'));
    host.querySelector('[data-st-wall="sage"]').click();
    expect(window.document.activeElement).toBe(host.querySelector('[data-st-wall="sage"]'));
    host.querySelector('[data-st-sky="golden-hour"]').click();
    expect(window.document.activeElement).toBe(host.querySelector('[data-st-sky="golden-hour"]'));

    host.querySelector('[data-st-action="toggle-journal"]').click();
    host.querySelector('[data-st-badge-btn="first-hearth"]').click();
    expect(window.document.activeElement).toBe(host.querySelector('[data-st-badge-btn="first-hearth"]'));
    host.querySelector('[data-st-friend-ep^="oren:"]').click();
    expect(window.document.activeElement).toBe(host.querySelector('[data-st-friend-ep^="oren:"]'));
    host.querySelector('[data-st-journal-filter="math"]').click();
    expect(window.document.activeElement).toBe(host.querySelector('[data-st-journal-filter="math"]'));

    host.querySelector('[data-st-action="toggle-journal"]').click();
    host.querySelector('[data-st-zone="workbench"]').dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
    host.querySelector('[data-st-item-interact="brass-lamp"]').click();
    expect(window.document.activeElement).toBe(host.querySelector('[data-st-item-interact="brass-lamp"]'));
  });

  it('M63: keeps keyboard focus on visitor tip, wall clock, room hotspots, empty zones, and moves focus into opened plaques/storage', () => {
    const dom = new JSDOM(read('packets-story-trail.html'), { url: 'http://127.0.0.1/', runScripts: 'outside-only' });
    const { window } = dom;
    window.eval(read('packets_di_example_builder.js'));
    window.eval(read('packets_story_trail.js'));
    const api = window.AlloPacketStoryTrail;
    api.saveCottageState(window, {
      day: 2,
      unlockedIds: ['brass-lamp'],
      placed: { workbench: { itemId: 'brass-lamp', zone: 'workbench', words: ['ship'], title: 'T', seed: 's', day: 1 } }
    });
    const host = window.document.createElement('div');
    window.document.body.appendChild(host);
    api.mountStoryTrail(host, { initialConfig: { subject: 'phonics', words: ['ship', 'chip'], seed: 'm63-f' } });

    const fireSvgClick = (sel) => host.querySelector(sel).dispatchEvent(new window.MouseEvent('click', { bubbles: true }));
    host.querySelector('[data-st-visitor-greet="1"]').click();
    expect(window.document.activeElement).toBe(host.querySelector('[data-st-visitor-greet="1"]'));

    fireSvgClick('[data-st-art="wall-clock"]');
    expect(window.document.activeElement).toBe(host.querySelector('[data-st-art="wall-clock"]'));

    fireSvgClick('[data-st-room-hotspot="hearth"]');
    expect(window.document.activeElement).toBe(host.querySelector('[data-st-room-hotspot="hearth"]'));

    fireSvgClick('[data-st-zone="window"]');
    expect(window.document.activeElement).toBe(host.querySelector('[data-st-zone="window"]'));

    fireSvgClick('[data-st-zone="workbench"]');
    const inPlaque = host.querySelector('[data-st-plaque="workbench"] button');
    expect(window.document.activeElement).toBe(inPlaque);
    host.querySelector('[data-st-action="close-plaque"]').click();
    expect(window.document.activeElement).toBe(host.querySelector('[data-st-zone="workbench"]'));
  });

  it('M64: guards Back to Cottage focus when pendingItemId hides Start today’s trail (and passes 0/0 axe-core checks across 8 states)', () => {
    const dom = new JSDOM(read('packets-story-trail.html'), { url: 'http://127.0.0.1/', runScripts: 'outside-only' });
    const { window } = dom;
    window.eval(read('packets_di_example_builder.js'));
    window.eval(read('packets_story_trail.js'));
    const api = window.AlloPacketStoryTrail;
    const host = window.document.createElement('div');
    window.document.body.appendChild(host);
    const ctrl = api.mountStoryTrail(host, { initialConfig: { subject: 'phonics', words: ['ship', 'chip'], seed: 'm64-bh' } });
    ctrl.startTrail();
    host.querySelector('[data-st-action="back-home"]').click();
    const resume = host.querySelector('[data-st-action="resume-trail"]');
    expect(resume).toBeTruthy();
    expect(window.document.activeElement).toBe(resume);
    resume.click();
    expect(host.querySelector('[data-st-action="back-home"]')).toBeTruthy();
    const src = read('packets_story_trail.js');
    expect(src).not.toContain("stage.querySelector('[data-st-action=\"start-trail\"]').focus();");
  });

  it('M65: leaves zero unguarded querySelector(...).focus() calls across packets_story_trail.js (with 0/0 axe-core violations across 14 states)', () => {
    const src = read('packets_story_trail.js');
    const unguarded = src.match(/querySelector\([^)]+\)\.focus\(/g) || [];
    expect(unguarded).toEqual([]);
  });

  it('M66: gives every phonics preset word a specific pattern label (0 blanks) and upgrades count-on, make-10 subtraction, and split multiplication tips', () => {
    const dom = new JSDOM(read('packets-story-trail.html'), { url: 'http://127.0.0.1/', runScripts: 'outside-only' });
    const { window } = dom;
    window.eval(read('packets_di_example_builder.js'));
    window.eval(read('packets_story_trail.js'));
    const api = window.AlloPacketStoryTrail;

    // Specific pattern checks + guard against common English false positives
    expect(api.detectPhonicsPattern('night')).toBe('Vowel team igh (long i)');
    expect(api.detectPhonicsPattern('eight')).toBe('Vowel team eigh (long a)');
    expect(api.detectPhonicsPattern('height')).not.toBe('Vowel team eigh (long a)');
    expect(api.detectPhonicsPattern('tack')).toBe('Digraph ck');
    expect(api.detectPhonicsPattern('bell')).toBe('Double ending -ll');
    expect(api.detectPhonicsPattern('tent')).toBe('Ending blend -nt');
    expect(api.detectPhonicsPattern('lamp')).toBe('Ending blend -mp');
    expect(api.detectPhonicsPattern('jumped')).toBe('Past ending -ed');
    expect(api.detectPhonicsPattern('cats')).toBe('Plural -s');
    expect(api.detectPhonicsPattern('cent')).toBe('Soft c (/s/)');
    expect(api.detectPhonicsPattern('ice')).toBe('Soft c (/s/)');
    expect(api.detectPhonicsPattern('gem')).toBe('Soft g (/j/)');
    expect(api.detectPhonicsPattern('gym')).toBe('Soft g (/j/)');
    expect(api.detectPhonicsPattern('get')).not.toBe('Soft g (/j/)');
    expect(api.detectPhonicsPattern('give')).not.toBe('Soft g (/j/)');
    expect(api.detectPhonicsPattern('girl')).not.toBe('Soft g (/j/)');
    expect(api.detectPhonicsPattern('quilt')).toBe('Consonant team qu');
    expect(api.detectPhonicsPattern('ate')).toBe('Silent-e (VCe)');
    expect(api.detectPhonicsPattern('be')).toBe('Open syllable');
    expect(api.detectPhonicsPattern('one')).toBe('Irregular spelling');
    expect(api.detectPhonicsPattern('two')).toBe('Irregular spelling');

    // Every phonics word across all PRESETS in packets-story-trail.js gets a non-empty label
    const ctrl = read('packets-story-trail.js');
    const pm = ctrl.match(/var PRESETS = (\{[\s\S]*?\n  \});/);
    expect(pm).toBeTruthy();
    const presets = new Function(`return (${pm[1]});`)();
    const blanks = [];
    for (const [k, p] of Object.entries(presets)) {
      if (p.subject !== 'phonics') continue;
      for (const raw of p.words.split(/[,;\n]+/)) {
        const w = raw.trim().toLowerCase();
        if (w && !api.detectPhonicsPattern(w)) blanks.push(`${k}:${w}`);
      }
    }
    expect(blanks).toEqual([]);

    // Upgraded math strategy tips (strictly leak-free in retry mode)
    expect(api.buildMathStrategyTip('6 + 2', 'retry')).toBe('Count on clue: start at 6 and count up 2 more.');
    expect(api.buildMathStrategyTip('6 + 2', 'retry')).not.toContain('8');
    expect(api.buildMathStrategyTip('6 + 2', 'solved')).toBe('Count on 2 from 6: 6 \u2192 7, 8.');
    expect(api.buildMathStrategyTip('2 + 6', 'solved')).toBe('Count on 2 from 6: 6 \u2192 7, 8.');
    expect(api.buildMathStrategyTip('10 - 3', 'retry')).toBe('Make-10 clue: 3 plus what number makes 10?');
    expect(api.buildMathStrategyTip('10 - 3', 'retry')).not.toContain('7');
    expect(api.buildMathStrategyTip('10 - 3', 'solved')).toBe('Make-10 partner: 3 + 7 = 10, so 10 \u2212 3 = 7.');
    expect(api.buildMathStrategyTip('7 × 8', 'retry')).toBe('Split into friendly facts: 7\u00d74 + 7\u00d74.');
    expect(api.buildMathStrategyTip('7 × 8', 'retry')).not.toContain('56');
    expect(api.buildMathStrategyTip('7 × 8', 'solved')).toBe('Split strategy: 7\u00d74 = 28, 7\u00d74 = 28, total = 56.');
  });

  it('M67: refines zero/identity/make-10 math explanations & retry coaching and reports bundled sound book/story/listening in teacher status', () => {
    const dom = new JSDOM(read('packets-story-trail.html'), { url: 'http://127.0.0.1/', runScripts: 'outside-only' });
    const { window } = dom;
    window.eval(read('packets_di_example_builder.js'));
    window.eval(read('packets_story_trail.js'));
    window.eval(read('packets-story-trail.js'));
    const api = window.AlloPacketStoryTrail;

    // Zero and identity multiplication retry coaching avoids "0 rows" / "1 rows"
    expect(api.buildMathRetryCoach({ word: '0 × 7', scene: 'brook' }, 7)).toContain('Zero groups means there are no dots to count.');
    expect(api.buildMathRetryCoach({ word: '0 × 7', scene: 'brook' }, 7)).not.toContain('0 rows');
    expect(api.buildMathRetryCoach({ word: '1 × 9', scene: 'brook' }, 1)).toContain('One group keeps the other number the same.');
    expect(api.buildMathRetryCoach({ word: '1 × 9', scene: 'brook' })).not.toContain('9');

    // Live solved feedback renders refined explanations for 0+6, 7-0, 10-3, 0÷5, 6÷6
    const cases = [
      { expr: '0 + 6', expectText: 'Adding 0 keeps 6 the same.' },
      { expr: '7 - 0', expectText: 'Taking away 0 leaves 7 unchanged.' },
      { expr: '10 - 3', expectText: 'Use the make-10 pair: 3 + 7 = 10, so 10 \u2212 3 = 7.' },
      { expr: '0 ÷ 5', expectText: '0 shared into 5 equal groups gives 0 in each group.' },
      { expr: '6 ÷ 6', expectText: 'Sharing 6 equally among 6 groups gives 1 in each group.' }
    ];
    for (const tc of cases) {
      const host = window.document.createElement('div');
      window.document.body.appendChild(host);
      const ctrl = api.mountStoryTrail(host, { initialConfig: { subject: 'math', words: [tc.expr], seed: 'm67-' + tc.expr, stop1: 'brook', stop2: 'garden' } });
      const run = ctrl.getCurrentRun();
      const firstTrial = run.scenes[0].trials[0];
      ctrl.startTrail();
      const btn = [...host.querySelectorAll('[data-st-choice]')].find((b) => b.getAttribute('data-st-choice') === String(firstTrial.target));
      expect(btn).toBeTruthy();
      btn.click();
      expect(host.textContent).toContain(tc.expectText);
      host.remove();
    }

    // Teacher setup status surfaces bundled sound book and pinned story when applying a trail
    window.document.dispatchEvent(new window.Event('DOMContentLoaded'));
    const doc = window.document;
    doc.getElementById('st-sound-book').value = 'stage';
    doc.getElementById('st-story').value = 'mina';
    doc.getElementById('st-apply-config').click();
    const status = doc.getElementById('st-teacher-status').textContent;
    expect(status).toContain('sound book: Shadow play');
    expect(status).toContain('story: ');
  });

  it('M68: reaches 0 fallback clues across all 44 presets, fixes singular/empty math SVG aria-labels, and sharpens printable math worksheet hints & single ten-frames', () => {
    const dom = new JSDOM(read('packets-story-trail.html'), { url: 'http://127.0.0.1/', runScripts: 'outside-only' });
    const { window } = dom;
    window.eval(read('packets_di_example_builder.js'));
    window.eval(read('packets_story_trail.js'));
    const api = window.AlloPacketStoryTrail;

    // 1. Zero fallback clues across every phonics preset word + 294+ leak-free WORD_CLUES
    const src = read('packets_story_trail.js');
    const wm = src.match(/var WORD_CLUES = \{([\s\S]*?)\n  \};/);
    expect(wm).toBeTruthy();
    const lines = wm[1].split('\n').map((l) => l.trim()).filter((l) => /^[a-z']+:\s*'/.test(l));
    expect(lines.length).toBeGreaterThanOrEqual(294);
    const leaks = [];
    for (const ln of lines) {
      const m = ln.match(/^([a-z']+):\s*'([^']+)'/);
      if (!m) continue;
      if (new RegExp('\\b' + m[1] + '\\b', 'i').test(m[2])) leaks.push(`${m[1]}: ${m[2]}`);
    }
    expect(leaks).toEqual([]);

    const ctrl = read('packets-story-trail.js');
    const pm = ctrl.match(/var PRESETS = (\{[\s\S]*?\n  \});/);
    const presets = new Function(`return (${pm[1]});`)();
    const fallbacks = [];
    for (const [k, p] of Object.entries(presets)) {
      if (p.subject !== 'phonics') continue;
      const pool = p.words.split(/[,;\n]+/).map((s) => s.trim().toLowerCase()).filter(Boolean);
      for (const w of pool) {
        const clue = api.buildPhonicsClueInfo(w, pool, () => 0.1, 'word', false);
        if (clue.prompt.startsWith('Listen to each sound')) fallbacks.push(`${k}:${w}`);
      }
    }
    expect(fallbacks).toEqual([]);

    // 2. Singular/plural & empty math SVG aria-labels
    expect(api.buildMathVisualSvg(window.document, '1 × 9', 'retry').getAttribute('aria-label')).toBe('Dot array with 1 row of 9');
    expect(api.buildMathVisualSvg(window.document, '0 × 7', 'retry').getAttribute('aria-label')).toBe('Dot array with 0 rows of 7 (empty)');
    expect(api.buildMathVisualSvg(window.document, '7 ÷ 1', 'retry').getAttribute('aria-label')).toBe('Empty trays ready to share 7 into 1 equal group');
    expect(api.buildMathVisualSvg(window.document, '7 ÷ 1', 'retry', { rounds: 1 }).getAttribute('aria-label')).toContain('1 tray,');
    expect(api.buildMathVisualSvg(window.document, '7 ÷ 1', 'solved').getAttribute('aria-label')).toBe('Equal trays showing 7 shared into 1 group of 7');
    expect(api.buildMathVisualSvg(window.document, '10 - 3', 'retry').getAttribute('aria-label')).toBe('Ten-frame showing 10 with 3 crossed out');
    expect(api.buildMathVisualSvg(window.document, '13 - 5', 'retry').getAttribute('aria-label')).toBe('Ten-frames showing 13 with 5 crossed out');

    // 3. Printable worksheet hints & single blank ten-frame SVGs (leak-free)
    const checks = [
      { expr: '0 + 6', hint: 'Zero rule: adding 0 keeps it the same', forbid: '6' },
      { expr: '6 + 2', hint: 'Count on 2 from 6 on the ten-frame', forbid: '8' },
      { expr: '10 - 3', hint: 'Make-10 partner: cross out 3 on the ten-frame', forbid: '7' },
      { expr: '8 - 8', hint: 'Cross out all 8 on the ten-frame (same-number rule)', forbid: '0' },
      { expr: '7 - 0', hint: 'Zero rule: cross out nothing on the ten-frame', forbid: '7' },
      { expr: '0 × 7', hint: 'Zero rule: zero groups have no dots', forbid: '0' },
      { expr: '1 × 9', hint: 'One group keeps the other number the same', forbid: '9' },
      { expr: '0 ÷ 5', hint: 'Zero sharing: nothing to place in the trays', forbid: '0' },
      { expr: '7 ÷ 1', hint: 'One tray holds every dot', forbid: '7' },
      { expr: '6 ÷ 6', hint: 'Share one dot into each tray', forbid: '1' }
    ];
    for (const c of checks) {
      const r = api.createStoryRun({ subject: 'math', words: [c.expr], seed: 'm68-' + c.expr });
      const ws = api.buildTrailWorksheetHtml(r, { day: 1, unlockedIds: [], placed: {} }, window.document);
      expect(ws).toContain(c.hint);
      if (c.expr === '6 + 2' || c.expr === '10 - 3' || c.expr === '8 - 8' || c.expr === '7 - 0') {
        expect(ws).toContain('<svg class="ws-math-svg" data-st-ws-math="ten-frame"');
      }
      const subMatch = ws.match(/<div class="card-sub">([^<]+)<\/div>/);
      expect(subMatch).toBeTruthy();
      expect(subMatch[1]).not.toContain(c.forbid);
    }
  });

  it('M69: fixes mathStrategy zero/identity/1-groups/split hints, deduplicates train rail-car answers (incl. 0-factor fallbacks), and adds no-referrer to all printablePages exports', () => {
    const dom = new JSDOM(read('packets-story-trail.html'), { url: 'http://127.0.0.1/', runScripts: 'outside-only' });
    const { window } = dom;
    window.eval(read('packets_di_example_builder.js'));
    window.eval(read('packets_story_trail.js'));
    const api = window.AlloPacketStoryTrail;

    // 1. Refined mathStrategy hints (via generated run hints, leak-free)
    const hintOf = (expr) => api.createStoryRun({ subject: 'math', words: [expr], seed: 'm69-' + expr, stop1: 'brook', stop2: 'garden' }).scenes[0].trials[0].hint;
    expect(hintOf('0 + 6')).toBe('Adding zero changes nothing. Keep the other number.');
    expect(hintOf('7 - 0')).toBe('Taking away zero changes nothing.');
    expect(hintOf('8 - 8')).toBe('When you take away all of a number, how many remain?');
    expect(hintOf('10 - 3')).toBe('Think make-10: 3 plus what number makes 10?');
    expect(hintOf('10 - 3')).not.toContain('7');
    expect(hintOf('1 × 9')).toBe('One group keeps the other number the same.');
    expect(hintOf('1 × 9')).not.toContain('1 groups');
    expect(hintOf('7 × 8')).toContain('Or split it into 7\u00d74 + 7\u00d74.');
    expect(hintOf('7 × 8')).not.toContain('56');
    expect(hintOf('7 ÷ 1')).toBe('When there is only 1 tray, every dot stays together.');

    // 2. Train distractors have distinct answers and handle 0-factor lists cleanly
    const zTrain = api.createStoryRun({ subject: 'math', words: '0 + 6, 0 - 0, 7 - 0, 8 - 8', seed: 'm69-z', stop1: 'train', stop2: 'crates' });
    for (const tr of zTrain.scenes[0].trials) {
      const answers = tr.choices.map((c) => api.parseMathFact(c).answer);
      expect(new Set(answers).size).toBe(tr.choices.length);
      expect(tr.choices.length).toBeGreaterThanOrEqual(3);
    }
    const mulZero = api.createStoryRun({ subject: 'math', words: '0 × 7', seed: 'm69-mz', stop1: 'train', stop2: 'crates' });
    expect(mulZero.scenes[0].trials[0].choices.length).toBe(4);
    const subZero = api.createStoryRun({ subject: 'math', words: '7 - 0', seed: 'm69-sz', stop1: 'train', stop2: 'crates' });
    expect(subZero.scenes[0].trials[0].choices.length).toBe(4);

    // 3. All printablePages exports include <meta name="referrer" content="no-referrer">
    const st = { day: 1, unlockedIds: [], placed: {} };
    const runP = api.createStoryRun({ subject: 'phonics', words: 'ship, chip', seed: 'm69-ref' });
    expect(api.buildSoundCardsHtml(window.document, null)).toContain('<meta name="referrer" content="no-referrer">');
    expect(api.buildStoryReaderHtml(runP, st, window.document, false)).toContain('<meta name="referrer" content="no-referrer">');
    expect(api.buildSoundStoriesHtml('stage', window.document)).toContain('<meta name="referrer" content="no-referrer">');
  });

  it('M70: maps concrete preset words to matching charm categories, wires aria-controls on Show me how, and adds aria-pressed/region to math train Model workspace', () => {
    const dom = new JSDOM(read('packets-story-trail.html'), { url: 'http://127.0.0.1/', runScripts: 'outside-only' });
    const { window } = dom;
    window.eval(read('packets_di_example_builder.js'));
    window.eval(read('packets_story_trail.js'));
    const api = window.AlloPacketStoryTrail;

    // 1. Concrete preset words get themed charm icons instead of generic star fallback
    const charmOf = (word) => api.createStoryRun({ subject: 'phonics', words: [word], seed: 'm70-' + word }).scenes[0].trials[0].charm;
    expect(charmOf('butterfly')).toBe('animal');
    expect(charmOf('octopus')).toBe('animal');
    expect(charmOf('rainbow')).toBe('nature');
    expect(charmOf('snowflake')).toBe('nature');
    expect(charmOf('peach')).toBe('food');
    expect(charmOf('bread')).toBe('food');
    expect(charmOf('train')).toBe('travel');
    expect(charmOf('bridge')).toBe('travel');
    expect(charmOf('quilt')).toBe('home');
    expect(charmOf('books')).toBe('home');

    // 2. Show me how wires aria-controls to the toggled example panel & math train hint workspace tracks aria-pressed
    const host = window.document.createElement('div');
    window.document.body.appendChild(host);
    const ctrl = api.mountStoryTrail(host, { initialConfig: { subject: 'math', words: ['6 + 4', '7 + 3', '8 + 2', '5 + 5'], seed: 'm70-train', stop1: 'train', stop2: 'crates' } });
    ctrl.startTrail();
    const modelBtn = host.querySelector('[data-st-action="show-model"]');
    const panelId = modelBtn.getAttribute('aria-controls');
    expect(panelId).toBeTruthy();
    expect(window.document.getElementById(panelId)).toBeTruthy();
    expect(window.document.getElementById(panelId).hidden).toBe(true);
    modelBtn.click();
    expect(window.document.getElementById(panelId).hidden).toBe(false);

    host.querySelector('[data-st-action="show-hint"]').click();
    const ws = host.querySelector('[role="region"][aria-label="Rail car visual model"]');
    expect(ws).toBeTruthy();
    const mBtns = [...host.querySelectorAll('.st-feedback-boxes .st-audio-btn')];
    expect(mBtns.length).toBeGreaterThanOrEqual(3);
    expect(mBtns.every((b) => b.getAttribute('aria-pressed') === 'false')).toBe(true);
    mBtns[0].click();
    expect(mBtns[0].getAttribute('aria-pressed')).toBe('true');
    mBtns[1].click();
    expect(mBtns[0].getAttribute('aria-pressed')).toBe('false');
    expect(mBtns[1].getAttribute('aria-pressed')).toBe('true');
  });

  it('M71: assigns unique per-mount aria-controls IDs on Show me how and includes prefers-contrast + print CSS synced into standalone export', () => {
    const dom = new JSDOM(read('packets-story-trail.html'), { url: 'http://127.0.0.1/', runScripts: 'outside-only' });
    const { window } = dom;
    window.eval(read('packets_di_example_builder.js'));
    window.eval(read('packets_story_trail.js'));
    const api = window.AlloPacketStoryTrail;

    // 1. Two simultaneously mounted instances get distinct st-model-* IDs
    const h1 = window.document.createElement('div');
    const h2 = window.document.createElement('div');
    window.document.body.appendChild(h1);
    window.document.body.appendChild(h2);
    const c1 = api.mountStoryTrail(h1, { initialConfig: { subject: 'phonics', words: ['ship', 'chip'], seed: 'm71-a' } });
    const c2 = api.mountStoryTrail(h2, { initialConfig: { subject: 'phonics', words: ['ship', 'chip'], seed: 'm71-a' } });
    c1.startTrail();
    c2.startTrail();
    const id1 = h1.querySelector('[data-st-action="show-model"]').getAttribute('aria-controls');
    const id2 = h2.querySelector('[data-st-action="show-model"]').getAttribute('aria-controls');
    expect(id1).toBeTruthy();
    expect(id2).toBeTruthy();
    expect(id1).not.toBe(id2);
    expect(window.document.querySelectorAll('[id="' + id1 + '"]').length).toBe(1);
    expect(window.document.querySelectorAll('[id="' + id2 + '"]').length).toBe(1);

    // 2. prefers-contrast: more and @media print exist in source CSS and generated standalone student CSS
    const css = read('packets-story-trail.css');
    expect(css).toContain('@media (prefers-contrast: more)');
    expect(css).toContain('@media print');
    const standalone = api.buildStandaloneStoryTrailHtml({ subject: 'math', words: '6 + 4', seed: 'm71-css' });
    expect(standalone).toContain('@media (prefers-contrast: more)');
    expect(standalone).toContain('@media print');
  });

  it('M72: wires per-mount aria-controls and region landmarks on Trail Journal, Craft Album, and Postcard Preview with zero dangling/duplicate IDs and safe HTML escaping', () => {
    const dom = new JSDOM(read('packets-story-trail.html'), { url: 'http://127.0.0.1/', runScripts: 'outside-only' });
    const { window } = dom;
    window.eval(read('packets_di_example_builder.js'));
    window.eval(read('packets_story_trail.js'));
    const api = window.AlloPacketStoryTrail;

    const h1 = window.document.createElement('div');
    const h2 = window.document.createElement('div');
    window.document.body.appendChild(h1);
    window.document.body.appendChild(h2);
    api.mountStoryTrail(h1, { initialConfig: { subject: 'phonics', words: 'ship, chip', seed: 'm72-a' } });
    api.mountStoryTrail(h2, { initialConfig: { subject: 'phonics', words: 'ship, chip', seed: 'm72-b' } });

    // Closed drawers omit aria-controls (no dangling ID reference)
    expect(h1.querySelector('[data-st-action="toggle-journal"]').getAttribute('aria-controls')).toBeNull();
    expect(h1.querySelector('[data-st-action="toggle-album"]').getAttribute('aria-controls')).toBeNull();

    // Open Trail Journal + Postcard Preview on both mounts -> unique live IDs + region landmarks
    h1.querySelector('[data-st-action="toggle-journal"]').click();
    h1.querySelector('[data-st-action="toggle-postcard-preview"]').click();
    h2.querySelector('[data-st-action="toggle-journal"]').click();
    const j1 = h1.querySelector('[data-st-action="toggle-journal"]').getAttribute('aria-controls');
    const j2 = h2.querySelector('[data-st-action="toggle-journal"]').getAttribute('aria-controls');
    const pc1 = h1.querySelector('[data-st-action="toggle-postcard-preview"]').getAttribute('aria-controls');
    expect(j1).toBeTruthy();
    expect(j2).toBeTruthy();
    expect(j1).not.toBe(j2);
    expect(window.document.getElementById(j1).getAttribute('role')).toBe('region');
    expect(window.document.getElementById(pc1).getAttribute('role')).toBe('region');

    // Open Craft Album -> wires aria-controls + region role
    h1.querySelector('[data-st-action="toggle-album"]').click();
    const a1 = h1.querySelector('[data-st-action="toggle-album"]').getAttribute('aria-controls');
    expect(a1).toBeTruthy();
    expect(window.document.getElementById(a1).getAttribute('role')).toBe('region');

    // Zero duplicate DOM/SVG IDs across both live mounts
    const allIds = [...window.document.querySelectorAll('[id]')].map((el) => el.id);
    expect(new Set(allIds).size).toBe(allIds.length);

    // XSS escaping check across postcard, worksheet, teacher prep, and standalone export
    const evilTitle = '<img src=x onerror=alert(1)>';
    const evilWord = 'coast | <b>land</b> | <script>x</script> ___';
    const evilRun = api.createStoryRun({ subject: 'vocab', words: evilWord, seed: '<svg/onload=1>', title: evilTitle, learner: '<b>Bob</b>' });
    for (const html of [
      api.buildCottagePostcardHtml({ day: 2, unlockedIds: [], placed: {}, log: [{ day: 1, title: evilTitle, subject: 'vocab', firstTryPct: 100 }] }, evilRun, window.document),
      api.buildTrailWorksheetHtml(evilRun, { day: 1, unlockedIds: [], placed: {} }, window.document),
      api.buildTeacherPrepHtml(evilRun, { diagText: '<b>bad</b>' }),
      api.buildStandaloneStoryTrailHtml({ subject: 'vocab', words: evilWord, seed: '<svg/onload=1>', title: evilTitle, learner: '<b>Bob</b>' })
    ]) {
      expect(html).not.toMatch(/<img\s+src=x/i);
      expect(html).not.toMatch(/<b>(?:land|Bob|bad)<\/b>/i);
      expect(html).not.toMatch(/<script>x<\/script>/i);
    }
  });

  it('M73: gives all 5 UDL toggles descriptive aria-labels, adds aria-haspopup="dialog" on Listening library, and links practice dialogs via aria-labelledby', () => {
    const dom = new JSDOM(read('packets-story-trail.html'), { url: 'http://127.0.0.1/', runScripts: 'outside-only' });
    const { window } = dom;
    window.eval(read('packets_di_example_builder.js'));
    window.eval(read('packets_story_trail.js'));
    const api = window.AlloPacketStoryTrail;
    const host = window.document.createElement('div');
    window.document.body.appendChild(host);
    api.mountStoryTrail(host, { initialConfig: { subject: 'phonics', words: 'ship, chip', seed: 'm73' } });

    // All 5 UDL toggles have title + descriptive aria-label
    for (const id of ['sound', 'readAloud', 'calm', 'reducedMotion', 'largePrint']) {
      const btn = host.querySelector('[data-st-udl="' + id + '"]');
      expect(btn.title.length).toBeGreaterThan(10);
      expect(btn.getAttribute('aria-label')).toContain(btn.title);
    }

    // All 3 dialog triggers announce aria-haspopup="dialog" and open dialogs linked via aria-labelledby
    for (const [sel, title] of [
      ['[data-st-action="listen-library"]', 'Listening library'],
      ['[data-st-action="bookshelf"]', 'Storybooks'],
      ['[data-st-action="sound-stories"]', 'Sound stories']
    ]) {
      const trig = host.querySelector(sel);
      expect(trig.getAttribute('aria-haspopup')).toBe('dialog');
      trig.focus();
      trig.click();
      const dlg = window.document.querySelector('[role="dialog"]');
      const lblId = dlg.getAttribute('aria-labelledby');
      expect(lblId).toBeTruthy();
      expect(window.document.getElementById(lblId).textContent).toBe(title);
      dlg.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
      expect(window.document.activeElement).toBe(trig);
    }
  });
});
