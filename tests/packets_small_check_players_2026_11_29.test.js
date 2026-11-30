// The two checks with their own small player (Sound Skills Check, Adaptive Word Reading Check), 2026-11-29:
// the Sound Skills CSV carries the score lines Add up results reads (it read "No score"), the home-language
// notes say which language they are, and after each answer the focus goes to the screen heading.
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const sc = require('../packet_sound_check_builder.js');
const cat = require('../packet_cat_builder.js');
const reader = require('../packets_results_reader.js');
const V = require('../packets_verify_core.js');
const read = (f) => readFileSync(f, 'utf8');

// Opens a built check file in jsdom and collects what it saves.
function open(html) {
  const saved = [];
  const dom = new JSDOM(html, {
    runScripts: 'dangerously',
    pretendToBeVisual: true,
    beforeParse(win) {
      win.Audio = function () { this.pause = () => {}; this.play = () => Promise.resolve(); };
      const blobs = new Map();
      win.Blob = function (parts) { this.text = parts.join(''); };
      win.URL.createObjectURL = (b) => { const u = 'blob:' + blobs.size; blobs.set(u, b.text); return u; };
      win.URL.revokeObjectURL = () => {};
      win.__blobs = blobs;
    },
  });
  const win = dom.window;
  win.HTMLAnchorElement.prototype.click = function () { if (this.download) saved.push({ name: this.download, text: win.__blobs.get(this.href) }); };
  return { dom, win, doc: win.document, $: (id) => win.document.getElementById(id), saved };
}

describe('the script inside each downloaded check file', () => {
  // 2026-11-29: the Sound Skills Check file had a script that did not parse (a regular expression lost its
  // backslashes on the way into the file). The page opened with its title and nothing else, and no test ran it.
  it('parses, in both ways of giving each check', () => {
    const pool = JSON.parse(read('packets_cat_pools/pool-01.json'));
    const built = [];
    for (const mode of ['student', 'adult']) {
      built.push(['sound check ' + mode, sc.buildOfflineHtml({ form: 'A', startLevel: 3, mode }).html]);
      built.push(['word reading ' + mode, cat.buildOfflineHtml({ pool, startTier: 3, mode }).html]);
    }
    for (const [name, html] of built) {
      const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map((m) => m[1]);
      expect(scripts.length, name).toBe(1);
      expect(() => new Function(scripts[0]), name).not.toThrow();
    }
  });
});

describe('Sound Skills Check: the saved CSV is read with its score', () => {
  it('from the maker page (the module writer): CSV and JSON read the same', async () => {
    const eng = sc.createAdaptiveEngine({ form: 'A', startLevel: 3, mode: 'student' });
    let n = 0;
    while (eng.currentItem() && n < 80) { eng.record({ correct: n % 3 !== 0, ms: 900 }); n++; }
    const sum = eng.summary();
    const files = sc.buildResultsFiles(sum, { codeName: 'Amber Otter', replays: 2, audioFailures: 1 });
    expect(files.csvText).toContain('"#score"');
    expect(files.csvText).not.toContain('"summary","score"');
    const fromCsv = (await reader.read(files.csvText, files.csvName)).sessions[0];
    const fromJson = (await reader.read(files.jsonText, files.jsonName)).sessions[0];
    expect(fromCsv.flags).not.toContain('no_score_line');
    expect(fromCsv.value).toBe(sum.totalRight);
    expect(fromCsv.value).toBe(fromJson.value);
    expect(fromCsv.unitName).toBe(fromJson.unitName);
    expect(fromCsv.score.itemsAttempted).toBe(sum.itemsGiven);
    expect(fromCsv.score.teachNextLevel || null).toBe(fromJson.score.teachNextLevel || null);
    expect(fromCsv.title).toBe(fromJson.title);
  });

  it('from the downloaded file (its own short writer): a student run saves a CSV with the same score as its JSON', async () => {
    const off = sc.buildOfflineHtml({ form: 'B', startLevel: 3, mode: 'student', homeLang: 'ar', studentCode: 'Cobalt Otter' });
    expect(V.verifyPacket(off.html).result).toBe('closed');
    const page = open(off.html);
    const { $, doc } = page;
    $('b-start').click();
    expect($('s-run').hidden).toBe(false);
    // The home-language notes say their language, not only its direction.
    for (const id of ['s-bi', 'r-bi', 'd-bi']) {
      expect($(id).getAttribute('lang'), id).toBe('ar');
      expect($(id).getAttribute('dir'), id).toBe('rtl');
    }
    let guard = 0;
    while (!$('s-run').hidden && guard++ < 120) {
      const buttons = [...doc.querySelectorAll('#r-choices button')];
      if (!buttons.length) break;
      buttons[guard % buttons.length].click();
      // The answer buttons were rebuilt: the focus is on the screen heading while the check goes on.
      if (!$('s-run').hidden) expect(doc.activeElement && doc.activeElement.id).toBe('r-level');
    }
    expect($('s-done').hidden, 'the check reached its end screen').toBe(false);
    $('b-csv').click();
    $('b-json').click();
    const csv = page.saved.find((f) => /\.csv$/.test(f.name));
    const json = page.saved.find((f) => /\.json$/.test(f.name));
    expect(csv && json).toBeTruthy();
    const a = (await reader.read(csv.text, csv.name)).sessions[0];
    const b = (await reader.read(json.text, json.name)).sessions[0];
    expect(a.flags).not.toContain('no_score_line');
    expect(a.value).not.toBeNull();
    expect(a.value).toBe(b.value);
    expect(a.score.itemsAttempted).toBe(b.score.itemsAttempted);
    expect(a.score.teachNextLevel || null).toBe(b.score.teachNextLevel || null);
    expect(a.learner).toBe('Cobalt Otter');
    await page.dom.window.close();
  });
});

describe('Adaptive Word Reading Check: language tags and focus', () => {
  it('tags its home-language notes and moves the focus to the heading after each answer', async () => {
    const pool = JSON.parse(read('packets_cat_pools/pool-05.json'));
    const off = cat.buildOfflineHtml({ pool, startTier: 3, mode: 'student', homeLang: 'zh', studentCode: 'Dawn Heron' });
    expect(V.verifyPacket(off.html).result).toBe('closed');
    const page = open(off.html);
    const { $, doc } = page;
    $('b-start').click();
    $('b-skip-warm').click();
    for (const id of ['s-bi', 'r-bi', 'd-bi']) {
      expect($(id).getAttribute('lang'), id).toBe('zh');
      expect($(id).getAttribute('dir'), id).toBe('ltr');
    }
    for (let i = 0; i < 3; i++) {
      doc.querySelector('#r-choices button').click();
      expect(doc.activeElement && doc.activeElement.id).toBe('r-head');
      expect($('r-head').textContent).toBe(`Word ${i + 2} of up to 18`);
    }
    await page.dom.window.close();
  });

  it('does the same on the two live pages', () => {
    for (const [file, head] of [['packets-cat.js', "focusNoScroll($('cat-run-head'))"], ['packets-sound-check.js', "var head = $('sc-run-level');"]]) {
      const js = read(file);
      expect(js, file).toContain('runNote.lang = pack.code;');
      expect(js, file).toContain('doneNote.lang = pack.code;');
      expect(js, file).toContain(head);
      expect(js, file).not.toMatch(/\b(?:innerHTML|outerHTML|insertAdjacentHTML|document\.write)\b/);
    }
  });
});
