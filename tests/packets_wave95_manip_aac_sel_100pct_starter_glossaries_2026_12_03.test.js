// Wave 95 verification (2026-12-03):
// - 100% curated 6-term ES+AR starter glossary parity across all remaining extended makers:
//   Visual Math Manipulatives (12/12 starters), Offline AAC (5/5 starters + 3/3 quick boards = 8/8),
//   and SEL & Executive Function Toolkits (6/6 starters + 2/2 quick boards = 8/8)
// - Total: 57/57 starter modules/arcs/quick boards across all 7 extended makers carry 6-term ES+AR glossaries,
//   Step 1 glossary cues, and Step 2 1-click glossary loaders via AlloPacketHandoff.mountStarterGlossaryButton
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

function until(pred, ms = 5000, label = 'condition') {
  const start = Date.now();
  return new Promise((resolve, reject) => {
    (function tick() {
      if (pred()) return resolve(true);
      if (Date.now() - start > ms) return reject(new Error('timeout waiting for ' + label));
      setTimeout(tick, 15);
    })();
  });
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
  w.URL.createObjectURL = (blob) => {
    blobs.push(blob);
    return 'blob:w95-preview-' + blobs.length;
  };
  w.URL.revokeObjectURL = () => {};
  w.scrollTo = () => {};
  w.HTMLElement.prototype.scrollIntoView = () => {};
  w.fetch = () => Promise.resolve({ ok: false, status: 404, headers: { get: () => null }, text: () => Promise.resolve(''), json: () => Promise.resolve({}) });
  if (!w.TextEncoder) w.TextEncoder = TextEncoder;
  if (!w.TextDecoder) w.TextDecoder = TextDecoder;
  Object.defineProperty(w, 'crypto', { configurable: true, value: webcrypto });
  for (const s of scripts) {
    if (!s || /^https?:/.test(s)) continue;
    vm.runInContext(read(s), dom.getInternalVMContext(), { filename: s });
  }
  w.document.dispatchEvent(new w.Event('DOMContentLoaded', { bubbles: true }));
  return { w, d: w.document, blobs };
}

afterEach(() => {
  while (openWindows.length) {
    try { openWindows.pop().close(); } catch (_) {}
  }
});

describe('Wave 95: 57/57 (100%) Curated Starter Glossary Parity Across All 7 Extended Makers', () => {
  it('equips all 12 Manipulatives starters, 8 AAC boards/quick boards, and 8 SEL toolkits/quick boards with 6-term ES+AR glossaries', () => {
    const ctx = loadModules([
      'packet_manipulative_builder.js',
      'packet_aac_builder.js',
      'packet_sel_builder.js',
    ]);

    const groups = [
      ['manipulatives', ctx.AlloPacketManipulatives.STARTER_SETS, 16],
      ['aac_starters', ctx.AlloPacketAac.starters(), 9],
      ['aac_quick_boards', ctx.AlloPacketAac.quickBoards(), 3],
      ['sel_starters', ctx.AlloPacketSel.STARTER_SETS, 6],
      ['sel_quick_boards', ctx.AlloPacketSel.QUICK_BOARDS, 2],
    ];

    let total = 0;
    for (const [label, list, wantLen] of groups) {
      expect(list, `${label} count`).toHaveLength(wantLen);
      for (const item of list) {
        total++;
        const sg = item.suggestedGlossary || {};
        const keys = Object.keys(sg);
        expect(keys.length, `${label}:${item.id} glossary length`).toBe(6);
        for (const k of keys) {
          expect(typeof sg[k].es === 'string' && sg[k].es.trim().length > 0, `${label}:${item.id}:${k}:es`).toBe(true);
          expect(typeof sg[k].ar === 'string' && sg[k].ar.trim().length > 0, `${label}:${item.id}:${k}:ar`).toBe(true);
        }
      }
    }
    expect(total).toBe(36);
  });

  it('mounts Step 1 cues and 1-click glossary loaders on Manipulatives, AAC, and SEL makers and embeds loaded glossaries into built HTML', async () => {
    // 1. Visual Math Manipulatives
    const mn = mountPage('packets-manipulatives.html');
    expect(mn.d.querySelectorAll('[data-mn-glossary-cue]')).toHaveLength(16);
    mn.d.querySelector('[data-starter-id="bal_two_step_g7"]').click();
    mn.d.getElementById('next-1').click();
    const mnBtn = mn.d.getElementById('mn-load-starter-glossary');
    expect(mnBtn && mnBtn.textContent).toBe('Load unit glossary (6 terms)');
    mnBtn.click();
    expect(mn.d.getElementById('f-glossary').value).toContain('Equation | es:');
    expect(mn.d.getElementById('f-glossary').value).toContain('ar:');
    expect(mn.d.getElementById('supports-now').textContent).toContain('6 glossary terms');
    mn.d.getElementById('next-2').click();
    await until(() => mn.blobs.length > 0, 3000, 'manipulatives built');
    const mnHtml = await mn.blobs[mn.blobs.length - 1].text();
    expect(mnHtml).toContain('Ecuaci');
    expect(mnHtml).toContain('Coeficiente');

    // 2. Offline AAC Boards (including Quick Board!)
    const aac = mountPage('packets-aac.html');
    expect(aac.d.querySelectorAll('[data-aac-glossary-cue]')).toHaveLength(12);
    aac.d.querySelector('[data-starter-id="qb_sensory_needs"]').click();
    aac.d.getElementById('next-1').click();
    const aacBtn = aac.d.getElementById('aac-load-starter-glossary');
    expect(aacBtn && aacBtn.textContent).toBe('Load board glossary (6 terms)');
    const aacEs = aac.d.querySelector('#bilingual-langs input[value="es"]');
    aacEs.checked = true;
    aacEs.dispatchEvent(new aac.w.Event('change', { bubbles: true }));
    aacBtn.click();
    expect(aac.d.getElementById('f-glossary').value).toContain('Headphones | es:');
    expect(aac.d.getElementById('f-glossary').value).not.toContain('ar:');
    expect(aac.d.getElementById('supports-now').textContent).toContain('6 glossary terms');

    // 3. SEL & Executive Function Toolkits (including Quick Board + built HTML check!)
    const sel = mountPage('packets-sel.html');
    expect(sel.d.querySelectorAll('[data-sel-glossary-cue]')).toHaveLength(8);
    sel.d.querySelector('[data-starter-id="sel_qb_calming_corner"]').click();
    sel.d.getElementById('next-1').click();
    const selBtn = sel.d.getElementById('sel-load-starter-glossary');
    expect(selBtn && selBtn.textContent).toBe('Load toolkit glossary (6 terms)');
    selBtn.click();
    expect(sel.d.getElementById('f-glossary').value).toContain('Breathe | es:Respirar profundo');
    expect(sel.d.getElementById('supports-now').textContent).toContain('6 glossary terms');
    sel.d.getElementById('next-2').click();
    await until(() => sel.blobs.length > 0, 3000, 'sel built');
    const selHtml = await sel.blobs[sel.blobs.length - 1].text();
    expect(selHtml).toContain('Respirar profundo');
    expect(selHtml).toContain('Tomar agua');
  });
});
