import { afterEach, describe, expect, it } from 'vitest';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { TextDecoder, TextEncoder } from 'node:util';
import { createRequire } from 'node:module';
import { JSDOM } from 'jsdom';
import { fakeIndexedDB } from './helpers/packets_fake_indexeddb.js';

const require = createRequire(import.meta.url);
const ROOT = path.resolve(__dirname, '..');
const PUBLIC_ROOT = path.join(ROOT, 'desktop', 'web-app', 'public');
const BUILD_ROOT = path.join(ROOT, 'desktop', 'web-app', 'build');

const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const sha256 = (filePath) => crypto.createHash('sha256').update(fs.readFileSync(filePath)).digest('hex');

const openWindows = [];
afterEach(() => {
  while (openWindows.length) {
    try { openWindows.pop().close(); } catch (_) {}
  }
});

function bootHubPage(htmlFile, scripts, opts = {}) {
  const html = read(htmlFile);
  const scrollCalls = [];
  const dom = new JSDOM(html, {
    url: opts.url || `https://packets.local/${htmlFile}`,
    runScripts: 'outside-only',
    pretendToBeVisual: true,
  });
  const win = dom.window;
  const doc = win.document;
  openWindows.push(win);

  win.TextEncoder = TextEncoder;
  win.TextDecoder = TextDecoder;
  win.URL.createObjectURL = () => 'blob:w27-lit-life';
  win.URL.revokeObjectURL = () => {};
  win.HTMLAnchorElement.prototype.click = function () {};
  win.scrollTo = function () {};
  win.print = function () {};
  win.matchMedia = (query) => ({
    matches: opts.reducedMotion !== false && /prefers-reduced-motion\s*:\s*reduce/i.test(query),
    media: query,
    addEventListener() {},
    removeEventListener() {},
  });
  win.HTMLElement.prototype.scrollIntoView = function (arg) {
    scrollCalls.push({ id: this.id, tag: this.tagName, opts: arg });
  };

  const ctx = dom.getInternalVMContext();
  for (const s of scripts) {
    vm.runInContext(read(s), ctx, { filename: s });
  }
  doc.dispatchEvent(new win.Event('DOMContentLoaded', { bubbles: true }));
  return { dom, win, doc, scrollCalls };
}

function assertPrintableWorksheetA11yAndCsp(html, label, { expectCvd = false } = {}) {
  expect(html, `${label} non-empty`).toBeTruthy();
  const cspMatch = html.match(/<meta\s+http-equiv="Content-Security-Policy"\s+content="([^"]+)"/i);
  expect(cspMatch, `${label} CSP meta`).toBeTruthy();
  const csp = cspMatch[1];
  expect(csp, `${label} default-src none`).toContain("default-src 'none'");
  expect(csp, `${label} script-src none`).toContain("script-src 'none'");
  expect(csp, `${label} connect-src none`).toContain("connect-src 'none'");
  expect(csp, `${label} form-action none`).toContain("form-action 'none'");
  expect(csp, `${label} base-uri none`).toContain("base-uri 'none'");
  expect(html, `${label} no inline script`).not.toMatch(/<script\b/i);
  expect(html, `${label} prefers-reduced-motion`).toMatch(/@media\s*\(prefers-reduced-motion:\s*reduce\)/i);
  expect(html, `${label} forced-colors`).toMatch(/@media\s*\(forced-colors:\s*active\)/i);
  expect(html, `${label} :focus-visible`).toMatch(/:focus-visible\s*\{[^}]*outline:\s*3px\s+solid/i);
  expect(html, `${label} print rule`).toMatch(/@media\s+print\s*\{/i);

  if (expectCvd) {
    expect(html, `${label} html data-cvd-palette`).toContain('data-cvd-palette="okabe-ito"');
    expect(html, `${label} Okabe-Ito blue`).toContain('#0072B2');
    expect(html, `${label} Okabe-Ito vermillion`).toContain('#D55E00');
    expect(html, `${label} Okabe-Ito green`).toContain('#009E73');
  } else {
    expect(html, `${label} monochrome default omits data-cvd-palette`).not.toContain('data-cvd-palette="okabe-ito"');
  }
}

describe('Wave 27: Packets Literacy, Choice & Life Skills Hubs WCAG 2.2 AA, Okabe-Ito CVD & Keyboard Parity', () => {
  it('1. packets-choice.js supports Okabe-Ito CVD toggle + cues, polite aria-live, reduced-motion, Escape/Arrow/C keydown, host CSP safety, and printable worksheet parity', () => {
    const { win, doc, scrollCalls } = bootHubPage('packets-choice.html', [
      'packets-page.js',
      'word_sounds_take_home_loader.js',
      'packet_sort_write_adapters.js',
      'packet_choice_builder.js',
      'packets_station_bilingual.js',
      'packets_qr_crypto.js',
      'packets_verify_core.js',
      'packets_handoff.js',
      'packets_zip.js',
      'packets_studio_helpers.js',
      'packets_teacher_drafts.js',
      'packets-choice.js',
    ]);

    // Host CSP safety: never inject inline <style> tags into host page
    expect(doc.querySelectorAll('style').length).toBe(0);

    // Polite screen-reader announcer (preserving #live-status)
    expect(doc.getElementById('live-status')).toBeTruthy();
    const sr = doc.getElementById('choice-sr-status');
    expect(sr).toBeTruthy();
    expect(sr.classList.contains('sr-only')).toBe(true);
    expect(sr.getAttribute('role')).toBe('status');
    expect(sr.getAttribute('aria-live')).toBe('polite');
    expect(sr.getAttribute('aria-atomic')).toBe('true');

    // Non-color cues on template cards
    const cues = doc.querySelectorAll('[data-choice-cue]');
    expect(cues.length).toBeGreaterThan(0);

    // Okabe-Ito CVD toggle button
    const cvdBtn = doc.querySelector('[data-cvd-toggle="1"]');
    expect(cvdBtn).toBeTruthy();
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');
    cvdBtn.click();
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('true');
    expect(doc.documentElement.getAttribute('data-cvd-palette')).toBe('okabe-ito');
    expect(sr.textContent).toMatch(/Okabe-Ito colorblind palette turned on/i);

    // 'c' shortcut ignored inside inputs, works outside inputs
    const titleInp = doc.getElementById('f-title');
    titleInp.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'c', bubbles: true }));
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('true');

    doc.body.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'c', bubbles: true }));
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');
    expect(doc.documentElement.getAttribute('data-cvd-palette')).toBeNull();
    expect(sr.textContent).toMatch(/Okabe-Ito colorblind palette turned off/i);

    // Roving ArrowRight on step tabs + subject filters
    const tabs = doc.querySelectorAll('.step-tab[data-go]');
    tabs[0].focus();
    tabs[0].dispatchEvent(new win.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(doc.activeElement).toBe(tabs[1]);

    const filterBtns = doc.querySelectorAll('#subject-filters button');
    filterBtns[0].focus();
    filterBtns[0].dispatchEvent(new win.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(doc.activeElement).toBe(filterBtns[1]);

    // Escape dismisses #reopen-note
    const reopenNote = doc.getElementById('reopen-note');
    reopenNote.hidden = false;
    doc.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(reopenNote.hidden).toBe(true);
    expect(sr.textContent).toMatch(/Closed file notice/i);

    // Step transition respects prefers-reduced-motion: reduce and announces build
    doc.getElementById('next-1').click();
    expect(scrollCalls.length).toBeGreaterThan(0);
    expect(scrollCalls[scrollCalls.length - 1].opts.behavior).toBe('auto');
    doc.getElementById('next-2').click();
    expect(sr.textContent).toMatch(/Built/i);

    // Printable worksheet HTML parity (monochrome default vs Okabe-Ito CVD)
    const tpl = win.AlloPacketChoice.templates()[0];
    const cfg = { title: tpl.title, activity: tpl.activity, mode: 'practice', items: [tpl.item] };
    assertPrintableWorksheetA11yAndCsp(win.AlloChoicePrint.buildPrintableHtml(cfg, { cvdPalette: false }), 'choice monochrome', { expectCvd: false });
    assertPrintableWorksheetA11yAndCsp(win.AlloChoicePrint.buildPrintableHtml(cfg, { cvdPalette: true }), 'choice CVD', { expectCvd: true });
  });

  it('2. packets-life-skills.js supports Okabe-Ito CVD toggle + domain cues, polite aria-live, reduced-motion, Escape/Arrow/C keydown, host CSP safety, and printable worksheet parity', () => {
    const { win, doc, scrollCalls } = bootHubPage('packets-life-skills.html', [
      'packets-page.js',
      'packets_studio_helpers.js',
      'packets_teacher_drafts.js',
      'word_sounds_take_home_loader.js',
      'packet_life_skills_builder.js',
      'packets_station_bilingual.js',
      'packets_qr_crypto.js',
      'packets_verify_core.js',
      'packets_handoff.js',
      'packets_zip.js',
      'packets-life-skills.js',
    ]);

    expect(doc.querySelectorAll('style').length).toBe(0);
    expect(doc.getElementById('live-status')).toBeTruthy();

    const sr = doc.getElementById('ls-sr-status');
    expect(sr).toBeTruthy();
    expect(sr.classList.contains('sr-only')).toBe(true);
    expect(sr.getAttribute('role')).toBe('status');
    expect(sr.getAttribute('aria-live')).toBe('polite');
    expect(sr.getAttribute('aria-atomic')).toBe('true');

    // Non-color domain/safety/budget cues
    const domainCues = doc.querySelectorAll('[data-ls-domain-cue]');
    expect(domainCues.length).toBeGreaterThan(0);

    // CVD toggle + 'c' shortcut
    const cvdBtn = doc.querySelector('[data-cvd-toggle="1"]');
    expect(cvdBtn).toBeTruthy();
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');
    cvdBtn.click();
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('true');
    expect(doc.documentElement.getAttribute('data-cvd-palette')).toBe('okabe-ito');
    expect(sr.textContent).toMatch(/Okabe-Ito colorblind palette turned on/i);

    const itemsTa = doc.getElementById('f-items');
    itemsTa.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'c', bubbles: true }));
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('true');

    doc.body.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'c', bubbles: true }));
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');
    expect(doc.documentElement.getAttribute('data-cvd-palette')).toBeNull();

    // Roving ArrowRight on step tabs + domain filters
    const tabs = doc.querySelectorAll('.step-tab[data-go]');
    tabs[0].focus();
    tabs[0].dispatchEvent(new win.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(doc.activeElement).toBe(tabs[1]);

    const filters = doc.querySelectorAll('#domain-filters button');
    filters[0].focus();
    filters[0].dispatchEvent(new win.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(doc.activeElement).toBe(filters[1]);

    // Escape closes reopen-note
    const reopenNote = doc.getElementById('reopen-note');
    reopenNote.hidden = false;
    doc.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(reopenNote.hidden).toBe(true);

    // Step navigation respects reduced motion and announces build
    doc.getElementById('next-1').click();
    expect(scrollCalls[scrollCalls.length - 1].opts.behavior).toBe('auto');
    doc.getElementById('next-2').click();
    expect(sr.textContent).toMatch(/Built/i);

    // Printable worksheet parity
    const st = win.AlloPacketLifeSkills.STARTER_SETS[0];
    const cfg = { title: st.title, activity: st.activity, mode: 'practice', items: st.items };
    assertPrintableWorksheetA11yAndCsp(win.AlloLifeSkillsPrint.buildPrintableHtml(cfg, { cvdPalette: false }), 'life-skills monochrome', { expectCvd: false });
    assertPrintableWorksheetA11yAndCsp(win.AlloLifeSkillsPrint.buildPrintableHtml(cfg, { cvdPalette: true }), 'life-skills CVD', { expectCvd: true });
  });

  it('3. packets-comprehension.js supports Okabe-Ito CVD toggle + evidence cues, polite aria-live, reduced-motion, Escape/Arrow/C keydown, and host CSP safety', () => {
    const { win, doc, scrollCalls } = bootHubPage('packets-comprehension.html', [
      'packets-page.js',
      'word_sounds_take_home_loader.js',
      'packet_maze_builder.js',
      'packets_comp_passages.js',
      'packet_comprehension_builder.js',
      'packets_station_bilingual.js',
      'packets_qr_crypto.js',
      'packets_verify_core.js',
      'packets_handoff.js',
      'packets_zip.js',
      'packets_studio_helpers.js',
      'packets_teacher_drafts.js',
      'packets-comprehension.js',
    ]);

    expect(doc.querySelectorAll('style').length).toBe(0);

    const sr = doc.getElementById('packets-sr-status');
    expect(sr).toBeTruthy();
    expect(sr.classList.contains('sr-only')).toBe(true);
    expect(sr.getAttribute('role')).toBe('status');
    expect(sr.getAttribute('aria-live')).toBe('polite');
    expect(sr.getAttribute('aria-atomic')).toBe('true');

    // Non-color zone/genre cues on passage cards & [EV] cues in question preview
    expect(doc.querySelectorAll('[data-comp-zone-cue]').length).toBeGreaterThan(0);
    expect(doc.querySelectorAll('[data-comp-genre-cue]').length).toBeGreaterThan(0);
    expect(doc.querySelectorAll('[data-comp-ev-cue]').length).toBeGreaterThan(0);

    // CVD toggle + 'c' shortcut
    const cvdBtn = doc.querySelector('[data-cvd-toggle="1"]');
    expect(cvdBtn).toBeTruthy();
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');
    cvdBtn.click();
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('true');
    expect(doc.documentElement.getAttribute('data-cvd-palette')).toBe('okabe-ito');
    expect(sr.textContent).toMatch(/Okabe-Ito colorblind palette turned on/i);

    const customTitle = doc.getElementById('f-custom-title');
    customTitle.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'c', bubbles: true }));
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('true');

    doc.body.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'c', bubbles: true }));
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');
    expect(doc.documentElement.getAttribute('data-cvd-palette')).toBeNull();

    // Roving ArrowRight on step tabs + zone/genre filters
    const tabs = doc.querySelectorAll('.step-tab');
    tabs[0].focus();
    tabs[0].dispatchEvent(new win.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(doc.activeElement).toBe(tabs[1]);

    const zBtns = doc.querySelectorAll('#zone-filters button');
    zBtns[0].focus();
    zBtns[0].dispatchEvent(new win.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(doc.activeElement).toBe(zBtns[1]);

    // Escape closes #reopen-note
    const reopenNote = doc.getElementById('reopen-note');
    reopenNote.hidden = false;
    doc.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(reopenNote.hidden).toBe(true);

    // Step navigation respects reduced motion and announces packet build
    doc.getElementById('next-1').click();
    expect(scrollCalls[scrollCalls.length - 1].opts.behavior).toBe('auto');
    doc.getElementById('next-2').click();
    expect(sr.textContent).toMatch(/Built/i);
  });

  it('4. packets-sound-check.js supports Okabe-Ito CVD toggle + mastery cues, polite aria-live, reduced-motion, Escape/Arrow/C keydown, and host CSP safety', () => {
    const { win, doc, scrollCalls } = bootHubPage('packets-sound-check.html', [
      'packets-page.js',
      'packets_verify_core.js',
      'packets_handoff.js',
      'packets_reopen.js',
      'packets_zip.js',
      'word_sounds_take_home_loader.js',
      'packets_station_bilingual.js',
      'packet_sound_check_builder.js',
      'packets_studio_helpers.js',
      'packets_teacher_drafts.js',
      'packets-sound-check.js',
    ]);

    expect(doc.querySelectorAll('style').length).toBe(0);

    const sr = doc.getElementById('sc-sr-status');
    expect(sr).toBeTruthy();
    expect(sr.classList.contains('sr-only')).toBe(true);
    expect(sr.getAttribute('role')).toBe('status');
    expect(sr.getAttribute('aria-live')).toBe('polite');
    expect(sr.getAttribute('aria-atomic')).toBe('true');

    // CVD toggle + 'c' shortcut on Setup screen (and ignored inside select)
    const cvdBtn = doc.querySelector('[data-cvd-toggle="1"]');
    expect(cvdBtn).toBeTruthy();
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');
    cvdBtn.click();
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('true');
    expect(doc.documentElement.getAttribute('data-cvd-palette')).toBe('okabe-ito');
    expect(sr.textContent).toMatch(/Okabe-Ito colorblind palette turned on/i);

    const formSel = doc.getElementById('sc-form');
    formSel.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'c', bubbles: true }));
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('true');

    doc.body.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'c', bubbles: true }));
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');
    expect(doc.documentElement.getAttribute('data-cvd-palette')).toBeNull();

    // Start check -> respects reduced-motion on screen transition
    doc.getElementById('sc-adj').value = 'Alpine';
    doc.getElementById('sc-animal').value = 'Fox';
    doc.getElementById('sc-begin').click();
    expect(doc.getElementById('sc-run').hidden).toBe(false);
    expect(scrollCalls[scrollCalls.length - 1].opts.behavior).toBe('auto');

    // ArrowRight roving focus in .sc-prompt-tools
    const speakBtn = doc.getElementById('sc-speak');
    speakBtn.focus();
    speakBtn.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(doc.activeElement).toBe(doc.getElementById('sc-slow'));

    // Escape dismisses #sc-run-note
    const runNote = doc.getElementById('sc-run-note');
    runNote.hidden = false;
    runNote.textContent = 'Test notice';
    doc.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(runNote.hidden).toBe(true);

    // Record 1 quick item and finish early -> non-color mastery cues & summary announcement
    doc.getElementById('sc-btn-quick').click();
    doc.getElementById('sc-stop').click();
    expect(doc.getElementById('sc-done').hidden).toBe(false);
    expect(doc.querySelectorAll('[data-sc-mastery-cue]').length).toBeGreaterThan(0);
    expect(doc.querySelectorAll('#sc-levels-summary .sc-cue').length).toBeGreaterThan(0);
    expect(sr.textContent).toMatch(/Sound Skills Check summary ready/i);

    // Save CSV announces politely
    doc.getElementById('sc-save-csv').click();
    expect(sr.textContent).toMatch(/Saved/i);
  });

  it('5. packets-words.js supports Okabe-Ito CVD toggle + phoneme pattern cues, polite aria-live, reduced-motion, Escape/Arrow/C keydown, and host CSP safety', async () => {
    const tool = require(path.join(ROOT, 'dev-tools', 'make_word_sounds_packet.cjs'));
    const { core, wordlist } = tool.loadParts();
    const myWords = require(path.join(ROOT, 'packets_my_words.js'));
    const bankData = require(path.join(ROOT, 'phoneme_bank_data.js'));

    const scrollCalls = [];
    const dom = new JSDOM('<!doctype html><html><body><div id="host"></div></body></html>', {
      runScripts: 'outside-only',
      url: 'https://packets.local/packets-make.html',
    });
    const win = dom.window;
    const doc = win.document;
    openWindows.push(win);
    win.matchMedia = (q) => ({
      matches: /prefers-reduced-motion\s*:\s*reduce/i.test(q),
      media: q,
      addEventListener() {},
      removeEventListener() {},
    });
    win.HTMLElement.prototype.scrollIntoView = function (arg) {
      scrollCalls.push({ id: this.id, tag: this.tagName, opts: arg });
    };

    const store = myWords.create({ indexedDB: fakeIndexedDB() });
    win.AlloPacketMyWords = store;
    win.AlloPhonemeBankData = bankData;
    vm.runInContext(read('packets-words.js'), dom.getInternalVMContext(), { filename: 'packets-words.js' });

    const factory = win.AlloPacketWordPanel.create({
      store,
      core,
      wordlist,
      soundGroups: [['Short vowels', [['i', 'sit']]], ['Consonants', [['sh', 'ship'], ['p', 'pet']]]],
      soundName: (l) => l,
      bankClip: () => Promise.resolve(null),
      bankNote: () => '',
    });
    let closed = false;
    const inst = factory.open(doc.getElementById('host'), 'ship', { onClose: () => { closed = true; inst.destroy(); } });
    await new Promise((r) => setTimeout(r, 25));

    // Host CSP safety: zero injected <style> tags
    expect(doc.querySelectorAll('style').length).toBe(0);

    // Polite screen-reader announcer
    const sr = doc.getElementById('wp-sr-status');
    expect(sr).toBeTruthy();
    expect(sr.classList.contains('sr-only')).toBe(true);
    expect(sr.getAttribute('role')).toBe('status');
    expect(sr.getAttribute('aria-live')).toBe('polite');
    expect(sr.getAttribute('aria-atomic')).toBe('true');

    // Non-color word-study pattern cues on split sounds
    expect(inst.root.querySelectorAll('[data-wp-pattern-cue]').length).toBeGreaterThan(0);

    // CVD toggle button + 'c' shortcut
    const cvdBtn = inst.root.querySelector('[data-cvd-toggle="1"]');
    expect(cvdBtn).toBeTruthy();
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');
    cvdBtn.click();
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('true');
    expect(doc.documentElement.getAttribute('data-cvd-palette')).toBe('okabe-ito');
    expect(sr.textContent).toMatch(/Okabe-Ito colorblind palette turned on/i);

    doc.body.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'c', bubbles: true }));
    expect(cvdBtn.getAttribute('aria-pressed')).toBe('false');
    expect(doc.documentElement.getAttribute('data-cvd-palette')).toBeNull();

    // Open sounds editor -> chips carry non-color pattern cues + ArrowRight in tools + reduced-motion on sound bank
    inst.root.querySelector('[data-wp="change-sounds"]').click();
    expect(inst.root.querySelectorAll('.wp-chip[data-wp-pattern-cue]').length).toBe(3);
    expect(inst.root.querySelectorAll('.wp-chip .wp-pattern-cue').length).toBe(3);

    const playSeqBtn = inst.root.querySelector('[data-wp="play-sequence"]');
    const addToggle = inst.root.querySelector('[data-wp="add-sound-toggle"]');
    playSeqBtn.focus();
    playSeqBtn.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    expect(doc.activeElement).toBe(addToggle);

    addToggle.click();
    expect(scrollCalls.length).toBeGreaterThan(0);
    expect(scrollCalls[scrollCalls.length - 1].opts.behavior).toBe('auto');

    // Escape closes editor first, then Escape closes panel
    const editor = inst.root.querySelector('.wp-editor');
    editor.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(inst.root.querySelector('.wp-editor')).toBeNull();

    inst.root.dispatchEvent(new win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(closed).toBe(true);
  });

  it('6. all 5 Wave 27 hub files maintain exact 3-copy SHA-256 mirror parity across root, public, and build', () => {
    const files = [
      'packets-choice.js',
      'packets-life-skills.js',
      'packets-comprehension.js',
      'packets-sound-check.js',
      'packets-words.js',
    ];
    const hasBuildMirror = fs.existsSync(BUILD_ROOT);
    for (const file of files) {
      const rootHash = sha256(path.join(ROOT, file));
      const pubHash = sha256(path.join(PUBLIC_ROOT, file));
      expect(pubHash, `${file} public parity`).toBe(rootHash);
      if (hasBuildMirror) expect(sha256(path.join(BUILD_ROOT, file)), `${file} build parity`).toBe(rootHash);
    }
  });
});
