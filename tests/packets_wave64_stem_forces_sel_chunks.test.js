// Wave 64 Tests: STEM Lab Balanced Forces & Simple Machines (stem_forces_lever)
// + SEL Step-by-Step Task Breakdown / "Chunk It" Checklist (sel_task_chunks).
import { describe, it, expect, afterEach } from 'vitest';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { TextDecoder, TextEncoder } from 'node:util';
import { webcrypto } from 'node:crypto';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const ROOT = process.cwd();
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

require(path.join(ROOT, 'word_sounds_take_home_loader.js'));
const loader = globalThis.AlloWordSoundsTakeHome;
const stem = require(path.join(ROOT, 'packet_stem_lab_builder.js'));
const sel = require(path.join(ROOT, 'packet_sel_builder.js'));
const verify = require(path.join(ROOT, 'packets_verify_core.js'));
const zipLib = require(path.join(ROOT, 'packets_zip.js'));
const docxLib = require(path.join(ROOT, 'packets_docx.js'));
const bilingual = require(path.join(ROOT, 'packets_station_bilingual.js'));

const doms = [];
afterEach(() => {
  while (doms.length) {
    try { doms.pop().window.close(); } catch (_) {}
  }
});

function bootPacket(html, opts = {}) {
  let clock = 5000;
  const intervals = [];
  let nextIntervalId = 1;
  const downloads = [];
  const blobs = new Map();
  const dom = new JSDOM(html, {
    url: 'https://packets.local/student.html',
    runScripts: 'dangerously',
    pretendToBeVisual: true,
    beforeParse(win) {
      Object.defineProperty(win, 'crypto', { value: webcrypto, configurable: true });
      Object.defineProperty(win, 'performance', { value: { now: () => clock }, configurable: true });
      win.Audio = class { play() { return Promise.resolve(); } pause() {} };
      win.HTMLElement.prototype.scrollIntoView = function () {};
      win.URL.createObjectURL = (blob) => {
        const u = 'blob:w64-' + (blobs.size + 1);
        blobs.set(u, blob);
        return u;
      };
      win.URL.revokeObjectURL = () => {};
      const origClick = win.HTMLAnchorElement.prototype.click;
      win.HTMLAnchorElement.prototype.click = function () {
        if (this.download && blobs.has(this.href)) {
          downloads.push({ name: this.download, blob: blobs.get(this.href) });
          return;
        }
        return origClick.apply(this, arguments);
      };
      if (opts.fakeTimers) {
        win.setInterval = (fn, ms) => {
          const id = nextIntervalId++;
          intervals.push({ id, fn, ms, active: true });
          return id;
        };
        win.clearInterval = (id) => {
          const hit = intervals.find((x) => x.id === id);
          if (hit) hit.active = false;
        };
      }
      if (typeof opts.beforeParse === 'function') opts.beforeParse(win);
    },
  });
  doms.push(dom);
  const d = dom.window.document;
  const q = (s) => d.querySelector(s);
  const qa = (s) => [...d.querySelectorAll(s)];
  return {
    dom,
    w: dom.window,
    d,
    q,
    qa,
    downloads,
    advanceClock(ms = 600) { clock += ms; },
    stepIntervals(count = 1) {
      for (let i = 0; i < count; i++) {
        intervals.filter((x) => x.active).forEach((x) => x.fn());
      }
    },
    start(name = 'Jordan') {
      const inp = d.getElementById('learner-name');
      if (inp) inp.value = name;
      const btn = qa('#app button').find((b) => !b.hidden && (b.classList.contains('primary') || b.textContent.trim() === 'Start'));
      if (btn) btn.click();
    },
    async readSaved(ext) {
      const hit = downloads.filter((s) => s.name.endsWith(ext)).pop();
      return hit ? await hit.blob.text() : '';
    },
  };
}

function bootMaker(htmlFile, extraScripts = []) {
  const dom = new JSDOM(read(htmlFile), {
    runScripts: 'outside-only',
    pretendToBeVisual: true,
    url: 'https://packets.test/' + htmlFile,
  });
  doms.push(dom);
  const w = dom.window;
  const d = w.document;
  w.TextEncoder = TextEncoder;
  w.TextDecoder = TextDecoder;
  const NodeBlob = globalThis.Blob;
  w.Blob = function MockBlob(parts, opts) {
    const normalized = Array.isArray(parts)
      ? parts.map((p) => (ArrayBuffer.isView(p) ? Buffer.from(p.buffer, p.byteOffset, p.byteLength) : p))
      : [];
    return new NodeBlob(normalized, opts);
  };
  if (w.crypto) {
    Object.defineProperty(w.crypto, 'subtle', { configurable: true, value: webcrypto.subtle });
  }
  w.HTMLElement.prototype.scrollIntoView = function () {};
  const downloads = [];
  const blobs = new Map();
  let seq = 0;
  w.URL.createObjectURL = (blob) => {
    const u = 'blob:w64-maker-' + (++seq);
    blobs.set(u, blob);
    return u;
  };
  w.URL.revokeObjectURL = () => {};
  w.HTMLAnchorElement.prototype.click = function () {
    if (this.download) {
      downloads.push({ name: this.download, blob: blobs.get(this.href) || null });
    }
  };
  for (const sc of d.querySelectorAll('script[src]')) {
    vm.runInContext(read(sc.getAttribute('src')), dom.getInternalVMContext(), { filename: sc.getAttribute('src') });
  }
  for (const extra of extraScripts) {
    vm.runInContext(read(extra), dom.getInternalVMContext(), { filename: extra });
  }
  d.dispatchEvent(new w.Event('DOMContentLoaded', { bubbles: true }));
  return { dom, w, d, downloads };
}

function assertStrictMonochromeHtml(html, label) {
  expect(html, label + ' zero raw http(s) URLs').not.toMatch(/https?:\/\//i);
  expect(html, label + ' zero protocol-relative URLs').not.toMatch(/\/\/[a-z0-9.-]+\.[a-z]{2,}/i);
  expect(html, label + ' strict script-src none').toContain("script-src 'none'");
  const m = /<style>([\s\S]*?)<\/style>/i.exec(html);
  expect(m, label + ' style block').toBeTruthy();
  const css = m[1];
  expect(css, label + ' no rgb/hsl').not.toMatch(/\b(?:rgb|rgba|hsl|hsla)\s*\(/i);
  const hexes = (css.match(/#[0-9a-f]{3,8}\b/gi) || []).map((c) => c.toLowerCase());
  expect(hexes.length, label + ' hex count').toBeGreaterThan(0);
  for (const hex of hexes) {
    expect(['#000000', '#ffffff', '#808080'], `${label} disallowed hex ${hex}`).toContain(hex);
  }
}

function readZipMap(bytes) {
  const entries = zipLib.readZip(bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes));
  const map = Object.create(null);
  for (const e of entries) {
    expect(e.crcOk, 'CRC ' + e.name).toBe(true);
    map[e.name] = e.bytes;
  }
  return map;
}

function readDocxXml(bytes) {
  const map = readZipMap(bytes);
  const dec = new TextDecoder('utf-8');
  return {
    docXml: dec.decode(map['word/document.xml']),
    stylesXml: dec.decode(map['word/styles.xml']),
  };
}

// =============================================================================
// 1. Static Hygiene, CSP, Script Counts & "about X.X MB" Calibration
// =============================================================================
describe('Wave 64 — Static CSP, Script Counts, Zero Inline Styles, Zero Raw URLs, and MB Calibration', () => {
  it('enforces zero inline style="", zero raw URLs, unchanged script counts, and accurate "about X.X MB" loading text', () => {
    const htmlSpecs = [
      // Both include studio helpers. SEL also includes the advisory presenter and its stylesheet.
      { file: 'packets-stem-lab.html', expectedScripts: 12, expectedAssets: 17 },
      { file: 'packets-sel.html', expectedScripts: 13, expectedAssets: 20 },
    ];
    const rawUrls = /(?:https?:)?\/\/[a-z0-9.-]+\.[a-z]{2,}/i;
    const british = /practis|standardis|licence|colour|\bmarking\b|\bmarked\b|\btick(?:ed|s)?\b|USB stick|\bwhilst\b|\bmaths\b|favour|behaviour|\bcentre\b/i;

    for (const spec of htmlSpecs) {
      const src = read(spec.file);
      expect(src, spec.file + ' zero inline style=""').not.toMatch(/\sstyle\s*=/i);
      expect(src, spec.file + ' zero <style>').not.toMatch(/<style\b/i);
      expect(src, spec.file + ' zero raw URLs').not.toMatch(rawUrls);
      expect(src, spec.file + ' American English').not.toMatch(british);

      const doc = new JSDOM(src).window.document;
      expect(doc.querySelectorAll('script').length, spec.file + ' script count').toBe(spec.expectedScripts);
      const assets = [spec.file];
      doc.querySelectorAll('link[rel="icon"], link[rel="stylesheet"], script[src]').forEach((el) => {
        const ref = el.getAttribute('href') || el.getAttribute('src');
        if (ref) assets.push(ref);
      });
      expect(assets.length, spec.file + ' asset count').toBe(spec.expectedAssets);
      const totalBytes = assets.reduce((sum, rel) => sum + fs.statSync(path.join(ROOT, rel)).size, 0);
      const actualMb = totalBytes / (1024 * 1024);
      const mbMatch = /about\s+(\d+(?:\.\d+)?)\s*MB/i.exec(src);
      expect(mbMatch, spec.file + ' has about X.X MB text').toBeTruthy();
      const statedMb = Number(mbMatch[1]);
      expect(Math.abs(statedMb - actualMb), `${spec.file}: stated ${statedMb} MB vs actual ${actualMb.toFixed(3)} MB`).toBeLessThanOrEqual(0.15);
    }

    const allowedStemUrls = new Set([
      'https://alloflow.dev/circuit',
      'https://alloflow.dev/data-lab',
      'https://alloflow.dev/geometry-world',
      'https://alloflow.dev/machine-lab',
    ]);
    for (const jsFile of ['packet_stem_lab_builder.js', 'packets-stem-lab.js', 'packet_sel_builder.js', 'packets-sel.js']) {
      const src = read(jsFile);
      // 2026-11-27 (Item 2.1): packet_stem_lab_builder.js holds only the 4 plain alloflow.dev Go Deeper lab links.
      if (jsFile === 'packet_stem_lab_builder.js') {
        const found = src.match(/https?:\/\/[^\s"'`<>)]+/gi) || [];
        for (const u of found) expect(allowedStemUrls.has(u), jsFile + ' unexpected URL ' + u).toBe(true);
      } else {
        // The SVG namespace is an identifier passed to createElementNS.
        // Exclude only that declaration and still check every destination.
        const code = jsFile === 'packets-stem-lab.js'
          ? src.replace("var NS = 'http://www.w3.org/2000/svg';", '')
          : src;
        if (code !== src) expect(src).toContain("document.createElementNS(NS, 'svg')");
        expect(code, jsFile + ' zero raw URLs').not.toMatch(rawUrls);
      }
      expect(src, jsFile + ' zero markup sinks').not.toMatch(/\b(?:innerHTML|outerHTML|insertAdjacentHTML|document\.write)\b/);
      expect(src, jsFile + ' American English').not.toMatch(british);
    }
    expect(sel.EXTRA_CSS).not.toContain('#ffffff');
    expect(new JSDOM(read('packets-sel.html')).window.document.body.textContent).not.toContain('!');
  });
});

// =============================================================================
// 2. STEM Lab — Balanced Forces & Simple Machines (stem_forces_lever)
// =============================================================================
describe('Wave 64 — STEM Lab Balanced Forces & Simple Machines (stem_forces_lever)', () => {
  it('computes lever torque balance and inclined plane IMA/effort deterministically and verifies closed packets', () => {
    expect(stem.ACTIVITY_IDS).toContain('stem_forces_lever');
    const bal = stem.evaluateLever(6, 2, 4, 3);
    expect(bal.leftTorque).toBe(12);
    expect(bal.rightTorque).toBe(12);
    expect(bal.balanced).toBe(true);
    expect(bal.tiltDeg).toBe(0);

    const unbal = stem.evaluateLever(6, 2, 2, 2);
    expect(unbal.balanced).toBe(false);
    expect(unbal.state).toBe('left_heavy');
    expect(unbal.tiltDeg).toBeLessThan(0);

    const ramp = stem.evaluateRamp(8, 2, 24);
    expect(ramp.ima).toBe(4);
    expect(ramp.effortForce).toBe(6);

    const starter = stem.starterById('forces_simple_machines');
    expect(starter).toBeTruthy();
    expect(starter.items.length).toBeGreaterThanOrEqual(4);
    expect(starter.items.every((it) => typeof it.hint === 'string' && it.hint.length > 5)).toBe(true);

    for (const mode of ['practice', 'probe']) {
      const built = stem.buildStemLabPacket({
        title: starter.title,
        activity: 'stem_forces_lever',
        mode,
        items: starter.items,
        stretchItems: starter.stretchItems,
        adaptiveScaffold: mode === 'practice',
        homeLanguages: ['es'],
        stationBilingual: bilingual,
        loader,
      });
      const rep = verify.verifyPacket(built.html);
      expect(rep.result, mode).toBe('closed');
      expect(rep.counts.look, mode).toBe(0);
      expect(rep.counts.notExpected, mode).toBe(0);
    }
  });

  it('Practice mode shows live torque readout (L = 12, R = 12 — Balanced!), beam tilt, hints, and grades lever + ramp items', async () => {
    const starter = stem.starterById('forces_simple_machines');
    const built = stem.buildStemLabPacket({
      title: starter.title,
      activity: 'stem_forces_lever',
      mode: 'practice',
      items: starter.items,
      loader,
    });
    const app = bootPacket(built.html);
    app.start('Maple');

    // Item 1: Left 6x2=12, Right starts 2x2=4 -> unbalanced tilt, hint toggle works
    expect(app.q('[data-frc-hint-btn]')).toBeTruthy();
    app.q('[data-frc-hint-btn]').click();
    expect(app.q('[data-frc-hint]').hidden).toBe(false);
    // 2026-11-29: the torque products and the verdict wait for the first press of Check work; the beam still tilts.
    expect(app.q('[data-frc-readout]').textContent).toContain('Left: weight 6 at notch 2 | Right: weight 2 at notch 2');
    expect(app.q('[data-frc-readout]').textContent).not.toMatch(/L = |Balanced|heavier/);
    expect(Number(app.q('[data-frc-beam]').getAttribute('data-frc-tilt'))).toBeLessThan(0);

    // Increase right mass 2 -> 4, move right notch 2 -> 3 => 4x3 = 12 (Balanced!)
    app.q('[data-frc-mass-inc="R"]').click();
    app.q('[data-frc-mass-inc="R"]').click();
    app.q('[data-frc-notch="R-3"]').click();
    expect(app.q('[data-frc-readout]').textContent).not.toMatch(/L = |Balanced/);
    expect(app.q('[data-frc-beam]').getAttribute('data-frc-tilt')).toBe('0');
    app.q('[data-frc-submit]').click();
    expect(app.q('[data-frc-readout]').textContent).toContain('L = 12, R = 12');
    expect(app.q('[data-frc-readout]').textContent).toContain('Balanced!');
    app.q('[data-next]').click();

    // Item 2: Left 8x1=8, Right weight 2 locked -> move to notch 4
    expect(app.q('[data-frc-mass-inc="R"]')).toBeNull();
    app.q('[data-frc-notch="R-4"]').click();
    expect(app.q('[data-frc-readout]').textContent).not.toMatch(/L = /);
    app.q('[data-frc-submit]').click();
    expect(app.q('[data-frc-readout]').textContent).toContain('L = 8, R = 8');
    app.q('[data-next]').click();

    // Item 3: Inclined Plane IMA (adjust ramp length 4 -> 8, height 2 -> IMA = 4)
    for (let i = 0; i < 4; i++) app.q('[data-frc-ramp-inc="length"]').click();
    expect(app.q('[data-frc-ramp-len]').textContent).toContain('8 m');
    app.q('[data-frc-input]').value = '4';
    app.q('[data-frc-submit]').click();
    expect(app.q('[data-frc-readout]').textContent).toContain('IMA: 4');
    app.q('[data-next]').click();

    // Item 4: Ramp Effort Force (Length 6, Height 2, Load 30 N -> Effort = 10 N)
    app.q('[data-frc-ramp-inc="length"]').click();
    app.q('[data-frc-ramp-inc="length"]').click();
    app.q('[data-frc-input]').value = '10';
    app.q('[data-frc-submit]').click();
    app.q('[data-next]').click();

    app.q('[data-save-json]').click();
    const parsed = loader.parseResult(await app.readSaved('.json'));
    expect(parsed.ok).toBe(true);
    expect(parsed.result.summary.firstTry).toBe(4);
    expect(parsed.result.items[0].supports.lab_forces_lever).toBe(1);
    expect(parsed.result.items[2].supports.lab_forces_ramp).toBe(1);
  });

  it('Check mode hides computed torque readout, hides hints, gates Read Aloud, and grades lever & ramp genuinely', async () => {
    const starter = stem.starterById('forces_simple_machines');
    const chkNoRa = stem.buildStemLabPacket({
      title: starter.title,
      activity: 'stem_forces_lever',
      mode: 'probe',
      allowReadAloudInCheck: false,
      items: starter.items,
      loader,
    });
    expect(verify.verifyPacket(chkNoRa.html).result).toBe('closed');
    // Stripped hints never leak into Check HTML
    expect(chkNoRa.html).not.toContain('Left torque is 6 x 2 = 12');

    const app = bootPacket(chkNoRa.html);
    app.start('Cedar');
    app.q('[data-check-begin]').click();

    // No Read Aloud button when accommodation is off, no hint button
    expect(app.q('[data-read-aloud-btn]')).toBeNull();
    expect(app.q('[data-frc-hint-btn]')).toBeNull();
    // Torque readout & tilt hidden in Check mode!
    expect(app.q('[data-frc-readout]').textContent).not.toContain('L =');
    expect(app.q('[data-frc-readout]').textContent).not.toContain('Balanced');
    expect(app.q('[data-frc-beam]').getAttribute('data-frc-tilt')).toBe('hidden');

    // Solve Item 1: 3 x 4 = 12
    app.advanceClock(600);
    app.q('[data-frc-mass-inc="R"]').click(); // 2 -> 3
    app.q('[data-frc-notch="R-4"]').click();
    expect(app.q('[data-frc-readout]').textContent).not.toContain('Balanced');
    app.q('[data-frc-submit]').click();

    // Solve Item 2: notch 4 (2 x 4 = 8)
    app.advanceClock(600);
    app.q('[data-frc-notch="R-4"]').click();
    app.q('[data-frc-submit]').click();

    // Solve Item 3: IMA = 4
    app.advanceClock(600);
    app.q('[data-frc-input]').value = '4';
    app.q('[data-frc-submit]').click();

    // Solve Item 4: Effort = 10 N
    app.advanceClock(600);
    app.q('[data-frc-input]').value = '10';
    app.q('[data-frc-submit]').click();

    app.q('[data-save-json]').click();
    const res = loader.parseResult(await app.readSaved('.json'));
    expect(res.ok).toBe(true);
    expect(res.result.mode).toBe('probe');
    expect(res.result.score.itemsCorrect).toBe(4);

    // Read Aloud accommodation ON in Check mode
    const chkWithRa = stem.buildStemLabPacket({
      title: starter.title,
      activity: 'stem_forces_lever',
      mode: 'probe',
      allowReadAloudInCheck: true,
      items: [starter.items[0]],
      loader,
    });
    expect(chkWithRa.lesson.check.readAloudAccommodation).toBe(true);
  });

  it('Maker UI supports stem_forces_lever hint round-trip, monochrome worksheet, CER Lab Report, DOCX, Classroom Bundle .zip, and reopen', async () => {
    const { w, d, downloads } = bootMaker('packets-stem-lab.html', ['packets_docx.js']);

    // Filter + click starter
    const filterBtn = d.querySelector('#lab-filters button[data-lab-filter="stem_forces_lever"]');
    expect(filterBtn).toBeTruthy();
    filterBtn.click();
    const starterBtn = d.querySelector('#starter-list button[data-starter-id="forces_simple_machines"]');
    expect(starterBtn).toBeTruthy();
    starterBtn.click();

    // Step 2 preserves hints in #f-frc-qs
    d.getElementById('next-1').click();
    expect(d.getElementById('ed-forces').hidden).toBe(false);
    const frcText = d.getElementById('f-frc-qs').value;
    expect(frcText).toContain('hint=');
    expect(d.getElementById('frc-live-calc').textContent).toContain('4 forces & machines tasks ready');

    // Step 3 builds & enables worksheet, CER, DOCX, bundle
    d.getElementById('next-2').click();
    expect(d.getElementById('summary').hidden).toBe(false);

    const wsHtml = w.AlloStemLabPrint.buildPrintableHtml(null, { fontFamily: 'atkinson', pageSize: 'a4' });
    assertStrictMonochromeHtml(wsHtml, 'Forces Worksheet');
    expect(wsHtml).toContain('Simple Machines Reference');
    expect(wsHtml).toContain('Atkinson Hyperlegible');
    expect(wsHtml).toContain('@page { size: A4; margin: 12mm; }');

    const cerHtml = w.AlloStemLabPrint.buildStemCerReportHtml(null, { fontFamily: 'lexend', pageSize: 'letter' });
    assertStrictMonochromeHtml(cerHtml, 'Forces CER Report');
    expect(cerHtml).toContain('Balanced Forces');
    expect(cerHtml).toContain('Torque or IMA');

    const docxPayload = w.AlloStemLabPrint.buildDocxPayload(null);
    const { docXml } = readDocxXml(docxLib.buildGeneralHandoutDocx(docxPayload, { zip: zipLib }).bytes);
    expect(docXml).toContain('Simple Machines Formulas');
    expect(docXml).toContain('Balanced Forces');

    // Classroom bundle .zip
    const before = downloads.length;
    await w.AlloStemLabPrint.downloadClassroomBundle();
    expect(downloads.length).toBe(before + 1);
    const bundleBytes = new Uint8Array(await downloads[downloads.length - 1].blob.arrayBuffer());
    const bundleFiles = readZipMap(bundleBytes);
    expect(Object.keys(bundleFiles).sort()).toEqual([
      '00-README.txt',
      '01-Interactive-Packet.html',
      '02-Worksheet-Student.html',
      '03-Worksheet-With-Key.html',
      '04-Worksheet-Editable.docx',
      '05-CER-Lab-Report.html',
      '06-CER-Lab-Report.docx',
      '07-Teacher-DI-Script.html',
    ]);

    // Reopen round-trip preserves hints
    const builtPacket = stem.buildStemLabPacket({
      title: 'Forces Reopen Check',
      activity: 'stem_forces_lever',
      mode: 'practice',
      items: stem.starterById('forces_simple_machines').items,
      loader,
    });
    const reopened = stem.readStemLabPacket(builtPacket.html, verify);
    expect(reopened.ok).toBe(true);
    expect(reopened.activity).toBe('stem_forces_lever');
    expect(reopened.items[0].hint).toContain('Left torque is 6 x 2 = 12');

    // Sealed Check reopen shows '?' rather than 'undefined'
    const sealedCheck = stem.buildStemLabPacket({
      title: 'Sealed Forces Check',
      activity: 'stem_forces_lever',
      mode: 'probe',
      items: stem.starterById('forces_simple_machines').items,
      loader,
    });
    const fileBytes = new TextEncoder().encode(sealedCheck.html);
    w.FileReader = class {
      readAsArrayBuffer() {
        this.result = fileBytes.buffer.slice(fileBytes.byteOffset, fileBytes.byteOffset + fileBytes.byteLength);
        if (typeof this.onload === 'function') this.onload();
      }
    };
    const rInp = d.getElementById('reopen-file');
    Object.defineProperty(rInp, 'files', { value: [{ name: 'sealed-forces.html', size: fileBytes.length }], configurable: true });
    rInp.dispatchEvent(new w.Event('change', { bubbles: true }));
    expect(d.getElementById('f-frc-qs').value).not.toContain('undefined');
    expect(d.getElementById('f-frc-qs').value).toContain('target=?');
  });
});

// =============================================================================
// 3. SEL — Step-by-Step Task Breakdown / "Chunk It" Checklist (sel_task_chunks)
// =============================================================================
describe('Wave 64 — SEL Step-by-Step Task Breakdown / "Chunk It" Checklist (sel_task_chunks)', () => {
  it('runs sel_task_chunks with multi-step milestones, Current Step Only (#sel-chunk-focus), per-step timer, custom chunks (private), and verifyPacket closed', async () => {
    expect(sel.ACTIVITIES).toContain('sel_task_chunks');
    const built = sel.buildSelPacket({ loader, starterId: 'sel_task_chunks_routine' });
    const rep = verify.verifyPacket(built.html);
    expect(rep.result).toBe('closed');
    expect(rep.counts.look).toBe(0);
    expect(rep.counts.notExpected).toBe(0);

    const app = bootPacket(built.html, { fakeTimers: true });
    app.start('Avery');

    // Initial state: 5 steps, focus mode OFF, Step 1 timer ready at 02:00
    expect(app.qa('[data-ck-step]').length).toBe(5);
    expect(app.q('[data-ck-clock]').textContent).toBe('02:00');
    const focusToggle = app.d.getElementById('sel-chunk-focus');
    expect(focusToggle).toBeTruthy();
    expect(focusToggle.getAttribute('aria-pressed')).toBe('false');
    expect(app.q('[data-ck-spotlight]').hidden).toBe(true);
    expect(app.q('[data-ck-steps]').hidden).toBe(false);

    // Check off Step 1 -> calm micro-milestone feedback + Step timer advances to Step 2 (3 min -> 03:00)
    app.q('[data-ck-step="k1"]').click();
    expect(app.q('[data-ck-milestone]').hidden).toBe(false);
    expect(app.q('[data-ck-milestone]').textContent).toContain('Step 1 complete');
    expect(app.q('[data-ck-progress]').textContent).toContain('Step 2 of 5');
    expect(app.q('[data-ck-clock]').textContent).toBe('03:00');

    // Toggle "Current Step Only" focus mode ON -> hides full list, spotlights Step 2 of 5!
    focusToggle.click();
    expect(focusToggle.getAttribute('aria-pressed')).toBe('true');
    expect(app.q('[data-ck-steps]').hidden).toBe(true);
    expect(app.q('[data-ck-spotlight]').hidden).toBe(false);
    expect(app.q('[data-ck-spotlight]').textContent).toContain('Step 2 of 5');

    // Start built-in Step Timer (3 min = 180s), advance to halfway (90s), 60s, 30s, then Pause & Reset
    app.q('[data-ck-timer-toggle]').click();
    app.stepIntervals(90);
    expect(app.q('[data-ck-clock]').textContent).toBe('01:30');
    expect(app.q('[data-ck-timer-status]').textContent).toContain('Halfway');
    app.stepIntervals(30);
    expect(app.q('[data-ck-timer-status]').textContent).toContain('1 minute left');
    app.stepIntervals(30);
    expect(app.q('[data-ck-timer-status]').textContent).toContain('30 seconds left');
    app.q('[data-ck-timer-toggle]').click(); // pause
    expect(app.q('[data-ck-timer-toggle]').textContent).toBe('Resume timer');
    app.q('[data-ck-timer-reset]').click();
    expect(app.q('[data-ck-clock]').textContent).toBe('03:00');

    // Check off Step 2 directly from the spotlight card -> advances spotlight to Step 3!
    app.q('[data-ck-spotlight-step="k2"]').click();
    expect(app.q('[data-ck-progress]').textContent).toContain('Step 3 of 5');
    expect(app.q('[data-ck-spotlight]').textContent).toContain('Step 3 of 5');

    // Turn focus mode back OFF, add a private custom chunk, complete remaining steps
    focusToggle.click();
    expect(app.q('[data-ck-steps]').hidden).toBe(false);
    const privateChunk = 'Ask Ms. Rivera about problem 7';
    app.q('[data-ck-add-input]').value = privateChunk;
    app.q('[data-ck-add-min]').value = '4';
    app.q('[data-ck-add-btn]').click();
    expect(app.qa('[data-ck-step]').length).toBe(6);
    expect(app.q('[data-ck-steps]').textContent).toContain('4 min');

    // Complete remaining steps -> celebratory all-done milestone
    app.q('[data-ck-step="k3"]').click();
    app.q('[data-ck-step="k4"]').click();
    app.q('[data-ck-step="k5"]').click();
    app.q('[data-ck-step="kc6"]').click();
    expect(app.q('[data-ck-milestone]').getAttribute('data-ck-all-done')).toBe('1');
    expect(app.q('[data-ck-milestone]').textContent).toContain('All 6 chunks complete');

    // Finish & confirm custom chunk text NEVER leaks into localStorage / saved JSON
    app.q('[data-sel-done]').click();
    const seeRes = app.qa('#app button').find((b) => !b.hidden && b.textContent.trim() === 'See my results');
    seeRes.click();
    const storeKey = 'alloflow-take-home:' + built.lesson.lessonId + ':' + built.lesson.revision;
    const rawSaved = app.w.localStorage.getItem(storeKey);
    expect(rawSaved).toBeTruthy();
    expect(rawSaved).not.toContain(privateChunk);
    const savedObj = JSON.parse(rawSaved);
    expect(savedObj.items[0].supports.efTaskChunks).toBe(1);
    expect(savedObj.items[0].supports.efChunkFocus).toBeGreaterThanOrEqual(1);
    expect(savedObj.items[0].supports.efChunkTimer).toBeGreaterThanOrEqual(1);
    expect(savedObj.items[0].notes.summary.t).toContain('6 of 6 chunks checked');
  });

  it('Maker UI supports sel_task_chunks customization, monochrome printable HTML, DOCX, Classroom Bundle .zip, and reopen round-trip', async () => {
    const { w, d, downloads } = bootMaker('packets-sel.html', ['packets_docx.js']);

    // Select Chunk It starter card
    const ckCard = d.querySelector('#starter-list button[data-starter-id="sel_task_chunks_routine"]');
    expect(ckCard).toBeTruthy();
    ckCard.click();
    d.getElementById('next-1').click();
    expect(d.getElementById('ed-chunks').hidden).toBe(false);

    // Customize headline, focus default ON, and custom steps with minutes
    d.getElementById('f-ck-title').value = 'Science Poster Chunk Plan';
    d.getElementById('f-ck-title').dispatchEvent(new w.Event('input', { bubbles: true }));
    d.getElementById('f-ck-focus-default').checked = true;
    d.getElementById('f-ck-focus-default').dispatchEvent(new w.Event('change', { bubbles: true }));
    d.getElementById('f-ck-steps').value = 'Sketch poster boxes | 3 min\nWrite 3 facts | 6 min\nAdd diagram labels | 4 min\nCheck spelling | 2 min';
    d.getElementById('f-ck-steps').dispatchEvent(new w.Event('input', { bubbles: true }));

    // Build in Step 3
    d.getElementById('next-2').click();
    expect(d.getElementById('summary').hidden).toBe(false);

    // Monochrome printable HTML
    const printHtml = w.AlloPacketSelMaker.buildPrintableSelHtml(null, { fontFamily: 'opendyslexic', pageSize: 'a4' });
    assertStrictMonochromeHtml(printHtml, 'SEL Chunk It Printable');
    expect(printHtml).toContain('Science Poster Chunk Plan');
    expect(printHtml).toContain('15 min total');
    expect(printHtml).toContain('Sketch poster boxes [3 min]');
    expect(printHtml).toContain('OpenDyslexic');
    expect(printHtml).toContain('@page { size: A4; margin: 12mm; }');

    // Editable .docx
    const docxPayload = w.AlloPacketSelMaker.buildSelDocxPayload(null, { fontFamily: 'lexend', pageSize: 'letter' });
    const { docXml } = readDocxXml(docxLib.buildGeneralHandoutDocx(docxPayload, { zip: zipLib }).bytes);
    expect(docXml).toContain('Science Poster Chunk Plan');
    expect(docXml).toContain('Write 3 facts (6 min)');

    // Classroom bundle .zip
    const before = downloads.length;
    await w.AlloPacketSelMaker.downloadClassroomBundle();
    expect(downloads.length).toBe(before + 1);
    const bundleBytes = new Uint8Array(await downloads[downloads.length - 1].blob.arrayBuffer());
    const bundleFiles = readZipMap(bundleBytes);
    expect(Object.keys(bundleFiles).sort()).toEqual([
      '00-README.txt',
      '01-Interactive-SEL-Packet.html',
      '02-SEL-Handout-Printable.html',
      '03-SEL-Handout-Editable.docx',
      '04-Teacher-Coaching-Script.html',
    ]);

    // Reopen round-trip preserves custom steps, minutes, and defaultFocusOnly
    const interactiveHtml = new TextDecoder('utf-8').decode(bundleFiles['01-Interactive-SEL-Packet.html']);
    expect(verify.verifyPacket(interactiveHtml).result).toBe('closed');
    const reopened = sel.readSelPacket(interactiveHtml, verify);
    expect(reopened.ok).toBe(true);
    expect(reopened.activity).toBe('sel_task_chunks');
    expect(reopened.items[0].taskTitle).toBe('Science Poster Chunk Plan');
    expect(reopened.items[0].defaultFocusOnly).toBe(true);
    expect(reopened.items[0].steps.length).toBe(4);
    expect(reopened.items[0].steps[1]).toEqual({ text: 'Write 3 facts', minutes: 6 });

    // Boot interactive packet from bundle -> starts in Current Step Only mode!
    const liveApp = bootPacket(interactiveHtml);
    liveApp.start('Quinn');
    expect(liveApp.d.getElementById('sel-chunk-focus').getAttribute('aria-pressed')).toBe('true');
    expect(liveApp.q('[data-ck-spotlight]').hidden).toBe(false);
    expect(liveApp.q('[data-ck-spotlight]').textContent).toContain('Sketch poster boxes');
  });
});
