// Wave 94 verification (2026-12-03):
// - Shared AlloPacketHandoff.mountStarterGlossaryButton helper reused across Playlist, Choice, STEM Labs, and Life Skills
// - 22 curated 6-term ES+AR unit glossaries across Choice/Sort/Write (7), STEM Quick Checks (8), and Life Skills (7)
//   with Step 1 glossary cues, Step 2 1-click "Load unit glossary (6 terms)", and #supports-now counts
// - Editable bilingual glossary UI (#f-glossary + mountGlossaryEditor), draft handoff, readiness readout, and readBack()
//   in Read-Along, plus Bilingual Family Kit upgrade on oer_read_along_seasons_g23 (15/15 Bilingual Family Kits)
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
    return 'blob:w94-preview-' + blobs.length;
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
    if (opts.afterScript) opts.afterScript(s, w);
  }
  w.document.dispatchEvent(new w.Event('DOMContentLoaded', { bubbles: true }));
  return { w, d: w.document, blobs };
}

afterEach(() => {
  while (openWindows.length) {
    try { openWindows.pop().close(); } catch (_) {}
  }
});

describe('Wave 94 Task 1 & 2: 22 Curated Starter Glossaries & Shared 1-Click Loader (Choice, STEM, Life Skills)', () => {
  it('equips all 7 Choice templates, 8 STEM starters, and 7 Life Skills starters with 6-term ES+AR glossaries', () => {
    const ctx = loadModules([
      'packet_sort_write_adapters.js',
      'packet_choice_builder.js',
      'packet_stem_lab_builder.js',
      'packet_life_skills_builder.js',
    ]);

    const groups = [
      ['choice', ctx.AlloPacketChoice.templates(), 7],
      // 2026-12-28 (Wave 25): 14 STEM starters (8 original + 6 Bio/Earth/AI starters, all with 6-term ES+AR glossaries).
      ['stem', ctx.AlloPacketStemLab.starters(), 14],
      ['life_skills', ctx.AlloPacketLifeSkills.STARTER_SETS, 7],
    ];

    for (const [label, list, wantLen] of groups) {
      expect(list, `${label} count`).toHaveLength(wantLen);
      for (const item of list) {
        const sg = item.suggestedGlossary || {};
        const keys = Object.keys(sg);
        expect(keys.length, `${label}:${item.id} glossary length`).toBe(6);
        for (const k of keys) {
          expect(typeof sg[k].es === 'string' && sg[k].es.trim().length > 0, `${label}:${item.id}:${k}:es`).toBe(true);
          expect(typeof sg[k].ar === 'string' && sg[k].ar.trim().length > 0, `${label}:${item.id}:${k}:ar`).toBe(true);
        }
      }
    }
  });

  it('shows Step 1 glossary cues and loads unit glossaries in 1 click on Choice, STEM Labs, and Life Skills makers', async () => {
    // 1. Choice, Sort & Write
    const ch = mountPage('packets-choice.html');
    expect(ch.d.querySelectorAll('[data-tpl-glossary-cue]')).toHaveLength(7);
    ch.d.querySelector('[data-template-id="sci_ecosystems_choice"]').click();
    ch.d.getElementById('next-1').click();
    const chBtn = ch.d.getElementById('ch-load-starter-glossary');
    expect(chBtn && chBtn.textContent).toBe('Load unit glossary (6 terms)');
    const chEs = ch.d.querySelector('#bilingual-langs input[value="es"]');
    chEs.checked = true;
    chEs.dispatchEvent(new ch.w.Event('change', { bubbles: true }));
    chBtn.click();
    expect(ch.d.getElementById('f-glossary').value).toContain('Ecosystem | es:Ecosistema');
    expect(ch.d.getElementById('f-glossary').value).not.toContain('ar:');
    expect(ch.d.getElementById('supports-now').textContent).toContain('6 glossary terms');

    // 2. STEM Quick Checks
    const st = mountPage('packets-stem-lab.html');
    expect(st.d.querySelectorAll('[data-st-glossary-cue]')).toHaveLength(14);
    st.d.querySelector('[data-starter-id="geom_angles_triangles"]').click();
    st.d.getElementById('next-1').click();
    const stBtn = st.d.getElementById('st-load-starter-glossary');
    expect(stBtn && stBtn.textContent).toBe('Load unit glossary (6 terms)');
    stBtn.click();
    expect(st.d.getElementById('f-glossary').value).toContain('Angle | es:');
    expect(st.d.getElementById('f-glossary').value).toContain('ar:');
    expect(st.d.querySelector('#bilingual-langs input[value="es"]').checked).toBe(true);
    expect(st.d.querySelector('#bilingual-langs input[value="ar"]').checked).toBe(true);
    expect(st.d.getElementById('supports-now').textContent).toContain('6 glossary terms');

    // 3. Life Skills & Transition (builds HTML with loaded glossary)
    const ls = mountPage('packets-life-skills.html');
    expect(ls.d.querySelectorAll('[data-ls-glossary-cue]')).toHaveLength(7);
    ls.d.querySelector('[data-starter-id="ls_transit_routes"]').click();
    ls.d.getElementById('next-1').click();
    const lsBtn = ls.d.getElementById('ls-load-starter-glossary');
    expect(lsBtn && lsBtn.textContent).toBe('Load unit glossary (6 terms)');
    lsBtn.click();
    expect(ls.d.getElementById('f-glossary').value).toContain('Schedule | es:Horario');
    expect(ls.d.getElementById('supports-now').textContent).toContain('6 glossary terms');
    ls.d.getElementById('next-2').click();
    await until(() => ls.blobs.length > 0, 3000, 'life skills built');
    const lsHtml = await ls.blobs[ls.blobs.length - 1].text();
    expect(lsHtml).toContain('"Horario"');
    expect(lsHtml).toContain('"Ruta"');
  });
});

describe('Wave 94 Task 3: Read-Along Editable Glossary, Seasons Bilingual Upgrade & Reopen', () => {
  it('upgrades oer_read_along_seasons_g23 to 15/15 Bilingual Family Kits and hands off + edits + reopens glossary in packets-read-along.html', async () => {
    const ctx = loadModules(['packets_handoff.js', 'packets_starter_packs.js']);
    const SP = ctx.AlloPacketStarterPacks;
    const HO = ctx.AlloPacketHandoff;

    expect(SP.PACKS).toHaveLength(67); // 2026-12-07 round 4: 67 packs (two Dynamic practice packs for Portuguese speakers)
    const biPacks = SP.filterPacks({ features: ['Bilingual Family Kit'] });
    expect(biPacks.length).toBeGreaterThanOrEqual(15);
    const seasons = SP.packById('oer_read_along_seasons_g23');
    expect(seasons.features).toContain('Bilingual Family Kit');
    expect(seasons.draft.homeLanguages).toEqual(['es']);
    expect(Object.keys(seasons.draft.bilingualGlossary)).toHaveLength(6);

    // sanitizeDraft preserves homeLanguages + bilingualGlossary on read_along drafts and strips unsafe keys
    const dirty = Object.assign({}, seasons.draft, {
      bilingualGlossary: Object.assign({ __proto__: { es: 'bad' }, constructor: { es: 'bad' } }, seasons.draft.bilingualGlossary),
    });
    const clean = HO.sanitizeDraft(dirty);
    expect(clean.homeLanguages).toEqual(['es']);
    expect(Object.keys(clean.bilingualGlossary)).toHaveLength(6);
    expect(Object.prototype.hasOwnProperty.call(clean.bilingualGlossary, 'constructor')).toBe(false);

    // Hand off Seasons draft into packets-read-along.html
    const ra = mountPage('packets-read-along.html', {
      hash: '#import-draft',
      afterScript(src, win) {
        if (src === 'packets_handoff.js') {
          win.AlloPacketHandoff.takeDraft = () => Promise.resolve(clean);
        }
      },
    });
    await until(() => !ra.d.getElementById('save').hidden, 5000, 'read-along draft built');

    const glossTa = ra.d.getElementById('f-glossary');
    expect(glossTa).toBeTruthy();
    expect(glossTa._alloPipeEditor).toBeTruthy();
    expect(glossTa.value).toContain('orbit | es:');
    expect(ra.d.getElementById('station-bilingual-fold').open).toBe(true);

    const bar = ra.d.querySelector('[data-readiness-bar="1"]');
    expect(bar && bar.textContent).toContain('6 glossary terms');
    expect(bar && bar.textContent).toContain('ES');

    // Edit glossary to add Arabic translation and rebuild
    const prevBlobs = ra.blobs.length;
    glossTa.value = 'orbit | es:\u00f3rbita | ar:\u0645\u062f\u0627\u0631\nseasons | es:estaciones';
    glossTa.dispatchEvent(new ra.w.Event('input', { bubbles: true }));
    await until(() => ra.blobs.length > prevBlobs, 4000, 'read-along rebuilt with edited glossary');
    const bar2 = ra.d.querySelector('[data-readiness-bar="1"]');
    expect(bar2 && bar2.textContent).toContain('2 glossary terms');
    expect(bar2 && bar2.textContent).toContain('AR');

    // Built HTML contains edited glossary and readBack() restores it cleanly
    const builtHtml = await ra.blobs[ra.blobs.length - 1].text();
    expect(builtHtml).toContain('estaciones');
    expect(builtHtml).toContain('\u0645\u062f\u0627\u0631');

    const parts = ra.w.AlloPacketVerify.readParts(builtHtml);
    const back = ra.w.AlloPacketReadAlong.readBack(parts);
    expect(back.ok).toBe(true);
    expect(back.bilingualGlossary).toEqual({
      orbit: { es: '\u00f3rbita', ar: '\u0645\u062f\u0627\u0631' },
      seasons: { es: 'estaciones' },
    });
  });
});
