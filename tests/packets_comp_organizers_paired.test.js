import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import vm from 'node:vm';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const read = (f) => readFileSync(f, 'utf8');

const BRITISH = /practis|standardis|licence|colour|\bmarking\b|\bmarked\b|\btick(?:ed|s)?\b|USB stick|\bwhilst\b|\bmaths\b|favour|behaviour|\bcentre\b/i;
const UNSAFE_SINKS = new RegExp(
  '\\b(' + ['inner' + 'HTML', 'outer' + 'HTML', 'insertAdjacent' + 'HTML', 'document\\.write', 'eval\\s*\\(', 'new\\s+Function'].join('|') + ')\\b',
);

require('../word_sounds_take_home_loader.js');
const loader = globalThis.AlloWordSoundsTakeHome;
const verifyCore = require('../packets_verify_core.js');
globalThis.AlloPacketVerify = verifyCore;
const mazeBuilder = require('../packet_maze_builder.js');
globalThis.AlloPacketMaze = mazeBuilder;
const compBank = require('../packets_comp_passages.js');
globalThis.AlloCompPassages = compBank;
const compBuilder = require('../packet_comprehension_builder.js');
const audioCli = require('../dev-tools/build_packets_comp_audio.cjs');

function makeDomHelper() {
  const dom = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>');
  const doc = dom.window.document;
  const el = (tag, attrs, children) => {
    const n = doc.createElement(tag);
    if (attrs) {
      for (const [k, v] of Object.entries(attrs)) {
        if (k === 'text') n.textContent = v;
        else if (k === 'class') n.className = v;
        else if (k === 'on') { for (const [ev, fn] of Object.entries(v)) n.addEventListener(ev, fn); }
        else if (k === 'disabled' || k === 'hidden') n[k] = !!v;
        else if (v !== undefined && v !== null) n.setAttribute(k, String(v));
      }
    }
    if (Array.isArray(children)) {
      children.forEach((c) => { if (c) n.appendChild(typeof c === 'string' ? doc.createTextNode(c) : c); });
    }
    return n;
  };
  const makeCtx = ({ check = false, sessionCache = {}, deviceVoice = null, play = null } = {}) => {
    const host = doc.getElementById('host');
    host.textContent = '';
    const answers = [];
    const supports = {};
    let misses = 0;
    let done = false;
    const ctx = {
      root: host,
      el,
      check,
      sessionCache,
      isDone: () => done,
      support: (k) => { supports[k] = (supports[k] || 0) + 1; },
      answer: (val, ok) => {
        answers.push({ val, ok });
        if (check) { done = true; return 'recorded'; }
        if (ok) { done = true; return 'correct'; }
        misses += 1;
        if (misses >= 2) { done = true; return 'missed'; }
        return 'retry';
      },
      _answers: answers,
      _supports: supports,
    };
    if (deviceVoice) ctx.deviceVoice = deviceVoice;
    if (play) ctx.play = play;
    return ctx;
  };
  return { dom, makeCtx };
}

describe('Upgrades #1, #5, #6a — Graphic Organizers, Synced Read-Aloud, Step-Down Rescue & Paired Texts', () => {
  // 2026-12-26 Wave 1: expanded with 24 elementary passages (12 elem_23 + 12 elem_45) and 3 elementary organizer kinds.
  it('ships 78 passages (390 items, 78 curated organizers, 10 two-passage paired_synthesis sets) strictly in bounds', () => {
    expect(compBank.PASSAGES).toHaveLength(78);
    expect(compBank.GENRES.map((g) => g.id)).toContain('paired_synthesis');

    const byZone = { elem_23: 0, elem_45: 0, hilo: 0, ms: 0, hs: 0 };
    const byGenre = { informational: 0, literary: 0, argumentative: 0, paired_synthesis: 0 };
    const paired = compBank.filterPassages({ genre: 'paired_synthesis' });
    expect(paired).toHaveLength(10);
    expect(paired.filter((p) => p.zone === 'elem_23')).toHaveLength(2);
    expect(paired.filter((p) => p.zone === 'elem_45')).toHaveLength(2);
    expect(paired.filter((p) => p.zone === 'ms')).toHaveLength(3);
    expect(paired.filter((p) => p.zone === 'hs')).toHaveLength(3);

    let totalItems = 0;
    for (const p of compBank.PASSAGES) {
      byZone[p.zone] += 1;
      byGenre[p.genre] += 1;
      const resolved = compBank.resolvePassage(p.id, { maze: mazeBuilder });
      expect(resolved, p.id).toBeTruthy();
      expect(resolved.paragraphs.length, p.id).toBeGreaterThanOrEqual(4);
      expect(resolved.items, p.id).toHaveLength(5);

      // Every passage carries a valid, passage-specific Graphic Organizer (0 placeholders)
      const org = resolved.organizer;
      expect(org, `${p.id} organizer`).toBeTruthy();
      if (p.genre === 'informational') {
        expect(['main_idea_web', 'cause_effect', 'sequence_flow'], `${p.id} kind`).toContain(org.kind);
      } else if (p.genre === 'literary') {
        expect(['plot_arc', 'story_retell_swbst'], `${p.id} kind`).toContain(org.kind);
      } else {
        expect(['claim_counterclaim', 'compare_contrast'], `${p.id} kind`).toContain(org.kind);
      }
      expect(org.title && org.title.length > 4, `${p.id} org title`).toBe(true);
      expect(org.prompt && org.prompt.length > 10, `${p.id} org prompt`).toBe(true);
      expect(org.workedExplanation && org.workedExplanation.length > 15, `${p.id} org workedExplanation`).toBe(true);
      expect(org.slots.length, `${p.id} org slots`).toBeGreaterThanOrEqual(3);
      expect(org.slots.length, `${p.id} org slots`).toBeLessThanOrEqual(4);
      expect(org.chips.length, `${p.id} org chips`).toBe(org.slots.length);
      const chipIds = new Set(org.chips.map((c) => c.id));
      expect(chipIds.size, `${p.id} unique chip ids`).toBe(org.chips.length);
      for (const s of org.slots) {
        expect(chipIds.has(s.correctId), `${p.id} slot ${s.id} valid chip`).toBe(true);
      }
      for (const c of org.chips) {
        expect(c.text.length, `${p.id} chip text`).toBeGreaterThan(15);
        expect(c.text, `${p.id} no placeholder`).not.toMatch(/TODO|TBD|placeholder|lorem/i);
      }

      // Paired synthesis passages carry Text A / Text B metadata and strict split index
      if (p.genre === 'paired_synthesis') {
        expect(resolved.titleA && resolved.titleB, `${p.id} titles A/B`).toBeTruthy();
        expect(resolved.textSplitIndex, `${p.id} splitIndex`).toBeGreaterThan(0);
        expect(resolved.textSplitIndex, `${p.id} splitIndex`).toBeLessThan(resolved.paragraphs.length);
        expect(resolved.paragraphSources, `${p.id} paragraphSources`).toHaveLength(resolved.paragraphs.length);
        expect(resolved.paragraphSources.slice(0, resolved.textSplitIndex).every((s) => s === 'Text A')).toBe(true);
        expect(resolved.paragraphSources.slice(resolved.textSplitIndex).every((s) => s === 'Text B')).toBe(true);
      }

      for (const it of resolved.items) {
        totalItems += 1;
        expect(it.evidenceParagraph, `${p.id}/${it.id} para`).toBeGreaterThanOrEqual(0);
        expect(it.evidenceParagraph, `${p.id}/${it.id} para`).toBeLessThan(resolved.paragraphs.length);
        expect(it.evidenceSentence, `${p.id}/${it.id} sent`).toBeGreaterThanOrEqual(0);
        expect(it.evidenceSentence, `${p.id}/${it.id} sent`).toBeLessThan(resolved.paragraphs[it.evidenceParagraph].length);
      }
    }
    expect(totalItems).toBe(390);
    expect(byZone).toEqual({ elem_23: 12, elem_45: 12, hilo: 15, ms: 18, hs: 21 });
    expect(byGenre).toEqual({ informational: 44, literary: 15, argumentative: 9, paired_synthesis: 10 });
  });

  it('runs interactive comp_organizer in JSDOM (Practice Miss 1 -> Miss 2 worked map, Correct, and Check mode suppression)', () => {
    const lesson = compBuilder.buildLesson({ passageId: 'comp_pair_hs_desalination_conservation', mode: 'practice' });
    const orgBlock = lesson.blocks.find((b) => b.activity === 'comp_organizer');
    expect(orgBlock).toBeTruthy();
    const orgItem = orgBlock.items[0];
    expect(orgItem.textSplitIndex).toBe(2);
    expect(orgItem.titleA).toBeTruthy();
    expect(orgItem.titleB).toBeTruthy();

    // Respects includeOrganizer: false
    const noOrg = compBuilder.buildLesson({ passageId: 'comp_pair_hs_desalination_conservation', mode: 'practice', includeOrganizer: false });
    expect(noOrg.blocks.some((b) => b.activity === 'comp_organizer')).toBe(false);

    // Check-capable prepare strips correctId and scores accurately
    const prepared = compBuilder.ADAPTERS.comp_organizer.prepare(orgItem);
    expect(prepared.item.slots.every((s) => s.correctId === undefined)).toBe(true);
    expect(compBuilder.ADAPTERS.comp_organizer.score(prepared.item.answer, prepared.item.answer)).toBe(true);
    expect(compBuilder.ADAPTERS.comp_organizer.score('slot_1=wrong', prepared.item.answer)).toBe(false);

    const { dom, makeCtx } = makeDomHelper();

    // Practice mode: Miss 1 highlights mismatched slots + lookback_used; Miss 2 reveals worked map
    const ctxMiss = makeCtx({ check: false, sessionCache: {} });
    compBuilder.ADAPTERS.comp_organizer.render(orgItem, ctxMiss);
    expect(ctxMiss.root.querySelector('[data-cp-text-header="A"]')).toBeTruthy();
    expect(ctxMiss.root.querySelector('[data-cp-text-header="B"]')).toBeTruthy();

    // Intentionally place chips in rotated (wrong) order
    const slots = orgItem.slots;
    for (let i = 0; i < slots.length; i++) {
      const wrongChipId = slots[(i + 1) % slots.length].correctId;
      ctxMiss.root.querySelector(`[data-org-chip="${wrongChipId}"]`).click();
      ctxMiss.root.querySelector(`[data-org-slot="${slots[i].id}"]`).click();
    }
    ctxMiss.root.querySelector('[data-org-submit]').click();
    expect(ctxMiss._supports.lookback_used).toBe(1);
    expect(ctxMiss.root.querySelectorAll('.is-slot-wrong').length).toBeGreaterThan(0);
    expect(ctxMiss.root.querySelector('[data-cp-lookback]').textContent).toContain('Look Back');

    // Submit again (Miss 2) -> worked graphic organizer map revealed + step_down_rescue on 2 consecutive misses
    ctxMiss.root.querySelector('[data-org-submit]').click();
    expect(ctxMiss.root.querySelector('[data-cp-lookback]').textContent).toContain('Worked Graphic Organizer Map');
    expect(ctxMiss.root.querySelector('[data-comp-rescue]')).toBeTruthy();
    expect(ctxMiss._supports.step_down_rescue).toBe(1);

    // Practice mode: Correct placement
    const ctxRight = makeCtx({ check: false, sessionCache: { compMissStreak: 1 } });
    compBuilder.ADAPTERS.comp_organizer.render(orgItem, ctxRight);
    for (const s of slots) {
      ctxRight.root.querySelector(`[data-org-chip="${s.correctId}"]`).click();
      ctxRight.root.querySelector(`[data-org-slot="${s.id}"]`).click();
    }
    ctxRight.root.querySelector('[data-org-submit]').click();
    expect(ctxRight._answers[0].ok).toBe(true);
    expect(ctxRight.root.querySelectorAll('.is-slot-right')).toHaveLength(slots.length);
    expect(ctxRight.sessionCache.compMissStreak).toBe(0);

    // Check mode: 1 try, zero hints, zero slot coloring, zero rescue
    const ctxCheck = makeCtx({ check: true, sessionCache: {} });
    compBuilder.ADAPTERS.comp_organizer.render(prepared.item, ctxCheck);
    for (let i = 0; i < prepared.item.slots.length; i++) {
      ctxCheck.root.querySelector(`[data-org-chip="${prepared.item.chips[i].id}"]`).click();
      ctxCheck.root.querySelector(`[data-org-slot="${prepared.item.slots[i].id}"]`).click();
    }
    ctxCheck.root.querySelector('[data-org-submit]').click();
    expect(ctxCheck._answers).toHaveLength(1);
    expect(ctxCheck._supports.lookback_used).toBeUndefined();
    expect(ctxCheck._supports.step_down_rescue).toBeUndefined();
    expect(ctxCheck.root.querySelector('.is-slot-wrong')).toBeNull();
    expect(ctxCheck.root.querySelector('[data-comp-rescue]')).toBeNull();

    dom.window.close();
  });

  it('supports sentence-synced highlighted Read-Aloud (.is-speaking, Play/Pause/Stop, speed toggle, Read from here, pre-recorded clips, and JSDOM fallback)', async () => {
    const lesson = compBuilder.buildLesson({
      passageId: 'comp_pair_ms_vertical_farms',
      mode: 'practice',
      sentenceAudio: {
        s_0_0: 'data:audio/mpeg;base64,AAAA',
        s_0_1: 'data:audio/mpeg;base64,BBBB',
      },
    });
    expect(lesson.audio).toEqual({
      s_0_0: 'data:audio/mpeg;base64,AAAA',
      s_0_1: 'data:audio/mpeg;base64,BBBB',
    });
    const mcItem = lesson.blocks.find((b) => b.activity === 'comp_passage_item').items[0];

    const { dom, makeCtx } = makeDomHelper();

    // 1. Device voice chaining sentence-by-sentence + Pause/Resume + Stop + Speed + Read from here
    const spoken = [];
    let pendingEnd = null;
    const mockVoice = () => ({
      available: () => true,
      speak: (text, onEnd) => {
        spoken.push(text);
        pendingEnd = onEnd;
        return true;
      },
      stop: () => { pendingEnd = null; },
    });
    const itemNoClips = Object.assign({}, mcItem, { sentenceAudioKeys: undefined });
    const ctxRa = makeCtx({ check: false, deviceVoice: mockVoice });
    compBuilder.ADAPTERS.comp_passage_item.render(itemNoClips, ctxRa);

    const playBtn = ctxRa.root.querySelector('[data-cp-ra-play]');
    const pauseBtn = ctxRa.root.querySelector('[data-cp-ra-pause]');
    const stopBtn = ctxRa.root.querySelector('[data-cp-ra-stop]');
    const speedBtn = ctxRa.root.querySelector('[data-cp-ra-speed]');
    expect(playBtn && pauseBtn && stopBtn && speedBtn).toBeTruthy();

    // Cycle speed: 1.0x -> 1.15x -> 0.85x -> 1.0x
    expect(speedBtn.textContent).toBe('1.0x');
    speedBtn.click();
    expect(speedBtn.textContent).toBe('1.15x');
    speedBtn.click();
    expect(speedBtn.textContent).toBe('0.85x');
    speedBtn.click();
    expect(speedBtn.textContent).toBe('1.0x');

    // Play highlights sentence 0-0 with .is-speaking, and onEnd chains to 0-1
    playBtn.click();
    expect(ctxRa._supports.readAloud).toBe(1);
    expect(ctxRa.root.querySelector('[data-cp-sent="0-0"]').classList.contains('is-speaking')).toBe(true);
    expect(spoken).toHaveLength(1);
    pendingEnd(true);
    expect(ctxRa.root.querySelector('[data-cp-sent="0-0"]').classList.contains('is-speaking')).toBe(false);
    expect(ctxRa.root.querySelector('[data-cp-sent="0-1"]').classList.contains('is-speaking')).toBe(true);
    expect(spoken).toHaveLength(2);

    // Pause freezes highlight and sets Resume label
    pauseBtn.click();
    expect(playBtn.textContent).toContain('Resume');
    expect(ctxRa.root.querySelector('[data-cp-sent="0-1"]').classList.contains('is-speaking')).toBe(true);

    // Stop clears .is-speaking
    stopBtn.click();
    expect(ctxRa.root.querySelector('.is-speaking')).toBeNull();

    // Clicking "Read from here" on Paragraph 3 (Text B) highlights sentence 2-0 immediately
    const readP3 = ctxRa.root.querySelector('button[data-cp-read-from="2:0"]');
    expect(readP3).toBeTruthy();
    readP3.click();
    expect(ctxRa.root.querySelector('[data-cp-sent="2-0"]').classList.contains('is-speaking')).toBe(true);

    // 2. Embedded pre-recorded MP3 clips via ctx.play chain cleanly with .is-speaking
    const playedKeys = [];
    const ctxClips = makeCtx({
      check: false,
      deviceVoice: mockVoice,
      play: (key) => {
        playedKeys.push(key);
        return Promise.resolve(true);
      },
    });
    compBuilder.ADAPTERS.comp_passage_item.render(mcItem, ctxClips);
    ctxClips.root.querySelector('[data-cp-ra-play]').click();
    await new Promise((r) => setTimeout(r, 15));
    expect(playedKeys).toEqual(['s_0_0', 's_0_1']);

    // 3. Graceful fallback when speechSynthesis / local voice is absent
    const ctxNoVoice = makeCtx({
      check: false,
      deviceVoice: () => ({ available: () => false, speak: () => false, stop: () => {} }),
    });
    compBuilder.ADAPTERS.comp_passage_item.render(itemNoClips, ctxNoVoice);
    ctxNoVoice.root.querySelector('[data-cp-ra-play]').click();
    expect(ctxNoVoice.root.querySelector('[data-cp-sent="0-0"]').classList.contains('is-speaking')).toBe(true);
    expect(ctxNoVoice.root.querySelector('[data-cp-ra-status]').textContent).toContain('unavailable');

    dom.window.close();
  });

  it('triggers In-Packet Adaptive Step-Down Rescue on 2 consecutive misses in Practice and suppresses it in Check mode', () => {
    const lesson = compBuilder.buildLesson({ passageId: 'comp_hs_grid_batteries', mode: 'practice' });
    const mcBlocks = lesson.blocks.filter((b) => b.activity === 'comp_passage_item');
    const item1 = mcBlocks[0].items[0];
    const item2 = mcBlocks[1].items[0];

    const { dom, makeCtx } = makeDomHelper();
    const sharedCache = {};

    // Miss once on Item 1 (streak 0 -> 1; no rescue yet)
    const ctx1 = makeCtx({ check: false, sessionCache: sharedCache });
    compBuilder.ADAPTERS.comp_passage_item.render(item1, ctx1);
    const wrong1 = [...ctx1.root.querySelectorAll('button[data-comp-choice]')].find(
      (b) => b.lastElementChild.textContent.trim().toLowerCase() !== item1.target.trim().toLowerCase(),
    );
    wrong1.click();
    expect(sharedCache.compMissStreak).toBe(1);
    expect(ctx1.root.querySelector('[data-comp-rescue]')).toBeNull();
    expect(ctx1._supports.step_down_rescue).toBeUndefined();

    // Miss once on Item 2 (streak 1 -> 2; triggers inline Look-Back Strategy Rescue Card + step_down_rescue)
    const ctx2 = makeCtx({ check: false, sessionCache: sharedCache });
    compBuilder.ADAPTERS.comp_passage_item.render(item2, ctx2);
    const wrong2 = [...ctx2.root.querySelectorAll('button[data-comp-choice]')].find(
      (b) => b.lastElementChild.textContent.trim().toLowerCase() !== item2.target.trim().toLowerCase(),
    );
    wrong2.click();
    expect(sharedCache.compMissStreak).toBe(2);
    const rescueCard = ctx2.root.querySelector('[data-comp-rescue]');
    expect(rescueCard).toBeTruthy();
    expect(ctx2._supports.step_down_rescue).toBe(1);
    const steps = [...rescueCard.querySelectorAll('[data-rescue-step]')];
    expect(steps).toHaveLength(3);
    steps.forEach((s) => s.click());
    expect(sharedCache.compMissStreak).toBe(0);

    // Check mode strictly suppresses rescue even with prior streak
    const ctxCheck = makeCtx({ check: true, sessionCache: { compMissStreak: 3 } });
    compBuilder.ADAPTERS.comp_passage_item.render(item1, ctxCheck);
    ctxCheck.root.querySelector('button[data-comp-choice]').click();
    expect(ctxCheck.root.querySelector('[data-comp-rescue]')).toBeNull();
    expect(ctxCheck._supports.step_down_rescue).toBeUndefined();

    dom.window.close();
  });

  it('compiles Paired-Text standalone HTML cleanly, runs end-to-end in JSDOM, and validates packets-comprehension.html + audio CLI --plan', async () => {
    // 1. Standalone compiled Paired-Text Practice packet runs cleanly without ReferenceError
    const built = compBuilder.buildHtml({ passageId: 'comp_pair_hs_open_source_science', mode: 'practice', loader });
    expect(built.html).toContain("connect-src 'none'");
    expect(built.html).not.toMatch(/\bGrade\s*[0-9]/i);
    expect(built.lesson.blocks.some((b) => b.activity === 'comp_organizer')).toBe(true);

    const runDom = new JSDOM(built.html, { runScripts: 'dangerously', url: 'https://packets.test/' + built.fileName });
    const rd = runDom.window.document;
    const adj = rd.getElementById('learner-adj');
    const ani = rd.getElementById('learner-animal');
    if (adj && ani) {
      adj.value = 'Bold';
      adj.dispatchEvent(new runDom.window.Event('change'));
      ani.value = 'Falcon';
      ani.dispatchEvent(new runDom.window.Event('change'));
    }
    const beginBtn = rd.querySelector('main button.primary');
    expect(beginBtn).toBeTruthy();
    beginBtn.click();
    rd.querySelector('[data-comp-model-step1]').click();
    rd.querySelector('[data-comp-model-start]').click();
    expect(rd.querySelector('[data-cp-text-header="A"]')).toBeTruthy();
    expect(rd.querySelector('[data-cp-text-header="B"]')).toBeTruthy();
    expect(rd.querySelector('[data-cp-ra-play]')).toBeTruthy();
    runDom.window.close();

    // 2. packets-comprehension.html maker UI: 78 passages, Paired Texts filter, #file-count === twenty (with Guided Reader), organizer checkbox, audio shard graceful fallback
    const pageHtml = read('packets-comprehension.html');
    const dom = new JSDOM(pageHtml, {
      url: 'https://packets.test/packets-comprehension.html',
      runScripts: 'outside-only',
    });
    const w = dom.window;
    const d = w.document;
    w.fetch = () => Promise.reject(new Error('offline 404'));
    for (const sc of d.querySelectorAll('script[src]')) {
      vm.runInContext(read(sc.getAttribute('src')), dom.getInternalVMContext());
    }
    const assetCount = 1 + d.querySelectorAll('link[rel="icon"], link[rel="stylesheet"], script[src]').length;
    expect(assetCount).toBe(20);
    expect(d.getElementById('file-count').textContent.trim()).toBe('twenty');
    expect(d.querySelectorAll('#passage-list .template-card')).toHaveLength(78);
    expect(d.getElementById('f-include-organizer').checked).toBe(true);
    expect(d.body.textContent).not.toContain('!');

    // Filter by Paired Texts
    d.querySelector('#genre-filters button[data-genre="paired_synthesis"]').click();
    expect(d.querySelectorAll('#passage-list .template-card')).toHaveLength(10);

    // Toggle optional pre-recorded audio shards when index.json is absent -> graceful fallback text
    const shardToggle = d.getElementById('f-use-audio-shards');
    shardToggle.checked = true;
    shardToggle.dispatchEvent(new w.Event('change'));
    await new Promise((r) => setTimeout(r, 15));
    const status = d.getElementById('audio-shards-status');
    expect(status.textContent).toContain('No pre-recorded audio or device speech voice was detected');
    expect(status.textContent).toContain('Read the passage aloud together or use Print packet');
    Object.defineProperty(w, 'speechSynthesis', { value: { getVoices: () => [{ lang: 'en-US' }] }, configurable: true });
    shardToggle.dispatchEvent(new w.Event('change'));
    await new Promise((r) => setTimeout(r, 15));
    expect(status.textContent).toContain('Built-in device read-aloud is available as a fallback');
    shardToggle.checked = false;
    shardToggle.dispatchEvent(new w.Event('change'));
    expect(d.getElementById('audio-shards-status').textContent).toContain('Using built-in device read-aloud');
    w.close();

    // 3. build_packets_comp_audio.cjs --plan exits 0 with zero network and prints all 78 passages + s_p_s keys
    const planned = audioCli.planPassages();
    expect(planned.passageCount).toBe(78);
    expect(planned.totalSentences).toBeGreaterThan(1000);
    const cliOut = execFileSync(process.execPath, ['dev-tools/build_packets_comp_audio.cjs', '--plan'], { encoding: 'utf8' });
    expect(cliOut).toContain('Passages: 78');
    expect(cliOut).toContain('comp_pair_hs_open_source_science');
    expect(cliOut).toContain('s_0_0');

    // 4. Hygiene & WCAG 2.2 AA gates across all owned files
    const ownedFiles = [
      'packets_comp_passages.js',
      'packet_comprehension_builder.js',
      'packets-comprehension.html',
      'packets-comprehension.js',
      'packets-comprehension.css',
      'dev-tools/build_packets_comp_audio.cjs',
    ];
    for (const file of ownedFiles) {
      const src = read(file);
      expect(src, `${file} British`).not.toMatch(BRITISH);
      if (file.endsWith('.js') || file.endsWith('.cjs')) {
        expect(src, `${file} unsafe sink`).not.toMatch(UNSAFE_SINKS);
      }
      if (file.endsWith('.html')) {
        expect(src, `${file} CSP`).toContain("connect-src 'self'");
        expect(src, `${file} CSP no external`).not.toMatch(/connect-src[^;"]*https?:/i);
      }
    }
    expect(read('tests/packets_comp_organizers_paired.test.js'), 'test unsafe sink').not.toMatch(UNSAFE_SINKS);
    const makerCss = read('packets-comprehension.css');
    expect(makerCss).toContain('min-height: 44px');
    expect(makerCss).toContain(':focus-visible');
    expect(makerCss).toContain('forced-colors: active');
    expect(makerCss).toContain('prefers-reduced-motion');
    expect(makerCss).toContain('@media print');
  });

  it('consumes incoming My Reading Progress handoff drafts (#import-draft via consumeDraft/takeDraft) and #zone/#genre hashes in packets-comprehension.js', async () => {
    const pageHtml = read('packets-comprehension.html');

    // 1. #import-draft via AlloPacketHandoff.consumeDraft()
    const domDraft = new JSDOM(pageHtml, {
      url: 'https://packets.test/packets-comprehension.html#import-draft',
      runScripts: 'outside-only',
    });
    const wd = domDraft.window;
    const dd = wd.document;
    for (const sc of dd.querySelectorAll('script[src]')) {
      const srcAttr = sc.getAttribute('src');
      vm.runInContext(read(srcAttr), domDraft.getInternalVMContext());
      if (srcAttr === 'packets_handoff.js') {
        wd.AlloPacketHandoff.consumeDraft = () => Promise.resolve({
          kind: 'comprehension',
          strand: 'comprehension_strategy',
          title: 'Guided Comprehension Next-Step Practice',
          recommendationBand: 'advance',
          zone: 'hs',
          genre: 'paired_synthesis',
          missedItems: ['comp_synthesis'],
        });
      }
    }
    await new Promise((r) => setTimeout(r, 20));
    expect(dd.querySelector('#zone-filters button[data-zone="hs"]').getAttribute('aria-pressed')).toBe('true');
    expect(dd.querySelector('#genre-filters button[data-genre="paired_synthesis"]').getAttribute('aria-pressed')).toBe('true');
    expect(dd.querySelectorAll('#passage-list .template-card')).toHaveLength(3);
    expect(dd.getElementById('f-title').value).toBe('Guided Comprehension Next-Step Practice');
    const draftBanner = dd.querySelector('[data-handoff-banner]');
    expect(draftBanner).toBeTruthy();
    expect(draftBanner.textContent).toContain('Loaded recommended comprehension practice from My Reading Progress');
    expect(dd.body.textContent).not.toContain('!');
    wd.close();

    // 2. #import-draft via AlloPacketHandoff.takeDraft() (real packets_handoff.js method)
    const domTake = new JSDOM(pageHtml, {
      url: 'https://packets.test/packets-comprehension.html#import-draft',
      runScripts: 'outside-only',
    });
    const wt = domTake.window;
    const dt = wt.document;
    for (const sc of dt.querySelectorAll('script[src]')) {
      const srcAttr = sc.getAttribute('src');
      vm.runInContext(read(srcAttr), domTake.getInternalVMContext());
      if (srcAttr === 'packets_handoff.js') {
        wt.AlloPacketHandoff.takeDraft = () => Promise.resolve({
          kind: 'comprehension',
          strand: 'comprehension_strategy',
          title: 'Guided Comprehension Review Practice',
          recommendationBand: 'reteach',
          zone: 'hilo',
        });
      }
    }
    await new Promise((r) => setTimeout(r, 20));
    expect(dt.querySelector('#zone-filters button[data-zone="hilo"]').getAttribute('aria-pressed')).toBe('true');
    expect(dt.querySelectorAll('#passage-list .template-card')).toHaveLength(15);
    expect(dt.querySelector('[data-handoff-banner]').textContent).toContain('Loaded recommended comprehension practice from My Reading Progress');
    wt.close();

    // 3. #zone=ms&genre=paired_synthesis URL hash fallback
    const domHash = new JSDOM(pageHtml, {
      url: 'https://packets.test/packets-comprehension.html#zone=ms&genre=paired_synthesis',
      runScripts: 'outside-only',
    });
    const wh = domHash.window;
    const dh = wh.document;
    for (const sc of dh.querySelectorAll('script[src]')) {
      vm.runInContext(read(sc.getAttribute('src')), domHash.getInternalVMContext());
    }
    expect(dh.querySelector('#zone-filters button[data-zone="ms"]').getAttribute('aria-pressed')).toBe('true');
    expect(dh.querySelector('#genre-filters button[data-genre="paired_synthesis"]').getAttribute('aria-pressed')).toBe('true');
    expect(dh.querySelectorAll('#passage-list .template-card')).toHaveLength(3);
    const hashBanner = dh.querySelector('[data-handoff-banner]');
    expect(hashBanner).toBeTruthy();
    expect(hashBanner.textContent).toContain('Loaded recommended comprehension practice from My Reading Progress');
    expect(dh.body.textContent).not.toContain('!');
    wh.close();
  });

  it('serializes non-empty paragraphs and sentenceAudioKeys across EVERY block in compiled standalone HTML (zero safeJson WeakSet drops)', () => {
    const assertNoSharedRefs = (rootObj, label) => {
      const seen = new WeakSet();
      const walk = (node, path) => {
        if (!node || typeof node !== 'object') return;
        expect(seen.has(node), `${label} shared ref at ${path}`).toBe(false);
        seen.add(node);
        if (Array.isArray(node)) {
          node.forEach((v, idx) => walk(v, `${path}[${idx}]`));
        } else {
          Object.keys(node).forEach((k) => walk(node[k], `${path}.${k}`));
        }
      };
      walk(rootObj, 'lesson');
    };

    const sampleAudio = {
      s_0_0: 'data:audio/mpeg;base64,AAAA',
      s_0_1: 'data:audio/mpeg;base64,BBBB',
    };

    // 1. Practice mode (with model, MC items, evidence click, organizer, reflection, and sentenceAudio)
    const builtPractice = compBuilder.buildHtml({
      passageId: 'comp_pair_hs_desalination_conservation',
      mode: 'practice',
      includeReflect: true,
      includeOrganizer: true,
      sentenceAudio: sampleAudio,
      loader,
    });
    assertNoSharedRefs(builtPractice.lesson, 'comp-practice');

    const partsPractice = verifyCore.readParts(builtPractice.html);
    expect(partsPractice.ok).toBe(true);
    const serPractice = partsPractice.lesson;
    expect(serPractice && Array.isArray(serPractice.blocks)).toBe(true);

    const passageActs = new Set(['comp_passage_item', 'comp_evidence_click', 'comp_organizer', 'comp_reflect']);
    const checkedBlocks = serPractice.blocks.filter((b) => passageActs.has(b.activity));
    expect(checkedBlocks.length).toBeGreaterThanOrEqual(7);
    for (const act of ['comp_passage_item', 'comp_evidence_click', 'comp_organizer', 'comp_reflect']) {
      expect(checkedBlocks.some((b) => b.activity === act), `practice has ${act}`).toBe(true);
    }
    for (const blk of checkedBlocks) {
      for (const it of blk.items) {
        expect(Array.isArray(it.paragraphs), `${blk.activity}/${it.id} paragraphs array`).toBe(true);
        expect(it.paragraphs.length, `${blk.activity}/${it.id} paragraphs len`).toBeGreaterThanOrEqual(4);
        for (const para of it.paragraphs) {
          expect(Array.isArray(para) && para.length > 0 && para.every((s) => typeof s === 'string' && s.length > 0), `${blk.activity}/${it.id} valid sentences`).toBe(true);
        }
        expect(it.sentenceAudioKeys, `${blk.activity}/${it.id} sentenceAudioKeys`).toEqual({ s_0_0: 1, s_0_1: 1 });
      }
    }

    // 2. Check mode (with organizer & read-aloud accommodation)
    const builtCheck = compBuilder.buildHtml({
      passageId: 'comp_pair_hs_desalination_conservation',
      mode: 'check',
      includeOrganizer: true,
      allowReadAloudInCheck: true,
      sentenceAudio: sampleAudio,
      loader,
    });
    assertNoSharedRefs(builtCheck.lesson, 'comp-check');
    const partsCheck = verifyCore.readParts(builtCheck.html);
    expect(partsCheck.ok).toBe(true);
    const checkBlocks = partsCheck.lesson.blocks.filter((b) => passageActs.has(b.activity));
    expect(checkBlocks.some((b) => b.activity === 'comp_evidence_click')).toBe(true);
    expect(checkBlocks.some((b) => b.activity === 'comp_organizer')).toBe(true);
    for (const blk of checkBlocks) {
      for (const it of blk.items) {
        expect(Array.isArray(it.paragraphs) && it.paragraphs.length >= 4, `check ${blk.activity}/${it.id} paragraphs`).toBe(true);
        expect(it.sentenceAudioKeys, `check ${blk.activity}/${it.id} sentenceAudioKeys`).toEqual({ s_0_0: 1, s_0_1: 1 });
      }
    }

    // 3. Placement builder also has zero shared object/array references in compiled HTML
    const placementBuilder = require('../packet_hs_placement_builder.js');
    const builtPlace = placementBuilder.buildHtml({ loader });
    assertNoSharedRefs(builtPlace.lesson, 'hs-placement');
    const partsPlace = verifyCore.readParts(builtPlace.html);
    expect(partsPlace.ok).toBe(true);
    expect(partsPlace.lesson.blocks[0].items).toHaveLength(24);
    for (const it of partsPlace.lesson.blocks[0].items) {
      expect(Array.isArray(it.choices) && it.choices.length === 4, `placement ${it.id} choices`).toBe(true);
    }
  });
});
