// Packets direct-instruction flow, reach (2026-12-07): Dynamic practice and the Teacher script can be found
// from the hub, About, the sound skills guide, the IT guide, the file format document and one starter pack.
// Part 1 reads the pages as files. Part 2 builds the starter pack's words with the real Word Sounds builder.
import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';
import { indexOfOrThrow } from './helpers/anchored_slice.js';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const read = (rel) => readFileSync(path.join(ROOT, rel), 'utf8');
const parse = (rel) => new JSDOM(read(rel)).window.document;
const squash = (text) => String(text || '').replace(/\s+/g, ' ').trim();

const HUB = 'packets.html';
const ABOUT = 'packets-about.html';
const GUIDE = 'packets-sound-skills-guide.html';
const IT = 'packets-it.html';
const DOCS = 'docs/packets-file-formats.md';
const DEEP_LINK = 'packets-make.html#help=dynamic';
const PACK_ID = 'oer_word_sounds_sh_ch_dynamic_k2';

const SP = require('../packets_starter_packs.js');
const handoff = require('../packets_handoff.js');

// The contract's "do not use" names. "Try, teach, try again" and "Help as they go" are the names to use.
const RETIRED_NAMES = /Dynamic Practice|Dynamic practice|Dynamic teaching|teaching check|graduated prompts|\bsandwich\b|Practice with help|help ladder|Custom help|teaching round|transfer items|transfer checks|pretest|posttest/; // 2026-12-09: Dynamic check name (owner)

describe('Dynamic check can be found from the pages a teacher starts on', () => { // 2026-12-09: Dynamic check name (owner)
  it('the hub has one short link under Word Sounds, and the results box says what comes back', () => {
    const doc = parse(HUB);
    const first = doc.querySelector('.goal-picker > .goal-grid > .goal-item');
    expect(first.querySelector('.goal-btn').getAttribute('href')).toBe('packets-make.html#help=standard');
    expect([...first.querySelectorAll('a.goal-pack')].map((a) => [a.textContent, a.getAttribute('href')])).toEqual([
      ['Or start from a ready pack', 'packets-packs.html#pack=oer_phonics_cvc_k2'],
      ['Or teach on a miss: Dynamic check with a Teacher script', DEEP_LINK], // 2026-12-09: Dynamic check name (owner)
      ['Play Story Trail · Choose from nine settings, from the beach to dinosaur country and outer space', 'packets-story-trail.html'],
    ]);
    // Still nine goals: the link sits inside the Word Sounds goal, in the style the other goals already use.
    expect(doc.querySelectorAll('.goal-picker > .goal-grid > .goal-item')).toHaveLength(9);
    expect(squash(doc.querySelector('.door-results-main').textContent)).toContain('Add up results');
    expect(squash(doc.querySelector('.door-results-main').textContent)).toContain('group students by skill');
    // 2026-12-09: Dynamic check name (owner)
    expect(squash(doc.getElementById('today').textContent)).toContain('Phonics and sound practice (with Dynamic check, which teaches on a miss, and a printable Teacher script)'); // 2026-12-09: plain wording (owner)
  });

  it('the deep link is one the maker reads: help=dynamic sets the help mode', () => {
    const maker = read('packets-make.js');
    const at = indexOfOrThrow(maker, 'function applySoundHelpHash(');
    expect(at).toBeGreaterThan(0);
    // The whole function, up to the next one at the same indent (it grew on 2026-12-07: a fixed length cut it short).
    const end = indexOfOrThrow(maker, '\n  function ', { from: at + 10 });
    expect(end).toBeGreaterThan(at);
    const body = maker.slice(at, end);
    expect(body).toContain('segs.help');
    expect(body).toMatch(/hVal === 'dynamic'/);
    expect(body).toContain('state.helpMode = hVal;');
    expect(parse('packets-make.html').querySelector('input[name="help-mode"][value="dynamic"]')).toBeTruthy();
  });

  it('About says what it does, and explains once how the script, the file and the results fit together', () => {
    const doc = parse(ABOUT);
    const section = doc.querySelector('section[aria-labelledby="teach-title"]');
    expect(doc.getElementById('teach-title').textContent).toBe('Dynamic check and the Teacher script'); // 2026-12-09: Dynamic check name (owner)
    const said = squash(section.textContent);
    expect(said).toContain('The student file gives no help at first. On a miss it gives step-by-step help, teaches the missed sound, then checks it with new words. It is not a standardized test.');
    const steps = [...section.querySelectorAll('ol.steps-list > li')].map((li) => squash(li.textContent));
    expect(steps).toHaveLength(3);
    expect(steps[0]).toContain('The adult teaches first.');
    expect(steps[0]).toContain('Direct Instruction Teacher script (I do, we do, you do)');
    expect(steps[1]).toContain('The student file gives guided practice.');
    expect(steps[1]).toContain('teaching moments');
    expect(steps[2]).toContain('Response to teaching');
    const sectionHrefs = [...section.querySelectorAll('a')].map((a) => a.getAttribute('href'));
    expect(sectionHrefs).toContain(DEEP_LINK);
    expect(sectionHrefs).toContain('packets-results.html');
    expect(sectionHrefs).toContain(GUIDE + '#help-title');
    // "a Direct Instruction script: I do, we do, you do" is said once on the page.
    expect(squash(doc.body.textContent).split('I do, we do, you do').length - 1).toBe(1);
    expect(squash(doc.body.textContent)).toContain('Sixty-seven ready-to-use packs'); // 2026-12-07 round 4: 67 packs
    expect(doc.querySelector('time').getAttribute('datetime')).toBe('2026-12-18'); // 2026-12-18: Story Trail update
  });

  it('the guide says how much help to choose, with the five names, and states the limits', () => {
    const doc = parse(GUIDE);
    const section = doc.querySelector('section[aria-labelledby="help-title"]');
    expect(doc.getElementById('help-title').textContent).toBe('How much help to choose');
    const rows = [...section.querySelectorAll('table.guide-table tbody tr')].map((tr) => [...tr.children].map((td) => squash(td.textContent)));
    // 2026-12-09, deliberately: the maker shows Standard, Dynamic and Check, then Guided and Choose myself in a fold.
    expect(rows.map((row) => row[0])).toEqual(['Standard practice', 'Dynamic check', 'Check', 'Guided practice', 'Choose myself']); // 2026-12-09: Dynamic check name (owner)
    for (const row of rows) { expect(row).toHaveLength(3); for (const cell of row.slice(1)) expect(cell.length).toBeGreaterThan(20); }
    // The names are the maker's own radio names.
    const radios = [...parse('packets-make.html').querySelectorAll('input[name="help-mode"]')].map((input) => squash(input.closest('label').textContent));
    rows.forEach((row, i) => expect(radios[i].startsWith(row[0]), radios[i]).toBe(true));
    const said = squash(section.textContent);
    expect(said).toContain('Help as they go teaches at the moment of a miss.');
    expect(said).toContain('Try, teach, try again asks the questions with no help');
    const limits = [...section.querySelectorAll('ul.plain-list > li')].map((li) => squash(li.textContent));
    expect(limits).toEqual([
      'Teaching on a miss works with Find Sounds, Blend Sounds and Break it Down. Sound Counting gets step-by-step help but no teaching moment.',
      'After a miss in Find Sounds, the follow-up items are three Find Sounds questions. After a miss in Blend Sounds or Break it Down, the file teaches the whole word and asks two follow-up questions in that same activity. Where it has no close words to build them from, it asks Find Sounds questions, which check the sound but not the blending or the breaking.',
      'It is not a standardized test. It shows how one student answered after a short teaching moment on one day.',
      'For a score you can compare week to week, use Check.',
    ]);
    expect(rows.find((row) => row[0] === 'Check')[2]).toBe('Checking progress. Check gives no help so that scores can be compared week to week.');
    expect(section.querySelector('a.btn').getAttribute('href')).toBe(DEEP_LINK);
    const levels = [...doc.querySelectorAll('h1, h2, h3')].map((node) => Number(node.tagName[1]));
    levels.forEach((level, i) => { if (i) expect(level - levels[i - 1]).toBeLessThanOrEqual(1); });
  });

  it('the IT guide says what a result file holds and what the maker page asks this site for', () => {
    const said = squash(parse(IT).body.textContent);
    expect(said).toContain('In a Word Sounds file made with Guided practice, Dynamic check, Check or Choose myself, each item also records the help mode, how much help the answer needed (0 to 5) and which help steps were shown.'); // 2026-12-09: Dynamic check name (owner)
    expect(said).toContain('When the file taught a sound after a miss, it records the sound taught, the sound picked instead, the teaching supports shown, whether the teaching was full or short or left for an adult, and how the follow-up items went.');
    expect(said).toContain('Dynamic check in phonics and sound practice needs no account and runs without AI, and the student file still connects to nothing: its teaching is fixed text and recordings stored inside the file.'); // 2026-12-09: Dynamic check name (owner)
    // The two extra sound files are the ones the maker names, and they exist.
    const maker = read('packets-make.js');
    for (const file of ['audio_bank_teach.json', 'audio_bank_nonwords.json']) {
      expect(said, file).toContain(file);
      expect(maker, file).toContain("url: '" + file + "'");
      expect(existsSync(path.join(ROOT, file)), file).toBe(true);
    }
  });

  it('uses one name for each thing on every page, and in the starter pack', () => {
    const pack = SP.packById(PACK_ID);
    const texts = {
      [HUB]: squash(parse(HUB).body.textContent),
      [ABOUT]: squash(parse(ABOUT).body.textContent),
      [GUIDE]: squash(parse(GUIDE).body.textContent),
      [IT]: squash(parse(IT).body.textContent),
      pack: [pack.title, pack.summary, pack.handoffReason, pack.draft.title].join(' '),
    };
    for (const [name, text] of Object.entries(texts)) {
      expect(RETIRED_NAMES.exec(text), name).toBeNull();
      // No em dash in the new text (the pages had none before).
      if (name !== IT) expect(text.includes('—'), name).toBe(false);
    }
    for (const name of [HUB, ABOUT, GUIDE, 'pack']) {
      expect(texts[name], name).toContain('Dynamic check'); // 2026-12-09: Dynamic check name (owner)
      expect(texts[name], name).toContain('Teacher script');
    }
  });

  it('every link on these pages points to a file, and an anchor, that exists', () => {
    for (const file of [HUB, ABOUT, GUIDE, IT]) {
      for (const a of parse(file).querySelectorAll('a[href]')) {
        const href = a.getAttribute('href');
        if (/^https:/.test(href) || href === './') continue;
        const [target, anchor] = href.split('#');
        const page = target || file;
        expect(existsSync(path.join(ROOT, page)), file + ' -> ' + href).toBe(true);
        // The goal cards that open a subject picker via the hub script use #hash links. Check their rendered destination.
        if (file === HUB && a.matches('.guide-choice') && href.startsWith('#')) {
          const dom = new JSDOM(read(HUB), { url: 'https://packets.test/' + HUB + href, runScripts: 'outside-only' });
          try {
            dom.window.eval(read('packets-page.js'));
            const doc = dom.window.document;
            expect(doc.querySelector('#start').hidden, href).toBe(false);
            expect(doc.querySelector('.guide-next').hidden, href).toBe(false);
            expect([...doc.querySelectorAll('.guide-subjects a')].map(link => link.lastChild.textContent), href)
              .toEqual(['Language and literacy', 'Math']);
          } finally { dom.window.close(); }
          continue;
        }
        // An anchor that is a plain id must be on the page. Anchors with "=" or a "from-" tag are read by the page's script.
        if (anchor && !/=/.test(anchor) && !/^(from-|practice-mode$|check-mode$)/.test(anchor)) {
          expect(parse(page).getElementById(anchor), file + ' -> ' + href).toBeTruthy();
        }
      }
    }
  });
});

describe('the file format document lists the help-mode fields', () => {
  const docs = read(DOCS);
  it('names every field of the contract, and marks the three new ones as added 2026-12-07 and optional', () => {
    for (const field of ['helpMode', 'helpLevel', 'stepsSeen', 'part', 'taughtSound', 'pickedSound', 'supportsUsed', 'transferType', 'itemsAfterTeaching', 'teach', 'teachKind', 'taughtFrom', 'missedSound']) {
      expect(docs, field).toContain('| `' + field + '` |');
    }
    for (const field of ['teachKind', 'taughtFrom', 'missedSound']) expect(docs, field).toContain('| `' + field + '` | Added 2026-12-07, optional.');
    expect(docs.match(/Added 2026-12-07, optional\./g)).toHaveLength(3);
    for (const value of ['`pretest`', '`teaching`', '`transfer`', '`posttest`', '`near`', '`farther`', '`made-up`', '`full`', '`short`', '`adult`', '`isolation`', '`blending`', '`segmentation`', '`manipulation`']) expect(docs, value).toContain(value);
    expect(docs).toContain('A teaching row with no `teachKind` is `full`.');
    expect(docs).toContain('**"Right alone"** means `helpLevel === 0`: right on the first try with no help.');
    for (const outcome of ['| `held` |', '| `partly` |', '| `not_yet` |', '| `no_followup` |']) expect(docs, outcome).toContain(outcome);
    expect(docs).toContain("`needsAdult: true`");
    expect(docs).toContain('"missed in Blend Sounds, checked with Find Sounds"');
    expect(docs).toContain('A reader must accept a file without any of these fields.');
  });

  it('says of the CSV what the student file writes today', () => {
    const loader = read('word_sounds_take_home_loader.js');
    expect(loader).toContain("header.push('help_mode', 'help_level', 'steps_seen', 'modeled_first', 'sound_source', 'phase');");
    expect(loader).toContain("header.push('part', 'taught_sound', 'picked_sound', 'teach_supports', 'transfer_type', 'items_after_teaching');");
    for (const column of ['help_mode', 'help_level', 'steps_seen', 'modeled_first', 'sound_source', 'phase', 'part', 'taught_sound', 'picked_sound', 'teach_supports', 'transfer_type', 'items_after_teaching']) {
      expect(docs, column).toContain('`' + column + '`');
    }
    // The three fields added on 2026-12-07 have their own columns, written only when a row has one of them.
    expect(loader).toContain("if (hasTeachDetail) header.push('teach_kind', 'taught_from', 'missed_sound');");
    for (const column of ['teach_kind', 'taught_from', 'missed_sound']) expect(docs, column).toContain('`' + column + '`');
    expect(docs).toContain('so the integrity value covers them');
  });
});

describe('one starter pack opens Word Sounds with Dynamic check', { timeout: 120000 }, () => { // 2026-12-09: Dynamic check name (owner)
  const pack = SP.packById(PACK_ID);

  it('is in the catalog as a Word Sounds draft that carries the help mode', () => {
    expect(SP.PACKS).toHaveLength(67); // 2026-12-07 round 4: 67 packs (two Dynamic practice packs for Portuguese speakers)
    expect(new Set(SP.PACKS.map((p) => p.id)).size).toBe(67);
    expect(pack).toMatchObject({
      // 2026-12-09: Dynamic check name (owner)
      title: 'sh and ch Sounds (Dynamic check)', subject: 'Literacy', gradeBand: 'K-2', makerName: 'Phonics & Sounds', makerHref: 'packets-make.html', directDownload: false, // 2026-12-09: plain wording (owner)
      features: ['Practice', 'Bilingual Family Kit', 'Print-Ready'],
    });
    expect(pack.draft).toMatchObject({ kind: 'word_sounds', lang: 'en', activities: ['isolation', 'blending'], helpMode: 'dynamic', homeLanguages: ['es', 'ar'] });
    expect(pack.draft.words).toEqual(['ship', 'shop', 'shed', 'shut', 'fish', 'dish', 'chip', 'chop', 'chin', 'much']);
    expect(Object.keys(pack.draft.bilingualGlossary)).toHaveLength(6);
    expect(pack.summary).toContain('Not a standardized test.');
    expect(String(pack.standards).trim()).not.toBe('');
    // Only this pack sets a help mode, and it is in the K-2 pathway and found by search.
    expect(SP.PACKS.filter((p) => p.draft && p.draft.helpMode).map((p) => p.id)).toEqual([PACK_ID, 'oer_word_sounds_pt_final_sounds_k2', 'oer_word_sounds_pt_new_sounds_k2']); // 2026-12-07 round 4: and the two packs for Portuguese speakers
    expect(SP.SCOPE_PATHWAYS.find((pw) => pw.id === 'path_k2').packIds).toContain(PACK_ID);
    expect(SP.filterPacks({ query: 'dynamic check' }).map((p) => p.id)).toEqual([PACK_ID, 'oer_word_sounds_pt_final_sounds_k2', 'oer_word_sounds_pt_new_sounds_k2']); // 2026-12-09: Dynamic check name (owner)
  });

  it('the handoff to the maker keeps the help mode, the activities and the words', () => {
    const clean = handoff.sanitizeDraft(JSON.parse(JSON.stringify(pack.draft)));
    expect(clean).toMatchObject({ kind: 'word_sounds', helpMode: 'dynamic', activities: ['isolation', 'blending'], homeLanguages: ['es', 'ar'] });
    expect(clean.words).toEqual(pack.draft.words);
    expect(Object.keys(clean.bilingualGlossary)).toHaveLength(6);
    // The maker reads the draft's help mode (read as text: the maker page is another session's file).
    const maker = read('packets-make.js');
    const at = indexOfOrThrow(maker, 'function applyWordSoundsDraft(');
    expect(at).toBeGreaterThan(0);
    expect(maker.slice(at, indexOfOrThrow(maker, '\n  function ', { from: at + 10 }))).toContain('applyDraftHelp(fresh, draft)');
    expect(maker).toMatch(/function applyDraftHelp\(fresh, draft\) \{[\s\S]{0,700}fresh\.helpMode = wanted;/);
  });

  it('really builds: every word, both activities, with teaching for sh and ch, and nothing that reaches the network', async () => {
    const tool = require('../dev-tools/make_word_sounds_packet.cjs');
    const { dictionary, core, loader, wordlist, builder } = tool.loadParts();
    const banks = tool.loadBanks({ shards: false });
    const verify = require('../packets_verify_core.js');
    const toWav = async (uri) => 'data:audio/wav;base64,' + Buffer.concat([Buffer.from('RIFF0000WAVE'), Buffer.from(uri.slice(-48))]).toString('base64');
    const base = { seed: 1, core, dictionary, banks, loader, wordlist, toWav };
    // The plan the maker makes for Dynamic practice, Help as they go (packets-make.js: mode 'dynamic', the full step-by-step help).
    const built = await builder.buildPacket(Object.assign({}, base, { words: pack.draft.words, activities: pack.draft.activities, helpPlan: { mode: pack.draft.helpMode, ladder: 'full' } }));
    expect(built.exceptions).toEqual([]);
    expect(verify.verifyPacket(built.html).result).toBe('closed');
    const lesson = JSON.parse(/var lesson=(.*);\nvar labels=/.exec(built.html)[1]);
    expect(lesson.helpPlan).toMatchObject({ mode: 'dynamic', before: false, afterMiss: true });
    expect(lesson.blocks.map((b) => [b.activity, b.items.map((i) => i.word).sort()])).toEqual([
      ['isolation', pack.draft.words.slice().sort()],
      ['blending', pack.draft.words.slice().sort()],
    ]);
    // The teaching data and the follow-up items for the two target sounds are in the file.
    expect(lesson.teach).toBeTruthy();
    for (const sound of ['sh', 'ch']) {
      expect(Array.isArray(lesson.transferPool[sound]) && lesson.transferPool[sound].length, sound).toBeGreaterThanOrEqual(1);
      // Find Sounds follow-ups, and (round 3) Blend Sounds ones for a miss in Blend Sounds, marked as such.
      for (const cand of lesson.transferPool[sound]) expect(cand.activity, sound).toBe(cand.forActivity || 'isolation');
      expect(lesson.transferPool[sound].some((cand) => !cand.forActivity), sound).toBe(true);
    }
    // What the guide says of Sound Counting: step-by-step help, but no teaching moment and no follow-up items.
    const counting = await builder.buildPacket(Object.assign({}, base, { words: pack.draft.words.slice(0, 4), activities: ['counting'], helpPlan: { mode: 'dynamic', ladder: 'full' } }));
    const countingLesson = JSON.parse(/var lesson=(.*);\nvar labels=/.exec(counting.html)[1]);
    expect(countingLesson.helpPlan).toMatchObject({ mode: 'dynamic', afterMiss: true });
    expect(countingLesson.teach).toBeFalsy();
    expect(countingLesson.transferPool).toBeFalsy();
  });
});

// Sound Check level 7 names three sound activities with Dynamic practice; the page link and the results group agree.
describe('Sound Check level 7 opens the maker with Dynamic check (2026-12-07)', () => { // 2026-12-09: Dynamic check name (owner)
  it('names the same three activities on the Sound Check page and on Add up results, and the link carries the help', () => {
    const SC = require('../packet_sound_check_builder.js');
    const seven = SC.LEVELS.find((l) => l.level === 7);
    expect([seven.activities, seven.helpMode]).toEqual([['isolation', 'segmentation', 'blending'], 'dynamic']);
    expect(SC.LEVELS.filter((l) => l.helpMode).map((l) => l.level)).toEqual([7]);
    expect(read('packets-sound-check.js')).toContain("encodeURIComponent(info.activities.join(',')) + (info.helpMode === 'dynamic' ? '&help=dynamic' : '')");
    expect(read('packets-results.js')).toContain("7: { name: 'Level 7: Sound swaps and vowel changes', acts: ['isolation', 'segmentation', 'blending'] }");
    // The maker reads both parts of such a link.
    const maker = read('packets-make.js');
    expect(maker).toContain("key === 'rehearse' || key === 'activities' || key === 'sound' || key === 'help'");
  });
});
