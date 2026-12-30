// @vitest-environment jsdom
import { afterEach, describe, it, expect, vi } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');

require(path.join(ROOT, 'word_sounds_take_home_loader.js'));
const loader = globalThis.AlloWordSoundsTakeHome;
const adapters = require(path.join(ROOT, 'packet_sort_write_adapters.js'));
const choiceBuilder = require(path.join(ROOT, 'packet_choice_builder.js'));
const PC = require(path.join(ROOT, 'packet_check_builder.js'));
const RR = require(path.join(ROOT, 'packets_results_reader.js'));
const SR = require(path.join(ROOT, 'packet_symbol_runner_builder.js'));
const verifyCore = require(path.join(ROOT, 'packets_verify_core.js'));

afterEach(() => {
  vi.useRealTimers();
});

function loadLiteracyBanks() {
  const ctx = { window: {} };
  vm.runInNewContext(read('psychometric_literacy_probes.js'), ctx, { filename: 'psychometric_literacy_probes.js' });
  const probesMod = require(path.join(ROOT, 'psychometric_probes.js'));
  return {
    NWF_PROBE_BANKS: ctx.window.NWF_PROBE_BANKS,
    LNF_PROBE_BANKS: ctx.window.LNF_PROBE_BANKS,
    RAN_PROBE_BANKS: ctx.window.RAN_PROBE_BANKS,
    ORF_SCREENING_PASSAGES: probesMod.ORF_SCREENING_PASSAGES,
  };
}

function bootPacket(html) {
  const saved = [];
  const dom = new JSDOM(html, {
    url: 'https://packets.local/student.html',
    runScripts: 'dangerously',
    pretendToBeVisual: true,
    beforeParse(win) {
      let nextUrl = 1;
      const blobs = new Map();
      win.URL.createObjectURL = (blob) => {
        const u = 'blob:test-' + (nextUrl++);
        blobs.set(u, blob);
        return u;
      };
      win.URL.revokeObjectURL = () => {};
      win.print = () => {};
      const origClick = win.HTMLAnchorElement.prototype.click;
      win.HTMLAnchorElement.prototype.click = function () {
        const dl = this.getAttribute('download');
        const href = this.getAttribute('href');
        if (dl && href && blobs.has(href)) {
          saved.push({ name: dl, blob: blobs.get(href) });
          return;
        }
        return origClick.apply(this, arguments);
      };
    },
  });
  const doc = dom.window.document;
  return {
    dom,
    win: dom.window,
    doc,
    saved,
    async readSaved(ext) {
      const hit = saved.filter((s) => s.name.endsWith(ext)).pop();
      if (!hit) return null;
      return { name: hit.name, text: await hit.blob.text() };
    },
    start(learner = 'BlueHeron7') {
      const inp = doc.getElementById('learner-name');
      if (inp) inp.value = learner;
      const btn = doc.querySelector('button.primary');
      if (!btn) throw new Error('Start button not found');
      btn.click();
    },
  };
}

function advanceTime(win, initialMs = 500) {
  const origNow = win.Date.now.bind(win.Date);
  const origPerf = win.performance.now.bind(win.performance);
  let shift = initialMs;
  win.Date.now = () => origNow() + shift;
  win.performance.now = () => origPerf() + shift;
  return { bump(ms = 500) { shift += ms; } };
}

function sampleChoiceBoardItem(svgIcon) {
  return {
    id: 'cb-01',
    word: 'Water cycle choice board',
    goal: 'Show how water moves through the water cycle.',
    prompt: 'Pick one pathway to show what you know.',
    pathways: [
      {
        id: 'sort_path',
        title: 'Sort phases',
        summary: 'Place each example into its state.',
        kind: 'concept_sort',
        data: {
          prompt: 'Sort each card.',
          hint: 'Think about whether it flows or keeps its shape.',
          categories: [
            { id: 'solid', label: 'Solid', icon: svgIcon || undefined },
            { id: 'liquid', label: 'Liquid' },
          ],
          cards: [
            { id: 'c1', text: 'Ice cube', category: 'solid', icon: svgIcon || undefined },
            { id: 'c2', text: 'Rain drop', category: 'liquid' },
            { id: 'c3', text: 'Snowball', category: 'solid' },
            { id: 'c4', text: 'River', category: 'liquid' },
          ],
        },
      },
      {
        id: 'seq_path',
        title: 'Order cycle',
        summary: 'Put the water cycle steps in order.',
        kind: 'sequence_order',
        data: {
          prompt: 'Put steps in order.',
          hint: 'Start with the sun warming water.',
          steps: [
            { id: 's1', text: 'Evaporation', order: 1 },
            { id: 's2', text: 'Condensation', order: 2 },
            { id: 's3', text: 'Precipitation', order: 3 },
          ],
        },
      },
      {
        id: 'cloze_path',
        title: 'Fill blanks',
        summary: 'Complete each science sentence.',
        kind: 'cloze_short',
        data: {
          passageTitle: 'Moving Water',
          passage: 'Water vapor rises into cool air and falls back as rain.',
          hint: 'Use the water cycle terms from class.',
          questions: [
            { id: 'q1', prompt: 'Water vapor cools to form a ____.', answers: ['cloud', 'clouds'] },
            { id: 'q2', prompt: 'Rain falling is called ____.', answers: ['precipitation'] },
          ],
        },
      },
      {
        id: 'write_path',
        title: 'Write summary',
        summary: 'Write a short explanation.',
        kind: 'tiered_writing',
        data: {
          prompt: 'Explain the water cycle.',
          minWords: 12,
          defaultLevel: 'independent',
          frames: ['First, ___ happens.'],
          starters: ['Water moves when...'],
          wordBank: ['evaporation', 'clouds'],
        },
      },
    ],
  };
}

describe('1. Choice Board Check Integrity & Sort/Write UX', () => {
  it('strips sub-pathway answer keys in prepareChoiceBoardCheck and grades responses genuinely in scoreChoiceBoard', () => {
    const cbAdapter = adapters.ADAPTERS.choice_board;
    const raw = sampleChoiceBoardItem();
    const prepared = cbAdapter.prepare(raw);
    expect(prepared.item).toBeTruthy();
    expect(prepared.checkKey).toBeTruthy();
    expect(prepared.item.answer).toBe(JSON.stringify(prepared.checkKey));

    // Verify sub-pathway keys and hints are stripped from student item
    const sortP = prepared.item.pathways.find((p) => p.kind === 'concept_sort');
    expect(sortP.data.hint).toBeUndefined();
    sortP.data.cards.forEach((c) => expect(c.category).toBeUndefined());

    const seqP = prepared.item.pathways.find((p) => p.kind === 'sequence_order');
    expect(seqP.data.hint).toBeUndefined();
    seqP.data.steps.forEach((s) => expect(s.order).toBeUndefined());

    const clozeP = prepared.item.pathways.find((p) => p.kind === 'cloze_short');
    expect(clozeP.data.hint).toBeUndefined();
    clozeP.data.questions.forEach((q) => expect(q.answers).toBeUndefined());

    // Arbitrary 'mod:...' strings MUST NOT pass anymore!
    // Check-mode cards/steps use opaque FNV-1a IDs (never raw sequential c1..c4 or s1..s3)
    const keyJson = JSON.stringify(prepared.checkKey);
    expect(sortP.data.cards.every((c) => /^k[a-z0-9]{3,6}$/.test(c.id))).toBe(true);
    expect(seqP.data.steps.every((s) => /^k[a-z0-9]{3,6}$/.test(s.id))).toBe(true);
    const idByCard = Object.fromEntries(sortP.data.cards.map((c) => [c.text, c.id]));
    const rightSort = raw.pathways[0].data.cards
      .map((c) => `${idByCard[c.text]}=${c.category}`)
      .sort((a, b) => a.localeCompare(b))
      .join(';');
    const wrongSort = raw.pathways[0].data.cards
      .map((c) => `${idByCard[c.text]}=${c.category === 'solid' ? 'liquid' : 'solid'}`)
      .sort((a, b) => a.localeCompare(b))
      .join(';');
    const idByStep = Object.fromEntries(seqP.data.steps.map((s) => [s.text, s.id]));
    const rightSeq = raw.pathways[1].data.steps.map((s) => idByStep[s.text]).join(',');
    const wrongSeq = raw.pathways[1].data.steps.slice().reverse().map((s) => idByStep[s.text]).join(',');

    expect(cbAdapter.score(prepared.item, keyJson, 'mod:anything').correct).toBe(false);
    expect(cbAdapter.score(prepared.item, keyJson, `mod:concept_sort | ${wrongSort}`).correct).toBe(false);
    expect(cbAdapter.score(prepared.item, keyJson, `mod:concept_sort | ${rightSort}`).correct).toBe(true);

    expect(cbAdapter.score(prepared.item, keyJson, `mod:sequence_order | ${wrongSeq}`).correct).toBe(false);
    expect(cbAdapter.score(prepared.item, keyJson, `mod:sequence_order | ${rightSeq}`).correct).toBe(true);

    expect(cbAdapter.score(prepared.item, keyJson, 'mod:cloze_short | ["wrong","nope"]').correct).toBe(false);
    expect(cbAdapter.score(prepared.item, keyJson, 'mod:cloze_short | ["clouds","precipitation"]').correct).toBe(true);

    // Also test a Choice Board with tiered_writing included in its 3 pathways
    const withWrite = sampleChoiceBoardItem();
    withWrite.pathways = [withWrite.pathways[0], withWrite.pathways[1], withWrite.pathways[3]];
    const prepWrite = cbAdapter.prepare(withWrite);
    const writeKeyJson = JSON.stringify(prepWrite.checkKey);
    expect(cbAdapter.score(prepWrite.item, writeKeyJson, 'mod:tiered_writing |    ').correct).toBe(false);
    expect(cbAdapter.score(prepWrite.item, writeKeyJson, 'mod:tiered_writing | L3 6w: Water evaporates and forms clouds.').correct).toBe(true);
  });

  it('seals Choice Board Check packets with zero leaked answer keys and suppresses right/wrong badges in Check mode', () => {
    const probeLesson = choiceBuilder.lessonFromChoice({
      adapters,
      activity: 'choice_board',
      mode: 'practice',
      title: 'Water Cycle Choice Check',
      items: [sampleChoiceBoardItem()],
    });
    probeLesson.mode = 'probe';
    probeLesson.form = 'Form A';
    probeLesson.timeLimitS = null;
    probeLesson.check = {
      measure: 'choice_board',
      scoreUnit: 'items_correct',
      allowSkip: true,
      scoringVersion: 1,
      formVersion: 1,
    };
    const built = choiceBuilder.buildChoicePacket({
      loader,
      adapters,
      lesson: probeLesson,
    });
    const report = verifyCore.verifyPacket(built.html);
    expect(report.result).toBe('closed');
    expect(report.counts.look).toBe(0);
    expect(report.counts.notExpected).toBe(0);

    // Ensure sealed lesson JSON has no plaintext category, order, or answers
    const lessonMatch = /var lesson=(\{[\s\S]*?\});\nvar labels=/.exec(built.html);
    expect(lessonMatch).toBeTruthy();
    const embeddedLesson = JSON.parse(lessonMatch[1]);
    const cbItem = embeddedLesson.blocks[0].items[0];
    expect(cbItem.answer).toBeUndefined();
    const sortData = cbItem.pathways[0].data;
    expect(sortData.hint).toBeUndefined();
    expect(sortData.cards.some((c) => Object.prototype.hasOwnProperty.call(c, 'category'))).toBe(false);
    const seqData = cbItem.pathways[1].data;
    expect(seqData.hint).toBeUndefined();
    expect(seqData.steps.some((s) => Object.prototype.hasOwnProperty.call(s, 'order'))).toBe(false);
    const clozeData = cbItem.pathways[2].data;
    expect(clozeData.hint).toBeUndefined();
    expect(clozeData.questions.some((q) => Object.prototype.hasOwnProperty.call(q, 'answers'))).toBe(false);

    // Boot Check packet and verify wrong sort gets NO right/wrong badge
    const app = bootPacket(built.html);
    advanceTime(app.win, 600);
    app.start('Raven3');
    const readyBtn = app.doc.querySelector('button.primary');
    if (readyBtn && /begin|start/i.test(readyBtn.textContent)) readyBtn.click();

    const sortBtn = app.doc.querySelector('[data-cb-pick="concept_sort"]');
    expect(sortBtn).toBeTruthy();
    sortBtn.click();
    // Place every card into 'liquid' (wrong for c1 & c3)
    const cards = [...app.doc.querySelectorAll('[data-cs-card-btn]')];
    const liquidPlace = app.doc.querySelector('[data-cs-place="liquid"]');
    cards.forEach((c) => {
      c.click();
      liquidPlace.click();
    });
    const checkBtn = app.doc.querySelector('[data-cs-check]');
    expect(checkBtn).toBeTruthy();
    checkBtn.click();
    // No right/wrong badges leaked on cards in Check mode
    expect(app.doc.querySelectorAll('.cs-card.is-right, .cs-card.is-wrong')).toHaveLength(0);
    app.dom.window.close();
  });

  it('supports 1-4 quick-place and Esc deselect in concept_sort, sequence_order aria-labels/announcements, Practice hints, and cursor-safe writing up to 600 chars', async () => {
    // 1) Practice Choice Board: hints render + sequence_order aria-labels & announcements
    const practiceBuilt = choiceBuilder.buildChoicePacket({
      loader,
      adapters,
      activity: 'choice_board',
      mode: 'practice',
      title: 'Water Cycle Practice',
      items: [sampleChoiceBoardItem()],
    });
    const app = bootPacket(practiceBuilt.html);
    app.start('Wren2');
    app.doc.querySelector('[data-cb-pick="sequence_order"]').click();

    const hintBtn = app.doc.querySelector('[data-cb-hint-btn]');
    const hintText = app.doc.querySelector('[data-cb-hint]');
    expect(hintBtn).toBeTruthy();
    expect(hintText.hidden).toBe(true);
    hintBtn.click();
    expect(hintText.hidden).toBe(false);
    expect(hintText.textContent).toContain('sun warming water');

    const upBtns = [...app.doc.querySelectorAll('[data-sq-up]')];
    const downBtns = [...app.doc.querySelectorAll('[data-sq-down]')];
    expect(upBtns[0].getAttribute('aria-label')).toMatch(/^Move .+ up$/);
    expect(downBtns[0].getAttribute('aria-label')).toMatch(/^Move .+ down$/);
    downBtns[0].click();
    await new Promise((r) => setTimeout(r, 40));
    const liveAll = [...app.doc.querySelectorAll('[aria-live="polite"], [role="status"]')].map((n) => n.textContent).join(' ');
    expect(liveAll).toMatch(/moved to position 2 of 3/i);
    app.dom.window.close();

    // 2) Concept Sort: 1-4 quick-place + Esc deselect
    const sortBuilt = choiceBuilder.buildChoicePacket({
      loader,
      adapters,
      activity: 'concept_sort',
      mode: 'practice',
      title: 'States Sort',
      items: [sampleChoiceBoardItem().pathways[0].data],
    });
    const sortApp = bootPacket(sortBuilt.html);
    sortApp.start('Fox9');
    const firstCard = sortApp.doc.querySelector('[data-cs-card-btn]');
    const firstCardId = firstCard.getAttribute('data-cs-card-btn');
    const firstCardLabel = firstCard.textContent.trim();
    firstCard.click();
    expect(sortApp.doc.querySelector(`[data-cs-card-btn="${firstCardId}"]`).getAttribute('aria-pressed')).toBe('true');
    // Escape deselects
    sortApp.doc.dispatchEvent(new sortApp.win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(sortApp.doc.querySelector(`[data-cs-card-btn="${firstCardId}"]`).getAttribute('aria-pressed')).toBe('false');
    // Select again and press '1' to quick-place in category 1 (Solid)
    sortApp.doc.querySelector(`[data-cs-card-btn="${firstCardId}"]`).click();
    sortApp.doc.dispatchEvent(new sortApp.win.KeyboardEvent('keydown', { key: '1', bubbles: true }));
    expect(sortApp.doc.querySelector('[data-cs-bin="solid"]').textContent).toContain(firstCardLabel);
    sortApp.dom.window.close();

    // 3) Tiered Writing: word-bank inserts at cursor without wiping typed text, and results preserve > 80 chars (up to 600)
    const writeBuilt = choiceBuilder.buildChoicePacket({
      loader,
      adapters,
      activity: 'tiered_writing',
      mode: 'practice',
      title: 'Water Essay',
      items: [{
        prompt: 'Write about water.',
        minWords: 5,
        defaultLevel: 'frames',
        frames: ['First, ___ happens.'],
        starters: ['Water moves when...'],
        wordBank: ['evaporation', 'condensation'],
      }],
    });
    const wApp = bootPacket(writeBuilt.html);
    wApp.start('Owl5');
    // Verify word-bank tap inserts at cursor in frame blank without wiping existing typed text
    const blank0 = wApp.doc.querySelector('[data-tw-blank="0"]');
    expect(blank0).toBeTruthy();
    blank0.value = 'warm  rises';
    blank0.focus();
    blank0.setSelectionRange(5, 5);
    const bankChip = [...wApp.doc.querySelectorAll('.tw-chips button')].find((b) => b.textContent.trim() === 'evaporation');
    expect(bankChip).toBeTruthy();
    bankChip.click();
    expect(blank0.value).toContain('warm');
    expect(blank0.value).toContain('evaporation');
    expect(blank0.value).toContain('rises');

    // Switch to independent level and submit a >150-char essay to verify >80-char preservation up to 600 chars
    wApp.doc.querySelector('[data-tw-level="independent"]').click();
    const ta = wApp.doc.querySelector('[data-tw-editor]');
    expect(ta).toBeTruthy();
    ta.value = 'The sun warms ocean water and causes evaporation which rises into the cool air and forms clouds that later bring steady rain across valleys and rivers for plants and animals.';
    ta.dispatchEvent(new wApp.win.Event('input', { bubbles: true }));
    expect(ta.value.length).toBeGreaterThan(150);

    wApp.doc.querySelector('[data-tw-submit]').click();
    const nextBtn = wApp.doc.querySelector('button.primary');
    if (nextBtn) nextBtn.click();
    const moreBtn = [...wApp.doc.querySelectorAll('summary, button')].find((b) => /more|grown|json|results/i.test(b.textContent));
    if (moreBtn) moreBtn.click();
    const saveJsonBtn = [...wApp.doc.querySelectorAll('button')].find((b) => /json/i.test(b.textContent));
    if (saveJsonBtn) {
      saveJsonBtn.click();
      const saved = await wApp.readSaved('.json');
      expect(saved).toBeTruthy();
      const parsed = JSON.parse(saved.text);
      const resp = String(parsed.items[0].responses[0] || '');
      expect(resp.length).toBeGreaterThan(120);
      expect(resp).toContain('evaporation');
    }
    wApp.dom.window.close();
  });

  it('preserves Choice Board sub-pathway hint, passageTitle, icon, and minWords across packets-choice.js edits and reopen', () => {
    const html = read('packets-choice.html');
    const dom = new JSDOM(html, {
      url: 'https://packets.local/packets-choice.html',
      runScripts: 'outside-only',
    });
    const w = dom.window;
    for (const s of w.document.querySelectorAll('script[src]')) {
      w.eval(read(s.getAttribute('src')));
    }
    w.document.dispatchEvent(new w.Event('DOMContentLoaded', { bubbles: true }));

    const svgIcon = 'data:image/svg+xml;base64,' + Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><circle cx="5" cy="5" r="4"/></svg>').toString('base64');
    const richItem = sampleChoiceBoardItem(svgIcon);
    // Keep 3 pathways (max per Choice Board): concept_sort (with icon+hint), sequence_order (with hint), tiered_writing (with passageTitle+minWords)
    richItem.pathways = [richItem.pathways[0], richItem.pathways[1], richItem.pathways[3]];
    richItem.pathways[2].data.passageTitle = 'Moving Water Passage';
    richItem.pathways[2].data.passage = 'Water evaporates, condenses, and falls as rain.';
    const built = choiceBuilder.buildChoicePacket({
      loader,
      adapters,
      activity: 'choice_board',
      mode: 'practice',
      title: 'Rich Roundtrip Board',
      items: [richItem],
    });

    const fileInput = w.document.getElementById('reopen-file');
    expect(fileInput).toBeTruthy();
    const origFR = w.FileReader;
    const htmlBytes = Buffer.from(built.html, 'utf8');
    const htmlBuf = htmlBytes.buffer.slice(htmlBytes.byteOffset, htmlBytes.byteOffset + htmlBytes.byteLength);
    w.FileReader = class {
      readAsArrayBuffer() {
        this.result = htmlBuf;
        if (typeof this.onload === 'function') this.onload();
      }
    };
    Object.defineProperty(fileInput, 'files', { value: [{ name: 'rich.html', size: built.html.length }], configurable: true });
    fileInput.dispatchEvent(new w.Event('change', { bubbles: true }));
    w.FileReader = origFR;

    // Trigger an edit on title so remember() saves current maker state
    const titleEl = w.document.getElementById('f-title');
    titleEl.value = 'Rich Roundtrip Board Edited';
    titleEl.dispatchEvent(new w.Event('input', { bubbles: true }));

    const savedState = JSON.parse(w.localStorage.getItem('alloflow-packets-choice/1'));
    expect(savedState).toBeTruthy();
    expect(savedState.choice.sort.hint).toBe('Think about whether it flows or keeps its shape.');
    expect(savedState.choice.sort.catIcons.solid).toBe(svgIcon);
    expect(savedState.choice.sort.cardIcons['ice cube']).toBe(svgIcon);
    expect(savedState.choice.seq.hint).toBe('Start with the sun warming water.');
    expect(savedState.choice.write.passageTitle).toBe('Moving Water Passage');
    expect(savedState.choice.write.minWords).toBe(12);
    w.close();
  });
});

describe('2. Literacy CBM Partial CLS/WWR, Timer Cue, Undo, Hesitation, Export & Less-Core Math Checks', () => {
  const banks = loadLiteracyBanks();

  it('scores NWF Partial CLS + WWR, tracks missedItems, and exports integrity-valid Results JSON', async () => {
    const nwf = PC.getLiteracyCbmFormData({ kind: 'NWF', grade: 'K', form: 'A', banks });
    const scored = PC.scoreLiteracyCbmTapState({
      kind: 'NWF',
      items: nwf.items,
      missedMap: {
        0: { type: 'missed', clsMissed: 1, wwr: false }, // 2/3 CLS
        1: 'wwr',                                        // 3/3 CLS + 1 WWR
        2: { type: 'missed', clsMissed: 3, wwr: false }, // 0/3 CLS (whole word missed)
        3: { type: 'wwr', clsMissed: 0, wwr: true },     // 3/3 CLS + 1 WWR
      },
      lastAttemptedIndex: 4, // 5 words * 3 CLS = 15 CLS attempted
      elapsedSec: 60,
    });
    expect(scored.attempted).toBe(15);
    expect(scored.errors).toBe(4); // 1 + 3
    expect(scored.correct).toBe(11);
    expect(scored.wwr).toBe(2);
    expect(scored.missedItems).toHaveLength(2);
    expect(scored.missedItems[0]).toMatchObject({ index: 0, item: nwf.items[0].word, type: 'missed', clsMissed: 1, clsPossible: 3 });
    expect(scored.missedItems[1]).toMatchObject({ index: 2, item: nwf.items[2].word, type: 'missed', clsMissed: 3, clsPossible: 3 });

    const jsonRes = PC.buildLiteracyCbmResultJson({
      kind: 'NWF',
      grade: 'K',
      form: 'A',
      learner: 'Cedar4',
      attempted: scored.attempted,
      errors: scored.errors,
      elapsedSec: 60,
      wwr: scored.wwr,
      missedItems: scored.missedItems,
      date: '2026-11-27',
      banks,
    });
    expect(jsonRes.summary.wwr).toBe(2);
    expect(jsonRes.summary.missedItemsCount).toBe(2);
    expect(jsonRes.result.missedItems).toHaveLength(2);
    expect(jsonRes.result.items[0].supports.wwr).toBe(2);
    expect(jsonRes.result.items[0].missedItems).toHaveLength(2);

    // Must verify integrity === 'ok' in packets_results_reader.js!
    const checked = await RR.read(jsonRes.json, { name: jsonRes.filename });
    expect(checked.ok).toBe(true);
    expect(checked.sessions).toHaveLength(1);
    expect(checked.sessions[0].integrity).toBe('ok');
  });

  it('wires NWF Partial CLS/WWR modes, Undo, 60s timer alert + chime + auto-last, and ORF 3s hesitation nudge in packets-check.html', () => {
    vi.useFakeTimers();
    const html = read('packets-check.html');
    // Static guards include the shared studio helpers and five main children.
    expect(html).not.toMatch(/\sstyle\s*=/i);
    expect(html).not.toMatch(/https?:\/\//i);
    const dom = new JSDOM(html, {
      url: 'https://packets.local/packets-check.html',
      runScripts: 'outside-only',
      pretendToBeVisual: true,
    });
    const w = dom.window;
    const doc = w.document;
    expect(doc.querySelectorAll('main .wrap > section, main .wrap > details')).toHaveLength(5);
    expect(doc.querySelectorAll('script[src]')).toHaveLength(15);
    expect(doc.querySelectorAll('script[src="packets_studio_helpers.js"]')).toHaveLength(1);

    let chimeCount = 0;
    w.AudioContext = class {
      constructor() { this.currentTime = 0; this.destination = {}; }
      createOscillator() {
        return {
          type: '',
          frequency: { setValueAtTime() {} },
          connect() {},
          start() { chimeCount++; },
          stop() {},
        };
      }
      createGain() {
        return {
          gain: { setValueAtTime() {}, exponentialRampToValueAtTime() {} },
          connect() {},
        };
      }
    };
    for (const s of doc.querySelectorAll('script[src]')) {
      w.eval(read(s.getAttribute('src')));
    }

    // Live Tap-to-Score panel initializes automatically on NWF
    const modeBtns = [...doc.querySelectorAll('#lit-cbm-mode-bar button')];
    expect(modeBtns.map((b) => b.textContent)).toEqual(['Whole Word Missed', 'Partial CLS', 'WWR', 'Set Last Item']);

    // Switch to Partial CLS and tap word 0 twice -> cycles 1 missed -> 2 missed
    modeBtns[1].click();
    const tile0 = doc.querySelector('#lit-cbm-live-grid button[data-lit-idx="0"]');
    expect(tile0).toBeTruthy();
    tile0.click();
    expect(doc.querySelector('#lit-cbm-live-grid button[data-lit-idx="0"]').textContent).toContain('-1 CLS');
    doc.querySelector('#lit-cbm-live-grid button[data-lit-idx="0"]').click();
    expect(doc.querySelector('#lit-cbm-live-grid button[data-lit-idx="0"]').textContent).toContain('-2 CLS');

    // Undo button reverts back to -1 CLS
    const undoBtn = doc.getElementById('lit-cbm-undo');
    expect(undoBtn.disabled).toBe(false);
    undoBtn.click();
    expect(doc.querySelector('#lit-cbm-live-grid button[data-lit-idx="0"]').textContent).toContain('-1 CLS');

    // WWR mode toggle marks tile 1 as WWR; mark tile 4 as Last Item so WWR & CLS count
    doc.querySelectorAll('#lit-cbm-mode-bar button')[2].click();
    doc.querySelector('#lit-cbm-live-grid button[data-lit-idx="1"]').click();
    expect(doc.querySelector('#lit-cbm-live-grid button[data-lit-idx="1"]').textContent).toContain('WWR');
    doc.querySelectorAll('#lit-cbm-mode-bar button')[3].click();
    doc.querySelector('#lit-cbm-live-grid button[data-lit-idx="4"]').click();
    expect(doc.getElementById('lit-cbm-live-summary').textContent).toContain('1 WWR');

    // Start 60s timer -> expire -> alert visible, chime played, mode auto-switches to 'last'
    doc.getElementById('lit-cbm-timer-start').click();
    vi.advanceTimersByTime(60000);
    const alertEl = doc.getElementById('lit-cbm-timer-alert');
    expect(alertEl.hidden).toBe(false);
    expect(alertEl.getAttribute('aria-live')).toBe('assertive');
    expect(chimeCount).toBeGreaterThan(0);
    expect(doc.querySelectorAll('#lit-cbm-mode-bar button')[3].getAttribute('aria-pressed')).toBe('true');

    // Switch to ORF and verify 3-second hesitation nudge appears and clears on tap
    const kindSel = doc.getElementById('f-lit-kind');
    kindSel.value = 'ORF';
    kindSel.dispatchEvent(new w.Event('change', { bubbles: true }));
    doc.getElementById('lit-cbm-timer-start').click();
    const hesEl = doc.getElementById('lit-cbm-hesitation');
    expect(hesEl.hidden).toBe(true);
    vi.advanceTimersByTime(3000);
    expect(hesEl.hidden).toBe(false);
    expect(hesEl.textContent).toMatch(/3 seconds/i);
    // Tapping a word resets hesitation nudge
    doc.querySelector('#lit-cbm-live-grid button[data-lit-idx="0"]').click();
    expect(hesEl.hidden).toBe(true);

    w.close();
  });

  it('parses custom Missing Number and Quantity Discrimination lines, exposes allowRemainders, and avoids sample collisions with dynamic sampleFor', async () => {
    // 1) Custom Missing Number
    const mnParsed = PC.parseProblems('4 + __ = 10\n___ + 6 = 14\n12 - __ = 5\n__ - 3 = 7');
    expect(mnParsed).toHaveLength(4);
    expect(mnParsed.map((p) => p.answer)).toEqual([6, 8, 7, 10]);
    const mnLesson = PC.lessonFromMathProblems({ problems: mnParsed, title: 'Custom MN' });
    expect(mnLesson.blocks[0].activity).toBe('missing_number');
    expect(mnLesson.blocks[0].items.filter((it) => it.practice)).toHaveLength(1);
    const mnBuilt = PC.buildCheckPacket({ loader, lesson: mnLesson });
    expect(verifyCore.verifyPacket(mnBuilt.html).result).toBe('closed');

    // 2) Custom Quantity Discrimination
    const qdParsed = PC.parseProblems('38 vs 83\n12 vs 9\n55 or 45\n2 vs 5');
    expect(qdParsed).toHaveLength(4);
    expect(qdParsed[0]).toMatchObject({ left: 38, right: 83 });
    const qdLesson = PC.lessonFromMathProblems({ problems: qdParsed, title: 'Custom QD' });
    expect(qdLesson.blocks[0].activity).toBe('quantity_discrimination');
    const qdSamples = qdLesson.blocks[0].items.filter((it) => it.practice);
    expect(qdSamples).toHaveLength(2);
    // Because '2 vs 5' is in scored problems, dynamic sampleFor MUST NOT collide with 2 vs 5!
    const scoredPairs = new Set(qdLesson.blocks[0].items.filter((it) => !it.practice).map((it) => it.left + ':' + it.right));
    qdSamples.forEach((s) => expect(scoredPairs.has(s.left + ':' + s.right)).toBe(false));
    const qdBuilt = PC.buildCheckPacket({ loader, lesson: qdLesson });
    expect(verifyCore.verifyPacket(qdBuilt.html).result).toBe('closed');

    // 3) Dynamic sampleFor on Missing Number avoids colliding with '2 + __ = 3'
    const mnCollision = PC.sampleFor([{ display: '2 + __ = 3', answer: 1 }], 'missing_number');
    expect(mnCollision).toBeTruthy();
    expect(mnCollision.display).not.toBe('2 + __ = 3');

    // 4) allowRemainders toggle in packets-check.html without stripping error guidance
    const dom = new JSDOM(read('packets-check.html'), {
      url: 'https://packets.local/packets-check.html',
      runScripts: 'outside-only',
      pretendToBeVisual: true,
    });
    const w = dom.window;
    for (const s of w.document.querySelectorAll('script[src]')) {
      w.eval(read(s.getAttribute('src')));
    }
    w.document.dispatchEvent(new w.Event('DOMContentLoaded', { bubbles: true }));
    const ownRadio = w.document.querySelector('input[type="radio"][value="own"]');
    expect(ownRadio).toBeTruthy();
    ownRadio.checked = true;
    ownRadio.dispatchEvent(new w.Event('change', { bubbles: true }));
    const next1 = w.document.getElementById('next-1');
    if (next1) next1.click();
    const ta = w.document.getElementById('f-problems');
    ta.value = '7 / 2\n8 / 2\n9 / 3\n10 / 2';
    ta.dispatchEvent(new w.Event('input', { bubbles: true }));
    await new Promise((r) => setTimeout(r, 280));
    expect(w.document.getElementById('own-list').textContent).toContain('allow remainders');
    const remBox = w.document.getElementById('f-remainders');
    expect(remBox).toBeTruthy();
    remBox.checked = true;
    remBox.dispatchEvent(new w.Event('change', { bubbles: true }));
    expect(w.document.getElementById('own-list').textContent).not.toContain('remainder');
    w.close();
  });
});

describe('3. Symbol Runner Custom Math Decks, Audio Missing-Banner Fix & viewMode Export', () => {
  it('parses custom prompt|answer math decks, builds/verifies offline packets, and round-trips through readBack', () => {
    const rawDeck = '6 + 4|10\n8 - 3|5\n3 × 4|12\n12 / 3|4\n6 + ? = 10|4';
    const parsed = SR.parseItems(rawDeck);
    expect(parsed).toHaveLength(5);
    expect(parsed.map((p) => [p.word, p.answer])).toEqual([
      ['6 + 4', '10'],
      ['8 - 3', '5'],
      ['3 × 4', '12'],
      ['12 / 3', '4'],
      ['6 + ? = 10', '4'],
    ]);

    const built = SR.buildSymbolRunnerPacket({
      loader,
      mode: 'custom',
      items: rawDeck,
      viewMode: 'grid',
      title: 'Math Facts Runner',
    });
    const report = verifyCore.verifyPacket(built.html);
    expect(report.result).toBe('closed');
    expect(report.counts.look).toBe(0);
    expect(report.counts.notExpected).toBe(0);
    expect(built.lesson.viewMode).toBe('grid');
    expect(built.manifest.symbolRunner.viewMode).toBe('grid');
    expect(built.html).toContain('--sr-view-mode:grid');

    const back = SR.readBack({ manifest: built.manifest, lesson: built.lesson });
    expect(back.ok).toBe(true);
    expect(back.mode).toBe('custom');
    expect(back.viewMode).toBe('grid');
    expect(back.items).toEqual(['6 + 4|10', '8 - 3|5', '3 × 4|12', '12 / 3|4', '6 + ? = 10|4']);
  });

  it('forwards 3d, 2d, and grid viewMode distinctly into exported offline packets', () => {
    const b3d = SR.buildSymbolRunnerPacket({ loader, mode: 'digits_single', viewMode: '3d' });
    const b2d = SR.buildSymbolRunnerPacket({ loader, mode: 'digits_single', viewMode: '2d' });
    const bGrid = SR.buildSymbolRunnerPacket({ loader, mode: 'digits_single', viewMode: 'grid' });

    expect(b3d.lesson.viewMode).toBe('3d');
    expect(b2d.lesson.viewMode).toBe('2d');
    expect(bGrid.lesson.viewMode).toBe('grid');
    expect(b3d.html).toContain('--sr-view-mode:3d');
    expect(b3d.html).toContain('prefers-reduced-motion:reduce');
    expect(b2d.html).toContain('--sr-view-mode:2d');
    expect(bGrid.html).toContain('--sr-view-mode:grid');
    expect(b3d.lesson.revision).not.toBe(b2d.lesson.revision);
    expect(b2d.lesson.revision).not.toBe(bGrid.lesson.revision);
  });

  it('does not show false missing-recordings banner on digits_single when spoken number audio is loaded', async () => {
    const dom = new JSDOM(read('packets-symbol-runner.html'), {
      url: 'https://packets.local/packets-symbol-runner.html',
      runScripts: 'outside-only',
    });
    const w = dom.window;
    const fakeMp3 = 'data:audio/mpeg;base64,SUQzAwAAAAAA';
    const wordBank = {
      zero: fakeMp3, one: fakeMp3, two: fakeMp3, three: fakeMp3, four: fakeMp3,
      five: fakeMp3, six: fakeMp3, seven: fakeMp3, eight: fakeMp3, nine: fakeMp3, ten: fakeMp3,
    };
    const shardIndex = {
      format: 'alloflow-word-audio-index/1',
      words: Object.fromEntries(Object.keys(wordBank).map((k) => [k, 'num'])),
      shards: { num: { file: 'num_shard.json' } },
    };
    const shardBody = { words: wordBank };
    w.fetch = async (url) => {
      const u = String(url || '');
      if (u.includes('word_audio_shards/index.json')) return { ok: true, text: async () => JSON.stringify(shardIndex), json: async () => shardIndex };
      if (u.includes('word_audio_shards/num_shard.json')) return { ok: true, text: async () => JSON.stringify(shardBody), json: async () => shardBody };
      if (u.includes('words.json')) return { ok: true, text: async () => JSON.stringify(wordBank), json: async () => wordBank };
      if (u.includes('phonemes.json') || u.includes('letters.json')) return { ok: true, text: async () => '{}', json: async () => ({}) };
      return { ok: false, status: 404, text: async () => '{}', json: async () => ({}) };
    };
    w.matchMedia = () => ({ matches: true });
    w.eval(read('word_sounds_take_home_loader.js'));
    w.eval(read('symbol_runner_core.js'));
    w.eval(read('packet_symbol_runner_builder.js'));
    w.eval(read('packets-symbol-runner.js'));

    const modeSelect = w.document.getElementById('sr-mode');
    modeSelect.value = 'digits_single';
    modeSelect.dispatchEvent(new w.Event('change', { bubbles: true }));
    const next1 = w.document.getElementById('sr-next-1');
    if (next1) next1.click();
    const next2 = w.document.getElementById('sr-next-2');
    if (next2) next2.click();
    await new Promise((r) => setTimeout(r, 80));

    const missingNote = w.document.getElementById('sr-clip-missing-note');
    expect(!missingNote || missingNote.hidden).toBe(true);
    w.close();
  });
});
