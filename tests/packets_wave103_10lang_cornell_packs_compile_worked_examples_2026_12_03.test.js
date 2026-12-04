// Wave 103 verification (2026-12-03):
// - 10/10 language parity (so, ht, sw, fa RTL) + RTL-aware glossary box on Read-Along Cornell Notes HTML
// - Practice-only Worked Example Reference boxes on Starter Pack Library 1-click Printable HTML & Word (.docx)
//   exports across Manipulatives, STEM, Life Skills & Choice packs (strictly omitted on Check packs)
// - Compile Activity (.allopack.json): Practice-only workedExample runtime toggles & Check stripping on
//   compiled Quiz/Cloze + RTL-aware glossary & Practice-only worked example boxes in Compile paper preview,
//   printable HTML, DOCX, #supports-now, and Copy compile summary
import { describe, it, expect, afterEach } from 'vitest';
import { JSDOM } from 'jsdom';
import { webcrypto } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import zlib from 'node:zlib';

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

function unzipEntryText(zipBytes, entryName) {
  const buf = Buffer.from(zipBytes);
  let off = 0;
  while (off + 30 <= buf.length) {
    if (buf.readUInt32LE(off) !== 0x04034b50) break;
    const compMethod = buf.readUInt16LE(off + 8);
    const compSize = buf.readUInt16LE(off + 18);
    const nameLen = buf.readUInt16LE(off + 26);
    const extraLen = buf.readUInt16LE(off + 28);
    const name = buf.toString('utf8', off + 30, off + 30 + nameLen);
    const dataStart = off + 30 + nameLen + extraLen;
    const raw = buf.subarray(dataStart, dataStart + compSize);
    if (name === entryName) {
      return compMethod === 8 ? zlib.inflateRawSync(raw).toString('utf8') : raw.toString('utf8');
    }
    off = dataStart + compSize;
  }
  return '';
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

function makeAdapterCtx(doc, checkMode) {
  const root = doc.createElement('div');
  doc.body.appendChild(root);
  const supports = [];
  const el = (tag, attrs, children) => {
    const node = doc.createElement(tag);
    if (attrs) {
      for (const [k, v] of Object.entries(attrs)) {
        if (k === 'text') node.textContent = v;
        else if (k === 'class') node.className = v;
        else if (k === 'hidden') node.hidden = !!v;
        else if (k === 'on' && v) {
          for (const [ev, fn] of Object.entries(v)) node.addEventListener(ev, fn);
        } else if (v != null) node.setAttribute(k, String(v));
      }
    }
    (children || []).forEach((ch) => { if (ch) node.appendChild(ch); });
    return node;
  };
  return {
    root,
    check: !!checkMode,
    L: {},
    el,
    fmt: (s) => s,
    announce: () => {},
    feedback: () => {},
    support: (name) => supports.push(name),
    isDone: () => false,
    answer: () => 'correct',
    _supports: supports,
  };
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
  const copied = [];
  w.URL.createObjectURL = () => 'blob:w103-mock';
  w.URL.revokeObjectURL = () => {};
  w.scrollTo = () => {};
  w.HTMLElement.prototype.scrollIntoView = () => {};
  w.fetch = localFetch;
  Object.defineProperty(w, 'crypto', { configurable: true, value: webcrypto });
  Object.defineProperty(w.navigator, 'clipboard', {
    configurable: true,
    value: { writeText: (t) => { copied.push(t); return Promise.resolve(); } },
  });
  w.TextEncoder = TextEncoder;
  w.TextDecoder = TextDecoder;
  w.HTMLAnchorElement.prototype.click = function () {};
  w.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });

  for (const src of scripts) {
    w.eval(read(src));
  }
  if (opts.extraScripts) {
    for (const src of opts.extraScripts) w.eval(read(src));
  }
  w.document.dispatchEvent(new w.Event('DOMContentLoaded', { bubbles: true }));
  return { w, d: w.document, copied };
}

afterEach(() => {
  while (openWindows.length) {
    try { openWindows.pop().close(); } catch (_) {}
  }
});

describe('Wave 103 Task 1: 10/10 Language Direction Parity & Glossary Box on Read-Along Cornell Notes HTML', () => {
  it('renders localized Cornell Notes directions for Somali (so), Haitian Creole (ht), Swahili (sw), and RTL Farsi (fa) plus glossary box', () => {
    const { w } = mountPage('packets-read-along.html');
    const checks = [
      { code: 'so', dir: 'ltr', heading: 'Tilmaamaha (Soomaali)' },
      { code: 'ht', dir: 'ltr', heading: 'Enstriksyon (Krey\u00f2l Ayisyen)' },
      { code: 'sw', dir: 'ltr', heading: 'Maelekezo (Kiswahili)' },
      { code: 'fa', dir: 'rtl', heading: '\u0631\u0627\u0647\u0646\u0645\u0627' },
    ];
    for (const c of checks) {
      const html = w.AlloReadAlongWorksheet.buildReadAlongCornellHtml({
        title: 'Why Seasons Change',
        bilingualLang: c.code,
        bilingualGlossary: { Season: { es: 'Estaci\u00f3n', ar: '\u0641\u0635\u0644' } },
      });
      expect(html, c.code).toContain(`lang="${c.code}" dir="${c.dir}"`);
      expect(html, c.code).toContain(c.heading);
      expect(html, c.code).toContain('data-paper-glossary="1"');
      expect(html, c.code).toContain('lang="ar" dir="rtl"');
    }
  });
});

describe('Wave 103 Task 2: Starter Pack Library Practice-Only Worked Example Reference Boxes (HTML & DOCX)', () => {
  it('includes Worked Example Reference in Practice pack HTML & DOCX across all 4 domains and omits on Check packs', async () => {
    const { w } = mountPage('packets-packs.html', {
      extraScripts: [
        'packets_zip.js',
        'packets_docx.js',
        'packet_manipulative_builder.js',
        'packet_sort_write_adapters.js',
        'packet_choice_builder.js',
        'packet_stem_lab_builder.js',
        'packet_life_skills_builder.js',
        'packet_maze_builder.js',
      ],
    });
    const P = w.AlloPacketPacks;
    expect(P).toBeTruthy();

    // Practice packs across Manipulatives, Choice, STEM, and Life Skills include worked examples in HTML & DOCX
    const practiceIds = [
      'oer_manip_fractions_g45',
      'oer_choice_ecosystems_g35',
      'oer_stem_plant_growth_g35',
      'oer_life_skills_money_g912',
    ];
    for (const id of practiceIds) {
      const html = P.buildPackWorksheetHtml(id);
      expect(html, `${id} HTML`).toContain('data-paper-examples="1"');
      expect(html, `${id} HTML`).toContain('Worked Example Reference (Practice)');
      const docx = await P.buildPackDocx(id);
      const xml = unzipEntryText(docx.bytes, 'word/document.xml');
      expect(xml, `${id} DOCX`).toContain('Worked Example Reference (Practice)');
    }

    // Check-only packs strictly omit worked examples in both HTML & DOCX
    for (const checkId of ['oer_maze_bench_g45_a', 'oer_math_check_g2_a']) {
      const chkHtml = P.buildPackWorksheetHtml(checkId);
      expect(chkHtml, `${checkId} HTML`).not.toContain('data-paper-examples="1"');
      const chkDocx = await P.buildPackDocx(checkId);
      const chkXml = unzipEntryText(chkDocx.bytes, 'word/document.xml');
      expect(chkXml, `${checkId} DOCX`).not.toContain('Worked Example Reference');
    }
  });
});

describe('Wave 103 Task 3: Compile Activity (.allopack.json) Worked Example & Glossary Parity', () => {
  it('toggles Practice-only worked examples on compiled Quiz/Cloze, strips in Check mode, and renders glossary + worked examples in Compile HTML/DOCX/Summary', () => {
    const ctx = loadModules([
      'word_sounds_take_home_loader.js',
      'packets_zip.js',
      'packets_docx.js',
      'packet_sort_write_adapters.js',
      'packets_main_app_compiler.js',
    ]);
    const comp = ctx.AlloPacketCompiler;
    const dom = new JSDOM('<!doctype html><html><body></body></html>');
    openWindows.push(dom.window);

    const quizArtifact = {
      title: 'Photosynthesis Check-In',
      questions: [
        {
          prompt: 'Which gas do plants absorb during photosynthesis?',
          choices: ['Oxygen', 'Carbon dioxide', 'Nitrogen'],
          answer: 'Carbon dioxide',
          hint: 'Think about what humans breathe out.',
          workedExample: 'Parallel example: Plants release oxygen as output and take in carbon dioxide from the air as an input.',
        },
      ],
    };
    const inspQuiz = comp.inspectArtifact(JSON.stringify(quizArtifact));
    expect(inspQuiz.ok).toBe(true);
    expect(inspQuiz.items[0].workedExample).toContain('Parallel example:');

    // Practice-mode quiz renders See worked example toggle and logs workedExample support
    const pCtx = makeAdapterCtx(dom.window.document, false);
    comp.ADAPTERS.compiled_quiz.render(inspQuiz.items[0], pCtx);
    const qBtn = pCtx.root.querySelector('[data-cqz-example-btn]');
    const qBox = pCtx.root.querySelector('[data-cqz-example]');
    expect(qBtn && qBox).toBeTruthy();
    expect(qBox.hidden).toBe(true);
    qBtn.click();
    expect(qBox.hidden).toBe(false);
    expect(pCtx._supports).toContain('workedExample');

    // Check-mode quiz strips workedExample in prepare() and omits toggle when ctx.check=true
    const prepQuiz = comp.ADAPTERS.compiled_quiz.prepare(inspQuiz.items[0]);
    expect(prepQuiz.item.workedExample).toBeUndefined();
    expect(prepQuiz.item.hint).toBeUndefined();
    const cCtx = makeAdapterCtx(dom.window.document, true);
    comp.ADAPTERS.compiled_quiz.render(inspQuiz.items[0], cCtx);
    expect(cCtx.root.querySelector('[data-cqz-example-btn]')).toBeNull();

    // Cloze Practice toggle + Check stripping
    const clozeArtifact = {
      kind: 'cloze',
      title: 'Water Cycle Cloze',
      passage: 'Sun heats water into [[vapor]] which cools to form [[clouds]].',
      workedExample: 'Strategy: Match each blank to the action word beside it ("heats water into..." -> gas form).',
    };
    const inspCloze = comp.inspectArtifact(JSON.stringify(clozeArtifact));
    expect(inspCloze.ok).toBe(true);
    expect(inspCloze.items[0].workedExample).toContain('Strategy:');
    const clCtx = makeAdapterCtx(dom.window.document, false);
    comp.ADAPTERS.compiled_cloze.render(inspCloze.items[0], clCtx);
    const clBtn = clCtx.root.querySelector('[data-ccl-example-btn]');
    expect(clBtn).toBeTruthy();
    clBtn.click();
    expect(clCtx._supports).toContain('workedExample');
    expect(comp.ADAPTERS.compiled_cloze.prepare(inspCloze.items[0]).item.workedExample).toBeUndefined();

    // Compile Activity UI page: #supports-now, paper preview, printable HTML, DOCX, and Copy compile summary
    const page = mountPage('packets-compile.html', { extraScripts: ['packets_zip.js', 'packets_docx.js'] });
    const { w, d, copied } = page;
    d.getElementById('f-json').value = JSON.stringify(quizArtifact, null, 2);
    d.getElementById('f-json').dispatchEvent(new w.Event('input', { bubbles: true }));
    d.getElementById('next-1').click();
    const gInp = d.getElementById('f-glossary');
    gInp.value = 'Photosynthesis | es:Fotos\u00edntesis | ar:\u0627\u0644\u0628\u0646\u0627\u0621 \u0627\u0644\u0636\u0648\u0626\u064a\nCarbon dioxide | es:Di\u00f3xido de carbono | ar:\u062b\u0627\u0646\u064a \u0623\u0643\u0633\u064a\u062f \u0627\u0644\u0643\u0631\u0628\u0648\u0646';
    gInp.dispatchEvent(new w.Event('input', { bubbles: true }));
    expect(d.getElementById('supports-now').textContent).toContain('Glossary: 2 terms');

    d.getElementById('next-2').click();
    // On-page paper preview renders both glossary & Practice worked example cards
    expect(d.querySelector('#paper-comp-sheet [data-paper-glossary="1"]')).toBeTruthy();
    expect(d.querySelector('#paper-comp-sheet [data-paper-examples="1"]')).toBeTruthy();

    // Printable HTML & DOCX both include RTL-aware glossary + Practice worked examples
    const compHtml = w.AlloCompilePrint.buildPrintableHtml();
    expect(compHtml).toContain('data-paper-glossary="1"');
    expect(compHtml).toContain('lang="ar" dir="rtl"');
    expect(compHtml).toContain('data-paper-examples="1"');
    expect(compHtml).toContain('Parallel example:');

    const compPayload = w.AlloCompilePrint.buildDocxPayload();
    expect(compPayload.bilingualGlossary && compPayload.bilingualGlossary.Photosynthesis).toBeTruthy();
    expect(Array.isArray(compPayload.workedExamples) && compPayload.workedExamples.length > 0).toBe(true);
    const compDocx = w.AlloPacketDocx.buildGeneralHandoutDocx(compPayload, w.AlloCompilePrint.buildDocxOptions());
    const compXml = unzipEntryText(compDocx.bytes, 'word/document.xml');
    expect(compXml).toContain('Key Vocabulary / Bilingual Glossary');
    expect(compXml).toContain('Worked Example Reference (Practice)');

    // Copy compile summary includes Glossary count
    d.getElementById('compile-copy-summary').click();
    expect(copied[0]).toContain('Glossary: 2 terms');
  });
});
