// @vitest-environment jsdom
// Wave 112 (2026-12-03):
// - School IT guide (packets-it.html) refresh for all 18 makers + Check-mode integrity disclosure
// - 10-language study-tools & worked-example callout in Family Progress Summary (packets_docx.js + packets-results.js)
// - RTL Arabic parity upgrade on 4 more earlier Spanish-only Bilingual Family Kits (64 packs, 50/64 Bilingual Family Kits)
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { webcrypto } from 'node:crypto';
import path from 'node:path';
import vm from 'node:vm';
import zlib from 'node:zlib';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const read = (f) => readFileSync(path.join(ROOT, f), 'utf8');

require('../word_sounds_take_home_loader.js');
const TH = globalThis.AlloWordSoundsTakeHome;
const SB = require('../packets_station_bilingual.js');
const ZIP = require('../packets_zip.js');
const DOCX = require('../packets_docx.js');
const MN = require('../packet_manipulative_builder.js');
const LS = require('../packet_life_skills_builder.js');
const AAC = require('../packet_aac_builder.js');
const SP = require('../packets_starter_packs.js');
const VERIFY = require('../packets_verify_core.js');

function readZipEntryUtf8(bytes, entryName) {
  const buf = Buffer.from(bytes);
  let off = 0;
  while (off + 30 <= buf.length) {
    if (buf.readUInt32LE(off) !== 0x04034b50) break;
    const method = buf.readUInt16LE(off + 8);
    const compSize = buf.readUInt32LE(off + 18);
    const nameLen = buf.readUInt16LE(off + 26);
    const extraLen = buf.readUInt16LE(off + 28);
    const name = buf.slice(off + 30, off + 30 + nameLen).toString('utf8');
    const dataStart = off + 30 + nameLen + extraLen;
    const raw = buf.slice(dataStart, dataStart + compSize);
    if (name === entryName) {
      return (method === 8 ? zlib.inflateRawSync(raw) : raw).toString('utf8');
    }
    off = dataStart + compSize;
  }
  return '';
}

async function until(fn, timeoutMs = 2500) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    const val = fn();
    if (val) return val;
    await new Promise((r) => setTimeout(r, 20));
  }
  return fn();
}

describe('Wave 112: IT Docs 18-Maker & Check Integrity, 10-Language Family Study-Tools Callout, and 4 More ES+AR RTL Kits', () => {
  it('updates packets-it.html to all eighteen makers and discloses Check-mode omission of Practice-only worked examples and glossaries', () => {
    const raw = read('packets-it.html');
    const doc = new JSDOM(raw).window.document;
    const text = doc.body.textContent.replace(/\s+/g, ' ');

    expect(text).toContain('One-click file handoff between Open, the eighteen makers, and the Starter Pack Library');
    expect(text).toContain('Practice-only worked examples and bilingual glossaries are omitted from scored check files.');
    expect(text).not.toContain('the fifteen makers');
    expect(text).not.toContain('!');

    const PROMISES = /\b(?:safe|safely|safety|safer|unsafe|secure|securely|security|insecure|guarantee[ds]?|certif\w*|compliant|compliance|tamper-?proof|trusted|bulletproof)\b/i;
    const BRITISH = /practis|standardis|licence|colour|\bmarking\b|\bmarked\b|\btick(?:ed|s)?\b|USB stick|\bwhilst\b|\bmaths\b|favour|behaviour|\bcentre\b/i;
    const cleaned = raw.replace(/Content-Security-Policy/gi, '');
    expect(PROMISES.exec(cleaned)).toBeNull();
    expect(BRITISH.exec(cleaned)).toBeNull();
  });

  it('adds a 10-language study-tools and worked-example callout to Conference and Class Progress .docx reports (with RTL support) and omits it cleanly when none are recorded', () => {
    const langs = ['es', 'fr', 'zh', 'ar', 'vi', 'pt', 'so', 'ht', 'sw', 'fa'];
    const expectedSnippets = {
      es: 'Apoyos de estudio que ayudaron en la pr\u00e1ctica:',
      fr: 'Outils d\u2019aide utilis\u00e9s pendant la pratique :',
      zh: '\u7ec3\u4e60\u4e2d\u4f7f\u7528\u7684\u5b66\u4e60\u652f\u6301\u5de5\u5177\uff1a',
      ar: '\u0623\u062f\u0648\u0627\u062a \u0627\u0644\u062f\u0639\u0645 \u0627\u0644\u0645\u0633\u062a\u062e\u062f\u0645\u0629 \u0641\u064a \u0627\u0644\u062a\u062f\u0631\u064a\u0628:',
      vi: 'C\u00e1c c\u00f4ng c\u1ee5 h\u1ed7 tr\u1ee3 h\u1ecdc t\u1eadp \u0111\u00e3 d\u00f9ng khi luy\u1ec7n t\u1eadp:',
      pt: 'Apoios de estudo usados na pr\u00e1tica:',
      so: 'Qalabka taageerada ee la adeegsaday intii lagu jiray tababarka:',
      ht: 'Zouti sip\u00f2 ki te itilize pandan pratik la:',
      sw: 'Vifaa vya msaada vilivyotumika wakati wa mazoezi:',
      fa: '\u0627\u0628\u0632\u0627\u0631\u0647\u0627\u06cc \u06a9\u0645\u06a9\u06cc \u0627\u0633\u062a\u0641\u0627\u062f\u0647\u200c\u0634\u062f\u0647 \u062f\u0631 \u062a\u0645\u0631\u06cc\u0646:',
    };

    const withSupportsModel = {
      studentName: 'BlueJay4',
      dateRange: '2026-12-01 to 2026-12-03',
      summary: { students: 1, files: 1, avgPercent: 88 },
      rows: [
        {
          learner: 'BlueJay4',
          title: 'Fraction Comparison Practice',
          activity: 'Manipulatives',
          date: '2026-12-03',
          scoreText: '88% (7/8)',
          percent: 88,
          supports: ['Worked example (2)', 'Read aloud (1)'],
        },
      ],
      studentFocus: [
        {
          learner: 'BlueJay4',
          supports: ['Worked example (2)', 'Read aloud (1)'],
        },
      ],
    };

    for (const lang of langs) {
      const conf = DOCX.buildProgressReportDocx(withSupportsModel, {
        zip: ZIP,
        singleStudent: true,
        familyLang: lang,
      });
      const confXml = readZipEntryUtf8(conf.bytes, 'word/document.xml');
      expect(confXml, `${lang} conference label`).toContain(expectedSnippets[lang]);
      expect(confXml, `${lang} conference supports`).toContain('Worked example (2), Read aloud (1)');

      const cls = DOCX.buildProgressReportDocx(withSupportsModel, {
        zip: ZIP,
        singleStudent: false,
        familyLang: lang,
      });
      const clsXml = readZipEntryUtf8(cls.bytes, 'word/document.xml');
      expect(clsXml, `${lang} class label`).toContain(expectedSnippets[lang]);
      expect(clsXml, `${lang} class supports`).toContain('Worked example (2)');
      if (lang === 'ar' || lang === 'fa') {
        expect(clsXml, `${lang} RTL bidi`).toContain('<w:bidi/>');
        expect(clsXml, `${lang} RTL run`).toContain('<w:rtl/>');
      }
    }

    // Without recorded supports, the callout omits the study-tools line cleanly
    const plainModel = {
      studentName: 'RedFox3',
      summary: { students: 1, files: 1, avgPercent: 90 },
      rows: [{ learner: 'RedFox3', title: 'Math Check', date: '2026-12-03', scoreText: '90%', percent: 90, supports: [] }],
      studentFocus: [{ learner: 'RedFox3', supports: [] }],
    };
    const plainRes = DOCX.buildProgressReportDocx(plainModel, { zip: ZIP, singleStudent: true, familyLang: 'es' });
    const plainXml = readZipEntryUtf8(plainRes.bytes, 'word/document.xml');
    expect(plainXml).toContain('Resumen para la familia');
    expect(plainXml).not.toContain('Apoyos de estudio que ayudaron');
  });

  it('shows localized study-tools and worked-example callout in packets-results.html Family Preview and Copy family note when results are loaded', async () => {
    const html = read('packets-results.html');
    const scripts = [...html.matchAll(/<script\b[^>]*\bsrc="([^"]+)"/gi)].map((m) => m[1]);
    const dom = new JSDOM(html, {
      url: 'https://packets.test/packets-results.html',
      runScripts: 'outside-only',
      pretendToBeVisual: true,
    });
    const w = dom.window;
    const d = w.document;
    const copied = [];
    Object.defineProperty(w, 'crypto', { configurable: true, value: webcrypto });
    w.TextEncoder = TextEncoder;
    w.TextDecoder = TextDecoder;
    w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
    w.scrollTo = () => {};
    w.URL.createObjectURL = () => 'blob:w112-results';
    w.URL.revokeObjectURL = () => {};
    w.HTMLElement.prototype.scrollIntoView = () => {};
    Object.defineProperty(w.navigator, 'clipboard', {
      configurable: true,
      value: { writeText: (txt) => { copied.push(String(txt)); return Promise.resolve(); } },
    });
    for (const src of scripts) {
      if (!src || /^https?:/.test(src)) continue;
      w.eval(read(src));
    }
    if (d.readyState === 'loading') d.dispatchEvent(new w.Event('DOMContentLoaded', { bubbles: true }));

    // Before results load: preview stays clean without study-tools line
    const langSel = d.getElementById('f-report-lang');
    langSel.value = 'es';
    langSel.dispatchEvent(new w.Event('change', { bubbles: true }));
    expect(d.querySelector('[data-bi-preview-supports="1"]')).toBeNull();

    // Load a Practice results JSON containing workedExample + hints supports
    const payload = JSON.stringify({
      kind: 'alloflow-take-home-result',
      schemaVersion: 3,
      lessonId: 'vocab-w112',
      revision: '1',
      lessonTitle: 'Ecosystems Vocabulary Practice',
      learnerName: 'SunOwl9',
      sessionId: 'w112-sess-1',
      activityTitles: { match: 'Match Words' },
      startedLocal: '2026-12-03T10:00:00-05:00',
      finishedLocal: '2026-12-03T10:02:10-05:00',
      durationMs: 130000,
      activeMs: 120000,
      summary: { items: 1, done: 1, firstTry: 1, afterRetry: 0, missed: 0, practised: 0 },
      items: [
        {
          n: 1,
          itemId: 'match-0',
          activity: 'match',
          word: 'ecosystem',
          target: 'ecosystem',
          responses: ['ecosystem'],
          attempts: 1,
          correct: true,
          firstTry: true,
          done: true,
          ms: 5200,
          supports: { workedExample: 2, hints: 1 },
          flag: '',
        },
      ],
    });
    const fileInput = d.getElementById('files');
    const resultFile = new w.File([payload], 'Ecosystems__SunOwl9__2026-12-03.json', { type: 'application/json' });
    Object.defineProperty(fileInput, 'files', { configurable: true, value: [resultFile] });
    fileInput.dispatchEvent(new w.Event('change', { bubbles: true }));

    expect(await until(() => !d.getElementById('state-results').hidden && d.querySelector('[data-bi-preview-supports="1"]'))).toBeTruthy();
    const esSup = d.querySelector('[data-bi-preview-supports="1"]');
    expect(esSup).not.toBeNull();
    expect(esSup.textContent).toContain('Apoyos de estudio que ayudaron en la pr\u00e1ctica:');
    expect(esSup.textContent).toContain('ejemplos resueltos paso a paso');
    expect(esSup.textContent).toContain('Worked example (2)');

    // Switch to Arabic (RTL) and verify RTL container + LTR nested tool span + clipboard copy
    langSel.value = 'ar';
    langSel.dispatchEvent(new w.Event('change', { bubbles: true }));
    const arSup = d.querySelector('[data-bi-preview-supports="1"]');
    expect(arSup).not.toBeNull();
    expect(d.querySelector('[data-bi-preview-lang="ar"]').getAttribute('dir')).toBe('rtl');
    expect(arSup.textContent).toContain('\u0623\u062f\u0648\u0627\u062a \u0627\u0644\u062f\u0639\u0645 \u0627\u0644\u0645\u0633\u062a\u062e\u062f\u0645\u0629 \u0641\u064a \u0627\u0644\u062a\u062f\u0631\u064a\u0628:');
    expect(arSup.querySelector('span[dir="ltr"]').textContent).toContain('Worked example (2)');

    d.querySelector('#report-lang-preview [data-copy-bi-note="1"]').click();
    await until(() => copied.length === 1);
    expect(copied[0]).toContain('\u0623\u062f\u0648\u0627\u062a \u0627\u0644\u062f\u0639\u0645');
    expect(copied[0]).toContain('Worked example (2)');
    w.close();
  });

  it('upgrades 4 more earlier Spanish-only Bilingual Family Kits in place to ES + AR RTL while keeping 64 packs and pinned kits intact', () => {
    expect(SP.PACKS).toHaveLength(67); // 2026-12-07 round 4: 67 packs (two Dynamic practice packs for Portuguese speakers)
    const biKits = SP.PACKS.filter((p) => Array.isArray(p.features) && p.features.includes('Bilingual Family Kit'));
    expect(biKits).toHaveLength(53);

    const upgradedIds = [
      'oer_manip_base_ten_k2',
      'oer_life_skills_money_g912',
      'oer_aac_core_16',
      'oer_aac_classroom_board',
    ];
    const deps = {
      loader: TH,
      stationBilingual: SB,
      manipulatives: MN,
      lifeSkills: LS,
      aac: AAC,
    };

    for (const id of upgradedIds) {
      const pack = SP.packById(id);
      expect(pack, id).toBeTruthy();
      expect(pack.buildConfig.homeLanguages, `${id} homeLanguages`).toEqual(['es', 'ar']);
      const entries = Object.entries(pack.buildConfig.bilingualGlossary || {});
      expect(entries, `${id} glossary length`).toHaveLength(6);
      for (const [term, langs] of entries) {
        expect(langs.es, `${id} ${term} es`).toBeTruthy();
        expect(langs.ar, `${id} ${term} ar`).toMatch(/[\u0600-\u06FF]/);
      }
      const built = SP.buildPackFile(pack, deps);
      const rep = VERIFY.verifyPacket(built.html);
      expect(rep.result, `${id} verifyPacket`).toBe('closed');
      expect(rep.counts.notExpected, `${id} notExpected`).toBe(0);
      expect(rep.counts.look, `${id} look`).toBe(0);
      expect(built.html, `${id} Arabic RTL`).toMatch(/[\u0600-\u06FF]/);
    }

    // Preserve Wave 97 & Wave 91 Spanish-only pinned kits
    for (const pinnedId of ['oer_manip_fractions_g45', 'oer_stem_plant_growth_g35', 'oer_sel_calm_reset']) {
      expect(SP.packById(pinnedId).buildConfig.homeLanguages, pinnedId).toEqual(['es']);
    }
    for (const pinnedDraftId of ['oer_vocab_el_school_g612', 'oer_vocab_el_life_work_g912']) {
      expect(SP.packById(pinnedDraftId).draft.homeLanguages, pinnedDraftId).toEqual(['es']);
    }
  });
});
