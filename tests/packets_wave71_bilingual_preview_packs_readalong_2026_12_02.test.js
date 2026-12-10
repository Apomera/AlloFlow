// @vitest-environment jsdom
// Wave 71 (2026-12-02):
// - Live bilingual directions preview (LTR + RTL badges) across all 15 Packets makers + Math Check listLanguages() fix
// - 1-click Starter Pack Library "Add to Unit Playlist" handoff preserving active UDL defaults
// - Read-Along visual choice/event card editors (#chk-choices, #chk-events) and instant English syllable preview
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '..');
const read = (f) => readFileSync(path.join(ROOT, f), 'utf8');

const SB = require('../packets_station_bilingual.js');
const PL = require('../packet_playlist_builder.js');
const VERIFY = require('../packets_verify_core.js');
const PACKS_CAT = require('../packets_starter_packs.js');

async function until(fn, timeoutMs = 2000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    const val = fn();
    if (val) return val;
    await new Promise((r) => setTimeout(r, 25));
  }
  return fn();
}

function mountPage(htmlFile, opts = {}) {
  const html = read(htmlFile);
  const headScripts = [...html.matchAll(/<script\b[^>]*\bsrc="([^"]+)"/gi)].map((m) => m[1]);
  const dom = new JSDOM(html, {
    url: `https://packets.test/${htmlFile}`,
    runScripts: 'outside-only',
    pretendToBeVisual: true,
  });
  const w = dom.window;
  const d = w.document;
  w.URL.createObjectURL = () => 'blob:w71-preview';
  w.URL.revokeObjectURL = () => {};
  w.scrollTo = () => {};
  w.HTMLElement.prototype.scrollIntoView = () => {};
  if (opts.seedStorage) {
    Object.keys(opts.seedStorage).forEach((k) => {
      const v = typeof opts.seedStorage[k] === 'string' ? opts.seedStorage[k] : JSON.stringify(opts.seedStorage[k]);
      w.localStorage.setItem(k, v);
    });
  }
  for (const src of headScripts) {
    if (!src || /^https?:/.test(src)) continue;
    vm.runInContext(read(src), dom.getInternalVMContext(), { filename: src });
    if (opts.afterScript) opts.afterScript(src, w, d);
  }
  d.dispatchEvent(new w.Event('DOMContentLoaded', { bubbles: true }));
  return { dom, w, d };
}

describe('Wave 71 Task 1: Live Bilingual Directions Preview Across Makers', () => {
  it('exports listLanguages() with all 10 language packs and renders RTL/LTR preview without duplicates', () => {
    expect(typeof SB.listLanguages).toBe('function');
    expect(typeof SB.renderBilingualPreview).toBe('function');
    const langs = SB.listLanguages();
    // 2026-12-09: Lingala (ln), then Kinyarwanda (rw), Kirundi (rn) and Pashto (ps) added as written packs.
    expect(langs.map((l) => l.code)).toEqual(['es', 'pt', 'fr', 'ar', 'vi', 'zh', 'so', 'ht', 'sw', 'fa', 'ln', 'rw', 'rn', 'ps']);

    const dom = new JSDOM('<div class="block" id="host"></div>');
    const doc = dom.window.document;
    const host = doc.getElementById('host');

    const box0 = SB.renderBilingualPreview(doc, host, []);
    expect(box0.hidden).toBe(true);

    const box1 = SB.renderBilingualPreview(doc, host, ['es', 'ar', 'fa']);
    expect(box1).toBe(box0);
    expect(box1.hidden).toBe(false);
    expect(host.querySelectorAll('[data-bi-preview="1"]').length).toBe(1);
    const items = [...box1.querySelectorAll('[data-bi-preview-lang]')];
    expect(items.map((el) => el.getAttribute('data-bi-preview-lang'))).toEqual(['es', 'ar', 'fa']);
    expect(items[0].getAttribute('dir')).toBe('ltr');
    expect(items[0].querySelector('.bi-preview-rtl')).toBeNull();
    expect(items[1].getAttribute('dir')).toBe('rtl');
    expect(items[1].querySelector('.bi-preview-rtl')?.textContent).toBe('RTL');
    expect(items[2].getAttribute('dir')).toBe('rtl');
    expect(items[2].textContent).toContain(SB.LANGUAGES.fa.strings.intro);

    SB.renderBilingualPreview(doc, host, []);
    expect(box1.hidden).toBe(true);
    expect(box1.textContent).toBe('');
  });

  it('shows live LTR + RTL directions preview in core picker makers (Word Sounds, Read-Along, Vocab)', async () => {
    for (const page of ['packets-make.html', 'packets-read-along.html', 'packets-vocab.html']) {
      const { w, d } = mountPage(page);
      const preview = await until(() => d.querySelector('#bilingual-langs [data-bi-preview="1"]'));
      expect(preview, `${page} missing preview region`).toBeTruthy();
      expect(preview.hidden, `${page} preview should start hidden`).toBe(true);

      const esCb = d.querySelector('#bilingual-langs input[value="es"]');
      const arCb = d.querySelector('#bilingual-langs input[value="ar"]');
      expect(esCb && arCb, `${page} missing es/ar checkboxes`).toBeTruthy();
      esCb.checked = true;
      esCb.dispatchEvent(new w.Event('change', { bubbles: true }));
      arCb.checked = true;
      arCb.dispatchEvent(new w.Event('change', { bubbles: true }));

      expect(preview.hidden).toBe(false);
      expect(preview.querySelector('[data-bi-preview-lang="es"]')?.getAttribute('dir')).toBe('ltr');
      expect(preview.querySelector('[data-bi-preview-lang="ar"]')?.getAttribute('dir')).toBe('rtl');
      expect(preview.querySelector('[data-bi-preview-lang="ar"] .bi-preview-rtl')?.textContent).toBe('RTL');
      expect(preview.textContent).toContain(SB.LANGUAGES.es.strings.intro);

      esCb.checked = false;
      esCb.dispatchEvent(new w.Event('change', { bubbles: true }));
      arCb.checked = false;
      arCb.dispatchEvent(new w.Event('change', { bubbles: true }));
      expect(preview.hidden).toBe(true);
    }
  });

  it('renders live directions preview after .pill-list in custom-pill makers (Choice, SEL, Life Skills) and restores Math Check picker', () => {
    for (const page of ['packets-choice.html', 'packets-sel.html', 'packets-life-skills.html']) {
      const { w, d } = mountPage(page);
      if (d.getElementById('next-1')) d.getElementById('next-1').click();
      const host = d.getElementById('bilingual-langs');
      const preview = host.nextElementSibling;
      expect(preview?.getAttribute('data-bi-preview'), `${page} preview should sit right after .pill-list`).toBe('1');
      expect(preview.hidden).toBe(true);

      const faCb = host.querySelector('input[value="fa"]');
      const htCb = host.querySelector('input[value="ht"]');
      expect(faCb && htCb, `${page} missing fa/ht pills`).toBeTruthy();
      faCb.checked = true;
      faCb.dispatchEvent(new w.Event('change', { bubbles: true }));
      htCb.checked = true;
      htCb.dispatchEvent(new w.Event('change', { bubbles: true }));

      expect(preview.hidden).toBe(false);
      expect(preview.querySelector('[data-bi-preview-lang="fa"]')?.getAttribute('dir')).toBe('rtl');
      expect(preview.querySelector('[data-bi-preview-lang="ht"]')?.getAttribute('dir')).toBe('ltr');
      expect(d.querySelectorAll('[data-bi-preview="1"]').length).toBe(1);
    }

    // Math Check: listLanguages() fix brings all 10 checkboxes + live preview online in Step 3
    const chk = mountPage('packets-check.html');
    const mcRadio = chk.d.querySelector('input[name="check"][value="math_computation"]');
    mcRadio.checked = true;
    mcRadio.dispatchEvent(new chk.w.Event('change', { bubbles: true }));
    chk.d.getElementById('next-1').click();
    const g2Radio = chk.d.querySelector('input[name="grade"][value="2"]');
    g2Radio.checked = true;
    g2Radio.dispatchEvent(new chk.w.Event('change', { bubbles: true }));
    const vBRadio = chk.d.querySelector('input[name="version"][value="B"]');
    vBRadio.checked = true;
    vBRadio.dispatchEvent(new chk.w.Event('change', { bubbles: true }));
    chk.d.getElementById('next-2').click();
    const chkBoxes = chk.d.querySelectorAll('#bilingual-langs input[type="checkbox"]');
    // 2026-12-09: Lingala (ln), then Kinyarwanda (rw), Kirundi (rn) and Pashto (ps) added as written packs.
    expect(chkBoxes.length).toBe(14);
    const chkPreview = chk.d.querySelector('#bilingual-langs [data-bi-preview="1"]');
    expect(chkPreview).toBeTruthy();
    expect(chkPreview.hidden).toBe(true);
    const swCb = chk.d.querySelector('#bilingual-langs input[value="sw"]');
    swCb.checked = true;
    swCb.dispatchEvent(new chk.w.Event('change', { bubbles: true }));
    expect(chkPreview.hidden).toBe(false);
    // 2026-12-07: a check shows the check directions since 2026-12-06 (CHECK_INTROS: no "try again"), not the practice ones.
    expect(SB.CHECK_INTROS.sw).not.toBe(SB.LANGUAGES.sw.strings.intro);
    expect(chkPreview.querySelector('[data-bi-preview-lang="sw"]')?.textContent).toContain(SB.CHECK_INTROS.sw);
    expect(chkPreview.querySelector('[data-bi-preview-lang="sw"]')?.textContent).not.toContain(SB.LANGUAGES.sw.strings.intro);
  });
});

describe('Wave 71 Task 2: 1-Click Starter Pack Library to Unit Playlist Handoff', () => {
  it('shows Add to Unit Playlist on all 25 direct-download non-playlist packs and hands off valid UDL-styled stage HTML', async () => {
    const handed = [];
    const { w, d } = mountPage('packets-packs.html', {
      afterScript(src, win) {
        if (src === 'packets_handoff.js' && win.AlloPacketHandoff) {
          win.AlloPacketHandoff.sendToPlaylist = (file) => {
            handed.push(file);
            return Promise.resolve(true);
          };
        }
      },
    });

    const expectedDirectNonPlaylist = PACKS_CAT.PACKS.filter((p) => p.directDownload && p.buildKind !== 'playlist');
    const btns = [...d.querySelectorAll('[data-pack-playlist]')];
    expect(btns.length).toBe(expectedDirectNonPlaylist.length);
    // 2026-12-02 Wave 84: 39 -> 43 direct-download non-playlist packs (plus 4 playlist packs).
    // 2026-12-07: 43 -> 47 as the catalog grew to 65 packs (pinned as 65 in waves 102-120).
    expect(btns.length).toBe(47);
    expect(d.querySelector('[data-pack-playlist="oer_unit_playlist_sci_lit"]')).toBeNull();
    expect(d.querySelector('[data-pack-playlist="oer_playlist_civics_g68"]')).toBeNull();
    expect(d.querySelector('[data-pack-playlist="oer_phonics_cvc_k2"]')).toBeNull();

    // Select Spanish home-language UDL default before sending to Unit Playlist
    const langSel = d.getElementById('f-packs-lang');
    langSel.value = 'es';
    langSel.dispatchEvent(new w.Event('change', { bubbles: true }));

    const btn = d.querySelector('[data-pack-playlist="oer_stem_circuits_g46"]');
    expect(btn).toBeTruthy();
    btn.click();

    await new Promise((r) => setTimeout(r, 20));
    expect(handed.length).toBe(1);
    expect(handed[0].name).toMatch(/\.html$/);
    const html = new TextDecoder('utf-8').decode(new Uint8Array(handed[0].bytes));
    expect(html).toContain('Instrucciones (Espa\u00f1ol)');

    const imported = PL.importPacketAsStage(html, { verifyCore: VERIFY });
    expect(imported.ok).toBe(true);
    expect(imported.stage.label.length).toBeGreaterThan(3);
    expect(imported.stage.blocks.length).toBeGreaterThan(0);
  });
});

describe('Wave 71 Task 3: Read-Along Visual Question Cards & Instant Syllable Preview', () => {
  it('mounts visual card editors on #chk-choices and #chk-events, syncs into questions, and clears cards after add', () => {
    const { w, d } = mountPage('packets-read-along.html');

    const choicesArea = d.getElementById('chk-choices');
    const eventsArea = d.getElementById('chk-events');
    const choicesWrap = choicesArea.closest('.pipe-editor');
    const eventsWrap = eventsArea.closest('.pipe-editor');
    expect(choicesWrap, '#chk-choices should mount .pipe-editor').toBeTruthy();
    expect(eventsWrap, '#chk-events should mount .pipe-editor').toBeTruthy();

    // Build an MC question using the visual Choice cards
    const addChoiceBtn = choicesWrap.querySelector('.pipe-editor-head button');
    addChoiceBtn.click();
    addChoiceBtn.click();
    const choiceInputs = [...choicesWrap.querySelectorAll('.pipe-card input')];
    expect(choiceInputs.length).toBe(2);
    choiceInputs[0].value = 'Under the oak tree';
    choiceInputs[0].dispatchEvent(new w.Event('input', { bubbles: true }));
    choiceInputs[1].value = 'Inside the warm barn';
    choiceInputs[1].dispatchEvent(new w.Event('input', { bubbles: true }));
    expect(choicesArea.value).toBe('Under the oak tree\nInside the warm barn');

    d.getElementById('chk-prompt').value = 'Where did the fox rest?';
    d.getElementById('chk-add').click();

    const qsAfterMc = w.AlloPacketReadAlongPage.state.questions;
    expect(qsAfterMc.length).toBe(1);
    expect(qsAfterMc[0].kind).toBe('mc');
    expect(qsAfterMc[0].choices).toEqual(['Under the oak tree', 'Inside the warm barn']);
    expect(choicesWrap.querySelectorAll('.pipe-card').length).toBe(0);

    // Build a Put-in-order question using the visual Event cards
    const kindSel = d.getElementById('chk-kind');
    kindSel.value = 'order';
    kindSel.dispatchEvent(new w.Event('change', { bubbles: true }));
    const addEventBtn = eventsWrap.querySelector('.pipe-editor-head button');
    addEventBtn.click();
    addEventBtn.click();
    addEventBtn.click();
    const evInputs = [...eventsWrap.querySelectorAll('.pipe-card input')];
    expect(evInputs.length).toBe(3);
    ['First the rain fell', 'Next the sun returned', 'Last a rainbow appeared'].forEach((txt, i) => {
      evInputs[i].value = txt;
      evInputs[i].dispatchEvent(new w.Event('input', { bubbles: true }));
    });
    d.getElementById('chk-prompt').value = 'Put the weather events in order.';
    d.getElementById('chk-add').click();

    const qsAfterOrder = w.AlloPacketReadAlongPage.state.questions;
    expect(qsAfterOrder.length).toBe(2);
    expect(qsAfterOrder[1].kind).toBe('order');
    expect(qsAfterOrder[1].events).toEqual(['First the rain fell', 'Next the sun returned', 'Last a rainbow appeared']);
    expect(eventsWrap.querySelectorAll('.pipe-card').length).toBe(0);
  });

  it('shows verified multi-syllable preview for English passages and hides it for Spanish or empty text', async () => {
    const { w, d } = mountPage('packets-read-along.html');
    const textEl = d.getElementById('f-text');
    const langSel = d.getElementById('f-lang');

    textEl.value = 'The caterpillar explored the garden before morning.';
    textEl.dispatchEvent(new w.Event('input', { bubbles: true }));
    const preview = await until(() => {
      const el = d.getElementById('syllable-preview');
      return el && !el.hidden ? el : null;
    });
    expect(preview).toBeTruthy();
    expect(preview.hidden).toBe(false);
    expect(preview.textContent).toContain('Syllable breaks preview:');
    expect(preview.textContent).toContain('cat\u00b7er\u00b7pil\u00b7lar');

    // Switching language to Spanish hides the English syllable preview
    langSel.value = 'es';
    langSel.dispatchEvent(new w.Event('change', { bubbles: true }));
    expect(preview.hidden).toBe(true);

    // Switching back to English restores it; clearing text hides it again
    langSel.value = 'en';
    langSel.dispatchEvent(new w.Event('change', { bubbles: true }));
    expect(preview.hidden).toBe(false);

    textEl.value = '';
    textEl.dispatchEvent(new w.Event('input', { bubbles: true }));
    await until(() => preview.hidden === true);
    expect(preview.hidden).toBe(true);
  });
});
