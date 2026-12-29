import { afterEach, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { TextDecoder, TextEncoder } from 'node:util';
import vm from 'node:vm';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const sentenceStudio = require('../packets_sentence_teach_studio.js');
const vocabStudio = require('../packets_vocab_teach_studio.js');
const vocabBuilder = require('../packet_vocab_builder.js');
require('../word_sounds_take_home_loader.js');
const takeHomeLoader = globalThis.AlloWordSoundsTakeHome;
const resultsReader = require('../packets_results_reader.js');
const portalSource = require('../packets_domain_portal_source.js');

const read = (file) => readFileSync(file, 'utf8');
const openWindows = [];

afterEach(() => {
  while (openWindows.length) {
    try { openWindows.pop().close(); } catch (_) {}
  }
});

describe('Sprint 16: Sentence Building Studio, Domain Portal v4, and Drive Packet-to-Form Auto-Extract', () => {
  it('runs Small-Group Because/But/So + Expansion + Combining session with delayed return, 2-day firm-up, Add-up-results CSV, and zero-script worksheet', async () => {
    const entries = sentenceStudio.parseSentenceLines([
      'bbs | Frogs live near ponds because ___ | because (cause) | Frogs live near ponds because they need water.',
      'expand | The bear slept. | When?, Where? | In winter, the bear slept inside a dark cave.',
      'combine | Rain fell. The river rose. | Use "because" | The river rose because rain fell.'
    ].join('\n'));
    expect(entries).toHaveLength(3);
    expect(entries.map((e) => e.mode)).toEqual(['bbs', 'expand', 'combine']);

    const sess = sentenceStudio.createSentenceSession(entries, { learners: ['BlueFox', 'RedPanda', 'GreenOwl'] });
    expect(sess.phase()).toBe('model');
    expect(sess.advancePhase()).toBe('rehearse');
    expect(sess.advancePhase()).toBe('check');

    // Stem 1: RedPanda misses -> triggers fix + delayed return after 2 stems
    const r1 = sess.markGroup({ BlueFox: true, RedPanda: false, GreenOwl: true });
    expect(r1.action).toBe('fix');
    expect(r1.scheduledReturn).toBe(true);
    sess.advancePhase(); // stem 2

    // Stem 2 & 3: all Got it
    sess.advancePhase(); sess.advancePhase(); sess.mark(true);
    sess.advancePhase(); sess.advancePhase(); sess.mark(true);

    // Delayed return for stem 1 -> all Got it
    expect(sess.current().isRecheck).toBe(true);
    expect(sess.phase()).toBe('check');
    sess.mark(true);
    expect(sess.isDone()).toBe(true);

    const sum = sess.summary();
    expect(sum.firstTryRight).toHaveLength(2);
    expect(sum.recheckRight).toHaveLength(1);
    expect(sum.needFirmUp).toHaveLength(1);

    // 2-distinct-day firm-up graduation
    let store = sentenceStudio.applyOutcomesToFirmUp(null, sum.outcomes, { day: '2026-12-13', moveOnDays: 2 });
    expect(sentenceStudio.activeFirmUpEntries(store)).toHaveLength(1);
    store = sentenceStudio.applyOutcomesToFirmUp(store, [{ entry: entries[0], firstTryGotIt: true }], { day: '2026-12-13', moveOnDays: 2 });
    expect(sentenceStudio.activeFirmUpEntries(store)).toHaveLength(1);
    store = sentenceStudio.applyOutcomesToFirmUp(store, [{ entry: entries[0], firstTryGotIt: true }], { day: '2026-12-14', moveOnDays: 2 });
    expect(sentenceStudio.activeFirmUpEntries(store)).toHaveLength(0);

    // Standard CSV round-trip via real AlloPacketResults.read()
    const csv = sentenceStudio.buildSentenceResultCsv(sum, { title: 'Unit 3 Syntax' });
    const parsed = await resultsReader.read(csv, { name: 'sentence-teach.csv' });
    expect(parsed.ok).toBe(true);
    expect(parsed.sessions).toHaveLength(3);
    const byCode = Object.fromEntries(parsed.sessions.map((s) => [s.learner, s]));
    expect(byCode.BlueFox.items[0].activity).toBe('tiered_writing');
    expect(byCode.BlueFox.items[0].firstTry).toBe(true);
    expect(byCode.RedPanda.items[0].firstTry).toBe(false);
    expect(byCode.RedPanda.items[0].correct).toBe(true);
    expect(byCode.RedPanda.items[0].tries).toBe(2);

    // Zero-script printable worksheet
    const sheetHtml = sentenceStudio.buildSentenceWorksheetHtml(entries, { title: 'Syntax <Practice>', learners: 'BlueFox, RedPanda' });
    expect(sheetHtml).toContain("default-src 'none'; script-src 'none'");
    expect(sheetHtml).not.toContain('<script');
    expect(sheetHtml).toContain('Syntax &lt;Practice&gt;');
    expect(sheetHtml).toContain('In winter, the bear slept inside a dark cave.');
  });

  it('boots packets-sentence-teach.html with strict offline CSP, RTL Arabic strip, hidden model during Check, Small-Group chips, and packets-page.js links', () => {
    const html = read('packets-sentence-teach.html');
    expect(html).toContain("connect-src 'none'");
    expect(html).toContain("style-src 'self'");
    const dom = new JSDOM(html, { url: 'https://packets.test/packets-sentence-teach.html', runScripts: 'outside-only' });
    const w = dom.window, d = w.document;
    openWindows.push(w);
    w.TextEncoder = TextEncoder;
    w.TextDecoder = TextDecoder;

    const ctx = dom.getInternalVMContext();
    for (const s of ['packets-page.js', 'packets_station_bilingual.js', 'packets_handoff.js', 'packets_teach_studio_core.js', 'packets_sentence_teach_studio.js']) {
      vm.runInContext(read(s), ctx, { filename: s });
    }

    d.getElementById('se-learner').value = 'BlueFox, RedPanda';
    d.getElementById('se-home-lang').value = 'ar';
    d.getElementById('se-start').click();

    expect(d.getElementById('se-live').hidden).toBe(false);
    expect(d.getElementById('se-bilingual-bar').dir).toBe('rtl');
    d.getElementById('se-next-phase').click(); // rehearse
    d.getElementById('se-next-phase').click(); // check
    expect(d.getElementById('se-model-box').classList.contains('se-model-hidden')).toBe(true);

    const chips = d.querySelectorAll('#se-group-marks .se-student-chip');
    expect(chips).toHaveLength(2);
    chips[1].click();
    d.getElementById('se-save-group-turn').click();
    expect(d.getElementById('se-correction').hidden).toBe(false);

    expect(read('packets-page.js')).toContain("'packets-sentence-teach.html'");
  });

  it('upgrades Domain Portal to v4 with owner-gated purgeClosedPortalPacks(), printable cut-apart access cards, strict sandbox, and source parity', () => {
    const codeGs = read('apps_script/packets_domain_portal/Code.gs');
    const indexHtml = read('apps_script/packets_domain_portal/Index.html');
    expect(portalSource.version).toBeGreaterThanOrEqual(4);
    expect(portalSource.codeGs).toBe(codeGs);
    expect(portalSource.indexHtml).toBe(indexHtml);
    expect(indexHtml).toContain('<iframe id="player-frame" title="Practice lesson" sandbox="allow-scripts" hidden></iframe>');
    expect(indexHtml).not.toContain('allow-same-origin');
    expect(indexHtml).toContain('id="t-download-link-cards"');
    expect(indexHtml).toContain('id="t-purge-closed"');
    expect(indexHtml).toContain("script-src \\'none\\'");

    // Run Code.gs in a mock Google Apps Script sandbox
    const files = [
      {
        name: 'pack-PK-11111111-1111-4111-8111-111111111111.json',
        content: JSON.stringify({ packId: 'PK-11111111-1111-4111-8111-111111111111', revoked: true }),
        trashed: false
      },
      {
        name: 'pack-PK-22222222-2222-4222-8222-222222222222.json',
        content: JSON.stringify({ packId: 'PK-22222222-2222-4222-8222-222222222222', revoked: false, expiresAt: '2099-01-01T00:00:00.000Z' }),
        trashed: false
      },
      {
        name: 'submission-PK-11111111-1111-4111-8111-111111111111-abc.csv',
        content: 'format,session_id\n',
        trashed: false
      }
    ];
    let activeUserEmail = 'student@school.edu';
    const makeIter = (arr) => {
      let i = 0;
      return { hasNext: () => i < arr.length, next: () => arr[i++] };
    };
    const fakeFolder = {
      getFiles: () => makeIter(files.map((f) => ({
        getName: () => f.name,
        getBlob: () => ({ getDataAsString: () => f.content }),
        setTrashed: (v) => { f.trashed = !!v; }
      })))
    };
    const sandbox = {
      PropertiesService: { getScriptProperties: () => ({ getProperty: (k) => (k === 'ALLOWED_DOMAIN' ? 'school.edu' : '') }) },
      Session: {
        getActiveUser: () => ({ getEmail: () => activeUserEmail }),
        getEffectiveUser: () => ({ getEmail: () => 'teacher@school.edu' })
      },
      DriveApp: { getFoldersByName: () => makeIter([fakeFolder]) }
    };
    vm.createContext(sandbox);
    vm.runInContext(codeGs, sandbox);

    // Non-owner student MUST be refused fail-closed
    const denied = sandbox.purgeClosedPortalPacks();
    expect(denied.ok).toBe(false);
    expect(denied.e).toBe('not-owner');
    expect(files[0].trashed).toBe(false);

    // Owner purges ONLY closed pack, keeping open pack & student submission intact!
    activeUserEmail = 'teacher@school.edu';
    const okRes = sandbox.purgeClosedPortalPacks();
    expect(okRes.ok).toBe(true);
    expect(okRes.purged).toBe(1);
    expect(files[0].trashed).toBe(true);
    expect(files[1].trashed).toBe(false);
    expect(files[2].trashed).toBe(false);
  });

  it('auto-extracts questions from a handed-off offline Vocabulary Practice .html file into Google Forms on packets-drive.html', async () => {
    const built = vocabStudio.buildOfflineVocabPractice(vocabStudio.PRESETS[0].entries, {
      vocabBuilder,
      loader: takeHomeLoader,
      title: 'Habitats Practice'
    });
    expect(built.ok).toBe(true);
    const bytes = new TextEncoder().encode(built.html);

    const dom = new JSDOM(read('packets-drive.html'), {
      url: 'https://packets.test/packets-drive.html#deliver-file',
      runScripts: 'outside-only'
    });
    const w = dom.window, d = w.document;
    openWindows.push(w);
    w.TextEncoder = TextEncoder;
    w.TextDecoder = TextDecoder;

    const ctx = dom.getInternalVMContext();
    for (const s of ['packets-page.js', 'packets_handoff.js', 'packets_verify_core.js']) {
      vm.runInContext(read(s), ctx, { filename: s });
    }
    w.AlloPacketHandoff = {
      take: () => Promise.resolve({
        name: built.filename,
        bytes: bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength)
      })
    };
    vm.runInContext(read('packets_quiz_export.js'), ctx, { filename: 'packets_quiz_export.js' });
    vm.runInContext(read('packets_drive_deliver.js'), ctx, { filename: 'packets_drive_deliver.js' });

    await new Promise((r) => setTimeout(r, 30));
    expect(d.getElementById('drive-extract-to-form').hidden).toBe(false);
    expect(d.getElementById('form-title').value).toContain('Habitats Practice');
    expect(d.getElementById('form-items').value).toContain('*');
    expect(d.getElementById('drive-form-status').textContent).toContain('Imported');
  });
});
