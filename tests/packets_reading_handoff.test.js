import { describe, it, expect } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
for (const [, file] of readFileSync('packets-reading-plan.html', 'utf8').matchAll(/<script defer src="([^"]+)"/g)) {
  if (file !== 'packets-page.js' && file !== 'packets-reading-plan.js') require('../' + file);
}
// The planner loads the weekly packet builders on demand.
for (const file of require('../dev-tools/build_packets_reading_kit.cjs').PLANNER_SCRIPTS) require('../' + file);
const starter = require('../packet_hs_placement_builder.js');
const playlist = require('../packet_playlist_builder.js');
const catalog = require('../packets_starter_packs.js');
const verifier = require('../packets_verify_core.js');
const loader = globalThis.AlloWordSoundsTakeHome;

function openActivity(html) {
  const files = [], touched = [];
  const w = new JSDOM(html, {
    runScripts: 'dangerously', url: 'https://school.invalid/reading.html',
    beforeParse(win) {
      for (const name of ['localStorage', 'sessionStorage']) {
        Object.defineProperty(win, name, { get() { touched.push(name); throw Error('No shared storage'); } });
      }
      win.Blob = class { constructor(parts) { this.body = parts.join(''); this.size = this.body.length; } };
      win.URL.createObjectURL = blob => { files.push(blob.body); return 'blob:local'; };
      win.URL.revokeObjectURL = () => {};
      win.HTMLAnchorElement.prototype.click = () => {};
      win.FileReader = class { readAsText(file) { this.result = file.body; this.onload(); } };
    }
  }).window;
  const one = s => w.document.querySelector(s);
  const click = s => one(s).click();
  function start(name) {
    one('#learner-name').value = name;
    Array.from(w.document.querySelectorAll('button')).find(b => b.textContent === 'Start').click();
  }
  function resume(name, work) {
    one('#learner-name').value = name;
    const input = one('[data-reading-resume]');
    const body = JSON.stringify(work);
    Object.defineProperty(input, 'files', { configurable: true, value: [{ name: 'pause.json', size: body.length, body }] });
    input.dispatchEvent(new w.Event('change'));
  }
  function pause() {
    click('[data-reading-pause]');
    return JSON.parse(files.at(-1));
  }
  return { w, files, touched, one, click, start, resume, pause };
}

describe('Reading practice on a shared device', () => {
  it('starts clean, checks the code and the form, and rebuilds all three strand counts after a break', () => {
    const a = starter.buildHtml({ loader, placementForm: 'A' });
    const b = starter.buildHtml({ loader, placementForm: 'B' });
    const page = openActivity(a.html), other = openActivity(b.html);
    const { w, one, click } = page;
    try {
      page.start('FIELD7');
      expect(one('[role="progressbar"]').getAttribute('aria-valuetext')).toContain('1 of 24');
      expect(one('[data-progress]')).toBeNull();
      for (let i = 0; i < 11; i++) {
        click('[data-hp-choice="0"]');
        if (i < 10) click('[data-next]');
      }
      const saved = page.pause();
      expect(saved.kind).toBe('alloflow-reading-pause/1');
      expect(saved.work.items.filter(r => r.done)).toHaveLength(11);
      expect(page.files[0]).not.toMatch(/hsPlacementScores|"target"|"choices"|targetId/);
      click('[data-reading-clear]');
      click('[data-reading-confirm]');
      expect(one('#learner-name').value).toBe('');
      expect(one('[data-continue]')).toBeNull();
      expect(w.document.body.textContent).not.toContain('FIELD7');
      page.resume('', saved);
      page.resume('WRONG', saved);
      expect(one('.hp-prompt')).toBeNull();
      expect(w.document.body.textContent).not.toContain('FIELD7');
      other.resume('FIELD7', saved);
      expect(other.one('.hp-prompt')).toBeNull();
      const broken = JSON.parse(JSON.stringify(saved));
      broken.work.items[1].itemId = 'different';
      page.resume('FIELD7', broken);
      expect(one('.hp-prompt')).toBeNull();
      broken.work.items[1] = saved.work.items[1];
      broken.work.items[2].correct = !broken.work.items[2].correct;
      page.resume('FIELD7', broken);
      expect(one('.hp-prompt')).toBeNull();
      page.resume('field7', saved);
      click('[data-next]');
      for (let i = 11; i < 24; i++) {
        click('[data-hp-choice="0"]');
        if (i === 11) expect(one('[data-halfway-banner]').textContent).toContain('12 of 24');
        click('[data-next]');
      }
      expect(one('[data-hs-placement-summary]').textContent.match(/2 of 8/g)).toHaveLength(3);
      expect(page.touched).toEqual([]);
      expect(other.touched).toEqual([]);
    } finally { w.close(); other.w.close(); }
  });

  it('keeps an active miss, its clue and its transfer word through two pauses without adding help', () => {
    const activity = require('../packet_morphology_builder.js').buildHtml({
      setId: 'morph_z2_prefixes', wordCount: 6, mode: 'practice', activities: ['morph_meaning'], loader
    });
    const page = openActivity(activity.html);
    const { click, one } = page;
    const items = activity.lesson.blocks.find(b => b.activity === 'morph_meaning').items;
    const first = items[0];
    const misses = first.choices.map((v, i) => v !== first.target ? i : -1).filter(i => i >= 0);
    const choice = i => '[data-morph-choice="' + i + '"]';
    function reopen(snapshot) {
      click('[data-reading-clear]');
      click('[data-reading-confirm]');
      page.resume('OWL8', snapshot);
    }
    try {
      page.start('OWL8');
      click('[data-morph-model-step1]');
      click('[data-morph-model-start]');
      click(choice(misses[0]));
      const saved = page.pause();
      const current = saved.work.items[saved.work.index];
      expect(current.supports.hint).toBe(1);
      expect(current.attempts).toBe(1);
      current.ms = 1732;
      reopen(saved);
      expect(one(choice(misses[0])).getAttribute('aria-disabled')).toBe('true');
      expect(one('[data-feedback]').textContent).toContain('first try is saved');
      click(choice(misses[0]));
      const resumed = page.pause().work.items[saved.work.index];
      expect(resumed.supports).toEqual(current.supports);
      expect(resumed.attempts).toBe(1);
      expect(resumed.ms).toBeGreaterThanOrEqual(1732);
      click(choice(misses[1]));
      const missed = page.pause();
      expect(missed.cache.morphSources).toEqual([first.word]);
      expect(missed.cache.morphMissStreak).toBe(1);
      expect(page.files.at(-1)).not.toMatch(/"target"|"choices"|"transferItem"/);
      reopen(missed);
      click('[data-next]');
      for (const q of items.slice(1, -1)) {
        click(choice(q.choices.indexOf(q.target)));
        click('[data-next]');
      }
      expect(one('.mp-badge').textContent).toContain(first.word);
      expect(page.touched).toEqual([]);
    } finally { page.w.close(); }
  });

  it('rejects a partial from a different presentation and clears the visible attempt on a history restore', () => {
    const a = openActivity(starter.buildHtml({ loader, placementForm: 'B', seed: 'a' }).html);
    const b = openActivity(starter.buildHtml({ loader, placementForm: 'B', seed: 'b' }).html);
    try {
      a.start('FIRST8');
      a.click('[data-hp-choice="2"]');
      const pause = a.pause();
      b.resume('FIRST8', pause);
      expect(b.one('.hp-prompt')).toBeNull();
      a.w.dispatchEvent(new a.w.PageTransitionEvent('pageshow', { persisted: true }));
      expect(a.one('#learner-name').value).toBe('');
      expect(a.one('[data-continue]')).toBeNull();
      a.start('SECOND7');
      expect(a.pause().work.items.filter(i => i.done)).toHaveLength(0);
      expect(a.files.at(-1)).not.toContain('FIRST8');
    } finally { a.w.close(); b.w.close(); }
  });

  it('uses the tab for both starter forms and all 72 weeks, while station packets retain their own behavior', async () => {
    const a = starter.buildHtml({ loader });
    const b = starter.buildHtml({ loader, placementForm: 'B' });
    const station = starter.buildHtml({ loader, stationMode: true });
    const all = [...catalog.MS_READING_UNITS, ...catalog.HS_READING_UNITS];
    expect(all).toHaveLength(72);
    function check(html) {
      expect(html).not.toMatch(/\b(?:localStorage|sessionStorage|indexedDB)\b/);
      expect(html).toContain('alloflow-reading-pause/1');
      const meta = JSON.parse(html.match(/id="packet-manifest">([^<]+)<\/script>/)[1]);
      expect(meta.stores[0].where).toBe('tab memory');
      expect(meta.saves.at(-1).format).toBe('alloflow-reading-pause/1');
    }
    check(a.html); check(b.html);
    for (const u of all) check(playlist.buildPlaylistPacket(u.buildConfig).html);
    expect(station.html).toContain('win.localStorage');
    expect(station.html).not.toContain('alloflow-reading-pause/1');
    for (const h of [a.html, playlist.buildPlaylistPacket(all[0].buildConfig).html, station.html]) {
      const result = await verifier.verifyPacket(h);
      expect(result.result).toBe('closed');
      expect(result.claims.find(c => c.id === 'stores').verdict).toBe('agree');
      if (h !== station.html) {
        expect(result.plain.saves.join(' ')).toContain('A private pause file stays separate.');
        expect(result.plain.saves.join(' ')).not.toContain('it hands its place');
      }
    }
    const mislabeled = station.html.replace('"where":"localStorage"', '"where":"tab memory"');
    const record = await verifier.verifyPacket(mislabeled);
    expect(record.claims.find(c => c.id === 'stores').verdict).toBe('differs');
  }, 45000);
});

