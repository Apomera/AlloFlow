import { afterAll, describe, expect, it } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
import { TextDecoder, TextEncoder } from 'node:util';
import { JSDOM } from 'jsdom';

// The small fixes of the teacher-journey review of AlloFlow Packets, 2026-11-13: a first-time teacher walked the front
// door, the four makers, giving files out and getting results back, and the guide for school IT, in Chromium at 375 px
// and 1280 px (findings and screenshots: C:\tmp\packets_build_1111\journey\). Each block below is one of the fixes.
const read = (file) => readFileSync(file, 'utf8');
const parse = (file) => new JSDOM(read(file)).window.document;
const squash = (text) => String(text).replace(/\s+/g, ' ').trim();
const MAKERS = ['packets-make.html', 'packets-check.html', 'packets-math-practice.html', 'packets-vocab.html'];
const csp = (doc) => doc.querySelector('meta[http-equiv="Content-Security-Policy"]').getAttribute('content');

describe('the front door says what each maker makes, at the sizes the makers state', () => {
  it('"a short check", not only "a math check": vocabulary files can be checks too', () => {
    const door = parse('packets.html');
    // The same lead now introduces the pathways and the file-based activities.
    const lead = squash(door.querySelector('.lead').textContent);
    expect(lead).toContain('Guided Reading (Steps 1–16)');
    expect(lead).toContain('Guided Math (Steps 1–20)');
    expect(lead).toContain('single-file practice and short checks');
    expect(lead).toContain('spreadsheet results');
    expect(squash(parse('packets-vocab.html').querySelector('#modes').textContent)).toContain('A check');
  });

  it('the sizes on the front door cover the sizes each maker says', () => {
    const facts = squash(parse('packets.html').querySelector('.facts').textContent);
    // 2026-11-14 (T1 + R1): reconciled math sizes (95 to 140 KB) and Word Sounds built WAV sizes (usually 1 to 5 MB at 64 kbps).
    // 2026-11-16: a default vocabulary file measured 1.4 MB in a browser (ten words; 30 recordings, about 1.3 MB of it), so the
    // line no longer puts vocabulary at 95 to 250 KB. The recordings are on unless the teacher turns them off.
    // 2026-11-16: every file carries the two reading fonts of Reading tools > Letters (Lexend, Atkinson Hyperlegible; +42.5 KB).
    expect(facts).toBe('One file. Phonics and sound practice is usually 0.5 to 2 MB. Vocabulary practice is about 180 KB, or about 0.4 MB for ten words with their recordings. Math and quick-naming files are about 150 to 400 KB. Works with no internet.'); // 2026-11-17: the review fixes, about +7 KB
    const [low, high] = /Math and quick-naming files are about (\d+) to (\d+) KB/.exec(facts).slice(1).map(Number);
    const kb = (file, id) => Number(/About (\d+) KB/.exec(parse(file).getElementById(id).textContent)[1]);
    for (const n of [kb('packets-check.html', 'size-note'), kb('packets-math-practice.html', 'size-note')]) expect(n >= low && n <= high, String(n)).toBe(true);
    expect(squash(parse('packets-vocab.html').querySelector('#step-2 .actions-note').textContent)).toContain('A file of vocabulary questions is about 180 KB.');
  });
});

describe('after saving, every maker says what Google Drive and Google Classroom need', () => {
  it('the same sentence in the first step of "What to do next", on all four makers', () => {
    const LINE = 'From Google Drive or Google Classroom, a student downloads the file first: the preview there does not run it.';
    for (const file of MAKERS) {
      const first = parse(file).querySelector('#after-save ol li');
      expect(squash(first.textContent), file).toBe('Send the file to your students the way you send any file: your learning platform, a shared drive or a USB drive. ' + LINE);
    }
    // The front door and the guide for school IT say the same of the previews.
    expect(squash(parse('packets.html').getElementById('check').textContent)).toContain('The previews in Google Drive, Google Classroom and the iPad Files app do not run the file.');
  });
});

describe('the vocabulary maker is exact about what it fetches and where AI was used ahead of time', () => {
  const doc = parse('packets-vocab.html');
  it('its line says the words are not uploaded, as the Word Sounds maker says, because it fetches the recordings of the words by need', () => {
    expect(squash(doc.querySelector('details.proof .proof-line').textContent)).toBe('This page runs without AI. No account. The words you type are not uploaded.');
    expect(squash(parse('packets-make.html').querySelector('details.proof .proof-line').textContent)).toBe('This page runs without AI. No account. The words you choose are not uploaded.');
    const proof = squash(doc.querySelector('details.proof .proof-body').textContent);
    expect(proof).toContain('For a file with recordings it gets, from this site, the small files that hold the recordings of your words, about 40 words in each.');
    expect(proof).toContain('That includes which of the small recording files were asked for, but not which words.');
    // True of the code: the media loader fetches only the store files that hold the wanted words.
    expect(squash(read('packets_vocab_media.js').replace(/\n\s*\/\/\s*/g, ' '))).toContain('Only the files that hold the wanted words are fetched.');
    expect(read('packets_vocab_media.js')).toContain("var INDEX = 'word_audio_shards/index.json';");
  });

  it('it says the meanings marked checked were checked with AI help, not by a person, as the word list itself records', () => {
    const bank = read('packets_vocab_bank_en.js');
    // 2026-11-13: the science and social-studies pass updates the dates and puts the editing note last.
    // 2026-11-23: the 100-word sample of extended words (batch 70) adds its date.
    expect(bank).toMatch(/checking: "Checked and corrected with AI assistance on November 12, 13, 14, 23 and 28, 2026[^"]*Not reviewed by a person\./);
    // 2026-11-17 (review D13): the badges say AI-checked and not checked.
    expect(squash(doc.getElementById('legend').textContent)).toBe('AI-checked This meaning was checked with AI help when the word list was prepared, not by a person. not checked No one has checked this meaning. Read these first.');
    const sources = squash(doc.getElementById('sources').textContent);
    expect(sources).toContain('Some meanings were checked and corrected with AI help when the word list was prepared, not by a person.');
    expect(sources).toContain('The recordings of words were made ahead of time with an AI voice (Kokoro).');
    expect(squash(doc.querySelector('details.proof .proof-body li').textContent)).toContain('Some meanings were checked and corrected ahead of time with AI help, not by a person.');
    // The recordings are Kokoro's, as the media loader says.
    expect(read('packets_vocab_media.js')).toContain('(Kokoro-82M, voice af_heart)');
    expect(doc.body.textContent).not.toMatch(/looked at when the word list was prepared/);
  });
});

describe('the guide for school IT and Find a picture say what is true of every page today', () => {
  it('the guide names the vocabulary builder, the vocabulary maker\'s requests and its device voice', () => {
    const guidePage = parse('packets-it.html');
    const fact = Object.fromEntries([...guidePage.querySelectorAll('.facts-table tr')].map((row) => [row.querySelector('th').textContent, squash(row.querySelector('td').textContent)]));
    expect(fact['License and code']).toContain('packet_vocab_builder.js (vocabulary practice and checks)');
    expect(fact["What this site's server can see"]).toContain('the phonics and sound, vocabulary, and Grades 6–12 morphology makers ask only for the ones they need'); // 2026-12-09: plain wording (owner)
    // 2026-11-23: a vocabulary file also plays the recordings stored in it (words, and meanings where the site has them).
    expect(fact['What leaves the device, and when']).toContain('A vocabulary file plays the recordings stored in it (words, and meanings where this site has them, made ahead of time with the same computer voice) and otherwise reads aloud only with a voice that runs on the device');
    expect(fact['The class mailbox kind']).toContain("Files made on this site's maker pages have no mailbox.");
    expect(read('word_sounds_take_home_loader.js')).toContain('localService === true');
  });

  it('Find a picture and the guide account for every page that can contact another site, including class links', () => {
    const line = squash(parse('packets-pictures.html').getElementById('proof-reach').textContent);
    expect(line).not.toContain('The other pages cannot connect to any other website');
    // 2026-11-16: four, with the two pages that use the computer voice (each downloads the Kokoro voice from Hugging Face when asked).
    // 2026-12-13 (311a3ff572): eight, with packets-drive.html (Send to Google Drive, Docs, Sheets & Forms). The guide names it.
    const others = readdirSync('.').filter((f) => /^packets[\w-]*\.html$/.test(f) && f !== 'packets-pictures.html')
      .filter((f) => /connect-src[^;]*https:\/\//.test(csp(parse(f))));
    const expected = ['packets-class.html', 'packets-drive.html', 'packets-feedback.html', 'packets-lesson.html',
      'packets-open.html', 'packets-read-along.html', 'packets-vocab-lookup.html', 'packets-voice.html',
      'packets-district-console.html', 'packets-pathway.html', 'packets-story-trail.html'];
    if (readdirSync('.').includes('packets-math-pathway.html')) expected.push('packets-math-pathway.html');
    // The independent reachability list includes the ten optional STEM returns and Typing.
    expected.push('packets-algebra.html', 'packets-calculus.html', 'packets-chemistry.html',
      'packets-dna.html', 'packets-genetics.html', 'packets-graphcalc.html', 'packets-magnetism.html',
      'packets-optics.html', 'packets-physics.html', 'packets-stats.html', 'packets-typing.html');
    expect(others.sort()).toEqual(expected.sort());
    const guide = squash(parse('packets-it.html').body.textContent);
    for (const f of others) expect(guide, f).toContain(f);
    // Refer to the checked list. The count varies when optional pathway pages are present.
    expect(line).toContain('The guide for school IT names the other Packets pages that can contact other websites and explains what they send');
  });
});

// ---------------------------------------------------------------------------
// The vocabulary maker, run (the stand-in word list and the real picture files, as tests/packets_vocab_pictures.test.js)
// ---------------------------------------------------------------------------
const opened = [];
afterAll(() => { opened.forEach((w) => { try { w.close(); } catch (_) {} }); });
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const PAGE_SCRIPTS = ['packets-page.js', 'word_sounds_take_home_loader.js', 'packets_verify_core.js', 'packets_zip.js', 'packets_handoff.js', 'packets_my_words.js', 'packets_vocab_bank_en.js',
  'word_sounds_symbols_en.js', 'word_picture_matcher.js', 'word_sounds_packet_builder.js', 'packets_vocab_media.js', 'packet_vocab_builder.js', 'packets-vocab.js'];
async function maker() {
  const dom = new JSDOM(read('packets-vocab.html'), { runScripts: 'outside-only', pretendToBeVisual: true, url: 'https://site.test/packets-vocab.html' });
  const w = dom.window, d = w.document;
  opened.push(w);
  w.TextEncoder = TextEncoder; w.TextDecoder = TextDecoder;
  w.URL.createObjectURL = () => 'blob:x'; w.URL.revokeObjectURL = () => {};
  w.HTMLAnchorElement.prototype.click = function () {};
  w.HTMLElement.prototype.scrollIntoView = function () {};
  // The picture files, read from disk in place of the site; the recordings are refused, so the device voice reads every word.
  w.fetch = (url) => (/word_audio_shards/.test(String(url)) ? Promise.reject(new TypeError('Failed to fetch'))
    : Promise.resolve({ ok: true, status: 200, text: () => Promise.resolve(read(String(url))) }));
  for (const src of PAGE_SCRIPTS) w.eval(src === 'packets_vocab_bank_en.js' ? read('tests/fixtures/packets_vocab_bank_fixture.js') : read(src));
  await wait(5);
  const $ = (id) => d.getElementById(id);
  const fire = (n, t) => n.dispatchEvent(new w.Event(t, { bubbles: true }));
  const until = async (test, what) => { for (let i = 0; i < 400; i++) { if (test()) return; await wait(20); } throw new Error('Timed out: ' + what); };
  return { w, d, $, fire, until, type: async (text) => { $('f-words').value = text; fire($('f-words'), 'input'); await wait(300); } };
}

describe('the vocabulary maker, run', () => {
  it('keeps the current words on printable extras and separates the two Day 4 plans from a single check', async () => {
    const p = await maker();
    const { w, d, $, until } = p;
    for (const lib of ['packets_literacy_desk_cards.js', 'packets_cognate_bridge.js', 'packets_family_note.js']) w.eval(read(lib));
    await p.type('habitat, predator, prey, cell');
    $('next-1').click();
    $('next-2').click();
    await until(() => !$('save').hidden, 'main file');
    const blobs = new Map(), downloads = [];
    w.URL.createObjectURL = (blob) => {
      const key = 'blob:file' + blobs.size;
      blobs.set(key, blob);
      return key;
    };
    w.HTMLAnchorElement.prototype.click = function () { downloads.push(blobs.get(this.href)); };
    async function contents(id) {
      const btn = $(id);
      expect(btn.hidden).toBe(false);
      const before = downloads.length;
      btn.click();
      await until(() => !btn.disabled, id);
      expect(downloads.length, $('vocab-extra-status').textContent + $('week-status').textContent).toBe(before + 1);
      return new Promise((resolve, reject) => {
        const reader = new w.FileReader();
        reader.onload = () => resolve(new w.Uint8Array(reader.result));
        reader.onerror = () => reject(reader.error);
        reader.readAsArrayBuffer(downloads[before]);
      });
    }
    $('vocab-practice-extras').open = true;
    for (const id of ['btn-vocab-frayer-cards', 'btn-vocab-family-slip']) {
      const sheet = new TextDecoder().decode(await contents(id));
      for (const word of ['habitat', 'predator', 'prey', 'cell']) expect(sheet).toContain(word);
      expect(sheet).not.toMatch(/<script\b/i);
    }
    $('week-prior-fold').open = true;
    for (const [id, mode] of [['download-week-zip', 'practice'], ['download-deep-week-zip', 'probe']]) {
      const files = w.AlloPacketZip.readZip(await contents(id));
      expect(files.length).toBeGreaterThanOrEqual(5);
      expect(files.every(f => f.crcOk)).toBe(true);
      const day4 = files.find(f => /Day4.*\.html$/.test(f.name));
      const lesson = w.AlloPacketVerify.readParts(new TextDecoder().decode(day4.bytes)).lesson;
      expect(lesson.mode).toBe(mode);
      if (mode === 'probe') {
        expect(lesson.blocks.flatMap(b => b.items).some(i => i.hints)).toBe(false);
        expect(files.some(f => f.name === 'Family_Vocabulary_Slip.html')).toBe(true);
      }
    }
    const check = d.querySelector('input[name="mode"][value="check"]');
    check.checked = true;
    p.fire(check, 'change');
    await until(() => !$('save').hidden, 'check file');
    expect($('vocab-practice-extras').hidden).toBe(true);
    expect($('week-prior-fold').hidden).toBe(true);
    const before = downloads.length;
    $('btn-vocab-frayer-cards').click();
    await wait(10);
    expect(downloads).toHaveLength(before);
  }, 30000);

  it('step 3 says "None of the 4 words has a picture", not "Only 0 of 4"', async () => {
    const p = await maker();
    await p.type('habitat, predator, prey, cell');
    p.$('next-1').click();
    p.$('next-2').click();
    await wait(60);
    const note = (id) => p.d.querySelector('[data-type="' + id + '"]').closest('label').querySelector('.choice-note').textContent;
    expect(note('picture')).toBe('None of the 4 words has a picture. Picture questions need at least 4, so that the other pictures are mostly words from your list.');
    expect(note('picword')).toBe(note('picture'));
  });

  it('a meaning the teacher typed is not "looked up again"; a check calls its sample a practice question; the after-save note names the teacher code', async () => {
    const p = await maker();
    await p.type('habitat, predator, prey, cell, zorbling');
    p.$('next-1').click();
    const row = () => p.d.querySelector('[data-row="zorbling"]');
    expect(row().querySelector('a[data-lookup]').textContent).toBe('Look it up online');
    const field = row().querySelector('.v-edit textarea, .v-edit input');
    field.value = 'A made-up word for this test';
    p.fire(field, 'input');
    [...row().querySelectorAll('.v-edit button')].find((b) => b.textContent === 'Save').click();
    await wait(30);
    expect(row().querySelector('.v-right .v-text').textContent).toContain('A made-up word for this test');
    expect(row().querySelector('a[data-lookup]').textContent).toBe('Look it up online');
    p.$('next-2').click();
    const check = p.d.querySelector('input[name="mode"][value="check"]');
    check.checked = true;
    p.fire(check, 'change');
    p.$('f-code').value = 'oak5';
    p.fire(p.$('f-code'), 'input');
    await p.until(() => !p.$('summary').hidden && p.$('making').hidden, 'the file');
    await wait(80);
    const rows = Object.fromEntries([...p.$('summary-rows').querySelectorAll('dt')].map((dt) => [dt.textContent, dt.nextElementSibling.textContent]));
    expect(rows['Practice first']).toMatch(/^(?:1 practice question, with right or wrong shown, not scored\. Its words are not in your list\.|None: every practice question shares a word with your list\.)$/);
    expect(p.$('after-code').hidden).toBe(true);
    p.$('save').click();
    expect(p.$('after-save').hidden).toBe(false);
    expect(p.$('after-code').hidden).toBe(false);
    expect(p.$('after-code').textContent).toBe('The answers screen inside the file opens with your teacher code. This page has not kept the code.');
  });
});
