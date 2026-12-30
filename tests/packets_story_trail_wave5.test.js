import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const trailEngine = require('../packets_story_trail.js');
const ROOT = process.cwd();

function mountInDom(config, extraOpts = {}) {
  const dom = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>', {
    url: 'http://localhost/packets-story-trail.html',
  });
  const { window } = dom;
  const host = window.document.getElementById('host');
  const ctrl = trailEngine.mountStoryTrail(host, Object.assign({
    initialConfig: config,
  }, extraOpts));
  return { dom, window, doc: window.document, host, ctrl };
}

describe('Story Trail Wave 5 — Stage A Leg 1 (CPA Math Fade & Living Valley Continuity)', () => {
  it('supports optional 3-stop CPA Math Fade toggle, cross-tab UDL sync, progressive visual fade, and result metadata', () => {
    const { window, host, ctrl } = mountInDom({
      subject: 'math',
      words: '6 + 4, 7 + 3, 8 + 5, 9 + 3, 5 + 4, 8 + 4',
      stop1: 'brook',
      stop2: 'garden',
      stop3: 'lighthouse',
      seed: 'w5-cpa-1',
    });

    // Default is OFF so existing math trails are unaffected
    expect(ctrl.getUdlPrefs().cpaFade).toBe(false);
    expect(host.querySelector('.st-shell').getAttribute('data-st-cpa-fade')).toBe('0');

    // Toggle CPA math fade ON via Display & pace HUD button
    const cpaBtn = host.querySelector('[data-st-udl="cpaFade"]');
    expect(cpaBtn).toBeTruthy();
    expect(cpaBtn.getAttribute('aria-pressed')).toBe('false');
    cpaBtn.click();
    expect(cpaBtn.getAttribute('aria-pressed')).toBe('true');
    expect(ctrl.getUdlPrefs().cpaFade).toBe(true);
    expect(host.querySelector('.st-shell').getAttribute('data-st-cpa-fade')).toBe('1');
    expect(host.querySelector('[data-st-hud-more="1"]').textContent).toContain('Display & pace (1)');

    // Walk all 3 stops and verify Concrete -> Pictorial -> Abstract fade
    host.querySelector('[data-st-action="start-trail"]').click();
    let si = 0;
    let ti = 0;
    const seenStages = new Set();
    let checkedStop1Vis = false;
    let checkedStop2NoVis = false;
    let checkedStop3NoVis = false;
    for (let g = 0; g < 60; g++) {
      if (host.querySelector('[data-st-action="place-pending"]')) break;
      const enter = host.querySelector('[data-st-action="enter-stop"]');
      if (enter) { enter.click(); si += 1; ti = 0; continue; }
      const next = host.querySelector('[data-st-action="next-trial"]');
      if (next) { next.click(); ti += 1; continue; }
      const badge = host.querySelector('.st-cpa-badge');
      expect(badge).toBeTruthy();
      const stage = badge.getAttribute('data-st-cpa-stage');
      seenStages.add(stage);
      if (si === 0) {
        expect(stage).toBe('concrete');
        expect(badge.textContent).toContain('Step 1');
        const vis = host.querySelector('[data-st-cpa-visual="1"] [data-st-math-visual="retry"]');
        expect(vis).toBeTruthy();
        expect(vis.outerHTML).not.toContain('style=');
        checkedStop1Vis = true;
      } else if (si === 1) {
        expect(stage).toBe('pictorial');
        expect(badge.textContent).toContain('Step 2');
        expect(host.querySelector('[data-st-cpa-visual="1"]')).toBeNull();
        checkedStop2NoVis = true;
      } else if (si === 2) {
        expect(stage).toBe('abstract');
        expect(badge.textContent).toContain('Step 3');
        expect(host.querySelector('[data-st-cpa-visual="1"]')).toBeNull();
        checkedStop3NoVis = true;
      }
      const cur = ctrl.getCurrentRun().scenes[si]?.trials[ti];
      const right = [...host.querySelectorAll('[data-st-choice]')].find((b) => cur && b.getAttribute('data-st-choice') === cur.target) || host.querySelector('[data-st-choice]');
      right.click();
    }
    expect([...seenStages].sort()).toEqual(['abstract', 'concrete', 'pictorial']);
    expect(checkedStop1Vis).toBe(true);
    expect(checkedStop2NoVis).toBe(true);
    expect(checkedStop3NoVis).toBe(true);

    // Exported run result metadata includes cpaFade: true alongside independentCount
    const res = ctrl.getLastResult();
    expect(res).toBeTruthy();
    expect(res.trailMeta.cpaFade).toBe(true);
    expect(typeof res.trailMeta.independentCount).toBe('number');

    // Cross-tab UDL storage sync turns cpaFade off cleanly
    window.localStorage.setItem(trailEngine.UDL_STORE_KEY, JSON.stringify(Object.assign(ctrl.getUdlPrefs(), { cpaFade: false })));
    window.dispatchEvent(new window.StorageEvent('storage', { key: trailEngine.UDL_STORE_KEY }));
    expect(ctrl.getUdlPrefs().cpaFade).toBe(false);
    expect(host.querySelector('.st-shell').getAttribute('data-st-cpa-fade')).toBe('0');

    // Stop 1 Math Train (Engine #) must NEVER auto-reveal target rail car visual under CPA fade
    const { host: tHost, ctrl: tCtrl } = mountInDom({
      subject: 'math',
      words: '6 + 4, 7 + 3, 8 + 5, 9 + 3',
      stop1: 'train',
      stop2: 'garden',
      stop3: 'lantern',
      seed: 'w5-cpa-train',
    });
    tCtrl.setUdlPrefs({ cpaFade: true });
    tHost.querySelector('[data-st-action="start-trail"]').click();
    expect(tHost.querySelector('[data-st-cpa-stage="concrete"]')).toBeTruthy();
    expect(tHost.querySelector('[data-st-cpa-visual="1"]')).toBeNull();
  });

  it('persists branchHistory and renders Living Valley cross-neighbor and keepsake continuity echoes', () => {
    // Fresh cottage has no echo clutter
    expect(trailEngine.getLivingValleyContinuityLine({}, 'cora', 'lighthouse')).toBe('');

    // Cross-neighbor branch echoes
    expect(trailEngine.getLivingValleyContinuityLine({ branchHistory: ['gold-pennant'] }, 'cora', 'lighthouse')).toContain('Mina');
    expect(trailEngine.getLivingValleyContinuityLine({ branchHistory: ['brass-whistle'] }, 'cora', 'lighthouse')).toContain('whistle');
    expect(trailEngine.getLivingValleyContinuityLine({ branchHistory: ['meadow-chime'] }, 'oren', 'brook')).toContain('Bram');
    expect(trailEngine.getLivingValleyContinuityLine({ branchHistory: ['clover-crowns'] }, 'tessa', 'garden')).toContain('Linden');
    expect(trailEngine.getLivingValleyContinuityLine({ branchHistory: ['three-winks'] }, 'mina', 'crates')).toContain('Cora');

    // Placed keepsake echoes use active companion name
    const keepEcho = trailEngine.getLivingValleyContinuityLine({
      companion: 'bramble',
      placed: { 'porch-step': { itemId: 'porch-lantern', zone: 'porch-step', day: 2, words: ['ship'] } },
    }, 'oren', '');
    expect(keepEcho).toContain('Bramble');
    expect(keepEcho).toContain('Harbor Porch Lantern');

    // Backup export/import preserves branchHistory and caps at 12
    const manyBranches = Array.from({ length: 16 }, (_, i) => 'branch-' + (i + 1));
    const exported = trailEngine.exportCottageBackup({ day: 4, branchHistory: manyBranches });
    expect(exported.cottage.branchHistory.length).toBe(12);
    const restored = trailEngine.importCottageBackup(JSON.stringify(exported));
    expect(restored.ok).toBe(true);
    expect(restored.cottage.branchHistory).toEqual(manyBranches.slice(0, 12));

    // Live UI renders .st-valley-echo on Cottage Home and Stop Arrival (trial 0 only)
    const dom = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>', {
      url: 'http://localhost/packets-story-trail.html',
    });
    dom.window.localStorage.setItem(trailEngine.STORE_KEY, JSON.stringify({
      day: 3,
      companion: 'pip',
      branchHistory: ['gold-pennant', 'meadow-chime'],
      placed: { hearth: { itemId: 'copper-kettle', zone: 'hearth', day: 1, words: ['ship'] } },
    }));
    const host = dom.window.document.getElementById('host');
    const ctrl = trailEngine.mountStoryTrail(host, {
      initialConfig: {
        subject: 'phonics',
        story: 'cora',
        words: ['ship', 'chip', 'chin', 'shin', 'shop', 'chop'],
        stop1: 'brook',
        stop2: 'garden',
        stop3: 'lighthouse',
        seed: 'w5-valley-1',
      },
    });
    const homeEcho = host.querySelector('[data-st-valley-echo="1"]');
    expect(homeEcho).toBeTruthy();
    expect(homeEcho.classList.contains('st-valley-echo')).toBe(true);
    expect(homeEcho.textContent).toContain('Mina');

    // Enter trail stop 1 trial 0 -> echo shown; advance to trial 1 -> echo omitted
    host.querySelector('[data-st-action="start-trail"]').click();
    const trial0Echo = host.querySelector('[data-st-valley-echo="1"]');
    expect(trial0Echo).toBeTruthy();
    const cur0 = ctrl.getCurrentRun().scenes[0].trials[0];
    const right0 = [...host.querySelectorAll('[data-st-choice]')].find((b) => b.getAttribute('data-st-choice') === cur0.target) || host.querySelector('[data-st-choice]');
    right0.click();
    host.querySelector('[data-st-action="next-trial"]').click();
    expect(host.querySelector('[data-st-valley-echo="1"]')).toBeNull();

    // Finish run with a branch choice and verify branchHistory persists it
    let si = 0;
    let ti = 1;
    for (let g = 0; g < 60; g++) {
      if (host.querySelector('[data-st-action="place-pending"]')) break;
      const branchBtn = host.querySelector('[data-st-branch-opt="three-winks"]');
      if (branchBtn && branchBtn.getAttribute('aria-pressed') !== 'true') branchBtn.click();
      const enter = host.querySelector('[data-st-action="enter-stop"]');
      if (enter) { enter.click(); si += 1; ti = 0; continue; }
      const next = host.querySelector('[data-st-action="next-trial"]');
      if (next) { next.click(); ti += 1; continue; }
      const cur = ctrl.getCurrentRun().scenes[si]?.trials[ti];
      const right = [...host.querySelectorAll('[data-st-choice]')].find((b) => cur && b.getAttribute('data-st-choice') === cur.target) || host.querySelector('[data-st-choice]');
      right.click();
    }
    expect(ctrl.getCottageState().branchHistory[0]).toBe('three-winks');

    // M15 invariant: zero speechSynthesis tokens
    const src = fs.readFileSync(path.join(ROOT, 'packets_story_trail.js'), 'utf8');
    expect(src).not.toMatch(/speechSynthesis/);
  });
});

describe('Story Trail Wave 5 — Stage A Leg 2 (Picture-Tile Retell Zine)', () => {
  it('exposes 8 deterministic ZINE_STAMPS with zero-inline-style inline SVGs', () => {
    expect(Array.isArray(trailEngine.ZINE_STAMPS)).toBe(true);
    expect(trailEngine.ZINE_STAMPS.map((s) => s.id)).toEqual([
      'cottage', 'brook', 'lantern', 'lighthouse', 'train', 'orchard', 'boat', 'stars',
    ]);
    const dom = new JSDOM('<!doctype html><html><body></body></html>');
    trailEngine.ZINE_STAMPS.forEach((st) => {
      const svg = trailEngine.buildZineStampSvg(dom.window.document, st.id);
      expect(svg).toBeTruthy();
      expect(svg.tagName.toLowerCase()).toBe('svg');
      expect(svg.outerHTML).not.toContain('style=');
    });
  });

  it('mounts the 3-panel Picture-Tile Retell Zine composer in My Story, caps 2 words/panel, saves to cottage.zines, and exports/merges backups', () => {
    const dom = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>', {
      url: 'http://localhost/packets-story-trail.html',
    });
    const { window } = dom;
    window.localStorage.setItem(trailEngine.STORE_KEY, JSON.stringify({
      version: 1,
      day: 4,
      neighbors: {
        mina: {
          visits: 1,
          stories: [{
            visitorId: 'mina',
            episode: 1,
            day: 3,
            branchId: 'gold-pennant',
            label: 'Raise the gold pennant',
            title: 'Harbor Rescue',
            setup: 'Fog rolled over the bay.',
            effect: 'The boat spotted our gold pennant.',
            finale: 'Everyone sailed safely home.',
            retell: 'How did your signal help?',
            word: 'ship',
          }],
        },
      },
    }));
    const host = window.document.getElementById('host');
    const ctrl = trailEngine.mountStoryTrail(host, {
      initialConfig: { subject: 'phonics', words: ['ship', 'chip', 'chin', 'shin'], seed: 'w5-zine-1' },
    });

    // Open Storybooks -> My Adventures -> My Rescue (personalPage)
    host.querySelector('[data-st-action="bookshelf"]').click();
    let dlg = window.document.querySelector('dialog[open]');
    dlg.querySelector('[data-st-practice="open-memory"]').click();
    dlg = window.document.querySelector('dialog[open]');
    expect(dlg.getAttribute('data-st-phase')).toBe('my-story');

    const zineEl = dlg.querySelector('[data-st-retell-zine="1"]');
    expect(zineEl).toBeTruthy();
    expect(zineEl.classList.contains('st-retell-zine')).toBe(true);
    // Zero free-text inputs inside Picture-Tile Retell Zine (zero PII)
    expect(zineEl.querySelectorAll('input, textarea').length).toBe(0);
    // Zero inline style= on any SVG inside composer
    [...zineEl.querySelectorAll('svg')].forEach((svg) => {
      expect(svg.outerHTML).not.toContain('style=');
    });

    const panels = [...zineEl.querySelectorAll('.st-zine-panel')];
    expect(panels.length).toBe(3);
    expect(panels.map((p) => p.getAttribute('data-st-zine-stage'))).toEqual(['First', 'Next', 'Last']);

    // Stamp scene icons per panel
    const p0Boat = panels[0].querySelector('[data-st-zine-stamp="boat"]');
    const p1Lantern = panels[1].querySelector('[data-st-zine-stamp="lantern"]');
    const p2Stars = panels[2].querySelector('[data-st-zine-stamp="stars"]');
    p0Boat.click();
    p1Lantern.click();
    p2Stars.click();
    expect(p0Boat.getAttribute('aria-pressed')).toBe('true');
    expect(p1Lantern.getAttribute('aria-pressed')).toBe('true');
    expect(p2Stars.getAttribute('aria-pressed')).toBe('true');

    // Tap 3 practiced words in panel 0 -> capped cleanly at 2 words
    const p0Words = [...panels[0].querySelectorAll('[data-st-zine-word]')];
    expect(p0Words.length).toBeGreaterThanOrEqual(3);
    p0Words[0].click();
    p0Words[1].click();
    p0Words[2].click();
    const pressedP0 = p0Words.filter((b) => b.getAttribute('aria-pressed') === 'true');
    expect(pressedP0.length).toBe(2);

    // Save Zine to Album
    const saveBtn = zineEl.querySelector('[data-st-save-zine="1"]');
    expect(saveBtn).toBeTruthy();
    saveBtn.click();
    const savedState = ctrl.getCottageState();
    expect(savedState.zines.length).toBe(1);
    expect(savedState.zines[0].panels[0].stamp).toBe('boat');
    expect(savedState.zines[0].panels[1].stamp).toBe('lantern');
    expect(savedState.zines[0].panels[2].stamp).toBe('stars');
    expect(savedState.zines[0].panels[0].words.length).toBe(2);
    expect(zineEl.querySelector('[data-st-zine-status="1"]').textContent).toContain('Saved zine');

    // Print 1-Sheet Zine button exists & updates status
    const printBtn = zineEl.querySelector('[data-st-print-zine="1"]');
    expect(printBtn).toBeTruthy();
    printBtn.click();
    expect(zineEl.querySelector('[data-st-zine-status="1"]').textContent).toContain('Downloaded 1-sheet retell zine');

    // Backup export/import preserves zines and caps at 12
    const manyZines = Array.from({ length: 15 }, (_, i) => ({
      id: 'zine-cap-' + (i + 1),
      day: i + 1,
      title: 'Zine ' + (i + 1),
      panels: [
        { stage: 'First', stamp: 'cottage', words: ['ship'] },
        { stage: 'Next', stamp: 'brook', words: ['chip'] },
        { stage: 'Last', stamp: 'stars', words: ['chin'] },
      ],
    }));
    const exported = trailEngine.exportCottageBackup({ day: 6, zines: manyZines });
    expect(exported.cottage.zines.length).toBe(12);
    const restored = trailEngine.importCottageBackup(JSON.stringify(exported));
    expect(restored.ok).toBe(true);
    expect(restored.cottage.zines.length).toBe(12);
    expect(restored.cottage.zines[0].id).toBe('zine-cap-1');

    // Cross-tab storage sync during an active trail merges remote + local zines via mergeCottageStatesForSync
    dlg.querySelector('[data-st-practice="close"]').click();
    host.querySelector('[data-st-action="start-trail"]').click();
    const curLocal = JSON.parse(window.localStorage.getItem(trailEngine.STORE_KEY));
    const remoteZine = {
      id: 'zine-remote-tab',
      day: 5,
      title: 'Remote Zine',
      panels: [
        { stage: 'First', stamp: 'train', words: ['shop'] },
        { stage: 'Next', stamp: 'orchard', words: ['chop'] },
        { stage: 'Last', stamp: 'lighthouse', words: ['shin'] },
      ],
    };
    window.localStorage.setItem(trailEngine.STORE_KEY, JSON.stringify(Object.assign({}, curLocal, { zines: [remoteZine] })));
    window.dispatchEvent(new window.StorageEvent('storage', { key: trailEngine.STORE_KEY }));
    let si = 0;
    let ti = 0;
    for (let g = 0; g < 60; g++) {
      if (host.querySelector('[data-st-action="place-pending"]')) break;
      const enter = host.querySelector('[data-st-action="enter-stop"]');
      if (enter) { enter.click(); si += 1; ti = 0; continue; }
      const next = host.querySelector('[data-st-action="next-trial"]');
      if (next) { next.click(); ti += 1; continue; }
      const cur = ctrl.getCurrentRun().scenes[si]?.trials[ti];
      const right = [...host.querySelectorAll('[data-st-choice]')].find((b) => cur && b.getAttribute('data-st-choice') === cur.target) || host.querySelector('[data-st-choice]');
      right.click();
    }
    const mergedIds = ctrl.getCottageState().zines.map((z) => z.id);
    expect(mergedIds).toContain('zine-remote-tab');
    expect(mergedIds).toContain(savedState.zines[0].id);
  });

  it('generates strict-CSP, XSS-escaped, zero-inline-SVG-style HTML from buildPrintableRetellZineHtml and ctrl.getRetellZineHtml()', () => {
    const hostileZine = {
      id: 'zine-xss"><script>alert(1)</script>',
      day: 2,
      title: 'Story <script>alert("xss")</script> & <img src=x onerror=alert(1)>',
      panels: [
        { stage: 'First', stamp: 'boat', words: ['ship', '<script>bad</script>'] },
        { stage: 'Next', stamp: 'invalid-stamp', words: ['brook', 'lantern'] },
        { stage: 'Last', stamp: 'stars', words: ['cottage'] },
      ],
    };
    const html = trailEngine.buildPrintableRetellZineHtml(hostileZine);
    expect(html).toContain("default-src 'none'; script-src 'none'; style-src 'unsafe-inline'; img-src data:; connect-src 'none'; object-src 'none'; form-action 'none'; base-uri 'none'");
    expect(html).not.toMatch(/<script/i);
    expect(html).not.toMatch(/<[a-z][^>]*\son[a-z]+\s*=/i);
    expect(html).not.toMatch(/<svg[^>]*style=/i);
    expect(html).toContain('&lt;script&gt;');
    const parsedDoc = new JSDOM(html).window.document;
    expect(parsedDoc.querySelectorAll('script, img').length).toBe(0);
    expect(parsedDoc.querySelectorAll('[onerror], [onclick], [onload]').length).toBe(0);
    expect(html).toContain('data-st-zine-print-panel="0"');
    expect(html).toContain('data-st-zine-print-panel="1"');
    expect(html).toContain('data-st-zine-print-panel="2"');

    const { ctrl } = mountInDom({
      subject: 'phonics',
      words: ['ship', 'chip', 'chin', 'shin'],
      seed: 'w5-zine-html',
    });
    const ctrlHtml = ctrl.getRetellZineHtml();
    expect(ctrlHtml).toContain('<!doctype html>');
    expect(ctrlHtml).toContain("script-src 'none'");
    expect(ctrlHtml).not.toMatch(/<script/i);

    // M15 invariant: zero speechSynthesis tokens
    const src = fs.readFileSync(path.join(ROOT, 'packets_story_trail.js'), 'utf8');
    expect(src).not.toMatch(/speechSynthesis/);
  });
});
