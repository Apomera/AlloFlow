// 2026-12-18: 3-Step Intervention Pathway Triage (packets_di_triage.js) mounted in Lesson Block & Week Planner.
import { afterEach, describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { TextDecoder, TextEncoder } from 'node:util';
import vm from 'node:vm';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const Triage = require('../packets_di_triage.js');
const LessonBlock = require('../packets_lesson_block.js');
const WeekPlanner = require('../packets_week_planner.js');

const read = (file) => readFileSync(file, 'utf8');
const opened = [];

afterEach(() => {
  while (opened.length) {
    try { opened.pop().close(); } catch (_) {}
  }
});

const ALL_14_DI_STUDIOS = [
  'chain', 'spelling', 'morphology', 'vocab', 'fluency', 'sentence',
  'math', 'place_value', 'number_line', 'area_model', 'time', 'word_problem', 'fractions', 'balance'
];

const ALL_10_CORE_CHECKS_MAKERS = [
  'sound_check', 'cat', 'maze', 'math_check', 'orf',
  'phonics', 'vocab_practice', 'read_along', 'choice', 'manipulatives'
];

function stripFragment(href) {
  return String(href || '').split('#')[0].split('?')[0];
}

describe('packets_di_triage.js decision tree invariants & coverage', () => {
  it('stays strictly CSP-safe and offline with zero innerHTML/eval/fetch/network calls', () => {
    const src = read('packets_di_triage.js');
    expect(src).toContain("connect-src 'none'");
    expect(src).not.toMatch(/\.innerHTML\b|\.outerHTML\b|insertAdjacentHTML\b|document\.write\b/);
    expect(src).not.toMatch(/\beval\s*\(|new\s+Function\b|\bfetch\s*\(|XMLHttpRequest/);
    expect(src).not.toMatch(/\.style\./);

    for (const file of ['packets-lesson-block.html', 'packets-week-planner.html']) {
      const html = read(file);
      expect(html, file + ' no inline style').not.toMatch(/\sstyle=/i);
      expect(html, file + ' no inline handler').not.toMatch(/\son[a-z]+=/i);
      expect(html, file + ' loads triage script').toContain('<script src="packets_di_triage.js" defer></script>');
    }
  });

  it('produces valid pathways for every (area, signal, intensity) combination with zero unknown keys or broken hrefs and covers all 14 DI studios + 10 core checks/makers', () => {
    const presetIds = new Set(LessonBlock.PRESETS.map((p) => p.id));
    const seenStudios = new Set();
    let comboCount = 0;

    expect(Triage.AREAS.map((a) => a.id)).toEqual([
      'reading-phonics', 'fluency-comp', 'vocab-writing', 'math'
    ]);
    expect(Triage.INTENSITIES.map((i) => i.id)).toEqual([
      'quick-10', 'block-20', 'week-5day'
    ]);

    for (const area of Triage.AREAS) {
      const areaSignals = Triage.getSignalsForArea(area.id);
      expect(areaSignals.length, area.id + ' signals').toBeGreaterThanOrEqual(2);

      for (const sig of areaSignals) {
        for (const inten of Triage.INTENSITIES) {
          comboCount += 1;
          const rec = Triage.recommendPathway(area.id, sig.id, inten.id, {
            learners: 'BlueFox, RedPanda',
            words: ''
          });

          expect(rec.scopeNote).toBe('Teacher judgment guide — not a diagnostic test.');
          expect(rec.title.length).toBeGreaterThan(5);
          expect(rec.why.length).toBeGreaterThan(15);
          expect(rec.contrastTip.length).toBeGreaterThan(15);
          expect(rec.steps.length).toBeGreaterThanOrEqual(2);
          expect(rec.weekDays).toHaveLength(5);

          // Every Lesson Block step key must exist in STUDIO_CATALOG (zero unknown keys)
          expect(LessonBlock.findUnknownStudioKeys(rec.steps), `${sig.id}/${inten.id}`).toEqual([]);
          for (const st of rec.steps) {
            expect(Object.prototype.hasOwnProperty.call(LessonBlock.STUDIO_CATALOG, st.studio), st.studio).toBe(true);
            const targetFile = stripFragment(LessonBlock.STUDIO_CATALOG[st.studio].href);
            expect(existsSync(targetFile), 'exists ' + targetFile).toBe(true);
            seenStudios.add(st.studio);
          }

          // Every Week Planner day token must resolve cleanly in STUDIO_MAP or block:<presetId>
          for (const tok of rec.weekDays) {
            const action = WeekPlanner.resolveCellAction(tok, ['BlueFox'], rec.suggestedWords);
            expect(action, `${sig.id}/${inten.id} day token ${tok}`).toBeTruthy();
            const targetFile = stripFragment(action.href);
            expect(existsSync(targetFile), 'exists ' + targetFile).toBe(true);
            if (tok.startsWith('block:')) {
              expect(presetIds.has(tok.slice(6)), 'preset ' + tok).toBe(true);
            } else {
              expect(Object.prototype.hasOwnProperty.call(WeekPlanner.STUDIO_MAP, tok), 'STUDIO_MAP ' + tok).toBe(true);
              seenStudios.add(tok);
            }
          }

          // firstStudio href must point to an existing local .html file
          expect(existsSync(stripFragment(rec.firstStudio.href)), rec.firstStudio.href).toBe(true);
        }
      }
    }

    expect(comboCount).toBe(Triage.SIGNALS.length * 3);
    for (const key of ALL_14_DI_STUDIOS) {
      expect(seenStudios.has(key), 'covers DI studio ' + key).toBe(true);
    }
    for (const key of ALL_10_CORE_CHECKS_MAKERS) {
      expect(seenStudios.has(key), 'covers core check/maker ' + key).toBe(true);
    }

    // Verify dynamic #learners= / #words= / rehearse= forwarding rules
    const chainRec = Triage.recommendPathway('reading-phonics', 'single-sound-swap', 'block-20', {
      learners: 'BlueFox, RedPanda',
      words: 'cap, cape'
    });
    expect(chainRec.firstStudio.href).toBe('packets-cat.html');
    const quickChain = Triage.recommendPathway('reading-phonics', 'single-sound-swap', 'quick-10', {
      learners: 'BlueFox, RedPanda',
      words: 'cap, cape'
    });
    expect(quickChain.firstStudio.href).toBe('packets-chain-teach.html#learners=BlueFox%2CRedPanda&words=cap%2Ccape');
    const fracRec = Triage.recommendPathway('math', 'fractions-compare', 'block-20', {
      learners: 'BlueFox, RedPanda',
      words: 'ignore'
    });
    expect(fracRec.firstStudio.href).toBe('packets-fraction-teach.html#learners=BlueFox%2CRedPanda');
  });
});

describe('End-to-end JSDOM triage mount in Lesson Block Runner', () => {
  it('stays collapsed by default, walks Area -> Signal -> 20-min Block -> Load into Lesson Block, preserves non-empty words, and auto-opens on #triage', () => {
    const html = read('packets-lesson-block.html');

    // Default collapsed check
    const domDefault = new JSDOM(html, { url: 'https://packets.test/packets-lesson-block.html', runScripts: 'outside-only' });
    opened.push(domDefault.window);
    domDefault.window.TextEncoder = TextEncoder;
    domDefault.window.TextDecoder = TextDecoder;
    const ctxDefault = domDefault.getInternalVMContext();
    for (const s of ['packets-page.js', 'packets_handoff.js', 'packets_di_triage.js', 'packets_lesson_block.js']) {
      vm.runInContext(read(s), ctxDefault, { filename: s });
    }
    expect(domDefault.window.document.getElementById('lb-triage-fold').open).toBe(false);

    // #triage auto-open + end-to-end click flow
    const dom = new JSDOM(html, { url: 'https://packets.test/packets-lesson-block.html#triage', runScripts: 'outside-only' });
    const w = dom.window;
    const d = w.document;
    opened.push(w);
    w.TextEncoder = TextEncoder;
    w.TextDecoder = TextDecoder;
    const ctx = dom.getInternalVMContext();
    for (const s of ['packets-page.js', 'packets_handoff.js', 'packets_di_triage.js', 'packets_lesson_block.js']) {
      vm.runInContext(read(s), ctx, { filename: s });
    }

    const fold = d.getElementById('lb-triage-fold');
    expect(fold.open).toBe(true);

    // Step 1 -> Area: Reading & sounds
    d.querySelector('#lb-triage-host [data-tr-area="reading-phonics"]').click();
    expect(d.activeElement?.className).toContain('tr-heading');
    // Back returns to Step 1
    d.querySelector('#lb-triage-host [data-tr-nav="back"]').click();
    expect(d.querySelector('#lb-triage-host [data-tr-area="reading-phonics"]').getAttribute('aria-pressed')).toBe('true');

    // Step 1 -> 2 -> 3 -> Result
    d.querySelector('#lb-triage-host [data-tr-area="reading-phonics"]').click();
    d.querySelector('#lb-triage-host [data-tr-signal="encoding-dictation"]').click();
    d.querySelector('#lb-triage-host [data-tr-intensity="block-20"]').click();

    const resultCard = d.querySelector('#lb-triage-host [data-tr-result="encoding-dictation"]');
    expect(resultCard).toBeTruthy();
    expect(resultCard.textContent).toContain('Teacher judgment guide — not a diagnostic test.');
    expect(resultCard.textContent).toContain('Direct Instruction contrast tip:');

    // Enter learner code names and verify dynamic Step 1 link picks up live words/learners
    d.getElementById('lb-learners').value = 'BlueFox, RedPanda';
    const openStep1 = d.querySelector('#lb-triage-host [data-tr-action="open-step1"]');
    openStep1.dispatchEvent(new w.Event('focus'));
    expect(openStep1.getAttribute('href')).toContain('packets-make.html#teach=1&rehearse=');

    // Click Load into my Lesson Block
    d.querySelector('#lb-triage-host [data-tr-action="apply-block"]').click();
    expect(d.getElementById('lb-preset').value).toBe('__custom__');
    expect(d.getElementById('lb-title').value).toBe('20-Min Spelling & Dictation Pathway');
    expect(d.getElementById('lb-words').value).toContain('ship');
    const loadedSteps = LessonBlock.parseStepLines(d.getElementById('lb-steps').value);
    expect(loadedSteps.length).toBe(4);
    expect(LessonBlock.findUnknownStudioKeys(loadedSteps)).toEqual([]);
    expect(d.querySelectorAll('#lb-steps-editor .lb-step-edit-row')).toHaveLength(4);
    expect(d.getElementById('lb-setup-status').textContent).toContain('20-Min Spelling & Dictation Pathway');

    // Non-empty #lb-words must NOT be overwritten when applying another literacy pathway
    d.getElementById('lb-words').value = 'customword, keepme';
    d.querySelector('#lb-triage-host [data-tr-action="apply-block"]').click();
    expect(d.getElementById('lb-words').value).toBe('customword, keepme');

    // Start over resets to Step 1
    d.querySelector('#lb-triage-host [data-tr-nav="reset"]').click();
    expect(d.querySelector('#lb-triage-host [data-tr-area="math"]')).toBeTruthy();
  });
});

describe('End-to-end JSDOM triage mount in Weekly Rotation Planner', () => {
  it('auto-opens on #triage, appends a valid Mon–Fri group row into #wk-rows and #wk-rows-editor, and enforces MAX_GROUPS = 6', () => {
    const html = read('packets-week-planner.html');

    // Default collapsed check
    const domDefault = new JSDOM(html, { url: 'https://packets.test/packets-week-planner.html', runScripts: 'outside-only' });
    opened.push(domDefault.window);
    const ctxDefault = domDefault.getInternalVMContext();
    for (const s of ['packets-page.js', 'packets_di_triage.js', 'packets_week_planner.js']) {
      vm.runInContext(read(s), ctxDefault, { filename: s });
    }
    expect(domDefault.window.document.getElementById('wk-triage-fold').open).toBe(false);

    // #triage auto-open + full flow
    const dom = new JSDOM(html, { url: 'https://packets.test/packets-week-planner.html#triage', runScripts: 'outside-only' });
    const w = dom.window;
    const d = w.document;
    opened.push(w);
    const ctx = dom.getInternalVMContext();
    for (const s of ['packets-page.js', 'packets_di_triage.js', 'packets_week_planner.js']) {
      vm.runInContext(read(s), ctx, { filename: s });
    }

    expect(d.getElementById('wk-triage-fold').open).toBe(true);
    const initialGroups = WeekPlanner.parseWeekRows(d.getElementById('wk-rows').value).length;

    // Optional live learner codes in Quick-Add are picked up by Step 1 link and appended group
    d.getElementById('wk-add-codes').value = 'TealWolf, SilverHawk';

    // Area: Math -> Signal: Fractions -> 5-day rotation
    d.querySelector('#wk-triage-host [data-tr-area="math"]').click();
    d.querySelector('#wk-triage-host [data-tr-signal="fractions-compare"]').click();
    d.querySelector('#wk-triage-host [data-tr-intensity="week-5day"]').click();

    const resultCard = d.querySelector('#wk-triage-host [data-tr-result="fractions-compare"]');
    expect(resultCard.textContent).toContain('Mon–Fri rotation');
    const step1 = d.querySelector('#wk-triage-host [data-tr-action="open-step1"]');
    expect(step1.getAttribute('href')).toBe('packets-fraction-teach.html#learners=TealWolf%2CSilverHawk');

    // Add Mon-Fri group
    const applyBtn = d.querySelector('#wk-triage-host [data-tr-action="apply-week"]');
    applyBtn.click();

    let groups = WeekPlanner.parseWeekRows(d.getElementById('wk-rows').value);
    expect(groups).toHaveLength(initialGroups + 1);
    const added = groups[groups.length - 1];
    expect(added.label).toBe('Triage · Fractions');
    expect(added.learners).toEqual(['TealWolf', 'SilverHawk']);
    expect(added.days).toEqual(['fractions', 'manipulatives', 'number_line', 'fractions', 'block:fractions_mastery_20']);
    expect(d.querySelectorAll('#wk-rows-editor .wk-group-edit-card')).toHaveLength(initialGroups + 1);
    expect(d.getElementById('wk-status').textContent).toContain('Triage · Fractions');

    // Fill to MAX_GROUPS = 6 and verify refusal message on 7th
    while (WeekPlanner.parseWeekRows(d.getElementById('wk-rows').value).length < 6) {
      applyBtn.click();
    }
    expect(d.querySelectorAll('#wk-rows-editor .wk-group-edit-card')).toHaveLength(6);
    applyBtn.click();
    expect(d.querySelectorAll('#wk-rows-editor .wk-group-edit-card')).toHaveLength(6);
    expect(d.getElementById('wk-status').textContent).toContain('maximum 6 small groups');
    expect(d.querySelector('#wk-triage-host .tr-status').textContent).toContain('maximum limit');
  });
});
