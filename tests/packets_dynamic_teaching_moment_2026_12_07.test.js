import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const ladder = require('../word_sounds_take_home/help_ladder.js');
const lines = require('../packets_sound_teach_lines_en.js');
const tool = require('../dev-tools/make_word_sounds_packet.cjs');
const { dictionary, core, loader, wordlist, builder } = tool.loadParts();
const BANKS = tool.loadBanks({ shards: false });
const resultsReader = require('../packets_results_reader.js');
const followup = require('../packets_followup.js');
const verify = require('../packets_verify_core.js');

const fakeWav = async (uri) => 'data:audio/wav;base64,' + Buffer.concat([Buffer.from('RIFF0000WAVE'), Buffer.from(uri.slice(-48))]).toString('base64');

function runOfflinePacket(html) {
  const fetched = [];
  const played = [];
  const dom = new JSDOM(html, { runScripts: 'dangerously', url: 'https://packets.test/file.html' });
  const w = dom.window, d = w.document;
  w.fetch = (u) => { fetched.push(String(u)); return Promise.reject(new Error('offline')); };
  w.Audio = class FakeAudio {
    constructor(src) { this.src = src || ''; this.preservesPitch = true; this.playbackRate = 1; }
    play() {
      played.push(this.src);
      setTimeout(() => { if (this.onended) this.onended(); }, 0);
      return Promise.resolve();
    }
    pause() {}
  };
  const downloads = [];
  w.URL.createObjectURL = (blob) => { downloads.push(blob); return 'blob:test/' + downloads.length; };
  w.URL.revokeObjectURL = () => {};
  w.Blob = class FakeBlob { constructor(parts, opts) { this.body = parts.join(''); this.type = (opts && opts.type) || ''; } };
  w.HTMLAnchorElement.prototype.click = function () {};
  return { dom, w, d, fetched, played, downloads };
}

describe('Packets Dynamic Teaching Moment (Nov 29 Patch 0009 + Dec 6 Ranks 1, 2, 3, 6)', () => {
  it('embeds choice phonemes in blending and manipulation so teachTarget identifies the missed sound', async () => {
    const built = await builder.buildPacket({
      words: ['ship', 'cat', 'dog'],
      activities: ['blending'],
      seed: 1,
      core, dictionary, banks: BANKS, loader, wordlist, toWav: fakeWav,
      helpPlan: { mode: 'dynamic', ladder: 'full' },
    });
    expect(verify.verifyPacket(built.html).result).toBe('closed');
    const lesson = JSON.parse(/var lesson=(.*);\nvar labels=/.exec(built.html)[1]);
    const item = lesson.blocks[0].items[0];
    expect(item.choices.length).toBeGreaterThanOrEqual(2);
    expect(item.choices.every((c) => Array.isArray(c.phonemes) && c.phonemes.length >= 2)).toBe(true);
    const wrong = item.choices.find((c) => c.text.toLowerCase() !== item.target.toLowerCase());
    const target = ladder.teachTarget('blending', item, wrong.text);
    expect(target).toBeTruthy();
    expect(typeof target.sound).toBe('string');
    expect(target.sound.length).toBeGreaterThan(0);

    // Manipulation adapter also attaches choice phonemes.
    const manipTask = core.resolveManipulationTask('cat', null, 'en');
    expect(manipTask && core.manipulationReady(manipTask)).toBe(true);
    const manipPrepared = loader.ADAPTERS.manipulation.prepare(
      { targetWord: 'cat', phonemes: ['k', 'a', 't'], manipulationTask: manipTask },
      {
        word: 'cat',
        core,
        isEnglish: true,
        label: (v) => core.phonemeLabel(v, true),
        wordClip: (t) => 'w:' + t,
        phonemeClip: (l) => 'p:' + l,
        packClip: (t) => 'pk:' + t,
      },
    );
    expect(manipPrepared.item).toBeTruthy();
    expect(manipPrepared.item.choices.every((c) => Array.isArray(c.phonemes) && c.phonemes.length >= 2)).toBe(true);
    const wrongManip = manipPrepared.item.choices.find((c) => c.text.toLowerCase() !== manipPrepared.item.target.toLowerCase());
    const manipTarget = ladder.teachTarget('manipulation', manipPrepared.item, wrongManip.text);
    expect(manipTarget).toBeTruthy();
    expect(typeof manipTarget.sound).toBe('string');
  });

  it('has 46 verified, homophone-free, dictionary-screened transfer nonwords covering every core sound', () => {
    const wlSet = new Set(wordlist.rows().map((r) => r.word.toLowerCase()));
    const realSeqs = new Set();
    for (const r of wordlist.rows()) {
      const hits = dictionary.lookup(r.word);
      if (Array.isArray(hits)) for (const h of hits) realSeqs.add(h.join(' '));
    }
    for (const lbl of dictionary.labels) {
      const nw = ladder.transferNonword(lbl);
      expect(nw, lbl).toBeTruthy();
      expect(nw.phonemes[nw.at], lbl).toBe(lbl);
      const dictHit = dictionary.lookup(nw.word);
      expect(Array.isArray(dictHit) && dictHit.length > 0, `${lbl}:${nw.word} in CMUdict`).toBe(false);
      expect(wlSet.has(nw.word), `${lbl}:${nw.word} in wordlist`).toBe(false);
      expect(realSeqs.has(nw.phonemes.join(' ')), `${lbl}:${nw.word} homophone`).toBe(false);
    }
    expect(ladder.transferNonword('sh')).toEqual({ word: 'shib', phonemes: ['sh', 'i', 'b'], at: 0 });
  });

  it('never embeds teaching data, transfer pool, or teaching CSS in Check mode', async () => {
    const built = await builder.buildPacket({
      words: ['ship', 'fish'],
      activities: ['isolation'],
      seed: 1,
      core, dictionary, banks: BANKS, loader, wordlist, toWav: fakeWav,
      helpPlan: { mode: 'check' },
    });
    const lesson = JSON.parse(/var lesson=(.*);\nvar labels=/.exec(built.html)[1]);
    expect(lesson.teach).toBeUndefined();
    expect(lesson.transferPool).toBeUndefined();
    expect(built.html).not.toContain('.teach-panel{');
    expect(built.html).not.toContain("Let's learn this sound.");
  });

  it('runs the 3-beat "Let\'s learn this sound." panel, queues near/farther/made-up transfers, separates saved parts, and round-trips CSV + JSON with ok integrity', async () => {
    const built = await builder.buildPacket({
      words: ['fish', 'sun'],
      activities: ['isolation'],
      seed: 1,
      showLetters: true,
      core, dictionary, banks: BANKS, loader, wordlist, toWav: fakeWav,
      helpPlan: { mode: 'dynamic', ladder: 'short' },
      phase: 'Teaching',
    });
    expect(verify.verifyPacket(built.html).result).toBe('closed');
    const lesson = JSON.parse(/var lesson=(.*);\nvar labels=/.exec(built.html)[1]);
    expect(lesson.teach && lesson.teach.sounds).toBeTruthy();
    expect(lesson.teach.frame.learnSound).toBeTruthy();
    expect(lesson.teach.frame.sayWithMe).toBeTruthy();
    expect(lesson.teach.frame.showMe).toBeTruthy();
    expect(lesson.transferPool).toBeTruthy();
    // All 46 verified nonwords (including /sh/ -> shib and /s/ -> seb) now ship with recorded Aoede whole-word clips.
    const nwBank = JSON.parse(readFileSync('audio_bank_nonwords.json', 'utf8'));
    expect(Object.keys(nwBank.clips || {})).toHaveLength(46);
    expect(nwBank._meta && nwBank._meta.excluded).toEqual([]);
    const shMadeUp = (lesson.transferPool.sh || []).find((c) => c.transferType === 'made-up');
    expect(shMadeUp && shMadeUp.item.word).toBe('shib');
    expect(shMadeUp && shMadeUp.item.transferAudio).toBe('recorded');
    expect(shMadeUp && shMadeUp.item.wordAudio).toBeTruthy();
    const sMadeUp = (lesson.transferPool.s || []).find((c) => c.transferType === 'made-up');
    expect(sMadeUp && sMadeUp.item.word).toBe('seb');
    expect(sMadeUp && sMadeUp.item.transferAudio).toBe('recorded');
    expect(sMadeUp && sMadeUp.item.wordAudio).toBeTruthy();
    // Graceful fallback when nonword bank is omitted: plays stitched phoneme sequence.
    const builtNoNw = await builder.buildPacket({
      words: ['fish', 'sun'],
      activities: ['isolation'],
      seed: 1,
      showLetters: true,
      core, dictionary, banks: { ...BANKS, nonwords: {} }, loader, wordlist, toWav: fakeWav,
      helpPlan: { mode: 'dynamic', ladder: 'short' },
    });
    const noNwLesson = JSON.parse(/var lesson=(.*);\nvar labels=/.exec(builtNoNw.html)[1]);
    const sFallback = (noNwLesson.transferPool.s || []).find((c) => c.transferType === 'made-up');
    expect(sFallback && sFallback.item.transferAudio).toBe('phonemes');
    expect(Array.isArray(sFallback && sFallback.item.wordSequence)).toBe(true);
    // Teach clips are bundled offline MP3s, zero live speechSynthesis.
    expect(built.html).not.toContain('speechSynthesis');
    expect(built.html).toContain('.teach-panel{');

    const run = runOfflinePacket(built.html);
    const { d } = run;
    const adj = d.getElementById('learner-adj');
    const ani = d.getElementById('learner-animal');
    if (adj && ani) { adj.value = 'Bold'; ani.value = 'Fox'; adj.dispatchEvent(new run.w.Event('change')); }
    d.querySelector('button.primary').click(); // Start
    await new Promise((r) => setTimeout(r, 15));

    // Item 1: short ladder has ['again', 'model']. Miss twice -> opens "Let's learn this sound." panel!
    const item1 = lesson.blocks[0].items[0];
    const targetSound = item1.target;
    const getButtons = () => [...d.querySelectorAll('ul.choices > li.choice button.primary')];
    const rightIdx1 = item1.choices.findIndex((c) => c.label === targetSound);
    const wrongIndices1 = item1.choices.map((_, idx) => idx).filter((idx) => idx !== rightIdx1);

    // Miss 1 -> again
    getButtons()[wrongIndices1[0]].click();
    expect(d.querySelector('[data-help-step="again"]')).toBeTruthy();
    expect(d.querySelector('[data-teach-panel]')).toBeNull();

    // Miss 2 -> model -> triggers distinct "Let's learn this sound." panel!
    getButtons()[wrongIndices1[1] != null ? wrongIndices1[1] : wrongIndices1[0]].click();
    const panel = d.querySelector('[data-teach-panel="1"]');
    expect(panel).toBeTruthy();
    expect(panel.getAttribute('data-teach-sound')).toBe(targetSound);
    expect(panel.getAttribute('data-teach-beat')).toBe('watch');
    expect(d.getElementById('teach-panel-heading').textContent).toBe("Let's learn this sound.");
    // Question card stepped back!
    const card = d.querySelector('[data-question-card="1"]');
    expect(card.classList.contains('is-teaching-back')).toBe(true);
    expect(card.getAttribute('aria-hidden')).toBe('true');
    // Step dots present with aria-current="step" on Beat 1
    expect(d.querySelector('[data-teach-dot="watch"]').getAttribute('aria-current')).toBe('step');
    expect(d.querySelector('[data-teach-tip]').textContent).toBe(lines.LINES[targetSound].say);
    expect(d.querySelector('[data-teach-keyword]').textContent).toContain(lines.LINES[targetSound].key);

    // Beat 2: Say it with me
    d.querySelector('[data-teach-next="say"]').click();
    expect(panel.getAttribute('data-teach-beat')).toBe('say');
    expect(d.querySelector('[data-teach-dot="say"]').getAttribute('aria-current')).toBe('step');
    expect(d.querySelector('[data-teach-say-note]').textContent).toContain('Say the sound along with the voice.');

    // Beat 3: Your turn
    d.querySelector('[data-teach-next="turn"]').click();
    expect(panel.getAttribute('data-teach-beat')).toBe('turn');
    expect(d.querySelector('[data-teach-dot="turn"]').getAttribute('aria-current')).toBe('step');
    const targetPick = d.querySelector('[data-teach-opt-pick="target"]');
    if (targetPick) {
      targetPick.click();
      expect(d.querySelector('[data-teach-turn-feedback]').textContent).toContain('heard the sound');
    }

    // Clear return: "Now show me on your own"
    const returnBtn = d.querySelector('[data-teach-return="1"]');
    expect(returnBtn.textContent).toBe('Now show me on your own');
    returnBtn.click();
    expect(d.querySelector('[data-teach-panel]')).toBeNull();
    expect(card.classList.contains('is-teaching-back')).toBe(false);
    expect(card.getAttribute('aria-hidden')).toBeNull();
    expect(d.querySelector('[data-feedback]').textContent).toBe('Now show me on your own.');
    // Progress bar highlights the teaching beat in a distinct segment!
    expect(d.querySelector('[data-taught-seg="1"]')).toBeTruthy();

    // Now answer item 1 correctly -> helpLevel = 4, then advance through all remaining items (including transfer items!).
    getButtons()[rightIdx1].click();
    d.querySelector('[data-next]').click();
    await new Promise((r) => setTimeout(r, 10));

    let safety = 0;
    while (!d.querySelector('[data-save-json]') && safety < 20) {
      safety++;
      const btns = getButtons();
      // Click choices until item finishes (try right answer immediately if we know target from text/label, else step cleanly).
      const active = btns.find((b) => b.getAttribute('aria-disabled') !== 'true');
      if (active) {
        // Find the right choice by checking which sound matches the current word or just answer right on first try via label match when transfer.
        const isMadeUp = !!d.querySelector('[data-made-up-tag]');
        const targetBtn = btns.find((b) => b.textContent.trim() === '/' + targetSound + '/' || b.textContent.trim() === targetSound);
        (targetBtn || active).click();
        // If that wasn't right, click remaining choices until Next appears.
        let inner = 0;
        while (d.querySelector('[data-next]') && d.querySelector('[data-next]').hidden && inner < 8) {
          inner++;
          if (d.querySelector('[data-teach-panel]')) {
            d.querySelector('[data-teach-next="say"]').click();
            d.querySelector('[data-teach-next="turn"]').click();
            d.querySelector('[data-teach-return="1"]').click();
          }
          const nx = getButtons().find((b) => b.getAttribute('aria-disabled') !== 'true');
          if (!nx) break;
          nx.click();
        }
        if (isMadeUp) expect(d.querySelector('[data-made-up-tag]').textContent).toBe('Made-up word');
      }
      const nextBtn = d.querySelector('[data-next]');
      if (nextBtn && !nextBtn.hidden) nextBtn.click();
      await new Promise((r) => setTimeout(r, 10));
    }

    expect(d.querySelector('[data-save-json]')).toBeTruthy();
    expect(run.fetched).toEqual([]);

    d.querySelector('[data-save-csv]').click();
    d.querySelector('[data-save-json]').click();
    const csvText = run.downloads[0].body;
    const jsonData = JSON.parse(run.downloads[1].body);

    // Parts are kept strictly separate in saved JSON!
    const parts = jsonData.items.map((it) => it.part);
    expect(parts).toContain('pretest');
    expect(parts).toContain('teaching');
    expect(parts).toContain('transfer');
    const teachRec = jsonData.items.find((it) => it.part === 'teaching');
    expect(teachRec.taughtSound).toBe(targetSound);
    expect(teachRec.supportsUsed).toEqual(expect.arrayContaining(['mouth_tip', 'key_word', 'say_with_me', 'your_turn']));
    const transferRecs = jsonData.items.filter((it) => it.part === 'transfer');
    const forTarget = transferRecs.filter((t) => t.taughtSound === targetSound);
    expect(forTarget.length).toBeGreaterThanOrEqual(2);
    expect(forTarget.map((t) => t.transferType)).toContain('made-up');
    expect(transferRecs.every((t) => typeof t.taughtSound === 'string' && t.taughtSound.length > 0)).toBe(true);

    // Round-trip both CSV and JSON through packets_results_reader.js with valid integrity!
    const parsedJson = await resultsReader.read(JSON.stringify(jsonData), { name: 'dyn.json' });
    expect(parsedJson.ok).toBe(true);
    expect(parsedJson.sessions[0].integrity).toBe('ok');
    const parsedCsv = await resultsReader.read(csvText, { name: 'dyn.csv' });
    expect(parsedCsv.ok).toBe(true);
    expect(parsedCsv.sessions[0].integrity).toBe('ok');

    // Dynamic responsiveness report keeps parts separate and renders plain summary + transfer row!
    const dynReport = resultsReader.dynamicResponsivenessReport([parsedJson.sessions[0]]);
    expect(dynReport).toBeTruthy();
    expect(dynReport.disclaimer).toBe('This shows how the student responded to brief, scripted teaching. It is not a standardized dynamic assessment and has no published reference group yet. Use it with other evidence, never alone for eligibility.');
    expect(dynReport.parts.teaching).toBeGreaterThanOrEqual(1);
    expect(dynReport.parts.transfer).toBeGreaterThanOrEqual(2);
    expect(dynReport.taughtRows[0].sound).toBe(targetSound);
    expect(dynReport.taughtRows[0].rowText).toContain('taught /' + targetSound + '/ →');
    expect(dynReport.description).not.toMatch(/learning potential score/i);
    run.dom.window.close();
  });

  it('builds plain responsiveness summary, transfer rows, transfer speed, and "Sounds to work on" (follow-up items not all right alone) in packets_results_reader.js', () => {
    const session = {
      sessionId: 'dyn-rep-1',
      learner: 'Calm Owl',
      date: '2026-12-07',
      items: [
        { activity: 'isolation', word: 'ship', target: 'sh', helpMode: 'dynamic', helpLevel: 4, stepsSeen: ['again', 'slower', 'cue', 'model'], correct: true, part: 'pretest', teach: { sound: 'sh', picked: 'ch', supports: ['contrast_pair', 'mouth_tip', 'key_word', 'say_with_me', 'your_turn'] } },
        { activity: 'isolation', word: 'ship', target: 'sh', helpMode: 'dynamic', practice: true, part: 'teaching', taughtSound: 'sh', pickedSound: 'ch', supportsUsed: ['contrast_pair', 'mouth_tip', 'key_word', 'say_with_me', 'your_turn'] },
        { activity: 'isolation', word: 'shop', target: 'sh', helpMode: 'dynamic', helpLevel: 0, stepsSeen: [], correct: true, firstTry: true, part: 'transfer', taughtSound: 'sh', transferType: 'near', itemsAfterTeaching: 1 },
        { activity: 'isolation', word: 'fish', target: 'sh', helpMode: 'dynamic', helpLevel: 1, stepsSeen: ['again'], correct: true, firstTry: false, part: 'transfer', taughtSound: 'sh', transferType: 'farther', itemsAfterTeaching: 2 },
        { activity: 'isolation', word: 'shib', target: 'sh', helpMode: 'dynamic', helpLevel: 0, stepsSeen: [], correct: true, firstTry: true, part: 'transfer', taughtSound: 'sh', transferType: 'made-up', itemsAfterTeaching: 3 },
        { activity: 'isolation', word: 'shell', target: 'sh', helpMode: 'dynamic', helpLevel: 4, stepsSeen: ['again', 'slower', 'cue', 'model'], correct: true, part: 'posttest', teach: { sound: 'sh', picked: 'ch', supports: ['contrast_pair', 'mouth_tip', 'key_word', 'say_with_me', 'your_turn'] } },
        { activity: 'isolation', word: 'shell', target: 'sh', helpMode: 'dynamic', practice: true, part: 'teaching', taughtSound: 'sh', pickedSound: 'ch', supportsUsed: ['contrast_pair', 'mouth_tip', 'key_word', 'say_with_me', 'your_turn'] },
        { activity: 'isolation', word: 'sun', target: 's', helpMode: 'dynamic', helpLevel: 0, stepsSeen: [], correct: true, firstTry: true, part: 'pretest' },
      ],
    };
    const rep = resultsReader.dynamicResponsivenessReport([session]);
    expect(rep.taughtRows).toHaveLength(1);
    // 2026-12-07: a later follow-up item that was missed far enough to be taught again still counts (shell needed 4 helps).
    expect(rep.taughtRows[0].rowText).toBe('taught /sh/ → shop right alone → fish needed 1 help → shib right alone → shell needed 4 helps');
    expect(rep.taughtRows[0].transferSpeed).toBe(1);
    expect(rep.taughtRows[0].times).toBe(2); // Deduplicated: not double-counted across item.teach and part:'teaching'!
    // 2026-12-07: listed because 2 of its 4 follow-up items were right alone (partly), not because it was taught twice.
    expect(rep.soundsToWorkOn).toHaveLength(1);
    expect(rep.soundsToWorkOn[0]).toMatchObject({ sound: 'sh', times: 2, picked: [{ sound: 'ch', times: 2 }], outcome: 'partly', followupRight: 2, followupTotal: 4 });
    expect(rep.parts).toEqual({ pretest: 2, teaching: 2, posttest: 1, transfer: 3 });
    // 2026-12-07: the headline names each taught sound by what its follow-up items showed; it never says "Learned".
    expect(rep.description).toBe('Partly: /sh/.');

    // Right only with help on every follow-up item, and not right at all, are both "Not yet" (none right alone).
    const moreHelpRep = resultsReader.dynamicResponsivenessReport([{
      sessionId: 'dyn-rep-2', learner: 'Calm Owl', date: '2026-12-07',
      items: [
        { activity: 'isolation', word: 'fish', target: 'f', helpMode: 'dynamic', practice: true, part: 'teaching', taughtSound: 'f', pickedSound: 'v', supportsUsed: ['contrast_pair', 'mouth_tip'] },
        { activity: 'isolation', word: 'fan', target: 'f', helpMode: 'dynamic', helpLevel: 2, stepsSeen: ['again', 'slower'], correct: true, part: 'transfer', taughtSound: 'f', transferType: 'near', itemsAfterTeaching: 1 },
        { activity: 'isolation', word: 'leaf', target: 'f', helpMode: 'dynamic', helpLevel: 3, stepsSeen: ['again', 'slower', 'cue'], correct: true, part: 'transfer', taughtSound: 'f', transferType: 'farther', itemsAfterTeaching: 2 },
      ],
    }]);
    expect(moreHelpRep.description).toBe('Not yet: /f/.');
    const notYetRep = resultsReader.dynamicResponsivenessReport([{
      sessionId: 'dyn-rep-3', learner: 'Calm Owl', date: '2026-12-07',
      items: [
        { activity: 'isolation', word: 'fish', target: 'f', helpMode: 'dynamic', practice: true, part: 'teaching', taughtSound: 'f', pickedSound: 'v', supportsUsed: ['contrast_pair', 'mouth_tip'] },
        { activity: 'isolation', word: 'fan', target: 'f', helpMode: 'dynamic', helpLevel: 5, stepsSeen: ['again', 'slower', 'cue', 'model'], correct: false, part: 'transfer', taughtSound: 'f', transferType: 'near', itemsAfterTeaching: 1 },
      ],
    }]);
    expect(notYetRep.description).toBe('Not yet: /f/.');
  });

  it('uses non-overselling wording in packets-make.html and keeps EL sound lens guardrail beside L1 comparisons', () => {
    const makeHtml = readFileSync('packets-make.html', 'utf8');
    // 2026-12-07 (Packets DI flow): one name, "Dynamic practice", with a sub-line that says what the file does.
    expect(makeHtml).toContain('<span>Dynamic check <span class="radio-sub">Teaches, then sees what stuck. No help at first. On a miss the file gives help one step at a time, teaches the missed sound, then checks it with new words. Not a standardized test.</span></span>'); // 2026-12-09: Dynamic check name (owner)
    expect(makeHtml).not.toContain('teaching check');
    expect(makeHtml).not.toMatch(/dynamic assessment/i);
    expect(makeHtml).toContain('Not a standardized test.');

    // L1 transfer card keeps guardrail right next to the shared-vs-contrast split.
    const dom = new JSDOM('<!doctype html><html><body></body></html>');
    const card = followup.renderL1TransferCard(dom.window.document, [
      {
        date: '2026-12-07',
        items: [
          { activity: 'isolation', word: 'ship', target: 'sh', responses: ['ch'], correct: false, firstTry: false, tries: 2, phonemes: ['sh', 'i', 'p'] },
          { activity: 'isolation', word: 'map', target: 'm', responses: ['m'], correct: true, firstTry: true, tries: 1, phonemes: ['m', 'a', 'p'] },
        ],
      },
    ]);
    expect(card).toBeTruthy();
    const sel = card.querySelector('[data-l1-lens-select]');
    sel.value = 'es';
    sel.dispatchEvent(new dom.window.Event('change'));
    const inlineGuard = card.querySelector('[data-l1-guardrail-inline]');
    expect(inlineGuard).toBeTruthy();
    expect(inlineGuard.textContent).toBe('Transfer from the home language is expected and is not a sign of a disability.');
    dom.window.close();
  });

  it('supports Rank 5 error-matched supports and Rank 7 affirming home-language bridge (stripped in Check mode)', async () => {
    const voiceSup = ladder.errorMatchedSupport('isolation', { phonemes: ['f', 'i', 'sh'], position: 0, positionName: '' }, 'f', 'v');
    expect(voiceSup.ids).toEqual(['throat_buzz', 'box_highlight']);
    expect(voiceSup.cues[0]).toContain('throat');
    expect(voiceSup.highlightIndex).toBe(0);
    expect(voiceSup.boxCount).toBe(3);

    const vowelSup = ladder.errorMatchedSupport('isolation', { phonemes: ['sh', 'i', 'p'], position: 1, positionName: 'middle' }, 'i', 'e');
    expect(vowelSup.ids).toContain('mouth_contrast');
    const contSup = ladder.errorMatchedSupport('blending', { phonemes: ['sh', 'i', 'p'] }, 'sh', 't');
    expect(contSup.ids).toContain('stretch_sound');

    const l1Bridge = {
      lang: 'es',
      name: 'Spanish',
      sounds: {
        sh: { partner: 'ch', note: 'In Spanish, /sh/ and /ch/ can feel close. Listening to both side by side helps your ear catch the difference.' },
      },
    };
    const builtCheck = await builder.buildPacket({
      words: ['ship', 'fish'], activities: ['isolation'], seed: 1,
      core, dictionary, banks: BANKS, loader, wordlist, toWav: fakeWav,
      helpPlan: { mode: 'check' }, l1Bridge,
    });
    const checkLesson = JSON.parse(/var lesson=(.*);\nvar labels=/.exec(builtCheck.html)[1]);
    expect(checkLesson.teach).toBeUndefined();

    const builtDyn = await builder.buildPacket({
      words: ['ship', 'fish'], activities: ['isolation'], seed: 1, showLetters: true,
      core, dictionary, banks: BANKS, loader, wordlist, toWav: fakeWav,
      helpPlan: { mode: 'dynamic', ladder: 'short' }, l1Bridge,
    });
    const dynLesson = JSON.parse(/var lesson=(.*);\nvar labels=/.exec(builtDyn.html)[1]);
    expect(dynLesson.teach.l1Bridge && dynLesson.teach.l1Bridge.lang).toBe('es');
    expect(dynLesson.teach.l1Bridge.sounds.sh.partner).toBe('ch');
    const seq = ladder.teachSequenceFor({ sound: 'sh', picked: 'ch', at: 0 }, dynLesson.teach, { activity: 'isolation', item: { phonemes: ['sh', 'i', 'p'], position: 0 } });
    expect(seq.supports).toEqual(expect.arrayContaining(['contrast_pair', 'stretch_sound', 'box_highlight', 'l1_bridge', 'mouth_tip', 'key_word']));
    expect(seq.l1Bridge && seq.l1Bridge.note).toContain('Spanish');
  });

  it('runs Rank 4 Try, teach, try again (sandwich) end-to-end with unseen parallel posttest and Pretest -> Posttest results summary', async () => {
    const built = await builder.buildPacket({
      words: ['ship', 'sun'],
      activities: ['isolation'],
      seed: 1,
      showLetters: true,
      core, dictionary, banks: BANKS, loader, wordlist, toWav: fakeWav,
      helpPlan: { mode: 'dynamic', format: 'sandwich' },
      phase: 'Teaching',
    });
    expect(verify.verifyPacket(built.html).result).toBe('closed');
    const lesson = JSON.parse(/var lesson=(.*);\nvar labels=/.exec(built.html)[1]);
    expect(lesson.helpPlan.format).toBe('sandwich');
    const pretestWords = new Set(lesson.blocks[0].items.map((it) => String(it.word || '').toLowerCase()));

    const run = runOfflinePacket(built.html);
    const { d } = run;
    const adj = d.getElementById('learner-adj');
    const ani = d.getElementById('learner-animal');
    if (adj && ani) { adj.value = 'Calm'; ani.value = 'Owl'; adj.dispatchEvent(new run.w.Event('change')); }
    d.querySelector('button.primary').click(); // Start
    await new Promise((r) => setTimeout(r, 15));

    // Pretest item 1: miss once -> 1 try, zero help, neutral feedback, Next appears immediately!
    const getButtons = () => [...d.querySelectorAll('ul.choices > li.choice button.primary')];
    const item1 = lesson.blocks[0].items[0];
    const wrong1 = item1.choices.findIndex((c) => c.label !== item1.target);
    getButtons()[wrong1].click();
    expect(d.querySelector('[data-teach-panel]')).toBeNull();
    expect(d.querySelector('[data-next]').hidden).toBe(false);
    d.querySelector('[data-next]').click();
    await new Promise((r) => setTimeout(r, 10));

    // Pretest item 2: answer correctly on first try -> advances to Teaching Round!
    const item2 = lesson.blocks[0].items[1];
    const right2 = item2.choices.findIndex((c) => c.label === item2.target);
    getButtons()[right2].click();
    d.querySelector('[data-next]').click();
    await new Promise((r) => setTimeout(r, 15));

    // Teaching round opens for the missed sound with "Teaching 1 of 1" and "Start posttest"!
    const panel = d.querySelector('[data-teach-panel="1"]');
    expect(panel).toBeTruthy();
    expect(panel.getAttribute('data-teach-sound')).toBe(item1.target);
    // 2026-12-07: one sound to teach has no "Sound 1 of 1" badge, and the button says what comes next in a
    // student's words ("Start the quick check", not "Start posttest").
    expect(d.querySelector('[data-teach-round="1"]')).toBeNull();
    d.querySelector('[data-teach-next="say"]').click();
    d.querySelector('[data-teach-next="turn"]').click();
    const startPostBtn = d.querySelector('[data-teach-return="1"]');
    expect(startPostBtn.textContent).toBe('Start the quick check');
    startPostBtn.click();
    await new Promise((r) => setTimeout(r, 15));

    // Complete all queued unseen parallel posttest items cleanly!
    let guard = 0;
    while (!d.querySelector('[data-save-json]') && guard < 12) {
      guard++;
      const btns = getButtons();
      const targetBtn = btns.find((b) => b.textContent.trim() === '/' + item1.target + '/' || b.textContent.trim() === item1.target);
      (targetBtn || btns[0]).click();
      const nx = d.querySelector('[data-next]');
      if (nx && !nx.hidden) nx.click();
      await new Promise((r) => setTimeout(r, 10));
    }
    expect(d.querySelector('[data-save-json]')).toBeTruthy();
    d.querySelector('[data-save-json]').click();
    const saved = JSON.parse(run.downloads[0].body);

    const preItems = saved.items.filter((it) => it.part === 'pretest');
    const teachItems = saved.items.filter((it) => it.part === 'teaching');
    const postItems = saved.items.filter((it) => it.part === 'posttest');
    expect(preItems.length).toBe(2);
    expect(teachItems.length).toBe(1);
    expect(postItems.length).toBeGreaterThanOrEqual(2);
    // Parallel posttest NEVER repeats pretest words!
    expect(postItems.every((p) => !pretestWords.has(String(p.word || '').toLowerCase()))).toBe(true);

    const parsed = await resultsReader.read(JSON.stringify(saved), { name: 'sandwich.json' });
    expect(parsed.ok).toBe(true);
    expect(parsed.sessions[0].integrity).toBe('ok');
    const rep = resultsReader.dynamicResponsivenessReport([parsed.sessions[0]]);
    expect(rep.parts.pretest).toBe(2);
    expect(rep.parts.teaching).toBe(1);
    expect(rep.parts.posttest).toBe(postItems.length);
    // 2026-12-07: each number is said for what it is (different words), and the headline names the sound, never "Learned".
    expect(rep.summaryLine).toContain('Before teaching: 1 of 2 right alone. After teaching, on new words for the taught sounds: ');
    expect(rep.summaryLine).not.toContain('→');
    expect(rep.description).toMatch(/^(Held|Partly|Not yet): \/[a-z_]+\/\.$/);
    expect(rep.description).not.toMatch(/learned/i);
    run.dom.window.close();
  });

  it('builds deterministic printable Direct Instruction scripts in packets-print-cards.js and packages the 570-clip review pack', () => {
    const printCards = require('../packets-print-cards.js');
    const model = printCards.buildDirectInstructionScriptModel({
      title: 'Digraphs Week 1',
      words: ['ship', 'fish', 'chip', 'sun'],
      activities: ['isolation', 'blending'],
      core,
      dictionary,
      helpMode: 'dynamic',
    });
    // 2026-12-07 (Packets DI flow): My turn / Together lines live inside each activity's own section.
    expect(model.sections.map((s) => s.id)).toEqual(['warmup', 'test_isolation', 'test_blending', 'correction', 'close']);
    const shipRow = model.wordList.find((w) => w.word === 'ship');
    const chipRow = model.wordList.find((w) => w.word === 'chip');
    expect(shipRow && shipRow.sounds).toEqual(['sh', 'i', 'p']);
    expect(shipRow && shipRow.estimated).toBe(false);
    expect(chipRow && chipRow.sounds).toEqual(['ch', 'i', 'p']);
    // Even without dictionary passed, digraph estimator keeps /sh/ and /ch/ intact.
    const estModel = printCards.buildDirectInstructionScriptModel({ words: ['ship', 'chip'], activities: ['isolation'] });
    expect(estModel.wordList.find((w) => w.word === 'ship').sounds).toEqual(['sh', 'i', 'p']);
    const txt = printCards.directInstructionScriptToText(model);
    // 2026-12-07 (Packets DI flow): the page is named "Teacher script"; it says once what kind of script it is,
    // spells the correction out as lines to say, and names the help mode the way the maker does.
    expect(txt).toContain('TEACHER SCRIPT');
    expect(txt).toContain('A Direct Instruction script: I do, we do, you do.');
    expect(txt).toContain('FIX A MISS RIGHT AWAY');
    expect(txt).toContain('After every fix, go back two words and ask them again.');
    expect(txt).toContain('What the file does (Dynamic check: Help as they go)'); // 2026-12-09: Dynamic check name (owner)
    const html = printCards.buildDirectInstructionScriptHtml(model);
    expect(html).toContain('<!doctype html>');
    expect(html).not.toMatch(/<script/i);
    // The word-list table is gone: each activity lists its own words with a tally.
    expect(html).not.toContain('Word list reference');
    expect(html).toContain('ship');

    const { buildPack } = require('../dev-tools/build_audio_review_pack.cjs');
    const pack = buildPack();
    expect(pack.totalClips).toBe(570);
    expect(pack.counts.nonwords).toBe(46);
    expect(pack.counts.syllables).toBe(256);
    expect(pack.counts.teach).toBe(96);
    expect(pack.items.filter((it) => it.needsRedo)).toEqual([]);
    expect(pack.items.every((it) => typeof it.audioUri === 'string' && it.audioUri.startsWith('data:audio/'))).toBe(true);
  });
});
