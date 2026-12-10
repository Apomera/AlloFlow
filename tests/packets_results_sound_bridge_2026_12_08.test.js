// Packets round 6, results track (2026-12-08): the saved JSON result of a Word Sounds file names the language of the
// home-language sound bridge the file was made with (packet.soundBridge). The reader carries it as
// session.soundBridge, the "Home language sound lens" on Add up results starts on it, and the links from Results to
// the Word Sounds maker carry it (l1=<code>). It is a setting of the file, never a fact about the student.
// Files: packets_results_reader.js, packets_followup.js, packets-results.js.
//
// Each test of the new behavior can fail. To see it fail against the copies from before this round, point
// PACKETS_ROUND6_SRC at a folder that holds the old copies of those files (a file that is not there is read from
// the repo):
//   PACKETS_ROUND6_SRC=C:/tmp/packets_di_review_1207/round6/results/backup node node_modules/vitest/vitest.mjs run <this file> --maxWorkers=1
import { describe, it, expect, afterAll } from 'vitest';
import { createRequire } from 'node:module';
import { readFileSync, existsSync } from 'node:fs';
import { webcrypto } from 'node:crypto';
import path from 'node:path';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const ROOT = process.cwd();
const SRC = process.env.PACKETS_ROUND6_SRC || ROOT;
const at = (name) => (existsSync(path.join(SRC, name)) ? path.join(SRC, name) : path.join(ROOT, name));
const read = (name) => readFileSync(at(name), 'utf8');
const R = require(at('packets_results_reader.js'));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const clone = (v) => JSON.parse(JSON.stringify(v));

// ---- small results files, as a student file saves them (the shapes of packets_results_before_after_2026_12_07) ----
const SUP = ['contrast_pair', 'mouth_tip', 'key_word', 'say_with_me', 'your_turn'];
// Try, teach, try again: one answered row, right alone or missed.
function sw(word, target, right, o = {}) {
  const act = o.activity || 'isolation';
  const row = { itemId: act + '-' + word, activity: act, word, target, responses: [right ? target : (o.picked || 'e')], correct: right, firstTry: right, attempts: 1,
    done: true, practice: null, ms: 3000, helpMode: 'dynamic', helpLevel: right ? 0 : 5, stepsSeen: [], modeledFirst: false, soundSource: 'teacher', part: o.part || 'pretest' };
  for (const k of ['taughtSound', 'transferType', 'taughtFrom', 'missedSound', 'pickedSound']) if (o[k]) row[k] = o[k];
  if (o.iat != null) row.itemsAfterTeaching = o.iat;
  return row;
}
function teachRow(word, sound, picked) {
  return { itemId: 'isolation-' + word + '-teach-' + sound, activity: 'isolation', word, target: sound, responses: [], attempts: 0, firstTry: false, correct: false,
    done: true, ms: 0, practice: 'teaching', helpMode: 'dynamic', part: 'teaching', taughtSound: sound, pickedSound: picked || '', teachKind: 'full',
    supportsUsed: SUP.slice(), teach: { sound, picked: picked || null, at: 0, supports: SUP.slice() } };
}
const post = (word, sound, tt, iat, right) => sw(word, sound, right, { part: 'posttest', taughtSound: sound, transferType: tt, iat, taughtFrom: 'isolation' });
// /sh/ is missed twice, taught, then checked with three new words: 2 of 3 right alone, so /sh/ is a sound to work on.
// bridge: the value saved as packet.soundBridge. undefined leaves the field out, as every older file does.
function result(id, date, bridge, learner) {
  const items = [
    sw('sun', 's', true), sw('ship', 'sh', false, { missedSound: 'sh', pickedSound: 'ch', picked: 'ch' }), sw('map', 'm', true),
    sw('shop', 'sh', false, { missedSound: 'sh', pickedSound: 's', picked: 's' }), sw('top', 't', true),
    teachRow('ship', 'sh', 'ch'),
    post('shed', 'sh', 'near', 1, true), post('dish', 'sh', 'farther', 2, true), post('shub', 'sh', 'made-up', 3, false),
  ];
  items.forEach((row, i) => { row.n = i + 1; });
  const packet = { id: 'ws-bridge', version: 'A', engine: 'alloflow-packet/1', form: '', mode: 'practice', helpMode: 'dynamic' };
  if (bridge !== undefined) packet.soundBridge = bridge;
  return { kind: 'alloflow-take-home-result', schemaVersion: 3, sessionId: id, packet, lessonId: 'ws-bridge', lessonTitle: 'Find the Sound', learner: learner || 'Owl',
    durationMs: 480000, startedLocal: date + 'T09:00:00-05:00', finishedLocal: date + 'T09:08:00-05:00',
    activityTitles: { isolation: 'Find Sounds' }, items };
}
const session = async (d) => { const got = await R.read(JSON.stringify(d), { name: d.sessionId + '.json' }); expect(got.ok, d.sessionId).toBe(true); return got.sessions[0]; };
const has = (object, key) => Object.prototype.hasOwnProperty.call(object, key);

const LINK = 'packets-make.html#sound=sh&help=dynamic&format=sandwich&confused=ch&activity=isolation';

describe('A. the reader: session.soundBridge', () => {
  it('keeps a language code of two or three lower-case letters, as session.soundBridge', async () => {
    expect((await session(result('pt', '2026-12-08', 'pt'))).soundBridge).toBe('pt');
    expect((await session(result('hmn', '2026-12-08', 'hmn'))).soundBridge).toBe('hmn');
    // Read in lower case.
    expect((await session(result('upper', '2026-12-08', 'PT'))).soundBridge).toBe('pt');
    // A class mailbox copy holds the same result.
    const boxed = await R.read(JSON.stringify({ kind: 'alloflow-take-home-submission', takeHomeResult: result('boxed', '2026-12-08', 'pt') }), { name: 'boxed.json' });
    expect(boxed.sessions[0].soundBridge).toBe('pt');
  });

  it('drops anything else: the session has no soundBridge at all', async () => {
    const bad = ['<b>', 'portuguese', 12, '', undefined, null, 'p', 'pt-br', 'p t', 'p1', ['pt'], { code: 'pt' }, true, '__proto__'];
    for (let i = 0; i < bad.length; i++) {
      const s = await session(result('bad-' + i, '2026-12-08', bad[i]));
      expect(has(s, 'soundBridge'), String(JSON.stringify(bad[i]))).toBe(false);
      expect(JSON.stringify(s), String(JSON.stringify(bad[i]))).not.toContain('soundBridge');
    }
  });

  it('an older result, with no such field, reads as before; the field changes nothing else in a result that has it', async () => {
    const old = await session(result('same', '2026-12-08', undefined));
    expect(has(old, 'soundBridge')).toBe(false);
    const withBridge = clone(await session(result('same', '2026-12-08', 'pt')));
    delete withBridge.soundBridge;
    expect(withBridge).toEqual(clone(old));
    // The counts and the report of the taught sound are the same with and without it.
    const repOld = R.dynamicResponsivenessReport([await session(result('same', '2026-12-08', undefined))]);
    const repNew = R.dynamicResponsivenessReport([await session(result('same', '2026-12-08', 'pt'))]);
    expect(clone(repNew)).toEqual(clone(repOld));
    expect(repOld.taughtRows[0].lineText).toBe('/sh/: Taught once. Follow-up items right alone: 2 of 3. shed (a close word) right alone; dish (a different word) right alone; shub (made-up word) not yet.');
  });

  it('the CSV columns and the CSV exports do not hold it', async () => {
    const all = [].concat(R.COLUMNS, R.PROBE_COLUMNS, R.SUMMARY_COLUMNS).join(',').toLowerCase();
    expect(all).not.toMatch(/bridge|l1|home/);
    const a = await session(result('same', '2026-12-08', undefined));
    const b = await session(result('same', '2026-12-08', 'pt'));
    const csv = (s) => [R.dynamicTeachingCsv([s], 'Owl'), R.helpNeededCsv([s], 'Owl')].join('\n');
    expect(csv(b)).toBe(csv(a));
    expect(csv(b)).not.toMatch(/soundBridge|,pt,|,pt\r?\n/);
  });

  it('"Save all of this as one file" keeps it, and reads it back checked', async () => {
    const s = await session(result('kept', '2026-12-08', 'pt'));
    const bundle = clone(R.makeBundle({ sessions: [s, await session(result('plain', '2026-12-09', undefined))] }));
    expect(bundle.sessions[0].soundBridge).toBe('pt');
    expect(has(bundle.sessions[1], 'soundBridge')).toBe(false);
    const back = R.readBundle(bundle);
    expect(back.ok).toBe(true);
    expect(back.sessions.map((x) => x.soundBridge)).toEqual(['pt', undefined]);
    expect(has(back.sessions[1], 'soundBridge')).toBe(false);
    // A file that was edited by hand: a value that is not a language code is dropped.
    for (const badValue of ['<b>', 'portuguese', 12, '']) {
      const edited = clone(bundle);
      edited.sessions[0].soundBridge = badValue;
      expect(has(R.readBundle(edited).sessions[0], 'soundBridge'), String(badValue)).toBe(false);
    }
  });

  it('soundBridgeOf: the one language a list of results names, or nothing', async () => {
    const pt = await session(result('a', '2026-12-08', 'pt'));
    const pt2 = await session(result('b', '2026-12-09', 'pt'));
    const es = await session(result('c', '2026-12-10', 'es'));
    const none = await session(result('d', '2026-12-11', undefined));
    expect(R.soundBridgeOf([pt])).toBe('pt');
    expect(R.soundBridgeOf([pt, pt2])).toBe('pt');
    expect(R.soundBridgeOf([none, pt, none])).toBe('pt');
    expect(R.soundBridgeOf([pt, es])).toBe('');
    expect(R.soundBridgeOf([es, none, pt])).toBe('');
    expect(R.soundBridgeOf([none])).toBe('');
    expect(R.soundBridgeOf([])).toBe('');
    expect(R.soundBridgeOf(null)).toBe('');
    expect(R.soundBridgeOf([{ soundBridge: '<b>' }, { soundBridge: 12 }, null, 'pt'])).toBe('');
  });

  it('dynamicMakerLink adds l1=<code> only for a checked code, and is unchanged without one', () => {
    const entry = { sound: 'sh', format: 'sandwich', confused: 'ch', activities: ['isolation'] };
    expect(R.dynamicMakerLink(entry)).toBe(LINK);
    expect(R.dynamicMakerLink(entry, { script: true })).toBe(LINK + '&script=1');
    expect(R.dynamicMakerLink(entry, { l1: 'pt' })).toBe(LINK + '&l1=pt');
    expect(R.dynamicMakerLink(entry, { script: true, l1: 'pt' })).toBe(LINK + '&script=1&l1=pt');
    for (const badCode of ['<b>', 'portuguese', 12, '', null, 'pt&x=1', 'pt-br', '"><img>']) {
      expect(R.dynamicMakerLink(entry, { l1: badCode }), String(badCode)).toBe(LINK);
    }
    // The part is one the maker reads: its own check of the l1 part accepts the code.
    const maker = readFileSync(path.join(ROOT, 'packets-make.js'), 'utf8');
    expect(maker).toContain("key === 'script' || key === 'l1'");
    const makerRule = /\/\^\[a-z\]\{2,3\}\(-\[a-z0-9\]\{2,8\}\)\?\$\//;
    expect(makerRule.test(maker)).toBe(true);
    expect(/^[a-z]{2,3}(-[a-z0-9]{2,8})?$/.test('pt')).toBe(true);
  });
});

describe('B. the Add up results page: the lens and the links', () => {
  const opened = [];
  afterAll(() => { opened.forEach((w) => { try { w.close(); } catch (_) { /* closed */ } }); });
  async function page(docs, learnerStartsWith) {
    const dom = new JSDOM(read('packets-results.html'), { runScripts: 'outside-only', pretendToBeVisual: true, url: 'https://packets.test/site/packets-results.html' });
    const w = dom.window, d = w.document;
    opened.push(w);
    w.TextEncoder = TextEncoder; w.TextDecoder = TextDecoder;
    Object.defineProperty(w.crypto, 'subtle', { configurable: true, value: webcrypto.subtle });
    w.HTMLElement.prototype.scrollIntoView = function () {};
    // Every write to the browser's storage is noted, so a test can say that a pick wrote nothing.
    const writes = [];
    const setItem = w.Storage.prototype.setItem;
    w.Storage.prototype.setItem = function (key, value) { writes.push([String(key), String(value)]); return setItem.call(this, key, value); };
    for (const script of d.querySelectorAll('script[src]')) w.eval(read(script.getAttribute('src')));
    const $ = (id) => d.getElementById(id);
    const event = new w.Event('drop', { bubbles: true, cancelable: true });
    event.dataTransfer = { types: ['Files'], files: docs.map((one) => new w.File([JSON.stringify(one)], one.sessionId + '.json', { type: 'application/json', lastModified: new Date(2026, 11, 8, 9).getTime() })) };
    $('main').dispatchEvent(event);
    for (let i = 0; i < 1500 && !/\bread[,.]/.test($('said').textContent); i++) await sleep(10);
    if (!$('state-check').hidden) $('show-results').click();
    const radio = d.querySelector('input[name="view"][value="learner"]');
    radio.checked = true; radio.dispatchEvent(new w.Event('change', { bubbles: true }));
    const pick = (startsWith) => {
      const select = $('pick-learner');
      select.value = [...select.options].find((o) => o.textContent.startsWith(startsWith + ' (')).value;
      select.dispatchEvent(new w.Event('change', { bubbles: true }));
    };
    pick(learnerStartsWith);
    return { w, d, body: $('learner-body'), writes, pick, redraw: () => pick(learnerStartsWith) };
  }
  const flat = (node) => node.textContent.replace(/\s+/g, ' ').trim();
  // The lens as it stands on the page now (a redraw makes a new one).
  const lens = (body) => {
    const fold = body.querySelector('#learner-l1-lens');
    return { fold, select: fold.querySelector('select[data-l1-lens-select]'), why: fold.querySelector('[data-l1-lens-why]'), out: fold.querySelector('[data-l1-lens-output]') };
  };
  const choose = (w, select, code) => { select.value = code; select.dispatchEvent(new w.Event('change', { bubbles: true })); };
  const open = (w, fold) => { fold.open = true; fold.dispatchEvent(new w.Event('toggle')); };
  const links = (body) => [body.querySelector('li[data-work-sound="sh"] .dynamic-practice-link'), body.querySelector('li[data-work-sound="sh"] .dynamic-script-link')].map((a) => a.getAttribute('href'));
  const INTRO = 'Optional instructional lens for phonics and sound items (stays in this tab only, never saved or exported). Select a home language to compare shared-sound accuracy against English contrasts that are less common in that language.';

  it('one bridge language: the lens starts on it and says why; the maker links carry l1=pt', async () => {
    const { w, body } = await page([result('one', '2026-12-08', 'pt')], 'Owl');
    const { fold, select, why, out } = lens(body);
    expect(select.value).toBe('pt');
    expect(select.selectedOptions[0].textContent).toMatch(/^Portuguese \(Brazil\) \(Portugu.s \(Brasil\)\)$/);
    expect(flat(why)).toBe('Chosen because this file was made with the Portuguese (Brazil) sound bridge. You can change it.');
    expect(select.getAttribute('aria-describedby')).toBe(why.id);
    expect(why.id).toBeTruthy();
    // Words about the file, never a statement about the student.
    expect(flat(fold)).not.toMatch(/home language is|student's home language|speaks/i);
    // The lens is still folded away, with its name, its label and its own words as they were.
    expect(fold.open).toBe(false);
    expect(fold.querySelector('summary').textContent).toBe('Home language sound lens (optional)');
    expect(fold.querySelector('label[for="' + select.id + '"]').textContent).toBe('Home language');
    expect(flat(fold.querySelector('.l1-lens-body > p.hint'))).toBe(INTRO);
    expect(select.options[0].value).toBe('');
    expect(select.options[0].textContent).toBe('None selected');
    expect(out.getAttribute('role')).toBe('status');
    expect(out.textContent).toBe('');
    // Opened: the Portuguese lens is drawn without another pick, with every guardrail sentence.
    open(w, fold);
    const said = flat(out);
    expect(said).toContain('Transfer from the home language is expected and is not a sign of a disability.');
    expect(said).toContain('Cross-linguistic transfer is an expected part of learning a new language, not a sign of a reading disability. Dialect and prior schooling vary widely across speakers. Use this as an instructional lens alongside other classroom evidence, never as a diagnosis.');
    expect(said).toContain('Portuguese');
    expect(said).toContain('Sources: ');
    expect(lens(body).why).toBeTruthy();
    // The links for the sound to work on.
    expect(links(body)).toEqual([LINK + '&l1=pt', LINK + '&script=1&l1=pt']);
  }, 60000);

  it('two results with the same language, or one with it and one without: still one language', async () => {
    const both = await page([result('a', '2026-12-05', 'pt'), result('b', '2026-12-08', 'pt')], 'Owl');
    expect(lens(both.body).select.value).toBe('pt');
    expect(flat(lens(both.body).why)).toBe('Chosen because these results include a file made with the Portuguese (Brazil) sound bridge. You can change it.');
    expect(links(both.body).every((href) => /&l1=pt$/.test(href))).toBe(true);
    const mixed = await page([result('a', '2026-12-05', undefined), result('b', '2026-12-08', 'pt')], 'Owl');
    expect(lens(mixed.body).select.value).toBe('pt');
    expect(flat(lens(mixed.body).why)).toBe('Chosen because these results include a file made with the Portuguese (Brazil) sound bridge. You can change it.');
    expect(links(mixed.body).every((href) => /&l1=pt$/.test(href))).toBe(true);
  }, 60000);

  it('two different languages, or none: nothing is selected, no line, and the links are as they were', async () => {
    const two = await page([result('a', '2026-12-05', 'pt'), result('b', '2026-12-08', 'es')], 'Owl');
    expect(lens(two.body).select.value).toBe('');
    expect(lens(two.body).why).toBeNull();
    expect(lens(two.body).select.hasAttribute('aria-describedby')).toBe(false);
    expect(links(two.body).join(' ')).not.toContain('l1=');
    const none = await page([result('a', '2026-12-08', undefined)], 'Owl');
    expect(lens(none.body).select.value).toBe('');
    expect(lens(none.body).why).toBeNull();
    expect(lens(none.body).out.textContent).toBe('');
    expect(links(none.body)).toEqual([LINK, LINK + '&script=1']);
    // A value that is not a language code is the same as none.
    const junk = await page([result('a', '2026-12-08', '<b>')], 'Owl');
    expect(lens(junk.body).select.value).toBe('');
    expect(lens(junk.body).why).toBeNull();
    expect(links(junk.body)).toEqual([LINK, LINK + '&script=1']);
  }, 60000);

  it('a language the lens does not offer is not selected and gets no line', async () => {
    const { body } = await page([result('a', '2026-12-08', 'zz')], 'Owl');
    expect([...lens(body).select.options].some((o) => o.value === 'zz')).toBe(false);
    expect(lens(body).select.value).toBe('');
    expect(lens(body).why).toBeNull();
  }, 60000);

  it('the teacher picks another language, then None: each pick survives a redraw, and the file\'s language does not come back', async () => {
    const { w, body, redraw } = await page([result('one', '2026-12-08', 'pt')], 'Owl');
    let now = lens(body);
    expect(now.select.value).toBe('pt');
    open(w, now.fold);
    choose(w, now.select, 'es');
    // The line that explained the starting language is gone at once.
    expect(lens(body).why).toBeNull();
    expect(now.select.hasAttribute('aria-describedby')).toBe(false);
    expect(flat(now.out)).toContain('Spanish');
    redraw();
    now = lens(body);
    expect(now.select).not.toBeNull();
    expect(now.select.value).toBe('es');
    expect(now.why).toBeNull();
    redraw();
    expect(lens(body).select.value).toBe('es');
    // None is a pick too.
    choose(w, lens(body).select, '');
    expect(lens(body).out.textContent).toBe('');
    redraw();
    now = lens(body);
    expect(now.select.value).toBe('');
    expect(now.why).toBeNull();
    redraw();
    expect(lens(body).select.value).toBe('');
    // The links come from the file, not from the pick: they still carry the file's language.
    expect(links(body)).toEqual([LINK + '&l1=pt', LINK + '&script=1&l1=pt']);
  }, 60000);

  it('a pick is for one student: another student\'s lens still starts on that student\'s file', async () => {
    const { w, body, pick } = await page([result('owl', '2026-12-08', 'pt', 'Owl'), result('fox', '2026-12-08', 'pt', 'Fox')], 'Owl');
    choose(w, lens(body).select, '');
    pick('Fox');
    expect(lens(body).select.value).toBe('pt');
    expect(flat(lens(body).why)).toBe('Chosen because this file was made with the Portuguese (Brazil) sound bridge. You can change it.');
    pick('Owl');
    expect(lens(body).select.value).toBe('');
    expect(lens(body).why).toBeNull();
  }, 60000);

  it('nothing is written to the browser for a pick, with the keep switch off or on', async () => {
    const { w, d, body, writes, redraw } = await page([result('one', '2026-12-08', 'pt')], 'Owl');
    // The switch is off: the page has written nothing at all, before or after a pick.
    choose(w, lens(body).select, 'so');
    redraw();
    expect(lens(body).select.value).toBe('so');
    expect(writes).toEqual([]);
    expect(w.localStorage.length).toBe(0);
    expect(w.sessionStorage.length).toBe(0);
    // The switch is on: the results are kept (with the file's own language, which the results file holds), and a
    // pick still writes nothing.
    const keep = d.getElementById('keep');
    keep.checked = true;
    keep.dispatchEvent(new w.Event('change', { bubbles: true }));
    expect(writes.length).toBe(1);
    const kept = JSON.parse(writes[0][1]);
    expect(kept.sessions[0].soundBridge).toBe('pt');
    expect(Object.keys(kept).sort()).toEqual(['apart', 'goalDates', 'goals', 'kind', 'merges', 'note', 'paper', 'savedLocal', 'sessions', 'version']);
    choose(w, lens(body).select, 'vi');
    redraw();
    expect(lens(body).select.value).toBe('vi');
    choose(w, lens(body).select, '');
    redraw();
    expect(lens(body).select.value).toBe('');
    expect(writes.length).toBe(1);
    // What is kept names no picked language: Somali and Vietnamese are nowhere in it.
    const stored = Object.keys(w.localStorage).map((key) => w.localStorage.getItem(key)).join('\n');
    expect(stored).toContain('"soundBridge":"pt"');
    expect(stored).not.toMatch(/"(so|vi)"|Somali|Vietnamese|lens/i);
  }, 60000);
});
