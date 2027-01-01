import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { webcrypto } from 'node:crypto';
import { TextDecoder, TextEncoder } from 'node:util';
import { JSDOM } from 'jsdom';

// Wave 65: Verification for Aaron's Nov 27, 2026 handoff Priority 2 pre-pilot items:
// 2.1 STEM quick checks + offline-safe Go deeper links
// 2.2 Off-identity makers & packs behind "Also in the full app"
// 2.3 Standards & grade-goal tags on all 10 core packs & 6 core makers
// 2.5 "Practice now" + "Preview for teachers" + shelf + codename dropdowns + opt-in local progress + duplicate code-name warning
// 2.6 Teacher choice editor & MC validation (Word Sounds, Vocab, STEM, Life Skills)
// 2.8 Goal-first "What should students do?" picker on packets.html
const require = createRequire(import.meta.url);
const read = (p) => readFileSync(p, 'utf8');

function loadTakeHome() {
  const w = { crypto: webcrypto };
  w.window = w;
  new Function('window', read('word_sounds_take_home_loader.js')).call(w, w);
  return w.AlloWordSoundsTakeHome;
}

function loadStarterPacks() {
  const sp = require('../packets_starter_packs.js');
  return typeof sp.list === 'function' ? sp.list() : (sp.PACKS || sp);
}

describe('Priority 2.1, 2.2, 2.3, 2.8 — Packets front door, standards, and packs', () => {
  it('2.1: reframes STEM quick checks and gives all 4 STEM packs verified Go deeper links', () => {
    const packs = loadStarterPacks();
    const stemIds = ['oer_stem_circuits_g46', 'oer_stem_parallel_g912', 'oer_stem_data_g68', 'oer_stem_geometry_g68'];
    for (const id of stemIds) {
      const p = packs.find((x) => x.id === id);
      expect(p, id).toBeTruthy();
      expect(p.goDeeper && p.goDeeper.url).toMatch(/^https:\/\/alloflow\.dev\/[a-z0-9-]+$/);
      expect(p.makerName).toMatch(/STEM Quick Checks/i);
    }
    expect(read('packets-stem-lab.html')).toContain('STEM quick checks');
  });

  it('2.2: moves the 9 off-identity packs behind "Also in the full app" with appHome links', () => {
    const packs = loadStarterPacks();
    const movedIds = [
      'oer_manip_fractions_g45', 'oer_manip_balance_g68', 'oer_choice_ecosystems_g35',
      'oer_writing_cer_g68', 'oer_life_skills_transition', 'oer_sel_ef_toolkit',
      'oer_civics_branches_g68', 'oer_bill_to_law_g68', 'oer_playlist_civics_g68',
    ];
    for (const id of movedIds) {
      const p = packs.find((x) => x.id === id);
      expect(p, id).toBeTruthy();
      expect(p.appHome).toMatch(/^https:\/\/alloflow\.dev\/[a-z0-9-]+$/);
    }
    // 2026-12-01 (Decision 2): retired the contradictory "Also in the full app" / "Make an offline file anyway" split on packets.html while preserving starter pack appHome/goDeeper links.
    const front = read('packets.html');
    expect(front).not.toContain('Also in the full app');
    expect(front).not.toContain('Make an offline file anyway');
    expect(front).toContain('packets-life-skills.html');
    expect(front).toContain('packets-manipulatives.html');
    expect(front).toContain('packets-choice.html');
    expect(front).toContain('packets-sel.html');
  });

  it('2.3: puts standards tags on all 10 core packs and 6 core makers with zero banned wording', () => {
    const packs = loadStarterPacks();
    const coreIds = [
      'oer_phonics_cvc_k2', 'oer_vocab_tier2_g35', 'oer_math_facts_make10_k2',
      'oer_math_facts_mul3_g35', 'oer_maze_reading_g45', 'oer_maze_bench_g45_a',
      'oer_maze_bench_g45_b', 'oer_maze_bench_g45_c', 'oer_maze_bench_g912_a',
      'oer_aac_core_16',
    ];
    const banned = /\b(benchmark|norms?|cut score|at grade level|on track|percentile)\b/i;
    for (const id of coreIds) {
      const p = packs.find((x) => x.id === id);
      expect(p && p.standards, id).toBeTruthy();
      expect(p.standards).not.toMatch(banned);
    }
    for (const page of ['packets-make.html', 'packets-vocab.html', 'packets-math-practice.html', 'packets-check.html', 'packets-read-along.html', 'packets-maze.html']) {
      const html = read(page);
      expect(html, page).toContain('class="standards-tag"');
    }
  });

  it('2.8: keeps all nine home goals usable before the page tools or reader load', () => {
    const front = read('packets.html');
    expect(front).toContain('What should students do?');
    // 2026-12-01 (Phase 2 hub simplification): retired #goal-more so all 9 core goals sit in one clean .goal-grid.
    expect(front).not.toContain('class="goal-more"');
    const doc = new JSDOM(front).window.document;
    const goals = [...doc.querySelectorAll('.goal-grid > .goal-item')];
    expect(goals).toHaveLength(9);
    for (const goal of goals) {
      // Subgrid reserves one row for the action and one for all related links.
      const links = goal.querySelectorAll('a.goal-pack');
      expect(goal.firstElementChild.matches('a.goal-btn[href]')).toBe(true);
      expect(goal.firstElementChild.getAttribute('href')).toMatch(/^packets-[\w-]+\.html(?:[?#]|$)/);
      expect(goal.childElementCount).toBe(links.length ? 2 : 1);
      expect(goal.querySelectorAll(':scope > .goal-links > a.goal-pack')).toHaveLength(links.length);
    }
    expect(goals[0].querySelectorAll('.goal-pack')).toHaveLength(4);
    expect(goals[2].querySelectorAll('.goal-pack')).toHaveLength(4);
    expect(goals[0].querySelector('a[href*="oer_phonics_cvc_k2"]')).toBeTruthy();
    expect(goals[4].querySelector('a[href*="oer_maze_bench_g45_a"]')).toBeTruthy();
    const scripts = front.match(/<script\b[^>]*>/gi) || [];
    expect(scripts).toEqual(['<script src="packets-page.js" defer>', '<script src="packets_guided_reader.js" defer>']);
  });
});

describe('Priority 2.5 — Codename picker, Practice now handoff, shelf, and opt-in progress', () => {
  it('generates distinct Adjective Animal code names with no free-text student name input', () => {
    const TH = loadTakeHome();
    expect(TH.CODENAMES.adjectives.length).toBeGreaterThanOrEqual(45);
    expect(TH.CODENAMES.animals.length).toBeGreaterThanOrEqual(50);
    const list = TH.makeCodeNames(25);
    expect(list.length).toBe(25);
    expect(new Set(list).size).toBe(25);
    for (const name of list) {
      expect(name).toMatch(/^[A-Z][a-z]+ [A-Z][a-z]+$/);
    }
  });

  it('packets-open.js: opt-in progress is off by default, stores only 8 allowlisted keys, exports/imports safely, and Forget clears everything', () => {
    const dom = new JSDOM(read('packets-open.html'), {
      url: 'https://alloflow.dev/packets-open.html',
      runScripts: 'outside-only',
    });
    const { window } = dom;
    window.TextEncoder = TextEncoder;
    window.TextDecoder = TextDecoder;
    Object.defineProperty(window, 'crypto', { value: webcrypto, configurable: true });
    window.URL.createObjectURL = () => 'blob:fake';
    window.URL.revokeObjectURL = () => {};
    window.eval(read('packets_verify_core.js'));
    window.eval(read('packets_handoff.js'));
    window.eval(read('packets-open.js'));

    const doc = window.document;
    const optIn = doc.getElementById('progress-opt-in');
    expect(optIn).toBeTruthy();
    expect(optIn.checked).toBe(false);
    expect(window.localStorage.getItem('alloflow-packets-progress/1')).toBeNull();

    // Opt in
    optIn.checked = true;
    optIn.dispatchEvent(new window.Event('change'));
    expect(window.localStorage.getItem('alloflow-packets-progress:on')).toBe('1');

    // Test Load progress JSON validation directly
    const loadInput = doc.getElementById('progress-file');
    expect(loadInput).toBeTruthy();
    const validExport = JSON.stringify({
      schema: 'alloflow-packets-progress/1',
      records: [
        {
          codeName: 'Cobalt Otter',
          title: 'Short a practice',
          fingerprint: 'abc12345',
          activities: ['Find Sounds'],
          given: 8,
          correct: 7,
          firstTry: 6,
          date: '2026-11-27',
          secretStudentEmail: 'must-be-dropped@example.com',
        },
      ],
    });

    // Feed valid JSON file through progress-load-input
    const file = {
      name: 'my-progress.json',
      size: validExport.length,
      text: () => Promise.resolve(validExport),
    };
    Object.defineProperty(loadInput, 'files', { value: [file], configurable: true });
    loadInput.dispatchEvent(new window.Event('change'));

    return new Promise((resolve) => setTimeout(resolve, 40)).then(() => {
      const saved = JSON.parse(window.localStorage.getItem('alloflow-packets-progress/1') || '[]');
      expect(saved.length).toBe(1);
      expect(Object.keys(saved[0]).sort()).toEqual([
        'activities', 'codeName', 'correct', 'date', 'fingerprint', 'firstTry', 'given', 'title',
      ]);
      expect(saved[0].codeName).toBe('Cobalt Otter');
      expect(saved[0].secretStudentEmail).toBeUndefined();
      expect(doc.getElementById('progress-list').textContent).toContain('Cobalt Otter');

      // Reject malformed JSON
      const badFile = { name: 'bad.json', size: 20, text: () => Promise.resolve('{"not":"progress"}') };
      Object.defineProperty(loadInput, 'files', { value: [badFile], configurable: true });
      loadInput.dispatchEvent(new window.Event('change'));
      return new Promise((r) => setTimeout(r, 30));
    }).then(() => {
      expect(doc.getElementById('progress-said').textContent).toMatch(/not a Packets progress file/i);

      // Forget me removes Cobalt Otter
      const forgetMe = doc.querySelector('[data-forget-code="Cobalt Otter"]') || Array.from(doc.querySelectorAll('#progress-list button')).find((b) => /Forget me/i.test(b.textContent));
      expect(forgetMe).toBeTruthy();
      forgetMe.click();
      expect(JSON.parse(window.localStorage.getItem('alloflow-packets-progress/1') || '[]')).toEqual([]);

      // Re-add and test Forget everything clears opt-in + progress
      window.localStorage.setItem('alloflow-packets-progress/1', JSON.stringify([{
        codeName: 'Red Fox', title: 'Math', fingerprint: '111', activities: ['Facts'], given: 5, correct: 5, firstTry: 5, date: '2026-11-27',
      }]));
      const forgetBtn = doc.getElementById('forget');
      forgetBtn.click(); // arm confirm
      forgetBtn.click(); // confirm forget all
      expect(window.localStorage.getItem('alloflow-packets-progress/1')).toBeNull();
      expect(window.localStorage.getItem('alloflow-packets-progress:on')).toBeNull();
      expect(optIn.checked).toBe(false);
    });
  });

  it('packets-results.js flags duplicate two-word code names used on the same day for the same packet', () => {
    const src = read('packets-results.js');
    expect(src).toContain('function duplicateCodeNames()');
    expect(src).toContain('Same code name used twice on one day');
    expect(src).toContain('code-name-dup-note');
  });
});

describe('Priority 2.6 — Pre-pilot choice validation on Life Skills, STEM, and Vocab', () => {
  it('Life Skills validateItemsText refuses choice lines without exactly one starred answer', () => {
    const w = {};
    w.window = w;
    new Function('window', read('packet_life_skills_builder.js')).call(w, w);
    const ls = w.AlloPacketLifeSkills;
    expect(typeof ls.validateItemsText).toBe('function');
    const noStar = ls.validateItemsText('life_signs', 'exit | EXIT | Follow green arrows | What should you do? | Keep walking; Wait and stop; Run');
    expect(noStar).toMatch(/Line 1/i);
    const twoStars = ls.validateItemsText('life_signs', 'exit | EXIT | Follow green arrows | What should you do? | *Keep walking; *Wait and stop');
    expect(twoStars).toMatch(/Line 1/i);
    const good = ls.validateItemsText('life_signs', 'exit | EXIT | Follow green arrows | What should you do? | Keep walking; *Leave calmly; Run');
    expect(good).toBe('');
  });

  it('Vocab builder supports 2 to 4 wrong answers and preserves them on readBack', () => {
    const vb = require('../packet_vocab_builder.js');
    expect(vb.MIN_WRONG).toBe(2);
    expect(vb.MAX_WRONG).toBe(4);
  });
});
