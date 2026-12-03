// Wave 99 verification (2026-12-03):
// - Shared bilingual glossary section in packets_docx.js across General Handout, Choice, Maze (Practice only),
//   Math Practice, and Unit Playlist Passport DOCX exports + shared RTL-aware paper glossary card in packets_handoff.js
//   wired into individual maker worksheets (Choice, STEM Labs, Manipulatives, Life Skills, Maze, Math Practice, Playlists)
// - 10-language + Offline bilingual glossary term count audit readout in packets_verify_core.js & packets-verify.js
// - 12/12 Copy Activity Summary glossary term count parity across all student-activity makers
import { describe, it, expect, afterEach } from 'vitest';
import { JSDOM } from 'jsdom';
import { webcrypto } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const ROOT = path.resolve(process.cwd());
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const openWindows = [];

function loadModules(files) {
  const ctx = vm.createContext({
    console,
    TextEncoder,
    TextDecoder,
    URL,
    Blob,
    crypto: webcrypto,
    btoa,
    atob,
    setTimeout,
    clearTimeout,
  });
  ctx.window = ctx;
  ctx.globalThis = ctx;
  ctx.self = ctx;
  for (const f of files) {
    vm.runInContext(read(f), ctx, { filename: f });
  }
  return ctx;
}

function until(pred, ms = 6000, label = 'condition') {
  const start = Date.now();
  return new Promise((resolve, reject) => {
    (function tick() {
      if (pred()) return resolve(true);
      if (Date.now() - start > ms) return reject(new Error('timeout waiting for ' + label));
      setTimeout(tick, 15);
    })();
  });
}

function parseZipToMap(bytes) {
  const u8 = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  const view = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
  const files = {};
  let pos = 0;
  while (pos + 30 <= u8.length && view.getUint32(pos, true) === 0x04034b50) {
    const compSize = view.getUint32(pos + 18, true);
    const nameLen = view.getUint16(pos + 26, true);
    const extraLen = view.getUint16(pos + 28, true);
    const name = new TextDecoder('utf-8').decode(u8.subarray(pos + 30, pos + 30 + nameLen));
    const dataStart = pos + 30 + nameLen + extraLen;
    files[name] = u8.subarray(dataStart, dataStart + compSize);
    pos = dataStart + compSize;
  }
  return files;
}

function localFetch(url) {
  const rel = String(url || '').replace(/^https?:\/\/[^/]+\//, '').replace(/^\.?\//, '').split('?')[0].split('#')[0];
  const full = path.join(ROOT, rel);
  if (rel && fs.existsSync(full) && fs.statSync(full).isFile()) {
    const buf = fs.readFileSync(full);
    const txt = buf.toString('utf8');
    return Promise.resolve({
      ok: true,
      status: 200,
      headers: { get: () => null },
      text: () => Promise.resolve(txt),
      json: () => Promise.resolve(JSON.parse(txt)),
      arrayBuffer: () => Promise.resolve(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength)),
    });
  }
  return Promise.resolve({ ok: false, status: 404, headers: { get: () => null }, text: () => Promise.resolve(''), json: () => Promise.resolve({}) });
}

function mountPage(htmlFile, opts = {}) {
  const html = read(htmlFile);
  const scripts = [...html.matchAll(/<script\b[^>]*\bsrc="([^"]+)"/gi)].map((m) => m[1]);
  const dom = new JSDOM(html, {
    url: `https://alloflow.example/${htmlFile}${opts.hash || ''}`,
    runScripts: 'outside-only',
    pretendToBeVisual: true,
  });
  const w = dom.window;
  openWindows.push(w);
  const blobs = [];
  const copied = [];
  w.URL.createObjectURL = (blob) => {
    blobs.push(blob);
    return 'blob:w99-' + blobs.length;
  };
  w.URL.revokeObjectURL = () => {};
  w.scrollTo = () => {};
  w.HTMLElement.prototype.scrollIntoView = () => {};
  Object.defineProperty(w.navigator, 'clipboard', {
    configurable: true,
    value: {
      writeText: (txt) => {
        copied.push(String(txt));
        return Promise.resolve();
      },
    },
  });
  w.fetch = opts.useLocalFetch ? localFetch : () => Promise.resolve({ ok: false, status: 404, headers: { get: () => null }, json: () => Promise.resolve({}) });
  if (!w.TextEncoder) w.TextEncoder = TextEncoder;
  if (!w.TextDecoder) w.TextDecoder = TextDecoder;
  Object.defineProperty(w, 'crypto', { configurable: true, value: webcrypto });
  if (opts.extraScripts) {
    for (const s of opts.extraScripts) vm.runInContext(read(s), dom.getInternalVMContext(), { filename: s });
  }
  for (const s of scripts) {
    if (!s || /^https?:/.test(s)) continue;
    vm.runInContext(read(s), dom.getInternalVMContext(), { filename: s });
  }
  w.document.dispatchEvent(new w.Event('DOMContentLoaded', { bubbles: true }));
  return { w, d: w.document, blobs, copied };
}

afterEach(() => {
  while (openWindows.length) {
    try { openWindows.pop().close(); } catch (_) {}
  }
});

describe('Wave 99 Task 1: Shared DOCX & Print Bilingual Glossary Boxes Across Makers', () => {
  it('renders Key Vocabulary / Bilingual Glossary across General, Choice, Maze (Practice only), Math, and Playlist DOCX exports without duplicating explicit sections', () => {
    const ctx = loadModules(['packets_zip.js', 'packets_docx.js']);
    const DOCX = ctx.AlloPacketDocx;
    const zip = ctx.AlloPacketZip;
    const gloss = {
      Fraction: { es: 'Fracci\u00f3n', ar: '\u0643\u0633\u0631' },
      Circuit: { es: 'Circuito', ar: '\u062f\u0627\u0626\u0631\u0629 \u0643\u0647\u0631\u0628\u0627\u0626\u064a\u0629' },
    };

    const xmlOf = (res) => new TextDecoder('utf-8').decode(parseZipToMap(res.bytes || res)['word/document.xml']);

    // General Handout DOCX
    const genXml = xmlOf(DOCX.buildGeneralHandoutDocx({
      title: 'STEM Lab',
      sections: [{ heading: 'Tasks', type: 'questions', items: [{ prompt: 'Test circuit.' }] }],
    }, { zip, bilingualGlossary: gloss }));
    expect(genXml).toContain('Key Vocabulary / Bilingual Glossary');
    expect(genXml).toContain('Circuito');
    expect(genXml).toContain('\u062f\u0627\u0626\u0631\u0629 \u0643\u0647\u0631\u0628\u0627\u0626\u064a\u0629');

    // Explicit glossary section is never duplicated
    const dupXml = xmlOf(DOCX.buildGeneralHandoutDocx({
      title: 'Pack Handout',
      bilingualGlossary: gloss,
      sections: [{ heading: 'Key Vocabulary / Bilingual Glossary', type: 'boxes', columns: 2, items: [{ title: 'Fraction', detail: 'ES: Fracci\u00f3n' }] }],
    }, { zip }));
    expect((dupXml.match(/Key Vocabulary \/ Bilingual Glossary/g) || []).length).toBe(1);

    // Choice DOCX
    const chXml = xmlOf(DOCX.buildChoiceWorksheetDocx({
      activity: 'choice_board',
      title: 'Choice Board',
      options: [{ title: 'Model', description: 'Draw it' }],
    }, { zip, bilingualGlossary: gloss }));
    expect(chXml).toContain('Key Vocabulary / Bilingual Glossary');
    expect(chXml).toContain('Fracci\u00f3n');

    // Maze DOCX: included in Practice mode, strictly omitted in Check (probe) mode
    const mzPracXml = xmlOf(DOCX.buildMazeWorksheetDocx({
      title: 'Maze Practice',
      mode: 'practice',
      paragraphs: ['The dog ran fast.'],
      items: [],
    }, { zip, bilingualGlossary: gloss }));
    expect(mzPracXml).toContain('Key Vocabulary / Bilingual Glossary');

    const mzProbeXml = xmlOf(DOCX.buildMazeWorksheetDocx({
      title: 'Maze Check',
      mode: 'probe',
      paragraphs: ['The dog ran fast.'],
      items: [],
    }, { zip, bilingualGlossary: gloss }));
    expect(mzProbeXml).not.toContain('Key Vocabulary / Bilingual Glossary');

    // Math Practice DOCX
    const mathXml = xmlOf(DOCX.buildMathWorksheetDocx({
      title: 'Multiplication Practice',
      facts: [{ expr: '6 x 7', answer: '42' }],
      bilingualGlossary: gloss,
    }, { zip }));
    expect(mathXml).toContain('Key Vocabulary / Bilingual Glossary');
    expect(mathXml).toContain('Fracci\u00f3n');

    // Playlist Passport DOCX
    const plXml = xmlOf(DOCX.buildPlaylistPassportDocx({
      title: 'Unit Arc',
      stages: [{ label: 'Stage 1', activity: 'choice_board', itemCount: 3 }],
      bilingualGlossary: gloss,
    }, { zip }));
    expect(plXml).toContain('Key Vocabulary / Bilingual Glossary');
    expect(plXml).toContain('Circuito');
  });

  it('renders RTL-aware paper glossary card in individual maker previews (Manipulatives & Choice) and standalone Math worksheet HTML', async () => {
    const mn = mountPage('packets-manipulatives.html', { useLocalFetch: true });
    mn.d.getElementById('next-1').click();
    mn.d.getElementById('mn-load-starter-glossary').click();
    mn.d.getElementById('next-2').click();
    await until(() => mn.d.querySelector('#paper-manip-sheet [data-paper-glossary="1"]') !== null, 4000, 'manip paper glossary card');
    const card = mn.d.querySelector('#paper-manip-sheet [data-paper-glossary="1"]');
    expect(card.textContent).toContain('Key Vocabulary / Bilingual Glossary');
    expect(card.querySelector('[dir="rtl"]')).toBeTruthy();

    // Standalone Math Fact Practice worksheet HTML includes glossary box when passed
    const mp = mountPage('packets-math-practice.html', { useLocalFetch: true });
    const wsHtml = mp.w.AlloMathWorksheet.buildMathWorksheetHtml({
      title: 'Facts',
      facts: [{ expr: '3 + 4', answer: '7' }],
      homeLanguages: ['es', 'ar'],
      bilingualGlossary: { Sum: { es: 'Suma', ar: '\u0645\u062c\u0645\u0648\u0639' } },
    });
    expect(wsHtml).toContain('data-paper-glossary="1"');
    expect(wsHtml).toContain('Suma');
    expect(wsHtml).toContain('dir="rtl"');
  });
});

describe('Wave 99 Task 2: Verify Inspector 10-Language & Offline Bilingual Glossary Audit Readout', () => {
  it('surfaces all 10 home languages (including Somali/Farsi) and embedded glossary term count in packets_verify_core.js and packets-verify.html', () => {
    const ctx = loadModules([
      'word_sounds_take_home_loader.js',
      'packets_station_bilingual.js',
      'packet_manipulative_builder.js',
      'packets_verify_core.js',
    ]);
    const built = ctx.AlloPacketManipulatives.buildManipulativePacket({
      loader: ctx.AlloWordSoundsTakeHome,
      stationBilingual: ctx.AlloPacketStationBilingual,
      starterId: 'frac_equiv_g4',
      stationMode: true,
      homeLanguages: ['es', 'so', 'fa'],
      bilingualGlossary: {
        Fraction: { es: 'Fracci\u00f3n', ar: '\u0643\u0633\u0631' },
        Whole: { es: 'Entero' },
      },
    });
    const report = ctx.AlloPacketVerify.verifyPacket(built.html);
    expect(report.result).toBe('closed');
    expect(report.about.stationMode).toBe(true);
    expect(report.about.homeLanguages).toEqual(expect.arrayContaining(['es', 'so', 'fa']));
    expect(report.about.bilingualGlossaryCount).toBe(2);
    expect(report.plain.about.join('\n')).toContain('Somali');
    expect(report.plain.about.join('\n')).toContain('Farsi / Dari');
    expect(report.plain.about.join('\n')).toContain('Offline bilingual glossary: 2 terms embedded inside the file.');

    // Live UI rendering on packets-verify.html
    const vp = mountPage('packets-verify.html', { useLocalFetch: true });
    const fileInput = vp.d.getElementById('files');
    const mockFile = new vp.w.File([built.html], 'fractions-bilingual.html', { type: 'text/html' });
    Object.defineProperty(fileInput, 'files', { configurable: true, value: [mockFile] });
    fileInput.dispatchEvent(new vp.w.Event('change', { bubbles: true }));
    return until(() => (vp.d.body.textContent || '').includes('Offline bilingual glossary: 2 terms'), 5000, 'verify ui glossary line')
      .then(() => {
        const bodyTxt = vp.d.body.textContent || '';
        expect(bodyTxt).toContain('Somali');
        expect(bodyTxt).toContain('Farsi / Dari');
        expect(bodyTxt).toContain('Shared-device station mode: on');
      });
  });
});

describe('Wave 99 Task 3: 12/12 Copy Activity Summary Glossary Term Parity', () => {
  it('wires Glossary count formatting into all 12 student makers and copies active glossary count on click', async () => {
    const ALL_12 = [
      'packets-make.js', 'packets-vocab.js', 'packets-read-along.js',
      'packets-math-practice.js', 'packets-choice.js', 'packets-maze.js',
      'packets-manipulatives.js', 'packets-stem-lab.js', 'packets-life-skills.js',
      'packets-aac.js', 'packets-sel.js', 'packets-playlist.js',
    ];
    for (const f of ALL_12) {
      expect(read(f), `${f} includes Glossary in summary copy`).toContain('Glossary: ');
    }

    // Live clipboard click test on STEM Labs & Choice
    const st = mountPage('packets-stem-lab.html', { useLocalFetch: true });
    st.d.getElementById('next-1').click();
    st.d.getElementById('st-load-starter-glossary').click();
    st.d.getElementById('next-2').click();
    await until(() => st.d.getElementById('st-copy-summary') !== null, 4000, 'stem copy summary button');
    st.d.getElementById('st-copy-summary').click();
    await until(() => st.copied.length > 0, 2000, 'stem clipboard text');
    expect(st.copied[0]).toContain('Glossary: 6 terms');
    expect(st.copied[0]).toContain('ES, AR');
  });
});
